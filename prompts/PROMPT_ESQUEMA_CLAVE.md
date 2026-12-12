# Esquema clave — prompt vigente (versión del 11/12/2026, modelo = Tema 1 terminado y aprobado)

**Un tema por conversación (TEMA = N), entero, y siempre las DOS partes: A) esquema clave y B) preguntas del tema.** Un tema no se da por cerrado hasta tener las dos. Responder siempre en español. Trabajar SOLO en `C:\Users\ruben\Desktop\HTML OFICIAL` (nunca en la copia de OneDrive). **Modelo de referencia del ESQUEMA: el Tema 1 (`repaso-t1-esquema-clave-nuevo.html`, aprobado el 11/12/2026, ~14 páginas).** **Modelo de las PREGUNTAS (Parte B): el Tema 7** (`7-…` en `test-oficial-conocimiento.html`; el Tema 1 también vale). Hacer cada tema IGUAL que el 1; si algo no está claro, abrir el T1 y copiar lo que hizo, en vez de inventar. Versiones anteriores de este prompt: `PROMPT_ESQUEMA_CLAVE_anterior_10-12.md` y `PROMPT_ESQUEMA_CLAVE_anterior_11-12.md` (no seguir lo que contradiga a este).

---

## PARTE A — ESQUEMA CLAVE

### A0. CÓMO ES EL RESULTADO (copiar del Tema 1, literalmente)
1. **Un apartado `<h3>` por artículo o grupo de artículos** (con « · R» si lleva R manuscrita, botones 🎯 banco, ⚡ Rápidas y 🖍 Art. N al subrayado) y debajo **solo filas con marca tuya**: EXOF, EX, examen o ✱ (señales al margen), en **frases enteras y LITERALES del temario**, con su numeración (1., 2., a), b)…) y los colores del subrayado. Nada resumido ni inventado.
2. **Cada fragmento se entiende solo** (regla del usuario, 11/12/2026):
   - Una letra a), b), c)… o un romano i), ii)… **nunca va sin la frase que la introduce** («3. El fiscal podrá:», «2. Podrán impugnar…:»). La frase va delante, en negrita.
   - **Si una letra tiene marca, entra la lista ENTERA** (a, b, c, d…): otro día puede caer otra letra. Las hermanas sin marca van sin marca, pero van.
   - **Orden del artículo** y agrupado bajo «Art. N» (no mezclar los apartados del art. 7 con los del art. 8). Cabecera «Art. N» **solo** en los apartados que reúnen varios artículos; si el título ya es «Artículo 35 — …», no se repite.
   - **Ningún trozo empieza a mitad de párrafo:** un fragmento suelto («En caso de urgencia…», «Dicho acuerdo habilitará…») se une al párrafo del que sale, con su número.
3. **Presentación compacta:** lo que solo lleva número o letra va en **lista** (`<ul class="cl">`, número o letra en negrita pegado al texto: **a)** El Gobierno…). **Cuadro (`table.esq`, etiqueta a la izquierda) SOLO cuando la etiqueta dice algo importante** («Representación y defensa», «Embarazo forzado», «Art. 101 · Especialidad»). **Prohibido** un cuadro con «·», «a)», «1.» o un punto como etiqueta (el usuario lo rechazó dos veces: «queda muy feo»).
4. Al final, **dos secciones que NO cuentan como páginas**: «CUADROS · para repasar y comparar» y «PLAZOS Y CIFRAS · lo que más se confunde» (ver A5), y después el bloque de preguntas y respuestas oficiales (tampoco cuenta).
5. **Prohibido en el esquema clave** (probado y rechazado el 11/12): recortes de pantalla/capturas del temario escaneado, cuadros o resúmenes redactados por Claude, «frase por frase reconstruida» con OCR. Solo texto literal del temario con sus colores. («Solo quiero recortes, no te inventes cosas» se dijo de una prueba de capturas, que se descartó; el formato vigente es el texto literal del T1.)

