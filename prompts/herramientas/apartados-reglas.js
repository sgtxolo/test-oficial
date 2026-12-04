// Reglas para agrupar el campo «apartado» de las preguntas (oficiales, IA y Forma) en una norma por tema.
// Lo usa test-oficial-conocimiento.html (se copia dentro con apartados-inyectar.js) para el desplegable «Apartado».
// Cada tema: r = [[nombre, regex sobre el apartado sin tildes y en minúsculas], ...] (gana la primera),
// g = apartado general, txt = si se mira el enunciado cuando el apartado no dice la norma (solo si señala una única norma),
// x = apartados que se deciden siempre por el enunciado. Orden del desplegable: el de r y el general al final.
// Tras cambiar algo: node prompts/herramientas/apartados-inyectar.js y subir la caché del service-worker.
window.PG_AP_REGLAS = {
 "1": { g: "General / Historia de los Derechos Humanos", txt: true, r: [
  ["Ley Orgánica 18/2003, de Cooperación con la Corte Penal Internacional", "18/2003|cooperacion con la corte"],
  ["Carta de los Derechos Fundamentales de la Unión Europea", "carta de los derechos|^libertades$|^igualdad$|^solidaridad$"],
  ["Convenio Europeo de Derechos Humanos", "convenio europeo|convenio para la proteccion de los derechos humanos|protocolo (adicional|n\\.?.? ?\\d+) al convenio|tribunal europeo de derechos humanos|^derechos y libertades$|^libertad de circulacion$|expulsion de nacionales|expulsiones colectivas|igualdad entre conyuges|derecho a la instruccion"],
  ["Estatuto del Consejo de Europa", "estatuto del consejo de europa|^miembros$|^comite de ministros$|^asamblea consultiva$"],
  ["Acuerdo sobre Privilegios e Inmunidades de la Corte Penal Internacional", "privilegios e inmunidades|laissez-passer|^exenciones$|^condicion juridica$"],
  ["Estatuto de Roma de la Corte Penal Internacional", "estatuto de roma|la competencia, la admisibilidad|cooperacion internacional y la asistencia judicial"]] },
 "2": { g: "General / Terrorismo y Delincuencia Transnacional", txt: true, r: [
  ["Ley 19/2003 (movimientos de capitales)", "19/2003|movimientos de capitales"],
  ["Convenio del Consejo de Europa para la prevención del terrorismo", "prevencion del terrorismo"],
  ["Ley 10/2010, de prevención del blanqueo de capitales y de la financiación del terrorismo", "10/2010|blanqueo"],
  ["Protocolo contra la trata de personas (Palermo)", "trata de personas"],
  ["Protocolo contra el tráfico ilícito de migrantes (Palermo)", "trafico ilicito de migrantes"],
  ["Protocolo contra las armas de fuego (Palermo)", "armas de fuego"],
  ["Convención de las Naciones Unidas contra la Delincuencia Organizada Transnacional (Palermo)", "delincuencia organizada transnacional|convencion de palermo"]] },
 "3": { g: "General / Tratados de la Unión Europea", txt: true, r: [
  ["Tratado de Funcionamiento de la Unión Europea (TFUE)", "funcionamiento de la union|tfue"],
  ["Tratado de la Unión Europea (TUE)", "tratado de la union europea|\\(tue\\)"]] },
 "4": { g: "General / Gestión de Fronteras Unión Europea", txt: true, x: "^convenio de prum", r: [
  ["Código de Fronteras Schengen (Reglamento (UE) 2016/399)", "codigo de fronteras|schengen|2016/399"],
  ["Guardia Europea de Fronteras y Costas (Reglamento (UE) 2019/1896)", "guardia europea de fronteras|2019/1896|frontex"],
  ["Decisión Prüm (Decisión 2008/615/JAI)", "decision prum|decision 2008/615|decision de prum"],
  ["Tratado de Prüm", "tratado de prum|convenio relativo a la profundizacion"],
  ["Mapas de situación de EUROSUR (Reglamento de Ejecución (UE) 2021/581)", "eurosur|2021/581"]] },
 "5": { g: "General / Bases de Datos Europeas", txt: true, r: [
  ["Sistema de Información de Visados (Reglamento VIS)", "sistema de informacion de visados|767/2008|reglamento vis|\\bvis\\b"],
  ["Código de visados (Reglamento (CE) 810/2009)", "codigo de visados|810/2009|977/2011"],
  ["Sistema de Información de Schengen (Reglamento (UE) 2018/1861)", "sistema de informacion de schengen|2018/1861|\\bsis\\b"],
  ["Sistema EURODAC (Reglamento (UE) 2024/1358)", "eurodac|2024/1358"],
  ["Orden AEC/240/2011 (fichero del Sistema de información de visados)", "aec/240"]] },
 "6": { g: "General / Entrada y Permanencia de Extranjeros en España", txt: true, r: [
  ["Ley 12/2009, reguladora del derecho de asilo y de la protección subsidiaria", "12/2009|asilo"],
  ["Ley Orgánica 4/2000, sobre derechos y libertades de los extranjeros en España", "4/2000|extranjeria|extranjeros"]] },
 "7": { g: "General / Derechos y Deberes Fundamentales (CE)", txt: true, r: [
  ["Ley Orgánica 2/1979, del Tribunal Constitucional", "2/1979|tribunal constitucional"],
  ["Ley Orgánica 1/1982, de protección civil del derecho al honor, a la intimidad y a la propia imagen", "1/1982|honor"]] },
 "8": { g: "General / Poder Judicial", r: [
  ["De la Extensión y Límites de la Jurisdicción", "extension y limites|competencia internacional|conflictos de jurisdiccion|ejercicio de la potestad jurisdiccional|colaboracion con los juzgados"],
  ["De la Organización y Planta de Juzgados y Tribunales", "organizacion y planta|secciones y plazas|demarcacion|organos colegiados|tribunal supremo|audiencia nacional|tribunales superiores|juzgados de menores|jueces de paz|conflictos de competencia|medios materiales"],
  ["Del Consejo General del Poder Judicial", "consejo general"],
  ["De los Jueces y Magistrados: Carrera, Estatuto y Régimen Disciplinario", "jueces y magistrados|rehabilitacion|^deberes$|asociaciones profesionales|retribuciones|responsabilidad penal"],
  ["De la Oficina Judicial y el Personal al Servicio de la Administración de Justicia", "oficina judicial"],
  ["De la Cooperación Jurídica Internacional", "cooperacion juridica internacional"]] },
 "9": { g: "General / Defensa Nacional", r: [
  ["Directiva de Defensa Nacional 2020", "directiva"],
  ["Ley Orgánica 5/2005, de la Defensa Nacional", "5/2005"],
  ["LO 5/2005 · De las Atribuciones de los Poderes del Estado", "atribuciones de los poderes"],
  ["LO 5/2005 · De la Organización", "^de la organizacion$"],
  ["LO 5/2005 · De las Fuerzas Armadas: Misiones y Organización", "fuerzas armadas"],
  ["LO 5/2005 · Del Control Parlamentario y los Estados de Crisis", "control parlamentario"],
  ["LO 5/2005 · De la Contribución a la Defensa Nacional", "contribucion a la defensa"],
  ["LO 5/2005 · Del Régimen del Personal Militar", "personal militar"],
  ["De la Política de Defensa", "politica de defensa"]] },
 "10": { g: "General / Derecho Civil (Código Civil)", r: [
  ["Título Preliminar: Normas Jurídicas, su Aplicación y Eficacia", "titulo preliminar"],
  ["De las Personas", "de las personas"],
  ["De los Bienes, la Propiedad y sus Modificaciones", "de los bienes"],
  ["De las Obligaciones y Contratos", "obligaciones y contratos"]] },
 "11": { g: "General / Derecho Administrativo", txt: true, r: [
  ["Ley Orgánica 3/2018, de Protección de Datos Personales y garantía de los derechos digitales", "3/2018|proteccion de datos"],
  ["Ley 39/2015, del Procedimiento Administrativo Común", "39/2015|procedimiento administrativo comun"],
  ["Ley 40/2015, de Régimen Jurídico del Sector Público", "40/2015|regimen juridico del sector publico"],
  ["Ley 19/2013, de transparencia, acceso a la información pública y buen gobierno", "19/2013|transparencia"],
  ["Real Decreto 179/2005, sobre prevención de riesgos laborales en la Guardia Civil", "179/2005|riesgos laborales"]] },
 "12": { g: "General / Gobierno y Administración", r: [
  ["Del Gobierno: Composición y Funcionamiento", "composicion y funcionamiento"],
  ["Del Presidente, Vicepresidente y los Ministros", "presidente, vicepresidente"],
  ["De los Órganos de Colaboración y Apoyo del Gobierno", "organos de colaboracion"],
  ["Del Gobierno en Funciones", "gobierno en funciones"],
  ["De la Iniciativa Legislativa y la Potestad Reglamentaria", "iniciativa legislativa"],
  ["Del Control de los Actos del Gobierno", "control de los actos"]] },
 "13": { g: "General / Jurisdicción Contencioso-Administrativa", r: [
  ["Del Orden Jurisdiccional Contencioso-Administrativo: Órganos y Competencia", "orden jurisdiccional|organos y competencias?|competencia territorial|^ambito$"],
  ["De las Partes", "^de las partes$|^partes$|legitimacion|representacion y defensa"],
  ["Del Objeto del Recurso Contencioso-Administrativo", "objeto del recurso"],
  ["De las Medidas Cautelares", "medidas cautelares"],
  ["Del Procedimiento en Primera o Única Instancia", "primera o unica instancia|^procedimiento$"],
  ["De los Procedimientos Especiales", "procedimientos especiales"],
  ["De la Sentencia y otros Modos de Terminación del Procedimiento", "sentencia y otros|^sentencia$"],
  ["De los Recursos", "de los recursos"],
  ["De la Ejecución de Sentencias", "ejecucion de sentencias|condena al pago|extension de efectos"]] },
 "14": { g: "General / El Defensor del Pueblo", txt: true, r: [
  ["Reglamento de Organización y Funcionamiento del Defensor del Pueblo", "reglamento"],
  ["Ley Orgánica 3/1981, del Defensor del Pueblo", "3/1981|^del defensor del pueblo$"]] },
 "15": { g: "General / Protección Integral contra la Violencia de Género", txt: true, r: [
  ["Ley Orgánica 1/2004, de Medidas de Protección Integral contra la Violencia de Género", "1/2004|^proteccion integral contra la violencia de genero$"],
  ["Protocolo de actuación de las FFCCSS y coordinación con los órganos judiciales (Resolución de 28 de junio de 2005)", "28 de junio de 2005|protocolo de actuacion de las (fuerzas|ffccss)"],
  ["Acuerdo Reglamentario 1/2005 del CGPJ", "acuerdo reglamentario"],
  ["Instrucción 1/2025 de la SES (Protocolo VioGén-2, valoración del riesgo)", "1/2025|viogen"],
  ["Instrucción 12/2018 de la SES", "12/2018"],
  ["Protocolo de seguimiento por medios telemáticos (pulseras)", "telematic|pulseras"],
  ["Norma Técnica de Funcionamiento NTF-2/2025 de la Guardia Civil", "ntf-2|norma tecnica"],
  ["Instrucción 5/2021 de la SES (Protocolo Cero)", "5/2021|protocolo cero"]] },
 "16": { g: "General / Igualdad Efectiva entre Hombres y Mujeres", txt: true, r: [
  ["Real Decreto 247/2024 (Protocolo frente al acoso sexual y por razón de sexo en la AGE)", "247/2024|acoso sexual"],
  ["Ley Orgánica 3/2007, para la igualdad efectiva de mujeres y hombres", "3/2007|igualdad efectiva"]] },
 "17": { g: "General / Responsabilidad Penal de los Menores", txt: true, r: [
  ["Ley Orgánica 5/2000, reguladora de la responsabilidad penal de los menores", "5/2000|^ley organica.*responsabilidad penal de los menores"],
  ["Real Decreto 1774/2004 (Reglamento de la LO 5/2000)", "1774/2004"],
  ["Instrucción 1/2017 (Protocolo de actuación policial con menores)", "1/2017|actuacion policial con menores"]] },
 "18": { g: "General / Derecho Penal - Parte General", r: [
  ["Título Preliminar: De las Garantías Penales y de la Aplicación de la Ley Penal", "titulo preliminar"],
  ["De la Infracción Penal", "infraccion penal"],
  ["De las Causas que Eximen de la Responsabilidad Criminal", "eximen"],
  ["De las Circunstancias que Modifican la Responsabilidad Criminal", "circunstancias que modifican"],
  ["De las Personas Criminalmente Responsables de los Delitos", "criminalmente responsables"],
  ["De las Penas", "^de las penas$"],
  ["De la Aplicación de las Penas", "aplicacion de las penas"],
  ["De las Medidas de Seguridad", "medidas de seguridad"],
  ["De la Responsabilidad Civil Derivada de los Delitos y de las Costas Procesales", "responsabilidad civil"],
  ["De las Consecuencias Accesorias", "consecuencias accesorias"],
  ["De la Extinción de la Responsabilidad Criminal y sus Efectos", "extincion de la responsabilidad"]] },
 "19": { g: "General / Derecho Penal - Parte Especial", r: [
  ["Delitos contra las Personas", "contra las personas|torturas"],
  ["Delitos contra la Libertad e Indemnidad Sexual", "indemnidad sexual|libertad sexual"],
  ["Delitos contra la Libertad", "contra la libertad"],
  ["Delitos contra las Relaciones Familiares y el Patrimonio Histórico", "relaciones familiares"],
  ["Delitos contra el Patrimonio y el Orden Socioeconómico", "contra el patrimonio"],
  ["Delitos contra la Seguridad Colectiva y el Medio Ambiente", "seguridad colectiva"],
  ["Delitos contra la Administración Pública", "administracion publica"],
  ["Delitos contra la Administración de Justicia", "administracion de justicia"],
  ["Delitos contra la Constitución", "contra la constitucion"],
  ["Delitos contra el Ejercicio de los Derechos Fundamentales y Libertades Públicas", "derechos fundamentales"],
  ["Delitos contra el Orden Público", "orden publico"],
  ["Delitos contra la Comunidad Internacional", "comunidad internacional"]] },
 "20": { g: "General / Derecho Procesal Penal", r: [
  ["De los Procedimientos Especiales (abreviado, rápido y delitos leves)", "abreviado|enjuiciamiento rapido|diligencias urgentes|juzgado de guardia|delitos leves|cambio de procedimiento|reglas de tramitacion|juzgado de violencia sobre la mujer|procedimientos especiales"],
  ["De las Diligencias de Investigación", "diligencias de investigacion|inspeccion ocular|cuerpo del delito|efectos judiciales|identidad del delincuente|entrada y registro|libros y papeles|correspondencia|interceptacion|comunicaciones|captacion|dispositivos|registros? remotos|almacenamiento masivo|investigacion tecnologica|seguimiento y localizacion"],
  ["De las Medidas Cautelares", "medidas cautelares|prision provisional|fianza|medidas de aseguramiento|pension provisional|salida del territorio"],
  ["De las Cuestiones de Competencia y la Inhibición", "competencia|inhibitoria|declinatoria|jurisdiccion"],
  ["Del Ejercicio de las Acciones Penal y Civil", "accion|acciones"],
  ["De las Partes y los Sujetos Procesales", "partes y los sujetos|derecho (a la|de) defensa|asistencia juridica|traduccion e interpretacion|asistencia letrada|ministerio fiscal"],
  ["De la Policía Judicial, la Detención y el Atestado", "policia judicial|atestado|detencion|detenidos|libertad provisional|banda armada"],
  ["Del Sumario y la Instrucción", "sumario|procesamiento|denuncia|querella|citacion"],
  ["De la Prueba", "^de la prueba$"],
  ["De la Abstención y Recusación", "recusacion"],
  ["De la Suspensión del Procedimiento y otras Incidencias", "suspension del procedimiento"],
  ["Del Juicio Oral", "juicio oral"]] },
 "21": { g: "General / Derecho Procesal Penal (II) - Normativa Complementaria", txt: true, r: [
  ["Ley Orgánica 2/1989, Procesal Militar", "procesal militar|2/1989|detencion de militares"],
  ["Ley Orgánica 6/1984, de Habeas Corpus", "habeas"],
  ["Ley Orgánica 10/2007, de la base de datos policial sobre identificadores obtenidos a partir del ADN", "\\badn\\b|10/2007"],
  ["Ley Orgánica 19/1994, de Protección a Testigos y Peritos", "testigos"],
  ["Ley 4/1985, de Extradición Pasiva", "extradicion"],
  ["Ley 11/2003, de equipos conjuntos de investigación (y LO 3/2003)", "equipos conjuntos|11/2003|3/2003"],
  ["Ley 25/2007, de conservación de datos de las comunicaciones electrónicas", "conservacion de datos|25/2007"],
  ["Ley 23/2014, de reconocimiento mutuo de resoluciones penales en la UE", "reconocimiento mutuo|23/2014|orden europea|decomiso|sanciones pecuniarias|libertad vigilada|privativa de libertad|alternativas a la prision"],
  ["Ley 4/2015, del Estatuto de la víctima del delito", "victima|4/2015"],
  ["Convenio de Viena de 1961, sobre relaciones diplomáticas", "relaciones diplomaticas|1961"],
  ["Convenio de Viena de 1963, sobre relaciones consulares", "relaciones consulares|1963"],
  ["Procedimiento de detención policial (Instrucción 10/2025 SES)", "instruccion (10/2025|1/2024)|procedimiento integral de la detencion"]] },
 "22": { g: "General / Seguridad Ciudadana", txt: true, r: [
  ["Ley Orgánica 9/1983, del Derecho de Reunión", "reunion|9/1983"],
  ["Ley Orgánica 7/2021, de protección de datos tratados con fines penales (videovigilancia)", "7/2021|proteccion de datos|datos personales tratados"],
  ["Ley Orgánica 4/2015, de Protección de la Seguridad Ciudadana", "4/2015|^seguridad ciudadana$"]] },
 "23": { g: "General / Seguridad Privada", r: [
  ["De las Empresas de Seguridad Privada", "empresas de seguridad"],
  ["Del Personal de Seguridad Privada", "personal de seguridad"],
  ["De la Prestación de los Servicios de Seguridad Privada", "prestacion de los servicios"],
  ["De los Servicios de Investigación Privada", "investigacion privada"],
  ["De la Coordinación con las Fuerzas y Cuerpos de Seguridad", "coordinacion con las fuerzas"],
  ["Del Régimen Sancionador: Infracciones y Sanciones", "regimen sancionador"]] },
 "24": { g: "General / Estructuras Orgánicas Básicas", txt: true, r: [
  ["Real Decreto 1009/2023, estructura orgánica básica de los departamentos ministeriales", "1009/2023|1099/2023"],
  ["Real Decreto 207/2024, estructura orgánica básica del Ministerio del Interior", "207/2024"],
  ["Real Decreto 367/1997, organización periférica de la Dirección General de la Guardia Civil", "367/1997"]] },
 "25": { g: "General / Coordinación y Cooperación Policial", txt: true, r: [
  ["Ley Orgánica 2/1986, de Fuerzas y Cuerpos de Seguridad", "2/1986|fuerzas y cuerpos de seguridad"],
  ["Ley 31/2010, de intercambio de información e inteligencia en la UE", "31/2010|intercambio de informacion"],
  ["Real Decreto 1087/2010, Reglamento de las Juntas Locales de Seguridad", "1087/2010|juntas locales"],
  ["Reglamento (UE) 2016/794 (EUROPOL)", "europol|2016/794"],
  ["Estatuto de INTERPOL", "interpol"]] },
 "26": { g: "General / Estatuto de la Guardia Civil", txt: true, r: [
  ["Protocolo de actuación frente al acoso laboral en la Guardia Civil", "acoso laboral"],
  ["Protocolo de actuación frente al acoso sexual y por razón de sexo en la Guardia Civil", "acoso sexual"],
  ["Protocolo ante situaciones de violencia sobre la mujer en la Guardia Civil", "violencia sobre la mujer"],
  ["Ley Orgánica 11/2007, de derechos y deberes de los miembros de la Guardia Civil", "11/2007|derechos y deberes"],
  ["Ley Orgánica 12/2007, del régimen disciplinario de la Guardia Civil", "12/2007|regimen disciplinario"],
  ["Ley 29/2014, de Régimen del Personal de la Guardia Civil", "29/2014|regimen del personal"],
  ["Orden PRE/1983/2012 (normas militares de mando, disciplina y régimen interior)", "pre/1983|normas militares|ordenamiento militar"]] },
 "27": { g: "General / Deontología Profesional", txt: true, r: [
  ["Principios básicos sobre el empleo de la fuerza y de armas de fuego", "empleo de la fuerza|armas de fuego"],
  ["Resolución 690 de 1979, Declaración sobre la Policía", "resolucion 690|declaracion sobre la policia"],
  ["Código Europeo de Ética de la Policía (Rec. (2001) 10)", "codigo europeo de etica|\\(2001\\) ?10"],
  ["Real Decreto 176/2022, Código de Conducta del Personal de la Guardia Civil", "176/2022|codigo de conducta"],
  ["Orden General 10/2024, Sistema de Integridad de la Guardia Civil", "10/2024|sistema de integridad"]] }
};
(function () {
 const plano = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/^fichas recuerda:\s*/, '').trim();
 const C = {};
 const reglas = t => { if (C[t]) return C[t]; const R = window.PG_AP_REGLAS[t]; if (!R) return null; return C[t] = { g: R.g, txt: !!R.txt, x: R.x ? new RegExp(R.x) : null, r: R.r.map(([n, x]) => [n, new RegExp(x)]) }; };
 // Norma (apartado del desplegable) de una pregunta del tema t
 window.apartadoNorma = function (t, q) {
  const R = reglas(String(t)); const a = q && q.apartado;
  if (!R) return a || '';
  const p = plano(a);
  if (p && !/^general \//.test(p) && !(R.x && R.x.test(p))) { for (const [n, re] of R.r) if (re.test(p)) return n; }
  if (R.txt) { const e = plano(String(q.pregunta || '').slice(0, 220)); const h = [...new Set(R.r.filter(([, re]) => re.test(e)).map(x => x[0]))]; if (h.length === 1) return h[0]; }
  return R.g;
 };
 // Lista del desplegable: solo las normas con preguntas, en el orden de las reglas
 window.apartadosDeTema = function (t, preguntas) {
  const R = reglas(String(t)); if (!R) return [];
  const usados = new Set(preguntas.map(q => window.apartadoNorma(t, q)));
  return R.r.map(x => x[0]).filter((n, i, a) => a.indexOf(n) === i && usados.has(n)).concat(usados.has(R.g) ? [R.g] : []);
 };
})();
