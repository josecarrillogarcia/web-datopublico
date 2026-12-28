"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { toast } from "sonner"
import { EditorTexto } from "@/components/admin/EditorTexto"
import { SelectorImagen } from "@/components/admin/SelectorImagen"
import { Contenido } from "@/components/news/Contenido"
import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { Label } from "@/components/ui/Label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/Select"
import { Textarea } from "@/components/ui/Textarea"
import { crearSlug, desdeBase, haciaBase, nombreCategoria, TIPOS, type Ficha, type TipoContenido } from "@/lib/contenidos"
import { NOTICIAS_Y_ESTUDIOS_ACTIVOS } from "@/lib/features"
import { createClient } from "@/lib/supabase"

export function FormularioContenido({ tipo, inicial }: { tipo: TipoContenido; inicial: Ficha }) {
    const textos = TIPOS[tipo]
    const router = useRouter()
    const [ficha, setFicha] = useState(inicial)
    const [guardada, setGuardada] = useState(inicial)
    const [ocupado, setOcupado] = useState(false)
    const [vistaPrevia, setVistaPrevia] = useState(false)
    const [eligiendoPortada, setEligiendoPortada] = useState(false)
    const cambiar = (cambios: Partial<Ficha>) => setFicha((f) => ({ ...f, ...cambios }))
    const conCambios = JSON.stringify(ficha) !== JSON.stringify(guardada)

    useEffect(() => {
        if (!conCambios) return
        const avisar = (e: BeforeUnloadEvent) => e.preventDefault()
        window.addEventListener("beforeunload", avisar)
        return () => window.removeEventListener("beforeunload", avisar)
    }, [conCambios])

    const guardar = async (publicado: boolean) => {
        if (!ficha.titulo.trim() || !ficha.slug.trim()) return void toast.error("Falta el título")
        if (publicado && !ficha.texto.trim()) return void toast.error("Falta el texto")
        setOcupado(true)
        const supabase = createClient()
        const registro = haciaBase(tipo, { ...ficha, publicado })
        const tabla = supabase.from(tipo)
        // Sin permiso, un cambio no falla: devuelve cero filas. single() lo convierte en error.
        const { data, error } = await (ficha.id ? tabla.update(registro).eq("id", ficha.id) : tabla.insert(registro)).select().single()
        if (error) {
            setOcupado(false)
            toast.error(error.code === "23505" ? "Ya existe otro texto con esa dirección. Cámbiala." : "No se pudo guardar. Revisa tu conexión o tus permisos.")
            return
        }
        const { data: { user } } = await supabase.auth.getUser()
        await supabase.from("audit_logs").insert({
            user_id: user?.id, action: ficha.id ? "update" : "create", entity: textos.entidad, entity_id: data.id,
            details: { title: data.title, is_published: publicado },
        })
        const nueva = desdeBase(tipo, data)
        setFicha(nueva)
        setGuardada(nueva)
        setOcupado(false)
        toast.success(publicado ? "Publicado" : guardada.publicado ? "Ya no está publicado" : "Borrador guardado")
        if (!ficha.id) router.replace(`/admin/${tipo}/${data.id}`)
    }

    return (
        <div className="container mx-auto max-w-4xl px-4 py-8 space-y-6">
            <div className="flex flex-wrap items-center gap-3">
                <Button variant="ghost" size="icon" asChild>
                    <Link href={`/admin/${tipo}`} aria-label="Volver a la lista"><ArrowLeft className="h-4 w-4" /></Link>
                </Button>
                <h1 className="text-3xl tracking-tight">{ficha.id ? textos.editar : textos.nueva}</h1>
                <Badge variant={guardada.publicado ? "default" : "secondary"}>{guardada.publicado ? "Publicado" : "Borrador"}</Badge>
                {conCambios && <span className="text-sm text-muted-foreground">Cambios sin guardar</span>}
            </div>
            {!NOTICIAS_Y_ESTUDIOS_ACTIVOS && (
                <p className="text-sm text-muted-foreground">La web todavía no muestra noticias ni estudios: publicar aquí no se verá hasta activarlos.</p>
            )}

            <div className="flex flex-wrap gap-2">
                <Button disabled={ocupado || (guardada.publicado && !conCambios)} onClick={() => guardar(true)}>
                    {guardada.publicado ? "Publicar cambios" : "Publicar"}
                </Button>
                <Button variant="outline" disabled={ocupado || (!guardada.publicado && !conCambios)} onClick={() => guardar(false)}>
                    {guardada.publicado ? "Bajar de la web" : "Guardar borrador"}
                </Button>
                <Button variant="ghost" aria-pressed={vistaPrevia} onClick={() => setVistaPrevia(!vistaPrevia)}>
                    {vistaPrevia ? "Volver a editar" : "Vista previa"}
                </Button>
            </div>

            {vistaPrevia && (
                <article className="rounded-md border p-6 space-y-6">
                    <p className="text-sm text-primary">{nombreCategoria(tipo, ficha.categoria)}</p>
                    <h2 className="text-4xl tracking-tight leading-tight">{ficha.titulo || "Sin título"}</h2>
                    {ficha.bajada && <p className="text-xl text-muted-foreground">{ficha.bajada}</p>}
                    {ficha.imagen && <img src={ficha.imagen} alt="" className="aspect-video w-full rounded-xl object-cover" />}
                    <Contenido texto={ficha.texto} />
                </article>
            )}

            {/* Se oculta en vez de desmontarse, para no perder el historial de deshacer. */}
            <div className={vistaPrevia ? "hidden" : "space-y-6"}>
                <div className="space-y-2">
                    <Label htmlFor="titulo">Título</Label>
                    <Input id="titulo" value={ficha.titulo}
                        onChange={(e) => cambiar({ titulo: e.target.value, ...(!ficha.id && { slug: crearSlug(e.target.value) }) })} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="bajada">Bajada</Label>
                    <Textarea id="bajada" value={ficha.bajada} onChange={(e) => cambiar({ bajada: e.target.value })} placeholder="Una o dos frases que aparecen en la lista" />
                </div>
                <div className="space-y-2">
                    <Label>Texto</Label>
                    <EditorTexto inicial={inicial.texto} onCambio={(texto) => cambiar({ texto })} />
                    <p className="text-sm text-muted-foreground">Enlaza la fuente de cada dato e indica su fecha.</p>
                </div>
                <div className="space-y-2">
                    <Label>Imagen principal</Label>
                    {ficha.imagen && <img src={ficha.imagen} alt="Imagen principal elegida" className="aspect-video w-full max-w-sm rounded-md object-cover" />}
                    <div className="flex gap-2">
                        <Button type="button" variant="outline" onClick={() => setEligiendoPortada(true)}>{ficha.imagen ? "Cambiar" : "Elegir imagen"}</Button>
                        {ficha.imagen && <Button type="button" variant="ghost" onClick={() => cambiar({ imagen: "" })}>Quitar</Button>}
                    </div>
                    <SelectorImagen abierto={eligiendoPortada} onCerrar={() => setEligiendoPortada(false)}
                        onElegir={(imagen) => { cambiar({ imagen }); setEligiendoPortada(false) }} />
                </div>
                <div className="grid gap-6 md:grid-cols-2">
                    <div className="space-y-2">
                        <Label htmlFor="categoria">Categoría</Label>
                        <Select value={ficha.categoria} onValueChange={(categoria) => cambiar({ categoria })}>
                            <SelectTrigger id="categoria"><SelectValue placeholder="Elige una" /></SelectTrigger>
                            <SelectContent>
                                {Object.entries(textos.categorias).map(([valor, nombre]) => <SelectItem key={valor} value={valor}>{nombre}</SelectItem>)}
                            </SelectContent>
                        </Select>
                    </div>
                    {tipo === "noticias" ? (
                        <div className="space-y-2">
                            <Label htmlFor="etiquetas">Etiquetas, separadas por comas</Label>
                            <Input id="etiquetas" value={ficha.etiquetas} onChange={(e) => cambiar({ etiquetas: e.target.value })} />
                        </div>
                    ) : (
                        <div className="space-y-2">
                            <Label htmlFor="pdf">Enlace al PDF</Label>
                            <Input id="pdf" type="url" value={ficha.pdf} onChange={(e) => cambiar({ pdf: e.target.value })} placeholder="https://…" />
                        </div>
                    )}
                    {tipo === "noticias" && (
                        <div className="space-y-2">
                            <Label htmlFor="slug">Dirección en la web</Label>
                            <Input id="slug" value={ficha.slug} onChange={(e) => cambiar({ slug: crearSlug(e.target.value) })} disabled={guardada.publicado} />
                            <p className="text-sm text-muted-foreground">
                                datopublico.cl/noticias/{ficha.slug || "…"}{guardada.publicado && ". No se cambia mientras esté publicada, para no romper enlaces."}
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
