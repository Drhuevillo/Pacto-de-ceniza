/* ============================================================================
 * juego-30-npcs.js · v111 · Los NPC del creador en Brasa, la pechera de los tanques
 *                     y la Orden de la Santa Espina
 *
 *  - Arte nuevo: Brann, Orvel (maestro alquimista), Lysa "Sombra" (maestra espía),
 *    Maru (striker, provisorio), Ossk (petravaraniense refugiado, provisorio),
 *    Avy (la de otra dimensión), Huevo, un inquisidor de paso, Hilda (tanque
 *    reclutable, provisorio), Aldric y Vozz (retratos para la historia).
 *  - Quién está, dónde y a qué hora: interiores de Brasa y gente en la plaza.
 *  - Pechera: todo tanque puede sacarse la pechera en batalla y usarla de escudo
 *    (gasta el turno). Sin pechera: +1 de movimiento y −2 de defensa.
 *  - Santa Espina: 5 rangos de inquisidores que aparecen en el camino desde el día 3.
 *  - Huevo trae cosas nuevas cada viernes (día 5, 12, 19…).
 *  Textos del juego en "tú".
 * ============================================================================ */

/* ===================== 1. ARTE ===================== */
const NPC30 = {
  brann: "assets/23f74b20575ef6a5.webp",
  orvel: "assets/9a0890d4f20d13de.webp",
  lysa: "assets/82bd5e5789607550.webp",
  maru: "assets/43498a57504e28af.webp",
  ossk: "assets/fb35a0158df5dc8d.webp",
  avy: "assets/610a765a5771d9a5.webp",
  inq: "assets/1a91c5f31f45f44b.webp",
  aldric: "assets/a853af108cf48eef.webp",
  vozz: "assets/738c74783bcc3943.webp",
  // Hilda: armada, con la pechera de escudo, armadura parcial, base y la pechera sola
  tk_a: "assets/53ecd7a5e77bb4a6.webp",
  tk_d: "assets/929eecadbecc802f.webp",
  tk_p: "assets/3fd3497e305c08e8.webp",
  tk_b: "assets/119f193ce3ab8a2b.webp",
  pechera: "assets/ef0080685ade834d.webp",
};
for (const k in NPC30) {
  NPCART[k] = NPC30[k];
  const i = new Image();
  i.src = NPC30[k];
  NPCIMG[k] = i;
}
// Huevo: arte nuevo
NPCART.huevo = "assets/5603241e8cc58c36.webp";
NPCIMG.huevo.src = NPCART.huevo;
// inquisidores (enemigos), miran a la izquierda como los demás
const INQ_IMG = {
  hermano: "assets/fd14eea02054f7f6.webp",
  inquisidor: "assets/afa18cf97b3d1939.webp",
  espina: "assets/9ebad1f1b9fc4f42.webp",
  capitan: "assets/e1f46880b8c908a5.webp",
  gran: "assets/424237b2c18b4bf5.webp",
};
const INQ_RAW = {};
for (const k in INQ_IMG) {
  const i = new Image();
  i.src = INQ_IMG[k];
  INQ_RAW[k] = i;
}
// sprites de juego (canvas a la altura de una heroína) para Hilda y los inquisidores
function sprites30() {
  for (const k of ["tk_a", "tk_d", "tk_p"]) {
    if (IM[k] && IM[k]._ok) continue;
    const c = npcSprite(k);
    if (c) {
      c._ok = true;
      IM[k] = c;
      IMO[k] = NPCIMG[k];
    }
  }
  for (const k in INQ_RAW) {
    const key = "inq_" + k,
      i = INQ_RAW[k];
    if ((IM[key] && IM[key]._ok) || !i.complete || !i.naturalWidth) continue;
    const T = refAltura() * (k === "gran" ? 1.12 : 1.04),
      f = T / i.naturalHeight,
      c = document.createElement("canvas");
    c.width = Math.round(i.naturalWidth * f);
    c.height = Math.round(i.naturalHeight * f);
    const x = c.getContext("2d");
    x.imageSmoothingEnabled = true;
    x.imageSmoothingQuality = "high";
    x.drawImage(i, 0, 0, c.width, c.height);
    c._ok = true;
    IM[key] = c;
    IMO[key] = i;
  }
}
{
  const _ns = normSizes;
  window.normSizes = function () {
    const r = _ns.apply(this, arguments);
    try {
      sprites30();
    } catch (e) {}
    return r;
  };
}
HM.tk_a = HM.tk_d = HM.tk_p = ["humano", "tanque"];
GEN_FIJO["Hilda"] = "f";

