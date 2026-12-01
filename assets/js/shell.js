/* Navegación común de todas las páginas: barra superior (índice, marca, secciones, descargar y tema), barra inferior en el
   móvil, panel «Índice» de la página y transiciones entre páginas. Se carga en <head> sin defer: <html data-page="…">
   dice qué página es y <script>VNS.bar()</script>, justo tras <body>, pinta la barra antes del contenido (sin saltos). */
var VNS = (function () {
  var PAGES = [
    ['ruta', 'index.html', 'Ruta', 'map'],
    ['eventos', 'eventos.html', 'Eventos', 'local_activity'],
    ['reservas', 'reservas.html', 'Reservas', 'confirmation_number'],
    ['itinerario', 'itinerario.html', 'Itinerario', 'calendar_month'],
    ['presupuesto', 'presupuesto.html', 'Presupuesto', 'payments']
  ];
  var root = document.documentElement, cur = root.getAttribute('data-page') || 'ruta';
  var reduce = function () { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); };
  var idxOfUrl = function (u) {
    var f = (String(u || '').split('#')[0].split('?')[0].split('/').pop() || 'index.html');
    if (f === 'linea.html') f = 'itinerario.html';
    for (var i = 0; i < PAGES.length; i++) if (PAGES[i][1] === f) return i;
    return -1;
  };
  var idxOf = function (k) { for (var i = 0; i < PAGES.length; i++) if (PAGES[i][0] === k) return i; return -1; };

  /* Transiciones entre páginas (View Transitions entre documentos): el contenido entra desde el lado de la pestaña
     de destino; la barra se queda quieta. Sin soporte, el contenido aparece con un fundido corto. */
  if (!('onpagereveal' in window)) root.classList.add('no-vt');
  window.addEventListener('pagereveal', function (e) {
    if (!e.viewTransition) return;
    var from = -1;
    try { from = idxOfUrl(navigation.activation.from.url); } catch (x) {}
    var to = idxOf(cur);
    e.viewTransition.types.add(from < 0 || from === to ? 'same' : from < to ? 'fwd' : 'back');
  });

  /* Precarga de las demás secciones al pasar el ratón o al pulsar (Speculation Rules): la navegación es casi instantánea */
  try {
    if (HTMLScriptElement.supports && HTMLScriptElement.supports('speculationrules')) {
      var sr = document.createElement('script'); sr.type = 'speculationrules';
      sr.textContent = JSON.stringify({ prerender: [{ source: 'list', urls: PAGES.filter(function (p) { return p[0] !== cur; }).map(function (p) { return p[1]; }), eagerness: 'moderate' }] });
      document.head.appendChild(sr);
    }
  } catch (e) {}

  var isDark = function () { var t = root.getAttribute('data-theme'); return t ? t === 'dark' : !!(window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches); };
  var syncTheme = function () {
    var b = document.getElementById('themeBtn'); if (!b) return;
    var l = isDark() ? 'Cambiar a modo diurno' : 'Cambiar a modo nocturno';
    b.setAttribute('aria-label', l); b.title = l; b.firstChild.textContent = isDark() ? 'light_mode' : 'dark_mode';
  };

  /* ---------- Índice de la página: panel lateral que se abre desde la derecha. Marca el apartado que se está leyendo,
     muestra el color e icono de cada entrada y, si la página los da, un estado («Hecho», «3 pendientes»…) ---------- */
  var tocItems = function () {
    if (typeof VNS.toc === 'function') { try { var r = VNS.toc(); if (r && r.length) return r; } catch (e) {} }
    return [].slice.call(document.querySelectorAll('main [data-toc]')).filter(function (el) { return el.id && !el.closest('[hidden]'); }).map(function (el) {
      return { href: '#' + el.id, label: el.getAttribute('data-toc'), sub: el.getAttribute('data-toc-sub') || '', icon: el.getAttribute('data-toc-icon') || '', z: el.getAttribute('data-toc-z') || '' };
    });
  };
  var esc = function (t) { return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); };
  /* Apartado actual: el último cuyo inicio ya ha pasado por debajo de la barra superior */
  var currentOf = function (it) {
    var y = Math.max(160, window.innerHeight * .35), cur = -1;
    it.forEach(function (x, i) {
      var el = x.href.charAt(0) === '#' && document.getElementById(x.href.slice(1));
      if (el && el.getBoundingClientRect().top <= y) cur = i;
    });
    return cur < 0 && it.length ? 0 : cur;
  };
  var openToc = function () {
    var dlg = document.getElementById('tocDlg'), list = document.getElementById('tocList'), it = tocItems(), at = currentOf(it);
    document.getElementById('tocN').textContent = it.length ? it.length + (it.length === 1 ? ' apartado' : ' apartados') : '';
    list.innerHTML = it.length ? it.map(function (x, i) {
      return '<a href="' + esc(x.href) + '"' + (i === at ? ' aria-current="location"' : '') + ' style="--z: ' + esc(x.z || 'var(--red)') + '">' +
        '<span class="ti" aria-hidden="true">' + (x.icon ? '<span class="mi">' + esc(x.icon) + '</span>' : (x.n || i + 1)) + '</span>' +
        '<span class="tx"><b>' + esc(x.label) + '</b>' + (x.sub ? '<small>' + esc(x.sub) + '</small>' : '') + '</span>' +
        (x.tag ? '<span class="tg' + (x.ok ? ' ok' : '') + '">' + esc(x.tag) + '</span>' : '') +
        (i === at ? '<span class="here">Estás aquí</span>' : '') + '</a>';
    }).join('') : '<p class="toc-empty">Esta página no tiene apartados.</p>';
    var sy = window.scrollY;
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    if (window.scrollY !== sy) window.scrollTo(0, sy);
    var c = list.querySelector('[aria-current]'); if (c) list.scrollTop = c.offsetTop - list.clientHeight / 2 + c.offsetHeight / 2;
  };

  var bar = function () {
    var tabs = PAGES.map(function (p) {
      var on = p[0] === cur;
      return '<a href="' + p[1] + '"' + (on ? ' aria-current="page"' : '') + '><span class="mi" aria-hidden="true">' + p[3] + '</span><span class="tl">' + p[2] + '</span>' + (on ? '<i class="ind" aria-hidden="true"></i>' : '') + '</a>';
    }).join('');
    document.body.insertAdjacentHTML('afterbegin',
      '<a class="skip" href="#main">Saltar al contenido</a>' +
      '<header class="appbar"><div class="ab">' +
                '<a class="brand" href="index.html" aria-label="Vietnam 2027, inicio"><svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#c8201a"/><polygon points="16,5 19.2,12.6 27,13.2 21,18.4 22.9,26 16,21.9 9.1,26 11,18.4 5,13.2 12.8,12.6" fill="#ffcd00"/></svg><span><b>Vietnam</b><small>5–21 feb 2027</small></span></a>' +
        '<nav class="vn-nav" aria-label="Secciones del viaje">' + tabs + '</nav>' +
        '<span class="ab-tools"><span id="dlNav" class="dlslot"></span><button type="button" class="ibtn" id="themeBtn"><span class="mi" aria-hidden="true">dark_mode</span></button>' +
        '<button type="button" class="toc-btn" id="tocBtn" aria-haspopup="dialog" aria-controls="tocDlg" title="Índice de esta página"><span class="mi" aria-hidden="true">toc</span><span class="tt">Índice</span></button></span>' +
      '</div></header>' +
      '<dialog class="tocdlg" id="tocDlg" aria-labelledby="tocT"><header><h2 id="tocT">Índice</h2><button type="button" class="ibtn" id="tocClose" aria-label="Cerrar el índice"><span class="mi" aria-hidden="true">close</span></button></header>' +
      '<h3 class="toc-h">Secciones del viaje</h3><nav class="toc-pages" aria-label="Secciones del viaje">' + tabs.replace(/<i class="ind" aria-hidden="true"><\/i>/, '') + '</nav>' +
      '<h3 class="toc-h">En esta página <small id="tocN"></small></h3><nav class="toc-list" id="tocList" aria-label="Apartados de esta página"></nav></dialog>');
    var dlg = document.getElementById('tocDlg');
    document.getElementById('tocBtn').addEventListener('click', openToc);
    document.getElementById('tocClose').addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.closest('a')) dlg.close(); });
    document.getElementById('themeBtn').addEventListener('click', function () {
      var next = isDark() ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) {}
      syncTheme(); document.dispatchEvent(new CustomEvent('vn:theme'));
    });
    if (window.matchMedia) { var mq = matchMedia('(prefers-color-scheme: dark)'); if (mq.addEventListener) mq.addEventListener('change', syncTheme); }
    syncTheme();
  };

  /* Cambio de vista dentro de una página (pestañas de Reservas y Eventos): transición corta si el navegador la admite */
  var swap = function (fn) {
    if (document.startViewTransition && !reduce()) document.startViewTransition(fn);
    else fn();
  };

  /* Subpestañas accesibles (role=tab): flechas del teclado, #id en la dirección y la última elegida se recuerda */
  var tabs = function (barId, key) {
    var bar = document.getElementById(barId); if (!bar) return;
    var bs = [].slice.call(bar.querySelectorAll('[role="tab"]')), cur = null;
    var show = function (id, push) {
      if (id === cur) return;
      var go = function () {
        bs.forEach(function (b) { var on = b.getAttribute('aria-controls') === id; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; document.getElementById(b.getAttribute('aria-controls')).hidden = !on; });
        cur = id;
      };
      if (cur) swap(go); else go();
      try { localStorage.setItem(key, id); } catch (e) {}
      if (push) history.replaceState(null, '', '#' + id);
    };
    bar.addEventListener('click', function (e) { var b = e.target.closest('[role="tab"]'); if (b) show(b.getAttribute('aria-controls'), true); });
    bar.addEventListener('keydown', function (e) {
      var i = bs.indexOf(document.activeElement), n = bs.length, k = e.key === 'ArrowRight' ? (i + 1) % n : e.key === 'ArrowLeft' ? (i + n - 1) % n : -1;
      if (i > -1 && k > -1) { e.preventDefault(); bs[k].click(); bs[k].focus(); }
    });
    var ids = bs.map(function (b) { return b.getAttribute('aria-controls'); });
    var fromHash = function () {
      var h = location.hash.slice(1), el = h && document.getElementById(h); if (!el) return false;
      if (ids.indexOf(h) > -1) { show(h); return true; }
      for (var i = 0; i < ids.length; i++) if (document.getElementById(ids[i]).contains(el)) { show(ids[i]); el.scrollIntoView({ block: 'start' }); return true; }
      return false;
    };
    window.addEventListener('hashchange', fromHash);
    if (!fromHash()) { var last = null; try { last = localStorage.getItem(key); } catch (e) {} show(ids.indexOf(last) > -1 ? last : ids[0]); }
  };

  document.addEventListener('DOMContentLoaded', function () {
    var slot = document.getElementById('dlNav');
    if (slot && window.VNB) VNB.mountDownload(slot, 'ic');
  });

  return { bar: bar, swap: swap, tabs: tabs, pages: PAGES, page: cur, toc: null };
})();
