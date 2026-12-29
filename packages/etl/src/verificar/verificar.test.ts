import { describe, expect, it } from 'vitest';
import { verificarTodo } from './index.js';
import { Revision, verificarCompras, verificarCorrecciones, verificarIncendios } from './reglas.js';

describe('verificador de datos publicados', () => {
  it('los JSON de la web calzan', async () => {
    const { revisados, hallazgos } = await verificarTodo();
    expect(revisados.length).toBeGreaterThan(10);
    expect(hallazgos).toEqual([]);
  });

  const compras = () => ({
    mes: '2026-12', desde: '2026-12-01', hasta: '2026-12-22', fuente: 'https://datos-abiertos.chilecompra.cl/x',
    archivoActualizado: '2026-12-25T10:00:00Z',
    porSector: [{ nombre: 'Salud', monto: 60, ordenes: 2 }, { nombre: 'Otros', monto: 40, ordenes: 1 }],
    grupos: { todos: { ordenes: 3, monto: 100, porModalidad: [{ monto: 100 }], topOrganismos: [{ monto: 60 }], mayoresOrdenes: [{ codigo: 'a', fecha: '2026-12-05', monto: 60 }] } },
  });

  it('detecta sectores que no suman el total', () => {
    const c = compras();
    c.porSector[0].monto = 90;
    const r = new Revision('x');
    verificarCompras(r, c, new Date('2026-12-28'));
    expect(r.hallazgos.map((h) => h.regla)).toContain('sectores suman el total (monto)');
  });

  it('detecta una orden excluida que se coló en la lista', () => {
    const c = compras();
    c.grupos.todos.mayoresOrdenes[0].codigo = '766406-6-SE26';
    const r = new Revision('x');
    verificarCompras(r, c, new Date('2026-12-28'));
    expect(r.hallazgos.map((h) => h.regla)).toContain('orden excluida en la lista');
  });

  it('detecta una fuente que no es la oficial', () => {
    const c = compras();
    c.fuente = 'https://ejemplo.com/compras.zip';
    const r = new Revision('x');
    verificarCompras(r, c, new Date('2026-12-28'));
    expect(r.hallazgos.map((h) => h.regla)).toContain('fuente');
  });

  it('detecta regiones que no suman el total de incendios', () => {
    const r = new Revision('incendios/temporada.json');
    verificarIncendios(r, 'incendios/temporada.json', {
      fuente: 'https://www.conaf.cl/x', fecha: '2026-12-28',
      total: { incendios: { actual: 10, anterior: 5 }, hectareas: { actual: 1, anterior: 1 } },
      regiones: [{ incendios: { actual: 4, anterior: 5 }, hectareas: { actual: 1, anterior: 1 } }],
    }, new Date('2026-12-28'));
    expect(r.hallazgos.map((h) => h.regla)).toContain('regiones suman el total (incendios, actual)');
  });

  it('pide que cada corrección diga qué cambió y por qué', () => {
    const r = new Revision('correcciones.json');
    verificarCorrecciones(r, [{ fecha: '2026-12-20', tablero: 'Compras', antes: 'x', ahora: 'y', motivo: '' }], new Date('2026-12-28'));
    expect(r.hallazgos.map((h) => h.detalle)).toContain('la corrección 1 no tiene motivo');
  });
});

import { comparar } from './comparar.js';

describe('comparación con la fuente', () => {
  const base = { archivoActualizado: '2026-12-25T10:00:00Z', total: { monto: 100 }, filas: [{ n: 1 }, { n: 2 }] };

  it('calza cuando los números son iguales', () => {
    expect(comparar(base, structuredClone(base)).estado).toBe('calza');
  });

  it('avisa cuando la fuente se actualizó después de publicar', () => {
    const nuevo = { ...structuredClone(base), archivoActualizado: '2026-12-28T10:00:00Z', total: { monto: 120 } };
    const r = comparar(base, nuevo);
    expect(r.estado).toBe('fuente-nueva');
    expect(r.detalle[0]).toContain('total.monto');
  });

  it('falla cuando cambian los números con la misma versión de la fuente', () => {
    const nuevo = structuredClone(base);
    nuevo.filas.pop();
    const r = comparar(base, nuevo);
    expect(r.estado).toBe('no-calza');
    expect(r.detalle[0]).toContain('2 elementos, fuente 1');
  });
});
