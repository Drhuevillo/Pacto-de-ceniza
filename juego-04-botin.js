/* ============================================================================
 * juego-04-botin.js  ·  Botín
 * ----------------------------------------------------------------------------
 * Drops, cofres y avisos de botín.
 *
 * Forma parte del juego (juego.html). Los archivos juego-NN-*.js se cargan EN
 * ORDEN y comparten el mismo ámbito global: lo declarado en uno se puede usar
 * en los siguientes (y las funciones, en cualquiera una vez cargado todo).
 *
 * Declaraciones de este archivo:
 *   wk, undead, kindOfW, kindOf, BANDS, band, rb, renderLoot, weaponDrop, makeDrop, showLootNotice, dropTo, lootFrom, lootChest
 * ============================================================================ */
/** Clave de sprite de una unidad (clase o imagen). */
const wk = (u) => (u.cls ? "c_" + u.cls : u.img);
const undead = (t) =>
  t.race === "esqueleto" ||
  t.race === "demonio" ||
  !!t.vamp ||
  (t.team && (/^s\d$/.test(t.img) || t.img === "boss" || !!t.species));
const kindOfW = (u, w) => {
  if (!u.wp || u.rec) return u.kind || "corta";
  const ls = LINES[wk(u)] || LINES.custom;
  for (let li = 0; li < ls.length; li++)
    if (ls[li].includes(w.n)) return (CAT[wk(u)] || CAT.custom)[li] || "corta";
  return "corta";
};
const kindOf = (u) => kindOfW(u, wb(u));
const BANDS = { corta: [1.5, 1, 0.4], media: [1, 1.5, 0.4], larga: [0.4, 1, 1.5] };
function band(a, d) {
  const k = kindOf(a);
  if (k === "magia") return { mul: 1, miss: 0, ok: true, q: "Máx" };
  const m = BANDS[k][Math.min(3, Math.max(1, d)) - 1];
  return m === 1.5
    ? { mul: 1.5, miss: 0, ok: true, q: "Máx" }
    : m === 1
      ? { mul: 1, miss: 0, ok: true, q: "Medio" }
      : { mul: 0.4, miss: 0.4, ok: false, q: "Débil" };
}
const rb = (a, t) =>
  (a.cls === "exorcista" && undead(t) ? 3 : 0) +
  (a.promo === "valkiria" && undead(t) ? 3 : 0) +
  (a.promo === "lich" ? 1 : 0) +
  (a.race === "orco" ? 1 : 0) +
  (a.race === "goblin" && t.hp < t.mhp / 2 ? 2 : 0) -
  (t.race === "elemental" ? 1 : 0);
