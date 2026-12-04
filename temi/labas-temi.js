/* Temi di Labas: gli stessi stili dell'app Labas (anni '70, Y2K, Aero, Mountain Lion, Sequoia), da scegliere nelle impostazioni.
   Va caricato nel <head> SENZA defer, così il tema si applica prima che la pagina si disegni. */
(function () {
  var D = document.documentElement, me = document.currentScript, APP = (me && me.dataset && me.dataset.app) || window.LABT_APP || 'app';
  var KEY = 'labas-tema-' + APP;
  var T = [
    ['orig', 'Originale', '', []],
    ['flower', 'Flower power', 's70', ['#ff4f9a', '#ff7a1a', '#ffc21a', '#46d394']],
    ['sunset', "Tramonto '70", 's70', ['#d9541e', '#e8a317', '#f2c14e', '#a9c34c']],
    ['psy', 'Psichedelico', 's70', ['#ff2fa8', '#ff8a00', '#ffe600', '#00e0b0']],
    ['disco', 'Disco', 's70', ['#ff3ea5', '#b98cff', '#ffd84d', '#5ce1e6']],
    ['avocado', 'Avocado e senape', 's70', ['#c8642a', '#e2b33c', '#e8c547', '#8a9a3b']],
    ['trispalve', 'Trispalvė', 's70', ['#c1272d', '#f08a24', '#fdb913', '#2e9e6b']],
    ['ambra', 'Ambra baltica', 's70', ['#b8560f', '#f2b134', '#f7c548', '#6fb3bd']],
    ['inverno', 'Inverno a Vilnius', 's70', ['#ff8fb8', '#9b8cff', '#ffe08a', '#4fc3b8']],
    ['pop', 'Pop art', 's70', ['#e4002b', '#0057b8', '#ffd400', '#00a650']],
    ['sorbetto', 'Sorbetto', 's70', ['#ff9eb5', '#ffb07a', '#ffe48f', '#9fe3c4']],
    ['tiedye', 'Tie-dye', 's70', ['#ff5fa2', '#ffb000', '#ffe14d', '#00c2a8']],
    ['y2k', 'Y2K', 'y2k', ['#ff2fa8', '#00b4ff', '#c6ff1a', '#9b5cff']],
    ['aero', 'Aero', 'aero', ['#1f8fff', '#2fc46a', '#ffd34d', '#35d6ff']],
    ['mac', 'Mountain Lion', 'mac', ['#2f7ef0', '#fc605c', '#fdbc40', '#34c84a']],
    ['sequoia', 'Sequoia', 'sequoia', ['#1f6f9b', '#3fd6a8', '#6a7cff', '#0a84ff']]
  ];
  var byId = {}; T.forEach(function (t) { byId[t[0]] = t; });
  function fam(id) { return (byId[id] || T[0])[2]; }
  function cur() { var v = 'orig'; try { v = localStorage.getItem(KEY) || 'orig'; } catch (e) {} return byId[v] ? v : 'orig'; }
  function apply(id) {
    if (id === 'orig') { D.removeAttribute('data-lab'); D.removeAttribute('data-labf'); }
    else { D.setAttribute('data-lab', id); D.setAttribute('data-labf', fam(id)); }
    var mc = document.querySelector('meta[name="theme-color"]');
    if (mc) { if (!mc.dataset.labOrig) mc.dataset.labOrig = mc.getAttribute('content') || ''; mc.setAttribute('content', id === 'orig' ? mc.dataset.labOrig : (byId[id][3][0])); }
  }
  apply(cur());

  /* ---- scelta del tema nelle impostazioni ---- */
  var MOUNT = {
    ced: function () {
      var t = [].slice.call(document.querySelectorAll('.sec-title')).filter(function (e) { return /^\s*Aspetto\s*$/.test(e.textContent); })[0];
      if (!t || !t.nextElementSibling) return null;
      var c = t.nextElementSibling, w = document.createElement('div');
      w.innerHTML = '<div class="sec-title">Temi di Labas</div><div class="card lt-card"></div>';
      c.after(w.firstChild, w.lastChild);
      return t.nextElementSibling.nextElementSibling.nextElementSibling;
    },
    cdc: function () {
      var o = document.getElementById('themeOpts'); if (!o) return null;
      var c = o.closest('.card') || o.parentElement, n = document.createElement('div');
      n.className = 'card lt-card'; n.innerHTML = '<div class="card-head"><h2>Temi di Labas</h2></div>';
      c.after(n); return n;
    },
    via: function () {
      var g = document.querySelector('.spage[data-p="look"] .shgrp'); if (!g) return null;
      var n = document.createElement('div'); n.className = 'shgrp lt-card';
      g.after(n); return n;
    }
  };
  function pickHTML() {
    var c = cur();
    return '<p class="lt-lead">Gli stessi stili di Labas. «Originale» riporta la grafica dell\'app.</p><div class="lt-grid" role="radiogroup" aria-label="Temi di Labas">' +
      T.map(function (t) {
        var sw = t[0] === 'orig' ? '<i class="lt-o"></i>' : t[3].map(function (k) { return '<i style="background:' + k + '"></i>'; }).join('');
        return '<button type="button" class="lt-b' + (t[0] === c ? ' on' : '') + '" role="radio" aria-checked="' + (t[0] === c) + '" data-labt="' + t[0] + '"><span class="lt-sw">' + sw + '</span><span class="lt-n">' + t[1] + '</span></button>';
      }).join('') + '</div>';
  }
  function mount() {
    if (document.querySelector('.lt-pick')) return;
    var f = MOUNT[APP]; if (!f) return;
    var box = f(); if (!box) return;
    var d = document.createElement('div'); d.className = 'lt-pick'; d.innerHTML = pickHTML(); box.appendChild(d);
  }
  function refresh() { document.querySelectorAll('.lt-b').forEach(function (b) { var on = b.dataset.labt === cur(); b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }); }
  var queued = false;
  function watch() { if (queued) return; queued = true; requestAnimationFrame(function () { queued = false; mount(); }); }

  /* ---- piccolo caricamento quando cambia lo stile ---- */
  var MO = {
    s70: { t: "Ritorno agli anni '70", s: ['Ripianto i fiori…', 'Accendo la lava…', 'Stendo i colori…'] },
    y2k: { t: 'Benvenuto nel 2000', s: ['Cambio i caratteri…', 'Lucido il cromo…', 'Accendo le stelline…'] },
    aero: { t: 'Benvenuto', s: ['Riempio il cielo…', 'Soffio le bolle…', 'Lucido il vetro…'] },
    mac: { t: 'Benvenuto su Mountain Lion', s: ['Stiro il lino…', 'Accendo la galassia…', 'Lucido i semafori…'] },
    sequoia: { t: 'Benvenuto su Sequoia', s: ['Dipingo i nastri…', 'Sistemo i widget…', 'Arrotondo gli angoli…'] },
    '': { t: 'Grafica originale', s: ['Rimetto tutto a posto…', 'Sistemo i colori…', 'Quasi fatto…'] }
  };
  var ICON = {
    s70: '<svg viewBox="-50 -50 100 100">' + [0, 45, 90, 135, 180, 225, 270, 315].map(function (r, i) { return '<ellipse cx="0" cy="-26" rx="12" ry="22" fill="' + ['#ff4f9a', '#ff7a1a', '#ffc21a', '#46d394'][i % 4] + '" stroke="#22140a" stroke-width="3" transform="rotate(' + r + ')"/>'; }).join('') + '<circle r="14" fill="#ffc21a" stroke="#22140a" stroke-width="3"/></svg>',
    y2k: '<svg viewBox="-50 -50 100 100"><defs><linearGradient id="ltg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff2fa8"/><stop offset=".5" stop-color="#00b4ff"/><stop offset="1" stop-color="#c6ff1a"/></linearGradient></defs>' + [0, 90, 180, 270].map(function (r) { return '<path d="M0-48C3-20 8-10 0 0C-8-10-3-20 0-48Z" fill="url(#ltg)" stroke="#fff" stroke-width="2" transform="rotate(' + r + ')"/>'; }).join('') + '<circle r="9" fill="#fff"/></svg>',
    aero: '<svg viewBox="-50 -50 100 100"><defs><linearGradient id="lta" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#9fe2ff"/><stop offset="1" stop-color="#fff"/></linearGradient></defs><circle r="30" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="9"/><path d="M0-30A30 30 0 1 1-30 0" fill="none" stroke="url(#lta)" stroke-width="9" stroke-linecap="round"/></svg>',
    mac: '<svg viewBox="-50 -50 100 100">' + ['#ff3b30', '#ff9500', '#ffcc00', '#34c759', '#00c7be', '#007aff', '#5856d6', '#ff2d55'].map(function (c, i) { var a = i * Math.PI / 4, b = (i + 1) * Math.PI / 4; return '<path d="M0 0L' + (46 * Math.cos(a)).toFixed(1) + ' ' + (46 * Math.sin(a)).toFixed(1) + 'A46 46 0 0 1 ' + (46 * Math.cos(b)).toFixed(1) + ' ' + (46 * Math.sin(b)).toFixed(1) + 'Z" fill="' + c + '"/>'; }).join('') + '<ellipse cx="0" cy="-22" rx="30" ry="18" fill="rgba(255,255,255,.45)"/></svg>',
    '': '<svg viewBox="-50 -50 100 100"><circle r="36" fill="none" stroke="currentColor" stroke-opacity=".25" stroke-width="8"/><path d="M0-36A36 36 0 0 1 36 0" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round"/></svg>'
  };
  ICON.sequoia = '<svg viewBox="-50 -50 100 100"><defs><linearGradient id="ltq" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7fd3ff"/><stop offset="1" stop-color="#1c8a6a"/></linearGradient></defs><rect x="-44" y="-44" width="88" height="88" rx="22" fill="url(#ltq)"/>' + [0, 45, 90, 135, 180, 225, 270, 315].map(function (r) { return '<ellipse cx="0" cy="-17" rx="6.5" ry="12" fill="#fff" transform="rotate(' + r + ')"/>'; }).join('') + '<circle r="9" fill="#ffd60a"/></svg>';
  var FONTS = { sequoia: [], s70: ['400 20px Shrikhand', '700 20px Corben', '500 16px "DM Sans"'], y2k: ['800 20px Unbounded', '500 16px Sora'], aero: ['800 20px Nunito', '500 16px Nunito'], mac: [], '': [] };
  var busy = false;
  function calm() { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
  function choose(id) {
    if (busy || id === cur()) return;
    var from = fam(cur()), to = fam(id);
    try { localStorage.setItem(KEY, id); } catch (e) {}
    if (from === to || calm()) { apply(id); refresh(); return; }
    busy = true;
    var m = document.getElementById('lt-morph');
    if (!m) { m = document.createElement('div'); m.id = 'lt-morph'; m.setAttribute('aria-hidden', 'true'); document.body.appendChild(m); }
    var o = MO[to]; m.className = 'f-' + (to || 'orig');
    m.innerHTML = '<div class="lt-mi"><div class="lt-ic">' + ICON[to] + '</div><b>' + o.t + '</b><div class="lt-bar">' + '<i></i>'.repeat(12) + '</div><small>' + o.s[0] + '</small></div>';
    requestAnimationFrame(function () { m.classList.add('on'); });
    var bars = m.querySelectorAll('.lt-bar i'), st = m.querySelector('small'), k = 0;
    var fp = Promise.all((FONTS[to] || []).map(function (f) { try { return document.fonts.load(f); } catch (e) { return Promise.resolve(); } }));
    var tick = setInterval(function () {
      if (k < bars.length) bars[k].className = 'f';
      if (k < bars.length) bars[k].parentNode.style.setProperty('--p', ((k + 1) / bars.length).toFixed(3));
      if (k === 4) st.textContent = o.s[1];
      if (k === 6) { apply(id); refresh(); }
      if (k === 8) st.textContent = o.s[2];
      k++;
      if (k > bars.length) {
        clearInterval(tick);
        fp.then(function () {
          setTimeout(function () { m.classList.remove('on'); setTimeout(function () { m.remove(); busy = false; }, 350); }, 250);
        });
      }
    }, 110);
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-labt]'); if (!b) return;
    e.preventDefault(); e.stopPropagation(); choose(b.dataset.labt);
  }, true);
  function start() { mount(); new MutationObserver(watch).observe(document.body, { childList: true, subtree: true }); }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  window.LabasTemi = { set: choose, get: cur, list: T.map(function (t) { return t[0]; }) };
})();
