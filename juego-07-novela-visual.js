/* ============================================================================
 * juego-07-novela-visual.js  ·  Novela visual (VN)
 * ----------------------------------------------------------------------------
 * Escenas de diálogo con retratos (vnPlay y variantes).
 *
 * Forma parte del juego (juego.html). Los archivos juego-NN-*.js se cargan EN
 * ORDEN y comparten el mismo ámbito global: lo declarado en uno se puede usar
 * en los siguientes (y las funciones, en cualquiera una vez cargado todo).
 *
 * Declaraciones de este archivo:
 *   vnCharla, vnAmistad, vnExtra, vnCurar, vnVamp, vnPrejefe, VNCSS, VNFACE, VNYAW, VNCSS2, vnOv, vnSetOv, vnAuto, vnNative, vnPortrait, vnPlay
 * ============================================================================ */
/** Escena VN: charla. */
function vnCharla(a, b, L) {
  if (bl(a, b) <= 0 && prejPair(a, b) < 0) return vnPrej(a, b);
  if (L > 3) return vnExtra("charla", a, b, L);
  const x = pf(a),
    y = pf(b),
    A = a.name,
    B = b.name;
  const S = [
    [
      [0, B + ", ¿puedo sentarme contigo? Todavía no hablamos desde que nos juntaron.", "step"],
      [
        1,
        "Claro. " + y.t + " No soy de hablar mucho, pero hoy algo de compañía no cae mal.",
        "lean",
        "♪",
      ],
      [
        0,
        "Vi cómo peleaste ahí abajo. Fue impresionante. Yo, cuando no estoy peleando, me dedico a " +
          x.h +
          ".",
        "bob",
      ],
      [
        1,
        "¿" +
          x.h[0].toUpperCase() +
          x.h.slice(1) +
          "? No lo imaginaba. Yo, en cambio, a ratos me dedico a " +
          y.h +
          ".",
        "shake",
        "?",
      ],
      [0, "Me gustaría verlo alguna vez. En esta vida es raro tener algo que calme.", "lean"],
      [1, "Lo es. Yo sigo adelante porque sueño con " + y.d + ".", "droop", "…"],
      [
        0,
        "Es un buen motivo. El mío es " +
          x.d +
          ". Quizá algún día podamos decirlo en voz alta sin que suene ridículo.",
        "step",
      ],
      [1, "No suena ridículo. Suena a alguien que sabe lo que quiere.", "bob", "♪"],
      [0, "Gracias por escucharme, " + B + ". Mañana nos espera más camino; descansemos.", "lean"],
      [1, "Descansa, " + A + ". Y… me alegra que hayas venido.", "hop", "♥"],
    ],
    [
      [0, "¡" + B + "! Te guardé un lugar junto al fuego. Y no, no es por pena.", "hop", "♪"],
      [1, "Jajá, me ofendes y me invitas en la misma frase. " + y.t, "bob", "♪"],
      [
        0,
        "Es mi especialidad. ¿Viste cuando esquivaste esa estocada por un pelo? Casi me da algo.",
        "shake",
        "!",
      ],
      [
        1,
        "A mí también. Cuando todo pasa tan rápido, pienso en " + y.h + " para no perder la calma.",
        "lean",
      ],
      [0, "¿En serio? Yo pienso en " + x.h + ". Qué par de raras somos.", "bob", "♪"],
      [
        1,
        "Raras pero vivas. Eso ya es ganar. Y mientras sigamos en pie, algún día lograré " +
          y.d +
          ".",
        "step",
      ],
      [
        0,
        "Entonces tendré que seguir cubriéndote para que lo logres. Y tú a mí con lo mío: " +
          x.d +
          ".",
        "lean",
      ],
      [1, "Trato hecho. Tú me cuidas las espaldas y yo te cuido las tuyas.", "step", "!"],
      [0, "Y si alguna vez me pongo pesada, me avisas.", "bob"],
      [
        1,
        "Pesada eres siempre, pero me gusta. Anda, acércate al fuego, que hace frío.",
        "hop",
        "♪",
      ],
    ],
    [
      [0, "¿Puedo contarte algo? Es raro, pero contigo me sale decirlo.", "droop", "…"],
      [1, "Claro. Aquí no hay prisa. Dime.", "lean"],
      [0, "Me da miedo " + x.f + ". No se lo he dicho a nadie.", "droop", "…"],
      [
        1,
        "Gracias por confiármelo. Yo tengo el mío: " +
          y.f +
          ". Lo cargo igual que tú cargas el tuyo.",
        "lean",
      ],
      [0, "No sabía que pensaras eso. Siempre te veo tan firme.", "shake", "?"],
      [1, "Firme por fuera. Pero cuando estoy contigo me cuesta menos fingir.", "away", "…"],
      [0, "Entonces no finjas. Aquí, junto al fuego, no hace falta.", "step"],
      [
        1,
        "Entonces me quedo un rato más. Y si tengo suerte, algún día llegaré a " + y.d + ".",
        "bob",
        "♪",
      ],
      [0, "Y yo estaré ahí para verlo. Lo prometo.", "lean", "♥"],
      [1, "Lo sé. Gracias, " + A + ". De verdad.", "hop", "♥"],
    ],
    [
      [0, "Sabía que estarías aquí arriba mirando las estrellas.", "lean", "♥"],
      [1, "Y yo sabía que me seguirías. " + y.t + " Ya ni te molestas en disimular.", "bob", "♪"],
      [
        0,
        "No quiero disimular. Cuando termina un combate lo primero que busco es tu silueta.",
        "away",
        "♥",
      ],
      [1, "…Eso es lo más bonito que me han dicho en toda esta guerra.", "away", "♥"],
      [
        0,
        "Es verdad, aunque me dé vergüenza. Yo disfruto " +
          x.h +
          ", pero contigo me alcanza con estar sentadas así.",
        "lean",
      ],
      [
        1,
        "A mí también. Antes soñaba con " + y.d + "; ahora ese sueño tiene tu nombre.",
        "step",
        "♥",
      ],
      [0, "Si sigues así me vas a hacer llorar, y mañana hay que ser valientes.", "droop", "…"],
      [1, "Entonces llora hoy. Yo te sostengo la mano.", "lean", "♥"],
      [0, "Gracias. Quédate conmigo hasta que amanezca.", "hop", "♥"],
      [1, "Hasta que amanezca, y mucho después.", "spin", "♥"],
    ],
  ];
  return S[L];
}
/** Escena VN: amistad. */
function vnAmistad(a, b, L) {
  if (L > 3) return vnExtra("amistad", a, b, L);
  const x = pf(a),
    y = pf(b),
    A = a.name,
    B = b.name;
  const S = [
    [
      [
        0,
        "¿Practicamos un rato? Prefiero conocer cómo te mueves antes de tener que cubrirte en batalla.",
        "step",
        "!",
      ],
      [1, "Me parece bien. Pero no te contengas, ¿eh?", "bob"],
      [0, "Lo intentaré. Ahí voy…", "shake", "!"],
      [1, "¡Casi! Tienes buen pie, aunque bajas la guardia cuando giras.", "hop", "!"],
      [0, "Es verdad, lo noté tarde. Corrígeme cuando falle.", "lean"],
      [1, "Hecho. A cambio, enséñame ese truco con el que cortaste el paso hoy.", "step"],
      [
        0,
        "Con gusto. Lo bueno de entrenar juntas es que cada una aprende lo que a la otra le sobra.",
        "bob",
        "♪",
      ],
      [1, "Qué buena forma de decirlo. " + y.t, "bob", "♪"],
      [0, "Gracias por el rato, " + B + ". Ya siento que confío más en ti.", "lean"],
      [1, "Y yo en ti, " + A + ". Mañana repetimos.", "hop", "♪"],
    ],
    [
      [0, "Hoy cocino yo. Tú aprueba el menú y yo me hago cargo del desastre.", "step", "♪"],
      [1, "Eso suena a plan terrible. Acepto.", "bob", "♪"],
      [0, "¡Ey! Para que sepas, mi sopa es famosa en un lugar… que no recuerdo.", "shake", "!"],
      [1, "Jajaja. Pásame las hierbas, te ayudo. Esto huele raro.", "hop", "?"],
      [0, "¡Es el aroma de la victoria! O de que se quemó algo.", "spin", "!"],
      [1, "Se quemó algo. Pero está rico igual. Gracias por esto.", "bob", "♪"],
      [0, "Gracias a ti por reír conmigo. Hacía mucho que no me pasaba.", "lean", "♥"],
      [1, "A mí tampoco. Me gusta cómo eres cuando no hay espadas de por medio.", "away", "♥"],
      [0, "Ya, ya, que me da vergüenza. Come antes de que se enfríe.", "away", "…"],
      [1, "Sí, jefa. Mañana lavo yo los platos.", "hop", "♪"],
    ],
    [
      [
        0,
        "¿Salimos a caminar junto al río? Me hace falta aire, y quiero que seas tú quien me acompañe.",
        "lean",
        "♪",
      ],
      [1, "Claro, vamos. El campamento puede arreglárselas sin nosotras un rato.", "step"],
      [
        0,
        "Mira cómo brilla el agua. A veces me olvido de que el mundo también es esto.",
        "droop",
        "…",
      ],
      [1, "Yo también. Entre tanta sangre y tanta ceniza, olvidas lo que protegemos.", "lean"],
      [0, "Cuando estoy contigo lo recuerdo. No sé explicarlo.", "away", "♥"],
      [1, "No hace falta explicarlo. Lo siento igual.", "away", "♥"],
      [0, "Oye… prométeme que nos vamos a cuidar, pase lo que pase.", "step", "!"],
      [1, "Lo prometo. Y que ninguna se hace la heroína sola.", "shake", "!"],
      [0, "Jaja, trato hecho. Volvamos, que se enfría la noche.", "bob", "♪"],
      [1, "Vamos. Y no te sueltes.", "hop", "♥"],
    ],
    [
      [
        0,
        "Te traje a un lugar que encontré al amanecer. Cierra los ojos y camina conmigo.",
        "lean",
        "♥",
      ],
      [1, "Sabes que no me gustan las sorpresas… pero contigo sí. Ya, guíame.", "bob", "♪"],
      [0, "Listo. Abre los ojos.", "step", "!"],
      [1, "¡Es precioso! Todo el valle se ve desde aquí. ¿Cómo lo encontraste?", "hop", "!"],
      [0, "Porque quería enseñártelo. No importa cómo lo encontré.", "away", "♥"],
      [1, "Tonta… me haces sentir que todo valió la pena.", "away", "♥"],
      [0, "Quédate aquí un rato conmigo, sin hablar. Solo mirando.", "lean", "♥"],
      [1, "Lo hago encantada. Contigo el silencio no pesa.", "droop", "♥"],
      [0, "Un día, cuando esta guerra termine, te traeré otra vez.", "step", "♥"],
      [1, "Y yo vendré sin dudarlo. Siempre contigo.", "spin", "♥"],
    ],
  ];
  return S[L];
}

