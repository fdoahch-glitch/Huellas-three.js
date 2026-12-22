/* Huellas VR · terreno, cielo, agua, cerros, flora y carteles */
/* ---------- Terreno desde maqueta (mapa de alturas + color) ---------- */
const TERRAIN = { ready: false, waiters: [] };
function onTerrain(fn) { if (!WORLD.terrain || TERRAIN.ready) fn(); else TERRAIN.waiters.push(fn); }
function groundY(x, z) { return TERRAIN.ready ? TERRAIN.h(x, z) : 0; }
function terrainOK(x, z) { return !TERRAIN.ready || TERRAIN.ok(x, z); }
function walkOK(x, z) { return terrainOK(x, z) && (!WORLD.walk || Math.hypot(x, z) <= WORLD.walk); }
function loadTerrain() {
  const T = WORLD.terrain, [mnx, mxx, mnz, mxz, mny, mxy] = T.meta;
  const img = new Image();
  img.onload = () => {
    const N = img.width, cv = document.createElement('canvas'); cv.width = cv.height = N; const cx = cv.getContext('2d'); cx.drawImage(img, 0, 0);
    const px = cx.getImageData(0, 0, N, N).data, S = T.width / (mxx - mnx), dx = (mxx - mnx) * S / N, dz = (mxz - mnz) * S / N;
    const H = new Float32Array(N * N), V = new Uint8Array(N * N);
    for (let k = 0; k < N * N; k++) { H[k] = ((px[k * 4] * 256 + px[k * 4 + 1]) / 65535 * (mxy - mny) + mny) * S; V[k] = px[k * 4 + 2] > 127 ? 1 : 0; }
    // distancia (en celdas) hasta el borde de la zona válida, para no acercarse al vacío
    const D = new Float32Array(N * N).fill(99); const R = 14;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { if (!V[j * N + i]) { D[j * N + i] = 0; continue; } let best = R; for (let b = 1; b <= R && b < best; b++) for (let t = -b; t <= b; t++) { for (const [ii, jj] of [[i + t, j - b], [i + t, j + b], [i - b, j + t], [i + b, j + t]]) { if (ii < 0 || jj < 0 || ii >= N || jj >= N || !V[jj * N + ii]) { if (b < best) best = b; } } } D[j * N + i] = best; }
    const slope = (i, j) => { const a = H[j * N + Math.max(0, i - 1)], b = H[j * N + Math.min(N - 1, i + 1)], c = H[Math.max(0, j - 1) * N + i], d = H[Math.min(N - 1, j + 1) * N + i]; return Math.atan(Math.hypot((b - a) / (2 * dx), (d - c) / (2 * dz))) * 57.3; };
    // punto de partida: el claro más amplio y llano (no un hoyo ni una ladera)
    let bi = 0, bj = 0, bs = -1; const RR = 22;
    for (let j = RR; j < N - RR; j += 4) for (let i = RR; i < N - RR; i += 4) {
      if (D[j * N + i] < 12) continue; const h0 = H[j * N + i]; let c = 0, bad = false;
      for (let b2 = -RR; b2 <= RR && !bad; b2 += 3) for (let a2 = -RR; a2 <= RR; a2 += 3) { if (a2 * a2 + b2 * b2 > RR * RR) continue; const k = (j + b2) * N + i + a2; if (!V[k]) { bad = true; break; } if (Math.abs(H[k] - h0) < 0.9) c++; }
      if (!bad && c > bs) { bs = c; bi = i; bj = j; }
    }
    if (T.center) { bi = N >> 1; bj = N >> 1; }
    const shX = mnx * S + (bi + 0.5) * dx, shZ = mnz * S + (bj + 0.5) * dz, shY = H[bj * N + bi];
    const cell = (x, z) => [(x + shX - mnx * S) / dx - 0.5, (z + shZ - mnz * S) / dz - 0.5];
    TERRAIN.h = (x, z) => { const [fi, fj] = cell(x, z); const i = Math.max(0, Math.min(N - 2, Math.floor(fi))), j = Math.max(0, Math.min(N - 2, Math.floor(fj))), u = Math.max(0, Math.min(1, fi - i)), v = Math.max(0, Math.min(1, fj - j)); return (H[j * N + i] * (1 - u) * (1 - v) + H[j * N + i + 1] * u * (1 - v) + H[(j + 1) * N + i] * (1 - u) * v + H[(j + 1) * N + i + 1] * u * v) - shY; };
    TERRAIN.ok = (x, z) => { const [fi, fj] = cell(x, z), i = Math.round(fi), j = Math.round(fj); if (i < 1 || j < 1 || i >= N - 1 || j >= N - 1) return false; return D[j * N + i] >= 8 && slope(i, j) < 32; };
    // dónde puede vivir un dinosaurio: lo más llano cerca de lo pedido
    TERRAIN.flatNear = (x, z, rad, avoid) => { let best = null, bs = 1e9; for (let ox = -45; ox <= 45; ox += 3) for (let oz = -45; oz <= 45; oz += 3) { const X = x + ox, Z = z + oz; if (!TERRAIN.ok(X, Z) || Math.hypot(X, Z) < 12 + rad || (avoid || []).some(q => Math.hypot(X - q.x, Z - q.z) < 14 + rad + (q.r || 0))) continue; let mn = 1e9, mx = -1e9, okAll = true; for (let a = 0; a < 8; a++) { const xx = X + Math.cos(a * 0.785) * rad, zz = Z + Math.sin(a * 0.785) * rad; if (!TERRAIN.ok(xx, zz)) { okAll = false; break; } const h = TERRAIN.h(xx, zz); mn = Math.min(mn, h); mx = Math.max(mx, h); } if (!okAll) continue; const sc = (mx - mn) * 4 + Math.hypot(ox, oz) * 0.05; if (sc < bs) { bs = sc; best = { x: X, z: Z }; } } return best || { x, z }; };
    // malla
    const pos = [], uv = [], idx = [], id = new Int32Array(N * N).fill(-1);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (V[j * N + i]) { id[j * N + i] = pos.length / 3; pos.push(mnx * S + (i + 0.5) * dx - shX, H[j * N + i] - shY, mnz * S + (j + 0.5) * dz - shZ); uv.push((i + 0.5) / N, 1 - (j + 0.5) / N); }
    for (let j = 0; j < N - 1; j++) for (let i = 0; i < N - 1; i++) { const a = id[j * N + i], b = id[j * N + i + 1], c = id[(j + 1) * N + i], d = id[(j + 1) * N + i + 1]; if (a < 0 || b < 0 || c < 0 || d < 0) continue; idx.push(a, c, b, b, c, d); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const TL = new THREE.TextureLoader(), ld = u => new Promise(res => TL.load(u, t => { if (THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; res(t); }));
    const sideKeys = T.sides ? ['E', 'W', 'N', 'S'] : [], DT = T.detail;
    const ldr = u => ld(u).then(t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; });
    const detList = DT ? [ldr(DT.sand.d), ldr(DT.gravel.d), ldr(DT.crack.d), ldr(DT.sand.n || 'img/tx_dirt_n.jpg').then(t => { if (THREE.SRGBColorSpace) t.colorSpace = THREE.NoColorSpace; return t; })] : [];
    Promise.all([ld(T.color)].concat(sideKeys.map(k => ld(T.sides[k])), detList)).then(([tex, ...rest]) => {
      const sd = rest.slice(0, sideKeys.length), dt = rest.slice(sideKeys.length);
      // grano fino de arena repetido por todo el suelo
      const nc = document.createElement('canvas'); nc.width = nc.height = 256; const ng = nc.getContext('2d'), nr = mulberry32(5), id2 = ng.createImageData(256, 256);
      for (let k = 0; k < 256 * 256; k++) { const v = 128 + (nr() - 0.5) * 120; id2.data[k * 4] = id2.data[k * 4 + 1] = id2.data[k * 4 + 2] = v; id2.data[k * 4 + 3] = 255; }
      ng.putImageData(id2, 0, 0); for (let k = 0; k < 500; k++) { ng.fillStyle = `rgba(${nr() < .5 ? '255,255,255' : '0,0,0'},${0.05 + nr() * 0.08})`; ng.beginPath(); ng.arc(nr() * 256, nr() * 256, 1 + nr() * 4, 0, 6.28); ng.fill(); }
      const bump = new THREE.CanvasTexture(nc); bump.wrapS = bump.wrapT = THREE.RepeatWrapping; bump.repeat.set(110, 110); bump.anisotropy = 4;
      const mat = new THREE.MeshStandardMaterial({ map: tex, bumpMap: DT ? null : bump, bumpScale: 1.6, roughness: 1, metalness: 0, color: new THREE.Color(T.tint || '#ffffff').multiplyScalar(T.bright || 1) });
      if (DT) { const nt = dt[3]; nt.repeat.set(T.width / DT.sand.size, T.width / DT.sand.size); mat.normalMap = nt; mat.normalScale.set(T.photo ? 1.15 : 0.7, T.photo ? 1.15 : 0.7); }
      if (!sd.length && DT) { const dm = new THREE.DataTexture(new Uint8Array([0,0,0,255]), 1, 1); dm.needsUpdate = true; sd.push(dm, dm, dm, dm); }
      if (T.fade) mat.transparent = true;
      if (sd.length) {
        // las paredes toman su color de vistas laterales de la maqueta (si no, se estiran las rayas)
        const bmin = new THREE.Vector3(mnx * S - shX, mny * S - shY, mnz * S - shZ), bsize = new THREE.Vector3((mxx - mnx) * S, (mxy - mny) * S, (mxz - mnz) * S);
        mat.onBeforeCompile = sh => {
          sh.uniforms.sE = { value: sd[0] }; sh.uniforms.sW = { value: sd[1] }; sh.uniforms.sN = { value: sd[2] }; sh.uniforms.sS = { value: sd[3] };
          sh.uniforms.uBmin = { value: bmin }; sh.uniforms.uBsize = { value: bsize };
          if (DT) { sh.uniforms.uDs = { value: dt[0] }; sh.uniforms.uDg = { value: dt[1] }; sh.uniforms.uDc = { value: dt[2] };
            sh.uniforms.uMs = { value: new THREE.Vector3(...DT.sand.mean) }; sh.uniforms.uMg = { value: new THREE.Vector3(...DT.gravel.mean) }; sh.uniforms.uMc = { value: new THREE.Vector3(...DT.crack.mean) };
            sh.uniforms.uKs = { value: 1 / DT.sand.size }; sh.uniforms.uKg = { value: 1 / DT.gravel.size }; sh.uniforms.uKc = { value: 1 / DT.crack.size }; }
          sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWP = position; vWN = normal;');
          sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN; uniform sampler2D sE, sW, sN, sS; uniform vec3 uBmin, uBsize;' + (DT ? `
 uniform sampler2D uDs, uDg, uDc; uniform vec3 uMs, uMg, uMc; uniform float uKs, uKg, uKc;
 float hsh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
 float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hsh(i), hsh(i + vec2(1.0, 0.0)), f.x), mix(hsh(i + vec2(0.0, 1.0)), hsh(i + vec2(1.0, 1.0)), f.x), f.y); }
 vec3 ntx(sampler2D t, vec2 p){ float k = smoothstep(0.3, 0.7, vn(p * 0.05 + 4.2)); vec2 q = mat2(0.8, -0.6, 0.6, 0.8) * p * 0.41 + 17.3; return mix(texture2D(t, p).rgb, texture2D(t, q).rgb, k); }` : ''))
            .replace('#include <map_fragment>', `
              vec3 tn = normalize(vWN); vec3 tw = pow(abs(tn), vec3(5.0)); tw /= (tw.x + tw.y + tw.z);
              vec4 tTop = texture2D(map, vMapUv);
              float vy = (vWP.y - uBmin.y) / uBsize.y;
              vec4 tE = texture2D(sE, vec2((uBmin.z + uBsize.z - vWP.z) / uBsize.z, vy));
              vec4 tW = texture2D(sW, vec2((vWP.z - uBmin.z) / uBsize.z, vy));
              vec4 tS = texture2D(sS, vec2((vWP.x - uBmin.x) / uBsize.x, vy));
              vec4 tN = texture2D(sN, vec2((uBmin.x + uBsize.x - vWP.x) / uBsize.x, vy));
              vec4 tX = tn.x > 0.0 ? tE : tW; vec4 tZ = tn.z > 0.0 ? tS : tN;
              if (dot(tX.rgb, vec3(0.33)) < 0.04) tX = tTop;
              if (dot(tZ.rgb, vec3(0.33)) < 0.04) tZ = tTop;
              diffuseColor *= tTop * tw.y + tX * tw.x + tZ * tw.z;` + (DT ? `
              { vec2 dp = vWP.xz; float up = smoothstep(0.55, 0.92, tn.y), fd = 1.0 - smoothstep(${T.photo ? '35.0, 120.0' : '25.0, 85.0'}, length(vViewPosition));
                vec3 d1 = texture2D(uDs, dp * uKs).rgb / uMs, d2 = texture2D(uDg, dp * uKg).rgb / uMg, d3 = texture2D(uDc, dp * uKc).rgb / uMc;
                float wg = smoothstep(0.58, 0.78, vn(dp * 0.045)), wc = smoothstep(0.6, 0.8, vn(dp * 0.03 + 11.7)) * (1.0 - wg);
                vec3 dn = pow(clamp(d1 * (1.0 - wg - wc) + d2 * wg + d3 * wc, 0.2, 3.0), vec3(${T.soft ? '0.8' : '1.5'}));
                ${T.soft && !T.photo ? 'dn = vec3(dot(dn, vec3(0.3333)));' : ''}
                ${T.photo ? `{ vec3 b = diffuseColor.rgb; float sat = max(b.r, max(b.g, b.b)) - min(b.r, min(b.g, b.b)); float lb = dot(b, vec3(0.333));
                  float ws = (1.0 - smoothstep(0.035, 0.09, sat / max(lb, 0.02) * 0.25)) * 0.9;
                  float w2 = smoothstep(0.42, 0.62, vn(dp * 0.07) * 0.7 + vn(dp * 0.21 + 3.1) * 0.3);
                  vec3 c1 = ntx(uDs, dp * uKs), c2 = ntx(uDg, dp * uKg), c3 = ntx(uDc, dp * uKc);
                  vec3 ph = mix(mix(c1, c2, w2), c3, ws) * ${T.photoBright || '1.0'};
                  float lph = dot(ph, vec3(0.333)); ph = (ph - lph) * 1.0 + lph * (1.0 + (lph - 0.25) * 0.55);
                  { float nr = 1.0 - smoothstep(2.5, 16.0, length(vViewPosition)); vec3 mc = texture2D(uDg, dp * uKg * 6.3 + 5.1).rgb; vec3 mc2 = texture2D(uDs, dp * uKs * 9.7 + 2.3).rgb; float ml = (dot(mc, vec3(0.333)) / max(dot(uMg, vec3(0.333)), 0.02) + dot(mc2, vec3(0.333)) / max(dot(uMs, vec3(0.333)), 0.02)) * 0.5; ph *= mix(1.0, clamp(ml, 0.55, 1.55), 0.6 * nr); }
                  ph *= clamp(lb / ${T.photoLum || '0.12'}, 0.7, 1.3); ph = mix(vec3(dot(ph, vec3(0.333))), ph, ${(T.photoSat == null ? 1 : T.photoSat).toFixed(2)}) * vec3(${(T.photoTint || [1, 1, 1]).map(v => v.toFixed(2)).join(', ')});
                  diffuseColor.rgb = mix(b, ph, 0.92 * up * fd); }` : `diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * dn, ${T.soft ? '0.55' : '0.85'} * up * fd);`} }` : '') + (T.fade ? `
              diffuseColor.a *= 1.0 - smoothstep(${T.fade[0].toFixed(1)}, ${T.fade[1].toFixed(1)}, length(vViewPosition));` : ''));
        };
      }
      cloudShadow(mat); TERRAIN.sh = [shX, shZ]; TERRAIN.mesh = new THREE.Mesh(geo, mat); TERRAIN.ready = true;
      TERRAIN.waiters.splice(0).forEach(f => f()); document.dispatchEvent(new CustomEvent('terrain-ready'));
    });
  };
  img.src = T.height;
}
if (WORLD.terrain) loadTerrain();

/* ---------- Agua: datos compartidos (ríos, lagunas) ---------- */
let _water = null;
function waterData() {
  if (_water) return _water;
  const rivers = (WORLD.rivers || []).map(r => {
    const curve = new THREE.CatmullRomCurve3(r.pts.map(p => new THREE.Vector3(p[0], 0, p[1])), false, 'catmullrom', 0.5);
    const n = Math.max(24, Math.round(curve.getLength() / 2));
    return { curve, pts: curve.getSpacedPoints(n), w: r.w };
  });
  _water = { rivers, lagoons: WORLD.lagoons || [], bars: WORLD.bars || [] };
  return _water;
}
// distancia al borde del agua más cercano (negativa = dentro del agua)
function distToWater(x, z) {
  const W = waterData(); let best = 1e9;
  W.rivers.forEach(r => { for (let i = 0; i < r.pts.length; i++) { const p = r.pts[i], d = Math.hypot(x - p.x, z - p.z) - r.w * 0.6; if (d < best) best = d; } });
  W.lagoons.forEach(l => { const d = Math.hypot((x - l.x) / l.rx, (z - l.z) / l.rz); const dd = (d - 1) * Math.min(l.rx, l.rz); if (dd < best) best = dd; });
  return best;
}

/* ---------- Cielo con degradé (y nubes de atardecer) ---------- */
AFRAME.registerComponent('sky-gradient', {
  init() {
    const sunset = WORLD.sky === 'sunset', haze = WORLD.sky === 'haze', warm = WORLD.sky === 'warm', clear = WORLD.sky === 'clear', W = 1024, H = 512;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, H);
    const stops = clear
      ? [[0, '#1f5fd0'], [0.22, '#3b86e6'], [0.38, '#7fb4f0'], [0.46, '#cfe2f5'], [0.495, '#f6d8a0'], [0.53, '#f2c27c'], [0.6, '#b8693a'], [1, '#7a3f26']]
      : warm
      ? [[0, '#3f6fc8'], [0.22, '#6f9be0'], [0.36, '#b3b7e2'], [0.45, '#f4b585'], [0.495, '#f9c27a'], [0.53, '#f2b878'], [0.6, '#b8844f'], [1, '#7d5a3c']]
      : haze
      ? [[0, '#b7bfca'], [0.25, '#d2d5d6'], [0.4, '#e8e3d1'], [0.495, '#f3e5c0'], [0.53, '#efe0bd'], [0.6, '#b4a58c'], [1, '#7d7466']]
      : sunset
      ? [[0, '#7b78b4'], [0.22, '#a59ac6'], [0.36, '#cfa7bb'], [0.45, '#f0b39d'], [0.495, '#f8c99a'], [0.53, '#f4cfa6'], [0.6, '#b8957f'], [1, '#7d6a63']]
      : [[0, '#3f86c9'], [0.38, '#8fc3e8'], [0.5, '#e6efe6'], [0.56, '#f1dcb0'], [1, '#8aa07a']];
    stops.forEach(s => gr.addColorStop(s[0], s[1]));
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    if (clear) {
      const rnd = mulberry32(57);
      for (const gx of [W * 0.12, W * 1.12]) { const sg = g.createRadialGradient(gx, H * 0.47, 3, gx, H * 0.47, 230); sg.addColorStop(0, 'rgba(255,252,230,1)'); sg.addColorStop(0.12, 'rgba(255,240,190,.8)'); sg.addColorStop(0.4, 'rgba(255,225,160,.3)'); sg.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = sg; g.fillRect(0, 0, W, H); }
      for (let i = 0; i < 34; i++) {
        const cx = rnd() * W, cy = 28 + rnd() * 170, w = 60 + rnd() * 120, parts = [];
        for (let k = 0; k < 4; k++) parts.push({ dx: (rnd() - .5) * w * 1.4, dy: (rnd() - .5) * 8, rx: w * (0.3 + rnd() * 0.5), ry: 2.5 + rnd() * 4, c: `rgba(255,255,255,${0.55 + rnd() * 0.3})` });
        for (const ox of [-W, 0, W]) parts.forEach(q => { g.fillStyle = q.c; g.shadowColor = 'rgba(255,255,255,.8)'; g.shadowBlur = 6; g.beginPath(); g.ellipse(cx + ox + q.dx, cy + q.dy, q.rx, q.ry, 0.04, 0, 7); g.fill(); });
      }
      g.shadowBlur = 0;
    }
    if (warm) {
      const rnd = mulberry32(41);
      for (const gx of [W * 0.1, W * 1.1]) { const sg = g.createRadialGradient(gx, H * 0.48, 4, gx, H * 0.48, 210); sg.addColorStop(0, 'rgba(255,236,170,.95)'); sg.addColorStop(0.3, 'rgba(255,200,120,.55)'); sg.addColorStop(1, 'rgba(255,190,120,0)'); g.fillStyle = sg; g.fillRect(0, 0, W, H); }
      for (let i = 0; i < 24; i++) {
        const cx = rnd() * W, cy = 35 + rnd() * 165, w = 40 + rnd() * 90, parts = [];
        for (let k = 0; k < 6; k++) parts.push({ dx: (rnd() - .5) * w * 1.6, dy: (rnd() - .6) * 14, rx: w * (0.25 + rnd() * 0.3), ry: 8 + rnd() * 12, c: rnd() < 0.6 ? 'rgba(255,214,172,.9)' : 'rgba(255,236,216,.85)' });
        for (const ox of [-W, 0, W]) parts.forEach(q => { g.fillStyle = q.c; g.shadowColor = 'rgba(255,190,140,.8)'; g.shadowBlur = 5; g.beginPath(); g.ellipse(cx + ox + q.dx, cy + q.dy, q.rx, q.ry, 0, 0, 7); g.fill(); });
      }
      g.shadowBlur = 0;
    }
    if (haze) {
      const rnd = mulberry32(33);
      const sg = g.createRadialGradient(W * 0.6, H * 0.47, 6, W * 0.6, H * 0.47, 230); sg.addColorStop(0, 'rgba(255,243,196,.85)'); sg.addColorStop(1, 'rgba(255,240,190,0)');
      g.fillStyle = sg; g.fillRect(0, 0, W, H);
      for (let i = 0; i < 26; i++) {
        const cx = rnd() * W, cy = 40 + rnd() * 170, w = 90 + rnd() * 200, h = 5 + rnd() * 11, parts = [];
        for (let k = 0; k < 5; k++) parts.push({ dx: (rnd() - .5) * w, dy: (rnd() - .5) * h, rx: w * (0.3 + rnd() * 0.4), ry: h * (0.5 + rnd() * 0.6), c: `rgba(${244 + rnd() * 11 | 0},${240 + rnd() * 14 | 0},${228 + rnd() * 20 | 0},${0.3 + rnd() * 0.2})` });
        for (const ox of [-W, 0, W]) parts.forEach(q => { g.fillStyle = q.c; g.shadowColor = q.c; g.shadowBlur = 14; g.beginPath(); g.ellipse(cx + ox + q.dx, cy + q.dy, q.rx, q.ry, 0, 0, 7); g.fill(); });
      }
      g.shadowBlur = 0;
    }
    if (sunset) {
      const rnd = mulberry32(21);
      const sg = g.createRadialGradient(W * 0.62, H * 0.49, 6, W * 0.62, H * 0.49, 190); sg.addColorStop(0, 'rgba(255,214,150,.9)'); sg.addColorStop(1, 'rgba(255,190,140,0)');
      g.fillStyle = sg; g.fillRect(0, 0, W, H);
      for (let i = 0; i < 30; i++) {
        const cx = rnd() * W, cy = 40 + rnd() * 175, w = 60 + rnd() * 170, h = 10 + rnd() * 20, pink = rnd() < 0.6, parts = [];
        for (let k = 0; k < 6; k++) parts.push({ dx: (rnd() - .5) * w * 0.9, dy: (rnd() - .5) * h, rx: w * (0.3 + rnd() * 0.4), ry: h * (0.5 + rnd() * 0.6), c: pink ? `rgba(${222 + rnd() * 20 | 0},${150 + rnd() * 30 | 0},${160 + rnd() * 25 | 0},.38)` : `rgba(255,${222 + rnd() * 20 | 0},${210 + rnd() * 20 | 0},.3)` });
        for (const ox of [-W, 0, W]) parts.forEach(q => { g.fillStyle = q.c; g.shadowColor = q.c; g.shadowBlur = 16; g.beginPath(); g.ellipse(cx + ox + q.dx, cy + q.dy, q.rx, q.ry, 0, 0, 7); g.fill(); });
      }
      g.shadowBlur = 0;
    }
    let tex = new THREE.CanvasTexture(c); if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    if (WORLD.panorama) {
      new THREE.TextureLoader().load(WORLD.panorama, t => { if (THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.offset.y = WORLD.panoShift || 0; tex = t; apply(); });
      this.el.setAttribute('rotation', `0 ${WORLD.panoRot || 0} 0`);
    }
    this.el.setAttribute('material', { shader: 'flat', fog: false });
    this.uT = { value: 0 };
    const apply = () => { const m = this.el.getObject3D('mesh'); if (m) { m.material.map = tex; m.material.needsUpdate = true;
      if (WORLD.panorama && !WORLD.sky3d && !m.material.userData.sh) { m.material.userData.sh = 1; m.material.onBeforeCompile = sh => {
        sh.uniforms.uT = this.uT;
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace('#include <map_fragment>', `
          vec4 c0 = texture2D(map, vMapUv);
          float wm = smoothstep(0.0, 0.07, c0.b - c0.r * 1.05) * step(vMapUv.y, 0.5);
          vec2 uvd = vMapUv + vec2(sin(vMapUv.y * 900.0 + uT * 1.6) * 0.0007 + sin(vMapUv.x * 640.0 + uT) * 0.0003, cos(vMapUv.x * 520.0 + uT * 1.3) * 0.0005) * wm;
          vec4 c1 = texture2D(map, uvd);
          c1.rgb += wm * 0.22 * pow(max(0.0, sin(vMapUv.x * 1700.0 + uT * 2.6) * sin(vMapUv.y * 1500.0 - uT * 1.9)), 14.0);
          diffuseColor *= c1;`); }; m.material.needsUpdate = true; } } };
    apply(); this.el.addEventListener('object3dset', apply);
    this.el.setAttribute('radius', WORLD.sky3d ? 330 : 280);
  },
  tick(t) { this.uT.value = t / 1000; }
});

/* ---------- Suelo ---------- */
AFRAME.registerComponent('ground-terrain', {
  init() {
    if (WORLD.terrain) { onTerrain(() => this.el.setObject3D('mesh', TERRAIN.mesh)); return; }
    const G = WORLD.ground || {}, rnd = mulberry32(3);
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    let mesh;
    if (G.vc) {
      // textura neutra + color por vértice (verde de pantano con parches de barro)
      g.fillStyle = '#efefef'; g.fillRect(0, 0, 256, 256);
      if (G.plain) {
        for (let i = 0; i < 1800; i++) { const l = rnd() < 0.5; g.fillStyle = l ? `rgba(255,255,255,${0.05 + rnd() * 0.07})` : `rgba(60,40,20,${0.05 + rnd() * 0.07})`; g.beginPath(); g.arc(rnd() * 256, rnd() * 256, 1 + rnd() * 3, 0, 7); g.fill(); }
      } else if (G.gray) {
        for (let i = 0; i < 900; i++) { const v = 90 + rnd() * 110 | 0; g.fillStyle = `rgba(${v},${v - 2},${v - 8},.28)`; g.beginPath(); g.arc(rnd() * 256, rnd() * 256, 1 + rnd() * 3.5, 0, 7); g.fill(); }
        for (let i = 0; i < 420; i++) { const v = 70 + rnd() * 120 | 0, x = rnd() * 256, y = rnd() * 256; g.fillStyle = `rgba(${v},${v - 2},${v - 6},.7)`; g.beginPath(); g.ellipse(x, y, 1.4 + rnd() * 2.6, 1 + rnd() * 1.8, rnd() * 3, 0, 7); g.fill(); g.strokeStyle = 'rgba(40,38,34,.25)'; g.lineWidth = 0.6; g.stroke(); }
      } else {
      for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(${60 + rnd() * 80 | 0},${80 + rnd() * 60 | 0},${40 + rnd() * 50 | 0},.16)`; g.beginPath(); g.arc(rnd() * 256, rnd() * 256, 2 + rnd() * 5, 0, 7); g.fill(); }
      for (let i = 0; i < 1100; i++) { g.strokeStyle = `rgba(${30 + rnd() * 50 | 0},${70 + rnd() * 70 | 0},30,.35)`; g.lineWidth = 1; const x = rnd() * 256, y = rnd() * 256; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - .5) * 6, y - 4 - rnd() * 7); g.stroke(); }
      }
      const tex = new THREE.CanvasTexture(c); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(90, 90); tex.anisotropy = 4; if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
      const S = 440, N = 220, geo = new THREE.PlaneGeometry(S, S, N, N); geo.rotateX(-Math.PI / 2);
      const pos = geo.attributes.position, cols = new Float32Array(pos.count * 3), GC = G.colors || {}, A = new THREE.Color(GC.A || '#93c95b'), B = new THREE.Color(GC.B || '#68a845'), Y = new THREE.Color(GC.Y || '#b9cc6a'), M = new THREE.Color(GC.M || '#9a8a5c'), t = new THREE.Color();
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), z = pos.getZ(i);
        const n = 0.5 + 0.5 * (Math.sin(x * 0.043 + 1.3) * Math.cos(z * 0.051) + Math.sin((x + z) * 0.09) * 0.6 + Math.sin(x * 0.17 - z * 0.13) * 0.3) / 1.9;
        t.copy(A).lerp(B, n); const y2 = 0.5 + 0.5 * Math.sin(x * 0.07 - z * 0.05 + 2); t.lerp(Y, Math.max(0, y2 - 0.55) * 1.4);
        const dw = distToWater(x, z); const mr = G.mudRange || 5; if (dw < mr) t.lerp(M, Math.max(0, 1 - Math.max(dw, 0) / mr) * (G.mudStrength || 0.4));
        const j = 0.93 + 0.14 * rnd(); cols[i * 3] = t.r * j; cols[i * 3 + 1] = t.g * j; cols[i * 3 + 2] = t.b * j;
      }
      geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
      mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: tex, vertexColors: true }));
    } else {
      g.fillStyle = '#76a05c'; g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 1400; i++) { g.fillStyle = `hsla(${88 + rnd() * 22},${30 + rnd() * 15}%,${36 + rnd() * 16}%,.35)`; g.beginPath(); g.arc(rnd() * 256, rnd() * 256, 2 + rnd() * 5, 0, 7); g.fill(); }
      for (let i = 0; i < 900; i++) { g.strokeStyle = `hsla(${80 + rnd() * 30},40%,${30 + rnd() * 25}%,.45)`; g.lineWidth = 1; const x = rnd() * 256, y = rnd() * 256; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - .5) * 5, y - 3 - rnd() * 5); g.stroke(); }
      for (let i = 0; i < 90; i++) { g.fillStyle = `hsla(35,25%,${40 + rnd() * 20}%,.35)`; g.beginPath(); g.arc(rnd() * 256, rnd() * 256, 1 + rnd() * 2.5, 0, 7); g.fill(); }
      const tex = new THREE.CanvasTexture(c); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(70, 70); tex.anisotropy = 4; if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
      const geo = new THREE.CircleGeometry(160, 48); geo.rotateX(-Math.PI / 2);
      mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: tex, color: 0xffffff }));
    }
    cloudShadow(mesh.material);
    this.el.setObject3D('mesh', mesh);
    if (WORLD.dirtZones) {
      const dirt = new THREE.MeshLambertMaterial({ color: 0xb59b6b });
      DINOS.forEach(d => { const p = dinoHome(d), r = d.roam + d.length * 0.35, gg = new THREE.CircleGeometry(r, 28); gg.rotateX(-Math.PI / 2); const m = new THREE.Mesh(gg, dirt); m.position.set(p.x, 0.02, p.z); this.el.object3D.add(m); });
    }
  }
});

