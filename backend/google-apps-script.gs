/**
 * 16 Days of Activism 2026 — data collector (Google Apps Script)
 *
 * Stores registrations, frame downloads/shares and quiz results in the
 * Google Sheet this script is bound to. See README.md for setup steps.
 *
 * Quick start: paste this file into Extensions → Apps Script, choose
 * `setup` in the function menu and press Run once (creates the tabs),
 * then Deploy → New deployment → Web app.
 *
 * Result emails: set SEND_RESULT_EMAILS to true, run `testEmail` once from the
 * editor (grants the "send email" permission), then deploy a new version.
 */

/* ---------- settings ---------- */
const SEND_RESULT_EMAILS = false;            // email each quiz taker their certificate
const SENDER_NAME = "16 Days of Activism · GBV Connect";
const REPLY_TO = "";                          // optional, e.g. "info@gbvconnect.org"
const QUIZ_TITLES = { awareness: "16 Days of Activism (2026) Awareness Quiz", subtle: "Subtle Forms of Violence Quiz" };

const COLS = {
  Registrations: ["Received", "Name", "Email", "Gender", "Frame", "Consent", "Page", "Language", "Client time"],
  FrameUses:     ["Received", "Action", "Name", "Email", "Gender", "Frame", "Slogan", "Client time"],
  QuizResults:   ["Received", "Quiz", "Score", "Total", "Answers", "Name", "Email", "Gender", "Client time", "Email sent"]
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
    if (data.type === "quiz") row.push(SEND_RESULT_EMAILS ? sendResultEmail_(data) : "off");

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
  const cols = COLS[name];
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.setFrozenRows(1);
    sh.getRange("A:A").setNumberFormat("yyyy-mm-dd hh:mm:ss");
  }
  // (re)write the header row so new columns appear on existing tabs too
  if (sh.getLastColumn() < cols.length || sh.getLastRow() === 0) {
    sh.getRange(1, 1, 1, cols.length).setValues([cols]).setFontWeight("bold").setBackground("#FCE4D6");
  }
  return sh;
}

/* ---------- result emails ----------
   Sends from the Google account that deployed the web app (MailApp needs no SMTP).
   Daily limit: about 100 emails on a free Gmail account, 1,500 on Google Workspace.
   To use another provider later (SendGrid, Brevo, your own SMTP relay),
   replace the body of this function and keep its return values. */
function sendResultEmail_(d) {
  try {
    const email = String(d.email || "");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "no email";
    if (MailApp.getRemainingDailyQuota() < 1) return "quota reached";
    const v = {
      name: String(d.name || "Participant").slice(0, 80),
      email: email.slice(0, 120),
      gender: String(d.gender || "").slice(0, 40),
      quiz: QUIZ_TITLES[d.quiz] || String(d.quiz || "Quiz"),
      score: Number(d.score) || 0,
      total: Number(d.total) || 0,
      date: Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "d MMMM yyyy")
    };
    const pdf = Utilities.newBlob(certificateHtml_(v), "text/html", "certificate.html")
      .getAs("application/pdf").setName("16-days-certificate.pdf");
    const opts = {
      to: v.email,
      subject: "Thank you for taking part in the 16 Days of Activism",
      name: SENDER_NAME,
      htmlBody: emailHtml_(v),
      attachments: [pdf]
    };
    if (REPLY_TO) opts.replyTo = REPLY_TO;
    MailApp.sendEmail(opts);
    return "sent";
  } catch (err) {
    console.error(err);
    return "failed";
  }
}

