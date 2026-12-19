import { Link, useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  Clock,
  Code2,
  CreditCard,
  Mail,
  MapPin,
  MessageCircle,
  Store,
  Truck,
} from "lucide-react";
import { InstagramIcone } from "../icones/InstagramIcone";
import { buscarCategorias, buscarConfiguracoes } from "../../servicos/catalogo";
import {
  formatarTelefone,
  perfilInstagram,
  urlWhatsapp,
} from "../../utilitarios/contato";
import { resolverImagem } from "../../utilitarios/imagem";

const URL_DESENVOLVEDOR = "https://github.com/TauanPastana";

function Titulo({ children }: { children: string }) {
  return (
    <h3 className="mb-4 font-titulo text-sm font-extrabold uppercase tracking-wider text-marca">
      {children}
    </h3>
  );
}

const linkRodape =
  "font-corpo text-sm text-white/75 transition hover:text-marca";

const botaoSocial =
  "flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-white transition hover:border-marca hover:bg-marca hover:text-texto";

export function Rodape() {
  const { pathname } = useLocation();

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

  const config = configuracoes.data;
  const nomeLoja = config?.nome_loja || "JA Multimarcas";
  const logo = resolverImagem(config?.logo);
  const instagram = perfilInstagram(config?.instagram);

  const atendimentos = (config?.whatsapps_atendimento ?? [])
    .filter((item) => item.ativo)
    .sort((a, b) => a.ordem - b.ordem);

  const contatosWhatsapp =
    atendimentos.length > 0
      ? atendimentos.map((item) => ({
          chave: String(item.id),
          rotulo: item.setor ? `${item.nome} · ${item.setor}` : item.nome,
          numero: item.numero,
        }))
      : config?.whatsapp_pedidos
        ? [{ chave: "pedidos", rotulo: "Pedidos", numero: config.whatsapp_pedidos }]
        : [];

  const whatsappPrincipal = urlWhatsapp(contatosWhatsapp[0]?.numero);
  const formasPagamento = config?.formas_pagamento ?? [];
  const temAtendimento =
    Boolean(config?.horario_atendimento) ||
    Boolean(config?.endereco) ||
    contatosWhatsapp.length > 0 ||
    Boolean(config?.email);
  const temPagamento =
    formasPagamento.length > 0 ||
    Boolean(config?.retirada_habilitada) ||
    Boolean(config?.entrega_habilitada);

  const naPaginaCarrinho = pathname === "/carrinho";

  return (
    <footer
      className={`bg-texto text-white ${naPaginaCarrinho ? "pb-24 lg:pb-0" : ""}`}
    >
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-3">
              {logo && (
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-white p-1.5">
                  <img
                    src={logo}
                    alt={`Logo ${nomeLoja}`}
                    className="max-h-full max-w-full object-contain"
                  />
                </span>
              )}
              <span className="font-titulo text-2xl font-extrabold tracking-tight">
                {nomeLoja}
              </span>
            </div>

            {config?.descricao && (
              <p className="mt-4 font-corpo text-sm leading-relaxed text-white/75">
                {config.descricao}
              </p>
            )}

            <div className="mt-5 flex items-center gap-3">
              {instagram && (
                <a
                  href={instagram.url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram"
                  className={botaoSocial}
                >
                  <InstagramIcone className="h-5 w-5" />
                </a>
              )}

              {whatsappPrincipal && (
                <a
                  href={whatsappPrincipal}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="WhatsApp"
                  className={botaoSocial}
                >
                  <MessageCircle className="h-5 w-5" />
                </a>
              )}

              {config?.email && (
                <a
                  href={`mailto:${config.email}`}
                  aria-label="E-mail"
                  className={botaoSocial}
                >
                  <Mail className="h-5 w-5" />
                </a>
              )}
            </div>
          </div>

          <div>
            <Titulo>Compre</Titulo>

            <ul className="space-y-2.5">
              <li>
                <Link to="/produtos" className={linkRodape}>
                  Todos os produtos
                </Link>
              </li>
              <li>
                <Link to="/produtos?promocao=true" className={linkRodape}>
                  Promoções
                </Link>
              </li>

              {categorias.data?.map((categoria) => (
                <li key={categoria.slug}>
                  <Link
                    to={`/produtos?category=${categoria.slug}`}
                    className={linkRodape}
                  >
                    {categoria.name}
                  </Link>
                </li>
              ))}

              <li>
                <Link to="/carrinho" className={linkRodape}>
                  Carrinho
                </Link>
              </li>
            </ul>
          </div>

          {temAtendimento && (
            <div>
              <Titulo>Atendimento</Titulo>

              <ul className="space-y-3.5 font-corpo text-sm text-white/75">
                {config?.horario_atendimento && (
                  <li className="flex items-start gap-3">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-marca" />
                    <span>{config.horario_atendimento}</span>
                  </li>
                )}

                {config?.endereco && (
                  <li className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-marca" />
                    <span>{config.endereco}</span>
                  </li>
                )}

                {contatosWhatsapp.map((contato) => {
                  const url = urlWhatsapp(contato.numero);

                  return (
                    <li key={contato.chave} className="flex items-start gap-3">
                      <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-marca" />
                      <span>
                        <span className="block text-xs text-white/55">
                          {contato.rotulo}
                        </span>
                        {url ? (
                          <a
                            href={url}
                            target="_blank"
                            rel="noreferrer"
                            className="font-semibold text-white transition hover:text-marca"
                          >
                            {formatarTelefone(contato.numero)}
                          </a>
                        ) : (
                          formatarTelefone(contato.numero)
                        )}
                      </span>
                    </li>
                  );
                })}

                {instagram && (
                  <li className="flex items-start gap-3">
                    <InstagramIcone className="mt-0.5 h-4 w-4 shrink-0 text-marca" />
                    <a
                      href={instagram.url}
                      target="_blank"
                      rel="noreferrer"
                      className="font-semibold text-white transition hover:text-marca"
                    >
                      {instagram.usuario}
                    </a>
                  </li>
                )}

                {config?.email && (
                  <li className="flex items-start gap-3">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-marca" />
                    <a
                      href={`mailto:${config.email}`}
                      className="break-all transition hover:text-marca"
                    >
                      {config.email}
                    </a>
                  </li>
                )}
              </ul>
            </div>
          )}

          {temPagamento && (
            <div>
              <Titulo>Pagamento e entrega</Titulo>

              <ul className="space-y-3.5 font-corpo text-sm text-white/75">
                {formasPagamento.length > 0 && (
                  <li className="flex items-start gap-3">
                    <CreditCard className="mt-0.5 h-4 w-4 shrink-0 text-marca" />
                    <span>{formasPagamento.join(" · ")}</span>
                  </li>
                )}

                {config?.retirada_habilitada && (
                  <li className="flex items-start gap-3">
                    <Store className="mt-0.5 h-4 w-4 shrink-0 text-marca" />
                    <span>Retirada na loja</span>
                  </li>
                )}

                {config?.entrega_habilitada && (
                  <li className="flex items-start gap-3">
                    <Truck className="mt-0.5 h-4 w-4 shrink-0 text-marca" />
                    <span>Entrega</span>
                  </li>
                )}
              </ul>
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-5 text-center font-corpo text-xs text-white/60 sm:flex-row sm:text-left">
          <p>
            © {new Date().getFullYear()} {nomeLoja}. Todos os direitos
            reservados.
            {config?.documento && <span> · {config.documento}</span>}
          </p>

          <p className="flex items-center gap-1.5">
            <Code2 className="h-3.5 w-3.5 text-marca" />
            Desenvolvido por{" "}
            <a
              href={URL_DESENVOLVEDOR}
              target="_blank"
              rel="noreferrer"
              className="font-bold text-white underline decoration-marca decoration-2 underline-offset-4 transition hover:text-marca"
            >
              Tauan Pastana
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}