/* ---------- Ríos, lagunas y bancos de arena ---------- */
AFRAME.registerComponent('water', {
  init() { onTerrain(() => this.build()); },
  build() {
    if (!WORLD.rivers && !WORLD.lagoons) return;
    const W = waterData(), rnd = mulberry32(9), group = new THREE.Group();
    // textura del agua (se desliza suavemente)
    const SCW = WORLD.forest ? 4 : 1, c = document.createElement('canvas'); c.width = 256 * SCW; c.height = 64 * SCW; const g = c.getContext('2d');
    const P = Object.assign({ edge: '#c9d2d4', mid: '#a4b6c1', center: '#8fa7b8', sA: 'rgba(244,205,208,.55)', sB: 'rgba(255,255,255,.35)' }, WORLD.waterPal || {});
    const gr = g.createLinearGradient(0, 0, 0, 64 * SCW); gr.addColorStop(0, P.edge); gr.addColorStop(0.22, P.mid); gr.addColorStop(0.5, P.center); gr.addColorStop(0.78, P.mid); gr.addColorStop(1, P.edge);
    g.fillStyle = gr; g.fillRect(0, 0, 256 * SCW, 64 * SCW);
    for (let i = 0; i < 70 * SCW * SCW; i++) {
      const x = rnd() * 256 * SCW, y = (4 + rnd() * 56) * SCW, l = (14 + rnd() * 60) * SCW; g.strokeStyle = rnd() < 0.55 ? P.sA : P.sB; g.lineWidth = (1 + rnd() * 1.6) * (SCW > 1 ? 1.4 : 1);
      for (const ox of [-256 * SCW, 0, 256 * SCW]) { g.beginPath(); g.moveTo(x + ox, y); g.lineTo(x + ox + l, y + (rnd() - .5) * 2 * SCW); g.stroke(); }
    }
    const tex = new THREE.CanvasTexture(c); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.anisotropy = 8; if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace; this.tex = tex;
    const wmat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.94, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: WORLD.forest ? 0 : -2, polygonOffsetUnits: WORLD.forest ? -1 : -2 });
    const bmat = new THREE.MeshLambertMaterial({ color: WORLD.bankColor || '#b9a67f', side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
    const smat = new THREE.MeshLambertMaterial({ color: WORLD.barColor || '#cdbb94', side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
    const ribbon = (pts, width, y, mat, seed, uScale) => {
      const n = pts.length, pos = [], uv = [], idx = []; let dist = 0;
      for (let i = 0; i < n; i++) {
        const p = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)]; if (i) dist += p.distanceTo(pts[i - 1]);
        let tx = b.x - a.x, tz = b.z - a.z; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
        const taper = Math.min(1, i / 3, (n - 1 - i) / 3) * 0 + 1, w = width * (1 + 0.16 * Math.sin(i * 0.45 + seed)) * taper * 0.5;
        pos.push(p.x - tz * w, y, p.z + tx * w, p.x + tz * w, y, p.z - tx * w); uv.push(dist / uScale, 0, dist / uScale, 1);
        if (i < n - 1) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
      }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
      return new THREE.Mesh(geo, mat);
    };
    if (WORLD.terrain) W.lagoons.forEach(l => { if (l.y != null) { l.y0 = l.y; return; } let m = -9; for (let k = 0; k < 16; k++) m = Math.max(m, groundY(l.x + Math.cos(k / 16 * 6.283) * l.rx * 1.2, l.z + Math.sin(k / 16 * 6.283) * l.rz * 1.2)); l.y0 = m + 0.03; });
    const WWm = WORLD.waterW || 1; W.rivers.forEach((r, i) => { if (!WORLD.noBank) group.add(ribbon(r.pts, r.w + 3, 0.03, bmat, i * 1.7, 8)); group.add(ribbon(r.pts, r.w * WWm, 0.045, wmat, i * 1.7, WORLD.forest ? 14 : 8)); });
    W.lagoons.forEach(l => {
      for (const [k, mat, y] of (WORLD.noBank ? [[1, wmat, 0.045]] : [[1.18, bmat, 0.03], [1, wmat, 0.045]])) {
        const gg = new THREE.CircleGeometry(1, 40); gg.rotateX(-Math.PI / 2); const m = new THREE.Mesh(gg, mat);
        m.scale.set(l.rx * k, 1, l.rz * k); m.rotation.y = l.rot || 0; m.position.set(l.x, l.y0 !== undefined ? l.y0 + (k === 1 ? 0.015 : 0) : y, l.z); if (WORLD.noBank) { m.geometry = new THREE.CircleGeometry(1, 64); m.geometry.rotateX(-Math.PI / 2); const uv = m.geometry.attributes.uv; for (let q = 0; q < uv.count; q++) uv.setXY(q, uv.getX(q) * l.rx / 14, uv.getY(q) * l.rz / 14); } group.add(m);
      }
    });
    W.bars.forEach(b => { const gg = new THREE.CircleGeometry(1, 28); gg.rotateX(-Math.PI / 2); const m = new THREE.Mesh(gg, smat); m.scale.set(b.rx, 1, b.rz); m.rotation.y = b.rot || 0; m.position.set(b.x, 0.07, b.z); group.add(m); });
    // capa de brillo suave que se mueve en sentido contrario
    const c2 = document.createElement('canvas'); c2.width = 128 * SCW; c2.height = 64 * SCW; const g2 = c2.getContext('2d'), r2 = mulberry32(5);
    for (let i = 0; i < 46 * SCW * SCW; i++) { const x = r2() * 128 * SCW, y = (3 + r2() * 58) * SCW, l = (8 + r2() * 30) * SCW; g2.strokeStyle = `rgba(255,255,255,${0.35 + r2() * 0.4})`; g2.lineWidth = (1 + r2() * 1.5) * (SCW > 1 ? 1.2 : 1); for (const ox of [-128 * SCW, 0, 128 * SCW]) { g2.beginPath(); g2.moveTo(x + ox, y); g2.lineTo(x + ox + l, y + (r2() - .5) * 1.5 * SCW); g2.stroke(); } }
    const tex2 = new THREE.CanvasTexture(c2); tex2.wrapS = tex2.wrapT = THREE.RepeatWrapping; this.tex2 = tex2;
    const mat2 = new THREE.MeshBasicMaterial({ map: tex2, transparent: true, opacity: WORLD.forest ? 0.22 : 0.5, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: WORLD.forest ? 0 : -4, polygonOffsetUnits: WORLD.forest ? -2 : -4 });
    W.rivers.forEach((r, i) => group.add(ribbon(r.pts, r.w * 0.96 * (WORLD.waterW || 1), 0.05, mat2, i * 2.3 + 1, 5)));
    W.lagoons.forEach(l => { const gg = new THREE.CircleGeometry(1, 40); gg.rotateX(-Math.PI / 2); const m = new THREE.Mesh(gg, mat2); m.scale.set(l.rx * 0.97, 1, l.rz * 0.97); m.rotation.y = l.rot || 0; m.position.set(l.x, l.y0 !== undefined ? l.y0 + 0.025 : 0.05, l.z); group.add(m); });
    this.el.setObject3D('water', group);
  },
  tick(t, dt) { if (this.tex) this.tex.offset.x -= dt * 0.00003; if (this.tex2) { this.tex2.offset.x += dt * 0.00006; this.tex2.offset.y = Math.sin(t * 0.0004) * 0.06; } }
});

