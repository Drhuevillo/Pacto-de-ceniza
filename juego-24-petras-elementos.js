/* ============================================================================
 * juego-24-petras-elementos.js  ·  Petras, Luz y Oscuridad, veneno y efectos de raza (v102)
 * ----------------------------------------------------------------------------
 * Decisiones del creador (ronda de preguntas del 6/12):
 *  - La Petravaranus ELIGE su Petra inicial en el creador (obligatoria).
 *  - Más Petras: botín de jefes y monstruos, tienda (mercader) y eventos de la historia (darPetra).
 *  - Una Petra equipada: cambia el sprite, sus ataques usan ese elemento y resiste ese elemento.
 *  - VENENO no es un elemento ni una magia: es un efecto de las Petravaranus, algunas armas y
 *    algunos monstruos. Toda Petravaranus envenena (10 %); con la Petra de veneno, +10 % y un ataque
 *    venenoso propio. La Petra de veneno resiste el veneno (la mitad de las veces no la afecta).
 *  - LUZ y OSCURIDAD: opuestos (cada uno hace más daño al otro). La Luz es fuerte contra no-muertos y
 *    demonios; la Oscuridad drena un poco de vida. Luz: Exorcista y Curandera. Oscuridad: Drow y Petra oscura.
 *  - Efectos de raza en combate: llamas (Elemental de fuego), chispas (rayo) y vapor frío (hielo).
 *
 * Se carga DESPUÉS de los demás juego-NN: reemplaza algunas funciones globales por versiones que
 * llaman a la original (elInfo, elOf, elemFx, onHitSt, applyStatus, lootFrom, loadSnap).
 *
 * Declaraciones: PETRA_ELS, PETRA_N, PETRA_IM, petraInit, petraEquipar, darPetra, petraFila,
 *   petraTienda, afinTexto, esOscuro, customExtras, dibujarFxRaza
 * ============================================================================ */

/* ---------- Elementos nuevos ---------- */
AFFN.luz = "Luz";
AFFN.oscuridad = "Oscuridad";
AFFN.veneno = "Veneno"; // solo como rótulo de la afinidad de la Petra de veneno (no es un elemento)
ELC.luz = ["#fff1a8", "255,241,168"];
ELC.oscuridad = ["#9b6bff", "155,107,255"];
// Opuestos: cada uno le pega fuerte al otro (y resiste el suyo). Con fuego, hielo y rayo, neutros.
BEATS.luz = "oscuridad";
BEATS.oscuridad = "luz";
WK.luz = "oscuridad";
WK.oscuridad = "luz";

const PETRA_ELS = ["fuego", "hielo", "rayo", "veneno", "oscuridad"],
  PETRA_N = { fuego: "Petra de fuego", hielo: "Petra de hielo", rayo: "Petra de rayo", veneno: "Petra de veneno", oscuridad: "Petra oscura" },
  PETRA_PRECIO = 120,
  PETRA_IM = {}; // sprites de la Petravaranus con cada Petra (mismo recorte)
const VENENO_BASE = 0.1, // toda Petravaranus
  VENENO_PETRA = 0.1; // + con la Petra de veneno

/** ¿No-muerto o demonio? (la Luz les pega más fuerte) */
function esOscuro(t) {
  return (
    !!t &&
    (t.species === "espectro" ||
      t.species === "demonio_menor" ||
      t.race === "esqueleto" ||
      t.race === "demonio" ||
      /^s\d$/.test(t.img || "") ||
      t.img === "boss")
  );
}

/** Texto de la afinidad para las fichas (débil a / resiste). */
function afinTexto(u) {
  const a = affOf(u);
  if (a === "veneno") return "Veneno (Petra) · resiste el veneno";
  if (a === "luz") return "Luz (débil a la oscuridad; fuerte contra la oscuridad, no-muertos y demonios)";
  if (a === "oscuridad") return "Oscuridad (débil a la luz; fuerte contra la luz; drena vida)";
  return (AFFN[a] || a) + " (débil al " + (AFFN[WK[a]] || "?").toLowerCase() + ", resiste " + (AFFN[BEATS[a]] || "?").toLowerCase() + ")";
}

