/* ===========================================================================
 * juego-23-dialogo-libre.js · MOTOR del DIÁLOGO LIBRE (v101, piloto con Orlana)
 * ---------------------------------------------------------------------------
 * El jugador escribe lo que quiera y la NPC contesta. NO es una IA: es un
 * reconocedor por reglas.
 *  1. Normaliza lo escrito (minúsculas, sin tildes ni signos, "holaaa" → "hola").
 *  2. Busca la INTENCIÓN (saludo, amenaza, halago…) en DIALOGO.intenciones,
 *     tolerando errores de tipeo de 1 o 2 letras.
 *  3. Busca TEMAS (Vanna, la Antorcha…) en DIALOGO.temas.
 *  4. Elige la respuesta de la NPC según su ánimo con quien habla (vínculo).
 *  5. Aplica efectos chicos (Confianza / Respeto), con tope por ronda.
 * Los textos están en dialogo-datos.js (contenido separado del código).
 * =========================================================================== */
const DLG = {
  TOPE_RONDA: 3, // como mucho ±3 de Confianza por NPC y por ronda (para que no se pueda farmear)
  hist: {}, // por NPC: últimas intenciones (para detectar repeticiones)
  usado: {}, // por NPC y ronda: cuánto se movió la Confianza
};

/** Pasa el texto a una forma comparable: minúsculas, sin tildes, sin signos, sin letras estiradas. */
function dlgNorm(t) {
  return String(t || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/ñ/g, "n")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/(.)\1{2,}/g, "$1") // "holaaaa" → "hola", "jajaja" queda igual
    .replace(/\s+/g, " ")
    .trim();
}
/** Distancia de edición (cuántas letras hay que cambiar para pasar de a a b). */
function dlgLev(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 9;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
/** ¿La palabra w del jugador "es" la palabra clave k? (exacta o con error de tipeo chico) */
function dlgPal(w, k) {
  if (w === k) return true;
  if (k.length >= 7) return dlgLev(w, k) <= 2;
  if (k.length >= 4) return dlgLev(w, k) <= 1;
  return false;
}
/** ¿El texto contiene la frase (como palabras enteras)? Tolera un error por palabra larga. */
function dlgFrase(toks, f) {
  const ft = f.split(" ");
  for (let i = 0; i + ft.length <= toks.length; i++) if (ft.every((p, j) => dlgPal(toks[i + j], p))) return true;
  return false;
}
/** Detecta la intención y los temas de lo escrito. Devuelve { intent, puntaje, temas }. */
function dlgAnalizar(texto) {
  const D = window.DIALOGO,
    toks = dlgNorm(texto).split(" ").filter(Boolean);
  let mejor = null,
    pts = 0;
  for (const id in D.intenciones) {
    const I = D.intenciones[id];
    let p = 0;
    for (const f of I.frases || []) if (dlgFrase(toks, f)) p = Math.max(p, 3 + f.split(" ").length); // frase entera: pesa mucho
    for (const k of I.palabras || []) if (toks.some((w) => dlgPal(w, k))) p += 1;
    // "no" y "si" solos solo cuentan si la frase es corta (si no, "no sé qué hacés" sería un "no")
    if ((id === "si" || id === "no") && toks.length > 3) p = Math.min(p, 1);
    if (p > pts) {
      pts = p;
      mejor = id;
    }
  }
  const temas = [];
  for (const id in D.temas) if (D.temas[id].palabras.some((k) => toks.some((w) => dlgPal(w, k)))) temas.push(id);
  return { intent: pts >= 1 ? mejor : null, puntaje: pts, temas };
}
/** Ánimo de la NPC con quien habla, según el vínculo (Confianza). */
function dlgAnimo(npc, lead) {
  const v = typeof bl === "function" ? bl(npc, lead) : 0;
  return v >= 5 ? "bien" : v < 0 ? "mal" : "neutral";
}
const dlgPick = (L) => L[Math.floor(Math.random() * L.length)];
/** Reemplaza {variables} y adapta el género con gtxt. */
function dlgFill(t, npc, lead, tema) {
  const D = window.DIALOGO;
  t = String(t)
    .replace(/\{nombre\}/g, lead.name)
    .replace(/\{npc\}/g, npc.name)
    .replace(/\{tema\}/g, tema ? D.temas[tema].nombre : "eso")
    .replace(/\{raza\}/g, typeof raceN === "function" ? raceN(lead) : lead.race || "")
    .replace(/\{clase\}/g, lead.cls || "");
  return typeof gtxt === "function" ? gtxt(t, npc, lead) : t;
}
/** Arma la respuesta de la NPC. Devuelve { texto, anim, intent, tema, efecto }. */
function dlgResponder(rol, texto, npc, lead) {
  const D = window.DIALOGO,
    P = D.personajes[rol],
    A = dlgAnalizar(texto),
    h = (DLG.hist[rol] = DLG.hist[rol] || []);
  let r,
    tema = A.temas[0] || null;
  const repetido = A.intent && h.length >= 2 && h.slice(-2).every((x) => x === A.intent);
  if (!A.intent && !tema) r = dlgPick(P.noEntiende);
  else if (repetido && P.repetido) r = dlgPick(P.repetido);
  else if (tema && P.temas && P.temas[tema] && ["pregunta_tema", "trabajo", "quien", null, "pedido", "queja"].includes(A.intent))
    r = dlgPick(P.temas[tema]); // preguntaste por algo concreto: contesta sobre eso
  else {
    const R = (P.respuestas[A.intent || "pregunta_tema"] || {}),
      an = dlgAnimo(npc, lead);
    r = dlgPick(R[an] || R.neutral || P.noEntiende);
  }
  if (A.intent) h.push(A.intent);
  if (h.length > 6) h.shift();
  // efectos (con tope por ronda y por NPC)
  let efecto = null;
  const E = A.intent && !repetido && D.efectos[A.intent];
  if (E && lead && !lead.npc) {
    const k = rol + "|" + (typeof ROUND !== "undefined" ? ROUND : 0),
      usado = DLG.usado[k] || 0;
    let c = E.conf || 0;
    if (c > 0) c = Math.min(c, DLG.TOPE_RONDA - usado);
    if (c < 0) c = Math.max(c, -DLG.TOPE_RONDA - Math.min(usado, 0));
    if (c && typeof addB === "function") {
      addB(npc, lead, c);
      DLG.usado[k] = usado + c;
    }
    if (E.resp) lead.resp = Math.max(0, (lead.resp || 0) + E.resp);
    if (c || E.resp) efecto = { conf: c, resp: E.resp || 0 };
  }
  const [txt, anim] = Array.isArray(r) ? r : [r, "bob"];
  return { texto: dlgFill(txt, npc, lead, tema), anim, intent: A.intent, tema, efecto };
}

/** Abre la charla libre dentro de la escena de la NPC (botón "💬 Hablar libremente"). */
function dialogoLibre(rol, volver) {
  const D = window.DIALOGO,
    sc = typeof NSC !== "undefined" ? NSC : null;
  if (!D || !D.personajes[rol] || !sc) return;
  const npc = sc.npc,
    lead = sc.lead,
    log = []; // [{quien, texto, nota}]
  npcPanel(D.personajes[rol].nombre.toUpperCase() + " · CHARLA LIBRE", (body, render) => {
    const caja = E(
      "div",
      "display:grid;gap:6px;max-height:42vh;overflow:auto;padding:8px;border:1px solid #6a5a3a;border-radius:6px;background:rgba(20,14,10,.55);font-size:14px",
    );
    if (!log.length)
      caja.append(
        E("div", "color:#cfe9c8;font-style:italic", "Escribe lo que quieras decirle. Ella te contesta según lo que entienda y cómo se lleve contigo."),
      );
    log.forEach((m) => {
      const d = E("div", m.quien === "yo" ? "color:#ffe7a8" : "color:#e9f4ff");
      d.append(E("b", "", (m.quien === "yo" ? lead.name : npc.name) + ": "), document.createTextNode(m.texto));
      caja.append(d);
      if (m.nota) caja.append(E("div", "font-size:12px;color:#a9c4a0;font-style:italic;margin-top:-4px", m.nota));
    });
    const fila = E("div", "display:flex;gap:6px"),
      inp = document.createElement("input");
    inp.type = "text";
    inp.maxLength = 160;
    inp.placeholder = "Escribe aquí…";
    inp.style.cssText =
      'flex:1;font:700 15px "Courier New",monospace;padding:9px 10px;border:2px solid #f0d58c;border-radius:4px;background:#2b2235;color:#fff4d5';
    const enviar = () => {
      const t = inp.value.trim();
      if (!t) return;
      const r = dlgResponder(rol, t, npc, lead);
      const D2 = window.DIALOGO,
        q = r.intent ? D2.intenciones[r.intent].nombre : "No lo entendió",
        tm = r.tema ? " · tema: " + D2.temas[r.tema].nombre : "",
        ef = r.efecto
          ? " · " +
            [r.efecto.conf ? "Confianza " + (r.efecto.conf > 0 ? "+" : "") + r.efecto.conf : "", r.efecto.resp ? "Respeto " + (r.efecto.resp > 0 ? "+" : "") + r.efecto.resp : ""]
              .filter(Boolean)
              .join(", ")
          : "";
      log.push({ quien: "yo", texto: t, nota: "Lo tomó como: " + q + tm + ef });
      log.push({ quien: "ella", texto: r.texto });
      sc.say(r.texto, r.anim); // también lo dice en la caja de la novela visual
      render();
      setTimeout(() => {
        const i2 = body.querySelector("input");
        if (i2) i2.focus();
        caja.scrollTop = 1e6;
      }, 30);
    };
    inp.onkeydown = (e) => {
      if (e.key === "Enter") enviar();
      e.stopPropagation(); // que las teclas no muevan el juego
    };
    fila.append(inp, B("Decir", enviar));
    body.append(caja, fila, B("↩ Volver", () => (volver ? volver() : gestorUI())));
    setTimeout(() => {
      caja.scrollTop = 1e6;
      inp.focus();
    }, 30);
  });
}
window.DIALOGO_LIBRE = true;
