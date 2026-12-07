/* ============================================================================
 * juego-15-magia-elementos.js  ·  Magia y elementos
 * ----------------------------------------------------------------------------
 * Efectos elementales, maga, conversaciones y estados de turno.
 *
 * Forma parte del juego (juego.html). Los archivos juego-NN-*.js se cargan EN
 * ORDEN y comparten el mismo ámbito global: lo declarado en uno se puede usar
 * en los siguientes (y las funciones, en cualquiera una vez cargado todo).
 *
 * Declaraciones de este archivo:
 *   SPRS, flm, flame, jag, drawElem, MAGA, ELC, elemOf, unitElem, elemFx, statusTick, talkT, talkAny, talkItem, startTalk, MAGA_HI, magaScript, talkScene, talkDone, recruitMaga, freeCellE, spawnMaga, bolt, AN_h7, pzMode
 * ============================================================================ */
const SPRS = {};
{
  const D = {
    fproj: { n: 4, w: 43, h: 58, u: "assets/d7ba69f039eb7c72.webp" },
    fimp: { n: 6, w: 120, h: 58, u: "assets/100f1da640223375.webp" },
    fpil: { n: 6, w: 58, h: 104, u: "assets/4ec75ddf24cea1b6.webp" },
    iproj: { n: 4, w: 42, h: 59, u: "assets/2172e3b835d2ed00.webp" },
    iimp: { n: 8, w: 57, h: 59, u: "assets/12f2441e5b3c1ce7.webp" },
    ipil: { n: 6, w: 66, h: 82, u: "assets/307a90fc849abe65.webp" },
    bolt0: { n: 1, w: 129, h: 246, u: "assets/eb93c7764e61687f.webp" },
    bolt1: { n: 1, w: 133, h: 469, u: "assets/6bd5d19a9bc3529c.webp" },
    bolt2: { n: 1, w: 150, h: 457, u: "assets/8c4f52da941cc947.webp" },
  };
  for (const k in D) {
    const i = new Image();
    i.src = D[k].u;
    SPRS[k] = Object.assign({ im: i }, D[k]);
    delete SPRS[k].u;
  }
}
/* ===== VFX elementales de Ilvana (dibujados por código, estilo contorno + capas de color) ===== */
const flm = (g, x, y, w, h, ph) => {
  g.beginPath();
  g.moveTo(x - w / 2, y);
  g.bezierCurveTo(
    x - w * 0.62,
    y - h * 0.4,
    x - w * 0.1 + Math.sin(ph) * w * 0.3,
    y - h * 0.6,
    x + Math.sin(ph + 1) * w * 0.25,
    y - h,
  );
  g.bezierCurveTo(x + w * 0.15, y - h * 0.55, x + w * 0.68, y - h * 0.35, x + w / 2, y);
  g.closePath();
};
const flame = (g, x, y, w, h, ph, al) => {
  g.globalAlpha = al;
  for (const [s, c] of [
    [1, "#b3221a"],
    [0.82, "#ef5a1c"],
    [0.6, "#ffa31f"],
    [0.36, "#ffe14a"],
    [0.16, "#fff7c8"],
  ]) {
    g.fillStyle = c;
    flm(g, x, y + (1 - s) * h * 0.08, w * s, h * s, ph);
    g.fill();
  }
};
const jag = (x1, y1, x2, y2, n, j) => {
  const p = [[x1, y1]],
    dx = x2 - x1,
    dy = y2 - y1,
    L = Math.hypot(dx, dy) || 1,
    nx = -dy / L,
    ny = dx / L;
  for (let i = 1; i < n; i++) {
    const t = i / n,
      o = (Math.random() - 0.5) * j;
    p.push([x1 + dx * t + nx * o, y1 + dy * t + ny * o]);
  }
  p.push([x2, y2]);
  return p;
};
/** Dibuja efectos elementales (fuego/hielo/rayo). */
function drawElem(f, k, g) {
  switch (f.t) {
    case "amb": {
      const t = f.a;
      g.globalCompositeOperation = "lighter";
      for (const q of f.ff) {
        const x = q.x + Math.sin(t * 0.5 * q.s + q.p) * 40,
          y = q.y + Math.cos(t * 0.4 * q.s + q.p * 2) * 26,
          al = 0.35 + 0.65 * Math.max(0, Math.sin(t * 1.7 * q.s + q.p));
        g.globalAlpha = al;
        const gr = g.createRadialGradient(x, y, 0, x, y, 9);
        gr.addColorStop(0, "rgba(255,250,170,1)");
        gr.addColorStop(1, "rgba(220,255,120,0)");
        g.fillStyle = gr;
        g.fillRect(x - 9, y - 9, 18, 18);
      }
      g.globalCompositeOperation = "source-over";
      for (const q of f.lf) {
        const x =
            ((((q.x + t * 14 * q.s + Math.sin(t * 1.2 + q.p) * 22) % 1300) + 1300) % 1300) - 60,
          y = ((((q.y + t * 20 * q.s) % 820) + 820) % 820) - 40;
        g.globalAlpha = 0.85;
        g.save();
        g.translate(x, y);
        g.rotate(t * 1.5 * q.s + q.p);
        g.fillStyle = q.p > 3 ? "#c98a3a" : "#8fbf45";
        g.beginPath();
        g.ellipse(0, 0, 5, 2.4, 0, 0, 6.3);
        g.fill();
        g.restore();
      }
      break;
    }
    case "smoke": {
      g.globalCompositeOperation = "source-over";
      for (let i = 0; i < 7; i++) {
        const u = (f.a * 0.35 + i / 7) % 1,
          x = f.x + Math.sin(u * 5 + i) * 10 + u * 14,
          y = f.y - u * 80,
          r = 5 + u * 16;
        g.globalAlpha = (1 - u) * 0.5;
        g.fillStyle = "#d8d6d2";
        g.beginPath();
        g.arc(x, y, r, 0, 6.3);
        g.fill();
      }
      break;
    }
    case "campfire": {
      g.save();
      if (f.c != null) {
        const P = ctr(f.c, f.r);
        f.x = P.x;
        f.y = P.y + 8;
      }
      g.translate(f.x, f.y);
      if (f.sc) g.scale(f.sc, f.sc); // tamaño de la fogata (el campamento la usa más chica)
      g.globalAlpha = 1;
      g.fillStyle = "#2b1d12";
      for (const a of [-0.5, 0.5, 0]) {
        g.save();
        g.rotate(a);
        g.fillRect(-34, -6, 68, 10);
        g.restore();
      }
      const ph = f.a * 9;
      for (const [dx, w, h] of [
        [-14, 30, 70],
        [14, 28, 62],
        [0, 40, 100],
        [-4, 22, 126],
      ])
        flame(g, dx, 0, w, h * (0.9 + 0.1 * Math.sin(ph * 1.3 + dx)), ph + dx, 1);
      g.restore();
      break;
    }
    case "sp": {
      const S = SPRS[f.k];
      if (!S || !S.im.complete) break;
      const n = S.n,
        i = f.once ? Math.min(n - 1, Math.floor(k * n)) : Math.floor(f.a * (f.fps || 14)) % n;
      g.imageSmoothingEnabled = false;
      g.globalAlpha = f.once ? 1 - Math.max(0, (k - 0.8) / 0.2) : 1;
      g.save();
      g.translate(f.x, f.y);
      if (f.rot) g.rotate(f.rot);
      g.drawImage(
        S.im,
        i * S.w,
        0,
        S.w,
        S.h,
        (-S.w * f.s) / 2,
        f.mid ? (-S.h * f.s) / 2 : -S.h * f.s,
        S.w * f.s,
        S.h * f.s,
      );
      g.restore();
      break;
    }
    case "bsp": {
      const S = SPRS[f.k];
      if (!S || !S.im.complete) break;
      g.imageSmoothingEnabled = true;
      g.globalAlpha = (1 - k * k) * (f.al || 1);
      const dx = f.x2 - f.x1,
        dy = f.y2 - f.y1,
        L = Math.hypot(dx, dy);
      g.save();
      g.translate(f.x1, f.y1);
      g.rotate(Math.atan2(dy, dx) - 1.5708);
      const w = S.w * (L / S.h) * (f.wm || 0.9);
      g.drawImage(S.im, 0, 0, S.w, S.h, -w / 2, 0, w, L);
      g.restore();
      break;
    }
    case "fb": {
      g.save();
      g.translate(f.x, f.y);
      g.rotate(f.ang - 1.5708);
      const ph = f.a * 18;
      for (let i = 0; i < 5; i++)
        flame(
          g,
          (i - 2) * f.r * 0.5,
          f.r * 0.3 + (i % 2) * 8,
          f.r * 0.8,
          f.r * (2.2 - Math.abs(i - 2) * 0.35),
          ph + i * 1.3,
          0.95,
        );
      g.rotate(-(f.ang - 1.5708));
      g.fillStyle = "#b3221a";
      g.beginPath();
      g.arc(0, 0, f.r, 0, 6.3);
      g.fill();
      g.fillStyle = "#ff8a1f";
      g.beginPath();
      g.arc(0, 0, f.r * 0.82, 0, 6.3);
      g.fill();
      g.fillStyle = "#ffd83a";
      g.beginPath();
      g.arc(-f.r * 0.08, -f.r * 0.08, f.r * 0.55, 0, 6.3);
      g.fill();
      g.fillStyle = "#fffbe0";
      g.beginPath();
      g.arc(-f.r * 0.12, -f.r * 0.12, f.r * 0.25, 0, 6.3);
      g.fill();
      g.restore();
      break;
    }
    case "boom": {
      const e = 1 - Math.pow(1 - k, 2.4),
        al = 1 - Math.max(0, (k - 0.55) / 0.45);
      g.globalAlpha = al;
      g.save();
      g.translate(f.x, f.y);
      const stem = f.s * 0.9 * Math.min(1, k * 2.5);
      for (const [s, c] of [
        [1, "#b3221a"],
        [0.7, "#ff9a22"],
        [0.4, "#ffe14a"],
      ]) {
        g.fillStyle = c;
        g.fillRect(-f.s * 0.07 * s, -stem, f.s * 0.14 * s, stem);
      }
      const cy = -stem - f.s * 0.12 * e;
      for (const [dx, dy, r] of [
        [0, 0, 0.34],
        [-0.28, 0.1, 0.26],
        [0.28, 0.1, 0.26],
        [-0.15, -0.18, 0.24],
        [0.16, -0.18, 0.24],
        [0, 0.16, 0.28],
      ])
        for (const [s, c] of [
          [1.12, "#b3221a"],
          [1, "#ef5a1c"],
          [0.72, "#ffb02a"],
          [0.4, "#ffe96a"],
        ]) {
          g.fillStyle = c;
          g.beginPath();
          g.arc(dx * f.s * e, cy + dy * f.s * e * 0.9, r * f.s * e * s, 0, 6.3);
          g.fill();
        }
      g.fillStyle = "#fff8d0";
      g.beginPath();
      g.arc(0, cy, f.s * 0.1 * e, 0, 6.3);
      g.fill();
      g.restore();
      break;
    }
    case "pyre": {
      const al = Math.sin(Math.PI * Math.min(1, k)) * 1.2;
      g.save();
      g.translate(f.x, f.y);
      for (let i = 0; i < f.n; i++) {
        const ox = (i - (f.n - 1) / 2) * f.w * 0.55,
          h = f.h * (1 - Math.abs(i - (f.n - 1) / 2) * 0.2) * (0.8 + 0.2 * Math.sin(f.a * 14 + i));
        flame(g, ox, 0, f.w, h * Math.min(1, k * 4), f.a * 10 + i * 2, Math.min(1, al));
      }
      g.restore();
      break;
    }
    case "shard": {
      g.save();
      g.translate(f.x, f.y);
      g.rotate(f.ang);
      g.globalAlpha = 1;
      const L = f.r * 2.6;
      g.fillStyle = "#3a7fc2";
      g.beginPath();
      g.moveTo(L, 0);
      g.lineTo(0, -f.r * 0.7);
      g.lineTo(-L * 0.5, 0);
      g.lineTo(0, f.r * 0.7);
      g.closePath();
      g.fill();
      g.fillStyle = "#bfeaff";
      g.beginPath();
      g.moveTo(L * 0.9, 0);
      g.lineTo(0, -f.r * 0.4);
      g.lineTo(-L * 0.2, 0);
      g.closePath();
      g.fill();
      g.fillStyle = "#fff";
      g.beginPath();
      g.moveTo(L * 0.6, 0);
      g.lineTo(L * 0.1, -f.r * 0.18);
      g.lineTo(L * 0.1, 0);
      g.closePath();
      g.fill();
      g.restore();
      break;
    }
    case "icex": {
      const e = Math.min(1, k * 4),
        al = 1 - Math.max(0, (k - 0.6) / 0.4);
      g.globalAlpha = al;
      g.save();
      g.translate(f.x, f.y);
      for (let i = 0; i < f.n; i++) {
        const a = -Math.PI + (i / (f.n - 1)) * Math.PI,
          l = f.s * (0.55 + (0.45 * ((i * 37) % 7)) / 7) * e,
          w = f.s * 0.07;
        const tx = Math.cos(a) * l * 0.55,
          ty = -Math.abs(Math.sin(a)) * l * 1.1 - l * 0.2,
          px = -Math.sin(a) * w,
          py = Math.cos(a) * w * 0.5;
        g.fillStyle = "#2f78bf";
        g.beginPath();
        g.moveTo(px, py);
        g.lineTo(tx, ty);
        g.lineTo(-px, -py);
        g.closePath();
        g.fill();
        g.fillStyle = "#cdefff";
        g.beginPath();
        g.moveTo(px * 0.5, py * 0.5);
        g.lineTo(tx * 0.97, ty * 0.97);
        g.lineTo(0, 0);
        g.closePath();
        g.fill();
      }
      g.restore();
      break;
    }
    case "bolt": {
      const al = 1 - k * k,
        pts = jag(f.x1, f.y1, f.x2, f.y2, f.n || 10, f.j || 46);
      g.lineJoin = "round";
      g.lineCap = "round";
      for (const [w, c, a] of [
        [26, "80,140,255", 0.35],
        [11, "120,200,255", 0.7],
        [4, "255,255,255", 1],
      ]) {
        g.globalAlpha = al * a;
        g.strokeStyle = "rgb(" + c + ")";
        g.lineWidth = w * (1 - k * 0.5);
        g.beginPath();
        pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
        g.stroke();
      }
      if (!f.nb) {
        g.globalAlpha = al * 0.8;
        g.strokeStyle = "#bfe6ff";
        g.lineWidth = 2;
        for (let i = 2; i < pts.length - 1; i += 3) {
          const p = pts[i],
            q = jag(
              p[0],
              p[1],
              p[0] + (Math.random() - 0.5) * 130,
              p[1] + Math.random() * 60,
              3,
              20,
            );
          g.beginPath();
          q.forEach((z, j) => (j ? g.lineTo(z[0], z[1]) : g.moveTo(z[0], z[1])));
          g.stroke();
        }
      }
      break;
    }
  }
}
/* ===== Hablar en batalla · reclutar · elementos (Ilvana) ===== */
/** Estado de la maga elemental (reclutada o no). */
let MAGA = 0;
WP.h7 = [
  { n: "Tomo de Fuego", a: -1, m: 0, r: 0, e: "fuego", mu: 10, us: 10 },
  { n: "Tomo de Hielo", a: 0, m: 0, r: 0, e: "hielo", mu: 10, us: 10 },
  { n: "Tomo de Rayo", a: -1, m: 0, r: 0, e: "rayo", mu: 10, us: 10 },
];
LINES.h7 = [
  ["Tomo de Fuego", "Tomo de Fuego ardiente", "Tomo de Fuego infernal", "Grimorio de Fuego eterno"],
  ["Tomo de Hielo", "Tomo de Hielo glacial", "Tomo de Hielo ártico", "Grimorio de Hielo eterno"],
  ["Tomo de Rayo", "Tomo de Rayo cargado", "Tomo de Rayo tormentoso", "Grimorio de Rayo eterno"],
];
CAT.h7 = ["magia", "magia", "magia"];
SKN.h7 = "Elemental Burst";
HM.h7 = ["elfo", "maga"];
SPDB.h7 = 5;
SKLB.h7 = 6;
/** Colores por elemento. */
const ELC = {
  fuego: ["#ff8a3a", "255,138,58"],
  hielo: ["#8fd8ff", "143,216,255"],
  rayo: ["#ffe66b", "255,230,107"],
};
const elemOf = (w) =>
  w
    ? w.e ||
      (/fuego/i.test(w.n)
        ? "fuego"
        : /hielo/i.test(w.n)
          ? "hielo"
          : /rayo/i.test(w.n)
            ? "rayo"
            : null)
    : null;
