// GET /api/resumo/AAAA-MM: os números do painel, do usuário logado.
//
// Fora do roteiro do deck de Next ("sem rotas de API"), de propósito: na aula de mobile,
// a tela do painel vem do cache e os números chegam por este pedido à parte. Sem internet,
// a tela abre e só o bloco dos números fica vazio (regra NetworkFirst para /api/).
import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase-server";
import { lerMes, montarResumo, type ContaResumo, type LinhaResumo } from "@/lib/resumo";

const POR_PAGINA = 1000; // limite de linhas por consulta do Supabase

export async function GET(_req: Request, { params }: { params: Promise<{ mes: string }> }) {
  const periodo = lerMes((await params).mes);
  if (!periodo) return NextResponse.json({ erro: "mes_invalido" }, { status: 400 });

  const db = await supabaseServer();
  const { data: { user } } = await db.auth.getUser();
  if (!user) return NextResponse.json({ erro: "nao_autorizado" }, { status: 401 });

  const { data: contas, error: erroContas } = await db
    .from("contas")
    .select("conta_id, nome, saldo_inicial")
    .order("conta_id");
  if (erroContas) return falhou("contas", erroContas.message);

  // Até o fim do mês: o saldo por conta precisa de tudo o que veio antes
  const linhas: LinhaResumo[] = [];
  for (let de = 0; ; de += POR_PAGINA) {
    const { data, error } = await db
      .from("lancamentos")
      .select("tipo, valor, data_lancamento, conta_id, categorias(nome)")
      .lte("data_lancamento", periodo.fim)
      .order("lancamento_id")
      .range(de, de + POR_PAGINA - 1)
      .returns<LinhaResumo[]>();
    if (error) return falhou("lancamentos", error.message);
    linhas.push(...data);
    if (data.length < POR_PAGINA) break;
  }

  const resumo = montarResumo(periodo, linhas, (contas ?? []) as ContaResumo[]);
  // Mês atual muda a cada lançamento: sem cache no navegador nem na Vercel
  return NextResponse.json(resumo, { headers: { "Cache-Control": "no-store" } });
}

function falhou(tabela: string, mensagem: string) {
  console.error(`resumo: falha ao ler ${tabela}: ${mensagem}`);
  return NextResponse.json({ erro: "falha_no_resumo" }, { status: 500 });
}

