/**
 * Lee el catálogo de informes del Laboratorio Ambiental de la DGA y lo deja como una tabla de mediciones.
 * Una medición es un parámetro en una estación, en la fecha de muestreo de un informe.
 */

/** Versión del formato que publica la DGA. Si cambia, el ETL se detiene para revisar antes de cargar. */
export const FORMATO = 'LADGA-5.10-01-01';
export const SITIO = 'https://sniaqa.mop.gob.cl/informes-laboratorio-ambiental/';

interface EstacionFuente { n: number; nombre: string; corto?: string; codigo?: string; fecha: string; hora?: string }
interface ParametroFuente {
  clave: string; nombre?: string; grupo?: string; unidad?: string; acreditado?: boolean;
  metodo?: string; ld?: string; valores: string[];
}
interface Llamada { simbolo: string; texto: string }
interface InformeFuente {
  id: string; numero: string; tipoMuestra: string; fechaIngreso: string; fechaEmision: string;
  validacion: string; observaciones: Llamada[]; notas: string[];
  estaciones: EstacionFuente[]; parametros: ParametroFuente[]; archivo: string;
}
export interface CatalogoFuente { formato: string; generado: string; informes: InformeFuente[] }

export interface Medicion {
  informe: string;
  /** Código BNA de la estación de la DGA o, si el informe no lo trae, "sin-codigo:" y el nombre normalizado. */
  estacion: string;
  /** true si el informe no traía el código y lo asignamos por el nombre del punto. */
  codigoPorNombre?: true;
  fecha: string;
  hora: string;
  parametro: string;
  /** null si el informe no trae un número (no medido, muestra rechazada, sin lectura). */
  valor: number | null;
  /** true si el informe dice "< límite": el valor es el límite de detección, no una concentración. */
  bajoLimite: boolean;
  limiteDeteccion: number | null;
  unidad: string;
  /** Texto original del informe, cuando no es un número simple o lleva una llamada. */
  nota?: string;
}
export interface Informe {
  id: string;
  numero: string;
  tipo: string;
  ingreso: string;
  emision: string;
  muestras: number;
  pdf: string;
  validacion: string;
  observaciones: Llamada[];
  /** false si el informe estaba en una carga anterior y ya no aparece en el catálogo de la DGA. */
  enCatalogo: boolean;
}
export interface Estacion {
  /** Igual que Medicion.estacion. */
  clave: string;
  /** Código BNA de la DGA; null en puntos que no son estaciones de la red, como canales o puntos del derrame. */
  codigo: string | null;
  nombre: string;
}

/** Nombre sin tildes, prefijos de punto ("P3 -"), paréntesis ni palabras de enlace, para comparar puntos. */
export function normalizarNombre(nombre: string, conParentesis = false): string {
  const base = nombre.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  return (conParentesis ? base.replace(/[()]/g, ' ') : base.replace(/\([^)]*\)/g, ' '))
    .replace(/^\s*p\d+\s*[-–]?\s*/, '')
    .replace(/\b(fra|nsca|obs|mp\d*(\.\d+)?|[abc])\b[-.]?/g, ' ')
    .replace(/\b(de|del|la|el|en|junta|con|despues|antes|rio|estero)\b/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}
export interface Parametro { clave: string; nombre: string; grupo: string; unidad: string; metodo: string; acreditado: boolean }
export interface BaseLaboratorio {
  fuente: string;
  sitio: string;
  formato: string;
  /** Fecha en que la DGA generó el catálogo. */
  generado: string;
  informes: Informe[];
  estaciones: Estacion[];
  parametros: Parametro[];
  mediciones: Medicion[];
}

/** "28-01-2026" → "2026-01-28". */
export function fechaIso(texto: string): string {
  const m = /^(\d{2})-(\d{2})-(\d{4})$/.exec(texto.trim());
  if (!m) throw new Error(`Fecha ilegible: ${texto}`);
  return `${m[3]}-${m[2]}-${m[1]}`;
}

