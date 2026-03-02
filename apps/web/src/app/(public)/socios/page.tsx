import { SubscriptionForm } from "@/components/SubscriptionForm";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { CheckCircle2, Heart, ShieldCheck, Download, Bell, Database, Zap } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Socios | DatoPúblico.cl",
    description: "Únete a la comunidad de DatoPúblico. Suscríbete gratis al newsletter o hazte miembro Pro para acceder a datos exclusivos.",
};

export default function SociosPage() {
    return (
        <div className="min-h-screen flex flex-col selection:bg-primary/20">
            {/* Hero Section */}
            <section className="relative pt-24 pb-16 md:pt-32 md:pb-24 overflow-hidden px-4">
                <div className="absolute inset-0 bg-background/60 backdrop-blur-3xl z-0" />
                <div className="absolute top-0 right-0 -translate-y-12 translate-x-1/3 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[100px] z-0" />
                <div className="absolute bottom-0 left-0 translate-y-1/3 -translate-x-1/3 w-[600px] h-[600px] bg-red-500/10 rounded-full blur-[100px] z-0" />

                <div className="container max-w-4xl mx-auto relative z-10 text-center space-y-6">
                    <div className="inline-flex items-center justify-center p-3 bg-red-100 dark:bg-red-900/30 rounded-full mb-2">
                        <Heart className="w-8 h-8 text-red-500 fill-current" />
                    </div>
                    <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-foreground">
                        Ayúdanos a mantener la <br className="hidden md:block" />
                        <span className="text-primary italic">transparencia</span> viva.
                    </h1>
                    <p className="text-xl text-muted-foreground leading-relaxed max-w-3xl mx-auto font-light">
                        DatoPúblico.cl es independiente y autogestionado. Tu apoyo nos permite procesar más datos, mantener servidores y seguir investigando sin compromisos.
                    </p>
                </div>
            </section>

            {/* Pricing / 2 Tiers */}
            <section className="pb-24 px-4 relative z-10 -mt-8">
                <div className="container max-w-5xl mx-auto">
                    <div className="grid md:grid-cols-2 gap-8 items-stretch">

                        {/* Tier 1: Socio Gratis */}
                        <Card className="relative bg-card rounded-[2rem] shadow-2xl border-primary flex flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1">
                            <div className="absolute top-0 left-0 w-full h-1.5 bg-primary" />
                            <div className="absolute top-0 right-0 bg-primary text-primary-foreground text-xs font-bold px-4 py-1.5 rounded-bl-xl shadow-sm tracking-wider uppercase">
                                Popular
                            </div>
                            <CardHeader className="p-10 pb-4">
                                <CardTitle className="text-2xl md:text-3xl font-bold text-foreground flex items-center gap-2">
                                    <ShieldCheck className="w-7 h-7 text-primary" />
                                    Socio
                                </CardTitle>
                                <CardDescription className="text-base text-primary/80">Gratuito</CardDescription>
                            </CardHeader>
                            <CardContent className="p-10 pt-0 flex-grow flex flex-col">
                                <p className="text-muted-foreground mb-6 text-lg">
                                    Perfecto para mantenerte informado sobre la actualidad pública y legislativa sin costo.
                                </p>
                                <div className="space-y-4 mb-8 flex-grow">
                                    <ul className="space-y-4">
                                        <li className="flex items-start gap-3">
                                            <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                                            <span className="text-foreground/80 leading-tight">Resumen mensual de <strong>&quot;La Compra del Mes&quot;</strong></span>
                                        </li>
                                        <li className="flex items-start gap-3">
                                            <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                                            <span className="text-foreground/80 leading-tight">Análisis de <strong>leyes clave</strong> en tramitación</span>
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
                                        buttonLabel="Suscribirse Gratis"
                                        pendingLabel="Registrando..."
                                    />
                                </div>
                            </CardContent>
                        </Card>

                        {/* Tier 2: Miembro Pro (Waitlist) */}
                        <Card className="relative bg-slate-900 dark:bg-slate-800 rounded-[2rem] shadow-xl border-slate-800 dark:border-slate-700 flex flex-col overflow-hidden transition-all hover:shadow-[0_20px_40px_-15px_rgba(79,70,229,0.4)] hover:-translate-y-1 duration-300">
                            <div className="absolute -top-24 -right-24 w-48 h-48 bg-indigo-500/20 rounded-full blur-[60px]" />
                            <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />

                            <CardHeader className="p-10 pb-4 relative z-10">
                                <div className="flex flex-col xl:flex-row xl:items-start justify-between gap-3 mb-1">
                                    <CardTitle className="text-2xl md:text-3xl font-bold text-white flex items-center gap-2">
                                        <Zap className="w-7 h-7 text-indigo-400" />
                                        Miembro Pro
                                    </CardTitle>
                                    <span className="px-3 py-1 bg-indigo-500/20 text-indigo-300 text-[10px] font-bold rounded-full border border-indigo-500/30 uppercase tracking-widest w-fit">
                                        Waitlist
                                    </span>
                                </div>
                                <CardDescription className="text-slate-400">Para quienes quieren ir más allá</CardDescription>
                            </CardHeader>
                            <CardContent className="p-10 pt-0 flex-grow flex flex-col relative z-10">
                                <p className="text-slate-300 mb-6 text-lg">
                                    Financia nuestras investigaciones y obtén inteligencia de datos avanzada, alertas y más.
                                </p>
                                <div className="space-y-4 mb-8 flex-grow">
                                    <ul className="space-y-4">
                                        <li className="flex items-start gap-3">
                                            <Download className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
                                            <span className="text-slate-300 leading-tight">Descarga de datos en <strong>CSV</strong></span>
                                        </li>
                                        <li className="flex items-start gap-3">
                                            <Bell className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
                                            <span className="text-slate-300 leading-tight"><strong>Alertas tempranas</strong> de licitaciones</span>
                                        </li>
                                        <li className="flex items-start gap-3">
                                            <Database className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
                                            <span className="text-slate-300 leading-tight">Cruces de datos exclusivos</span>
                                        </li>
                                        <li className="flex items-start gap-3">
                                            <CheckCircle2 className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
                                            <span className="text-slate-300 leading-tight">Newsletter <strong>avanzado</strong> con análisis profundo</span>
                                        </li>
                                    </ul>
                                </div>
                                <div className="mt-auto bg-slate-800/60 dark:bg-slate-700/40 rounded-xl p-5 border border-slate-700/50 backdrop-blur-sm">
                                    <p className="text-xs text-center text-indigo-200 mb-2 font-medium">Asegura acceso anticipado (Beta)</p>
                                    <SubscriptionForm
                                        tipo="pro"
                                        buttonLabel="Lista de Espera"
                                        pendingLabel="Añadiendo..."
                                    />
                                </div>
                            </CardContent>
                        </Card>

                    </div>

                    {/* Why Join Section */}
                    <div className="mt-20 bg-card/50 border border-border rounded-3xl p-8 md:p-12 shadow-sm backdrop-blur-sm">
                        <div className="grid md:grid-cols-2 gap-12 items-center">
                            <div className="space-y-6">
                                <h2 className="text-3xl font-bold text-foreground">¿Por qué unirte?</h2>
                                <div className="space-y-4">
                                    <div className="flex gap-3">
                                        <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                                        <p className="text-muted-foreground"><strong>Independencia total:</strong> Sin financiamiento de partidos políticos ni del gobierno.</p>
                                    </div>
                                    <div className="flex gap-3">
                                        <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                                        <p className="text-muted-foreground"><strong>Sin publicidad:</strong> Mantenemos la plataforma limpia para que analices sin distracciones.</p>
                                    </div>
                                    <div className="flex gap-3">
                                        <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                                        <p className="text-muted-foreground"><strong>Código Abierto:</strong> Ayudas a construir herramientas cívicas para todos los ciudadanos.</p>
                                    </div>
                                </div>
                            </div>
                            <div className="text-center space-y-4 p-6 bg-muted/50 rounded-2xl border border-border italic">
                                <p className="text-lg text-foreground/80">
                                    &quot;La transparencia no es un regalo, es un derecho que debemos ejercer y proteger activamente.&quot;
                                </p>
                                <p className="text-sm text-muted-foreground flex items-center justify-center gap-2">
                                    <Heart className="w-4 h-4 text-red-500 fill-current" />
                                    El equipo de DatoPúblico
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
