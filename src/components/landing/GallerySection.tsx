const GALLERY_ITEMS = [
  {
    src: "/images/galeria-1.jpg",
    alt: "Coquetéis de frutas tropicais preparados pela equipe Drink dos Sonhos",
    caption: "Coquetéis de Frutas",
  },
  {
    src: "/images/galeria-2.jpg",
    alt: "Caipirinha e Caipivodka preparadas na hora",
    caption: "Caipirinha & Caipivodka",
  },
  {
    src: "/images/galeria-3.jpg",
    alt: "Drinks coloridos em festa na piscina",
    caption: "Pool Party & Eventos",
  },
  {
    src: "/images/galeria-4.jpg",
    alt: "Drinks personalizados com a identidade do evento",
    caption: "Drinks Personalizados",
  },
];

export function GallerySection() {
  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 border-t border-white/10 bg-[#101016]">
      <div className="mx-auto max-w-6xl">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
            Momentos <span className="text-[#FF2E93]">Drink dos Sonhos</span>
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-300">
            Confira um pouco da energia dos nossos bares em aniversários, casamentos e festas.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {GALLERY_ITEMS.map((item) => (
            <figure
              key={item.src}
              className="group overflow-hidden rounded-2xl border border-white/10 bg-[#161620]"
            >
              <img
                src={item.src}
                alt={item.alt}
                loading="lazy"
                decoding="async"
                className="aspect-[4/3] w-full object-cover transition duration-300 group-hover:scale-105"
              />
              <figcaption className="px-4 py-3 text-xs font-semibold text-slate-200">
                {item.caption}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