/* ---------- Elemento de ataque propio de la unidad (Petra, Luz de clase, Drow) ---------- */
{
  const elOf0 = window.elOf;
  window.elOf = function (a) {
    if (a && a.wp) {
      const w = elemOf(wb(a));
      return w || a.atkEl || null;
    }
    return elOf0(a);
  };
  const elInfo0 = window.elInfo;
  window.elInfo = function (a, t) {
    const i = elInfo0(a, t);
    if (!i) return i;
    // Luz contra no-muertos y demonios: siempre "débil"
    if (i.el === "luz" && esOscuro(t) && !i.weak) {
      i.weak = true;
      i.res = false;
    }
    return i;
  };
}

/* ---------- Efectos de Luz y Oscuridad al pegar ---------- */
{
  const elemFx0 = window.elemFx;
  window.elemFx = async function (a, b, r0) {
    let el = unitElem(a);
    if (!el && a.atkEl) el = a.atkEl;
    if (el !== "luz" && el !== "oscuridad") {
      if (el && !unitElem(a)) a.cur = el; // Petra de fuego/hielo/rayo: usa los efectos de siempre
      return elemFx0(a, b, r0);
    }
    a.cur = null;
    if (!el || !r0 || r0.miss || !b || b.team === a.team) return;
    const Pb = ctr(b.c, b.r),
      [col, rgb] = ELC[el];
    if (el === "luz") {
      ring(Pb.x, Pb.y + 6, 90, rgb, 5, 0.6);
      burst(Pb.x, Pb.y - 60, col, 16, 170);
      if (esOscuro(b)) {
        float(Pb.x, Pb.y - 130, "¡Purificado!", col);
        $("log").textContent += " La luz quema a " + b.name + ".";
      }
      await sleep(200);
    } else {
      ring(Pb.x, Pb.y + 6, 80, rgb, 5, 0.5);
      burst(Pb.x, Pb.y - 50, col, 14, 120);
      const d = Math.max(1, Math.round((r0.dmg || 0) * 0.25));
      if (a.alive && a.hp < a.mhp) {
        const q = Math.min(d, a.mhp - a.hp);
        a.hp += q;
        const Pa = ctr(a.c, a.r);
        float(Pa.x, Pa.y - 130, "+" + q + " PV", "#b99bff");
        $("log").textContent += " La oscuridad le devuelve " + q + " PV a " + a.name + ".";
      }
      await sleep(200);
    }
  };
}

/* ---------- Veneno: Petravaranus, armas venenosas y resistencia ---------- */
{
  const onHitSt0 = window.onHitSt;
  window.onHitSt = async function (a, b, r0) {
    await onHitSt0(a, b, r0);
    if (!a || !b || !r0 || r0.miss || !b.alive || a.team === b.team || b.pile) return;
    let p = 0;
    if (a.race === "petra") p += VENENO_BASE + (a.petraAct === "veneno" ? VENENO_PETRA : 0);
    const w = a.wp ? wb(a) : null;
    if (w && w.psn) p += w.psn; // armas venenosas (cualquiera que las tenga)
    if (p > 0 && !(b.psn > 0) && Math.random() < p) await applyStatus(b, "psn", 3, a);
  };
  const applyStatus0 = window.applyStatus;
  window.applyStatus = async function (b, k, n, a) {
    if (k === "psn" && b && b.race === "petra" && b.petraAct === "veneno" && b.alive && Math.random() < 0.5) {
      const P = ctr(b.c, b.r);
      float(P.x, P.y - 130, "Resiste el veneno", "#9bdc6a");
      return false;
    }
    return applyStatus0(b, k, n, a);
  };
}

