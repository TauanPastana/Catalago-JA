/* =============================================
   UTILITÁRIO: MONTAGEM DA MENSAGEM DO WHATSAPP
   
   Essa função monta a mensagem completa do pedido
   e redireciona para o WhatsApp da loja.
   ============================================= */

/**
 * Monta a mensagem do WhatsApp com os itens do carrinho
 * @param {Array} cartItems - itens do carrinho
 * @returns {string} mensagem formatada
 */
function buildWhatsAppMessage(cartItems) {
  if (!cartItems || cartItems.length === 0) return '';

  let message = `Olá! Gostaria de fazer um pedido:\n\n`;
  let total = 0;

  cartItems.forEach((item, index) => {
    const subtotal = item.price * item.quantity;
    total += subtotal;

    message += `*${index + 1}. ${item.name}*\n`;
    message += `   Qtd: ${item.quantity}\n`;

    if (item.selectedSize) {
      message += `   Tamanho: ${item.selectedSize}\n`;
    }

    if (item.selectedColor) {
      message += `   Cor: ${capitalize(item.selectedColor)}\n`;
    }

    message += `   Preço unit.: ${formatPrice(item.price)}\n`;
    message += `   Subtotal: ${formatPrice(subtotal)}\n\n`;
  });

  message += `──────────────\n`;
  message += `*Total do pedido: ${formatPrice(total)}*\n\n`;
  message += `Aguardo confirmação. Obrigado!`;

  return message;
}

/**
 * Abre o WhatsApp com a mensagem do pedido
 * @param {Array} cartItems 
 */
function redirectToWhatsApp(cartItems) {
  const message = buildWhatsAppMessage(cartItems);
  const encoded = encodeURIComponent(message);
  const url = `https://wa.me/${CONFIG.WHATSAPP_NUMBER}?text=${encoded}`;
  window.open(url, '_blank');
}
