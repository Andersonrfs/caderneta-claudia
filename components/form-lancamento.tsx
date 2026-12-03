"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import type { Categoria, Conta, Estado, Lancamento, Tipo } from "@/lib/tipos";

type Props = {
  acao: (estado: Estado, form: FormData) => Promise<Estado>;
  contas: Conta[];
  categorias: Categoria[];
  inicial?: Lancamento;
};

function BotaoSalvar() {
  const envio = useFormStatus();
  return (
    <button className="primario" disabled={envio.pending}>
      {envio.pending ? "Salvando..." : "Salvar"}
    </button>
  );
}

export function FormLancamento({ acao, contas, categorias, inicial }: Props) {
  const [estado, enviar] = useActionState(acao, { erro: "" });
  const [tipo, setTipo] = useState<Tipo>(inicial?.tipo ?? "saida");
  const doTipo = categorias.filter((c) => c.tipo === tipo);

  return (
    <form action={enviar} className="formulario">
      {inicial && <input type="hidden" name="id" defaultValue={inicial.lancamento_id} />}
      <label>
        Descrição
        <input name="descricao" defaultValue={inicial?.descricao ?? ""} required />
      </label>
      <label>
        Valor (R$)
        <input name="valor" type="number" step="0.01" min="0.01" defaultValue={inicial?.valor} required />
      </label>
      <label>
        Tipo
        <select name="tipo" value={tipo} onChange={(e) => setTipo(e.target.value as Tipo)}>
          <option value="saida">Saída</option>
          <option value="entrada">Entrada</option>
        </select>
      </label>
      <label>
        Data
        <input
          name="data_lancamento"
          type="date"
          defaultValue={inicial?.data_lancamento ?? new Date().toISOString().slice(0, 10)}
          required
        />
      </label>
      <label>
        Conta
        <select name="conta_id" defaultValue={inicial?.conta_id ?? contas[0]?.conta_id} required>
          {contas.map((c) => (
            <option key={c.conta_id} value={c.conta_id}>{c.nome}</option>
          ))}
        </select>
      </label>
      <label>
        Categoria
        {/* key: troca a lista inteira quando o tipo muda, sem guardar uma categoria do outro tipo */}
        <select key={tipo} name="categoria_id" defaultValue={inicial?.tipo === tipo ? inicial.categoria_id : doTipo[0]?.categoria_id} required>
          {doTipo.map((c) => (
            <option key={c.categoria_id} value={c.categoria_id}>{c.nome}</option>
          ))}
        </select>
      </label>
      {estado.erro && <p className="erro">{estado.erro}</p>}
      <BotaoSalvar />
    </form>
  );
}
