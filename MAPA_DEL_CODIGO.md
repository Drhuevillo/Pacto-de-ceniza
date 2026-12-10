# MAPA DEL CÓDIGO · El Pacto de Ceniza (v99)

Todo está en la **raíz** del repositorio (sin carpetas, salvo `assets/`). Cada archivo empieza con un
comentario que dice qué hace y qué funciones contiene. Las funciones importantes tienen un comentario
`/** … */` encima.

## Cómo se arma el juego
```
index.html            Página contenedora (cabecera + 2 pantallas en iframes)
├─ pagina.css           estilos de la página
├─ lista-assets.js      lista de imágenes a precargar (generada)
├─ pagina-carga.js      pantalla de carga (avisa si falta algún archivo de assets/)
├─ pagina-gate.js       Age Gate +18 y elección SFW / NSFW
├─ pagina-vistas.js     cambia entre Creador y Juego; mensajes entre pantallas
├─ creador.html         Creador de personajes (iframe #creator)
│   ├─ creador.css
│   └─ creador.js       raza, clase, apariencia, personalidad y afinidad (se eligen aquí)
└─ juego.html           Juego (iframe #game)
    ├─ juego.css          estilos del HUD, menús, campamento, VN…
    └─ juego-01 … juego-25 (.js)   código del juego, se cargan EN ESE ORDEN
assets/                 imágenes (nombres con código: no renombrar)
```
Los `.js` del juego comparten ámbito global: lo declarado en un archivo se puede usar en los siguientes.
La parte `?v=99` de los enlaces fuerza al navegador a bajar la versión nueva (al actualizar, subí también
`index.html`, `creador.html` y `juego.html` con el número nuevo).

## Archivos del juego
| Archivo | Tema | Qué contiene |
|---|---|---|
| `juego-01-base.js` | Base del motor | Constantes, canvas, proyección isométrica, helpers matemáticos y esqueletos (RIGS). |
| `juego-01b-genero.js` | Género (v99) | `fem` de cada unidad (`isF`, `gx`), sexo de enemigos (`genAsignar`, `GEN_FIJO`), nombres de clase/promoción por género (`clsN`, `promoN`) y `gtxt()`, que adapta un texto escrito en femenino al género de quien habla, de a quien le hablan y del grupo. Si todo el grupo es de mujeres no cambia nada. |
| `juego-02-rig-animacion.js` | Rig y animación | Poses, construcción/dibujo de esqueletos, tweens y animaciones pregrabadas. |
| `juego-03-datos.js` | Tablas de datos | Props, clases, armas, skins, líneas de combate y otras tablas. |
| `juego-04-botin.js` | Botín | Drops, cofres y avisos de botín. |
| `juego-05-estado.js` | Estado de la partida | Listas globales de unidades y efectos, y arranque (init). |
| `juego-06-monstruos.js` | Monstruos y jefes | Props por etapa, monstruos base, jefes, únicos y pathfinding. |
| `juego-07-novela-visual.js` | Novela visual (VN) | Escenas de diálogo con retratos (vnPlay y variantes). |
| `juego-08-campamento-base.js` | Campamento: base | Fondos del campamento, vínculos, personalidades, compatibilidad y ayudantes de UI. |
| `juego-09-grupo-aldea.js` | Grupo y aldea | Panel Grupo (solo lectura), NPCs fijos, afinidades y tomos. |
| `juego-10-monturas-bestias.js` | Monturas y bestias | Monturas, bestias de la Domadora y su reclutamiento. |
| `juego-11-campamento.js` | Campamento, XP y prisioneros | Pantalla del campamento, experiencia y niveles, prisioneros. |
| `juego-12-rondas-aldea.js` | Rondas, tiendas y aldea segura | Rondas, jefes, tiendas y servicios, promociones y aldea segura. |
| `juego-13-npcs-burdel-huevo.js` | NPCs, burdel, Huevo y edificios | Contenido de diálogos de NPCs, burdel, vendedor Huevo, edificios y biblioteca. |
| `juego-14-textos.js` | Textos | Cargador/intérprete de paquetes de textos. |
| `juego-15-magia-elementos.js` | Magia y elementos | Efectos elementales, maga, conversaciones y estados de turno. |
| `juego-16-armaduras-estados.js` | Armaduras y estados | Armaduras, estados alterados e iconos. |
| `juego-17-guardado.js` | Guardado y título | Guardado/carga de partida y pantalla de título. |
| `juego-18-combate.js` | Combate | Tablero, rangos, efectos de combate, golpes, muerte, animaciones de ataque y IA enemiga. |
| `juego-19-menu-acciones.js` | Cámara, menú y habilidades | Cámara, menú de acciones, habilidades especiales, inventario, pantalla completa y zoom. |
| `juego-20-interfaz-entrada.js` | Interfaz y entrada | Barra de aliados, panel de héroe, mensajes y manejo de toques. |
| `juego-21-render-arranque.js` | Dibujo y arranque | Dibujo del suelo/unidades/efectos, bucle principal, precarga y arranque. |
| `juego-31-vinculos.js` | Charlas de fogata (v112) | Tags ocultos (`vTags`), fichas propias para todos (`vFichaEnsure`), guiones por pareja/tags (`VGUIONES`), compositor y registro de no repetidos. Ver `TAGS_OCULTOS.md`. |
| `juego-32-vinculos-canon.js` | Charlas de fogata (v112) | 19 guiones de parejas canónicas (primer encuentro). |
| `juego-33-vinculos-profundos.js` | Charlas de fogata (v112) | Segunda charla de cada una de las 28 parejas (banda 1-2). |
| `juego-34-interludio-lazarus-ondra.js` | Corte a negro (v112) | `interludioNegro`, línea `[-9, texto]` en guiones y la escena de Fray Lazarus con Ondra. |

