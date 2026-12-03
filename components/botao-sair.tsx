"use client";

import { supabaseBrowser } from "@/lib/supabase-browser";

export function BotaoSair() {
  async function sair() {
    await supabaseBrowser().auth.signOut();
    window.location.href = "/";
  }
  return <button onClick={sair}>Sair</button>;
}
