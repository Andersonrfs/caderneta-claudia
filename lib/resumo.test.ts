import { test } from "node:test";
import assert from "node:assert/strict";
import { lerMes, mesAtual, mesesAte, mesVizinho, montarResumo, type LinhaResumo } from "./resumo.ts";

const l = (tipo: "entrada" | "saida", valor: string, data: string, conta = 1, cat: string | null = "Mercado"): LinhaResumo => ({
  tipo, valor, data_lancamento: data, conta_id: conta, categorias: cat ? { nome: cat } : null,
});

test("lerMes calcula o último dia de cada mês", () => {
  assert.deepEqual(lerMes("2025-06"), { mes: "2025-06", inicio: "2025-06-01", fim: "2025-06-30" });
  assert.equal(lerMes("2025-05")?.fim, "2025-05-31");
  assert.equal(lerMes("2024-02")?.fim, "2024-02-29");
  assert.equal(lerMes("2025-02")?.fim, "2025-02-28");
});

test("lerMes recusa formato e mês inválidos", () => {
  for (const t of ["2025-13", "2025-00", "2025-6", "junho", "", undefined, null, "2025-06-01"]) {
    assert.equal(lerMes(t as string), null, String(t));
  }
});

test("mesesAte e mesVizinho atravessam a virada do ano", () => {
  assert.deepEqual(mesesAte("2025-02", 3), ["2024-12", "2025-01", "2025-02"]);
  assert.equal(mesVizinho("2025-01", -1), "2024-12");
  assert.equal(mesVizinho("2025-12", 1), "2026-01");
});

test("mesAtual usa o horário de Brasília", () => {
  assert.equal(mesAtual(new Date("2026-12-03T12:00:00Z")), "2026-12");
  // 1º de janeiro às 01h UTC ainda é 31 de dezembro em Brasília
  assert.equal(mesAtual(new Date("2027-01-01T01:00:00Z")), "2026-12");
  assert.equal(mesAtual(new Date("2027-01-01T03:00:00Z")), "2027-01");
});

test("montarResumo soma em centavos só o mês pedido", () => {
  const r = montarResumo(lerMes("2025-06")!, [
    l("entrada", "1000.00", "2025-06-05", 1, "Salario"),
    l("saida", "0.10", "2025-06-06"),
    l("saida", "0.20", "2025-06-07"),
    l("saida", "50.00", "2025-05-31"),
  ], []);
  assert.equal(r.entradas, 1000);
  assert.equal(r.saidas, 0.3);
  assert.equal(r.resultado, 999.7);
  assert.equal(r.quantidade, 3);
});

test("top categorias: só saídas, no máximo cinco, maior primeiro", () => {
  const linhas = ["A", "B", "C", "D", "E", "F"].map((c, i) => l("saida", String(10 * (i + 1)), "2025-06-10", 1, c));
  linhas.push(l("entrada", "999", "2025-06-10", 1, "Salario"), l("saida", "1", "2025-06-11", 1, null));
  const r = montarResumo(lerMes("2025-06")!, linhas, []);
  assert.deepEqual(r.categorias.map((c) => c.categoria), ["F", "E", "D", "C", "B"]);
  assert.equal(r.categorias[0].total, 60);
});

test("saldo por conta usa o saldo inicial e tudo até o fim do mês", () => {
  const r = montarResumo(lerMes("2025-06")!, [
    l("entrada", "100", "2025-01-10", 1),
    l("saida", "30.5", "2025-06-30", 1),
    l("saida", "999", "2025-07-01", 1),
    l("saida", "10", "2025-03-01", 2),
  ], [
    { conta_id: 1, nome: "Corrente", saldo_inicial: "1000.00" },
    { conta_id: 2, nome: "Carteira", saldo_inicial: 50 },
  ]);
  assert.deepEqual(r.contas, [
    { conta: "Corrente", saldo: 1069.5 },
    { conta: "Carteira", saldo: 40 },
  ]);
});

test("evolução traz as saídas dos seis meses até o pedido, com zero nos vazios", () => {
  const r = montarResumo(lerMes("2025-06")!, [
    l("saida", "10", "2025-01-15"),
    l("saida", "20", "2025-06-15"),
    l("entrada", "500", "2025-06-15"),
  ], []);
  assert.deepEqual(r.evolucao, [
    { mes: "2025-01", saidas: 10 },
    { mes: "2025-02", saidas: 0 },
    { mes: "2025-03", saidas: 0 },
    { mes: "2025-04", saidas: 0 },
    { mes: "2025-05", saidas: 0 },
    { mes: "2025-06", saidas: 20 },
  ]);
});

test("mês sem lançamento volta zerado", () => {
  const r = montarResumo(lerMes("2030-01")!, [], [{ conta_id: 1, nome: "Corrente", saldo_inicial: 10 }]);
  assert.equal(r.quantidade, 0);
  assert.equal(r.resultado, 0);
  assert.deepEqual(r.categorias, []);
  assert.deepEqual(r.contas, [{ conta: "Corrente", saldo: 10 }]);
});
