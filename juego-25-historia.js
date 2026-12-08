"use strict";
/* =====================================================================
 * juego-25-historia.js  (v103)
 * Inicio en la mina, misiones (Orlana y Brasa), Vesper la Penitente,
 * la fogata como edificio, la cárcel, el retrato nítido y el pueblo Brasa.
 * Se carga al final: envuelve funciones de los archivos anteriores.
 *
 *   HIST, MISION, histNuevo, charla, elegir, misionesUI, fogataUI,
 *   enterPueblo, brasaRep, retratoSync
 * ===================================================================== */

/* ---------- estado de la historia ---------- */
let HIST = null,
  MISION = null,
  PUEBLO = null;
const histNuevo = () => ({
  fase: "nuevo", // nuevo → mina → brasa (desde Brasa sigue el juego de rondas)
  reserva: [], // compañeras que todavía no se unieron (guardadas aparte)
  isolde: 0,
  shiv: { estado: "nunca", g0: 0, mis0: 0 }, // nunca, grupo, fuera, vuelta, enemiga, rechazada
  pieza: false, // la pieza de la mina (del maestro de los herreros)
  rep: null, // reputación en Brasa (empieza con el prejuicio de tu raza)
  prej: 0,
  misB: 0, // misiones hechas para Brasa
  misTot: 0,
  brunna: 0, // 0 sin ofrecer, 1 ofrecida, 2 hecha
  roxy: 0,
  brann: null, // null, "verdad", "mentira"
  brannNo: 0, // intentos fallidos de mentirle
  vistos: {},
  ofertas: {},
});
HIST = histNuevo();

/* ---------- imágenes nuevas ---------- */
CAMP_IMG.mina = "assets/2b10669cb7d13e21.jpg";
const FOGATA_BG = "assets/96a2e75d83b848d8.jpg";
CAMP_IMG.fogata = FOGATA_BG;
NPCIMG.shiv = new Image();
NPCIMG.shiv.src = "assets/256ba355b30094c2.webp"; // v108: sprite nuevo de Ronda (sonrisa con boca cerrada)
function imgShiv() {
  if (!IM.shiv || IM.shiv === IM.h2) {
    let c = null;
    try {
      c = npcSprite("shiv");
    } catch (e) {}
    if (c) {
      IM.shiv = c;
      IMO.shiv = NPCIMG.shiv;
    } else {
      IM.shiv = IM.h2; // mientras carga
      NPCIMG.shiv.addEventListener("load", () => imgShiv(), { once: true });
    }
  }
  return IM.shiv;
}
function imgEsc() {
  if (!IM.esc) IM.esc = npcSprite("mercader") || makeNpcArt("mercader");
  return IM.esc;
}

/* ---------- utilidades de escena ---------- */
/** Diálogo corto con la VN del juego. lines: [quién (0 = a, 1 = b), texto, pose]. */
function charla(bg, a, b, lines, titulo) {
  return new Promise((ok) => {
    try {
      campImgInit();
    } catch (e) {}
    busy = true;
    vnPlay(
      bg,
      a,
      b,
      lines,
      () => {
        busy = false;
        ok();
      },
      { title: titulo || a.name },
    );
  });
}
/** Ventana de elección simple. ops: [[texto, valor, nota]]. */
function elegir(titulo, texto, ops) {
  return new Promise((ok) => {
    const ov = E(
      "div",
      'position:fixed;inset:0;z-index:99997;display:flex;align-items:center;justify-content:center;padding:14px;background:rgba(5,7,15,.78);font-family:"Courier New",ui-monospace,monospace;color:#f8edcf;text-shadow:2px 2px 0 #000',
    );
    ov.id = "histPick";
    const pn = E(
      "div",
      "box-sizing:border-box;width:min(560px,96vw);padding:16px 18px;border:2px solid #f0d58c;border-radius:8px;background:linear-gradient(180deg,#2a2236,#16111f);display:grid;gap:10px",
    );
    pn.append(
      E("div", 'font:900 19px "Courier New",monospace;letter-spacing:2px;color:#f4d27c;text-align:center', titulo),
      E("div", "text-align:center;color:#cfe9c8;line-height:1.4", texto),
    );
    const t0 = performance.now();
    ops.forEach(([t, v, n]) => {
      const bt = B(t, () => {
        if (performance.now() - t0 < 400) return;
        ov.remove();
        ok(v);
      });
      bt.style.cssText += ";width:100%;padding:10px 12px";
      const c = E("div", "display:grid;gap:3px");
      c.append(bt);
      if (n) c.append(E("small", "color:#b8aa94;text-align:center", n));
      pn.append(c);
    });
    ov.append(pn);
    document.body.append(ov);
  });
}
/** Casilla libre cerca del grupo (para las que se suman en medio de una misión). */
function celdaGrupo() {
  for (const [c, r] of [
    [3, 5],
    [4, 6],
    [4, 4],
    [3, 4],
    [4, 7],
    [2, 4],
    [5, 6],
  ])
    if (!U.some((u) => u.alive && u.c === c && u.r === r) && !propBlocked(c, r) && !propAt(c, r)) return [c, r];
  return freeCellE(2) || [3, 5];
}
const heroes = () => U.filter((u) => u.alive && !u.team && !u.summ && !u.npc);
const lider = () => U.find((u) => u.img === "custom" && !u.team) || heroes()[0];
/** Saca una compañera de la reserva (por sprite) y la devuelve lista para el combate. */
function deReserva(img) {
  const i = HIST.reserva.findIndex((u) => u.img === img);
  if (i < 0) return null;
  const u = HIST.reserva.splice(i, 1)[0];
  u.alive = true;
  u.hp = u.mhp;
  u.alpha = 1;
  u.done = false;
  clearBad(u, true);
  return u;
}
/** Suma una compañera al grupo (en el pueblo o el campamento va a la lista guardada). */
function unirAlGrupo(u) {
  if (!u) return;
  const L = SAFE && SAVED ? SAVED.U : U;
  if (u.hc) {
    u.c = u.hc[0];
    u.r = u.hc[1];
  }
  L.push(u);
}
function rebuildU(h) {
  const u = mk(h.name, h.img, 0, h.mhp, h.atk, h.def, h.mov, h.rng, [h.c, h.r]);
  Object.assign(u, h);
  u.team = 0;
  u.done = false;
  return u;
}

/* =====================================================================
 * 1. INICIO EN LA MINA
 * Ronda 1: tu personaje y Sera contra un enemigo. Ronda 2: rescatas a
 * Isolde. Ronda 3: aparece Shivalva (trato) y la maga Ilvana.
 * Ronda 4: el jefe de los hombres cerdo, que también buscaba la pieza.
 * ===================================================================== */
const _init = init;
window.init = function () {
  HIST = histNuevo();
  MISION = null;
  return _init.apply(this, arguments);
};
function minaPreparar() {
  HIST.fase = "mina";
  const cu = U.find((u) => u.img === "custom" && !u.team),
    keep = new Set(["h1", cu ? "custom" : "h0"]);
  HIST.reserva = U.filter((u) => !u.team && !keep.has(u.img));
  U = U.filter((u) => u.team || keep.has(u.img));
  if (!HIST.reserva.some((u) => u.img === "h8")) HIST.reserva.push(mkLazarus());
  if (cu && cu.cls === "arquera") {
    cu.rng = Math.max(cu.rng, 2);
    cu.line = true; // dispara en línea, como Zuri
  }
  // juntas en la entrada de la mina
  const P = [
    [2, 6],
    [3, 7],
  ];
  heroes().forEach((u, i) => {
    u.c = P[i][0];
    u.r = P[i][1];
    u.hc = [u.c, u.r];
  });
}
const MINAR = 4; // la ronda del jefe de la mina
function minaSpawn(r) {
  const f = 1 + 0.05 * (r - 1);
  const add = (u, k = 1) => {
    u.mhp = Math.round(u.mhp * f * k);
    u.hp = u.mhp;
    u.atk = Math.round(u.atk * f);
    U.push(u);
    return u;
  };
  if (r === 1) {
    const en = layout([[5, 9]]);
    add(mkMon("lobo", en[0]), 0.75);
    setTimeout(() => {
      const s = U.find((u) => u.img === "h1"),
        l = lider();
      if (s && l && s !== l)
        charla("mina", s, l, [
          [0, "Despacio. Algo se mueve en la galería.", "lean"],
          [1, "Lo que buscamos tiene que estar más abajo.", "step"],
          [0, "Entonces primero sacamos esto del camino. Yo te cubro.", "bob"],
        ], "Sera");
    }, 900);
    return null;
  }
  if (r === 2) {
    const iso = deReserva("h3");
    const en = layout([
      [6, 9],
      [6, 9],
      [7, 9],
    ]);
    add(mkMon("cerdo", en[0]), 0.8);
    add(mkMon("cerdo", en[1]), 0.8);
    add(mk("Esqueleto salvaje", "s0", 1, 18, 8, 1, 3, 1, en[2]));
    if (iso) {
      // al frente, para que se la vea rodeada (y no tapada por los enemigos)
      const p =
        [
          [5, 6],
          [6, 6],
          [5, 7],
          [6, 5],
          [4, 7],
        ].find(([c, r]) => !at(c, r) && !propBlocked(c, r) && !propAt(c, r)) ||
        freeCellE(5) ||
        [6, 4];
      iso.c = p[0];
      iso.r = p[1];
      iso.hc = [3, 6];
      iso.hp = Math.ceil(iso.mhp * 0.45);
      U.push(iso);
      HIST.isolde = 1;
      const laz = deReserva("h8");
      if (laz) {
        const q = [
          [iso.c - 1, iso.r],
          [iso.c, iso.r + 1],
          [iso.c - 1, iso.r + 1],
          [iso.c, iso.r - 1],
        ].find(([c, r]) => c >= 0 && r >= 0 && c < N && r < N && !at(c, r) && !propBlocked(c, r) && !propAt(c, r));
        const pp = q || freeCellE(4) || [5, 5];
        laz.c = pp[0];
        laz.r = pp[1];
        laz.hc = [2, 5];
        laz.hp = Math.ceil(laz.mhp * 0.7);
        U.push(laz);
      }
      setTimeout(() => lazarusEscena(iso, laz), 900);
    }
    return null;
  }
  if (r === 3) {
    const en = layout([
      [5, 9],
      [6, 9],
      [6, 9],
      [7, 9],
    ]);
    add(mkMon("cerdo", en[0]), 0.85);
    add(mkMon("lobo", en[1]), 0.85);
    add(mk("Esqueleto salvaje", "s1", 1, 18, 8, 1, 3, 1, en[2]));
    add(mkMon("cerdo", en[3]), 0.85);
    if (HIST.shiv.estado === "nunca") setTimeout(shivTrato, 1100);
    return null;
  }
  // ronda del jefe
  const en = layout([
    [7, 9],
    [5, 9],
    [6, 9],
  ]);
  const b = mkMonBoss(MBOSS[3], en[0]);
  b.boss = true;
  b.aff = BAFF[b.name] || affOf(b);
  b.name = "Mamporro"; // jefe de los hombres cerdo (nombre elegido por el creador)
  b.minaJefe = true;
  add(b, 1); // v104: vida completa (con Lazarus llegás con un aliado más)
  add(mkMon("cerdo", en[1]), 0.85);
  add(mkMon("cerdo", en[2]), 0.85);
  setTimeout(() => {
    const l = lider();
    charla("mina", b, l, [
      [0, "Grrr... ¿Ustedes también vienen por la pieza? Llegaron tarde. Es mía.", "step"],
      [1, "No sabes ni lo que es.", "lean"],
      [0, "Sé que brilla y que alguien pagará por ella. Con eso me alcanza.", "bob"],
    ], "Mamporro");
  }, 900);
  return b;
}
async function shivTrato() {
  const l = lider();
  if (!l) return;
  const s = mk("Shivalva", "shiv", 0, 26, 9, 1, 4, 1, [0, 0]);
  imgShiv();
  s.race = "elfo";
  s.sub = "mestiza";
  s.fem = true;
  s.cls = "ladron";
  s.wp = WP.c_ladron.map((x) => Object.assign({}, x));
  s.wi = 0;
  s.spd = (s.spd || 5) + 2;
  s.skl = (s.skl || 5) + 2;
  s.shiv = true;
  s.hc = [2, 7];
  await charla("mina", s, l, [
    [0, "Tranquila, tranquila. Si quisiera robarte, ya no tendrías la bolsa.", "lean"],
    [1, "¿Quién eres?", "step"],
    [0, "Shivalva. Conozco estas galerías mejor que los cerdos que las ensucian. Tú buscas algo y yo sé dónde está la salida.", "bob"],
    [0, "Te ayudo a llegar abajo y a salir viva. A cambio, me quedo con una parte de lo que juntes aquí dentro. Un trato justo, ¿no?", "lean"],
  ], "Shivalva");
  const v = await elegir("EL TRATO DE SHIVALVA", "Te acompaña hasta el final de la mina a cambio de una parte del oro que ganes aquí dentro.", [
    ["Aceptar el trato", 1, "Se une ahora. Al salir de la mina se lleva su parte."],
    ["Rechazarla", 0, "Sigue su camino sola."],
  ]);
  if (v) {
    HIST.shiv.estado = "grupo";
    HIST.shiv.g0 = GOLD;
    const p = celdaGrupo();
    s.c = p[0];
    s.r = p[1];
    U.push(s);
    floorDirty = true;
    $("log").textContent = "Shivalva se une al grupo hasta salir de la mina.";
  } else {
    HIST.shiv.estado = "rechazada";
    $("log").textContent = "Shivalva se encoge de hombros y desaparece por una galería lateral.";
  }
}
/** Al salir de la mina: Shivalva cobra su parte y se va por un tiempo. */
async function minaSalir() {
  HIST.fase = "brasa";
  HIST.pieza = true;
  // v106: comida para 3 rondas (1 ración por personaje y ronda)
  HIST.comida = 3 * Math.max(1, heroes().filter((u) => !u.shiv).length);
  const s = U.find((u) => u.shiv);
  if (s && HIST.shiv.estado === "grupo") {
    const parte = Math.max(10, Math.round(Math.max(0, GOLD - HIST.shiv.g0) * 0.3));
    GOLD = Math.max(0, GOLD - parte);
    goldSet();
    const l = lider();
    await charla("mina", s, l, [
      [0, "Bueno, salimos. Y enteras, que no es poco. Mi parte: " + parte + " de oro, como quedamos.", "lean"],
      [0, "Tengo asuntos que atender. No me extrañes demasiado; a lo mejor nos cruzamos otra vez.", "bob"],
    ], "Shivalva");
    HIST.shiv.estado = "fuera";
    HIST.shiv.mis0 = HIST.misTot;
    HIST.shiv.u = unitSer(s);
    rmU(s);
  }
  // la pieza
  {
    const l = lider(),
      o = heroes().find((u) => u !== l) || l;
    await charla("mina", o, l, [
      [0, "El cerdo la tenía guardada como un tesoro. Mira el sello: un martillo sobre un yunque.", "lean"],
      [1, "Es de los herreros. Del pueblo de aquí cerca... Brasa.", "step"],
      [0, "Entonces vamos a devolverla. Aunque dudo que nos reciban con flores.", "bob"],
    ], o.name);
  }
  enterPueblo();
}

