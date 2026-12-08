/* ============================================================================
 * juego-29-escenas.js · v111 · Mapa y escenas fijas (estilo Summertime Saga)
 *
 *  - Mapa del mundo: tocás un lugar y viajás. Viajar avanza el momento del día y a veces
 *    hay emboscadas. Los lugares bloqueados tienen candado.
 *  - Brasa como escenas fijas: plaza → fachada de cada edificio → interior con NPCs.
 *    El personaje no camina: se toca lo que se quiere. Abajo, el botón al lugar anterior.
 *  - Al tocar un NPC: primer plano (fondo desenfocado) con quien tengas SELECCIONADO del grupo.
 *    Lo que dice depende del momento del día, de quién habla (raza, género, personaje),
 *    de si hay una misión activa y de la reputación.
 *  - Al tocar algo bloqueado: el personaje elegido piensa en voz alta "(…)".
 *  - El campamento, por ahora, sigue como antes (se camina). Su salida abre el mapa.
 * ============================================================================ */

const ESC = { cur: null, sel: null, hist: [] };

/* ---------- tiempo: viajar suma momentos del día ---------- */
function tAdv() {
  return (HIST && HIST.tAdv) || 0;
}
function avanzarTiempo(n) {
  HIST.tAdv = tAdv() + (n || 1);
  try {
    hudX();
    luzDia();
  } catch (e) {}
}

/* ---------- datos de los lugares ---------- */
const MAPA_LUGARES = [
  // [id, nombre, x%, y%, ícono, abierto(), al tocar]
  ["mina", "Mina de Mamporro", 64, 40, "⛏", () => true, () => pensar("La mina de Mamporro quedó en silencio. Algún día habrá que volver a bajar… pero no hoy.", "mapa")],
  ["brasa", "Brasa", 30, 57, "🏘", () => HIST.fase === "brasa", () => viajar("brasa")],
  ["campo", "Campamento", 17, 73, "⛺", () => HIST.fase === "brasa", () => viajar("campo")],
  ["bosque", "Camino del bosque (pelear)", 48, 66, "⚔", () => HIST.fase === "brasa", () => salirAPelear("bosque")],
  ["arena", "Arena", 80, 46, "🏟", () => false, () => pensar("Dicen que hay una arena hacia el este donde pelean por oro. El camino todavía está cerrado.", "mapa")],
  ["liriel", "Región del norte", 84, 22, "🌲", () => false, () => pensar("Más allá de las montañas del norte… no conozco a nadie que haya vuelto para contarlo.", "mapa")],
];
const BRASA_PLAZA = [
  // [id, nombre, sprite, x%, y%, alto%, fondo del interior]
  ["gremio", "Gremio de Herreros", "b_gremio", 27, 36, 46, "gremio"],
  ["fragua", "Fragua", "b_forja", 60, 28, 38, "forja"],
  ["taberna", "Taberna del Yunque", "b_taberna", 13, 70, 38, "taberna"],
  ["mercado", "Mercado", "b_mercado", 84, 55, 38, "pociones"],
  ["remedios", "Casa de Doña Remedios", "b_remedios", 70, 86, 48, "casa"],
];
// quién está en cada interior según el momento del día
function npcsDe(id) {
  const m = momentoAct(),
    noche = m === "Noche",
    L = [];
  if (id === "gremio") {
    L.push(["orlana", 30]);
    if (!noche && HIST.pieza && !HIST.brann) L.push(["brann", 68]);
    if (!noche && !(HIST.campo || []).includes("ximena")) L.push(["ximena", 52]);
  }
  if (id === "fragua" && !noche) L.push(["fragua", 50]);
  if (id === "taberna") {
    L.push(["tabernera", 34]);
    if (noche && HIST.pieza && !HIST.brann) L.push(["brannNoche", 70]);
  }
  if (id === "mercado" && !noche) L.push(["mercader", 50]);
  if (id === "remedios") L.push(["remedios", 50]);
  return L;
}
const NPCS = {
  orlana: { n: "Orlana", img: "npc_gestor", ops: () => [["📜 Ver el tablón de misiones", () => misionesUI("brasa")], ["🗣 Preguntarle algo", () => orlanaUI()], ["Despedirse", null]] },
  brann: { n: "Brann", img: "npc_herrero", ops: () => [["⚒ Hablar de la pieza", () => gremioBrasaUI(ESC.sel)], ["Despedirse", null]] },
  ximena: { n: "Mujer entre los libros", img: "npc_biblio", ops: () => [["📚 Invitarla al campamento", () => ximenaReclutar(ESC.sel)], ["Dejarla trabajar", null]] },
  fragua: { n: "Aprendiz de la fragua", img: "npc_herrero", ops: () => [["⚒ Armas y reparaciones", () => herreroUI()], ["Despedirse", null]] },
  tabernera: { n: "Tabernera", img: "npc_aldeano1", ops: () => [["🍺 Mercenarias y rumores", () => tabernaBrasaUI()], ["Despedirse", null]] },
  brannNoche: { n: "Brann", img: "npc_herrero", ops: () => [["Dejarlo beber tranquilo", null]] },
  mercader: {
    n: "Comerciante",
    img: "npc_mercader",
    ops: () =>
      momentoAct() === "Mañana"
        ? [["💬 Charlar mientras abre el puesto", () => cortejar()], ["🛒 Esperar a que abra y comprar", () => mercadoBrasaUI()], ["Despedirse", null]]
        : [["🛒 Comprar", () => mercadoBrasaUI()], ["Despedirse", null]],
  },
  remedios: { n: "Doña Remedios", img: "npc_curandera", ops: () => [["🏠 Hablar con ella", () => remediosUI()], ["Despedirse", null]] },
};

