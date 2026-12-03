"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase-server";
import type { Estado, Tipo } from "@/lib/tipos";

type Dados = {
  descricao: string;
  valor: number;
  tipo: Tipo;
  data_lancamento: string;
  conta_id: number;
  categoria_id: number;
};

// Confere o formulário antes de tocar no banco: devolve os dados ou a mensagem de erro
function lerFormulario(form: FormData): Dados | string {
  const descricao = String(form.get("descricao") ?? "").trim();
  const valor = Number(String(form.get("valor") ?? "").replace(",", "."));
  const tipo = form.get("tipo");
  const data = String(form.get("data_lancamento") ?? "");
  const conta_id = Number(form.get("conta_id"));
  const categoria_id = Number(form.get("categoria_id"));

  if (!descricao) return "Preencha a descrição.";
  if (!Number.isFinite(valor) || valor <= 0) return "Informe um valor maior que zero.";
  if (tipo !== "entrada" && tipo !== "saida") return "Escolha entrada ou saída.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) return "Informe a data.";
  if (!Number.isInteger(conta_id) || conta_id <= 0) return "Escolha a conta.";
  if (!Number.isInteger(categoria_id) || categoria_id <= 0) return "Escolha a categoria.";

  return { descricao, valor: Math.round(valor * 100) / 100, tipo, data_lancamento: data, conta_id, categoria_id };
}

// A categoria precisa ser do mesmo tipo do lançamento (Mercado é saída, Salário é entrada)
async function categoriaConfere(db: Awaited<ReturnType<typeof supabaseServer>>, dados: Dados) {
  const { data } = await db
    .from("categorias")
    .select("tipo")
    .eq("categoria_id", dados.categoria_id)
    .maybeSingle();
  return data?.tipo === dados.tipo;
}

export async function criarLancamento(_estado: Estado, form: FormData): Promise<Estado> {
  const dados = lerFormulario(form);
  if (typeof dados === "string") return { erro: dados };

  const db = await supabaseServer();
  const { data: { user } } = await db.auth.getUser();
  if (!user) redirect("/login");
  if (!(await categoriaConfere(db, dados))) return { erro: "A categoria não combina com o tipo." };

  const { error } = await db.from("lancamentos").insert({ ...dados, user_id: user.id });
  if (error) {
    console.error("criarLancamento:", error.message);
    return { erro: "Não consegui salvar. Tente de novo." };
  }

  revalidatePath("/lancamentos");
  revalidatePath("/dashboard");
  redirect("/lancamentos");
}

export async function atualizarLancamento(_estado: Estado, form: FormData): Promise<Estado> {
  const id = Number(form.get("id"));
  if (!Number.isInteger(id) || id <= 0) return { erro: "Lançamento inválido." };
  const dados = lerFormulario(form);
  if (typeof dados === "string") return { erro: dados };

  const db = await supabaseServer();
  const { data: { user } } = await db.auth.getUser();
  if (!user) redirect("/login");
  if (!(await categoriaConfere(db, dados))) return { erro: "A categoria não combina com o tipo." };

  // .eq("user_id") além do RLS: só a linha do dono, e o select confere que alguma mudou
  const { data, error } = await db
    .from("lancamentos")
    .update(dados)
    .eq("lancamento_id", id)
    .eq("user_id", user.id)
    .select("lancamento_id");
  if (error || !data?.length) {
    if (error) console.error("atualizarLancamento:", error.message);
    return { erro: "Não consegui salvar. Tente de novo." };
  }

  revalidatePath("/lancamentos");
  revalidatePath("/dashboard");
  redirect(`/lancamentos/${id}`);
}

export async function excluirLancamento(form: FormData) {
  const id = Number(form.get("id"));
  const db = await supabaseServer();
  const { data: { user } } = await db.auth.getUser();
  if (!user) redirect("/login");

  if (Number.isInteger(id) && id > 0) {
    const { error } = await db.from("lancamentos").delete().eq("lancamento_id", id).eq("user_id", user.id);
    if (error) console.error("excluirLancamento:", error.message);
  }

  revalidatePath("/lancamentos");
  revalidatePath("/dashboard");
  redirect("/lancamentos");
}
