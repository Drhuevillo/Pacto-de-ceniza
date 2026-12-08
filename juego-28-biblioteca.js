/* ============================================================================
 * juego-28-biblioteca.js · v110
 *   1. Biblioteca de lore (Ximena): libros que se desbloquean, elegir quién lee,
 *      creerle o no al autor (prejuicio solo del lector), debilidades (+25 % para todo
 *      el grupo) y logros dentro de la biblioteca ("Gran lector").
 *   2. Ánimo: barra de 0 a 100 por personaje.
 *   3. Recargo del campamento según vendedor, prejuicio y vínculo.
 *   4. NPCs que llegan al campamento de a uno (Ximena se recluta en Brasa).
 *   5. Arreglo: después de comerciar con Huevo el juego quedaba congelado.
 * ============================================================================ */

/* ---------- estado guardado en HIST ---------- */
function libEstado() {
  if (!HIST.lib) HIST.lib = { des: [], leidos: {}, nuevos: [] };
  if (!HIST.logros) HIST.logros = {};
  if (!HIST.npcVinc) HIST.npcVinc = {};
  if (!HIST.campo) {
    // partidas viejas ya avanzadas: el campamento queda completo, como estaba
    HIST.campo = HIST.fase === "nuevo" || HIST.fase === "mina" ? [] : CAMPO_ORDEN.map((x) => x[0]).concat(["ximena"]);
    HIST.campoRonda = 0;
  }
  return HIST.lib;
}