/* ---------- Cerros lejanos ---------- */
AFRAME.registerComponent('hills', {
  init() {
    if (!WORLD.hills) return; const group = new THREE.Group();
    WORLD.hills.forEach(h => {
      const N = 180, pos = [], col = [], idx = [], base = new THREE.Color(h.color), crest = base.clone().lerp(new THREE.Color(h.crest || '#f0b9a8'), 0.28), low = base.clone().lerp(new THREE.Color('#4f6a45'), 0.55);
      for (let i = 0; i <= N; i++) {
        const th = i / N * Math.PI * 2, f = 0.5 + 0.5 * (0.55 * Math.sin(th * 3 + h.seed) + 0.3 * Math.sin(th * 7 + h.seed * 2.1) + 0.15 * Math.sin(th * 17 + h.seed * 3.7)), ht = h.min + (h.max - h.min) * f;
        const cs = Math.cos(th), sn = Math.sin(th);
        pos.push(cs * (h.r - 38), -1, sn * (h.r - 38), cs * h.r, ht, sn * h.r, cs * (h.r + 30), -3, sn * (h.r + 30));
        [low, crest, low].forEach(cc => col.push(cc.r, cc.g, cc.b));
        if (i < N) { const k = i * 3; idx.push(k, k + 1, k + 3, k + 1, k + 4, k + 3, k + 1, k + 2, k + 4, k + 2, k + 5, k + 4); }
      }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx);
      group.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: true })));
    });
    this.el.setObject3D('hills', group);
  }
});

