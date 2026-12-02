/* ============================================================================
 * juego-06-monstruos.js  ·  Monstruos y jefes
 * ----------------------------------------------------------------------------
 * Props por etapa, monstruos base, jefes, únicos y pathfinding.
 *
 * Forma parte del juego (juego.html). Los archivos juego-NN-*.js se cargan EN
 * ORDEN y comparten el mismo ámbito global: lo declarado en uno se puede usar
 * en los siguientes (y las funciones, en cualquiera una vez cargado todo).
 *
 * Declaraciones de este archivo:
 *   PROPS, MON, BAFF, MBOSS, UNIQ_REY, makeMon, mkMon, mkMonBoss, spec, mp, giveUniq, PF, pf, BHINT, bhint
 * ============================================================================ */
/** Obstáculos del tablero: lista de props con su celda (c,r). */
const PROPS = [
  { kind: "crate", c: 3, r: 0, blocked: true, cover: true, scale: 0.39 },
  { kind: "barrel", c: 3, r: 5, blocked: true, cover: true, scale: 0.37 },
  { kind: "crate", c: 2, r: 6, blocked: true, cover: true, scale: 0.37 },
  { kind: "wall", c: 6, r: 3, blocked: true, cover: true, scale: 0.43 },
  { kind: "rocks", c: 7, r: 6, blocked: true, cover: true, scale: 0.39 },
  { kind: "barrel", c: 7, r: 2, blocked: true, cover: true, scale: 0.35 },
  { kind: "chest", c: 8, r: 8, blocked: false, cover: false, scale: 0.38, used: false },
  { kind: "rune", c: 5, r: 8, blocked: false, cover: false, scale: 0.3, used: false },
];

/** Los 6 monstruos base (stats y sprites). */
const MON = {
  minotauro: {
    n: "Minotauro",
    hp: 32,
    atk: 10,
    def: 3,
    mov: 3,
    rng: 1,
    kind: "corta",
    col: "150,90,40",
    k: 1.15,
    pas: "Embestida: +3 de daño en su primer ataque",
  },
  lobo: {
    n: "Lobo",
    hp: 20,
    atk: 8,
    def: 1,
    mov: 5,
    rng: 1,
    kind: "corta",
    col: "110,110,125",
    k: 0.95,
    pas: "Cazador: +2 contra objetivos aislados",
  },
  cerdo: {
    n: "Cerdo",
    hp: 24,
    atk: 8,
    def: 2,
    mov: 4,
    rng: 1,
    kind: "corta",
    col: "230,140,160",
    k: 1,
    pas: "Arremetida: +2 de daño en su primer ataque",
  },
  demonio_menor: {
    n: "Demonio menor",
    hp: 22,
    atk: 9,
    def: 1,
    mov: 4,
    rng: 1,
    kind: "corta",
    col: "170,40,60",
    k: 1.05,
    pas: "Salvaje: +2 de daño con la mitad de PV o menos",
  },
  espectro: {
    n: "Espectro",
    hp: 18,
    atk: 8,
    def: 0,
    mov: 4,
    rng: 2,
    kind: "media",
    col: "120,160,230",
    k: 1,
    pas: "Intangible: 20 % de recibir la mitad del daño",
  },
  slime: {
    n: "Slime",
    hp: 26,
    atk: 6,
    def: 3,
    mov: 2,
    rng: 1,
    kind: "corta",
    col: "90,200,110",
    k: 0.9,
    pas: "Gelatinoso: reduce en 2 el daño recibido",
  },
};
const BAFF = {
  "Lobo Alfa": "hielo",
  "Minotauro Laberíntico": "fuego",
  "Rey Slime": "rayo",
  "Mega Cerdo": "fuego",
  "Espectro Mayor": "hielo",
  "Demonio Azul": "hielo",
  "Rey Esqueleto": "rayo",
};
/** Jefes: stats y habilidades. */
const MBOSS = [
  {
    sp: "lobo",
    n: "Lobo Alfa",
    hp: 70,
    atk: 12,
    def: 3,
    mov: 5,
    rng: 1,
    kind: "corta",
    it: { n: "Colmillo del Alfa", t: "w", a: 4, hero: ["h3", "h4"] },
  },
  {
    sp: "minotauro",
    n: "Minotauro Laberíntico",
    hp: 100,
    atk: 14,
    def: 5,
    mov: 3,
    rng: 1,
    kind: "corta",
    it: { n: "Hacha del Laberinto", t: "w", a: 6, m: -1, hero: ["h0"] },
  },
  {
    sp: "slime",
    n: "Rey Slime",
    hp: 95,
    atk: 10,
    def: 6,
    mov: 2,
    rng: 1,
    kind: "corta",
    it: { n: "Coraza Gelatinosa", t: "a", d: 3 },
  },
  {
    sp: "cerdo",
    n: "Mega Cerdo",
    hp: 90,
    atk: 12,
    def: 4,
    mov: 3,
    rng: 1,
    kind: "corta",
    it: { n: "Amuleto del Glotón", t: "a", d: 1, hp: 6 },
  },
  {
    sp: "espectro",
    n: "Espectro Mayor",
    hp: 70,
    atk: 13,
    def: 1,
    mov: 4,
    rng: 2,
    kind: "media",
    it: { n: "Velo Espectral", t: "a", d: 1, m: 1 },
  },
  {
    sp: "demonio_menor",
    n: "Demonio Azul",
    hp: 85,
    atk: 14,
    def: 3,
    mov: 4,
    rng: 1,
    kind: "corta",
    it: { n: "Tomo del Demonio Azul", t: "w", a: 6, hero: ["h1"] },
  },
];
const UNIQ_REY = { n: "Corona del Rey Esqueleto", t: "a", a: 1, d: 1 },
  UNIQ_GOT = {};
