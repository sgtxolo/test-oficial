# Auditoría de los esquemas clave (T1–T27) — 3/12/2026

Auditoría **de solo lectura** (no se ha tocado ningún esquema). Herramienta: `prompts/herramientas/auditoria-clave.js` (`node prompts/herramientas/auditoria-clave.js [N…]`), repetible tras cualquier arreglo.
> **CORRECCIÓN (3/12/2026, tarde):** la primera medida miraba solo la línea enlazada y daba por ausentes respuestas repartidas en filas o letras del mismo artículo (p. ej. 1-148, art. 7 del Estatuto de Roma). Midiendo sobre **todo el artículo**: **14.850 de 15.859 (93,6 %) tienen la respuesta presente**; quedan **254 sin rastro**, **436 parciales**, 180 «incorrecta» y 139 «todas/A y B» dudosas. De las 254 sin rastro, **125 son preguntas «forma» (banco Forma GC) sobre normas o instituciones que no están en el temario** (Pacto DESC, Protocolo Facultativo contra la tortura, Carta Social Europea, FAO, OMS, FMI…); en T1 son 41 de 46. Las listas de ids de más abajo son de la primera medida: vuelve a generarlas con `node prompts/herramientas/auditoria-clave.js`.

## Qué se ha comprobado
1. **Técnica**: scripts que compilan, caracteres de control, etiquetas `table/ul/li/tr/h2/h3` cerradas, título «Tema N», bloques de P&R y datos `tN-esq.js`.
2. **Enlace con el banco oficial** (ids sin «-ia-» de `test-oficial-conocimiento.html`): cada pregunta oficial debe estar enlazada (`data-q`) a una línea del esquema, el id debe existir, y **la respuesta correcta debe aparecer en esa línea** (o en su artículo). Para «señale la incorrecta» y «todas son correctas» se mide si las otras opciones aparecen. Es una medida por palabras: sirve para localizar, no para dar por buena o mala una pregunta.
3. **Narración**: se reconstruye lo que lee `clave-voz.js` (título → líneas → tablas, con `habla()`) y se buscan fallos de fluidez.

## Resultado global
- **Técnica: 27/27 limpios** (0 errores de script, 0 caracteres de control, 0 etiquetas sin cerrar, 0 ids inexistentes, `tN-esq.js` coherente con la página).
- **Enlace: 15.859 oficiales, 15.859 enlazadas (100 %), 0 sin sitio.**
- **Respuesta presente en la línea enlazada: 14058 (88.6 %)**. El resto, por tipo: 441 respuestas directas **sin rastro** en la línea enlazada (cobertura <25 %), 506 **parciales** (25–50 %), 486 «señale la incorrecta» y 368 «todas/ninguna/A y B» cuyas opciones no aparecen.

## Hallazgos de narración (lo que se oye)
| Hallazgo | Nº | Dónde | Gravedad |
|---|---:|---|---|
| **Frases del cuadro «Plazos, cifras y mayorías que han caído en examen» cortadas por el principio** (empiezan a media palabra: «iega la causa de recusación…», «nformará periódicamente…», «tados sobre el desarrollo…») | 24 (los de T1 son numerales romanos xii), xiii): falsos) | T1 (8), T9 (3), T10 (7), T11 (5), T27 (1) | **Alta**: la voz lee basura y no se entiende la pregunta |
| **Fuga de código** visible: `data-r="R19">2. La estimación por silencio…` (art. 24 T11) | 1 | T11 | **Alta** (se ve y se oye) |
| **Títulos h3 sin texto** (solo botones 🎯/P&R; anunciar nada): Instrucción 1/2025 y protocolo | 75 | T15 | **Alta** |
| **Huecos «…» dentro de una frase** de las tablas de cifras (la voz dice «con… constituye»: falta qué se pregunta) | 9 | T9 (2), T10 (4), T11 (2), T27 (1) | Media |
| **Líneas que son solo «(…)»** | 12 | T13 (12) | Media |
| **«artículo N» dicho dos veces** (el título ya lo dijo y la línea empieza «artículo 5. 1. …») | 471 | T1 (175), T2 (158), T4 (96), T5 (11), T11 (30), T13 (1) | Media (cansa, no confunde) |
| **Saltos silenciosos de apartados** (1→4 sin avisar) | 171 | T1 (17), T2 (9), T3 (9), T4 (15), T6 (15), T7 (3), T8 (3), T9 (3), T10 (4), T11 (4), T12 (2), T13 (3), T14 (2), T15 (3), T16 (1), T17 (2), T18 (1), T19 (2), T20 (4), T21 (7), T22 (10), T23 (6), T24 (4), T25 (8), T26 (32), T27 (2) | Media: en la pantalla sale «(N puntos sin marca ni pregunta)», pero el narrador lo calla (`limpio()` quita `.om`) |
| **Saltos silenciosos de letras** (a→c) | 157 | T1 (14), T6 (21), T7 (2), T8 (3), T9 (6), T11 (7), T12 (2), T13 (3), T14 (2), T15 (3), T16 (3), T17 (2), T18 (9), T20 (3), T21 (10), T22 (6), T23 (26), T24 (9), T25 (15), T26 (7), T27 (4) | Media (igual que arriba) |
| Apartados fuera de orden | 6 | T1 (2), T4 (1), T6 (1), T11 (1), T21 (1) | Baja (revisar) |
| h2 de norma sin ningún artículo debajo (títulos solos) | 29 | T1 (3), T2 (1), T3 (1), T6 (2), T7 (2), T8 (1), T9 (1), T10 (1), T11 (5), T12 (1), T14 (2), T15 (5), T16 (2), T17 (2) | Baja (suele ir seguido de otro h2) |
| Líneas muy largas (>650 car.; el narrador las trocea a ≤170) | 623 | T1 (26), T2 (73), T3 (10), T4 (87), T5 (5), T6 (15), T7 (3), T8 (18), T9 (10), T10 (15), T11 (50), T12 (6), T13 (7), T14 (2), T15 (50), T16 (7), T17 (25), T18 (5), T19 (41), T20 (34), T21 (34), T22 (14), T23 (11), T24 (18), T25 (29), T26 (14), T27 (14) | Informativa. Mayor: T9 «Exposición de motivos» (6.829 car. en una línea) |
| Líneas con «(…)» / «…» en medio de texto literal | 1330 | T4 (332), T5 (294), T2 (187), T3 (141)… | Informativa (omisiones del literal) |

