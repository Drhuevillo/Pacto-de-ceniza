/* ============================================================================
 * juego-12-rondas-aldea.js  ·  Rondas, tiendas y aldea segura
 * ----------------------------------------------------------------------------
 * Rondas, jefes, tiendas y servicios, promociones y aldea segura.
 *
 * Forma parte del juego (juego.html). Los archivos juego-NN-*.js se cargan EN
 * ORDEN y comparten el mismo ámbito global: lo declarado en uno se puede usar
 * en los siguientes (y las funciones, en cualquiera una vez cargado todo).
 *
 * Declaraciones de este archivo:
 *   ROUND, streakMul, bossName, goldSet, turnLabel, goldKill, spawnRound, bondBattle, roundWon, startNextRound, NPCART, SQUADCAP, LOCS, NPCIMG, npcSprite, makeNpcArt, safeRoster, E, BCSS, B, NSC, npcPanel, unitSel, accPrice, shopRec, mercaderUI, herreroUI, curanderaUI, escuadraUI, PROMO, PROMO_PRICE, baseCls, promoDef, promoName, promoApply, promote, demote, promoRec, papirosUI, gestorUI, squadUI, aldeanoLines, safePath, safeWalk, safeTalk, safeTalk2, safeBindInput, enterSafe, beginSafe, exitSafe, NPCSEEN
 * ============================================================================ */
/** Número de ronda actual. */
let ROUND = 1,
  GOLD = 0,
  GOLDR = 0,
  STREAK = 0,
  NEXTBOSS = null,
  SAFEDONE = false;
/** Multiplicador por racha. */
const streakMul = () => 1 + 0.2 * STREAK,
  // v103: en la mina el jefe es en la ronda 4; después de la mina, la ronda 5 es normal (juego-25)
  isBossRound = () => {
    const h = typeof HIST !== "undefined" && HIST ? HIST.fase : "nuevo";
    if (h === "mina") return ROUND === 4;
    if (h !== "nuevo" && ROUND === 5) return false;
    return ROUND % 5 === 0;
  };
/** Nombre del jefe de la ronda (hay jefe cada 5 rondas). */
const bossName = (pk) => (pk < 6 ? MBOSS[pk].n : "Rey Esqueleto");
function goldSet() {
  const e = $("goldb");
  if (e) e.textContent = "Oro " + GOLD;
}
function turnLabel() {
  $("turn").textContent =
    "Ronda " +
    ROUND +
    (isBossRound() ? " · Jefe" : "") +
    " · Turno " +
    turn +
    (STREAK ? " · Racha ×" + STREAK : "");
}
function goldKill(t) {
  const P = ctr(t.c, t.r),
    v = Math.round((t.boss ? 60 + 10 * ROUND : Math.ceil(t.mhp * 0.3) + ri(0, 4)) * streakMul());
  GOLD += v;
  GOLDR += v;
  float(P.x, P.y - 105, "+" + v + " oro", "#ffd34d");
  goldSet();
}
/** Genera los enemigos de la ronda. */
function spawnRound(r) {
  const f = 1 + 0.06 * (r - 1),
    dd = Math.floor((r - 1) / 5);
  const add = (u) => {
    u.mhp = Math.round(u.mhp * f);
    u.hp = u.mhp;
    u.atk = Math.round(u.atk * f);
    u.def += dd;
    U.push(u);
    return u;
  };
  if (r % 5 === 0) {
    const pk = NEXTBOSS != null ? NEXTBOSS : r === 5 ? 6 : ri(0, 5);
    NEXTBOSS = null;
    const nS = 2 + Math.floor(r / 10),
      nK = 1 + Math.floor(r / 15);
    const en = layout([[7, 9]].concat(Array(nS).fill([5, 9])).concat(Array(nK).fill([7, 9])));
    const b =
      pk < 6 ? mkMonBoss(MBOSS[pk], en[0]) : mk("Rey Esqueleto", "boss", 1, 90, 13, 3, 3, 1, en[0]);
    b.boss = true;
    b.aff = BAFF[b.name] || affOf(b);
    if (pk >= 6) b.uniq = UNIQ_REY;
    add(b);
    for (let i = 0; i < nS; i++)
      add(mk("Esqueleto salvaje", "s" + (i % 2), 1, 18, 8, 1, 3, 1, en[1 + i]));
    for (let i = 0; i < nK; i++) add(mkKnight(en[1 + nS + i]));
    return b;
  }
  const n = Math.min(7, 4 + Math.floor((r - 1) / 3)),
    k = Math.min(3, 2 + Math.floor((r - 1) / 5));
  const en = layout(
    Array(n)
      .fill([5, 9])
      .concat(Array(k).fill([7, 9])),
  );
  for (let i = 0; i < n; i++)
    add(
      Math.random() < 0.5
        ? mkMon(Object.keys(MON)[ri(0, 5)], en[i])
        : mk("Esqueleto salvaje", "s" + (i % 4), 1, 18, 8, 1, 3, 1, en[i]),
    );
  for (let j = 0; j < k; j++) add(mkKnight(en[n + j]));
  return null;
}
function bondBattle() {
  let n = 0;
  const hs = U.filter((u) => !u.team && !u.summ && u.alive && !u.perm);
  for (let i = 0; i < hs.length; i++)
    for (let j = i + 1; j < hs.length; j++)
      if (dist(hs[i], hs[j]) <= 1) {
        addB(hs[i], hs[j], 1);
        n++;
      }
  if (n) campMsg = "Combatir codo a codo fortaleció " + n + (n > 1 ? " vínculos." : " vínculo.");
}
/** Se ejecuta al ganar una ronda. */
function roundWon() {
  try {
    bondBattle();
  } catch (e) {}
  try {
    respRound();
  } catch (e) {}
  try {
    bRound();
  } catch (e) {}
  const L = $("log");
  L.innerHTML =
    "Ronda " +
    ROUND +
    ' superada. Descansar cura; seguir da racha. <button id="rc" class="pri">Ir al campamento →</button> <button id="rg" class="pri">Seguir (racha ×' +
    (STREAK + 1) +
    ") →</button>";
  $("rc").onclick = () => {
    STREAK = 0;
    enterSafe(true);
  };
  $("rg").onclick = () => {
    STREAK++;
    L.textContent = "";
    startNextRound(false);
  };
}
/** Empieza la siguiente ronda. */
function startNextRound(rest) {
  const next = ROUND + 1,
    go = () => {
      const c = $("camp");
      if (c) c.hidden = true;
      if (typeof carcelGuardar === "function") carcelGuardar(); // v103: quedan presas
      nextStage(rest);
    };
  if (next % 5 !== 0) {
    go();
    return;
  }
  const pk = next === 5 ? 6 : ri(0, 5);
  NEXTBOSS = pk;
  const bn = "el " + bossName(pk);
  const ro = campRoster().filter(vnOK);
  let best = null,
    bv = -1;
  for (let i = 0; i < ro.length; i++)
    for (let j = i + 1; j < ro.length; j++) {
      const v = bl(ro[i], ro[j]) + Math.random() * 0.5;
      if (v > bv) {
        bv = v;
        best = [ro[i], ro[j]];
      }
    }
  if (!best) {
    go();
    return;
  }
  const L = blv(bl(best[0], best[1]));
  vnPlay("mapa", best[0], best[1], vnPrejefe(best[0], best[1], L, bn), go, {
    black: true,
    title: "Víspera del jefe",
  });
}

