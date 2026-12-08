/* ============================================================================
 * juego-20-interfaz-entrada.js  ·  Interfaz y entrada
 * ----------------------------------------------------------------------------
 * Barra de aliados, panel de héroe, mensajes y manejo de toques.
 *
 * Forma parte del juego (juego.html). Los archivos juego-NN-*.js se cargan EN
 * ORDEN y comparten el mismo ámbito global: lo declarado en uno se puede usar
 * en los siguientes (y las funciones, en cualquiera una vez cargado todo).
 *
 * Declaraciones de este archivo:
 *   UI, barImg, inspectT, faceC, faceInfo, drawFace, buildBar, ensureBar, updateBar, pickHero, renderPanel, uiTick, toast, toastAdd, tileAt, unitAtPx, info, down
 * ============================================================================ */
// ---------- interfaz: barra de aliados, panel del personaje y avisos
/** Rutas de las imágenes de la interfaz (barra, panel, menú…). */
const UI = {
  bar: "assets/7d7bc1e1bb906557.webp",
  hl: "assets/50bb356552a8ff5b.webp",
  panel: "assets/83902c4e50856726.webp",
  menu: "assets/d2c56e144f6bde2c.webp",
};
$("stage").style.setProperty("--frame", 'url("' + UI.menu + '")');
document.documentElement.style.setProperty("--frame", 'url("' + UI.menu + '")');
$("cpBase").src = UI.panel;
const barImg = new Image();
barImg.src = UI.bar;
const hlImg = new Image();
hlImg.src = UI.hl;
let inspectT = 0,
  shownU = null,
  panelU = null,
  barHeroes = [],
  barSlots = [],
  barSig = "",
  barW = 1,
  lastUI = 0,
  panelSig = "",
  toastT = null;
