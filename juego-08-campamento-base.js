/* ============================================================================
 * juego-08-campamento-base.js  ·  Campamento: base
 * ----------------------------------------------------------------------------
 * Fondos del campamento, vínculos, personalidades, compatibilidad y ayudantes de UI.
 *
 * Forma parte del juego (juego.html). Los archivos juego-NN-*.js se cargan EN
 * ORDEN y comparten el mismo ámbito global: lo declarado en uno se puede usar
 * en los siguientes (y las funciones, en cualquiera una vez cargado todo).
 *
 * Declaraciones de este archivo:
 *   CAMP_IMG, BOND, bk, blv, PERSK, CPC, gn, profEnsure, pb, isHoly, PJR, ptags, prejDir, prejPair, GOOD, compat, compAdj, compTxt, prejNote, vnPrej, respRound, campFx, ofiSk, doPocion, smithFree, voteParts, vote0, voteResolve, campOn, gEl, BS, gBtn, gSel
 * ============================================================================ */
/** Fondos JPG del campamento y escenas (mapa, gremio, taberna…). Rutas a assets/. */
const CAMP_IMG = {
  mapa: "assets/8b1c67f379cc940d.jpg",
  taberna: "assets/6551add8e8ba1f4d.jpg",
  torre: "assets/7dc29036f8072d20.jpg",
  casa: "assets/0bc719e43abbe39f.jpg",
};
/** Estado de vínculos del campamento y variables de la pantalla de campamento. */
const BOND = {};
let CAMPA = 2,
  CTALK = new Set(),
  campSel = "torre",
  cA = 0,
  cB = 1,
  campMsg = "",
  campRet = null,
  anyBond = false;
const bk = (a, b) => [a.name, b.name].sort().join("|"),
  bl = (a, b) => {
    const k = bk(a, b);
    return k in BOND ? BOND[k] : prejBase(a, b);
  },
  addB = (a, b, n) => {
    n = compAdj(a, b, n);
    BOND[bk(a, b)] = bl(a, b) + n;
    anyBond = true;
  };
const blv = (n) => (n >= 20 ? 5 : n >= 14 ? 4 : n >= 9 ? 3 : n >= 5 ? 2 : n >= 2 ? 1 : 0),
  BLN = [
    "Conocidas",
    "Amigas",
    "Cercanas",
    "Inseparables",
    "Compañeras de ceniza",
    "Pacto de ceniza",
  ],
  bnd = (a, b) => blv(bl(a, b));
/* ===== v71: personalidad, gustos, prejuicio, oficios, Respeto y líder ===== */
/** Personalidades posibles de los personajes. */
const PERSK = ["bueno", "amable", "neutral", "timido", "agresivo", "malo", "cruel"],
  PERSR = ["neutral", "neutral", "amable", "timido", "agresivo", "bueno", "malo", "cruel"],
  PERSN = {
    bueno: "Bondados@",
    amable: "Amable",
    neutral: "Reservad@",
    timido: "Tímid@",
    agresivo: "Agresiv@",
    malo: "Malicios@",
    cruel: "Cruel",
  },
  PERSD = {
    bueno: "suaviza los prejuicios y confía fácil",
    amable: "suaviza los prejuicios",
    neutral: "sin bonus",
    timido: "+1 DEF en combate",
    agresivo: "+1 ATQ en combate",
    malo: "choca con las bondadosas",
    cruel: "agrava los prejuicios y cae mal",
  },
  TRK = ["none", "alquimista", "herrero", "cocinero", "sanador", "cazador", "vigia"],
  TRN = {
    none: "Sin oficio",
    alquimista: "Alquimista",
    herrero: "Herrero",
    cocinero: "Cocinero",
    sanador: "Sanador",
    cazador: "Cazador",
    vigia: "Vigía",
  },
  TRD = {
    none: "",
    alquimista:
      "Combate: Poción de área (cura 8 a las aliadas a ≤1). Campamento: +1 poción a todas.",
    herrero: "Campamento: mejora gratis el arma de una aliada.",
    cocinero: "Campamento: las comidas son gratis y suben vínculos.",
    sanador: "Campamento: cura al grupo +25 % (revivir es de la Valkiria).",
    cazador: "Al empezar la ronda: rastrea qué enemigos hay.",
    vigia: "Campamento: de guardia evita robos.",
  },
  FOODS = [
    "Estofado",
    "Pan con queso",
    "Frutas",
    "Carne asada",
    "Sopa de hierbas",
    "Pastel de miel",
  ],
  MEAL = 6,
  PERS0 = {
    Kara: ["agresivo", "cocinero", "Carne asada", "Frutas"],
    Sera: ["amable", "sanador", "Pastel de miel", "Carne asada"],
    Zuri: ["timido", "cazador", "Frutas", "Estofado"],
    Isolde: ["bueno", "vigia", "Sopa de hierbas", "Pan con queso"],
    Brunna: ["neutral", "herrero", "Estofado", "Frutas"],
    Vesper: ["malo", "alquimista", "Pan con queso", "Sopa de hierbas"],
    Roxy: ["agresivo", "none", "Carne asada", "Pastel de miel"],
  },
  RPJ = { humano: { orco: -2 }, orco: { humano: -1 }, elfo: { enano: -2 }, enano: { elfo: -1 } };