/* ===================== 2. QUIÉN ESTÁ Y CUÁNDO ===================== */
// viernes = día 5, 12, 19…
const esViernes = () => diaN() >= 5 && (diaN() - 5) % 7 === 0;
const semanaHuevo = () => Math.floor((diaN() + 2) / 7);
{
  const _nd = npcsDe;
  window.npcsDe = function (id) {
    const L = _nd.apply(this, arguments),
      m = momentoAct(),
      noche = m === "Noche";
    if (id === "gremio" && !noche) L.push(["maru", 84]);
    if (id === "mercado" && m === "Mañana") L.push(["orvel", 82]);
    if (id === "taberna") {
      if (m === "Tarde") {
        L.push(["orvel", 58]);
        if (!HIST.hilda) L.push(["hilda", 82]);
      }
      if (noche) {
        L.push(["lysa", 52]);
        L.push(["avy", 86]);
      }
    }
    return L;
  };
}
// gente en la plaza: [npc, x%, y%, ¿está ahora?]
const PLAZA_GENTE = [
  ["inq", 47, 66, () => momentoAct() !== "Noche" && diaN() >= 2],
  ["avy", 40, 93, () => avyHoy()],
  ["huevo", 55, 95, () => esViernes() || HIST.huevoPlazaDia === diaN()],
  ["ossk", 95, 47, () => momentoAct() === "Tarde" && (HIST.ossk || 0) < 3],
];
// Avy anda por la plaza algunos días (al azar, una vez por día)
function avyHoy() {
  if (HIST.avyDia !== diaN()) {
    HIST.avyDia = diaN();
    HIST.avyPlaza = Math.random() < 0.5;
  }
  return HIST.avyPlaza && momentoAct() !== "Noche";
}
{
  const _pp = escPintarPlaza;
  window.escPintarPlaza = function (o) {
    const r = _pp.apply(this, arguments);
    for (const [k, x, y, esta] of PLAZA_GENTE) {
      if (!esta()) continue;
      const N = NPCS[k],
        ni = NPCIMG[N.img.replace(/^npc_/, "")];
      const d = document.createElement("div");
      d.className = "hs";
      d.style.left = x + "%";
      d.style.top = y + "%";
      d.style.height = k === "ossk" ? "17%" : "20%";
      if (k === "ossk") d.style.filter = "brightness(.32) saturate(.4)"; // escondido en la sombra del muro
      const im = document.createElement("img");
      im.src = ni ? ni.src : "";
      im.alt = N.n;
      const lb = document.createElement("span");
      lb.className = "lb";
      lb.textContent = k === "ossk" && !HIST.ossk ? "¿Alguien en la sombra?" : N.n;
      d.append(im, lb);
      d.onclick = () => hablarCon(k, BRASA_BG);
      o.append(d);
    }
    return r;
  };
}

/* ===================== 3. LOS NPC ===================== */
NPCS.brann.img = "npc_brann";
NPCS.brannNoche.img = "npc_brann";
Object.assign(NPCS, {
  maru: {
    n: "Maru",
    img: "npc_maru",
    ops: () => [
      ["👊 ¿Qué es una striker?", () => maruClase()],
      ["🔎 ¿Conoces a Roxy?", () => maruRoxy()],
      ["Despedirse", null],
    ],
  },
  orvel: {
    n: "Orvel",
    img: "npc_orvel",
    ops: () => [["⚗ Preguntar por el Crisol Eterno", () => orvelCrisol()], ["Despedirse", null]],
  },
  lysa: {
    n: "Lysa",
    img: "npc_lysa",
    ops: () => [["🕯 Sentarse con ella", () => lysaCharla()], ["Mejor no", null]],
  },
  inq: {
    n: "Inquisidor de la Espina",
    img: "npc_inq",
    ops: () => [["❓ Preguntarle qué busca", () => inqBusca()], ["Alejarse", null]],
  },
  ossk: {
    n: "Ossk",
    img: "npc_ossk",
    ops: () => osskOps(),
  },
  avy: {
    n: "Avy",
    img: "npc_avy",
    ops: () => avyOps(),
  },
  huevo: {
    n: "Huevo",
    img: "npc_huevo",
    ops: () => [["🎒 Ver lo que trae", () => huevoUI()], ["Despedirse", null]],
  },
  hilda: {
    n: "Pelirroja de la armadura",
    img: "npc_tk_a",
    ops: () => hildaOps(),
  },
});

