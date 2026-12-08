/* ============================================================================
 * juego-26-v107.js · Tanda v107
 *   1. Dificultad (Fácil / Normal / Difícil) y curación total entre rondas.
 *   2. Monstruos grandes: más chicos, más abajo, presentación y barra del jefe.
 *   3. Cámara libre, botón de centrar, paneles que se aclaran, sprites que se aclaran,
 *      Cancelar que deshace el movimiento.
 *   4. Brasa: salidas por el mapa (portón y puerta este), la mina como lugar, carteles.
 *   5. Charla de la maga reescrita.
 * ============================================================================ */

/* ---------- 1. Dificultad ---------- */
const DIFS = {
  facil: { n: "Fácil", hp: 0.7, def: -1, extra: 0 },
  normal: { n: "Normal", hp: 1, def: 0, extra: 0 },
  dificil: { n: "Difícil", hp: 1.25, def: 0, extra: 1 },
};
if (!OPC.dif) OPC.dif = "normal";
if (OPC.musica == null) OPC.musica = 0.6;
if (OPC.efectos == null) OPC.efectos = 0.8;
if (OPC.mudo == null) OPC.mudo = false;
function opcGuardar() {
  try {
    localStorage.setItem("pacto_opciones", JSON.stringify(OPC));
  } catch (e) {}
}
const difAct = () => DIFS[OPC.dif] || DIFS.normal;

// Base nueva (Normal): en la mina los enemigos tienen 30 % menos de vida y 1 de defensa menos;
// después de la mina, 15 % menos de vida. Encima se aplica la dificultad elegida.
{
  const _sr = spawnRound;
  window.spawnRound = function (r) {
    const out = _sr.apply(this, arguments);
    const d = difAct(),
      mina = HIST.fase === "mina" || HIST.fase === "nuevo",
      base = mina ? 0.7 : 0.85;
    for (const u of U) {
      if (!u.team || !u.alive || u.npc || u._difOk) continue;
      u._difOk = 1;
      u.mhp = Math.max(4, Math.round(u.mhp * base * d.hp));
      u.hp = u.mhp;
      u.def = Math.max(0, (u.def || 0) + (mina ? -1 : 0) + d.def);
    }
    // Difícil: un enemigo más (no en la presentación de la mina ni en misiones especiales)
    if (d.extra && !(MISION && MISION.esp) && !(HIST.fase === "mina" && r === 1)) {
      const p = typeof freeCellE === "function" ? freeCellE(7) : null;
      if (p) {
        const e = mkMon(Math.random() < 0.5 ? "lobo" : "cerdo", p);
        e._difOk = 1;
        U.push(e);
      }
    }
    try {
      grandesAcomodar();
    } catch (e) {}
    return out;
  };
}

// Entre ronda y ronda el grupo recupera toda la vida (también las caídas).
{
  const _ns = nextStage;
  window.nextStage = function () {
    const r = _ns.apply(this, arguments);
    for (const u of U) if (!u.team && !u.npc && !u.perm && !u.summ) {
      u.alive = true;
      u.alpha = 1;
      u.hp = u.mhp;
    }
    if (typeof BENCH !== "undefined") for (const u of BENCH) u.hp = u.mhp;
    const L = $("log");
    if (L) L.textContent = L.textContent.replace(/Siguieron adelante sin descansar\.|Las heroínas descansaron en el campamento\./, "El grupo recuperó toda la vida.");
    return r;
  };
}

