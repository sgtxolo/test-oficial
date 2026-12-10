# Esquema clave — prompt vigente (versión definitiva del 10/12/2026, con la R manuscrita)

**Un tema por conversación (TEMA = N), entero, y siempre las DOS partes: A) esquema clave y B) preguntas del tema.** Un tema no se da por cerrado hasta tener las dos. Responder siempre en español. Trabajar SOLO en `C:\Users\ruben\Desktop\HTML OFICIAL` (nunca en la copia de OneDrive). **Modelos de referencia: para el ESQUEMA, el Tema 4 (`repaso-t4-esquema-clave-nuevo.html`); para las PREGUNTAS (rojo y amarillo), el Tema 1.** Si algo no está claro, copiar lo que hace el Tema 4 / el Tema 1 en vez de inventar. Versión anterior de este prompt: `PROMPT_ESQUEMA_CLAVE_anterior_10-12.md`.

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

No entra nada más: tener una pregunta no basta si la frase no está subrayada, y los apartados «NR» (no resumen) no entran. Si un tema no tiene R (p. ej. un apartado nuevo como el 4.5), se hace igual a partir de los colores y negritas del temario escaneado. **Antes de generar, listar los apartados con R del tema y comprobar con el usuario que coinciden con su papel.** (La etiqueta «· Rn» del título es solo una marca visual; la numeración R1..Rn de las fichas impresas no se usa.) (Ojo: `literal-gen.js` por defecto NO conserva los artículos con R enteros; hay que lanzarlo con `CON_R=1` o ajustar el criterio, y comprobar que los títulos con R salen en la prueba.)

**Marcas manuscritas del usuario (aprendido en el T7, mirando las imágenes una a una):** la R manuscrita es escasa (en el T7 solo se ve en el art. 58.1; el resto de «R» son las chinchetas impresas, que NO cuentan). Hay también **«NR» manuscrito en azul = «no resumen»: ese apartado (o el artículo entero si va junto al título) NO entra** aunque tenga EX o preguntas (en el T7: arts. 52.2, 54, 56.2, 56.3, 56.5, 57 y LO 1/1982 art. 9.4). Los círculos azules con «EX/EXOF» son las marcas de examen. Para marcar un artículo con R en la prueba: añadir « · R» al final de su título en `repaso-tN-base.html` (`literal-gen.js` con `CON_R=1` lo deja entero) y quitar a mano las frases NR de la prueba.

**Las fichas «RECUERDA / preguntas R» del final del tema NO van como apartado aparte en el esquema clave** (quitar esos bloques, p. ej. «RECUERDA del temario — R1 a R13»). La R se deja **como marca al principio del artículo o apartado** (insignia «R2», etc., junto al título) o citada en él, y el artículo se estudia en su sitio.

### A2. FORMATO (aprobado con el Tema 4, 09-10/12/2026)
1. **Frases enteras y LITERALES del temario subrayado**, con su numeración (24.1., 25.2…). Nada resumido ni inventado.
2. **Cuadros**: cada fila lleva la frase literal completa del artículo (si no hay frase literal, la fila se deja como estaba).
3. **Colores, una palabra = un color en TODO el tema:** verde autoridades y personas · lila verbos (futuro y modales: propondrá, deberá, podrá, puede…) · naranja palabras clave de examen, solo 1 a 4 palabras seguidas (si pasa de 4, amarillo) · azul plazos y cifras de tiempo (solo eso) · amarillo lo importante sin más · **recuadro**: no, ni, sin perjuicio, incluida, además, salvo, mínimo, máximo, siempre que. Si una expresión está en verde una vez, va en verde siempre; no se extiende una marca que aparece una sola vez en el tema. **Sin letra roja.** (Para temas distintos del 4, `colores-t4.js` baja a amarillo el azul que no sea plazo y el lila que no sea verbo, y añade las autoridades propias del tema.)
4. **Esquemas del temario como captura real** en el desplegable «📷 Ver el esquema de tu temario» (buscarlos mirando miniaturas de todo el PDF; texto oculto `.solovoz` para el narrador). Los esquemas del libro de Serás, solo en versión propia (cajas concepto → dato), nunca sus imágenes; no olvidarlos donde el libro los trae.
5. **Debe seguir funcionando:** narración «▶ Escuchar» (en artículos con foto lee el artículo completo; resalta lo que lee) · botón «⚡ Rápidas» (`expres/qN.js`), no «P&R» · botones «🖍 Art. N» al subrayado y vuelta · marcas (palabra con un clic, frase seleccionando, cambio de color; **Marcas v7**: al cambiar el color de una o dos palabras se cambian todas las coincidencias y el deshacer quita el grupo) · test del esquema (`clave-tests/tN-esq.js`) · bajo el título, cuántas preguntas del banco salen en el esquema (total, banco oficial y Forma; lo hace el final de `t1-cajas.js`).

