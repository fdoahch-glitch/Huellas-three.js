/* Huellas VR · caminar, visor, carga, portada, mandos y rendimiento */
/* ---------- Caminar: mirar/tocar el suelo ---------- */
AFRAME.registerComponent('locomotion', {
  init() {
    const scene = this.el; this.marker = document.getElementById('marker'); this.rig = document.getElementById('rig');
    scene.addEventListener('loaded', () => {
      const ground = document.getElementById('ground');
      ground.addEventListener('click', e => {
        if (WORLD.hub) return;
        const gm = ground.getObject3D('mesh'); if (gm && !freshHit(e, [gm])) return;
        const p = e.detail && e.detail.intersection && e.detail.intersection.point; if (!p) return;
        let x = p.x, z = p.z; if (WORLD.terrain) { if (!walkOK(x, z)) return; this.rig.object3D.position.set(x, groundY(x, z), z); } else { const r = Math.hypot(x, z); if (r > WORLD_RADIUS) { x *= WORLD_RADIUS / r; z *= WORLD_RADIUS / r; }
        this.rig.object3D.position.set(x, 0, z); }
        const w = document.getElementById('welcome'); if (w) w.setAttribute('visible', false);
      });
    });
  },
  tick() {
    const scene = this.el; if (!scene.is('loaded') && !scene.hasLoaded) return;
    if (WORLD.hub) { this.marker.object3D.visible = false; return; }
    if (window.__stereo) { const g = window.__gazeGround; if (g) { this.marker.object3D.position.set(g.x, g.y + 0.05, g.z); this.marker.object3D.visible = true; } else this.marker.object3D.visible = false; return; }
    const rc = scene.components.raycaster; if (!rc || !rc.intersections) return;
    const hit = rc.intersections[0]; const ground = document.getElementById('ground');
    if (hit && hit.object && hit.object.el === ground) { this.marker.object3D.position.set(hit.point.x, hit.point.y + 0.05, hit.point.z); this.marker.object3D.visible = terrainOK(hit.point.x, hit.point.z); }
    else this.marker.object3D.visible = false;
  }
});

/* ---------- Modo visor (pantalla dividida para Cardboard) ---------- */
AFRAME.registerComponent('cardboard-stereo', {
  init() {
    const scene = this.el; window.__stereo = false; this.wake = null; this.taps = [];
    const ui = id => document.getElementById(id);
    scene.addEventListener('loaded', () => {
      const renderer = scene.renderer, orig = renderer.render.bind(renderer), sc = new THREE.StereoCamera(), size = new THREE.Vector2();
      sc.eyeSep = 0.064;
      // v34 · Máscara de esquinas (opcional): lo que las lentes no dejan ver no se dibuja. ?mask=1.1 (radio visible, en mitades de alto del ojo; 0 = apagada)
      let mask = null; const MK = parseFloat(new URLSearchParams(location.search).get('mask')) || 0;
      if (MK > 0) { mask = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: { uA: { value: 1 }, uK: { value: MK } },
        vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = vec4(position.xy, -1.0, 1.0); }',
        fragmentShader: 'varying vec2 vP; uniform float uA; uniform float uK; void main(){ vec2 p = vec2(vP.x * uA, vP.y); if (dot(p, p) < uK * uK) discard; gl_FragColor = vec4(0.0); }',
        colorWrite: false, depthWrite: true, depthTest: true, side: THREE.DoubleSide, fog: false, toneMapped: false }));
        mask.frustumCulled = false; mask.renderOrder = -1000; mask.visible = false; mask.userData.rz = 1; scene.object3D.add(mask); }
      renderer.render = (s, cam) => {
        if (!window.__stereo || (renderer.xr && renderer.xr.isPresenting)) return orig(s, cam);
        renderer.getSize(size); const w = size.x, h = size.y, oldAspect = cam.aspect;
        cam.aspect = (w / 2) / h; cam.updateProjectionMatrix(); sc.aspect = 1; sc.update(cam);
        const autoClear = renderer.autoClear; renderer.setScissorTest(true); if (mask) { mask.material.uniforms.uA.value = (w / 2) / h; mask.visible = true; }
        renderer.setViewport(0, 0, w / 2, h); renderer.setScissor(0, 0, w / 2, h); orig(s, sc.cameraL);
        renderer.autoClear = false; renderer.setViewport(w / 2, 0, w / 2, h); renderer.setScissor(w / 2, 0, w / 2, h); orig(s, sc.cameraR);
        renderer.autoClear = autoClear; renderer.setScissorTest(false); renderer.setViewport(0, 0, w, h); if (mask) mask.visible = false;
        cam.aspect = oldAspect; cam.updateProjectionMatrix();
      };
    });
    this.enter = async () => {
      checkSensors(true);
      window.__stereo = true; ui('hud').classList.add('hidden'); ui('exitHint').classList.remove('hidden');
      try { const el = document.documentElement; if (el.requestFullscreen) await el.requestFullscreen({ navigationUI: 'hide' }); else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen(); } catch (e) { }
      try { if (screen.orientation && screen.orientation.lock) await screen.orientation.lock('landscape'); } catch (e) { }
      try { if (navigator.wakeLock) this.wake = await navigator.wakeLock.request('screen'); } catch (e) { }
      this.checkRotate(); scene.resize && scene.resize();
      const pf = scene.components.perf; if (pf) { pf.fixPR(); setTimeout(() => pf.fixPR(), 120); }
    };
    this.exit = () => {
      window.__stereo = false; ui('exitHint').classList.add('hidden'); ui('rotate').classList.add('hidden'); ui('hud').classList.remove('hidden');
      try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) { }
      try { screen.orientation && screen.orientation.unlock && screen.orientation.unlock(); } catch (e) { }
      try { this.wake && this.wake.release(); } catch (e) { } scene.resize && scene.resize();
      const pf = scene.components.perf; if (pf) { pf.fixPR(); setTimeout(() => pf.fixPR(), 120); }
    };
    this.checkRotate = () => { ui('rotate').classList.toggle('hidden', !(window.__stereo && window.innerHeight > window.innerWidth)); };
    window.addEventListener('resize', this.checkRotate); window.addEventListener('orientationchange', this.checkRotate);
    window.addEventListener('touchstart', () => {
      if (window.__stereo && !document.fullscreenElement) { try { const el = document.documentElement; (el.requestFullscreen || el.webkitRequestFullscreen).call(el); } catch (e) { } }
      if (!window.__stereo) return; const now = performance.now(); this.taps = this.taps.filter(t => now - t < 1200); this.taps.push(now); if (this.taps.length >= 3) { this.taps = []; this.exit(); }
    }, { passive: true });
    window.addEventListener('keydown', e => { if (e.key === 'Escape' && window.__stereo) this.exit(); });
    window.huellasVR = this;
  }
});

