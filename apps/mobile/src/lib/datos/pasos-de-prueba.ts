import { hoyEnColombia } from '@makers/conocimiento';
import { costoPrestamo, costoTarjeta, formatearCOP, type Leccion, netoConAuxilio } from '@makers/core';

/**
 * Solo desarrollo: una lección con todos los tipos de paso (y sus variantes del Módulo 1) para revisar el reproductor. No es contenido: no aparece en un build de producción.
 */
export function leccionDePrueba(): Leccion {
  const doce = costoTarjeta(2_400_000, 26.5, 12);
  const prestamo = costoPrestamo(2_400_000, 18.9, 12, 4_800);
  // Desprendible ficticio con las cifras de core (nada a mano). El error del "Caza el error" es la salud al doble.
  const bruto = 3_500_000;
  const n = netoConAuxilio(bruto, hoyEnColombia());
  const desprendible = {
    titulo: 'Desprendible de ejemplo · Empresa Ejemplo S.A.S.',
    zonas: [
      { id: 'encabezado', nombre: 'Encabezado', explicacion: 'Quién te paga, a quién y qué periodo es.', renglones: [{ id: 'empleado', etiqueta: 'Empleado', valor: 'Valentina Ejemplo' }, { id: 'periodo', etiqueta: 'Periodo', valor: '1 al 30 de noviembre' }] },
      { id: 'devengados', nombre: 'Devengados', explicacion: 'Lo que ganaste en el periodo.', renglones: [{ id: 'basico', etiqueta: 'Salario básico', valor: formatearCOP(bruto) }, { id: 'auxilio', etiqueta: 'Auxilio de transporte', valor: formatearCOP(n.auxilio) }] },
      { id: 'deducciones', nombre: 'Deducciones', explicacion: 'Lo que te descuentan antes de pagarte.', renglones: [{ id: 'salud', etiqueta: 'Salud 4 %', valor: formatearCOP(n.salud) }, { id: 'pension', etiqueta: 'Pensión 4 %', valor: formatearCOP(n.pension) }] },
      { id: 'totales', nombre: 'Totales', explicacion: 'Lo que te llega a la cuenta.', renglones: [{ id: 'neto', etiqueta: 'Neto a pagar', valor: formatearCOP(n.neto) }] },
    ],
  };
  const conError = {
    ...desprendible,
    zonas: desprendible.zonas.map((z) => (z.id === 'deducciones' ? { ...z, renglones: z.renglones.map((r) => (r.id === 'salud' ? { ...r, valor: formatearCOP(n.salud * 2) } : r)) } : z)),
  };
  return {
    id: 'prueba.todos-los-pasos',
    titulo: 'Todos los tipos de paso',
    minutos: 5,
    pasos: [
      { tipo: 'idea', titulo: 'Una idea', texto: 'Así se ve un paso de idea, con Luca explicando.', tuyo: 'Y así se ve lo que es tuyo, con tus números.' },
      { tipo: 'opcion_multiple', pregunta: '¿Cuál es la respuesta correcta?', opciones: [{ id: 'a', texto: 'Esta no' }, { id: 'b', texto: 'Esta sí' }], correcta: 'b', siAcierta: 'Bien.', siFalla: 'Esa no. Prueba otra.' },
      { tipo: 'estimar', pregunta: '¿Cuánto es medio salario de $3.000.000?', min: 0, max: 3_000_000, paso: 100_000, respuesta: 1_500_000, cuenta: '$3.000.000 ÷ 2' },
      { tipo: 'ordenar', pregunta: 'Ordena del uno al tres.', tarjetas: [{ id: 'dos', texto: 'Dos' }, { id: 'uno', texto: 'Uno' }, { id: 'tres', texto: 'Tres' }], ordenCorrecto: ['uno', 'dos', 'tres'] },
      { tipo: 'repartir', pregunta: 'Reparte $500.000.', total: 500_000, paso: 50_000, destinos: [{ id: 'a', texto: 'Colchón' }, { id: 'b', texto: 'Un gusto' }] },
      {
        tipo: 'comparar',
        pregunta: 'Pagar $2.400.000 a 12 meses: tarjeta al 26,5 % o préstamo al 18,9 % con seguro.',
        caminos: [
          { id: 't', titulo: 'Diferir en la tarjeta', total: doce.total, cuotaMensual: doce.primeraCuota, meses: 12 },
          { id: 'p', titulo: 'Préstamo con seguro', total: prestamo.total, cuotaMensual: prestamo.primeraCuota, meses: 12 },
        ],
      },
      {
        tipo: 'clasificar',
        pregunta: '¿Fijo o cambia?',
        grupos: [{ id: 'fijo', texto: 'Fijo' }, { id: 'cambia', texto: 'Cambia' }],
        tarjetas: [{ id: 'arriendo', texto: 'Arriendo', grupo: 'fijo' }, { id: 'salidas', texto: 'Salidas', grupo: 'cambia' }, { id: 'plan', texto: 'Plan del celular', grupo: 'fijo' }],
      },
      {
        tipo: 'simular',
        pregunta: 'Mueve los años: $100.000 al mes con una tasa de ejemplo del 10 % efectivo anual.',
        calculo: 'ahorro_compuesto',
        parametros: { aporteMensual: 100_000, tasaEA: 10 },
        variable: { etiqueta: 'Años guardando', min: 1, max: 20, paso: 1, inicial: 5 },
        etiquetas: { base: 'Lo que puso', resultado: 'Lo que tiene' },
      },
      {
        tipo: 'simular',
        pregunta: 'Mueve el salario bruto y mira qué pasa al cruzar dos salarios mínimos.',
        calculo: 'neto',
        parametros: {},
        variable: { etiqueta: 'Salario bruto', min: 1_500_000, max: 8_000_000, paso: 50_000, inicial: 3_000_000 },
        etiquetas: { base: 'Salario bruto', resultado: 'Te llega' },
      },
      {
        tipo: 'simular',
        pregunta: 'Tu neto: escribe tu salario bruto. Va uno de ejemplo.',
        calculo: 'neto',
        parametros: {},
        entrada: 'campo',
        variable: { etiqueta: 'Tu salario bruto', min: 1_500_000, max: 8_000_000, paso: 50_000, inicial: 4_000_000 },
        etiquetas: { base: 'Salario bruto', resultado: 'Te llega' },
      },
      // Módulo 1 (issue #5).
      { tipo: 'estimar', prediccion: true, pregunta: 'Predicción, sin nota: ¿cuánto te llega de un bruto de $3.500.000?', min: 2_500_000, max: 3_500_000, paso: 10_000, respuesta: n.neto, cuenta: 'Bruto menos salud y pensión, más el auxilio de transporte.' },
      {
        tipo: 'clasificar',
        pregunta: '¿Quién lo paga: tú, tu empresa o ambos?',
        grupos: [{ id: 'tu', texto: 'Tú' }, { id: 'empresa', texto: 'Tu empresa' }, { id: 'ambos', texto: 'Ambos' }],
        tarjetas: [{ id: 'arl', texto: 'ARL', grupo: 'empresa' }, { id: 'salud', texto: 'Salud', grupo: 'ambos' }, { id: 'libre', texto: 'Un crédito de libranza', grupo: 'tu' }, { id: 'caja', texto: 'Caja de compensación', grupo: 'empresa' }],
      },
      {
        tipo: 'voltear',
        pregunta: 'Voltea cada tarjeta.',
        tarjetas: [{ id: 'bruto', frente: 'Bruto', reverso: 'Lo que dice tu contrato, antes de descuentos.' }, { id: 'neto', frente: 'Neto', reverso: 'Lo que te llega a la cuenta.' }],
      },
      {
        tipo: 'emparejar',
        pregunta: 'Une cada aporte con su destino y para qué sirve.',
        columnas: [
          { titulo: 'Aporte', elementos: [{ id: 'salud', texto: 'Salud' }, { id: 'pension', texto: 'Pensión' }] },
          { titulo: 'Destino', elementos: [{ id: 'eps', texto: 'EPS' }, { id: 'fondo', texto: 'Fondo de pensiones' }] },
          { titulo: 'Para qué', elementos: [{ id: 'citas', texto: 'Citas y medicamentos' }, { id: 'vejez', texto: 'Tu vejez' }] },
        ],
        parejas: [['salud', 'eps', 'citas'], ['pension', 'fondo', 'vejez']],
      },
      {
        tipo: 'tocar_zona',
        modo: 'ubicar',
        documento: desprendible,
        preguntas: [{ id: 'q1', pregunta: 'Toca dónde está lo que te descuentan.', zona: 'deducciones' }, { id: 'q2', pregunta: 'Toca dónde ves lo que te llega.', zona: 'totales' }],
      },
      {
        tipo: 'tocar_zona',
        modo: 'error',
        pregunta: 'Caza el error: uno de estos renglones está mal.',
        documento: conError,
        error: { zona: 'deducciones', renglon: 'salud', explicacion: `La salud es el 4 % del bruto: ${formatearCOP(n.salud)}, no ${formatearCOP(n.salud * 2)}.` },
      },
      { tipo: 'regla', texto: 'Comparo el total, no la cuota.' },
      { tipo: 'accion', texto: 'Una acción fuera de la app.', comoSeComprueba: 'Tocas "Ya lo hice".' },
    ],
  };
}