/** Crea un monstruo base. */
function makeMon() {
  const s = IM.s0;
  if (!s) return;
  for (const k in MON) {
    const m = MON[k],
      real = IM["m_" + k];
    if (real) {
      const b = document.createElement("canvas");
      b.width = Math.round(real.width * 1.4);
      b.height = Math.round(real.height * 1.4);
      const y = b.getContext("2d");
      y.imageSmoothingEnabled = true;
      y.drawImage(real, 0, 0, b.width, b.height);
      IM["mb_" + k] = b;
      continue;
    }
    const c = document.createElement("canvas");
    c.width = Math.round(s.width * m.k);
    c.height = Math.round(s.height * m.k);
    const x = c.getContext("2d");
    x.imageSmoothingEnabled = false;
    x.drawImage(s, 0, 0, c.width, c.height);
    x.globalCompositeOperation = "source-atop";
    x.fillStyle = "rgba(" + m.col + ",.55)";
    x.fillRect(0, 0, c.width, c.height);
    IM["m_" + k] = c;
    const b = document.createElement("canvas");
    b.width = Math.round(s.width * 1.5);
    b.height = Math.round(s.height * 1.5);
    const y = b.getContext("2d");
    y.imageSmoothingEnabled = false;
    y.drawImage(c, 0, 0, b.width, b.height);
    IM["mb_" + k] = b;
  }
}
function mkMon(sp, p) {
  const m = MON[sp],
    e = mk(m.n, "m_" + sp, 1, m.hp, m.atk, m.def, m.mov, m.rng, p);
  e.kind = m.kind;
  e.anim = "sk";
  e.species = sp;
  e.pas = m.pas;
  return e;
}
/** Crea un jefe. */
function mkMonBoss(b, p) {
  const m = MON[b.sp],
    e = mk(b.n, "mb_" + b.sp, 1, b.hp, b.atk, b.def, b.mov, b.rng, p);
  e.kind = b.kind;
  e.anim = "sk";
  e.species = b.sp;
  e.pas = m.pas;
  e.boss = true;
  e.uniq = b.it;
  return e;
}
const spec = (t, v) =>
  t.species === "espectro" && Math.random() < 0.2 ? Math.max(1, Math.ceil(v / 2)) : v;
