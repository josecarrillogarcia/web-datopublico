"use client"

import { useState } from "react"
import Image from "@tiptap/extension-image"
import { Markdown } from "@tiptap/markdown"
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import { Bold, Heading2, Heading3, ImagePlus, Italic, Link as IconoEnlace, List, ListOrdered, Quote, Redo2, Undo2 } from "lucide-react"
import { SelectorImagen } from "@/components/admin/SelectorImagen"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"

function Barra({ editor }: { editor: Editor }) {
    const [imagen, setImagen] = useState(false)
    const [enlace, setEnlace] = useState<string | null>(null)
    const activo = useEditorState({
        editor,
        selector: ({ editor: e }) => ({
            h2: e.isActive("heading", { level: 2 }), h3: e.isActive("heading", { level: 3 }),
            negrita: e.isActive("bold"), cursiva: e.isActive("italic"), enlace: e.isActive("link"),
            lista: e.isActive("bulletList"), numeros: e.isActive("orderedList"), cita: e.isActive("blockquote"),
            deshacer: e.can().undo(), rehacer: e.can().redo(), vacia: e.state.selection.empty,
        }),
    })
    const orden = () => editor.chain().focus()

    const botones = [
        { nombre: "Subtítulo", Icono: Heading2, marcado: activo.h2, hacer: () => orden().toggleHeading({ level: 2 }).run() },
        { nombre: "Subtítulo menor", Icono: Heading3, marcado: activo.h3, hacer: () => orden().toggleHeading({ level: 3 }).run() },
        { nombre: "Negrita", Icono: Bold, marcado: activo.negrita, hacer: () => orden().toggleBold().run() },
        { nombre: "Cursiva", Icono: Italic, marcado: activo.cursiva, hacer: () => orden().toggleItalic().run() },
        { nombre: "Lista", Icono: List, marcado: activo.lista, hacer: () => orden().toggleBulletList().run() },
        { nombre: "Lista numerada", Icono: ListOrdered, marcado: activo.numeros, hacer: () => orden().toggleOrderedList().run() },
        { nombre: "Cita", Icono: Quote, marcado: activo.cita, hacer: () => orden().toggleBlockquote().run() },
        {
            nombre: activo.enlace ? "Cambiar enlace" : "Enlace (selecciona un texto)", Icono: IconoEnlace, marcado: activo.enlace,
            inactivo: activo.vacia && !activo.enlace, hacer: () => setEnlace(editor.getAttributes("link").href ?? ""),
        },
        { nombre: "Imagen", Icono: ImagePlus, hacer: () => setImagen(true) },
        { nombre: "Deshacer", Icono: Undo2, inactivo: !activo.deshacer, hacer: () => orden().undo().run() },
        { nombre: "Rehacer", Icono: Redo2, inactivo: !activo.rehacer, hacer: () => orden().redo().run() },
    ]

    const aplicarEnlace = () => {
        const escrito = enlace?.trim()
        if (!escrito) orden().extendMarkRange("link").unsetLink().run()
        else orden().extendMarkRange("link").setLink({ href: /^(https?:|mailto:|\/)/.test(escrito) ? escrito : `https://${escrito}` }).run()
        setEnlace(null)
    }

    return (
        <div className="sticky top-14 z-10 border-b bg-background p-1">
            <div role="toolbar" aria-label="Formato" className="flex flex-wrap gap-1">
                {botones.map(({ nombre, Icono, marcado, inactivo, hacer }) => (
                    <Button key={nombre} type="button" size="icon" variant={marcado ? "secondary" : "ghost"} className="h-9 w-9"
                        title={nombre} aria-label={nombre} aria-pressed={marcado} disabled={inactivo}
                        onMouseDown={(e) => e.preventDefault()} onClick={hacer}>
                        <Icono className="h-4 w-4" />
                    </Button>
                ))}
            </div>
            {enlace !== null && (
                <div className="flex gap-2 p-1">
                    <Input value={enlace} onChange={(e) => setEnlace(e.target.value)} autoFocus aria-label="Dirección del enlace"
                        placeholder="https://… (vacío para quitarlo)"
                        onKeyDown={(e) => {
                            if (e.key === "Enter") { e.preventDefault(); aplicarEnlace() }
                            if (e.key === "Escape") setEnlace(null)
                        }} />
                    <Button type="button" onClick={aplicarEnlace}>Aplicar</Button>
                </div>
            )}
            <SelectorImagen abierto={imagen} onCerrar={() => setImagen(false)}
                onElegir={(src, alt) => { orden().setImage({ src, alt }).run(); setImagen(false) }} />
        </div>
    )
}

interface EditorTextoProps { inicial: string; onCambio: (markdown: string) => void }

export function EditorTexto({ inicial, onCambio }: EditorTextoProps) {
    const editor = useEditor({
        // Solo formatos que existen en Markdown, que es como se guarda el texto.
        extensions: [
            StarterKit.configure({ heading: { levels: [2, 3] }, underline: false, strike: false, code: false, codeBlock: false, link: { openOnClick: false } }),
            Image,
            Markdown,
        ],
        content: inicial,
        contentType: "markdown",
        immediatelyRender: false,
        editorProps: {
            attributes: {
                class: "prose prose-lg prose-neutral dark:prose-invert max-w-none min-h-[320px] p-4 focus:outline-none prose-a:text-primary",
                "aria-label": "Texto",
                role: "textbox",
                "aria-multiline": "true",
            },
        },
        onUpdate: ({ editor: e }) => onCambio(e.isEmpty ? "" : e.getMarkdown()),
    })
    if (!editor) return <div className="min-h-[360px] rounded-md border" />
    return (
        <div className="rounded-md border focus-within:ring-2 focus-within:ring-ring">
            <Barra editor={editor} />
            <EditorContent editor={editor} />
        </div>
    )
}
