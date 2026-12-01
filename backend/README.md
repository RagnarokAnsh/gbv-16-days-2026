# Collecting participant data (Google Sheets, no server needed)

The page sends three kinds of records to a Google Sheet:

| Sheet tab       | When                                   | Columns                                                              |
|-----------------|----------------------------------------|----------------------------------------------------------------------|
| `Registrations` | Someone fills the form before a frame  | Received, Name, Email, Gender, Frame, Consent, Page, Language, Client time, Country |
| `FrameUses`     | A framed photo is downloaded or shared | Received, Action, Name, Email, Gender, Frame, Slogan, Client time, Country |
| `QuizResults`   | A quiz is finished                     | Received, Quiz, Score, Total, Answers, Name, Email, Gender, Client time, Email sent, Country |

`Frame` is `generic` (UNiTE frame) or `men` (Men as allies). `Quiz` is `awareness` or `subtle`.
`Answers` lists each pick as the letter in the quiz **document** (e.g. `BCCBBBBBBB` is all correct for the awareness quiz), even though the page shows options in a random order.
Photos are never sent anywhere. They stay on the visitor's device.

## Setup (about 5 minutes)

Use an organisation Google account, not a personal one: the Sheet holds names and emails.

1. Create a new Google Sheet, e.g. **"16 Days 2026 – Participants"**.
2. In the Sheet: **Extensions → Apps Script**. Delete the sample code, paste in everything from `google-apps-script.gs`, and save (Ctrl+S).
3. In the function menu at the top of the editor, choose **`setup`** and press **Run**. Google asks you to authorise the script the first time:
   **Review permissions → choose the account → Advanced → Go to (project name) → Allow**.
   The Sheet now has the three tabs with headers.
4. *(Optional check)* Choose **`testInsert`** and press **Run**. One test row appears in each tab. Delete those rows afterwards.
5. **Deploy → New deployment**. Click the gear next to *Select type* and choose **Web app**.
   - *Execute as*: **Me**
   - *Who has access*: **Anyone** (visitors aren't signed in to Google, so this is required)
6. Press **Deploy** and copy the **Web app URL** (it ends in `/exec`).
   Opening that URL in a browser should show `{"ok":true,"service":"16 Days of Activism 2026 collector"}`.
7. Open `js/data.js` and paste the URL into `DATA_ENDPOINT`:
   ```js
   DATA_ENDPOINT: "https://script.google.com/macros/s/XXXX/exec",
   ```
8. Upload the site. Then fill in the form on the live page once and check that the row arrives.

If you change the script later, use **Deploy → Manage deployments → ✏️ Edit → Version: New version → Deploy**, so the URL stays the same. A *New deployment* creates a new URL.

`Frame` in **Registrations** shows where the person signed up: `generic` / `men` (a photo frame) or `quiz-awareness` / `quiz-subtle` (before a quiz).
**QuizResults** has an extra **Email sent** column (`off`, `sent`, `failed`, `quota reached`). It's added to the existing tab automatically on the next quiz.

**Country** is always the last column on every tab (added after the other columns so older rows stay lined up). To see one country, select the header row and choose Data → Create a filter, then filter the Country column. Gender values are Female, Male or Prefer not to say.

## Emailing quiz takers their certificate (optional)

Apps Script can't connect to an SMTP server. It sends through Google's own mail service instead, from the Google account that deployed the web app. No SMTP settings are needed.

1. Paste the latest `google-apps-script.gs` into the editor (replace everything) and save.
2. At the top, set `const SEND_RESULT_EMAILS = true;`. You can also set `REPLY_TO` to an address replies should go to.
3. Choose **`testEmail`** in the function menu and press **Run**. Google asks for one more permission ("Send email as you"). Allow it, and a sample email with the PDF arrives in your inbox.
4. **Deploy → Manage deployments → ✏️ Edit → Version: New version → Deploy** (same URL).
5. In `js/data.js`, set `EMAIL_RESULTS: true` so the results screen tells people to check their inbox. Push the change.

Limits: about **100 emails a day** from a free Gmail account, **1,500** from Google Workspace. When the limit is reached, the row still saves and *Email sent* says `quota reached`. If you need more, or want to send from your own domain through SMTP or a provider like SendGrid or Brevo, only the `sendResultEmail_` function needs to change.

## How it behaves

- Until `DATA_ENDPOINT` is set, records are kept in the visitor's browser (`localStorage` key `gbv16_queue`, at most 50 records). They're sent automatically on that visitor's next visit once the URL is set. The same happens if a visitor is offline when they submit.
- The page can't read Google's reply (browser security rules for cross-site requests), so a submission never blocks or slows the visitor.
- The script rejects malformed or oversized requests and invalid emails, and prefixes text starting with `=`, `+`, `-` or `@` with `'` so nothing runs as a spreadsheet formula.

## Privacy

- Share the Sheet only with the people who need it. It contains personal data (name, email, gender).
- Export any time: **File → Download → CSV / Excel**.
- The web-app URL is public by nature (it's in the page source), so anyone could post fake rows. If spam appears, sort by *Received* and delete it, or redeploy for a new URL.

## Switching to the GBV Connect server later

Keep the same JSON payload (`type` plus the fields above) and point `DATA_ENDPOINT` at your own endpoint, e.g. a PHP or Node script writing to MySQL. Nothing else on the page needs to change.
