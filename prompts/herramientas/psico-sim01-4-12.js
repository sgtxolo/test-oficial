// Psicotécnicos del vídeo «Simulacro 01 - Psicotécnicos (revisión)» (Serás, 4/12/2026). Idempotente por «fuente».
// Recortes limpios (sin marcas ni solución) en el directorio de trabajo de la sesión; aquí solo las respuestas verificadas y su razonamiento.
const fs = require('fs'), path = require('path'), cp = require('child_process');
const SRC = 'C:/Users/ruben/AppData/Local/Temp/claude/s/876104265154/scratchpad/ps/';
const FF = 'C:/Users/ruben/AppData/Local/DVDVideoSoft/lib/ffmpeg.exe';
const D = [
  [1, 'D', 'q', 'En cada fila hay tres figuras diferentes: tramas negra, de rayas y blanca, y 1, 2 y 3 cuadritos negros. A la última fila le faltan la trama de rayas y la figura con dos cuadritos, que es la opción D.'],
  [2, 'B', 'q', 'Idolatría es la adoración de ídolos: adoración.'],
  [3, 'A', 'q', 'La serie va en grupos de cuatro números consecutivos que empiezan en 8, 9, 10…; el siguiente grupo empieza en 11.'],
  [5, 'B', 'q', '−(6x+2)−3x = −7x+4 → −9x−2 = −7x+4 → −2x = 6 → x = −3.'],
  [6, 'C', 'q', 'El antónimo de versatilidad es constancia y el sinónimo de anuencia es consentimiento.'],
  [9, 'C', 'q', 'Infiel es sinónimo de traidor y astucia, de sagacidad.'],
  [10, 'A', 'q', '2(2x−3) = 6+x → 4x−6 = 6+x → 3x = 12 → x = 4.'],
  [11, 'D', 'q', 'Capitular significa rendirse.'],
  [14, 'A', 'q', '(7·3+33)/3 = 54/3 = 18 y (5²·2+√16)/(5+1) = 54/6 = 9; 18+9 = 27.'],
  [16, 'B', 'q', 'Los giros suman 45°+90°+45° = 180° en sentido horario: el gallo queda boca abajo.'],
  [18, 'D', 'q', '−8+(−2)−(−10)−2+5 = −8−2+10−2+5 = 3.'],
  [24, 'B', 'q', 'El total de la semana es 102+176+68+66+72+106+196 = 786; el 25 % son unos 196, que es el domingo.'],
  [26, 'A', 'q', 'La primera fila se multiplica por dos (dos óvalos) y la segunda se hace más grande (círculo mayor): opción A.'],
  [28, 'A', 'q', '100 − (40 + 13 + 15¾ + 12¾) = 100 − 81,5 = 18½ %.'],
  [32, 'C', 'q', 'De 750.000 a 825.000 hay un aumento de 75.000, es decir, el 10 %.'],
  [36, 'C', 'r', 'Al salir (0 km) el depósito marca 50 litros.'],
  [41, 'B', 'q', 'El antónimo de admisible es inaceptable y el de tornadizo, inalterable.'],
  [44, 'C', 'q', 'Se comprueba cada una: 7, 12, 25 y 6. La opción C da 25 y no 8, por lo que es la incorrecta.'],
  [45, 'B', 'q', 'Acervo es sinónimo de montón.'],
  [48, 'B', 'q', '20 hectáreas son 200.000 m²; entre 10.000 m² por parcela salen 20 parcelas.'],
  [52, 'B', 'q', 'MXXIV = 1.024 y CMV = 905; 1.024 + 905 = 1.929 = MCMXXIX.'],
  [53, 'B', 'q', 'Jabelgar (enjalbegar) es blanquear.'],
  [55, 'B', 'q', '240 / 800 = 0,30, es decir, el 30 %.'],
  [58, 'C', 'q', 'Arrostrar es hacer frente a la adversidad o al peligro sin mostrar cobardía.'],
  [59, 'C', 'q', 'Cuatro cortes dividen la barra en cinco trozos: 20 cm / 5 = 4 cm.'],
  [60, 'B', 'q', 'Son dos series alternas: 7, 10, 14 (+3, +4, +5 → 19) y 14, 12, 9. El número que sigue es 19.'],
  [61, 'C', 'q', '△=7, □=△+1=8; △−○=4 → ○=3; ○−●=■ y ○=■+2 → ■=1, ●=2; □−●=▲ → ▲=6; ▲−■ = 5.'],
  [62, 'B', 'q', 'Cofre A: 3·0,10 + 20·2 + 3·10 = 70,30 €. Cofre B: 5·0,10 + 30·2 + 1·10 = 70,50 €. Hay más en B.'],
  [63, 'C', 'q', 'Atribular es afligir; su contrario es animar.'],
  [66, 'B', 'q', 'Finca A: 100 t + 1.000 q + 1.000 kg = 201.000 kg; finca B: 200 t + 500 q + 50 kg = 250.050 kg. Más uvas en B.'],
  [67, 'A', 'q', 'Consuetudinario es lo habitual; su contrario, inusual.'],
  [69, 'D', 'q', '□=5, △=4, ○=9; ■+▲=9, ●+■=8, □+▲=8 → ▲=3, ■=6, ●=2; △+● = 6.'],
  [70, 'A', 'q', 'Caja A: 0,15 + 37,5 + 15 = 52,65 kg. Caja B: 0,25 + 45 + 5 = 50,25 kg. Más patatas en A.'],
  [71, 'D', 'q', 'Mezquino es el que escatima; su contrario es generoso.'],
  [73, 'A', 'r', 'En cada fila y columna aparecen las tres figuras (triángulo, cúpula y barra); a la última fila le falta el triángulo.'],
  [75, 'D', 'q', 'Un perdigón es la cría de la perdiz, como el pichón lo es de la paloma: perdiz–pichón.'],
  [77, 'D', 'q', 'Umbría es la parte del terreno donde casi siempre da la sombra.'],
  [79, 'A', 'q', 'La columna 2 es el 60 % de la 1 y la 3 el 20 % de la 1: 75 · 0,6 = 45.'],
  [80, 'B', 'q', 'Confuso, complicado e intrincado son parecidos; clamoroso (ruidoso) no guarda relación.'],
];
const F = 'test-oficial-ingles.html';
const BANK = 'prompts/herramientas/psico/psico-banco.json';
const bank = JSON.parse(fs.readFileSync(BANK, 'utf8'));
const FU = 'seras-simulacro01-psico-4-12';
if (bank.some(q => (q.fuente || '').startsWith(FU))) { console.log('ya subido'); process.exit(0); }
let n = Math.max(...fs.readdirSync('psicotecnicos').map(f => +(f.match(/^ps-(\d+)\.jpg$/) || [0, 0])[1]), ...bank.map(q => +String(q.qid).replace(/\D/g, '') || 0));
const L = 'ABCD';
for (const [k, letra, dir, fb] of D) {
  n++;
  const src = SRC + dir + '/q' + String(k).padStart(2, '0') + '.png';
  cp.execFileSync(FF, ['-v', 'error', '-y', '-i', src, '-q:v', '3', 'psicotecnicos/ps-' + n + '.jpg']);
  bank.push({ qid: 'PSI' + n, stem: 'Pregunta psicotécnica', a: L.indexOf(letra), img: 'ps-' + n + '.jpg', ex: null, fb: 'Respuesta correcta: <b>' + letra + '</b>. ' + fb, fuente: FU + '_' + k });
}
fs.writeFileSync(BANK, JSON.stringify(bank, null, 1));
console.log('añadidas', D.length, 'hasta PSI' + n);