/* ---------- 2. Monstruos grandes ---------- */
const GRANDE_ESC = 0.75;
function esGrande(u) {
  if (!u || !u.team || u.npc) return false;
  if (u._grande != null) return u._grande;
  const im = IM[u.img];
  if (!im || !im.height) return false;
  u._grande = im.height > refAltura() * 1.3;
  return u._grande;
}
// los grandes empiezan más abajo, para que su dibujo entre en pantalla
function grandesAcomodar() {
  for (const u of U) {
    if (!u.team || !u.alive || !esGrande(u) || u.c + u.r >= 9) continue;
    let best = null,
      bd = 99;
    for (let c = 4; c < N; c++)
      for (let r = 0; r < N; r++) {
        if (c + r < 9 || c + r > 14) continue;
        if (U.some((h) => !h.team && h.alive && !h.npc && Math.abs(h.c - c) + Math.abs(h.r - r) < 4)) continue;
        if (at(c, r) || (typeof propBlocked === "function" && propBlocked(c, r)) || (typeof propAt === "function" && propAt(c, r))) continue;
        const d = Math.abs(c - u.c) + Math.abs(r - u.r);
        if (d < bd) {
          bd = d;
          best = [c, r];
        }
      }
    if (best) {
      u.c = best[0];
      u.r = best[1];
    }
  }
}
// dibujo: los grandes un 25 % más chicos; en combate, quien tapa a otro se aclara
{
  const _d = window.drawU;
  window.drawU = function (u, now) {
    if (!u || SAFE) return _d.apply(this, arguments);
    const s0 = S,
      a0 = u.alpha;
    if (esGrande(u)) S = s0 * GRANDE_ESC;
    if (u.alive && tapaAOtro(u)) u.alpha = (a0 == null ? 1 : a0) * 0.55;
    try {
      return _d.apply(this, arguments);
    } finally {
      S = s0;
      u.alpha = a0;
    }
  };
}
function tapaAOtro(u) {
  const im = IM[u.img];
  if (!im) return false;
  const P = ctr(u.c, u.r),
    k = esGrande(u) ? GRANDE_ESC : 1,
    w = im.width * S * k,
    h = im.height * S * k;
  for (const o of U) {
    if (o === u || !o.alive || o.npc || o.hid) continue;
    const Q = ctr(o.c, o.r);
    if (Q.y < P.y - 8 && Q.y > P.y - h * 0.8 && Math.abs(Q.x - P.x) < w * 0.32) return true;
  }
  return false;
}

// Barra fija del jefe y presentación
function jefeVivo() {
  return U.find((u) => u.boss && u.alive && u.team);
}
function barraJefe() {
  let b = $("jefeBar");
  const j = SAFE ? null : jefeVivo();
  if (!j) {
    if (b) b.hidden = true;
    return;
  }
  if (!b) {
    b = document.createElement("div");
    b.id = "jefeBar";
    b.innerHTML = '<b></b><div class="jb"><i></i></div><span></span>';
    $("stage").append(b);
  }
  b.hidden = false;
  b.querySelector("b").textContent = j.name;
  b.querySelector("i").style.width = Math.max(0, (100 * j.hp) / j.mhp) + "%";
  b.querySelector("span").textContent = Math.max(0, j.hp) + " / " + j.mhp;
}
setInterval(barraJefe, 250);

let camAnim = null;
function camIr(px, py, ms) {
  // lleva la cámara para que el punto (px,py) del tablero quede en el centro
  const x0 = camX,
    y0 = camY,
    x1 = camX + (W / 2 - px),
    y1 = camY + (H / 2 - py);
  const t0 = performance.now();
  return new Promise((ok) => {
    const paso = (t) => {
      const p = Math.min(1, (t - t0) / ms),
        e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      camX = x0 + (x1 - x0) * e;
      camY = y0 + (y1 - y0) * e;
      clampCam();
      floorDirty = true;
      if (p < 1) camAnim = requestAnimationFrame(paso);
      else ok();
    };
    camAnim = requestAnimationFrame(paso);
  });
}
async function presentarJefe(j) {
  if (!j || j._presentado) return;
  j._presentado = 1;
  await sleep(300);
  const P = ctr(j.c, j.r),
    k = esGrande(j) ? GRANDE_ESC : 1,
    h = IM[j.img] ? IM[j.img].height * S * k : 200;
  await camIr(P.x, P.y - h * 0.45, 700);
  showBanner("¡" + j.name + "!");
  await sleep(1300);
  camVolver(600);
}
{
  const _ns = window.nextStage;
  window.nextStage = function () {
    const r = _ns.apply(this, arguments);
    const j = jefeVivo();
    if (j) presentarJefe(j);
    return r;
  };
}

