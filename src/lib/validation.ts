import { z } from "zod";
import { getTodayBrazilIso } from "./dates";

export function normalizePhoneDigits(phone: string): string {
  return phone.replace(/\D/g, "");
}

export function normalizeBrazilianWhatsapp(phone: string): string {
  const digits = normalizePhoneDigits(phone);
  if (digits.startsWith("55") && (digits.length === 12 || digits.length === 13)) {
    return digits.slice(2);
  }
  return digits;
}

export const PACKAGE_TYPES = ["APENAS_DRINKS", "DRINKS_E_EQUIPE"] as const;
export const LEAD_STATUSES = [
  "NOVO",
  "EM_NEGOCIACAO",
  "FECHADO",
  "CANCELADO",
] as const;
export const COMMISSION_STATUSES = ["PENDENTE", "PAGO"] as const;

export const createLeadSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Informe seu nome completo.")
    .max(120, "Nome muito longo."),
  whatsapp: z
    .string()
    .transform((val) => normalizeBrazilianWhatsapp(val))
    .refine(
      (digits) => digits.length === 10 || digits.length === 11,
      "Informe um WhatsApp válido com DDD (ex: 21 99999-9999)."
    ),
  eventType: z
    .string()
    .trim()
    .min(2, "Selecione o tipo de evento.")
    .max(60, "Tipo de evento inválido."),
  eventDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida.")
    .refine(
      (val) => val >= getTodayBrazilIso(),
      "A data do evento não pode ser anterior a hoje."
    ),
  location: z
    .string()
    .trim()
    .min(2, "Informe o bairro ou cidade do evento.")
    .max(120, "Local muito longo."),
  guestCount: z.coerce
    .number()
    .int("Informe um número inteiro de convidados.")
    .min(1, "Informe pelo menos 1 convidado.")
    .max(5000, "Quantidade de convidados inválida."),
  packageType: z.enum(PACKAGE_TYPES, {
    errorMap: () => ({ message: "Selecione um pacote válido." }),
  }),
  notes: z
    .string()
    .trim()
    .max(500, "Observações podem ter no máximo 500 caracteres.")
    .optional()
    .transform((val) => (val && val.length > 0 ? val : undefined)),
  companyWebsite: z
    .string()
    .optional()
    .refine((val) => !val || val.trim() === "", {
      message: "Submissão inválida.",
    }),
});

export const updateLeadSchema = z
  .object({
    status: z.enum(LEAD_STATUSES).optional(),
    closedValueCents: z.number().int().min(0).nullable().optional(),
    commissionStatus: z.enum(COMMISSION_STATUSES).optional(),
    internalNotes: z.string().trim().max(1000).nullable().optional(),
  })
  .refine(
    (data) => {
      if (data.status === "FECHADO") {
        return typeof data.closedValueCents === "number" && data.closedValueCents > 0;
      }
      return true;
    },
    {
      message: "Para marcar como Fechado, informe o valor final maior que zero.",
      path: ["closedValueCents"],
    }
  );

export type CreateLeadInput = z.infer<typeof createLeadSchema>;
export type UpdateLeadInput = z.infer<typeof updateLeadSchema>;