Object.assign(LINEAS, {
  brann: LINEAS.brann.concat([
    [{ mom: "Mañana" }, "Temprano y ya con preguntas. Bueno. Habla mientras caliento el horno."],
    [{ raza: "enano" }, "Una enana. Por lo menos sabrás de qué hablo cuando digo temple."],
  ]),
  maru: [
    [{}, "¿Me miras los guantes? Tranquila, solo muerden si los provocas."],
    [{ fem: false }, "¿Me miras los guantes? Tranquilo, solo muerden si los provocas."],
    [{ mom: "Mañana" }, "Cien golpes al saco antes del desayuno. ¿Tú qué haces antes del desayuno? ¿Dormir?"],
    [{ img: "h9" }, "Uf. Con esas piernas, una patada tuya tira una pared. ¿Nunca pensaste en pelear con los puños?"],
    [{ raza: "orco" }, "Los orcos pegan duro, pero pegan lento. Si quieres, te enseño a pegar rápido."],
  ],
  orvel: [
    [{}, "Shhh. Estoy decidiendo si este tónico es medicina o veneno. A veces es las dos cosas."],
    [{ mom: "Mañana" }, "Los mejores ingredientes se compran temprano, antes de que los toquen manos sucias. Como las tuyas, quizás."],
    [{ mom: "Tarde" }, "¿Tú también bebes para olvidar? Yo bebo para recordar las fórmulas. Funciona peor."],
    [{ raza: "esqueleto" }, "¡Un renacido! Carne fundida con hueso… fascinante. ¿Me dejarías tomar una muestra? Pequeñita."],
    [{ img: "h3" }, "Esa sangre tuya… huele distinta. No me mires así, solo es curiosidad profesional."],
  ],
  lysa: [
    [{}, "(Una mujer de negro te mira sin parpadear.) Siéntate o vete. Pero no te quedes parada en la puerta."],
    [{ fem: false }, "(Una mujer de negro te mira sin parpadear.) Siéntate o vete. Pero no te quedes parado en la puerta."],
    [{ img: "shiv" }, "Shivalva. Me debes tres favores y una daga. No lo olvidé."],
    [{ rep: 30 }, "Ya sé quién eres. En este pueblo, saberlo todo es mi oficio."],
  ],
  inq: [
    [{}, "Que la Espina te guarde. Circula, no tengo nada para ti."],
    [{ raza: "humano" }, "Sangre limpia. Bien. No todos en este pueblo pueden decir lo mismo."],
    [{ raza: "elfo" }, "Una hija de los bosques. El Santo también te bendice, mientras no te mezcles con lo que no debes."],
    [{ raza: "enano" }, "Hija de la piedra. Eres bienvenida ante la Espina."],
    [{ raza: "petra" }, "Una petravaraniense. Tu gente no es pura, pero tampoco es una abominación. Te tolero."],
    [{ raza: "orco" }, "Aléjate. Que tu aliento no toque mi armadura."],
    [{ raza: "goblin" }, "¿Quién dejó entrar a esta alimaña al pueblo?"],
    [{ raza: "demonio" }, "Mientras la Espina no tenga orden de purgarte, respira. Pero no tientes a la suerte."],
    [{ raza: "drow" }, "Sangre de elfo, podrida en la oscuridad. No me hables."],
    [{ raza: "esqueleto" }, "Un renacido. Carne que no es tuya sobre huesos que deberían estar bajo tierra. Desaparece de mi vista."],
    [{ img: "h3" }, "Hemófaga. Te huelo desde aquí. Agradece que hoy no estoy de servicio."],
    [{ img: "h8" }, "Un fraile… renacido. Qué blasfemia tan elegante. ¿Qué santo te devolvió, padre? Seguro que no el mío."],
  ],
  ossk: [
    [{}, "(Algo se mueve en la sombra del muro.) …No grites. No soy un monstruo. Solo un refugiado que no quiere que lo vean."],
    [{ raza: "petra" }, "(Te mira la petra y se relaja.) Una de los nuestros. Gracias a las piedras… pensé que estaba solo."],
    [{ img: "h7" }, "(Ve el tomo de la maga y retrocede.) ¡Aleja eso! ¿Sabes con qué hacen esas tapas? Con los nuestros."],
  ],
  avy: [
    [{}, "¡Hola! Tú no sabrás, por casualidad, en qué mundo estoy, ¿no? Porque este no es el mío. Seguro."],
    [{ mom: "Mañana" }, "En mi mundo, el café viene en vasitos de papel. Acá me dieron un caldo con un ojo flotando. Lo extraño todo."],
    [{ mom: "Noche" }, "La noche acá es oscura de verdad. Sin luces, sin ruido… me da un poco de miedo. O ganas de compañía."],
    [{ fem: false }, "¡Hola, guapo! Perdón, se me escapó. Es que en mi mundo los caballeros no tienen esa pinta."],
    [{ img: "h9" }, "Wow. Wow. ¿Todas las chicas de este mundo son así de grandes? Porque me voy a sentir chiquitita."],
    [{ raza: "esqueleto" }, "Okay, eso es… bastante metal. Literal. ¿Duele? No te preguntes eso. Perdón."],
  ],
  huevo: [
    [{}, "¡Mira quién apareció! Justo a tiempo: traigo cosas que no vas a encontrar en ningún otro lado de este mundo."],
    [{ mom: "Noche" }, "De noche los precios suben. Es por el riesgo. Mío, no tuyo."],
  ],
  hilda: [
    [{}, "(Una pelirroja enorme levanta la jarra a modo de saludo.) ¿Buscas a alguien que reciba los golpes por ti? Lo hago gratis… casi."],
    [{ fem: false }, "(Una pelirroja enorme levanta la jarra.) ¿Buscas a alguien que reciba los golpes por ti, bonito? Lo hago gratis… casi."],
    [{ raza: "enano" }, "Una enana. Bajita, pero sólida. Me caes bien."],
    [{ img: "h4" }, "Otra tanque. ¿Tú también te sacas la pechera cuando la cosa se pone fea? Pruébalo, se pega más ligera."],
  ],
});

