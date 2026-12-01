require("./clave-protege.js");
/* Pasa a la parte IMPRESA del esquema clave del T2 el dato literal de las oficiales de academia (Serás, 26-28/11) que no estaba.
   Bloque <!--OFN-->…<!--/OFN--> al final de cada apartado (repetible). Quita esas preguntas del desplegable y las marca como «en el esquema».
   Amarillo = dato de refuerzo (academia); rojo <mark> solo si se repite en varias preguntas. Después: node prompts/herramientas/clave-enlazar-t2-t6.js 2
   Uso: node prompts/herramientas/clave-ofnuevas-t2.js */
const fs = require("fs"), path = require("path");
process.chdir(path.resolve(__dirname, "..", ".."));
// [apartado (<h2>/<h3> de la página), ids que cubre, línea]  ·  *x* amarillo · !x! rojo · {x} cifra/plazo · [x] órgano · ~x~ concepto
const L = [
 [8, "2-431", "Art. 6.2 · Reclutamiento con fines terroristas|Se tipifica como delito *cuando se cometa ilegal e intencionadamente*."],
 [9, "2-412", "Art. 19.1 · Extradición|Los delitos de los arts. 5 a 7 y 9 se consideran de pleno derecho casos de extradición en los tratados anteriores, y las Partes *se comprometen* a considerarlos como tales *en los que se concluyan posteriormente*."],
 [9, "2-420", "Art. 16 · Cuándo NO se aplica (todo a la vez)|Delitos de los arts. 5 a 7 y 9 cometidos *dentro de un único Estado*, con presunto autor *nacional de ese Estado* y en su territorio, y *ningún otro Estado* con razones para ejercer su competencia (arts. 17 y 20 a 22 se aplican según convenga)."],
 [9, "2-423", "Art. 22 · Información espontánea|Las autoridades competentes *podrán transmitir, sin necesidad de previa solicitud*, informaciones de su propia investigación; la Parte que las recibe *vendrá obligada a respetar las condiciones*."],
 [9, "2-433", "Art. 15.3 · Derechos de la persona detenida|Comunicarse sin demora con el representante competente más próximo del [Estado del que sea nacional] (si es apátrida, el de su residencia habitual) y *recibir la visita* de un representante de ese Estado."],
 [9, "2-452", "Art. 17 · Cooperación en materia penal|Cada Parte *podrá considerar* mecanismos adicionales para compartir la información o pruebas necesarias para determinar las responsabilidades *penales, civiles o administrativas* (art. 10)."],
 [9, "2-346", "Art. 14.2 c) · Competencia facultativa|Cuando el delito tuviera como finalidad o resultado un delito del art. 1, *con el fin de obligar a esa Parte* a realizar o abstenerse de realizar un acto cualquiera."],
 [10, "2-425", "Art. 27 · Enmiendas|El texto aprobado por el [Comité de Ministros] *será transmitido a las Partes* para obtener su aceptación."],
 [10, "2-426", "Art. 26.5 · Fuerzas armadas|*No se rigen por el Convenio* las actividades de las fuerzas armadas en período de conflicto armado regidas por el derecho internacional humanitario, ni las de sus funciones oficiales regidas por otras normas del derecho internacional."],
 [13, "2-504", "Art. 2.1 j) · Sujetos obligados|~Los servicios postales respecto de las actividades de giro o transferencia~."],
 [14, "2-528", "Art. 3.3 · Seguro de vida|La identidad del *tomador* se comprueba *con carácter previo a la celebración del contrato*."],
 [14, "2-482", "Art. 7.6 · Juego a distancia|Resto de medidas de diligencia debida en transacciones de {2.000 euros} o más (una o varias relacionadas), al cobrar ganancias y/o realizar apuestas."],
 [14, "2-477", "Art. 11 · Medidas reforzadas|Además de las normales, en relación con países con *deficiencias estratégicas* que figuren en la decisión de la [Comisión Europea] (art. 9 de la Directiva (UE) 2015/849)."],
 [14, "2-350", "Art. 13.1 e) · Corresponsalía transfronteriza|Seguimiento *reforzado y permanente* (no «normal y frecuente») de las operaciones, según los riesgos geográficos, del cliente o del tipo de servicio."],
 [14, "2-484", "Art. 14.3 c) · Responsabilidad pública, ámbito local|Alcaldes, concejales y cargos equivalentes de capitales de provincia o de Comunidad Autónoma y de Entidades Locales de *más de {50.000 habitantes}* (no 20.000)."],
 [14, "2-489", "Art. 14.6 · Familiar|Cónyuge o pareja estable, *padres e hijos*, y los *cónyuges o parejas estables de los hijos*."],
 [15, "2-472", "Art. 25.1 · Conservación de documentos|{Diez años}; transcurridos {cinco años}, solo accede el control interno del sujeto obligado (con las unidades técnicas de prevención) y, en su caso, su defensa legal."],
 [17, "2-478 2-519", "Art. 35.2 · Intervención provisional|Dura {treinta días}, ampliable hasta un máximo de {noventa días}. Es incorrecta o incompleta !la falta de veracidad total o parcial de los datos del portador, propietario, remitente, destinatario, procedencia o uso previsto!, y la variación de más del {10 por ciento} o de {3.000 euros}."],
 [17, "2-488", "Art. 43.1 · Declaración al Fichero|Apertura o cancelación de cuentas y alquiler de cajas de seguridad, *con la periodicidad que reglamentariamente se determine*."],
 [17, "2-527", "Art. 43.3 · Acceso al Fichero|Siempre a través de los *puntos únicos de acceso*, de forma motivada."],
 [18, "2-456", "Art. 44.3 · Composición de la Comisión|Ministerio Fiscal, Ministerios e instituciones competentes, órganos supervisores y Comunidades Autónomas con competencias en seguridad (*no figura la Audiencia Nacional*)."],
 [18, "2-511", "Art. 44.2 b) · Función de la Comisión|*Colaborar* con las Fuerzas y Cuerpos de Seguridad, *coordinando* las actividades de los restantes órganos (no al revés)."],
 [18, "2-520", "Art. 44.2 l) · Propuestas de sanción|Elevar *al Ministro de Economía y Hacienda* las propuestas cuya adopción corresponda a éste o al [Consejo de Ministros]."],
 [18, "2-458 2-534", "Art. 46.1 · Informes de inteligencia financiera|El Servicio Ejecutivo es *independiente y autónomo en el plano operativo*; !sus informes no tendrán valor probatorio! y no podrán incorporarse directamente a diligencias judiciales o administrativas."],
 [19, "2-302", "Art. 58 · Infracciones leves|Las sanciones *podrán ir acompañadas de un requerimiento* al infractor para que ponga fin a su conducta y se abstenga de repetirla."],
 [19, "2-492", "Art. 62 · Orden penal|*No podrán sancionarse* las conductas ya sancionadas penal o administrativamente con identidad de sujeto, hecho y fundamento jurídico."],
 [23, "2-307 2-566", "Art. 4.1 · Principios (salvo uno)|!Igualdad soberana e integridad territorial de los Estados y no intervención en los asuntos internos! (no hay «subsidiariedad» ni «proporcionalidad»)."],
 [23, "2-585", "Art. 2 d) · Bienes|Activos de cualquier tipo, corporales o incorporales, muebles o inmuebles, tangibles o intangibles, y los documentos o instrumentos legales que acrediten la propiedad u otros derechos."],
 [23, "2-354", "Art. 2 i) · Entrega vigilada|Dejar que remesas ilícitas o sospechosas salgan, atraviesen o entren en el territorio, *con conocimiento y bajo supervisión* de las autoridades, para investigar delitos e identificar a los implicados."],
 [24, "2-576", "Art. 7.4 · Cooperación contra el blanqueo|A escala *mundial, regional, subregional y bilateral* (no «nacional»)."],
 [25, "2-312", "Art. 13.7 · Denegar la cooperación para decomiso|*Sí*, si el delito de la solicitud *no es un delito comprendido en la Convención*."],
 [25, "2-572", "Art. 15.1 a) · Jurisdicción|Cuando el delito *se cometa en su territorio*."],
 [26, "2-560", "Art. 16 · Extradición|Los Estados Parte *procurarán celebrar acuerdos* bilaterales y multilaterales para llevarla a cabo o aumentar su eficacia."],
 [26, "2-577", "Art. 18.3 · Asistencia judicial, fines|a) Recibir testimonios o declaración; b) *Presentar documentos judiciales* (solo judiciales); c) Inspecciones, incautaciones y embargos preventivos; d) Examinar objetos y lugares."],
 [27, "2-540 2-552 2-563", "Art. 25 · Víctimas|!Asistencia y protección, en particular en casos de amenaza de represalia o intimidación!; procedimientos para obtener *indemnización y restitución* (no «represalia» ni «documentos de identidad»)."],
 [27, "2-569", "Art. 27.1 c) · Cooperación policial|*Proporcionar*, cuando proceda, los elementos o cantidades de sustancias para análisis o investigación."],
 [27, "2-542 2-574", "Art. 37 · Protocolos|La Convención podrá complementarse con *uno o más protocolos*. Para ser parte en un protocolo !hay que ser parte en la Convención!, y no se queda vinculado sin pasar a ser parte en él."],
 [27, "2-545", "Art. 39 · Voto de las organizaciones regionales|Número de votos *igual* al de sus Estados miembros Partes; *no votan si sus Estados ejercen el suyo*, y viceversa."],
 [27, "2-555", "Art. 40 · Denuncia|Las organizaciones regionales dejan de ser Partes cuando la hayan denunciado *todos sus Estados miembros*; la denuncia de la Convención *entraña la de sus protocolos*."],
 [27, "2-581 2-583", "Art. 41.2 · Idiomas auténticos|!Árabe, chino, español, francés, inglés y ruso! (ni alemán ni japonés)."],
 [30, "2-596", "Art. 5.1 · Penalización de la trata|Cuando las conductas del art. 3 *se cometan intencionalmente*."],
 [32, "2-636", "Art. 9.5 · Desalentar la demanda|Medidas *educativas, sociales y culturales* (no económicas ni sanciones)."],
 [32, "2-616 2-629", "Art. 14.2 · Salvaguardia|Medidas *no discriminatorias* para las personas por el hecho de ser víctimas de la trata; en consonancia con los principios de no discriminación."],
 [32, "2-633", "Art. 16 · Firma de organizaciones regionales|Siempre que *al menos uno* de sus Estados miembros haya firmado (no «más de uno»)."],
 [32, "2-597", "Art. 17.2 · Adhesión posterior al 40.º instrumento|Entra en vigor el *trigésimo día* tras el depósito, o en la fecha de entrada en vigor del Protocolo."],
 [32, "2-332 2-615", "Art. 18 · Enmiendas|Organizaciones regionales: número de votos *igual* al de sus Estados miembros Partes. La enmienda entra en vigor {noventa días} después del depósito del instrumento."],
 [36, "", ""],
 [35, "2-656", "Art. 3 d) · Buque|Embarcación (incluidas las sin desplazamiento y los *hidroaviones*) utilizable como transporte sobre el agua; *excluidos* buques de guerra, auxiliares de la armada y otros del Estado en servicio oficial no comercial."],
 [37, "2-663", "Art. 11.6 · Control fronterizo|Establecer y mantener *conductos de comunicación directos*."],
 [37, "2-643", "Art. 15.3 · Cooperación para el desarrollo|En los planos *nacional, regional e internacional* (no «local»)."],
 [37, "2-673", "Art. 21 · Firma de organizaciones regionales|Abierto a las organizaciones *regionales* (no «locales») siempre que al menos uno de sus Estados miembros haya firmado."],
 [37, "2-650", "Art. 23 · Enmiendas|En vigor, es vinculante *solo para los Estados Parte que hayan expresado su consentimiento*."],
 [37, "2-646", "Art. 25.1 · Depositario|[El Secretario General de las Naciones Unidas]."],
 [40, "2-707", "Art. 3 a) · Armas antiguas|*Excluidas* las armas antiguas y sus réplicas, que se definen conforme al *derecho interno*."],
 [40, "2-680", "Art. 3 c) · Municiones|El cartucho completo o sus componentes (vainas, cebos, carga propulsora, balas o proyectiles), *siempre que estén sujetos a autorización* en el Estado Parte."],
 [40, "2-694", "Art. 4.2 · No se aplica|A transacciones entre Estados ni transferencias estatales cuando perjudique el derecho a adoptar medidas de *seguridad nacional* según la Carta de las Naciones Unidas."],
 [41, "2-329 2-713", "Art. 9 · Desactivación|Piezas *esenciales* (no «todas las piezas», ni se destruyen) permanentemente inservibles; la verificación comprende !certificado, anotación en un registro o marca claramente visible!."],
 [42, "2-338 2-681", "Art. 10 · Licencias|La información de la licencia de importación *deberá facilitarse a los Estados de tránsito con antelación*. El importador notifica al exportador, *previa solicitud*, la recepción de las remesas."],
 [42, "2-708", "Art. 12 · Información|Cada Estado garantiza la confidencialidad y *acatará* las restricciones que pida el Estado que la facilita."],
 [42, "2-686", "Art. 13.1 · Cooperación|En los planos *bilateral, regional e internacional* (no «nacional»)."],
 [42, "2-365", "Art. 16 · Controversias|Los Estados Parte procurarán solucionarlas *mediante la negociación*."],
 [42, "2-364 2-690", "Art. 17 · Organizaciones regionales|Ratifican si *por lo menos uno* de sus Estados miembros lo ha hecho; adhesión si cuentan con *al menos un* Estado miembro Parte."],
 [42, "2-687", "Art. 20.2 · Denuncia|Dejan de ser Partes cuando lo hayan denunciado *todos sus Estados miembros*."],
 [42, "2-700", "Art. 21.2 · Idiomas auténticos|!Árabe, chino, español, francés, inglés y ruso! (no alemán)."]
].filter(x => x[2]);
const fmt = t => { const [et, d] = t.split("|"); return "<strong>" + et + "</strong>: " + d
  .replace(/\*([^*]+)\*/g, '<b class="y">$1</b>').replace(/!([^!]+)!/g, "<mark>$1</mark>").replace(/\{([^}]+)\}/g, '<b class="n">$1</b>')
  .replace(/\[([^\]]+)\]/g, '<b class="v">$1</b>').replace(/~([^~]+)~/g, '<b class="o">$1</b>'); };
