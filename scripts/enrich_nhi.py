"""
衛生福利部嘉義醫院處方集 — 健保用藥品項資料融合腳本
從健保署資料開放平台（A21030000I-E41001-001，對應 INAE3000S01 查詢系統）
比對健保支付價、藥品中文名稱與給付規定章節，產出獨立的健保版資料檔：
  - output/formulary_nhi.json
  - output/formulary_nhi.csv
  - output/formulary_nhi_data.js

絕不覆蓋或修改原始 output/formulary.json / .csv / _data.js。
"""

import argparse
import csv
import json
import os
import re
import tempfile
import urllib.request
from collections import defaultdict
from datetime import date

NHI_DATASET_URL = "https://info.nhi.gov.tw/api/iode0000s01/Dataset?rId=A21030000I-E41001-001"
NHI_SEARCH_PAGE_URL = "https://info.nhi.gov.tw/INAE3000/INAE3000S01"

STOP_BRAND_WORDS = {
    "tab", "tabs", "tablet", "tablets", "cap", "caps", "capsule", "capsules",
    "inj", "injection", "oral", "gel", "cream", "oint", "ointment", "paste",
    "soln", "solution", "susp", "suspension", "syrup", "spray", "drop", "drops",
    "patch", "vial", "amp", "ampoule", "pen", "prefilled", "syringe", "infusion",
    "powder", "granule", "granules", "sachet", "pack", "for", "and", "with", "plus",
    "fc", "sc", "ec", "sr", "xr", "er", "cr", "mr", "dr", "xl", "lp", "la",
    "hcl", "sodium", "potassium", "calcium", "magnesium", "sulfate", "acetate",
    "maleate", "fumarate", "tartrate", "phosphate", "citrate", "bromide",
    "chloride", "succinate", "mesylate", "besylate", "hydrochloride", "monohydrate",
    "anhydrous", "dihydrate", "trihydrate", "eye", "ear", "nasal", "topical",
    "oph", "ophthalmic", "sterile", "iv", "im", "sc", "coated", "film", "extended",
    "release", "sustained", "gastro", "resistant", "chewable", "dispersible",
    "conc", "concentrate", "lyo", "lyophilized", "dry", "soft", "hard",
}


# 人工複核後確認「誤配」之院內碼：一律視為查無健保品項（寧缺勿錯）
MANUAL_NO_MATCH = {
    "TT2I00", "TT5I00", "KCLI03",            # 品名/溶媒不符
    "G05I06", "G10I04", "G50I00",            # 葡萄糖濃度不符
    "ACEI03", "FYCO00", "FLUO13", "FLUO32",  # 成分/劑型/含量不符
    "AMOO00",                                # Curam 錠劑規格不符
}


def tokenize_en(s: str) -> list[str]:
    return re.findall(r"[a-z0-9]+", (s or "").lower())


def extract_dosage_nums(s: str) -> set[str]:
    cleaned = (s or "").lower().replace(" ", "")
    return set(re.findall(r"\d+(?:\.\d+)?(?:mg|mcg|g|gm|ml|%|iu|meq|ug)", cleaned))


def infer_form_type(s: str) -> str:
    sl = (s or "").lower()
    if any(w in sl for w in ["vial", "amp", "inj", "syringe", "infusion", "pen", "注射", "針劑"]):
        return "inj"
    if any(w in sl for w in ["tab", "cap", "s.c.", "f.c.", "e.c.", "granule", "powder", "sachet", "錠", "膠囊", "顆粒"]):
        return "oral_solid"
    if any(w in sl for w in ["gel", "cream", "oint", "paste", "lotion", "乳膏", "軟膏", "凝膠", "洗劑"]):
        return "topical"
    if any(w in sl for w in ["drop", "oph", "eye", "ear", "點眼", "點耳"]):
        return "drop"
    if any(w in sl for w in ["spray", "inhaler", "inh", "neb", "噴霧", "吸入"]):
        return "inhale"
    if any(w in sl for w in ["syrup", "susp", "soln", "solution", "oral liquid", "elixir", "糖漿", "懸浮", "口服液"]):
        return "oral_liq"
    if any(w in sl for w in ["supp", "enema", "栓劑", "灌腸"]):
        return "rectal"
    return ""