## «Si falla X, mirá…»
- **Pantalla de carga / "Faltan N archivos"** → `pagina-carga.js`, `lista-assets.js`, carpeta `assets/`.
- **Age Gate / SFW-NSFW** → `pagina-gate.js`.
- **Creador de personajes** (opciones, personalidad, afinidad) → `creador.js`, `creador.css`.
- **Razas y subrazas con cuerpo propio** (v95) → `SUBRAZAS`, `subOf()`, `raceBody()` y `eff()` en `creador.js`. La Humana usa `BODIES`. Cada cuerpo nuevo va en el lienzo 1280×1984 con los pies en y=1945.
- **Una capa del creador quedó corrida** (pelo, cuerpo, llamas) → abrir `creador.html?ajuste=1`, moverla y exportar `ajustes_creador.json` (se sube a la raíz del repo). Código: `aj()`, `drawLayer()`, `buildAjuste()` en `creador.js`.
- **Pestaña Armadura / armaduras oficiales** (v97) → lista `ARMADURAS` y `buildArmadura()` en `creador.js` (capa `arm:` entre maquillaje y pelo).
- **Rueda de colores (pelo, piel, ojos, maquillaje)** (v99/v100) → `TINTE` (qué máscara/base va con cada pieza), `tinted()` (el teñido), `layersOf()` (arma las capas con sus `tints`) y `buildColores()`/`colorRow()` (la interfaz) en `creador.js`. Una pieza nueva se vuelve teñible agregándola a `TINTE`.
- **Cuerpo de hombre (provisorio)** (v100) → `HOMBRE` y el principio de `raceBody()` en `creador.js`.
- **Armadura que se pone sola según la clase** (v100) → `ARMADURA_CLASE` en `creador.js` (hoy vacío).
- **Plurales por mayoría de género (aliadas/aliados)** (v100) → `mayoriaM()`, `hasMale()`, `gPr()` y `gtxt()` en `juego-01b-genero.js`.
- **Género en la ficha del grupo** (v100) → `grupoUI()` en `juego-09-grupo-aldea.js`.
- **Diálogo libre (escribir y que la NPC conteste)** (v101, piloto con Orlana) → motor en `juego-23-dialogo-libre.js` (`dlgAnalizar`, `dlgResponder`, `dialogoLibre`), textos en `dialogo-datos.js`, formato explicado en `PLANTILLA_DIALOGO_LIBRE.txt`. Botón en `gestorUI()` (juego-12). La escena guarda `sc.npc` y `sc.lead` en `npcScene()` (juego-13).
- **Petras, Luz/Oscuridad, veneno y efectos de raza** (v102) → `juego-24-petras-elementos.js`: `petraInit` (al crear la partida), `petraEquipar`, `darPetra(el, motivo)` (para eventos de historia), `petraFila` (ficha del Grupo), `petraTienda` (mercader), botín en `lootFrom`, `elegirElemento` (cartel de doble elemento antes de atacar, llamado desde juego-20), `customExtras` (sprites de cada Petra y capas de efecto, al arrancar) y `dibujarFxRaza` (llamas, chispas, vapor; llamado desde `drawU`). Reemplaza envolviendo a `elInfo`, `elOf`, `elemFx`, `onHitSt`, `applyStatus`, `lootFrom` y `loadSnap`.

