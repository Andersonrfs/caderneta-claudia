// A ordem importa: o worker usa a primeira regra que combinar com o pedido.
// Pedido que nao combina com nenhuma regra vai direto para a rede, sem cache
// (por exemplo, as chamadas ao Supabase feitas pelo navegador).
const runtimeCaching = [
  // 1. Rotas /api do app (o resumo do mes): so a rede, nunca copia antiga.
  //    Pelo caminho, sem olhar protocolo nem dominio.
  {
    urlPattern: ({ url }) => url.pathname.startsWith("/api/"),
    handler: "NetworkOnly",
  },

  // 3. Paginas abertas pelo navegador: rede primeiro; se a rede nao responder
  //    em 3 s, a ultima copia do cache "paginas" (o mesmo do registrar-sw.tsx).
  //    So guarda respostas 200: o redirecionamento para o /login fica de fora.
  {
    urlPattern: ({ request }) => request.mode === "navigate",
    handler: "NetworkFirst",
    options: {
      cacheName: "paginas",
      networkTimeoutSeconds: 3,
      cacheableResponse: { statuses: [200] },
      expiration: { maxEntries: 32, maxAgeSeconds: 7 * 24 * 60 * 60 },
    },
  },

  // 2. Imagens, fontes, CSS e JS do proprio app: cache primeiro. Os arquivos
  //    de /_next/static mudam de nome a cada build, entao nunca ficam velhos.
  //    So do mesmo dominio: arquivo de outro site nao entra no cache.
  {
    urlPattern: ({ request, url }) =>
      url.origin === self.origin && request.destination === "image",
    handler: "CacheFirst",
    options: {
      cacheName: "imagens",
      cacheableResponse: { statuses: [200] },
      expiration: { maxEntries: 64, maxAgeSeconds: 30 * 24 * 60 * 60 },
    },
  },
  {
    urlPattern: ({ request, url }) =>
      url.origin === self.origin && request.destination === "font",
    handler: "CacheFirst",
    options: {
      cacheName: "fontes",
      cacheableResponse: { statuses: [200] },
      expiration: { maxEntries: 16, maxAgeSeconds: 365 * 24 * 60 * 60 },
    },
  },
  {
    urlPattern: ({ request, url }) =>
      url.origin === self.origin &&
      (request.destination === "style" || request.destination === "script"),
    handler: "CacheFirst",
    options: {
      cacheName: "css-e-js",
      cacheableResponse: { statuses: [200] },
      expiration: { maxEntries: 64, maxAgeSeconds: 30 * 24 * 60 * 60 },
    },
  },
];

const withPWA = require("next-pwa")({
  dest: "public",
  // No App Router o next-pwa nao consegue registrar o worker sozinho:
  // quem registra e o components/registrar-sw.tsx.
  register: false,
  // Esse arquivo responde 404 no App Router e impediria o worker de instalar.
  buildExcludes: [/app-build-manifest\.json$/],
  // Em desenvolvimento o worker atrapalha (serve copia velha); so existe no build.
  disable: process.env.NODE_ENV === "development",
  runtimeCaching,
});

/** @type {import('next').NextConfig} */
const nextConfig = {};

module.exports = withPWA(nextConfig);