/* ---------- 3. Cámara, paneles, Cancelar ---------- */
// La cámara se puede arrastrar aunque no haya zoom, con un margen para ver los bordes,
// y se puede alejar un poco (hasta 0.8).
window.clampCam = function () {
  const mx = (W / 2) * Math.abs(1 - 1 / camZ) + W * 0.14,
    my = (H / 2) * Math.abs(1 - 1 / camZ) + H * 0.3;
  camX = Math.max(-mx, Math.min(mx, camX));
  camY = Math.max(-my, Math.min(my, camY));
};
window.zoomAt = function (px, py, z) {
  z = Math.max(0.8, Math.min(2.6, z));
  if (Math.abs(z - 1) < 0.04) z = 1;
  const z0 = camZ;
  if (z === z0) return;
  camX += (px - W / 2) * (1 / z - 1 / z0);
  camY += (py - H / 2) * (1 / z - 1 / z0);
  camZ = z;
  clampCam();
  floorDirty = true;
};
// vuelve a la vista normal (todo el tablero, sin zoom)
function camVolver(ms) {
  const x0 = camX,
    y0 = camY,
    z0 = camZ,
    t0 = performance.now();
  return new Promise((ok) => {
    const paso = (t) => {
      const p = Math.min(1, (t - t0) / (ms || 450)),
        e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      camX = x0 * (1 - e);
      camY = y0 * (1 - e);
      camZ = z0 + (1 - z0) * e;
      floorDirty = true;
      if (p < 1) requestAnimationFrame(paso);
      else ok();
    };
    requestAnimationFrame(paso);
  });
}
function centrarEn(u, ms) {
  if (!u) return;
  const P = ctr(u.c, u.r);
  return camIr(P.x, P.y - 70, ms || 450);
}
function centrarGrupo(ms) {
  const hs = U.filter((u) => !u.team && u.alive && !u.npc);
  if (!hs.length) return;
  let x = 0,
    y = 0;
  for (const u of hs) {
    const P = ctr(u.c, u.r);
    x += P.x;
    y += P.y;
  }
  return camIr(x / hs.length, y / hs.length - 70, ms || 450);
}
// botón ⌖: centra en el personaje elegido, o en el grupo
function botonCentrar() {
  if ($("centrarBtn")) return;
  const b = document.createElement("button");
  b.id = "centrarBtn";
  b.textContent = "⌖";
  b.title = "Centrar la cámara";
  b.setAttribute("aria-label", "Centrar la cámara");
  // con alguien elegido: lo centra; si no (o si ya estaba centrado), vuelve a la vista normal
  b.onclick = () => {
    if (sel && !SAFE) {
      const P = ctr(sel.c, sel.r);
      if (Math.abs(W / 2 - P.x) > 30 || Math.abs(H / 2 - (P.y - 70)) > 30) return centrarEn(sel);
    }
    camVolver();
  };
  const fs = $("fs");
  fs ? fs.before(b) : $("bar").append(b);
}
botonCentrar();
// cuando ataca un enemigo, la cámara lo sigue si quedó fuera de la vista
{
  const _st = window.strike;
  window.strike = async function (a, b) {
    let movi = false;
    try {
      if (a && a.team && !SAFE && camZ === 1 && fueraDeVista(a)) {
        movi = true;
        await centrarEn(a, 350);
      }
    } catch (e) {}
    const r = await _st.apply(this, arguments);
    if (movi) camVolver(350);
    return r;
  };
}
function fueraDeVista(u) {
  const P = ctr(u.c, u.r),
    x = (P.x - W / 2) * camZ + W / 2,
    y = (P.y - 60 - H / 2) * camZ + H / 2;
  return x < W * 0.06 || x > W * 0.86 || y < H * 0.12 || y > H * 0.9;
}

