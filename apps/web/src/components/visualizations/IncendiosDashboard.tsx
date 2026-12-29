import Link from "next/link"
import type { ReactNode } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card"
import { cambio, enlace, entero, fecha, pesos } from "@/lib/formato"
import { BOSQUES, COMPRAS_CONAF, HISTORIA, PARTE_ENERO_FEBRERO, PEOR_TEMPORADA, PRESUPUESTO_FUEGO, TEMPORADA } from "@/lib/incendios"
import { ReportarError } from "@/components/layout/ReportarError"

const externo = { target: "_blank", rel: "noopener noreferrer", className: enlace }
const de100 = (parte: number, total: number) => entero.format((parte / total) * 100)

/** Un valor bajo una hectárea se vería como cero. */
const hectareas = (n: number) => (n > 0 && n < 1 ? "menos de 1" : entero.format(n))

function Indicador({ nombre, valor, children }: { nombre: string; valor: string; children: ReactNode }) {
    return (
        <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">{nombre}</CardTitle></CardHeader>
            <CardContent>
                <div className="text-2xl font-mono font-bold">{valor}</div>
                <p className="text-xs text-muted-foreground mt-1">{children}</p>
            </CardContent>
        </Card>
    )
}

function Titulo({ children }: { children: ReactNode }) {
    return <h2 className="text-2xl tracking-tight pt-6">{children}</h2>
}

function Fuente({ children }: { children: ReactNode }) {
    return <p className="font-mono text-xs text-muted-foreground">Fuente: {children}</p>
}

