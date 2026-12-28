/**
 * Resumen por ministerio de la ejecución presupuestaria que publica DIPRES.
 *
 * El XML trae los montos acumulados del año en miles de pesos (o de dólares),
 * con filas que se contienen entre sí: subtítulo, ítem y asignación. Se suman
 * los subtítulos de gasto y se restan las transferencias al propio Gobierno
 * Central, porque quien las recibe las vuelve a informar como gasto.
 */

import { XMLParser } from 'fast-xml-parser';

export interface Montos { aprobado: number; vigente: number; ejecutado: number }
export interface Parte { nombre: string; monto: number }

export interface Ministerio extends Montos {
  codigo: string;
  nombre: string;
  /** Gasto en dólares, que DIPRES informa aparte. No está sumado a los pesos. */
  ejecutadoUsd: number;
  porTipo: Parte[];
  programas: Parte[];
}

export interface ResumenPresupuesto {
  anio: number;
  /** Último mes incluido: los montos van de enero a este mes. */
  mes: number;
  fuente: string;
  archivoActualizado: string;
  total: Montos;
  tesoroPublico: Montos;
  ministerios: Ministerio[];
}

export interface Linea extends Montos {
  partida: string;
  programa: string;
  nombrePrograma: string;
  tipo: string;
}

/** Por ahora Dato Público no cubre el Congreso Nacional (ver /metodologia#conflictos). */
const CONGRESO = '02';
const TESORO_PUBLICO = '50';

const PARTIDAS: Record<string, string> = {
  '01': 'Presidencia de la República',
  '03': 'Poder Judicial',
  '04': 'Contraloría General de la República',
  '05': 'Interior',
  '06': 'Relaciones Exteriores',
  '07': 'Economía, Fomento y Turismo',
  '08': 'Hacienda',
  '09': 'Educación',
  '10': 'Justicia y Derechos Humanos',
  '11': 'Defensa Nacional',
  '12': 'Obras Públicas',
  '13': 'Agricultura',
  '14': 'Bienes Nacionales',
  '15': 'Trabajo y Previsión Social',
  '16': 'Salud',
  '17': 'Minería',
  '18': 'Vivienda y Urbanismo',
  '19': 'Transportes y Telecomunicaciones',
  '20': 'Secretaría General de Gobierno',
  '21': 'Desarrollo Social y Familia',
  '22': 'Secretaría General de la Presidencia',
  '23': 'Ministerio Público (Fiscalía)',
  '24': 'Energía',
  '25': 'Medio Ambiente',
  '26': 'Deporte',
  '27': 'Mujer y Equidad de Género',
  '28': 'Servicio Electoral',
  '29': 'Culturas, Artes y Patrimonio',
  '30': 'Ciencia, Tecnología, Conocimiento e Innovación',
  '31': 'Gobiernos Regionales',
  '32': 'Seguridad Pública',
};

const TIPOS: Record<string, string> = {
  '21': 'Personal',
  '22': 'Bienes y servicios',
  '23': 'Pensiones y otras prestaciones',
  '24': 'Transferencias y subsidios',
  '26': 'Otros gastos',
  '29': 'Inversión y equipamiento',
  '31': 'Inversión y equipamiento',
  '33': 'Transferencias para inversión',
};
const TRANSFERENCIAS = new Set(['24', '33']);
const AL_GOBIERNO_CENTRAL = '02';
const SERVICIO_DEUDA = '34';
/** Intereses y otros gastos financieros. Amortizar deuda no es gasto. */
const INTERESES = new Set(['03', '04', '05', '06']);

function clasificar(subtitulo: string, item: string): { tipo: string; signo: 1 | -1 } | null {
  const esSubtitulo = Number(item) === 0;
  if (esSubtitulo && TIPOS[subtitulo]) return { tipo: TIPOS[subtitulo], signo: 1 };
  if (TRANSFERENCIAS.has(subtitulo) && item === AL_GOBIERNO_CENTRAL) return { tipo: TIPOS[subtitulo], signo: -1 };
  if (subtitulo === SERVICIO_DEUDA && INTERESES.has(item)) return { tipo: 'Intereses', signo: 1 };
  return null;
}