/* ---------- Carga y arranque ---------- */
AFRAME.registerComponent('loading-manager', {
  init() {
    const scene = this.el, dinosEl = document.getElementById('dinos');
    // ambiente del mundo elegido
    const F = WORLD.fog; scene.setAttribute('fog', `type: exponential; color: ${F.color}; density: ${F.density}`);
    document.getElementById('hemi').setAttribute('light', { type: 'hemisphere', color: WORLD.hemi.color, groundColor: WORLD.hemi.ground, intensity: WORLD.hemi.intensity });
    const sunEl = document.getElementById('sun'); sunEl.setAttribute('light', { type: 'directional', color: WORLD.sun.color, intensity: WORLD.sun.intensity }); sunEl.setAttribute('position', WORLD.sun.pos);
    document.getElementById('welcome').setAttribute('panel', { title: WORLD.title, body: WORLD.welcome, width: 4, aspect: 0.42 });
    document.querySelector('#loader h1').textContent = WORLD.hub ? 'HUELLAS' : WORLD.title; document.querySelector('#loader .sub').textContent = WORLD.hub ? 'por Marité Villablanca' : WORLD.sub; document.querySelector('#hud .title').textContent = WORLD.hub ? 'Huellas' : WORLD.title + (REAL ? ' · tamaño real' : '');
    if (WORLD.hub) { document.getElementById('loader').classList.add('hubmode'); document.body.classList.add('hubmode'); document.getElementById('welcome').setAttribute('visible', false); document.querySelector('#hud .hint').textContent = 'Toca una casilla, o mírala unos segundos, para entrar a su mundo · con mando: ◀ ▶ y A'; }
    document.title = WORLD.title + ' · Huellas VR';
    document.getElementById('loadtext').textContent = WORLD.hub ? 'Cargando…' : `Cargando dinosaurios… 0 de ${DINOS.length}`;
    const placed = [];
    const makeDinos = () => DINOS.forEach(d => {
      const e = document.createElement('a-entity'); let p = dinoHome(d);
      if (WORLD.terrain) { p = TERRAIN.flatNear(p.x, p.z, d.roam + d.length * 0.5, placed); placed.push({ x: p.x, z: p.z, r: d.length * 0.4 }); }
      e.setAttribute('position', `${p.x.toFixed(2)} ${groundY(p.x, p.z).toFixed(2)} ${p.z.toFixed(2)}`);
      e.setAttribute('dino', { id: d.id, name: d.name, text: d.text, src: d.file, length: d.length, roam: d.roam, flip: !!d.flip, herd: !!d.herd, idx: d.idx || 0, young: !!d.young });
      dinosEl.appendChild(e);
    });
    onTerrain(makeDinos);
    const start = (visor, quiet) => {
      const ld = document.getElementById('loader');
      if (WORLD.hub && !visor) { ld.classList.add('fadeout'); setTimeout(() => ld.classList.add('hidden'), 750); } else ld.classList.add('hidden');
      document.getElementById('hud').classList.remove('hidden');
      if (visor) window.huellasVR.enter(); else if (!WORLD.hub) checkSensors(false);
    };
    let ready = false, warming = false;
    const go = () => {   // el mundo ya está completamente cargado y precalentado: recién ahora se entra
      if (ready) return; ready = true; let auto = false, vis = false;
      try { auto = sessionStorage.getItem('huellasAuto') === '1'; vis = sessionStorage.getItem('huellasVisor') === '1'; sessionStorage.removeItem('huellasAuto'); } catch (e) { }
      if (WORLD.hub || auto) { document.getElementById('loadtext').textContent = '¡Listo!'; setTimeout(() => start(vis), 250); }
      else { document.getElementById('loadtext').textContent = '¡Listo!'; document.getElementById('startbtns').classList.remove('hidden'); if (vis) setTimeout(() => start(true), 400); }
    };
    const finish = () => {   // v34 · antes de entrar: shaders, texturas y geometrías a la GPU (tope 14 s por si un teléfono va lento)
      if (warming || ready) return; warming = true; document.getElementById('loadtext').textContent = 'Preparando gráficos…';
      Promise.race([WARM.run(scene), new Promise(r => setTimeout(r, 14000))]).catch(() => { }).then(go);
    };
    const done = () => {
      const n = window.__dinoLoaded || 0, sh = window.__showLoaded || 0, tot = WORLD.hub ? 5 : DINOS.length, cur = WORLD.hub ? sh : n;
      document.getElementById('barfill').style.width = Math.min(100, cur / tot * 100) + '%';
      document.getElementById('loadtext').textContent = cur < tot ? (WORLD.hub ? 'Cargando…' : `Cargando dinosaurios… ${n} de ${tot}`) : 'Preparando el mundo…';
      if (cur >= tot) setTimeout(finish, WORLD.hub ? 500 : 2500);   // margen para vegetación y texturas
    };
    document.addEventListener('dino-loaded', done); document.addEventListener('show-loaded', done); if (WORLD.hub) { onTerrain(done); setTimeout(finish, 15000); }
    document.getElementById('btnExplore').addEventListener('click', () => start(false));
    document.getElementById('btnVisor').addEventListener('click', () => start(true));
    document.getElementById('btnVisor2').addEventListener('click', () => window.huellasVR.enter());
  }
});



