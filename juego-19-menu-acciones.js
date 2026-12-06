/* ============================================================================
 * juego-19-menu-acciones.js  ·  Cámara, menú y habilidades
 * ----------------------------------------------------------------------------
 * Cámara, menú de acciones, habilidades especiales, inventario, pantalla completa y zoom.
 *
 * Forma parte del juego (juego.html). Los archivos juego-NN-*.js se cargan EN
 * ORDEN y comparten el mismo ámbito global: lo declarado en uno se puede usar
 * en los siguientes (y las funciones, en cualquiera una vez cargado todo).
 *
 * Declaraciones de este archivo:
 *   rotate, menuEl, skName, foes, hurt, hideMenu, setCur, renderMenu, openMenu, forgeInfo, forged, forgeTargets, isLegend, unforge, extraSk, showMain, showSkills, EFXI, fxImg, isBard, bardTg, startBard, bardFx, doBard, doMusic, doTaunt2, isThief, stealTargets, startSteal, doSteal, isNecro, necroMinions, startNecro, doNecroMagic, doEldritch, raiseDead, doSummon, doShield, doRevive, doTaunt, startPact, startForge, doForge, startTarget, wlabel0, wlabel, alabel, showInv, usePotion, fit, fsReal, parentDoc, fsUi, toggleFS, syncFS, CUTIN, showCutIn, clampCam, zoomAt, ptrs
 * ============================================================================ */
// ---------- cámara
/** Gira la cámara. */
async function rotate(dir) {
  if (busy || camBusy || SAFE) return; // en el campamento la cámara no gira
  camBusy = true;
  const f = camA,
    t = f + (dir * Math.PI) / 2;
  await tween(650, (p) => {
    camA = f + (t - f) * ease(p);
  });
  camA = t;
  camBusy = false;
}
$("rl").onclick = () => rotate(-1);
$("rr").onclick = () => rotate(1);
addEventListener("keydown", (e) => {
  if (e.key === "q" || e.key === "Q") rotate(-1);
  if (e.key === "e" || e.key === "E") rotate(1);
});

// ---------- menú de acciones y zoom
const menuEl = $("menu");
let skillOn = false,
  forgeOn = false,
  pactOn = false,
  necroSk = null;
const skName = (u) => SKN[wk(u)] || SKN[u.img] || "Habilidad";
const foes = (u) =>
  U.filter((t) => t.alive && t.team !== u.team && !t.neutral && dist(u, t) <= erng(u));
const hurt = (u) =>
  U.filter((t) => t.alive && t !== u && t.team === u.team && t.hp < t.mhp && dist(u, t) <= hrng(u));
function hideMenu() {
  menuEl.hidden = true;
  menuEl.innerHTML = "";
}
function setCur(b) {
  [...menuEl.children].forEach((x) => x.classList.toggle("cur", x === b));
}
/** Dibuja el menú de acciones de una unidad. */
function renderMenu(items, cls) {
  menuEl.className = cls || "";
  menuEl.innerHTML = "";
  for (const [label, ok, fn, sub] of items) {
    const b = document.createElement("button");
    b.type = "button";
    const i = document.createElement("i");
    i.textContent = "➔";
    b.appendChild(i);
    b.appendChild(document.createTextNode(label));
    if (sub) {
      const s = document.createElement("small");
      s.textContent = sub;
      b.appendChild(s);
    }
    b.disabled = !ok;
    b.onclick = () => {
      if (!busy && ok) fn();
    };
    b.onpointerenter = () => {
      if (ok) setCur(b);
    };
    menuEl.appendChild(b);
  }
  menuEl.hidden = false;
  setCur([...menuEl.children].find((x) => !x.disabled) || menuEl.children[0]);
}
/** Abre el menú de acciones. */
function openMenu(u) {
  sel = u;
  mode = "menu";
  tg = [];
  reachM = null;
  skillOn = false;
  forgeOn = false;
  pactOn = false;
  necroSk = null;
  showMain(u);
}
function forgeInfo(w, u) {
  const lines = LINES[wk(u)] || LINES.custom;
  for (let li = 0; li < lines.length; li++) {
    const t = lines[li].indexOf(w.n);
    if (t >= 0) return t < 3 ? { li, t } : null;
  }
  return null;
}
function forged(u) {
  if (u.forgedOnce || !u.wp) return null;
  const w = wb(u),
    f = forgeInfo(w, u);
  if (!f) return null;
  const lines = LINES[wk(u)] || LINES.custom,
    base = (WP[wk(u)] || [Z0])[f.li] || SPECW[lines[f.li][0]] || Z0,
    t = f.t + 1;
  return {
    n: lines[f.li][t],
    a: base.a + 2 * t,
    m: base.m,
    r: base.r,
    d: base.d,
    p: base.p,
    t,
    _orig: w,
  };
}
const forgeTargets = (u) =>
  U.filter((t) => t.alive && !t.team && t !== u && !t.pile && dist(u, t) <= 1 && forged(t));
