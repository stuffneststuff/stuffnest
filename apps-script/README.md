# Stuff Nest Wiki: Google Sheets + Apps Script backend

The wiki frontend is a static GitHub Pages site. Google Sheets provides a lightweight content database with three tabs: **Pages**, **Media**, and **Data**. Apps Script provides published read endpoints and protected write operations.

## 1. Create the spreadsheet and script

1. Create a Google Sheet for the wiki.
2. Open **Extensions → Apps Script**.
3. Paste `Code.gs` from this folder into the script editor and save.
4. Run `setupWikiSheets` and approve spreadsheet permissions. It creates the three tabs and headers.

Tabs and columns:
- **Pages:** `slug`, `title`, `content`, `published`, `updatedAt`
- **Media:** `id`, `name`, `mimeType`, `sizeBytes`, `url`, `notes`, `updatedAt`
- **Data:** `key`, `value`, `updatedAt`

## 2. Deploy public read API

Choose **Deploy → New deployment → Web app**, execute as your account, and choose the access level that matches your content (public pages need a deployment accessible to site visitors). Deploy and copy the `/exec` URL. The `pages` read action supports JSONP so the GitHub Pages site can read it cross-origin.

Set the URL in `wiki/assets/wiki-config.js`:

```js
const WIKI_API_URL = 'https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec';
```

The homepage will include published sheet pages in its search and article list. Existing static pages continue to work if the API is unavailable.

## 3. Protect writes

In **Project Settings → Script properties**, add `WRITE_API_TOKEN` with a long random secret. Never put this token in the public GitHub Pages code. The current write actions are for trusted/private use only; do not make a public edit form that embeds the token.

## API reads

Append `?action=pages` for all published pages, `?action=page&slug=...` for one page, `?action=media` for media metadata, or `?action=data` for key/value data. Add a validated `callback=someFunction` parameter for JSONP reads from static hosting.

## Large media

`LARGE_FILE_THRESHOLD_BYTES` defaults to **5 MiB**. Files above the threshold are not stored in Sheets; the Media tab records metadata and a URL, and adds a note to keep the actual file in Drive or another file host. Media bytes are not stored in Sheets regardless of size.

## Current limitations

The static wiki includes local HTML articles. The homepage can list and search published sheet-backed pages, but a full sheet-content article renderer/editor is not implemented yet. Apps Script and Sheets are suitable for a small personal wiki, not a high-traffic public encyclopedia; for many editors or heavy traffic, use a real database and authenticated service.