/* ---------- Volcán lejano con humo ---------- */
AFRAME.registerComponent('volcano', {
  init() {
    const V = WORLD.volcano; if (!V) return; const group = new THREE.Group();
    const geo = new THREE.ConeGeometry(V.r, V.h, 28, 3, true), pos = geo.attributes.position, cols = [], base = new THREE.Color(V.color), top = new THREE.Color(V.top), low = base.clone().lerp(new THREE.Color('#5f6f48'), 0.6), t = new THREE.Color();
    for (let i = 0; i < pos.count; i++) { const y = pos.getY(i), k = (y + V.h / 2) / V.h; if (k < 0.28) t.copy(low).lerp(base, k / 0.28); else t.copy(base).lerp(top, (k - 0.28) / 0.72); cols.push(t.r, t.g, t.b); if (k > 0.97) pos.setXYZ(i, pos.getX(i) * 1.0, y - 1.2, pos.getZ(i)); }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    const cone = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, fog: true, side: THREE.DoubleSide })); cone.position.set(V.x, V.h / 2 - 2, V.z); group.add(cone);
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 4, 64, 64, 62);
    gr.addColorStop(0, 'rgba(236,228,214,.95)'); gr.addColorStop(0.55, 'rgba(226,218,204,.55)'); gr.addColorStop(1, 'rgba(220,212,198,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c); if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    this.puffs = []; for (let i = 0; i < 16; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: true })); sp.userData.ph = i / 16; group.add(sp); this.puffs.push(sp); }
    this.V = V; this.el.setObject3D('volcano', group);
  },
  tick(time) {
    if (!this.puffs) return; const V = this.V;
    this.puffs.forEach(sp => { const k = (time * 0.00003 + sp.userData.ph) % 1; sp.position.set(V.x + k * 34 + Math.sin(k * 6 + sp.userData.ph * 9) * 3, V.h - 3 + k * 52, V.z); const sc = 8 + k * 30; sp.scale.set(sc, sc, 1); sp.material.opacity = 0.7 * Math.min(1, k * 8) * (1 - k); });
  }
});

