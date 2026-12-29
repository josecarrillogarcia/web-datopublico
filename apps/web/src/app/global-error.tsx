"use client"

/**
 * Último recurso, cuando falla el diseño general del sitio. Por eso no usa los
 * componentes de la web: trae su propio html y estilos mínimos.
 */
export default function ErrorGlobal({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
    return (
        <html lang="es">
            <body style={{ fontFamily: "system-ui, sans-serif", maxWidth: 640, margin: "96px auto", padding: "0 16px", lineHeight: 1.5 }}>
                <h1 style={{ fontSize: 32 }}>DatoPúblico.cl no está respondiendo</h1>
                <p>
                    Estamos teniendo un problema. Prueba de nuevo en unos minutos y, si sigue, avísanos a datopublico.cl@gmail.com
                    {error.digest ? <> con este código: <code>{error.digest}</code></> : null}.
                </p>
                <button onClick={() => reset()} style={{ padding: "8px 16px", fontSize: 16, cursor: "pointer" }}>Intentar de nuevo</button>
            </body>
        </html>
    )
}
