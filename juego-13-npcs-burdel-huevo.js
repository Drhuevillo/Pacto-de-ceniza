/* ============================================================================
 * juego-13-npcs-burdel-huevo.js  ·  NPCs, burdel, Huevo y edificios
 * ----------------------------------------------------------------------------
 * Contenido de diálogos de NPCs, burdel, vendedor Huevo, edificios y biblioteca.
 *
 * Forma parte del juego (juego.html). Los archivos juego-NN-*.js se cargan EN
 * ORDEN y comparten el mismo ámbito global: lo declarado en uno se puede usar
 * en los siguientes (y las funciones, en cualquiera una vez cargado todo).
 *
 * Declaraciones de este archivo:
 *   NPCV, MARGL, margarettUI, burdelGirlUI, HVPOOL, HVS, huevoStock, huevoUI, huevoShow, HVSRC, spawnHuevo, huevoTalk, HVIM, hvLoad, hvTint, hvSeq, almaEnPena, BLDG, RESDESC, bldSprite, chatL, bldOpen, biblioUI, npcScene, CAMPFIX, campBg, locSprite, campImgInit, rmU, torreUI, tabernaUI, campCuraExtra, BURSEEN, burdelScene, CAMPBG, CAMPIMGS
 * ============================================================================ */
/** Escenas/diálogos VN de cada NPC (contenido). */
const NPCV = {
  torre: {
    bg: "gremio",
    open: "Esto es lo que vigilo: quién se lleva bien con quién. Pregúntame lo que quieras.",
    buy: ["Así se hace."],
    sell: ["Mm."],
    fail: ["No."],
    ok: ["Como quieras.", "Entendido."],
    bye: ["Vuelve cuando haya algo que contar."],
    hi: (l) => [[0, "Ah, " + l.name + ". Cuenta, ¿qué ha pasado entre ustedes?", "lean"]],
    intro: (l) => [
      [
        0,
        "Llevo el registro de esta torre. Desde aquí se ve todo: quién cubre a quién, quién se queda callada.",
        "lean",
      ],
      [1, "¿Y para qué sirve saber eso?", "step"],
      [
        0,
        "Para que dos que se llevan bien peleen mejor. Si las pones a conversar, o les das tiempo, eso se nota en combate.",
        "bob",
      ],
      [1, "Entonces, ¿puedo juntarlas aquí?", "lean"],
      [0, "Aquí abajo, con un poco de calma. Elige a dos.", "hop"],
    ],
  },
  taberna: {
    bg: "taberna2",
    open: "Pasa, pasa. ¿A quién te traigo a la mesa?",
    buy: ["Trato hecho."],
    sell: ["Ya."],
    fail: ["Ahí no."],
    ok: ["Como veas.", "Dime."],
    bye: ["Que la suerte las acompañe."],
    hi: (l) => [[0, "Ay, mi cielo. ¿Qué pasa con las prisioneras?", "lean"]],
    intro: (l) => [
      [
        0,
        "Bienvenidas a mi taberna. Aquí también escondo a las que ustedes dejaron atadas, hasta que decidan qué hacer con ellas.",
        "lean",
      ],
      [1, "¿Podemos hablar con ellas?", "step"],
      [
        0,
        "Puedes reclutarlas, si quieren venir, o dejarlas ir. Y si alguna del grupo ya no encaja... también te lo arreglo.",
        "bob",
      ],
    ],
  },

  mercader: {
    bg: "pociones",
    open: "¿Qué te llevo, querida? Mira con calma.",
    buy: [
      "¡Excelente elección!",
      "Un placer hacer negocios contigo.",
      "Eso combinará bien con el resto de tu equipo.",
      "Trato hecho. Que las monedas te sigan.",
    ],
    sell: [
      "Lo tomo. Buen precio, ¿no?",
      "Mmm, no está mal. Aquí tienes tu oro.",
      "Con esto me arreglo la semana.",
    ],
    fail: ["Sin oro no hay mercancía, querida.", "Vuelve cuando tengas más monedas."],
    ok: ["Anotado."],
    bye: [
      "Vuelvan pronto, y con los bolsillos llenos.",
      "¡Que el subsuelo las trate bien! Y a mí también, claro.",
    ],
    hi: (l) => [[0, "¡Otra vez por aquí! Mi mostrador sigue abierto.", "hop", "♪"]],
    intro: (l) => [
      [
        0,
        "¡Bienvenidas, bienvenidas! No me digan nada: traen el polvo del subsuelo y la bolsa algo llena. Lo mejor para mí.",
        "hop",
        "♪",
      ],
      [1, "No tan llena. ¿Qué vendes?", "lean"],
      [
        0,
        "De todo un poco: pociones, armas mejores y accesorios que el subsuelo escupe y nadie quiere. Yo les doy una segunda vida.",
        "bob",
      ],
      [1, "¿Y compras también?", "shake", "?"],
      [
        0,
        "Claro. Accesorios, armas de repuesto, hasta pociones sobrantes. Pago un cuarenta por ciento de lo que valen... un precio razonable. Para mí.",
        "lean",
      ],
      [1, "Eso suena a robo.", "step"],
      [
        0,
        GOLD < 40
          ? "Y veo la bolsa algo liviana. Los monstruos pagan en oro, ¿sabes? Eso sí, hay que ganárselo."
          : "Suena a negocio. Si no me creen, intenten regatear con un minotauro.",
        "bob",
      ],
      [1, "Veremos qué tienes hoy.", "lean"],
      [0, "Mi mostrador es suyo. Miren, miren.", "hop"],
    ],
  },
  herrero: {
    bg: "forja",
    open: "Trae el arma que más uses. Yo me ocupo del resto.",
    buy: [
      "Eso ya lo siento mejor en el yunque.",
      "Quedó afilada. Que sirva.",
      "Metal bien trabajado, sin trampas.",
    ],
    sell: ["Hecho."],
    fail: ["Sin oro, el fuego no calienta solo.", "No me alcanza el carbón con eso. Más oro."],
    ok: ["Mm."],
    bye: ["Cuiden esas armas. No me hagan repetir el trabajo.", "Que el filo les dure."],
    hi: (l) => [[0, "¿Otra vez? Si el acero aguanta, yo también.", "step"]],
    intro: (l) => [
      [0, "Mira nada más. Esas armas han visto días mejores.", "step"],
      [1, "Han visto muchas rondas. ¿Tú puedes mejorarlas?", "lean"],
      [
        0,
        "Con fuego, martillo y paciencia. Cada arma aguanta tres temples; el primero es barato, los siguientes cuestan más. El metal se cansa.",
        "bob",
      ],
      [1, "¿Y qué ganamos?", "shake", "?"],
      [
        0,
        "Un punto más de ataque por temple. Parece poco, hasta que un golpe deja de rebotar.",
        "lean",
      ],
      [1, "¿Para qué es el cubo de agua?", "step"],
      [
        0,
        "Para el temple... y para cuando me paso con el fuego. A veces me cuesta controlarlo.",
        "droop",
        "…",
      ],
      [1, "Entiendo. Veamos qué arma conviene mejorar.", "lean"],
      [0, "Habla poco y muéstrame el acero. El hierro no se aburre; yo sí.", "bob"],
    ],
  },
  curandera: {
    bg: "botica",
    open: "Ven, siéntate. ¿Qué necesitas?",
    buy: [
      "Ya está, respira hondo. Quedan como nuevas.",
      "Eso va a dejarlas bien. Descansen.",
      "Las hierbas hicieron su parte.",
    ],
    sell: ["Gracias."],
    fail: [
      "Lo siento, hasta las hierbas cuestan.",
      "Sin monedas no puedo comprar más hierbas, mi vida.",
    ],
    ok: ["Tranquila."],
    bye: [
      "Cuídense las heridas, no las arrastren.",
      "Vuelvan sanas. Si no, vuelvan igual: aquí hay caldo.",
    ],
    hi: (l) => [[0, "Ay, qué gusto verlas. ¿Alguna herida nueva?", "lean"]],
    intro: (l) => {
      const R = safeRoster(),
        h = R.filter((u) => u.alive !== false && u.hp < u.mhp).length;
      return [
        [
          0,
          h
            ? "Ay, pobrecitas, cómo vienen. Siéntense, que el camino de abajo no perdona."
            : "Qué bien se las ve. Aun así, el camino de abajo no perdona.",
          "lean",
        ],
        [1, "Nos dijeron que aquí se puede descansar.", "step"],
        [
          0,
          "Poca cosa: un caldo, una cama y unas hierbas. Por veinticinco monedas dejo a todo el grupo como nuevo.",
          "bob",
        ],
        [1, "¿A todo el grupo a la vez?", "shake", "?"],
        [
          0,
          "Sí, a todo el grupo. Y si alguna sufre vampirismo, la purificación cuesta cuarenta. Es delicada, no se la hago a cualquiera.",
          "lean",
        ],
        [1, "¿Sabes de vampirismo?", "lean"],
        [
          0,
          "Lo que se aprende curando a quienes vuelven mordidas. La sed es difícil de sacar, pero se puede.",
          "droop",
          "…",
        ],
        [1, "Lo tendremos en cuenta.", "step"],
        [0, "Y no arrastren heridas, ¿sí? Eso cura más que mis hierbas.", "hop", "♥"],
      ];
    },
  },
  papiros: {
    bg: "mapa",
    open: "Mira con calma. Todo lo que ves está escrito a mano.",
    buy: ["Buena elección. Úsalo bien."],
    sell: ["Gracias."],
    fail: ["Eso no está disponible todavía, querida.", "Sin monedas ni papiros, no hay promoción."],
    ok: ["Mm, interesante.", "Dame un momento, estoy buscando entre los rollos."],
    bye: ["Si ves papiros raros por ahí, tráemelos.", "Que la tinta no se les seque."],
    hi: (l) => [[0, "Oh, otra vez tú. ¿Buscas papiros?", "lean"]],
    intro: (l) => [
      [
        0,
        "¡Ah, visitas! Mirta, escriba y coleccionista de papiros. No toquen el que tengo en la mano, es el único.",
        "hop",
      ],
      [1, "¿Qué vendes?", "lean"],
      [
        0,
        "Papiros de promoción: pergaminos que cambian la clase de una guerrera, con ritos, tinta y un poco de práctica. Asesina, necromante, caballería, exploradora...",
        "bob",
      ],
      [1, "¿Y los tienes?", "shake", "?"],
      [
        0,
        "Los estoy copiando. Algunos requieren tinta que sólo se consigue en jefes. Paciencia: vuelvan cuando haya promociones.",
        "droop",
        "…",
      ],
      [1, "¿Y el cuchillo?", "step"],
      [0, "Para abrir sobres. Y para quien intente robarme un rollo.", "bob", "♪"],
      [1, "Volveremos entonces.", "lean"],
      [0, "Aquí estaré, rodeada de tinta.", "hop"],
    ],
  },
  escuadra: {
    bg: "mapa",
    open: "Dime quién entra al combate y quién descansa.",
    buy: ["Anotado en el registro."],
    sell: ["Anotado."],
    fail: [
      "Eso no se puede: la escuadra tiene reglas.",
      "Mínimo tres, máximo nueve. Así lo dice el registro.",
    ],
    ok: [
      "Hecho. Escuadra actualizada.",
      "Registrado. Que el equipo se mantenga unido.",
      "Perfecto, queda en el libro.",
    ],
    bye: ["Que la escuadra vuelva completa.", "Cualquier cambio, aquí tengo el libro."],
    hi: (l) => [[0, "Otra vez por aquí. ¿Cambios en la escuadra?", "step"]],
    intro: (l) => [
      [
        0,
        "Buenas. Vanna, secretaria de la compañía. Yo llevo el libro de la escuadra y las llaves del campamento.",
        "step",
      ],
      [1, "¿Qué llevas en el libro?", "lean"],
      [
        0,
        "Quién va a combate y quién descansa. Hasta nueve guerreras salen a pelear; el resto espera en reserva.",
        "bob",
      ],
      [1, "¿Y las que quedan en reserva?", "shake", "?"],
      [
        0,
        "Descansan, se curan del todo entre rondas, pero no ganan experiencia. Elijan bien quién va.",
        "lean",
      ],
      [1, "¿Cuántas como mínimo?", "step"],
      [0, "Tres. Menos que eso no es una escuadra, es una excursión.", "hop", "♪"],
      [1, "Entendido, Vanna.", "lean"],
      [0, "Perfecto. Yo anoto, ustedes pelean.", "bob"],
    ],
  },
  gestor: {
    bg: "mapa",
    open: "Dime qué quieres pasar de una a otra.",
    buy: ["Anotado en el registro.", "Todo en orden."],
    sell: ["Anotado."],
    fail: ["Eso no es posible, lo lamento.", "Fuera de las reglas. Inténtalo de otro modo."],
    ok: [
      "Hecho. El equipo, ordenado.",
      "Perfecto. Queda registrado.",
      "Sin novedades en el inventario.",
    ],
    bye: ["Eso es todo por ahora. Que el orden las acompañe.", "Cualquier cambio, aquí estaré."],
    hi: (l) => [[0, "Buenas otra vez. ¿Cambios en el inventario?", "step"]],
    intro: (l) => [
      [
        0,
        "Buenas. Intendenta Orlana, a cargo del orden del campamento. Cuentas, cargas y equipo: todo pasa por mí.",
        "step",
      ],
      [1, "¿Qué puedes hacer por nosotras?", "lean"],
      [
        0,
        "El inventario. Armas, accesorios y pociones: yo las paso de una compañera a otra, sin desorden y sin que se pierda nada.",
        "lean",
      ],
      [1, "¿Cualquier arma a cualquiera?", "shake", "?"],
      [
        0,
        "Siempre que pueda usarla. A cada una lo suyo: no voy a darle un arco a quien sólo sabe blandir un hacha.",
        "bob",
      ],
      [1, "¿Y quién se ocupa de la escuadra?", "lean"],
      [
        0,
        "La secretaria Vanna, con su libro. Y los papiros de promoción, la escriba Mirta. Yo me ocupo del equipo.",
        "droop",
      ],
      [1, "Anotado, Orlana.", "step"],
      [0, "Eso espero. Soy puntillosa con las anotaciones.", "hop"],
    ],
  },
};

