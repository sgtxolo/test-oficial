# Esquema clave — PROMPT DEFINITIVO (12/12/2026). Modelos aprobados: Tema 1 (referencia) y Tema 2

## ⚙️ MODO AUTÓNOMO — LEER PRIMERO (decisión del usuario, 12/12/2026)
**El usuario lanza el prompt y se va. No debe tener que estar pendiente ni contestar nada hasta que el tema esté terminado.**
1. **No hacer NINGUNA pregunta ni pedir confirmación** (ni con la herramienta de preguntas, ni en el texto, ni «¿sigo?», ni «¿te parece bien?») entre pasos ni al final de una parte. Todo lo que el prompt dice «preguntar al usuario» o «esperar su visto bueno» se **decide uno mismo con el criterio más razonable y se anota en el informe final**: qué se recortó por el tope de páginas (según A2: quitar primero filas sin marca), dudas de citas, apartados dudosos, cifras sin verificar.
2. **Hacer sin esperar permiso:** todas las ediciones, el commit, el push, subir la caché, dar de alta el repaso de 30 min en la app (`EXSUBR30` + service worker). Para cosas irreversibles de verdad (borrar preguntas, borrar carpetas, reescribir historial) **no hacerlas**: dejarlas anotadas para el informe.
3. **Las páginas las mide el usuario, pero NO se espera su cifra:** estimar por texto, dejar el tema hecho dentro del tope y decir en el informe cuántas se esperan; si él corrige, se ajusta en otra conversación.
4. **Varios temas en la misma petición** («haz el 3, el 4 y el 5»): hacerlos **TODOS, uno detrás de otro, en el orden dado, cada uno entero (A + A2 + B) y con su propio commit y push**, sin pedir confirmación entre uno y otro. Los subagentes, de uno en uno (nunca varios a la vez). Si un tema se atasca, anotar el motivo, dejarlo en el estado más completo posible y **pasar al siguiente**; no parar el lote.
5. **Si hay error o bloqueo:** probar otra vía (otra herramienta, otro tema del mismo método) antes de rendirse; solo parar si es imposible avanzar, y entonces dejarlo todo guardado y explicarlo en el informe.
6. **Solo se habla al usuario al terminar todo** con un **informe final único** (en español): por cada tema, qué hay hecho de A, A2 y B, páginas esperadas, qué se recortó, qué se verificó y qué NO, dudas y preguntas sin sitio. Nada de avisos intermedios salvo un fallo que impida continuar.


**Un tema por conversación (TEMA = N), entero, y siempre las DOS partes: A) esquema clave y B) preguntas del tema.** Un tema no se da por cerrado hasta tener las dos. Responder siempre en español. Trabajar SOLO en `C:\Users\ruben\Desktop\HTML OFICIAL` (nunca en la copia de OneDrive). **Modelo del ESQUEMA: Tema 1 (`repaso-t1-esquema-clave-nuevo.html`, aprobado el 12/12/2026) y, como segundo ejemplo, el Tema 2. Modelo de las PREGUNTAS (Parte B): el Tema 7.** Hacer cada tema IGUAL que el 1; si algo no está claro, abrir el T1 y copiar lo que hizo, en vez de inventar. Versiones anteriores de este prompt (no seguir lo que contradiga a este): `PROMPT_ESQUEMA_CLAVE_anterior_10-12.md`, `_11-12.md`, `_12-12.md`.

---

## PARTE A — ESQUEMA CLAVE

