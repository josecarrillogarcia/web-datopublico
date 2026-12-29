import { describe, expect, it } from 'vitest';
import { FORMATO, combinar, leerCatalogo, leerValor, normalizarNombre, numero, type BaseLaboratorio, type CatalogoFuente } from './resumen.js';

const parametro = (clave: string, valores: string[], ld = '0,007 mg/L') => ({
  clave, nombre: clave, grupo: 'Metales y metaloides totales', unidad: 'mg/L', acreditado: true, metodo: 'SM 3120 B', ld, valores,
});
const informe = (id: string, estaciones: { nombre: string; codigo?: string }[], parametros: ReturnType<typeof parametro>[]) => ({
  id, numero: id.replace('-', '/'), tipoMuestra: 'INCIDENCIA AMBIENTAL', fechaIngreso: '01-12-2026', fechaEmision: '05-12-2026',
  validacion: 'https://firmador.mop.gob.cl/x', observaciones: [{ simbolo: '*', texto: 'PARÁMETRO SUSPENDIDO, CLIENTE EN CONOCIMIENTO' }], notas: [],
  estaciones: estaciones.map((e, i) => ({ n: i + 1, corto: e.nombre, fecha: '01-12-2026', hora: '10:00', ...e })),
  parametros, archivo: `api/informes/Informe de ensayo ${id}.pdf`,
});
const catalogo = (informes: ReturnType<typeof informe>[]): CatalogoFuente => ({ formato: FORMATO, generado: '2026-12-27', informes });
const base = (c: CatalogoFuente): BaseLaboratorio => ({ fuente: 'x', sitio: 'x', ...leerCatalogo(c) });

describe('agua-dga', () => {
  it('lee coma decimal, "<" de límite de detección y llamadas con asterisco', () => {
    expect(numero('0,007 mg/L')).toBe(0.007);
    expect(numero('1.234,5')).toBe(1234.5);
    expect(numero('12.5')).toBeNull();
    expect(leerValor('< 0,007', [])).toEqual({ valor: 0.007, bajoLimite: true });
    expect(leerValor('11,80°C', [])).toEqual({ valor: 11.8, bajoLimite: false });
    expect(leerValor('*', [{ simbolo: '*', texto: 'NO REGISTRADO' }])).toEqual({ valor: null, bajoLimite: false, nota: 'NO REGISTRADO' });
    expect(leerValor('Sin lectura', [])).toEqual({ valor: null, bajoLimite: false, nota: 'Sin lectura' });
  });

  it('asigna el código de la DGA a puntos sin código cuando el nombre coincide', () => {
    expect(normalizarNombre('P2- Río San Francisco antes de Estero Yerba Loca')).toBe(normalizarNombre('RÍO SAN FRANCISCO ANTES ESTERO YERBA LOCA'));
    const r = leerCatalogo(catalogo([
      informe('208-24', [{ nombre: 'RÍO SAN FRANCISCO ANTES ESTERO YERBA LOCA', codigo: '05721002-8' }], [parametro('Mn', ['0,050'])]),
      informe('405-26', [{ nombre: 'P2- Río San Francisco antes de Estero Yerba Loca', codigo: '' }, { nombre: 'P1- Confluencia La Disputada' }], [parametro('Mn', ['49,2', '*'])]),
    ]));
    const dic = r.mediciones.filter((m) => m.informe === '405-26');
    expect(dic[0]).toMatchObject({ estacion: '05721002-8', codigoPorNombre: true, valor: 49.2, fecha: '2026-12-01', limiteDeteccion: 0.007 });
    expect(dic[1]).toMatchObject({ estacion: 'sin-codigo:confluencia disputada', valor: null, nota: 'PARÁMETRO SUSPENDIDO, CLIENTE EN CONOCIMIENTO' });
    expect(r.informes[1].pdf).toBe('https://sniaqa.mop.gob.cl/informes-laboratorio-ambiental/api/informes/Informe%20de%20ensayo%20405-26.pdf');
  });

  it('se detiene si cambia el formato o un parámetro no calza con las estaciones', () => {
    expect(() => leerCatalogo({ ...catalogo([]), formato: 'OTRO' })).toThrow('cambió el formato');
    expect(() => leerCatalogo(catalogo([]))).toThrow('sin informes');
    expect(() => leerCatalogo(catalogo([informe('1-26', [{ nombre: 'A', codigo: '1' }], [parametro('Cu', ['1', '2'])])]))).toThrow('2 valores para 1 estaciones');
  });

  it('conserva los informes que la DGA saca de su catálogo y no duplica al repetir la carga', () => {
    const completo = base(catalogo([
      informe('1-26', [{ nombre: 'A', codigo: '1' }], [parametro('Cu', ['1,0'])]),
      informe('2-26', [{ nombre: 'A', codigo: '1' }], [parametro('Cu', ['2,0'])]),
    ]));
    const recortado = base(catalogo([informe('2-26', [{ nombre: 'A', codigo: '1' }], [parametro('Cu', ['2,0'])])]));
    const { base: unida, retirados, nuevos } = combinar(recortado, completo);
    expect(retirados).toEqual(['1-26']);
    expect(nuevos).toEqual([]);
    expect(unida.informes.find((i) => i.id === '1-26')?.enCatalogo).toBe(false);
    expect(unida.mediciones).toHaveLength(2);
    expect(combinar(completo, completo).base).toEqual(completo);
  });
});
