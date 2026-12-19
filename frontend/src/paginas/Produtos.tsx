import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, SlidersHorizontal, X } from "lucide-react";
import {
  buscarCategorias,
  buscarMarcas,
  buscarProdutos,
  buscarTipos,
  type ParametrosProdutos,
} from "../servicos/catalogo";
import type { Cor } from "../tipos/catalogo";
import { CartaoProduto } from "../componentes/produto/CartaoProduto";
import {
  FiltrosProdutos,
  type ChaveFiltro,
  type FiltrosAtivos,
} from "../componentes/produto/FiltrosProdutos";
import { formatarPreco } from "../utilitarios/formatarPreco";
import { useTituloPagina } from "../utilitarios/useTituloPagina";


type Ordenar = NonNullable<ParametrosProdutos["ordenar"]>;

const POR_PAGINA = 12;

const ORDENACOES: { valor: Ordenar; rotulo: string }[] = [
  { valor: "novidades", rotulo: "Mais recentes" },
  { valor: "padrao", rotulo: "Em destaque" },
  { valor: "menor_preco", rotulo: "Menor preço" },
  { valor: "maior_preco", rotulo: "Maior preço" },
  { valor: "nome", rotulo: "Nome (A–Z)" },
];

const CHAVES_FILTRO: ChaveFiltro[] = [
  "category",
  "brand",
  "tipo",
  "tamanho",
  "cor",
  "preco_min",
  "preco_max",
];

interface Chip {
  id: string;
  rotulo: string;
  remover: string[];
}

