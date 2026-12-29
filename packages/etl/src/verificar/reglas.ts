/**
 * Verificador de datos. Revisa los JSON que publica la web (apps/web/src/data)
 * antes de que lleguen a main: que las partes sumen el total, que las fechas
 * calcen, que la fuente sea la oficial y que no haya números imposibles.
 *
 * No vuelve a bajar los archivos de las fuentes: eso lo hace cada ETL. Lo que
 * revisa es que el resumen publicado sea coherente consigo mismo y con lo que
 * se sabe de la fuente. Una falla detiene la revisión automática de GitHub.
 */
import { EXCLUIDAS_POR_REVISION } from '@datopublico/compras';

export type Hallazgo = { archivo: string; regla: string; detalle: string };

/** Dominios desde los que cada conjunto puede citar su fuente. */
export const FUENTES_OFICIALES: Record<string, string[]> = {
  compras: ['transparenciachc.blob.core.windows.net', 'datos-abiertos.chilecompra.cl'],
  licitaciones: ['datos-abiertos.chilecompra.cl', 'transparenciachc.blob.core.windows.net'],
  presupuesto: ['www.dipres.gob.cl'],
  incendios: ['www.conaf.cl', 'media.senapred.cl'],
  urgencias: ['deis.minsal.cl'],
  simce: ['informacionestadistica.agenciaeducacion.cl'],
  'fondo-comun': ['web.tesoreria.cl'],
};

type Json = any;

export class Revision {
  hallazgos: Hallazgo[] = [];
  constructor(private archivo: string) {}

  falla(regla: string, detalle: string) {
    this.hallazgos.push({ archivo: this.archivo, regla, detalle });
  }

  /** Dos cifras que deben ser iguales, con un margen para redondeos. */
  igual(regla: string, a: number, b: number, margen = 0) {
    if (!Number.isFinite(a) || !Number.isFinite(b) || Math.abs(a - b) > margen) {
      this.falla(regla, `${fmt(a)} no calza con ${fmt(b)} (diferencia ${fmt(a - b)}, margen ${fmt(margen)})`);
    }
  }

  /** Recorre el objeto y marca números negativos o que no son números. */
  numerosValidos(o: Json, ruta = '') {
    if (typeof o === 'number') {
      if (!Number.isFinite(o)) this.falla('número inválido', `${ruta} = ${o}`);
      else if (o < 0) this.falla('número negativo', `${ruta} = ${o}`);
    } else if (Array.isArray(o)) {
      o.forEach((v, i) => this.numerosValidos(v, `${ruta}[${i}]`));
    } else if (o && typeof o === 'object') {
      for (const [k, v] of Object.entries(o)) this.numerosValidos(v, ruta ? `${ruta}.${k}` : k);
    }
  }

  fuente(conjunto: string, url: unknown, campo = 'fuente') {
    const permitidos = FUENTES_OFICIALES[conjunto] ?? [];
    let host = '';
    try {
      const u = new URL(String(url));
      if (u.protocol !== 'https:') throw new Error();
      host = u.hostname;
    } catch {
      this.falla('fuente', `${campo} no es una dirección https válida: ${url}`);
      return;
    }
    if (!permitidos.includes(host)) this.falla('fuente', `${campo} apunta a ${host}, que no está entre las fuentes oficiales de ${conjunto}`);
  }

  /** Una fecha ISO válida que no esté en el futuro. */
  fecha(campo: string, valor: unknown, hoy = new Date()) {
    const d = new Date(String(valor));
    if (Number.isNaN(d.getTime())) this.falla('fecha', `${campo} no es una fecha: ${valor}`);
    else if (d.getTime() > hoy.getTime() + 36e5 * 24) this.falla('fecha', `${campo} está en el futuro: ${valor}`);
  }
}

const fmt = (n: number) => (Number.isFinite(n) ? new Intl.NumberFormat('es-CL', { maximumFractionDigits: 2 }).format(n) : String(n));
const suma = (xs: Json[], f: (x: Json) => number) => xs.reduce((s, x) => s + f(x), 0);

