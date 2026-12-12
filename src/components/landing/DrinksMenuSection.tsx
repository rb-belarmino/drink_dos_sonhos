import { Citrus, Cherry, Martini, Sparkles } from "lucide-react";

const DRINKS = [
  {
    name: "Caipivodka",
    description:
      "Preparada com vodka selecionada, gelo cristalino e frutas frescas da estação maceradas na hora.",
    badge: "Clássico de Festa",
    color: "border-[#84CC16]/40 bg-[#84CC16]/10 text-[#84CC16]",
    icon: Citrus,
    imageSrc: "/images/drink-caipivodka.jpg",
    imageAlt: "Caipivodka gelada com fatia de limão e gelo cristalino",
  },
  {
    name: "Caipirinha",
    description:
      "A tradicional brasileira com limão fresco, açúcar na medida certa e cachaça de qualidade.",
    badge: "Favorito",
    color: "border-[#F5B731]/40 bg-[#F5B731]/10 text-[#F5B731]",
    icon: Citrus,
    imageSrc: "/images/drink-caipirinha.jpg",
    imageAlt: "Caipirinha tradicional com limão fresco e cubos de gelo",
  },
  {
    name: "Coquetel de Frutas",
    description:
      "Combinações tropicais coloridas e refrescantes (com ou sem álcool) para encantar todos os convidados.",
    badge: "Com ou sem álcool",
    color: "border-[#FB923C]/40 bg-[#FB923C]/10 text-[#FB923C]",
    icon: Cherry,
    imageSrc: "/images/drink-coquetel-frutas.jpg",
    imageAlt: "Coquetéis de frutas tropicais coloridos decorados com frutas frescas",
  },
  {
    name: "Drinks Personalizados",
    description:
      "“Seu Drink Aqui”: receitas exclusivas com a identidade, cores e sabores especiais do seu evento.",
    badge: "Seu Drink Aqui",
    color: "border-[#FF2E93]/40 bg-[#FF2E93]/10 text-[#FF2E93]",
    icon: Martini,
    imageSrc: "/images/drink-personalizado.jpg",
    imageAlt: "Drinks personalizados vibrantes preparados para eventos especiais",
  },
];

export function DrinksMenuSection() {
  return (
    <section id="cardapio" className="py-20 px-4 sm:px-6 lg:px-8 bg-[#0A0A0D]">
      <div className="mx-auto max-w-6xl">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#84CC16]/40 bg-[#84CC16]/10 px-4 py-1 text-xs font-bold uppercase tracking-wider text-[#84CC16]">
            <Sparkles className="h-3.5 w-3.5" />
            Tipos de Drink
          </span>
          <h2 className="mt-4 text-3xl sm:text-4xl font-extrabold text-white">
            Cardápio feito para{" "}
            <span className="text-[#F5B731]">brindar momentos</span>
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-300">
            Drinks preparados ao vivo na frente dos seus convidados com apresentação vibrante.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {DRINKS.map((drink) => {
            const Icon = drink.icon;
            return (
              <article
                key={drink.name}
                className="group flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#14141C] transition hover:border-white/25"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0E0E14]">
                  <img
                    src={drink.imageSrc}
                    alt={drink.imageAlt}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#14141C]/85 via-transparent to-black/55"
                  />
                  <div className="absolute top-3 right-3 rounded-full bg-[#0A0A0D]/75 backdrop-blur-md">
                    <span
                      className={`block rounded-full border px-3 py-1 text-[11px] font-bold ${drink.color}`}
                    >
                      {drink.badge}
                    </span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`rounded-xl border p-2 ${drink.color}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-xl font-bold text-white">{drink.name}</h3>
                  </div>
                  <p className="text-sm leading-relaxed text-slate-300">
                    {drink.description}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
