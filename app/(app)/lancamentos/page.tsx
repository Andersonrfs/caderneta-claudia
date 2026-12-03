import Link from "next/link";
import { Filtro } from "@/components/filtro";
import { supabaseServer } from "@/lib/supabase-server";
import type { Lancamento } from "@/lib/tipos";

// Server Component: busca no servidor, já filtrado pelo RLS para quem está logado
export default async function LancamentosPage() {
  const db = await supabaseServer();
  const { data, error } = await db
    .from("lancamentos")
    .select("lancamento_id, conta_id, categoria_id, tipo, valor, data_lancamento, descricao, categorias(nome)")
    .order("data_lancamento", { ascending: false })
    .order("lancamento_id", { ascending: false })
    .returns<Lancamento[]>();

  return (
    <>
      <div className="acoes" style={{ justifyContent: "space-between", marginBottom: 16 }}>
        <h1 style={{ margin: 0 }}>Lançamentos</h1>
        <Link className="botao primario" href="/lancamentos/novo">Novo lançamento</Link>
      </div>
      {error ? (
        <p className="erro">Não consegui carregar a lista.</p>
      ) : data.length === 0 ? (
        <p className="vazio">Nenhum lançamento ainda.</p>
      ) : (
        <Filtro lancamentos={data} />
      )}
    </>
  );
}