export function verificarCompras(r: Revision, c: Json, hoy = new Date()) {
  r.numerosValidos(c);
  r.fuente('compras', c.fuente);
  r.fecha('archivoActualizado', c.archivoActualizado, hoy);
  if (!/^\d{4}-\d{2}$/.test(c.mes)) r.falla('periodo', `mes con formato raro: ${c.mes}`);
  if (!String(c.desde).startsWith(c.mes) || !String(c.hasta).startsWith(c.mes)) r.falla('periodo', `desde ${c.desde} y hasta ${c.hasta} deben caer en ${c.mes}`);
  if (c.desde > c.hasta) r.falla('periodo', `desde ${c.desde} es posterior a hasta ${c.hasta}`);
  const todos = c.grupos?.todos;
  if (!todos) return r.falla('estructura', 'falta el grupo "todos"');
  // Cada sector redondea su monto, así que se permite un peso por sector.
  r.igual('sectores suman el total (monto)', suma(c.porSector, (s) => s.monto), todos.monto, c.porSector.length);
  r.igual('sectores suman el total (órdenes)', suma(c.porSector, (s) => s.ordenes), todos.ordenes);
  for (const [nombre, g] of Object.entries<Json>(c.grupos)) {
    r.igual(`modalidades suman el grupo ${nombre}`, suma(g.porModalidad, (m) => m.monto), g.monto, g.porModalidad.length);
    if (g.monto > todos.monto) r.falla('grupo mayor que el total', `${nombre}: ${fmt(g.monto)} > ${fmt(todos.monto)}`);
    if (g.topOrganismos.some((o: Json) => o.monto > g.monto)) r.falla('organismo mayor que su grupo', nombre);
    for (const o of g.mayoresOrdenes) {
      if (o.codigo in EXCLUIDAS_POR_REVISION) r.falla('orden excluida en la lista', `${o.codigo} está marcada para excluir y aparece en ${nombre}`);
      if (o.fecha < c.desde || o.fecha > c.hasta) r.falla('orden fuera del periodo', `${o.codigo} tiene fecha ${o.fecha}`);
    }
    const montos = g.mayoresOrdenes.map((o: Json) => o.monto);
    if (montos.some((m: number, i: number) => i > 0 && m > montos[i - 1])) r.falla('orden', `mayores órdenes de ${nombre} no están de mayor a menor`);
  }
}

export function verificarPresupuesto(r: Revision, p: Json, hoy = new Date()) {
  r.numerosValidos(p);
  r.fuente('presupuesto', p.fuente);
  r.fecha('archivoActualizado', p.archivoActualizado, hoy);
  for (const k of ['aprobado', 'vigente', 'ejecutado']) {
    r.igual(`ministerios suman el total (${k})`, suma(p.ministerios, (m) => m[k]), p.total[k], p.ministerios.length);
  }
  if (p.mes < 1 || p.mes > 12) r.falla('periodo', `mes ${p.mes}`);
}

export function verificarIncendios(r: Revision, archivo: string, d: Json, hoy = new Date()) {
  r.numerosValidos(d);
  if (archivo.endsWith('temporada.json')) {
    r.fuente('incendios', d.fuente);
    r.fecha('fecha', d.fecha, hoy);
    for (const k of ['incendios', 'hectareas']) {
      for (const s of ['actual', 'anterior']) {
        r.igual(`regiones suman el total (${k}, ${s})`, suma(d.regiones, (x) => x[k][s]), d.total[k][s], k === 'hectareas' ? 0.05 * d.regiones.length : 0);
      }
    }
  } else if (archivo.endsWith('bosques.json')) {
    r.fuente('incendios', d.fuente);
    for (const k of ['nativo', 'plantaciones', 'mixto']) r.igual(`regiones suman el total (${k})`, suma(d.regiones, (x) => x[k]), d.total[k]);
  } else if (archivo.endsWith('historia.json')) {
    r.fuente('incendios', d.fuente);
    r.fuente('incendios', d.fuenteReciente, 'fuenteReciente');
    const t = d.temporadas.map((x: Json) => x.temporada);
    if (t.some((x: string, i: number) => i > 0 && x <= t[i - 1])) r.falla('orden', 'las temporadas no van en orden');
  }
}

