/* ============================================================================
 * juego-11-campamento.js  ·  Campamento, XP y prisioneros
 * ----------------------------------------------------------------------------
 * Pantalla del campamento, experiencia y niveles, prisioneros.
 *
 * Forma parte del juego (juego.html). Los archivos juego-NN-*.js se cargan EN
 * ORDEN y comparten el mismo ámbito global: lo declarado en uno se puede usar
 * en los siguientes (y las funciones, en cualquiera una vez cargado todo).
 *
 * Declaraciones de este archivo:
 *   campRoster, CL, pickL, bondUp, openCamp, openCampLegacy, campUI, campVN, campPrejefe, XPN, xpKillVal, lvUp, xpGive, xpKill, xpEnd, xpShow, SPDB, SKLB, uSpd, uSkl, eSpd, PCAP, vnOK, pWeapon, campParty, prisoners, homeCell, uniqueName, toAlly, prisRecruit, prisRelease, prisFace, prisUI
 * ============================================================================ */
/** Lista de unidades reclutables/del banco del campamento. */
const campRoster = () =>
  SAFE && SAVED
    ? SAVED.U.filter((u) => !u.team && !u.perm).concat(SAVED.bench)
    : U.filter((u) => !u.team && !u.perm).concat(BENCH);
const CL = {
  charla: [
    "{a} y {b} se sientan junto al fuego y repasan la batalla.",
    "{a} le cuenta a {b} cómo vio caer a los enemigos desde su posición.",
    "{b} le pasa un trozo de pan a {a}. Hablan poco, pero se entienden.",
    "{a} y {b} comparan cicatrices y se ríen de cuál es la peor.",
  ],
  amistad: [
    "{a} ayuda a {b} a repasar el equipo mientras charlan de todo y de nada.",
    "{a} y {b} se prometen cubrirse las espaldas en la próxima pelea.",
    "{a} y {b} entrenan un rato juntas y terminan riéndose del cansancio.",
    "{b} le confía a {a} lo que más extraña de su tierra.",
  ],
};
const pickL = (c, a, b) =>
  CL[c][ri(0, CL[c].length - 1)].replace(/\{a\}/g, a.name).replace(/\{b\}/g, b.name);
