const SPREADSHEET_ID = "";
const SHEET_NAME = "VisitStats";
const TIME_ZONE = "Asia/Jakarta";

function doGet(event) {
  const action = event.parameter.action || "visit";
  const resetMode = event.parameter.reset || "daily";
  let count = 0;

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    const spreadsheet = SPREADSHEET_ID
      ? SpreadsheetApp.openById(SPREADSHEET_ID)
      : SpreadsheetApp.getActiveSpreadsheet();

    let sheet = spreadsheet.getSheetByName(SHEET_NAME);
    if (!sheet) {
      sheet = spreadsheet.insertSheet(SHEET_NAME);
      sheet.appendRow(["Date", "Count"]);
    }

    const today = Utilities.formatDate(new Date(), TIME_ZONE, "yyyy-MM-dd");
    const values = sheet.getDataRange().getDisplayValues();
    let savedDate = "";
    let savedCount = 0;

    if (values.length > 1) {
      savedDate = String(values[1][0]).slice(0, 10);
      savedCount = Number(values[1][1]) || 0;
    }

    if (resetMode === "daily" && savedDate !== today) {
      count = action === "visit" ? 1 : 0;
      sheet.getRange(1, 1, 2, 2).clearContent();
      sheet.getRange(1, 1, 1, 2).setValues([["Date", "Count"]]);
      sheet.getRange(2, 1, 1, 2).setValues([[today, count]]);
    } else {
      count = action === "visit" ? savedCount + 1 : savedCount;
      sheet.getRange(2, 1, 1, 2).setValues([[today, count]]);
    }
  } finally {
    lock.releaseLock();
  }

  return ContentService
    .createTextOutput(JSON.stringify({ count: count }))
    .setMimeType(ContentService.MimeType.JSON);
}