/* ---------- lo que dicen: según hora, quién habla, misión, raza, género y reputación ----------
 * Cada línea tiene condiciones; gana la más específica que se cumpla (si empatan, al azar). */
const LINEAS = {
  orlana: [
    [{}, "Bienvenida al gremio. Si buscas trabajo, el tablón está lleno. Si buscas charla, tengo cinco minutos."],
    [{ fem: false }, "Bienvenido al gremio. Si buscas trabajo, el tablón está lleno. Si buscas charla, tengo cinco minutos."],
    [{ mom: "Noche" }, "Todavía estás despierta. Yo también: alguien tiene que ordenar las cuentas de este pueblo."],
    [{ mom: "Noche", fem: false }, "Todavía estás despierto. Yo también: alguien tiene que ordenar las cuentas de este pueblo."],
    [{ mision: true }, "Tienes un trabajo a medias. No me gusta que la gente deje cosas sin terminar… y al pueblo tampoco."],
    [{ raza: "orco" }, "No me mires así. En Brasa no le negamos trabajo a nadie que pague sus deudas. Ni a los orcos."],
    [{ raza: "esqueleto" }, "Un renacido en mi gremio. Bueno, mientras no se te caiga nada encima del tablón…"],
    [{ img: "h8" }, "Fray, con todo respeto: no me eche agua bendita a los papeles."],
    [{ img: "h3" }, "Hermana Isolde. Dicen que la Orden te echó. Acá no hacemos preguntas si el trabajo se hace."],
    [{ rep: 40 }, "Ah, tú. En el pueblo ya hablan bien de ti. No lo arruines."],
  ],
  brann: [
    [{}, "¿Otra vez tú? Habla rápido, el hierro se enfría."],
    [{ rep: 20 }, "Te escucho. No me hagas arrepentirme."],
    [{ img: "h9" }, "Por el yunque… ¿eso es una gigante? No toques nada. Nada."],
  ],
  brannNoche: [
    [{}, "(Brann bebe solo en un rincón. Ni levanta la vista.) De día, en el gremio. Ahora no."],
    [{ img: "h9" }, "(Brann mira a la gigante, mira su jarra y pide otra.) …De día. En el gremio."],
  ],
  ximena: [
    [{}, "Shh. Estoy ordenando cuarenta años de cuentas mal hechas. ¿Necesitas algo o solo viniste a hacer ruido?"],
    [{ img: "h7" }, "¿Eso que llevas es un tomo de fuego? Cuídalo. Los libros valen más que la gente que los usa. A veces."],
  ],
  fragua: [
    [{}, "¡Cuidado con las chispas! Si traes algo para arreglar, déjalo en el banco."],
    [{ mom: "Tarde" }, "Ya casi cerramos. Si es rápido, te atiendo."],
    [{ raza: "enano" }, "¡Una enana en mi fragua! Mira, mira lo que hice. ¿Está bien el temple? No me mientas."],
    [{ raza: "enano", fem: false }, "¡Un enano en mi fragua! Mira, mira lo que hice. ¿Está bien el temple? No me mientas."],
  ],
  tabernera: [
    [{}, "¿Qué te sirvo? Cerveza tibia, guiso del día o un rumor, que es lo más caro de la casa."],
    [{ mom: "Mañana" }, "Es temprano para beber… pero no soy quién para juzgar."],
    [{ mom: "Noche" }, "La noche es cuando la gente habla de más. Siéntate cerca y escucha."],
    [{ raza: "demonio" }, "Nada de fuego adentro, ¿eh? La última vez que vino uno de los tuyos tuve que cambiar las mesas."],
    [{ img: "shiv" }, "Shivalva. Te estoy mirando las manos. Las dos."],
    [{ img: "h9" }, "Tú vas a tener que agacharte para entrar, preciosa. Y pagar doble: comes por tres."],
  ],
  mercader: [
    [{}, "Pasa, pasa. Todo de primera, casi todo nuevo, y lo que no, tiene historia."],
    [{ mom: "Mañana" }, "Todavía no abrí, ¿eh? Estoy acomodando los cajones… pero si viniste a hacerme compañía, no te voy a echar."],
    [{ rep: 40 }, "¡Mi clienta favorita! Para ti, precio de amiga. Bueno… casi."],
    [{ raza: "goblin" }, "Mis ojos están en tus bolsillos y los tuyos en mi mercadería. Estamos a mano."],
    [{ raza: "petra" }, "Una petravaraniense… no se ven seguido. Si algún día vendes esa piedra, avísame primero."],
  ],
  remedios: [
    [{}, "Pasa, hija, que hace frío. ¿Te atiendo de algo o vienes a escuchar a una vieja?"],
    [{ fem: false }, "Pasa, hijo, que hace frío. ¿Te atiendo de algo o vienes a escuchar a una vieja?"],
    [{ mom: "Noche" }, "A estas horas solo me visitan los enfermos o los que tienen algo que contar. ¿Cuál eres tú?"],
    [{ img: "h8" }, "Un fraile renacido en mi cocina. Siéntese, padre. Le sirvo algo… aunque no sé si todavía come."],
    [{ img: "h3" }, "Esa palidez la conozco. Hemófaga, ¿no? Tranquila, en esta casa nadie te va a juzgar."],
  ],
};
function momentoAct() {
  try {
    return momento()[0];
  } catch (e) {
    return "Mañana";
  }
}
function lineaDe(npc, h) {
  const L = LINEAS[npc] || [[{}, "…"]];
  const ctx = {
    mom: momentoAct(),
    fem: h ? h.fem !== false && !(h.img === "h8") : true,
    raza: h && (h.sub === "drow" ? "drow" : h.race),
    img: h && h.img,
    mision: !!(MISION && (MISION.estado === "activa" || MISION.estado === "jugando")),
    rep: HIST.rep || 0,
  };
  let best = [],
    bn = -1;
  for (const [c, t] of L) {
    let ok = true,
      n = 0;
    for (const k in c) {
      n++;
      if (k === "rep") ok = ok && ctx.rep >= c.rep;
      else ok = ok && ctx[k] === c[k];
    }
    if (!ok) continue;
    if (n > bn) {
      bn = n;
      best = [t];
    } else if (n === bn) best.push(t);
  }
  return best[Math.floor(Math.random() * best.length)] || "…";
}