function bondUp(a, b, n, cat) {
  const before = blv(bl(a, b));
  const b0 = bl(a, b);
  addB(a, b, n);
  n = bl(a, b) - b0;
  const after = blv(bl(a, b));
  campMsg =
    a.name +
    " y " +
    b.name +
    ": +" +
    n +
    " vínculo." +
    compTxt(a, b) +
    (after > before ? " ¡Ahora son «" + BLN[after] + "»!" : "");
}
/** Abre el campamento tras superar una ronda. */
function openCamp() {
  enterSafe(true);
}
function openCampLegacy() {
  CAMPA = 2;
  CTALK = new Set();
  campSel = "torre";
  campMsg = "";
  campRet = null;
  const ro = campRoster();
  cA = 0;
  cB = Math.min(1, ro.length - 1);
  campUI();
}
/** Pantalla del campamento (torre, casa, taberna…). */
function campUI() {
  let ov = $("camp");
  if (!ov) {
    const st = document.createElement("style");
    st.textContent =
      '#camp{position:fixed;inset:0;z-index:99990;overflow:auto;background:radial-gradient(ellipse at 50% 20%,#2b221b,#0c0908 75%);color:#f3e6c8;font-family:"Courier New",ui-monospace,monospace;padding:12px 14px 18px;display:flex;flex-direction:column;align-items:center;gap:10px;text-shadow:1px 1px 0 #000}#camp[hidden]{display:none}#camp h2{margin:0;font-size:clamp(16px,2.6vh,24px);color:#f0d58c}#camp .top{display:flex;gap:14px;align-items:baseline;flex-wrap:wrap;justify-content:center}#camp .act{color:#9fd49b;font-weight:800}#camp .tiles{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}#camp .tile{width:clamp(110px,24vh,230px);aspect-ratio:2/3;position:relative;border:3px solid #4a3d33;border-radius:6px;overflow:hidden;cursor:pointer;background:#1a1411;padding:0}#camp .tile img{width:100%;height:100%;object-fit:cover;display:block;opacity:.82}#camp .tile.on{border-color:#f0d58c;box-shadow:0 0 14px #f0d58c88}#camp .tile.on img{opacity:1}#camp .tile span{position:absolute;left:0;right:0;bottom:0;padding:5px 4px;background:rgba(10,7,5,.82);font:800 clamp(10px,1.5vh,13px) "Courier New",monospace;color:#fff4d5;text-align:center}#camp .pn{width:min(760px,96vw);box-sizing:border-box;padding:12px 16px;border:2px solid #5a4a3d;border-radius:8px;background:rgba(20,15,12,.88);display:grid;gap:8px}#camp .pn b{color:#f0d58c}#camp .msg{min-height:1.3em;color:#cfe9c8;font-style:italic}#camp select,#camp button.a{font:700 14px "Courier New",monospace;padding:9px 10px;border:2px solid #f0d58c;background:#51415d;color:#fff4d5;border-radius:4px}#camp button.a:disabled{opacity:.45;border-color:#6b5d50}#camp button.a{cursor:pointer}#camp .row{display:flex;gap:8px;flex-wrap:wrap}#camp .row>*{flex:1 1 150px}#camp small{color:#b8aa94}';
    document.head.append(st);
    ov = document.createElement("div");
    ov.id = "camp";
    document.body.append(ov);
  }
  ov.hidden = false;
  ov.innerHTML = "";
  const ro = campRoster();
  if (cA >= ro.length) cA = 0;
  if (cB >= ro.length) cB = Math.min(1, ro.length - 1);
  const a = ro[cA],
    b = ro[cB],
    same = a === b;
  const el = (t, c, x) => {
    const e = document.createElement(t);
    if (c) e.className = c;
    if (x != null) e.textContent = x;
    return e;
  };
  const top = el("div", "top");
  top.append(
    el("h2", "", "Campamento · ronda " + ROUND + " superada"),
    el("span", "act", "Acciones: " + Math.max(0, CAMPA)),
  );
  if (SAFE) {
    const bk = el("button", "a", "← Volver al campamento");
    bk.type = "button";
    bk.onclick = () => {
      ov.hidden = true;
    };
    top.append(bk);
  }
  {
    const gb = el("button", "a", "👥 Grupo");
    gb.type = "button";
    gb.onclick = () => grupoUI();
    top.append(gb);
  }
  ov.append(top);
  const T = [
      ["torre", "Torre vigía · Vínculos"],
      ["casa", "Casa de la curandera"],
      ["taberna", "Prisioner" + gPr("as", "os") + " · Taberna"],
      ["mapa", "Mapa · Siguiente misión"],
    ].filter((x) => !(SAFE && x[0] === "mapa")),
    tl = el("div", "tiles");
  T.forEach(([k, n]) => {
    const t = el("button", "tile" + (campSel === k ? " on" : ""));
    t.type = "button";
    const im = document.createElement("img");
    im.src = CAMP_IMG[k];
    im.alt = n;
    t.append(im, el("span", "", n));
    t.onclick = () => {
      campSel = k;
      campMsg = "";
      campRet = null;
      campUI();
    };
    tl.append(t);
  });
  ov.append(tl);
  const pn = el("div", "pn");
  ov.append(pn);
  pn.append(el("div", "msg", campMsg));
  const mkSel = (v, f) => {
    const s = document.createElement("select");
    ro.forEach((u, i) => {
      const o = document.createElement("option");
      o.value = i;
      o.textContent =
        u.name +
        " Nv " +
        (u.lv || 1) +
        (BENCH.includes(u) ? " (reserva)" : "") +
        (u.alive ? "" : " (caída)");
      s.append(o);
    });
    s.value = v;
    s.onchange = () => {
      f(+s.value);
      campMsg = "";
      campUI();
    };
    return s;
  };
  const btn = (t, f, dis) => {
    const x = el("button", "a", t);
    x.type = "button";
    x.disabled = !!dis;
    x.onclick = f;
    return x;
  };
  if (campSel === "torre") {
    pn.append(el("b", "", "Torre vigía · Charlas y vínculos"));
    const r = el("div", "row");
    r.append(
      mkSel(cA, (v) => (cA = v)),
      mkSel(cB, (v) => (cB = v)),
    );
    pn.append(r);
    const pts = same ? 0 : bl(a, b),
      L = blv(pts);
    pn.append(
      el(
        "small",
        "",
        same
          ? gtxt("Elegí a dos aliadas distintas.")
          : "Vínculo: " +
              BLN[L] +
              " (" +
              pts +
              " pts) · en combate, estando juntas: " +
              [
                "sin bonus",
                "+1 ATQ",
                "+1 ATQ y +1 DEF",
                "+2 ATQ y +1 DEF",
                "+2 ATQ y +2 DEF",
                "+3 ATQ y +2 DEF",
              ][L] +
              " · cura +" +
              2 * L +
              prejNote(a, b),
      ),
    );
    const r2 = el("div", "row");
    r2.append(
      btn(
        "Conversar (+1, gratis una vez)",
        () => {
          const L = blv(bl(a, b));
          bondUp(a, b, 1, "charla");
          CTALK.add(bk(a, b));
          campVN("torre", a, b, vnCharla(a, b, L), "Torre vigía · Conversación");
        },
        same || CTALK.has(bk(a, b)),
      ),
      btn(
        "Reforzar amistad (+2 · 1 acción)",
        () => {
          CAMPA = Math.max(0, CAMPA - 1);
          const L = blv(bl(a, b));
          bondUp(a, b, 2, "amistad");
          campVN(
            ["torre", "taberna", "mapa", "mapa"][L],
            a,
            b,
            vnAmistad(a, b, L),
            "Reforzar amistad",
          );
        },
        same || CAMPA < 1,
      ),
    );
    pn.append(r2);
  } else if (campSel === "casa") {
    pn.append(el("b", "", "Casa de la curandera"));
    const r = el("div", "row");
    r.append(
      mkSel(cA, (v) => (cA = v)),
      mkSel(cB, (v) => (cB = v)),
    );
    pn.append(r);
    const n = (a && a.healer ? 14 : 10) + 2 * (same ? 0 : bnd(a, b));
    pn.append(
      el(
        "small",
        "",
        same
          ? "Elegí a una curandera y a quien curar (distintas)."
          : a.name +
              " cura a " +
              b.name +
              ": +" +
              n +
              " PV · después del campamento todas recuperan además la mitad de sus PV faltantes.",
      ),
    );
    const r2 = el("div", "row");
    r2.append(
      btn(
        "Curar a " + (b ? b.name : "…") + " (1 acción)",
        () => {
          const bf = b.hp;
          b.hp = Math.min(b.mhp, b.hp + n);
          const L0 = blv(bl(a, b));
          CAMPA = Math.max(0, CAMPA - 1);
          addB(a, b, 1);
          campMsg =
            a.name +
            " cura a " +
            b.name +
            ": +" +
            (b.hp - bf) +
            " PV (" +
            b.hp +
            "/" +
            b.mhp +
            ")" +
            (blv(bl(a, b)) > L0 ? " ¡Su vínculo ahora es «" + BLN[blv(bl(a, b))] + "»!" : "") +
            ".";
          campVN("casa", a, b, vnCurar(a, b, L0), "Casa de la curandera · Curación");
        },
        same || CAMPA < 1 || !b.alive || b.hp >= b.mhp,
      ),
    );
    pn.append(r2);
    const vs = ro.filter((u) => u.vamp);
    const vb = el("div", "row");
    if (vs.length) {
      vs.forEach((u) =>
        vb.append(
          btn(
            "Curar vampirismo de " + u.name + " (1 acción)",
            () => {
              u.vamp = false;
              CAMPA = Math.max(0, CAMPA - 1);
              const hh =
                (a && a !== u && a) ||
                ro.find((z) => z !== u && z.healer) ||
                ro.find((z) => z !== u);
              campMsg =
                (hh ? hh.name : "La curandera") +
                " purifica a " +
                u.name +
                ": el vampirismo desaparece.";
              if (hh)
                campVN(
                  "casa",
                  hh,
                  u,
                  vnVamp(hh, u, blv(bl(hh, u))),
                  "Casa de la curandera · Purificación",
                );
              else campUI();
            },
            CAMPA < 1,
          ),
        ),
      );
    } else vb.append(el("small", "", "Nadie sufre vampirismo por ahora."));
    pn.append(vb);
  } else if (campSel === "taberna") {
    prisUI(pn, el, btn);
  } else {
    pn.append(
      el("b", "", "Mapa · Ronda " + (ROUND + 1) + ((ROUND + 1) % 5 === 0 ? " · ¡Jefe!" : "")),
    );
    pn.append(
      el(
        "small",
        "",
        ((ROUND + 1) % 5 === 0 ? "Se acerca un jefe. " : "") +
          "Al partir, cada integrante recupera la mitad de los PV que le falten." +
          (prisoners().length
            ? " Hay " + prisoners().length + " prisioner" + gPr("as", "os") + " en la cárcel."
            : ""),
      ),
    );
    pn.append(btn("Partir a la ronda " + (ROUND + 1) + " →", () => startNextRound(true)));
  }
}
/* TEMPORAL: botón para saltar el combate e ir directo al campamento (quitar al terminar las pruebas) */
(function () {
  const b = document.createElement("button");
  b.id = "skipCamp";
  b.type = "button";
  b.textContent = "⏭";
  b.title = "Saltar ronda (temp)";
  b.style.cssText =
    'position:fixed;top:6px;left:66%;transform:translateX(-50%);z-index:99980;padding:6px 12px;border:2px dashed #f0d58c;background:rgba(40,30,50,.85);color:#fff4d5;font:700 12px "Courier New",monospace;border-radius:4px;cursor:pointer;opacity:.85';
  b.onclick = () => {
    if (over || SAFE) return;
    U.filter((u) => u.team).forEach((u) => {
      u.alive = false;
      u.hp = 0;
    });
    busy = false;
    hideMenu();
    checkEnd();
  };
  document.body.append(b);
})();

