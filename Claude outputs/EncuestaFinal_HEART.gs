/**
 * AyniRelief · Examen Final · Encuesta de validación HEART con ficha del participante
 *
 * Crea UN Google Form para entrevistas guiadas y una Google Sheet que se calcula sola:
 *   - Respuestas            → las llena el formulario (no edites esa hoja a mano)
 *   - Puntajes              → puntaje H, E, A, R, T y general por participante
 *   - Resumen HEART         → promedio y % de acuerdo por pregunta y dimensión + gráficos
 *   - Métricas GSM          → las métricas de las 2 matrices GSM con su meta y si se cumple
 *   - Segmentos             → puntaje por edad, comodidad con apps y experiencia donando + gráfico
 *   - Ficha                 → escribe el N.º de participante y ves toda su ficha
 *   - Citas                 → comentarios de quienes autorizaron citarlos (para la exposición)
 *
 * Estructura del formulario:
 *   1. Consentimiento (si no acepta, el formulario termina)
 *   2. Ficha del participante (contexto, NO cuenta en las 15 preguntas)
 *   3–7. Las 15 preguntas HEART (Likert 1 a 5): 3 por dimensión
 *        En cada dimensión: 1 pregunta de la Interfaz 1 (Donación de productos y seguimiento),
 *        1 de la Interfaz 2 (Recolección del voluntario) y 1 transversal.
 *   8. Feedback abierto + permiso para citar
 *   9. Observación del entrevistador (tiempo, ayuda, tareas completadas)
 *
 * Cómo usarlo:
 *   1. https://script.google.com → Proyecto nuevo → pega todo este archivo.
 *   2. Si ya publicaron el prototipo en Vercel, cambia LINK_PROTOTIPO.
 *   3. Elige la función crearEncuestaFinal → Ejecutar → acepta los permisos.
 *   4. En "Registro de ejecución" salen los 3 links: responder, editar y hoja de resultados.
 */

const LINK_PROTOTIPO = 'https://claude.ai/artifact/9oZqrbhAsdZMxbjRMHgLNx';
const TITULO = 'AyniRelief · Encuesta de validación de experiencia de usuario (HEART)';
const ENTREVISTADORES = ['Leyna Llacho', 'Miguel Cutipa'];
const ESCALA = ['Totalmente en desacuerdo', 'Totalmente de acuerdo'];

const DIMENSIONES = [
  { k: 'H', nombre: 'Felicidad (Happiness)', ayuda: 'Qué tan satisfecho/a y cómodo/a te sentiste.' },
  { k: 'E', nombre: 'Compromiso (Engagement)', ayuda: 'Qué tanto te involucran las funciones de la app.' },
  { k: 'A', nombre: 'Adopción (Adoption)', ayuda: 'Qué tan fácil fue empezar a usarla la primera vez.' },
  { k: 'R', nombre: 'Retención (Retention)', ayuda: 'Si volverías a usarla o la recomendarías.' },
  { k: 'T', nombre: 'Éxito en la tarea (Task Success)', ayuda: 'Si pudiste completar las tareas sin problemas.' }
];

// Interfaz 1 = Donación de productos y seguimiento (Donante) · Interfaz 2 = Recolección colaborativa (Voluntario)
const PREGUNTAS = {
  H: [['I1', 'Me sentí satisfecho/a con la experiencia de registrar una donación de productos.'],
      ['I2', 'Como voluntario/a, me sentí cómodo/a y seguro/a al aceptar y completar una recolección.'],
      ['G',  'El diseño de AyniRelief (colores, textos y botones) me pareció claro y agradable.']],
  E: [['I1', 'Me resultó útil el seguimiento en vivo de la donación y lo revisaría hasta que llegue al punto de acopio.'],
      ['I2', 'Las solicitudes cercanas con tiempo límite me motivan a responder rápido.'],
      ['G',  'Los avisos y notificaciones de la app me mantienen informado/a de lo que pasa.']],
  A: [['I1', 'Entendí cómo donar productos desde el primer uso, sin que nadie me explicara.'],
      ['I2', 'Entendí los 4 pasos de la recolección (ir al domicilio, recoger, llevar y entregar) al primer intento.'],
      ['G',  'El tutorial guiado al iniciar sesión me ayudó a saber qué hace cada botón.']],
  R: [['I1', 'Usaría AyniRelief para donar en la próxima emergencia en Arequipa.'],
      ['I2', 'Si tuviera vehículo, volvería a participar como voluntario/a usando AyniRelief.'],
      ['G',  'Recomendaría AyniRelief a mis familiares o amigos.']],
  T: [['I1', 'Completé el registro de la donación sin errores y en poco tiempo.'],
      ['I2', 'Completé la recolección hasta la entrega sin quedarme atascado/a.'],
      ['G',  'Cuando me equivoqué, los mensajes de la app me indicaron claramente cómo corregirlo.']]
};
const ETQ = { I1: 'Donación', I2: 'Recolección', G: 'General' };