function esc_(s) {
  return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function emailHtml_(v) {
  return `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#2B1A12">
    <div style="background:#E0560C;color:#fff;padding:22px 26px;border-radius:14px 14px 0 0">
      <div style="font-size:22px;font-weight:bold">16 Days of Activism</div>
      <div style="font-size:14px;opacity:.9">against Gender-Based Violence · 25 Nov – 10 Dec 2026</div>
    </div>
    <div style="background:#FFF8F1;padding:24px 26px;border:1px solid #F1D6C0;border-top:0;border-radius:0 0 14px 14px">
      <p style="font-size:16px">Dear ${esc_(v.name)},</p>
      <p style="font-size:16px"><b>Thank you for your participation!</b> You completed the <b>${esc_(v.quiz)}</b>
        and scored <b>${v.score} out of ${v.total}</b>.</p>
      <table style="font-size:14px;border-collapse:collapse;margin:14px 0">
        <tr><td style="padding:4px 14px 4px 0;color:#5B463A">Name</td><td>${esc_(v.name)}</td></tr>
        <tr><td style="padding:4px 14px 4px 0;color:#5B463A">Email</td><td>${esc_(v.email)}</td></tr>
        <tr><td style="padding:4px 14px 4px 0;color:#5B463A">Gender</td><td>${esc_(v.gender)}</td></tr>
        <tr><td style="padding:4px 14px 4px 0;color:#5B463A">Date</td><td>${esc_(v.date)}</td></tr>
      </table>
      <p style="font-size:14px">Your certificate of participation is attached as a PDF.</p>
      <p style="font-size:14px">Every person who learns to recognise violence helps end it.
        UNiTE to End Violence Against Women and Girls: ensure justice, protect survivors, end impunity.</p>
      <p style="font-size:14px;color:#E0560C;font-weight:bold">#16Days #OrangeTheWorld #EndGBV</p>
    </div>
  </div>`;
}

function certificateHtml_(v) {
  const pct = v.total ? Math.round(v.score / v.total * 100) : 0;
  return `<html><body style="margin:0;font-family:Arial,sans-serif;color:#2B1A12">
    <div style="border:10px solid #F26A1B;padding:0;margin:18px">
      <div style="background:#E0560C;color:#fff;padding:28px 36px">
        <div style="font-size:30px;font-weight:bold">16 Days of Activism</div>
        <div style="font-size:15px">against Gender-Based Violence · 25 Nov – 10 Dec 2026</div>
        <div style="font-size:13px;margin-top:6px">UNiTE to End Violence Against Women and Girls</div>
      </div>
      <div style="padding:34px 40px;text-align:center;background:#FFF8F1">
        <div style="font-size:14px;letter-spacing:2px;color:#9A3412;font-weight:bold">CERTIFICATE OF PARTICIPATION</div>
        <div style="font-size:17px;margin-top:22px">This is to thank</div>
        <div style="font-size:36px;color:#E0560C;font-weight:bold;margin:10px 0 14px">${esc_(v.name)}</div>
        <div style="font-size:16px">for taking part in the ${esc_(v.quiz)} during the<br>16 Days of Activism against Gender-Based Violence 2026.</div>
        <div style="display:inline-block;background:#2B1A12;color:#fff;border-radius:30px;padding:10px 30px;margin:22px 0;font-size:22px;font-weight:bold">
          Score: ${v.score} / ${v.total} · ${pct}%</div>
        <table style="margin:0 auto;font-size:14px;text-align:left;border-collapse:collapse">
          <tr><td style="padding:5px 18px 5px 0;color:#5B463A">Name</td><td>${esc_(v.name)}</td></tr>
          <tr><td style="padding:5px 18px 5px 0;color:#5B463A">Email</td><td>${esc_(v.email)}</td></tr>
          <tr><td style="padding:5px 18px 5px 0;color:#5B463A">Gender</td><td>${esc_(v.gender)}</td></tr>
          <tr><td style="padding:5px 18px 5px 0;color:#5B463A">Date</td><td>${esc_(v.date)}</td></tr>
        </table>
        <div style="font-size:18px;font-weight:bold;margin-top:26px">Thank you for your participation!</div>
        <div style="font-size:13px;color:#5B463A;margin-top:6px">Every person who learns to recognise violence helps end it.<br>Ensure justice, protect survivors, end impunity.</div>
        <div style="font-size:13px;color:#E0560C;font-weight:bold;margin-top:12px">#16Days #OrangeTheWorld #EndGBV</div>
      </div>
    </div></body></html>`;
}

/* Run from the editor once: grants the email permission and sends a sample to you. */
function testEmail() {
  const me = Session.getActiveUser().getEmail();
  const prev = MailApp.getRemainingDailyQuota();
  console.log("Remaining daily email quota: " + prev);
  console.log(sendResultEmail_({ name: "Test Participant", email: me, gender: "Prefer not to say", quiz: "awareness", score: 8, total: 10 }) + " → " + me);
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
