function doGet(e) {
  ensureSheets_();
  const params = (e && e.parameter) || {};
  const action = params.action || 'pages';
  let result;
  if (action === 'pages') result = { ok: true, pages: listPages_() };
  else if (action === 'page') {
    const page = findBy_('Pages', 'slug', params.slug || '');
    result = { ok: Boolean(page && page.published), page: page && page.published ? page : null };
  } else if (action === 'media') result = { ok: true, media: rowsAsObjects_('Media') };
  else if (action === 'data') {
    const rows = rowsAsObjects_('Data');
    result = params.key ? { ok: true, item: rows.find(function (row) { return row.key === params.key; }) || null } : { ok: true, data: rows };
  } else result = { ok: false, error: 'Unknown action.' };

  // JSONP lets a static GitHub Pages site read published pages cross-origin.
  const callback = String(params.callback || '');
  if (callback && /^[A-Za-z_$][0-9A-Za-z_$\.]{0,80}$/.test(callback)) {
    return ContentService.createTextOutput(callback + '(' + JSON.stringify(result) + ');')
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return json_(result);
}
