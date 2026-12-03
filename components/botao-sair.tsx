"use client";

import { supabaseBrowser } from "@/lib/supabase-browser";

export function BotaoSair() {
  async function sair() {
    await supabaseBrowser().auth.signOut();
    // Com o PWA (aula de mobile), o service worker guarda respostas em cache.
    // Apaga tudo ao sair, para quem entrar depois no mesmo aparelho não ver os números de outra pessoa.
    if ("caches" in window) {
      const nomes = await caches.keys();
      await Promise.all(nomes.map((nome) => caches.delete(nome)));
    }
    window.location.href = "/";
  }
  return <button onClick={sair}>Sair</button>;
}
