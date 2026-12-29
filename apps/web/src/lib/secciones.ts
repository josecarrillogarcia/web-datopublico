import { Activity, BookOpenCheck, Building2, Flame, GraduationCap, HeartPulse, Landmark, MapPin, Newspaper, Store, Trophy, type LucideIcon } from "lucide-react"

export interface Seccion { href: string; icon: LucideIcon; titulo: string; texto: string }

/** Las páginas de datos, por tema. De aquí salen el inicio, los menús, el buscador y el pie. */
export const TEMAS: { tema: string; secciones: Seccion[] }[] = [
    {
        tema: "Tu comuna y la actualidad",
        secciones: [
            { href: "/datos/comunas", icon: MapPin, titulo: "Tu comuna", texto: "Educación, urgencias y municipalidad en un solo lugar." },
            { href: "/contingencia", icon: Newspaper, titulo: "Contingencia", texto: "Temas que están en las noticias, con el dato oficial al lado." },
            { href: "/datos/incendios", icon: Flame, titulo: "Incendios y bosques", texto: "Cómo viene la temporada, cuánto se gasta y cuánto bosque hay." },
        ],
    },
    {
        tema: "Educación y salud",
        secciones: [
            { href: "/datos/simce", icon: BookOpenCheck, titulo: "¿Cuánto aprenden?", texto: "Resultados Simce por grado y grupo socioeconómico." },
            { href: "/datos/urgencias", icon: Activity, titulo: "¿Cómo están las urgencias?", texto: "Cuántas atenciones hay cada semana y por qué." },
        ],
    },
    {
        tema: "Plata pública",
        secciones: [
            { href: "/datos/presupuesto", icon: Landmark, titulo: "¿Dónde va la plata?", texto: "Cuánto ha gastado cada ministerio en el año y en qué, según DIPRES." },
            { href: "/datos/licitaciones", icon: Store, titulo: "¿Quién compite?", texto: "En cuántas licitaciones públicas se presentó un solo oferente." },
            { href: "/datos/compras", icon: Building2, titulo: "Compras públicas", texto: "Órdenes de compra del Estado registradas en Mercado Público." },
            { href: "/datos/salud", icon: HeartPulse, titulo: "Compras en salud", texto: "Las mismas órdenes de compra, filtradas por el sector salud." },
            { href: "/datos/educacion", icon: GraduationCap, titulo: "Compras en educación", texto: "Las mismas órdenes de compra, filtradas por organismos educativos." },
        ],
    },
    {
        tema: "Deporte",
        secciones: [
            { href: "/datos/futbol", icon: Trophy, titulo: "La plata del fútbol", texto: "Ingresos, resultados y deudas de Colo-Colo, la U y la UC, según la CMF." },
        ],
    },
]
