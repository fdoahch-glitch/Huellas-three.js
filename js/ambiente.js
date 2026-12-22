/* Huellas VR · fichas, efectos, día y noche, bosque, montañas, sensores y filtro */
/* ================= Ficha (infografía) ================= */
const INFO = {
  atacamatitan: { sci: 'Atacamatitan chilensis', size: '8 – 10 m', m: 9, diet: 'Plantas (herbívoro)', place: 'Cerca de Calama', era: 'Cretácico superior' },
  arackar: { sci: 'Arackar licanantay', size: '6 – 8 m', m: 7, diet: 'Plantas (herbívoro)', place: 'Norte de Copiapó', era: 'Cretácico superior' },
  chilesaurus: { sci: 'Chilesaurus diegosuarezi', size: '3 m', m: 3, diet: 'Plantas (herbívoro)', place: 'Lago General Carrera, Aysén', era: 'Jurásico superior' },
  gonkoken: { sci: 'Gonkoken nanoi', size: '3,5 – 4 m', m: 3.8, diet: 'Plantas (pico de pato)', place: 'Río de las Chinas', era: 'Cretácico superior' },
  stegouros: { sci: 'Stegouros elengassen', size: '1,8 – 2 m', m: 1.9, diet: 'Plantas (cola con macana)', place: 'Río de las Chinas', era: 'Cretácico superior' }
};
function drawCard(g, W, H, id) {
  const D = ALL_DINOS.find(x => x.id === id) || {}, I = INFO[id] || {};
  const rr2 = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#1f6b48'); gr.addColorStop(1, '#0f3b2b');
  rr2(6, 6, W - 12, H - 12, 56); g.fillStyle = gr; g.fill(); g.lineWidth = 10; g.strokeStyle = '#ffd45a'; g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
  g.font = '900 120px "Trebuchet MS", Verdana, sans-serif'; g.lineWidth = 16; g.strokeStyle = '#08241a'; g.strokeText(D.name || id, W / 2, 135); g.fillStyle = '#ffd45a'; g.fillText(D.name || id, W / 2, 135);
  g.font = 'italic 52px Georgia, serif'; g.fillStyle = '#d9f2e2'; g.fillText(I.sci || '', W / 2, 205);
  // comparación de tamaño con un niño
  const x0 = 70, maxPx = W - 330, scale = maxPx / 11, bw = Math.max(80, (I.m || 3) * scale), by = 320;
  rr2(40, 230, W - 80, 170, 28); g.fillStyle = 'rgba(255,255,255,.12)'; g.fill();
  g.fillStyle = '#ffd45a'; g.beginPath(); g.arc(x0 + 40, by - 62, 17, 0, 7); g.fill(); g.fillRect(x0 + 28, by - 44, 24, 50);
  rr2(x0 + 95, by - 28, bw, 56, 28); g.fillStyle = '#7fd69a'; g.fill();
  g.font = '800 46px "Trebuchet MS", sans-serif'; g.fillStyle = '#08241a'; g.textAlign = 'center'; g.fillText(I.size || '', x0 + 95 + bw / 2, by + 15);
  g.font = '700 36px "Trebuchet MS", sans-serif'; g.fillStyle = '#d9f2e2'; g.fillText('Tú', x0 + 40, by + 52); g.textAlign = 'right'; g.fillText('Largo del dinosaurio', W - 70, by + 52);
  const rows = [['🍃', 'Come', I.diet], ['📍', 'Vive', I.place], ['⏳', 'Época', I.era]];
  rows.forEach((r, i) => { const y = 425 + i * 125; rr2(40, y, W - 80, 112, 28); g.fillStyle = 'rgba(0,0,0,.3)'; g.fill();
    g.textAlign = 'left'; g.font = '72px "Trebuchet MS", sans-serif'; g.fillStyle = '#fff'; g.fillText(r[0], 62, y + 82);
    g.font = '800 36px "Trebuchet MS", sans-serif'; g.fillStyle = '#ffd45a'; g.fillText(r[1], 165, y + 42);
    g.font = '800 48px "Trebuchet MS", sans-serif'; g.fillStyle = '#fff'; let t = r[2] || '', mw = W - 230; while (g.measureText(t).width > mw && t.length > 4) t = t.slice(0, -2); g.fillText(t === r[2] ? t : t + '…', 165, y + 92); });
}

/* ================= Efectos: sombras, polvo y huellas ================= */
const FX = { ready: false, dust: () => { }, print: () => { }, _sm: null,
  shadowMat() { if (!this._sm) { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(0.6, 'rgba(0,0,0,.28)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
      this._sm = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, fog: false }); } return this._sm; } };
AFRAME.registerComponent('fx', {
  init() {
    if (WORLD.hub) return;
    const sc = this.el.object3D, mk = (draw, n) => { const c = document.createElement('canvas'); c.width = c.height = 64; draw(c.getContext('2d')); return new THREE.CanvasTexture(c); };
    const dt = mk(g => { const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30); gr.addColorStop(0, 'rgba(205,175,135,.7)'); gr.addColorStop(1, 'rgba(205,175,135,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
    const pt = mk(g => { g.fillStyle = 'rgba(40,24,12,.8)'; g.beginPath(); g.ellipse(32, 40, 15, 17, 0, 0, 7); g.fill(); [[18, 16], [32, 10], [46, 16]].forEach(p => { g.beginPath(); g.ellipse(p[0], p[1], 7, 10, 0, 0, 7); g.fill(); }); });
    this.dust = []; this.prints = []; this.di = 0; this.pi = 0;
    for (let i = 0; i < 36; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dt, transparent: true, depthWrite: false, opacity: 0, fog: true })); s.visible = false; s.userData = { t: 0, life: 1.6, sz: 1 }; sc.add(s); this.dust.push(s); }
    for (let i = 0; i < 70; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: pt, transparent: true, depthWrite: false, opacity: 0, polygonOffset: true, polygonOffsetFactor: -3, fog: true })); m.rotation.order = 'YXZ'; m.rotation.x = -Math.PI / 2; m.visible = false; m.userData = { t: 99, life: 25 }; sc.add(m); this.prints.push(m); }
    FX.dust = (x, y, z, s) => { const p = this.dust[this.di++ % this.dust.length]; p.position.set(x + (Math.random() - .5) * s, y + 0.25, z + (Math.random() - .5) * s); p.userData.t = 0; p.userData.sz = s * 1.6; p.visible = true; };
    FX.print = (x, y, z, ang, s) => { const p = this.prints[this.pi++ % this.prints.length]; p.position.set(x, y + 0.04, z); p.rotation.y = ang + Math.PI; p.scale.set(s, s * 1.15, 1); p.userData.t = 0; p.visible = true; };
    FX.ready = true;
  },
  tick(time, dt) {
    if (!FX.ready) return; const t = dt / 1000;
    this.dust.forEach(p => { const u = p.userData; if (!p.visible) return; u.t += t; const k = u.t / u.life; if (k >= 1) { p.visible = false; return; } p.position.y += t * 0.35; const sz = u.sz * (0.6 + k * 1.8); p.scale.set(sz, sz, 1); p.material.opacity = 0.55 * (1 - k) * (k < 0.1 ? k * 10 : 1); });
    this.prints.forEach(p => { const u = p.userData; if (!p.visible) return; u.t += t; const k = u.t / u.life; if (k >= 1) { p.visible = false; return; } p.material.opacity = 0.7 * (k < 0.8 ? 1 : (1 - k) * 5); });
  }
});

