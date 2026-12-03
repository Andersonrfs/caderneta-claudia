const defaultCache = require("next-pwa/cache");

const withPWA = require("next-pwa")({
  dest: "public",
  // No App Router o next-pwa nao consegue registrar o worker sozinho:
  // quem registra e o components/registrar-sw.tsx.
  register: false,
  // Esse arquivo responde 404 no App Router e impediria o worker de instalar.
  buildExcludes: [/app-build-manifest\.json$/],
  // Em desenvolvimento o worker atrapalha (serve copia velha); so existe no build.
  disable: process.env.NODE_ENV === "development",
  runtimeCaching: [
    // Numeros do painel (/api/resumo/AAAA-MM): sempre da rede, nunca do cache.
    // Sem internet o bloco dos numeros fica vazio, em vez de mostrar valores
    // velhos como se fossem atuais.
    {
      urlPattern: ({ url }) =>
        url.origin === self.origin && url.pathname.startsWith("/api/"),
      handler: "NetworkOnly",
    },
    // Paginas abertas pela navegacao: rede primeiro e, sem internet, a ultima
    // copia do cache "paginas" (o mesmo que o registrar-sw.tsx preenche).
    // So guarda respostas 200: o redirecionamento para o /login fica de fora.
    {
      urlPattern: ({ request, url }) =>
        request.mode === "navigate" && url.origin === self.origin,
      handler: "NetworkFirst",
      options: {
        cacheName: "paginas",
        networkTimeoutSeconds: 10,
        cacheableResponse: { statuses: [200] },
        expiration: { maxEntries: 32, maxAgeSeconds: 7 * 24 * 60 * 60 },
      },
    },
    ...defaultCache,
  ],
});

/** @type {import('next').NextConfig} */
const nextConfig = {};

module.exports = withPWA(nextConfig);
