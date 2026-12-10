/* ============================================================================
 * juego-10-monturas-bestias.js  ·  Monturas y bestias
 * ----------------------------------------------------------------------------
 * Monturas, bestias de la Domadora y su reclutamiento.
 *
 * Forma parte del juego (juego.html). Los archivos juego-NN-*.js se cargan EN
 * ORDEN y comparten el mismo ámbito global: lo declarado en uno se puede usar
 * en los siguientes (y las funciones, en cualquiera una vez cargado todo).
 *
 * Declaraciones de este archivo:
 *   RIDE, isCab, chCells, chAdd, startRide, doRide, BEAST, BEVO, BCONF, isDom, bInit, bt, bnote, bAdd, bfx, bSwap, bevoOK, bEvo, bRound, bTame, drawBeast, bSwapMenu, doBSwap, bestiasTab, DOMA, spawnDom, domScript, recruitDom, bb, campReset
 * ============================================================================ */
/** Estado de monta en curso. */
let RIDE = null;
const isCab = (u) => baseCls(u) === "caballeria";
function chCells(a, counter) {
  if (counter || !isCab(a) || !a.mvFrom) return 0;
  return Math.abs(a.c - a.mvFrom[0]) + Math.abs(a.r - a.mvFrom[1]);
}
const chAdd = (a, counter) => {
    const n = chCells(a, counter);
    return n >= 3 ? 2 + (n - 3) : 0;
  },
  chTag = (a, counter) => (chAdd(a, counter) ? ", ¡Carga! (+" + chAdd(a, counter) + ")" : "");
/** Empieza a montar. */
function startRide(u) {
  hideMenu();
  const l = U.filter(
    (t) => t.alive && !t.team && !t.summ && t !== u && !t.pile && !t.done && dist(u, t) <= 1,
  );
  if (!l.length) {
    showMain(u);
    return;
  }
  tg = l;
  skillOn = false;
  forgeOn = false;
  pactOn = false;
  necroSk = "ride";
  mode = "atk";
  $("info").textContent =
    gtxt("Transportar: toca a la aliada que subirá contigo (Cancelar para volver).");
}
/** Ejecuta la acción de montar/desmontar. */
async function doRide(t) {
  const s = RIDE.u,
    ally = RIDE.t;
  RIDE = null;
  const free = (c, r) =>
    c >= 0 &&
    r >= 0 &&
    c < N &&
    r < N &&
    !propBlocked(c, r) &&
    !U.some((x) => x.alive && x.c === c && x.r === r && x !== ally && x !== s);
  const nb = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]
    .map(([a, b]) => [t[0] + a, t[1] + b])
    .filter((p) => free(p[0], p[1]));
  if (!nb.length) {
    const P = ctr(s.c, s.r);
    float(P.x, P.y - IM[s.img].height * S - 6, "Sin espacio", "#ffb08a");
    reachM = null;
    mode = null;
    busy = false;
    showMain(s);
    return;
  }
  const p = pathTo(reachM, t[0], t[1]);
  reachM = null;
  busy = true;
  showBanner("Transportar");
  if (p.length) await moveU(s, p);
  const d = nb.find((q) => free(q[0], q[1])) || nb[0];
  ally.c = d[0];
  ally.r = d[1];
  Object.assign(ally, HOME);
  ally.done = true;
  const Q = ctr(ally.c, ally.r);
  ring(Q.x, Q.y + 8, 90, "255,230,160", 5, 0.6);
  float(Q.x, Q.y - IM[ally.img].height * S - 6, "🐎", "#ffe9a8");
  $("log").textContent = s.name + " lleva a " + ally.name + " a lomos de su caballo.";
  busy = false;
  openMenu(s);
}
/* ===== v77: Domadora / Binomio (maestra + bestia intercambiable) ===== */
/** Catálogo de especies de bestia de la Domadora. */
const BEAST = {
  lobo: {
    n: ["Lobo", "Lobo alfa", "Hombre lobo anciano"],
    img: "lobo",
    fx: "Sangrado",
    st: [
      { hp: 14, atk: 4, def: 0, mov: 1, rng: 0 },
      { hp: 20, atk: 6, def: 1, mov: 2, rng: 0 },
      { hp: 28, atk: 8, def: 2, mov: 2, rng: 0 },
    ],
  },
  minotauro: {
    n: ["Minotauro joven", "Minotauro", "Rey minotauro"],
    img: "minotauro",
    fx: "Embiste y aturde",
    st: [
      { hp: 18, atk: 5, def: 1, mov: 0, rng: 0 },
      { hp: 26, atk: 7, def: 2, mov: 0, rng: 0 },
      { hp: 36, atk: 9, def: 3, mov: -1, rng: 0 },
    ],
  },
  slime: {
    n: ["Slime", "Slime mayor", "Slime rey"],
    img: "slime",
    fx: "Absorbe daño (escudo)",
    st: [
      { hp: 16, atk: 2, def: 1, mov: 0, rng: 1 },
      { hp: 24, atk: 3, def: 2, mov: 0, rng: 1 },
      { hp: 34, atk: 5, def: 3, mov: 0, rng: 2 },
    ],
  },
};
const BEVO = {
  1: { lv: 5, bond: 3, txt: "Nv 5 · vínculo 3" },
  2: { lv: 10, bond: 6, cond: 1, txt: "Nv 10 · vínculo 6 · jefe de su línea derrotado" },
};
let BCONF = null;
const isDom = (u) => baseCls(u) === "domadora",
  newBeast = (l) => ({ line: l, stage: 1, bond: 0, cond: 0, hp: BEAST[l].st[0].hp, dead: false }),
  bcur = (u) => u.beasts && u.beasts[u.bi || 0],
  bst = (b, k) => (b && !b.dead ? BEAST[b.line].st[b.stage - 1][k] || 0 : 0),
  bname = (b) => BEAST[b.line].n[b.stage - 1];
