import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
        ];
    },
};

export default nextConfig;