/* =====================================================================
 * 2. MISIONES (cazar, escoltar, recuperar, aguantar)
 * Las da Orlana en el gremio del campamento y el tablón del gremio de
 * herreros en Brasa. Se juegan en la ronda siguiente.
 * ===================================================================== */
const MTIPOS = {
  cazar: {
    n: "Cazar",
    ic: "🎯",
    d: "Abate al objetivo marcado (★) antes del turno 5 o escapará.",
    nombres: ["Cazar al cabecilla", "Una presa con recompensa", "El que no debía escapar"],
  },
  escoltar: {
    n: "Escoltar",
    ic: "🛡",
    d: "Una caravanera viaja con ustedes: la mueves tú y tiene que sobrevivir.",
    nombres: ["Escolta a la caravanera", "Paso seguro", "Mercancía delicada"],
  },
  recuperar: {
    n: "Recuperar",
    ic: "📦",
    d: "Hay un cofre robado en el campo: llega hasta él antes de que termine la ronda.",
    nombres: ["El cofre robado", "Lo que se llevaron", "Carga perdida"],
  },
  aguantar: {
    n: "Aguantar",
    ic: "⏳",
    d: "Llegan más enemigos: resiste 5 turnos y se retiran.",
    nombres: ["Aguantar la posición", "Hasta que lleguen refuerzos", "No ceder terreno"],
  },
};
const MTURNOS = 5;
function misOferta(origen) {
  const ks = Object.keys(MTIPOS).sort(() => Math.random() - 0.5).slice(0, 3);
  return ks.map((k) => ({
    tipo: k,
    n: MTIPOS[k].nombres[ri(0, 2)],
    oro: 25 + 5 * ROUND + ri(0, 10),
    origen,
  }));
}
/** Misiones especiales que se suman al tablón según la historia. */
function misEspeciales(origen) {
  const L = [];
  if (origen === "brasa" && HIST.brunna === 1)
    L.push({ tipo: "aguantar", n: "Bandidos en la fundición", oro: 40, origen, esp: "brunna" });
  // v106: Roxy ya no sale en Brasa: se une ganando un torneo de 3 peleas en una región (cuando exista el mapa)
  return L;
}
function misionesUI(origen) {
  const k = origen || "campamento";
  if (!HIST.ofertas[k]) HIST.ofertas[k] = misOferta(k);
  npcPanel(k === "brasa" ? "ORLANA · TABLÓN DE MISIONES" : "ORLANA · MISIONES DEL GREMIO", (body, render, say) => {
    if (MISION) {
      const t = MTIPOS[MISION.tipo];
      const c = E("div", "border:2px solid #f0d58c;border-radius:8px;padding:8px 10px;display:grid;gap:4px;background:rgba(240,213,140,.08)");
      c.append(
        E("b", "color:#f4d27c", "En curso: " + t.ic + " " + MISION.n),
        E("small", "color:#cfe9c8", t.d),
        E("small", "color:#ffd34d", "Recompensa: " + MISION.oro + " de oro" + (MISION.origen === "brasa" ? " · reputación en Brasa" : "")),
      );
      const x = B("Abandonar la misión", () => {
        if (MISION.esp === "brunna") HIST.brunna = 1;
        MISION = null;
        say("Misión abandonada.");
        render();
      });
      c.append(x);
      body.append(c, E("div", "color:#b8aa94;text-align:center", "Se juega en la próxima ronda. Termínala antes de aceptar otra."));
      return;
    }
    body.append(E("div", "color:#cfe9c8;text-align:center", "Elige una misión. Se juega en la próxima ronda."));
    const ofs = misEspeciales(k).concat(HIST.ofertas[k]);
    ofs.forEach((m) => {
      const t = MTIPOS[m.tipo];
      const c = E("div", "border:2px solid #5a4a3d;border-radius:8px;padding:8px 10px;display:grid;gap:4px;background:rgba(0,0,0,.25)");
      c.append(
        E("b", "color:" + (m.esp ? "#ffb3c8" : "#f4d27c"), t.ic + " " + m.n + (m.esp ? " ✦" : "")),
        E("small", "color:#cfe9c8", t.n + ": " + t.d),
        E("small", "color:#ffd34d", "Recompensa: " + m.oro + " de oro"),
      );
      c.append(
        B("Aceptar", () => {
          MISION = Object.assign({ estado: "activa" }, m);
          if (!m.esp) HIST.ofertas[k] = HIST.ofertas[k].filter((o) => o !== m);
          say("Misión aceptada: " + m.n + ". Sal a la próxima ronda para cumplirla.");
          render();
        }),
      );
      body.append(c);
    });
  });
}
/** Aplica la misión activa a la ronda recién creada. */
function misionAplicar() {
  if (!MISION || MISION.estado !== "activa") return;
  MISION.estado = "jugando";
  MISION.ok = false;
  MISION.fled = false;
  const t = MISION.tipo;
  const foes = U.filter((u) => u.team && u.alive);
  if (MISION.esp === "brunna") {
    // los atacantes son bandidos: se cambia la ronda entera
    for (const u of foes) rmU(u);
    foes.length = 0;
    const f = 1 + 0.06 * (ROUND - 1);
    layout([
      [6, 9],
      [6, 9],
      [7, 9],
      [7, 9],
    ]).forEach((p) => {
      const u = mkKnight(p);
      u.name = "Bandido";
      u.mhp = Math.round(u.mhp * f * 0.85);
      u.hp = u.mhp;
      U.push(u);
      foes.push(u);
    });
    const br = deReserva("h4");
    if (br) {
      const p = celdaGrupo();
      br.c = p[0];
      br.r = p[1];
      br.escolta = true;
      MISION.brunnaU = br;
      U.push(br);
    }
  }
  if (MISION.esp === "roxy") {
    const rx = deReserva("h6");
    if (rx) {
      const p = celdaGrupo();
      rx.c = p[0];
      rx.r = p[1];
      MISION.roxyU = rx;
      U.push(rx);
    }
  }
  if (t === "cazar" && foes.length) {
    const o = foes.filter((u) => !u.boss).sort((a, b) => b.mhp - a.mhp)[0] || foes[0];
    o.mObj = true;
    o.name = "★ " + o.name;
    o.mhp = Math.round(o.mhp * 1.4);
    o.hp = o.mhp;
    MISION.obj = o;
  }
  if (t === "escoltar") {
    const p = freeCellE(0) || [1, 7];
    imgEsc();
    const e = mk("Caravanera", "esc", 0, 20 + ROUND, 3, 1, 3, 1, p);
    e.summ = true;
    e.escolta = true;
    e.noAtk = true;
    e.fem = true;
    e.noPris = true;
    MISION.esc = e;
    U.push(e);
  }
  if (t === "recuperar") {
    const L = [];
    for (let c = 6; c < N; c++)
      for (let r = 0; r < N; r++)
        if (!U.some((u) => u.alive && u.c === c && u.r === r) && !propBlocked(c, r) && !propAt(c, r)) L.push([c, r]);
    const p = L.length ? L[ri(0, L.length - 1)] : [8, 1];
    MISION.prop = { kind: "chest", c: p[0], r: p[1], blocked: false, cover: false, scale: 0.42, used: false, mision: true };
    PROPS.push(MISION.prop);
  }
  if (t === "aguantar") {
    const en = layout([
      [7, 9],
      [6, 9],
    ]);
    const f = 1 + 0.06 * (ROUND - 1);
    en.forEach((p, i) => {
      const u = MISION.esp === "brunna" ? mkKnight(p) : mkMon(Object.keys(MON)[ri(0, 5)], p);
      u.mhp = Math.round(u.mhp * f);
      u.hp = u.mhp;
      if (MISION.esp === "brunna") u.name = "Bandido";
      U.push(u);
    });
  }
  floorDirty = true;
  setTimeout(() => {
    showBanner(MTIPOS[t].ic + " " + MISION.n);
    $("info").textContent = "Misión: " + MTIPOS[t].d;
  }, 1300);
}
/** Cierra la misión al ganar la ronda. Devuelve el texto del resultado. */
function misionCerrar() {
  if (!MISION || MISION.estado !== "jugando") return "";
  const m = MISION,
    t = m.tipo;
  let ok = true,
    porque = "";
  if (t === "cazar" && (m.fled || (m.obj && m.obj.alive))) {
    ok = false;
    porque = "el objetivo escapó";
  }
  if (t === "escoltar" && (!m.esc || !m.esc.alive)) {
    ok = false;
    porque = "la caravanera cayó";
  }
  if (t === "recuperar" && !m.ok) {
    ok = false;
    porque = "nadie llegó al cofre";
  }
  if (m.esp === "brunna" && m.brunnaU && !m.brunnaU.alive) {
    ok = false;
    porque = "Brunna cayó defendiendo la fundición";
  }
  if (m.esc) rmU(m.esc);
  if (m.prop) {
    const i = PROPS.indexOf(m.prop);
    if (i >= 0) PROPS.splice(i, 1);
  }
  MISION = null;
  let txt;
  if (ok) {
    GOLD += m.oro;
    goldSet();
    HIST.misTot++;
    if (m.origen === "brasa") {
      HIST.misB++;
      brasaRepAdd(m.esp === "brunna" ? 15 : 10);
    }
    const rac = 2 + ri(0, 2);
    HIST.comida = (HIST.comida || 0) + rac;
    txt = "✔ Misión cumplida: " + m.n + " (+" + m.oro + " de oro, +" + rac + " raciones).";
    if (m.esp === "brunna") {
      HIST.brunna = 2;
      if (m.brunnaU) {
        m.brunnaU.alive = true;
        m.brunnaU.hp = Math.max(1, m.brunnaU.hp);
        delete m.brunnaU.escolta;
      }
      txt += " Brunna se une al grupo.";
    }
    if (m.esp === "roxy") {
      HIST.roxy = 2;
      txt += " Roxy se une al grupo.";
    }
  } else {
    txt = "✘ Misión fallida: " + m.n + " (" + porque + ").";
    if (m.esp === "brunna") {
      HIST.brunna = 1;
      if (m.brunnaU) {
        rmU(m.brunnaU);
        m.brunnaU.alive = true;
        HIST.reserva.push(m.brunnaU);
      }
      txt += " Puedes volver a intentarlo desde Brasa.";
    }
    if (m.esp === "roxy" && m.roxyU) {
      rmU(m.roxyU);
      m.roxyU.alive = true;
      HIST.reserva.push(m.roxyU);
    }
  }
  return txt;
}
// el cofre de la misión
const _triggerProp = triggerProp;
window.triggerProp = function (u) {
  const p = propAt(u.c, u.r);
  if (p && p.mision && !p.used && !u.team) {
    p.used = true;
    if (MISION) MISION.ok = true;
    showBanner("📦 ¡Cofre recuperado!");
    $("log").textContent = u.name + " recupera el cofre robado.";
    return;
  }
  return _triggerProp.apply(this, arguments);
};
// aguantar y cazar se miran en cada chequeo de fin de ronda
const _checkEnd = checkEnd;
window.checkEnd = function () {
  if (MISION && MISION.estado === "jugando" && !over) {
    if (MISION.tipo === "aguantar" && turn > MTURNOS && heroes().length) {
      for (const u of U)
        if (u.team && u.alive && !u.neutral) {
          u.alive = false;
          u.alpha = 0;
          u.noPris = true;
        }
      showBanner("¡Se retiran!");
    }
    if (MISION.tipo === "cazar" && MISION.obj && MISION.obj.alive && turn >= MTURNOS) {
      const o = MISION.obj;
      o.alive = false;
      o.alpha = 0;
      o.noPris = true;
      MISION.fled = true;
      showBanner("El objetivo escapó");
    }
  }
  return _checkEnd.apply(this, arguments);
};

/* ---------- rondas: mina, misiones y Shivalva enemiga ---------- */
const _spawnRound = spawnRound;
window.spawnRound = function (r) {
  if (HIST.fase === "nuevo" && r === 1) minaPreparar();
  if (HIST.fase === "mina" && r <= MINAR) return minaSpawn(r);
  // tras la mina, la ronda 5 es normal (el jefe de la mina ya fue)
  const out = _spawnRound.call(this, r === 5 && HIST.fase !== "nuevo" ? 6 : r);
  // con pocas heroínas tras la mina, no más enemigos que heroínas + 2 (mínimo 4); el jefe se queda
  if (HIST.fase === "brasa") {
    const tope = Math.max(4, heroes().length + 2),
      en = U.filter((u) => u.team && u.alive && !u.boss);
    for (const u of en.slice(Math.max(0, tope - (out ? 1 : 0)))) rmU(u);
  }
  if (HIST.shiv.estado === "enemiga" && !HIST.shiv.peleada) {
    HIST.shiv.peleada = 1;
    const p = freeCellE(6);
    if (p) {
      const s = mk("Shivalva", "shiv", 1, 34 + ROUND, 11, 2, 4, 1, p);
      imgShiv();
      s.fem = true;
      s.race = "elfo";
      s.kind = "corta";
      s.anim = "sk";
      s.noPris = true;
      U.push(s);
    }
  }
  misionAplicar();
  return out;
};
const _roundWon = roundWon;
window.roundWon = function () {
  const res = misionCerrar();
  _roundWon.apply(this, arguments);
  const L = $("log");
  if (res) L.insertAdjacentHTML("afterbegin", "<b>" + res + "</b><br>");
  if (HIST.fase === "mina") {
    const rc = $("rc"),
      rg = $("rg");
    if (rc) rc.remove();
    if (ROUND >= MINAR) {
      if (rg) rg.remove();
      const b = document.createElement("button");
      b.className = "pri";
      b.textContent = "Salir de la mina →";
      b.onclick = () => {
        L.textContent = "";
        minaSalir();
      };
      L.append(" ", b);
    } else if (rg) rg.textContent = "Seguir bajando →";
    return;
  }
  if (HIST.fase === "brasa") {
    const b = document.createElement("button");
    b.className = "pri";
    b.textContent = "Ir a Brasa →";
    b.onclick = () => {
      STREAK = 0;
      L.textContent = "";
      enterPueblo();
    };
    L.append(" ", b);
  }
  shivVuelve();
};
/** Shivalva vuelve tras 2 misiones. */
async function shivVuelve() {
  if (HIST.shiv.estado !== "fuera" || HIST.misTot - HIST.shiv.mis0 < 2 || !HIST.shiv.u) return;
  const s = rebuildU(HIST.shiv.u);
  imgShiv();
  const l = lider();
  if (!l) return;
  await charla("mina", s, l, [
    [0, "Vaya, vaya. Sigues viva. ¿No me vas a saludar?", "lean"],
    [1, "Te fuiste con tu parte y sin mirar atrás.", "step"],
    [0, "Tenía asuntos. Y ahora tengo tiempo. ¿Me quieres de vuelta o vas a ponerte difícil?", "bob"],
  ], "Shivalva");
  const v = await elegir("SHIVALVA VUELVE", "Puedes recibirla en el grupo o echarle en cara cómo se fue.", [
    ["Recibirla", 1, "Se une al grupo."],
    ["Echarle en cara que se fue", 0, "Se ofende, se va y vuelve como enemiga."],
  ]);
  if (v) {
    HIST.shiv.estado = "vuelta";
    unirAlGrupo(s);
    $("log").insertAdjacentHTML("beforeend", "<br>Shivalva vuelve al grupo.");
  } else {
    HIST.shiv.estado = "enemiga";
    $("log").insertAdjacentHTML("beforeend", "<br>Shivalva se va ofendida. No será la última vez que la veas.");
  }
}