/* ---------- interfaz ---------- */
function escCss() {
  if ($("escCss")) return;
  const s = document.createElement("style");
  s.id = "escCss";
  s.textContent = `
#esc{position:fixed;inset:0;z-index:99990;background:#000;overflow:hidden;font-family:Georgia,serif;color:#f8edcf;user-select:none;-webkit-user-select:none}
#esc .bg{position:absolute;inset:0;background-size:cover;background-position:center;transition:filter .3s}
#esc .tb{position:absolute;left:0;right:0;top:0;display:flex;gap:6px;align-items:center;padding:6px 8px;z-index:5;flex-wrap:wrap;pointer-events:none}
#esc .tb>*{pointer-events:auto}
#esc .pill{background:rgba(20,16,22,.82);border:1px solid #6a5444;border-radius:6px;padding:3px 10px;font-size:clamp(11px,1.6vw,15px)}
#esc .tb button{background:rgba(20,16,22,.85);border:1px solid #c9a24b;border-radius:8px;color:#ffe9b0;font-size:clamp(14px,2vw,20px);padding:2px 8px;cursor:pointer}
#esc .mom{display:flex;gap:3px}#esc .mom span{opacity:.35}#esc .mom span.on{opacity:1;filter:drop-shadow(0 0 4px #ffd27a)}
#esc .grp{position:absolute;left:8px;top:44px;display:flex;gap:6px;z-index:5}
#esc .grp button{width:clamp(38px,6vw,56px);height:clamp(38px,6vw,56px);padding:0;border:2px solid #6a5444;border-radius:8px;background:#1d1620;overflow:hidden;cursor:pointer}
#esc .grp button.on{border-color:#ffd27a;box-shadow:0 0 8px #ffd27a}
#esc .grp canvas{width:100%;height:100%}
#esc .hs{position:absolute;transform:translate(-50%,-100%);cursor:pointer;transition:filter .15s,transform .15s}
#esc .hs:hover,#esc .hs:active{filter:brightness(1.25) drop-shadow(0 0 10px #ffd27a)}
#esc .hs img{display:block;height:100%;width:auto;pointer-events:none}
#esc .hs .lb{position:absolute;left:50%;top:2%;transform:translateX(-50%);white-space:nowrap;background:rgba(10,8,12,.8);border-radius:6px;padding:2px 8px;font-size:clamp(11px,1.6vw,15px);opacity:0;transition:opacity .15s;pointer-events:none}
#esc .hs:hover .lb,#esc.toque .hs .lb,#esc .hs .lb.siempre{opacity:1}
#esc .pin{position:absolute;transform:translate(-50%,-50%);display:grid;justify-items:center;gap:2px;cursor:pointer}
#esc .pin b{font-size:clamp(22px,4vw,40px);filter:drop-shadow(0 2px 3px #000)}
#esc .pin span{background:rgba(10,8,12,.85);border:1px solid #c9a24b;border-radius:6px;padding:2px 8px;font-size:clamp(11px,1.6vw,15px);white-space:nowrap}
#esc .pin.lock{filter:grayscale(1) brightness(.7)}#esc .pin.lock span::before{content:"🔒 "}
#esc .atras{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);z-index:5;background:rgba(20,16,22,.88);border:1px solid #9ed2e6;color:#eaf8ff;font:600 clamp(13px,1.9vw,18px) Georgia,serif;padding:6px 26px;border-radius:6px;cursor:pointer}
#esc .ttl{position:absolute;left:50%;top:48px;transform:translateX(-50%);z-index:4;background:rgba(10,8,12,.7);padding:3px 14px;border-radius:6px;font-size:clamp(13px,2vw,20px);letter-spacing:1px}
#esc .cerca{position:absolute;inset:0;z-index:8;cursor:pointer}
#esc .cerca .bg{filter:blur(10px) brightness(.6);transform:scale(1.06)}
#esc .cerca canvas{position:absolute;bottom:0;height:88%;width:auto;filter:drop-shadow(0 6px 10px rgba(0,0,0,.6))}
#esc .cerca .box{position:absolute;left:50%;bottom:3vh;transform:translateX(-50%);width:min(1000px,92vw);background:linear-gradient(180deg,rgba(30,24,32,.9),rgba(14,10,16,.94));border:2px solid #c9a24b;border-radius:8px;padding:2.2vh 3vw 2.6vh;font-size:clamp(14px,2.6vh,22px);line-height:1.45}
#esc .cerca .box b{display:block;color:#ffd98a;margin-bottom:4px}
#esc .ops{position:absolute;left:50%;top:22%;transform:translateX(-50%);display:grid;gap:8px;width:min(620px,86vw);z-index:9}
#esc .ops button{background:linear-gradient(90deg,transparent,rgba(20,30,50,.92) 15%,rgba(20,30,50,.92) 85%,transparent);border:0;color:#fff;font:600 clamp(15px,2.6vh,22px) Georgia,serif;padding:10px;cursor:pointer}
#esc .ops button:hover{background:linear-gradient(90deg,transparent,rgba(60,80,120,.95) 15%,rgba(60,80,120,.95) 85%,transparent)}
`;
  document.head.append(s);
}
function escAbrir() {
  escCss();
  let o = $("esc");
  if (!o) {
    o = document.createElement("div");
    o.id = "esc";
    document.body.append(o);
    o.addEventListener("touchstart", () => o.classList.add("toque"), { passive: true });
  }
  if (!ESC.sel || !ESC.sel.alive || ESC.sel.team) ESC.sel = lider() || escGrupo()[0];
  safeLead = ESC.sel;
  return o;
}
function escCerrar() {
  const o = $("esc");
  if (o) o.remove();
  ESC.cur = null;
  ESC.hist = [];
  try {
    hudX();
  } catch (e) {}
}
function escGrupo() {
  return U.filter((u) => !u.team && !u.summ && !u.npc && u.alive !== false);
}
function escBarra(o, nombre) {
  const tb = document.createElement("div");
  tb.className = "tb";
  const pill = (t) => {
    const p = document.createElement("span");
    p.className = "pill";
    p.textContent = t;
    return p;
  };
  const bt = (t, tit, fn) => {
    const b = document.createElement("button");
    b.textContent = t;
    b.title = tit;
    b.setAttribute("aria-label", tit);
    b.onclick = (e) => {
      e.stopPropagation();
      fn();
    };
    return b;
  };
  const mom = document.createElement("span");
  mom.className = "pill mom";
  for (const [n, ic] of MOMENTOS) {
    const s = document.createElement("span");
    s.textContent = ic;
    s.title = n;
    if (n === momentoAct()) s.className = "on";
    mom.append(s);
  }
  const esp = document.createElement("span");
  esp.style.flex = "1";
  tb.append(
    bt("⚙", "Opciones", () => opcionesUI()),
    pill("Día " + diaN()),
    pill(nombre),
    mom,
    esp,
    pill("Oro " + GOLD),
    bt("🗺", "Mapa", () => escMapa()),
  );
  o.append(tb);
  // elegir quién del grupo habla
  const g = document.createElement("div");
  g.className = "grp";
  for (const u of escGrupo()) {
    const b = document.createElement("button");
    b.title = u.name;
    if (u === ESC.sel) b.className = "on";
    const c = document.createElement("canvas");
    c.width = 106;
    c.height = 97;
    try {
      drawFace(c, u, 0.28);
    } catch (e) {}
    b.append(c);
    b.onclick = (e) => {
      e.stopPropagation();
      ESC.sel = u;
      safeLead = u;
      escIr(ESC.cur, true);
    };
    g.append(b);
  }
  o.append(g);
}
function escFondo(o, src, filtro) {
  const bg = document.createElement("div");
  bg.className = "bg";
  bg.style.backgroundImage = "url(" + src + ")";
  const f = (momento()[2] !== "none" ? momento()[2] + " " : "") + (filtro || "");
  if (f.trim()) bg.style.filter = f;
  o.append(bg);
  return bg;
}
function escAtras(o, txt, fn) {
  const b = document.createElement("button");
  b.className = "atras";
  b.textContent = txt;
  b.onclick = (e) => {
    e.stopPropagation();
    fn();
  };
  o.append(b);
}

