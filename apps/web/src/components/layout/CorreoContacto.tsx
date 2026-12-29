export const CORREO = "datopublico.cl@gmail.com"

export function CorreoContacto() {
    return (
        <a href={`mailto:${CORREO}`} className="text-primary underline underline-offset-4 hover:no-underline">
            {CORREO}
        </a>
    )
}
