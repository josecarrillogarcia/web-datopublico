import { describe, expect, it } from 'vitest';
import { leerLineas, resumirPresupuesto } from './resumen.js';

const fila = (subtitulo: string, item: string, asignacion: string, monto: number) =>
  `<cuerpo><subtitulo>${subtitulo}</subtitulo><item>${item}</item><asignacion>${asignacion}</asignacion><subasignacion>000</subasignacion>
   <nombre>x</nombre><formulado>${monto}</formulado><vigente>${monto * 2}</vigente><monto>${monto}</monto></cuerpo>`;
const programa = (partida: string, filas: string, codigo = '01') =>
  `<cabecera><periodo>2026</periodo><semestre>-10</semestre><partida>${partida}</partida><capitulo>01</capitulo>
   <programa>${codigo}</programa><nombre>PROGRAMA ${partida}-${codigo}</nombre>${filas}</cabecera>`;
const xml = (...programas: string[]) => `<?xml version="1.0"?><matriz>${programas.join('')}</matriz>`;
const origen = { anio: 2026, mes: 10, fuente: 'x', archivoActualizado: '2026-12-07T00:00:00.000Z' };
const resumir = (pesos: string, dolares = xml(programa('06', ''))) =>
  resumirPresupuesto(leerLineas(pesos, 2026, 10), leerLineas(dolares, 2026, 10), origen);

describe('presupuesto', () => {
  it('suma subtítulos una sola vez y convierte de miles a pesos', () => {
    const r = resumir(xml(programa('16', fila('21', '000', '0000', 5) + fila('21', '01', '0000', 5) + fila('21', '01', '0010', 5))));
    expect(r.total).toEqual({ aprobado: 5000, vigente: 10000, ejecutado: 5000 });
  });

  it('descuenta lo transferido al Gobierno Central, también por programa', () => {
    const r = resumir(xml(
      programa('16', fila('24', '000', '0000', 10) + fila('24', '01', '0000', 3) + fila('24', '02', '0000', 7)),
      programa('16', fila('22', '000', '0000', 7), '02'),
    ));
    expect(r.total.ejecutado).toBe(10_000);
    expect(r.ministerios[0].programas.map((p) => p.monto)).toEqual([7000, 3000]);
  });

  it('no cuenta ingresos, amortización de deuda, préstamos ni compra de activos financieros', () => {
    const r = resumir(xml(programa('16', ['05', '30', '32', '34'].map((s) => fila(s, '000', '0000', 9)).join('') + fila('34', '01', '0000', 5) + fila('34', '03', '0000', 4))));
    expect(r.ministerios[0].porTipo).toEqual([{ nombre: 'Intereses', monto: 4000 }]);
  });

  it('deja fuera al Congreso y separa el Tesoro Público', () => {
    const r = resumir(xml(...['02', '16', '50'].map((p) => programa(p, fila('21', '000', '0000', 1)))));
    expect(r.ministerios.map((m) => m.codigo)).toEqual(['16']);
    expect(r.total.ejecutado).toBe(1000);
    expect(r.tesoroPublico.ejecutado).toBe(1000);
  });

  it('informa los dólares aparte', () => {
    const r = resumir(xml(programa('06', fila('21', '000', '0000', 2))), xml(programa('06', fila('21', '000', '0000', 3))));
    expect(r.ministerios[0]).toMatchObject({ ejecutado: 2000, ejecutadoUsd: 3000 });
  });

  it('rechaza un archivo de otro mes y una partida desconocida', () => {
    expect(() => leerLineas(xml(programa('16', '')), 2026, 9)).toThrow('no de 2026/9');
    expect(() => resumir(xml(programa('99', fila('21', '000', '0000', 1))))).toThrow('Partida desconocida');
  });
});
