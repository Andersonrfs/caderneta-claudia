import Link from "next/link";
import { buscarLancamento } from "@/lib/lancamento";
import { dia, real } from "@/lib/formato";

export default async function LancamentoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const l = await buscarLancamento(id);

  return (
    <>
      <h1>{l.descricao || "(sem descrição)"}</h1>
      <div className="cartao" style={{ maxWidth: 480 }}>
        <p className="linha"><span>Valor</span><strong className={l.tipo === "entrada" ? "valor-entrada" : "valor-saida"}>{real(Number(l.valor))}</strong></p>
        <p className="linha"><span>Tipo</span><span>{l.tipo === "entrada" ? "Entrada" : "Saída"}</span></p>
        <p className="linha"><span>Data</span><span>{dia(l.data_lancamento)}</span></p>
        <p className="linha"><span>Categoria</span><span>{l.categorias?.nome ?? "Sem categoria"}</span></p>
      </div>
      <div className="acoes" style={{ marginTop: 16 }}>
        <Link className="botao primario" href={`/lancamentos/${l.lancamento_id}/editar`}>Editar</Link>
        <Link href="/lancamentos">Voltar</Link>
      </div>
    </>
  );
}
