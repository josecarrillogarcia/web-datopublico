import { describe, expect, it } from 'vitest';
import { leerCsv, porComuna, resumirGrado, type Fila } from './resumen.js';

const colegio = (grupo: number, alumnos: string, promedio: string, [ins, ele, ade]: [string, string, string]): Fila => ({
  cod_grupo: String(grupo), nalu_lect4b_rbd: alumnos, prom_lect4b_rbd: promedio,
  palu_eda_ins_lect4b_rbd: ins, palu_eda_ele_lect4b_rbd: ele, palu_eda_ade_lect4b_rbd: ade,
});
const filas = [
  colegio(1, '30', '200', ['50,0', '30,0', '20,0']),
  colegio(1, '10', '280', ['10,0', '30,0', '60,0']),
  ...[2, 3, 4, 5].map((g) => colegio(g, '10', '260', ['20', '30', '50'])),
  colegio(5, '', '', ['', '', '']),
];

describe('simce', () => {
  it('pondera por estudiantes y omite los colegios sin resultado', () => {
    const r = resumirGrado(filas, '4b', 'lect', { 2024: filas.slice(0, 1) });
    expect(r.estudiantes).toBe(80);
    expect(r.promedio).toBe(Math.round((30 * 200 + 10 * 280 + 40 * 260) / 80));
    expect(r.porGrupo[0]).toEqual({ grupo: 'Bajo', insuficiente: 40, elemental: 30, adecuado: 30 });
    expect(r.historia).toEqual([{ anio: 2024, promedio: 200 }]);
  });

  it('se detiene si los niveles no suman 100', () => {
    expect(() => resumirGrado([colegio(1, '10', '250', ['10', '10', '10'])], '4b', 'lect', {})).toThrow('suman 30');
  });

  it('omite las comunas que la Agencia no informa', () => {
    const csv = '\uFEFFcod_com;palu_eda_ins_mate2m_com;palu_eda_ele_mate2m_com;palu_eda_ade_mate2m_com\r\n13101;50,5;30;19,5\r\n12202;;;\r\n';
    expect(porComuna(leerCsv(csv), '2m', 'mate')).toEqual({ 13101: [50.5, 30, 19.5] });
    expect(() => leerCsv('a;b\n1')).toThrow('1 columnas');
  });
});
