import { CheckCircle2, Flame, GlassWater, UserCheck } from "lucide-react";

const TEAM_SERVICES = [
  {
    title: "Garçons",
    description:
      "Atendimento ágil, cordial e organizado para servir bebidas e salgados durante toda a festa.",
    icon: UserCheck,
  },
  {
    title: "Copeiros(as)",
    description:
      "Apoio completo de copa, organização de taças, copos, gelo e reposição contínua do bar.",
    icon: GlassWater,
  },
  {
    title: "Fritadeira / Frituras",
    description:
      "Profissional dedicado para preparar e servir petiscos e salgados quentinhos na hora.",
    icon: Flame,
  },
];

export function TeamServicesSection() {
  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 border-t border-white/10 bg-[#101016]">
      <div className="mx-auto max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div className="mx-auto w-full max-w-lg overflow-hidden rounded-3xl border border-[#FF2E93]/25 bg-[#161620] shadow-2xl shadow-[#FF2E93]/15">
          <img
            src="/images/equipe-evento.jpg"
            alt="Equipe Drink dos Sonhos: Garçons, Copeira e Fritadeira para eventos"
            className="h-auto w-full object-cover"
          />
        </div>

        <div className="space-y-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#FF2E93]/40 bg-[#FF2E93]/10 px-4 py-1 text-xs font-bold uppercase tracking-wider text-[#FF2E93]">
            Equipes para Seus Eventos
          </span>

          <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
            Precisa de equipe completa além dos drinks?
          </h2>

          <p className="text-sm sm:text-base text-slate-300">
            Além do bar de drinks, você pode contratar profissionais experientes
            para cuidar de cada detalhe do seu evento. Os valores com equipe são
            personalizados conforme sua necessidade via WhatsApp.
          </p>

          <ul className="space-y-4 pt-2">
            {TEAM_SERVICES.map((service) => {
              const Icon = service.icon;
              return (
                <li
                  key={service.title}
                  className="flex items-start gap-4 rounded-2xl border border-white/10 bg-[#161620] p-4"
                >
                  <div className="rounded-xl bg-[#FF2E93]/15 p-2.5 text-[#FF2E93]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#84CC16]" />
                      <h3 className="font-bold text-white">{service.title}</h3>
                    </div>
                    <p className="mt-1 text-xs sm:text-sm text-slate-300">
                      {service.description}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
