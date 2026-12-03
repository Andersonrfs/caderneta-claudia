import Link from "next/link";
import { ResumoDoMes } from "@/components/resumo-do-mes";
import { nomeDoMes } from "@/lib/formato";
import { lerMes, mesVizinho } from "@/lib/resumo";

const MES_PADRAO = "2025-06";

// O painel da Cláudia. O período vem pela URL (/dashboard?mes=2025-05) e é lido no servidor;
// os números vêm de /api/resumo, buscados pelo ResumoDoMes no navegador.
export default async function Dashboard({ searchParams }: { searchParams: Promise<{ mes?: string }> }) {
  const { mes: pedido } = await searchParams;
  const periodo = lerMes(pedido ?? MES_PADRAO);

  if (!periodo) {
    return (
      <>
        <h1>Painel</h1>
        <p className="erro">Mês inválido. Use o formato AAAA-MM, como 2025-06.</p>
        <Link href="/dashboard">Ver o mês padrão</Link>
      </>
    );
  }

  const { mes } = periodo;
  return (
    <>
      <h1>Painel de {nomeDoMes(mes)}</h1>
      <nav className="navegar-mes">
        <Link href={`/dashboard?mes=${mesVizinho(mes, -1)}`}>← {nomeDoMes(mesVizinho(mes, -1))}</Link>
        <Link href={`/dashboard?mes=${mesVizinho(mes, 1)}`}>{nomeDoMes(mesVizinho(mes, 1))} →</Link>
      </nav>
      <ResumoDoMes mes={mes} />
    </>
  );
}
