import { useState, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQueries, useQuery } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import {
  CalendarDays,
  Check,
  CreditCard,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Store,
  Tag,
  Trash2,
  Truck,
} from "lucide-react";
import { buscarConfiguracoes, buscarProduto } from "../servicos/catalogo";
import type { ConfiguracoesLoja } from "../tipos/catalogo";
import { useCarrinho, type ItemCarrinho } from "../estados/carrinho";
import { usePedido, type AreaEntrega } from "../estados/pedido";
import { formatarPreco } from "../utilitarios/formatarPreco";
import { useTituloPagina } from "../utilitarios/useTituloPagina";

const CIDADE_LOJA = "Sebastião da Boa Vista";

interface Situacao {
  item: ItemCarrinho;
  precoAtual: number;
  precoOriginal: number;
  emPromocao: boolean;
  mudou: boolean;
  indisponivel: boolean;
  motivo: string | null;
  carregando: boolean;
  corHex: string | null;
}

function Bloco({
  id,
  titulo,
  subtitulo,
  children,
}: {
  id?: string;
  titulo: string;
  subtitulo?: string;
  children: ReactNode;
}) {
  return (
    <section id={id}>
      <h2 className="font-titulo text-xl font-extrabold tracking-tight text-texto sm:text-2xl">
        {titulo}
      </h2>
      {subtitulo && (
        <p className="mt-1 font-corpo text-sm text-texto-secundario">
          {subtitulo}
        </p>
      )}
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Campo({
  id,
  rotulo,
  valor,
  aoMudar,
  erro,
  placeholder,
  maxLength,
  className = "",
}: {
  id: string;
  rotulo: string;
  valor: string;
  aoMudar: (valor: string) => void;
  erro?: boolean;
  placeholder?: string;
  maxLength?: number;
  className?: string;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1 block font-corpo text-xs font-bold text-texto">
        {rotulo}
      </span>
      <input
        id={id}
        value={valor}
        onChange={(evento) => aoMudar(evento.target.value)}
        placeholder={placeholder}
        maxLength={maxLength}
        className={`h-11 w-full rounded-lg border bg-fundo px-3 font-corpo text-sm text-texto outline-none transition focus:border-marca ${
          erro ? "border-marca ring-2 ring-marca/40" : "border-borda"
        }`}
      />
    </label>
  );
}

function OpcaoRecebimento({
  ativa,
  aoClicar,
  icone,
  titulo,
  children,
}: {
  ativa: boolean;
  aoClicar: () => void;
  icone: typeof Store;
  titulo: string;
  children?: ReactNode;
}) {
  const Icone = icone;

  return (
    <button
      type="button"
      role="radio"
      aria-checked={ativa}
      onClick={aoClicar}
      className={`flex w-full flex-col gap-1.5 rounded-2xl border-2 p-4 text-left transition ${
        ativa
          ? "border-marca bg-marca-suave"
          : "border-borda hover:border-marca/60"
      }`}
    >
      <span className="flex items-center gap-2 font-titulo text-base font-extrabold text-texto">
        <Icone className="h-5 w-5 text-marca-escura" />
        {titulo}
      </span>
      {children}
    </button>
  );
}

function igual(a: string, b: string) {
  return a.toLowerCase() === b.toLowerCase();
}

function arredondar(valor: number) {
  return Math.round(valor * 100) / 100;
}

function dataLocal(dias = 0) {
  const data = new Date();
  data.setDate(data.getDate() + dias);

  const dois = (numero: number) => String(numero).padStart(2, "0");
  return `${data.getFullYear()}-${dois(data.getMonth() + 1)}-${dois(data.getDate())}`;
}

function formatarDia(iso: string) {
  const [ano, mes, dia] = iso.split("-").map(Number);

  return new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(ano, mes - 1, dia));
}

function calcularParcelas(total: number, config?: ConfiguracoesLoja) {
  if (!config || total <= 0) return [];

  const maximo = Math.max(1, config.maximo_parcelas);
  const minimo = Number(config.valor_minimo_parcela);
  const porValor = minimo > 0 ? Math.floor(total / minimo) : maximo;
  const quantidade = Math.max(1, Math.min(maximo, porValor));

  return Array.from({ length: quantidade }, (_, indice) => ({
    numero: indice + 1,
    valor: total / (indice + 1),
  }));
}

function irParaCampo(id: string) {
  const elemento = document.getElementById(id);
  if (!elemento) return;

  elemento.scrollIntoView({ behavior: "smooth", block: "center" });
  window.setTimeout(() => elemento.focus?.({ preventScroll: true }), 350);
}

export default function Carrinho() {
  const navigate = useNavigate();
  useTituloPagina("Carrinho");
  const itens = useCarrinho((estado) => estado.itens);
  const alterarQuantidade = useCarrinho((estado) => estado.alterarQuantidade);
  const atualizarPrecos = useCarrinho((estado) => estado.atualizarPrecos);
  const remover = useCarrinho((estado) => estado.remover);
  const removerVarios = useCarrinho((estado) => estado.removerVarios);
  const limpar = useCarrinho((estado) => estado.limpar);

  const nome = usePedido((estado) => estado.nome);
  const modo = usePedido((estado) => estado.modo);
  const areaEntrega = usePedido((estado) => estado.areaEntrega);
  const diaSalvo = usePedido((estado) => estado.diaRetirada);
  const entrega = usePedido((estado) => estado.entrega);
  const pagamentoSalvo = usePedido((estado) => estado.pagamento);
  const definirNome = usePedido((estado) => estado.definirNome);
  const definirModo = usePedido((estado) => estado.definirModo);
  const definirAreaEntrega = usePedido((estado) => estado.definirAreaEntrega);
  const definirDiaRetirada = usePedido((estado) => estado.definirDiaRetirada);
  const atualizarEntrega = usePedido((estado) => estado.atualizarEntrega);
  const definirPagamento = usePedido((estado) => estado.definirPagamento);

  const [erros, setErros] = useState<string[]>([]);
  const [confirmacao, setConfirmacao] = useState<{
    url: string;
    texto: string;
  } | null>(null);

  const configuracoes = useQuery({
    queryKey: ["configuracoes"],
    queryFn: buscarConfiguracoes,
    staleTime: 1000 * 60 * 10,
  });

  const slugs = Array.from(new Set(itens.map((item) => item.slug)));

  const consultas = useQueries({
    queries: slugs.map((slug) => ({
      queryKey: ["produto", slug],
      queryFn: () => buscarProduto(slug),
      staleTime: 0,
      refetchOnMount: "always" as const,
      retry: false,
    })),
  });

  const situacoes: Situacao[] = itens.map((item) => {
    const consulta = consultas[slugs.indexOf(item.slug)];
    const atual = consulta?.data;
    const hexSalvo = item.corHex ?? null;

    if (
      consulta?.isError &&
      isAxiosError(consulta.error) &&
      consulta.error.response?.status === 404
    ) {
      return {
        item,
        precoAtual: item.preco,
        precoOriginal: item.preco,
        emPromocao: false,
        mudou: false,
        indisponivel: true,
        motivo: "Este produto não está mais disponível.",
        carregando: false,
        corHex: hexSalvo,
      };
    }

    if (!atual) {
      return {
        item,
        precoAtual: item.preco,
        precoOriginal: item.preco,
        emPromocao: false,
        mudou: false,
        indisponivel: false,
        motivo: null,
        carregando: Boolean(consulta?.isLoading),
        corHex: hexSalvo,
      };
    }

    const tamanho = item.tamanho;
    const cor = item.cor;
    let motivo: string | null = null;

    if (tamanho && !atual.available_sizes.some((t) => igual(t.name, tamanho))) {
      motivo = `O tamanho ${tamanho} não está mais disponível.`;
    } else if (cor && !atual.available_colors.some((c) => igual(c.name, cor))) {
      motivo = `A cor ${cor} não está mais disponível.`;
    }

    const precoAtual = Number(atual.current_price);
    const precoOriginal = Number(atual.price);
    const corAtual = cor
      ? atual.available_colors.find((c) => igual(c.name, cor))
      : undefined;

    return {
      item,
      precoAtual,
      precoOriginal,
      emPromocao: atual.is_on_sale && precoOriginal > precoAtual,
      mudou: precoAtual !== item.preco,
      indisponivel: motivo !== null,
      motivo,
      carregando: false,
      corHex: corAtual?.hex ?? hexSalvo,
    };
  });

  const config = configuracoes.data;
  const retirada = Boolean(config?.retirada_habilitada);
  const entregaAtiva = Boolean(config?.entrega_habilitada);
  const formasPagamento = config?.formas_pagamento ?? [];

  const modoAtual =
    modo === "retirada" && retirada
      ? "retirada"
      : modo === "entrega" && entregaAtiva
        ? "entrega"
        : retirada
          ? "retirada"
          : entregaAtiva
            ? "entrega"
            : null;

  const pagamento =
    pagamentoSalvo && formasPagamento.includes(pagamentoSalvo)
      ? pagamentoSalvo
      : null;

  const hoje = dataLocal();
  const amanha = dataLocal(1);
  const diaRetirada = diaSalvo && diaSalvo >= hoje ? diaSalvo : null;

  const numeroWhatsapp = (config?.whatsapp_pedidos ?? "").replace(/\D/g, "");

  const disponiveis = situacoes.filter((situacao) => !situacao.indisponivel);
  const totalUnidades = disponiveis.reduce(
    (total, { item }) => total + item.quantidade,
    0
  );
  const totalValor = arredondar(
    disponiveis.reduce(
      (total, situacao) => total + situacao.precoAtual * situacao.item.quantidade,
      0
    )
  );
  const totalOriginal = arredondar(
    disponiveis.reduce(
      (total, situacao) =>
        total + situacao.precoOriginal * situacao.item.quantidade,
      0
    )
  );
  const economiaTotal = arredondar(
    disponiveis.reduce(
      (total, situacao) =>
        situacao.emPromocao
          ? total +
            (situacao.precoOriginal - situacao.precoAtual) *
              situacao.item.quantidade
          : total,
      0
    )
  );

  const temIndisponivel = situacoes.some((situacao) => situacao.indisponivel);
  const verificando = situacoes.some((situacao) => situacao.carregando);
  const mudancas = situacoes.filter(
    (situacao) => situacao.mudou && !situacao.indisponivel
  );
  const precisaAtualizar = mudancas.length > 0 || temIndisponivel;

  const parcelas = calcularParcelas(totalValor, config);
  const aceitaCredito = formasPagamento.some((forma) => /cr[eé]dito/i.test(forma));
  const melhorParcela = parcelas[parcelas.length - 1];

  function atualizarCarrinho() {
    const precos: Record<string, number> = {};

    situacoes.forEach((situacao) => {
      if (situacao.mudou && !situacao.indisponivel) {
        precos[situacao.item.slug] = situacao.precoAtual;
      }
    });

    atualizarPrecos(precos);
    removerVarios(
      situacoes
        .filter((situacao) => situacao.indisponivel)
        .map((situacao) => situacao.item.id)
    );
  }

  function enviarPedido() {
    if (temIndisponivel || verificando || !numeroWhatsapp) return;

    const problemas: string[] = [];

    if (modoAtual === "retirada" && !diaRetirada) problemas.push("campo-dia");

    if (modoAtual === "entrega") {
      if (areaEntrega === "outro") {
        if (!entrega.cidade.trim()) problemas.push("campo-cidade");
        if (!entrega.uf.trim()) problemas.push("campo-uf");
      }
      if (!entrega.rua.trim()) problemas.push("campo-rua");
    }

    if (formasPagamento.length > 0 && !pagamento) problemas.push("bloco-pagamento");
    if (!nome.trim()) problemas.push("campo-nome");

    setErros(problemas);

    if (problemas.length > 0) {
      irParaCampo(problemas[0]);
      return;
    }

    const linhas: string[] = [
      config?.mensagem_inicial_pedido?.trim() ||
        "Olá! Gostaria de fazer um pedido:",
      "",
      `*Cliente:* ${nome.trim()}`,
      "",
      "*Itens*",
    ];

    disponiveis.forEach(({ item, precoAtual }, indice) => {
      const variacao = [
        item.tamanho ? `Tam. ${item.tamanho}` : null,
        item.cor ? `Cor ${item.cor}` : null,
      ]
        .filter(Boolean)
        .join(" · ");

      linhas.push(
        `${indice + 1}. ${item.nome}${variacao ? ` (${variacao})` : ""} — ${
          item.quantidade
        }x ${formatarPreco(precoAtual)} = ${formatarPreco(
          precoAtual * item.quantidade
        )}`
      );
    });

    linhas.push("", `*Total:* ${formatarPreco(totalValor)}`);

    if (economiaTotal > 0) {
      linhas.push(`Economia nas promoções: ${formatarPreco(economiaTotal)}`);
    }

    linhas.push("");

    let textoPreparo = "A loja vai separar o seu pedido e confirmar pelo WhatsApp.";

    if (modoAtual === "retirada" && diaRetirada) {
      linhas.push(
        "*Recebimento:* Retirada na loja",
        `Dia para retirar: ${formatarDia(diaRetirada)}`
      );
      textoPreparo = `A loja vai separar o seu pedido e confirmar pelo WhatsApp quando estiver pronto para retirada em ${formatarDia(
        diaRetirada
      )}.`;
    }

    if (modoAtual === "entrega") {
      if (areaEntrega === "local") {
        linhas.push(`*Recebimento:* Entrega em ${CIDADE_LOJA}`);
      } else {
        linhas.push(
          "*Recebimento:* Entrega em outro município",
          `Cidade/UF: ${entrega.cidade.trim()}/${entrega.uf.trim().toUpperCase()}`
        );
        if (entrega.bairro.trim()) linhas.push(`Bairro: ${entrega.bairro.trim()}`);
      }

      linhas.push(`Endereço: ${entrega.rua.trim()}`);
      if (entrega.complemento.trim()) {
        linhas.push(`Complemento: ${entrega.complemento.trim()}`);
      }

      textoPreparo =
        "A loja vai separar o seu pedido e confirmar pelo WhatsApp quando estiver pronto para entrega.";
    }

    if (pagamento) linhas.push("", `*Pagamento:* ${pagamento}`);

    const numero =
      numeroWhatsapp.length <= 11 ? `55${numeroWhatsapp}` : numeroWhatsapp;
    const url = `https://wa.me/${numero}?text=${encodeURIComponent(linhas.join("\n"))}`;

    window.open(url, "_blank", "noopener,noreferrer");
    setConfirmacao({ url, texto: textoPreparo });
  }

  function concluir() {
    limpar();
    setConfirmacao(null);
    setErros([]);
    navigate("/");
  }

  if (itens.length === 0) {
    return (
      <main className="min-h-screen bg-fundo">
        <div className="mx-auto max-w-xl px-4 py-20 text-center">
          <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-marca-suave">
            <ShoppingBag className="h-9 w-9 text-marca-escura" />
          </span>

          <h1 className="mt-6 font-titulo text-3xl font-extrabold tracking-tight text-texto">
            Seu carrinho está vazio
          </h1>
          <p className="mt-2 font-corpo text-texto-secundario">
            Escolha seus produtos e eles aparecem aqui.
          </p>

          <Link
            to="/produtos"
            className="mt-6 inline-block rounded-full bg-texto px-7 py-3.5 font-titulo text-base font-extrabold text-white transition hover:bg-marca hover:text-texto"
          >
            Ver produtos
          </Link>
        </div>
      </main>
    );
  }

  const botaoPasso =
    "flex h-9 w-9 items-center justify-center rounded-full text-texto transition hover:bg-marca-suave disabled:cursor-not-allowed disabled:opacity-30";

  const botaoEnviar = (
    <button
      type="button"
      onClick={enviarPedido}
      disabled={!numeroWhatsapp || verificando || temIndisponivel}
      className="flex h-16 w-full items-center justify-center gap-2.5 rounded-full bg-marca font-titulo text-lg font-extrabold text-texto transition hover:bg-marca-escura disabled:cursor-not-allowed disabled:opacity-50 sm:h-14 sm:text-base"
    >
      <MessageCircle className="h-6 w-6 sm:h-5 sm:w-5" />
      {verificando ? "Verificando preços..." : "Enviar pedido pelo WhatsApp"}
    </button>
  );

  const atalhoDia = (rotulo: string, dia: string) => {
    const ativo = diaRetirada === dia;

    return (
      <button
        type="button"
        onClick={() => definirDiaRetirada(dia)}
        aria-pressed={ativo}
        className={`h-11 rounded-full border-2 px-5 font-corpo text-sm font-bold transition ${
          ativo
            ? "border-marca bg-marca-suave text-texto"
            : erros.includes("campo-dia")
              ? "border-marca/60 text-texto"
              : "border-borda text-texto hover:border-marca/60"
        }`}
      >
        {rotulo}
      </button>
    );
  };

  const opcaoArea = (valor: AreaEntrega, rotulo: string) => {
    const ativa = areaEntrega === valor;

    return (
      <button
        type="button"
        role="radio"
        aria-checked={ativa}
        onClick={() => definirAreaEntrega(valor)}
        className={`min-h-11 rounded-full border-2 px-5 py-2 text-left font-corpo text-sm font-bold transition ${
          ativa
            ? "border-marca bg-marca-suave text-texto"
            : "border-borda text-texto hover:border-marca/60"
        }`}
      >
        {rotulo}
      </button>
    );
  };

  return (
    <main className="min-h-screen bg-fundo">
      <div className="mx-auto max-w-6xl px-4 pb-32 pt-6 sm:pt-10 lg:pb-10">
        <div className="mb-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="font-titulo text-3xl font-extrabold tracking-tight text-texto sm:text-4xl">
                Carrinho
              </h1>
              <p className="mt-1 font-corpo text-sm font-medium text-texto-secundario">
                {totalUnidades} {totalUnidades === 1 ? "item" : "itens"}
              </p>
            </div>

            <button
              type="button"
              onClick={limpar}
              className="flex items-center gap-1.5 font-corpo text-sm font-bold text-texto underline decoration-marca decoration-2 underline-offset-4"
            >
              <Trash2 className="h-4 w-4" />
              Limpar carrinho
            </button>
          </div>

          <p className="mt-4 rounded-xl bg-marca-suave px-4 py-3 font-corpo text-sm font-medium text-texto">
            Monte seu pedido aqui. A loja separa os produtos e confirma pelo
            WhatsApp quando estiver pronto, para retirada no dia ou para entrega.
          </p>

          {economiaTotal > 0 && (
            <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-texto px-4 py-2 font-corpo text-sm font-bold text-white ring-1 ring-marca">
              <Tag className="h-4 w-4 text-marca" />
              Você está economizando{" "}
              <span className="text-marca">{formatarPreco(economiaTotal)}</span>{" "}
              em promoções
            </p>
          )}
        </div>

        <div className="grid gap-8 lg:grid-cols-[1fr_22rem] lg:items-start lg:gap-10">
          <div className="space-y-10">
            {precisaAtualizar && (
              <div
                role="alert"
                className="rounded-2xl border border-marca bg-marca-suave p-4"
              >
                <p className="font-titulo text-base font-extrabold text-texto">
                  Seu carrinho tem mudanças
                </p>

                <ul className="mt-2 space-y-1 font-corpo text-sm text-texto">
                  {mudancas.map(({ item, precoAtual }) => (
                    <li key={item.id}>
                      <strong className="font-bold">{item.nome}:</strong> o preço
                      mudou de {formatarPreco(item.preco)} para{" "}
                      {formatarPreco(precoAtual)}.
                    </li>
                  ))}

                  {situacoes
                    .filter((situacao) => situacao.indisponivel)
                    .map(({ item, motivo }) => (
                      <li key={item.id}>
                        <strong className="font-bold">{item.nome}:</strong>{" "}
                        {motivo} Ele será removido ao atualizar.
                      </li>
                    ))}
                </ul>

                <button
                  type="button"
                  onClick={atualizarCarrinho}
                  className="mt-3 h-10 rounded-full bg-texto px-5 font-corpo text-sm font-bold text-white transition hover:bg-marca hover:text-texto"
                >
                  Atualizar carrinho
                </button>
              </div>
            )}

            <ul className="space-y-3">
              {situacoes.map((situacao) => {
                const {
                  item,
                  precoAtual,
                  precoOriginal,
                  emPromocao,
                  indisponivel,
                  corHex,
                } = situacao;

                const economiaItem = arredondar(
                  (precoOriginal - precoAtual) * item.quantidade
                );

                return (
                  <li
                    key={item.id}
                    className={`flex gap-3 rounded-2xl border border-borda p-3 sm:gap-4 sm:p-4 ${
                      indisponivel ? "opacity-60" : ""
                    }`}
                  >
                    <Link
                      to={`/produtos/${item.slug}`}
                      className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-superficie sm:h-28 sm:w-28"
                    >
                      {item.imagem ? (
                        <img
                          src={item.imagem}
                          alt={item.nome}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="flex h-full items-center justify-center font-corpo text-xs text-texto-secundario">
                          Sem imagem
                        </span>
                      )}
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col">
                      {item.marca && (
                        <p className="flex items-center gap-1.5 font-corpo text-[11px] font-bold uppercase tracking-wider text-texto-secundario">
                          <span className="h-3 w-1 rounded-full bg-marca" />
                          {item.marca}
                        </p>
                      )}

                      <Link
                        to={`/produtos/${item.slug}`}
                        className="line-clamp-2 font-titulo text-sm font-bold leading-snug text-texto hover:underline hover:decoration-marca hover:decoration-2 hover:underline-offset-4 sm:text-base"
                      >
                        {item.nome}
                      </Link>

                      {(item.tamanho || item.cor) && (
                        <div className="mt-1 flex items-center gap-2.5 font-corpo text-xs font-semibold text-texto">
                          {item.tamanho && (
                            <span className="rounded-md border border-borda px-2 py-0.5">
                              Tam. {item.tamanho}
                            </span>
                          )}

                          {item.cor &&
                            (corHex ? (
                              <span
                                title={item.cor}
                                className="flex items-center"
                              >
                                <span className="sr-only">Cor {item.cor}</span>
                                <span
                                  aria-hidden
                                  style={{
                                    backgroundColor: corHex.startsWith("#")
                                      ? corHex
                                      : `#${corHex}`,
                                  }}
                                  className="block h-5 w-5 rounded-full border border-borda ring-1 ring-marca/60 ring-offset-1"
                                />
                              </span>
                            ) : (
                              <span className="text-texto-secundario">
                                Cor {item.cor}
                              </span>
                            ))}
                        </div>
                      )}

                      {indisponivel && (
                        <span className="mt-1 w-fit rounded-full bg-texto px-2.5 py-0.5 font-corpo text-[11px] font-bold text-white">
                          Indisponível
                        </span>
                      )}

                      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2">
                        <div className="inline-flex items-center rounded-full border border-borda">
                          <button
                            type="button"
                            aria-label="Diminuir quantidade"
                            disabled={indisponivel || item.quantidade <= 1}
                            onClick={() =>
                              alterarQuantidade(item.id, item.quantidade - 1)
                            }
                            className={botaoPasso}
                          >
                            <Minus className="h-4 w-4" />
                          </button>

                          <span className="w-8 text-center font-titulo text-sm font-extrabold text-texto">
                            {item.quantidade}
                          </span>

                          <button
                            type="button"
                            aria-label="Aumentar quantidade"
                            disabled={indisponivel}
                            onClick={() =>
                              alterarQuantidade(item.id, item.quantidade + 1)
                            }
                            className={botaoPasso}
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="flex flex-col items-end">
                            <p className="font-titulo text-lg font-extrabold leading-tight text-texto">
                              {formatarPreco(precoAtual * item.quantidade)}
                            </p>

                            {emPromocao ? (
                              <>
                                <p className="font-corpo text-[11px] text-texto-secundario line-through">
                                  {formatarPreco(precoOriginal * item.quantidade)}
                                </p>
                                {economiaItem > 0 && (
                                  <span className="mt-0.5 rounded-full bg-texto px-2 py-0.5 font-corpo text-[10px] font-bold text-white ring-1 ring-marca">
                                    Economia {formatarPreco(economiaItem)}
                                  </span>
                                )}
                              </>
                            ) : (
                              item.quantidade > 1 && (
                                <p className="font-corpo text-[11px] text-texto-secundario">
                                  {formatarPreco(precoAtual)} cada
                                </p>
                              )
                            )}
                          </div>

                          <button
                            type="button"
                            aria-label={`Remover ${item.nome}`}
                            onClick={() => remover(item.id)}
                            className="flex h-9 w-9 items-center justify-center rounded-full text-texto-secundario transition hover:bg-marca-suave hover:text-texto"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            {(retirada || entregaAtiva) && (
              <Bloco
                titulo="Como você quer receber?"
                subtitulo="Essas informações vão no pedido para a loja preparar do jeito certo."
              >
                <div role="radiogroup" className="grid gap-3 sm:grid-cols-2">
                  {retirada && (
                    <OpcaoRecebimento
                      ativa={modoAtual === "retirada"}
                      aoClicar={() => definirModo("retirada")}
                      icone={Store}
                      titulo="Retirar na loja"
                    >
                      {config?.instrucoes_retirada && (
                        <span className="font-corpo text-sm text-texto-secundario">
                          {config.instrucoes_retirada}
                        </span>
                      )}
                      {config?.endereco && (
                        <span className="font-corpo text-sm font-semibold text-texto">
                          {config.endereco}
                        </span>
                      )}
                      {config?.horario_atendimento && (
                        <span className="font-corpo text-xs text-texto-secundario">
                          {config.horario_atendimento}
                        </span>
                      )}
                    </OpcaoRecebimento>
                  )}

                  {entregaAtiva && (
                    <OpcaoRecebimento
                      ativa={modoAtual === "entrega"}
                      aoClicar={() => definirModo("entrega")}
                      icone={Truck}
                      titulo="Receber por entrega"
                    >
                      <span className="font-corpo text-sm text-texto-secundario">
                        {config?.observacoes_entrega ||
                          "Informe o endereço de entrega abaixo."}
                      </span>
                    </OpcaoRecebimento>
                  )}
                </div>

                {modoAtual === "retirada" && (
                  <div className="mt-4 animate-aparecer rounded-2xl border border-borda bg-superficie p-4">
                    <p className="flex items-center gap-2 font-corpo text-sm font-semibold text-texto">
                      <CalendarDays className="h-4 w-4 text-marca-escura" />
                      Em que dia você pode retirar?
                    </p>
                    <p className="mb-3 mt-0.5 font-corpo text-xs text-texto-secundario">
                      A loja separa o pedido e confirma pelo WhatsApp quando
                      estiver pronto.
                    </p>

                    <div className="flex flex-wrap items-center gap-2">
                      {atalhoDia("Hoje", hoje)}
                      {atalhoDia("Amanhã", amanha)}

                      <input
                        id="campo-dia"
                        type="date"
                        min={hoje}
                        value={diaRetirada ?? ""}
                        onChange={(evento) =>
                          definirDiaRetirada(evento.target.value || null)
                        }
                        aria-label="Escolher outro dia"
                        className={`h-11 rounded-lg border bg-fundo px-3 font-corpo text-sm text-texto outline-none transition focus:border-marca ${
                          erros.includes("campo-dia")
                            ? "border-marca ring-2 ring-marca/40"
                            : "border-borda"
                        }`}
                      />
                    </div>

                    {diaRetirada && (
                      <p className="mt-3 font-corpo text-sm font-bold capitalize text-texto">
                        Retirada em {formatarDia(diaRetirada)}
                      </p>
                    )}

                    {config?.horario_atendimento && (
                      <p className="mt-1 font-corpo text-xs text-texto-secundario">
                        Horário de atendimento: {config.horario_atendimento}
                      </p>
                    )}
                  </div>
                )}

                {modoAtual === "entrega" && (
                  <div className="mt-4 animate-aparecer rounded-2xl border border-borda bg-superficie p-4">
                    <p className="font-corpo text-sm font-semibold text-texto">
                      Para onde entregamos?
                    </p>

                    <div role="radiogroup" className="mb-4 mt-2 flex flex-wrap gap-2">
                      {opcaoArea("local", `Moro em ${CIDADE_LOJA}`)}
                      {opcaoArea("outro", "Moro em outro município")}
                    </div>

                    {areaEntrega === "local" ? (
                      <>
                        <p className="mb-3 font-corpo text-xs text-texto-secundario">
                          Entrega em {CIDADE_LOJA}: informe só a rua e o número
                          da casa.
                        </p>

                        <div className="grid gap-3 sm:grid-cols-2">
                          <Campo
                            id="campo-rua"
                            rotulo="Rua e número"
                            valor={entrega.rua}
                            aoMudar={(valor) => atualizarEntrega("rua", valor)}
                            erro={erros.includes("campo-rua")}
                          />
                          <Campo
                            id="campo-complemento"
                            rotulo="Ponto de referência (opcional)"
                            valor={entrega.complemento}
                            aoMudar={(valor) =>
                              atualizarEntrega("complemento", valor)
                            }
                          />
                        </div>
                      </>
                    ) : (
                      <>
                        <p className="mb-3 font-corpo text-xs text-texto-secundario">
                          Informe a cidade e o estado. A loja confirma os
                          detalhes da entrega com você no WhatsApp.
                        </p>

                        <div className="grid gap-3 sm:grid-cols-6">
                          <Campo
                            id="campo-cidade"
                            className="sm:col-span-4"
                            rotulo="Cidade"
                            valor={entrega.cidade}
                            aoMudar={(valor) => atualizarEntrega("cidade", valor)}
                            erro={erros.includes("campo-cidade")}
                          />
                          <Campo
                            id="campo-uf"
                            className="sm:col-span-2"
                            rotulo="UF"
                            valor={entrega.uf}
                            maxLength={2}
                            placeholder="Ex.: PA"
                            aoMudar={(valor) => atualizarEntrega("uf", valor)}
                            erro={erros.includes("campo-uf")}
                          />
                          <Campo
                            id="campo-rua"
                            className="sm:col-span-6"
                            rotulo="Rua e número"
                            valor={entrega.rua}
                            aoMudar={(valor) => atualizarEntrega("rua", valor)}
                            erro={erros.includes("campo-rua")}
                          />
                          <Campo
                            id="campo-bairro"
                            className="sm:col-span-3"
                            rotulo="Bairro"
                            valor={entrega.bairro}
                            aoMudar={(valor) => atualizarEntrega("bairro", valor)}
                          />
                          <Campo
                            id="campo-complemento"
                            className="sm:col-span-3"
                            rotulo="Complemento ou referência"
                            valor={entrega.complemento}
                            aoMudar={(valor) =>
                              atualizarEntrega("complemento", valor)
                            }
                          />
                        </div>
                      </>
                    )}
                  </div>
                )}
              </Bloco>
            )}

            {formasPagamento.length > 0 && (
              <Bloco id="bloco-pagamento" titulo="Forma de pagamento">
                <div role="radiogroup" className="flex flex-wrap gap-2">
                  {formasPagamento.map((forma) => {
                    const ativa = pagamento === forma;

                    return (
                      <button
                        key={forma}
                        type="button"
                        role="radio"
                        aria-checked={ativa}
                        onClick={() => definirPagamento(forma)}
                        className={`flex h-11 items-center gap-2 rounded-full border-2 px-5 font-corpo text-sm font-bold transition ${
                          ativa
                            ? "border-marca bg-marca-suave text-texto"
                            : erros.includes("bloco-pagamento")
                              ? "border-marca/60 text-texto"
                              : "border-borda text-texto hover:border-marca/60"
                        }`}
                      >
                        <CreditCard className="h-4 w-4 text-marca-escura" />
                        {forma}
                      </button>
                    );
                  })}
                </div>

                {config?.observacoes_pagamento && (
                  <p className="mt-3 font-corpo text-sm text-texto-secundario">
                    {config.observacoes_pagamento}
                  </p>
                )}
              </Bloco>
            )}

            <Bloco titulo="Seus dados">
              <Campo
                id="campo-nome"
                rotulo="Seu nome"
                valor={nome}
                aoMudar={definirNome}
                placeholder="Como podemos te chamar?"
                erro={erros.includes("campo-nome")}
                className="sm:max-w-sm"
              />
            </Bloco>
          </div>

          <aside className="rounded-2xl border border-borda bg-superficie p-5 lg:sticky lg:top-24">
            <h2 className="font-titulo text-xl font-extrabold text-texto">
              Resumo do pedido
            </h2>

            <dl className="mt-4 space-y-2 font-corpo text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-texto-secundario">
                  {economiaTotal > 0 ? "Valor original" : "Produtos"} (
                  {totalUnidades})
                </dt>
                <dd
                  className={`font-semibold ${
                    economiaTotal > 0
                      ? "text-texto-secundario line-through"
                      : "text-texto"
                  }`}
                >
                  {formatarPreco(totalOriginal)}
                </dd>
              </div>

              {economiaTotal > 0 && (
                <div className="flex justify-between gap-4">
                  <dt className="text-texto-secundario">Desconto das promoções</dt>
                  <dd className="font-bold text-texto">
                    − {formatarPreco(economiaTotal)}
                  </dd>
                </div>
              )}
            </dl>

            <div className="mt-4 flex items-baseline justify-between gap-4 border-t border-borda pt-4">
              <span className="font-titulo text-base font-extrabold text-texto">
                Total
              </span>
              <span className="font-titulo text-3xl font-extrabold leading-none text-texto">
                {formatarPreco(totalValor)}
              </span>
            </div>

            {economiaTotal > 0 && (
              <p className="mt-3 flex items-center justify-center gap-2 rounded-xl bg-texto px-3 py-2.5 text-center font-corpo text-sm font-bold text-white ring-1 ring-marca">
                <Tag className="h-4 w-4 shrink-0 text-marca" />
                Você economiza {formatarPreco(economiaTotal)}
              </p>
            )}

            {aceitaCredito && parcelas.length > 1 && melhorParcela && (
              <details className="mt-4">
                <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-2 gap-y-1 font-corpo text-sm font-semibold text-texto">
                  <CreditCard className="h-4 w-4 shrink-0 text-marca-escura" />
                  <span>
                    Crédito em até {melhorParcela.numero}x de{" "}
                    {formatarPreco(melhorParcela.valor)}
                    {config?.parcelamento_sem_juros ? " sem juros" : ""}
                  </span>
                  <span className="text-xs font-bold text-texto-secundario underline decoration-marca decoration-2 underline-offset-4">
                    ver parcelas
                  </span>
                </summary>

                <ul className="mt-2 grid gap-y-1.5 rounded-xl border border-borda bg-fundo p-3 font-corpo text-sm text-texto">
                  {parcelas.map((parcela) => (
                    <li
                      key={parcela.numero}
                      className="flex items-center justify-between gap-4 whitespace-nowrap"
                    >
                      <span className="font-bold">{parcela.numero}x</span>
                      <span className="tabular-nums">
                        {formatarPreco(parcela.valor)}
                      </span>
                    </li>
                  ))}
                </ul>
              </details>
            )}

            <p className="mt-4 font-corpo text-xs text-texto-secundario">
              Este pedido não gera cobrança no site: a loja separa os produtos e
              confirma pelo WhatsApp quando estiver pronto.
            </p>

            {erros.length > 0 && (
              <p
                role="alert"
                className="mt-4 rounded-xl border border-marca bg-marca-suave px-4 py-3 font-corpo text-sm font-semibold text-texto"
              >
                Preencha os campos destacados para enviar o pedido.
              </p>
            )}

            {temIndisponivel && (
              <p className="mt-4 rounded-xl border border-borda bg-fundo px-4 py-3 font-corpo text-sm font-semibold text-texto">
                Atualize o carrinho para remover os itens indisponíveis.
              </p>
            )}

            <div className="mt-5 hidden lg:block">{botaoEnviar}</div>

            {!numeroWhatsapp && !configuracoes.isLoading && (
              <p className="mt-3 font-corpo text-xs text-texto-secundario">
                O WhatsApp de pedidos da loja ainda não foi configurado.
              </p>
            )}

            <Link
              to="/produtos"
              className="mt-4 block text-center font-corpo text-sm font-bold text-texto underline decoration-marca decoration-2 underline-offset-4"
            >
              Continuar comprando
            </Link>
          </aside>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-borda bg-fundo p-3 shadow-[0_-8px_24px_-12px_rgba(0,0,0,0.25)] lg:hidden">
        <div className="mx-auto flex max-w-6xl items-center gap-3">
          <div className="shrink-0">
            <p className="font-corpo text-[11px] font-semibold uppercase tracking-wide text-texto-secundario">
              Total
            </p>
            <p className="font-titulo text-xl font-extrabold leading-none text-texto">
              {formatarPreco(totalValor)}
            </p>
            {economiaTotal > 0 && (
              <p className="mt-0.5 font-corpo text-[11px] font-bold text-texto">
                economiza {formatarPreco(economiaTotal)}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={enviarPedido}
            disabled={!numeroWhatsapp || verificando || temIndisponivel}
            className="flex h-14 flex-1 items-center justify-center gap-2 rounded-full bg-marca font-titulo text-base font-extrabold text-texto transition hover:bg-marca-escura disabled:cursor-not-allowed disabled:opacity-50"
          >
            <MessageCircle className="h-5 w-5" />
            {verificando ? "Verificando..." : "Enviar pedido"}
          </button>
        </div>
      </div>

      {confirmacao && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label="Fechar"
            onClick={() => setConfirmacao(null)}
            className="absolute inset-0 bg-black/50"
          />

          <div className="relative w-full max-w-md animate-aparecer rounded-3xl bg-fundo p-6 text-center shadow-xl">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-marca">
              <Check className="h-8 w-8 text-texto" />
            </span>

            <h2 className="mt-4 font-titulo text-2xl font-extrabold tracking-tight text-texto">
              Seu pedido está pronto
            </h2>
            <p className="mt-2 font-corpo text-sm text-texto-secundario">
              Abrimos o WhatsApp com o seu pedido. Depois de enviar a mensagem,
              você já pode esvaziar o carrinho.
            </p>
            <p className="mt-2 font-corpo text-sm font-semibold text-texto">
              {confirmacao.texto}
            </p>

            <div className="mt-6 flex flex-col gap-3">
              <button
                type="button"
                onClick={concluir}
                className="h-14 rounded-full bg-texto font-titulo text-base font-extrabold text-white transition hover:bg-marca hover:text-texto"
              >
                Já enviei, esvaziar carrinho
              </button>

              <a
                href={confirmacao.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-12 items-center justify-center rounded-full border-2 border-texto font-corpo text-sm font-bold text-texto transition hover:border-marca hover:bg-marca-suave"
              >
                Abrir o WhatsApp de novo
              </a>

              <button
                type="button"
                onClick={() => setConfirmacao(null)}
                className="font-corpo text-sm font-bold text-texto underline decoration-marca decoration-2 underline-offset-4"
              >
                Voltar ao carrinho
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}