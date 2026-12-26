import { cn } from "@/lib/utils"

/**
 * Marca provisoria del manual de julio de 2026: corchetes con un visto.
 * El dibujo definitivo está pendiente.
 */
export function BrandMark({ className }: { className?: string }) {
    return (
        <svg
            viewBox="0 0 100 100"
            fill="none"
            stroke="currentColor"
            strokeLinecap="square"
            strokeLinejoin="miter"
            aria-hidden="true"
            className={cn("w-8 h-8 text-primary", className)}
        >
            <path d="M40 14 H16 V86 H40" strokeWidth="10" />
            <path d="M37 53 L47 62 L65 39" strokeWidth="8" />
            <path d="M60 14 H84 V86 H60" strokeWidth="10" />
        </svg>
    )
}

export function Logo() {
    return (
        <span className="flex items-center gap-2">
            <BrandMark />
            <span className="font-display font-semibold text-xl tracking-tight">
                DatoPúblico<span className="text-primary">.cl</span>
            </span>
        </span>
    )
}
