import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { buscarCategorias } from "../../servicos/catalogo";
import { resolverImagem } from "../../utilitarios/imagem";

export function SecaoCategorias() {
  const categorias = useQuery({
    queryKey: ["categorias", true],
    queryFn: () => buscarCategorias(true),
    staleTime: 1000 * 60 * 10,
  });

  if (categorias.isLoading) {
    return (
      <section className="mx-auto max-w-4xl px-6 py-6 sm:py-10">
        <div className="grid grid-cols-3 gap-2.5 sm:gap-5">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="aspect-[5/6] animate-pulse rounded-xl bg-superficie sm:rounded-2xl"
            />
          ))}
        </div>
      </section>
    );
  }

  if (!categorias.data?.length) return null;

  return (
    <section className="mx-auto max-w-4xl px-6 py-6 sm:py-10">
      <h2 className="mb-4 font-titulo text-lg font-extrabold tracking-tight text-texto sm:mb-6 sm:text-2xl">
        Compre por categoria
      </h2>

      <div className="grid grid-cols-3 gap-2.5 sm:gap-5">
        {categorias.data.map((categoria) => {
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
    </section>
  );
}