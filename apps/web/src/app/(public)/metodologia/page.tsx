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
                    Hoy trabajamos con ocho fuentes. La primera son los archivos mensuales de órdenes de compra que publica la <strong>Dirección ChileCompra</strong> en{" "}
                    <a href="https://datos-abiertos.chilecompra.cl/descargas" target="_blank" rel="noopener noreferrer" className={enlace}>Datos Abiertos</a>. Son las órdenes emitidas en Mercado Público, el sistema de compras del Estado.
                </p>
                <p>
                    La segunda son los archivos de licitaciones del mismo sitio, con las ofertas que recibió cada una.
                </p>
                <p>
                    La tercera es la <a href="https://www.dipres.gob.cl/597/w3-multipropertyvalues-25910-37782.html" target="_blank" rel="noopener noreferrer" className={enlace}>ejecución presupuestaria</a> que publica cada mes la <strong>Dirección de Presupuestos</strong> (DIPRES): cuánto tenía cada institución para el año y cuánto ha gastado.
                </p>
                <p>
                    La cuarta son las <a href="https://informacionestadistica.agenciaeducacion.cl/" target="_blank" rel="noopener noreferrer" className={enlace}>bases de datos del Simce</a> de la <strong>Agencia de Calidad de la Educación</strong>. La quinta, las <a href="https://repositoriodeis.minsal.cl/SistemaAtencionesUrgencia/AtencionesUrgencia2026.zip" target="_blank" rel="noopener noreferrer" className={enlace}>atenciones de urgencia</a> que reúne el Departamento de Estadísticas del <strong>Ministerio de Salud</strong> (DEIS). La sexta, el reparto del <a href="https://web.tesoreria.cl/wp-content/uploads/2026/03/Datos_IFC_Cierre_2025.xlsx" target="_blank" rel="noopener noreferrer" className={enlace}>Fondo Común Municipal</a> que informa la <strong>Tesorería General de la República</strong>. La séptima, las <a href="https://www.conaf.cl/mapas-incendios-forestales/ocurrencia-nacional.htm" target="_blank" rel="noopener noreferrer" className={enlace}>estadísticas de incendios</a> y el catastro de bosques de la <strong>Corporación Nacional Forestal</strong> (Conaf). La octava, los <a href="https://www.cmfchile.cl/educa/621/w3-propertyvalue-1078.html" target="_blank" rel="noopener noreferrer" className={enlace}>estados financieros de los clubes de fútbol</a> que recibe y publica la <strong>Comisión para el Mercado Financiero</strong> (CMF).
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
                        <strong>Revisión.</strong> Revisamos las órdenes más grandes. Si un monto parece tener un error de moneda, no lo corregimos: dejamos la orden fuera de los totales y la mostramos con el motivo. Puede haber errores que no detectamos; los que corregimos quedan en <Link href="/correcciones" className="text-primary underline underline-offset-4 hover:no-underline">Correcciones</Link>.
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

            <section id="simce" className="scroll-mt-24 space-y-4 leading-relaxed">
                <h2 className="text-3xl">Qué hacemos con el Simce</h2>
                <ol className="list-decimal pl-5 space-y-3 marker:font-mono marker:text-primary">
                    <li>
                        <strong>Cálculo.</strong> El archivo trae un resultado por colegio. Para obtener el del país o el de un grupo, cada colegio pesa según cuántos estudiantes rindieron.
                    </li>
                    <li>
                        <strong>Grupo socioeconómico.</strong> Es el que asigna la Agencia a cada colegio, no a cada estudiante.
                    </li>
                    <li>
                        <strong>Comunas.</strong> Usamos el resultado que publica la Agencia para cada comuna. Corresponde a los colegios que están ahí, aunque sus estudiantes vivan en otra parte.
                    </li>
                    <li>
                        <strong>Límites.</strong> No publicamos resultados ni listas de colegios. La prueba mide lectura y matemática, y sus resultados dependen también de las condiciones de cada familia.
                    </li>
                    <li>
                        <strong>Revisión.</strong> Repetimos el cálculo con un segundo programa y coincidió. Los promedios de 4° básico y II medio son iguales a los que informa la Agencia.
                    </li>
                </ol>
            </section>

            <section id="urgencias" className="scroll-mt-24 space-y-4 leading-relaxed">
                <h2 className="text-3xl">Qué hacemos con las urgencias</h2>
                <ol className="list-decimal pl-5 space-y-3 marker:font-mono marker:text-primary">
                    <li>
                        <strong>Qué contamos.</strong> Las atenciones que informan los hospitales y servicios de urgencia de la red pública, por fecha. Una persona puede tener más de una.
                    </li>
                    <li>
                        <strong>Semana.</strong> Va de lunes a domingo. Mostramos la última en que, todos los días, informó al menos el 95% de los establecimientos habituales.
                    </li>
                    <li>
                        <strong>Comparación.</strong> La comparamos con la semana de 364 días antes, para que calcen los días de la semana. Pueden no calzar los feriados.
                    </li>
                    <li>
                        <strong>Comunas.</strong> Es la comuna del establecimiento, no la de quien se atiende. Mostramos el cambio frente al año anterior solo si entonces hubo al menos 50 atenciones respiratorias.
                    </li>
                    <li>
                        <strong>Revisión.</strong> Repetimos el conteo con un segundo programa y coincidió. El Ministerio puede corregir los datos después de publicarlos.
                    </li>
                </ol>
            </section>

            <section id="incendios" className="scroll-mt-24 space-y-4 leading-relaxed">
                <h2 className="text-3xl">Qué hacemos con los incendios y bosques</h2>
                <ol className="list-decimal pl-5 space-y-3 marker:font-mono marker:text-primary">
                    <li>
                        <strong>Temporada.</strong> Va del 1 de julio al 30 de junio. Tomamos el informe diario de Conaf y revisamos que las 16 regiones sumen el total. La página muestra el día y la hora de esa copia.
                    </li>
                    <li>
                        <strong>Promedio de cinco años.</strong> Lo calcula Conaf, a la misma fecha de cada temporada.
                    </li>
                    <li>
                        <strong>Historia.</strong> Las planillas de Conaf llegan hasta 2023-2024. Las dos temporadas siguientes vienen de un documento de Senapred con datos de Conaf. Las comprobamos con el promedio de cinco años que trae ese documento, y calzan.
                    </li>
                    <li>
                        <strong>Enero y febrero.</strong> Es la parte de las hectáreas quemadas en esos meses, sumando las 20 temporadas de 2004-2005 a 2023-2024. Pesan mucho las dos más graves, 2016-2017 y 2022-2023.
                    </li>
                    <li>
                        <strong>Presupuesto.</strong> Es el Programa de Manejo del Fuego de Conaf, sin los pagos de deuda. Otros organismos también gastan en incendios y no están en esta cifra.
                    </li>
                    <li>
                        <strong>Compras.</strong> Son las órdenes de Conaf, con las mismas reglas de <a href="#proceso" className={enlace}>la sección de compras</a>. En aviones y helicópteros contamos las órdenes que los mencionan: arriendo y operación, y también repuestos, seguros y servicios relacionados.
                    </li>
                    <li>
                        <strong>Bosques.</strong> Son las hectáreas del catastro de Conaf. Una plantación se cuenta como bosque aunque se vaya a cosechar.
                    </li>
                </ol>
            </section>

            <section id="futbol" className="scroll-mt-24 space-y-4 leading-relaxed">
                <h2 className="text-3xl">Qué hacemos con la plata del fútbol</h2>
                <ol className="list-decimal pl-5 space-y-3 marker:font-mono marker:text-primary">
                    <li>
                        <strong>Qué clubes.</strong> Colo-Colo, la U y la UC, porque las sociedades que los administran (Blanco y Negro, Azul Azul y Cruzados) están inscritas como emisoras de valores y la CMF publica sus estados financieros completos.
                    </li>
                    <li>
                        <strong>Qué cifras.</strong> Copiamos de la ficha de cada sociedad en la CMF los ingresos de actividades ordinarias, la ganancia o pérdida, el total de pasivos, el patrimonio y el efectivo. Son estados consolidados y la CMF los publica en miles de pesos.
                    </li>
                    <li>
                        <strong>Sin inflación.</strong> Comparamos los pesos de cada año tal como se informaron. No los ajustamos por el IPC.
                    </li>
                    <li>
                        <strong>Cuando cambian las cifras.</strong> Si una sociedad corrige un período en un informe posterior, dejamos lo que informó primero y lo decimos en la página.
                    </li>
                    <li>
                        <strong>Sanciones.</strong> Son los comunicados de la CMF que sancionan a organizaciones deportivas profesionales por no entregar a tiempo su información financiera.
                    </li>
                </ol>
            </section>

            <section id="comunas" className="scroll-mt-24 space-y-4 leading-relaxed">
                <h2 className="text-3xl">Qué hacemos con los datos por comuna</h2>
                <ol className="list-decimal pl-5 space-y-3 marker:font-mono marker:text-primary">
                    <li>
                        <strong>Fondo Común Municipal.</strong> Son los montos anuales por comuna que informa la Tesorería, en pesos de cada año, sin ajustar por inflación. La suma de las 346 comunas coincide con el total del informe.
                    </li>
                    <li>
                        <strong>Compras.</strong> Contamos las licitaciones de la municipalidad con las mismas reglas de <a href="#licitaciones" className={enlace}>la sección de licitaciones</a>. No incluye corporaciones municipales ni asociaciones de municipios.
                    </li>
                    <li>
                        <strong>Sin rankings.</strong> No ordenamos comunas de mejor a peor: tienen tamaños, ingresos y servicios muy distintos.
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
