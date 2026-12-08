/* ============================================================================
 * juego-17-guardado.js  ·  Guardado y título
 * ----------------------------------------------------------------------------
 * Guardado/carga de partida y pantalla de título.
 *
 * Forma parte del juego (juego.html). Los archivos juego-NN-*.js se cargan EN
 * ORDEN y comparten el mismo ámbito global: lo declarado en uno se puede usar
 * en los siguientes (y las funciones, en cualquiera una vez cargado todo).
 *
 * Declaraciones de este archivo:
 *   PACTO_VER, CK, unitSer, snapGame, svRead, svWrite, svDel, ckptTake, loadSnap, svDesc, SVCSS, svEl, svBtn, svLatest, titleShow, openSV
 * ============================================================================ */
/** Punto de guardado y constantes de guardado (claves de localStorage). */
let CK = null;
const SVN = ["auto", 1, 2, 3],
  SVKEY = (k) => "pacto_save_" + k,
  SKIP = new Set(["rig", "rc", "pose", "tint"]);
function unitSer(u) {
  const o = {};
  for (const k in u) {
    if (SKIP.has(k)) continue;
    const v = u[k];
    if (typeof v === "function" || v === undefined) continue;
    if (v && typeof v === "object" && !Array.isArray(v) && ("mhp" in v || "rig" in v)) continue;
    o[k] = v;
  }
  return JSON.parse(
    JSON.stringify(o, (k, v) =>
      k !== "" && v && typeof v === "object" && !Array.isArray(v) && "mhp" in v ? undefined : v,
    ),
  );
}
/** Toma una instantánea del estado del juego. */
function snapGame() {
  return {
    v: 1,
    ts: Date.now(),
    round: ROUND,
    gold: GOLD,
    streak: STREAK,
    forbid: FORBID,
    bpity: BPITY,
    xpb: XPB,
    bond: Object.assign({}, BOND),
    safedone: SAFEDONE,
    heroes: U.filter((u) => !u.team && !u.summ).map(unitSer),
    bench: BENCH.map(unitSer),
    carcel: (typeof CARCEL !== "undefined" ? CARCEL : []).map(unitSer), // v103
  };
}
function svRead(k) {
  try {
    const s = JSON.parse(localStorage.getItem(SVKEY(k)) || "null");
    return s && s.v === 1 && Array.isArray(s.heroes) ? s : null;
  } catch (e) {
    return null;
  }
}
/** Escribe un guardado. */
function svWrite(k, s) {
  try {
    localStorage.setItem(SVKEY(k), JSON.stringify(s));
    return true;
  } catch (e) {
    return false;
  }
}
function svDel(k) {
  try {
    localStorage.removeItem(SVKEY(k));
  } catch (e) {}
}
function ckptTake() {
  try {
    if (SAFE) return;
    CK = snapGame();
    if (!window.__boot) svWrite("auto", CK);
  } catch (e) {
    console.warn("autosave", e);
  }
}
/** Carga un guardado. */
function loadSnap(s) {
  const rebuild = (h) => {
    const u = mk(h.name, h.img, 0, h.mhp, h.atk, h.def, h.mov, h.rng, [h.c, h.r]);
    Object.assign(u, h);
    u.team = 0;
    u.done = false;
    return u;
  };
  const hs = s.heroes.map(rebuild),
    bn = (s.bench || []).map(rebuild);
  if (typeof CARCEL !== "undefined") CARCEL = (s.carcel || []).map(rebuild); // v103
  hideMenu();
  campReset();
  for (const k in s.bond) BOND[k] = s.bond[k];
  anyBond = Object.keys(s.bond || {}).length > 0;
  SAFE = false;
  SAVED = null;
  BENCH = bn;
  MAGA = 0;
  DOMA = 0;
  XPB = s.xpb || {};
  GOLD = s.gold || 0;
  GOLDR = 0;
  STREAK = s.streak || 0;
  FORBID = s.forbid || 0;
  BPITY = s.bpity || 0;
  NEXTBOSS = null;
  SAFEDONE = !!s.safedone;
  ROUND = s.round;
  armStock = null;
  shopStock = null;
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
  forgeOn = false;
  pactOn = false;
  necroSk = null;
  fx.length = 0;
  fl.length = 0;
  const c = $("camp");
  if (c) c.hidden = true;
  U = hs;
  spawnRound(ROUND);
  turn = 1;
  turnLabel();
  goldSet();
  spawnMaga() || spawnDom();
  lootLog.length = 0;
  renderLoot();
  floorDirty = true;
  $("log").textContent = "Partida cargada: ronda " + ROUND + ".";
  $("info").textContent = "Toca una heroína para empezar.";
  showBanner("Ronda " + ROUND);
  ckptTake();
}
function svDesc(s) {
  const hs = s.heroes.filter((u) => !u.perm),
    lv = hs.length
      ? Math.round((hs.reduce((a, u) => a + (u.lv || 1), 0) / hs.length) * 10) / 10
      : 0;
  return (
    "Ronda " +
    s.round +
    " · " +
    s.gold +
    " oro · " +
    hs.length +
    " héroes (nv medio " +
    lv +
    ") · " +
    new Date(s.ts).toLocaleString("es")
  );
}
/** Versión que se está jugando. Sale sola del "?v=NN" con el que se cargó ESTE archivo
 *  (el mismo número que se sube en index.html, creador.html y juego.html en cada entrega),
 *  así no hay que acordarse de cambiarla en otro lado. Si el navegador sirviera un juego
 *  viejo desde la caché, acá se vería el número viejo. "?" = no se pudo leer. */
