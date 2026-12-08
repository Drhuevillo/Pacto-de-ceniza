/* ============================================================================
 * juego-16-armaduras-estados.js  ·  Armaduras y estados
 * ----------------------------------------------------------------------------
 * Armaduras, estados alterados e iconos.
 *
 * Forma parte del juego (juego.html). Los archivos juego-NN-*.js se cargan EN
 * ORDEN y comparten el mismo ámbito global: lo declarado en uno se puede usar
 * en los siguientes (y las funciones, en cualquiera una vez cargado todo).
 *
 * Declaraciones de este archivo:
 *   POSEART, POSEIMG, ARM, armStock, armPrice, arm, arlabel, armSet, armGive, armDrop, armSmith, ST, stIc, stTxt, clearBad, applyStatus, onHitSt, TAGS, drawTags
 * ============================================================================ */
const POSEART = {
  espalda: "assets/80070c1775a6f604.webp",
  alerta: "assets/da243c12f6e5d2d5.webp",
  beso: "assets/946d7ad1b16d18ae.webp",
  cora: "assets/1319b329b640cf44.webp",
};
const POSEIMG = {};
for (const k in POSEART) {
  const i = new Image();
  i.src = POSEART[k];
  POSEIMG[k] = i;
}

/* ===== Armaduras equipables y estados alterados ===== */
/** Datos de armaduras. */
const ARM = [
  { n: "Jubón de cuero", d: 1 },
  { n: "Capa de explorador", d: 1, m: 1 },
  { n: "Cota de malla", d: 2 },
  { n: "Brigantina reforzada", d: 2, hp: 4 },
  { n: "Peto de placas", d: 3, m: -1 },
  { n: "Armadura de caballero", d: 4, m: -1, hp: 4 },
];
let armStock = null;
const armPrice = (a) =>
  Math.max(30, Math.round((30 + 34 * (a.d || 0) + 10 * (a.m || 0) + 4 * (a.hp || 0)) / 5) * 5);