const PAG = "repaso-t2-esquema-clave-nuevo.html";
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
["clave-tests/t2-sec.js", "clave-tests/t2-esq.js"].forEach(lee);
const sec = w.CLAVE_SEC[2], esq = new Set(w.CLAVE_ESQ[2]);
L.forEach(x => x[1].split(" ").forEach(id => {
  esq.add(id);
  const h2 = [...h.slice(0, h.indexOf('<button id="btnQ"')).matchAll(/<h([23])[\s>]/g)].map(m => +m[1]);
  let p = x[0]; while (p > 0 && h2[p] !== 2) p--;
  sec.forEach((l, k) => { if (k !== x[0] && k !== p) { const i = l.indexOf(id); if (i >= 0) l.splice(i, 1); } });
  [x[0], p].forEach(k => { if (!sec[k].includes(id)) sec[k].push(id); });
}));
fs.writeFileSync("clave-tests/t2-sec.js", "(window.CLAVE_SEC=window.CLAVE_SEC||{})[2]=" + JSON.stringify(sec) + ";\n");
fs.writeFileSync("clave-tests/t2-esq.js", "(window.CLAVE_ESQ=window.CLAVE_ESQ||{})[2]=" + JSON.stringify([...esq]) + ";\n");
console.log("líneas " + L.length + " · preguntas cubiertas " + ids.length);