export default function Produtos() {
  const [parametrosUrl, setParametrosUrl] = useSearchParams();
  const [filtrosAbertos, setFiltrosAbertos] = useState(false);

  const filtros = Object.fromEntries(
    CHAVES_FILTRO.map((chave) => [chave, parametrosUrl.get(chave)])
  ) as FiltrosAtivos;

  const termoBusca = parametrosUrl.get("busca")?.trim() || null;
  const somenteDestaque = parametrosUrl.get("destaque") === "true";
  const somentePromocao = parametrosUrl.get("promocao") === "true";
  const pagina = Math.max(1, Number(parametrosUrl.get("page")) || 1);

  const ordenarUrl = parametrosUrl.get("ordenar");
  const ordenar: Ordenar = ORDENACOES.some((item) => item.valor === ordenarUrl)
    ? (ordenarUrl as Ordenar)
    : "novidades";

  function alterar(alteracoes: Record<string, string | null>) {
    const proximos = new URLSearchParams(parametrosUrl);

    Object.entries(alteracoes).forEach(([chave, valor]) => {
      if (valor) proximos.set(chave, valor);
      else proximos.delete(chave);
    });

    if (!("page" in alteracoes)) proximos.delete("page");

    setParametrosUrl(proximos);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function limparTudo() {
    const proximos = new URLSearchParams();
    if (termoBusca) proximos.set("busca", termoBusca);
    setParametrosUrl(proximos);
  }

  const numero = (valor: string | null) => {
    const convertido = valor ? Number(valor) : NaN;
    return Number.isFinite(convertido) ? convertido : undefined;
  };

  const params: ParametrosProdutos = {
    category: filtros.category ?? undefined,
    brand: filtros.brand ?? undefined,
    tipo: filtros.tipo ?? undefined,
    tamanho: filtros.tamanho ?? undefined,
    cor: filtros.cor ?? undefined,
    preco_min: numero(filtros.preco_min),
    preco_max: numero(filtros.preco_max),
    busca: termoBusca ?? undefined,
    destaque: somenteDestaque || undefined,
    promocao: somentePromocao || undefined,
    ordenar,
    page: pagina,
    page_size: POR_PAGINA,
  };

  const produtos = useQuery({
    queryKey: ["produtos", params],
    queryFn: () => buscarProdutos(params),
    placeholderData: keepPreviousData,
  });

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

  const tipos = useQuery({
    queryKey: ["tipos", true],
    queryFn: () => buscarTipos(true),
    staleTime: 1000 * 60 * 10,
  });

  const opcoes = useQuery({
    queryKey: ["opcoes-filtros"],
    queryFn: async () => {
      const { results } = await buscarProdutos({ page_size: 48 });

      const tamanhos: string[] = [];
      const cores: Cor[] = [];

      results.forEach((produto) => {
        produto.available_sizes?.forEach((tamanho) => {
          if (!tamanhos.some((t) => t.toLowerCase() === tamanho.name.toLowerCase())) {
            tamanhos.push(tamanho.name);
          }
        });

        produto.available_colors?.forEach((cor) => {
          if (!cores.some((c) => c.name.toLowerCase() === cor.name.toLowerCase())) {
            cores.push(cor);
          }
        });
      });

      return { tamanhos, cores };
    },
    staleTime: 1000 * 60 * 10,
  });

  const total = produtos.data?.count ?? 0;
  const totalPaginas = Math.max(1, Math.ceil(total / POR_PAGINA));

  const titulo = termoBusca
    ? `Resultados para “${termoBusca}”`
    : somentePromocao
      ? "Promoções"
      : somenteDestaque
        ? "Destaques"
        : (categorias.data?.find((c) => c.slug === filtros.category)?.name ??
          "Todos os produtos");

  useTituloPagina(titulo);

  const chips = useMemo<Chip[]>(() => {
    const lista: Chip[] = [];

    if (termoBusca) lista.push({ id: "busca", rotulo: `Busca: ${termoBusca}`, remover: ["busca"] });
    if (somentePromocao) lista.push({ id: "promocao", rotulo: "Promoções", remover: ["promocao"] });
    if (somenteDestaque) lista.push({ id: "destaque", rotulo: "Destaques", remover: ["destaque"] });

    const nomeCategoria = categorias.data?.find((c) => c.slug === filtros.category)?.name;
    const nomeMarca = marcas.data?.find((m) => m.slug === filtros.brand)?.name;
    const nomeTipo = tipos.data?.find((t) => t.slug === filtros.tipo)?.name;

    if (filtros.category) lista.push({ id: "category", rotulo: nomeCategoria ?? filtros.category, remover: ["category"] });
    if (filtros.brand) lista.push({ id: "brand", rotulo: nomeMarca ?? filtros.brand, remover: ["brand"] });
    if (filtros.tipo) lista.push({ id: "tipo", rotulo: nomeTipo ?? filtros.tipo, remover: ["tipo"] });
    if (filtros.tamanho) lista.push({ id: "tamanho", rotulo: `Tam. ${filtros.tamanho}`, remover: ["tamanho"] });
    if (filtros.cor) lista.push({ id: "cor", rotulo: filtros.cor, remover: ["cor"] });

    if (filtros.preco_min || filtros.preco_max) {
      const minimo = numero(filtros.preco_min);
      const maximo = numero(filtros.preco_max);
      const rotulo =
        minimo !== undefined && maximo !== undefined
          ? `${formatarPreco(minimo)} a ${formatarPreco(maximo)}`
          : minimo !== undefined
            ? `A partir de ${formatarPreco(minimo)}`
            : `Até ${formatarPreco(maximo ?? 0)}`;

      lista.push({ id: "preco", rotulo, remover: ["preco_min", "preco_max"] });
    }

    return lista;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [parametrosUrl, categorias.data, marcas.data, tipos.data]);

  const quantidadeFiltros = CHAVES_FILTRO.filter((chave) => filtros[chave]).length;

  const painelFiltros = (
    <FiltrosProdutos
      categorias={categorias.data ?? []}
      marcas={marcas.data ?? []}
      tipos={tipos.data ?? []}
      tamanhos={opcoes.data?.tamanhos ?? []}
      cores={opcoes.data?.cores ?? []}
      valores={filtros}
      aoAlterar={(alteracoes) => alterar(alteracoes)}
    />
  );

  return (
    <main className="min-h-screen bg-fundo">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:py-10">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-titulo text-2xl font-extrabold tracking-tight text-texto sm:text-4xl">
              {titulo}
            </h1>
            <p className="mt-1 font-corpo text-sm font-medium text-texto-secundario">
              {produtos.isLoading
                ? "Carregando..."
                : `${total} ${total === 1 ? "produto" : "produtos"}`}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFiltrosAbertos(true)}
              className="flex h-10 items-center gap-2 rounded-full border border-borda px-4 font-corpo text-sm font-bold text-texto transition hover:border-marca lg:hidden"
            >
              <SlidersHorizontal className="h-4 w-4" />
              Filtros
              {quantidadeFiltros > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-marca px-1 text-[11px] font-bold text-texto">
                  {quantidadeFiltros}
                </span>
              )}
            </button>

            <label className="flex items-center gap-2 font-corpo text-sm font-medium text-texto-secundario">
              <span className="hidden sm:inline">Ordenar por</span>
              <select
                value={ordenar}
                onChange={(evento) => alterar({ ordenar: evento.target.value })}
                className="h-10 rounded-full border border-borda bg-fundo px-4 font-corpo text-sm font-semibold text-texto outline-none focus:border-marca"
              >
                {ORDENACOES.map((item) => (
                  <option key={item.valor} value={item.valor}>
                    {item.rotulo}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {chips.length > 0 && (
          <div className="mb-5 flex flex-wrap items-center gap-2">
            {chips.map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() =>
                  alterar(Object.fromEntries(chip.remover.map((chave) => [chave, null])))
                }
                className="flex items-center gap-1.5 rounded-full bg-texto px-3 py-1.5 font-corpo text-xs font-semibold text-white transition hover:bg-marca hover:text-texto"
              >
                {chip.rotulo}
                <X className="h-3.5 w-3.5" />
              </button>
            ))}

            <button
              type="button"
              onClick={limparTudo}
              className="px-2 font-corpo text-xs font-bold text-texto underline decoration-marca decoration-2 underline-offset-4"
            >
              Limpar tudo
            </button>
          </div>
        )}

        <div className="flex gap-8">
          <aside className="hidden w-64 shrink-0 lg:block">
            <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto pr-2">
              {painelFiltros}
            </div>
          </aside>

          <section className="min-w-0 flex-1">
            {produtos.isLoading ? (
              <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, indice) => (
                  <div
                    key={indice}
                    className="aspect-[3/4.2] animate-pulse rounded-2xl bg-borda/60"
                  />
                ))}
              </div>
            ) : produtos.isError ? (
              <div className="rounded-2xl border border-borda bg-superficie p-8 text-center">
                <p className="font-titulo text-lg font-extrabold text-texto">
                  Não foi possível carregar os produtos
                </p>
                <button
                  type="button"
                  onClick={() => alterar({ page: null })}
                  className="mt-4 rounded-full bg-texto px-5 py-2 font-corpo text-sm font-bold text-white transition hover:bg-marca hover:text-texto"
                >
                  Voltar à primeira página
                </button>
              </div>
            ) : !produtos.data?.results.length ? (
              <div className="rounded-2xl border border-borda bg-superficie p-8 text-center">
                <p className="font-titulo text-lg font-extrabold text-texto">
                  Nenhum produto encontrado
                </p>
                <p className="mt-1 font-corpo text-sm text-texto-secundario">
                  Tente remover algum filtro.
                </p>
                <button
                  type="button"
                  onClick={limparTudo}
                  className="mt-4 rounded-full bg-texto px-5 py-2 font-corpo text-sm font-bold text-white transition hover:bg-marca hover:text-texto"
                >
                  Limpar filtros
                </button>
              </div>
            ) : (
              <>
                <div
                  className={`grid grid-cols-2 gap-3 transition-opacity sm:gap-4 lg:grid-cols-3 ${
                    produtos.isPlaceholderData ? "opacity-60" : ""
                  }`}
                >
                  {produtos.data.results.map((produto) => (
                    <CartaoProduto key={produto.id} produto={produto} />
                  ))}
                </div>

                {totalPaginas > 1 && (
                  <nav
                    aria-label="Paginação"
                    className="mt-10 flex items-center justify-center gap-4"
                  >
                    <button
                      type="button"
                      disabled={pagina <= 1}
                      onClick={() => alterar({ page: String(pagina - 1) })}
                      className="flex h-10 items-center gap-1 rounded-full border border-borda px-4 font-corpo text-sm font-bold text-texto transition hover:border-marca disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-borda"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Anterior
                    </button>

                    <span className="font-corpo text-sm font-semibold text-texto">
                      Página {pagina} de {totalPaginas}
                    </span>

                    <button
                      type="button"
                      disabled={pagina >= totalPaginas}
                      onClick={() => alterar({ page: String(pagina + 1) })}
                      className="flex h-10 items-center gap-1 rounded-full border border-borda px-4 font-corpo text-sm font-bold text-texto transition hover:border-marca disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-borda"
                    >
                      Próxima
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </nav>
                )}
              </>
            )}
          </section>
        </div>
      </div>

      {filtrosAbertos && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Fechar filtros"
            onClick={() => setFiltrosAbertos(false)}
            className="absolute inset-0 bg-black/40"
          />

          <aside className="absolute right-0 top-0 flex h-full w-80 max-w-[90%] flex-col bg-fundo shadow-xl">
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-borda px-4">
              <span className="font-titulo text-lg font-extrabold text-texto">
                Filtros
              </span>
              <button
                type="button"
                onClick={() => setFiltrosAbertos(false)}
                aria-label="Fechar filtros"
                className="flex h-10 w-10 items-center justify-center rounded-full text-texto transition hover:bg-marca-suave"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4">{painelFiltros}</div>

            <div className="flex shrink-0 gap-3 border-t border-borda p-4">
              <button
                type="button"
                onClick={limparTudo}
                className="h-11 flex-1 rounded-full border border-borda font-corpo text-sm font-bold text-texto transition hover:border-marca"
              >
                Limpar
              </button>
              <button
                type="button"
                onClick={() => setFiltrosAbertos(false)}
                className="h-11 flex-[2] rounded-full bg-marca font-corpo text-sm font-extrabold text-texto transition hover:bg-marca-escura"
              >
                Ver {total} {total === 1 ? "produto" : "produtos"}
              </button>
            </div>
          </aside>
        </div>
      )}
    </main>
  );
}