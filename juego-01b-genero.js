/* ============================================================================
 * juego-01b-genero.js  ·  Género de las unidades (v99)
 * ----------------------------------------------------------------------------
 * Cada unidad tiene `fem`: true = mujer, false = hombre. Este archivo reúne todo
 * lo que decide o usa ese dato, para no repartirlo por el resto del juego.
 *
 *  · isF / gx          → ¿es mujer? / elegir entre dos textos según el género.
 *  · GEN_FIJO          → personajes con identidad propia (género fijo).
 *  · genAsignar        → enemigos: 50 % cada género, salvo los de GEN_FIJO.
 *                        Si sale mujer, el nombre pasa a femenino (Lobo → Loba).
 *  · clsN / promoN     → nombre de clase / promoción según el género.
 *  · gtxt              → adapta un texto ya escrito (en femenino) al género de
 *                        quien habla, de a quien le hablan y del grupo.
 *
 * REGLA DE ORO: si todo el grupo es de mujeres, gtxt devuelve el texto TAL CUAL.
 * Los textos del juego están escritos en femenino; solo se tocan cuando hay un
 * hombre involucrado. Por eso una partida sin hombres se ve igual que siempre.
 *
 * Forma parte del juego (juego.html). Se carga justo después de juego-01-base.js
 * y antes que el resto, así que todo lo demás puede usar estas funciones.
 *
 * Declaraciones de este archivo:
 *   isF, gx, party, hasMale, gPr, gDest, GEN_FIJO, femNombre, genAsignar, CLSM, clsN, PROMOM, promoN, gtxt
 * ============================================================================ */

/** ¿Es mujer? Sin dato (undefined) se trata como mujer: así fue siempre el juego. */
const isF = (u) => !u || u.fem !== false;
/** Elige el texto femenino o el masculino según el género de la unidad. */
const gx = (u, f, m) => (isF(u) ? f : m);

/** Integrantes del grupo del jugador (también cuando está en la aldea segura). */
function party() {
  try {
    const L =
      typeof SAFE !== "undefined" && SAFE && typeof SAVED !== "undefined" && SAVED
        ? SAVED.U.concat(SAVED.bench || [])
        : U.concat(typeof BENCH !== "undefined" ? BENCH : []);
    return L.filter((u) => !u.team && !u.summ);
  } catch (e) {
    return [];
  }
}
/** REGLA DE MAYORÍA (pedido del creador, v100): un grupo se nombra en masculino solo si MÁS
 *  de la mitad son hombres ("aliados"); con la mitad o menos, en femenino ("aliadas").
 *  Ej.: el jugador hombre con 7 compañeras → "aliadas". (Antes bastaba un hombre.) */
const mayoriaM = (L) => {
  const n = L.filter(Boolean).length;
  return n > 0 && L.filter((u) => u && u.fem === false).length * 2 > n;
};
/** ¿El grupo del jugador se nombra en masculino? (más de la mitad son hombres) */
const hasMale = () => mayoriaM(party());

/** Elige entre dos terminaciones según los prisioneros, por mayoría (más de la mitad hombres → masculino).
 *  Ej.: "Prisioner" + gPr("as", "os"). Sin prisioneros, femenino. */
const gPr = (f, m) => (typeof prisoners === "function" && mayoriaM(prisoners()) ? m : f);
/** Unidad a la que le hablan los NPC: quien lidera la aldea; si no hay, el personaje del jugador. */
function gDest() {
  const P = party();
  return (
    (typeof safeLead !== "undefined" && safeLead) || P.find((u) => u.img === "custom") || P[0] || null
  );
}

/** Personajes con género fijo (por nombre exacto): jefes e identidades propias.
 *  Todos los demás enemigos salen 50 % mujer, 50 % hombre. "f" = mujer, "m" = hombre. */
const GEN_FIJO = {
  "Lobo Alfa": "m",
  "Minotauro Laberíntico": "m",
  "Rey Slime": "m",
  "Mega Cerdo": "m",
  "Espectro Mayor": "m",
  "Demonio Azul": "m",
  "Rey Esqueleto": "m",
  // personajes que se crean como "enemigo" o NPC pero tienen identidad propia
  Huevo: "m",
  Abigail: "f",
  Siri: "f",
  "Domadora errante": "f",
  "Maga elfa": "f",
};