const isLegend = (w) => Object.values(LINES).some((ls) => ls.some((l) => l[3] === w.n));
function unforge() {
  U.forEach((u) => {
    if (u.wp)
      u.wp.forEach((w, i) => {
        if (w._orig) u.wp[i] = w._orig;
      });
    u.forgedOnce = false;
  });
}
const extraSk = (u) => {
  const L = [];
  ofiSk(u, L);
  if (isBard(u)) {
    if (!u.promo) {
      L.push({ n: "Música", ok: true, sub: gtxt("mejora a una aliada ≤2"), fn: () => doMusic(u) });
      L.push({
        n: "Turno extra",
        ok: bardTg(u, "bext").length > 0,
        sub: gtxt("a una aliada que ya actuó"),
        fn: () => startBard(u, "bext"),
      });
    } else if (u.promo === "trovador") {
      L.push({
        n: "Burla",
        ok: bardTg(u, "conf").length > 0,
        sub: "debilita a los enemigos ≤3",
        fn: () => doTaunt2(u),
      });
      L.push({
        n: "Confundir",
        ok: bardTg(u, "conf").length > 0,
        sub: "pierde turno y golpea a su aliado",
        fn: () => startBard(u, "conf"),
      });
      L.push({
        n: "Robar turno",
        ok: bardTg(u, "rob").length > 0,
        sub: gtxt("aturde y se lo da a una aliada"),
        fn: () => startBard(u, "rob"),
      });
    } else if (u.promo === "jester") {
      L.push({
        n: "Frenesí",
        ok: bardTg(u, "jest").length > 0,
        sub: "+4 ATQ, cuesta 10 % PV ajeno",
        fn: () => startBard(u, "jest"),
      });
    }
  }
  if (isThief(u))
    L.push({
      n: "Robar",
      ok: stealTargets(u).length > 0,
      sub: "oro u objeto",
      fn: () => startSteal(u),
    });
  if (u.promo === "invocador" || u.promo === "lich") {
    const mx = u.promo === "lich" ? 1 : 3,
      mn = U.filter((x) => x.summ && x.owner === u.name && x.alive && x.kind2 === "sk").length;
    L.push({
      n: "Drenar sangre",
      ok: foes(u).length > 0,
      sub: "daño mágico + cura 50 %",
      fn: () => startNecro(u, "blood"),
    });
    L.push({
      n: "Energía oscura",
      ok: foes(u).length > 0,
      sub: "daño mágico alto",
      fn: () => startNecro(u, "dark"),
    });
    L.push({
      n: "Guerrero eldritch",
      ok: u.hp > Math.ceil(u.mhp * 0.5) && necroMinions(u, "eld").length < 1,
      sub: "cuesta 50 % PV",
      fn: () => doEldritch(u),
    });
    L.push({
      n: "Levantar esqueleto",
      ok: mn < mx,
      sub: mn + "/" + mx + " en pie",
      fn: () => doSummon(u),
    });
  }
  if (u.promo === "obispa") {
    L.push({
      n: "Escudo sagrado",
      ok: true,
      sub: "+6 vida falsa a las de ≤2 casillas",
      fn: () => doShield(u),
    });
    L.push({
      n: "Resurrección",
      ok: !u.resUsed && U.some((x) => !x.team && !x.alive && !x.perm && x !== u),
      sub: u.resUsed ? "ya usada" : "revive a 1 caída",
      fn: () => doRevive(u),
    });
  }
  if (u.race === "enano")
    L.push({
      n: "Forja",
      ok: forgeTargets(u).length > 0,
      sub: "mejora arma",
      fn: () => startForge(u),
    });
  if (u.img === "h5")
    L.push({
      n: "Blood Pact",
      ok: u.hp > 1 && hurt(u).length > 0,
      sub: "cura con tu vida",
      fn: () => startPact(u),
    });
  if (u.cls === "tanque" || u.role === "tanque")
    L.push({ n: "Provocar", ok: true, sub: "atrae ataques", fn: () => doTaunt(u) });
  return L;
};
/** Menú principal de acciones. */
function showMain(u) {
  tomeSync(u);
  bnote(u);
  mode = "menu";
  info(u);
  const f = (!u.healer || u.canAtk) && !u.noAtk && foes(u).length > 0,
    ex = extraSk(u);
  let ok;
  if (u.healer) ok = hurt(u).length > 0 || (ex.length > 0 && u.cd <= 0 && ex.some((e) => e.ok));
  else if (ex.length) ok = u.cd <= 0 && (f || ex.some((e) => e.ok));
  else ok = u.cd <= 0 && f;
  if (u.fear > 0 && !u.healer) ok = false;
  renderMenu([
    ["Atacar", f, () => startTarget(u, false)],
    [
      "Habilidad",
      ok,
      () => (ex.length ? showSkills(u) : startTarget(u, true)),
      u.cd > 0 && !u.healer ? "espera " + u.cd : "",
    ],
    ...talkItem(u),
    ["Inventario", true, () => showInv(u)],
    ["Esperar", true, () => finish(u)],
  ]);
}
/** Submenú de habilidades. */
function showSkills(u) {
  mode = "menu";
  renderMenu([
    ...(u.noAtk
      ? []
      : [
          [
            skName(u),
            u.cd <= 0 && (u.healer ? hurt(u).length > 0 : foes(u).length > 0),
            () => startTarget(u, true),
          ],
        ]),
    ...extraSk(u).map((e) => [e.n, u.cd <= 0 && e.ok, e.fn, u.cd > 0 ? "espera " + u.cd : e.sub]),
    ["Volver", true, () => showMain(u)],
  ]);
}

const EFXI = {
  niebla: "assets/99cfcb73b8115f1b.jpg",
  runas: "assets/74c2945c177c5bcb.jpg",
  horda: "assets/2462de897caafd96.jpg",
  tornado: "assets/45621d2d42c06224.jpg",
  mano: "assets/5f038b0761f1a6cd.jpg",
};

function fxImg(key, ms, o) {
  o = o || {};
  return new Promise((res) => {
    const src = EFXI[key];
    if (!src) {
      res();
      return;
    }
    const i = document.createElement("img");
    i.src = src;
    i.style.cssText =
      "position:fixed;inset:0;width:100%;height:100%;object-fit:" +
      (o.fit || "cover") +
      ";z-index:99990;pointer-events:none;opacity:0;mix-blend-mode:" +
      (o.blend || "screen") +
      ";transition:opacity " +
      Math.round(ms * 0.3) +
      "ms,transform " +
      ms +
      "ms linear;transform:scale(" +
      (o.s0 || 1.1) +
      ")";
    document.body.append(i);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        i.style.opacity = o.op || 0.9;
        i.style.transform = "scale(" + (o.s1 || 1) + ")";
      }),
    );
    setTimeout(
      () => {
        i.style.opacity = 0;
      },
      Math.round(ms * 0.7),
    );
    setTimeout(() => {
      i.remove();
      res();
    }, ms);
  });
}

