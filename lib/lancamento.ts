import { notFound } from "next/navigation";
import { supabaseServer } from "@/lib/supabase-server";
import type { Lancamento } from "@/lib/tipos";

// Um lançamento pelo id da URL; de outro usuário ou inexistente, o RLS devolve nada e vira 404
export async function buscarLancamento(idDaUrl: string): Promise<Lancamento> {
  const id = Number(idDaUrl);
  if (!Number.isInteger(id) || id <= 0) notFound();

  const db = await supabaseServer();
  const { data } = await db
    .from("lancamentos")
    .select("lancamento_id, conta_id, categoria_id, tipo, valor, data_lancamento, descricao, categorias(nome)")
    .eq("lancamento_id", id)
    .maybeSingle<Lancamento>();
  if (!data) notFound();
  return data;
}
