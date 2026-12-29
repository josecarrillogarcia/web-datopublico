import { describe, expect, it } from 'vitest';
import { resumirIncendios } from './resumen.js';

const fila = (nombre: string, ...n: (number | string)[]) =>
  `<tr class=""><td><strong>${nombre}</strong></td>${n.map((v, i) => `${i === 3 ? '<td class=""></td>' : ''}<td class="numero"><span>(-5%)</span>&nbsp;&nbsp;${v}</td>`).join('')}</tr>`;
const informe = (total: number, regiones = 16) => `
  <p>Período de Incendios Forestales 2026-2027</p><p>Fecha: 28-12-2026 Hora 21:15:02, actualización</p>
  <h2>2. RESUMEN ACUMULADO</h2><table><tr><td>Per\uFFFDodo actual</td><td></td><td></td><td></td><td></td><td></td><td></td><td></td></tr>
  ${Array.from({ length: regiones }, (_, i) => fila(`Región ${i}`, 2, 3, 2.5, 10.25, '', 1)).join('')}
  ${fila('Total', total, 48, 40, 164, 0, 16)}</table>`;

describe('incendios forestales', () => {
  it('lee la fecha, las regiones y el total', () => {
    const r = resumirIncendios(informe(32), 'x');
    expect(r).toMatchObject({ temporada: '2026-2027', temporadaAnterior: '2025-2026', fecha: '2026-12-28', hora: '21:15' });
    expect(r.regiones[0]).toEqual({
      nombre: 'Región 0',
      incendios: { actual: 2, anterior: 3, promedio: 2.5 },
      hectareas: { actual: 10.25, anterior: 0, promedio: 1 },
    });
    expect(r.total.hectareas.actual).toBe(164);
  });

  it('se detiene si no cuadra, falta una región o cambia el formato', () => {
    expect(() => resumirIncendios(informe(99), 'x')).toThrow('suman 32');
    expect(() => resumirIncendios(informe(30, 15), 'x')).toThrow('16 regiones');
    expect(() => resumirIncendios('<html></html>', 'x')).toThrow('formato');
  });
});
