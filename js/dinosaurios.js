/* Huellas VR · dinosaurios: carga, piel, animación y paseo */
/* ---------- Dinosaurio: carga, normaliza tamaño, anima y pasea ---------- */
const LODCAM = { t: -1, x: 0, z: 0, fx: 0, fz: -1, v: null, q: null };
function lodCam(time) {   // posición y dirección de la cámara, calculadas una sola vez por cuadro
  if (LODCAM.t === time) return LODCAM; LODCAM.t = time; const c = document.getElementById('cam'); if (!c) return LODCAM;
  if (!LODCAM.v) { LODCAM.v = new THREE.Vector3(); LODCAM.f = new THREE.Vector3(); }
  c.object3D.getWorldPosition(LODCAM.v); c.object3D.getWorldDirection(LODCAM.f); LODCAM.x = LODCAM.v.x; LODCAM.z = LODCAM.v.z;
  const l = Math.hypot(LODCAM.f.x, LODCAM.f.z) || 1; LODCAM.fx = -LODCAM.f.x / l; LODCAM.fz = -LODCAM.f.z / l;   // getWorldDirection apunta hacia +Z local; la cámara mira hacia -Z
  return LODCAM; }
const SUNDIR = (() => { const a = String((typeof WORLD !== 'undefined' && WORLD.sun && WORLD.sun.pos) || '-12 22 10').split(' ').map(Number), l = Math.hypot(a[0], a[2]) || 1; return { x: -a[0] / l, z: -a[2] / l, k: Math.min(1.2, l / Math.max(6, a[1])) }; })();
const HERD = { mode: 'graze', stamp: 0 };
if (WORLD.herd) { const seq = WORLD.herd.water ? ['graze', 'drink', 'rest'] : ['graze', 'rest'], dur = { graze: 28, drink: 40, rest: 22 }; let k = 0;
  const flip = () => { k = (k + 1) % seq.length; HERD.mode = seq[k]; HERD.stamp++; setTimeout(flip, dur[HERD.mode] * 1000 + Math.random() * 6000); }; setTimeout(flip, 10000); }
// velocidad natural de cada animación (m/s por metro de largo), medida en los pies de cada modelo
const GAIT = { atacamatitan: { walk: 0.10, run: 0.50 }, arackar: { walk: 0.16, run: 0.72 }, gonkoken: { walk: 0.08, run: 1.0 },
  stegouros: { walk: 0.22, run: 0.6, walkRev: true }, chilesaurus: { walk: 0.45, run: 2.2 } };
/* ---------- v34 · Utilidades de rendimiento ---------- */
// Clon de un modelo con esqueleto: comparte geometría, materiales y texturas (se procesa y se sube a la GPU una sola vez por especie).
function cloneSkinned(source) {
  const srcL = new Map(), cloL = new Map(), clone = source.clone();
  (function par(a, b) { srcL.set(b, a); cloL.set(a, b); for (let i = 0; i < a.children.length; i++) par(a.children[i], b.children[i]); })(source, clone);
  clone.traverse(n => { if (!n.isSkinnedMesh) return; const sm = srcL.get(n), sk = sm.skeleton;
    n.skeleton = sk.clone(); n.bindMatrix.copy(sm.bindMatrix); n.skeleton.bones = sk.bones.map(b => cloL.get(b)); n.bind(n.skeleton, n.bindMatrix); });
  return clone;
}
const MODELS = { _p: {},
  get(url) { return this._p[url] || (this._p[url] = new Promise((ok, no) => new THREE.GLTFLoader().load(url, ok, undefined, no))); },
  clone(url) { return this.get(url).then(g => { const m = cloneSkinned(g.scene); m.animations = g.animations; return m; }); } };
