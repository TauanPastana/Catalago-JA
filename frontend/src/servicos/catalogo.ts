import { api } from "../utilitarios/api";
import type {
  Categoria,
  ConfiguracoesLoja,
  Marca,
  Paginado,
  Produto,
  TipoProduto,
} from "../tipos/catalogo";

export interface ParametrosProdutos {
  category?: string;
  brand?: string;
  tipo?: string;
  tamanho?: string;
  cor?: string;
  destaque?: boolean;
  promocao?: boolean;
  busca?: string;
  preco_min?: number;
  preco_max?: number;
  ordenar?: "padrao" | "novidades" | "menor_preco" | "maior_preco" | "nome";
  page?: number;
  page_size?: number;
}

export async function buscarProdutos(params: ParametrosProdutos = {}) {
  const { data } = await api.get<Paginado<Produto>>("/produtos", { params });
  return data;
}

export async function buscarProduto(slug: string) {
  const { data } = await api.get<Produto>(`/produtos/${slug}`);
  return data;
}

export async function buscarNovidades() {
  const { data } = await api.get<Produto[]>("/produtos/novidades");
  return data;
}

export async function buscarCategorias(comProdutos = true) {
  const { data } = await api.get<Categoria[]>("/categorias", {
    params: comProdutos ? { com_produtos: true } : {},
  });
  return data;
}

export async function buscarMarcas(comProdutos = true) {
  const { data } = await api.get<Marca[]>("/marcas", {
    params: comProdutos ? { com_produtos: true } : {},
  });
  return data;
}

export async function buscarTipos(comProdutos = true) {
  const { data } = await api.get<TipoProduto[]>("/tipos", {
    params: comProdutos ? { com_produtos: true } : {},
  });
  return data;
}

export async function buscarConfiguracoes() {
  const { data } = await api.get<ConfiguracoesLoja>("/configuracoes");
  return data;
}