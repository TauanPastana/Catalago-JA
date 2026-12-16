/* =============================================
   API: PRODUTOS, CATEGORIAS, MARCAS
   
   Todas as chamadas à API Django ficam aqui.
   ============================================= */

/**
 * Busca todos os produtos da API
 * @returns {Promise<Array>}
 */
async function fetchProducts() {
  const response = await fetch(`${CONFIG.API_BASE}/produtos`);
  if (!response.ok) {
    throw new Error(`Erro ao buscar produtos: ${response.status}`);
  }
  return response.json();
}

/**
 * Busca todas as categorias da API
 * @returns {Promise<Array>}
 */
async function fetchCategories() {
  const response = await fetch(`${CONFIG.API_BASE}/categorias`);
  if (!response.ok) {
    throw new Error(`Erro ao buscar categorias: ${response.status}`);
  }
  return response.json();
}



/**
 * Busca todas as marcas da API
 * @returns {Promise<Array>}
 */
async function fetchBrands() {
  const response = await fetch(`${CONFIG.API_BASE}/marcas`);
  if (!response.ok) {
    throw new Error(`Erro ao buscar marcas: ${response.status}`);
  }
  return response.json();
}

/**
 * Busca um produto pelo ID a partir da lista já carregada.
 * 
 * NOTA: A API atual não tem endpoint GET /produtos/:id.
 * Por isso, usamos os dados da listagem.
 * O ideal seria criar esse endpoint no backend.
 * 
 * @param {number} productId 
 * @param {Array} allProducts - lista completa de produtos (cache)
 * @returns {Object|null}
 */
function findProductById(productId, allProducts) {
  return allProducts.find(p => p.id === productId) || null;
}
