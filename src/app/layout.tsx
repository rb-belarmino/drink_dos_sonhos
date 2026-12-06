import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Drink dos Sonhos | Equipe de Drinks & Eventos — Fernanda e Zé Luis",
  description:
    "Drinks exclusivos, caipivodka, caipirinha, coquetel de frutas e equipe completa para aniversários, casamentos e eventos no Rio de Janeiro. Pacote Apenas Drinks por R$ 849,00.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen bg-[#0A0A0D] font-sans text-slate-50 antialiased selection:bg-[#FF2E93] selection:text-white">
        {children}
      </body>
    </html>
  );
}