/* ---------- escenas ---------- */
function escIr(id, mismo) {
  const o = escAbrir();
  o.replaceChildren();
  if (!mismo && ESC.cur && ESC.cur !== id) ESC.hist.push(ESC.cur);
  ESC.cur = id;
  if (id === "mapa") return escPintarMapa(o);
  if (id === "plaza") return escPintarPlaza(o);
  const f = BRASA_PLAZA.find((b) => "f_" + b[0] === id);
  if (f) return escPintarFachada(o, f);
  const i = BRASA_PLAZA.find((b) => "i_" + b[0] === id);
  if (i) return escPintarInterior(o, i);
}
function escMapa() {
  ESC.hist = [];
  escIr("mapa");
}
function escPintarMapa(o) {
  escFondo(o, CAMP_IMG.mapa);
  escBarra(o, "Mapa");
  for (const [id, n, x, y, ic, ok, fn] of MAPA_LUGARES) {
    const p = document.createElement("div"),
      abierto = ok();
    p.className = "pin" + (abierto ? "" : " lock");
    p.style.left = x + "%";
    p.style.top = y + "%";
    p.innerHTML = "<b>" + ic + "</b><span>" + n + "</span>";
    p.onclick = () => (abierto ? fn() : pensar(lockTxt(id), "mapa"));
    o.append(p);
  }
  const t = document.createElement("div");
  t.className = "ttl";
  t.textContent = "¿A dónde vamos?";
  o.append(t);
}
function lockTxt(id) {
  return (MAPA_LUGARES.find((l) => l[0] === id) || [])[0] === "arena"
    ? "Dicen que hay una arena hacia el este donde pelean por oro. El camino todavía está cerrado."
    : id === "liriel"
      ? "Más allá de las montañas del norte… no conozco a nadie que haya vuelto para contarlo."
      : "Todavía no puedo ir ahí.";
}
function escPintarPlaza(o) {
  escFondo(o, BRASA_BG);
  escBarra(o, "Brasa · Plaza");
  for (const [id, n, spr, x, y, h] of BRASA_PLAZA) {
    const d = document.createElement("div");
    d.className = "hs";
    d.style.left = x + "%";
    d.style.top = y + "%";
    d.style.height = h + "%";
    const im = document.createElement("img");
    im.src = BRASA_ART[spr][0];
    im.alt = n;
    const lb = document.createElement("span");
    lb.className = "lb";
    lb.textContent = n;
    lb.classList.add("siempre");
    d.append(im, lb);
    d.onclick = () => escIr("f_" + id);
    o.append(d);
  }
  escAtras(o, "🗺 Mapa", () => escMapa());
}
function escPintarFachada(o, [id, n, spr]) {
  escFondo(o, BRASA_BG, "blur(6px) brightness(.75)");
  escBarra(o, n);
  const d = document.createElement("div");
  d.className = "hs";
  d.style.left = "50%";
  d.style.top = "94%";
  d.style.height = "80%";
  const im = document.createElement("img");
  im.src = BRASA_ART[spr][0];
  im.alt = n;
  const lb = document.createElement("span");
  lb.className = "lb";
  lb.textContent = "Entrar";
  d.append(im, lb);
  d.onclick = () => {
    const noche = momentoAct() === "Noche";
    if (noche && (id === "fragua" || id === "mercado")) {
      if (esLadron(ESC.sel)) return robarDeNoche(id);
      return pensar(id === "fragua" ? "La fragua está apagada. Vuelven a encenderla por la mañana." : "El mercado está cerrado. Hay que volver de día.", BRASA_BG);
    }
    escIr("i_" + id);
  };
  o.append(d);
  escAtras(o, "Plaza", () => escIr("plaza"));
}
function escPintarInterior(o, [id, n, spr, , , , fondo]) {
  const src = CAMP_IMG[fondo] || BRASA_BG;
  escFondo(o, src);
  escBarra(o, n);
  const ns = npcsDe(id);
  if (!ns.length) {
    const t = document.createElement("div");
    t.className = "ttl";
    t.textContent = "No hay nadie.";
    o.append(t);
  }
  for (const [k, x] of ns) {
    const N = NPCS[k],
      key = N.img.replace(/^npc_/, ""),
      ni = NPCIMG[key];
    const d = document.createElement("div");
    d.className = "hs";
    d.style.left = x + "%";
    d.style.top = "100%";
    d.style.height = "70%";
    const im = document.createElement("img");
    im.src = ni ? ni.src : "";
    im.alt = N.n;
    const lb = document.createElement("span");
    lb.className = "lb";
    lb.textContent = N.n;
    d.append(im, lb);
    d.onclick = () => hablarCon(k, src);
    o.append(d);
  }
  escAtras(o, "Afuera", () => escIr("f_" + id));
}

