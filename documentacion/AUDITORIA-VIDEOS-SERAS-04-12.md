# Auditoría de los vídeos de `Desktop\SERAS` (4/12/2026)

Solo lectura: no se ha cambiado ninguna pregunta ni ningún vídeo.

## 1. Carpetas

283 vídeos. Cada vídeo de `TEST POR TEMA` está en la carpeta de su tema (el número TNN del nombre coincide con la carpeta en los 172). Inglés por nivel, psicotécnicos por tipo, simulacros en `SIMULACROS\VIDEOS`, 27 de libro digital (páginas del libro, no tests) y HYCA6427 dañado.

## 2. Conocimientos (test-oficial-conocimiento.html)

- 5.435 preguntas de los lotes de vídeo (`prompts/herramientas/oficiales-seras-*.json`): **todas están en el banco, en su tema y con el mismo apartado que el lote**. 0 fallos.
- Cada norma con vídeo tiene sus preguntas en el tema (T01.1…T27.5). T15.7 (tutela penal y procesal) fue a T19 (2) y T20 (6), porque son del Código Penal y la LECrim.
- Vídeos sin « OK» en conocimientos: solo **T24.1 y T24.2** (renombrados con « OK» el 4/12) (subidos el 1/12, 106 preguntas; se dejaron sin OK porque el T24 no tenía materiales, que ya existen desde el 1/12).

### Problema: el desplegable «Apartado» de la app está desfasado

`PG_APARTADOS` (lista fija del desplegable) no recoge los nombres de apartado que usan muchas preguntas. Al elegir un apartado, esas preguntas **no salen** (solo con «Todos los apartados»).

- **2.795 oficiales fuera del desplegable, 1.549 de ellas de vídeos.**
- Peores: T4 846 (Schengen, Guardia de Fronteras, Prüm, EUROSUR con otro nombre), T15 258, T20 165, T9 152, T8 155, T5 133, T6 133, T26 127, T27 119, T21 102, T3 100, T25 70 (INTERPOL entero), T13 67, T16 76.
- Listas mal puestas: el desplegable del T15 trae apartados del T16 (RD 247/2024, LO 3/2007) y el del T16 trae los del T17 (LO 5/2000, RD 1774/2004), que no tienen preguntas en ese tema.
- Hay nombres duplicados de la misma norma (p. ej. «Tratado de la Unión Europea» y «Tratado de la Unión Europea (TUE)»; «Código de fronteras Schengen» y «Reglamento (UE) 2016/399 (Código de Fronteras Schengen)»).

**ARREGLADO 4/12 (commit 0836d953):** el desplegable agrupa cada pregunta (oficial, IA y Forma) en su norma con `prompts/herramientas/apartados-reglas.js` y se monta solo con las normas que tienen preguntas, con su número. Ninguna pregunta queda fuera.

## 3. Simulacros (SIMULACROS\VIDEOS, 12 de temario + 1 de psicotécnicos)

Ninguno lleva « OK». La sesión que los procesaba se paró el 4/12 a las 07:07 (último commit: T26).

| Vídeo | Distintas | Ya en el banco | Faltan |
|---|---|---|---|
| Simulacro - Temario 100 preguntas | 79 | 48 | 31 |
| Simulacro 02 - Temario | 87 | 43 | 44 |
| SIMULACROS SERAS | 86 | 47 | 39 |
| Simulacros temario 05, 06 y 07 | 249 | 140 | 109 |
| Simulacros temario 08 y 09 | 169 | 92 | 77 |
| Simulacros temario 10 y 11 | 175 | 71 | 104 |
| Simulacros temario 17, 15 y 12 | 244 | 78 | 166 |
| Simulacros temario 19 y 16 | 166 | 61 | 105 |
| Simulacros temario 22 y 23 | 177 | 55 | 122 |
| Simulacros temario 24, 20 y 21 | 255 | 66 | 189 |
| Simulacros temario 35, 25 y 31 | 176 | 63 | 113 |
| Simulacros temario 36 y 29 | 30 | 13 | 17 |
| **Total** | **1.893** | **777** | **1.116** |

De las 1.116, 362 se parecen bastante a una del banco (puede ser la misma con otra redacción u OCR); **unas 754 no se parecen a ninguna**. Por tema (sin parecida): T19 86, T11 54, T25 53, T20 51, T24 47, T26 44, T4 42, T8 40, T22 34, T23 28, T14 27, T21 27, T5 26, T15 24, T27 23, T17 21, T6 16, T10 13, T16 13, T2 12, T13 8, T7 8, T9 7, T1 5, T12 5, sin tema 40.
Lista completa: `prompts/herramientas/video/simulacros-faltan-04-12.json`.
El «Simulacro 01 - Psicotécnicos» está subido (PSI1164-1202).

## 4. Inglés (test-oficial-ingles.html)

17 vídeos con « OK»: 530 preguntas FM610-FM1139, todas presentes. Repartidas por gramática (Voz pasiva 70, Relative clauses 66, Phrasal verbs 65, Preposiciones 32…). Inversion, subordinadas y gerundios no tienen tema propio: 83 fueron a «Un poco de todo 1».
«Personalizado 004 - Inglés [ya en la app]»: renombrado con « OK» el 4/12.

## 5. Psicotécnicos (tema 42 de la app de inglés)

PSI001-PSI1221 sin huecos. Hechos con « OK»: Verbal (12) y Numérico (operaciones 1-2, problemas 1-3) y Series de números 2.
Pendientes (sin « OK»): Espacial 17, Lógico 17 (matrices, símbolos 1-4 (algunas subidas el 4/12), razonamiento abstracto, dominós, series de figuras, series de números 1, relojes), Memoria 1, Atención 6 (8+2 subidas de texto, el resto descartado), Numérico gráficos 2, Personalizado 006. «Personalizado 003 [ya en la app]» renombrado con « OK» el 4/12.