### A1. QUÉ ENTRA (criterio de contenido)
El esquema se construye sobre las **marcas manuscritas del usuario** en su temario (imágenes `expres-subrayado/img/tN/`; **mirarlas una a una**, los datos `datos-tN.js` no son fiables para esto):
- **R manuscrita junto a un apartado numerado → solo ESE apartado.** (art. 8 bis del Estatuto: R en los apartados 1 y 2.)
- **R manuscrita (a menudo con círculo) junto al TÍTULO → el ARTÍCULO ENTERO** (art. 4 y 5 de la ley de cooperación).
- **NO cuentan las R impresas** (chincheta gris «R2», «R23»…, que remiten a las preguntas «Recuerda» del final del tema).
- **«NR» manuscrito en azul = «no resumen»: ese apartado NO entra** aunque tenga EX o preguntas.
- Los círculos azules con «EX/EXOF», el sello EXAMEN y el ✱ son las marcas de examen.
- **Las fichas «RECUERDA / preguntas R» del final del tema NO van como apartado.** La R queda como marca « · R» en el título del apartado.
**Reparto final (así quedó el T1):** de todo lo anterior, **lo que se queda es lo que lleva EXOF, EX, examen o ✱** más el contexto que exige A0.2. Un apartado con R entera pero **sin ninguna de esas marcas** se quita cuando hace falta para el tope de páginas (en el T1 salieron 12 apartados así), y las filas que solo están por tener preguntas del banco oficial **no mandan** (el banco no basta). Las preguntas del banco enlazadas a un apartado sí se muestran con sus botones.
**Antes de generar, listar los apartados con R y NR vistos en las imágenes; esa lista va en el informe final.**

### A1 bis. EL RESUMEN DEL COMPAÑERO VA INTEGRADO, LITERAL Y CON NUESTROS COLORES (regla del usuario, 12/12/2026)
Hay un resumen **aprobado y muy bueno** de cada tema hecho por un compañero (Teniente de la Fuente): `C:\Users\ruben\Desktop\OFICIAL 2026-27\resumenes oficial TENIENTE DE LA FUENTE\TEMA N …docx`. **Solo existen los temas 1 a 15 (en la carpeta falta además el 11); del 16 en adelante NO hay resumen y se hace sin este paso.** Son .docx (zip): el texto está en `word/document.xml`.
- **Cada línea de su resumen se pone LITERAL (sus palabras, sus mayúsculas), en el apartado y artículo que le corresponde de NUESTRO esquema — nunca en un bloque aparte** («si no, me lío y no sé qué estoy estudiando»). Se marcan con la etiqueta pequeña «📋 compañero». **No se reescribe ni se sustituye por texto del temario**: es su redacción.
- **Con nuestros colores:** el texto de su línea se colorea con el léxico de colores de NUESTRO esquema (una palabra o frase = un color, tomado de lo ya subrayado en el tema) y los recuadros de negaciones. Nunca sin colorear.
- Se deja el esquema del usuario tal cual (sus marcas) y se añaden las líneas del compañero; si el artículo no tiene apartado en el esquema, se crea uno en su norma y en su orden (artículos y luego protocolos), con título «Artículo N — …».
- **Arriba de todo, un selector «Ver: Todo (mío + compañero) · Solo el mío · Solo el del compañero»** (se recuerda en el navegador; al imprimir sale lo que se esté viendo).
- Cómo se sabe dónde va cada línea: el resumen se lee en orden y sus títulos de norma/protocolo dan el contexto; dentro de la norma se busca la fila del esquema o el párrafo del temario (`prompts/temario-limpio/temaN/temario.txt`) con más palabras clave (números en cifra = palabra: «10 días» = «diez días»); si no se sabe, va donde la línea anterior. Las fechas de trámite («HECHO EN…», «ENTRADA EN VIGOR…», ratificaciones, depositario) no se ponen.
- **Páginas:** el tope de A2 se mide en la vista **«Solo el mío»**; lo del compañero no cuenta (T1: ~13 págs solo mío, ~22 con todo).
- Revisar a ojo que cada línea cae en su artículo (sobre todo listas cortas y protocolos) y listar las dudosas.

