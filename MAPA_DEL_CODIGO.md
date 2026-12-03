# MAPA DEL CÓDIGO · El Pacto de Ceniza (v91)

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
    └─ juego-01 … juego-21 (.js)   código del juego, se cargan EN ESE ORDEN
assets/                 imágenes (nombres con código: no renombrar)
```
Los `.js` del juego comparten ámbito global: lo declarado en un archivo se puede usar en los siguientes.
La parte `?v=93` de los enlaces fuerza al navegador a bajar la versión nueva (al actualizar, subí también
`index.html`, `creador.html` y `juego.html` con el número nuevo).

## Archivos del juego
| Archivo | Tema | Qué contiene |
|---|---|---|
| `juego-01-base.js` | Base del motor | Constantes, canvas, proyección isométrica, helpers matemáticos y esqueletos (RIGS). |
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

## «Si falla X, mirá…»
- **Pantalla de carga / "Faltan N archivos"** → `pagina-carga.js`, `lista-assets.js`, carpeta `assets/`.
- **Age Gate / SFW-NSFW** → `pagina-gate.js`.
- **Creador de personajes** (opciones, personalidad, afinidad) → `creador.js`, `creador.css`.
- **Razas y subrazas con cuerpo propio** (v95) → `SUBRAZAS`, `subOf()`, `raceBody()` y `eff()` en `creador.js`. La Humana usa `BODIES`. Cada cuerpo nuevo va en el lienzo 1280×1984 con los pies en y=1945.
- **Una capa del creador quedó corrida** (pelo, cuerpo, llamas) → abrir `creador.html?ajuste=1`, moverla y exportar `ajustes_creador.json` (se sube a la raíz del repo). Código: `aj()`, `drawLayer()`, `buildAjuste()` en `creador.js`.
- **Pestaña Armadura / armaduras oficiales** (v97) → lista `ARMADURAS` y `buildArmadura()` en `creador.js` (capa `arm:` entre maquillaje y pelo).
- **⭐ Mis assets (subir PNG propios) y el acomodador automático** (v97) → `importarMios()`, `adivinarTipo()`, `medidasCuerpo()`, `aLienzo()` en `creador.js`. Se guardan en IndexedDB (`pacto_mis_assets`), no en el repo.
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
