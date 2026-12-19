import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import type { Produto } from "../../tipos/catalogo";
import { CartaoProduto } from "../produto/CartaoProduto";

type Fundo = "claro" | "suave" | "escuro";

interface Props {
  titulo: string;
  subtitulo?: string;
  linkVerTodos: string;
  chave: string;
  buscar: () => Promise<Produto[]>;
  fundo?: Fundo;
}

const LIMITE = 12;

const larguraItem = "w-[42vw] shrink-0 snap-start sm:w-48 lg:w-56";

const temas: Record<
  Fundo,
  {
    secao: string;
    titulo: string;
    subtitulo: string;
    link: string;
    seta: string;
    esqueleto: string;
    cartaoVerTodos: string;
  }
> = {
  claro: {
    secao: "bg-fundo",
    titulo: "text-texto",
    subtitulo: "text-texto-secundario",
    link: "text-texto hover:text-marca-escura",
    seta: "border-borda bg-fundo text-texto hover:border-marca hover:bg-marca disabled:hover:border-borda disabled:hover:bg-fundo",
    esqueleto: "bg-borda/60",
    cartaoVerTodos: "text-texto hover:bg-marca-suave",
  },
  suave: {
    secao: "bg-superficie",
    titulo: "text-texto",
    subtitulo: "text-texto-secundario",
    link: "text-texto hover:text-marca-escura",
    seta: "border-borda bg-fundo text-texto hover:border-marca hover:bg-marca disabled:hover:border-borda disabled:hover:bg-fundo",
    esqueleto: "bg-borda/60",
    cartaoVerTodos: "text-texto hover:bg-marca-suave",
  },
  escuro: {
    secao: "bg-texto",
    titulo: "text-white",
    subtitulo: "text-white/80",
    link: "text-white hover:text-marca",
    seta: "border-white/30 bg-transparent text-white hover:border-marca hover:bg-marca hover:text-texto disabled:hover:border-white/30 disabled:hover:bg-transparent disabled:hover:text-white",
    esqueleto: "bg-white/10",
    cartaoVerTodos: "text-white hover:bg-white/10",
  },
};

export function SecaoProdutos({
  titulo,
  subtitulo,
  linkVerTodos,
  chave,
  buscar,
  fundo = "claro",
}: Props) {
  const tema = temas[fundo];
  const trilho = useRef<HTMLDivElement>(null);
  const [podeVoltar, setPodeVoltar] = useState(false);
  const [podeAvancar, setPodeAvancar] = useState(false);

  const produtos = useQuery({
    queryKey: ["home", chave],
    queryFn: buscar,
    staleTime: 1000 * 60 * 5,
  });

  const atualizarSetas = useCallback(() => {
    const elemento = trilho.current;
    if (!elemento) return;

    setPodeVoltar(elemento.scrollLeft > 8);
    setPodeAvancar(
      elemento.scrollLeft + elemento.clientWidth < elemento.scrollWidth - 8
    );
  }, []);

  useEffect(() => {
    atualizarSetas();
    window.addEventListener("resize", atualizarSetas);
    return () => window.removeEventListener("resize", atualizarSetas);
  }, [atualizarSetas, produtos.data]);

  function rolar(direcao: 1 | -1) {
    const elemento = trilho.current;
    if (!elemento) return;

    elemento.scrollBy({
      left: direcao * elemento.clientWidth * 0.8,
      behavior: "smooth",
    });
  }

  if (!produtos.isLoading && !produtos.data?.length) return null;

  const botaoSeta = `flex h-9 w-9 items-center justify-center rounded-full border transition disabled:cursor-not-allowed disabled:opacity-30 ${tema.seta}`;

  return (
    <section className={tema.secao}>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:py-10">
        <div className="mb-2 flex items-end justify-between gap-4 sm:mb-4">
          <div>
            <h2
              className={`font-titulo text-2xl font-extrabold tracking-tight sm:text-4xl ${tema.titulo}`}
            >
              {titulo}
            </h2>

            {subtitulo && (
              <p
                className={`mt-1 font-corpo text-sm font-medium sm:text-base ${tema.subtitulo}`}
              >
                {subtitulo}
              </p>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <Link
              to={linkVerTodos}
              className={`group flex items-center gap-1 font-corpo text-sm font-bold transition ${tema.link}`}
            >
              Ver todos
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </Link>

            <div className="hidden items-center gap-2 lg:flex">
              <button
                type="button"
                onClick={() => rolar(-1)}
                disabled={!podeVoltar}
                aria-label="Produtos anteriores"
                className={botaoSeta}
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              <button
                type="button"
                onClick={() => rolar(1)}
                disabled={!podeAvancar}
                aria-label="Próximos produtos"
                className={botaoSeta}
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>

        <div
          ref={trilho}
          onScroll={atualizarSetas}
          className="-mx-4 flex scroll-px-4 snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth px-4 pb-8 pt-5 sm:gap-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {produtos.isLoading
            ? Array.from({ length: 5 }).map((_, indice) => (
                <div
                  key={indice}
                  className={`${larguraItem} aspect-[3/4.2] animate-pulse rounded-2xl ${tema.esqueleto}`}
                />
              ))
            : produtos.data?.slice(0, LIMITE).map((produto) => (
                <div key={produto.id} className={larguraItem}>
                  <CartaoProduto produto={produto} />
                </div>
              ))}

          {!produtos.isLoading && (
            <Link
              to={linkVerTodos}
              className={`${larguraItem} group flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-marca p-4 text-center transition ${tema.cartaoVerTodos}`}
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-marca text-texto">
                <ArrowRight className="h-5 w-5 transition group-hover:translate-x-1" />
              </span>

              <span className="font-titulo text-base font-extrabold leading-tight">
                Ver todos
                <span className="block text-xs font-semibold opacity-70">
                  {titulo}
                </span>
              </span>
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}