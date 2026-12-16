/* =============================================
   APP — Roteador e inicialização
   
   SPA simples usando hash (#) para navegação.
   Rotas:
     #/           → Catálogo (home)
     #/produto/4  → Detalhe do produto id=4
     #/carrinho   → Carrinho
   ============================================= */

// Cache dos produtos (evita re-fetch a cada navegação)
let productsCache = null;
let categoriesCache = null;

const app = document.getElementById('app');

/**
 * Inicializa o app
 */
function initApp() {
  renderHeader();
  updateCartBadge();

  // Atualiza badge quando carrinho muda
  Cart.onUpdate(updateCartBadge);

  // Roteamento por hash
  window.addEventListener('hashchange', handleRoute);
  handleRoute();
}

/**
 * Lê a hash e decide qual página renderizar
 */
function handleRoute() {
  const hash = window.location.hash || '#/';

  if (hash.startsWith('#/produto/')) {
    const id = parseInt(hash.split('/')[2]);
    renderProductPage(id);
  } else if (hash === '#/carrinho') {
    renderCartPage();
  } else {
    renderCatalogPage();
  }

  // Scroll pro topo
  window.scrollTo({ top: 0, behavior: 'instant' });
}

/**
 * Navegar para uma rota
 * @param {string} route 
 */
function navigate(route) {
  window.location.hash = route;
}

/**
 * Renderiza o header (fixo, sempre visível)
 */
function renderHeader() {
  const header = document.getElementById('header');
  header.innerHTML = `
    <div class="header__inner container">
      
      <a href="#/" class="header__logo" aria-label="Ir para o catálogo">
        <img src="http://127.0.0.1:8000/static/admin/img/logo.svg" alt="${CONFIG.STORE_NAME}" style="width: 60px; height: 50px; object-fit: contain; border-radius: 12px;">

      </a>
      
      <!-- Ícones de contato + Carrinho (extremidade direita) -->
      <div class="header__actions">
        
        <!-- Instagram -->
        <a href="https://www.instagram.com/joziaseannemultimarcasoficial?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw==" target="_blank" class="header__cart-btn" aria-label="Instagram">
          ${ICONS.instagram}
        </a>
        
        <!-- Carrinho -->
        <button class="header__cart-btn" onclick="navigate('#/carrinho')" aria-label="Abrir carrinho">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
            <line x1="3" y1="6" x2="21" y2="6"/>
            <path d="M16 10a4 4 0 0 1-8 0"/>
          </svg>
          <span id="cartBadge" class="header__cart-badge"></span>
        </button>
      </div>
    </div>
  `;
}

/**
 * Atualiza o badge do carrinho no header
 */
function updateCartBadge() {
  const badge = document.getElementById('cartBadge');
  if (badge) {
    const count = Cart.getTotalItems();
    badge.textContent = count > 0 ? count : '';
    badge.setAttribute('data-count', count);
  }
}

/**
 * Mostra um toast (notificação rápida)
 * @param {string} message 
 */
function showToast(message) {
  // Remove toast anterior se existir
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  document.body.appendChild(toast);

  // Mostra
  requestAnimationFrame(() => {
    toast.classList.add('toast--visible');
  });

  // Esconde depois de 2.5s
  setTimeout(() => {
    toast.classList.remove('toast--visible');
    setTimeout(() => toast.remove(), 400);
  }, 2500);
}

// =============================================
// ÍCONES SVG reutilizáveis
// =============================================

const ICONS = {
  arrowLeft: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/></svg>`,
  minus: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
  plus: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
  trash: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>`,
  whatsapp: `<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/></svg>`,
  instagram: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
</svg>`,
  bag: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>`,
  image: `<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>`,
  search: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
  emptyCart: `<svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>`,
};

// Inicia o app quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', initApp);
