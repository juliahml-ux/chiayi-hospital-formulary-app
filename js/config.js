/**
 * 衛生福利部嘉義醫院處方集 APP 設定檔
 *
 * 【Google Sheets 串接說明】
 * 1. 將 output/formulary.csv 匯入藥劑科專用 Google Sheets（編輯權限僅限授權藥師）。
 * 2. 點選「檔案」→「分享」→「發佈到網路」，選擇該工作表並將格式選為「逗號分隔值 (.csv)」。
 * 3. 複製產出的唯讀 CSV 網址，貼入下方 GOOGLE_SHEETS_CSV_URL（或直接於網頁右上角「資料源設定」貼上）。
 * 4. 留空時，系統會自動讀取本地備援 output/formulary.json。
 */
window.FORMULARY_CONFIG = {
  GOOGLE_SHEETS_CSV_URL: "",
  LOCAL_JSON_URL: "output/formulary.json",
  FETCH_TIMEOUT_MS: 6000,
  HOSPITAL_NAME: "衛生福利部嘉義醫院",
  APP_TITLE: "院內處方集查詢系統",
};
