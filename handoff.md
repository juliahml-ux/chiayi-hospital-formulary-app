# handoff.md — 專案進度與交接狀態

> **最後更新**：2026-12-13  
> **目前階段**：Phase 1 — RDQ 規格已確認，進入資料探勘與開發

## 已完成項目
- [x] 掃描工作區現況，確認原始資料檔 `1150504衛生福利部嘉義醫院處方集.docx` 存在。
- [x] 建立專案入口與設定檔：`AGENTS.md`、`ANTIGRAVITY.md`、`handoff.md`、`README.md`、`.gitignore`、`output/`。
- [x] 初始化本地 Git 儲存庫並建立私有 GitHub 儲存庫 `juliahml-ux/chiayi-hospital-formulary-app`（已將 `.docx` 原檔排除於 Git 外）。
- [x] **RDQ 需求規格已確認**：見 [`rdq/RDQ-spec-formulary-app-20261213.md`](rdq/RDQ-spec-formulary-app-20261213.md)（`status: confirmed`）。

## 目前狀態與下一步
1. **首次 Git 推送**：將初始化檔案與確認後之 RDQ 規格卡推送至私有 GitHub 儲存庫。
2. **結構探勘與轉檔**：撰寫 Python 腳本解析 `1150504衛生福利部嘉義醫院處方集.docx`，產出標準 JSON（本地備援）與 CSV（匯入 Google Sheets）。
3. **前端建置**：實作 RWD 網頁處方集（模糊搜尋、分類篩選、HAM/NTI/特殊族群警示、深色模式、Google Sheets ＋ 本地 JSON 雙軌備援）。
