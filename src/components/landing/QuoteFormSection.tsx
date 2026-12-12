"use client";

import { useState, useId } from "react";
import {
  Calendar,
  CheckCircle2,
  MapPin,
  MessageCircle,
  Send,
  Sparkles,
  Users,
} from "lucide-react";

export type PackageChoice = "APENAS_DRINKS" | "DRINKS_E_EQUIPE";

interface QuoteFormSectionProps {
  selectedPackage: PackageChoice;
  onPackageChange: (pkg: PackageChoice) => void;
}

interface SuccessUrls {
  primaryWhatsappUrl: string;
  secondaryWhatsappUrl: string;
}

const EVENT_TYPES = [
  "Aniversário",
  "Casamento",
  "Pool Party",
  "Confraternização",
  "Formatura",
  "Outro Evento",
];

function getTodayIso(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function QuoteFormSection({
  selectedPackage,
  onPackageChange,
}: QuoteFormSectionProps) {
  const formId = useId();
  const [name, setName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [eventType, setEventType] = useState("Aniversário");
  const [eventDate, setEventDate] = useState("");
  const [location, setLocation] = useState("");
  const [guestCount, setGuestCount] = useState("50");
  const [notes, setNotes] = useState("");
  const [companyWebsite, setCompanyWebsite] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [successUrls, setSuccessUrls] = useState<SuccessUrls | null>(null);

  const todayIso = getTodayIso();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    setErrorMessage(null);
    setFieldErrors({});

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          whatsapp,
          eventType,
          eventDate,
          location,
          guestCount: Number(guestCount),
          packageType: selectedPackage,
          notes,
          companyWebsite,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.ok) {
        setErrorMessage(
          data.error || "Não foi possível enviar seu pedido. Verifique os campos."
        );
        if (data.fieldErrors) {
          setFieldErrors(data.fieldErrors);
        }
        return;
      }

      const urls: SuccessUrls = {
        primaryWhatsappUrl: data.primaryWhatsappUrl,
        secondaryWhatsappUrl: data.secondaryWhatsappUrl,
      };
      setSuccessUrls(urls);

      // Tenta abrir o WhatsApp principal automaticamente após salvar o lead
      window.open(urls.primaryWhatsappUrl, "_blank", "noopener,noreferrer");
    } catch {
      setErrorMessage(
        "Erro de conexão ao registrar seu pedido. Tente novamente em instantes."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleReset() {
    setSuccessUrls(null);
    setName("");
    setWhatsapp("");
    setEventDate("");
    setLocation("");
    setGuestCount("50");
    setNotes("");
    setErrorMessage(null);
    setFieldErrors({});
  }

  return (
    <section
      id="orcamento"
      className="relative py-20 px-4 sm:px-6 lg:px-8 border-t border-white/10 bg-gradient-to-b from-[#0A0A0D] via-[#12121A] to-[#0A0A0D]"
    >
      <div className="mx-auto max-w-3xl">
        <div className="text-center mb-10">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#FF2E93]/40 bg-[#FF2E93]/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#FF2E93]">
            <Sparkles className="h-3.5 w-3.5" />
            Orçamento Rápido
          </span>
          <h2 className="mt-4 text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Reserve a <span className="text-[#FF2E93]">Drink dos Sonhos</span> para seu evento
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-300">
            Preencha os detalhes abaixo e fale direto no WhatsApp com a Fernanda e o Zé Luis.
          </p>
        </div>

        <div className="rounded-3xl border border-white/15 bg-[#14141C]/95 p-6 sm:p-10 shadow-2xl shadow-[#FF2E93]/10 backdrop-blur">
          {successUrls ? (
            <div className="text-center py-6 space-y-6">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#84CC16]/20 text-[#84CC16]">
                <CheckCircle2 className="h-9 w-9" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-white">
                  Pedido registrado!
                </h3>
                <p className="mt-2 text-sm text-slate-300 max-w-md mx-auto">
                  Se o WhatsApp não abriu automaticamente no seu aparelho, toque em um dos botões abaixo para iniciar a conversa com a equipe:
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
                <a
                  href={successUrls.primaryWhatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#25D366] px-6 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-[#25D366]/25 transition hover:brightness-110"
                >
                  <MessageCircle className="h-5 w-5" />
                  WhatsApp Principal (21) 99470-1146
                </a>

                <a
                  href={successUrls.secondaryWhatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  <MessageCircle className="h-5 w-5 text-[#F5B731]" />
                  Alternativo (21) 98235-5349
                </a>
              </div>

              <button
                type="button"
                onClick={handleReset}
                className="text-xs text-slate-400 underline underline-offset-4 hover:text-white"
              >
                Enviar outro pedido de orçamento
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              {/* Campo honeypot invisível anti-spam */}
              <div className="sr-only" aria-hidden="true">
                <label htmlFor={`${formId}-company`}>Website</label>
                <input
                  id={`${formId}-company`}
                  name="companyWebsite"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={companyWebsite}
                  onChange={(e) => setCompanyWebsite(e.target.value)}
                />
              </div>

              {/* Escolha do Pacote */}
              <fieldset>
                <legend className="block text-sm font-semibold text-slate-200 mb-3">
                  Qual pacote você procura?
                </legend>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => onPackageChange("APENAS_DRINKS")}
                    className={`rounded-2xl border p-4 text-left transition ${
                      selectedPackage === "APENAS_DRINKS"
                        ? "border-[#FF2E93] bg-[#FF2E93]/15 ring-1 ring-[#FF2E93]"
                        : "border-white/15 bg-white/5 hover:border-white/30"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-white">
                        Apenas Drinks
                      </span>
                      <span className="rounded-full bg-[#F5B731]/20 px-2.5 py-0.5 text-xs font-bold text-[#F5B731]">
                        R$ 849,00
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-slate-300">
                      Caipivodka, Caipirinha, Coquetel de Frutas e Personalizados.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => onPackageChange("DRINKS_E_EQUIPE")}
                    className={`rounded-2xl border p-4 text-left transition ${
                      selectedPackage === "DRINKS_E_EQUIPE"
                        ? "border-[#F5B731] bg-[#F5B731]/15 ring-1 ring-[#F5B731]"
                        : "border-white/15 bg-white/5 hover:border-white/30"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-white">
                        Drinks + Equipe
                      </span>
                      <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-semibold text-slate-200">
                        Sob consulta
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-slate-300">
                      Inclui Garçom, Copeiro ou Fritadeira (negociado no WhatsApp).
                    </p>
                  </button>
                </div>
              </fieldset>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor={`${formId}-name`}
                    className="block text-sm font-medium text-slate-200 mb-1.5"
                  >
                    Seu nome completo *
                  </label>
                  <input
                    id={`${formId}-name`}
                    type="text"
                    required
                    autoComplete="name"
                    placeholder="Ex: Mariana Silva"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    aria-invalid={Boolean(fieldErrors.name)}
                    className="w-full rounded-xl border border-white/15 bg-[#0A0A0D] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#FF2E93] focus:outline-none focus:ring-1 focus:ring-[#FF2E93]"
                  />
                  {fieldErrors.name?.[0] && (
                    <p className="mt-1 text-xs text-rose-400">{fieldErrors.name[0]}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor={`${formId}-whatsapp`}
                    className="block text-sm font-medium text-slate-200 mb-1.5"
                  >
                    Seu WhatsApp (com DDD) *
                  </label>
                  <input
                    id={`${formId}-whatsapp`}
                    type="tel"
                    inputMode="tel"
                    required
                    autoComplete="tel"
                    placeholder="(21) 99999-9999"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    aria-invalid={Boolean(fieldErrors.whatsapp)}
                    className="w-full rounded-xl border border-white/15 bg-[#0A0A0D] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#FF2E93] focus:outline-none focus:ring-1 focus:ring-[#FF2E93]"
                  />
                  {fieldErrors.whatsapp?.[0] && (
                    <p className="mt-1 text-xs text-rose-400">
                      {fieldErrors.whatsapp[0]}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor={`${formId}-eventType`}
                    className="block text-sm font-medium text-slate-200 mb-1.5"
                  >
                    Tipo de evento *
                  </label>
                  <select
                    id={`${formId}-eventType`}
                    value={eventType}
                    onChange={(e) => setEventType(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-[#0A0A0D] px-4 py-3 text-sm text-white focus:border-[#FF2E93] focus:outline-none focus:ring-1 focus:ring-[#FF2E93]"
                  >
                    {EVENT_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="min-w-0">
                  <label
                    htmlFor={`${formId}-eventDate`}
                    className="flex items-center gap-1.5 text-sm font-medium text-slate-200 mb-1.5"
                  >
                    <Calendar className="h-4 w-4 text-[#F5B731]" />
                    Data do evento *
                  </label>
                  <input
                    id={`${formId}-eventDate`}
                    type="date"
                    required
                    min={todayIso}
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    aria-invalid={Boolean(fieldErrors.eventDate)}
                    className="block h-[46px] w-full min-w-0 max-w-full appearance-none rounded-xl border border-white/15 bg-[#0A0A0D] px-4 py-3 text-left text-sm text-white [color-scheme:dark] [&::-webkit-date-and-time-value]:text-left focus:border-[#FF2E93] focus:outline-none focus:ring-1 focus:ring-[#FF2E93]"
                  />
                  {fieldErrors.eventDate?.[0] && (
                    <p className="mt-1 text-xs text-rose-400">
                      {fieldErrors.eventDate[0]}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor={`${formId}-location`}
                    className="flex items-center gap-1.5 text-sm font-medium text-slate-200 mb-1.5"
                  >
                    <MapPin className="h-4 w-4 text-[#84CC16]" />
                    Bairro / Cidade *
                  </label>
                  <input
                    id={`${formId}-location`}
                    type="text"
                    required
                    placeholder="Ex: Barra da Tijuca, RJ"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    aria-invalid={Boolean(fieldErrors.location)}
                    className="w-full rounded-xl border border-white/15 bg-[#0A0A0D] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#FF2E93] focus:outline-none focus:ring-1 focus:ring-[#FF2E93]"
                  />
                  {fieldErrors.location?.[0] && (
                    <p className="mt-1 text-xs text-rose-400">
                      {fieldErrors.location[0]}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor={`${formId}-guestCount`}
                    className="flex items-center gap-1.5 text-sm font-medium text-slate-200 mb-1.5"
                  >
                    <Users className="h-4 w-4 text-[#FB923C]" />
                    Qtd. estimada de convidados *
                  </label>
                  <input
                    id={`${formId}-guestCount`}
                    type="number"
                    min={1}
                    max={5000}
                    required
                    value={guestCount}
                    onChange={(e) => setGuestCount(e.target.value)}
                    aria-invalid={Boolean(fieldErrors.guestCount)}
                    className="w-full rounded-xl border border-white/15 bg-[#0A0A0D] px-4 py-3 text-sm text-white focus:border-[#FF2E93] focus:outline-none focus:ring-1 focus:ring-[#FF2E93]"
                  />
                  {fieldErrors.guestCount?.[0] && (
                    <p className="mt-1 text-xs text-rose-400">
                      {fieldErrors.guestCount[0]}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor={`${formId}-notes`}
                  className="block text-sm font-medium text-slate-200 mb-1.5"
                >
                  Observações (opcional)
                </label>
                <textarea
                  id={`${formId}-notes`}
                  rows={3}
                  maxLength={500}
                  placeholder="Ex: Horário do evento, drinks preferidos ou se precisa de garçom/fritadeira..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#0A0A0D] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#FF2E93] focus:outline-none focus:ring-1 focus:ring-[#FF2E93]"
                />
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
                >
                  {errorMessage}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#FF2E93] via-[#EC4899] to-[#F5B731] px-6 py-4 text-base font-extrabold text-white shadow-lg shadow-[#FF2E93]/25 transition hover:brightness-110 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <Send className="h-5 w-5" />
                {isSubmitting
                  ? "Registrando orçamento..."
                  : "Enviar e Falar no WhatsApp"}
              </button>

              <p className="text-center text-xs text-slate-400">
                Seus dados são usados exclusivamente pela equipe Drink dos Sonhos para retornar seu orçamento.
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
