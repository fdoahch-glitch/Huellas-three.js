/* v34 · Lienzo opaco y sin stencil: el navegador no tiene que mezclar el dibujo con la página (menos ancho de banda). ?ctx=0 lo desactiva. */
(function () { try { if (new URLSearchParams(location.search).get('ctx') === '0') return; const gc = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type, attrs) { if (type === 'webgl2' || type === 'webgl' || type === 'experimental-webgl') attrs = Object.assign({}, attrs, { alpha: false, stencil: false }); return gc.call(this, type, attrs); }; } catch (e) { } })();
/* Huellas VR · dinosaurios chilenos
 * Mundos de realidad virtual para celular + visor tipo Cardboard (y también en PC/celular normal).
 *   index.html                     → portada
 *   index.html?mundo=atacamatitan | arackar | patagonia | stegouros | aysen
 * Para cambiar textos, tamaños o posiciones, edita ALL_DINOS y PUB de abajo.
 */

const ALL_DINOS = [
  // length: largo en el mundo (metros) · roam: radio donde pasea · flip: true si camina "de espaldas"
  // angle/dist: posición respecto al punto de inicio (ángulo desde el frente y metros)
  { id: 'atacamatitan', name: 'Atacamatitan', file: 'models/atacamatitan.glb', length: 14, angle: 0,    dist: 26, roam: 4, flip: false,
    text: 'Titanosaurio del Cretácico superior. Sus huesos aparecieron en el desierto de Atacama, cerca de Conchi Viejo.' },
  { id: 'arackar',      name: 'Arackar',      file: 'models/arackar.glb',      length: 7,  angle: -145, dist: 17, roam: 3, flip: false,
    text: 'Titanosaurio de Atacama. Su nombre viene del kunza, la lengua de los atacameños. El ejemplar hallado medía unos 6 m.' },
  { id: 'gonkoken',     name: 'Gonkoken',     file: 'models/gonkoken.glb',     length: 4,  angle: 145,  dist: 14, roam: 3, flip: true,
    text: 'Dinosaurio "pico de pato" de la Patagonia chilena. Vivió hace unos 71 millones de años y medía entre 3,5 y 4 m.' },
  { id: 'chilesaurus',  name: 'Chilesaurus',  file: 'models/chilesaurus.glb',  length: 3.45,  angle: 62,   dist: 10, roam: 2.5, flip: true,
    text: 'Vivió hace unos 147 millones de años y comía plantas. Lo descubrió Diego Suárez, un niño de 7 años.' },
  { id: 'stegouros',    name: 'Stegouros',    file: 'models/stegouros.glb',    length: 2.3, angle: -62,  dist: 9,  roam: 2.5, flip: true,
    text: 'Vivió hace unos 74 millones de años en la Patagonia chilena. Medía cerca de 2 m y su cola tenía 7 pares de placas.' },
];

/* ===== Mundos: portada + un mundo por dinosaurio =====
 * BASE360 reúne lo que comparten todos; cada mundo de PUB solo cambia lo suyo. */
