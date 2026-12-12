import type { Metadata } from "next";
import "./globals.css";

function getMetadataBaseUrl(): URL {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (siteUrl) return new URL(siteUrl);

  const vercelProdUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProdUrl) return new URL(`https://${vercelProdUrl}`);

  const vercelUrl = process.env.VERCEL_URL?.trim();
  if (vercelUrl) return new URL(`https://${vercelUrl}`);

  return new URL("http://localhost:3000");
}

export const metadata: Metadata = {
  metadataBase: getMetadataBaseUrl(),
  title: "Drink dos Sonhos | Equipe de Drinks & Eventos — Fernanda e Zé Luis",
  description:
    "Drinks exclusivos, caipivodka, caipirinha, coquetel de frutas e equipe completa para aniversários, casamentos e eventos no Rio de Janeiro. Pacote Apenas Drinks por R$ 849,00.",
  icons: {
    icon: "/images/logo-drink-dos-sonhos.svg",
  },
  openGraph: {
    title: "Drink dos Sonhos | Drinks & Equipe para Eventos",
    description:
      "Caipivodka, Caipirinha, Coquetel de Frutas, Drinks Personalizados e equipe completa com Fernanda e Zé Luis. Pacote Apenas Drinks por R$ 849,00.",
    type: "website",
    locale: "pt_BR",
    siteName: "Drink dos Sonhos",
    images: [
      {
        url: "/images/hero-drinks.jpg",
        width: 764,
        height: 965,
        alt: "Drink dos Sonhos — Fernanda e Zé Luis",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Drink dos Sonhos | Drinks & Equipe para Eventos",
    description:
      "Drinks preparados ao vivo para aniversários, casamentos e festas. Pacote Apenas Drinks por R$ 849,00.",
  },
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
