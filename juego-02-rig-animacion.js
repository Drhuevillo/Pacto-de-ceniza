/* ============================================================================
 * juego-02-rig-animacion.js  ·  Rig y animación
 * ----------------------------------------------------------------------------
 * Poses, construcción/dibujo de esqueletos, tweens y animaciones pregrabadas.
 *
 * Forma parte del juego (juego.html). Los archivos juego-NN-*.js se cargan EN
 * ORDEN y comparten el mismo ámbito global: lo declarado en uno se puede usar
 * en los siguientes (y las funciones, en cualquiera una vez cargado todo).
 *
 * Declaraciones de este archivo:
 *   POSE0, PS, AMP, mul, rotAbout, sd2, RIGF, normSizes, buildRig, renderRig, limb, tween, TR, play, HOME, pose
 * ============================================================================ */
/** Pose neutra: ángulos (rad) de cada hueso y desplazamiento dx/dy. */
const POSE0 = {
  hips: 0,
  torso: 0,
  head: 0,
  uF: 0,
  fF: 0,
  uB: 0,
  fB: 0,
  tF: 0,
  sF: 0,
  tB: 0,
  sB: 0,
  wF: 0,
  wB: 0,
  dx: 0,
  dy: 0,
};
/** Librería de poses con nombre (crouch, wind, lungeP, slam, cast, hit, fall…). Todas se atenúan ×0.7 al cargar. */
const PS = {
  crouch: { torso: 0.3, head: -0.1, tF: 0.9, sF: 1.1, tB: 0.8, sB: 1.1, uF: 0.3, uB: 0.3, dy: 26 },
  wind: {
    torso: -0.25,
    head: -0.1,
    uF: -1.0,
    fF: 0.8,
    uB: -0.4,
    tF: -0.2,
    tB: 0.3,
    sB: 0.3,
    dy: 6,
  },
  lungeP: {
    torso: 0.32,
    head: -0.08,
    uF: 1.35,
    fF: -0.1,
    uB: -0.7,
    fB: 0.4,
    tF: 0.85,
    sF: 0.85,
    tB: -0.55,
    sB: 0.15,
    dy: 14,
    dx: 16,
  },
  high: { uF: 2.5, fF: 0.5, uB: 1.6, torso: -0.1, tF: 0.6, sF: 0.9, tB: 0.4, sB: 0.8 },
  slam: {
    torso: 0.45,
    head: 0.1,
    uF: 0.9,
    fF: -0.5,
    uB: 0.7,
    tF: 0.7,
    sF: 0.9,
    tB: 0.4,
    sB: 0.7,
    dy: 16,
    dx: 10,
  },
  tuck: {
    torso: 0.55,
    head: 0.2,
    uF: 1.2,
    fF: 0.8,
    uB: 1.0,
    fB: 0.8,
    tF: 1.7,
    sF: 2.0,
    tB: 1.5,
    sB: 2.0,
  },
  kick: { torso: -0.3, head: 0.05, tF: 1.5, sF: 0.05, tB: -0.1, uF: -0.5, uB: 0.8 },
  hit: {
    torso: -0.35,
    head: -0.45,
    uF: -0.6,
    uB: -0.5,
    fF: 0.4,
    tF: -0.25,
    sF: 0.3,
    tB: 0.2,
    dy: -4,
  },
  hitS: { torso: -0.15, head: -0.2, uF: -0.3, uB: -0.25, tF: -0.1 },
  fall: { torso: -0.7, head: -0.6, uF: -1.0, uB: -0.9, tF: -0.4, tB: 0.2, sB: 0.3 },
  cast: { uF: 2.6, fF: 0.3, uB: 0.5, head: -0.15, torso: -0.1 },
  hopA: { tF: 0.7, sF: 0.9, tB: 0.3, sB: 0.4, torso: 0.1, uF: -0.3, uB: 0.4 },
  hopB: { tF: 0.4, sF: 1.2, tB: 0.8, sB: 1.2, torso: 0.15, uF: 0.3, uB: 0.3, dy: -4 },
};
for (const k in PS) for (const q in PS[k]) if (q !== "dx" && q !== "dy") PS[k][q] *= 0.7;
/** Amplitud de animación por sprite de héroe (h0…h6). */
const AMP = { h0: 1, h1: 0.55, h2: 1, h3: 0.6, h4: 0.55, h5: 0.5, h6: 1 };
/** Multiplicación de matrices afines 2D [a,b,c,d,e,f]. */
const mul = (P, L) => [
  P[0] * L[0] + P[2] * L[1],
  P[1] * L[0] + P[3] * L[1],
  P[0] * L[2] + P[2] * L[3],
  P[1] * L[2] + P[3] * L[3],
  P[0] * L[4] + P[2] * L[5] + P[4],
  P[1] * L[4] + P[3] * L[5] + P[5],
];
/** Matriz de rotación de ángulo t alrededor del punto (px,py). */
const rotAbout = (t, px, py) => {
  const c = Math.cos(t),
    s = Math.sin(t);
  return [c, s, -s, c, px - (c * px - s * py), py - (s * px + c * py)];
};
/** Distancia de un punto a un segmento (para repartir píxeles entre huesos). */
const sd2 = (x, y, a, b) => {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy + 1e-9)));
  return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy);
};
const RIGF = {},
  STD_H = 342;