const W360 = {
  sky: 'clear', panorama: 'img/atacama360.jpg', panoRot: 270, panoShift: 0,
  fog: { color: '#876d44', density: 0.002 }, hemi: { color: '#d8e6ff', ground: '#c07a4a', intensity: 0.85 }, sun: { color: '#fff0cc', intensity: 1.35, pos: '-35 22 20' },
  ground: { vc: true, plain: true, mudRange: 8, mudStrength: 0.5, colors: { A: '#cf703d', B: '#bb5c31', Y: '#d98c40', M: '#a85632' } },
  waterPal: { edge: '#d9c59b', mid: '#93b3b4', center: '#6f9fae', sA: 'rgba(255,215,150,.5)', sB: 'rgba(255,255,255,.3)' },
  bankColor: '#c9915a', barColor: '#c98a58', rockColor: '#b8704c', flora: {},
  terrain: { detail: { sand: { d: 'img/tex_gsand_d.jpg', n: 'img/tex_gsand_n.jpg', mean: [0.2967, 0.163, 0.0736], size: 2.6 }, gravel: { d: 'img/tex_rterr_d.jpg', mean: [0.0959, 0.0619, 0.0284], size: 3.4 }, crack: { d: 'img/tex_tiger_d.jpg', mean: [0.1782, 0.0939, 0.0561], size: 2.8 } }, center: true, height: 'img/atacama360_h.png', color: 'img/atacama360_c.jpg', meta: [-0.5, 0.5, -0.5, 0.5, 0, 0.003], width: 300, tint: '#ffffff', bright: 1.15, fade: [12, 40] },
  herd: { id: 'atacamatitan', sizes: [13, 11.5, 10, 7.5, 5.5], center: { x: 6, z: -12 }, spread: 9, water: { x: 32, z: -6, w: 16 } },
  assets: [
    { file: 'models/env/rock_09.glb', n: 14, size: [0.9, 2.2], sink: 0.15, squash: 2, tilt: 0.2, bright: 2.2, tint: '#ffd8c0', rMax: 40, keep: 3 },
    { file: 'models/env/rock_07.glb', n: 24, size: [0.4, 1.4], sink: 0.12, squash: 1.6, tilt: 0.25, tint: '#e8b090', bright: 1.8, rMax: 40, keep: 3 },
    { file: 'models/env/rock_09.glb', n: 50, size: [0.25, 0.7], sink: 0.15, squash: 1.8, tint: '#f0c0a0', bright: 2, rMax: 45 },
    { file: 'models/env/fern_02.glb', n: 40, size: [1.2, 2.2], bright: 1.2, keep: 2, rMax: 38 }
  ]
};
const WIND = { value: 0 };
// v37 · Sombras de nubes que cruzan el suelo (se parchea el material del suelo; ?clouds=0 las apaga)
const CSH = { uT: { value: 0 }, uS: { value: 0 } };
function cloudShadow(mat) {
  if (!mat || new URLSearchParams(location.search).get('clouds') === '0' || (typeof QUAL !== 'undefined' && QUAL === 'baja')) return;
  const prev = mat.onBeforeCompile, key = mat.customProgramCacheKey ? mat.customProgramCacheKey.bind(mat) : null;
  mat.onBeforeCompile = function (sh, r) {
    if (prev) prev.call(this, sh, r);
    sh.uniforms.uCT = CSH.uT; sh.uniforms.uCS = CSH.uS;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vCW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCW = (modelMatrix * vec4(transformed, 1.0)).xz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vCW; uniform float uCT; uniform float uCS;\nfloat chh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }\nfloat cvn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(chh(i), chh(i + vec2(1.0, 0.0)), f.x), mix(chh(i + vec2(0.0, 1.0)), chh(i + vec2(1.0, 1.0)), f.x), f.y); }')
      .replace('#include <color_fragment>', '#include <color_fragment>\n{ float cn = cvn(vCW * 0.016 + vec2(uCT * 0.9, uCT * 0.35)) * 0.65 + cvn(vCW * 0.04 + vec2(uCT * 1.6, 0.0)) * 0.35; diffuseColor.rgb *= 1.0 - smoothstep(0.5, 0.74, cn) * uCS; }');
  };
  mat.customProgramCacheKey = () => (key ? key() : '') + 'cs1'; mat.needsUpdate = true;
}
const QUAL = (() => { let q = new URLSearchParams(location.search).get('q'); try { q = q || localStorage.getItem('huellasQ'); } catch (e) { }
  if (!q) q = ((navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 3) ? 'media' : 'alta'; return q; })();
const QK = { alta: 1, media: 0.6, baja: 0.3 }[QUAL] || 1;
function photoWorld(o) {
  const t = Object.assign({}, W360.terrain, { soft: true, height: 'img/flat_h.png', color: o.groundColor, width: 500, meta: [-0.5, 0.5, -0.5, 0.5, 0, 0.0018] }, o.terrain || {});
  const near = [
    { file: 'models/env/rock_09.glb', n: 220, size: [0.12, 0.4], sink: 0.2, squash: 1.5, tint: '#d8b894', bright: 1.9, rMax: 16 },
    { file: 'models/env/fern_02.glb', n: 110, size: [0.7, 1.3], bright: 1.2, keep: 1.2, rMax: 18 },
    { file: 'models/env/rock_07.glb', n: 40, size: [0.35, 0.8], sink: 0.15, squash: 1.4, tint: '#e0b898', bright: 1.8, rMax: 22 }];
  return Object.assign({}, W360, { rivers: undefined, lagoons: undefined, bars: undefined, hills: undefined, flora: {} }, o, { terrain: t, assets: (o.assets || W360.assets).concat(near).map(a => Object.assign({}, a, { n: Math.max(1, Math.round(a.n * QK)) })) });
}
const PUB = {};
PUB.portada = Object.assign({}, W360, { hub: true, title: 'Huellas', sub: 'por Marité Villablanca', herd: null,
  assets: W360.assets.slice(0, 3).map(a => Object.assign({}, a, { n: Math.round(a.n * 0.6) })), welcome: '' });
const PS = { forest: { d: 'img/ps_forest_d.jpg', n: 'img/ps_forest_n.jpg', mean: [0.1537, 0.1077, 0.0613], size: 3 },
  forest2: { d: 'img/ps_forest_d.jpg', n: 'img/ps_forest_n.jpg', mean: [0.1537, 0.1077, 0.0613], size: 4.6 },
  forest3: { d: 'img/ps_forest_d.jpg', n: 'img/ps_forest_n.jpg', mean: [0.1537, 0.1077, 0.0613], size: 1.9 },
  moss: { d: 'img/ps_sand_d.jpg', n: 'img/ps_sand_n.jpg', mean: [0.0728, 0.0586, 0.0264], size: 3.4 },
  leaves: { d: 'img/ps_leaves_d.jpg', n: 'img/ps_leaves_n.jpg', mean: [0.299, 0.1805, 0.0545], size: 2.8 },
  leaves2: { d: 'img/ps_leaves_d.jpg', n: 'img/ps_leaves_n.jpg', mean: [0.299, 0.1805, 0.0545], size: 4.2 } };
const VEG = (o) => [
  { file: 'models/veg/araucaria_adulta.glb', n: o.adult, size: [15, 23], sink: 0.02, water: 5, keep: 3, rMin: 20, rMax: 50 },
  { file: 'models/veg/araucaria_joven.glb', n: o.young, size: [3.5, 8], sink: 0.07, water: 3, keep: 2, rMin: 9, rMax: 44 },
  { file: 'models/veg/fern_tripo.glb', n: o.fern, free: true, clump: 0.65, size: [0.9, 1.8], sink: 0.05, water: 1.2, keep: 0, rMin: 2.5, rMax: 30 },
  { file: 'models/veg/fern_small.glb', n: o.fern2, free: true, clump: 0.6, size: [0.7, 1.5], bright: 1.15, water: 1.2, keep: 0, rMin: 2.5, rMax: 32 },
  { file: 'models/veg/pebble.glb', n: o.pebble, free: true, size: [0.12, 0.45], sink: 0.2, squash: 1.5, tint: o.rock, bright: 1.6, band: [0, 6], rMax: 34 },
  { file: 'models/env/rock_07.glb', n: o.rocks, size: [0.6, 1.8], sink: 0.15, squash: 1.4, tint: o.rock, bright: 1.6, rMin: 6, rMax: 44 },
  { file: 'models/env/dead_tree_trunk_02.glb', n: o.logs, size: [3.5, 6], sink: 0.1, water: 3, keep: 4, rMin: 8, rMax: 40 }];
function world3d(k, o) {
  const T = Object.assign({ photo: true, height: 'img/' + k + '_h.png', color: 'img/' + k + '_c.jpg', width: 300, meta: [-0.5, 0.5, -0.5, 0.5, -0.003, 0.06], fade: undefined, tint: '#ffffff', bright: 1.0 }, o.terrain || {});
  return photoWorld(Object.assign({ walk: 30, forest: k, forestTex: k, noBank: true, waterW: 1.3, panoRot: 23, panoShift: 0, tint: '#ffffff', bars: [] }, o, { terrain: T, panorama: 'img/' + k + '_sky.jpg', sky3d: true }));
}
// Cinco ambientes distintos, basados en la geología de cada hallazgo
PUB.atacamatitan = world3d('atacamatitan', { title: 'Atacamatitan · Formación Tolar', sub: 'Llanura roja con cauces de poca agua, Cretácico superior', tod: 'dia', skyTint: [1.02, 1, 0.96],
  fog: { color: '#d8c2a4', density: 0.0038 }, hemi: { color: '#fff0dc', ground: '#8a4e34', intensity: 1.05 }, sun: { color: '#fff2d6', intensity: 1.15, pos: '25 34 -10' },
  rivers: [{"pts": [[-160.0, -34.0], [-153.5, -33.6], [-144.5, -33.1], [-133.8, -32.5], [-122.3, -31.9], [-110.6, -31.2], [-99.6, -30.6], [-90.0, -30.0], [-81.8, -29.5], [-74.3, -28.9], [-67.2, -28.4], [-60.4, -27.9], [-53.7, -27.5], [-47.0, -27.2], [-40.0, -27.0], [-32.9, -27.0], [-25.7, -27.1], [-18.6, -27.3], [-11.4, -27.6], [-4.3, -28.0], [2.9, -28.5], [10.0, -29.0], [16.7, -29.7], [22.8, -30.7], [28.8, -31.9], [35.1, -33.0], [42.1, -34.0], [50.2, -34.7], [60.0, -35.0], [72.5, -34.8], [87.8, -34.2], [104.6, -33.4], [121.5, -32.4], [137.3, -31.4], [150.5, -30.5], [160.0, -30.0]], "w": 18}, {"pts": [[-90.0, -30.0], [-86.5, -31.1], [-81.8, -32.6], [-76.2, -34.4], [-69.9, -36.3], [-63.3, -38.1], [-56.6, -39.8], [-50.0, -41.0], [-43.5, -42.0], [-36.7, -42.8], [-29.8, -43.5], [-22.7, -44.0], [-15.3, -44.3], [-7.8, -44.3], [0.0, -44.0], [8.6, -43.3], [18.2, -42.0], [28.2, -40.5], [38.0, -38.9], [46.9, -37.3], [54.5, -35.9], [60.0, -35.0]], "w": 7}], barColor: '#b89a7c', bars: [{x:-60,z:-28,rx:8,rz:2.2,rot:0.05},{x:-20,z:-27.5,rx:7,rz:2,rot:0},{x:20,z:-30.5,rx:7,rz:2,rot:0.1},{x:75,z:-34.5,rx:8,rz:2.2,rot:0},{x:-30,z:-43,rx:6,rz:1.6,rot:0.1}], lagoons: [], waterPal: { edge: '#a08a74', mid: '#857a6a', center: '#706c62', sA: 'rgba(230,220,205,.22)', sB: 'rgba(255,255,255,.14)' },
  terrain: { photoLum: 0.18, photoSat: 1.1, photoBright: 1.25, photoTint: [1.45, 0.82, 0.52], detail: { sand: PS.forest, gravel: PS.forest2, crack: PS.forest3 } }, forestN: { adult: 14, young: 24, fern: 34, shrub: 300, grass: 0 }, shrubColor: [0.62, 0.5, 0.28],
  herd: { center: { x: 4, z: -4 }, spread: 9, water: { x: 3, z: -15.4, w: 18, fdx: 0, fdz: -1 },
    members: [{ n: 22, id: 'atacamatitan', sizes: [10, 9.8, 9.5, 9.2, 9, 8.8, 8.5, 8.2, 7.5, 7, 6.5, 6, 5.5, 4.5, 4, 3.6, 3.2, 2.8, 2.5, 2.2, 2, 1.8] }] },
  assets: VEG({ adult: 2, young: 4, fern: 16, fern2: 26, pebble: 320, rocks: 110, logs: 5, rock: '#c88a6a' }),
  welcome: 'Hace unos 70 millones de años esto era una llanura de tierra roja y grava, cruzada por cauces de poca agua. Las rocas rojas de la Formación Tolar guardan sus huesos. Las plantas que ves son una interpretación: de esta formación no se conocen plantas fósiles.' });
PUB.arackar = world3d('arackar', { title: 'Arackar · Formación Hornitos', sub: 'Cuenca con volcanes y aguas someras, hace unos 66 millones de años', tod: 'dia', skyTint: [1, 0.97, 0.92],
  fog: { color: '#e2c6a0', density: 0.0042 }, hemi: { color: '#ffe6c8', ground: '#9a7a5a', intensity: 1.0 }, sun: { color: '#ffd9a0', intensity: 1.1, pos: '-30 18 -20' },
  rivers: [], lagoons: [{"x": 8, "z": -31, "rx": 13.0, "rz": 7.5, "rot": 0, "y": 0.045}, {"x": -38, "z": -12, "rx": 5.0, "rz": 3.5, "rot": 0, "y": 0.045}], waterPal: { edge: '#8fd0c4', mid: '#3fa5a6', center: '#24869a', sA: 'rgba(210,245,240,.22)', sB: 'rgba(255,255,255,.14)' },
  terrain: { photoLum: 0.30, photoSat: 0.8, photoBright: 1.2, photoTint: [1.2, 1.02, 0.82], detail: { sand: PS.forest, gravel: PS.forest2, crack: PS.forest3 } }, forestN: { adult: 30, young: 55, fern: 90, shrub: 240, grass: 0 }, shrubColor: [0.62, 0.7, 0.4],
  herd: { center: { x: 4, z: -4 }, spread: 9, water: { pond: true, x: 8, z: -31, rx: 13, rz: 7.5 },
    members: [{ n: 24, id: 'arackar', sizes: [8, 7.8, 7.5, 7.2, 7, 6.8, 6.5, 6.2, 5.5, 5.2, 5, 4.5, 4, 3.2, 2.8, 2.5, 2.3, 2.1, 1.9, 1.7, 1.5, 1.3, 1.2] }] },
  assets: VEG({ adult: 3, young: 6, fern: 30, fern2: 50, pebble: 260, rocks: 70, logs: 4, rock: '#6a625c' }),
  welcome: 'Una cuenca del norte de Chile, hace unos 66 millones de años. Entre volcanes se depositaban calizas, areniscas y capas de ceniza. Aquí las aguas someras y la vegetación son una interpretación: de esta formación no se conocen plantas fósiles.' });
PUB.patagonia = world3d('gonkoken', { title: 'Gonkoken · Formación Dorotea', sub: 'Llanura de inundación con ríos trenzados, hace 71 millones de años', tod: 'dia', skyTint: [0.9, 0.95, 1],
  fog: { color: '#b7c4c6', density: 0.0052 }, hemi: { color: '#e4ecec', ground: '#5f6a52', intensity: 0.95 }, sun: { color: '#f2f4ff', intensity: 0.8, pos: '20 30 -30' },
  rivers: [{"pts": [[-160, -30], [-110, -28], [-70, -26], [-30, -29], [3, -30], [40, -27], [90, -30], [160, -28]], "w": 9}, {"pts": [[-110, -28], [-90, -20], [-60, -18], [-30, -22], [-8, -24], [20, -22], [40, -27]], "w": 6}, {"pts": [[-70, -26], [-55, -34], [-30, -40], [3, -38], [30, -34], [60, -33], [90, -30]], "w": 5}, {"pts": [[-160, 46], [-145.6, 41.2], [-125, 34.3], [-103.9, 27.1], [-87.1, 21.2], [-72.4, 16.1], [-59.2, 11.2], [-48, 6], [-39.1, 0.6], [-32.1, -4.9], [-26.5, -10.8], [-21.7, -17.6], [-14, -23.2]], "w": 7}], barColor: '#a8a291', bars: [{x:-45,z:-22.5,rx:7,rz:1.8,rot:0.1},{x:-5,z:-26.5,rx:6,rz:1.5,rot:-0.1},{x:28,z:-24.5,rx:6,rz:1.6,rot:0.12},{x:-80,z:-23,rx:7,rz:1.6,rot:0},{x:60,z:-31.5,rx:6,rz:1.4,rot:0.05},{x:-20,z:-34,rx:5,rz:1.4,rot:0.1}], lagoons: [{"x": -38, "z": 12, "rx": 7, "rz": 4, "rot": 0.3, "y": 0.045}], waterPal: { edge: '#86a39c', mid: '#5e837f', center: '#4a6f70', sA: 'rgba(220,235,232,.22)', sB: 'rgba(255,255,255,.14)' },
  terrain: { photoLum: 0.14, photoSat: 0.85, photoBright: 1.2, photoTint: [0.97, 1, 1.02], detail: { sand: PS.forest, gravel: PS.moss, crack: PS.forest3 } }, forestN: { adult: 10, noth: 75, young: 70, fern: 160, shrub: 70, grass: 0 }, shrubColor: [0.55, 0.72, 0.42],
  herd: { center: { x: 4, z: -8 }, spread: 10, water: { x: 3, z: -20.2, w: 18, fdx: 0, fdz: -1 },
    members: [{ n: 22, id: 'gonkoken', sizes: [4, 3.8, 3.6, 3.4, 3.2, 3, 2.8, 2.6, 2.3, 2, 1.8, 1.5, 1.3] }] },
  assets: VEG({ adult: 5, young: 7, fern: 40, fern2: 60, pebble: 160, rocks: 10, logs: 9, rock: '#bdb6a6' }),
  welcome: 'Hace unos 71 millones de años esto era una llanura de inundación: varios cauces de agua poco profunda se separaban y volvían a juntarse entre barras de arena y grava. Los huesos de Gonkoken se hallaron en estas rocas de la Formación Dorotea, en un clima templado y húmedo. De esa formación se conocen hojas fósiles de Nothofagus y helechos; la forma de los árboles es una interpretación.' });
PUB.stegouros = world3d('stegouros', { title: 'Stegouros · Formación Dorotea', sub: 'Llanura húmeda con río sinuoso y pantanos, Patagonia', tod: 'dia', skyTint: [0.93, 1, 0.95], ringMin: 30,
  fog: { color: '#a9b8a0', density: 0.0085 }, hemi: { color: '#e6f0d6', ground: '#4a5a34', intensity: 0.95 }, sun: { color: '#fff4d8', intensity: 0.85, pos: '15 36 -10' },
  bars: [{x:-40,z:-11,rx:5,rz:1.3,rot:0.1},{x:45,z:-12.5,rx:5,rz:1.2,rot:0}], barColor: '#9c9884', rivers: [{"pts": [[-160.0, -6.0], [-151.5, -6.8], [-139.6, -8.1], [-125.4, -9.6], [-110.2, -11.1], [-95.1, -12.4], [-81.3, -13.5], [-70.0, -14.0], [-61.0, -13.9], [-53.2, -13.1], [-46.5, -12.1], [-40.4, -10.9], [-34.8, -9.9], [-29.5, -9.1], [-24.0, -9.0], [-18.7, -9.6], [-13.8, -10.7], [-9.3, -12.2], [-5.0, -13.8], [-0.7, -15.3], [3.6, -16.4], [8.0, -17.0], [11.8, -16.8], [14.6, -16.1], [17.1, -15.0], [20.1, -13.8], [24.4, -12.7], [30.8, -12.0], [40.0, -12.0], [53.6, -12.7], [71.4, -14.1], [91.6, -15.8], [112.3, -17.6], [131.9, -19.4], [148.4, -21.0], [160.0, -22.0]], "w": 5}], lagoons: [{"x": -24, "z": -19, "rx": 6, "rz": 3.5, "rot": 0.2, "y": 0.045}, {"x": 30, "z": -23, "rx": 5, "rz": 3, "rot": -0.2, "y": 0.045}], waterPal: { edge: '#7c7a58', mid: '#5a6a50', center: '#485c48', sA: 'rgba(220,230,210,.2)', sB: 'rgba(255,255,255,.12)' },
  terrain: { photoLum: 0.06, photoSat: 0.95, photoBright: 0.9, detail: { sand: PS.leaves, gravel: PS.forest, crack: PS.leaves2 } }, forestN: { adult: 45, noth: 120, young: 200, fern: 330, shrub: 70, grass: 0 }, shrubColor: [0.5, 0.68, 0.38],
  herd: { center: { x: 3, z: 4 }, spread: 9, water: { x: 3, z: -11.9, w: 14, fdx: 0, fdz: -1 },
    members: [{ n: 18, id: 'stegouros', sizes: [2.3, 2.18, 2.07, 1.95, 1.84, 1.72, 1.61, 1.38, 1.15, 1.03, 0.92] }] },
  assets: VEG({ adult: 16, young: 26, fern: 100, fern2: 170, pebble: 50, rocks: 14, logs: 10, rock: '#a8a294' }),
  welcome: 'Estás en una llanura húmeda de la Patagonia, hace unos 72 millones de años: un río sinuoso, charcos de pantano y bosque con helechos y Nothofagus (los árboles del hemisferio sur). Los árboles y charcos son una interpretación de lo que muestran las rocas. El pequeño Stegouros se esconde entre los helechos: mira su cola con forma de macana.' });
PUB.aysen = world3d('aysen', { title: 'Chilesaurus · Formación Toqui', sub: 'Abanico deltaico volcánico del Jurásico superior, hace unos 147 millones de años', tod: 'dia', skyTint: [0.86, 0.88, 0.9],
  fog: { color: '#9da2a2', density: 0.006 }, hemi: { color: '#d6d8d4', ground: '#55584e', intensity: 0.9 }, sun: { color: '#f4ead6', intensity: 0.75, pos: '30 30 -20' },
  rivers: [{"pts": [[-110.0, 160.0], [-106.3, 151.5], [-101.3, 139.7], [-95.2, 125.7], [-88.7, 110.6], [-82.0, 95.6], [-75.6, 81.7], [-70.0, 70.0], [-64.9, 60.4], [-59.8, 51.7], [-54.9, 43.9], [-50.2, 36.8], [-45.7, 30.1], [-41.7, 23.9], [-38.0, 18.0], [-34.8, 12.5], [-32.0, 7.8], [-29.5, 3.5], [-27.3, -0.4], [-25.4, -4.2], [-23.6, -8.0], [-22.0, -12.0], [-20.6, -16.3], [-19.4, -21.0], [-18.4, -25.6], [-17.6, -30.1], [-17.0, -34.1], [-16.5, -37.5], [-16.0, -40.0]], "w": 7}, {"pts": [[70.0, 160.0], [67.7, 151.5], [64.6, 139.7], [60.8, 125.7], [56.7, 110.6], [52.6, 95.6], [48.6, 81.7], [45.0, 70.0], [41.7, 60.4], [38.4, 51.7], [35.1, 43.9], [32.0, 36.8], [29.1, 30.1], [26.4, 23.9], [24.0, 18.0], [21.9, 12.5], [20.2, 7.8], [18.6, 3.5], [17.3, -0.4], [16.1, -4.2], [15.0, -8.0], [14.0, -12.0], [13.1, -16.3], [12.3, -21.0], [11.7, -25.6], [11.1, -30.1], [10.7, -34.1], [10.3, -37.5], [10.0, -40.0]], "w": 6}, {"pts": [[-38.0, 18.0], [-37.4, 16.5], [-36.6, 14.5], [-35.6, 12.2], [-34.5, 9.6], [-33.3, 6.9], [-32.2, 4.3], [-31.0, 2.0], [-29.7, -0.2], [-28.3, -2.6], [-26.8, -4.9], [-25.3, -7.1], [-24.0, -9.1], [-22.8, -10.8], [-22.0, -12.0]], "w": 3.5}], lagoons: [{"x": 0, "z": -125, "rx": 210.0, "rz": 92.0, "rot": 0, "y": 0.045}], waterPal: { edge: '#6f828a', mid: '#4a6672', center: '#38535f', sA: 'rgba(210,222,228,.2)', sB: 'rgba(255,255,255,.12)' },
  terrain: { photoLum: 0.12, photoSat: 0.4, photoBright: 1.15, photoTint: [0.95, 0.96, 0.98], detail: { sand: PS.forest, gravel: PS.forest2, crack: PS.forest3 } }, forestN: { adult: 90, young: 200, fern: 130, shrub: 90, grass: 0 }, shrubColor: [0.46, 0.56, 0.36],
  herd: { center: { x: 3, z: -8 }, spread: 10, water: { x: 3, z: -31.9, w: 22, fdx: 0, fdz: -1 },
    members: [{ n: 28, id: 'chilesaurus', sizes: [3.45, 3.33, 3.22, 3.1, 2.99, 2.88, 2.76, 2.53, 2.42, 2.3, 2.18, 2.07, 1.84, 1.72, 1.61, 1.49, 1.38, 1.26, 1.15, 1.03, 0.92, 0.8] }] },
  assets: VEG({ adult: 7, young: 12, fern: 55, fern2: 80, pebble: 260, rocks: 50, logs: 8, rock: '#5d5c5a' }),
  welcome: 'Hace unos 147 millones de años, en el Jurásico, aquí un abanico de ríos desembocaba cerca de un mar somero y los volcanes cubrían todo de ceniza gris. Todavía no existían las flores: los bosques eran de coníferas y plantas parecidas a palmeras, con pocos helechos (una interpretación a partir de otras floras de la Patagonia). A lo lejos, el delta llegaba a un mar poco profundo y frío.' });
const WORLD_KEY = PUB[new URLSearchParams(location.search).get('mundo')] ? new URLSearchParams(location.search).get('mundo') : 'portada';
const WORLD = PUB[WORLD_KEY];
const DINOS = [];
// v35 · MODO REALISTA: dinosaurios a su tamaño real (INFO[id].m) y solo 4 por mundo (ahorra GPU). Se activa en la portada y queda guardado.
const REAL = (() => { const q = new URLSearchParams(location.search).get('real'); try { if (q === '1' || q === '0') localStorage.setItem('huellasReal', q); return localStorage.getItem('huellasReal') === '1'; } catch (e) { return q === '1'; } })();
if (WORLD.herd) { const H = WORLD.herd; let n = 0;
  H.members.forEach(m => { const base = ALL_DINOS.find(d => d.id === m.id); let maxL = Math.max(...m.sizes), sizesM = m.sizes;
    let want = m.n ? Math.max(6, Math.round(m.n * Math.max(0.6, QK))) : m.sizes.length;
    if (REAL) {   // 4 individuos (3 grandes y 1 más joven), escalados para que el mayor mida lo que mide la especie de verdad
      const real = ({ atacamatitan: 9, arackar: 7, chilesaurus: 3, gonkoken: 3.8, stegouros: 1.9 })[m.id] || maxL, k = real / maxL, L = m.sizes.length;
      sizesM = [0, 0.15, 0.4, 0.62].map(f => +(m.sizes[Math.min(L - 1, Math.floor(f * (L - 1)))] * k).toFixed(2)); maxL = Math.max(...sizesM); want = 4; }
    const sz = []; for (let i = 0; i < want; i++) sz.push(i < sizesM.length ? sizesM[i] : +(sizesM[i % sizesM.length] * (0.82 + ((i * 37) % 17) / 70)).toFixed(2));
    sz.forEach((L, i) => { const a = n * 2.4 + 0.7, r = 6 + (n % 6) * 2.0;
      DINOS.push(Object.assign({}, base, { file: n < 5 ? base.file : base.file.replace('models/', 'models/lo_'), length: L, roam: 4, herd: true, idx: n, young: L < maxL * 0.5 }, (() => { let x = H.center.x + Math.cos(a) * r, z = H.center.z + Math.sin(a) * r; const dd = Math.hypot(x, z), need = L * 0.7 + 4; if (dd < need) { const k = need / Math.max(dd, 0.1); x *= k; z *= k; } return { x, z }; })())); n++; }); });
  H.count = n; }
const WORLD_RADIUS = 48; // hasta dónde se puede caminar

const THREE = AFRAME.THREE;
const rad = d => d * Math.PI / 180;
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function dinoHome(d) { return d.x !== undefined ? new THREE.Vector3(d.x, 0, d.z) : new THREE.Vector3(Math.sin(rad(d.angle)) * d.dist, 0, -Math.cos(rad(d.angle)) * d.dist); }