const DISTRITOS = ['Arequipa (Cercado)', 'Alto Selva Alegre', 'Cayma', 'Cerro Colorado', 'Characato', 'Jacobo Hunter',
  'José Luis Bustamante y Rivero', 'Mariano Melgar', 'Miraflores', 'Paucarpata', 'Sabandía', 'Sachaca', 'Socabaya',
  'Tiabaya', 'Yanahuara', 'Yura', 'Otro distrito o provincia'];
const EDADES = ['18 a 24', '25 a 34', '35 a 44', '45 a 59', '60 o más'];
const COMODIDAD = ['Básica: uso pocas apps', 'Intermedia: uso varias apps sin problema', 'Avanzada: pruebo apps nuevas con facilidad'];
const DONO = ['Nunca he donado', 'Sí, productos', 'Sí, dinero', 'Sí, productos y dinero'];
const TIEMPOS = ['Menos de 1 minuto', '1 a 2 minutos', '2 a 3 minutos', 'Más de 3 minutos', 'No la completó'];
const AYUDA = ['No necesitó ayuda', 'Necesitó ayuda una vez', 'Necesitó ayuda varias veces'];
const CITA = ['Sí, con mis iniciales', 'Sí, de forma anónima', 'No'];

/** Ejecuta esta función. */
function crearEncuestaFinal() {
  const form = FormApp.create(TITULO);
  form.setDescription(
    'Gracias por ayudarnos a validar AyniRelief, una app de logística y donaciones para emergencias en Arequipa ' +
    '(curso Análisis y Diseño de Software, Universidad Continental).\n\n' +
    'Antes de responder, prueba el prototipo con el entrevistador: ' + LINK_PROTOTIPO + '\n' +
    '1) Como Donante: dona 5 kg de alimentos pidiendo recojo por voluntario y sigue la donación en vivo.\n' +
    '2) Como Voluntario: acepta una solicitud y complétala hasta la entrega.\n\n' +
    'Toma unos 10 minutos en total. Tus respuestas son anónimas y solo se usan con fines académicos.')
    .setProgressBar(true).setCollectEmail(false).setAllowResponseEdits(false).setLimitOneResponsePerUser(false)
    .setShowLinkToRespondAgain(true)
    .setConfirmationMessage('¡Gracias! Tus respuestas nos ayudan a mejorar AyniRelief.');

  const cols = [];            // orden de las preguntas = orden de columnas en la hoja (A = marca temporal)
  const add = (key, item) => { cols.push(key); return item; };

  // 1. Consentimiento
  const fin = form.addPageBreakItem().setTitle('Ficha del participante')
    .setHelpText('Datos de contexto para analizar los resultados. No incluyen tu nombre completo ni datos de contacto.');
  const cons = add('consent', form.addMultipleChoiceItem());
  form.moveItem(cons.getIndex(), 0);
  cons.setTitle('Consentimiento: acepto participar en esta prueba de usabilidad. Entiendo que es voluntaria, anónima y con fines académicos, y que puedo retirarme cuando quiera.')
    .setChoices([cons.createChoice('Acepto participar', fin), cons.createChoice('No acepto', FormApp.PageNavigationType.SUBMIT)])
    .setRequired(true);

  // 2. Ficha del participante
  add('entrevistador', form.addListItem().setTitle('Entrevistador/a').setChoiceValues(ENTREVISTADORES).setRequired(true));
  add('iniciales', form.addTextItem().setTitle('Iniciales del participante (opcional)').setHelpText('Ej.: A. Q. Solo para identificar tu ficha.'));
  add('edad', form.addMultipleChoiceItem().setTitle('Edad').setChoiceValues(EDADES).setRequired(true));
  add('distrito', form.addListItem().setTitle('Distrito donde vives').setChoiceValues(DISTRITOS).setRequired(true));
  add('ocupacion', form.addMultipleChoiceItem().setTitle('Ocupación')
    .setChoiceValues(['Estudiante', 'Trabajador/a dependiente', 'Trabajador/a independiente', 'Ama/o de casa', 'Jubilado/a'])
    .showOtherOption(true).setRequired(true));
  add('comodidad', form.addMultipleChoiceItem().setTitle('¿Qué tan cómodo/a te sientes usando apps en el celular?').setChoiceValues(COMODIDAD).setRequired(true));
  add('dono', form.addMultipleChoiceItem().setTitle('¿Has donado alguna vez durante una emergencia?').setChoiceValues(DONO).setRequired(true));
  add('vehiculo', form.addMultipleChoiceItem().setTitle('¿Tienes vehículo propio?')
    .setChoiceValues(['Sí, auto o camioneta', 'Sí, moto', 'No']).setRequired(true));
  add('dispositivo', form.addMultipleChoiceItem().setTitle('¿En qué dispositivo probaste el prototipo?')
    .setChoiceValues(['Celular', 'Laptop o computadora', 'Tablet']).setRequired(true));

  // 3–7. Las 15 preguntas HEART
  let n = 1;
  DIMENSIONES.forEach(function (d) {
    form.addPageBreakItem().setTitle(d.k + ' · ' + d.nombre).setHelpText(d.ayuda + ' 1 = totalmente en desacuerdo, 5 = totalmente de acuerdo.');
    PREGUNTAS[d.k].forEach(function (p, i) {
      add(d.k + (i + 1), form.addScaleItem().setTitle(n + '. [' + ETQ[p[0]] + '] ' + p[1])
        .setBounds(1, 5).setLabels(ESCALA[0], ESCALA[1]).setRequired(true));
      n++;
    });
  });

  // 8. Feedback abierto
  form.addPageBreakItem().setTitle('Tu opinión').setHelpText('Escribe con tus palabras. Estas respuestas son las más valiosas para mejorar la app.');
  add('gusto', form.addParagraphTextItem().setTitle('¿Qué fue lo más fácil o lo que más te gustó?').setRequired(true));
  add('confuso', form.addParagraphTextItem().setTitle('¿Qué te confundió o te costó hacer?').setRequired(true));
  add('mejora', form.addParagraphTextItem().setTitle('¿Qué cambiarías o agregarías?').setRequired(false));
  add('cita', form.addMultipleChoiceItem().setTitle('¿Podemos citar tu comentario en la presentación del curso?').setChoiceValues(CITA).setRequired(true));

  // 9. Observación del entrevistador
  form.addPageBreakItem().setTitle('Solo para el entrevistador').setHelpText('Lo llena quien hizo la entrevista, después de observar la prueba.');
  add('tiempo', form.addMultipleChoiceItem().setTitle('Tiempo que tomó registrar la donación de productos').setChoiceValues(TIEMPOS).setRequired(true));
  add('ayuda', form.addMultipleChoiceItem().setTitle('¿El participante necesitó ayuda para completar las tareas?').setChoiceValues(AYUDA).setRequired(true));
  add('tareas', form.addCheckboxItem().setTitle('Tareas que completó')
    .setChoiceValues(['Registrar donación de productos', 'Seguir la donación en vivo', 'Aceptar una solicitud como voluntario', 'Completar la recolección hasta la entrega', 'Saltar o terminar el tutorial'])
    .setRequired(true));
  add('nota', form.addParagraphTextItem().setTitle('Momento clave observado (opcional)').setHelpText('Ej.: dudó en el paso 3 de la donación; buscó el botón de volver.'));

  // Hoja de resultados
  const ss = SpreadsheetApp.create(TITULO + ' (resultados)');
  form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());
  SpreadsheetApp.flush();
  Utilities.sleep(2000);
  const book = SpreadsheetApp.openById(ss.getId());
  armarHojas_(book, cols);

  Logger.log('Link para responder:  ' + form.getPublishedUrl());
  Logger.log('Editar el formulario: ' + form.getEditUrl());
  Logger.log('Hoja de resultados:   ' + book.getUrl());
}

