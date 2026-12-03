import Link from "next/link";
import Card from "@/components/card";
import { dia, real } from "@/lib/formato";
import type { Lancamento } from "@/lib/tipos";

export function LancamentoCard({ dados }: { dados: Lancamento }) {
  return (
    <Card>
      <div className="lancamento">
        <Link href={`/lancamentos/${dados.lancamento_id}`}>
          <strong>{dados.descricao || "(sem descrição)"}</strong>
          {dados.tipo === "saida" && <span className="tarja">saída</span>}
          <small>
            {dia(dados.data_lancamento)} · {dados.categorias?.nome ?? "Sem categoria"}
          </small>
        </Link>
        <span className={dados.tipo === "entrada" ? "valor-entrada" : "valor-saida"}>
          {dados.tipo === "entrada" ? "+" : "-"} {real(Number(dados.valor))}
        </span>
      </div>
    </Card>
  );
}
