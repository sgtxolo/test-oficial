# Esquema clave — formato vigente (aprobado por el usuario el 08/12/2026 con los Temas 4 y 1)

**Hacerlo como el Tema 4 y el Tema 1.** Modelos: `repaso-t4-esquema-clave-nuevo.html` y `repaso-t1-esquema-clave-nuevo.html`. Sustituye al prompt anterior (`PROMPT_ESQUEMA_CLAVE_anterior_10-11.md`).
Un tema cada vez, entero. Responder siempre en español. Trabajar en la carpeta HTML OFICIAL del Escritorio (no en la copia de OneDrive).

**TODOS los temas que se hagan quedan como el Tema 4:** resumen corto por artículo con colores (incluido amarillo), capturas reales de los esquemas del temario, **esquemas propios en cajas de lo que Serás trae en esquema** y narración. Un tema sin los esquemas de Serás no está terminado.

## Qué entra
1. Artículos y apartados con **R** (a mano o en círculo, al principio del artículo o párrafo) en el temario escaneado. **«NR» = no resumen: no entra.**
2. Marcas **EXOF, examen, EX y ✱** (entran aunque no haya R).
3. Dentro de eso, solo lo marcado o con pregunta del banco oficial. **Los esquemas no se quitan nunca**, tengan o no preguntas.
4. Páginas tachadas (X) o MOD: no se usan; vale la actualización posterior.

## Cómo se escribe (es un ESQUEMA CLAVE, no un exprés)
- Cada artículo **resumido** en líneas cortas («Concepto: dato»), no el texto literal recortado. Completo en datos: plazos, cifras, quién, excepciones.
- Redactar leyendo el párrafo entero y **comprobar contra las preguntas del artículo**: que cada respuesta esté.
- Sin párrafos repetidos.
- Colores: verde autoridades, azul plazos y cifras, lila acciones, naranja datos destacados, amarillo el resto. Sin letra roja. Aire entre líneas; nada apelotonado ni troceado palabra a palabra.
- **El amarillo es obligatorio:** no entregar con solo verde, azul, lila y naranja. Se pone en las palabras de cada línea que en ese artículo están en amarillo en el temario (en T1 lo hace `t1-resumir.js`). Antes de publicar, contar cuántas líneas llevan amarillo y revisarlo en pantalla.

## Esquemas (sustituyen al artículo que cubren)
- **Del temario del usuario:** captura REAL de la página (recorte), no pasada a texto. **Solo los esquemas que él ha subrayado:** un esquema en blanco (sin fosforito) no se pone.
- **De Serás:** versión propia (redacción y dibujo en cajas con flechas). **Nunca** imágenes de su libro (se retiraron de la web).

## Lo que debe funcionar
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