### A3. CADENA (carpeta `prompts/herramientas/clave-v5/`)
1. Volcar el esquema original del tema: `cargarEsquemas()[N-1].html` (ver `esq-virtual.js` y `mapa-preguntas.js`) a un fichero.
2. `node base-clave.js N` → `repaso-tN-base.html` (parte de la página de la app; si hay que rehacer, partir de la copia ANTERIOR guardada, nunca de una ya resumida).
3. `ESQ4=<volcado> TEMA=N COLORES=1 node literal-gen.js` → `repaso-tN-prueba-colores.html` (frases subrayadas del esquema original asignadas a las marcas/preguntas; filas de cuadro con frase literal; diccionario de colores del tema).
4. Revisar: etiquetas `<ul>/<li>` cuadradas, ningún apartado vacío, títulos con R presentes, cajas que no se salen por la derecha.
5. Temas o apartados sin texto en el esquema original: `t45-build.js` y `t45-limpia.js` leen el OCR (`t4-palabras.json`) con colores y negritas.
6. **No ejecutar `hacer.js`, `alinear.js`, `render.js` ni `colores-escaneado.py`** (intentos descartados).

### A4. ENTREGA DEL ESQUEMA
1. Generar en `repaso-tN-prueba-colores.html` (o `-prueba-esquemas.html`) sin tocar la app.
2. Comprobar narración, botones y colores **en navegador real** (el panel del chat solo muestra archivos locales como imagen fija) y que la web **ha publicado** la versión (pesa >1 GB y el despliegue puede fallar).
3. Con su visto bueno: guardar `repaso-tN-anterior-vXXXX.html`, sustituir (sin rótulo MUESTRA/PRUEBA), regenerar `clave-tests/tN-esq.js`, subir caché, commit y push.

---

## PARTE B — PREGUNTAS DEL TEMA (citas completas, como quedó el Tema 1)
Detalle técnico en `prompts/PROMPT_CITAS_COMPLETAS.md` (leerlo entero). En `test-oficial-conocimiento.html`, ids `N-…` (oficiales) y `N-ia-…` (IA). **Modelo a mirar antes de empezar: el Tema 1** (ya aprobado).
1. Orden de la explicación: `ex-resp` (no se toca) → lila `ref-norma` («Art. X.Y · norma completa») → rojo `ref-concepto` → solo en IA, explicación A/B/C/D.
2. **El rojo es el texto LITERAL del temario donde está la respuesta: el apartado (o artículo sin apartados) COMPLETO, entre « », sin recortarlo y sin límite de caracteres** (en el T1 la mediana es ~400 caracteres, pero llega a 2.500). Si el apartado tiene lista a), b), c)…, la lista entera. Literal del temario limpio (`prompts/temario-limpio/temaN/`), nunca parafraseado ni del PDF subrayado. **No se recorta a 650 ni se pone «(…)» para acortar** (eso se hizo por error en T6/T7/T8 y hay que deshacerlo).
3. **Amarillo = DENTRO del rojo, la parte que contesta a la pregunta**: dentro de ese texto literal largo se subraya con `<mark class="ex-key">…</mark>` solo la frase/palabras de la respuesta correcta (no en «incorrecta» ni «todas son correctas»). Se aplica con `node prompts/herramientas/citas-completas/rojo-corto.js N --solo-amarillo --apply` (**siempre con `--solo-amarillo`: sin ese flag recorta**).
4. IA: tras el rojo, una línea corta por opción (`<span class="ex-opc">`: «Correcta: …» / «Falla: …», en negativas la «Correcta» es la afirmación falsa), la correcta con ✓ y **nunca la opción más larga**. Lotes de ~40 en `lotes-tN/b-XXXX.json` con `{"id":[A,B,C,D]}`, aplicados con `apl-opc.js N lotes-tN/*.json`.
5. Ninguna pregunta se borra; lo que no tenga sitio en el temario se deja y se lista al final con el motivo.
6. Orden de trabajo: trocear (`parN.js`, copiar el más parecido: par3/par6/par7/parT6; si el lila de la pregunta ya trae «Art. N.ap · norma», se puede rehacer el rojo directamente por ese localizador, como hace `restoreT6.js`) → `normaN.js` (de qué norma habla cada pregunta) → `apN.js --literal --frag --apply` (oficiales y `--ia`; antes comprobar que `JSON.stringify(q)` reproduce cada pregunta) → dudosas a mano (`appN.js` con `{id:[norma,art,ap]}`) → **auditoría** (`audN.js`: el rojo contiene las palabras de la respuesta; revisar a ojo 15-20 al azar y las marcadas) → opciones IA por lotes → amarillo (`rojo-corto.js N --solo-amarillo --apply`) → `dump1.js N 5` = 0 pendientes.
7. Varias conversaciones escriben el mismo HTML de 44 MB y se pisan: `git pull` antes de escribir, reaplicar y comprobar tras el commit. **`git add` SOLO de lo propio** (el HTML de preguntas, el service worker y las herramientas `*N.js` de tu tema; nunca carpetas enteras como `citas-completas/` ni `clave-v5/`, que contienen trabajo de otros temas). Al final: `git pull --rebase`, bump de caché (`node prompts/herramientas/bump-cache.js`), commit y push.

---

## CIERRE DEL TEMA
Orden: (A) esquema en prueba → (B) preguntas → visto bueno → esquema a la app → caché, commit, push → actualizar memorias (`esquema-clave-…` y `citas-completas-por-tema`).
**Al terminar, decir:** qué hay hecho de cada parte, cuántas preguntas quedan sin sitio (ids y motivo), qué se ha verificado en navegador y qué NO.
