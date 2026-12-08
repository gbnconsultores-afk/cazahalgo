/* Helper para app.js y hoy.js del sitio estático. */
(function (global) {
  'use strict';
  const CHANNELS = new Set(['tt', 'fb', 'fbg', 'wa', 'web']);
  function readChannel() {
    let channel = '';
    try { channel = new URLSearchParams(global.location.search).get('c') || ''; } catch (_) {}
    if (!CHANNELS.has(channel)) {
      try { channel = global.sessionStorage.getItem('cz_canal') || ''; } catch (_) {}
    }
    if (!CHANNELS.has(channel)) channel = 'web';
    try { global.sessionStorage.setItem('cz_canal', channel); } catch (_) {}
    return channel;
  }
  function trackedHref(id) { return '/r?o=' + encodeURIComponent(id) + '&c=' + encodeURIComponent(readChannel()); }
  global.CZ_CLICS = { readChannel, trackedHref };
})(window);