/* ---------- charla de varias líneas dentro de la escena ---------- */
// L: [[quien (0 NPC / 1 la tuya), texto], …]
function escCharla(k, src, L, alFinal) {
  const N = NPCS[k],
    h = ESC.sel,
    o = escAbrir();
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
  c.append(box);
  o.append(c);
  let i = 0;
  const pon = () => {
    const [q, t] = L[i];
    box.querySelector("b").textContent = q ? h.name : N.n;
    box.querySelector("span").textContent = t;
    a.style.opacity = q ? 0.55 : 1;
    b.style.opacity = q ? 1 : 0.55;
  };
  pon();
  c.onclick = () => {
    i++;
    if (i < L.length) return pon();
    c.remove();
    if (ESC.cerrarAlFin) {
      ESC.cerrarAlFin = false;
      ESC.campo = false;
      escCerrar();
    }
    if (alFinal) alFinal();
  };
}
const fondoAct = () => {
  const i = BRASA_PLAZA.find((b) => "i_" + b[0] === ESC.cur);
  return i ? CAMP_IMG[i[6]] || BRASA_BG : ESC.campo ? FOGATA_BG : BRASA_BG;
};

/* ---------- Maru, la striker ---------- */
function maruClase() {
  escCharla("maru", fondoAct(), [
    [1, "¿Qué es exactamente una striker?"],
    [0, "Alguien que no necesita espada. Puños, rodillas, patadas. Entras, pegas tres veces antes de que el otro levante el escudo, y sales."],
    [0, "Armadura liviana, mucha velocidad y combos. Si te quedas quieta, te matan. Si te mueves bien, ni te tocan."],
    [1, "¿Y si el otro es más grande?"],
    [0, "Mejor. Más grande, más lento, y más ruido cuando cae."],
  ]);
}
function maruRoxy() {
  HIST.roxyPista = 1;
  escCharla("maru", fondoAct(), [
    [1, "¿Conoces a una tal Roxy?"],
    [0, "¿Roxy? ¿Pelo rojo, bikini rojo, cero paciencia? Claro. Me partió la nariz en un torneo. Dos veces."],
    [0, "Pelea por oro en la Arena del este. Cuando abran el camino, ahí la vas a encontrar. Siempre está donde hay alguien a quien pegarle."],
    [0, "Si la ves, dile que Maru quiere la revancha. Mejor no, no le digas nada. Todavía me duele la nariz."],
  ]);
}

/* ---------- Orvel, maestro de los Alquimistas ---------- */
function orvelCrisol() {
  escCharla("orvel", fondoAct(), [
    [1, "Dicen que eres el maestro de los Alquimistas. ¿Qué es el Crisol Eterno?"],
    [0, "¡Ja! Dicen muchas cosas. El Crisol es el corazón de mi gremio. Ahí se funden las fórmulas que nadie más se anima a probar."],
    [0, "Y adentro, bien adentro… hay un pedazo de algo viejo. De algo que alguna vez ardió para que los gremios dejáramos de matarnos."],
    [1, "¿La Antorcha de Aldric?"],
    [0, "Baja la voz. En este pueblo las paredes tienen orejas. Y la mitad de esas orejas son de Lysa."],
  ]);
}

