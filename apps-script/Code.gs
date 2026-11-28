/**
 * Ambula Sugar Care – Registration receiver
 * Saves each registration as a row in this Google Sheet and stores
 * uploaded medical documents in a Google Drive folder.
 *
 * Setup: see README.md (Extensions → Apps Script → paste → Deploy as Web app).
 */

const SHEET_NAME = 'Registrations';
const DOCS_FOLDER_NAME = 'Ambula Sugar Care – Patient Documents';
const MAX_FILES = 5;
const MAX_FILE_BYTES = 5 * 1024 * 1024;

const COLUMNS = [
  ['Submitted At', 'submittedAt'],
  ['Reference', 'ref'],
  ['Patient Name', 'fullName'],
  ['Mobile (WhatsApp)', 'mobile'],
  ['Age Group', 'ageGroup'],
  ['City / Town', 'city'],
  ['Health Status', 'healthStatus'],
  ['Managing Since', 'duration'],
  ['Current Medicines', 'medicines'],
  ['Recent Sugar / HbA1c Report', 'recentReport'],
  ['Documents', 'docLinks'],
  ['Services Wanted', 'services'],
  ['Heard About Us From', 'source'],
  ['Consent', 'consent'],
  ['Status', 'status'],
  ['Notes', 'notes']
];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const data = JSON.parse(e.postData.contents);

    if (!data.fullName || !data.mobile || !data.city) {
      return json_({ result: 'error', error: 'Missing required fields' });
    }
    if (data.consent !== 'Yes') {
      return json_({ result: 'error', error: 'Consent is required' });
    }

    data.submittedAt = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'dd-MMM-yyyy HH:mm');
    data.status = 'New';
    data.notes = '';

    const files = Array.isArray(data.files) ? data.files.slice(0, MAX_FILES) : [];
    const links = [];
    if (files.length) {
      const folder = getFolder_();
      const safeName = String(data.fullName).replace(/[^\w\s-]/g, '').trim();
      files.forEach((f, i) => {
        const bytes = Utilities.base64Decode(f.data);
        if (bytes.length > MAX_FILE_BYTES) return;
        const ext = String(f.name || '').split('.').pop().toLowerCase();
        const name = `${data.ref} - ${safeName} - ${i + 1}.${ext}`;
        links.push(folder.createFile(Utilities.newBlob(bytes, f.type, name)).getUrl());
      });
    }
    data.docLinks = links.join('\n');

    const sheet = getSheet_();
    // Write each value under its header name, so columns can be added or moved in the sheet.
    const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(String);
    const row = headers.map(h => {
      const col = COLUMNS.find(([name]) => name === h);
      const v = !col || data[col[1]] == null ? '' : String(data[col[1]]);
      // Prefix with ' so phone numbers and values starting with = are stored as text.
      return /^[=+\-@]|^\d{10}$/.test(v) ? "'" + v : v;
    });
    sheet.appendRow(row);

    return json_({ result: 'success', ref: data.ref });
  } catch (err) {
    return json_({ result: 'error', error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return json_({ result: 'ok', message: 'Ambula Sugar Care registration receiver is running.' });
}

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(COLUMNS.map(([h]) => h));
    sheet.getRange(1, 1, 1, COLUMNS.length).setFontWeight('bold').setBackground('#E8EDFF').setFontColor('#0743A1');
    sheet.setFrozenRows(1);
    sheet.getRange('K:K').setWrap(true);
  }
  // Add any column that is missing from an older sheet (e.g. "Heard About Us From") at the end.
  const have = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(String);
  COLUMNS.forEach(([h]) => {
    if (have.indexOf(h) === -1) {
      const c = sheet.getLastColumn() + 1;
      sheet.getRange(1, c).setValue(h).setFontWeight('bold').setBackground('#E8EDFF').setFontColor('#0743A1');
      have.push(h);
    }
  });
  return sheet;
}

function getFolder_() {
  const it = DriveApp.getFoldersByName(DOCS_FOLDER_NAME);
  return it.hasNext() ? it.next() : DriveApp.createFolder(DOCS_FOLDER_NAME);
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/** Run once from the editor to create the header row and grant Drive permission. */
function setup() {
  getSheet_();
  getFolder_();
}