let CPC = {},
  VT = null,
  GTAB = "grupo",
  GMSG = "";
/** Nombre de la personalidad según el género del personaje. */
const gn = (u, k) => (PERSN[k] || "").replace("@", u.fem === false ? "o" : "a"),
  usd = (k) => CPC[k] || 0,
  use = (k) => {
    CPC[k] = usd(k) + 1;
  },
  ldr = () => U.find((x) => x.leader && !x.team && x.alive && !x.summ),
  ldrT = (t) => {
    const l = ldr();
    return !!l && l.trade === t;
  };
function profEnsure(u) {
  if (!u || u.pers || u.team) return;
  const h = [...u.name].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7) >>> 0,
    d = PERS0[u.name];
  u.pers = d ? d[0] : PERSR[h % PERSR.length];
  u.trade = d ? d[1] : "none";
  u.fav = d ? d[2] : FOODS[h % 6];
  u.hate = d ? d[3] : FOODS[(h + 3) % 6];
  if (u.fav === u.hate) u.hate = FOODS[(h + 1) % 6];
  u.resp = u.resp || 0;
  u.mor = u.mor || 0;
}
function pb(u, k) {
  if (u.team || u.summ || !u.alive) return 0;
  if (!u.pers) profEnsure(u);
  let v = 0;
  const m = u.mor || 0;
  if (k === 0) {
    if (u.pers === "agresivo") v++;
    if (m >= 1) v++;
    if (m < 0) v--;
  } else {
    if (u.pers === "timido") v++;
    if (m >= 2) v++;
    const L = u.leader ? null : ldr();
    if (L && dist(L, u) <= 2) v++;
  }
  return v;
}
const isHoly = (u) =>
  u.name === "Isolde" || baseCls(u) === "exorcista" || (baseCls(u) === "curandera" && !isNecro(u));
const PJR = [
  ["humano", "orco", -40],
  ["humano", "demonio", -60],
  ["humano", "esqueleto", -50],
  ["humano", "vampiro", -50],
  ["humano", "elfo", 20],
  ["orco", "humano", -50],
  ["orco", "elfo", -50],
  ["orco", "enano", 20],
  ["orco", "gigante", 20],
  ["esqueleto", "exorcista", -90],
  ["esqueleto", "necromante", 50],
  ["esqueleto", "demonio", 20],
  ["elfo", "enano", -50],
  ["elfo", "orco", -50],
  ["elfo", "demonio", -60],
  ["elfo", "goblin", -30],
  ["elfo", "elem", 20],
  ["elem_fuego", "elem_hielo", -30],
  ["elem_hielo", "elem_fuego", -30],
  ["enano", "elfo", -50],
  ["enano", "demonio", -40],
  ["enano", "orco", 20],
  ["enano", "petra", 20],
  ["demonio", "vampiro", 30],
  ["demonio", "necromante", 40],
  ["exorcista", "demonio", -90],
  ["exorcista", "esqueleto", -90],
  ["exorcista", "necromante", -80],
  ["exorcista", "vampiro", -70],
  ["necromante", "esqueleto", 50],
  ["necromante", "demonio", 40],
  ["necromante", "vampiro", 20],
  ["religiosa", "vampiro", -50],
  ["*", "goblin", -20],
  ["*", "gigante", -40],
  ["*", "elem_rayo", -10],
];
function ptags(u) {
  const t = [u.race || "?"];
  if (u.race === "elemental") t.push("elem", "elem_" + (u.element || "fuego"));
  if (baseCls(u) === "exorcista" || u.cls === "exorcista") t.push("exorcista");
  if (isNecro(u)) t.push("necromante");
  if (isHoly(u)) t.push("religiosa");
  return t;
}
function prejDir(a, b) {
  if (!a || !b || a === b || a.team || b.team) return 0;
  profEnsure(a);
  profEnsure(b);
  const A = ptags(a),
    B = ptags(b);
  let v = 0;
  PJR.forEach(([f, t, n]) => {
    if ((f === "*" || A.includes(f)) && B.includes(t)) v += n;
  });
  if (v < 0) {
    if (a.pers === "bueno" || a.pers === "amable") v = Math.min(0, v + 20);
    else if (a.pers === "cruel") v -= 20;
  }
  return Math.max(-100, Math.min(100, v));
}
const prejPair = (a, b) => Math.round((prejDir(a, b) + prejDir(b, a)) / 2),
  prejBase = (a, b) =>
    !a || !b || a === b || a.team || b.team
      ? 0
      : Math.max(-5, Math.min(3, Math.round(prejPair(a, b) / 15)));
