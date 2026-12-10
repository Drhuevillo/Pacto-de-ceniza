/* ============================================================================
 * juego-31-vinculos.js  ·  Charlas de fogata propias de cada pareja (v112)
 * ----------------------------------------------------------------------------
 * Qué hace:
 *   1. TAGS OCULTOS: cada personaje tiene una lista de etiquetas (raza, sexo, personalidad,
 *      clase, oficio, pensamiento, nombre canónico…) que SOLO lee el sistema. No se muestran
 *      en ningún panel ni se guardan dentro de la unidad. Ver vTags() y TAGS_OCULTOS.md.
 *   2. FICHAS PROPIAS: antes solo 8 personajes tenían ficha (PF) y todos los demás (la
 *      protagonista del creador, Hilda, Maru…) compartían la ficha genérica PF._. Ahora cada
 *      nombre recibe la suya (vFichaEnsure), armada con sus tags.
 *   3. CHARLAS POR PAREJA: vnCharla y vnAmistad buscan primero un guion escrito para ESA pareja
 *      (par:[…]), después uno por tags (raza, sexo, personalidad, pensamiento…) y por último
 *      arman uno nuevo con las fichas de las dos. Si algo falla, usan el guion viejo.
 *   4. SIN REPETIDOS: HIST.vinc.usados guarda qué guion vio cada pareja; un guion que ya
 *      vio una pareja no lo ve otra. Las líneas del compositor también se registran.
 *
 * Se carga DESPUÉS de juego-30-npcs.js. Declaraciones:
 *   VTAGS_LISTA, VTAGS_EXTRA, VMENTE, vTags, vTieneTags, vFichaEnsure, VGUIONES, vGuion
 * ============================================================================ */

/* ---------- 1. LISTA DE TAGS OCULTOS (vocabulario válido; solo lo lee el sistema) ---------- */
const VTAGS_LISTA = {
  raza: ["humano", "elfo", "enano", "orco", "demonio", "renacido", "goblin", "elemental", "pez", "petra"],
  sexo: ["f", "m"],
  pers: ["bueno", "amable", "neutral", "timido", "agresivo", "malo", "cruel"],
  mente: [
    "deber", "fe", "duda", "libertad", "hogar", "curar", "sed", "culpa", "orgullo", "soledad",
    "ambicion", "curiosidad", "memoria", "miedo_fallar", "humor", "competir", "hambre_ajena", "mar",
  ],
  rol: ["lider", "jugadora", "reclutada", "canon"],
  /* también existen: clase:<clase>, oficio:<oficio>, elem:<fuego|hielo|rayo>, n:<Nombre> */
};

/** Tags a mano que quieras sumar a alguien sin tocar el código de abajo: VTAGS_EXTRA.Hilda = ["mente:hogar"]. */
const VTAGS_EXTRA = {};

/** Pensamiento de fondo de los personajes canónicos (lo que de verdad los mueve). */
const VMENTE = {
  Kara: ["orgullo", "competir", "hambre_ajena", "miedo_fallar"],
  Sera: ["curar", "culpa", "hogar", "miedo_fallar"],
  Zuri: ["curiosidad", "mar", "duda", "soledad"],
  Isolde: ["deber", "fe", "soledad", "orgullo"],
  Brunna: ["hogar", "hambre_ajena", "deber", "miedo_fallar"],
  Vesper: ["sed", "memoria", "orgullo", "soledad"],
  Ilvana: ["ambicion", "curiosidad", "libertad", "orgullo"],
  Roxy: ["competir", "orgullo", "humor", "miedo_fallar"],
};
/** Razas y clases de las canónicas que no salen de HM (se unen más tarde). */
const VCANON_EXTRA = { Ilvana: { race: "humano", cls: "mago", fem: true } };

const _VMENTE_PERS = {
  bueno: ["deber", "curar"],
  amable: ["hogar", "humor"],
  neutral: ["curiosidad", "memoria"],
  timido: ["soledad", "duda"],
  agresivo: ["orgullo", "competir"],
  malo: ["ambicion", "orgullo"],
  cruel: ["ambicion", "sed"],
};
const _VMENTE_CLS = {
  curandera: ["curar"], exorcista: ["fe", "deber"], mago: ["curiosidad"], ladron: ["libertad"],
  guerrera: ["competir"], tanque: ["deber", "hambre_ajena"], arquera: ["soledad"], domadora: ["hogar"],
  bardo: ["humor"], striker: ["competir"], espadachina: ["deber"], necromante: ["memoria", "sed"],
};

/** Calcula los tags de un personaje. NO se guarda en la unidad: se calcula cada vez. */
function vTags(u) {
  const t = new Set();
  if (!u) return t;
  try {
    if (typeof profEnsure === "function") profEnsure(u);
  } catch (e) {}
  const ex = VCANON_EXTRA[u.name] || {};
  const raza = u.race || ex.race || "humano";
  t.add("raza:" + (raza === "esqueleto" ? "renacido" : raza));
  t.add("sexo:" + ((u.fem === undefined ? ex.fem : u.fem) === false ? "m" : "f"));
  if (u.pers) t.add("pers:" + u.pers);
  let cls = null;
  try {
    cls = (typeof baseCls === "function" && baseCls(u)) || u.cls || ex.cls || u.role || null;
  } catch (e) {
    cls = u.cls || ex.cls || u.role || null;
  }
  if (cls) t.add("clase:" + cls);
  if (u.trade && u.trade !== "none") t.add("oficio:" + u.trade);
  if (raza === "elemental") t.add("elem:" + (u.element || "fuego"));
  if (u.leader) t.add("rol:lider");
  if (u.img === "custom") t.add("rol:jugadora");
  const canon = !!VMENTE[u.name];
  t.add(canon ? "rol:canon" : "rol:reclutada");
  if (canon) t.add("n:" + u.name);
  const mente = VMENTE[u.name] || [].concat(_VMENTE_PERS[u.pers] || ["curiosidad"], _VMENTE_CLS[cls] || []);
  mente.forEach((m) => t.add("mente:" + m));
  (VTAGS_EXTRA[u.name] || []).forEach((x) => t.add(x));
  return t;
}
/** ¿El personaje tiene TODOS estos tags? (lista vacía = cualquiera) */
const vTieneTags = (set, req) => !req || req.every((x) => set.has(x));

