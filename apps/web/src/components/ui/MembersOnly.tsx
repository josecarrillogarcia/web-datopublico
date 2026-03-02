import { Lock } from "lucide-react";
import { Button } from "@/components/ui/Button";
import Link from "next/link";

interface MembersOnlyProps {
    children: React.ReactNode;
    title?: string;
    description?: string;
    ctaLabel?: string;
    ctaHref?: string;
    blurIntensity?: "sm" | "md" | "lg";
}

const blurMap = {
    sm: "blur-sm",
    md: "blur-md",
    lg: "blur-lg",
} as const;

export function MembersOnly({
    children,
    title = "Solo para Miembros",
    description = "Accede a contenido exclusivo haciéndote socio de DatoPúblico.",
    ctaLabel = "Hazte Socio",
    ctaHref = "/socios",
    blurIntensity = "md",
}: MembersOnlyProps) {
    return (
        <div className="relative overflow-hidden rounded-xl">
            {/* Blurred content */}
            <div
                className={`${blurMap[blurIntensity]} pointer-events-none select-none`}
                aria-hidden="true"
            >
                {children}
            </div>

            {/* Overlay */}
            <div className="absolute inset-0 flex items-center justify-center bg-background/60 backdrop-blur-sm">
                <div className="text-center space-y-4 max-w-sm px-6">
                    <div className="inline-flex items-center justify-center p-3 bg-muted rounded-full">
                        <Lock className="w-6 h-6 text-muted-foreground" />
                    </div>
                    <h3 className="text-lg font-semibold text-foreground">{title}</h3>
                    <p className="text-sm text-muted-foreground">{description}</p>
                    <Button asChild>
                        <Link href={ctaHref}>{ctaLabel}</Link>
                    </Button>
                </div>
            </div>
        </div>
    );
}
