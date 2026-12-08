/* Narrador del Esquema clave pensado para el coche (30/11/2026).
   Lee la página con la voz del navegador, pone en AMARILLO lo que va leyendo y sigue la lectura.
   - Trocea en frases cortas (las voces del móvil se cortan en textos largos) y vigila si la voz se queda muda.
   - Pausa = parar y volver a la misma frase (la pausa del navegador falla en Android).
   - Recuerda por dónde ibas, mantiene la pantalla encendida y permite saltar por líneas y artículos.
   - Tres modos: todo el esquema · solo lo que más cae · preguntas y respuestas (con tiempo para contestar).
   La página debe cargarlo al final; para el modo preguntas necesita window.CLAVE_VOZ_QA = {QA, SEC}. */
(function () {
  "use strict";
  var synth = window.speechSynthesis;
  var tema = (document.title.match(/Tema (\d+)/) || [0, "x"])[1];
  var CLAVE = "clave-voz:t" + tema;
  var items = [], i = 0, c = 0, sonando = false, gen = 0, actual = null, temporizador = null, vigia = null, candado = null, mudo = 0, inicioTrozo = 0, reintento = 0, usado = false, vista = null;

  var css = document.createElement("style");
  css.textContent =
    "body{padding-bottom:190px}" +
    ".vz-ir{display:inline-block;margin:0 8px 0 0;min-height:34px;font:800 13px system-ui;border:2px solid #fff;border-radius:99px;background:#15803d;color:#fff;padding:4px 12px;cursor:pointer;vertical-align:middle;touch-action:manipulation}" +
    /* velo amarillo muy suave + marco naranja: los colores de tu subrayado se siguen viendo */
    ".leyendo,h3.leyendo,tr.leyendo>td,tr.leyendo>th{background:rgba(255,236,0,.16)!important}" +
    "h2.leyendo{background:#fff3a0!important;color:#17324d!important}" +
    ".leyendo{outline:3px solid #f59e0b;outline-offset:2px;border-radius:3px}" +
    "span.vtx.leyendo{display:inline;-webkit-box-decoration-break:clone;box-decoration-break:clone}" +
    "#aud{position:fixed;left:0;right:0;bottom:0;z-index:20;background:#0f2438;color:#fff;padding:6px 8px;display:block;font:14px system-ui,Segoe UI,Arial,sans-serif;box-shadow:0 -2px 10px rgba(0,0,0,.3)}" +
    "#aud .f{display:flex;gap:6px;align-items:stretch;max-width:900px;margin:0 auto 5px}" +
    "#aud button{flex:1;min-height:54px;font:800 22px system-ui;border:0;border-radius:10px;background:#e8eef5;color:#0f2438;cursor:pointer;padding:0 4px}" +
    "#aud button small{display:block;font-size:10.5px;font-weight:700}" +
    "#aud #vz-play{flex:2;background:#22c55e;color:#04210f;font-size:28px}#aud #vz-play.on{background:#facc15}" +
    "#aud select{flex:1;min-width:0;min-height:36px;border:0;border-radius:8px;font:600 13px system-ui;padding:0 4px}" +
    "#vz-est{max-width:900px;margin:0 auto;font-size:12px;opacity:.9;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
    "@media (orientation:landscape) and (max-height:520px){body{padding-bottom:120px}#aud button{min-height:44px}#vz-est{display:none}#aud .f{margin-bottom:3px}}" +
    "@media print{#aud,.vz-ir{display:none!important}body{padding-bottom:0}}";
  document.head.appendChild(css);

  var barra = document.getElementById("aud");
  if (!barra) { barra = document.createElement("div"); barra.id = "aud"; document.body.appendChild(barra); }
  barra.innerHTML =
    '<div class="f"><button id="vz-aa" title="Artículo anterior">⏮<small>artículo</small></button><button id="vz-a" title="Línea anterior">◀<small>línea</small></button>' +
    '<button id="vz-play" title="Escuchar o pausar">▶<small>Escuchar</small></button>' +
    '<button id="vz-s" title="Línea siguiente">▶<small>línea</small></button><button id="vz-as" title="Artículo siguiente">⏭<small>artículo</small></button></div>' +
    '<div class="f"><select id="vz-modo"><option value="todo">Todo el esquema</option><option value="clave">Solo lo que más cae</option><option value="qa">Preguntas y respuestas</option></select>' +
    '<select id="vz-vel"><option value="0.85">Lento</option><option value="1" selected>Normal</option><option value="1.15">Algo rápido</option><option value="1.3">Rápido</option><option value="1.5">Muy rápido</option></select>' +
    '<select id="vz-voz" title="Voz"></select></div><div id="vz-est">Pulsa ▶, o el botón verde «▶ Escuchar» de un artículo.</div>';
  var $ = function (x) { return document.getElementById(x); };
  if (!synth || !window.SpeechSynthesisUtterance) { $("vz-est").textContent = "Este navegador no tiene voz: ábrelo en Chrome, Edge o Safari."; return; }

  function guarda() { try { localStorage.setItem(CLAVE, JSON.stringify({ i: i, modo: $("vz-modo").value, vel: $("vz-vel").value, voz: $("vz-voz").value, txt: items[i] ? items[i].t.slice(0, 60) : "" })); } catch (e) { } }
  var previo = null; try { previo = JSON.parse(localStorage.getItem(CLAVE) || "null"); } catch (e) { }
  if (previo) { if (previo.modo) $("vz-modo").value = previo.modo; if (previo.vel) $("vz-vel").value = previo.vel; }

  /* ---------- voces en español ---------- */
  function voces() {
    var l = (synth.getVoices() || []).filter(function (v) { return /^es/i.test(v.lang); });
    var nota = function (v) { return (/^es[-_]ES/i.test(v.lang) ? 10 : 0) + (/natural|online|neural|google|premium|enhanced|mejorad/i.test(v.name) ? 5 : 0) + (v.localService ? 1 : 0); };
    l.sort(function (a, b) { return nota(b) - nota(a); });
    var s = $("vz-voz"), antes = s.value || (previo && previo.voz) || "";
    s.innerHTML = l.length ? "" : '<option value="">Voz del teléfono</option>';
    l.forEach(function (v) { var o = document.createElement("option"); o.value = v.name; o.textContent = v.name.replace(/^(Microsoft|Google)\s+/, "").slice(0, 28) + (v.localService ? "" : " (con internet)"); s.appendChild(o); });
    if (antes && l.some(function (v) { return v.name === antes; })) s.value = antes;
  }
  voces(); if ("onvoiceschanged" in synth) synth.onvoiceschanged = voces;

  /* ---------- texto hablado ---------- */
  var ORD = { "1.º": "primero,", "2.º": "segundo,", "3.º": "tercero," };
  function habla(t) {
    return t.replace(/[✱⚠▲🎯❓🧠🖨]/g, " ").replace(/\b[123]\.º/g, function (x) { return ORD[x] || x; })
      .replace(/(\d+)\/(\d{4})/g, "$1 barra $2").replace(/\barts\./gi, "artículos").replace(/\bart\./gi, "artículo")
      .replace(/(\d+)\.([a-zñ])\)/g, "$1 letra $2").replace(/≠/g, " distinto de ").replace(/≥/g, " al menos ").replace(/→/g, ", ").replace(/×/g, " por ")
      .replace(/(^|\s)…(?=[\s,.;:]|$)/g, " espacio en blanco")
      .replace(/\s*·\s*/g, ", ").replace(/\s+([,.;:])/g, "$1").replace(/\s+/g, " ").trim();
  }
  function trozos(t) {
    var out = [];
    (t.match(/[^.;:]+(?:[.;:]+|$)/g) || [t]).forEach(function (f) {
      f = f.trim(); if (!f) return;
      while (f.length > 170) { var p = f.lastIndexOf(", ", 170); if (p < 60) p = f.lastIndexOf(" ", 170); if (p < 1) p = 170; out.push(f.slice(0, p + 1).trim()); f = f.slice(p + 1).trim(); }
      if (!f) return;
      var u = out[out.length - 1]; if (u && u.length + f.length < 90) out[out.length - 1] = u + " " + f; else out.push(f);
    });
    return out;
  }
  function limpio(el) { var x = el.cloneNode(true); Array.prototype.forEach.call(x.querySelectorAll("ul,.bt,.om,.q,.e,.as,.r,.ex,button"), function (n) { n.remove(); }); return x.textContent.replace(/\s+/g, " ").trim(); }
  function propios(el, sel) { return Array.prototype.filter.call(el.querySelectorAll(sel), function (n) { var li = n.closest("li,tr,h3"); return li === el || !el.contains(li); }); }
  function avisos(el) {
    var a = [], m = propios(el, ".ex,.as,.e");
    m.forEach(function (n) { var t = n.textContent; a.push(/SELLO/.test(t) ? "Atención, sello de examen." : /EXOF/.test(t) ? "Atención, examen oficial." : n.classList.contains("as") ? "Con asterisco." : "Marca de la academia."); });
    var q = propios(el, ".q")[0], n = q ? +(q.textContent.replace(/\D/g, "") || 0) : 0; if (n >= 3) a.push("Preguntado " + n + " veces.");
    return a.filter(function (x, k) { return a.indexOf(x) === k; }).join(" ");
  }
  function cae(el) { return propios(el, ".q.rj,.ex").length > 0; }
  /* una línea con sublista se envuelve para que solo se pinte su propio texto */
  function envuelve(li) {
    var sub = null; Array.prototype.forEach.call(li.children, function (h) { if (h.tagName === "UL" && !sub) sub = h; });
    if (!sub) return li;
    if (li.firstElementChild && li.firstElementChild.classList.contains("vtx")) return li.firstElementChild;
    var s = document.createElement("span"); s.className = "vtx"; while (li.firstChild && li.firstChild !== sub) s.appendChild(li.firstChild); li.insertBefore(s, sub); return s;
  }

  function recoge() {
    var modo = $("vz-modo").value; items = [];
    if (modo === "qa") return recogeQA();
    var art = 0, h2 = null, h3 = null;
    Array.prototype.forEach.call(document.querySelectorAll("h2,h3,li,tr"), function (el) {
      if (el.closest(".qa,#aud,.leyenda,.top,.sinvoz")) return;
      var tag = el.tagName, txt = "", ver = el;
      if (tag === "H2") { h2 = { el: el, t: habla(limpio(el).replace(/^\d+\.\d+\s*·?\s*/, "")), art: art }; h3 = null; if (modo === "todo") items.push(h2); return; }
      if (tag === "H3") { art++; var av = avisos(el); h3 = { el: el, t: habla(limpio(el)) + ". " + av, art: art }; if (modo === "todo") items.push(h3); return; }
      if (tag === "TR") {
        var celdas = Array.prototype.slice.call(el.children), ths = celdas.filter(function (x) { return x.tagName === "TH"; });
        if (ths.length > 1) return;   /* cabecera de columnas */
        if (ths.length === 1) txt = limpio(ths[0]).replace(/^(\d+(?: bis)?)\.\s*/, "Apartado $1. ");
        else {
          var cab = el.closest("table").querySelector("tr"), nombres = cab && cab.children.length > 1 ? Array.prototype.map.call(cab.children, limpio) : [];
          var primero = limpio(celdas[0]);
          if (/^[a-zñ]\)$/.test(primero)) txt = "Letra " + primero.slice(0, -1) + ". " + celdas.slice(1).map(limpio).join(". ");
          else if (/^Apdo/.test(nombres[0] || "")) txt = (primero === "—" ? "" : "Apartado " + primero + ". ") + celdas.slice(1).map(limpio).join(". ");
          else if (/^Art/.test(nombres[0] || "")) txt = "Artículo " + primero + ". " + celdas.slice(1).map(limpio).join(": ");
          else txt = celdas.map(limpio).join(". ");
        }
      } else { ver = envuelve(el); txt = limpio(el).replace(/^Art(?:ículo|\.) ?\d+[^.:]{0,12}[.:]\s+/i, function (x) { return h3 && /^Art/i.test(h3.t) ? "" : x; }).replace(/^(\d+(?: bis)?)\.\s+/, "Apartado $1. ").replace(/^([a-zñ])\)\s*/, "Letra $1. "); }
      txt = habla(txt); if (txt.length < 2) return;
      if (modo === "clave") {
        if (!cae(el)) return;
        if (h3 && !h3.puesto) { h3.puesto = true; items.push(h3); }
      }
      items.push({ el: ver, t: (txt + " " + avisos(el)).trim(), art: art });
    });
  }
  function recogeQA() {
    var d = window.CLAVE_VOZ_QA; if (!d) return;
    var donde = {}; Array.prototype.forEach.call(document.querySelectorAll("[data-q]"), function (s) { if (!s.dataset.q) return; var el = s.closest("li,tr,h3") || s; if (el.tagName === "LI") el = envuelve(el); s.dataset.q.split(",").forEach(function (id) { (donde[id] = donde[id] || []).push(el); }); });
    var cabs = Array.prototype.slice.call(document.querySelectorAll("h3"));
    var art = 0, n = 0;
    cabs.forEach(function (h) {
      var b = h.querySelector("button[data-k]"); if (!b || !d.SEC[b.dataset.k]) return; art++;
      d.SEC[b.dataset.k].ids.forEach(function (id) {
        var q = d.QA[id]; if (!q) return; n++;
        var p = habla(q[0].replace(/_{3,}/g, " espacio en blanco "));
        var r = habla(q[1]) + (q[3] ? ". Es decir: " + habla(q[3]) : "");
        var cand = donde[id] || [], el = h;   /* el párrafo de ESTE artículo; si la pregunta está enlazada a otro artículo, no se salta allí */
        for (var z = 0; z < cand.length; z++) if (dentro(h, cand[z])) { el = cand[z]; break; }
        items.push({ el: el, art: art, t: "Pregunta " + n + ". " + p, espera: 3500 });
        items.push({ el: el, art: art, t: (q[2] ? "La incorrecta es: " : "Respuesta: ") + r, espera: 1200 });
      });
    });
  }

  /* ---------- marcar y seguir ---------- */
  function desmarca() { Array.prototype.forEach.call(document.querySelectorAll(".leyendo"), function (x) { x.classList.remove("leyendo"); }); }
  function marca(el) {
    desmarca(); el.classList.add("leyendo");
    if (window.parent !== window) {
      var alto = vista ? vista.h : 600;
      parent.postMessage({ claveScroll: el.getBoundingClientRect().top + window.pageYOffset - Math.max(0, alto * 0.22 - 90) }, "*");
    } else {
      var r = el.getBoundingClientRect(), libre = window.innerHeight - barra.offsetHeight;
      var arriba = r.height > libre * 0.75 ? r.top - 12 : r.top - (libre - r.height) / 2;
      window.scrollBy({ top: arriba, behavior: "smooth" });
    }
  }
  function estado(t) { $("vz-est").textContent = t; }
  function boton() { var b = $("vz-play"); b.classList.toggle("on", sonando); b.innerHTML = sonando ? "⏸<small>Pausa</small>" : "▶<small>" + (usado ? "Seguir" : "Escuchar") + "</small>"; }

  /* ---------- motor ---------- */
  function corta() { gen++; clearTimeout(temporizador); actual = null; try { synth.cancel(); } catch (e) { } }
  function di() {
    if (!sonando) return;
    if (i >= items.length) { para(); i = 0; c = 0; desmarca(); estado("Fin del tema. Pulsa ▶ para empezar de nuevo."); guarda(); return; }
    var it = items[i], partes = it.partes || (it.partes = trozos(it.t));
    if (c >= partes.length) { var esp = it.espera || 120; i++; c = 0; var g0 = gen; temporizador = setTimeout(function () { if (g0 === gen) di(); }, esp); return; }
    if (c === 0) { marca(it.el); guarda(); }
    estado((i + 1) + " de " + items.length + " · " + partes[c]);
    var g = gen, u = new SpeechSynthesisUtterance(partes[c]);
    u.lang = "es-ES"; u.rate = +$("vz-vel").value;
    var v = (synth.getVoices() || []).filter(function (x) { return x.name === $("vz-voz").value; })[0]; if (v) u.voice = v;
    u.onstart = function () { if (g === gen) mudo = 0; };
    u.onend = function () { if (g !== gen || actual !== u) return; actual = null; reintento = 0; c++; temporizador = setTimeout(function () { if (g === gen) di(); }, 40); };
    u.onerror = function (ev) {
      if (g !== gen || actual !== u) return; actual = null;
      if (ev && ev.error === "not-allowed") { para(); estado("El navegador ha bloqueado la voz: pulsa ▶ otra vez."); return; }
      if (reintento++ < 2) { temporizador = setTimeout(function () { if (g === gen) di(); }, 500); } else { reintento = 0; c++; di(); }
    };
    actual = u; inicioTrozo = Date.now(); mudo = 0; synth.speak(u);
  }
  /* vigía: hay móviles que dejan de hablar sin avisar */
  function vigila() {
    if (!sonando || !actual) return;
    var dur = Date.now() - inicioTrozo, tope = actual.text.length * 130 / (+$("vz-vel").value) + 9000;
    if (!synth.speaking && !synth.pending) mudo++; else mudo = 0;
    if (mudo >= 3) { corta(); c++; di(); }               /* acabó (o murió) sin avisar */
    else if (dur > tope) { corta(); if (reintento++ >= 1) { reintento = 0; c++; } di(); }   /* atascada */
  }
  function pantalla() { if (sonando && navigator.wakeLock) navigator.wakeLock.request("screen").then(function (l) { candado = l; }).catch(function () { }); }
  function sigue() {
    corta(); sonando = true; usado = true; boton(); pantalla();
    clearInterval(vigia); vigia = setInterval(vigila, 1000);
    var g = gen; temporizador = setTimeout(function () { if (g === gen) di(); }, 120);
  }
  function para() { sonando = false; corta(); clearInterval(vigia); if (candado) { try { candado.release(); } catch (e) { } candado = null; } boton(); }
  function prepara() {
    if (items.length) return;
    recoge();
    if (previo && previo.modo === $("vz-modo").value && previo.i > 0 && items[previo.i] && items[previo.i].t.slice(0, 60) === previo.txt) { i = previo.i; c = 0; }
    previo = null;
  }
  function ve(n) { if (!items.length) return; i = Math.max(0, Math.min(items.length - 1, n)); c = 0; reintento = 0; if (sonando) sigue(); else { usado = true; marca(items[i].el); estado((i + 1) + " de " + items.length + " · " + items[i].t); boton(); guarda(); } }
  function articulo(paso) {
    var a = items[i] ? items[i].art : 0, n;
    if (paso > 0) { for (n = i + 1; n < items.length; n++) if (items[n].art !== a) return ve(n); return ve(items.length - 1); }
    var ini = i; while (ini > 0 && items[ini - 1].art === a) ini--;
    if (i > ini + 1 || ini === 0) return ve(ini);
    var b = items[ini - 1].art; n = ini - 1; while (n > 0 && items[n - 1].art === b) n--; ve(n);
  }

  $("vz-play").onclick = function () { if (sonando) { para(); estado("En pausa en " + (i + 1) + " de " + items.length + "."); } else { prepara(); if (items.length) sigue(); else estado("No hay nada que leer en este modo."); } };
  $("vz-a").onclick = function () { prepara(); ve(i - ($("vz-modo").value === "qa" ? (i % 2 ? 3 : 2) : 1)); };
  $("vz-s").onclick = function () { prepara(); ve(i + ($("vz-modo").value === "qa" ? 2 - (i % 2) : 1)); };
  $("vz-aa").onclick = function () { prepara(); articulo(-1); };
  $("vz-as").onclick = function () { prepara(); articulo(1); };
  $("vz-modo").onchange = function () { var el = items[i] && items[i].el, art = items[i] ? items[i].art : 0, estaba = sonando; para(); items = []; recoge(); i = 0; c = 0; for (var n = 0; n < items.length; n++) if (items[n].el === el || (art && items[n].art >= art)) { i = n; break; } previo = null; if (estaba) sigue(); else { desmarca(); estado(items.length + " lecturas en este modo. Pulsa ▶."); } guarda(); };
  $("vz-vel").onchange = $("vz-voz").onchange = function () { guarda(); if (sonando) sigue(); };
  /* SOLO el botón verde «▶ Escuchar» cambia de sitio: tocar el texto no hace nada (así no salta sin querer al desplazarse).
     Siempre lee el artículo del botón; si en el modo elegido no tiene nada, pasa a «Todo el esquema» en vez de irse a otro. */
  function dentro(cab, el) {
    if (el === cab) return true;
    var cabs = Array.prototype.slice.call(document.querySelectorAll(cab.tagName === "H2" ? "h2" : "h2,h3")), sig = cabs[cabs.indexOf(cab) + 1];
    return !!(cab.compareDocumentPosition(el) & 4) && (!sig || !!(el.compareDocumentPosition(sig) & 4));
  }
  function primero(cab) { for (var k = 0; k < items.length; k++) if (dentro(cab, items[k].el)) return k; return -1; }
  function desde(cab) {
    prepara(); var n = primero(cab), cambiado = false;
    if (n < 0 && $("vz-modo").value !== "todo") { para(); $("vz-modo").value = "todo"; items = []; recoge(); n = primero(cab); cambiado = true; }
    if (n < 0) { estado("Ahí no hay nada que leer."); return; }
    i = n; c = 0; reintento = 0; previo = null; sigue();
    if (cambiado) estado("Ese artículo no tenía nada en el modo anterior: leo «Todo el esquema».");
  }
  Array.prototype.forEach.call(document.querySelectorAll("h2,h3"), function (h) {
    var b = document.createElement("button"); b.type = "button"; b.className = "vz-ir"; b.textContent = "▶ Escuchar"; b.setAttribute("aria-label", "Escuchar desde " + h.textContent.trim());
    b.onclick = function (ev) { ev.preventDefault(); desde(h); };
    h.insertBefore(b, h.firstChild);
  });
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible" && sonando) sigue(); else if (document.visibilityState === "hidden") guarda(); });
  window.addEventListener("pagehide", function () { guarda(); corta(); });
  /* dentro de la app: la barra sigue la parte visible de la pantalla */
  window.addEventListener("message", function (e) { var d = e.data; if (d && d.claveVista) { vista = d.claveVista; barra.style.position = "absolute"; barra.style.bottom = "auto"; barra.style.top = Math.max(0, vista.top + vista.h - barra.offsetHeight) + "px"; } });
  window.__reset = function () { if (!sonando) items = []; };
  window.claveVoz = { estado: function () { return { i: i, c: c, n: items.length, sonando: sonando, items: items }; } };
  if (previo && previo.i > 0) estado("Pulsa ▶ para seguir donde lo dejaste (" + (previo.i + 1) + ").");
})();