const faceC = {};
function faceInfo(k) {
  if (faceC[k]) return faceC[k];
  const im = IM[k];
  if (!im) return null;
  const b = opaqueBox(im, 40);
  if (!b) return null;
  let sx = 0,
    n = 0;
  const yTo = b.y0 + Math.max(2, Math.round((b.y1 - b.y0) * 0.1));
  for (let y = b.y0; y <= yTo; y++)
    for (let x = 0; x < b.w; x++)
      if (b.d[(y * b.w + x) * 4 + 3] > 40) {
        sx += x;
        n++;
      }
  return (faceC[k] = { cx: n ? sx / n : b.w / 2, top: b.y0, bh: b.y1 - b.y0 });
}
function drawFace(c2, u, frac) {
  const f = faceInfo(u.img);
  if (!f) return;
  const x = c2.getContext("2d"),
    ar = c2.width / c2.height,
    ph = f.bh * frac,
    pw = ph * ar;
  x.clearRect(0, 0, c2.width, c2.height);
  x.imageSmoothingEnabled = true;
  x.drawImage(IM[u.img], f.cx - pw / 2, f.top - ph * 0.05, pw, ph, 0, 0, c2.width, c2.height);
}
/** Construye la barra de aliados (orden de turnos). */
function buildBar(hs) {
  if (!barImg.complete || !barImg.naturalWidth || !hlImg.complete || !hlImg.naturalWidth) return;
  barHeroes = hs;
  const n = hs.length,
    Lh = 73 + 283 * (n - 1) + 354,
    Wb = 473;
  const tmp = document.createElement("canvas");
  tmp.width = Lh;
  tmp.height = 473;
  const x = tmp.getContext("2d");
  x.drawImage(barImg, 0, 0, 73, 473, 0, 0, 73, 473);
  for (let i = 0; i < n - 1; i++) x.drawImage(barImg, 355, 0, 283, 473, 73 + 283 * i, 0, 283, 473);
  x.drawImage(barImg, 1758, 0, 354, 473, 73 + 283 * (n - 1), 0, 354, 473);
  const bc = $("tbBase");
  bc.width = Wb;
  bc.height = Lh;
  const y = bc.getContext("2d");
  y.setTransform(1, 0, 0, 1, 0, 0);
  y.clearRect(0, 0, Wb, Lh);
  y.translate(Wb, 0);
  y.rotate(Math.PI / 2);
  y.drawImage(tmp, 0, 0);
  const hc = document.createElement("canvas");
  hc.width = 324;
  hc.height = 312;
  const z = hc.getContext("2d");
  z.translate(324, 0);
  z.rotate(Math.PI / 2);
  z.drawImage(hlImg, 0, 0);
  const tb = $("turnbar");
  tb.style.setProperty("--w", (Wb * 0.0158).toFixed(2));
  tb.hidden = false;
  const sl = $("tbSlots");
  sl.replaceChildren();
  barSlots = [];
  barW = Lh;
  hs.forEach((u, i) => {
    const L = 88 + 283 * i,
      b = document.createElement("button");
    b.type = "button";
    b.title = u.name;
    b.style.cssText =
      "left:" +
      (124 / Wb) * 100 +
      "%;top:" +
      ((L + 30) / Lh) * 100 +
      "%;width:" +
      (213 / Wb) * 100 +
      "%;height:" +
      (194 / Lh) * 100 +
      "%";
    const c2 = document.createElement("canvas");
    c2.width = 106;
    c2.height = 97;
    drawFace(c2, u, 0.28);
    b.append(c2);
    b.onclick = () => pickHero(u);
    sl.append(b);
    barSlots.push({ u, b, i });
  });
  const hl = $("tbHl");
  hl.src = hc.toDataURL();
  hl.style.width = (324 / Wb) * 100 + "%";
  hl.style.left = (69 / Wb) * 100 + "%";
  barSig = hs.map((u) => u.img).join();
  fit();
}
function ensureBar() {
  const hs = U.filter((u) => !u.team && !u.summ);
  if (!hs.length) return;
  if (
    barSig !== hs.map((u) => u.img).join() ||
    barHeroes[0] !== hs[0] ||
    barHeroes.length !== hs.length
  )
    buildBar(hs);
}
/** Actualiza la barra de aliados. */
function updateBar() {
  const hl = $("tbHl");
  let on = false;
  for (const s of barSlots) {
    const u = s.u;
    s.b.classList.toggle("dead", !u.alive);
    s.b.classList.toggle("done", !!(u.alive && (u.done || u.pile) && phase === "player"));
    if (sel === u && u.alive) {
      hl.style.top = ((60 + 283 * s.i) / barW) * 100 + "%";
      on = true;
    }
  }
  hl.style.display = on ? "block" : "none";
}
function pickHero(u) {
  if (!u) return;
  if (SAFE && !u.team && !u.npc) {
    safeLead = u;
    sel = u;
    info(u);
    return;
  }
  info(u);
  if (busy || camBusy || phase !== "player" || !u.alive || u.team || u.done || u.pile) return;
  if (mode === "menu" || mode === "inv" || mode === "atk") return;
  sel = u;
  mode = "move";
  reachM = reach(u);
}
/** Panel de ficha del héroe. */
function renderPanel(u, force) {
  if (!u) return;
  const sig = [
    u.name,
    u.lv,
    u.xp,
    u.hp,
    u.mhp,
    eSpd(u),
    uSkl(u),
    eatk(u),
    edef(u),
    emov(u),
    u.pot,
    u.cd,
    u.taunt,
    u.pile,
    u.vamp,
    u.wi,
    u.alive,
  ].join("|");
  if (!force && sig === panelSig) return;
  panelSig = sig;
  drawFace($("cpFace"), u, 0.36);
  $("cpName").textContent = u.name;
  const rl = u.race
    ? ((u.fem ? RNF : RN)[u.race] || RN[u.race] || u.race) +
      (u.race === "elemental" && u.element ? " de " + u.element : "")
    : "";
  const cl = u.cls && CLS[u.cls] ? clsN(u.cls, u) : u.role ? ROLE[u.role] : "";
  $("cpSub").textContent = u.team
    ? u.boss
      ? "Jefe"
      : u.neutral
        ? "Vendedor neutral"
        : "Enemigo"
    : [rl, cl].filter(Boolean).join(" · ");
  const LV =
      (u.team
        ? ""
        : (promoName(u) ? promoName(u) + " · " : "") +
          "Nv " +
          (u.lv || 1) +
          (u.lv >= lvCap(u) ? " MÁX" : " · XP " + (u.xp || 0) + "/" + XPN) +
          " · ") +
      "MOV " +
      emov(u),
    L1 = "ATQ " + eatk(u) + " · DEF " + edef(u) + " · VEL " + eSpd(u) + " · HAB " + uSkl(u),
    L2 = u.team ? "Arma " + KN[kindOf(u)] : wb(u).n + " (" + KN[kindOf(u)] + ")";
  const st = [];
  if (!u.team) st.push("Pociones " + u.pot);
  if (u.pile) st.push("Pila de huesos");
  if (u.vamp) st.push("Vampirismo");
  if (u.taunt > 0) st.push("Provocando (" + u.taunt + ")");
  if (u.cd > 0) st.push("Habilidad en " + u.cd);
  if (!u.team && arm(u).n) st.push(arm(u).n);
  stTxt(u).forEach((x) => st.push(x));
  const box = $("cpStats");
  box.replaceChildren();
  [LV, L1, L2, st.join(" · ")].filter(Boolean).forEach((t) => {
    const d = document.createElement("div");
    d.textContent = t;
    box.append(d);
  });
  const mh = u.pile ? 3 : u.mhp,
    pct = Math.max(0, Math.min(1, u.hp / mh));
  $("cpHp").firstChild.style.width = (1 - pct) * 100 + "%";
  $("cpHpTxt").textContent = Math.max(0, u.hp) + "/" + mh;
}
function uiTick(now) {
  if (now - lastUI < 150) return;
  lastUI = now;
  ensureBar();
  updateBar();
  const du =
      panelU && panelU.alive && now - inspectT < 3500
        ? panelU
        : !SAFE && sel && sel.alive
          ? sel
          : null,
    p = $("cpanel");
  if (du) {
    renderPanel(du, du !== shownU);
    shownU = du;
    p.hidden = false;
  } else {
    p.hidden = true;
    shownU = null;
  }
}
/** Mensaje breve en pantalla. */
function toast(title, lines) {
  const t = $("toast");
  t.replaceChildren();
  const b = document.createElement("b");
  b.textContent = title;
  t.append(b);
  (lines || []).forEach((l) => {
    const d = document.createElement("div");
    d.textContent = l;
    t.append(d);
  });
  t.hidden = false;
  clearTimeout(toastT);
  toastT = setTimeout(() => {
    t.hidden = true;
  }, 4200);
}
function toastAdd(lines) {
  const t = $("toast");
  if (t.hidden) {
    toast("¡Botín!", lines);
    return;
  }
  lines.forEach((l) => {
    const d = document.createElement("div");
    d.textContent = l;
    t.append(d);
  });
  clearTimeout(toastT);
  toastT = setTimeout(() => {
    t.hidden = true;
  }, 4200);
}
// ---------- entrada
/** Celda bajo un punto de la pantalla. */
function tileAt(px, py) {
  px -= camX;
  py -= camY;
  const a = (px - OX) / (TW / 2),
    b = (py - OY - (N * TH) / 2) / (TH / 2),
    X = (a + b) / 2,
    Y = (b - a) / 2,
    c = Math.cos(camA),
    s = Math.sin(camA),
    vx = X * c + Y * s,
    vy = -X * s + Y * c,
    tc = Math.floor(vx + N / 2),
    tr = Math.floor(vy + N / 2);
  return tc >= 0 && tr >= 0 && tc < N && tr < N ? [tc, tr] : null;
}
/** Unidad bajo un punto de la pantalla. */
function unitAtPx(px, py, allow = () => true) {
  const l = U.filter((u) => u.alive && allow(u)).sort((a, b) => ctr(b.c, b.r).y - ctr(a.c, a.r).y);
  for (const u of l) {
    const P = ctr(u.c, u.r),
      im = IM[u.img],
      w = im.width * S,
      h = im.height * S;
    if (px > P.x - w / 2 && px < P.x + w / 2 && py > P.y + 16 - h && py < P.y + 16) {
      // Las estructuras del campamento solo cuentan donde tienen dibujo (no en el aire vacío de su recuadro).
      if (isBld(u)) {
        const m = bldMask(im);
        if (m && !bldSolid(m, (px - (P.x - w / 2)) / S, (py - (P.y + 16 - h)) / S)) continue;
      }
      return u;
    }
  }
  return null;
}
/** ¿Es una estructura del campamento (tienda, carreta...)? */
const isBld = (u) => SAFE && u.npc && (BLDG[u.role] || LOCS[u.role]);
/** Máscara y silueta de un sprite de estructura (se calcula una vez por imagen). */
const _bmask = new WeakMap();
function bldMask(im) {
  let m = _bmask.get(im);
  if (m || !im.complete || !im.width) return m;
  const c = document.createElement("canvas");
  c.width = im.width;
  c.height = im.height;
  const x = c.getContext("2d");
  x.drawImage(im, 0, 0);
  const sil = document.createElement("canvas");
  sil.width = im.width;
  sil.height = im.height;
  const y = sil.getContext("2d");
  y.drawImage(im, 0, 0);
  y.globalCompositeOperation = "source-in";
  y.fillStyle = "#ffd75a";
  y.fillRect(0, 0, sil.width, sil.height);
  m = { data: x.getImageData(0, 0, c.width, c.height).data, w: c.width, h: c.height, sil };
  _bmask.set(im, m);
  return m;
}
/** ¿Hay dibujo (alfa) en ese punto del sprite? Mira también un margen de 6 px para ser permisivo con el dedo. */
function bldSolid(m, ix, iy) {
  for (let dy = -6; dy <= 6; dy += 6)
    for (let dx = -6; dx <= 6; dx += 6) {
      const X = Math.round(ix + dx),
        Y = Math.round(iy + dy);
      if (X >= 0 && Y >= 0 && X < m.w && Y < m.h && m.data[(Y * m.w + X) * 4 + 3] > 40) return true;
    }
  return false;
}
/** Estructura bajo el puntero (para resaltar su silueta). */
let campHot = null;
const info = (u) => {
  panelU = u;
  inspectT = performance.now();
  infoText(u);
};
const infoText = (u) =>
  ($("info").textContent =
    u.name +
    (u.leader ? " 👑" : "") +
    (u.team ? "" : " · Nv " + (u.lv || 1)) +
    " · PV " +
    u.hp +
    "/" +
    u.mhp +
    " · Ataque " +
    eatk(u) +
    " · Defensa " +
    edef(u) +
    " · VEL " +
    eSpd(u) +
    " · HAB " +
    uSkl(u) +
    " · Mov " +
    emov(u) +
    " · Arma " +
    KN[kindOf(u)] +
    (u.team ? "" : " · " + wb(u).n + " · Pociones " + u.pot) +
    (u.race
      ? " · " +
        ((u.fem ? RNF : RN)[u.race] || RN[u.race] || u.race) +
        (u.race === "elemental" && u.element ? " de " + u.element : "")
      : "") +
    (u.vamp ? " · Vampirismo" : "") +
    (!u.team && !u.npc && !u.summ ? " · Ánimo " + (u.animo == null ? 70 : u.animo) : "") +
    (u.pile ? " · Pila de huesos" : "") +
    (u.cls && CLS[u.cls] ? " · " + clsN(u.cls, u) : "") +
    (u.role && ROLE[u.role] ? " · " + ROLE[u.role] : "") +
    (u.pas ? " · " + u.pas : "") +
    (u.team || !u.pers
      ? ""
      : " · " +
        gn(u, u.pers) +
        (u.trade && u.trade !== "none" ? " · " + TRN[u.trade] : "") +
        (u.mor ? " · Moral " + (u.mor > 0 ? "+" : "") + u.mor : "")) +
    (u.npc ? "" : " · Afin. " + AFFN[affOf(u)]) +
    (u.beasts && bcur(u) ? " · Bestia: " + bname(bcur(u)) + (bcur(u).dead ? " (caída)" : "") : ""));
