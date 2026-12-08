/* ===========================================================================
 * creador.js · Lógica del creador de personajes (raza, clase, apariencia, personalidad,
 * afinidad). Al confirmar envía el personaje a la página con postMessage
 * (CUSTOM_CHARACTER_READY) y lo guarda en localStorage (custom_tactical_character).
 * =========================================================================== */

const BODIES = [
    {
      id: "estandar",
      name: "Estándar",
      src: "assets/44133b6a8cf14583.webp",
      thumb: "assets/ee5e1bad7acaa877.webp",
      faces: [
        {
          id: "estandar_rostro_seria",
          name: "Seria",
          src: "assets/c37f82d1be90e6e2.webp",
          thumb: "assets/1010b4a7ad33a7de.webp",
        },
        {
          id: "estandar_rostro_alegre",
          name: "Alegre",
          src: "assets/bda2fae820995a6d.webp",
          thumb: "assets/61ebd02958bb6c01.webp",
        },
        {
          id: "estandar_rostro_picara",
          name: "Pícara",
          src: "assets/eff5c8b4d0670c2f.webp",
          thumb: "assets/df775c324f35b35b.webp",
        },
        {
          id: "estandar_rostro_fiera",
          name: "Fiera",
          src: "assets/3320ef7629419ca9.webp",
          thumb: "assets/7538787f65719b85.webp",
        },
        {
          id: "estandar_rostro_serena",
          name: "Serena",
          src: "assets/f45f807b0451be85.webp",
          thumb: "assets/6f0461ba698e8a17.webp",
        },
      ],
      hair: [
        {
          id: "estandar_pelo_trenza",
          name: "Trenza",
          imgs: {
            negro: {
              src: "assets/e44c069457f17d40.webp",
              thumb:
                "data:image/webp;base64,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",
            },
            blanco: {
              src: "assets/c9c4897f5f52f5e7.webp",
              thumb:
                "data:image/webp;base64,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",
            },
            rubio: { src: "assets/60aa691835e7a1e3.webp", thumb: "assets/9523da938a5cc24c.webp" },
            naranja: { src: "assets/94732831cd9d36f2.webp", thumb: "assets/60497e2dcf00262c.webp" },
            rosa: { src: "assets/ed7e1a392637419c.webp", thumb: "assets/5baeb09a8b44c75c.webp" },
            morado: { src: "assets/45b1c79b7e5fde00.webp", thumb: "assets/2a8c4408b256b723.webp" },
            azul: { src: "assets/083a2bea56d82227.webp", thumb: "assets/d35a9a6de970cffb.webp" },
            verde: { src: "assets/acc203b8cd50a43d.webp", thumb: "assets/7ee5eec63016b704.webp" },
          },
          offsetY: 0,
        },
        {
          id: "estandar_pelo_coleta",
          name: "Coleta",
          imgs: {
            negro: { src: "assets/99ea6868b5d604f8.webp", thumb: "assets/2a850ddf5e456fc3.webp" },
            rosa: { src: "assets/fb067bb86fef7c23.webp", thumb: "assets/134f42cf671bbc70.webp" },
            azul: { src: "assets/f1d5d461e5db8880.webp", thumb: "assets/54164f6d81f838fb.webp" },
            rubio: { src: "assets/21643e2286273e0d.webp", thumb: "assets/6455e65baed3e8f4.webp" },
            verde: { src: "assets/54824edcc7663e90.webp", thumb: "assets/9460984e1c12ebb3.webp" },
            naranja: { src: "assets/9e29ddd5459cb590.webp", thumb: "assets/231a66b2b2be6fd6.webp" },
            morado: { src: "assets/a1658fe35bff11b4.webp", thumb: "assets/5c9c6a5e8c2c1158.webp" },
            blanco: { src: "assets/8f9d954ba9110199.webp", thumb: "assets/e95801db244d2a72.webp" },
          },
          offsetY: 0,
        },
        {
          id: "estandar_pelo_ondas",
          name: "Ondas",
          imgs: {
            blanco: { src: "assets/3c58c3884be0dcd1.webp", thumb: "assets/e488153068e0dd02.webp" },
            negro: {
              src: "assets/d0a21a0efe9211a4.webp",
              thumb:
                "data:image/webp;base64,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",
            },
            rosa: { src: "assets/1265bab1802bfd9b.webp", thumb: "assets/f0a709c6b711e885.webp" },
            azul: { src: "assets/2e70a4caef866e4f.webp", thumb: "assets/9dc1be0e2d47c09e.webp" },
            rubio: { src: "assets/0872595cfc73df91.webp", thumb: "assets/8b4c796cdc78c2f6.webp" },
            verde: { src: "assets/d9a2ccee5ff01958.webp", thumb: "assets/c6aaae61646986df.webp" },
            naranja: { src: "assets/bb892e4178cee23d.webp", thumb: "assets/5630f51e326cced2.webp" },
            morado: { src: "assets/3b9653785c63dea5.webp", thumb: "assets/3a5fcdd08054754c.webp" },
          },
          offsetY: -58,
        },
        {
          id: "estandar_pelo_corto",
          name: "Corto",
          imgs: {
            morado: { src: "assets/7828b36019723895.webp", thumb: "assets/2932b6208825da27.webp" },
            verde: { src: "assets/5e1b58edc6b48257.webp", thumb: "assets/a89c140efa0516ed.webp" },
            naranja: { src: "assets/a7f674e3a0231688.webp", thumb: "assets/fb0bab35187e3a1c.webp" },
            rubio: { src: "assets/0a1306dee5c09dcc.webp", thumb: "assets/5bdfa2b8761b5b19.webp" },
            azul: { src: "assets/2a546824b7d98751.webp", thumb: "assets/ed804f2f4757040e.webp" },
            rosa: { src: "assets/7d4ae7ceb6f021a5.webp", thumb: "assets/203e656dec805ca6.webp" },
            negro: { src: "assets/1ab6b2eb21760c47.webp", thumb: "assets/83b5f0f06a3a89dc.webp" },
            blanco: { src: "assets/6606b8a67771bbdf.webp", thumb: "assets/3cfe7c497d4b1c43.webp" },
          },
          offsetY: 0,
        },
      ],
      makeup: [
        {
          id: "estandar_maquillaje_franja_roja",
          name: "Franja roja",
          src: "assets/1b511bf88ab16ae1.webp",
          thumb:
            "data:image/webp;base64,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",
        },
        {
          id: "estandar_maquillaje_rayas",
          name: "Rayas",
          src: "assets/a4142858f48f9b7f.webp",
          thumb:
            "data:image/webp;base64,UklGRvoEAABXRUJQVlA4TO4EAAAvV8ADEE2QSdvQu/WvePMQ0f8MaLVfAAThv1uE0raNoKJTYPcfsvg+EP2fAICpLAL4KC2io+1/IslRlVRVTQtmZmbGdG/gmCmkuzDDBRwxMzMzM8NQVatKMnvoAL9Ipg6NGaUMyirpA5hCDFnGMuZ7gDmAqcyco7K5QG1g5gPM5hPJkSTJkZyo7Fr6h3vCSQcm4e/QoOIbnGNmtrsq5biRJEmSuUdm11z/f96MNLvSYuWujvQQEBT5P9oEEAjdcefnf1e3zaL3Xfbl9zNrOyO2BCz46T+Wx0LwiO0gUCcd+nTv6YiBRFgNYkDUkBkOSCjExXar9d/9vVjh4x8toAMMBTMBPXAqQCcLUPgghXJBAFB4QEcwA/bStv/uNwAWwBZvv2dL7CU5Z5aAB7JMhBnmkcWEdhqgfRBMALeKmKExQy4zrGNShj4JHJ/YAhxzj86aZIHO6A8bJ9WYOC81IKM4C4YwiMM7oQ5o5I/dLsbtRrTBeTR3x7a3y1wA2Oztzxxs+GH4WHnuUy9CA8wljkg5kWCQIEOmEpdISOmKTDmPErtUfGRBRHjdqJ/MTiP2vrVxwJI5Okv+Rf0MHQ7pWGWnfZSBuyyYF+MRLEe5BDxK0E1gFNAYzigp04UnZh2igBCcBb5pBw3TjyIC3KU14qlziQhTyIs0ezkWMndFpsJHqbsQHyp7Kx0PDIx6enbQWa1Am+FgMnAq2BDsDp7Syjylf24DWqmfTQlMCRYB/wP+gl6LUq9yVo2nvC5xQDMLxTScgjGiYWIBFNBhTosmMwQBznINN54SEQm34RcbE6x+xgRupwDbWXbv+Xi0OIO1LUhMC6ott50PzlxWF1pLVDQLTeM6OGi3tVcbDC/lSJWyxyQAoIlR0zJaFHUdHuCBoNCgQ/yy/xv/+8CUaYzlLcgRJJBESQcdH+/EQI5FVFNeLx7H+C4Hg21DQrZH0enVnxflrCdyb67k22l11HgZOa6K9yhDJEWtQ2BEcEBTajRbJ2jI3rZ9wSq//Sbvv6bx8PPSGSJE2kyREHmCMYKzZA5Nq9BF0AoCSC/MIXTkvqwuNEUsMoLForkjmjioy3kgXtK2h+08CwS9Zm4BoBeT5w0hLx0a/EAFJLqUlgVetO9gXdKAm1xPk2c5DZzgFoN3KDg9BGWbUpTIHew7hwWElhulcoAP0JI01frG9O5mjp9jYNG1FohhCdDMsjTtALeh0I1mA9/+TE6X0uMlHweI2lo6Bp0oxOPuUIM0zgWDL6YZH/J5WkQeb0eBtypaPKQOptZtOM3T0pQ6klgsuqEF4B1cwvpWdJxcD7yaCXmX9HinzztjRLZlANegs7Fp2HbDYZscOnG3dh1lMEQifBw5BHxBBrIgzHFJiDxnEQFQno5wQM8vGTetJGgisQR0V4tK5oURf0hLRf859fLkA6e1hcvabRODs06RnQn61gcnbiIn8n7PUQVMcnv7kJwu3ATdCIAenU8CxgE35jf+fijAoxbd2I4BTwSubfyNEjBHgUfOAQO2fXIUYxGGvyF6xN1VxtgZ3470s43jKOIo5md3tZvPazHtsjrlpJATwEkrysbdFt3d4hJbkrd+XCyAcVJQ3m7SwivwK5flIg/RIVLqwBVElIIgiS0wUkkQBmtoi5473edWOd4BgEU0MmkhCi21iQUI4bfPQfqQsVj0ghYAAA==",
        },
        {
          id: "estandar_maquillaje_puntos",
          name: "Puntos",
          src: "data:image/webp;base64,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5z//+c9//vOf//znP//5z3/+85///Oc///nPf/7zn//85z//+c9//vOf//znP//5z3/+85///Oc///nPf/7zn//85z//+c9//vOf//znP//5z3/+85///Oc///nPf/7zn//85z//+c9//vOf//wfpaWmtQB/3vqf//znP//5z3/+85///Oc///nPf/7zn//85z//+c9//vOf//znP//5z3/+85///Oc///nPf/7zn//85z//+c9//vOf//znP//5z3/+85///Oc///nPf/7zn//85z//+c9//vOf//znP//5z3/+85///Oc///nPf/7zn//85z//+c9//vOf//znP//5z3/+85///Oc///nPf/7zn//85z//+c9//vOf//znP//5z3/+85///Oc///nPf/7zn//85z//+c9//vOf//znP//5z3/+85///Oc///nPf/7zn//85z//+c9//vOf//znP//5z3/+85///Oc///nPf/7zn//85z//+c9//vOf//znP//5z3/+85///Oc///nPf/7zn//85z//+c9//vOf//znP//5z3/+85///Oc///nPf/7zn//85z//+c9//vOf//znP//5z3/+85///Oc///nPf/7zn//85z//+c9//vOf//znP//5z3/+85///Oc///nPf/7zn//85z//+c9//vOf//znP//5z3/+85///Oc///nPf/7zn//85z//+c9//vOf//znP//5z3/+85///Oc///nPf/7zn//85z//+T+VAA==",
          thumb:
            "data:image/webp;base64,UklGRoYAAABXRUJQVlA4THkAAAAvOsAYEFegKJKk5nI+BwjBvyT++FAaSQrzBAdd5P5bQ2KUBgCakKHrG/z/E9EmigGggWLItmci87sVFgDAGf+v/8QuBXhxxCDGRgU55PvU3TAURZIT5X5HQqREFjKQgNgb/lRE/yegwdM20E2no+e7sne67Krc+d0GAA==",
        },
      ],
      supports: { rostros: true, cabello: true, maquillaje_slots: 3 },
    },
    {
      id: "delgado",
      name: "Delgado",
      src: "assets/92b291dd1372b77e.webp",
      thumb: "assets/772982c4616ad890.webp",
      faces: [],
      hair: [],
      makeup: [],
      supports: { rostros: false, cabello: false, maquillaje_slots: 0 },
    },
  ],
  COLS = [
    ["negro", "Negro", "#292629"],
    ["blanco", "Blanco", "#b8b8b8"],
    ["rubio", "Rubio", "#b18a42"],
    ["naranja", "Naranja", "#bd5935"],
    ["rosa", "Rosa", "#c46b83"],
    ["morado", "Morado", "#8757a8"],
    ["azul", "Azul", "#477bc5"],
    ["verde", "Verde", "#5c9b58"],
    // v95-v96: colores de pelos de raza y nuevos
    ["plateado", "Plateado", "#c9d1da"],
    ["rojo", "Rojo", "#9a2a22"],
    ["rojinegro", "Rojinegro", "linear-gradient(#b8261f 50%, #1d1a1a 50%)"],
  ];
