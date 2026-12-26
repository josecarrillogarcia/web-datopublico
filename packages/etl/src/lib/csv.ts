/**
 * Lector de CSV por partes, para archivos de cientos de MB que no conviene
 * cargar completos en memoria. Acepta separadores, comillas y saltos de línea
 * dentro de un campo entre comillas.
 */
export class LectorCsv {
  private campo = '';
  private fila: string[] = [];
  private entreComillas = false;
  private comillaPendiente = false;

  constructor(
    private readonly alLeerFila: (fila: string[]) => void,
    private readonly separador = ';'
  ) {}

  escribir(texto: string): void {
    let i = 0;
    const n = texto.length;

    while (i < n) {
      if (this.comillaPendiente) {
        // Una comilla dentro de un campo: doble es literal, simple lo cierra.
        this.comillaPendiente = false;
        if (texto[i] === '"') {
          this.campo += '"';
          i++;
          continue;
        }
        this.entreComillas = false;
      }

      if (this.entreComillas) {
        const fin = texto.indexOf('"', i);
        if (fin === -1) {
          this.campo += texto.slice(i);
          return;
        }
        this.campo += texto.slice(i, fin);
        this.comillaPendiente = true;
        i = fin + 1;
        continue;
      }

      const c = texto[i];
      if (c === '"') {
        this.entreComillas = true;
      } else if (c === this.separador) {
        this.cerrarCampo();
      } else if (c === '\n') {
        this.cerrarFila();
      } else if (c !== '\r') {
        this.campo += c;
      }
      i++;
    }
  }

  terminar(): void {
    if (this.entreComillas && !this.comillaPendiente) {
      throw new Error('El CSV termina dentro de un campo entre comillas: archivo incompleto.');
    }
    if (this.campo !== '' || this.fila.length > 0) this.cerrarFila();
  }

  private cerrarCampo(): void {
    this.fila.push(this.campo);
    this.campo = '';
  }

  private cerrarFila(): void {
    this.cerrarCampo();
    const fila = this.fila;
    this.fila = [];
    this.alLeerFila(fila);
  }
}