### A2. EXTENSIÓN (tope de páginas; regla del usuario, 11/12/2026)
Páginas del PDF del temario subrayado del tema → páginas del esquema (A4, **sin** contar «CUADROS», «PLAZOS Y CIFRAS» ni las preguntas):
- Temario de ~100 páginas → **10 páginas**.
- Temario de ~150 páginas → **15 páginas**.
- Temario de **más de 150 y hasta 300** → **20 páginas como máximo**.
Contar las páginas del temario antes de empezar. **Quien mide las páginas del esquema es el usuario** (imprime desde la app, `#imprimir`): decirle cuántas se esperan y pedirle la cifra; no darlas por buenas sin ella. Estimación útil: en el T1, 56.974 caracteres de texto de filas ≈ 18 páginas (≈3.200 caracteres por página con listas compactas); quitando las filas sin marca (76 % del texto) quedaron ~14.
**Cómo recortar si se pasa (en este orden; ya aplicado en el T1):** (1) quitar filas **sin marca** (R entera sin EX/EXOF/✱/examen, filas solo con banco); (2) quitar grupos «Art. N» que se quedan sin ninguna marca y los apartados vacíos; **nunca se quita el contexto de una letra marcada ni una fila con EXOF/EX/examen/✱**. Si aun así se pasa, quitar los apartados de menos puntos (EXOF/EX = 3, ✱ = 2, cada pregunta del banco = 0,5) y avisar de cuáles.

### A3. FORMATO DE COLOR Y FUNCIONES
1. **Colores, una palabra = un color en TODO el tema:** verde autoridades y personas · lila verbos (futuro y modales: propondrá, deberá, podrá…) · naranja palabras clave de examen, 1 a 4 palabras seguidas (si pasa de 4, amarillo) · azul plazos y cifras de tiempo (solo eso) · amarillo lo importante sin más · **recuadro**: no, ni, sin perjuicio, incluida, además, salvo, mínimo, máximo, siempre que. **Sin letra roja.** (`colores-t4.js` baja a amarillo el azul que no sea plazo y el lila que no sea verbo, y añade las autoridades propias del tema.)
2. **Debe seguir funcionando:** narración «▶ Escuchar» · botón «⚡ Rápidas» (`expres/qN.js`), no «P&R» · botones «🖍 Art. N» al subrayado y vuelta · marcas (palabra con un clic, frase seleccionando, cambio de color; Marcas v7) · test del esquema (`clave-tests/tN-esq.js`) · bajo el título, cuántas preguntas del banco salen en el esquema.
3. **Preguntas rápidas escritas a mano** (las acortadas por herramienta salen mal): pregunta corta → respuesta corta; en «señale la incorrecta» la respuesta es el enunciado FALSO con su aclaración, bandera 1. Van en `rapidas-tN/r*.json` y se aplican a `expres/qN.js` y a la página (`rapidas-t7/aplicar.js` adaptado).