const $ = (id) => document.getElementById(id),
  ctx = $("preview").getContext("2d");
ctx.imageSmoothingEnabled = false;
const imgs = new Map();
function image(src) {
  if (!imgs.has(src)) {
    const im = new Image();
    im.onload = () => draw();
    im.src = src;
    imgs.set(src, im);
  }
  return imgs.get(src);
}
const RACES = [
  {
    id: "humano",
    n: "Humano",
    m: {},
    x: "",
    pa: "Ingenio",
    pd: "Mejora adicional aleatoria al subir de nivel.",
    ok: false,
    why: "Todavía no hay niveles.",
    rel: "Odia: Orco (−40), Demonio (−60), Renacido (−50). Le cae bien: Elfo (+20). Entra fácil a pueblos humanos.",
  },
  {
    id: "orco",
    n: "Orco",
    m: { atk: 2 },
    x: "−1 velocidad",
    pa: "Brutalidad",
    pd: "+1 de daño con cada ataque.",
    ok: true,
    rel: "Odia: Humano (−50), Elfo (−50). Le cae bien: Enano (+20), Gigante (+20). Un orco bueno gana Respeto doble.",
  },
  {
    id: "esqueleto",
    n: "Renacido",
    lore: "Los Renacidos murieron y volvieron porque algo los ata a este mundo: algo pendiente o algo que no pudieron soltar. No se pudren, pero tampoco se regeneran: lo que pierden lo recomponen con huesos y carne de otros. La carne que les queda conserva el color de la raza que fueron en vida (los elementales nunca regresan así). Quien no se recompone termina como esqueleto salvaje. En la Santa Espina, unos quieren destruirlos y otros creen que pueden redimirse.",
    m: { def: 2 },
    x: "−1 velocidad",
    pa: "Pila de huesos",
    pd: "Al quedarse sin PS no muere: queda como pila de huesos (3 PS, +50% de defensa). A los 5 turnos sin recibir daño, o si lo curan más de 7, se reconstituye con la mitad de su vida. Si destruyen la pila, muere para siempre. No necesita comida.",
    ok: true,
    rel: "Odia: Exorcista (−90). Le cae bien: Necromante (+50), Demonio (+20).",
  },
  {
    id: "elfo",
    n: "Elfo",
    m: {},
    x: "+1 velocidad, +2 técnica",
    pa: "Ojo certero",
    pd: "+10 de precisión: falla 10 puntos menos cuando ataca fuera de su distancia ideal.",
    ok: true,
    rel: "Odia: Enano (−50), Orco (−50), Demonio (−60), Goblin (−30). Le cae bien: Elemental (+20).",
  },
  {
    id: "goblin",
    n: "Goblin",
    m: { def: -1 },
    x: "+2 velocidad",
    pa: "Oportunismo",
    pd: "+2 de daño contra enemigos con menos de la mitad de PV.",
    ok: true,
    rel: "Todos lo desprecian (−20 base). Nadie lo toma en serio, por eso es el mejor espía. Como líder necesita Respeto muy alto.",
  },
  {
    id: "elemental",
    n: "Elemental",
    m: { atk: 1, def: 1 },
    x: "",
    pa: "Cuerpo elemental",
    pd: "Recibe 1 punto menos de daño.",
    ok: true,
    pb: "Efecto del elemento (fuego, hielo o rayo)",
    pbwhy: "Falta el sistema de elementos.",
    rel: null,
  },
  {
    id: "pez",
    n: "Gente Pez",
    m: { def: 1 },
    x: "+1 velocidad",
    pa: "Paso fluido",
    pd: "+1 de movimiento.",
    ok: true,
    rel: "Querido en pueblos costeros (+40). Mirado raro en pueblos de montaña (−20).",
  },
  {
    id: "enano",
    n: "Enano",
    m: { hp: 2, def: 2 },
    x: "−1 velocidad",
    pa: "Forja",
    pd: "Habilidad secundaria: gasta su habilidad por 2 turnos y mejora el arma de un aliado a su lado (hasta legendaria). Solo dura ese combate; un objeto por aliado.",
    ok: true,
    rel: "Odia: Elfo (−50), Demonio (−40). Le cae bien: Orco (+20), Petravaranus (+20).",
  },
  {
    id: "demonio",
    n: "Demonio / Oscuro",
    m: { atk: 1 },
    x: "",
    pa: "Robo de vida",
    pd: "Recupera el 20% del daño que causa.",
    ok: true,
    rel: "Odiado por: Humanos (−60), Elfos (−60), Enanos (−40). Aliado: Necromante (+40).",
  },
  {
    id: "petra",
    n: "Petravaranus",
    m: { hp: 2, def: 1 },
    x: "",
    pa: "Piel Petra",
    pd: "Empieza con la Petra que elijas y toma su elemento: sus ataques lo usan, resiste ese elemento y cambia de aspecto. Más Petras se consiguen como botín, en la tienda o en la historia, y se cambian entre peleas. Todas las Petravaranus pueden envenenar (10 %); con la Petra de veneno, +10 % y ataques venenosos.",
    ok: true,
    rel: "Con Petra de Fuego, Hielo o Rayo lo tratan como el Elemental de ese elemento.",
  },
];

/* Piezas nuevas del creador del juego (v96). Se suman al cuerpo Estándar y, por eso, también
 * quedan disponibles para todas las razas (menos la Petravaranus). */
{
  const E = BODIES.find((b) => b.id === "estandar"),
    A = (src, thumb) => ({ src, thumb });
  E.faces.push({ id: "estandar_rostro_pecas", name: "Pecas", src: "assets/65dcb6d693b376bb.webp", thumb: "assets/ceb4c9930b372cc9.webp" });
  E.hair.push(
    {
      id: "estandar_pelo_ondas_vincha",
      name: "Ondas con vincha",
      imgs: {
        negro: A("assets/5d18f5ae79079665.webp", "assets/eba73a0d21121e30.webp"),
        plateado: A("assets/e81894f1b220c6fe.webp", "assets/3d8c254bd931490f.webp"),
      },
    },
    { id: "estandar_pelo_corto_vincha", name: "Corto con vincha", imgs: { plateado: A("assets/08032b335394dd56.webp", "assets/b8aadf4fd63bcfbd.webp") } },
    { id: "estandar_pelo_rojinegro", name: "Melena rojinegra", imgs: { rojinegro: A("assets/e6521761278197c4.webp", "assets/dd68708e144c09e0.webp") } },
    {
      id: "estandar_pelo_rojinegro_oreja",
      name: "Melena rojinegra (oreja libre)",
      imgs: { rojinegro: A("assets/aa79630bfea44b45.webp", "assets/96cd43efc000d52d.webp") },
    },
  );
  E.makeup.push(
    { id: "estandar_maquillaje_delineado", name: "Delineado y piercing", src: "assets/c14667d5a6bf309a.webp", thumb: "assets/07539d2cf0fb70a5.webp" },
    { id: "estandar_tatuaje_pierna", name: "Tatuaje de pierna", src: "assets/c35046cbcbfc2660.webp", thumb: "assets/71dd1fd48a366661.webp" },
  );
}
/* ===========================================================================
 * COLORES LIBRES (v99): rueda de colores para pelo, piel, ojos y maquillaje.
 * El arte de Ronda trae: pelos en gris neutro (+ adornos aparte que NO se tiñen),
 * máscaras de piel por cuerpo, máscaras de iris y maquillajes neutros.
 * Teñido: se toma la luminosidad de cada píxel y se la lleva al color elegido,
 * de modo que el tono "medio" de la pieza queda exactamente del color elegido y
 * se conservan luces y sombras. El color queda dentro del sprite al confirmar.
 * Las máscaras de piel de los rostros humanos las generó Kara por color a partir
 * de la máscara del cuerpo humano (los rostros traen la cabeza entera).
 * =========================================================================== */
const TINTE = {
  // cuerpo (src) → máscara de piel y de ojos (los ojos de las razas vienen en el cuerpo)
  piel: {
    "assets/44133b6a8cf14583.webp": "assets/2cf24546939ec38b.webp",
    "assets/edcda09d1891c5d0.webp": "assets/ec417cc39aecb578.webp",
    "assets/323cf7cc16336b8f.webp": "assets/ecf785d05bb32f5e.webp",
    "assets/f050afe5d8c38f23.webp": "assets/4839f2fb43ed9ccd.webp",
    "assets/79069f013fa785f3.webp": "assets/b72f93f55723ce06.webp",
    "assets/48d4207cd24ff896.webp": "assets/b72f93f55723ce06.webp",
    "assets/577882b0741323c3.webp": "assets/b72f93f55723ce06.webp",
    "assets/93dce9078a5359da.webp": "assets/87b7fb7b5007b9af.webp",
    "assets/99819e5d43fd6c5d.webp": "assets/5ae2645264eee5b2.webp",
    "assets/10aa8eb42154a765.webp": "assets/f7b4ed7fcfa22b4f.webp",
    "assets/7f1e1423cc1536c0.webp": "assets/838ce790f68658ec.webp",
  },
  ojosCuerpo: {
    "assets/edcda09d1891c5d0.webp": "assets/21d4a29ef007a75d.webp",
    "assets/323cf7cc16336b8f.webp": "assets/2095a60fbbcdffd8.webp",
    "assets/f050afe5d8c38f23.webp": "assets/d5c92f840e60af80.webp",
    "assets/79069f013fa785f3.webp": "assets/1a1a42033e8da9bb.webp",
    "assets/48d4207cd24ff896.webp": "assets/1a1a42033e8da9bb.webp",
    "assets/577882b0741323c3.webp": "assets/1a1a42033e8da9bb.webp",
    "assets/93dce9078a5359da.webp": "assets/b3bc3f9c4ae486bb.webp",
    "assets/10aa8eb42154a765.webp": "assets/2b66942f0fcd4261.webp",
    "assets/7f1e1423cc1536c0.webp": "assets/fdc2c606f552fd4e.webp",
  },
  // rostro humano (id) → [máscara de piel de la cara, máscara de iris]
  rostro: {
    estandar_rostro_seria: ["assets/db7ff08fce274ff0.webp", "assets/dfd5cfde3b3d27fa.webp"],
    estandar_rostro_alegre: ["assets/3b4b6523e7016e86.webp", "assets/90362ebeeeb63c9b.webp"],
    estandar_rostro_picara: ["assets/4ac2e31f2724b074.webp", "assets/f1520bd90376b517.webp"],
    estandar_rostro_fiera: ["assets/d32df57fab713dae.webp", "assets/073cfbf2ba2b000f.webp"],
    estandar_rostro_serena: ["assets/c636302a9dd9f810.webp", "assets/ddf20adbe9a040ac.webp"],
    estandar_rostro_pecas: ["assets/120a1364f7625823.webp", "assets/7f8639e6468ccee0.webp"],
  },
  // peinado (id) → { base neutra que se tiñe, extras que no se tiñen }
  pelo: {
    estandar_pelo_trenza: { base: "blanco" }, // la versión blanca ya sirve de base
    estandar_pelo_coleta: { base: "blanco" },
    estandar_pelo_ondas: { base: "blanco" },
    estandar_pelo_corto: { base: "blanco" },
    estandar_pelo_ondas_vincha: { base: "assets/ec6f5495b8df93b3.webp", extras: "assets/3a24a79a7ae4c52a.webp" },
    estandar_pelo_corto_vincha: { base: "assets/4ff11f8d8fe885b7.webp", extras: "assets/85db2bd69ca9874e.webp" },
    estandar_pelo_rojinegro: { base: "assets/ec0866d07a86bd38.webp" },
    estandar_pelo_rojinegro_oreja: { base: "assets/ed46b641c8daddc1.webp" },
    elfa_pelo_rojo_negro: { base: "assets/ef658c73a7845434.webp" },
    goblin_pelo_rojo: { base: "assets/072b6b3c191d5439.webp", extras: "assets/3008f5a82ec026e1.webp", piel: "assets/ed0eea767954cc87.webp" }, // piel = las orejas
  },
  // maquillaje (id) → { base, extras, pielExtras: parches color piel dentro de extras / del original }
  maq: {
    estandar_maquillaje_franja_roja: { base: "assets/d264bdc7705adebe.webp", extras: "assets/e8844c385c24910c.webp" },
    estandar_maquillaje_puntos: { base: "assets/ec8b4bc813044438.webp", extras: "assets/30ac7787ba098133.webp" },
    estandar_maquillaje_rayas: {
      base: "assets/ecc363cd80d8ce19.webp",
      extras: "assets/b942023bead8d214.webp",
      piel: "assets/0ad8f59c6ecf3f4e.webp",
    },
    estandar_maquillaje_delineado: {
      base: "assets/07da5266ec638fdb.webp",
      extras: "assets/2ebb732226f50184.webp",
      piel: "assets/dee184d0f4954e99.webp",
    },
  },
};
/** Colores rápidos (además de la rueda libre). */
const PRESETS = {
  piel: ["#f3cfb3", "#e0a98a", "#c68863", "#8d5a3b", "#5b3826", "#7fb069", "#6c8ed8", "#9a8fb0", "#c9665a"],
  pelo: ["#5a3a22", "#1e1a1a", "#d8b45a", "#b5462b", "#c9ced6", "#e07fae", "#4a6fd1", "#4f9a52", "#7b4bb0"],
  ojos: ["#6b4226", "#3f8f4f", "#3d72c9", "#7d8a96", "#c23a3a", "#8a4fc0", "#d4a12a"],
  maq: ["#b3202c", "#e06a9a", "#7b3aa0", "#1d1a22", "#2f5bb7", "#d4a12a", "#2f8a56"],
};
/** Pasa "#rrggbb" a [r,g,b] de 0 a 1. */
function hexRGB(h) {
  const n = parseInt(String(h).slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}
const tintCache = new Map();
/** Tiñe una imagen. pasos = [{ mask: src|null (null = toda la pieza), hex }]. Devuelve un canvas (o null si
 *  todavía no cargó algo; en ese caso vuelve a dibujar cuando esté). */
function tinted(src, pasos) {
  const key = src + "|" + pasos.map((p) => (p.mask || "*") + ":" + p.hex).join("|");
  if (tintCache.has(key)) return tintCache.get(key);
  const im = image(src),
    ms = pasos.map((p) => (p.mask ? image(p.mask) : null));
  if (!im.complete || !im.naturalWidth || ms.some((m) => m && (!m.complete || !m.naturalWidth))) return null;
  const c = document.createElement("canvas");
  c.width = im.naturalWidth;
  c.height = im.naturalHeight;
  const x = c.getContext("2d", { willReadFrequently: true });
  x.drawImage(im, 0, 0);
  const D = x.getImageData(0, 0, c.width, c.height),
    d = D.data;
  pasos.forEach((p, k) => {
    let md = null;
    if (ms[k]) {
      const mc = document.createElement("canvas");
      mc.width = c.width;
      mc.height = c.height;
      const mx = mc.getContext("2d", { willReadFrequently: true });
      mx.drawImage(ms[k], 0, 0);
      md = mx.getImageData(0, 0, c.width, c.height).data;
    }
    // luminosidad "media" de lo que se tiñe (mediana con un histograma)
    const H = new Uint32Array(256);
    let n = 0;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 20 || (md && md[i + 3] < 20)) continue;
      H[Math.round(0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2])]++;
      n++;
    }
    if (!n) return;
    let acc = 0,
      med = 128;
    for (let v = 0; v < 256; v++) {
      acc += H[v];
      if (acc >= n / 2) {
        med = v;
        break;
      }
    }
    const Lm = Math.min(0.92, Math.max(0.08, med / 255)),
      [cr, cg, cb] = hexRGB(p.hex);
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 8) continue;
      const a = md ? md[i + 3] / 255 : 1;
      if (a <= 0.03) continue;
      const L = (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255,
        t = L / Lm;
      let r, g, b;
      if (t <= 1) {
        r = cr * t;
        g = cg * t;
        b = cb * t;
      } else {
        const u = (t - 1) / (1 / Lm - 1);
        r = cr + (1 - cr) * u;
        g = cg + (1 - cg) * u;
        b = cb + (1 - cb) * u;
      }
      d[i] = d[i] * (1 - a) + r * 255 * a;
      d[i + 1] = d[i + 1] * (1 - a) + g * 255 * a;
      d[i + 2] = d[i + 2] * (1 - a) + b * 255 * a;
    }
  });
  x.putImageData(D, 0, 0);
  if (tintCache.size > 40) tintCache.delete(tintCache.keys().next().value);
  tintCache.set(key, c);
  return c;
}
/** Imagen de una capa: la original, o teñida si la capa trae pasos de teñido. */
function layerImg(l) {
  if (!l.tints || !l.tints.length) {
    const im = image(l.src);
    return im.complete && im.naturalWidth ? im : null;
  }
  return tinted(l.src, l.tints);
}
/** Espera a que una capa esté lista (para componer el sprite al confirmar). */
async function layerReady(l) {
  await image(l.src).decode();
  for (const p of l.tints || []) if (p.mask) await image(p.mask).decode();
  return layerImg(l);
}
/* ---------------------------------------------------------------------------
 * SUBRAZAS (v95). Cada raza con arte propio lista sus subrazas; al elegir la
 * raza aparece un desplegable. La Humana no está acá: usa los cuerpos de BODIES
 * (Estándar / Delgado) con rostros, peinados y maquillaje.
 * Todos los cuerpos van en el mismo lienzo de 1280×1984 (pies en y=1945).
 *   src   cuerpo completo (ya trae la cara: por eso no hay rostros ni maquillaje)
 *   dx    corrimiento horizontal del cuerpo (las Petravaranus vienen corridas por la cola)
 *   hair  peinados propios de esa raza (el creador del juego hará pelos exclusivos por raza)
 *   fx    capas de efecto encima (llamas, chispas); en combate se animarán más adelante
 *   tonos (solo Drow) selector de color de piel
 *   el    elemento que fija la subraza (Elemental) · petra: Petra inicial
 *   dif   en qué cambia respecto de la raza madre (PENDIENTE: lo define el creador del juego)
 * --------------------------------------------------------------------------- */