/* ================= Nubes que se mueven + pterosaurios ================= */
AFRAME.registerComponent('sky-life', {
  init() {
    if (WORLD.hub) return; const sc = this.el.object3D;
    const c = document.createElement('canvas'); c.width = 2048; c.height = 256; const g = c.getContext('2d'), rnd = mulberry32(77);
    for (let i = 0; i < 34; i++) { const cx = rnd() * 2048, cy = 40 + rnd() * 170, w = 120 + rnd() * 260, h = 12 + rnd() * 26;
      for (const ox of [-2048, 0, 2048]) for (let k = 0; k < 6; k++) { const px = cx + ox + (rnd() - .5) * w, py = cy + (rnd() - .5) * h, r = w * (0.2 + rnd() * 0.25); const gr = g.createRadialGradient(px, py, 1, px, py, r); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.save(); g.translate(px, py); g.scale(1, h / w * 2.2); g.translate(-px, -py); g.beginPath(); g.arc(px, py, r, 0, 7); g.fill(); g.restore(); } }
    const tex = new THREE.CanvasTexture(c); tex.wrapS = THREE.RepeatWrapping; if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    this.cl = new THREE.Mesh(new THREE.SphereGeometry(WORLD.sky3d ? 326 : 262, 48, 16, 0, Math.PI * 2, 0.12 * Math.PI, 0.34 * Math.PI), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.BackSide, fog: false }));
    this.cl.renderOrder = -5; sc.add(this.cl); window.__clouds = this.cl;
    // v25: dos capas de nubes con volumen (luz arriba, sombra abajo) que avanzan a distinta velocidad; se ven moverse
    window.__clouds2 = [];
    const mkClouds = (seed, cover, gx, rad, op, th0, th1) => {
      const W = 512, H = 128, c2 = document.createElement('canvas'); c2.width = W; c2.height = H; const x2 = c2.getContext('2d'), im = x2.createImageData(W, H), r2 = mulberry32(seed), lat = [];
      const GX = gx, GY = 6; for (let o = 0; o < 5; o++) { const L = []; for (let i = 0; i < (GX << o) * ((GY << o) + 1); i++) L.push(r2()); lat.push(L); }
      const nz = (u, v, o) => { const nx = GX << o, ny = GY << o, X = u * nx, Y = v * ny, xi = Math.floor(X), yi = Math.min(ny - 1, Math.floor(Y)), fx = X - xi, fy = Y - yi, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy), L = lat[o], g = (i, j) => L[((j * nx) + (((i % nx) + nx) % nx))];
        return (g(xi, yi) * (1 - sx) + g(xi + 1, yi) * sx) * (1 - sy) + (g(xi, yi + 1) * (1 - sx) + g(xi + 1, yi + 1) * sx) * sy; };
      const fb = (u, v) => { let a = 0, amp = 0.55, tot = 0; for (let o = 0; o < 5; o++) { a += nz(u, v, o) * amp; tot += amp; amp *= 0.5; } return a / tot; };
      for (let j = 0; j < H; j++) { const v = j / H, edge = Math.sin(Math.min(1, v * 1.05) * Math.PI) ** 0.7; for (let i = 0; i < W; i++) { const u = i / W, d = fb(u, v) * edge, dl = fb(u, Math.max(0, v - 0.04)) * edge, a = Math.min(1, Math.max(0, (d - cover) / 0.16)), lit = Math.min(1, Math.max(0, 0.55 + (d - dl) * -14 + (v < 0.5 ? 0.1 : -0.1))), k = (j * W + i) * 4;
        im.data[k] = 150 + 105 * lit; im.data[k + 1] = 162 + 93 * lit; im.data[k + 2] = 186 + 69 * lit; im.data[k + 3] = a * 255; } }
      x2.putImageData(im, 0, 0); const t2 = new THREE.CanvasTexture(c2); t2.wrapS = THREE.RepeatWrapping; if (THREE.SRGBColorSpace) t2.colorSpace = THREE.SRGBColorSpace; t2.anisotropy = 4;
      const m = new THREE.Mesh(new THREE.SphereGeometry(rad, 64, 20, 0, Math.PI * 2, th0 * Math.PI, (th1 - th0) * Math.PI), new THREE.MeshBasicMaterial({ map: t2, transparent: true, opacity: op, depthWrite: false, side: THREE.BackSide, fog: false }));
      m.renderOrder = -4; m.userData.base = op; sc.add(m); window.__clouds2.push(m); return m; };
    const cv = { clear: 0.56, warm: 0.5, haze: 0.4, sunset: 0.44, day: 0.46 }[WORLD.sky] || 0.46;
    setTimeout(() => { this.c1 = mkClouds(31, cv, 5, 322, 0.85, 0.16, 0.47); setTimeout(() => { this.c2 = mkClouds(77, cv + 0.05, 8, 316, 0.6, 0.10, 0.42); }, 600); }, 2500);
    // pterosaurios
    const mat = new THREE.MeshStandardMaterial({ color: 0x4d4238, roughness: 1, side: THREE.DoubleSide }), wg = new THREE.BufferGeometry();
    wg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.5, 2.4, 0, -0.05, 0, 0, -0.6, 2.4, 0, -0.05, 2.9, 0, -0.75, 0, 0, -0.6], 3)); wg.computeVertexNormals();
    this.fl = []; const n = 0;   // sin pterosaurios (pedido del usuario)
    for (let i = 0; i < n; i++) {
      const gp = new THREE.Group(), body = new THREE.Mesh(new THREE.ConeGeometry(0.14, 1.3, 6), mat); body.rotation.x = Math.PI / 2; gp.add(body);
      const head = new THREE.Mesh(new THREE.ConeGeometry(0.07, 1.0, 5), mat); head.rotation.x = Math.PI / 2; head.position.z = 1.05; gp.add(head);
      const crest = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.7, 4), mat); crest.rotation.x = -Math.PI / 2; crest.position.set(0, 0.08, 0.7); gp.add(crest);
      const L = new THREE.Group(), R = new THREE.Group(); L.position.x = 0.08; R.position.x = -0.08; const wl = new THREE.Mesh(wg, mat), wr = new THREE.Mesh(wg, mat); wr.scale.x = -1; L.add(wl); R.add(wr); gp.add(L, R);
      const s = 1.4 + rnd() * 0.9; gp.scale.setScalar(s); sc.add(gp);
      this.fl.push({ gp, L, R, ang: rnd() * 6.28, rad: 30 + rnd() * 45, h: 16 + rnd() * 16, sp: (5 + rnd() * 3) * (i % 2 ? 1 : -1), ph: rnd() * 6, cx: (rnd() - .5) * 30, cz: -10 + (rnd() - .5) * 30 });
    }
  },
  tick(time, dt) {
    if (!this.cl) return; this._ac = (this._ac || 0) + dt; if (this._ac < 33) return; dt = this._ac; this._ac = 0;   // v34 · nubes y aves a 30 Hz
    const t = dt / 1000; this.cl.rotation.y += t * 0.004; if (this.c1) this.c1.rotation.y += t * 0.012; if (this.c2) this.c2.rotation.y -= t * 0.007;
    this.fl.forEach(f => { f.ang += f.sp * t / f.rad; const dir = f.sp > 0 ? 1 : -1, x = f.cx + Math.cos(f.ang) * f.rad, z = f.cz + Math.sin(f.ang) * f.rad, y = f.h + Math.sin(time / 1700 + f.ph) * 2.5;
      f.gp.position.set(x, y, z); f.gp.rotation.y = Math.atan2(-Math.sin(f.ang) * dir, Math.cos(f.ang) * dir); f.gp.rotation.z = -dir * 0.25;
      const fl = Math.sin(time / 260 + f.ph) * 0.5 * (Math.sin(time / 3000 + f.ph) > -0.3 ? 1 : 0.1); f.L.rotation.z = fl; f.R.rotation.z = -fl; });
  }
});

/* ================= Día / atardecer / noche, lluvia, estrellas y sonido ================= */
const TOD = { dia: { dome: [1, 1, 1], hemi: 1, hc: null, sun: 1, sc: null, fog: null, star: 0, name: '☀️' },
  atardecer: { dome: [1, 0.7, 0.54], hemi: 0.8, hc: '#ffc79a', sun: 0.8, sc: '#ff9a55', fog: '#c88c64', star: 0, name: '🌅' },
  noche: { dome: [0.1, 0.14, 0.28], hemi: 0.3, hc: '#7a90d4', sun: 0.12, sc: '#8fa4ff', fog: '#0e1526', star: 1, name: '🌙' } };
