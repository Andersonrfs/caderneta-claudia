type CardProps = { titulo: string; valor: string; cor?: "entrada" | "saida" };

export function CardResumo({ titulo, valor, cor }: CardProps) {
  return (
    <div className="cartao card-resumo">
      <p>{titulo}</p>
      <strong className={cor ? `valor-${cor}` : undefined}>{valor}</strong>
    </div>
  );
}
