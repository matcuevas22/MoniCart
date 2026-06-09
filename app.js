const products = [
  {
    id: 1,
    name: 'Aura 24" IPS',
    tag: 'Gaming',
    price: 179000,
    description: 'Pantalla 165 Hz, colores vibrantes y un diseño slim ideal para estudio y juegos.',
    image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=80',
    specs: ['24" Full HD', '165 Hz', '1 ms', 'USB-C']
  },
  {
    id: 2,
    name: 'Studio 27" 4K',
    tag: 'Diseño',
    price: 259000,
    description: 'Resolución 4K UHD con excelente precisión para edición, diseño y multitarea.',
    image: 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=900&q=80',
    specs: ['27" 4K UHD', 'HDR', '90 W USB-C', 'Pivot']
  },
  {
    id: 3,
    name: 'PlayOne 32" OLED',
    tag: 'Pro',
    price: 349000,
    description: 'Negros profundos y brillo de alto rendimiento para contenido premium y gaming.',
    image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=900&q=80',
    specs: ['32" OLED', '120 Hz', '0.03 ms', 'HDMI 2.1']
  },
  {
    id: 4,
    name: 'Office 24" FHD',
    tag: 'Oficina',
    price: 129000,
    description: 'Modelo eficiente y cómodo para trabajo diario, videollamadas y productividad.',
    image: 'https://images.unsplash.com/photo-1516321497487-e288fb19713f?auto=format&fit=crop&w=900&q=80',
    specs: ['24" Full HD', '75 Hz', 'Flicker-Free', 'Ergonomía']
  },
  {
    id: 5,
    name: 'ViewLite 34" UWQHD',
    tag: 'Multitarea',
    price: 299000,
    description: 'Formato ultrawide para edición, programación y productividad con más espacio visual.',
    image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=80',
    specs: ['34" UWQHD', '144 Hz', 'PIP/PBP', 'USB 3.0']
  },
  {
    id: 6,
    name: 'EcoView 27" QHD',
    tag: 'Sostenible',
    price: 219000,
    description: 'Diseño responsable con excelente equilibrio entre brillo, color y costo.',
    image: 'https://images.unsplash.com/photo-1547082299-de196ea013d6?auto=format&fit=crop&w=900&q=80',
    specs: ['27" QHD', '100 Hz', 'Low Blue Light', 'VESA']
  }
];

const CART_KEY = 'monicart-cart';

function loadCart() {
  try {
    const saved = localStorage.getItem(CART_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch (error) {
    return [];
  }
}

const cart = loadCart();

const productGrid = document.getElementById('product-grid');
const cartItems = document.getElementById('cart-items');
const navLinks = document.querySelectorAll('.nav-link');
const subtotalEl = document.getElementById('subtotal');
const shippingEl = document.getElementById('shipping');
const totalEl = document.getElementById('total');
const cartCountEl = document.getElementById('cart-count');
const checkoutBtn = document.getElementById('checkout-btn');

function formatCurrency(value) {
  return new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 }).format(value);
}

function renderProducts() {
  if (!productGrid) return;

  productGrid.innerHTML = products
    .map(
      (product) => `
        <article class="product-card">
          <img class="product-image" src="${product.image}" alt="${product.name}" />
          <div class="product-top">
            <div>
              <span class="product-tag">${product.tag}</span>
              <p class="product-name">${product.name}</p>
            </div>
            <span class="product-price">${formatCurrency(product.price)}</span>
          </div>
          <p class="product-copy">${product.description}</p>
          <ul class="spec-list">${product.specs.map((spec) => `<li>${spec}</li>`).join('')}</ul>
          <button class="add-btn" data-add="${product.id}">Agregar al carrito</button>
        </article>
      `
    )
    .join('');
}

function findCartItem(productId) {
  return cart.find((item) => item.id === productId);
}

function updateCart() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = count > 0 ? (subtotal >= 75000 ? 0 : 6000) : 0;
  const total = subtotal + shipping;

  if (cartCountEl) cartCountEl.textContent = `${count} ${count === 1 ? 'producto' : 'productos'}`;
  if (subtotalEl) subtotalEl.textContent = formatCurrency(subtotal);
  if (shippingEl) shippingEl.textContent = shipping === 0 ? 'Gratis' : formatCurrency(shipping);
  if (totalEl) totalEl.textContent = formatCurrency(total);
  if (checkoutBtn) checkoutBtn.disabled = count === 0;

  localStorage.setItem(CART_KEY, JSON.stringify(cart));

  if (cart.length === 0) {
    cartItems.innerHTML = '<p class="empty-state">Aún no has agregado monitores. Elige un modelo para empezar.</p>';
    return;
  }

  cartItems.innerHTML = cart
    .map(
      (item) => `
        <article class="cart-item">
          <div class="cart-row">
            <div>
              <div class="item-title">${item.name}</div>
              <div class="item-price">${formatCurrency(item.price)} c/u</div>
            </div>
            <strong>${formatCurrency(item.price * item.quantity)}</strong>
          </div>
          <div class="cart-row">
            <div class="qty-controls">
              <button class="qty-btn" data-decrease="${item.id}" aria-label="Restar ${item.name}">−</button>
              <span class="qty-value">${item.quantity}</span>
              <button class="qty-btn" data-increase="${item.id}" aria-label="Sumar ${item.name}">+</button>
            </div>
            <button class="add-btn" data-remove="${item.id}" style="width:auto; padding:8px 10px;">Eliminar</button>
          </div>
        </article>
      `
    )
    .join('');
}

function addToCart(productId) {
  const product = products.find((item) => item.id === Number(productId));
  if (!product) return;

  const existing = findCartItem(productId);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ id: product.id, name: product.name, price: product.price, quantity: 1 });
  }

  updateCart();
}

function changeQuantity(productId, delta) {
  const item = findCartItem(productId);
  if (!item) return;

  item.quantity += delta;
  if (item.quantity <= 0) {
    const index = cart.findIndex((entry) => entry.id === productId);
    cart.splice(index, 1);
  }

  updateCart();
}

function removeFromCart(productId) {
  const index = cart.findIndex((item) => item.id === productId);
  if (index >= 0) cart.splice(index, 1);
  updateCart();
}

if (productGrid) {
  productGrid.addEventListener('click', (event) => {
    const button = event.target.closest('[data-add]');
    if (!button) return;
    addToCart(button.getAttribute('data-add'));
  });
}

if (cartItems) {
  cartItems.addEventListener('click', (event) => {
    const increaseButton = event.target.closest('[data-increase]');
    if (increaseButton) {
      changeQuantity(Number(increaseButton.getAttribute('data-increase')), 1);
      return;
    }

    const decreaseButton = event.target.closest('[data-decrease]');
    if (decreaseButton) {
      changeQuantity(Number(decreaseButton.getAttribute('data-decrease')), -1);
      return;
    }

    const removeButton = event.target.closest('[data-remove]');
    if (removeButton) {
      removeFromCart(Number(removeButton.getAttribute('data-remove')));
    }
  });
}

if (checkoutBtn) {
  checkoutBtn.addEventListener('click', () => {
    if (cart.length === 0) return;
    checkoutBtn.textContent = '¡Selección lista!';
    setTimeout(() => {
      checkoutBtn.textContent = 'Confirmar selección';
    }, 1800);
  });
}

function updateActiveNav() {
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  navLinks.forEach((link) => {
    const targetPage = link.getAttribute('href').split('/').pop();
    link.classList.toggle('active', targetPage === currentPage);
  });
}

window.addEventListener('hashchange', updateActiveNav);

renderProducts();
updateCart();
updateActiveNav();
