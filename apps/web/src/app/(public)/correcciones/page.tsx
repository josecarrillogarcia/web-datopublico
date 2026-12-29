import type { Metadata } from "next"
import Link from "next/link"
import { CorreoContacto } from "@/components/layout/CorreoContacto"
import CORRECCIONES from "@/data/correcciones.json"

export const metadata: Metadata = { title: "Correcciones" }

const enlace = "text-primary underline underline-offset-4 hover:no-underline"

/**
 * Cada corrección se agrega a src/data/correcciones.json, la más nueva primero,
 * con estos campos. El verificador de datos revisa que estén completos.
 */
type Correccion = {
    fecha: string
    tablero: string
    antes: string
    ahora: string
    motivo: string
    avisadoPor?: string
}

const fecha = (iso: string) =>
    new Date(`${iso}T12:00:00Z`).toLocaleDateString("es-CL", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })

export default function CorreccionesPage() {
    const lista = CORRECCIONES as Correccion[]
    return (
        <div className="container mx-auto px-4 py-16 max-w-3xl space-y-10 leading-relaxed">
            <header className="space-y-3">
                <h1 className="text-4xl md:text-5xl tracking-tight">Correcciones</h1>
                <p className="text-xl text-muted-foreground">
                    Cuando corregimos una cifra o un texto ya publicado, lo anotamos aquí: qué decía, qué dice ahora y por qué.
                </p>
            </header>

            <section className="space-y-3">
                <h2 className="text-2xl">Cómo revisamos los datos</h2>
                <p>
                    Antes de publicar, un verificador automático revisa cada conjunto de datos: que las partes sumen el total, que las fechas calcen con el periodo, que la fuente sea la oficial y que no haya cifras imposibles. Si algo no calza, la actualización no se publica hasta que una persona lo revise. En Compras públicas, además, revisamos a mano las órdenes más grandes. Más detalle en <Link href="/metodologia" className={enlace}>Metodología</Link>.
                </p>
                <p>
                    Si ves un error, escríbenos a <CorreoContacto /> con la cifra, dónde la viste y qué dice la fuente. Cada tablero tiene un enlace para avisarnos.
                </p>
            </section>

            <section className="space-y-4">
                <h2 className="text-2xl">Correcciones publicadas</h2>
                {lista.length === 0 ? (
                    <p className="text-muted-foreground">Aún no hay correcciones publicadas.</p>
                ) : (
                    <ul className="space-y-6">
                        {lista.map((c, i) => (
                            <li key={i} className="border-l-2 border-primary pl-5 space-y-1">
                                <p className="font-mono text-sm text-muted-foreground">{fecha(c.fecha)} · {c.tablero}</p>
                                <p><strong>Decía:</strong> {c.antes}</p>
                                <p><strong>Ahora dice:</strong> {c.ahora}</p>
                                <p><strong>Por qué:</strong> {c.motivo}</p>
                                {c.avisadoPor && <p className="text-sm text-muted-foreground">Nos avisó {c.avisadoPor}.</p>}
                            </li>
                        ))}
                    </ul>
                )}
            </section>
        </div>
    )
}