const NPCART = {
  biblio: "assets/3aafd9e5a9c66325.webp",
  huevo: "assets/a75f38b566981ca9.webp",
  analstacia: "assets/c10beef3bf0a0eff.webp",
  conchita: "assets/e4a35e4808eee5ab.webp",
  ragkma: "assets/fdac7e5145666a5d.webp",
  victida: "assets/5766ae9054a87558.webp",
  margarett: "assets/9e1cb9d640abfca0.webp",
  mercader: "assets/a6cbb9e6ea3483aa.webp",
  herrero: "assets/ea07f63a0c458022.webp",
  curandera: "assets/828e1bec725ca60a.webp",
  aldeano1: "assets/3c73f5496654c472.webp",
  papiros: "assets/9704418ba1a8453f.webp",
  escuadra: "assets/c8bfa5528e202067.webp",
  gestor: "assets/ad961b95b0f73fb0.webp",
};
NPCART.burdel = "assets/f88d205716c7d6db.webp";
NPCART.abigail = "assets/f45b23ea5b81a084.webp";
NPCART.siri = "assets/3ddc9d806e74d16e.webp";
/* ===== Campamento, NPCs y escuadra ===== */
const SQUADCAP = 9;
let BENCH = [],
  SAFE = false,
  SAVED = null,
  safeLead = null,
  SAFEREST = true,
  safeInit = false;
const LOCS = { torre: "torre", casa: "casa", taberna: "taberna" },
  LOCW = { torre: "escuadra", casa: "curandera", taberna: "aldeano1" };
const NPCDEF = [
  ["Mercader", "mercader", "#f4d27c"],
  ["Herrera", "herrero", "#ffb27a"],
  ["Curandera", "curandera", "#9dffb8"],
  ["Marta", "aldeano1", "#ffe9a8"],
  ["Escriba Mirta", "papiros", "#9fe3d0"],
  ["Secretaria Vanna", "escuadra", "#ffd0a0"],
  ["Intendenta Orlana", "gestor", "#cdb8ff"],
  ["Abigail y Siri", "burdel", "#ffb3c8"],
  ["Margarett", "margarett", "#a8e6a0"],
  ["Analstacia", "analstacia", "#e6c9a0"],
  ["Conchita", "conchita", "#ff9a8a"],
  ["Ragkma", "ragkma", "#9ad88a"],
  ["Victida", "victida", "#b8b0ff"],
  ["Burdel", "bld_burdel", "#ffb3c8"],
  ["Herrería", "bld_herreria", "#ffb27a"],
  ["Mercado", "bld_mercado", "#f4d27c"],
  ["Gremio", "bld_gremio", "#cdb8ff"],
  ["Biblioteca", "bld_biblioteca", "#9fe3d0"],
  ["Ximena", "biblio", "#9fe3d0"],
  ["Torre vigía", "torre", "#cfe7ff"],
  ["Casa de la curandera", "casa", "#ffc9c9"],
  ["Taberna", "taberna", "#ffe0a0"],
];
const NPCIMG = {};
for (const k in NPCART) {
  const i = new Image();
  i.src = NPCART[k];
  NPCIMG[k] = i;
}
function npcSprite(k) {
  const i = NPCIMG[k];
  if (!i || !i.complete || !i.naturalWidth) return null;
  const T = refAltura(),
    f = T / i.naturalHeight,
    c = document.createElement("canvas");
  c.width = Math.round(i.naturalWidth * f);
  c.height = Math.round(i.naturalHeight * f);
  const x = c.getContext("2d");
  x.imageSmoothingEnabled = true;
  x.imageSmoothingQuality = "high";
  x.drawImage(i, 0, 0, c.width, c.height);
  IMO["npc_" + k] = i;
  return c;
}
function makeNpcArt(k) {
  const lo = document.createElement("canvas");
  lo.width = 80;
  lo.height = 171;
  const x = lo.getContext("2d");
  const [cl, ac, dk] = {
    mercader: ["#7a5a2a", "#ffd34d", "#3a2a14"],
    herrero: ["#4a4f58", "#ff8a4a", "#23262c"],
    curandera: ["#3f6b52", "#9dffb8", "#1d3a2b"],
    aldeano1: ["#7a4a60", "#f0d0a0", "#3a2030"],
    aldeano2: ["#5a6a4a", "#f0d0a0", "#2a3320"],
    gestor: ["#4a3f7a", "#f0d58c", "#241c44"],
  }[k] || ["#555", "#fff", "#222"];
  const R = (c, a, b, w, h) => {
    x.fillStyle = c;
    x.fillRect(a, b, w, h);
  };
  x.fillStyle = "rgba(0,0,0,.35)";
  x.beginPath();
  x.ellipse(40, 166, 24, 5, 0, 0, 6.3);
  x.fill();
  if (k === "mercader") {
    R("#5a3a1a", 46, 56, 22, 52);
    R("#7a5226", 48, 58, 18, 48);
    R(ac, 56, 66, 4, 4);
  }
  if (k === "herrero") {
    R("#6a4a2a", 63, 70, 3, 70);
    R("#9aa0aa", 58, 64, 14, 10);
  }
  if (k === "curandera") {
    R("#7a5a3a", 64, 40, 3, 122);
    R(ac, 59, 44, 13, 3);
    R(ac, 64, 38, 3, 14);
  }
  if (k === "aldeano2") {
    R("#7a5a3a", 64, 70, 3, 92);
  }
  x.fillStyle = cl;
  x.beginPath();
  x.moveTo(26, 50);
  x.lineTo(54, 50);
  x.lineTo(68, 162);
  x.lineTo(12, 162);
  x.closePath();
  x.fill();
  x.fillStyle = dk;
  x.beginPath();
  x.moveTo(34, 62);
  x.lineTo(46, 62);
  x.lineTo(53, 160);
  x.lineTo(27, 160);
  x.closePath();
  x.fill();
  if (k === "herrero") {
    R("#6a4a2a", 31, 70, 18, 56);
  }
  if (k === "gestor") {
    R("#6a3a1a", 48, 96, 12, 16);
    R(ac, 50, 98, 8, 12);
  }
  if (k === "mercader") {
    R(ac, 34, 84, 12, 3);
  }
  x.fillStyle = cl;
  x.beginPath();
  x.ellipse(40, 32, 17, 20, 0, 0, 6.3);
  x.fill();
  x.fillStyle = dk;
  x.beginPath();
  x.ellipse(40, 35, 11, 13, 0, 0, 6.3);
  x.fill();
  R(ac, 35, 34, 3, 3);
  R(ac, 43, 34, 3, 3);
  const T = refAltura(),
    c = document.createElement("canvas");
  c.width = Math.round((160 * T) / 342);
  c.height = T;
  const y = c.getContext("2d");
  y.imageSmoothingEnabled = false;
  y.drawImage(lo, 0, 0, c.width, c.height);
  return c;
}
const safeRoster = () =>
  SAVED ? SAVED.U.filter((u) => !u.team && !u.perm).concat(SAVED.bench) : [];
const E = (t, css, x) => {
  const e = document.createElement(t);
  if (css) e.style.cssText = css;
  if (x != null) e.textContent = x;
  return e;
};
const BCSS =
  'font:700 14px "Courier New",monospace;padding:9px 10px;border:2px solid #f0d58c;background:#51415d;color:#fff4d5;border-radius:4px;cursor:pointer';
