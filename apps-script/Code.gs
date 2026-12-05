const SHEETS = {
  PAGES: { name: 'Pages', headers: ['slug', 'title', 'content', 'published', 'updatedAt'] },
  MEDIA: { name: 'Media', headers: ['id', 'name', 'mimeType', 'sizeBytes', 'url', 'notes', 'updatedAt'] },
  DATA: { name: 'Data', headers: ['key', 'value', 'updatedAt'] }
};

// Files above this size are tracked as metadata and a link, not stored in Sheets.
const LARGE_FILE_THRESHOLD_BYTES = 5 * 1024 * 1024;

function setupWikiSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  Object.values(SHEETS).forEach(function (schema) {
    let sheet = ss.getSheetByName(schema.name);
    if (!sheet) sheet = ss.insertSheet(schema.name);
    sheet.getRange(1, 1, 1, schema.headers.length).setValues([schema.headers]);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, schema.headers.length)
      .setFontWeight('bold').setBackground('#172554').setFontColor('#ffffff');
    sheet.autoResizeColumns(1, schema.headers.length);
  });
  return json_({ ok: true, sheets: Object.values(SHEETS).map(function (s) { return s.name; }) });
}

function doGet(e) {
  ensureSheets_();
  const params = (e && e.parameter) || {};
  const action = params.action || 'pages';
  if (action === 'pages') return json_({ ok: true, pages: listPages_() });
  if (action === 'page') {
    const page = findBy_('Pages', 'slug', params.slug || '');
    return json_({ ok: Boolean(page && page.published), page: page && page.published ? page : null });
  }
  if (action === 'media') return json_({ ok: true, media: rowsAsObjects_('Media') });
  if (action === 'data') {
    const rows = rowsAsObjects_('Data');
    if (params.key) return json_({ ok: true, item: rows.find(function (row) { return row.key === params.key; }) || null });
    return json_({ ok: true, data: rows });
  }
  return json_({ ok: false, error: 'Unknown action.' });
}

function doPost(e) {
  ensureSheets_();
  let body;
  try {
    body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  } catch (error) {
    return json_({ ok: false, error: 'Request body must be valid JSON.' });
  }
  if (!isAuthorized_(body.token)) return json_({ ok: false, error: 'Unauthorized.' });

  try {
    if (body.action === 'savePage') return json_({ ok: true, page: upsert_('Pages', 'slug', {
      slug: required_(body.slug, 'slug'),
      title: required_(body.title, 'title'),
      content: String(body.content || ''),
      published: body.published === true,
      updatedAt: new Date().toISOString()
    }) });

    if (body.action === 'saveMedia') {
      const sizeBytes = Math.max(0, Number(body.sizeBytes) || 0);
      let notes = String(body.notes || '');
      if (sizeBytes > LARGE_FILE_THRESHOLD_BYTES) {
        notes = [notes, 'Large file: keep the file in Google Drive or another file host; Sheets stores only its metadata and link.'].filter(Boolean).join('\n');
      }
      return json_({ ok: true, media: upsert_('Media', 'id', {
        id: String(body.id || Utilities.getUuid()),
        name: required_(body.name, 'name'),
        mimeType: String(body.mimeType || 'application/octet-stream'),
        sizeBytes: sizeBytes,
        url: required_(body.url, 'url'),
        notes: notes,
        updatedAt: new Date().toISOString()
      }) });
    }

    if (body.action === 'setData') return json_({ ok: true, item: upsert_('Data', 'key', {
      key: required_(body.key, 'key'),
      value: typeof body.value === 'string' ? body.value : JSON.stringify(body.value),
      updatedAt: new Date().toISOString()
    }) });
    return json_({ ok: false, error: 'Unknown action.' });
  } catch (error) {
    return json_({ ok: false, error: error.message || 'Request failed.' });
  }
}

function ensureSheets_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  Object.values(SHEETS).forEach(function (schema) {
    let sheet = ss.getSheetByName(schema.name);
    if (!sheet) {
      sheet = ss.insertSheet(schema.name);
      sheet.appendRow(schema.headers);
      sheet.setFrozenRows(1);
    }
  });
}

function listPages_() {
  return rowsAsObjects_('Pages').filter(function (page) { return page.published; });
}

function rowsAsObjects_(sheetName) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName);
  const values = sheet.getDataRange().getValues();
  if (values.length < 2) return [];
  const headers = values[0].map(String);
  return values.slice(1).filter(function (row) { return row.some(function (cell) { return cell !== ''; }); })
    .map(function (row) {
      return headers.reduce(function (object, header, index) { object[header] = row[index]; return object; }, {});
    });
}

function findBy_(sheetName, key, value) {
  return rowsAsObjects_(sheetName).find(function (row) { return String(row[key]) === String(value); }) || null;
}

function upsert_(sheetName, key, object) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName);
  const headers = SHEETS[sheetName.toUpperCase()].headers;
  const values = sheet.getDataRange().getValues();
  const keyColumn = headers.indexOf(key);
  let rowNumber = values.findIndex(function (row, index) { return index > 0 && String(row[keyColumn]) === String(object[key]); }) + 1;
  if (rowNumber < 2) rowNumber = sheet.getLastRow() + 1;
  sheet.getRange(rowNumber, 1, 1, headers.length).setValues([headers.map(function (header) { return object[header] == null ? '' : object[header]; })]);
  return object;
}

function isAuthorized_(token) {
  const expected = PropertiesService.getScriptProperties().getProperty('WRITE_API_TOKEN');
  return Boolean(expected && token && token === expected);
}

function required_(value, field) {
  const result = String(value == null ? '' : value).trim();
  if (!result) throw new Error('Missing required field: ' + field);
  return result;
}

function json_(value) {
  return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);
}