function vnExtra(k, a, b, L, bn) {
  const x = pf(a),
    y = pf(b),
    A = a.name,
    B = b.name,
    hn = bn ? bhint(bn) : "",
    i = L >= 5 ? 1 : 0;
  const S = {
    charla: [
      [
        [0, "Ya casi no necesito mirar para saber dónde estás en el campo.", "lean", "♪"],
        [1, "Yo tampoco. Es como si el ruido de la batalla tuviera tu paso adentro.", "bob"],
        [0, "¿Te acuerdas de cuando apenas nos hablábamos?", "shake", "?"],
        [1, "Me acuerdo. Qué tontas. Perdimos tiempo.", "droop", "…"],
        [0, "No lo perdimos. Nos sirvió para llegar hasta aquí.", "step"],
        [1, "Entonces brindo por eso, con agua turbia y todo.", "hop", "♪"],
        [0, "Por nosotras, " + B + ". Y por " + x.d + ", que sigue en pie.", "lean", "♥"],
        [1, "Y por " + y.d + ". Nadie nos lo quita.", "step", "♥"],
      ],
      [
        [
          0,
          "¿Sabes qué pienso? Que si todo esto es ceniza, nosotras somos lo que queda ardiendo.",
          "away",
          "♥",
        ],
        [1, "Qué bonito y qué trágico a la vez. Te sale natural.", "bob", "♪"],
        [0, "Es que contigo me sale natural todo.", "lean", "♥"],
        [
          1,
          "Escúchame, " +
            A +
            ". Pase lo que pase, este pacto es nuestro. No del reino, ni de nadie más.",
          "step",
          "!",
        ],
        [0, "Nuestro. Lo juro por el fuego y por las que ya no están.", "droop", "…"],
        [1, "Y yo lo juro por las que seguimos aquí.", "lean", "♥"],
        [0, "Entonces mañana no hay miedo.", "step", "!"],
        [1, "Mañana hay nosotras. Y eso alcanza.", "away", "♥"],
      ],
    ],
    amistad: [
      [
        [0, "¿Entrenamos sin hablar? Quiero comprobar si de verdad nos leemos.", "step", "!"],
        [1, "Hecho. Tú atacas, yo cubro, y nadie dice una palabra.", "bob"],
        [0, "(Cruzan golpes de práctica, sin una sola palabra, y ninguna falla.)", "shake", "!"],
        [1, "¡Ja! Ni una vez me pisaste.", "hop", "!"],
        [0, "Ni tú a mí. Esto ya no es práctica, " + B + ". Es costumbre.", "lean", "♪"],
        [1, "La mejor costumbre que he tenido.", "bob", "♥"],
        [0, "Siéntate un rato. Te traigo agua.", "step"],
        [1, "Y yo me quedo. Así se descansa mejor.", "lean", "♥"],
      ],
      [
        [
          0,
          "Te hice algo. No es gran cosa: un lazo con ceniza de nuestra primera hoguera.",
          "lean",
          "♥",
        ],
        [1, "¿Lo guardaste todo este tiempo? Qué boba… y qué bonito.", "away", "♥"],
        [
          0,
          "Póntelo. Y yo me quedo con este otro, el que hiciste tú sin darte cuenta.",
          "step",
          "!",
        ],
        [1, "¿Cuál? Yo no hice nada.", "shake", "?"],
        [0, "Cada vez que me cubres es un nudo más. Ya tengo muchos.", "lean", "♥"],
        [1, "Entonces no nos soltemos. Que se queden todos bien atados.", "step", "♥"],
        [0, "Pacto de ceniza, entonces.", "hop", "♪"],
        [1, "Pacto de ceniza. Hasta el final, " + A + ".", "away", "♥"],
      ],
    ],
    prejefe: [
      [
        [0, "Mañana es " + bn + ". " + hn, "droop", "…"],
        [1, "Lo sé. Pero ya no me asusta como antes.", "lean"],
        [0, "¿Por qué?", "shake", "?"],
        [1, "Porque sé dónde vas a estar tú. Y tú sabes dónde estaré yo.", "step", "♥"],
        [0, "Es verdad. Cubrirnos ya es reflejo.", "bob", "♪"],
        [1, "Entonces descansemos. Mañana lo hacemos como siempre.", "lean"],
        [0, "Como siempre. Buenas noches, " + B + ".", "away", "♥"],
        [1, "Buenas noches, " + A + ". Hasta que salga el sol.", "away", "♥"],
      ],
      [
        [0, "Mañana es " + bn + ". " + hn + " Y aun así estoy tranquila.", "lean", "♥"],
        [1, "Yo también. Qué raro, ¿no? Debería darnos pavor.", "shake", "?"],
        [0, "Es que ya no peleamos por obligación. Peleamos por lo que tenemos.", "step", "!"],
        [1, "Por lo que somos. Por esto que armamos entre todas.", "lean", "♥"],
        [
          0,
          "Si algo sale mal, quiero que sepas que no cambiaría ni un día de este viaje.",
          "away",
          "♥",
        ],
        [1, "Nada saldrá mal. Y si sale, lo arreglamos juntas.", "step", "!"],
        [0, "Pacto de ceniza.", "hop", "♪"],
        [1, "Pacto de ceniza. Mañana ganamos.", "step", "♥"],
      ],
    ],
  };
  return S[k][i];
}
/** Escena VN: curación. */
function vnCurar(h, p, L) {
  const x = pf(h),
    y = pf(p),
    H = h.name,
    P = p.name;
  const q = [
    [0, P + ", ven, siéntate. Déjame ver esas heridas.", "step"],
    [1, "No es nada… ay. Bueno, sí duele un poco.", "shake", "!"],
    [
      0,
      h.healer
        ? "Por eso estoy aquí. Quédate quieta: esto va a entibiar."
        : "No soy curandera, pero aprendí a vendar y a rezar un poco. Quédate quieta.",
      "lean",
    ],
    [1, "Qué raro, es como si el cansancio se fuera con cada respiración.", "bob", "♪"],
    [0, "Así es. Concéntrate en mi voz y respira hondo.", "lean"],
    L <= 1
      ? [1, "Gracias, " + H + ". No sabía que cuidaras así a las demás.", "lean", "♪"]
      : L == 2
        ? [0, "Prométeme que no te vas a exponer más de lo necesario. Me preocupo.", "droop", "…"]
        : [0, "Cada vez que te curo me tiemblan las manos. Y no es por el esfuerzo.", "away", "♥"],
    L <= 1
      ? [0, "Para eso estamos. Un día me tocará a mí.", "bob"]
      : L == 2
        ? [1, "Está bien, lo prometo. Contigo es difícil decir que no.", "away", "♥"]
        : [1, "…A mí también me late más fuerte. Quédate un poco más.", "away", "♥"],
    [1, "Listo… me siento como nueva. Gracias.", "hop", "♪"],
    [0, "Descansa. Si algo vuelve a doler, ven a buscarme.", "step"],
    [1, y.t + " Lo haré.", "bob", "♪"],
  ];
  return q;
}
/** Escena VN: vampirismo. */
function vnVamp(h, p, L) {
  const H = h.name,
    P = p.name;
  // La Orden de la Santa Espina (Lazarus, Isolde) nunca dice "vampiro": dice hemófago/hemófaga.
  const orden = h.img === "h8" ? "Lo sé. Es el mal de los hemófagos. Respira, voy a limpiarte la marca de la mordida." : h.img === "h3" ? "Lo sé. Soy hemófaga: conozco esa sed. Respira, voy a limpiarte la marca de la mordida." : "Lo sé. Respira. Voy a limpiarte la marca de la mordida.";
  return [
    [1, "Siento la sed… cada vez más fuerte.", "droop", "…"],
    [0, orden, "lean"],
    [1, "¿Y si no funciona?", "shake", "?"],
    [0, "Funcionará. Confía en mí, " + P + ".", "step"],
    [0, "Luz, quédate con ella… ¡ahora!", "hop", "!"],
    [1, "¡Ah…! Quema… pero se va. La sed, se va.", "shake", "!"],
    [0, "Ya está. La mordida cerró.", "lean"],
    [1, "Estoy… yo. Otra vez yo. Gracias, " + H + ".", "bob", "♪"],
    [0, "Para eso estamos. Si vuelves a sentir algo, avísame antes de que crezca.", "step"],
    [1, "Lo prometo.", "lean", "♥"],
  ];
}
function vnPrejefe(a, b, L, bn) {
  if (L > 3) return vnExtra("prejefe", a, b, L, bn);
  const x = pf(a),
    y = pf(b),
    A = a.name,
    B = b.name,
    hn = bhint(bn);
  const P = [
    [
      [0, "Mañana nos toca " + bn + ". " + hn, "droop", "…"],
      [1, "Lo sé. Nadie durmió bien. ¿Tú qué crees que vamos a encontrar?", "lean", "?"],
      [0, "Algo peor que lo de hoy. Y con más ayudantes de los que quisiéramos.", "shake", "!"],
      [1, "Entonces conviene no separarnos. Primero la línea, después las órdenes.", "step"],
      [0, "De acuerdo. Si caigo, que no se detengan por mí.", "droop", "…"],
      [1, "Nadie cae si las demás cubren. Esa es la idea de un grupo.", "lean"],
      [
        0,
        "Tienes razón. Aún no nos conocemos bien, pero algo me dice que saldremos de esta.",
        "bob",
        "♪",
      ],
      [1, "Yo también lo creo. Y si no sale, al menos saldrá con honor. " + y.t, "step"],
      [0, "Entonces a descansar. Mañana, con calma y con filo.", "lean"],
      [1, "Con calma y con filo. Buenas noches, " + A + ".", "hop", "♪"],
    ],
    [
      [0, "Así que mañana es " + bn + ". " + hn, "droop", "…"],
      [
        1,
        "Yo me imagino una pelea larga. Va a ser de esas que duelen al día siguiente.",
        "shake",
        "!",
      ],
      [0, "Pues a mí me da por pensar que nos sale bien. Hoy peleamos mejor que ayer.", "bob", "♪"],
      [1, "Mejor y más unidas. Eso se nota. Fíjate: ya ni nos tropezamos.", "hop", "!"],
      [0, "Jaja. Aun así, me tiembla un poco el estómago.", "droop", "…"],
      [1, "A mí también. Pero cuando estás cerca se me pasa.", "lean", "♪"],
      [
        0,
        "Entonces me quedo cerca. Si el jefe quiere llegar a ti, tendrá que pasar por mí.",
        "step",
        "!",
      ],
      [1, "Y por mí, si quiere llegar a ti. Trato hecho.", "step", "!"],
      [0, "Gánale el sueño a los nervios, anda.", "bob", "♪"],
      [1, "Lo intento. Buenas noches, " + A + ".", "hop", "♪"],
    ],
    [
      [0, "Mañana es " + bn + ". " + hn + " No me gusta cómo suena.", "droop", "…"],
      [1, "A mí tampoco. Pero ya hemos salido de peores, ¿no?", "lean", "?"],
      [
        0,
        "Sí… aunque esta vez tengo una sensación rara. Como si algo cambiara después de esa pelea.",
        "shake",
        "?",
      ],
      [
        1,
        "¿Algo cambiar? Quizá solo estás cansada. O quizá intuyes algo que aún no sabemos.",
        "lean",
      ],
      [0, "Puede ser. Lo que sí sé es que no quiero perder a nadie. A ti, menos.", "away", "♥"],
      [1, "No me vas a perder. Estoy decidida a que ninguna quede atrás.", "step", "!"],
      [0, "¿Ni aunque salgamos heridas?", "droop", "…"],
      [1, "Ni aunque salgamos hechas pedazos. Nos remendamos entre todas.", "bob", "♪"],
      [0, "Gracias. Eso sí que me da fuerzas.", "lean", "♥"],
      [1, "Para eso estoy. Vamos a dormir, que mañana se gana.", "hop", "♪"],
    ],
    [
      [0, "No puedo dormir. Mañana es " + bn + ", y yo solo pienso en ti.", "away", "♥"],
      [1, "Lo sé. Yo tampoco. " + hn, "droop", "…"],
      [0, "¿Y si sale mal? ¿Y si nos separamos en medio de la pelea?", "droop", "…"],
      [1, "Entonces te busco, y tú me buscas. Siempre nos encontramos, ¿recuerdas?", "lean", "♥"],
      [0, "Es verdad. Pase lo que pase mañana, quiero decirte algo antes.", "step", "!"],
      [1, "Dímelo ahora. Aquí, con las estrellas de testigo.", "lean", "♪"],
      [
        0,
        "Que gracias a ti esta guerra me parece un camino y no un castigo. Te quiero, " + B + ".",
        "away",
        "♥",
      ],
      [1, "…Y yo a ti, " + A + ". Más de lo que sé decir.", "away", "♥"],
      [0, "Entonces mañana ganamos. Por las dos, por todas.", "step", "!"],
      [1, "Por todas. Ven, apóyate en mí hasta que te venza el sueño.", "spin", "♥"],
    ],
  ];
  return P[L];
}
/** Estilos CSS (texto) de la novela visual (#vn). */
const VNCSS =
  '#vn{position:fixed;inset:0;z-index:99995;overflow:hidden;background:#000;font-family:"Courier New",ui-monospace,monospace;color:#fff;user-select:none;-webkit-user-select:none;touch-action:manipulation;opacity:0;transition:opacity .45s}#vn.on{opacity:1}#vn .bgb,#vn .bgs{position:absolute;inset:0;background-position:center;transition:opacity 1.1s}#vn .bgb{background-size:cover;filter:blur(14px) brightness(.55) saturate(1.1);transform:scale(1.08)}#vn .bgs{background-repeat:no-repeat;background-size:auto 100%;opacity:.5;-webkit-mask-image:linear-gradient(90deg,transparent,#000 22%,#000 78%,transparent);mask-image:linear-gradient(90deg,transparent,#000 22%,#000 78%,transparent)}#vn .vig{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 40%,transparent 45%,rgba(0,0,0,.65));transition:opacity 1s}#vn .pt{position:absolute;bottom:-3vh;height:94vh;width:44vw;display:flex;justify-content:center;align-items:flex-end;transition:filter .3s,opacity 1s}#vn .pt.L{left:6vw}#vn .pt.R{right:6vw}#vn .pt .fx{height:100%;display:flex;align-items:flex-end;justify-content:center;position:relative;transform-origin:50% 100%}#vn .pt canvas{border:0!important;outline:0!important;box-shadow:none!important;background:transparent!important;image-rendering:auto;height:100%;width:auto;max-width:100%;object-fit:contain;filter:drop-shadow(0 6px 10px rgba(0,0,0,.6));animation:vnBr 3.4s ease-in-out infinite;transform-origin:50% 100%}#vn .pt.dim{filter:brightness(.58) saturate(.8)}#vn .em{position:absolute;top:2%;left:50%;transform:translateX(-50%);font:900 clamp(26px,6vh,52px)/1 "Courier New",monospace;color:#fff6c2;text-shadow:0 0 10px #000,2px 2px 0 #000,-2px -2px 0 #000;animation:vnEm 1.5s ease-out forwards;pointer-events:none}#vn .box{position:absolute;left:50%;bottom:3vh;transform:translateX(-50%);width:min(1100px,94vw);min-height:24vh;box-sizing:border-box;padding:2.6vh 3vw 3vh;border:2px solid #9ed2e6;border-radius:6px;background:linear-gradient(180deg,rgba(22,62,84,.82),rgba(10,32,48,.9));box-shadow:0 0 22px rgba(120,200,230,.35),inset 0 0 18px rgba(120,200,230,.18);transition:opacity .8s;cursor:pointer}#vn .nm{position:absolute;left:3vw;top:-4.2vh;min-width:12vw;padding:.7vh 2vw;border:2px solid #9ed2e6;border-radius:4px;background:rgba(14,40,56,.95);font:800 clamp(14px,2.8vh,24px) "Courier New",monospace;text-align:center;text-shadow:1px 1px 0 #000;color:#eaf8ff}#vn .tx{font:700 clamp(14px,3vh,26px)/1.5 "Courier New",monospace;text-shadow:1px 1px 0 #000;white-space:pre-wrap}#vn .nx{position:absolute;right:2vw;bottom:1.6vh;font-size:clamp(14px,2.6vh,22px);color:#9ed2e6;animation:vnBl 1s infinite}#vn .sk{position:absolute;top:1.6vh;right:1.6vw;padding:.8vh 1.4vw;border:2px solid #9ed2e6;background:rgba(14,40,56,.8);color:#eaf8ff;font:800 clamp(11px,2vh,16px) "Courier New",monospace;border-radius:4px;cursor:pointer;transition:opacity .6s}#vn .ttl{position:absolute;top:1.8vh;left:1.6vw;font:800 clamp(11px,2vh,16px) "Courier New",monospace;color:#cfe9f4;text-shadow:1px 1px 0 #000;opacity:.85}#vn.blk{background:#000}#vn.blk .bgb,#vn.blk .bgs,#vn.blk .vig,#vn.blk .pt,#vn.blk .box,#vn.blk .sk,#vn.blk .ttl{opacity:0;pointer-events:none}' +
  "@keyframes vnBr{0%,100%{transform:scaleY(1)}50%{transform:scaleY(1.012)}}@keyframes vnBl{50%{opacity:.15}}@keyframes vnEm{0%{opacity:0;transform:translate(-50%,10px) scale(.4)}18%{opacity:1;transform:translate(-50%,0) scale(1.25)}35%{transform:translate(-50%,0) scale(1)}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-16px) scale(1)}}" +
  "@keyframes vnHop{0%,100%{transform:translateY(0)}25%{transform:translateY(-6vh)}50%{transform:translateY(0)}70%{transform:translateY(-3.5vh)}}@keyframes vnShk{0%,100%{transform:translateX(0)}15%{transform:translateX(-1.6vh)}35%{transform:translateX(1.6vh)}55%{transform:translateX(-1.2vh)}75%{transform:translateX(1.2vh)}}@keyframes vnBob{0%,100%{transform:translateY(0)}20%{transform:translateY(-1.8vh)}40%{transform:translateY(0)}60%{transform:translateY(-1.8vh)}80%{transform:translateY(0)}}@keyframes vnSpin{0%{transform:rotateY(0)}100%{transform:rotateY(360deg)}}" +
  "#vn .fx.hop{animation:vnHop .85s ease-out}#vn .fx.shake{animation:vnShk .6s}#vn .fx.bob{animation:vnBob .9s}#vn .fx.spin{animation:vnSpin .9s ease-in-out}#vn .fx.away{transform:scaleX(-1);transition:transform .35s}#vn .L .fx.lean{transform:translateX(1.5vh);transition:transform .35s}#vn .R .fx.lean{transform:translateX(-1.5vh);transition:transform .35s}#vn .fx.droop{transform:translateY(2.2vh);transition:transform .5s}#vn .fx.step{transform:scale(1.05) translateY(-.6vh);transition:transform .3s}#vn .fx{transition:transform .35s}";
