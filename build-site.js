/* Static-site generator: Calculator.net-style SEO pages for every calculator. */
var fs = require('fs');
var path = require('path');
var SEO = require('./js/seo-data.js');
require('./js/seo-data-extra.js'); // expands FEATURES to 40, adds 50 tools + buildOptions
require('./js/tools-300.js'); // registers 300 more working tools + auto-SEO
require('./js/tools-mega.js'); // ~2388 unit converters
require('./js/tools-families.js'); // text, generators, color tools
require('./js/tools-web.js'); // web & developer + SEO tools
require('./js/tools-interactive.js'); // image & PDF tools (client-side)
require('./js/tools-build.js'); // registers all __MEGA tools into CS.Calc + SEO

var SITE = 'https://calcsuite.example.com'; // canonical base (edit before deploying)
var BRAND = 'CalcSuite';
var ORDER = SEO.ORDER, TOOLS = SEO.TOOLS, CATS = SEO.CATS, FEATURES = SEO.FEATURES;

function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function li(items, cls) { return '<ul class="' + cls + '">' + items.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>'; }

function catList() {
  var map = {};
  ORDER.forEach(function (id) { var t = TOOLS[id]; (map[t.cat] = map[t.cat] || []).push(id); });
  return Object.keys(CATS).filter(function (c) { return map[c]; }).map(function (c) { return { name: c, slug: CATS[c].slug, items: map[c] }; });
}

function header(activeCat) {
  var nav = catList().map(function (c) {
    return '<a href="category-' + c.slug + '.html"' + (c.name === activeCat ? ' class="active"' : '') + '>' + esc(c.name) + '</a>';
  }).join('');
  return '<header class="site-top">' +
    '<div class="top-row">' +
      '<a class="logo" href="index.html"><span class="mark">\u2211</span><span>' + BRAND + '<small>2895+ free tools</small></span></a>' +
      '<div class="top-search"><input id="searchInput" type="text" placeholder="Search calculators\u2026" autocomplete="off"><button type="button" onclick="void 0">Search</button><div id="searchResults" class="sresults"></div></div>' +
      '<div class="top-tools"><select id="curSelect" title="Currency"></select><button id="themeToggle" title="Toggle theme" type="button">\u{1F319}</button></div>' +
    '</div>' +
    '<nav class="nav-strip"><div class="inner"><a href="index.html">All</a>' + nav + '</div></nav>' +
  '</header>';
}

function footer() {
  var cols = catList().map(function (c) {
    return '<a href="category-' + c.slug + '.html">' + esc(c.name) + ' (' + c.items.length + ')</a>';
  }).join('');
  return '<footer class="site-foot"><div class="foot-inner">' +
    '<div class="foot-cats"><h4>Categories</h4><div class="foot-cat-grid">' + cols + '</div></div>' +
    '<div><h4>' + BRAND + '</h4><a href="index.html">Home</a><a href="about.html">About</a><a href="contact.html">Contact</a><a href="account.html">My account</a><a href="admin.html">Admin panel</a></div>' +
    '<div><h4>Legal</h4><a href="privacy.html">Privacy Policy</a><a href="terms.html">Terms of Service</a><a href="disclaimer.html">Disclaimer</a><a href="cookies.html">Cookie Policy</a></div>' +
    '</div><div class="foot-bottom">\u00A9 ' + new Date().getFullYear() + ' ' + BRAND + '. All calculators run 100% offline in your browser. For educational use \u2014 verify important figures independently.</div></footer>';
}

function scripts(extraInline) {
  return ['<script defer src="js/core.js"></script>',
    '<script defer src="js/calculators-financial.js"></script>',
    '<script defer src="js/calculators-math.js"></script>',
    '<script defer src="js/calculators-health.js"></script>',
    '<script defer src="js/calculators-datetime.js"></script>',
    '<script defer src="js/calculators-extra.js"></script>',
    '<script defer src="js/seo-data.js"></script>',
    '<script defer src="js/seo-data-extra.js"></script>',
    '<script defer src="js/tools-300.js"></script>',
    '<script defer src="js/tools-mega.js"></script>',
    '<script defer src="js/tools-families.js"></script>',
    '<script defer src="js/tools-web.js"></script>',
    '<script defer src="js/tools-interactive.js"></script>',
    '<script defer src="js/tools-build.js"></script>',
    '<script defer src="js/app-extra.js"></script>',
    (extraInline ? '<script>' + extraInline + '</script>' : ''),
    '<script defer src="js/page.js"></script>'].join('\n');
}

function shell(opts) {
  var head = [
    '<!DOCTYPE html>', '<html lang="en" data-theme="light">', '<head>',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">',
    '<title>' + esc(opts.title) + '</title>',
    '<meta name="description" content="' + esc(opts.desc) + '">',
    (opts.keywords ? '<meta name="keywords" content="' + esc(opts.keywords) + '">' : ''),
    '<link rel="canonical" href="' + SITE + '/' + opts.file + '">',
    '<meta name="robots" content="index,follow">',
    '<meta name="theme-color" content="#1f6fb2">',
    // Open Graph
    '<meta property="og:type" content="website">',
    '<meta property="og:site_name" content="' + BRAND + '">',
    '<meta property="og:title" content="' + esc(opts.title) + '">',
    '<meta property="og:description" content="' + esc(opts.desc) + '">',
    '<meta property="og:url" content="' + SITE + '/' + opts.file + '">',
    // Twitter
    '<meta name="twitter:card" content="summary">',
    '<meta name="twitter:title" content="' + esc(opts.title) + '">',
    '<meta name="twitter:description" content="' + esc(opts.desc) + '">',
    '<link rel="icon" href="favicon.svg" type="image/svg+xml">',
    '<link rel="manifest" href="manifest.webmanifest">',
    '<script>if("serviceWorker" in navigator){window.addEventListener("load",function(){navigator.serviceWorker.register("sw.js").catch(function(){});});}</script>',
    '<link rel="stylesheet" href="css/styles.css">',
    '<link rel="stylesheet" href="css/site.css">',
    (opts.jsonld ? '<script type="application/ld+json">' + JSON.stringify(opts.jsonld) + '</script>' : ''),
    '<script defer src="js/site-config-data.js"></script>',
    '<script defer src="js/site-config.js"></script>',
    '</head>', '<body>'
  ].join('\n');
  return head + '\n' + opts.body + '\n' + footer() + '\n' + scripts(opts.inline) + '\n</body>\n</html>\n';
}

function breadcrumb(tool) {
  return '<nav class="breadcrumb"><a href="index.html">Home</a> \u203A <a href="category-' + CATS[tool.cat].slug + '.html">' + esc(tool.cat) + '</a> \u203A ' + esc(tool.name) + '</nav>';
}

function sidebar(tool) {
  var rel = (tool.related || []).map(function (id) {
    var t = TOOLS[id]; if (!t) return '';
    return '<li><a href="' + t.slug + '.html"><span class="ic">' + t.icon + '</span>' + esc(t.name) + '</a></li>';
  }).join('');
  var same = catList().filter(function (c) { return c.name === tool.cat; })[0];
  var sameLinks = same.items.map(function (id) {
    var t = TOOLS[id];
    return '<li><a href="' + t.slug + '.html"><span class="ic">' + t.icon + '</span>' + esc(t.name) + '</a></li>';
  }).join('');
  return '<aside class="side-col">' +
    '<div class="widget"><div class="wt">Related calculators</div><ul>' + rel + '</ul></div>' +
    '<div class="widget"><div class="wt">More in ' + esc(tool.cat) + '</div><ul>' + sameLinks + '</ul></div>' +
  '</aside>';
}

function toolPage(id) {
  var t = TOOLS[id];
  var file = t.slug + '.html';
  var featuresHtml = '<ul class="check-list two-col-list">' + FEATURES.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>';
  var optionsHtml = '<ol class="num-list two-col-list">' + SEO.buildOptions(t.options).map(function (o) { return '<li>' + esc(o) + '</li>'; }).join('') + '</ol>';
  var faqHtml = '<div class="faq">' + t.faqs.map(function (f) {
    return '<details><summary>' + esc(f.q) + '</summary><div class="ans">' + esc(f.a) + '</div></details>';
  }).join('') + '</div>';

  var jsonld = [
    { '@context': 'https://schema.org', '@type': 'WebApplication', name: t.name, url: SITE + '/' + file,
      applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any', browserRequirements: 'Requires JavaScript',
      description: t.desc, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      featureList: FEATURES.join(', ') },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE + '/index.html' },
      { '@type': 'ListItem', position: 2, name: t.cat, item: SITE + '/category-' + CATS[t.cat].slug + '.html' },
      { '@type': 'ListItem', position: 3, name: t.name, item: SITE + '/' + file }
    ] },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: t.faqs.map(function (f) {
      return { '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } };
    }) }
  ];

  var body = header(t.cat) +
    '<div class="wrap">' + breadcrumb(t) +
    '<div class="layout"><div class="main-col">' +
      '<h1 class="page-h1">' + t.icon + ' ' + esc(t.name) + '</h1>' +
      '<p class="page-sub">' + esc(t.intro) + '</p>' +
      '<div id="featBar" class="feat-bar"></div>' +
      '<div class="calc-panel"><div id="calcMount"></div></div>' +
      '<div class="section"><h2>About the ' + esc(t.name) + '</h2><p>' + esc(t.intro) + '</p><p>' + esc(t.name) + ' is part of the ' + BRAND + ' suite of free online calculators. It runs entirely in your browser, so your data stays private and it works even without an internet connection.</p></div>' +
      '<div class="section"><h2>40 Features</h2>' + featuresHtml + '</div>' +
      '<div class="section"><h2>40 Options &amp; Inputs</h2><p>This calculator gives you fine-grained control with the following options:</p>' + optionsHtml + '</div>' +
      '<div class="section faq"><h2>Frequently Asked Questions</h2>' + faqHtml + '</div>' +
    '</div>' + sidebar(t) + '</div></div>';

  var inline = 'window.__CALC_ID=' + JSON.stringify(id) + ';';
  return { file: file, html: shell({ title: t.title, desc: t.desc, keywords: t.keywords, file: file, jsonld: jsonld, body: body, inline: inline }) };
}

