import Link from "next/link";
import { BotaoExcluir } from "@/components/botao-excluir";
import { FormLancamento } from "@/components/form-lancamento";
import { contasECategorias } from "@/lib/cadastros";
import { buscarLancamento } from "@/lib/lancamento";
import { atualizarLancamento, excluirLancamento } from "../../actions";

export default async function EditarLancamento({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [lancamento, { contas, categorias }] = await Promise.all([buscarLancamento(id), contasECategorias()]);

  return (
    <>
      <h1>Editar lançamento</h1>
      <FormLancamento acao={atualizarLancamento} contas={contas} categorias={categorias} inicial={lancamento} />
      <form action={excluirLancamento} style={{ marginTop: 24 }}>
        <input type="hidden" name="id" defaultValue={lancamento.lancamento_id} />
        <BotaoExcluir />
      </form>
      <p><Link href={`/lancamentos/${lancamento.lancamento_id}`}>Cancelar</Link></p>
    </>
  );
}
