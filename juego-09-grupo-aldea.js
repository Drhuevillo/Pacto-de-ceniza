/* ============================================================================
 * juego-09-grupo-aldea.js  ·  Grupo y aldea
 * ----------------------------------------------------------------------------
 * Panel Grupo (solo lectura), NPCs fijos, afinidades y tomos.
 *
 * Forma parte del juego (juego.html). Los archivos juego-NN-*.js se cargan EN
 * ORDEN y comparten el mismo ámbito global: lo declarado en uno se puede usar
 * en los siguientes (y las funciones, en cualquiera una vez cargado todo).
 *
 * Declaraciones de este archivo:
 *   NPCF, NPCKEY, npcApply, aldeaTab, grupoUI, AFFN, affOf, isMago, elOf, elInfo, elAdd, newTome, giveTome, tomeSync, tomeUse, tomeLock
 * ============================================================================ */
/** Fichas fijas de las NPC (raza, clase, nivel, elemento…). */
const NPCF = {
  Mercader: {
    race: "humano",
    cls: "ladron",
    lv: 3,
    hp: 24,
    atk: 8,
    def: 2,
    mov: 4,
    rng: 1,
    spd: 7,
    skl: 6,
    pers: "amable",
    trade: "none",
    job: "Comercio (tienda de pociones y objetos)",
    fav: "Pastel de miel",
    hate: "Estofado",
    bio: "Regatea hasta con los muertos. Detrás de la sonrisa tiene manos rápidas y una daga que nunca enseña.",
    wp: [
      { n: "Daga fina", k: "corta", a: 1, m: 1, d: 0, p: 0.1 },
      { n: "Monedas arrojadizas", k: "larga", a: -1, m: 0, d: 0, p: 0.05, r: 1 },
    ],
  },
  Herrera: {
    race: "elemental",
    element: "fuego",
    cls: "guerrera",
    lv: 5,
    hp: 40,
    atk: 11,
    def: 5,
    mov: 2,
    rng: 1,
    spd: 2,
    skl: 3,
    pers: "agresivo",
    trade: "herrero",
    job: "Herrería (mejora de armas)",
    fav: "Carne asada",
    hate: "Sopa de hierbas",
    bio: "Un espíritu de fuego que encontró su sitio en la fragua. Golpea igual de fuerte el hierro y a quien la subestime.",
    wp: [
      { n: "Martillo de forja", k: "corta", a: 2, m: -1, d: 1, p: -0.05, s: -1 },
      { n: "Cubo de agua hirviendo", k: "larga", a: 0, m: 0, d: 0, p: 0, r: 1 },
    ],
  },
  Curandera: {
    race: "humano",
    cls: "curandera",
    lv: 4,
    hp: 24,
    atk: 4,
    def: 1,
    mov: 3,
    rng: 2,
    spd: 4,
    skl: 5,
    pers: "bueno",
    trade: "sanador",
    job: "Botica y posada (cura al grupo)",
    fav: "Frutas",
    hate: "Carne asada",
    healer: true,
    bio: "Conoce cada hierba del camino y no le pregunta a nadie de qué lado peleó antes de curarlo.",
    wp: [
      { n: "Báculo de hierbas", k: "magia", a: 0, m: 0, d: 0, p: 0 },
      { n: "Frasco de ácido", k: "larga", a: 2, m: 0, d: 0, p: 0, r: 1 },
    ],
  },
  Marta: {
    race: "humano",
    cls: "tanque",
    lv: 2,
    hp: 34,
    atk: 5,
    def: 4,
    mov: 2,
    rng: 1,
    spd: 3,
    skl: 2,
    pers: "amable",
    trade: "cocinero",
    job: "Taberna (comida y rumores)",
    fav: "Pan con queso",
    hate: "Sopa de hierbas",
    bio: "Dirige la taberna con un solo barril y mucha paciencia. Si hay pelea, el barril también sirve de escudo.",
    wp: [
      { n: "Rodillo de cocina", k: "corta", a: 0, m: 0, d: 0, p: 0 },
      { n: "Barril de cerveza", k: "corta", a: 1, m: -1, d: 1, p: -0.05 },
    ],
  },
  "Escriba Mirta": {
    race: "humano",
    cls: "exorcista",
    lv: 4,
    hp: 22,
    atk: 7,
    def: 1,
    mov: 3,
    rng: 2,
    spd: 4,
    skl: 6,
    pers: "timido",
    trade: "none",
    job: "Escriba (vende papiros de promoción)",
    fav: "Sopa de hierbas",
    hate: "Pastel de miel",
    bio: "Pálida, callada y llena de tatuajes que son hechizos. Sabe qué papiros cambian el destino de una guerrera.",
    wp: [
      { n: "Daga ritual", k: "corta", a: 1, m: 0, d: 0, p: 0.05 },
      { n: "Pergaminos sellados", k: "larga", a: 0, m: 1, d: 0, p: 0, r: 1 },
    ],
  },
  "Secretaria Vanna": {
    race: "humano",
    cls: "espadachina",
    lv: 5,
    hp: 30,
    atk: 9,
    def: 3,
    mov: 3,
    rng: 1,
    spd: 5,
    skl: 5,
    pers: "neutral",
    trade: "cazador",
    job: "Secretaría de la escuadra (gestiona el grupo)",
    fav: "Carne asada",
    hate: "Frutas",
    bio: "Lleva las cuentas de la escuadra y no olvida un rastro. Su estoque está tan afilado como su libro de registros.",
    wp: [
      { n: "Estoque", k: "corta", a: 1, m: 1, d: 0, p: 0.1 },
      { n: "Espada y escudo", k: "corta", a: 0, m: -1, d: 2, p: -0.05 },
    ],
  },
  "Intendenta Orlana": {
    race: "humano",
    cls: "striker",
    lv: 4,
    hp: 28,
    atk: 8,
    def: 3,
    mov: 3,
    rng: 1,
    spd: 5,
    skl: 4,
    pers: "neutral",
    trade: "vigia",
    job: "Intendencia (orden y suministros)",
    fav: "Pan con queso",
    hate: "Estofado",
    bio: "Nada se pierde ni se roba bajo su vigilancia. La escoba es para el polvo… y para los que se acercan de noche.",
    wp: [
      { n: "Escoba de combate", k: "corta", a: 0, m: 0, d: 0, p: 0.05 },
      { n: "Escoba de mango largo", k: "media", a: 1, m: -1, d: 0, p: 0, r: 1 },
    ],
  },
  Abigail: {
    race: "humano",
    cls: "bardo",
    lv: 3,
    hp: 20,
    atk: 5,
    def: 1,
    mov: 4,
    rng: 1,
    spd: 6,
    skl: 5,
    pers: "amable",
    trade: "none",
    job: "Casa de las artistas (DLC)",
    fav: "Pastel de miel",
    hate: "Carne asada",
    noAtk: true,
    bio: "Voz de seda y oído para cada secreto. Una canción suya cambia el humor de un salón entero.",
    wp: [{ n: "Laúd", k: "magia", a: 0, m: 0, d: 0, p: 0 }],
  },
  Margarett: {
    race: "humano",
    cls: "striker",
    lv: 4,
    hp: 28,
    atk: 8,
    def: 2,
    mov: 4,
    rng: 1,
    spd: 6,
    skl: 5,
    pers: "agresivo",
    trade: "none",
    job: "Trabajadora de la noche (burdel)",
    fav: "Estofado",
    hate: "Pastel de miel",
    noAtk: true,
    bio: "Margarett «La Vaciadora»: punk de pelo verde, cigarro siempre encendido y una mirada que desarma. Más fuerte de lo que aparenta, en el burdel nadie le falta el respeto dos veces.",
    wp: [{ n: "Puños tachonados", k: "corta", a: 1, m: 0, d: 0, p: 0.05 }],
  },
  Analstacia: {
    race: "elfo",
    cls: "curandera",
    lv: 3,
    hp: 22,
    atk: 4,
    def: 1,
    mov: 3,
    rng: 2,
    spd: 5,
    skl: 6,
    pers: "neutral",
    trade: "none",
    job: "Cortesana y escriba nocturna (burdel)",
    fav: "Frutas",
    hate: "Estofado",
    healer: true,
    noAtk: true,
    bio: "Elfa de piel morena y anteojos, siempre con un libro y una bata de seda. Habla bajito, observa mucho y recuerda todo lo que se dice en el salón.",
    wp: [{ n: "Báculo de hierbas", k: "magia", a: 0, m: 0, d: 0, p: 0 }],
  },
  Conchita: {
    race: "demonio",
    cls: "ladron",
    lv: 4,
    hp: 26,
    atk: 8,
    def: 1,
    mov: 5,
    rng: 1,
    spd: 8,
    skl: 6,
    pers: "malo",
    trade: "none",
    job: "Trabajadora de la noche (burdel)",
    fav: "Carne asada",
    hate: "Frutas",
    bio: "Demonia roja de cuernos dorados y mirada de cazadora. Pícara, rápida y peligrosa: sonríe antes de morder.",
    wp: [{ n: "Garras", k: "corta", a: 1, m: 1, d: 0, p: 0.1 }],
  },
  Ragkma: {
    race: "orco",
    cls: "striker",
    lv: 5,
    hp: 40,
    atk: 9,
    def: 3,
    mov: 3,
    rng: 1,
    spd: 3,
    skl: 3,
    pers: "agresivo",
    trade: "none",
    job: "Patovica del burdel",
    fav: "Estofado",
    hate: "Pastel de miel",
    bio: "Orca enorme y simpática que cuida la puerta del burdel con un garrote y un manojo de llaves. Nadie vuelve a faltarle el respeto a la casa.",
    wp: [{ n: "Garrote", k: "media", a: 1, m: -1, d: 0, p: 0 }],
  },
  Victida: {
    race: "humano",
    cls: "bardo",
    lv: 4,
    hp: 24,
    atk: 5,
    def: 1,
    mov: 4,
    rng: 1,
    spd: 5,
    skl: 6,
    pers: "cruel",
    trade: "none",
    job: "Trabajadora de la noche (burdel)",
    fav: "Pastel de miel",
    hate: "Frutas",
    noAtk: true,
    bio: "Vampira de pelo azul que solo atiende de noche. Elegante, con copa de vino en la mano y una sonrisa de colmillos. Su voz hipnotiza.",
    wp: [{ n: "Voz hechizante", k: "magia", a: 0, m: 0, d: 0, p: 0 }],
  },
  Siri: {
    race: "elfo",
    cls: "ladron",
    lv: 3,
    hp: 20,
    atk: 7,
    def: 1,
    mov: 4,
    rng: 1,
    spd: 7,
    skl: 6,
    pers: "malo",
    trade: "none",
    job: "Casa de las artistas (DLC)",
    fav: "Frutas",
    hate: "Estofado",
    bio: "Juguetona y traviesa, con dedos más rápidos que su lengua. Lo que no se atornilla, desaparece.",
    wp: [{ n: "Dagas", k: "corta", a: 1, m: 1, d: 0, p: 0.1 }],
  },
};
const NPCKEY = { "Abigail y Siri": "Abigail" };
/** Aplica el estado de un NPC (reclutado, presente…). */
function npcApply(u, name) {
  const k = NPCKEY[name] || name,
    f = NPCF[k];
  if (!f) return;
  u.ficha = k;
  u.race = f.race;
  u.fem = true;
  u.element = f.element || null;
  u.cls = f.cls;
  u.lv = f.lv;
  u.hp = u.mhp = f.hp;
  u.atk = f.atk;
  u.def = f.def;
  u.mov = f.mov;
  u.rng = f.rng;
  u.spd = f.spd;
  u.skl = f.skl;
  u.wp = f.wp.map((w) => Object.assign({}, w));
  u.wi = 0;
  u.pers = f.pers;
  u.trade = f.trade;
  u.fav = f.fav;
  u.hate = f.hate;
  u.resp = 0;
  u.mor = 0;
  if (f.healer) u.healer = true;
  if (f.noAtk) u.noAtk = true;
}
/** Pestaña Aldea del panel de Ximena. */
function aldeaTab(bx) {
  bx.append(
    gEl(
      "small",
      "color:#b8aa94",
      "Las PNJ del campamento ya tienen ficha completa (clase, estadísticas, armas, carácter, oficio y gustos) para cuando sean reclutables. Hoy solo atienden su puesto.",
    ),
  );
  Object.entries(NPCF).forEach(([k, f]) => {
    const c = gEl(
      "div",
      "border:1px solid #5a4a3d;border-radius:5px;padding:6px 8px;display:grid;gap:3px",
    );
    c.append(
      gEl(
        "b",
        "color:#f0d58c",
        k +
          " · " +
          (RN[f.race] || f.race) +
          (f.element ? " de " + f.element : "") +
          " · " +
          CLS[f.cls].n +
          " · Nv " +
          f.lv +
          " · " +
          gn({ fem: true }, f.pers) +
          " · ♀ Mujer", // v100: género asentado (las PNJ del campamento son todas mujeres)
      ),
    );
    c.append(
      gEl(
        "span",
        "",
        "PV " +
          f.hp +
          " · ATQ " +
          f.atk +
          " · DEF " +
          f.def +
          " · MOV " +
          f.mov +
          " · RNG " +
          f.rng +
          " · VEL " +
          f.spd +
          " · HAB " +
          f.skl +
          " · Habilidad: " +
          CLS[f.cls].sk,
      ),
    );
    c.append(
      gEl(
        "span",
        "",
        "Armas: " +
          f.wp
            .map(
              (w) =>
                w.n +
                " (" +
                (w.k || "corta") +
                (w.a ? ", ATQ " + (w.a > 0 ? "+" : "") + w.a : "") +
                (w.m ? ", MOV " + (w.m > 0 ? "+" : "") + w.m : "") +
                (w.d ? ", DEF " + (w.d > 0 ? "+" : "") + w.d : "") +
                (w.r ? ", rango +" + w.r : "") +
                ")",
            )
            .join(" / "),
      ),
    );
    c.append(
      gEl(
        "small",
        "color:#b8aa94",
        "Puesto: " +
          f.job +
          (f.trade !== "none" ? " · Oficio: " + TRN[f.trade] + " — " + gtxt(TRD[f.trade]) : "") +
          " · Le gusta: " +
          f.fav +
          " · No tolera: " +
          f.hate,
      ),
    );
    c.append(gEl("small", "color:#cfe9c8;font-style:italic", f.bio));
    bx.append(c);
  });
}
/** Panel Grupo/Aldea/Bestias/… (lo abre Ximena en la biblioteca). SOLO LECTURA: no permite cambiar carácter, afinidad ni oficio. */
function grupoUI(tab) {
  if (tab) GTAB = tab;
  let ov = $("grupoUI");
  if (ov) ov.remove();
  const ro = campRoster().filter((u) => !u.perm);
  ro.forEach(profEnsure);
  const camp = campOn();
  if (!camp && GTAB !== "grupo" && GTAB !== "aldea") GTAB = "grupo";
  ov = gEl(
    "div",
    'position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:10px;background:rgba(5,7,15,.88);font-family:"Courier New",ui-monospace,monospace;color:#f8edcf;text-shadow:1px 1px 0 #000',
  );
  ov.id = "grupoUI";
  const bx = gEl(
    "div",
    "box-sizing:border-box;width:min(880px,98vw);max-height:94vh;overflow:auto;padding:12px 14px;border:2px solid #f0d58c;border-radius:8px;background:rgba(20,15,12,.97);display:grid;gap:8px;align-content:start",
  );
  ov.append(bx);
  const hd = gEl("div", "display:flex;gap:6px;flex-wrap:wrap;align-items:center");
  hd.append(gEl("b", "color:#f0d58c;font-size:16px;margin-right:8px", "👥 Grupo · Oro " + GOLD));
  [
    ["grupo", "Grupo"],
    ["aldea", "Aldea (PNJ)"],
    ["bestias", "Bestias"],
    ["comer", "Comer"],
    ["prod", "Producir"],
    ["guardia", "Guardia"],
    ["lider", "Líder"],
  ]
    .filter((t) => camp || t[0] === "grupo" || t[0] === "aldea")
    .forEach(([k, n]) => {
      const b = gBtn(n, () => {
        GMSG = "";
        grupoUI(k);
      });
      if (GTAB === k) b.style.background = "#8a6a2a";
      hd.append(b);
    });
  const cl = gBtn("Cerrar", () => {
    VT = null;
    ov.remove();
  });
  cl.style.marginLeft = "auto";
  hd.append(cl);
  bx.append(hd);
  if (GMSG) bx.append(gEl("div", "color:#cfe9c8;font-style:italic", GMSG));
  const al = ro.filter((u) => u.alive !== false),
    cook = al.find((u) => u.trade === "cocinero");
  if (GTAB === "aldea") aldeaTab(bx);
  else if (GTAB === "bestias") bestiasTab(bx, ro);
  else if (GTAB === "grupo") {
    bx.append(
      gEl(
        "small",
        "color:#b8aa94",
        "Ficha de consulta: carácter, afinidad y oficio son fijos y no se pueden cambiar. Respeto: +1 por ronda ganada; con 3 o más podés proponerla como líder.",
      ),
    );
    ro.forEach((u) => {
      const r = gEl(
          "div",
          "border:1px solid #5a4a3d;border-radius:5px;padding:6px 8px;display:grid;gap:4px",
        ),
        tn = ro.filter((o) => o !== u && bl(u, o) < 0).map((o) => o.name);
      r.append(
        gEl(
          "b",
          "color:#f0d58c",
          (u.leader ? "👑 " : "") +
            u.name +
            " · " +
            ((isF(u) ? RNF : RN)[u.race] || RN[u.race] || u.race || "?") +
            (u.cls && CLS[u.cls] ? " · " + clsN(u.cls, u) : u.role ? " · " + ROLE[u.role] : "") +
            " · Nv " +
            (u.lv || 1),
        ),
      );
      const l = gEl("div", "display:flex;gap:8px;flex-wrap:wrap;align-items:center");
      l.append(
        // v100: el género queda asentado en la ficha (va a importar mucho a futuro)
        gEl(
          "span",
          "padding:2px 8px;border:1px solid #6a5a3a;border-radius:5px;background:rgba(40,30,20,.6)",
          "Género: " + (isF(u) ? "♀ Mujer" : "♂ Hombre"),
        ),
        gEl(
          "span",
          "padding:2px 8px;border:1px solid #6a5a3a;border-radius:5px;background:rgba(40,30,20,.6)",
          "Carácter: " + gn(u, u.pers),
        ),
        gEl(
          "span",
          "padding:2px 8px;border:1px solid #6a5a3a;border-radius:5px;background:rgba(40,30,20,.6)",
          "Afinidad: " + AFFN[affOf(u)],
        ),
        gEl(
          "span",
          "padding:2px 8px;border:1px solid #6a5a3a;border-radius:5px;background:rgba(40,30,20,.6)",
          "Oficio: " + TRN[u.trade || "none"],
        ),
        gEl(
          "span",
          "",
          "Respeto " +
            (u.resp || 0) +
            (u.resp >= 3 ? " ✔" : "") +
            " · Moral " +
            ((u.mor || 0) > 0 ? "+" : "") +
            (u.mor || 0),
        ),
      );
      r.append(l);
      // v102: Petra equipada y cambio de Petra (solo entre peleas)
      if (u.race === "petra" && typeof petraFila === "function") r.append(petraFila(u, () => grupoUI(tab)));
      r.append(
        gEl(
          "small",
          "color:#b8aa94",
          "Le gusta: " +
            (u.fav || "—") +
            " · No tolera: " +
            (u.hate || "—") +
            " · " +
            gn(u, u.pers) +
            ": " +
            PERSD[u.pers] +
            " · Afinidad " +
            (typeof afinTexto === "function"
              ? afinTexto(u)
              : AFFN[affOf(u)] + " (débil al " + AFFN[WK[affOf(u)]].toLowerCase() + ", resiste " + AFFN[BEATS[affOf(u)]].toLowerCase() + ")") +
            (u.trade && u.trade !== "none" && TRN[u.trade] ? " · " + TRN[u.trade] + ": " + gtxt(TRD[u.trade]) : "") +
            (tn.length ? " · Tensión con: " + tn.join(", ") : ""),
        ),
      );
      bx.append(r);
    });
  } else if (GTAB === "comer") {
    bx.append(
      gEl(
        "small",
        "color:#b8aa94",
        "Comida de campamento: " +
          MEAL +
          " oro por persona (gratis con un cocinero). Su plato favorito: +2 moral, uno neutro: +1, uno que no tolera: −1. Moral +1: +1 ATQ · +2: +1 DEF también · se pierde al terminar la próxima ronda.",
      ),
    );
    if (cook)
      bx.append(gEl("div", "color:#9fd49b", "Cocina " + cook.name + ": las comidas son gratis."));
    ro.forEach((u) => {
      const done = usd("eat:" + u.name) > 0,
        r = gEl(
          "div",
          "display:flex;gap:8px;flex-wrap:wrap;align-items:center;border:1px solid #5a4a3d;border-radius:5px;padding:5px 8px",
        );
      let food = u.fav;
      r.append(
        gEl("b", "min-width:90px", u.name),
        gSel(
          FOODS.map((f) => [f, f]),
          food,
          (v) => (food = v),
          done,
        ),
        gBtn(
          done ? "Ya comió" : "Servir" + (cook ? "" : " (" + MEAL + " oro)"),
          () => {
            if (!cook && GOLD < MEAL) {
              GMSG = "No alcanza el oro.";
              return grupoUI();
            }
            if (!cook) {
              GOLD -= MEAL;
              goldSet();
            }
            let d = food === u.fav ? 2 : food === u.hate ? -1 : 1;
            if (ldrT("cocinero")) d++;
            u.mor = Math.max(-2, Math.min(3, (u.mor || 0) + d));
            use("eat:" + u.name);
            let t =
              u.name + " come " + food.toLowerCase() + " (" + (d > 0 ? "+" : "") + d + " moral).";
            if (cook && cook !== u && food === u.fav) {
              addB(cook, u, 1);
              t += " A " + cook.name + " le sale bien: +1 vínculo.";
            }
            GMSG = t;
            grupoUI();
          },
          done,
        ),
        gEl("span", "color:#cfe9c8", "Moral " + ((u.mor || 0) > 0 ? "+" : "") + (u.mor || 0)),
      );
      bx.append(r);
    });
  } else if (GTAB === "prod") {
    const any = al.filter((u) => ["alquimista", "herrero", "sanador"].includes(u.trade));
    if (!any.length)
      bx.append(
        gEl(
          "div",
          "",
          "Nadie tiene un oficio de producción (Alquimista, Herrero o Sanador). Asignalo en la pestaña Grupo.",
        ),
      );
    any.forEach((u) => {
      const r = gEl(
        "div",
        "border:1px solid #5a4a3d;border-radius:5px;padding:6px 8px;display:grid;gap:6px",
      );
      r.append(gEl("b", "color:#f0d58c", u.name + " · " + TRN[u.trade]));
      if (u.trade === "alquimista") {
        const k = "prod:" + u.name,
          n = ldrT("alquimista") ? 2 : 1;
        r.append(
          gBtn(
            "Preparar pociones (+" + n + " poción a todas)",
            () => {
              al.forEach((x) => (x.pot = Math.min(9, (x.pot || 0) + n)));
              use(k);
              GMSG = u.name + " prepara pociones para todo el grupo.";
              grupoUI();
            },
            usd(k) > 0,
          ),
        );
      }
      if (u.trade === "sanador") {
        const k = "prod:" + u.name;
        r.append(
          gBtn(
            gtxt("Atender heridas (cura 25 % a todas)"),
            () => {
              al.forEach((x) => {
                x.hp = Math.min(x.mhp, x.hp + Math.ceil(x.mhp * 0.25));
              });
              use(k);
              GMSG = u.name + " atiende las heridas del grupo.";
              grupoUI();
            },
            usd(k) > 0,
          ),
        );
      }
      if (u.trade === "herrero") {
        const k = "prod:" + u.name,
          mx = ldrT("herrero") ? 2 : 1;
        let tg = al[0];
        const w = gEl("div", "display:flex;gap:8px;flex-wrap:wrap;align-items:center");
        w.append(
          gSel(
            al.map((x, i) => [
              i,
              x.name + (x.wp ? " · " + wb(x).n + " (" + (wb(x).up || 0) + "/3)" : ""),
            ]),
            0,
            (v) => (tg = al[+v]),
          ),
          gBtn(
            "Mejorar arma gratis (" + (mx - usd(k)) + " restante)",
            () => {
              if (smithFree(tg)) {
                use(k);
                GMSG = u.name + " mejora el arma de " + tg.name + ".";
              } else GMSG = "Esa arma ya está al máximo.";
              grupoUI();
            },
            usd(k) >= mx,
          ),
        );
        r.append(w);
      }
      bx.append(r);
    });
  } else if (GTAB === "guardia") {
    const g = al.find((u) => u.guard),
      l = ldrT("vigia");
    bx.append(
      gEl(
        "div",
        "",
        "Al dormir en el campamento, sin guardia hay 20 % de que roben " +
          Math.min(Math.max(GOLD, 0), 15 + 5 * (ROUND + 1)) +
          " oro. Con guardia común: 8 %. Con un Vigía de guardia (o de líder): 0 %." +
          (l ? " Tu líder es Vigía: no hay robos." : ""),
      ),
    );
    ro.forEach((u) => {
      const r = gEl("div", "display:flex;gap:8px;align-items:center");
      r.append(
        gEl("b", "min-width:90px", u.name + (u.trade === "vigia" ? " 👁" : "")),
        gBtn(u.guard ? "De guardia ✔ (quitar)" : "Poner de guardia", () => {
          const was = u.guard;
          U.concat(BENCH).forEach((x) => (x.guard = false));
          ro.forEach((x) => (x.guard = false));
          u.guard = !was;
          grupoUI();
        }),
      );
      bx.append(r);
    });
    if (g) bx.append(gEl("small", "color:#9fd49b", "Guardia: " + g.name));
  } else if (GTAB === "lider") {
    const L = ldr();
    bx.append(
      gEl(
        "div",
        "color:#f0d58c",
        L
          ? gtxt("👑 Líder actual: " + L.name + " — aliadas a ≤2 casillas de " + gx(L, "ella", "él") + " ganan +1 DEF.")
          : gtxt("No hay líder. " + (hasMale() ? "Un" : "Una") + " líder da +1 DEF a las aliadas cercanas y su oficio da un beneficio extra."),
      ),
    );
    if (L && L.trade !== "none")
      bx.append(
        gEl(
          "small",
          "color:#b8aa94",
          "Beneficio de oficio: " +
            {
              alquimista: "Poción de área cura +3 y pociones +2.",
              herrero: "2 mejoras gratis por campamento.",
              cocinero: "+1 moral extra en cada comida.",
              sanador: "(sin extra por ahora)",
              cazador: "(sin extra por ahora)",
              vigia: "No hay robos en el campamento.",
            }[L.trade],
        ),
      );
    if (usd("vote") > 0 && !VT)
      bx.append(gEl("div", "color:#e9b4a0", "Ya hubo una votación en este campamento."));
    else if (!VT) {
      const cand = ro.filter((u) => u.alive !== false && (u.resp || 0) >= 3 && !u.leader);
      if (!cand.length)
        bx.append(gEl("div", "", "Nadie tiene Respeto 3 todavía (se gana +1 por ronda)."));
      else {
        let ci = 0;
        const w = gEl("div", "display:flex;gap:8px;flex-wrap:wrap");
        w.append(
          gSel(
            cand.map((x, i) => [i, x.name + " (Respeto " + x.resp + ")"]),
            0,
            (v) => (ci = +v),
          ),
          gBtn(L ? "Proponer cambio de líder" : "Proponer como líder", () => {
            VT = { c: cand[ci], pb: {}, k: {}, tries: 3 };
            GMSG = "";
            grupoUI();
          }),
        );
        bx.append(w);
      }
    } else {
      const c = VT.c,
        vs = ro.filter((x) => x !== c && x.alive !== false);
      bx.append(
        gEl(
          "div",
          "color:#f0d58c",
          "Votación: " + c.name + " · Intentos de persuasión: " + VT.tries,
        ),
      );
      let yes = 1;
      vs.forEach((v) => {
        const t = voteTot(v, c),
          P = voteParts(v, c),
          w = P.reduce((m, p) => (p[1] < m[1] ? p : m), P[0]);
        if (t >= 0) yes++;
        const r = gEl(
          "div",
          "display:flex;gap:6px;flex-wrap:wrap;align-items:center;border:1px solid #5a4a3d;border-radius:5px;padding:5px 8px",
        );
        r.append(
          gEl("b", "min-width:90px", v.name),
          gEl(
            "span",
            t >= 0 ? "color:#9fd49b" : "color:#e9b4a0",
            t >= 0 ? "✔ a favor" : "✖ duda: " + w[2],
          ),
        );
        if (t < 0)
          [
            ["prom", "Prometer protección (+2)", 2],
            ["razon", "Razonar (+1)", 1],
            ["amen", "Amenazar (+4, rencor)", 4],
          ].forEach(([k, n, b]) =>
            r.append(
              gBtn(
                n,
                () => {
                  VT.pb[v.name] = (VT.pb[v.name] || 0) + b;
                  VT.k[v.name] = k;
                  VT.tries--;
                  grupoUI();
                },
                VT.tries <= 0,
              ),
            ),
          );
        bx.append(r);
      });
      const w = gEl("div", "display:flex;gap:8px");
      w.append(
        gBtn("Votar ahora (" + yes + " a favor de " + (vs.length + 1) + ")", () => {
          voteResolve(ro);
          grupoUI();
        }),
        gBtn("Cancelar", () => {
          VT = null;
          grupoUI();
        }),
      );
      bx.append(w);
    }
  }
  document.body.append(ov);
}
(function () {
  const b = document.createElement("button");
  b.id = "grpBtn";
  b.type = "button";
  b.textContent = "👥";
  b.title = "Grupo: carácter, oficios, Respeto y líder";
  b.style.cssText =
    "position:fixed;top:4px;left:73%;transform:translateX(-50%);z-index:99980;width:26px;height:26px;padding:0;font-size:14px;line-height:22px;text-align:center;opacity:.8;border:1px solid #f0d58c;border-radius:5px;background:rgba(40,30,50,.85);color:#fff4d5;cursor:pointer";
  b.onclick = () => grupoUI();
})();
/* ===== v74: Mago elemental, afinidad elemental y tomos con usos ===== */
/** Nombres de afinidades elementales. */
const AFFN = { fuego: "Fuego", hielo: "Hielo", rayo: "Rayo" },
  BEATS = { fuego: "hielo", hielo: "rayo", rayo: "fuego" },
  WK = { fuego: "rayo", hielo: "fuego", rayo: "hielo" },
  AFF0 = {
    Kara: "fuego",
    Sera: "hielo",
    Zuri: "rayo",
    Isolde: "hielo",
    Brunna: "fuego",
    Vesper: "rayo",
    Roxy: "fuego",
    "Maga elfa": "hielo",
    Ilvara: "hielo",
  },
  SPAFF = {
    lobo: "hielo",
    minotauro: "fuego",
    cerdo: "fuego",
    demonio_menor: "fuego",
    espectro: "hielo",
    slime: "rayo",
  },
  TOMO_USES = 10;
