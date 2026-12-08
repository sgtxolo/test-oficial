/* Cada negrita lleva color según lo que dice (nunca amarillo): azul plazo/cifra, verde autoridad, lila acción, naranja dato destacado.
   Si ya tiene en el temario un color que no es amarillo, se respeta. Negritas de palabras sueltas sin contenido (lectura errónea) se quitan. */
const VACIAS = new Set("de del la las el los un una unos unas y o u e en a al con por para que se su sus lo le les como no si sin sobre entre este esta estos estas dicho dicha tanto caso casos esas esos cada otro otros su ya mas ni pero sea sean esta este".split(" "));
const nk = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
function categoria(t) {
  const s = nk(t), w = s.match(/[a-z0-9]+/g) || [];
  if (/\b(\d+|un|una|dos|tres|cuatro|cinco|seis|diez|doce|quince|veinte|treinta|noventa|veinticuatro) (dias?|semanas?|mes(es)?|anos?|horas?|minutos)\b|\bplazo|\banual|\bmaximo|\bminimo|\bcada ano|\bantelacion|\b\d{2,}\b/.test(s)) return "n";
  if (/\b(comision|parlamento|consejo|agencia|estados? miembros?|guardia|director|autoridad(es)?|capitan|europol|eurojust|tribunal|secretaria|comite|funcionario)\b/.test(s)) return "v";
  if (/\b(podra|podran|debera|deberan|dispondran|velara|negara)\b/.test(s) || w.some(x => x.length > 4 && /(aran?|eran?|iran?|arse|irse|erse)$/.test(x) && !/^(fronteras|extran|manera|primer|tercer|caracter|lugar|particular|familiar|militar)/.test(x)) || /^(se )?[a-z]{3,}(ar|er|ir)\b/.test(w[0] || "")) return "p";
  return "o";
}
module.exports = function negritas(html) {
  let quitadas = 0; const cuenta = { n: 0, v: 0, p: 0, o: 0, suyo: 0 };
  /* bloque a bloque: se juntan las negritas seguidas */
  const out = html.replace(/(<(li|td|th|div)\b[^>]*>)((?:(?!<(?:li|td|th|div|ul|table|tr|h\d|details)\b|<\/(?:li|td|th|div|ul)>)[\s\S])*)/g, (todo, abre, tag, dentro) => {
    const R = [...dentro.matchAll(/<strong>([^<]*)<\/strong>/g)].map(m => ({ i: m.index, f: m.index + m[0].length, t: m[1] }));
    if (!R.length) return todo;
    const grupos = [];
    for (const r of R) { const g = grupos[grupos.length - 1]; if (g && dentro.slice(g[g.length - 1].f, r.i).replace(/<[^>]+>/g, "").trim() === "") g.push(r); else grupos.push([r]); }
    let res = "", ult = 0;
    for (const g of grupos) {
      const texto = g.map(r => r.t).join(" "), w = nk(texto).match(/[a-z0-9]+/g) || [];
      const rotulo = /^\s*(\d+[.)º]*|[a-zñ]\)|[ivx]+\)|art[.a-z]* \d+[^a-z]*)\s*$/i.test(texto);
      const vacia = !rotulo && w.every(x => VACIAS.has(x));
      const cat = rotulo || vacia ? null : categoria(texto);
      for (const r of g) {
        const antes = dentro.slice(0, r.i), b = antes.lastIndexOf("<b class="), fin = antes.lastIndexOf("</b>");
        const suyo = b > fin ? antes.slice(b + 10, b + 11) : "";
        res += dentro.slice(ult, r.i); ult = r.f;
        if (rotulo) res += "<strong>" + r.t + "</strong>";
        else if (vacia) { res += r.t; quitadas++; }
        else { const c = suyo && suyo !== "y" ? suyo : cat; cuenta[suyo && suyo !== "y" ? "suyo" : c]++; res += '<strong class="k k-' + c + '">' + r.t + "</strong>"; }
      }
    }
    return abre + res + dentro.slice(ult);
  });
  console.log("negritas", JSON.stringify(cuenta), "quitadas", quitadas);
  return out;
};
