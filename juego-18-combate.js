/* ============================================================================
 * juego-18-combate.js  ·  Combate
 * ----------------------------------------------------------------------------
 * Tablero, rangos, efectos de combate, golpes, muerte, animaciones de ataque y IA enemiga.
 *
 * Forma parte del juego (juego.html). Los archivos juego-NN-*.js se cargan EN
 * ORDEN y comparten el mismo ámbito global: lo declarado en uno se puede usar
 * en los siguientes (y las funciones, en cualquiera una vez cargado todo).
 *
 * Declaraciones de este archivo:
 *   mkKnight, layout, propAt, propBlocked, coverBonus, triggerProp, at, reach, pathTo, targetsOf, burst, float, ring, cres, flash, ghost, showBanner, impactFx, reel, die, hit, reform, AN, healAnim, lineExtra, strike, moveU, checkEnd, nextStage, makeBoss, finish, endTurn, enemyAct
 * ============================================================================ */
/** Crea el Caballero murciélago (enemigo). */
const mkKnight = (p) => {
  const e = mk("Caballero murciélago", "kn", 1, 34, 9, 4, 3, 3, p);
  e.kind = "larga";
  e.anim = "kn";
  return e;
};
/** Coloca las unidades en el tablero según rangos de celdas. */
function layout(ranges) {
  const hs = U.filter((u) => !u.team),
    hero = new Set(hs.map((u) => u.c + "," + u.r));
  for (let tr = 0; tr < 300; tr++) {
    const used = new Set(hero);
    const take = (c0, c1) => {
      for (let k = 0; k < 60; k++) {
        const p = [ri(c0, c1), ri(0, N - 1)],
          s = p.join(",");
        if (!used.has(s)) {
          used.add(s);
          return p;
        }
      }
      return null;
    };
    const en = ranges.map((r) => take(r[0], r[1])),
      pp = PROPS.map(() => take(2, 9));
    if (en.includes(null) || pp.includes(null)) continue;
    const bl = new Set();
    PROPS.forEach((p, i) => {
      if (p.blocked) bl.add(pp[i].join(","));
    });
    const seen = new Set(hero),
      q = hs.map((u) => [u.c, u.r]);
    while (q.length) {
      const [c, r] = q.shift();
      for (const [dc, dr] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const nc = c + dc,
          nr = r + dr,
          s = nc + "," + nr;
        if (nc < 0 || nr < 0 || nc >= N || nr >= N || seen.has(s) || bl.has(s)) continue;
        seen.add(s);
        q.push([nc, nr]);
      }
    }
    if (![...en, ...pp.filter((_, i) => !PROPS[i].blocked)].every((x) => seen.has(x.join(","))))
      continue;
    PROPS.forEach((p, i) => {
      p.c = pp[i][0];
      p.r = pp[i][1];
      p.used = false;
    });
    floorDirty = true;
    return en;
  }
  return ranges.map((_, i) => EC[i] || [9, i]);
}
/** Prop en una celda. */
const propAt = (c, r) => PROPS.find((p) => p.c === c && p.r === r);
const propBlocked = (c, r) => PROPS.some((p) => p.c === c && p.r === r && p.blocked);
/** Bonus de cobertura. */
function coverBonus(u) {
  return PROPS.some((p) => p.blocked && p.cover && Math.abs(p.c - u.c) + Math.abs(p.r - u.r) === 1)
    ? 2
    : 0;
}
function triggerProp(u) {
  const p = propAt(u.c, u.r);
  if (!p || p.used) return;
  if (p.kind === "chest") {
    p.used = true;
    let total = 0;
    for (const a of U.filter((x) => x.alive && !x.team)) {
      const n = Math.min(8, a.mhp - a.hp);
      a.hp += n;
      total += n;
    }
    $("log").textContent = "Cofre abierto: el equipo recupera hasta 8 PV por personaje.";
    showBanner("¡Cofre encontrado!");
    if (!lootChest())
      showLootNotice(
        "Sin objeto esta vez",
        "El equipo",
        "El equipo recupera hasta 8 PV por personaje",
      );
    if (isThief(u)) {
      dropTo(false, false, null, false, u);
      if (u.promo === "picara") dropTo(false, false, null, false, u);
      GOLD += 10;
      goldSet();
      $("log").textContent += " ✦ " + u.name + " revuelve el cofre y se queda con más botín.";
    }
  }
  if (p.kind === "rune") {
    p.used = true;
    u.atk += 2;
    $("log").textContent = u.name + " activa la losa: +2 de ataque permanente.";
    showBanner("+2 ATAQUE");
  }
}

const at = (c, r) => U.find((u) => u.alive && u.c === c && u.r === r),
  dist = (a, b) => Math.abs(a.c - b.c) + Math.abs(a.r - b.r);
/** Celdas alcanzables por una unidad. */
function reach(u) {
  const m = new Map(),
    k = (c, r) => c + "," + r;
  m.set(k(u.c, u.r), { c: u.c, r: u.r, d: 0, p: null });
  const q = [[u.c, u.r]];
  while (q.length) {
    const [c, r] = q.shift(),
      d = m.get(k(c, r)).d;
    if (d >= emov(u)) continue;
    for (const [dc, dr] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const nc = c + dc,
        nr = r + dr;
      if (
        nc < 0 ||
        nr < 0 ||
        nc >= N ||
        nr >= N ||
        m.has(k(nc, nr)) ||
        at(nc, nr) ||
        propBlocked(nc, nr)
      )
        continue;
      m.set(k(nc, nr), { c: nc, r: nr, d: d + 1, p: k(c, r) });
      q.push([nc, nr]);
    }
  }
  return m;
}
/** Camino hasta una celda. */
function pathTo(m, c, r) {
  const p = [];
  let n = m.get(c + "," + r);
  while (n && n.p) {
    p.unshift([n.c, n.r]);
    n = m.get(n.p);
  }
  return p;
}
/** Objetivos posibles de una unidad. */
const targetsOf = (u) =>
  U.filter(
    (t) =>
      t.alive &&
      t !== u &&
      dist(u, t) <= u.rng &&
      (t.team !== u.team || (u.healer && t.hp < t.mhp)),
  );
// ---------- efectos
/** Efecto: ráfaga de partículas. */
function burst(x, y, col, n, sp = 140) {
  for (let i = 0; i < n; i++) {
    const a = rnd(0, 6.28),
      s = rnd(0.3, 1) * sp;
    fx.push({
      t: "p",
      x,
      y,
      vx: Math.cos(a) * s,
      vy: Math.sin(a) * s - 60,
      l: rnd(0.4, 0.9),
      a: 0,
      col,
      sz: rnd(2, 5),
    });
  }
}
/** Efecto: número flotante (daño/curación). */
const float = (x, y, txt, col) => fl.push({ x, y, t: 0, txt, col });
const ring = (x, y, r, c, w = 5, l = 0.5, inv = 0) =>
  fx.push({ t: "ring", x, y, r, c, w, l, a: 0, inv });
