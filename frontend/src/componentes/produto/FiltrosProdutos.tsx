import { useState, type FormEvent, type ReactNode } from "react";
import { Check } from "lucide-react";
import type { Categoria, Cor, Marca, TipoProduto } from "../../tipos/catalogo";
import { resolverImagem } from "../../utilitarios/imagem";

export type ChaveFiltro =
  | "category"
  | "brand"
  | "tipo"
  | "tamanho"
  | "cor"
  | "preco_min"
  | "preco_max";

export type FiltrosAtivos = Record<ChaveFiltro, string | null>;

interface Props {
  categorias: Categoria[];
  marcas: Marca[];
  tipos: TipoProduto[];
  tamanhos: string[];
  cores: Cor[];
  valores: FiltrosAtivos;
  aoAlterar: (alteracoes: Partial<FiltrosAtivos>) => void;
}

function Grupo({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="border-b border-borda py-5 first:pt-0 last:border-b-0">
      <h3 className="mb-3 font-titulo text-sm font-extrabold uppercase tracking-wide text-texto">
        {titulo}
      </h3>
      {children}
    </section>
  );
}

function Opcao({
  ativa,
  aoClicar,
  children,
}: {
  ativa: boolean;
  aoClicar: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={aoClicar}
      aria-pressed={ativa}
      className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left font-corpo text-sm transition ${
        ativa
          ? "bg-marca-suave font-bold text-texto ring-1 ring-marca"
          : "text-texto hover:bg-superficie"
      }`}
    >
      <span className="flex min-w-0 items-center gap-2">{children}</span>
      {ativa && <Check className="h-4 w-4 shrink-0 text-marca-escura" />}
    </button>
  );
}

function FormularioPreco({
  minimoInicial,
  maximoInicial,
  aoAplicar,
}: {
  minimoInicial: string;
  maximoInicial: string;
  aoAplicar: (minimo: string | null, maximo: string | null) => void;
}) {
  const [minimo, setMinimo] = useState(minimoInicial);
  const [maximo, setMaximo] = useState(maximoInicial);

  function enviar(evento: FormEvent) {
    evento.preventDefault();
    aoAplicar(minimo.trim() || null, maximo.trim() || null);
  }

  return (
    <form onSubmit={enviar} className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <input
          type="number"
          min={0}
          inputMode="decimal"
          value={minimo}
          onChange={(evento) => setMinimo(evento.target.value)}
          placeholder="Mín."
          className="h-10 w-full rounded-lg border border-borda bg-fundo px-3 font-corpo text-sm text-texto outline-none focus:border-marca"
        />
        <span className="text-texto-secundario">–</span>
        <input
          type="number"
          min={0}
          inputMode="decimal"
          value={maximo}
          onChange={(evento) => setMaximo(evento.target.value)}
          placeholder="Máx."
          className="h-10 w-full rounded-lg border border-borda bg-fundo px-3 font-corpo text-sm text-texto outline-none focus:border-marca"
        />
      </div>

      <button
        type="submit"
        className="h-10 rounded-lg bg-texto font-corpo text-sm font-bold text-white transition hover:bg-marca hover:text-texto"
      >
        Aplicar preço
      </button>
    </form>
  );
}

function normalizarHex(hex: string) {
  return hex.startsWith("#") ? hex : `#${hex}`;
}

export function FiltrosProdutos({
  categorias,
  marcas,
  tipos,
  tamanhos,
  cores,
  valores,
  aoAlterar,
}: Props) {
  function alternar(chave: ChaveFiltro, valor: string) {
    aoAlterar({ [chave]: valores[chave] === valor ? null : valor });
  }

  return (
    <div>
      {categorias.length > 0 && (
        <Grupo titulo="Categorias">
          <div className="flex flex-col gap-1">
            {categorias.map((categoria) => (
              <Opcao
                key={categoria.slug}
                ativa={valores.category === categoria.slug}
                aoClicar={() => alternar("category", categoria.slug)}
              >
                <span className="truncate">{categoria.name}</span>
              </Opcao>
            ))}
          </div>
        </Grupo>
      )}

      {marcas.length > 0 && (
        <Grupo titulo="Marcas">
          <div className="flex flex-col gap-1">
            {marcas.map((marca) => {
              const logo = resolverImagem(marca.logo);

              return (
                <Opcao
                  key={marca.slug}
                  ativa={valores.brand === marca.slug}
                  aoClicar={() => alternar("brand", marca.slug)}
                >
                  {logo && (
                    <img
                      src={logo}
                      alt=""
                      className="h-7 w-7 shrink-0 rounded-md border border-borda bg-white object-contain"
                    />
                  )}
                  <span className="truncate">{marca.name}</span>
                </Opcao>
              );
            })}
          </div>
        </Grupo>
      )}

      {tipos.length > 0 && (
        <Grupo titulo="Tipos">
          <div className="flex flex-col gap-1">
            {tipos.map((tipo) => (
              <Opcao
                key={tipo.slug}
                ativa={valores.tipo === tipo.slug}
                aoClicar={() => alternar("tipo", tipo.slug)}
              >
                <span className="truncate">{tipo.name}</span>
              </Opcao>
            ))}
          </div>
        </Grupo>
      )}

      {tamanhos.length > 0 && (
        <Grupo titulo="Tamanho">
          <div className="flex flex-wrap gap-2">
            {tamanhos.map((tamanho) => {
              const ativo = valores.tamanho?.toLowerCase() === tamanho.toLowerCase();

              return (
                <button
                  key={tamanho}
                  type="button"
                  onClick={() => alternar("tamanho", tamanho)}
                  aria-pressed={ativo}
                  className={`min-w-11 rounded-lg border px-3 py-2 font-corpo text-sm font-semibold transition ${
                    ativo
                      ? "border-texto bg-texto text-white"
                      : "border-borda text-texto hover:border-marca"
                  }`}
                >
                  {tamanho}
                </button>
              );
            })}
          </div>
        </Grupo>
      )}

      {cores.length > 0 && (
        <Grupo titulo="Cor">
          <div className="flex flex-wrap gap-3">
            {cores.map((cor) => {
              const ativa = valores.cor?.toLowerCase() === cor.name.toLowerCase();

              return (
                <button
                  key={cor.name}
                  type="button"
                  title={cor.name}
                  aria-label={cor.name}
                  aria-pressed={ativa}
                  onClick={() => alternar("cor", cor.name)}
                  style={{ backgroundColor: normalizarHex(cor.hex) }}
                  className={`h-8 w-8 rounded-full border border-borda transition ${
                    ativa
                      ? "ring-2 ring-marca ring-offset-2"
                      : "hover:ring-2 hover:ring-marca/50 hover:ring-offset-2"
                  }`}
                />
              );
            })}
          </div>
        </Grupo>
      )}

      <Grupo titulo="Preço">
        <FormularioPreco
          key={`${valores.preco_min ?? ""}|${valores.preco_max ?? ""}`}
          minimoInicial={valores.preco_min ?? ""}
          maximoInicial={valores.preco_max ?? ""}
          aoAplicar={(minimo, maximo) =>
            aoAlterar({ preco_min: minimo, preco_max: maximo })
          }
        />
      </Grupo>
    </div>
  );
}