// Paneles: la ficha y los retratos se aclaran y dejan pasar los toques si hay alguien debajo.
function panelesAclarar() {
  const R = cv.getBoundingClientRect();
  if (!R.width) return;
  const pts = [];
  for (const u of U) {
    if (!u.alive || u.hid || (u.npc && SAFE)) continue;
    const P = ctr(u.c, u.r);
    for (const dy of [0, -50, -100]) {
      const x = (P.x - W / 2) * camZ + W / 2,
        y = (P.y + dy - H / 2) * camZ + H / 2;
      pts.push([R.left + (x * R.width) / W, R.top + (y * R.height) / H]);
    }
  }
  for (const id of ["cpanel", "turnbar"]) {
    const el = $(id);
    if (!el || el.hidden) continue;
    const B = el.getBoundingClientRect();
    const tapa = pts.some(([x, y]) => x > B.left && x < B.right && y > B.top && y < B.bottom);
    el.classList.toggle("aclarado", tapa);
  }
}
setInterval(panelesAclarar, 200);

// Cancelar: si ya se movió y todavía no actuó, vuelve a su casilla.
{
  const _mv = window.moveU;
  window.moveU = async function (u, path) {
    if (u && !u.team && !SAFE && phase === "player" && !u.done)
      u._undo = { c: u.c, r: u.r, face: u.face, oro: GOLD, props: PROPS.filter((p) => p.used).length, turno: turn };
    return _mv.apply(this, arguments);
  };
  const cb = $("cancel"),
    viejo = cb.onclick;
  cb.onclick = (e) => {
    if (busy) return;
    const s = sel,
      un = s && s._undo;
    if (s && un && mode === "menu" && !s.done && un.turno === turn) {
      if (GOLD !== un.oro || PROPS.filter((p) => p.used).length !== un.props) {
        $("log").textContent = "No se puede deshacer: al moverse ya agarró algo.";
        return;
      }
      s.c = un.c;
      s.r = un.r;
      s.face = un.face;
      s._undo = null;
      hideMenu();
      mode = "move";
      reachM = reach(s);
      floorDirty = true;
      $("log").textContent = s.name + " volvió a su lugar. Elige otra casilla.";
      return;
    }
    return viejo && viejo.call(cb, e);
  };
}