const cres = (x, y, rad, a0, a1, w, col, l = 0.38) =>
  fx.push({ t: "cr", x, y, rad, a0, a1, w, col, l, a: 0 });
const flash = (c, a) => {
  flashC = c;
  flashA = a;
};
function ghost(u, c) {
  const P = ctr(u.c, u.r);
  let im = IM[u.img],
    mg = 0;
  if (u.rig) {
    im = document.createElement("canvas");
    im.width = u.rc.width;
    im.height = u.rc.height;
    im.getContext("2d").drawImage(u.rc, 0, 0);
    mg = MG;
  }
  fx.push({
    t: "g",
    im,
    mg,
    x: P.x + u.ox,
    y: P.y + u.oy - u.lift,
    rot: u.rot,
    sx: u.scx,
    sy: u.scy,
    pv: u.pv,
    c,
    l: 0.4,
    a: 0,
  });
}
/** Muestra un cartel grande (ronda, jefe…). */
function showBanner(t) {
  banner = { t, a: 0 };
  tween(1300, (p) => {
    banner && (banner.a = p < 0.2 ? p / 0.2 : p > 0.8 ? (1 - p) / 0.2 : 1);
  }).then(() => (banner = null));
}
function impactFx(B, o, crit) {
  const c = o.col || "#fff";
  burst(B.x, B.y - 60, c, 16, 220);
  ring(B.x, B.y + 6, 70, "255,255,255", 4, 0.35);
  fx.push({
    t: "spd",
    x: B.x,
    y: B.y - 60,
    col: c,
    l: 0.3,
    a: 0,
    ans: Array.from({ length: 12 }, () => rnd(0, 6.28)),
  });
  shake = o.big || crit ? 12 : 6;
  zm = o.big || crit ? 0.045 : 0.02;
  if (crit) flash("255,240,180", 0.5);
}
// ---------- reacción y muerte
/** Reacción al recibir golpe. */
async function reel(t, A, B, big, pull) {
  limb(
    t,
    big
      ? [
          [0, PS.hit],
          [110, PS.hit],
          [450, {}],
        ]
      : [
          [0, PS.hitS],
          [300, {}],
        ],
  );
  const d = dv(A, B),
    k = (big ? 38 : 22) * (pull ? -1 : 1);
  t.tint = { c: "255,255,255", a: 1 };
  if (big) {
    const tt = t.tint;
    setTimeout(() => {
      tt.a = 0;
    }, 120);
    await play(t, "fall", { d, reach: k, inv: 1, rs: d.s * (pull ? -1 : 1), to: 3, ts: 0.5 });
    t.tint = null;
  } else {
    await tween(110, (p) => {
      const e = ease(p);
      t.ox = d.x * k * e;
      t.oy = d.y * k * e * 0.5;
      t.rot = d.s * (pull ? -1 : 1) * 0.17 * e;
      t.scx = 1 + 0.16 * e;
      t.scy = 1 - 0.14 * e;
      if (t.tint) t.tint.a = 1 - p * 0.9;
    });
    t.tint = null;
  }
  if (t.hp > 0) await pose(t, HOME, 380, elo);
}
/** Muerte de una unidad. */
async function die(t, A, B) {
  const P = ctr(t.c, t.r),
    x = P.x + t.ox,
    y = P.y + t.oy,
    im = IM[t.img],
    d = dv(A, B);
  if (t.team) {
    const cols = 4,
      rows = 6,
      fw = im.width / cols,
      fh = im.height / rows;
    for (let i = 0; i < cols; i++)
      for (let j = 0; j < rows; j++)
        fx.push({
          t: "f",
          im,
          sx: i * fw,
          sy: j * fh,
          sw: fw,
          sh: fh,
          x: x + (i + 0.5 - cols / 2) * fw * S,
          y: y + 16 - im.height * S + (j + 0.5) * fh * S,
          vx: d.x * rnd(120, 320) + rnd(-120, 120),
          vy: -rnd(60, 380),
          r: 0,
          vr: rnd(-7, 7),
          l: rnd(0.9, 1.4),
          a: 0,
        });
    t.alpha = 0;
    burst(x, y - 60, "#e8d8b8", 30, 260);
    ring(x, y + 6, 110, "230,215,180", 5, 0.5);
    await sleep(520);
    t.alive = false;
  } else {
    limb(t, [
      [0, PS.fall],
      [700, PS.fall],
    ]);
    await play(t, "fall", { d, reach: 55, inv: 1, rs: d.s, ts: 0.9 });
    await tween(600, (p) => {
      t.alpha = 1 - p;
    });
    burst(x, y - 30, "#bfe8ff", 26, 120);
    t.alive = false;
  }
}
/** Aplica un golpe: calcula daño, reacciones y efectos. */
async function hit(t, dmg, crit, A, B, o) {
  if (t.curse > 0 && dmg > 0) dmg += 1;
  const P = ctr(t.c, t.r);
  if (t.sh > 0 && dmg > 0 && !t.pile) {
    const ab0 = Math.min(t.sh, dmg);
    t.sh -= ab0;
    dmg -= ab0;
    float(P.x, P.y - IM[t.img].height * S - 6, "🛡" + ab0, "#9fd8ff");
    burst(P.x, P.y - 60, "#9fd8ff", 10);
    if (dmg <= 0) {
      await sleep(150);
      return;
    }
  }
  if (t.pile) {
    t.hp -= dmg;
    t.pileT = 0;
    float(P.x, P.y - 60, "" + dmg, "#fff");
    burst(P.x, P.y - 20, "#eadfc4", 16, 160);
    if (t.hp <= 0) {
      t.hp = 0;
      t.perm = true;
      ring(P.x, P.y + 8, 110, "230,215,180", 6, 0.5);
      float(P.x, P.y - 90, "¡Destruida!", "#ff8a7a");
      $("log").textContent = t.name + " fue destruido para siempre.";
      // La pila se desvanece (sigue dibujándose como pila mientras se apaga). Antes se apagaba
      // `pile` sin bajar la transparencia y el sprite del personaje quedaba parado en pantalla.
      await tween(500, (p) => {
        t.alpha = 1 - p;
      });
      t.alpha = 0;
      t.pile = false;
      t.alive = false;
      Object.assign(t, HOME, { tint: null, shx: 0 });
    } else await sleep(120);
    return;
  }
  t.hp -= dmg;
  float(
    P.x,
    P.y - IM[t.img].height * S - 6,
    crit ? "¡" + dmg + "!" : "" + dmg,
    crit ? "#ffd34d" : "#fff",
  );
  burst(P.x, P.y - 60, t.team ? "#e8d8b8" : "#d94a3a", crit ? 24 : 12);
  await reel(t, A, B, o.big || crit, o.pull);
  if (t.hp <= 0) {
    if (!t.team && t.race === "esqueleto") {
      t.hp = 3;
      t.pile = true;
      t.pileT = 0;
      t.done = true;
      t.tint = null;
      if (sel === t) {
        sel = null;
        inspectT = 0;
        mode = null;
        tg = [];
        reachM = null;
      }
      burst(P.x, P.y - 40, "#eadfc4", 30, 220);
      ring(P.x, P.y + 8, 110, "230,215,180", 6, 0.5);
      $("log").textContent =
        t.name +
        " queda reducido a una pila de huesos (3 PV). A los 5 turnos sin daño, o si lo curan más de 7, se reconstituye.";
      await sleep(300);
    } else {
      t.hp = 0;
      await die(t, A, B);
      if (t.team) {
        xpKill(t);
        lootFrom(t);
        try {
          raiseDead(LASTA, t);
        } catch (e) {}
        if (t.boss) {
          BPITY++;
          if (Math.random() < 0.3 || BPITY >= 3) {
            FORBID++;
            BPITY = 0;
            $("log").textContent += " ✦ El jefe soltó un papiro prohibido.";
            float(P.x, P.y - 120, "📜 Papiro prohibido", "#d6b3ff");
          }
        }
      }
    }
  }
}
function reform(u) {
  u.pile = false;
  u.pileT = 0;
  u.hp = Math.max(1, Math.ceil(u.mhp / 2));
  u.done = false;
  const P = ctr(u.c, u.r);
  burst(P.x, P.y - 40, "#eadfc4", 24, 200);
  ring(P.x, P.y + 8, 100, "230,215,180", 6, 0.5);
  float(P.x, P.y - 110, "¡Se reconstituye!", "#eadfc4");
  $("log").textContent = u.name + " se reconstituye con " + u.hp + " PV.";
}
// ---------- animaciones de ataque
/** Tabla de animaciones de ataque por tipo (sk, h6, dom, kn…). */
const AN = {},
  LEN = (A, B) => Math.hypot(B.x - A.x, B.y - A.y);
