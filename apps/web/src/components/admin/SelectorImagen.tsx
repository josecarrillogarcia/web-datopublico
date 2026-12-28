"use client"

import { useEffect, useState } from "react"
import { Loader2, Upload } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/Button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/Dialog"
import { Input } from "@/components/ui/Input"
import { Label } from "@/components/ui/Label"
import { createClient } from "@/lib/supabase"

const FORMATOS = "image/jpeg,image/png,image/webp,image/gif"
const MAXIMO = 5 * 1024 * 1024

interface SelectorImagenProps {
    abierto: boolean
    onCerrar: () => void
    onElegir: (url: string, descripcion: string) => void
}

/** Elige una imagen de la biblioteca o sube una nueva. */
export function SelectorImagen({ abierto, onCerrar, onElegir }: SelectorImagenProps) {
    const [imagenes, setImagenes] = useState<string[] | null>(null)
    const [elegida, setElegida] = useState<string | null>(null)
    const [descripcion, setDescripcion] = useState("")
    const [subiendo, setSubiendo] = useState(false)

    useEffect(() => {
        if (!abierto) return
        setElegida(null)
        setDescripcion("")
        const biblioteca = createClient().storage.from("images")
        biblioteca.list(undefined, { limit: 100, sortBy: { column: "created_at", order: "desc" } }).then(({ data, error }) => {
            if (error) toast.error("No se pudieron cargar las imágenes")
            // Las carpetas y el archivo oculto que crea Supabase no tienen tipo de imagen.
            setImagenes((data ?? []).filter((a) => a.metadata?.mimetype?.startsWith("image/")).map((a) => biblioteca.getPublicUrl(a.name).data.publicUrl))
        })
    }, [abierto])

    const subir = async (archivo: File | undefined) => {
        if (!archivo) return
        if (!FORMATOS.split(",").includes(archivo.type)) return void toast.error("Usa una imagen JPG, PNG, WebP o GIF")
        if (archivo.size > MAXIMO) return void toast.error("La imagen pesa más de 5 MB")
        setSubiendo(true)
        const biblioteca = createClient().storage.from("images")
        const nombre = `${crypto.randomUUID()}.${archivo.type.split("/")[1]}`
        const { error } = await biblioteca.upload(nombre, archivo)
        setSubiendo(false)
        if (error) return void toast.error("No se pudo subir la imagen")
        const url = biblioteca.getPublicUrl(nombre).data.publicUrl
        setImagenes((actuales) => [url, ...(actuales ?? [])])
        setElegida(url)
    }

    return (
        <Dialog open={abierto} onOpenChange={(a) => !a && onCerrar()}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Elegir imagen</DialogTitle>
                    <DialogDescription>Usa solo imágenes propias o con permiso.</DialogDescription>
                </DialogHeader>
                <Button variant="outline" className="w-fit" disabled={subiendo} asChild>
                    <label className="cursor-pointer">
                        {subiendo ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}
                        Subir imagen
                        <input type="file" className="sr-only" accept={FORMATOS} disabled={subiendo}
                            onChange={(e) => { subir(e.target.files?.[0]); e.target.value = "" }} />
                    </label>
                </Button>
                {imagenes === null ? <Loader2 className="animate-spin" />
                    : imagenes.length === 0 ? <p className="text-sm text-muted-foreground">La biblioteca está vacía.</p>
                    : (
                        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                            {imagenes.map((url, i) => (
                                <button key={url} type="button" onClick={() => setElegida(url)} aria-pressed={elegida === url} aria-label={`Imagen ${i + 1}`}
                                    className={`aspect-square overflow-hidden rounded-md border-2 ${elegida === url ? "border-primary" : "border-transparent"}`}>
                                    <img src={url} alt="" className="h-full w-full object-cover" />
                                </button>
                            ))}
                        </div>
                    )}
                {elegida && (
                    <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); e.stopPropagation(); onElegir(elegida, descripcion.trim()) }}>
                        <Label htmlFor="descripcion-imagen">Qué se ve en la imagen</Label>
                        <Input id="descripcion-imagen" value={descripcion} onChange={(e) => setDescripcion(e.target.value)}
                            placeholder="La leen las personas que no pueden ver la imagen" />
                        <Button type="submit">Usar esta imagen</Button>
                    </form>
                )}
            </DialogContent>
        </Dialog>
    )
}