/* ---------- primer plano: hablar y pensar ---------- */
function retrato(u, lado) {
  try {
    if (/^npc_/.test(u.img) && !IMO[u.img]) {
      const k = u.img.slice(4);
      if (!IM[u.img]) IM[u.img] = npcSprite(k);
      if (NPCIMG[k]) IMO[u.img] = NPCIMG[k];
    }
    return vnPortrait(u, lado);
  } catch (e) {
    const c = document.createElement("canvas");
    return c;
  }
}
function hablarCon(k, src) {
  const N = NPCS[k],
    h = ESC.sel,
    o = $("esc");
  const c = document.createElement("div");
  c.className = "cerca";
  const bg = document.createElement("div");
  bg.className = "bg";
  bg.style.backgroundImage = "url(" + src + ")";
  c.append(bg);
  const a = retrato({ name: N.n, img: N.img }, "r");
  a.style.left = "6%";
  const b = retrato(h, "l");
  b.style.right = "6%";
  c.append(a, b);
  const box = document.createElement("div");
  box.className = "box";
  box.innerHTML = "<b></b><span></span>";
  box.querySelector("b").textContent = N.n;
  box.querySelector("span").textContent = lineaDe(k, h);
  c.append(box);
  o.append(c);
  // al tocar, aparecen las opciones en barras
  let fase = 0;
  c.onclick = () => {
    if (fase) return;
    fase = 1;
    const ops = document.createElement("div");
    ops.className = "ops";
    for (const [t, fn] of N.ops()) {
      const bt = document.createElement("button");
      bt.textContent = t;
      bt.onclick = (e) => {
        e.stopPropagation();
        c.remove();
        if (fn) {
          busy = false;
          NSC = null;
          fn();
        }
      };
      ops.append(bt);
    }
    c.append(ops);
  };
}
function pensar(txt, src) {
  const o = escAbrir(),
    h = ESC.sel;
  const c = document.createElement("div");
  c.className = "cerca";
  const bg = document.createElement("div");
  bg.className = "bg";
  bg.style.backgroundImage = "url(" + (src === "mapa" ? CAMP_IMG.mapa : src || BRASA_BG) + ")";
  c.append(bg);
  const b = retrato(h, "l");
  b.style.left = "50%";
  b.style.transform = "translateX(-50%)";
  c.append(b);
  const box = document.createElement("div");
  box.className = "box";
  box.innerHTML = "<b></b><span></span>";
  box.querySelector("b").textContent = h ? h.name : "";
  box.querySelector("span").textContent = "( " + txt + " )";
  c.append(box);
  c.onclick = () => c.remove();
  o.append(c);
}

