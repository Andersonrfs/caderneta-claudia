import Link from "next/link";

export default function NaoEncontrado() {
  return (
    <main>
      <h1>Página não encontrada</h1>
      <p>Esse endereço não existe na Caderneta.</p>
      <Link href="/lancamentos">Voltar para os lançamentos</Link>
    </main>
  );
}
