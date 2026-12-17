# handoff.md — 專案進度與交接狀態

> **最後更新**：2026-12-17  
> **目前階段**：Phase 5 — 11504 會後資料清洗與核對進行中（尚未更動正式處方集）

## 已完成項目
- [x] 掃描工作區現況，確認原始資料檔 `1150504衛生福利部嘉義醫院處方集.docx`（排除於 Git 外）。
- [x] 建立專案入口與設定檔：`AGENTS.md`、`ANTIGRAVITY.md`、`handoff.md`、`README.md`、`.gitignore`、`output/`。
- [x] 建立私有 GitHub 儲存庫 `juliahml-ux/chiayi-hospital-formulary-app`。
- [x] **RDQ 需求規格已確認**：見 [`rdq/RDQ-spec-formulary-app-20261213.md`](rdq/RDQ-spec-formulary-app-20261213.md)（`status: confirmed`）。
- [x] **處方集 `.docx` 解析腳本**（[`scripts/parse_formulary.py`](scripts/parse_formulary.py)）：修正 7 筆誤植代碼、`Primovist` 與 `Rhogam` 解析，精準萃取 **687 筆** 藥品（0 警告、0 重複代碼、0 缺漏 Rx），產出 `output/formulary.json`、`output/formulary.csv` 與 `output/formulary_data.js`。
- [x] **RWD 網頁處方集前端**（`index.html`、`css/style.css`、`js/config.js`、`js/app.js`）：支援即時模糊搜尋、14 大類 ATC 篩選、`[肝]`/`[腎]` 標籤過濾、夜間深色模式、置中可點擊放大 QR Code、自動偵測更新日、孕婦分級 PLLR 提醒、藥劑科分機頁尾。
- [x] **雲端串接與正式上線**：已匯入 Google Sheets（ID: `1EubEE4uSMh4l6yr8hIFvQh2PEnlX8gvjETmUz_iurLc`）並串接發佈 CSV 連結；已部署至 Netlify 公開網址 `https://chiayi-formulary.netlify.app/` 並實測通過。
- [x] **新增獨立「處方集健保版」與雙版本介面統一（2026-12-17）**：
  - 建立 [`scripts/enrich_nhi.py`](scripts/enrich_nhi.py) 介接健保署開放資料（`A21030000I-E41001-001` / `INAE3000S01`），產出獨立資料檔 `output/formulary_nhi.json`、`output/formulary_nhi.csv`、`output/formulary_nhi_data.js`（有健保價 595 筆、支付價 0 元 18 筆、查無健保品項／自費 74 筆、含給付規定章節 297 筆）。
  - 建立獨立網頁 `nhi.html`（`js/config_nhi.js`、`js/app_nhi.js`、`css/nhi.css`），藥品名旁顯示健保中文名，提供「有健保價／有給付規定／自費／肝調節／腎調節」篩選與給付規定 PDF 直連。
  - 建立共用切換列 `css/edition-switch.css`，並統一院內版與健保版顯示規則：第一頁卡片僅留核心欄位、詳細視窗標題顯示商品名且不重複第一頁資訊。
- [x] **11504 會後總品項表資料分析與核對表建立（2026-12-17，未改寫正式處方集）**：
  - 完成 `1150504衛生福利部嘉義醫院處方集.docx` 體檢（0 解析警告、偵測 9 筆勘誤修正）與 `115年院內藥品總品項表(11504會後更新).xlsx` 交叉比對，產出 [`output/diff_report_11504_vs_docx.md`](output/diff_report_11504_vs_docx.md)。
  - 產出 [`output/11504資料清洗核對表.xlsx`](output/11504資料清洗核對表.xlsx)（4 個工作表：`0_總覽與確認記錄`、`1_B-臨購代碼待補` 12 筆、`2_疑似換碼待確認` 33 組、`3_健保碼比對差異` 155 筆）。
  - 葉藥師已確認 `Tecentriq`、`Sulfin` 停用刪除；已將 `11512衛生福利部嘉義醫院處方集.docx` 與 `115年院內藥品總品項表(11504會後更新).xlsx` 加入 `.gitignore`。

## 明日接續待辦（Phase 5 資料清洗）
1. 待葉藥師填寫完成 [`output/11504資料清洗核對表.xlsx`](output/11504資料清洗核對表.xlsx) 黃底確認欄位（`B-` 臨購代碼 12 筆、疑似換碼 33 組、健保碼差異 155 筆）。
2. 移除已確認停用刪除之 `Tecentriq`、`Sulfin`（待後續清洗合併時一併處理）。
3. 接續檢視「僅在 Excel 的 124 筆」與「僅在 Word 的 61 筆」清單，確認留存、新增與刪除範圍。
4. 待全部清洗確認無誤後，再統一更新院內版與健保版處方集資料（`output/formulary.*`、`output/formulary_nhi.*`）並同步 Google Sheets 與 Netlify。

## 後續日常維護方式
1. **日常單筆微調**：直接登入 Google 帳號編輯 [Google Sheets](https://docs.google.com/spreadsheets/d/1EubEE4uSMh4l6yr8hIFvQh2PEnlX8gvjETmUz_iurLc/edit)，院內處方集網頁開啟即會自動同步最新資料與更新日。
2. **健保價／給付規定定期更新**：執行 `python scripts/enrich_nhi.py` 自動下載最新健保署開放資料並重新產出 `output/formulary_nhi.*`，再重新部署 Netlify。
3. **大改版（換新版 `.docx`）**：執行 `python scripts/parse_formulary.py` 後，再執行 `python scripts/enrich_nhi.py`，將新版 `output/formulary.csv` 匯入 Google Sheets 並重新部署 Netlify。
4. **高警訊／狹窄治療篩選**：待於 Google Sheets 標記 `high_alert` / `nti` 欄位後，移除 `index.html` 中對應按鈕的 `hidden` 即可開放使用。