/* ---------- viajar y pelear ---------- */
const EMBOSCADA = 0.15;
function viajar(dest) {
  avanzarTiempo(1);
  if (Math.random() < EMBOSCADA) {
    escCerrar();
    try {
      showBanner("¡Emboscada en el camino!");
    } catch (e) {}
    $("log").textContent = "En el camino los atacan. ¡A pelear!";
    return irAPelear();
  }
  if (dest === "brasa") {
    // la primera llegada (y la misión de Ondra) siguen como antes
    if (!HIST.vistos.llegada || HIST.ondra !== 2) {
      escCerrar();
      return enterPueblo();
    }
    ESC.hist = ["mapa"];
    return escIr("plaza");
  }
  if (dest === "campo") {
    escCerrar();
    return enterSafe(true);
  }
}
function salirAPelear() {
  avanzarTiempo(1);
  escCerrar();
  irAPelear();
}
function irAPelear() {
  if (SAFE) return exitSafe();
  STREAK = 0;
  startNextRound(false);
}
// salir del campamento al mapa sin pelear
function salirCampoAlMapa() {
  if (!SAFE || busy || $("vn") || $("npcp")) return;
  const c = $("camp");
  if (c) c.hidden = true;
  if (IM.bgMine) IM.bg = IM.bgMine;
  S = 0.68;
  const hud = $("safeHud");
  if (hud) hud.remove();
  document.body.classList.remove("safe");
  U = SAVED.U;
  BENCH = SAVED.bench;
  SAVED = null;
  SAFE = false;
  SAFEDONE = true;
  safeLead = null;
  sel = null;
  fx.length = 0;
  over = true;
  phase = "over";
  floorDirty = true;
  escMapa();
}