/* ---------- Flora: araucarias, coníferas, palmas, helechos, arbustos, pasto y rocas (instanciados = rápido) ---------- */
// Modelos GLB reales (rocas, helechos, troncos) repetidos con instancias: pocas descargas, muchos objetos
AFRAME.registerComponent('env-assets', {
  init() {
    const list = WORLD.assets; if (!list || !list.length) return;
    const rnd = mulberry32(77 + [...(WORLD.forest || 'x')].reduce((h, c) => h * 31 + c.charCodeAt(0), 7) % 9973), hasWater = !!(WORLD.rivers || WORLD.lagoons);
    const homes = DINOS.map(d => ({ p: dinoHome(d), r: d.roam + d.length * 0.6 + 3 }));
    const spot = (a) => {
      for (let i = 0; i < 80; i++) {
        let ang = rnd() * 6.283, r = (a.rMin || 7) + Math.sqrt(rnd()) * ((a.rMax || (WORLD_RADIUS + 22)) - (a.rMin || 7)), x = Math.cos(ang) * r, z = Math.sin(ang) * r;
        if (a.clump && a._pts && a._pts.length && rnd() < a.clump) { const q = a._pts[Math.floor(rnd() * a._pts.length)], b = rnd() * 6.283, d = 0.6 + rnd() * 1.8; x = q[0] + Math.cos(b) * d; z = q[1] + Math.sin(b) * d; }
        if (Math.hypot(x, z) < 6) continue;
        if (!terrainOK(x, z)) continue;
        if (!a.free && !homes.every(h => Math.hypot(x - h.p.x, z - h.p.z) > h.r + (a.keep || 1))) continue;
        if (hasWater) { const d = distToWater(x, z); if (a.band) { if (d < a.band[0] || d > a.band[1]) continue; } else if (d < (a.water == null ? 0.5 : a.water)) continue; }
        if (a.clump) (a._pts || (a._pts = [])).push([x, z]);
        return [x, z];
      }
      return null;
    };
    const group = new THREE.Group(), loader = new THREE.GLTFLoader(), dummy = new THREE.Object3D();
    list.forEach(a => loader.load(a.file, gltf => {
      const parts = []; gltf.scene.updateMatrixWorld(true);
      gltf.scene.traverse(o => { if (o.isMesh) parts.push(o); });
      const box = new THREE.Box3().setFromObject(gltf.scene), size = box.getSize(new THREE.Vector3()), cx = (box.min.x + box.max.x) / 2, cz = (box.min.z + box.max.z) / 2;
      const base = Math.max(size.x, size.z) || 1;
      const loGeos = [];
      const meshes = parts.map(o => {
        const g = o.geometry.clone(); g.applyMatrix4(o.matrixWorld); g.translate(-cx, -box.min.y, -cz);
        const mat = o.material.clone(); if (a.tint) mat.color.multiply(new THREE.Color(a.tint)); if (a.bright) mat.color.multiplyScalar(a.bright);
        if (mat.metalness !== undefined) mat.metalness = 0; if (mat.roughness !== undefined) mat.roughness = Math.max(mat.roughness, 0.85);
        mat.envMapIntensity = 0;
        if (/fern/.test(a.file)) mat.onBeforeCompile = sh => { sh.uniforms.uW = WIND; sh.vertexShader = 'uniform float uW;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n float hh = max(position.y, 0.0); transformed.x += sin(uW * 1.6 + instanceMatrix[3].x * 0.8 + instanceMatrix[3].z * 0.5) * 0.045 * hh; transformed.z += cos(uW * 1.3 + instanceMatrix[3].z * 0.7) * 0.03 * hh;'); };
        const im = new THREE.InstancedMesh(g, mat, a.n); im.frustumCulled = false; im.count = 0; group.add(im);
        loGeos.push(mat.alphaTest > 0 || mat.transparent || (mat.onBeforeCompile && /fern/.test(a.file)) ? null : simplifyGeo(g, 0.22)); return im;
      });
      onTerrain(() => { let n = 0;
      for (let i = 0; i < a.n; i++) {
        const q = spot(a); if (!q) continue;
        const w = a.size[0] + rnd() * (a.size[1] - a.size[0]), k = w / base, sy = k * (a.squash || 1) * (0.85 + rnd() * 0.3);
        dummy.position.set(q[0], groundY(q[0], q[1]) - (a.sink || 0) * size.y * sy, q[1]); dummy.rotation.set((rnd() - .5) * (a.tilt || 0), rnd() * 6.283, (rnd() - .5) * (a.tilt || 0)); dummy.scale.set(k, sy, k); dummy.updateMatrix();
        meshes.forEach(im => im.setMatrixAt(n, dummy.matrix)); n++;
      }
      meshes.forEach(im => { im.count = n; im.instanceMatrix.needsUpdate = true; }); meshes.forEach((im, k) => chunkInstanced(group, im, 30, loGeos[k] ? { geo: loGeos[k], D: 26 + (a.size ? a.size[1] * 5 : 8) } : null)); });
    }));
    this.el.setObject3D('envassets', group);
  }
});