NPCV.margarett = {
  bg: "taberna2",
  open: "Pasa, pasa. Aquí no se cobra por mirar... todavía.",
  buy: ["Hecho."],
  sell: ["Mm."],
  fail: ["No, cariño."],
  ok: ["Como quieras.", "Ajá."],
  bye: ["Vuelve cuando quieras, guapa. Yo no me muevo de aquí.", "Cuídense ahí fuera."],
  hi: (l) => [[0, "Ey, " + l.name + ". ¿Pasas a saludar o a quedarte un rato?", "lean"]],
  intro: (l) => [
    [0, "Soy " + l.name + ". Venimos del campamento.", "step"],
    [1, "Margarett. Aquí me dicen «La Vaciadora»; no preguntes por qué todavía.", "lean", "♪"],
    [0, "¿Trabajas en el burdel?", "lean"],
    [
      1,
      "De noche, sí. De día fumo y vigilo que Abigail y Siri no se metan en líos. Si algún imbécil se pasa de listo, lo saco yo.",
      "bob",
    ],
    [0, "Bueno saberlo.", "step"],
    [1, "Vuelvan cuando quieran. La casa invita el humo.", "hop"],
  ],
};
const MARGL = [
  "Si ves un tipo con cara de tonto en la puerta, es el cliente de siempre.",
  "Abigail canta, Siri roba. Yo pongo el orden. Buen reparto, ¿no?",
  "El farolito rojo no es decoración: es una advertencia.",
  "¿Fuego? Gracias. Siempre se me pierde el mío.",
  "Me gusta tu grupo. Hay de todo, y eso es buena señal.",
];
/** Burdel: Margarett. */
function margarettUI() {
  npcPanel("MARGARETT «LA VACIADORA»", (body, render, say) => {
    body.append(
      E(
        "div",
        "color:#cfe9c8",
        "Trabajadora de la noche del burdel. Fuerte, de lengua rápida y puño más rápido. Reclutable a futuro.",
      ),
      B("Charlar", () => say(MARGL[ri(0, MARGL.length - 1)], "ok")),
    );
  });
}

