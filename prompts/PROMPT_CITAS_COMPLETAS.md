# PROMPT — Rojo con apartado completo + explicación opción por opción (un tema por conversación)

Pega esto en una conversación nueva y cambia solo el número de tema (TEMA = N).

---

Trabaja SOLO en `C:\Users\ruben\Desktop\HTML OFICIAL` (no en la copia de OneDrive). Responde siempre en español. Lee antes `CLAUDE.md`, la sección «FORMATO DE LA EXPLICACIÓN» y las memorias `cita-roja-parrafo-completo`, `ninguna-pregunta-se-excluye` y `trampa-barra-b-en-comandos` (en JS usa `String.fromCharCode(92)` para la barra invertida).

**TEMA = N** (hazlo solo, no toques otros temas; otra conversación puede estar con otro tema, así que antes de escribir en `test-oficial-conocimiento.html` haz `git pull` y relee el fichero, y edita solo las preguntas `N-…`).

## Qué quiere el usuario
En `test-oficial-conocimiento.html` (preguntas `N-<id>` oficiales y `N-ia-<id>` de IA), cada explicación debe quedar así, en este orden:
1. `ex-resp`: «Respuesta correcta: X · respuesta» (no se toca).
2. Lila `ref-norma`: **«Art. 57.10 · nombre completo de la norma»** (localizador exacto + norma; si es protocolo/anexo/disposición, dilo).
3. Rojo `ref-concepto`: **el apartado o artículo COMPLETO del temario oficial donde está la respuesta**, entre «», no 4 palabras sueltas. Si el apartado tiene lista (a, b, c…), la lista entera. Si el artículo no tiene apartados numerados, el artículo entero. Nunca texto del PDF subrayado ni inventado: literal del temario limpio (`prompts/temario-limpio/temaN/`).
4. **Solo en las de IA** (`N-ia-…`): después del rojo, una explicación opción por opción, breve, en texto normal. Formato:
   `A) falla porque … B) falla porque … C) falla porque … D) es la correcta porque …` (pon la letra de la correcta donde toque; dice qué dato exacto del rojo desmiente cada falsa).
5. Las oficiales no llevan explicación de opciones: solo lila + rojo completo (se conserva la cola que ya tuvieran).

Hay que rehacer TODAS las preguntas del tema que no cumplan esto (rojo corto de menos de ~150 caracteres, sin rojo, o IA sin explicación de cada opción). Ninguna pregunta se borra. Si una pregunta no tiene sitio en el temario, no inventes: déjala y lístala al final con el motivo.

## Método (ya probado con el Tema 1, commit «T1: rojo con apartado completo…»)
1. Herramientas en `prompts/herramientas/citas-completas/` (`lib.js`, `norma1.js`, `par1.js`, `ap1.js`). Son del T1: **cópialas y adáptalas** al tema:
   - `par1.js`: trocea `prompts/temario-limpio/temaN/…txt` en párrafos (quita cabeceras/pies, une guiones de fin de línea, arregla capitales sueltas tipo «T oda», quita el título pegado al artículo, detecta apartados 1., 2., 3.). Cada tema tiene formato distinto: mira el texto y ajusta los reconocedores de artículo/norma (y protocolos o anexos).
   - `norma1.js`: de qué norma habla cada pregunta (por el enunciado o el lila) para buscar solo en esa norma.
   - `ap1.js`: busca el literal (o la opción correcta) dentro del párrafo, elige el apartado, y reescribe lila + rojo (`--apply` escribe; `--ia` hace las de IA). Deja en `rev` las dudosas y en `sin` las que no encuentra.
2. Antes de `--apply`: comprueba que `JSON.stringify(q)` reproduce cada pregunta tal cual (si no, no escribas) y revisa a ojo 15-20 resultados al azar (pregunta, correcta, apartado elegido).
3. Las dudosas (`rev`) y las `sin` se resuelven a mano contra el temario (apartado correcto, o norma que no está en el temario limpio → mirar `oficial-paginas.txt`/PDF; si sigue sin estar, lístala).
4. Para las IA, escribe tú las explicaciones opción por opción en lotes de ~40 (JSON `{id, exp}`) y aplícalas con un script que sustituya solo la cola de la explicación, sin tocar `ex-resp`, lila ni rojo. La correcta nunca debe ser la opción más larga (regla vigente); si lo es, acorta/alarga las falsas.
5. Verifica con el navegador (preview de `test-oficial-conocimiento.html`): 3 preguntas oficiales y 3 de IA del tema, que se vean lila, rojo completo y la explicación de A/B/C/D, sin errores de consola.
6. Sube `CACHE_NAME` (`node prompts/herramientas/bump-cache.js`), `git add` solo lo tuyo, commit con mensaje «TN: …» y `git push`.
7. Memoria: crea/actualiza `temaN-citas-completas` con cuántas se hicieron, cuáles quedaron sin sitio y qué falta.

## Al terminar dime
Cuántas oficiales e IA se rehicieron, cuántas quedan sin sitio (con ids y motivo), y qué revisar a ojo.

## IMPORTANTE: varias conversaciones escriben el mismo HTML de 44 MB
Cada herramienta lee el fichero entero, lo modifica y lo escribe de golpe. Si otra conversación escribe entre tu lectura y tu escritura, **pisa tus cambios** (en el T1 pasó varias veces). Reglas:
- Guarda cada lote de explicaciones IA en un fichero propio (`prompts/herramientas/citas-completas/lotes-tN/b-XXXX.json`, formato `{"id":[A,B,C,D]}`) y aplícalo con `node apl-opc.js N lotes-tN/*.json`: salta las ya puestas, espera y comprueba, y reaplica si alguien las pisó.
- Al terminar el tema vuelve a ejecutar `apl-opc.js` con todos los lotes y comprueba con `dump1.js N 5` que salen 0 pendientes; repítelo unos minutos después de tu último commit.
- Antes de tu commit final haz `git pull --rebase` y vuelve a comprobar que tus preguntas siguen rehechas.
- El formato de la explicación por opciones: `<span class="ex-opc"><br><b>A)</b> texto…</span>` dentro de la cola (lo hace `apl-opc.js`); la correcta lleva ✓.