function homePage() {
  var file = 'index.html';
  var blocks = catList().map(function (c) {
    var tiles = c.items.slice(0, 8).map(function (id) {
      var t = TOOLS[id];
      return '<a class="tile-card" href="' + t.slug + '.html"><div class="ic">' + t.icon + '</div><h3>' + esc(t.name) + '</h3><p>' + esc(t.desc.split('.')[0]) + '.</p></a>';
    }).join('');
    var more = c.items.length > 8 ? '<a class="view-all" href="category-' + c.slug + '.html">View all ' + c.items.length + ' \u2192</a>' : '';
    return '<div class="cat-block"><div class="cat-head"><h2>' + esc(c.name) + '</h2>' + more + '</div><div class="tile-grid">' + tiles + '</div></div>';
  }).join('');
  var body = header('') +
    '<div class="wrap">' +
      '<div class="hub-hero"><h1>Free Online Calculators</h1><p>' + ORDER.length + ' fast, private, fully offline calculators for finance, math, health, date &amp; time \u2014 with charts, PDF/Excel export and dark mode.</p></div>' +
      blocks +
    '</div>';
  var jsonld = [
    { '@context': 'https://schema.org', '@type': 'WebSite', name: BRAND, url: SITE + '/',
      potentialAction: { '@type': 'SearchAction', target: SITE + '/index.html?q={search_term_string}', 'query-input': 'required name=search_term_string' } },
    { '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: ORDER.map(function (id, i) {
      return { '@type': 'ListItem', position: i + 1, name: TOOLS[id].name, url: SITE + '/' + TOOLS[id].slug + '.html' };
    }) }
  ];
  return { file: file, html: shell({ title: BRAND + ' \u2013 2895+ Free Online Tools \u2013 Calculators, Converters, PDF & Image', desc: '2895+ free online tools & converters: calculators, unit converters, PDF tools, image tools, text & developer utilities. EMI, SIP, tax, BMI and more \u2014 fast, mobile-friendly, private and fully offline.', keywords: 'calculator, online calculator, unit converter, emi calculator, sip calculator, bmi calculator, tax calculator, length converter, temperature converter', file: file, jsonld: jsonld, body: body }) };
}

