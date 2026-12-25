import type { Metadata } from "next"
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
                    Hoy trabajamos con una sola fuente: la <strong>API de Mercado Público</strong>, el sistema de compras del Estado que administra ChileCompra. De ahí obtenemos órdenes de compra y licitaciones. Las páginas de salud y educación muestran esas mismas órdenes de compra, filtradas por sector.
                </p>
                <p>
                    Cuando sumemos otra fuente, la agregaremos a esta página.
                </p>
                <p className="border-l-2 border-primary pl-4 text-muted-foreground">
                    La base de datos de compras públicas no está disponible por ahora. Mientras no la recuperemos, no mostramos cifras.
                </p>
            </section>

            <section id="proceso" className="scroll-mt-24 space-y-4 leading-relaxed">
                <h2 className="text-3xl">Qué hacemos con los datos</h2>
                <ol className="list-decimal pl-5 space-y-3 marker:font-mono marker:text-primary">
                    <li>
                        <strong>Consulta.</strong> Un proceso automático está diseñado para pedir cada día a la API los registros del día anterior.
                    </li>
                    <li>
                        <strong>Registro.</strong> Guardamos el código, la fecha, el organismo, el proveedor, el monto, la moneda y el estado tal como los entrega la fuente. No corregimos nombres ni montos.
                    </li>
                    <li>
                        <strong>Sector.</strong> Usamos el sector que informa Mercado Público. Si no viene, la orden queda como «Sin Clasificar».
                    </li>
                    <li>
                        <strong>Publicación.</strong> Los gráficos muestran las órdenes más recientes que tenemos registradas, no el total del gasto público.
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
                    <a href="mailto:contacto@datopublico.cl" className={enlace}>contacto@datopublico.cl</a>{" "}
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
