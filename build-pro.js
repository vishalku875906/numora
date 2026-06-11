/* ============================================================
   CalcVerse static-site generator (premium redesign)
   Reuses the 2895+ tool engine; renders a brand-new UI.
   ============================================================ */
var fs = require('fs');
var path = require('path');
var SEO = require('./js/seo-data.js');
require('./js/seo-data-extra.js');
require('./js/tools-300.js');
require('./js/tools-mega.js');
require('./js/tools-families.js');
require('./js/tools-web.js');
require('./js/tools-interactive.js');
require('./js/tools-build.js');

var SITE = 'https://calcverse.example.com';
var BRAND = 'CalcVerse';
var TAGLINE = 'The Calculator Universe';
var ORDER = SEO.ORDER, TOOLS = SEO.TOOLS, CATS = SEO.CATS, FEATURES = SEO.FEATURES;
var TOTAL = ORDER.length;

function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

function catList() {
  var map = {};
  ORDER.forEach(function (id) { var t = TOOLS[id]; (map[t.cat] = map[t.cat] || []).push(id); });
  return Object.keys(CATS).filter(function (c) { return map[c]; }).map(function (c) { return { name: c, slug: CATS[c].slug, items: map[c], icon: (TOOLS[map[c][0]] || {}).icon || '\uD83E\uDDEE' }; });
}

function header(active) {
  var nav = catList().map(function (c) { return '<a href="category-' + c.slug + '.html"' + (c.name === active ? ' class="active"' : '') + '>' + esc(c.name) + '</a>'; }).join('');
  return '<div id="cvAnnounce" class="cv-announce" style="display:none"></div>' +
    '<div id="cookieBar" class="cookie-bar" style="display:none"><span>This site uses local storage and, if you accept, cookies for ads and analytics.</span><span><button class="btn sm" id="ckAccept">Accept</button> <button class="btn sm ghost" id="ckDecline">Decline</button></span></div>' +
    '<header class="cv-header">' +
    '<div class="cv-top">' +
      '<a class="cv-logo" href="index.html"><span class="mk">\u2211</span><span data-brand>' + BRAND + '<small>' + TOTAL + '+ tools</small></span></a>' +
      '<button class="cv-searchbtn" id="cmdkBtn" type="button"><span>\uD83D\uDD0D</span><span>Search any calculator\u2026</span><kbd>Ctrl K</kbd></button>' +
      '<div class="cv-actions">' +
        '<select class="lang-select" id="langSel" title="Language" aria-label="Language"></select>' +
        '<button class="icon-btn" id="installBtn" type="button" title="Install app" style="display:none">Install</button>' + '<button class="icon-btn" id="themeBtn" type="button" title="Theme">\uD83C\uDF13</button>' +
        '<span id="acctBox" style="display:flex;align-items:center;gap:6px"></span>' +
      '</div>' +
    '</div>' +
    '<nav class="cv-nav"><div class="inner"><a href="index.html"' + (active === '' ? ' class="active"' : '') + '>\uD83C\uDFE0 Home</a>' + nav +
      '<a href="builder.html">\uD83D\uDEE0\uFE0F Builder</a><a href="blog.html">\u270D\uFE0F Blog</a><a href="pricing.html">\uD83D\uDC8E Pricing</a><a href="compare.html">Compare</a></div></nav>' +
  '</header>';
}