const ENV = { mode: 'dia', rain: 0, rainOn: false, mute: false };
window.cycleTime = () => { const k = Object.keys(TOD); ENV.mode = k[(k.indexOf(ENV.mode) + 1) % k.length]; document.querySelectorAll('.btnHora').forEach(b => b.textContent = TOD[ENV.mode].name); const l = document.getElementById('lblHora'); if (l) l.setAttribute('panel', 'title', TOD[ENV.mode].name + ' Hora'); };
window.toggleRain = () => { ENV.rainOn = !ENV.rainOn; const l = document.getElementById('lblLluvia'); if (l) l.setAttribute('panel', 'title', (ENV.rainOn ? '☂️ Sin lluvia' : '🌧 Lluvia')); };
AFRAME.registerComponent('daynight', {
  init() {
    if (WORLD.hub) return; const sc = this.el.object3D; if (WORLD.tod && TOD[WORLD.tod]) { ENV.mode = WORLD.tod; setTimeout(() => document.querySelectorAll('.btnHora').forEach(b => b.textContent = TOD[ENV.mode].name), 0); } this.st = { dome: new THREE.Color(1, 1, 1), hemi: 1, sun: 1, star: 0, fog: new THREE.Color(WORLD.fog.color), hc: new THREE.Color(WORLD.hemi.color), sc: new THREE.Color(WORLD.sun.color) };
    this.base = { fog: new THREE.Color(WORLD.fog.color), hc: new THREE.Color(WORLD.hemi.color), sc: new THREE.Color(WORLD.sun.color), dens: WORLD.fog.density };
    const rnd = mulberry32(5), pos = []; for (let i = 0; i < 900; i++) { const a = rnd() * 6.283, e = 0.08 + rnd() * 1.3, r = WORLD.sky3d ? 326 : 268; pos.push(Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    this.stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false })); this.stars.visible = false; sc.add(this.stars);
    const mc = document.createElement('canvas'); mc.width = mc.height = 128; const g = mc.getContext('2d'), gr = g.createRadialGradient(64, 64, 6, 64, 64, 62); gr.addColorStop(0, 'rgba(255,255,240,1)'); gr.addColorStop(0.25, 'rgba(255,255,235,.95)'); gr.addColorStop(0.3, 'rgba(220,230,255,.35)'); gr.addColorStop(1, 'rgba(200,210,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    this.moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(mc), transparent: true, opacity: 0, fog: false, depthWrite: false })); this.moon.scale.set(40, 40, 1); this.moon.position.set(-110, 150, -170).multiplyScalar(WORLD.sky3d ? 1.27 : 1); this.moon.visible = false; sc.add(this.moon);
    // lluvia
    const N = 520, rp = new Float32Array(N * 6), rb = []; for (let i = 0; i < N; i++) rb.push([(Math.random() - .5) * 44, Math.random() * 18, (Math.random() - .5) * 44]);
    this.rb = rb; this.rg = new THREE.BufferGeometry(); this.rg.setAttribute('position', new THREE.BufferAttribute(rp, 3));
    this.rain = new THREE.LineSegments(this.rg, new THREE.LineBasicMaterial({ color: 0xd5deea, transparent: true, opacity: 0.45, fog: false, depthWrite: false })); this.rain.frustumCulled = false; this.rain.visible = false; sc.add(this.rain);
    this.skyEl = document.querySelector('a-sky'); this.tmp = new THREE.Color();
  },
  tick(time, dt) {
    if (!this.st) return; const t = dt / 1000, k = 1 - Math.exp(-t * 2.2), T = TOD[ENV.mode], st = this.st, b = this.base;
    ENV.rain += ((ENV.rainOn ? 1 : 0) - ENV.rain) * (1 - Math.exp(-t * 0.8)); const R = ENV.rain;
    const dm = this.skyEl && this.skyEl.getObject3D('mesh'); if (dm) { this.tmp.setRGB(T.dome[0], T.dome[1], T.dome[2]); st.dome.lerp(this.tmp, k); const gray = 1 - 0.62 * R, tk = WORLD.skyTint || [1, 1, 1]; dm.material.color.setRGB(st.dome.r * gray * tk[0], st.dome.g * gray * tk[1], st.dome.b * (1 - 0.3 * R) * tk[2]); }
    if (window.__clouds) { window.__clouds.material.color.copy(st.dome).multiplyScalar(1 - 0.5 * R); window.__clouds.material.opacity = 0.5 + 0.45 * R; }
    (window.__clouds2 || []).forEach(m => { m.material.color.copy(st.dome).multiplyScalar(1 - 0.55 * R); m.material.opacity = Math.min(1, m.userData.base * (1 + 0.6 * R)); });
    st.hemi += (T.hemi * (1 - 0.42 * R) - st.hemi) * k; st.sun += (T.sun * (1 - 0.8 * R) - st.sun) * k;
    { const rd = this.el.renderer; if (rd) { if (this._ex === undefined) this._ex = rd.toneMappingExposure; rd.toneMappingExposure = this._ex * (1 - 0.34 * R); } }   // nublado: toda la escena se oscurece st.star += (T.star - st.star) * k;
    st.hc.lerp(T.hc ? this.tmp.set(T.hc) : b.hc, k); st.sc.lerp(T.sc ? this.tmp.set(T.sc) : b.sc, k);
    const hl = document.getElementById('hemi').components.light, sl = document.getElementById('sun').components.light;
    if (hl && hl.light) { hl.light.intensity = WORLD.hemi.intensity * st.hemi; hl.light.color.copy(st.hc); }
    if (sl && sl.light) { sl.light.intensity = WORLD.sun.intensity * st.sun; sl.light.color.copy(st.sc); }
    const fg = this.el.object3D.fog; if (fg) { st.fog.lerp(T.fog ? this.tmp.set(T.fog) : b.fog, k); fg.color.copy(st.fog); if (R > 0.02) fg.color.lerp(this.tmp.set('#5d646b'), R * 0.7 * (ENV.mode === 'noche' ? 0.2 : 1)); fg.density = b.dens * (1 + 1.4 * R); }
    this.stars.visible = this.moon.visible = st.star > 0.02; this.stars.material.opacity = st.star; this.moon.material.opacity = st.star;
    this.rain.visible = R > 0.03; if (this.rain.visible) { this.rain.material.opacity = 0.45 * R; const cp = this._co || (this._co = document.getElementById('cam').object3D), v = _S1; cp.getWorldPosition(v); this.rain.position.set(v.x, v.y - 1.6, v.z);
      const a = this.rg.attributes.position.array; this.rb.forEach((d, i) => { d[1] -= 20 * t; if (d[1] < 0) d[1] += 18; a[i * 6] = d[0]; a[i * 6 + 1] = d[1]; a[i * 6 + 2] = d[2]; a[i * 6 + 3] = d[0] + 0.05; a[i * 6 + 4] = d[1] + 0.75; a[i * 6 + 5] = d[2]; }); this.rg.attributes.position.needsUpdate = true; }
    // sonido
    if (AUD.ctx) { AUD.rainG.gain.value = 0.1 * R * (ENV.mute ? 0 : 1); AUD.cricG.gain.value = 0.012 * st.star * (1 - R) * (ENV.mute ? 0 : 1); AUD.master.gain.value = ENV.mute ? 0 : 0.7; }
  }
});
const AUD = { ctx: null };
function initAudio() {
  if (AUD.ctx || WORLD.hub) { if (AUD.ctx && AUD.ctx.state === 'suspended') AUD.ctx.resume(); return; }
  try {
    const C = new (window.AudioContext || window.webkitAudioContext)(); AUD.ctx = C; AUD.master = C.createGain(); AUD.master.gain.value = 0.7; AUD.master.connect(C.destination);
    const nb = C.createBuffer(1, C.sampleRate * 3, C.sampleRate), d = nb.getChannelData(0); let last = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5 + w * 0.15; }
    const src = (f, type, q) => { const s = C.createBufferSource(); s.buffer = nb; s.loop = true; const fl = C.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q || 0.7; s.connect(fl); s.start(); return fl; };
    const wind = src(420, 'bandpass', 0.5), wg = C.createGain(); wg.gain.value = 0.18; wind.connect(wg); wg.connect(AUD.master);
    const lfo = C.createOscillator(), lg = C.createGain(); lfo.frequency.value = 0.12; lg.gain.value = 0.1; lfo.connect(lg); lg.connect(wg.gain); lfo.start();
    const wat = src(900, 'lowpass', 0.4), wag = C.createGain(); wag.gain.value = 0.12; wat.connect(wag); wag.connect(AUD.master);
    const l2 = C.createOscillator(), g2 = C.createGain(); l2.frequency.value = 0.7; g2.gain.value = 0.05; l2.connect(g2); g2.connect(wag.gain); l2.start();
    const rain = src(3500, 'highpass', 0.5); AUD.rainG = C.createGain(); AUD.rainG.gain.value = 0; rain.connect(AUD.rainG); AUD.rainG.connect(AUD.master);
    const cr = C.createOscillator(), cg = C.createGain(), cl = C.createOscillator(), clg = C.createGain(); cr.frequency.value = 4300; cl.type = 'square'; cl.frequency.value = 13; clg.gain.value = 0.5; cg.gain.value = 0; cl.connect(clg); clg.connect(cg.gain); cr.connect(cg); AUD.cricG = C.createGain(); AUD.cricG.gain.value = 0; cg.connect(AUD.cricG); AUD.cricG.connect(AUD.master); cr.start(); cl.start();
    // pasos lejanos y bramidos suaves de la manada
    if (WORLD.herd) setInterval(() => { if (ENV.mute || C.state !== 'running') return; const o = C.createOscillator(), gg = C.createGain(), f = C.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.setValueAtTime(70 + Math.random() * 40, C.currentTime); o.frequency.exponentialRampToValueAtTime(45 + Math.random() * 20, C.currentTime + 1.6); f.type = 'lowpass'; f.frequency.value = 260; gg.gain.setValueAtTime(0, C.currentTime); gg.gain.linearRampToValueAtTime(0.12, C.currentTime + 0.3); gg.gain.linearRampToValueAtTime(0, C.currentTime + 1.7); o.connect(f); f.connect(gg); gg.connect(AUD.master); o.start(); o.stop(C.currentTime + 1.8); }, 9000 + Math.random() * 6000);
  } catch (e) { }
}
document.addEventListener('pointerdown', () => initAudio(), { once: false, passive: true });
document.addEventListener('DOMContentLoaded', () => {
  const bH = document.getElementById('btnHora'), bL = document.getElementById('btnLluvia'), bS = document.getElementById('btnSonido');
  if (!bH) return; if (WORLD.hub) { document.getElementById('tools').style.display = 'none'; return; }
  bH.onclick = () => window.cycleTime(); bL.onclick = () => { window.toggleRain(); bL.style.opacity = ENV.rainOn ? 1 : 0.7; };
  bS.onclick = () => { ENV.mute = !ENV.mute; bS.textContent = ENV.mute ? '🔇' : '🔊'; };
});

window.addEventListener('load', () => { const f = document.getElementById('fadeBlk'); if (f) setTimeout(() => f.style.opacity = 0, 600); });

document.addEventListener('DOMContentLoaded', () => { const b = document.getElementById('btnCalidad'); if (!b) return; if (WORLD.hub) return; b.textContent = '⚙ ' + QUAL;
  b.onclick = () => { const k = ['baja', 'media', 'alta'], n = k[(k.indexOf(QUAL) + 1) % 3]; try { localStorage.setItem('huellasQ', n); } catch (e) { } sessionStorage.setItem('huellasVisor', window.__stereo ? '1' : ''); location.reload(); }; });