/** Altura de referencia de los personajes: la del customizable. Si es de una raza más baja o más alta
 *  (Goblin, Enana, Orca…), el creador manda refH = cuánto mediría una humana a esa misma escala (v95). */
function refAltura() {
  if (!IM.custom) return STD_H;
  const c = window.__customCharacter;
  return c && Number(c.refH) > 0 ? Number(c.refH) : IM.custom.height;
}
window.IMO = {};
/** Escala todos los sprites a la altura estándar (342 px) para que héroes y enemigos tengan proporciones coherentes. */
function normSizes() {
  const T = refAltura();
  for (const k of ["h0", "h1", "h2", "h3", "h4", "h5", "h6", "h7", "h8"]) {
    const im = IM[k];
    if (!im) continue;
    const b = opaqueBox(im, 8);
    if (!b) continue;
    // v104: a Lazarus se lo mide sin las llamas (suman un 5,5 % de alto sobre la calavera)
    const f = T / ((b.y1 - b.y0 + 1) * (k === "h8" ? 0.945 : 1));
    if (Math.abs(f - 1) < 0.01) continue;
    if (k === "h8" && IM.h8f) {
      const cf = document.createElement("canvas");
      cf.width = Math.round(im.width * f);
      cf.height = Math.round(im.height * f);
      const xf = cf.getContext("2d");
      xf.imageSmoothingEnabled = true;
      xf.imageSmoothingQuality = "high";
      xf.drawImage(IM.h8f, 0, 0, cf.width, cf.height);
      IM.h8f = cf;
    }
    const c = document.createElement("canvas");
    c.width = Math.round(im.width * f);
    c.height = Math.round(im.height * f);
    const x = c.getContext("2d");
    x.imageSmoothingEnabled = true;
    x.imageSmoothingQuality = "high";
    x.drawImage(im, 0, 0, c.width, c.height);
    IMO[k] = im;
    IM[k] = c;
    RIGF[k] = f;
    const d = RIGS[k];
    if (d)
      d.bones.forEach((bn) => {
        ["pv", "a", "b"].forEach((q) => {
          bn[q] = bn[q].map((v) => v * f);
        });
        bn.r *= f;
      });
  }
  // enemigos: el más chico (esqueleto, 250 px de base) mide lo mismo que el customizable; el resto conserva su proporción
  const F = T / 250;
  for (const k of [
    "s0",
    "s1",
    "s2",
    "s3",
    "s4",
    "s5",
    "kn",
    "eld",
    "boss",
    "m_cerdo",
    "m_lobo",
    "m_slime",
    "m_minotauro",
    "bd_maton",
    "bd_matona",
    "bd_arquero",
    "bd_arquera",
    "bd_cuchillero",
    "bd_cuchillera",
  ]) {
    const im = IM[k];
    if (!im) continue;
    const FF =
      k === "kn" || k === "eld" || k.startsWith("bd_") ? T / im.height : k === "m_minotauro" ? (T * 1.55) / im.height : F;
    const c = document.createElement("canvas");
    c.width = Math.round(im.width * FF);
    c.height = Math.round(im.height * FF);
    const x = c.getContext("2d");
    x.imageSmoothingEnabled = true;
    x.imageSmoothingQuality = "high";
    x.drawImage(im, 0, 0, c.width, c.height);
    IM[k] = c;
  }
}
/** Construye el rig de un sprite: reparte sus píxeles entre huesos y prepara los recortes. */
function buildRig(k) {
  const img = IM[k],
    d = RIGS[k],
    w = img.width,
    h = img.height,
    c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const x = c.getContext("2d");
  x.drawImage(img, 0, 0);
  const al = x.getImageData(0, 0, w, h).data;
  const CS = 11,
    gw = Math.ceil(w / CS) + 1,
    gh = Math.ceil(h / CS) + 1,
    act = [],
    vid = new Map(),
    vx = [],
    vy = [],
    tris = [];
  const vi = (gx, gy) => {
    const key = gy * gw + gx;
    if (!vid.has(key)) {
      vid.set(key, vx.length);
      vx.push(gx * CS);
      vy.push(gy * CS);
    }
    return vid.get(key);
  };
  for (let cy = 0; cy < gh - 1; cy++)
    for (let cx = 0; cx < gw - 1; cx++) {
      let on = false;
      for (let yy = cy * CS; yy < Math.min(h, (cy + 1) * CS) && !on; yy += 2)
        for (let xx = cx * CS; xx < Math.min(w, (cx + 1) * CS); xx += 2)
          if (al[(yy * w + xx) * 4 + 3] > 20) {
            on = true;
            break;
          }
      if (on) {
        const a = vi(cx, cy),
          b = vi(cx + 1, cy),
          e = vi(cx, cy + 1),
          f = vi(cx + 1, cy + 1);
        tris.push(a, b, e, b, f, e);
      }
    }
  const nv = vx.length,
    bi = new Int8Array(nv * 4),
    bw = new Float32Array(nv * 4);
  for (let j = 0; j < nv; j++) {
    const ws = d.bones
      .map((b, i) => [
        i,
        1 / Math.pow(Math.max(0, sd2(vx[j], vy[j], b.a, b.b) - b.r * 0.9) + 1.2, 6),
      ])
      .sort((p, q) => q[1] - p[1])
      .slice(0, 4);
    let sm = 0;
    ws.forEach((p) => (sm += p[1]));
    ws.forEach((p, q) => {
      bi[j * 4 + q] = p[0];
      bw[j * 4 + q] = p[1] / sm;
    });
  }
  const rc = document.createElement("canvas");
  rc.width = w + 2 * MG;
  rc.height = h + 2 * MG;
  return {
    img,
    f: RIGF[k] || 1,
    bones: d.bones,
    w,
    h,
    vx,
    vy,
    bi,
    bw,
    tris,
    nv,
    rc,
    rcCtx: rc.getContext("2d"),
    X: new Float32Array(nv),
    Y: new Float32Array(nv),
  };
}
/** Dibuja un rig en pantalla aplicando una pose (ángulos de huesos) y el espejo según el lado. */
function renderRig(u, now, hot) {
  const r = u.rig,
    s = u.face || 1,
    p = u.pose,
    front = s > 0 ? "R" : "L",
    t = Math.floor(now / 100) * 100,
    ph = u.ph;
  const o = hot
    ? null
    : {
        torso: 0.02 * Math.sin(t / 480 + ph),
        head: 0.035 * Math.sin(t / 610 + ph + 1),
        uF: 0.06 * Math.sin(t / 520 + ph),
        uB: 0.06 * Math.sin(t / 520 + ph + 2),
        tF: 0.012 * Math.sin(t / 700 + ph),
        dy: 1.5 * Math.sin(t / 480 + ph),
      };
  const val = (k) => (p[k] || 0) + ((o && o[k]) || 0),
    M = [];
  for (let i = 0; i < r.bones.length; i++) {
    const b = r.bones[i],
      fb = b.sd === front ? "F" : "B";
    let v = 0,
      sg = s;
    switch (b.t) {
      case "hips":
        v = val("hips");
        break;
      case "torso":
        v = val("torso");
        break;
      case "head":
        v = val("head");
        break;
      case "u":
        v = val("u" + fb);
        sg = -s;
        break;
      case "f":
        v = val("f" + fb);
        sg = -s;
        break;
      case "t":
        v = val("t" + fb);
        sg = -s;
        break;
      case "sh":
        v = val("s" + fb);
        break;
      case "w":
        v = val("w" + fb);
        sg = -s;
        break;
    }
    let L = rotAbout(
      v *
        sg *
        (b.t === "hips" || b.t === "torso" || b.t === "head" ? Math.sqrt(AMP[u.img]) : AMP[u.img]),
      b.pv[0],
      b.pv[1],
    );
    if (b.p < 0) L = mul([1, 0, 0, 1, val("dx") * s * r.f, val("dy") * r.f], L);
    M.push(b.p < 0 ? L : mul(M[b.p], L));
  }
  const { vx, vy, bi, bw, X, Y, tris } = r;
  for (let j = 0; j < r.nv; j++) {
    let x = 0,
      y = 0;
    for (let q = 0; q < 4; q++) {
      const w = bw[j * 4 + q];
      if (!w) continue;
      const m = M[bi[j * 4 + q]];
      x += w * (m[0] * vx[j] + m[2] * vy[j] + m[4]);
      y += w * (m[1] * vx[j] + m[3] * vy[j] + m[5]);
    }
    X[j] = x + MG;
    Y[j] = y + MG;
  }
  const g2 = r.rcCtx;
  g2.setTransform(1, 0, 0, 1, 0, 0);
  g2.clearRect(0, 0, r.rc.width, r.rc.height);
  for (let i = 0; i < tris.length; i += 3) {
    const a = tris[i],
      b = tris[i + 1],
      c = tris[i + 2],
      x0 = X[a],
      y0 = Y[a],
      x1 = X[b],
      y1 = Y[b],
      x2 = X[c],
      y2 = Y[c],
      u0 = vx[a],
      v0 = vy[a],
      u1 = vx[b],
      v1 = vy[b],
      u2 = vx[c],
      v2 = vy[c];
    const du1 = u1 - u0,
      du2 = u2 - u0,
      dv1 = v1 - v0,
      dv2 = v2 - v0,
      det = du1 * dv2 - du2 * dv1;
    if (!det) continue;
    const A = ((x1 - x0) * dv2 - (x2 - x0) * dv1) / det,
      C = (du1 * (x2 - x0) - du2 * (x1 - x0)) / det,
      B = ((y1 - y0) * dv2 - (y2 - y0) * dv1) / det,
      D = (du1 * (y2 - y0) - du2 * (y1 - y0)) / det,
      E = x0 - A * u0 - C * v0,
      F = y0 - B * u0 - D * v0;
    const cx = (x0 + x1 + x2) / 3,
      cy = (y0 + y1 + y2) / 3,
      ex = (x, y) => {
        const dx = x - cx,
          dy = y - cy,
          l = Math.hypot(dx, dy) || 1;
        return [x + (dx / l) * 0.9, y + (dy / l) * 0.9];
      };
    const e0 = ex(x0, y0),
      e1 = ex(x1, y1),
      e2 = ex(x2, y2);
    g2.save();
    g2.beginPath();
    g2.moveTo(e0[0], e0[1]);
    g2.lineTo(e1[0], e1[1]);
    g2.lineTo(e2[0], e2[1]);
    g2.closePath();
    g2.clip();
    g2.setTransform(A, B, C, D, E, F);
    const sx = Math.max(0, Math.min(u0, u1, u2) - 1),
      sy = Math.max(0, Math.min(v0, v1, v2) - 1),
      ex2 = Math.min(r.w, Math.max(u0, u1, u2) + 1),
      ey2 = Math.min(r.h, Math.max(v0, v1, v2) + 1);
    if (ex2 > sx && ey2 > sy)
      g2.drawImage(r.img, sx, sy, ex2 - sx, ey2 - sy, sx, sy, ex2 - sx, ey2 - sy);
    g2.restore();
  }
}
/** Reproduce una secuencia de poses con tiempos: limb(unidad,[[ms,pose],…]). */
function limb(u, keys, ts = 1) {
  if (!u.rig) return Promise.resolve();
  const tot = keys[keys.length - 1][0] * ts;
  u.hot = 1e12;
  return tween(tot, (p) => {
    const t = (p * tot) / ts;
    let i = 0;
    while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
    const A = keys[i],
      B = keys[i + 1] || keys[i],
      q = ease(Math.min(1, Math.max(0, (t - A[0]) / (B[0] - A[0] || 1))));
    for (const k in POSE0) u.pose[k] = (A[1][k] || 0) + ((B[1][k] || 0) - (A[1][k] || 0)) * q;
  }).then(() => {
    u.pose = Object.assign({}, POSE0);
    u.hot = performance.now() + 200;
  });
}