(function () {
  const mk = (op, hi, ci, intro, bye) => ({
    bg: "taberna2",
    open: op,
    buy: ["Hecho."],
    sell: ["Mm."],
    fail: ["No."],
    ok: ["Como quieras.", "Ajá."],
    bye: bye,
    hi: (l) => [[0, hi.replace("%", l.name), "lean"]],
    intro: (l) =>
      intro.map((a, i) => [a[0] ? 0 : 1, a[1].replace("%", l.name), a[2] || "bob", a[3]]),
  });
  NPCV.analstacia = mk(
    "Bienvenida. Siéntate, que el té se enfría.",
    "Ah, % otra vez. Pasa, pasa.",
    0,
    [
      [0, "Soy %. Venimos del campamento.", "step"],
      [
        1,
        "Analstacia. Perdona que no me dé la vuelta: estoy en medio de un capítulo.",
        "lean",
        "♪",
      ],
      [0, "¿Lees aquí?", "lean"],
      [
        1,
        "Entre cliente y cliente. Escucho todo lo que se dice en este salón y lo anoto. Es más útil que cualquier espada.",
        "bob",
      ],
      [0, "Eso es inquietante.", "shake"],
      [1, "Solo con quien lo merece. Vuelvan.", "hop"],
    ],
    ["Que la lectura les sea leve.", "Vuelvan cuando quieran charlar."],
  );
  NPCV.conchita = mk(
    "¿Te quedas a jugar o solo vas a mirar?",
    "Mira quién vuelve. ¿Me extrañabas, %?",
    0,
    [
      [0, "Soy %. Venimos del campamento.", "step"],
      [1, "Conchita. No te asustes por los cuernos... a menos que te gusten.", "hop", "♪"],
      [0, "No me asusto.", "shake"],
      [
        1,
        "Qué lástima. Y qué buena noticia. Si algún día necesitas a alguien rápida con las garras, avisa.",
        "lean",
      ],
      [0, "Lo tendré en cuenta.", "step"],
      [1, "Hazlo.", "spin", "♥"],
    ],
    ["Hasta pronto, preciosa.", "No te tardes, que me aburro."],
  );
  NPCV.ragkma = mk(
    "Todo en orden. El que se porta bien, entra. El que no, sale volando.",
    "¡%! Pasa. Hoy nadie ha roto nada.",
    0,
    [
      [0, "Soy %. Venimos del campamento.", "step"],
      [1, "Ragkma. Yo cuido la puerta, ¿ves? Garrote, llaves y buen humor.", "hop"],
      [0, "¿Y el mal humor?", "shake", "?"],
      [
        1,
        "Se lo dejo a los borrachos. Si algún día hace falta un puño, ya sabes dónde estoy.",
        "bob",
      ],
      [0, "Gracias, Ragkma.", "step"],
      [1, "¡A vos! Cuídense ahí fuera.", "hop", "♪"],
    ],
    ["¡Que no les falten ganas ni comida!", "Vuelvan sanos y con hambre."],
  );
  NPCV.victida = mk(
    "La noche es mía. Pasa, si te atreves.",
    "Ah, % otra vez. Siempre es bueno ver una cara viva.",
    0,
    [
      [0, "Soy %. Venimos del campamento.", "step"],
      [1, "Victida. Solo atiendo de noche... y solo a quien me cae bien.", "lean"],
      [0, "¿Eres vampira?", "shake", "?"],
      [
        1,
        "Es una forma de decirlo. No muerdo a quien no me lo pide. Prueba el vino, es de la casa.",
        "bob",
        "♪",
      ],
      [0, "Gracias, quizá luego.", "step"],
      [1, "Aquí estaré.", "spin"],
    ],
    ["Que la noche les sea corta.", "Vuelvan a oscurecer, pequeñas luces."],
  );
  window.BGIRL = {
    analstacia: [
      "Si hablas bajito, te cuento algo útil.",
      "Cada capítulo de esta casa tiene a alguien que no quiere ser mencionado.",
      "El té es para los nervios. El vino, para la lengua.",
      "Un buen oído vale más que una espada.",
    ],
    conchita: [
      "Cuidado con mis garras. Son hermosas y cortan.",
      "¿Una partida de dados? Pierdo siempre. A propósito.",
      "El rojo me queda bien, ¿verdad?",
      "Si alguien te molesta, avísame.",
    ],
    ragkma: [
      "Este garrote tiene nombre, pero es secreto.",
      "Mi madre decía: pega primero, pregunta después. Yo pregunto antes.",
      "Si tienes hambre, hay estofado en la cocina.",
      "Aquí dentro todos son bienvenidos. Mientras paguen.",
    ],
    victida: [
      "El vino de aquí es dulce y viejo. Como yo.",
      "La luna es mejor compañía que muchos hombres.",
      "Las cicatrices son historias que no necesito contar.",
      "Tienes buen color. Cuídalo.",
    ],
  };
})();
/** Burdel: chicas (solo conversación). */
function burdelGirlUI(role) {
  const T = {
    analstacia: "ANALSTACIA",
    conchita: "CONCHITA",
    ragkma: "RAGKMA",
    victida: "VICTIDA",
  }[role];
  npcPanel(T, (body, render, say) => {
    const L = BGIRL[role];
    body.append(
      E("div", "color:#cfe9c8", "Trabajadora del burdel. Reclutable a futuro."),
      B("Charlar", () => say(L[ri(0, L.length - 1)], "ok")),
    );
  });
}

/* ===== Huevo (Samot Nitsuga Zehcnas): vendedor ambulante con objetos únicos ===== */
const HVPOOL = [
  { id: "cigarro", n: "Cigarro del pacto", a: 2, d: 1, p: 170, t: "acc" },
  { id: "anillo", n: "Anillo calavera", a: 3, p: 150, t: "acc" },
  { id: "farol", n: "Farol encantado", m: 1, d: 1, p: 120, t: "acc" },
  { id: "bandana", n: "Bandana roja", a: 1, m: 2, p: 130, t: "acc" },
  { id: "orbe", n: "Orbe de espíritus", d: 3, p: 160, t: "acc" },
  { id: "pociones", n: "Pociones de colección (x3)", p: 45, t: "pot" },
  { id: "papiro", n: "Papiro prohibido", p: 320, t: "forb" },
];
let HVS = {},
  HVSTOCK = null,
  HVREC = 0;
