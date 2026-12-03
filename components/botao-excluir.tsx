"use client";

import { useFormStatus } from "react-dom";

// Pede confirmação antes de enviar o formulário de exclusão
export function BotaoExcluir() {
  const envio = useFormStatus();
  return (
    <button
      className="perigo"
      disabled={envio.pending}
      onClick={(e) => {
        if (!confirm("Excluir este lançamento? Não dá para desfazer.")) e.preventDefault();
      }}
    >
      {envio.pending ? "Excluindo..." : "Excluir"}
    </button>
  );
}