const mp = (a, t) => {
  let v = 0;
  if (!a.rush) {
    if (a.species === "minotauro") v += 3;
    else if (a.species === "cerdo") v += 2;
  }
  if (
    a.species === "lobo" &&
    !U.some((z) => z !== t && z.alive && z.team === t.team && dist(z, t) === 1)
  )
    v += 2;
  if (a.species === "demonio_menor" && a.hp <= a.mhp / 2) v += 2;
  if (t.species === "slime") v -= 2;
  return v;
};
/** Reparte un objeto único (botín del jefe). */
function giveUniq(t) {
  const it = t.uniq || UNIQ_REY,
    hs = U.filter((u) => u.alive && !u.team && !u.rec);
  if (!hs.length) return;
  let h = null;
  if (it.hero) {
    const c = hs.filter((u) => it.hero.includes(u.img));
    h = c.length ? c[ri(0, c.length - 1)] : null;
  }
  if (!h) h = hs[ri(0, hs.length - 1)];
  if (UNIQ_GOT[it.n]) {
    h.pot++;
    lootLog.push("Poción → " + h.name);
    renderLoot();
    showLootNotice(
      "Poción (ahora " + h.pot + ")",
      h.name,
      "Ya tenías " + it.n + ": recibes una poción",
    );
    return;
  }
  UNIQ_GOT[it.n] = 1;
  let desc;
  if (it.t === "w") {
    const w = { n: it.n, a: it.a || 0, m: it.m || 0, r: 0, d: 0, p: 0 };
    (LINES[wk(h)] || LINES.custom)[0].push(it.n);
    h.wp.push(w);
    desc = it.n + " (" + KN[kindOfW(h, w)] + " · " + wlabel(w) + ")";
  } else {
    const a = { n: it.n };
    ["a", "d", "m"].forEach((k) => {
      if (it[k]) a[k] = it[k];
    });
    h.acc.push(a);
    if (it.hp) {
      h.mhp += it.hp;
      h.hp += it.hp;
    }
    desc = it.n + " (" + alabel(a) + (it.hp ? " · PV+" + it.hp : "") + ")";
  }
  lootLog.push(it.n + " → " + h.name);
  renderLoot();
  showLootNotice(desc, h.name, "Objeto único de " + t.name);
}
/* ===== Motor de escenas tipo visual novel ===== */
/** Fichas narrativas de cada personaje (h, d, f, t) usadas en las escenas. */
const PF = {
  Kara: {
    h: "competir en pulsos",
    d: "tener una fortaleza donde nadie pase hambre",
    f: "convertirme en alguien que solo sabe romper cosas",
    t: "¡Ja!",
  },
  Sera: {
    h: "preparar infusiones de hierbas",
    d: "abrir una casa de curación para quien no tiene a nadie",
    f: "llegar tarde y no poder salvar a alguien",
    t: "Oh…",
  },
  Zuri: {
    h: "tallar runas en piedritas",
    d: "ver el mar del que hablan los mapas viejos",
    f: "que nadie me tome en serio",
    t: "Jeje.",
  },
  Isolde: {
    h: "pulir la espada cada noche",
    d: "servir a una causa que merezca mi juramento",
    f: "que mi deber me deje sin nadie al lado",
    t: "Hmm.",
  },
  Brunna: {
    h: "cocinar guisos para todo el grupo",
    d: "ver una mesa larga donde todas coman juntas",
    f: "no llegar a tiempo para cubrir a las demás",
    t: "…",
  },
  Vesper: {
    h: "mirar la noche en silencio",
    d: "dormir una noche entera sin oír la sed",
    f: "perderme a mí misma cuando llega la sed",
    t: "Qué encantador.",
  },
  Ilvara: {
    h: "coleccionar tomos antiguos",
    d: "dominar los tres elementos sin que nadie le dé órdenes",
    f: "que otra persona decida por ella",
    t: "Mm.",
  },
  Roxy: {
    h: "entrenar golpes hasta quedar sin aliento",
    d: "ganar un gran torneo con todas mirando",
    f: "quedarme quieta mientras las demás pelean",
    t: "¡Vamos!",
  },
  _: {
    h: "recorrer caminos sin rumbo fijo",
    d: "encontrar un lugar al que llamar hogar",
    f: "no estar a la altura de ustedes",
    t: "Bueno…",
  },
};
const pf = (u) => PF[u.name] || PF._;
const BHINT = [
  ["lobo", "Los aullidos no dejaron dormir a nadie anoche."],
  ["minotauro", "Dicen que nadie ha salido jamás de su laberinto."],
  ["slime", "Los exploradores hablan de una masa enorme que se lo traga todo."],
  ["cerdo", "Cuentan que arrasa aldeas enteras buscando comida."],
  ["espectro", "El aire se vuelve helado cerca de su guarida."],
  ["demonio", "Sus llamas azules se ven desde muy lejos."],
  ["esqueleto", "Los huesos se levantan solos cerca de su trono."],
];
const bhint = (n) => {
  n = (n || "").toLowerCase();
  for (const [k, t] of BHINT) if (n.includes(k)) return t;
  return "Nadie quiso contarme nada bueno sobre él.";
};
/* línea: [quién(0=A,1=B), texto, gesto, emoción] ; gestos: hop spin away shake bob lean droop step */