/** "0,007 mg/L" o "1.234,5" → número; null si no hay número. */
export function numero(texto: string): number | null {
  const m = /^(\d[\d.]*(?:,\d+)?)/.exec(texto.trim());
  if (!m) return null;
  const crudo = m[1];
  // Con coma decimal el punto es de miles. Sin coma, un punto es ambiguo: no lo adivinamos.
  if (!crudo.includes(',') && crudo.includes('.')) return null;
  const valor = Number(crudo.replace(/\./g, '').replace(',', '.'));
  return Number.isFinite(valor) ? valor : null;
}

export function leerValor(texto: string, llamadas: Llamada[]): Pick<Medicion, 'valor' | 'bajoLimite' | 'nota'> {
  const limpio = texto.trim();
  const llamada = /^\*+$/.test(limpio) ? llamadas.find((l) => l.simbolo === limpio) : undefined;
  if (llamada) return { valor: null, bajoLimite: false, nota: llamada.texto };
  const bajoLimite = limpio.startsWith('<');
  const cifra = bajoLimite ? limpio.slice(1).trim() : limpio;
  const valor = numero(cifra);
  if (valor === null) return { valor: null, bajoLimite: false, nota: limpio || 'Sin valor' };
  // Un número simple, con o sin unidad pegada ("11,8°C"), no necesita nota.
  const simple = /^\d[\d.]*(?:,\d+)?\s*(?:°C)?$/.test(cifra);
  return simple ? { valor, bajoLimite } : { valor, bajoLimite, nota: limpio };
}

/** Convierte el catálogo de la DGA. Se detiene si la estructura no es la esperada. */
export function leerCatalogo(catalogo: CatalogoFuente): Omit<BaseLaboratorio, 'fuente' | 'sitio'> {
  if (catalogo.formato !== FORMATO) throw new Error(`La DGA cambió el formato a ${catalogo.formato}; se esperaba ${FORMATO}.`);
  if (!Array.isArray(catalogo.informes) || catalogo.informes.length === 0) throw new Error('El catálogo de la DGA viene sin informes.');
  const informes: Informe[] = [];
  const estaciones = new Map<string, Estacion>();
  const parametros = new Map<string, Parametro>();
  const mediciones: Medicion[] = [];
  // Primero los puntos con código, para reconocer por nombre los que vienen sin él.
  const porNombre = new Map<string, string>();
  for (const inf of catalogo.informes) {
    for (const e of inf.estaciones) {
      const codigo = (e.codigo ?? '').trim() || /BNA\s*([0-9]{8}-[0-9kK])/.exec(e.nombre)?.[1];
      if (!codigo) continue;
      for (const n of [e.nombre, e.corto ?? '']) if (normalizarNombre(n)) porNombre.set(normalizarNombre(n), codigo);
    }
  }
  const ubicar = (e: EstacionFuente): { clave: string; codigo: string | null; porNombre: boolean } => {
    const propio = (e.codigo ?? '').trim();
    if (propio) return { clave: propio, codigo: propio, porNombre: false };
    const enNombre = /BNA\s*([0-9]{8}-[0-9kK])/.exec(e.nombre)?.[1];
    if (enNombre) return { clave: enNombre, codigo: enNombre, porNombre: true };
    const normal = normalizarNombre(e.corto || e.nombre);
    // Algunos informes ponen la ubicación entre paréntesis: "Río San Francisco en FRA NSCA Obs. (antes junta estero Yerba Loca)".
    const conocido = porNombre.get(normal) ?? porNombre.get(normalizarNombre(e.nombre, true));
    if (conocido) return { clave: conocido, codigo: conocido, porNombre: true };
    return { clave: `sin-codigo:${normal}`, codigo: null, porNombre: false };
  };
  for (const inf of catalogo.informes) {
    const puntos = inf.estaciones.map((e) => {
      const u = ubicar(e);
      if (!estaciones.has(u.clave) || u.codigo === (e.codigo ?? '').trim()) {
        estaciones.set(u.clave, { clave: u.clave, codigo: u.codigo, nombre: (e.corto || e.nombre).trim() });
      }
      return u;
    });
    informes.push({
      id: inf.id,
      numero: inf.numero,
      tipo: inf.tipoMuestra,
      ingreso: fechaIso(inf.fechaIngreso),
      emision: fechaIso(inf.fechaEmision),
      muestras: inf.estaciones.length,
      pdf: new URL(inf.archivo, SITIO).href,
      validacion: inf.validacion,
      observaciones: inf.observaciones ?? [],
      enCatalogo: true,
    });
    for (const p of inf.parametros) {
      if (!Array.isArray(p.valores) || p.valores.length !== inf.estaciones.length) {
        throw new Error(`Informe ${inf.id}, ${p.clave}: ${p.valores?.length ?? 0} valores para ${inf.estaciones.length} estaciones.`);
      }
      parametros.set(p.clave, {
        clave: p.clave, nombre: p.nombre ?? p.clave, grupo: p.grupo ?? '', unidad: p.unidad ?? '', metodo: p.metodo ?? '', acreditado: p.acreditado === true,
      });
      const limiteDeteccion = p.ld ? numero(p.ld) : null;
      p.valores.forEach((texto, i) => {
        const e = inf.estaciones[i];
        mediciones.push({
          informe: inf.id,
          estacion: puntos[i].clave,
          ...(puntos[i].porNombre ? { codigoPorNombre: true as const } : {}),
          fecha: fechaIso(e.fecha),
          hora: e.hora ?? '',
          parametro: p.clave,
          ...leerValor(texto, inf.observaciones ?? []),
          limiteDeteccion,
          unidad: p.unidad ?? '',
        });
      });
    }
  }
  const porTexto = <T>(a: T[], clave: (x: T) => string) => a.sort((x, y) => clave(x).localeCompare(clave(y)));
  return {
    formato: catalogo.formato,
    generado: catalogo.generado,
    informes: porTexto(informes, (i) => i.emision + i.id),
    estaciones: porTexto([...estaciones.values()], (e) => e.clave),
    parametros: porTexto([...parametros.values()], (p) => p.grupo + p.clave),
    mediciones: porTexto(mediciones, (m) => `${m.fecha}|${m.estacion}|${m.parametro}|${m.informe}`),
  };
}

