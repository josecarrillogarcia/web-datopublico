import type { Metadata } from "next"

export const metadata: Metadata = { title: "Privacidad" }

const enlace = "text-primary underline underline-offset-4 hover:no-underline"

export default function PrivacidadPage() {
    return (
        <div className="container mx-auto px-4 py-16 max-w-3xl space-y-10 leading-relaxed">
            <header className="space-y-3">
                <h1 className="text-4xl md:text-5xl tracking-tight">Privacidad</h1>
                <p className="font-mono text-sm text-muted-foreground">Versión del 25 de diciembre de 2026</p>
            </header>

            <section className="space-y-3">
                <h2 className="text-2xl">Quién responde por tus datos</h2>
                <p>Dato Publico SpA, la empresa detrás de DatoPúblico.cl. Para cualquier consulta, escribe a <a href="mailto:contacto@datopublico.cl" className={enlace}>contacto@datopublico.cl</a>.</p>
            </section>
            <section className="space-y-3">
                <h2 className="text-2xl">Qué datos pedimos y para qué</h2>
                <ul className="list-disc pl-5 space-y-2">
                    <li><strong>Boletín y lista de espera:</strong> tu correo y el tipo de suscripción que elegiste, para enviarte lo que pediste.</li>
                    <li><strong>Formulario de contacto:</strong> tu nombre, tu correo, el asunto y el mensaje, para responderte.</li>
                    <li><strong>Cuentas del equipo y de miembros:</strong> los datos básicos de tu cuenta de Google, para darte acceso.</li>
                </ul>
                <p>Los usamos porque tú nos los entregas para ese fin. No los vendemos ni los usamos para publicidad.</p>
            </section>
            <section className="space-y-3">
                <h2 className="text-2xl">Con qué servicios trabajamos</h2>
                <p>Usamos MailerLite para el boletín, Supabase para la base de datos y las cuentas, y Vercel para alojar el sitio. Procesan datos por encargo nuestro y pueden guardarlos fuera de Chile. Vercel también puede registrar datos técnicos de cada visita, como la dirección IP.</p>
            </section>
            <section className="space-y-3">
                <h2 className="text-2xl">Cookies</h2>
                <p>No usamos cookies de publicidad ni herramientas para medir visitas. Guardamos en tu navegador el tema claro u oscuro que elegiste y, si inicias sesión, las cookies necesarias para mantenerla abierta.</p>
            </section>
            <section className="space-y-3">
                <h2 className="text-2xl">Personas que aparecen en datos públicos</h2>
                <p>Los registros de compras del Estado pueden incluir el nombre y el RUT de personas que son proveedoras. Los tomamos de Mercado Público, donde ya están publicados. Si crees que un dato tuyo es incorrecto o no debería estar, escríbenos y lo revisamos.</p>
            </section>
            <section className="space-y-3">
                <h2 className="text-2xl">Tus derechos</h2>
                <p>Puedes pedirnos acceder a tus datos, corregirlos, borrarlos u oponerte a su uso, según la ley chilena de protección de datos personales (Ley 19.628 y sus modificaciones). Escribe a <a href="mailto:contacto@datopublico.cl" className={enlace}>contacto@datopublico.cl</a>. Para dejar el boletín, también puedes usar el enlace de cancelación que viene en cada correo.</p>
            </section>
            <section className="space-y-3">
                <h2 className="text-2xl">Cambios</h2>
                <p>Si cambiamos esta política, publicaremos la nueva versión aquí con su fecha.</p>
            </section>
        </div>
    )
}
