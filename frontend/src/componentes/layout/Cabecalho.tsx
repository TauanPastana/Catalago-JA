import { useState, type FormEvent } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ChevronRight, Menu, Search, ShoppingBag, X } from "lucide-react";
import { InstagramIcone } from "../icones/InstagramIcone";
import { buscarConfiguracoes } from "../../servicos/catalogo";
import { resolverImagem } from "../../utilitarios/imagem";
import {
  useCarrinho,
  selecionarQuantidadeTotal,
} from "../../estados/carrinho";

const TEXTO_AVISO = "Novidades chegando toda semana na JA Multimarcas";

export function Cabecalho() {
  const [avisoAberto, setAvisoAberto] = useState(true);
  const [gavetaAberta, setGavetaAberta] = useState(false);
  const [busca, setBusca] = useState("");
  const navigate = useNavigate();
  const { pathname, search } = useLocation();

  const configuracoes = useQuery({
    queryKey: ["configuracoes"],
    queryFn: buscarConfiguracoes,
    staleTime: 1000 * 60 * 10,
  });

 const quantidadeCarrinho = useCarrinho(selecionarQuantidadeTotal);

  function enviarBusca(evento: FormEvent) {
    evento.preventDefault();

    const termo = busca.trim();
    if (!termo) return;

    navigate(`/produtos?busca=${encodeURIComponent(termo)}`);
    setGavetaAberta(false);
  }

  const instagramBruto = configuracoes.data?.instagram?.trim();

  const instagramUrl = instagramBruto
    ? instagramBruto.startsWith("http")
      ? instagramBruto
      : `https://instagram.com/${instagramBruto.replace("@", "")}`
    : null;

  const nomeLoja = configuracoes.data?.nome_loja || "JA Multimarcas";
  const logoUrl = resolverImagem(configuracoes.data?.logo);

  const parametros = new URLSearchParams(search);
  const naListagem = pathname === "/produtos";
  const promocaoAtiva = naListagem && parametros.get("promocao") === "true";
  const todosAtivo = naListagem && !promocaoAtiva && !parametros.get("category");

  const marca = (tamanhoLogo: string, tamanhoTexto: string) => (
    <span className="flex items-center gap-3">
      {logoUrl && (
        <img
          src={logoUrl}
          alt={`Logo ${nomeLoja}`}
          className={`${tamanhoLogo} w-auto object-contain`}
        />
      )}
      <span
        className={`font-titulo font-extrabold tracking-tight text-texto ${tamanhoTexto}`}
      >
        {nomeLoja}
      </span>
    </span>
  );

  const iconeBotao =
    "flex h-10 w-10 items-center justify-center rounded-full text-texto transition hover:bg-marca-suave";

  const botaoCarrinho = (
    <Link to="/carrinho" aria-label="Carrinho" className={`relative ${iconeBotao}`}>
      <ShoppingBag className="h-5 w-5" />

      {quantidadeCarrinho > 0 && (
        <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-marca px-1 font-corpo text-[11px] font-bold text-texto">
          {quantidadeCarrinho}
        </span>
      )}
    </Link>
  );

  const botaoInstagram = instagramUrl && (
    <a
      href={instagramUrl}
      target="_blank"
      rel="noreferrer"
      aria-label="Instagram"
      className={iconeBotao}
    >
      <InstagramIcone className="h-5 w-5" />
    </a>
  );

  const linkDesktop = (ativo: boolean) =>
    `rounded-full px-4 py-2 font-corpo text-sm font-semibold transition ${
      ativo
        ? "bg-marca-suave text-texto ring-1 ring-marca"
        : "text-texto hover:bg-superficie"
    }`;

  return (
    <>
      {/* BARRA DE AVISO */}
      {avisoAberto && (
        <div className="relative bg-marca">
          <p className="px-10 py-2 text-center font-corpo text-xs font-medium text-texto sm:text-sm">
            {TEXTO_AVISO}
          </p>
          <button
            type="button"
            onClick={() => setAvisoAberto(false)}
            aria-label="Fechar aviso"
            className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-texto transition hover:bg-black/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <header className="sticky top-0 z-40 border-b border-borda bg-fundo/95 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4">
          {/* DESKTOP */}
          <div className="hidden h-20 items-center justify-between gap-6 lg:flex">
            <div className="flex items-center gap-8">
              <Link to="/" aria-label={nomeLoja}>
                {marca("h-12", "text-2xl")}
              </Link>

              <nav className="flex items-center gap-2">
                <NavLink
                  to="/produtos?promocao=true"
                  className={linkDesktop(promocaoAtiva)}
                >
                  Promoções
                </NavLink>

                <NavLink to="/produtos" className={linkDesktop(todosAtivo)}>
                  Todos os produtos
                </NavLink>
              </nav>
            </div>

            <div className="flex items-center gap-2">
              <form onSubmit={enviarBusca} className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-texto-secundario" />
                <input
                  value={busca}
                  onChange={(evento) => setBusca(evento.target.value)}
                  placeholder="Buscar"
                  className="h-10 w-56 rounded-full border border-borda bg-superficie pl-9 pr-4 font-corpo text-sm text-texto outline-none focus:border-marca"
                />
              </form>

              {botaoInstagram}
              {botaoCarrinho}
            </div>
          </div>

          {/* MOBILE */}
          <div className="lg:hidden">
            <div className="flex h-16 items-center justify-between">
              <Link to="/" aria-label={nomeLoja}>
                {marca("h-9", "text-lg")}
              </Link>

              <div className="flex items-center gap-1">
                {botaoInstagram}
                {botaoCarrinho}

                <button
                  type="button"
                  onClick={() => setGavetaAberta(true)}
                  aria-label="Abrir menu"
                  className={iconeBotao}
                >
                  <Menu className="h-5 w-5" />
                </button>
              </div>
            </div>

            <form onSubmit={enviarBusca} className="relative pb-3">
              <Search className="absolute left-3 top-5 h-4 w-4 -translate-y-1/2 text-texto-secundario" />
              <input
                value={busca}
                onChange={(evento) => setBusca(evento.target.value)}
                placeholder="Buscar produtos"
                className="h-10 w-full rounded-full border border-borda bg-superficie pl-9 pr-4 font-corpo text-sm text-texto outline-none focus:border-marca"
              />
            </form>
          </div>
        </div>
      </header>

      {/* GAVETA MOBILE */}
      {gavetaAberta && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Fechar menu"
            onClick={() => setGavetaAberta(false)}
            className="absolute inset-0 bg-black/40"
          />

          <aside className="absolute right-0 top-0 flex h-full w-80 max-w-[85%] flex-col bg-fundo shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-borda px-4">
              <span className="font-titulo text-lg font-bold text-texto">
                Menu
              </span>
              <button
                type="button"
                onClick={() => setGavetaAberta(false)}
                aria-label="Fechar menu"
                className={iconeBotao}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="flex flex-1 flex-col gap-3 overflow-y-auto p-4">
              <Link
                to="/produtos?promocao=true"
                onClick={() => setGavetaAberta(false)}
                className="flex items-center justify-between rounded-xl bg-marca-suave px-4 py-4 font-titulo text-base font-bold text-texto"
              >
                Promoções
                <ChevronRight className="h-4 w-4 text-marca-escura" />
              </Link>

              <Link
                to="/produtos"
                onClick={() => setGavetaAberta(false)}
                className="flex items-center justify-between rounded-xl border border-borda px-4 py-4 font-titulo text-base font-bold text-texto"
              >
                Todos os produtos
                <ChevronRight className="h-4 w-4 text-texto-secundario" />
              </Link>
            </nav>
          </aside>
        </div>
      )}
    </>
  );
}