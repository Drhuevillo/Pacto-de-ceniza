/* ============================================================================
 * juego-03-datos.js  ·  Tablas de datos
 * ----------------------------------------------------------------------------
 * Props, clases, armas, skins, líneas de combate y otras tablas.
 *
 * Forma parte del juego (juego.html). Los archivos juego-NN-*.js se cargan EN
 * ORDEN y comparten el mismo ámbito global: lo declarado en uno se puede usar
 * en los siguientes (y las funciones, en cualquiera una vez cargado todo).
 *
 * Declaraciones de este archivo:
 *   PROP_DATA, HD, Z0, WP, SKN, SKM, ZA, LINES, ACC, lootLog, RNF, ROLE, RMOD, HM, RN, CAT, KN, CRIMSON, CLS
 * ============================================================================ */
/** Imágenes de obstáculos/props del tablero (cajas, barriles, muros, rocas…). */
const PROP_DATA = {
  prop_crate: "assets/1fd52f22da991bdd.webp",
  prop_barrel: "assets/aa4f76aefbf7c0b9.webp",
  prop_wall: "assets/b1767f851c232a21.webp",
  prop_rocks: "assets/9aa62b515f2f7c72.webp",
  prop_chest: "assets/dc2855f9c72669bd.webp",
  prop_rune: "assets/ebc73c0d00cb0f78.webp",
};
const HD = [
  ["Kara", "h0", 30, 12, 2, 3, 1],
  ["Sera", "h1", 22, 5, 1, 3, 2],
  ["Zuri", "h2", 22, 8, 1, 4, 2],
  ["Isolde", "h3", 32, 9, 4, 3, 1],
  ["Brunna", "h4", 38, 7, 6, 2, 1],
  ["Vesper", "h5", 24, 9, 2, 3, 2],
  ["Roxy", "h6", 26, 9, 2, 3, 1],
];
const Z0 = { n: "Arma", a: 0, m: 0, r: 0 };
/** Armas por sprite de héroe (nombre y modificadores de ataque/magia/rango). */
const WP = {
  h0: [
    { n: "Hacha de guerra", a: 0, m: 0, r: 0 },
    { n: "Hacha pesada", a: 2, m: -1, r: 0, s: -1 },
  ],
  h1: [{ n: "Báculo sagrado", a: 0, m: 0, r: 0 }],
  h2: [
    { n: "Bumerang rúnico", a: 0, m: 0, r: 1 },
    { n: "Bumerang gigante", a: 1, m: -1, r: 2, s: -1 },
  ],
  h3: [{ n: "Espada sagrada", a: 0, m: 0, r: 0 }],
  h4: [{ n: "Espada y escudo", a: 0, m: 0, r: 0 }],
  h5: [
    { n: "Cadenas", a: 0, m: 0, r: 0 },
    { n: "Cadenas con pinchos", a: 2, m: -1, r: 0 },
  ],
  h6: [
    { n: "Guantes de combate", a: 0, m: 0, r: 0 },
    { n: "Botas de combate", a: -1, m: 1, r: 0 },
  ],
};
const SKN = {
  h0: "Titan Smash",
  h1: "Divine Heal",
  h2: "Rune Rebound",
  h3: "Holy Slash",
  h4: "Shield Rush",
  h5: "Chain Reaper",
  h6: "Fury Combo",
  custom: "Super Ataque",
};
const SKM = 1.6,
  SKCD = 3,
  POT = 12;
const ZA = {},
  wb = (u) => (u.wp ? u.wp[u.wi] : Z0),
  ab = (u) => (u.acc && u.ai >= 0 && u.acc[u.ai]) || ZA,
  eatk = (u) =>
    u.atk +
    ((u.bf && u.bf.atk) || 0) +
    wb(u).a +
    (ab(u).a || 0) +
    (u.vamp ? 1 : 0) -
    (u.weak > 0 ? 2 : 0) +
    bb(u, 0) +
    pb(u, 0) +
    bt(u, "atk"),
  edef = (u) =>
    Math.max(
      0,
      Math.round(
        (u.def +
          ((u.bf && u.bf.def) || 0) +
          (ab(u).d || 0) +
          (wb(u).d || 0) +
          (arm(u).d || 0) -
          (u.brk > 0 ? 2 : 0) -
          (u.vamp ? 1 : 0) +
          bb(u, 1) +
          pb(u, 1) +
          bt(u, "def")) *
          (u.pile ? 1.5 : 1),
      ),
    ),
  emov = (u) =>
    u.par > 0
      ? 0
      : Math.max(
          1,
          u.mov +
            ((u.bf && u.bf.mov) || 0) +
            wb(u).m +
            (ab(u).m || 0) +
            (u.race === "pez" ? 1 : 0) +
            (arm(u).m || 0) +
            bt(u, "mov") -
            (u.slow > 0 ? 2 : 0),
        ),
  erng = (u) => 3,
  hrng = (u) => Math.max(1, u.rng + wb(u).r + bt(u, "rng"));
