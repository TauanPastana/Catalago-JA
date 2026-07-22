/* =============================================
   CONFIGURAÇÕES DO PROJETO
   
   Edite aqui as configurações principais.
   Tudo centralizado num só lugar.
   ============================================= */

const CONFIG = {
  // URL base da API Django
  API_BASE:'http://127.0.0.1:8000/api/v1',

  // Número do WhatsApp (com código do país, sem + ou espaços)
  WHATSAPP_NUMBER: '5591992133934',

  // Nome da loja (aparece no header e mensagens)
  STORE_NAME: 'J&A Multimarca',

  // Moeda
  CURRENCY: 'BRL',
  CURRENCY_LOCALE: 'pt-BR',

  // Chave de armazenamento do carrinho
  CART_STORAGE_KEY: 'catalogo_carrinho',
};
