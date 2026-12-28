import { EXCLUIDAS_POR_REVISION, UMBRAL_OTRA_MONEDA, UMBRAL_PESOS } from '@datopublico/compras';

/**
 * Órdenes tan grandes que un error cambiaría los totales. En otra moneda el
 * umbral es menor, porque ahí se concentran los errores de la fuente.
 */
export function necesitaRevision(o: { codigo: string; moneda: string; montoClp: number }): boolean {
  return o.codigo in EXCLUIDAS_POR_REVISION || o.montoClp > (o.moneda === 'CLP' ? UMBRAL_PESOS : UMBRAL_OTRA_MONEDA);
}