/* ---------- Lysa "Sombra", maestra de los Espías ---------- */
function lysaCharla() {
  const ya = HIST.lysa || 0;
  HIST.lysa = ya + 1;
  escCharla(
    "lysa",
    fondoAct(),
    ya
      ? [
          [0, "Otra vez tú. Escucha bien, porque no lo repito: alguien de Vozz anda por los caminos preguntando por la pieza de Brann."],
          [0, "Si te cruzas con un rubio de corte taza con un mechón plateado, no lo hagas enojar. Todavía no."],
        ]
      : [
          [1, "¿Quién eres?"],
          [0, "La que sabe quién eres tú. Lysa. Algunos me dicen Sombra, pero los que me lo dicen en la cara suelen durar poco."],
          [0, "Mi gremio no vende espadas ni pociones. Vende secretos. Y el tuyo, querida, ya está en mi libro."],
          [1, "¿Qué secreto?"],
          [0, "Que buscas lo mismo que Vozz. La diferencia es para qué. Cuando lo sepas, vuelve. Yo invito la próxima."],
        ],
  );
}

/* ---------- el inquisidor de paso ---------- */
function inqBusca() {
  const h = ESC.sel,
    puro = h && ["humano", "elfo", "enano"].includes(h.race) && h.sub !== "drow" && !esVamp(h);
  escCharla(
    "inq",
    BRASA_BG,
    puro
      ? [
          [1, "¿Qué busca la Orden tan lejos de su tierra?"],
          [0, "La hoja de la Espina. La reliquia del Santo está partida en tres: tenemos el mango y la guarda… y alguien vio la punta en estas tierras."],
          [0, "El centro… nadie sabe dónde está. Si escuchas algo, la Orden sabe ser generosa con los de sangre limpia."],
        ]
      : [
          [1, "¿Qué busca la Orden por aquí?"],
          [0, "Nada que te importe. Y si sigues preguntando, quizás la Orden empiece a buscarte a ti."],
        ],
  );
}

/* ---------- Ossk, el petravaraniense escondido ---------- */
// HIST.ossk: 0 sin conocer, 1 misión aceptada, 2 petra encontrada, 3 entregada
function osskOps() {
  const e = HIST.ossk || 0;
  if (e === 0)
    return [
      ["🗣 Hablar con él", () => osskConocer()],
      ["Dejarlo tranquilo", null],
    ];
  if (e === 1) return [["«Todavía la estoy buscando»", () => pensar("Una petra en bruto… tiene que haber alguna en el camino del bosque, entre las rocas.", BRASA_BG)], ["Despedirse", null]];
  if (e === 2) return [["💎 Darle la petra", () => osskEntregar()], ["Despedirse", null]];
  return [["Despedirse", null]];
}
function osskConocer() {
  escCharla(
    "ossk",
    BRASA_BG,
    [
      [1, "¿Por qué te escondes?"],
      [0, "Porque soy petravaraniense, y en estos pueblos a los míos los arrancan de la piel la petra para hacer tapas de libro a los magos."],
      [0, "Perdí la mía cruzando el río. Sin petra me apago de a poco. Necesito otra, aunque sea una en bruto."],
      [0, "Dicen que en el camino del bosque, entre las rocas, a veces aparecen. Yo no puedo salir de aquí sin que me vean."],
      [1, "Te la consigo."],
      [0, "Si lo haces… los petravaranienses no olvidan. Nunca."],
    ],
    () => {
      HIST.ossk = 1;
      try {
        showBanner("Misión: una petra para Ossk");
      } catch (e) {}
    },
  );
}
function osskEntregar() {
  HIST.ossk = 3;
  GOLD += 60;
  goldSet();
  HIST.npcVinc = HIST.npcVinc || {};
  HIST.npcVinc.ossk = 10;
  escCharla("ossk", BRASA_BG, [
    [0, "(Toma la piedra con las dos manos y la apoya contra el pecho. Por un momento, la petra brilla.)"],
    [0, "…Vuelvo a sentir el calor. Toma, es todo lo que junté. Y si algún día necesitas algo de los míos, di mi nombre."],
  ], () => {
    try {
      showBanner("✔ Ossk recupera su petra (+60 de oro)");
    } catch (e) {}
  });
}
// en el camino del bosque, al ganar, a veces aparece la petra
{
  const _rw = window.roundWon;
  window.roundWon = function () {
    const r = _rw.apply(this, arguments);
    try {
      if (HIST.ossk === 1 && HIST.fase === "brasa" && !SAFE && Math.random() < 0.4) {
        HIST.ossk = 2;
        const L = $("log");
        if (L) L.prepend("💎 Entre las rocas brilla una petra en bruto. Ossk la va a querer. ");
      }
    } catch (e) {}
    return r;
  };
}