function categoryPage(c) {
  var file = 'category-' + c.slug + '.html';
  var name = Object.keys(CATS).filter(function (k) { return CATS[k].slug === c.slug; })[0];
  var tiles = c.items.map(function (id) {
    var t = TOOLS[id];
    return '<a class="tile-card" href="' + t.slug + '.html"><div class="ic">' + t.icon + '</div><h3>' + esc(t.name) + '</h3><p>' + esc(t.desc.split('.')[0]) + '.</p></a>';
  }).join('');
  var body = header(name) +
    '<div class="wrap"><nav class="breadcrumb"><a href="index.html">Home</a> \u203A ' + esc(name) + '</nav>' +
    '<h1 class="page-h1">' + esc(name) + ' Calculators</h1><p class="page-sub">' + esc(CATS[name].desc) + '</p>' +
    '<div class="tile-grid">' + tiles + '</div></div>';
  var jsonld = { '@context': 'https://schema.org', '@type': 'CollectionPage', name: name + ' Calculators', url: SITE + '/' + file };
  return { file: file, html: shell({ title: name + ' Calculators \u2013 ' + BRAND, desc: CATS[name].desc + ' Free online ' + name.toLowerCase() + ' calculators that work offline.', keywords: name.toLowerCase() + ' calculator, ' + c.items.map(function (id) { return TOOLS[id].name.toLowerCase(); }).join(', '), file: file, jsonld: jsonld, body: body }) };
}