/* ---------- v31 · LOD de instancias: versión simplificada (agrupación de vértices) para los bloques lejanos ---------- */
const INSTLOD = [];
function simplifyGeo(geo, target) {   // devuelve una geometría con ~target× los triángulos, o null si no vale la pena
  try {
    const P = geo.attributes.position, N = geo.attributes.normal, U = geo.attributes.uv, Cc = geo.attributes.color; if (!P) return null;
    const I = geo.index ? geo.index.array : null, vc = P.count, tc = (I ? I.length : vc) / 3; if (tc < 700) return null;
    geo.computeBoundingBox(); const bb = geo.boundingBox, dim = Math.max(bb.max.x - bb.min.x, bb.max.y - bb.min.y, bb.max.z - bb.min.z) || 1;
    for (const cells of [16, 12, 9, 7, 5]) {
      const cs = dim / cells, map = new Map(), cl = new Int32Array(vc); let m = 0;
      for (let i = 0; i < vc; i++) { const k = Math.floor((P.getX(i) - bb.min.x) / cs) + ',' + Math.floor((P.getY(i) - bb.min.y) / cs) + ',' + Math.floor((P.getZ(i) - bb.min.z) / cs); let c = map.get(k); if (c === undefined) { c = m++; map.set(k, c); } cl[i] = c; }
      const idx = []; const g = (i) => I ? I[i] : i;
      for (let t = 0; t < tc; t++) { const a = cl[g(t * 3)], b = cl[g(t * 3 + 1)], c = cl[g(t * 3 + 2)]; if (a !== b && b !== c && a !== c) idx.push(a, b, c); }
      if (idx.length / 3 > tc * target && cells > 5) continue; if (idx.length < 30) return null;
      const pos = new Float32Array(m * 3), nor = N ? new Float32Array(m * 3) : null, uv = U ? new Float32Array(m * 2) : null, col = Cc ? new Float32Array(m * Cc.itemSize) : null, cnt = new Float32Array(m);
      for (let i = 0; i < vc; i++) { const c = cl[i]; cnt[c]++; pos[c * 3] += P.getX(i); pos[c * 3 + 1] += P.getY(i); pos[c * 3 + 2] += P.getZ(i);
        if (nor) { nor[c * 3] += N.getX(i); nor[c * 3 + 1] += N.getY(i); nor[c * 3 + 2] += N.getZ(i); } if (uv) { uv[c * 2] += U.getX(i); uv[c * 2 + 1] += U.getY(i); }
        if (col) for (let k = 0; k < Cc.itemSize; k++) col[c * Cc.itemSize + k] += Cc.getComponent(i, k); }
      for (let c = 0; c < m; c++) { const q = 1 / cnt[c]; pos[c * 3] *= q; pos[c * 3 + 1] *= q; pos[c * 3 + 2] *= q;
        if (nor) { const l = Math.hypot(nor[c * 3], nor[c * 3 + 1], nor[c * 3 + 2]) || 1; nor[c * 3] /= l; nor[c * 3 + 1] /= l; nor[c * 3 + 2] /= l; } if (uv) { uv[c * 2] *= q; uv[c * 2 + 1] *= q; }
        if (col) for (let k = 0; k < Cc.itemSize; k++) col[c * Cc.itemSize + k] *= q; }
      const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.BufferAttribute(pos, 3)); if (nor) o.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); if (uv) o.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); if (col) o.setAttribute('color', new THREE.BufferAttribute(col, Cc.itemSize));
      o.setIndex(new THREE.BufferAttribute(m > 65535 ? new Uint32Array(idx) : new Uint16Array(idx), 1)); return o;
    }
  } catch (e) { }
  return null;
}
/* ---------- v30 · Instancias en bloques: cada bloque (cuadrícula de ~36 m) se descarta solo cuando queda fuera de cámara ---------- */
function chunkInstanced(parent, im, cell, lod, track) {
  try {
    const n = im.count; if (!n || !im.isInstancedMesh || im.userData.chunked) return; cell = cell || 36;
    { const gg = im.geometry, tp = (gg.index ? gg.index.count : gg.attributes.position.count) / 3; if (tp * n < 24000 && !(lod && lod.geo)) return; }   // lo pequeño no vale la pena partirlo (cada bloque = 1 llamada de dibujo)
    const M = im.instanceMatrix.array, C = im.instanceColor ? im.instanceColor.array : null, cells = new Map(), cmap = track ? new Array(n) : null;
    for (let i = 0; i < n; i++) { const k = Math.floor(M[i * 16 + 12] / cell) + ',' + Math.floor(M[i * 16 + 14] / cell); let a = cells.get(k); if (!a) cells.set(k, a = []); a.push(i); }
    if (cells.size < 2 && !(lod && lod.geo)) return;
    cells.forEach(ids => {
      const c = new THREE.InstancedMesh(im.geometry, im.material, ids.length), A = c.instanceMatrix.array;
      ids.forEach((i, j) => A.set(M.subarray(i * 16, i * 16 + 16), j * 16));
      if (C) { const B = new Float32Array(ids.length * 3); ids.forEach((i, j) => { B[j * 3] = C[i * 3]; B[j * 3 + 1] = C[i * 3 + 1]; B[j * 3 + 2] = C[i * 3 + 2]; }); c.instanceColor = new THREE.InstancedBufferAttribute(B, 3); }
      c.instanceMatrix.needsUpdate = true; c.userData.chunked = true; c.renderOrder = im.renderOrder; c.frustumCulled = true; c.castShadow = im.castShadow; c.receiveShadow = im.receiveShadow;
      if (cmap) ids.forEach((i, j) => { cmap[i] = [c, j]; });   // dónde quedó cada instancia original (para cambiarla por el modelo real)
      c.matrixAutoUpdate = false; c.updateMatrix();             // v34 · fijo: no se recalcula su posición en cada cuadro
      c.computeBoundingSphere(); if (c.boundingSphere) c.boundingSphere.radius += 2.5; parent.add(c);
      if (lod && lod.geo && c.boundingSphere) {   // misma lista de instancias, geometría liviana; se alterna por bloque según la distancia
        const l = new THREE.InstancedMesh(lod.geo, im.material, ids.length); l.instanceMatrix = c.instanceMatrix; if (c.instanceColor) l.instanceColor = c.instanceColor;
        l.userData.chunked = true; l.renderOrder = im.renderOrder; l.frustumCulled = true; l.castShadow = false; l.receiveShadow = im.receiveShadow; l.visible = false; l.boundingSphere = c.boundingSphere.clone(); l.matrixAutoUpdate = false; l.updateMatrix(); parent.add(l);
        INSTLOD.push({ hi: c, lo: l, x: c.boundingSphere.center.x, z: c.boundingSphere.center.z, r: c.boundingSphere.radius, D: lod.D });
      }
    });
    parent.remove(im); if (cmap) im.userData.cmap = cmap;
  } catch (e) { /* si algo falla, queda el bloque entero como estaba */ }
}
AFRAME.registerComponent('flora', {
  init() {
    const F = WORLD.flora || {}, rnd = mulberry32(11), group = new THREE.Group(), hasWater = !!(WORLD.rivers || WORLD.lagoons);
    const homes = DINOS.map(d => ({ p: dinoHome(d), r: d.roam + d.length * 0.6 + 3 }));
    const ok = (x, z, extra, wm) => {
      if (Math.hypot(x, z) < 6 + extra) return false;
      if (!homes.every(h => Math.hypot(x - h.p.x, z - h.p.z) > h.r + extra)) return false;
      return !hasWater || distToWater(x, z) > wm;
    };
    const pick = (maxR, extra, wm) => { for (let i = 0; i < 60; i++) { const a = rnd() * 6.283, r = 7 + Math.sqrt(rnd()) * maxR, x = Math.cos(a) * r, z = Math.sin(a) * r; if (ok(x, z, extra, wm)) return [x, z]; } return null; };
    const dummy = new THREE.Object3D(), col = new THREE.Color();
    const mk = (geo, color, n) => { const m = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true }), Math.max(1, n)); m.frustumCulled = false; m.userData.i = 0; m.userData.color = color; group.add(m); return m; };
    const put = (mesh, x, y, z, sx, sy, sz, ry, tilt, jit, order) => {
      dummy.rotation.order = order || 'XYZ'; if (order === 'YXZ') dummy.rotation.set(tilt || 0, ry || 0, 0); else dummy.rotation.set(tilt || 0, ry || 0, (tilt || 0) * 0.5);
      dummy.position.set(x, y, z); dummy.scale.set(sx, sy, sz); dummy.updateMatrix();
      const i = mesh.userData.i++; mesh.setMatrixAt(i, dummy.matrix);
      col.set(mesh.userData.color); col.offsetHSL((rnd() - 0.5) * (jit || 0.04), (rnd() - 0.5) * 0.1, (rnd() - 0.5) * 0.1); mesh.setColorAt(i, col);
    };
    const trunkG = new THREE.CylinderGeometry(0.22, 0.4, 1, 6); trunkG.translate(0, 0.5, 0);
    const slimG = new THREE.CylinderGeometry(0.1, 0.18, 1, 6); slimG.translate(0, 0.5, 0);
    const canG = new THREE.ConeGeometry(1, 1, 8); canG.translate(0, 0.5, 0);
    const frondG = new THREE.ConeGeometry(0.25, 1, 4); frondG.translate(0, 0.5, 0);
    const blobG = new THREE.IcosahedronGeometry(1, 1);
    const rockG = new THREE.IcosahedronGeometry(1, 0);
    const frond = (m, x, y, z, n, len, tiltMin, tiltMax, wid) => { const o = rnd() * 6.283; for (let k = 0; k < n; k++) put(m, x, y, z, wid, len * (0.8 + rnd() * 0.4), wid * 0.2, o + k / n * 6.283 + (rnd() - .5) * 0.4, tiltMin + rnd() * (tiltMax - tiltMin), 0.05, 'YXZ'); };

    // araucarias (tronco alto + copa en paraguas)
    const NA = F.araucaria || 0, aT = mk(trunkG, '#6b4a30', NA), aC1 = mk(canG, '#2f6b3a', NA), aC2 = mk(canG, '#3d7d45', NA);
    for (let i = 0; i < NA; i++) { const q = pick(WORLD_RADIUS + 28, 2, 4); if (!q) continue; const h = 8 + rnd() * 8, ry = rnd() * 6; put(aT, q[0], 0, q[1], 1, h, 1, ry); put(aC1, q[0], h * 0.72, q[1], h * 0.42, h * 0.22, h * 0.42, ry, 0, 0.05); put(aC2, q[0], h * 0.9, q[1], h * 0.28, h * 0.16, h * 0.28, ry, 0, 0.05); }
    // coníferas oscuras (podocarpos)
    const NC = F.conifer || 0, cT = mk(slimG, '#5a4030', NC), cA = mk(canG, '#1e5a36', NC), cB = mk(canG, '#25683d', NC), cC = mk(canG, '#2c7544', NC);
    for (let i = 0; i < NC; i++) { const q = pick(WORLD_RADIUS + 30, 2, 3); if (!q) continue; const h = 6 + rnd() * 6, r = 1.5 + rnd() * 0.8, ry = rnd() * 6; put(cT, q[0], 0, q[1], 1, h * 0.4, 1, ry); put(cA, q[0], h * 0.12, q[1], r, h * 0.5, r, ry); put(cB, q[0], h * 0.38, q[1], r * 0.78, h * 0.42, r * 0.78, ry); put(cC, q[0], h * 0.62, q[1], r * 0.55, h * 0.38, r * 0.55, ry); }
    // palmas
    const NP = F.palm || 0, pT = mk(slimG, '#8a6e4a', NP), pF = mk(frondG, '#3f8b3d', NP * 8);
    for (let i = 0; i < NP; i++) { const q = pick(WORLD_RADIUS + 25, 2, 1.5); if (!q) continue; const h = 3.5 + rnd() * 4.5; put(pT, q[0], 0, q[1], 1, h, 1, rnd() * 6); frond(pF, q[0], h, q[1], 8, 2.6 + rnd() * 1.2, 0.9, 1.5, 1.7); }
    // helechos
    const NF = F.fern || 0, fM = mk(frondG, '#4f9a45', NF * 7);
    for (let i = 0; i < NF; i++) { const q = pick(WORLD_RADIUS + 22, 1, 0.4); if (!q) continue; frond(fM, q[0], 0, q[1], 7, 1 + rnd() * 0.9, 0.55, 1.15, 0.9); }
    // arbustos
    const NS = F.shrub || 0, sM = mk(blobG, '#4f8b3a', NS);
    for (let i = 0; i < NS; i++) { const q = pick(WORLD_RADIUS + 25, 1, 1); if (!q) continue; const s = 0.7 + rnd() * 1.2; put(sM, q[0], s * 0.45, q[1], s * 1.2, s * 0.8, s, rnd() * 6, 0, 0.06); }
    // pasto
    const NG = F.grass || 0, gM = mk(frondG, '#86b54f', NG * 5);
    for (let i = 0; i < NG; i++) { const q = pick(WORLD_RADIUS + 22, 0.5, 0.2); if (!q) continue; frond(gM, q[0], 0, q[1], 5, 0.55 + rnd() * 0.5, 0.1, 0.4, 0.5); }
    // pinos altos y delgados (coníferas del Jurásico)
    const NPI = F.pine || 0, piT = mk(slimG, '#6a5440', NPI), piA = mk(canG, '#4a7a45', NPI), piB = mk(canG, '#58874b', NPI), piC = mk(canG, '#4f7f46', NPI);
    for (let i = 0; i < NPI; i++) { const q = pick(WORLD_RADIUS + 30, 2, 3); if (!q) continue; const h = 11 + rnd() * 8, ry = rnd() * 6, r = 1.1 + rnd() * 0.6; put(piT, q[0], 0, q[1], 1.2, h, 1.2, ry); put(piA, q[0], h * 0.45, q[1], r * 1.2, h * 0.3, r * 1.2, ry); put(piB, q[0], h * 0.64, q[1], r, h * 0.26, r, ry); put(piC, q[0], h * 0.82, q[1], r * 0.7, h * 0.22, r * 0.7, ry); }
    // cicas (tronco corto y grueso con corona de hojas)
    const NCY = F.cycad || 0, cyT = mk(trunkG, '#6e5d4b', NCY), cyF = mk(frondG, '#4f8a3e', NCY * 11);
    for (let i = 0; i < NCY; i++) { const q = pick(WORLD_RADIUS + 24, 1.5, 1); if (!q) continue; const h = 0.7 + rnd() * 1.1; put(cyT, q[0], 0, q[1], 1.6, h, 1.6, rnd() * 6); frond(cyF, q[0], h, q[1], 11, 1.9 + rnd() * 0.9, 0.55, 1.25, 1.1); }
    // colas de caballo (tallos finos y altos)
    const NHO = F.horsetail || 0, hoM = mk(slimG, '#86a85a', NHO * 6);
    for (let i = 0; i < NHO; i++) { const q = pick(WORLD_RADIUS + 22, 0.5, 0.5); if (!q) continue; for (let k = 0; k < 6; k++) put(hoM, q[0] + (rnd() - 0.5) * 0.7, 0, q[1] + (rnd() - 0.5) * 0.7, 0.35, 1.1 + rnd() * 1.1, 0.35, rnd() * 6); }
    // troncos caídos
    const NL = F.log || 0, lgM = mk(trunkG, '#6b5440', NL);
    for (let i = 0; i < NL; i++) { const q = pick(WORLD_RADIUS + 22, 1, 0.3); if (!q) continue; const len = 3 + rnd() * 5, th = 0.5 + rnd() * 0.5; dummy.rotation.order = 'YXZ'; dummy.rotation.set(0, rnd() * 6.28, Math.PI / 2); dummy.position.set(q[0], th * 0.4, q[1]); dummy.scale.set(th, len, th); dummy.updateMatrix(); const k = lgM.userData.i++; lgM.setMatrixAt(k, dummy.matrix); col.set('#6b5440'); col.offsetHSL(0, 0, (rnd() - 0.5) * 0.08); lgM.setColorAt(k, col); }
    // árboles con flores rosadas
    const NBL = F.blossom || 0, blT = mk(slimG, '#6a4a38', NBL), blC = mk(blobG, '#d56fb2', NBL * 3);
    for (let i = 0; i < NBL; i++) { const q = pick(WORLD_RADIUS + 22, 2, 2); if (!q) continue; const h = 2.5 + rnd() * 1.8; put(blT, q[0], 0, q[1], 1.5, h, 1.5, rnd() * 6); for (let k = 0; k < 3; k++) { const r = 1.1 + rnd() * 0.8; put(blC, q[0] + (rnd() - .5) * 1.6, h + (rnd() - .3) * 0.9, q[1] + (rnd() - .5) * 1.6, r * 1.3, r * 0.85, r * 1.3, rnd() * 6, 0, 0.05); } }
    // flores rosadas a ras de suelo
    const NFL = F.flowers || 0, flM = mk(blobG, '#c8409a', NFL * 6);
    for (let i = 0; i < NFL; i++) { const q = pick(WORLD_RADIUS + 18, 0.5, 0.6); if (!q) continue; for (let k = 0; k < 6; k++) put(flM, q[0] + (rnd() - .5) * 0.8, 0.45 + rnd() * 0.35, q[1] + (rnd() - .5) * 0.8, 0.16, 0.16, 0.16, 0, 0, 0.07); }
    // pasto alto junto al agua
    const NRE = F.reed || 0, reM = mk(frondG, '#78bf3a', NRE * 7);
    for (let i = 0; i < NRE; i++) { let q = null; for (let t = 0; t < 80 && !q; t++) { const a = rnd() * 6.283, r = 7 + Math.sqrt(rnd()) * (WORLD_RADIUS + 20), x = Math.cos(a) * r, z = Math.sin(a) * r, d = distToWater(x, z); if (d > 0.3 && d < 3 && ok(x, z, 0.5, 0.3)) q = [x, z]; } if (!q) continue; frond(reM, q[0], 0, q[1], 7, 1 + rnd() * 0.9, 0.05, 0.32, 0.34); }
    // piedras dentro del agua poco profunda
    const NWR = F.waterRock || 0, wrM = mk(rockG, '#8a7a6a', NWR), LG = WORLD.lagoons || [];
    for (let i = 0; i < NWR && LG.length; i++) { const l = LG[Math.floor(rnd() * LG.length)], a = rnd() * 6.283, rr = Math.sqrt(rnd()) * 0.9, sz = 0.25 + rnd() * 0.6; put(wrM, l.x + Math.cos(a) * rr * l.rx, sz * 0.12, l.z + Math.sin(a) * rr * l.rz, sz * 1.3, sz * 0.6, sz, rnd() * 6, 0, 0.03); }
    const NRR = F.riverRock || 0, rrM = mk(rockG, '#a7774f', NRR), RV = waterData().rivers;
    for (let i = 0; i < NRR && RV.length; i++) { const r = RV[Math.floor(rnd() * RV.length)], k = Math.floor(rnd() * r.pts.length), p = r.pts[k], a = r.pts[Math.max(0, k - 1)], b = r.pts[Math.min(r.pts.length - 1, k + 1)]; let tx = b.x - a.x, tz = b.z - a.z; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l; const off = (rnd() - 0.5) * r.w * 0.8, sz = 0.12 + rnd() * 0.3; put(rrM, p.x - tz * off, sz * 0.1, p.z + tx * off, sz * 1.3, sz * 0.6, sz, rnd() * 6, 0, 0.05); }
    // rocas
    const NR = F.rock || 0, rM = mk(rockG, WORLD.rockColor || '#8c8a82', NR);
    for (let i = 0; i < NR; i++) { const q = pick(WORLD_RADIUS + 25, 1, 0.3); if (!q) continue; const s = (0.4 + rnd() * 1.2) * (F.rockScale || 1); put(rM, q[0], s * 0.3, q[1], s * 1.3, s * 0.8, s, rnd() * 6, 0, 0.02); }
    group.children.forEach(m => { m.count = m.userData.i; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; });
    group.children.slice().forEach(m => chunkInstanced(group, m, 44));
    this.el.setObject3D('flora', group);
  }
});