const GOOD = [
    ["bueno", "amable"],
    ["amable", "timido"],
    ["bueno", "timido"],
    ["agresivo", "agresivo"],
    ["malo", "cruel"],
  ],
  BAD = [
    ["agresivo", "timido"],
    ["bueno", "cruel"],
    ["bueno", "malo"],
    ["amable", "cruel"],
    ["amable", "malo"],
  ];
/** Compatibilidad entre personalidades (para prejuicios y vínculos). */
function compat(a, b) {
  if (!a || !b || a.team || b.team) return 0;
  profEnsure(a);
  profEnsure(b);
  const has = (L) =>
    L.some((p) => (p[0] === a.pers && p[1] === b.pers) || (p[1] === a.pers && p[0] === b.pers));
  return has(GOOD) ? 1 : has(BAD) ? -1 : 0;
}
function compAdj(a, b, n) {
  const c = compat(a, b);
  if (n <= 0 || !c) return n;
  if (c > 0) return n + 1;
  return n > 1 ? n - 1 : Math.random() < 0.5 ? 0 : 1;
}
const compTxt = (a, b) => {
  const c = compat(a, b);
  return c > 0 ? " Buena química (+1)." : c < 0 ? " Choque de carácter." : "";
};
const prejNote = (a, b) => {
  if (a === b || !a || !b) return "";
  const p = prejPair(a, b),
    c = compat(a, b);
  return (
    (p < 0 ? " · ⚠ Prejuicio (" + p + "/100)" : p > 0 ? " · afinidad (" + ("+" + p) + ")" : "") +
    (c > 0 ? " · buena química" : c < 0 ? " · choque de carácter" : "")
  );
};
function vnPrej(a, b) {
  const x = pf(a),
    y = pf(b),
    B = b.name,
    ra = (RN[a.race] || a.race || "").toLowerCase(),
    rb = (RN[b.race] || b.race || "").toLowerCase();
  const r1 = prejDir(a, b) < 0,
    r2 = prejDir(b, a) < 0;
  return [
    [0, B + "… ¿puedo hablar contigo un momento?", "step", "…"],
    [
      1,
      r2
        ? "Habla. Aunque no es fácil confiarle la espalda a " +
          (ra ? "un " + ra : "cualquiera") +
          "."
        : "Si es necesario.",
      "lean",
      "…",
    ],
    [
      0,
      r1
        ? "Yo pienso algo parecido de los " + rb + "s. Y aun así hoy peleamos del mismo lado."
        : "Pelear juntas y no hablarnos es una tontería.",
      "droop",
    ],
    [1, "Tienes razón. No prometo que me caigas bien, pero puedo escuchar.", "bob", "♪"],
    [0, "Con eso me basta, por ahora. " + x.t, "step"],
    [1, y.t, "bob"],
  ];
}
function respRound() {
  const all = U.filter((u) => !u.team && !u.summ).concat(BENCH);
  let nw = null;
  all.forEach((u) => {
    profEnsure(u);
    u.mor = 0;
    if (u.perm) return;
    if (u.alive !== false) {
      const o = u.resp || 0;
      u.resp = o + 1;
      if (o < 3 && u.resp >= 3 && !nw) nw = u;
    } else u.resp = Math.max(0, (u.resp || 0) - 1);
  });
  if (nw && !ldr())
    setTimeout(() => {
      try {
        toast("Respeto", [
          nw.name + " ya se ganó el respeto del grupo.",
          "Podés proponerla como líder desde 👥 Grupo (en el campamento).",
        ]);
      } catch (e) {}
    }, 1500);
}
/** Efectos pasivos del campamento según los oficios del grupo. */
function campFx(rest) {
  const A = U.filter((u) => !u.team && !u.summ && u.alive),
    cz = A.find((u) => u.trade === "cazador");
  if (cz) {
    const c = {};
    U.filter((u) => u.team && u.alive).forEach((e) => {
      const k = (RN[e.race] || e.race || "enemigos") + (e.boss ? " (jefe)" : "");
      c[k] = (c[k] || 0) + 1;
    });
    toast(
      "Rastreo de " + cz.name,
      Object.entries(c).map(([k, v]) => v + " × " + k),
    );
  }
  if (rest && GOLD > 0) {
    const g = A.find((u) => u.guard),
      p = ldrT("vigia") ? 0 : g ? (g.trade === "vigia" ? 0 : 0.08) : 0.2;
    if (Math.random() < p) {
      const lost = Math.min(GOLD, 15 + 5 * ROUND);
      GOLD -= lost;
      goldSet();
      setTimeout(
        () => {
          try {
            toast("¡Robo en el campamento!", [
              "Se llevaron " + lost + " monedas mientras dormían.",
              g ? "La guardia no alcanzó." : "Nadie hizo guardia (👥 Grupo → Guardia).",
            ]);
          } catch (e) {}
        },
        cz ? 4500 : 800,
      );
    }
  }
  U.concat(BENCH).forEach((u) => {
    u.guard = false;
  });
}
function ofiSk(u, L) {
  if (u.team || u.summ) return;
  if (
    isDom(u) &&
    u.beasts &&
    u.swapR !== ROUND &&
    u.beasts.some((b, i) => i !== (u.bi || 0) && !b.dead)
  )
    L.push({
      n: "Cambiar bestia",
      ok: true,
      sub: "cuesta la acción (1 por ronda)",
      fn: () => bSwapMenu(u),
    });
  if (isCab(u) && !u.mvFrom && !u.done)
    L.push({
      n: "Transportar",
      ok: U.some(
        (t) => t.alive && !t.team && !t.summ && t !== u && !t.pile && !t.done && dist(u, t) <= 1,
      ),
      sub: gtxt("lleva a una aliada contigo"),
      fn: () => startRide(u),
    });
  if (u.trade === "alquimista")
    L.push({
      n: "Poción de área",
      ok: U.some((t) => t.alive && !t.team && !t.pile && dist(u, t) <= 1 && t.hp < t.mhp),
      sub: gtxt("cura a las aliadas a ≤1"),
      fn: () => doPocion(u),
    });
}
async function doPocion(u) {
  hideMenu();
  busy = true;
  showBanner("Poción de área");
  const h = 8 + (ldrT("alquimista") ? 3 : 0),
    P = ctr(u.c, u.r);
  ring(P.x, P.y + 8, 120, "140,230,160", 6, 0.8);
  let n = 0;
  for (const t of U.filter(
    (x) => x.alive && !x.team && !x.pile && dist(u, x) <= 1 && x.hp < x.mhp,
  )) {
    const Q = ctr(t.c, t.r),
      g = Math.min(h, t.mhp - t.hp);
    t.hp += g;
    n++;
    float(Q.x, Q.y - IM[t.img].height * S - 6, "+" + g, "#9fe8a0");
    burst(Q.x, Q.y - 50, "#9fe8a0", 10);
  }
  u.cd = SKCD;
  $("log").textContent = gtxt(u.name + " arroja una poción de área: cura a " + n + " aliada(s).");
  await sleep(800);
  busy = false;
  finish(u);
}
function smithFree(t) {
  if (!t.wp) return false;
  const w = wb(t),
    up = w.up || 0;
  if (up >= 3) return false;
  w.a = (w.a || 0) + 1;
  w.up = up + 1;
  if (w.mu != null) {
    w.mu += 3;
    w.us = (w.us == null ? w.mu - 3 : w.us) + 3;
  }
  return true;
}
/* ---- votación ---- */
function voteParts(v, c) {
  const P = [],
    cl = (x, a, b) => Math.max(a, Math.min(b, x));
  P.push([
    "vínculo",
    cl(Math.round(bl(v, c) / 4), -2, 3),
    "no tiene mucha confianza con " + c.name,
  ]);
  P.push([
    "respeto",
    cl((c.resp || 0) - 3, 0, 2) - ((v.resp || 0) > (c.resp || 0) + 2 ? 1 : 0),
    "cree que merece más respeto que " + c.name,
  ]);
  P.push([
    "prejuicio",
    Math.max(-4, Math.min(2, Math.round(prejDir(v, c) / 25))),
    "desconfía de su gente o de su fe",
  ]);
  let k = 0;
  if (c.pers === "bueno") k++;
  if (c.pers === "cruel" || c.pers === "malo")
    k -= v.pers === "bueno" || v.pers === "amable" ? 2 : 1;
  if (v.pers === "timido" && c.pers === "agresivo") k++;
  if (v.pers === "agresivo" && c.pers === "timido") k--;
  P.push(["carácter", k, "no le cae bien el carácter de " + c.name]);
  return P;
}
const vote0 = (v, c) => voteParts(v, c).reduce((s, p) => s + p[1], 0),
  voteTot = (v, c) => vote0(v, c) + ((VT && VT.pb[v.name]) || 0);