function aboutPage() {
  var file = 'about.html';
  var body = header('') + '<div class="wrap"><nav class="breadcrumb"><a href="index.html">Home</a> \u203A About</nav>' +
    '<h1 class="page-h1">About ' + BRAND + '</h1>' +
    '<div class="section" data-policy="about"><p>' + BRAND + ' is a free collection of ' + ORDER.length + ' online tools and calculators covering finance, math, health and date &amp; time. Every tool runs entirely in your browser \u2014 nothing is uploaded, and everything works offline.</p>' +
    '<p>Each calculator includes interactive charts, step-by-step results, PDF and Excel export, shareable links, an embed option, dark mode and a mobile-friendly layout.</p></div></div>';
  return { file: file, html: shell({ title: 'About \u2013 ' + BRAND, desc: 'About ' + BRAND + ', a free suite of ' + ORDER.length + ' offline calculators.', keywords: 'about calcsuite', file: file, body: body }) };
}

/* ---------- auth / admin / policy pages ---------- */
var PRIVACY = '<p><b>' + BRAND + '</b> respects your privacy. Every tool runs entirely in your browser \u2014 your inputs, files and results are processed locally and are never uploaded to any server.</p><h3>What we store</h3><p>Optional preferences (theme, currency), your saved calculations, favorites and any account you create are stored only in your browser\u2019s local storage, on your device.</p><h3>Cookies &amp; analytics</h3><p>This static site sets no tracking cookies by default. If you self-host and add analytics, disclose it here.</p><h3>Your control</h3><p>You can clear all stored data at any time from your browser settings, or from the account and admin screens.</p>';
var TERMS = '<p>By using ' + BRAND + ' you agree to these terms. The tools are provided \u201Cas is\u201D for general informational and educational purposes.</p><h3>No professional advice</h3><p>Results are estimates and must not be treated as financial, medical, legal or tax advice. Always verify important figures with a qualified professional.</p><h3>Acceptable use</h3><p>You may use, embed and self-host these tools freely. You may not misrepresent them or hold us liable for any loss arising from their use.</p>';
var DISCLAIMER = '<p>Every calculator and converter on ' + BRAND + ' is provided for general information only and may contain errors. We make no warranty as to accuracy or fitness for any particular purpose.</p><p>Use the results at your own risk and independently verify anything important before relying on it.</p>';
var COOKIES = '<p>' + BRAND + ' does not set advertising or tracking cookies. We use your browser\u2019s local storage to remember preferences (theme, currency), your saved calculations and your account \u2014 all kept on your device.</p><p>You can clear this data at any time from your browser settings.</p>';
var CONTACT = '<p>We would love to hear from you. For feedback, bug reports or feature requests, reach out:</p><ul><li>Email: <a href="mailto:hello@example.com">hello@example.com</a></li></ul><p class="muted">(Update this address before publishing your site.)</p>';
function authShell(file, title, desc, inner) {
  var body = header('') + '<div class="wrap"><nav class="breadcrumb"><a href="index.html">Home</a> \u203A ' + esc(title) + '</nav>' + inner + '</div>';
  return { file: file, html: shell({ title: title + ' \u2013 ' + BRAND, desc: desc, keywords: title.toLowerCase() + ', ' + BRAND, file: file, body: body }) };
}
function loginPage() {
  return authShell('login.html', 'Login', 'Log in to your ' + BRAND + ' account to save favorites and history.', '<h1 class="page-h1">Login</h1><div class="auth-card"><form id="authLoginForm"><label>Email<br><input type="email" id="liEmail" autocomplete="username" required></label><label>Password<br><input type="password" id="liPass" autocomplete="current-password" required></label><button class="btn" type="submit">Login</button></form><div id="liMsg" class="auth-msg"></div><p class="muted">No account yet? <a href="signup.html">Sign up free</a></p></div>');
}
function signupPage() {
  return authShell('signup.html', 'Sign Up', 'Create a free ' + BRAND + ' account to save favorites and calculation history.', '<h1 class="page-h1">Create your account</h1><div class="auth-card"><form id="authSignupForm"><label>Name<br><input type="text" id="suName" autocomplete="name" required></label><label>Email<br><input type="email" id="suEmail" autocomplete="username" required></label><label>Password<br><input type="password" id="suPass" autocomplete="new-password" required></label><button class="btn" type="submit">Sign up</button></form><div id="suMsg" class="auth-msg"></div><p class="muted">Already registered? <a href="login.html">Login</a></p></div>');
}
function accountPage() {
  return authShell('account.html', 'My Account', 'Manage your ' + BRAND + ' account, favorites and history.', '<h1 class="page-h1">My Account</h1><div id="accountRoot"></div>');
}
function adminPage() {
  return authShell('admin.html', 'Admin Panel', 'Full control panel for ' + BRAND + ': manage every tool, page, policy and user.', '<h1 class="page-h1">Admin Control Panel</h1><p class="muted">Manage tools, pages, policies, settings and users. Default password: admin123 (change it in Settings).</p><div id="adminRoot"></div>');
}
function policyPage(file, key, title, desc, defaultHtml) {
  return authShell(file, title, desc, '<h1 class="page-h1">' + esc(title) + '</h1><div class="section" data-policy="' + key + '">' + defaultHtml + '</div>');
}

