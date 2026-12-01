# Collecting participant data (Google Sheets, no server needed)

The page sends three kinds of records to a Google Sheet:

| Sheet tab       | When                                   | Columns                                                              |
|-----------------|----------------------------------------|----------------------------------------------------------------------|
| `Registrations` | Someone fills the form before a frame  | Received, Name, Email, Gender, Frame, Consent, Page, Language, Client time |
| `FrameUses`     | A framed photo is downloaded or shared | Received, Action, Name, Email, Gender, Frame, Slogan, Client time     |
| `QuizResults`   | A quiz is finished                     | Received, Quiz, Score, Total, Answers, Name, Email, Gender, Client time |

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
