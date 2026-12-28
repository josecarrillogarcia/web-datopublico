export type TipoContenido = "noticias" | "estudios"

/** Una noticia o un estudio, con los mismos nombres para ambos. */
export interface Ficha {
    id: string | null
    titulo: string
    slug: string
    bajada: string
    texto: string
    categoria: string
    etiquetas: string
    imagen: string
    pdf: string
    publicado: boolean
    publicadoEn: string | null
}

export const TIPOS = {
    noticias: {
        una: "noticia",
        nueva: "Nueva noticia",
        editar: "Editar noticia",
        entidad: "news",
        categorias: { noticia: "Noticia", investigacion: "Investigación", reportaje: "Reportaje", columna: "Columna de opinión" },
    },
    estudios: {
        una: "estudio",
        nueva: "Nuevo estudio",
        editar: "Editar estudio",
        entidad: "estudio",
        categorias: { investigacion: "Investigación", reporte: "Reporte", analisis: "Análisis", informe: "Informe" },
    },
} satisfies Record<TipoContenido, { categorias: Record<string, string> } & Record<string, unknown>>

export function nombreCategoria(tipo: TipoContenido, categoria: string | null) {
    if (!categoria) return null
    return (TIPOS[tipo].categorias as Record<string, string>)[categoria] ?? categoria
}

export const fichaVacia = (tipo: TipoContenido): Ficha => ({
    id: null, titulo: "", slug: "", bajada: "", texto: "", categoria: Object.keys(TIPOS[tipo].categorias)[0],
    etiquetas: "", imagen: "", pdf: "", publicado: false, publicadoEn: null,
})

type Registro = Record<string, any>

export const desdeBase = (tipo: TipoContenido, r: Registro): Ficha => ({
    id: r.id,
    titulo: r.title,
    slug: r.slug,
    bajada: (tipo === "noticias" ? r.excerpt : r.description) ?? "",
    texto: r.content ?? "",
    categoria: r.category ?? "",
    etiquetas: (r.tags ?? []).join(", "),
    imagen: r.image_url ?? "",
    pdf: r.pdf_url ?? "",
    publicado: Boolean(r.is_published),
    publicadoEn: r.published_at,
})

export function haciaBase(tipo: TipoContenido, f: Ficha): Registro {
    const comun = {
        title: f.titulo.trim(),
        slug: f.slug.trim(),
        content: f.texto.trim(),
        category: f.categoria,
        image_url: f.imagen || null,
        is_published: f.publicado,
        // La fecha es la de la primera publicación: corregir un texto no lo hace parecer nuevo.
        published_at: f.publicadoEn ?? (f.publicado ? new Date().toISOString() : null),
    }
    return tipo === "noticias"
        ? { ...comun, excerpt: f.bajada, tags: f.etiquetas.split(",").map((e) => e.trim()).filter(Boolean) }
        : { ...comun, description: f.bajada, pdf_url: f.pdf || null }
}

export const crearSlug = (titulo: string) =>
    titulo.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
