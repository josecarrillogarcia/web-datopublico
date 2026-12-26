import { describe, expect, it } from 'vitest';
import { LectorCsv } from '../../lib/csv.js';
import { LectorOrdenes, esCongreso, esEducacion, leerMonto, resumirMes, type Orden } from './resumen.js';

function leerCsv(partes: string[]): string[][] {
  const filas: string[][] = [];
  const lector = new LectorCsv((f) => filas.push(f));
  partes.forEach((p) => lector.escribir(p));
  lector.terminar();
  return filas;
}

const orden = (cambios: Partial<Orden>): Orden => ({
  codigo: '1-1-SE26', nombre: 'Compra', estado: 'Aceptada', fechaEnvio: '2026-11-05', montoClp: 100, moneda: 'CLP',
  montoOriginal: 100, sector: 'Salud', organismoId: '1', organismo: 'HOSPITAL', proveedor: 'P', modalidad: 'Licitación', ...cambios,
});
const origen = { fuente: 'x', archivoActualizado: '2026-12-25T10:00:00.000Z' };

describe('LectorCsv', () => {
  it('respeta saltos de línea, separadores y comillas dentro de un campo, en cualquier corte', () => {
    const texto = 'a;b\r\n"uno;\n ""dos""";2\r\n';
    const esperado = [['a', 'b'], ['uno;\n "dos"', '2']];
    for (let i = 0; i <= texto.length; i++) expect(leerCsv([texto.slice(0, i), texto.slice(i)])).toEqual(esperado);
  });
  it('avisa si el archivo está cortado', () => expect(() => leerCsv(['a;"b'])).toThrow());
});

describe('montos y organismos', () => {
  it('lee coma decimal y notación científica, y rechaza lo demás', () => {
    expect(leerMonto('771928,01')).toBe(771928.01);
    expect(leerMonto('2e+10')).toBe(2e10);
    expect(() => leerMonto('NA')).toThrow();
    expect(() => leerMonto('')).toThrow();
  });
  it('reconoce el Congreso sin confundirlo con otros', () => {
    expect(esCongreso('Cámara de Diputadas y Diputados')).toBe(true);
    expect(esCongreso('SENADO')).toBe(true);
    expect(esCongreso('BIBLIOTECA DEL CONGRESO NACIONAL')).toBe(true);
    expect(esCongreso('SERVICIO NACIONAL DE LA DISCAPACIDAD')).toBe(false);
  });
  it('arma Educación por nombre, sin municipios', () => {
    expect(esEducacion('JUNTA NACIONAL DE JARDINES         INFANTILES')).toBe(true);
    expect(esEducacion('SERVICIO LOCAL DE EDUCACIÓN PÚBLICA AYSÉN')).toBe(true);
    expect(esEducacion('CORP MUNICIPAL DE EDUCACION Y SAL')).toBe(false);
  });
});

describe('LectorOrdenes', () => {
  it('cuenta una vez cada orden aunque tenga varios ítems', () => {
    const cab = ['Codigo', 'Nombre', 'Estado', 'FechaEnvio', 'MontoTotalOC_PesosChilenos', 'TipoMonedaOC', 'MontoTotalOC', 'sector', 'CodigoOrganismoPublico', 'OrganismoPublico', 'NombreProveedor', 'EsTratoDirecto', 'EsCompraAgil', 'ProcedenciaOC', 'CodigoAbreviadoTipoOC'];
    const fila = ['1-1-SE26', 'N', 'Aceptada', '2026-11-05', '10,5', 'CLP', '10,5', 'Salud', '1', 'HOSPITAL', 'P', 'NA', 'Si', '', 'AG'];
    const l = new LectorOrdenes();
    [cab, fila, fila].forEach((f) => l.leer(f));
    expect([...l.ordenes.values()]).toMatchObject([{ montoClp: 10.5, modalidad: 'Compra ágil' }]);
  });
  it('falla si cambia el formato de la fuente', () => expect(() => new LectorOrdenes().leer(['Codigo'])).toThrow());
});

describe('resumirMes', () => {
  it('deja fuera el Congreso, las canceladas y las órdenes en revisión', () => {
    const r = resumirMes('2026-11', [
      orden({}),
      orden({ codigo: '2', organismoId: '2', organismo: 'SENADO', montoClp: 1000 }),
      orden({ codigo: '3', estado: 'Cancelacion solicitada', montoClp: 1000 }),
      orden({ codigo: '4058-318-SE26', montoClp: 1000, moneda: 'CLF' }),
    ], origen);
    expect(r.grupos.todos).toMatchObject({ ordenes: 1, monto: 100, organismos: 1 });
    expect(r.excluidas).toHaveLength(1);
    expect(r.cancelacionSolicitada).toBe(1);
    expect(JSON.stringify(r)).not.toContain('SENADO');
    expect(r.parcial).toBe(false);
  });
  it('marca el mes en curso como parcial', () => {
    const doce = Array.from({ length: 12 }, (_, i) => orden({ codigo: `${i}`, fechaEnvio: '2026-12-22' }));
    const r = resumirMes('2026-12', [...doce, orden({ codigo: 'x', fechaEnvio: '2026-12-23' })], origen);
    expect(r).toMatchObject({ parcial: true, hasta: '2026-12-22' });
  });
  it('falla si trae órdenes de otro mes', () => {
    expect(() => resumirMes('2026-10', [orden({})], origen)).toThrow();
  });
});