/* ------------------------------------------------------------------ */
function col_(n) { let s = ''; while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; }

function armarHojas_(ss, cols) {
  const resp = ss.getSheets().filter(function (h) { return h.getFormUrl && h.getFormUrl(); })[0] || ss.getSheets()[0];
  resp.setName('Respuestas');
  const R = "'Respuestas'!";
  const C = {}; cols.forEach(function (k, i) { C[k] = col_(i + 2); });   // A = marca temporal
  const rng = k => R + C[k] + '2:' + C[k];
  ss.getSheets().forEach(function (h) { if (h.getName() !== 'Respuestas' && h.getLastRow() === 0) ss.deleteSheet(h); });

  const head = (sh, cells) => sh.getRange(1, 1, 1, cells.length).setValues([cells]).setFontWeight('bold').setBackground('#EFECF6');

  /* ---- Puntajes por participante ---- */
  const P = ss.insertSheet('Puntajes');
  head(P, ['N.º', 'Entrevistador', 'Edad', 'Comodidad con apps', 'Donó antes', 'H', 'E', 'A', 'R', 'T', 'General', 'Nivel']);
  P.getRange('A2').setFormula('=ARRAYFORMULA(IF(' + R + 'A2:A="","",ROW(' + R + 'A2:A)-1))');
  P.getRange('B2').setFormula('=ARRAYFORMULA(IF(' + R + 'A2:A="","",' + rng('entrevistador') + '))');
  P.getRange('C2').setFormula('=ARRAYFORMULA(IF(' + R + 'A2:A="","",' + rng('edad') + '))');
  P.getRange('D2').setFormula('=ARRAYFORMULA(IF(' + R + 'A2:A="","",' + rng('comodidad') + '))');
  P.getRange('E2').setFormula('=ARRAYFORMULA(IF(' + R + 'A2:A="","",' + rng('dono') + '))');
  DIMENSIONES.forEach(function (d, i) {
    const sum = [1, 2, 3].map(j => rng(d.k + j)).join('+');
    P.getRange(2, 6 + i).setFormula('=ARRAYFORMULA(IF(' + R + 'A2:A="","",ROUND((' + sum + ')/3,2)))');
  });
  P.getRange('K2').setFormula('=ARRAYFORMULA(IF(' + R + 'A2:A="","",ROUND((F2:F+G2:G+H2:H+I2:I+J2:J)/5,2)))');
  P.getRange('L2').setFormula('=ARRAYFORMULA(IF(K2:K="","",IF(K2:K<2.5,"Crítico",IF(K2:K<3.5,"En riesgo","Fortaleza"))))');
  P.setFrozenRows(1);

  /* ---- Resumen HEART ---- */
  const S = ss.insertSheet('Resumen HEART');
  S.getRange('A1').setValue('Resumen HEART · escala 1 a 5').setFontWeight('bold').setFontSize(14);
  S.getRange('A2').setValue('Participantes que aceptaron');
  S.getRange('B2').setFormula('=COUNTIF(' + rng('consent') + ',"Acepto participar")');
  head2(S, 4, ['Dimensión', 'Promedio', '% de acuerdo (4 o 5)', 'Nivel']);
  DIMENSIONES.forEach(function (d, i) {
    const r = 5 + i, rr = [1, 2, 3].map(j => rng(d.k + j)).join(',');
    S.getRange(r, 1).setValue(d.k + ' · ' + d.nombre);
    S.getRange(r, 2).setFormula('=IFERROR(ROUND(AVERAGE(' + rr + '),2),0)');
    S.getRange(r, 3).setFormula('=IFERROR((COUNTIF(' + rng(d.k + 1) + ',">=4")+COUNTIF(' + rng(d.k + 2) + ',">=4")+COUNTIF(' + rng(d.k + 3) + ',">=4"))/(COUNT(' + rr + ')),0)').setNumberFormat('0%');
    S.getRange(r, 4).setFormula('=IF(B' + r + '=0,"-",IF(B' + r + '<2.5,"Crítico",IF(B' + r + '<3.5,"En riesgo","Fortaleza")))');
  });
  S.getRange('A10').setValue('Puntaje general').setFontWeight('bold');
  S.getRange('B10').setFormula('=IFERROR(ROUND(AVERAGE(B5:B9),2),0)').setFontWeight('bold');
  S.getRange('D10').setFormula('=IF(B10=0,"-",IF(B10<2.5,"Crítico",IF(B10<3.5,"En riesgo","Fortaleza")))').setFontWeight('bold');

  head2(S, 13, ['Código', 'Dim.', 'Interfaz', 'Pregunta', 'Promedio', '% de acuerdo', '1', '2', '3', '4', '5']);
  let r = 14, n = 1;
  DIMENSIONES.forEach(function (d) {
    PREGUNTAS[d.k].forEach(function (p, i) {
      const g = rng(d.k + (i + 1));
      S.getRange(r, 1, 1, 4).setValues([['P' + n, d.k, ETQ[p[0]], p[1]]]);
      S.getRange(r, 5).setFormula('=IFERROR(ROUND(AVERAGE(' + g + '),2),0)');
      S.getRange(r, 6).setFormula('=IFERROR(COUNTIF(' + g + ',">=4")/COUNT(' + g + '),0)').setNumberFormat('0%');
      for (let v = 1; v <= 5; v++) S.getRange(r, 6 + v).setFormula('=COUNTIF(' + g + ',' + v + ')');
      r++; n++;
    });
  });
  S.setColumnWidth(1, 260); S.setColumnWidth(4, 520); S.getRange('D14:D28').setWrap(true);
  colorNivel_(S, 'D5:D10');
  S.insertChart(S.newChart().asColumnChart().addRange(S.getRange('A4:B9')).setPosition(2, 13, 0, 0)
    .setOption('title', 'Promedio por dimensión HEART (1 a 5)').setOption('legend', { position: 'none' })
    .setOption('vAxis', { minValue: 1, maxValue: 5 }).setOption('colors', ['#8A5082']).setOption('width', 620).setOption('height', 320).build());
  S.insertChart(S.newChart().asBarChart().setStacked().addRange(S.getRange('A13:A28')).addRange(S.getRange('G13:K28'))
    .setPosition(20, 13, 0, 0).setOption('title', 'Distribución de respuestas por pregunta (1 = en desacuerdo, 5 = de acuerdo)')
    .setOption('colors', ['#D9534F', '#E8873A', '#C99A1E', '#3E9E6E', '#4A79C2']).setOption('isStacked', 'percent')
    .setOption('width', 760).setOption('height', 520).build());

  /* ---- Métricas GSM ---- */
  const G = ss.insertSheet('Métricas GSM');
  G.getRange('A1').setValue('Métricas de las matrices GSM · se calculan con las respuestas').setFontWeight('bold').setFontSize(14);
  head2(G, 3, ['Matriz', 'HEART', 'Métrica', 'Resultado', 'Meta', '¿Cumple?']);
  const pct = k => 'IFERROR(COUNTIF(' + rng(k) + ',">=4")/COUNT(' + rng(k) + '),0)';
  const filas = [
    ['1 · Donación de productos y seguimiento', 'H', '% satisfecho con registrar una donación (preg. 1 = 4 o 5)', '=' + pct('H1'), 0.8],
    ['1 · Donación de productos y seguimiento', 'E', '% que valora el seguimiento en vivo (preg. 4 = 4 o 5)', '=' + pct('E1'), 0.7],
    ['1 · Donación de productos y seguimiento', 'A', '% que entendió cómo donar sin ayuda (preg. 7 = 4 o 5)', '=' + pct('A1'), 0.8],
    ['1 · Donación de productos y seguimiento', 'R', '% que usaría la app en la próxima emergencia (preg. 10 = 4 o 5)', '=' + pct('R1'), 0.75],
    ['1 · Donación de productos y seguimiento', 'T', '% que registró la donación en 2 minutos o menos (observado)', '=IFERROR((COUNTIF(' + rng('tiempo') + ',"Menos de 1 minuto")+COUNTIF(' + rng('tiempo') + ',"1 a 2 minutos"))/COUNTA(' + rng('tiempo') + '),0)', 0.8],
    ['2 · Recolección colaborativa (voluntario)', 'H', '% cómodo y seguro al completar una recolección (preg. 2 = 4 o 5)', '=' + pct('H2'), 0.8],
    ['2 · Recolección colaborativa (voluntario)', 'E', '% motivado a responder rápido por el tiempo límite (preg. 5 = 4 o 5)', '=' + pct('E2'), 0.7],
    ['2 · Recolección colaborativa (voluntario)', 'A', '% que entendió los 4 pasos al primer intento (preg. 8 = 4 o 5)', '=' + pct('A2'), 0.8],
    ['2 · Recolección colaborativa (voluntario)', 'R', '% que volvería como voluntario (preg. 11 = 4 o 5)', '=' + pct('R2'), 0.7],
    ['2 · Recolección colaborativa (voluntario)', 'T', '% que completó las tareas sin ayuda (observado)', '=IFERROR(COUNTIF(' + rng('ayuda') + ',"No necesitó ayuda")/COUNTA(' + rng('ayuda') + '),0)', 0.85]
  ];
  filas.forEach(function (f, i) {
    const rr = 4 + i;
    G.getRange(rr, 1, 1, 3).setValues([[f[0], f[1], f[2]]]);
    G.getRange(rr, 4).setFormula(f[3]).setNumberFormat('0%');
    G.getRange(rr, 5).setValue(f[4]).setNumberFormat('0%');
    G.getRange(rr, 6).setFormula('=IF(COUNTA(' + rng('consent') + ')=0,"-",IF(D' + rr + '>=E' + rr + ',"Sí","No"))');
  });
  G.setColumnWidth(1, 300); G.setColumnWidth(3, 460);
  G.setConditionalFormatRules([
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('Sí').setBackground('#D1E7DD').setFontColor('#1E6B4A').setRanges([G.getRange('F4:F13')]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('No').setBackground('#F8D7DA').setFontColor('#B02A37').setRanges([G.getRange('F4:F13')]).build()]);
  G.insertChart(G.newChart().asBarChart().addRange(G.getRange('C3:E13')).setPosition(3, 8, 0, 0)
    .setOption('title', 'Resultado vs. meta por métrica GSM').setOption('colors', ['#8A5082', '#C9BFD8'])
    .setOption('hAxis', { format: 'percent', minValue: 0, maxValue: 1 }).setOption('width', 720).setOption('height', 460).build());

  /* ---- Segmentos ---- */
  const Sg = ss.insertSheet('Segmentos');
  Sg.getRange('A1').setValue('Puntaje general por perfil del participante').setFontWeight('bold').setFontSize(14);
  let row = 3;
  [['Edad', 'C', EDADES], ['Comodidad con apps', 'D', COMODIDAD], ['Donó antes en una emergencia', 'E', DONO]].forEach(function (seg) {
    head2(Sg, row, [seg[0], 'Participantes', 'Puntaje general']);
    const start = row + 1;
    seg[2].forEach(function (v, i) {
      Sg.getRange(start + i, 1).setValue(v);
      Sg.getRange(start + i, 2).setFormula('=COUNTIF(Puntajes!' + seg[1] + '2:' + seg[1] + ',A' + (start + i) + ')');
      Sg.getRange(start + i, 3).setFormula('=IFERROR(ROUND(AVERAGEIF(Puntajes!' + seg[1] + '2:' + seg[1] + ',A' + (start + i) + ',Puntajes!K2:K),2),0)');
    });
    if (seg[0] === 'Edad') {
      Sg.insertChart(Sg.newChart().asColumnChart().addRange(Sg.getRange('A' + row + ':A' + (start + seg[2].length - 1)))
        .addRange(Sg.getRange('C' + row + ':C' + (start + seg[2].length - 1))).setPosition(3, 6, 0, 0)
        .setOption('title', 'Puntaje general por edad').setOption('legend', { position: 'none' })
        .setOption('vAxis', { minValue: 1, maxValue: 5 }).setOption('colors', ['#FF7B89']).setOption('width', 560).setOption('height', 300).build());
    }
    row = start + seg[2].length + 1;
  });
  Sg.setColumnWidth(1, 330);

  /* ---- Ficha del participante ---- */
  const F = ss.insertSheet('Ficha');
  F.getRange('A1').setValue('Ficha del participante').setFontWeight('bold').setFontSize(16);
  F.getRange('A2').setValue('Escribe el N.º de participante →').setFontWeight('bold');
  F.getRange('B2').setValue(1).setBackground('#FFE9EC').setFontWeight('bold').setFontSize(14);
  F.getRange('B2').setDataValidation(SpreadsheetApp.newDataValidation().requireNumberBetween(1, 1000).setAllowInvalid(false).build());
  const campos = [['Fecha y hora', 'A'], ['Entrevistador/a', C.entrevistador], ['Iniciales', C.iniciales], ['Edad', C.edad], ['Distrito', C.distrito],
    ['Ocupación', C.ocupacion], ['Comodidad con apps', C.comodidad], ['Donó antes', C.dono], ['Vehículo', C.vehiculo], ['Dispositivo', C.dispositivo],
    ['Tiempo en registrar la donación', C.tiempo], ['Ayuda necesaria', C.ayuda], ['Tareas completadas', C.tareas], ['Momento clave observado', C.nota],
    ['Lo que más le gustó', C.gusto], ['Lo que le confundió', C.confuso], ['Qué cambiaría', C.mejora], ['Permiso para citar', C.cita]];
  let fr = 4;
  campos.forEach(function (c) {
    F.getRange(fr, 1).setValue(c[0]).setFontWeight('bold');
    F.getRange(fr, 2).setFormula('=IFERROR(INDEX(' + R + c[1] + ':' + c[1] + ',$B$2+1),"")').setWrap(true);
    fr++;
  });
  fr++;
  F.getRange(fr, 1).setValue('Puntajes HEART').setFontWeight('bold').setFontSize(13); fr++;
  ['H', 'E', 'A', 'R', 'T', 'General', 'Nivel'].forEach(function (k, i) {
    F.getRange(fr, 1).setValue(k === 'General' || k === 'Nivel' ? k : DIMENSIONES[i].k + ' · ' + DIMENSIONES[i].nombre).setFontWeight('bold');
    F.getRange(fr, 2).setFormula('=IFERROR(INDEX(Puntajes!' + col_(6 + i) + ':' + col_(6 + i) + ',$B$2+1),"")');
    fr++;
  });
  fr++;
  F.getRange(fr, 1).setValue('Respuestas a las 15 preguntas').setFontWeight('bold').setFontSize(13); fr++;
  let q = 1;
  DIMENSIONES.forEach(function (d) {
    PREGUNTAS[d.k].forEach(function (p, i) {
      F.getRange(fr, 1).setValue(q + '. [' + d.k + ' · ' + ETQ[p[0]] + '] ' + p[1]).setWrap(true);
      F.getRange(fr, 2).setFormula('=IFERROR(INDEX(' + R + C[d.k + (i + 1)] + ':' + C[d.k + (i + 1)] + ',$B$2+1),"")');
      fr++; q++;
    });
  });
  F.setColumnWidth(1, 420); F.setColumnWidth(2, 460);

  /* ---- Citas para la exposición ---- */
  const Q = ss.insertSheet('Citas');
  Q.getRange('A1').setValue('Comentarios autorizados para citar en la exposición').setFontWeight('bold').setFontSize(14);
  Q.getRange('A2').setValue('Solo aparecen quienes respondieron “Sí” en el permiso para citar.');
  Q.getRange('A4').setFormula('=IFERROR(QUERY(' + R + 'A1:' + col_(cols.length + 1) + ',"select ' + [C.iniciales, C.edad, C.distrito, C.gusto, C.confuso, C.mejora, C.cita].join(', ') +
    ' where ' + C.cita + ' starts with \'Sí\'",1),"Aún no hay comentarios autorizados.")');
  Q.setColumnWidths(1, 7, 220); Q.getRange('A4:G').setWrap(true);

  ss.setActiveSheet(S); ss.moveActiveSheet(1);
}

function head2(sh, row, cells) { sh.getRange(row, 1, 1, cells.length).setValues([cells]).setFontWeight('bold').setBackground('#EFECF6'); }

function colorNivel_(sh, a1) {
  const rg = sh.getRange(a1);
  sh.setConditionalFormatRules([
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('Crítico').setBackground('#F8D7DA').setFontColor('#B02A37').setRanges([rg]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('En riesgo').setBackground('#FFF3CD').setFontColor('#8A6D1C').setRanges([rg]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('Fortaleza').setBackground('#D1E7DD').setFontColor('#1E6B4A').setRanges([rg]).build()]);
}
