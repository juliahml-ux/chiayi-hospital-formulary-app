#!/usr/bin/env python3
"""
衛生福利部嘉義醫院處方集 (.docx) 解析與轉檔腳本
產出：
1. output/formulary.json  - 供前端本機／離線備援使用
2. output/formulary.csv   - UTF-8 BOM 格式，供匯入 Google Sheets 維護
"""

import argparse
import csv
import json
import re
import zipfile
import xml.etree.ElementTree as ET
from datetime import datetime
from pathlib import Path

NS = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}
W_VAL = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}val"

SOURCE_DOCX = Path("1150504衛生福利部嘉義醫院處方集.docx")
OUTPUT_DIR = Path("output")

FIELD_PREFIXES = [
    ("rx", re.compile(r"^Rx\s*[:：]\s*(.*)$", re.IGNORECASE)),
    ("dosage", re.compile(r"^Dosage\s*[:：]\s*(.*)$", re.IGNORECASE)),
    ("ci", re.compile(r"^CI\s*[:：]\s*(.*)$", re.IGNORECASE)),
    ("ae", re.compile(r"^AE\s*[:：]\s*(.*)$", re.IGNORECASE)),
    ("note", re.compile(r"^Note\s*[:：]\s*(.*)$", re.IGNORECASE)),
    ("category", re.compile(r"^Category\s*[:：]\s*(.*)$", re.IGNORECASE)),
    ("atc_code", re.compile(r"^ATC\s*code\s*[:：]\s*(.*)$", re.IGNORECASE)),
]

DRUG_HEADER_RE = re.compile(r"^(.*)\[\s*([A-Za-z0-9\-_]{3,15})\s*\]\s*$")
CODE_TOKEN_RE = re.compile(r"\[\s*([A-Za-z0-9\-_]{3,15})\s*\]")

# 藥劑科葉藥師確認之原處方集誤植代碼修正對照表（key 為 brand_name 前綴小寫）
CODE_OVERRIDES = [
    ("nicotinell tts", "NICE05"),
    ("tecentriq", ""),
    ("sulfin", ""),
    ("flexer er", "CYCO09"),
    ("budida", "DUTO03"),
    ("hemodin", "HEME00"),
    ("devik", "B-DO18"),
]


def extract_blocks(docx_path: Path):
    """從 docx XML 依序提取段落與表格。"""
    with zipfile.ZipFile(docx_path) as z:
        root = ET.fromstring(z.read("word/document.xml"))

    body = root.find("w:body", NS)
    blocks = []
    for child in body:
        tag = child.tag.split("}")[-1]
        if tag == "p":
            txt = "".join(t.text or "" for t in child.findall(".//w:t", NS)).strip()
            p_style = child.find(".//w:pStyle", NS)
            st = p_style.attrib.get(W_VAL, "") if p_style is not None else ""
            blocks.append(("p", st, txt))
        elif tag == "tbl":
            rows_txt = []
            for tr in child.findall("w:tr", NS):
                cells = []
                for tc in tr.findall("w:tc", NS):
                    c_txt = " ".join(
                        "".join(t.text or "" for t in p.findall(".//w:t", NS)).strip()
                        for p in tc.findall(".//w:p", NS)
                    ).strip()
                    cells.append(c_txt)
                if any(cells):
                    rows_txt.append(" | ".join(cells))
            blocks.append(("tbl", "TABLE", "\n".join(rows_txt)))
    return blocks


def parse_drug_header(line: str, force: bool = False):
    """解析藥品標題行，分離商品名、[肝]、[腎] 與一或多個 [電腦代碼]。"""
    text = line.strip()
    hepatic = "[肝]" in text
    renal = "[腎]" in text

    codes = [m.strip() for m in CODE_TOKEN_RE.findall(text)]
    if not codes:
        # 處理原檔漏左括號的特例，如 "Zydus Irbesartan IRBO07]"
        m_broken = re.match(r"^(.*)\b([A-Za-z0-9\-_]{4,15})\]\s*$", text)
        if m_broken:
            codes = [m_broken.group(2).strip()]
            text = m_broken.group(1).strip()
        elif not force:
            return None

    clean_name = CODE_TOKEN_RE.sub("", text)
    clean_name = clean_name.replace("[肝]", "").replace("[腎]", "")
    clean_name = re.sub(r"\s{2,}", " ", clean_name).strip(" ;,")

    return {
        "brand_name": clean_name,
        "code": " / ".join(codes),
        "hepatic_adjust": hepatic,
        "renal_adjust": renal,
    }


