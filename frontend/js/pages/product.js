/* =============================================
   PÁGINA: DETALHE DO PRODUTO
   ============================================= */

/**
 * Renderiza a página de detalhe de um produto
 * @param {number} productId 
 */
async function renderProductPage(productId) {
  app.innerHTML = renderProductLoading();

  try {
    // Carrega produtos se ainda não tiver no cache
    if (!productsCache) {
      productsCache = await fetchProducts();
    }

    const product = findProductById(productId, productsCache);

    if (!product) {
      app.innerHTML = renderErrorState(
        'Produto não encontrado',
        'O produto que você procura não existe ou foi removido.',
        () => navigate('#/')
      );
      return;
    }

    const sizes = parseSizes(product.available_sizes);
    const colors = parseColors(product.available_colors);
    const mainImg = getMainImage(product.images);

    app.innerHTML = `
      <section class="page-product container">
        <a href="#/" class="page-product__back">
          ${ICONS.arrowLeft}
          Voltar ao catálogo
        </a>

        <div class="page-product__layout">
          <!-- GALERIA -->
          <div class="product-gallery animate-in">
            <div class="product-gallery__main" id="galleryMain">
              ${mainImg
        ? `<img src="${mainImg}" alt="${product.name}">`
        : `<div class="product-card__no-image">${ICONS.image}</div>`
      }
            </div>
            ${product.images && product.images.length > 1 ? `
              <div class="product-gallery__thumbs">
                ${product.images.map((img, i) => `
                  <button class="product-gallery__thumb ${i === 0 ? 'product-gallery__thumb--active' : ''}"
                          onclick="selectGalleryImage(${i}, '${img.image}')"
                          aria-label="Ver imagem ${i + 1}">
                    <img src="${img.image}" alt="${product.name} - imagem ${i + 1}">
                  </button>
                `).join('')}
              </div>
            ` : ''}
          </div>

          <!-- INFO -->
          <div class="product-info animate-in" style="animation-delay: 100ms">
            ${product.is_featured ? `<span class="product-info__badge">Destaque</span>` : ''}
            
            <h1 class="product-info__name">${product.name}</h1>
            <p class="product-info__price">${formatPrice(product.price)}</p>

            ${product.description ? `
              <p class="product-info__desc">${product.description}</p>
            ` : ''}

            <div class="product-info__divider"></div>

            <!-- TAMANHOS -->
            ${sizes.length > 0 ? `
              <div class="size-selector">
                <label class="size-selector__label">Tamanho</label>
                <div class="size-selector__options" id="sizeOptions">
                  ${sizes.map(size => `
                    <button class="size-option" data-size="${size}" onclick="selectSize(this, '${size}')">
                      ${size}
                    </button>
                  `).join('')}
                </div>
              </div>
            ` : ''}

           

            <!-- CORES -->
            ${colors.length > 0 ? `
              <div class="color-selector">
                <label class="color-selector__label">Cor</label>
                <div class="color-selector__options" id="colorOptions">
                  ${colors.map(color => `
                    <button class="color-option" 
                            data-color="${color.name}" 
                            data-hex="${color.hex}"
                            onclick="selectColor(this, '${color.name}', '${color.hex}')">
                      <span class="color-option__dot" style="background-color: ${color.hex};"></span>
                      <span class="color-option__name">${color.name}</span>
                    </button>
                  `).join('')}
                </div>
              </div>
            ` : ''}
        

            <!-- QUANTIDADE + BOTÃO -->
            <div class="product-info__actions">
              <div class="qty-control">
                <button class="qty-control__btn" onclick="changeProductQty(-1)" aria-label="Diminuir quantidade">
                  ${ICONS.minus}
                </button>
                <span class="qty-control__value" id="productQty">1</span>
                <button class="qty-control__btn" onclick="changeProductQty(1)" aria-label="Aumentar quantidade">
                  ${ICONS.plus}
                </button>
              </div>
              <button class="btn btn--primary btn--lg" onclick="addCurrentToCart(${product.id})">
                ${ICONS.bag}
                Adicionar ao carrinho
              </button>
            </div>
          </div>
        </div>
      </section>
      ${renderFooter()}
    `;

    // Estado local da página de produto
    window._productPageState = {
      selectedSize: null,
      selectedColor: null,
      quantity: 1,
    };

  } catch (error) {
    console.error('Erro ao carregar produto:', error);
    app.innerHTML = renderErrorState(
      'Erro ao carregar produto',
      'Verifique sua conexão e tente novamente.',
      () => renderProductPage(productId)
    );
  }
}

