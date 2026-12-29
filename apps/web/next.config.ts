import type { NextConfig } from "next";

/**
 * Cabeceras de seguridad para todas las páginas. La política de contenido no
 * limita scripts ni estilos, para no romper Next ni los gráficos; sí impide
 * que otro sitio meta la web en un marco, que un formulario envíe datos a otro
 * dominio y que se carguen plugins.
 */
const cabecerasDeSeguridad = [
    { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
    { key: 'X-Content-Type-Options', value: 'nosniff' },
    { key: 'X-Frame-Options', value: 'DENY' },
    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
    {
        key: 'Content-Security-Policy',
        value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'; upgrade-insecure-requests",
    },
];

const nextConfig: NextConfig = {
    transpilePackages: ['@datopublico/compras'],
    poweredByHeader: false,
    async headers() {
        return [{ source: '/:path*', headers: cabecerasDeSeguridad }];
    },
    async redirects() {
        return [
            {
                source: '/aportes',
                destination: '/socios',
                permanent: true,
            },
            {
                source: '/donar',
                destination: '/socios',
                permanent: true,
            },
            {
                source: '/compras',
                destination: '/datos/compras',
                permanent: true,
            },
            {
                source: '/salud',
                destination: '/datos/salud',
                permanent: true,
            },
            {
                source: '/educacion',
                destination: '/datos/educacion',
                permanent: true,
            },
        ];
    },
};

export default nextConfig;
