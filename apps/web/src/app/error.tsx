"use client"

import { useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/Button"

/** Se muestra cuando una página falla al cargar. No muestra el detalle técnico. */
export default function ErrorPagina({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
    useEffect(() => {
        console.error(error)
    }, [error])

    return (
        <main className="pt-16 flex-1">
            <div className="container mx-auto px-4 py-24 max-w-2xl space-y-5">
                <h1 className="text-4xl md:text-5xl tracking-tight">Algo falló al cargar esta página</h1>
                <p className="text-lg text-muted-foreground">
                    Puede ser algo pasajero. Prueba de nuevo y, si sigue fallando, avísanos a datopublico.cl@gmail.com
                    {error.digest ? <> con este código: <span className="font-mono">{error.digest}</span></> : null}.
                </p>
                <div className="flex gap-3">
                    <Button onClick={() => reset()}>Intentar de nuevo</Button>
                    <Button variant="outline" asChild>
                        <Link href="/">Volver al inicio</Link>
                    </Button>
                </div>
            </div>
        </main>
    )
}