### A0. CÓMO ES EL RESULTADO (copiar del Tema 1, literalmente)
1. **Un apartado `<h3>` por artículo o grupo de artículos** (con « · R» si lleva R manuscrita; botones 🎯 banco, ⚡ Rápidas y 🖍 Art. N al subrayado) y debajo **solo filas con marca tuya**: EXOF, EX, examen o ✱ (señales al margen), en **frases enteras y LITERALES del temario**, con su numeración y los colores del subrayado. Nada resumido ni inventado.
2. **Cada fragmento se entiende solo:** una letra a), b)… o romano i), ii)… **nunca sin la frase que la introduce** («3. El fiscal podrá:»); **si una letra tiene marca entra la lista ENTERA**; orden del artículo y agrupado bajo «Art. N» (cabecera solo en apartados que reúnen varios artículos); **ningún trozo empieza a mitad de párrafo** (un fragmento suelto se une a su párrafo, con su número).
3. **Presentación compacta:** lo que solo lleva número o letra va en **lista** (`<ul class="cl">`, número/letra en negrita pegado al texto). **Cuadro (`table.esq`, etiqueta a la izquierda) SOLO cuando la etiqueta dice algo importante** («Representación y defensa», «Art. 101 · Especialidad»). **Prohibido** un cuadro con «·», «a)» o «1.» como etiqueta.
4. **El resumen del compañero va INTEGRADO** en su apartado, literal y con nuestros colores (A1 bis), con un selector **«Todo · Solo el mío · Solo el del compañero»** que en la app va **a la derecha de la barra de menú del Esquema clave** (la de «Esquema clave ≈10 págs · Repasar la lista · Quitados · Exprés · Artículos enteros · Solo esquemas»; lo pinta `expres-subrayado.html` y habla con el repaso por `postMessage`); si el repaso se abre aparte, sale flotante abajo a la izquierda. **Las barras y botones DENTRO del marco del repaso no se ven bien (no tiene scroll propio): lo que haya que ver siempre va en la barra de la app.**
5. Al final, **«CUADROS · para repasar y comparar»** y **«PLAZOS Y AUTORIDADES · para leer en 3 minutos»** (A5), que **no cuentan como páginas**, y después las preguntas y respuestas oficiales (tampoco cuentan).
6. **Prohibido en el esquema clave** (probado y rechazado): recortes de pantalla/capturas del temario, cuadros o resúmenes redactados por Claude, texto reconstruido con OCR «frase por frase», copiar-pegar frases largas en plazos o cuadros.

### A1. QUÉ ENTRA (marcas del usuario)
Sobre las **marcas manuscritas del usuario** en su temario (imágenes `expres-subrayado/img/tN/`; **mirarlas una a una**, los `datos-tN.js` no son fiables para esto):
- **R manuscrita junto a un apartado numerado → solo ESE apartado; junto al TÍTULO → el ARTÍCULO ENTERO.** **NO cuentan las R impresas** (chincheta gris «R2», «R23»…). **«NR» azul = «no resumen»: no entra** aunque tenga EX o preguntas. **Las fichas «RECUERDA» del final no van como apartado.**
- Los círculos azules «EX/EXOF», el sello EXAMEN y el ✱ son las marcas de examen.
**Reparto final (T1):** lo que se queda del usuario es lo que lleva **EXOF, EX, examen o ✱**, más el contexto de A0.2. Un apartado con R entera **sin ninguna de esas marcas** se quita (en el T1 salieron 12), y las filas que solo están por tener preguntas del banco **no mandan**. Las preguntas del banco enlazadas a un apartado sí se muestran con sus botones. **Antes de generar, listar los apartados con R y NR vistos; la lista va en el informe final.**

