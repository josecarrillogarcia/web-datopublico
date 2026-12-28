import Link from "next/link"
import { Button } from "@/components/ui/Button"
import { BrandMark } from "@/components/layout/Logo"
import { ArrowRight, Building2, GraduationCap, HeartPulse, Landmark, Store } from "lucide-react"

const compromisos = [
    { nombre: "Fuente", detalle: "De qué organismo viene el dato y dónde revisarlo." },
    { nombre: "Fecha", detalle: "A qué periodo corresponde y cuándo lo consultamos." },
    { nombre: "Método", detalle: "Qué hicimos con el dato antes de publicarlo." },
]

const secciones = [
    {
        href: "/datos/presupuesto",
        icon: Landmark,
        titulo: "¿Dónde va la plata?",
        texto: "Cuánto ha gastado cada ministerio en el año y en qué, según DIPRES.",
    },
    {
        href: "/datos/licitaciones",
        icon: Store,
        titulo: "¿Quién compite?",
        texto: "En cuántas licitaciones públicas se presentó un solo oferente.",
    },
    {
        href: "/datos/compras",
        icon: Building2,
        titulo: "Compras públicas",
        texto: "Órdenes de compra del Estado registradas en Mercado Público.",
    },
    {
        href: "/datos/salud",
        icon: HeartPulse,
        titulo: "Compras en salud",
        texto: "Las mismas órdenes de compra, filtradas por el sector salud.",
    },
    {
        href: "/datos/educacion",
        icon: GraduationCap,
        titulo: "Compras en educación",
        texto: "Las mismas órdenes de compra, filtradas por organismos educativos.",
    },
]

export default function Home() {
    return (
        <>
            <section className="container mx-auto px-4 py-16 md:py-24">
                <div className="grid lg:grid-cols-[3fr_2fr] gap-12 lg:gap-16 items-center">
                    <div className="space-y-6">
                        <h1 className="text-5xl md:text-7xl tracking-tight leading-[1.05] text-balance">
                            Los datos públicos, <em className="text-primary font-medium">explicados.</em>
                        </h1>
                        <p className="text-lg md:text-xl text-muted-foreground leading-relaxed max-w-xl">
                            Seguimos la plata pública. Tomamos los datos que publica el Estado de Chile, los explicamos en simple y te mostramos cómo verificarlos.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-3 pt-2">
                            <Button size="lg" className="h-12 text-base" asChild>
                                <Link href="/socios">Recibir el boletín</Link>
                            </Button>
                            <Button size="lg" variant="outline" className="h-12 text-base" asChild>
                                <Link href="/metodologia">Cómo trabajamos</Link>
                            </Button>
                        </div>
                    </div>

                    <div className="surface-dark rounded-xl p-8 md:p-10">
                        <BrandMark className="w-14 h-14 mb-8" />
                        <h2 className="text-2xl mb-6">Cada dato que publicamos lleva</h2>
                        <dl className="divide-y divide-border">
                            {compromisos.map(({ nombre, detalle }) => (
                                <div key={nombre} className="py-4 last:pb-0 grid grid-cols-[5.5rem_1fr] gap-4">
                                    <dt className="font-mono text-sm font-medium text-primary">{nombre}</dt>
                                    <dd className="text-sm text-muted-foreground leading-relaxed">{detalle}</dd>
                                </div>
                            ))}
                        </dl>
                    </div>
                </div>
            </section>

            <section className="border-t bg-muted">
                <div className="container mx-auto px-4 py-16">
                    <h2 className="text-3xl tracking-tight mb-8">Explora los datos</h2>
                    <div className="grid md:grid-cols-6 gap-4">
                        {secciones.map(({ href, icon: Icon, titulo, texto }) => (
                            <Link
                                key={href}
                                href={href}
                                className="group bg-card border rounded-xl p-6 hover:border-primary transition-colors md:col-span-2 md:[&:nth-child(-n+2)]:col-span-3"
                            >
                                <Icon className="w-6 h-6 text-primary mb-5" />
                                <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
                                    {titulo}
                                    <ArrowRight className="w-4 h-4 text-primary transition-transform group-hover:translate-x-1" />
                                </h3>
                                <p className="text-muted-foreground">{texto}</p>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>
        </>
    )
}