/** Nombres de cada arma en sus 4 niveles de mejora. */
const LINES = {
  h0: [
    [
      "Hacha de guerra",
      "Hacha de guerra templada",
      "Hacha de guerra rúnica",
      "Hacha de guerra del Titán",
    ],
    ["Hacha pesada", "Hacha pesada reforzada", "Hacha pesada de verdugo", "Devoracráneos"],
  ],
  h1: [["Báculo sagrado", "Báculo bendito", "Báculo luminoso", "Báculo del Alba"]],
  h2: [
    ["Bumerang rúnico", "Bumerang rúnico templado", "Bumerang rúnico arcano", "Bumerang lunar"],
    [
      "Bumerang gigante",
      "Bumerang gigante de tejo",
      "Bumerang gigante arcano",
      "Bumerang del Cazador",
    ],
    [
      "Arco carmesí",
      "Arco carmesí perfeccionado",
      "Arco carmesí rúnico",
      "Arco del Murciélago Escarlata",
    ],
  ],
  h3: [
    ["Espada sagrada", "Espada sagrada bendita", "Espada sagrada de plata", "Espada del Juramento"],
  ],
  h4: [
    [
      "Espada y escudo",
      "Espada y escudo de hierro",
      "Espada y escudo de acero",
      "Espada y escudo del Bastión",
    ],
  ],
  h5: [
    ["Cadenas", "Cadenas forjadas", "Cadenas de acero negro", "Cadenas del Verdugo"],
    [
      "Cadenas con pinchos",
      "Cadenas con pinchos de acero",
      "Cadenas de púas rúnicas",
      "Cadenas del Abismo",
    ],
  ],
  h6: [
    ["Guantes de combate", "Guantes de hierro", "Guantes de acero", "Guantes rúnicos"],
    ["Botas de combate", "Botas de hierro", "Botas de acero", "Botas rúnicas"],
  ],
  custom: [["Arma", "Arma mejorada", "Arma de acero", "Arma rúnica"]],
};
const ACC = [
  { n: "Anillo de fuerza", a: 1 },
  { n: "Anillo de poder", a: 2 },
  { n: "Amuleto férreo", d: 1 },
  { n: "Coraza de escamas", d: 2 },
  { n: "Botas ligeras", m: 1 },
  { n: "Botas del viento", m: 2 },
];
const lootLog = [];
const RNF = {
  humano: "Humana",
  orco: "Orca",
  esqueleto: "Esqueleto",
  elfo: "Elfa",
  goblin: "Goblin",
  elemental: "Elemental",
  pez: "Gente Pez",
  enano: "Enana",
  demonio: "Demonio / Oscura",
  petra: "Petravaranus",
};
const ROLE = {
  guerrera: "Guerrera",
  curandera: "Curandera",
  arquera: "Arquera",
  espadachina: "Espadachina",
  tanque: "Tanque",
  striker: "Striker",
  especial: "Especial (variante de la Curandera)",
};
const RMOD = {
  orco: { atk: 2 },
  esqueleto: { def: 2 },
  goblin: { def: -1 },
  elemental: { atk: 1, def: 1 },
  pez: { def: 1 },
  enano: { hp: 2, def: 2 },
  demonio: { atk: 1 },
  petra: { hp: 2, def: 1 },
};
const HM = {
  h0: ["humano", "guerrera"],
  h1: ["humano", "curandera"],
  h2: ["elfo", "arquera"],
  h3: ["humano", "espadachina"],
  h4: ["humano", "tanque"], // v103: Brunna es humana
  h5: ["demonio", "especial"],
  h6: ["humano", "striker"], // v103: Roxy es humana
};
const RN = {
  humano: "Humano",
  orco: "Orco",
  esqueleto: "Esqueleto",
  elfo: "Elfo",
  goblin: "Goblin",
  elemental: "Elemental",
  pez: "Gente Pez",
  enano: "Enano",
  demonio: "Demonio",
  petra: "Petravaranus",
};
const CAT = {
  h0: ["corta", "corta"],
  h1: ["magia"],
  h2: ["larga", "larga", "larga"],
  h3: ["corta"],
  h4: ["corta"],
  h5: ["media", "media"],
  h6: ["corta", "corta"],
  custom: ["corta"],
};
const KN = { corta: "corta", media: "media", larga: "larga", magia: "mágica" };
const CRIMSON = { n: "Arco carmesí", a: 3, m: 0, d: 0, p: 0.1, r: 0 },
  SPECW = { "Arco carmesí": CRIMSON };
