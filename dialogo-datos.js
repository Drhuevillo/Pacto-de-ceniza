/* ===========================================================================
 * dialogo-datos.js · DATOS del DIÁLOGO LIBRE (v101, piloto con Orlana)
 * ---------------------------------------------------------------------------
 * Este archivo es SOLO CONTENIDO (no hay lógica). El motor está en
 * juego-23-dialogo-libre.js. Para sumar frases o personajes, se edita acá.
 * La explicación completa del formato está en PLANTILLA_DIALOGO_LIBRE.txt.
 *
 * Textos de Kara: PROVISORIOS, para que el creador (o Jenny/Grok) los cambie.
 * Registro del juego: "tú". Las frases que escribe el jugador se reconocen
 * también con voseo ("sos", "querés", "andate").
 * =========================================================================== */
window.DIALOGO = {
  /* INTENCIONES: qué quiere hacer el jugador.
   *  frases   → expresiones enteras (pesan mucho)
   *  palabras → palabras sueltas (pesan poco; se suman)
   *  Se escriben en minúscula y SIN tildes. Tolera errores de tipeo de 1 o 2 letras. */
  intenciones: {
    saludo: {
      nombre: "Saludo",
      frases: ["hola", "buenas", "buen dia", "buenas tardes", "buenas noches", "que tal", "como va", "hey"],
      palabras: ["hola", "buenas", "saludos", "holi", "ey"],
    },
    despedida: {
      nombre: "Despedida",
      frases: ["chau", "adios", "nos vemos", "hasta luego", "me voy", "hasta pronto", "nos vemos despues"],
      palabras: ["chau", "adios", "chao", "luego"],
    },
    gracias: {
      nombre: "Agradecimiento",
      frases: ["gracias", "muchas gracias", "te lo agradezco", "mil gracias", "gracias por todo"],
      palabras: ["gracias", "agradezco", "agradecida", "agradecido"],
    },
    estado: {
      nombre: "Pregunta cómo está",
      frases: ["como estas", "como andas", "todo bien", "como te va", "que tal estas", "como te sentis", "estas bien"],
      palabras: ["estas", "andas", "sentis", "sientes"],
    },
    quien: {
      nombre: "Pregunta quién es",
      frases: ["quien sos", "quien eres", "como te llamas", "cual es tu nombre", "presentate", "quien es usted"],
      palabras: ["quien", "llamas", "nombre"],
    },
    trabajo: {
      nombre: "Pregunta por su trabajo",
      frases: ["que haces", "a que te dedicas", "cual es tu trabajo", "en que me ayudas", "que podes hacer", "que puedes hacer", "para que servis"],
      palabras: ["trabajo", "oficio", "dedicas", "haces", "funcion", "inventario"],
    },
    halago: {
      nombre: "Halago",
      frases: ["que linda", "sos genial", "eres genial", "que bien trabajas", "me caes bien", "sos la mejor", "eres la mejor", "buen trabajo", "que ordenada", "te admiro"],
      palabras: ["linda", "hermosa", "genial", "excelente", "admiro", "crack", "capa", "brillante", "impecable"],
    },
    coqueteo: {
      nombre: "Coqueteo",
      frases: ["me gustas", "sos muy linda", "eres muy linda", "salimos", "te invito a tomar algo", "queres salir", "quieres salir", "una cita", "que ojos"],
      palabras: ["cita", "gustas", "bonita", "preciosa", "guapa", "besito", "linda"],
    },
    insulto: {
      nombre: "Insulto",
      frases: ["sos una inutil", "eres una inutil", "sos tonta", "eres tonta", "no servis para nada", "no sirves para nada", "que pesada", "callate"],
      palabras: ["inutil", "tonta", "estupida", "idiota", "imbecil", "pesada", "burra", "callate", "ridicula", "basura"],
    },
    amenaza: {
      nombre: "Amenaza",
      frases: ["te voy a matar", "te mato", "cuidado conmigo", "andate o", "vas a ver", "te parto", "te voy a romper", "te arrepentiras", "te vas a arrepentir"],
      palabras: ["matar", "mato", "cuidado", "parto", "arrepentir", "arrepentiras", "golpe", "romper"],
    },
    disculpa: {
      nombre: "Disculpa",
      frases: ["perdon", "lo siento", "perdoname", "disculpa", "no quise", "me equivoque", "fue sin querer"],
      palabras: ["perdon", "disculpa", "siento", "perdoname", "disculpame"],
    },
    pedido: {
      nombre: "Pedido",
      frases: ["me das", "me prestas", "necesito", "podes darme", "puedes darme", "me regalas", "dame", "me conseguis", "me ayudas"],
      palabras: ["dame", "necesito", "prestas", "regalas", "conseguis", "ayudas", "ayuda", "oro", "pocion", "arma"],
    },
    orden: {
      nombre: "Orden",
      frases: ["ordena", "organiza", "hace", "haz", "trae", "anda a", "ve a", "te ordeno", "obedece"],
      palabras: ["ordeno", "obedece", "trae", "organiza", "ordena"],
    },
    broma: {
      nombre: "Broma",
      frases: ["jaja", "jajaja", "es un chiste", "era broma", "no te enojes", "relaja"],
      palabras: ["jaja", "jajaja", "jeje", "chiste", "broma", "xd", "lol"],
    },
    queja: {
      nombre: "Queja",
      frases: ["esto es un desastre", "no me gusta", "estoy harta", "estoy harto", "esto no funciona", "que mal", "esta todo mal"],
      palabras: ["desastre", "harta", "harto", "quejo", "mal", "horrible", "cansada", "cansado"],
    },
    si: {
      nombre: "Sí",
      frases: ["si", "dale", "de acuerdo", "esta bien", "claro", "obvio", "por supuesto", "ok"],
      palabras: ["si", "dale", "ok", "claro", "obvio", "bueno", "listo", "vale"],
    },
    no: {
      nombre: "No",
      frases: ["no", "para nada", "ni loca", "ni loco", "de ninguna manera", "jamas", "nunca"],
      palabras: ["no", "nunca", "jamas", "nah"],
    },
    pregunta_tema: {
      nombre: "Pregunta sobre algo",
      frases: ["que sabes de", "que opinas de", "contame de", "cuentame de", "hablame de", "que pensas de", "que piensas de", "conoces a", "quien es"],
      palabras: ["sabes", "opinas", "contame", "cuentame", "hablame", "pensas", "piensas", "conoces"],
    },
  },

  /* TEMAS: de QUÉ se habla. Se detectan aunque la intención sea otra
   * (ej.: "te voy a matar, Vanna" → amenaza + tema vanna). */
  temas: {
    vanna: { nombre: "Vanna", palabras: ["vanna", "secretaria", "escuadra"] },
    mirta: { nombre: "Mirta", palabras: ["mirta", "escriba", "papiro", "papiros", "promocion", "promociones"] },
    inventario: { nombre: "el inventario", palabras: ["inventario", "armas", "arma", "equipo", "accesorio", "accesorios", "pociones"] },
    campamento: { nombre: "el campamento", palabras: ["campamento", "fogata", "carpas", "tiendas", "carretas"] },
    antorcha: { nombre: "la Antorcha", palabras: ["antorcha", "pacto", "ceniza", "corona", "aldric"] },
    vozz: { nombre: "Vozz", palabras: ["vozz", "villano", "enemigo"] },
    huevo: { nombre: "Huevo", palabras: ["huevo", "vendedor", "ambulante"] },
    orden: { nombre: "el orden", palabras: ["orden", "desorden", "reglas", "registro", "anotaciones"] },
  },

  /* EFECTOS: cuánto cambia la relación con la NPC según la intención.
   *  conf = Confianza (el vínculo con quien habla)
   *  resp = Respeto de quien habla
   * Hay un tope por ronda y por NPC (ver TOPE_RONDA en el motor). */
  efectos: {
    halago: { conf: 1 },
    gracias: { conf: 1 },
    disculpa: { conf: 1 },
    insulto: { conf: -2, resp: -1 },
    amenaza: { conf: -3, resp: -1 },
    coqueteo: { conf: 0 },
  },

  /* PERSONAJES: respuestas de cada NPC. La clave es el "rol" de la NPC en el juego
   * (Orlana = "gestor"). Para cada intención hay tres ánimos:
   *  bien    → te tiene confianza (vínculo alto)
   *  neutral → lo normal
   *  mal     → está enojada con quien habla (vínculo bajo)
   * Si un ánimo no está, se usa "neutral". Variables: {nombre} (quien habla),
   * {npc} (la NPC), {tema} (el tema detectado), {raza}, {clase}.
   * Cada respuesta puede ser texto o [texto, animación] (animaciones: bob, step, lean,
   * shake, droop, hop).  */
  personajes: {
    gestor: {
      nombre: "Orlana",
      // Si no entiende lo que se le dijo:
      noEntiende: [
        ["¿Perdón? Eso no figura en ninguna de mis planillas.", "shake"],
        ["Repítelo más claro. Aquí todo se anota, y eso no sé cómo anotarlo.", "lean"],
        ["No te sigo. ¿Es sobre el inventario o es sobre otra cosa?", "shake"],
      ],
      // Si le repiten lo mismo varias veces seguidas:
      repetido: [
        ["Eso ya me lo dijiste. Está anotado. Dos veces.", "droop"],
        ["Sí, sí. Registrado la primera vez.", "droop"],
      ],
      respuestas: {
        saludo: {
          bien: ["¡{nombre}! Siempre es un gusto. Todo en orden por aquí, como debe ser.", "Buenas, {nombre}. Llegas justo: acabo de ordenar las pociones por color."],
          neutral: ["Buenas. ¿Vienes por el inventario o por conversación?", "Hola. Te escucho, pero no tengo todo el día."],
          mal: ["Mm. Hola. Si vienes a algo, dilo rápido.", "Ah. Eres tú."],
        },
        despedida: {
          bien: ["Cuídate, {nombre}. Y vuelve entera.", "Nos vemos. Que el orden te acompañe."],
          neutral: ["Hasta luego. Cierra la tienda al salir.", "Adiós. Anotado."],
          mal: ["Por fin.", "Ve. Tengo trabajo."],
        },
        gracias: {
          bien: [["No tienes que agradecer. Bueno... sí. Pero se agradece que lo hagas.", "hop"]],
          neutral: ["De nada. Es mi trabajo.", "No hay de qué. Queda registrado."],
          mal: ["Mm. Tomo nota del cambio de tono."],
        },
        estado: {
          bien: ["Bien, gracias por preguntar. Nadie suele preguntar a la intendenta cómo está.", "Cansada, pero con todo en su lugar. Eso me pone de buen humor."],
          neutral: ["Ocupada. Pero bien.", "Como siempre: contando cosas que otros desordenan."],
          mal: ["Estaba mejor antes de esta conversación."],
        },
        quien: {
          bien: ["Ya me conoces, {nombre}: Orlana, intendenta. La que sabe dónde está cada cosa."],
          neutral: ["Orlana, intendenta del campamento. Cuentas, cargas y equipo: todo pasa por mí."],
          mal: ["La que lleva el inventario que ustedes desordenan. Orlana."],
        },
        trabajo: {
          neutral: [
            "Paso armas, accesorios y pociones de una compañera a otra, sin que se pierda nada. Toca \"Volver\" y te lo muestro.",
            "Llevo el registro del equipo. A cada una lo suyo: no voy a darle un arco a quien sólo sabe blandir un hacha.",
          ],
        },
        halago: {
          bien: [["Ya basta, que me vas a desordenar las ideas.", "hop"], "Lo sé. Pero me gusta que lo digas."],
          neutral: [["Oh. Gracias. No suelen notarlo.", "bob"], "Mm. Lo anotaré como un comentario positivo."],
          mal: ["Un halago no borra lo de antes. Pero es un comienzo."],
        },
        coqueteo: {
          bien: [["{nombre}... aquí se viene por el inventario. Aunque no me molesta la compañía.", "hop"]],
          neutral: [["Eso no figura en mis planillas. Y no pienso abrir una nueva.", "shake"], "Concéntrate en tu equipo, {nombre}."],
          mal: ["Ni lo intentes."],
        },
        insulto: {
          bien: [["Eso dolió, {nombre}. No esperaba eso de ti.", "droop"]],
          neutral: [["Cuida tu lengua. Aquí todo se anota.", "shake"], "Tomo nota. Y no de las buenas."],
          mal: [["Otra más y te tocan las armas oxidadas.", "shake"]],
        },
        amenaza: {
          bien: [["¿Qué te pasa? ¿Así le hablas a quien te cuida el equipo?", "shake"]],
          neutral: [["Retrocede. Tengo un registro, una pluma y muy mala memoria para perdonar.", "shake"]],
          mal: [["Vuelve a amenazarme y le aviso a Vanna. Y a la escuadra entera.", "shake"]],
        },
        disculpa: {
          bien: ["Ya está. Lo borro del registro."],
          neutral: ["Aceptada. Lo anoto como un malentendido."],
          mal: ["Mm. Una disculpa no ordena lo que desordenaste. Pero la acepto."],
        },
        pedido: {
          bien: ["Si está en el inventario, es tuyo. Toca \"Volver\" y lo pasamos."],
          neutral: ["No regalo nada: muevo cosas entre compañeras. Toca \"Volver\" y elige de quién a quién."],
          mal: ["Pídelo con otro tono."],
        },
        orden: {
          bien: ["Lo hago, pero porque eres tú."],
          neutral: [["Aquí las órdenes las da el registro, no tú.", "shake"]],
          mal: ["No."],
        },
        broma: {
          bien: [["Ja. Está bien, esa me gustó.", "hop"]],
          neutral: ["Mm. Muy graciosa.", "No me río en horario de trabajo."],
          mal: ["No estoy de humor."],
        },
        queja: {
          bien: ["Cuéntame qué se rompió y lo arreglamos. Para eso estoy."],
          neutral: ["Las quejas por escrito, por favor. Bueno, dímelo igual."],
          mal: ["¿Y crees que yo no tengo quejas?"],
        },
        si: { neutral: ["Bien. Anotado.", "Perfecto."] },
        no: { neutral: ["Como quieras.", "Entendido. Queda registrado."] },
        pregunta_tema: {
          neutral: ["¿Sobre qué, exactamente? Dime el nombre y te digo lo que sé."],
        },
      },
      // Respuestas por TEMA (mandan si se detecta un tema conocido; "*" = cualquier intención)
      temas: {
        vanna: ["Vanna lleva el libro de la escuadra. Prolija. Casi tanto como yo."],
        mirta: ["Mirta tiene los papiros de promoción. No toques el que tiene en la mano: es el único."],
        inventario: ["El inventario está impecable. Si quieres mover algo, toca \"Volver\"."],
        campamento: ["El campamento funciona porque alguien anota todo. Ese alguien soy yo."],
        antorcha: ["La Antorcha de Aldric... Dicen que se partió en seis. Si alguien encuentra las piezas, que las registre conmigo."],
        vozz: ["Vozz. No me gusta ese nombre en mi campamento. Que no aparezca en el registro."],
        huevo: [["Ese vendedor... no tiene permiso, no paga, aparece y desaparece. Y nadie se atreve a decirle nada.", "shake"]],
        orden: [["El orden no es una manía. Es lo que las mantiene vivas ahí afuera.", "bob"]],
      },
    },
  },
};