/* ---------- dónde aparece el mapa ---------- */
// botón 🗺 de la barra de arriba: entre rondas o en el campamento abre el mapa
window.mapaUI = function () {
  if (HIST.fase !== "brasa") {
    $("log").textContent = "Todavía no hay a dónde ir: primero hay que salir de la mina.";
    return;
  }
  if (SAFE && !PUEBLO) return salirCampoAlMapa();
  if (SAFE && PUEBLO) {
    $("log").textContent = "Para salir de Brasa, ve al portón.";
    return;
  }
  if (!over) {
    $("log").textContent = "No se puede viajar en medio de una pelea.";
    return;
  }
  escMapa();
};
// el cartel de salida del campamento abre el mapa
{
  const _t2 = window.safeTalk2;
  window.safeTalk2 = async function (npc) {
    if (npc && npc.role === "c_salida" && HIST.fase === "brasa") return salirCampoAlMapa();
    return _t2.apply(this, arguments);
  };
}
// después de ganar una ronda: "Ir a Brasa" lleva a la plaza, y hay un botón de mapa
{
  const _rw = window.roundWon;
  window.roundWon = function () {
    const r = _rw.apply(this, arguments);
    try {
      const L = $("log");
      if (L && HIST.fase === "brasa" && !SAFE) {
        for (const b of L.querySelectorAll("button"))
          if (/Ir a Brasa/.test(b.textContent))
            b.onclick = () => {
              STREAK = 0;
              L.textContent = "";
              viajarDirecto("brasa");
            };
        if (![...L.querySelectorAll("button")].some((b) => /Mapa/.test(b.textContent))) {
          const m = document.createElement("button");
          m.className = "pri";
          m.textContent = "🗺 Mapa";
          m.onclick = () => escMapa();
          L.append(" ", m);
        }
      }
    } catch (e) {}
    return r;
  };
}
function viajarDirecto(dest) {
  if (dest === "brasa" && (!HIST.vistos.llegada || HIST.ondra !== 2)) return enterPueblo();
  ESC.hist = [];
  escIr("plaza");
}
// el portón de Brasa (Brasa caminable de la primera llegada) también lleva al mapa
{
  const _bt = window.brasaTalk;
  window.brasaTalk = async function (npc, lead) {
    if (npc && npc.role === "b_porton" && HIST.vistos.llegada && HIST.ondra === 2) {
      const v = await elegir("SALIR DE BRASA", "¿A dónde vamos?", [
        ["🗺 Abrir el mapa", 1, "Elegir otro lugar."],
        ["Quedarse", 0, "Seguir en Brasa."],
      ]);
      if (v === 1) {
        puebloSalirAlMapa();
      }
      return;
    }
    return _bt.apply(this, arguments);
  };
}
function puebloSalirAlMapa() {
  if (!SAFE) return escMapa();
  try {
    puebloRestaurar();
  } catch (e) {}
  salirCampoAlMapa();
}