/* ---------- Petras: equipar, conseguir y cambiar ---------- */
/** Arma de veneno que aparece con la Petra de veneno (se saca al cambiarla). */
function armaVeneno(u) {
  const base = (u.wp && u.wp[0]) || { k: "corta" };
  return { n: "Colmillos de Petra", k: base.k, a: 1, m: 0, r: 0, d: 0, p: 0, psn: 0.3, petraW: 1 };
}
/** Equipa una Petra (cambia sprite, elemento de ataque, afinidad y arma de veneno). */
function petraEquipar(u, el) {
  if (!u || u.race !== "petra" || !PETRA_ELS.includes(el)) return false;
  u.petras = Array.isArray(u.petras) ? u.petras : [];
  if (!u.petras.includes(el)) u.petras.push(el);
  u.petraAct = el;
  u.aff = el; // resiste su propio elemento (y el veneno, con la de veneno)
  u.atkEl = el === "veneno" ? null : el; // sus ataques usan el elemento de la Petra
  if (Array.isArray(u.els)) u.els[0] = el; // con Luz de clase: la Petra es la primera opción
  u.cur = null;
  if (Array.isArray(u.wp)) {
    const cur = u.wp[u.wi || 0],
      vieja = u.wp.find((w) => w.petraW);
    if (vieja) u.colmillos = vieja; // se guarda con sus mejoras de la herrería
    u.wp = u.wp.filter((w) => !w.petraW);
    if (el === "veneno") u.wp.push(u.colmillos || armaVeneno(u));
    const i = u.wp.indexOf(cur);
    u.wi = i >= 0 ? i : 0;
  }
  if (u.img === "custom" && PETRA_IM[el]) {
    IM.custom = PETRA_IM[el];
    try {
      FOOT.custom = footOf(IM.custom);
    } catch (e) {}
  }
  return true;
}
/** Al crear la partida: Petra inicial (Petravaranus) y elementos de clase/raza. */
function petraInit(u) {
  if (!u) return;
  // Elemento de la raza (Petravaranus, Elemental, Drow) + Luz de la clase (Exorcista, Curandera).
  // Si tiene los dos (decisión del creador): pega con uno por vez y elige cuál antes de atacar
  // (cartelito automático). La afinidad (lo que resiste) es la de la raza.
  const luzClase = u.cls === "exorcista" || u.cls === "curandera";
  u.els = null;
  if (u.race === "petra") {
    const ini = PETRA_ELS.includes(u.petra) ? u.petra : "fuego";
    u.petras = [ini];
    petraEquipar(u, ini);
    if (luzClase) u.els = [u.petraAct, "luz"];
  } else if (u.sub === "drow") {
    u.aff = "oscuridad";
    u.atkEl = "oscuridad";
    if (luzClase) u.els = ["oscuridad", "luz"];
  } else if (u.race === "elemental" && luzClase) {
    const e = ["fuego", "hielo", "rayo"].includes(u.element) ? u.element : affOf(u);
    u.atkEl = e;
    u.els = [e, "luz"];
  } else if (luzClase) {
    u.aff = "luz";
    u.atkEl = "luz";
  }
}
/** Da una Petra (botín, tienda o historia). Devuelve true si era nueva. Uso en eventos: darPetra("hielo", "Te la regala Mirta"). */
function darPetra(el, motivo, u) {
  u = u || U.find((x) => !x.team && x.alive && x.race === "petra");
  if (!u || !PETRA_ELS.includes(el)) return false;
  u.petras = Array.isArray(u.petras) ? u.petras : [];
  if (u.petras.includes(el)) return false;
  u.petras.push(el);
  if (typeof lootLog !== "undefined") {
    lootLog.push(PETRA_N[el] + " → " + u.name);
    renderLoot();
  }
  showLootNotice(PETRA_N[el], u.name, (motivo ? motivo + ". " : "") + "Se cambia entre peleas, desde la ficha del Grupo.");
  return true;
}
const petraFaltan = (u) => PETRA_ELS.filter((e) => !(u.petras || []).includes(e));
/** ¿Se puede cambiar de Petra ahora? Solo entre peleas. */
const petraPuedeCambiar = () => SAFE || !U.some((t) => t.alive && t.team && !t.npc && !t.pile);
/** Fila de la ficha del Grupo: Petra equipada + cambiar. */
function petraFila(u, rehacer) {
  const d = document.createElement("div");
  d.style.cssText = "display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:4px";
  const t = document.createElement("span");
  t.style.cssText = "padding:2px 8px;border:1px solid #6a5a3a;border-radius:5px;background:rgba(40,30,20,.6)";
  t.textContent = "Petra: " + (PETRA_N[u.petraAct] || "ninguna");
  d.append(t);
  const ok = petraPuedeCambiar();
  for (const el of u.petras || []) {
    if (el === u.petraAct) continue;
    const b = document.createElement("button");
    b.textContent = "Usar " + PETRA_N[el].toLowerCase();
    b.disabled = !ok;
    b.style.cssText = "padding:3px 8px;font:12px Georgia,serif;color:#f3e6c4;background:#2a1d12;border:1px solid #8a6a2a;border-radius:5px;cursor:pointer";
    b.onclick = () => {
      petraEquipar(u, el);
      if (rehacer) rehacer();
    };
    d.append(b);
  }
  if (!ok && (u.petras || []).length > 1) {
    const n = document.createElement("small");
    n.style.color = "#b8aa94";
    n.textContent = "Se cambia entre peleas.";
    d.append(n);
  }
  const f = petraFaltan(u);
  if (f.length) {
    const n = document.createElement("small");
    n.style.color = "#b8aa94";
    n.textContent = "Faltan: " + f.map((e) => PETRA_N[e].replace("Petra ", "")).join(", ") + " (botín, tienda o historia).";
    d.append(n);
  }
  return d;
}
/** Filas de la tienda del mercader: Petras que le faltan a la Petravaranus. */
function petraTienda(u, row, say) {
  if (!u || u.race !== "petra") return;
  for (const el of petraFaltan(u))
    row(PETRA_N[el], PETRA_PRECIO, () => {
      u.petras.push(el);
      say(u.name + " consigue la " + PETRA_N[el].toLowerCase() + ". Se cambia desde la ficha del Grupo.", "buy");
    });
}
/* Botín: los jefes sueltan una Petra (35 %), los monstruos muy de vez en cuando (3 %). */
{
  const lootFrom0 = window.lootFrom;
  window.lootFrom = function (t) {
    const r = lootFrom0(t);
    try {
      const u = U.find((x) => !x.team && x.alive && x.race === "petra");
      if (u && t && t.team) {
        const f = petraFaltan(u);
        if (f.length && Math.random() < (t.boss ? 0.35 : 0.03)) {
          const ta = typeof affOf === "function" ? affOf(t) : null,
            el = f.includes(ta) ? ta : f[ri(0, f.length - 1)];
          darPetra(el, "La soltó " + t.name, u);
        }
      }
    } catch (e) {
      console.warn("petra botín", e);
    }
    return r;
  };
}
/* Al cargar una partida, volver a poner el sprite de la Petra equipada. */
{
  const loadSnap0 = window.loadSnap;
  window.loadSnap = function (s) {
    const r = loadSnap0(s);
    try {
      const u = U.find((x) => x.img === "custom" && x.race === "petra");
      if (u && u.petraAct) petraEquipar(u, u.petraAct);
    } catch (e) {}
    return r;
  };
}