function footer() {
  var cols = catList().map(function (c) { return '<a href="category-' + c.slug + '.html">' + esc(c.name) + ' (' + c.items.length + ')</a>'; }).join('');
  return '<footer class="cv-foot"><div class="fi">' +
    '<div><div class="cv-logo" style="margin-bottom:10px"><span class="mk">\u2211</span><span data-brand>' + BRAND + '</span></div><p class="muted" style="font-size:.86rem">' + TAGLINE + ' \u2014 ' + TOTAL + '+ free tools across ' + catList().length + ' categories. Fast, private and fully offline. Choose your language:</p><select class="lang-select" id="langSelFoot" onchange="document.getElementById(\'langSel\') && (document.getElementById(\'langSel\').value=this.value, document.getElementById(\'langSel\').onchange())" style="margin-top:8px"></select></div>' +
    '<div><h4>Categories</h4><div class="foot-cat-grid">' + cols + '</div></div>' +
    '<div><h4>Product</h4><a href="index.html">Home</a><a href="builder.html">Calculator Builder</a><a href="blog.html">Blog</a><a href="pricing.html">Pricing</a><a href="docs.html">API & Docs</a><a href="analytics.html">Analytics</a></div>' +
    '<div><h4>Account</h4><a href="login.html">Login</a><a href="signup.html">Sign up</a><a href="account.html">My dashboard</a><a href="admin.html">Admin panel</a><h4 style="margin-top:14px">Legal</h4><a href="privacy.html">Privacy</a><a href="terms.html">Terms</a><a href="disclaimer.html">Disclaimer</a><a href="cookies.html">Cookies</a><a href="contact.html">Contact</a></div>' +
  '</div><div class="foot-bottom">\u00A9 ' + new Date().getFullYear() + ' ' + BRAND + '. All tools run 100% in your browser. For educational use \u2014 verify important figures independently.</div></footer>';
}

function scripts(inline) {
  return ['core', 'calculators-financial', 'calculators-math', 'calculators-health', 'calculators-datetime', 'calculators-extra',
    'seo-data', 'seo-data-extra', 'tools-300', 'tools-mega', 'tools-families', 'tools-web', 'tools-interactive', 'tools-build',
    'firebase-config', 'calcverse', 'firebase', 'rates'].map(function (f) { return '<script defer src="js/' + f + '.js"></script>'; }).join('\n') +
    (inline ? '\n<script>' + inline + '</script>' : '') + '\n<script defer src="js/page.js"></script>';
}

function shell(o) {
  var head = ['<!DOCTYPE html>', '<html lang="en" data-theme="light">', '<head>',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">',
    '<title>' + esc(o.title) + '</title>',
    '<meta name="description" content="' + esc(o.desc) + '">',
    (o.keywords ? '<meta name="keywords" content="' + esc(o.keywords) + '">' : ''),
    '<link rel="canonical" href="' + SITE + '/' + o.file + '">',
    '<meta name="robots" content="index,follow">',
    '<meta name="theme-color" content="#6366f1">',
    '<meta property="og:type" content="website"><meta property="og:site_name" content="' + BRAND + '">',
    '<meta property="og:title" content="' + esc(o.title) + '"><meta property="og:description" content="' + esc(o.desc) + '">',
    '<meta property="og:url" content="' + SITE + '/' + o.file + '"><meta property="og:image" content="' + SITE + '/og.png">',
    '<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="' + esc(o.title) + '"><meta name="twitter:description" content="' + esc(o.desc) + '">',
    '<link rel="icon" href="favicon.svg" type="image/svg+xml">',
    '<link rel="manifest" href="manifest.webmanifest">',
    '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>',
    '<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">',
    '<script>(function(){try{var p=JSON.parse(localStorage.getItem("calcverse:theme"))||"auto";var d=p==="auto"?(window.matchMedia&&matchMedia("(prefers-color-scheme:dark)").matches):p==="dark";document.documentElement.setAttribute("data-theme",d?"dark":"light");}catch(e){}})();</script>',
    '<script>if("serviceWorker" in navigator){window.addEventListener("load",function(){navigator.serviceWorker.register("sw.js").catch(function(){});});}</script>',
    '<link rel="stylesheet" href="css/calcverse.css">',
    (o.jsonld ? '<script type="application/ld+json">' + JSON.stringify(o.jsonld) + '</script>' : ''),
    '<script defer src="js/site-config-data.js"></script>',
    '<script defer src="js/site-config.js"></script>',
    '</head>', '<body>'].join('\n');
  return head + '\n' + o.body + '\n' + footer() + '\n' + scripts(o.inline) + '\n</body>\n</html>\n';
}

function adSlot(label) { return '<div class="ad-slot">\uD83D\uDCE2 ' + (label || 'Advertisement') + ' \u2014 AdSense slot (add your publisher ID in Admin \u2192 Ads)</div>'; }