/* ================= Atmósfera: rayos de luz, polvo en el aire y mariposas ================= */
AFRAME.registerComponent('atmos', {
  init() {
    if (WORLD.hub) return; const sc = this.el.object3D, rnd = mulberry32(31);
    const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 64, 0);
    gr.addColorStop(0, 'rgba(255,240,200,0)'); gr.addColorStop(0.5, 'rgba(255,240,200,.9)'); gr.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 256);
    const vg = g.createLinearGradient(0, 0, 0, 256); g.globalCompositeOperation = 'destination-in'; vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(0.25, 'rgba(0,0,0,1)'); vg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = vg; g.fillRect(0, 0, 64, 256);
    const rt = new THREE.CanvasTexture(c), N = QK >= 0.6 ? 7 : 0; this.rays = [];
    for (let i = 0; i < N; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(4 + rnd() * 5, 34 + rnd() * 14), new THREE.MeshBasicMaterial({ map: rt, transparent: true, opacity: 0.1, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
      const a = rnd() * 6.283, r = 18 + rnd() * 50; m.position.set(Math.cos(a) * r, 15, Math.sin(a) * r - 10); m.rotation.set(0, rnd() * 3, 0.32); m.userData = { ph: rnd() * 6, base: 0.05 + rnd() * 0.07 }; m.renderOrder = 3; sc.add(m); this.rays.push(m); }
    // polvo / semillas flotando alrededor del jugador
    const M = QK >= 0.6 ? 90 : 0, pp = new Float32Array(M * 3); this.mb = []; for (let i = 0; i < M; i++) { this.mb.push([(rnd() - .5) * 30, rnd() * 7, (rnd() - .5) * 30, rnd() * 6]); }
    this.mg = new THREE.BufferGeometry(); this.mg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
    const dc = document.createElement('canvas'); dc.width = dc.height = 32; { const g2 = dc.getContext('2d'), r2 = g2.createRadialGradient(16, 16, 1, 16, 16, 15); r2.addColorStop(0, 'rgba(255,245,215,1)'); r2.addColorStop(1, 'rgba(255,245,215,0)'); g2.fillStyle = r2; g2.fillRect(0, 0, 32, 32); }
    this.motes = new THREE.Points(this.mg, new THREE.PointsMaterial({ map: new THREE.CanvasTexture(dc), color: 0xffffff, size: 4, sizeAttenuation: false, transparent: true, opacity: 0.5, depthWrite: false, fog: false })); this.motes.frustumCulled = false; sc.add(this.motes);
    // mariposas (solo mundos de bosque)
    const bm = new THREE.MeshBasicMaterial({ color: 0xffc23a, side: THREE.DoubleSide }), bm2 = new THREE.MeshBasicMaterial({ color: 0xfff1c9, side: THREE.DoubleSide }), wgm = new THREE.PlaneGeometry(0.1, 0.12); wgm.translate(0.05, 0, 0);
    this.bf = []; const NB = QK >= 0.6 ? 9 : 0;
    for (let i = 0; i < NB; i++) { const gp = new THREE.Group(), L = new THREE.Mesh(wgm, i % 2 ? bm : bm2), R = new THREE.Mesh(wgm, i % 2 ? bm : bm2); R.scale.x = -1; L.rotation.x = R.rotation.x = Math.PI / 2; gp.add(L, R); sc.add(gp);
      this.bf.push({ gp, L, R, x: (rnd() - .5) * 24, z: -6 + (rnd() - .5) * 24, ph: rnd() * 6, sp: 0.5 + rnd() * 0.6, h: 0.8 + rnd() * 1.6 }); }
  },
  tick(time, dt) {
    if (!this.rays) return; const t = time / 1000, night = ENV.mode === 'noche' ? 0 : 1, rain = 1 - Math.min(1, ENV.rain * 1.4), L = night * rain; WIND.value = t;
    this.rays.forEach(m => { m.material.opacity = m.userData.base * (0.6 + 0.4 * Math.sin(t * 0.3 + m.userData.ph)) * L * (ENV.mode === 'atardecer' ? 1.6 : 1); m.visible = m.material.opacity > 0.004; });
    const cp = this._co || (this._co = document.getElementById('cam').object3D), v = _S1; cp.getWorldPosition(v); this.motes.position.set(v.x, v.y - 2, v.z); this.motes.visible = L > 0.1 && this.mb.length > 0;
    const a = this.mg.attributes.position.array; this.mb.forEach((d, i) => { d[3] += dt / 1000; a[i * 3] = d[0] + Math.sin(d[3] * 0.4 + i) * 1.2; a[i * 3 + 1] = (d[1] + d[3] * 0.08) % 7; a[i * 3 + 2] = d[2] + Math.cos(d[3] * 0.35 + i * 2) * 1.2; }); this.mg.attributes.position.needsUpdate = true;
    this.bf.forEach(b => { b.ph += dt / 1000 * b.sp; const px = b.x + Math.sin(b.ph * 0.9) * 5, pz = b.z + Math.cos(b.ph * 0.7) * 5; b.gp.position.set(px, groundY(px, pz) + b.h + Math.sin(b.ph * 3) * 0.3, pz); b.gp.rotation.y = b.ph * 0.9 + 1.5; const f = Math.sin(time / 55 + b.ph * 9) * 0.9; b.L.rotation.z = f; b.R.rotation.z = -f; b.gp.visible = L > 0.3; });
  }
});

