# 16 Days of Activism 2026: GBV Connect one-pager

A static site in plain HTML, CSS and JS. It has no build step and no dependencies, so it matches the rest of gbvconnect.org.

```
site/
  index.html            the one-pager
  css/styles.css        all styles (mobile-first breakpoints at 960px and 760px)
  js/data.js            CONTENT + CONFIG: videos, slogans, quiz questions, data endpoint
  js/frames.js          canvas renderer for the two photo frames (1080x1350 PNG)
  js/app.js             quizzes, registration form, frame studio (camera/upload)
  assets/               optimised images (webp)
  backend/              Google Apps Script collector + setup guide
  ribbon/gbv16-ribbon.html   snippet to paste into gbvconnect.org's header
```

## Go-live checklist

1. **Data**: follow `backend/README.md`, then paste the web-app URL into `DATA_ENDPOINT` in `js/data.js`.
2. **Videos**: when they're ready, set `youtubeId` (or `src` for an .mp4 in `assets/`) in `js/data.js`.
3. **Upload** the `site/` folder to the server, e.g. as `https://gbvconnect.org/16days/`.
4. **Ribbon**: paste `ribbon/gbv16-ribbon.html` right after `<body>` on gbvconnect.org. If the page URL differs, change `CAMPAIGN_URL` in it. The ribbon hides itself automatically after 10 Dec 2026.
5. Camera capture needs **HTTPS**. It works on the live domain and on `localhost`.

## Editing content

Everything people read is in `js/data.js`:
- `GBV_SLOGANS` and `GBV_QUIZZES` hold the slogans and quiz questions, word for word from the campaign documents.
- `GBV_JOURNEY` ("16 Days, 16 Ways to Act") and `GBV_CONTINUUM` (online/offline explorer) feed two sections that are currently commented out in `index.html`. The page works with or without them; uncomment the section to bring it back.

To preview any campaign day, add `?day=N` to the URL (e.g. `?day=12`). Use `?day=0` for "before the campaign" and `?day=17` for "after".

## Deep links (handy for social posts)

- `…/16days/#quiz-awareness`, `#quiz-subtle` open a quiz
- `…/16days/#frame-generic`, `#frame-men` open a photo frame

## Run locally

```
python -m http.server 8016 --directory site
```
