import { nomeDoMes, real } from "@/lib/formato";
import type { Resumo } from "@/lib/tipos";

// Barras feitas com div: a altura de cada uma é a fração do maior mês
export function GraficoSaidas({ meses }: { meses: Resumo["evolucao"] }) {
  const maior = Math.max(...meses.map((m) => m.saidas), 1);
  return (
    <div className="grafico" role="img" aria-label="Saídas mês a mês">
      {meses.map((m) => (
        <div key={m.mes} className="coluna" title={`${nomeDoMes(m.mes)}: ${real(m.saidas)}`}>
          <div className="barra" style={{ height: `${(m.saidas / maior) * 100}%` }} />
          <span>{nomeDoMes(m.mes).slice(0, 3)}</span>
        </div>
      ))}
    </div>
  );
}