const unitElem = (a) =>
  a.cur || (a.wp ? elemOf(wb(a)) : a.elems ? a.elems[ri(0, a.elems.length - 1)] : null);
/** Efectos de un elemento. */
async function elemFx(a, b, r0) {
  const el = unitElem(a);
  a.cur = null;
  if (!el || r0.miss || !b.alive || b.team === a.team) return;
  const Pb = ctr(b.c, b.r),
    [col, rgb] = ELC[el];
  if (el === "fuego") {
    b.burn = 2;
    b.burnBy = a;
    float(Pb.x, Pb.y - 130, "¡Quemado!", col);
    ring(Pb.x, Pb.y + 6, 80, rgb, 5, 0.5);
    burst(Pb.x, Pb.y - 50, col, 14, 160);
    $("log").textContent += " " + b.name + " queda quemado: 2 turnos (3 de daño por turno).";
    await sleep(220);
  } else if (el === "hielo") {
    b.slow = 3;
    float(Pb.x, Pb.y - 130, "¡Congelado!", col);
    ring(Pb.x, Pb.y + 6, 80, rgb, 5, 0.5);
    burst(Pb.x, Pb.y - 50, col, 14, 120);
    $("log").textContent += " " + b.name + " queda congelado (MOV −2 y VEL −2).";
    await sleep(220);
  } else {
    if (Math.random() < 0.35) await applyStatus(b, "par", 2, a);
    const cand = U.filter(
      (t) => t.alive && t !== b && t.team === b.team && !t.pile && dist(t, b) <= 2,
    ).sort((x, y) => dist(x, b) - dist(y, b));
    if (cand.length) {
      const t = cand[0],
        Pt = ctr(t.c, t.r),
        d = Math.max(1, Math.round(r0.dmg * 0.6));
      bolt(Pb.x, Pb.y - 60, Pt.x, Pt.y - 60, 0.5);
      burst(Pt.x, Pt.y - 50, col, 14, 200);
      $("log").textContent += " El rayo salta a " + t.name + " (" + d + ").";
      await sleep(160);
      await hit(t, d, false, Pb, Pt, {});
    } else burst(Pb.x, Pb.y - 50, col, 12, 160);
  }
}
/** Avanza los estados al final de turno. */
async function statusTick(team) {
  for (const u of U.filter((x) => x.alive && !!x.team === !!team && !x.pile)) {
    if (u.burn > 0) {
      const P = ctr(u.c, u.r);
      LASTA = u.burnBy || LASTA;
      float(P.x, P.y - 110, "🔥 3", "#ff8a3a");
      u.burn--;
      await hit(u, 3, false, { x: P.x + 30, y: P.y }, P, {});
      if (!u.alive) continue;
    }
    for (const [k, d] of [
      ["psn", 2],
      ["bld", 2],
    ]) {
      if (u[k] > 0) {
        const P = ctr(u.c, u.r);
        LASTA = u[k + "By"] || LASTA;
        float(P.x, P.y - 110, ST[k][0] + " " + d, ST[k][2]);
        u[k]--;
        await hit(u, d, false, { x: P.x + 30, y: P.y }, P, {});
        if (!u.alive) break;
      }
    }
    if (!u.alive) continue;
    for (const k of ["weak", "brk", "par", "fear", "blind", "curse"]) if (u[k] > 0) u[k]--;
    if (u.slow > 0) u.slow--;
    if (!u.burn) u.burnBy = null;
  }
}
/* ---- hablar ---- */
const talkT = (u) => U.filter((t) => t.alive && t.team && t.talk && dist(u, t) <= 1);
const talkAny = () => U.some((t) => t.alive && t.team && t.talk);
function talkItem(u) {
  if (u.team || !talkAny()) return [];
  const l = talkT(u);
  return [
    [
      "Hablar",
      l.length > 0,
      () => startTalk(u, l[0]),
      l.length ? (l[0].talk === "huevo" ? "comerciar" : "convencerla") : "acércate (adyacente)",
    ],
  ];
}
/** Empieza una conversación en el tablero. */
function startTalk(h, t) {
  hideMenu();
  busy = true;
  talkScene(h, t);
}
const MAGA_HI = {
  Kara: "Soy Kara. Pelear contigo sería una pena: prefiero ofrecerte algo mejor.",
  Sera: "Soy Sera. No vengo a herirte: vi cómo te dolía cada hechizo.",
  Zuri: "Soy Zuri. Vi tu fuego y tu hielo desde lejos. Nunca vi magia tan fina.",
  Isolde: "Soy Isolde. Te doy mi palabra de que no te haré daño si me escuchas.",
  Brunna: "Soy Brunna. Mi escudo aguanta tu fuego, pero prefiero no probarlo.",
  Vesper: "Soy Vesper. Huelo magia antigua en ti. Interesante.",
  Roxy: "¡Soy Roxy! ¡Tu magia es increíble! ¿Vienes con nosotras?",
};
/** Guion de la maga. */
function magaScript(h, t, st, set) {
  const n = h.name,
    L = [];
  if (!st.tries)
    L.push(
      [0, MAGA_HI[n] || "Soy " + n + ". No venimos a pelear contigo.", "step"],
      [
        1,
        "Una elfa, una humana, y algo con olor a pacto en la bolsa. Han cruzado media mina hasta aquí. ¿Qué quieren de mí?",
        "lean",
      ],
      [
        0,
        "Tu magia. Vimos cómo manejas el fuego, el hielo y el rayo. Sería un desperdicio verla usada en nuestra contra.",
        "bob",
      ],
      [
        1,
        'Estoy cansada de que me usen. Cada ejército, cada señor: "tu magia, tu magia". Nadie me pregunta qué quiero yo.',
        "droop",
        "…",
      ],
    );
  else
    L.push(
      [0, "Soy " + n + ". Estuve pensando en lo que dijiste.", "step"],
      [
        1,
        st.pts ? "Te escucho. Pero todavía no me convences del todo." : "Habla, entonces.",
        "lean",
      ],
    );
  L.push({
    q: "¿Qué le dices a la maga?",
    ch: [
      "«No te pedimos que obedezcas. Te ofrecemos un pacto entre iguales.»",
      "«Si quieres demostrar que eres fuerte, pelea. Te venceremos y listo.»",
      "«En nuestro campamento hay tomos y secretos que no has visto. Podrías aprender mucho.»",
    ],
    cb: (k) => {
      st.tries++;
      if (k === 1) {
        set("fail");
        return [[1, "¿Vencerme? Qué predecible. Entonces hablemos con fuego.", "shake", "!"]];
      }
      st.pts +=
        (k === 0 ? 2 : ["h1", "h2", "h5"].includes(h.img) ? 2 : 1) +
        (isThief(h) ? 1 : 0) +
        (isBard(h) ? 2 : 0);
      if (st.pts >= 2) {
        set("ok");
        return k === 0
          ? [
              [1, "...¿Iguales? Eso no lo oigo a menudo.", "lean"],
              [0, "Nadie decide por ti. Tú eliges cuándo y cómo usar tu magia.", "step"],
              [
                1,
                "Entonces cuenten conmigo. Me llamo Ilvana. Y no se acostumbren a que sea tan amable.",
                "hop",
                "♪",
              ],
            ]
          : [
              [1, "Tomos, secretos... eso sí me interesa. Está bien, iré con ustedes.", "hop"],
              [0, "Bienvenida.", "step"],
              [1, "Ilvana. Me llamo Ilvana.", "lean", "♪"],
            ];
      }
      set("again");
      return [[1, "Aprender... eso me interesa. Pero no es suficiente. Dime algo más.", "lean"]];
    },
  });
  return L;
}
function talkScene(h, t) {
  if (t.talk === "huevo") {
    huevoTalk(h, t);
    return;
  }
  const st = t.talkSt || (t.talkSt = { pts: 0, tries: 0 });
  let res = null;
  const lines = (t.talk === "dom" ? domScript : magaScript)(h, t, st, (r) => {
    res = r;
  });
  vnPlay("mapa", h, t, lines, () => talkDone(h, t, res), { title: "Conversación" });
}
async function talkDone(h, t, res) {
  busy = false;
  if (res === "ok") {
    await (t.talk === "dom" ? recruitDom : recruitMaga)(t);
    finish(h);
  } else if (res === "fail") {
    t.talk = null;
    t.atk += 2;
    $("log").textContent =
      t.name +
      " se enfurece y ya no quiere escucharte (ATQ +2). Podrás volver a intentarlo si reaparece.";
    finish(h);
  } else if (res === "again") {
    $("log").textContent =
      t.name +
      " duda. Prueba otra vez con otro argumento (puedes hablarle otra vez, usando otra acción).";
    finish(h);
  } else showMain(h);
}
/** Recluta a la maga. */
async function recruitMaga(t) {
  const P = ctr(t.c, t.r),
    hs = U.filter((u) => !u.team && !u.perm),
    avg = Math.max(1, Math.round(hs.reduce((s, u) => s + (u.lv || 1), 0) / Math.max(1, hs.length)));
  t.name = "Ilvana";
  uniqueName(t);
  Object.assign(t, {
    team: 0,
    talk: null,
    anim: null,
    kind: null,
    elems: null,
    boss: false,
    race: "elfo",
    role: "maga",
    fem: true,
    wp: WP.h7.map((x) => Object.assign({}, x)),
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
  t.atk = 9;
  t.def = 1;
  t.mov = 3;
  t.rng = 2;
  for (let i = 1; i < avg; i++) lvUp(t);
  t.hp = Math.max(1, Math.ceil(t.mhp * 0.7));
  t.hc = homeCell();
  MAGA = 1;
  float(P.x, P.y - IM[t.img].height * S - 20, "¡Ilvana se une!", "#9dffb8");
  ring(P.x, P.y + 8, 120, "157,255,184", 6, 0.7);
  for (let i = 0; i < 24; i++)
    burst(P.x, P.y - 60, ["#ff8a3a", "#8fd8ff", "#ffe66b"][i % 3], 1, 200);
  $("log").textContent =
    "Ilvana se une al grupo (Nv " +
    t.lv +
    "). Sus tomos: Fuego quema, Hielo ralentiza y Rayo salta al enemigo más cercano.";
  await sleep(900);
}
function freeCellE(c0) {
  const L = [];
  for (let c = c0; c < N; c++)
    for (let r = 0; r < N; r++)
      if (!U.some((u) => u.alive && u.c === c && u.r === r) && !propBlocked(c, r) && !propAt(c, r))
        L.push([c, r]);
  return L.length ? L[ri(0, L.length - 1)] : null;
}
/** Crea a la maga. */
function spawnMaga() {
  if (MAGA || ROUND < 3 || ROUND % 5 === 0) return null;
  if (ROUND > 3 && Math.random() > 0.6) return null;
  const p = freeCellE(6);
  if (!p) return null;
  const f = 1 + 0.06 * (ROUND - 1);
  const m = mk("Maga elfa", "h7", 1, Math.round(34 * f), Math.round(10 * f), 2, 3, 1, p);
  m.kind = "magia";
  m.anim = "h7";
  m.elems = ["fuego", "hielo", "rayo"];
  m.talk = "maga";
  m.race = "elfo";
  m.fem = true;
  m.noPris = true;
  U.push(m);
  return m;
}

/** Rayo (efecto). */
const bolt = (x1, y1, x2, y2, l, al) =>
  fx.push({
    t: "bsp",
    k: "bolt" + ri(1, 2),
    x1,
    y1,
    x2,
    y2,
    l: l || 0.6,
    a: 0,
    al: al || 1,
    wm: 1.1,
  });
const AN_h7 = async (a, b, A, B, imp) => {
  const el = unitElem(a) || "fuego";
  a.cur = el;
  const top = { x: A.x, y: A.y - IM[a.img].height * S * 0.7 },
    rgb = ELC[el][1],
    tx = B.x,
    ty = B.y - 60,
    ang = Math.atan2(ty - top.y, tx - top.x);
  limb(a, [
    [0, {}],
    [300, PS.cast],
    [760, PS.cast],
    [1000, { uF: 1.1, fF: -0.3, torso: 0.15 }],
    [1400, {}],
  ]);
  await pose(a, { lift: 12, rot: -0.06, scy: 1.04 }, 300);
  fx.push({ t: "rune", x: A.x, y: A.y + 8, r: 58, c: rgb, l: 0.8, a: 0 });
  const o = { t: "orb", x: top.x, y: top.y, r: 8, c: rgb, l: 9, a: 0 };
  fx.push(o);
  await tween(330, (p) => {
    o.r = 8 + 28 * p;
    if (p > 0.3) burst(top.x, top.y, ELC[el][0], 1, 60);
  });
  o.a = o.l;
  if (el === "fuego" || el === "hielo") {
    const f = el === "fuego",
      pr = {
        t: "sp",
        k: f ? "fproj" : "iproj",
        x: top.x,
        y: top.y,
        s: f ? 3.2 : 2.8,
        mid: 1,
        rot: ang + Math.PI, // v106: la bola de fuego golpea con la base, no con la punta
        fps: 16,
        l: 9,
        a: 0,
      };
    fx.push(pr);
    await tween(320, (q) => {
      const e = q * q;
      pr.x = top.x + (tx - top.x) * e;
      pr.y = top.y + (ty - top.y) * e;
      if (Math.random() < 0.7)
        fx.push({
          t: "p",
          x: pr.x,
          y: pr.y,
          vx: rnd(-30, 30),
          vy: rnd(-30, 20),
          l: 0.4,
          a: 0,
          col: f ? ["#ffd83a", "#ff8a1f"][ri(0, 1)] : "#eaf8ff",
          sz: 3,
        });
    });
    pr.a = pr.l;
    fx.push(
      {
        t: "sp",
        k: f ? "fimp" : "iimp",
        x: tx,
        y: ty + 30,
        s: 3.4,
        mid: 1,
        once: 1,
        l: 0.55,
        a: 0,
      },
      {
        t: "sp",
        k: f ? "fpil" : "ipil",
        x: tx,
        y: B.y + 10,
        s: f ? 1.9 : 2.1,
        once: 1,
        l: 0.8,
        a: 0,
      },
    );
    ring(tx, B.y + 8, 90, rgb, 5, 0.6);
    await imp({ col: ELC[el][0] });
  } else {
    bolt(tx + rnd(-30, 30), ty - 560, tx, B.y + 4, 0.8);
    await sleep(110);
    bolt(tx + rnd(-20, 20), ty - 560, tx, B.y + 4, 0.6, 0.8);
    ring(tx, B.y + 6, 100, "143,200,255", 6, 0.5);
    burst(tx, B.y - 30, "#bfe6ff", 18, 220);
    await sleep(90);
    await imp({ col: "#bfe6ff" });
  }
  await pose(a, HOME, 360, elo);
};

/* modo de contenido (SFW/NSFW) */
function pzMode() {
  try {
    if (localStorage.getItem("pacto_age") === "minor") return "sfw";
    return localStorage.getItem("pacto_mode") === "nsfw" ? "nsfw" : "sfw";
  } catch (e) {
    return "sfw";
  }
}
(function () {
  const b = document.createElement("button");
  b.id = "cfgBtn";
  b.type = "button";
  b.textContent = "⚙";
  b.title = "Contenido (modo SFW / NSFW)";
  b.style.cssText =
    "position:fixed;top:4px;left:85%;transform:translateX(-50%);z-index:99980;width:26px;height:26px;padding:0!important;font-size:14px;line-height:18px;text-align:center;opacity:.85";
  b.onclick = () => {
    try {
      parent.postMessage({ type: "PACTO_CONTENT" }, "*");
    } catch (e) {}
  };
  document.body.append(b);
})();

/* ===== Poses de Abigail y Siri para las charlas ===== */
