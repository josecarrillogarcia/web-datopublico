import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { TEMAS_DE_CONTINGENCIA } from "@/lib/contingencia"
import { enlace, fecha } from "@/lib/formato"

export const metadata: Metadata = {
    title: "Contingencia",
    description: "Temas que están en las noticias en Chile, con el dato oficial que ayuda a entenderlos.",
}

export default function ContingenciaPage() {
    return (
        <div className="container mx-auto py-12 px-4">
            <div className="mb-10 max-w-2xl">
                <h1 className="text-4xl tracking-tight">Contingencia</h1>
                <p className="text-lg text-muted-foreground mt-3">
                    Tomamos temas que están en las noticias y buscamos qué dicen los datos oficiales.
                </p>
            </div>
            <div className="space-y-8 max-w-4xl">
                {TEMAS_DE_CONTINGENCIA.map((t) => (
                    <article key={t.id} id={t.id} className="scroll-mt-24 bg-card border rounded-xl p-6 md:p-8 space-y-6">
                        <header className="space-y-3">
                            <p className="font-mono text-xs text-muted-foreground"><time dateTime={t.fecha}>{fecha(t.fecha)}</time></p>
                            <h2 className="text-3xl tracking-tight text-balance">{t.titulo}</h2>
                            <p className="text-muted-foreground leading-relaxed">{t.noticia}</p>
                        </header>
                        <p className="text-lg leading-relaxed">{t.dato}</p>
                        <ul className="grid gap-5 sm:grid-cols-3">
                            {t.cifras.map((c) => (
                                <li key={c.texto}>
                                    <div className="text-2xl font-mono font-bold">{c.valor}</div>
                                    <p className="text-sm text-muted-foreground mt-1">{c.texto}</p>
                                </li>
                            ))}
                        </ul>
                        <p className="leading-relaxed">{t.contexto}</p>
                        {t.seguir && (
                            <Link href={t.seguir.href} className="inline-flex items-center gap-2 font-medium text-primary hover:underline underline-offset-4">
                                {t.seguir.texto} <ArrowRight className="w-4 h-4" />
                            </Link>
                        )}
                        <footer className="border-t pt-4 space-y-3 text-sm text-muted-foreground">
                            <p className="font-mono text-xs">
                                Fuente del dato: <a href={t.fuente.href} target="_blank" rel="noopener noreferrer" className={enlace}>{t.fuente.texto}</a>{t.otraFuente && <> y <a href={t.otraFuente.href} target="_blank" rel="noopener noreferrer" className={enlace}>{t.otraFuente.texto}</a></>} · Consultado el {fecha(t.fecha)}
                            </p>
                            <div>
                                <p>En las noticias:</p>
                                <ul className="mt-1 space-y-1">
                                    {t.noticias.map((n) => (
                                        <li key={n.href}><a href={n.href} target="_blank" rel="noopener noreferrer" className={enlace}>{n.titulo}</a>, {n.medio}, {fecha(n.fecha)}</li>
                                    ))}
                                </ul>
                            </div>
                        </footer>
                    </article>
                ))}
            </div>
        </div>
    )
}