/* ---------- 4. Brasa: salidas, mina y carteles ---------- */
// Carteles de madera dibujados con código (no tapan el fondo).
function cartelSprite(txt, ico) {
  const c = document.createElement("canvas"),
    x = c.getContext("2d");
  x.font = "700 30px Georgia, serif";
  const tw = Math.ceil(x.measureText(ico + " " + txt).width);
  c.width = tw + 44;
  c.height = 150;
  // poste
  x.fillStyle = "#3a2817";
  x.fillRect(c.width / 2 - 6, 50, 12, 100);
  // tabla
  x.fillStyle = "#5b3d22";
  x.strokeStyle = "#1c120a";
  x.lineWidth = 4;
  x.beginPath();
  x.roundRect(4, 6, c.width - 8, 52, 8);
  x.fill();
  x.stroke();
  x.fillStyle = "#ffd98a";
  x.font = "700 30px Georgia, serif";
  x.textAlign = "center";
  x.textBaseline = "middle";
  x.fillText(ico + " " + txt, c.width / 2, 33);
  return c.toDataURL("image/png");
}
const BRASA_LUGARES = {
  b_porton: ["Portón · salir", "⇧", [0, 0], "#ffd98a"],
  b_puerta: ["Puerta este", "➜", [7, 0], "#d8c8b0"],
  b_mina: ["Mina de Mamporro", "⛏", [1, 1], "#d8c8b0"],
};
for (const k in BRASA_LUGARES) {
  const [n, , p, col] = BRASA_LUGARES[k];
  BRASA_DEF.push([n, k, col]);
  BRASA_FIX[k] = p;
}
{
  const _ba = brasaArte;
  window.brasaArte = function () {
    return _ba.apply(this, arguments).then(() => {
      for (const k in BRASA_LUGARES) if (!BRASA_SPR[k]) BRASA_SPR[k] = cartelSprite(BRASA_LUGARES[k][0], BRASA_LUGARES[k][1]);
    });
  };
}
{
  const _bt = brasaTalk;
  window.brasaTalk = async function (npc, lead) {
    const role = npc && npc.role;
    if (role === "b_porton") {
      const v = await elegir("SALIR DE BRASA", "¿Quieres salir de Brasa? Afuera esperan los caminos y la ronda " + (ROUND + 1) + ".", [
        ["Salir", 1, "El grupo deja el pueblo."],
        ["Quedarse", 0, "Seguir en Brasa."],
      ]);
      if (v === 1) exitSafe();
      return;
    }
    if (role === "b_puerta") {
      $("log").textContent = "La puerta del este está trancada desde adentro. Un guardia dice que por ahí se va a otras tierras… pero no todavía.";
      return;
    }
    if (role === "b_mina") {
      $("log").textContent = "La mina de Mamporro quedó en silencio. Los mineros no quieren bajar todavía: algo sigue moviéndose ahí abajo.";
      return;
    }
    return _bt.apply(this, arguments);
  };
}
// En Brasa se sale por el portón: se esconde la flecha ➜.
// El humo extra de la fragua y del gremio ya no hace falta: el fondo nuevo trae el suyo.
{
  const _bs = window.beginSafe;
  window.beginSafe = function () {
    const n0 = fx.length;
    const r = _bs.apply(this, arguments);
    if (PUEBLO) {
      for (const u of U) if (u.npc && (BRASA_LUGARES[u.role] || /^b_casa/.test(u.role))) u.sinCartel = 1;
      for (let i = fx.length - 1; i >= n0; i--) if (fx[i] && fx[i].t === "smoke") fx.splice(i, 1);
      const hud = $("safeHud");
      if (hud) hud.hidden = true;
      $("log").textContent = "Brasa: toca el suelo para moverte y toca un lugar para entrar. Para salir, ve al portón.";
    }
    return r;
  };
}