### A4. CADENA DE HERRAMIENTAS (carpeta `prompts/herramientas/clave-v5/`; el T1 es el ejemplo)
**Antes de nada:** ver cómo está hecho el T1 (`t1-R.js` con el inventario de R, `t1-base.js`, `t1-final.js`, `t1-cajas.js`, `notas-t1-R.md`) y copiar lo que haga falta a `tN-…`. Pasos:
1. Leer las imágenes del temario subrayado una a una y apuntar R, NR, círculos EX/EXOF y ✱ (`notas-tN-R.md`, como `notas-t1-R.md`).
2. Volcar el esquema original del tema a `tmp-tN/esq1.html` (`cargarEsquemas()[N-1].html`, ver `esq-virtual.js` y `mapa-preguntas.js`). **Conservar `tmp-tN/esq1.html` y `tmp-tN/prueba-sin-filtrar.html`** (la prueba completa SIN filtrar de `literal-gen.js`): los scripts de contexto los necesitan.
3. `node base-clave.js N` → `repaso-tN-base.html` (« · R» al título de los artículos con R). `CON_R=1 ESQ4=<volcado> TEMA=N COLORES=1 node literal-gen.js` → `repaso-tN-prueba-colores.html`. Filtrar con el `tN-R.js` (inventario de R de ese tema), quitar a mano el bloque «RECUERDA» y los NR, y pasar `tN-final.js` (botones 🖍 Art., ⚡ Rápidas, recuento del banco). **Sin desplegables «📷» ni capturas.**
4. **Contexto y orden (nuevo, T1, 11/12):** copiar `t1-contexto.js` → `tN-contexto.js` y `t1-completar.js` → `tN-completar.js`, y adaptar lo propio del tema (ver abajo). Hacen: frase introductoria y letras hermanas; trozos sueltos unidos a su párrafo; agrupado y ordenado bajo «Art. N»; listas compactas. Lanzar: `node prompts/herramientas/clave-v5/tN-contexto.js && node prompts/herramientas/clave-v5/tN-completar.js` (parten del esquema ya filtrado y escriben `repaso-tN-esquema-clave-nuevo.html`). **Guardar siempre antes una copia del esquema de partida** (los scripts se pueden relanzar desde ella, pero no son idempotentes sobre su propia salida del todo).
   - Adaptar: en `contexto`, la validación de artículo por título (`artsT`), las expresiones de marcador; en `completar`, la lista `ORDENAR` (apartados cuyas filas con etiqueta venían antes que su lista: se reordenan por párrafo y letra) y `ART_FIX` (frases cuyo artículo se pierde).
   - **Después, repasar sección a sección** (volcar a texto y leer las ~70 secciones): ninguna letra huérfana, etiquetas «Art. N» correctas, sin mezcla de artículos, sin filas que empiecen en minúscula sin etiqueta, etiquetas HTML equilibradas. **En el T1 aparecieron fallos reales (artículos de otro apartado colados, etiquetas «Art. N» heredadas mal): no fiarse de la primera pasada.**
4 bis. **Resumen del compañero (solo temas 1-15, ver A1 bis):** copiar `t1-resumen.js` → `tN-resumen.js` y lanzar `node prompts/herramientas/clave-v5/tN-resumen.js "<ruta al .docx del tema>" N` DESPUÉS de completar y ANTES de solo-marcas. Adaptar la tabla `CTX` (qué título del resumen corresponde a qué norma/protocolo: «L.O»→1.1, «CARTA»→1.2…) y el parser de `temario.txt` (cabeceras `N.k.`, `ARTÍCULO n`, `PROTOCOLO …`). Inserta las líneas literales con color y etiqueta, crea los apartados que falten y añade el selector Todo/Mío/Compañero. `solo-marcas` ya conserva esas filas y quita lo de «mío» sin marca. Guardar la base `tmp-tN/clave-tN-base.html` para relanzar toda la cadena.
5. **Tope de páginas:** `node prompts/herramientas/clave-v5/t1-solo-marcas.js` (copiar a `tN-solo-marcas.js`): deja solo filas con EX/EXOF/✱ más su contexto, quita grupos y apartados sin marca. Probar primero sin `--aplicar`, ver cuánto texto queda y aplicar solo si hace falta (A2). El script `t1-recortar.js` (por puntos) queda como alternativa.
6. **Cuadros y plazos:** `node prompts/herramientas/clave-v5/t1-cuadros-plazos.js [topeCuadros=16] [topePlazos=28]` (copiar a `tN-cuadros-plazos.js`; cambiar `MAPA` de letras→norma, `NOMBRE` de normas y la fuente `expres-subrayado/cuadros-tN.js`). Lo último en ejecutarse. Ver A5.
7. Caché del service worker (+1), `git add` solo de lo propio, commit y push.
8. **No ejecutar `hacer.js`, `alinear.js`, `render.js` ni `colores-escaneado.py`** (descartados).

