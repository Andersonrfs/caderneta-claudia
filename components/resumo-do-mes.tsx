"use client";

import { useEffect, useState } from "react";
import { CardResumo } from "@/components/card-resumo";
import { GraficoSaidas } from "@/components/grafico-saidas";
import { real } from "@/lib/formato";
import type { Resumo } from "@/lib/tipos";

type Situacao =
  | { tipo: "carregando" }
  | { tipo: "pronto"; resumo: Resumo }
  | { tipo: "sem-rede" }
  | { tipo: "erro" };

// O bloco dos números. Diferente do resto do app, busca no navegador, por /api/resumo:
// a tela do painel pode vir do cache (aula de mobile) e os números sempre vêm da rede.
export function ResumoDoMes({ mes }: { mes: string }) {
  const [situacao, setSituacao] = useState<Situacao>({ tipo: "carregando" });

  useEffect(() => {
    let ativo = true;
    setSituacao({ tipo: "carregando" });

    async function buscar() {
      try {
        const resposta = await fetch(`/api/resumo/${mes}`);
        if (resposta.status === 401) {
          window.location.href = "/login";
          return;
        }
        if (!resposta.ok) throw new Error(String(resposta.status));
        const resumo: Resumo = await resposta.json();
        if (ativo) setSituacao({ tipo: "pronto", resumo });
      } catch {
        if (ativo) setSituacao({ tipo: navigator.onLine ? "erro" : "sem-rede" });
      }
    }
    buscar();
    return () => {
      ativo = false;
    };
  }, [mes]);

  if (situacao.tipo === "carregando") return <p className="aviso">Buscando os números...</p>;
  if (situacao.tipo === "sem-rede") return <p className="aviso">Sem internet: os números aparecem quando a conexão voltar.</p>;
  if (situacao.tipo === "erro") return <p className="erro">Não consegui carregar o resumo. Tente de novo.</p>;

  const r = situacao.resumo;
  if (r.quantidade === 0) return <p className="vazio">Sem lançamento neste mês.</p>;

  return (
    <>
      <div className="cards">
        <CardResumo titulo="Entradas" valor={real(r.entradas)} cor="entrada" />
        <CardResumo titulo="Saídas" valor={real(r.saidas)} cor="saida" />
        <CardResumo titulo="Resultado do mês" valor={real(r.resultado)} cor={r.resultado < 0 ? "saida" : "entrada"} />
      </div>
      <div className="painel-grade">
        <section className="cartao">
          <h2>Saldo por conta</h2>
          {r.contas.map((c) => (
            <div key={c.conta} className="linha">
              <span>{c.conta}</span>
              <strong>{real(c.saldo)}</strong>
            </div>
          ))}
        </section>
        <section className="cartao">
          <h2>Onde mais gastou</h2>
          {r.categorias.map((c) => (
            <div key={c.categoria} className="linha">
              <span>{c.categoria}</span>
              <strong>{real(c.total)}</strong>
            </div>
          ))}
        </section>
        <section className="cartao">
          <h2>Saídas mês a mês</h2>
          <GraficoSaidas meses={r.evolucao} />
        </section>
      </div>
    </>
  );
}
