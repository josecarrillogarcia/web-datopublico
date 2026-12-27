"use client"

import { useState, useTransition } from "react"
import type { Decision, OrdenEnRevision } from "@datopublico/compras"
import { toast } from "sonner"
import { bajarMes, borrarMes, decidirOrden, publicarMes } from "@/app/actions/compras"
import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/Dialog"
import { Input } from "@/components/ui/Input"
import { Label } from "@/components/ui/Label"
import { fecha, millones, nombreMes, numero, urlOrden } from "@/lib/compras-formato"

export interface MesDelPanel {
    mes: string
    version: number
    cargadoEn: string
    hasta: string
    parcial: boolean
    archivoActualizado: string
    monto: number
    cantidad: number
    ordenes: OrdenEnRevision[]
    publicado: { en: string; monto: number; cantidad: number; alDia: boolean } | null
}

type Accion = "publicar" | "bajar" | "borrar"

const cuando = (iso: string) =>
    new Date(iso).toLocaleString("es-CL", { dateStyle: "short", timeStyle: "short", hour12: false, timeZone: "America/Santiago" })

const ETIQUETA: Record<Decision, string> = { pendiente: "Por revisar", incluir: "Incluida", excluir: "Excluida" }

function Orden({ mes, orden }: { mes: string; orden: OrdenEnRevision }) {
    const [ocupado, iniciar] = useTransition()
    const [excluyendo, setExcluyendo] = useState(false)
    const [motivo, setMotivo] = useState(orden.motivo ?? "")

    const decidir = (decision: Decision) => iniciar(async () => {
        const { error } = await decidirOrden(mes, orden.codigo, decision, motivo)
        if (error) toast.error(error)
        else setExcluyendo(false)
    })

    return (
        <li className="py-4 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 max-w-2xl">
                    <p className="font-medium break-words">{orden.nombre}</p>
                    <p className="text-sm text-muted-foreground break-words">{orden.organismo} · {orden.proveedor}</p>
                    <p className="text-sm text-muted-foreground">
                        <a href={urlOrden(orden.codigo)} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4">
                            {orden.codigo}
                        </a>
                        {" · "}{fecha(orden.fecha)}
                    </p>
                </div>
                <div className="sm:text-right">
                    <p className="font-mono">{millones(orden.monto)}</p>
                    {orden.moneda !== "CLP" && (
                        <p className="text-sm text-muted-foreground">Informado: {numero(orden.montoOriginal)} {orden.moneda === "CLF" ? "UF" : orden.moneda}</p>
                    )}
                    <Badge className="mt-1" variant={orden.decision === "pendiente" ? "default" : "secondary"}>{ETIQUETA[orden.decision]}</Badge>
                </div>
            </div>

            {orden.decision === "excluir" && !excluyendo && <p className="text-sm">Motivo: {orden.motivo}</p>}

            {excluyendo ? (
                <form className="space-y-2 max-w-2xl" onSubmit={(e) => { e.preventDefault(); decidir("excluir") }}>
                    <Label htmlFor={`motivo-${orden.codigo}`}>Motivo (se muestra en la web)</Label>
                    <Input id={`motivo-${orden.codigo}`} value={motivo} onChange={(e) => setMotivo(e.target.value)} required autoFocus
                        placeholder="Ej.: El monto figura en UF, pero su tamaño calza con pesos." />
                    <div className="flex gap-2">
                        <Button type="submit" size="sm" disabled={ocupado}>Excluir</Button>
                        <Button type="button" size="sm" variant="ghost" onClick={() => setExcluyendo(false)}>Cancelar</Button>
                    </div>
                </form>
            ) : (
                <div className="flex gap-2">
                    {orden.decision !== "incluir" && (
                        <Button size="sm" variant="outline" disabled={ocupado} onClick={() => decidir("incluir")}>Incluir</Button>
                    )}
                    <Button size="sm" variant="outline" disabled={ocupado} onClick={() => setExcluyendo(true)}>
                        {orden.decision === "excluir" ? "Cambiar motivo" : "Excluir"}
                    </Button>
                </div>
            )}
        </li>
    )
}