/* ---------- 2. FICHAS PROPIAS PARA TODOS (adiós a PF._ compartida) ---------- */
const _VF = {
  hogar: {
    h: ["remendar ropa vieja junto al fuego", "cuidar una huerta de macetas", "contar historias de su pueblo"],
    d: ["tener una casa con puerta propia", "ver el campamento convertido en aldea", "sentarse a una mesa sin mirar el horizonte"],
    f: ["quedarse sin lugar al que volver", "que el grupo se disuelva", "no tener nadie que la espere"],
  },
  orgullo: {
    h: ["afilar sus armas hasta que brillen", "ganar apuestas de puntería", "practicar posturas frente al espejo de agua"],
    d: ["que su nombre se cante en tabernas lejanas", "no deberle nada a nadie", "ser recordada como la mejor"],
    f: ["que la vean fallar", "ser una más del montón", "depender de otra persona"],
  },
  curiosidad: {
    h: ["dibujar mapas de lugares que no conoce", "desarmar cosas para ver cómo andan", "coleccionar piedras raras"],
    d: ["leer todos los libros del mundo", "ver qué hay al otro lado de las montañas", "entender por qué cayó el viejo reino"],
    f: ["que algo importante siga siendo un misterio", "quedarse sin preguntas", "descubrir algo que no debía saberse"],
  },
  soledad: {
    h: ["escribir cartas que nunca manda", "mirar el fuego sin hablar", "caminar sola antes del amanecer"],
    d: ["encontrar a alguien que no se vaya", "que alguien la busque sin que lo pida", "dejar de sentirse de paso"],
    f: ["que descubran que le cuesta hablar", "ser una carga", "quedarse sola de verdad"],
  },
  libertad: {
    h: ["trepar a los techos más altos", "abrir cerraduras por puro placer", "caminar descalza por caminos nuevos"],
    d: ["no obedecer a nadie nunca más", "tener un camino sin dueño", "poder irse cuando quiera"],
    f: ["que la encierren otra vez", "deberle la vida a alguien", "acostumbrarse a quedarse"],
  },
  curar: {
    h: ["juntar hierbas al amanecer", "ordenar vendas y frascos", "aprender nombres de dolencias"],
    d: ["que ninguna herida vuelva a ser mortal", "abrir un refugio para los que no tienen a nadie", "que nadie más se quede sin ayuda"],
    f: ["llegar tarde a una cama", "que su magia no alcance", "perder a quien cura"],
  },
  deber: {
    h: ["revisar las guardias dos veces", "ordenar el equipo del grupo", "cumplir las promesas chicas"],
    d: ["cumplir su juramento hasta el final", "dejar un camino más seguro que el que encontró", "que su palabra valga"],
    f: ["romper una promesa", "fallarle a quien confió", "que su deber la deje sola"],
  },
  competir: {
    h: ["retar a cualquiera a lo que sea", "entrenar hasta quedar sin aire", "llevar la cuenta de sus victorias"],
    d: ["ganar el torneo que todos recuerdan", "que todas la miren ganar", "tener un rival que valga la pena"],
    f: ["quedarse quieta mientras otras pelean", "perder frente a quien no respeta", "que nadie quiera retarla"],
  },
  memoria: {
    h: ["repasar nombres de gente que ya no está", "guardar objetos viejos", "mirar el cielo buscando constelaciones olvidadas"],
    d: ["recordar quién fue antes de todo esto", "que alguien conserve su historia", "volver a un lugar que ya no existe"],
    f: ["olvidar una cara", "que nadie la recuerde", "descubrir que lo que recuerda es mentira"],
  },
  ambicion: {
    h: ["calcular cuánto vale cada cosa", "estudiar a los que mandan", "hacer planes en la arena con un palo"],
    d: ["tener poder para que nadie mande sobre ella", "dirigir algo más grande que este grupo", "sentarse donde hoy se sientan otros"],
    f: ["terminar siendo peón de alguien", "quedarse sin recursos", "que su plan salga mal por culpa ajena"],
  },
  humor: {
    h: ["inventar apodos para los enemigos", "contar chistes malos a propósito", "imitar voces de los demás"],
    d: ["reírse de todo esto desde una taberna lejos de acá", "hacer reír a alguien en el peor día", "que la guerra se acabe con una carcajada"],
    f: ["que se acaben los motivos para reír", "que su humor sea lo único que tiene", "quedarse callada cuando importe"],
  },
  culpa: {
    h: ["lavar vendas aunque ya estén limpias", "rezar por los que no pudo salvar", "ayudar sin que nadie se entere"],
    d: ["ser perdonada por alguien que ya no está", "llegar a tiempo, una sola vez", "dejar de cargar con lo que pasó"],
    f: ["repetir el mismo error", "que descubran lo que hizo", "no merecer a quienes la rodean"],
  },
  sed: {
    h: ["mirar la noche sin pestañear", "contar latidos ajenos sin querer", "beber agua turbia como penitencia"],
    d: ["dormir sin escuchar el hambre", "volver a tener un día entero para sí", "que la sed no decida por ella"],
    f: ["perder el control frente a quien aprecia", "que la teman", "volverse lo que más teme"],
  },
  hambre_ajena: {
    h: ["repartir raciones a escondidas", "guardar pan para quien llega tarde", "calcular las provisiones de memoria"],
    d: ["ver a todas comer hasta quedar llenas", "levantar un granero que no se vacíe", "que nadie pase hambre en su guardia"],
    f: ["ver a alguien pasar necesidad", "quedarse sin comida para repartir", "llegar tarde con la olla"],
  },
  mar: {
    h: ["escuchar caracolas y juntar conchas", "dibujar olas en los márgenes", "preguntar por el mar a todos los viajeros"],
    d: ["ver el mar con los ojos abiertos", "viajar en un barco que no se hunda", "vivir cerca de la costa"],
    f: ["no verlo nunca", "que sea distinto a los mapas", "que se lo quiten antes de llegar"],
  },
  fe: {
    h: ["rezar de pie frente al amanecer", "pulir símbolos sagrados", "recitar versos viejos en voz baja"],
    d: ["que su fe resista hasta el último día", "encontrar una causa que no le pida mentir", "ser digna de lo que cree"],
    f: ["dudar de lo que juró", "que la fe sea una excusa", "descubrir que nadie la escuchaba"],
  },
  duda: {
    h: ["rehacer un plan cuatro veces", "pedir opinión antes de decidir", "tachar y volver a escribir"],
    d: ["tomar una decisión sin arrepentirse", "estar segura de algo, aunque sea una vez", "que alguien confíe sin pedir razones"],
    f: ["equivocarse delante de todos", "que su duda cueste una vida", "decidir mal por miedo"],
  },
};
const _VT = {
  bueno: ["Con calma.", "Gracias.", "Está bien."],
  amable: ["Oh, claro.", "¡Qué lindo!", "Ay, sí."],
  neutral: ["Mm.", "Ajá.", "Ya veo."],
  timido: ["Eh… sí.", "Bueno…", "Eh, perdón."],
  agresivo: ["¡Ja!", "¡Vamos!", "Pff."],
  malo: ["Qué lástima.", "Interesante.", "Hmpf."],
  cruel: ["Hm.", "Pobre ingenua.", "Cómo no."],
};
const _vh = (s) => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7) >>> 0;