/** Clases de héroe: nombre, habilidades, armas y accesorios por nivel/promoción. */
const CLS = {
  espadachina: {
    n: "Espadachina",
    sk: "Cross Slash",
    m: { hp: 2, def: 1 },
    w: [
      { n: "Espada y escudo", k: "corta", a: 0, m: -1, d: 2, p: -0.05 },
      { n: "Espada", k: "corta", a: 1, m: 1, d: 0, p: 0.1 },
      { n: "Dos espadas", k: "corta", a: 3, m: 0, d: -1, p: -0.1 },
    ],
    L: [
      [
        "Espada y escudo",
        "Espada y escudo de hierro",
        "Espada y escudo de acero",
        "Espada y escudo del Bastión",
      ],
      ["Espada", "Espada de hierro", "Espada de acero", "Espada rúnica"],
      ["Dos espadas", "Dos espadas de hierro", "Dos espadas de acero", "Dos espadas gemelas"],
    ],
  },
  guerrera: {
    n: "Guerrera",
    sk: "Brutal Cleave",
    m: { atk: 2, hp: 2 },
    w: [
      { n: "Mandoble", k: "media", a: 2, m: 0, d: -1, p: 0.1 },
      { n: "Hacha de batalla", k: "corta", a: 3, m: -1, d: 1, p: -0.1 },
      { n: "Tomahawk", k: "larga", a: -1, m: 1, d: 0, p: 0 },
    ],
    L: [
      ["Mandoble", "Mandoble de hierro", "Mandoble de acero", "Mandoble rúnico"],
      [
        "Hacha de batalla",
        "Hacha de batalla templada",
        "Hacha de batalla rúnica",
        "Hacha del Coloso",
      ],
      ["Tomahawk", "Tomahawk de hierro", "Tomahawk de acero", "Tomahawk sagrado"],
    ],
  },
  tanque: {
    n: "Tanque",
    sk: "Iron Smash",
    m: { hp: 6, def: 3, atk: -1, mov: -1 },
    w: [
      { n: "Martillo de guerra", k: "corta", a: 1, m: -1, d: 1, p: 0 },
      { n: "Lanza de asedio", k: "media", a: 1, m: 0, d: 0, p: 0.05 },
      { n: "Escudo de torre", k: "corta", a: -1, m: -1, d: 3, p: 0 },
    ],
    L: [
      ["Martillo de guerra", "Martillo reforzado", "Martillo de asedio", "Martillo del Gigante"],
      [
        "Lanza de asedio",
        "Lanza de asedio de hierro",
        "Lanza de asedio de acero",
        "Lanza del Baluarte",
      ],
      [
        "Escudo de torre",
        "Escudo de torre reforzado",
        "Escudo de torre de acero",
        "Escudo de la Muralla",
      ],
    ],
  },
  exorcista: {
    n: "Exorcista",
    sk: "Sacred Verdict",
    m: { atk: 1 },
    w: [
      { n: "Maza bendita", k: "corta", a: 1, m: 0, d: 0, p: 0 },
      { n: "Agua bendita", k: "larga", a: 0, m: 1, d: 0, p: 0 },
    ],
    L: [
      ["Maza bendita", "Maza consagrada", "Maza de plata", "Maza del Juicio"],
      ["Agua bendita", "Agua bendita pura", "Agua del Jordán", "Rocío del Alba"],
    ],
  },
  ladron: {
    n: "Ladrona",
    sk: "Shadow Flurry",
    m: { atk: -1 },
    w: [
      { n: "Dagas", k: "corta", a: 0, m: 1, d: 0, p: 0.08 },
      { n: "Cuchillos arrojadizos", k: "larga", a: -1, m: 0, d: 0, p: 0 },
    ],
    L: [
      ["Dagas", "Dagas de hierro", "Dagas de acero", "Dagas de sombra"],
      ["Cuchillos arrojadizos", "Cuchillos de hierro", "Cuchillos de acero", "Cuchillos de sombra"],
    ],
  },
  bardo: {
    n: "Bardo",
    sk: "Encore",
    m: { hp: -3, def: -1 },
    w: [{ n: "Laúd", k: "magia", a: 0, m: 0, d: 0, p: 0, r: 0 }],
    L: [["Laúd", "Laúd de roble", "Laúd de plata", "Laúd del Alba"]],
  },
  mago: {
    n: "Mago elemental",
    sk: "Elemental Burst",
    m: { hp: -4, def: -1, atk: 1 },
    w: [
      { n: "Tomo de Fuego", k: "magia", a: -1, m: 0, d: 0, p: 0, r: 0, e: "fuego", mu: 10, us: 10 },
      { n: "Tomo de Hielo", k: "magia", a: 0, m: 0, d: 0, p: 0, r: 0, e: "hielo", mu: 10, us: 10 },
      { n: "Tomo de Rayo", k: "magia", a: -1, m: 0, d: 0, p: 0, r: 0, e: "rayo", mu: 10, us: 10 },
    ],
    L: [
      [
        "Tomo de Fuego",
        "Tomo de Fuego ardiente",
        "Tomo de Fuego infernal",
        "Grimorio de Fuego eterno",
      ],
      [
        "Tomo de Hielo",
        "Tomo de Hielo glacial",
        "Tomo de Hielo ártico",
        "Grimorio de Hielo eterno",
      ],
      [
        "Tomo de Rayo",
        "Tomo de Rayo cargado",
        "Tomo de Rayo tormentoso",
        "Grimorio de Rayo eterno",
      ],
    ],
  },
  caballeria: {
    n: "Caballería",
    sk: "Lance Rush",
    m: { hp: 1, mov: 2 },
    w: [
      { n: "Espada y escudo", k: "corta", a: 0, m: -1, d: 2, p: -0.05 },
      { n: "Lanza", k: "media", a: 2, m: 0, d: 0, p: 0 },
      { n: "Jabalina", k: "larga", a: -1, m: 1, d: 0, p: 0 },
    ],
    L: [
      [
        "Espada y escudo",
        "Espada y escudo de hierro",
        "Espada y escudo de acero",
        "Espada y escudo del Bastión",
      ],
      ["Lanza", "Lanza de hierro", "Lanza de acero", "Lanza de caballero"],
      ["Jabalina", "Jabalina de hierro", "Jabalina de acero", "Jabalina del trueno"],
    ],
  },
  domadora: {
    n: "Domadora",
    sk: "Beast Rush",
    m: { hp: -2 },
    w: [{ n: "Vínculo", k: "corta", a: 0, m: 0, d: 0, p: 0, r: 0 }],
    L: [["Vínculo", "Vínculo estrecho", "Vínculo profundo", "Vínculo eterno"]],
  },
  striker: {
    n: "Striker",
    sk: "Fury Combo",
    m: { atk: 2, hp: -2 },
    w: [
      { n: "Guantes de combate", k: "corta", a: 0, m: 0, d: 0, p: 0.05 },
      { n: "Botas de combate", k: "corta", a: -1, m: 1, d: 0, p: 0 },
    ],
    L: [
      ["Guantes de combate", "Guantes de hierro", "Guantes de acero", "Guantes rúnicos"],
      ["Botas de combate", "Botas de hierro", "Botas de acero", "Botas rúnicas"],
    ],
  },
  arquera: {
    n: "Arquera",
    sk: "Flecha rúnica",
    m: { hp: -1, def: -1, rng: 1 },
    w: [
      { n: "Arco corto", k: "larga", a: 0, m: 1, d: 0, p: 0.05 },
      { n: "Arco largo", k: "larga", a: 1, m: 0, d: -1, p: 0, r: 1 },
    ],
    L: [
      ["Arco corto", "Arco corto de tejo", "Arco corto élfico", "Arco del Alba"],
      ["Arco largo", "Arco largo de tejo", "Arco largo rúnico", "Arco del Cazador"],
    ],
  },
  curandera: {
    n: "Curandera",
    sk: "Divine Heal",
    m: { hp: -2, atk: -1 },
    w: [
      { n: "Báculo de luz", k: "magia", a: 0, m: 0, d: 0, p: 0, r: 1 },
      { n: "Amuleto sagrado", k: "magia", a: 2, m: 0, d: 0, p: 0, r: 0 },
    ],
    L: [
      ["Báculo de luz", "Báculo bendito", "Báculo luminoso", "Báculo del Alba"],
      ["Amuleto sagrado", "Amuleto de plata", "Amuleto de luz", "Amuleto del Alba"],
    ],
  },
};
for (const id in CLS) {
  const c = CLS[id];
  WP["c_" + id] = c.w.map((x) => Object.assign({ r: 0 }, x));
  LINES["c_" + id] = c.L;
  CAT["c_" + id] = c.w.map((x) => x.k);
  SKN["c_" + id] = c.sk;
}