/* ---------- Avy, la de otra dimensión ---------- */
const modoSuave = () => {
  try {
    return pzMode() !== "nsfw";
  } catch (e) {
    return true;
  }
};
function avyOps() {
  const L = [["🌀 ¿De dónde vienes?", () => avyOrigen()], ["😏 Seguirle el juego", () => avyCoqueteo()]];
  if (momentoAct() === "Noche" && (HIST.avyVinc || 0) >= 2 && !modoSuave() && HIST.avyNocheDia !== diaN())
    L.push(["🌙 Pasar la noche con ella", () => avyNoche()]);
  L.push(["Despedirse", null]);
  // en el campamento, la escena se cierra al terminar la charla
  return L.map(([t, f]) => [
    t,
    ESC.campo
      ? () => {
          if (f) {
            ESC.cerrarAlFin = true;
            f();
          } else {
            ESC.campo = false;
            escCerrar();
          }
        }
      : f,
  ]);
}
function avyOrigen() {
  escCharla("avy", fondoAct(), [
    [1, "¿De dónde vienes? Hablas raro."],
    [0, "¡Tú hablas raro! Bueno, un poco los dos. Yo vengo de… otro lado. Otro mundo, creo. Iba caminando, pisé algo que brillaba y ¡paf!"],
    [0, "Aparecí en medio de un campo con una vaca de tres cuernos mirándome. Desde entonces voy saltando de un lugar a otro sin querer."],
    [0, "A veces aparezco en un pueblo, a veces al lado de una fogata… Si un día desaparezco en medio de una charla, no te ofendas. No es personal."],
  ]);
}
function avyCoqueteo() {
  HIST.avyVinc = Math.min(5, (HIST.avyVinc || 0) + 1);
  const v = HIST.avyVinc,
    h = ESC.sel,
    el = h && h.fem === false;
  const L =
    v >= 3
      ? [
          [0, "(Se acerca más de lo necesario y te acomoda algo de la ropa que no estaba desacomodado.)"],
          [0, "Sabes que en mi mundo esto se llama coquetear, ¿no? Solo te aviso para que no digas que no te di pistas."],
          [0, "Si me buscas cuando oscurezca… capaz que no me escapo a otra dimensión esa noche."],
        ]
      : v === 2
        ? [
            [0, "Me caes bien. Eres " + (el ? "el primero" : "la primera") + " de este mundo que no me trata como a una loca. O que me trata como a una loca linda."],
            [1, "¿Y eso es bueno?"],
            [0, "Es muy bueno. (Te guiña un ojo.)"],
          ]
        : [
            [0, "¿Me estás mirando la ropa? Es lo que se usa en mi mundo. Bueno, más o menos. Acá todos van con armadura y yo con jean."],
            [0, "Si quieres, un día me muestras cómo se pone una de esas armaduras. O cómo se saca."],
          ];
  escCharla("avy", fondoAct(), L);
}
function avyNoche() {
  const h = ESC.sel;
  HIST.avyNocheDia = diaN();
  HIST.avyNoches = (HIST.avyNoches || 0) + 1;
  escCharla("avy", fondoAct(), [
    [0, "(Te toma de la mano.) Ven. Antes de que el universo decida mandarme a otra parte."],
  ], () => {
    // fundido a negro; despierta a la mañana siguiente
    const f = document.createElement("div");
    f.style.cssText =
      "position:fixed;inset:0;z-index:99995;background:#000;opacity:0;transition:opacity 1.2s;display:grid;place-items:center;color:#d8c8a8;font:italic clamp(16px,3vh,24px) Georgia,serif;text-align:center;padding:20px";
    f.textContent = "…";
    document.body.append(f);
    requestAnimationFrame(() => (f.style.opacity = 1));
    setTimeout(() => {
      f.textContent = "A la mañana, el otro lado de la cama está vacío. En la almohada quedó una nota: «Gracias. Si salto de mundo, te busco en el próximo. — A.»";
    }, 1500);
    setTimeout(() => {
      // la noche pasa: se llega a la mañana siguiente
      avanzarTiempo(1);
      if (h) animoSumar([h], 15, "");
      f.style.opacity = 0;
      setTimeout(() => f.remove(), 1300);
      if (ESC.cur) escIr(ESC.cur, true);
    }, 5200);
  });
}
// a veces cae junto a la fogata del campamento
{
  const _es = window.enterSafe;
  window.enterSafe = function () {
    const r = _es.apply(this, arguments);
    try {
      if (!PUEBLO && HIST.fase === "brasa" && HIST.avyCampoDia !== diaN() && Math.random() < 0.2) {
        HIST.avyCampoDia = diaN();
        setTimeout(() => avyEnCampo(), 1600);
      }
    } catch (e) {}
    return r;
  };
}
function avyEnCampo() {
  if (!SAFE || PUEBLO || $("vn") || $("npcp") || $("esc")) return;
  ESC.campo = true;
  escAbrir();
  hablarCon("avy", FOGATA_BG);
}

