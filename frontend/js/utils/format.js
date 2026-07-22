/* =============================================
   UTILITÁRIOS DE FORMATAÇÃO
   ============================================= */

/**
 * Formata um valor numérico como moeda brasileira
 * @param {number|string} value 
 * @returns {string} ex: "R$ 85,00"
 */
function formatPrice(value) {
  const num = typeof value === 'string' ? parseFloat(value) : value;
  return num.toLocaleString(CONFIG.CURRENCY_LOCALE, {
    style: 'currency',
    currency: CONFIG.CURRENCY,
  });
}

/**
 * Pega a imagem principal do produto.
 * Se tiver uma com is_main = true, usa ela.
 * Senão, pega a primeira da lista.
 * Se não tiver imagem, retorna null.
 * @param {Array} images 
 * @returns {string|null}
 */
function getMainImage(images) {
  if (!images || images.length === 0) return null;
  const main = images.find(img => img.is_main);
  return main ? main.image : images[0].image;
}

/**
 * Transforma string de tamanhos "P,M,G,GG" em array ["P","M","G","GG"]
 * @param {string} sizesStr 
 * @returns {string[]}
 */
/**
 * Transforma string de tamanhos "P,M,G,GG" em array ["P","M","G","GG"]
 * OU array de objetos [{"id": 1, "name": "P"}] em array ["P","M","G"]
 * @param {string|Object[]} sizesStr 
 * @returns {string[]}
 */
function parseSizes(sizesStr) {
  // Se é array de objetos {"id": 1, "name": "P"}
  if (Array.isArray(sizesStr) && sizesStr.length > 0 && typeof sizesStr[0] === 'object') {
    return sizesStr.map(s => s.name);
  }
  
  // Se é array de números [1, 2, 3]
  if (Array.isArray(sizesStr)) {
    return [];
  }
  
  // Se é string "P,M,G"
  if (!sizesStr || typeof sizesStr !== 'string') return [];
  if (sizesStr.trim() === '') return [];
  return sizesStr.split(',').map(s => s.trim()).filter(Boolean);
}

/**
 * Transforma string de cores "preto, bege" em array ["preto","bege"]
 * OU array de objetos [{"id": 1, "name": "Preto"}] em array ["Preto","Azul"]
 * @param {string|Object[]} colorsStr 
 * @returns {string[]}
 */
function parseColors(colorsArr) {
  // Se é array de objetos {"name": "...", "hex": "..."}
  if (Array.isArray(colorsArr) && colorsArr.length > 0) {
    return colorsArr.map(c => ({
      name: c.name,
      hex: c.hex
    }));
  }
  
  // Se é array de números ou qualquer outra coisa
  if (Array.isArray(colorsArr)) {
    return [];
  }
  
  // Se é string "preto,bege"
  if (!colorsArr || typeof colorsArr !== 'string') return [];
  if (colorsArr.trim() === '') return [];
  return colorsArr.split(',').map(c => c.trim()).filter(Boolean);
}

/**
 * Capitaliza primeira letra
 * @param {string} str 
 * @returns {string}
 */
function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}
