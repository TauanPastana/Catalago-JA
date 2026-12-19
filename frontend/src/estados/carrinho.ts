import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface ItemCarrinho {
  id: string;
  slug: string;
  nome: string;
  imagem: string | null;
  marca: string | null;
  preco: number;
  tamanho: string | null;
  cor: string | null;
  corHex?: string | null;
  quantidade: number;
}

type NovoItem = Omit<ItemCarrinho, "id" | "quantidade">;

interface EstadoCarrinho {
  itens: ItemCarrinho[];
  adicionar: (item: NovoItem, quantidade: number) => void;
  alterarQuantidade: (id: string, quantidade: number) => void;
  atualizarPrecos: (precos: Record<string, number>) => void;
  remover: (id: string) => void;
  removerVarios: (ids: string[]) => void;
  limpar: () => void;
}

const LIMITE_POR_ITEM = 99;

export const useCarrinho = create<EstadoCarrinho>()(
  persist(
    (set) => ({
      itens: [],

      adicionar: (item, quantidade) =>
        set((estado) => {
          const id = `${item.slug}|${item.tamanho ?? ""}|${item.cor ?? ""}`;
          const existente = estado.itens.find((atual) => atual.id === id);

          if (existente) {
            return {
              itens: estado.itens.map((atual) =>
                atual.id === id
                  ? {
                      ...atual,
                      preco: item.preco,
                      corHex: item.corHex ?? atual.corHex ?? null,
                      quantidade: Math.min(
                        LIMITE_POR_ITEM,
                        atual.quantidade + quantidade
                      ),
                    }
                  : atual
              ),
            };
          }

          return { itens: [...estado.itens, { ...item, id, quantidade }] };
        }),

      alterarQuantidade: (id, quantidade) =>
        set((estado) => ({
          itens: estado.itens.map((atual) =>
            atual.id === id
              ? {
                  ...atual,
                  quantidade: Math.min(LIMITE_POR_ITEM, Math.max(1, quantidade)),
                }
              : atual
          ),
        })),

      atualizarPrecos: (precos) =>
        set((estado) => ({
          itens: estado.itens.map((atual) =>
            precos[atual.slug] !== undefined
              ? { ...atual, preco: precos[atual.slug] }
              : atual
          ),
        })),

      remover: (id) =>
        set((estado) => ({
          itens: estado.itens.filter((atual) => atual.id !== id),
        })),

      removerVarios: (ids) =>
        set((estado) => ({
          itens: estado.itens.filter((atual) => !ids.includes(atual.id)),
        })),

      limpar: () => set({ itens: [] }),
    }),
    { name: "ja-carrinho" }
  )
);

export const selecionarQuantidadeTotal = (estado: EstadoCarrinho) =>
  estado.itens.reduce((total, item) => total + item.quantidade, 0);