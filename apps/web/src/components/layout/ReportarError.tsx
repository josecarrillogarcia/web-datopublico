import { CORREO } from "@/components/layout/CorreoContacto"

/**
 * Enlace para avisar un error en un tablero. Abre un correo con el asunto y
 * las preguntas listas, para que quien lo reporte diga qué cifra, dónde la vio
 * y qué dice la fuente. Los reportes confirmados se anotan en /correcciones.
 */
export function ReportarError({ tablero, periodo }: { tablero: string; periodo?: string }) {
    const asunto = `Error en ${tablero}${periodo ? ` (${periodo})` : ""}`
    const cuerpo = [
        `Tablero: ${tablero}${periodo ? `, ${periodo}` : ""}`,
        "",
        "¿Qué cifra o texto está mal?",
        "",
        "¿Qué dice la fuente oficial? (si puedes, pega el enlace)",
        "",
    ].join("\n")
    const href = `mailto:${CORREO}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`
    return (
        <p className="font-mono text-xs text-muted-foreground">
            ¿Ves un error?{" "}
            <a href={href} className="text-primary underline underline-offset-4 hover:no-underline">Avísanos</a>
            {" "}· <a href="/correcciones" className="text-primary underline underline-offset-4 hover:no-underline">Correcciones publicadas</a>
        </p>
    )
}