export function verificarUrgencias(r: Revision, u: Json, hoy = new Date()) {
  r.numerosValidos(u);
  r.fuente('urgencias', u.fuente);
  r.fecha('archivoActualizado', u.archivoActualizado, hoy);
  const total = u.causas.find((c: Json) => c.nombre === 'Todas las atenciones');
  const resp = u.causas.find((c: Json) => c.nombre === 'Respiratorias');
  const ultima = u.semanas.at(-1);
  if (!total || !resp) return r.falla('estructura', 'faltan las causas "Todas las atenciones" o "Respiratorias"');
  if (ultima?.desde !== u.desde) r.falla('periodo', `la última semana (${ultima?.desde}) no es la publicada (${u.desde})`);
  r.igual('última semana calza con el total', ultima.total, total.atenciones);
  r.igual('última semana calza con respiratorias', ultima.respiratorias, resp.atenciones);
  r.igual('regiones suman las respiratorias', suma(u.regiones, (x) => x.atenciones), resp.atenciones);
  for (const c of u.causas) if (c.atenciones > total.atenciones) r.falla('causa mayor que el total', c.nombre);
}

export function verificarLicitaciones(r: Revision, l: Json) {
  r.numerosValidos(l);
  r.fuente('licitaciones', l.fuente);
  r.igual('resultados suman las licitaciones con oferta', l.adjudicadas + l.desiertas + l.sinResultado + l.detenidas, l.conOferta);
  r.igual('oferentes suman las adjudicadas', suma(l.porOferentes, (x) => x.licitaciones), l.adjudicadas);
  r.igual('sectores suman las adjudicadas', suma(l.porSector, (x) => x.adjudicadas), l.adjudicadas);
  r.igual('tamaños suman las adjudicadas', suma(l.porTamano, (x) => x.adjudicadas), l.adjudicadas);
  r.igual('sectores suman las de un oferente', suma(l.porSector, (x) => x.unOferente), l.unOferente);
}

export function verificarSimce(r: Revision, s: Json) {
  r.numerosValidos(s);
  r.fuente('simce', s.fuente);
  for (const x of s.resultados) {
    const niveles = [x.niveles, ...x.porGrupo];
    for (const n of niveles) r.igual(`niveles suman 100% (${x.grado} ${x.prueba}${n.grupo ? `, ${n.grupo}` : ''})`, n.insuficiente + n.elemental + n.adecuado, 100, 0.2);
  }
}

export function verificarFondoComun(r: Revision, f: Json, comunas: Set<number>) {
  r.numerosValidos(f);
  r.fuente('fondo-comun', f.fuente);
  r.igual('comunas suman el total (actual)', suma(Object.values(f.comunas), (v: Json) => v[1]), f.total.actual);
  r.igual('comunas suman el total (anterior)', suma(Object.values(f.comunas), (v: Json) => v[0]), f.total.anterior);
  codigosComunas(r, f.comunas, comunas);
}

/** Que cada código de comuna exista en el listado oficial de 346 comunas. */
export function codigosComunas(r: Revision, datos: Record<string, unknown>, comunas: Set<number>) {
  const fuera = Object.keys(datos).filter((k) => !comunas.has(Number(k)));
  if (fuera.length) r.falla('comuna desconocida', fuera.slice(0, 5).join(', '));
}

/** Cada corrección publicada tiene que decir cuándo, dónde, qué cambió y por qué. */
export function verificarCorrecciones(r: Revision, lista: Json, hoy = new Date()) {
  if (!Array.isArray(lista)) return r.falla('estructura', 'correcciones.json debe ser una lista');
  lista.forEach((c: Json, i: number) => {
    for (const campo of ['fecha', 'tablero', 'antes', 'ahora', 'motivo']) {
      if (typeof c?.[campo] !== 'string' || !c[campo].trim()) r.falla('corrección incompleta', `la corrección ${i + 1} no tiene ${campo}`);
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(c?.fecha ?? '')) r.falla('fecha', `la corrección ${i + 1} tiene fecha ${c?.fecha}; usa AAAA-MM-DD`);
    else r.fecha(`corrección ${i + 1}`, c.fecha, hoy);
    if (i > 0 && c?.fecha > lista[i - 1]?.fecha) r.falla('orden', 'las correcciones deben ir de la más nueva a la más antigua');
  });
}
