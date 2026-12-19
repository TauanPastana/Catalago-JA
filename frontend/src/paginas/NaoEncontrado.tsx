import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Search, ShoppingBag } from "lucide-react";
import { buscarCategorias, buscarConfiguracoes } from "../servicos/catalogo";

export default function NaoEncontrado() {
  const navigate = useNavigate();
  const [busca, setBusca] = useState("");

  const configuracoes = useQuery({
    queryKey: ["configuracoes"],
    queryFn: buscarConfiguracoes,
    staleTime: 1000 * 60 * 10,
  });

  const categorias = useQuery({
    queryKey: ["categorias", true],
    queryFn: () => buscarCategorias(true),
    staleTime: 1000 * 60 * 10,
  });

  useEffect(() => {
    const loja = configuracoes.data?.nome_loja || "JA Multimarcas";
    document.title = `Página não encontrada | ${loja}`;
  }, [configuracoes.data?.nome_loja]);

  function enviarBusca(evento: FormEvent) {
    evento.preventDefault();

    const termo = busca.trim();
    if (!termo) return;

    navigate(`/produtos?busca=${encodeURIComponent(termo)}`);
  }

  return (
    <main className="flex min-h-[70vh] items-center bg-fundo">
      <div className="mx-auto w-full max-w-xl px-4 py-14 text-center sm:py-20">
        <div
          aria-hidden
          className="flex items-center justify-center gap-2 font-titulo font-extrabold leading-none tracking-tighter text-texto sm:gap-4"
        >
          <span className="text-8xl sm:text-9xl">4</span>

          <span className="flex h-20 w-20 items-center justify-center rounded-full border-[10px] border-marca bg-marca-suave sm:h-32 sm:w-32 sm:border-[14px]">
            <ShoppingBag className="h-8 w-8 text-texto sm:h-12 sm:w-12" />
          </span>

          <span className="text-8xl sm:text-9xl">4</span>
        </div>

        <h1 className="mt-8 font-titulo text-2xl font-extrabold tracking-tight text-texto sm:text-4xl">
          Página não encontrada
        </h1>

        <p className="mt-2 font-corpo text-sm text-texto-secundario sm:text-base">
          O endereço pode estar errado ou a página não existe mais. Que tal
          buscar o que você procura?
        </p>

        <form onSubmit={enviarBusca} className="relative mt-6">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-texto-secundario" />
          <input
            value={busca}
            onChange={(evento) => setBusca(evento.target.value)}
            placeholder="Buscar produtos"
            className="h-14 w-full rounded-full border border-borda bg-superficie pl-12 pr-28 font-corpo text-base text-texto outline-none focus:border-marca"
          />
          <button
            type="submit"
            className="absolute right-1.5 top-1/2 h-11 -translate-y-1/2 rounded-full bg-texto px-5 font-corpo text-sm font-bold text-white transition hover:bg-marca hover:text-texto"
          >
            Buscar
          </button>
        </form>

        {categorias.data && categorias.data.length > 0 && (
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
            {categorias.data.map((categoria) => (
              <Link
                key={categoria.slug}
                to={`/produtos?category=${categoria.slug}`}
                className="rounded-full border border-borda px-4 py-2 font-corpo text-sm font-semibold text-texto transition hover:border-marca hover:bg-marca-suave"
              >
                {categoria.name}
              </Link>
            ))}
          </div>
        )}

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            to="/"
            className="flex h-14 items-center justify-center rounded-full bg-texto px-8 font-titulo text-base font-extrabold text-white transition hover:bg-marca hover:text-texto"
          >
            Voltar ao início
          </Link>

          <Link
            to="/produtos"
            className="flex h-14 items-center justify-center rounded-full border-2 border-texto px-8 font-titulo text-base font-extrabold text-texto transition hover:border-marca hover:bg-marca-suave"
          >
            Ver produtos
          </Link>
        </div>
      </div>
    </main>
  );
}