- **Historia, misiones, Penitente, fogata, cárcel y Brasa** (v103) → `juego-25-historia.js`: estado `HIST` (fase nuevo → mina → brasa, compañeras en reserva, Shivalva, la pieza, reputación de Brasa) y `MISION`. Inicio en la mina (`minaPreparar`, `minaSpawn`, `shivTrato`, `minaSalir`); misiones cazar/escoltar/recuperar/aguantar (`misionesUI`, `misionAplicar`, `misionCerrar`; Orlana las da con `gestorUI`); Vesper la Penitente (envuelve `strike`: robo de vida, sangrado, arrastre, +3 herida); la fogata como edificio (`fogataUI`, brillo en `drawU`); la cárcel (la taberna, con Margarett) y la barra de Marta en el burdel; Brasa (`enterPueblo` cambia `NPCDEF`/`CAMPFIX`/`CAMPHERO` y el fondo mientras dura, `puebloRestaurar` al salir); retrato grande desde IndexedDB (`retratoSync`). Reemplaza envolviendo a `init`, `spawnRound`, `roundWon`, `startNextRound`, `checkEnd`, `triggerProp`, `snapGame`, `loadSnap`, `strike`, `drawU`, `safeTalk2`, `enterSafe`, `beginSafe`, `exitSafe`, `spawnDom`, `spawnHuevo` y `petraEquipar`. v104: Fray Lazarus (`mkLazarus`, `lazarusEscena`, llamas con `dibujarLlamasH8` desde `drawU`), Isolde vampira (`VAMP`; envuelve `strike`, `healAnim`, `statusTick`, `showMain`) y los bandidos Cuervos Rojos (`BTIPOS`, `mkBandido`; sprites `bd_*`).
- **Bases en bikini y armadura de clase** (v102) → `creador.js`: `SUBRAZAS`/`BODIES` (cuerpos), `CAPAS_OFF` (corrimiento de pelos, rostros y maquillajes viejos sobre las bases nuevas), `TINTE.piel`/`ojosCuerpo` (máscaras), `ARMADURAS` (con `cuerpos` donde calza) y `ARMADURA_CLASE`.
- **⭐ Mis assets (subir PNG propios)** (v97; desde la v99 SIN detector automático: elegís el tipo y acomodás con 🔧) → `importarMios()` y `aLienzo()` en `creador.js`. Se guardan en IndexedDB (`pacto_mis_assets`), no en el repo.
- **Listas de rostros/pelos/maquillaje** → usar siempre `FC(b)`, `HR(b)`, `MK(b)` y `AR()` (suman lo del cuerpo + Mis assets).
- **El personaje de una raza petisa o grandota sale del tamaño equivocado en combate** → `compose()` en `creador.js` (manda `refH`) y `refAltura()` en `juego-02-rig-animacion.js`.
- **HUD (Ronda, Oro, botones de abajo)** → `juego.css` (reglas `body.full.fsm …`) y `juego.html`.
- **Pantalla completa** → `toggleFS`, `syncFS` en `juego-19-menu-acciones.js`.
- **Tablero no se dibuja** → `juego-21-render-arranque.js` (`buildBg`, `frame`, arranque al final) y `DATA` en `juego-01-base.js`.
- **Ataques y animaciones** → `AN`, `strike` en `juego-18-combate.js`; rigs en `juego-02-rig-animacion.js`.
- **Menú de acciones y habilidades** → `juego-19-menu-acciones.js`.
- **Campamento, XP, prisioneros** → `juego-11-campamento.js`.
- **Rondas, jefes, tiendas, aldea segura** → `juego-12-rondas-aldea.js`.
- **Diálogos de NPCs, burdel, Huevo, biblioteca** → `juego-13-npcs-burdel-huevo.js` y escenas en `juego-07-novela-visual.js`.
- **Ficha del grupo (solo lectura)** → `grupoUI` en `juego-09-grupo-aldea.js`.
- **Guardado y pantalla de título** → `juego-17-guardado.js`.
- **Clases, armas, props** → `juego-03-datos.js`.

