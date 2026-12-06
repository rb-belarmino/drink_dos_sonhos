import { Instagram, Phone } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#07070A] py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 sm:flex-row">
        <div className="flex items-center gap-3">
          <img
            src="/images/logo-drink-dos-sonhos.svg"
            alt="Drink dos Sonhos"
            className="h-10 w-10 rounded-full border border-[#FF2E93]/40"
          />
          <div>
            <p className="text-sm font-bold text-white">Drink dos Sonhos</p>
            <p className="text-xs text-slate-400">
              Responsáveis: Fernanda e Zé Luis
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-5 text-xs text-slate-300">
          <a
            href="#orcamento"
            className="inline-flex items-center gap-1.5 hover:text-white transition"
          >
            <Phone className="h-3.5 w-3.5 text-[#84CC16]" />
            (21) 99470-1146 / (21) 98235-5349
          </a>
          <a
            href="https://www.instagram.com/drink_dos_sonhos010"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 hover:text-[#FF2E93] transition"
          >
            <Instagram className="h-3.5 w-3.5 text-[#FF2E93]" />
            @drink_dos_sonhos010
          </a>
        </div>
      </div>
    </footer>
  );
}
