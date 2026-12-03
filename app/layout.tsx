import type { Metadata, Viewport } from "next";
import RegistrarSW from "@/components/registrar-sw";
import "./globals.css";

export const metadata: Metadata = {
  title: "Caderneta da Cláudia",
  description: "Controle financeiro da família da Cláudia",
  manifest: "/manifest.json",
  // O iPhone nao le o manifest para isso: precisa destas tags para abrir
  // sem a barra do Safari e com o icone certo na tela inicial.
  appleWebApp: {
    capable: true,
    title: "Financas",
    statusBarStyle: "black-translucent",
  },
  icons: {
    icon: "/icons/icon-192.png",
    apple: "/icons/icon-192.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#6D4C41",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        {children}
        <RegistrarSW />
      </body>
    </html>
  );
}
