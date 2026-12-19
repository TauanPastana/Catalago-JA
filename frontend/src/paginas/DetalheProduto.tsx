import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  Check,
  ChevronRight,
  CreditCard,
  Minus,
  Plus,
  ShoppingBag,
  ShoppingCart,
} from "lucide-react";
import {
  buscarConfiguracoes,
  buscarProduto,
  buscarProdutos,
} from "../servicos/catalogo";
import type { Produto } from "../tipos/catalogo";
import { selecionarQuantidadeTotal, useCarrinho } from "../estados/carrinho";
import { GaleriaProduto } from "../componentes/produto/GaleriaProduto";
import { SecaoProdutos } from "../componentes/home/SecaoProdutos";
import { formatarPreco } from "../utilitarios/formatarPreco";
import { resolverImagem } from "../utilitarios/imagem";

const MAX_FOTOS = 12;
const MAX_QUANTIDADE = 10;

function normalizarHex(hex: string) {
  return hex.startsWith("#") ? hex : `#${hex}`;
}

function formatarData(data: string) {
  const [ano, mes, dia] = data.split("-");
  return `${dia}/${mes}/${ano}`;
}

function listarFotos(produto: Produto) {
  const ordenadas = [...(produto.images ?? [])]
    .sort((a, b) => Number(b.is_main) - Number(a.is_main) || a.order - b.order)
    .map((foto) => resolverImagem(foto.image))
    .filter((url): url is string => Boolean(url));

  const principal = resolverImagem(produto.main_image);
  const todas = principal
    ? [principal, ...ordenadas.filter((url) => url !== principal)]
    : ordenadas;

  return Array.from(new Set(todas)).slice(0, MAX_FOTOS);
}

