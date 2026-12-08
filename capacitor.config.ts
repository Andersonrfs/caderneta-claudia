import type { CapacitorConfig } from "@capacitor/cli";

// O APK nao leva as telas: ele abre o app publicado na Vercel dentro de uma
// WebView, sem barra de navegador. Mudou o app na Vercel, o APK ja mostra
// a versao nova, sem gerar outro arquivo.
const config: CapacitorConfig = {
  appId: "com.claudia.financas",
  appName: "Financas Claudia",
  // Exigido pelo Capacitor; com server.url, nada daqui e usado para as telas.
  webDir: "public",
  server: {
    url: "https://caderneta-claudia-seven.vercel.app/dashboard",
    // So HTTPS: nada de http sem criptografia dentro do app.
    cleartext: false,
  },
};

export default config;