/* ---------- Sprites extra del personaje (Petras y capas de efecto) ---------- */
/** Se llama al arrancar, con el personaje del creador. Carga y recorta todo con la MISMA caja. */
async function customExtras(c, base) {
  const cargar = (src) =>
    new Promise((res) => {
      if (typeof src !== "string" || !src.startsWith("data:image/")) return res(null);
      const i = new Image();
      i.onload = () => res(i.naturalWidth ? i : null);
      i.onerror = () => res(null);
      i.src = src;
    });
  const fx = await cargar(c.pngFx),
    pet = {};
  for (const el of PETRA_ELS) pet[el] = c.pngPetras ? await cargar(c.pngPetras[el]) : null;
  const todas = [base, fx, ...Object.values(pet)].filter((im) => im && im.width === base.width && im.height === base.height);
  if (todas.length <= 1) return; // personaje viejo: queda como estaba
  let U0 = null;
  for (const im of todas) {
    const b = opaqueBox(im, 8);
    if (!b) continue;
    U0 = U0 ? { x0: Math.min(U0.x0, b.x0), y0: Math.min(U0.y0, b.y0), x1: Math.max(U0.x1, b.x1), y1: Math.max(U0.y1, b.y1) } : Object.assign({}, b);
  }
  if (!U0) return;
  const recortar = (im) => {
    const k = document.createElement("canvas");
    k.width = U0.x1 - U0.x0 + 1;
    k.height = U0.y1 - U0.y0 + 1;
    k.getContext("2d").drawImage(im, -U0.x0, -U0.y0);
    return k;
  };
  IM.custom = recortar(base);
  if (fx && fx.width === base.width) IM.customFx = recortar(fx);
  for (const el of PETRA_ELS) if (pet[el] && pet[el].width === base.width) PETRA_IM[el] = recortar(pet[el]);
  if (c.petra && PETRA_IM[c.petra]) IM.custom = PETRA_IM[c.petra];
}
/** Efectos de raza animados sobre el personaje (llamas, chispas, vapor frío). */
function dibujarFxRaza(u, x, y, sx, sy, now, alpha) {
  const c = window.__customCharacter;
  if (!c || !c.fxTipo || u.pile || !u.alive) return;
  const im = IM.customFx;
  if (c.fxTipo === "llamas" && im) {
    const t = now / 1000,
      fl = 0.75 + 0.25 * Math.sin(t * 9 + u.ph * 5) * Math.sin(t * 13.7);
    spr(im, x + Math.sin(t * 7) * 1.2, y - Math.abs(Math.sin(t * 5)) * 2.5, u.rot, sx * (1 + 0.015 * Math.sin(t * 11)), sy * (1 + 0.03 * Math.sin(t * 8)), alpha * fl, null, 0, u.pv, 0);
  } else if (c.fxTipo === "chispas" && im) {
    // parpadeo: las chispas se prenden y se apagan, y al prenderse brillan
    const k = Math.floor(now / 110),
      on = ((k * 7919 + ((u.ph * 1000) | 0)) % 5) < 3;
    if (on) {
      g.save();
      g.globalCompositeOperation = "lighter";
      spr(im, x, y, u.rot, sx, sy, alpha * 0.7, null, 0, u.pv, 0);
      g.restore();
      spr(im, x, y, u.rot, sx, sy, alpha, null, 0, u.pv, 0);
    }
  } else if (c.fxTipo === "vapor") {
    // vapor frío: nubecitas que suben desde el cuerpo y se deshacen
    const h = IM.custom.height * S,
      w = IM.custom.width * S;
    g.save();
    for (let i = 0; i < 12; i++) {
      const p = ((now / 2600 + i / 12 + u.ph) % 1 + 1) % 1,
        lado = i % 2 ? 1 : -1,
        px = x + lado * w * (0.18 + 0.12 * Math.sin(i * 1.7)) + Math.sin(i * 2.3 + now / 700) * 10 * p,
        py = y + 16 - h * (0.15 + 0.8 * p),
        r = 5 + 14 * p;
      g.globalAlpha = alpha * 0.55 * (1 - p) * Math.min(1, p * 5);
      g.fillStyle = "#e8f8ff";
      g.beginPath();
      g.arc(px, py, r, 0, 6.3);
      g.fill();
      g.globalAlpha *= 0.5;
      g.beginPath();
      g.arc(px + 4, py - 3, r * 1.5, 0, 6.3);
      g.fill();
    }
    g.restore();
  }
}