### A1 bis. RESUMEN DEL COMPAÑERO (Teniente de la Fuente): INTEGRADO, LITERAL, CON NUESTROS COLORES
Existe un resumen **aprobado y muy bueno** por tema: `C:\Users\ruben\Desktop\OFICIAL 2026-27\resumenes oficial TENIENTE DE LA FUENTE\TEMA N …docx`. **Solo hay temas 1 a 15 (falta el 11); del 16 en adelante NO hay resumen: se hace sin este paso, sin buscarlo ni pedirlo.** Son .docx (zip): texto en `word/document.xml`.
- **Cada línea suya va LITERAL (sus palabras, sus mayúsculas) en el apartado y artículo que le corresponde de NUESTRO esquema — nunca en un bloque aparte** («si no, me lío»). Etiqueta pequeña «📋 compañero». **No se reescribe ni se sustituye por texto del temario.**
- **Por bloques:** una cabecera + sus elementos cortos = UNA fila con los elementos como fichas (p. ej. «CRÍMENES DE LA CORTE:» + GENOCIDIO, LESA HUMANIDAD…). Elementos idénticos seguidos o repetidos = «elemento ×n»; títulos sueltos seguidos (cabeceras de columnas de su tabla aplanada) = un bloque. **Nunca líneas sueltas sin contexto** («Inmunidad arresto» ×6 se rechazó).
- **TODAS sus mayúsculas van coloreadas** (el usuario: «las mayúsculas son lo importante»): primero el léxico de colores de NUESTRO esquema (una palabra o frase = un color), después plazo/cifra azul, autoridad verde, el resto amarillo, y recuadro para no/ni/sin perjuicio/salvo… Módulo `colorea-compa.js`.
- **Lo que nuestro esquema ya dice NO se repite en «Todo»:** las líneas suyas que cubre una fila nuestra del mismo artículo se marcan `dup` y solo se ven en «Solo el del compañero» (el usuario vio «hablan de lo mismo, son iguales»). «Todo» = lo mío + solo lo nuevo suyo.
- Si el artículo no tiene apartado en el esquema, se crea en su norma y en su orden (artículos, luego protocolos) con título «Artículo N — …».
- Cómo se ubica cada bloque: el resumen se lee en orden y sus títulos de norma/protocolo dan el contexto (tabla `CTX`); dentro de la norma, la fila del esquema o el párrafo de `prompts/temario-limpio/temaN/temario.txt` con más palabras clave (cifra = palabra: «10 días» = «diez días»; el orden de artículos pesa); si no se sabe, donde el bloque anterior. Fechas de trámite («HECHO EN…», «ENTRADA EN VIGOR…», ratificaciones, depositario) **no se ponen**. Las dudosas se colocan a mano (tabla `OVR`) y se listan en el informe.
- **Revisar a ojo cada artículo:** que cada bloque cae en su sitio, sobre todo listas cortas, protocolos y tablas aplanadas.

### A2. EXTENSIÓN (tope de páginas)
Páginas del PDF del temario → páginas del esquema, **medidas en la vista «Solo el mío»** (A4, sin contar cuadros, plazos ni preguntas): ~100 págs → **10**; ~150 → **15**; de 150 hasta 300 → **20 como máximo**. **Quien mide es el usuario** (imprime desde la app): en el informe final decirle cuántas se esperan (no esperar su cifra ni parar por ello; ver MODO AUTÓNOMO). Referencia T1 (por texto): «Solo el mío» ≈13 págs; con «Todo» el usuario midió ~21; «Solo el del compañero» ≈9. **Cómo recortar si se pasa:** (1) quitar filas **sin marca** (R entera sin EX/EXOF/✱/examen, filas solo por banco); (2) grupos «Art. N» y apartados sin marca; **nunca** el contexto de una letra marcada ni una fila con EXOF/EX/examen/✱; (3) si aun así se pasa, quitar apartados de menos puntos (EXOF/EX = 3, ✱ = 2, banco = 0,5) y avisar de cuáles.

### A3. COLOR Y FUNCIONES
1. **Una palabra = un color en TODO el tema:** verde autoridades y personas · lila verbos (futuro y modales) · naranja palabras clave de examen (1 a 4 seguidas) · azul plazos y cifras de tiempo (solo eso) · amarillo lo importante sin más · **recuadro** no, ni, sin perjuicio, incluida, además, salvo, mínimo, máximo, siempre que. **Sin letra roja.** (`colores-t4.js` ajusta azul=solo plazos, lila=solo verbos y verdes propios del tema.)
2. **Debe seguir funcionando:** narración «▶ Escuchar» · «⚡ Rápidas» (`expres/qN.js`) · «🖍 Art. N» al subrayado y vuelta · marcas (Marcas v7) · test del esquema (`clave-tests/tN-esq.js`) · bajo el título, cuántas preguntas del banco salen.
3. **Rápidas a mano** (las acortadas por herramienta salen mal): pregunta corta → respuesta corta; en «señale la incorrecta» la respuesta es el enunciado FALSO con su aclaración, bandera 1. En `rapidas-tN/r*.json`, aplicadas con `rapidas-t7/aplicar.js` adaptado.