const campVN = (bg, a, b, l, t) => {
  if (vnOK(a) && vnOK(b)) vnPlay(bg, a, b, l, campUI, { title: t });
  else campUI();
};
function campPrejefe() {
  const ro = campRoster().filter(vnOK);
  let best = null,
    bv = -1;
  for (let i = 0; i < ro.length; i++)
    for (let j = i + 1; j < ro.length; j++) {
      const v = bl(ro[i], ro[j]) + Math.random() * 0.5;
      if (v > bv) {
        bv = v;
        best = [ro[i], ro[j]];
      }
    }
  const pk = ri(0, 6);
  window.__pk = pk;
  const bn = "el " + (pk < 6 ? MBOSS[pk].n : "Rey Esqueleto");
  const go = () => {
    $("camp").hidden = true;
    nextStage();
  };
  if (!best) {
    go();
    return;
  }
  const L = blv(bl(best[0], best[1]));
  vnPlay("mapa", best[0], best[1], vnPrejefe(best[0], best[1], L, bn), go, {
    black: true,
    title: "Víspera del jefe",
  });
}

/* ===== XP y niveles (como en el juego viejo: 100 XP por nivel, tope Nv 10) ===== */
/** Constantes de experiencia: 100 por nivel, tope 10 (20 si está promovida). */
const XPN = 100,
  LVCAP = 10,
  XP_PART = 15,
  XP_HEAL = 8;