/* ===================== 1. LIBROS ===================== */
const LIB_ESC = 5; // 1 punto de prejuicio del libro = 5 en la escala del juego (−100 a 100)
const DEBIL_MUL = 1.25; // valor de prueba
const IMPURAS = ["orco", "goblin", "demonio", "esqueleto"];
const LIBROS = [
  {
    id: "renacidos",
    t: "De los que vuelven",
    autor: "Ulfric Dosvidas, renacido y erudito",
    pista: "Se desbloquea cuando Fray Lazarus está en el grupo.",
    ok: () => heroeCon((u) => u.img === "h8"),
    prej: [["esqueleto", +4]],
    debil: "Esqueletos salvajes: +25 % de daño con golpes contundentes (mazas y garrotes).",
    txt: [
      "Me llamo Ulfric. Morí en el invierno de mi año cuarenta y dos, y volví. No sé por qué a mí sí y a otros no. Sé lo que todos sabemos: algo nos ata. Algo pendiente, algo que no supimos soltar.",
      "Los vivos nos confunden con zombies. No nos pudrimos. Nuestra piel se deshizo y la carne se nos fundió con el hueso, pero seguimos pensando, recordando, queriendo. Eso sí: el que vuelve no vuelve igual. Algo se tuerce. Yo era paciente; ahora no tolero esperar.",
      "No nos regeneramos. Lo que perdemos, lo perdemos. Para seguir enteros nos recomponemos con huesos y carne de otros: de animales, de muertos. No me enorgullece. Tampoco me arrepiento.",
      "La carne que nos queda conserva el color de lo que fuimos. Conocí a un orco renacido, verde como el día que nació. Los elementales nunca vuelven: cuando mueren, su cuerpo se va con ellos.",
      "Y quien se deja estar, quien no se recompone, se vacía. Primero el cuerpo, después la mente. Al final queda un esqueleto salvaje que no recuerda su nombre. Los que cazan esqueletos salvajes deberían saber esto: están matando a alguien que fue como yo. Sus huesos sueltos no aguantan un buen golpe de maza.",
    ],
  },
  {
    id: "hemofagos",
    t: "Tratado de los hemófagos",
    autor: "Inquisidor Bertrand de la Orden de Crucifixión",
    pista: "Se desbloquea cuando Isolde está en el grupo.",
    ok: () => heroeCon((u) => u.img === "h3"),
    prej: [["vampiro", -9]],
    debil: "Vampiros y hemófagos: +25 % de daño con ataques de Luz.",
    txt: [
      "El vulgo los llama vampiros. Es un nombre de taberna. Su nombre verdadero es HEMÓFAGOS, los comedores de sangre, y así los nombra la Santa Espina, porque nombrar bien a la bestia es el primer paso para destruirla.",
      "El hemofagismo es una infección. Entra por la sangre y se aferra al alma. Si se trata a tiempo, la purificación lo arranca. Si no, echa raíces y se vuelve para siempre. No hay misericordia que lo cure después de eso.",
      "He visto hermanos de la Orden caer en esta blasfemia. Los expulsamos, como corresponde. Que no se diga que la Santa Espina protege a los suyos cuando los suyos se pudren por dentro.",
      "El hemófago es fuerte en la oscuridad y se cura con la sangre que roba. Pero la Luz lo quema. Que todo fiel lo recuerde: la Luz no se negocia.",
    ],
  },
  {
    id: "santa",
    t: "Crónica de la purga de Babelia",
    autor: "Hermano Anselmo, monje de la Santa Espina",
    pista: "Se desbloquea cuando Isolde y Lazarus están juntos en el grupo.",
    ok: () => heroeCon((u) => u.img === "h8") && heroeCon((u) => u.img === "h3"),
    prej: IMPURAS.map((r) => [r, -8]),
    debil: "Inquisidores de la Santa Espina: +25 % de daño con ataques de Oscuridad.",
    txt: [
      "Escribo esta crónica para que ningún fiel olvide. Hubo un pueblo llamado Babelia, donde orcos, goblins, demonios y toda clase de criaturas vivían mezclados con hombres, elfos y enanos, como si fueran iguales. Una abominación contra el orden natural.",
      "El Santo de la Espina, cuyo nombre no es digno de ser pronunciado por bocas mortales, marchó hacia Babelia para purgarla. Allí lo asesinaron con su propia espada. Y al morir, su santidad estalló hacia adentro, y la región entera quedó purificada. Babelia dejó de existir.",
      "Su espada quedó roja con su sangre, y de la hoja brotaron espinas de metal. Es la Santa Espina, nuestra reliquia más sagrada. Hoy está partida en tres: tenemos el mango con la guarda y la punta. El centro se perdió, y nuestros hermanos recorren el mundo hasta encontrarlo.",
      "Los humanos, los elfos y los enanos son las razas puras. Los demás son tolerados, a veces. Los orcos, los goblins, los demonios y los renacidos, nunca. Que nadie confunda caridad con debilidad.",
      "(En el margen, con otra letra, alguien anotó: «Los inquisidores rezan de día y matan de noche. La oscuridad los asusta más que cualquier hereje.»)",
    ],
  },
  {
    id: "petra",
    t: "Lo que cuesta un tomo",
    autor: "Sahri Vel-Kaar, petravaraniense",
    pista: "Se desbloquea cuando consiguen la primera petra.",
    ok: () => heroeCon((u) => u.race === "petra" || (u.petras && u.petras.length)),
    prej: [
      ["petra", +6],
      ["mago", -5],
    ],
    debil: "Gólems y criaturas de piedra: +25 % de daño con ataques de Agua.",
    txt: [
      "Nos dicen Petras porque es más corto. Nuestro nombre es Petravaranus: piedra y lagarto. Somos petravaranienses, y casi nadie nos conoce, porque casi nadie nos ve.",
      "Cada uno de nosotros lleva una petra. Con ella vivimos donde nadie más puede: volcanes, hielo eterno, pantanos de veneno, tierras que el mal pudrió. Por eso migramos. Por eso nuestros pueblos no duran en el mismo lugar.",
      "Las petras también sirven para otra cosa. Con ellas se escriben los tomos de los magos. Cada tomo que un mago lleva bajo el brazo es una petra arrancada. Cada petra arrancada es uno de los nuestros que no volvió.",
      "Así que no me pidas que sonría cuando un mago abre su libro. Y si alguna vez peleas contra criaturas de piedra, recuerda lo que sabe cualquier niño petravaraniense: el agua las ablanda.",
    ],
  },
];
const LOGROS = [
  ["primer", "Ratón de biblioteca", "Leer tu primer libro.", (L) => Object.keys(L.leidos).length >= 1],
  ["gran", "Gran lector", "Leer todo el lore del juego.", (L) => LIBROS.every((b) => L.leidos[b.id])],
];
function heroeCon(f) {
  return U.some((u) => !u.team && !u.summ && !u.npc && f(u)) || (typeof BENCH !== "undefined" ? BENCH : []).some(f);
}
// desbloqueo y aviso de "Libro nuevo"
setInterval(() => {
  if (typeof HIST === "undefined" || !HIST) return;
  const L = libEstado();
  for (const b of LIBROS)
    if (!L.des.includes(b.id)) {
      let ok = false;
      try {
        ok = b.ok();
      } catch (e) {}
      if (ok) {
        L.des.push(b.id);
        L.nuevos.push(b.id);
        const lg = $("log");
        if (lg) lg.textContent += " 📚 Libro nuevo: «" + b.t + "». Ximena lo tiene en la biblioteca.";
        try {
          showBanner("📚 Libro nuevo");
        } catch (e) {}
      }
    }
}, 2000);