const PELO_ELFA = {
    id: "elfa_pelo_rojo_negro",
    name: "Melena rojinegra",
    imgs: { rojinegro: { src: "assets/40fd08a27fee74f9.webp", thumb: "assets/ab780e6c35c383fc.webp" } },
  },
  PELO_GOBLIN = {
    id: "goblin_pelo_rojo",
    name: "Melena roja",
    imgs: { rojo: { src: "assets/c69438874831c139.webp", thumb: "assets/c706e98db2f1d115.webp" } },
  };
const SUBRAZAS = {
  elfo: [
    { id: "elfa", n: "Elfa", src: "assets/edcda09d1891c5d0.webp", hair: [PELO_ELFA] },
    { id: "elfa_clara", n: "Elfa clara", src: "assets/323cf7cc16336b8f.webp", hair: [PELO_ELFA] },
    { id: "elfa_afro", n: "Elfa afro", src: "assets/f050afe5d8c38f23.webp", hair: [PELO_ELFA] },
    {
      id: "drow",
      n: "Drow (elfa oscura)",
      el: "oscuridad",
      tonos: [
        { id: "violeta", n: "Violeta", src: "assets/79069f013fa785f3.webp" },
        { id: "azul", n: "Azul", src: "assets/48d4207cd24ff896.webp" },
        { id: "gris", n: "Gris", src: "assets/577882b0741323c3.webp" },
      ],
      hair: [PELO_ELFA],
    },
  ],
  enano: [{ id: "enana", n: "Enana", src: "assets/10aa8eb42154a765.webp" }],
  demonio: [{ id: "demonia", n: "Demonia", src: "assets/7f1e1423cc1536c0.webp" }],
  orco: [{ id: "orca", n: "Orca", src: "assets/93dce9078a5359da.webp" }],
  goblin: [{ id: "goblin", n: "Goblin", src: "assets/99819e5d43fd6c5d.webp" /* v102: el pelo rojo viejo no calza en la Goblin nueva (otras proporciones): vuelve cuando el creador haga el suyo */ }],
  esqueleto: [{ id: "esqueleto", n: "Renacido", src: "assets/0aad7de735ffc4ce.webp" }],
  elemental: [
    { id: "elem_fuego", n: "Fuego", el: "fuego", src: "assets/663f3c1a17cbf7b0.webp", fx: ["assets/c950e3ae0e943174.webp"] },
    { id: "elem_hielo", n: "Hielo", el: "hielo", src: "assets/95bbfa60686c2b0c.webp" },
    { id: "elem_rayo", n: "Rayo", el: "rayo", src: "assets/abae25e994fd6604.webp", fx: ["assets/bbf4fad05ce82d31.webp"] },
  ],
  pez: [
    { id: "pez_triton", n: "Tritón", src: "assets/3a3b3e75a2801558.webp" },
    { id: "pez_langosta", n: "Langosta", src: "assets/03440069cf75e6bc.webp" },
    // v100: Dragona marina (versión final del creador). Más alta y mucho más ancha: cada especie tiene su tamaño.
    { id: "pez_dragona", n: "Dragona marina", src: "assets/5d835b19be805b37.webp" },
  ],
  // Petravaranus (v102, decisión del creador): elige con qué Petra empieza (obligatorio).
  // El cuerpo neutro queda como base de los ajustes; el dibujo es el de la Petra elegida.
  petra: [
    {
      id: "petra",
      n: "Petravaranus",
      dx: -116,
      src: "assets/e6f1e034eb369bc3.webp",
      soloRaza: true, // sin rostros, peinados ni maquillaje humanos por ahora
      vistas: [
        { id: "fuego", n: "Petra de fuego", src: "assets/e82ec53bc9d9cc8c.webp" },
        { id: "hielo", n: "Petra de hielo", src: "assets/b8dae5497118b848.webp" },
        { id: "rayo", n: "Petra de rayo", src: "assets/0a3d4b15b6559342.webp" },
        { id: "veneno", n: "Petra de veneno", src: "assets/87eb2ccab2cf3ba2.webp" },
        { id: "oscuridad", n: "Petra oscura", src: "assets/ad1189f45f452ea6.webp" },
      ],
    },
  ],
};
/** Subraza elegida para la raza actual (o null si la raza usa los cuerpos humanos). */
function subOf() {
  const L = SUBRAZAS[state.race];
  if (!L) return null;
  const want = (state.sub || {})[state.race];
  return (
    L.find((s) => s.id === want) ||
    (state.race === "elemental" && L.find((s) => s.el === state.element)) ||
    L[0]
  );
}
/** Arma un "cuerpo" con la misma forma que los de BODIES a partir de la subraza. */
const rbCache = {};
/** Rostro "propio": deja la cara que ya trae el dibujo de la raza (no agrega capa). */
const ROSTRO_PROPIO = { id: "raza_propio", name: "Propio de la raza", src: null, thumb: null };
/** Cuerpo de HOMBRE (v100, PROVISORIO: placeholder del bárbaro; el creador pasa la versión limpia).
 *  Por ahora sirve para todas las razas y no tiene personalización visual (como el Delgado),
 *  hasta que existan las piezas propias de hombre. */
const HOMBRE = {
  id: "hombre",
  name: "Hombre (provisorio)",
  src: "assets/920d7f7571b59d87.webp",
  dx: 0,
  faces: [],
  hair: [],
  makeup: [],
  fx: [],
  race: true, // misma escala que las razas: así mide lo que tiene que medir al lado de las mujeres
  supports: { rostros: false, cabello: false, maquillaje_slots: 0 },
};
function raceBody(preview) {
  if (state.sex === "m") return HOMBRE;
  const s = subOf();
  if (!s) return null;
  let src = s.src,
    id = "r_" + s.id;
  if (s.tonos) {
    const t = s.tonos.find((x) => x.id === state.tono) || s.tonos[0];
    src = t.src;
    id += "_" + t.id;
  }
  // Vista previa con Petra: cambia el dibujo pero NO el id (los ajustes y lo elegido son del cuerpo neutro).
  if (preview && s.vistas && state.vistaPetra) {
    const v = s.vistas.find((x) => x.id === state.vistaPetra);
    if (v) src = v.src;
  }
  const key = id + "|" + src;
  if (!rbCache[key]) {
    // Todas las razas (menos las de soloRaza) pueden usar también rostros, peinados y maquillaje
    // de la humana, para probar cómo quedan; el creador después hace los propios y se ajustan con 🔧.
    const H = s.soloRaza ? null : BODIES.find((b) => b.id === "estandar");
    rbCache[key] = {
      id,
      name: s.n,
      src,
      dx: s.dx || 0,
      faces: H ? [ROSTRO_PROPIO].concat(H.faces) : [],
      hair: (s.hair || []).concat(H ? H.hair : []),
      makeup: H ? H.makeup : [],
      fx: s.fx || [],
      pelo0: (s.hair && s.hair[0] && s.hair[0].id) || "ninguno", // v100: sin pelo propio arranca calva (no con la trenza humana)
      race: true,
      supports: H
        ? { rostros: true, cabello: true, maquillaje_slots: H.supports.maquillaje_slots }
        : { rostros: false, cabello: !!(s.hair && s.hair.length), maquillaje_slots: 0 },
    };
  }
  return rbCache[key];
}
/* ---------------------------------------------------------------------------
 * AJUSTES DE CAPAS (v95). Modo diseño: abrir creador.html?ajuste=1.
 * Cada capa puede correrse (dx, dy), escalarse (s) y espejarse (f), por
 * combinación cuerpo|capa. Se leen de ajustes_creador.json (en el repo, valen
 * para todos) y encima los del navegador (localStorage) mientras se prueban.
 * --------------------------------------------------------------------------- */
let AJUSTE_MODO = /[?&]ajuste=1/.test(location.search);
const
  AJ_LS = "pacto_ajustes_creador";
let AJ_FILE = {},
  AJ_LOCAL = {};
try {
  AJ_LOCAL = JSON.parse(localStorage.getItem(AJ_LS) || "{}") || {};
} catch (e) {}
fetch("ajustes_creador.json?v=" + Date.now())
  .then((r) => (r.ok ? r.json() : {}))
  .then((j) => {
    AJ_FILE = j && typeof j === "object" ? j : {};
    if (typeof render === "function") render();
  })
  .catch(() => {});
