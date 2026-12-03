export const real = (n: number) =>
  n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

// "2025-06-05" -> "05/06/2025"; timeZone UTC para não voltar um dia no Brasil
export const dia = (iso: string) =>
  new Date(iso).toLocaleDateString("pt-BR", { timeZone: "UTC" });

const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

// "2025-06" -> "jun/2025"
export const nomeDoMes = (mes: string) => {
  const [ano, m] = mes.split("-");
  return `${MESES[Number(m) - 1]}/${ano}`;
};
