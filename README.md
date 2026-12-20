# 衛生福利部嘉義醫院處方集 APP

本專案將衛生福利部嘉義醫院處方集（`1150504衛生福利部嘉義醫院處方集.docx`）解析為結構化資料，並建置為純靜態 **RWD 網頁版院內處方集查詢系統**，支援 Google Sheets 唯讀同步與本地 JSON 雙軌離線備援。

## 功能特色
- **即時多關鍵字模糊搜尋**：支援學名、商品名、中文名、院內碼、ATC 代碼與適應症（空白分隔多關鍵字）。
- **分類與警示篩選**：支援 14 大類 ATC 藥理分類下拉篩選，以及 `[肝]`、`[腎]`、高警訊 (`HAM`)、狹窄治療指數 (`NTI`) 快速過濾。
- **雙軌離線備援**：優先同步 Google Sheets 唯讀發佈 CSV，斷網或異常時自動切換 `localStorage` 快取或本地 `output/formulary.json`。
- **夜間深色模式**：一鍵切換高對比深／淺色主題，適合病房與急診查藥。
- **一鍵轉檔腳本**：執行 `python scripts/parse_formulary.py` 即可由新版 `.docx` 重新產出 `output/formulary.json` 與 `output/formulary.csv`（688 筆品項）。

## 目錄結構
- `index.html`、`css/style.css`、`css/nhi.css`、`js/config_nhi.js`、`js/app_nhi.js`：衛生福利部嘉義醫院處方集（健保版）RWD 網頁應用程式（單一首頁）。
- `scripts/parse_formulary.py`：處方集 `.docx` 轉檔腳本。
- `scripts/enrich_nhi.py`：健保署開放資料（`A21030000I-E41001-001`／`INAE3000S01`）比對融合腳本。
- `output/formulary.json`、`output/formulary.csv`：上游處方集解析中繼檔（供 `enrich_nhi.py` 讀取）。
- `output/formulary_nhi.json`、`output/formulary_nhi.csv`、`output/formulary_nhi_data.js`：處方集健保版資料（含中文名、健保價、健保碼與給付規定章節連結）。
- `output/衛生福利部嘉義醫院處方集_資料維護與修改流程SOP.pptx`：藥劑科工作人員資料維護與修改流程可編輯簡報（10 頁，含講稿備忘錄；僅留存本機雲端硬碟，排除於公開 GitHub 外）。
- `AGENTS.md`、`ANTIGRAVITY.md`、`handoff.md`、`rdq/`：專案規範、工作區入口、交接進度與已確認之 RDQ 規格卡。

## 開發歷史／Changelog
- **2026-12-13**：完成專案初始化、RDQ 需求訪談確認、`.docx` 解析與 RWD 網頁處方集建置及本機瀏覽器驗證。
- **2026-12-13（正式上線與資料勘誤）**：
  - 完成 Google Sheets 建置、匯入與唯讀 CSV 雲端同步串接（`js/config.js`）。
  - 修正 7 筆誤植院內碼及 `Primovist`（表格 `Rx:`）、`Rhogam`（中文名合併）解析，總品項精準修正為 **687 筆**（0 重複代碼、0 缺漏 Rx）。
  - 頁首新增置中放大 QR Code（採用整數倍像素繪製無缺口，固定指向 `https://chiayi-formulary.netlify.app/`，支援點擊放大／複製連結／下載圖片）與自動偵測維護更新日期，移除開發用「資料源」按鈕並隱藏尚無資料之「高警訊」「狹窄治療」篩選鈕。
  - 詳細頁新增孕婦分級 PLLR 提醒，頁尾新增嘉義醫院藥劑科聯絡分機（2052~3、2056）。
  - 部署至 Netlify 公開上線（`https://chiayi-formulary.netlify.app`），實機驗證 HTTP 200 與 QR Code 掃描正常。
- **2026-12-17（新增獨立「處方集健保版」與雙版本介面精簡）**：
  - 新增 [`scripts/enrich_nhi.py`](scripts/enrich_nhi.py) 介接健保署用藥品項開放資料（對應 `INAE3000S01`），採嚴格比對規則產出獨立資料檔 `output/formulary_nhi.*`（有健保價 595 筆、支付價 0 元 18 筆、查無健保品項／自費 74 筆、附給付規定章節 297 筆；0 元品項一律不顯示給付規定）。
  - 新增獨立網頁 [`nhi.html`](nhi.html)（`https://chiayi-formulary.netlify.app/nhi.html`），於藥品名旁顯示健保中文名，並可於詳細視窗查閱健保碼、健保給付規定 PDF 直達連結與藥商。
  - 頁首新增雙版本互相切換列（[`css/edition-switch.css`](css/edition-switch.css)）與置中 QR Code，並統一院內版與健保版卡片／詳細視窗的無重複簡潔顯示規則（第一頁僅呈現 8 項核心資訊，點入詳細視窗標題顯示商品名且不重複第一頁欄位）。