/** Si el personaje no tiene ficha propia (PF), le arma una única con sus tags. */
function vFichaEnsure(u) {
  if (!u || u.team || typeof PF === "undefined" || PF[u.name]) return;
  const tg = vTags(u),
    mentes = [...tg].filter((x) => x.startsWith("mente:")).map((x) => x.slice(6)),
    h = _vh(u.name);
  const pick = (campo, k) => {
    const m = mentes[(h + k) % mentes.length] || "curiosidad";
    const pool = (_VF[m] || _VF.curiosidad)[campo];
    return pool[(h >>> (k + 1)) % pool.length];
  };
  const pool = _VT[u.pers] || _VT.neutral;
  PF[u.name] = { h: pick("h", 0), d: pick("d", 1), f: pick("f", 2), t: pool[h % pool.length] };
}

/* ---------- 3. GUIONES ----------
 * Formato: { id, tipo:"charla"|"amistad"|"prej", banda:[0,1,2] (0 = Conocidas/Amigas, 1 = Cercanas/Inseparables,
 *            2 = Compañeras de ceniza/Pacto), par:["A","B"]  O  a:[tags], b:[tags], l:[[quién(0/1), texto, gesto, emoción], …] }
 * En el texto: {A} {B} nombres · {ra} {rb} razas · {Ah} {Ad} {Af} {At} / {Bh} {Bd} {Bf} {Bt} fichas · @0 @1 = a/o de cada una. */
