import type { MetadataRoute } from "next"

/** Los buscadores pueden leer el sitio público, pero no el panel ni las cuentas. */
export default function robots(): MetadataRoute.Robots {
    return {
        rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/auth", "/login", "/miembros", "/unauthorized"] },
        sitemap: "https://datopublico.cl/sitemap.xml",
    }
}