/** Inicializa la bestia de una Domadora. */
function bInit(u) {
  if (u.beasts) return;
  u.beasts = [newBeast("lobo")];
  u.bi = 0;
  u.mbase = u.mhp;
  u.mhp = u.mbase + bst(u.beasts[0], "hp");
  u.hp = u.mhp;
}
function bt(u, k) {
  if (u.team || !u.beasts) return 0;
  const b = bcur(u);
  if (!b) return 0;
  if (!b.dead && u.hp <= u.mbase) {
    b.dead = true;
    b.hp = 0;
    u.mhp = u.mbase;
    u.bfall = 1;
  }
  if (b.dead) return k === "atk" ? -Math.round(u.atk * 0.3) : 0;
  return bst(b, k);
}
function bnote(u) {
  if (!u || !u.bfall) return;
  u.bfall = 0;
  const b = bcur(u);
  if (!b) return;
  const P = ctr(u.c, u.r);
  float(P.x, P.y - IM[u.img].height * S - 20, "¡" + bname(b) + " cae!", "#ff9a8a");
  $("log").textContent +=
    " " + bname(b) + " cae: " + u.name + " queda débil (−30 % ATQ) hasta que consiga otra bestia.";
}
function bAdd(a, counter) {
  const b = a.beasts && bcur(a);
  if (!b || b.dead || counter || b.line !== "minotauro" || !a.mvFrom) return 0;
  const n = Math.abs(a.c - a.mvFrom[0]) + Math.abs(a.r - a.mvFrom[1]);
  return n >= 2 ? b.stage : 0;
}
async function bfx(a, b, r0) {
  const be = a.beasts && bcur(a);
  if (!be || be.dead || r0.miss || !b.alive) return;
  const s = be.stage - 1;
  if (be.line === "lobo") {
    if (Math.random() < [0.5, 0.7, 0.9][s]) await applyStatus(b, "bld", 2, a);
  } else if (be.line === "minotauro") {
    if (Math.random() < [0.1, 0.2, 0.35][s]) await applyStatus(b, "stun", 1, a);
  } else if (be.line === "slime") {
    const v = [2, 3, 4][s];
    a.sh = (a.sh || 0) + v;
    const P = ctr(a.c, a.r);
    float(P.x, P.y - IM[a.img].height * S - 6, "🛡+" + v, "#9fd8ff");
  }
}
function bSwap(u, i) {
  const o = bcur(u),
    n = u.beasts[i];
  if (!n || n.dead || n === o) return false;
  if (o && !o.dead) o.hp = Math.max(1, Math.min(bst(o, "hp"), u.hp - u.mbase));
  const mh = Math.min(u.hp, u.mbase);
  u.bi = i;
  u.mhp = u.mbase + bst(n, "hp");
  u.hp = mh + Math.max(1, Math.min(n.hp, bst(n, "hp")));
  return true;
}
const bevoOK = (u, b) => {
  const q = BEVO[b.stage];
  return !!q && !b.dead && (u.lv || 1) >= q.lv && b.bond >= q.bond && (!q.cond || b.cond);
};
function bEvo(u, i) {
  const b = u.beasts[i];
  if (!bevoOK(u, b)) return false;
  const cur = i === (u.bi || 0),
    o = bst(b, "hp");
  b.stage++;
  const d = bst(b, "hp") - o;
  b.hp = bst(b, "hp");
  if (cur) {
    u.mhp = u.mbase + bst(b, "hp");
    u.hp += d;
  }
  return true;
}
function bRound() {
  const hs = U.filter((u) => !u.team && !u.summ && u.alive && u.beasts);
  const bs = U.filter((x) => x.team && x.boss && !x.alive && x.species);
  hs.forEach((u) => {
    const b = bcur(u);
    if (b && !b.dead) b.bond++;
    bs.forEach((x) =>
      u.beasts.forEach((y) => {
        if (y.line === x.species) y.cond = 1;
      }),
    );
  });
}
/** Convierte a un prisionero en bestia de la Domadora. */
function bTame(d, u) {
  bInit(d);
  d.beasts.push(newBeast(u.species));
  CAMPA = Math.max(0, CAMPA - 1);
  prisRelease(u);
  campMsg =
    u.name +
    " ahora acompaña a " +
    d.name +
    " como bestia: " +
    bname(d.beasts[d.beasts.length - 1]) +
    ".";
}
/** Dibuja la bestia junto a su domadora. */
function drawBeast(u, P, now) {
  const b = u.beasts && u.beasts[u.bi || 0];
  if (!b || b.dead || !u.alive || u.pile) return;
  const im = IM["m_" + BEAST[b.line].img];
  if (!im) return;
  const f = [0.85, 1, 1.12][b.stage - 1],
    w = im.width * S * f,
    h = im.height * S * f,
    fc = u.face || 1,
    bob = Math.sin(now / 420 + u.ph * 2) * 2;
  g.save();
  g.globalAlpha = u.alpha * (u.done ? 0.6 : 1);
  g.imageSmoothingEnabled = false;
  const cx = P.x + u.ox - fc * w * 0.4 + (u.bx || 0),
    by = P.y + u.oy + 12 - h + bob + (u.by || 0);
  if (fc > 0) {
    g.translate(cx, 0);
    g.scale(-1, 1);
    g.drawImage(im, -w / 2, by, w, h);
  } else g.drawImage(im, cx - w / 2, by, w, h);
  g.restore();
}
function bSwapMenu(u) {
  const l = u.beasts.map((b, i) => [b, i]).filter(([b, i]) => i !== (u.bi || 0) && !b.dead);
  renderMenu([
    ...l.map(([b, i]) => [
      bname(b) + " (etapa " + b.stage + ")",
      true,
      () => doBSwap(u, i),
      "PV " + bst(b, "hp"),
    ]),
    ["Volver", true, () => showSkills(u)],
  ]);
}
async function doBSwap(u, i) {
  hideMenu();
  busy = true;
  const P = ctr(u.c, u.r);
  bSwap(u, i);
  u.swapR = ROUND;
  showBanner("Cambio de bestia");
  ring(P.x, P.y + 8, 100, "200,255,200", 6, 0.7);
  float(P.x, P.y - IM[u.img].height * S - 6, bname(bcur(u)), "#cfe9c8");
  $("log").textContent = u.name + " llama a " + bname(bcur(u)) + ".";
  await sleep(700);
  busy = false;
  finish(u);
}
/** Pestaña Bestias del panel de Ximena. */
function bestiasTab(bx, ro) {
  const ds = ro.filter(isDom);
  if (!ds.length) {
    bx.append(gEl("div", "", "No hay ninguna Domadora en el grupo."));
    return;
  }
  ds.forEach((u) => {
    bInit(u);
    bx.append(
      gEl(
        "b",
        "color:#f0d58c",
        u.name + " · bestias " + u.beasts.length + "/4 · Nv " + (u.lv || 1),
      ),
    );
    u.beasts.forEach((b, i) => {
      const D = BEAST[b.line],
        st = D.st[b.stage - 1],
        cur = i === (u.bi || 0),
        r = gEl(
          "div",
          "border:1px solid #5a4a3d;border-radius:5px;padding:6px 8px;display:grid;gap:4px",
        );
      r.append(
        gEl(
          "b",
          cur ? "color:#9fd49b" : "",
          (cur ? "✔ " : "") +
            D.n[b.stage - 1] +
            " · etapa " +
            b.stage +
            "/3" +
            (b.dead ? " · CAÍDA" : ""),
        ),
        gEl(
          "small",
          "color:#b8aa94",
          "PV " +
            st.hp +
            " · ATQ +" +
            st.atk +
            " · DEF +" +
            st.def +
            " · MOV " +
            (st.mov >= 0 ? "+" : "") +
            st.mov +
            (st.rng ? " · rango +" + st.rng : "") +
            " · " +
            D.fx +
            " · vínculo " +
            b.bond +
            (b.cond ? " · condición cumplida" : ""),
        ),
      );
      const w = gEl("div", "display:flex;gap:6px;flex-wrap:wrap;align-items:center");
      w.append(
        gBtn(
          cur ? "En uso" : "Equipar",
          () => {
            if (bSwap(u, i)) GMSG = u.name + " va ahora con " + D.n[b.stage - 1] + ".";
            grupoUI();
          },
          cur || b.dead,
        ),
      );
      if (b.stage < 3 && !b.dead) {
        const key = u.name + i;
        w.append(
          gBtn(
            BCONF === key ? "¿Seguro? No hay vuelta atrás" : "Evolucionar → " + D.n[b.stage],
            () => {
              if (BCONF !== key) {
                BCONF = key;
                return grupoUI();
              }
              BCONF = null;
              const old = D.n[b.stage - 1];
              bEvo(u, i);
              GMSG = old + " evoluciona a " + D.n[b.stage - 1] + ".";
              grupoUI();
            },
            !bevoOK(u, b),
          ),
          gEl("small", "color:#b8aa94", "Requiere " + BEVO[b.stage].txt),
        );
      }
      r.append(w);
      bx.append(r);
    });
  });
}
/* ===== Xiomara (Domadora premade, render de Ronda) · reclutable ===== */
/** Estado de la Domadora; también define su arma (Látigo) y habilidad. */
let DOMA = 0;
WP.xio = [{ n: "Látigo", a: 0, m: 0, r: 0 }];
LINES.xio = [["Látigo", "Látigo reforzado", "Látigo de púas", "Látigo del pacto"]];
CAT.xio = ["corta"];
SKN.xio = "Beast Rush";
HM.xio = ["humano", "domadora"];
/** Crea a la Domadora. */
function spawnDom() {
  if (DOMA || ROUND < 2 || ROUND % 5 === 0) return null;
  if (Math.random() > 0.5) return null;
  const p = freeCellE(6);
  if (!p) return null;
  const f = 1 + 0.06 * (ROUND - 1);
  const m = mk("Domadora errante", "xio", 1, Math.round(30 * f), Math.round(8 * f), 2, 3, 1, p);
  m.kind = "corta";
  m.anim = "sk";
  m.talk = "dom";
  m.race = "humano";
  m.fem = true;
  m.noPris = true;
  U.push(m);
  return m;
}
/** Guion de la Domadora. */
function domScript(h, t, st, set) {
  const n = h.name,
    L = [];
  if (!st.tries)
    L.push(
      [0, "Soy " + n + ". No venimos a pelear contigo.", "step"],
      [
        1,
        "Tranquila, tranquila. Tengo el látigo en el cinturón, no en la mano. Todavía. ¿Quién les dijo que yo estaba por aquí?",
        "lean",
      ],
      [0, "Nadie. Vimos que no estás sola: ese lobo te sigue como una sombra.", "bob"],
      [
        1,
        "Mi Colmillo no sigue a nadie. Yo lo sigo a él... o él a mí, depende de quién pregunte. Lo único que sé es que nadie nos vuelve a encadenar.",
        "lean",
        "…",
      ],
    );
  else
    L.push(
      [0, "Soy " + n + ". Volví a pensar en lo que dijiste.", "step"],
      [
        1,
        st.pts
          ? "Te escucho, preciosa. Pero todavía no me convences del todo."
          : "Habla, entonces.",
        "lean",
      ],
    );
  L.push({
    q: "¿Qué le dices a la domadora?",
    ch: [
      "«Nadie va a encadenar a tu bestia. Peleen a nuestro lado, como iguales.»",
      "«Si quieres demostrar que eres fuerte, pelea. Te venceremos y listo.»",
      "«En el campamento hay prisioneros: bestias que necesitan a alguien que las entienda.»",
    ],
    cb: (k) => {
      st.tries++;
      if (k === 1) {
        set("fail");
        return [[1, "¿Vencernos? Qué adorable. Entonces que hable el látigo.", "shake", "!"]];
      }
      st.pts += (k === 0 ? 2 : ["h6", "h2"].includes(h.img) ? 2 : 1) + (isBard(h) ? 2 : 0);
      if (st.pts >= 2) {
        set("ok");
        return k === 0
          ? [
              [
                1,
                "...¿Como iguales? Eso se lo escuché a poca gente, y casi nunca lo decían en serio.",
                "lean",
              ],
              [0, "Nosotras sí.", "step"],
              [
                1,
                "Me gusta. Xiomara, para servirles. Y él es Colmillo. Va a querer comer de lo suyo, aviso.",
                "hop",
                "♪",
              ],
            ]
          : [
              [1, "Bestias sin dueña... pobrecitas. Está bien, voy con ustedes.", "hop"],
              [0, "Bienvenida.", "step"],
              [1, "Xiomara. Mucho gusto. Cuidado con el humo.", "lean", "♪"],
            ];
      }
      set("again");
      return [[1, "Suena bien... pero con eso no alcanza. Dame otra razón.", "lean"]];
    },
  });
  return L;
}
/** Recluta a la Domadora. */
async function recruitDom(t) {
  const P = ctr(t.c, t.r),
    hs = U.filter((u) => !u.team && !u.perm),
    avg = Math.max(1, Math.round(hs.reduce((s, u) => s + (u.lv || 1), 0) / Math.max(1, hs.length)));
  t.name = "Xiomara";
  uniqueName(t);
  Object.assign(t, {
    team: 0,
    talk: null,
    talkSt: null,
    anim: null,
    kind: null,
    elems: null,
    boss: false,
    race: "humano",
    role: "domadora",
    cls: "domadora",
    baseC: "domadora",
    fem: true,
    wp: WP.xio.map((x) => Object.assign({}, x)),
    wi: 0,
    acc: [],
    ai: -1,
    pot: 3,
    cd: 0,
    healer: false,
    done: false,
    face: 1,
    burn: 0,
    slow: 0,
    rush: 0,
    uniq: null,
    lv: 1,
    xp: 0,
    spd: null,
    skl: null,
    noPris: false,
    perm: false,
  });
  t.mhp = 20;
  t.atk = 6;
  t.def = 1;
  t.mov = 3;
  t.rng = 1;
  for (let i = 1; i < avg; i++) lvUp(t);
  bInit(t);
  t.hp = Math.max(1, Math.ceil(t.mhp * 0.7));
  t.hc = homeCell();
  DOMA = 1;
  float(P.x, P.y - IM[t.img].height * S - 20, "¡Xiomara se une!", "#9dffb8");
  ring(P.x, P.y + 8, 120, "157,255,184", 6, 0.7);
  for (let i = 0; i < 20; i++)
    burst(P.x, P.y - 60, ["#ff8a3a", "#c9a0ff", "#ffe66b"][i % 3], 1, 200);
  $("log").textContent =
    "Xiomara se une al grupo (Nv " +
    t.lv +
    ") con su lobo Colmillo. Es Domadora: pelea en Binomio con sus bestias.";
  await sleep(900);
}
function bb(u, k) {
  if (!anyBond || u.team || !u.alive) return 0;
  let L = 0;
  for (const z of U)
    if (z !== u && z.alive && !z.team && dist(z, u) === 1) L = Math.max(L, bnd(u, z));
  return k ? [0, 0, 1, 1, 2, 2][L] : [0, 1, 1, 2, 2, 3][L];
}
/** Reinicia el estado del campamento. */
function campReset() {
  for (const k in BOND) delete BOND[k];
  anyBond = false;
  CAMPA = 2;
  CTALK = new Set();
  const o = $("camp");
  if (o) o.hidden = true;
}
