# handoff.md — 專案進度與交接狀態

> **最後更新**：2026-12-20  
> **目前階段**：Phase 5 — 684 筆清洗定案資料與 Google Sheets 同步架構就緒，待開啟 GitHub Pages 與貼入 Google Sheets CSV 網址  
> **Git Push 狀態**：本次已推送至 `main`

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
- [x] **比對 `聯購價格11511.xlsx` 與核對表進度檢視（2026-12-18）**：
  - 檢視葉藥師已填寫之 [`output/11504資料清洗核對表.xlsx`](output/11504資料清洗核對表.xlsx)（`1_B-臨購代碼待補` 已補 10 筆代碼、剩 2 筆待補與納入欄位待確認；`2_疑似換碼待確認` 已完成填寫）。
  - 完成 `3_健保碼比對差異`（155 筆）與 `聯購價格11511.xlsx`（3,582 筆）交叉比對：135 筆同 Excel 碼、1 筆（`WARO08`）同商品名比對碼、1 筆（`PHEO11`）為聯購包裝碼、1 筆（`XYLI01`）聯購無健保碼、17 筆聯購查無院內碼。因核對表正由 Excel 開啟鎖定（`PermissionError`），尚未寫入第 16～18 欄。
  - 已將 `聯購價格11511.xlsx` 加入 `.gitignore`。
- [x] **收斂單一健保版首頁、介面排序優化與寫入聯購核對結果（2026-12-20）**：
  - 移除舊院內版前端檔（`js/app.js`、`js/config.js`、`output/formulary_data.js`、`css/edition-switch.css`、`nhi.html`），將「處方集健保版」升格為唯一首頁 `index.html`（保留上游中繼檔 `output/formulary.json`、`formulary.csv`、`scripts/parse_formulary.py`）。
  - 移除標題旁「健保版」藍底框框、藥品卡片改依商品名 A→Z 自然排序、「全部藥理大類 (ATC)」下拉選單修正為 1→14 順序、搜尋框精簡為僅搜尋商品名／中文名／學名／院內碼／健保碼（保留 ATC 下拉選單與「有給付規定」篩選鈕）。
  - 已完成 `聯購價格11511.xlsx` 比對結果寫入 `output/11504資料清洗核對表.xlsx` 第 3 工作表第 16～18 欄（135 筆同 Excel 碼、1 筆同商品名碼、1 筆手填聯購碼、1 筆聯購無健保碼、17 筆查無院內碼），工作表 0、1、2 與原填資料 100% 完整保留。
  - `js/config_nhi.js` 之 `PUBLIC_URL` 已更新為 `https://chiayi-formulary.pages.dev/`，準備連結 Cloudflare Pages 自動部署。
- [x] **套用 1151220 清洗定案 684 筆、精準對接健保碼與 Google Sheets 同步就緒（2026-12-20）**：
  - 已刪除 `Actrapid` 並套用 21 組同成分換廠換碼（總計 **684 筆**，0 警告、0 重複碼；因 `嘉義醫院處方集更新 1151220.docx` 被 Word 開啟鎖定，最新版本暫存於系統 scratch，待葉藥師關閉 Word 後回寫覆蓋）。
  - 升級 `scripts/parse_formulary.py`（`--source`）與 `scripts/enrich_nhi.py`（`--excel-nhi-map`），重新產出 684 筆 `output/formulary.*` 與 `output/formulary_nhi.*`（有健保價 606 筆、付價 0 元 4 筆、國健署補助 2 筆、查無／自費 72 筆、含給付規定 296 筆；其中 579 筆直連 Excel 核定健保碼）。
  - 於 `js/app_nhi.js` 與 `js/config_nhi.js` 補齊 **Google Sheets 唯讀 CSV 即時同步 ＋ 4 層自動降級備援**，`PUBLIC_URL` 改為 `https://juliahml-ux.github.io/chiayi-hospital-formulary-app/`。
  - 已通過瀏覽器實測（684 筆、A→Z、ATC 1→14、`Actrapid` 0 筆、`ATOO47`/`IRBO02`/`XOLI01`/`N-FI02`/`EPCO00`/`XYLI01` 全數正確、零 Console 錯誤）。

## 接續待辦
1. **開啟 GitHub Pages**：至 GitHub 儲存庫 `Settings → Danger Zone` 改為 Public，再到 `Settings → Pages` 選 `main` / `/ (root)` 啟用（網址：`https://juliahml-ux.github.io/chiayi-hospital-formulary-app/`）。
2. **匯入 Google Sheets**：將最新 `output/formulary_nhi.csv` 匯入藥劑科專用 Google Sheets，發佈唯讀 CSV 網址貼入 `js/config_nhi.js` 之 `GOOGLE_SHEETS_CSV_URL`。
3. **回寫鎖定中的 Word 檔**：葉藥師關閉 `嘉義醫院處方集更新 1151220.docx` 後，回寫套用 21 組換碼與刪除 `Actrapid` 之最終版。
4. **複核 6 筆健保署現行檔查無之 Excel 臨購健保碼**：`B-MI17`（`AC39233212`）、`B-NE01`（`AC43350248`）、`B-SE23`（`AC48187421`）、`ERGO06`（`AC01287100`）、`ALEI01`（`AC21685209`）、`B-BE16`（`BC14529126`）。
5. **後續分批修補**：再繼續檢視 `output/1151220待補與待刪品項核對表.xlsx` 中扣除 22 組後剩餘之待補與待刪品項。

## 後續日常維護方式
1. **日常單筆微調**：直接登入 Google 帳號編輯 [Google Sheets](https://docs.google.com/spreadsheets/d/1EubEE4uSMh4l6yr8hIFvQh2PEnlX8gvjETmUz_iurLc/edit)，院內處方集網頁開啟即會自動同步最新資料與更新日。
2. **健保價／給付規定定期更新**：執行 `python scripts/enrich_nhi.py` 自動下載最新健保署開放資料並重新產出 `output/formulary_nhi.*`，再重新部署 Netlify。
3. **大改版（換新版 `.docx`）**：執行 `python scripts/parse_formulary.py` 後，再執行 `python scripts/enrich_nhi.py`，將新版 `output/formulary.csv` 匯入 Google Sheets 並重新部署 Netlify。
4. **高警訊／狹窄治療篩選**：待於 Google Sheets 標記 `high_alert` / `nti` 欄位後，移除 `index.html` 中對應按鈕的 `hidden` 即可開放使用。
