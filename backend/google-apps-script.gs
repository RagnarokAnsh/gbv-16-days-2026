/**
 * 16 Days of Activism 2026 — data collector (Google Apps Script)
 *
 * Stores registrations, frame downloads/shares and quiz results in the
 * Google Sheet this script is bound to. See README.md for setup steps.
 *
 * Quick start: paste this file into Extensions → Apps Script, choose
 * `setup` in the function menu and press Run once (creates the tabs),
 * then Deploy → New deployment → Web app.
 */

const COLS = {
  Registrations: ["Received", "Name", "Email", "Gender", "Frame", "Consent", "Page", "Language", "Client time"],
  FrameUses:     ["Received", "Action", "Name", "Email", "Gender", "Frame", "Slogan", "Client time"],
  QuizResults:   ["Received", "Quiz", "Score", "Total", "Answers", "Name", "Email", "Gender", "Client time"]
};

/* Which tab each record type goes to, and which payload fields fill each column */
const ROUTES = {
  registration:    { tab: "Registrations", fields: ["name", "email", "gender", "filter", "consent", "page", "lang", "ts"] },
  filter_download: { tab: "FrameUses",     fields: ["action", "name", "email", "gender", "filter", "slogan", "ts"] },
  filter_share:    { tab: "FrameUses",     fields: ["action", "name", "email", "gender", "filter", "slogan", "ts"] },
  quiz:            { tab: "QuizResults",   fields: ["quiz", "score", "total", "answers", "name", "email", "gender", "ts"] }
};

const MAX_BODY = 5000; // bytes; real records are well under 1 KB

function doPost(e) {
  try {
    const raw = (e && e.postData && e.postData.contents) || "";
    if (!raw || raw.length > MAX_BODY) return json({ ok: false, error: "bad request" });

    const data = JSON.parse(raw);
    const route = ROUTES[data && data.type];
    if (!route) return json({ ok: false, error: "unknown type" });
    if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(data.email))) {
      return json({ ok: false, error: "bad email" });
    }
    data.action = data.type === "filter_share" ? "share" : "download";

    const row = [new Date()].concat(route.fields.map(f => clean(data[f])));

    const lock = LockService.getScriptLock();
    if (!lock.tryLock(15000)) return json({ ok: false, error: "busy" });
    try {
      sheet_(route.tab).appendRow(row);
    } finally {
      lock.releaseLock();
    }
    return json({ ok: true });
  } catch (err) {
    console.error(err);
    return json({ ok: false, error: "server error" });
  }
}

/* Opening the /exec URL in a browser shows this, so you can check the deployment */
function doGet() {
  return json({ ok: true, service: "16 Days of Activism 2026 collector" });
}

/* Run once from the editor: creates the three tabs with headers. */
function setup() {
  Object.keys(COLS).forEach(sheet_);
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const blank = ss.getSheetByName("Sheet1");
  if (blank && blank.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(blank);
}

/* Optional: run from the editor to add one test row to each tab. Delete the rows afterwards. */
function testInsert() {
  const now = new Date().toISOString();
  const send = body => doPost({ postData: { contents: JSON.stringify(Object.assign({ ts: now }, body)) } });
  const who = { name: "TEST – delete me", email: "test@example.org", gender: "Prefer not to say" };
  [
    Object.assign({ type: "registration", filter: "generic", consent: true, page: "test", lang: "en" }, who),
    Object.assign({ type: "filter_download", filter: "generic", slogan: "test slogan" }, who),
    Object.assign({ type: "quiz", quiz: "awareness", score: 9, total: 10, answers: "BCCBBBBBBB" }, who)
  ].forEach(b => console.log(send(b).getContent()));
}

function sheet_(name) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) {
    const cols = COLS[name];
    sh = ss.insertSheet(name);
    sh.getRange(1, 1, 1, cols.length).setValues([cols]).setFontWeight("bold").setBackground("#FCE4D6");
    sh.setFrozenRows(1);
    sh.getRange("A:A").setNumberFormat("yyyy-mm-dd hh:mm:ss");
  }
  return sh;
}

/* Prevent spreadsheet formula injection and cap field length */
function clean(v) {
  if (v === undefined || v === null) return "";
  if (typeof v === "number" || typeof v === "boolean") return v;
  let s = String(v).replace(/[\u0000-\u001F]/g, " ").trim().slice(0, 500);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return s;
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
