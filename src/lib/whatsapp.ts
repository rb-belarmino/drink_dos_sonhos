import type { PackageType } from "@prisma/client";

export const PRIMARY_WHATSAPP = "5521994701146";
export const SECONDARY_WHATSAPP = "5521982355349";

export interface WhatsAppLeadSummary {
  name: string;
  eventType: string;
  eventDate: string;
  location: string;
  guestCount: number;
  packageType: PackageType | "APENAS_DRINKS" | "DRINKS_E_EQUIPE";
  notes?: string;
}

function formatDateBr(isoDate: string): string {
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function formatPackageLabel(
  packageType: WhatsAppLeadSummary["packageType"]
): string {
  return packageType === "APENAS_DRINKS"
    ? "Apenas Drinks (R$ 849,00)"
    : "Drinks + Equipe (Garçom / Copeiro / Fritadeira — a combinar)";
}

export function buildWhatsAppMessage(lead: WhatsAppLeadSummary): string {
  const lines = [
    "Olá Fernanda e Zé Luis! Tudo bem?",
    "Vi o trabalho da *Drink dos Sonhos* pelo site e gostaria de solicitar um orçamento:",
    "",
    `• *Nome:* ${lead.name}`,
    `• *Evento:* ${lead.eventType}`,
    `• *Data:* ${formatDateBr(lead.eventDate)}`,
    `• *Local:* ${lead.location}`,
    `• *Convidados:* cerca de ${lead.guestCount} pessoas`,
    `• *Pacote de interesse:* ${formatPackageLabel(lead.packageType)}`,
  ];

  if (lead.notes) {
    lines.push(`• *Observações:* ${lead.notes}`);
  }

  lines.push("", "Aguardo o retorno de vocês!");
  return lines.join("\n");
}

export function buildWhatsAppUrls(lead: WhatsAppLeadSummary): {
  primaryWhatsappUrl: string;
  secondaryWhatsappUrl: string;
} {
  const encodedText = encodeURIComponent(buildWhatsAppMessage(lead));
  return {
    primaryWhatsappUrl: `https://wa.me/${PRIMARY_WHATSAPP}?text=${encodedText}`,
    secondaryWhatsappUrl: `https://wa.me/${SECONDARY_WHATSAPP}?text=${encodedText}`,
  };
}