const isBard = (u) => u && u.cls === "bardo";
const bardTg = (u, k) =>
  k === "bext"
    ? U.filter((t) => t.alive && !t.team && t !== u && t.done && dist(u, t) <= 3)
    : k === "jest"
      ? U.filter((t) => t.alive && !t.team && t !== u && !t.pile && dist(u, t) <= 2 && t.hp > 1)
      : U.filter((t) => t.alive && t.team === 1 && !t.pile && dist(u, t) <= 3);
function startBard(u, k) {
  hideMenu();
  const l = bardTg(u, k);
  if (!l.length) {
    showMain(u);
    return;
  }
  tg = l;
  skillOn = false;
  forgeOn = false;
  pactOn = false;
  necroSk = k;
  mode = "atk";
  $("info").textContent =
    {
      bext: gtxt("Turno extra: toca a la aliada que ya actuó"),
      conf: "Confundir: toca al enemigo",
      rob: "Robar turno: toca al enemigo",
      jest: gtxt("Frenesí: toca a la aliada (cuesta el 10 % de sus PV)"),
    }[k] + " (Cancelar para volver).";
}
function bardFx(t, col) {
  const P = ctr(t.c, t.r);
  ring(P.x, P.y + 8, 100, col || "255,220,120", 6, 0.7);
  for (let i = 0; i < 10; i++)
    fx.push({
      t: "p",
      x: P.x + rnd(-24, 24),
      y: P.y - rnd(0, 90),
      vx: rnd(-40, 40),
      vy: -rnd(30, 120),
      l: rnd(0.6, 1.1),
      a: 0,
      col: i % 2 ? "#ffe08a" : "#fff",
      sz: rnd(2, 4),
    });
  return P;
}
/** Habilidad: Bardo. */
async function doBard(s, t, k) {
  hideMenu();
  busy = true;
  const A = ctr(s.c, s.r),
    B = ctr(t.c, t.r);
  s.face = dv(A, B).s;
  s.cd = 2;
  if (k === "bext") {
    showBanner("Turno extra");
    bardFx(t);
    t.done = false;
    float(B.x, B.y - IM[t.img].height * S - 6, "¡Turno extra!", "#ffe08a");
    $("log").textContent = s.name + " le concede un turno extra a " + t.name + ".";
  } else if (k === "jest") {
    showBanner("Frenesí");
    const c = Math.max(1, Math.ceil(t.mhp * 0.1));
    t.hp = Math.max(1, t.hp - c);
    t.bf = { atk: 4, def: 0, mov: 0, t: 2 };
    bardFx(t, "255,110,90");
    float(B.x, B.y - IM[t.img].height * S - 6, "+4 ATQ · -" + c + " PV", "#ff9a7a");
    $("log").textContent =
      s.name +
      " lanza a " +
      t.name +
      " en un frenesí: +4 ATQ durante 2 turnos, pero pierde " +
      c +
      " PV.";
  } else if (k === "conf") {
    showBanner("Confundir");
    bardFx(t, "200,140,255");
    const ok = Math.random() < (t.boss ? 0.4 : 0.85);
    if (!ok) {
      float(B.x, B.y - 90, "¡Resistió!", "#c8c8c8");
      $("log").textContent = t.name + " resiste la confusión.";
    } else {
      await applyStatus(t, "stun", 1, s);
      const nb = U.find((x) => x.alive && x.team === 1 && x !== t && dist(x, t) <= 1);
      $("log").textContent = t.name + " queda confundido y pierde su turno.";
      if (nb) {
        $("log").textContent += " Golpea a " + nb.name + ".";
        await sleep(300);
        await strike(t, nb, true);
      }
    }
  } else if (k === "rob") {
    showBanner("Robar turno");
    bardFx(t, "200,140,255");
    await applyStatus(t, "stun", 1, s);
    const al = U.filter((x) => x.alive && !x.team && x !== s && x.done).sort(
      (a, b) => eatk(b) - eatk(a),
    )[0];
    if (al) {
      al.done = false;
      const P = ctr(al.c, al.r);
      float(P.x, P.y - IM[al.img].height * S - 6, "¡Turno robado!", "#ffe08a");
      $("log").textContent =
        s.name + " le roba el turno a " + t.name + " y se lo da a " + al.name + ".";
    } else
      $("log").textContent =
        s.name + " le roba el turno a " + t.name + " (nadie lo aprovecha aún).";
  }
  xpGive(s, XP_HEAL);
  await sleep(700);
}
/** Habilidad: música. */
async function doMusic(u) {
  hideMenu();
  busy = true;
  showBanner("Música");
  const al = U.filter((t) => t.alive && !t.team && !t.pile && dist(u, t) <= 2),
    t = al[ri(0, al.length - 1)],
    st = ["atk", "def", "mov"][ri(0, 2)];
  t.bf = { atk: 0, def: 0, mov: 0, t: 2 };
  t.bf[st] = st === "mov" ? 1 : 3;
  const P = bardFx(t);
  float(
    P.x,
    P.y - IM[t.img].height * S - 6,
    "♪ +" + t.bf[st] + " " + { atk: "ATQ", def: "DEF", mov: "MOV" }[st],
    "#ffe08a",
  );
  u.cd = 2;
  $("log").textContent =
    u.name +
    " toca una melodía: " +
    t.name +
    " gana +" +
    t.bf[st] +
    " " +
    { atk: "ATQ", def: "DEF", mov: "MOV" }[st] +
    " durante 2 turnos.";
  xpGive(u, XP_HEAL);
  await sleep(800);
  busy = false;
  finish(u);
}
async function doTaunt2(u) {
  hideMenu();
  busy = true;
  showBanner("Burla");
  const es = U.filter((t) => t.alive && t.team === 1 && !t.pile && dist(u, t) <= 3);
  for (const t of es) {
    bardFx(t, "200,140,255");
    await applyStatus(t, "weak", 2, u);
    if (t.alive) await applyStatus(t, "brk", 2, u);
    if (t.alive) await applyStatus(t, "blind", 2, u);
  }
  u.cd = 2;
  $("log").textContent =
    u.name +
    " se burla de " +
    es.length +
    " enemigo(s): débiles, sin armadura y ciegos durante 2 turnos.";
  xpGive(u, XP_HEAL);
  await sleep(500);
  busy = false;
  finish(u);
}
const isThief = (u) => u && u.cls === "ladron";
const stealTargets = (u) =>
  U.filter((t) => t.alive && t.team === 1 && !t.stolen && !t.pile && dist(u, t) <= 1);