/** Ajuste de una capa (siempre devuelve un objeto completo). */
function aj(bodyId, layer) {
  const k = bodyId + "|" + layer,
    a = AJ_LOCAL[k] || AJ_FILE[k] || {};
  return { dx: a.dx || 0, dy: a.dy || 0, s: a.s || 1, f: !!a.f, r: a.r || 0 };
}
/** v102 (bases en bikini de Ronda, 05/12): las cabezas nuevas quedaron corridas respecto de las viejas.
 *  Para que pelos, rostros, maquillajes, efectos y "Mis assets" (hechos sobre los cuerpos viejos) sigan
 *  calzando, se corren lo mismo que la cabeza. El cuerpo y las armaduras (hechas sobre la base nueva) no.
 *  Medido por comparación de la cabeza vieja con la nueva. La Goblin cambió de proporciones: sin corrimiento
 *  (su pelo rojo hay que rehacerlo). */
const CAPAS_OFF = { estandar: [-50, 1], r_elfa: [-3, 2], r_elfa_clara: [-10, 3], r_elfa_afro: [5, 3], r_drow_violeta: [-7, 2], r_drow_azul: [-7, 2], r_drow_gris: [-6, 10], r_enana: [0, 0], r_demonia: [-24, 1], r_orca: [19, 9], r_esqueleto: [3, 1], r_elem_fuego: [-9, -2], r_elem_hielo: [-23, 1], r_elem_rayo: [-15, 1], r_pez_triton: [123, 2], r_pez_dragona: [-13, 0], r_pez_langosta: [-2, 2] };
/** Punto fijo al escalar y rotar: el cuerpo desde los pies, la armadura desde el torso, el resto desde la cabeza. */
const AJ_PIVOT = { cuerpo: [534, 1945], arm: [534, 800], otro: [534, 300] };
/** Dibuja una capa en un contexto de 1280×1984 (ox = margen extra a la izquierda). */
function drawLayer(c, im, l, bodyId, ox) {
  const a = aj(bodyId, l.key),
    [px, py] = l.key === "cuerpo" ? AJ_PIVOT.cuerpo : l.key.startsWith("arm:") ? AJ_PIVOT.arm : AJ_PIVOT.otro;
  c.save();
  const co = l.key !== "cuerpo" && !l.key.startsWith("arm:") ? CAPAS_OFF[bodyId] || [0, 0] : [0, 0];
  c.translate(ox + (l.x || 0) + a.dx + px + co[0], (l.y || 0) + a.dy + py + co[1]);
  if (a.r) c.rotate((a.r * Math.PI) / 180);
  c.scale(a.s * (a.f ? -1 : 1), a.s);
  c.drawImage(im, -px, -py);
  c.restore();
}
const ELEMS = [
  { id: "fuego", n: "Fuego", rel: "Odia: Elemental de Hielo (−30)." },
  { id: "hielo", n: "Hielo", rel: "Odia: Elemental de Fuego (−30)." },
  {
    id: "rayo",
    n: "Rayo",
    rel: "Neutral con todos, pero todos le tienen un poco de miedo. Es el elemental más fácil para ser líder.",
  },
];
const CLASSES = [
  {
    id: "espadachina",
    n: "Espadachina",
    m: { hp: 2, def: 1 },
    sk: "Cross Slash",
    w: [
      { n: "Espada y escudo", k: "corta", a: 0, m: -1, d: 2, p: -0.05 },
      { n: "Espada", k: "corta", a: 1, m: 1, d: 0, p: 0.1 },
      { n: "Dos espadas", k: "corta", a: 3, m: 0, d: -1, p: -0.1 },
    ],
    pd: "Equilibrada: técnica y defensa. Tres formas de pelear que se cambian en el Inventario: espada y escudo (aguanta más, más lenta), espada sola (ágil y precisa) o dos espadas (más daño, menos defensa).",
    pend: "Desviar ataques, deflectar flechas, arrojar el escudo y las armaduras ligeras y medias.",
  },
  {
    id: "guerrera",
    n: "Guerrera",
    m: { atk: 2, hp: 2 },
    sk: "Brutal Cleave",
    w: [
      { n: "Mandoble", k: "media", a: 2, m: 0, d: -1, p: 0.1 },
      { n: "Hacha de batalla", k: "corta", a: 3, m: -1, d: 1, p: -0.1 },
      { n: "Tomahawk", k: "larga", a: -1, m: 1, d: 0, p: 0 },
    ],
    pd: "Fuerza bruta a dos manos: pega más que la Espadachina. Mandoble (más precisa, menos defensa), hacha (más daño, menos precisa) y tomahawk (arrojadizo, ataca de lejos).",
    pend: "Armaduras ligeras, medias y pesadas.",
  },
  {
    id: "tanque",
    n: "Tanque",
    m: { hp: 6, def: 3, atk: -1, mov: -1 },
    sk: "Iron Smash",
    w: [
      { n: "Martillo de guerra", k: "corta", a: 1, m: -1, d: 1, p: 0 },
      { n: "Lanza de asedio", k: "media", a: 1, m: 0, d: 0, p: 0.05 },
      { n: "Escudo de torre", k: "corta", a: -1, m: -1, d: 3, p: 0 },
    ],
    pd: "Lento y pesado, aguanta todo el daño físico. Segunda habilidad: Provocar (durante 2 turnos los enemigos lo atacan primero).",
    pend: "Cubrir a aliados, debilidad a la magia y armaduras pesadas.",
  },
  {
    id: "exorcista",
    n: "Exorcista",
    m: { atk: 1 },
    sk: "Sacred Verdict",
    w: [
      { n: "Maza bendita", k: "corta", a: 1, m: 0, d: 0, p: 0 },
      { n: "Agua bendita", k: "larga", a: 0, m: 1, d: 0, p: 0 },
    ],
    pd: "Caza demonios y no-muertos: +3 de daño contra esqueletos, demonios y vampiros. Maza bendita (corta) y agua bendita (arrojadiza).",
    pend: "Curar la maldición del vampirismo (llegará con el campamento) y armaduras ligeras.",
  },
  {
    id: "ladron",
    n: "Ladrona",
    m: { atk: -1 },
    sk: "Shadow Flurry",
    w: [
      { n: "Dagas", k: "corta", a: 0, m: 1, d: 0, p: 0.08 },
      { n: "Cuchillos arrojadizos", k: "larga", a: -1, m: 0, d: 0, p: 0 },
    ],
    pd: "Ágil y escurridiza: más velocidad y técnica, menos fuerza. Segunda habilidad: Robar (oro u objetos al enemigo de al lado). Saquea los cofres con botín seguro, su primera compra en la tienda es gratis y convence mejor al hablar.",
    pend: "Promociones: Asesina (por la espalda) y Pícara (más robo y esquiva). Armaduras ligeras.",
  },
  {
    id: "bardo",
    n: "Bardo",
    m: { hp: -3, def: -1 },
    sk: "Encore",
    w: [{ n: "Laúd", k: "magia", a: 0, m: 0, d: 0, p: 0, r: 0 }],
    pd: "No combate: toca música que mejora a una aliada cercana y concede turnos extra. Muy persuasiva al hablar.",
    pend: "Promociones: Trovador (control) y Jester (daga mortal). Armaduras ligeras.",
  },
  {
    id: "mago",
    n: "Mago elemental",
    m: { hp: -4, def: -1, atk: 1 },
    sk: "Elemental Burst",
    w: [{ n: "Tomo del elemento elegido", k: "magia", a: -1, m: 0, d: 0, p: 0, r: 0 }],
    pd: "Lanza hechizos de fuego, hielo o rayo con un tomo (10 usos; al llegar a 0 el tomo desaparece). Empieza con un tomo del elemento que elijas; los otros se compran o se encuentran. Solo puede cambiar de tomo fuera del combate. Resonancia elemental: +2 de daño contra enemigos débiles a su elemento.",
    pend: "Ciclo: Fuego > Hielo > Rayo > Fuego (+30 % de daño con ventaja, −30 % con desventaja). Sin tomo no puede hacer nada. Armaduras ligeras.",
  },
  {
    id: "caballeria",
    n: "Caballería",
    m: { hp: 1, mov: 2 },
    sk: "Lance Rush",
    w: [
      { n: "Espada y escudo", k: "corta", a: 0, m: -1, d: 2, p: -0.05 },
      { n: "Lanza", k: "media", a: 2, m: 0, d: 0, p: 0 },
      { n: "Jabalina", k: "larga", a: -1, m: 1, d: 0, p: 0 },
    ],
    pd: "Rápida y a caballo (no baja del caballo en combate). Carga: si se mueve 3 o más casillas antes de atacar, ese ataque pega +2 y +1 más por cada casilla extra. Transportar: lleva a una aliada contigo al moverse. Armas: espada y escudo, lanza y jabalina.",
    pend: "Armadura media (la pesada llegará con la promoción). El caballo todavía no aparece en el sprite.",
  },
  {
    id: "domadora",
    n: "Domadora",
    m: { hp: -2 },
    sk: "Beast Rush",
    w: [{ n: "Vínculo", k: "corta", a: 0, m: 0, d: 0, p: 0, r: 0 }],
    pd: "Binomio: ella y su bestia son una sola unidad con dos cuerpos y vida compartida. La bestia aporta ataque, defensa, movimiento, rango y efecto (Lobo: sangrado, Minotauro: embiste y aturde, Slime: escudo). Empieza con un Lobo; las otras se doman con prisioneras. Cambia de bestia gratis en el campamento y en combate con una acción (1 por ronda). Si la bestia cae, queda débil (−30 % ATQ). No usa armas ni magia.",
    pend: "Cada bestia tiene 3 etapas y evoluciona por nivel, vínculo y jefe vencido (no se puede volver atrás). Más líneas de bestias cuando haya sprites.",
  },
  {
    id: "striker",
    n: "Striker",
    m: { atk: 2, hp: -2 },
    sk: "Fury Combo",
    w: [
      { n: "Guantes de combate", k: "corta", a: 0, m: 0, d: 0, p: 0.05 },
      { n: "Botas de combate", k: "corta", a: -1, m: 1, d: 0, p: 0 },
    ],
    pd: "Pelea con puños y patadas: su ataque es un combo de golpes y una patada final. Frágil pero rápida de mano.",
    pend: "Armaduras ligeras.",
  },
  {
    id: "arquera",
    n: "Arquera",
    m: { hp: -1, def: -1, rng: 1 },
    sk: "Flecha rúnica",
    w: [
      { n: "Arco corto", k: "larga", a: 0, m: 1, d: 0, p: 0.05 },
      { n: "Arco largo", k: "larga", a: 1, m: 0, d: -1, p: 0, r: 1 },
    ],
    pd: "Ataca de lejos (2 casillas, 3 con el arco largo) y pega bien en línea. Frágil si la alcanzan. Arco corto (más preciso) o arco largo (más alcance y daño, menos defensa).",
    pend: "Promociones y armaduras ligeras. Su arco todavía no aparece en el sprite.",
  },
  {
    id: "curandera",
    n: "Curandera",
    m: { hp: -2, atk: -1 },
    sk: "Divine Heal",
    w: [
      { n: "Báculo de luz", k: "magia", a: 0, m: 0, d: 0, p: 0, r: 1 },
      { n: "Amuleto sagrado", k: "magia", a: 2, m: 0, d: 0, p: 0, r: 0 },
    ],
    pd: "No ataca, solo cura. Según el equipo: báculo (cura a 2 casillas) o amuleto (cura más, pero a 1 casilla). Cada mejora del arma aumenta la curación.",
    pend: "Manos cálidas (quitar efectos alterados), revivir aliados y armaduras ligeras.",
  },
];
const BASE = { hp: 28, atk: 9, def: 2, mov: 3, rng: 1 };
const finalStats = () => {
  const r = RACES.find((x) => x.id === state.race) || RACES[0],
    s = Object.assign({}, BASE);
  for (const k in r.m) s[k] += r.m[k];
  const cc = CLASSES.find((x) => x.id === state.cls);
  if (cc) for (const k in cc.m) s[k] += cc.m[k];
  s.mov = Math.max(1, s.mov);
  return s;
};
/* ---------------------------------------------------------------------------
 * LISTAS EFECTIVAS (v97): lo que trae el cuerpo + "Mis assets" (piezas que el
 * jugador o el creador del juego cargan desde su dispositivo, guardadas en el
 * navegador) + armaduras. Siempre usar estas funciones en vez de b.faces/b.hair.
 * --------------------------------------------------------------------------- */
const MIOS = { pelo: [], rostro: [], maquillaje: [], armadura: [] };
/** Armaduras oficiales del creador (vacía por ahora: cuando estén, se agregan acá con
 *  { id, name, src, thumb } en el lienzo 1280×1984, igual que el resto de las capas). */
const ARMADURAS = [
  // v102: armadura cerrada de la Tanque, recortada a mano por el creador sobre la base de la Demonia.
  // Solo en los cuerpos donde calza sin dejar brazos dobles (el resto la recorta el creador a mano).
  {
    id: "tanque_cerrada",
    name: "Armadura de Tanque (cerrada)",
    src: "assets/88814ce6761e7108.webp",
    thumb: "assets/5cd39d2a1db33219.webp",
    cuerpos: ["estandar", "r_demonia"],
  },
];
/** ARMADURA POR CLASE (v100, decisión del creador): al elegir la clase, el personaje se pone su
 *  armadura. Hoy está VACÍO a propósito: falta el cuerpo base sin ropa y las armaduras que calcen.
 *  Para activarla: agregar la armadura a ARMADURAS y poner acá  clase: "id_de_la_armadura".
 *  Ej.: arquera: "armadura_arquera". Las clases sin entrada no cambian la armadura elegida. */
