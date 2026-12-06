/* ============================================================================
 * juego-05-estado.js  ·  Estado de la partida
 * ----------------------------------------------------------------------------
 * Listas globales de unidades y efectos, y arranque (init).
 *
 * Forma parte del juego (juego.html). Los archivos juego-NN-*.js se cargan EN
 * ORDEN y comparten el mismo ámbito global: lo declarado en uno se puede usar
 * en los siguientes (y las funciones, en cualquiera una vez cargado todo).
 *
 * Declaraciones de este archivo:
 *   HC, U, fx, mk, mk0, init
 * ============================================================================ */
/** Celdas iniciales (col,fila) de los héroes (HC) y de los enemigos (EC). */
const HC = [
    [1, 5],
    [0, 7],
    [1, 7],
    [0, 5],
    [1, 6],
    [0, 8],
    [0, 4],
  ],
  EC = [
    [5, 0],
    [4, 1],
    [5, 2],
    [4, 2],
    [5, 3],
    [4, 0],
  ];
/** Lista de unidades en el tablero (aliados, enemigos, jefes). */
let U = [],
  turn = 1,
  phase = "player",
  sel = null,
  mode = null,
  reachM = null,
  tg = [],
  busy = false,
  over = false,
  banner = null,
  shake = 0,
  zm = 0,
  flashA = 0,
  flashC = "255,255,255";
/** Lista de efectos visuales activos (partículas, anillos, proyectiles…). */
const fx = [],
  fl = [];
/** Crea una unidad con sus estadísticas (nombre, imagen, equipo, HP, ATQ, DEF, mov, rango). */
function mk(name, img, team, hp, atk, def, mov, rng, p) {
  const u = mk0(name, img, team, hp, atk, def, mov, rng, p);
  u.rc = u.rig ? u.rig.rc : null;
  if (team === 1 || team === 2) genAsignar(u); // v99: enemigos 50/50, identidades fijas en GEN_FIJO
  return u;
}
function mk0(name, img, team, hp, atk, def, mov, rng, p) {
  return {
    name,
    img,
    team,
    hp,
    mhp: hp,
    atk,
    def,
    mov,
    rng,
    c: p[0],
    r: p[1],
    done: false,
    alive: true,
    healer: img === "h1",
    wp: team ? null : (WP[img] || [Z0]).slice(),
    wi: 0,
    acc: [],
    ai: -1,
    pot: team ? 0 : 3,
    cd: 0,
    line: !team && (img === "h2" || img === "h5"),
    ox: 0,
    oy: 0,
    shx: 0,
    rot: 0,
    scx: 1,
    scy: 1,
    lift: 0,
    pv: 0,
    tint: null,
    alpha: 1,
    ph: rnd(0, 6),
    rig: RIG[img] || null,
    pose: Object.assign({}, POSE0),
    face: team ? -1 : 1,
    hot: 0,
    rkey: -1,
    rc: null,
  };
}
/** Arranca/reinicia la partida: coloca héroes, enemigos y props. */
function init() {
  hideMenu();
  campReset();
  MAGA = 0;
  DOMA = 0;
  BENCH = [];
  SAFE = false;
  SAVED = null;
  XPB = {};
  PROPS.forEach((p) => (p.used = false));
  U = [];
  HD.forEach((h, i) => U.push(mk(h[0], h[1], 0, h[2], h[3], h[4], h[5], h[6], HC[i])));
  if (window.__customCharacter && IM.custom) {
    const z = window.__customCharacter.stats || {};
    U.push(
      mk(
        window.__customCharacter.name || "Personaje",
        "custom",
        0,
        Math.max(1, Number(z.hp) || 28),
        Math.max(1, Number(z.atk) || 9),
        Math.max(0, Number(z.def) || 2),
        Math.max(1, Number(z.mov) || 3),
        Math.max(1, Number(z.rng) || 1),
        [2, 6],
      ),
    );
    const cu = U[U.length - 1];
    cu.race = window.__customCharacter.race || "humano";
    cu.fem = window.__customCharacter.sex !== "m"; // v99: sexo elegido en el creador (sin dato = mujer)
    cu.sub = window.__customCharacter.sub || null; // subraza (v95)
    cu.petra = window.__customCharacter.petra || null; // Petra inicial de la Petravaranus (v95)
    cu.element = window.__customCharacter.element || null;
    cu.cls = window.__customCharacter.cls || null;
    {
      const cc = window.__customCharacter;
      if (PERSK.includes(cc.pers)) cu.pers = cc.pers;
      if (["fuego", "hielo", "rayo"].includes(cc.aff)) cu.aff = cc.aff;
    }
    if (cu.cls && CLS[cu.cls]) {
      cu.wp = WP["c_" + cu.cls].map((x) => Object.assign({}, x));
      cu.wi = 0;
      if (cu.cls === "curandera") cu.healer = true;
      if (cu.cls === "ladron") {
        cu.spd = uSpd(cu) + 2;
        cu.skl = uSkl(cu) + 2;
      }
      if (cu.cls === "bardo") {
        cu.noAtk = true;
      }
      if (cu.cls === "domadora") {
        bInit(cu);
      }
      if (cu.cls === "mago") {
        const e = ["fuego", "hielo", "rayo"].includes(cu.element) ? cu.element : "fuego";
        cu.wp = cu.wp.filter((w) => w.e === e);
        cu.wi = 0;
        cu.aff = e;
        cu.skl = uSkl(cu) + 2;
      }
    }
    // v102: Petra inicial de la Petravaranus, Luz de Exorcista/Curandera y Oscuridad de la Drow
    if (typeof petraInit === "function") petraInit(cu);
  }
  U.forEach((u) => {
    const m = HM[u.img];
    if (m && !u.team) {
      u.race = m[0];
      u.role = m[1];
      u.fem = true;
      const r = RMOD[m[0]] || {};
      u.hp += r.hp || 0;
      u.mhp += r.hp || 0;
      u.atk += r.atk || 0;
      u.def += r.def || 0;
    }
  });
  U.forEach((u) => {
    u.hc = [u.c, u.r];
  });
  ROUND = 1;
  GOLD = 0;
  GOLDR = 0;
  STREAK = 0;
  FORBID = 0;
  BPITY = 0;
  NEXTBOSS = null;
  SAFEDONE = false;
  goldSet();
  spawnRound(1);
  lootLog.length = 0;
  renderLoot();
  turn = 1;
  phase = "player";
  sel = null;
  inspectT = 0;
  mode = null;
  over = false;
  turn = 1;
  turnLabel();
  $("log").textContent = "";
  $("info").textContent = "";
  showBanner("Ronda 1");
  ckptTake();
}