// Pirámide de visión de la cámara (una vez por cuadro) para no dibujar ni animar lo que está fuera de pantalla
const _S1 = new THREE.Vector3();   // v34 · vector de trabajo reutilizable (evita crear uno nuevo en cada cuadro)
const _VF = { t: -1, f: new THREE.Frustum(), m: new THREE.Matrix4() };
function viewFrustum(time) {
  if (_VF.t === time) return _VF.f; const sc = document.querySelector('a-scene'), cam = sc && sc.camera; if (!cam) return null;
  _VF.m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); _VF.f.setFromProjectionMatrix(_VF.m); _VF.t = time; return _VF.f;
}
// Precalentamiento: en la pantalla de carga se compilan todos los shaders, se suben todas las texturas y se dibuja un cuadro con TODO
// (también lo oculto: modelos livianos, fichas, lluvia…), para que después no haya tirones al mirar algo por primera vez.
const WARM = {
  async run(scene) {
    const r = scene.renderer, cam = scene.camera, root = scene.object3D; if (!r || !cam || new URLSearchParams(location.search).get('warm') === '0') return;
    const frame = () => new Promise(res => requestAnimationFrame(() => res()));
    try { r.compile(root, cam); } catch (e) { }
    await frame();
    const tx = new Set(), add = v => { if (v && v.isTexture && !v.isRenderTargetTexture && v.image && v.image.complete !== false && v.version > 0) tx.add(v); };
    root.traverse(o => { (Array.isArray(o.material) ? o.material : o.material ? [o.material] : []).forEach(m => { for (const k in m) add(m[k]); if (m.uniforms) for (const k in m.uniforms) add(m.uniforms[k] && m.uniforms[k].value); }); });
    add(root.background);
    const list = Array.from(tx); for (let i = 0; i < list.length; i += 3) { list.slice(i, i + 3).forEach(t => { try { r.initTexture(t); } catch (e) { } }); await frame(); }
    const saved = []; root.traverse(o => { if (o === root || o.isLight || o.isCamera) return; saved.push(o, o.visible, o.frustumCulled); o.visible = true; o.frustumCulled = false; });
    const sm = r.shadowMap, au = sm.autoUpdate, nu = sm.needsUpdate; sm.autoUpdate = false; sm.needsUpdate = false;   // este cuadro no toca las sombras guardadas
    try { r.render(root, cam); } catch (e) { }
    sm.autoUpdate = au; sm.needsUpdate = nu;
    for (let i = 0; i < saved.length; i += 3) { saved[i].visible = saved[i + 1]; saved[i].frustumCulled = saved[i + 2]; }
    await frame(); await frame();
  }
};
// Al salir de un mundo se libera explícitamente la GPU (en iPhone la pestaña vieja puede conservarla y quedarse sin memoria).
let _gpuFreed = false;
window.addEventListener('pagehide', () => { try { const sc = document.querySelector('a-scene'), r = sc && sc.renderer; if (r) { _gpuFreed = true; r.dispose(); r.forceContextLoss(); } } catch (e) { } });
window.addEventListener('pageshow', e => { if (e.persisted && _gpuFreed) location.reload(); });

/* ---------- v33 · Piel de dinosaurio: nitidez (anisotropía), micro-relieve de escamas y texturas 2K opcionales ----------
   - Anisotropía: la piel no se desenfoca al verla en ángulo (4x baja · 8x media · 16x alta).
   - Micro-relieve: una textura pequeña de escamas (generada aquí, sin archivos) repetida sobre el cuerpo; da relieve, brillo y color de detalle
     de cerca y se desvanece con la distancia (5–24 m), así no parpadea ni cuesta lejos. En calidad baja solo color/brillo (sin relieve).
   - Texturas 2K opcionales: si existe models/tex2k/<modelo>_c.jpg (color), _n.jpg (normal) o _mr.jpg (metal/rugosidad), se cargan en segundo plano
     y reemplazan a las de 1024 (en calidad baja no). Sin esos archivos todo sigue como antes.
   - Los materiales se comparten entre todos los dinosaurios de la misma especie (menos memoria y menos compilación).
   - ?skin=0 desactiva todo esto para comparar. */
