import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/Button"

export const metadata: Metadata = { title: "Sobre nosotros" }

const principios = [
    {
        titulo: "Explicar, no solo mostrar",
        texto: "No basta con que los datos estén disponibles. Los ordenamos y los contamos en lenguaje claro para que cualquier persona pueda entenderlos.",
    },
    {
        titulo: "Que puedas verificarlo",
        texto: "Cada dato lleva su fuente y su fecha. Si algo no lo podemos respaldar, no lo publicamos.",
    },
    {
        titulo: "Independencia editorial",
        texto: "No tenemos afiliación política ni publicamos opinión partidista. Ningún cliente decide, revisa ni paga lo que publicamos.",
    },
]

export default function NosotrosPage() {
    return (
        <div className="container mx-auto px-4 py-16 max-w-5xl space-y-16">
            <section className="max-w-3xl space-y-5">
                <h1 className="text-4xl md:text-6xl tracking-tight leading-[1.1] text-balance">
                    Seguimos la <em className="text-primary font-medium">plata pública</em>
                </h1>
                <p className="text-xl text-muted-foreground leading-relaxed">
                    Dato Público es una plataforma ciudadana de datos públicos de Chile, con foco en el gasto del Estado. Convertimos registros difíciles de leer en información que se entiende y se puede comprobar.
                </p>
            </section>

            <section className="grid md:grid-cols-3 gap-8 border-t pt-10">
                {principios.map(({ titulo, texto }) => (
                    <div key={titulo}>
                        <h2 className="text-xl mb-3">{titulo}</h2>
                        <p className="text-muted-foreground leading-relaxed">{texto}</p>
                    </div>
                ))}
            </section>

            <section className="surface-dark rounded-xl p-8 md:p-12">
                <h2 className="text-3xl mb-4">Quién está detrás</h2>
                <p className="text-muted-foreground leading-relaxed max-w-2xl mb-8">
                    Dato Público es un proyecto de Dato Publico SpA, empresa de José Carrillo. Publicamos cómo se financia, qué clientes se relacionan con nuestros temas y qué dejamos de cubrir por eso.
                </p>
                <div className="flex flex-col sm:flex-row gap-3">
                    <Button asChild>
                        <Link href="/metodologia#conflictos">
                            Conflictos de interés <ArrowRight className="ml-2 w-4 h-4" />
                        </Link>
                    </Button>
                    <Button variant="outline" asChild>
                        <Link href="/financiamiento">Cómo nos financiamos</Link>
                    </Button>
                    <Button variant="outline" asChild>
                        <Link href="/metodologia">Metodología y fuentes</Link>
                    </Button>
                </div>
            </section>
        </div>
    )
}
