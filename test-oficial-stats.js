/* Estadísticas del BANCO OFICIAL (sin preguntas IA/Forma) + repaso de falladas y dudas.
   Solo lee state.qStats / state.history; no cambia el progreso guardado. */
(function () {
  'use strict';
  if (window.__statsOficialCargado) return; window.__statsOficialCargado = true;

  var TANDA = 50;

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function corto(s, n) { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; }
  function cls(p) { return p >= 70 ? 'pct-good' : p >= 40 ? 'pct-mid' : 'pct-bad'; }

  function oficiales() {
    var out = [];
    TEMARIO.forEach(function (t) {
      var l; try { l = preguntasOficialesDe(t.id) || []; } catch (e) { l = []; }
      l.forEach(function (q) { out.push(Object.assign({ temaId: t.id }, q)); });
    });
    return out;
  }

  /* Intentos por pregunta: qStats manda; si falta, se reconstruye del historial. */
  function intentos(ids) {
    var h = {};
    (state.history || []).forEach(function (t) {
      (t.detalle || []).forEach(function (x) {
        if (!ids[x.preguntaId]) return;
        var r = h[x.preguntaId] = h[x.preguntaId] || { v: 0, f: 0, ult: null };
        r.v++; if (!x.esCorrecta) r.f++; r.ult = x.esCorrecta;
      });
    });
    return h;
  }

  function calcular() {
    var pool = oficiales(), ids = {};
    pool.forEach(function (q) { ids[q.id] = 1; });
    var hist = intentos(ids);
    var filas = pool.map(function (q) {
      var s = (state.qStats || {})[q.id], v, f, ult;
      if (s && s.vistas) { v = s.vistas; f = s.falladas || 0; ult = s.ultimaCorrecta; }
      else if (hist[q.id]) { v = hist[q.id].v; f = hist[q.id].f; ult = hist[q.id].ult; }
      else { v = 0; f = 0; ult = null; }
      return { q: q, v: v, f: f, ult: ult };
    });
    return filas;
  }

  function lanzar(lista, titulo) {
    if (!lista.length) { alert('No hay preguntas para repasar.'); return; }
    var sel = shuffle(lista.slice()).slice(0, TANDA).map(function (q) { return Object.assign({}, q); });
    closeModal('modal-stats-oficial');
    iniciarTest(sel, confirm(titulo + ' (' + sel.length + ' preguntas)\n\nAceptar = corregir cada pregunta al momento\nCancelar = corregir al final'));
  }

  function pintar() {
    var filas = calcular(), body = document.getElementById('stats-of-body');
    var total = filas.length, vistas = filas.filter(function (r) { return r.v > 0; });
    var intentosT = 0, falladasT = 0;
    vistas.forEach(function (r) { intentosT += r.v; falladasT += r.f; });
    var okT = intentosT - falladasT, pct = intentosT ? Math.round(okT / intentosT * 100) : 0;
    var pend = filas.filter(function (r) { return r.ult === false; });                 // falló la última vez
    var conFallos = filas.filter(function (r) { return r.f > 0; });                    // fallaron alguna vez
    var dudas = filas.filter(function (r) { try { return esDuda(r.q.id); } catch (e) { return false; } });
    var sinVer = total - vistas.length;

    function caja(n, t, c) { return '<div style="flex:1;min-width:92px;background:var(--card);border-radius:12px;padding:10px 8px;text-align:center;box-shadow:0 1px 3px rgba(0,0,0,.05)"><b style="display:block;font-size:22px;' + (c ? 'color:' + c : '') + '">' + n + '</b><span style="font-size:11.5px;color:var(--texto-gris)">' + t + '</span></div>'; }

    var h = '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px">' +
      caja(total, 'oficiales en total') + caja(vistas.length, 'ya hechas') + caja(sinVer, 'sin hacer') +
      caja(pct + '%', 'acierto (' + okT + '/' + intentosT + ')') + caja(pend.length, 'falladas pendientes', '#c0392b') + caja(dudas.length, 'dudas') + '</div>';

    h += '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:6px">' +
      '<button class="btn-test-rapido" style="margin:0" data-acc="pend">Repasar falladas pendientes (' + pend.length + ')</button>' +
      '<button class="btn-test-rapido" style="margin:0" data-acc="mas">Repasar las más falladas</button>' +
      '<button class="btn-test-rapido" style="margin:0" data-acc="dudas">Repasar mis dudas (' + dudas.length + ')</button>' +
      '<button class="btn-test-rapido" style="margin:0" data-acc="nuevas">Hacer sin ver</button></div>' +
      '<p style="font-size:12.5px;color:var(--texto-gris);margin:4px 0 14px">«Pendientes» = las que fallaste la última vez que las hiciste. Cada repaso es de hasta ' + TANDA + ' preguntas oficiales.</p>';

    /* Por tema */
    var porTema = {};
    filas.forEach(function (r) { var t = porTema[r.q.temaId] = porTema[r.q.temaId] || { n: 0, h: 0, v: 0, f: 0, p: 0 }; t.n++; if (r.v) t.h++; t.v += r.v; t.f += r.f; if (r.ult === false) t.p++; });
    h += '<div class="perfil-section-title">Por tema</div>';
    h += TEMARIO.filter(function (t) { return porTema[t.id]; }).map(function (t) {
      var x = porTema[t.id], p = x.v ? Math.round((x.v - x.f) / x.v * 100) : null;
      return '<div class="hist-item" style="margin-bottom:8px;padding:10px 14px"><div class="hist-mid" style="flex:1"><strong style="font-size:14px">' + esc(corto(temaNombre(t), 60)) + '</strong><span>' + x.h + '/' + x.n + ' hechas · ' + x.p + ' falladas pendientes</span></div><div class="hist-pct ' + (p == null ? '' : cls(p)) + '">' + (p == null ? '—' : p + '%') + '</div></div>';
    }).join('');

    /* Lista de falladas */
    var lista = conFallos.slice().sort(function (a, b) { return (b.f - a.f) || ((b.f / b.v) - (a.f / a.v)); });
    h += '<div class="perfil-section-title">Preguntas que has fallado (' + lista.length + ')</div>';
    if (!lista.length) h += '<p class="empty-hint">Todavía no has fallado ninguna oficial.</p>';
    h += lista.slice(0, 150).map(function (r) {
      var t = TEMARIO.find(function (x) { return x.id === r.q.temaId; });
      return '<div class="hist-item" style="margin-bottom:8px;padding:10px 14px;align-items:flex-start"><div class="hist-mid" style="flex:1"><strong style="font-size:13.5px;line-height:1.35;white-space:normal">' + esc(corto(r.q.pregunta, 170)) + '</strong>' +
        '<span>Tema ' + (t ? t.id : '?') + ' · fallada ' + r.f + ' de ' + r.v + (r.ult === false ? ' · <b style="color:#c0392b">pendiente</b>' : ' · ya acertada la última') + '</span></div></div>';
    }).join('');
    if (lista.length > 150) h += '<p class="empty-hint">Se muestran las 150 con más fallos.</p>';

    body.innerHTML = h;
    body.querySelectorAll('[data-acc]').forEach(function (b) {
      b.onclick = function () {
        var a = b.getAttribute('data-acc');
        if (a === 'pend') lanzar(pend.map(function (r) { return r.q; }), 'Repaso de falladas pendientes');
        else if (a === 'mas') lanzar(lista.slice(0, TANDA).map(function (r) { return r.q; }), 'Repaso de las más falladas');
        else if (a === 'dudas') lanzar(dudas.map(function (r) { return r.q; }), 'Repaso de dudas');
        else lanzar(filas.filter(function (r) { return !r.v; }).map(function (r) { return r.q; }), 'Oficiales sin hacer');
      };
    });
  }

  window.abrirStatsOficial = function () { pintar(); openModal('modal-stats-oficial'); };

  function montar() {
    if (document.getElementById('modal-stats-oficial')) return;
    var ov = document.createElement('div');
    ov.className = 'hidden modal-overlay'; ov.id = 'modal-stats-oficial';
    ov.innerHTML = '<div class="modal-body" style="max-height:92vh;overflow:auto;padding:18px 16px">' +
      '<div style="display:flex;align-items:center;gap:10px;margin-bottom:12px"><div class="icon-btn" onclick="closeModal(\'modal-stats-oficial\')"><svg stroke-width="2" viewBox="0 0 24 24" fill="none" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg></div><h2 style="margin:0;font-size:21px">Estadísticas · banco oficial</h2></div>' +
      '<div id="stats-of-body"></div></div>';
    document.body.appendChild(ov);

    var ref = document.getElementById('card-test-dia');
    if (ref) {
      var c = document.createElement('div');
      c.className = 'card-hoy'; c.id = 'card-stats-oficial'; c.style.marginTop = '10px';
      c.innerHTML = '<div class="txt"><small>BANCO OFICIAL</small> <strong>Estadísticas y falladas</strong> <span>hechas, acierto por tema, falladas y dudas para repasar</span></div><div class="circle-btn"><svg stroke-width="2.4" viewBox="0 0 24 24" fill="none" stroke-linecap="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></div>';
      c.addEventListener('click', window.abrirStatsOficial);
      ref.parentNode.insertBefore(c, ref.nextSibling);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montar); else montar();
})();
