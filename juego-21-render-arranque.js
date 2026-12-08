/* ============================================================================
 * juego-21-render-arranque.js  ·  Dibujo y arranque
 * ----------------------------------------------------------------------------
 * Dibujo del suelo/unidades/efectos, bucle principal, precarga y arranque.
 *
 * Forma parte del juego (juego.html). Los archivos juego-NN-*.js se cargan EN
 * ORDEN y comparten el mismo ámbito global: lo declarado en uno se puede usar
 * en los siguientes (y las funciones, en cualquiera una vez cargado todo).
 *
 * Declaraciones de este archivo:
 *   bgC, buildBg, CRN, cor, pathP, drawFloor, poly, tmp, FOOT, drawBones, opaqueBoxCache, trimImgCache, footOfCache, opaqueBox, trimImg, footOf, spr, drawProp, drawU, ADD, drawFx, last, fpsEl, moveThreatCache, depthList, refreshMoveThreats, syncMoveThreatsIfNeeded, frame
 * ============================================================================ */
// ---------- render
let bgC, vigC;
const TL = [];
const floorC = document.createElement("canvas");
floorC.width = W;
floorC.height = H;
const floorCtx = floorC.getContext("2d");
let floorDirty = true;
/** Construye el fondo del tablero. */
function buildBg() {
  vigC = document.createElement("canvas");
  vigC.width = W;
  vigC.height = H;
  const v = vigC.getContext("2d"),
    gr = v.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.85);
  gr.addColorStop(0, "rgba(0,0,0,0)");
  gr.addColorStop(1, "rgba(0,0,0,.35)");
  v.fillStyle = gr;
  v.fillRect(0, 0, W, H);
  for (let c = 0; c < N; c++)
    for (let r = 0; r < N; r++)
      TL.push({
        c,
        r,
        sh: rnd(0.9, 1.12),
        sp: Array.from({ length: 36 }, () => ({
          u: rnd(-0.5, 0.5),
          v: rnd(-0.5, 0.5),
          d: Math.random() < 0.5,
        })),
      });
}
const CRN = [
  [-0.5, -0.5],
  [0.5, -0.5],
  [0.5, 0.5],
  [-0.5, 0.5],
];
const cor = (c, r, k = 1) =>
  CRN.map(([u, v]) => proj(c + 0.5 - N / 2 + u * k, r + 0.5 - N / 2 + v * k));
function pathP(p, ctx = g) {
  ctx.beginPath();
  ctx.moveTo(p[0].x, p[0].y);
  for (let i = 1; i < 4; i++) ctx.lineTo(p[i].x, p[i].y);
  ctx.closePath();
}
/** Dibuja el suelo isométrico. */
function drawFloor(ctx = g) {
  if (SAFE) return;
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = "rgba(20,12,8,.30)";
  for (const t of TL) {
    pathP(cor(t.c, t.r), ctx);
    ctx.stroke();
  }
}
function poly(c, r, col, st, a) {
  pathP(cor(c, r, 0.94));
  g.globalAlpha = a;
  g.fillStyle = col;
  g.fill();
  g.globalAlpha = 1;
  g.lineWidth = 2.5;
  g.strokeStyle = st;
  g.stroke();
}
const tmp = document.createElement("canvas"),
  t2 = tmp.getContext("2d");
const FOOT = {};
function drawBones(x, y, al) {
  g.save();
  g.globalAlpha = al;
  g.translate(x, y);
  g.lineCap = "round";
  const bone = (x1, y1, x2, y2) => {
    g.strokeStyle = "#2a2118";
    g.lineWidth = 10;
    g.beginPath();
    g.moveTo(x1, y1);
    g.lineTo(x2, y2);
    g.stroke();
    g.strokeStyle = "#eadfc4";
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(x1, y1);
    g.lineTo(x2, y2);
    g.stroke();
    g.fillStyle = "#eadfc4";
    for (const [px, py] of [
      [x1, y1],
      [x2, y2],
    ]) {
      g.beginPath();
      g.arc(px, py, 5, 0, 6.3);
      g.fill();
    }
  };
  bone(-34, -6, 20, -14);
  bone(-24, -14, 28, -4);
  bone(-38, -2, -6, -20);
  bone(12, -6, 38, -2);
  bone(-14, -4, 16, -22);
  g.strokeStyle = "#eadfc4";
  g.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    g.beginPath();
    g.arc(4 + i * 7, -16, 11 - i, 3.3, 6.1);
    g.stroke();
  }
  g.fillStyle = "#2a2118";
  g.beginPath();
  g.arc(-6, -30, 14, 0, 6.3);
  g.fill();
  g.fillStyle = "#f0e6cf";
  g.beginPath();
  g.arc(-6, -30, 12, 0, 6.3);
  g.fill();
  g.fillRect(-13, -24, 14, 10);
  g.fillStyle = "#2a2118";
  g.beginPath();
  g.arc(-11, -31, 3.2, 0, 6.3);
  g.arc(-1, -31, 3.2, 0, 6.3);
  g.fill();
  g.fillRect(-9, -20, 2, 5);
  g.fillRect(-5, -20, 2, 5);
  g.restore();
}
const opaqueBoxCache = new WeakMap();
const trimImgCache = new WeakMap();
const footOfCache = new WeakMap();

