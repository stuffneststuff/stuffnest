(function () {
  'use strict';
  const apiUrl = (window.WIKI_CONFIG && window.WIKI_CONFIG.apiUrl) || window.WIKI_API_URL || '';
  const input = document.getElementById('search-input');
  const results = document.getElementById('search-results');
  const list = document.getElementById('article-list');
  let pages = [];
  const localPages = [
    { title: 'Getting started', slug: 'getting-started', summary: 'A guide to exploring Stuff Nest.', url: 'pages/getting-started.html' },
    { title: 'Apps & tools', slug: 'apps', summary: 'Apps, games, and interactive tools.', url: 'pages/apps.html' },
    { title: 'Development', slug: 'development', summary: 'Project structure and development notes.', url: 'pages/development.html' },
    { title: 'Help & FAQ', slug: 'help', summary: 'Answers and troubleshooting.', url: 'pages/help.html' },
    { title: 'Contribute to the wiki', slug: 'contribute', summary: 'How to help improve the knowledge base.', url: 'pages/contribute.html' }
  ];

  function loadSheetPages() {
    if (!apiUrl) return Promise.resolve([]);
    return new Promise(function (resolve) {
      const callback = 'wikiPagesCallback';
      const timer = window.setTimeout(function () { cleanup(); resolve([]); }, 8000);
      function cleanup() { window.clearTimeout(timer); delete window[callback]; if (script.parentNode) script.parentNode.removeChild(script); }
      window[callback] = function (payload) { cleanup(); resolve(payload && payload.pages || []); };
      const script = document.createElement('script');
      script.src = apiUrl + (apiUrl.indexOf('?') === -1 ? '?' : '&') + 'action=pages&callback=' + callback;
      script.onerror = function () { cleanup(); resolve([]); };
      document.head.appendChild(script);
    });
  }

  function pageUrl(page) {
    if (page.url) return page.url;
    return 'article.html?slug=' + encodeURIComponent(page.slug || '');
  }
  function escapeHtml(value) {
    return String(value || '').replace(/[&<>"']/g, function (char) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]; });
  }
  function renderArticles() {
    const combined = localPages.concat(pages.filter(function (page) { return page.title && page.slug; }));
    const unique = combined.filter(function (page, index, all) { return all.findIndex(function (item) { return item.slug === page.slug; }) === index; });
    if (list) {
      list.innerHTML = unique.slice(0, 8).map(function (page) {
        return '<a href="' + escapeHtml(pageUrl(page)) + '">' + escapeHtml(page.title) + '<span>' + escapeHtml(page.summary || 'Wiki article') + ' →</span></a>';
      }).join('');
      const count = document.getElementById('article-count');
      if (count) count.textContent = unique.length + ' articles and guides';
    }
  }
  function showResults(query) {
    if (!results) return;
    const q = query.trim().toLowerCase();
    if (!q) { results.hidden = true; results.innerHTML = ''; return; }
    const all = localPages.concat(pages);
    const matches = all.filter(function (page) {
      return (page.title + ' ' + (page.summary || '') + ' ' + (page.content || '')).toLowerCase().indexOf(q) !== -1;
    }).slice(0, 7);
    results.innerHTML = matches.length ? matches.map(function (page) {
      return '<a href="' + escapeHtml(pageUrl(page)) + '"><strong>' + escapeHtml(page.title) + '</strong><small>' + escapeHtml(page.summary || 'Open wiki article') + '</small></a>';
    }).join('') : '<p class="no-results">No matching pages. Try another search.</p>';
    results.hidden = false;
  }
  if (input) input.addEventListener('input', function () { showResults(input.value); });
  document.addEventListener('click', function (event) { if (results && !event.target.closest('.search')) results.hidden = true; });
  loadSheetPages().then(function (items) { pages = items; renderArticles(); });
  renderArticles();
})();
