/* =============================================
   PÁGINA: CARRINHO
   ============================================= */

/**
 * Renderiza a página do carrinho
 */
function renderCartPage() {
  const items = Cart.getItems();

  if (items.length === 0) {
    app.innerHTML = `
      <section class="page-cart container">
        <div class="page-cart__header animate-in">
          <h1 class="page-cart__title">Carrinho</h1>
        </div>
        <div class="state-container animate-in" style="animation-delay: 100ms">
          ${ICONS.emptyCart}
          <h3 class="state-container__title">Seu carrinho está vazio</h3>
          <p class="state-container__text">Explore nosso catálogo e adicione produtos que você gostar.</p>
          <button class="btn btn--primary" onclick="navigate('#/')">
            Ver catálogo
            
          </button>
        </div>
      </section>
      ${renderFooter()}
    `;
    return;
  }

  const totalItems = Cart.getTotalItems();
  const totalPrice = Cart.getTotalPrice();

  app.innerHTML = `
    <section class="page-cart container">
      <div class="page-cart__header animate-in">
        <h1 class="page-cart__title">Carrinho</h1>
        <p class="page-cart__count">${totalItems} ite${totalItems === 1 ? 'm' : 'ns'}</p>
      </div>

      <div class="page-cart__layout">
        <!-- LISTA DE ITENS -->
        <div class="cart-items" id="cartItemsList">
          ${items.map((item, index) => renderCartItem(item, index)).join('')}
        </div>

        <!-- RESUMO -->
        <div class="cart-summary animate-in" style="animation-delay: 100ms">
          <h2 class="cart-summary__title">Resumo do pedido</h2>
          
          <div class="cart-summary__row">
            <span class="cart-summary__label">Subtotal (${totalItems} ite${totalItems === 1 ? 'm' : 'ns'})</span>
            <span class="cart-summary__value">${formatPrice(totalPrice)}</span>
          </div>

          <div class="cart-summary__row cart-summary__row--total">
            <span>Total</span>
            <span>${formatPrice(totalPrice)}</span>
          </div>

          <div class="cart-summary__actions">
            <button class="btn btn--whatsapp btn--lg btn--full" onclick="handleWhatsAppCheckout()">
              ${ICONS.whatsapp}
              Finalizar pelo WhatsApp
            </button>
            <p class="cart-summary__whatsapp-note">
              Você será redirecionado para o WhatsApp com os detalhes do pedido
            </p>
          </div>

          <div style="margin-top: var(--space-4); text-align: center;">
            <button class="btn btn--ghost btn--sm" onclick="handleClearCart()">
              Limpar carrinho
            </button>
          </div>
        </div>
      </div>
    </section>
    ${renderFooter()}
  `;
}

/**
 * Renderiza um item do carrinho
 */
function renderCartItem(item, index) {
  const subtotal = item.price * item.quantity;

  return `
    <div class="cart-item animate-in" style="animation-delay: ${index * 50}ms" data-index="${index}">
      <div class="cart-item__image">
        ${item.image 
          ? `<img src="${item.image}" alt="${item.name}" loading="lazy">`
          : `<div class="product-card__no-image" style="height:100%">${ICONS.image}</div>`
        }
      </div>

      <div class="cart-item__info">
        <h3 class="cart-item__name">${item.name}</h3>
        <div class="cart-item__details">
          ${item.selectedSize ? `<span class="cart-item__detail-tag">Tam: ${item.selectedSize}</span>` : ''}
          ${item.selectedColor ? `<span class="cart-item__detail-tag">Cor: ${capitalize(item.selectedColor)}</span>` : ''}
        </div>
        <p class="cart-item__price">${formatPrice(subtotal)}</p>
      </div>

      <div class="cart-item__controls">
        <div class="qty-control">
          <button class="qty-control__btn" onclick="updateCartItemQty(${index}, -1)" 
                  ${item.quantity <= 1 ? 'disabled' : ''} aria-label="Diminuir">
            ${ICONS.minus}
          </button>
          <span class="qty-control__value">${item.quantity}</span>
          <button class="qty-control__btn" onclick="updateCartItemQty(${index}, 1)" aria-label="Aumentar">
            ${ICONS.plus}
          </button>
        </div>
        <button class="cart-item__remove" onclick="removeCartItem(${index})">
          ${ICONS.trash}
          Remover
        </button>
      </div>
    </div>
  `;
}

/**
 * Atualiza quantidade de um item do carrinho
 */
function updateCartItemQty(index, delta) {
  const items = Cart.getItems();
  if (!items[index]) return;

  const newQty = items[index].quantity + delta;
  if (newQty < 1) return;

  Cart.updateQuantity(index, newQty);
  renderCartPage();
}

/**
 * Remove um item do carrinho
 */
function removeCartItem(index) {
  Cart.removeItem(index);
  showToast('Item removido');
  renderCartPage();
}

/**
 * Limpa todo o carrinho
 */
function handleClearCart() {
  Cart.clear();
  showToast('Carrinho limpo');
  renderCartPage();
}

/**
 * Finaliza pelo WhatsApp
 */
function handleWhatsAppCheckout() {
  const items = Cart.getItems();
  if (items.length === 0) return;
  redirectToWhatsApp(items);
}