AN.h0 = async (a, b, A, B, imp) => {
  const d = dv(A, B),
    s = d.s;
  let p;
  ring(A.x, A.y + 8, 100, "255,140,40", 5, 0.5, 1);
  for (let i = 0; i < 16; i++)
    fx.push({
      t: "m",
      x1: A.x + rnd(-70, 70),
      y1: A.y - rnd(0, 160),
      x2: A.x,
      y2: A.y - 70,
      l: 0.5,
      a: -i * 0.02,
      ph: i,
      col: "#ff9a3c",
    });
  a.tint = { c: "255,140,40", a: 0.4 };
  limb(a, [
    [0, PS.crouch],
    [120, PS.tuck],
    [560, PS.high],
    [800, PS.slam],
    [1000, PS.slam],
    [1290, {}],
  ]);
  await play(a, "special", {
    d,
    reach: LEN(A, B) * 0.8,
    ts: 0.6,
    ls: 0.9,
    on: {
      3: () => {
        ghost(a, "255,150,50");
      },
      9: () => {
        ghost(a, "255,150,50");
      },
      14: () => {
        ghost(a, "255,150,50");
      },
      19: () => {
        ghost(a, "255,150,50");
      },
      27: () => {
        a.tint = null;
        cres(B.x - 18 * s, B.y - 130, 115, mir(-2.4, s), mir(0.1, s), 22, "#ffd9a0", 0.45);
        fx.push({
          t: "crk",
          x: B.x,
          y: B.y + 8,
          l: 1.2,
          a: 0,
          ls: Array.from({ length: 9 }, (_, i) => [i * 0.7 + rnd(-0.2, 0.2), rnd(50, 110)]),
        });
        ring(B.x, B.y + 8, 140, "255,170,80", 8, 0.6);
        burst(B.x, B.y + 4, "#8a7f74", 20, 160);
        p = imp({ big: true, col: "#ffb060", stop: 90 });
      },
    },
  });
  a.tint = null;
  await p;
};
AN.dom = async (a, b, A, B, imp) => {
  const d = dv(A, B),
    be = bcur(a),
    L = be ? be.line : "lobo",
    col = { lobo: "#cfd8ff", minotauro: "#ff9a6a", slime: "#9fd8ff" }[L] || "#ffd9a0",
    rgb =
      { lobo: "200,215,255", minotauro: "255,150,100", slime: "150,215,255" }[L] || "255,220,160",
    dist = LEN(A, B),
    px = -d.y,
    py = d.x;
  const bim = IM["m_" + BEAST[L].img],
    bw = bim ? bim.width * S * [0.85, 1, 1.12][be.stage - 1] : 90,
    fc = a.face || 1,
    c0 = A.x - fc * bw * 0.4,
    tx = B.x - d.x * 34 + px * 30 - c0,
    ty = B.y - d.y * 18 + py * 18 - A.y;
  let p;
  a.tint = { c: rgb, a: 0.25 };
  ring(A.x, A.y + 8, 90, rgb, 5, 0.5);
  await Promise.all([
    pose(a, { ox: -d.x * 12, oy: -d.y * 6, scy: 0.96, scx: 1.03 }, 280),
    tween(280, (q) => {
      const e = ease(q);
      a.bx = -d.x * 22 * e;
      a.by = -d.y * 8 * e + 6 * e;
    }),
  ]);
  fx.push({ t: "cx", x: A.x, y: A.y - 60, s: 100, c: rgb, l: 0.3, a: 0 });
  await Promise.all([
    pose(
      a,
      { ox: d.x * dist * 0.52, oy: d.y * dist * 0.52, scy: 1.02, scx: 0.98, lift: 10 },
      170,
      (t) => t * t,
    ),
    tween(170, (q) => {
      const e = q * q;
      a.bx = -d.x * 22 * (1 - e) + tx * e;
      a.by = -d.y * 8 * (1 - e) + ty * e - Math.sin(q * 3.14) * 34;
      if (Math.random() < 0.7)
        fx.push({
          t: "p",
          x: c0 + a.bx,
          y: A.y + a.by - 30,
          vx: 0,
          vy: 10,
          l: 0.28,
          a: 0,
          col: col,
          sz: 3,
        });
    }),
  ]);
  ghost(a, rgb);
  const E1 = { x: B.x + px * 14, y: B.y - 52 },
    E2 = { x: B.x - px * 16, y: B.y - 76 };
  burst(E1.x, E1.y, col, 14, 200);
  burst(E2.x, E2.y, "#ffffff", 10, 160);
  ring(B.x, B.y + 8, 120, rgb, 7, 0.5);
  fx.push({
    t: "spd",
    x: E1.x,
    y: E1.y,
    col: col,
    l: 0.3,
    a: 0,
    ans: Array.from({ length: 10 }, () => rnd(0, 6.28)),
  });
  p = imp({ big: true, col: col, stop: 90 });
  a.tint = null;
  await sleep(110);
  await Promise.all([
    pose(a, HOME, 300, elo),
    tween(300, (q) => {
      const e = 1 - elo(q);
      a.bx = tx * e;
      a.by = ty * e;
    }),
  ]);
  a.bx = a.by = 0;
  await p;
};
AN.h1 = async (a, b, A, B, imp) => {
  limb(a, [
    [0, {}],
    [300, PS.cast],
    [700, PS.cast],
    [960, { uF: 1.1, fF: -0.3, torso: 0.15 }],
    [1320, {}],
  ]);
  const top = { x: A.x, y: A.y - IM[a.img].height * S * 0.82 };
  await pose(a, { lift: 12, rot: -0.06, scy: 1.04 }, 300);
  const o = { t: "orb", x: top.x, y: top.y, r: 6, c: "255,230,120", l: 9, a: 0 };
  fx.push(o);
  await tween(380, (p) => {
    o.r = 6 + 34 * p;
    o.x = top.x;
    o.y = top.y;
    if (p > 0.3) burst(top.x, top.y, "#fff2a0", 1, 60);
  });
  await tween(280, (p) => {
    const e = p * p;
    o.x = top.x + (B.x - top.x) * e;
    o.y = top.y + (B.y - 60 - top.y) * e + Math.sin(p * 3.14) * -30;
    fx.push({
      t: "p",
      x: o.x,
      y: o.y,
      vx: rnd(-20, 20),
      vy: rnd(-20, 20),
      l: 0.35,
      a: 0,
      col: "#ffe89a",
      sz: 4,
    });
  });
  o.a = o.l;
  fx.push({ t: "cx", x: B.x, y: B.y - 70, s: 150, c: "255,230,120", l: 0.5, a: 0 });
  await imp({ col: "#fff2a0" });
  await pose(a, HOME, 360, elo);
};
AN.h2 = async (a, b, A, B, imp) => {
  const d = dv(A, B),
    hy = A.y - IM[a.img].height * S * 0.55;
  let p;
  a.tint = { c: "150,255,180", a: 0.25 };
  limb(a, [
    [0, {}],
    [260, PS.wind],
    [620, PS.wind],
    [760, PS.lungeP],
    [1000, {}],
  ]);
  await pose(a, { ox: -d.x * 12, oy: -d.y * 6, scy: 0.97 }, 260);
  fx.push({ t: "rune", x: A.x, y: A.y + 8, r: 60, c: "150,255,180", l: 0.7, a: 0 });
  await sleep(260);
  const x0 = A.x + d.x * 28,
    y0 = hy,
    tx = B.x,
    ty = B.y - 60,
    o = { t: "boo", x: x0, y: y0, rot: 0, l: 99, a: 0 };
  fx.push(o);
  await pose(a, { ox: d.x * 8, oy: d.y * 4, scy: 1 }, 90);
  await tween(270, (q) => {
    o.x = x0 + (tx - x0) * q;
    o.y = y0 + (ty - y0) * q;
    o.rot = q * 15;
    if (Math.random() < 0.6)
      fx.push({ t: "p", x: o.x, y: o.y, vx: 0, vy: 10, l: 0.28, a: 0, col: "#7dffe0", sz: 3 });
  });
  p = imp({ col: "#bfffe8", stop: 50 });
  await tween(300, (q) => {
    o.x = tx + (x0 - tx) * q;
    o.y = ty + (y0 - ty) * q;
    o.rot = 15 + q * 15;
    if (Math.random() < 0.5)
      fx.push({ t: "p", x: o.x, y: o.y, vx: 0, vy: 10, l: 0.25, a: 0, col: "#7dffe0", sz: 3 });
  });
  o.a = o.l + 1;
  a.tint = null;
  await pose(a, HOME, 260, elo);
  await p;
};
AN.kn = async (a, b, A, B, imp) => {
  const d = dv(A, B);
  let p;
  a.tint = { c: "255,120,110", a: 0.18 };
  await pose(a, { ox: -d.x * 10, oy: -d.y * 5, scy: 0.97 }, 240);
  const x0 = A.x + d.x * 26,
    y0 = A.y - IM[a.img].height * S * 0.55,
    tx = B.x,
    ty = B.y - 60,
    o = { t: "arw", x: x0, y: y0, ang: Math.atan2(ty - y0, tx - x0), l: 9, a: 0 };
  fx.push(o);
  await pose(a, { ox: d.x * 8, oy: d.y * 4 }, 80);
  await tween(250, (q) => {
    o.x = x0 + (tx - x0) * q;
    o.y = y0 + (ty - y0) * q;
  });
  o.a = o.l;
  p = imp({ col: "#ffb0a0", stop: 50 });
  a.tint = null;
  await pose(a, HOME, 280, elo);
  await p;
};
AN.h3 = async (a, b, A, B, imp) => {
  const d = dv(A, B),
    s = d.s;
  let p;
  fx.push({ t: "rune", x: A.x, y: A.y + 8, r: 85, c: "255,215,100", l: 1.1, a: 0 });
  a.tint = { c: "255,220,110", a: 0.4 };
  await pose(a, { lift: 28, rot: -0.08 * s, scy: 1.05, scx: 0.96 }, 380);
  fx.push({ t: "pil", x: B.x, y: B.y + 6, w: 90, h: 460, c: "255,225,120", l: 0.75, a: 0 });
  a.lift = 0;
  limb(a, [
    [0, PS.wind],
    [260, PS.lungeP],
    [560, PS.lungeP],
    [880, {}],
  ]);
  await play(a, "lunge", {
    d,
    reach: LEN(A, B) * 0.78,
    ts: 0.7,
    on: {
      2: () => ghost(a, "255,225,120"),
      5: () => {
        a.tint = null;
        fx.push({ t: "cx", x: B.x, y: B.y - 90, s: 230, c: "255,225,120", l: 0.6, a: 0 });
        cres(B.x, B.y - 80, 100, mir(-2.0, s), mir(0.4, s), 20, "#fff0b0", 0.4);
        ring(B.x, B.y + 8, 130, "255,225,120", 7, 0.6);
        p = imp({ big: true, col: "#ffe27a", stop: 90 });
      },
      6: () => ghost(a, "255,225,120"),
    },
  });
  a.tint = null;
  await p;
};
AN.h4 = async (a, b, A, B, imp) => {
  const d = dv(A, B);
  let p;
  limb(a, [
    [0, PS.crouch],
    [450, PS.crouch],
    [620, PS.lungeP],
    [1000, PS.lungeP],
    [1150, {}],
  ]);
  await play(a, "crouch", { d, ts: 0.3, sx: 1.04 });
  burst(A.x, A.y + 8, "#8a7f74", 10, 90);
  await play(a, "lunge", {
    d,
    reach: LEN(A, B) * 0.78,
    ts: 0.55,
    sx: 1.18,
    on: {
      4: () => ghost(a, "200,210,225"),
      5: () => {
        ring(B.x, B.y + 6, 150, "210,220,235", 9, 0.45);
        ring(B.x, B.y - 60, 90, "255,255,255", 5, 0.3);
        p = imp({ big: true, col: "#cfd6e2", stop: 110 });
      },
      6: () => ghost(a, "200,210,225"),
    },
  });
  await p;
};
AN.h5 = async (a, b, A, B, imp) => {
  const s = dv(A, B).s;
  let p;
  a.tint = { c: "160,170,190", a: 0.2 };
  limb(a, [
    [0, PS.crouch],
    [150, PS.tuck],
    [450, PS.high],
    [700, PS.slam],
    [990, {}],
  ]);
  await play(a, "flip", {
    d: dv(A, B),
    reach: 20,
    inv: 1,
    ts: 1.3,
    ls: 0.3,
    on: {
      3: () => {
        fx.push({
          t: "ch",
          x1: A.x + 12 * s,
          y1: A.y - IM[a.img].height * S * 0.45,
          x2: B.x,
          y2: B.y - 60,
          l: 0.8,
          a: -0.1,
        });
        for (const e of a.ex || []) {
          const E = ctr(e.c, e.r);
          fx.push({
            t: "ch",
            x1: A.x + 12 * s,
            y1: A.y - IM[a.img].height * S * 0.45,
            x2: E.x,
            y2: E.y - 60,
            l: 0.8,
            a: -0.1,
          });
        }
      },
      9: () => {
        burst(B.x, B.y - 60, "#c9d1dc", 14, 240);
        p = imp({ col: "#c9d1dc", pull: true, stop: 70 });
      },
    },
  });
  a.tint = null;
  await p;
};
AN.h7 = AN_h7;
AN.sk = async (a, b, A, B, imp) => {
  const d = dv(A, B),
    s = d.s,
    chop = Math.random() < 0.45;
  let p;
  await tween(260, (p) => {
    a.scy = 1 - 0.14 * Math.sin(p * 1.57);
    a.scx = 1 + 0.08 * p;
    a.rot = -0.12 * s * p;
    a.shx = Math.sin(p * 60) * 3 * p;
  });
  a.shx = 0;
  a.tint = { c: "150,255,180", a: 0.3 };
  if (chop) {
    const T = near(A, B, 0.8);
    await pose(a, { lift: 46, rot: -0.35 * s, scy: 1.08, scx: 0.94 }, 180);
    await tween(120, (p) => {
      const e = p * p;
      a.ox = T.ox * e;
      a.oy = T.oy * e;
      a.lift = 46 * (1 - e);
      a.rot = (-0.35 + 0.75 * e) * s;
      a.scy = 1.08 - 0.3 * e;
      a.scx = 0.94 + 0.2 * e;
      ghost(a, "150,255,180");
    });
    cres(B.x, B.y - 110, 95, mir(-2.2, s), mir(0.1, s), 16, "#c9ffd9", 0.35);
    ring(B.x, B.y + 8, 90, "150,255,180", 5, 0.4);
    a.tint = null;
    await imp({ col: "#b8ffcf" });
    await pose(a, HOME, 340, elo);
    return;
  }
  a.rot = 0;
  a.scx = a.scy = 1;
  await play(a, "lunge", {
    d,
    reach: LEN(A, B) * 0.8,
    ts: 0.65,
    on: {
      2: () => ghost(a, "150,255,180"),
      5: () => {
        cres(B.x, B.y - 70, 85, mir(-2.4, s), mir(0.2, s), 14, "#c9ffd9", 0.32);
        burst(B.x, B.y - 60, "#9dffc0", 8, 200);
        p = imp({ col: "#b8ffcf" });
      },
      6: () => ghost(a, "150,255,180"),
    },
  });
  a.tint = null;
  await p;
};
AN.h6 = async (a, b, A, B, imp) => {
  const d = dv(A, B),
    s = d.s,
    T = near(A, B, 0.8);
  let p;
  a.tint = { c: "255,150,120", a: 0.25 };
  await pose(a, { ox: -d.x * 12, oy: -d.y * 6, scy: 0.94, scx: 1.04, rot: 0.08 * s }, 170);
  for (let i = 0; i < 2; i++) {
    await tween(95, (q) => {
      const e = q * q;
      a.ox = T.ox * e * 0.85;
      a.oy = T.oy * e * 0.85;
      a.rot = (i ? 0.12 : -0.12) * s * e;
      ghost(a, "255,170,130");
    });
    fx.push({
      t: "cx",
      x: B.x + rnd(-18, 18),
      y: B.y - rnd(60, 110),
      s: 90,
      c: "255,225,150",
      l: 0.22,
      a: 0,
    });
    burst(B.x, B.y - 80, "#ffd9a0", 6, 170);
    await tween(85, (q) => {
      const e = 1 - q;
      a.ox = T.ox * e * 0.85 - d.x * 10 * q;
      a.oy = T.oy * e * 0.85 - d.y * 5 * q;
      a.rot = (i ? 0.12 : -0.12) * s * e;
    });
  }
  await pose(a, { lift: 26, rot: 0.22 * s, scy: 1.05, scx: 0.96 }, 130);
  await tween(110, (q) => {
    const e = q * q;
    a.ox = T.ox * e;
    a.oy = T.oy * e;
    a.lift = 26 * (1 - e * 0.6);
    a.rot = (0.22 - 0.75 * e) * s;
    ghost(a, "255,170,130");
  });
  fx.push({ t: "cx", x: B.x, y: B.y - 85, s: 200, c: "255,200,120", l: 0.5, a: 0 });
  cres(B.x, B.y - 80, 95, mir(-2.1, s), mir(0.3, s), 16, "#ffe0b0", 0.35);
  ring(B.x, B.y + 8, 110, "255,190,120", 6, 0.5);
  a.tint = null;
  p = imp({ big: true, col: "#ffd9a0", stop: 80 });
  await pose(a, HOME, 320, elo);
  await p;
};

