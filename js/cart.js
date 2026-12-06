(() => {
  const KEY = 'drippy_cart';
  const SHIPPING_FREE_FROM = 79;   // spedizione gratuita sopra questa cifra
  const SHIPPING_COST = 5.90;      // costo spedizione sotto la soglia

  // ---- Storage ----
  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || []; }
    catch { return []; }
  }
  function save(cart) {
    localStorage.setItem(KEY, JSON.stringify(cart));
  }

  // ---- Utilità ----
  const totalQty = cart => cart.reduce((s, i) => s + i.qty, 0);
  const money = n => n.toFixed(2).replace('.', ',') + ' €';

  // Prende l'ultimo prezzo nel testo: "<s>159,90 €</s> 129,90 €" -> 129.90
  function parsePrice(text) {
    const nums = [...text.matchAll(/\d+,\d{2}/g)].map(m => parseFloat(m[0].replace(',', '.')));
    return nums.length ? nums[nums.length - 1] : 0;
  }

  function updateBadge(cart) {
    const el = document.getElementById('cartCount');
    if (el) el.textContent = totalQty(cart);
  }

  function addItem(item) {
    const cart = load();
    const found = cart.find(i => i.id === item.id);
    if (found) found.qty++;
    else cart.push({ ...item, qty: 1 });
    save(cart);
    updateBadge(cart);
  }

  function changeQty(id, delta) {
    let cart = load();
    const item = cart.find(i => i.id === id);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) cart = cart.filter(i => i.id !== id);
    save(cart);
    updateBadge(cart);
    render();
  }

  function removeItem(id) {
    const cart = load().filter(i => i.id !== id);
    save(cart);
    updateBadge(cart);
    render();
  }

  // ---- Pulsanti "Aggiungi al carrello" (home ed elettronica) ----
  document.querySelectorAll('.product .add').forEach(btn => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.product');
      const name = card.querySelector('.name').textContent.trim();
      const price = parsePrice(card.querySelector('.price').textContent);
      const img = card.querySelector('img');

      addItem({
        id: name.toLowerCase().replace(/\s+/g, '-'),
        name,
        price,
        image: img ? img.getAttribute('src') : ''
      });

      const old = btn.textContent;
      btn.textContent = 'Aggiunto';
      setTimeout(() => { btn.textContent = old; }, 1200);
    });
  });

  // ---- Pagina carrello (carrello.html) ----
  function render() {
    const list = document.getElementById('cartList');
    if (!list) return;

    const cart = load();
    const emptyEl = document.getElementById('cartEmpty');
    const summaryEl = document.getElementById('cartSummary');

    list.textContent = '';
    updateBadge(cart);

    if (cart.length === 0) {
      emptyEl.hidden = false;
      summaryEl.hidden = true;
      return;
    }
    emptyEl.hidden = true;
    summaryEl.hidden = false;

    let subtotal = 0;

    cart.forEach(item => {
      subtotal += item.price * item.qty;

      const row = document.createElement('div');
      row.className = 'cart-item';

      // Miniatura
      if (item.image) {
        const img = document.createElement('img');
        img.src = item.image;
        img.alt = item.name;
        img.className = 'cart-thumb';
        row.appendChild(img);
      } else {
        const ph = document.createElement('div');
        ph.className = 'cart-thumb cart-thumb--empty';
        ph.textContent = 'Foto';
        row.appendChild(ph);
      }

      // Nome e prezzo unitario
      const info = document.createElement('div');
      info.className = 'cart-info';
      const name = document.createElement('p');
      name.className = 'cart-name';
      name.textContent = item.name;
      const unit = document.createElement('p');
      unit.className = 'cart-unit';
      unit.textContent = money(item.price);
      info.append(name, unit);
      row.appendChild(info);

      // Quantità
      const qty = document.createElement('div');
      qty.className = 'qty';
      const minus = document.createElement('button');
      minus.textContent = '−';
      minus.dataset.act = 'minus';
      minus.dataset.id = item.id;
      const n = document.createElement('span');
      n.textContent = item.qty;
      const plus = document.createElement('button');
      plus.textContent = '+';
      plus.dataset.act = 'plus';
      plus.dataset.id = item.id;
      qty.append(minus, n, plus);
      row.appendChild(qty);

      // Totale riga e rimozione
      const side = document.createElement('div');
      side.className = 'cart-side';
      const lineTotal = document.createElement('p');
      lineTotal.className = 'cart-line';
      lineTotal.textContent = money(item.price * item.qty);
      const remove = document.createElement('button');
      remove.className = 'remove';
      remove.textContent = 'Rimuovi';
      remove.dataset.act = 'remove';
      remove.dataset.id = item.id;
      side.append(lineTotal, remove);
      row.appendChild(side);

      list.appendChild(row);
    });

    // Riepilogo
    const shipping = subtotal >= SHIPPING_FREE_FROM ? 0 : SHIPPING_COST;
    const total = subtotal + shipping;

    document.getElementById('subtotal').textContent = money(subtotal);
    document.getElementById('shipping').textContent = shipping === 0 ? 'Gratuita' : money(shipping);
    document.getElementById('total').textContent = money(total);
    document.getElementById('shippingHint').textContent =
      subtotal >= SHIPPING_FREE_FROM
        ? ''
        : `Mancano ${money(SHIPPING_FREE_FROM - subtotal)} per la spedizione gratuita.`;
  }

  // Un solo listener per tutti i pulsanti della lista
  const list = document.getElementById('cartList');
  if (list) {
    list.addEventListener('click', e => {
      const btn = e.target.closest('button[data-act]');
      if (!btn) return;
      const id = btn.dataset.id;
      if (btn.dataset.act === 'plus') changeQty(id, 1);
      if (btn.dataset.act === 'minus') changeQty(id, -1);
      if (btn.dataset.act === 'remove') removeItem(id);
    });
  }

  // Avvio
  updateBadge(load());
  render();
})();