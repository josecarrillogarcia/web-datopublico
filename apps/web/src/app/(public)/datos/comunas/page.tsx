import type { Metadata } from "next"
import Link from "next/link"
import { BuscadorComuna } from "@/components/visualizations/BuscadorComuna"
import { COMUNAS, FONDO_COMUN, REGIONES } from "@/lib/comunas"
import { enlace, fecha, rango } from "@/lib/formato"
import { LICITACIONES } from "@/lib/licitaciones"
import { SIMCE } from "@/lib/simce"
import { URGENCIAS } from "@/lib/urgencias"

export const metadata: Metadata = {
    title: "Tu comuna",
    description: "Educación, urgencias y plata municipal de las 346 comunas de Chile, con datos oficiales.",
}

const mes = (periodo: string) => new Date(`${periodo}-15T00:00:00Z`).toLocaleDateString("es-CL", { month: "long", year: "numeric", timeZone: "UTC" })

export default function ComunasPage() {
    const semana = rango(URGENCIAS.desde, URGENCIAS.hasta)
    const periodo = `${mes(LICITACIONES.desde)} a ${mes(LICITACIONES.hasta)}`
    const fuentes = [
        { href: SIMCE.fuente, texto: `Agencia de Calidad de la Educación, Simce ${SIMCE.anio}` },
        { href: URGENCIAS.fuente, texto: `DEIS, Ministerio de Salud, atenciones de urgencia al ${fecha(URGENCIAS.hasta)}` },
        { href: FONDO_COMUN.fuente, texto: `Tesorería General de la República, cierre ${FONDO_COMUN.anio}` },
        { href: LICITACIONES.fuente, texto: `Dirección ChileCompra, licitaciones de ${periodo}` },
    ]

    return (
        <div className="container mx-auto py-12 px-4">
            <div className="mb-8 max-w-2xl">
                <h1 className="text-4xl tracking-tight">Tu comuna</h1>
                <p className="text-lg text-muted-foreground mt-3">
                    Cómo les va a sus estudiantes, cuánto se usan sus urgencias y con cuánta plata del fondo común cuenta la municipalidad.
                </p>
            </div>
            <BuscadorComuna
                comunas={COMUNAS}
                regiones={REGIONES.map(([, nombre]) => nombre)}
                semana={semana}
                anioSimce={SIMCE.anio}
                anioFondo={FONDO_COMUN.anio}
                periodoLicitaciones={`publicadas de ${periodo}`}
            />
            <div className="mt-6 space-y-2 text-sm text-muted-foreground max-w-3xl">
                <p>
                    Los colegios y las urgencias también reciben a gente de otras comunas. No hacemos rankings, porque las comunas tienen realidades muy distintas.{" "}
                    <Link href="/metodologia#comunas" className={enlace}>Ver la metodología</Link>.
                </p>
                <p className="font-mono text-xs">
                    Fuentes: {fuentes.map((f, i) => <span key={f.href}>{i > 0 && " · "}<a href={f.href} target="_blank" rel="noopener noreferrer" className={enlace}>{f.texto}</a></span>)}
                </p>
            </div>
        </div>
    )
}