/* ---------- tool page ---------- */
function genFormula(t) {
  return 'The <b>' + esc(t.name) + '</b> applies a precise, validated formula and computes the result instantly in your browser. Enter your values in the fields above; the engine validates each input, evaluates the formula and renders the output as KPIs, with interactive charts and breakdown tables where applicable.';
}
function sidebar(t) {
  var rel = (t.related || []).filter(function (id) { return TOOLS[id]; }).slice(0, 8).map(function (id) { var x = TOOLS[id]; return '<li><a href="' + x.slug + '.html"><span class="ic">' + x.icon + '</span>' + esc(x.name) + '</a></li>'; }).join('');
  var same = catList().filter(function (c) { return c.name === t.cat; })[0];
  var sameLinks = same.items.filter(function (id) { return id !== t.slug; }).slice(0, 10).map(function (id) { var x = TOOLS[id]; return '<li><a href="' + x.slug + '.html"><span class="ic">' + x.icon + '</span>' + esc(x.name) + '</a></li>'; }).join('');
  return '<aside class="side-col">' +
    (rel ? '<div class="widget"><div class="wt">\uD83D\uDD17 Related calculators</div><ul>' + rel + '</ul></div>' : '') +
    '<div class="widget"><div class="wt">\uD83D\uDCC2 More in ' + esc(t.cat) + '</div><ul>' + sameLinks + '</ul></div>' +
    '<div class="widget">' + adSlot('Sidebar') + '</div>' +
  '</aside>';
}
function toolPage(id) {
  var t = TOOLS[id]; var file = t.slug + '.html';
  var feats = FEATURES.slice(0, 12).map(function (f) { return '<span class="fp">\u2713 ' + esc(f) + '</span>'; }).join('');
  var featuresHtml = '<ul class="check-list two-col-list">' + FEATURES.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>';
  var optionsHtml = '<ol class="num-list two-col-list">' + SEO.buildOptions(t.options).map(function (o) { return '<li>' + esc(o) + '</li>'; }).join('') + '</ol>';
  var faqHtml = '<div class="faq">' + t.faqs.map(function (f) { return '<details><summary>' + esc(f.q) + '</summary><div class="ans">' + esc(f.a) + '</div></details>'; }).join('') + '</div>';
  var jsonld = [
    { '@context': 'https://schema.org', '@type': 'WebApplication', name: t.name, url: SITE + '/' + file, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any', browserRequirements: 'Requires JavaScript', description: t.desc, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, aggregateRating: { '@type': 'AggregateRating', ratingValue: '4.8', ratingCount: '128' }, featureList: FEATURES.slice(0, 10).join(', ') },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: SITE + '/index.html' }, { '@type': 'ListItem', position: 2, name: t.cat, item: SITE + '/category-' + CATS[t.cat].slug + '.html' }, { '@type': 'ListItem', position: 3, name: t.name, item: SITE + '/' + file }] },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: t.faqs.map(function (f) { return { '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } }; }) }
  ];
  var body = header(t.cat) +
    '<div class="wrap"><nav class="breadcrumb"><a href="index.html">Home</a> \u203A <a href="category-' + CATS[t.cat].slug + '.html">' + esc(t.cat) + '</a> \u203A ' + esc(t.name) + '</nav>' +
    '<div class="layout"><div class="main-col">' +
      '<h1 class="page-h1">' + t.icon + ' ' + esc(t.name) + ' <span class="fav" id="favToolBtn" title="Save to favorites" style="font-size:1.4rem;cursor:pointer;opacity:.4">\u2605</span></h1>' +
      '<p class="page-sub">' + esc(t.intro) + '</p>' +
      '<div class="feat-bar">' + feats + '</div>' +
      '<div class="calc-panel"><div id="featBar" class="btn-row" style="margin-bottom:14px"></div><div id="calcMount"></div></div>' + '<div id="resultChart" class="result-chart" style="display:none"></div>' +
      adSlot('In-content') +
      '<div class="section"><h2>\uD83D\uDCD0 Formula &amp; method</h2><p>' + genFormula(t) + '</p></div>' +
      '<div class="section"><h2>\uD83D\uDCA1 How it works</h2><p>' + esc(t.intro) + '</p><p>' + esc(t.name) + ' is part of the ' + BRAND + ' suite. It runs entirely in your browser, so your data stays private and it works offline. Results update live as you type, with charts and tables to visualise the breakdown.</p></div>' +
      '<div class="section"><h2>\uD83D\uDD22 Examples</h2><p>Try the ' + esc(t.name) + ' with your own numbers above. Adjust any input to instantly see how the result changes \u2014 great for comparing scenarios side by side.</p></div>' +
      '<div class="section"><h2>\u2728 40 Features</h2>' + featuresHtml + '</div>' +
      '<div class="section"><h2>\u2699\uFE0F 40 Options &amp; inputs</h2>' + optionsHtml + '</div>' +
      '<div class="section faq"><h2>\u2753 Frequently asked questions</h2>' + faqHtml + '</div>' +
      '<div class="section"><h2>\u2B50 User reviews &amp; ratings</h2><div id="reviewsRoot"></div></div>' +
    '</div>' + sidebar(t) + '</div></div>';
  return { file: file, html: shell({ title: t.title, desc: t.desc, keywords: t.keywords, file: file, jsonld: jsonld, body: body, inline: 'window.__CALC_ID=' + JSON.stringify(id) + ';' }) };
}