def match_field_prefix(line: str):
    for key, pat in FIELD_PREFIXES:
        m = pat.match(line)
        if m:
            return key, m.group(1).strip()
    return None, None


def parse_formulary(docx_path: Path):
    blocks = extract_blocks(docx_path)

    drugs = []
    warnings = []

    h1 = h2 = h3 = sub_group = ""
    current_drug = None
    current_field = None
    started = False

    def flush_drug():
        nonlocal current_drug, current_field
        if current_drug is not None:
            for k in ("rx", "dosage", "ci", "ae", "note", "category", "atc_code"):
                current_drug[k] = "\n".join(current_drug[k]).strip()
            drugs.append(current_drug)
            current_drug = None
            current_field = None

    for idx, (btype, style, text) in enumerate(blocks):
        if not text:
            continue

        # 處方集本文起點：1. ALIMENTARY TRACT AND METABOLISM
        if not started:
            if style in ("1", "Heading1") and text.startswith("1."):
                started = True
            else:
                continue

        # 遇到 INDEX 結束本文解析
        if btype == "p" and text.upper() == "INDEX":
            flush_drug()
            break

        if btype == "tbl":
            if current_drug is not None:
                fkey, fval = match_field_prefix(text)
                if fkey is not None:
                    current_field = fkey
                    if fval:
                        current_drug[fkey].append(fval)
                else:
                    target = current_field if current_field in ("rx", "dosage", "ci", "ae", "note") else "note"
                    current_drug[target].append(text)
            else:
                warnings.append(f"Block {idx}: 表格未歸屬任何藥品 -> {text[:60]}")
            continue

        # 處理 Heading 1 / 2 / 3
        if style in ("1", "Heading1"):
            flush_drug()
            h1, h2, h3, sub_group = text, "", "", ""
            continue
        if style in ("2", "Heading2"):
            flush_drug()
            h2, h3, sub_group = text, "", ""
            continue
        if style in ("3", "Heading3"):
            flush_drug()
            h3, sub_group = text, ""
            continue

        # 檢查是否為已知欄位開頭
        fkey, fval = match_field_prefix(text)
        if fkey is not None:
            if current_drug is None:
                warnings.append(f"Block {idx}: 欄位 {fkey} 出現在無藥品標題下 -> {text[:60]}")
                continue
            current_field = fkey
            if fval:
                current_drug[fkey].append(fval)
            continue

        # 若剛建立藥品標題尚未進入 Rx 欄位，且本行是純中文說明（如 Rhogam 下的「抗RH因子球蛋白注射液」），視為中文名而非新藥品
        if (
            current_drug is not None
            and current_field is None
            and not CODE_TOKEN_RE.search(text)
            and re.search(r"[\u4e00-\u9fff]", text)
            and not text.startswith("[")
        ):
            current_drug["chinese_name"] = (
                f"{current_drug['chinese_name']} {text}".strip()
                if current_drug["chinese_name"]
                else text
            )
            continue

        # 偷看下一個非空段落是否為 Rx:，若是則本行必為藥品標題行
        next_non_empty = next(
            (blocks[j][2] for j in range(idx + 1, min(idx + 6, len(blocks))) if blocks[j][2]),
            "",
        )
        is_next_rx = bool(re.match(r"^Rx\s*[:：]", next_non_empty, re.IGNORECASE))

        # 檢查是否為新藥品標題行
        header = parse_drug_header(text, force=is_next_rx)
        if header is not None:
            flush_drug()
            bname_lower = header["brand_name"].lower()
            fixed_code = header["code"]
            for prefix, override_code in CODE_OVERRIDES:
                if bname_lower.startswith(prefix):
                    fixed_code = override_code
                    break
            current_drug = {
                "code": fixed_code,
                "brand_name": header["brand_name"],
                "hepatic_adjust": header["hepatic_adjust"],
                "renal_adjust": header["renal_adjust"],
                "atc_group_1": h1,
                "atc_group_2": h2,
                "atc_group_3": h3,
                "sub_group": sub_group,
                "rx": [],
                "dosage": [],
                "ci": [],
                "ae": [],
                "note": [],
                "category": [],
                "atc_code": [],
                # 預留給藥師於 Google Sheets 擴充維護之欄位（嚴格不臆測，預設空值）
                "chinese_name": "",
                "indication": "",
                "high_alert": "",
                "nti": "",
                "dispensing_note": "",
                "image_url": "",
                "leaflet_url": "",
            }
            current_field = None
            continue

        # 若目前正在藥品的某個欄位內，則視為該欄位延續行
        if current_drug is not None and current_field is not None:
            if current_field in ("atc_code", "category"):
                # 這是新的藥理小分類 (sub_group)
                flush_drug()
                sub_group = text
                continue
            else:
                current_drug[current_field].append(text)
        else:
            # 尚未進入藥品欄位前的文字，視為小分類 (sub_group)
            sub_group = text

    flush_drug()
    return drugs, warnings


