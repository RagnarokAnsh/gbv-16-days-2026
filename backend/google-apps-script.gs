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
 * Result emails (thank-you + answers, no attachment): set SEND_RESULT_EMAILS to true, run `testEmail` once from the
 * editor (grants the "send email" permission), then deploy a new version.
 */

/* ---------- settings ---------- */
const SEND_RESULT_EMAILS = true;             // email each quiz taker a thank-you with their answers
const SENDER_NAME = "16 Days of Activism · GBV Connect";
const REPLY_TO = "";                          // optional, e.g. "info@gbvconnect.org"


const COLS = {
  // Country is the last column so rows saved before it was added stay lined up
  Registrations: ["Received", "Name", "Email", "Gender", "Frame", "Consent", "Page", "Language", "Client time", "Country"],
  FrameUses:     ["Received", "Action", "Name", "Email", "Gender", "Frame", "Slogan", "Client time", "Country"],
  QuizResults:   ["Received", "Quiz", "Score", "Total", "Answers", "Name", "Email", "Gender", "Client time", "Email sent", "Country"]
};

/* Which tab each record type goes to, and which payload fields fill each column */
const ROUTES = {
  registration:    { tab: "Registrations", fields: ["name", "email", "gender", "filter", "consent", "page", "lang", "ts", "country"] },
  filter_download: { tab: "FrameUses",     fields: ["action", "name", "email", "gender", "filter", "slogan", "ts", "country"] },
  filter_share:    { tab: "FrameUses",     fields: ["action", "name", "email", "gender", "filter", "slogan", "ts", "country"] },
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
    if (data.type === "quiz") row.push(SEND_RESULT_EMAILS ? sendResultEmail_(data) : "off", clean(data.country));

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
  const who = { name: "TEST – delete me", email: "test@example.org", gender: "Prefer not to say", country: "Kenya" };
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
   Sends a thank-you email with the quiz questions, the participant's answers,
   the correct answers and explanations. No attachments.
   Sends from the Google account that deployed the web app (MailApp needs no SMTP).
   Daily limit: about 100 emails on a free Gmail account, 1,500 on Google Workspace.
   To use another provider later (SendGrid, Brevo, your own SMTP relay),
   replace the body of this function and keep its return values. */
function sendResultEmail_(d) {
  try {
    const email = String(d.email || "");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "no email";
    const quiz = QUIZZES[d.quiz];
    if (!quiz) return "unknown quiz";
    if (MailApp.getRemainingDailyQuota() < 1) return "quota reached";
    const letters = String(d.answers || "");
    const v = {
      name: String(d.name || "there").slice(0, 80),
      email: email.slice(0, 120),
      gender: String(d.gender || "").slice(0, 40),
      country: String(d.country || "").slice(0, 60),
      quiz: quiz.title,
      score: Number(d.score) || 0,
      total: Number(d.total) || quiz.questions.length,
      date: Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "d MMMM yyyy"),
      items: quiz.questions.map((q, i) => {
        const pick = "ABCD".indexOf(letters.charAt(i));
        return { q: q.q, ok: pick === q.answer, yours: pick >= 0 ? q.options[pick] : "(no answer)", correct: q.options[q.answer], why: q.why };
      })
    };
    const opts = {
      to: v.email,
      subject: "Thank you for taking part in the 16 Days of Activism quiz",
      name: SENDER_NAME,
      htmlBody: emailHtml_(v)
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
  const items = v.items.map((it, i) => `
      <div style="margin:0 0 12px;padding:12px 14px;background:#fff;border:1px solid #F1D6C0;border-left:4px solid ${it.ok ? "#1F7A4D" : "#B42318"};border-radius:10px">
        <div style="font-size:14px;font-weight:bold;margin-bottom:6px">${i + 1}. ${esc_(it.q)}</div>
        <div style="font-size:14px;color:${it.ok ? "#1F7A4D" : "#B42318"};font-weight:bold">${it.ok ? "&#10003;" : "&#10007;"} Your answer: ${esc_(it.yours)}</div>
        ${it.ok ? "" : `<div style="font-size:14px;color:#1F7A4D;font-weight:bold;margin-top:3px">Correct answer: ${esc_(it.correct)}</div>`}
        <div style="font-size:13px;color:#5B463A;margin-top:6px">${esc_(it.why)}</div>
      </div>`).join("");
  return `<div style="font-family:Arial,sans-serif;max-width:620px;margin:auto;color:#2B1A12">
    <div style="background:#E0560C;color:#fff;padding:22px 26px;border-radius:14px 14px 0 0">
      <div style="font-size:22px;font-weight:bold">16 Days of Activism</div>
      <div style="font-size:14px;opacity:.9">against Gender-Based Violence · 25 Nov – 10 Dec 2026</div>
    </div>
    <div style="background:#FFF8F1;padding:24px 26px;border:1px solid #F1D6C0;border-top:0;border-radius:0 0 14px 14px">
      <p style="font-size:16px;margin-top:0">Dear ${esc_(v.name)},</p>
      <p style="font-size:16px"><b>Thank you for your participation!</b> You completed the <b>${esc_(v.quiz)}</b>
        and scored <b>${v.score} out of ${v.total}</b>.</p>
      <p style="font-size:14px">Every person who learns to recognise violence helps end it. Here are the questions,
        your answers and the correct answers to read again and share.</p>
      <table style="font-size:13px;border-collapse:collapse;margin:6px 0 18px;color:#5B463A">
        <tr><td style="padding:2px 14px 2px 0">Name</td><td style="color:#2B1A12">${esc_(v.name)}</td></tr>
        <tr><td style="padding:2px 14px 2px 0">Email</td><td style="color:#2B1A12">${esc_(v.email)}</td></tr>
        <tr><td style="padding:2px 14px 2px 0">Country</td><td style="color:#2B1A12">${esc_(v.country || "-")}</td></tr>
        <tr><td style="padding:2px 14px 2px 0">Gender</td><td style="color:#2B1A12">${esc_(v.gender)}</td></tr>
        <tr><td style="padding:2px 14px 2px 0">Date</td><td style="color:#2B1A12">${esc_(v.date)}</td></tr>
      </table>
      ${items}
      <p style="font-size:14px;margin-top:18px">UNiTE to End Violence Against Women and Girls: ensure justice, protect survivors, end impunity.</p>
      <p style="font-size:14px;color:#E0560C;font-weight:bold;margin-bottom:0">#16Days #OrangeTheWorld #EndGBV</p>
    </div>
  </div>`;
}

/* Run from the editor once: grants the email permission and sends a sample to you. */
function testEmail() {
  const me = Session.getActiveUser().getEmail();
  const prev = MailApp.getRemainingDailyQuota();
  console.log("Remaining daily email quota: " + prev);
  console.log(sendResultEmail_({ name: "Test Participant", email: me, gender: "Prefer not to say", quiz: "awareness", score: 8, total: 10, answers: "BCCBBBBBAA" }) + " → " + me);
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

/* ---------- quiz content (copied from js/data.js; used for the answers in the email) ----------
   If you edit questions in data.js, regenerate this block or copy it across. */
const QUIZZES = {
 "awareness": {
  "title": "16 Days of Activism (2026) Awareness Quiz",
  "questions": [
   {
    "q": "The 16 Days of Activism campaign begins on November 25 and ends on December 10. What is the significance of December 10?",
    "options": [
     "International Women's Day",
     "Human Rights Day",
     "World Health Day",
     "Universal Children's Day"
    ],
    "answer": 1,
    "why": "Linking November 25 to December 10 highlights that violence against women is a fundamental human rights violation."
   },
   {
    "q": "Which color is globally recognized as the official symbol of a brighter future free from violence against women and girls?",
    "options": [
     "Purple",
     "White",
     "Orange",
     "Teal"
    ],
    "answer": 2,
    "why": "\"Orange the World\" is the campaign's signature call to action, representing optimism and a violence-free future."
   },
   {
    "q": "According to global estimates by UN Women and the WHO, roughly what proportion of women worldwide have experienced physical or sexual violence in their lifetime?",
    "options": [
     "1 in 10",
     "1 in 5",
     "1 in 3",
     "1 in 2"
    ],
    "answer": 2,
    "why": "Around 736 million women globally are affected, making it one of the most pervasive human rights violations today."
   },
   {
    "q": "The 2026 UNiTE theme emphasizes \"ending impunity.\" What does \"impunity\" mean in the context of gender-based violence?",
    "options": [
     "Providing free medical care to survivors",
     "Exemption from punishment or freedom from the injurious consequences of an action",
     "Creating anonymous reporting hotlines",
     "Establishing international peace treaties"
    ],
    "answer": 1,
    "why": "Ending impunity means holding perpetrators legally accountable rather than letting crimes go unpunished."
   },
   {
    "q": "Which historical activists' assassination in 1960 inspired the November 25 date for the International Day for the Elimination of Violence against Women?",
    "options": [
     "The Pankhurst sisters (United Kingdom)",
     "The Mirabal sisters (Dominican Republic)",
     "The Grimké sisters (United States)",
     "The Brontë sisters (United Kingdom)"
    ],
    "answer": 1,
    "why": "Patria, Minerva, and María Teresa Mirabal were political activists murdered by the Trujillo dictatorship in the Dominican Republic."
   },
   {
    "q": "What is \"technology-facilitated gender-based violence\" (TFGBV)?",
    "options": [
     "Using AI to detect and prevent online harassment",
     "Harm committed or amplified using digital tools, such as cyberstalking, doxxing, and non-consensual image sharing",
     "A lack of access to smartphones and the internet in rural areas",
     "Workplace discrimination in the technology sector"
    ],
    "answer": 1,
    "why": "Online abuse often spills into offline harm and silences women's voices in public spaces."
   },
   {
    "q": "What does a \"survivor-centered approach\" prioritize when responding to gender-based violence?",
    "options": [
     "Speeding up media coverage of high-profile cases",
     "Prioritizing the rights, needs, safety, and wishes of the survivor above all else",
     "Ensuring legal proceedings happen without the survivor's involvement",
     "Focusing exclusively on public awareness billboards"
    ],
    "answer": 1,
    "why": "It empowers survivors to make their own choices about legal, medical, and support pathways."
   },
   {
    "q": "Which landmark 1979 UN treaty is often described as an international bill of rights for women?",
    "options": [
     "The Geneva Convention",
     "CEDAW (Convention on the Elimination of All Forms of Discrimination Against Women)",
     "The Kyoto Protocol",
     "The Universal Declaration of Human Rights"
    ],
    "answer": 1,
    "why": "Adopted by the UN General Assembly in 1979, it sets clear standards for achieving gender equality."
   },
   {
    "q": "What is \"bystander intervention\" in preventing harassment and violence?",
    "options": [
     "Waiting for law enforcement to arrive before taking any notice",
     "Safely stepping in, distracting, or offering support when witnessing harmful behavior",
     "Recording an incident on a phone to post on social media",
     "Confronting an aggressor with physical force"
    ],
    "answer": 1,
    "why": "Simple, safe actions (like the \"5Ds\": Distract, Delegate, Document, Delay, Direct) can stop harassment early."
   },
   {
    "q": "According to the 2026 theme—\"Ensure justice, protect survivors, end impunity\"—which systemic gap most often prevents survivors from achieving justice?",
    "options": [
     "Too many specialized women's courts",
     "Underreporting due to stigma, victim-blaming, and weak enforcement of existing laws",
     "Excessive funding for local shelters",
     "Overly strict penalties for minor offenses"
    ],
    "answer": 1,
    "why": "Laws only protect survivors when justice systems are accessible, empathetic, and enforced."
   }
  ]
 },
 "subtle": {
  "title": "Subtle Forms of Violence Quiz",
  "questions": [
   {
    "q": "A team leader repeatedly interrupts a female colleague during project meetings, then praises the exact same idea two minutes later when a male coworker repeats it. When she points it out, the leader laughs and says, \"Don't be so sensitive, we're all on the same team.\" What dynamic is this scenario illustrating?",
    "options": [
     "Constructive feedback delivered with humor",
     "Gaslighting and workplace dismissal that minimizes unequal treatment",
     "Standard brainstorming etiquette",
     "Effective conflict resolution"
    ],
    "answer": 1,
    "why": "Calling someone \"too sensitive\" shifts blame onto the person raising a valid issue instead of addressing exclusionary behavior."
   },
   {
    "q": "A young woman receives a promotion that requires occasional travel. Her partner says, \"I support your career completely, I just worry about who will keep an eye on things at home and whether people will take you seriously if you're away so much.\" How can this statement function as a subtle form of control?",
    "options": [
     "It uses protective framing to plant guilt and subtly discourage her independence",
     "It gives clear household budgeting advice",
     "It demonstrates open-minded negotiation",
     "It is strictly a neutral question about travel logistics"
    ],
    "answer": 0,
    "why": "Coercive or controlling behavior often sounds like \"care\" or \"worry\" while nudging a person to shrink their opportunities."
   },
   {
    "q": "At a family gathering, a teenage girl is told, \"Sit properly, lower your voice, and let your brother finish speaking — boys naturally speak louder.\" Over time, what impact can everyday remarks like this have on girls?",
    "options": [
     "They help girls build stronger public-speaking skills",
     "They enforce rigid gender roles and normalize silencing girls' voices early on",
     "They have no lasting effect once school starts",
     "They encourage equal participation in family decisions"
    ],
    "answer": 1,
    "why": "Everyday double standards teach girls to self-censor and treat unequal expectations as normal."
   },
   {
    "q": "Someone shares an edited, unflattering photo of a classmate in a group chat as a \"joke,\" and when she asks for it to be taken down, members reply, \"Relax, it's just banter — don't ruin the vibe.\" Why does this count as subtle technology-facilitated harm?",
    "options": [
     "It respects digital consent because no password was stolen",
     "It uses peer pressure and \"just a joke\" deflection to dismiss non-consensual image sharing and boundary violations",
     "It only affects people who leave the chat",
     "It is a harmless icebreaker"
    ],
    "answer": 1,
    "why": "Dismissing discomfort as \"banter\" pressures targets into staying quiet while digital harm spreads."
   },
   {
    "q": "A woman's partner transfers money for groceries each week, tracks every receipt, and questions any small purchase she makes with her own freelance earnings, calling it \"being smart with finances.\" What pattern does this behavior point toward?",
    "options": [
     "Healthy joint financial planning",
     "Financial control disguised as prudence, limiting her autonomy and independence",
     "Routine tax preparation",
     "Generous household budgeting"
    ],
    "answer": 1,
    "why": "Economic control doesn't always look like locking someone out of accounts; scrutinizing every choice and creating fear around spending can restrict freedom just as effectively."
   }
  ]
 }
};