const VNFACE = {
  npc_huevo: "l",
  npc_analstacia: "r",
  npc_conchita: "l",
  npc_ragkma: "l",
  npc_victida: "l",
  npc_margarett: "l",
  xio: "r",
  h0: "r",
  h1: "l",
  h2: "l",
  h3: "r",
  h4: "l",
  h5: "l",
  h6: "r",
  kn: "l",
  npc_mercader: "r",
  npc_herrero: "r",
  npc_curandera: "l",
  npc_abigail: "r",
  npc_siri: "l",
  npc_burdel: "r",
  h7: "l",
  npc_gestor: "l",
  npc_escuadra: "r",
  npc_aldeano1: "l",
  npc_papiros: "r",
  pose_espalda: "l",
  pose_alerta: "l",
  pose_beso: "r",
  pose_cora: "r",
};
const VNYAW = 16;
const VNCSS2 =
  "#vn .yw{height:100%;display:flex;align-items:flex-end;justify-content:center;transform-origin:50% 100%}#vn .pt{transition:filter .3s,opacity 1s,transform .7s}#vn .chs{position:absolute;left:50%;transform:translateX(-50%);bottom:31vh;display:grid;gap:8px;width:min(820px,92vw);z-index:6}#vn .chs button{padding:10px 14px;border:2px solid #9ed2e6;border-radius:6px;background:rgba(14,40,56,.92);color:#eaf8ff;font:700 15px Courier New,monospace;text-align:left;cursor:pointer}#vn .chs button:hover{background:#1f5a78}#vn .fl{position:absolute;top:7vh;width:34px;height:34px;border-radius:50%;border:1px solid #9ed2e6;background:rgba(14,40,56,.55);color:#eaf8ff;font:700 16px monospace;opacity:.35;cursor:pointer;padding:0;z-index:3}#vn .pt.L .fl{left:6vw}#vn .pt.R .fl{right:6vw}#vn.tri .pt.L0{left:-1vw;width:30vw;transform:translateX(0) scale(1.04)}#vn.tri .pt.L{left:13vw;width:30vw;transform:translateX(0) scale(1.04)}#vn.tri .pt.L0 .fl{left:1vw}#vn.tri .pt.L .fl{left:3vw}#vn.tri .pt.LP{left:2vw;width:40vw;transform:scale(1.04);animation:vnPop .4s ease-out}#vn.tri .pt.LP .fl{display:none}.pt canvas.pin{animation:vnPop .4s ease-out,vnBr 3.4s ease-in-out .4s infinite}@keyframes vnPop{from{opacity:0;transform:scale(.93)}to{opacity:1;transform:scale(1)}}#vn .fl:hover{opacity:.9}#vn.menu .fl,#vn.blk .fl{display:none}#vn.menu .pt.L{transform:translateX(4vw) scale(1.06);transform-origin:50% 100%}#vn.menu .box{min-height:15vh;bottom:2vh;padding:1.6vh 3vw 2vh}#vn.menu .tx{font-size:clamp(13px,2.5vh,22px)}#vn.menu .nm{top:-3.8vh}@media (max-aspect-ratio:1/1){#vn .mn{width:94vw!important;right:3vw!important}}";