function arm(u) {
  return (u.ar && u.ari >= 0 && u.ar[u.ari]) || ZA;
}
function arlabel(a) {
  const p = [];
  if (a.d) p.push("DEF+" + a.d);
  if (a.m) p.push("MOV" + (a.m > 0 ? "+" : "") + a.m);
  if (a.hp) p.push("PV+" + a.hp);
  return p.join(" ") || "—";
}
function armSet(u, i) {
  u.ar = u.ar || [];
  if (u.ari === undefined) u.ari = -1;
  const o = arm(u);
  if (o.hp) {
    u.mhp -= o.hp;
    u.hp = Math.max(1, Math.min(u.hp, u.mhp));
  }
  u.ari = i;
  const n = arm(u);
  if (n.hp) {
    u.mhp += n.hp;
    u.hp += n.hp;
  }
}
/** Entrega una armadura. */
function armGive(u, a) {
  u.ar = u.ar || [];
  if (u.ari === undefined) u.ari = -1;
  u.ar.push(Object.assign({}, a));
  if (u.ari < 0) armSet(u, u.ar.length - 1);
}
function armDrop(h) {
  const pool = ARM.filter((x) => !(h.ar || []).some((y) => y.n === x.n));
  if (!pool.length) return null;
  return {
    kind: "r",
    r: Object.assign(
      {},
      pool[
        ri(
          0,
          Math.min(pool.length, 2 + Math.floor((typeof ROUND === "number" ? ROUND : 1) / 2)) - 1,
        )
      ],
    ),
  };
}
function armSmith(body, render, say, u) {
  if (!armStock)
    armStock = ARM.slice()
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
  body.append(E("b", "color:#f0d58c", "Armaduras"));
  armStock.forEach((a) => {
    const own = (u.ar || []).some((z) => z.n === a.n),
      p = typeof campPrecio === "function" ? campPrecio(armPrice(a)) : armPrice(a), // v110: recargo
      r = E("div", "display:flex;gap:8px;align-items:center;justify-content:space-between");
    r.append(
      E(
        "span",
        "flex:1 1 auto",
        a.n + " (" + arlabel(a) + ")" + (own ? " · ya la tiene" : "") + " — " + p + " oro",
      ),
      B(
        "Comprar",
        () => {
          if (GOLD < p) return say("No te alcanza el oro.", "fail");
          GOLD -= p;
          armGive(u, a);
          say(u.name + " recibe " + a.n + ".", "buy");
          render();
        },
        own || GOLD < p,
      ),
    );
    body.append(r);
  });
  (u.ar || []).forEach((a, i) => {
    const p = Math.round((armPrice(a) * 0.4) / 5) * 5 || 5,
      r = E("div", "display:flex;gap:8px;align-items:center;justify-content:space-between");
    r.append(
      E(
        "span",
        "flex:1 1 auto",
        a.n + " (" + arlabel(a) + ")" + (u.ari === i ? " ✔" : "") + " — " + p + " oro",
      ),
      B("Vender", () => {
        if (u.ari === i) armSet(u, -1);
        else if (u.ari > i) u.ari--;
        u.ar.splice(i, 1);
        GOLD += p;
        say("Vendiste " + a.n + ".", "sell");
        render();
      }),
    );
    body.append(r);
  });
}
/* ---- estados alterados ---- */
/** Estados alterados: veneno, sangrado, aturdido, debilitado… */
const ST = {
  psn: ["☠", "Veneno", "#7ad84a", "122,216,74"],
  bld: ["🩸", "Sangrado", "#e0463a", "224,70,58"],
  stun: ["💫", "Aturdido", "#ffe066", "255,224,102"],
  weak: ["🔻", "Debilitado", "#b58cff", "181,140,255"],
  brk: ["💔", "Armadura rota", "#9fb4c8", "159,180,200"],
  par: ["⚡", "Paralizado", "#f2b038", "242,176,56"],
  fear: ["😱", "Asustado", "#6f86e8", "111,134,232"],
  curse: ["💀", "Maldito", "#9a63d6", "154,99,214"],
  blind: ["🕶", "Cegado", "#8aa0b4", "138,160,180"],
};
const stIc = (u) =>
  u.alive
    ? (u.psn > 0 ? "☠" : "") +
      (u.bld > 0 ? "🩸" : "") +
      (u.stun > 0 ? "💫" : "") +
      (u.weak > 0 ? "🔻" : "") +
      (u.brk > 0 ? "💔" : "") +
      (u.par > 0 ? "⚡" : "") +
      (u.fear > 0 ? "😱" : "") +
      (u.curse > 0 ? "💀" : "") +
      (u.blind > 0 ? "🕶" : "")
    : "";
function stTxt(u) {
  const o = [];
  if (u.burn > 0) o.push("🔥" + u.burn);
  if (u.slow > 0) o.push("🥶" + u.slow);
  for (const k in ST) if (u[k] > 0) o.push(ST[k][0] + u[k]);
  return o;
}
function clearBad(u, all) {
  u.psn = u.bld = u.weak = u.brk = u.par = u.fear = u.blind = 0;
  u.burn = 0;
  u.burnBy = null;
  u.slow = 0;
  if (all) u.stun = u.curse = 0;
}
/** Aplica un estado a una unidad. */
async function applyStatus(b, k, n, a) {
  if (!b.alive || b.pile || b.npc) return false;
  if (k === "stun" && (b.boss || b.stun > 0)) return false;
  const BUMP = ["weak", "brk", "par", "fear", "blind", "curse"].includes(k);
  if (BUMP) n++;
  if ((b[k] || 0) >= n) return false;
  b[k] = n;
  b[k + "By"] = a;
  const P = ctr(b.c, b.r),
    [ic, nm, col, rgb] = ST[k];
  float(P.x, P.y - 130, ic + " " + nm, col);
  ring(P.x, P.y + 6, 80, rgb, 5, 0.5);
  burst(P.x, P.y - 50, col, 12, 130);
  $("log").textContent +=
    " " +
    b.name +
    ": " +
    nm.toLowerCase() +
    (k === "stun" ? " (pierde el próximo turno)." : " (" + (n - (BUMP ? 1 : 0)) + " turnos).");
  await sleep(200);
  return true;
}
async function onHitSt(a, b, r0) {
  if (!a || !b || !r0 || r0.miss || !b.alive || a.team === b.team || b.pile) return;
  const sp = a.species,
    R = Math.random(),
    w = a.team ? null : wb(a),
    wn = (w && w.n) || "";
  if (a.team) {
    if (sp === "slime" && R < 0.4) await applyStatus(b, "psn", 3, a);
    else if (sp === "slime" && R < 0.6) await applyStatus(b, "blind", 2, a);
    else if (sp === "lobo" && R < 0.4) await applyStatus(b, "bld", 3, a);
    else if (sp === "minotauro" && R < 0.3) await applyStatus(b, "stun", 1, a);
    else if (sp === "espectro" && R < 0.3) await applyStatus(b, "fear", 2, a);
    else if (sp === "espectro" && R < 0.55) await applyStatus(b, "weak", 3, a);
    else if (sp === "demonio_menor" && R < 0.35) await applyStatus(b, "curse", 3, a);
    else if (sp === "demonio_menor" && R < 0.65) await applyStatus(b, "brk", 3, a);
    else if (sp === "cerdo" && R < 0.2) await applyStatus(b, "stun", 1, a);
    else if (a.boss && R < 0.45)
      await applyStatus(b, ["brk", "weak", "bld", "fear", "curse", "blind"][ri(0, 5)], 3, a);
  } else {
    if (/pincho/i.test(wn) && R < 0.4) await applyStatus(b, "bld", 3, a);
    else if (/pesada|Devoracr/i.test(wn) && R < 0.25) await applyStatus(b, "stun", 1, a);
  }
}

