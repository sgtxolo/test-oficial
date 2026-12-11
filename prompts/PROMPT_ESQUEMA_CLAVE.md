# Esquema clave — prompt vigente (versión definitiva del 10/12/2026, con la R manuscrita)

**Un tema por conversación (TEMA = N), entero, y siempre las DOS partes: A) esquema clave y B) preguntas del tema.** Un tema no se da por cerrado hasta tener las dos. Responder siempre en español. Trabajar SOLO en `C:\Users\ruben\Desktop\HTML OFICIAL` (nunca en la copia de OneDrive). **Modelo de referencia ÚNICO: el Tema 7 (hecho y aprobado el 10-11/12/2026), tanto el esquema (`repaso-t7-esquema-clave-nuevo.html`) como las preguntas (`7-…` en `test-oficial-conocimiento.html`).** Hacer cada tema IGUAL que el 7; si algo no está claro, mirar qué hizo el 7 en vez de inventar. Herramientas del 7: `prompts/herramientas/clave-v5/t7-final.js` y `rapidas-t7/`, y `prompts/herramientas/citas-completas/` (`par7.js`, `norma7.js`, `ap7.js`, `app7.js`, `aud7.js`; `parT6.js` y `restoreT6.js` como alternativa por el localizador del lila). Versión anterior de este prompt: `PROMPT_ESQUEMA_CLAVE_anterior_10-12.md`.

---

## PARTE A — ESQUEMA CLAVE

### A1. QUÉ ENTRA (criterio de contenido — lo primero que hay que aplicar)
El esquema se construye **sobre las R MANUSCRITAS** que el usuario ha escrito a boli en su temario (se ven en las imágenes del temario subrayado, p. ej. `expres-subrayado/img/tN/`; **hay que mirar las imágenes una a una**, los datos `datos-tN.js` no son fiables para esto). Reglas:
- **R manuscrita junto a un apartado numerado (1., 2., 3…) → solo ESE apartado.** Ej.: art. 8 bis del Estatuto, R en los apartados 1 y 2; art. 18, R en los apartados 1, 2, 3, 6 y 7 (no en el 4 ni el 5).
- **R manuscrita (a menudo con un círculo) junto al TÍTULO del artículo → el ARTÍCULO ENTERO**, con todos sus apartados (ej. art. 4 y art. 5 de la ley de cooperación).
- **NO cuentan las R impresas** del temario: la insignia gris en forma de chincheta con «R2», «R23»… que remite a las preguntas de «Recuerda» del final del tema. Si un apartado lleva esa insignia impresa y además una R manuscrita, vale la manuscrita.
Entra, sí o sí:
1. **Todo apartado/artículo con R manuscrita** (según las reglas de arriba). Dentro de él, las marcas de examen **EXOF**, **examen**, **EX** y **✱** (señales al margen) y las preguntas del **banco oficial** (insignia ×n con su enlace).
2. **Fuera de la R:** una frase entra si tiene pregunta del banco oficial **y está subrayada** en el temario del usuario. Si la pregunta cae en texto **en blanco (sin subrayar), NO entra.**
3. Las marcas EXOF / examen / EX / ✱ entran siempre, estén o no dentro de una R.

No entra nada más: tener una pregunta no basta si la frase no está subrayada, y los apartados «NR» (no resumen) no entran. Si un tema no tiene R (p. ej. un apartado nuevo como el 4.5), se hace igual a partir de los colores y negritas del temario escaneado. **Antes de generar, listar los apartados con R y NR que has visto en las imágenes y seguir adelante; esa lista va en el informe final para que el usuario la confirme.** (La etiqueta «· Rn» del título es solo una marca visual; la numeración R1..Rn de las fichas impresas no se usa.) (Ojo: `literal-gen.js` por defecto NO conserva los artículos con R enteros; hay que lanzarlo con `CON_R=1` o ajustar el criterio, y comprobar que los títulos con R salen en la prueba.)

**Marcas manuscritas del usuario (aprendido en el T7, mirando las imágenes una a una):** la R manuscrita es escasa (en el T7 solo se ve en el art. 58.1; el resto de «R» son las chinchetas impresas, que NO cuentan). Hay también **«NR» manuscrito en azul = «no resumen»: ese apartado (o el artículo entero si va junto al título) NO entra** aunque tenga EX o preguntas (en el T7: arts. 52.2, 54, 56.2, 56.3, 56.5, 57 y LO 1/1982 art. 9.4). Los círculos azules con «EX/EXOF» son las marcas de examen. Para marcar un artículo con R en la prueba: añadir « · R» al final de su título en `repaso-tN-base.html` (`literal-gen.js` con `CON_R=1` lo deja entero) y quitar a mano las frases NR de la prueba.