### A4. CADENA DE HERRAMIENTAS (`prompts/herramientas/clave-v5/`; ejemplos `t1-*.js` y `t2-*.js`)
1. Leer las imágenes del temario subrayado una a una y apuntar R, NR, EX/EXOF y ✱ (`notas-tN-R.md`).
2. Volcar el esquema original a `tmp-tN/esq1.html` (`cargarEsquemas()[N-1].html`, ver `esq-virtual.js`, `mapa-preguntas.js`). **Conservar `tmp-tN/esq1.html`, `tmp-tN/prueba-sin-filtrar.html` y `tmp-tN/clave-tN-base.html`** (esquema antes de `contexto`): permiten relanzar toda la cadena.
3. `node base-clave.js N` → `repaso-tN-base.html`. `CON_R=1 ESQ4=<volcado> TEMA=N COLORES=1 node literal-gen.js` → `repaso-tN-prueba-colores.html`; filtrar con `tN-R.js`, quitar a mano «RECUERDA» y NR; `tN-final.js` (botones 🖍/⚡, recuento del banco). **Sin «📷» ni capturas.**
4. **Cadena final** (copiar los `t1-*.js` a `tN-*.js` y adaptar lo propio del tema), siempre desde la base, en este orden:
   `contexto → completar → resumen → solo-marcas --aplicar → resumen-dup → cuadros-plazos → vista-resumen`
   - `tN-contexto.js` / `tN-completar.js`: frase introductoria, letras hermanas, trozos sueltos unidos, «Art. N», orden, listas compactas (adaptar `artsT`, `ORDENAR`, `ART_FIX`).
   - `tN-resumen.js "<docx>" N` (solo temas 1-15): tabla `CTX` (título del resumen → norma/protocolo), parser de `temario.txt`, tabla `OVR`; deja `tmp-tN/resumen-bloques.json`.
   - `tN-solo-marcas.js --aplicar`: deja solo EX/EXOF/✱ + contexto + filas del compañero (probar antes sin `--aplicar`).
   - `tN-resumen-dup.js N`: marca `dup` lo repetido del compañero.
   - `tN-cuadros-plazos.js N` (A5; adaptar mapa `NOMBRE` de normas), `vista-resumen.js N` (el repaso escucha y avisa a la barra de la app; el mismo script para todos).
   **Después, leer sección a sección** (volcar a texto): ninguna letra huérfana, etiquetas «Art. N» correctas, sin mezcla de artículos, cada bloque del compañero en su sitio, etiquetas HTML equilibradas. En el T1 la primera pasada tuvo fallos reales: no fiarse.
5. Caché del service worker +1, `git add` SOLO de lo propio (otras conversaciones tocan el mismo repo), commit y push. **No ejecutar `hacer.js`, `alinear.js`, `render.js` ni `colorea…escaneado.py`** (descartados).

### A5. «CUADROS» Y «PLAZOS Y AUTORIDADES» (no cuentan como páginas; ESQUEMÁTICOS, para leer en 3-5 minutos)
El usuario rechazó cuadros ilegibles y una tabla que copiaba frases enteras («es un copia-pega»). Se hacen **con las propias listas del compañero** (`tmp-tN/resumen-bloques.json`; sin resumen, con listas literales cortas del esquema):
- **CUADROS · para repasar y comparar:** una tarjeta por lista (título = su cabecera, **letra blanca con el color como subrayado debajo** porque la barra es oscura; elementos como fichas; abajo «norma · art. N»), con nuestros colores. Listas de 3 a 30 elementos; un título suelto lleva delante la cabecera anterior.
- **PLAZOS Y AUTORIDADES:** tabla **Asunto | Plazo · cifra · mayoría | Quién**, una fila por asunto, fragmentos LITERALES extraídos de su línea (N días/meses/años/horas, DOS TERCIOS, MAYORÍA…, UNANIMIDAD; autoridades en mayúscula). Nada de frases enteras.
- Todo con nuestros colores (`colorea-compa.js`). Defectos conocidos a vigilar: autoridades repetidas o cortadas, títulos de cuadro truncados.

### A6. ENTREGA
1. Guardar `repaso-tN-anterior-vXXXX.html` antes de sustituir; sin rótulo MUESTRA/PRUEBA; regenerar `clave-tests/tN-esq.js` (ids `data-q` únicos); caché +1; commit y push; decir al usuario que la anterior queda en git.
2. **El usuario lo ve en la app y dice las páginas.** La web publicada (`https://sgtxolo.github.io/test-oficial/…`) pesa >1 GB y **tarda en desplegarse**: comprobar con `curl` el `service-worker.js` y pedir Ctrl+F5. No arrancar servidores con Bash (se rechazó); para ver en navegador, `preview_start` con `.claude/launch.json`.
3. **Lo que no se ha visto no se da por hecho:** decir qué se comprobó (etiquetas, lectura sección a sección, cuenta de caracteres) y qué no (aspecto en pantalla, páginas reales).

