# Esquema clave — formato vigente (aprobado por el usuario el 09-10/12/2026 con el Tema 4)

**Hacerlo como el Tema 4 de la app (`repaso-t4-esquema-clave-nuevo.html`).** Sustituye a la versión de 08/12 (que resumía en líneas cortas; guardada en `repaso-t4-anterior-v1033.html`). Un tema cada vez, entero. Responder siempre en español. Trabajar en la carpeta HTML OFICIAL del Escritorio (no en la copia de OneDrive).

## Qué cambió (lo que el usuario pidió expresamente)
1. **Frases enteras y LITERALES del temario subrayado**, no resumen mío: cada artículo muestra las frases del texto del temario que llevan subrayado, con su numeración (24.1., 25.2.…). Nada inventado.
2. **Los cuadros también llevan la frase literal completa** del artículo en cada fila (si la fila no tiene frase literal, se deja como estaba).
3. **Colores como los del temario y una palabra = un color en TODO el tema:** verde autoridades y personas · lila verbos (futuro y modales: propondrá, deberá, podrá, puede…) · naranja palabras clave de examen, **solo 1 a 4 palabras seguidas** (si pasa de 4 se pone en amarillo) · azul plazos y cifras de tiempo · amarillo lo importante sin más · **recuadro**: no, ni, sin perjuicio, incluida, además, salvo, mínimo, máximo, siempre que. Si una expresión está en verde una vez, va en verde siempre; no se extiende una marca que aparece una sola vez en el tema. Sin letra roja.
4. **Los esquemas del temario van como captura real** dentro de un desplegable «📷 Ver el esquema de tu temario». Los esquemas de Serás, solo versión propia (nunca sus imágenes).
5. Un tema nuevo sin R ni preguntas (p. ej. 4.5) se hace igual, a partir de los colores y negritas del temario escaneado.

## Cadena de generación (carpeta `prompts/herramientas/clave-v5/`)
- Base con insignias de preguntas (EX, ✱, ×n), cuadros y capturas: `repaso-tN-muestra-completa.html`.
- `literal-t4.js` + `literal-gen.js`: sacan del esquema original (texto literal con marcas) las frases subrayadas de cada artículo y se las asignan a las marcas/preguntas de la línea que más se parece; las filas de cuadro llevan la frase literal más parecida.
- `colores-t4.js`: diccionario de colores del tema y aplicación a todas las apariciones (`COLORES=1 node literal-gen.js` → `repaso-tN-prueba-colores.html`).
- Temas sin texto en el esquema original: `t45-build.js` y `t45-limpia.js` leen el OCR (`t4-palabras.json`) con sus colores y negritas y corrigen errores típicos del OCR.
- Otro tema (hecho con el T1): volcar su esquema original (`cargarEsquemas()[N-1].html`, ver `esq-virtual.js` y `mapa-preguntas.js`), `node base-clave.js N`, y `ESQ4=<volcado> TEMA=N COLORES=1 node literal-gen.js` → `repaso-tN-prueba-colores.html`.
- Marcas (v7): al cambiar el color de una palabra o dos seguidas, se cambian todas las coincidencias del esquema; el deshacer quita el grupo entero.
- Pasar a la app: guardar la versión anterior como `repaso-tN-anterior-vXXXX.html`, copiar la prueba sin el rótulo «MUESTRA», regenerar `clave-tests/tN-esq.js` (ids de pregunta de la página), subir la caché del service worker y comprobar la versión publicada.

## Lo que debe funcionar (sin cambios)
- Narración («▶ Escuchar»): en artículos con foto lee el **artículo completo** (texto oculto `.solovoz` antes de la foto, visibles con `.sinvoz`); en el resto lee las líneas; se ve resaltado lo que lee.
- Botón «⚡ Rápidas» (pregunta corta → respuesta, de `expres/qN.js`), no «P&R» largo.
- «🖍 Art. N» al subrayado y vuelta al mismo artículo.
- Marcas: palabra con un clic, frase seleccionando, cambiar color tocando.
- Test del esquema y `clave-tests/tN-esq.js`.
- **Al inicio, bajo el título:** cuántas preguntas del banco salen en el esquema (total, banco oficial y Forma). Lo hace el final de `t1-cajas.js`.

## Herramientas (copiar las del Tema 1 y adaptar el número de tema)
`prompts/herramientas/clave-v5/`, en este orden:
1. `t1-base.js`: parte de la copia del esquema que había antes de empezar (`repaso-tN-anterior-vXXXX.html`), deja los artículos con marca según `expres-subrayado/datos-tN.js` (R, EXOF, EX, ✱), conserva cuadros y «Plazos y cifras», y pone los botones «🖍 Art.». Adaptar el mapa de normas (letras de las piezas). **Parte siempre del esquema ANTERIOR guardado**, nunca de uno ya resumido (guardar la copia antes de empezar y poner ese nombre en el script).
2. `t1-recorte.js`: quita lo sin marca ni pregunta (`t1-volcar.js` vuelca las líneas para leerlas).
3. `t1-resumir.js` + `clave-t1.txt` (redactar `clave-tN.txt`): líneas resumidas con colores, amarillo, rápidas y lista de respuestas oficiales a revisar.
4. `t1-cajas.js`: esquemas PROPIOS en cajas (concepto → dato) en los apartados donde el libro de Serás (`SERAS/libro digital PDF por tema`) trae esquema; **no olvidarlos**. Las cajas no se salen por la derecha ni quedan cajas vacías: mirarlo en pantalla.
5. `t1-capturas.py`: capturas reales de los esquemas del temario (buscarlos antes mirando miniaturas de todo el PDF) con texto oculto para el narrador.
`colores-escaneado.py`, `alinear.js`, `render.js` y `hacer.js` fueron intentos descartados: **no ejecutar `hacer.js`** sobre un tema ya aprobado.

## Entrega
1. Generar primero en `repaso-tN-prueba-esquemas.html`, sin tocar la app.
2. Comprobar en navegador (narración, botones) y que la web **ha publicado** la versión (pesa >1 GB y el despliegue puede fallar).
3. Con su visto bueno: guardar el anterior (`repaso-tN-anterior-vXXXX.html`), sustituir (quitando «PRUEBA» del título), regenerar `clave-tests/tN-esq.js`, subir caché, commit y push.
4. Decir con claridad qué no se ha verificado.