/* ---------- Colisiones: límites del mundo, pendientes y dinosaurios (nada se traspasa) ---------- */
const GUARD = {
  ok(x, z, lx, lz) {
    if (WORLD.terrain) { if (!walkOK(x, z)) return false; }
    else if (Math.hypot(x, z) > WORLD_RADIUS) return false;
    if (WORLD.terrain && lx !== undefined) { const st = Math.hypot(x - lx, z - lz); if (st > 0.0005 && Math.abs(groundY(x, z) - groundY(lx, lz)) / st > 1.1) return false; } // muy empinado = pared
    return true;
  },
  lim() { return WORLD.terrain ? (WORLD.walk || WORLD_RADIUS) : WORLD_RADIUS; },
  dinos() { const t = performance.now(); if (!this._t || t - this._t > 1000) { this._t = t; this._l = Array.from(document.querySelectorAll('[dino]')).map(e => e.components.dino).filter(c => c && c.ready); } return this._l; },
  // devuelve la posición permitida más cercana al destino (se desliza por los bordes en vez de atravesarlos)
  resolve(nx, nz, lx, lz) {
    const R = this.lim(), r = Math.hypot(nx, nz); if (r > R) { nx *= R / r; nz *= R / r; }
    if (!this.ok(nx, nz, lx, lz)) { if (this.ok(nx, lz, lx, lz)) nz = lz; else if (this.ok(lx, nz, lx, lz)) nx = lx; else { nx = lx; nz = lz; } }
    this.dinos().forEach(c => { const o = c.el.object3D.position, rr = Math.max(c.sizeX, c.sizeZ) * 0.42 + 0.4, dx = nx - o.x, dz = nz - o.z, d = Math.hypot(dx, dz);
      if (d < rr && d > 0.0001) { const px = o.x + dx / d * rr, pz = o.z + dz / d * rr; if (this.ok(px, pz, lx, lz)) { nx = px; nz = pz; } else { nx = lx; nz = lz; } } });
    return [nx, nz];
  }
};
AFRAME.registerComponent('walkguard', {
  init() { this.rig = document.getElementById('rig').object3D; this.last = null; },
  tick(time, dt) {
    if (WORLD.hub || !this.rig) return; const p = this.rig.position; if (!this.last) this.last = p.clone();
    const dx = p.x - this.last.x, dz = p.z - this.last.z, step = Math.hypot(dx, dz);
    if (step > 4) { this.last.copy(p); }                       // teletransporte (tocar suelo / mirar fijo): ya validado
    else if (step > 0.00001) { const q = GUARD.resolve(p.x, p.z, this.last.x, this.last.z); p.x = q[0]; p.z = q[1]; }
    if (WORLD.terrain && TERRAIN.ready) { const gy = groundY(p.x, p.z); p.y += (gy - p.y) * Math.min(1, dt * 0.012); } else if (!WORLD.terrain) p.y = 0;
    this.last.copy(p);
  }
});


/* ---------- Teclado (PC): WASD / flechas caminan hacia donde mira la cámara, con colisiones ---------- */
AFRAME.registerComponent('keywalk', {
  init() { this.k = {}; this.q = new THREE.Quaternion(); this.fw = new THREE.Vector3();
    const typing = e => /INPUT|TEXTAREA|SELECT/.test((e.target && e.target.tagName) || '');
    window.addEventListener('keydown', e => { if (!typing(e)) this.k[e.code] = true; }); window.addEventListener('keyup', e => { this.k[e.code] = false; });
    window.addEventListener('blur', () => { this.k = {}; }); },
  tick(time, dt) {
    if (WORLD.hub) return; const k = this.k, f = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0), r = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0); if (!f && !r) return;
    const cam = document.getElementById('cam'), rig = document.getElementById('rig'); if (!cam || !rig) return; const t = Math.min(dt, 100) / 1000;
    cam.object3D.getWorldQuaternion(this.q); this.fw.set(0, 0, -1).applyQuaternion(this.q); this.fw.y = 0; if (this.fw.lengthSq() < 1e-4) this.fw.set(0, 0, -1); this.fw.normalize();
    const n = Math.hypot(f, r), sp = (k.ShiftLeft || k.ShiftRight ? 4.2 : 2.3) * t / n, p = rig.object3D.position;
    const q = GUARD.resolve(p.x + (this.fw.x * f - this.fw.z * r) * sp, p.z + (this.fw.z * f + this.fw.x * r) * sp, p.x, p.z); p.x = q[0]; p.z = q[1];
    const w = document.getElementById('welcome'); if (w && w.getAttribute('visible')) w.setAttribute('visible', false);
  }
});

/* ---------- Mandos (Gamepad API): Xbox 360 / Series, PlayStation, genéricos y mandos Bluetooth de celular ---------- */
AFRAME.registerComponent('gamepad', {
  init() {
    this.prev = {}; this.hold = 0; this.rep = 0; this.active = false; this.fw = new THREE.Vector3(); this.q = new THREE.Quaternion();
    const toast = m => { let t = document.getElementById('padToast'); if (!t) { t = document.createElement('div'); t.id = 'padToast'; document.body.appendChild(t); } t.textContent = m; t.classList.add('on'); clearTimeout(this.tt); this.tt = setTimeout(() => t.classList.remove('on'), 3200); };
    window.addEventListener('gamepadconnected', e => { this.active = true; toast('🎮 Mando conectado: ' + (e.gamepad.id || '').replace(/\(.*?\)/g, '').slice(0, 34) + ' · stick izq. camina · stick der. mira · A inspecciona'); });
    window.addEventListener('gamepaddisconnected', () => toast('🎮 Mando desconectado'));
  },
  pad() { const l = navigator.getGamepads ? navigator.getGamepads() : []; for (let i = 0; i < l.length; i++) if (l[i] && l[i].connected && l[i].buttons && l[i].buttons.length) return l[i]; return null; },
  tick(time, dt) {
    const g = this.pad(); if (!g) return; const t = Math.min(dt, 60) / 1000, dz = v => { const a = Math.abs(v); return a < 0.18 ? 0 : Math.sign(v) * (a - 0.18) / 0.82; };
    const B = i => !!(g.buttons[i] && (g.buttons[i].pressed || g.buttons[i].value > 0.6)), edge = i => { const n = B(i), r = n && !this.prev[i]; this.prev[i] = n; return r; };
    let lx = dz(g.axes[0] || 0), ly = dz(g.axes[1] || 0), rx = dz(g.axes[2] || 0), ry = dz(g.axes[3] || 0);
    const std = g.mapping === 'standard'; if (!std && g.axes.length >= 5 && Math.abs(g.axes[2] || 0) < 0.01 && Math.abs(g.axes[5] || 0) > 0.05) { rx = dz(g.axes[2] || 0); ry = dz(g.axes[5] || 0); }
    const A = edge(0), Bk = edge(1), X = edge(2), Y = edge(3), RB = edge(5), ST = edge(9), UP = edge(12), DN = edge(13), LF = edge(14), RT = edge(15);
    const ldr = document.getElementById('loader');
    if (ldr && !ldr.classList.contains('hidden')) { const sb = document.getElementById('startbtns'); if (A && sb && !sb.classList.contains('hidden')) document.getElementById('btnExplore').click(); if (X && sb && !sb.classList.contains('hidden')) document.getElementById('btnVisor').click(); return; }
    const cam = document.getElementById('cam'), lc = cam && cam.components['look-controls'];
    if (ST || RB) { if (window.huellasVR) { if (window.__stereo && window.huellasVR.exit) window.huellasVR.exit(); else window.huellasVR.enter(); } }
    if (WORLD.hub) {                                   // portada: mover la selección y entrar con A
      const S = window.__hubSel; if (!S || !S.items.length) return; const prev = S.idx; let i = prev;
      this.rep -= dt; const sx = lx > 0.6 ? 1 : lx < -0.6 ? -1 : 0, sy = ly > 0.6 ? 1 : ly < -0.6 ? -1 : 0; let mv = 0, up = 0;
      if (LF) mv = -1; else if (RT) mv = 1; else if (UP) up = -1; else if (DN) up = 1; else if ((sx || sy) && this.rep <= 0) { mv = sx; up = sy; this.rep = 280; } if (!sx && !sy && !LF && !RT) this.rep = 0;
      if (i < 0) { if (mv || up || A) i = 1; }
      else if (up === -1) i = i >= 6 ? 3 : 0;
      else if (up === 1) i = i === 0 ? 1 : (i <= 5 ? 6 : i);
      else if (mv) i = i === 0 ? 1 : i <= 5 ? Math.max(1, Math.min(5, i + mv)) : Math.max(6, Math.min(7, i + mv));
      S.items.forEach((it, k) => { it.pad = k === i; it.apply && it.apply(); }); S.idx = i;
      if (A && prev >= 0) { window.__fromPad = true; try { S.items[i].go(); } finally { window.__fromPad = false; } } return;
    }
    // ----- dentro de un mundo -----
    const rig = document.getElementById('rig').object3D;
    if (lc && (rx || ry)) { lc.yawObject.rotation.y -= rx * 2.4 * t; lc.pitchObject.rotation.x = Math.max(-1.35, Math.min(1.35, lc.pitchObject.rotation.x - ry * 1.9 * t)); }
    if (lx || ly) {
      const cq = cam.object3D.getWorldQuaternion(this.q); this.fw.set(0, 0, -1).applyQuaternion(cq); this.fw.y = 0; if (this.fw.lengthSq() < 1e-4) this.fw.set(0, 0, -1); this.fw.normalize();
      const run = B(7) || B(10) ? 2.1 : 1, sp = 2.1 * run * t, mx = (this.fw.x * -ly + -this.fw.z * lx) * sp, mz = (this.fw.z * -ly + this.fw.x * lx) * sp;
      const q = GUARD.resolve(rig.position.x + mx, rig.position.z + mz, rig.position.x, rig.position.z); rig.position.x = q[0]; rig.position.z = q[1];
      const w = document.getElementById('welcome'); if (w && w.getAttribute('visible')) w.setAttribute('visible', false);
    }
    if (A) { const c = this.aimDino(cam.object3D); if (c) c.inspect(); else if (window.__cardDino) window.__cardDino.closeCard(); }
    if (Bk && window.__cardDino) window.__cardDino.closeCard();
    if (X && window.cycleTime) window.cycleTime(); if (Y && window.toggleRain) window.toggleRain();
    // volver al inicio: mantener Select/Back 1,2 s (a propósito, nunca por accidente)
    if (B(8)) { this.hold += dt; if (this.hold > 1200) { this.hold = -1e9; goWorld(null); } } else this.hold = 0;
  },
  aimDino(cam) {
    const o = new THREE.Vector3(), d = new THREE.Vector3(0, 0, -1), q = new THREE.Quaternion(); cam.getWorldPosition(o); cam.getWorldQuaternion(q); d.applyQuaternion(q);
    const rc = new THREE.Raycaster(o, d, 0, 60); let best = null, bt = 1e9;
    GUARD.dinos().forEach(c => { const m = c.hit && c.hit.getObject3D('mesh'); if (!m) return; const r = rc.intersectObject(m, false)[0]; if (r && r.distance < bt) { bt = r.distance; best = c; } });
    return best;
  }
});