/* ---------- Panel de texto (carteles y tarjetas) ---------- */
AFRAME.registerComponent('panel', {
  schema: { title: { type: 'string' }, body: { type: 'string' }, width: { default: 2 }, aspect: { default: 0.3 }, color: { default: '#1b5e3b' }, card: { type: 'string' } },
  init() {
    this.canvas = document.createElement('canvas'); this.tex = new THREE.CanvasTexture(this.canvas);
    if (THREE.SRGBColorSpace) this.tex.colorSpace = THREE.SRGBColorSpace;
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, side: THREE.DoubleSide, fog: false }));
    this.mesh.renderOrder = 10; this.el.setObject3D('mesh', this.mesh);
  },
  update() {
    const d = this.data, W = d.card ? 2048 : 1024, H = Math.round(W * d.aspect), c = this.canvas; if (c.width !== W || c.height !== H) { c.width = W; c.height = H; this.tex.dispose(); } this.tex.anisotropy = 8;
    const g = c.getContext('2d'); g.clearRect(0, 0, W, H);
    if (d.card) { g.scale(W / 1024, W / 1024); drawCard(g, 1024, Math.round(1024 * d.aspect), d.card); this.tex.needsUpdate = true; this.mesh.scale.set(d.width, d.width * d.aspect, 1); return; }
    // placa de piedra / madera prehistórica (colores tierra) según el tipo de cartel
    const tone = { '#3a1f10': ['#8a4a26', '#5c2c14', '#2a1208'], '#1b3d2f': ['#7d7a45', '#555326', '#262512'] }[d.color] || ['#9a7a54', '#6a4b2e', '#2a190b'];
    stonePlate(g, W, H, tone, d.title.length * 7 + H);
    g.fillStyle = '#f3e2b3'; g.textAlign = 'center'; g.textBaseline = 'top'; const serif = 'Georgia, "Palatino Linotype", "Times New Roman", serif', hasBody = !!d.body, maxW = W - 150;
    const fit = (txt, size, bold, avail, lhk) => { let sz = size, ls; for (let i = 0; i < 14; i++) { g.font = `${bold ? 'bold ' : ''}${sz}px ${serif}`; ls = this.lines(g, txt, maxW); if (ls.length * sz * lhk <= avail && ls.every(l => g.measureText(l).width <= maxW + 1)) break; sz = Math.round(sz * 0.92); } return { sz, ls }; };
    const shadow = (txt, x, y) => { g.fillStyle = '#2a1208'; g.fillText(txt, x + 3, y + 4); g.fillStyle = txt._c || '#f3e2b3'; };
    if (!hasBody) { const f = fit(d.title, Math.round(H * 0.44), true, H * 0.74, 1.05); g.font = `bold ${f.sz}px ${serif}`; let y = (H - f.ls.length * f.sz * 1.05) / 2; f.ls.forEach(l => { g.fillStyle = '#2a1208'; g.fillText(l, W / 2 + 3, y + 4); g.fillStyle = '#f3e2b3'; g.fillText(l, W / 2, y); y += f.sz * 1.05; }); }
    else {
      const ft = fit(d.title, Math.round(H * 0.17), true, H * 0.30, 1.1), tH = ft.ls.length * ft.sz * 1.1, fb = fit(d.body, Math.round(H * 0.095), false, H * 0.84 - tH - 26, 1.27);
      let y = H * 0.07; g.font = `bold ${ft.sz}px ${serif}`; ft.ls.forEach(l => { g.fillStyle = '#2a1208'; g.fillText(l, W / 2 + 3, y + 4); g.fillStyle = '#ffd98a'; g.fillText(l, W / 2, y); y += ft.sz * 1.1; });
      y += 14; g.strokeStyle = '#2a1208aa'; g.lineWidth = 5; g.beginPath(); g.moveTo(W * 0.18, y - 6); g.lineTo(W * 0.82, y - 6); g.stroke(); y += 10;
      g.font = `${fb.sz}px ${serif}`; fb.ls.forEach(l => { g.fillStyle = '#2a1208'; g.fillText(l, W / 2 + 2, y + 3); g.fillStyle = '#f1e3c0'; g.fillText(l, W / 2, y); y += fb.sz * 1.27; });
    }
    this.tex.needsUpdate = true; this.mesh.scale.set(d.width, d.width * d.aspect, 1);
  },
  lines(g, text, maxW) {
    const words = (text || '').split(' '), out = []; let line = '';
    words.forEach(w => { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; });
    if (line) out.push(line); return out;
  }
});