const lvCap = (u) => (u && u.promo ? 20 : LVCAP);
let FORBID = 0,
  BPITY = 0;
let XPB = {},
  LASTA = null;
const xpKillVal = (t) => Math.round(8 + t.mhp * 1.1);
/** Sube de nivel a una unidad. */
function lvUp(u) {
  const ch = ["PV +2"];
  u.lv++;
  u.mhp += 2;
  u.hp += 2;
  if (u.mbase != null) u.mbase += 2;
  if (Math.random() < 0.5) {
    u.atk++;
    ch.push("ATQ +1");
  }
  if (Math.random() < 0.4) {
    u.def++;
    ch.push("DEF +1");
  }
  if (Math.random() < 0.4) {
    u.spd = uSpd(u) + 1;
    ch.push("VEL +1");
  }
  if (Math.random() < 0.3) {
    u.skl = uSkl(u) + 1;
    ch.push("HAB +1");
  }
  if (u.race === "humano") {
    const k = ["atk", "def", "mhp"][ri(0, 2)];
    u[k]++;
    if (k === "mhp") {
      u.hp++;
      if (u.mbase != null) u.mbase++;
    }
    ch.push({ atk: "ATQ", def: "DEF", mhp: "PV" }[k] + " +1 (humana)");
  }
  return ch;
}
/** Da experiencia a una unidad. */
function xpGive(u, x) {
  if (!u || u.team || u.summ || u.perm || x <= 0) return false;
  x = Math.round(x * streakMul());
  u.lv = u.lv || 1;
  u.xp = u.xp || 0;
  const r = XPB[u.name] || (XPB[u.name] = { g: 0, lv0: u.lv, ups: [] });
  if (u.lv >= lvCap(u)) {
    u.xp = 0;
    return false;
  }
  u.xp += x;
  r.g += x;
  let up = false;
  while (u.xp >= XPN && u.lv < lvCap(u)) {
    u.xp -= XPN;
    r.ups.push(lvUp(u));
    up = true;
  }
  if (u.lv >= lvCap(u)) u.xp = 0;
  if (up) {
    const P = ctr(u.c, u.r);
    float(P.x, P.y - 140, "¡Nv " + u.lv + "!", "#9dffb8");
    $("log").textContent += " ★ " + u.name + " sube a Nv " + u.lv + ".";
  }
  return up;
}
/** Experiencia por matar (solo el combate da XP). */
function xpKill(t) {
  const k = LASTA && !LASTA.team && LASTA.alive ? LASTA : sel && !sel.team ? sel : null;
  if (k) xpGive(k, xpKillVal(t));
  goldKill(t);
}
function xpEnd() {
  U.filter((u) => !u.team && u.alive && !u.perm).forEach((u) => xpGive(u, XP_PART));
  setTimeout(xpShow, 900);
}
function xpShow() {
  const rows = Object.entries(XPB);
  XPB = {};
  if (!rows.length) return;
  const ov = document.createElement("div");
  ov.id = "xpsum";
  ov.style.cssText =
    'position:fixed;inset:0;z-index:99996;display:flex;align-items:center;justify-content:center;padding:14px;background:rgba(5,7,15,.72);font-family:"Courier New",ui-monospace,monospace;color:#f8edcf;text-shadow:2px 2px 0 #000';
  const pn = document.createElement("div");
  pn.style.cssText =
    "box-sizing:border-box;width:min(560px,94vw);max-height:92vh;overflow:auto;padding:16px 18px;border:2px solid #f0d58c;border-radius:8px;background:linear-gradient(180deg,#2a2236,#16111f)";
  const h = document.createElement("div");
  h.textContent = "EXPERIENCIA";
  h.style.cssText =
    'font:900 20px "Courier New",monospace;letter-spacing:2px;color:#f4d27c;text-align:center;margin-bottom:10px';
  pn.append(h);
  const sb = document.createElement("div");
  sb.style.cssText = "text-align:center;margin:-4px 0 8px;font-size:13px;color:#ffd34d";
  sb.textContent =
    "Oro ganado en la ronda: " +
    GOLDR +
    (STREAK ? " · Racha ×" + STREAK + " (+" + STREAK * 20 + "% XP, oro y botín)" : "");
  pn.append(sb);
  for (const [n, r] of rows) {
    const u = U.find((z) => !z.team && z.name === n);
    if (!u) continue;
    const d = document.createElement("div");
    d.style.cssText =
      "margin:8px 0;padding:6px 8px;background:rgba(255,255,255,.05);border-radius:4px";
    const lvl = u.lv >= lvCap(u) ? "Nv " + u.lv + " (MÁX)" : "Nv " + u.lv;
    const a = document.createElement("div");
    a.style.cssText = "display:flex;justify-content:space-between;font-weight:800";
    a.innerHTML = "<span></span><span></span>";
    a.children[0].textContent = n + " · " + (r.ups.length ? "Nv " + r.lv0 + " → " + u.lv : lvl);
    a.children[1].textContent = "+" + r.g + " XP";
    d.append(a);
    const bar = document.createElement("div");
    bar.style.cssText =
      "height:9px;margin:5px 0;background:#0b0813;border:1px solid #5a4a6a;border-radius:3px;overflow:hidden";
    const f = document.createElement("div");
    f.style.cssText =
      "height:100%;background:linear-gradient(90deg,#6ad08a,#b8ffc9);width:" +
      (u.lv >= lvCap(u) ? 100 : (u.xp / XPN) * 100) +
      "%";
    bar.append(f);
    d.append(bar);
    if (r.ups.length) {
      const c = document.createElement("div");
      c.style.cssText = "font-size:13px;color:#9dffb8";
      c.textContent = r.ups
        .map((x, i) => "Nv " + (r.lv0 + i + 1) + ": " + x.join(", "))
        .join("  |  ");
      d.append(c);
    } else {
      const c = document.createElement("div");
      c.style.cssText = "font-size:12px;color:#b8aa94";
      c.textContent =
        u.lv >= lvCap(u)
          ? "Nivel máximo alcanzado."
          : "Faltan " + (XPN - u.xp) + " XP para el siguiente nivel.";
      d.append(c);
    }
    pn.append(d);
  }
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = "Continuar";
  b.style.cssText =
    'display:block;margin:12px auto 0;padding:10px 26px;border:2px solid #f0d58c;background:#51415d;color:#fff4d5;font:800 15px "Courier New",monospace;cursor:pointer';
  b.onclick = () => ov.remove();
  pn.append(b);
  ov.append(pn);
  document.body.append(ov);
}

