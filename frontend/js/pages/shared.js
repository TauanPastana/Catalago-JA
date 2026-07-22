/* =============================================
   COMPONENTES COMPARTILHADOS
   ============================================= */

/**
 * Renderiza estado de erro com botão de retry
 * @param {string} title 
 * @param {string} text 
 * @param {Function} retryFn 
 * @returns {string}
 */
function renderErrorState(title, text, retryFn) {
  // Guarda a função no window para o onclick funcionar
  window._retryFn = retryFn;

  return `
    <div class="state-container animate-fade">
      <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
        <circle cx="12" cy="12" r="10"/>
        <line x1="12" y1="8" x2="12" y2="12"/>
        <line x1="12" y1="16" x2="12.01" y2="16"/>
      </svg>
      <h3 class="state-container__title">${title}</h3>
      <p class="state-container__text">${text}</p>
      <button class="btn btn--primary" onclick="window._retryFn()">
        Tentar novamente
      </button>
    </div>
  `;
}

/**
 * Renderiza o footer
 * @returns {string}
 */
function renderFooter() {
  return `
    <footer class="footer">
      <div class="container">
        <p class="footer__text">
          ${CONFIG.STORE_NAME} &middot; 
          <a href="https://github.com/TauanPastana/TauanPastana.git" target="_blank" rel="noopener noreferrer">
            Desenvolvido por Tauan Pastana
          </a>
        </p>
      </div>
    </footer>
  `;
}