const VGUIONES = [
  /* ===== Parejas canónicas (escritos para ESA pareja) ===== */
  {
    id: "kara-brunna-mesa", tipo: "charla", banda: [0, 1], par: ["Kara", "Brunna"],
    l: [
      [0, "Brunna, ¿ese guiso es lo que huele a todo el campamento? Me rugió la panza desde la torre.", "bob", "♪"],
      [1, "Si preguntás así, te sirvo el primer plato. Pero lo comés sentada, no parada mirando la olla.", "lean"],
      [0, "Ja. Es que sueño con una fortaleza donde nadie pase hambre. Cuando huelo esto, me acuerdo de por qué.", "step"],
      [1, "Yo sueño con una mesa larga. No con muros: con una mesa. Y que todas lleguen a tiempo.", "droop", "…"],
      [0, "Los muros los hago yo. Vos hacé la mesa, y yo me encargo de que nadie la rompa.", "hop", "!"],
      [1, "Trato justo. Aunque cuidado: te voy a hacer lavar las ollas.", "bob", "♪"],
      [0, "Lavo todas. Pero la próxima vez dejame probar la sopa antes de que se enfríe.", "shake"],
      [1, "Si te sentás a esperar como corresponde, te guardo un cucharón extra.", "lean", "♥"],
    ],
  },
  {
    id: "sera-vesper-infusion", tipo: "charla", banda: [0, 1], par: ["Sera", "Vesper"],
    l: [
      [0, "Vesper, te preparé una infusión de manzanilla y miel. No tiene nada raro, lo juro.", "step", "♪"],
      [1, "No me asusta que tenga algo raro. Me asusta que sea tan amable. Dime qué quieres.", "away", "…"],
      [0, "Nada. Te vi mirando la noche otra vez y pensé que quizás ayudaba a calmar la sed.", "lean"],
      [1, "…Nadie me había ofrecido algo caliente sin pedir algo a cambio. Es una costumbre incómoda.", "droop", "…"],
      [0, "Si no te gusta, no pasa nada. Pero si te gusta, puedo hacer más con otras hierbas.", "bob", "♪"],
      [1, "Está dulce. Demasiado. Y aun así… me alivia. No se lo cuentes a nadie.", "lean", "♪"],
      [0, "Será nuestro secreto. A cambio, si la sed se pone fea, avisame. Yo no me asusto fácil.", "step", "!"],
      [1, "Veremos. Gracias, Sera. Y no me llames 'Vesper' tan suave, me hace pensar que pides disculpas.", "away", "♥"],
    ],
  },
  {
    id: "isolde-vesper-juramento", tipo: "charla", banda: [0, 1], par: ["Isolde", "Vesper"],
    l: [
      [0, "Vesper. Tengo una pregunta y prefiero hacerla de frente. ¿Qué eres para ti misma?", "step", "…"],
      [1, "Qué pregunta tan de espadachina. Soy lo que ves: una demonio que pelea del mismo lado que tú. Por ahora.", "away"],
      [0, "Hice un juramento contra lo que tú eres. Y aun así te cubro la espalda. No sé cuál de las dos cosas está mal.", "droop", "…"],
      [1, "Ninguna. O las dos. Los juramentos se escribieron antes de conocerme.", "lean"],
      [0, "Quizá. Mi deber me pide desconfiar; mi vista me muestra que salvaste a Sera ayer.", "lean"],
      [1, "Esa parte no se la cuentes a nadie. Mi reputación depende de que me teman un poco.", "bob", "♪"],
      [0, "No prometo confiar todavía. Prometo juzgarte por lo que haces, no por lo que dice un libro.", "step", "!"],
      [1, "Es más de lo que me han dado en siglos. Acepto, Isolde.", "droop", "♥"],
    ],
  },
  {
    id: "zuri-ilvana-mapas", tipo: "charla", banda: [0, 1], par: ["Zuri", "Ilvana"],
    l: [
      [0, "Ilvana, ¿ese tomo tiene mapas? Me juego una runa a que tiene un mar dibujado.", "step", "?"],
      [1, "Tiene tres. Uno de ellos está mal, y tú, que sueñas con el agua, vas a notarlo antes que yo.", "lean"],
      [0, "Jeje. ¿Me dejas mirarlo? Prometo no tocar los bordes. Me lavé las manos.", "hop", "♪"],
      [1, "Aquí. Pero tienes que decirme qué ves, no solo mirar. Los libros callados son tumbas.", "bob"],
      [0, "Veo que las costas están pintadas con demasiado azul. El mar real nunca es tan limpio… creo.", "shake", "?"],
      [1, "¿Crees? Fascinante: una arquera que corrige a los cartógrafos sin haber visto el mar.", "lean", "♪"],
      [0, "Los mapas hablan. Los pescadores también. Eso lo aprendí tallando runas con las manos sucias.", "bob"],
      [1, "Quédate con el tomo esta noche. Mañana quiero que me cuentes cuál de los tres mares es el mentiroso.", "step", "!"],
    ],
  },
  {
    id: "kara-roxy-pulsos", tipo: "amistad", banda: [0, 1], par: ["Kara", "Roxy"],
    l: [
      [0, "Roxy, pulso. Ahora. Quien pierda lava las armas de las dos.", "step", "!"],
      [1, "¡Aceptado! Y aviso: hoy entrené hasta que no sentía los dedos, así que no te confíes.", "hop", "!"],
      [0, "Eso es trampa. Tendrías que haber descansado antes de retarme.", "shake"],
      [1, "Los torneos no avisan cuándo empiezan. Uno, dos…", "spin", "!"],
      [0, "…¡Ay! Me ganaste por un pelo. Revancha mañana.", "droop", "!"],
      [1, "Revancha mañana. Pero hoy me quedo con la gloria y vos con las armas.", "bob", "♪"],
      [0, "Las lavo. Pero cuando algún día pelees un torneo de verdad, quiero estar entre el público gritando tu nombre.", "lean", "♥"],
      [1, "Eso sí que no lo esperaba… gracias, Kara. Voy a ganar para que valga la pena.", "away", "♥"],
    ],
  },
  {
    id: "brunna-isolde-guardia", tipo: "charla", banda: [1, 2], par: ["Brunna", "Isolde"],
    l: [
      [0, "Isolde, te traje sopa. Hace tres noches que hacés la guardia sin comer en serio.", "step"],
      [1, "No tenía hambre. Tenía una guardia. Pero huele bien, lo admito.", "lean"],
      [0, "Los juramentos se cumplen con la panza llena. Sentate un momento, yo vigilo.", "bob", "♪"],
      [1, "No puedo. Si fallo una noche, todo lo que juré se vuelve un cuento.", "droop", "…"],
      [0, "No se vuelve cuento por comer. Se vuelve cuento cuando te quedás sola con él.", "lean"],
      [1, "…Hace tiempo que nadie me dice eso. Está bien. Cinco minutos.", "step", "♪"],
      [0, "Cinco minutos y una cucharada más. Mi regla es simple: nadie pasa hambre en mi turno.", "bob", "♥"],
      [1, "Entonces tomaré tu turno cuando duermas. A cambio, guardo tu olla de las demás.", "hop", "♥"],
    ],
  },
  {
    id: "sera-zuri-seria", tipo: "charla", banda: [0, 1], par: ["Sera", "Zuri"],
    l: [
      [0, "Zuri, ¿te molesta si me siento? Traje té de menta. Hoy se me cayó el frasco y tuve miedo de no tener qué ofrecerte.", "step"],
      [1, "Jeje. No me molesta. Es raro que alguien se siente a mi lado sin pedirme que dispare.", "bob", "♪"],
      [0, "Yo no te pediría eso. Preferiría saber qué tallas en esas piedritas.", "lean", "?"],
      [1, "Runas. Dicen que dan suerte. Yo les creo a medias… pero me hacen sentir que alguien me toma en serio.", "droop", "…"],
      [0, "Yo te tomo en serio. Tus flechas salvaron a media tropa, y tus runas me parecen preciosas.", "step", "♥"],
      [1, "Gracias, Sera. Hace falta que alguien lo diga en voz alta de vez en cuando.", "away", "♥"],
      [0, "Entonces lo diré seguido. Y tú me enseñas a tallar una para mi casa de curación.", "hop", "♪"],
      [1, "Trato hecho. Te la talla la que apunta mejor del campamento.", "bob", "♪"],
    ],
  },
  {
    id: "ilvana-isolde-ordenes", tipo: "charla", banda: [0, 1], par: ["Ilvana", "Isolde"],
    l: [
      [0, "Isolde. Una pregunta: ¿qué haces cuando tu juramento te pide algo que tu cabeza no comparte?", "lean", "?"],
      [1, "Lo cumplo y después lo discuto. En ese orden. Pero tú preguntas como si ya tuvieras la respuesta.", "step"],
      [0, "La tengo. Yo no obedezco primero. Nadie decide por mí. Y menos un papel viejo.", "shake"],
      [1, "Un juramento no es un papel. Es lo que me queda cuando no queda nada más.", "droop", "…"],
      [0, "Entonces tenemos algo en común: las dos vivimos protegiendo lo único que nos pertenece.", "away"],
      [1, "Eso es lo más amable que me has dicho. No lo arruines.", "bob", "♪"],
      [0, "No prometo no arruinarlo. Prometo corregirte cuando pierdas el tiempo con la mitad de las órdenes que recibes.", "lean", "♪"],
      [1, "Acepto. Siempre que me dejes citar tus tomos cuando discutamos.", "step", "!"],
    ],
  },
  {
    id: "kara-sera-manos", tipo: "charla", banda: [0, 1], par: ["Kara", "Sera"],
    l: [
      [0, "Sera, mirá mis manos. Rompen todo lo que tocan. Las tuyas, en cambio, arreglan.", "droop", "…"],
      [1, "Las tuyas protegen. Si no rompieras lo que viene a lastimarnos, no habría nadie a quien curar.", "step"],
      [0, "Eso suena a consuelo. Me da miedo convertirme en alguien que solo sabe romper.", "lean", "…"],
      [1, "Yo llego tarde a veces. Y me da miedo no poder salvar a alguien. Tampoco soy tan distinta.", "droop", "…"],
      [0, "¿Cuántas veces llegaste tarde? Porque yo no recuerdo ninguna.", "shake", "?"],
      [1, "Una. Y bastó para que no la olvide.", "away", "…"],
      [0, "Entonces la próxima vez me avisás y llego yo antes. Rompo la puerta si hace falta.", "hop", "!"],
      [1, "Gracias, Kara. Y cuando tus manos duelan después de pelear, las curo yo.", "step", "♥"],
    ],
  },
  {
    id: "roxy-vesper-noche", tipo: "amistad", banda: [0, 1], par: ["Roxy", "Vesper"],
    l: [
      [0, "Vesper, ¿qué hacés despierta a esta hora? Yo entreno porque me da el cuerpo, pero vos solo mirás.", "step", "?"],
      [1, "La noche me conoce. Es el único momento en que nadie me pide nada.", "away"],
      [0, "Tengo una idea: te enseño un golpe y vos me enseñás a mirar sin pestañear.", "hop", "!"],
      [1, "Sería la peor clase de la historia. Pero acepto. Muéstrame.", "lean", "♪"],
      [0, "Pies separados, rodilla suelta y… ¡no, así no, el brazo no! ¡Auch!", "shake", "!"],
      [1, "Jajá. Ni siquiera con siglos de práctica se me ocurriría golpearte tan mal.", "bob", "♪"],
      [0, "Ahora te toca a vos. ¿Cómo hago para no pestañear?", "step", "?"],
      [1, "No parpadees. No pienses. Solo escucha cómo respira lo que te rodea. Eso aprendí.", "lean", "♥"],
    ],
  },

  /* ===== Guiones por tags (para cualquiera que cumpla las condiciones; los usa UNA pareja) ===== */
  {
    id: "t-elfo-enano", tipo: "prej", banda: [0, 1], a: ["raza:elfo"], b: ["raza:enano"],
    l: [
      [0, "{B}, hay algo que dicen de tu gente en los bosques: que no sabe ceder. Y aun así peleás a mi lado.", "step", "…"],
      [1, "Y mi gente dice de la tuya que mira desde arriba. No lo vi hoy. Quizá lo exageran los dos bandos.", "lean"],
      [0, "Quizá. Soy {ra}; vos {rb}. Pero la flecha que me cubrió la espalda era tuya.", "droop"],
      [1, "No hace falta que me caigas bien para cubrirte. Pero reconozco el oficio cuando lo veo.", "bob"],
      [0, "Eso me alcanza por ahora. {At}", "step"],
      [1, "Y a mí. {Bt}", "bob", "♪"],
    ],
  },
  {
    id: "t-humano-orco", tipo: "prej", banda: [0, 1], a: ["raza:humano"], b: ["raza:orco"],
    l: [
      [0, "{B}. En mi pueblo decían que {rbP} no conocían la palabra de honor. Hoy vi que no mienten.", "step", "…"],
      [1, "Y en el mío decían que {raP} cambiaban de bando con el viento. Tú te quedaste.", "lean"],
      [0, "Me quedé porque hubo alguien que me pidió ayuda y la dio primero. Eso vale más que el nombre.", "droop"],
      [1, "Hablas bien para alguien de piel tan blanda. Prefiero eso a que te hagas la dura.", "bob", "♪"],
      [0, "Trato: yo no te juzgo por colmillos, y vos no me juzgas por la espada.", "step", "!"],
      [1, "Hecho. Pero la próxima vez peleas en la fila de adelante.", "hop", "!"],
    ],
  },
  {
    id: "t-timido-agresivo", tipo: "charla", banda: [0, 1], a: ["pers:timido"], b: ["pers:agresivo"],
    l: [
      [0, "E-eh… {B}. Perdón si molesto. Quería agradecerte por cubrirme antes. Yo no… no sé hablar bien.", "droop", "…"],
      [1, "¡Ja! No me agradezcas, me tocó. Pero hablás bien, solo que despacio. Eso no es un defecto.", "bob", "♪"],
      [0, "Cuesta decirlo, pero me da miedo que la gente me tome por débil.", "lean", "…"],
      [1, "A mí me da miedo que me tomen por alguien que solo grita. Somos un buen par de equivocadas.", "shake"],
      [0, "¿Entonces… podríamos entrenar juntas? A mi ritmo?", "step", "?"],
      [1, "¡Claro! Y si te cansás, avisás y bajo la velocidad. Soy impaciente, no tonta.", "hop", "♪"],
    ],
  },
  {
    id: "t-demonio-humano", tipo: "prej", banda: [0, 1], a: ["raza:demonio"], b: ["raza:humano"],
    l: [
      [0, "Me miras como si esperaras que sacara colmillos, {B}. Ya lo hicieron otros {rbP} antes.", "away", "…"],
      [1, "No espero nada. Solo… nunca estuve cerca de una {ra}. Me enseñaron cosas que no me gustan.", "lean"],
      [0, "Lo que te enseñaron era para asustarte. Lo que ves ahora es una que pelea de tu lado.", "step"],
      [1, "Entonces lo que veo vale más que lo que oí. Te daré la oportunidad.", "bob", "♪"],
      [0, "Es lo más amable que me han dicho en mucho tiempo. No lo desperdicies.", "droop", "♥"],
    ],
  },
  {
    id: "t-renacido", tipo: "charla", banda: [0, 1], a: ["raza:renacido"], b: [],
    l: [
      [0, "{B}, ¿alguna vez tuviste que recordar quién fuiste? A mí se me cae a pedazos.", "droop", "…"],
      [1, "No así. Pero te escucho. Cuéntame lo que recuerdes, aunque sea poco.", "lean"],
      [0, "Recuerdo una voz. {Ah} era lo que hacía antes. Lo demás se borró.", "away", "…"],
      [1, "Entonces empezamos por eso. {Ah} suena a algo que valía la pena.", "step", "♪"],
      [0, "Gracias. Es raro que alguien trate mi pasado como algo que importa y no como algo roto.", "droop", "♥"],
      [1, "Todos tenemos algo roto. El tuyo se nota más, nada más.", "bob", "♪"],
    ],
  },
  {
    id: "t-petra-enano", tipo: "charla", banda: [0, 1], a: ["raza:petra"], b: ["raza:enano"],
    l: [
      [0, "{B}, tu gente trabaja la piedra. La mía nace de ella. Hay algo que nos une, aunque no lo hayamos hablado.", "lean"],
      [1, "Algo hay. Mi martillo respeta a la roca y tú caminás como si la roca te respetara a vos.", "bob", "♪"],
      [0, "Quizá nos respetamos mutuamente. Dime qué sientes cuando golpeas una veta vacía.", "step", "?"],
      [1, "Silencio. Como si la piedra dijera 'todavía no'. ¿Y a vos qué te dice la tuya?", "lean"],
      [0, "Que sigo en construcción. Como el resto.", "droop", "♥"],
    ],
  },
  {
    id: "t-fuego-hielo", tipo: "charla", banda: [0, 1], a: ["elem:fuego"], b: ["elem:hielo"],
    l: [
      [0, "{B}. Cada vez que me acerco siento un frío que no es tuyo. Es mío, pero reacciona a ti.", "lean", "…"],
      [1, "Lo mismo. Mi hielo se quiebra a tu lado y no sé si me molesta o me gusta.", "shake", "?"],
      [0, "Quizá ninguna de las dos: es solo equilibrio. Contigo respiro distinto.", "step", "♪"],
      [1, "Entonces no nos alejemos. Aprendamos a convivir con el vapor.", "bob", "♪"],
    ],
  },
  {
    id: "t-libertad-deber", tipo: "charla", banda: [0, 1], a: ["mente:libertad"], b: ["mente:deber"],
    l: [
      [0, "{B}, ¿nunca te cansa hacerlo todo por obligación? Yo me ahogaría.", "lean", "?"],
      [1, "Me da forma. Si nadie me dijera qué hacer, ¿qué sería? Supongo que {Bd} no se logra sin disciplina.", "step"],
      [0, "Lo mío es lo contrario: {Ad}. Pero reconozco que sin vos nadie guardaría el campamento mientras me escapo.", "bob", "♪"],
      [1, "Entonces nos necesitamos. Yo sostengo; vos te movés.", "lean"],
      [0, "Trato: yo te cuento qué hay detrás de cada colina, y vos me cuidás la vuelta.", "hop", "♪"],
      [1, "Aceptado. Cuenta con eso.", "step", "♥"],
    ],
  },
  {
    id: "t-curandera-sed", tipo: "charla", banda: [0, 1], a: ["clase:curandera"], b: ["mente:sed"],
    l: [
      [0, "{B}, noto cómo te sujetas el brazo cuando alguien sangra. No te voy a juzgar.", "lean"],
      [1, "Lo notas. Eres peligrosa para mi orgullo.", "away", "…"],
      [0, "Solo atenta. Si necesitas algo que te calme, tengo infusiones y manos que no se asustan.", "step", "♪"],
      [1, "Hmm. Acepto el té. Lo demás… lo dejo en tus manos.", "droop", "♥"],
    ],
  },
  {
    id: "t-m-f", tipo: "charla", banda: [0, 1], a: ["sexo:m"], b: ["sexo:f", "rol:canon"],
    l: [
      [0, "{B}, perdón si te incomodo. Soy el único hombre del campamento y a veces no sé dónde sentarme.", "droop", "…"],
      [1, "Sentate donde quieras. Acá nadie muerde, salvo en el pulso. {Bt}", "bob", "♪"],
      [0, "Me alegra. Temía ser el raro. {Ah} me distrae de pensarlo.", "lean"],
      [1, "Raro es lo normal en este grupo. Quedate cerca del fuego y contame de {Ad}.", "step", "!"],
    ],
  },
];

