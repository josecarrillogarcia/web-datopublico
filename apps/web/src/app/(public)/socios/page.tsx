import Link from "next/link";
import { SubscriptionForm } from "@/components/SubscriptionForm";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { CheckCircle2, Heart, ShieldCheck, Download, Bell, Database, Zap } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Socios",
    description: "Únete a la comunidad de DatoPúblico. Suscríbete gratis al newsletter o hazte miembro Pro para acceder a datos exclusivos.",
};

export default function SociosPage() {
    return (
        <div className="min-h-screen flex flex-col selection:bg-primary/20">
            {/* Hero Section */}
            <section className="relative pt-24 pb-16 md:pt-32 md:pb-24 overflow-hidden px-4">

                <div className="container max-w-4xl mx-auto relative z-10 text-center space-y-6">
                    <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-foreground">
                        Ayúdanos a mantener la <br className="hidden md:block" />
                        <span className="text-primary italic">transparencia</span> viva.
                    </h1>
                    <p className="text-xl text-muted-foreground leading-relaxed max-w-3xl mx-auto">
                        Recibe gratis nuestro resumen mensual o anótate en la lista de espera para apoyar el proyecto.
                    </p>
                </div>
            </section>

            {/* Pricing / 2 Tiers */}
            <section className="pb-24 px-4 relative z-10 -mt-8">
                <div className="container max-w-5xl mx-auto">
                    <div className="grid md:grid-cols-2 gap-8 items-stretch">

                        {/* Tier 1: Socio Gratis */}
                        <Card className="relative flex flex-col overflow-hidden">
                            <div className="absolute top-0 left-0 w-full h-1.5 bg-primary" />
                            <CardHeader className="p-10 pb-4">
                                <CardTitle className="text-2xl md:text-3xl font-bold text-foreground flex items-center gap-2">
                                    <ShieldCheck className="w-7 h-7 text-primary" />
                                    Socio
                                </CardTitle>
                                <CardDescription className="text-base text-primary/80">Gratuito</CardDescription>
                            </CardHeader>
                            <CardContent className="p-10 pt-0 flex-grow flex flex-col">
                                <p className="text-muted-foreground mb-6 text-lg">
                                    Perfecto para mantenerte informado sobre el gasto del Estado, sin costo.
                                </p>
                                <div className="space-y-4 mb-8 flex-grow">
                                    <ul className="space-y-4">
                                        <li className="flex items-start gap-3">
                                            <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                                            <span className="text-foreground/80 leading-tight">Resumen mensual de <strong>&quot;La Compra del Mes&quot;</strong></span>
                                        </li>
                                        <li className="flex items-start gap-3">
                                            <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                                            <span className="text-foreground/80 leading-tight">Noticias de la plataforma</span>
                                        </li>
                                        <li className="flex items-start gap-3">
                                            <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                                            <span className="text-foreground/80 leading-tight">Parte de la <strong>comunidad</strong> DatoPúblico</span>
                                        </li>
                                    </ul>
                                </div>
                                <div className="mt-auto">
                                    <SubscriptionForm
                                        tipo="gratis"
                                        buttonLabel="Suscribirse gratis"
                                        pendingLabel="Registrando..."
                                    />
                                </div>
                            </CardContent>
                        </Card>

                        {/* Tier 2: Miembro Pro (Lista de espera) */}
                        <Card className="surface-dark relative flex flex-col overflow-hidden">

                            <CardHeader className="p-10 pb-4 relative z-10">
                                <div className="flex flex-col xl:flex-row xl:items-start justify-between gap-3 mb-1">
                                    <CardTitle className="text-2xl md:text-3xl font-bold flex items-center gap-2">
                                        <Zap className="w-7 h-7 text-primary" />
                                        Miembro Pro
                                    </CardTitle>
                                    <span className="px-3 py-1 border border-primary text-primary text-xs font-mono rounded-full w-fit">
                                        Lista de espera
                                    </span>
                                </div>
                                <CardDescription className="text-muted-foreground">Para quienes quieren ir más allá</CardDescription>
                            </CardHeader>
                            <CardContent className="p-10 pt-0 flex-grow flex flex-col relative z-10">
                                <p className="text-foreground/80 mb-6 text-lg">
                                    Financia nuestras investigaciones y obtén inteligencia de datos avanzada, alertas y más.
                                </p>
                                <div className="space-y-4 mb-8 flex-grow">
                                    <ul className="space-y-4">
                                        <li className="flex items-start gap-3">
                                            <Download className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                                            <span className="text-foreground/80 leading-tight">Descarga de datos en <strong>CSV</strong></span>
                                        </li>
                                        <li className="flex items-start gap-3">
                                            <Bell className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                                            <span className="text-foreground/80 leading-tight"><strong>Alertas tempranas</strong> de licitaciones</span>
                                        </li>
                                        <li className="flex items-start gap-3">
                                            <Database className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                                            <span className="text-foreground/80 leading-tight">Cruces de datos exclusivos</span>
                                        </li>
                                        <li className="flex items-start gap-3">
                                            <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                                            <span className="text-foreground/80 leading-tight">Newsletter <strong>avanzado</strong> con análisis profundo</span>
                                        </li>
                                    </ul>
                                </div>
                                <div className="mt-auto">
                                    <p className="text-sm text-muted-foreground">Todavía no está disponible. Te avisaremos cuando abra.</p>
                                    <SubscriptionForm
                                        tipo="pro"
                                        buttonLabel="Avisarme"
                                        pendingLabel="Añadiendo..."
                                    />
                                </div>
                            </CardContent>
                        </Card>

                    </div>

                    {/* Why Join Section */}
                    <div className="mt-20 bg-card/50 border border-border rounded-xl p-8 md:p-12">
                        <div className="grid md:grid-cols-2 gap-12 items-center">
                            <div className="space-y-6">
                                <h2 className="text-3xl font-bold text-foreground">¿Por qué unirte?</h2>
                                <div className="space-y-4">
                                    <div className="flex gap-3">
                                        <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                                        <p className="text-muted-foreground"><strong>Independencia editorial:</strong> Ningún cliente decide, revisa ni paga lo que publicamos. No tenemos afiliación política. <Link href="/metodologia#conflictos" className="text-primary underline underline-offset-4 hover:no-underline">Lee nuestra política de conflictos de interés</Link>.</p>
                                    </div>
                                    <div className="flex gap-3">
                                        <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                                        <p className="text-muted-foreground"><strong>Sin publicidad:</strong> Mantenemos la plataforma limpia para que analices sin distracciones.</p>
                                    </div>
                                    <div className="flex gap-3">
                                        <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                                        <p className="text-muted-foreground"><strong>Código Abierto:</strong> Ayudas a construir herramientas cívicas para todos los ciudadanos.</p>
                                    </div>
                                </div>
                            </div>
                            <div className="text-center space-y-4 p-6 bg-muted/50 rounded-xl border border-border italic">
                                <p className="text-lg text-foreground/80">
                                    &quot;La transparencia no es un regalo, es un derecho que debemos ejercer y proteger activamente.&quot;
                                </p>
                                <p className="text-sm text-muted-foreground flex items-center justify-center gap-2">
                                    <Heart className="w-4 h-4 text-primary" />
                                    Equipo DatoPúblico
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