/* ---------- Doble elemento: cartelito antes de atacar ---------- */
const EL_ICO = { fuego: "🔥", hielo: "❄", rayo: "⚡", luz: "✨", oscuridad: "🌑", veneno: "☠" };
/** Si la unidad tiene dos elementos, pregunta con cuál ataca (solo en su turno; al contraatacar usa el último). */
function elegirElemento(u) {
  if (!u || !Array.isArray(u.els) || u.els.length < 2 || u.team) return Promise.resolve();
  return new Promise((res) => {
    const fondo = document.createElement("div");
    fondo.style.cssText = "position:fixed;inset:0;z-index:99990;display:flex;align-items:flex-end;justify-content:center;padding-bottom:12vh;background:rgba(0,0,0,.25)";
    const caja = document.createElement("div");
    caja.style.cssText = "display:flex;flex-direction:column;gap:8px;padding:12px 14px;border:2px solid #d9a441;border-radius:10px;background:rgba(18,13,9,.94);font:15px Georgia,serif;color:#f3e6c4;box-shadow:0 0 24px #000;min-width:220px;text-align:center";
    const t = document.createElement("b");
    t.textContent = "¿Con qué elemento atacas?";
    t.style.color = "#f0d58c";
    caja.append(t);
    const fila = document.createElement("div");
    fila.style.cssText = "display:flex;gap:8px;justify-content:center";
    const actual = u.atkEl || (u.els.includes("veneno") ? "veneno" : u.els[0]);
    for (const el of u.els) {
      const b = document.createElement("button");
      b.textContent = (EL_ICO[el] || "") + " " + (el === "veneno" ? "Veneno" : AFFN[el] || el);
      b.style.cssText =
        "flex:1;min-height:44px;padding:8px 12px;font:bold 15px Georgia,serif;color:#f3e6c4;border-radius:7px;cursor:pointer;background:" +
        (el === actual ? "#4a3418" : "#2a1d12") +
        ";border:2px solid " +
        (el === actual ? "#f0d58c" : "#8a6a2a");
      b.onclick = (e) => {
        e.stopPropagation();
        u.atkEl = el === "veneno" ? null : el;
        u.cur = null;
        fondo.remove();
        res();
      };
      fila.append(b);
    }
    caja.append(fila);
    fondo.append(caja);
    fondo.addEventListener("click", (e) => e.stopPropagation());
    document.body.append(fondo);
    const b0 = fila.querySelector("button");
    if (b0) b0.focus();
  });
}
