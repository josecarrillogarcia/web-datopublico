import type { Metadata } from "next"
import Link from "next/link"
import { CorreoContacto } from "@/components/layout/CorreoContacto"

export const metadata: Metadata = {
    title: "Servicios",
    description: "Paneles, bases de datos, informes y talleres con datos públicos de Chile, hechos a pedido por el equipo de Dato Público.",
}

const enlace = "text-primary underline underline-offset-4 hover:no-underline"

const servicios = [
    {
        titulo: "Paneles e informes a pedido",
        texto: "Tomamos datos públicos que le importan a tu organización y los convertimos en un panel o un informe que se entiende y se actualiza. Por ejemplo, las compras de un sector, el presupuesto de un grupo de instituciones o la situación de un territorio.",
    },
    {
        titulo: "Bases de datos ordenadas",
        texto: "Descargamos, limpiamos y unimos registros oficiales que vienen dispersos o en formatos difíciles, y te los entregamos listos para analizar, con su fuente, su fecha y una nota de cómo los preparamos.",
    },
    {
        titulo: "Gráficos para medios",
        texto: "Gráficos listos para publicar, con la fuente y la fecha a la vista, para medios digitales y regionales que quieren contar una cifra sin armar la base desde cero.",
    },
    {
        titulo: "Talleres",
        texto: "Sesiones prácticas para equipos de organizaciones, universidades y medios: cómo leer Mercado Público y el presupuesto, cómo verificar una cifra antes de publicarla y cómo usar herramientas de IA con datos públicos.",
    },
]

const pasos = [
    "Nos escribes con lo que necesitas y para cuándo.",
    "Te respondemos con una propuesta: qué fuentes usaríamos, qué recibirías, plazo y precio.",
    "Si te sirve, acordamos el trabajo por escrito y partimos.",
]

export default function ServiciosPage() {
    return (
        <div className="container mx-auto px-4 py-16 max-w-3xl space-y-14 leading-relaxed">
            <header className="space-y-4">
                <h1 className="text-4xl md:text-5xl tracking-tight">Servicios</h1>
                <p className="text-xl text-muted-foreground">
                    Hacemos con datos públicos lo mismo que ves en esta plataforma, pero a la medida de tu organización: cada cifra con su fuente y su fecha.
                </p>
            </header>

            <section className="space-y-8">
                {servicios.map(({ titulo, texto }) => (
                    <div key={titulo} className="border-l-2 border-primary pl-5 space-y-2">
                        <h2 className="text-2xl">{titulo}</h2>
                        <p className="text-muted-foreground">{texto}</p>
                    </div>
                ))}
            </section>

            <section className="space-y-4">
                <h2 className="text-3xl">Cómo trabajamos</h2>
                <ol className="list-decimal pl-5 space-y-2 marker:font-mono marker:text-primary">
                    {pasos.map((p) => (
                        <li key={p}>{p}</li>
                    ))}
                </ol>
            </section>

            <section className="space-y-4 border-y py-10">
                <h2 className="text-3xl">Lo que no cambia con un cliente</h2>
                <p>
                    Un trabajo pagado no compra espacio en la plataforma. Ningún cliente decide, revisa ni paga lo que publicamos, y no hacemos trabajos para partidos políticos ni campañas electorales.
                </p>
                <p>
                    Cuando un cliente tiene relación con los temas que cubrimos, lo informamos en{" "}
                    <Link href="/metodologia#conflictos" className={enlace}>Conflictos de interés</Link>. En{" "}
                    <Link href="/financiamiento" className={enlace}>Cómo nos financiamos</Link>{" "}
                    explicamos de dónde vienen nuestros ingresos.
                </p>
            </section>

            <section className="space-y-3">
                <h2 className="text-3xl">Escríbenos</h2>
                <p>
                    Cuéntanos qué necesitas en <CorreoContacto />. Respondemos en días hábiles.
                </p>
            </section>
        </div>
    )
}