const DINOSKIN = {
  _det: null, _mat: {},
  detail() {
    if (this._det) return this._det;
    const S = 256, N = 14; let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, pts = [];
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) pts.push([i + 0.15 + rnd() * 0.7, j + 0.15 + rnd() * 0.7]);
    const Hh = new Float32Array(S * S), sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const u = x / S * N, v = y / S * N, ci = Math.floor(u), cj = Math.floor(v); let f1 = 9, f2 = 9;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        const ni = ci + di, nj = cj + dj, wi = ((ni % N) + N) % N, wj = ((nj % N) + N) % N, q = pts[wj * N + wi], px = q[0] + (ni - wi), py = q[1] + (nj - wj), d = Math.hypot(px - u, py - v);
        if (d < f1) { f2 = f1; f1 = d; } else if (d < f2) f2 = d;
      }
      Hh[y * S + x] = Math.pow(sm(0, 0.9, f2 - f1), 0.85) + (rnd() - 0.5) * 0.05;   // escamas: centro alto, bordes hundidos
    }
    const out = new Uint8Array(S * S * 4), K = 3.2, at = (x, y) => Hh[((y + S) % S) * S + ((x + S) % S)];
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      let nx = -(at(x + 1, y) - at(x - 1, y)) * K, ny = -(at(x, y + 1) - at(x, y - 1)) * K; const l = Math.hypot(nx, ny); if (l > 0.85) { nx *= 0.85 / l; ny *= 0.85 / l; }
      const i = (y * S + x) * 4; out[i] = Math.round((nx * 0.5 + 0.5) * 255); out[i + 1] = Math.round((ny * 0.5 + 0.5) * 255); out[i + 2] = Math.round(Math.max(0, Math.min(1, Hh[y * S + x])) * 255); out[i + 3] = 255;
    }
    const t = new THREE.DataTexture(out, S, S, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
    return (this._det = t);
  },
  apply(root, src, len) {
    if (new URLSearchParams(location.search).get('skin') === '0') return;
    try {
      const sc = document.querySelector('a-scene'), rr = sc && sc.renderer, mx = rr && rr.capabilities ? rr.capabilities.getMaxAnisotropy() : 4;
      const A = Math.max(1, Math.min(mx, QUAL === 'baja' ? 4 : QUAL === 'media' ? 8 : 16)), rep = Math.max(9, Math.min(30, 16 * Math.sqrt((len || 4) / 4)));
      root.traverse(o => {
        if (!o.isMesh || Array.isArray(o.material) || !o.material || !o.material.isMeshStandardMaterial) return;
        const key = src + '|' + (o.material.name || ''); let m = this._mat[key];
        if (!m) { m = this._mat[key] = o.material; this.prep(m, A, rep); this.up2k(m, src, A); }
        o.material = m;
      });
    } catch (e) { }
  },
  prep(m, A, rep) {
    ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap'].forEach(k => { if (m[k]) m[k].anisotropy = A; });
    if (!m.map) return; const det = this.detail(), hi = QUAL !== 'baja';
    m.onBeforeCompile = sh => {
      sh.uniforms.tDet = { value: det }; sh.uniforms.uDetRep = { value: rep }; if (hi) sh.defines = Object.assign(sh.defines || {}, { DET_HI: '' });
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform sampler2D tDet;\nuniform float uDetRep;')
        .replace('#include <map_fragment>', `#include <map_fragment>
          vec2 dUv = vMapUv * uDetRep; vec3 dT = texture2D( tDet, dUv ).rgb;
          float dF = 1.0 - smoothstep( 5.0, 24.0, length( vViewPosition ) );
          float dHt = dT.b - 0.42;
          #ifdef DET_HI
            dHt += ( texture2D( tDet, dUv * 0.137 + vec2( 0.31, 0.57 ) ).b - 0.42 ) * 0.7;
          #endif
          diffuseColor.rgb *= 1.0 + dHt * 0.34 * dF;`)
        .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
          roughnessFactor = clamp( roughnessFactor + ( 0.42 - dT.b ) * 0.24 * dF, 0.2, 1.0 );`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
          #ifdef DET_HI
          {
            vec2 dn = ( dT.rg * 2.0 - 1.0 ) * ( 1.25 * dF );
            mat3 dTBN = getTangentFrame( - vViewPosition, normal, dUv ); dTBN[0] *= faceDirection; dTBN[1] *= faceDirection;
            normal = normalize( dTBN * vec3( dn, sqrt( max( 0.1, 1.0 - dot( dn, dn ) ) ) ) );
          }
          #endif`);
    };
    m.customProgramCacheKey = () => 'dskin' + (hi ? 'H' : 'L'); m.needsUpdate = true;
  },
  up2k(m, src, A) {
    if (QUAL === 'baja') return; const base = src.split('/').pop().replace(/\.glb.*$/, '');
    [['map', '_c', true], ['normalMap', '_n', false], ['roughnessMap', '_mr', false]].forEach(([slot, suf, srgb]) => {
      const old = m[slot]; if (!old) return;
      new THREE.TextureLoader().load('models/tex2k/' + base + suf + '.jpg?v=33', t => {
        t.flipY = false; t.wrapS = old.wrapS; t.wrapT = old.wrapT; t.anisotropy = A; t.channel = old.channel || 0;
        if (THREE.SRGBColorSpace) t.colorSpace = srgb ? THREE.SRGBColorSpace : (THREE.NoColorSpace || t.colorSpace);
        m[slot] = t; if (slot === 'roughnessMap') m.metalnessMap = t; m.needsUpdate = true; old.dispose();
      }, undefined, () => { });
    });
  }
};