function B(t, f, dis) {
  const b = E("button", BCSS, t);
  b.type = "button";
  b.disabled = !!dis;
  if (dis) b.style.opacity = ".45";
  b.onclick = f;
  return b;
}
let NSC = null;
/** Panel de un NPC. */
function npcPanel(title, fill) {
  const sc = NSC;
  if (!sc) {
    const old = $("npcp");
    if (old) old.remove();
    const ov = E(
      "div",
      'position:fixed;inset:0;z-index:99996;display:flex;align-items:center;justify-content:center;padding:14px;background:rgba(5,7,15,.72);font-family:"Courier New",ui-monospace,monospace;color:#f8edcf;text-shadow:2px 2px 0 #000',
    );
    ov.id = "npcp";
    const pn = E(
      "div",
      "box-sizing:border-box;width:min(680px,96vw);max-height:92vh;overflow:auto;padding:16px 18px;border:2px solid #f0d58c;border-radius:8px;background:linear-gradient(180deg,#2a2236,#16111f);display:grid;gap:10px",
    );
    pn.append(
      E(
        "div",
        'font:900 20px "Courier New",monospace;letter-spacing:2px;color:#f4d27c;text-align:center',
        title,
      ),
    );
    const gl = E("div", "text-align:center;color:#ffd34d;font-weight:800"),
      msg = E("div", "min-height:1.3em;text-align:center;color:#cfe9c8;font-style:italic"),
      body = E("div", "display:grid;gap:10px");
    pn.append(gl, msg, body);
    const say = (t) => {
      msg.textContent = gtxt(t, null, gDest());
    };
    const render = () => {
      body.replaceChildren();
      gl.textContent = "Oro: " + GOLD;
      goldSet();
      fill(body, render, say);
    };
    pn.append(B("Cerrar", () => ov.remove()));
    ov.append(pn);
    document.body.append(ov);
    render();
    return ov;
  }
  const old = sc.ov.querySelector(".mn");
  if (old) old.remove();
  const pn = E(
    "div",
    'position:absolute;right:2.5vw;top:3vh;bottom:20.5vh;width:min(54vw,740px);box-sizing:border-box;overflow:auto;padding:12px 16px;border:2px solid #f0d58c;border-radius:8px;background:linear-gradient(180deg,rgba(42,34,54,.94),rgba(22,17,31,.96));display:grid;gap:8px;align-content:start;font-family:"Courier New",ui-monospace,monospace;color:#f8edcf;text-shadow:2px 2px 0 #000;font-size:14px',
  );
  pn.className = "mn";
  pn.id = "npcp";
  const hd = E("div", "display:flex;justify-content:space-between;align-items:center;gap:8px"),
    gl = E("div", "color:#ffd34d;font-weight:800"),
    msg = E("div", "min-height:1.2em;color:#cfe9c8;font-style:italic;font-size:13px"),
    body = E("div", "display:grid;gap:8px");
  hd.append(
    E("div", 'font:900 16px "Courier New",monospace;letter-spacing:2px;color:#f4d27c', title),
    gl,
  );
  pn.append(hd, msg, body);
  const say = (t, k) => {
    msg.textContent = gtxt(t, null, gDest());
    sc.react(k || "ok");
  };
  const render = () => {
    const st = pn.scrollTop;
    body.replaceChildren();
    gl.textContent = "Oro: " + GOLD;
    goldSet();
    fill(body, render, say);
    pn.scrollTop = st;
  };
  const xb = B("✕ Despedirse", () => sc.bye());
  xb.style.padding = "5px 10px";
  xb.style.fontSize = "13px";
  hd.append(xb);
  sc.ov.insertBefore(pn, sc.ov.querySelector(".pt"));
  render();
  return pn;
}
function unitSel(list, idx, onch) {
  const s = E(
    "select",
    'font:700 14px "Courier New",monospace;padding:9px 10px;border:2px solid #f0d58c;background:#51415d;color:#fff4d5;border-radius:4px',
  );
  list.forEach((u, i) => {
    const o = document.createElement("option");
    o.value = i;
    o.textContent = u.name + " · Nv " + (u.lv || 1);
    s.append(o);
  });
  s.value = Math.min(idx, list.length - 1);
  s.onchange = () => onch(+s.value);
  return s;
}
const accPrice = (a) =>
  Math.max(15, Math.round((25 + 22 * ((a.a || 0) + (a.d || 0) + 1.2 * (a.m || 0))) / 5) * 5);
let shopRec = 0,
  shopStock = null,
  smithRec = 0,
  smithW = 0,
  gA = 0,
  gB = 1,
  gTab = "inv";
