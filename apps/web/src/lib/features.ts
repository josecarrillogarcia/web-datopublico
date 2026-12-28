/**
 * Sección del Congreso Nacional (/datos/legislativo).
 *
 * Está retirada por la política de conflictos de interés publicada en
 * /metodologia#conflictos. El código y las tablas se conservan, pero las
 * páginas responden 404 y no consultan la base de datos.
 */
export const LEGISLATIVO_ACTIVO: boolean = false

/**
 * Formulario de /contacto. Guarda los mensajes en la misma base que Compras
 * Públicas, que hoy no responde. Pasar a true cuando se recupere; mientras
 * tanto, la página invita a escribir por correo.
 */
export const FORMULARIO_CONTACTO_ACTIVO: boolean = false

/**
 * Noticias y estudios. La base puede traer textos de ejemplo marcados como
 * publicados, así que la web no los lee hasta que una persona los revise en
 * /admin. Pasar a true cuando esa revisión esté hecha.
 */
export const NOTICIAS_Y_ESTUDIOS_ACTIVOS: boolean = false

/**
 * Compras públicas. En false, la web usa los JSON de src/data/compras; en true,
 * lo que se publique en /admin/compras. Pasar a true cuando la base tenga
 * aplicada supabase/migration_panel_compras.sql y los meses estén publicados.
 */
export const COMPRAS_DESDE_PANEL: boolean = false