/* ================= Bosque 3D (araucarias, helechos arborescentes, pasto) con texturas de la propia foto ================= */
AFRAME.registerComponent('forest3d', {
  init() { if (WORLD.forest) onTerrain(() => this.build()); },
  build() {
    const FT = WORLD.forestTex || 'pat', FN = Object.assign({ adult: 110, young: 260, fern: 220, grass: 2600 }, WORLD.forestN || {}), rnd = mulberry32(2024), sc = this.el.object3D, group = new THREE.Group(), TL = new THREE.TextureLoader();
    const tx = (u, rep) => { const t = TL.load(u); t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; if (THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rep) t.repeat.set(rep[0], rep[1]); return t; };
    const merge = (geos) => { const P = [], U = [], I = []; let off = 0; geos.forEach(g => { g = g.index ? g : g; const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); U.push(u.getX(i), u.getY(i)); } if (g.index) for (let i = 0; i < g.index.count; i++) I.push(g.index.getX(i) + off); else for (let i = 0; i < p.count; i++) I.push(i + off); off += p.count; });
      const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); G.setIndex(I); G.computeVertexNormals(); return G; };
    const sway = (mat, amp) => { mat.onBeforeCompile = sh => { sh.uniforms.uW = WIND; sh.vertexShader = 'uniform float uW;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float hh = max(position.y, 0.0); transformed.x += sin(uW * 1.3 + instanceMatrix[3].x * 0.6 + instanceMatrix[3].z * 0.4) * ${amp} * hh; transformed.z += cos(uW * 1.1 + instanceMatrix[3].z * 0.5) * ${amp * 0.7} * hh;`); }; };
    const hc = (WORLD.herd && WORLD.herd.center) || { x: 0, z: -10 };
    const place = (n, o) => { const out = []; for (let t = 0; t < n * 14 && out.length < n; t++) {
      const a = rnd() * 6.283, r = o.rMin + Math.sqrt(rnd()) * (o.rMax - o.rMin), x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (!TERRAIN.ok(x, z)) continue; const wd = distToWater(x, z); if (wd < (o.water == null ? 3 : o.water)) continue; if (o.wMax && wd > o.wMax && rnd() > 0.25) continue;
      if (o.keepHerd && Math.hypot(x - hc.x, z - hc.z) < o.keepHerd) continue; out.push([x, groundY(x, z), z]); } return out; };
    const mkInst = (geo, mat, list, fn) => { const im = new THREE.InstancedMesh(geo, mat, Math.max(1, list.length)), d = new THREE.Object3D(), col = new THREE.Color();
      list.forEach((p, i) => { const r = fn(p); d.position.set(p[0], p[1] - (r.sink || 0), p[2]); d.rotation.set(0, rnd() * 6.283, 0); d.scale.set(r.sx, r.sy, r.sx); d.updateMatrix(); im.setMatrixAt(i, d.matrix); col.setRGB(r.c[0], r.c[1], r.c[2]); im.setColorAt(i, col); });
      im.count = list.length; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; im.frustumCulled = false; group.add(im); return im; };
    const tint = () => { const k = 0.82 + rnd() * 0.3; return [k, k * (0.96 + rnd() * 0.08), k * 0.9]; };
    const bark = new THREE.MeshLambertMaterial({ map: tx('img/' + FT + '_bark.jpg', [1, 1]), color: 0xd0c8bc }), leaf = new THREE.MeshLambertMaterial({ map: tx('img/' + FT + '_leaf.jpg'), side: THREE.DoubleSide, color: 0xffffff });
    sway(leaf, 0.012);
    // --- araucaria adulta: tronco alto y copa en sombrilla (unidad = alto del árbol)
    const trunk = new THREE.CylinderGeometry(0.014, 0.026, 1, 8, 4, true); trunk.translate(0, 0.5, 0);
    const tiers = []; for (let i = 0; i < 5; i++) { const R = 0.17 - i * 0.022, y = 0.74 + i * 0.045; const c = new THREE.ConeGeometry(R, 0.05, 11, 1, true); c.translate(0, y, 0); const uv = c.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * 3, uv.getY(k)); tiers.push(c); }
    const top = new THREE.ConeGeometry(0.05, 0.14, 8, 1, true); top.translate(0, 0.95, 0); tiers.push(top);
    const crown = merge(tiers);
    const ad = place(Math.round(FN.adult * QK), { rMin: WORLD.walk ? (WORLD.ringMin || 46) : 20, rMax: 130, water: 7, keepHerd: 16 });
    const adR = ad.map(() => 16 + rnd() * 16);
    const imAdT = mkInst(trunk, bark, ad, (p) => { const i = ad.indexOf(p); return { sx: adR[i], sy: adR[i], c: [1, 1, 1], sink: 0.2 }; });
    const imAdC = mkInst(crown, leaf, ad, (p) => { const i = ad.indexOf(p); return { sx: adR[i], sy: adR[i], c: tint(), sink: 0.2 }; });
    // --- araucaria joven: cono de ramas hasta el suelo
    const cones = []; for (let i = 0; i < 7; i++) { const R = 0.30 - i * 0.036, y = 0.12 + i * 0.12; const c = new THREE.ConeGeometry(R, 0.13, 10, 1, true); c.translate(0, y, 0); const uv = c.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * 3, uv.getY(k)); cones.push(c); }
    const yg = merge(cones), yt = new THREE.CylinderGeometry(0.02, 0.035, 0.5, 6, 1, true); yt.translate(0, 0.25, 0);
    const yo = place(Math.round(FN.young * QK), { rMin: WORLD.walk ? (WORLD.ringMin ? WORLD.ringMin - 2 : 40) : 10, rMax: 130, water: 5, keepHerd: 12 }), yR = yo.map(() => 5 + rnd() * 8);
    const imYoT = mkInst(yt, bark, yo, (p) => { const i = yo.indexOf(p); return { sx: yR[i], sy: yR[i], c: [1, 1, 1] }; });
    const imYoC = mkInst(yg, leaf, yo, (p) => { const i = yo.indexOf(p); return { sx: yR[i], sy: yR[i], c: tint() }; });
    // --- helecho arborescente
    const ft = new THREE.CylinderGeometry(0.07, 0.11, 1, 7, 2, true); ft.translate(0, 0.5, 0);
    const fr = []; for (let k = 0; k < 10; k++) { const g = new THREE.PlaneGeometry(0.62, 1.5, 1, 6); g.translate(0, 0.75, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const l = p.getY(i); p.setXYZ(i, p.getX(i), l * 0.55 - l * l * 0.28, l * 0.95 + 0.0 + Math.abs(p.getX(i)) * 0.15); } g.rotateX(-0.25 - (k % 3) * 0.16); g.rotateY(k / 10 * 6.283 + (k % 2) * 0.3); g.translate(0, 1, 0); fr.push(g); }
    const fg = merge(fr), fm = new THREE.MeshLambertMaterial({ map: tx('img/' + FT + '_frond.png'), alphaTest: 0.4, side: THREE.DoubleSide, color: 0xffffff }); fm.map.wrapS = fm.map.wrapT = THREE.ClampToEdgeWrapping; sway(fm, 0.03);
    const fo = place(Math.round(FN.fern * QK), { rMin: 7, rMax: 120, water: 3.5, wMax: 45, keepHerd: 6 }), fS = fo.map(() => 1.1 + rnd() * 2.4);
    const imFeT = mkInst(ft, bark, fo, (p) => { const i = fo.indexOf(p); return { sx: fS[i], sy: fS[i], c: [0.8, 0.75, 0.7] }; });
    const imFeF = mkInst(fg, fm, fo, (p) => { const i = fo.indexOf(p); return { sx: fS[i], sy: fS[i], c: tint() }; });
    // --- v23: Nothofagus (hoja ancha pequeña; forma = interpretación) y arbustos bajos. Instanciados y baratos.
    if (FN.noth) {
      const nt0 = new THREE.CylinderGeometry(0.018, 0.034, 0.8, 6, 2, true); nt0.translate(0, 0.4, 0);
      const bl = []; [[0, 0.80, 0, 0.24], [0.17, 0.68, 0.06, 0.19], [-0.15, 0.70, -0.08, 0.2], [0.03, 0.93, 0.11, 0.16], [-0.06, 0.62, 0.15, 0.15]].forEach(b => { const g = new THREE.IcosahedronGeometry(b[3], 1); g.scale(1, 0.72, 1); g.translate(b[0], b[1], b[2]); bl.push(g); });
      const ntc = merge(bl), ntm = new THREE.MeshLambertMaterial({ map: tx('img/' + FT + '_leaf.jpg', [2, 2]), color: 0xb4d890 }); sway(ntm, 0.01);
      const nt = place(Math.round(FN.noth * QK), { rMin: WORLD.walk ? (WORLD.ringMin ? WORLD.ringMin - 6 : 26) : 14, rMax: 125, water: 4, keepHerd: 12 }), nR = nt.map(() => 7 + rnd() * 7);
      mkInst(nt0, bark, nt, (p) => { const i = nt.indexOf(p); return { sx: nR[i], sy: nR[i], c: [0.9, 0.85, 0.8], sink: 0.15 }; });
      mkInst(ntc, ntm, nt, (p) => { const i = nt.indexOf(p); const k = 0.8 + rnd() * 0.35; return { sx: nR[i], sy: nR[i], c: [k * (0.9 + rnd() * 0.15), k, k * 0.85], sink: 0.15 }; });
    }
    if (FN.shrub) {
      const sb = []; [[0, 0.32, 0, 0.34], [0.3, 0.24, 0.1, 0.26], [-0.26, 0.22, -0.12, 0.25], [0.05, 0.2, 0.3, 0.22]].forEach(b => { const g = new THREE.IcosahedronGeometry(b[3], 1); g.scale(1, 0.75, 1); g.translate(b[0], b[1], b[2]); sb.push(g); });
      const sg = merge(sb), sm = new THREE.MeshLambertMaterial({ map: tx('img/' + FT + '_leaf.jpg', [4, 4]), color: 0xffffff }); sway(sm, 0.02);
      const sl = place(Math.round(FN.shrub * QK), { rMin: 4, rMax: 70, water: 2.5, keepHerd: 5 }), sS = sl.map(() => 0.4 + rnd() * 0.7), sc0 = WORLD.shrubColor || [0.7, 0.75, 0.45];
      mkInst(sg, sm, sl, (p) => { const i = sl.indexOf(p); const k = 0.75 + rnd() * 0.4; return { sx: sS[i], sy: sS[i] * (0.8 + rnd() * 0.5), c: [sc0[0] * k, sc0[1] * k, sc0[2] * k], sink: 0.05 }; });
    }
    // --- pasto: tarjetas cruzadas
    const gq = []; for (let k = 0; k < 3; k++) { const g = new THREE.PlaneGeometry(1, 0.8); g.translate(0, 0.4, 0); g.rotateY(k * 1.047); gq.push(g); }
    const gm = new THREE.MeshLambertMaterial({ map: tx('img/' + FT + '_grass.png'), alphaTest: 0.35, side: THREE.DoubleSide }); gm.map.wrapS = gm.map.wrapT = THREE.ClampToEdgeWrapping; sway(gm, 0.05);
    const gl = place(Math.round((WORLD.walk ? 0 : FN.grass) * QK), { rMin: 2, rMax: 60, water: 1.2 }), gS = gl.map(() => 0.35 + rnd() * 0.6);
    mkInst(merge(gq), gm, gl, (p) => { const i = gl.indexOf(p); return { sx: gS[i], sy: gS[i], c: [0.9 + rnd() * 0.25, 1, 0.85 + rnd() * 0.2] }; });
    // v22: tus modelos reales (araucaria y helecho) para los más cercanos al jugador; los lejanos siguen livianos. Misma cantidad y mismos lugares.
    const cap = k => Math.max(2, Math.round(k * QK));
    this.lodSets = [
      { url: 'models/veg/real_araucaria_a.glb', cones: [imAdT, imAdC], list: ad, cap: cap(6), D: 80 },
      { url: 'models/veg/real_araucaria_j.glb', cones: [imYoT, imYoC], list: yo, cap: cap(8), D: 50 },
      { url: 'models/veg/real_fern.glb', cones: [imFeT, imFeF], list: fo, cap: cap(14), D: 32 }];
    this._lt = 0; this._v = new THREE.Vector3();
    { const keep = new Set(); this.lodSets.forEach(S => S.cones.forEach(c => keep.add(c))); group.children.slice().forEach(m => { if (!keep.has(m)) chunkInstanced(group, m, 44); }); }
    this.lodSets.forEach(S => { S.cmaps = S.cones.map(im => { chunkInstanced(group, im, 44, null, true); return im.userData.cmap || null; }); });   // v34 · antes se dibujaban todos, incluso los de tu espalda
    this.lodSets.forEach(S => {
      S.orig = S.cones.map(im => im.instanceMatrix.array.slice()); S.cur = []; S.zero = new THREE.Matrix4().makeScale(0, 0, 0);
      new THREE.GLTFLoader().load(S.url, gltf => {
        let geo = null, mat = null; gltf.scene.updateMatrixWorld(true);
        gltf.scene.traverse(o => { if (o.isMesh && !geo) { geo = o.geometry.clone(); geo.applyMatrix4(o.matrixWorld); mat = o.material; } });
        if (!geo) return; if (mat.map) mat.map.anisotropy = 4; mat.side = THREE.DoubleSide; mat.envMapIntensity = 0.4;
        S.real = new THREE.InstancedMesh(geo, mat, S.cap); S.real.count = 0; S.real.frustumCulled = false; group.add(S.real);
      });
    });
    sc.add(group);
  },
  tick(t) {
    if (!this.lodSets || t - this._lt < 350) return; const cam = this.el.camera; if (!cam) return; this._lt = t; cam.getWorldPosition(this._v);
    const cx = this._v.x, cz = this._v.z, m = this._m4 || (this._m4 = new THREE.Matrix4()), dirty = new Set();
    const setCone = (S, k, i, src) => { const cm = S.cmaps && S.cmaps[k]; if (cm && cm[i]) { const e = cm[i]; e[0].instanceMatrix.array.set(src, e[1] * 16); dirty.add(e[0]); } else { S.cones[k].instanceMatrix.array.set(src, i * 16); S.cones[k].instanceMatrix.needsUpdate = true; } };
    this.lodSets.forEach(S => {
      if (!S.real) return; const near = [];
      for (let i = 0; i < S.list.length; i++) { const dx = S.list[i][0] - cx, dz = S.list[i][2] - cz, d = dx * dx + dz * dz; if (d < S.D * S.D) near.push([d, i]); }
      near.sort((a, b) => a[0] - b[0]); const sel = near.slice(0, S.cap).map(a => a[1]), key = sel.join(',');
      if (key === S.key) return; S.key = key;
      S.cur.forEach(i => S.cones.forEach((im, k) => setCone(S, k, i, S.orig[k].subarray(i * 16, i * 16 + 16))));
      sel.forEach((i, n) => { m.fromArray(S.orig[0], i * 16); S.real.setMatrixAt(n, m); S.cones.forEach((im, k) => setCone(S, k, i, S.zero.elements)); });
      S.cur = sel; S.real.count = sel.length; S.real.instanceMatrix.needsUpdate = true; dirty.forEach(c => { c.instanceMatrix.needsUpdate = true; });
    });
  }
});