/** Tienda del mercader. */
function mercaderUI() {
  if (!shopStock)
    shopStock = ACC.slice()
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
  npcPanel("MERCADER", (body, render, say) => {
    const R = safeRoster(),
      u = R[Math.min(shopRec, R.length - 1)];
    body.append(
      E("div", "", "Comprador:"),
      unitSel(R, shopRec, (v) => {
        shopRec = v;
        render();
      }),
    );
    body.append(E("b", "color:#f0d58c", "Comprar"));
    const free = isThief(u) && !u.freeBuy;
    const row = (txt, price, fn, dis) => {
      const pr = free ? 0 : typeof campPrecio === "function" ? campPrecio(price) : price, // v110: recargo del campamento
        r = E("div", "display:flex;gap:8px;align-items:center;justify-content:space-between");
      r.append(
        E("span", "flex:1 1 auto", txt + " — " + (free ? "GRATIS (primera compra)" : pr + " oro")),
        B(
          "Comprar",
          () => {
            if (GOLD < pr) return say("No te alcanza el oro.", "fail");
            GOLD -= pr;
            if (free) u.freeBuy = true;
            fn();
            render();
          },
          dis || GOLD < pr,
        ),
      );
      body.append(r);
    };
    row("Poción (+" + POT + " PV)", 14, () => {
      u.pot++;
      say(u.name + " recibe una poción.", "buy");
    });
    row("Arma mejorada para " + u.name, 70, () => {
      const it = weaponDrop(u, 0);
      if (!it) {
        GOLD += free ? 0 : 70;
        if (free) u.freeBuy = false;
        return say("No hay mejoras disponibles para " + u.name + ". Oro devuelto.", "fail");
      }
      u.wp.push(it.w);
      say(u.name + " recibe " + it.w.n + " (" + wlabel(it.w) + ").", "buy");
    });
    if (isMago(u))
      ["fuego", "hielo", "rayo"].forEach((el) => {
        const own = u.wp.some((w) => w.e === el);
        row(
          "Tomo de " + AFFN[el] + " (" + TOMO_USES + " usos)" + (own ? " · ya lo tiene" : ""),
          45,
          () => {
            giveTome(u, el);
            say(u.name + " recibe el Tomo de " + AFFN[el] + ".", "buy");
          },
          own,
        );
      });
    // v102: Petras para la Petravaranus
    if (typeof petraTienda === "function") petraTienda(u, row, say);
    shopStock.forEach((a) => {
      const own = u.acc.some((z) => z.n === a.n);
      row(
        a.n + " (" + alabel(a) + ")" + (own ? " · ya la tiene" : ""),
        accPrice(a),
        () => {
          u.acc.push(Object.assign({}, a));
          say(u.name + " recibe " + a.n + ".", "buy");
        },
        own,
      );
    });
    body.append(E("b", "color:#f0d58c", "Vender"));
    u.acc.forEach((a, i) => {
      const p = Math.round((accPrice(a) * 0.4) / 5) * 5 || 5;
      const r = E("div", "display:flex;gap:8px;align-items:center;justify-content:space-between");
      r.append(
        E("span", "flex:1 1 auto", a.n + " (" + alabel(a) + ") — " + p + " oro"),
        B("Vender", () => {
          if (u.ai === i) u.ai = -1;
          else if (u.ai > i) u.ai--;
          u.acc.splice(i, 1);
          GOLD += p;
          say("Vendiste " + a.n + ".", "sell");
          render();
        }),
      );
      body.append(r);
    });
    u.wp.forEach((w, i) => {
      if (u.wp.length < 2 || i === u.wi || w.petraW) return; // v102: el arma de la Petra no se vende
      const p = Math.max(5, Math.round(((10 + 10 * (w.a || 0)) * 0.5) / 5) * 5);
      const r = E("div", "display:flex;gap:8px;align-items:center;justify-content:space-between");
      r.append(
        E("span", "flex:1 1 auto", w.n + " (" + wlabel(w) + ") — " + p + " oro"),
        B("Vender", () => {
          u.wp.splice(i, 1);
          if (u.wi > i) u.wi--;
          GOLD += p;
          say("Vendiste " + w.n + ".", "sell");
          render();
        }),
      );
      body.append(r);
    });
    const r = E("div", "display:flex;gap:8px;align-items:center;justify-content:space-between");
    r.append(
      E("span", "flex:1 1 auto", "Poción (tienes " + u.pot + ") — 5 oro"),
      B(
        "Vender",
        () => {
          u.pot--;
          GOLD += 5;
          say("Vendiste una poción.", "sell");
          render();
        },
        u.pot < 1,
      ),
    );
    body.append(r);
  });
}
/** Herrería. */
function herreroUI() {
  npcPanel("HERRERA", (body, render, say) => {
    const R = safeRoster(),
      u = R[Math.min(smithRec, R.length - 1)];
    smithW = Math.min(smithW, u.wp.length - 1);
    body.append(
      E("div", "", "Arma de:"),
      unitSel(R, smithRec, (v) => {
        smithRec = v;
        smithW = 0;
        render();
      }),
    );
    const ws = E(
      "select",
      'font:700 14px "Courier New",monospace;padding:9px 10px;border:2px solid #f0d58c;background:#51415d;color:#fff4d5;border-radius:4px',
    );
    u.wp.forEach((w, i) => {
      const o = document.createElement("option");
      o.value = i;
      o.textContent =
        w.n + " (" + wlabel(w) + ")" + (w.up ? " · +" + w.up : "") + (i === u.wi ? " ✔" : "");
      ws.append(o);
    });
    ws.value = smithW;
    ws.onchange = () => {
      smithW = +ws.value;
      render();
    };
    body.append(ws);
    const w = u.wp[smithW],
      up = w.up || 0,
      cost = 35 * (up + 1);
    body.append(
      E(
        "div",
        "color:#cfe9c8",
        "Mejoras: " +
          up +
          "/3" +
          (up < 3 ? " · siguiente: +1 ATQ por " + cost + " oro" : " · al máximo"),
      ),
    );
    body.append(
      B(
        up < 3 ? "Mejorar " + w.n + " (+1 ATQ) — " + cost + " oro" : "Arma al máximo",
        () => {
          if (GOLD < cost) return say("No te alcanza el oro.", "fail");
          GOLD -= cost;
          w.a = (w.a || 0) + 1;
          w.up = up + 1;
          if (w.mu != null) {
            w.mu += 3;
            w.us = (w.us == null ? w.mu - 3 : w.us) + 3;
          }
          say(w.n + " queda mejor: " + wlabel(w) + ".", "buy");
          render();
        },
        up >= 3 || GOLD < cost,
      ),
    );
    armSmith(body, render, say, u);
  });
}
/** Curandera. */
function curanderaUI() {
  npcPanel("CURANDERA · POSADA", (body, render, say) => {
    const R = safeRoster();
    const hurt = R.filter((u) => u.hp < u.mhp && u.alive !== false);
    body.append(E("div", "color:#cfe9c8", "«Descansen aquí, que el camino es largo.»"));
    body.append(
      B(
        "Curar a todo el grupo — 25 oro (" + hurt.length + (hurt.every(isF) ? " heridas)" : " heridos)"),
        () => {
          if (GOLD < 25) return say("No te alcanza el oro.", "fail");
          GOLD -= 25;
          R.forEach((u) => {
            if (u.alive !== false) {
              u.hp = u.mhp;
              clearBad(u, true);
            }
          });
          say("El grupo recupera todos sus PV.", "buy");
          render();
        },
        !hurt.length || GOLD < 25,
      ),
    );
    const vs = R.filter((u) => u.vamp);
    if (vs.length)
      vs.forEach((u) =>
        body.append(
          B(
            "Purificar vampirismo de " + u.name + " — 40 oro",
            () => {
              if (GOLD < 40) return say("No te alcanza el oro.", "fail");
              GOLD -= 40;
              u.vamp = false;
              say(u.name + " queda " + gx(u, "purificada", "purificado") + ".", "buy");
              render();
            },
            GOLD < 40,
          ),
        ),
      );
    else body.append(E("small", "color:#b8aa94", "Nadie sufre vampirismo."));
    campCuraExtra(body, render, say);
  });
}
function escuadraUI() {
  npcPanel("ESCUADRA DE COMBATE", (body, render, say) => {
    squadUI(
      body,
      E,
      (t, f, d) => B(t, f, d),
      () => SAVED.U,
      () => SAVED.bench,
      render,
    );
  });
}

/* ---- promociones de clase ---- */
/** Tabla de promociones de clase. */
const PROMO = {
  espadachina: [
    [
      "heroe",
      "Héroe",
      "Equilibrada: más PV y defensa; además de espadas usa hachas.",
      { hp: 6, def: 2, atk: 1 },
    ],
    [
      "maestra",
      "Maestra de Espadas",
      "Técnica: más crítico y velocidad, doble ataque más fácil. Pierde defensa.",
      { atk: 1, spd: 3, skl: 3, def: -1 },
    ],
  ],
  guerrera: [
    [
      "berserker",
      "Berserker",
      "Más daño y crítico, menos defensa y PV. Pega como camión, cae rápido.",
      { atk: 4, skl: 2, def: -2, hp: -2 },
    ],
    [
      "campeona",
      "Campeona",
      "Más defensa y PV, sigue pegando fuerte. La que aguanta.",
      { def: 3, hp: 8, atk: 1 },
    ],
  ],
  arquera: [
    [
      "tiradora",
      "Tiradora",
      "Más daño y precisión a distancia; menos movimiento.",
      { atk: 4, skl: 3, mov: -1 },
    ],
    [
      "exploradora",
      "Exploradora (Ranger)",
      "Mucho más movimiento y velocidad; menos daño.",
      { mov: 2, spd: 3, atk: -1 },
    ],
  ],
  tanque: [
    [
      "bastion",
      "Bastión",
      "Muro: casi no pega ni se mueve, pero no cae. Provocar dura 1 turno más.",
      { def: 4, hp: 10, atk: -2, mov: -1 },
    ],
    [
      "rompemuros",
      "Rompemuros",
      "Pega fuerte, rompe la armadura enemiga (35%) y aturde (20%). Menos defensa.",
      { atk: 3, def: -1, hp: 4 },
    ],
  ],
  bardo: [
    [
      "trovador",
      "Trovador",
      "Pacífico: no ataca ni refuerza. Burla (debilita, rompe armadura y ciega a los enemigos cercanos), Confundir y Robar turno.",
      { hp: 2, def: 1, spd: 2 },
    ],
    [
      "jester",
      "Jester",
      "Bardo mortal: pega con dagas, mucho crítico y velocidad. Frenesí: +4 ATQ a una aliada a cambio del 10 % de sus PV.",
      { atk: 3, spd: 4, skl: 4, hp: 2 },
    ],
  ],
  ladron: [
    [
      "asesina",
      "Asesina",
      "Más daño y crítico; ataca por la espalda (crítico seguro y 25 % de ejecución a quien no la vio). Roba peor.",
      { atk: 3, skl: 4, spd: 1, def: -1 },
    ],
    [
      "picara",
      "Pícara",
      "Más robo, esquiva y movimiento; saquea el doble de los cofres. Menos daño.",
      { atk: -1, spd: 3, mov: 1, skl: 1 },
    ],
  ],
  curandera: [
    [
      "obispa",
      "Obispa",
      "Soporte: Escudo sagrado (vida falsa para el grupo) y Resurrección (1 vez por combate). Cura algo más.",
      { def: 1, hp: 4 },
    ],
    [
      "valkiria",
      "Valkiria",
      "Cura y pega con luz (más daño a no-muertos y demonios). Cura menos, más movimiento y velocidad.",
      { atk: 4, spd: 2, mov: 1 },
    ],
    // v103: Necromante descartado (se sacaron las promociones secretas Invocador y Lich)
  ],
};
const PROMO_PRICE = {
    bardo: 220,
    ladron: 220,
    espadachina: 220,
    guerrera: 220,
    arquera: 220,
    tanque: 220,
    curandera: 260,
  },
  RETURN_PRICE = 500;
