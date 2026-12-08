(function () {
  'use strict';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const seguro = (u) => { try { const x = new URL(u); return x.protocol === 'https:' ? x.href : ''; } catch (e) { return ''; } };
  const dinero = (n) => '$' + Number(n).toLocaleString('es-MX', { minimumFractionDigits: Number(n) % 1 ? 2 : 0, maximumFractionDigits: 2 });
  const lista = document.getElementById('hLista');
  Promise.all([fetch('hoy.json', { cache: 'no-store' }).then((r) => r.json()), fetch('ofertas.json', { cache: 'no-store' }).then((r) => r.json())])
    .then(([hoy, data]) => {
      const wa = document.getElementById('waCanalHoy');
      if (wa && data.whatsapp_canal && seguro(data.whatsapp_canal)) { wa.href = seguro(data.whatsapp_canal); wa.hidden = false; }
      const porId = new Map((data.ofertas || []).map((o) => [o.id, o]));
      // ?o=ID1,ID2 → solo esas ofertas (enlace por producto desde Facebook/TikTok)
      const pedidos = (new URLSearchParams(location.search).get('o') || '').split(',').map((s) => s.trim()).filter(Boolean).slice(0, 10);
      const unoSolo = pedidos.map((id) => porId.get(id)).filter(Boolean);
      const items = unoSolo.length ? unoSolo : (hoy.ids || []).map((id) => porId.get(id)).filter(Boolean);
      if (unoSolo.length) {
        document.querySelector('.h-top h1').textContent = unoSolo.length === 1 ? 'Tu oferta CAZAHAL GO!' : 'Tus ofertas CAZAHAL GO!';
        document.getElementById('hFecha').innerHTML = 'Toca el producto para comprarlo directo en la tienda. <a href="/hoy">Ver las ofertas de hoy</a>';
      } else if (pedidos.length) {
        document.getElementById('hFecha').textContent = 'Esa oferta ya terminó. Estas son las ofertas de hoy:';
      } else if (hoy.fecha) document.getElementById('hFecha').textContent = 'Video del ' + hoy.fecha + '. Toca el producto para comprarlo directo en la tienda.';
      if (!items.length) { lista.innerHTML = '<p class="h-vacio">Hoy no hay video. <a href="/">Mira todas las ofertas</a>.</p>'; return; }
      lista.innerHTML = items.map((o, i) => {
        const url = seguro(o.url_afiliado || o.url); if (!url) return '';
        const pct = o.precio_antes ? Math.round((1 - o.precio / o.precio_antes) * 100) : 0;
        return '<a class="h-item" href="' + esc(window.CZ_CLICS && o.id ? CZ_CLICS.trackedHref(o.id) : url) + '" data-direct-url="' + esc(url) + '" target="_blank" rel="sponsored nofollow noopener noreferrer">' +
          '<span class="h-num">' + (i + 1) + '</span>' +
          (seguro(o.imagen) ? '<img src="' + esc(seguro(o.imagen)) + '" alt="" loading="lazy" referrerpolicy="no-referrer">' : '') +
          '<span class="h-txt"><span class="h-nom">' + esc(o.nombre) + '</span>' +
          '<span class="h-pre">' + dinero(o.precio) + (o.precio_antes ? ' <s>' + dinero(o.precio_antes) + '</s>' : '') + (pct >= 5 ? ' <b>-' + pct + '%</b>' : '') + '</span>' +
          '<span class="h-btn">Comprar en ' + esc(o.tienda) + ' ›</span></span></a>';
      }).join('');
    })
    .catch(() => { lista.innerHTML = '<p class="h-vacio">No se pudieron cargar las ofertas. <a href="/">Ir al inicio</a>.</p>'; });
})();