const ARMADURA_CLASE = { tanque: "tanque_cerrada" };
const FC = (b) => (b.supports.rostros ? b.faces.concat(MIOS.rostro) : []),
  HR = (b) => (b.supports.cabello ? b.hair.concat(MIOS.pelo) : []),
  MK = (b) => (b.supports.maquillaje_slots > 0 ? b.makeup.concat(MIOS.maquillaje) : []),
  AR = (b) => ARMADURAS.filter((a) => !a.cuerpos || !b || a.cuerpos.includes(b.id)).concat(MIOS.armadura);
const blank = (b) => ({
  face: b.faces[0]?.id || null,
  style: b.pelo0 !== undefined ? b.pelo0 : b.hair[0]?.id || "ninguno", // razas: su propio pelo o calva
  // color por defecto: negro si el peinado lo tiene; si no, el primero que traiga (ej. "rojo" en la Goblin)
  color: !b.hair[0] || b.hair[0].imgs.negro ? "negro" : Object.keys(b.hair[0].imgs)[0],
  makeup: [null, null, null],
  armor: null,
  colores: {}, // v99: { piel, pelo, ojos, maq } en "#rrggbb"; vacío = colores originales
});
function valid(b, s) {
  let d = blank(b);
  if (!s) return d;
  // Lo de "Mis assets" (id mio_…) se conserva aunque todavía no haya cargado del navegador.
  const mio = (id) => typeof id === "string" && id.startsWith("mio_");
  if (mio(s.face) || FC(b).some((x) => x.id === s.face)) d.face = s.face;
  if (s.style === "ninguno" || mio(s.style) || HR(b).some((x) => x.id === s.style)) d.style = s.style;
  if (Array.isArray(s.makeup))
    d.makeup = [0, 1, 2].map((i) =>
      mio(s.makeup[i]) || MK(b).some((x) => x.id === s.makeup[i]) ? s.makeup[i] : null,
    );
  let h = HR(b).find((x) => x.id === d.style);
  if (h) {
    d.color = h.imgs[s.color] ? s.color : h.imgs.negro ? "negro" : Object.keys(h.imgs)[0];
  } else if (mio(d.style)) d.color = s.color;
  d.armor = s.armor || null;
  d.colores = s.colores && typeof s.colores === "object" ? Object.assign({}, s.colores) : {};
  return d;
}
let state = { body: "estandar", sel: {} },
  saved = null,
  tab = "cuerpo",
  slot = 0;
try {
  let old = JSON.parse(localStorage.getItem("pj_apariencia_manifest_v1") || "null");
  if (old && old.sel) state = old;
} catch (e) {}
BODIES.forEach((b) => (state.sel[b.id] = valid(b, state.sel[b.id])));
if (!BODIES.some((b) => b.id === state.body)) state.body = "estandar";
if (!RACES.some((r) => r.id === state.race)) state.race = "humano";
if (!ELEMS.some((e) => e.id === state.element)) state.element = "fuego";
if (!CLASSES.some((x) => x.id === state.cls)) state.cls = null; // sin clase no se puede confirmar
if (!["bueno", "amable", "neutral", "timido", "agresivo", "malo", "cruel"].includes(state.pers))
  state.pers = "neutral";
if (!["fuego", "hielo", "rayo"].includes(state.aff)) state.aff = "fuego";
if (!["f", "m"].includes(state.sex)) state.sex = "f"; // v99: sexo del personaje (f = mujer, m = hombre)
saved = JSON.parse(JSON.stringify(state));
/* ---- Sexo (v99): cambia nombres, textos y clases; el arte del cuerpo es el mismo por ahora ---- */
const esH = () => state.sex === "m",
  gxc = (f, m) => (esH() ? m : f),
  RACE_F = { humano: "Humana", orco: "Orca", elfo: "Elfa", enano: "Enana", demonio: "Demonio / Oscura", esqueleto: "Renacida" },
  CLASE_M = { espadachina: "Espadachín", guerrera: "Guerrero", ladron: "Ladrón", domadora: "Domador", curandera: "Curandero" },
  raceN = (r) => (esH() ? r.n : RACE_F[r.id] || r.n),
  claseN = (k) => (esH() && CLASE_M[k.id]) || k.n,
  /** Textos de clase (escritos en femenino) para un personaje hombre. */
  textoM = (t) =>
    !esH()
      ? t
      : t
          .replace(/\bEquilibrada\b/g, "Equilibrado")
          .replace(/\bescurridiza\b/g, "escurridizo")
          .replace(/\bMuy persuasiva\b/g, "Muy persuasivo")
          .replace(/\buna aliada\b/g, "un aliado")
          .replace(/\bRápida y a caballo\b/g, "Rápido y a caballo")
          .replace(/\brápida de mano\b/g, "rápido de mano")
          .replace(/\bella y su bestia\b/g, "él y su bestia")
          .replace(/\bla Espadachina\b/g, "el Espadachín");
if (esH() && $("charName").value.trim() === "Aventurera") $("charName").value = "Aventurero"; // sexo guardado
const body = () => BODIES.find((b) => b.id === state.body),
  /** Cuerpo efectivo: el de la subraza si la raza tiene arte propio; si no, el humano elegido. */
  eff = () => raceBody() || body(),
  sel = () => {
    const b = eff();
    if (!state.sel[b.id]) state.sel[b.id] = valid(b, null);
    return state.sel[b.id];
  },
  hair = () => HR(eff()).find((h) => h.id === sel().style),
  part = (arr, id) => arr.find((x) => x.id === id);