const baseCls = (u) => u.baseC || u.cls || u.role || null;
const promoDef = (k) => {
  for (const b in PROMO) for (const p of PROMO[b]) if (p[0] === k) return p;
  return null;
};
const promoName = (u) => {
  const d = u.promo && promoDef(u.promo);
  return d ? promoN(u.promo, u) : null;
};
function promoApply(u, k, sgn) {
  const d = promoDef(k);
  if (!d) return;
  const m = d[3];
  for (const s in m) {
    const v = m[s] * sgn;
    if (s === "hp") {
      u.mhp += v;
      u.hp = Math.max(1, Math.min(u.mhp, u.hp + v));
    } else if (s === "spd") u.spd = uSpd(u) + v;
    else if (s === "skl") u.skl = uSkl(u) + v;
    else u[s] = (u[s] || 0) + v;
  }
}
/** Promueve a una unidad. */
function promote(u, k) {
  const b = baseCls(u);
  u.baseC = b;
  u.promo = k;
  promoApply(u, k, 1);
  u.lv = 1;
  u.xp = 0;
  if (k === "heroe" && !u.wp.some((w) => w.n === "Hacha de batalla"))
    u.wp.push({ n: "Hacha de batalla", a: 2, m: -1, r: 0, s: -1 });
  if (k === "valkiria" || k === "invocador" || k === "lich") {
    u.canAtk = true;
  }
  if (k === "jester") {
    u.noAtk = false;
    if (!u.wp.some((w) => w.n === "Dagas del Jester"))
      u.wp.push({ n: "Dagas del Jester", a: 2, m: 1, r: 0, p: 0.08 });
    u.wi = u.wp.length - 1;
  }
  if (k === "trovador") u.noAtk = true;
}
function demote(u) {
  const k = u.promo;
  if (!k) return;
  promoApply(u, k, -1);
  u.promo = null;
  u.canAtk = false;
  if (u.cls === "bardo") u.noAtk = true;
  if (u.wp && u.wp.length > 1) {
    u.wp = u.wp.filter((w) => w.n !== "Hacha de batalla" && w.n !== "Dagas del Jester");
    u.wi = Math.min(u.wi || 0, u.wp.length - 1);
  }
  for (const s of ["atk", "def"]) u[s] = Math.max(0, Math.round(u[s] * 0.95));
  const d = Math.max(1, Math.round(u.mhp * 0.05));
  u.mhp -= d;
  u.hp = Math.min(u.hp, u.mhp);
  u.lv = Math.min(u.lv, LVCAP);
  u.xp = 0;
  u.pen = (u.pen || 0) + 1;
}
let promoRec = 0;
/** Papiros (hechizos escritos). */
function papirosUI() {
  npcPanel("PAPIROS DE PROMOCIÓN", (body, render, say) => {
    const R = safeRoster().filter((u) => !u.perm);
    if (!R.length) {
      body.append(E("div", "", "No hay nadie en el grupo."));
      return;
    }
    promoRec = Math.min(promoRec, R.length - 1);
    const u = R[promoRec],
      b = baseCls(u),
      opts = PROMO[b] && PROMO[b].filter((o) => !o[4] || FORBID > 0);
    body.append(
      E("div", "", "Para:"),
      unitSel(R, promoRec, (v) => {
        promoRec = v;
        render();
      }),
    );
    body.append(
      E(
        "small",
        "color:#f0d58c",
        u.name +
          " · " +
          (promoName(u) || (b ? clsN(b, u) : "sin clase")) +
          " · Nv " +
          (u.lv || 1) +
          (u.promo ? " (tope 20)" : " (promociona en Nv 10)") +
          " · Oro " +
          GOLD,
      ),
    );
    if (u.promo) {
      const d = promoDef(u.promo);
      body.append(E("div", "color:#cfe9c8", promoN(u.promo, u) + ": " + gtxt(d[2])));
      const p = RETURN_PRICE;
      body.append(
        B(
          "Papiro de regreso a clase base — " + p + " oro",
          () => {
            if (GOLD < p) return say("No te alcanza el oro.", "fail");
            GOLD -= p;
            demote(u);
            goldSet();
            say(
              u.name +
                " vuelve a ser " +
                b +
                ". Perdió el 5 % de sus estadísticas base de forma permanente.",
              "buy",
            );
            render();
          },
          GOLD < p,
        ),
      );
      body.append(
        E(
          "small",
          "color:#b8aa94",
          "Cada regreso resta un 5 % más. Si abusas, el personaje se rompe." +
            (u.pen ? " Regresos de " + u.name + ": " + u.pen + "." : ""),
        ),
      );
      return;
    }
    if (!opts) {
      body.append(
        E("div", "color:#b8aa94", "Esta clase todavía no tiene promociones disponibles."),
      );
      return;
    }
    const p0 = PROMO_PRICE[b],
      ok = (u.lv || 1) >= LVCAP;
    if (FORBID > 0 && b === "curandera")
      body.append(
        E(
          "div",
          "color:#d6b3ff",
          "«Esto no se lo vendo a cualquiera… Tengo " +
            FORBID +
            " papiro(s) prohibido(s) que me llegaron de las manos equivocadas.»",
        ),
      );
    body.append(
      E(
        "small",
        "color:#b8aa94",
        ok
          ? "Al promocionar vuelve a Nv 1 de la clase nueva (tope Nv 20) y conserva sus estadísticas."
          : "Necesita Nv " + LVCAP + " para promocionar.",
      ),
    );
    opts.forEach((o) => {
      const p = o[4] ? 320 : p0;
      body.append(
        E(
          "div",
          "margin-top:6px;color:" + (o[4] ? "#d6b3ff" : "#cfe9c8"),
          "«" + promoN(o[0], u) + "» — " + gtxt(o[2]),
        ),
      );
      body.append(
        B(
          "Papiro de " + promoN(o[0], u) + " — " + p + " oro" + (o[4] ? " + 1 papiro prohibido" : ""),
          () => {
            if (GOLD < p) return say("No te alcanza el oro.", "fail");
            GOLD -= p;
            if (o[4]) FORBID--;
            promote(u, o[0]);
            goldSet();
            say(u.name + " se promociona a " + promoN(o[0], u) + ".", "buy");
            render();
          },
          !ok || GOLD < p,
        ),
      );
    });
  });
}
/** Gestor de escuadra. */
function pasarObjetosUI() {
  npcPanel("FOGATA · PASAR OBJETOS", (body, render, say) => {
    // v101: piloto del diálogo libre (juego-23-dialogo-libre.js + dialogo-datos.js)
    // v103: el botón "Hablar libremente" se sacó hasta que se defina el diálogo con opciones
    const R = safeRoster();
    gA = Math.min(gA, R.length - 1);
    gB = Math.min(gB, R.length - 1);
    if (gA === gB && R.length > 1) gB = (gA + 1) % R.length;
    const row = E("div", "display:grid;grid-template-columns:1fr 1fr;gap:8px");
    row.append(
      unitSel(R, gA, (v) => {
        gA = v;
        render();
      }),
      unitSel(R, gB, (v) => {
        gB = v;
        render();
      }),
    );
    body.append(E("div", "", "De → A:"), row);
    const a = R[gA],
      b = R[gB],
      same = a === b;
    const canW = (w) =>
      (LINES[wk(b)] || LINES.custom).some((l) => l.includes(w.n)) && !b.wp.some((z) => z.n === w.n);
    a.wp.forEach((w, i) => {
      const dis = same || a.wp.length < 2 || i === a.wi || !canW(w);
      const r = E("div", "display:flex;gap:8px;align-items:center;justify-content:space-between");
      r.append(
        E(
          "span",
          "flex:1 1 auto",
          w.n +
            " (" +
            wlabel(w) +
            ")" +
            (i === a.wi ? " ✔" : "") +
            (!same && !dis ? "" : !same && !canW(w) ? " · no la puede usar" : ""),
        ),
        B(
          "Dar",
          () => {
            a.wp.splice(i, 1);
            if (a.wi > i) a.wi--;
            b.wp.push(w);
            say(a.name + " da " + w.n + " a " + b.name + ".");
            render();
          },
          dis,
        ),
      );
      body.append(r);
    });
    a.acc.forEach((x, i) => {
      const r = E("div", "display:flex;gap:8px;align-items:center;justify-content:space-between");
      r.append(
        E("span", "flex:1 1 auto", x.n + " (" + alabel(x) + ")" + (a.ai === i ? " ✔" : "")),
        B(
          "Dar",
          () => {
            if (a.ai === i) a.ai = -1;
            else if (a.ai > i) a.ai--;
            a.acc.splice(i, 1);
            b.acc.push(x);
            say(a.name + " da " + x.n + " a " + b.name + ".");
            render();
          },
          same || b.acc.some((z) => z.n === x.n),
        ),
      );
      body.append(r);
    });
    (a.ar || []).forEach((x, i) => {
      const r = E("div", "display:flex;gap:8px;align-items:center;justify-content:space-between");
      r.append(
        E("span", "flex:1 1 auto", x.n + " (" + arlabel(x) + ")" + (a.ari === i ? " ✔" : "")),
        B(
          "Dar",
          () => {
            if (a.ari === i) armSet(a, -1);
            else if (a.ari > i) a.ari--;
            a.ar.splice(i, 1);
            armGive(b, x);
            say(a.name + " da " + x.n + " a " + b.name + ".");
            render();
          },
          same || (b.ar || []).some((z) => z.n === x.n),
        ),
      );
      body.append(r);
    });
    const r = E("div", "display:flex;gap:8px;align-items:center;justify-content:space-between");
    r.append(
      E("span", "flex:1 1 auto", "Pociones: " + a.pot),
      B(
        "Dar 1",
        () => {
          a.pot--;
          b.pot++;
          say(a.name + " da una poción a " + b.name + ".");
          render();
        },
        same || a.pot < 1,
      ),
    );
    body.append(r);
  });
}
/** Escuadra. */
function squadUI(pn, el, btn, getA, getB, redo) {
  const A = getA(),
    Bn = getB(),
    act = A.filter((u) => !u.team && !u.perm);
  pn.append(el("b", "", "Escuadra de combate (" + act.length + "/" + SQUADCAP + ")"));
  pn.append(
    el("small", "", "Solo la escuadra entra a combate y gana XP. La reserva descansa. Mínimo 3."),
  );
  [...act, ...Bn].forEach((u) => {
    const inA = A.includes(u);
    pn.append(
      btn(
        inA
          ? "En escuadra · " + u.name + " (pasar a reserva)"
          : "Reserva · " + u.name + " (añadir)",
        () => {
          if (inA) {
            A.splice(A.indexOf(u), 1);
            Bn.push(u);
          } else {
            Bn.splice(Bn.indexOf(u), 1);
            A.push(u);
          }
          redo();
        },
        inA ? act.length <= 3 : act.length >= SQUADCAP,
      ),
    );
  });
}
/* ---- aldeanos: escenas con retrato ---- */
function aldeanoLines(npc, lead) {
  const n = lead.name,
    t = pf(lead).t;
  if (npc.role === "aldeano1")
    return [
      [0, "Disculpa, ¿vives por aquí? Este claro parece tranquilo.", "step"],
      [
        1,
        "¡Ay, forasteras! Sí, dicen que ningún monstruo se atreve a pisarlo. Por eso nos escondemos aquí los que huimos del subsuelo.",
        "lean",
        "!",
      ],
      [0, "¿Del subsuelo? ¿Qué hay allá abajo?", "shake", "?"],
      [
        1,
        "Rondas y rondas de criaturas, cada vez más fuertes. Y cada cinco rondas, algo peor: un jefe. El primero es el Rey Esqueleto. " +
          bhint("esqueleto"),
        "droop",
        "…",
      ],
      [0, "Entonces tendremos que estar listas. ¿Algún consejo?", "lean"],
      [
        1,
        "Si se sienten fuertes, sigan adelante sin descansar: cuanta más racha lleven, mejor el botín y más el oro. Pero una herida arrastrada pesa más que cualquier moneda.",
        "bob",
      ],
      [0, "Lo tendré en cuenta. Gracias, " + npc.name + ". " + t, "step"],
      [1, "Que la ceniza les sea leve.", "hop", "♪"],
    ];
  return [
    [1, "Alto ahí. Ah, mercenarias. Hacía mucho que no veía un grupo tan completo.", "step", "!"],
    [0, "Somos " + n + " y compañía. ¿Tú vigilas esta zona?", "lean"],
    [
      1,
      "Desde hace años. Nadie pelea aquí, es regla vieja. Aprovechen para ordenar el equipo con la Intendenta.",
      "bob",
    ],
    [0, "¿Y después de esta zona?", "shake", "?"],
    [
      1,
      "Después, más rondas. Si ganan y pasan por el campamento pueden reclutar prisioneras; si siguen de largo, las dejan ir.",
      "lean",
    ],
    [0, "Entendido. ¿Algo más?", "lean"],
    [
      1,
      "Una charla junto al fuego vale más que una poción: las que se llevan bien pelean mejor juntas y se curan más. No lo olviden.",
      "droop",
      "…",
    ],
    [0, "Gracias, " + npc.name + ". Lo recordaremos.", "step", "♪"],
    [1, "Y que los huesos no las alcancen.", "hop", "♪"],
  ];
}
/* ---- movimiento libre y clics ---- */
function safePath(u, c, r) {
  if (c === u.c && r === u.r) return [];
  const k = (a, b) => a + "," + b,
    prev = new Map([[k(u.c, u.r), null]]),
    q = [[u.c, u.r]];
  while (q.length) {
    const [a, b] = q.shift();
    for (const [dc, dr] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const nc = a + dc,
        nr = b + dr,
        s = k(nc, nr);
      if (nc < 0 || nr < 0 || nc >= N || nr >= N || prev.has(s) || propBlocked(nc, nr)) continue;
      if (at(nc, nr) && !(nc === c && nr === r && false)) continue;
      prev.set(s, k(a, b));
      if (nc === c && nr === r) {
        const p = [];
        let z = s;
        while (prev.get(z) !== null) {
          const [x, y] = z.split(",").map(Number);
          p.unshift([x, y]);
          z = prev.get(z);
        }
        return p;
      }
      q.push([nc, nr]);
    }
  }
  return null;
}
async function safeWalk(u, c, r) {
  const p = safePath(u, c, r);
  if (!p || !p.length) return false;
  busy = true;
  await moveU(u, p);
  busy = false;
  return true;
}
async function safeTalk(npc) {
  const lead = (safeLead && U.includes(safeLead) && safeLead) || U.find((u) => !u.npc);
  if (!lead) return;
  safeLead = lead;
  sel = lead;
  if (dist(lead, npc) > 1) {
    let best = null;
    for (const [dc, dr] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const c = npc.c + dc,
        r = npc.r + dr;
      if (c < 0 || r < 0 || c >= N || r >= N || at(c, r) || propBlocked(c, r)) continue;
      const p = safePath(lead, c, r);
      if (p && (!best || p.length < best.p.length)) best = { c, r, p };
    }
    if (!best) {
      $("log").textContent = "No hay camino hasta " + npc.name + ".";
      return;
    }
    await safeWalk(lead, best.c, best.r);
  }
  const A = ctr(lead.c, lead.r),
    Bp = ctr(npc.c, npc.r);
  lead.face = dv(A, Bp).s;
  npc.face = -lead.face;
  const role = npc.role;
  if (BLDG[role]) {
    bldOpen(npc, lead);
    return;
  }
  safeTalk2(npc, lead);
}
function safeTalk2(npc, lead) {
  const role = npc.role;
  if (role === "burdel") {
    burdelScene(npc, lead);
    return;
  }
  if (LOCS[role]) {
    const sp = U.find((q) => q.npc && q.role === LOCW[role]) || npc;
    campImgInit();
    cA = 0;
    cB = Math.min(1, campRoster().length - 1);
    npcScene(sp, lead, role);
    return;
  }
  if (NPCV[role]) npcScene(npc, lead);
  else {
    busy = true;
    vnPlay(
      "taberna",
      lead,
      npc,
      aldeanoLines(npc, lead),
      () => {
        busy = false;
      },
      { title: npc.name },
    );
  }
}
function safeBindInput() {
  if (safeInit) return;
  safeInit = true;
  let sd = null;
  cv.addEventListener("pointerdown", (e) => {
    sd = { x: e.clientX, y: e.clientY };
  });
  // Resalta la silueta de la estructura bajo el puntero (en PC).
  cv.addEventListener("pointermove", (e) => {
    if (!SAFE) {
      campHot = null;
      return;
    }
    const R = cv.getBoundingClientRect(),
      px = (((e.clientX - R.left) * W) / R.width - W / 2) / camZ + W / 2,
      py = (((e.clientY - R.top) * H) / R.height - H / 2) / camZ + H / 2;
    campHot = unitAtPx(px, py, (u) => u.npc) || null;
    cv.style.cursor = campHot ? "pointer" : "";
  });
  cv.addEventListener("pointerup", async (ev) => {
    if (!SAFE || !sd || busy || camBusy || $("npcp") || $("vn") || $("safePick")) return;
    const d = Math.hypot(ev.clientX - sd.x, ev.clientY - sd.y);
    sd = null;
    if (d > 7) return;
    const R = cv.getBoundingClientRect(),
      px = (((ev.clientX - R.left) * W) / R.width - W / 2) / camZ + W / 2,
      py = (((ev.clientY - R.top) * H) / R.height - H / 2) / camZ + H / 2;
    const npc = unitAtPx(px, py, (u) => u.npc);
    if (npc) {
      npc._tap = performance.now(); // resalta la silueta un instante
      await safeTalk(npc);
      return;
    }
    const hero = unitAtPx(px, py, (u) => !u.npc);
    if (hero) {
      if (sel === hero && safeLead === hero) {
        sel = null;
        panelU = null;
        inspectT = 0;
        return;
      }
      safeLead = hero;
      sel = hero;
      info(hero);
      return;
    }
    const t = tileAt(px, py);
    if (t && safeLead && U.includes(safeLead)) {
      sel = safeLead;
      await safeWalk(safeLead, t[0], t[1]);
    }
  });
}
/* ---- entrada y salida ---- */
/** Entra a la aldea segura. */
function enterSafe(rest) {
  SAFEREST = rest;
  CAMPA = 2;
  CTALK = new Set();
  CPC = {};
  VT = null;
  {
    const c = $("camp");
    if (c) c.hidden = true;
  }
  safeBindInput();
  const R = U.filter((u) => !u.team && !u.perm).concat(BENCH),
    need = Math.min(3, R.length),
    chosen = new Set();
  const ov = E(
    "div",
    'position:fixed;inset:0;z-index:99996;display:flex;align-items:center;justify-content:center;padding:14px;background:rgba(5,7,15,.85);font-family:"Courier New",ui-monospace,monospace;color:#f8edcf;text-shadow:2px 2px 0 #000',
  );
  ov.id = "safePick";
  const pn = E(
    "div",
    "box-sizing:border-box;width:min(720px,96vw);max-height:92vh;overflow:auto;padding:16px 18px;border:2px solid #f0d58c;border-radius:8px;background:linear-gradient(180deg,#2a2236,#16111f);display:grid;gap:10px",
  );
  pn.append(
    E(
      "div",
      'font:900 20px "Courier New",monospace;letter-spacing:2px;color:#f4d27c;text-align:center',
      "CAMPAMENTO",
    ),
    E(
      "div",
      "text-align:center;color:#cfe9c8",
      "Aquí no hay combate: descansa, compra, cura y habla con la gente. Elige " +
        need +
        " personajes para explorar y hablar con la gente.",
    ),
  );
  const grid = E("div", "display:flex;gap:10px;flex-wrap:wrap;justify-content:center"),
    go = B(
      "Entrar",
      () => {
        ov.remove();
        beginSafe([...chosen]);
      },
      true,
    );
  R.forEach((u) => {
    const c = E(
      "button",
      'width:110px;padding:6px;border:3px solid #4a3d33;border-radius:6px;background:#1a1411;color:#fff4d5;font:700 12px "Courier New",monospace;cursor:pointer;display:grid;gap:4px;justify-items:center',
    );
    c.type = "button";
    c.append(
      prisFace(u, 90),
      E("span", "", u.name),
      E("span", "color:#b8aa94", "Nv " + (u.lv || 1)),
    );
    c.onclick = () => {
      if (chosen.has(u)) chosen.delete(u);
      else if (chosen.size < need) chosen.add(u);
      c.style.borderColor = chosen.has(u) ? "#f0d58c" : "#4a3d33";
      go.disabled = chosen.size !== need;
      go.style.opacity = go.disabled ? ".45" : "1";
    };
    grid.append(c);
  });
  pn.append(grid, go);
  ov.append(pn);
  document.body.append(ov);
}
function beginSafe(chosen) {
  SAVED = { U: U, bench: BENCH };
  BENCH = [];
  U = chosen.slice();
  SAFE = true;
  camA = 0; // el campamento siempre se ve sin rotar
  phase = "safe";
  busy = false;
  over = false;
  sel = null;
  mode = null;
  tg = [];
  reachM = null;
  hideMenu();
  fx.length = 0;
  fl.length = 0;
  armStock = null;
  U.forEach((u) => {
    clearBad(u, true);
    if (!u.alive) u.hp = Math.max(1, Math.ceil(u.mhp * (SAFEREST ? 0.4 : 0.25)));
    if (u.pile) reform(u);
    u.alive = true;
    u.alpha = 1;
    Object.assign(u, HOME, { tint: null, shx: 0 });
    u.pose = Object.assign({}, POSE0);
    u.hot = 0;
    u.done = false;
    u.face = 1;
    const hp = CAMPHERO[U.indexOf(u)] || [4, 7];
    u.c = hp[0];
    u.r = hp[1];
  });
  PROPS.forEach((p) => (p.used = false));
  layout([]);
  const free = [];
  for (let c = 4; c < N; c++)
    for (let r = 0; r < N; r++) {
      if (propBlocked(c, r) || propAt(c, r)) continue;
      if (ctr(c, r).x > 1120) continue;
      free.push([c, r]);
    }
  free.sort(() => Math.random() - 0.5);
  const FIXC = Object.values(CAMPFIX).concat(CAMPHERO);
  PROPS.forEach((p) => {
    if (FIXC.some((q) => Math.abs(q[0] - p.c) + Math.abs(q[1] - p.r) <= 1)) {
      const alt = free.filter(
        (f) =>
          FIXC.every((q) => Math.abs(q[0] - f[0]) + Math.abs(q[1] - f[1]) > 1) &&
          PROPS.every((o) => o === p || Math.abs(o.c - f[0]) + Math.abs(o.r - f[1]) > 1),
      );
      if (alt.length) {
        const f = alt[ri(0, alt.length - 1)];
        p.c = f[0];
        p.r = f[1];
      }
    }
  });
  PROPS.forEach((p) => {
    p.c = -30;
    p.r = -30;
  });
  free.length = 0;
  for (let c = 0; c < N; c++)
    for (let r = 0; r < N; r++) if (!propBlocked(c, r) && !propAt(c, r)) free.push([c, r]);
  const picked = [];
  NPCDEF.forEach(([name, role, col], i) => {
    const key = "npc_" + role;
    if (!IM[key])
      IM[key] = BLDG[role]
        ? bldSprite(role)
        : LOCS[role]
          ? locSprite(LOCS[role])
          : npcSprite(role) || makeNpcArt(role);
    const p = CAMPFIX[role] || free[i] || [9, i],
      u = mk(name, key, 2, 10, 0, 0, 0, 1, p);
    u.npc = true;
    u.role = role;
    u.tagc = col;
    try {
      npcApply(u, name);
    } catch (e) {}
    if (!BLDG[role] && !LOCS[role]) {
      u.hid = 1;
      u.alive = false;
      u.alpha = 0;
      u.c = -9;
      u.r = -9;
    }
    U.push(u);
  });
  safeLead = U[0];
  sel = safeLead;
  document.body.classList.add("safe");
  S = 0.42;
  campImgInit();
  campBg();
  let st = $("safeCss");
  if (!st) {
    st = document.createElement("style");
    st.id = "safeCss";
    st.textContent = "body.safe #end,body.safe #cancel,body.safe #rl,body.safe #rr{display:none}";
    document.head.append(st);
  }
  $("turn").textContent = "Campamento";
  $("log").textContent =
    "Campamento: toca el suelo para mover, toca a un NPC para hablar. Toca a un personaje para elegirlo.";
  $("info").textContent = "";
  floorDirty = true;
  showBanner("Campamento");
  let hud = $("safeHud");
  if (!hud) {
    hud = E("div", "position:fixed;top:78px;right:14px;z-index:99980");
    hud.id = "safeHud";
    document.body.append(hud);
  }
  hud.hidden = false;
  const xb = B("➜", exitSafe);
  xb.title = "Salir hacia la ronda " + (ROUND + 1);
  xb.setAttribute("aria-label", xb.title);
  xb.style.cssText =
    "width:44px;height:44px;padding:0;border-radius:50%;border:2px solid #f0d58c;background:rgba(40,30,50,.92);color:#fff4d5;font:700 22px sans-serif;cursor:pointer";
  hud.replaceChildren(xb);
}
/** Sale de la aldea segura. */
function exitSafe() {
  if (busy || $("vn") || $("npcp")) return;
  {
    const c = $("camp");
    if (c) c.hidden = true;
  }
  if (IM.bgMine) {
    IM.bg = IM.bgMine;
  }
  S = 0.68;
  const hud = $("safeHud");
  if (hud) hud.remove();
  document.body.classList.remove("safe");
  U = SAVED.U;
  BENCH = SAVED.bench;
  SAVED = null;
  SAFE = false;
  SAFEDONE = true;
  safeLead = null;
  phase = "player";
  sel = null;
  fx.length = 0;
  startNextRound(SAFEREST);
}

