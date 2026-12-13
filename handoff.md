# handoff.md — 專案進度與交接狀態

> **最後更新**：2026-12-13  
> **目前階段**：Phase 2 — 首版 RWD 處方集網頁建置與本機驗證完成

## 已完成項目
- [x] 掃描工作區現況，確認原始資料檔 `1150504衛生福利部嘉義醫院處方集.docx`（排除於 Git 外）。
- [x] 建立專案入口與設定檔：`AGENTS.md`、`ANTIGRAVITY.md`、`handoff.md`、`README.md`、`.gitignore`、`output/`。
- [x] 建立私有 GitHub 儲存庫 `juliahml-ux/chiayi-hospital-formulary-app`。
- [x] **RDQ 需求規格已確認**：見 [`rdq/RDQ-spec-formulary-app-20261213.md`](rdq/RDQ-spec-formulary-app-20261213.md)（`status: confirmed`）。
- [x] **處方集 `.docx` 解析腳本**（[`scripts/parse_formulary.py`](scripts/parse_formulary.py)）：成功萃取 **688 筆** 藥品（0 筆稽核警告），產出 `output/formulary.json` 與 `output/formulary.csv`。
- [x] **RWD 網頁處方集前端**（`index.html`、`css/style.css`、`js/config.js`、`js/app.js`）：支援即時模糊搜尋、14 大類 ATC 篩選、`[肝]`/`[腎]`/`HAM`/`NTI` 標籤過濾、夜間深色模式、Google Sheets 唯讀 CSV 同步與本地 JSON 雙軌離線備援。
- [x] **本機瀏覽器實測通過**：驗證 688 筆載入、`Amlodipine` 即時過濾（8 筆）、詳細 Modal 檢視與深色模式切換皆正常無錯。

## 下一步待辦（由葉藥師進行雲端串接與部署）
1. **匯入 Google Sheets**：將 `output/formulary.csv` 匯入藥劑科專用 Google Sheets（限制編輯權限），並「發佈到網路」取得唯讀 CSV 網址。
2. **填入同步網址**：將唯讀 CSV 網址填入 [`js/config.js`](js/config.js) 的 `GOOGLE_SHEETS_CSV_URL`（或於網頁右上角「資料源」直接設定測試）。
3. **靜態託管部署**：將專案部署至 Netlify、Vercel 或 GitHub Pages 即可供院內醫護人員跨裝置使用。