/* ---------- write everything ---------- */
var OUT = __dirname;
var pages = [];
pages.push(homePage());
pages.push(aboutPage());
pages.push(loginPage());
pages.push(signupPage());
pages.push(accountPage());
pages.push(adminPage());
pages.push(policyPage('privacy.html', 'privacy', 'Privacy Policy', 'How ' + BRAND + ' handles your data \u2014 everything stays in your browser.', PRIVACY));
pages.push(policyPage('terms.html', 'terms', 'Terms of Service', 'The terms for using ' + BRAND + ' tools and calculators.', TERMS));
pages.push(policyPage('disclaimer.html', 'disclaimer', 'Disclaimer', 'Accuracy and liability disclaimer for ' + BRAND + '.', DISCLAIMER));
pages.push(policyPage('cookies.html', 'cookies', 'Cookie Policy', 'How ' + BRAND + ' uses cookies and local storage.', COOKIES));
pages.push(policyPage('contact.html', 'contact', 'Contact', 'Get in touch with the ' + BRAND + ' team.', CONTACT));
catList().forEach(function (c) { pages.push(categoryPage(c)); });
ORDER.forEach(function (id) { pages.push(toolPage(id)); });

pages.forEach(function (p) { fs.writeFileSync(path.join(OUT, p.file), p.html); });

/* sitemap.xml */
var urls = pages.map(function (p) {
  var pr = p.file === 'index.html' ? '1.0' : (p.file.indexOf('category-') === 0 ? '0.7' : '0.8');
  return '  <url><loc>' + SITE + '/' + p.file + '</loc><changefreq>monthly</changefreq><priority>' + pr + '</priority></url>';
}).join('\n');
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls + '\n</urlset>\n');

/* robots.txt */
fs.writeFileSync(path.join(OUT, 'robots.txt'), 'User-agent: *\nAllow: /\nSitemap: ' + SITE + '/sitemap.xml\n');

/* manifest */
fs.writeFileSync(path.join(OUT, 'manifest.webmanifest'), JSON.stringify({
  name: BRAND + ' Calculators', short_name: BRAND, start_url: 'index.html', display: 'standalone',
  background_color: '#f4f6f8', theme_color: '#1f6fb2',
  icons: [{ src: 'favicon.svg', sizes: 'any', type: 'image/svg+xml' }]
}, null, 2));

console.log('Generated ' + pages.length + ' HTML pages + sitemap + robots + manifest.');
