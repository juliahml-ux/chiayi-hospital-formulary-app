# 衛生福利部嘉義醫院處方集 APP

本專案將衛生福利部嘉義醫院處方集（`1150504衛生福利部嘉義醫院處方集.docx`）解析為結構化資料，並建置為純靜態 **RWD 網頁版院內處方集查詢系統**，支援 Google Sheets 唯讀同步與本地 JSON 雙軌離線備援。

## 功能特色
- **即時多關鍵字模糊搜尋**：支援學名、商品名、中文名、院內碼、ATC 代碼與適應症（空白分隔多關鍵字）。
- **分類與警示篩選**：支援 14 大類 ATC 藥理分類下拉篩選，以及 `[肝]`、`[腎]`、高警訊 (`HAM`)、狹窄治療指數 (`NTI`) 快速過濾。
- **雙軌離線備援**：優先同步 Google Sheets 唯讀發佈 CSV，斷網或異常時自動切換 `localStorage` 快取或本地 `output/formulary.json`。
- **夜間深色模式**：一鍵切換高對比深／淺色主題，適合病房與急診查藥。
- **一鍵轉檔腳本**：執行 `python scripts/parse_formulary.py` 即可由新版 `.docx` 重新產出 `output/formulary.json` 與 `output/formulary.csv`（688 筆品項）。

## 目錄結構
- `index.html`、`css/style.css`、`js/config.js`、`js/app.js`：RWD 網頁應用程式。
- `scripts/parse_formulary.py`：處方集 `.docx` 轉檔腳本。
- `output/formulary.json`、`output/formulary.csv`：解析後之標準 JSON 與 Google Sheets 匯入用 CSV。
- `AGENTS.md`、`ANTIGRAVITY.md`、`handoff.md`、`rdq/`：專案規範、工作區入口、交接進度與已確認之 RDQ 規格卡。

## 開發歷史／Changelog
- **2026-12-13**：完成專案初始化、RDQ 需求訪談確認、`.docx` 解析與 RWD 網頁處方集建置及本機瀏覽器驗證。
- **2026-12-13（正式上線與資料勘誤）**：
  - 完成 Google Sheets 建置、匯入與唯讀 CSV 雲端同步串接（`js/config.js`）。
  - 修正 7 筆誤植院內碼及 `Primovist`（表格 `Rx:`）、`Rhogam`（中文名合併）解析，總品項精準修正為 **687 筆**（0 重複代碼、0 缺漏 Rx）。
  - 頁首新增置中放大 QR Code（採用整數倍像素繪製無缺口，固定指向 `https://chiayi-formulary.netlify.app/`，支援點擊放大／複製連結／下載圖片）與自動偵測維護更新日期，移除開發用「資料源」按鈕並隱藏尚無資料之「高警訊」「狹窄治療」篩選鈕。
  - 詳細頁新增孕婦分級 PLLR 提醒，頁尾新增嘉義醫院藥劑科聯絡分機（2052~3、2056）。
  - 部署至 Netlify 公開上線（`https://chiayi-formulary.netlify.app`），實機驗證 HTTP 200 與 QR Code 掃描正常。
