/* ============================================================================
 * juego-14-textos.js  ·  Textos
 * ----------------------------------------------------------------------------
 * Cargador/intérprete de paquetes de textos.
 *
 * Forma parte del juego (juego.html). Los archivos juego-NN-*.js se cargan EN
 * ORDEN y comparten el mismo ámbito global: lo declarado en uno se puede usar
 * en los siguientes (y las funciones, en cualquiera una vez cargado todo).
 *
 * Declaraciones de este archivo:
 *   TXTP, TXP, txParse, txResolve, packLines, txSave, txAdd, txPanel
 * ============================================================================ */
/** Textos personalizados (clave pacto_textos) por NPC. */
const TXTP = {},
  TXKEY = "pacto_textos",
  TXNPC = [
    "burdel",
    "huevo",
    "margarett",
    "analstacia",
    "conchita",
    "ragkma",
    "victida",
    "mercader",
    "herrero",
    "curandera",
    "escuadra",
    "papiros",
    "gestor",
    "aldeano1",
    "torre",
    "casa",
    "taberna",
  ];
const TXP = {
  beso: "beso",
  besa: "beso",
  corazon: "cora",
  corazón: "cora",
  cora: "cora",
  espalda: "espalda",
  alerta: "alerta",
  preocupada: "alerta",
  mira: "alerta",
};
const TXG = {
  hop: "hop",
  salta: "hop",
  spin: "spin",
  gira: "spin",
  away: "away",
  aparta: "away",
  shake: "shake",
  niega: "shake",
  bob: "bob",
  asiente: "bob",
  lean: "lean",
  inclina: "lean",
  droop: "droop",
  desanima: "droop",
  step: "step",
  paso: "step",
};
/** Interpreta un archivo de textos. */
function txParse(txt) {
  const m = txt.match(/content="([\s\S]*?)"\s*\/>/);
  if (m && /<grok/.test(txt)) txt = m[1];
  const out = [],
    err = [];
  let P = null,
    S = null,
    Q = null,
    cur = null;
  const newP = (k) => {
    P = { npc: k, mode: "nsfw", bg: null, scenes: {}, names: [], izq: null, der: null };
    out.push(P);
    S = null;
    Q = null;
    cur = null;
  };
  const sceneOf = (n) => {
    S = P.scenes[n] || (P.scenes[n] = []);
    Q = null;
    cur = null;
    return S;
  };
  const target = () => (cur != null && Q ? Q.blocks[cur] : S);
  const mkLine = (name, rest) => {
    const tags = [];
    let t = rest
      .replace(/\[([^\]]*)\]/g, (a, b) => {
        tags.push(b.trim().toLowerCase());
        return "";
      })
      .trim();
    let em = null;
    const e = t.match(/\p{Extended_Pictographic}️?|[♪♥…]$/u);
    if (e) {
      em = e[0];
      t = t.replace(e[0], "").trim();
    }
    let fx = "",
      pose = null;
    for (const g of tags) {
      if (TXG[g] && !fx) fx = TXG[g];
      if (TXP[g]) pose = TXP[g];
    }
    return { name, t, fx, em, pose };
  };
  for (let raw of txt.replace(/^\uFEFF/, "").split(/\r?\n/)) {
    const ln = raw
      .trim()
      .replace(/^[>•#\s]+/, "")
      .replace(/^-\s+/, "")
      .replace(/\*|__/g, "")
      .trim();
    if (!ln) continue;
    let a;
    if ((a = ln.match(/^@NPC\s+(\S+)/i))) {
      const k = a[1].toLowerCase();
      if (!TXNPC.includes(k))
        err.push("NPC desconocido: " + k + " (válidos: " + TXNPC.join(", ") + ")");
      newP(k);
      continue;
    }
    if (!P) {
      newP("burdel");
      err.push("No había línea @NPC: lo tomé como «burdel»");
    }
    if ((a = ln.match(/^@MODO\s+(\S+)/i))) {
      P.mode = /sfw|todo|all/i.test(a[1]) && !/nsfw/i.test(a[1]) ? "sfw" : "nsfw";
      continue;
    }
    if ((a = ln.match(/^@FONDO\s+(\S+)/i))) {
      P.bg = a[1];
      continue;
    }
    if ((a = ln.match(/^@IZQ\s+(.+)/i))) {
      P.izq = a[1].trim().toUpperCase();
      continue;
    }
    if ((a = ln.match(/^@DER\s+(.+)/i))) {
      P.der = a[1].trim().toUpperCase();
      continue;
    }
    if ((a = ln.match(/^@ESCENA\s+(\S+)/i))) {
      sceneOf(a[1].toLowerCase());
      continue;
    }
    if (!S) sceneOf("primera");
    if ((a = ln.match(/^PREGUNTA:\s*(.*)$/i))) {
      Q = { q: a[1], labels: [], blocks: {} };
      S.push({ Q });
      cur = null;
      continue;
    }
    if (Q && (a = ln.match(/^(\d)[\).]\s*(.*)$/))) {
      const n = +a[1] - 1;
      if (Q.labels[n] == null) Q.labels[n] = a[2].trim();
      if (!Q.blocks[n]) Q.blocks[n] = [];
      cur = n;
      continue;
    }
    if ((a = ln.match(/^([^:\[\]]{1,32}):\s*(.*)$/))) {
      let name = a[1]
        .replace(/\(.*?\)/g, "")
        .trim()
        .toUpperCase();
      if (
        /^(JUGADOR|JUGADORA|TÚ|TU|YO|PROTAGONISTA|HEROÍNA|HEROINA|HÉROE|HEROE|PLAYER)$/.test(name)
      )
        name = "JUGADOR";
      const L = mkLine(name, a[2].replace(/^\s*[«"“]\s*/, "").replace(/\s*[»"”]\s*$/, ""));
      if (name !== "JUGADOR" && !P.names.includes(name)) P.names.push(name);
      const tg = target();
      if (!tg) {
        err.push("Línea sin escena: " + ln.slice(0, 40));
        continue;
      }
      tg.push(L);
      continue;
    }
    err.push("No entendí: " + ln.slice(0, 50));
  }
  return { packs: out, err };
}
function txResolve(P, lead, pair) {
  const iz = P.izq || P.names.find((n) => /ABIGAIL/.test(n)) || P.names[0],
    de = P.der || P.names.find((n) => /SIRI/.test(n)) || P.names[1];
  const side = (n) =>
    n === "JUGADOR" ? (pair ? 2 : 1) : n === iz ? 0 : n === de ? 1 : pair ? 1 : 1;
  const conv = (arr) => {
    const o = [];
    for (const e of arr) {
      if (e.Q) {
        const Q = e.Q,
          ch = Q.labels.filter((x) => x != null);
        o.push({ q: Q.q, ch: Q.labels.map((x) => x || "…"), cb: (k) => conv(Q.blocks[k] || []) });
      } else {
        const w = side(e.name);
        o.push([
          w,
          e.t.replace(/\bJUGADOR\b/g, lead.name),
          e.fx,
          e.em,
          w === 2 ? lead.name : undefined,
          e.pose || null,
        ]);
      }
    }
    return o;
  };
  return conv;
}
function packLines(role, first, lead, pair) {
  const P = TXTP[role];
  if (!P || (P.mode !== "sfw" && pzMode() !== "nsfw")) return null;
  const sc =
    P.scenes[first ? "primera" : "repetida"] ||
    P.scenes.primera ||
    P.scenes[Object.keys(P.scenes)[0]];
  if (!sc || !sc.length) return null;
  return txResolve(P, lead, pair)(sc);
}
function txSave() {
  try {
    const o = {};
    for (const k in TXTP) o[k] = TXTP[k].raw;
    localStorage.setItem(TXKEY, JSON.stringify(o));
  } catch (e) {}
}
function txAdd(txt) {
  const r = txParse(txt);
  let n = 0;
  for (const P of r.packs) {
    if (!TXNPC.includes(P.npc) || !Object.keys(P.scenes).length) continue;
    P.raw = txt;
    if (P.bg && P.bg !== "") P.bg = P.bg;
    TXTP[P.npc] = P;
    n++;
  }
  txSave();
  return { n, err: r.err, packs: r.packs.map((p) => p.npc) };
}
(function () {
  try {
    const o = JSON.parse(localStorage.getItem(TXKEY) || "{}");
    for (const k in o) {
      const r = txParse(o[k]);
      for (const P of r.packs) {
        if (TXNPC.includes(P.npc) && Object.keys(P.scenes).length) {
          P.raw = o[k];
          TXTP[P.npc] = P;
        }
      }
    }
  } catch (e) {}
})();
/** Panel de textos (el botón fue retirado del HUD). */
function txPanel() {
  let ov = $("txov");
  if (ov) {
    ov.remove();
    return;
  }
  ov = E(
    "div",
    'position:fixed;inset:0;z-index:99997;display:flex;align-items:center;justify-content:center;padding:14px;background:rgba(5,7,15,.78);font-family:"Courier New",ui-monospace,monospace;color:#f8edcf;text-shadow:2px 2px 0 #000',
  );
  ov.id = "txov";
  const pn = E(
    "div",
    "box-sizing:border-box;width:min(640px,96vw);max-height:92vh;overflow:auto;padding:16px 18px;border:2px solid #f0d58c;border-radius:8px;background:linear-gradient(180deg,#2a2236,#16111f);display:grid;gap:10px",
  );
  const msg = E("div", "min-height:1.2em;color:#cfe9c8;font-size:13px"),
    list = E("div", "display:grid;gap:6px");
  const draw = () => {
    list.replaceChildren();
    const ks = Object.keys(TXTP);
    if (!ks.length)
      list.append(
        E(
          "small",
          "color:#b8aa94",
          "No hay paquetes cargados: el juego usa sus textos de fábrica.",
        ),
      );
    ks.forEach((k) => {
      const P = TXTP[k],
        r = E("div", "display:flex;gap:8px;align-items:center;justify-content:space-between");
      r.append(
        E(
          "span",
          "flex:1",
          "«" +
            k +
            "» · " +
            Object.keys(P.scenes).join(", ") +
            (P.mode === "sfw"
              ? ""
              : pzMode() === "nsfw"
                ? " · NSFW"
                : " · NSFW (apagado en modo SFW)"),
        ),
        B("Quitar", () => {
          delete TXTP[k];
          txSave();
          draw();
        }),
      );
      list.append(r);
    });
  };
  const inp = E("input", "display:none");
  inp.type = "file";
  inp.accept = ".txt,.md,text/*,*/*";
  inp.onchange = () => {
    const f = inp.files[0];
    if (!f) return;
    const fr = new FileReader();
    fr.onload = () => {
      const r = txAdd(String(fr.result));
      msg.textContent =
        (r.n ? "Cargado: " + r.packs.join(", ") + ". " : "No se cargó ningún paquete. ") +
        (r.err.length ? "Avisos: " + r.err.slice(0, 4).join(" · ") : "");
      draw();
    };
    fr.readAsText(f, "utf-8");
    inp.value = "";
  };
  const ta = E(
    "textarea",
    'display:none;width:100%;min-height:150px;box-sizing:border-box;background:#0e0b16;color:#f8edcf;border:1px solid #f0d58c;font:13px "Courier New",monospace;padding:8px',
  );
  ta.placeholder = "Pega aquí el texto completo";
  const go = B("Cargar lo pegado", () => {
    const r = txAdd(ta.value);
    msg.textContent =
      (r.n ? "Cargado: " + r.packs.join(", ") + ". " : "No se cargó ningún paquete. ") +
      (r.err.length ? "Avisos: " + r.err.slice(0, 4).join(" · ") : "");
    draw();
    if (r.n) ta.value = "";
  });
  go.style.display = "none";
  const pasteUI = () => {
    const s = ta.style.display === "none";
    ta.style.display = s ? "block" : "none";
    go.style.display = s ? "block" : "none";
  };
  const help = E(
    "small",
    "color:#b8aa94;white-space:pre-wrap",
    "Formato:\n@NPC burdel   (mercader, herrero, curandera, escuadra, papiros, gestor, aldeano1, torre, casa, taberna)\n@FONDO taberna2   (opcional)\n@ESCENA primera   (y @ESCENA repetida, opcional)\nNOMBRE: texto [gesto] emoji\nJUGADOR: texto\nPREGUNTA: ¿...?\n1) opción   (y debajo, las líneas de su respuesta)\nGestos: hop spin away shake bob lean droop step\nPoses (solo burdel): beso corazon espalda alerta",
  );
  pn.append(
    E(
      "div",
      'font:900 18px "Courier New",monospace;letter-spacing:2px;color:#f4d27c;text-align:center',
      "TEXTOS EXTERNOS",
    ),
    msg,
    list,
    B("Cargar archivo .txt", () => inp.click()),
    B("Pegar texto", pasteUI),
    ta,
    go,
    inp,
    help,
    B("Cerrar", () => ov.remove()),
  );
  draw();
  ov.append(pn);
  document.body.append(ov);
}
(function () {
  const b = document.createElement("button");
  b.id = "txtBtn";
  b.type = "button";
  b.textContent = "📜";
  b.title = "Cargar textos externos";
  b.style.cssText =
    "position:fixed;top:4px;left:79%;transform:translateX(-50%);z-index:99980;width:26px;height:26px;padding:0;font-size:14px;line-height:22px;text-align:center;opacity:.6;border:1px solid #f0d58c;border-radius:5px;background:rgba(40,30,50,.85);color:#fff4d5;cursor:pointer";
  b.onclick = txPanel;
})();
