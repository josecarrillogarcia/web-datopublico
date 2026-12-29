import type { Metadata } from "next"
import Link from "next/link"
import { CorreoContacto } from "@/components/layout/CorreoContacto"

export const metadata: Metadata = {
    title: "Cómo nos financiamos",
    description: "De dónde vienen los ingresos de Dato Público y qué reglas seguimos para que no afecten lo que publicamos.",
}

const enlace = "text-primary underline underline-offset-4 hover:no-underline"

const fuentes = [
    {
        titulo: "Servicios a organizaciones",
        texto: "Paneles, bases de datos, informes y talleres hechos a pedido para instituciones públicas y privadas. Es nuestra principal fuente de ingresos.",
        enlace: { href: "/servicios", texto: "Ver servicios" },
    },
    {
        titulo: "Socios",
        texto: "La suscripción gratuita no tiene costo. Cuando abramos la membresía pagada, sus ingresos también se informarán aquí.",
        enlace: { href: "/socios", texto: "Ver opciones para socios" },
    },
]

const reglas = [
    "Ningún cliente decide, revisa ni paga lo que publicamos.",
    "No hacemos trabajos para partidos políticos ni campañas electorales.",
    "No publicamos avisos publicitarios en la plataforma.",
    "Si un cliente se relaciona con un tema que cubrimos, lo informamos en Conflictos de interés.",
    "Si un organismo del Estado nos contrata, lo informamos, y sus compras siguen apareciendo en nuestros datos como las de cualquier otro.",
]

export default function FinanciamientoPage() {
    return (
        <div className="container mx-auto px-4 py-16 max-w-3xl space-y-14 leading-relaxed">
            <header className="space-y-4">
                <h1 className="text-4xl md:text-5xl tracking-tight">Cómo nos financiamos</h1>
                <p className="text-xl text-muted-foreground">
                    Pedimos que cada cifra pública tenga su fuente. Lo justo es que también se sepa de dónde vienen nuestros ingresos.
                </p>
            </header>

            <section className="space-y-4">
                <h2 className="text-3xl">Quién está detrás</h2>
                <p>
                    Dato Público es un proyecto de Dato Publico SpA, empresa de José Carrillo. No tenemos afiliación política, no recibimos fondos de partidos y no publicamos opinión partidista.
                </p>
            </section>

            <section className="space-y-6">
                <h2 className="text-3xl">De dónde vienen los ingresos</h2>
                {fuentes.map(({ titulo, texto, enlace: e }) => (
                    <div key={titulo} className="border-l-2 border-primary pl-5 space-y-2">
                        <h3 className="text-xl">{titulo}</h3>
                        <p className="text-muted-foreground">{texto}</p>
                        <Link href={e.href} className={enlace}>{e.texto}</Link>
                    </div>
                ))}
                <p>
                    Desde 2027 publicaremos cada año cuánto ingresó por cada fuente.
                </p>
            </section>

            <section className="space-y-4 border-y py-10">
                <h2 className="text-3xl">Nuestras reglas</h2>
                <ul className="list-disc pl-5 space-y-2 marker:text-primary">
                    {reglas.map((r) => (
                        <li key={r}>{r}</li>
                    ))}
                </ul>
                <p>
                    El detalle de los clientes que se relacionan con nuestros temas está en{" "}
                    <Link href="/metodologia#conflictos" className={enlace}>Conflictos de interés</Link>.
                </p>
            </section>

            <section className="space-y-3">
                <h2 className="text-3xl">Preguntas</h2>
                <p>
                    Si quieres saber algo más sobre cómo nos financiamos, escríbenos a <CorreoContacto />.
                </p>
            </section>
        </div>
    )
}
