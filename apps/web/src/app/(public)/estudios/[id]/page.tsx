import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, Calendar, Download } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { createClient } from "@/lib/supabase/server"
import { NOTICIAS_Y_ESTUDIOS_ACTIVOS } from "@/lib/features"

export default async function EstudioPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    if (!NOTICIAS_Y_ESTUDIOS_ACTIVOS) notFound()

    const supabase = await createClient()

    const { data: estudio } = await supabase
        .from('estudios')
        .select('*')
        .eq('id', id)
        .eq('is_published', true)
        .single()

    if (!estudio) {
        notFound()
    }

    return (
        <article className="container mx-auto px-4 py-12 max-w-3xl">
            <Button variant="ghost" asChild className="mb-8 -ml-4">
                <Link href="/estudios">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Volver a Estudios
                </Link>
            </Button>

            <h1 className="text-4xl md:text-5xl tracking-tight leading-tight mb-4">{estudio.title}</h1>
            {estudio.description && (
                <p className="text-xl text-muted-foreground leading-relaxed mb-6">{estudio.description}</p>
            )}
            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground border-b pb-6 mb-8">
                {estudio.published_at && (
                    <span className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        {new Date(estudio.published_at).toLocaleDateString('es-CL')}
                    </span>
                )}
                <span>Equipo DatoPúblico</span>
                {estudio.pdf_url && (
                    <a href={estudio.pdf_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-primary hover:underline">
                        <Download className="w-4 h-4" /> Descargar PDF
                    </a>
                )}
            </div>

            <div className="prose prose-lg prose-neutral dark:prose-invert max-w-none whitespace-pre-wrap">
                {estudio.content}
            </div>
        </article>
    )
}
