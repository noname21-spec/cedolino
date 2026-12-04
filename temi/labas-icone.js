/* Icona dell'app a scelta: una per ogni tema di Labas.
   Cambia l'icona usata quando si aggiunge l'app alla schermata Home (iPhone) e quella del manifest (Android, tramite il service worker). */
(function () {
  var me = document.currentScript, APP = (me && me.dataset && me.dataset.app) || window.LABI_APP || 'app';
  var BASE = ((me && me.src) ? me.src.replace(/[^\/]*$/, '') : new URL('temi/', location.href).href) + 'icone/';
  var KEY = 'labas-icona-' + APP;
  var L = [['orig', 'Originale'], ['flower', 'Flower power'], ['sunset', "Tramonto '70"], ['psy', 'Psichedelico'], ['disco', 'Disco'], ['avocado', 'Avocado e senape'],
    ['trispalve', 'Trispalvė'], ['ambra', 'Ambra baltica'], ['inverno', 'Inverno a Vilnius'], ['pop', 'Pop art'], ['sorbetto', 'Sorbetto'], ['tiedye', 'Tie-dye'],
    ['y2k', 'Y2K'], ['aero', 'Aero'], ['mac', 'Mountain Lion'], ['sequoia', 'Sequoia']];
  function cur() { var v = 'orig'; try { v = localStorage.getItem(KEY) || 'orig'; } catch (e) {} return L.some(function (x) { return x[0] === v; }) ? v : 'orig'; }
  var orig = {};
  function links() { return [].slice.call(document.querySelectorAll('link[rel="apple-touch-icon"],link[rel="icon"]')); }
  links().forEach(function (l) { orig[l.rel + '|' + (l.getAttribute('sizes') || '')] = l.getAttribute('href'); });
  function origSrc() { var a = document.querySelector('link[rel="apple-touch-icon"]'); return a ? orig['apple-touch-icon|' + (a.getAttribute('sizes') || '')] : ''; }
  function apply(id) {
    links().forEach(function (l) {
      var k = l.rel + '|' + (l.getAttribute('sizes') || '');
      if (id === 'orig') l.setAttribute('href', orig[k]);
      else { l.setAttribute('href', BASE + id + (l.rel === 'icon' ? '-192.png' : '-180.png')); if (l.rel === 'icon') l.setAttribute('type', 'image/png'); }
    });
    try { caches.open('icona-scelta').then(function (c) { return c.put('./__icona-' + APP, new Response(id)); }).catch(function () {}); } catch (e) {}
  }
  apply(cur());

  var MOUNT = {
    labas: function () { var a = document.getElementById('s-aspetto'); if (!a) return null; var s = document.createElement('section'); s.className = 'card set li-card'; s.innerHTML = '<h3>Icona dell\'app</h3>'; a.after(s); return s; },
    ced: function () { var a = document.querySelector('.lt-card'); if (!a) return null; var w = document.createElement('div'); w.innerHTML = '<div class="sec-title">Icona dell\'app</div><div class="card li-card"></div>'; var c = w.lastChild; a.after(w.firstChild, c); return c; },
    cdc: function () { var a = document.querySelector('.lt-card'); if (!a) return null; var n = document.createElement('div'); n.className = 'card li-card'; n.innerHTML = '<div class="card-head"><h2>Icona dell\'app</h2></div>'; a.after(n); return n; },
    via: function () { var a = document.querySelector('.shgrp.lt-card'); if (!a) return null; var n = document.createElement('div'); n.className = 'shgrp lt-card li-card'; n.innerHTML = '<b class="li-t">Icona dell\'app</b>'; a.after(n); return n; }
  };
  function ios() { return /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
  function html() {
    var c = cur();
    return '<div class="li-grid" role="radiogroup" aria-label="Icona dell\'app">' + L.map(function (x) {
      var src = x[0] === 'orig' ? origSrc() : BASE + x[0] + '-180.png';
      return '<button type="button" class="li-b' + (x[0] === c ? ' on' : '') + '" role="radio" aria-checked="' + (x[0] === c) + '" data-labi="' + x[0] + '"><img src="' + src + '" alt="" loading="lazy" width="56" height="56"><span>' + x[1] + '</span></button>';
    }).join('') + '</div><p class="li-note">' + (ios()
      ? 'Su iPhone la nuova icona compare quando aggiungi di nuovo l\'app alla schermata Home (Condividi › Aggiungi alla schermata Home). <b>Attenzione:</b> togliendo l\'app dalla Home, iOS cancella i dati salvati sul telefono. Prima controlla che la sincronizzazione con l\'account sia attiva, oppure fai un backup.'
      : 'Sul telefono la nuova icona compare quando installi di nuovo l\'app; su Android può anche aggiornarsi da sola dopo un po\' (Chrome a volte chiede conferma). Prima di disinstallare, controlla che la sincronizzazione con l\'account sia attiva, oppure fai un backup.') + '</p>';
  }
  function mount() {
    if (document.querySelector('.li-pick')) return;
    var f = MOUNT[APP]; if (!f) return; var box = f(); if (!box) return;
    var d = document.createElement('div'); d.className = 'li-pick'; d.innerHTML = html(); box.appendChild(d);
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-labi]'); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    var id = b.dataset.labi; try { localStorage.setItem(KEY, id); } catch (x) {}
    apply(id);
    document.querySelectorAll('.li-b').forEach(function (x) { var on = x.dataset.labi === id; x.classList.toggle('on', on); x.setAttribute('aria-checked', on); });
  }, true);
  var q = false;
  function start() { mount(); new MutationObserver(function () { if (q) return; q = true; requestAnimationFrame(function () { q = false; mount(); }); }).observe(document.body, { childList: true, subtree: true }); }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  var st = document.createElement('style');
  st.textContent = '.li-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:6px}' +
    '.li-b{display:grid;justify-items:center;gap:6px;padding:10px 4px 8px;border-radius:14px;border:1.5px solid color-mix(in srgb,currentColor 16%,transparent);background:color-mix(in srgb,currentColor 4%,transparent);color:inherit;font:inherit;font-size:12px;font-weight:600;line-height:1.15;text-align:center;cursor:pointer}' +
    '.li-b img{width:56px;height:56px;border-radius:13px;box-shadow:0 2px 6px rgba(0,0,0,.25);background:color-mix(in srgb,currentColor 10%,transparent)}' +
    '.li-b.on{border-color:currentColor;box-shadow:inset 0 0 0 1.5px currentColor;background:color-mix(in srgb,currentColor 9%,transparent)}' +
    '.li-note{margin:10px 0 0;font-size:12.5px;line-height:1.4;opacity:.8}.li-t{display:block;margin-bottom:6px;font-size:15px}.shgrp.li-card{padding:14px 14px 16px!important;margin-top:12px}';
  (document.head || document.documentElement).appendChild(st);
  window.LabasIcona = { set: function (id) { try { localStorage.setItem(KEY, id); } catch (x) {} apply(id); }, get: cur };
})();