// prejuicio del libro: solo del lector, y solo si le creyó
{
  const _pd = window.prejDir;
  window.prejDir = function (a, b) {
    let v = _pd.apply(this, arguments);
    if (!a || !b || !a.prejLib || a.team || b.team || a === b) return v;
    const tags = ptags(b).slice();
    if (b.vamp) tags.push("vampiro");
    if (isMago(b)) tags.push("mago");
    for (const t of tags) if (a.prejLib[t]) v += a.prejLib[t] * LIB_ESC;
    return Math.max(-100, Math.min(100, v));
  };
}

// debilidades (para todo el grupo) y ánimo, dentro del cálculo de daño
function esContundente(a) {
  if (a.gigante || a.img === "h8" || a.img === "h9") return true;
  try {
    return /maza|garrote|martillo|mazo|porra/i.test((wb(a) || {}).n || "");
  } catch (e) {
    return false;
  }
}
function elemDe(a) {
  try {
    return typeof elemAtaque === "function" ? elemAtaque(a) : null;
  } catch (e) {
    return null;
  }
}
const DEBILES = {
  renacidos: (a, t) => (/^s\d$/.test(t.img) || t.img === "boss" || /esquelet/i.test(t.name)) && esContundente(a),
  hemofagos: (a, t) => (t.vamp || /vamp|hem[oó]f/i.test(t.name)) && elemDe(a) === "luz",
  santa: (a, t) => t.inquisidor && elemDe(a) === "oscuridad",
  petra: (a, t) => (t.piedra || /g[oó]lem|piedra|roca/i.test(t.name)) && elemDe(a) === "agua",
};
function dmgMulExtra(a, t) {
  let m = 1;
  if (!a || !t) return m;
  if (!a.team && t.team && HIST && HIST.lib) {
    for (const id in DEBILES)
      if (HIST.lib.leidos[id] && DEBILES[id](a, t)) {
        m *= DEBIL_MUL;
        try {
          const P = ctr(t.c, t.r);
          float(P.x, P.y - 150, "¡Debilidad!", "#ffe27a");
        } catch (e) {}
        break;
      }
  }
  if (!a.team && a.animo != null) m *= a.animo < 30 ? 0.85 : a.animo >= 80 ? 1.1 : 1;
  return m;
}