**Las fichas «RECUERDA / preguntas R» del final del tema NO van como apartado aparte en el esquema clave** (quitar esos bloques, p. ej. «RECUERDA del temario — R1 a R13»). La R se deja **como marca al principio del artículo o apartado** (insignia «R2», etc., junto al título) o citada en él, y el artículo se estudia en su sitio.

### A1 bis. EXTENSIÓN DEL ESQUEMA SEGÚN LO QUE OCUPE EL TEMARIO (regla del usuario, 11/12/2026)
El esquema clave tiene que ser corto en proporción al temario subrayado del usuario (páginas del PDF del tema):
- Temario de **unas 100 páginas** → esquema de **unas 10 páginas**.
- Temario de **unas 150 páginas** → esquema de **10-15 páginas**.
- Temario de **unas 200 páginas** → esquema de **10-20 páginas**.
- Temario de **más de 200 páginas** → esquema de **10-25 páginas, no más** (25 es el tope).
Contar las páginas del temario del tema antes de empezar y medir las del esquema al terminar (impresas, tamaño A4). Si se pasa del tope, recortar: dejar solo lo que mande A1 con prioridad (R manuscrita + EXOF/examen/EX/✱ + banco oficial subrayado) y quitar lo de menos peso. Poner en el informe final las páginas del temario, las del esquema y el tramo aplicado.

**Orden de prioridad al recortar (regla del usuario, 11/12/2026; ya aplicado en el T1 con `t1-R.js post` y `BUDGET=…`).** Se quita siempre de abajo arriba, hasta entrar en el tramo de páginas:
1. **EXOF, EX y examen**: no se quitan nunca.
2. **Banco de preguntas oficial** (las frases con más preguntas oficiales primero). Si hace falta, se quitan también algunas del banco oficial (las de una sola pregunta, las últimas).
3. **R manuscrita** (frases de apartados o artículos con R, sin marca ni pregunta): entran **dentro del margen de páginas** que quede; reservar un cupo (≈15 % del presupuesto, las más subrayadas) para que no desaparezcan.
4. **✱** sin otra marca ni pregunta.
5. **Preguntas de Forma**: lo primero que se quita; solo se dejan si sobra sitio.
Medir con Chrome headless (`--print-to-pdf`, A4) y contar las páginas del esquema sin el bloque de preguntas y respuestas oficiales, que va aparte y no cuenta. Aproximadamente 4.500 caracteres de texto por página impresa (T1: temario de ~109 págs → tramo 10-15, esquema de 14 págs).

### A2. FORMATO (aprobado con el Tema 4, 09-10/12/2026)
1. **Frases enteras y LITERALES del temario subrayado**, con su numeración (24.1., 25.2…). Nada resumido ni inventado.
2. **Cuadros**: cada fila lleva la frase literal completa del artículo (si no hay frase literal, la fila se deja como estaba).
3. **Colores, una palabra = un color en TODO el tema:** verde autoridades y personas · lila verbos (futuro y modales: propondrá, deberá, podrá, puede…) · naranja palabras clave de examen, solo 1 a 4 palabras seguidas (si pasa de 4, amarillo) · azul plazos y cifras de tiempo (solo eso) · amarillo lo importante sin más · **recuadro**: no, ni, sin perjuicio, incluida, además, salvo, mínimo, máximo, siempre que. Si una expresión está en verde una vez, va en verde siempre; no se extiende una marca que aparece una sola vez en el tema. **Sin letra roja.** (Para temas distintos del 4, `colores-t4.js` baja a amarillo el azul que no sea plazo y el lila que no sea verbo, y añade las autoridades propias del tema.)
4. **Esquemas del temario como captura real SOLO si son esquemas de verdad** (un recuadro o diagrama del temario: cajas, flechas, listas encuadradas) **y la captura es el esquema recortado, no el artículo entero**. Si no se sabe recortarlo, NO se pone el desplegable «📷» (en el T7 se quitaron los 24 desplegables porque eran artículos enteros, no esquemas; y los pegaba bajo el título de capítulo siguiente). Los esquemas del libro de Serás, solo en versión propia (cajas concepto → dato) y nunca sus imágenes. Nunca meter un artículo completo y llamarlo esquema.
5. **Debe seguir funcionando:** narración «▶ Escuchar» (lee y resalta las líneas visibles del esquema; solo si hay captura real recortada se añade texto oculto .solovoz con el artículo completo) · botón «⚡ Rápidas» (`expres/qN.js`), no «P&R» · botones «🖍 Art. N» al subrayado y vuelta · marcas (palabra con un clic, frase seleccionando, cambio de color; **Marcas v7**: al cambiar el color de una o dos palabras se cambian todas las coincidencias y el deshacer quita el grupo) · test del esquema (`clave-tests/tN-esq.js`) · bajo el título, cuántas preguntas del banco salen en el esquema (total, banco oficial y Forma; lo hace el final de `t1-cajas.js`).