function makeItem(id, name, thumb, fn, extra = "") {
  let b = document.createElement("button");
  b.className = "item " + extra;
  b.dataset.id = id;
  b.title = name;
  b.setAttribute("aria-label", name);
  if (thumb) {
    let im = document.createElement("img");
    im.src = thumb;
    im.alt = "";
    b.append(im);
  } else b.textContent = name;
  b.onclick = fn;
  return b;
}
function setTab(t) {
  tab = t;
  render();
}
document.querySelectorAll("nav button").forEach((b) => (b.onclick = () => setTab(b.dataset.tab)));
function build() {
  let b = eff();
  $("gBody").replaceChildren();
  BODIES.forEach((x) =>
    $("gBody").append(
      makeItem(x.id, x.name, x.thumb, () => {
        state.body = x.id;
        tab = "cuerpo";
        render();
      }),
    ),
  );
  $("gFace").replaceChildren();
  FC(b).forEach((f) =>
    $("gFace").append(
      makeItem(f.id, f.name, f.thumb, () => {
        sel().face = f.id;
        render();
      }),
    ),
  );
  $("gStyle").replaceChildren();
  $("gStyle").append(
    makeItem(
      "ninguno",
      "Sin cabello",
      null,
      () => {
        sel().style = "ninguno";
        render();
      },
      "none",
    ),
  );
  HR(b).forEach((h) => {
    let c = h.imgs[sel().color] ? sel().color : Object.keys(h.imgs)[0];
    $("gStyle").append(
      makeItem(h.id, h.name, h.imgs[c].thumb, () => {
        sel().style = h.id;
        if (!h.imgs[sel().color]) sel().color = h.imgs.negro ? "negro" : Object.keys(h.imgs)[0];
        render();
      }),
    );
  });
  $("gCol").replaceChildren();
  COLS.forEach(([id, n, c]) => {
    let bt = makeItem(
      id,
      n,
      null,
      () => {
        if (hair()?.imgs[id]) {
          sel().color = id;
          render();
        }
      },
      "swatch",
    );
    bt.style.setProperty("--sw", c);
    bt.disabled = !!hair() && !hair().imgs[id];
    $("gCol").append(bt);
  });
  $("slots").replaceChildren();
  [0, 1, 2].forEach((i) => {
    let bt = document.createElement("button");
    bt.className = "slot";
    bt.textContent = "Ranura " + (i + 1);
    bt.setAttribute("aria-pressed", i === slot);
    bt.onclick = () => {
      slot = i;
      render();
    };
    $("slots").append(bt);
  });
  $("gMk").replaceChildren();
  let none = document.createElement("button");
  none.className = "opt";
  none.textContent = "Ninguno";
  none.dataset.id = "";
  none.onclick = () => {
    sel().makeup[slot] = null;
    render();
  };
  $("gMk").append(none);
  MK(b).forEach((m) => {
    let bt = document.createElement("button");
    bt.className = "opt";
    bt.textContent = m.name;
    bt.dataset.id = m.id;
    bt.onclick = () => {
      sel().makeup[slot] = m.id;
      render();
    };
    $("gMk").append(bt);
  });
}
/** Lista de capas a dibujar, de abajo hacia arriba, con su clave para los ajustes. */
function layersOf(b, s) {
  const C = s.colores || {},
    L = [];
  // Cuerpo: piel y (en las razas con cara propia) ojos.
  const cu = { src: b.src, x: b.dx || 0, y: 0, key: "cuerpo", tints: [] };
  if (C.piel && TINTE.piel[b.src]) cu.tints.push({ mask: TINTE.piel[b.src], hex: C.piel });
  const f = FC(b).length ? part(FC(b), s.face) : null;
  if (C.ojos && TINTE.ojosCuerpo[b.src] && !(f && f.src)) cu.tints.push({ mask: TINTE.ojosCuerpo[b.src], hex: C.ojos });
  L.push(cu);
  if (FC(b).length) {
    if (f && f.src) {
      const t = [],
        R = TINTE.rostro[f.id];
      if (R && C.piel) t.push({ mask: R[0], hex: C.piel });
      if (R && C.ojos) t.push({ mask: R[1], hex: C.ojos });
      L.push({ src: f.src, y: 0, key: "rostro", tints: t });
    }
    s.makeup.forEach((id) => {
      const m = part(MK(b), id);
      if (!m) return;
      const T = TINTE.maq[id];
      if (T && C.maq) {
        L.push({ src: T.base, y: 0, key: "maq:" + id, tints: [{ mask: null, hex: C.maq }] });
        L.push({ src: T.extras, y: 0, key: "maq:" + id, tints: T.piel && C.piel ? [{ mask: T.piel, hex: C.piel }] : [] });
      } else
        L.push({ src: m.src, y: 0, key: "maq:" + id, tints: T && T.piel && C.piel ? [{ mask: T.piel, hex: C.piel }] : [] });
    });
  }
  const ar = part(AR(b), s.armor); // armadura: encima del cuerpo y el maquillaje, debajo del pelo
  if (ar) L.push({ src: ar.src, y: 0, key: "arm:" + ar.id });
  if (b.supports.cabello) {
    const h = HR(b).find((x) => x.id === s.style),
      T = h && TINTE.pelo[h.id];
    if (h && C.pelo && T) {
      const base = T.base in h.imgs ? h.imgs[T.base].src : T.base;
      L.push({ src: base, y: h.offsetY || 0, key: "pelo:" + h.id, tints: [{ mask: null, hex: C.pelo }] });
      if (T.extras)
        L.push({ src: T.extras, y: h.offsetY || 0, key: "pelo:" + h.id, tints: T.piel && C.piel ? [{ mask: T.piel, hex: C.piel }] : [] });
    } else if (h && h.imgs[s.color])
      L.push({
        src: h.imgs[s.color].src,
        y: h.offsetY || 0,
        key: "pelo:" + h.id,
        tints: T && T.piel && C.piel ? [{ mask: T.piel, hex: C.piel }] : [], // orejas de la Goblin con la piel
      });
  }
  (b.fx || []).forEach((src, i) => L.push({ src, y: 0, key: "fx:" + i }));
  return L;
}
function draw() {
  let b = raceBody(true) || body(),
    s = sel();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, 640, 992);
  ctx.setTransform(0.5, 0, 0, 0.5, 0, 0);
  for (let l of layersOf(b, s)) {
    const im = layerImg(l);
    if (im) drawLayer(ctx, im, l, b.id, 0);
    else if (l.tints && l.tints.length) setTimeout(draw, 60); // teñido pendiente: redibujar cuando cargue
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (AJUSTE_MODO) drawAjusteGuides();
}
function buildRace() {
  const rg = $("gRace");
  rg.replaceChildren();
  RACES.forEach((r) => {
    const b = document.createElement("button");
    b.className = "rc";
    b.setAttribute("aria-pressed", r.id === state.race);
    b.textContent = raceN(r);
    const sm = document.createElement("small");
    sm.textContent = r.pa;
    b.append(sm);
    b.onclick = () => {
      state.race = r.id;
      render();
    };
    rg.append(b);
  });
  const r = RACES.find((x) => x.id === state.race),
    el = ELEMS.find((e) => e.id === state.element);
  if (r.id === "elemental" && subOf()) state.element = subOf().el; // la subraza manda el elemento
  // Desplegable de subrazas (v95): solo si la raza tiene más de una.
  {
    const L = SUBRAZAS[r.id],
      sb = subOf(),
      vistas = sb && sb.vistas; // Petravaranus: el desplegable es "Petra inicial" (obligatoria)
    if (vistas && !vistas.some((v) => v.id === state.vistaPetra)) state.vistaPetra = vistas[0].id;
    $("subBox").hidden = !vistas && (!L || L.length < 2);
    const se = $("selSub");
    se.replaceChildren();
    const opts = vistas ? vistas : L || [];
    opts.forEach((x) => {
      const o = document.createElement("option");
      o.value = x.id;
      o.textContent = x.n;
      o.selected = vistas ? x.id === state.vistaPetra : sb && x.id === sb.id;
      se.append(o);
    });
    se.onchange = () => {
      if (vistas) state.vistaPetra = se.value || vistas[0].id;
      else {
        state.sub = Object.assign({}, state.sub, { [r.id]: se.value });
        const n = subOf();
        if (n && n.el && r.id === "elemental") state.element = n.el;
      }
      render();
    };
    $("subTitle").textContent = vistas ? "Petra inicial" : r.id === "elemental" ? "Elemento" : "Subraza";
    const tg = $("gTono");
    tg.replaceChildren();
    tg.hidden = !(sb && sb.tonos);
    if (sb && sb.tonos)
      sb.tonos.forEach((t) => {
        const b = document.createElement("button");
        b.className = "rc";
        b.setAttribute("aria-pressed", t.id === (state.tono || sb.tonos[0].id));
        b.textContent = "Piel " + t.n.toLowerCase();
        b.onclick = () => {
          state.tono = t.id;
          render();
        };
        tg.append(b);
      });
    $("subDif").innerHTML =
      vistas
        ? '<span class="pend">Empieza con esta Petra. Las demás se consiguen jugando y se cambian entre peleas.</span>'
        : L && L.length > 1
        ? '<span class="pend">⏳ Diferencias de la subraza: pendientes (las define el creador). Por ahora solo cambia el aspecto.</span>'
        : "";
  }
  // Selector de elemento del tomo: para la Maga (la Elemental elige su elemento como subraza).
  $("elemBox").hidden = !(state.cls === "mago" && r.id !== "elemental");
  const eg = $("gElem");
  eg.replaceChildren();
  ELEMS.forEach((e) => {
    const b = document.createElement("button");
    b.className = "rc";
    b.setAttribute("aria-pressed", e.id === state.element);
    b.textContent = e.n;
    b.onclick = () => {
      state.element = e.id;
      render();
    };
    eg.append(b);
  });
  {
    const PN = {
      bueno: gxc("Bondadosa", "Bondadoso") + " · suaviza prejuicios",
      amable: "Amable",
      neutral: gxc("Reservada", "Reservado"),
      timido: gxc("Tímida", "Tímido") + " · +1 DEF",
      agresivo: gxc("Agresiva", "Agresivo") + " · +1 ATQ",
      malo: gxc("Maliciosa", "Malicioso"),
      cruel: "Cruel",
    };
    const pg = $("gPers");
    pg.replaceChildren();
    Object.keys(PN).forEach((k) => {
      const b = document.createElement("button");
      b.className = "rc";
      b.setAttribute("aria-pressed", k === state.pers);
      b.textContent = PN[k];
      b.onclick = () => {
        state.pers = k;
        render();
      };
      pg.append(b);
    });
    const bound = r.id === "elemental" || state.cls === "mago";
    $("affBox").hidden = bound;
    const ag = $("gAff");
    ag.replaceChildren();
    [
      ["fuego", "Fuego"],
      ["hielo", "Hielo"],
      ["rayo", "Rayo"],
    ].forEach(([k, n]) => {
      const b = document.createElement("button");
      b.className = "rc";
      b.setAttribute("aria-pressed", k === state.aff);
      b.textContent = n;
      b.onclick = () => {
        state.aff = k;
        render();
      };
      ag.append(b);
    });
  }
  const lab = { hp: "PV", atk: "ataque", def: "defensa", mov: "movimiento" },
    ms =
      Object.entries(r.m)
        .map(([k, v]) => (v > 0 ? "+" : "") + v + " " + lab[k])
        .join(", ") || "sin cambios";
  const fs = finalStats();
  const H = [];
  H.push("<p><b>" + raceN(r) + (r.id === "elemental" ? " de " + el.n : "") + "</b></p>");
  if (r.lore) H.push("<p><i>" + r.lore + "</i></p>");
  H.push(
    "<p>Modificadores: " +
      ms +
      "." +
      (r.x ? ' <span class="pend">Aún sin efecto: ' + r.x + ".</span>" : "") +
      "</p>",
  );
  H.push(
    "<p>Stats finales: PV " +
      fs.hp +
      " · ataque " +
      fs.atk +
      " · defensa " +
      fs.def +
      " · movimiento " +
      fs.mov +
      ".</p>",
  );
  H.push(
    "<p><b>" +
      r.pa +
      "</b>: " +
      r.pd +
      " " +
      (r.ok
        ? '<span class="okk">✔ Ya funciona en combate.</span>'
        : '<span class="pend">⏳ Todavía no hace efecto: ' + r.why + "</span>") +
      "</p>",
  );
  if (r.pb) H.push("<p><b>" + r.pb + '</b> <span class="pend">⏳ ' + r.pbwhy + "</span></p>");
  H.push("<p>" + (r.id === "elemental" ? el.rel : r.rel) + "</p>");
  $("raceInfo").innerHTML = H.join("");
}
function buildClase() {
  const gg = $("gClase");
  gg.replaceChildren();
  CLASSES.forEach((k) => {
    const b = document.createElement("button");
    b.className = "rc";
    b.setAttribute("aria-pressed", k.id === state.cls);
    b.textContent = claseN(k);
    const sm = document.createElement("small");
    sm.textContent = k.sk;
    b.append(sm);
    b.onclick = () => {
      state.cls = k.id;
      if (ARMADURA_CLASE[k.id]) sel().armor = ARMADURA_CLASE[k.id]; // se pone la armadura de su clase
      render();
    };
    gg.append(b);
  });
  const k = CLASSES.find((x) => x.id === state.cls);
  if (!k) {
    $("claseInfo").innerHTML = "<p><b>Elegí una clase.</b> Es obligatoria para confirmar el personaje.</p>";
    return;
  }
  const lab = { hp: "PV", atk: "ataque", def: "defensa", mov: "movimiento" },
    ms =
      Object.entries(k.m)
        .map(([a, v]) => (v > 0 ? "+" : "") + v + " " + lab[a])
        .join(", ") || "sin cambios",
    fs = finalStats(),
    KN = { corta: "corta", media: "media", larga: "larga" };
  const wl = (w) => {
    const p = [];
    if (w.a) p.push("ATQ" + (w.a > 0 ? "+" : "") + w.a);
    if (w.d) p.push("DEF" + (w.d > 0 ? "+" : "") + w.d);
    if (w.m) p.push("MOV" + (w.m > 0 ? "+" : "") + w.m);
    if (w.p) p.push("PRE" + (w.p > 0 ? "+" : "") + Math.round(w.p * 100) + "%");
    return w.n + " (" + KN[w.k] + (p.length ? " · " + p.join(" ") : "") + ")";
  };
  const H = [
    "<p><b>" + claseN(k) + "</b></p>",
    "<p>Modificadores: " + ms + ".</p>",
    "<p>Stats finales (con tu raza): PV " +
      fs.hp +
      " · ataque " +
      fs.atk +
      " · defensa " +
      fs.def +
      " · movimiento " +
      fs.mov +
      ".</p>",
    "<p><b>Habilidad:</b> " + k.sk + "</p>",
    "<p>" + textoM(k.pd) + "</p>",
  ];
  if (k.w.length) H.push("<p><b>Armas:</b> " + k.w.map(wl).join(" · ") + "</p>");
  if (k.pend) H.push('<p><span class="pend">⏳ Todavía sin efecto: ' + textoM(k.pend) + "</span></p>");
  $("claseInfo").innerHTML = H.join("");
}
function render() {
  let b = eff(),
    s = sel(),
    locked = !b.supports.rostros;
  // Qué pestañas tienen sentido para este cuerpo (las razas con arte propio no tienen rostros ni maquillaje).
  const okTab = {
    cuerpo: true,
    rostro: b.supports.rostros,
    cabello: b.supports.cabello,
    maquillaje: b.supports.maquillaje_slots > 0,
    raza: true,
    clase: true,
    armadura: true,
    mios: true,
  };
  if (!okTab[tab]) tab = "cuerpo";
  build();
  buildArmadura();
  buildMios();
  buildColores();
  buildRace();
  buildClase();
  if (AJUSTE_MODO) buildAjuste();
  $("preview").style.touchAction = AJUSTE_MODO ? "none" : "";
  if ($("ajToggle")) $("ajToggle").setAttribute("aria-pressed", AJUSTE_MODO);
  draw();
  document.querySelectorAll("nav button").forEach((bt) => {
    bt.setAttribute("aria-current", bt.dataset.tab === tab ? "true" : "false");
    bt.disabled = !okTab[bt.dataset.tab];
  });
  ["cuerpo", "rostro", "cabello", "maquillaje", "armadura", "raza", "clase", "mios"].forEach(
    (t) => ($("p-" + t).hidden = tab !== t),
  );
  {
    const sg = $("gSex");
    sg.replaceChildren();
    [
      ["f", "Mujer"],
      ["m", "Hombre"],
    ].forEach(([k, n]) => {
      const x = document.createElement("button");
      x.className = "rc";
      x.setAttribute("aria-pressed", k === state.sex);
      x.textContent = n;
      x.onclick = () => {
        state.sex = k;
        const nm = $("charName");
        if (["", "Aventurera", "Aventurero"].includes(nm.value.trim())) nm.value = gxc("Aventurera", "Aventurero");
        render();
      };
      sg.append(x);
    });
    $("sexInfo").textContent =
      state.sex === "m"
        ? "Cuerpo de hombre PROVISORIO (el mismo para todas las razas). Cara, pelo, maquillaje y colores se habilitan cuando estén sus piezas. Tus compañeras siguen siendo mujeres."
        : "Cambia el nombre de la raza y la clase, la personalidad y los textos del juego.";
  }
  $("gBody")
    .querySelectorAll("button")
    .forEach((x) => {
      x.setAttribute("aria-pressed", !b.race && x.dataset.id === state.body ? "true" : "false");
      x.disabled = !!b.race; // con raza de arte propio, Estándar/Delgado no aplican
    });
  $("gFace")
    .querySelectorAll("button")
    .forEach((x) => x.setAttribute("aria-pressed", x.dataset.id === s.face ? "true" : "false"));
  $("gStyle")
    .querySelectorAll("button")
    .forEach((x) => x.setAttribute("aria-pressed", x.dataset.id === s.style ? "true" : "false"));
  $("gCol")
    .querySelectorAll("button")
    .forEach((x) => x.setAttribute("aria-pressed", x.dataset.id === s.color ? "true" : "false"));
  $("gMk")
    .querySelectorAll("button")
    .forEach((x) =>
      x.setAttribute(
        "aria-pressed",
        (x.dataset.id || null) === (s.makeup[slot] || null) ? "true" : "false",
      ),
    );
  $("slots")
    .querySelectorAll("button")
    .forEach((x, i) => {
      x.textContent = "Ranura " + (i + 1) + ": " + (part(MK(b), s.makeup[i])?.name || "Vacía");
      x.setAttribute("aria-pressed", i === slot ? "true" : "false");
    });
  $("note").textContent = b.race
    ? b.supports.rostros
      ? 'Esta raza usa su propio cuerpo. Podés probarle rostros, peinados y maquillaje de la humana ("Propio de la raza" deja su cara original); si algo queda corrido, acomodalo con 🔧 Ajustar.'
      : "Esta raza por ahora solo usa su dibujo (sin rostros, peinados ni maquillaje)."
    : locked
    ? "Este cuerpo todavía no tiene rostros, peinados ni maquillaje propios."
    : "Todas las piezas se alinean sobre el mismo lienzo original de 1280 × 1984. El peinado Ondas incluye su desplazamiento vertical de −58 px.";
  $("ok").disabled = !state.cls;
  $("status").textContent =
    (state.cls ? "" : "⚠ Falta elegir clase · ") +
    b.name +
    " · " +
    (part(FC(b), s.face)?.name || "Sin rostro") +
    " · " +
    (hair()?.name || "Sin cabello") +
    " · " +
    (JSON.stringify(state) !== JSON.stringify(saved) ? "Cambios sin confirmar" : "Listo");
}
/** Alto del cuerpo humano de referencia en el lienzo (de la coronilla y≈46 a los pies y=1945). */
const HUMANO_H = 1899,
  HUMANO_W = 891; // ancho del cuerpo Estándar sin pelo (+ margen), para escalar igual a todas las razas
/** Junta las capas en imágenes recortadas (las que usa el juego).
 *  v102: todas las variantes salen con el MISMO recorte y la misma escala, para poder cambiarlas en combate:
 *   png      el personaje (sin las capas de efecto si las tiene)
 *   fx       solo las capas de efecto (llamas, chispas), para animarlas encima en combate
 *   petras   { fuego, hielo, rayo, veneno, oscuridad }: la Petravaranus con cada Petra
 *  Devuelve { png, fx, petras, refH }. */