/* ---------- la biblioteca de Ximena ---------- */
{
  const _bu = window.biblioUI;
  window.biblioUI = function () {
    libEstado();
    npcPanel("XIMENA · BIBLIOTECA", (body, render, say) => {
      const top = E("div", "display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:8px;margin-bottom:8px");
      const nuevos = HIST.lib.nuevos.length;
      const bl = B("📚 Lore del mundo" + (nuevos ? " (" + nuevos + " nuevo" + (nuevos > 1 ? "s" : "") + ")" : ""), () => cerrarYAbrir(libroListaUI));
      const lg = B("🏆 Logros", () => cerrarYAbrir(logrosUI));
      const cons = B("📖 Consultas (grupo, aldea, bestias…)", () => cerrarYAbrir(_bu));
      for (const b of [bl, lg, cons]) b.style.cssText += ";width:100%;padding:10px 12px;text-align:left";
      top.append(bl, lg, cons);
      body.append(top);
    });
  };
}
function cerrarYAbrir(fn) {
  const sc = NSC;
  if (sc && sc.close)
    sc.close(() => {
      NSC = null;
      busy = false;
      fn();
    });
  else {
    $("npcp") && $("npcp").remove();
    fn();
  }
}
function libroListaUI() {
  const L = libEstado();
  npcPanel("📚 LORE DEL MUNDO", (body) => {
    body.append(E("div", "color:#cfe9c8", "Elige un libro. Lo que descubras sobre los enemigos sirve para todo el grupo; lo que creas, solo para quien lo lea."));
    for (const b of LIBROS) {
      const des = L.des.includes(b.id),
        leido = L.leidos[b.id],
        c = E("div", "display:grid;gap:3px;padding:8px;border:1px solid #4a3d33;border-radius:8px;background:rgba(0,0,0,.2)");
      if (!des) {
        c.append(E("b", "color:#8f8377", "??? · libro sin descubrir"), E("small", "color:#8f8377", b.pista));
      } else {
        const nuevo = L.nuevos.includes(b.id);
        c.append(
          E("b", "color:#ffe9a8", (nuevo ? "✨ " : "") + "«" + b.t + "»"),
          E("small", "color:#b8aa94", "de " + b.autor),
          E("small", "color:" + (leido ? "#9fe3a0" : "#b8aa94"), leido ? "Leído por " + leido.lector + (leido.cree ? " (le creyó)" : " (no le creyó)") + " · " + b.debil : "Sin leer."),
        );
        const bt = B(leido ? "Releer" : "Leer", () => (leido ? libroLeer(b, null) : elegirLector(b)));
        bt.style.cssText += ";justify-self:start;margin-top:4px";
        c.append(bt);
      }
      body.append(c);
    }
  });
}
function elegirLector(b) {
  const hs = U.filter((u) => !u.team && !u.summ && !u.npc && u.alive !== false);
  npcPanel("¿QUIÉN LEE «" + b.t.toUpperCase() + "»?", (body) => {
    body.append(E("div", "color:#cfe9c8", "Lo que el libro le haga pensar queda solo en quien lo lea."));
    const g = E("div", "display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px");
    for (const u of hs) {
      const bt = B(u.name, () => {
        $("npcp") && $("npcp").remove();
        NSC = null;
        busy = false;
        libroLeer(b, u);
      });
      bt.style.cssText += ";width:100%;padding:10px";
      g.append(bt);
    }
    body.append(g);
  });
}
// lector de libro: páginas y, al final, creerle o no
function libroLeer(b, lector) {
  const L = libEstado();
  L.nuevos = L.nuevos.filter((x) => x !== b.id);
  const ov = document.createElement("div");
  ov.id = "libroOv";
  ov.style.cssText =
    "position:fixed;inset:0;z-index:99996;background:rgba(8,6,10,.86);display:flex;align-items:center;justify-content:center;padding:12px";
  const pg = document.createElement("div");
  pg.style.cssText =
    "max-width:640px;width:100%;max-height:92vh;overflow:auto;background:linear-gradient(#e9dcc0,#d8c7a2);color:#2b1d12;border:3px solid #6b4a2b;border-radius:10px;padding:20px 22px;font:17px/1.5 Georgia,serif;box-shadow:0 10px 40px #000";
  let i = 0;
  const pintar = () => {
    pg.replaceChildren();
    const h = document.createElement("div");
    h.innerHTML = "<b style='font-size:20px'>«" + b.t + "»</b><br><i style='font-size:14px'>de " + b.autor + "</i>";
    h.style.marginBottom = "12px";
    const p = document.createElement("p");
    p.textContent = b.txt[i];
    const pie = document.createElement("div");
    pie.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:14px;flex-wrap:wrap";
    const n = document.createElement("small");
    n.textContent = "Página " + (i + 1) + " de " + b.txt.length;
    const bs = document.createElement("div");
    bs.style.cssText = "display:flex;gap:6px;flex-wrap:wrap";
    const mk = (t, fn) => {
      const x = document.createElement("button");
      x.textContent = t;
      x.style.cssText = "padding:7px 12px;border-radius:6px;border:2px solid #6b4a2b;background:#f3e6c8;color:#2b1d12;font:600 15px Georgia,serif;cursor:pointer";
      x.onclick = fn;
      bs.append(x);
    };
    if (i > 0) mk("◀ Atrás", () => (i--, pintar()));
    if (i < b.txt.length - 1) mk("Seguir ▶", () => (i++, pintar()));
    else if (lector) {
      mk("Creerle", () => terminar(true));
      mk("No creerle", () => terminar(false));
    } else mk("Cerrar libro", () => ov.remove());
    pie.append(n, bs);
    pg.append(h, p, pie);
    pg.scrollTop = 0;
  };
  const terminar = (cree) => {
    ov.remove();
    L.leidos[b.id] = { lector: lector.name, cree };
    if (cree) {
      lector.prejLib = lector.prejLib || {};
      for (const [r, n] of b.prej) lector.prejLib[r] = (lector.prejLib[r] || 0) + n;
    }
    const lg = $("log");
    if (lg)
      lg.textContent =
        lector.name +
        (cree ? " le cree al autor: su forma de ver el mundo cambia un poco." : " no le cree al autor, pero se queda con lo que aprendió.") +
        " El grupo aprende: " +
        b.debil;
    try {
      showBanner("¡Debilidad descubierta!");
    } catch (e) {}
    logrosRevisar();
  };
  pintar();
  ov.append(pg);
  document.body.append(ov);
}
function logrosRevisar() {
  const L = libEstado();
  for (const [id, n, d, f] of LOGROS)
    if (!HIST.logros[id] && f(L)) {
      HIST.logros[id] = Date.now();
      try {
        showBanner("🏆 Logro: " + n);
      } catch (e) {}
      const lg = $("log");
      if (lg) lg.textContent += " 🏆 Logro desbloqueado: " + n + ".";
    }
}
function logrosUI() {
  libEstado();
  npcPanel("🏆 LOGROS", (body) => {
    for (const [id, n, d] of LOGROS) {
      const ok = HIST.logros[id];
      body.append(E("div", "padding:8px;border-bottom:1px solid #4a3d33;color:" + (ok ? "#ffe9a8" : "#8f8377"), (ok ? "🏆 " : "🔒 ") + n + " — " + d));
    }
  });
}