function startSteal(u) {
  hideMenu();
  const l = stealTargets(u);
  if (!l.length) {
    showMain(u);
    return;
  }
  tg = l;
  skillOn = false;
  forgeOn = false;
  pactOn = false;
  necroSk = "steal";
  mode = "atk";
  $("info").textContent = "Robar: toca al enemigo de al lado (Cancelar para volver).";
}
/** Habilidad: robar. */
async function doSteal(s, t) {
  hideMenu();
  busy = true;
  const A = ctr(s.c, s.r),
    B = ctr(t.c, t.r);
  s.face = dv(A, B).s;
  showBanner("Robar");
  await sleep(500);
  const ch = Math.min(
      0.95,
      0.5 +
        0.04 * uSkl(s) +
        (s.promo === "picara" ? 0.2 : 0) -
        (s.promo === "asesina" ? 0.15 : 0) -
        (t.boss ? 0.2 : 0),
    ),
    ok = Math.random() < ch;
  t.stolen = true;
  if (ok) {
    if (Math.random() < 0.5) {
      const gg = ri(8, 16) + 3 * ROUND;
      GOLD += gg;
      goldSet();
      float(B.x, B.y - 90, "+" + gg + " oro", "#f4d27c");
      $("log").textContent = s.name + " le roba " + gg + " monedas a " + t.name + ".";
    } else {
      dropTo(false, !!t.boss, B, false, s);
      $("log").textContent = s.name + " le roba un objeto a " + t.name + ".";
    }
  } else {
    float(B.x, B.y - 90, "¡Falló!", "#c8c8c8");
    $("log").textContent = s.name + " falla al robar a " + t.name + ".";
  }
  s.cd = 2;
  await sleep(600);
}
const isNecro = (u) => u && (u.promo === "invocador" || u.promo === "lich");
const necroMinions = (u, kind) =>
  U.filter((x) => x.summ && x.owner === u.name && x.alive && (!kind || x.kind2 === kind));