async function healAnim(a, b, A, B, pact) {
  clearBad(b, false);
  const amt =
    b.curse > 0
      ? 0
      : Math.max(
          0,
          Math.min(
            b.mhp - b.hp,
            ri(8, 11) +
              (a.promo === "obispa" ? 2 : 0) -
              (a.promo === "valkiria" || a.promo === "invocador" || a.promo === "lich" ? 3 : 0) +
              2 * bnd(a, b) +
              Math.max(0, wb(a).a + (ab(a).a || 0)),
            pact ? a.hp - 1 : 99,
          ),
        );
  a.tint = { c: "120,255,160", a: 0.35 };
  limb(a, [
    [0, {}],
    [320, PS.cast],
    [1300, PS.cast],
    [1650, {}],
  ]);
  await pose(a, { lift: 16, rot: -0.06, scy: 1.05 }, 320);
  fx.push({ t: "rune", x: B.x, y: B.y + 8, r: 80, c: "120,255,160", l: 1.3, a: 0 });
  fx.push({ t: "pil", x: B.x, y: B.y + 6, w: 80, h: 380, c: "120,255,160", l: 1.1, a: 0 });
  for (let i = 0; i < 22; i++)
    fx.push({
      t: "m",
      x1: A.x,
      y1: A.y - IM[a.img].height * S * 0.6,
      x2: B.x,
      y2: B.y - 70,
      l: 0.7,
      a: -i * 0.035,
      ph: i,
      col: "#9dffb8",
    });
  await sleep(520);
  if (b.pile) {
    if (amt > 7) reform(b);
  } else b.hp += amt;
  if (amt > 0 && !a.team) xpGive(a, XP_HEAL);
  b.tint = { c: "160,255,190", a: 0.7 };
  ring(B.x, B.y + 8, 110, "120,255,160", 6, 0.6);
  float(B.x, B.y - IM[b.img].height * S - 6, "+" + amt, "#7dff9a");
  flash("120,255,160", 0.25);
  for (let i = 0; i < 20; i++)
    fx.push({
      t: "p",
      x: B.x + rnd(-30, 30),
      y: B.y - rnd(0, 110),
      vx: 0,
      vy: -rnd(40, 110),
      l: rnd(0.7, 1.2),
      a: 0,
      col: "#b8ffc9",
      sz: rnd(2, 4),
    });
  await tween(500, (p) => {
    b.scx = 1 + 0.1 * Math.sin(p * 3.14);
    b.scy = 1 + 0.1 * Math.sin(p * 3.14);
    b.tint.a = 0.7 * (1 - p);
  });
  b.tint = null;
  b.scx = b.scy = 1;
  a.tint = null;
  $("log").textContent =
    a.name +
    " cura a " +
    b.name +
    " (+" +
    amt +
    ")" +
    (pact ? " a costa de " + amt + " PV propios" : "") +
    ".";
  if (pact && amt > 0) {
    a.hp -= amt;
    float(A.x, A.y - IM[a.img].height * S - 6, "-" + amt, "#ff8a7a");
  }
  await pose(a, HOME, 320, elo);
}
function lineExtra(a, b) {
  if (!a.line || (a.c !== b.c && a.r !== b.r)) return [];
  const dc = Math.sign(b.c - a.c),
    dr = Math.sign(b.r - a.r),
    R = erng(a);
  for (let k = dist(a, b) + 1; k <= R; k++) {
    const t = at(a.c + dc * k, a.r + dr * k);
    if (t && t.team !== a.team) return [t];
  }
  return [];
}
/** Ejecuta un ataque: elige la animación de AN y aplica el daño. */
async function strike(a, b, counter, mul = 1, dbl) {
  LASTA = a;
  const A = ctr(a.c, a.r),
    B = ctr(b.c, b.r);
  const back = a.promo === "asesina" && !counter && b.team === 1 && b.face === dv(A, B).s;
  a.face = dv(A, B).s;
  b.face = -a.face;
  if (a.healer && b.team === a.team) {
    await healAnim(a, b, A, B);
    return;
  }
  if (dbl) float(A.x, A.y - IM[a.img].height * S - 34, "¡Doble ataque!", "#ffd34d");
  const ex = counter ? [] : lineExtra(a, b);
  a.ex = ex;
  const roll = (t) => {
    const cover = coverBonus(t),
      bd = band(a, dist(a, t)),
      miss =
        Math.random() <
        Math.min(
          0.8,
          Math.max(
            0,
            bd.miss +
              (a.blind > 0 ? 0.4 : 0) -
              (a.race === "elfo" ? 0.1 : 0) -
              (wb(a).p || 0) -
              0.02 * uSkl(a),
          ) +
            0.02 * Math.max(0, eSpd(t) - eSpd(a)),
        ),
      crit = !miss && Math.random() < Math.min(0.5, 0.04 + 0.02 * uSkl(a));
    return {
      cover,
      crit,
      miss,
      q: bd.q,
      dmg: miss
        ? 0
        : spec(
            t,
            Math.round(
              Math.max(
                1,
                Math.max(
                  1,
                  Math.round((eatk(a) - (edef(t) + cover) + ri(0, 2)) * mul * bd.mul) + rb(a, t),
                ) +
                  mp(a, t) +
                  elAdd(a, t) +
                  chAdd(a, counter) +
                  bAdd(a, counter),
              ) * elMul(a, t) * (typeof dmgMulExtra === "function" ? dmgMulExtra(a, t) : 1), // v110: debilidades de libros y ánimo
            ) * (crit ? 2 : 1),
          ),
    };
  };
  const r0 = roll(b);
  if (back && !r0.miss) {
    if (!r0.crit) {
      r0.crit = true;
      r0.dmg *= 2;
    }
    float(A.x, A.y - IM[a.img].height * S - 34, "¡Por la espalda!", "#ffd34d");
    if (!b.boss && Math.random() < 0.25) {
      r0.dmg = Math.max(r0.dmg, b.hp);
      float(B.x, B.y - 90, "¡Ejecución!", "#ff6a6a");
    }
  }
  const extra = ex.map((t) => Object.assign({ t }, roll(t)));
  if (a.species === "minotauro" || a.species === "cerdo") a.rush = 1;
  let hp = null;
  const hps = [];
  $("log").textContent =
    a.name +
    (dbl
      ? " vuelve a atacar a "
      : counter
        ? " contraataca a "
        : mul > 1
          ? " usa " + skName(a) + " contra "
          : " ataca a ") +
    b.name +
    " (" +
    (r0.miss ? "falla" : r0.dmg) +
    ", rango " +
    r0.q.toLowerCase() +
    (r0.cover ? ", cobertura -2" : "") +
    (r0.crit ? ", crítico" : "") +
    elTag(a, b) +
    chTag(a, counter) +
    ")" +
    (extra.length
      ? " y atraviesa a " +
        extra.map((e) => e.t.name + " (" + (e.miss ? "falla" : e.dmg) + ")").join(", ")
      : "") +
    ".";
  const imp = async (o) => {
    if (r0.miss) {
      float(B.x, B.y - IM[b.img].height * S - 6, "Falló", "#c8c8c8");
      burst(B.x, B.y - 40, "#aaaaaa", 8, 100);
      await sleep(120);
    } else {
      impactFx(B, o, r0.crit);
      await sleep(o.stop || 70);
      hp = hit(b, r0.dmg, r0.crit, A, B, o);
    }
    for (const e of extra) {
      const E = ctr(e.t.c, e.t.r);
      fx.push({
        t: "ln",
        x1: B.x,
        y1: B.y - 60,
        x2: E.x,
        y2: E.y - 60,
        col: o.col || "#fff",
        l: 0.3,
        a: 0,
      });
      if (e.miss) {
        float(E.x, E.y - IM[e.t.img].height * S - 6, "Falló", "#c8c8c8");
        continue;
      }
      impactFx(E, o, e.crit);
      e.t.face = -a.face;
      hps.push(hit(e.t, e.dmg, e.crit, A, E, o));
    }
  };
  await AN[
    (typeof animDe === "function" && animDe(a)) ||
    (a.team || a.rec
      ? a.anim || "sk"
      : isDom(a) && (bInit(a), bcur(a)) && !bcur(a).dead
        ? "dom"
        : a.cls === "striker"
          ? "h6"
          : a.cls === "arquera" || (a.img === "h8" && (wb(a).k || "") === "larga")
            ? "kn"
          : AN[a.img]
            ? a.img
            : "h0")
  ](a, b, A, B, imp);
  Object.assign(a, HOME, { tint: null });
  a.ex = null;
  await hp;
  await Promise.all(hps);
  await elemFx(a, b, r0);
  tomeUse(a);
  await bfx(a, b, r0);
  if (!counter) a.mvFrom = null;
  bnote(a);
  bnote(b);
  await onHitSt(a, b, r0);
  if (a.promo === "rompemuros" && !r0.miss && b.alive && !counter) {
    if (Math.random() < 0.35) await applyStatus(b, "brk", 2, a);
    if (Math.random() < 0.2 && b.alive) await applyStatus(b, "stun", 1, a);
  }
  {
    const ls = Math.max(
      a.race === "demonio" ? 0.2 : 0,
      a.vamp ? 0.3 : 0,
      a.promo === "lich" ? 0.3 : 0,
    );
    if (ls && a.alive && !a.pile) {
      const tot = r0.dmg + extra.reduce((s, e) => s + e.dmg, 0),
        n = tot <= 0 ? 0 : Math.min(a.mhp - a.hp, Math.max(1, Math.round(tot * ls)));
      if (n > 0) {
        a.hp += n;
        float(A.x, A.y - IM[a.img].height * S - 6, "+" + n, "#9dffb8");
      }
    }
    if (
      a.bite &&
      !r0.miss &&
      b.alive &&
      !b.team &&
      !b.vamp &&
      b.race !== "esqueleto" &&
      b.race !== "elemental" &&
      Math.random() < 0.1
    ) {
      b.vamp = true;
      const Pb = ctr(b.c, b.r);
      float(Pb.x, Pb.y - 130, "¡Vampirismo!", "#d070ff");
      $("log").textContent += " " + b.name + " contrae vampirismo.";
    }
  }
  if (!counter) {
    if (
      a.alive &&
      b.alive &&
      band(b, dist(a, b)).ok &&
      (!b.healer || b.canAtk) &&
      !b.noAtk &&
      !b.pile &&
      !(b.fear > 0)
    ) {
      await sleep(120);
      await strike(b, a, true);
      if (a.alive && b.alive && eSpd(b) - eSpd(a) >= 4) {
        await sleep(120);
        await strike(b, a, true, 1, true);
      }
    }
    if (a.alive && b.alive && !b.pile && eSpd(a) - eSpd(b) >= 4 && band(a, dist(a, b)).ok) {
      await sleep(120);
      await strike(a, b, true, 1, true);
    }
  }
}
/** Mueve una unidad por un camino. */
async function moveU(u, path) {
  if (!u.mvFrom) u.mvFrom = [u.c, u.r];
  for (const [c, r] of path) {
    const a = ctr(u.c, u.r),
      b = ctr(c, r);
    u.face = dv(a, b).s;
    await tween(260, (p) => {
      u.ox = (b.x - a.x) * p;
      u.oy = (b.y - a.y) * p;
    });
    u.c = c;
    u.r = r;
    Object.assign(u, HOME);
    triggerProp(u);
  }
}
/** Comprueba si terminó la batalla. */
function checkEnd() {
  const h = U.some((u) => u.alive && !u.team && !u.summ),
    e = U.some((u) => u.alive && u.team && !u.neutral);
  if (!e || !h) {
    over = true;
    phase = "over";
    hideMenu();
    unforge();
    if (!e && h) xpEnd();
    if (e) {
      showBanner("Derrota");
      $("log").innerHTML =
        "Tus heroínas han caído en la ronda " +
        ROUND +
        " con " +
        GOLD +
        ' de oro. <button id="rs" class="pri">Reiniciar</button> <button id="ld" class="pri">Cargar partida</button>';
      $("rs").onclick = init;
      $("ld").onclick = () => openSV("game");
    } else {
      showBanner("¡Ronda " + ROUND + " superada!");
      roundWon();
    }
    return true;
  }
  return false;
}
/** Pasa a la siguiente etapa. */
function nextStage(rest) {
  rest = rest !== false;
  ROUND++;
  GOLDR = 0;
  PROPS.forEach((p) => (p.used = false));
  over = false;
  phase = "player";
  busy = false;
  sel = null;
  inspectT = 0;
  mode = null;
  tg = [];
  reachM = null;
  skillOn = false;
  fx.length = 0;
  fl.length = 0;
  hideMenu();
  const hs = U.filter((u) => !u.team && !u.summ);
  unforge();
  BENCH.forEach((u) => {
    u.alive = true;
    u.alpha = 1;
    u.hp = rest ? u.mhp : Math.max(1, u.hp);
  });
  for (const u of hs) {
    if (u.perm) {
      u.alive = false;
      continue;
    }
    if (u.pile) reform(u);
    const was = u.alive;
    u.alive = true;
    u.alpha = 1;
    Object.assign(u, HOME, { tint: null, shx: 0 });
    u.pose = Object.assign({}, POSE0);
    u.hot = 0;
    u.done = false;
    u.face = 1;
    u.cd = 0;
    u.c = u.hc[0];
    u.r = u.hc[1];
    u.hp = was
      ? rest
        ? Math.min(u.mhp, u.hp + Math.ceil((u.mhp - u.hp) / 2))
        : u.hp
      : Math.ceil(u.mhp * (rest ? 0.4 : 0.25));
  }
  U = hs;
  const bb0 = spawnRound(ROUND);
  turn = 1;
  turnLabel();
  $("log").textContent =
    (bb0
      ? "¡" + bb0.name + " (" + AFFN[affOf(bb0)] + ") bloquea el paso! "
      : "Ronda " + ROUND + ". ") +
    (rest ? "Las heroínas descansaron en el campamento." : "Siguieron adelante sin descansar.");
  U.forEach((u) => {
    u.burn = 0;
    u.slow = 0;
    u.sh = 0;
    u.bf = null;
    u.resUsed = false;
  });
  try {
    campFx(rest);
  } catch (e) {}
  try {
    spawnHuevo();
  } catch (e) {}
  const mg = spawnMaga() || spawnDom();
  $("info").textContent =
    "Toca una heroína para empezar." +
    (mg
      ? " " +
        (mg.talk === "dom" ? "Una domadora errante" : "Una maga elfa") +
        " merodea el campo: acércate a ella y usa «Hablar»."
      : "");
  floorDirty = true;
  showBanner(bb0 ? "¡Jefe!" : "Ronda " + ROUND);
  ckptTake();
}
/** Crea el jefe de la ronda. */
function makeBoss() {
  const s = IM.s0;
  if (!s || IM.boss) return;
  const k = 1.5,
    c = document.createElement("canvas");
  c.width = Math.round(s.width * k);
  c.height = Math.round(s.height * k);
  const x = c.getContext("2d");
  x.imageSmoothingEnabled = false;
  x.drawImage(s, 0, 0, c.width, c.height);
  x.globalCompositeOperation = "source-atop";
  x.fillStyle = "rgba(140,30,170,.4)";
  x.fillRect(0, 0, c.width, c.height);
  IM.boss = c;
}
function finish(u) {
  hideMenu();
  skillOn = false;
  forgeOn = false;
  pactOn = false;
  necroSk = null;
  u.done = true;
  sel = null;
  inspectT = 0;
  mode = null;
  tg = [];
  reachM = null;
  $("info").textContent = "";
  if (U.filter((x) => x.alive && !x.team).every((x) => x.done)) endTurn();
}
/** Termina el turno del jugador. */
async function endTurn() {
  if (over || phase !== "player") return;
  hideMenu();
  sel = null;
  inspectT = 0;
  mode = null;
  tg = [];
  reachM = null;
  phase = "enemy";
  busy = true;
  U.forEach((u) => {
    u.mvFrom = null;
    if (u.bf && --u.bf.t <= 0) u.bf = null;
  });
  await sleep(350);
  showBanner("Fase enemiga");
  await sleep(1100);
  await statusTick(1);
  if (checkEnd()) {
    busy = false;
    return;
  }
  for (const e of U.filter((x) => x.team && x.alive && !x.neutral)) {
    if (over) break;
    await enemyAct(e);
    if (checkEnd()) {
      busy = false;
      return;
    }
  }
  await statusTick(0);
  if (checkEnd()) {
    busy = false;
    return;
  }
  turn++;
  U.forEach((u) => {
    u.done = !!u.pile;
    if (u.alive && !u.team && u.stun > 0) {
      u.done = true;
      u.stun--;
      const P = ctr(u.c, u.r);
      float(P.x, P.y - 110, "💫 pierde el turno", "#ffe066");
    }
    if (u.taunt > 0) u.taunt--;
    if (u.cd > 0) u.cd--;
    if (u.alive && u.pile) {
      u.pileT++;
      if (u.pileT >= 5) reform(u);
    }
  });
  phase = "player";
  busy = false;
  turnLabel();
  showBanner("Turno " + turn);
  if (U.filter((x) => x.alive && !x.team).every((x) => x.done)) setTimeout(endTurn, 1400);
}
/** IA de los enemigos. */
async function enemyAct(e) {
  if (e.stun > 0) {
    e.stun--;
    const P = ctr(e.c, e.r);
    float(P.x, P.y - 110, "💫 aturdido", "#ffe066");
    await sleep(600);
    return;
  }
  const heroes = U.filter((u) => u.alive && !u.team);
  if (!heroes.length) return;
  const focused = heroes.filter((h) => h.taunt > 0 && !h.pile),
    m = reach(e);
  let best = null,
    bs = -1e9;
  for (const n of m.values()) {
    const inr = heroes.filter((h) => Math.abs(h.c - n.c) + Math.abs(h.r - n.r) <= 3);
    let sc;
    if (focused.length) {
      const near = Math.min(...focused.map((h) => Math.abs(h.c - n.c) + Math.abs(h.r - n.r)));
      const canFocus = focused.filter((h) => Math.abs(h.c - n.c) + Math.abs(h.r - n.r) <= 3);
      const quality = canFocus.length
        ? Math.max(
            ...canFocus.map((h) => {
              const bd = band(e, Math.abs(h.c - n.c) + Math.abs(h.r - n.r));
              return bd.mul * (1 - bd.miss);
            }),
          )
        : 0;
      sc = (canFocus.length ? 10000 + 60 * quality : 0) - near * 100 - n.d * 0.1;
    } else {
      const bq = inr.length
        ? Math.max(
            ...inr.map((h) => {
              const bd = band(e, Math.abs(h.c - n.c) + Math.abs(h.r - n.r));
              return bd.mul * (1 - bd.miss);
            }),
          )
        : 0;
      sc =
        (inr.length ? 100 + 60 * bq - Math.min(...inr.map((h) => h.hp)) : 0) -
        Math.min(...heroes.map((h) => Math.abs(h.c - n.c) + Math.abs(h.r - n.r))) * 10 -
        n.d * 0.1;
    }
    if (sc > bs) {
      bs = sc;
      best = n;
    }
  }
  if (best) {
    const p = pathTo(m, best.c, best.r);
    if (p.length) await moveU(e, p);
  }
  const inReach = heroes.filter((h) => dist(e, h) <= 3);
  const tauntTargets = inReach.filter((h) => h.taunt > 0 && !h.pile);
  const pool = tauntTargets.length ? tauntTargets : inReach;
  const t = pool.sort((a, b) => {
    const qa = band(e, dist(e, a)),
      qb = band(e, dist(e, b));
    return qb.mul * (1 - qb.miss) - qa.mul * (1 - qa.miss) || a.hp - b.hp;
  })[0];
  const hv = U.find((x) => x.neutral && x.alive && dist(e, x) <= 3);
  if (hv && (!t || Math.random() < 0.5)) {
    await almaEnPena(e, hv);
    return;
  }
  if (t) await strike(e, t);
  await sleep(150);
}