function ConteudoProduto({ slug }: { slug: string }) {
  const opcoesRef = useRef<HTMLDivElement>(null);

  const [tamanho, setTamanho] = useState<string | null>(null);
  const [cor, setCor] = useState<string | null>(null);
  const [quantidade, setQuantidade] = useState(1);
  const [aviso, setAviso] = useState<string | null>(null);
  const [adicionado, setAdicionado] = useState(false);

  const adicionarAoCarrinho = useCarrinho((estado) => estado.adicionar);
  const itensNoCarrinho = useCarrinho(selecionarQuantidadeTotal);

  const consulta = useQuery({
    queryKey: ["produto", slug],
    queryFn: () => buscarProduto(slug),
    enabled: Boolean(slug),
    retry: false,
  });

  const configuracoes = useQuery({
    queryKey: ["configuracoes"],
    queryFn: buscarConfiguracoes,
    staleTime: 1000 * 60 * 10,
  });

  const produto = consulta.data;
  const fotos = useMemo(() => (produto ? listarFotos(produto) : []), [produto]);

    useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  useEffect(() => {
    if (!produto) return;
    const loja = configuracoes.data?.nome_loja || "JA Multimarcas";
    document.title = `${produto.name} | ${loja}`;
  }, [produto, configuracoes.data?.nome_loja]);

  useEffect(() => {
    if (!adicionado) return;
    const temporizador = window.setTimeout(() => setAdicionado(false), 2500);
    return () => window.clearTimeout(temporizador);
  }, [adicionado]);

  if (consulta.isLoading) {
    return (
      <main className="min-h-screen bg-fundo">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:py-10">
          <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
            <div className="aspect-square animate-pulse rounded-2xl bg-borda/60" />
            <div className="space-y-4">
              <div className="h-4 w-24 animate-pulse rounded bg-borda/60" />
              <div className="h-10 w-3/4 animate-pulse rounded bg-borda/60" />
              <div className="h-12 w-1/2 animate-pulse rounded bg-borda/60" />
              <div className="h-40 animate-pulse rounded-2xl bg-borda/60" />
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (consulta.isError || !produto) {
    return (
      <main className="min-h-screen bg-fundo">
        <div className="mx-auto max-w-xl px-4 py-20 text-center">
          <h1 className="font-titulo text-3xl font-extrabold text-texto">
            Produto não encontrado
          </h1>
          <p className="mt-2 font-corpo text-texto-secundario">
            Ele pode ter saído da vitrine ou o link está incorreto.
          </p>
          <Link
            to="/produtos"
            className="mt-6 inline-block rounded-full bg-texto px-6 py-3 font-corpo text-sm font-bold text-white transition hover:bg-marca hover:text-texto"
          >
            Ver todos os produtos
          </Link>
        </div>
      </main>
    );
  }

  const cores = produto.available_colors ?? [];
  const tamanhos = produto.available_sizes ?? [];
  const parcelas = produto.installment_options ?? [];

  const tamanhoEscolhido =
    tamanho ?? (tamanhos.length === 1 ? tamanhos[0].name : null);
  const corEscolhida = cor ?? (cores.length === 1 ? cores[0].name : null);

  const melhorParcela = parcelas.length
    ? parcelas.reduce((maior, atual) =>
        atual.numero > maior.numero ? atual : maior
      )
    : null;

  const emPromocao =
    produto.is_on_sale &&
    Number(produto.price) > Number(produto.current_price);
  const percentual = Math.round(produto.discount_percentage);

  

  function validar() {
    const faltando: string[] = [];

    if (tamanhos.length > 0 && !tamanhoEscolhido) faltando.push("o tamanho");
    if (cores.length > 0 && !corEscolhida) faltando.push("a cor");

    if (faltando.length > 0) {
      setAviso(`Escolha ${faltando.join(" e ")} para continuar.`);
      opcoesRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      return false;
    }

    setAviso(null);
    return true;
  }

  function adicionar() {
    if (!produto || !validar()) return;

    adicionarAoCarrinho(
      {
        slug: produto.slug,
        nome: produto.name,
        imagem: fotos[0] ?? null,
        marca: produto.brand?.name ?? null,
        preco: Number(produto.current_price),
        tamanho: tamanhoEscolhido,
        cor: corEscolhida,
        corHex:
          cores.find((item) => item.name.toLowerCase() === corEscolhida?.toLowerCase())
            ?.hex ?? null,
      },
      quantidade
    );

    setAdicionado(true);
  }

  const logoMarca = resolverImagem(produto.brand?.logo);
  

  return (
    <main className="min-h-screen bg-fundo">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:py-10">
        <nav
          aria-label="Você está em"
          className="mb-5 flex flex-wrap items-center gap-1 font-corpo text-xs font-medium text-texto-secundario sm:text-sm"
        >
          <Link to="/" className="transition hover:text-texto">
            Início
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link
            to={`/produtos?category=${produto.category.slug}`}
            className="transition hover:text-texto"
          >
            {produto.category.name}
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="max-w-[14rem] truncate font-semibold text-texto">
            {produto.name}
          </span>
        </nav>

        <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
          <GaleriaProduto
            fotos={fotos}
            nome={produto.name}
            selo={emPromocao && percentual > 0 ? `-${percentual}%` : null}
          />

          <div className="lg:sticky lg:top-24 lg:self-start">
            {produto.brand && (
              <Link
                to={`/produtos?brand=${produto.brand.slug}`}
                className="group inline-flex items-center gap-2"
              >
                {logoMarca && (
                  <img
                    src={logoMarca}
                    alt=""
                    className="h-9 w-9 rounded-lg border border-borda bg-white object-contain p-0.5"
                  />
                )}
                <span className="flex items-center gap-1.5 font-corpo text-xs font-bold uppercase tracking-wider text-texto-secundario transition group-hover:text-texto">
                  <span className="h-3 w-1 rounded-full bg-marca" />
                  {produto.brand.name}
                </span>
              </Link>
            )}

            <h1 className="mt-2 font-titulo text-2xl font-extrabold leading-tight tracking-tight text-texto sm:text-4xl">
              {produto.name}
            </h1>

            <div className="mt-5">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="font-titulo text-4xl font-extrabold leading-none text-texto">
                  {formatarPreco(produto.current_price)}
                </span>

                {emPromocao && (
                  <span className="font-corpo text-base text-texto-secundario line-through">
                    {formatarPreco(produto.price)}
                  </span>
                )}
              </div>

              {emPromocao && produto.promotion_end && (
                <p className="mt-2 inline-block rounded-full bg-marca-suave px-3 py-1 font-corpo text-xs font-bold text-texto ring-1 ring-marca">
                  Promoção válida até {formatarData(produto.promotion_end)}
                </p>
              )}

              {melhorParcela && melhorParcela.numero > 1 && (
                <details className="group mt-3">
                  <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-2 gap-y-1 font-corpo text-sm font-semibold text-texto">
                    <CreditCard className="h-4 w-4 text-marca-escura" />
                    <span>
                      até {melhorParcela.numero}x de{" "}
                      {formatarPreco(melhorParcela.valor)}
                      {melhorParcela.sem_juros ? " sem juros" : ""}
                    </span>
                    <span className="text-xs font-bold text-texto-secundario underline decoration-marca decoration-2 underline-offset-4">
                      ver parcelas
                    </span>
                  </summary>

                  <ul className="mt-2 grid gap-x-12 gap-y-1.5 rounded-xl border border-borda bg-superficie p-4 font-corpo text-sm text-texto sm:grid-cols-2">
                    {parcelas.map((parcela) => (
                      <li
                        key={parcela.numero}
                        className="flex items-center justify-between gap-4 whitespace-nowrap"
                      >
                        <span className="font-bold">{parcela.numero}x</span>
                        <span className="tabular-nums">
                          {formatarPreco(parcela.valor)}
                          {parcela.sem_juros ? " sem juros" : ""}
                        </span>
                      </li>
                    ))}
                  </ul>
                </details>
              )}
            </div>

            <div ref={opcoesRef} className="mt-7 space-y-6">
              {cores.length > 0 && (
                <div>
                  <p className="mb-2 font-titulo text-sm font-extrabold text-texto">
                    Cor:{" "}
                    <span className="font-semibold text-texto-secundario">
                      {corEscolhida ?? "escolha uma"}
                    </span>
                  </p>

                  <div className="flex flex-wrap gap-3">
                    {cores.map((item) => {
                      const ativa =
                        corEscolhida?.toLowerCase() === item.name.toLowerCase();

                      return (
                        <button
                          key={item.name}
                          type="button"
                          title={item.name}
                          aria-label={item.name}
                          aria-pressed={ativa}
                          onClick={() => {
                            setCor(item.name);
                            setAviso(null);
                          }}
                          style={{ backgroundColor: normalizarHex(item.hex) }}
                          className={`h-10 w-10 rounded-full border border-borda transition ${
                            ativa
                              ? "ring-2 ring-marca ring-offset-2"
                              : "hover:ring-2 hover:ring-marca/50 hover:ring-offset-2"
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>
              )}

              {tamanhos.length > 0 && (
                <div>
                  <p className="mb-2 font-titulo text-sm font-extrabold text-texto">
                    Tamanho:{" "}
                    <span className="font-semibold text-texto-secundario">
                      {tamanhoEscolhido ?? "escolha um"}
                    </span>
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {tamanhos.map((item) => {
                      const ativo =
                        tamanhoEscolhido?.toLowerCase() === item.name.toLowerCase();

                      return (
                        <button
                          key={item.name}
                          type="button"
                          aria-pressed={ativo}
                          onClick={() => {
                            setTamanho(item.name);
                            setAviso(null);
                          }}
                          className={`h-11 min-w-12 rounded-lg border px-4 font-corpo text-sm font-bold transition ${
                            ativo
                              ? "border-texto bg-texto text-white"
                              : "border-borda text-texto hover:border-marca"
                          }`}
                        >
                          {item.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {aviso && (
                <p
                  role="alert"
                  className="rounded-xl border border-marca bg-marca-suave px-4 py-3 font-corpo text-sm font-semibold text-texto"
                >
                  {aviso}
                </p>
              )}

              <div>
                <p className="mb-2 font-titulo text-sm font-extrabold text-texto">
                  Quantidade
                </p>

                <div className="inline-flex items-center rounded-full border border-borda">
                  <button
                    type="button"
                    aria-label="Diminuir quantidade"
                    disabled={quantidade <= 1}
                    onClick={() => setQuantidade((atual) => Math.max(1, atual - 1))}
                    className="flex h-11 w-11 items-center justify-center rounded-full text-texto transition hover:bg-marca-suave disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <Minus className="h-4 w-4" />
                  </button>

                  <span className="w-10 text-center font-titulo text-base font-extrabold text-texto">
                    {quantidade}
                  </span>

                  <button
                    type="button"
                    aria-label="Aumentar quantidade"
                    disabled={quantidade >= MAX_QUANTIDADE}
                    onClick={() =>
                      setQuantidade((atual) => Math.min(MAX_QUANTIDADE, atual + 1))
                    }
                    className="flex h-11 w-11 items-center justify-center rounded-full text-texto transition hover:bg-marca-suave disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={adicionar}
                className="flex h-16 flex-1 items-center justify-center gap-2.5 rounded-full bg-texto font-titulo text-lg font-extrabold text-white transition hover:bg-marca hover:text-texto sm:h-14 sm:text-base"
              >
                {adicionado ? (
                  <>
                    <Check className="h-6 w-6 sm:h-5 sm:w-5" />
                    Adicionado
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-6 w-6 sm:h-5 sm:w-5" />
                    Adicionar ao carrinho
                  </>
                )}
              </button>

              {itensNoCarrinho > 0 && (
                <Link
                  to="/carrinho"
                  className="flex h-16 flex-1 animate-aparecer items-center justify-center gap-2.5 rounded-full border-2 border-texto font-titulo text-lg font-extrabold text-texto transition hover:border-marca hover:bg-marca-suave sm:h-14 sm:text-base"
                >
                  <ShoppingCart className="h-6 w-6 sm:h-5 sm:w-5" />
                  Ir para o carrinho
                  <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-marca px-1.5 font-corpo text-sm font-bold text-texto sm:h-6 sm:min-w-6 sm:text-xs">
                    {itensNoCarrinho}
                  </span>
                </Link>
              )}
            </div>

            
          </div>
        </div>

        <section className="mt-12 grid gap-8 border-t border-borda pt-8 lg:grid-cols-[2fr_1fr]">
          {produto.description.trim() && (
            <div>
              <h2 className="font-titulo text-xl font-extrabold text-texto sm:text-2xl">
                Descrição
              </h2>
              <p className="mt-3 whitespace-pre-line font-corpo text-base leading-relaxed text-texto-secundario">
                {produto.description}
              </p>
            </div>
          )}

          <div>
            <h2 className="font-titulo text-xl font-extrabold text-texto sm:text-2xl">
              Detalhes
            </h2>

            <dl className="mt-3 divide-y divide-borda rounded-2xl border border-borda font-corpo text-sm">
              <div className="flex justify-between gap-4 px-4 py-3">
                <dt className="text-texto-secundario">Categoria</dt>
                <dd className="font-semibold text-texto">{produto.category.name}</dd>
              </div>

              {produto.productype && (
                <div className="flex justify-between gap-4 px-4 py-3">
                  <dt className="text-texto-secundario">Tipo</dt>
                  <dd className="font-semibold text-texto">{produto.productype.name}</dd>
                </div>
              )}

              {produto.brand && (
                <div className="flex justify-between gap-4 px-4 py-3">
                  <dt className="text-texto-secundario">Marca</dt>
                  <dd className="font-semibold text-texto">{produto.brand.name}</dd>
                </div>
              )}
            </dl>
          </div>
        </section>
      </div>

      <SecaoProdutos
        chave={`relacionados-${produto.slug}`}
        titulo="Você também pode gostar"
        subtitulo={`Mais opções em ${produto.category.name}.`}
        linkVerTodos={`/produtos?category=${produto.category.slug}`}
        fundo="suave"
        buscar={async () => {
          const { results } = await buscarProdutos({
            category: produto.category.slug,
            page_size: 9,
          });

          return results.filter((item) => item.slug !== produto.slug).slice(0, 8);
        }}
      />
    </main>
  );
}
export default function DetalheProduto() {
  const { slug = "" } = useParams();

  return <ConteudoProduto key={slug} slug={slug} />;
}