/* ===================== 2. ÁNIMO ===================== */
function animoDe(u) {
  if (u.animo == null) u.animo = 70;
  return u.animo;
}
function animoSumar(us, n, motivo) {
  for (const u of us) u.animo = Math.max(0, Math.min(100, animoDe(u) + n));
  const lg = $("log");
  if (lg && motivo) lg.textContent += " " + motivo;
}
const heroesVivos = () => U.filter((u) => !u.team && !u.summ && !u.npc && u.alive);
{
  const _rw = window.roundWon;
  window.roundWon = function () {
    try {
      animoSumar(heroesVivos(), +8, "");
    } catch (e) {}
    return _rw.apply(this, arguments);
  };
  const _ns = window.nextStage;
  window.nextStage = function () {
    const r = _ns.apply(this, arguments);
    try {
      const L = $("log"),
        hs = heroesVivos();
      if (L && /Sin comida/.test(L.textContent)) animoSumar(hs, -10, "El hambre baja el ánimo.");
      else if (HIST.fase === "brasa") animoSumar(hs, +3, "");
      // pelear al lado de alguien que odia
      for (const a of hs) if (hs.some((b) => b !== a && prejDir(a, b) <= -30)) a.animo = Math.max(0, animoDe(a) - 5);
      campoLlegadas();
    } catch (e) {}
    return r;
  };
  const _bs = window.beginSafe;
  window.beginSafe = function () {
    const r = _bs.apply(this, arguments);
    try {
      animoSumar(heroesVivos(), PUEBLO ? +5 : +15, "");
      if (!PUEBLO) campoFiltrar();
    } catch (e) {}
    return r;
  };
}
// una heroína cae: el resto pierde ánimo
setInterval(() => {
  if (typeof U === "undefined" || SAFE) return;
  for (const u of U)
    if (!u.team && !u.summ && !u.npc) {
      if (u._vivaAntes && !u.alive) animoSumar(heroesVivos(), -6, "");
      u._vivaAntes = !!u.alive;
    }
}, 500);

/* ===================== 3. RECARGO DEL CAMPAMENTO ===================== */
let campVendedor = null;
function campPrecio(p) {
  if (!SAFE || PUEBLO || !p) return p;
  libEstado();
  const pr = HIST.prej || 0, // prejuicio de la gente contra la raza de tu personaje
    v = Math.min(10, HIST.npcVinc[campVendedor] || 0);
  let m = 1.25;
  if (pr < 0) m += 0.25 * Math.min(1, -pr / 20);
  m -= 0.02 * v;
  return Math.max(p, Math.round(p * m));
}
{
  const _t2 = window.safeTalk2;
  window.safeTalk2 = function (npc) {
    campVendedor = npc && npc.role;
    return _t2.apply(this, arguments);
  };
  let oro0 = null;
  const _g = window.goldSet;
  window.goldSet = function () {
    try {
      if (oro0 != null && GOLD < oro0 && SAFE && !PUEBLO && campVendedor) {
        libEstado();
        HIST.npcVinc[campVendedor] = Math.min(10, (HIST.npcVinc[campVendedor] || 0) + 1);
      }
      oro0 = GOLD;
    } catch (e) {}
    return _g.apply(this, arguments);
  };
}