/* ---------- 4. COMPOSITOR (cuando no queda un guion escrito libre: arma uno único con las dos fichas) ----------
 * Cada línea elegida se registra en HIST.vinc.lineas con la pareja que la usó; otra pareja ya no la recibe
 * mientras queden variantes sin usar. Los textos con fichas ({Ah}, {Bd}…) además cambian con cada personaje. */
const _VOPEN = {
  bueno: ["¿Puedo sentarme un rato con vos?", "Tengo un momento libre. ¿Te molesta que hablemos?", "Vi que no estabas haciendo nada importante. ¿Charlamos?", "Me quedé pensando en la batalla de hoy. ¿Me acompañás un poco?"],
  amable: ["¡Ey, {B}! Te guardé un lugar junto al fuego.", "¿Querés compañía o preferís silencio?", "{B}, ¿te traigo algo caliente mientras hablamos?", "Me dio ganas de saber cómo estás. ¿Tenés un rato?"],
  neutral: ["{B}, ¿charlamos? Hoy hubo menos ruido que de costumbre.", "No hablamos mucho todavía. Me pareció buena noche para eso.", "Estoy sin sueño. ¿Y vos?", "Siempre te veo callad@1. ¿Estás bien?"],
  timido: ["Eh… {B}. Si estás ocupad@1, me voy.", "Perdón por interrumpir. ¿Puedo quedarme un ratito?", "No sé si es buen momento, pero… ¿podemos hablar?", "Llevo un rato juntando valor para venir. Hola, {B}."],
  agresivo: ["{B}. Sentate. Tengo ganas de saber de qué estás hecha.", "¡Eh, {B}! No me mires así, solo quiero charlar.", "Dejá lo que estés haciendo; esto es más interesante.", "Hoy peleaste bien. Ahora veamos si hablás igual."],
  malo: ["{B}, qué casualidad que estemos solas. Algo quiero saber.", "Siéntate, {B}. Me intriga qué hay detrás de tu cara.", "Tengo una curiosidad y tú eres quien puede resolverla.", "Dime, {B}: ¿qué buscas realmente en este grupo?"],
  cruel: ["{B}. Tienes algo que me interesa. No te asustes.", "Hablemos, {B}. Prometo no morder. Todavía.", "Observo a todos. A ti más que al resto. ¿Sabes por qué?", "Siéntate. No suelo pedirlo dos veces."],
};
const _VRESP = {
  bueno: ["Claro, sentate. Me viene bien la compañía.", "Con gusto. Dime.", "Está bien. Hoy no tengo apuro.", "Me alegra que vinieras."],
  amable: ["¡Cómo no! Contame todo.", "Me alegra que lo preguntes.", "Sí, sentate. Hay lugar para dos.", "¡Qué bueno que viniste!"],
  neutral: ["Dale. Yo tampoco tengo mucho que hacer.", "Está bien. ¿Por dónde empezamos?", "Puede ser. Hoy el silencio pesaba.", "Bueno. Escucho."],
  timido: ["Eh… sí. Si querés.", "Está bien… me cuesta empezar, pero lo intento.", "Ah, hola. Sí, no hay problema.", "Claro… no esperaba que vinieras."],
  agresivo: ["¡Ja! Después de lo de hoy, charlar es poco.", "Dale, pero rápido. Me esperan las armas.", "Mirá quién se anima. Sentate, entonces.", "Si es una pelea de palabras, acepto."],
  malo: ["Tienes agallas. Habla.", "Qué curioso. Adelante.", "Depende de lo que quieras saber.", "Interesante. Te escucho."],
  cruel: ["Mmm. Habla, pero sin rodeos.", "Lo permito. Esta vez.", "Si me aburres, me voy.", "Atrévete."],
};
const _VHA = [
  "Cuando no peleo, me dedico a {Ah}. Es lo único que me hace sentir en casa.",
  "Mi truco para no volverme loc@0 es {Ah}. No suena a mucho, pero funciona.",
  "En los ratos libres me gusta {Ah}. Nadie lo sabe todavía.",
  "Hay algo que hago a escondidas: {Ah}. Me despeja la cabeza.",
];
const _VHB = [
  "Yo prefiero {Bh}. Cada una se sostiene como puede. {Bt}",
  "Lo mío es {Bh}. A cada quien lo que le calma. {Bt}",
  "Me pasa igual con {Bh}. {Bt}",
  "Yo hago {Bh}, aunque nunca lo conté. {Bt}",
];
const _VAMI = [
  ["Se me ocurrió algo: {Ah}. ¿Te prendés? Prefiero hacerlo con alguien que no me deje sol@0.", "Me gusta. A cambio me acompañás con {Bh}, que a mí me ordena la cabeza."],
  ["¿Y si probamos {Ah} juntas? Siempre lo hago sol@0 y me aburro.", "Dale. Pero después me das una mano con {Bh}."],
  ["Hoy toca {Ah}. Tenés que venir, no acepto un no.", "Está bien, voy. Y mañana vos venís conmigo a {Bh}."],
];
const _VRAZA = {
  iguales: [
    "Las dos somos {raP}. Pensé que nos íbamos a entender más fácil.",
    "Que seamos del mismo pueblo, {raP} las dos, me hace sentir menos lejos de casa.",
    "Ser {ra} en este grupo es raro. Contigo es menos raro.",
  ],
  dist: [
    "Una {ra} y {rb} compartiendo fuego. Mi gente nunca lo hubiera creído.",
    "Siendo {ra} y {rb}, no esperaba que habláramos tanto.",
    "Dicen que {raP} y {rbP} no se mezclan. Mira nomás.",
  ],
};
const _VSUENO = [
  ["Mi sueño sigue siendo {Bd}. Pero antes me da miedo {Bf}.", "El mío es {Ad}. Y me da miedo {Af}. Nunca se lo dije a nadie."],
  ["Yo quiero {Bd}. Y a veces no duermo pensando en {Bf}.", "Yo, {Ad}. Mi pesadilla es {Af}. Qué par."],
  ["Si algún día logro {Bd}, quiero que estés cerca. Lo que más temo es {Bf}.", "Yo quiero {Ad}. Y temo {Af}. Es bueno decirlo en voz alta."],
];
const _VBANDA = {
  0: ["Dicen que quien comparte un fuego deja de ser extrañ@1. Veremos.", "Todavía no sé nada de vos, así que cuéntame lo que quieras.", "Me caés mejor de lo que esperaba. No lo repitas.", "Hay silencios que no pesan. Este es uno."],
  1: ["Me di cuenta de que ya no te busco con la mirada; sé dónde estás.", "Creo que me acostumbré a tu voz. Me da seguridad.", "Ya no me siento de paso. Cuando estás, esto parece un lugar.", "Con vos puedo bajar la guardia un poco. Un poco."],
  2: ["Si todo se acaba, quiero que me recuerdes así: junto a este fuego, riendo.", "No me imagino el campamento sin vos. Eso es nuevo para mí.", "Prometo que si caes, no caes sol@1.", "Antes peleaba por lo mío. Ahora también peleo por tu mañana."],
};
const _VCIERRE = {
  0: ["Gracias por la charla. Mañana seguimos.", "Fue más fácil de lo que pensé. Buenas noches.", "Hablemos más seguido, ¿sí?", "Ya me dio sueño. Descansá."],
  1: ["Gracias por escucharme, {B}. De verdad.", "Quedate un rato más, aunque no digamos nada.", "Me alegra que hayas venido, {B}.", "Cuando quieras, acá estoy."],
  2: ["Que no se nos apague el fuego, {B}. Ni este ni el otro.", "Hasta que amanezca, y mucho después.", "Pase lo que pase mañana, esta noche fue nuestra.", "Cuídate, {B}. Yo te cuido la espalda."],
};