/* ---------- acciones según la hora y quién va ---------- */
// de noche, una ladrona (o un ladrón) puede entrar a la fragua o al mercado cerrados
function esLadron(u) {
  if (!u) return false;
  try {
    if (typeof isThief === "function" && isThief(u)) return true;
  } catch (e) {}
  return !!(u.shiv || u.cls === "ladron");
}
async function robarDeNoche(id) {
  const h = ESC.sel,
    lugar = id === "fragua" ? "la fragua" : "el mercado";
  const v = await elegir(
    (id === "fragua" ? "FRAGUA" : "MERCADO") + " · DE NOCHE",
    "Está cerrado y no hay nadie. " + h.name + " mira la cerradura con una sonrisa.",
    [
      ["Forzar la cerradura", 1, "Puede salir bien… o muy mal."],
      ["Mejor no", 0, "Volver a la plaza."],
    ],
  );
  if (v !== 1) return;
  HIST.robos = (HIST.robos || 0) + 1;
  avanzarTiempo(0);
  if (Math.random() < 0.7) {
    const oro = 15 + Math.floor(Math.random() * 26);
    GOLD += oro;
    goldSet();
    pensar("Listo. Nadie vio nada. Y estos " + oro + " de oro no se van a extrañar… mucho.", BRASA_BG);
  } else {
    brasaRepAdd(-10);
    pensar("¡Un guardia! Hubo que salir corriendo. En el pueblo van a hablar de esto (−10 de reputación).", BRASA_BG);
  }
}
// de mañana, antes de que abra, se puede charlar con la comerciante: sube el vínculo (una vez por día)
function cortejar() {
  const h = ESC.sel,
    dia = diaN();
  HIST.npcVinc = HIST.npcVinc || {};
  if (HIST.cortejoDia === dia) return pensar("Ya charlamos hoy. Mejor no apurar las cosas.", CAMP_IMG.pociones);
  HIST.cortejoDia = dia;
  HIST.npcVinc.mercader = Math.min(10, (HIST.npcVinc.mercader || 0) + 2);
  const r = HIST.npcVinc.mercader;
  const txt =
    r >= 8
      ? "Se ríe, se acomoda el pelo y te guarda «lo mejor de la mercadería» para ti. Esto va en serio."
      : r >= 4
        ? "Te cuenta de dónde viene cada cajón y se olvida de que tenía que abrir. Le caes bien."
        : "Te mira de arriba abajo, sonríe y sigue acomodando. «Vuelve mañana, a ver si eres constante.»";
  pensar(txt, CAMP_IMG.pociones);
}