/** Pasa el nombre de un monstruo a femenino: la primera palabra, de -o a -a
 *  (Lobo → Loba, Esqueleto salvaje → Esqueleta salvaje). Slime queda igual. */
const femNombre = (n) => String(n).replace(/^(\S+?)o(?=\s|$)/, "$1a");

/** Asigna el género a un enemigo recién creado (y ajusta su nombre). */
function genAsignar(u) {
  if (!u || u.fem === true || u.fem === false) return;
  const fijo = GEN_FIJO[u.name];
  u.fem = fijo ? fijo === "f" : Math.random() < 0.5;
  if (u.fem && !fijo) u.name = femNombre(u.name);
}

/** Nombre masculino de cada clase (el femenino es CLS[id].n). Las que no cambian no están. */
const CLSM = {
  espadachina: "Espadachín",
  guerrera: "Guerrero",
  ladron: "Ladrón",
  domadora: "Domador",
  curandera: "Curandero",
  arquera: "Arquero",
};
/** Nombre de la clase `id` para la unidad `u`. */
function clsN(id, u) {
  const c = typeof CLS !== "undefined" ? CLS[id] : null;
  if (!c) return id;
  return !isF(u) && CLSM[id] ? CLSM[id] : c.n;
}

/** Nombre masculino de las promociones cuyo nombre actual es femenino. */
const PROMOM = {
  maestra: "Maestro de Espadas",
  campeona: "Campeón",
  tiradora: "Tirador",
  exploradora: "Explorador (Ranger)",
  asesina: "Asesino",
  picara: "Pícaro",
  obispa: "Obispo",
  valkiria: "Paladín",
};
/** Nombre de la promoción `k` para la unidad `u`. */
function promoN(k, u) {
  const d = typeof promoDef === "function" ? promoDef(k) : null;
  if (!d) return k;
  return !isF(u) && PROMOM[k] ? PROMOM[k] : d[1];
}

/* ---------------------------------------------------------------------------
 * Adaptación de textos (gtxt)
 * ------------------------------------------------------------------------- */
const _L = "(?<![\\p{L}])",
  _R = "(?![\\p{L}])",
  _ART = { la: "el", las: "los", una: "un", unas: "unos" };
const _cap = (src, dst) =>
  src.length > 1 && src === src.toUpperCase() && /\p{L}/u.test(src) // TODO EN MAYÚSCULAS
    ? dst.toUpperCase()
    : /^\p{Lu}/u.test(src)
      ? dst.charAt(0).toUpperCase() + dst.slice(1)
      : dst;
/** Arma una pasada de reemplazos [femenino, masculino]; si va con artículo, lo cambia también
 *  (una aliada → un aliado, las aliadas → los aliados). */
function _pares(pares, conArticulo) {
  return pares.map(([f, m]) => ({
    re: new RegExp(
      (conArticulo ? "(?:" + _L + "(las|la|unas|una)(\\s+))?" : "") + _L + "(" + f + ")" + _R,
      "giu",
    ),
    m,
    art: !!conArticulo,
  }));
}
function _aplicar(t, reglas) {
  for (const r of reglas)
    t = t.replace(r.re, (...a) => {
      if (!r.art) return _cap(a[1], r.m);
      const art = a[1],
        sp = a[2],
        palabra = a[3],
        nueva = _cap(palabra, r.m);
      return art ? _cap(art, _ART[art.toLowerCase()]) + sp + nueva : nueva;
    });
  return t;
}
/** Frases que hay que reescribir enteras (van antes que las palabras sueltas). */
const _FRASES_GRUPO = [
  [/a las que ustedes dejaron atadas/gi, "a los que ustedes dejaron atados"],
  [/de una compañera a otra/gi, "de un compañero a otro"],
  [/las dejan ir/gi, "los dejan ir"],
  [/cura 25 % a todas/gi, "cura 25 % a todos"],
];
/** Sustantivos y adjetivos de grupo: se pasan a masculino cuando hay algún hombre en el grupo. */
const _GRUPO = _pares(
  [
    ["aliadas", "aliados"],
    ["aliada", "aliado"],
    ["prisioneras", "prisioneros"],
    ["prisionera", "prisionero"],
    ["compañeras", "compañeros"],
    ["compañera", "compañero"],
    ["guerreras", "guerreros"],
    ["guerrera", "guerrero"],
    ["forasteras", "forasteros"],
    ["bienvenidas", "bienvenidos"],
    ["conocidas", "conocidos"],
    ["bondadosas", "bondadosos"],
    ["distintas", "distintos"],
    ["mordidas", "mordidos"],
  ],
  true,
);
/** A quien le hablan es un hombre (se usa en singular). */
const _DEST = _pares(
  [
    ["bienvenida", "bienvenido"],
    ["querida", "querido"],
    ["preciosa", "precioso"],
    ["boba", "bobo"],
    ["jefa", "jefe"],
    ["forastera", "forastero"],
  ],
  false,
);
/** Habla un hombre (primera persona). */
const _YO = _pares(
  [
    ["encantada", "encantado"],
    ["decidida", "decidido"],
    ["como nueva", "como nuevo"],
  ],
  false,
);
/** Palabras que valen para quien habla o para a quien le hablan, según la frase. */
const _AMBIGUAS = [
  ["cansada", "cansado"],
  ["tranquila", "tranquilo"],
  ["pesada", "pesado"],
];
/** Plural de dos personas (quien habla y a quien le habla): masculino solo por mayoría,
 *  o sea, si los dos son hombres (un hombre y una mujer → femenino, regla del creador). */