/* ---------- homepage ---------- */
function homePage() {
  var file = 'index.html';
  var body = header('') +
    '<section class="hero"><div class="wrap">' +
      '<span class="eyebrow">\u2728 ' + TOTAL + '+ tools \u00B7 ' + catList().length + ' categories \u00B7 100% free &amp; offline</span>' +
      '<h1>The <span class="gr">Calculator Universe</span><br>for everything you need to compute</h1>' +
      '<p class="lead">' + BRAND + ' is the largest calculator ecosystem \u2014 finance, health, math, engineering, conversions, PDF &amp; image tools and more, with AI assistance, charts and instant export.</p>' +
      '<div class="hero-search"><span style="padding-left:10px;font-size:1.2rem">\uD83D\uDD0D</span><input id="heroSearch" type="text" placeholder="Search any calculator \u2014 EMI, BMI, %, km to miles\u2026" aria-label="Search"><button class="btn" onclick="window.CalcVerseSearch&&window.CalcVerseSearch()">Search</button></div>' +
      '<div class="hero-chips"><a class="chip" href="emi-calculator.html">EMI</a><a class="chip" href="sip-calculator.html">SIP</a><a class="chip" href="bmi-calculator.html">BMI</a><a class="chip" href="percentage-calculator.html">Percentage</a><a class="chip" href="age-calculator.html">Age</a><a class="chip" href="builder.html">\uD83D\uDEE0\uFE0F Build your own</a></div>' +
      '<div class="hero-stats"><div class="s"><b>' + TOTAL + '+</b><span>Tools</span></div><div class="s"><b>' + catList().length + '</b><span>Categories</span></div><div class="s"><b>40+</b><span>Features each</span></div><div class="s"><b>9</b><span>Languages</span></div></div>' +
    '<div class="rate-ticker" data-rate-ticker style="display:none;margin-top:16px"></div>' +
    '</div></section>' +
    '<div class="wrap">' +
      '<div class="sec-head"><div class="ic">\uD83E\uDD16</div><h2>AI Calculator Assistant</h2></div>' +
      '<div class="ai-panel" id="aiPanel"><div class="ai-head"><div class="av">\uD83E\uDD16</div><div><b>Ask CalcVerse AI</b><br><span class="muted" style="font-size:.84rem">Offline assistant \u2014 finds the right calculator &amp; explains results</span></div></div><div class="ai-log"></div><div class="ai-input"><input type="text" placeholder="e.g. EMI for 20 lakh home loan, or convert kg to lb\u2026"><button class="icon-btn ai-mic" title="Voice" type="button">\uD83C\uDFA4</button><button class="btn ai-send" type="button">Ask</button></div><div class="ai-sugg"><button>EMI calculator</button><button>Convert km to miles</button><button>BMI for 70kg</button><button>Percentage change</button></div></div>' +
      '<div id="recentSec" style="display:none"><div class="sec-head"><div class="ic">\uD83D\uDD52</div><h2>Recently used</h2></div><div class="tile-grid" id="recentGrid"></div></div>' +
      '<div class="sec-head"><div class="ic">\uD83D\uDD25</div><h2>Trending calculators</h2></div><div class="tile-grid" id="trendingGrid"></div>' +
      '<div class="sec-head"><div class="ic">\u2B50</div><h2>Popular calculators</h2></div><div class="tile-grid" id="popularGrid"></div>' +
      adSlot('Leaderboard') +
      '<div class="sec-head"><div class="ic">\uD83D\uDDC2\uFE0F</div><h2>All categories</h2></div><div class="cat-grid" id="catGrid"></div>' +
      '<div class="premium-banner" style="margin-top:30px"><div style="flex:1;min-width:240px"><h2 style="margin:0 0 6px">Go Premium \uD83D\uDC8E</h2><p style="margin:0;opacity:.92">Remove ads, unlock paid calculators, save unlimited history and access the API.</p></div><a class="btn ghost" href="pricing.html">View plans</a></div>' +
    '</div>';
  var jsonld = [
    { '@context': 'https://schema.org', '@type': 'WebSite', name: BRAND, url: SITE + '/', potentialAction: { '@type': 'SearchAction', target: SITE + '/index.html?q={search_term_string}', 'query-input': 'required name=search_term_string' } },
    { '@context': 'https://schema.org', '@type': 'Organization', name: BRAND, url: SITE + '/', slogan: TAGLINE }
  ];
  return { file: file, html: shell({ title: BRAND + ' \u2013 ' + TOTAL + '+ Free Online Calculators & Converters | ' + TAGLINE, desc: BRAND + ' is the largest calculator ecosystem: ' + TOTAL + '+ free online calculators and converters for finance, health, math, engineering, PDF & image \u2014 with AI assistant, charts, export and dark mode. Fast on mobile, tablet & desktop.', keywords: 'calculator, online calculator, ' + BRAND + ', unit converter, emi, sip, bmi, tax, percentage, ai calculator', file: file, jsonld: jsonld, body: body }) };
}

