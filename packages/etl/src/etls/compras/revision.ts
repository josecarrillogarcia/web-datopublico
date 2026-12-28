/**
 * Órdenes que se dejan fuera de los totales porque el monto informado parece
 * tener un error de moneda en la fuente. No se corrige el dato: la página las
 * lista con su motivo. Estas son las ya conocidas; las nuevas se deciden en el
 * panel, en /admin/compras.
 */
const MONEDA = 'El monto figura en UF, pero su tamaño calza con pesos.';

export const EXCLUIDAS_POR_REVISION: Record<string, string> = {
  '4058-318-SE26': MONEDA, // Lonquimay, seguros de inmuebles y vehículos
  '4058-357-SE26': MONEDA, // Lonquimay, seguros de inmuebles y vehículos
  '766406-4-SE26': MONEDA, // Poder Judicial, bidones de agua, septiembre
  '766406-5-SE26': MONEDA, // Poder Judicial, bidones de agua, octubre
  '766406-6-SE26': MONEDA, // Poder Judicial, bidones de agua, noviembre
};

/**
 * Órdenes tan grandes que un error cambiaría los totales. En otra moneda el
 * umbral es menor, porque ahí se concentran los errores de la fuente.
 */
export function necesitaRevision(o: { codigo: string; moneda: string; montoClp: number }): boolean {
  return o.codigo in EXCLUIDAS_POR_REVISION || o.montoClp > (o.moneda === 'CLP' ? 10e9 : 1e9);
}
