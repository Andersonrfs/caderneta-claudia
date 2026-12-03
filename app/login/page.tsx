"use client";

import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase-browser";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function enviar(modo: "entrar" | "cadastrar") {
    setErro("");
    setEnviando(true);
    const db = supabaseBrowser();
    const { error } =
      modo === "entrar"
        ? await db.auth.signInWithPassword({ email, password: senha })
        : await db.auth.signUp({ email, password: senha });
    setEnviando(false);
    if (error) {
      setErro(error.message);
      return;
    }
    // recarrega para o servidor ler o cookie da sessão nova
    window.location.href = "/dashboard";
  }

  return (
    <main>
      <h1>Entrar na Caderneta</h1>
      <form
        className="formulario"
        onSubmit={(e) => {
          e.preventDefault();
          enviar("entrar");
        }}
      >
        <label>
          E-mail
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
        </label>
        <label>
          Senha
          <input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} required minLength={6} autoComplete="current-password" />
        </label>
        {erro && <p className="erro">{erro}</p>}
        <div className="acoes">
          <button className="primario" disabled={enviando}>Entrar</button>
          <button type="button" disabled={enviando || !email || senha.length < 6} onClick={() => enviar("cadastrar")}>
            Criar conta
          </button>
        </div>
      </form>
    </main>
  );
}