### A3. CADENA (como se hizo en el Tema 7; carpeta `prompts/herramientas/clave-v5/`)
1. **Leer las imágenes del temario subrayado del tema** (`expres-subrayado/img/tN/*.jpg`, una a una, con Read) y apuntar: R manuscritas, NR manuscritos, círculos EX/EXOF y ✱. Los datos `datos-tN.js` no bastan.
2. Volcar el esquema original del tema (`cargarEsquemas()[N-1].html`, ver `esq-virtual.js` y `mapa-preguntas.js`) a un fichero.
3. `node base-clave.js N` → `repaso-tN-base.html`. Añadir « · R» al final del título de los artículos con R manuscrita (`literal-gen.js` con `CON_R=1` los deja enteros; acepta «· R» o «· Rn»).
4. `CON_R=1 ESQ4=<volcado> TEMA=N COLORES=1 node literal-gen.js` → `repaso-tN-prueba-colores.html` (frases subrayadas asignadas a marcas/preguntas, cuadros con frase literal, colores del tema; `colores-t4.js` ajusta azul=solo plazos, lila=solo verbos y verdes propios del tema: añadirlos para el tema nuevo).
5. A mano sobre la prueba: quitar el bloque «RECUERDA» final y las frases/artículos con NR.
6. Copiar `t7-final.js` → `tN-final.js` y adaptar (datos-tN.js, `expres/qN.js`, ids de pieza `a-N`/`c-N`, corte entre normas). Hace, de forma repetible: botones «🖍 Art. N» al subrayado · «❓ P&R» → «⚡ Rápidas» · recuento de preguntas del banco bajo el título · (desplegables «📷» y narración del artículo completo SOLO con `ESQUEMAS=1` y capturas de esquemas reales recortadas; por defecto el script los quita) · limpieza de letras repetidas «a) a)», ✱ duplicados y notas «(n puntos sin marca ni pregunta)».
7. **Preguntas rápidas escritas a mano**: las que no están en `expres/qN.js` salen acortadas por una herramienta y quedan mal; reescribirlas todas (pregunta corta → respuesta corta; en «señale la incorrecta» / «cuál NO», la respuesta es el enunciado FALSO con su aclaración, bandera 1) en `rapidas-tN/r*.json` y aplicarlas a `expres/qN.js` y a la página (script de aplicación: `rapidas-t7/aplicar.js`, adaptarlo: carga los `r*.json`, actualiza `expres/qN.js` y la variable `QA` de la página).
8. Esquemas: capturas reales recortadas del temario (solo esquemas, ver A2.4) y, si el libro de Serás trae uno donde no hay captura, versión propia en cajas `table.esq`. En el T7 no se puso ninguno (no había esquemas recortados) y es lo correcto: mejor sin esquema que con un artículo disfrazado.
9. **No ejecutar `hacer.js`, `alinear.js`, `render.js` ni `colores-escaneado.py`** (descartados).

