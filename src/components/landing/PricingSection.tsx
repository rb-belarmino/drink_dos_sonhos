import { Check, Sparkles, Users, Wine } from "lucide-react";
import type { PackageChoice } from "./QuoteFormSection";

interface PricingSectionProps {
  onSelectPackage: (pkg: PackageChoice) => void;
}

export function PricingSection({ onSelectPackage }: PricingSectionProps) {
  function handleChoose(pkg: PackageChoice) {
    onSelectPackage(pkg);
    const el = document.getElementById("orcamento");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  }

  return (
    <section
      id="pacotes"
      className="py-20 px-4 sm:px-6 lg:px-8 border-t border-white/10 bg-[#0A0A0D]"
    >
      <div className="mx-auto max-w-5xl">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#F5B731]/40 bg-[#F5B731]/10 px-4 py-1 text-xs font-bold uppercase tracking-wider text-[#F5B731]">
            <Sparkles className="h-3.5 w-3.5" />
            Pacotes & Valores
          </span>
          <h2 className="mt-4 text-3xl sm:text-4xl font-extrabold text-white">
            Escolha o formato ideal para sua festa
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-300">
            Transparência no valor base de drinks e flexibilidade para montar sua equipe completa.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Card 1: Apenas Drinks R$ 849,00 */}
          <div className="relative flex flex-col justify-between rounded-3xl border-2 border-[#FF2E93] bg-gradient-to-b from-[#1A1220] to-[#121218] p-8 shadow-xl shadow-[#FF2E93]/15">
            <div>
              <span className="inline-block rounded-full bg-[#FF2E93] px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-white">
                Mais Procurado
              </span>
              <div className="mt-4 flex items-center gap-3">
                <Wine className="h-7 w-7 text-[#FF2E93]" />
                <h3 className="text-2xl font-extrabold text-white">
                  Apenas Drinks
                </h3>
              </div>

              <div className="mt-6 flex items-baseline gap-2">
                <span className="text-4xl font-extrabold text-[#F5B731]">
                  R$ 849,00
                </span>
              </div>
              <p className="mt-2 text-xs text-slate-300">
                Valor exclusivo para serviço de bar com drinks preparados no evento.
              </p>

              <ul className="mt-6 space-y-3 text-sm text-slate-200">
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 text-[#84CC16] shrink-0" />
                  Caipivodka, Caipirinha e Coquetel de Frutas
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 text-[#84CC16] shrink-0" />
                  Drinks Personalizados (&ldquo;Seu Drink Aqui&rdquo;)
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 text-[#84CC16] shrink-0" />
                  Atendimento com Fernanda e Zé Luis
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => handleChoose("APENAS_DRINKS")}
              className="mt-8 w-full rounded-xl bg-[#FF2E93] px-6 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-[#FF2E93]/25 transition hover:brightness-110"
            >
              Escolher Apenas Drinks (R$ 849)
            </button>
          </div>

          {/* Card 2: Drinks + Equipe */}
          <div className="flex flex-col justify-between rounded-3xl border border-white/15 bg-[#14141C] p-8">
            <div>
              <span className="inline-block rounded-full border border-[#F5B731]/40 bg-[#F5B731]/10 px-3 py-1 text-xs font-bold uppercase tracking-wide text-[#F5B731]">
                Sob Medida
              </span>
              <div className="mt-4 flex items-center gap-3">
                <Users className="h-7 w-7 text-[#F5B731]" />
                <h3 className="text-2xl font-extrabold text-white">
                  Drinks + Equipe
                </h3>
              </div>

              <div className="mt-6">
                <span className="text-2xl sm:text-3xl font-extrabold text-white">
                  Negociação via WhatsApp
                </span>
              </div>
              <p className="mt-2 text-xs text-slate-300">
                Ao incluir garçom ou outros profissionais, o valor é ajustado conforme o tamanho do seu evento.
              </p>

              <ul className="mt-6 space-y-3 text-sm text-slate-200">
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 text-[#F5B731] shrink-0" />
                  Tudo do pacote Apenas Drinks
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 text-[#F5B731] shrink-0" />
                  Garçons para atendimento dos convidados
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 text-[#F5B731] shrink-0" />
                  Opção de Copeiro(a) e Fritadeira/Frituras
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => handleChoose("DRINKS_E_EQUIPE")}
              className="mt-8 w-full rounded-xl border border-[#F5B731] bg-[#F5B731]/10 px-6 py-3.5 text-sm font-extrabold text-[#F5B731] transition hover:bg-[#F5B731] hover:text-slate-950"
            >
              Cotar Drinks + Equipe no WhatsApp
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