function startNecro(u, k) {
  hideMenu();
  const l = foes(u);
  if (!l.length) {
    showMain(u);
    return;
  }
  tg = l;
  skillOn = false;
  forgeOn = false;
  pactOn = false;
  necroSk = k;
  mode = "atk";
  $("info").textContent =
    (k === "blood" ? "Drenar sangre" : "Energía oscura") +
    ": toca al enemigo objetivo, hasta 3 casillas (Cancelar para volver).";
}
/** Habilidad: necromancia. */
async function doNecroMagic(s, t, k) {
  hideMenu();
  busy = true;
  LASTA = s;
  const A = ctr(s.c, s.r),
    B = ctr(t.c, t.r);
  s.face = dv(A, B).s;
  t.face = -s.face;
  s.tint = { c: "170,120,255", a: 0.35 };
  limb(s, [
    [0, {}],
    [320, PS.cast],
    [1000, PS.cast],
    [1300, {}],
  ]);
  showBanner(k === "blood" ? "Drenar sangre" : "Energía oscura");
  if (k === "dark") fxImg("tornado", 1000, { op: 0.6 });
  await sleep(500);
  fx.push({
    t: "ln",
    x1: A.x,
    y1: A.y - 60,
    x2: B.x,
    y2: B.y - 60,
    col: k === "blood" ? "#e0463a" : "#b48cff",
    l: 0.5,
    a: 0,
  });
  ring(B.x, B.y + 8, 100, k === "blood" ? "224,70,58" : "170,120,255", 6, 0.7);
  const rb2 = s.race === "esqueleto" || s.race === "demonio" || s.vamp ? 1 : 0,
    m = s.promo === "lich" ? 1.25 : 1;
  const dmg = Math.max(
    1,
    Math.round(
      ((k === "blood"
        ? 6 + Math.floor(eatk(s) / 2) + Math.floor(uSkl(s) / 3)
        : 8 + Math.floor(uSkl(s) / 2)) +
        rb2) *
        m,
    ),
  );
  $("log").textContent =
    s.name +
    " usa " +
    (k === "blood" ? "Drenar sangre" : "Energía oscura") +
    " contra " +
    t.name +
    " (" +
    dmg +
    " de daño mágico).";
  await hit(t, dmg, false, A, B, {});
  if (k === "blood" && s.alive) {
    const n = Math.min(s.mhp - s.hp, Math.max(1, Math.floor(dmg * 0.5)));
    if (n > 0) {
      s.hp += n;
      float(A.x, A.y - IM[s.img].height * S - 6, "+" + n, "#9dffb8");
    }
  }
  s.cd = SKCD;
  s.tint = null;
  await sleep(300);
}
async function doEldritch(u) {
  const cost = Math.max(1, Math.ceil(u.mhp * 0.5));
  if (u.hp <= cost || necroMinions(u, "eld").length >= 1) {
    showMain(u);
    return;
  }
  const free = (c, r) =>
    c >= 0 && r >= 0 && c < N && r < N && !U.some((x) => x.alive && x.c === c && x.r === r);
  let cell = null;
  for (const [dc, dr] of [
    [1, 0],
    [0, 1],
    [-1, 0],
    [0, -1],
    [1, 1],
    [-1, -1],
    [1, -1],
    [-1, 1],
  ])
    if (!cell && free(u.c + dc, u.r + dr)) cell = [u.c + dc, u.r + dr];
  if (!cell) {
    $("log").textContent = "No hay espacio libre junto a " + u.name + ".";
    showMain(u);
    return;
  }
  hideMenu();
  busy = true;
  showBanner("Guerrero eldritch");
  try {
    shake = 14;
  } catch (e) {}
  await Promise.all([
    fxImg("niebla", 1500, { op: 0.85 }),
    (async () => {
      await sleep(300);
      await fxImg("runas", 1300, { fit: "contain", op: 0.95, s0: 1.18 });
    })(),
  ]);
  const n = u.lv || 1;
  u.hp -= cost;
  const s = mk("Guerrero eldritch", "eld", 0, 22 + n, 9 + Math.floor(n / 3), 4, 4, 1, cell);
  Object.assign(s, {
    summ: true,
    kind2: "eld",
    owner: u.name,
    rec: true,
    anim: "sk",
    kind: "corta",
    race: "invocado",
    done: true,
    face: 1,
    lv: 1,
    xp: 0,
    spd: 6,
    skl: 6,
  });
  U.push(s);
  const P = ctr(s.c, s.r);
  ring(P.x, P.y + 8, 120, "170,120,255", 6, 0.9);
  float(P.x, P.y - IM[s.img].height * S - 6, "¡Surge!", "#d6b3ff");
  const Q = ctr(u.c, u.r);
  float(Q.x, Q.y - IM[u.img].height * S - 6, "-" + cost + " PV", "#ff9a9a");
  u.cd = SKCD;
  $("log").textContent = u.name + " sacrifica " + cost + " PV e invoca un Guerrero eldritch.";
  await sleep(900);
  busy = false;
  finish(u);
}
/** Levantar muertos. */
function raiseDead(s, t) {
  if (!isNecro(s) || t.boss || t.mhp > 40 || t.team !== 1) return;
  const cap = s.promo === "lich" ? 2 : 3;
  if (necroMinions(s, "rez").length >= cap) return;
  t.noPris = true;
  const m = mk(t.name + gx(t, " resucitada", " resucitado"), t.img, 0, 1, t.atk, t.def, t.mov, t.rng, [t.c, t.r]);
  m.fem = t.fem;
  m.mhp = Math.max(6, Math.round(t.mhp * 0.5));
  m.hp = 1;
  Object.assign(m, {
    summ: true,
    kind2: "rez",
    owner: s.name,
    rec: true,
    anim: t.anim || "sk",
    kind: t.kind || "corta",
    race: "invocado",
    done: true,
    face: 1,
    lv: 1,
    xp: 0,
  });
  U.push(m);
  const P = ctr(m.c, m.r);
  ring(P.x, P.y + 8, 110, "170,120,255", 6, 0.8);
  float(P.x, P.y - IM[m.img].height * S - 6, "¡Alzada!", "#d6b3ff");
  fxImg("mano", 900, { op: 0.55, fit: "contain" });
  $("log").textContent += " " + s.name + " alza a " + t.name + " como esbirro.";
}
/** Invocar. */
async function doSummon(u) {
  const max = u.promo === "lich" ? 1 : 3,
    mine = U.filter((x) => x.summ && x.owner === u.name && x.alive && x.kind2 === "sk");
  const free = (c, r) =>
    c >= 0 && r >= 0 && c < N && r < N && !U.some((x) => x.alive && x.c === c && x.r === r);
  let cell = null;
  for (const [dc, dr] of [
    [1, 0],
    [0, 1],
    [-1, 0],
    [0, -1],
    [1, 1],
    [-1, -1],
    [1, -1],
    [-1, 1],
  ])
    if (!cell && free(u.c + dc, u.r + dr)) cell = [u.c + dc, u.r + dr];
  if (!cell || mine.length >= max) {
    $("log").textContent = !cell
      ? "No hay espacio libre junto a " + u.name + " para levantar un esqueleto."
      : "Ya tiene el máximo de esqueletos.";
    showMain(u);
    return;
  }
  hideMenu();
  busy = true;
  showBanner("Levantar esqueleto");
  await fxImg("horda", 1100, { op: 0.8, s0: 1.12 });
  const n = u.lv || 1,
    k = u.promo === "lich" ? 1.4 : 1,
    hp = Math.round((10 + 2 * n) * k),
    at = Math.round((5 + Math.floor(n / 2)) * k),
    df = 1 + Math.floor(n / 5);
  const s = mk("Esqueleto de " + u.name, "s" + (mine.length % 4), 0, hp, at, df, 3, 1, cell);
  Object.assign(s, {
    summ: true,
    kind2: "sk",
    owner: u.name,
    rec: true,
    anim: "sk",
    kind: "corta",
    race: "invocado",
    done: true,
    face: 1,
    lv: 1,
    xp: 0,
  });
  U.push(s);
  const P = ctr(s.c, s.r);
  ring(P.x, P.y + 8, 110, "170,120,255", 6, 0.8);
  for (let i = 0; i < 20; i++)
    fx.push({
      t: "p",
      x: P.x + rnd(-20, 20),
      y: P.y - rnd(0, 70),
      vx: rnd(-60, 60),
      vy: -rnd(40, 160),
      l: rnd(0.5, 1),
      a: 0,
      col: i % 2 ? "#b48cff" : "#e9dcff",
      sz: rnd(2, 4),
    });
  float(P.x, P.y - IM[s.img].height * S - 6, "¡Surge!", "#d6b3ff");
  u.cd = SKCD;
  $("log").textContent = u.name + " levanta un esqueleto (" + (mine.length + 1) + "/" + max + ").";
  await sleep(900);
  busy = false;
  finish(u);
}
/** Escudo. */
async function doShield(u) {
  hideMenu();
  busy = true;
  showBanner("Escudo sagrado");
  const al = U.filter((t) => t.alive && !t.team && !t.pile && dist(u, t) <= 2);
  for (const t of al) {
    t.sh = (t.sh || 0) + 6;
    const P = ctr(t.c, t.r);
    ring(P.x, P.y + 8, 100, "159,216,255", 6, 0.7);
    float(P.x, P.y - IM[t.img].height * S - 6, "+6 🛡", "#9fd8ff");
  }
  u.cd = SKCD;
  $("log").textContent =
    gtxt(u.name + " protege con luz a " + al.length + " aliada(s): +6 de vida falsa.");
  await sleep(900);
  busy = false;
  finish(u);
}
/** Revivir. */
async function doRevive(u) {
  const t = U.find((x) => !x.team && !x.alive && !x.perm && x !== u);
  if (!t) {
    showMain(u);
    return;
  }
  hideMenu();
  busy = true;
  showBanner("Resurrección");
  const free = (c, r) =>
    c >= 0 && r >= 0 && c < N && r < N && !U.some((x) => x.alive && x.c === c && x.r === r);
  if (!free(t.c, t.r)) {
    let f = false;
    for (const [dc, dr] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ])
      if (!f && free(t.c + dc, t.r + dr)) {
        t.c += dc;
        t.r += dr;
        f = true;
      }
  }
  t.alive = true;
  t.alpha = 1;
  Object.assign(t, HOME, { tint: null, shx: 0 });
  t.pose = Object.assign({}, POSE0);
  t.pile = false;
  t.hp = 1;
  t.done = true;
  t.face = 1;
  const P = ctr(t.c, t.r);
  ring(P.x, P.y + 8, 130, "255,240,180", 6, 0.9);
  float(P.x, P.y - IM[t.img].height * S - 6, "¡Revive!", "#fff1b0");
  u.resUsed = true;
  u.cd = SKCD;
  $("log").textContent = u.name + " revive a " + t.name + " con 1 PV.";
  await sleep(1000);
  busy = false;
  finish(u);
}
/** Habilidad: provocar. */
async function doTaunt(u) {
  hideMenu();
  busy = true;
  const P = ctr(u.c, u.r);
  showBanner("Provocar");
  fx.push({ t: "rune", x: P.x, y: P.y + 8, r: 90, c: "255,90,60", l: 1, a: 0 });
  ring(P.x, P.y + 8, 130, "255,90,60", 6, 0.7);
  await sleep(800);
  u.taunt = u.promo === "bastion" ? 3 : 2;
  u.cd = SKCD;
  $("log").textContent =
    u.name +
    " provoca a los enemigos: durante los próximos 2 turnos enemigos todos lo atacarán a él primero.";
  busy = false;
  finish(u);
}
function startPact(u) {
  hideMenu();
  const l = hurt(u);
  if (!l.length) {
    showMain(u);
    return;
  }
  tg = l;
  skillOn = false;
  forgeOn = false;
  pactOn = true;
  mode = "atk";
  $("info").textContent =
    "Blood Pact: toca al aliado herido al que quieres curar con tu propia vida (Cancelar para volver).";
}
function startForge(u) {
  hideMenu();
  const l = forgeTargets(u);
  if (!l.length) {
    showMain(u);
    return;
  }
  tg = l;
  skillOn = false;
  forgeOn = true;
  mode = "atk";
  $("info").textContent =
    "Forja: toca al aliado de al lado cuya arma quieres mejorar (Cancelar para volver).";
}
/** Forjar. */
async function doForge(s, t) {
  const w = forged(t),
    P = ctr(t.c, t.r);
  showBanner("Forja");
  await sleep(450);
  fx.push({ t: "rune", x: P.x, y: P.y + 8, r: 80, c: "255,170,60", l: 1, a: 0 });
  for (let i = 0; i < 26; i++)
    fx.push({
      t: "p",
      x: P.x + rnd(-24, 24),
      y: P.y - rnd(10, 90),
      vx: rnd(-90, 90),
      vy: -rnd(60, 200),
      l: rnd(0.5, 1),
      a: 0,
      col: i % 2 ? "#ffb347" : "#fff1b0",
      sz: rnd(2, 4),
    });
  await sleep(700);
  t.wp[t.wi] = w;
  t.forgedOnce = true;
  s.cd = SKCD;
  ring(P.x, P.y + 8, 110, "255,170,60", 6, 0.6);
  float(P.x, P.y - IM[t.img].height * S - 6, "¡Forjada!", "#ffb347");
  $("log").textContent =
    s.name +
    " forja el arma de " +
    t.name +
    ": " +
    w.n +
    (w.t === 3 ? " (¡legendaria!)" : "") +
    ". Solo dura este combate.";
  info(t);
  await sleep(700);
}
/** Empieza la selección de objetivo. */
function startTarget(u, skill) {
  hideMenu();
  forgeOn = false;
  pactOn = false;
  necroSk = null;
  const l = skill && u.healer ? hurt(u) : foes(u);
  if (!l.length) {
    showMain(u);
    return;
  }
  tg = l;
  skillOn = !!skill;
  mode = "atk";
  $("info").textContent =
    (skill ? skName(u) : "Atacar") + ": toca un objetivo resaltado (Cancelar para volver).";
}
const wlabel0 = (w) =>
  [
    ["a", "ATQ"],
    ["d", "DEF"],
    ["m", "MOV"],
  ]
    .filter(([k]) => w[k])
    .map(([k, n]) => n + (w[k] > 0 ? "+" : "") + w[k])
    .concat(w.p ? ["PRE" + (w.p > 0 ? "+" : "") + Math.round(w.p * 100) + "%"] : [])
    .join(" ") || "—";