/* ---------- Navegación entre mundos (mantiene el modo visor) ---------- */
function goWorld(key) {
  const f = document.getElementById('fadeBlk'); if (f) f.style.opacity = 1;
  try { if (window.__stereo) sessionStorage.setItem('huellasVisor', '1'); else sessionStorage.removeItem('huellasVisor'); sessionStorage.setItem('huellasAuto', '1'); } catch (e) { }
  location.href = key ? location.pathname + '?mundo=' + key : location.pathname;
}

/* ---------- Portada (logo + foto con los 5 dinosaurios) y botón "Volver al inicio" ---------- */
const HOTSPOTS = [];
function roundedCanvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace; return t; }
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

/* ---------- Dinosaurio de vitrina (portada): anima en el lugar ---------- */
AFRAME.registerComponent('showcase', {
  schema: { id: { type: 'string' }, len: { default: 1.4 }, delay: { default: 0 }, yaw: { default: 0.55 }, fitW: { default: 0 }, fitH: { default: 0 } },
  init() {
    const base = ALL_DINOS.find(x => x.id === this.data.id); this.excited = false; this.t = 0; this.next = 2 + Math.random() * 3; this.ready = false;
    const b = document.createElement('a-entity'); b.setAttribute('gltf-model', base.file.replace('models/', 'models/lo_') + '?v=29'); this.el.appendChild(b); this.b = b;
    b.addEventListener('model-loaded', () => {
      const m = b.getObject3D('mesh'); DINOSKIN.apply(m, base.file.replace('models/', 'models/lo_'), this.data.len); this.el.object3D.updateWorldMatrix(true, true); m.updateMatrixWorld(true); const box = new THREE.Box3().setFromObject(m, true), sz = box.getSize(new THREE.Vector3());
      const wp = new THREE.Vector3(); b.object3D.getWorldPosition(wp); const s = this.data.len / Math.max(sz.x, sz.z);
      m.traverse(o => { o.frustumCulled = false; }); const inner = new THREE.Group(); m.parent.add(inner); inner.add(m); m.scale.multiplyScalar(s);
      m.position.set(-((box.min.x + box.max.x) / 2 - wp.x) * s, -(box.min.y - wp.y) * s, -((box.min.z + box.max.z) / 2 - wp.z) * s);
      this.pivot = b.object3D; this.pivot.rotation.y = (sz.x > sz.z ? Math.PI / 2 : 0) + (base.flip ? Math.PI : 0) + this.data.yaw;
      this.mixer = new THREE.AnimationMixer(m); this.acts = {};
      // sin "root motion": el dinosaurio camina en el lugar y no se sale de su casilla
      const isRoot = tn => { const nm = tn.slice(0, tn.lastIndexOf('.')); let nd = null; m.traverse(o => { if (!nd && o.name === nm) nd = o; }); return nd && nd.isBone && !(nd.parent && nd.parent.isBone); };
      (m.animations || []).forEach(c => { const cl = c.clone(); cl.tracks = cl.tracks.filter(t => !(/\.position$/.test(t.name) && isRoot(t.name))); this.acts[c.name] = this.mixer.clipAction(cl); });
      if (this.data.fitW > 0) {   // mide el tamaño real durante Walk y Run para que NUNCA se salga de su casilla
        let mw = 0, mh = 0; this.pivot.updateMatrixWorld(true);
        ['Walk', 'Run'].forEach(n => { const a = this.acts[n]; if (!a) return; a.play(); for (let k = 0; k < 8; k++) { this.mixer.setTime(a.getClip().duration * k / 8); this.pivot.updateMatrixWorld(true); const bs = new THREE.Box3().setFromObject(m, true).getSize(new THREE.Vector3()); mw = Math.max(mw, bs.x); mh = Math.max(mh, bs.y); } a.stop(); });
        this.mixer.stopAllAction(); const es = this.el.object3D.scale.x || 1; this.pivot.scale.setScalar(Math.min(1, this.data.fitW / Math.max(mw / es, 1e-3), this.data.fitH / Math.max(mh / es, 1e-3))); }
      this.cur = null; this.go('Walk'); this.ready = true; window.__showLoaded = (window.__showLoaded || 0) + 1; document.dispatchEvent(new CustomEvent('show-loaded'));
    });
  },
  go(n) { const a = this.acts[n] || this.acts.Idle; if (!a || a === this.cur) return; a.reset().fadeIn(0.3).play(); if (this.cur) this.cur.fadeOut(0.3); this.cur = a; },
  tick(time, dt) {
    if (!this.ready) return; const t = dt / 1000; this.mixer.update(t); this.t += t;
    if (this.excited) { this.go('Run'); this.cur.timeScale = 0.8; this.pivot.rotation.y += Math.sin(time / 300) * 0.002; this.next = this.t + 2; return; }
    if (this.t > this.next) { const o = ['Walk', 'Neck_Look', 'Walk', 'Idle'][Math.floor(Math.random() * 4)]; this.go(o); this.cur.timeScale = 1; this.next = this.t + 3 + Math.random() * 3; }
  }
});
AFRAME.registerComponent('hub', {
  init() {
    const scene = this.el, add = (mesh, x, y, z) => { mesh.position.set(x, y, z); this.el.object3D.add(mesh); return mesh; };
    const mk = (tex, w, h, extra) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial(Object.assign({ map: tex, transparent: true, fog: false, depthWrite: false }, extra || {})));
    if (WORLD.hub) {
      // Portada: la imagen del usuario es el fondo; cada casilla de piedra tiene su dinosaurio animado encima
      // Portada: la imagen ocupa TODA la pantalla (plana en pantalla normal, curva tipo TV curva en el visor)
      const PW = 6.1 * 1672 / 941, PH = 6.1, PZ = -3.6, PY = 1.4, DOFF = 1.0, KK = (-PZ - DOFF) / -PZ, RC = 3.0, TH = 2.6, WC = RC * TH, HC = WC * 941 / 1672 * 1.12;
      const M = { stereo: null, asp: 0, Wm: PW, Hm: PH };
      const pMat = () => new THREE.MeshBasicMaterial({ fog: false, toneMapped: false, color: 0x1b3d2f });
      const flatP = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), pMat()); flatP.renderOrder = -5; this.el.object3D.add(flatP);
      const curvP = new THREE.Mesh(new THREE.CylinderGeometry(RC, RC, HC, 96, 1, true, Math.PI - TH / 2, TH), pMat()); curvP.material.side = THREE.BackSide; curvP.position.set(0, PY, 0); curvP.renderOrder = -5; curvP.visible = false; this.el.object3D.add(curvP);
      new THREE.TextureLoader().load('img/home.jpg?v=30', t => { if (THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
        flatP.material.map = t; flatP.material.color.set(0xffffff); flatP.material.needsUpdate = true;
        const t2 = t.clone(); t2.wrapS = THREE.RepeatWrapping; t2.repeat.x = -1; t2.offset.x = 1; t2.needsUpdate = true; curvP.material.map = t2; curvP.material.color.set(0xffffff); curvP.material.needsUpdate = true; });
      // en la portada solo se ve la imagen + dinosaurios: se oculta el terreno/cielo del mundo base
      { const sc = document.querySelector('a-scene').object3D, keep = o => { if (o.isLight || o.isCamera) return true; let k = false; o.traverse(x => { if (x.isCamera) k = true; }); if (k) return true; const e = o.el; return !!(e && (e.id === 'rig' || e.id === 'cam' || e.id === 'hemi' || e.id === 'sun' || e.hasAttribute('showcase') || e.hasAttribute('hub'))); };
        let n = 0; const run = () => { sc.children.forEach(o => { if (!keep(o)) o.visible = false; }); sc.background = new THREE.Color('#0f2a20'); sc.fog = null; if (++n < 30) setTimeout(run, 400); }; run(); }
      const glow = roundedCanvas(256, 256, (g, W, H) => { rr(g, 10, 10, W - 20, H - 20, 36); g.lineWidth = 14; g.strokeStyle = '#ffffff'; g.shadowColor = '#ffd45a'; g.shadowBlur = 22; g.stroke(); g.stroke(); });
      const SEL = window.__hubSel = { items: [], idx: -1 }, LAY = [];
      // posición de un punto (fx, fy) de la imagen en el mundo: plano o sobre el cilindro; off = distancia hacia el espectador
      const place = (fx, fy, off, persp) => {
        if (!M.stereo) { const k = persp ? KK : 1; return { x: (fx - 0.5) * M.Wm * k, y: PY + (0.5 - fy) * M.Hm * k, z: PZ + off, ry: 0 }; }
        const ph = (fx - 0.5) * TH, r = RC - off; return { x: r * Math.sin(ph), y: PY + (0.5 - fy) * HC * (persp ? (RC - off) / RC : 1), z: -r * Math.cos(ph), ry: -ph };
      };
      const spot = (box, go, opt) => {
        opt = opt || {}; const [x0, x1, y0, y1] = box; const go0 = go; go = () => { const nw = performance.now(); if (nw - (window.__lastGo || 0) < 900) return; window.__lastGo = nw; go0(); };
        const hit = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
        const e = document.createElement('a-entity'); e.className = 'interactive'; e.setObject3D('mesh', hit); scene.appendChild(e);
        const hl = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: glow, transparent: true, fog: false, depthWrite: false, toneMapped: false })); hl.visible = false; this.el.object3D.add(hl);
        let sh = null; if (opt.dino) { const d = document.createElement('a-entity'); d.setAttribute('showcase', { id: opt.dino, len: opt.len || 2.2, delay: 0, yaw: opt.yaw === undefined ? 0.55 : opt.yaw, fitW: (x1 - x0) * PW * KK * 0.8, fitH: 0.165 * PH * KK }); scene.appendChild(d); sh = d; }
        LAY.push({ box, e, hit, hl, d: sh, floor: opt.floor || 0.69 });
        const item = { hit, go, pad: false, hov: false }; let cur = false;
        item.apply = () => { const v = !!(item.pad || item.hov || item.gaze); if (v === cur) return; cur = v; hl.visible = v; const c = sh && sh.components.showcase; if (c) c.excited = v; };
        e.addEventListener('mouseenter', () => { item.hov = true; item.apply(); }); e.addEventListener('mouseleave', () => { item.hov = false; item.apply(); });
        e.addEventListener('click', ev => { if (freshHit(ev, [hit])) go(); });   // el celular dispara touch + mouse: se cuenta una sola vez
        HOTSPOTS.push({ obj: hit, secs: opt.secs || 3, go, on: v => { item.gaze = v; item.apply(); } });
        SEL.items.push(item); return item;
      };
      this.layout = () => {
        const sc = document.querySelector('a-scene'), cv = sc && sc.canvas, cam = sc && sc.camera; if (!cv || !cam) return;
        const st = !!window.__stereo, asp = cv.width / Math.max(1, cv.height), fovH = 2 * (-PZ) * Math.tan(cam.fov * Math.PI / 360);
        if (st === M.stereo && Math.abs(asp - M.asp) < 0.01) return; M.stereo = st; M.asp = asp;
        if (st) { M.Wm = WC; M.Hm = HC; } else { M.Hm = fovH; M.Wm = Math.max(PW * 0.85, Math.min(PW * 1.4, fovH * asp)); }   // llena el ancho y el alto de la pantalla
        flatP.visible = !st; curvP.visible = st; flatP.scale.set(M.Wm, M.Hm, 1); flatP.position.set(0, PY, PZ);
        const ds = st ? TH * (RC - DOFF) / (PW * KK) : M.Hm / PH;   // las casillas cambian de tamaño: el dinosaurio las sigue
        LAY.forEach(L => { const [x0, x1, y0, y1] = L.box, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, co = st ? 0.55 : 0, kz = st ? (RC - 0.55) / RC : 1, p = place(cx, cy, 0.06 + co, false), g = place(cx, cy, 0.03 + co, false);
          L.e.object3D.position.set(p.x, p.y, p.z); L.e.object3D.rotation.set(0, p.ry, 0); L.hit.scale.set((x1 - x0) * M.Wm * kz, (y1 - y0) * M.Hm * kz, 1);
          L.hl.position.set(g.x, g.y, g.z); L.hl.rotation.set(0, g.ry, 0); L.hl.scale.set(((x1 - x0) * M.Wm + 0.14) * kz, ((y1 - y0) * M.Hm + 0.14) * kz, 1);
          if (L.d) { const q = place(cx, L.floor, DOFF, true); L.d.object3D.position.set(q.x, q.y, q.z); L.d.object3D.rotation.set(0, q.ry, 0); L.d.object3D.scale.setScalar(ds); } });
        // pantalla normal: la imagen queda fija y centrada (sin girar la vista); en el visor la cabeza mira la imagen curva
        const camEl = document.getElementById('cam'), lc = camEl && camEl.components['look-controls'];
        if (camEl) camEl.setAttribute('look-controls', { enabled: st, magicWindowTrackingEnabled: st, touchEnabled: st });
        if (!st && lc && lc.yawObject) { lc.yawObject.rotation.set(0, 0, 0); lc.pitchObject.rotation.set(0, 0, 0); }
      };
      const CARD = [[0.031, 0.211], [0.221, 0.403], [0.412, 0.591], [0.602, 0.779], [0.789, 0.969]];
      spot([0.030, 0.353, 0.289, 0.452], () => goWorld('aysen'), { secs: 2.5 });
      [['chilesaurus', 'aysen', 2.2], ['atacamatitan', 'atacamatitan', 2.6, -1.02], ['arackar', 'arackar', 2.4], ['gonkoken', 'patagonia', 2.3], ['stegouros', 'stegouros', 1.25]].forEach((c, i) =>
        spot([CARD[i][0], CARD[i][1], 0.517, 0.806], () => goWorld(c[1]), { dino: c[0], len: c[2], yaw: c[3], secs: 3 }));
      spot([0.289, 0.492, 0.85, 0.965], () => window.huellasVR.enter(), { secs: 2.5 });
      const setQ = n => { try { localStorage.setItem('huellasQ', n); } catch (e) { } try { sessionStorage.setItem('huellasVisor', window.__stereo ? '1' : ''); } catch (e) { } location.reload(); };
      spot([0.508, 0.711, 0.85, 0.965], () => {
        const k = ['baja', 'media', 'alta']; if (window.__stereo || window.__fromPad) return setQ(k[(k.indexOf(QUAL) + 1) % 3]);
        let m = document.getElementById('qualModal'); if (!m) { m = document.createElement('div'); m.id = 'qualModal'; m.innerHTML = '<div class="qbox"><h3>Calidad gráfica</h3><button data-q="baja">Baja · celulares lentos</button><button data-q="media">Media</button><button data-q="alta">Alta · PC y celulares potentes</button><button class="qc">Cancelar</button></div>'; document.body.appendChild(m);
          m.addEventListener('click', e => { const q = e.target.getAttribute && e.target.getAttribute('data-q'); if (q) setQ(q); else if ((e.target === m || e.target.className === 'qc') && performance.now() - (m._t || 0) > 700) m.classList.remove('on'); }); }
        m.querySelectorAll('button[data-q]').forEach(b => b.classList.toggle('cur', b.getAttribute('data-q') === QUAL)); m._t = performance.now(); m.classList.add('on');
      }, { secs: 2.5 });
      // v39 · toque directo (celular): se calcula sobre la imagen sin depender del cursor de A-Frame
      { let dn = null; const SC = () => document.querySelector('a-scene');
        const hitsOf = () => SEL.items.map(i => i.hit);
        const tapOf = ev => { const pt = (ev.changedTouches && ev.changedTouches[0]) || ev, cam = SC().camera; const cv = SC().canvas; if (!cv || !cam || window.__stereo) return; const r = cv.getBoundingClientRect(), v = new THREE.Vector2(((pt.clientX - r.left) / r.width) * 2 - 1, -((pt.clientY - r.top) / r.height) * 2 + 1), rc = new THREE.Raycaster(); rc.setFromCamera(v, cam); rc.far = 80; const h = rc.intersectObjects(hitsOf(), true)[0]; if (h) { const it = SEL.items.find(i => i.hit === h.object); if (it) it.go(); } };
        const bind = c => {  c.addEventListener('pointerdown', e => { dn = { x: e.clientX, y: e.clientY }; }, { passive: true }); c.addEventListener('pointerup', e => { if (dn && Math.hypot(e.clientX - dn.x, e.clientY - dn.y) < 12) tapOf(e); dn = null; }, { passive: true }); };
        let tries = 0; const iv = setInterval(() => { const c2 = SC() && SC().canvas; if (c2) { clearInterval(iv); bind(c2); } else if (++tries > 100) clearInterval(iv); }, 200); }
    } else {
      // botón en el suelo, a los pies del jugador: mirar hacia abajo 3 s para volver
      const rig = document.getElementById('rig'), b = document.createElement('a-entity');
      b.className = 'interactive'; b.setAttribute('panel', { title: '⟵ Volver al inicio', width: 1.6, aspect: 0.26, color: '#3a1f10' }); b.setAttribute('position', '0 0.12 -0.95'); b.setAttribute('rotation', '-72 0 0');
      b.addEventListener('click', ev => { const m = b.getObject3D('mesh'); if (m && freshHit(ev, [m])) goWorld(null); }); rig.appendChild(b);
      b.addEventListener('loaded', () => HOTSPOTS.push({ obj: b.getObject3D('mesh'), secs: 3, go: () => goWorld(null), on: () => { } }));
      const mkBtn = (id, title, pos, go) => { const e = document.createElement('a-entity'); e.id = id; e.className = 'interactive'; e.setAttribute('panel', { title, width: 1.1, aspect: 0.3, color: '#1b3d2f' }); e.setAttribute('position', pos); e.setAttribute('rotation', '-72 0 0'); rig.appendChild(e); e.addEventListener('click', ev => { const m = e.getObject3D('mesh'); if (m && freshHit(ev, [m])) go(); }); e.addEventListener('loaded', () => HOTSPOTS.push({ obj: e.getObject3D('mesh'), secs: 3, go, on: () => { } })); };
      mkBtn('lblHora', '☀️ Hora', '-0.95 0.12 -0.55', () => window.cycleTime());
      mkBtn('lblLluvia', '🌧 Lluvia', '0.95 0.12 -0.55', () => window.toggleRain());
    }
  },
  tick() { if (!this.layout) return; this._n = (this._n || 0) + 1; if (this._n % 6 === 0) this.layout();
    if (!window.__stereo) { const ce = document.getElementById('cam'), lc = ce && ce.components['look-controls']; if (lc && lc.yawObject) { lc.yawObject.rotation.set(0, 0, 0); lc.pitchObject.rotation.set(0, 0, 0); } if (ce) ce.object3D.rotation.set(0, 0, 0); } }   // la portada no gira con el celular
});

