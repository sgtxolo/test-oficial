/* Unifica los colores del Tema 4: una palabra o expresión tiene SIEMPRE el mismo color en todo el tema.
   Criterio del usuario (esquema de los arts. 106-107 retocado a mano):
   verde = autoridades y personas · lila = verbos (futuro y modales) · naranja = palabras clave de examen (1-4 palabras)
   azul = plazos y cifras de tiempo · amarillo = lo importante sin más · recuadro = no, sin perjuicio, incluida, además, mínimo, máximo…
   El diccionario sale de las marcas del temario (nada inventado) + estas reglas. */
const STOP = new Set("de la el los las del al en y o u e a que se su sus un una por con para lo le les como si sobre entre este esta estos estas dicho dicha tanto caso casos es son ser fue más muy".split(" "));
const norm0 = t => t.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim().replace(/^[\s,.;:()«»"]+|[\s,.;:()«»"]+$/g, "").toLowerCase();
/* se quitan artículos y preposiciones de los extremos: "los Estados miembros" y "Estados miembros" son la misma expresión */
const norm = t => { const w = norm0(t).split(" "); while (w.length && STOP.has(w[0])) w.shift(); while (w.length && STOP.has(w[w.length - 1])) w.pop(); return w.join(" "); };
const PRIO = ["v", "p", "n", "o", "y"];
/* verbos: futuro de 3.ª persona (-rá, -rán) y modales; siempre lila */
const VERBO = /^(?:\p{L}+r[aá]n?|\p{L}+r[aá]|puede[n]?|debe[n]?|podr[aá]n?|deber[aá]n?|será[n]?|estará[n]?)$/iu;
const NO_VERBO = new Set(["además", "acá", "allá", "ya", "está", "habrá", "mañana", "así", "aquí"]);
/* autoridades y personas */
const VERDES = ["consejo de administración", "comisión", "parlamento europeo", "parlamento", "consejo", "agencia", "estados miembros", "estado miembro", "director ejecutivo", "directores ejecutivos adjuntos", "directores ejecutivos", "ciudadanos", "ciudadano", "guardia de fronteras", "guardias de fronteras", "tribunal de justicia", "comité", "europol", "eurojust", "candidatos", "autoridades competentes", "autoridad competente", "funcionarios", "funcionario", "agentes"];
/* recuadros: conectores y limitadores (se pintan siempre) */
const CUADRO = ["sin perjuicio", "no", "ni", "incluida", "incluidas", "incluido", "incluidos", "además", "salvo", "excepto", "únicamente", "solamente", "mínimo", "máximo", "siempre que"];
const TIEMPO = /(?<![\p{L}\d])(?:\d+|un|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|quince|veinte|veintiún|treinta|cuarenta|sesenta|noventa)\s+(?:días|día|semanas|semana|meses|mes|años|año|horas|hora)(?:\s+(?:naturales|hábiles))?(?![\p{L}\d])/giu;
const VERBOS = /(?<![\p{L}\d])(?:\p{L}{3,}rán?|pueden?|deben?)(?![\p{L}\d])/giu;
const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/* "<b>1.</b> texto <b class="v">xx</b>" -> {t, c[], neg[]} */
function leer(html) {
  let t = "", c = [], neg = [];
  const re = /<b class="([nvpoy])">([\s\S]*?)<\/b>|<b>([\s\S]*?)<\/b>|([^<]+)|<[^>]+>/g; let m;
  while ((m = re.exec(html))) {
    const cls = m[1] || null, txt = (m[2] !== undefined ? m[2] : m[3] !== undefined ? m[3] : m[4]) || "";
    const plano = txt.replace(/<[^>]+>/g, "");
    for (const ch of plano) { t += ch; c.push(cls); neg.push(m[3] !== undefined ? 1 : 0); }
  }
  return { t, c, neg };
}
function escribir(s) {
  let out = "", i = 0; const n = s.t.length;
  while (i < n) {
    let j = i; while (j < n && s.c[j] === s.c[i] && s.neg[j] === s.neg[i] && !!s.q[j] === !!s.q[i]) j++;
    let x = s.t.slice(i, j);
    if (s.q[i]) x = '<span class="cua">' + x + "</span>";
    if (s.neg[i]) x = "<b>" + x + "</b>";
    out += s.c[i] ? '<b class="' + s.c[i] + '">' + x + "</b>" : x; i = j;
  }
  return out;
}
module.exports = function unifica(FR) {
  /* 1. cuenta de colores por expresión en todo el tema */
  const cuenta = new Map();
  const todas = {};
  for (const k of Object.keys(FR)) todas[k] = FR[k].map(leer);
  for (const k in todas) for (const s of todas[k]) {
    let i = 0;
    while (i < s.t.length) { if (!s.c[i]) { i++; continue; } let j = i; while (j < s.t.length && s.c[j] === s.c[i]) j++;
      const txt = s.t.slice(i, j), key = norm(txt), pal = key.split(" ");
      if (key.length >= 3 && pal.length <= 4 && !pal.every(w => STOP.has(w))) { const o = cuenta.get(key) || {}; o[s.c[i]] = (o[s.c[i]] || 0) + 1; cuenta.set(key, o); }
      i = j; }
  }
  /* 2. color de cada expresión: el no amarillo más repetido (si lo hay) y, si no, amarillo */
  const dic = new Map();
  for (const [key, o] of cuenta) {
    if (Object.values(o).reduce((a, b) => a + b, 0) < 2) continue;   /* una sola marca en todo el tema: no se extiende */
    let mejor = null, bn = 0;
    for (const c of PRIO.slice(0, 4)) if ((o[c] || 0) > bn) { bn = o[c]; mejor = c; }
    const pal = key.split(" ");
    if (VERBO.test(pal[0]) && !NO_VERBO.has(pal[0]) && pal.length <= 3 && /(?:á|án|rá|rán|ede|ede[n])$/i.test(pal[0])) mejor = "p";
    if (!mejor) { if (pal.length === 1 && key.length < 4 && !/^[A-ZÁÉÍÓÚ]{3}$/.test(key.toUpperCase())) continue; mejor = "y"; }
    dic.set(key, mejor);
  }
  for (const v of VERDES) dic.set(v, "v");
  /* naranja fijado por el usuario en su esquema retocado de los arts. 106-107 y en el de las sanciones (art. 5) */
  for (const o of ["mayoría de dos tercios", "mayoría cualificada", "mayoría absoluta", "unanimidad", "tres candidatos", "tres directores ejecutivos adjuntos", "totalmente independiente", "efectivas", "proporcionadas", "disuasorias", "último recurso", "legítima defensa", "mínimo", "máximo", "ejecutar el presupuesto"]) dic.set(o, "o");
  /* azul = plazos (retoque del usuario en 106-107: «plazo», «quince días naturales», «duración», «cinco años», «sola vez») */
  for (const n of ["plazo", "duración", "sola vez"]) dic.set(n, "n");
  dic.set("período", "y");
  if (process.env.TEMA && process.env.TEMA !== "4") {   /* otros temas: el azul es solo de plazos y cifras de tiempo y el lila solo de verbos; lo demás baja a amarillo */
    for (const [k, c] of [...dic]) {
      if (c === "n" && !/plazo|duraci|d[ií]as?|mes(?:es)?|años?|horas?|semanas?|sola vez|trimestre/.test(k)) dic.set(k, "y");
      if (c === "p" && !(VERBO.test(k.split(" ")[0]) || /^(?:puede|deb|podr)/.test(k))) dic.set(k, "y");
    }
    if (process.env.TEMA === "7") for (const k of ["tribunal constitucional", "pleno", "magistrado", "magistrados", "presidente del tribunal", "vicepresidente", "ministerio fiscal", "fiscal general del estado", "defensor del pueblo", "cortes generales", "congreso de los diputados", "senado", "consejo de estado", "consejo general del poder judicial", "gobierno", "abogado del estado", "letrado", "partes", "demandante", "rey", "juez", "jueces"]) dic.set(k, "v");
  }
  /* 3. se aplica a todas las apariciones, primero las expresiones largas */
  const claves = [...dic.keys()].filter(k => !STOP.has(k)).sort((a, b) => b.split(" ").length - a.split(" ").length || b.length - a.length);
  const reTerm = new Map(claves.map(k => [k, new RegExp("(?<![\\p{L}\\d])" + escRe(k).replace(/ /g, "\\s+") + "(?![\\p{L}\\d])", "giu")]));
  const cuadros = CUADRO.map(k => new RegExp("(?<![\\p{L}\\d])" + escRe(k).replace(/ /g, "\\s+") + "(?![\\p{L}\\d])", "giu"));
  const salida = {};
  for (const k in todas) salida[k] = todas[k].map(s => {
    const lock = new Array(s.t.length).fill(false);
    /* primero lo que tiene color propio (verde, lila, naranja, azul); el amarillo solo rellena lo que queda libre */
    for (const amarillo of [false, true]) for (const key of claves) { if ((dic.get(key) === "y") !== amarillo) continue; const re = reTerm.get(key); re.lastIndex = 0; let m;
      while ((m = re.exec(s.t))) { const a = m.index, b = a + m[0].length; if (!amarillo && lock.slice(a, b).some(Boolean)) continue; for (let i = a; i < b; i++) if (!lock[i]) { s.c[i] = dic.get(key); lock[i] = !amarillo || lock[i]; } } }
    /* cifras de tiempo: siempre azul */
    for (const m of s.t.matchAll(TIEMPO)) for (let i = m.index; i < m.index + m[0].length; i++) s.c[i] = "n";
    /* verbos (futuro y modales): siempre lila, salvo sobre verde o naranja */
    for (const m of s.t.matchAll(VERBOS)) for (let i = m.index; i < m.index + m[0].length; i++) if (!s.c[i] || s.c[i] === "y") s.c[i] = "p";
    s.q = new Array(s.t.length).fill(0);
    for (const re of cuadros) { re.lastIndex = 0; let m; while ((m = re.exec(s.t))) for (let i = m.index; i < m.index + m[0].length; i++) s.q[i] = 1; }
    return escribir(s);
  });
  if (process.env.DICT) for (const [k,c] of [...dic].sort()) console.log(c, k);
  console.log("expresiones con color fijo:", dic.size, "| verdes:", [...dic.values()].filter(c => c === "v").length, "| lila:", [...dic.values()].filter(c => c === "p").length, "| naranja:", [...dic.values()].filter(c => c === "o").length, "| azul:", [...dic.values()].filter(c => c === "n").length);
  return salida;
};