function Temporadas() {
    const maximo = Math.max(...HISTORIA.temporadas.map((t) => t.hectareas))
    return (
        <table className="w-full text-sm">
            <thead>
                <tr className="border-b text-left">
                    <th className="py-2 font-medium">Temporada</th>
                    <th className="py-2 pl-3 font-medium text-right">Incendios</th>
                    <th className="py-2 pl-3 font-medium text-right">Hectáreas</th>
                    <th className="w-2/5 md:w-1/2"><span className="sr-only">Hectáreas, en barras</span></th>
                </tr>
            </thead>
            <tbody>
                {HISTORIA.temporadas.toReversed().map((t) => (
                    <tr key={t.temporada}>
                        <td className="py-1.5 whitespace-nowrap">{t.temporada}</td>
                        <td className="py-1.5 pl-3 font-mono text-right">{entero.format(t.incendios)}</td>
                        <td className="py-1.5 pl-3 font-mono text-right">{entero.format(t.hectareas)}</td>
                        <td className="py-1.5 pl-3 md:pl-6" aria-hidden="true">
                            <div className="h-3 min-w-1 rounded-r-[4px] bg-primary" style={{ width: `${(t.hectareas / maximo) * 100}%` }} />
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
    )
}

function Regiones() {
    return (
        <table className="w-full min-w-[34rem] text-sm">
            <thead>
                <tr className="text-left">
                    <th rowSpan={2} className="py-2 font-medium align-bottom border-b">Región</th>
                    <th colSpan={2} className="pt-2 pl-3 font-medium">Incendios</th>
                    <th colSpan={3} className="pt-2 pl-6 font-medium">Hectáreas</th>
                </tr>
                <tr className="border-b text-muted-foreground">
                    <th className="py-2 pl-3 font-normal text-right">Ahora</th>
                    <th className="py-2 pl-3 font-normal text-right">Hace un año</th>
                    <th className="py-2 pl-6 font-normal text-right">Ahora</th>
                    <th className="py-2 pl-3 font-normal text-right">Hace un año</th>
                    <th className="py-2 pl-3 font-normal text-right">Promedio 5 años</th>
                </tr>
            </thead>
            <tbody className="divide-y">
                {TEMPORADA.regiones.map((r) => (
                    <tr key={r.nombre}>
                        <td className="py-2 whitespace-nowrap">{r.nombre}</td>
                        <td className="py-2 pl-3 font-mono text-right">{entero.format(r.incendios.actual)}</td>
                        <td className="py-2 pl-3 font-mono text-right text-muted-foreground">{entero.format(r.incendios.anterior)}</td>
                        <td className="py-2 pl-6 font-mono text-right">{hectareas(r.hectareas.actual)}</td>
                        <td className="py-2 pl-3 font-mono text-right text-muted-foreground">{hectareas(r.hectareas.anterior)}</td>
                        <td className="py-2 pl-3 font-mono text-right text-muted-foreground">{hectareas(r.hectareas.promedio)}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    )
}

function Bosques() {
    return (
        <table className="w-full text-sm">
            <thead>
                <tr className="border-b text-left">
                    <th className="py-2 font-medium">Región</th>
                    <th className="py-2 pl-3 font-medium text-right">Bosque nativo</th>
                    <th className="py-2 pl-3 font-medium text-right">Plantaciones</th>
                </tr>
            </thead>
            <tbody className="divide-y">
                {BOSQUES.regiones.map((r) => (
                    <tr key={r.nombre}>
                        <td className="py-2">{r.nombre}</td>
                        <td className="py-2 pl-3 font-mono text-right">{entero.format(r.nativo)}</td>
                        <td className="py-2 pl-3 font-mono text-right">{entero.format(r.plantaciones)}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    )
}

export function IncendiosDashboard() {
    const { total, temporada, temporadaAnterior } = TEMPORADA
    const { incendios, hectareas: superficie } = total
    const fuego = PRESUPUESTO_FUEGO
    const compras = COMPRAS_CONAF
    const bosque = BOSQUES.total.nativo + BOSQUES.total.plantaciones + BOSQUES.total.mixto
    const corte = `${fecha(TEMPORADA.fecha)} a las ${TEMPORADA.hora}`

    return (
        <div className="space-y-6">
            <p className="text-xl leading-relaxed max-w-3xl">
                Entre el 1 de julio y el {fecha(TEMPORADA.fecha)} se quemaron {entero.format(superficie.actual)} hectáreas, {cambio(superficie.actual, superficie.anterior)} que a la misma fecha de la temporada pasada. Pero casi todo se juega en el verano: {entero.format(PARTE_ENERO_FEBRERO * 100)} de cada 100 hectáreas se queman en enero y febrero.
            </p>
            <p className="max-w-3xl rounded-lg border border-primary/40 bg-primary/5 px-4 py-3">
                Si ves un incendio forestal, llama al <a href="tel:130" className={`${enlace} font-mono font-bold`}>130</a>, el número de emergencias de Conaf.
            </p>

            <Titulo>La temporada {temporada}</Titulo>
            <div className="grid gap-4 md:grid-cols-2">
                <Indicador nombre="Incendios forestales" valor={entero.format(incendios.actual)}>
                    A la misma fecha iban {entero.format(incendios.anterior)} en la temporada {temporadaAnterior} y {entero.format(incendios.promedio)} en el promedio de cinco años
                </Indicador>
                <Indicador nombre="Hectáreas quemadas" valor={entero.format(superficie.actual)}>
                    A la misma fecha iban {entero.format(superficie.anterior)} en la temporada {temporadaAnterior} y {entero.format(superficie.promedio)} en el promedio de cinco años
                </Indicador>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>Región por región</CardTitle>
                    <CardDescription>De norte a sur, desde el 1 de julio. Todas las columnas llegan a la misma fecha de cada temporada.</CardDescription>
                </CardHeader>
                <CardContent className="overflow-x-auto"><Regiones /></CardContent>
            </Card>
            <Fuente>Conaf, <a href={TEMPORADA.fuente} {...externo}>informe diario estadístico</a> · {corte}</Fuente>

            <Titulo>Las últimas 20 temporadas</Titulo>
            <Card>
                <CardHeader>
                    <CardTitle>Pocos incendios muy grandes marcan la diferencia</CardTitle>
                    <CardDescription>La peor fue {PEOR_TEMPORADA.temporada}: {PEOR_TEMPORADA.grandes} de sus {entero.format(PEOR_TEMPORADA.incendios)} incendios, los de 200 hectáreas o más, quemaron el {de100(PEOR_TEMPORADA.hectareasGrandes, PEOR_TEMPORADA.hectareas)}% de la superficie.</CardDescription>
                </CardHeader>
                <CardContent><Temporadas /></CardContent>
            </Card>
            <Fuente>
                Conaf, <a href={HISTORIA.fuente} {...externo}>estadísticas históricas</a>, octubre de 2024. Temporadas 2024-2025 y 2025-2026: cifras de Conaf publicadas por <a href={HISTORIA.fuenteReciente} {...externo}>Senapred</a>, noviembre de 2026
            </Fuente>

            <Titulo>La plata para combatir el fuego</Titulo>
            <p className="max-w-3xl leading-relaxed">
                Conaf tiene un programa dedicado a los incendios, el de Manejo del Fuego. Partió 2026 con {pesos(fuego.aprobado)} y a octubre tenía {pesos(fuego.vigente)}. De cada $100 gastados, ${de100(fuego.bienesYServicios, fuego.gastado)} fueron a bienes y servicios, y ${de100(fuego.personal, fuego.gastado)} a personal.
            </p>
            <div className="grid gap-4 md:grid-cols-3">
                <Indicador nombre="Gastado en Manejo del Fuego" valor={pesos(fuego.gastado)}>
                    De enero a octubre de 2026: {de100(fuego.gastado, fuego.vigente)}% del presupuesto del año
                </Indicador>
                <Indicador nombre="Compras de Conaf" valor={pesos(compras.monto)}>
                    {entero.format(compras.ordenes)} órdenes de compra, de {compras.periodo}
                </Indicador>
                <Indicador nombre="De ellas, en aviones y helicópteros" valor={pesos(compras.aeronaves.monto)}>
                    {de100(compras.aeronaves.monto, compras.monto)}% del monto, en {entero.format(compras.aeronaves.ordenes)} órdenes
                </Indicador>
            </div>
            <p className="max-w-3xl text-sm text-muted-foreground">
                El presupuesto y las compras no se suman: son dos formas de mirar la misma plata, en meses distintos. Las compras son de toda Conaf, no solo del programa de incendios. Varias órdenes de aeronaves vienen de contratos por tres temporadas.
            </p>
            <Fuente>
                DIPRES, <a href={fuego.fuente} {...externo}>ejecución presupuestaria</a> a {fuego.hasta} · ChileCompra, <a href={compras.fuente} {...externo}>Datos Abiertos</a>, {compras.periodo}
            </Fuente>

            <Titulo>Los bosques de Chile</Titulo>
            <p className="max-w-3xl leading-relaxed">
                Chile tiene {(bosque / 1e6).toLocaleString("es-CL", { maximumFractionDigits: 1 })} millones de hectáreas de bosque, cerca de un cuarto de su territorio. De cada 100, {de100(BOSQUES.total.nativo, bosque)} son de bosque nativo y {de100(BOSQUES.total.plantaciones, bosque)} de plantaciones, sobre todo de pino y eucalipto. El resto es bosque mixto.
            </p>
            <Card>
                <CardHeader>
                    <CardTitle>Hectáreas de bosque por región</CardTitle>
                    <CardDescription>De norte a sur. El catastro se actualiza por regiones, así que no todas se midieron el mismo año.</CardDescription>
                </CardHeader>
                <CardContent className="overflow-x-auto"><Bosques /></CardContent>
            </Card>
            <Fuente>Conaf, <a href={BOSQUES.fuente} {...externo}>catastro de los recursos vegetacionales</a>, actualización {BOSQUES.anio}</Fuente>

            <p className="text-sm text-muted-foreground max-w-3xl">
                Los datos de la temporada en curso pueden cambiar a medida que Conaf mide cada incendio. <Link href="/metodologia#incendios" className={enlace}>Ver la metodología</Link>.
            </p>
            <ReportarError tablero="Incendios forestales" periodo={corte} />
        </div>
    )
}