AFRAME.registerComponent('dino', {
  schema: { id: { type: 'string' }, name: { type: 'string' }, text: { type: 'string' }, src: { type: 'string' }, length: { default: 4 }, roam: { default: 3 }, flip: { default: false }, herd: { default: false }, idx: { default: 0 }, young: { default: false } },
  init() {
    this.home = this.el.object3D.position.clone(); this.state = 'idle'; this.timer = 1 + Math.random() * 3; this.target = null; this.heading = Math.random() * 6.28; this.cur = null; this.ready = false;
    this.bodyEl = document.createElement('a-entity'); this.el.appendChild(this.bodyEl);
    this.bodyEl.addEventListener('model-loaded', () => this.onLoaded());
    const fail = () => { window.__dinoLoaded = (window.__dinoLoaded || 0) + 1; document.dispatchEvent(new CustomEvent('dino-loaded')); };
    // v34 · cada especie se descarga y procesa una sola vez; los demás son clones (comparten geometría, texturas y materiales)
    MODELS.clone(this.data.src + '?v=29').then(m => { if (!this.el.parentNode) return; this.bodyEl.setObject3D('mesh', m); this.bodyEl.emit('model-loaded', { format: 'gltf', model: m }); }).catch(fail);
  },
  onLoaded() {
    const d = this.data, model = this.bodyEl.getObject3D('mesh'); this.model = model;
    DINOSKIN.apply(model, d.src, d.length);
    model.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(model, true), size = box.getSize(new THREE.Vector3());
    const wp = new THREE.Vector3(); this.bodyEl.object3D.getWorldPosition(wp);
    const horiz = Math.max(size.x, size.z), s = d.length / horiz;
    // si el cuerpo es largo en X, se gira 90° para que el "frente" quede sobre Z
    this.base = (size.x > size.z ? Math.PI / 2 : 0) + (d.flip ? Math.PI : 0);
    const cx = (box.min.x + box.max.x) / 2 - wp.x, cz = (box.min.z + box.max.z) / 2 - wp.z;
    const inner = new THREE.Group(); // pivote para centrar y apoyar en el suelo
    model.parent.add(inner); inner.add(model); this.inner = inner; this.fitS = s;
    model.scale.multiplyScalar(s);
    model.position.set(-cx * s + model.position.x * 0, -(box.min.y - wp.y) * s, -cz * s);
    this.height = size.y * s; this.sizeX = size.x * s; this.sizeZ = size.z * s;
    this.mixer = new THREE.AnimationMixer(model); this.actions = {};
    (model.animations || []).forEach(clip => { this.actions[clip.name] = this.mixer.clipAction(clip); });
    if (d.id === 'gonkoken') this.buildCurves(model, size.y * s);
    this.anim(this.state === 'walk' ? 'Walk' : 'Idle');
    // cartel de nombre
    const tag = document.createElement('a-entity'); tag.setAttribute('panel', { title: d.name, width: Math.max(1.6, d.length * 0.2), aspect: 0.24 });
    tag.setAttribute('position', `0 ${(this.height + 0.9 + d.length * 0.08).toFixed(2)} 0`); tag.setAttribute('look-at', '#cam'); tag.setAttribute('scale', `${1} 1 1`);
    this.tag = tag; if (d.herd) tag.setAttribute('visible', false); this.el.appendChild(tag);
    // zona sensible (invisible) para mirar/tocar
    const hit = document.createElement('a-entity'); hit.className = 'interactive dino-hit';
    const rr = Math.max(this.sizeX, this.sizeZ) * 0.4;
    hit.setAttribute('geometry', `primitive: cylinder; radius: ${rr.toFixed(2)}; height: ${this.height.toFixed(2)}; segmentsRadial: 12; segmentsHeight: 1`);
    hit.setAttribute('material', 'opacity: 0; transparent: true; depthWrite: false');
    hit.setAttribute('position', `0 ${(this.height / 2).toFixed(2)} 0`);
    hit.addEventListener('click', ev => { const m = hit.getObject3D('mesh'); if (m && freshHit(ev, [m])) this.inspect(); });
    this.hit = hit; this.el.appendChild(hit);
    { // v30 · sombra fantasma: óvalo suave que gira con el cuerpo y se desplaza lejos del sol (cuesta casi nada, sin pasada de sombras)
      const gs = new THREE.Group(), sh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), FX.shadowMat()); sh.rotation.x = -Math.PI / 2; sh.position.y = 0.05;
      const L = Math.max(this.sizeX, this.sizeZ), Wd = Math.min(this.sizeX, this.sizeZ); sh.scale.set(Math.max(Wd * 1.5, L * 0.5), L * 1.18, 1); sh.renderOrder = 2; gs.add(sh); this.el.object3D.add(gs); this.gshadow = gs;
      this.gsOff = Math.min(this.height * 0.3, L * 0.22); gs.position.set(SUNDIR.x * this.gsOff * SUNDIR.k, 0, SUNDIR.z * this.gsOff * SUNDIR.k); }
    this.ready = true; window.__dinoLoaded = (window.__dinoLoaded || 0) + 1; document.dispatchEvent(new CustomEvent('dino-loaded'));
    this.loadLow(model, box, size);
  },
  // v30 · LOD de malla: el modelo completo (~38 mil triángulos) solo se dibuja de cerca; de lejos se usa su versión liviana (~7 mil) con la misma animación.
  loadLow(model, box, size) {
    const d = this.data; if (WORLD.hub || /\/lo_/.test(d.src) || new URLSearchParams(location.search).get('lod') === '0') return;
    MODELS.get(d.src.replace('models/', 'models/lo_') + '?v=29').then(gltf => {
      try {
        const lo = cloneSkinned(gltf.scene); DINOSKIN.apply(lo, d.src.replace('models/', 'models/lo_'), d.length); lo.updateMatrixWorld(true); const b2 = new THREE.Box3().setFromObject(lo, true), z2 = b2.getSize(new THREE.Vector3());
        if ((z2.x > z2.z) !== (size.x > size.z) || !gltf.animations.length) return;
        const s2 = d.length / Math.max(z2.x, z2.z); lo.scale.multiplyScalar(s2);
        lo.position.set(-(b2.min.x + b2.max.x) / 2 * s2, -b2.min.y * s2, -(b2.min.z + b2.max.z) / 2 * s2);
        lo.traverse(o => { if (o.isMesh) { o.frustumCulled = false; } }); lo.visible = false; this.inner.add(lo);
        const mx = new THREE.AnimationMixer(lo), ac = {}; gltf.animations.forEach(c => { ac[c.name] = mx.clipAction(c); });
        this.low = { model: lo, mixer: mx, actions: ac }; this.full = { model, mixer: this.mixer, actions: this.actions }; this.isLow = false;
      } catch (e) { this.low = null; }
    }).catch(() => { });
  },
  setLod(low) {
    if (!this.low || this.isLow === low) return; const from = low ? this.full : this.low, to = low ? this.low : this.full, cur = this.cur, name = cur && cur.getClip().name;
    to.mixer.stopAllAction(); let a = name && to.actions[name]; if (!a) a = to.actions['Idle'] || Object.values(to.actions)[0];
    if (cur && a) { a.reset(); a.time = cur.time; a.timeScale = cur.timeScale; a.setEffectiveWeight(1); a.play(); }
    from.model.visible = false; to.model.visible = true; this.mixer = to.mixer; this.actions = to.actions; this.cur = a || null; this.isLow = low; this.accDt = 0;
  },
  // Planta de pies: mide a qué altura queda el punto más bajo del cuerpo en cada instante del ciclo
  // y lo compensa, para que el pie apoyado siempre toque la tierra (el Gonkoken parecía volar).
  buildCurves(model, hgt) {
    try {
      const N = 14, mx = new THREE.AnimationMixer(model), box = new THREE.Box3(), wp = new THREE.Vector3(), el = this.el.object3D; this.curves = {};
      const base = () => { model.updateMatrixWorld(true); box.setFromObject(model, true); return box.min.y; };
      el.updateMatrixWorld(true); mx.setTime(0); const y0 = base();
      (model.animations || []).forEach(clip => { if (clip.name !== 'Walk' && clip.name !== 'Run') return;
        const a = mx.clipAction(clip); a.play(); const arr = [];
        for (let k = 0; k < N; k++) { mx.setTime(clip.duration * k / N); arr.push(Math.max(-hgt * 0.15, Math.min(hgt * 0.15, base() - y0))); }
        // la media es la altura de referencia: solo corregimos la variación del ciclo
        const mean = arr.reduce((p, c) => p + c, 0) / N; this.curves[clip.name] = arr.map(v => v - mean * 0.0); a.stop(); });
      mx.stopAllAction(); mx.uncacheRoot(model);
    } catch (e) { this.curves = null; }
  },
  anim(name, fade = 0.35) {
    const a = this.actions && (this.actions[name] || this.actions['Idle']); if (!a || a === this.cur) return;
    a.reset().fadeIn(fade).play(); if (this.cur) this.cur.fadeOut(fade); this.cur = a;
  },
  closeCard() {
    const info = document.getElementById('info'); if (info) info.setAttribute('visible', false); clearTimeout(window.__infoT);
    if (window.__cardDino === this) window.__cardDino = null;
    if (this.state === 'look') { this.state = 'idle'; this.timer = 1; this.anim('Idle'); }
  },
  inspect() {
    if (!this.ready) return; window.__cardDino = this; window.__cardT = performance.now(); this.state = 'look'; this.timer = 8; this.anim('Neck_Look');
    const info = document.getElementById('info'), cam = document.getElementById('cam').object3D;
    const cp = new THREE.Vector3(), dp = new THREE.Vector3(); cam.getWorldPosition(cp); this.el.object3D.getWorldPosition(dp);
    const dist = Math.hypot(dp.x - cp.x, dp.z - cp.z), w = 3.2, h = w * 0.8;
    const dir = new THREE.Vector3(cp.x - dp.x, 0, cp.z - dp.z).normalize(), off = Math.max(this.sizeX, this.sizeZ) * 0.35;
    info.removeAttribute('look-at');
    info.setAttribute('panel', { card: this.data.id, title: this.data.name, width: w, aspect: 0.8 });
    const cd = Math.min(3.0, Math.max(2.2, dist - off - 0.5)); info.object3D.position.set(cp.x - dir.x * cd, cp.y + 0.05, cp.z - dir.z * cd); info.className = 'interactive'; if (!info.__clk) { info.__clk = 1; info.addEventListener('click', () => { info.setAttribute('visible', false); if (window.__cardDino) window.__cardDino.closeCard(); }); }
    info.object3D.rotation.set(0, Math.atan2(cp.x - dp.x, cp.z - dp.z), 0); info.setAttribute('visible', true);
    { const im = info.getObject3D('mesh'); if (im && im.material) { im.material.depthTest = false; im.renderOrder = 999; im.material.needsUpdate = true; } }   // la ficha siempre se lee, aunque el dino se acerque
    clearTimeout(window.__infoT); window.__infoT = setTimeout(() => this.closeCard(), 9000);
    document.dispatchEvent(new CustomEvent('dino-inspect', { detail: this.data.id }));
  },
  tick(time, dt) {
    if (!this.ready) return; const t = dt / 1000, o = this.el.object3D;
    { // v30 · LOD según distancia a la cámara
      const C = lodCam(time), dx = o.position.x - C.x, dz = o.position.z - C.z, dd = Math.hypot(dx, dz), L = this.data.length, behind = (dx * C.fx + dz * C.fz) < -L * 0.7;
      const pad = L * 0.5; if (this.low && (this.lodN = ((this.lodN || 0) + 1) % 8) === 0) this.setLod(this.state === 'look' ? false : (this.isLow ? dd > 34 + pad : dd > 48 + pad));
      // animación: de cerca cada cuadro; lejos o detrás de ti, cada 2.º–4.º cuadro (se nota igual)
      // v34 · fuera de la pantalla: no se dibuja (con margen para que no aparezca de golpe al girar) y casi no se anima
      const fr = viewFrustum(time); let vis = true;
      if (fr && this.inner) { const sp = this._sp || (this._sp = new THREE.Sphere()); sp.center.set(o.position.x, o.position.y + this.height * 0.5, o.position.z); sp.radius = 0.5 * Math.hypot(this.sizeX, this.sizeZ, this.height) + 2.5; vis = fr.intersectsSphere(sp); if (this.inner.visible !== vis) this.inner.visible = vis; }
      const step = !vis ? 8 : (dd < 26 + pad && !behind) ? 1 : (dd < 70 + pad && !behind) ? 2 : 4;
      this.accDt = (this.accDt || 0) + t; this.skipN = (this.skipN === undefined ? (this.data.idx | 0) : this.skipN) + 1;
      if (step === 1 || this.skipN % step === 0) { this.mixer.update(this.accDt); this.accDt = 0; } }
    if (this.gshadow) this.gshadow.rotation.y = this.heading;
    { const lp = this.lp || (this.lp = o.position.clone()), mdx = o.position.x - lp.x, mdz = o.position.z - lp.z, md = Math.hypot(mdx, mdz); lp.copy(o.position);
      if (FX.ready && md > 0.002 && md < 2) { const L = this.data.length, gy = groundY(o.position.x, o.position.z), ang = Math.atan2(mdx, mdz);
        this.acc = (this.acc || 0) + md; this.dacc = (this.dacc || 0) + md;
        if (L >= 2.5 && this.acc > L * 0.45) { this.acc = 0; this.side = -(this.side || 1); FX.print(o.position.x - mdz / md * this.side * L * 0.09, gy, o.position.z + mdx / md * this.side * L * 0.09, ang, Math.max(0.35, L * 0.11)); }
        if (L >= 1.5 && this.dacc > Math.max(0.9, L * 0.4) && (this.running || Math.random() < 0.35)) { this.dacc = 0; FX.dust(o.position.x, gy, o.position.z, Math.max(0.5, L * 0.16)); } } }
    const body = this.bodyEl.object3D;
    if (this.state === 'look') {
      const cp = _S1; (this._camO || (this._camO = document.getElementById('cam').object3D)).getWorldPosition(cp);
      const tgt = Math.atan2(cp.x - o.position.x, cp.z - o.position.z); this.turnTo(tgt, t, 2.2);
      this.timer -= t; if (this.timer <= 0) { this.state = 'idle'; this.timer = 1.5; this.anim('Idle'); }
    } else if (this.state === 'drink') {
      { const Wt = WORLD.herd.water; this.turnTo(Wt.fdx !== undefined ? Math.atan2(Wt.fdx, Wt.fdz) : Math.atan2(Wt.x - o.position.x, Wt.z - o.position.z), t, 1.2); }
      this.timer -= t; if (this.timer <= 0) { this.state = 'idle'; this.timer = 1 + Math.random() * 2; this.anim('Idle'); }
    } else if (this.state === 'rest') {
      this.timer -= t; if (this.timer <= 0) { this.state = 'idle'; this.timer = 0.5 + Math.random() * 2; this.anim('Idle'); }
    } else if (this.state === 'idle') {
      this.timer -= t; if (this.timer <= 0) {
        const a = Math.random() * 6.283, r = Math.random() * this.data.roam; this.target = new THREE.Vector3(this.home.x + Math.cos(a) * r, 0, this.home.z + Math.sin(a) * r);
        this.goal = null; this.running = false;
        if (this.data.herd && WORLD.herd) {
          const H = WORLD.herd, W = H.water, n = H.count || 5, id = this.data.idx;
          if (HERD.mode !== 'drink' && (id % 3 === 0 || this.data.young || (id % 4 === 1 && HERD.mode === 'rest')) && Math.random() < 0.65) {
            const rp = document.getElementById('rig').object3D.position, b = Math.random() * 6.283, rd = 3.2 + this.data.length * 0.45 + Math.random() * 3;
            this.goal = 'visit'; this.target.set(rp.x + Math.cos(b) * rd, 0, rp.z + Math.sin(b) * rd); this.running = this.data.young && Math.random() < 0.4;
          } else if (HERD.mode === 'drink' && W && this.drankStamp !== HERD.stamp) {
            this.goal = 'drink';
            if (W.pond) { const th = (id - n / 2) * 0.17 + Math.atan2(-W.z + H.center.z, -W.x + H.center.x) + 0.3 * (Math.random() - 0.5); this.target.set(W.x + Math.cos(th) * (W.rx + 1.3), 0, W.z + Math.sin(th) * (W.rz + 1.3)); }
            else { const lat = ((id % 8) - 3.5) * (W.w / 8) + (Math.random() - 0.5) * 2, al = (Math.random() - 0.5) * 5; this.target.set(W.x - W.fdz * lat + W.fdx * al, 0, W.z + W.fdx * lat + W.fdz * al); }
            this.running = o.position.distanceTo(this.target) > 14 && (this.data.young || this.data.length < 8 || Math.random() < 0.4);
          } else if (HERD.mode === 'drink' || (HERD.mode === 'rest' && (id * 7 + HERD.stamp) % 3 !== 0)) {
            // descansa: se queda quieto (a veces mira alrededor)
            this.goal = 'rest'; this.target.set(o.position.x, 0, o.position.z);
          } else if (false) {
          } else { const b = Math.random() * 6.283, rr = Math.sqrt(Math.random()) * H.spread; this.target.set(H.center.x + Math.cos(b) * rr, 0, H.center.z + Math.sin(b) * rr); this.running = (this.data.young && Math.random() < 0.5) || (this.data.length < 8 && Math.random() < 0.2); }
        }
        if (this.goal === 'rest') { this.state = 'rest'; this.timer = 9 + Math.random() * 10; this.anim(Math.random() < 0.35 ? 'Neck_Look' : 'Idle'); return; }
        if (!terrainOK(this.target.x, this.target.z)) this.target.set(this.home.x, 0, this.home.z);
        this.state = 'walk'; this.anim(this.running ? 'Run' : 'Walk');
      }
    } else if (this.state === 'walk') {
      const dx = this.target.x - o.position.x, dz = this.target.z - o.position.z, dist = Math.hypot(dx, dz);
      if (dist < 0.25 || (this.goal === 'drink' && dist < 0.9)) {
        if (this.goal === 'drink') { this.state = 'drink'; this.timer = 7 + Math.random() * 7; this.drankStamp = HERD.stamp; this.anim('Neck_Look'); }
        else { this.state = 'idle'; this.timer = 3 + Math.random() * 5; this.anim('Idle'); }
        this.running = false;
      }
      else {
        this.turnTo(Math.atan2(dx, dz), t, 1.4);
        const G = GAIT[this.data.id] || { walk: 0.1, run: 0.3 }, nat = this.data.length * (this.running ? G.run : G.walk);
        const turn = this.angDiff < 0.6 ? 1 : 0.45, ts = turn * (this.running ? 1 : 1);   // la animación y el avance siempre a la misma velocidad
        const speed = nat * ts;
        { const rp = document.getElementById('rig').object3D.position, nx = o.position.x + Math.sin(this.heading) * speed * t, nz = o.position.z + Math.cos(this.heading) * speed * t, lim = this.data.length * 0.5 + 1.3;
          if (Math.hypot(nx - rp.x, nz - rp.z) < lim && Math.hypot(nx - rp.x, nz - rp.z) < Math.hypot(o.position.x - rp.x, o.position.z - rp.z)) { this.state = 'idle'; this.timer = 2 + Math.random() * 3; this.anim('Neck_Look'); this.running = false; return; } }
        o.position.x += Math.sin(this.heading) * speed * t; o.position.z += Math.cos(this.heading) * speed * t;
        if (this.cur) this.cur.timeScale = ts * (!this.running && G.walkRev ? -1 : 1);
      }
    }
    if (TERRAIN.ready) { const hx = Math.sin(this.heading), hz = Math.cos(this.heading), r = this.data.length * 0.3, X = o.position.x, Z = o.position.z;
      const gF = groundY(X + hx * r, Z + hz * r), gB = groundY(X - hx * r, Z - hz * r), gC = groundY(X, Z), gy = Math.min(gC, gF, gB);
      this.yS = this.yS === undefined ? gy : this.yS + (gy - this.yS) * Math.min(1, t * 9);   // suaviza el apoyo en el suelo
      let off = 0; const cv = this.cur && this.curves && this.curves[this.cur.getClip().name];
      if (cv && this.cur.getClip().duration > 0) { const du = this.cur.getClip().duration, ph = (((this.cur.time % du) + du) % du) / du * cv.length, i0 = Math.floor(ph) % cv.length, i1 = (i0 + 1) % cv.length, f = ph - Math.floor(ph); off = -(cv[i0] + (cv[i1] - cv[i0]) * f); }
      this.offS = (this.offS || 0) + (off - (this.offS || 0)) * Math.min(1, t * 14);
      o.position.y = this.yS + this.offS - (this.data.id === 'gonkoken' ? this.data.length * 0.012 : 0);
      // inclina el cuerpo siguiendo la pendiente (como si pisara de verdad)
      const sl = Math.max(-0.3, Math.min(0.3, Math.atan2(gF - gB, 2 * r))) * 0.8; this.pitch = (this.pitch || 0) + (sl - (this.pitch || 0)) * Math.min(1, t * 5);
      this.q1 = this.q1 || new THREE.Quaternion(); this.ax = this.ax || new THREE.Vector3(); this.ax.set(hz, 0, -hx); o.quaternion.setFromAxisAngle(this.ax, -this.pitch); }
    body.rotation.y = this.heading + this.base;
  },
  turnTo(target, t, rate) {
    let d = target - this.heading; while (d > Math.PI) d -= 6.283185; while (d < -Math.PI) d += 6.283185; this.angDiff = Math.abs(d);
    this.heading += Math.sign(d) * Math.min(Math.abs(d), rate * t);
  }
});
