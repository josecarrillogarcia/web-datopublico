import Link from "next/link"
import { Navbar } from "@/components/layout/Navbar"
import { Footer } from "@/components/layout/Footer"
import { Button } from "@/components/ui/Button"

export const metadata = { title: "Página no encontrada" }

export default function NotFound() {
    return (
        <>
            <Navbar />
            <main className="pt-16 flex-1">
                <div className="container mx-auto px-4 py-24 max-w-2xl space-y-5">
                    <h1 className="text-4xl md:text-5xl tracking-tight">Esta página no existe</h1>
                    <p className="text-lg text-muted-foreground">
                        Puede que el enlace esté mal escrito o que hayamos retirado el contenido.
                    </p>
                    <Button asChild>
                        <Link href="/">Volver al inicio</Link>
                    </Button>
                </div>
            </main>
            <Footer />
        </>
    )
}
