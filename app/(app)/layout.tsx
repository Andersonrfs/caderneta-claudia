import Link from "next/link";
import { BotaoSair } from "@/components/botao-sair";
import { supabaseServer } from "@/lib/supabase-server";

// Casca da área logada: menu em cima, a página da rota embaixo
export default async function AreaLogada({ children }: { children: React.ReactNode }) {
  const db = await supabaseServer();
  const { data: { user } } = await db.auth.getUser();

  return (
    <>
      <nav className="menu">
        <Link className="marca" href="/">Caderneta</Link>
        <Link href="/lancamentos">Lançamentos</Link>
        <Link href="/dashboard">Dashboard</Link>
        {user && <span className="email">{user.email}</span>}
        <BotaoSair />
      </nav>
      <main>{children}</main>
    </>
  );
}
