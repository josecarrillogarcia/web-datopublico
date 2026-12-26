import type { Metadata } from "next"
import { CorreoContacto } from "@/components/layout/CorreoContacto"
import Link from "next/link"

export const metadata: Metadata = {
    title: "Metodología y conflictos de interés",
    description: "De dónde salen los datos de DatoPúblico, qué hacemos con ellos y cómo manejamos los conflictos de interés.",
}

const enlace = "text-primary underline underline-offset-4 hover:no-underline"

export default function MetodologiaPage() {
    return (
        <div className="container mx-auto px-4 py-16 max-w-3xl space-y-14">
            <header className="space-y-4">
                <h1 className="text-4xl md:text-5xl tracking-tight">Metodología</h1>
                <p className="text-xl text-muted-foreground leading-relaxed">
                    De dónde salen los datos, qué hacemos con ellos y qué intereses tenemos.
                </p>
            </header>

            <section id="fuentes" className="scroll-mt-24 space-y-4 leading-relaxed">
                <h2 className="text-3xl">Fuentes</h2>
                <p>
                    Hoy trabajamos con una sola fuente: los archivos mensuales de órdenes de compra que publica la <strong>Dirección ChileCompra</strong> en{" "}
                    <a href="https://datos-abiertos.chilecompra.cl/descargas" target="_blank" rel="noopener noreferrer" className={enlace}>Datos Abiertos</a>. Son las órdenes emitidas en Mercado Público, el sistema de compras del Estado.
                </p>
                <p>
                    Cuando sumemos otra fuente, la agregaremos a esta página.
                </p>
            </section>

            <section id="proceso" className="scroll-mt-24 space-y-4 leading-relaxed">
                <h2 className="text-3xl">Qué hacemos con los datos</h2>
                <ol className="list-decimal pl-5 space-y-3 marker:font-mono marker:text-primary">
                    <li>
                        <strong>Descarga.</strong> Bajamos el archivo de cada mes. Cada página muestra qué días cubre y cuándo lo actualizó ChileCompra.
                    </li>
                    <li>
                        <strong>Conteo.</strong> El archivo trae una fila por producto. Contamos cada orden una sola vez, en el mes en que se envió al proveedor.
                    </li>
                    <li>
                        <strong>Monto.</strong> Usamos el total en pesos que calcula ChileCompra, con impuestos. Es lo que se comprometió, no lo que se pagó.
                    </li>
                    <li>
                        <strong>Sector.</strong> Usamos el sector que informa ChileCompra. Educación no existe como sector en el archivo, así que la armamos con el nombre del organismo: servicios locales de educación, universidades y centros de formación técnica estatales, Junji, Junaeb y similares. Las compras educativas de los municipios quedan en Municipalidades.
                    </li>
                    <li>
                        <strong>Revisión.</strong> Revisamos las órdenes más grandes. Si un monto parece tener un error de moneda, no lo corregimos: dejamos la orden fuera de los totales y la mostramos con el motivo. Puede haber errores que no detectamos.
                    </li>
                    <li>
                        <strong>Exclusiones.</strong> Tampoco contamos las órdenes con cancelación solicitada ni las compras del Congreso Nacional.
                    </li>
                </ol>
                <p>
                    El código es público y se puede revisar en{" "}
                    <a href="https://github.com/josecarrillogarcia/web-datopublico" target="_blank" rel="noopener noreferrer" className={enlace}>GitHub</a>.
                </p>
            </section>

            <section id="conflictos" className="scroll-mt-24 space-y-4 leading-relaxed border-y py-10">
                <h2 className="text-3xl">Conflictos de interés</h2>
                <p>
                    Dato Público es un proyecto de Dato Publico SpA, empresa de José Carrillo. La empresa se puede financiar con servicios a instituciones públicas y privadas. Actualmente, solo trabaja con instituciones privadas. Ningún cliente decide, revisa ni paga lo que publicamos.
                </p>
                <p>
                    Informamos cuando un cliente tiene relación con los temas que cubrimos. Prestamos servicios a una organización que trabaja con información del Congreso Nacional, y por eso no lo cubrimos por ahora.
                </p>
                <p>
                    Si un organismo del Estado nos contrata, lo informamos y sus compras siguen apareciendo en nuestros datos como las de cualquier otro.
                </p>
            </section>

            <section id="errores" className="scroll-mt-24 space-y-4 leading-relaxed">
                <h2 className="text-3xl">Errores y datos personales</h2>
                <p>
                    Si encuentras un error, escríbenos a{" "}
                    <CorreoContacto />{" "}
                    con el enlace y la fuente que lo muestra.
                </p>
                <p>
                    Los registros de compras pueden incluir nombres y RUT de personas que son proveedoras del Estado, porque la fuente oficial los publica. En{" "}
                    <Link href="/privacidad" className={enlace}>Privacidad</Link>{" "}
                    explicamos cómo tratamos los datos personales.
                </p>
            </section>
        </div>
    )
}
