import { Instagram, Sparkles, Wine } from "lucide-react";

export function HeroSection() {
  return (
    <header className="relative overflow-hidden border-b border-white/10 bg-[#0A0A0D]">
      {/* Brilhos festivos de fundo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/4 h-80 w-80 rounded-full bg-[#FF2E93]/20 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-20 right-1/4 h-72 w-72 rounded-full bg-[#F5B731]/15 blur-[120px]"
      />

      {/* Barra superior */}
      <nav className="relative mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <img
            src="/images/logo-drink-dos-sonhos.svg"
            alt="Logo Drink dos Sonhos"
            className="h-11 w-11 rounded-full border border-[#FF2E93]/50 object-cover"
          />
          <div>
            <p className="text-base font-extrabold tracking-tight text-white">
              Drink dos Sonhos
            </p>
            <p className="text-xs text-[#F5B731]">Fernanda e Zé Luis</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <a
            href="#cardapio"
            className="hidden sm:inline-block text-sm font-medium text-slate-300 hover:text-white transition"
          >
            Cardápio
          </a>
          <a
            href="#pacotes"
            className="hidden sm:inline-block text-sm font-medium text-slate-300 hover:text-white transition"
          >
            Pacotes
          </a>
          <a
            href="https://www.instagram.com/drink_dos_sonhos010"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-[#FF2E93]/60 hover:text-white transition"
          >
            <Instagram className="h-3.5 w-3.5 text-[#FF2E93]" />
            @drink_dos_sonhos010
          </a>
        </div>
      </nav>

      {/* Hero Content */}
      <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-2 lg:px-8 lg:py-20">
        <div className="space-y-6 text-center lg:text-left">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#F5B731]/40 bg-[#F5B731]/10 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#F5B731]">
            <Sparkles className="h-3.5 w-3.5" />
            Aniversário • Casamento • Pool Party • Eventos
          </span>

          <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl leading-[1.08]">
            Temos{" "}
            <span className="bg-gradient-to-r from-[#FF2E93] via-[#F5B731] to-[#84CC16] bg-clip-text text-transparent">
              Drinks
            </span>{" "}
            e Equipe para os seus eventos!
          </h1>

          <p className="mx-auto max-w-xl text-base text-slate-300 sm:text-lg lg:mx-0">
            Comanda de bar completa preparada na hora por{" "}
            <strong className="text-white">Fernanda e Zé Luis</strong>. Drinks
            coloridos, frutas frescas e atendimento que transforma sua festa em
            uma experiência inesquecível.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-2">
            <a
              href="#orcamento"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#FF2E93] to-[#F5B731] px-7 py-4 text-base font-extrabold text-white shadow-lg shadow-[#FF2E93]/30 transition hover:brightness-110"
            >
              <Wine className="h-5 w-5" />
              Pedir Orçamento Agora
            </a>
            <a
              href="#pacotes"
              className="w-full sm:w-auto inline-flex items-center justify-center rounded-xl border border-white/20 bg-white/5 px-6 py-4 text-sm font-bold text-white transition hover:bg-white/10"
            >
              Ver Pacote a partir de R$ 849
            </a>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-md">
          <div className="overflow-hidden rounded-3xl border border-[#FF2E93]/30 bg-[#121218] shadow-2xl shadow-[#FF2E93]/20">
            <img
              src="/images/hero-drinks.jpg"
              alt="Cardápio oficial Drink dos Sonhos — Fernanda e Zé Luis"
              className="h-auto w-full object-cover"
            />
          </div>
        </div>
      </div>
    </header>
  );
}
