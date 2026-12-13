# handoff.md — 專案進度與交接狀態

> **最後更新**：2026-12-13  
> **目前階段**：Phase 3 — 正式上線與雲端同步完成（`https://chiayi-formulary.netlify.app`）

## 已完成項目
- [x] 掃描工作區現況，確認原始資料檔 `1150504衛生福利部嘉義醫院處方集.docx`（排除於 Git 外）。
- [x] 建立專案入口與設定檔：`AGENTS.md`、`ANTIGRAVITY.md`、`handoff.md`、`README.md`、`.gitignore`、`output/`。
- [x] 建立私有 GitHub 儲存庫 `juliahml-ux/chiayi-hospital-formulary-app`。
- [x] **RDQ 需求規格已確認**：見 [`rdq/RDQ-spec-formulary-app-20261213.md`](rdq/RDQ-spec-formulary-app-20261213.md)（`status: confirmed`）。
- [x] **處方集 `.docx` 解析腳本**（[`scripts/parse_formulary.py`](scripts/parse_formulary.py)）：修正 7 筆誤植代碼、`Primovist` 與 `Rhogam` 解析，精準萃取 **687 筆** 藥品（0 警告、0 重複代碼、0 缺漏 Rx），產出 `output/formulary.json`、`output/formulary.csv` 與 `output/formulary_data.js`。
- [x] **RWD 網頁處方集前端**（`index.html`、`css/style.css`、`js/config.js`、`js/app.js`）：支援即時模糊搜尋、14 大類 ATC 篩選、`[肝]`/`[腎]` 標籤過濾、夜間深色模式、置中可點擊放大 QR Code、自動偵測更新日、孕婦分級 PLLR 提醒、藥劑科分機頁尾。
- [x] **雲端串接與正式上線**：已匯入 Google Sheets（ID: `1EubEE4uSMh4l6yr8hIFvQh2PEnlX8gvjETmUz_iurLc`）並串接發佈 CSV 連結；已部署至 Netlify 公開網址 `https://chiayi-formulary.netlify.app/` 並實測通過。

## 後續日常維護方式
1. **日常單筆微調**：直接登入 Google 帳號編輯 [Google Sheets](https://docs.google.com/spreadsheets/d/1EubEE4uSMh4l6yr8hIFvQh2PEnlX8gvjETmUz_iurLc/edit)，網頁開啟即會自動同步最新資料與更新日。
2. **大改版（換新版 `.docx`）**：執行 `python scripts/parse_formulary.py`，再將新版 `output/formulary.csv` 匯入 Google Sheets 並重新部署 Netlify。
3. **高警訊／狹窄治療篩選**：待於 Google Sheets 標記 `high_alert` / `nti` 欄位後，移除 `index.html` 中對應按鈕的 `hidden` 即可開放使用。
