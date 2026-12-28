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
                    Hoy trabajamos con tres fuentes. La primera son los archivos mensuales de órdenes de compra que publica la <strong>Dirección ChileCompra</strong> en{" "}
                    <a href="https://datos-abiertos.chilecompra.cl/descargas" target="_blank" rel="noopener noreferrer" className={enlace}>Datos Abiertos</a>. Son las órdenes emitidas en Mercado Público, el sistema de compras del Estado.
                </p>
                <p>
                    La segunda son los archivos de licitaciones del mismo sitio, con las ofertas que recibió cada una.
                </p>
                <p>
                    La tercera es la <a href="https://www.dipres.gob.cl/597/w3-multipropertyvalues-25910-37782.html" target="_blank" rel="noopener noreferrer" className={enlace}>ejecución presupuestaria</a> que publica cada mes la <strong>Dirección de Presupuestos</strong> (DIPRES): cuánto tenía cada institución para el año y cuánto ha gastado.
                </p>
                <p>
                    Cuando sumemos otra fuente, la agregaremos a esta página.
                </p>
            </section>

            <section id="proceso" className="scroll-mt-24 space-y-4 leading-relaxed">
                <h2 className="text-3xl">Qué hacemos con las compras</h2>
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

            <section id="licitaciones" className="scroll-mt-24 space-y-4 leading-relaxed">
                <h2 className="text-3xl">Qué hacemos con las licitaciones</h2>
                <ol className="list-decimal pl-5 space-y-3 marker:font-mono marker:text-primary">
                    <li>
                        <strong>Qué contamos.</strong> Las licitaciones públicas adjudicadas, una sola vez cada una, en el mes en que se publicaron. En las privadas el organismo invita a unos pocos proveedores, así que no son comparables.
                    </li>
                    <li>
                        <strong>Oferente.</strong> Es cada RUT distinto que presentó una oferta, aunque se la hayan rechazado o haya ofertado solo por una parte de lo licitado.
                    </li>
                    <li>
                        <strong>Periodo.</strong> Usamos doce meses y dejamos fuera los más recientes, porque muchas de esas licitaciones todavía no tienen resultado.
                    </li>
                    <li>
                        <strong>Rubro y tamaño.</strong> Son los que informa ChileCompra. Una licitación que compra cosas de varios rubros se cuenta en cada uno, así que los rubros no se pueden sumar. Mostramos los que tienen al menos 500 licitaciones.
                    </li>
                    <li>
                        <strong>Exclusiones.</strong> No contamos las compras del Congreso Nacional. El archivo de marzo de 2026 trae filas dañadas desde el origen: dejamos fuera las 262 licitaciones afectadas.
                    </li>
                    <li>
                        <strong>Límites.</strong> El archivo no trae las licitaciones que no recibieron ofertas, y no sabemos por qué se presentó un solo oferente en cada caso.
                    </li>
                    <li>
                        <strong>Revisión.</strong> Repetimos el conteo con un segundo programa, escrito aparte, y el número de oferentes coincidió en todas las licitaciones que publicamos.
                    </li>
                </ol>
            </section>

            <section id="presupuesto" className="scroll-mt-24 space-y-4 leading-relaxed">
                <h2 className="text-3xl">Qué hacemos con el presupuesto</h2>
                <ol className="list-decimal pl-5 space-y-3 marker:font-mono marker:text-primary">
                    <li>
                        <strong>Qué sumamos.</strong> Personal, bienes y servicios, pensiones y otras prestaciones, transferencias, inversión e intereses. No contamos préstamos, compra de activos financieros ni pagos de capital de la deuda, porque no son gasto.
                    </li>
                    <li>
                        <strong>Traspasos internos.</strong> Cuando una institución del Gobierno Central le transfiere plata a otra, la contamos solo donde finalmente se gasta. Si no, aparecería dos veces.
                    </li>
                    <li>
                        <strong>Avance.</strong> Es lo gastado sobre el presupuesto vigente, que es el aprobado más los cambios del año. DIPRES suele calcularlo sobre el aprobado, así que sus porcentajes pueden ser distintos.
                    </li>
                    <li>
                        <strong>Moneda.</strong> Los montos son la suma de los pesos de cada mes, sin ajustar por inflación. El gasto en dólares se muestra aparte.
                    </li>
                    <li>
                        <strong>Exclusiones.</strong> No mostramos el Congreso Nacional. El Tesoro Público se informa aparte, porque no es una institución.
                    </li>
                    <li>
                        <strong>Revisión.</strong> Aplicamos el mismo cálculo a los datos de agosto de 2026 y lo comparamos con el <a href="https://www.dipres.gob.cl/598/articles-429188_doc_pdf_reporte.pdf" target="_blank" rel="noopener noreferrer" className={enlace}>informe de DIPRES</a> de ese mes. El avance sobre el presupuesto aprobado coincidió en Interior (89,6%), Mujer (78,2%) y Salud (73,5%).
                    </li>
                </ol>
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
