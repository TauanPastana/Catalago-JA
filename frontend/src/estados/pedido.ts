import { create } from "zustand";
import { persist } from "zustand/middleware";

export type ModoRecebimento = "retirada" | "entrega";
export type AreaEntrega = "local" | "outro";

export interface DadosEntrega {
  cidade: string;
  uf: string;
  bairro: string;
  rua: string;
  complemento: string;
}

interface EstadoPedido {
  nome: string;
  modo: ModoRecebimento | null;
  areaEntrega: AreaEntrega;
  diaRetirada: string | null;
  entrega: DadosEntrega;
  pagamento: string | null;
  definirNome: (nome: string) => void;
  definirModo: (modo: ModoRecebimento) => void;
  definirAreaEntrega: (area: AreaEntrega) => void;
  definirDiaRetirada: (dia: string | null) => void;
  atualizarEntrega: (campo: keyof DadosEntrega, valor: string) => void;
  definirPagamento: (pagamento: string) => void;
}

export const usePedido = create<EstadoPedido>()(
  persist(
    (set) => ({
      nome: "",
      modo: null,
      areaEntrega: "local",
      diaRetirada: null,
      entrega: { cidade: "", uf: "", bairro: "", rua: "", complemento: "" },
      pagamento: null,

      definirNome: (nome) => set({ nome }),
      definirModo: (modo) => set({ modo }),
      definirAreaEntrega: (areaEntrega) => set({ areaEntrega }),
      definirDiaRetirada: (diaRetirada) => set({ diaRetirada }),
      atualizarEntrega: (campo, valor) =>
        set((estado) => ({ entrega: { ...estado.entrega, [campo]: valor } })),
      definirPagamento: (pagamento) => set({ pagamento }),
    }),
    { name: "ja-pedido" }
  )
);