/* ---------- guardado ---------- */
const _snapGame = snapGame;
window.snapGame = function () {
  const s = _snapGame.apply(this, arguments);
  const h = Object.assign({}, HIST, { reserva: HIST.reserva.map(unitSer) });
  s.hist = JSON.parse(JSON.stringify(h));
  s.mision = MISION && MISION.estado === "activa" ? Object.assign({}, MISION) : null;
  return s;
};
const _loadSnap = loadSnap;
window.loadSnap = function (s) {
  HIST = Object.assign(histNuevo(), (s && s.hist) || { fase: "brasa" });
  HIST.reserva = (HIST.reserva || []).map(rebuildU);
  MISION = s && s.mision ? s.mision : null;
  PUEBLO = null;
  return _loadSnap.apply(this, arguments);
};

/* =====================================================================
 * 3. VESPER, LA PENITENTE
 * Cura con su propia sangre (Blood Pact), roba vida para el grupo,
 * desangra y arrastra con las cadenas, y pega más fuerte herida.
 * ===================================================================== */
HM.h5 = ["demonio", "penitente"];
ROLE.penitente = "Penitente";
const PEN = { umbral: 0.5, bonus: 3, robo: 0.3, sangrado: 0.35 };
const esPen = (u) => u && u.img === "h5" && !u.team;
const _strike = strike;
window.strike = async function (a, b, counter, mul, dbl) {
  const pen = esPen(a) && b && b.team !== a.team;
  if (!pen) return _strike.apply(this, arguments);
  const hp0 = b.hp,
    d0 = dist(a, b),
    herida = a.hp < a.mhp * PEN.umbral;
  if (herida) a.atk += PEN.bonus;
  try {
    await _strike.apply(this, arguments);
  } finally {
    if (herida) a.atk -= PEN.bonus;
  }
  const dmg = Math.max(0, hp0 - Math.max(0, b.hp));
  if (dmg <= 0) return;
  // robo de vida: va al aliado más herido a 2 casillas (ella incluida)
  const al = U.filter((u) => u.alive && !u.team && !u.pile && dist(u, a) <= 2 && u.hp < u.mhp).sort(
    (x, y) => x.hp / x.mhp - y.hp / y.mhp,
  )[0];
  if (al) {
    const n = Math.min(al.mhp - al.hp, Math.max(1, Math.ceil(dmg * PEN.robo)));
    al.hp += n;
    const P = ctr(al.c, al.r);
    float(P.x, P.y - IM[al.img].height * S - 22, "+" + n + " 🩸", "#ff7a8a");
  }
  if (b.alive && Math.random() < PEN.sangrado) await applyStatus(b, "bld", 2, a);
  // arrastre: si pegó desde 2 casillas, tira al enemigo hacia ella
  if (b.alive && !b.boss && d0 >= 2) {
    const dc = Math.sign(a.c - b.c),
      dr = Math.sign(a.r - b.r),
      opts = [];
    if (dc) opts.push([b.c + dc, b.r]);
    if (dr) opts.push([b.c, b.r + dr]);
    const p = opts.find(([c, r]) => c >= 0 && r >= 0 && c < N && r < N && !at(c, r) && !propBlocked(c, r));
    if (p) {
      b.c = p[0];
      b.r = p[1];
      const P = ctr(b.c, b.r);
      float(P.x, P.y - 120, "⛓ Arrastrado", "#c9b6ff");
      floorDirty = true;
    }
  }
  if (herida) $("log").textContent += " (" + a.name + " herida pega más fuerte.)";
};

/* =====================================================================
 * 4. CAMPAMENTO: fogata (edificio), burdel con la barra de Marta,
 *    la cárcel y las misiones de Orlana.
 * ===================================================================== */
// Fogata quieta: se dibuja una vez y se ordena por profundidad como un edificio.
// (La fogata animada sigue en drawFx "campfire", guardada para más adelante.)
const FOGATA_SC = 0.55 / 0.42;
CAMPSPR.fogata = (() => {
  const c = document.createElement("canvas");
  c.width = 150;
  c.height = 210;
  const x = c.getContext("2d");
  x.translate(75, 191);
  x.scale(FOGATA_SC, FOGATA_SC);
  // piedras
  x.fillStyle = "#4a4440";
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * 6.28;
    x.beginPath();
    x.ellipse(Math.cos(a) * 40, Math.sin(a) * 12, 9, 6, 0, 0, 6.3);
    x.fill();
  }
  x.fillStyle = "#2b1d12";
  for (const a of [-0.5, 0.5, 0]) {
    x.save();
    x.rotate(a);
    x.fillRect(-34, -6, 68, 10);
    x.restore();
  }
  for (const [dx, w, h] of [
    [-14, 30, 70],
    [14, 28, 62],
    [0, 40, 100],
    [-4, 22, 126],
  ])
    flame(x, dx, 0, w, h, 2 + dx, 1);
  x.globalAlpha = 1;
  return c.toDataURL("image/png");
})();
LOCS.fogata = "fogata";
CAMPFIX.fogata = [5, 5];
// las heroínas aparecen a los costados, no delante del fuego
CAMPHERO.splice(0, CAMPHERO.length, [4, 6], [6, 4], [7, 6]);
NPCDEF.push(["Fogata", "fogata", "#ffb060"]);
// brillo lento en el suelo, debajo de la fogata
const _drawU = drawU;
window.drawU = function (u, now) {
  if (SAFE && u.npc && u.role === "fogata") {
    const P = ctr(u.c, u.r),
      k = 0.75 + 0.25 * Math.sin(now / 900) + 0.06 * Math.sin(now / 237);
    g.save();
    g.globalCompositeOperation = "lighter";
    const gr = g.createRadialGradient(P.x, P.y + 8, 4, P.x, P.y + 8, 120);
    gr.addColorStop(0, "rgba(255,150,60," + 0.32 * k + ")");
    gr.addColorStop(1, "rgba(255,120,40,0)");
    g.fillStyle = gr;
    g.beginPath();
    g.ellipse(P.x, P.y + 8, 120, 50, 0, 0, 6.3);
    g.fill();
    g.restore();
  }
  return _drawU.apply(this, arguments);
};
/** Menú de la fogata: unidades y formación, armas y armaduras, pasar objetos, charlas. */
function fogataUI() {
  busy = true;
  const old = $("npcp");
  if (old) old.remove();
  const ov = E(
    "div",
    'position:fixed;inset:0;z-index:99996;display:flex;align-items:flex-end;justify-content:center;padding:14px 14px 4vh;background:#05070f center/cover no-repeat;font-family:"Courier New",ui-monospace,monospace;color:#f8edcf;text-shadow:2px 2px 0 #000',
  );
  ov.style.backgroundImage = "linear-gradient(180deg,rgba(5,7,15,.15),rgba(5,7,15,.55)),url(" + FOGATA_BG + ")";
  ov.id = "npcp";
  const pn = E(
    "div",
    "box-sizing:border-box;width:min(640px,96vw);padding:12px 14px;border:2px solid #f0d58c;border-radius:8px;background:rgba(22,17,31,.86);display:grid;gap:8px",
  );
  pn.append(
    E("div", 'font:900 20px "Courier New",monospace;letter-spacing:2px;color:#f4d27c;text-align:center', "LA FOGATA"),
    E("div", "text-align:center;color:#cfe9c8;font-style:italic", "El grupo se sienta alrededor del fuego."),
  );
  const t0 = performance.now();
  const go = (f) => () => {
    if (performance.now() - t0 < 400) return;
    ov.remove();
    busy = false;
    f();
  };
  const grid = E("div", "display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:8px");
  [
    ["⚔ Unidades y formación", "Quién pelea y dónde se ubica", () => escuadraUI()],
    ["🛡 Armas, armaduras y Petras", "El equipo de cada una", () => grupoUI("grupo")],
    ["🎒 Pasar objetos", "Repartir objetos entre el grupo", () => pasarObjetosUI()],
    [
      "💬 Charlas del grupo",
      "Conversaciones y vínculos",
      () => {
        campImgInit();
        cA = 0;
        cB = Math.min(1, campRoster().length - 1);
        torreUI(null, safeLead);
      },
    ],
  ].forEach(([t, d, f]) => {
    const bt = B(t, go(f));
    bt.style.cssText += ";width:100%;padding:10px 12px;text-align:left";
    const c = E("div", "display:grid;gap:3px");
    c.append(bt, E("small", "color:#b8aa94;padding:0 4px", d));
    grid.append(c);
  });
  pn.append(
    grid,
    B("Levantarse", () => {
      ov.remove();
      busy = false;
    }),
  );
  ov.append(pn);
  document.body.append(ov);
}
// Burdel: ahora también tiene la barra de Marta (taberna y burdel juntos).
BLDG.bld_burdel.res.push("aldeano1");
RESDESC.aldeano1 = "Marta · la barra";
// La taberna pasa a ser la cárcel (sprite provisional: la carreta oscurecida y con rejas).
{
  const d = NPCDEF.find((x) => x[1] === "taberna");
  if (d) d[0] = "Cárcel";
}
LOCW.taberna = "margarett";
NPCV.taberna = Object.assign({}, NPCV.taberna, {
  bg: "gremio",
  open: "¿Qué hacemos con las presas?",
  hi: (l) => [[0, "Las presas siguen aquí, " + l.name + ". Nadie se escapa de mi cárcel.", "lean"]],
  intro: (l) => [
    [0, "Ahora la cárcel es mía. Las que capturen en combate quedan aquí encerradas.", "lean"],
    [1, "¿Y qué hacemos con ellas?", "step"],
    [0, "Puedes convencerlas de unirse, soltarlas o eliminarlas. Más adelante, también interrogarlas. Las que no decidas se quedan presas las rondas que haga falta.", "bob"],
  ],
  bye: ["Yo las vigilo."],
});
if (typeof TXTP !== "undefined" && TXTP && TXTP.taberna) delete TXTP.taberna; // el paquete de texto viejo era de la taberna
CAMPSPR.taberna = (() => {
  // se arma al cargar la carreta original
  const base = "assets/6c751d8fb678d082.webp";
  const i = new Image();
  i.onload = () => {
    if (i._hecha) return;
    const c = document.createElement("canvas");
    c.width = i.width;
    c.height = i.height;
    const x = c.getContext("2d");
    x.filter = "grayscale(.55) brightness(.78)";
    x.drawImage(i, 0, 0);
    x.filter = "none";
    x.globalCompositeOperation = "source-atop";
    x.fillStyle = "#1b1b22";
    for (let k = 0; k < 9; k++) x.fillRect(c.width * (0.2 + k * 0.07), c.height * 0.25, 9, c.height * 0.5);
    x.fillRect(c.width * 0.18, c.height * 0.3, c.width * 0.62, 8);
    x.fillRect(c.width * 0.18, c.height * 0.68, c.width * 0.62, 8);
    i._hecha = 1;
    const im = IM.npc_taberna;
    CAMPSPR.taberna = c.toDataURL("image/png");
    if (im) im.src = CAMPSPR.taberna;
  };
  i.src = base;
  return base;
})();
// Orlana da las misiones del gremio
window.gestorUI = () => misionesUI(PUEBLO ? "brasa" : "campamento");
// la fogata y los lugares de Brasa se abren desde aquí
const _safeTalk2 = safeTalk2;
window.safeTalk2 = function (npc, lead) {
  const role = npc && npc.role;
  if (role === "fogata") return fogataUI();
  if (role && role.startsWith("b_")) return brasaTalk(npc, lead);
  return _safeTalk2.apply(this, arguments);
};

/* =====================================================================
 * 5. BRASA, el pueblo de los herreros
 * Casa de Doña Remedios, Gremio de Herreros (Brann), taberna y mercado.
 * Pueblo humano: la reputación empieza según tu raza.
 * ===================================================================== */
const PREJ = {
  humano: 15,
  elfo: 0,
  mestiza: 0,
  enano: 5,
  orco: -15,
  demonio: -20,
  drow: -20,
  goblin: -15,
  petra: -10,
  elemental: -10,
};
const RAZAF = { humano: "humana", elfo: "elfa", drow: "drow", enano: "enana", orco: "orca", demonio: "demonia", goblin: "goblin", petra: "petravaranus", elemental: "elemental", pez: "gente pez" },
  RAZAM = { humano: "humano", elfo: "elfo", drow: "drow", enano: "enano", orco: "orco", demonio: "demonio", goblin: "goblin", petra: "petravaranus", elemental: "elemental", pez: "gente pez" };
const RAZAN = (r) => ((HIST.fem === false ? RAZAM : RAZAF)[r] || r || "forastera");
function brasaRepIni() {
  if (HIST.rep != null) return;
  const cu = U.concat(SAVED ? SAVED.U : []).find((u) => u.img === "custom");
  const raza = cu ? (cu.sub === "drow" ? "drow" : cu.race) : "humano";
  HIST.prej = PREJ[raza] != null ? PREJ[raza] : 0;
  HIST.raza = raza;
  HIST.fem = cu ? cu.fem !== false : true;
  HIST.rep = HIST.prej;
}
function brasaRepAdd(n) {
  brasaRepIni();
  HIST.rep = Math.max(-50, Math.min(100, HIST.rep + n));
}
const repTxt = () =>
  HIST.rep >= 40 ? "te aprecian" : HIST.rep >= 20 ? "confían en ti" : HIST.rep >= 0 ? "te miran con cautela" : "desconfían de ti";
const BRANN_REP = 20,
  BRANN_MIS = 3;