(function () {
  const b = document.createElement("button");
  b.id = "skipSafe";
  b.type = "button";
  b.textContent = "🏘";
  b.title = "Campamento (temp)";
  b.style.cssText =
    'position:fixed;top:6px;left:85%;transform:translateX(-50%);z-index:99980;padding:6px 12px;border:2px dashed #9dffb8;background:rgba(30,50,40,.85);color:#e6fff0;font:700 12px "Courier New",monospace;border-radius:4px;cursor:pointer;opacity:.85';
  b.onclick = () => {
    if (SAFE || stg === undefined) return;
    U.filter((u) => u.team).forEach((u) => {
      u.alive = false;
      u.hp = 0;
    });
    over = true;
    phase = "over";
    busy = false;
    hideMenu();
    const xs = $("xpsum");
    if (xs) xs.remove();
    const c = $("camp");
    if (c) c.hidden = true;
    ROUND = 2;
    SAFEDONE = false;
    STREAK = 0;
    enterSafe(false);
  };
  document.body.append(b);
})();
setTimeout(() => {
  [
    ["skipCamp", "69%"],
    ["skipSafe", "74%"],
  ].forEach(([id, l]) => {
    const b = document.getElementById(id);
    if (b) {
      b.style.cssText +=
        ";left:" +
        l +
        ";top:4px;width:26px;height:26px;padding:0;font-size:14px;line-height:22px;text-align:center;opacity:.5;border-width:1px;border-radius:5px";
    }
  });
}, 0);

/* ---- escenas de NPC: charla -> menú de costado con la caja de texto del NPC ---- */
const NPCSEEN = {};
