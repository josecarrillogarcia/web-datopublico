import { CORREO_ACTIVO } from "@/lib/features"

const CORREO = "contacto@datopublico.cl"

export function CorreoContacto() {
    if (!CORREO_ACTIVO) {
        return <>{CORREO} (en habilitación: todavía no recibe mensajes)</>
    }

    return (
        <a href={`mailto:${CORREO}`} className="text-primary underline underline-offset-4 hover:no-underline">
            {CORREO}
        </a>
    )
}