// Arte del pueblo: casas repetidas con techos de otro color, la torre, carretas, barriles, rocas, muros.
const BRASA_BG = "assets/f8dcebc8abb4c761.jpg";
const BRASA_ART = {
  // v107: arte nuevo de Ronda (Brasa de herreros). [ruta, tono, escala]
  b_remedios: ["assets/e8562cd2c3f66874.webp", 0, 1],
  b_gremio: ["assets/5ea7b166bfe749e9.webp", 0, 1],
  b_taberna: ["assets/adcdfca64f74470e.webp", 0, 1],
  b_mercado: ["assets/9ec162702b058b10.webp", 0, 1],
  b_forja: ["assets/fb6e7c08cd9beeef.webp", 0, 1],
  b_casa1: ["assets/28cfb43f96bbc291.webp", 0, 1],
  b_casa2: ["assets/6af07abb87fe0396.webp", 0, 1],
  b_casa3: ["assets/f40f25a65d2156f5.webp", 0, 1],
  b_casa4: ["assets/02682fc5e1688758.webp", 0, 1],
  b_casa5: ["assets/e48b8497d8c1f5d3.webp", 0, 1],
  b_cofre: ["assets/dc2855f9c72669bd.webp", 0, 0.34],
};
const BRASA_DEF = [
  ["Casa de Doña Remedios", "b_remedios", "#9fd0ff"],
  ["Gremio de Herreros", "b_gremio", "#ffb27a"],
  ["Taberna del Yunque", "b_taberna", "#ffe0a0"],
  ["Mercado", "b_mercado", "#f4d27c"],
  ["Fragua", "b_forja", "#ffb27a"],
  ["Casa", "b_casa1", "#d8c8b0"],
  ["Casa", "b_casa2", "#d8c8b0"],
  ["Casa", "b_casa3", "#d8c8b0"],
  ["Cofre", "b_cofre", "#c8a878"],
];
const BRASA_FIX = {
  b_gremio: [0, 3],
  b_forja: [3, 0],
  b_taberna: [1, 7],
  b_mercado: [7, 1],
  b_remedios: [9, 5],
  b_casa1: [4, 9],
  b_casa2: [1, 9],
  b_casa3: [5, 0],
  b_cofre: [6, 8],
};
const BRASA_HERO = [
  [5, 6],
  [6, 6],
  [4, 6],
];
let BRASA_SPR = null;
/** Prepara los sprites del pueblo (techos recoloreados y escalas). */
function brasaArte() {
  if (BRASA_SPR) return Promise.resolve();
  const srcs = [...new Set(Object.values(BRASA_ART).map((a) => a[0]))];
  return Promise.all(
    srcs.map(
      (s) =>
        new Promise((ok) => {
          const i = new Image();
          i.onload = () => ok([s, i]);
          i.onerror = () => ok([s, null]);
          i.src = s;
        }),
    ),
  ).then((L) => {
    const im = Object.fromEntries(L);
    BRASA_SPR = {};
    for (const k in BRASA_ART) {
      const [s, hue, sc] = BRASA_ART[k],
        i = im[s];
      if (!i) continue;
      const c = document.createElement("canvas");
      c.width = Math.round(i.width * sc);
      c.height = Math.round(i.height * sc);
      const x = c.getContext("2d");
      x.imageSmoothingEnabled = sc < 1;
      x.drawImage(i, 0, 0, c.width, c.height);
      if (hue) {
        // solo el techo (la mitad de arriba del dibujo)
        x.save();
        x.beginPath();
        x.rect(0, 0, c.width, c.height * 0.5);
        x.clip();
        x.clearRect(0, 0, c.width, c.height * 0.5);
        x.filter = "hue-rotate(" + hue + "deg) saturate(1.1)";
        x.drawImage(i, 0, 0, c.width, c.height);
        x.restore();
      }
      BRASA_SPR[k] = c.toDataURL("image/png");
    }
  });
}
/** Entra a Brasa: usa el motor de la aldea segura con el plano del pueblo. */
async function enterPueblo() {
  await brasaArte();
  brasaRepIni();
  if (!HIST.vistos.llegada) HIST.brunna = Math.max(HIST.brunna, 0);
  PUEBLO = {
    n: "Brasa",
    def: NPCDEF.splice(0, NPCDEF.length, ...BRASA_DEF),
    fix: Object.assign({}, CAMPFIX),
    hero: CAMPHERO.splice(0, CAMPHERO.length, ...BRASA_HERO),
    bg: IM.bgCamp,
  };
  for (const k in CAMPFIX) delete CAMPFIX[k];
  Object.assign(CAMPFIX, BRASA_FIX);
  for (const k in BRASA_SPR) {
    CAMPSPR[k] = BRASA_SPR[k];
    LOCS[k] = k;
    delete IM["npc_" + k];
  }
  const bi = new Image();
  bi.src = BRASA_BG;
  IM.bgCamp = bi;
  enterSafe(true);
}
function puebloRestaurar() {
  if (!PUEBLO) return;
  NPCDEF.splice(0, NPCDEF.length, ...PUEBLO.def);
  CAMPHERO.splice(0, CAMPHERO.length, ...PUEBLO.hero);
  for (const k in CAMPFIX) delete CAMPFIX[k];
  Object.assign(CAMPFIX, PUEBLO.fix);
  IM.bgCamp = PUEBLO.bg;
  for (const k in BRASA_ART) delete LOCS[k];
  PUEBLO = null;
}
const _enterSafe = enterSafe;
window.enterSafe = function () {
  const r = _enterSafe.apply(this, arguments);
  if (PUEBLO) {
    const ov = $("safePick");
    if (ov) {
      const d = ov.querySelectorAll("div");
      if (d[1] && d[1].textContent === "CAMPAMENTO") d[1].textContent = "BRASA";
      for (const x of d)
        if (/^Aquí no hay combate/.test(x.textContent))
          x.textContent = x.textContent.replace(
            "Aquí no hay combate: descansa, compra, cura y habla con la gente.",
            "Brasa, el pueblo de los herreros. Huele a carbón y a hierro caliente.",
          );
    }
  }
  return r;
};
const _beginSafe = beginSafe;
window.beginSafe = function () {
  const r = _beginSafe.apply(this, arguments);
  if (PUEBLO) {
    $("turn").textContent = "Brasa";
    $("log").textContent = "Brasa: toca el suelo para moverte y toca un lugar para entrar.";
    showBanner("Brasa");
    const xb = $("safeHud") && $("safeHud").querySelector("button");
    if (xb) xb.title = "Salir de Brasa hacia la ronda " + (ROUND + 1);
    // humo de la fragua y del gremio
    for (const k of ["b_forja", "b_gremio"]) {
      const u = U.find((q) => q.role === k);
      if (u) {
        const P = ctr(u.c, u.r);
        fx.push({ t: "smoke", x: P.x + 10, y: P.y - 150, l: 1e9, a: 0 });
      }
    }
    if (!HIST.vistos.llegada) {
      HIST.vistos.llegada = 1;
      setTimeout(() => brasaLlegada(), 700);
    }
  }
  return r;
};
const _exitSafe = exitSafe;
window.exitSafe = function () {
  if (busy || $("vn") || $("npcp")) return;
  const enP = !!PUEBLO;
  const r = _exitSafe.apply(this, arguments);
  puebloRestaurar();
  if (enP) {
    const L = $("log");
    if (L) L.innerHTML = L.innerHTML.replace("descansaron en el campamento", "descansaron en Brasa");
  }
  return r;
};
async function brasaLlegada() {
  const l = safeLead || U[0];
  const guardia = { name: "Guardia de Brasa", img: "npc_herrero", c: 0, r: 0 };
  IM.npc_herrero = IM.npc_herrero || npcSprite("herrero") || makeNpcArt("herrero");
  const pos = HIST.prej > 0,
    neg = HIST.prej < 0;
  await charla("forja", guardia, l, [
    [
      0,
      pos
        ? "Alto ahí. Vienen de la mina, ¿no? Se les nota el hollín. Pasen, pero sin armar líos."
        : neg
          ? "Alto. " + (HIST.fem === false ? "Un " : "Una ") + RAZAN(HIST.raza) + " en Brasa... No es común. Aquí cuidamos lo nuestro, que te quede claro."
          : "Alto. No te conozco. En Brasa se trabaja; si vienes a molestar, te vas por donde entraste.",
      "step",
    ],
    [1, "Traemos algo que es de los herreros. Una pieza con su sello.", "lean"],
    [0, "¿La pieza del maestro? ... Eso no lo decido yo. Habla con Doña Remedios, la alcaldesa. Y no te acerques al gremio con esa cosa en la mano.", "bob"],
  ], "Guardia de Brasa");
}
/** Lugares de Brasa. */
function brasaTalk(npc, lead) {
  const role = npc.role;
  if (role === "b_remedios") return remediosUI();
  if (role === "b_gremio") return gremioBrasaUI(lead);
  if (role === "b_taberna") return tabernaBrasaUI();
  if (role === "b_mercado") return mercadoBrasaUI();
  if (role === "b_forja") return herreroUI();
  $("log").textContent = npc.name + ". Nada que hacer aquí por ahora.";
}
function repLinea() {
  return (
    "Reputación en Brasa: " +
    HIST.rep +
    " (" +
    repTxt() +
    ") · prejuicio inicial " +
    (HIST.prej > 0 ? "+" : "") +
    HIST.prej +
    " por ser " +
    RAZAN(HIST.raza)
  );
}
function remediosUI() {
  npcPanel("CASA DE DOÑA REMEDIOS · ALCALDESA", (body, render, say) => {
    body.append(E("div", "color:#cfe9c8;text-align:center", repLinea()));
    if (!HIST.vistos.remedios) {
      HIST.vistos.remedios = 1;
      say(
        HIST.rep >= 10
          ? "Así que ustedes encontraron la pieza. Bienvenidas a Brasa. Los herreros son orgullosos, no esperes que te den las gracias enseguida."
          : "Así que traes la pieza del maestro. Aquí la gente va a pensar que la robaste. Demuestra lo contrario con hechos.",
      );
      if (!HIST.brunna) HIST.brunna = 1;
    } else say("¿Qué necesitas? En este pueblo nadie tiene tiempo de sobra.");
    const c = E("div", "display:grid;gap:6px");
    if (HIST.brunna === 1)
      c.append(
        E(
          "div",
          "border:2px solid #ffb3c8;border-radius:8px;padding:8px 10px;color:#ffe9a8",
          "✦ «Unos bandidos están rondando la fundición. Brunna, la guardiana, no va a aguantar sola. Si la ayudas, el pueblo lo va a saber.» La misión está en el tablón del Gremio de Herreros.",
        ),
      );
    if (HIST.brunna === 2) c.append(E("small", "color:#9dffb8", "Brunna viaja con ustedes. El pueblo lo comenta."));
    const falta = [];
    if (HIST.rep < BRANN_REP) falta.push("más reputación (" + HIST.rep + "/" + BRANN_REP + ")");
    if (HIST.misB < BRANN_MIS) falta.push("misiones para Brasa (" + HIST.misB + "/" + BRANN_MIS + ")");
    c.append(
      E(
        "small",
        "color:#b8aa94",
        HIST.brann
          ? "La pieza ya volvió al gremio."
          : falta.length
            ? "Para que Brann te escuche te falta: " + falta.join(" y ") + "."
            : "Brann ya está dispuesto a escucharte. Ve al Gremio de Herreros.",
      ),
    );
    body.append(c);
  });
}
function gremioBrasaUI(lead) {
  npcPanel("GREMIO DE HERREROS", (body, render, say) => {
    body.append(E("div", "color:#cfe9c8;text-align:center", repLinea()));
    const g = E("div", "display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px");
    const tab = B("📜 Tablón de misiones", () => {
      $("npcp") && $("npcp").remove();
      misionesUI("brasa");
    });
    const orl = B("🗣 Hablar con Orlana", () => {
      $("npcp") && $("npcp").remove();
      orlanaUI();
    });
    const br = B(HIST.brann ? "⚒ Brann (pieza devuelta)" : "⚒ Hablar con Brann", () => brannHablar(say, render, lead));
    if (HIST.brann) br.disabled = true;
    const xs = [tab, orl, br];
    // v110: Ximena se recluta acá
    if (typeof ximenaReclutar === "function" && !(HIST.campo || []).includes("ximena"))
      xs.push(B("📚 Una mujer entre los libros del gremio", () => ximenaReclutar(lead)));
    for (const b of xs) b.style.cssText += ";width:100%;padding:10px 12px";
    g.append(...xs);
    body.append(g);
  });
}
async function brannHablar(say, render, lead) {
  if (!HIST.pieza || HIST.brann) return;
  if (HIST.rep < BRANN_REP || HIST.misB < BRANN_MIS) {
    say(
      "Brann ni levanta la vista del yunque: «¿Tú otra vez? Sé lo que tienes. No hablo con gente que no conozco. Trabaja para el pueblo y después veremos.»",
    );
    return;
  }
  $("npcp") && $("npcp").remove();
  const v = await elegir(
    "BRANN, MAESTRO HERRERO",
    "«Me dicen que no eres tan mala como pensaba. Habla. ¿Qué hacías con la pieza de mi maestro?»",
    [
      ["Decirle la verdad", "verdad", "La encontraste en la mina buscando el fragmento y la traes de vuelta."],
      ["Mentirle", "mentira", "Le dices lo que le conviene oír. Puede salir mal."],
    ],
  );
  const l = lead || safeLead;
  const ladina = l && (l.cls === "ladron" || l.cls === "bardo");
  if (v === "verdad") {
    HIST.brann = "verdad";
    brasaRepAdd(10);
    GOLD += 50;
    goldSet();
    remover("Brann recibe la pieza y la mira un largo rato. «Gracias. Esto vale más que el oro que te doy. Si buscas el resto, el gremio te va a escuchar.» (+50 de oro, más reputación)");
  } else if (v === "mentira") {
    if (ladina || HIST.rep >= 40 || Math.random() < 0.5) {
      HIST.brann = "mentira";
      GOLD += 80;
      goldSet();
      remover("Brann se la cree. «Entonces te debo una.» Te paga más de lo que vale tu historia. (+80 de oro)");
    } else {
      HIST.brannNo++;
      brasaRepAdd(-15);
      remover("Brann frunce el ceño. «Eso es mentira y lo sabes.» Te echa del gremio. Tendrás que ganarte su confianza otra vez. (−15 de reputación)");
    }
  }
  function remover(t) {
    npcPanel("GREMIO DE HERREROS", (body) => {
      body.append(E("div", "color:#f8edcf;line-height:1.4", t));
    });
  }
}
/** Taberna del pueblo: mercenarias que buscan trabajo (provisional) y rumores. */
const MERC_PRECIO = { h0: 60, h2: 50, h5: 55 };
function tabernaBrasaUI() {
  npcPanel("TABERNA DEL YUNQUE", (body, render, say) => {
    const rum = [
      "Dicen que el antiguo pacto se rompió cuando la llama se apagó.",
      "Los herreros no perdonan a quien toca lo que es del maestro.",
      "Hay bandidos en el camino del sur. Nadie hace nada.",
      "El gremio paga bien a quien le saca las castañas del fuego.",
    ];
    say(rum[ri(0, rum.length - 1)]);
    const ms = HIST.reserva.filter((u) => MERC_PRECIO[u.img]);
    body.append(E("div", "color:#cfe9c8", ms.length ? "Buscan trabajo:" : "Hoy no hay nadie buscando trabajo."));
    ms.forEach((u) => {
      const p = MERC_PRECIO[u.img],
        c = E("div", "display:flex;gap:8px;align-items:center;justify-content:space-between;border:2px solid #5a4a3d;border-radius:8px;padding:6px 10px");
      c.append(E("b", "color:#ffe9a8", u.name + " · " + (HM[u.img] ? HM[u.img][1] : "")));
      const b = B("Contratar (" + p + " oro)", () => {
        if (GOLD < p) {
          say("No te alcanza el oro.");
          return;
        }
        GOLD -= p;
        unirAlGrupo(deReserva(u.img));
        say(u.name + " se une al grupo.");
        render();
      });
      c.append(b);
      body.append(c);
    });
  });
}