---

## PARTE A2 — ESQUEMA FINAL «REPASO 30 MIN» (nuevo, 12/12/2026)
**Qué es:** la última capa del tema, para el **último mes antes del examen**: **2 páginas A4 EXACTAS por tema** (27 temas ≈ 50 págs; unas 25 págs al día, ~30 min por sesión) en las que solo hay **plazos, autoridades, competencias, mayorías y cifras, prohibiciones y, si la norma lo tiene, infracciones / sanciones / prescripción**. Se lee en 3-5 min por página y se alterna con test. **Se hace DESPUÉS de cerrar el esquema clave del tema (Parte A) y sale de él**: las líneas del compañero, las filas con EXOF/EX/✱ y las R. No se inventa nada: cada dato se comprueba contra `prompts/temario-limpio/temaN/`. **Modelos aprobados: `repaso30-t1.html` (Tema 1) y `repaso30-t2.html` (Tema 2).** Copiar el CSS y la estructura del T1; si algo no está claro, abrirlo y hacer lo mismo.

**Contenido (por este orden de prioridad):**
1. **Infracciones · sanciones · prescripción** (si la norma las tiene; el T1 no): cuadro con leves / graves / muy graves → multa mínima y máxima, otras sanciones, **plazo de prescripción de las infracciones y de las sanciones (por separado y sin confundirlos)**, órgano que incoa, instruye y sanciona, plazo máximo para resolver, graduación. Es lo que «va a salir sí o sí».
2. **Plazos** (días, meses, años, horas) en tabla **Art. | Qué | Plazo / órgano**.
3. **Autoridades, órganos y competencias** (quién decide, quién propone, quién recibe la comunicación, quién preside).
4. **Mayorías y cifras** (2/3, mayoría absoluta, unanimidad, número de miembros, años de mandato, edades, umbrales en euros, porcentajes).
5. **Definiciones y listas cerradas** muy cortas (los actos del genocidio, los 4 crímenes…), y **los «NO»** (prohibido, excepto, no cabe recurso, no reelegibles…).
6. **Trampas**: dos normas del mismo tema con cifras parecidas (p. ej. 6.000/80.500 € de la Ley 19/2003 frente a 10.000/100.000 € de la Ley 10/2010): ponerlas juntas y marcadas.

**Formato (idéntico en todos los temas):**
- Cabecera «Tn · PÁG. 1/2 — …» y «PÁG. 2/2 — …». Bloques `.blq` con título pequeño («ROMA · Cómo se activa (arts. 13-19)»), viñetas de **una o dos líneas** (nunca frases copiadas del artículo) y tablas `Art. | Qué | Plazo / órgano`.
- **Colores por tipo de dato y TODO LO COLOREADO EN MAYÚSCULAS** (decisión del usuario, 12/12): `.p` azul plazo · `.a` verde autoridad/órgano · `.c` naranja cifra/mayoría · `.n` rojo NO/prohibido/trampa · `.m` morado acción clave. Conservar las marcas del usuario como etiquetas rojas (`EXOF`, `EX`, `✱×n`).
- Barra superior con **«🙈 Modo tapar»** (tapa lo coloreado y se destapa tocando) e **«🖨 Imprimir»**; al final de la pág. 2 un **autotest de 6 preguntas** con la respuesta oculta (`<details>`), hechas con los datos de la propia hoja.
- **Exactamente 2 hojas A4**: sin tercera hoja en blanco (`.hoja:last-of-type{page-break-after:auto}` y `@media print{.hoja{height:296mm;overflow:hidden}}`), en pantalla la hoja es fluida (`@media screen{.hoja{width:auto;max-width:210mm;min-height:0}}`, una columna en móvil) y solo al imprimir mide 210 mm: copiar el CSS del T1; letra ≈11,8 px (no bajar de ~11 px: si no cabe, quitar contenido, no encoger). **Medir con `node prompts/herramientas/repaso30-medir.js repaso30-tN.html`** (altura de las columnas ≤ ~1.050 px por hoja y PDF = 2 págs). Si sobra sitio, **no rellenar**.
- Reparto de páginas: la pág. 1 para lo que más cae (sanciones, plazos, órganos de la norma principal) y la pág. 2 para el resto de normas y el autotest.