/* ---------- Huevo: cosas nuevas cada viernes ---------- */
{
  const _hs = huevoStock;
  window.huevoStock = function () {
    const s = semanaHuevo();
    if (HIST.hvSemana !== s) {
      HIST.hvSemana = s;
      HVSTOCK = null;
    }
    return _hs.apply(this, arguments);
  };
  const _sh = spawnHuevo;
  window.spawnHuevo = function () {
    const st = HVSTOCK,
      m = _sh.apply(this, arguments);
    HVSTOCK = st; // el surtido ya no cambia en cada aparición, solo los viernes
    return m;
  };
}
// algunos días que no son viernes también pasa por la plaza
{
  const _pp = window.escPintarPlaza;
  window.escPintarPlaza = function (o) {
    if (HIST.huevoChk !== diaN()) {
      HIST.huevoChk = diaN();
      if (Math.random() < 0.2) HIST.huevoPlazaDia = diaN();
    }
    return _pp.apply(this, arguments);
  };
}

/* ===================== 4. HILDA, LA TANQUE (nombre provisorio) ===================== */
function hildaOps() {
  const rep = HIST.rep || 0,
    gratis = rep >= 30,
    precio = 100;
  return [
    [
      gratis ? "🛡 Invitarla al grupo (gratis: te tiene respeto)" : "🛡 Contratarla (" + precio + " de oro)",
      () => hildaUnir(gratis ? 0 : precio),
    ],
    ["🍺 Preguntarle por la pechera", () => hildaPechera()],
    ["Despedirse", null],
  ];
}
function hildaPechera() {
  escCharla("hilda", fondoAct(), [
    [1, "¿Por qué llevas la pechera colgada así?"],
    [0, "Porque es mi escudo, cuando quiero. Con la pechera puesta no me tumba ni un toro, pero camino como una carreta."],
    [0, "Cuando hay que correr, me la saco y la uso de escudo. Me muevo más rápido… y sí, me llevo algún golpe más. Vale la pena."],
  ]);
}
function hildaUnir(precio) {
  if (GOLD < precio) return pensar("No me alcanza el oro. Cien monedas… habrá que juntar.", fondoAct());
  if (escGrupo().length + (BENCH ? BENCH.length : 0) >= SQUADCAP) return pensar("El grupo ya está lleno. No hay lugar para nadie más.", fondoAct());
  GOLD -= precio;
  goldSet();
  sprites30();
  const u = mk("Hilda", "tk_a", 0, 40, 8, 6, 2, 1, [0, 0]);
  u.race = "humano";
  u.cls = "tanque";
  u.role = "tanque";
  u.fem = true;
  u.wp = WP.c_tanque.map((x) => Object.assign({}, x));
  u.wi = 0;
  u.hc = [1, 6];
  u.tkArt = true;
  HIST.hilda = 1;
  unirAlGrupo(u);
  escCharla("hilda", fondoAct(), [
    [0, "(Se termina la jarra de un trago y se pone de pie. Es más alta de lo que parecía.)"],
    [0, "Hecho. Tú apuntas, yo me pongo delante. Y si alguna vez me ves sin la pechera… mejor corre detrás de mí."],
  ], () => {
    try {
      showBanner("🛡 Hilda se une al grupo");
    } catch (e) {}
    if (ESC.cur) escIr(ESC.cur, true);
  });
}