/** Compone un guion único con las fichas y los tags de ambas. Cada pareja arma uno distinto. */
function vComponer(tipo, a, b, banda, semilla, pk, st) {
  const pa = a.pers || "neutral",
    pb = b.pers || "neutral",
    ta = vTags(a),
    tb = vTags(b),
    ra = [...ta].find((q) => q.startsWith("raza:")),
    rb = [...tb].find((q) => q.startsWith("raza:"));
  st.lineas = st.lineas || {};
  const sel = (arr, k) => {
    const key = (t) => (Array.isArray(t) ? t[0] : t);
    const libres = arr.filter((t) => !st.lineas[key(t)] || st.lineas[key(t)] === pk),
      pool = libres.length ? libres : arr,
      t = pool[(semilla + k) % pool.length];
    st.lineas[key(t)] = pk;
    return t;
  };
  const L = [];
  L.push([0, sel(_VOPEN[pa] || _VOPEN.neutral, 0), "step"]);
  L.push([1, sel(_VRESP[pb] || _VRESP.neutral, 1), "lean"]);
  if (tipo === "amistad") {
    const m = sel(_VAMI, 2);
    L.push([0, m[0], "hop", "!"]);
    L.push([1, m[1], "bob", "♪"]);
  } else {
    L.push([0, sel(_VHA, 2), "lean"]);
    L.push([1, sel(_VHB, 3), "bob", "♪"]);
  }
  L.push([0, sel(ra === rb ? _VRAZA.iguales : _VRAZA.dist, 4), "away"]);
  if (banda >= 1) {
    const m = sel(_VSUENO, 5);
    L.push([1, m[0], "droop", "…"]);
    L.push([0, m[1], "lean", "…"]);
  }
  L.push([1, sel(_VBANDA[Math.min(2, banda)], 6), "lean", banda >= 1 ? "♥" : "♪"]);
  L.push([0, sel(_VCIERRE[Math.min(2, banda)], 7), "hop", banda >= 1 ? "♥" : "♪"]);
  return L;
}