/* ================= Montañas 3D alrededor del mundo (reemplazan las montañas de la foto) ================= */
const MTN = {
  atacamatitan: { bands: [[150, 205, 26], [205, 262, 58], [258, 318, 100]], strata: ['#b5654a', '#c98a5c', '#9c5a5a', '#d9b48a', '#8e4f45', '#c47a52', '#a86a58'], forest: '#7a7040', forestH: 5, rock: '#8a6a5a', snow: 0, haze: '#e6d6c2', seed: 11 },
  arackar: { bands: [[150, 205, 22], [205, 262, 44], [258, 318, 74]], strata: ['#dccdb2', '#c6ae8c', '#e8dec8', '#8c7d6c', '#bfa07c', '#5e5650', '#d2c0a0'], forest: '#6c8048', forestH: 10, rock: '#7a7068', snow: 0, haze: '#ecd4b2', seed: 23,
    volcano: { ang: -1.95, d: 245, h: 125, rad: 120, smoke: 0.35, col: '#4c4440' } },
  gonkoken: { bands: [[150, 205, 16], [205, 262, 30], [258, 318, 48]], forest: '#45603a', forestH: 999, forestF: 0.8, rock: '#7a7a70', rock2: '#646a66', snow: 0, haze: '#c9d3d4', open: { ang: -Math.PI / 2, w: 1.0, k: [1, 1, 1] }, seed: 37 },
  stegouros: { bands: [[150, 205, 28], [205, 262, 40], [258, 318, 58]], forest: '#3f5a34', forestH: 999, forestF: 0.92, rock: '#6a6c60', rock2: '#5a5e56', snow: 0, haze: '#bccab8', seed: 53 },
  aysen: { bands: [[150, 205, 22], [205, 262, 52], [258, 318, 96]], forest: '#6a6e5e', forestH: 999, forestF: 0.3, rock: '#4e4f52', rock2: '#3e4044', snow: 0, haze: '#b4babc', open: { ang: -Math.PI / 2, w: 0.5, k: [1, 0.6, 0] }, seed: 41,
    volcano: { ang: -1.15, d: 250, h: 150, rad: 125, smoke: 1, col: '#3a3634' } }
};
AFRAME.registerComponent('mountains', {
  init() {
    const M = MTN[WORLD.forest]; if (!M) return; this.M = M;
    const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7 + M.seed * 74.7) * 43758.5453; return s - Math.floor(s); };
    const vn = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
      return (hash(xi, yi) * (1 - u) + hash(xi + 1, yi) * u) * (1 - v) + (hash(xi, yi + 1) * (1 - u) + hash(xi + 1, yi + 1) * u) * v; };
    const ridged = (x, y, o) => { let s = 0, a = 0.5, f = 1, w = 1; for (let i = 0; i < o; i++) { let n = 1 - Math.abs(vn(x * f, y * f) * 2 - 1); n *= n; s += n * a * w; w = Math.min(1, n * 2); f *= 2.03; a *= 0.5; } return s; };
    const fbm = (x, y, o) => { let s = 0, a = 0.5, f = 1; for (let i = 0; i < o; i++) { s += vn(x * f, y * f) * a; f *= 2.1; a *= 0.5; } return s; };
    const NA = QK >= 0.6 ? 520 : 300, NR = QK >= 0.6 ? 64 : 40, R0 = 136, R1 = 320;
    const pos = new Float32Array((NA + 1) * NR * 3), col = new Float32Array((NA + 1) * NR * 3), H = new Float32Array((NA + 1) * NR);
    const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    let maxH = 0;
    for (let j = 0; j < NR; j++) { const tr = j / (NR - 1), r = R0 + (R1 - R0) * Math.pow(tr, 0.85);
      for (let i = 0; i <= NA; i++) { const th = i / NA * Math.PI * 2, x = Math.cos(th) * r, z = Math.sin(th) * r, k = (j * (NA + 1) + i);
        let h = -12 + 14 * ss(R0, 150, r);
        M.bands.forEach((b, bi) => { const mid = (b[0] + b[1]) / 2, half = (b[1] - b[0]) / 2, prof = Math.max(0, 1 - Math.pow((r - mid) / (half * 1.25), 2));
          const sc = 0.009 + bi * 0.0015, n = ridged(x * sc + bi * 17, z * sc - bi * 9, 5), big = fbm(x * 0.004 + bi * 3, z * 0.004, 2);
          let amp = b[2] * (0.55 + 1.0 * big) * n * prof * 1.55; if (M.open) { const d = Math.atan2(Math.sin(th - M.open.ang), Math.cos(th - M.open.ang)); amp *= 1 - M.open.k[bi] * Math.exp(-Math.pow(d / M.open.w, 2)); }
          h = Math.max(h, h * 0.4 + amp); });
        h = h > 0 ? 118 * Math.tanh(h / 118) : h;
        if (M.volcano) { const V = M.volcano, vx = Math.cos(V.ang) * V.d, vz = Math.sin(V.ang) * V.d, dd = Math.hypot(x - vx, z - vz); if (dd < V.rad) { let c = V.h * Math.pow(1 - dd / V.rad, 1.2) * (0.92 + 0.16 * fbm(x * 0.05, z * 0.05, 2)); if (dd < V.rad * 0.09) c -= (V.rad * 0.09 - dd) * 0.8; h = Math.max(h, c); } }
        pos[k * 3] = x; pos[k * 3 + 1] = h; pos[k * 3 + 2] = z; H[k] = h; maxH = Math.max(maxH, h); } }
    const idx = []; for (let j = 0; j < NR - 1; j++) for (let i = 0; i < NA; i++) { const a = j * (NA + 1) + i, b = a + 1, c = a + NA + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const nrm = g.attributes.normal.array, C = new THREE.Color(), C2 = new THREE.Color(), cS = M.strata ? M.strata.map(s => new THREE.Color(s)) : null;
    const cF = new THREE.Color(M.forest), cR = new THREE.Color(M.rock), cR2 = new THREE.Color(M.rock2 || M.rock), cSn = new THREE.Color('#f4f6f8');
    for (let k = 0; k < H.length; k++) { const x = pos[k * 3], y = pos[k * 3 + 1], z = pos[k * 3 + 2], ny = nrm[k * 3 + 1], hn = y / maxH, slope = 1 - ny, n1 = fbm(x * 0.05, z * 0.05, 3), n2 = vn(x * 0.3, z * 0.3);
      if (cS) { const si = Math.floor(y * 0.22 + n1 * 3.2 + x * 0.004) % cS.length; C.copy(cS[(si + cS.length) % cS.length]); C.lerp(cR, slope * 0.5);
        const fz = (1 - ss(M.forestH * 0.5, M.forestH, y + n1 * 8)) * (1 - ss(0.35, 0.7, slope)); C.lerp(cF, fz * 0.85); }
      else { C.copy(cF).lerp(C2.copy(cR).lerp(cR2, n2), ss(M.forestF - 0.1, M.forestF + 0.12, hn + (n1 - 0.5) * 0.25 + slope * 0.25));
        if (M.snow) C.lerp(cSn, ss(M.snow, M.snow + 0.08, hn + (n1 - 0.5) * 0.18) * (1 - ss(0.45, 0.75, slope))); }
      if (M.volcano) { const V = M.volcano, dd = Math.hypot(x - Math.cos(V.ang) * V.d, z - Math.sin(V.ang) * V.d); const vw = 1 - ss(V.rad * 0.45, V.rad * 0.95, dd); if (vw > 0) C.lerp(C2.set(V.col), vw * 0.9); }
      const sh = 0.85 + 0.3 * n2; col[k * 3] = C.r * sh; col[k * 3 + 1] = C.g * sh; col[k * 3 + 2] = C.b * sh; }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    this.uH = { value: new THREE.Color(M.haze) };
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, fog: false });
    mat.onBeforeCompile = sh => { sh.uniforms.uHaze = this.uH;
      sh.vertexShader = 'varying vec3 vWp;\n' + sh.vertexShader.replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n vWp = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = 'uniform vec3 uHaze; varying vec3 vWp;\nfloat h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }\nfloat vn2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }\n' +
        sh.fragmentShader.replace('#include <dithering_fragment>', `#include <dithering_fragment>
          float gr = vn2(vWp.xz * 0.9 + vWp.y * 0.4) * 0.5 + vn2(vWp.xz * 3.1 - vWp.y) * 0.3 + vn2(vWp.xz * 0.15) * 0.2;
          gl_FragColor.rgb *= 0.82 + 0.36 * gr;
          float d = length(vWp.xz - cameraPosition.xz);
          float hz = 0.10 + 0.42 * smoothstep(150.0, 330.0, d);
          hz *= 1.0 - 0.3 * smoothstep(30.0, 200.0, vWp.y);
          gl_FragColor.rgb = mix(gl_FragColor.rgb, uHaze, hz);`); };
    const mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; this.el.object3D.add(mesh); this.mesh = mesh;
    if (M.volcano && M.volcano.smoke) { const V = M.volcano, c = document.createElement('canvas'); c.width = c.height = 64; const g2 = c.getContext('2d'), rg = g2.createRadialGradient(32, 32, 2, 32, 32, 31); rg.addColorStop(0, 'rgba(120,116,112,.9)'); rg.addColorStop(0.6, 'rgba(110,106,104,.45)'); rg.addColorStop(1, 'rgba(100,100,100,0)'); g2.fillStyle = rg; g2.fillRect(0, 0, 64, 64);
      const tx = new THREE.CanvasTexture(c); this.smoke = []; const top = new THREE.Vector3(Math.cos(V.ang) * V.d, V.h * 0.82, Math.sin(V.ang) * V.d); this.smokeTop = top;
      for (let i = 0; i < 18; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthWrite: false, fog: false, opacity: 0 })); sp.userData.t = i / 18; this.el.object3D.add(sp); this.smoke.push(sp); } }
  },
  tick(time, dt) { if (!this.M) return;
    this._ac = (this._ac || 0) + dt; if (this._ac < 33) return; dt = this._ac; this._ac = 0;   // v34 · humo y bruma a 30 Hz (movimiento lento, no se nota)
    if (this.smoke) { const V = this.M.volcano; this.smoke.forEach((sp, i) => { const u = sp.userData; u.t = (u.t + dt / 1000 / 40) % 1; const t = u.t; sp.position.set(this.smokeTop.x + t * 70 + Math.sin(i) * 6, this.smokeTop.y + t * 110 * V.smoke + 6, this.smokeTop.z + Math.cos(i * 1.7) * 6); const sc = (18 + t * 70) * (0.6 + 0.4 * V.smoke); sp.scale.set(sc, sc, 1); sp.material.opacity = Math.min(1, t * 6) * (1 - t) * 0.75 * V.smoke; }); }
    const f = this.el.object3D.fog; if (f) { this.uH.value.copy(f.color).lerp(this._hz || (this._hz = new THREE.Color(this.M.haze)), ENV.mode === 'dia' ? 0.55 : 0.15); } }
});

