/* ============================================================================
 * juego-34-interludio-lazarus-ondra.js  ·  Corte a negro + escena de Lazarus y Ondra (v112)
 * 1. INTERLUDIO: una línea de guion [-9, "Pasaron unas horas…"] corta la escena: la pantalla se va a
 *    negro, muestra el aviso unos segundos (se puede tocar para saltar) y sigue con el resto.
 *    Funciona en cualquier guion de VGUIONES.
 * 2. Fray Lazarus (h8) acepta la oferta de Ondra Garra Blanca (h9). Solo insinuado: el corte a negro
 *    y los comentarios de después; no se muestra nada. Más tarde se repite (ella lo pide).
 * Si querés limitar esta escena al modo NSFW: agregá  nsfw: true  y en vGuion saltá los guiones con
 * ese campo cuando pzMode() !== "nsfw".
 * ============================================================================ */

/** Pantalla negra con aviso. cb arranca la parte siguiente mientras el negro se disuelve. */
function interludioNegro(texto, cb, ms) {
  const d = document.createElement("div");
  d.style.cssText =
    "position:fixed;inset:0;z-index:100001;background:#000;opacity:0;transition:opacity .7s;display:flex;" +
    'align-items:center;justify-content:center;padding:24px;text-align:center;color:#d9cfb4;font:italic 1.25em "Courier New",monospace;cursor:pointer';
  d.textContent = texto || "Pasaron unas horas…";
  document.body.append(d);
  requestAnimationFrame(() => (d.style.opacity = 1));
  let hecho = false;
  const fin = () => {
    if (hecho) return;
    hecho = true;
    try {
      cb && cb();
    } catch (e) {
      console.warn("interludio", e);
    }
    d.style.opacity = 0;
    setTimeout(() => d.remove(), 800);
  };
  d.onclick = fin;
  setTimeout(fin, ms || 3200);
}

/* vnPlay con soporte de la línea de corte: [-9, "texto"] */
const _vnPlayV112 = vnPlay;
vnPlay = function (bgKey, A, B, lines, done, opts) {
  const k = Array.isArray(lines) ? lines.findIndex((l) => l && l[0] === -9) : -1;
  if (k < 0) return _vnPlayV112.apply(this, arguments);
  const txt = lines[k][1],
    p1 = lines.slice(0, k),
    p2 = lines.slice(k + 1);
  return _vnPlayV112(
    bgKey,
    A,
    B,
    p1,
    () => interludioNegro(txt, () => _vnPlayV112(bgKey, A, B, p2, done, opts)),
    Object.assign({}, opts, { black: true }),
  );
};

/* ---------- Fray Lazarus (0) y Ondra Garra Blanca (1) ---------- */
VGUIONES.push(
  {
    id: "lazarus-ondra-oferta", tipo: "charla", banda: [0], par: ["Fray Lazarus", "Ondra Garra Blanca"],
    l: [
      [1, "Calavera. ¿Te acordás de la oferta que te hice en la montaña? Sigue en pie.", "step", "♪"],
      [0, "Hija mía, aquella vez te dije que lo único entero que me quedaba era el sentido del humor.", "lean"],
      [1, "Y yo te dije que en la montaña no se le hace asco a nada. Ahora hay fuego, hace frío y estamos solos.", "bob", "♥"],
      [0, "Admito que hace mucho nadie me ofrecía algo con tanta franqueza. Y que la tuya tiene un encanto… contundente.", "droop", "…"],
      [1, "¿Eso es un sí?", "lean", "?"],
      [0, "Es un sí. Con una advertencia: soy viejo, estoy hecho de huesos y no respondo de lo que pase.", "step"],
      [1, "¡JA! Eso lo decido yo. Ven acá, calavera.", "hop", "♥"],
      [-9, "Pasaron unas horas…"],
      [1, "Mmm… estoy muy satisfecha, calavera. Hacía años que no me sentía tan bien.", "bob", "♥"],
      [0, "Confieso que no esperaba que… eso… todavía me funcionara.", "droop", "…"],
      [1, "¡JA, JA, JA! A mí me da igual cómo, mientras funcione. Espero que se repita.", "hop", "♥"],
      [0, "Dame un par de siglos para recuperarme, hija mía. O una semana. Lo que llegue primero.", "lean", "♪"],
      [1, "Una semana, entonces. Ya anoté la fecha.", "step", "♥"],
      [0, "Que el Señor me perdone. Y que mis llamas no se apaguen del susto.", "droop", "♪"],
    ],
  },
  {
    id: "lazarus-ondra-otra-vez", tipo: "amistad", banda: [0], req: "lazarus-ondra-oferta", par: ["Fray Lazarus", "Ondra Garra Blanca"],
    l: [
      [1, "Calavera, ¿ya pasó la semana?", "step", "?"],
      [0, "No cuento los días desde que morí, pero mis huesos opinan que sí.", "lean", "♪"],
      [1, "Entonces la oferta sigue en pie. Y esta vez no te dejo ni rezar antes.", "bob", "♥"],
      [0, "Hija mía, mi sorpresa es tan grande como la primera vez. Pero acepto.", "droop", "♥"],
      [1, "¡Ja! Así me gusta, fraile.", "hop", "♥"],
      [-9, "Pasaron unas horas…"],
      [1, "Otra vez, y mejor que la anterior. Voy a empezar a creer que sos inmortal.", "bob", "♥"],
      [0, "Lo soy, a medias. Y si esto es pecado, el infierno tendrá que hacerme una oferta mejor.", "lean", "♪"],
      [1, "¡JA! Anoto la fecha de la próxima.", "step", "♥"],
      [0, "Anótala con lápiz. Mi corazón, por no tener, no es lo que me preocupa; es mi espalda.", "droop", "…"],
    ],
  }
);
