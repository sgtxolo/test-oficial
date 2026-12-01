require("./clave-protege.js");
/* Pasa a la parte IMPRESA del esquema clave del T11 el dato literal de las oficiales de academia (Serás, 29/11) que no estaba.
   Bloque <!--OFN-->…<!--/OFN--> al final de cada apartado (repetible). Quita esas preguntas del desplegable y las marca como «en el esquema».
   Amarillo = dato de refuerzo (academia); rojo <mark> solo si se repite en varias preguntas. Después: node prompts/herramientas/clave-enlazar-t11-t12.js 11
   Uso: node prompts/herramientas/clave-ofnuevas-t11.js */
const fs = require("fs"), path = require("path");
process.chdir(path.resolve(__dirname, "..", ".."));
// [apartado (<h2>/<h3> de la página), ids que cubre, línea]  ·  *x* amarillo · !x! rojo · {x} cifra/plazo · [x] órgano · ~x~ concepto
const L = [
 [45, "11-247", "Art. 2 · RD 179/2005, particularidad|Las misiones de ~carácter militar~ encomendadas a la Guardia Civil *se regirán por sus normas específicas*."],
 [45, "11-254 11-257", "Art. 3 bis · Principios de las medidas|a) *Evitar los riesgos*; b) !Evaluar los riesgos de imposible o muy difícil evitación!; sustituir los medios que entrañen más riesgos por otros de poco o ninguno; i) incorporar previsiones de seguridad y salud a los métodos de trabajo."],
 [47, "11-524 11-531", "Art. 9 · Formación|La prevención !se incorporará a los planes de formación continua!, centrada en las distintas funciones del personal y adaptada a la evolución de los riesgos."],
 [49, "11-541", "Art. 13.1 · Funciones generales de los órganos de prevención|*Diseñar, implantar y coordinar* los planes y programas de acción preventiva, evaluar los riesgos y establecer las medidas preventivas."],
 [2, "11-271", "Art. 9.1 · Categorías especiales|El solo consentimiento no basta para datos cuya finalidad principal sea identificar ~ideología, afiliación sindical, religión, orientación sexual, creencias u origen racial o étnico~ (no la nacionalidad)."],
 [2, "11-283", "Art. 4.2 · Datos inexactos no imputables al responsable|Entre ellos, los *obtenidos directamente del afectado* (la videovigilancia autorizada no es uno de los casos)."],
 [3, "11-292", "Art. 13.2 · Derecho de acceso|Se entiende otorgado con un sistema de acceso !remoto, directo y seguro! que garantice de modo permanente el acceso a la totalidad (no «confidencial»)."],
 [4, "11-302", "Art. 22.1 · Videovigilancia|Pueden tratar imágenes las personas *físicas o jurídicas, públicas o privadas*."],
 [4, "11-307", "Art. 22.3 · Videovigilancia y bloqueo|*No se aplica la obligación de bloqueo* del art. 32."],
 [4, "11-322", "Art. 20.1 c) · Información crediticia|El acreedor debe haber *informado al afectado en el contrato o al requerir el pago* de la posible inclusión, indicando los sistemas en que participa."],
 [5, "11-278", "Art. 32.1 · Rectificación o supresión|El responsable *está obligado a bloquear los datos*."],
 [5, "11-324", "Art. 32.2 · Bloqueo|Identificación y reserva de los datos impidiendo su tratamiento, !incluyendo su visualización! (no «excluyendo»), salvo para jueces, Ministerio Fiscal y Administraciones competentes."],
 [6, "11-315", "Art. 38.1 · Códigos de conducta|Son vinculantes *para quienes se adhieran* a ellos."],
 [8, "11-304 11-326", "Art. 54.3 · Directrices de los planes de auditoría|!De obligado cumplimiento para el sector o responsable al que se refiera el plan de auditoría!."],
 [9, "11-275 11-297", "Art. 70.1 · Sujetos al régimen sancionador|Responsables, encargados, representantes no establecidos en la UE, !entidades de certificación! y entidades de supervisión de códigos de conducta (*no el delegado de protección de datos*)."],
 [9, "11-291", "Art. 72.1 o) · Muy grave|*La resistencia u obstrucción* de la función inspectora de la autoridad de protección de datos."],
 [9, "11-314", "Art. 64.2 · Duración del procedimiento sancionador|Máximo {doce meses} desde el acuerdo de inicio."],
 [10, "11-290", "Art. 81.5 · Acceso a Internet|Atenderá la realidad específica de los ~entornos rurales~."],
 [10, "11-293", "Art. 94.3 · Datos facilitados siendo menor|El prestador los suprime sin dilación !por su simple solicitud!."],
 [10, "11-295", "Art. 89.2 · Sonidos y videovigilancia en el trabajo|*En ningún caso* en lugares de descanso o esparcimiento: vestuarios, aseos, comedores y análogos."],
 [10, "11-303", "Art. 87 · Dispositivos digitales de uso privado|El acceso requiere especificar los usos autorizados y garantías (*no autorización judicial*); se informa a los trabajadores."],
 [10, "11-327", "Art. 93 · Derecho al olvido en buscadores|Subsiste *aunque sea lícita la conservación* de la información en la web de origen y no se haya borrado."],
 [11, "11-286", "Disposición adicional sexta · Deudas excluidas|Principal inferior a {cincuenta euros}."],
 [15, "11-356", "Art. 6.2 · Interoperables con los registros de apoderamientos|Registros ~mercantiles, de la propiedad y de protocolos notariales~ (*no los civiles*)."],
 [16, "11-331", "Art. 13 e) · Derecho|A ser tratados *con respeto y deferencia* por autoridades y empleados públicos."],
 [16, "11-337", "Art. 22.2 · Suspensión del plazo (casos del texto)|Requerimiento a otra Administración; actuaciones complementarias del art. 87; recusación (*no la petición de un interesado*)."],
 [16, "11-348", "Art. 16.4 · Registros|Los documentos se cursan sin dilación *desde el registro en que se hubieran recibido* (no el «elegido por el interesado»)."],
 [16, "11-372", "Art. 16.5 · Originales|Se digitalizan y devuelven al interesado, *salvo* custodia por la Administración u otros supuestos."],
 [17, "11-329", "Art. 43.2 · Notificación electrónica rechazada|A los {diez días naturales} sin acceder a su contenido."],
 [17, "11-344", "Art. 48.1 · Anulables|*Cualquier infracción del ordenamiento jurídico, incluso la desviación de poder*."],
 [17, "11-382", "Art. 52.4 · Convalidación|La falta de autorización se convalida *con su otorgamiento por el órgano competente*."],
 [18, "11-347", "Art. 56.1 · Medidas provisionales|Principios de !proporcionalidad, efectividad y menor onerosidad!."],
 [19, "11-378", "Art. 74 · Cuestiones incidentales|No suspenden la tramitación, *salvo la recusación*."],
 [20, "11-334", "Art. 89.1 e) · Archivo sin propuesta de resolución|Cuando se concluya, en cualquier momento, que *ha prescrito la infracción*."],
 [20, "11-369", "Art. 94.4 · Desistimiento y renuncia|Se aceptan de plano salvo que terceros interesados insten la continuación en {diez días}."],
 [20, "11-376", "Art. 100.1 · Medios de ejecución forzosa|!Apremio sobre el patrimonio, ejecución subsidiaria, multa coercitiva y compulsión sobre las personas! (no «multa proporcional»)."],
 [22, "11-342", "Art. 125.1 d) · Revisión|Resolución dictada por *prevaricación, cohecho, violencia, maquinación fraudulenta* u otra conducta punible declarada en sentencia firme."],
 [27, "11-460", "Art. 13 · Suplencia|En las resoluciones se hace constar la suplencia, *el titular suplido y quien la ejerce efectivamente*."],
 [28, "11-406", "Art. 24 · Recusación|El recusado manifiesta al día siguiente *a su inmediato superior* (no «a cualquier superior»)."],
 [28, "11-412 11-436 11-446", "Art. 19.2 · Presidente|!Visa las actas y certificaciones! (redactar y autorizar las actas y expedir certificaciones es del Secretario)."],
 [28, "11-439 11-441", "Art. 19.4 · Secretario|!Voz pero sin voto, y con voz y voto si es miembro!; redacta y autoriza las actas y *expide las certificaciones* (visarlas no)."],
 [32, "11-447", "Art. 51.2 a) · Causa de resolución|Transcurso del plazo de vigencia *sin haberse acordado la prórroga*."],
 [32, "11-458", "Art. 53.1 · Tribunal de Cuentas|Dentro de los {tres meses} siguientes a la suscripción, convenios de más de {600.000 euros}."],
 [33, "11-423", "Art. 55.2 · Comprende la AGE|La Organización Central y la Territorial (según la pregunta, *no «la Periférica»*)."],
 [34, "11-396", "Art. 74 · Subdelegado del Gobierno|Nivel de ~Subdirector General~."],
 [38, "11-480", "Art. 3 a) · Publicidad activa también para|!Partidos políticos, organizaciones sindicales y organizaciones empresariales!."],
 [39, "11-470 11-519", "Art. 15.1 · Datos especialmente protegidos|Ideología, afiliación sindical, religión o creencias: !consentimiento expreso y por escrito! (salvo datos hechos públicos). Origen racial, salud, vida sexual, genéticos, biométricos o infracciones sin amonestación pública: consentimiento expreso o *norma con rango de ley*."],
 [39, "11-498", "Art. 18.1 c) · Inadmisión|Información que exija una *acción previa* de reelaboración (no «posterior»)."],
 [39, "11-507", "Art. 22.3 · Información ya publicada|La resolución *podrá limitarse a indicar cómo acceder* a ella."],
 [41, "11-468", "Art. 29.1 h) · Muy grave|*Prevalerse de la condición de alto cargo* para obtener un beneficio indebido."],
 [41, "11-474", "Art. 30 · Leves|Se sancionan con ~amonestación~."],
 [42, "11-478", "Art. 38.1 c) · Consejo de Transparencia|Informa !preceptivamente! (no «facultativamente») los proyectos normativos estatales que desarrollen la Ley."]
];
const fmt = t => { const [et, d] = t.split("|"); return "<strong>" + et + "</strong>: " + d
  .replace(/\*([^*]+)\*/g, '<b class="y">$1</b>').replace(/!([^!]+)!/g, "<mark>$1</mark>").replace(/\{([^}]+)\}/g, '<b class="n">$1</b>')
  .replace(/\[([^\]]+)\]/g, '<b class="v">$1</b>').replace(/~([^~]+)~/g, '<b class="o">$1</b>'); };