function compose() {
  const b = eff(),
    s = sel(),
    M = 300; // margen a los costados: la cola de la Petravaranus sale del lienzo
  const pintar = (layers) =>
    Promise.all(layers.map((l) => layerReady(l).then((im) => ({ im, l })))).then((ls) => {
      const c = document.createElement("canvas");
      c.width = 1280 + 2 * M;
      c.height = 1984;
      const x = c.getContext("2d");
      x.imageSmoothingEnabled = false;
      for (const q of ls) drawLayer(x, q.im, q.l, b.id, M);
      return c;
    });
  const caja = (c) => {
    const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
    let minX = c.width, minY = c.height, maxX = 0, maxY = 0;
    for (let y = 0; y < c.height; y += 2)
      for (let xx = 0; xx < c.width; xx += 2)
        if (d[(y * c.width + xx) * 4 + 3] > 8) {
          if (xx < minX) minX = xx;
          if (y < minY) minY = y;
          if (xx > maxX) maxX = xx;
          if (y > maxY) maxY = y;
        }
    return maxX >= minX ? { minX, minY, maxX, maxY } : null;
  };
  const todas = layersOf(b, s),
    sinFx = todas.filter((l) => !String(l.key).startsWith("fx:")),
    soloFx = todas.filter((l) => String(l.key).startsWith("fx:"));
  // variantes de Petra (mismo cuerpo, otro dibujo)
  const sb = subOf(),
    vistas = state.sex !== "m" && sb && sb.vistas ? sb.vistas : [],
    guardada = state.vistaPetra,
    capasPetra = vistas.map((v) => {
      state.vistaPetra = v.id;
      const bv = raceBody(true);
      return [v.id, layersOf(bv, s)];
    });
  state.vistaPetra = guardada;
  const principal = vistas.length ? (capasPetra.find((x) => x[0] === guardada) || capasPetra[0])[1] : sinFx;
  return Promise.all([pintar(principal), soloFx.length ? pintar(soloFx) : null, ...capasPetra.map((x) => pintar(x[1]))]).then(([cBase, cFx, ...cPetras]) => {
    // un solo recorte para todas: la unión de sus cajas
    let U = null;
    for (const c of [cBase, cFx, ...cPetras]) {
      const k = c && caja(c);
      if (!k) continue;
      U = U ? { minX: Math.min(U.minX, k.minX), minY: Math.min(U.minY, k.minY), maxX: Math.max(U.maxX, k.maxX), maxY: Math.max(U.maxY, k.maxY) } : k;
    }
    if (!U) U = { minX: 0, minY: 0, maxX: cBase.width, maxY: cBase.height };
    const pad = 10,
      minX = Math.max(0, U.minX - pad),
      minY = Math.max(0, U.minY - pad),
      maxX = Math.min(cBase.width, U.maxX + pad),
      maxY = Math.min(cBase.height, U.maxY + pad),
      w = maxX - minX,
      h = maxY - minY;
    // Humana: igual que antes (ancho fijo de 160). Razas con arte propio: misma escala que la humana,
    // así la Goblin sale petisa y la Orca grandota; refH le dice al juego cuánto mide una humana.
    const k = b.race ? 160 / HUMANO_W : 160 / w;
    const salida = (c) => {
      const out = document.createElement("canvas");
      out.width = Math.round(w * k);
      out.height = Math.round(h * k);
      const o = out.getContext("2d");
      o.imageSmoothingEnabled = true;
      o.drawImage(c, minX, minY, w, h, 0, 0, out.width, out.height);
      return out.toDataURL("image/png");
    };
    const petras = {};
    capasPetra.forEach((x, i) => (petras[x[0]] = salida(cPetras[i])));
    // v103: versión grande para el retrato de la novela visual (la chica se estiraba y se veía pixelada)
    const kG = Math.min(k * 3, 640 / w, 1),
      grande = (c) => {
        const out = document.createElement("canvas");
        out.width = Math.round(w * kG);
        out.height = Math.round(h * kG);
        const o = out.getContext("2d");
        o.imageSmoothingEnabled = true;
        o.imageSmoothingQuality = "high";
        o.drawImage(c, minX, minY, w, h, 0, 0, out.width, out.height);
        return out.toDataURL("image/png");
      };
    const petrasG = {};
    capasPetra.forEach((x, i) => (petrasG[x[0]] = grande(cPetras[i])));
    return {
      big: grande(cBase),
      petrasBig: capasPetra.length ? petrasG : null,
      png: salida(cBase),
      fx: cFx ? salida(cFx) : null,
      petras: capasPetra.length ? petras : null,
      refH: b.race ? Math.round(HUMANO_H * k) : null,
    };
  });
}
/** v103: guarda el retrato grande en IndexedDB (en localStorage no entra). */
function retratoGuardar(v) {
  return new Promise((ok) => {
    try {
      const rq = indexedDB.open("pacto_retratos", 1);
      rq.onupgradeneeded = () => rq.result.createObjectStore("img");
      rq.onerror = () => ok(false);
      rq.onsuccess = () => {
        try {
          const tx = rq.result.transaction("img", "readwrite");
          tx.objectStore("img").put(v, "retrato");
          tx.oncomplete = () => ok(true);
          tx.onerror = () => ok(false);
        } catch (e) {
          ok(false);
        }
      };
    } catch (e) {
      ok(false);
    }
  });
}
$("ok").onclick = async () => {
  if (!state.cls) {
    tab = "clase";
    render();
    return;
  }
  let btn = $("ok");
  btn.disabled = true;
  $("status").textContent = "Preparando personaje…";
  try {
    let made = await compose(),
      png = made.png,
      sb = subOf(),
      character = {
        name: ($("charName").value || gxc("Aventurera", "Aventurero")).trim().slice(0, 24) || gxc("Aventurera", "Aventurero"),
        sex: state.sex,
        body: eff().id,
        appearance: JSON.parse(JSON.stringify(sel())),
        png,
        cls: state.cls,
        race: state.race,
        sub: sb ? sb.id : null,
        tono: sb && sb.tonos ? state.tono || sb.tonos[0].id : null,
        petra: sb && sb.vistas ? state.vistaPetra || sb.vistas[0].id : null, // v102: Petra inicial elegida (obligatoria)
        pngPetras: made.petras, // v102: la Petravaranus con cada Petra (mismo recorte), para cambiarla en el juego
        pngFx: made.fx, // v102: capas de efecto aparte (llamas, chispas) para animarlas en combate
        fxTipo: sb && /^elem_/.test(sb.id) ? { elem_fuego: "llamas", elem_rayo: "chispas", elem_hielo: "vapor" }[sb.id] : null,
        refH: made.refH,
        element: state.race === "elemental" || state.cls === "mago" ? state.element : null,
        pers: state.pers,
        aff: state.race === "elemental" || state.cls === "mago" ? state.element : state.aff,
        stats: finalStats(),
      };
    localStorage.setItem("pj_apariencia_manifest_v1", JSON.stringify(state));
    try {
      localStorage.setItem("custom_tactical_character", JSON.stringify(character));
    } catch (e) {
      // v102: si no entra (memoria llena), sin las variantes de Petra ni los efectos animados
      localStorage.setItem("custom_tactical_character", JSON.stringify(Object.assign({}, character, { pngPetras: null, pngFx: null })));
    }
    saved = JSON.parse(JSON.stringify(state));
    await retratoGuardar({ base: made.big, petras: made.petrasBig, firma: png.length });
    parent.postMessage({ type: "CUSTOM_CHARACTER_READY", character }, "*");
    $("status").textContent = "Personaje confirmado y enviado al combate.";
  } catch (e) {
    $("status").textContent = "No se pudo crear el personaje: " + e.message;
  } finally {
    btn.disabled = false;
  }
};
$("cancel").onclick = () => {
  state = JSON.parse(JSON.stringify(saved));
  render();
};
/* ---------------------------------------------------------------------------
 * HERRAMIENTA DE AJUSTE (solo con ?ajuste=1). Para el creador: mover, escalar y
 * espejar capas a mano, y exportar ajustes_creador.json para subir al repo.
 * --------------------------------------------------------------------------- */
let ajCapa = "cuerpo",
  ajPaso = 1;
function guardarAjLocal() {
  try {
    localStorage.setItem(AJ_LS, JSON.stringify(AJ_LOCAL));
  } catch (e) {}
}
/** Cambia el ajuste de la capa elegida del cuerpo actual. */
function tocarAj(fn) {
  const b = eff(),
    k = b.id + "|" + ajCapa,
    a = aj(b.id, ajCapa);
  fn(a);
  a.s = Math.round(a.s * 1000) / 1000;
  a.r = Math.round(a.r * 10) / 10;
  if (!a.dx && !a.dy && a.s === 1 && !a.f && !a.r) {
    // vuelve al original: si el archivo tenía algo, lo anulamos explícitamente
    if (AJ_FILE[k]) AJ_LOCAL[k] = { dx: 0, dy: 0, s: 1, f: false };
    else delete AJ_LOCAL[k];
  } else AJ_LOCAL[k] = a;
  guardarAjLocal();
  render();
}
/** Marca en la vista previa los pies (y=1945) y el centro del torso (x=534). */
function drawAjusteGuides() {
  ctx.save();
  ctx.strokeStyle = "rgba(255,80,80,.7)";
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.moveTo(0, 1945 / 2);
  ctx.lineTo(640, 1945 / 2);
  ctx.moveTo(534 / 2, 0);
  ctx.lineTo(534 / 2, 992);
  ctx.stroke();
  ctx.restore();
}
function buildAjuste() {
  let box = $("ajBox");
  if (!box) {
    box = document.createElement("div");
    box.id = "ajBox";
    document.querySelector(".opts").prepend(box);
  }
  const b = eff(),
    caps = [...new Set(layersOf(b, sel()).map((l) => l.key))],
    a0 = aj(b.id, ajCapa);
  if (!caps.includes(ajCapa)) ajCapa = "cuerpo";
  const a = aj(b.id, ajCapa),
    nom = (k) =>
      k === "cuerpo" ? "Cuerpo" : k === "rostro" ? "Rostro" : k.startsWith("pelo:") ? "Pelo" : k.startsWith("maq:") ? "Maquillaje " + k.slice(4) : k.startsWith("arm:") ? "Armadura" : "Efecto " + k.slice(3);
  box.innerHTML =
    "<h3>🔧 Ajuste de capas · " +
    b.name +
    '</h3><div class="ajrow"><select id="ajSel" class="sel">' +
    caps.map((k) => '<option value="' + k + '"' + (k === ajCapa ? " selected" : "") + ">" + nom(k) + "</option>").join("") +
    '</select> <button class="act" id="ajPaso">Paso: ' +
    ajPaso +
    ' px</button></div><div class="ajrow"><button class="act" data-m="-1,0">←</button><button class="act" data-m="0,-1">↑</button><button class="act" data-m="0,1">↓</button><button class="act" data-m="1,0">→</button><button class="act" id="ajMas">＋</button><button class="act" id="ajMenos">－</button><button class="act" id="ajRotI" title="Rotar a la izquierda">⟲</button><button class="act" id="ajRotD" title="Rotar a la derecha">⟳</button><button class="act" id="ajEsp">⇆</button><button class="act" id="ajRes">Original</button></div><p class="ajinfo">x ' +
    a.dx +
    " · y " +
    a.dy +
    " · tamaño " +
    Math.round(a.s * 1000) / 10 +
    "%" +
    (a.r ? " · giro " + a.r + "°" : "") +
    (a.f ? " · espejada" : "") +
    '. También podés arrastrar la capa sobre la vista previa.</p><div class="ajrow"><button class="act ok" id="ajExp">Exportar ajustes_creador.json</button><button class="act" id="ajBorrar">Borrar ajustes de este navegador</button></div>';
  void a0;
  $("ajSel").onchange = (e) => {
    ajCapa = e.target.value;
    render();
  };
  $("ajPaso").onclick = () => {
    ajPaso = ajPaso === 1 ? 10 : 1;
    render();
  };
  box.querySelectorAll("[data-m]").forEach(
    (bt) =>
      (bt.onclick = () => {
        const [mx, my] = bt.dataset.m.split(",").map(Number);
        tocarAj((q) => {
          q.dx += mx * ajPaso;
          q.dy += my * ajPaso;
        });
      }),
  );
  $("ajMas").onclick = () => tocarAj((q) => (q.s *= 1 + 0.01 * ajPaso));
  $("ajMenos").onclick = () => tocarAj((q) => (q.s /= 1 + 0.01 * ajPaso));
  $("ajEsp").onclick = () => tocarAj((q) => (q.f = !q.f));
  // Giro: 1° por toque (10° con "Paso: 10 px")
  $("ajRotI").onclick = () => tocarAj((q) => (q.r -= ajPaso));
  $("ajRotD").onclick = () => tocarAj((q) => (q.r += ajPaso));
  $("ajRes").onclick = () => tocarAj((q) => Object.assign(q, { dx: 0, dy: 0, s: 1, f: false, r: 0 }));
  $("ajExp").onclick = () => {
    const todo = Object.assign({}, AJ_FILE, AJ_LOCAL);
    for (const k in todo) {
      const q = todo[k];
      if (!q.dx && !q.dy && (q.s || 1) === 1 && !q.f && !q.r) delete todo[k];
    }
    const url = URL.createObjectURL(new Blob([JSON.stringify(todo, null, 1)], { type: "application/json" })),
      ln = document.createElement("a");
    ln.href = url;
    ln.download = "ajustes_creador.json";
    document.body.append(ln);
    ln.click();
    ln.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };
  $("ajBorrar").onclick = () => {
    AJ_LOCAL = {};
    guardarAjLocal();
    render();
  };
}
/* Botón 🔧 Ajustar: PERMANENTE (decisión del creador, 3/12): también lo usan los jugadores.
 * Los ajustes quedan en su navegador y se "hornean" en el sprite al confirmar. Abre igual con ?ajuste=1. */
{
  const bt = document.createElement("button");
  bt.className = "act";
  bt.id = "ajToggle";
  bt.textContent = "🔧 Ajustar";
  bt.onclick = () => {
    AJUSTE_MODO = !AJUSTE_MODO;
    if (!AJUSTE_MODO && $("ajBox")) $("ajBox").remove();
    bt.setAttribute("aria-pressed", AJUSTE_MODO);
    render();
  };
  bt.setAttribute("aria-pressed", AJUSTE_MODO);
  $("cancel").before(bt);
}
{
  // Arrastrar sobre la vista previa mueve la capa elegida (la vista está a la mitad: ×2).
  let drag = null;
  const cv = $("preview");
  // el gesto táctil solo se captura con el ajuste prendido (si no, se puede deslizar la página)
  cv.addEventListener("pointerdown", (e) => {
    if (!AJUSTE_MODO) return;
    drag = { x: e.clientX, y: e.clientY };
    cv.setPointerCapture(e.pointerId);
  });
  cv.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const r = cv.getBoundingClientRect(),
      f = 640 / r.width,
      mx = Math.round((e.clientX - drag.x) * f * 2),
      my = Math.round((e.clientY - drag.y) * f * 2);
    if (!mx && !my) return;
    drag = { x: e.clientX, y: e.clientY };
    tocarAj((q) => {
      q.dx += mx;
      q.dy += my;
    });
  });
  const fin = () => (drag = null);
  cv.addEventListener("pointerup", fin);
  cv.addEventListener("pointercancel", fin);
}
/* ===========================================================================
 * ARMADURA (v97): pestaña lista para las armaduras del creador del juego
 * (ARMADURAS, arriba) y las que cada uno cargue en "Mis assets".
 * =========================================================================== */
