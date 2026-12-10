/* ============================================================================
 * juego-33-vinculos-profundos.js  ·  Segunda charla de cada pareja canónica (v112)
 * Una por pareja (28), banda [1,2]: aparecen cuando el vínculo ya es Cercanas o más, y tienen
 * prioridad sobre las del primer encuentro. Las que antes eran "charla" acá son "amistad" (botón
 * Reforzar amistad) y al revés, para que los dos botones tengan contenido propio.
 * Voces: Kara, Sera, Brunna, Roxy y Zuri de "vos"; Isolde, Vesper e Ilvana de "tú".
 * ============================================================================ */
VGUIONES.push(
  {
    id: "p2-kara-brunna", tipo: "amistad", banda: [1, 2], par: ["Kara", "Brunna"],
    l: [
      [0, "Brunna, enseñame a cocinar. Hoy. Aunque sea un huevo.", "step", "!"],
      [1, "¿Vos? ¿La que rompe puertas? Cuidado que el huevo es más delicado.", "bob", "♪"],
      [0, "Lo agarro con dos dedos. Mirá… ay, se me aplastó.", "shake"],
      [1, "Jajaja. Con suavidad, Kara: la cáscara no es un enemigo.", "lean", "♪"],
      [0, "Todo me parece un enemigo hasta que me lo explican. Probemos otra vez.", "hop", "!"],
      [1, "Así, despacito. Ves, salió entero. Ahora lo comés vos.", "step", "♥"],
      [0, "Está raro… pero lo hice yo. Es la mejor comida que probé.", "away", "♥"],
    ],
  },
  {
    id: "p2-sera-vesper", tipo: "amistad", banda: [1, 2], par: ["Sera", "Vesper"],
    l: [
      [0, "Vesper, tenés la mano temblando. ¿Me dejás verla?", "step"],
      [1, "Es la sed. Pasa si me quedo mucho en silencio.", "away", "…"],
      [0, "Te preparé algo: caldo de hierbas con un poco de hierro. No sé si sirve, pero lo intenté.", "lean", "♪"],
      [1, "…Sirve más de lo que debería. ¿Por qué lo hiciste?", "droop"],
      [0, "Porque cuando alguien aguanta solo, yo me sobresalto. Prefiero ayudar un poco, aunque sea torpe.", "bob", "♥"],
      [1, "No eres torpe, Sera. Eres la primera que no me trata como un riesgo.", "away", "♥"],
      [0, "Entonces seguimos así. Yo caldo, vos paciencia.", "hop", "♪"],
    ],
  },
  {
    id: "p2-isolde-vesper", tipo: "amistad", banda: [1, 2], par: ["Isolde", "Vesper"],
    l: [
      [0, "Vesper, hice guardia contigo anoche y no hablaste. ¿Te molestó mi compañía?", "step", "?"],
      [1, "Al contrario. Fue la primera vez en siglos que alguien vigiló junto a mí y no contra mí.", "droop", "♥"],
      [0, "Entonces dejaré de jurar contra lo que eres. Juro cuidar lo que haces.", "lean", "!"],
      [1, "Un juramento nuevo. Qué raro suena en tu boca, Isolde.", "away", "♪"],
      [0, "Raro, pero honesto. Los antiguos juramentos eran cómodos; este me cuesta y me gusta más.", "step"],
      [1, "Entonces acepto el peso. Y ofrezco el mío: cuando duermas, nadie se acerca a tu espalda.", "lean", "♥"],
    ],
  },
  {
    id: "p2-zuri-ilvana", tipo: "amistad", banda: [1, 2], par: ["Zuri", "Ilvana"],
    l: [
      [0, "Ilvana, ¿qué es ese rollo azul? Parece un… ¿mar?", "step", "?"],
      [1, "Lo es. Lo dibujé para ti, con la costa tal como la describen los marinos, no los cartógrafos.", "lean", "♪"],
      [0, "¿Para mí? Jeje… me tiemblan las manos. Nadie hizo nunca algo así por mí.", "droop", "♥"],
      [1, "Los mapas son para quien sueña con llegar. Tú sueñas mejor que nadie.", "bob"],
      [0, "Lo voy a guardar junto a mis runas. Cuando vea el mar de verdad, lo comparo.", "hop", "!"],
      [1, "Y me cuentas dónde me equivoqué. Acepto la corrección con gusto.", "step", "♥"],
    ],
  },
  {
    id: "p2-brunna-isolde", tipo: "amistad", banda: [1, 2], par: ["Brunna", "Isolde"],
    l: [
      [0, "Isolde, hoy cocinás vos. Sin discusiones.", "step", "!"],
      [1, "Nunca cociné. Mi vida fueron espadas y rezos.", "droop"],
      [0, "Mejor: empezás de cero. Cortá las cebollas, despacio, así.", "bob", "♪"],
      [1, "…Esto es más difícil que un duelo. Y huele a que voy a llorar.", "shake", "…"],
      [0, "Es la cebolla, Isolde. Todas lloramos con ella, hasta las caballeras.", "lean", "♪"],
      [1, "Está listo. Probémoslo juntas. Si sale mal, me culpo yo y vos te llevás el mérito del guiso.", "step", "♥"],
    ],
  },
  {
    id: "p2-sera-zuri", tipo: "amistad", banda: [1, 2], par: ["Sera", "Zuri"],
    l: [
      [0, "Zuri, ¡esta runa es preciosa! ¿Es para la casa de curación?", "hop", "♪"],
      [1, "Sí. Es una de protección y calma. La tallé pensando en vos.", "step", "♥"],
      [0, "La voy a colgar sobre la puerta. Cada persona que entre se va a sentir cuidada.", "lean", "♥"],
      [1, "Eso espero. Siempre me pareció que tus manos eran más fuertes que mis flechas.", "droop", "♪"],
      [0, "No es verdad. Pero lo aprecio. Entre las dos armamos un buen refugio.", "bob"],
      [1, "Un refugio con runa y té de menta. Me gusta cómo suena.", "step", "♥"],
    ],
  },
  {
    id: "p2-ilvana-isolde", tipo: "amistad", banda: [1, 2], par: ["Ilvana", "Isolde"],
    l: [
      [0, "Isolde, encontré un pasaje de tus escrituras que se contradice con el siguiente. ¿Quieres verlo?", "step", "?"],
      [1, "Dímelo con cuidado. Para mí esos textos son hogar.", "droop"],
      [0, "Lo sé. Por eso no lo pongo como burla: es una pregunta de estudio. Quizá hay un error de copista.", "lean"],
      [1, "…Eso tendría sentido. Los monjes copiaban de noche y con frío. Muéstramelo.", "step", "♪"],
      [0, "Aquí. Tu fe no se rompe por una línea mal copiada; se hace más precisa.", "bob", "♥"],
      [1, "Es la forma más amable en que me han corregido. Gracias, Ilvana.", "lean", "♥"],
    ],
  },
  {
    id: "p2-kara-sera", tipo: "amistad", banda: [1, 2], par: ["Kara", "Sera"],
    l: [
      [0, "Sera, me duele el hombro. No te asustes: es el dolor de siempre.", "droop"],
      [1, "Sentate. Con calma. Si querés, hacemos un trato: yo te curo sin retarte, vos me escuchás un rato.", "step", "♪"],
      [0, "¿Qué querés que escuche?", "lean", "?"],
      [1, "Que hoy pensé en vos antes de dormir. Me tranquilizó saber que estabas del otro lado de la pared.", "bob", "♥"],
      [0, "…Eso nunca me lo dijeron. Gracias. Yo también me duermo mejor con tu té cerca.", "away", "♥"],
      [1, "Entonces mañana otra taza. Quedate quieta, que termino.", "step", "♪"],
    ],
  },
  {
    id: "p2-kara-zuri", tipo: "amistad", banda: [1, 2], par: ["Kara", "Zuri"],
    l: [
      [0, "Zuri, probemos la puntería de nuevo. Prometí diez respiraciones.", "step", "!"],
      [1, "Dale. Pie adelante, hombros sueltos, la mirada en el blanco, no en la flecha.", "lean"],
      [0, "Uno… dos… tres… ¡ya! ¡Le di!", "hop", "!"],
      [1, "¡Le diste! ¡Kara, le diste al blanco! Jeje, ¡no lo puedo creer!", "spin", "♪"],
      [0, "¡Lo voy a contar en todo el campamento! ¡La guerrera de los puños tiene puntería!", "bob", "!"],
      [1, "Vas a tener que repetirlo para que te crean. Y yo con mucho gusto te vuelvo a enseñar.", "step", "♥"],
    ],
  },
  {
    id: "p2-kara-isolde", tipo: "amistad", banda: [1, 2], par: ["Kara", "Isolde"],
    l: [
      [0, "Isolde, un duelo de práctica. Espadas de madera. Perdedora lava las ollas.", "step", "!"],
      [1, "Aceptado. Aunque Brunna se enfadará si el trato la deja sin ayuda en la cocina.", "lean", "♪"],
      [0, "Eso es trampa: usás a Brunna de escudo. ¡A pelear!", "hop", "!"],
      [1, "Defensa alta, paso corto… ¡toma!", "step", "!"],
      [0, "¡Ay! Bien jugado. Revancha.", "shake"],
      [1, "Empate de momento. Te propongo lavar juntas: eso sí es un honor compartido.", "bob", "♥"],
    ],
  },
  {
    id: "p2-kara-vesper", tipo: "amistad", banda: [1, 2], par: ["Kara", "Vesper"],
    l: [
      [0, "Vesper, salgamos a caminar por la noche. Nada de pelear. Solo caminar.", "step"],
      [1, "Es raro que me lo pidan. La mayoría teme dar un paso en la oscuridad conmigo.", "away", "…"],
      [0, "Yo te sigo. Y si hay lobos, los rompo.", "bob", "!"],
      [1, "Extraño el sol, ¿sabes? Los días enteros bajo la luz. Era lo más sencillo del mundo.", "droop", "…"],
      [0, "Entonces en cuanto salga el sol, te traigo una sombrilla enorme y la sostengo yo.", "hop", "♪"],
      [1, "Jajá… eso sería ridículo. Y encantador. Acepto, guerrera.", "lean", "♥"],
    ],
  },
  {
    id: "p2-kara-ilvana", tipo: "amistad", banda: [1, 2], par: ["Kara", "Ilvana"],
    l: [
      [0, "Ilvana, ese humo de colores ¿qué es?", "step", "?"],
      [1, "Una ilusión del lugar que quieres construir: tu fortaleza. Mira: aquí las murallas, allá la mesa larga de Brunna.", "lean", "♪"],
      [0, "Hay una cocina enorme… y una fila de camas para los que lleguen sin nada.", "droop", "♥"],
      [1, "Lo añadí pensando en ti. Un plan sin dueño es solo un dibujo.", "bob"],
      [0, "Lo voy a hacer realidad. Y vos me ponés cada ladrillo en su sitio.", "hop", "!"],
      [1, "Con una condición: la mesa la pintas tú, para que lleve tu mano.", "step", "♥"],
    ],
  },
  {
    id: "p2-sera-isolde", tipo: "amistad", banda: [1, 2], par: ["Sera", "Isolde"],
    l: [
      [0, "Isolde, tu capa está descosida. Dejame arreglarla.", "step"],
      [1, "No es necesario. Estoy acostumbrada a lo roto.", "droop"],
      [0, "Por eso mismo. Dame, con aguja y paciencia queda como nueva.", "lean", "♪"],
      [1, "…Hacía mucho que nadie cosía algo mío. Mi madre lo hacía, hace años.", "away", "…"],
      [0, "Entonces hoy lo hago yo, y mañana te lo devuelvo igual de firme.", "bob", "♥"],
      [1, "Gracias, Sera. Eres el tipo de bondad que mi orden olvidó enseñar.", "step", "♥"],
    ],
  },
  {
    id: "p2-sera-brunna", tipo: "amistad", banda: [1, 2], par: ["Sera", "Brunna"],
    l: [
      [0, "Brunna, ¿y si juntamos todo? Botiquín y cocina en la misma carpa.", "step", "?"],
      [1, "Me encanta. Quien viene herida, primero come, después se cura.", "bob", "♪"],
      [0, "Y quien viene con hambre, se lleva una venda de regalo. Nadie pasa de largo.", "hop", "♥"],
      [1, "Entonces armemos un cartel: 'Aquí se cuida'. Con las dos letras torcidas.", "lean", "♪"],
      [0, "Me parece perfecto. Si algún día tenemos una casa de verdad, será igual.", "droop", "♥"],
      [1, "Será igual. Y la puerta va a estar siempre abierta.", "step", "♥"],
    ],
  },
  {
    id: "p2-sera-ilvana", tipo: "amistad", banda: [1, 2], par: ["Sera", "Ilvana"],
    l: [
      [0, "Ilvana, tosiste toda la noche. ¿Me dejás escucharte el pecho?", "step"],
      [1, "Es un resfrío. No soporto estar enferma cuando hay tanto que organizar.", "away", "…"],
      [0, "Lo sé. Pero acostate un rato; yo me encargo de los papeles.", "lean", "♪"],
      [1, "¿Tú, con mis planes? Es una confesión incómoda: temo enfermarme y que nadie note que falto.", "droop", "…"],
      [0, "Yo noto cada cosa de vos. Quedate tranquila, que acá nadie desaparece sin que lo sepa.", "bob", "♥"],
      [1, "…Gracias, Sera. Me quedo. Pero dejaré las instrucciones escritas.", "step", "♪"],
    ],
  },
  {
    id: "p2-zuri-isolde", tipo: "amistad", banda: [1, 2], par: ["Zuri", "Isolde"],
    l: [
      [0, "Isolde, ¿me enseñás a meditar como vos? Siempre quedás tan serena.", "step", "?"],
      [1, "Siéntate. Cierra los ojos. Respira como si la respiración fuera lo único que debes hacer.", "lean"],
      [0, "Uno… dos… tres… jeje, me pica la nariz.", "shake", "♪"],
      [1, "Es normal. Deja que pique. La atención vuelve sola.", "step"],
      [0, "…Esto es más fácil de lo que pensaba… zzz…", "droop", "♪"],
      [1, "Se durmió. Buen sueño, Zuri. Yo cuido la guardia.", "lean", "♥"],
    ],
  },
  {
    id: "p2-zuri-vesper", tipo: "amistad", banda: [1, 2], par: ["Zuri", "Vesper"],
    l: [
      [0, "Vesper, una vez dijiste que viste el mundo cambiar. ¿Viste el mar?", "step", "?"],
      [1, "Sí. Una vez, hace siglos. Era gris al amanecer y dorado al final de la tarde.", "away", "♪"],
      [0, "¿Y suena? Dicen que suena como si respirara.", "lean", "?"],
      [1, "Respira. Y a veces ruge. Pero en las noches calmas suena a algo que no puedo describir sin parecer ridícula.", "droop", "♥"],
      [0, "Intentá. Prometo no reírme.", "bob", "♪"],
      [1, "Suena a que todo lo que se perdió puede volver. Algún día te llevaré, pequeña.", "step", "♥"],
    ],
  },
  {
    id: "p2-isolde-roxy", tipo: "amistad", banda: [1, 2], par: ["Isolde", "Roxy"],
    l: [
      [0, "Roxy, sparring serio. Sin trucos ni risas. Quiero ver cuánto avanzaste.", "step"],
      [1, "¡Lista! Respiro antes del golpe, guardia cerrada…", "hop", "!"],
      [0, "Bien. Tu defensa mejoró. Cierras la guardia al terminar.", "lean", "♪"],
      [1, "¡Lo logré! ¡Isolde, no me pegaste ni una vez en el costado!", "spin", "!"],
      [0, "Una vez, y rozando. Pero reconozco el progreso. Estoy orgullosa.", "step", "♥"],
      [1, "¡Gracias! Eso vale más que cualquier copa.", "bob", "♥"],
    ],
  },
  {
    id: "p2-brunna-vesper", tipo: "amistad", banda: [1, 2], par: ["Brunna", "Vesper"],
    l: [
      [0, "Vesper, probá esto. Es pimienta, la molí yo.", "step", "♪"],
      [1, "¿Por qué todo lo que cocinas me mira con amenaza?", "away", "?"],
      [0, "Probá. Un pellizco nada más.", "bob"],
      [1, "…¡Cof! ¡Cof! ¡Arde! ¿Qué clase de arma es esto?", "shake", "!"],
      [0, "¡Jajaja! Perdón, perdón. Es que nunca vi esa cara.", "hop", "♪"],
      [1, "Me vengaré con una cena de hielo. Pero lo confieso: sentí algo. Algo vivo.", "lean", "♥"],
    ],
  },
  {
    id: "p2-brunna-ilvana", tipo: "amistad", banda: [1, 2], par: ["Brunna", "Ilvana"],
    l: [
      [0, "Ilvana, tu plan de raciones funcionó. Sobró comida para toda la semana.", "hop", "!"],
      [1, "Lo sé. Mis números y tu fuego hacen buen equipo.", "step", "♪"],
      [0, "Entonces propongo una cena chica para festejar. Con vino… si se puede.", "bob", "♥"],
      [1, "Se puede, he guardado un barril para una ocasión así. Siempre planeo para las celebraciones también.", "lean"],
      [0, "Sos la mejor planificadora que conocí. Y la menos aburrida.", "hop", "♪"],
      [1, "Anotaré ese cumplido en mis papeles. Con fecha y firma.", "step", "♥"],
    ],
  },
  {
    id: "p2-vesper-ilvana", tipo: "amistad", banda: [1, 2], par: ["Vesper", "Ilvana"],
    l: [
      [0, "Ilvana, redactaste un contrato. Léelo en voz alta; quiero oírte cumplirlo antes de firmarlo.", "step"],
      [1, "Cláusula uno: cualquiera puede irse cuando quiera. Cláusula dos: nadie decide por el otro. Cláusula tres: Vesper aconseja de noche y duerme de día.", "lean", "♪"],
      [0, "…Una libertad escrita. No conocía esa criatura.", "away", "♥"],
      [1, "Firma, si quieres. O no firmes y quédate igual. Eso también lo escribí.", "bob"],
      [0, "Firmo. Aunque solo para ver tu cara de triunfo.", "step", "♪"],
      [1, "Es una cara muy discreta. Pero hoy se me nota, lo admito.", "lean", "♥"],
    ],
  },
  {
    id: "p2-ilvana-roxy", tipo: "amistad", banda: [1, 2], par: ["Ilvana", "Roxy"],
    l: [
      [0, "¡Roxy! ¡Esa esquiva fue magnífica! ¡Otra vez, otra vez!", "hop", "!"],
      [1, "¿Ilvana? ¿Tú gritando en el público? ¡Pensé que eras de las silenciosas!", "shake", "?"],
      [0, "Me emociono con los combates bien hechos. Es una debilidad que no incluí en mis planes.", "bob", "♪"],
      [1, "¡Ja! Me gusta que tengas debilidades. Te hace más humana.", "hop", "♪"],
      [0, "No se lo cuentes a nadie. Mi reputación de fría depende de eso.", "lean", "♥"],
      [1, "Secreto sellado. Pero si ganó la ronda, ¡me aplaudís otra vez!", "spin", "♥"],
    ],
  },
  {
    id: "p2-kara-roxy", tipo: "charla", banda: [1, 2], par: ["Kara", "Roxy"],
    l: [
      [0, "Roxy, ¿a vos también te da miedo fallar? A mí me da, aunque lo escondo.", "droop", "…"],
      [1, "Todo el tiempo. Por eso entreno hasta que no puedo más. Si me detengo, lo pienso.", "away", "…"],
      [0, "Yo hago lo mismo, pero con comida: si nadie pasa hambre, no pasa nada malo.", "lean"],
      [1, "Qué par de tontas. Corriendo para no pensar.", "bob", "♪"],
      [0, "Entonces la próxima vez que pensemos, lo decimos en voz alta, no con los puños.", "step", "♥"],
      [1, "Trato. Y aviso: voy a ganar igual. Pero ahora lo digo con menos miedo.", "hop", "♥"],
    ],
  },
  {
    id: "p2-roxy-vesper", tipo: "charla", banda: [1, 2], par: ["Roxy", "Vesper"],
    l: [
      [0, "Vesper, ¿viste muchos campeones en todos tus siglos?", "step", "?"],
      [1, "Cientos. Y todos terminaron olvidados. La gloria dura menos que una sombra.", "droop", "…"],
      [0, "Eso suena horrible. Quiero ganar para que alguien me recuerde.", "lean", "…"],
      [1, "Entonces gana para alguien que te recuerde con cariño, no con asombro. Esa memoria dura más.", "away", "♥"],
      [0, "Para ellas, entonces. Para Kara, Brunna, Sera… para vos.", "hop", "♥"],
      [1, "…Qué ingenua y qué hermosa idea. La recordaré yo, si me lo permites.", "step", "♥"],
    ],
  },
  {
    id: "p2-sera-roxy", tipo: "charla", banda: [1, 2], par: ["Sera", "Roxy"],
    l: [
      [0, "Roxy, te noto distinta antes de pelear. ¿Qué te pasa?", "step", "?"],
      [1, "Nada. Es que si pierdo, siento que no valgo.", "droop", "…"],
      [0, "Escuchame bien: valés lo mismo ganes o pierdas. Yo te curaría igual.", "lean", "♥"],
      [1, "…¿En serio? Siempre pensé que querían a la que gana.", "away"],
      [0, "Queremos a la que ríe mientras entrena. Esa sos vos, y no la cambio por ninguna copa.", "bob", "♥"],
      [1, "Gracias, Sera. Voy a pelear mejor sabiendo eso.", "hop", "♥"],
    ],
  },
  {
    id: "p2-zuri-brunna", tipo: "charla", banda: [1, 2], par: ["Zuri", "Brunna"],
    l: [
      [0, "Brunna, extraño mi casa. Un bosque tranquilo, un río. Me da miedo no volver.", "droop", "…"],
      [1, "Entonces escuchame: cuando esto termine, te hago una mesa en tu bosque, con todas sentadas.", "lean", "♥"],
      [0, "¿Harías eso? Está lejos y nadie sabe si el camino sigue en pie.", "step", "?"],
      [1, "Llevo la olla. Con eso, cualquier camino es corto.", "bob", "♪"],
      [0, "Jeje… entonces ya tengo algo que esperar. Guardame el primer plato.", "hop", "♥"],
      [1, "Es tuyo. Con menta del arroyo, como te gusta.", "step", "♥"],
    ],
  },
  {
    id: "p2-zuri-roxy", tipo: "charla", banda: [1, 2], par: ["Zuri", "Roxy"],
    l: [
      [0, "Roxy, ¿te puedo contar algo? A veces me escondo detrás de los árboles para no hablar.", "droop", "…"],
      [1, "¡Eso no me parece raro! Yo me escondo detrás de los chistes. Es lo mismo.", "bob", "♪"],
      [0, "¿En serio? Siempre te veo tan segura.", "lean", "?"],
      [1, "Es la cara de pelea. Por dentro tiemblo igual. Pero si estamos juntas, tiembla menos.", "step", "♥"],
      [0, "Entonces peleemos lado a lado. Vos adelante, yo atrás con el arco.", "hop", "!"],
      [1, "¡Hecho! Y si te escondés, te saco de los árboles a abrazos.", "spin", "♥"],
    ],
  },
  {
    id: "p2-brunna-roxy", tipo: "charla", banda: [1, 2], par: ["Brunna", "Roxy"],
    l: [
      [0, "Roxy, ¿te cuento por qué cocino tanto? Nunca se lo dije a nadie.", "step", "…"],
      [1, "Claro. Si querés, no hace falta. Pero escucho.", "lean"],
      [0, "Cuando era chica hubo un asedio. Mi hermana pasó hambre. Prometí que nadie más la pasaría cerca mío.", "droop", "…"],
      [1, "…Brunna. Qué promesa tan grande para cargar sola.", "away", "♥"],
      [0, "Ya no la cargo sola. Desde que llegaron ustedes, hay más manos para sostenerla.", "bob", "♥"],
      [1, "Cuenta conmigo. Yo me encargo de comer lo que cocines, aunque sean cien platos.", "hop", "♥"],
    ],
  }
);
