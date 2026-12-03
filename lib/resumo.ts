// Contas do resumo do mês. Funções puras: recebem linhas do banco e devolvem números,
// sem falar com o Supabase. Somas em centavos para não acumular erro de ponto flutuante.
import type { Resumo, Tipo } from "./tipos";

export type LinhaResumo = {
  tipo: Tipo;
  valor: number | string;
  data_lancamento: string;
  conta_id: number;
  categorias: { nome: string } | null;
};

export type ContaResumo = { conta_id: number; nome: string; saldo_inicial: number | string };

export type Periodo = { mes: string; inicio: string; fim: string };

const centavos = (v: number | string) => Math.round(Number(v) * 100);
const reais = (c: number) => c / 100;

// "2025-06" -> { mes, inicio: "2025-06-01", fim: "2025-06-30" }; inválido -> null
export function lerMes(texto: string | undefined | null): Periodo | null {
  const achou = /^(\d{4})-(\d{2})$/.exec(texto ?? "");
  if (!achou) return null;
  const ano = Number(achou[1]);
  const m = Number(achou[2]);
  if (m < 1 || m > 12) return null;
  const ultimoDia = new Date(Date.UTC(ano, m, 0)).getUTCDate();
  return { mes: achou[0], inicio: `${achou[0]}-01`, fim: `${achou[0]}-${String(ultimoDia).padStart(2, "0")}` };
}

// mesesAte("2025-03", 3) -> ["2025-01", "2025-02", "2025-03"]
export function mesesAte(mes: string, quantos: number): string[] {
  const [ano, m] = mes.split("-").map(Number);
  const lista: string[] = [];
  for (let i = quantos - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(ano, m - 1 - i, 1));
    lista.push(`${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`);
  }
  return lista;
}

// Mês corrente no horário de Brasília ("2026-12"); recebe a data para poder testar
export function mesAtual(agora: Date = new Date()): string {
  const partes = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit" })
    .formatToParts(agora);
  const ano = partes.find((p) => p.type === "year")!.value;
  const mes = partes.find((p) => p.type === "month")!.value;
  return `${ano}-${mes}`;
}

// Mês vizinho, para os links de anterior e próximo
export const mesVizinho = (mes: string, passo: number) => {
  const [ano, m] = mes.split("-").map(Number);
  const d = new Date(Date.UTC(ano, m - 1 + passo, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
};

// linhas: lançamentos do usuário com data até o fim do mês (o saldo por conta usa tudo)
export function montarResumo(
  periodo: Periodo,
  linhas: LinhaResumo[],
  contas: ContaResumo[],
  mesesNaEvolucao = 6,
): Resumo {
  const doMes = linhas.filter((l) => l.data_lancamento.slice(0, 7) === periodo.mes);

  let entradas = 0;
  let saidas = 0;
  const porCategoria = new Map<string, number>();
  for (const l of doMes) {
    const c = centavos(l.valor);
    if (l.tipo === "entrada") entradas += c;
    else {
      saidas += c;
      const nome = l.categorias?.nome?.trim() || "Sem categoria";
      porCategoria.set(nome, (porCategoria.get(nome) ?? 0) + c);
    }
  }

  const categorias = [...porCategoria]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 5)
    .map(([categoria, total]) => ({ categoria, total: reais(total) }));

  const movimento = new Map<number, number>();
  for (const l of linhas) {
    if (l.data_lancamento > periodo.fim) continue;
    const c = centavos(l.valor) * (l.tipo === "entrada" ? 1 : -1);
    movimento.set(l.conta_id, (movimento.get(l.conta_id) ?? 0) + c);
  }
  const saldoContas = contas.map((c) => ({
    conta: c.nome,
    saldo: reais(centavos(c.saldo_inicial) + (movimento.get(c.conta_id) ?? 0)),
  }));

  const evolucao = mesesAte(periodo.mes, mesesNaEvolucao).map((mes) => ({
    mes,
    saidas: reais(
      linhas
        .filter((l) => l.tipo === "saida" && l.data_lancamento.slice(0, 7) === mes)
        .reduce((soma, l) => soma + centavos(l.valor), 0),
    ),
  }));

  return {
    mes: periodo.mes,
    entradas: reais(entradas),
    saidas: reais(saidas),
    resultado: reais(entradas - saidas),
    quantidade: doMes.length,
    categorias,
    contas: saldoContas,
    evolucao,
  };
}