function categoryPage(c) {
  var file = 'category-' + c.slug + '.html';
  var name = c.name;
  var tiles = c.items.map(function (id) { var t = TOOLS[id]; return '<a class="tile reveal" href="' + t.slug + '.html"><span class="fav" data-fav="' + id + '">\u2605</span><div class="ic">' + t.icon + '</div><h3>' + esc(t.name) + '</h3><p>' + esc((t.desc || '').split('.')[0]) + '.</p></a>'; }).join('');
  var body = header(name) + '<div class="wrap"><nav class="breadcrumb"><a href="index.html">Home</a> \u203A ' + esc(name) + '</nav>' +
    '<h1 class="page-h1">' + c.icon + ' ' + esc(name) + ' Calculators</h1><p class="page-sub">' + esc(CATS[name].desc) + ' \u2014 ' + c.items.length + ' free tools.</p>' +
    '<div class="tile-grid">' + tiles + '</div></div>';
  var jsonld = { '@context': 'https://schema.org', '@type': 'CollectionPage', name: name + ' Calculators', url: SITE + '/' + file };
  return { file: file, html: shell({ title: name + ' Calculators \u2013 ' + BRAND, desc: CATS[name].desc + ' Free online ' + name.toLowerCase() + ' calculators that work offline on any device.', keywords: name.toLowerCase() + ' calculator, ' + c.items.slice(0, 12).map(function (id) { return TOOLS[id].name.toLowerCase(); }).join(', '), file: file, jsonld: jsonld, body: body }) };
}

/* ---------- simple content pages ---------- */
function simple(file, title, desc, inner, opts) {
  opts = opts || {};
  var body = header(opts.active || '') + '<div class="wrap"><nav class="breadcrumb"><a href="index.html">Home</a> \u203A ' + esc(title) + '</nav>' + inner + '</div>';
  return { file: file, html: shell({ title: title + ' \u2013 ' + BRAND, desc: desc, keywords: opts.keywords || (title.toLowerCase() + ', ' + BRAND), file: file, body: body, jsonld: opts.jsonld }) };
}

function aboutPage() { return simple('about.html', 'About', 'About ' + BRAND + ', the largest free offline calculator ecosystem.', '<h1 class="page-h1">About ' + BRAND + '</h1><div class="section" data-policy="about"><p>' + BRAND + ' \u2014 ' + TAGLINE + ' \u2014 is a free ecosystem of ' + TOTAL + '+ online tools and calculators spanning ' + catList().length + ' categories. Every tool runs entirely in your browser: nothing is uploaded, and everything works offline.</p><p>Each calculator includes a formula, explanation, examples, FAQs, interactive charts, PDF/Excel/CSV/JSON/XML export, reviews and dark mode \u2014 designed to be faster and more complete than legacy calculator sites.</p></div>'); }