/** Animación por tiempo: llama cb(p) con p de 0 a 1 durante `ms` milisegundos (devuelve promesa). */
const tween = (d, f) =>
    new Promise((res) => {
      tws.push({ s: performance.now(), d, f, res });
    }),
  sleep = (ms) => tween(ms, () => {});
/** Movimientos pregrabados (frames) por animación. */
const TR = {
    idle: [
      [100, 0, 0, 1, 0.969, 0, 0],
      [100, 0, 0, 1, 1.0, 0, 0],
      [100, 0, 0, 1, 1.031, 0, 0],
      [100, 0, 0, 1, 1.031, 0, 0],
      [100, 0, 0, 1, 1.031, 0, 0],
      [100, 0, 0, 1, 0.981, 0, 0],
      [100, 0, 0, 1, 0.981, 0, 0],
      [100, 0, 0, 1, 0.981, 0, 0],
      [100, 0, 0, 1, 0.981, 0, 0],
      [100, 0, 0, 1, 0.981, 0, 0],
      [100, 0, 0, 1, 0.981, 0, 0],
      [100, 0, 0, 1, 0.981, 0, 0],
      [100, 0, 0, 1, 0.95, 0, 0],
      [100, 0, 0, 1, 0.906, 0, 0],
    ],
    lunge: [
      [70, 0.0, 0, 1.064, 0.995, 0, 0],
      [70, 0.52, 0, 1.145, 1.005, 0, 0],
      [70, 0.0, 0, 1.064, 0.995, 0, 0],
      [70, -0.241, 0, 1.0, 1.0, 0, 0],
      [70, 0.001, 0, 1.077, 0.932, 0, 0],
      [70, 0.759, 0, 1.3, 0.938, 0, 0],
      [70, 0.7, 0, 1.256, 0.948, 0, 0],
      [70, 0.661, 0, 1.256, 0.948, 0, 0],
      [70, 0.322, 0, 1.068, 0.964, 0, 0],
      [70, -0.241, 0, 1.0, 1.0, 0, 0],
      [70, -0.956, 0, 0.962, 1.031, 0, 0],
      [70, -0.124, 0, 1.043, 0.974, 0, 0],
      [70, -0.066, 0, 0.991, 0.906, 0, 0],
      [70, -0.095, 0, 1.013, 0.911, 0, 0],
      [70, 0.027, 0, 1.055, 0.958, 0, 0],
      [70, 0.111, 0, 1.128, 1.0, 0, 0],
      [70, 0.105, 0.01, 1.081, 0.995, 0, 0],
      [70, -0.286, 0, 0.949, 1.036, 0, 0],
    ],
    flip: [
      [40, 0.0, 0, 1.0, 1.0, 0, 0],
      [40, 0.221, 0, 0.996, 0.953, 0, 0],
      [40, 0.198, 0.115, 1, 1, 0.483, 0.5],
      [40, 0.183, 0.302, 1, 1, 0.967, 0.5],
      [40, 0.084, 0.688, 1, 1, 1.45, 0.5],
      [40, -0.008, 1.26, 1, 1, 1.933, 0.5],
      [40, -0.436, 1.26, 1, 1, 2.417, 0.5],
      [40, -0.935, 1.198, 1, 1, 2.9, 0.5],
      [40, -0.733, 1.167, 1, 1, 3.383, 0.5],
      [40, -0.741, 1.156, 1, 1, 3.867, 0.5],
      [40, -1.0, 1.0, 1, 1, 4.35, 0.5],
      [40, -0.941, 0.688, 1, 1, 4.833, 0.5],
      [40, 0.182, 0.188, 1, 1, 5.317, 0.5],
      [40, 0.184, 0.083, 1, 1, 5.8, 0.5],
      [40, 0.016, 0, 0.996, 0.932, 0, 0],
      [40, 0.008, 0, 0.996, 0.953, 0, 0],
      [40, 0.004, 0, 1.0, 0.995, 0, 0],
      [40, 0.007, 0, 1.0, 0.995, 0, 0],
      [40, 0.005, 0, 1.0, 0.995, 0, 0],
    ],
    special: [
      [50, 0.0, 0, 0.974, 0.809, 0, 0],
      [50, 0.001, 0, 0.996, 0.91, 0, 0],
      [50, 0.181, 0.394, 1, 1, 0.898, 0.5],
      [50, 0.228, 0.404, 1, 1, 1.795, 0.5],
      [50, 0.275, 0.404, 1, 1, 2.693, 0.5],
      [50, 0.275, 0.394, 1, 1, 3.59, 0.5],
      [50, 0.323, 0.404, 1, 1, 4.488, 0.5],
      [50, 0.37, 0.404, 1, 1, 5.386, 0.5],
      [50, 0.288, 0.053, 1.043, 1.117, 0, 0],
      [50, 0.384, 0.053, 1.043, 1.117, 0, 0],
      [50, 0.389, 0.053, 0.962, 1.085, 0, 0],
      [50, 0.491, 0.064, 1.3, 1.25, 0, 0],
      [50, 0.544, 0.064, 0.906, 1.128, 0, 0],
      [50, 0.612, 0.064, 1.192, 1.25, 0, 0],
      [50, 0.683, 0.074, 1.192, 1.25, 0, 0],
      [50, 0.715, 0.064, 0.983, 1.133, 0, 0],
      [50, 0.794, 0.064, 1.3, 1.25, 0, 0],
      [50, 0.934, 0.064, 1.051, 1.122, 0, 0],
      [50, 1.054, 0.064, 0.983, 1.096, 0, 0],
      [50, 1.066, 0.074, 0.906, 1.133, 0, 0],
      [50, 1.172, 0.074, 1.3, 1.17, 0, 0],
      [50, 1.215, 0.074, 1.043, 1.096, 0, 0],
      [50, 0.991, 0.043, 0.804, 1.186, 0, 0],
      [50, 0.967, 0.043, 0.804, 1.186, 0, 0],
      [50, 0.967, 0.032, 0.804, 1.186, 0, 0],
      [50, 0.965, 0.011, 0.804, 1.197, 0, 0],
      [50, 0.965, 0, 0.804, 1.197, 0, 0],
      [50, 0.738, 0, 0.945, 0.798, 0, 0],
      [50, 0.748, 0, 0.949, 0.793, 0, 0],
      [50, 0.75, 0, 0.949, 0.793, 0, 0],
      [50, 0.753, 0, 0.945, 0.83, 0, 0],
      [50, 0.919, 0, 1.043, 0.851, 0, 0],
      [50, 0.919, 0, 1.043, 0.851, 0, 0],
      [50, 0.995, 0, 1.0, 0.867, 0, 0],
      [50, 1.0, 0, 1.0, 1.005, 0, 0],
      [50, 1.0, 0, 1.0, 1.005, 0, 0],
      [50, 1.005, 0, 1.0, 1.0, 0, 0],
      [50, 1.003, 0, 1.0, 1.0, 0, 0],
      [50, 1.0, 0, 1.0, 1.0, 0, 0],
      [50, 1.003, 0, 1.0, 1.0, 0, 0],
      [50, 1.0, 0, 1.0, 1.0, 0, 0],
      [50, 1.007, 0, 1.0, 0.995, 0, 0],
      [50, 1.0, 0, 1.0, 1.0, 0, 0],
    ],
    crouch: [
      [300, 0.0, 0, 1.0, 1.0, 0, 0],
      [300, 0.84, 0, 0.991, 0.985, 0, 0],
      [300, 0.988, 0, 0.991, 0.977, 0, 0],
      [300, 1.0, 0, 0.991, 0.977, 0, 0],
      [300, 0.888, 0, 0.991, 0.985, 0, 0],
    ],
    fall: [
      [100, -0.0, 0, 1, 1.0, 0.0, 0],
      [100, -0.05, 0, 1, 0.979, 0.316, 0],
      [100, -0.1, 0, 1, 0.957, 0.551, 0],
      [100, -0.15, 0, 1, 0.936, 0.762, 0],
      [100, -0.2, 0, 1, 0.914, 0.959, 0],
      [100, -0.25, 0, 1, 0.893, 1.146, 0],
      [100, -0.3, 0, 1, 0.871, 1.326, 0],
      [100, -0.35, 0, 1, 0.85, 1.5, 0],
    ],
    hop: [
      [40, 0, 0.0, 1.0, 1.0, 0, 0],
      [40, 0, 0.0, 0.998, 0.944, 0, 0],
      [40, 0, 0.057, 0.974, 1.25, 0, 0],
      [40, 0, 0.151, 0.976, 1.25, 0, 0],
      [40, 0, 0.151, 0.976, 1.25, 0, 0],
      [45, 0, 0.094, 0.916, 1.219, 0, 0],
      [45, 0, 0.042, 0.916, 1.206, 0, 0],
      [45, 0, 0.0, 0.998, 0.919, 0, 0],
      [45, 0, 0.0, 0.998, 0.944, 0, 0],
    ],
  },
  TK = {};