### A4. ENTREGA DEL ESQUEMA
1. Generar en `repaso-tN-prueba-colores.html` (o `-prueba-esquemas.html`) sin tocar la app.
2. Comprobar **en navegador real**: arrancar el servidor con `preview_start` y la configuración `t8prueba` de `.claude/launch.json` (sirve `C:/Users/ruben/Desktop/HTML OFICIAL`; no arrancar servidores con Bash) y abrir `http://localhost:<puerto>/repaso-tN-esquema-clave-nuevo.html`: sin errores de consola, imágenes cargadas, narración (simular `speechSynthesis.speak` y ver qué lee), «⚡ Rápidas», enlace «🖍 Art.» y vuelta, y una pregunta del test con lila + rojo + amarillo + A/B/C/D. Después comprobar que la web publicada (`https://sgtxolo.github.io/test-oficial/…`) sirve la versión nueva del service worker (pesa >1 GB y el despliegue puede fallar o tardar). Parar el servidor con `preview_stop` al acabar.
3. Si la comprobación del punto 2 sale bien (así se hizo el T7): guardar `repaso-tN-anterior-vXXXX.html`, sustituir (sin rótulo MUESTRA/PRUEBA), regenerar `clave-tests/tN-esq.js` (ids `data-q` únicos de la página), subir caché, commit y push, y decirle al usuario que la versión anterior queda guardada por si hay que volver atrás.

---

## PARTE B — PREGUNTAS DEL TEMA (citas completas, como quedó el Tema 7)
Detalle técnico en `prompts/PROMPT_CITAS_COMPLETAS.md` (leerlo entero). En `test-oficial-conocimiento.html`, ids `N-…` (oficiales) y `N-ia-…` (IA). **Modelo a mirar antes de empezar: el Tema 7** (rojo completo, amarillo dentro y A/B/C/D; el Tema 1 también vale).
1. Orden de la explicación: `ex-resp` (no se toca) → lila `ref-norma` («Art. X.Y · norma completa») → rojo `ref-concepto` → solo en IA, explicación A/B/C/D.
2. **El rojo es el texto LITERAL del temario donde está la respuesta: el apartado (o artículo sin apartados) COMPLETO, entre « », sin recortarlo y sin límite de caracteres** (en el T7 la mediana es ~320 caracteres y llega a 1.900; en el T1 a 2.500). Si el apartado tiene lista a), b), c)…, la lista entera. Literal del temario limpio (`prompts/temario-limpio/temaN/`), nunca parafraseado ni del PDF subrayado. **No se recorta a 650 ni se pone «(…)» para acortar** (eso se hizo por error en T6/T7/T8 y hay que deshacerlo).
3. **Amarillo = DENTRO del rojo, la parte que contesta a la pregunta**: dentro de ese texto literal largo se subraya con `<mark class="ex-key">…</mark>` solo la frase/palabras de la respuesta correcta (no en «incorrecta» ni «todas son correctas»). Se aplica con `node prompts/herramientas/citas-completas/rojo-corto.js N --solo-amarillo --apply` (**siempre con `--solo-amarillo`: sin ese flag recorta**).
4. IA: tras el rojo, una línea corta por opción (`<span class="ex-opc">`: «Correcta: …» / «Falla: …», en negativas la «Correcta» es la afirmación falsa), la correcta con ✓ y **nunca la opción más larga**. Lotes de ~40 en `lotes-tN/b-XXXX.json` con `{"id":[A,B,C,D]}`, aplicados con `apl-opc.js N lotes-tN/*.json`.
5. Ninguna pregunta se borra; lo que no tenga sitio en el temario se deja y se lista al final con el motivo.
6. Orden de trabajo: trocear (`parN.js`, copiar el más parecido: par3/par6/par7/parT6; si el lila de la pregunta ya trae «Art. N.ap · norma», se puede rehacer el rojo directamente por ese localizador, como hace `restoreT6.js`) → `normaN.js` (de qué norma habla cada pregunta) → `apN.js --literal --frag --apply` (oficiales y `--ia`; antes comprobar que `JSON.stringify(q)` reproduce cada pregunta) → dudosas a mano (`appN.js` con `{id:[norma,art,ap]}`) → **auditoría** (`audN.js`: el rojo contiene las palabras de la respuesta; revisar a ojo 15-20 al azar y las marcadas) → opciones IA por lotes (la correcta nunca la más larga: comprobarlo con un script) → amarillo (`rojo-corto.js N --solo-amarillo --apply`) → `dump1.js N 5` = 0 pendientes.
7. Varias conversaciones escriben el mismo HTML de 44 MB y se pisan: `git pull` antes de escribir, reaplicar y comprobar tras el commit. **`git add` SOLO de lo propio** (el HTML de preguntas, el service worker y las herramientas `*N.js` de tu tema; nunca carpetas enteras como `citas-completas/` ni `clave-v5/`, que contienen trabajo de otros temas). Al final: `git pull --rebase`, bump de caché (`node prompts/herramientas/bump-cache.js`), commit y push.

