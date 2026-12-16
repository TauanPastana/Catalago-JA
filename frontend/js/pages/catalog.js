/* =============================================
   PÁGINA: CATÁLOGO (HOME)
   ============================================= */

/**
 * Renderiza a página do catálogo
 */
async function renderCatalogPage() {
  app.innerHTML = renderLoadingGrid();

  try {
    // Busca produtos e categorias em paralelo
    const [products, categories] = await Promise.all([
      productsCache ? Promise.resolve(productsCache) : fetchProducts(),
      categoriesCache ? Promise.resolve(categoriesCache) : fetchCategories(),
    ]);

    // Guarda no cache
    productsCache = products;
    categoriesCache = categories;

    // Filtra apenas ativos
    const activeProducts = products.filter(p => p.is_active);

    app.innerHTML = `
      <section class="page-catalog container">
        <div class="page-catalog__filters animate-in" style="animation-delay: 50ms">
          ${renderCategoryFilters(categories)}
        </div>

        <p class="page-catalog__count animate-in" style="animation-delay: 100ms">
          <span id="productsCount">${activeProducts.length} produto${activeProducts.length !== 1 ? 's' : ''}</span>
        </p>

        <div class="product-grid" id="productGrid">
          ${renderProductCards(activeProducts)}
        </div>
      </section>
      ${renderFooter()}
    `;

    // Adiciona filtro de categoria
    setupCategoryFilter();
  } catch (error) {
    console.error('Erro ao carregar catálogo:', error);
    app.innerHTML = renderErrorState(
      'Não foi possível carregar os produtos',
      'Verifique se o servidor da API está rodando e tente novamente.',
      () => renderCatalogPage()
    );
  }
}

/**
 * Renderiza os chips de filtro por categoria.
 * 
 * NOTA: A API /produtos não retorna category nos dados,
 * então este filtro depende da API aceitar o parâmetro category.
 */
function renderCategoryFilters(categories) {
  if (!categories || categories.length === 0) return '';

  const chips = categories.map(cat =>
    `<button class="filter-chip" data-category="${cat.slug}">${cat.name}</button>`
  ).join('');

  return `
    <div class="filters-bar">
      <button class="filter-chip filter-chip--active" data-category="all">Todos</button>
      ${chips}
    </div>
  `;
}

/**
 * Ativa o filtro por categoria nos chips.
 */
async function setupCategoryFilter() {
  const chips = document.querySelectorAll('.filter-chip');

  chips.forEach(chip => {
    chip.addEventListener('click', async () => {
      chips.forEach(c => c.classList.remove('filter-chip--active'));
      chip.classList.add('filter-chip--active');

      const category = chip.dataset.category;
      const grid = document.getElementById('productGrid');
      const count = document.getElementById('productsCount');

      grid.innerHTML = renderLoadingGrid();

      try {
        const params = new URLSearchParams();
        if (category !== 'all') params.append('category', category);

        const response = await fetch(`${CONFIG.API_BASE}/produtos?${params.toString()}`);
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const products = await response.json();
        const activeProducts = products.filter(p => p.is_active);

        grid.innerHTML = activeProducts.length > 0
          ? renderProductCards(activeProducts)
          : renderEmptyStateInline('Nenhum produto nesta categoria');

        count.textContent = `${activeProducts.length} produto${activeProducts.length !== 1 ? 's' : ''}`;
      } catch (error) {
        console.error('Erro ao filtrar produtos:', error);
        grid.innerHTML = renderEmptyStateInline('Erro ao carregar produtos');
      }
    });
  });
}

/**
 * Renderiza os cards de produtos
 * @param {Array} products
 * @returns {string}
 */
function renderProductCards(products) {
  return products.map((product, index) => {
    const mainImg = getMainImage(product.images);
    const colors = parseColors(product.available_colors);

    return `
      <article class="product-card animate-in" 
               style="animation-delay: ${Math.min(index * 50, 350)}ms"
               onclick="navigate('#/produto/${product.id}')"
               role="link"
               tabindex="0"
               aria-label="Ver detalhes de ${product.name}">
        <div class="product-card__image-wrap">
          ${mainImg 
            ? `<img class="product-card__image" src="${mainImg}" alt="${product.name}" loading="lazy">`
            : `<div class="product-card__no-image">${ICONS.image}</div>`
          }
          ${product.is_featured ? `<span class="product-card__badge">Destaque</span>` : ''}
        </div>
        <div class="product-card__body">
          <h3 class="product-card__name">${product.name}</h3>
          <p class="product-card__price">${formatPrice(product.price)}</p>
          ${colors.length > 0 ? `
            <div class="product-card__colors">
              ${colors.map(c => `<span class="product-card__color-dot" style="background-color: ${c.hex};" title="${c.name}"></span>`).join('')}
            </div>
          ` : ''}
        </div>
      </article>
    `;
  }).join('');
}

/**
 * Renderiza grid de loading skeleton
 */
function renderLoadingGrid() {
  const skeletons = Array(8).fill(0).map(() => `
    <div class="skeleton-card">
      <div class="skeleton-card__image skeleton"></div>
      <div class="skeleton-card__body">
        <div class="skeleton-card__line skeleton"></div>
        <div class="skeleton-card__line skeleton skeleton-card__line--short"></div>
        <div class="skeleton-card__line skeleton skeleton-card__line--price"></div>
      </div>
    </div>
  `).join('');

  return `
    <section class="page-catalog container">
      <div class="page-catalog__header">
        <div class="skeleton" style="width: 240px; height: 36px; margin-bottom: 12px;"></div>
        <div class="skeleton" style="width: 320px; height: 20px;"></div>
      </div>
      <div class="product-grid" style="margin-top: var(--space-8)">
        ${skeletons}
      </div>
    </section>
  `;
}

/**
 * Inline empty (dentro do grid)
 */
function renderEmptyStateInline(message) {
  return `
    <div class="state-container" style="grid-column: 1 / -1;">
      ${ICONS.search}
      <h3 class="state-container__title">${message}</h3>
      <p class="state-container__text">Tente outra categoria ou volte mais tarde.</p>
    </div>
  `;
}