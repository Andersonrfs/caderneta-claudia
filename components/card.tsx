// Moldura reutilizável: quem usa decide o conteúdo
export default function Card({ children }: { children: React.ReactNode }) {
  return <li className="cartao">{children}</li>;
}
