"use client"

import Link from "next/link"
import { Button } from "@/components/ui/Button"
import { Menu, X, Users, ChevronDown } from "lucide-react"
import { Fragment, useState } from "react"
import { Logo } from "@/components/layout/Logo"
import { TEMAS } from "@/lib/secciones"
import { SearchCommand } from "@/components/layout/SearchCommand"
import { ModeToggle } from "@/components/ui/ModeToggle"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
} from "@/components/ui/DropdownMenu"

export function Navbar() {
    const [isMenuOpen, setIsMenuOpen] = useState(false)

    const toggleMenu = () => setIsMenuOpen(!isMenuOpen)

    return (
        <nav className="fixed top-0 w-full z-50 border-b bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/60">
            <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                {/* Logo */}
                <Link href="/" className="hover:opacity-80 transition-opacity">
                    <Logo />
                </Link>

                {/* Desktop Navigation */}
                <div className="hidden md:flex items-center gap-8">
                    <div className="flex items-center gap-6">
                        <Link href="/" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
                            Inicio
                        </Link>

                        <DropdownMenu>
                            <DropdownMenuTrigger className="flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-primary transition-colors focus:outline-none">
                                Datos <ChevronDown className="w-4 h-4" />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="start" className="w-64">
                                {TEMAS.map(({ tema, secciones }) => (
                                    <Fragment key={tema}>
                                        <DropdownMenuLabel className="text-xs text-muted-foreground">{tema}</DropdownMenuLabel>
                                        {secciones.map(({ href, icon: Icon, titulo }) => (
                                            <DropdownMenuItem key={href} asChild>
                                                <Link href={href} className="flex items-center gap-2 cursor-pointer">
                                                    <Icon className="w-4 h-4 text-primary" />
                                                    <span>{titulo}</span>
                                                </Link>
                                            </DropdownMenuItem>
                                        ))}
                                    </Fragment>
                                ))}
                            </DropdownMenuContent>
                        </DropdownMenu>

                        <Link href="/estudios" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
                            Estudios
                        </Link>
                        <Link href="/noticias" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
                            Noticias
                        </Link>
                    </div>
                    <div className="flex items-center gap-4">
                        <SearchCommand />
                        <ModeToggle />
                        <Button variant="outline" className="border-primary text-primary hover:bg-primary hover:text-primary-foreground transition-colors" asChild>
                            <Link href="/socios">
                                <Users className="w-4 h-4 mr-2" />
                                Socios
                            </Link>
                        </Button>
                    </div>
                </div>

                {/* Mobile Menu Button */}
                <button
                    className="md:hidden p-2 text-muted-foreground hover:text-foreground"
                    onClick={toggleMenu}
                    aria-label={isMenuOpen ? "Cerrar menú" : "Abrir menú"}
                    aria-expanded={isMenuOpen}
                >
                    {isMenuOpen ? <X /> : <Menu />}
                </button>
            </div>

            {/* Mobile Navigation */}
            {isMenuOpen && (
                <div className="md:hidden border-t bg-background p-4 space-y-4 max-h-[calc(100dvh-4rem)] overflow-y-auto animate-in slide-in-from-top-5">
                    <div className="flex flex-col gap-4">
                        <Link
                            href="/"
                            className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors p-2 hover:bg-muted rounded-md"
                            onClick={() => setIsMenuOpen(false)}
                        >
                            Inicio
                        </Link>

                        {TEMAS.map(({ tema, secciones }) => (
                            <div key={tema} className="space-y-1 pl-2">
                                <div className="text-sm font-semibold text-foreground px-2">{tema}</div>
                                {secciones.map(({ href, icon: Icon, titulo }) => (
                                    <Link
                                        key={href}
                                        href={href}
                                        className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary transition-colors p-2 hover:bg-muted rounded-md pl-4"
                                        onClick={() => setIsMenuOpen(false)}
                                    >
                                        <Icon className="w-4 h-4" /> {titulo}
                                    </Link>
                                ))}
                            </div>
                        ))}

                        <Link
                            href="/estudios"
                            className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors p-2 hover:bg-muted rounded-md"
                            onClick={() => setIsMenuOpen(false)}
                        >
                            Estudios
                        </Link>
                        <Link
                            href="/noticias"
                            className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors p-2 hover:bg-muted rounded-md"
                            onClick={() => setIsMenuOpen(false)}
                        >
                            Noticias
                        </Link>

                        <div className="flex flex-col gap-2 pt-4 border-t">
                            <Button variant="outline" className="w-full justify-start border-primary text-primary hover:bg-primary hover:text-primary-foreground" asChild>
                                <Link href="/socios">
                                    <Users className="w-4 h-4 mr-2" />
                                    Socios
                                </Link>
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </nav>
    )
}
