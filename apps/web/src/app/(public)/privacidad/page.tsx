import type { Metadata } from "next"
import { CorreoContacto } from "@/components/layout/CorreoContacto"

export const metadata: Metadata = { title: "Privacidad" }

/**
 * Política de tratamiento de datos personales. Sigue el contenido que pide el
 * artículo 14 ter de la Ley 19.628, en el texto que le da la Ley 21.719, que
 * rige desde el 15 de octubre de 2027 (Ley 21.855). Si cambia lo que la web
 * recoge, actualiza la tabla y la versión.
 */
const TRATAMIENTOS = [
    {
        que: "Boletín y lista de espera",
        datos: "Tu correo y el tipo de suscripción que elegiste.",
        para: "Enviarte el boletín o avisarte cuando abramos la suscripción.",
        base: "Tu consentimiento, que das al inscribirte y puedes retirar cuando quieras.",
        plazo: "Mientras sigas inscrito. Al darte de baja, borramos tu correo dentro de 30 días.",
    },
    {
        que: "Mensajes y avisos de error",
        datos: "Tu nombre, tu correo y lo que nos escribas, por correo o por el formulario de contacto.",
        para: "Responderte y, si nos avisas un error, revisarlo y corregirlo.",
        base: "Tu consentimiento, al escribirnos.",
        plazo: "Hasta 2 años desde la última respuesta. Si el aviso termina en una corrección, conservamos solo la constancia pública de la corrección, sin tus datos salvo que nos autorices a nombrarte.",
    },
    {
        que: "Cuentas del equipo y de miembros",
        datos: "Tu nombre, tu correo y tu foto de la cuenta de Google con que ingresas, tu rol y, si eres miembro, la fecha de vencimiento de tu membresía.",
        para: "Darte acceso a tu cuenta y a lo que te corresponde.",
        base: "El acuerdo contigo para darte ese acceso.",
        plazo: "Mientras tengas la cuenta. Si pides cerrarla, la borramos dentro de 30 días.",
    },
    {
        que: "Registro de actividad del equipo",
        datos: "Qué cambio hizo cada persona del equipo en el panel y cuándo.",
        para: "Saber quién cambió qué y proteger los datos publicados.",
        base: "Nuestro interés legítimo en la seguridad y la exactitud del sitio.",
        plazo: "Hasta 2 años.",
    },
    {
        que: "Datos técnicos de las visitas",
        datos: "Dirección IP, navegador y páginas pedidas, que registra el servicio que aloja el sitio.",
        para: "Mantener el sitio funcionando y protegerlo de ataques.",
        base: "Nuestro interés legítimo en la seguridad del sitio.",
        plazo: "El que fija ese servicio; no los usamos para otra cosa.",
    },
    {
        que: "Personas que aparecen en datos públicos",
        datos: "Nombre y RUT de personas naturales que son proveedoras del Estado u ofertan en licitaciones.",
        para: "Mostrar a quién compra el Estado, como parte de la información de interés público que publicamos.",
        base: "Son datos de fuentes de acceso público (Mercado Público) y nuestro interés legítimo en informar sobre el uso de recursos públicos.",
        plazo: "Mientras el registro siga publicado en la fuente oficial o sea parte de un periodo que mostramos.",
    },
]

