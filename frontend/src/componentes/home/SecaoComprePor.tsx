import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { LayoutGrid, Tag } from "lucide-react";
import { buscarCategorias, buscarMarcas } from "../../servicos/catalogo";
import { resolverImagem } from "../../utilitarios/imagem";

type Aba = "categorias" | "marcas";

const TEXTOS: Record<Aba, { palavra: string; subtitulo: string }> = {
  categorias: {
    palavra: "categoria",
    subtitulo: "Navegue pelas seções da loja.",
  },
  marcas: {
    palavra: "marca",
    subtitulo: "Suas marcas favoritas, todas em um só lugar.",
  },
};

export function SecaoComprePor() {
  const [aba, setAba] = useState<Aba>("categorias");

  const categorias = useQuery({
    queryKey: ["categorias", true],
    queryFn: () => buscarCategorias(true),
    staleTime: 1000 * 60 * 10,
  });

    const marcas = useQuery({
    queryKey: ["marcas", true],
    queryFn: () => buscarMarcas(true),
    staleTime: 1000 * 60 * 10,
  });

  const listaMarcas = (marcas.data ?? []).filter(
    (marca) =>
      marca.active_products_count === undefined ||
      marca.active_products_count > 0
  );

  const temMarcas = listaMarcas.length > 0;
  const mostrarAbas = marcas.isLoading || temMarcas;
  const abaAtual: Aba = temMarcas ? aba : "categorias";
  const textos = TEXTOS[abaAtual];

  if (!categorias.isLoading && !categorias.data?.length && !temMarcas) {
    return null;
  }

  const botaoAba = (valor: Aba, rotulo: string, icone: typeof Tag) => {
    const Icone = icone;
    const ativa = abaAtual === valor;

    return (
      <button
        type="button"
        role="tab"
        aria-selected={ativa}
        onClick={() => setAba(valor)}
        className={`relative z-10 flex items-center justify-center gap-2 rounded-full py-2.5 font-titulo text-sm font-extrabold transition-colors duration-300 ${
          ativa ? "text-white" : "text-texto hover:text-marca-escura"
        }`}
      >
        <Icone
          className={`h-4 w-4 transition-colors duration-300 ${
            ativa ? "text-marca" : ""
          }`}
        />
        {rotulo}
      </button>
    );
  };

  return (
    <section className="mx-auto max-w-4xl px-6 py-6 sm:py-10">
      <div className="mb-5 flex flex-col gap-4 sm:mb-7 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-titulo text-2xl font-extrabold tracking-tight text-texto sm:text-4xl">
            Compre por{" "}
            <span className="underline decoration-marca decoration-4 underline-offset-[6px]">
              {textos.palavra}
            </span>
          </h2>

          <p className="mt-1.5 font-corpo text-sm font-medium text-texto-secundario sm:text-base">
            {textos.subtitulo}
          </p>
        </div>

        {mostrarAbas && (
          <div
            role="tablist"
            aria-label="Compre por"
            className="relative grid w-full grid-cols-2 rounded-full border border-borda bg-superficie p-1 sm:w-72"
          >
            <span
              aria-hidden
              style={{
                transform:
                  abaAtual === "marcas" ? "translateX(100%)" : "translateX(0)",
              }}
              className="absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-texto shadow-md transition-transform duration-300 ease-out"
            />

            {botaoAba("categorias", "Categorias", LayoutGrid)}
            {botaoAba("marcas", "Marcas", Tag)}
          </div>
        )}
      </div>

      <div key={abaAtual} className="animate-aparecer">
        {abaAtual === "categorias" ? (
          categorias.isLoading ? (
            <div className="grid grid-cols-3 gap-2.5 sm:gap-5">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="aspect-[5/6] animate-pulse rounded-xl bg-superficie sm:rounded-2xl"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2.5 sm:gap-5">
              {categorias.data?.map((categoria) => {
                const imagem = resolverImagem(categoria.image);

                return (
                  <Link
                    key={categoria.slug}
                    to={`/produtos?category=${categoria.slug}`}
                    className="group relative block aspect-[5/6] overflow-hidden rounded-xl bg-marca-suave sm:rounded-2xl"
                  >
                    {imagem ? (
                      <img
                        src={imagem}
                        alt={categoria.name}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center font-titulo text-5xl font-extrabold text-marca">
                        {categoria.name.charAt(0).toUpperCase()}
                      </span>
                    )}

                    <span className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/0" />

                    <span className="absolute bottom-0 left-0 right-0 p-2.5 sm:p-4">
                      <span className="block font-titulo text-xs font-extrabold text-white sm:text-xl">
                        {categoria.name}
                      </span>
                      <span className="mt-0.5 hidden font-corpo text-xs font-medium text-marca transition group-hover:translate-x-1 sm:block">
                        Ver produtos →
                      </span>
                    </span>
                  </Link>
                );
              })}
            </div>
          )
        ) : (
          <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 sm:gap-4">
            {listaMarcas.map((marca) => {
              const logo = resolverImagem(marca.logo);
              const quantidade = marca.active_products_count;

              return (
                <Link
                  key={marca.slug}
                  to={`/produtos?brand=${marca.slug}`}
                  className="group flex aspect-[4/5] flex-col items-center rounded-xl border border-borda bg-fundo p-2.5 transition duration-300 hover:-translate-y-1 hover:border-marca hover:shadow-[0_0_0_2px_#f8ae02,0_12px_24px_-12px_rgba(0,0,0,0.3)] sm:rounded-2xl sm:p-4"
                >
                  <span className="flex min-h-0 w-full flex-1 items-center justify-center">
                    {logo ? (
                      <img
                        src={logo}
                        alt={marca.name}
                        loading="lazy"
                        className="max-h-full max-w-full object-contain transition duration-500 group-hover:scale-110"
                      />
                    ) : (
                      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-marca-suave font-titulo text-2xl font-extrabold text-marca-escura sm:h-20 sm:w-20 sm:text-4xl">
                        {marca.name.charAt(0).toUpperCase()}
                      </span>
                    )}
                  </span>

                  <span className="mt-2 w-full text-center">
                    <span className="block truncate font-titulo text-xs font-extrabold text-texto decoration-marca decoration-2 underline-offset-4 group-hover:underline sm:text-sm">
                      {marca.name}
                    </span>

                    {quantidade !== undefined && (
                      <span className="mt-0.5 block font-corpo text-[11px] font-medium text-texto-secundario">
                        {quantidade} {quantidade === 1 ? "produto" : "produtos"}
                      </span>
                    )}
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}