"use client";

import { useEffect } from "react";

// Registra o service worker gerado pelo next-pwa (public/sw.js) e guarda a
// pagina atual no cache "paginas", para ela abrir mesmo sem internet.
// Nao desenha nada na tela.
export default function RegistrarSW() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;

    let cancelado = false;

    async function registrar() {
      try {
        await navigator.serviceWorker.register("/sw.js", { scope: "/" });
        await navigator.serviceWorker.ready;
        if (cancelado) return;

        // Na primeira visita o worker ainda nao controlava a pagina, entao ela
        // nao foi guardada. Busca de novo e guarda, se veio certa e sem
        // redirecionamento (uma sessao vencida redireciona para o /login).
        const url = window.location.href;
        const resposta = await fetch(url, { credentials: "same-origin" });

        if (resposta.ok && !resposta.redirected) {
          const cache = await caches.open("paginas");
          await cache.put(url, resposta);
        }
      } catch (erro) {
        console.error("Nao foi possivel preparar o app para uso offline.", erro);
      }
    }

    registrar();

    return () => {
      cancelado = true;
    };
  }, []);

  return null;
}
