import { describe, expect, it } from 'vitest';
import { leerHoja, leerTextos, resumirFondo } from './resumen.js';

const textos = leerTextos('<si><t>Etiquetas de fila</t></si><si><t>ÑUÑOA</t></si><si><r><t xml:space="preserve">AYSE</t></r><r><t>N</t></r></si><si><t>Total general</t></si>');
const fila = (n: number, texto: number, a: number, b: number) => `<c r="B${n}" t="s"><v>${texto}</v></c><c r="C${n}"><v>${a}</v></c><c r="D${n}"><v>${b}</v></c>`;
const hoja = (total: number, extra = '') => leerHoja(fila(4, 0, 2024, 2025) + fila(5, 1, 10, 20) + fila(6, 2, 5, 7) + extra + fila(extra ? 8 : 7, 3, 15, total), textos);
const origen = { anio: 2025, fuente: 'x', archivoActualizado: 'x' };

describe('fondo común municipal', () => {
  it('lee los montos por comuna, también con otra escritura', () => {
    const r = resumirFondo(hoja(27), origen);
    expect(r.total).toEqual({ anterior: 15, actual: 27 });
    expect(r.comunas).toEqual({ 13120: [10, 20], 11201: [5, 7] });
  });

  it('se detiene si no cuadra, se repite una comuna o cambia el año', () => {
    expect(() => resumirFondo(hoja(99), origen)).toThrow('suman 27');
    expect(() => resumirFondo(hoja(47, fila(7, 1, 10, 20)), origen)).toThrow('repetida');
    expect(() => resumirFondo(hoja(27), { ...origen, anio: 2026 })).toThrow('2025 y 2026');
  });
});