/* ---------- Mirada fija: 5 s sobre un lugar del suelo = caminar allí (círculo de carga) ---------- */
AFRAME.registerComponent('gaze-dwell', {
  init() {
    this.ray = new THREE.Raycaster(); this.key = null; this.prog = 0; this.anchor = null; this.cool = 0; this.o = new THREE.Vector3(); this.d = new THREE.Vector3(); this.q = new THREE.Quaternion(); this.dinoEls = []; this.lastScan = 0;
    const N = 40, mat = c => new THREE.MeshBasicMaterial({ color: c, transparent: true, depthTest: false, depthWrite: false, fog: false, side: THREE.DoubleSide });
    this.arcs = []; for (let k = 1; k <= N; k++) this.arcs.push(new THREE.RingGeometry(0.036, 0.052, 36, 1, Math.PI / 2, -k / N * Math.PI * 2));
    this.group = new THREE.Group(); this.group.position.set(0, 0, -1.5); this.group.visible = false;
    const base = new THREE.Mesh(new THREE.RingGeometry(0.036, 0.052, 36), mat(0xffffff)); base.material.opacity = 0.3; const dot = new THREE.Mesh(new THREE.CircleGeometry(0.008, 16), mat(0xffffff));
    this.arc = new THREE.Mesh(this.arcs[0], mat(0xffd45a)); this.arc.material.opacity = 0.95; this.arc.visible = false;
    [base, dot, this.arc].forEach((m, i) => { m.renderOrder = 999 + i; this.group.add(m); });
    this.el.addEventListener('loaded', () => { document.getElementById('cam').object3D.add(this.group); });
  },
  // la ficha se cierra rápido (0,4 s) cuando ya no se mira al dinosaurio (ni a la ficha)
  watchCard(cam, dt, stereo) {
    const dc = window.__cardDino, info = document.getElementById('info');
    if (!dc || !info || !info.object3D.visible) { this.away = 0; return; }
    if (performance.now() - (window.__cardT || 0) < 700) { this.away = 0; return; }
    const po = this.po || (this.po = new THREE.Vector3()), pq = this.pq || (this.pq = new THREE.Quaternion()), pd = this.pd || (this.pd = new THREE.Vector3()), pt = this.pt || (this.pt = new THREE.Vector3());
    cam.getWorldPosition(po); cam.getWorldQuaternion(pq); pd.set(0, 0, -1).applyQuaternion(pq);
    let on = false;
    if (stereo) {
      this.ray.set(po, pd); const hm = dc.hit && dc.hit.getObject3D('mesh'), im = info.getObject3D('mesh');
      on = !!((hm && this.ray.intersectObject(hm, false)[0]) || (im && this.ray.intersectObject(im, true)[0]));
    } else { // pantalla normal: el dino (o la ficha) debe seguir dentro de ~40° del centro de la vista
      for (const t of [dc.el.object3D, info.object3D]) { t.getWorldPosition(pt); pt.sub(po).normalize(); if (pt.dot(pd) > 0.76) { on = true; break; } }
    }
    this.away = on ? 0 : (this.away || 0) + dt;
    if (this.away > 400) { this.away = 0; dc.closeCard(); }
  },
  groundHit(o, d) {
    if (d.y > -0.03) return null; const T = WORLD.terrain;
    let t = 1.2, py = o.y - groundY(o.x + d.x * t, o.z + d.z * t) + d.y * t, prev = 1.2;
    for (; t < 75; prev = t, t += t < 20 ? 0.5 : 1.5) {
      const x = o.x + d.x * t, z = o.z + d.z * t, y = o.y + d.y * t, gy = T ? groundY(x, z) : 0;
      if (y < gy) { const tm = (prev + t) / 2, X = o.x + d.x * tm, Z = o.z + d.z * tm; if (T ? !walkOK(X, Z) : Math.hypot(X, Z) > WORLD_RADIUS) return null; return { x: X, y: T ? groundY(X, Z) : 0, z: Z, t: tm }; }
    }
    return null;
  },
  tick(time, dt) {
    const stereo = window.__stereo, camEl = document.getElementById('cam'); this.group.visible = !!stereo;
    if (camEl) this.watchCard(camEl.object3D, dt, stereo);
    if (!stereo || !camEl) { window.__gazeGround = null; return; }
    const cam = camEl.object3D; cam.getWorldPosition(this.o); cam.getWorldQuaternion(this.q); this.d.set(0, 0, -1).applyQuaternion(this.q);
    const o = this.o, d = this.d; let best = null, bt = 1e9;
    if (time - this.lastScan > 1000) { this.dinoEls = Array.from(document.querySelectorAll('[dino]')); this.lastScan = time; }
    HOTSPOTS.forEach((h, i) => { if (!h.obj) return; this.ray.set(o, d); const r = this.ray.intersectObject(h.obj, false)[0]; if (r && r.distance < bt) { bt = r.distance; best = { key: 'h' + i, secs: h.secs, h }; } });
    const gh = WORLD.hub ? null : this.groundHit(o, d); window.__gazeGround = gh; const gT = gh ? gh.t : 1e9;
    this.dinoEls.forEach((el, i) => { const c = el.components.dino; if (!c || !c.ready || !c.hit) return; const hm = c.hit.getObject3D('mesh'); if (!hm) return;
      this.ray.set(o, d); const r = this.ray.intersectObject(hm, false)[0]; if (r && r.distance < bt && r.distance < gT + 0.3) { bt = r.distance; best = { key: 'd' + i, secs: 2.5, dino: c }; } });
    if (!best && gh) best = { key: 'g', secs: 3, ground: gh };
    HOTSPOTS.forEach(h => h.on && h.on(best && best.h === h));
    if (this.cool > 0) { this.cool -= dt; best = null; }
    if (!best) { this.key = null; this.prog = 0; this.anchor = null; this.arc.visible = false; return; }
    if (best.key !== this.key || (best.ground && this.anchor && Math.hypot(best.ground.x - this.anchor.x, best.ground.z - this.anchor.z) > 1.6)) { this.key = best.key; this.prog = 0; this.anchor = best.ground ? { x: best.ground.x, z: best.ground.z } : null; }
    this.prog += dt / 1000 / best.secs;
    const k = Math.min(40, Math.floor(this.prog * 40)); this.arc.visible = k > 0; if (k > 0) this.arc.geometry = this.arcs[k - 1];
    if (this.prog >= 1) {
      this.prog = 0; this.key = null; this.arc.visible = false; this.cool = 900;
      if (best.h) best.h.go(); else if (best.dino) best.dino.inspect(); else if (best.ground) { const g = best.ground, rig = document.getElementById('rig').object3D; rig.position.set(g.x, g.y, g.z); const w = document.getElementById('welcome'); if (w) w.setAttribute('visible', false); }
    }
  }
});