function buildArmadura() {
  const g = $("gArm");
  g.replaceChildren();
  g.append(
    makeItem("", "Sin armadura", null, () => {
      sel().armor = null;
      render();
    }, "none"),
  );
  AR(eff()).forEach((a) =>
    g.append(
      makeItem(a.id, a.name, a.thumb, () => {
        sel().armor = a.id;
        render();
      }),
    ),
  );
  g.querySelectorAll("button").forEach((x) =>
    x.setAttribute("aria-pressed", (x.dataset.id || null) === (sel().armor || null) ? "true" : "false"),
  );
  $("armVacio").hidden = AR(eff()).length > 0;
}

/* ===========================================================================
 * MIS ASSETS (v97): cargar PNG propios desde el dispositivo para probarlos en el
 * creador y en combate (al confirmar, quedan dentro del sprite del personaje).
 * Se guardan en el navegador (IndexedDB), no en el repo: para que sean oficiales
 * hay que pasárselos a Kara.
 *
 * Desde la v99 NO hay detector automático (adivinar el tipo de pieza ni acomodarla sola:
 * no dio resultado). Elegís el tipo, cargás la imagen y la acomodás con 🔧 Ajustar.
 * Si la imagen ya viene en el lienzo de 1280×1984, se usa tal cual.
 * =========================================================================== */
const MIOS_DB = "pacto_mis_assets",
  TIPOS = { pelo: "Pelo", rostro: "Rostro", maquillaje: "Maquillaje / tatuaje", armadura: "Armadura" };
let misLista = []; // [{ id, tipo, nombre, blob, url, thumb }]
function idb() {
  return new Promise((ok, mal) => {
    const r = indexedDB.open(MIOS_DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore("assets", { keyPath: "id" });
    r.onsuccess = () => ok(r.result);
    r.onerror = () => mal(r.error);
  });
}
async function idbTx(modo, fn) {
  const db = await idb();
  return new Promise((ok, mal) => {
    const tx = db.transaction("assets", modo),
      st = tx.objectStore("assets"),
      r = fn(st);
    tx.oncomplete = () => ok(r && r.result);
    tx.onerror = () => mal(tx.error);
  });
}
/** Pasa misLista a las listas MIOS que usan el creador y el dibujo. */
function publicarMios() {
  Object.keys(MIOS).forEach((k) => (MIOS[k] = []));
  misLista.forEach((a) => {
    const base = { id: a.id, name: "⭐ " + a.nombre, src: a.url, thumb: a.thumb };
    if (a.tipo === "pelo") MIOS.pelo.push({ id: a.id, name: base.name, imgs: { propio: { src: a.url, thumb: a.thumb } } });
    else if (MIOS[a.tipo]) MIOS[a.tipo].push(base);
  });
}
async function cargarMios() {
  try {
    const todos = (await idbTx("readonly", (st) => st.getAll())) || [];
    misLista = todos.map((a) => Object.assign(a, { url: URL.createObjectURL(a.blob) }));
    publicarMios();
    render();
  } catch (e) {
    console.warn("Mis assets: no se pudo abrir el almacenamiento del navegador", e);
  }
}
/** Imagen (File/Blob) → canvas con su contenido. */
function aCanvas(file) {
  return new Promise((ok, mal) => {
    const im = new Image();
    im.onload = () => {
      const c = document.createElement("canvas");
      c.width = im.naturalWidth;
      c.height = im.naturalHeight;
      c.getContext("2d").drawImage(im, 0, 0);
      URL.revokeObjectURL(im.src);
      ok(c);
    };
    im.onerror = () => mal(new Error("No es una imagen válida"));
    im.src = URL.createObjectURL(file);
  });
}
/** Caja del dibujo (píxeles no transparentes). */
function cajaAlfa(c) {
  const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
  let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1;
  for (let y = 0; y < c.height; y++)
    for (let x = 0; x < c.width; x++)
      if (d[(y * c.width + x) * 4 + 3] > 20) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
  return x1 < 0 ? null : { x0, y0, x1, y1, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}
/** Convierte la pieza al lienzo común 1280×1984. Si ya viene en ese lienzo, tal cual; si viene
 *  recortada, queda arriba y centrada, a tamaño natural (achicada si no entra): se acomoda con 🔧. */
function aLienzo(c, caja) {
  const L = document.createElement("canvas");
  L.width = 1280;
  L.height = 1984;
  const x = L.getContext("2d");
  if (c.width === 1280 && c.height === 1984) {
    x.drawImage(c, 0, 0);
    return L;
  }
  const k = Math.min(1, 900 / caja.w, 1700 / caja.h);
  x.imageSmoothingEnabled = false; // pixel art: sin difuminar
  x.drawImage(c, caja.x0, caja.y0, caja.w, caja.h, 640 - (caja.w * k) / 2, 120, caja.w * k, caja.h * k);
  return L;
}
function miniatura(c, caja) {
  const t = document.createElement("canvas"),
    k = 96 / Math.max(caja.w, caja.h);
  t.width = Math.max(1, Math.round(caja.w * k));
  t.height = Math.max(1, Math.round(caja.h * k));
  t.getContext("2d").drawImage(c, caja.x0, caja.y0, caja.w, caja.h, 0, 0, t.width, t.height);
  return t.toDataURL("image/png");
}
/** Importa los archivos elegidos. tipoForzado = "" para adivinar. */
async function importarMios(files, tipo) {
  const info = $("misInfo");
  if (!tipo) {
    info.textContent = "✖ Elegí primero el tipo de pieza (pelo, rostro, maquillaje o armadura) y después cargá la imagen.";
    return;
  }
  for (const f of files) {
    try {
      info.textContent = "Cargando " + f.name + "…";
      const c = await aCanvas(f),
        caja = cajaAlfa(c);
      if (!caja) throw new Error("la imagen está vacía o no tiene transparencia");
      const L = aLienzo(c, caja),
        cajaL = cajaAlfa(L),
        blob = await new Promise((ok) => L.toBlob(ok, "image/png")),
        a = {
          id: "mio_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
          tipo,
          nombre: f.name.replace(/\.[^.]+$/, "").slice(0, 30),
          blob,
          thumb: miniatura(L, cajaL),
        };
      await idbTx("readwrite", (st) => st.put(a));
      a.url = URL.createObjectURL(blob);
      misLista.push(a);
      publicarMios();
      // la dejamos puesta para verla enseguida
      const s = sel();
      if (tipo === "pelo") {
        s.style = a.id;
        s.color = "propio";
      } else if (tipo === "rostro") s.face = a.id;
      else if (tipo === "maquillaje") s.makeup[s.makeup.indexOf(null) >= 0 ? s.makeup.indexOf(null) : 2] = a.id;
      else if (tipo === "armadura") s.armor = a.id;
      const enLienzo = c.width === 1280 && c.height === 1984;
      info.textContent = "✔ " + f.name + " → " + TIPOS[tipo] + (enLienzo ? " (ya venía en el lienzo)" : " (acomodala con 🔧 Ajustar)");
      if (!enLienzo) {
        AJUSTE_MODO = true;
        ajCapa = tipo === "pelo" ? "pelo:" + a.id : tipo === "rostro" ? "rostro" : tipo === "armadura" ? "arm:" + a.id : "maq:" + a.id;
      }
    } catch (e) {
      info.textContent = "✖ " + f.name + ": " + e.message;
    }
  }
  render();
}
async function borrarMio(id) {
  await idbTx("readwrite", (st) => st.delete(id));
  const a = misLista.find((x) => x.id === id);
  if (a) URL.revokeObjectURL(a.url);
  misLista = misLista.filter((x) => x.id !== id);
  publicarMios();
  render();
}
function buildMios() {
  const g = $("misLista");
  g.replaceChildren();
  if (!misLista.length) g.innerHTML = '<p class="ajinfo">Todavía no cargaste nada.</p>';
  misLista.forEach((a) => {
    const row = document.createElement("div");
    row.className = "mio";
    row.innerHTML = '<img alt=""><span></span><button class="act">Borrar</button>';
    row.querySelector("img").src = a.thumb;
    row.querySelector("span").textContent = a.nombre + " · " + TIPOS[a.tipo];
    row.querySelector("button").onclick = () => borrarMio(a.id);
    g.append(row);
  });
}
$("misArchivo").onchange = (e) => {
  const fs = [...e.target.files];
  e.target.value = "";
  if (fs.length) importarMios(fs, $("misTipo").value);
};
cargarMios();
/* ===========================================================================
 * FILAS DE COLOR (v99): rueda libre (el selector de color del teléfono o la PC),
 * colores rápidos y "Original". Van en Cuerpo (piel), Rostro (ojos), Cabello y Maquillaje.
 * =========================================================================== */
let colorTimer = 0;
function colorRow(id, tipo, titulo, aplica) {
  const box = $(id);
  if (!box) return;
  box.replaceChildren();
  box.hidden = !aplica;
  if (!aplica) return;
  const s = sel(),
    C = (s.colores = s.colores || {}),
    actual = C[tipo] || null;
  const h = document.createElement("h3");
  h.textContent = titulo;
  const fila = document.createElement("div");
  fila.className = "crow";
  const set = (v) => {
    if (v) C[tipo] = v;
    else delete C[tipo];
    render();
  };
  const rueda = document.createElement("input");
  rueda.type = "color";
  rueda.className = "rueda";
  rueda.title = "Color libre";
  rueda.value = actual || PRESETS[tipo][0];
  // mientras se arrastra la rueda, se redibuja como mucho cada 120 ms
  rueda.oninput = () => {
    C[tipo] = rueda.value;
    clearTimeout(colorTimer);
    colorTimer = setTimeout(() => {
      draw();
      $("status").textContent = $("status").textContent.replace(/ · Cambios sin confirmar$/, "") + " · Cambios sin confirmar";
    }, 120);
  };
  rueda.onchange = () => set(rueda.value);
  fila.append(rueda);
  PRESETS[tipo].forEach((v) => {
    const b = document.createElement("button");
    b.className = "csw";
    b.style.setProperty("--sw", v);
    b.title = v;
    b.setAttribute("aria-pressed", actual && actual.toLowerCase() === v ? "true" : "false");
    b.onclick = () => set(v);
    fila.append(b);
  });
  const o = document.createElement("button");
  o.className = "act";
  o.textContent = "Original";
  o.setAttribute("aria-pressed", actual ? "false" : "true");
  o.onclick = () => set(null);
  fila.append(o);
  box.append(h, fila);
}
function buildColores() {
  const b = raceBody() || body(),
    s = sel(),
    f = FC(b).length ? part(FC(b), s.face) : null,
    h = b.supports.cabello ? HR(b).find((x) => x.id === s.style) : null;
  colorRow("cPiel", "piel", "Tono de piel", !!TINTE.piel[b.src]);
  colorRow("cOjos", "ojos", "Color de ojos", f && f.src ? !!TINTE.rostro[f.id] : !!TINTE.ojosCuerpo[b.src]);
  colorRow("cPelo", "pelo", "Color libre del pelo", !!(h && TINTE.pelo[h.id]));
  colorRow("cMaq", "maq", "Color del maquillaje", s.makeup.some((id) => id && TINTE.maq[id]));
}
render();