const renderLoot = () => {
  $("loot").textContent = lootLog.length ? "Botín: " + lootLog.slice(-4).join(" · ") : "";
};
/** Genera un arma como botín. */
function weaponDrop(u, bonus) {
  const lines = LINES[wk(u)] || LINES.custom,
    opts = [];
  lines.forEach((ln, li) => {
    let best = -1;
    ln.forEach((n, t) => {
      if (u.wp.some((w) => w.n === n)) best = t;
    });
    if (best >= 0 && best < 3) opts.push([li, Math.min(3, best + 1 + bonus)]);
  });
  if (!opts.length) return null;
  const [li, t] = opts[ri(0, opts.length - 1)],
    base = (WP[wk(u)] || [Z0])[li] || SPECW[lines[li][0]] || Z0;
  return {
    kind: "w",
    w: {
      n: lines[li][t],
      a: base.a + 2 * t,
      m: base.m,
      r: base.r,
      d: base.d,
      p: base.p,
      e: base.e,
      mu: base.mu ? base.mu + 3 * t : undefined,
      us: base.mu ? base.mu + 3 * t : undefined,
    },
  };
}
/** Genera un objeto de botín al azar según banda/nivel. */
function makeDrop(h, first, boss) {
  const r = Math.max(0, Math.random() - 0.04 * STREAK);
  let it = null;
  if (isMago(h) && Math.random() < 0.25) {
    const fl = ["fuego", "hielo", "rayo"].filter((e) => !h.wp.some((w) => w.e === e));
    if (fl.length) {
      const el = fl[ri(0, fl.length - 1)];
      h.wp = h.wp.filter((w) => !w.empty);
      return { kind: "w", w: newTome(el) };
    }
  }
  if ((boss && first) || r < 0.55)
    it = weaponDrop(h, (boss && first ? 1 : 0) + (STREAK >= 3 && Math.random() < 0.5 ? 1 : 0));
  if (!it && r < 0.85) {
    if (Math.random() < 0.4) {
      const ad = armDrop(h);
      if (ad) it = ad;
    }
    if (!it) {
      const pool = ACC.filter((x) => !h.acc.some((y) => y.n === x.n));
      if (pool.length) it = { kind: "a", a: Object.assign({}, pool[ri(0, pool.length - 1)]) };
    }
  }
  return it || { kind: "p" };
}
/** Muestra el aviso de botín obtenido. */
function showLootNotice(item, recipient, extra) {
  if (window.__lootNotice) window.__lootNotice.remove();
  const shade = document.createElement("div");
  shade.style.cssText =
    "position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(5,7,15,.72)";
  const panel = document.createElement("div");
  panel.style.cssText =
    'box-sizing:border-box;width:min(460px,92vw);padding:10px 14px;text-align:center;border:solid transparent;border-width:26px;border-image:var(--frame) 90 fill / 26px stretch;color:#f8edcf;font-family:"Courier New",ui-monospace,monospace;text-shadow:2px 2px 0 #000';
  const mk = (txt, css) => {
    const d = document.createElement("div");
    d.textContent = txt;
    d.style.cssText = css;
    return d;
  };
  const btn = document.createElement("button");
  btn.textContent = "Continuar";
  btn.style.cssText =
    'margin-top:12px;padding:10px 26px;border:2px solid #f0d58c;background:#51415d;color:#fff4d5;font:800 15px "Courier New",monospace;cursor:pointer';
  const close = () => {
    shade.remove();
    if (window.__lootNotice === shade) window.__lootNotice = null;
    removeEventListener("keydown", esc);
  };
  const esc = (e) => {
    if (e.key === "Escape" || e.key === "Enter") close();
  };
  btn.onclick = close;
  panel.append(
    mk(
      "¡OBJETO OBTENIDO!",
      "font-size:20px;font-weight:900;letter-spacing:1px;color:#f4d27c;margin-bottom:10px",
    ),
    mk(item, "font-size:19px;font-weight:800;margin:6px 0 8px;overflow-wrap:anywhere"),
    mk("Asignado a: " + recipient, "font-size:14px;color:#c9c2d8;margin-bottom:6px"),
  );
  if (extra) panel.append(mk(extra, "font-size:13px;color:#9dffb8"));
  panel.append(btn);
  shade.append(panel);
  shade.addEventListener("click", (e) => {
    if (e.target === shade) close();
  });
  addEventListener("keydown", esc);
  document.body.append(shade);
  window.__lootNotice = shade;
  setTimeout(() => {
    if (window.__lootNotice === shade) close();
  }, 6000);
}
/** Entrega un botín a una unidad. */
function dropTo(first, boss, P, notify = false, to) {
  const hs = U.filter((u) => !u.team && !u.rec),
    h = to || hs[ri(0, hs.length - 1)];
  if (!h) return;
  const it = makeDrop(h, first, boss);
  let txt, desc;
  if (it.kind === "w") {
    h.wp.push(it.w);
    txt = it.w.n;
    const wl = wlabel(it.w);
    desc = it.w.n + " (" + KN[kindOfW(h, it.w)] + (wl !== "—" ? " · " + wl : "") + ")";
  } else if (it.kind === "r") {
    armGive(h, it.r);
    txt = it.r.n;
    desc = it.r.n + " (Armadura · " + arlabel(it.r) + ")";
  } else if (it.kind === "a") {
    h.acc.push(it.a);
    txt = it.a.n;
    desc = it.a.n + " (" + alabel(it.a) + ")";
  } else {
    h.pot++;
    txt = "Poción";
    desc = "Poción (ahora " + h.pot + ")";
  }
  lootLog.push(txt + " → " + h.name);
  renderLoot();
  if (P) float(P.x, P.y - 130, "¡Botín!", "#ffd34d");
  $("log").textContent += " ✦ Botín: " + txt + " (" + h.name + ")";
  const line = "▸ " + desc + " → " + h.name;
  if (notify) showLootNotice(desc, h.name, "El equipo recupera hasta 8 PV por personaje");
  else if (first) toast("¡Botín!", [line]);
  else toastAdd([line]);
}
/** Saquea los objetos de una unidad caída. */
function lootFrom(t) {
  const P = ctr(t.c, t.r),
    n = (t.boss ? 2 : 1) + (STREAK >= 2 && Math.random() < 0.3 ? 1 : 0);
  if (t.boss && t.uniq) {
    giveUniq(t);
    return;
  }
  if (t.img === "kn" && Math.random() < 0.2) {
    const z = U.find((u) => u.img === "h2");
    if (z && !z.wp.some((w) => w.n === CRIMSON.n)) {
      z.wp.push(Object.assign({}, CRIMSON));
      lootLog.push("Arco carmesí → " + z.name);
      renderLoot();
      showLootNotice(
        "Arco carmesí (" + KN[kindOfW(z, CRIMSON)] + " · " + wlabel(CRIMSON) + ")",
        z.name,
        "Lo soltó el Caballero murciélago",
      );
      return;
    }
  }
  for (let i = 0; i < n; i++) {
    if (!t.boss && Math.random() >= Math.min(0.85, 0.4 + 0.06 * STREAK)) break;
    dropTo(i === 0, t.boss, P);
  }
}
/** Abre un cofre del tablero. */
function lootChest() {
  if (Math.random() < 0.85) {
    dropTo(false, false, null, true);
    return true;
  }
  return false;
}
