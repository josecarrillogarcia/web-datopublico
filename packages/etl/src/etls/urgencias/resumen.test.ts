import { describe, expect, it } from 'vitest';
import { LectorUrgencias } from './resumen.js';

const ENCABEZADO = 'IdEstablecimiento;IdCausa;Total;fecha;CodigoRegion;CodigoComuna';
const fecha = (iso: string, mas: number) => {
  const [a, m, d] = new Date(Date.parse(iso) + mas * 86_400_000).toISOString().slice(0, 10).split('-');
  return `${d}/${m}/${a}`;
};
/** Una semana en que un establecimiento informa `total` atenciones diarias, la mitad respiratorias. */
const semana = (lunes: string, total: number, dias = 7) =>
  Array.from({ length: dias }, (_, i) => [
    `1;1;${total};${fecha(lunes, i)};13;13101`, `1;2;${total / 2};${fecha(lunes, i)};13;13101`, `1;99;7;${fecha(lunes, i)};13;13101`,
  ]).flat();

function leer(filas: string[], porte = 11) {
  const texto = [ENCABEZADO, ...filas].join('\r\n') + '\r\n';
  const lector = new LectorUrgencias();
  for (let i = 0; i < texto.length; i += porte) lector.escribir(texto.slice(i, i + porte));
  lector.terminar();
  return lector.resumir({ fuente: 'x', archivoActualizado: 'x' });
}

describe('urgencias', () => {
  it('toma la última semana completa y la compara con la de 364 días antes', () => {
    const { resumen, comunas } = leer([...semana('2025-12-15', 10), ...semana('2026-12-14', 20), ...semana('2026-12-21', 30, 3)]);
    expect(resumen).toMatchObject({ desde: '2026-12-14', hasta: '2026-12-20', anteriorDesde: '2025-12-15', establecimientos: 1 });
    expect(resumen.causas.find((c) => c.nombre === 'Todas las atenciones')).toEqual({ nombre: 'Todas las atenciones', atenciones: 140, anterior: 70 });
    expect(resumen.regiones.find((r) => r.nombre === 'Metropolitana')).toMatchObject({ atenciones: 70, anterior: 35 });
    expect(comunas).toEqual({ 13101: [140, 70, 35] });
  });

  it('se detiene si falta el año anterior, una fila viene cortada o el archivo queda a medias', () => {
    expect(() => leer(semana('2026-12-14', 20))).toThrow('año anterior');
    expect(() => leer(['1;1;20'])).toThrow('3 columnas');
    const lector = new LectorUrgencias();
    lector.escribir(`${ENCABEZADO}\n1;1;20;14/12`);
    expect(() => lector.terminar()).toThrow('mitad de una fila');
  });
});
