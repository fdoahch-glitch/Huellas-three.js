/* v34 · Lienzo opaco y sin stencil: el navegador no tiene que mezclar el dibujo con la página (menos ancho de banda). ?ctx=0 lo desactiva. */
(function () { try { if (new URLSearchParams(location.search).get('ctx') === '0') return; const gc = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type, attrs) { if (type === 'webgl2' || type === 'webgl' || type === 'experimental-webgl') attrs = Object.assign({}, attrs, { alpha: false, stencil: false }); return gc.call(this, type, attrs); }; } catch (e) { } })();
/* Huellas VR · dinosaurios chilenos
 * Mundos de realidad virtual para celular + visor tipo Cardboard (y también en PC/celular normal).
 *   index.html                 → Valle de Huellas (los 5 dinosaurios)
 *   index.html?mundo=patagonia → Patagonia: delta de río con Stegouros y Gonkoken
 * Para cambiar textos, tamaños o posiciones, edita ALL_DINOS y WORLDS de abajo.
 */

const ALL_DINOS = [
  // length: largo en el mundo (metros) · roam: radio donde pasea · flip: true si camina "de espaldas"
  // angle/dist: posición en el Valle (ángulo desde el frente y metros). En otros mundos se usa WORLDS[..].place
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

const WORLDS = {
  valle: {
    menu: 'Valle de Huellas (los 5 dinosaurios)', title: 'Huellas VR', sub: 'Dinosaurios chilenos en realidad virtual',
    dinos: ['atacamatitan', 'arackar', 'gonkoken', 'chilesaurus', 'stegouros'], dirtZones: true, sky: 'day', ground: { vc: true },
    panorama: 'img/valle.jpg', panoRot: 270, panoShift: 0.12, fog: { color: '#988e78', density: 0.006 },
    hemi: { color: '#ffffff', ground: '#6b8a5a', intensity: 0.55 }, sun: { color: '#fff1d6', intensity: 0.9, pos: '-12 22 10' },
    flora: { araucaria: 55, fern: 40, rock: 40 },
    welcome: 'Mira un punto del suelo para caminar hacia allá. Mira a un dinosaurio para conocerlo.'
  },
  patagonia: {
    menu: 'Patagonia · Stegouros y Gonkoken', title: 'Patagonia', sub: 'Delta de río hace 72 millones de años',
    dinos: ['stegouros', 'gonkoken'],
    place: { stegouros: { x: -12, z: -12.5, roam: 1.8 }, gonkoken: { x: 12, z: -6, roam: 3 } },
    sky: 'sunset', panorama: 'img/patagonia.jpg', panoRot: 270, panoShift: 0.15, fog: { color: '#957a66', density: 0.0058 },
    hemi: { color: '#f3d6e2', ground: '#7fa05a', intensity: 0.85 }, sun: { color: '#ffd2a8', intensity: 0.95, pos: '40 14 -30' },
    ground: { vc: true },
    rivers: [
      { pts: [[-190, -40], [-120, -30], [-70, -26], [-36, -19], [-4, -23], [24, -31], [60, -27], [120, -36], [190, -30]], w: 10 },
      { pts: [[-36, -19], [-26, -9], [-10, -8], [8, -11], [18, -20], [24, -31]], w: 5.5 },
      { pts: [[-190, 42], [-110, 34], [-60, 30], [-20, 35], [30, 30], [75, 40], [190, 34]], w: 8 },
      { pts: [[30, 30], [24, 18], [15, 9]], w: 2.6 },
      { pts: [[-70, -26], [-76, -60], [-60, -95], [-70, -140], [-90, -190]], w: 6 },
    ],
    lagoons: [{ x: -28, z: 14, rx: 7, rz: 4.5, rot: 0.3 }, { x: 42, z: -4, rx: 8, rz: 5, rot: -0.2 }, { x: 13, z: 8, rx: 3.5, rz: 2.2, rot: 0.1 }],
    bars: [{ x: -45, z: -21, rx: 6, rz: 1.8, rot: 0.1 }, { x: 40, z: -30, rx: 7, rz: 2, rot: -0.1 }, { x: 4, z: -24.5, rx: 5, rz: 1.5, rot: 0.1 }, { x: -85, z: 36, rx: 6, rz: 1.6, rot: 0 }, { x: 60, z: 37, rx: 5, rz: 1.5, rot: 0.15 }],
    flora: { araucaria: 30, conifer: 42, palm: 34, fern: 170, shrub: 90, grass: 260, rock: 25 },
    welcome: 'Estás en un delta de río de la Patagonia. Mira el suelo para caminar y busca a Stegouros y Gonkoken.'
  }
};

WORLDS.aysen = {
  menu: 'Jurásico · Chilesaurus (Aysén)', title: 'Jurásico · Aysén', sub: 'Río trenzado hace 147 millones de años',
  dinos: ['chilesaurus'], place: { chilesaurus: { x: 8, z: -6, roam: 3 } },
  sky: 'haze', panorama: 'img/aysen.jpg', panoRot: 270, panoShift: 0.12, fog: { color: '#b7ad95', density: 0.0062 },
  hemi: { color: '#ece6d4', ground: '#8a8570', intensity: 0.95 }, sun: { color: '#fff0cc', intensity: 0.85, pos: '30 30 -20' },
  ground: { vc: true, gray: true, colors: { A: '#a9a498', B: '#948f83', Y: '#98a070', M: '#7a776f' } },
  waterPal: { edge: '#d9d2bd', mid: '#c6c6b3', center: '#b3b8ab', sA: 'rgba(255,248,225,.55)', sB: 'rgba(255,255,255,.4)' },
  bankColor: '#9f9b90', barColor: '#a4a197',
  rivers: [
    { pts: [[-190, -48], [-120, -40], [-70, -30], [-30, -24], [10, -28], [50, -36], [100, -34], [190, -44]], w: 16 },
    { pts: [[-70, -30], [-52, -19], [-30, -14], [-8, -15], [14, -20], [30, -30], [50, -36]], w: 7 },
    { pts: [[-40, -24], [-20, -31], [0, -39], [22, -45], [50, -36]], w: 5 },
    { pts: [[-190, 38], [-110, 30], [-50, 28], [0, 34], [60, 30], [120, 40], [190, 32]], w: 12 },
    { pts: [[0, 34], [-6, 21], [-3, 13]], w: 3 },
  ],
  lagoons: [],
  bars: [{ x: -35, z: -17, rx: 14, rz: 3.5, rot: 0.1 }, { x: 5, z: -24, rx: 16, rz: 4, rot: -0.05 }, { x: 45, z: -32, rx: 13, rz: 3, rot: 0.1 }, { x: -85, z: -34, rx: 15, rz: 4, rot: 0 }, { x: 30, z: 31, rx: 14, rz: 3.2, rot: 0.05 }, { x: -60, z: 29, rx: 12, rz: 3, rot: 0 }, { x: 100, z: -36, rx: 12, rz: 3, rot: 0 }],
  flora: { pine: 34, cycad: 40, fern: 150, horsetail: 70, log: 22, rock: 70, shrub: 25 }, rockColor: '#4a4745',
  welcome: 'Estás en un río trenzado del Jurásico, en el sur de Chile. Mira el suelo para caminar y busca a Chilesaurus.'
};

WORLDS.arackar = {
  menu: 'Atacama · Arackar (valle húmedo)', title: 'Atacama · Arackar', sub: 'Cuenca con volcanes hace unos 66 millones de años',
  dinos: ['arackar'], place: { arackar: { x: -12, z: -4, roam: 2.5 } },
  sky: 'warm', panorama: 'img/arackar.jpg', panoRot: 270, panoShift: 0.15, fog: { color: '#c46f46', density: 0.0045 },
  hemi: { color: '#cfe0ff', ground: '#a8805a', intensity: 0.85 }, sun: { color: '#ffc890', intensity: 1.15, pos: '-35 14 20' },
  ground: { vc: true, plain: true, mudRange: 11, mudStrength: 0.95, colors: { A: '#86b552', B: '#6ea244', Y: '#a3c25c', M: '#d3994f' } },
  waterPal: { edge: '#a9cdc9', mid: '#68a5b8', center: '#4f93b3', sA: 'rgba(252,205,150,.5)', sB: 'rgba(255,255,255,.35)' },
  bankColor: '#d9ad74', barColor: '#d6aa70',
  rivers: [
    { pts: [[-190, -62], [-120, -46], [-62, -29], [-22, -20]], w: 7 },
    { pts: [[22, -20], [62, -30], [120, -48], [190, -62]], w: 7 },
    { pts: [[-190, 46], [-100, 38], [-30, 44], [40, 40], [120, 48], [190, 40]], w: 9 },
  ],
  lagoons: [{ x: 0, z: -18, rx: 18, rz: 9.5, rot: 0.05 }, { x: -42, z: 20, rx: 9, rz: 5, rot: 0.3 }, { x: 52, z: 18, rx: 10, rz: 6, rot: -0.2 }],
  bars: [],
  flora: { araucaria: 36, conifer: 60, cycad: 22, fern: 150, shrub: 40, blossom: 18, flowers: 45, reed: 130, waterRock: 34, rock: 40, rockScale: 1.4 }, rockColor: '#9a8472',
  welcome: 'Estás junto a una laguna del Atacama cuando era un valle húmedo y verde. Mira el suelo para caminar y busca a Arackar.'
};

WORLDS.atacamatitan = {
  menu: 'Atacama · Atacamatitan (río y cerros rojos)', title: 'Atacama · Atacamatitan', sub: 'Río y cerros rojos del Cretácico superior',
  dinos: ['atacamatitan'], place: { atacamatitan: { x: -20, z: -5, roam: 4 } },
  sky: 'clear', panorama: 'img/atacamatitan.jpg', panoRot: 270, fog: { color: '#c98f55', density: 0.004 },
  hemi: { color: '#d8e6ff', ground: '#c07a4a', intensity: 0.85 }, sun: { color: '#fff0cc', intensity: 1.35, pos: '-35 22 20' },
  ground: { vc: true, plain: true, mudRange: 8, mudStrength: 0.5, colors: { A: '#cf703d', B: '#bb5c31', Y: '#d98c40', M: '#a85632' } },
  waterPal: { edge: '#d9c59b', mid: '#93b3b4', center: '#6f9fae', sA: 'rgba(255,215,150,.5)', sB: 'rgba(255,255,255,.3)' },
  bankColor: '#c9915a', barColor: '#c98a58',
  rivers: [
    { pts: [[-190, -35], [-120, -26], [-70, -14], [-35, -16], [0, -22], [40, -18], [80, -26], [130, -38], [190, -48]], w: 18 },
    { pts: [[-35, -16], [-20, -31], [10, -35], [40, -18]], w: 6 },
    { pts: [[-190, 44], [-100, 36], [-30, 42], [40, 38], [120, 46], [190, 38]], w: 10 },
  ],
  lagoons: [],
  bars: [{ x: 8, z: -27, rx: 16, rz: 3.2, rot: 0.05 }, { x: -60, z: -17, rx: 10, rz: 3, rot: 0.2 }, { x: 70, z: -24, rx: 11, rz: 3, rot: -0.1 }, { x: -50, z: 38, rx: 12, rz: 3, rot: 0 }, { x: 60, z: 40, rx: 10, rz: 2.6, rot: 0.1 }],
  flora: { conifer: 26, fern: 20, shrub: 35, reed: 40, rock: 0, riverRock: 0 }, rockColor: '#b8704c',
  assets: [
    { file: 'models/env/cerro_desierto.glb', n: 11, size: [70, 120], squash: 1.9, sink: 0.12, bright: 1.6, tint: '#ffb090', water: -1, keep: 0, rMin: 85, rMax: 125 },
    { file: 'models/env/rock_09.glb', n: 55, size: [0.9, 2.6], sink: 0.15, squash: 2.2, tilt: 0.2, bright: 2.2, tint: '#ffd8c0', water: 0.4, rMax: 42 },
    { file: 'models/env/rock_07.glb', n: 90, size: [0.5, 1.8], sink: 0.12, squash: 1.6, tilt: 0.25, tint: '#e8b090', bright: 1.8, water: 0.4, rMax: 36 },
    { file: 'models/env/rock_09.glb', n: 160, size: [0.3, 0.9], sink: 0.15, squash: 1.8, tint: '#f0c0a0', bright: 2, band: [0.2, 5], rMax: 60 },
    { file: 'models/env/fern_02.glb', n: 140, size: [1.8, 3.2], bright: 1.25, water: 0.8, keep: 1.5, rMax: 32 },
    { file: 'models/env/dead_tree_trunk_02.glb', n: 9, size: [3.5, 6], sink: 0.1, water: 1.5, keep: 2, rMax: 40 }
  ],
  welcome: 'Estás en un río de poca agua entre cerros rojos del norte de Chile. Mira el suelo para caminar y busca a Atacamatitan.'
};

// Atacamatitan sobre una maqueta de terreno real (Tripo): relieve, laderas y dinosaurio apoyado en el suelo
WORLDS.atacama3d = Object.assign({}, WORLDS.atacamatitan, {
  menu: 'Mundo 1 · Atacamatitan (terreno 3D)', title: 'Atacama · Atacamatitan', sub: 'Desierto y río del Cretácico superior',
  place: { atacamatitan: { x: -10, z: -12, roam: 4 } },
  fog: { color: '#c98f55', density: 0.0055 },
  terrain: { detail: { sand: { d: 'img/tex_sand_d.jpg', n: 'img/tex_sand_n.jpg', mean: [0.2189, 0.1009, 0.0608], size: 3 }, gravel: { d: 'img/tex_gravel_d.jpg', mean: [0.3248, 0.1742, 0.0867], size: 2.5 }, crack: { d: 'img/tex_crack_d.jpg', mean: [0.1307, 0.0694, 0.0343], size: 2 } }, height: 'img/mundo1_h.png', color: 'img/mundo1_c.jpg', sides: { E: 'img/mundo1_sE.jpg', W: 'img/mundo1_sW.jpg', N: 'img/mundo1_sN.jpg', S: 'img/mundo1_sS.jpg' }, meta: [-0.4106141, 0.4106141, -0.4926148, 0.4926148, 0, 0.3040009], width: 150, tint: '#ffffff', bright: 1.1 },
  flora: {},
  assets: [
    { file: 'models/env/rock_09.glb', n: 30, size: [0.9, 2.6], sink: 0.15, squash: 2.2, tilt: 0.2, bright: 2.2, tint: '#ffd8c0', rMax: 70 },
    { file: 'models/env/rock_07.glb', n: 40, size: [0.5, 1.8], sink: 0.12, squash: 1.6, tilt: 0.25, tint: '#e8b090', bright: 1.8, rMax: 70 },
    { file: 'models/env/rock_09.glb', n: 70, size: [0.3, 0.9], sink: 0.15, squash: 1.8, tint: '#f0c0a0', bright: 2, rMax: 70 },
    { file: 'models/env/dead_tree_trunk_02.glb', n: 4, size: [3.5, 6], sink: 0.1, keep: 3, rMax: 60 }
  ],
  welcome: 'Estás en un valle del desierto de Atacama, hace unos 70 millones de años. Mira el suelo para caminar y busca a Atacamatitan.'
});
delete WORLDS.atacama3d.rivers; delete WORLDS.atacama3d.lagoons; delete WORLDS.atacama3d.bars; delete WORLDS.atacama3d.hills;

// Mundo 1 con panorama fotográfico 360 (Gemini) + suelo con texturas reales + rocas y helechos reales cerca
WORLDS.atacama360 = Object.assign({}, WORLDS.atacama3d, {
  menu: 'Mundo 1 · Atacamatitan (foto 360)', panorama: 'img/atacama360.jpg', panoRot: 270, panoShift: 0,
  fog: { color: '#876d44', density: 0.002 },
  terrain: { detail: { sand: { d: 'img/tex_gsand_d.jpg', n: 'img/tex_gsand_n.jpg', mean: [0.2967, 0.163, 0.0736], size: 2.6 }, gravel: { d: 'img/tex_rterr_d.jpg', mean: [0.0959, 0.0619, 0.0284], size: 3.4 }, crack: { d: 'img/tex_tiger_d.jpg', mean: [0.1782, 0.0939, 0.0561], size: 2.8 } }, center: true, height: 'img/atacama360_h.png', color: 'img/atacama360_c.jpg', meta: [-0.5, 0.5, -0.5, 0.5, 0, 0.003], width: 300, tint: '#ffffff', bright: 1.15, fade: [12, 40] },
  place: { atacamatitan: { x: 6, z: -12, roam: 5 } },
  herd: { id: 'atacamatitan', sizes: [13, 11.5, 10, 7.5, 5.5], center: { x: 6, z: -12 }, spread: 9, water: { x: 32, z: -6, w: 16 } },
  assets: [
    { file: 'models/env/rock_09.glb', n: 14, size: [0.9, 2.2], sink: 0.15, squash: 2, tilt: 0.2, bright: 2.2, tint: '#ffd8c0', rMax: 40, keep: 3 },
    { file: 'models/env/rock_07.glb', n: 24, size: [0.4, 1.4], sink: 0.12, squash: 1.6, tilt: 0.25, tint: '#e8b090', bright: 1.8, rMax: 40, keep: 3 },
    { file: 'models/env/rock_09.glb', n: 50, size: [0.25, 0.7], sink: 0.15, squash: 1.8, tint: '#f0c0a0', bright: 2, rMax: 45 },
    { file: 'models/env/fern_02.glb', n: 40, size: [1.2, 2.2], bright: 1.2, keep: 2, rMax: 38 }
  ],
  welcome: 'Estás en un valle del desierto de Atacama, junto a un río. Mira el suelo para caminar y busca a Atacamatitan.'
});

// Valle de los cinco dinosaurios sobre la maqueta del valle con río
WORLDS.valle3d = Object.assign({}, WORLDS.valle, {
  menu: 'Valle de Huellas (prueba 3D)', title: 'Huellas VR 3D', sub: 'Los 5 dinosaurios en un valle',
  terrain: { height: 'img/valle_h.png', color: 'img/valle_c.jpg', meta: [-0.4045716, 0.4045716, -0.4901887, 0.4901887, 0, 0.4671936], width: 190, tint: '#ffffff', bright: 1.1 },
  flora: {},
  assets: [
    { file: 'models/env/fern_02.glb', n: 150, size: [1.6, 3], bright: 1.2, keep: 1.5, rMax: 80 },
    { file: 'models/env/rock_09.glb', n: 50, size: [0.9, 2.6], sink: 0.15, squash: 2.2, tilt: 0.2, bright: 2, tint: '#d8d4c8', rMax: 80 },
    { file: 'models/env/rock_07.glb', n: 80, size: [0.5, 1.8], sink: 0.12, squash: 1.6, tilt: 0.25, bright: 1.6, rMax: 80 },
    { file: 'models/env/dead_tree_trunk_02.glb', n: 8, size: [3.5, 6], sink: 0.1, keep: 3, rMax: 70 }
  ],
  welcome: 'Mira un punto del suelo para caminar hacia allá. Mira a un dinosaurio para conocerlo.'
});

/* ===== Mundos publicados: portada + un mundo por dinosaurio =====
 * (arriba quedan datos antiguos "legacy" que ya no se usan en el menú) */
const W360 = WORLDS.atacama360;
const GROUND_HUMID = { sand: { d: 'img/tex_grass_d.jpg', n: 'img/tex_gsand_n.jpg', mean: [0.0826, 0.0784, 0.0135], size: 3 }, gravel: { d: 'img/tex_rterr_d.jpg', mean: [0.0959, 0.0619, 0.0284], size: 3.4 }, crack: { d: 'img/tex_gsand_d.jpg', mean: [0.2967, 0.163, 0.0736], size: 2.8 } };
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
PUB.portada = Object.assign({}, W360, { hub: true, title: 'Huellas', sub: 'por Marité Villablanca', dinos: [], place: {}, herd: null,
  assets: W360.assets.slice(0, 3).map(a => Object.assign({}, a, { n: Math.round(a.n * 0.6) })), welcome: '' });
const TXD = { redsand: { d: 'img/tex_sand_d.jpg', n: 'img/tex_sand_n.jpg', mean: [0.2189, 0.1009, 0.0608], size: 2.4 }, red: { d: 'img/tx_redplants_d.jpg', n: 'img/tx_redplants_n.jpg', mean: [0.1399, 0.0985, 0.0352], size: 2.6 },
  dirt: { d: 'img/tx_dirt_d.jpg', n: 'img/tx_dirt_n.jpg', mean: [0.1534, 0.1081, 0.0612], size: 3 },
  stones: { d: 'img/tx_stones_d.jpg', n: 'img/tx_stones_n.jpg', mean: [0.1996, 0.1575, 0.1093], size: 2.2 },
  leaves: { d: 'img/tx_leaves_d.jpg', n: 'img/tx_leaves_n.jpg', mean: [0.2, 0.1183, 0.0443], size: 2.4 },
  crack: { d: 'img/tex_crack_d.jpg', mean: [0.2, 0.12, 0.08], size: 3.2 }, gsand: { d: 'img/tex_gsand_d.jpg', mean: [0.2967, 0.163, 0.0736], size: 2.2 } };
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
const POSTER_SPOTS = [ // recuadros sobre img/portada.jpg (fracciones x0,x1,y0,y1) → mundo
  { name: 'Stegouros', world: 'stegouros', b: [0.045, 0.088, 0.577, 0.741] },
  { name: 'Gonkoken', world: 'patagonia', b: [0.117, 0.32, 0.472, 0.755] },
  { name: 'Chilesaurus', world: 'aysen', b: [0.372, 0.44, 0.546, 0.78] },
  { name: 'Arackar', world: 'arackar', b: [0.507, 0.66, 0.404, 0.728] },
  { name: 'Atacamatitan', world: 'atacamatitan', b: [0.667, 0.855, 0.327, 0.707] }
];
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
          if (!fb || fb.image.width !== w || fb.image.height !== h) { if (fb) fb.dispose(); fb = new THREE.FramebufferTexture(w, h); mat.uniforms.tD.value = fb; mat.uniforms.uPx.value.set(1 / w, 1 / h); }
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