---

## ESTADO Y NORMAS DE TRABAJO (10-11/12/2026)
- **Hecho con este prompt completo: solo el Tema 7** (esquema sin esquemas «📷», preguntas con rojo completo + amarillo + A/B/C/D, 146 rápidas a mano). **No tocar el Tema 7.**
- T1-T6 y T8 tienen esquema y/o preguntas hechos con versiones anteriores: rehacer el esquema con el criterio de R manuscrita/NR y las preguntas cuyo rojo esté recortado o con «(…)» de recorte (T6 ya restaurado; T8 lo llevaba otra conversación). Partir siempre de la copia ANTERIOR guardada y no pisar lo que ya está bien.
- Un tema por conversación. **No pedir confirmación entre pasos**: hacer el tema entero y dejar las dudas (qué es R/NR, respuestas del banco dudosas, apartados sueltos) anotadas en el informe final.
- Lo que NO se verifica no se da por hecho: abrir la página en navegador (ver A4) antes de decir que funciona.
- Fallos conocidos a vigilar al generar (vistos en T1/T4): filas repetidas en un cuadro, apartados sueltos «x) …» sin contexto, frases cortadas con «(…)» a medias; revisarlos en la prueba y arreglarlos.

---

## CIERRE DEL TEMA
Orden: (A) esquema en prueba → comprobar en navegador → (B) preguntas → esquema a la app → caché, commit, push → actualizar memorias (`esquema-clave-…` y `citas-completas-por-tema`).
**Al terminar, decir:** qué hay hecho de cada parte, cuántas preguntas quedan sin sitio (ids y motivo), qué se ha verificado en navegador y qué NO.

---

### A1 ter. CADA FRAGMENTO SE ENTIENDE SOLO (regla del usuario, 11/12/2026; modelo = Tema 1)
- **Nunca una letra o un romano sin su frase introductoria.** Una letra a), b), c)… o un romano i), ii)… va siempre bajo la frase que la presenta (p. ej. «3. El fiscal podrá:», «2. Podrán impugnar…:»).
- **Si una letra tiene marca, entra la lista ENTERA** (a, b, c, d…): otro día puede caer otra letra.
- **Orden del artículo y agrupado bajo «Art. N»** (no mezclar los apartados del art. 7 con los del art. 8).
- **Ningún trozo empieza a mitad de párrafo:** un fragmento suelto («En caso de urgencia…») se une al párrafo del que sale, con su número.
- Herramientas del T1: `prompts/herramientas/clave-v5/t1-contexto.js` (frase introductoria y letras hermanas) y `t1-completar.js` (trozos sueltos, «Art. N», orden). Necesitan el volcado completo del tema (`tmp-tN/esq1.html` y `tmp-tN/prueba-sin-filtrar.html`), así que **conservarlos al terminar cada tema**. Después, repasar sección a sección que no queda ninguna letra huérfana.
- **Nada de recortes de pantalla ni cuadros redactados a mano en el esquema clave** (rechazado el 11/12): texto literal del temario con sus colores.

### A1 quater. TOPE DE PÁGINAS Y SECCIONES APARTE (regla del usuario, 11/12/2026; T1 hecho: ~14 págs)
- Temario de ~100 págs → esquema de 10 págs; ~150 → 15; de 150 hasta 300 → **20 como máximo**.
- **No cuentan como páginas:** «CUADROS · para repasar y comparar», «PLAZOS Y CIFRAS · lo que más se confunde» y las preguntas. Ahí va lo más importante (plazos, autoridades, comparativas): cuadros ya hechos del tema (~16 como mucho) y frases LITERALES con plazos/cifras (~28). Si hace falta, un par de páginas.
- Para ajustar el tope, quitar las filas **sin marca** EX/EXOF/✱/examen (con su frase introductoria si queda alguna letra marcada), nunca el contexto de una letra marcada.
- Presentación: lista compacta con el número o la letra en negrita; **cuadro solo cuando la etiqueta dice algo** (nada de cuadros con «·», «a)» o «1.» solos). Sin cabecera «Art. N» repetida cuando el título ya es ese artículo.
- Orden de los scripts del T1: `t1-contexto.js` → `t1-completar.js` → `t1-solo-marcas.js` → `t1-cuadros-plazos.js`.