/* ================= Sensores de movimiento: pedir permiso, comprobar y avisar ================= */
const SENSOR = { ok: false, last: 0, checking: false, skipped: false };
window.addEventListener('deviceorientation', e => { if (e.alpha != null || e.beta != null || e.gamma != null) { if (!(e.alpha === 0 && e.beta === 0 && e.gamma === 0)) { SENSOR.ok = true; SENSOR.last = performance.now(); } } }, true);
function setMagic(on) { const c = document.getElementById('cam'); if (c && c.components['look-controls']) c.setAttribute('look-controls', 'magicWindowTrackingEnabled', on); }
async function askSensorPermission() {
  try { if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function') { const r = await DeviceOrientationEvent.requestPermission(); if (r !== 'granted') return false; } } catch (e) { }
  try { if (window.DeviceMotionEvent && typeof DeviceMotionEvent.requestPermission === 'function') await DeviceMotionEvent.requestPermission(); } catch (e) { }
  try { if (navigator.permissions) { for (const n of ['accelerometer', 'gyroscope']) { const st = await navigator.permissions.query({ name: n }); if (st.state === 'denied') return false; } } } catch (e) { }
  return true;
}
function showSensorMsg(why) {
  const m = document.getElementById('sensorMsg'); if (!m) return;
  const w = document.getElementById('sensorWhy');
  if (why === 'http') w.textContent = 'Esta página se abrió sin conexión segura. Ábrela con https:// al comienzo de la dirección para poder usar los sensores.';
  else if (why === 'ios') w.textContent = 'Toca Reintentar y luego "Permitir" cuando el iPhone pregunte por el acceso a movimiento y orientación.';
  document.getElementById('sensorSteps').style.display = why === 'ios' || why === 'http' ? 'none' : '';
  m.classList.remove('hidden');
}
async function checkSensors(interactive) {
  if (!AFRAME.utils.device.isMobile() || SENSOR.skipped) return true;
  if (!window.isSecureContext) { setMagic(false); showSensorMsg('http'); return false; }
  const allowed = await askSensorPermission();
  const t0 = performance.now(); while (!SENSOR.ok && performance.now() - t0 < 1800) await new Promise(r => setTimeout(r, 100));
  if (allowed && SENSOR.ok) { setMagic(true); document.getElementById('sensorMsg').classList.add('hidden'); return true; }
  setMagic(false);   // sin sensor: la vista no se queda mirando al suelo, se mueve con el dedo
  if (interactive) showSensorMsg(/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ? 'ios' : 'android');
  return false;
}
window.checkSensors = checkSensors;
document.addEventListener('DOMContentLoaded', () => {
  const r = document.getElementById('sensorRetry'), s = document.getElementById('sensorSkip'); if (!r) return;
  r.addEventListener('click', async () => { r.textContent = '⏳ Comprobando…'; SENSOR.ok = false; const ok = await checkSensors(true); r.textContent = '🔄 Reintentar'; if (ok && window.__stereo) try { document.documentElement.requestFullscreen && document.documentElement.requestFullscreen({ navigationUI: 'hide' }); } catch (e) { } });
  s.addEventListener('click', () => { SENSOR.skipped = true; setMagic(false); document.getElementById('sensorMsg').classList.add('hidden'); });
  // vigilancia: si el sensor deja de responder estando en el visor, avisar
  setInterval(() => { if (!window.__stereo || SENSOR.skipped || !AFRAME.utils.device.isMobile()) return; if (SENSOR.ok && performance.now() - SENSOR.last > 4000) { SENSOR.ok = false; setMagic(false); showSensorMsg('android'); } }, 2000);
});


/* ---------- v20 · Realismo: sombras reales del sol que siguen al jugador ---------- */
AFRAME.registerComponent('realism', {
  init() {
    this.sun = document.getElementById('sun'); this.n = 0; this.acc = 0; this.v = new THREE.Vector3();
    this.on = typeof QUAL !== 'undefined' && QUAL !== 'baja';
    if (!this.on) return;
    this.ibl();
    const sz = QUAL === 'alta' ? 2048 : 1024;
    this.dyn = new URLSearchParams(location.search).get('shadow') === 'dyn';   // ?shadow=dyn = sombras 100% dinámicas (para comparar)
    this.el.addEventListener('renderstart', () => { const r = this.el.renderer; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; if (!this.dyn) { r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = true; } });
    this.last = new THREE.Vector3(1e9, 0, 1e9); this.dirty = true; this.rt = 0;
    this.sun.setAttribute('light', { castShadow: true, shadowMapWidth: sz, shadowMapHeight: sz, shadowCameraLeft: -45, shadowCameraRight: 45, shadowCameraTop: 45, shadowCameraBottom: -45, shadowCameraNear: 1, shadowCameraFar: 160, shadowBias: -0.0006, shadowRadius: 2 });
    this.off = new THREE.Vector3().fromArray(String(WORLD.sun.pos).split(' ').map(Number));
  },
  // v25: luz de ambiente tomada del panorama de cada mundo (color del cielo y del horizonte) + reflejos suaves para los modelos GLB
  ibl() {
    if (!WORLD.panorama) return; const img = new Image();
    img.onload = () => {
      const go = () => {
        const r = this.el.renderer; if (!r) return setTimeout(go, 400);
        const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d'); x.drawImage(img, 0, 0, 512, 256);
        const avg = (y0, y1) => { const d = x.getImageData(0, y0, 512, y1 - y0).data, o = [0, 0, 0]; let n = 0; for (let i = 0; i < d.length; i += 16) { o[0] += d[i]; o[1] += d[i + 1]; o[2] += d[i + 2]; n++; } return o.map(v => v / n / 255); };
        const top = avg(8, 90), hor = avg(110, 140), gnd = avg(170, 230);
        const hm = document.getElementById('hemi'), L = hm && hm.getObject3D('light');
        if (L) { const k = 0.4, mixC = (c0, p) => { const t = new THREE.Color(c0); t.r += (Math.pow(p[0], 2.2) * 1.6 - t.r) * k; t.g += (Math.pow(p[1], 2.2) * 1.6 - t.g) * k; t.b += (Math.pow(p[2], 2.2) * 1.6 - t.b) * k; return t; };
          const sky = mixC(WORLD.hemi.color, [(top[0] + hor[0]) / 2, (top[1] + hor[1]) / 2, (top[2] + hor[2]) / 2]); L.color.copy(sky); }
        const tex = new THREE.CanvasTexture(c); tex.mapping = THREE.EquirectangularReflectionMapping; if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
        const pm = new THREE.PMREMGenerator(r), rt = pm.fromEquirectangular(tex); this.el.object3D.environment = rt.texture; this.el.object3D.environmentIntensity = 0.3; tex.dispose(); pm.dispose();
      }; go();
    };
    img.src = WORLD.panorama;
  },
  mark() {
    const sc = this.el.object3D;
    sc.traverse(o => {
      if (!o.material || o.userData.rz) return; o.userData.rz = 1; const m = o.material; if (!m || Array.isArray(m)) return;
      if (m.isMeshBasicMaterial || m.isSpriteMaterial || m.isShaderMaterial || m.isPointsMaterial || m.isLineBasicMaterial || m.side === THREE.BackSide) { if (m.toneMapped !== false) { m.toneMapped = false; m.needsUpdate = true; } }
      if (m.isMeshBasicMaterial || m.isSpriteMaterial || m.side === THREE.BackSide || (m.transparent && !m.alphaTest) || !o.isMesh || (o.geometry && o.geometry.type === 'SphereGeometry')) return;
      o.receiveShadow = true;
      // v30: solo proyectan sombra real las cosas fijas (árboles, rocas, plantas = instancias, y el terreno). Los dinosaurios y lo que se mueve usan sombra fantasma (barata).
      if (this.dyn || o.isInstancedMesh || (o.el && o.el.id === 'ground')) { if (!o.castShadow) { o.castShadow = true; this.dirty = true; } }
    });
  },
  tick(t, dt) {
    if (!this.on) return; this.acc += dt; if (this.acc < 150) return; this.acc = 0;
    if (this.n < 40 || (this.n % 20 === 0)) this.mark(); this.n++;
    const cam = this.el.camera; if (!cam) return; cam.getWorldPosition(this.v);
    const l = this.sun.getObject3D('light'); if (!l) return;
    // sombra fantasma: más suave de noche / con lluvia, igual de marcada de día
    if (FX._sm) { const tod = ENV.mode === 'noche' ? 0.3 : ENV.mode === 'atardecer' ? 0.85 : 1; FX._sm.opacity = tod * (1 - 0.45 * ENV.rain); }
    if (this.dyn) { this.sun.object3D.position.set(this.v.x + this.off.x, this.off.y, this.v.z + this.off.z); l.target.position.set(this.v.x, 0, this.v.z); l.target.updateMatrixWorld(); return; }
    // sombra del entorno guardada: se vuelve a dibujar solo si caminaste > 9 m, aparecieron objetos nuevos, o durante la carga inicial
    const mv = Math.hypot(this.v.x - this.last.x, this.v.z - this.last.z);
    this.rt += 150; const loading = this.n < 90 && this.rt >= 600;
    if (mv > 9 || this.dirty || loading) {
      this.rt = 0; this.dirty = false; this.last.copy(this.v);
      const sx = Math.round(this.v.x), sz = Math.round(this.v.z);
      this.sun.object3D.position.set(sx + this.off.x, this.off.y, sz + this.off.z);
      l.target.position.set(sx, 0, sz); l.target.updateMatrixWorld(); this.sun.object3D.updateMatrixWorld(true);
      this.el.renderer.shadowMap.needsUpdate = true;
    }
  }
});


/* ---------- v35 · Botón MODO REALISTA (solo en la portada) ---------- */
document.addEventListener('DOMContentLoaded', () => {
  const b = document.getElementById('btnReal'); if (!b || !WORLD.hub) return; b.classList.remove('hidden');
  const paint = () => { b.textContent = REAL_ON ? '🦖 Tamaño real: SÍ' : '🦖 Tamaño real: NO'; b.classList.toggle('on', REAL_ON); };
  let REAL_ON = REAL; paint();
  b.addEventListener('click', () => { REAL_ON = !REAL_ON; try { localStorage.setItem('huellasReal', REAL_ON ? '1' : '0'); } catch (e) { } paint(); });
});


/* ---------- v36 · Descarga silenciosa de los modelos de los otros mundos (solo en la portada, con buena conexión) ---------- */
window.addEventListener('load', () => {
  if (!WORLD.hub || !('serviceWorker' in navigator)) return;
  const cn = navigator.connection || {}; if (cn.saveData || (cn.effectiveType && cn.effectiveType !== '4g') || cn.type === 'cellular') return;
  setTimeout(() => navigator.serviceWorker.ready.then(r => r.active && r.active.postMessage({ type: 'prefetch', urls: ALL_DINOS.map(d => d.file + '?v=29') })).catch(() => { }), 6000);
});


/* ---------- v37 · VISUAL: afilado inteligente + color final (de Dino Run) y sombras de nubes ----------
   Se dibuja la escena como siempre (misma luz, cielo y tonos), se copia la imagen terminada y se vuelve a pintar con un filtro:
   - afilado que respeta los bordes (más en contornos, casi nada en superficies lisas, sin halos)
   - saturación +8 % y contraste +5 %
   Solo en calidad ALTA, no en modo visor ni en realidad virtual. ?post=0 lo apaga · ?post=1 lo fuerza en otras calidades. */
AFRAME.registerComponent('visual', {
  init() {
    const q = new URLSearchParams(location.search).get('post');
    this.post = q === '1' || (q !== '0' && typeof QUAL !== 'undefined' && QUAL === 'alta');
    if (this.post) { const go = () => this.initPost(); if (this.el.renderStarted) go(); else this.el.addEventListener('renderstart', go, { once: true }); }
  },
  initPost() {
    try {
      const sc = this.el, r = sc.renderer; if (!r || typeof r.copyFramebufferToTexture !== 'function' || !THREE.FramebufferTexture) return;
      const mat = new THREE.ShaderMaterial({
        uniforms: { tD: { value: null }, uPx: { value: new THREE.Vector2(1, 1) }, uSharp: { value: 0.45 }, uSat: { value: 1.08 }, uCon: { value: 1.05 } },
        vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
        fragmentShader: `varying vec2 vUv; uniform sampler2D tD; uniform vec2 uPx; uniform float uSharp; uniform float uSat; uniform float uCon;
          void main(){
            vec3 c = texture2D(tD, vUv).rgb;
            vec3 n = texture2D(tD, vUv + vec2(0.0, uPx.y)).rgb; vec3 s = texture2D(tD, vUv - vec2(0.0, uPx.y)).rgb;
            vec3 e = texture2D(tD, vUv + vec2(uPx.x, 0.0)).rgb; vec3 w = texture2D(tD, vUv - vec2(uPx.x, 0.0)).rgb;
            vec3 mn = min(c, min(min(n, s), min(e, w))); vec3 mx = max(c, max(max(n, s), max(e, w)));
            float ct = clamp(max(max(mx.r - mn.r, mx.g - mn.g), mx.b - mn.b) * 2.0, 0.0, 1.0);
            vec3 o = c + (c - (n + s + e + w) * 0.25) * uSharp * (0.35 + 0.65 * ct);
            o = clamp(o, max(vec3(0.0), mn - 0.012), min(vec3(1.0), mx + 0.012));
            float l = dot(o, vec3(0.2126, 0.7152, 0.0722));
            o = mix(vec3(l), o, uSat); o = (o - 0.5) * uCon + 0.5;
            gl_FragColor = vec4(clamp(o, 0.0, 1.0), 1.0);
          }`,
        depthTest: false, depthWrite: false, toneMapped: false, fog: false });
      const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat); quad.frustumCulled = false;
      const qs = new THREE.Scene(); qs.add(quad); const qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      const base = r.render.bind(r), size = new THREE.Vector2(), gl = r.getContext(); let fb = null, checks = 0, off = false;
      r.info.autoReset = false;
      r.render = (s, cam) => {
        r.info.reset(); base(s, cam);
        if (off || window.__stereo || (r.xr && r.xr.isPresenting) || s !== sc.object3D) return;
        try {
          r.getDrawingBufferSize(size); const w = Math.floor(size.x), h = Math.floor(size.y); if (w < 2 || h < 2) return;
          if (!fb || fb.image.width !== w || fb.image.height !== h) { if (fb) fb.dispose(); fb = new THREE.FramebufferTexture(w, h); fb.format = THREE.RGBFormat; fb.internalFormat = 'RGB8'; mat.uniforms.tD.value = fb; mat.uniforms.uPx.value.set(1 / w, 1 / h); }
          if (checks < 4) { while (gl.getError() !== gl.NO_ERROR) { } }
          r.copyFramebufferToTexture(fb); base(qs, qc);
          if (checks < 4) { checks++; if (gl.getError() !== gl.NO_ERROR) { off = true; console.warn('visual: el filtro dio error en esta GPU y se apagó'); } }
        } catch (e) { off = true; console.warn('visual: filtro apagado', e); }
      };
    } catch (e) { console.warn('visual', e); }
  },
  tick(t) {
    // sombras de nubes: se apagan de noche y con lluvia
    const L = (ENV.mode === 'noche' ? 0 : ENV.mode === 'atardecer' ? 0.7 : 1) * (1 - Math.min(1, ENV.rain * 1.4));
    CSH.uS.value = 0.2 * L; CSH.uT.value = t / 1000 * 0.05;
  }
});