NPCV.huevo = {
  bg: "mapa",
  open: "Mira, mira. Todo lo que cargo es único: lo que se vende, no vuelve.",
  buy: ["Trato hecho. No hay devoluciones."],
  sell: ["Mm."],
  fail: ["Sin monedas no hay magia, cariño."],
  ok: ["Sí, sí.", "Ajá."],
  bye: ["Si me ves por ahí, no digas que me conoces.", "Nos vemos en el próximo camino."],
  hi: (l) => [[0, "Otra vez tú, " + l.name + ". Mi mochila pesa menos cuando vendo.", "lean"]],
  intro: (l) => [
    [0, "Soy " + l.name + ". ¿Quién eres?", "step"],
    [
      1,
      "Samot Nitsuga Zehcnas. Para los amigos, Huevo. Para los clientes... también Huevo.",
      "hop",
      "♪",
    ],
    [0, "¿Qué vendes?", "lean", "?"],
    [
      1,
      "Cosas únicas. Anillos, faroles, pociones raras. Y, si pagas bien, algún papiro que no debería estar en mi mochila.",
      "bob",
    ],
    [0, "¿De dónde sacas todo eso?", "shake"],
    [1, "Del camino. Nunca preguntes dos veces.", "lean", "…"],
  ],
};
for (const k of ["margarett", "huevo"]) {
  const f = NPCV[k].intro;
  NPCV[k].intro = (l) => f(l).map((a) => [a[0] ? 0 : 1].concat(a.slice(1)));
}
function huevoStock() {
  if (!HVSTOCK) {
    const l = HVPOOL.filter((x) => !HVS[x.id]).sort(() => Math.random() - 0.5);
    HVSTOCK = l.slice(0, 3);
  }
  return HVSTOCK;
}
/** Huevo, el vendedor. */
function huevoUI() {
  const stock = huevoStock();
  npcPanel("HUEVO · Samot Nitsuga Zehcnas", (body, render, say) => {
    const R = U.filter((u) => !u.team && !u.summ && !u.perm && u.alive !== false),
      u = R[Math.min(HVREC, R.length - 1)];
    body.append(
      E("div", "", "Comprador:"),
      unitSel(R, HVREC, (v) => {
        HVREC = v;
        render();
      }),
      E(
        "small",
        "color:#b8aa94",
        "Objetos únicos: cada uno se vende una sola vez en toda la partida. Oro: " + GOLD,
      ),
    );
    const left = stock.filter((x) => !HVS[x.id]);
    if (!left.length)
      body.append(E("div", "color:#b8aa94", "Hoy no me queda nada. Vuelvan otro día."));
    left.forEach((x) => {
      const own = x.t === "acc" && u.acc.some((z) => z.n === x.n),
        r = E("div", "display:flex;gap:8px;align-items:center;justify-content:space-between");
      const eff =
        x.t === "acc"
          ? " (" + alabel(x) + ")"
          : x.t === "forb"
            ? " (abre una promoción oscura en Mirta)"
            : "";
      r.append(
        E("span", "flex:1 1 auto", x.n + eff + " — " + x.p + " oro"),
        B(
          "Comprar",
          () => {
            if (GOLD < x.p) return say("No te alcanza el oro.", "fail");
            GOLD -= x.p;
            HVS[x.id] = 1;
            if (x.t === "acc") u.acc.push({ n: x.n, a: x.a, d: x.d, m: x.m });
            else if (x.t === "pot") u.pot += 3;
            else if (x.t === "forb") FORBID++;
            say(
              x.t === "forb"
                ? "Un papiro prohibido. Que Mirta no sepa de dónde salió."
                : u.name + " recibe " + x.n + ".",
              "buy",
            );
            try {
              goldSet();
            } catch (e) {}
            render();
          },
          own || GOLD < x.p,
        ),
      );
      body.append(r);
    });
  });
}
function huevoShow(L) {
  if (ROUND < 2 || Math.random() > 0.35) return;
  HVSTOCK = null;
  L.insertAdjacentHTML(
    "beforeend",
    ' <button id="hv" class="pri">🥚 Huevo, el vendedor, está en el camino</button>',
  );
  $("hv").onclick = () => {
    if (busy) return;
    const lead = U.find((u) => !u.team && u.alive && !u.summ) || U[0];
    const hv = mk("Huevo", "npc_huevo", 2, 10, 0, 0, 0, 1, [0, 0]);
    hv.npc = true;
    hv.role = "huevo";
    if (!IM.npc_huevo) IM.npc_huevo = npcSprite("huevo");
    npcScene(hv, lead, "huevo");
  };
}
const HVSRC = {
  letras: "assets/6ff37608f6e0fc25.webp",
  crash: "assets/0ff8d5324ec69f52.webp",
  enojado: "assets/384fef7b4b46baf1.webp",
  orbe: "assets/b441486d403c53fc.webp",
  silueta: "assets/e22aefeae7e9817d.webp",
  tornado: "assets/3da31562928a5f0e.webp",
  calavera: "assets/38790de617d2157a.webp",
  alma1: "assets/5fa543478683a13a.webp",
  alma2: "assets/96bfc53e91ac8898.webp",
  alma3: "assets/e04753c74feaf0bd.webp",
  alma4: "assets/fea63df3d0f054f9.webp",
  generica: "assets/10c49006948eb7c0.webp",
};
/* ===== Huevo neutral en el mapa + ¡ALMA EN PENA! ===== */
function spawnHuevo() {
  if (ROUND < 2 || ROUND % 5 === 0 || Math.random() > 0.3) return null;
  const p = freeCellE(6);
  if (!p) return null;
  if (!IM.npc_huevo) IM.npc_huevo = npcSprite("huevo");
  HVSTOCK = null;
  const m = mk("Huevo", "npc_huevo", 1, 18, 0, 0, 3, 1, p);
  m.neutral = true;
  m.talk = "huevo";
  m.noPris = true;
  m.race = "humano";
  m.role = "huevo";
  m.anim = "sk";
  U.push(m);
  return m;
}
function huevoTalk(h, t) {
  npcScene(t, h, "huevo");
  busy = false;
}
let HVIM = null;
function hvLoad() {
  if (HVIM) return Promise.resolve(HVIM);
  return Promise.all(
    Object.entries(HVSRC).map(
      ([k, v]) =>
        new Promise((r) => {
          const i = new Image();
          i.onload = () => r([k, i]);
          i.onerror = () => r([k, null]);
          i.src = v;
        }),
    ),
  ).then((a) => (HVIM = Object.fromEntries(a)));
}
function hvTint(img, col) {
  const c = document.createElement("canvas");
  c.width = img.width;
  c.height = img.height;
  const x = c.getContext("2d");
  x.drawImage(img, 0, 0);
  x.globalCompositeOperation = "source-in";
  x.fillStyle = col;
  x.fillRect(0, 0, c.width, c.height);
  return c;
}
function hvSeq(e) {
  return hvLoad().then(
    (I) =>
      new Promise((done) => {
        const cv = document.createElement("canvas");
        cv.style.cssText =
          "position:fixed;inset:0;width:100vw;height:100vh;z-index:99999;background:#000;cursor:pointer";
        cv.width = Math.min(innerWidth, 1920);
        cv.height = Math.round((cv.width * innerHeight) / innerWidth);
        document.body.append(cv);
        const g = cv.getContext("2d"),
          W = cv.width,
          H = cv.height,
          T0 = performance.now();
        g.imageSmoothingEnabled = false;
        const ES = IM[e.img] || IM["m_" + e.img],
          EB = ES ? hvTint(ES, "#000") : null,
          EG = ES ? hvTint(ES, "#19ff5c") : null;
        const E = (x) => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3),
          clamp = (v, a, b) => Math.max(a, Math.min(b, v));
        const cover = (im, sc, rot, al) => {
          if (!im) return;
          const s = Math.max(W / im.width, H / im.height) * (sc || 1);
          g.save();
          g.globalAlpha = al == null ? 1 : al;
          g.translate(W / 2, H / 2);
          g.rotate(rot || 0);
          g.drawImage(im, (-im.width * s) / 2, (-im.height * s) / 2, im.width * s, im.height * s);
          g.restore();
        };
        const fit = (im, cx, cy, hh, al, rot) => {
          if (!im) return;
          const s = hh / im.height;
          g.save();
          g.globalAlpha = al == null ? 1 : al;
          g.translate(cx, cy);
          g.rotate(rot || 0);
          g.drawImage(im, (-im.width * s) / 2, -hh / 2, im.width * s, hh);
          g.restore();
        };
        const wide = (im, cx, cy, ww, al, rot) => {
          if (!im) return;
          const s = ww / im.width;
          g.save();
          g.globalAlpha = al == null ? 1 : al;
          g.translate(cx, cy);
          g.rotate(rot || 0);
          g.drawImage(im, -ww / 2, (-im.height * s) / 2, ww, im.height * s);
          g.restore();
        };
        const bgDark = () => {
          const gr = g.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W * 0.7);
          gr.addColorStop(0, "#123a1f");
          gr.addColorStop(1, "#030806");
          g.fillStyle = gr;
          g.fillRect(0, 0, W, H);
        };
        const dots = (() => {
          const c = document.createElement("canvas");
          c.width = c.height = 12;
          const x = c.getContext("2d");
          x.fillStyle = "#1fd04e";
          x.fillRect(0, 0, 12, 12);
          x.fillStyle = "#0c7a2a";
          x.fillRect(0, 0, 5, 5);
          return g.createPattern(c, "repeat");
        })();
        const PH = [0, 1000, 2400, 3800, 5400, 8000, 9600, 11400];
        let souls = [],
          dust = [],
          last = T0,
          fin = false,
          orbEmit = false;
        const finish = () => {
          if (fin) return;
          fin = true;
          cv.remove();
          done();
        };
        cv.onclick = finish;
        const soul = (x, y, a, sp, li, w0) => ({
          x,
          y,
          a,
          sp,
          t: 0,
          life: li,
          w: w0,
          im: I["alma" + (1 + Math.floor(Math.random() * 4))],
          r: Math.random() * 6,
        });
        function frame(now) {
          if (fin) return;
          const t = now - T0,
            dt = Math.min(0.05, (now - last) / 1000);
          last = now;
          g.setTransform(1, 0, 0, 1, 0, 0);
          g.fillStyle = "#000";
          g.fillRect(0, 0, W, H);
          let sx = 0,
            sy = 0;
          const sh = (a) => {
            sx += (Math.random() - 0.5) * a;
            sy += (Math.random() - 0.5) * a;
          };
          g.save();
          if (t < PH[1]) {
            const p = t / 1000;
            bgDark();
            if (p < 0.35) sh(14 * (1 - p / 0.35));
            g.translate(sx, sy);
            wide(
              I.letras,
              W / 2,
              H / 2,
              W * 0.82 * (1 + 0.5 * (1 - E(p * 2.2))),
              clamp(p * 4, 0, 1),
              (1 - E(p * 2)) * 0.12 - 0.04,
            );
          } else if (t < PH[2]) {
            const p = (t - PH[1]) / 1400;
            bgDark();
            g.translate(sx, sy);
            wide(I.letras, W / 2, H * 0.16, W * 0.34, 1 - clamp(p * 3, 0, 1), -0.04);
            const k = E(p * 2.4);
            fit(I.enojado, -W * 0.2 + (W * 0.36 + W * 0.2) * k, H * 0.52, H * (0.96 + 0.03 * p), 1);
          } else if (t < PH[3]) {
            const p = (t - PH[2]) / 1400;
            bgDark();
            if (p < 0.45) sh(26 * (1 - p / 0.45));
            g.translate(sx, sy);
            fit(I.orbe, W * 0.36, H * 0.52, H * 0.99, 1);
            wide(
              I.crash,
              W * 0.72,
              H * 0.2,
              W * (0.4 + 0.1 * E(p * 3)),
              clamp(p * 8, 0, 1),
              -0.1 + 0.04 * Math.sin(p * 14),
            );
            if (t - PH[2] < 260) {
              g.setTransform(1, 0, 0, 1, 0, 0);
              g.fillStyle = "rgba(255,255,255," + (1 - (t - PH[2]) / 260) + ")";
              g.fillRect(0, 0, W, H);
            }
          } else if (t < PH[4]) {
            const p = (t - PH[3]) / 1600;
            g.translate(0, 0);
            cover(I.silueta, 1);
            if (p < 0.25) {
              g.globalAlpha = 1 - p * 4;
              fit(I.orbe, W * 0.36, H * 0.52, H * 0.99, 1);
              g.globalAlpha = 1;
            }
            if (!orbEmit) {
              orbEmit = true;
              for (let i = 0; i < 34; i++) {
                const a = Math.random() * Math.PI * 2;
                souls.push(
                  soul(
                    W * 0.56,
                    H * 0.44,
                    a,
                    500 + Math.random() * 700,
                    1.1 + Math.random() * 0.8,
                    130 + Math.random() * 130,
                  ),
                );
              }
            }
          } else if (t < PH[5]) {
            const p = (t - PH[4]) / 2600;
            cover(I.tornado, 1 + 0.12 * p, Math.sin(p * 5) * 0.02, 1);
            if (Math.sin(t * 0.031) * Math.sin(t * 0.0173) > 0.8) {
              g.fillStyle = "rgba(220,255,230,.22)";
              g.fillRect(0, 0, W, H);
            }
            const ex = W / 2,
              ey = H * (0.66 - 0.1 * p);
            if (EB) {
              g.save();
              g.translate(ex, ey);
              g.rotate(Math.sin(p * 9) * 0.15);
              const hh = H * 0.3,
                s = hh / EB.height;
              g.drawImage(EB, (-EB.width * s) / 2, -hh / 2, EB.width * s, hh);
              g.restore();
            } else cover(I.generica, 1);
            for (let i = 0; i < 10; i++) {
              const a = t * 0.0016 * (1 + (i % 3) * 0.3) + i * 0.63,
                x = W / 2 + Math.cos(a) * W * 0.3,
                y = H * 0.52 + Math.sin(a) * H * 0.16 - i * H * 0.012,
                im = I["alma" + (1 + (i % 4))];
              if (!im) continue;
              const sz = (150 + 12 * (i % 3)) / Math.max(im.width, im.height);
              g.save();
              g.globalAlpha = 0.85;
              g.translate(x, y);
              g.rotate(Math.sin(a) * 0.5);
              g.drawImage(
                im,
                (-im.width * sz) / 2,
                (-im.height * sz) / 2,
                im.width * sz,
                im.height * sz,
              );
              g.restore();
            }
          } else if (t < PH[6]) {
            const p = (t - PH[5]) / 1600;
            g.fillStyle = "#02050a";
            g.fillRect(0, 0, W, H);
            sh(34 * (1 - p));
            g.translate(sx, sy);
            cover(I.calavera, 0.15 + 0.9 * E(p * 1.6), 0, 1);
            if (t - PH[5] < 320) {
              g.setTransform(1, 0, 0, 1, 0, 0);
              g.fillStyle = "rgba(220,255,225," + (1 - (t - PH[5]) / 320) + ")";
              g.fillRect(0, 0, W, H);
            }
          } else {
            const p = (t - PH[6]) / 1800;
            g.fillStyle = dots;
            g.fillRect(0, 0, W, H);
            g.fillStyle = "rgba(0,40,0,.18)";
            g.fillRect(0, 0, W, H);
            const hh = H * 0.72,
              cx = W / 2,
              cy = H * 0.54;
            if (EB) {
              const s = hh / EB.height,
                w = EB.width * s,
                y0 = cy - hh / 2,
                dis = clamp((p - 0.28) / 0.62, 0, 1),
                cut = y0 + hh * dis;
              g.save();
              g.beginPath();
              g.rect(cx - w / 2 - 5, cut, w + 10, hh + 10);
              g.clip();
              if (EG) {
                g.drawImage(EG, cx - w / 2 - 6, y0, w + 12, hh + 12);
              }
              g.drawImage(EB, cx - w / 2, y0, w, hh);
              g.restore();
              if (dis > 0 && dis < 1)
                for (let k = 0; k < 6; k++)
                  dust.push({
                    x: cx + (Math.random() - 0.5) * w * 0.8,
                    y: cut,
                    vx: (Math.random() - 0.5) * 160,
                    vy: -60 - Math.random() * 220,
                    l: 0,
                    life: 0.8 + Math.random() * 0.6,
                    s: 3 + Math.random() * 7,
                  });
            } else cover(I.generica, 1);
            if (p > 0.88) {
              g.fillStyle = "rgba(0,0,0," + clamp((p - 0.88) / 0.12, 0, 1) + ")";
              g.fillRect(0, 0, W, H);
            }
            if (p >= 1) {
              finish();
              return;
            }
          }
          g.restore();
          g.setTransform(1, 0, 0, 1, 0, 0);
          for (const s of souls) {
            s.t += dt;
            if (s.t > s.life || !s.im) continue;
            s.x += Math.cos(s.a) * s.sp * dt;
            s.y += Math.sin(s.a) * s.sp * dt;
            s.sp *= 0.985;
            const al = 1 - s.t / s.life,
              sz = (s.w * 1.2) / Math.max(s.im.width, s.im.height);
            g.save();
            g.globalAlpha = al;
            g.translate(s.x, s.y);
            g.rotate(s.a + Math.PI / 2);
            g.drawImage(
              s.im,
              (-s.im.width * sz) / 2,
              (-s.im.height * sz) / 2,
              s.im.width * sz,
              s.im.height * sz,
            );
            g.restore();
          }
          souls = souls.filter((s) => s.t < s.life);
          for (const d of dust) {
            d.l += dt;
            d.x += d.vx * dt;
            d.y += d.vy * dt;
            g.fillStyle =
              "rgba(" +
              ((60 + Math.random() * 60) | 0) +
              ",255," +
              (100 | 0) +
              "," +
              Math.max(0, 1 - d.l / d.life) +
              ")";
            g.fillRect(d.x, d.y, d.s, d.s);
          }
          dust = dust.filter((d) => d.l < d.life);
          requestAnimationFrame(frame);
        }
        requestAnimationFrame(frame);
      }),
  );
}
async function almaEnPena(e, hv) {
  busy = true;
  const P = ctr(e.c, e.r),
    Q = ctr(hv.c, hv.r);
  float(Q.x, Q.y - 130, "¡ALMA EN PENA!", "#7dff9d");
  await sleep(220);
  try {
    await hvSeq(e);
  } catch (err) {
    console.error(err);
  }
  for (let i = 0; i < 40; i++)
    burst(P.x, P.y - 60, ["#3dff7a", "#0b5a22", "#b8ffcc"][i % 3], 1, 300);
  e.hp = 0;
  e.alive = false;
  e.alpha = 0;
  for (let i = 0; i < 30; i++)
    burst(Q.x, Q.y - 60, ["#3dff7a", "#2a7a3a", "#d8ffe0"][i % 3], 1, 160);
  await tween(500, (p) => {
    hv.alpha = 1 - p;
  });
  hv.alpha = 0;
  hv.alive = false;
  $("log").textContent =
    "¡Alma en Pena! Huevo aniquiló a " + e.name + " y huyó en una nube de humo verde.";
  await sleep(700);
}
/* ===== v85: edificios con residentes ===== */
/** Edificios de la aldea (burdel, herrería, mercado, gremio, biblioteca). */
const BLDG = {
  bld_burdel: {
    n: "Burdel",
    base: "taberna",
    w: 732,
    tint: "rgba(255,60,140,.36)",
    res: ["burdel", "margarett", "analstacia", "conchita", "ragkma", "victida"],
  },
  bld_herreria: {
    n: "Herrería",
    base: "casa",
    w: 661,
    tint: "rgba(90,100,125,.5)",
    res: ["herrero"],
  },
  bld_mercado: {
    n: "Mercado",
    base: "casa",
    w: 661,
    tint: "rgba(255,205,40,.32)",
    res: ["mercader"],
  },
  bld_gremio: {
    n: "Gremio",
    base: "taberna",
    w: 732,
    tint: "rgba(70,100,255,.3)",
    res: ["gestor", "papiros"],
  },
};
const RESDESC = {
  burdel: "Abigail y Siri · hospitalidad",
  margarett: "«La Vaciadora» · seguridad",
  analstacia: "Escucha todo",
  conchita: "Garras rápidas",
  ragkma: "Cocina y garrote",
  victida: "Vino y luna",
  gestor: "Intendenta · gestión",
  papiros: "Escriba · papiros",
};
/**
 * Sprites de las estructuras del campamento (carretas, tiendas y cabaña, arte pixel art).
 * Clave = rol del edificio en el mapa. Para cambiar el arte de un lugar, reemplazá el archivo aquí.
 */