export default function PrivacidadPage() {
    return (
        <div className="container mx-auto px-4 py-16 max-w-3xl space-y-10 leading-relaxed">
            <header className="space-y-3">
                <h1 className="text-4xl md:text-5xl tracking-tight">Privacidad</h1>
                <p className="font-mono text-sm text-muted-foreground">Versión 2 · 29 de diciembre de 2026</p>
                <p className="text-muted-foreground">
                    Esta es nuestra política de tratamiento de datos personales. Sigue la Ley 19.628 y lo que pide su reforma, la Ley 21.719, que rige desde el 15 de octubre de 2027.
                </p>
            </header>

            <section className="space-y-3">
                <h2 className="text-2xl">Quién responde por tus datos</h2>
                <p>
                    Dato Publico SpA, la empresa detrás de DatoPúblico.cl, representada por José Carrillo. Para cualquier consulta o para ejercer tus derechos, escribe a <CorreoContacto />.
                </p>
            </section>

            <section className="space-y-4">
                <h2 className="text-2xl">Qué datos tratamos, para qué y por cuánto tiempo</h2>
                <div className="space-y-6">
                    {TRATAMIENTOS.map((t) => (
                        <div key={t.que} className="border-l-2 border-primary pl-5 space-y-1">
                            <h3 className="font-semibold text-lg">{t.que}</h3>
                            <p><strong>Qué datos:</strong> {t.datos}</p>
                            <p><strong>Para qué:</strong> {t.para}</p>
                            <p><strong>Con qué base:</strong> {t.base}</p>
                            <p><strong>Por cuánto tiempo:</strong> {t.plazo}</p>
                        </div>
                    ))}
                </div>
                <p>No vendemos tus datos, no los usamos para publicidad y no tomamos decisiones automatizadas ni hacemos perfiles sobre las personas.</p>
            </section>

            <section className="space-y-3">
                <h2 className="text-2xl">Con quién los compartimos y dónde se guardan</h2>
                <p>
                    Trabajamos con estos servicios, que tratan datos por encargo nuestro y solo para lo que les pedimos: Google (Gmail, para el correo de contacto, y el ingreso con cuenta de Google), MailerLite (boletín), Supabase (base de datos y cuentas) y Vercel (alojamiento del sitio).
                </p>
                <p>
                    Sus servidores están fuera de Chile. La base de datos está en Brasil, y los demás servicios pueden guardar datos en Estados Unidos o en la Unión Europea. Esa transferencia internacional se hace con las cláusulas de protección de datos que estos servicios ofrecen en sus contratos.
                </p>
                <p>No entregamos tus datos a otras personas o empresas, salvo que una ley o un tribunal nos obligue.</p>
            </section>

            <section className="space-y-3">
                <h2 className="text-2xl">Cómo los protegemos</h2>
                <p>
                    El sitio usa conexión cifrada, las cuentas entran solo con Google y cada persona del equipo ve únicamente lo que su rol le permite. Los mensajes y las cuentas no son visibles para el público. Si detectamos un incidente que afecte tus datos, te avisaremos.
                </p>
            </section>

            <section className="space-y-3">
                <h2 className="text-2xl">Cookies</h2>
                <p>
                    No usamos cookies de publicidad ni herramientas para medir visitas. Guardamos en tu navegador el tema claro u oscuro que elegiste y, si inicias sesión, las cookies necesarias para mantenerla abierta.
                </p>
            </section>

            <section className="space-y-3">
                <h2 className="text-2xl">Tus derechos</h2>
                <p>Sobre tus datos, puedes pedirnos:</p>
                <ul className="list-disc pl-5 space-y-1">
                    <li><strong>Acceso:</strong> saber qué datos tuyos tenemos, de dónde vienen, para qué y con quién los compartimos.</li>
                    <li><strong>Rectificación:</strong> corregirlos si están mal, desactualizados o incompletos.</li>
                    <li><strong>Supresión:</strong> borrarlos cuando ya no sean necesarios o no haya base para tratarlos.</li>
                    <li><strong>Oposición:</strong> que dejemos de usarlos, sobre todo cuando los tratamos por interés legítimo.</li>
                    <li><strong>Portabilidad:</strong> recibir en un formato electrónico común los datos que tú nos entregaste.</li>
                    <li><strong>Bloqueo:</strong> que suspendamos su uso mientras resolvemos una de las peticiones anteriores.</li>
                    <li><strong>Retirar tu consentimiento:</strong> cuando lo diste, por ejemplo para el boletín. También puedes usar el enlace de baja de cada correo.</li>
                </ul>
                <p>
                    Escríbenos a <CorreoContacto /> desde el correo asociado a tus datos, o dinos cómo acreditar que eres tú. Te responderemos dentro de 30 días corridos; si necesitamos más tiempo, te lo diremos, y no pasará de 30 días más.
                </p>
                <p>
                    Si no quedas conforme con nuestra respuesta, desde el 15 de octubre de 2027 puedes reclamar ante la Agencia de Protección de Datos Personales. Hasta esa fecha, puedes recurrir a los tribunales según la Ley 19.628.
                </p>
            </section>

            <section className="space-y-3">
                <h2 className="text-2xl">Si apareces en nuestros datos</h2>
                <p>
                    Si eres proveedor del Estado y crees que un dato tuyo está mal o no debería mostrarse, escríbenos. Lo revisamos contra la fuente oficial y, si corresponde, lo corregimos y dejamos constancia pública de la corrección.
                </p>
            </section>

            <section className="space-y-3">
                <h2 className="text-2xl">Cambios</h2>
                <p>Si cambiamos esta política, publicaremos la nueva versión aquí con su número y su fecha.</p>
            </section>
        </div>
    )
}
