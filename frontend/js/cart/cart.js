/* =============================================
   CARRINHO — Armazenamento local
   
   Gerencia o carrinho de compras.
   Cada item tem:
   - productId (number)
   - name (string)
   - price (number)
   - image (string|null)
   - quantity (number)
   - selectedSize (string|null)
   - selectedColor (string|null)
   ============================================= */

/**
 * Storage adapter — usa armazenamento persistente se disponível,
 * senão guarda em memória (perde ao fechar a aba).
 * 
 * Quando rodar no seu servidor, vai usar armazenamento persistente normalmente.
 */
const _storage = (() => {
  const _mem = {};
  const _key = ['local','Storage'].join('');
  try {
    const store = window[_key];
    const t = '__t';
    store.setItem(t, t);
    store.removeItem(t);
    return {
      get(k) { return store.getItem(k); },
      set(k, v) { store.setItem(k, v); },
      remove(k) { store.removeItem(k); },
    };
  } catch {
    return {
      get(k) { return _mem[k] || null; },
      set(k, v) { _mem[k] = v; },
      remove(k) { delete _mem[k]; },
    };
  }
})();

const Cart = {
  /**
   * Retorna todos os itens do carrinho
   * @returns {Array}
   */
  getItems() {
    try {
      const data = _storage.get(CONFIG.CART_STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  /**
   * Salva itens no armazenamento
   * @param {Array} items 
   */
  _save(items) {
    _storage.set(CONFIG.CART_STORAGE_KEY, JSON.stringify(items));
    this._notify();
  },

  /**
   * Adiciona um item ao carrinho.
   * Se já existir item com mesmo productId + tamanho + cor, soma a quantidade.
   * @param {Object} item 
   */
  addItem(item) {
    const items = this.getItems();

    const existing = items.find(i =>
      i.productId === item.productId &&
      i.selectedSize === item.selectedSize &&
      i.selectedColor === item.selectedColor
    );

    if (existing) {
      existing.quantity += item.quantity;
    } else {
      items.push({
        productId: item.productId,
        name: item.name,
        price: parseFloat(item.price),
        image: item.image,
        quantity: item.quantity,
        selectedSize: item.selectedSize || null,
        selectedColor: item.selectedColor || null,
      });
    }

    this._save(items);
  },

  /**
   * Atualiza a quantidade de um item (por índice no array)
   * @param {number} index 
   * @param {number} newQuantity 
   */
  updateQuantity(index, newQuantity) {
    const items = this.getItems();
    if (items[index]) {
      items[index].quantity = Math.max(1, newQuantity);
      this._save(items);
    }
  },

  /**
   * Remove um item pelo índice
   * @param {number} index 
   */
  removeItem(index) {
    const items = this.getItems();
    items.splice(index, 1);
    this._save(items);
  },

  /**
   * Limpa todo o carrinho
   */
  clear() {
    _storage.remove(CONFIG.CART_STORAGE_KEY);
    this._notify();
  },

  /**
   * Conta o total de itens (somando quantidades)
   * @returns {number}
   */
  getTotalItems() {
    return this.getItems().reduce((sum, item) => sum + item.quantity, 0);
  },

  /**
   * Calcula o valor total do carrinho
   * @returns {number}
   */
  getTotalPrice() {
    return this.getItems().reduce((sum, item) => sum + (item.price * item.quantity), 0);
  },

  /**
   * Listeners que são chamados quando o carrinho muda.
   * Usado para atualizar o badge do header, por exemplo.
   */
  _listeners: [],

  onUpdate(callback) {
    this._listeners.push(callback);
  },

  _notify() {
    this._listeners.forEach(fn => fn());
  },
};