/* orientación nativa de cada render: 1) corrección guardada por la jugadora, 2) tabla de sprites conocidos, 3) detección automática */
function vnOv() {
  try {
    return JSON.parse(localStorage.getItem("vn_face") || "{}");
  } catch (e) {
    return {};
  }
}
function vnSetOv(k, v) {
  try {
    const o = vnOv();
    o[k] = v;
    localStorage.setItem("vn_face", JSON.stringify(o));
  } catch (e) {}
}
function vnAuto(c) {
  /* cabeza vs torso: el render suele girar la cabeza hacia donde mira */
  const w = c.width,
    h = c.height,
    d = c.getContext("2d").getImageData(0, 0, w, h).data;
  const cen = (y0, y1) => {
    let s = 0,
      n = 0;
    for (let y = Math.floor(h * y0); y < Math.floor(h * y1); y++)
      for (let x = 0; x < w; x++)
        if (d[(y * w + x) * 4 + 3] > 40) {
          s += x;
          n++;
        }
    return n ? s / n / w : 0.5;
  };
  const dx = cen(0, 0.14) - cen(0.25, 0.5);
  return Math.abs(dx) < 0.012 ? null : dx < 0 ? "r" : "l";
}
function vnNative(k, c) {
  const o = vnOv();
  if (o[k]) return o[k];
  const mir = /_r$/.test(k),
    base = mir ? k.slice(0, -2) : k;
  let n = o[base] || VNFACE[base];
  if (!n && c) n = vnAuto(c);
  if (n && mir) n = n === "r" ? "l" : "r";
  return n || null;
}
function vnPortrait(u, want) {
  const im = (typeof IMO !== "undefined" && IMO[u.img]) || IM[u.img] || IM.custom;
  const c = document.createElement("canvas");
  if (!im) {
    c.width = c.height = 2;
    return c;
  }
  const b = (typeof opaqueBox === "function" && opaqueBox(im, 8)) || {
    x0: 0,
    y0: 0,
    x1: im.width - 1,
    y1: im.height - 1,
  };
  const w = b.x1 - b.x0 + 1,
    h = b.y1 - b.y0 + 1;
  c.width = w;
  c.height = h;
  const x = c.getContext("2d");
  x.drawImage(im, b.x0, b.y0, w, h, 0, 0, w, h);
  const id = x.getImageData(0, 0, w, h),
    d = id.data;
  for (let i = 3; i < d.length; i += 4) {
    if (d[i] < 40) d[i] = 0;
  }
  x.putImageData(id, 0, 0);
  x.clearRect(0, 0, w, 4);
  x.clearRect(0, h - 4, w, 4);
  x.clearRect(0, 0, 4, h);
  x.clearRect(w - 4, 0, 4, h);
  if (want) {
    const nat = vnNative(u.img || "", c);
    if (nat && nat !== want) {
      const c2 = document.createElement("canvas");
      c2.width = w;
      c2.height = h;
      const y = c2.getContext("2d");
      y.translate(w, 0);
      y.scale(-1, 1);
      y.drawImage(c, 0, 0);
      return c2;
    }
  }
  return c;
}
/* reproduce una escena; opts: {title, black:true (cierra a negro al terminar)} */
/** Reproduce una escena de novela visual: fondo, retratos, diálogos y callback final. */
const cls0 = (p) => (p.classList.contains("L") || /\bL/.test(p.className) ? "r" : "l");
function vnPlay(bgKey, A, B, lines, done, opts) {
  opts = opts || {};
  let ov = $("vn");
  if (ov) ov.remove();
  if (!$("vnCss")) {
    const s = document.createElement("style");
    s.id = "vnCss";
    s.textContent =
      VNCSS +
      VNCSS2 +
      '#vn .vbt{position:absolute;top:1.6vh;right:calc(1.6vw + 9.5em);display:flex;gap:6px;z-index:5}#vn .vb{padding:.8vh 1vw;border:2px solid #9ed2e6;background:rgba(14,40,56,.8);color:#eaf8ff;font:800 clamp(11px,2vh,16px) "Courier New",monospace;border-radius:4px;cursor:pointer}#vn .vb.on{background:#9ed2e6;color:#0e2838}#vn.menu .vbt{display:none}#vn .vhl{position:absolute;inset:6vh 8vw;z-index:9;overflow:auto;padding:14px 18px;border:2px solid #9ed2e6;border-radius:8px;background:rgba(10,20,30,.94);color:#eaf8ff;font:15px/1.45 Georgia,serif}#vn .vhl b{color:#9ed2e6}#vn .vhl p{margin:0 0 8px}';
    document.head.append(s);
  }
  ov = document.createElement("div");
  ov.id = "vn";
  const src = CAMP_IMG[bgKey];
  ov.innerHTML =
    '<div class="bgb"></div><div class="bgs"></div><div class="vig"></div><div class="ttl"></div><button class="sk" type="button">Saltar ⏭</button><div class="vbt"><button type="button" class="vb vbk" title="Línea anterior">◀ Atrás</button><button type="button" class="vb vau" title="Avance automático">Auto</button><button type="button" class="vb vhi" title="Releer lo dicho">📜</button></div>';
  ov.querySelector(".bgb").style.backgroundImage = "url(" + src + ")";
  ov.querySelector(".bgs").style.backgroundImage = "url(" + src + ")";
  ov.querySelector(".ttl").textContent = opts.title || "";
  const mkP = (u, cls) => {
    const p = document.createElement("div");
    p.className = "pt " + cls;
    const f = document.createElement("div");
    f.className = "fx";
    f.append(vnPortrait(u, cls[0] === "L" ? "r" : "l"));
    const y = document.createElement("div");
    y.className = "yw";
    // Los retratos se muestran derechos (se quitó el giro 3D "rotateY" que los deformaba).
    y.append(f);
    p.append(y);
    const fb = document.createElement("button");
    fb.type = "button";
    fb.className = "fl";
    fb.textContent = "⇄";
    fb.title = "Corregir hacia dónde mira";
    fb.onclick = (e) => {
      e.stopPropagation();
      const want = cls[0] === "L" ? "r" : "l",
        cur = vnNative(u.img || "", null) || vnAuto(vnPortrait(u)) || "l";
      vnSetOv(u.img, cur === "r" ? "l" : "r");
      f.replaceChildren(vnPortrait(u, want));
    };
    p.append(fb);
    ov.append(p);
    return p;
  };
  const tri = !!opts.first;
  const pts = tri ? [mkP(opts.first, "L0"), mkP(A, "L"), mkP(B, "R")] : [mkP(A, "L"), mkP(B, "R")],
    ppl = tri ? [opts.first, A, B] : [A, B];
  if (tri) ov.classList.add("tri");
  const PO = opts.poses || {},
    pOrig = [];
  let pairPt = null;
  const poseOff = () => {
    if (pairPt) {
      pairPt.remove();
      pairPt = null;
      pts[0].style.visibility = "";
      pts[1].style.visibility = "";
    }
    pOrig.forEach((c, k) => {
      if (c) {
        const cur = pts[k].querySelector(".fx canvas");
        if (cur && cur !== c) cur.replaceWith(c);
        pOrig[k] = null;
      }
    });
  };
  const poseOn = (nm) => {
    const P = PO[nm];
    if (!P) return;
    if (P.pair) {
      pts[0].style.visibility = "hidden";
      pts[1].style.visibility = "hidden";
      pairPt = mkP(P.u, "LP");
      const fl = pairPt.querySelector(".fl");
      if (fl) fl.remove();
      ov.insertBefore(pairPt, ov.querySelector(".box") || null);
      return;
    }
    const k = P.who,
      cur = pts[k].querySelector(".fx canvas");
    if (!cur) return;
    pOrig[k] = cur;
    const nc = vnPortrait(P.u, "r");
    nc.classList.add("pin");
    cur.replaceWith(nc);
  };
  const box = document.createElement("div");
  box.className = "box";
  box.innerHTML = '<div class="nm"></div><div class="tx"></div><div class="nx">▼</div>';
  ov.append(box);
  document.body.append(ov);
  const nm = box.querySelector(".nm"),
    tx = box.querySelector(".tx"),
    nx = box.querySelector(".nx");
  let i = -1,
    hist = [],
    auto = false,
    listo = 0,
    typing = false,
    tm = 0,
    full = "",
    fin = false;
  const setFx = (p, fx) => {
    const f = p.querySelector(".fx");
    f.className = "fx";
    void f.offsetWidth;
    if (fx) f.classList.add(fx);
  };
  const emote = (p, e) => {
    p.querySelectorAll(".em").forEach((z) => z.remove());
    if (!e) return;
    const d = document.createElement("div");
    d.className = "em";
    d.textContent = e;
    p.querySelector(".fx").append(d);
    setTimeout(() => d.remove(), 1600);
  };
  const sayT = (t, fx) => {
    clearInterval(tm);
    nm.textContent = ppl[0].name;
    setFx(pts[0], fx || "");
    full = t;
    tx.textContent = "";
    nx.style.visibility = "hidden";
    typing = true;
    let n = 0;
    tm = setInterval(() => {
      n += 1;
      tx.textContent = full.slice(0, n);
      if (n >= full.length) {
        clearInterval(tm);
        typing = false;
      }
    }, 22);
  };
  const end = () => {
    if (fin) return;
    fin = true;
    clearInterval(tm);
    removeEventListener("keydown", kd);
    if (opts.keep) {
      ov.classList.add("menu");
      pts[1].style.opacity = 0;
      pts[1].style.pointerEvents = "none";
      pts[0].classList.remove("dim");
      ov.querySelector(".sk").style.display = "none";
      nx.style.display = "none";
      ov.onclick = null;
      box.style.cursor = "default";
      tx.textContent = "";
      done &&
        done({
          ov,
          box,
          pts,
          say: sayT,
          close: (cb) => {
            ov.classList.remove("on");
            setTimeout(() => {
              ov.remove();
              cb && cb();
            }, 450);
          },
        });
      return;
    }
    if (opts.black) {
      ov.classList.add("blk");
      setTimeout(() => {
        done && done();
        ov.style.transition = "opacity 1.1s";
        ov.style.opacity = 0;
        setTimeout(() => ov.remove(), 1200);
      }, 1500);
    } else {
      ov.classList.remove("on");
      setTimeout(() => {
        ov.remove();
        done && done();
      }, 450);
    }
  };
  const show = () => {
    const l = lines[i];
    if (tri) {
      poseOff();
      if (l[5]) poseOn(l[5]);
    }
    const w = tri ? l[0] | 0 : l[0] === 2 ? -1 : l[0] ? 1 : 0;
    nm.textContent = w < 0 ? l[4] || "Tú" : tri && l[4] ? l[4] : ppl[w].name;
    pts.forEach((p, k) => {
      p.classList.toggle("dim", k !== w);
      if (k !== w && !p.querySelector(".fx").classList.contains("away")) setFx(p, "");
    });
    if (w >= 0) {
      const tp = pairPt && w < 2 ? pairPt : pts[w];
      setFx(tp, l[2]);
      // v107: caras con expresión (Shivalva). La marca "lengua" cambia la cara y no se muestra como emoji.
      if (typeof vnCara === "function") vnCara(ppl[w], tp, l, cls0(tp));
      emote(tp, l[3] === "lengua" ? "♥" : l[3]);
    }
    full = gtxt(l[1], w >= 0 ? ppl[w] : null, w >= 0 ? ppl.find((_, k) => k !== w) : null);
    hist[i] = { n: nm.textContent, t: full };
    hist.length = i + 1;
    tx.textContent = "";
    nx.style.visibility = "hidden";
    typing = true;
    let n = 0;
    clearInterval(tm);
    tm = setInterval(() => {
      n += 1;
      tx.textContent = full.slice(0, n);
      if (n >= full.length) {
        clearInterval(tm);
        typing = false;
        listo = performance.now();
        nx.style.visibility = "visible";
      }
    }, 26);
  };
  const choose = (l) => {
    if (tri) poseOff();
    nx.style.visibility = "hidden";
    tx.textContent = l.q || "";
    const d = document.createElement("div");
    d.className = "chs";
    l.ch.forEach((lab, k) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = lab;
      b.onclick = (e) => {
        e.stopPropagation();
        d.remove();
        const r = l.cb ? l.cb(k) : null;
        if (r && r.length) lines.splice(i + 1, 0, ...r);
        adv();
      };
      d.append(b);
    });
    ov.append(d);
  };
  const adv = () => {
    if (fin) return;
    if (ov.querySelector(".chs")) return;
    if (typing) {
      clearInterval(tm);
      typing = false;
      tx.textContent = full;
      nx.style.visibility = "visible";
      return;
    }
    i++;
    if (i >= lines.length) end();
    else if (lines[i].ch) choose(lines[i]);
    else show();
  };
  const kd = (e) => {
    if (e.key === " " || e.key === "Enter" || e.key === "ArrowRight") {
      e.preventDefault();
      adv();
    } else if (e.key === "Escape") end();
  };
  addEventListener("keydown", kd);
  ov.onclick = (e) => {
    if (e.target.classList.contains("sk")) return;
    adv();
  };
  ov.querySelector(".sk").onclick = (e) => {
    e.stopPropagation();
    end();
  };
  // v106: Atrás, Auto e Historial (como en las novelas visuales)
  const vbk = ov.querySelector(".vbk"),
    vau = ov.querySelector(".vau"),
    vhi = ov.querySelector(".vhi");
  vbk.onclick = (e) => {
    e.stopPropagation();
    if (fin || i <= 0) return;
    let j = i - 1;
    while (j >= 0 && lines[j].ch) j--;
    if (j < 0) return;
    const c = ov.querySelector(".chs");
    if (c) c.remove();
    clearInterval(tm);
    typing = false;
    i = j - 1;
    adv();
  };
  vau.onclick = (e) => {
    e.stopPropagation();
    auto = !auto;
    vau.classList.toggle("on", auto);
    listo = performance.now();
  };
  const autoT = setInterval(() => {
    if (fin || !document.body.contains(ov)) {
      clearInterval(autoT);
      return;
    }
    if (!auto || typing || ov.querySelector(".chs") || ov.querySelector(".vhl")) return;
    if (performance.now() - listo > 1300 + full.length * 25) adv();
  }, 250);
  vhi.onclick = (e) => {
    e.stopPropagation();
    const old = ov.querySelector(".vhl");
    if (old) {
      old.remove();
      return;
    }
    const h = document.createElement("div");
    h.className = "vhl";
    h.innerHTML = '<p style="text-align:right;opacity:.7">Toca para cerrar</p>';
    hist.filter(Boolean).forEach((x) => {
      const p = document.createElement("p"),
        b = document.createElement("b");
      b.textContent = x.n + ": ";
      p.append(b, document.createTextNode(x.t));
      h.append(p);
    });
    h.onclick = (ev) => {
      ev.stopPropagation();
      h.remove();
    };
    ov.append(h);
    h.scrollTop = h.scrollHeight;
  };
  requestAnimationFrame(() => {
    ov.classList.add("on");
    setTimeout(adv, 500);
  });
}

/* Campamento provisional. Imágenes aportadas por el usuario (muestran "© EV GANIN 2026"): reemplazar o licenciar antes de publicar. */
