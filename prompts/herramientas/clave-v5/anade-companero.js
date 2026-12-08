/* Datos del resumen de un compañero que faltaban, cada uno en su artículo. Solo los comprobados en el temario escaneado. Se puede repetir. */
const fs = require("fs"); const P = "repaso-t4-esquema-clave-nuevo.html"; let h = fs.readFileSync(P, "utf8");
const b = (c, t) => '<b class="' + c + '">' + t + "</b>";
const A = {
 41: ["El ciclo de política estratégica plurianual fija las prioridades para un período de " + b("n", "cinco años") + "."],
 43: [b("v", "La Agencia") + " proporciona a los funcionarios de enlace los locales necesarios en su sede y el apoyo adecuado."],
 50: ["La Agencia realiza análisis de riesgos " + b("o", "generales y específicos") + ", además del estratégico de cada " + b("n", "dos años") + "."],
 51: ["Los resultados de la evaluación de la vulnerabilidad y del mecanismo de evaluación de Schengen se comparten de manera " + b("o", "periódica, segura y puntual") + "."],
 52: ["Niveles de impacto según los incidentes: " + b("o", "bajo") + " (impacto insignificante), " + b("o", "medio") + " (moderado), " + b("o", "alto") + " (significativo) y " + b("o", "crítico") + " (temporal, cuando está en peligro el espacio Schengen y la Agencia debe intervenir)."],
 61: ["El perfil y el número de supervisores del retorno forzoso los decide el consejo de administración a propuesta del director ejecutivo."],
 75: ["El personal estatutario lleva el uniforme del cuerpo permanente; los enviados por los Estados, en comisión de servicios o en despliegues de corta duración, llevan " + b("o", "su propio uniforme") + ".", "Quien usa la fuerza tiene un " + b("o", "deber de precaución") + " en sus actividades operativas (anexo V)."],
 79: ["Personal estatutario contratado: " + b("n", "cinco años") + ", renovable una vez por otros " + b("n", "cinco años") + "; cualquier renovación posterior se considera por " + b("o", "tiempo indefinido") + "."],
 85: ["El agente de derechos fundamentales tiene un " + b("o", "adjunto") + ", nombrado por el consejo de administración a partir de una lista de al menos " + b("n", "tres") + " candidatos."],
 101: ["Un " + b("o", "grupo de trabajo conjunto") + " apoya al Comité de Ministros y hace el seguimiento de la aplicación del Tratado."],
 108: ["Los datos del registro solo se usan para: el " + b("o", "control de la protección de datos") + " y la " + b("o", "garantía de la seguridad de los datos") + "."]
};
let n = 0;
h = h.split(/(?=<h3>|<h2[ >]|<div class="qa" id="pyr")/).map(t => {
  const k = t.startsWith("<h3>") && +(t.match(/id="a(\d+)"/) || [])[1]; if (!A[k] || t.includes('class="comp"')) return t;
  n += A[k].length; return t.replace(/\s*$/, "") + '\n<ul class="comp">\n' + A[k].map(x => "<li>" + x + "</li>").join("\n") + "\n</ul>\n";
}).join("");
fs.writeFileSync(P, h); console.log("añadidos", n, "de", Object.values(A).flat().length);
