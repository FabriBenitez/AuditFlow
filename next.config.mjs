/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // Los documentos de estrategia ya no están en public/ (no se sirven a cualquiera);
    // la ruta de descarga los lee desde docs/, que hay que incluir en el deploy.
    outputFileTracingIncludes: {
      '/api/download': ['./docs/**/*'],
    },
  },
};

export default nextConfig;