const PACTO_VER = (function () {
  try {
    const m = /[?&]v=(\d+)/.exec(document.currentScript.src);
    return m ? m[1] : "?";
  } catch (e) {
    return "?";
  }
})();
const SVCSS =
  '#ttl,#svui{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;font-family:Georgia,serif;color:#f3e6c4;-webkit-user-select:none;user-select:none}#ttl{z-index:99992;background:#0b0907}#svui{z-index:99997;background:rgba(0,0,0,.72)}#ttl .bg{position:absolute;inset:0;background-size:cover;background-position:center;filter:blur(3px) brightness(.38) saturate(1.1)}#ttl .bg:after{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at center,transparent 30%,#000 100%)}.svbox{position:relative;max-width:min(94vw,560px);width:100%;max-height:92vh;overflow:auto;padding:18px;border:2px solid #d9a441;border-radius:10px;background:rgba(18,13,9,.9);box-shadow:0 0 40px #000;text-align:center}.svbox h1{margin:4px 0 2px;font-size:clamp(26px,6vw,46px);letter-spacing:3px;color:#d9a441;text-shadow:0 0 18px rgba(217,164,65,.45),2px 2px 0 #000}.svbox h2{margin:0 0 10px;font-size:18px;color:#d9a441}.svbox .sub{margin:0 0 16px;font-size:13px;opacity:.75;letter-spacing:2px}.svbox button{display:block;width:100%;margin:8px 0;padding:11px 14px;font:bold 15px Georgia,serif;color:#f3e6c4;background:#2a1d12;border:2px solid #8a6a2a;border-radius:6px;cursor:pointer}.svbox button:hover:not(:disabled){background:#3b2916;border-color:#f0d58c}.svbox button:disabled{opacity:.4;cursor:default}.svbox .row{display:flex;gap:6px;align-items:center;margin:8px 0;padding:8px;border:1px solid #5a4520;border-radius:6px;background:rgba(0,0,0,.35);text-align:left}.svbox .row .t{flex:1 1 auto;font-size:12px;line-height:1.35}.svbox .row b{display:block;font-size:13px;color:#f0d58c}.svbox .row button{width:auto;margin:0;padding:6px 9px;font-size:12px}.svbox .msg{min-height:18px;font-size:12px;color:#f0d58c;margin:6px 0}.svbox .sm{font-size:11px;opacity:.7;margin-top:8px}.svbox .ver{font-size:11px;letter-spacing:2px;opacity:.55;margin:10px 0 0}';
