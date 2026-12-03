"use client";

import { useState } from "react";
import { LancamentoCard } from "@/components/lancamento-card";
import { real } from "@/lib/formato";
import type { Lancamento } from "@/lib/tipos";

type Mostrar = "todos" | "entrada" | "saida";

// Só este pedaço roda no navegador: a página busca os dados no servidor e entrega aqui
export function Filtro({ lancamentos }: { lancamentos: Lancamento[] }) {
  const [busca, setBusca] = useState("");
  const [tipo, setTipo] = useState<Mostrar>("todos");

  const termo = busca.trim().toLowerCase();
  const vistos = lancamentos.filter(
    (l) =>
      (tipo === "todos" || l.tipo === tipo) &&
      (l.descricao ?? "").toLowerCase().includes(termo),
  );
  const totalSaidas = vistos
    .filter((l) => l.tipo === "saida")
    .reduce((soma, l) => soma + Math.round(Number(l.valor) * 100), 0) / 100;

  return (
    <>
      <div className="barra-filtro">
        <input
          placeholder="Buscar pela descrição"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />
        {(["todos", "entrada", "saida"] as const).map((t) => (
          <button key={t} className={tipo === t ? "ativo" : ""} onClick={() => setTipo(t)}>
            {t === "todos" ? "tudo" : t === "entrada" ? "só entradas" : "só saídas"}
          </button>
        ))}
      </div>
      <p className="aviso">
        {vistos.length} lançamento(s) · saídas filtradas: {real(totalSaidas)}
      </p>
      {vistos.length === 0 ? (
        <p className="vazio">Nada encontrado com esse filtro.</p>
      ) : (
        <ul className="lista">
          {vistos.map((l) => (
            <LancamentoCard key={l.lancamento_id} dados={l} />
          ))}
        </ul>
      )}
    </>
  );
}
