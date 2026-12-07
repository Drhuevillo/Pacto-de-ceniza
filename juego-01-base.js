/* ============================================================================
 * juego-01-base.js  ·  Base del motor
 * ----------------------------------------------------------------------------
 * Constantes, canvas, proyección isométrica, helpers matemáticos y esqueletos (RIGS).
 *
 * Forma parte del juego (juego.html). Los archivos juego-NN-*.js se cargan EN
 * ORDEN y comparten el mismo ámbito global: lo declarado en uno se puede usar
 * en los siguientes (y las funciones, en cualquiera una vez cargado todo).
 *
 * Declaraciones de este archivo:
 *   DATA, cv, camA, proj, ctr, rnd, elo, dv, mir, IM, RIGS
 * ============================================================================ */

/** Mapa clave → ruta de imagen (assets/…) de héroes, enemigos, fondos y fx. Se precargan al arrancar (ver bootstrap al final de juego-21). */
const DATA = {
  xio: "assets/eec401660cecd79f.webp",
  eld: "assets/ac06bcc307841199.webp",
  boss: "assets/e1f58edf0411cb4b.webp",
  m_slime: "assets/e984ab3523debe44.webp",
  m_espectro: "assets/2cf548b99931670d.webp",
  m_minotauro: "assets/f002822fbaedda42.webp",
  m_demonio_menor: "assets/9a889eb5d852501d.webp",
  h7: "assets/7f06f825a9c06f27.webp",
  m_lobo: "assets/46c514299b8c8b53.webp",
  m_cerdo: "assets/0666d844d2be1abc.webp",
  kn: "assets/33bccf8455defa36.webp",
  bg: "assets/2b10669cb7d13e21.jpg",
  h0: "assets/5ce7b9996c73616f.webp",
  h1: "assets/6c1b6431adda2088.webp",
  h2: "assets/240315a0f2d39fbe.webp",
  h3: "assets/683feb92f9b4dabc.webp",
  h4: "assets/e7f52a3ecf441343.webp",
  h5: "assets/d3ad8c6b574cca94.webp",
  s0: "assets/c7e3d49340af5c70.webp",
  s1: "assets/c7e3d49340af5c70.webp",
  s2: "assets/c7e3d49340af5c70.webp",
  s3: "assets/c7e3d49340af5c70.webp",
  s4: "assets/c7e3d49340af5c70.webp",
  s5: "assets/c7e3d49340af5c70.webp",
  top: "assets/a383d86f777657e8.jpg",
  bot: "assets/09b2304f6f7c15a1.jpg",
  h6: "assets/2f66a48dee9a0b63.webp",
  // v104: Fray Lazarus (cuerpo con llamas, capa de llamas para animar y retrato grande)
  h8: "assets/85243f7310c857d7.webp",
  h8f: "assets/292e629915b7bf3a.webp",
  h8v: "assets/64e98093728cefc4.webp",
  // v104: bandidos, los Cuervos Rojos (miran a la izquierda, como los enemigos)
  bd_maton: "assets/0c6031a925804c92.webp",
  bd_matona: "assets/d14d07cbba04faa7.webp",
  bd_arquero: "assets/546f0b027df97121.webp",
  bd_arquera: "assets/17ba06738e840584.webp",
  bd_cuchillero: "assets/ef8620ca06d1b1c9.webp",
  bd_cuchillera: "assets/3fefadd1b8a5be5b.webp",
  // v106: Ondra Garra Blanca, la gigante (1,73 veces una humana) y su retrato grande
  h9: "assets/98ba9debe48ef177.webp",
  h9v: "assets/083600d8abb5869a.webp",
  // v105: slime mujer. Nombre FIJO para poder cambiar el dibujo a mano (PNG 1280x1984, mirando a la izquierda)
  m_slime_f: "assets/slime_mujer.png",
};
let S = 0.68;
const W = 1408,
  H = 779,
  TW = 141,
  TH = 70.5,
  N = 10,
  OX = 704,
  OY = 81;
/** Canvas principal (1408×779) y su contexto 2D `g`. */
const cv = document.getElementById("c"),
  g = cv.getContext("2d");
cv.width = W;
cv.height = H;
g.imageSmoothingEnabled = false;
const $ = (id) => document.getElementById(id);
let camA = 0,
  camBusy = false,
  camX = 0,
  camY = 0,
  camZ = 1,
  stg = 1;
