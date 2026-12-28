import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    transpilePackages: ['@datopublico/compras'],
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
