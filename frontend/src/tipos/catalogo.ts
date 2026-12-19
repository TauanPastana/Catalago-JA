export interface Categoria {
  name: string;
  slug: string;
  image: string | null;
  active_products_count?: number;
}

export interface Marca {
  name: string;
  slug: string;
  logo: string | null;
  active_products_count?: number;
}

export interface TipoProduto {
  name: string;
  slug: string;
  image: string | null;
  active_products_count?: number;
}

export interface Cor {
  name: string;
  hex: string;
}

export interface Tamanho {
  name: string;
}

export interface ImagemProduto {
  image: string;
  is_main: boolean;
  order: number;
}

export interface Parcela {
  numero: number;
  valor: string;
  sem_juros?: boolean;
}

export interface Produto {
  id: number;
  name: string;
  slug: string;
  description: string;
  category: Categoria;
  brand: Marca | null;
  productype: TipoProduto | null;

  price: string;
  promotional_price: string | null;
  promotion_start: string | null;
  promotion_end: string | null;
  current_price: string;
  is_on_sale: boolean;
  discount_percentage: number;

  installment_options: Parcela[];
  available_colors: Cor[];
  available_sizes: Tamanho[];

  is_active: boolean;
  is_featured: boolean;
  created_at: string;

  main_image: string | null;
  images: ImagemProduto[];
}

export interface Paginado<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface ConfiguracoesLoja {
  nome_loja: string;
  logo: string | null;
  descricao: string;
  documento: string;
  whatsapp_pedidos: string;
  email: string;
  instagram: string;
  endereco: string;
  horario_atendimento: string;
  mensagem_inicial_pedido: string;
  retirada_habilitada: boolean;
  instrucoes_retirada: string;
  entrega_habilitada: boolean;
  observacoes_entrega: string;
  formas_pagamento: string[];
  maximo_parcelas: number;
  parcelamento_sem_juros: boolean;
  valor_minimo_parcela: string;
  observacoes_pagamento: string;
  whatsapps_atendimento: {
    id: number;
    nome: string;
    numero: string;
    setor: string;
    ativo: boolean;
    ordem: number;
  }[];
  atualizado_em: string;
}