Duración de lectura completa del narrador en modo «Todo el esquema» (a ≈150 palabras/min): T1 ≈ 3 h 28 · T2 ≈ 3 h 17 · **T4 ≈ 4 h 34** · **T11 ≈ 4 h 53** · T15 ≈ 4 h 21 · T21 ≈ 4 h 17; el resto entre 40 min (T12) y 3 h 27 (T19). Para coche está el modo «Solo lo que más cae».

## Enlace con el banco oficial por tema
Columnas: oficiales · con respuesta presente · parciales (25–50 %) · sin rastro (<25 %) · «incorrecta» dudosas · «todas/A y B» dudosas.

| Tema | Oficiales | Resp. presente | Parciales | Sin rastro | Incorrecta | Todas/A y B |
|---|---:|---:|---:|---:|---:|---:|
| T1 | 1063 | 918 | 53 | 61 | 21 | 10 |
| T2 | 705 | 623 | 27 | 30 | 6 | 19 |
| T3 | 806 | 731 | 26 | 32 | 12 | 5 |
| T4 | 1083 | 1038 | 20 | 10 | 10 | 5 |
| T5 | 513 | 436 | 20 | 28 | 10 | 19 |
| T6 | 756 | 663 | 29 | 28 | 25 | 11 |
| T7 | 252 | 225 | 6 | 1 | 12 | 8 |
| T8 | 412 | 379 | 10 | 8 | 10 | 5 |
| T9 | 399 | 360 | 6 | 10 | 16 | 7 |
| T10 | 715 | 616 | 22 | 24 | 37 | 16 |
| T11 | 906 | 815 | 37 | 18 | 24 | 12 |
| T12 | 226 | 193 | 6 | 4 | 16 | 7 |
| T13 | 392 | 347 | 4 | 2 | 17 | 22 |
| T14 | 361 | 329 | 2 | 6 | 17 | 7 |
| T15 | 611 | 575 | 6 | 11 | 13 | 6 |
| T16 | 402 | 343 | 30 | 21 | 7 | 1 |
| T17 | 483 | 434 | 12 | 3 | 11 | 23 |
| T18 | 584 | 502 | 14 | 11 | 35 | 22 |
| T19 | 666 | 546 | 40 | 18 | 34 | 28 |
| T20 | 665 | 583 | 32 | 13 | 17 | 20 |
| T21 | 904 | 801 | 26 | 24 | 18 | 35 |
| T22 | 485 | 431 | 14 | 8 | 19 | 13 |
| T23 | 352 | 295 | 10 | 19 | 21 | 7 |
| T24 | 351 | 296 | 10 | 10 | 15 | 20 |
| T25 | 532 | 482 | 7 | 6 | 22 | 15 |
| T26 | 735 | 649 | 28 | 17 | 26 | 15 |
| T27 | 500 | 448 | 9 | 18 | 15 | 10 |

