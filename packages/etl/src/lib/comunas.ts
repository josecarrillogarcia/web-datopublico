/** Las 346 comunas, con su código oficial y la forma de encontrarlas por nombre. */
import { readFileSync } from 'node:fs';

export interface Comuna { codigo: number; nombre: string }

export const COMUNAS: Comuna[] = JSON.parse(readFileSync(new URL('../../../../apps/web/src/data/comunas.json', import.meta.url), 'utf8'));

export const REGIONES: Record<number, string> = {
  15: 'Arica y Parinacota', 1: 'Tarapacá', 2: 'Antofagasta', 3: 'Atacama', 4: 'Coquimbo', 5: 'Valparaíso',
  13: 'Metropolitana', 6: "O'Higgins", 7: 'Maule', 16: 'Ñuble', 8: 'Biobío', 9: 'La Araucanía', 14: 'Los Ríos',
  10: 'Los Lagos', 11: 'Aysén', 12: 'Magallanes',
};

const clave = (nombre: string) =>
  nombre.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z]/g, '');

/** Nombres que las fuentes escriben de otra forma. */
const ALIAS: Record<string, string> = {
  SANFCOMOSTAZAL: 'MOSTAZAL', SANFRANCISCODEMOSTAZAL: 'MOSTAZAL', GRALLAGOS: 'GENERALLAGOS', PUERTONATALES: 'NATALES',
  PUERTOSAAVEDRA: 'SAAVEDRA', LACALERA: 'CALERA', PAIHUANO: 'PAIGUANO', TREHUACO: 'TREGUACO', AYSEN: 'AISEN',
  COYHAIQUE: 'COIHAIQUE', MARCHIGUE: 'MARCHIHUE', LLAYLLAY: 'LLAILLAY', SANVICENTEDETAGUATAGUA: 'SANVICENTE',
  CABODEHORNOS: 'CABODEHORNOSEXNAVARINO',
};
const porClave = new Map<string, Comuna>();
for (const comuna of COMUNAS) porClave.set(clave(comuna.nombre), comuna);

export function buscarComuna(nombre: string): Comuna | undefined {
  const k = clave(nombre);
  const inverso = Object.keys(ALIAS).find((a) => ALIAS[a] === k);
  return porClave.get(k) ?? porClave.get(ALIAS[k] ?? '') ?? porClave.get(inverso ?? '');
}
