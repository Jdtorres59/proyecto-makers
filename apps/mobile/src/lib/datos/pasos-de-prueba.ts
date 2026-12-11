import { costoPrestamo, costoTarjeta, type Leccion } from '@makers/core';

/**
 * Solo desarrollo: una lección con todos los tipos de paso para revisar el reproductor. No es contenido: no aparece en un build de producción.
 */
export function leccionDePrueba(): Leccion {
  const doce = costoTarjeta(2_400_000, 26.5, 12);
  const prestamo = costoPrestamo(2_400_000, 18.9, 12, 4_800);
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
      { tipo: 'regla', texto: 'Comparo el total, no la cuota.' },
      { tipo: 'accion', texto: 'Una acción fuera de la app.', comoSeComprueba: 'Tocas "Ya lo hice".' },
    ],
  };
}