const CAMPSPR = {
  bld_herreria: "assets/c399f6fd58955bf2.webp",
  bld_mercado: "assets/0468b98f3a805a79.webp",
  bld_burdel: "assets/978140c337ba22e8.webp",
  bld_gremio: "assets/15ae1fc9e7936cc5.webp",
  bld_biblioteca: "assets/30f31a964c0ff294.webp",
  torre: "assets/45bfc2d46b337f93.webp",
  casa: "assets/fd3507fba6fd6c36.webp",
  taberna: "assets/6c751d8fb678d082.webp",
};
/** Sprite de un edificio según su rol (ya no se tiñe: cada lugar tiene su propio dibujo). */
function bldSprite(role) {
  const img = new Image();
  img.src = CAMPSPR[role] || BLD.casa;
  return img;
}
function chatL(role) {
  const L = role === "margarett" ? MARGL : window.BGIRL && BGIRL[role];
  return L ? [[0, L[ri(0, L.length - 1)], "bob"]] : [];
}
/** Abre un edificio: elegir con quién hablar. */
function bldOpen(b, lead) {
  const d = BLDG[b.role],
    rs = d.res.map((r) => U.find((q) => q.npc && q.role === r)).filter(Boolean);
  if (rs.length === 1) {
    safeTalk2(rs[0], lead);
    return;
  }
  busy = true;
  const old = $("npcp");
  if (old) old.remove();
  const t0 = performance.now();
  const ov = E(
    "div",
    'position:fixed;inset:0;z-index:99996;display:flex;align-items:center;justify-content:center;padding:14px;background:rgba(5,7,15,.72);font-family:"Courier New",ui-monospace,monospace;color:#f8edcf;text-shadow:2px 2px 0 #000',
  );
  ov.id = "npcp";
  ov.style.pointerEvents = "none";
  setTimeout(() => {
    ov.style.pointerEvents = "";
  }, 500);
  const pn = E(
    "div",
    "box-sizing:border-box;width:min(780px,96vw);max-height:94vh;overflow:auto;padding:12px 14px;border:2px solid #f0d58c;border-radius:8px;background:linear-gradient(180deg,#2a2236,#16111f);display:grid;gap:10px",
  );
  pn.append(
    E(
      "div",
      'font:900 20px "Courier New",monospace;letter-spacing:2px;color:#f4d27c;text-align:center',
      d.n.toUpperCase(),
    ),
    E("div", "text-align:center;color:#cfe9c8;font-style:italic", "¿Con quién quieres hablar?"),
  );
  const g = E(
    "div",
    "display:grid;grid-template-columns:repeat(auto-fit,minmax(118px,1fr));gap:8px",
  );
  rs.forEach((r) => {
    const card = E(
      "div",
      "cursor:pointer;border:2px solid #5a4a3d;border-radius:8px;padding:6px 6px;display:grid;gap:3px;justify-items:center;background:rgba(0,0,0,.25);text-align:center;align-content:start",
    );
    const im = IM["npc_" + r.role],
      cv = document.createElement("canvas");
    cv.height = 110;
    cv.width = 80;
    cv.style.cssText = "height:clamp(64px,17vh,120px);width:auto";
    try {
      if (im && im.width) {
        const f = Math.min(80 / im.width, 110 / im.height);
        const w = im.width * f,
          h = im.height * f;
        cv.getContext("2d").drawImage(im, (80 - w) / 2, 110 - h, w, h);
      }
    } catch (e) {}
    card.append(
      cv,
      E("b", "color:" + (r.tagc || "#ffe9a8"), r.name),
      E("small", "color:#b8aa94", RESDESC[r.role] || ""),
      E("small", "color:#f0d58c", NPCSEEN[r.role] ? "" : "✦ nueva"),
    );
    card.onclick = () => {
      if (performance.now() - t0 < 450) return;
      ov.remove();
      busy = false;
      safeTalk2(r, lead);
    };
    g.append(card);
  });
  pn.append(
    g,
    B("Salir", () => {
      ov.remove();
      busy = false;
    }),
  );
  ov.append(pn);
  document.body.append(ov);
}
/* ===== v88: Ximena, la bibliotecaria ===== */
BLDG.bld_biblioteca = {
  n: "Biblioteca",
  base: "casa",
  w: 661,
  tint: "rgba(40,190,170,.34)",
  res: ["biblio"],
};
RESDESC.biblio = "Bibliotecaria · consultas";
NPCV.biblio = {
  bg: "gremio",
  open: "¿Qué quieres consultar? Todo está anotado.",
  buy: ["Hecho."],
  sell: ["Mm."],
  fail: ["No."],
  ok: ["Claro.", "Anotado."],
  bye: ["Vuelve cuando quieras. Los libros no se van.", "Cuídense ahí fuera."],
  hi: (l) => [[0, "Bienvenida, " + l.name + ". ¿Qué quieres consultar hoy?", "lean"]],
  intro: (l) => [
    [
      0,
      "Shh... ah, perdón. Soy Ximena, la bibliotecaria. Llevo el registro de todo lo que pasa en este campamento.",
      "lean",
      "♪",
    ],
    [1, "Soy " + l.name + ". ¿Todo? ¿De verdad?", "step"],
    [
      0,
      "Quién llegó, quién se lleva bien con quién, qué come cada una, qué bestias cuidan. Si quieres saber algo de tu grupo o de la aldea, lo consultas aquí.",
      "bob",
    ],
    [1, "Eso me ahorra mucho tiempo.", "lean"],
    [0, "Para eso estoy. Pregunta con calma; los libros no muerden.", "hop", "♥"],
  ],
};
/** Biblioteca de Ximena (abre grupoUI). */
function biblioUI() {
  npcPanel("XIMENA · BIBLIOTECA", (body, render, say) => {
    body.append(E("div", "color:#cfe9c8", "Elige qué libro quieres abrir:"));
    const g = E(
      "div",
      "display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:10px",
    );
    [
      ["grupo", "📖 Tu grupo", "Clase, carácter y oficio de cada una"],
      ["aldea", "🏘 Aldea (PNJ)", "Fichas de las personas del campamento"],
      ["bestias", "🐾 Bestias", "Tus bestias y sus estados"],
      ["comer", "🍲 Comer", "Comidas del campamento"],
      ["prod", "⚒ Producir", "Oficios y producción"],
      ["guardia", "🛡 Guardia", "Quién vigila el campamento"],
      ["lider", "👑 Líder", "Respeto y liderazgo"],
    ].forEach(([k, n, d]) => {
      const bt = B(n, () => {
        const sc = NSC;
        sc.close(() => {
          NSC = null;
          busy = false;
          grupoUI(k);
        });
      });
      bt.style.cssText += ";width:100%;padding:10px 12px;text-align:left";
      const c = E("div", "display:grid;gap:4px");
      c.append(bt, E("small", "color:#b8aa94;padding:0 4px", d));
      g.append(c);
    });
    body.append(g);
  });
}
/** Escena de un NPC (VN). */
function npcScene(npc, lead, key) {
  const role = key || npc.role,
    V = NPCV[role],
    first = !NPCSEEN[role];
  NPCSEEN[role] = 1;
  busy = true;
  vnPlay(
    TXTP[role] && TXTP[role].bg && CAMP_IMG[TXTP[role].bg] ? TXTP[role].bg : V.bg,
    npc,
    lead,
    packLines(role, first, lead, false) || (first ? V.intro(lead) : V.hi(lead).concat(chatL(role))),
    (sc) => {
      NSC = sc;
      sc.npc = npc; // v101: el diálogo libre necesita saber quién habla con quién
      sc.lead = lead;
      sc.react = (k) => {
        const a = V[k] || V.ok;
        sc.say(a[ri(0, a.length - 1)], "bob");
      };
      sc.bye = () => {
        if (sc.leaving) return;
        sc.leaving = 1;
        const f = V.bye;
        sc.say(f[ri(0, f.length - 1)], "");
        setTimeout(
          () =>
            sc.close(() => {
              NSC = null;
              busy = false;
            }),
          1700,
        );
      };
      const only = role === "margarett" || (window.BGIRL && BGIRL[role]);
      if (!only) sc.say(V.open, "");
      if (only) setTimeout(() => sc.bye(), 300);
      else if (role === "torre") torreUI(npc, lead);
      else if (role === "taberna") tabernaUI();
      else if (role === "casa") curanderaUI();
      else if (role === "mercader") mercaderUI();
      else if (role === "herrero") herreroUI();
      else if (role === "curandera") curanderaUI();
      else if (role === "escuadra") escuadraUI();
      else if (role === "papiros") papirosUI();
      else if (role === "huevo") huevoUI();
      else if (role === "biblio") biblioUI();
      else {
        gA = 0;
        gB = 1;
        gestorUI();
      }
    },
    { title: npc.name, keep: true },
  );
}