**Proceso:** (1) volcar `repaso-tN-esquema-clave-nuevo.html` a texto y leerlo entero (el compañero ya trae casi todos los plazos y autoridades); (2) elegir y escribir; (3) copiar el T1/T2 y sustituir el contenido; (4) medir; (5) **releer cada cifra contra el temario** y anotar lo dudoso en el informe (en el T1 los apartados a) y b) del art. 4 de la LO 18/2003 no están en el esquema y hay que comprobarlos; en el T2 la DA 1.ª de la Ley 19/2003 usa 6.000/80.500 €); (6) guardar como `repaso30-tN.html` en la raíz.
**Entrega:** guardar como `repaso30-tN.html` en la raíz. **Conectado a la app (12/12/2026):** el botón «⏱ Repaso 30 min» (barra del Esquema clave, en `expres-subrayado.html`) muestra el repaso de cada tema dado de alta en `window.EXSUBR30` de `expres-subrayado/clave-fijos.js` (T1 y T2 ya están). Para un tema nuevo: (1) añadir `N: "repaso30-tN.html"` ahí; (2) añadir `./repaso30-tN.html` al `APP_SHELL` de `service-worker.js`; (3) el archivo debe llevar al final el script `r30Alto` (copiarlo del T1: avisa a la app de su altura y abre el diálogo de imprimir con #imprimir; el botón «⏱ Repaso 30 min (2 págs)» de «Preparar impresión» sale solo); (4) `node prompts/herramientas/bump-cache.js`, `git add` SOLO de lo propio, commit y push. Decir qué se comprobó y qué no (cifras sin verificar, aspecto en pantalla).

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

## ESTADO Y NORMAS DE TRABAJO (actualizado 12/12/2026)
- **Hechos con este prompt:** Tema 1 (aprobado; ~13 págs «Solo el mío», ~21 con «Todo») y Tema 2 (hecho por la misma cadena; el usuario aún no ha dado sus páginas). **Pendientes: T3, T4, T5 (con resumen del compañero), luego del T6 en adelante** (T11 y del 16 en adelante sin resumen). Un tema por conversación; las normas del compañero se aplican solo a T1-T15 menos el 11.
- **Quitado de la app a petición del usuario (12/12):** en el Exprés subrayado, las fichas «Todos/Pendientes/Vistos/Difíciles/Con nota/Con preguntas/Con esquema», «Tapar subrayado», «Toca hoy», «Cae mucho/Puede caer/Poco probable/Lo más flojo» y los contadores de colores 🟢🟡🔴○. No volver a ponerlos.
- No pedir confirmación entre pasos: hacer el tema entero y dejar las dudas anotadas en el informe final. Sin excepciones: lo que antes decidía el usuario (qué quitar por el tope de páginas, etc.) lo decide uno mismo con la regla de A2 y lo anota en el informe (ver MODO AUTÓNOMO).
- Fallos vistos que hay que vigilar siempre: letras sin frase introductoria; trozos a mitad de párrafo; apartados de otro artículo colados; etiquetas «Art. N» heredadas mal; cuadros con «·»/letra como etiqueta; bloque del compañero en el artículo equivocado o repetido; mayúsculas del compañero sin color; títulos de cuadro con letra negra sobre fondo oscuro; selector oculto (ahora es flotante).

---

## CIERRE DEL TEMA
Orden: (A) esquema → lectura sección a sección → subir → estimar páginas (el usuario las medirá después, no se espera) → (A2) «Repaso 30 min» de 2 págs (`repaso30-tN.html`, sin subir hasta su visto bueno) → (B) preguntas → caché, commit, push → actualizar memorias (`esquema-clave-…` y `citas-completas-por-tema`).
**Al terminar, decir:** qué hay hecho de cada parte, páginas (temario / esperadas / medidas por el usuario), qué apartados se quitaron por el tope, líneas del compañero (total / ya estaban / añadidas / dudosas), preguntas sin sitio (ids y motivo), qué se verificó y qué NO.