const _PLURAL = _pares(
  [
    ["par de raras", "par de raros"],
    ["raras pero vivas", "raros pero vivos"],
    ["tontas", "tontos"],
    ["juntas", "juntos"],
    ["unidas", "unidos"],
    ["sentadas", "sentados"],
    ["salgamos heridas", "salgamos heridos"],
    ["hechas", "hechos"],
    ["nosotras", "nosotros"],
    ["(?<=que |y )ninguna", "ninguno"],
    ["la heroína sola", "el héroe solo"],
    ["heroína", "héroe"],
  ],
  false,
);
const _PLURAL_FRASES = [
  [/entre todas/gi, "entre todos"],
  [/cada una aprende lo que a la otra/gi, "cada uno aprende lo que al otro"],
];
const _SEGUNDA = /(estás|estas|eres|te ves|te noto|no estás)\s+(?:muy\s+|tan\s+|algo\s+)?$/i,
  _SEGUNDA_DESP = /^\s+(eres|estás|estas)(?![\p{L}])/iu;

/** Adapta `s` al género de quien habla (`spk`), de a quien le hablan (`oth`) y del grupo.
 *  spk y oth son unidades (pueden faltar). Sin hombres de por medio, devuelve `s` sin tocar. */
function gtxt(s, spk, oth) {
  if (typeof s !== "string" || !s) return s;
  const yoM = !!spk && spk.fem === false,
    otroM = !!oth && oth.fem === false,
    grupoM = hasMale(); // por mayoría
  if (!yoM && !otroM && !grupoM) return s;
  let t = s;
  if (grupoM) {
    for (const [re, to] of _FRASES_GRUPO) t = t.replace(re, (w) => _cap(w, to));
    t = _aplicar(t, _GRUPO);
  }
  if (otroM) t = _aplicar(t, _DEST);
  if (yoM) t = _aplicar(t, _YO);
  // el par (quien habla + a quien le habla) por mayoría; si falta uno de los dos, manda el grupo
  const parM = spk && oth ? mayoriaM([spk, oth]) : grupoM;
  if (parM) {
    for (const [re, to] of _PLURAL_FRASES) t = t.replace(re, (w) => _cap(w, to));
    t = _aplicar(t, _PLURAL);
  }
  if (yoM || otroM) {
    // "cansada" / "tranquila": si dice "estás cansada" habla del otro; si no, de quien habla.
    for (const [f, m] of _AMBIGUAS)
      t = t.replace(new RegExp(_L + "(" + f + ")" + _R, "giu"), (w, p, off) => {
        const resto = t.slice(off + w.length),
          de2 =
            _SEGUNDA.test(t.slice(Math.max(0, off - 18), off)) ||
            _SEGUNDA_DESP.test(resto) ||
            (off === 0 && /^[,!.]/.test(resto)); // vocativo: "Tranquila, tranquila."
        return (de2 ? otroM : yoM) ? _cap(w, m) : w;
      });
  }
  // Contracciones que deja el cambio de artículo: "a el aliado" → "al aliado".
  return t.replace(/(?<![\p{L}])(a|de) el(?![\p{L}])/giu, (w, p) =>
    _cap(w, p.toLowerCase() === "a" ? "al" : "del"),
  );
}