/* ===================== 4. NPCs QUE LLEGAN DE A UNO ===================== */
// [clave, roles que aparecen, nombre para el aviso]
const CAMPO_ORDEN = [
  ["mercader", ["mercader", "bld_mercado"], "el Mercader"],
  ["curandera", ["curandera", "casa"], "la Curandera"],
  ["herrera", ["herrero", "bld_herreria"], "la Herrera"],
  ["marta", ["aldeano1"], "Marta"],
  ["mirta", ["papiros"], "la escriba Mirta"],
  ["vanna", ["escuadra", "torre", "bld_gremio"], "la secretaria Vanna"],
  ["burdel", ["burdel", "bld_burdel", "margarett", "analstacia", "conchita", "ragkma", "victida"], "Abigail, Siri y las chicas del burdel"],
];
const CAMPO_FIJOS = ["fogata", "c_salida", "taberna"]; // la taberna es la cárcel
const CAMPO_CADA = 2; // rondas entre una llegada y la siguiente
function campoRoles() {
  libEstado();
  const r = new Set(CAMPO_FIJOS);
  for (const [k, roles] of CAMPO_ORDEN) if (HIST.campo.includes(k)) roles.forEach((x) => r.add(x));
  if (HIST.campo.includes("ximena")) ["biblio", "bld_biblioteca"].forEach((x) => r.add(x));
  return r;
}
function campoFiltrar() {
  const ok = campoRoles();
  for (let i = U.length - 1; i >= 0; i--) {
    const u = U[i];
    if (u.npc && u.role && !ok.has(u.role)) U.splice(i, 1);
  }
  floorDirty = true;
}
function campoLlegadas() {
  libEstado();
  if (HIST.fase === "nuevo" || HIST.fase === "mina") return;
  HIST.campoRonda = (HIST.campoRonda || 0) + 1;
  const sig = CAMPO_ORDEN.find(([k]) => !HIST.campo.includes(k));
  if (!sig) return;
  // el primero (el mercader) llega enseguida; después, cada pocas rondas
  if (HIST.campo.length && HIST.campoRonda < CAMPO_CADA) return;
  HIST.campoRonda = 0;
  HIST.campo.push(sig[0]);
  const lg = $("log");
  if (lg) lg.textContent += " 🏕 Llegó " + sig[2] + " al campamento.";
  try {
    showBanner("🏕 Llegó " + sig[2]);
  } catch (e) {}
}
// Ximena se recluta en Brasa, en el Gremio de Herreros (botón agregado en gremioBrasaUI, juego-25)
async function ximenaReclutar(lead) {
  $("npcp") && $("npcp").remove();
  NSC = null;
  busy = false;
  const v = await elegir(
    "XIMENA, BIBLIOTECARIA",
    "Entre pilas de registros del gremio, una mujer de anteojos levanta la vista. «Shh. Estoy ordenando cuarenta años de cuentas mal hechas. ¿Ustedes son las del campamento? Dicen que no tienen ni un libro. Eso es casi un crimen.»",
    [
      ["Invitarla al campamento", 1, "«Vente con nosotras. Te armamos una biblioteca.»"],
      ["Dejarla trabajar", 0, "Quizás otro día."],
    ],
  );
  if (v !== 1) return;
  libEstado();
  HIST.campo.push("ximena");
  const lg = $("log");
  if (lg) lg.textContent = "Ximena acepta: «Si voy a vivir entre salvajes, por lo menos que sean salvajes que leen.» La biblioteca del campamento queda abierta.";
  try {
    showBanner("📚 Ximena se une al campamento");
  } catch (e) {}
}

