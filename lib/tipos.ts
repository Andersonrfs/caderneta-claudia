// Os tipos do app moram só aqui: mudou um campo, o TypeScript aponta cada arquivo afetado.

export type Tipo = "entrada" | "saida";

export type Lancamento = {
  lancamento_id: number;
  conta_id: number;
  categoria_id: number;
  tipo: Tipo;
  valor: number;
  data_lancamento: string; // AAAA-MM-DD
  descricao: string | null;
  categorias: { nome: string } | null;
};

export type Conta = {
  conta_id: number;
  nome: string;
  tipo: string;
  saldo_inicial: number;
};

export type Categoria = {
  categoria_id: number;
  nome: string;
  tipo: Tipo;
  cor_hex: string;
};

// Estado devolvido pelas Server Actions para o formulário
export type Estado = { erro: string };

// Resposta de GET /api/resumo/[mes]
export type Resumo = {
  mes: string;
  entradas: number;
  saidas: number;
  resultado: number;
  quantidade: number;
  categorias: { categoria: string; total: number }[];
  contas: { conta: string; saldo: number }[];
  evolucao: { mes: string; saidas: number }[];
};