/* ---------- 5. La maga (Ilvana): charla nueva ---------- */
window.magaScript = function (h, t, st, set) {
  const n = h.name,
    laz = U.some((u) => !u.team && u.alive && u.img === "h8"),
    L = [];
  if (!st.tries) {
    L.push(
      [0, "Baja las manos. Si quisiéramos pelear, ya lo estaríamos haciendo.", "step"],
      [1, "Eso dicen todos un segundo antes de sacar el cuchillo. ¿Quién eres?", "lean"],
      [0, "Me llamo " + n + ". Y tú no eres de esta mina.", "bob"],
      [1, "Tampoco de este reino. Llevo tres semanas escondiéndome de gente que quiere ponerme una correa. Fuego, hielo, rayo… a todos les encanta la magia hasta que tiene opinión propia.", "droop", "…"],
    );
    if (laz)
      L.push(
        [1, "Y traes a un muerto que camina con la cabeza en llamas. Encantador. ¿Él también viene a ofrecerme un trato?", "lean"],
        [0, "Lazarus es de los nuestros. Lo que arde en su cabeza no es peor que lo que arde en tus manos.", "step"],
        [1, "Touché.", "hop"],
      );
  } else
    L.push(
      [0, "Seguimos aquí. Y tú también, así que algo te hizo dudar.", "step"],
      [1, st.pts ? "Dudar no es decir que sí. Convénceme." : "Habla rápido, que no tengo toda la noche.", "lean"],
    );
  L.push({
    q: "¿Qué le dices?",
    ch: [
      "«Nadie te va a poner una correa. Vienes porque quieres, y te vas cuando quieras.»",
      "«O vienes con nosotros, o te bajamos a golpes. Tú eliges.»",
      "«Tenemos una pieza que nadie sabe leer. Si alguien puede descifrarla, eres tú.»",
    ],
    cb: (k) => {
      st.tries++;
      if (k === 1) {
        set("fail");
        return [[1, "Ahí está. Sabía que la amabilidad no te iba a durar. Muy bien: a golpes.", "shake", "!"]];
      }
      st.pts += (k === 0 ? 2 : ["h1", "h2", "h5"].includes(h.img) ? 2 : 1) + (isThief(h) ? 1 : 0) + (isBard(h) ? 2 : 0);
      if (st.pts >= 2) {
        set("ok");
        return k === 0
          ? [
              [1, "…Nadie me había dicho eso sin pedirme algo después.", "lean"],
              [0, "Te pido una sola cosa: que no nos quemes las cejas.", "step"],
              [1, "Eso depende de cómo se porten. Ilvana. Me llamo Ilvana. Y no esperes que te dé las gracias.", "hop", "♪"],
            ]
          : [
              [1, "¿Una pieza que nadie sabe leer? Ahora sí tienes mi atención.", "hop"],
              [0, "Entonces ven a verla.", "step"],
              [1, "Ilvana. Si es una trampa, la primera en arder vas a ser tú.", "lean", "♪"],
            ];
      }
      set("again");
      return [[1, "Interesante. Pero los libros no me compran. Dame una razón mejor.", "lean"]];
    },
  });
  return L;
};
// la charla con la maga usa el fondo de la batalla (la mina), no el mapa
{
  const _vp = window.vnPlay;
  window.vnPlay = function (bg) {
    const a = Array.from(arguments);
    if (bg === "mapa" && !SAFE && a[2] && a[2].talk) a[0] = "mina";
    return _vp.apply(this, a);
  };
}

/* ---------- Opciones: dificultad y sonido ---------- */
window.opcionesUI = function () {
  npcPanel("OPCIONES", (body) => {
    const fila = (t, ctl) => {
      const r = E("div", "display:flex;justify-content:space-between;align-items:center;gap:10px;padding:6px 0;border-bottom:1px solid #4a3d33");
      r.append(E("span", "", t), ctl);
      body.append(r);
    };
    const rango = (min, max, step, val, fn) => {
      const rg = document.createElement("input");
      rg.type = "range";
      rg.min = min;
      rg.max = max;
      rg.step = step;
      rg.value = val;
      rg.style.width = "45%";
      rg.oninput = () => {
        fn(Number(rg.value));
        opcGuardar();
      };
      return rg;
    };
    const dif = document.createElement("select");
    dif.style.cssText = "font:inherit;padding:4px 6px;background:#2a2026;color:#fff4d5;border:1px solid #6a5444;border-radius:6px";
    for (const k in DIFS) {
      const o = document.createElement("option");
      o.value = k;
      o.textContent = DIFS[k].n;
      dif.append(o);
    }
    dif.value = OPC.dif;
    dif.onchange = () => {
      OPC.dif = dif.value;
      opcGuardar();
    };
    fila("Dificultad (se aplica desde la próxima ronda)", dif);
    fila("Volumen de la música", rango(0, 1, 0.05, OPC.musica, (v) => {
      OPC.musica = v;
      if (typeof sonidoAplicar === "function") sonidoAplicar();
    }));
    fila("Volumen de los efectos", rango(0, 1, 0.05, OPC.efectos, (v) => {
      OPC.efectos = v;
      if (typeof sonidoAplicar === "function") sonidoAplicar();
    }));
    fila("Tamaño del texto", rango(0.85, 1.5, 0.05, OPC.txt, (v) => {
      OPC.txt = v;
      opcAplicar();
    }));
    const ck = document.createElement("input");
    ck.type = "checkbox";
    ck.checked = OPC.alto;
    ck.style.cssText = "width:22px;height:22px";
    ck.onchange = () => {
      OPC.alto = ck.checked;
      opcAplicar();
      opcGuardar();
    };
    fila("Texto de alto contraste", ck);
  });
};