/** Afinidad elemental de una unidad. */
function affOf(u) {
  if (u.aff) return u.aff;
  let a = null;
  if (u.race === "elemental" && u.element) a = u.element;
  else if (AFF0[u.name]) a = AFF0[u.name];
  else if (u.species && SPAFF[u.species]) a = SPAFF[u.species];
  else if (u.race === "esqueleto" || /^s\d$/.test(u.img) || u.img === "boss") a = "hielo";
  else if (u.race === "orco") a = "fuego";
  else if (u.race === "goblin") a = "rayo";
  else {
    const h = [...(u.name + u.img)].reduce((x, c) => (x * 31 + c.charCodeAt(0)) | 0, 7) >>> 0;
    a = ["fuego", "hielo", "rayo"][h % 3];
  }
  u.aff = a;
  return a;
}
const isMago = (u) => u.cls === "mago" || u.img === "h7";
function elOf(a) {
  if (a.wp) return elemOf(wb(a));
  const e = unitElem(a);
  if (e && !a.cur) a.cur = e;
  return e;
}
function elInfo(a, t) {
  const el = elOf(a);
  if (!el || t.team === a.team) return null;
  const ta = affOf(t),
    aa = affOf(a),
    weak = BEATS[el] === ta,
    res = !weak && (BEATS[ta] === el || ta === el);
  return { el, weak, res, add: (el === aa ? 2 : 1) + (isMago(a) && weak ? 2 : 0) };
}
const elAdd = (a, t) => {
    const i = elInfo(a, t);
    return i ? i.add : 0;
  },
  elMul = (a, t) => {
    const i = elInfo(a, t);
    return i ? (i.weak ? 1.3 : i.res ? 0.7 : 1) : 1;
  },
  elTag = (a, t) => {
    const i = elInfo(a, t);
    return i
      ? i.weak
        ? ", ¡débil al " + AFFN[i.el].toLowerCase() + "!"
        : i.res
          ? ", resiste el " + AFFN[i.el].toLowerCase()
          : ""
      : "";
  };