### A5. «CUADROS» Y «PLAZOS Y CIFRAS» (no cuentan como páginas; el usuario los quiere)
Lo más importante para repasar rápido: **plazos, cifras, mayorías, autoridades y comparativas**. Un par de páginas de esto no importa.
- **CUADROS · para repasar y comparar:** los cuadros ya hechos del tema (`expres-subrayado/cuadros-tN.js`, formato `vis`) de los artículos que están en el esquema, con el CSS de `vis-clave.css` (extraído de `esquemas.html`). Máximo ~16, los de los apartados con más marcas. **No inventar cuadros nuevos**; si el tema no tiene `cuadros-tN.js`, hacer los cuadros comparativos en tablas literales como el T7 (`repaso-t7-esquema-clave-nuevo.html`, sección «CUADROS»), con texto del temario.
- **PLAZOS Y CIFRAS · lo que más se confunde:** tabla «Dónde | Frase completa (plazos, cifras y mayorías en azul)» con frases **LITERALES** del tema (filas con color azul y palabra de plazo/cifra/mayoría), de TODO el tema (incluidos los apartados que se quitaron del esquema por el tope). «Dónde» = norma + artículo (p. ej. «Estatuto de Roma · Artículo 15 ter — …»). Máximo ~28, primero las que ya están en el esquema.

### A6. ENTREGA DEL ESQUEMA
1. Generar sin tocar la app y guardar `repaso-tN-anterior-vXXXX.html` (versión anterior) antes de sustituir. Sustituir sin rótulo MUESTRA/PRUEBA, regenerar `clave-tests/tN-esq.js` (ids `data-q` únicos), subir caché, commit y push; decirle al usuario que la anterior queda en git por si hay que volver.
2. **El usuario lo ve en la app y dice las páginas.** La web publicada (`https://sgtxolo.github.io/test-oficial/…`) pesa >1 GB y **tarda en desplegarse**: no darlo por visto hasta que sirva la caché nueva (se comprueba con `curl` del `service-worker.js`); decir que se recargue con Ctrl+F5. No arrancar servidores con Bash (se rechazó); para ver en navegador usar `preview_start` con la configuración de `.claude/launch.json`.
3. **Lo que no se ha visto no se da por hecho:** decir qué se comprobó (etiquetas, lectura sección a sección, cuenta de caracteres) y qué no (aspecto en pantalla, páginas reales).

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

## ESTADO Y NORMAS DE TRABAJO (actualizado 11/12/2026)
- **Modelo del esquema: Tema 1** (hecho con este prompt, 11/12/2026: ~14 págs, 60 apartados, 16 cuadros, 28 frases de plazos). **Modelo de las preguntas: Tema 7.** No tocar T1 ni T7 salvo petición.
- El resto de temas tienen esquema y/o preguntas hechos con versiones anteriores: rehacer el esquema con este prompt (partir siempre de la copia ANTERIOR guardada y no pisar lo que ya esté bien) y las preguntas cuyo rojo esté recortado o con «(…)».
- Un tema por conversación. **No pedir confirmación entre pasos**: hacer el tema entero y dejar las dudas (qué es R/NR, respuestas del banco dudosas, apartados sueltos) anotadas en el informe final. Excepción: el usuario decide los recortes de contenido si hay duda de qué quitar para el tope.
- Fallos vistos (T1) que hay que vigilar siempre: letras sin frase introductoria; trozos que empiezan a mitad de párrafo; apartados de otro artículo colados; etiquetas «Art. N» heredadas mal; cuadros con «·»/letra como etiqueta; cabecera «Art. N» repetida; filas repetidas; frases cortadas con «(…)» a medias.

---

## CIERRE DEL TEMA
Orden: (A) esquema → lectura sección a sección → subir → el usuario mide páginas → ajustar con A2 si se pasa → (B) preguntas → caché, commit, push → actualizar memorias (`esquema-clave-…` y `citas-completas-por-tema`).
**Al terminar, decir:** qué hay hecho de cada parte, cuántas páginas (temario / esquema esperado / medidas por el usuario), qué apartados se quitaron por el tope, cuántas preguntas quedan sin sitio (ids y motivo), qué se ha verificado y qué NO.
