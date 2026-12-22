/* Huellas VR · botón "Actualizar" (solo dentro de la APK).
   Compara version.json (lo que trae la app) con la última versión publicada en GitHub;
   si hay una nueva descarga web.zip y la aplica sin reinstalar. */
(function () {
  const cap = window.Capacitor;
  if (!cap || !cap.isNativePlatform || !cap.isNativePlatform()) return;
  const { CapacitorUpdater: up, App } = cap.Plugins;
  const API = 'https://api.github.com/repos/fdoahch-glitch/Huellas-three.js/releases/latest';
  up.notifyAppReady();   // sin esto, el actualizador vuelve a la versión anterior

  // Botón "atrás" de Android: desde un mundo vuelve a la portada; en la portada sale.
  App.addListener('backButton', () => {
    if (new URLSearchParams(location.search).get('mundo')) location.href = location.pathname; else App.exitApp();
  });

  window.addEventListener('DOMContentLoaded', () => {
    if (new URLSearchParams(location.search).get('mundo')) return;   // solo en la portada
    const b = document.createElement('button');
    b.id = 'btnUpdate';
    b.style.cssText = 'position:fixed;right:12px;bottom:10px;z-index:60;padding:7px 12px;border-radius:12px;border:3px solid #2a1608;background:#e2b457;color:#2a1608;font-weight:700;font-size:.85rem';
    const label = '🔄 Actualizar';
    let busy = false;
    const say = (t, reset) => { b.textContent = t; if (reset) setTimeout(() => { b.textContent = label; busy = false; }, 3000); };
    say(label);
    up.addListener('download', e => { if (busy) say('⬇️ Descargando ' + Math.round(e.percent) + ' %'); });
    b.onclick = async () => {
      if (busy) return; busy = true; say('Buscando…');
      try {
        const local = (await (await fetch('version.json', { cache: 'no-store' })).json()).version;
        const res = await fetch(API, { cache: 'no-store' }); if (!res.ok) throw new Error('HTTP ' + res.status);
        const rel = await res.json(), remote = parseInt(String(rel.tag_name).replace(/^v/, ''), 10);
        if (!(remote > local)) return say('✅ Ya tienes la última (v' + local + ')', true);
        const zip = (rel.assets || []).find(a => a.name === 'web.zip'); if (!zip) throw new Error('sin web.zip');
        say('⬇️ Descargando…');
        const bundle = await up.download({ url: zip.browser_download_url, version: '1.0.' + remote });
        say('Instalando…');
        await up.set({ id: bundle.id });   // reinicia la app con la versión nueva
      } catch (e) { console.error(e); say('⚠️ No se pudo. Revisa internet', true); }
    };
    // Fuera del visor solamente
    setInterval(() => { b.style.display = window.__stereo ? 'none' : ''; }, 500);
    document.body.appendChild(b);
  });
})();
