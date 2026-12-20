/**
 * 衛生福利部嘉義醫院處方集（健保版）設定檔
 *
 * 【Google Sheets 串接說明】
 * 1. 將最新 output/formulary_nhi.csv 匯入藥劑科專用 Google Sheets（編輯權限僅限授權藥師）。
 * 2. 點選「檔案」→「分享」→「發佈到網路」，選擇該工作表並將格式選為「逗號分隔值 (.csv)」。
 * 3. 複製產出的唯讀 CSV 網址，貼入下方 GOOGLE_SHEETS_CSV_URL。
 * 4. 留空時，系統會自動讀取本地 output/formulary_nhi.json / output/formulary_nhi_data.js。
 */
window.FORMULARY_NHI_CONFIG = {
  GOOGLE_SHEETS_CSV_URL: "https://docs.google.com/spreadsheets/d/e/2PACX-1vSBOT1yHtBHI1quIw4oIsSP2iUlgRhW7pGHoCd1Ccfl1xjqlSPtrp9CcB1eyVlk7PJeHdPlWBzDYhEU/pub?gid=0&single=true&output=csv",
  LOCAL_JSON_URL: "output/formulary_nhi.json",
  NHI_PORTAL_URL: "https://info.nhi.gov.tw/INAE3000/INAE3000S01",
  PUBLIC_URL: "https://juliahml-ux.github.io/chiayi-hospital-formulary-app/",
  FETCH_TIMEOUT_MS: 6000,
  LAST_UPDATED: "",
  HOSPITAL_NAME: "衛生福利部嘉義醫院",
  APP_TITLE: "衛生福利部嘉義醫院處方集",
};