/* =====================================================================
 * 6. RETRATO NÍTIDO: el creador guarda una versión grande en IndexedDB
 *    y la novela visual usa esa (antes estiraba el sprite chico).
 * ===================================================================== */
const RETRATO = {};
function retratoSync() {
  const cu = U.concat(SAVED ? SAVED.U : []).find((u) => u.img === "custom");
  const k = cu && cu.petraAct && RETRATO[cu.petraAct] ? cu.petraAct : "base";
  if (RETRATO[k]) IMO.custom = RETRATO[k];
}
(function retratoCargar() {
  try {
    const rq = indexedDB.open("pacto_retratos", 1);
    rq.onupgradeneeded = () => rq.result.createObjectStore("img");
    rq.onsuccess = () => {
      const db = rq.result;
      const tx = db.transaction("img", "readonly"),
        st = tx.objectStore("img"),
        gt = st.get("retrato");
      gt.onsuccess = () => {
        const v = gt.result;
        if (!v || !v.base) return;
        let raw = null;
        try {
          raw = JSON.parse(localStorage.getItem("custom_tactical_character") || "null");
        } catch (e) {}
        // solo si es el mismo personaje que está guardado
        if (raw && v.firma && raw.png && raw.png.length !== v.firma) return;
        const cargar = (k, src) => {
          const i = new Image();
          i.onload = () => {
            RETRATO[k] = typeof trimImg === "function" ? trimImg(i) : i;
            retratoSync();
          };
          i.src = src;
        };
        cargar("base", v.base);
        for (const k in v.petras || {}) cargar(k, v.petras[k]);
      };
    };
  } catch (e) {
    console.warn("retrato grande", e);
  }
})();
if (typeof petraEquipar === "function") {
  const _pe = petraEquipar;
  window.petraEquipar = function () {
    const r = _pe.apply(this, arguments);
    retratoSync();
    return r;
  };
}

/* En la mina no aparecen la domadora errante ni el huevo (llegan después). */
for (const k of ["spawnDom", "spawnHuevo"]) {
  const f = window[k];
  if (typeof f === "function")
    window[k] = function () {
      if (HIST && HIST.fase === "mina") return null;
      return f.apply(this, arguments);
    };
}

/* Tras la mina, la ronda 5 ya no es de jefe: sin la escena de "Víspera del jefe". */
{
  const _snr = startNextRound;
  window.startNextRound = function (rest) {
    if (HIST && HIST.fase === "brasa" && ROUND + 1 === 5) {
      const c = $("camp");
      if (c) c.hidden = true;
      if (typeof carcelGuardar === "function") carcelGuardar();
      NEXTBOSS = null;
      return nextStage(rest);
    }
    return _snr.apply(this, arguments);
  };
}

/* =====================================================================
 * v104 · FRAY LAZARUS, ISOLDE VAMPIRA Y LOS CUERVOS ROJOS
 * ===================================================================== */

/* ---------- Fray Lazarus: esqueleto, exorcista, de la Orden de Crucifixión ---------- */
HM.h8 = ["esqueleto", "exorcista"];
function mkLazarus() {
  const u = mk("Fray Lazarus", "h8", 0, 26, 9, 2, 3, 2, [2, 5]);
  u.race = "esqueleto";
  u.role = "exorcista";
  u.cls = "exorcista";
  u.fem = false;
  u.pers = "bueno";
  const r = RMOD.esqueleto || {};
  u.def += r.def || 0;
  u.wp = WP.c_exorcista.map((x) => Object.assign({}, x));
  u.wi = 0;
  u.hc = [2, 5];
  if (typeof petraInit === "function") petraInit(u); // Luz de la clase
  return u;
}
/** Ronda 2: Isolde rodeada, Lazarus peleando a su lado. Ella lo reconoce. */
async function lazarusEscena(iso, laz) {
  const l = lider();
  if (!iso || !l) return;
  if (!laz) {
    await charla("mina", iso, l, [[0, "¡Eh! ¡Aquí! Me tienen rodeada desde anoche.", "step"]], "Isolde");
    return;
  }
  await charla("mina", laz, iso, [
    [0, "¡Arriba esa espada, hermana! Que estos cerdos no se van a exorcizar solos.", "step"],
    [1, "Esa voz... ¿Fray Lazarus? No puede ser. Te enterramos. Yo estuve en tu funeral.", "lean"],
    [0, "Y fue un funeral precioso, me contaron. Lástima que me lo perdí por estar muerto.", "bob"],
    [0, "Pero cuéntame tú: ¿qué es de la Orden? ¿Qué haces sola en una mina, tan lejos de La Santa Espina?", "lean"],
    [1, "Ya no soy de la Orden. Me expulsaron. No curé esto a tiempo... y ahora soy una hemófaga. Para siempre.", "step"],
    [0, "...Ya veo. Entonces somos dos los que la Orden dio por perdidos.", "bob"],
  ], "Fray Lazarus");
  await charla("mina", laz, l, [
    [0, "¡Ah, refuerzos! Bienvenidos. No se asusten por el fuego: no muerdo. Bueno, casi nunca.", "lean"],
    [0, "Curaba enfermos sacándoles el mal de adentro. Saqué tanto que me morí... y ese mal me levantó. Así que aquí estoy, ardiendo por dentro. Literalmente.", "bob"],
    [0, "¿Vamos juntos? Prometo no incendiar a nadie del grupo.", "step"],
  ], "Fray Lazarus");
  const v = await elegir("FRAY LAZARUS", "Un renacido en llamas te ofrece su maza. ¿Qué le contestas?", [
    ["Confiar en él", "confiar", "Más vínculo. Pelea adelante, con la maza."],
    ["Desconfiar", "desconfiar", "Menos vínculo. «Quédate atrás»: arranca con el agua bendita."],
    ["Bromear con él", "bromear", "Vínculo alto. El arma la elige él."],
  ]);
  const agua = laz.wp.findIndex((w) => /agua/i.test(w.n)),
    maza = laz.wp.findIndex((w) => /maza/i.test(w.n));
  if (v === "confiar") {
    addB(l, laz, 3);
    laz.wi = Math.max(0, maza);
    $("log").textContent = "Fray Lazarus se une al grupo. «Adelante, entonces. Yo pego, tú rezas.»";
  } else if (v === "desconfiar") {
    addB(l, laz, -2);
    laz.wi = Math.max(0, agua);
    $("log").textContent = "Fray Lazarus se une al grupo, desde atrás. «Lógico. Yo tampoco confiaría en un muerto que habla.»";
  } else {
    addB(l, laz, 5);
    laz.wi = Math.max(0, maza);
    $("log").textContent = "Fray Lazarus se une al grupo, riéndose. «Me gustas. Elijo la maza: el agua bendita me da cosquillas.»";
  }
  laz.lazUnido = true;
}
// Isolde y Lazarus son de la misma Orden: sin prejuicio entre ellos.
{
  const _pd = prejDir;
  window.prejDir = function (a, b) {
    const par = a && b && ((a.img === "h3" && b.img === "h8") || (a.img === "h8" && b.img === "h3"));
    return par ? 0 : _pd.apply(this, arguments);
  };
}
/** Llamas de la cabeza de Lazarus: titilan encima del sprite (las del dibujo quedan de base). */
function dibujarLlamasH8(u, x, y, sx, sy, now, alpha) {
  const im = IM.h8f;
  if (!im || !im.width || !u.alive) return;
  const t = now / 1000,
    fl = 0.55 + 0.45 * Math.abs(Math.sin(t * 6.3 + (u.ph || 0) * 4) * Math.sin(t * 9.7));
  g.save();
  g.globalCompositeOperation = "lighter";
  spr(im, x + Math.sin(t * 7) * 0.8, y - Math.abs(Math.sin(t * 5)) * 2, u.rot, sx * (1 + 0.012 * Math.sin(t * 11)), sy * (1 + 0.035 * Math.sin(t * 8)), alpha * fl * 0.6, null, 0, u.pv, 0);
  g.restore();
  spr(im, x, y - Math.abs(Math.sin(t * 4.1)) * 1.5, u.rot, sx, sy * (1 + 0.02 * Math.sin(t * 6)), alpha * (0.35 + 0.35 * fl), null, 0, u.pv, 0);
}
// retrato grande de Lazarus para la novela visual (con llamas)
{
  const _ns = normSizes;
  window.normSizes = function () {
    const r = _ns.apply(this, arguments);
    if (IM.h8v) IMO.h8 = IM.h8v;
    return r;
  };
}

/* ---------- Isolde vampira (permanente) ---------- */
const VAMP = { robo: 0.15, regen: 2, oscuro: 2, sed: 2, sedTurnos: 2 };
const esVamp = (u) => u && u.img === "h3" && !u.team;
const elemAtaque = (a) => a.cur || a.atkEl || (typeof unitElem === "function" ? unitElem(a) : null);
{
  const _st = strike; // ya envuelto por la Penitente
  window.strike = async function (a, b, counter) {
    if (!a || !b || a.team === b.team) return _st.apply(this, arguments);
    const atq = esVamp(a),
      def = esVamp(b),
      hp0 = b.hp;
    let extra = 0;
    if (atq) {
      if (HIST.fase === "mina") extra += VAMP.oscuro; // oscuridad: la mina
      if (a.sed) extra -= VAMP.sed;
      a.atk += extra;
    }
    try {
      await _st.apply(this, arguments);
    } finally {
      if (atq) a.atk -= extra;
    }
    const dmg = Math.max(0, hp0 - Math.max(0, b.hp));
    if (atq) {
      a.sinPegar = 0;
      if (a.sed) {
        a.sed = false;
        $("log").textContent += " " + a.name + " sacia su sed.";
      }
      if (dmg > 0 && a.alive && a.hp < a.mhp) {
        const n = Math.min(a.mhp - a.hp, Math.max(1, Math.round(dmg * VAMP.robo)));
        a.hp += n;
        const P = ctr(a.c, a.r);
        float(P.x, P.y - IM[a.img].height * S - 22, "+" + n + " 🦇", "#ff6a7a");
      }
    }
    if (def && dmg > 0 && b.alive) {
      const el = elemAtaque(a);
      if (el === "oscuridad") {
        const n = Math.floor(dmg / 2);
        b.hp = Math.min(b.mhp, b.hp + n);
        const P = ctr(b.c, b.r);
        float(P.x, P.y - 120, "Resiste la Oscuridad", "#b9a6ff");
      } else if (el === "luz") {
        const n = Math.ceil(dmg / 2);
        b.hp -= n;
        const P = ctr(b.c, b.r);
        float(P.x, P.y - 120, "¡La Luz la quema! −" + n, "#fff2a0");
        if (b.hp <= 0) {
          b.hp = 0;
          try {
            await die(b);
          } catch (e) {
            b.alive = false;
          }
        }
      }
    }
  };
}
// las curaciones le rinden la mitad; el agua bendita de un aliado la daña
{
  const _ha = healAnim;
  window.healAnim = async function (a, b) {
    if (!esVamp(b)) return _ha.apply(this, arguments);
    const hp0 = b.hp,
      agua = a && /agua/i.test((wb(a) || {}).n || "");
    await _ha.apply(this, arguments);
    const cur = Math.max(0, b.hp - hp0);
    if (agua) {
      b.hp = Math.max(1, hp0 - Math.max(2, cur));
      const P = ctr(b.c, b.r);
      float(P.x, P.y - 120, "¡El agua bendita la quema!", "#fff2a0");
    } else if (cur > 1) {
      b.hp -= Math.floor(cur / 2);
      const P = ctr(b.c, b.r);
      float(P.x, P.y - 120, "La cura le rinde a medias", "#c9b6ff");
    }
  };
}
// al empezar el turno de las heroínas: regenera y, si no pegó en 2 turnos, le viene la sed
{
  const _stt = statusTick;
  window.statusTick = async function (team) {
    const r = await _stt.apply(this, arguments);
    if (!team)
      for (const u of U)
        if (esVamp(u) && u.alive && !u.pile) {
          if (u.hp < u.mhp) {
            const n = Math.min(VAMP.regen, u.mhp - u.hp);
            u.hp += n;
            const P = ctr(u.c, u.r);
            float(P.x, P.y - 110, "+" + n + " regenera", "#ff8a9a");
          }
          u.sinPegar = (u.sinPegar || 0) + 1;
          if (u.sinPegar >= VAMP.sedTurnos && !u.sed) {
            u.sed = true;
            const P = ctr(u.c, u.r);
            float(P.x, P.y - 135, "🩸 Sed de sangre (−" + VAMP.sed + " ATQ)", "#ff5a6a");
          }
        }
    return r;
  };
}
// aviso: Lazarus con agua bendita al lado de Isolde
function avisoAgua(a) {
  if (!a || a.img !== "h8" || !/agua/i.test((wb(a) || {}).n || "")) return;
  const iso = U.find((u) => esVamp(u) && u.alive);
  if (iso && dist(a, iso) <= 2) $("info").textContent = "Ojo: el agua bendita quema a Isolde. No se la tires a ella.";
}