function leerMonto(valor: unknown): number {
  const monto = Number(valor === '' || valor === undefined ? 0 : valor);
  if (!Number.isFinite(monto)) throw new Error(`Monto ilegible: "${String(valor)}"`);
  return monto;
}

/** Lee el XML y devuelve solo las líneas de gasto, en pesos o dólares (no en miles). */
export function leerLineas(xml: string, anio: number, mes: number): Linea[] {
  const parser = new XMLParser({ parseTagValue: false, isArray: (nombre) => nombre === 'cabecera' || nombre === 'cuerpo' });
  const programas = parser.parse(xml)?.matriz?.cabecera;
  if (!Array.isArray(programas)) throw new Error('El XML no tiene la estructura esperada (matriz/cabecera).');

  return programas.flatMap((c) => {
    if (Number(c.periodo) !== anio || Math.abs(Number(c.semestre)) !== mes) {
      throw new Error(`El archivo es de ${c.periodo}/${c.semestre}, no de ${anio}/${mes}.`);
    }
    return (c.cuerpo ?? []).flatMap((f: Record<string, string>): Linea[] => {
      if (Number(f.asignacion) !== 0 || Number(f.subasignacion) !== 0) return [];
      const clase = clasificar(f.subtitulo, f.item);
      if (!clase) return [];
      const monto = (valor: unknown) => clase.signo * leerMonto(valor) * 1000;
      return [{
        partida: c.partida,
        programa: `${c.partida}-${c.capitulo}-${c.programa}`,
        nombrePrograma: String(c.nombre).replace(/\s+/g, ' ').trim(),
        tipo: clase.tipo,
        aprobado: monto(f.formulado),
        vigente: monto(f.vigente),
        ejecutado: monto(f.monto),
      }];
    });
  });
}

function sumar(lineas: Montos[]): Montos {
  return lineas.reduce<Montos>((t, l) => ({
    aprobado: t.aprobado + l.aprobado,
    vigente: t.vigente + l.vigente,
    ejecutado: t.ejecutado + l.ejecutado,
  }), { aprobado: 0, vigente: 0, ejecutado: 0 });
}

function agrupar(lineas: Linea[], clave: (l: Linea) => string, nombre: (l: Linea) => string): Parte[] {
  const partes = new Map<string, Parte>();
  for (const l of lineas) {
    const parte = partes.get(clave(l)) ?? { nombre: nombre(l), monto: 0 };
    parte.monto += l.ejecutado;
    partes.set(clave(l), parte);
  }
  return [...partes.values()].filter((p) => p.monto > 0).sort((a, b) => b.monto - a.monto);
}

export function resumirPresupuesto(
  pesos: Linea[],
  dolares: Linea[],
  origen: Pick<ResumenPresupuesto, 'anio' | 'mes' | 'fuente' | 'archivoActualizado'>
): ResumenPresupuesto {
  const codigos = [...new Set(pesos.map((l) => l.partida))].filter((p) => p !== CONGRESO && p !== TESORO_PUBLICO);
  const ministerios = codigos.map((codigo): Ministerio => {
    const nombre = PARTIDAS[codigo];
    if (!nombre) throw new Error(`Partida desconocida: ${codigo}. Agrégala a PARTIDAS.`);
    const lineas = pesos.filter((l) => l.partida === codigo);
    return {
      codigo,
      nombre,
      ...sumar(lineas),
      ejecutadoUsd: sumar(dolares.filter((l) => l.partida === codigo)).ejecutado,
      porTipo: agrupar(lineas, (l) => l.tipo, (l) => l.tipo),
      programas: agrupar(lineas, (l) => l.programa, (l) => l.nombrePrograma).slice(0, 5),
    };
  }).sort((a, b) => b.ejecutado - a.ejecutado);

  return {
    ...origen,
    total: sumar(ministerios),
    tesoroPublico: sumar(pesos.filter((l) => l.partida === TESORO_PUBLICO)),
    ministerios,
  };
}
