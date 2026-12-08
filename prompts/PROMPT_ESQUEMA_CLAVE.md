# Esquema clave — formato vigente (aprobado por el usuario el 08/12/2026 con el Tema 4)

Modelo a imitar: `repaso-t4-esquema-clave-nuevo.html`. Sustituye al prompt anterior (`PROMPT_ESQUEMA_CLAVE_anterior_10-11.md`).
Un tema cada vez, entero. Responder siempre en español.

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
- **Del temario del usuario:** captura REAL de la página (recorte), no pasada a texto.
- **De Serás:** versión propia (redacción y dibujo en cajas con flechas). **Nunca** imágenes de su libro (se retiraron de la web).

## Lo que debe funcionar
- Narración («▶ Escuchar»): en artículos con foto lee el **artículo completo** (texto oculto `.solovoz` antes de la foto, visibles con `.sinvoz`); en el resto lee las líneas; se ve resaltado lo que lee.
- Botón «⚡ Rápidas» (pregunta corta → respuesta, de `expres/qN.js`), no «P&R» largo.
- «🖍 Art. N» al subrayado y vuelta al mismo artículo.
- Marcas: palabra con un clic, frase seleccionando, cambiar color tocando.
- Test del esquema y `clave-tests/tN-esq.js`.

## Herramientas (hechas para el T4; adaptar el número de tema)
`prompts/herramientas/clave-v5/`: `prueba.js` (esquemas) → `prueba-capturas.py` → `recorte.js` → `resumir.js` (+ `clave-42.txt` con los resúmenes) → `voz-esquemas.js`, `voz-articulo.js`.
`colores-escaneado.py`, `alinear.js`, `render.js` y `hacer.js` fueron intentos descartados: **no ejecutar `hacer.js`** sobre un tema ya aprobado.

## Entrega
1. Generar primero en `repaso-tN-prueba-esquemas.html`, sin tocar la app.
2. Comprobar en navegador (narración, botones) y que la web **ha publicado** la versión (pesa >1 GB y el despliegue puede fallar).
3. Con su visto bueno: guardar el anterior (`repaso-tN-anterior-vXXXX.html`), sustituir, subir caché, commit y push.
4. Decir con claridad qué no se ha verificado.