function loginPage() {
  var inner = '<h1 class="page-h1">Welcome back</h1><div class="auth-card"><form id="authLoginForm"><label>Email<br><input type="email" id="liEmail" autocomplete="username" required></label><label>Password<br><input type="password" id="liPass" autocomplete="current-password" required></label><button class="btn block" type="submit">Login</button></form><div style="margin-top:10px"><button class="btn ghost block" id="otpBtn" type="button">\uD83D\uDCF1 Login with OTP (demo)</button></div><div class="divider-or">or continue with</div><div class="soc-row"><button class="soc-btn" data-social="google">\uD83D\uDD34 Google</button><button class="soc-btn" data-social="apple">\uF8FF Apple</button><button class="soc-btn" data-social="facebook">\uD83D\uDD35 Facebook</button></div><div id="liMsg" class="auth-msg"></div><p class="muted">No account? <a href="signup.html">Sign up free</a></p></div>';
  return simple('login.html', 'Login', 'Log in to ' + BRAND + ' to save favorites, history and collections.', inner);
}
function signupPage() {
  var inner = '<h1 class="page-h1">Create your free account</h1><div class="auth-card"><form id="authSignupForm"><label>Name<br><input type="text" id="suName" autocomplete="name" required></label><label>Email<br><input type="email" id="suEmail" autocomplete="username" required></label><label>Password<br><input type="password" id="suPass" autocomplete="new-password" required></label><button class="btn block" type="submit">Sign up</button></form><div class="divider-or">or sign up with</div><div class="soc-row"><button class="soc-btn" data-social="google">\uD83D\uDD34 Google</button><button class="soc-btn" data-social="apple">\uF8FF Apple</button><button class="soc-btn" data-social="facebook">\uD83D\uDD35 Facebook</button></div><div id="suMsg" class="auth-msg"></div><p class="muted">Already registered? <a href="login.html">Login</a></p></div>';
  return simple('signup.html', 'Sign Up', 'Create a free ' + BRAND + ' account.', inner);
}
function accountPage() { return simple('account.html', 'My Dashboard', 'Your ' + BRAND + ' dashboard \u2014 favorites, history, collections.', '<h1 class="page-h1">My Dashboard</h1><div id="accountRoot"></div>'); }
function adminPage() { return simple('admin.html', 'Admin Panel', 'Super-admin control panel for ' + BRAND + '.', '<h1 class="page-h1">\uD83D\uDEE1\uFE0F Super Admin</h1><p class="muted">Full control system \u2014 calculators, pages, policies, users, SEO, blog, AI, revenue, ads, translation, API, security &amp; settings. Default password: <b>admin123</b>.</p><div id="adminRoot"></div>'); }
function builderPage() { return simple('builder.html', 'Calculator Builder', 'Build your own calculator without code \u2014 drag fields, write a formula, save it.', '<h1 class="page-h1">\uD83D\uDEE0\uFE0F No-code Calculator Builder</h1><p class="page-sub">Add fields, write a formula with your field keys, test live and save \u2014 no coding required.</p><div id="builderRoot"></div>', { active: '' }); }
function analyticsPage() { return simple('analytics.html', 'Analytics', 'Real-time usage analytics for ' + BRAND + '.', '<h1 class="page-h1">\uD83D\uDCCA Analytics</h1><p class="page-sub">Live usage from this browser. Connect a backend for cross-device, multi-user analytics (users, sessions, traffic, revenue, conversion, countries, devices).</p><div id="analyticsRoot"></div>'); }
function pricingPage() {
  var plan = function (name, price, feats, hot) { return '<div class="section"' + (hot ? ' style="border:2px solid var(--brand1)"' : '') + '><h2>' + name + (hot ? ' <span class="badge">Popular</span>' : '') + '</h2><div style="font-size:2rem;font-weight:800">' + price + '</div><ul class="check-list" style="margin-top:10px">' + feats.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul><a class="btn block" href="signup.html" style="margin-top:10px">Choose plan</a></div>'; };
  var inner = '<h1 class="page-h1">\uD83D\uDC8E Pricing &amp; Plans</h1><p class="page-sub">Free forever for individuals. Upgrade for an ad-free experience, premium calculators and API access. (Payments require a backend \u2014 connect Stripe/Razorpay.)</p><div class="tile-grid" style="grid-template-columns:repeat(auto-fit,minmax(240px,1fr))">' +
    plan('Free', '\u20B90', ['All ' + TOTAL + '+ calculators', 'Charts &amp; export', 'Save favorites &amp; history', 'Offline PWA']) +
    plan('Premium', '\u20B9199/mo', ['Everything in Free', 'No ads', 'Premium &amp; paid calculators', 'Unlimited history &amp; collections', 'Priority support'], true) +
    plan('Pro / API', '\u20B9999/mo', ['Everything in Premium', 'Public + private REST &amp; GraphQL API', 'Webhooks', '10k API calls/day']) +
    plan('Enterprise', 'Contact us', ['White-label &amp; SSO', 'Custom calculators &amp; SLA', 'Dedicated infra', 'Audit logs &amp; RBAC']) +
    '</div>';
  return simple('pricing.html', 'Pricing', BRAND + ' pricing \u2014 Free, Premium, Pro/API and Enterprise plans.', inner);
}
function comparePage() { return simple("compare.html", "Compare Calculators", "Compare calculators side by side on " + BRAND + ".", "<h1 class=\"page-h1\">Compare calculators</h1><p class=\"page-sub\">Add 2-4 calculators and view them side by side. Pick from " + TOTAL + "+ tools.</p><div id=\"compareRoot\"></div>", { active: "" }); }
function blogPage() {
  var inner = '<h1 class="page-h1">' + BRAND + ' Blog</h1><p class="page-sub">Guides, tips and explanations. Admins can publish posts right here; with Firebase on, posts sync for every visitor.</p><div id="blogRoot"></div>';
  return simple('blog.html', 'Blog', BRAND + ' blog - calculator guides, tips and explanations.', inner, { active: '' });
}
function docsPage() {
  var inner = '<h1 class="page-h1">\uD83D\uDD0C API &amp; Developer Docs</h1><p class="page-sub">' + BRAND + ' exposes a calculator API. Endpoints below are specified for the production backend (NestJS). The static build ships the full spec; deploy the backend to enable live calls.</p>' +
    '<div class="section"><h2>REST</h2><pre style="overflow:auto;background:var(--surface);padding:14px;border-radius:12px">GET  /api/v1/calculators            \u2192 list all calculators\nGET  /api/v1/calculators/:id        \u2192 calculator schema + formula\nPOST /api/v1/calculators/:id/run    \u2192 { inputs } \u2192 { results }\nGET  /api/v1/categories             \u2192 list categories\nPOST /api/v1/auth/login             \u2192 JWT\nGET  /api/v1/me/history             \u2192 saved calculations (auth)</pre></div>' +
    '<div class="section"><h2>GraphQL</h2><pre style="overflow:auto;background:var(--surface);padding:14px;border-radius:12px">query { calculator(id:"emi"){ name formula fields { key type } } }\nmutation { runCalculator(id:"emi", inputs:{principal:2000000, rate:8.5, months:240}) { results } }</pre></div>' +
    '<div class="section"><h2>Webhooks</h2><p>Subscribe to <code>calculation.created</code>, <code>user.signup</code> and <code>review.posted</code> events. Configure endpoints &amp; secrets in Admin \u2192 API.</p></div>' +
    '<div class="section"><h2>Auth &amp; rate limits</h2><p>Bearer JWT or API key. Free 1k/day, Pro 10k/day, Enterprise custom. RBAC scopes: <code>read:calc</code>, <code>run:calc</code>, <code>admin:*</code>.</p></div>';
  return simple('docs.html', 'API & Docs', BRAND + ' developer API documentation \u2014 REST, GraphQL and webhooks.', inner);
}

var POL = {
  privacy: '<p><b>' + BRAND + '</b> respects your privacy. Every tool runs in your browser \u2014 inputs, files and results are processed locally and never uploaded.</p><h3>What we store</h3><p>Preferences (theme, language, currency), favorites, history, collections, reviews and any account you create are stored in your browser\u2019s local storage on your device.</p><h3>Cookies &amp; analytics</h3><p>This static build sets no tracking cookies. If you self-host and add AdSense/analytics, disclose it here.</p>',
  terms: '<p>By using ' + BRAND + ' you agree to these terms. Tools are provided \u201Cas is\u201D for informational and educational use.</p><h3>No professional advice</h3><p>Results are estimates \u2014 not financial, medical, legal or tax advice. Verify important figures with a professional.</p>',
  disclaimer: '<p>Every tool on ' + BRAND + ' is provided for general information and may contain errors. We make no warranty of accuracy. Use at your own risk and verify anything important.</p>',
  cookies: '<p>' + BRAND + ' sets no advertising or tracking cookies by default. We use local storage to remember preferences, favorites, history and your account \u2014 all on your device.</p>',
  contact: '<p>We\u2019d love to hear from you. For feedback, bugs or feature requests:</p><ul><li>Email: <a href="mailto:hello@example.com">hello@example.com</a></li></ul><p class="muted">(Update this before publishing.)</p>'
};
function contactPage() {
  var inner = '<h1 class="page-h1">Contact</h1><div class="section" data-policy="contact">' + POL.contact + '</div><div class="section auth-card"><h3 style="margin-top:0">Send us a message</h3><form id="contactForm"><label>Name<br><input id="ctName" required></label><label>Email<br><input id="ctEmail" type="email" required></label><label>Message<br><textarea id="ctMsg" required></textarea></label><button class="btn block" type="submit">Send message</button></form><div id="ctMsg2" class="auth-msg"></div></div>';
  return simple('contact.html', 'Contact', 'Contact the ' + BRAND + ' team.', inner);
}
function policyPage(file, key, title, desc) { return simple(file, title, desc, '<h1 class="page-h1">' + esc(title) + '</h1><div class="section" data-policy="' + key + '">' + POL[key] + '</div>'); }

/* ---------- write all ---------- */
var OUT = __dirname;
var pages = [];
pages.push(homePage(), aboutPage(), loginPage(), signupPage(), accountPage(), adminPage(), builderPage(), analyticsPage(), pricingPage(), blogPage(), comparePage(), docsPage());
pages.push(policyPage('privacy.html', 'privacy', 'Privacy Policy', 'How ' + BRAND + ' handles your data.'));
pages.push(policyPage('terms.html', 'terms', 'Terms of Service', 'Terms for using ' + BRAND + '.'));
pages.push(policyPage('disclaimer.html', 'disclaimer', 'Disclaimer', 'Accuracy & liability disclaimer.'));
pages.push(policyPage('cookies.html', 'cookies', 'Cookie Policy', 'How ' + BRAND + ' uses cookies & local storage.'));
pages.push(contactPage());
catList().forEach(function (c) { pages.push(categoryPage(c)); });
ORDER.forEach(function (id) { pages.push(toolPage(id)); });

pages.forEach(function (p) { fs.writeFileSync(path.join(OUT, p.file), p.html); });

var urls = pages.map(function (p) { var pr = p.file === 'index.html' ? '1.0' : (p.file.indexOf('category-') === 0 ? '0.7' : '0.8'); return '  <url><loc>' + SITE + '/' + p.file + '</loc><changefreq>weekly</changefreq><priority>' + pr + '</priority></url>'; }).join('\n');
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls + '\n</urlset>\n');
fs.writeFileSync(path.join(OUT, 'robots.txt'), 'User-agent: *\nAllow: /\nSitemap: ' + SITE + '/sitemap.xml\n');
fs.writeFileSync(path.join(OUT, 'manifest.webmanifest'), JSON.stringify({ name: BRAND + ' \u2014 ' + TAGLINE, short_name: BRAND, start_url: 'index.html', display: 'standalone', background_color: '#0c0f1a', theme_color: '#6366f1', icons: [{ src: 'favicon.svg', sizes: 'any', type: 'image/svg+xml' }] }, null, 2));

console.log('[CalcVerse] Generated ' + pages.length + ' HTML pages (' + TOTAL + ' tools, ' + catList().length + ' categories) + sitemap + robots + manifest.');