function voteResolve(ro) {
  const c = VT.c,
    vs = ro.filter((x) => x !== c && x.alive !== false);
  let yes = 1;
  const R = vs.map((v) => {
      const t = voteTot(v, c),
        t0 = vote0(v, c);
      if (t >= 0) yes++;
      return { v, t, t0, k: VT.k[v.name] };
    }),
    ok = yes * 2 > vs.length + 1,
    msg = [];
  R.forEach((r) => {
    if (r.k === "amen") {
      BOND[bk(c, r.v)] = bl(c, r.v) - 2;
      anyBond = true;
      msg.push(r.v.name + " queda " + gx(r.v, "resentida", "resentido") + " (−2).");
    } else if (ok && r.t >= 0 && r.t0 < 0) {
      addB(c, r.v, 1);
      msg.push(r.v.name + " se dejó convencer (+1 vínculo).");
    }
  });
  if (ok) {
    const o = ldr();
    if (o && o !== c) {
      o.leader = false;
      o.mor = -1;
      msg.push(o.name + " pierde el cargo y se siente mal (−1 moral).");
    }
    U.concat(BENCH).forEach((u) => (u.leader = false));
    c.leader = true;
    msg.unshift(
      "¡" + c.name + " es " + gx(c, "la nueva líder", "el nuevo líder") + "! (" + yes + " de " + (vs.length + 1) + " votos)",
    );
  } else
    msg.unshift(
      c.name +
        " no reunió apoyo (" +
        yes +
        " de " +
        (vs.length + 1) +
        "). El grupo no tiene " + gx(c, "nueva líder", "nuevo líder") + ".",
    );
  use("vote");
  VT = null;
  GMSG = msg.join(" ");
}
/* ---- panel Grupo ---- */
const campOn = () => SAFE || (!!$("camp") && !$("camp").hidden);
/** Ayudante de UI: crea un elemento (tag, estilo, texto). */
function gEl(t, css, x) {
  const e = document.createElement(t);
  if (css) e.style.cssText = css;
  if (x != null) e.textContent = x;
  return e;
}
const BS =
  'font:700 13px "Courier New",monospace;padding:7px 9px;border:2px solid #f0d58c;background:#51415d;color:#fff4d5;border-radius:4px;cursor:pointer';
/** Ayudante de UI: crea un botón. */
function gBtn(t, f, dis) {
  const b = gEl("button", BS, t);
  b.type = "button";
  b.disabled = !!dis;
  if (dis) b.style.opacity = ".45";
  b.onclick = f;
  return b;
}
/** Ayudante de UI: crea un selector desplegable. */
function gSel(opts, val, cb, dis) {
  const s = gEl("select", BS);
  s.disabled = !!dis;
  opts.forEach(([k, n]) => {
    const o = document.createElement("option");
    o.value = k;
    o.textContent = n;
    s.append(o);
  });
  s.value = val;
  s.onchange = () => cb(s.value);
  return s;
}
/* ===== v72: fichas de las PNJ del campamento (futuras reclutables) ===== */
