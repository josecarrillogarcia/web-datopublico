import Link from "next/link"
import { CorreoContacto } from "@/components/layout/CorreoContacto"
import { Logo } from "@/components/layout/Logo"
import { Twitter, Mail, Instagram, Youtube } from "lucide-react"

export function Footer() {
    return (
        <footer className="border-t bg-muted mt-auto">
            <div className="container mx-auto px-4 py-12">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                    <div className="space-y-4">
                        <Link href="/" className="inline-block">
                            <Logo />
                        </Link>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                            Los datos públicos, explicados. Plataforma ciudadana de datos públicos de Chile, con foco en el gasto del Estado.
                        </p>
                    </div>

                    <div>
                        <h3 className="font-semibold mb-4">Plataforma</h3>
                        <ul className="space-y-2 text-sm">
                            <li>
                                <Link href="/datos/presupuesto" className="text-muted-foreground hover:text-primary transition-colors">
                                    ¿Dónde va la plata?
                                </Link>
                            </li>
                            <li>
                                <Link href="/datos/licitaciones" className="text-muted-foreground hover:text-primary transition-colors">
                                    ¿Quién compite?
                                </Link>
                            </li>
                            <li>
                                <Link href="/datos/compras" className="text-muted-foreground hover:text-primary transition-colors">
                                    Compras públicas
                                </Link>
                            </li>
                            <li>
                                <Link href="/datos/salud" className="text-muted-foreground hover:text-primary transition-colors">
                                    Compras en salud
                                </Link>
                            </li>
                            <li>
                                <Link href="/datos/educacion" className="text-muted-foreground hover:text-primary transition-colors">
                                    Compras en educación
                                </Link>
                            </li>
                            <li>
                                <Link href="/noticias" className="text-muted-foreground hover:text-primary transition-colors">
                                    Noticias
                                </Link>
                            </li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="font-semibold mb-4">Institucional</h3>
                        <ul className="space-y-2 text-sm">
                            <li>
                                <Link href="/nosotros" className="text-muted-foreground hover:text-primary transition-colors">
                                    Sobre nosotros
                                </Link>
                            </li>
                            <li>
                                <Link href="/metodologia" className="text-muted-foreground hover:text-primary transition-colors">
                                    Metodología y fuentes
                                </Link>
                            </li>
                            <li>
                                <Link href="/metodologia#conflictos" className="text-muted-foreground hover:text-primary transition-colors">
                                    Conflictos de interés
                                </Link>
                            </li>
                            <li>
                                <Link href="/contacto" className="text-muted-foreground hover:text-primary transition-colors">
                                    Contacto
                                </Link>
                            </li>
                            <li>
                                <Link href="/socios" className="text-muted-foreground hover:text-primary transition-colors">
                                    Socios
                                </Link>
                            </li>
                            <li>
                                <Link href="/admin" className="text-muted-foreground hover:text-primary transition-colors">
                                    Acceso del equipo
                                </Link>
                            </li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="font-semibold mb-4">Contacto</h3>
                        <div className="space-y-4">
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Mail className="w-4 h-4" />
                                <CorreoContacto />
                            </div>
                            <div className="flex gap-4">
                                <Link href="https://x.com/datopublicocl" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors">
                                    <Twitter className="w-5 h-5" />
                                    <span className="sr-only">X</span>
                                </Link>
                                <Link href="https://www.instagram.com/datopublico/" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors">
                                    <Instagram className="w-5 h-5" />
                                    <span className="sr-only">Instagram</span>
                                </Link>
                                <Link href="https://www.youtube.com/@DatoPublico" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors">
                                    <Youtube className="w-5 h-5" />
                                    <span className="sr-only">YouTube</span>
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="border-t mt-12 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
                    <p>© {new Date().getFullYear()} Dato Publico SpA</p>
                    <div className="flex gap-6">
                        <Link href="/terminos" className="hover:text-foreground">Términos de uso</Link>
                        <Link href="/privacidad" className="hover:text-foreground">Privacidad</Link>
                    </div>
                </div>
            </div>
        </footer>
    )
}