def main():
    parser = argparse.ArgumentParser(description="解析嘉義醫院處方集 (.docx) 為 JSON 與 CSV。")
    parser.add_argument("--source", default=str(SOURCE_DOCX), help="來源處方集 .docx 路徑")
    parser.add_argument("--write-js-fallback", action="store_true", help="是否同時產出 output/formulary_data.js")
    args = parser.parse_args()

    source_path = Path(args.source)
    if not source_path.exists():
        raise FileNotFoundError(f"找不到原始處方集檔案：{source_path}")

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    drugs, warnings = parse_formulary(source_path)

    # 寫出 JSON
    json_path = OUTPUT_DIR / "formulary.json"
    payload = {
        "meta": {
            "source": source_path.name,
            "generated_at": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            "total_count": len(drugs),
        },
        "items": drugs,
    }
    json_text = json.dumps(payload, ensure_ascii=False, indent=2)
    json_path.write_text(json_text, encoding="utf-8")

    # 僅於明確要求時寫出舊版 JS 內嵌備援檔
    if args.write_js_fallback:
        js_fallback_path = OUTPUT_DIR / "formulary_data.js"
        js_fallback_path.write_text(
            f"window.FORMULARY_FALLBACK_DATA = {json_text};\n",
            encoding="utf-8",
        )

    # 寫出 CSV (UTF-8 with BOM 方便 Excel / Google Sheets 直接匯入)
    csv_path = OUTPUT_DIR / "formulary.csv"
    fieldnames = [
        "code",
        "brand_name",
        "chinese_name",
        "rx",
        "atc_code",
        "atc_group_1",
        "atc_group_2",
        "atc_group_3",
        "sub_group",
        "hepatic_adjust",
        "renal_adjust",
        "high_alert",
        "nti",
        "category",
        "indication",
        "dosage",
        "ci",
        "ae",
        "note",
        "dispensing_note",
        "image_url",
        "leaflet_url",
    ]
    with csv_path.open("w", encoding="utf-8-sig", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        for item in drugs:
            row = dict(item)
            row["hepatic_adjust"] = "Y" if item["hepatic_adjust"] else ""
            row["renal_adjust"] = "Y" if item["renal_adjust"] else ""
            writer.writerow(row)

    print(f"解析完成！總計藥品筆數：{len(drugs)}")
    print(f"已輸出：{json_path}")
    print(f"已輸出：{csv_path}")
    print(f"稽核警告數：{len(warnings)}")
    for w in warnings[:20]:
        print("  [WARN]", w)


if __name__ == "__main__":
    main()