function svEl(t, c, x) {
  const e = document.createElement(t);
  if (c) e.className = c;
  if (x != null) e.textContent = x;
  return e;
}
function svBtn(t, f, dis) {
  const b = svEl("button", "", t);
  b.type = "button";
  b.disabled = !!dis;
  b.onclick = f;
  return b;
}
(function () {
  const s = document.createElement("style");
  s.textContent = SVCSS;
  document.head.append(s);
})();
function svLatest() {
  let best = null,
    bk = null;
  for (const k of SVN) {
    const s = svRead(k);
    if (s && (!best || s.ts > best.ts)) {
      best = s;
      bk = k;
    }
  }
  return best ? { s: best, k: bk } : null;
}
/** Muestra la pantalla de título. */
function titleShow() {
  let o = $("ttl");
  if (o) o.remove();
  o = svEl("div");
  o.id = "ttl";
  const bg = svEl("div", "bg");
  try {
    bg.style.backgroundImage = "url(" + CAMPBG + ")";
  } catch (e) {}
  o.append(bg);
  const bx = svEl("div", "svbox");
  bx.append(svEl("h1", "", "EL PACTO DE CENIZA"), svEl("p", "sub", "TÁCTICA DE HEROÍNAS"));
  const lt = svLatest();
  bx.append(
    svBtn(
      lt ? "Continuar · ronda " + lt.s.round : "Continuar",
      () => {
        loadSnap(lt.s);
        o.remove();
      },
      !lt,
    ),
    svBtn("Nueva partida", () => {
      if (window.parent && window.parent !== window) {
        try {
          parent.postMessage({ type: "PACTO_NEW" }, "*");
          o.remove();
          return;
        } catch (e) {}
      }
      init();
      o.remove();
    }),
    svBtn("Cargar partida", () => openSV("title")),
  );
  bx.append(svEl("p", "sm", "El juego guarda solo al empezar cada ronda."));
  // ?v=1090 → "v109": desde la v106 el último dígito es la compilación y no se muestra
  bx.append(svEl("p", "ver", "v" + (PACTO_VER.length >= 4 ? PACTO_VER.slice(0, -1) : PACTO_VER)));
  o.append(bx);
  document.body.append(o);
}
/** Abre la lista de guardados. */
function openSV(from) {
  let o = $("svui");
  if (o) o.remove();
  o = svEl("div");
  o.id = "svui";
  const bx = svEl("div", "svbox");
  o.append(bx);
  const msg = svEl("div", "msg", "");
  const draw = () => {
    bx.textContent = "";
    bx.append(svEl("h2", "", from === "game" ? "Guardar / Cargar partida" : "Cargar partida"));
    if (from === "game")
      bx.append(
        svEl(
          "div",
          "sm",
          "Se guarda el inicio de la ronda actual (" + (CK ? "ronda " + CK.round : "—") + ").",
        ),
      );
    for (const k of SVN) {
      const s = svRead(k),
        r = svEl("div", "row"),
        t = svEl("div", "t");
      t.append(
        svEl("b", "", k === "auto" ? "Autoguardado" : "Ranura " + k),
        document.createTextNode(s ? svDesc(s) : "— vacía —"),
      );
      r.append(t);
      if (from === "game" && k !== "auto")
        r.append(
          svBtn(
            "Guardar",
            () => {
              if (!CK) return;
              const ok = svWrite(k, Object.assign({}, CK, { ts: Date.now() }));
              msg.textContent = ok
                ? "Guardado en la ranura " + k + "."
                : "No se pudo guardar (almacenamiento bloqueado). Usa «Exportar».";
              draw();
            },
            !CK,
          ),
        );
      r.append(
        svBtn(
          "Cargar",
          () => {
            loadSnap(s);
            o.remove();
            const t = $("ttl");
            if (t) t.remove();
          },
          !s,
        ),
      );
      r.append(
        svBtn(
          "⬇",
          () => {
            const a = document.createElement("a");
            a.href = URL.createObjectURL(
              new Blob([JSON.stringify(s)], { type: "application/json" }),
            );
            a.download = "pacto_" + k + ".json";
            document.body.append(a);
            a.click();
            a.remove();
          },
          !s,
        ),
      );
      if (k !== "auto")
        r.append(
          svBtn(
            "🗑",
            () => {
              svDel(k);
              draw();
            },
            !s,
          ),
        );
      bx.append(r);
    }
    bx.append(msg);
    const inp = document.createElement("input");
    inp.type = "file";
    inp.accept = ".json,.txt,application/json,*/*";
    inp.hidden = true;
    inp.onchange = async () => {
      try {
        const s = JSON.parse(await inp.files[0].text());
        if (!s || s.v !== 1 || !Array.isArray(s.heroes)) throw 0;
        const k = [1, 2, 3].find((z) => !svRead(z)) || 3;
        svWrite(k, s);
        msg.textContent = "Importada en la ranura " + k + ".";
      } catch (e) {
        msg.textContent = "Ese archivo no es una partida válida.";
      }
      draw();
    };
    bx.append(
      inp,
      svBtn("Importar archivo de partida", () => inp.click()),
    );
    if (from === "game") {
      bx.append(
        svBtn("Nueva partida", () => {
          if (confirm("¿Empezar una partida nueva? Perderás el progreso no guardado.")) {
            init();
            o.remove();
          }
        }),
        svBtn("Pantalla de inicio", () => {
          o.remove();
          titleShow();
        }),
      );
    }
    bx.append(svBtn("Cerrar", () => o.remove()));
  };
  draw();
  document.body.append(o);
}
(function () {
  const b = document.createElement("button");
  b.id = "svBtn";
  b.type = "button";
  b.textContent = "💾";
  b.title = "Guardar / Cargar / Nueva partida";
  b.style.cssText =
    "position:fixed;top:4px;left:79%;transform:translateX(-50%);z-index:99980;width:26px;height:26px;padding:0!important;font-size:14px;line-height:18px;text-align:center;opacity:.85";
  b.onclick = () => openSV("game");
  document.body.append(b);
})();