/* ===================== 5. ARREGLO: HUEVO CONGELABA LA PARTIDA ===================== */
// Después de comerciar, el juego quedaba "en el menú" con el menú escondido y no respondía.
window.huevoTalk = function (h, t) {
  npcScene(t, h, "huevo");
  busy = false;
  const iv = setInterval(() => {
    if (NSC || $("vn") || $("npcp")) return;
    clearInterval(iv);
    if (mode === "menu") {
      mode = null;
      sel = null;
      try {
        hideMenu();
      } catch (e) {}
    }
    busy = false;
    floorDirty = true;
  }, 300);
};

/* ===================== 6. ARREGLOS (probados el 8/12) ===================== */
// a) Monstruos grandes reclutados (por ejemplo Mamporro desde la cárcel): se dibujaban gigantes.
//    En el grupo miden como mucho 1,35 veces un personaje (Ondra, la gigante, mide 1,73: sigue siendo la más alta).
const RECLUTA_MAX = 1.35;
{
  const _d = window.drawU;
  window.drawU = function (u, now) {
    const im = u && IM[u.img];
    if (!u || u.team || u.npc || !im || u.img === "h9" || u.gigante || !im.height) return _d.apply(this, arguments);
    const tope = refAltura() * RECLUTA_MAX;
    if (im.height <= tope) return _d.apply(this, arguments);
    const s0 = S;
    S = (s0 * tope) / im.height;
    try {
      return _d.apply(this, arguments);
    } finally {
      S = s0;
    }
  };
}
// b) Ondra: si la misión terminaba por tiempo (aguantar 5 turnos) o con el ⏭ de pruebas, el texto decía
//    que se unía pero ella desaparecía. Ahora la pelea con Ondra no se corta por tiempo, el ⏭ dispara
//    su rendición, y si igual termina sin el evento, se une al grupo de todos modos.
{
  const _ce = window.checkEnd;
  window.checkEnd = function () {
    if (MISION && MISION.esp === "ondra" && MISION.estado === "jugando" && MISION.tipo === "aguantar") MISION.tipo = "ondra";
    return _ce.apply(this, arguments);
  };
  const sk = $("skipCamp");
  if (sk) {
    const viejo = sk.onclick;
    sk.onclick = (e) => {
      const o = U.find((u) => u.ondraEv && u.alive);
      if (o && MISION && MISION.esp === "ondra" && typeof ondraSeRinde === "function") {
        busy = false;
        hideMenu();
        o.hp = Math.ceil(o.mhp * 0.25);
        ondraSeRinde(o);
        return;
      }
      return viejo && viejo.call(sk, e);
    };
  }
  const _mc = window.misionCerrar;
  window.misionCerrar = function () {
    const esOndra = MISION && MISION.esp === "ondra",
      o = esOndra ? MISION.ondra || U.find((u) => u.ondraEv) : null;
    const r = _mc.apply(this, arguments);
    if (esOndra && HIST.ondra !== 2) {
      HIST.ondra = 2;
      if (o) {
        o.ondraEv = false;
        o.team = 0;
        o.img = "h9";
        o.alive = true;
        o.alpha = 1;
        o.boss = false;
        o.hp = Math.max(1, Math.ceil(o.mhp * 0.5));
        if (!U.includes(o)) U.push(o);
      }
    }
    return r;
  };
}
// c) "Ir a Brasa" no aparecía después de algunas rondas (Tomás quedó atrapado entre la mina y el
//    campamento usando el ⏭). Red de seguridad: si ya pasaste por Brasa, el botón siempre aparece,
//    aunque otra parte del cierre de ronda falle; y si la fase quedó mal, se corrige.
{
  const _rw = window.roundWon;
  window.roundWon = function () {
    let r, err;
    try {
      r = _rw.apply(this, arguments);
    } catch (e) {
      err = e;
      console.error(e);
    }
    try {
      if (HIST && HIST.fase !== "brasa" && HIST.vistos && HIST.vistos.llegada) HIST.fase = "brasa";
      const L = $("log");
      if (L && HIST && HIST.fase === "brasa" && !SAFE && ![...L.querySelectorAll("button")].some((b) => /Ir a Brasa/.test(b.textContent))) {
        const b = document.createElement("button");
        b.className = "pri";
        b.textContent = "Ir a Brasa →";
        b.onclick = () => {
          STREAK = 0;
          L.textContent = "";
          enterPueblo();
        };
        L.append(" ", b);
      }
    } catch (e) {}
    if (err && !r) return;
    return r;
  };
}
