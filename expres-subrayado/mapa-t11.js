// Tema 11: preguntas cuyo botón de subrayado debe abrir las disposiciones (la cita nombra también un artículo).
(window.EXSUB_MAP = window.EXSUB_MAP || {})[11] = (function () {
  var FIX = { "11-286": "d-da", "11-529": "r-da" };
  var f = function (tx, expl, id) { return FIX[id] || null; };
  f.primero = true;
  return f;
})();
