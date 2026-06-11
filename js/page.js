/* Per-page controller for Calculator.net-style SEO pages.
   Reads window.__CALC_ID, mounts the calculator, wires header + 15-feature toolbar. */
(function () {
  'use strict';
  var C = window.CS, SEO = window.SEO;
  var el = C.el, qs = C.qs;

  /* ---------- Theme ---------- */
  C.Theme.init();
  var tBtn = qs('#themeToggle');
  if (tBtn) tBtn.addEventListener('click', function () { C.Theme.toggle(); });

  /* ---------- Currency selector ---------- */
  var curSel = qs('#curSelect');
  if (curSel) {
    Object.keys(C.CURRENCIES).forEach(function (code) {
      var o = el('option', { value: code }, code + ' (' + C.CURRENCIES[code].symbol + ')');
      if (code === C.curCode()) o.selected = true;
      curSel.appendChild(o);
    });
    curSel.addEventListener('change', function () {
      C.Store.set('currency', curSel.value);
      C.toast(curSel.value + ' selected');
      remount();
    });
  }

  /* ---------- Header search ---------- */
  var sInput = qs('#searchInput'), sBox = qs('#searchResults');
  function runSearch() {
    if (!sInput || !sBox) return;
    var q = sInput.value.trim().toLowerCase();
    sBox.innerHTML = '';
    if (!q) { sBox.style.display = 'none'; return; }
    var hits = SEO.ORDER.filter(function (id) {
      var t = SEO.TOOLS[id];
      return t.name.toLowerCase().indexOf(q) >= 0 || (t.keywords || '').toLowerCase().indexOf(q) >= 0 || t.cat.toLowerCase().indexOf(q) >= 0;
    }).slice(0, 8);
    if (!hits.length) { sBox.innerHTML = '<a>No calculators found</a>'; sBox.style.display = 'block'; return; }
    hits.forEach(function (id) {
      var t = SEO.TOOLS[id];
      var a = el('a', { href: t.slug + '.html' }, t.icon + '  ' + t.name);
      sBox.appendChild(a);
    });
    sBox.style.display = 'block';
  }
  if (sInput) {
    sInput.addEventListener('input', runSearch);
    sInput.addEventListener('focus', runSearch);
    document.addEventListener('click', function (e) {
      if (sBox && !sBox.contains(e.target) && e.target !== sInput) sBox.style.display = 'none';
    });
  }

  /* ---------- Mount calculator ---------- */
  var calcId = window.__CALC_ID;
  var mount = qs('#calcMount');
  function remount() {
    if (!mount || !calcId) return;
    var def = C.Calc.get(calcId);
    if (!def) { mount.innerHTML = '<p>Calculator unavailable.</p>'; return; }
    mount.innerHTML = '';
    try { mount.appendChild(def.render(mount)); }
    catch (e) { mount.innerHTML = '<p>Something went wrong loading this calculator.</p>'; }
  }
  remount();

  /* ---------- Result scraping for copy / CSV ---------- */
  function gatherResults() {
    var rows = [];
    C.qsa('.kpi', mount).forEach(function (k) {
      var v = k.querySelector('.kpi-value'), l = k.querySelector('.kpi-label');
      if (v && l) rows.push([l.textContent.trim(), v.textContent.trim()]);
    });
    if (!rows.length) {
      C.qsa('.result-row, .res-line', mount).forEach(function (r) {
        rows.push([r.textContent.trim()]);
      });
    }
    return rows;
  }
  function resultText() {
    var rows = gatherResults();
    if (!rows.length) return document.title;
    return rows.map(function (r) { return r.join(': '); }).join('\n');
  }

  /* ---------- Embed / share modal ---------- */
  function modal(title, value) {
    var m = qs('#csModal');
    if (!m) {
      m = el('div', { id: 'csModal', class: 'cs-modal' });
      m.innerHTML = '<div class="box"><h3></h3><textarea readonly></textarea><div class="row"><button class="close">Close</button><button class="primary copy">Copy</button></div></div>';
      document.body.appendChild(m);
      m.querySelector('.close').addEventListener('click', function () { m.classList.remove('open'); });
      m.querySelector('.copy').addEventListener('click', function () { C.copyText(m.querySelector('textarea').value); });
      m.addEventListener('click', function (e) { if (e.target === m) m.classList.remove('open'); });
    }
    m.querySelector('h3').textContent = title;
    var ta = m.querySelector('textarea'); ta.value = value;
    m.classList.add('open'); ta.select();
  }

  /* ---------- 15-feature toolbar ---------- */
  var BTNS = [
    { t: '\uD83D\uDDA8\uFE0F Print', fn: function () { window.print(); } },
    { t: '\uD83D\uDCC4 PDF', fn: function () { C.toast('Choose \u201CSave as PDF\u201D in the print dialog'); setTimeout(function () { window.print(); }, 400); } },
    { t: '\uD83D\uDCCA Excel/CSV', fn: function () {
        var rows = gatherResults();
        if (!rows.length) { C.toast('Enter values first'); return; }
        C.downloadCSV((calcId || 'calculator') + '-result.csv', [['Field', 'Value']].concat(rows));
      } },
    { t: '{ } JSON', fn: function () {
        var rows = gatherResults();
        if (!rows.length) { C.toast('Enter values first'); return; }
        var obj = {}; rows.forEach(function (r) { obj[r[0]] = r[1] === undefined ? r[0] : r[1]; });
        dl((calcId || 'calculator') + '-result.json', 'application/json', JSON.stringify({ calculator: calcId, url: location.href, results: obj }, null, 2));
      } },
    { t: '\u003C\u003E XML', fn: function () {
        var rows = gatherResults();
        if (!rows.length) { C.toast('Enter values first'); return; }
        var xml = '<?xml version="1.0" encoding="UTF-8"?>\n<result calculator="' + (calcId || '') + '">\n' + rows.map(function (r) { return '  <item label="' + String(r[0]).replace(/"/g, '&quot;') + '">' + String(r[1] === undefined ? '' : r[1]).replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</item>'; }).join('\n') + '\n</result>\n';
        dl((calcId || 'calculator') + '-result.xml', 'application/xml', xml);
      } },
    { t: '\uD83D\uDCCB Copy', fn: function () { C.copyText(resultText()); } },
    { t: '\uD83D\uDD17 Share', fn: function () { C.copyText(location.href); C.toast('Link copied'); } },
    { t: '\u003C\u002F\u003E Embed', fn: function () {
        var src = location.origin + location.pathname + '?embed=1';
        modal('Embed this calculator', '<iframe src="' + src + '" width="100%" height="640" style="border:1px solid #ddd;border-radius:6px" loading="lazy"></iframe>');
      } },
    { t: '\uD83D\uDCBE Save', fn: function () {
        var saved = C.Store.get('saved:' + calcId, []);
        saved.unshift({ when: Date.now(), result: resultText() });
        C.Store.set('saved:' + calcId, saved.slice(0, 20));
        C.toast('Calculation saved');
      } },
    { t: '\uD83D\uDD52 History', fn: function () {
        var saved = C.Store.get('saved:' + calcId, []);
        modal('Saved calculations (' + saved.length + ')', saved.length ? saved.map(function (s) { return new Date(s.when).toLocaleString() + '\n' + s.result; }).join('\n\n') : 'No saved calculations yet. Use Save to store one.');
      } },
    { t: '\u267B\uFE0F Reset', fn: function () { remount(); C.toast('Reset'); } }
  ];
  function dl(name, mime, content) {
    try { var b = new Blob([content], { type: mime }); var u = URL.createObjectURL(b); var a = el('a', { href: u, download: name }); document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(u); a.remove(); }, 100); C.toast('Downloaded ' + name); }
    catch (e) { C.toast('Export failed'); }
  }
  var bar = qs('#featBar');
  if (bar) {
    BTNS.forEach(function (b) {
      var btn = el('button', { type: 'button' }, b.t);
      btn.addEventListener('click', b.fn);
      bar.appendChild(btn);
    });
  }


  /* ---------- Universal result chart ---------- */
  (function () {
    var box = qs('#resultChart'); if (!box || !mount) return;
    function hasDigit(s){ for (var i=0;i<s.length;i++){ var c=s.charCodeAt(i); if(c>=48&&c<=57) return true; } return false; }
    function num(s){ s=String(s); var out='',seen=false,dot=false,sign=''; for(var i=0;i<s.length;i++){ var ch=s.charAt(i); if((ch==='-'||ch==='+')&&out===''&&!seen){ sign = ch==='-'?'-':''; } else if(ch>='0'&&ch<='9'){ out+=ch; seen=true; } else if(ch==='.'&&!dot&&seen){ out+='.'; dot=true; } else if(seen){ break; } } if(!seen) return null; var v=parseFloat(sign+out); return isFinite(v)?v:null; }
    function draw(){
      var rows = gatherResults(); var pts=[];
      rows.forEach(function(r){ if(r.length>=2 && hasDigit(String(r[1]))){ var v=num(r[1]); if(v!==null && isFinite(v)) pts.push({ l:r[0], v:v }); } });
      if(pts.length<1){ box.style.display='none'; box.innerHTML=''; return; }
      pts = pts.slice(0,10);
      box.style.display='';
      var W = box.clientWidth || 600, H = 220, pad = 34;
      box.innerHTML = '<div class="rc-h">Result visualization</div><canvas></canvas>';
      var cnv = box.querySelector('canvas'); cnv.width = W; cnv.height = H;
      var ctx = cnv.getContext('2d'); if(!ctx) return;
      var css = getComputedStyle(document.documentElement);
      var c1 = (css.getPropertyValue('--brand1')||'').trim() || '#6366f1';
      var tcol = (css.getPropertyValue('--text')||'').trim() || '#0f172a';
      var max=0; pts.forEach(function(p){ if(Math.abs(p.v)>max) max=Math.abs(p.v); });
      var top = max>0?max:1; var bw=(W-pad*2)/pts.length; var base=H-22;
      ctx.clearRect(0,0,W,H);
      ctx.strokeStyle='rgba(148,163,184,.3)'; ctx.beginPath(); ctx.moveTo(pad,base); ctx.lineTo(W-6,base); ctx.stroke();
      pts.forEach(function(p,i){
        var h=Math.max(3,(Math.abs(p.v)/(top||1))*(H-60));
        var x=pad+i*bw+6, y=base-h, w=Math.max(10,bw-16);
        var g=ctx.createLinearGradient(0,y,0,base); g.addColorStop(0,c1); g.addColorStop(1,'rgba(99,102,241,.30)');
        ctx.fillStyle=g; ctx.fillRect(x,y,w,h);
        ctx.fillStyle=tcol; ctx.font='600 11px Inter,system-ui,sans-serif'; ctx.textAlign='center';
        var val=Math.round(p.v*100)/100; ctx.fillText(String(val), x+w/2, y-5);
        ctx.fillStyle='#94a3b8'; ctx.font='10px Inter,system-ui,sans-serif';
        var lbl=String(p.l||'').slice(0,14); ctx.fillText(lbl, x+w/2, base+14);
      });
    }
    mount.addEventListener('input', function(){ setTimeout(draw,40); });
    mount.addEventListener('change', function(){ setTimeout(draw,40); });
    mount.addEventListener('click', function(){ setTimeout(draw,80); });
    window.addEventListener('resize', function(){ setTimeout(draw,120); });
    setTimeout(draw,250);
  })();

  /* ---------- Embed mode ---------- */
  try {
    if (/[?&]embed=1/.test(location.search)) document.body.classList.add('embed');
  } catch (e) {}
})();