/* ===== VEL y HAB ===== */
const SPDB = {
    xio: 5,
    h0: 4,
    h1: 5,
    h2: 6,
    h3: 5,
    h4: 2,
    h5: 5,
    h6: 8,
    custom: 5,
    s0: 4,
    s1: 4,
    s2: 4,
    s3: 4,
    s4: 4,
    s5: 4,
    kn: 5,
    boss: 4,
    m_lobo: 7,
    m_cerdo: 4,
    m_slime: 2,
  },
  SPDS = { lobo: 7, minotauro: 3, cerdo: 4, demonio_menor: 5, espectro: 6, slime: 2 };
const SKLB = {
    xio: 5,
    h0: 3,
    h1: 4,
    h2: 6,
    h3: 5,
    h4: 3,
    h5: 5,
    h6: 5,
    custom: 4,
    s0: 3,
    s1: 3,
    s2: 3,
    s3: 3,
    s4: 3,
    s5: 3,
    kn: 6,
    boss: 4,
    m_lobo: 4,
    m_cerdo: 3,
    m_slime: 2,
  },
  SKLS = { lobo: 4, minotauro: 3, cerdo: 3, demonio_menor: 4, espectro: 5, slime: 2 };
const uSpd = (u) => {
  if (u.spd == null)
    u.spd =
      u.species && SPDS[u.species] != null
        ? SPDS[u.species]
        : SPDB[u.img] != null
          ? SPDB[u.img]
          : 4;
  return u.spd;
};
const uSkl = (u) => {
  if (u.skl == null)
    u.skl =
      (u.species && SKLS[u.species] != null
        ? SKLS[u.species]
        : SKLB[u.img] != null
          ? SKLB[u.img]
          : 3) + (u.boss && u.species ? 2 : 0);
  return u.skl;
};
const eSpd = (u) => uSpd(u) + ((u.wp && wb(u) && wb(u).s) || 0) - (u.slow > 0 ? 2 : 0);

