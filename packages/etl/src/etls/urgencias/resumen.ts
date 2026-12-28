/** Resume las atenciones de urgencia de la red pública que publica el DEIS. */
import { REGIONES } from '../../lib/comunas.js';

const DIA = 86_400_000;
const COLUMNAS = ['IdEstablecimiento', 'IdCausa', 'Total', 'fecha', 'CodigoRegion', 'CodigoComuna'] as const;

/** Causas que mostramos. Los códigos son los del DEIS; total y respiratorias ya vienen sumadas en el archivo. */
export const CAUSAS: Record<number, string> = {
  1: 'Todas las atenciones',
  2: 'Respiratorias',
  10: 'Infecciones respiratorias altas',
  3: 'Bronquitis y bronquiolitis agudas',
  5: 'Neumonía',
  4: 'Influenza',
  30: 'Covid-19 confirmado',
  29: 'Diarrea aguda',
  12: 'Circulatorias',
  18: 'Traumatismos y envenenamientos',
};

export interface Cambio { nombre: string; atenciones: number; anterior: number }
export interface ResumenUrgencias {
  fuente: string;
  archivoActualizado: string;
  desde: string;
  hasta: string;
  anteriorDesde: string;
  establecimientos: number;
  causas: Cambio[];
  semanas: { desde: string; total: number; respiratorias: number; influenza: number }[];
  regiones: Cambio[];
}
/** [atenciones, respiratorias, respiratorias un año antes] por código de comuna. */
export type UrgenciasComuna = Record<number, [number, number, number]>;

const iso = (dia: number) => new Date(dia * DIA).toISOString().slice(0, 10);
/** 1970-01-01 fue jueves. */
const lunes = (dia: number) => dia - ((dia + 3) % 7);

export class LectorUrgencias {
  private pendiente = '';
  private indice: Record<(typeof COLUMNAS)[number], number> | null = null;
  private ancho = 0;
  /** Claves "semana|causa", "semana|causa|r|región" y "semana|causa|c|comuna". */
  private readonly sumas = new Map<string, number>();
  private readonly informan = new Map<number, Set<string>>();
  private readonly dias = new Map<string, number>();

  escribir(texto: string): void {
    const lineas = (this.pendiente + texto).split('\n');
    this.pendiente = lineas.pop()!;
    for (const linea of lineas) this.leer(linea);
  }

  terminar(): void {
    if (this.pendiente.trim() !== '') throw new Error('El archivo del DEIS termina a mitad de una fila.');
    this.indice = null;
  }

  private leer(linea: string): void {
    const fila = linea.replace(/\r$/, '').split(';');
    if (!this.indice) {
      this.indice = Object.fromEntries(COLUMNAS.map((c) => {
        const i = fila.indexOf(c);
        if (i === -1) throw new Error(`Falta la columna ${c} en el archivo del DEIS.`);
        return [c, i];
      })) as Record<(typeof COLUMNAS)[number], number>;
      this.ancho = fila.length;
      return;
    }
    if (fila.length !== this.ancho) throw new Error(`Fila con ${fila.length} columnas; se esperaban ${this.ancho}.`);
    const ix = this.indice;
    const causa = Number(fila[ix.IdCausa]);
    if (!(causa in CAUSAS)) return;
    const total = Number(fila[ix.Total]);
    if (!Number.isInteger(total)) throw new Error(`Total ilegible: ${fila[ix.Total]}`);

    const fecha = fila[ix.fecha];
    let dia = this.dias.get(fecha);
    if (dia === undefined) {
      const [d, m, a] = fecha.split('/').map(Number);
      dia = Date.UTC(a, m - 1, d) / DIA;
      if (!Number.isInteger(dia)) throw new Error(`Fecha ilegible: ${fecha}`);
      this.dias.set(fecha, dia);
    }
    const base = `${lunes(dia)}|${causa}`;
    for (const clave of [base, `${base}|r|${Number(fila[ix.CodigoRegion])}`, `${base}|c|${Number(fila[ix.CodigoComuna])}`]) {
      this.sumas.set(clave, (this.sumas.get(clave) ?? 0) + total);
    }
    if (causa === 1) {
      if (!this.informan.has(dia)) this.informan.set(dia, new Set());
      this.informan.get(dia)!.add(fila[ix.IdEstablecimiento]);
    }
  }

  /**
   * Los últimos días llegan incompletos: tomamos la última semana, de lunes a domingo,
   * en que cada día informó al menos el 95% de los establecimientos habituales.
   */
  private ultimaSemana(): number {
    const cuentas = [...this.informan].map(([dia, e]) => [dia, e.size] as const).sort((a, b) => a[0] - b[0]);
    const habitual = cuentas.map(([, n]) => n).sort((a, b) => a - b)[Math.floor(cuentas.length / 2)];
    const completo = (dia: number) => (this.informan.get(dia)?.size ?? 0) >= habitual * 0.95;
    for (let semana = lunes(cuentas.at(-1)![0]); semana >= cuentas[0][0]; semana -= 7) {
      if (Array.from({ length: 7 }, (_, i) => semana + i).every(completo)) return semana;
    }
    throw new Error('Ninguna semana está completa.');
  }

  resumir(origen: { fuente: string; archivoActualizado: string }): { resumen: ResumenUrgencias; comunas: UrgenciasComuna } {
    const semana = this.ultimaSemana();
    const previa = semana - 364; // Mismo día de la semana, un año antes.
    const suma = (s: number, resto: string) => this.sumas.get(`${s}|${resto}`) ?? 0;
    if (suma(previa, '1') === 0) throw new Error('Falta la misma semana del año anterior.');
    const primera = Math.min(...this.informan.keys());

    const semanas = [];
    for (let s = lunes(primera) < primera ? lunes(primera) + 7 : primera; s <= semana; s += 7) {
      semanas.push({ desde: iso(s), total: suma(s, '1'), respiratorias: suma(s, '2'), influenza: suma(s, '4') });
    }
    const comunas: UrgenciasComuna = {};
    for (const [clave, total] of this.sumas) {
      const [s, causa, tipo, codigo] = clave.split('|');
      if (Number(s) === semana && causa === '1' && tipo === 'c' && total > 0) {
        comunas[Number(codigo)] = [total, suma(semana, `2|c|${codigo}`), suma(previa, `2|c|${codigo}`)];
      }
    }
    return {
      comunas,
      resumen: {
        ...origen,
        desde: iso(semana),
        hasta: iso(semana + 6),
        anteriorDesde: iso(previa),
        establecimientos: new Set(Array.from({ length: 7 }, (_, i) => [...this.informan.get(semana + i)!]).flat()).size,
        // El orden numérico de las claves no es el que queremos mostrar: lo decide la web.
        causas: Object.entries(CAUSAS).map(([id, nombre]) => ({ nombre, atenciones: suma(semana, id), anterior: suma(previa, id) })),
        semanas,
        regiones: Object.entries(REGIONES)
          .map(([codigo, nombre]) => ({ nombre, atenciones: suma(semana, `2|r|${codigo}`), anterior: suma(previa, `2|r|${codigo}`) })),
      },
    };
  }
}
