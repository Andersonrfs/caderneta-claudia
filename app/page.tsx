import Link from "next/link";

export default function Home() {
  return (
    <main>
      <h1>Caderneta da Cláudia</h1>
      <p>O controle financeiro da família: cada lançamento no lugar e o resumo do mês num olhar.</p>
      <div className="acoes">
        <Link className="botao primario" href="/dashboard">Ver o painel</Link>
        <Link className="botao" href="/lancamentos">Lançamentos</Link>
        <Link className="botao" href="/login">Entrar</Link>
      </div>
    </main>
  );
}