/**
 * Troca imagem principal na galeria
 */
function selectGalleryImage(index, imageUrl) {
  const mainEl = document.getElementById('galleryMain');
  mainEl.innerHTML = `<img src="${imageUrl}" alt="Produto">`;

  // Atualiza thumb ativa
  document.querySelectorAll('.product-gallery__thumb').forEach((thumb, i) => {
    thumb.classList.toggle('product-gallery__thumb--active', i === index);
  });
}

/**
 * Seleciona um tamanho
 */
function selectSize(btn, size) {
  document.querySelectorAll('.size-option').forEach(el => el.classList.remove('size-option--active'));
  btn.classList.add('size-option--active');
  window._productPageState.selectedSize = size;
}

/**
 * Seleciona uma cor
 */
/**
 * Seleciona uma cor
 */
function selectColor(btn, colorName, colorHex) {
  document.querySelectorAll('.color-option').forEach(el => el.classList.remove('color-option--active'));
  btn.classList.add('color-option--active');
  window._productPageState.selectedColor = colorName;
  window._productPageState.selectedColorHex = colorHex;  // ✅ salva hex também
}

/**
 * Altera a quantidade no detalhe do produto
 */
function changeProductQty(delta) {
  const state = window._productPageState;
  state.quantity = Math.max(1, state.quantity + delta);
  document.getElementById('productQty').textContent = state.quantity;
}

/**
 * Adiciona o produto atual ao carrinho
 */
function addCurrentToCart(productId) {
  const product = findProductById(productId, productsCache);
  if (!product) return;

  const state = window._productPageState;
  const sizes = parseSizes(product.available_sizes);
  const colors = parseColors(product.available_colors);

  // Validação: se tem tamanhos, precisa selecionar
  if (sizes.length > 0 && !state.selectedSize) {
    showToast('Selecione um tamanho');
    return;
  }

  // Validação: se tem cores, precisa selecionar
  if (colors.length > 0 && !state.selectedColor) {
    showToast('Selecione uma cor');
    return;
  }

  Cart.addItem({
    productId: product.id,
    name: product.name,
    price: product.price,
    image: getMainImage(product.images),
    quantity: state.quantity,
    selectedSize: state.selectedSize,
    selectedColor: state.selectedColor,
    selectedColorHex: state.selectedColorHex,  // ✅ adiciona hex
  });

  showToast('Adicionado ao carrinho');
}

/**
 * Loading state da página de produto
 */
function renderProductLoading() {
  return `
    <section class="page-product container">
      <div class="skeleton" style="width: 140px; height: 20px; margin-bottom: var(--space-6);"></div>
      <div class="page-product__layout">
        <div class="skeleton" style="aspect-ratio: 3/4; border-radius: var(--radius-xl);"></div>
        <div style="display: flex; flex-direction: column; gap: var(--space-4);">
          <div class="skeleton" style="width: 60%; height: 32px;"></div>
          <div class="skeleton" style="width: 30%; height: 28px;"></div>
          <div class="skeleton" style="width: 100%; height: 60px;"></div>
          <div class="skeleton" style="width: 100%; height: 1px;"></div>
          <div class="skeleton" style="width: 40%; height: 20px;"></div>
          <div style="display: flex; gap: var(--space-2);">
            <div class="skeleton" style="width: 44px; height: 44px;"></div>
            <div class="skeleton" style="width: 44px; height: 44px;"></div>
            <div class="skeleton" style="width: 44px; height: 44px;"></div>
          </div>
        </div>
      </div>
    </section>
  `;
}
