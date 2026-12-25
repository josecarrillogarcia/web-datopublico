import type { Metadata } from "next";
import { Fraunces, JetBrains_Mono, Public_Sans } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/Sonner"

const fraunces = Fraunces({
    variable: "--font-fraunces",
    subsets: ["latin"],
    style: ["normal", "italic"],
});

const publicSans = Public_Sans({
    variable: "--font-public-sans",
    subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
    variable: "--font-jetbrains-mono",
    subsets: ["latin"],
});

export const metadata: Metadata = {
    metadataBase: new URL("https://datopublico.cl"),
    title: {
        default: "DatoPúblico.cl | Los datos públicos, explicados",
        template: "%s | DatoPúblico.cl",
    },
    description: "Plataforma ciudadana de datos públicos de Chile, con foco en el gasto del Estado.",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="es" className={`${fraunces.variable} ${publicSans.variable} ${jetbrainsMono.variable} scroll-smooth`} suppressHydrationWarning>
            <body
                className="antialiased min-h-screen bg-background font-sans text-foreground selection:bg-primary/20 flex flex-col"
            >
                <ThemeProvider
                    attribute="class"
                    defaultTheme="system"
                    enableSystem
                    disableTransitionOnChange
                >
                    {children}
                    <Toaster />
                </ThemeProvider>
            </body>
        </html>
    );
}