- **2026-12-17（11504 會後總品項表資料分析與清洗核對）**：
  - 完成新版 [`1150504衛生福利部嘉義醫院處方集.docx`] 體檢（偵測 9 筆勘誤更新與 `Engerix-B` 等檢查項），並以 `115年院內藥品總品項表(11504會後更新).xlsx` 為基準完成交叉比對。
  - 產出差異分析報告 [`output/diff_report_11504_vs_docx.md`](output/diff_report_11504_vs_docx.md) 與供藥師填寫確認之 [`output/11504資料清洗核對表.xlsx`](output/11504資料清洗核對表.xlsx)（包含 12 筆 `B-` 臨購代碼待補、33 組疑似換碼、595 筆共同代碼之健保碼比對 155 筆差異明細），並記錄 `Tecentriq`、`Sulfin` 已確認停用刪除（尚未改寫正式處方集資料）。
- **2026-12-20（收斂單一健保版首頁、介面排序優化與寫入聯購核對結果）**：
  - 移除舊院內版前端（`js/app.js`、`js/config.js`、`output/formulary_data.js`、`css/edition-switch.css`、`nhi.html`），將「處方集健保版」升格為唯一首頁 [`index.html`](index.html)，並移除頁首標題旁「健保版」藍底框框。
  - 藥品列表改依商品名 **A → Z** 自然順序排序；「全部藥理大類 (ATC)」下拉選單修正為 **1 → 14** 順序排列。
  - 搜尋框精簡為僅搜尋 **商品名、中文名、學名、院內碼、健保碼**（保留 ATC 下拉選單與「有給付規定」篩選按鈕）。
  - 將 `聯購價格11511.xlsx` 比對結果寫入 [`output/11504資料清洗核對表.xlsx`](output/11504資料清洗核對表.xlsx) 第 3 工作表第 16～18 欄（135 筆同 Excel 碼、1 筆同商品名碼、1 筆手填聯購碼、1 筆聯購無健保碼、17 筆查無院內碼；工作表 0、1、2 原填資料完整保留）。
  - 準備改用 **Cloudflare Pages**（連結私有 GitHub 自動部署，無平台浮動徽章），已將 `js/config_nhi.js` 之 `PUBLIC_URL` 更新為 `https://chiayi-formulary.pages.dev/`。
- **2026-12-20（套用 1151220 清洗定案 684 筆、精準對接健保碼、Google Sheets 同步與改採 GitHub Pages）**：
  - 依 `output/1151220待補與待刪品項核對表.xlsx` 確認結果刪除 `Actrapid`，套用其餘 **21 組**同成分換廠換碼（總計 **684 筆**、0 警告、0 重複碼）。
  - 升級 [`scripts/parse_formulary.py`](scripts/parse_formulary.py)（支援 `--source`）與 [`scripts/enrich_nhi.py`](scripts/enrich_nhi.py)（支援 `--excel-nhi-map`，優先採用 `1151220清洗更正版` 核定健保碼，並內建 C 肝專案碼 `HCVDAA` 對應與國健署補助戒菸藥標記），重新產出 `output/formulary_nhi.*`（有健保價 **606 筆**、含給付規定 **296 筆**、其中 579 筆直連核定健保碼）。
  - 於 [`js/app_nhi.js`](js/app_nhi.js) 與 [`js/config_nhi.js`](js/config_nhi.js) 補上 **Google Sheets 唯讀 CSV 即時同步 ＋ 4 層自動降級離線備援**（`localStorage` 快取／本地 JSON／內嵌 JS）。
  - 拍板採 **GitHub Pages** 部署（`https://juliahml-ux.github.io/chiayi-hospital-formulary-app/`，免 Cloudflare、零平台徽章），已同步更新 `PUBLIC_URL`。
- **2026-12-20（正式上線定版、舊站下架與維護 SOP 簡報完成）**：
  - 補齊 6 筆臨購現行有效健保碼並定案 **684 筆**資料（有健保價 612 筆、含給付規定 297 筆、其中 585 筆直連核定健保碼，0 筆查無）。
  - 正式啟用 **GitHub Pages**（`https://juliahml-ux.github.io/chiayi-hospital-formulary-app/`）與 **Google Sheets 唯讀 CSV 即時同步**，並鎖定編輯權限（設為「限制」且關閉編輯者變更權限／分享）。
  - 統一頁首與 QR Code 視窗標題為「衛生福利部嘉義醫院處方集（MOHW Chiayi Hospital Formulary）」，並精修三行式頁尾聯絡分機（上班時間分機 2052、2056；非上班時間 2322）。
  - 永久刪除舊版 Netlify 專案（實測 `https://chiayi-formulary.netlify.app/` 回傳 HTTP 404，正式版 GitHub Pages HTTP 200）。
  - 製作可編輯工作人員簡報 [`output/衛生福利部嘉義醫院處方集_資料維護與修改流程SOP.pptx`](output/衛生福利部嘉義醫院處方集_資料維護與修改流程SOP.pptx)（10 頁 16:9，含逐頁講稿備忘錄；僅留存本機雲端硬碟，排除於公開 GitHub 外）。