### Causa principal de las «sin rastro»
Muestreo a mano (T1, T10, T16, T19, T23, T26, T27): casi siempre el enlace apunta al **artículo correcto pero a su cabecera**, y los puntos o letras que contienen la respuesta no están en el esquema. Ejemplos:
- **23-144** (Ley 5/2014, art. 66): la línea enlazada es «En el ámbito de la AGE, la potestad sancionadora corresponderá:» y la respuesta («Al Director General de la Guardia Civil…») no está.
- **10-229** (CC art. 35): enlazada «1.º Las corporaciones, asociaciones y fundaciones…»; la opción incorrecta («Las comunidades») no aparece.
- **16-136 / 16-154** (LO 3/2007, art. 51): enlazada la letra a); la respuesta es otra letra del mismo artículo.
- **1-148** (Estatuto de Roma, art. 7): enlazada la definición, no la lista «asesinato, exterminio, esclavitud, deportación…».
- **27-3, 27-99, 27-122, 27-199** (Código de Conducta): respuestas de una palabra («Laboral», «Prudencia», «Estatura») enlazadas a un apartado cercano que no las contiene; hay que comprobar a mano si es el apartado correcto.
- Hay también enlaces a bloques sin cabecera de artículo (cuadros «Lado a lado», «RECUERDA del temario», «Plazos y cifras»): la pregunta se enlaza a una tabla resumen en vez de al literal.
(La medida es aproximada: las respuestas de una palabra y las listas largas dan falsos positivos; la lista de abajo es para revisar, no para corregir a ciegas.)