// Placa de piedra irregular con vetas, grietas y borde oscuro (se usa en carteles y botones 3D)
function stonePlate(g, W, H, tone, seed) {
  const r = mulberry32(Math.floor(seed) || 7), pts = [], m = 14, step = 70, J = 7;
  const edge = (x0, y0, x1, y1) => { const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / step)); for (let i = 0; i < n; i++) pts.push([x0 + (x1 - x0) * i / n + (r() - .5) * J, y0 + (y1 - y0) * i / n + (r() - .5) * J]); };
  const c = 46; edge(m + c, m, W - m - c, m); edge(W - m - c, m, W - m, m + c); edge(W - m, m + c, W - m, H - m - c); edge(W - m, H - m - c, W - m - c, H - m); edge(W - m - c, H - m, m + c, H - m); edge(m + c, H - m, m, H - m - c); edge(m, H - m - c, m, m + c); edge(m, m + c, m + c, m);
  const path = () => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); };
  g.save(); g.shadowColor = '#000a'; g.shadowBlur = 18; g.shadowOffsetY = 8; const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, tone[0]); gr.addColorStop(0.6, tone[1]); gr.addColorStop(1, tone[1]); g.fillStyle = gr; path(); g.fill(); g.restore();
  g.save(); path(); g.clip();
  for (let i = 0; i < 1400; i++) { g.fillStyle = r() > .5 ? 'rgba(255,235,190,' + (0.04 + r() * 0.08) + ')' : 'rgba(30,15,5,' + (0.05 + r() * 0.1) + ')'; const s = 2 + r() * 7; g.fillRect(r() * W, r() * H, s, s * (0.5 + r())); }
  for (let k = 0; k < 4; k++) { g.strokeStyle = 'rgba(30,15,5,.4)'; g.lineWidth = 2 + r() * 2; g.beginPath(); let x = r() * W, y = r() * H; g.moveTo(x, y); for (let j = 0; j < 6; j++) { x += (r() - .5) * 130; y += (r() - .3) * 60; g.lineTo(x, y); } g.stroke(); }
  g.restore();
  g.lineJoin = 'round'; g.strokeStyle = tone[2]; g.lineWidth = 12; path(); g.stroke(); g.strokeStyle = 'rgba(235,205,150,.55)'; g.lineWidth = 3; g.save(); g.translate(0, 5); g.scale(1, 1); path(); g.stroke(); g.restore();
}

/* Un clic solo cuenta si el puntero realmente está sobre el objeto en ese instante (evita clics "fantasma" por rayos viejos) */
function freshHit(ev, objs) {
  const me = ev && ev.detail && ev.detail.mouseEvent; if (!me) return true;
  const pt = (me.changedTouches && me.changedTouches[0]) || me; if (pt.clientX === undefined) return true;
  const sc = document.querySelector('a-scene'), cv = sc && sc.canvas, cam = sc && sc.camera; if (!cv || !cam) return true;
  const r = cv.getBoundingClientRect(), v = new THREE.Vector2(((pt.clientX - r.left) / r.width) * 2 - 1, -((pt.clientY - r.top) / r.height) * 2 + 1);
  const rc = new THREE.Raycaster(); rc.setFromCamera(v, cam); rc.far = 80; return rc.intersectObjects(objs, true).length > 0;
}