/* ---- campamento: fondo de aldea/bosque (placeholder armado con recursos libres), fogata, edificios y ambiente ---- */
/**
 * Posiciones (columna, fila) de cada lugar del campamento.
 * La pantalla es isométrica: (col - fila) mueve a izquierda/derecha y (col + fila) acerca a la cámara.
 * Las estructuras están repartidas en anillo alrededor de la fogata (5,5), con espacio entre sí.
 * Las personas de cada lugar viven dentro (ocultas) y su posición no se usa.
 */
const CAMPFIX = {
    // Fondo (lejos de la cámara)
    bld_gremio: [1, 3],
    torre: [3, 0],
    // Medio
    casa: [0, 6],
    bld_herreria: [6, 0],
    // Cerca
    bld_biblioteca: [2, 9],
    bld_mercado: [8, 2],
    // Frente
    bld_burdel: [5, 8],
    taberna: [8, 5],
    // Personas (ocultas dentro de sus lugares)
    mercader: [3, 6],
    herrero: [7, 4],
    curandera: [5, 2],
    aldeano1: [6, 5],
    papiros: [2, 5],
    escuadra: [4, 3],
    gestor: [2, 8],
    burdel: [7, 8],
    margarett: [8, 8],
    analstacia: [9, 5],
    conchita: [9, 8],
    ragkma: [8, 2],
    victida: [8, 6],
    biblio: [9, 4],
  },
  // Dónde aparecen los héroes al entrar (cerca de la fogata, en espacio libre).
  CAMPHERO = [
    [5, 6],
    [6, 6],
    [6, 5],
  ];