const wlabel = (w) =>
  wlabel0(w) +
  (w.mu != null ? " · " + (w.us == null ? w.mu : w.us) + "/" + w.mu + " usos" : "") +
  (w.e ? " · " + AFFN[w.e] : "");
const alabel = (w) =>
  [
    ["a", "ATQ"],
    ["d", "DEF"],
    ["m", "MOV"],
  ]
    .filter(([k]) => w[k])
    .map(([k, n]) => n + (w[k] > 0 ? "+" : "") + w[k])
    .join(" ") || "—";
/** Muestra el inventario. */
function showInv(u) {
  mode = "inv";
  const it = [];
  u.wp.forEach((w, i) =>
    it.push([
      w.n + (isLegend(w) ? " ★" : "") + (w._orig ? " ⚒" : "") + (i === u.wi ? " ✔" : ""),
      i !== u.wi && !(w.e && tomeLock(u)),
      () => {
        u.wi = i;
        $("log").textContent = u.name + " equipa " + w.n + ".";
        info(u);
        showInv(u);
      },
      KN[kindOfW(u, w)] +
        " · " +
        wlabel(w) +
        (w.e && tomeLock(u) && i !== u.wi ? " · solo fuera de combate" : ""),
    ]),
  );
  u.acc.forEach((x, i) =>
    it.push([
      x.n + (i === u.ai ? " ✔" : ""),
      true,
      () => {
        u.ai = u.ai === i ? -1 : i;
        $("log").textContent = u.name + (u.ai === i ? " se equipa " : " se quita ") + x.n + ".";
        info(u);
        showInv(u);
      },
      alabel(x),
    ]),
  );
  (u.ar || []).forEach((x, i) =>
    it.push([
      x.n + (i === u.ari ? " ✔" : ""),
      true,
      () => {
        const eq = u.ari === i;
        armSet(u, eq ? -1 : i);
        $("log").textContent = u.name + (eq ? " se quita " : " se pone ") + x.n + ".";
        info(u);
        showInv(u);
      },
      "Armadura · " + arlabel(x),
    ]),
  );
  it.push(["Poción x" + u.pot, u.pot > 0 && u.hp < u.mhp, () => usePotion(u), "+" + POT + " PV"]);
  it.push(["Volver", true, () => showMain(u)]);
  renderMenu(it, "inv");
}
/** Usa una poción. */
async function usePotion(u) {
  hideMenu();
  busy = true;
  const P = ctr(u.c, u.r),
    n = u.curse > 0 ? 0 : Math.min(POT, u.mhp - u.hp);
  u.pot--;
  clearBad(u, false);
  u.tint = { c: "120,255,160", a: 0.6 };
  fx.push({ t: "rune", x: P.x, y: P.y + 8, r: 70, c: "120,255,160", l: 0.9, a: 0 });
  for (let i = 0; i < 16; i++)
    fx.push({
      t: "p",
      x: P.x + rnd(-26, 26),
      y: P.y - rnd(0, 100),
      vx: 0,
      vy: -rnd(40, 100),
      l: rnd(0.6, 1),
      a: 0,
      col: "#b8ffc9",
      sz: rnd(2, 4),
    });
  await sleep(450);
  u.hp += n;
  float(P.x, P.y - IM[u.img].height * S - 6, "+" + n, "#7dff9a");
  ring(P.x, P.y + 8, 100, "120,255,160", 6, 0.6);
  await tween(350, (p) => {
    u.tint.a = 0.6 * (1 - p);
  });
  u.tint = null;
  $("log").textContent = u.name + " usa una poción (+" + n + " PV). Le quedan " + u.pot + ".";
  busy = false;
  finish(u);
}
/** Ajusta el canvas al tamaño de la pantalla (modo normal / completo). */
function fit() {
  const st = $("stage"),
    tb = $("turnbar");
  if (document.body.classList.contains("full")) {
    const sw = Math.max(220, Math.min(innerWidth, (innerHeight * W) / H)),
      mx = Math.max(0, (innerWidth - sw) / 2),
      side = mx >= 52;
    st.style.width = sw + "px";
    document.documentElement.style.setProperty("--mx", mx.toFixed(1) + "px");
    document.body.classList.toggle("fsm", side);
    document.body.classList.toggle("fsmn", side && mx < 100);
    document.documentElement.style.setProperty(
      "--fz",
      Math.max(9, Math.min(15, mx / 9.5)).toFixed(1) + "px",
    );
    const bc = $("tbBase");
    if (side && bc && bc.width > 1) {
      const ratio = bc.height / bc.width,
        bw = Math.max(44, Math.min(mx - 10, (innerHeight * 0.9) / ratio, 130));
      tb.style.width = bw + "px";
      tb.style.right = -mx + (mx - bw) / 2 + "px";
    } else {
      tb.style.width = "";
      tb.style.right = "";
    }
    return;
  }
  document.body.classList.remove("fsm", "fsmn");
  tb.style.width = "";
  tb.style.right = "";
  const w = document.documentElement.clientWidth - 12,
    h =
      innerHeight -
      $("hud").offsetHeight -
      $("bar").offsetHeight -
      $("log").offsetHeight -
      $("loot").offsetHeight -
      26;
  st.style.width = Math.max(220, Math.min(w, (h * W) / H)) + "px";
}
addEventListener("resize", fit);
let fsReal = false;
function parentDoc() {
  try {
    if (window.parent !== window) {
      const d = window.parent.document;
      d.body;
      return d;
    }
  } catch (e) {}
  return null;
}
function fsUi(on) {
  document.body.classList.toggle("full", on);
  $("fs").textContent = on ? "✕" : "⛶";
  $("fs").title = on ? "Salir de pantalla completa" : "Pantalla completa";
  const P = parentDoc();
  if (P) P.body.classList.toggle("fs", on);
  setTimeout(fit, 80);
  setTimeout(fit, 400);
}
/** Pantalla completa (la barra de aviso es del navegador). */
function toggleFS() {
  const P = parentDoc(),
    on = document.body.classList.contains("full");
  let el = null;
  try {
    el = window.frameElement;
  } catch (_) {}
  if (!on) {
    fsUi(true);
    const t = P && el ? el : document.documentElement,
      r = t.requestFullscreen || t.webkitRequestFullscreen;
    try {
      const pr = r && r.call(t);
      if (pr && pr.then)
        pr.then(() => {
          try {
            const o = (P && P.defaultView ? P.defaultView.screen : screen).orientation;
            o && o.lock && o.lock("landscape").catch(() => {});
          } catch (_) {}
        });
      if (pr && pr.catch) pr.catch(() => {});
    } catch (_) {}
  } else {
    fsUi(false);
    try {
      const o = (P && P.defaultView ? P.defaultView.screen : screen).orientation;
      o && o.unlock && o.unlock();
    } catch (_) {}
    const d = P || document;
    try {
      if (d.fullscreenElement || d.webkitFullscreenElement)
        (d.exitFullscreen || d.webkitExitFullscreen).call(d);
    } catch (_) {}
  }
}
/** Sincroniza el estado de pantalla completa. */
function syncFS() {
  const d = parentDoc() || document,
    isF = !!(d.fullscreenElement || d.webkitFullscreenElement);
  if (isF) fsReal = true;
  else if (fsReal) {
    fsReal = false;
    fsUi(false);
  }
}
document.addEventListener("fullscreenchange", syncFS);
try {
  const P = parentDoc();
  if (P) P.addEventListener("fullscreenchange", syncFS);
} catch (_) {}
$("fs").onclick = toggleFS;
{
  const lg = $("log");
  let lt = null;
  new MutationObserver(() => {
    lg.classList.add("show");
    clearTimeout(lt);
    lt = setTimeout(() => lg.classList.remove("show"), 4500);
  }).observe(lg, { childList: true, characterData: true, subtree: true });
}
const CUTIN = {
  h3: {
    i: [
      "assets/d200fbad8f2145f9.webp",
      "assets/39e97aeaccbf1769.webp",
      "assets/779423b9b1d5f8eb.webp",
    ],
    ar: 1008 / 2304,
    h: 135,
  },
  h6: {
    i: [
      "assets/0524cb362529d618.webp",
      "assets/ed7ab8db2c62eb17.webp",
      "assets/ea94dfbe7a28935a.webp",
    ],
    ar: 1280 / 1984,
    h: 100,
  },
};
/** Muestra el cut-in de ataque especial. */
function showCutIn(u) {
  const cu = CUTIN[u.img];
  if (!cu) {
    showBanner(skName(u));
    return sleep(1200);
  }
  return new Promise((res) => {
    const c = $("cutin"),
      bx = c.querySelector(".ci-box");
    ["fx", "ch", "tx"].forEach((k, i) => {
      c.querySelector(".ci-" + k).src = cu.i[i];
    });
    bx.style.aspectRatio = cu.ar;
    bx.style.height = cu.h + "%";
    c.hidden = false;
    c.classList.remove("go");
    void c.offsetWidth;
    c.classList.add("go");
    setTimeout(() => {
      c.hidden = true;
      c.classList.remove("go");
      res();
    }, 2300);
  });
}
/** Limita la cámara. */
function clampCam() {
  const mx = (W / 2) * (1 - 1 / camZ),
    my = (H / 2) * (1 - 1 / camZ);
  camX = Math.max(-mx, Math.min(mx, camX));
  camY = Math.max(-my, Math.min(my, camY));
}
/** Zoom en un punto. */
function zoomAt(px, py, z) {
  z = Math.max(1, Math.min(2.6, z));
  if (Math.abs(z - 1) < 0.04) z = 1;
  const z0 = camZ;
  if (z === z0) return;
  camX += (px - W / 2) * (1 / z - 1 / z0);
  camY += (py - H / 2) * (1 / z - 1 / z0);
  camZ = z;
  clampCam();
  floorDirty = true;
}
const ptrs = new Map();
let pinch = null;
cv.addEventListener(
  "wheel",
  (e) => {
    e.preventDefault();
    const R = cv.getBoundingClientRect();
    zoomAt(
      ((e.clientX - R.left) * W) / R.width,
      ((e.clientY - R.top) * H) / R.height,
      camZ * (e.deltaY < 0 ? 1.12 : 1 / 1.12),
    );
  },
  { passive: false },
);

addEventListener("keydown", (e) => {
  if (e.key === "+" || e.key === "=") zoomAt(W / 2, H / 2, camZ * 1.25);
  if (e.key === "-" || e.key === "_") zoomAt(W / 2, H / 2, camZ / 1.25);
});
