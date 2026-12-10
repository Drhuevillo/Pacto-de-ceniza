# Tags ocultos de personajes (v112)

Solo los lee el sistema de charlas (`juego-31-vinculos.js`). No se muestran en ningún panel y no se
guardan dentro de la unidad: `vTags(u)` los calcula cada vez a partir de sus datos.

## Vocabulario
| Grupo | Tags | De dónde salen |
|---|---|---|
| raza | `raza:humano` `elfo` `enano` `orco` `demonio` `renacido` `goblin` `elemental` `pez` `petra` | `u.race` |
| sexo | `sexo:f` `sexo:m` | `u.fem` |
| personalidad | `pers:bueno` `amable` `neutral` `timido` `agresivo` `malo` `cruel` | `u.pers` |
| clase / oficio | `clase:<clase>` `oficio:<oficio>` | clase base y oficio |
| elemento | `elem:fuego` `elem:hielo` `elem:rayo` | solo elementales |
| rol | `rol:lider` `rol:jugadora` `rol:canon` `rol:reclutada` | estado en la partida |
| nombre | `n:Kara`, `n:Sera`… | solo las 8 canónicas |
| pensamiento | `mente:deber` `fe` `duda` `libertad` `hogar` `curar` `sed` `culpa` `orgullo` `soledad` `ambicion` `curiosidad` `memoria` `miedo_fallar` `humor` `competir` `hambre_ajena` `mar` | tabla `VMENTE` (canónicas) o personalidad + clase (resto) |

## Cómo agregar cosas
- **Tags a mano** para alguien: `VTAGS_EXTRA.Hilda = ["mente:hogar", "mente:memoria"];`
- **Charla propia de una pareja**: en `VGUIONES`, `{ id, tipo, banda, par:["Nombre1","Nombre2"], l:[…] }`.
- **Charla por tags** (la usa una sola pareja que cumpla): `{ id, tipo, banda, a:["raza:elfo"], b:["pers:timido"], l:[…] }`.
- `tipo`: `charla`, `amistad` o `prej` (prejuicio). `banda`: 0 = Conocidas/Amigas, 1 = Cercanas/Inseparables, 2 = Compañeras de ceniza/Pacto.
- En el texto: `{A}` `{B}` nombres · `{ra}` `{rb}` raza · `{raP}` `{rbP}` plural · `{Ah}` `{Ad}` `{Af}` `{At}` ficha de A (hobby, sueño, miedo, muletilla) · igual con `B` · `@0` `@1` = a/o según sexo.

## Regla de no repetir
`HIST.vinc.usados` guarda qué guion vio cada pareja; otra pareja no lo recibe. Las frases del compositor
se registran en `HIST.vinc.lineas` y se evita repetirlas mientras queden variantes sin usar.

## Charlas escritas a mano
`juego-31` trae las 10 primeras parejas canónicas y `juego-32-vinculos-canon.js` las otras 19, así que las 28 parejas de las 8 canónicas tienen charla propia desde el primer encuentro. `juego-33-vinculos-profundos.js` suma una segunda charla por pareja (banda 1-2, la otra de charla/amistad); las más profundas pasan primero.

## Corte a negro y escenas encadenadas (`juego-34-interludio-lazarus-ondra.js`)
- Una línea `[-9, "Pasaron unas horas…"]` dentro de `l:[…]` corta la escena: la pantalla se va a negro, muestra el aviso unos segundos (tocar salta) y sigue con el resto. Sirve en cualquier guion.
- Campo `req: "<id>"`: el guion solo sale si la pareja ya vio ese otro (la repetición de Lazarus y Ondra exige haber visto la primera).
- Para limitar un guion al modo NSFW: agregá `nsfw: true` y, en `vGuion`, saltá esos guiones cuando `pzMode() !== "nsfw"`.