/** Cambia el fondo del tablero al campamento. */
function campBg() {
  if (!IM.bgMine) IM.bgMine = IM.bg;
  if (!IM.bgCamp) {
    const i = new Image();
    i.src = CAMPBG;
    IM.bgCamp = i;
  }
  IM.bg = IM.bgCamp;
  const P = ctr(5, 5);
  fx.push(
    // v103: la fogata ahora es un edificio quieto (juego-25); el efecto animado "campfire" queda guardado.
    {
      t: "amb",
      l: 1e9,
      a: 0,
      ff: Array.from({ length: 30 }, () => ({
        x: rnd(180, 1120),
        y: rnd(120, 640),
        p: rnd(0, 6.3),
        s: rnd(0.4, 1),
      })),
      lf: Array.from({ length: 12 }, () => ({
        x: rnd(150, 1100),
        y: rnd(-100, 700),
        p: rnd(0, 6.3),
        s: rnd(0.5, 1),
      })),
    },
  );
}
function locSprite(key) {
  const i = new Image();
  i.src = CAMPSPR[key] || BLD[key];
  return i;
}

function campImgInit() {
  if (campImgInit.done) return;
  campImgInit.done = 1;
  Object.assign(CAMP_IMG, CAMPIMGS);
}
const rmU = (u) => {
  for (const L of [U, SAVED && SAVED.U]) {
    if (!L) continue;
    const i = L.indexOf(u);
    if (i >= 0) L.splice(i, 1);
  }
};
/** Torre vigía · Vínculos. */
function torreUI(npc, lead) {
  npcPanel("TORRE VIGÍA · VÍNCULOS", (body, render, say) => {
    const ro = campRoster();
    if (cA >= ro.length) cA = 0;
    if (cB >= ro.length) cB = Math.min(1, ro.length - 1);
    const a = ro[cA],
      b = ro[cB],
      same = a === b;
    body.append(
      E("div", "color:#cfe9c8", "Acciones de campamento: " + Math.max(0, CAMPA)),
      unitSel(ro, cA, (v) => {
        cA = v;
        render();
      }),
      unitSel(ro, cB, (v) => {
        cB = v;
        render();
      }),
    );
    const pts = same ? 0 : bl(a, b),
      L = blv(pts);
    body.append(
      E(
        "small",
        "color:#f0d58c",
        same
          ? gtxt("Elige a dos aliadas distintas.")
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
    const go = (bg, lines, t) => {
      const sc = NSC;
      sc.close(() => {
        NSC = null;
        vnPlay(
          bg,
          a,
          b,
          lines,
          () => {
            busy = false;
            npcScene(npc, lead, "torre");
          },
          { title: t },
        );
      });
    };
    body.append(
      B(
        "Conversar (+1, gratis una vez por pareja)",
        () => {
          const L0 = blv(bl(a, b));
          bondUp(a, b, 1, "charla");
          CTALK.add(bk(a, b));
          go("gremio", vnCharla(a, b, L0), "Torre vigía · Conversación");
        },
        same || CTALK.has(bk(a, b)),
      ),
    );
    body.append(
      B(
        "Reforzar amistad (+2 · 1 acción)",
        () => {
          CAMPA = Math.max(0, CAMPA - 1);
          const L0 = blv(bl(a, b));
          bondUp(a, b, 2, "amistad");
          go("gremio", vnAmistad(a, b, L0), "Reforzar amistad");
        },
        same || CAMPA < 1,
      ),
    );
  });
}
/** Taberna. */
function tabernaUI() {
  npcPanel("CÁRCEL · PRISIONER" + gPr("AS", "OS"), (body, render, say) => {
    campUI = () => render();
    const el = (t, c, x) => {
      const e = E(
        t === "b" ? "b" : t,
        t === "b"
          ? "color:#f0d58c"
          : t === "small"
            ? "color:#cfe9c8"
            : t === "div" && c === "row"
              ? "display:flex;gap:8px;flex-wrap:wrap"
              : "",
        x,
      );
      return e;
    };
    const sm = campMsg;
    campMsg = "";
    if (sm) say(sm);
    prisUI(body, el, (t, f, d) =>
      B(
        t,
        () => {
          f();
          if (campMsg) {
            const m = campMsg;
            campMsg = "";
            render();
            say(m);
          }
        },
        d,
      ),
    );
  });
}
function campCuraExtra(body, render, say) {
  const ro = campRoster();
  if (ro.length < 2) return;
  body.append(E("b", "color:#f0d58c", gtxt("Cuidados entre aliadas · 1 acción (" + Math.max(0, CAMPA) + ")")));
  if (cA >= ro.length) cA = 0;
  if (cB >= ro.length) cB = Math.min(1, ro.length - 1);
  const a = ro[cA],
    b = ro[cB],
    same = a === b;
  body.append(
    unitSel(ro, cA, (v) => {
      cA = v;
      render();
    }),
    unitSel(ro, cB, (v) => {
      cB = v;
      render();
    }),
  );
  const n = (a.healer ? 14 : 10) + 2 * (same ? 0 : bnd(a, b));
  body.append(
    B(
      same
        ? gtxt("Elige a dos aliadas distintas")
        : a.name + " cura a " + b.name + " (+" + n + " PV · 1 acción)",
      () => {
        const bf = b.hp;
        b.hp = Math.min(b.mhp, b.hp + n);
        const L0 = blv(bl(a, b));
        CAMPA = Math.max(0, CAMPA - 1);
        addB(a, b, 1);
        say(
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
            ".",
          "buy",
        );
        render();
      },
      same || CAMPA < 1 || !b.alive || b.hp >= b.mhp,
    ),
  );
}
NPCV.casa = Object.assign({}, NPCV.curandera);

/* ---- Abigail y Siri: el burdel (anuncio del DLC; sin contenido adulto en el juego base) ---- */
const BURSEEN = { n: 0 };
/** Escena del burdel. */
function burdelScene(npc, lead) {
  busy = true;
  for (const k of ["abigail", "siri"])
    if (!IM["npc_" + k]) IM["npc_" + k] = npcSprite(k) || IM.npc_burdel;
  const A = mk("Abigail", "npc_abigail", 2, 10, 0, 0, 0, 1, [0, 0]),
    Sr = mk("Siri", "npc_siri", 2, 10, 0, 0, 0, 1, [0, 0]);
  const LD = lead;
  for (const k of ["espalda", "alerta", "beso", "cora"]) IMO["pose_" + k] = POSEIMG[k];
  const poses = {
    espalda: { who: 0, u: { img: "pose_espalda", name: "Abigail" } },
    alerta: { who: 1, u: { img: "pose_alerta", name: "Siri" } },
    beso: { pair: true, u: { img: "pose_beso", name: "Abigail y Siri" } },
    cora: { pair: true, u: { img: "pose_cora", name: "Abigail y Siri" } },
  };
  A.npc = Sr.npc = true;
  const n = lead.name,
    n0 = BURSEEN.n++;
  const L =
    n0 === 0
      ? [
          [0, "¡Mira, Siri! Una cara nueva por el campamento.", "hop", "♪"],
          [
            1,
            "Y viene con cara de que le hace falta una buena noche. ¿O me equivoco, preciosa?",
            "lean",
          ],
          [0, "Somos Abigail...", "bob", null, null, "cora"],
          [
            1,
            '...y Siri. Trabajamos en el burdel, al otro lado del camino. Digamos que somos "la hospitalidad" de este lugar.',
            "bob",
            null,
            null,
            "cora",
          ],
          [
            0,
            "Y sí, ya sabemos lo que estás pensando. Pero aquí no te vamos a enseñar nada.",
            "shake",
            "…",
            null,
            "espalda",
          ],
          [
            1,
            "Todavía. Lo nuestro es contenido para adultos y va aparte, en un DLC que se anunciará más adelante.",
            "lean",
          ],
          [
            0,
            "El juego base se queda tal cual: sin nada de eso. Nosotras somos el aviso en la puerta.",
            "step",
          ],
        ]
      : [
          [1, "¿Otra vez por aquí, " + n + "? Qué insistente.", "lean", "♪", null, "alerta"],
          [
            0,
            "Ya te lo dijimos: el burdel abre en el DLC. Nada de eso viene en el juego base.",
            "bob",
          ],
          [1, "Pero si quieres charlar, nosotras siempre tenemos tiempo.", "hop"],
        ];
  L.push({
    q: "¿Qué le dices a Abigail y Siri?",
    ch: ["«¿Qué hay en ese DLC?»", "«Solo pasaba a saludar.»"],
    cb: (k) =>
      k === 0
        ? [
            [
              0,
              "Historias nuevas, más escenas entre las personajes y un lado más adulto de la aldea. Todo aparte y solo para quien lo quiera.",
              "lean",
            ],
            [
              1,
              "Y no te preocupes: el juego base no cambia. Lo que tienes ahora es lo que hay.",
              "bob",
            ],
            [0, "Cuando llegue, nos verás aquí mismo, ¿verdad, Siri?", "step"],
            [1, "Con la puerta abierta. Y la copa servida.", "hop", "♥", null, "beso"],
          ]
        : [
            [0, "Qué amable. Vuelve cuando quieras.", "lean"],
            [1, "Y cuídate ahí fuera, " + n + ".", "bob"],
          ],
  });
  const PL = packLines("burdel", n0 === 0, lead, true);
  vnPlay(
    TXTP.burdel && TXTP.burdel.bg && CAMP_IMG[TXTP.burdel.bg] ? TXTP.burdel.bg : "taberna2",
    Sr,
    LD,
    PL || L,
    () => {
      busy = false;
    },
    { title: "Abigail y Siri", first: A, poses },
  );
}

/** Fondo del campamento. */
const CAMPBG = "assets/e98b4a0acf869398.jpg";
const BLD = {
  torre: "assets/406e04173afe268d.webp",
  casa: "assets/1ea38b264c4ed490.webp",
  taberna: "assets/e31d48a6b3366554.webp",
};
/** Más fondos JPG (se fusionan en CAMP_IMG al entrar al campamento). */
const CAMPIMGS = {
  gremio: "assets/6e2ab20a3fc2d267.jpg",
  taberna2: "assets/aee0a4425ba3d639.jpg",
  botica: "assets/0695671c29d3ee71.jpg",
  forja: "assets/df06a2038b5828c8.jpg",
  pociones: "assets/a843e03e9c56393c.jpg",
};
/* ===== Paquetes de texto externos (se cargan desde un .txt, no viven en el juego) ===== */