/* ---------- Los Cuervos Rojos (bandidos) ---------- */
const BANDA = "Cuervos Rojos"; // nombre provisorio de la banda
const BTIPOS = {
  maton: { m: "Bandido matón", f: "Bandida matona", hp: 36, atk: 10, def: 3, mov: 3, rng: 1, kind: "corta", anim: "sk" },
  arquero: { m: "Bandido arquero", f: "Bandida arquera", hp: 22, atk: 8, def: 1, mov: 3, rng: 2, kind: "larga", anim: "kn" },
  cuchillero: { m: "Bandido cuchillero", f: "Bandida cuchillera", hp: 24, atk: 9, def: 1, mov: 5, rng: 1, kind: "corta", anim: "sk", spd: 3 },
};
const BIMG = { maton: ["bd_maton", "bd_matona"], arquero: ["bd_arquero", "bd_arquera"], cuchillero: ["bd_cuchillero", "bd_cuchillera"] };
for (const k in BTIPOS) {
  GEN_FIJO[BTIPOS[k].m] = "m";
  GEN_FIJO[BTIPOS[k].f] = "f";
}
function mkBandido(tipo, p) {
  const t = BTIPOS[tipo] || BTIPOS.maton,
    fem = Math.random() < 0.5,
    img = BIMG[tipo][fem ? 1 : 0];
  if (!IM[img]) return mkKnight(p);
  const f = 1 + 0.06 * (ROUND - 1);
  const u = mk(fem ? t.f : t.m, img, 1, Math.round(t.hp * f), Math.round(t.atk * f), t.def, t.mov, t.rng, p);
  u.kind = t.kind;
  u.anim = t.anim;
  u.bandido = tipo;
  u.race = "humano";
  if (t.spd) u.spd = uSpd(u) + t.spd;
  return u;
}
const tipoAzar = () => ["maton", "arquero", "cuchillero"][ri(0, 2)];
// misión de Brunna: bandidos de verdad en vez del caballero oscuro
{
  const _ma = misionAplicar;
  window.misionAplicar = function () {
    const esBr = MISION && MISION.estado === "activa" && MISION.esp === "brunna";
    const r = _ma.apply(this, arguments);
    if (esBr)
      for (const u of U.filter((x) => x.team && x.alive && x.img === "kn" && x.name === "Bandido")) {
        const b = mkBandido(tipoAzar(), [u.c, u.r]);
        rmU(u);
        U.push(b);
      }
    return r;
  };
}
// después de la mina, los bandidos se mezclan con monstruos y esqueletos
{
  const _sr = spawnRound;
  window.spawnRound = function (r) {
    const out = _sr.apply(this, arguments);
    if (HIST.fase === "brasa" && !(MISION && MISION.esp === "brunna"))
      for (const u of U.filter((x) => x.team && x.alive && !x.boss && !x.bandido && !x.talk && x.name !== "Shivalva"))
        if (Math.random() < 0.35) {
          const b = mkBandido(tipoAzar(), [u.c, u.r]);
          const i = U.indexOf(u);
          if (i >= 0) U[i] = b;
        }
    for (const u of U) if (esVamp(u)) {
      u.sinPegar = 0;
      u.sed = false;
    }
    return out;
  };
}
// el aviso del agua bendita aparece al elegir a Lazarus
{
  const _sm = showMain;
  window.showMain = function (u) {
    const r = _sm.apply(this, arguments);
    try {
      avisoAgua(u);
    } catch (e) {}
    return r;
  };
}

/* =====================================================================
 * v105 · SLIME MUJER
 * El dibujo va con nombre fijo (assets/slime_mujer.png) para cambiarlo a mano.
 * Al arrancar se recorta, se separan las gotitas que flotan (todo lo que no
 * toca el cuerpo) y se escala a la altura de las heroínas.
 * ===================================================================== */
function slimeMujerPreparar() {
  const src = IM.m_slime_f;
  if (!src || !src.width || src._listo) return;
  const b = opaqueBox(src, 8);
  if (!b) return;
  const T = refAltura(),
    bw = b.x1 - b.x0 + 1,
    bh = b.y1 - b.y0 + 1,
    k = T / bh,
    w = Math.max(1, Math.round(bw * k)),
    h = Math.max(1, Math.round(bh * k));
  const cuerpo = document.createElement("canvas");
  cuerpo.width = w;
  cuerpo.height = h;
  const x = cuerpo.getContext("2d", { willReadFrequently: true });
  x.imageSmoothingEnabled = true;
  x.imageSmoothingQuality = "high";
  x.drawImage(src, b.x0, b.y0, bw, bh, 0, 0, w, h);
  // componentes conectadas: la más grande es el cuerpo, el resto son gotitas
  const d = x.getImageData(0, 0, w, h),
    px = d.data,
    lab = new Int32Array(w * h),
    tam = [0];
  let n = 0;
  const pila = [];
  for (let i = 0; i < w * h; i++) {
    if (lab[i] || px[i * 4 + 3] < 40) continue;
    n++;
    let c = 0;
    lab[i] = n;
    pila.push(i);
    while (pila.length) {
      const q = pila.pop(),
        qx = q % w,
        qy = (q / w) | 0;
      c++;
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const nx = qx + dx,
          ny = qy + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const j = ny * w + nx;
        if (lab[j] || px[j * 4 + 3] < 40) continue;
        lab[j] = n;
        pila.push(j);
      }
    }
    tam.push(c);
  }
  let mayor = 1;
  for (let i = 2; i <= n; i++) if (tam[i] > tam[mayor]) mayor = i;
  const gotas = document.createElement("canvas");
  gotas.width = w;
  gotas.height = h;
  const xg = gotas.getContext("2d"),
    dg = xg.createImageData(w, h);
  for (let i = 0; i < w * h; i++) {
    const L = lab[i];
    // píxeles semitransparentes del borde: se quedan donde está su vecino
    if (L && L !== mayor && tam[L] < tam[mayor] * 0.02) {
      for (let c = 0; c < 4; c++) dg.data[i * 4 + c] = px[i * 4 + c];
      px[i * 4 + 3] = 0;
    }
  }
  x.putImageData(d, 0, 0);
  xg.putImageData(dg, 0, 0);
  cuerpo._listo = true;
  IMO.m_slime_f = src;
  IM.m_slime_f = cuerpo;
  IM.m_slime_fd = gotas;
}
{
  const _ns2 = normSizes;
  window.normSizes = function () {
    const r = _ns2.apply(this, arguments);
    try {
      slimeMujerPreparar();
    } catch (e) {
      console.warn("slime mujer", e);
    }
    return r;
  };
}
// las slimes que salen mujer usan este dibujo
{
  const _mm = mkMon;
  window.mkMon = function (sp) {
    const u = _mm.apply(this, arguments);
    if (sp === "slime" && u && u.fem && IM.m_slime_f && IM.m_slime_f._listo) u.img = "m_slime_f";
    return u;
  };
}
// gotitas que flotan alrededor
{
  const _du = drawU;
  window.drawU = function (u, now) {
    const r = _du.apply(this, arguments);
    if (u.img === "m_slime_f" && u.alive && !u.pile && IM.m_slime_fd) {
      const P = ctr(u.c, u.r),
        t = now / 1000,
        al = u.alpha * (u.done && u.alive ? 0.55 : 1) * (u._fade === undefined ? 1 : u._fade);
      spr(IM.m_slime_fd, P.x + u.ox + u.shx + Math.sin(t * 1.3 + (u.ph || 0)) * 2, P.y + u.oy - u.lift - 3 - Math.sin(t * 1.9 + (u.ph || 0) * 3) * 5, u.rot, u.scx, u.scy, al, null, 0, u.pv, 0);
    }
    return r;
  };
}

/* =====================================================================
 * v106 · ORLANA EN BRASA, COMIDA, DÍA Y NOCHE, BARRA DE ARRIBA,
 *        OPCIONES Y TRUCOS OCULTOS
 * ===================================================================== */

/* ---------- Orlana se muda a Brasa (junto al tablón) ---------- */
if (BLDG.bld_gremio) BLDG.bld_gremio.res = BLDG.bld_gremio.res.filter((r) => r !== "gestor");
const ORLANA_P = [
  [
    "¿Qué es Brasa?",
    () =>
      "Un pueblo de herreros. Aquí todo gira alrededor de la fundición y del gremio de Brann. La gente es dura pero justa: si trabajas para ellos, te lo devuelven.",
  ],
  [
    "¿Algún consejo para las misiones?",
    () =>
      [
        "Lee bien el tablón. Escoltar no es pelear: si la caravanera cae, la misión se pierde aunque ganes.",
        "En las de aguantar no hace falta matar a todos: resiste cinco turnos y se van.",
        "Los cofres robados se recuperan pisándolos. Manda a alguien rápido.",
        "Al objetivo marcado con estrella tienes que tumbarlo antes del turno cinco, o escapa.",
        "Lleva comida. Un grupo con hambre pelea peor y se cansa.",
      ][ri(0, 4)],
  ],
  [
    "¿Y tú quién eres?",
    () =>
      "Orlana, intendenta. Llevo las cuentas, los encargos y las quejas de medio pueblo. Antes viajaba con caravanas; ahora prefiero que los problemas vengan a mi mesa.",
  ],
  [
    "¿Cómo me ve la gente de aquí?",
    () =>
      (HIST.rep >= 40
        ? "Te aprecian. Ya hablan de ti en la taberna, y bien."
        : HIST.rep >= 20
          ? "Empiezan a confiar en ti. Sigue así."
          : HIST.rep >= 0
            ? "Te miran con cautela. Un par de trabajos bien hechos y cambia."
            : "Desconfían. No es personal... bueno, un poco sí. Demuéstrales lo contrario.") +
      " (Reputación: " +
      HIST.rep +
      ")",
  ],
];
function orlanaUI() {
  npcPanel("ORLANA · INTENDENTA DEL TABLÓN", (body, render, say) => {
    say("¿Qué necesitas saber?");
    const g = E("div", "display:grid;gap:8px");
    ORLANA_P.forEach(([q, f]) => {
      const b = B(q, () => say(f()));
      b.style.cssText += ";width:100%;padding:10px 12px;text-align:left";
      g.append(b);
    });
    const t = B("📜 Ver el tablón", () => {
      $("npcp") && $("npcp").remove();
      misionesUI("brasa");
    });
    t.style.cssText += ";width:100%;padding:10px 12px";
    body.append(g, t);
  });
}

/* ---------- Comida: 1 ración por personaje y ronda ---------- */
const COMIDA = { precio: 10, pack: 5, hambre: 0.05 };
function mercadoBrasaUI() {
  npcPanel("MERCADO DE BRASA", (body, render, say) => {
    say("Pan, queso, carne seca. Todo lo que aguanta un viaje.");
    body.append(E("div", "color:#cfe9c8;text-align:center", "Raciones del grupo: " + (HIST.comida || 0)));
    const b = B("🍖 Comprar " + COMIDA.pack + " raciones (" + COMIDA.precio + " oro)", () => {
      if (GOLD < COMIDA.precio) return say("No te alcanza el oro.");
      GOLD -= COMIDA.precio;
      HIST.comida = (HIST.comida || 0) + COMIDA.pack;
      goldSet();
      hudX();
      render();
      say("Listo. Que no se les eche a perder.");
    });
    const t = B("🛒 Ver la tienda", () => {
      $("npcp") && $("npcp").remove();
      mercaderUI();
    });
    for (const x of [b, t]) x.style.cssText += ";width:100%;padding:10px 12px";
    body.append(b, t);
  });
}
{
  const _ns3 = nextStage;
  window.nextStage = function () {
    const comer = HIST && HIST.fase === "brasa";
    const r = _ns3.apply(this, arguments);
    if (comer) {
      const hs = U.filter((u) => !u.team && !u.summ && u.alive),
        need = hs.length;
      const L = $("log");
      if ((HIST.comida || 0) >= need) {
        HIST.comida -= need;
        if (HIST.comida < need && L) L.textContent += " Quedan pocas raciones (" + HIST.comida + ").";
      } else {
        HIST.comida = 0;
        hs.forEach((u) => (u.hp = Math.max(1, u.hp - Math.ceil(u.mhp * COMIDA.hambre))));
        if (L) L.textContent += " 🍖 Sin comida: el grupo pierde un poco de vida por el hambre.";
      }
    }
    hudX();
    return r;
  };
}

/* ---------- Día y noche: cada ronda avanza mañana → tarde → noche ---------- */
const MOMENTOS = [
  ["Mañana", "☀", "none"],
  ["Tarde", "🌇", "sepia(.18) saturate(1.1)"],
  ["Noche", "🌙", "brightness(.68) saturate(.8) hue-rotate(-12deg)"],
];
// v111: viajar por el mapa también hace pasar el tiempo (HIST.tAdv)
const tiempoN = () => Math.max(1, ROUND) - 1 + ((HIST && HIST.tAdv) || 0);
const momento = () => MOMENTOS[tiempoN() % 3];
const diaN = () => Math.floor(tiempoN() / 3) + 1;
function luzDia() {
  const c = $("c");
  if (c) c.style.filter = momento()[2] === "none" ? "" : momento()[2];
}

/* ---------- Barra de arriba: día, lugar, comida y botones ---------- */
function lugarAct() {
  if (typeof ESC !== "undefined" && ESC.cur) return ESC.cur === "mapa" ? "Mapa" : "Brasa";
  if (SAFE) return PUEBLO ? "Brasa" : "Campamento";
  if (!HIST || HIST.fase === "mina" || HIST.fase === "nuevo") return "Mina";
  return MISION && MISION.estado === "jugando" ? "Misión" : "Camino";
}
function hudX() {
  const hud = $("hud");
  if (!hud) return;
  let x = $("hudx");
  if (!x) {
    x = document.createElement("span");
    x.id = "hudx";
    // v106: la fila se acomoda sola (en el celular, la barra va en una columna angosta a la izquierda)
    x.style.cssText = "margin-left:12px;color:#e8dcc0;display:inline-flex;flex-wrap:wrap;gap:6px;align-items:center;max-width:100%";
    const g = $("goldb");
    (g && g.nextSibling ? hud.insertBefore(x, g.nextSibling) : hud.append(x));
  }
  const m = momento();
  let xb = $("hudxb");
  if (!xb) {
    xb = document.createElement("span");
    xb.id = "hudxb";
    xb.style.cssText = "display:inline-flex;flex-wrap:wrap;gap:6px;align-items:center";
  }
  const viejos = [...x.childNodes].filter((n) => n !== xb);
  viejos.forEach((n) => n.remove());
  const t = document.createElement("span");
  t.textContent =
    m[1] + " Día " + diaN() + " · " + m[0] + " · 📍 " + lugarAct() + (HIST && HIST.fase === "brasa" ? " · 🍖 " + (HIST.comida || 0) : "");
  x.prepend(t);
  const mk = (ic, tit, fn) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = ic;
    b.title = tit;
    b.setAttribute("aria-label", tit);
    b.style.cssText = "padding:0 6px;height:26px;border:1px solid #6a5a44;border-radius:5px;background:rgba(40,30,50,.8);color:#fff4d5;cursor:pointer;font-size:14px";
    b.onclick = (e) => {
      e.stopPropagation();
      fn();
    };
    x.insertBefore(b, xb);
  };
  x.append(xb);
  mk("📜", "Diario de misiones", diarioUI);
  mk("🎒", "Mochila", () => {
    if (SAFE) return pasarObjetosUI();
    const u = sel && !sel.team ? sel : U.find((q) => !q.team && q.alive);
    if (u && typeof showInv === "function") showInv(u);
  });
  mk("🗺", "Mapa", mapaUI);
  mk("Aa", "Opciones", opcionesUI);
  // los botones de guardar, contenido y trucos se suman a la misma fila (antes flotaban y se pisaban)
  for (const id of ["svBtn", "cfgBtn", "skipCamp", "skipSafe"]) {
    const b = $(id);
    if (!b) continue;
    b.style.position = "static";
    b.style.transform = "none";
    b.style.opacity = "1";
    b.style.height = "26px";
    b.style.minWidth = "26px";
    if (b.parentNode !== xb) xb.append(b);
  }
  trucosMostrar();
  luzDia();
}
function diarioUI() {
  npcPanel("DIARIO", (body) => {
    const L = [];
    if (MISION) L.push("📜 Misión: " + MISION.n + " (" + MTIPOS[MISION.tipo].n + ") — " + MTIPOS[MISION.tipo].d);
    else L.push("📜 Sin misión aceptada. El tablón está en Brasa, con Orlana.");
    if (HIST.fase === "mina") L.push("⛏ Bajar hasta el fondo de la mina y encontrar lo que buscan.");
    if (HIST.pieza && !HIST.brann) L.push("⚒ Devolver la pieza a Brann (Gremio de Herreros, Brasa).");
    if (HIST.brunna === 1) L.push("🛡 Ayudar a Brunna con los bandidos de la fundición.");
    if (HIST.fase === "brasa") L.push("🍖 Raciones: " + (HIST.comida || 0) + " (el grupo come 1 por persona en cada ronda).");
    if (HIST.rep != null) L.push("🏘 " + repLinea());
    L.forEach((t) => body.append(E("div", "padding:6px 4px;border-bottom:1px solid #4a3d33", t)));
  });
}
function mapaUI() {
  npcPanel("MAPA", (body) => {
    [
      ["⛏ La mina", HIST.fase === "mina" ? "Estás aquí." : "Ya la recorriste."],
      ["🏘 Brasa", HIST.fase === "brasa" ? "Pueblo de herreros. Se entra al ganar una ronda." : "🔒 Todavía no llegaste."],
      ["⛺ Campamento", HIST.fase === "brasa" ? "Se entra al ganar una ronda." : "🔒 Más adelante."],
      ["🗺 Regiones", "🔒 Próximamente: cinco territorios, uno por gremio."],
    ].forEach(([n, d]) => {
      const c = E("div", "border:2px solid #5a4a3d;border-radius:8px;padding:8px 10px;display:grid;gap:3px");
      c.append(E("b", "color:#f4d27c", n), E("small", "color:#cfe9c8", d));
      body.append(c);
    });
  });
}