/** Crea un tomo de magia. */
const newTome = (el) => ({
  n: "Tomo de " + AFFN[el],
  k: "magia",
  a: el === "hielo" ? 0 : -1,
  m: 0,
  d: 0,
  p: 0,
  r: 0,
  e: el,
  mu: TOMO_USES,
  us: TOMO_USES,
  up: 0,
});
function giveTome(u, el) {
  u.wp = u.wp.filter((w) => !w.empty);
  u.wp.push(newTome(el));
  u.wi = Math.min(u.wi || 0, u.wp.length - 1);
  u.noAtk = false;
}
function tomeSync(u) {
  if (!u || !u.wp || u.team) return;
  if (!u.wp.some((w) => w.e || w.empty)) return;
  if (u.wp.some((w) => !w.empty) && u.wp.some((w) => w.empty)) {
    u.wp = u.wp.filter((w) => !w.empty);
    if (u.wi >= u.wp.length) u.wi = 0;
  }
  u.noAtk = u.wp.every((w) => w.empty);
}
/** Gasta un uso del tomo de magia. */
function tomeUse(a) {
  if (a.team || !a.wp) return;
  const w = wb(a);
  if (!w || w.mu == null) return;
  w.us = (w.us == null ? w.mu : w.us) - 1;
  if (w.us > 0) return;
  const P = ctr(a.c, a.r);
  float(P.x, P.y - IM[a.img].height * S - 20, "¡Tomo agotado!", "#ffb08a");
  a.wp.splice(a.wi, 1);
  if (!a.wp.length)
    a.wp.push({ n: "Sin tomo", k: "magia", a: 0, m: 0, d: 0, p: 0, r: 0, empty: 1 });
  a.wi = 0;
  tomeSync(a);
  $("log").textContent += " " + w.n + " se agotó.";
}
const tomeLock = (u) =>
  !u.team &&
  u.wp &&
  u.wp.some((w) => w.e) &&
  !(SAFE || campOn() || (turn === 1 && phase === "player" && !U.some((x) => !x.team && x.done)));
/* ===== v76: Caballería (Carga y Transportar) ===== */