def extract_ingredient_tokens(rx: str) -> list[str]:
    # Extract alphabetic ingredient words >= 4 chars from rx, excluding salt/unit words
    toks = re.findall(r"[a-z]{4,}", (rx or "").lower())
    ignore = STOP_BRAND_WORDS | {"each", "contains", "equiv", "base", "acid", "aqua", "water", "tube", "bottle", "bot"}
    return [t for t in toks if t not in ignore]


def load_latest_nhi_records(csv_path: str) -> list[dict]:
    latest: dict[str, tuple[tuple[int, str, str], dict]] = {}
    with open(csv_path, encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f)
        for row in reader:
            code = row["藥品代號"].strip()
            end_dt = row["有效迄日"].strip()
            start_dt = row["有效起日"].strip()
            key = (1 if end_dt == "9991231" else 0, end_dt, start_dt)
            prev = latest.get(code)
            if prev is None or key > prev[0]:
                latest[code] = (key, row)
    # Keep active records (有效迄日 == 9991231)
    return [r for _, r in latest.values() if r["有效迄日"].strip() == "9991231"]


def build_indices(active_rows: list[dict]):
    en_index: dict[str, list[int]] = defaultdict(list)
    atc_index: dict[str, list[int]] = defaultdict(list)
    for idx, r in enumerate(active_rows):
        for tok in set(tokenize_en(r["藥品英文名稱"])):
            if len(tok) >= 3:
                en_index[tok].append(idx)
        atc = r["ATC代碼"].strip().upper()
        if atc:
            atc_index[atc].append(idx)
    return en_index, atc_index


def match_item(item: dict, active_rows: list[dict], en_index: dict, atc_index: dict) -> dict | None:
    if item.get("code") in MANUAL_NO_MATCH:
        return None
    bn = item.get("brand_name", "")
    rx = item.get("rx", "")
    atcs = set(re.findall(r"[A-Z]\d{2}[A-Z0-9]{0,4}", item.get("atc_code", "").upper()))

    bn_toks = [
        t for t in tokenize_en(bn)
        if len(t) >= 3 and t not in STOP_BRAND_WORDS and not re.match(r"^\d+(mg|g|ml|mcg)?$", t)
    ]
    ing_toks = extract_ingredient_tokens(rx)

    cand_ids: set[int] = set()
    if bn_toks:
        cand_ids.update(en_index.get(bn_toks[0], []))
        if len(bn_toks) > 1 and len(cand_ids) < 5:
            cand_ids.update(en_index.get(bn_toks[1], []))

    used_atc_fallback = False  # 已停用：不再以 ATC 單獨推測品項，避免誤配

    if not cand_ids:
        return None

    item_dose = extract_dosage_nums(bn + " " + rx)
    item_form = infer_form_type(bn + " " + rx)

    best_row = None
    best_score = -999

    for idx in cand_ids:
        r = active_rows[idx]
        r_en = r["藥品英文名稱"]
        r_en_low = r_en.lower()
        r_toks = set(tokenize_en(r_en_low))
        r_ing_low = (r["成分"] + " " + r_en).lower()
        r_atc = r["ATC代碼"].strip().upper()

        # Safety check: verify ingredient or ATC compatibility
        ing_hit = any(t[:5] in r_ing_low for t in ing_toks[:3]) if ing_toks else False
        atc_exact = bool(r_atc and r_atc in atcs)
        atc_sub = bool(r_atc and any(len(a) >= 5 and r_atc[:5] == a[:5] for a in atcs))

        # 嚴格模式：商品名需命中，且成分或 ATC 完全相符，寧缺勿錯
        if not (ing_hit or atc_exact):
            continue

        score = 0
        hit_bn = sum(1 for t in bn_toks if t in r_toks)
        if hit_bn == 0:
            continue

        score += hit_bn * 22
        if bn_toks and bn_toks[0] in r_toks:
            score += 18
        if bn_toks and r_en_low.startswith(bn_toks[0]):
            score += 12

        if ing_hit:
            score += 15
        if atc_exact:
            score += 20
        elif atc_sub:
            score += 10

        try:
            price = float(r["支付價"] or 0)
        except ValueError:
            price = 0.0
        if price > 0:
            score += 35

        r_dose = extract_dosage_nums(r["藥品英文名稱"] + " " + r["成分"])
        if item_dose and r_dose:
            overlap = item_dose & r_dose
            if overlap:
                score += 15 * len(overlap)
            else:
                score -= 12

        r_form = infer_form_type(r["藥品英文名稱"] + " " + r["劑型"])
        if item_form and r_form:
            if item_form == r_form:
                score += 15
            else:
                score -= 22

        if score > best_score:
            best_score = score
            best_row = r

    min_threshold = 45 if used_atc_fallback else 38
    if best_row is None or best_score < min_threshold:
        return None
    return best_row