function Mes({ datos, esAdmin, conectado }: { datos: MesDelPanel; esAdmin: boolean; conectado: boolean }) {
    const [accion, setAccion] = useState<Accion | null>(null)
    const [ocupado, iniciar] = useTransition()
    const pendientes = datos.ordenes.filter((o) => o.decision === "pendiente").length
    // Se abre solo si hay pendientes al entrar; no se cierra al resolver la última.
    const [abierta, setAbierta] = useState(pendientes > 0)
    const { publicado } = datos
    const nombre = nombreMes(datos.mes)

    const textos: Record<Accion, { titulo: string; detalle: string; boton: string; hecho: string }> = {
        publicar: {
            titulo: `Publicar ${nombre}`,
            detalle: `La web mostrará ${millones(datos.monto)} en ${numero(datos.cantidad)} órdenes, hasta el ${fecha(datos.hasta)}.`
                + (publicado ? ` Hoy muestra ${millones(publicado.monto)} en ${numero(publicado.cantidad)} órdenes.` : ""),
            boton: "Publicar",
            hecho: `${nombre} está publicado`,
        },
        bajar: {
            titulo: `Bajar ${nombre} de la web`,
            detalle: "El mes deja de verse en la web. Los datos y las decisiones quedan guardados aquí.",
            boton: "Bajar de la web",
            hecho: `${nombre} ya no está en la web`,
        },
        borrar: {
            titulo: `Borrar ${nombre}`,
            detalle: "Se borran los datos del mes y las decisiones tomadas. No se puede deshacer, aunque el mes se puede volver a cargar desde ChileCompra.",
            boton: "Borrar para siempre",
            hecho: `${nombre} se borró`,
        },
    }

    const confirmar = () => iniciar(async () => {
        if (!accion) return
        const { error } = accion === "publicar" ? await publicarMes(datos.mes, datos.version)
            : accion === "bajar" ? await bajarMes(datos.mes)
            : await borrarMes(datos.mes)
        if (error) toast.error(error)
        else toast.success(textos[accion].hecho)
        setAccion(null)
    })

    return (
        <Card>
            <CardHeader>
                <div className="flex flex-wrap items-center gap-2">
                    <CardTitle>{nombre}{datos.parcial && " (parcial)"}</CardTitle>
                    <Badge variant={publicado ? "default" : "secondary"}>{publicado ? "Publicado" : "Borrador"}</Badge>
                    {publicado && !publicado.alDia && <Badge variant="outline">Hay cambios sin publicar</Badge>}
                </div>
                <CardDescription>
                    Órdenes hasta el {fecha(datos.hasta)}. ChileCompra actualizó el archivo el {fecha(datos.archivoActualizado)}; se cargó aquí el {cuando(datos.cargadoEn)}.
                    {publicado && ` Publicado el ${cuando(publicado.en)}.`}
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <dl className="flex flex-wrap gap-x-10 gap-y-3">
                    <div><dt className="text-sm text-muted-foreground">Monto en órdenes</dt><dd className="text-2xl">{millones(datos.monto)}</dd></div>
                    <div><dt className="text-sm text-muted-foreground">Órdenes</dt><dd className="text-2xl">{numero(datos.cantidad)}</dd></div>
                    <div><dt className="text-sm text-muted-foreground">Por revisar</dt><dd className="text-2xl">{pendientes}</dd></div>
                </dl>

                <div className="flex flex-wrap items-center gap-2">
                    <Button disabled={pendientes > 0 || publicado?.alDia} onClick={() => setAccion("publicar")}>
                        {publicado ? "Publicar cambios" : "Publicar"}
                    </Button>
                    {publicado && <Button variant="outline" onClick={() => setAccion("bajar")}>Bajar de la web</Button>}
                    {esAdmin && !publicado && <Button variant="outline" onClick={() => setAccion("borrar")}>Borrar</Button>}
                    {pendientes > 0 && (
                        <p className="text-sm text-muted-foreground">
                            {pendientes === 1 ? "Falta revisar 1 orden" : `Faltan revisar ${pendientes} órdenes`} para publicar.
                        </p>
                    )}
                </div>

                <details open={abierta} onToggle={(e) => setAbierta(e.currentTarget.open)}>
                    <summary className="cursor-pointer font-medium">Órdenes en revisión ({datos.ordenes.length})</summary>
                    <p className="mt-2 text-sm text-muted-foreground max-w-2xl">
                        Son tan grandes que un error cambiaría los totales. Abre cada una en Mercado Público y compara el monto y la moneda. Las que siguen por revisar están sumadas en el total de arriba.
                    </p>
                    <ul className="divide-y">
                        {datos.ordenes.map((o) => <Orden key={o.codigo} mes={datos.mes} orden={o} />)}
                    </ul>
                </details>

                <Dialog open={accion !== null} onOpenChange={(abierto) => !abierto && setAccion(null)}>
                    {accion && (
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>{textos[accion].titulo}</DialogTitle>
                                <DialogDescription>
                                    {textos[accion].detalle}
                                    {accion === "publicar" && !conectado && " Aviso: la web todavía no lee desde este panel."}
                                </DialogDescription>
                            </DialogHeader>
                            <DialogFooter>
                                <Button variant="outline" onClick={() => setAccion(null)}>Cancelar</Button>
                                <Button variant={accion === "borrar" ? "destructive" : "default"} disabled={ocupado} onClick={confirmar}>
                                    {textos[accion].boton}
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    )}
                </Dialog>
            </CardContent>
        </Card>
    )
}

export function PanelCompras({ meses, esAdmin, conectado }: { meses: MesDelPanel[]; esAdmin: boolean; conectado: boolean }) {
    return (
        <div className="container mx-auto px-4 py-8 space-y-6">
            <div className="max-w-2xl">
                <h1 className="text-3xl tracking-tight">Compras públicas</h1>
                <p className="mt-2 text-muted-foreground">
                    Cada carga deja los meses como borrador. Revisa las órdenes dudosas y publica cuando estén listas.
                </p>
                {!conectado && <p className="mt-2 text-sm">La web todavía no lee desde este panel: publicar aquí no la cambia.</p>}
            </div>
            {meses.length === 0
                ? <p className="text-muted-foreground">Todavía no se ha cargado ningún mes.</p>
                : meses.map((m) => <Mes key={m.mes} datos={m} esAdmin={esAdmin} conectado={conectado} />)}
        </div>
    )
}
