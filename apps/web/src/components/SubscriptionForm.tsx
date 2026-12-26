"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { registrarMailerLite } from "@/app/actions/mailerlite";
import { CheckCircle2, ChevronRight, Loader2 } from "lucide-react";

function SubmitButton({ label, pendingLabel }: { label: string; pendingLabel: string }) {
    const { pending } = useFormStatus();

    return (
        <button
            type="submit"
            disabled={pending}
            className="w-full mt-4 bg-primary text-primary-foreground hover:bg-primary/90 flex items-center justify-center gap-2 py-3 px-4 rounded-lg font-medium transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
        >
            {pending ? (
                <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    {pendingLabel}
                </>
            ) : (
                <>
                    {label}
                    <ChevronRight className="w-4 h-4 ml-1" />
                </>
            )}
        </button>
    );
}

export function SubscriptionForm({
    tipo,
    buttonLabel,
    pendingLabel,
}: {
    tipo: "gratis" | "pro";
    buttonLabel: string;
    pendingLabel: string;
}) {
    const [state, formAction] = useActionState(registrarMailerLite, undefined);

    if (state?.success) {
        return (
            <div className="mt-4 flex flex-col items-center justify-center p-6 bg-muted rounded-lg border text-center animate-in fade-in zoom-in duration-300">
                <CheckCircle2 className="w-12 h-12 text-primary mb-3" />
                <h4 className="text-lg font-semibold text-foreground">¡Gracias por registrarte!</h4>
                <p className="text-sm text-muted-foreground mt-1">{state.message || "Te contactaremos pronto."}</p>
            </div>
        );
    }

    return (
        <form action={formAction} className="mt-4 flex flex-col">
            <input type="hidden" name="tipo" value={tipo} />

            <div className="space-y-2 text-left">
                <label htmlFor={`email-${tipo}`} className="text-sm font-medium text-foreground">
                    Correo electrónico
                </label>
                <input
                    id={`email-${tipo}`}
                    type="email"
                    name="email"
                    placeholder="tu@correo.com"
                    required
                    className="w-full px-4 py-3 rounded-lg border border-border bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                />
            </div>

            <p className="text-sm text-muted-foreground mt-3">
                Usamos tu correo solo para esto. Más en{" "}
                <Link href="/privacidad" className="text-primary underline underline-offset-4 hover:no-underline">Privacidad</Link>.
            </p>

            {state?.error && (
                <p className="text-destructive text-sm mt-3 animate-in fade-in">{state.error}</p>
            )}

            <SubmitButton label={buttonLabel} pendingLabel={pendingLabel} />
        </form>
    );
}