## Lista para revisar (respuesta directa sin rastro, cobertura <25 %)
- **T1** (61): 1-24, 1-81, 1-148, 1-153, 1-211, 1-228, 1-303, 1-372, 1-467, 1-562, 1-563, 1-590, 1-596, 1-604, 1-619, 1-816, 1-forma-3, 1-forma-5, 1-forma-10, 1-forma-12, 1-forma-13, 1-forma-16, 1-forma-20, 1-forma-22, 1-forma-26, 1-forma-30, 1-forma-35, 1-forma-41, 1-forma-46, 1-forma-59, 1-forma-75, 1-forma-82, 1-forma-99, 1-forma-104, 1-forma-134, 1-forma-139, 1-forma-145, 1-forma-151, 1-forma-166, 1-forma-170, 1-forma-171, 1-forma-189, 1-forma-196, 1-forma-204, 1-forma-205, 1-forma-206, 1-forma-207, 1-forma-210, 1-forma-215, 1-forma-223, 1-forma-230, 1-forma-241, 1-forma-247, 1-forma-249, 1-forma-252, 1-forma-256, 1-forma-263, 1-forma-267, 1-forma-271, 1-forma-273, 1-forma-278
- **T2** (30): 2-16, 2-92, 2-98, 2-114, 2-115, 2-232, 2-266, 2-272, 2-274, 2-310, 2-350, 2-393, 2-395, 2-402, 2-452, 2-456, 2-475, 2-484, 2-489, 2-527, 2-538, 2-577, 2-611, 2-616, 2-629, 2-643, 2-658, 2-663, 2-696, 2-713
- **T3** (32): 3-100, 3-206, 3-321, 3-355, 3-360, 3-363, 3-397, 3-398, 3-399, 3-403, 3-429, 3-480, 3-631, 3-644, 3-664, 3-665, 3-forma-3, 3-forma-6, 3-forma-14, 3-forma-15, 3-forma-45, 3-forma-50, 3-forma-55, 3-forma-76, 3-forma-79, 3-forma-87, 3-forma-101, 3-forma-108, 3-forma-110, 3-forma-133, 3-forma-149, 3-forma-150
- **T4** (10): 4-22, 4-288, 4-646, 4-749, 4-758, 4-802, 4-965, 4-980, 4-1075, 4-forma-4
- **T5** (28): 5-26, 5-35, 5-38, 5-80, 5-105, 5-112, 5-167, 5-171, 5-217, 5-297, 5-306, 5-313, 5-315, 5-321, 5-325, 5-334, 5-387, 5-412, 5-442, 5-476, 5-485, 5-496, 5-518, 5-521, 5-527, 5-532, 5-533, 5-573
- **T6** (28): 6-4, 6-14, 6-41, 6-104, 6-192, 6-240, 6-318, 6-470, 6-497, 6-502, 6-513, 6-526, 6-543, 6-552, 6-forma-10, 6-forma-20, 6-forma-41, 6-forma-68, 6-forma-71, 6-forma-77, 6-forma-78, 6-forma-92, 6-forma-100, 6-forma-108, 6-forma-111, 6-forma-125, 6-forma-132, 6-forma-144
- **T7** (1): 7-65
- **T8** (8): 8-103, 8-156, 8-233, 8-353, 8-364, 8-369, 8-380, 8-forma-2
- **T9** (10): 9-29, 9-74, 9-75, 9-209, 9-212, 9-319, 9-351, 9-forma-2, 9-forma-3, 9-forma-9
- **T10** (24): 10-170, 10-224, 10-229, 10-270, 10-277, 10-299, 10-304, 10-309, 10-312, 10-403, 10-forma-5, 10-forma-19, 10-forma-25, 10-forma-47, 10-forma-61, 10-forma-64, 10-forma-83, 10-forma-84, 10-forma-107, 10-forma-152, 10-forma-157, 10-forma-170, 10-forma-179, 10-forma-192
- **T11** (18): 11-323, 11-347, 11-491, 11-527, 11-577, 11-forma-3, 11-forma-60, 11-forma-93, 11-forma-96, 11-forma-125, 11-forma-164, 11-forma-167, 11-forma-175, 11-forma-182, 11-forma-221, 11-forma-222, 11-forma-257, 11-forma-318
- **T12** (4): 12-76, 12-169, 12-194, 12-218
- **T13** (2): 13-141, 13-397
- **T14** (6): 14-92, 14-94, 14-108, 14-170, 14-200, 14-forma-10
- **T15** (11): 15-106, 15-163, 15-247, 15-368, 15-384, 15-546, 15-553, 15-561, 15-567, 15-forma-17, 15-forma-65
- **T16** (21): 16-89, 16-136, 16-154, 16-163, 16-164, 16-165, 16-263, 16-282, 16-290, 16-forma-3, 16-forma-8, 16-forma-12, 16-forma-15, 16-forma-36, 16-forma-44, 16-forma-58, 16-forma-59, 16-forma-65, 16-forma-68, 16-forma-70, 16-forma-115
- **T17** (3): 17-159, 17-257, 17-266
- **T18** (11): 18-279, 18-318, 18-319, 18-330, 18-390, 18-forma-1, 18-forma-51, 18-forma-78, 18-forma-148, 18-forma-183, 18-forma-194
- **T19** (18): 19-106, 19-208, 19-350, 19-396, 19-427, 19-474, 19-476, 19-513, 19-534, 19-559, 19-567, 19-forma-25, 19-forma-33, 19-forma-35, 19-forma-38, 19-forma-42, 19-forma-49, 19-forma-64
- **T20** (13): 20-102, 20-151, 20-173, 20-444, 20-482, 20-forma-1, 20-forma-6, 20-forma-26, 20-forma-52, 20-forma-56, 20-forma-65, 20-forma-100, 20-forma-108
- **T21** (24): 21-318, 21-321, 21-334, 21-359, 21-386, 21-391, 21-412, 21-430, 21-444, 21-495, 21-529, 21-536, 21-537, 21-551, 21-582, 21-592, 21-609, 21-616, 21-634, 21-672, 21-698, 21-709, 21-814, 21-forma-30
- **T22** (8): 22-195, 22-257, 22-295, 22-363, 22-forma-23, 22-forma-98, 22-forma-102, 22-forma-103
- **T23** (19): 23-7, 23-52, 23-144, 23-151, 23-166, 23-170, 23-173, 23-193, 23-199, 23-201, 23-202, 23-209, 23-210, 23-213, 23-214, 23-forma-14, 23-forma-33, 23-forma-63, 23-forma-75
- **T24** (10): 24-23, 24-24, 24-73, 24-82, 24-109, 24-138, 24-164, 24-284, 24-310, 24-forma-5
- **T25** (6): 25-160, 25-321, 25-forma-2, 25-forma-3, 25-forma-17, 25-forma-19
- **T26** (17): 26-209, 26-240, 26-248, 26-428, 26-443, 26-445, 26-488, 26-499, 26-536, 26-564, 26-595, 26-658, 26-660, 26-668, 26-678, 26-698, 26-forma-4
- **T27** (18): 27-3, 27-99, 27-122, 27-126, 27-155, 27-190, 27-199, 27-234, 27-244, 27-299, 27-388, 27-420, 27-439, 27-461, 27-474, 27-489, 27-491, 27-500

## Qué NO se ha podido comprobar
- El audio con voz real (solo el texto que recibe el narrador) y cómo suena en móvil/coche.
- Que cada dato esté bien frente al BOE: esta auditoría mira coherencia esquema ↔ pregunta oficial, no veracidad legal.
- La impresión en papel y el aspecto visual (colores, tablas).
- Los esquemas no se han modificado; nada de esto está arreglado todavía.