for (const k in TR) TK[k] = Math.max(0.001, ...TR[k].map((f) => Math.abs(f[1])));
/** Reproduce una animación pregrabada de TR sobre una unidad. */
async function play(u, name, o = {}) {
  const tr = TR[name],
    d = o.d || { x: 1, y: 0, s: 1 },
    rs = o.rs === undefined ? d.s : o.rs,
    ts = o.ts || 1,
    H = IM[u.img].height * S,
    k = ((o.reach || 0) / TK[name]) * (o.inv ? -1 : 1),
    n = o.to || tr.length;
  for (let i = 0; i < n; i++) {
    const f = tr[i];
    if (!o.noPos) {
      u.ox = d.x * f[1] * k;
      u.oy = d.y * f[1] * k;
    }
    u.lift = f[2] * H * (o.ls === undefined ? 0.5 : o.ls);
    u.scx = f[3] * (o.sx || 1);
    u.scy = f[4];
    u.rot = f[5] * rs;
    u.pv = f[6];
    if (o.on && o.on[i]) o.on[i]();
    await sleep(f[0] * ts);
  }
}
/** Transformación base de una unidad (offset, rotación, escala, elevación). */
const HOME = { ox: 0, oy: 0, rot: 0, scx: 1, scy: 1, lift: 0, pv: 0 };
/** Interpola una unidad hacia una pose durante `ms` milisegundos. */
const pose = (u, t, ms, e = ease) => {
  const f = {};
  for (const k in t) f[k] = u[k];
  return tween(ms, (p) => {
    const q = e(p);
    for (const k in t) u[k] = f[k] + (t[k] - f[k]) * q;
  });
};
