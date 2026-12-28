import Markdown from "react-markdown"

/** Texto de noticias y estudios, guardado en Markdown. No interpreta HTML, así que nada del texto se ejecuta. */
export function Contenido({ texto }: { texto: string }) {
    return (
        <div className="prose prose-lg prose-neutral dark:prose-invert max-w-none prose-a:text-primary">
            <Markdown>{texto}</Markdown>
        </div>
    )
}