## Cómo actualizar desde el celular
Cada cambio toca solo uno o dos archivos pequeños: subí únicamente los que te pase (con el mismo nombre
reemplazan al anterior) y, si cambia la versión `?v=`, también `index.html`, `creador.html` y `juego.html`.
Las imágenes nuevas van siempre dentro de `assets/`.

## Género (v99)
- **Selector de sexo** → pestaña Cuerpo del creador (`gSex`, `state.sex` "f"/"m"); viaja en el personaje como `sex` y el juego lo guarda en `fem` (`init()` de `juego-05-estado.js`). Un personaje viejo sin `sex` es mujer.
- **Género de enemigos y NPC** → `mk()` llama a `genAsignar()` (`juego-01b-genero.js`): 50/50, salvo los de `GEN_FIJO` (jefes, Huevo, Abigail, Siri…). Para fijar el género de un personaje con identidad propia, agregarlo a `GEN_FIJO`.
- **Textos** → `gtxt()` se aplica en cada línea de `vnPlay()` y en los mensajes de los paneles; para frases sueltas hay `gx(unidad, "femenino", "masculino")`. Para una palabra nueva con género, agregarla a los diccionarios de `juego-01b-genero.js`.
- **El arte NO cambia con el sexo** (no hay arte de hombre todavía): solo nombres, textos, clases y razas.

## Archivos nuevos v107–v111
- `juego-26-v107.js` → dificultad, cámara, jefe presentado, carteles de Brasa, opciones, caras de Shivalva.
- `juego-27-sonido.js` → música generada por código y efectos; botón de silencio.
- `juego-28-biblioteca.js` → libros de lore (creerle / no creerle), prejuicios y debilidades, ánimo, precios del campamento, arreglos de Ondra y de "Ir a Brasa".
- `juego-29-escenas.js` (v111) → mapa con viaje rápido estilo Summertime Saga: plaza de Brasa, fachadas e interiores, NPC según la hora (`npcsDe`), frases según hora/raza/género (`LINEAS`), robar de noche y cortejar a la comerciante.
- `juego-30-npcs.js` (v111) → NPC nuevos (Brann, Orvel, Lysa, Maru, Ossk, Avy, Huevo, inquisidor), gente en la plaza (`PLAZA_GENTE`), la tanque Hilda, la pechera de los tanques (`PECH`) y los 5 rangos de la Santa Espina (`INQ`).
