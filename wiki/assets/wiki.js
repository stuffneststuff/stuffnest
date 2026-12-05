(function () {
  'use strict';
  const apiUrl = window.WIKI_API_URL || '';
  const localPages = [
    { title: 'Getting started', slug: 'getting-started', summary: 'A guide to exploring Stuff Nest.', url: 'pages/getting-started.html' },
    { title: 'Apps & tools', slug: 'apps', summary: 'Apps, games, and interactive tools.', url: 'pages/apps.html' },
    { title: 'Development', slug: 'development', summary: 'Project structure and development notes.', url: 'pages/development.html' },
    { title: 'Help & FAQ', slug: 'help', summary: 'Answers and troubleshooting.', url: 'pages/help.html' },
    { title: 'Contribute to the wiki', slug: 'contribute', summary: 'How to help improve the knowledge base.', url: 'pages/contribute.html' },
    { title: 'All articles', slug: 'all-pages', summary: 'Browse every article in the wiki.', url: 'pages/all-pages.html' }
  ];
  const input = document.getElementById('search-input');
  const results = document.getElementById('search-results');
  let sheetPages = [];
  function escapeHtml(value) { return String(value || '').replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function pageUrl(page) { return page.url || 'article.html?slug=' + encodeURIComponent(page.slug || ''); }
  function load(action, callback) {
    if (!apiUrl) return Promise.resolve(null);
    return new Promise(function (resolve) {
      const name = 'wikiCb' + Math.random().toString(36).slice(2);
      let script;
      const timer = setTimeout(done, 7000);
      function done(value) { clearTimeout(timer); delete window[name]; if (script && script.parentNode) script.parentNode.removeChild(script); resolve(value || null); }
      window[name] = done;
      script = document.createElement('script');
      script.src = apiUrl + (apiUrl.indexOf('?') < 0 ? '?' : '&') + 'action=' + encodeURIComponent(action) + (callback ? '&slug=' + encodeURIComponent(callback) : '') + '&callback=' + name;
      script.onerror = function () { done(null); };
      document.head.appendChild(script);
    });
  }
  function showResults(query) {
    if (!results) return;
    const q = query.trim().toLowerCase();
    if (!q) { results.hidden = true; return; }
    const all = localPages.concat(sheetPages);
    const matches = all.filter(function (p) { return (p.title + ' ' + (p.summary || '') + ' ' + (p.content || '')).toLowerCase().indexOf(q) !== -1; }).slice(0, 8);
    results.innerHTML = matches.length ? matches.map(function (p) { return '<a href="' + escapeHtml(pageUrl(p)) + '"><strong>' + escapeHtml(p.title) + '</strong><small>' + escapeHtml(p.summary || 'Wiki article') + '</small></a>'; }).join('') : '<p class="no-results">No matching articles. Try another search.</p>';
    results.hidden = false;
  }
  if (input) input.addEventListener('input', function () { showResults(input.value); });
  document.addEventListener('click', function (e) { if (results && !e.target.closest('.search')) results.hidden = true; });
  load('pages').then(function (data) {
    if (data && Array.isArray(data.pages)) sheetPages = data.pages.filter(function (p) { return p.title && p.slug; });
    const list = document.getElementById('article-list');
    if (list) {
      const all = localPages.concat(sheetPages).filter(function (p, i, a) { return a.findIndex(function (x) { return x.slug === p.slug; }) === i; });
      list.innerHTML = all.map(function (p) { return '<a href="' + escapeHtml(pageUrl(p)) + '">' + escapeHtml(p.title) + '<span>' + escapeHtml(p.summary || 'Wiki article') + ' →</span></a>'; }).join('');
      const count = document.getElementById('article-count'); if (count) count.textContent = all.length + ' articles';
    }
  });
  const article = document.getElementById('sheet-article');
  if (article) {
    const slug = new URLSearchParams(location.search).get('slug') || '';
    load('page', slug).then(function (payload) {
      const page = payload && payload.page;
      if (!page) { article.innerHTML = '<h1>Article not found</h1><p>This page may not exist or is not published yet.</p><a href="index.html">Return to the wiki home</a>'; return; }
      document.title = page.title + ' · Stuff Nest Wiki';
      document.getElementById('article-title').textContent = page.title;
      const body = document.getElementById('article-body');
      // Deliberately render sheet text as text, not executable HTML.
      String(page.content || '').split(/\n{2,}/).forEach(function (block) {
        const line = block.trim(); if (!line) return;
        const heading = line.match(/^(#{1,3})\s+(.+)$/);
        const el = document.createElement(heading ? 'h' + (heading[1].length + 1) : 'p');
        el.textContent = heading ? heading[2] : line;
        body.appendChild(el);
      });
    });
  }
})();