/* ===================== 5. LA PECHERA (todos los tanques) ===================== */
const esTanque = (u) => u && !u.team && (u.cls === "tanque" || u.role === "tanque");
const PECH = { def: 2, mov: 1 };
{
  const _sm = window.showMain;
  window.showMain = function (u) {
    if (!esTanque(u)) return _sm.apply(this, arguments);
    const _rm = window.renderMenu;
    window.renderMenu = function (items, cls) {
      const sin = u.pech === "escudo";
      items.splice(Math.max(0, items.length - 2), 0, [
        sin ? "Ponerse la pechera" : "Sacarse la pechera",
        true,
        () => pecheraCambiar(u),
        sin ? "+" + PECH.def + " def, −" + PECH.mov + " mov" : "escudo: +" + PECH.mov + " mov, −" + PECH.def + " def",
      ]);
      return _rm.call(this, items, cls);
    };
    try {
      return _sm.apply(this, arguments);
    } finally {
      window.renderMenu = _rm;
    }
  };
}
async function pecheraCambiar(u) {
  hideMenu();
  busy = true;
  const sacar = u.pech !== "escudo";
  if (sacar) {
    u.pech = "escudo";
    u.def -= PECH.def;
    u.mov += PECH.mov;
  } else {
    u.pech = null;
    u.def += PECH.def;
    u.mov -= PECH.mov;
  }
  if (u.tkArt) {
    sprites30();
    u.img = sacar ? "tk_d" : "tk_a";
  }
  showBanner(sacar ? "Pechera de escudo" : "Pechera puesta");
  try {
    const P = ctr(u.c, u.r);
    ring(P.x, P.y + 8, 110, sacar ? "120,200,255" : "255,190,90", 5, 0.6);
  } catch (e) {}
  await sleep(600);
  $("log").textContent = sacar
    ? u.name + " se saca la pechera y la usa de escudo: más ligera (+" + PECH.mov + " de movimiento), pero recibe más daño (−" + PECH.def + " de defensa)."
    : u.name + " se vuelve a poner la pechera: más dura (+" + PECH.def + " de defensa), pero más lenta.";
  busy = false;
  floorDirty = true;
  finish(u);
}
// Hilda con la armadura rota: con menos de la mitad de vida y la pechera puesta, se ve la armadura parcial
{
  const _du = window.drawU;
  if (_du)
    window.drawU = function (u) {
      if (u && u.tkArt && u.alive) {
        const want = u.pech === "escudo" ? "tk_d" : u.hp < u.mhp / 2 ? "tk_p" : "tk_a";
        if (u.img !== want && IM[want]) u.img = want;
      }
      return _du.apply(this, arguments);
    };
}

/* ===================== 6. LA ORDEN DE LA SANTA ESPINA ===================== */
// rangos: hermano (casco rojo), inquisidor (casco dorado), espina roja, capitán negro, gran inquisidor dorado
const INQ = {
  hermano: { n: "Hermano de la Espina", hp: 30, atk: 9, def: 3, mov: 3 },
  inquisidor: { n: "Inquisidor", hp: 34, atk: 10, def: 4, mov: 3 },
  espina: { n: "Espina Roja", hp: 38, atk: 12, def: 4, mov: 3 },
  capitan: { n: "Capitán de la Espina", hp: 46, atk: 13, def: 5, mov: 3 },
  gran: { n: "Gran Inquisidor", hp: 62, atk: 15, def: 6, mov: 2 },
};
for (const k in INQ) GEN_FIJO[INQ[k].n] = "m";
const PUROS = ["humano", "elfo", "enano", "petra", "elemental"];
function mkInq(rango, p) {
  sprites30();
  const t = INQ[rango] || INQ.hermano,
    key = "inq_" + rango;
  if (!IM[key]) return mkKnight(p);
  const f = 1 + 0.06 * (ROUND - 1);
  const u = mk(t.n, key, 1, Math.round(t.hp * f), Math.round(t.atk * f), t.def, t.mov, 1, p);
  u.kind = "corta";
  u.anim = "sk";
  u.inq = rango;
  u.race = "humano";
  return u;
}
function patrullaRangos() {
  const d = diaN();
  const L = ["hermano", "hermano"];
  if (d >= 4) L[1] = "inquisidor";
  if (d >= 6) L.push(Math.random() < 0.5 ? "espina" : "inquisidor");
  if (d >= 8 && Math.random() < 0.5) L[0] = "capitan";
  if (d >= 12 && Math.random() < 0.25) L[0] = "gran";
  return L;
}
{
  const _sr = window.spawnRound;
  window.spawnRound = function (r) {
    const out = _sr.apply(this, arguments);
    try {
      if (HIST.fase === "brasa" && diaN() >= 3 && !out && !(MISION && (MISION.estado === "activa" || MISION.estado === "jugando")) && Math.random() < 0.22) {
        const rs = patrullaRangos();
        const vic = U.filter((x) => x.team === 1 && x.alive && !x.boss && !x.talk && !x.neutral && x.name !== "Shivalva");
        for (let i = 0; i < rs.length && i < vic.length; i++) {
          const v = vic[i],
            n = mkInq(rs[i], [v.c, v.r]),
            j = U.indexOf(v);
          if (j >= 0) U[j] = n;
        }
        HIST.inqVistos = (HIST.inqVistos || 0) + 1;
        setTimeout(() => {
          try {
            showBanner("✝ Una patrulla de la Santa Espina");
          } catch (e) {}
        }, 400);
      }
    } catch (e) {}
    return out;
  };
}
// la Orden pega más fuerte a los que considera impuros
{
  const _dm = window.dmgMulExtra;
  window.dmgMulExtra = function (a, t) {
    let m = _dm ? _dm.apply(this, arguments) : 1;
    if (a && a.inq && t && !t.team && (!PUROS.includes(t.race) || t.sub === "drow" || esVamp(t))) m *= 1.15;
    return m;
  };
}
