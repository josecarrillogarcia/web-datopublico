import { describe, expect, it } from 'vitest';
import { LectorLicitaciones, porMunicipalidad, resumirLicitaciones, tamano } from './resumen.js';

const LE = 'Licitación Pública Entre 100 y 1000 UTM (LE)';
const ENCABEZADO = '"Codigo";"Link";"CodigoExterno";"Descripcion";"Tipo de Adquisicion";"Estado";"NombreOrganismo";"sector";"RutProveedor";"Rubro1"';
const fila = (codigo: string, rut: string, cambios: { tipo?: string; estado?: string; organismo?: string; texto?: string } = {}) =>
  `1;"http://www.mercadopublico.cl/fichaLicitacion.html?idLicitacion=${codigo}";"${codigo}";"${cambios.texto ?? 'x'}";"${cambios.tipo ?? LE}";` +
  `"${cambios.estado ?? 'Adjudicada'}";"${cambios.organismo ?? 'HOSPITAL'}";"Salud";"${rut}";"SERVICIOS DE ASEO"`;
const origen = { desde: 'x', hasta: 'x', fuente: 'x', archivosActualizados: { primero: 'x', ultimo: 'x' }, descartadasPorDano: 0 };

function leer(filas: string[], porte = 7) {
  const texto = [ENCABEZADO, ...filas].join('\r\n') + '\r\n';
  const lector = new LectorLicitaciones();
  for (let i = 0; i < texto.length; i += porte) lector.escribir(texto.slice(i, i + porte));
  return lector.terminar();
}
const resumir = (...filas: string[]) => resumirLicitaciones(leer(filas).licitaciones, origen);

describe('licitaciones', () => {
  it('cuenta proveedores distintos, no filas', () => {
    const r = resumir(fila('1-1-LE26', '1-9'), fila('1-1-LE26', '1-9'), fila('1-2-LE26', '1-9'), fila('1-2-LE26', '2-7'));
    expect(r.adjudicadas).toBe(2);
    expect(r.unOferente).toBe(1);
    expect(r.porOferentes.map((t) => t.licitaciones)).toEqual([1, 1, 0, 0, 0]);
    expect(r.porSector).toEqual([{ nombre: 'Salud', adjudicadas: 2, unOferente: 1 }]);
  });

  it('deja fuera las privadas y el Congreso, y separa las que no se adjudicaron', () => {
    const r = resumir(
      fila('1-1-LE26', '1-9'),
      fila('1-2-E226', '1-9', { tipo: 'Licitación Privada Entre 100 y 1000 UTM (E2)' }),
      fila('1-3-LE26', '1-9', { organismo: 'SENADO' }),
      fila('1-4-LE26', '1-9', { estado: 'Desierta (o art. 3 ó 9 Ley 19.886)' }),
      fila('1-5-LE26', '1-9', { estado: 'Cerrada' }),
      fila('1-6-LE26', '1-9', { estado: 'Revocada' }),
      fila('1-7-LE26', 'NA', { estado: 'Revocada' }),
    );
    expect(r).toMatchObject({ conOferta: 4, adjudicadas: 1, desiertas: 1, sinResultado: 1, detenidas: 1, unOferente: 1 });
  });

  it('acepta saltos de línea dentro de un campo', () => {
    expect(resumir(fila('1-1-LE26', '1-9', { texto: 'uno\r\n2;dos' })).adjudicadas).toBe(1);
  });

  it('descarta la licitación completa si una fila viene dañada, sin perder las que siguen', () => {
    const sanas = Array.from({ length: 30 }, (_, i) => fila(`2-${i}-LE26`, '1-9'));
    const { licitaciones, descartadas } = leer([
      fila('1-1-LE26', '1-9'), fila('1-1-LE26', '2-7').replace('"x";', '"x;'), ...sanas,
    ]);
    expect(descartadas).toBe(1);
    expect(licitaciones).toHaveLength(30);
  });

  it('se detiene si hay demasiadas filas dañadas', () => {
    expect(() => leer([fila('1-1-LE26', '1-9'), fila('1-1-LE26', '2-7').replace('"x";', '"x;')])).toThrow('dañadas');
  });

  it('agrupa por tamaño según el tipo', () => {
    expect(tamano(LE)).toBe('De 100 a 1.000 UTM');
    expect(tamano('Licitación Pública MOP (O1)')).toBe('Otros tipos');
  });

  it('cuenta por municipalidad, sin corporaciones ni otros organismos', () => {
    const { licitaciones } = leer([
      fila('1-1-LE26', '1-9', { organismo: 'I MUNICIPALIDAD DE NUNOA' }),
      fila('1-2-LE26', '1-9', { organismo: 'ILUSTRE MUNICIPALIDAD DE NUNOA' }),
      fila('1-2-LE26', '2-7', { organismo: 'ILUSTRE MUNICIPALIDAD DE NUNOA' }),
      fila('1-3-LE26', '1-9', { organismo: 'CORPORACION MUNICIPAL DE NUNOA' }),
      fila('1-4-LE26', '1-9', { organismo: 'I MUNICIPALIDAD DE NUNOA', estado: 'Cerrada' }),
    ]);
    expect(porMunicipalidad(licitaciones)).toEqual({ 13120: [2, 1] });
  });
});