/* ---------- Opciones: tamaño de texto y contraste ---------- */
const OPC = { txt: 1, alto: false };
try {
  Object.assign(OPC, JSON.parse(localStorage.getItem("pacto_opciones") || "{}"));
} catch (e) {}
function opcAplicar() {
  let st = $("opcCss");
  if (!st) {
    st = document.createElement("style");
    st.id = "opcCss";
    document.head.append(st);
  }
  st.textContent =
    "#vn .tx,#vn .nm,#npcp,#vn .mn,#log,#info,#hud{font-size:" +
    Math.round(OPC.txt * 100) +
    "%!important}" +
    (OPC.alto
      ? "#vn .box,#npcp>div,#vn .mn{background:#000!important;color:#fff!important}#vn .tx,#npcp,#log{color:#fff!important;text-shadow:none!important}"
      : "");
}
function opcionesUI() {
  npcPanel("OPCIONES", (body, render, say) => {
    const fila = (t, ctl) => {
      const r = E("div", "display:flex;justify-content:space-between;align-items:center;gap:10px;padding:6px 0;border-bottom:1px solid #4a3d33");
      r.append(E("span", "", t), ctl);
      body.append(r);
    };
    const rg = document.createElement("input");
    rg.type = "range";
    rg.min = 0.85;
    rg.max = 1.5;
    rg.step = 0.05;
    rg.value = OPC.txt;
    rg.style.width = "45%";
    rg.oninput = () => {
      OPC.txt = Number(rg.value);
      opcAplicar();
      guardar();
    };
    fila("Tamaño del texto", rg);
    const ck = document.createElement("input");
    ck.type = "checkbox";
    ck.checked = OPC.alto;
    ck.style.cssText = "width:22px;height:22px";
    ck.onchange = () => {
      OPC.alto = ck.checked;
      opcAplicar();
      guardar();
    };
    fila("Texto de alto contraste", ck);
    body.append(E("small", "color:#b8aa94", "El juego todavía no tiene música ni sonidos: el volumen se suma cuando los tenga."));
    function guardar() {
      try {
        localStorage.setItem("pacto_opciones", JSON.stringify(OPC));
      } catch (e) {}
    }
  });
}
opcAplicar();
{
  const _tl = turnLabel;
  window.turnLabel = function () {
    const r = _tl.apply(this, arguments);
    hudX();
    return r;
  };
  const _gs = goldSet;
  window.goldSet = function () {
    const r = _gs.apply(this, arguments);
    if ($("hudx")) hudX();
    return r;
  };
  for (const k of ["beginSafe", "exitSafe"]) {
    const f = window[k];
    window[k] = function () {
      const r = f.apply(this, arguments);
      hudX();
      return r;
    };
  }
}

/* ---------- Trucos ocultos (⏭ y 🏘): se activan escribiendo ELECTROBUGALOO ---------- */
const TRUCO = "ELECTROBUGALOO";
let trucosOn = false;
try {
  trucosOn = localStorage.getItem("pacto_trucos") === "1";
} catch (e) {}
function trucosMostrar() {
  for (const id of ["skipCamp", "skipSafe"]) {
    const b = $(id);
    if (b) b.style.display = trucosOn ? "" : "none";
  }
}
function trucosToggle() {
  trucosOn = !trucosOn;
  try {
    localStorage.setItem("pacto_trucos", trucosOn ? "1" : "0");
  } catch (e) {}
  trucosMostrar();
  showBanner(trucosOn ? "Trucos activados" : "Trucos desactivados");
}
{
  let buf = "";
  addEventListener("keydown", (e) => {
    if (!e.key || e.key.length !== 1) return;
    buf = (buf + e.key.toUpperCase()).slice(-TRUCO.length);
    if (buf === TRUCO) {
      buf = "";
      trucosToggle();
    }
  });
  // en el celular: tocar 5 veces seguidas el oro abre una cajita para escribir la palabra
  let toques = 0,
    t0 = 0;
  setTimeout(() => {
    const g = $("goldb");
    if (!g) return;
    g.addEventListener("click", () => {
      const now = performance.now();
      toques = now - t0 < 600 ? toques + 1 : 1;
      t0 = now;
      if (toques < 5) return;
      toques = 0;
      npcPanel("…", (body) => {
        const i = document.createElement("input");
        i.type = "text";
        i.autocapitalize = "characters";
        i.style.cssText = "width:100%;font-size:16px;padding:8px";
        const ok = B("Aceptar", () => {
          if ((i.value || "").trim().toUpperCase() === TRUCO) trucosToggle();
          $("npcp") && $("npcp").remove();
        });
        body.append(i, ok);
        setTimeout(() => i.focus(), 50);
      });
    });
  }, 0);
}
setTimeout(trucosMostrar, 50);
setTimeout(hudX, 100);

/* =====================================================================
 * v106 · ONDRA GARRA BLANCA, LA GIGANTE
 * Misión urgente apenas llegas a Brasa: el pueblo cree que es una enemiga.
 * Al bajarle el 75 % de la vida se da cuenta de que hay un hombre en el
 * grupo, para la pelea y se une (si él dice que no, se ríe y se une igual).
 * Evento obligatorio. Clase propia de gigante: lenta, mucha vida, golpe
 * que salpica a los de al lado y empuja.
 * ===================================================================== */
HM.h9 = ["gigante", "gigante"];
GEN_FIJO["Ondra Garra Blanca"] = "f";
ROLE.gigante = "Gigante";
if (typeof RN !== "undefined") RN.gigante = RN.gigante || "Gigante";
const ONDRA = { hp: 110, atk: 13, def: 4, mov: 2, alto: 1.73 };
// escala propia: 1,73 veces la altura de las heroínas; y una copia espejada para cuando es enemiga
{
  const _ns4 = normSizes;
  window.normSizes = function () {
    const r = _ns4.apply(this, arguments);
    try {
      const im = IM.h9;
      if (im && im.width && !im._listo) {
        const b = opaqueBox(im, 8),
          T = refAltura() * ONDRA.alto,
          f = T / (b.y1 - b.y0 + 1),
          c = document.createElement("canvas");
        c.width = Math.round(im.width * f);
        c.height = Math.round(im.height * f);
        const x = c.getContext("2d");
        x.imageSmoothingEnabled = true;
        x.imageSmoothingQuality = "high";
        x.drawImage(im, 0, 0, c.width, c.height);
        c._listo = true;
        IM.h9 = c;
        const e = document.createElement("canvas");
        e.width = c.width;
        e.height = c.height;
        const xe = e.getContext("2d");
        xe.translate(c.width, 0);
        xe.scale(-1, 1);
        xe.drawImage(c, 0, 0);
        IM.h9e = e;
        if (IM.h9v) IMO.h9 = IMO.h9e = IM.h9v;
      }
    } catch (e) {
      console.warn("Ondra", e);
    }
    return r;
  };
}
if (AN && AN.sk) AN.h9 = AN.h9e = AN.sk;
function mkOndra(team, p) {
  const u = mk("Ondra Garra Blanca", team ? "h9e" : "h9", team, ONDRA.hp, ONDRA.atk, ONDRA.def, ONDRA.mov, 1, p);
  u.race = "gigante";
  u.role = "gigante";
  u.cls = null;
  u.fem = true;
  u.noPris = true;
  u.gigante = true;
  u.kind = "corta";
  u.anim = "sk";
  u.wp = [{ n: "Garrote de tronco", k: "corta", a: 2, m: 0, d: 0, p: -0.05, r: 0 }];
  u.wi = 0;
  u.hc = [1, 5];
  return u;
}
/** ¿Quién es el hombre del grupo? Tu personaje, Lazarus u otro recluta. */
function hombreDelGrupo() {
  const L = U.concat(SAVED ? SAVED.U : []).filter((u) => !u.team && u.alive !== false && !u.npc);
  const cu = L.find((u) => u.img === "custom" && u.fem === false);
  if (cu) return { u: cu, tipo: "pj" };
  const lz = L.find((u) => u.img === "h8");
  if (lz) return { u: lz, tipo: "lazarus" };
  const o = L.find((u) => u.fem === false);
  return o ? { u: o, tipo: "otro" } : null;
}
// el aviso llega apenas termina la bienvenida del guardia
{
  const _bl = brasaLlegada;
  window.brasaLlegada = async function () {
    await _bl.apply(this, arguments);
    if (HIST.ondra) return;
    HIST.ondra = 1;
    const l = safeLead || U[0];
    const guardia = { name: "Guardia de Brasa", img: "npc_herrero", c: 0, r: 0 };
    await charla("forja", guardia, l, [
      [0, "¡Esperen! Acaba de llegar un carretero medio muerto del susto: hay una GIGANTE en el camino de la fundición. Destrozó dos carros.", "step"],
      [0, "Ustedes salieron vivas de la mina. Si quieren que este pueblo les abra la puerta, este es el momento.", "bob"],
    ], "Guardia de Brasa");
    await elegir("MISIÓN URGENTE", "Una gigante bloquea el camino de la fundición. El pueblo te pide que vayas.", [["Ir al camino", 1, "La pelea empieza ya."]]);
    MISION = { estado: "activa", tipo: "aguantar", n: "Una gigante en el camino", oro: 30, origen: "brasa", esp: "ondra" };
    busy = false;
    const npcp = $("npcp");
    if (npcp) npcp.remove();
    exitSafe();
  };
}
// la pelea: solo ella
{
  const _ma2 = misionAplicar;
  window.misionAplicar = function () {
    if (!(MISION && MISION.estado === "activa" && MISION.esp === "ondra")) return _ma2.apply(this, arguments);
    MISION.estado = "jugando";
    for (const u of U.filter((x) => x.team)) rmU(u);
    const p = layout([[7, 9]])[0] || [7, 5];
    const o = mkOndra(1, p);
    const f = 1 + 0.06 * (ROUND - 1);
    o.mhp = o.hp = Math.round(ONDRA.hp * f);
    o.ondraEv = true;
    o.boss = true;
    U.push(o);
    MISION.ondra = o;
    floorDirty = true;
    setTimeout(() => {
      showBanner("¡Una gigante en el camino!");
      $("info").textContent = "Misión: frena a la gigante.";
    }, 1300);
  };
}
// no puede morir en este evento: al 25 % de vida para la pelea
{
  const _hit = hit;
  window.hit = async function (t, dmg) {
    if (t && t.ondraEv && dmg > 0) {
      const tope = Math.max(1, Math.ceil(t.mhp * 0.25));
      if (t.hp - dmg <= tope) arguments[1] = Math.max(0, t.hp - tope);
    }
    const r = await _hit.apply(this, arguments);
    if (t && t.ondraEv && !t._parada && t.hp <= Math.ceil(t.mhp * 0.25)) {
      t._parada = true;
      setTimeout(() => ondraSeRinde(t), 400);
    }
    return r;
  };
}
async function ondraSeRinde(o) {
  while (busy) await sleep(150);
  busy = true;
  const h = hombreDelGrupo(),
    l = lider();
  const H = h ? h.u : l;
  const ver = { name: "Ondra Garra Blanca", img: "h9", c: 0, r: 0 };
  const intro = [
    [0, "¡Basta, basta! Ja... hace años que nadie me pegaba así.", "step"],
    [0, "Esperen. Huelo algo... ¿Eso de ahí es un HOMBRE?", "lean"],
  ];
  let L;
  if (h && h.tipo === "pj")
    L = intro.concat([
      [0, "Los gigantes hombres desaparecieron hace generaciones. Ni uno queda. ¿Sabes lo que eso significa para una gigante sola?", "bob"],
      [1, "Me lo imagino... y me preocupa un poco.", "step"],
      [0, "Tranquilo, chiquito. No muerdo. Bueno... a veces. ¿Qué dices? Tú y yo, una noche, por el futuro de mi pueblo.", "lean"],
    ]);
  else if (h && h.tipo === "lazarus")
    L = intro.concat([
      [0, "Un hombre... de huesos. Y con la cabeza en llamas. Bueno, en la montaña no se le hace asco a nada.", "bob"],
      [1, "Hija mía, te agradezco el entusiasmo, pero hace años que estoy muerto. Lo único que me queda entero es el sentido del humor.", "lean"],
      [0, "¡JA! Me caes bien, calavera. Habrá que buscar otro modo de que me pagues la paliza.", "hop"],
    ]);
  else
    L = intro.concat([
      [0, "Los gigantes hombres desaparecieron. Tú eres bajito, pero eres lo que hay. ¿Qué me dices?", "lean"],
      [1, "Que me lo dejes pensar... lejos de ese garrote.", "step"],
    ]);
  await charla("forja", ver, H, L, "Ondra Garra Blanca");
  let v = "si";
  if (!h || h.tipo !== "lazarus")
    v = await elegir("ONDRA GARRA BLANCA", H.name + " tiene que contestar.", [
      ["Aceptar", "si", "Entre risas, se van un rato detrás de las rocas. Vuelven sonriendo."],
      ["Decir que no", "no", "Ondra se ríe y se une igual. Va a insistir."],
    ]);
  const fin =
    h && h.tipo === "lazarus"
      ? [[0, "Me quedo con ustedes. Algún hombre de carne aparecerá en el camino. Y mientras tanto, ¡a romper cabezas!", "hop"]]
      : v === "si"
        ? [[0, "...Bien. Muy bien. Me quedo con ustedes: alguien tiene que cuidar a mi hombrecito.", "hop"]]
        : [[0, "¡JA! Me gustan los difíciles. Me quedo con ustedes igual: tengo todo el viaje para convencerte.", "hop"]];
  await charla("forja", ver, H, fin, "Ondra Garra Blanca");
  // se une: deja de ser enemiga
  o.ondraEv = false;
  o.team = 0;
  o.img = "h9";
  o.hp = Math.max(o.hp, Math.ceil(o.mhp * 0.5));
  o.boss = false;
  o.anim = null;
  o.done = true;
  if (h) addB(H, o, v === "si" ? 4 : 2);
  HIST.ondra = 2;
  busy = false;
  floorDirty = true;
  checkEnd();
}
// el garrote: salpica a los enemigos de al lado y empuja al golpeado
{
  const _st2 = strike;
  window.strike = async function (a, b) {
    const gig = a && a.gigante && !a.team && b && b.team !== a.team;
    const r = await _st2.apply(this, arguments);
    if (!gig || !b.alive) return r;
    for (const u of U.filter((x) => x.alive && x.team && x !== b && dist(x, b) === 1)) {
      const n = Math.max(1, Math.round(a.atk * 0.3));
      u.hp = Math.max(1, u.hp - n);
      const P = ctr(u.c, u.r);
      float(P.x, P.y - 110, "-" + n, "#ffb070");
    }
    if (!b.boss) {
      const dc = Math.sign(b.c - a.c),
        dr = Math.sign(b.r - a.r),
        c = b.c + dc,
        rr = b.r + dr;
      if (c >= 0 && rr >= 0 && c < N && rr < N && !at(c, rr) && !propBlocked(c, rr)) {
        b.c = c;
        b.r = rr;
        const P = ctr(b.c, b.r);
        float(P.x, P.y - 125, "💥 Empujado", "#ffd27a");
        floorDirty = true;
      }
    }
    return r;
  };
}
// la misión de Ondra no tiene condición extra: se gana al pararla
{
  const _mc = misionCerrar;
  window.misionCerrar = function () {
    if (MISION && MISION.esp === "ondra") {
      MISION = null;
      brasaRepAdd(10);
      GOLD += 30;
      goldSet();
      return "✔ La gigante ya no es un problema: Ondra Garra Blanca se une al grupo (+30 de oro, el pueblo lo agradece).";
    }
    return _mc.apply(this, arguments);
  };
}

