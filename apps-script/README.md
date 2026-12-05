# Stuff Nest Wiki: Google Sheets + Apps Script backend

The wiki's backend is a Google Sheet with exactly three tabs: **Pages**, **Media**, and **Data**. Apps Script exposes JSON read endpoints and token-protected write operations. The static GitHub Pages wiki remains browseable independently; this backend is a data/API foundation and does not yet dynamically render its pages from the sheet.

## 1. Create the spreadsheet and script

1. Create a Google Sheet for the wiki.
2. Open **Extensions → Apps Script**.
3. Replace the editor contents with `Code.gs` from this folder (or create a file named `Code.gs` and paste it).
4. In **Project Settings**, enable **Show `appsscript.json` manifest file in editor** if you want to use the included manifest.
5. Save, choose `setupWikiSheets` in the function menu, and click **Run**. Approve the requested spreadsheet permissions. This creates the three tabs and headers.

Expected columns:

- **Pages:** `slug`, `title`, `content`, `published`, `updatedAt`
- **Media:** `id`, `name`, `mimeType`, `sizeBytes`, `url`, `notes`, `updatedAt`
- **Data:** `key`, `value`, `updatedAt`

## 2. Protect write access

In Apps Script, open **Project Settings → Script properties** and add `WRITE_API_TOKEN` with a long, random secret. Never put this token in the public GitHub Pages JavaScript, a public repository, or a shared URL. Write requests require it in the JSON body. The static site should only make public read requests; perform edits from a trusted private tool or authenticated server.

## 3. Deploy the API

Choose **Deploy → New deployment → Web app**. Set **Execute as** to your account. Choose an access scope appropriate for your use; public read access means anyone with the URL can read published pages, media metadata, and data. Deploy, authorize, and copy the `/exec` URL. Redeploy a new version after changing the script.

## Read endpoints

Append one of these query strings to the web app URL:

- `?action=pages` — published pages
- `?action=page&slug=welcome` — one published page
- `?action=media` — media metadata
- `?action=data` or `?action=data&key=siteTitle` — data records

## Write request examples

Send JSON `POST` requests to the web app URL from a trusted environment. Include the secret token in the request body.

```json
{"action":"savePage","token":"YOUR_SECRET","slug":"welcome","title":"Welcome","content":"# Welcome","published":true}
```

```json
{"action":"saveMedia","token":"YOUR_SECRET","name":"banner.png","mimeType":"image/png","sizeBytes":7000000,"url":"https://drive.google.com/...","notes":"Homepage banner"}
```

```json
{"action":"setData","token":"YOUR_SECRET","key":"siteTitle","value":"Stuff Nest Wiki"}
```

## Large files

The default threshold is **5 MiB** in `Code.gs` (`LARGE_FILE_THRESHOLD_BYTES`). Files larger than that are not uploaded to or stored in Google Sheets: the Media tab records their size, URL, and an automatic note directing you to keep the actual file in Google Drive or another file host. Change the threshold in code if desired. Smaller media are also represented by metadata and a URL; this backend intentionally does not store binary files in sheet cells.

## Important limits and security

This setup stores page text and metadata in Sheets, not file bytes. Keep large page bodies reasonably sized, and use Drive for assets. Apps Script web apps may redirect responses and browser cross-origin behavior can vary; test the deployment before wiring it to a frontend. Do not expose the write token to public visitors. Use Google account permissions and deployment access controls appropriate for your content.
