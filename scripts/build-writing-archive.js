/* Rebuilds the Content Writing & SEO archive on /works from content/writing-portfolio.json.
   Usage (from the repo root): node scripts/build-writing-archive.js
   Rewrites only the blocks between the WRITING-ARCHIVE and WRITING-SCHEMA markers in works.html,
   so the archive stays plain, crawlable HTML. Filters live in website-showcase.js. */
function lvBuild(data) {
  var e = function (t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;'); };
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var ext = function (url, label, cls, aria) { return '<a class="' + cls + '" href="' + e(url) + '" target="_blank" rel="noopener noreferrer" aria-label="' + e(aria + ' (opens in a new tab)') + '">' + label + '</a>'; };
  var host = function (u) { return u.replace(/^https?:\/\/(www\.)?/, '').split('/')[0]; };
  var pathLabel = function (u) { var m = u.match(/^https?:\/\/[^\/]+(\/.*)?$/); var p = (m && m[1]) || '/'; return host(u) + (p !== '/' ? p : ''); };
  var TYPES = [['website', 'Website Copy'], ['articles', 'SEO Articles'], ['local', 'Local SEO'], ['legal', 'Legal Content'], ['service', 'Service Pages'], ['backlinks', 'Backlink Placements']];
  var archive = data.masterArchive;
  var archiveUrl = archive.public ? archive.url : '';
  var names = data.writingClients.map(function (c) { return c.name; });
  var golden = data.backlinkClients.filter(function (b) { return names.indexOf(b.name) !== -1; })[0] || null;

  function writingCard(c) {
    var samples = c.samples.map(function (s, i) {
      var actions = ext(s.live, 'READ LIVE ARTICLE &#8599;', 'lvwr-act lvwr-act--primary', 'Read the live article: ' + s.title);
      if (s.doc) actions += ext(s.doc, 'VIEW ORIGINAL WRITING &#8599;', 'lvwr-act', 'View the original Google Doc: ' + s.title);
      return '<li class="lvwr-sample"><span class="lvwr-sample-num">' + pad(i + 1) + '</span><div class="lvwr-sample-body">' +
        '<a class="lvwr-sample-title" href="' + e(s.live) + '" target="_blank" rel="noopener noreferrer">' + e(s.title) + '</a>' +
        '<span class="lvwr-sample-meta">' + e(s.format) + ' &middot; ' + e(host(s.live)) + '</span>' +
        '<div class="lvwr-sample-actions">' + actions + '</div></div></li>';
    }).join('');
    var extra = '';
    if (golden && c.name === golden.name) {
      extra = '<p class="lvwr-note">Also supported with ' + golden.placements.length + ' off-page content placements. ' +
        '<a href="#offpage-seo" data-lvwr-jump="offpage">See the off-page work &#8595;</a></p>';
    }
    var more = archiveUrl ? ext(archiveUrl, 'FOR MORE WRITING &#8599;', 'lvwr-more', 'Open the full writing archive for more ' + c.name + ' samples')
      : '<a class="lvwr-more" href="/?service=content-seo#intake">REQUEST MORE SAMPLES &#8594;</a>';
    return '<article class="lvwr-card' + (c.sensitive ? ' lvwr-card--quiet' : '') + '" id="writing-' + e(c.id.toLowerCase()) + '" data-lvwr-group="writing" data-lvwr-types="' + e(c.types.join(' ')) + '">' +
      '<header class="lvwr-card-head"><div class="lvwr-card-top"><span class="lvwr-code">' + e(c.id) + '</span><span class="lvwr-industry">' + e(c.industry) + '</span></div>' +
      '<h3 class="lvwr-card-name">' + e(c.name) + '</h3><p class="lvwr-card-desc">' + e(c.description) + '</p>' +
      '<ul class="lvwr-tags" aria-label="Capabilities">' + c.tags.map(function (t) { return '<li>' + e(t) + '</li>'; }).join('') + '</ul></header>' +
      '<details class="lvwr-details"><summary class="lvwr-summary"><span>VIEW ' + c.samples.length + ' WRITING SAMPLES</span><span class="lvwr-chev" aria-hidden="true">+</span></summary>' +
      '<ol class="lvwr-samples">' + samples + '</ol></details>' + extra + '<div class="lvwr-card-foot">' + more + '</div></article>';
  }

  function backlinkCard(c, dup) {
    var rows = c.placements.map(function (p) {
      return '<li class="lvwr-place"><div class="lvwr-place-kw"><span class="lvwr-label">TARGET KEYWORD</span><strong>' + e(p.keyword) + '</strong></div>' +
        '<div class="lvwr-place-meta"><span><span class="lvwr-label">PLATFORM</span>' + e(p.platform) + '</span>' +
        '<span><span class="lvwr-label">TARGETED PAGE</span><a href="' + e(p.target) + '" target="_blank" rel="noopener noreferrer">' + e(pathLabel(p.target)) + '</a></span></div>' +
        ext(p.url, 'VIEW PLACEMENT &#8599;', 'lvwr-act lvwr-act--primary', 'View the ' + p.platform + ' placement for ' + p.keyword) + '</li>';
    }).join('');
    var more = archiveUrl ? ext(archiveUrl, 'FOR MORE WRITING &#8599;', 'lvwr-more', 'Open the full archive for more ' + c.name + ' placements') : '';
    return '<article class="lvwr-card lvwr-card--offpage" id="offpage-' + e(c.id.toLowerCase()) + '" data-lvwr-group="offpage" data-lvwr-types="backlinks"' + (dup ? ' data-lvwr-dup="1"' : '') + '>' +
      '<header class="lvwr-card-head"><div class="lvwr-card-top"><span class="lvwr-code">' + e(c.id) + '</span><span class="lvwr-industry">' + e(c.industry) + '</span></div>' +
      '<h3 class="lvwr-card-name">' + e(c.name) + '</h3><p class="lvwr-card-desc"><span class="lvwr-label">FOCUS</span> ' + e(c.focus) + '</p></header>' +
      '<details class="lvwr-details"><summary class="lvwr-summary"><span>VIEW ' + c.placements.length + ' PLACEMENTS</span><span class="lvwr-chev" aria-hidden="true">+</span></summary>' +
      '<ul class="lvwr-places">' + rows + '</ul></details><div class="lvwr-card-foot">' + more + '</div></article>';
  }

  var tags = ['SEO Content Writing', 'Website Copywriting', 'Blog &amp; Article Writing', 'Service Page Development', 'Local SEO Content', 'Practice-Area Pages', 'Search Intent Research', 'Content Optimization', 'Off-Page SEO', 'Backlink Content Placements'];
  var chips = TYPES.map(function (t) { return '<button type="button" class="lvwr-chip" data-lvwr-type="' + t[0] + '" aria-pressed="false">' + e(t[1]) + '</button>'; }).join('');
  var archiveCta = '';
  if (archiveUrl) {
    archiveCta = '<div class="lvwr-archive" id="writing-archive-access"><div class="lvwr-eyebrow">ARCHIVE_ACCESS // COMPLETE PORTFOLIO</div>' +
      '<h2 class="lvwr-archive-title">There&rsquo;s More Beyond the <span>Featured Work.</span></h2>' +
      '<p class="lvwr-archive-copy">Explore my comprehensive collection of website content, SEO articles, service pages, legal writing, and off-page SEO placements across multiple industries.</p>' +
      '<div class="lvwr-archive-actions">' + ext(archiveUrl, 'VIEW FULL WRITING &amp; SEO ARCHIVE &#8599;', 'lvwr-btn', 'View the full writing and SEO archive') +
      '<a class="lvwr-btn lvwr-btn--ghost" href="/?service=content-seo#intake">LET&rsquo;S DISCUSS YOUR CONTENT NEEDS &#8594;</a></div>' +
      '<p class="lvwr-archive-foot">Website content // Articles // Local SEO // Backlink placements</p></div>';
  }
  var out = [
    '<!-- WRITING-ARCHIVE:START -->',
    '<div id="content-search-archive" class="lvwr" data-lv-division="seo" aria-labelledby="lvwr-intro-title">',
    '<section class="lvwr-intro" aria-labelledby="lvwr-intro-title">',
    '<div class="lvwr-eyebrow">DISCIPLINE_05 // SEARCH &amp; CONTENT</div>',
    '<h2 class="lvwr-intro-title" id="lvwr-intro-title">Content Writing &amp; <span>SEO</span></h2>',
    '<p class="lvwr-intro-copy">I develop search-focused website content, educational articles, service pages, and off-page SEO content that help businesses communicate their expertise, address customer search intent, and strengthen their digital presence.</p>',
    '<p class="lvwr-intro-copy">My writing experience spans legal services, home services, HVAC, equipment rentals, and other service-based industries across the United States. As a Philippines-based SEO content writer and website copywriter, this work sits alongside my social media management and digital marketing strategy.</p>',
    '<ul class="lvwr-tags lvwr-tags--lg" aria-label="Content writing and SEO capabilities">' + tags.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>',
    '<div class="lvwr-intro-actions"><a class="lvwr-btn" href="/?service=content-seo#intake">INQUIRE ABOUT CONTENT &amp; SEO &#8594;</a><a class="lvwr-btn lvwr-btn--ghost" href="#writing-archive">EXPLORE WRITING PORTFOLIO &#8595;</a></div>',
    '</section>',
    '<section class="lvwr-archive-wrap" id="writing-archive" aria-labelledby="writing-archive-title">',
    '<div class="lvwr-eyebrow">&gt; FILE_17 // CONTENT &amp; SEARCH ARCHIVE</div>',
    '<h2 class="lvwr-title" id="writing-archive-title">Writing That Builds <span>Search Visibility.</span></h2>',
    '<p class="lvwr-sub">A curated selection of website content, SEO-focused articles, service pages, and off-page content placements across multiple industries. Explore selected work by client, content type, and business objective.</p>',
    '<div class="lvwr-filters" data-lvwr-filters hidden><div class="lvwr-filter-row" role="group" aria-label="Filter writing work">' +
      '<button type="button" class="lvwr-filter is-active" data-lvwr-view="all" aria-pressed="true">All Writing &amp; SEO</button>' +
      '<button type="button" class="lvwr-filter" data-lvwr-view="writing" aria-pressed="false">Website &amp; SEO Writing</button>' +
      '<button type="button" class="lvwr-filter" data-lvwr-view="offpage" aria-pressed="false">Off-Page SEO &amp; Backlinks</button></div>' +
      '<div class="lvwr-chip-row" role="group" aria-label="Filter by content type"><span class="lvwr-label">CONTENT TYPE</span>' + chips + '</div>' +
      '<p class="lvwr-count" aria-live="polite"></p></div>',
    '<div class="lvwr-grid" data-lvwr-block="writing">'
  ];
  data.writingClients.forEach(function (c) { out.push(writingCard(c)); });
  out.push('</div>', '<div class="lvwr-offpage" id="offpage-seo" data-lvwr-block="offpage">',
    '<div class="lvwr-eyebrow">SEARCH_ARCHIVE // OFF-PAGE SEO</div>',
    '<h3 class="lvwr-title lvwr-title--sm">Off-Page Content &amp; <span>Search Visibility.</span></h3>',
    '<p class="lvwr-sub">Selected examples of keyword-targeted content placements and off-page SEO support across legal services, home services, locksmith services, and commercial rentals.</p>',
    '<p class="lvwr-disclaimer">These are self-published content placements written to support each client&rsquo;s off-page SEO. They are shown as writing samples, not as earned editorial links, and no ranking or traffic results are claimed.</p>',
    '<div class="lvwr-grid">');
  data.backlinkClients.forEach(function (b) { out.push(backlinkCard(b, b === golden)); });
  out.push('</div>', '</div>', '<p class="lvwr-empty" hidden>No samples match this filter yet.</p>', archiveCta, '</section>', '</div>', '<!-- WRITING-ARCHIVE:END -->');

  var items = [], pos = 1;
  data.writingClients.forEach(function (c) {
    c.samples.forEach(function (s) {
      items.push({ '@type': 'ListItem', 'position': pos++, 'item': { '@type': 'CreativeWork', 'name': s.title, 'url': s.live, 'genre': s.format, 'creator': { '@id': 'https://leovicenciosmm.com/#leonard-vicencio' }, 'publisher': { '@type': 'Organization', 'name': c.name } } });
    });
  });
  var schema = { '@context': 'https://schema.org', '@graph': [{ '@type': 'ItemList', '@id': 'https://leovicenciosmm.com/works#writing-archive', 'name': 'Content Writing & SEO Archive: Selected Writing Samples by Leonard Vicencio', 'numberOfItems': items.length, 'itemListElement': items }] };
  var js = '<!-- WRITING-SCHEMA:START -->\n<script type="application/ld+json">\n' + JSON.stringify(schema, null, 1) + '\n</script>\n<!-- WRITING-SCHEMA:END -->';
  return { block: out.join('\n'), schema: js };
}

if (typeof module !== 'undefined' && require.main === module) {
  var fs = require('fs'), path = require('path');
  var root = path.join(__dirname, '..');
  var data = JSON.parse(fs.readFileSync(path.join(root, 'content', 'writing-portfolio.json'), 'utf8'));
  var file = path.join(root, 'works.html');
  var page = fs.readFileSync(file, 'utf8');
  var nl = page.indexOf('\r\n') !== -1 ? '\r\n' : '\n';
  var r = lvBuild(data);
  var swap = function (src, start, end, block) {
    var a = src.indexOf(start), b = src.indexOf(end);
    if (a === -1 || b === -1) throw new Error('Markers missing: ' + start);
    return src.slice(0, a) + block.replace(/\n/g, nl) + src.slice(b + end.length);
  };
  page = swap(page, '<!-- WRITING-ARCHIVE:START -->', '<!-- WRITING-ARCHIVE:END -->', r.block);
  page = swap(page, '<!-- WRITING-SCHEMA:START -->', '<!-- WRITING-SCHEMA:END -->', r.schema);
  fs.writeFileSync(file, page);
  console.log('Rebuilt archive: ' + data.writingClients.length + ' writing clients, ' + data.backlinkClients.length + ' off-page clients.');
}