/* ---------- 5. SELECCIÓN ---------- */
function vEstado() {
  if (typeof HIST === "undefined" || !HIST) return { usados: {}, vistas: {}, compuestas: 0 };
  if (!HIST.vinc) HIST.vinc = { usados: {}, vistas: {}, compuestas: 0 };
  return HIST.vinc;
}
const _vBanda = (L) => (L <= 1 ? 0 : L <= 3 ? 1 : 2);

/** Reemplaza {A}, {Bh}, @0…; los índices del guion siempre son 0 = quien habla primero. */
function vTexto(t, a, b, quien) {
  const x = PF[a.name] || PF._,
    y = PF[b.name] || PF._;
  /* raza en singular según el sexo de la persona; plural simple */
  const rn = (u) => {
    const T = u.fem === false ? (typeof RN !== "undefined" ? RN : {}) : typeof RNF !== "undefined" ? RNF : {},
      n = T[u.race] || (typeof RN !== "undefined" && RN[u.race]) || u.race || "persona";
    return (u.fem === false ? n.split("/")[0] : n.split("/").pop()).trim().toLowerCase();
  };
  const rp = (u) => {
    const n = rn(u);
    return /\bpez$/.test(n) ? n : /l$/.test(n) ? n + "es" : n + "s";
  };
  const m = {
    A: a.name, B: b.name, ra: rn(a), rb: rn(b), raP: rp(a), rbP: rp(b),
    Ah: x.h, Ad: x.d, Af: x.f, At: x.t, Bh: y.h, Bd: y.d, Bf: y.f, Bt: y.t,
  };
  let s = String(t).replace(/\{(\w+)\}/g, (_, k) => (m[k] !== undefined ? m[k] : "{" + k + "}"));
  s = s.replace(/@0/g, a.fem === false ? "o" : "a").replace(/@1/g, b.fem === false ? "o" : "a");
  try {
    if (typeof gtxt === "function") s = gtxt(s, quien === 1 ? b : a, quien === 1 ? a : b);
  } catch (e) {}
  return s;
}
function vMaterializar(l, a, b, flip) {
  const U0 = flip ? b : a, // quien hace de "0" en el guion
    U1 = flip ? a : b;
  return l.map(([q, t, g, e]) => {
    const w = q < 0 ? q : flip ? 1 - q : q; // índice real para vnPlay (0 = a, 1 = b); -9 = corte a negro
    const lin = [w, vTexto(t, U0, U1, q), g || "bob"];
    if (e) lin.push(e);
    return lin;
  });
}
/** Devuelve las líneas de la escena para esta pareja, o null si no hay nada propio. */
function vGuion(tipo, a, b, L) {
  vFichaEnsure(a);
  vFichaEnsure(b);
  const st = vEstado(),
    pk = typeof bk === "function" ? bk(a, b) : [a.name, b.name].sort().join("|"),
    banda = _vBanda(L),
    ta = vTags(a),
    tb = vTags(b),
    prej = typeof prejPair === "function" && bl(a, b) <= 0 && prejPair(a, b) < 0;
  const vistas = st.vistas[pk] || (st.vistas[pk] = []);
  const cand = [];
  VGUIONES.forEach((s) => {
    if (tipo === "prej" ? s.tipo !== "prej" : s.tipo !== tipo && !(s.tipo === "prej" && prej)) return;
    if (s.banda && !s.banda.includes(banda) && !(s.par && s.banda.some((q) => q <= banda))) return;
    if (vistas.includes(s.id)) return;
    if (s.req && !vistas.includes(s.req)) return; // escena que exige haber visto otra antes
    if (st.usados[s.id] && st.usados[s.id] !== pk) return; // lo vio otra pareja
    let flip = null,
      esp = 0;
    if (s.par) {
      if (s.par[0] === a.name && s.par[1] === b.name) flip = false;
      else if (s.par[0] === b.name && s.par[1] === a.name) flip = true;
      esp = 100 + Math.min.apply(null, s.banda || [0]); // las más profundas pasan primero
    } else {
      if (vTieneTags(ta, s.a) && vTieneTags(tb, s.b)) flip = false;
      else if (vTieneTags(tb, s.a) && vTieneTags(ta, s.b)) flip = true;
      esp = (s.a || []).length + (s.b || []).length;
    }
    if (flip === null) return;
    cand.push({ s, flip, esp });
  });
  if (cand.length) {
    cand.sort((p, q) => q.esp - p.esp);
    const top = cand.filter((c) => c.esp === cand[0].esp),
      elegido = top[_vh(pk + ":" + vistas.length) % top.length];
    vistas.push(elegido.s.id);
    st.usados[elegido.s.id] = pk;
    return vMaterializar(elegido.s.l, a, b, elegido.flip);
  }
  if (tipo === "prej") return null; // sin guion de prejuicio propio: sirve vnPrej de siempre
  // Compositor: único por pareja y por visita
  const n = (st.compuestas = (st.compuestas || 0) + 1),
    semilla = _vh(pk) + vistas.length + n,
    L2 = vComponer(tipo === "prej" ? "charla" : tipo, a, b, banda, semilla, pk, st);
  vistas.push("compuesta-" + n);
  return vMaterializar(L2, a, b, false);
}

/* ---------- 6. ENGANCHE: reemplaza vnCharla / vnAmistad (si falla algo, usa el viejo) ---------- */
const _vnCharlaV111 = vnCharla,
  _vnAmistadV111 = vnAmistad;
vnCharla = function (a, b, L) {
  try {
    const r = vGuion(typeof prejPair === "function" && bl(a, b) <= 0 && prejPair(a, b) < 0 ? "prej" : "charla", a, b, L);
    if (r && r.length) return r;
  } catch (e) {
    console.warn("vinculos: charla vieja por error", e);
  }
  return _vnCharlaV111(a, b, L);
};
vnAmistad = function (a, b, L) {
  try {
    const r = vGuion("amistad", a, b, L);
    if (r && r.length) return r;
  } catch (e) {
    console.warn("vinculos: amistad vieja por error", e);
  }
  return _vnAmistadV111(a, b, L);
};
