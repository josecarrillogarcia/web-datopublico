"use client"

import Link from "next/link"
import { CorreoContacto } from "@/components/layout/CorreoContacto"
import { CORREO_ACTIVO } from "@/lib/features"
import { useFormState, useFormStatus } from "react-dom"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { Label } from "@/components/ui/Label"
import { Textarea } from "@/components/ui/Textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card"
import { Mail, MessageSquare, Send, ShieldAlert, Loader2 } from "lucide-react"
import { submitContactMessage } from "@/app/actions/contact"
import { useEffect, useRef } from "react"
import { toast } from "sonner"

const initialState: { error?: string; success?: string } = {}

function SubmitButton() {
    const { pending } = useFormStatus()
    return (
        <Button type="submit" className="w-full h-11 text-base shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all" disabled={pending}>
            {pending ? (
                <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Enviando...
                </>
            ) : (
                <>
                    <Send className="mr-2 h-4 w-4" />
                    Enviar Mensaje
                </>
            )}
        </Button>
    )
}

export default function ContactoPage() {
    const [state, formAction] = useFormState(submitContactMessage, initialState)
    const formRef = useRef<HTMLFormElement>(null)

    useEffect(() => {
        if (state?.success) {
            toast.success(state.success)
            formRef.current?.reset()
        } else if (state?.error) {
            toast.error(state.error)
        }
    }, [state])

    return (
        <div className="container mx-auto px-4 py-16 max-w-6xl">
            <div className="grid lg:grid-cols-2 gap-16 items-start">
                <div className="space-y-10">
                    <div>
                        <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-6">Contáctanos</h1>
                        <p className="text-xl text-muted-foreground leading-relaxed">
                            {CORREO_ACTIVO
                                ? "¿Encontraste un error, tienes una idea o quieres trabajar con nosotros? Escríbenos."
                                : "Aquí podrás escribirnos si encuentras un error, tienes una idea o quieres trabajar con nosotros."}
                        </p>
                    </div>

                    <div className="space-y-8">
                        <div className="flex gap-6 items-start group">
                            <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                                <Mail className="w-7 h-7" />
                            </div>
                            <div>
                                <h3 className="font-bold text-xl mb-1">Correo electrónico</h3>
                                <p className="text-muted-foreground mb-2">Para consultas generales y prensa.</p>
                                <CorreoContacto />
                            </div>
                        </div>

                        <div className="flex gap-6 items-start group">
                            <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                                <MessageSquare className="w-7 h-7" />
                            </div>
                            <div>
                                <h3 className="font-bold text-xl mb-1">Redes sociales</h3>
                                <p className="text-muted-foreground mb-2">También nos encuentras aquí.</p>
                                <div className="flex gap-4">
                                    <a href="https://x.com/datopublicocl" target="_blank" rel="noopener noreferrer" className="text-sm font-medium hover:text-primary transition-colors">X</a>
                                    <a href="https://www.instagram.com/datopublico/" target="_blank" rel="noopener noreferrer" className="text-sm font-medium hover:text-primary transition-colors">Instagram</a>
                                    <a href="https://www.youtube.com/@DatoPublico" target="_blank" rel="noopener noreferrer" className="text-sm font-medium hover:text-primary transition-colors">YouTube</a>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="border-l-2 border-primary pl-5">
                        <h2 className="text-xl mb-2 flex items-center gap-2">
                            <ShieldAlert className="w-5 h-5 text-primary" />
                            Si quieres denunciar
                        </h2>
                        <p className="text-muted-foreground">
                            Todavía no tenemos un canal anónimo ni cifrado. Si tu información es delicada, no la envíes por correo, por formulario ni por redes sociales. Las denuncias formales se hacen en la{" "}
                            <a href="https://www.contraloria.cl" target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4 hover:no-underline">Contraloría General de la República</a>.
                        </p>
                    </div>
                </div>

                {CORREO_ACTIVO ? (
                <Card className="border-border/50">
                    <CardHeader className="space-y-1 p-8 pb-4">
                        <CardTitle className="text-2xl">Envíanos un mensaje</CardTitle>
                        <CardDescription className="text-base">
                            Te responderemos al correo que nos dejes.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="p-8 pt-4">
                        <form ref={formRef} action={formAction} className="space-y-6">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="name">Nombre</Label>
                                    <Input id="name" name="name" placeholder="Tu nombre" required className="h-11" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="email">Email</Label>
                                    <Input id="email" name="email" type="email" placeholder="tu@email.com" required className="h-11" />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="subject">Asunto</Label>
                                <Input id="subject" name="subject" placeholder="¿Sobre qué quieres hablar?" required className="h-11" />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="message">Mensaje</Label>
                                <Textarea
                                    id="message"
                                    name="message"
                                    placeholder="Escribe tu mensaje aquí..."
                                    className="min-h-[150px] resize-none"
                                    required
                                />
                            </div>

                            <p className="text-sm text-muted-foreground">
                                Usamos tus datos solo para responderte. Más en{" "}
                                <Link href="/privacidad" className="text-primary underline underline-offset-4 hover:no-underline">Privacidad</Link>.
                            </p>

                            <SubmitButton />
                        </form>
                    </CardContent>
                </Card>
                ) : (
                    <div className="border rounded-xl bg-card p-8" role="status">
                        <h2 className="text-2xl mb-3">Estamos habilitando nuestro correo</h2>
                        <p className="text-muted-foreground leading-relaxed">
                            Por ahora no podemos recibir mensajes desde esta página. Cuando el correo funcione, volverá el formulario.
                        </p>
                    </div>
                )}
            </div>
        </div>
    )
}
