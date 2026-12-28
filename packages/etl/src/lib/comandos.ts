/** Descarga de archivos y lectura de comprimidos con comandos del sistema. */
import { execFile, spawn } from 'node:child_process';
import { createWriteStream } from 'node:fs';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { promisify } from 'node:util';

export const ejecutar = promisify(execFile);

/** Devuelve la fecha de actualización que informa la fuente, si la informa. */
export async function descargar(url: string, ruta: string): Promise<string | null> {
  const respuesta = await fetch(url);
  if (!respuesta.ok || !respuesta.body) throw new Error(`HTTP ${respuesta.status} al descargar ${url}`);
  await pipeline(Readable.fromWeb(respuesta.body as never), createWriteStream(ruta));
  const modificado = respuesta.headers.get('last-modified');
  return modificado ? new Date(modificado).toISOString() : null;
}

/** Entrega el contenido de un zip por partes, para archivos que no caben en memoria. */
export async function leerZip(ruta: string, codificacion: string, alLeer: (texto: string) => void): Promise<void> {
  const decodificador = new TextDecoder(codificacion);
  const unzip = spawn('unzip', ['-p', ruta], { stdio: ['ignore', 'pipe', 'inherit'] });
  const salida = new Promise<number | null>((ok, error) => {
    unzip.on('close', ok);
    unzip.on('error', error);
  });
  for await (const parte of unzip.stdout) alLeer(decodificador.decode(parte as Buffer, { stream: true }));
  const codigo = await salida;
  if (codigo !== 0) throw new Error(`unzip terminó con código ${codigo}: archivo dañado o incompleto.`);
}