try {
  window.parent.document.body.classList.remove("fs");
} catch (_) {}
/** Proyección isométrica: coordenadas virtuales de tablero → píxeles de pantalla (aplica rotación de cámara camA y desplazamiento camX/camY). */
const proj = (vx, vy) => {
  const c = Math.cos(camA),
    s = Math.sin(camA),
    X = vx * c - vy * s,
    Y = vx * s + vy * c;
  return { x: OX + ((X - Y) * TW) / 2 + camX, y: OY + (N * TH) / 2 + ((X + Y) * TH) / 2 + camY };
};
/** Centro en píxeles de la celda (col, fila) del tablero. */
const ctr = (c, r) => proj(c + 0.5 - N / 2, r + 0.5 - N / 2);
/** Aleatorios: rnd = decimal en [a,b); ri = entero en [a,b]; ease = suavizado cuadrático. */
const rnd = (a, b) => a + Math.random() * (b - a),
  ri = (a, b) => Math.floor(rnd(a, b + 1)),
  ease = (p) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);
/** Suavizado elástico (rebote) para animaciones. */
const elo = (p) =>
  p <= 0 ? 0 : p >= 1 ? 1 : Math.pow(2, -10 * p) * Math.sin((p * 10 - 0.75) * 2.0944) + 1;
/** Vector unitario entre dos puntos {x,y,s,L}; s = ±1 para espejar según el lado. */
const dv = (A, B) => {
  const x = B.x - A.x,
    y = B.y - A.y,
    L = Math.hypot(x, y) || 1;
  return { x: x / L, y: y / L, s: x >= 0 ? 1 : -1, L };
};
/** Espeja un ángulo según el lado (s>0 no cambia). near = desplazamiento fraccional entre dos puntos. */
const mir = (a, s) => (s > 0 ? a : Math.PI - a),
  near = (A, B, f) => ({ ox: (B.x - A.x) * f, oy: (B.y - A.y) * f });
/** Imágenes ya cargadas (IM[clave]); tws = tweens activos; RIG = rigs construidos; MG = margen. */
const IM = {},
  tws = [],
  RIG = {},
  MG = 90;
