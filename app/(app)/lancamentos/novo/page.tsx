import Link from "next/link";
import { FormLancamento } from "@/components/form-lancamento";
import { contasECategorias } from "@/lib/cadastros";
import { criarLancamento } from "../actions";

export default async function NovoLancamento() {
  const { contas, categorias } = await contasECategorias();

  return (
    <>
      <h1>Novo lançamento</h1>
      {contas.length === 0 ? (
        <p className="vazio">Você ainda não tem conta cadastrada para lançar.</p>
      ) : (
        <FormLancamento acao={criarLancamento} contas={contas} categorias={categorias} />
      )}
      <p><Link href="/lancamentos">Voltar</Link></p>
    </>
  );
}