const TAGS = [
  ["burn", "QUEMADO", "🔥", "#f0525a", "#4a0a12"],
  ["slow", "CONGELADO", "❄", "#6ab7e8", "#0d3555"],
  ["psn", "ENVENENADO", "☠", "#6f8a52", "#eaffc4"],
  ["par", "PARALIZADO", "⚡", "#f2b038", "#5b2d00"],
  ["fear", "ASUSTADO", "😱", "#7088ee", "#0f1a55"],
  ["curse", "MALDITO", "💀", "#9a63d6", "#2a0f55"],
  ["blind", "CEGADO", "🕶", "#6f8090", "#eef4fa"],
  ["bld", "SANGRADO", "🩸", "#c43a3a", "#ffeaea"],
  ["stun", "ATURDIDO", "💫", "#ffe066", "#4d3a00"],
  ["weak", "DEBILITADO", "🔻", "#b58cff", "#2a1259"],
  ["brk", "ARMADURA ROTA", "💔", "#9fb4c8", "#14202c"],
];
/** Dibuja iconos de estado sobre las unidades. */
function drawTags(u, x, y) {
  const act = TAGS.filter((t) => u[t[0]] > 0);
  if (!act.length) return;
  g.save();
  g.globalAlpha = 1;
  g.textBaseline = "middle";
  g.textAlign = "left";
  g.font = '800 15px Impact,"Arial Narrow","Roboto Condensed",sans-serif';
  const show = act.slice(0, 4);
  show.forEach((t, i) => {
    const lab = t[2] + " " + t[1] + (u[t[0]] > 1 ? " ×" + u[t[0]] : ""),
      w = Math.ceil(g.measureText(lab).width) + 12,
      h = 21,
      yy = y + i * 24 + h / 2;
    g.save();
    g.translate(x, yy);
    g.rotate((i % 2 ? 1 : -1) * 0.035);
    g.fillStyle = "#000";
    g.fillRect(-1, -h / 2 - 1, w + 2, h + 2);
    g.fillStyle = t[3];
    g.fillRect(0, -h / 2, w, h);
    g.fillStyle = "rgba(255,255,255,.28)";
    g.fillRect(0, -h / 2, w, 3);
    g.fillStyle = t[4];
    g.fillText(lab, 6, 1);
    g.restore();
  });
  if (act.length > 4) {
    g.fillStyle = "#fff";
    g.strokeStyle = "#000";
    g.lineWidth = 3;
    g.font = "bold 12px Georgia";
    const s = "+" + (act.length - 4);
    g.strokeText(s, x + 2, y + 4 * 24 + 6);
    g.fillText(s, x + 2, y + 4 * 24 + 6);
  }
  g.restore();
}

/* ---- inicio, guardar y cargar ---- */