/** Estado del toque/arrastre actual. */
let down = null;
cv.addEventListener("pointerdown", (e) => {
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (ptrs.size === 2) {
    const [p, q] = [...ptrs.values()];
    pinch = { d: Math.hypot(p.x - q.x, p.y - q.y) || 1, z: camZ };
    if (down) down.moved = true;
  } else if (ptrs.size === 1)
    down = { x: e.clientX, y: e.clientY, lastX: e.clientX, lastY: e.clientY, moved: false };
  try {
    cv.setPointerCapture(e.pointerId);
  } catch (_) {}
});
cv.addEventListener("pointermove", (e) => {
  if (ptrs.has(e.pointerId)) ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (ptrs.size >= 2 && pinch) {
    const [p, q] = [...ptrs.values()],
      d = Math.hypot(p.x - q.x, p.y - q.y),
      R = cv.getBoundingClientRect();
    zoomAt(
      (((p.x + q.x) / 2 - R.left) * W) / R.width,
      (((p.y + q.y) / 2 - R.top) * H) / R.height,
      (pinch.z * d) / pinch.d,
    );
    return;
  }
  if (!down || ptrs.size > 1) return;
  const dx = e.clientX - down.lastX,
    dy = e.clientY - down.lastY;
  if (!down.moved && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 7) down.moved = true;
  if (down.moved) {
    const R = cv.getBoundingClientRect();
    camX += (dx * W) / R.width / camZ;
    camY += (dy * H) / R.height / camZ;
    clampCam();
    floorDirty = true;
  }
  down.lastX = e.clientX;
  down.lastY = e.clientY;
});
cv.addEventListener("pointerup", async (ev) => {
  ptrs.delete(ev.pointerId);
  if (ptrs.size < 2) pinch = null;
  if (!down) return;
  const moved = down.moved;
  down = null;
  if (moved) return;
  if (busy || camBusy || phase !== "player") return;
  const R = cv.getBoundingClientRect(),
    px = (((ev.clientX - R.left) * W) / R.width - W / 2) / camZ + W / 2,
    py = (((ev.clientY - R.top) * H) / R.height - H / 2) / camZ + H / 2;
  let t = tileAt(px, py),
    u = t ? at(t[0], t[1]) : null;
  // Durante el movimiento se seleccionan casillas, no sprites que se crucen visualmente.
  // Al elegir objetivo, solo responden las unidades resaltadas como objetivos válidos.
  const su =
    mode === "move"
      ? null
      : mode === "atk"
        ? unitAtPx(px, py, (x) => tg.includes(x))
        : unitAtPx(px, py);
  // v107: manda la casilla tocada; el dibujo solo cuenta si la casilla está vacía (o al elegir objetivo)
  if (su && (!u || (mode === "atk" && su !== u && !tg.includes(u)))) ((u = su), (t = [u.c, u.r]));
  if (u) info(u);
  if (mode === "menu" || mode === "inv") return;
  if (mode === "atk") {
    if (u && tg.includes(u)) {
      busy = true;
      if (forgeOn) {
        const s0 = sel;
        forgeOn = false;
        pactOn = false;
        necroSk = null;
        tg = [];
        await doForge(s0, u);
        busy = false;
        finish(s0);
        return;
      }
      if (necroSk) {
        const s0 = sel,
          k0 = necroSk;
        necroSk = null;
        tg = [];
        if (k0 === "ride") {
          RIDE = { u: s0, t: u };
          busy = false;
          mode = "move";
          reachM = reach(s0);
          $("info").textContent =
            "Toca la casilla de destino: " + u.name + " viaja contigo (Cancelar para volver).";
          return;
        }
        if (k0 === "steal") await doSteal(s0, u);
        else if (["bext", "conf", "rob", "jest"].includes(k0)) await doBard(s0, u, k0);
        else await doNecroMagic(s0, u, k0);
        busy = false;
        if (!checkEnd()) finish(s0);
        return;
      }
      if (pactOn) {
        const s0 = sel;
        pactOn = false;
        tg = [];
        const A0 = ctr(s0.c, s0.r),
          B0 = ctr(u.c, u.r);
        s0.face = dv(A0, B0).s;
        u.face = -s0.face;
        s0.cd = SKCD;
        await healAnim(s0, u, A0, B0, true);
        busy = false;
        if (!checkEnd()) finish(s0);
        return;
      }
      const s = sel,
        sk0 = skillOn,
        sk = sk0 && !s.healer;
      skillOn = false;
      tg = [];
      if (sk) s.cd = SKCD;
      if (sk0) await showCutIn(s);
      if (typeof elegirElemento === "function") if (u.team !== s.team) await elegirElemento(s); // v102: doble elemento (raza + Luz de clase)
      await strike(s, u, false, sk ? SKM : 1);
      busy = false;
      if (!checkEnd()) finish(s);
      return;
    }
    if (u === sel) openMenu(sel);
    return;
  }
  if (mode === "move") {
    if (
      RIDE &&
      t &&
      reachM &&
      reachM.has(t[0] + "," + t[1]) &&
      !U.some((z) => z.alive && z.c === t[0] && z.r === t[1] && z !== RIDE.u)
    ) {
      await doRide(t);
      return;
    }
    if (t && reachM.has(t[0] + "," + t[1]) && (!u || u === sel)) {
      const s = sel,
        p = pathTo(reachM, t[0], t[1]);
      reachM = null;
      busy = true;
      if (p.length) await moveU(s, p);
      busy = false;
      openMenu(s);
      return;
    }
    if (u && !u.team && !u.done) {
      sel = u;
      reachM = reach(u);
      return;
    }
    sel = null;
    inspectT = 0;
    mode = null;
    reachM = null;
    return;
  }
  if (u && !u.team && !u.done) {
    sel = u;
    mode = "move";
    reachM = reach(u);
  }
});
cv.addEventListener("pointercancel", (e) => {
  ptrs.delete(e.pointerId);
  pinch = null;
  down = null;
});

$("cancel").onclick = () => {
  if (busy) return;
  if (mode === "atk" || mode === "inv") {
    skillOn = false;
    forgeOn = false;
    pactOn = false;
    necroSk = null;
    tg = [];
    showMain(sel);
  } else if (mode === "menu") return;
  else if (RIDE) {
    RIDE = null;
    reachM = null;
    showMain(sel);
  } else {
    sel = null;
    inspectT = 0;
    mode = null;
    reachM = null;
  }
};
$("end").onclick = () => {
  if (!busy && !camBusy) endTurn();
};
