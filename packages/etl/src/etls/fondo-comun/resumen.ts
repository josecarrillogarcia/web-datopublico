/** Fondo Común Municipal por comuna, desde la planilla del Informe de Financiamiento Comunal de la Tesorería. */
import { buscarComuna } from '../../lib/comunas.js';

export interface FondoComun {
  anio: number;
  fuente: string;
  archivoActualizado: string;
  total: { anterior: number; actual: number };
  /** [año anterior, año del informe], en pesos de cada año, por código de comuna. */
  comunas: Record<number, [number, number]>;
}

const texto = (xml: string) =>
  [...xml.matchAll(/<t(?: [^>]*)?>([^<]*)<\/t>/g)].map((m) => m[1]).join('')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');

export const leerTextos = (xml: string) => [...xml.matchAll(/<si>(.*?)<\/si>/gs)].map((m) => texto(m[1]));

/** Celdas de una hoja de Excel, por referencia ("C5"). */
export function leerHoja(xml: string, textos: string[]): Map<string, string> {
  const celdas = new Map<string, string>();
  for (const [, atributos, contenido] of xml.matchAll(/<c ([^>]*?)>(.*?)<\/c>/gs)) {
    const ref = /r="([A-Z]+\d+)"/.exec(atributos)?.[1];
    const valor = /<v>([^<]*)<\/v>/.exec(contenido)?.[1];
    if (ref && valor !== undefined) celdas.set(ref, /t="s"/.test(atributos) ? textos[Number(valor)] : valor);
  }
  return celdas;
}

export function resumirFondo(celdas: Map<string, string>, origen: Pick<FondoComun, 'anio' | 'fuente' | 'archivoActualizado'>): FondoComun {
  const filaTitulo = [...celdas].find(([ref, v]) => ref.startsWith('B') && v === 'Etiquetas de fila')?.[0].slice(1);
  if (!filaTitulo) throw new Error('No se encontró la tabla por comuna.');
  if (Number(celdas.get(`C${filaTitulo}`)) !== origen.anio - 1 || Number(celdas.get(`D${filaTitulo}`)) !== origen.anio) {
    throw new Error(`La tabla no es de ${origen.anio - 1} y ${origen.anio}.`);
  }
  const comunas: FondoComun['comunas'] = {};
  for (let f = Number(filaTitulo) + 1; ; f++) {
    const nombre = celdas.get(`B${f}`);
    if (!nombre) throw new Error('La tabla termina sin el total.');
    const montos: [number, number] = [Number(celdas.get(`C${f}`)), Number(celdas.get(`D${f}`))];
    if (montos.some((m) => !Number.isFinite(m))) throw new Error(`Monto ilegible en ${nombre}.`);
    if (nombre === 'Total general') {
      const suma = Object.values(comunas).reduce((s, m) => s + m[1], 0);
      if (Math.abs(suma - montos[1]) > 1) throw new Error(`Las comunas suman ${suma} y el total dice ${montos[1]}.`);
      return { ...origen, total: { anterior: montos[0], actual: montos[1] }, comunas };
    }
    const comuna = buscarComuna(nombre);
    if (!comuna) throw new Error(`Comuna desconocida: ${nombre}`);
    if (comunas[comuna.codigo]) throw new Error(`Comuna repetida: ${nombre}`);
    comunas[comuna.codigo] = montos;
  }
}
