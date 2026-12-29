import type { Metadata } from "next"
import { CorreoContacto } from "@/components/layout/CorreoContacto"
import Link from "next/link"

export const metadata: Metadata = { title: "Términos de uso" }

const enlace = "text-primary underline underline-offset-4 hover:no-underline"

export default function TerminosPage() {
    return (
        <div className="container mx-auto px-4 py-16 max-w-3xl space-y-10 leading-relaxed">
            <header className="space-y-3">
                <h1 className="text-4xl md:text-5xl tracking-tight">Términos de uso</h1>
                <p className="font-mono text-sm text-muted-foreground">Versión del 25 de diciembre de 2026</p>
            </header>

            <section className="space-y-3">
                <h2 className="text-2xl">Quiénes somos</h2>
                <p>DatoPúblico.cl es un sitio de Dato Publico SpA. No es un sitio del Estado ni representa a ningún organismo público. Puedes escribirnos a <CorreoContacto />.</p>
            </section>
            <section className="space-y-3">
                <h2 className="text-2xl">Uso de los contenidos</h2>
                <p>Puedes consultar el sitio gratis y citar o compartir nuestros contenidos, siempre que menciones a DatoPúblico.cl con un enlace y no cambies su sentido. Los datos originales pertenecen a sus fuentes y se rigen por las condiciones de cada una.</p>
            </section>
            <section className="space-y-3">
                <h2 className="text-2xl">Alcance de la información</h2>
                <p>Trabajamos con registros oficiales, que pueden tener errores, retrasos o cambios posteriores. Antes de tomar una decisión importante, revisa la fuente original. Nuestros contenidos son informativos y no reemplazan una asesoría legal, financiera ni de otro tipo.</p>
                <p>Que una persona, empresa u organismo aparezca en nuestros datos no significa que haya cometido una irregularidad.</p>
            </section>
            <section className="space-y-3">
                <h2 className="text-2xl">Correcciones</h2>
                <p>Si encuentras un error, avísanos. Si corresponde, lo corregimos y lo anotamos en <Link href="/correcciones" className={enlace}>Correcciones</Link>. En <Link href="/metodologia" className={enlace}>Metodología</Link> explicamos cómo trabajamos.</p>
            </section>
            <section className="space-y-3">
                <h2 className="text-2xl">Uso responsable</h2>
                <p>No uses el sitio para afectar su funcionamiento, acceder a cuentas ajenas ni suplantar a DatoPúblico.</p>
            </section>
            <section className="space-y-3">
                <h2 className="text-2xl">Datos personales y ley aplicable</h2>
                <p>El tratamiento de tus datos se explica en <Link href="/privacidad" className={enlace}>Privacidad</Link>. Estos términos se rigen por la ley chilena.</p>
            </section>
        </div>
    )
}