// Al empezar una partida nueva se elige la dificultad una sola vez.
async function elegirDificultad() {
  if (OPC.difElegida) return;
  const v = await elegir("DIFICULTAD", "¿Cómo quieres jugar? Puedes cambiarlo cuando quieras en el menú Aa.", [
    ["Fácil", "facil", "Enemigos con menos vida. Para disfrutar la historia."],
    ["Normal", "normal", "La experiencia pensada para el juego."],
    ["Difícil", "dificil", "Más vida enemiga y un enemigo más por ronda."],
  ]);
  OPC.dif = DIFS[v] ? v : "normal";
  OPC.difElegida = 1;
  opcGuardar();
}
{
  const _mp = window.minaPreparar;
  if (typeof _mp === "function")
    window.minaPreparar = function () {
      const r = _mp.apply(this, arguments);
      elegirDificultad();
      return r;
    };
}

/* ---------- Campamento: salida por un cartel del mapa (en vez de la flecha) ---------- */
CAMPSPR.c_salida = cartelSprite("Camino · salir", "⇧");
LOCS.c_salida = "c_salida";
CAMPFIX.c_salida = [9, 8];
NPCDEF.push(["Salida", "c_salida", "#ffd98a"]);
{
  const _t2 = window.safeTalk2;
  window.safeTalk2 = async function (npc, lead) {
    if (npc && npc.role === "c_salida") {
      const v = await elegir("SALIR DEL CAMPAMENTO", "¿Quieres salir? Afuera espera la ronda " + (ROUND + 1) + ".", [
        ["Salir", 1, "El grupo deja el campamento."],
        ["Quedarse", 0, "Seguir descansando."],
      ]);
      if (v === 1) exitSafe();
      return;
    }
    return _t2.apply(this, arguments);
  };
  const _bs = window.beginSafe;
  window.beginSafe = function () {
    const r = _bs.apply(this, arguments);
    if (!PUEBLO) {
      for (const u of U) if (u.npc && u.role === "c_salida") u.sinCartel = 1;
      const hud = $("safeHud");
      if (hud) hud.hidden = true;
    }
    return r;
  };
}

/* ---------- Shivalva (ladrona): sprite nuevo con caras ----------
 * base: sonrisa pícara con la boca cerrada (fuera de combate y en el retrato)
 * seria: en combate · dientes: risa o burla · lengua: SOLO botín grande, mucho oro de golpe,
 * al unirse y en líneas de doble sentido. */
