# Stuff Nest Wiki

This is a community-style wiki built for GitHub Pages: searchable article listings, topic navigation, and a clean encyclopedia layout. Articles are served from the static `wiki/pages/` files today; the Apps Script/Google Sheets integration can provide additional published article records once deployed.

## Configure sheet-backed articles

1. Follow [`../apps-script/README.md`](../apps-script/README.md) to create the Pages, Media, and Data tabs and deploy the Apps Script web app.
2. In `assets/wiki-config.js`, set `WIKI_API_URL` to the deployed web app `/exec` URL.
3. The homepage will then load published sheet pages into its article list and search. Static pages remain available if the API is not configured.

The current Apps Script `Pages` fields are `slug`, `title`, `content`, `published`, and `updatedAt`. Search can find title, summary, and content when returned by the API; article rendering from sheet content is not yet enabled. Use static article files for full pages until the article renderer is added.