# C 肝全口服新藥：許可證健保碼 -> 實際申報專案碼（取給付價與給付規定 PDF）
HCV_PROJECT_MAP = {
    "BC27547100": "HCVDAA0015",  # Epclusa 宜譜莎 膜衣錠
    "BC27323100": "HCVDAA0012",  # Maviret 艾百樂膜衣錠100毫克/40毫克
    "BC27915100": "HCVDAA0017",  # Vosevi 沃士維膜衣錠
}


def load_excel_nhi_map(xlsx_path: str, sheet_name: str = "1151220清洗更正版") -> dict[str, str]:
    """讀取清洗定案之 Excel 工作表，建立 {院內碼: 核定健保碼/標記} 對照表。"""
    import openpyxl
    wb = openpyxl.load_workbook(xlsx_path, read_only=True, data_only=True)
    ws = wb[sheet_name]
    mapping: dict[str, str] = {}
    for r in ws.iter_rows(min_row=5, values_only=True):
        if not r or (r[0] is not None and not isinstance(r[0], (int, float))):
            continue
        raw_code = str(r[2] or "").strip().upper()
        if not raw_code or raw_code == "B-":
            continue
        raw_nhi = str(r[10] or "").strip()
        for part in raw_code.replace("，", "/").replace(",", "/").split("/"):
            p = part.strip().upper()
            if p:
                mapping[p] = raw_nhi
    wb.close()
    return mapping


def download_nhi_csv(dest_path: str):
    print(f"Downloading NHI dataset from {NHI_DATASET_URL} ...")
    req = urllib.request.Request(NHI_DATASET_URL, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=180) as r, open(dest_path, "wb") as f:
        while True:
            buf = r.read(1024 * 256)
            if not buf:
                break
            f.write(buf)
    print(f"Downloaded {os.path.getsize(dest_path):,} bytes.")