/* ---------- Rendimiento automático: si el celular va lento, quita dinosaurios de a poco ---------- */
AFRAME.registerComponent('perf', {
  init() {
    this.acc = 0; this.n = 0; this.t0 = 0; this.minKeep = 10;
    this.basePR = QUAL === 'alta' ? Math.min(window.devicePixelRatio || 1, 2) : 1; this.sz = new THREE.Vector2(); this.pt = 0;
    // v32 · Modo visor: tope de resolución propio (por defecto 720p en total = 640×720 por ojo). ?vr=1080 / ?vr=900 / ?vr=720 / ?vr=540 para comparar.
    { const v = parseInt(new URLSearchParams(location.search).get('vr'), 10) || 720, h = Math.max(360, Math.min(1080, v)); this.vrPx = Math.round(h * 16 / 9) * h; }
    this.fixPR(); this.dbg = new URLSearchParams(location.search).get('debug');
    window.addEventListener('resize', () => { setTimeout(() => this.fixPR(), 80); setTimeout(() => this.fixPR(), 600); });
    this.limit60();
    if (this.dbg) { this.box = document.createElement('div'); this.box.style.cssText = 'position:fixed;left:6px;bottom:6px;z-index:99;background:#000a;color:#fff;font:12px monospace;padding:4px 6px;border-radius:6px'; document.body.appendChild(this.box);
      const gl = this.el.renderer.getContext(); this.gl2 = (typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext) ? 'WebGL2' : 'WebGL1'; }
  },
  // v30 · Límite de resolución: nunca más de 1920×1080 píxeles reales en total (el factor de pixelado 2× de pantallas densas ya no lo supera)
  fixPR() {
    const r = this.el.renderer; if (!r) return; r.getSize(this.sz); const area = Math.max(1, this.sz.x * this.sz.y);
    const budget = window.__stereo ? Math.min(this.vrPx, 1920 * 1080) : 1920 * 1080;   // v32: en visor el presupuesto de píxeles es menor
    const pr = Math.max(0.5, Math.min(this.basePR, Math.sqrt(budget / area)));
    if (Math.abs(pr - r.getPixelRatio()) > 0.01) r.setPixelRatio(pr);
  },
  // v30 · En pantallas de 120/144 Hz dibuja a 60 cuadros por segundo (menos calor y batería, mismo movimiento). ?fps=0 lo desactiva.
  limit60() {
    if (new URLSearchParams(location.search).get('fps') === '0') return;
    const sc = this.el, go = () => {
      const r = sc.renderer, loop = sc.render; if (!r || !loop || sc.is('vr-mode')) return; let last = 0, per = 99, th = 0, n = 0;
      r.setAnimationLoop((time, frame) => {
        if (frame) return loop(time, frame);
        const d = time - last;
        if (n < 40) { n++; if (d > 2 && d < per) per = d; if (n === 40) th = per < 13.5 ? 1000 / 60 - per * 0.5 : 0; }
        if (th && d < th) return; last = time; loop(time, frame);
      });
    };
    if (sc.renderStarted) go(); else sc.addEventListener('renderstart', go);
  },
  tick(time, dt) {
    if (time - this.pt > 700) { this.pt = time; this.fixPR(); }
    if (INSTLOD.length && time - (this.lt || 0) > 300) { this.lt = time; const C = lodCam(time);
      for (let i = 0; i < INSTLOD.length; i++) { const e = INSTLOD[i], d = Math.hypot(e.x - C.x, e.z - C.z) - e.r, far = e.lo.visible ? d > e.D - 5 : d > e.D + 5; if (far !== e.lo.visible) { e.lo.visible = far; e.hi.visible = !far; } } }
    if (!window.__dinoLoaded || dt > 500) return; this.acc += dt; this.n++;
    if (this.acc < 4000) return;
    const fps = 1000 * this.n / this.acc; this.acc = 0; this.n = 0;
    if (this.box) { const ri = this.el.renderer.info.render; this.box.textContent = `${this.gl2} · ${fps.toFixed(0)} fps · ${document.querySelectorAll('[dino]').length} dinos · ${ri.calls} llamadas · ${(ri.triangles / 1000).toFixed(0)}k tris · pr ${this.el.renderer.getPixelRatio().toFixed(2)}`; }
    if (QUAL === 'alta') return;   // v30: en calidad alta nunca se quitan dinosaurios ni resolución
    if (fps < 24) {
      const els = Array.from(document.querySelectorAll('[dino]')).filter(e => e.components.dino && e.components.dino.data.herd);
      if (els.length > this.minKeep) els.slice(-3).forEach(e => e.parentNode.removeChild(e));
      else if (this.el.renderer.getPixelRatio() > 1) this.el.renderer.setPixelRatio(1);
    }
  }
});