/* ===== Prisioneras y reclutamiento ===== */
const PCAP = 10,
  HOMEC = [
    [1, 4],
    [0, 6],
    [1, 8],
    [0, 3],
    [1, 3],
    [0, 9],
    [1, 9],
    [0, 2],
    [1, 2],
    [0, 10],
    [1, 10],
    [0, 1],
    [1, 1],
    [0, 11],
  ];
const vnOK = (u) => !u.rec || u.orig === "kn";
const pWeapon = (u) =>
  u.species
    ? {
        lobo: "Colmillos",
        minotauro: "Cuernos",
        cerdo: "Colmillos",
        demonio_menor: "Garras",
        espectro: "Toque espectral",
        slime: "Cuerpo viscoso",
      }[u.species] || "Garras"
    : u.img === "kn"
      ? "Arco murciélago"
      : u.img === "boss"
        ? "Espada del rey"
        : "Espada herrumbrosa";
const campParty = () =>
  SAFE && SAVED
    ? SAVED.U.filter((u) => !u.team && !u.perm).concat(SAVED.bench)
    : U.filter((u) => !u.team && !u.perm).concat(BENCH);
/** Lista de prisioneros. */
/** v103: CÁRCEL. Las prisioneras ya no se liberan solas al partir: quedan presas varias rondas. */
let CARCEL = [];
const prisoners = () => (SAFE && SAVED ? SAVED.U : U).filter((u) => u.team && !u.perm && !u.noPris).concat(CARCEL);
/** Al partir a la ronda: las prisioneras sin decidir pasan a la cárcel (salen del tablero). */
function carcelGuardar() {
  const L = SAFE && SAVED ? SAVED.U : U;
  for (const u of L.filter((u) => u.team && !u.perm && !u.noPris)) {
    L.splice(L.indexOf(u), 1);
    u.presa = (u.presa || 0) + 1;
    if (!CARCEL.includes(u)) CARCEL.push(u);
  }
  for (const u of CARCEL) u.presa = (u.presa || 0) + 0;
}
const carcelSacar = (u) => {
  const i = CARCEL.indexOf(u);
  if (i >= 0) CARCEL.splice(i, 1);
};
/** Precio de venta de una prisionera. */
/** v105: eliminar a una presa (no hay venta ni canje de prisioneras, por decisión del creador). */
function prisEliminar(u) {
  rmU(u);
  carcelSacar(u);
  campMsg = u.name + " ya no volverá a molestar.";
}
function homeCell() {
  const used = new Set(
    U.filter((u) => !u.team)
      .concat(BENCH)
      .map((u) => (u.hc || [u.c, u.r]).join(",")),
  );
  for (const p of HOMEC) if (p[1] < N && !used.has(p.join(","))) return p;
  for (let c = 0; c < 2; c++) for (let r = 0; r < N; r++) if (!used.has(c + "," + r)) return [c, r];
  return [0, 0];
}
function uniqueName(u) {
  const names = new Set(U.filter((z) => z !== u && !z.team).map((z) => z.name));
  if (!names.has(u.name)) return;
  let n = 2;
  while (names.has(u.name + " " + n)) n++;
  u.name += " " + n;
}
function toAlly(u) {
  uniqueName(u);
  uSpd(u);
  uSkl(u);
  const wn = pWeapon(u),
    k0 = u.img,
    mk2 = k0 + "_r";
  if (!IM[mk2] && IM[k0]) {
    const s = IM[k0],
      c = document.createElement("canvas");
    c.width = s.width;
    c.height = s.height;
    const x = c.getContext("2d");
    x.translate(c.width, 0);
    x.scale(-1, 1);
    x.drawImage(s, 0, 0);
    IM[mk2] = c;
  }
  if (IM[mk2]) {
    u.orig = k0;
    u.img = mk2;
  }
  u.team = 0;
  u.rec = true;
  u.alive = true;
  u.alpha = 1;
  u.pile = false;
  u.pileT = 0;
  u.done = false;
  u.tint = null;
  Object.assign(u, HOME);
  u.pose = Object.assign({}, POSE0);
  u.hot = 0;
  u.face = 1;
  u.boss = false;
  u.uniq = null;
  u.rush = 0;
  u.taunt = 0;
  u.cd = 0;
  u.hp = Math.max(1, Math.ceil(u.mhp * 0.5));
  u.wp = [{ n: wn, a: 0, m: 0, r: 0 }];
  u.wi = 0;
  u.acc = [];
  u.ai = -1;
  u.pot = 1;
  u.lv = 1;
  u.xp = 0;
  u.hc = homeCell();
  u.c = u.hc[0];
  u.r = u.hc[1];
}
/** Recluta a un prisionero. */
function prisRecruit(u) {
  CAMPA = Math.max(0, CAMPA - 1);
  if (CARCEL.includes(u)) {
    carcelSacar(u);
    (SAFE && SAVED ? SAVED.U : U).push(u);
  }
  const n = u.name;
  toAlly(u);
  campMsg = u.name + " se une al grupo (Nv 1, con la mitad de sus PV).";
  {
    const UU = SAFE && SAVED ? SAVED.U : U,
      BB = SAFE && SAVED ? SAVED.bench : BENCH;
    if (UU.filter((z) => !z.team && !z.perm).length > SQUADCAP) {
      UU.splice(UU.indexOf(u), 1);
      BB.push(u);
      campMsg += " Queda en la reserva: la escuadra está llena.";
    }
  }
}
/** Libera a un prisionero. */
function prisRelease(u) {
  rmU(u);
  carcelSacar(u);
  const hs = campParty().filter((z) => !z.rec);
  const h = hs[ri(0, hs.length - 1)];
  let t = u.name + " es " + gx(u, "liberada", "liberado") + ".";
  if (h) {
    h.pot++;
    t += " " + gx(u, "Agradecida", "Agradecido") + ", deja una poción para " + h.name + ".";
  }
  campMsg = t;
}
function prisFace(u, h) {
  const c = document.createElement("canvas"),
    im = IM[u.img];
  c.height = h;
  c.width = im ? Math.max(10, Math.round((im.width * h) / im.height)) : h;
  if (im) c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
  c.style.cssText =
    "height:" + h + "px;width:auto;justify-self:center;border:0;image-rendering:auto";
  return c;
}
/** Pantalla de prisioneros (reclutar / liberar). */
function prisUI(pn, el, btn) {
  const pr = prisoners(),
    party = campParty(),
    full = party.length >= PCAP;
  pn.append(el("b", "", "Prisioner" + gPr("as", "os") + " · Cárcel"));
  pn.append(
    el(
      "small",
      "",
      "Grupo: " +
        party.length +
        "/" +
        PCAP +
        ". Convencerla de unirse cuesta 1 acción; liberarla es gratis y deja una poción de agradecimiento; eliminarla la saca del juego. " + gPr("Las", "Los") + " que no decidas quedan presas en la cárcel.",
    ),
  );
  if (!pr.length) pn.append(el("small", "", "No hay prisioneras por ahora."));
  pr.forEach((u) => {
    const row = el("div", "");
    row.style.cssText =
      "display:grid;grid-template-columns:70px 1fr;gap:10px;align-items:center;border-top:1px solid #4a3d33;padding-top:8px";
    const info = el("div", "");
    info.style.cssText = "display:grid;gap:4px";
    info.append(
      el("b", "", u.name + (u.boss ? " · JEFA" : "")),
      el(
        "small",
        "",
        "PV " +
          u.mhp +
          " · ATQ " +
          u.atk +
          " · DEF " +
          u.def +
          " · MOV " +
          u.mov +
          " · VEL " +
          uSpd(u) +
          " · HAB " +
          uSkl(u) +
          (u.pas ? " · " + u.pas : ""),
      ),
    );
    const r = el("div", "row");
    r.append(
      btn(
        "Convencer de unirse (1 acción)",
        () => {
          prisRecruit(u);
          campUI();
        },
        CAMPA < 1 || full,
      ),
      btn("Liberar", () => {
        prisRelease(u);
        campUI();
      }),
      btn("Eliminar", () => {
        prisEliminar(u);
        campUI();
      }),
      btn("Interrogar (pronto)", () => {}, true),
    );
    {
      const d = campParty().find(isDom);
      if (d && u.species && BEAST[u.species]) {
        bInit(d);
        r.append(
          btn(
            "Domar como bestia de " + d.name + " (1 acción)",
            () => {
              bTame(d, u);
              campUI();
            },
            CAMPA < 1 || d.beasts.length >= 4,
          ),
        );
      }
    }
    info.append(r);
    row.append(prisFace(u, 64), info);
    pn.append(row);
  });
  pn.append(el("b", "", "Retirar del grupo"));
  const rb = el("div", "row");
  party.forEach((u) => {
    const sure = campRet === u;
    rb.append(
      btn(
        sure ? "¿Seguro? Despedir a " + u.name : "Despedir a " + u.name,
        () => {
          if (!sure) {
            campRet = u;
            campUI();
            return;
          }
          rmU(u);
          const j = BENCH.indexOf(u);
          if (j >= 0) BENCH.splice(j, 1);
          if (SAVED) {
            const k = SAVED.bench.indexOf(u);
            if (k >= 0) SAVED.bench.splice(k, 1);
          }
          campRet = null;
          campMsg = u.name + " deja el grupo para siempre.";
          campUI();
        },
        party.length <= 2,
      ),
    );
  });
  pn.append(rb);
  pn.append(
    el("small", "", "Despedir es definitivo. El grupo debe conservar al menos 2 integrantes."),
  );
  squadUI(
    pn,
    el,
    btn,
    () => U,
    () => BENCH,
    campUI,
  );
}

/* ===== Rondas procedurales, racha, oro, jefes cada 5 ===== */
