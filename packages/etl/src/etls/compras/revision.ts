/**
 * Órdenes que se dejan fuera de los totales porque el monto informado parece
 * tener un error de moneda en la fuente. No se corrige el dato: la página las
 * lista con su motivo. Antes de publicar un mes nuevo, revisar las órdenes que
 * imprime `etl:compras` y agregar aquí las que correspondan.
 */
const MONEDA = 'El monto figura en UF, pero su tamaño calza con pesos.';

export const EXCLUIDAS_POR_REVISION: Record<string, string> = {
  '4058-318-SE26': MONEDA, // Lonquimay, seguros de inmuebles y vehículos
  '4058-357-SE26': MONEDA, // Lonquimay, seguros de inmuebles y vehículos
  '766406-4-SE26': MONEDA, // Poder Judicial, bidones de agua, septiembre
  '766406-5-SE26': MONEDA, // Poder Judicial, bidones de agua, octubre
  '766406-6-SE26': MONEDA, // Poder Judicial, bidones de agua, noviembre
};