const SHIV_CARAS = {
  base: "assets/256ba355b30094c2.webp",
  seria: "assets/184991d971ea48d9.webp",
  dientes: "assets/13413baf2eeb028d.webp",
  lengua: "assets/42882057bfb1f759.webp",
};
NPCIMG.shiv.src = SHIV_CARAS.base;
for (const k in SHIV_CARAS) {
  const im = (NPCIMG["shiv_" + k] = new Image());
  im.onload = () => {
    try {
      IM["shiv_" + k] = npcSprite("shiv_" + k);
      IMO["shiv_" + k] = im;
    } catch (e) {}
  };
  im.src = SHIV_CARAS[k];
}
if (typeof VNFACE !== "undefined" && VNFACE.shiv) for (const k in SHIV_CARAS) VNFACE["shiv_" + k] = VNFACE.shiv;
// cara temporal (por ejemplo la lengua durante 2,5 s)
function shivCara(cara, ms) {
  const s = U.find((u) => u.shiv && u.alive && !u.team);
  if (!s) return;
  s._cara = cara;
  s._caraT = performance.now() + (ms || 2500);
}
{
  const _d = window.drawU;
  window.drawU = function (u, now) {
    if (!u || u.img !== "shiv") return _d.apply(this, arguments);
    const cara = u._caraT > performance.now() ? u._cara : SAFE ? "base" : "seria",
      c = IM["shiv_" + cara];
    if (!c) return _d.apply(this, arguments);
    const a = IM.shiv,
      b = IMO.shiv;
    IM.shiv = c;
    IMO.shiv = IMO["shiv_" + cara];
    try {
      return _d.apply(this, arguments);
    } finally {
      IM.shiv = a;
      IMO.shiv = b;
    }
  };
}
// en las escenas: la cara sigue la emoción de la línea
const VNCARA_CACHE = {};
function vnCara(u, pt, l, want) {
  if (!u || u.img !== "shiv" || !pt) return;
  const pose = l[2] || "",
    em = l[3] || "";
  let cara = "base";
  if (em === "lengua") cara = "lengua";
  else if (em === "!" || em === "‼" || pose === "shake" || pose === "droop") cara = "seria";
  else if (em === "♪" || em === "♥" || pose === "hop") cara = "dientes";
  const k = cara + want;
  if (!IMO["shiv_" + cara]) return;
  if (!VNCARA_CACHE[k]) VNCARA_CACHE[k] = vnPortrait({ img: "shiv_" + cara }, want);
  const f = pt.querySelector(".fx"),
    old = f && f.querySelector("canvas");
  if (!old) return;
  const c = VNCARA_CACHE[k].cloneNode(false);
  c.getContext("2d").drawImage(VNCARA_CACHE[k], 0, 0);
  c.className = old.className;
  c.style.cssText = old.style.cssText;
  old.replaceWith(c);
}
// mucho oro en poco tiempo → lengua
{
  let oro0 = null,
    ganancias = [];
  const _g = window.goldSet;
  window.goldSet = function () {
    const r = _g.apply(this, arguments);
    try {
      const t = performance.now();
      if (oro0 != null && GOLD > oro0) ganancias.push([t, GOLD - oro0]);
      oro0 = GOLD;
      ganancias = ganancias.filter((g) => t - g[0] < 8000);
      if (ganancias.reduce((s, g) => s + g[1], 0) >= 40) {
        ganancias = [];
        shivCara("lengua", 2600);
      }
    } catch (e) {}
    return r;
  };
}
// botín grande (cofre) → lengua
{
  const _tp = window.triggerProp;
  window.triggerProp = function (u) {
    const p = propAt(u.c, u.r),
      cofre = p && !p.used && p.kind === "chest";
    const r = _tp.apply(this, arguments);
    if (cofre) shivCara("lengua", 2600);
    return r;
  };
}
// al unirse (trato en la mina y cuando vuelve): una línea con doble sentido y la lengua afuera
{
  const _ch = window.charla;
  window.charla = function (bg, a, b, lines, title) {
    if (title === "Shivalva" && Array.isArray(lines)) {
      for (const l of lines) {
        if (!Array.isArray(l)) continue;
        if (/Mi parte: \d+ de oro/.test(l[1])) l[3] = "lengua";
        if (/^Vaya, vaya\. Sigues viva/.test(l[1])) {
          l[1] = "Vaya, vaya. Sigues viva… y con los bolsillos llenos. ¿No me vas a saludar como corresponde?";
          l[3] = "lengua";
        }
        if (/^Tranquila, tranquila/.test(l[1])) l[3] = "♪";
      }
    }
    return _ch.apply(this, arguments);
  };
}
{
  const _st = window.shivTrato;
  window.shivTrato = async function () {
    const r = await _st.apply(this, arguments);
    const s = U.find((u) => u.shiv && u.alive && !u.team),
      l = lider();
    if (s && l && HIST.shiv.estado === "grupo")
      await charla("mina", s, l, [[0, "Trato hecho. Te va a encantar trabajar conmigo… y a mí me va a encantar tu oro.", "hop", "lengua"]], "Shivalva");
    return r;
  };
}
