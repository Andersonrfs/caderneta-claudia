import { supabaseServer } from "@/lib/supabase-server";
import type { Categoria, Conta } from "@/lib/tipos";

// Contas e categorias do usuário logado (o RLS filtra), para os selects do formulário
export async function contasECategorias() {
  const db = await supabaseServer();
  const [contas, categorias] = await Promise.all([
    db.from("contas").select("conta_id, nome, tipo, saldo_inicial").order("nome").returns<Conta[]>(),
    db.from("categorias").select("categoria_id, nome, tipo, cor_hex").order("nome").returns<Categoria[]>(),
  ]);
  return { contas: contas.data ?? [], categorias: categorias.data ?? [] };
}