/** Esqueletos de los héroes: huesos en coordenadas de la imagen original (pv = pivote, a/b = extremos, r = radio, t = tipo, sd = lado L/R). normSizes() los escala. */
const RIGS = {
  h0: {
    bones: [
      { n: "hips", p: -1, pv: [100, 178], a: [100, 178], b: [100, 150], r: 30, t: "hips", sd: "" },
      { n: "torso", p: 0, pv: [100, 150], a: [100, 150], b: [102, 92], r: 38, t: "torso", sd: "" },
      { n: "head", p: 1, pv: [102, 92], a: [102, 92], b: [100, 18], r: 34, t: "head", sd: "" },
      { n: "uAL", p: 1, pv: [55, 90], a: [55, 90], b: [38, 132], r: 16, t: "u", sd: "L" },
      { n: "fAL", p: 3, pv: [38, 132], a: [38, 132], b: [32, 178], r: 16, t: "f", sd: "L" },
      { n: "uAR", p: 1, pv: [133, 85], a: [133, 85], b: [127, 140], r: 16, t: "u", sd: "R" },
      { n: "fAR", p: 5, pv: [127, 140], a: [127, 140], b: [112, 186], r: 16, t: "f", sd: "R" },
      { n: "thL", p: 0, pv: [75, 185], a: [75, 185], b: [45, 238], r: 22, t: "t", sd: "L" },
      { n: "shL", p: 7, pv: [45, 238], a: [45, 238], b: [18, 300], r: 20, t: "sh", sd: "L" },
      { n: "thR", p: 0, pv: [122, 185], a: [122, 185], b: [118, 248], r: 22, t: "t", sd: "R" },
      { n: "shR", p: 9, pv: [118, 248], a: [118, 248], b: [130, 297], r: 20, t: "sh", sd: "R" },
      { n: "wR", p: 6, pv: [112, 186], a: [45, 180], b: [150, 195], r: 22, t: "w", sd: "R" },
    ],
  },
  h1: {
    bones: [
      { n: "hips", p: -1, pv: [110, 185], a: [110, 185], b: [110, 160], r: 60, t: "hips", sd: "" },
      { n: "torso", p: 0, pv: [110, 160], a: [110, 160], b: [110, 88], r: 38, t: "torso", sd: "" },
      { n: "head", p: 1, pv: [110, 88], a: [110, 88], b: [108, 38], r: 34, t: "head", sd: "" },
      { n: "uAL", p: 1, pv: [65, 92], a: [65, 92], b: [60, 118], r: 16, t: "u", sd: "L" },
      { n: "fAL", p: 3, pv: [60, 118], a: [60, 118], b: [42, 120], r: 16, t: "f", sd: "L" },
      { n: "uAR", p: 1, pv: [137, 95], a: [137, 95], b: [147, 135], r: 16, t: "u", sd: "R" },
      { n: "fAR", p: 5, pv: [147, 135], a: [147, 135], b: [157, 175], r: 16, t: "f", sd: "R" },
      { n: "thL", p: 0, pv: [92, 190], a: [92, 190], b: [88, 238], r: 22, t: "t", sd: "L" },
      { n: "shL", p: 7, pv: [88, 238], a: [88, 238], b: [84, 285], r: 20, t: "sh", sd: "L" },
      { n: "thR", p: 0, pv: [128, 190], a: [128, 190], b: [128, 242], r: 22, t: "t", sd: "R" },
      { n: "shR", p: 9, pv: [128, 242], a: [128, 242], b: [125, 290], r: 20, t: "sh", sd: "R" },
      { n: "wL", p: 4, pv: [42, 120], a: [28, 40], b: [78, 288], r: 14, t: "w", sd: "L" },
    ],
  },
  h2: {
    bones: [
      { n: "hips", p: -1, pv: [87, 130], a: [87, 130], b: [87, 107], r: 30, t: "hips", sd: "" },
      { n: "torso", p: 0, pv: [87, 107], a: [87, 107], b: [87, 57], r: 38, t: "torso", sd: "" },
      { n: "head", p: 1, pv: [87, 57], a: [87, 57], b: [85, 0], r: 34, t: "head", sd: "" },
      { n: "uAL", p: 1, pv: [63, 68], a: [63, 68], b: [50, 100], r: 16, t: "u", sd: "L" },
      { n: "fAL", p: 3, pv: [50, 100], a: [50, 100], b: [30, 133], r: 16, t: "f", sd: "L" },
      { n: "uAR", p: 1, pv: [113, 68], a: [113, 68], b: [128, 105], r: 16, t: "u", sd: "R" },
      { n: "fAR", p: 5, pv: [128, 105], a: [128, 105], b: [132, 142], r: 16, t: "f", sd: "R" },
      { n: "thL", p: 0, pv: [66, 135], a: [66, 135], b: [58, 182], r: 22, t: "t", sd: "L" },
      { n: "shL", p: 7, pv: [58, 182], a: [58, 182], b: [43, 223], r: 20, t: "sh", sd: "L" },
      { n: "thR", p: 0, pv: [108, 135], a: [108, 135], b: [115, 190], r: 22, t: "t", sd: "R" },
      { n: "shR", p: 9, pv: [115, 190], a: [115, 190], b: [127, 230], r: 20, t: "sh", sd: "R" },
      { n: "wL", p: 4, pv: [30, 133], a: [28, 166], b: [8, 52], r: 12, t: "w", sd: "L" },
    ],
  },
  h3: {
    bones: [
      { n: "hips", p: -1, pv: [117, 147], a: [117, 147], b: [120, 133], r: 42, t: "hips", sd: "" },
      { n: "torso", p: 0, pv: [120, 133], a: [120, 133], b: [118, 73], r: 38, t: "torso", sd: "" },
      { n: "head", p: 1, pv: [118, 73], a: [118, 73], b: [118, 25], r: 34, t: "head", sd: "" },
      { n: "uAL", p: 1, pv: [67, 82], a: [67, 82], b: [45, 118], r: 16, t: "u", sd: "L" },
      { n: "fAL", p: 3, pv: [45, 118], a: [45, 118], b: [33, 152], r: 16, t: "f", sd: "L" },
      { n: "uAR", p: 1, pv: [143, 77], a: [143, 77], b: [153, 123], r: 16, t: "u", sd: "R" },
      { n: "fAR", p: 5, pv: [153, 123], a: [153, 123], b: [157, 163], r: 16, t: "f", sd: "R" },
      { n: "thL", p: 0, pv: [90, 170], a: [90, 170], b: [60, 210], r: 22, t: "t", sd: "L" },
      { n: "shL", p: 7, pv: [60, 210], a: [60, 210], b: [37, 277], r: 20, t: "sh", sd: "L" },
      { n: "thR", p: 0, pv: [127, 170], a: [127, 170], b: [122, 228], r: 22, t: "t", sd: "R" },
      { n: "shR", p: 9, pv: [122, 228], a: [122, 228], b: [130, 262], r: 20, t: "sh", sd: "R" },
      { n: "wL", p: 4, pv: [33, 152], a: [33, 155], b: [120, 283], r: 14, t: "w", sd: "L" },
    ],
  },
  h4: {
    bones: [
      { n: "hips", p: -1, pv: [103, 163], a: [103, 163], b: [103, 107], r: 30, t: "hips", sd: "" },
      { n: "torso", p: 0, pv: [103, 107], a: [103, 107], b: [97, 33], r: 38, t: "torso", sd: "" },
      { n: "head", p: 1, pv: [97, 33], a: [97, 33], b: [100, 0], r: 34, t: "head", sd: "" },
      { n: "uAL", p: 1, pv: [53, 42], a: [53, 42], b: [30, 90], r: 16, t: "u", sd: "L" },
      { n: "fAL", p: 3, pv: [30, 90], a: [30, 90], b: [23, 147], r: 16, t: "f", sd: "L" },
      { n: "uAR", p: 1, pv: [130, 48], a: [130, 48], b: [135, 100], r: 16, t: "u", sd: "R" },
      { n: "fAR", p: 5, pv: [135, 100], a: [135, 100], b: [140, 150], r: 16, t: "f", sd: "R" },
      { n: "thL", p: 0, pv: [77, 160], a: [77, 160], b: [63, 200], r: 22, t: "t", sd: "L" },
      { n: "shL", p: 7, pv: [63, 200], a: [63, 200], b: [33, 257], r: 20, t: "sh", sd: "L" },
      { n: "thR", p: 0, pv: [120, 170], a: [120, 170], b: [113, 223], r: 22, t: "t", sd: "R" },
      { n: "shR", p: 9, pv: [113, 223], a: [113, 223], b: [120, 250], r: 20, t: "sh", sd: "R" },
      { n: "wL", p: 4, pv: [23, 147], a: [20, 160], b: [83, 283], r: 12, t: "w", sd: "L" },
      { n: "wR", p: 6, pv: [140, 150], a: [160, 75], b: [160, 235], r: 34, t: "w", sd: "R" },
    ],
  },
  h5: {
    bones: [
      { n: "hips", p: -1, pv: [180, 390], a: [180, 390], b: [180, 300], r: 187, t: "hips", sd: "" },
      { n: "torso", p: 0, pv: [180, 300], a: [180, 300], b: [168, 170], r: 99, t: "torso", sd: "" },
      { n: "head", p: 1, pv: [168, 170], a: [168, 170], b: [170, 40], r: 88, t: "head", sd: "" },
      { n: "uAL", p: 1, pv: [105, 215], a: [105, 215], b: [68, 295], r: 42, t: "u", sd: "L" },
      { n: "fAL", p: 3, pv: [68, 295], a: [68, 295], b: [55, 420], r: 42, t: "f", sd: "L" },
      { n: "uAR", p: 1, pv: [245, 215], a: [245, 215], b: [275, 310], r: 42, t: "u", sd: "R" },
      { n: "fAR", p: 5, pv: [275, 310], a: [275, 310], b: [310, 415], r: 42, t: "f", sd: "R" },
      { n: "thL", p: 0, pv: [140, 420], a: [140, 420], b: [118, 525], r: 57, t: "t", sd: "L" },
      { n: "shL", p: 7, pv: [118, 525], a: [118, 525], b: [90, 700], r: 52, t: "sh", sd: "L" },
      { n: "thR", p: 0, pv: [215, 420], a: [215, 420], b: [228, 540], r: 57, t: "t", sd: "R" },
      { n: "shR", p: 9, pv: [228, 540], a: [228, 540], b: [240, 695], r: 52, t: "sh", sd: "R" },
      { n: "wL", p: 4, pv: [55, 420], a: [50, 425], b: [25, 640], r: 26, t: "w", sd: "L" },
      { n: "wR", p: 6, pv: [310, 415], a: [312, 420], b: [312, 640], r: 36, t: "w", sd: "R" },
    ],
  },
};