def main():
    parser = argparse.ArgumentParser(description="Enrich formulary with NHI price, Chinese name, and rules.")
    parser.add_argument("--nhi-csv", default="", help="Path to local NHI CSV (optional; downloads if omitted)")
    parser.add_argument("--input-json", default="output/formulary.json", help="Input formulary JSON path")
    parser.add_argument("--excel-nhi-map", default="", help="Optional Excel path containing '1151220清洗更正版' verified NHI codes")
    parser.add_argument("--excel-sheet", default="1151220清洗更正版", help="Worksheet name for verified NHI codes")
    args = parser.parse_args()

    with open(args.input_json, encoding="utf-8") as f:
        src_data = json.load(f)

    items = src_data.get("items", [])
    meta = dict(src_data.get("meta", {}))

    tmp_file = None
    csv_path = args.nhi_csv
    if not csv_path or not os.path.exists(csv_path):
        tmp_dir = tempfile.mkdtemp(prefix="nhi_")
        csv_path = os.path.join(tmp_dir, "nhi_drugs.csv")
        download_nhi_csv(csv_path)
        tmp_file = csv_path

    print("Loading active NHI records...")
    active_rows = load_latest_nhi_records(csv_path)
    print(f"Active NHI records: {len(active_rows):,}")
    en_index, atc_index = build_indices(active_rows)
    by_nhi_code = {r["藥品代號"].strip().upper(): r for r in active_rows}

    excel_map = {}
    if args.excel_nhi_map and os.path.exists(args.excel_nhi_map):
        excel_map = load_excel_nhi_map(args.excel_nhi_map, args.excel_sheet)
        print(f"Loaded {len(excel_map):,} verified Excel code mappings from '{args.excel_sheet}'.")

    enriched_items = []
    stats = {"matched_paid": 0, "matched_zero": 0, "unmatched": 0, "hpa_subsidy": 0, "with_rule": 0, "via_excel": 0, "via_brand": 0}

    def clear_nhi(out_obj, status="unmatched"):
        out_obj["nhi_code"] = ""
        out_obj["nhi_en_name"] = ""
        out_obj["nhi_price"] = ""
        out_obj["nhi_rule_section"] = ""
        out_obj["nhi_rule_url"] = ""
        out_obj["nhi_manufacturer"] = ""
        out_obj["nhi_effective_range"] = ""
        out_obj["nhi_match_status"] = status

    for item in items:
        out = dict(item)
        code_parts = [p.strip().upper() for p in out.get("code", "").split("/") if p.strip()]
        excel_hit = None
        for p in code_parts:
            if p in excel_map:
                excel_hit = excel_map[p]
                break

        m = None
        override_cn = ""
        if excel_hit is not None:
            xh = excel_hit.strip()
            if "國健署補助" in xh:
                clear_nhi(out, "hpa_subsidy")
                stats["hpa_subsidy"] += 1
                enriched_items.append(out)
                continue
            if not xh or any(k in xh for k in ("勞務", "自費", "待補", "公費", "特材")):
                clear_nhi(out, "unmatched")
                stats["unmatched"] += 1
                enriched_items.append(out)
                continue
            xhu = xh.upper()
            if xhu in HCV_PROJECT_MAP:
                orig_rec = by_nhi_code.get(xhu)
                if orig_rec:
                    override_cn = orig_rec["藥品中文名稱"].strip()
                m = by_nhi_code.get(HCV_PROJECT_MAP[xhu])
            else:
                m = by_nhi_code.get(xhu)
            if m:
                stats["via_excel"] += 1
            else:
                clear_nhi(out, "unmatched")
                stats["unmatched"] += 1
                enriched_items.append(out)
                continue
        else:
            m = match_item(item, active_rows, en_index, atc_index)
            if m:
                stats["via_brand"] += 1

        if m:
            nhi_cn = override_cn or m["藥品中文名稱"].strip()
            if not out.get("chinese_name"):
                out["chinese_name"] = nhi_cn
            price_str = m["支付價"].strip()
            try:
                price_val = float(price_str or 0)
            except ValueError:
                price_val = 0.0

            rule_sec = m["給付規定章節"].strip()
            rule_url = m["給付規定章節連結"].strip()
            if price_val <= 0:
                # 支付價 0 元＝健保不給付；檔案內殘留之給付規定章節不適用，不顯示以免誤導
                rule_sec = ""
                rule_url = ""
            out["nhi_code"] = m["藥品代號"].strip()
            out["nhi_en_name"] = m["藥品英文名稱"].strip()
            out["nhi_price"] = price_str
            out["nhi_rule_section"] = rule_sec
            out["nhi_rule_url"] = rule_url
            out["nhi_manufacturer"] = m["藥商"].strip()
            out["nhi_effective_range"] = f"{m['有效起日'].strip()} ~ {m['有效迄日'].strip()}"
            out["nhi_match_status"] = "matched" if price_val > 0 else "no_price"

            if price_val > 0:
                stats["matched_paid"] += 1
            else:
                stats["matched_zero"] += 1
            if rule_sec:
                stats["with_rule"] += 1
        else:
            clear_nhi(out, "unmatched")
            stats["unmatched"] += 1

        enriched_items.append(out)

    today_str = date.today().isoformat()
    meta["nhi_synced_at"] = today_str
    meta["nhi_source"] = NHI_SEARCH_PAGE_URL
    meta["nhi_stats"] = stats

    out_payload = {"meta": meta, "items": enriched_items}

    os.makedirs("output", exist_ok=True)
    with open("output/formulary_nhi.json", "w", encoding="utf-8") as f:
        json.dump(out_payload, f, ensure_ascii=False, indent=2)

    with open("output/formulary_nhi_data.js", "w", encoding="utf-8") as f:
        f.write("window.FORMULARY_NHI_FALLBACK_DATA = ")
        json.dump(out_payload, f, ensure_ascii=False)
        f.write(";\n")

    if enriched_items:
        fieldnames = list(enriched_items[0].keys())
        with open("output/formulary_nhi.csv", "w", encoding="utf-8-sig", newline="") as f:
            writer = csv.DictWriter(f, fieldnames=fieldnames)
            writer.writeheader()
            writer.writerows(enriched_items)

    print("Done! Stats:", json.dumps(stats, ensure_ascii=False))


if __name__ == "__main__":
    main()
