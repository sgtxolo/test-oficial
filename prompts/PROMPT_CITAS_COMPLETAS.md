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


---

## ACTUALIZACIÓN 10/12/2026 (método afinado con T2, T3 y T4) — LÉELO ANTES QUE LO DE ARRIBA

Herramientas ya hechas, en `prompts/herramientas/citas-completas/`. Para el tema N copia el modelo más parecido (T3 = dos normas con artículos; T4 = cuatro normas con artículos, anexos y apartados «(1)») y adáptalo:
- `par3.js` / `par5.js`: trocea `prompts/temario-limpio/temaN/temario.txt` en apartados → `%TEMP%/parN.json` (`nm` = norma 1..k, `art`, `ap`, `txt`). Parte antes los artículos pegados («texto. ARTÍCULO 46»), une guiones, arregla capitulares («L a»), detecta apartados «1.» y «(1)», anexos. Comprueba que salen todos los artículos (lista de `art` por norma).
- `norma4.js` / `norma5.js`: de qué norma habla la pregunta (por el enunciado, luego por el lila).
- `ap4.js` / `ap5.js` (pasada 1, automática): `--op --literal --apply` (rojo que no contiene la opción correcta), `--literal --frag --apply` (oficiales) y `--ia --literal --frag --apply` (IA). Busca primero la opción correcta, luego el rojo viejo, también por fragmentos de 8 palabras. Ignora preguntas negativas («incorrecta», «NO», «excepto»).
- `app3.js` / `app5.js` (pasada 2): lee `%TEMP%/restN.json` (ids cuyo rojo no empieza por «, sácalos con un script como `$TEMP/rest3.js`). `--auto` aplica solo con ≥0,75 de coincidencia; `--sug` (T4) con ≥0,58; `man3.json`/`man5.json` = mapeo manual `{"id":[art,ap,norma]}` (ap 0 = artículo entero; `null` = no tocar; el art de anexos es texto, p. ej. "anexo VI"). `cand3.js`/`cand5.js` y `sug5.js` listan candidatos para decidir a mano.
- `aud3.js`/`aud5.js`: audita que el rojo contenga las palabras de la opción correcta; los que fallan se revisan a mano.
- `dump1.js N 40` vuelca 40 IA pendientes de explicación; los lotes se escriben en `lotesN/b-XXXX.json` con `{"id":[A,B,C,D]}` (4 textos en orden A–D: «Correcta: …» en la verdadera y «Falla: …» en las demás; en preguntas negativas la «Correcta» es la afirmación incorrecta, explica por qué es falsa) y se aplican con `node apl-opc.js N lotesN/*.json` (reaplica si otra conversación los pisa). Haz commit y push tras cada 1-2 lotes.

### Estado por tema
- T1: hecho salvo ~127 sin apartado localizable (datos de Forma GC, Instituciones Internacionales…).
- T2: rojo hecho por otra conversación; opciones IA hechas (1.605). Falta auditar 8 oficiales de rojo corto y rojos de IA mal enlazados.
- T3: hecho. Quedan ~52 sin sitio en el temario (vídeos «forma»: FAO, sedes, art. 49/50/20 TUE, fichas 3-ia-3001/2/3).
- T4: opciones IA hechas (1.156). Rojo: quedan ~193 con rojo antiguo (considerandos del Código de fronteras, Reglamento de Ejecución de EUROSUR que no está troceado, preguntas genéricas) y 20 dudosas del auditor.
- T5 en adelante: pendiente.

### Reglas aprendidas
1. Pasada automática estricta primero; revisa 15 muestras. Lo dudoso, a mano con el candidato y el temario delante. No inventes: lo que no tenga sitio se deja y se lista.
2. Si el rojo viejo es un fragmento del artículo correcto, vale; si apunta a otro artículo, corrígelo (auditoría).
3. Orden de trabajo por tema: (a) trocear, (b) rojo automático, (c) opciones de las IA por lotes de 40, (d) rojo manual, (e) auditoría, (f) bump de caché, commit y push, (g) actualizar la memoria `citas-completas-por-tema`.
4. Antes de commit: `git pull --rebase` (otra conversación escribe el mismo HTML de 44 MB; si el pull se queja de cambios sin commitear, haz commit primero). Después comprueba con `dump1.js N 5` que siguen 0 pendientes.
5. En Windows/Git Bash: los `sed` con barras invertidas fallan; edita los scripts con un `node` auxiliar usando `String.fromCharCode(92)`. Los scripts usan `$TEMP` (carpeta temporal) para sus JSON intermedios: regenera `parN.json` si se borra.


---

## ACTUALIZACIÓN 10/12/2026 (tarde) — REGLAS NUEVAS, LÉELAS ANTES QUE TODO LO DE ARRIBA

1. **El rojo NO puede ser un artículo entero.** Para temas nuevos: rojo = solo el apartado (o las frases) donde está la respuesta, máximo ~650 caracteres; si el apartado es más largo, recorta a las frases que contienen la respuesta con «(…)» en lo omitido (con la letra/apartado delante). Nada de pegar 8 apartados (ejemplo malo: Reglamento 2019/1896 art. 82 entero). Ejemplo bueno: «1. La Guardia Europea… realizará la gestión europea integrada…» (art. 7.1, un solo apartado).
2. **Subrayado amarillo dentro del rojo:** la frase que responde a la pregunta va envuelta en `<mark class="ex-key">…</mark>` dentro del `ref-concepto` (no en preguntas «incorrecta» ni «todas son correctas»).
3. **Explicación A/B/C/D de las IA breve:** una línea corta por opción.
4. Herramienta: `node prompts/herramientas/citas-completas/rojo-corto.js N --apply` (recorta >650 y subraya); `--solo-amarillo` solo subraya sin recortar (aplicado solo a T1-T5; T6-T27 NO se tocan: hay que rehacer sus respuestas más largas). Tras `--apply`: bump de caché, commit y push.
5. Temas ya hechos: no recortar, solo amarillo. Temas nuevos: recorte + amarillo desde el principio (puedes llamar a rojo-corto.js al final de cada tema).