const PAG = "repaso-t11-esquema-clave-nuevo.html";
let h = fs.readFileSync(PAG, "utf8").replace(/\n?<!--OFN-->[\s\S]*?<!--\/OFN--><i><\/i>/g, "");
const ids = L.flatMap(x => x[1].split(" "));
if (new Set(ids).size !== ids.length) throw new Error("ids repetidos");
/* fuera del desplegable (y contador del resumen) */
h = h.replace(/<!--ENL-->[\s\S]*?<!--\/ENL-->/g, b => {
  if (!b.includes("<details")) return b;
  ids.forEach(id => { b = b.replace(new RegExp('<li data-q="' + id + '">[\\s\\S]*?</li>\\n?'), ""); });
  const n = (b.match(/<li data-q=/g) || []).length;
  return n ? b.replace(/de este apartado \(\d+\)/, "de este apartado (" + n + ")") : "";
});
const ini = h.indexOf('<button id="btnQ"');
const pos = [...h.slice(0, ini).matchAll(/<h[23][\s>]/g)].map(m => m.index);
const por = {}; L.forEach(x => (por[x[0]] = por[x[0]] || []).push(x));
Object.keys(por).map(Number).sort((a, b) => b - a).forEach(s => {
  const fin = s + 1 < pos.length ? pos[s + 1] : ini, trozo = h.slice(pos[s], fin);
  let c = trozo.indexOf("<!--ENL-->"); if (c < 0) c = trozo.search(/\n?(<!--[^>]*-->\s*)*$/);
  const bloque = "\n<!--OFN--><ul class=\"ofn\">\n" + por[s].map(x => '<li data-q="' + x[1].split(" ")[0] + '">' + fmt(x[2]) + "</li>").join("\n") + "\n</ul><!--/OFN--><i></i>";
  h = h.slice(0, pos[s]) + trozo.slice(0, c) + bloque + trozo.slice(c) + h.slice(fin);
});
fs.writeFileSync(PAG, h);
/* marcar como «en el esquema» */
const w = {}; const lee = f => new Function("window", fs.readFileSync(f, "utf8"))(w);
["clave-tests/t11-sec.js", "clave-tests/t11-esq.js"].forEach(lee);
const sec = w.CLAVE_SEC[11], esq = new Set(w.CLAVE_ESQ[11]);
L.forEach(x => x[1].split(" ").forEach(id => {
  esq.add(id);
  const h2 = [...h.slice(0, h.indexOf('<button id="btnQ"')).matchAll(/<h([23])[\s>]/g)].map(m => +m[1]);
  let p = x[0]; while (p > 0 && h2[p] !== 2) p--;
  sec.forEach((l, k) => { if (k !== x[0] && k !== p) { const i = l.indexOf(id); if (i >= 0) l.splice(i, 1); } });
  [x[0], p].forEach(k => { if (!sec[k].includes(id)) sec[k].push(id); });
}));
fs.writeFileSync("clave-tests/t11-sec.js", "(window.CLAVE_SEC=window.CLAVE_SEC||{})[11]=" + JSON.stringify(sec) + ";\n");
fs.writeFileSync("clave-tests/t11-esq.js", "(window.CLAVE_ESQ=window.CLAVE_ESQ||{})[11]=" + JSON.stringify([...esq]) + ";\n");
console.log("líneas " + L.length + " · preguntas cubiertas " + ids.length);
