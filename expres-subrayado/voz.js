/* 🎧 Narrado del temario subrayado: botón «Escuchar» dentro de la vista ampliada (zoom) de expres-subrayado.html.
   No lee la foto: cada recorte sabe qué artículo es, así que narra el texto de ese artículo (el del Exprés), con el estilo del
   Esquema clave: situación, aviso «esto ha caído en examen», apartado por apartado, «repito» con lo preguntado y mini repaso.
   Si se está viendo el artículo «Entero», también lee lo que el Exprés omite. Usa la voz del navegador (sin conexión). */
(function () {
  'use strict';
  var vis = document.getElementById('vis'); if (!vis) return;
  var items = [], pos = 0, jugando = false, gen = 0, clave = '', panel = null, wl = null, actual = null;
  var rate = 1, seguir = false;
  try { rate = +localStorage.getItem('exsub-voz-vel') || 1; seguir = localStorage.getItem('exsub-voz-seg') !== '0'; } catch (e) {}

  /* ---------- texto ---------- */
  function limpia(s) {
    return (s || '')
      .replace(/\(\s*(…|\.\.\.)\s*\)|\[\s*(…|\.\.\.)\s*\]|…/g, ' ')
      .replace(/([a-záéíóúñ])- ([a-záéíóúñ])/g, '$1$2')   // palabras partidas al final de línea
      .replace(/\bArts\.\s*/g, 'artículos ').replace(/\bArt\.\s*/g, 'Artículo ').replace(/\barts\.\s*/g, 'artículos ').replace(/\bart\.\s*/g, 'artículo ')
      .replace(/\bn\.º\s*/gi, 'número ').replace(/\bRgto\.\s*/g, 'Reglamento ').replace(/\bpág\.\s*/g, 'página ')
      .replace(/\bLO (?=\d)/g, 'Ley Orgánica ').replace(/\bRD (?=\d)/g, 'Real Decreto ').replace(/(\d+)\/(\d{4})/g, '$1 barra $2')
      .replace(/🎯\s*\d*\s*pregu[a-z]*\.?/g, '').replace(/[✱*➕✂️⏱🎯⚠️📌🔹▪•►▶]/gu, ' ').replace(/\s+([,.;:])/g, '$1').replace(/\s+/g, ' ').trim();
  }
  function conPunto(s) { return /[.!?:;]$/.test(s) ? s : s + '.'; }
  /* «1.» → «Apartado 1.», «a)» → «Letra a:» (al principio o detrás de un signo de puntuación) */
  function apartados(s) {
    return s.replace(/(^|[.:;]\s+)(?:Apartado )?(\d{1,2})\.\s+(?=[A-ZÁÉÍÓÚÑ«“"(¿])/g, '$1Apartado $2. ')
      .replace(/(^|[.:;,]\s*(?:y |o )?)([a-hñj-uw-z]|i{1,3}|iv|vi{0,3}|ix)\)\s*/g, '$1Letra $2: ')
      .replace(/(Artículo \d+(?: (?:bis|ter|quater|quinquies))?\. )(\d{1,2})\. /, '$1Apartado $2. ');
  }
  function unicos(a) { var v = {}; return a.filter(function (x) { var k = x.toLowerCase(); if (!x || v[k]) return false; v[k] = 1; return true; }); }
  function listaDe(a) { return a.map(function (x) { return x.replace(/[.,;:]+$/, ''); }).join('; '); }
  function respuestas(nodo, entero, soloOficial) {
    return unicos([].slice.call(nodo.querySelectorAll('mark.m-resp')).filter(function (m) {
      if (m.classList.contains('ex-q') || (!entero && m.closest('.ex-plg-t'))) return false;
      var ids = (m.getAttribute('data-q') || '').split(',').filter(Boolean);
      return !soloOficial || ids.some(function (i) { return !/-ia-/.test(i); });
    }).map(function (m) { return limpia(m.textContent); }));
  }
  function marcados_(nodo, entero, clase) {
    return unicos([].slice.call(nodo.querySelectorAll('mark.m-' + clase)).filter(function (m) { return entero || !m.closest('.ex-plg-t'); })
      .map(function (m) { return limpia(m.textContent).replace(/^[\s,.;:()]+|[\s,.;:()]+$/g, ''); })).filter(function (x) { return x.length > 3; });
  }
  /* una lista «Letra a: …; Letra b: …» seguida desde la a se anuncia con su número de elementos */
  function enumera(s) {
    var l = s.match(/Letra [a-z]:/g) || []; if (l.length < 3 || l.some(function (x, i) { return x.charAt(6) !== 'abcdefgh'.charAt(i); })) return s;
    return s.replace('Letra a:', 'Son ' + l.length + '. Letra a:');
  }
  /* cuando se cita otro artículo de la misma norma, se cuenta de qué trata (título de su ficha en el Exprés) */
  function citados(t, p, mios, txt) {
    var o = [];
    unicos((txt.match(/artículo \d+(?: bis| ter| quater)?(?! de la (?:Constitución|Ley)| del (?!presente))/gi) || [])).slice(0, 2).forEach(function (c) {
      var n = norma_(c.replace(/artículo /i, '')); if (mios.indexOf(n) >= 0) return;
      var l = localiza(t, { nombre: String(p.nombre).split(' · ')[0] + ' · Artículo ' + n, fx: p.fx }); if (l.fx.length !== 1) return;
      var d = document.createElement('div'); d.innerHTML = fichaExpres(t, { fx: l.fx[0] }) || ''; var h = d.querySelector('.ex-fh'); if (!h) return;
      [].forEach.call(h.querySelectorAll('span'), function (x) { x.remove(); });
      var partes = h.textContent.split('—'); if (partes.length < 2 || numeros(partes[0]).length !== 1) return;
      o.push('El artículo ' + n + ', que se cita aquí, trata de: ' + conPunto(limpia(partes[1].replace(/·\s*R\d+/g, ''))));
    });
    return o;
  }
  /* excepciones: la frase que empieza por «salvo», «excepto»… es la trampa típica */
  function excepciones(s) { return unicos((s.match(/\b(salvo|excepto|a excepción de|en ningún caso)\b[^.;:]{3,140}/gi) || [])).slice(0, 2); }

  function parrafos(nodo) {
    var ps = [].slice.call(nodo.querySelectorAll('.ex-fb > *'));
    return ps.length ? ps : [].slice.call(nodo.querySelectorAll('.ex-fb'));
  }
  function textoDe(el, entero) {
    var c = el.cloneNode(true);
    [].forEach.call(c.querySelectorAll('.ex-sello,.ex-p,.ex-q,.head-sellos,button,style,script' + (entero ? '' : ',.ex-plg')), function (x) { x.remove(); });
    [].forEach.call(c.querySelectorAll('tr,li,br,div,h4,h5'), function (x) { x.appendChild(document.createTextNode('. ')); });
    [].forEach.call(c.querySelectorAll('td,th'), function (x) { x.appendChild(document.createTextNode(', ')); });
    return limpia(c.textContent).replace(/([.,;:])\s*(?:[.,]\s*)+/g, '$1 ').trim();
  }
  /* ---------- localizar el artículo en el Exprés ---------- */
  var SUF = '(?:\\s?(?:bis|ter|quater|quáter|quinquies|sexies|septies|octies))?';
  var ORD = ['primero', 'segundo', 'tercero', 'cuarto', 'quinto', 'sexto', 'séptimo', 'octavo', 'noveno', 'décimo'];
  var ART1 = new RegExp('^\\s*(?:(?:R\\d+|EXOF|EX|✱)\\s*)*Art(?:ículo|\\.)\\s*(\\d+' + SUF + ')', 'i');
  var IDX = {};
  function norma_(n) { return n.replace(/\s/g, '').toLowerCase().replace('quáter', 'quater'); }
  /* números de artículo de un título: «Artículos 11, 12 y 13», «Artículo 8 bis y artículo 9», «Arts. 5 a 9», «Artículo tercero» */
  function numeros(s) {
    var o = [], re = new RegExp('(?:art[íi]culos?|arts?\\.)\\s*((?:\\d+' + SUF + '(?:\\.\\d+)?(?:\\s*(?:,|y|a|e|-|–)\\s*(?=\\d))?)+)', 'gi'), m;
    while ((m = re.exec(s))) {
      var ant = null, a = m[1].split(/\s*(,|\by\b|\be\b|-|–|\ba\b)\s*/);
      for (var i = 0; i < a.length; i++) {
        var n = a[i].match(new RegExp('^\\d+' + SUF, 'i')); if (!n) continue; var v = norma_(n[0]);
        if (ant !== null && /^(a|-|–)$/.test(a[i - 1]) && +v - ant < 40) for (var k = ant + 1; k < +v; k++) o.push(String(k));
        o.push(v); ant = /^\d+$/.test(v) ? +v : null;
      }
    }
    var or = s.match(new RegExp('art[íi]culo\\s+(' + ORD.join('|') + ')', 'i')); if (or) o.push(String(ORD.indexOf(or[1].toLowerCase()) + 1));
    return o;
  }
  /* a qué artículo pertenece cada párrafo («Art. 8.» o, en algunas leyes, «16.1.»); null si no lo dice */
  function marcas(ps) {
    var SELLO = '(?:(?:R\\d+|EXOF|EX|✱)\\s*)*', PUNTO = new RegExp('^\\s*' + SELLO + '(?:\\(…\\)\\s*)?(\\d+' + SUF + ')\\.\\d+\\.'), txt = ps.map(function (x) { return x.textContent; });
    var punteado = txt.filter(function (x) { return PUNTO.test(x); }).length >= 2;
    return txt.map(function (x) {
      var m = x.match(ART1) || (punteado && (x.match(PUNTO) || x.match(new RegExp('^\\s*' + SELLO + '(?:\\(…\\)\\s*)?(\\d{2,}' + SUF + ')\\.\\s'))));
      return m ? norma_(m[1]) : null;
    });
  }
  function indice(t) {
    if (IDX[t]) return IDX[t]; var html = ((window.EXPRES_T || {})[t] || {}).html; if (!html) return null;
    var fichas = [], cortes = [];
    html.split(/<div class="ex-ficha(?: ex-of)?">/).forEach(function (s, i) {
      if (i) {
        var d = document.createElement('div'); d.innerHTML = fichaExpres(t, { fx: i - 1 }) || '';
        var h = d.querySelector('.ex-fh'), cab = h ? h.textContent : '', ps = marcas([].slice.call(d.querySelectorAll('.ex-fb > p'))).filter(Boolean);
        fichas[i - 1] = { cab: numeros(cab.split('—')[0].split(' · ')[0]), ps: ps };
      }
      (s.match(/<div class="bloque-titulo">[\s\S]*?<\/div>/g) || []).forEach(function (b) { var n = b.replace(/<[^>]+>/g, '').match(/\d+\/\d{4}/); if (n) cortes.push({ fx: i, n: n[0] }); });
    });
    return (IDX[t] = { fichas: fichas, cortes: cortes });
  }
  /* fichas del Exprés que hablan de los artículos de este recorte, buscando solo dentro de su norma */
  function localiza(t, p) {
    var ix = indice(t); if (!ix) return { nums: [], fx: [] };
    var partes = String(p.nombre || '').split(' · '), nums = numeros(partes[partes.length - 1]);
    function tiene(i, n) { var x = ix.fichas[i]; return !!x && (x.cab.indexOf(n) >= 0 || x.ps.indexOf(n) >= 0); }
    var propio = p.fx !== undefined && ix.fichas[p.fx];
    if (!nums.length) return { nums: nums, fx: propio ? [p.fx] : [] };
    if (propio && nums.every(function (n) { return tiene(p.fx, n); })) return { nums: nums, fx: [p.fx] };
    var desde = null, hasta = null, ley = String(p.nombre).match(/\d+\/\d{4}/);
    if (ley) ix.cortes.forEach(function (c, k) {
      if (c.n !== ley[0] || desde !== null) return; desde = c.fx;
      for (var j = k + 1; j < ix.cortes.length; j++) if (ix.cortes[j].n !== ley[0]) { hasta = ix.cortes[j].fx; break; }
      if (hasta === null) hasta = ix.fichas.length;
    });
    if (desde === null || desde >= hasta) {
      var v = D[t].piezas.filter(function (q) { return q.fx !== undefined && q.nombre.split(' · ')[0] === partes[0]; }).map(function (q) { return q.fx; });
      if (v.length) { desde = Math.max(0, Math.min.apply(null, v) - 3); hasta = Math.max.apply(null, v) + 4; }
    }
    var res = [];
    if (desde !== null) nums.forEach(function (n) {
      var c = []; for (var i = desde; i < hasta; i++) if (tiene(i, n)) c.push(i);
      if (p.fx !== undefined) c.sort(function (a, b) { return Math.abs(a - p.fx) - Math.abs(b - p.fx); });
      if (c.length && res.indexOf(c[0]) < 0) res.push(c[0]);
    });
    res.sort(function (a, b) { return a - b; });
    /* ficha enlazada sin números en su título ni en sus párrafos (protocolos, preámbulos…): vale la enlazada */
    if (!res.length && propio && !ix.fichas[p.fx].cab.length && !ix.fichas[p.fx].ps.length) res = [p.fx];
    return { nums: nums, fx: res };
  }
  function guion(t, p, entero) {
    var mano = ((window.VOZ_G || {})[t] || {})[p.id];
    if (mano) return mano.map(function (s) { return { t: s.replace(/^Situaci[oó]n:s*([a-záéíóúñ])/, function (m, c) { return c.toUpperCase(); }), lit: true }; });
    var o = [], m = p.m || {}, partes = String(p.nombre || '').split(' · '), norma = limpia(partes.length > 1 ? partes[0] : ''), art = limpia(partes[partes.length - 1] || '');
    function di(s, lit) { s = limpia(s); if (s) o.push({ t: s, lit: !!lit }); }
    var donde = { nums: [], fx: [] }; try { donde = localiza(t, p); } catch (e) {}
    var fichas = donde.fx.map(function (i) { var d = document.createElement('div'); d.innerHTML = fichaExpres(t, { fx: i }) || ''; return d.firstChild; }).filter(Boolean);
    var cab = fichas.length === 1 && fichas[0].querySelector('.ex-fh'), tit = '';
    if (cab) { var c = cab.cloneNode(true); [].forEach.call(c.querySelectorAll('span'), function (x) { if (/sello|ex-p|head/.test(x.className)) x.remove(); }); var mm = c.textContent.split('—'); if (mm.length > 1) tit = limpia(mm.slice(1).join(', ').replace(/·\s*R\d+/g, '')); }
    di((norma ? norma + ', ' : '') + conPunto(art) + (tit ? ' Trata sobre: ' + conPunto(tit) : ''));
    if (m.exof) di('Atención: esto ha caído en examen oficial. Presta máxima atención.');
    else if (m.ex) di('Esto ha caído en preguntas de examen. Presta atención.');
    else if (m.ast) di('Este artículo está marcado como importante.');
    if ((m.r || []).length) di('Además entra en ' + (m.r.length > 1 ? 'las reglas R ' + m.r.join(' y R ') : 'la regla R ' + m.r[0]) + ' del bloque Recuerda.');

    var oficiales = [], todas = [], leido = 0;
    var ps = [], vistos = {};
    fichas.forEach(function (f) {
      var lista = parrafos(f), de = marcas(lista), ahora = null, marcados = lista.map(function (el, i) { if (de[i]) ahora = de[i]; return { el: el, a: ahora }; });
      /* ficha compartida por varios artículos: solo los párrafos de los artículos de este recorte */
      if (donde.nums.length && marcados.some(function (x) { return x.a; })) {
        var cabn = numeros((f.querySelector('.ex-fh') || f).textContent.split('—')[0]);
        marcados = marcados.filter(function (x) { return donde.nums.indexOf(x.a || cabn[0]) >= 0; });
      }
      ps = ps.concat(marcados.map(function (x) { return x.el; }));
    });
    /* si el Exprés lo omite casi todo, se lee el artículo completo */
    if (!entero && ps.map(function (el) { return textoDe(el, false); }).join('').replace(/[^a-záéíóúñ]/gi, '').length < 40) entero = true;
    ps.forEach(function (el) {
      var txt = textoDe(el, entero); if (txt.replace(/[^a-záéíóúñ0-9]/gi, '').length < 3) return;
      var of = respuestas(el, entero, true), ex = (el.getAttribute('data-ex') || '');
      if (of.length || /EXOF/.test(ex)) di('Ojo, esto que viene ha caído en examen.');
      else if (/\*/.test(ex)) di('Esta parte es importante.');
      di(conPunto(enumera(apartados(txt)).replace(/(^|[.:] )Apartado ([2-9]|\d{2})\./g, '$1Pasamos al apartado $2.')), true); leido++;
      if (of.length) di('Repito, porque lo han preguntado en examen oficial: ' + conPunto(listaDe(of.slice(0, 5))));
      var ec = excepciones(txt); if (ec.length) di('Atención, trampa con la excepción: ' + conPunto(listaDe(ec)));
      var pl = marcados_(el, entero, 'plazo').filter(function (x) { return /\d|\b(horas?|d[ií]as?|semanas?|mes(es)?|años?|plazo|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|quince|veinte|treinta)\b/i.test(x); });if (pl.length) di('Fíjate en los plazos y cifras: ' + conPunto(listaDe(pl.slice(0, 5))));
      citados(t, p, donde.nums, txt).forEach(function (c) { if (!vistos[c]) { vistos[c] = 1; di(c); } });
      oficiales = oficiales.concat(of); todas = todas.concat(respuestas(el, entero, false));
    });
    if (!leido) {
      var cu = [], oc = ((window.VOZ_T || {})[t] || {})[p.id];
      try { cu = (C[t] || {})[p.id] || []; } catch (e) {}
      if (oc) {
        /* el Exprés no trae este artículo: se lee el texto reconocido de la propia foto de tu temario (voz-texto-tN.js) */
        di('Te leo este artículo tal y como viene en tu temario.');
        oc.split('\n').forEach(function (par) { var s = limpia(par); if (s.replace(/[^a-záéíóúñ0-9]/gi, '').length > 2) di(conPunto(enumera(apartados(s))), true); }); leido++;
      } else if (cu.length) {
        di('De este artículo no tengo el texto en el Exprés, así que te leo su cuadro de esquema.');
        cu.forEach(function (x) { var d = document.createElement('div'); d.innerHTML = x.h; var s = textoDe(d, true); if (s) di(conPunto(s), true); });
      } else di('De este artículo todavía no tengo texto para narrar. Léelo en la imagen.');
    }
    var rep = unicos(oficiales.concat(todas)).slice(0, 6);
    if (rep.length) di('Mini repaso. Quédate con esto: ' + conPunto(listaDe(rep)));
    return o;
  }

  /* ---------- voz ---------- */
  function troceo(t) {
    var fr = t.match(/[^.!?;:,]+[.!?;:,]*\s*/g) || [t], out = [], cur = '';
    fr.forEach(function (x) { if ((cur + x).length > 170 && cur) { out.push(cur); cur = x; } else { cur += x; if (cur.length > 90 && /[.!?;:]\s*$/.test(cur)) { out.push(cur); cur = ''; } } });
    if (cur.trim()) out.push(cur); return out;
  }
  function vozGenero(){ try { return localStorage.getItem('voz-genero') === 'm' ? 'm' : 'f'; } catch (e) { return 'f'; } }
  function vozElegida() {
    var todas = (speechSynthesis.getVoices() || []).filter(function (x) { return /^es/i.test(x.lang); }); if (!todas.length) return null;
    var M = /jorge|juan|diego|pablo|carlos|enrique|raul|raúl|tomas|tomás|jose|josé|fernando|antonio|miguel|alvaro|álvaro|luciano|male|hombre/i, h = vozGenero() === 'm';
    var pool = todas.filter(function (x) { return M.test(x.name) === h; }); if (!pool.length) pool = todas;
    var es = pool.filter(function (x) { return /es[-_]ES/i.test(x.lang); }); if (es.length) pool = es;
    var f = pool.filter(function (x) { return /premium|enhanced|mejorada|neural|natural/i.test(x.name); })[0];
    return f || pool[0];
  }
  try { speechSynthesis.getVoices(); speechSynthesis.addEventListener && speechSynthesis.addEventListener('voiceschanged', function () { speechSynthesis.getVoices(); }); } catch (e) {}
  function vozEs() { return vozElegida(); }
  function parar() { gen++; try { speechSynthesis.cancel(); } catch (e) {} }
  function pideWake() { try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then(function (l) { wl = l; }).catch(function () {}); } catch (e) {} }
  function sueltaWake() { try { if (wl) wl.release(); } catch (e) {} wl = null; }
  /* la foto no se puede resaltar: se va desplazando sola al ritmo de la lectura */
  function desplaza(frac) {
    var L = document.getElementById('lienzo'); if (!L) return; var max = L.scrollHeight - L.clientHeight; if (max <= 0) return;
    L.scrollTo({ top: Math.max(0, Math.min(max, frac * L.scrollHeight - L.clientHeight * .35)), behavior: 'smooth' });
  }
  function avance(i, trozo) {
    var tot = 0, ya = 0; items.forEach(function (x, k) { if (!x.lit) return; tot += x.t.length; if (k < i) ya += x.t.length; });
    return tot ? (ya + (items[i].lit ? trozo : 0)) / tot : 0;
  }
  /* Narración: TODOS los trozos del artículo se encolan de golpe y el motor los dice uno tras otro (encadenar cada trozo al aviso de fin del anterior fallaba en el móvil:
     se cortaba, no arrancaba o repetía frases). La posición (pos) y el desplazamiento de la foto se actualizan con el aviso de INICIO de cada trozo.
     enCurso: si ya está sonando este artículo, una llamada repetida a hablar() no lo reinicia. */
  var enCurso = null, ig = 0, cola = [];
  function finArticulo() {
    enCurso = null; cola = [];
    if (seguir && vi < vlista.length - 1) { pos = 0; var sig_ = vis.querySelector('.bar.abajo [data-v=">"]'); if (sig_) { sig_.click(); return; } }
    jugando = false; pos = 0; sueltaWake(); pinta();
  }
  function hablar() {
    if (jugando && enCurso && enCurso === clave + '|' + ig) return;
    parar(); if (!jugando) return pinta();
    if (!items.length) { jugando = false; pos = 0; sueltaWake(); pinta(); if (window.VOZ_T && VOZ_T[tema] && !cargando[tema]) aviso('No hay texto para narrar este artículo'); return; }
    if (pos >= items.length) return finArticulo();
    var mi = gen, trozos = [], k, j, ps, ya;
    enCurso = clave + '|' + ig; pinta();
    for (k = pos; k < items.length; k++) { ps = troceo(items[k].t); ya = 0; for (j = 0; j < ps.length; j++) { trozos.push({ k: k, t: ps[j], ya: ya }); ya += ps[j].length; } }
    if (!trozos.length) return finArticulo();
    /* cancel() y speak() seguidos hacen que el navegador se «coma» la locución: se espera un instante y se reanuda el motor */
    setTimeout(function () {
      if (mi !== gen) return;
      try { speechSynthesis.resume(); } catch (e) {}
      var v = vozEs(); cola = [];
      trozos.forEach(function (x, n) {
        var u = new SpeechSynthesisUtterance(x.t); u.lang = 'es-ES'; u.rate = rate; if (v) u.voice = v;
        u.onstart = function () { if (mi !== gen) return; if (pos !== x.k) { pos = x.k; pinta(); } if (items[x.k] && items[x.k].lit) desplaza(avance(x.k, x.ya)); };
        if (n === trozos.length - 1) {
          var fin = false, acaba = function () { if (fin || mi !== gen) return; fin = true; finArticulo(); };
          u.onend = acaba; u.onerror = function (e) { if (e.error !== 'canceled' && e.error !== 'interrupted') acaba(); };
        } else {
          u.onerror = function (e) { if (mi === gen && e.error === 'not-allowed') { jugando = false; parar(); sueltaWake(); enCurso = null; pinta(); aviso('El navegador ha bloqueado la voz: pulsa Escuchar otra vez'); } };
        }
        cola.push(u);   // se guarda la referencia: algunos navegadores pierden los avisos si se libera
        speechSynthesis.speak(u);
      });
    }, 150);
  }

  /* ---------- panel ---------- */
  /* texto reconocido de las fotos (voz-texto-tN.js): se carga al abrir el zoom de un tema y, al llegar, se rehace el guion */
  var cargando = {};
  function cargaTexto(t) {
    var V = window.VOZ_T = window.VOZ_T || {}; if (V[t] || cargando[t]) return; cargando[t] = 1;
    var s = document.createElement('script'), fin = function () { cargando[t] = 0; V[t] = V[t] || {}; clave = ''; if (!vis.classList.contains('oculto')) { if (prepara() && jugando) hablar(); else pinta(); } };
    s.src = 'expres-subrayado/voz-texto-t' + t + '.js'; s.onload = fin; s.onerror = fin; document.head.appendChild(s);
  }
  function prepara() {
    var p = D[tema].piezas.filter(function (x) { return x.id === vlista[vi]; })[0]; if (!p) return false;
    cargaTexto(tema);
    var ent = !p.imgr; try { ent = entera(p) || !!st.vizEnt; } catch (e) {}
    var k = tema + '/' + p.id + '/' + (ent ? 'e' : 'r'); if (k === clave) return false;
    clave = k; ig++; enCurso = null; items = guion(tema, p, ent && !!p.imgr); pos = 0; return true;
  }
  function pinta() {
    if (!panel) return;
    panel.querySelector('[data-voz="play"]').textContent = jugando ? '⏸ Pausa' : '▶ Escuchar';

    panel.querySelector('.vz-n').textContent = items.length && (jugando || pos) ? Math.min(pos + 1, items.length) + '/' + items.length : '';
    panel.classList.toggle('on', jugando || pos > 0);
    panel.querySelector('[data-voz="seg"]').classList.toggle('on', seguir);
    var vb = panel.querySelector('[data-voz="ver"]'); vb.textContent = nueva ? '⟳ Actualizar' : 'v' + VERSION; vb.classList.toggle('on', !!nueva);
  }
  function crea() {
    panel = document.createElement('div'); panel.id = 'vz';
    panel.innerHTML = '<div class="vz-b"><button class="vz-play" data-voz="play">▶ Escuchar</button><button data-voz="ant" title="Frase anterior">⏪</button><button data-voz="sig" title="Frase siguiente">⏩</button>'
      + '<button data-voz="top" title="Ir al principio del tema">⏮⏮ Inicio</button><button data-voz="prev" title="Volver al artículo anterior">⏮ Artículo</button><button data-voz="ini" title="Empezar este artículo de nuevo">⟲</button><button data-voz="art" title="Pasar al artículo siguiente">Artículo ⏭</button><select title="Velocidad">' + [0.85, 1, 1.1, 1.25, 1.4].map(function (v) { return '<option value="' + v + '"' + (v === rate ? ' selected' : '') + '>' + String(v).replace('.', ',') + '×</option>'; }).join('') + '</select><select data-voz="gen" title="Voz"><option value="f">👩 Mujer</option><option value="m">👨 Hombre</option></select>'
      + '<button data-voz="seg" title="Al terminar, pasa al artículo siguiente y sigue narrando">Seguido</button><span class="vz-n"></span><button class="vz-ver" data-voz="ver" title="Versión de la app">v</button></div>';
    panel.addEventListener('click', function (e) {
      e.stopPropagation(); var b = e.target.closest('[data-voz]'); if (!b) return; var x = b.getAttribute('data-voz'); if (x !== 'gen' && x !== 'ver' && x !== 'seg') enCurso = null;   /* una orden tuya sí reinicia el apartado */
      if (!('speechSynthesis' in window)) { alert('Este navegador no tiene voz.'); return; }
      if (x === 'gen') return;
      if (x === 'ver') { if (nueva) location.reload(); return; }
      if (x === 'seg') { seguir = !seguir; try { localStorage.setItem('exsub-voz-seg', seguir ? '1' : '0'); } catch (er) {} return pinta(); }
      if (x === 'top' || x === 'art' || x === 'prev') {
        var ya = jugando; parar();
        if (x === 'top') { vi = 0; } else if (x === 'prev') { if (vi > 0) vi--; else { aviso('Es el primer artículo'); return pinta(); } } else if (vi < vlista.length - 1) { vi++; } else { aviso('Es el último artículo'); return pinta(); }
        zoom = 1; clave = ''; pos = 0; jugando = ya; pintaVisor(); return;
      }
      var s_ = vis.querySelector('.ptabs [data-v="ms"]'); if (x === 'play' && !jugando && s_ && !s_.classList.contains('on')) s_.click();
      prepara();
      if (x === 'play') { jugando = !jugando; if (jugando) { pideWake(); return hablar(); } parar(); sueltaWake(); return pinta(); }
      if (x === 'ant') pos = Math.max(0, pos - 1); if (x === 'sig') pos = Math.min(items.length - 1, pos + 1); if (x === 'ini') pos = 0;
      if (jugando) hablar(); else pinta();
    });
    var sg = panel.querySelector('select[data-voz="gen"]'); sg.value = vozGenero(); sg.onchange = function () { enCurso = null; try { localStorage.setItem('voz-genero', this.value); } catch (e) {} if (jugando) hablar(); };
    panel.querySelector('select').onchange = function () { enCurso = null; rate = parseFloat(this.value) || 1; try { localStorage.setItem('exsub-voz-vel', rate); } catch (e) {} if (jugando) hablar(); };
    panel.addEventListener('touchstart', function (e) { e.stopPropagation(); }, { passive: true });
    panel.addEventListener('touchend', function (e) { e.stopPropagation(); }, { passive: true });
  }
  /* la vista ampliada se vuelve a pintar entera con cada cambio: se recoloca el panel y, si cambió el artículo, se narra el nuevo */
  /* un segundo toque rápido (el gesto de «doble toque para ampliar») no debe pulsar nada de la vista recién abierta */
  var abierto = 0, estaba = false;
  ['click', 'dblclick'].forEach(function (ev) { window.addEventListener(ev, function (e) { if (estaba && Date.now() - abierto < 500 && vis.contains(e.target)) { e.stopPropagation(); e.preventDefault(); } }, true); });
  /* versión a la vista: si en internet hay una más nueva, se ofrece actualizar */
  var VERSION = 980, nueva = 0;
  function compruebaVersion() {
    if (location.protocol === 'file:' || !window.fetch) return;
    fetch('service-worker.js?v=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.text(); }).then(function (s) { var m = s.match(/oposicion-cache-v(\d+)/); if (m && +m[1] > VERSION) { nueva = +m[1]; pinta(); } }).catch(function () {});
  }
  function revisa() {
    var ahora = !vis.classList.contains('oculto'); if (ahora && !estaba) { abierto = Date.now(); compruebaVersion(); } estaba = ahora;
    if (vis.classList.contains('oculto')) { enCurso = null; if (jugando || clave) { jugando = false; parar(); sueltaWake(); clave = ''; items = []; pos = 0; } return; }
    var abajo = vis.querySelector('.bar.abajo'); if (!abajo) return;
    if (!panel) crea();
    if (panel.parentNode !== vis) vis.insertBefore(panel, abajo);
    if (clave && prepara() && jugando) hablar(); else pinta();
  }
  new MutationObserver(function (ms) { if (ms.some(function (m) { return !panel || !panel.contains(m.target); })) revisa(); }).observe(vis, { childList: true, attributes: true, attributeFilter: ['class'] });
  window.addEventListener('pagehide', parar);

  var css = document.createElement('style');
  css.textContent = '#vz .vz-b button,#vz .vz-b select{white-space:nowrap}@media (max-width:520px){#vz .vz-b{flex-wrap:wrap!important;gap:4px!important}#vz button,#vz select{padding:5px 6px!important;font-size:13px!important}#vz .vz-play{min-width:92px!important}#vz .vz-n{display:none}}'
    + '#vz .vz-ver{font-size:10px!important;opacity:.7;padding:2px 3px!important;border:0!important}#vz .vz-ver.on{font-size:13px!important;opacity:1}'
    + '#vz{flex:none;border-top:1px solid var(--borde);background:var(--panel);padding:5px 8px}'
    + '#vz .vz-b{display:flex;gap:5px;align-items:center;flex-wrap:wrap;justify-content:center}'
    + '#vz button,#vz select{font:inherit;font-size:14px;padding:6px 10px;border-radius:9px;border:1.5px solid var(--borde);background:var(--panel);color:inherit;cursor:pointer}'
    + '#vz .vz-play{background:#14532d;border-color:#14532d;color:#fff;font-weight:700;min-width:112px}#vz button.on{background:#2563eb;border-color:#2563eb;color:#fff}'
    + '#vz .vz-n{font-size:12px;color:var(--gris)}'
    + '@media (orientation:landscape) and (max-height:560px){#vz{padding:2px 6px}#vz.on .vz-tx{display:none}#vz button,#vz select{padding:3px 9px;font-size:13px}}'
    + '@media print{#vz{display:none!important}}';
  document.head.appendChild(css);
  window.VozSub = { guion: guion, localiza: localiza };
  revisa();
})();
