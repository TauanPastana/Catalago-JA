import { useRef, useState, type PointerEvent } from "react";
import { Link } from "react-router-dom";
import type { Produto } from "../../tipos/catalogo";
import { formatarPreco } from "../../utilitarios/formatarPreco";
import { resolverImagem } from "../../utilitarios/imagem";

interface Props {
  produto: Produto;
}

const MAX_CORES = 4;
const MAX_TAMANHOS = 4;
const INCLINACAO = 8;

function normalizarHex(hex: string) {
  return hex.startsWith("#") ? hex : `#${hex}`;
}

export function CartaoProduto({ produto }: Props) {
  const imagemRef = useRef<HTMLDivElement>(null);
  const [erroLogo, setErroLogo] = useState(false);

  function mover(evento: PointerEvent<HTMLDivElement>) {
    if (evento.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const elemento = imagemRef.current;
    if (!elemento) return;

    const area = elemento.getBoundingClientRect();
    const x = (evento.clientX - area.left) / area.width;
    const y = (evento.clientY - area.top) / area.height;

    elemento.style.setProperty("--rx", `${(0.5 - y) * INCLINACAO}deg`);
    elemento.style.setProperty("--ry", `${(x - 0.5) * INCLINACAO}deg`);
    elemento.style.setProperty("--gx", `${x * 100}%`);
    elemento.style.setProperty("--gy", `${y * 100}%`);
  }

  function sair() {
    const elemento = imagemRef.current;
    if (!elemento) return;

    elemento.style.setProperty("--rx", "0deg");
    elemento.style.setProperty("--ry", "0deg");
  }

  const imagem = resolverImagem(produto.main_image);
  const logoMarca = resolverImagem(produto.brand?.logo);
  const mostrarLogo = Boolean(logoMarca) && !erroLogo;

  const cores = produto.available_colors ?? [];
  const tamanhos = produto.available_sizes ?? [];
  const parcelas = produto.installment_options ?? [];
  const melhorParcela = parcelas.length
    ? parcelas.reduce((maior, atual) =>
        atual.numero > maior.numero ? atual : maior
      )
    : null;

  const emPromocao =
    produto.is_on_sale &&
    Number(produto.price) > Number(produto.current_price);
  const percentual = Math.round(produto.discount_percentage);

  return (
    <Link
      to={`/produtos/${produto.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-borda bg-fundo transition-[box-shadow,transform,border-color] duration-300 ease-out hover:-translate-y-1 hover:border-marca hover:shadow-[0_0_0_2px_#f8ae02,0_0_0_7px_rgba(248,174,2,0.2),0_18px_30px_-14px_rgba(0,0,0,0.3)]"
    >
      <div className="p-2 pb-0">
        <div
          ref={imagemRef}
          onPointerMove={mover}
          onPointerLeave={sair}
          style={{
            transform:
              "perspective(800px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg))",
          }}
          className="relative aspect-square overflow-hidden rounded-xl bg-superficie transition-transform duration-200 ease-out will-change-transform"
        >
          {imagem ? (
            <img
              src={imagem}
              alt={produto.name}
              loading="lazy"
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center font-corpo text-sm text-texto-secundario">
              Sem imagem
            </div>
          )}

          <span
            aria-hidden
            style={{
              background:
                "radial-gradient(circle at var(--gx, 50%) var(--gy, 50%), rgba(255,255,255,0.4), rgba(248,174,2,0.12) 35%, transparent 60%)",
            }}
            className="pointer-events-none absolute inset-0 opacity-0 mix-blend-soft-light transition-opacity duration-300 group-hover:opacity-100"
          />

          {emPromocao && percentual > 0 && (
            <span className="absolute left-2 top-2 rounded-lg bg-gradient-to-br from-neutral-700 via-neutral-900 to-black px-2.5 py-1.5 font-titulo text-sm font-extrabold leading-none tracking-tight text-white shadow-md ring-1 ring-marca sm:text-base">
              -{percentual}%
            </span>
          )}

          {mostrarLogo && produto.brand && (
            <span
              title={produto.brand.name}
              className="pointer-events-none absolute bottom-2 left-2 hidden h-8 translate-y-1 items-center rounded-lg bg-white/95 px-2 opacity-0 shadow-sm ring-1 ring-marca transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 lg:flex"
            >
              <img
                src={logoMarca ?? ""}
                alt={produto.brand.name}
                onError={() => setErroLogo(true)}
                className="h-5 max-w-[5rem] object-contain"
              />
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-1 p-3">
        {produto.brand && (
          <p className="flex items-center gap-1.5 font-corpo text-[11px] font-bold uppercase tracking-wider text-texto-secundario">
            <span className="h-3 w-1 rounded-full bg-marca" />
            {produto.brand.name}
          </p>
        )}

        <h3 className="line-clamp-2 min-h-[2.5em] font-titulo text-sm font-bold leading-snug text-texto decoration-marca decoration-2 underline-offset-4 group-hover:underline">
          {produto.name}
        </h3>

        <div className="mt-auto pt-1">
          <div className="flex flex-wrap items-baseline gap-x-2">
            <span className="font-titulo text-xl font-extrabold leading-tight text-texto">
              {formatarPreco(produto.current_price)}
            </span>

            {emPromocao && (
              <span className="font-corpo text-xs text-texto-secundario line-through">
                {formatarPreco(produto.price)}
              </span>
            )}
          </div>

          {melhorParcela && melhorParcela.numero > 1 && (
            <p className="font-corpo text-xs text-texto-secundario">
              ou {melhorParcela.numero}x de {formatarPreco(melhorParcela.valor)}
            </p>
          )}
        </div>

        {(cores.length > 0 || tamanhos.length > 0) && (
          <div className="mt-1 flex items-center justify-between gap-2">
            {cores.length > 0 ? (
              <div className="flex items-center gap-1">
                {cores.slice(0, MAX_CORES).map((cor) => (
                  <span
                    key={`${cor.name}-${cor.hex}`}
                    title={cor.name}
                    style={{ backgroundColor: normalizarHex(cor.hex) }}
                    className="h-4 w-4 rounded-full border border-borda"
                  />
                ))}

                {cores.length > MAX_CORES && (
                  <span className="font-corpo text-[11px] font-medium text-texto-secundario">
                    +{cores.length - MAX_CORES}
                  </span>
                )}
              </div>
            ) : (
              <span />
            )}

            {tamanhos.length > 0 && (
              <p className="font-corpo text-[11px] font-medium text-texto-secundario">
                {tamanhos
                  .slice(0, MAX_TAMANHOS)
                  .map((tamanho) => tamanho.name)
                  .join(" · ")}
                {tamanhos.length > MAX_TAMANHOS ? " …" : ""}
              </p>
            )}
          </div>
        )}
      </div>
    </Link>
  );
}