/**
 * Une la carga nueva con la guardada. Los informes que ya no están en el catálogo se conservan
 * marcados con enCatalogo: false, para no perder historia si la DGA recorta su lista.
 */
export function combinar(nueva: BaseLaboratorio, anterior: BaseLaboratorio | null): { base: BaseLaboratorio; nuevos: string[]; retirados: string[] } {
  if (!anterior) return { base: nueva, nuevos: nueva.informes.map((i) => i.id), retirados: [] };
  const vigentes = new Set(nueva.informes.map((i) => i.id));
  const previos = new Set(anterior.informes.map((i) => i.id));
  const retiradosInf = anterior.informes.filter((i) => !vigentes.has(i.id)).map((i) => ({ ...i, enCatalogo: false }));
  const retirados = new Set(retiradosInf.map((i) => i.id));
  const unir = <T>(a: T[], b: T[], clave: (x: T) => string) => [...new Map([...a, ...b].map((x) => [clave(x), x])).values()];
  const base: BaseLaboratorio = {
    ...nueva,
    informes: [...nueva.informes, ...retiradosInf].sort((x, y) => (x.emision + x.id).localeCompare(y.emision + y.id)),
    estaciones: unir(anterior.estaciones, nueva.estaciones, (e) => e.clave).sort((x, y) => x.clave.localeCompare(y.clave)),
    parametros: unir(anterior.parametros, nueva.parametros, (p) => p.clave).sort((x, y) => (x.grupo + x.clave).localeCompare(y.grupo + y.clave)),
    mediciones: [...nueva.mediciones, ...anterior.mediciones.filter((m) => retirados.has(m.informe))]
      .sort((x, y) => `${x.fecha}|${x.estacion}|${x.parametro}|${x.informe}`.localeCompare(`${y.fecha}|${y.estacion}|${y.parametro}|${y.informe}`)),
  };
  return { base, nuevos: [...vigentes].filter((id) => !previos.has(id)), retirados: [...retirados] };
}