/** Caja de píxeles no transparentes de una imagen. */
function opaqueBox(im, th) {
  if (!im || !im.width || !im.height) return null;
  const cached = opaqueBoxCache.get(im);
  if (cached && cached.th === th) return cached.box;

  const c = document.createElement("canvas");
  c.width = im.width;
  c.height = im.height;
  const x = c.getContext("2d", { willReadFrequently: true });
  x.drawImage(im, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height).data;

  let x0 = c.width,
    x1 = -1,
    y0 = c.height,
    y1 = -1;
  for (let y = 0; y < c.height; y++) {
    const rowOffset = y * c.width * 4;
    for (let xx = 0; xx < c.width; xx++) {
      if (d[rowOffset + xx * 4 + 3] > th) {
        if (xx < x0) x0 = xx;
        if (xx > x1) x1 = xx;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  }

  const box = x1 < 0 ? null : { x0, x1, y0, y1, d, w: c.width, h: c.height };
  opaqueBoxCache.set(im, { th, box });
  return box;
}

/** Recorta los bordes transparentes de una imagen. */
function trimImg(im) {
  if (!im) return im;
  if (trimImgCache.has(im)) return trimImgCache.get(im);

  const b = opaqueBox(im, 8);
  if (!b) {
    trimImgCache.set(im, im);
    return im;
  }

  const c = document.createElement("canvas");
  c.width = b.x1 - b.x0 + 1;
  c.height = b.y1 - b.y0 + 1;
  c.getContext("2d").drawImage(im, -b.x0, -b.y0);

  trimImgCache.set(im, c);
  return c;
}

/** Punto de apoyo (pies) de un sprite. */
function footOf(im) {
  if (!im) return null;
  if (footOfCache.has(im)) return footOfCache.get(im);

  const b = opaqueBox(im, 40);
  if (!b) {
    footOfCache.set(im, null);
    return null;
  }

  const y0 = Math.max(b.y0, b.y1 - Math.round(b.h * 0.12));
  let mn = b.w,
    mx = 0;

  for (let y = y0; y <= b.y1; y++) {
    const rowOffset = y * b.w * 4;
    for (let xx = 0; xx < b.w; xx++) {
      if (b.d[rowOffset + xx * 4 + 3] > 40) {
        if (xx < mn) mn = xx;
        if (xx > mx) mx = xx;
      }
    }
  }

  const res = mx < mn ? null : { cx: (mn + mx) / 2 - b.w / 2, hw: (mx - mn) / 2 };
  footOfCache.set(im, res);
  return res;
}
function spr(im, x, y, rot, sx, sy, al, tint, ta, pv, mg) {
  const m = (mg || 0) * S,
    w = im.width * S,
    h = im.height * S,
    py = (pv || 0) * (h - 2 * m);
  g.save();
  g.translate(x, y + 16 - py);
  g.rotate(rot);
  g.scale(sx, sy);
  g.globalAlpha = al;
  g.drawImage(im, -w / 2, -h + m + py, w, h);
  if (tint && ta > 0) {
    tmp.width = im.width;
    tmp.height = im.height;
    t2.drawImage(im, 0, 0);
    t2.globalCompositeOperation = "source-atop";
    t2.fillStyle = "rgb(" + tint + ")";
    t2.fillRect(0, 0, tmp.width, tmp.height);
    g.globalAlpha = al * Math.min(1, ta);
    g.drawImage(tmp, -w / 2, -h + m + py, w, h);
  }
  g.restore();
}

/** Dibuja un prop. */
function drawProp(p) {
  if (p.kind === "chest" && p.used) return;
  const im = IM["prop_" + p.kind];
  if (!im) return;
  const P = ctr(p.c, p.r),
    w = im.width * p.scale * (TW / 180),
    h = im.height * p.scale * (TW / 180);
  g.save();
  if (p.kind === "rune" && p.used) g.globalAlpha = 0.28;

  g.imageSmoothingEnabled = false;
  g.drawImage(im, P.x - w / 2, P.y + 22 - h, w, h);
  g.restore();
}
/** Dibuja una unidad. */
function drawU(u, now) {
  const P = ctr(u.c, u.r),
    im = IM[u.img],
    w = im.width * S,
    h = im.height * S,
    rest = u.alive && !u.done && !u.lift && u.scx === 1 && u.scy === 1 && u.rot === 0 && !u.tint,
    br = rest && !u.rig ? Math.sin(now / 540 + u.ph * 3) : 0,
    iv = 1 + 0.016 * br,
    ivx = 1 - 0.006 * br,
    x = P.x + u.ox + u.shx,
    y = P.y + u.oy - u.lift;
  // Edificios del campamento: se vuelven translúcidos si hay alguien detrás (para no perder de vista a los personajes).
  if (SAFE && u.npc && (BLDG[u.role] || LOCS[u.role])) {
    let target = 1;
    for (const o of U) {
      if (o === u || !o.alive || (o.npc && (BLDG[o.role] || LOCS[o.role]))) continue;
      const Q = ctr(o.c, o.r);
      if (Q.y < P.y + 16 && Math.abs(Q.x - P.x) < w * 0.5 && Q.y > P.y + 16 - h) {
        target = 0.35;
        break;
      }
    }
    u._fade = (u._fade === undefined ? 1 : u._fade) + (target - (u._fade === undefined ? 1 : u._fade)) * 0.15;
  }
  g.save();
  g.globalAlpha = u.alpha * (1 - Math.min(0.6, u.lift / 120));
  if (u === sel) {
    g.strokeStyle = "rgba(255,215,90," + (0.6 + 0.3 * Math.sin(now / 150)) + ")";
    g.lineWidth = 3;
    g.beginPath();
    g.ellipse(P.x, P.y + 8, w * 0.38, 14, 0, 0, 6.3);
    g.stroke();
  }
  g.restore();
  let si = im,
    mg = 0;
  if (u.rig) {
    const hot = now < u.hot,
      st = Math.floor(now / (hot ? 33.333 : 100));
    if (hot || u.rkey !== st) {
      renderRig(u, now, hot);
      u.rkey = st;
    }
    si = u.rc;
    mg = MG;
  }
  drawBeast(u, P, now);
  // Silueta dorada de la estructura elegida o bajo el puntero (campamento).
  if (isBld(u) && (u === campHot || now - (u._tap || 0) < 900)) {
    const m = bldMask(im);
    if (m) {
      g.save();
      g.imageSmoothingEnabled = false;
      g.globalAlpha = 0.75 + 0.25 * Math.sin(now / 130);
      for (const [ox, oy] of [[-3,0],[3,0],[0,-3],[0,3],[-2,-2],[2,-2],[-2,2],[2,2]])
        g.drawImage(m.sil, x - w / 2 + ox, y + 16 - h + oy, w, h);
      g.restore();
    }
  }
  if (u.pile) drawBones(P.x + u.ox, P.y + 16 + u.oy, u.alpha);
  else
    spr(
      si,
      x,
      y,
      u.rot,
      u.scx * ivx,
      u.scy * iv,
      u.alpha * (u.done && u.alive ? 0.55 : 1) * (u._fade === undefined ? 1 : u._fade),
      u.tint && u.tint.c,
      u.tint && u.tint.a,
      u.pv,
      mg,
    );
  // v102: efectos de raza animados del personaje (llamas, chispas, vapor frío)
  if (u.img === "custom" && !u.pile && typeof dibujarFxRaza === "function")
    dibujarFxRaza(u, x, y, u.scx * ivx, u.scy * iv, now, u.alpha * (u.done && u.alive ? 0.55 : 1) * (u._fade === undefined ? 1 : u._fade));
  // v104: llamas animadas de Fray Lazarus (juego-25)
  if (u.img === "h8" && !u.pile && typeof dibujarLlamasH8 === "function")
    dibujarLlamasH8(u, x, y, u.scx * ivx, u.scy * iv, now, u.alpha * (u.done && u.alive ? 0.55 : 1) * (u._fade === undefined ? 1 : u._fade));
  if (u.npc && u.alive) {
    if (!u.sinCartel) {
    g.save();
    g.globalAlpha = 1;
    g.font = "bold 15px Georgia";
    g.textAlign = "center";
    g.lineWidth = 4;
    g.strokeStyle = "#000";
    g.fillStyle = u.tagc || "#ffe9a8";
    // v107: en Brasa el nombre va sobre la fachada, con fondo oscuro, para que no se confunda de edificio
    const enFachada = typeof PUEBLO !== "undefined" && PUEBLO && LOCS[u.role];
    const ty = Math.max(18, enFachada ? P.y + 16 - h * 0.42 : P.y + 16 - h - 8);
    if (enFachada) {
      const tw = g.measureText(u.name).width + 14;
      g.fillStyle = "rgba(10,8,12,.72)";
      g.beginPath();
      g.roundRect(P.x - tw / 2, ty - 15, tw, 21, 6);
      g.fill();
      g.fillStyle = u.tagc || "#ffe9a8";
    }
    g.strokeText(u.name, P.x, ty);
    g.fillText(u.name, P.x, ty);
    g.restore();
    }
  } else if (u.alive) {
    const bw = u.boss ? 100 : 60,
      bx = P.x - bw / 2 + u.ox * 0.5,
      by = P.y + 16 - (u.pile ? 46 : h) - 10 + u.oy * 0.5 - u.lift;
    g.fillStyle = "#000";
    g.fillRect(bx - 1, by - 1, bw + 2, 8);
    g.fillStyle = "#3a1410";
    g.fillRect(bx, by, bw, 6);
    g.fillStyle = u.neutral ? "#e6c84a" : u.team ? "#d0453a" : "#58c26a";
    g.fillRect(bx, by, (bw * Math.max(0, u.hp)) / (u.pile ? 3 : u.mhp), 6);
    if (u.talk) {
      g.save();
      g.font = "15px sans-serif";
      g.textAlign = "left";
      g.fillStyle = "#fff";
      g.fillText("💬", bx + bw + 4, by + 9);
      g.restore();
    }
    drawTags(u, bx + bw + (u.talk ? 24 : 6), by - 3);
    if (u.boss) {
      g.font = "bold 15px Georgia";
      g.textAlign = "center";
      g.fillStyle = "#e6b8ff";
      g.strokeStyle = "#000";
      g.lineWidth = 3;
      g.strokeText(u.name.toUpperCase(), P.x, by - 5);
      g.fillText(u.name.toUpperCase(), P.x, by - 5);
    }
    if (u.taunt > 0) {
      g.save();
      g.globalAlpha = 1;
      g.font = "bold 13px Georgia";
      g.textAlign = "center";
      g.lineWidth = 3;
      g.strokeStyle = "#000";
      g.fillStyle = "#ff7a66";
      const tx0 = "¡PROVOCA! (" + u.taunt + ")",
        ty0 = by - (u.boss ? 24 : 9);
      g.strokeText(tx0, P.x, ty0);
      g.fillText(tx0, P.x, ty0);
      g.restore();
    }
    if (mode === "atk" && sel && !forgeOn && tg.includes(u) && u.team !== sel.team) {
      const bd = band(sel, dist(sel, u));
      g.save();
      g.globalAlpha = 1;
      g.font = "bold 14px Georgia";
      g.textAlign = "center";
      g.lineWidth = 3;
      g.strokeStyle = "#000";
      g.fillStyle = bd.q === "Máx" ? "#9dffb8" : bd.q === "Medio" ? "#ffd34d" : "#ff8a7a";
      const tx = bd.q + " ×" + bd.mul + (bd.miss ? " · falla 40%" : ""),
        ty = by - (u.boss ? 24 : 9);
      g.strokeText(tx, P.x, ty);
      g.fillText(tx, P.x, ty);
      g.restore();
    }
  }
}
const ADD = new Set([
  "sp",
  "bsp",
  "bolt",
  "cr",
  "pil",
  "rune",
  "orb",
  "cx",
  "spd",
  "m",
  "ring",
  "ln",
]);
/** Dibuja los efectos activos. */
function drawFx(f, dt) {
  const k = f.a / f.l;
  g.globalCompositeOperation = ADD.has(f.t) ? "lighter" : "source-over";
  switch (f.t) {
    case "p":
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.vy += 260 * dt;
      g.globalAlpha = 1 - k;
      g.fillStyle = f.col;
      g.fillRect(f.x, f.y, f.sz, f.sz);
      break;
    case "g":
      spr(f.im, f.x, f.y, f.rot, f.sx, f.sy, 0.5 * (1 - k), f.c, 1, f.pv, f.mg);
      break;
    case "ring": {
      const e = f.inv ? 1 - k : 1 - Math.pow(1 - k, 3);
      g.globalAlpha = f.inv ? k : 1 - k;
      g.strokeStyle = "rgb(" + f.c + ")";
      g.lineWidth = f.w * (f.inv ? k : 1 - k) + 1;
      g.beginPath();
      g.ellipse(f.x, f.y, f.r * e, f.r * e * 0.5, 0, 0, 6.3);
      g.stroke();
      break;
    }
    case "cr": {
      const hd = Math.min(1, k / 0.4),
        tl = Math.max(0, (k - 0.3) / 0.7),
        n = 14;
      if (hd <= tl) break;
      g.strokeStyle = f.col;
      g.lineCap = "round";
      for (let i = 0; i < n; i++) {
        const t0 = tl + ((hd - tl) * i) / n,
          t1 = tl + ((hd - tl) * (i + 1)) / n,
          a0 = f.a0 + (f.a1 - f.a0) * t0,
          a1 = f.a0 + (f.a1 - f.a0) * t1;
        g.globalAlpha = ((i + 1) / n) * (1 - Math.max(0, (k - 0.5) / 0.5));
        g.lineWidth = (f.w * (i + 1)) / n + 1;
        g.beginPath();
        g.arc(f.x, f.y, f.rad, a0, a1, a1 < a0);
        g.stroke();
      }
      break;
    }
    case "pil": {
      const al = Math.sin(Math.PI * Math.min(1, k)),
        w = f.w * (1 - 0.3 * k),
        gr = g.createLinearGradient(0, f.y - f.h, 0, f.y);
      gr.addColorStop(0, "rgba(" + f.c + ",0)");
      gr.addColorStop(0.7, "rgba(" + f.c + "," + al * 0.8 + ")");
      gr.addColorStop(1, "rgba(" + f.c + "," + al + ")");
      g.fillStyle = gr;
      g.fillRect(f.x - w / 2, f.y - f.h, w, f.h);
      g.fillStyle = "rgba(255,255,255," + al * 0.6 + ")";
      g.fillRect(f.x - w / 6, f.y - f.h, w / 3, f.h);
      break;
    }
    case "rune": {
      g.globalAlpha = Math.min(1, k * 5) * (1 - Math.max(0, (k - 0.7) / 0.3));
      g.strokeStyle = "rgb(" + f.c + ")";
      g.lineWidth = 3;
      g.save();
      g.translate(f.x, f.y);
      g.scale(1, 0.5);
      g.rotate(f.a * 2.2);
      g.beginPath();
      g.arc(0, 0, f.r, 0, 6.3);
      g.stroke();
      g.beginPath();
      g.arc(0, 0, f.r * 0.72, 0, 6.3);
      g.stroke();
      for (let i = 0; i < 8; i++) {
        const a = i * 0.785,
          b = (i + 3) * 0.785;
        g.beginPath();
        g.moveTo(Math.cos(a) * f.r * 0.72, Math.sin(a) * f.r * 0.72);
        g.lineTo(Math.cos(b) * f.r * 0.72, Math.sin(b) * f.r * 0.72);
        g.stroke();
      }
      g.restore();
      break;
    }
    case "orb": {
      const gr = g.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
      gr.addColorStop(0, "rgba(255,255,255,.95)");
      gr.addColorStop(0.4, "rgba(" + f.c + ",.7)");
      gr.addColorStop(1, "rgba(" + f.c + ",0)");
      g.fillStyle = gr;
      g.fillRect(f.x - f.r, f.y - f.r, f.r * 2, f.r * 2);
      break;
    }
    case "cx": {
      const s = f.s * (0.6 + 0.6 * Math.min(1, k * 3)),
        al = 1 - k;
      g.fillStyle = "rgba(" + f.c + "," + al + ")";
      g.fillRect(f.x - s * 0.09, f.y - s * 0.5, s * 0.18, s);
      g.fillRect(f.x - s * 0.32, f.y - s * 0.25, s * 0.64, s * 0.16);
      g.fillStyle = "rgba(255,255,255," + al + ")";
      g.fillRect(f.x - s * 0.04, f.y - s * 0.5, s * 0.08, s);
      break;
    }
    case "spd":
      g.globalAlpha = 1 - k;
      g.strokeStyle = f.col;
      g.lineWidth = 3;
      for (const an of f.ans) {
        const r0 = 20 + k * 50,
          r1 = r0 + 40 * (1 - k);
        g.beginPath();
        g.moveTo(f.x + Math.cos(an) * r0, f.y + Math.sin(an) * r0);
        g.lineTo(f.x + Math.cos(an) * r1, f.y + Math.sin(an) * r1);
        g.stroke();
      }
      break;
    case "m":
      if (f.a < 0) break;
      {
        const kk = f.a / f.l;
        g.globalAlpha = Math.sin(3.14 * kk);
        g.fillStyle = f.col;
        g.fillRect(
          f.x1 + (f.x2 - f.x1) * kk + Math.sin(kk * 9 + f.ph) * 14 - 2,
          f.y1 + (f.y2 - f.y1) * kk - Math.sin(kk * 3.14) * 40 - 2,
          5,
          5,
        );
      }
      break;
    case "ch": {
      if (f.a < 0) break;
      const ext = k < 0.45 ? k / 0.45 : k < 0.7 ? 1 : 1 - ((k - 0.7) / 0.3) * 0.9,
        dx = f.x2 - f.x1,
        dy = f.y2 - f.y1,
        L = Math.hypot(dx, dy),
        nx = -dy / L,
        ny = dx / L;
      for (let i = 0; i <= 18; i++) {
        const t = (i / 18) * ext,
          wv =
            Math.sin(t * 9 + f.a * 26) *
            18 *
            (1 - t) *
            (k < 0.45 ? 1 : 0.5) *
            Math.sin(Math.PI * Math.min(1, ext));
        g.fillStyle = i % 2 ? "#aab2bd" : "#6c7480";
        g.fillRect(f.x1 + dx * t + nx * wv - 4, f.y1 + dy * t + ny * wv - 3, 8, 6);
      }
      break;
    }
    case "crk": {
      g.globalAlpha = 1 - k * k;
      const e = Math.min(1, k * 6);
      for (const [an, ln] of f.ls) {
        let x = f.x,
          y = f.y;
        g.beginPath();
        g.moveTo(x, y);
        for (let j = 1; j <= 4; j++) {
          const aa = an + Math.sin(j * 5 + an * 9) * 0.35;
          x += ((Math.cos(aa) * ln) / 4) * e;
          y += ((Math.sin(aa) * ln) / 4) * e * 0.5;
          g.lineTo(x, y);
        }
        g.strokeStyle = "#ff8a2a";
        g.lineWidth = 4;
        g.stroke();
        g.strokeStyle = "#120a06";
        g.lineWidth = 1.5;
        g.stroke();
      }
      break;
    }

    case "boo": {
      g.save();
      g.translate(f.x, f.y);
      g.rotate(f.rot);
      g.globalAlpha = 1;
      g.lineCap = "round";
      g.lineJoin = "round";
      const arm = () => {
        g.beginPath();
        g.moveTo(-26, -22);
        g.lineTo(8, 0);
        g.lineTo(-26, 22);
      };
      arm();
      g.strokeStyle = "#1c120d";
      g.lineWidth = 16;
      g.stroke();
      arm();
      g.strokeStyle = "#9a6a3a";
      g.lineWidth = 10;
      g.stroke();
      g.fillStyle = "#7dffe0";
      for (const [x, y] of [
        [-19, -15],
        [-7, -7],
        [7, 0],
        [-7, 7],
        [-19, 15],
      ])
        g.fillRect(x - 2, y - 2, 4, 4);
      g.restore();
      break;
    }
    case "ln":
      g.globalAlpha = 1 - k;
      g.strokeStyle = f.col;
      g.lineWidth = 5 * (1 - k) + 1;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(f.x1, f.y1);
      g.lineTo(f.x2, f.y2);
      g.stroke();
      break;
    case "arw": {
      g.save();
      g.translate(f.x, f.y);
      g.rotate(f.ang);
      g.globalAlpha = 1;
      g.fillStyle = "#7a5a3a";
      g.fillRect(-34, -1.5, 44, 3);
      g.fillStyle = "#e8eef5";
      g.beginPath();
      g.moveTo(10, -5);
      g.lineTo(23, 0);
      g.lineTo(10, 5);
      g.closePath();
      g.fill();
      g.fillStyle = "#d94a3a";
      g.fillRect(-36, -4, 8, 3);
      g.fillRect(-36, 1, 8, 3);
      g.restore();
      break;
    }
    case "amb":
    case "smoke":
    case "campfire":
    case "sp":
    case "bsp":
    case "fb":
    case "boom":
    case "pyre":
    case "shard":
    case "icex":
    case "bolt":
      drawElem(f, k, g);
      break;
    case "f":
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.vy += 700 * dt;
      f.r += f.vr * dt;
      g.save();
      g.translate(f.x, f.y);
      g.rotate(f.r);
      g.globalAlpha = 1 - k * k;
      g.drawImage(
        f.im,
        f.sx,
        f.sy,
        f.sw,
        f.sh,
        (-f.sw * S) / 2,
        (-f.sh * S) / 2,
        f.sw * S,
        f.sh * S,
      );
      g.restore();
      break;
  }
  g.globalAlpha = 1;
  g.globalCompositeOperation = "source-over";
}
let last = performance.now(),
  lastDraw = 0,
  fpsWindow = last,
  fpsFrames = 0;
const fpsEl = $("fps");
let moveThreatCache = [],
  moveThreatKey = "";
const depthList = [];
/** Recalcula las celdas amenazadas. */
function refreshMoveThreats() {
  moveThreatCache.length = 0;
  if (!sel || mode !== "move") return;
  const maxDist = emov(sel) + erng(sel);
  for (let i = 0; i < U.length; i++) {
    const u = U[i];
    if (u && u.alive && u.team && !u.neutral && dist(u, sel) <= maxDist) moveThreatCache.push(u);
  }
}
// Se refresca solo si cambia la selección, el modo, el turno o la posición/estado de las unidades
function syncMoveThreatsIfNeeded() {
  const stateSig =
    mode +
    "|" +
    (sel ? sel.c + "," + sel.r : "") +
    "|" +
    turn +
    "|" +
    U.map((u) => (u.alive ? u.c + "," + u.r : "x")).join(";");
  if (stateSig !== moveThreatKey) {
    moveThreatKey = stateSig;
    refreshMoveThreats();
  }
}
/** Bucle principal: actualiza y dibuja cada cuadro. */
function frame(now) {
  const frameMs = 1000 / 30;
  if (lastDraw && now - lastDraw < frameMs - 1) {
    requestAnimationFrame(frame);
    return;
  }
  const elapsed = lastDraw ? now - lastDraw : frameMs;
  lastDraw = now;
  const dt = Math.min(0.05, elapsed / 1e3);
  last = now;
  fpsFrames++;
  uiTick(now);
  if (now - fpsWindow >= 1000) {
    if (fpsEl) fpsEl.textContent = Math.round((fpsFrames * 1000) / (now - fpsWindow)) + " FPS";
    fpsFrames = 0;
    fpsWindow = now;
  }

  for (let i = tws.length - 1; i >= 0; i--) {
    const t = tws[i],
      p = Math.min(1, (now - t.s) / t.d);
    try {
      t.f(p);
    } catch (e) {
      console.error(e);
    }
    if (p >= 1) {
      tws.splice(i, 1);
      t.res();
    }
  }

  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, W, H);
  shake *= 0.88;
  if (shake < 0.3) shake = 0;
  zm *= 0.9;

  g.translate(W / 2 + rnd(-shake, shake), H / 2 + rnd(-shake, shake));
  g.scale(1 + zm, 1 + zm);
  g.translate(-W / 2, -H / 2);

  // Fondo (imagen del escenario) con cámara: zoom y desplazamiento
  g.fillStyle = "#000";
  g.fillRect(0, 0, W, H);
  g.translate(W / 2, H / 2);
  g.scale(camZ, camZ);
  g.translate(-W / 2, -H / 2);
  g.imageSmoothingEnabled = true;
  if (IM.bg) g.drawImage(IM.bg, camX, camY, W, H);
  g.imageSmoothingEnabled = camZ > 1.02;

  if (camBusy || camZ !== 1) {
    drawFloor();
    if (!floorDirty) floorDirty = true;
  } else {
    if (floorDirty) {
      floorCtx.setTransform(1, 0, 0, 1, 0, 0);
      floorCtx.clearRect(0, 0, W, H);
      drawFloor(floorCtx);
      floorDirty = false;
    }
    g.drawImage(floorC, 0, 0);
  }

  const pulse = 0.28 + 0.1 * Math.sin(now / 220);
  if (reachM && mode === "move") {
    for (const n of reachM.values()) poly(n.c, n.r, "#4a7dff", "#7fa6ff", pulse + 0.1);
  }

  if (sel && mode === "move") {
    syncMoveThreatsIfNeeded();
    for (let i = 0; i < moveThreatCache.length; i++) {
      const e = moveThreatCache[i];
      poly(e.c, e.r, "#d63a2a", "#ff7a66", 0.2);
    }
  }

  if (mode === "atk") {
    for (const t of tg) {
      poly(
        t.c,
        t.r,
        t.team === sel.team ? "#3acf62" : "#e03a2a",
        t.team === sel.team ? "#7dff9a" : "#ff7a66",
        pulse + 0.15,
      );
    }
  }

  // Reutiliza depthList para evitar crear arrays y closures en cada frame
  let dIdx = 0;
  for (let i = 0; i < PROPS.length; i++) {
    const p = PROPS[i];
    const y = ctr(p.c, p.r).y + 12;
    if (!depthList[dIdx]) depthList[dIdx] = { y: 0, kind: 0, ref: null };
    depthList[dIdx].y = y;
    depthList[dIdx].kind = 1;
    depthList[dIdx].ref = p;
    dIdx++;
  }
  for (let i = 0; i < U.length; i++) {
    const u = U[i];
    if (u.alive || u.alpha > 0.01) {
      const y = ctr(u.c, u.r).y + 16;
      if (!depthList[dIdx]) depthList[dIdx] = { y: 0, kind: 0, ref: null };
      depthList[dIdx].y = y;
      depthList[dIdx].kind = 2;
      depthList[dIdx].ref = u;
      dIdx++;
    }
  }
  depthList.length = dIdx;
  depthList.sort((a, b) => a.y - b.y);
  for (let i = 0; i < depthList.length; i++) {
    const item = depthList[i];
    if (item.kind === 1) drawProp(item.ref);
    else drawU(item.ref, now);
  }

  for (let i = fx.length - 1; i >= 0; i--) {
    const f = fx[i];
    f.a += dt;
    if (f.a > f.l) {
      fx.splice(i, 1);
      continue;
    }
    drawFx(f, dt);
  }

  g.setTransform(1, 0, 0, 1, 0, 0);
  g.drawImage(vigC, 0, 0);

  if (fl.length > 0) {
    g.font = "bold 36px Georgia";
    g.textAlign = "center";
    g.lineWidth = 5;
    g.strokeStyle = "#000";
    for (let i = fl.length - 1; i >= 0; i--) {
      const f = fl[i];
      f.t += dt;
      if (f.t > 1) {
        fl.splice(i, 1);
        continue;
      }
      g.globalAlpha = 1 - f.t * f.t;
      g.fillStyle = f.col;
      g.strokeText(f.txt, f.x, f.y - f.t * 50);
      g.fillText(f.txt, f.x, f.y - f.t * 50);
    }
    g.globalAlpha = 1;
  }

  if (flashA > 0.01) {
    g.fillStyle = "rgba(" + flashC + "," + flashA + ")";
    g.fillRect(0, 0, W, H);
    flashA *= 0.85;
  }

  if (banner && banner.a > 0) {
    g.globalAlpha = banner.a;
    g.fillStyle = "rgba(0,0,0,.6)";
    g.fillRect(0, H / 2 - 50, W, 100);
    g.font = "bold 52px Georgia";
    g.textAlign = "center";
    g.fillStyle = "#d9a441";
    g.fillText(banner.t, W / 2, H / 2 + 18);
    g.globalAlpha = 1;
  }

  requestAnimationFrame(frame);
}

Promise.all(
  [...Object.entries(DATA), ...Object.entries(PROP_DATA)].map(
    ([k, s]) =>
      new Promise((r) => {
        const i = new Image();
        i.onload = () => {
          IM[k] = i;
          r();
        };
        i.onerror = () => r();
        i.src = s;
      }),
  ),
).then(async () => {
  try {
    const raw = localStorage.getItem("custom_tactical_character");
    if (raw) {
      const c = JSON.parse(raw);
      if (c && typeof c.png === "string" && c.png.startsWith("data:image/")) {
        const ci = new Image();
        await new Promise((resolve) => {
          ci.onload = resolve;
          ci.onerror = resolve;
          ci.src = c.png;
        });
        if (ci.complete && ci.naturalWidth > 0) {
          IM.custom = trimImg(ci);
          window.__customCharacter = c;
          // v102: sprites de cada Petra y capas de efecto (llamas, chispas), con el mismo recorte
          if (typeof customExtras === "function") {
            try {
              await customExtras(c, ci);
            } catch (e) {
              console.warn("No se pudieron cargar las Petras o los efectos", e);
            }
          }
        }
      }
    }
  } catch (e) {
    console.warn("No se pudo cargar el personaje personalizado", e);
  }
  normSizes();
  for (const k in RIGS) if (k === "h5") RIG[k] = buildRig(k);
  try {
    if (IM.h6) FOOT.h6 = footOf(IM.h6);
    if (IM.custom) FOOT.custom = footOf(IM.custom);
  } catch (e) {}
  makeBoss();
  makeMon();
  buildBg();
  window.__boot = 1;
  init();
  window.__boot = 0;
  fit();
  try {
    if (localStorage.getItem("pacto_skip_title") === "1") {
      localStorage.removeItem("pacto_skip_title");
    } else titleShow();
  } catch (e) {
    console.warn(e);
  }
  requestAnimationFrame(frame);
});