/* =====================================================================
 * v106 · UNA ANIMACIÓN POR CLASE (rondas del 7/12)
 * Exorcista: onda sagrada (maza) / charco que brilla (agua bendita).
 * Ladrona: humo, aparece detrás y apuñala dos veces. Caballería: carga con
 * polvo. Arquera: flecha con estela verde. Gigante: garrotazo al piso.
 * Bandidos: matón garrotazo, cuchillero dos cortes, arquero flecha simple.
 * ===================================================================== */
const CLS_ANIM = {
  espadachina: "h3",
  guerrera: "h0",
  tanque: "h4",
  striker: "h6",
  mago: "h7",
  arquera: "an_arq",
  exorcista: "an_exo",
  ladron: "an_lad",
  caballeria: "an_cab",
};
function animDe(a) {
  if (!a) return null;
  if (a.team) {
    if (a.bandido === "maton") return "an_bmat";
    if (a.bandido === "cuchillero") return "an_bcuc";
    if (a.bandido === "arquero") return "kn";
    if (a.gigante) return "an_gig";
    return null;
  }
  if (a.rec) return null;
  if (a.gigante) return "an_gig";
  if (a.img === "h8") return "an_exo";
  if (a.shiv) return "an_lad";
  if (a.img === "h2") return "h2"; // Zuri pelea con bumerán, no con arco
  if (a.img === "custom" && a.cls && CLS_ANIM[a.cls]) return CLS_ANIM[a.cls];
  return null;
}
const animHy = (a, A) => A.y - IM[a.img].height * S * 0.55;
// polvo y chispas
const polvo = (x, y, n, col) => {
  for (let i = 0; i < n; i++)
    fx.push({ t: "p", x: x + rnd(-26, 26), y: y + rnd(-6, 6), vx: rnd(-60, 60), vy: rnd(-70, -15), l: rnd(0.35, 0.7), a: 0, col: col || "#b39a78", sz: rnd(3, 6) });
};
// EXORCISTA
AN.an_exo = async (a, b, A, B, imp) => {
  const d = dv(A, B),
    s = d.s,
    agua = /agua/i.test((wb(a) || {}).n || "") || (wb(a) || {}).k === "larga";
  let p;
  if (agua) {
    // frasco en arco que revienta y deja un charco que brilla
    await pose(a, { ox: -d.x * 10, oy: -d.y * 5, rot: -0.2 * s, scy: 0.97 }, 220);
    const x0 = A.x + d.x * 20,
      y0 = animHy(a, A),
      o = { t: "orb", x: x0, y: y0, r: 7, c: "170,220,255", l: 9, a: 0 };
    fx.push(o);
    await pose(a, { ox: d.x * 8, oy: d.y * 4, rot: 0.15 * s }, 90);
    await tween(380, (q) => {
      o.x = x0 + (B.x - x0) * q;
      o.y = y0 + (B.y - 50 - y0) * q - Math.sin(q * Math.PI) * 90;
      if (Math.random() < 0.5) fx.push({ t: "p", x: o.x, y: o.y, vx: 0, vy: 12, l: 0.3, a: 0, col: "#cfe9ff", sz: 3 });
    });
    o.a = o.l;
    burst(B.x, B.y - 50, "#e8f6ff", 18, 220);
    fx.push({ t: "rune", x: B.x, y: B.y + 8, r: 70, c: "255,236,150", l: 1.4, a: 0 });
    ring(B.x, B.y + 8, 80, "255,236,150", 4, 0.8);
    p = imp({ col: "#fff2b0" });
    await pose(a, HOME, 260, elo);
    await p;
    return;
  }
  // maza: golpe que suelta un anillo de luz
  const T = near(A, B, 0.75);
  a.tint = { c: "255,230,140", a: 0.25 };
  await pose(a, { lift: 30, rot: -0.4 * s, scy: 1.06 }, 220);
  await tween(130, (q) => {
    const e = q * q;
    a.ox = T.ox * e;
    a.oy = T.oy * e;
    a.lift = 30 * (1 - e);
    a.rot = (-0.4 + 0.75 * e) * s;
  });
  flash("255,230,140", 0.18);
  for (const [r, w, l] of [
    [70, 7, 0.45],
    [120, 5, 0.7],
    [170, 3, 0.95],
  ])
    ring(B.x, B.y + 8, r, "255,230,140", w, l);
  burst(B.x, B.y - 60, "#fff2b0", 14, 200);
  p = imp({ col: "#fff2b0" });
  a.tint = null;
  await pose(a, HOME, 320, elo);
  await p;
};
// LADRONA: humo, aparece detrás y apuñala dos veces
AN.an_lad = async (a, b, A, B, imp) => {
  const d = dv(A, B),
    s = d.s;
  polvo(A.x, A.y - 30, 16, "#7b7488");
  await tween(160, (q) => (a.alpha = 1 - q));
  const det = near(A, B, 1.28);
  a.ox = det.ox;
  a.oy = det.oy;
  polvo(B.x + (B.x - A.x) * 0.28, B.y - 30, 14, "#7b7488");
  await tween(140, (q) => (a.alpha = q));
  for (let k = 0; k < 2; k++) {
    await pose(a, { ox: det.ox - d.x * 14, oy: det.oy - d.y * 7, rot: 0.18 * s * (k ? -1 : 1) }, 90);
    cres(B.x, B.y - 80 + k * 18, 70, mir(-2.6 + k, s), mir(-0.4 + k, s), 10, "#d6a6ff", 0.28);
    burst(B.x, B.y - 70, "#c9a0ff", 6, 160);
    ghost(a, "190,150,255");
    await pose(a, { ox: det.ox, oy: det.oy, rot: 0 }, 90);
  }
  const p = imp({ col: "#d6a6ff" });
  polvo(B.x, B.y - 30, 12, "#7b7488");
  await tween(140, (q) => (a.alpha = 1 - q));
  Object.assign(a, HOME);
  polvo(A.x, A.y - 30, 12, "#7b7488");
  await tween(160, (q) => (a.alpha = q));
  a.alpha = 1;
  await p;
};
// CABALLERÍA: carga con estela de polvo
AN.an_cab = async (a, b, A, B, imp) => {
  const d = dv(A, B),
    s = d.s,
    T = near(A, B, 0.82);
  await pose(a, { ox: -d.x * 18, oy: -d.y * 9, rot: -0.1 * s, scy: 0.95 }, 240);
  await tween(230, (q) => {
    const e = q * q;
    a.ox = -d.x * 18 + (T.ox + d.x * 18) * e;
    a.oy = -d.y * 9 + (T.oy + d.y * 9) * e;
    a.rot = 0.12 * s * e;
    if (Math.random() < 0.8) polvo(A.x + a.ox, A.y + 4 + a.oy, 2, "#a8916e");
    ghost(a, "230,210,170");
  });
  flash("255,240,200", 0.15);
  burst(B.x, B.y - 60, "#ffe3a8", 16, 260);
  ring(B.x, B.y + 8, 110, "255,220,150", 6, 0.5);
  polvo(B.x, B.y + 4, 14, "#a8916e");
  const p = imp({ col: "#ffe3a8" });
  await pose(a, HOME, 380, elo);
  await p;
};
// ARQUERA: flecha con estela verde
AN.an_arq = async (a, b, A, B, imp) => {
  const d = dv(A, B);
  a.tint = { c: "150,255,170", a: 0.2 };
  await pose(a, { ox: -d.x * 12, oy: -d.y * 6, scy: 0.97 }, 260);
  const x0 = A.x + d.x * 26,
    y0 = animHy(a, A),
    tx = B.x,
    ty = B.y - 60,
    o = { t: "arw", x: x0, y: y0, ang: Math.atan2(ty - y0, tx - x0), l: 9, a: 0 };
  fx.push(o);
  await pose(a, { ox: d.x * 6, oy: d.y * 3 }, 70);
  await tween(230, (q) => {
    o.x = x0 + (tx - x0) * q;
    o.y = y0 + (ty - y0) * q;
    for (let i = 0; i < 2; i++) fx.push({ t: "p", x: o.x - Math.cos(o.ang) * 20, y: o.y - Math.sin(o.ang) * 20, vx: rnd(-8, 8), vy: rnd(-8, 8), l: 0.35, a: 0, col: "#7dff9a", sz: 3 });
  });
  o.a = o.l;
  flash("150,255,170", 0.12);
  burst(tx, ty, "#9dffb0", 14, 220);
  ring(tx, ty + 60, 60, "150,255,170", 4, 0.4);
  const p = imp({ col: "#b8ffc8", stop: 50 });
  a.tint = null;
  await pose(a, HOME, 260, elo);
  await p;
};
// GIGANTE: garrotazo al piso (tiembla, polvo y grietas)
AN.an_gig = async (a, b, A, B, imp) => {
  const d = dv(A, B),
    s = d.s,
    T = near(A, B, 0.55);
  await pose(a, { lift: 20, rot: -0.35 * s, scy: 1.05, scx: 0.97 }, 360);
  await tween(150, (q) => {
    const e = q * q;
    a.ox = T.ox * e;
    a.oy = T.oy * e;
    a.lift = 20 * (1 - e);
    a.rot = (-0.35 + 0.6 * e) * s;
    a.scy = 1.05 - 0.12 * e;
  });
  flash("255,200,140", 0.2);
  for (const [r, w, l] of [
    [90, 9, 0.4],
    [150, 6, 0.7],
  ])
    ring(B.x, B.y + 8, r, "170,130,90", w, l);
  fx.push({ t: "rune", x: B.x, y: B.y + 8, r: 90, c: "90,60,40", l: 1, a: 0 });
  polvo(B.x, B.y + 4, 26, "#a3865f");
  // temblor del tablero
  const c = $("c");
  if (c) {
    const t0 = performance.now();
    const sh = () => {
      const k = performance.now() - t0;
      if (k > 320) {
        c.style.translate = "";
        return;
      }
      c.style.translate = rnd(-4, 4) + "px " + rnd(-3, 3) + "px";
      requestAnimationFrame(sh);
    };
    sh();
  }
  const p = imp({ col: "#ffd9a0" });
  await pose(a, HOME, 420, elo);
  await p;
};
// BANDIDO MATÓN: garrotazo pesado de arriba
AN.an_bmat = async (a, b, A, B, imp) => {
  const d = dv(A, B),
    s = d.s,
    T = near(A, B, 0.7);
  await pose(a, { lift: 26, rot: -0.3 * s, scy: 1.05 }, 260);
  await tween(120, (q) => {
    const e = q * q;
    a.ox = T.ox * e;
    a.oy = T.oy * e;
    a.lift = 26 * (1 - e);
    a.rot = (-0.3 + 0.6 * e) * s;
  });
  burst(B.x, B.y - 50, "#ff9f8a", 12, 220);
  ring(B.x, B.y + 8, 80, "200,80,60", 6, 0.4);
  polvo(B.x, B.y + 4, 8, "#9a8060");
  const p = imp({ col: "#ffb0a0" });
  await pose(a, HOME, 320, elo);
  await p;
};
// BANDIDO CUCHILLERO: dos cortes rápidos
AN.an_bcuc = async (a, b, A, B, imp) => {
  const d = dv(A, B),
    s = d.s,
    T = near(A, B, 0.7);
  await pose(a, { ox: T.ox, oy: T.oy }, 150);
  for (let k = 0; k < 2; k++) {
    cres(B.x, B.y - 85 + k * 22, 70, mir(-2.5 + k * 0.8, s), mir(-0.3 + k * 0.8, s), 9, "#ffd0c0", 0.22);
    ghost(a, "255,150,130");
    await sleep(110);
  }
  burst(B.x, B.y - 70, "#ff8f7a", 8, 180);
  const p = imp({ col: "#ffc0b0" });
  await pose(a, HOME, 260, elo);
  await p;
};

/* ---------- v107: en Brasa los personajes se dibujan a escala de las casas ---------- */
const PUEBLO_ESC = 0.42;
const _drawUPueblo = window.drawU;
window.drawU = function (u, now) {
  if (!SAFE || !u || (u.npc && (LOCS[u.role] || BLDG[u.role]))) return _drawUPueblo.apply(this, arguments);
  const s0 = S;
  S = s0 * (PUEBLO ? PUEBLO_ESC : 0.55); // v107: también en el campamento, a escala de las carpas
  try {
    return _drawUPueblo.apply(this, arguments);
  } finally {
    S = s0;
  }
};
