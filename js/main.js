/* ===========================
   LE GREENFIELD — MAIN JS
   =========================== */

// Cart State
let cart = JSON.parse(localStorage.getItem('greenfield_cart') || '[]');
let cartNote = '';

function saveCart() {
  localStorage.setItem('greenfield_cart', JSON.stringify(cart));
}

// ===========================
// NAVIGATION
// ===========================
function initNav() {
  const nav = document.querySelector('.nav');
  if (!nav) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 60) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  }, { passive: true });

  // Mark active link
  const links = nav.querySelectorAll('.nav-links a');
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  links.forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage) {
      link.style.color = 'var(--terre)';
    }
  });
}

// ===========================
// MOBILE MENU
// ===========================
function initMobileMenu() {
  const btn = document.querySelector('.nav-mobile-btn');
  const closeBtn = document.querySelector('.mobile-menu-close');
  const menu = document.querySelector('.mobile-menu');
  if (!btn || !menu) return;

  btn.addEventListener('click', () => menu.classList.add('open'));
  if (closeBtn) closeBtn.addEventListener('click', () => menu.classList.remove('open'));
  menu.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => menu.classList.remove('open'));
  });
}

// ===========================
// SCROLL ANIMATIONS
// ===========================
function initReveal() {
  const elements = document.querySelectorAll('.reveal, .photo-reveal');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  elements.forEach(el => observer.observe(el));

  // Footer fade
  const footer = document.querySelector('.footer');
  if (footer) {
    const footerObs = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) footer.classList.add('visible');
      });
    }, { threshold: 0.1 });
    footerObs.observe(footer);
  }
}

// ===========================
// CART FUNCTIONS
// ===========================
function updateCartBadge() {
  const badge = document.querySelector('.cart-badge');
  if (!badge) return;
  const total = cart.reduce((sum, item) => sum + item.qty, 0);
  badge.textContent = total;
  badge.classList.toggle('visible', total > 0);
}

function renderCartItems() {
  const itemsEl = document.querySelector('.cart-items');
  if (!itemsEl) return;

  if (cart.length === 0) {
    itemsEl.innerHTML = `
      <div class="cart-empty">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25">
          <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
          <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
        </svg>
        <p>La carte vous attend.</p>
      </div>`;
    return;
  }

  itemsEl.innerHTML = cart.map((item, i) => `
    <div class="cart-item">
      <div class="cart-item-top">
        <span class="cart-item-name">${item.name}</span>
        <span class="cart-item-price">${(item.price * item.qty).toLocaleString('fr-FR')} FCFA</span>
      </div>
      <div class="cart-item-controls">
        <button class="qty-btn" onclick="changeQty(${i}, -1)">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25"><line x1="5" y1="12" x2="19" y2="12"/></svg>
        </button>
        <span class="qty-num">${item.qty}</span>
        <button class="qty-btn" onclick="changeQty(${i}, 1)">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        </button>
        <button class="remove-btn" onclick="removeItem(${i})">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25">
            <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
            <path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
          </svg>
        </button>
      </div>
    </div>`).join('');

  // Update total
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const totalEl = document.querySelector('.cart-total span');
  if (totalEl) totalEl.textContent = `Total : ${total.toLocaleString('fr-FR')} FCFA`;
}

function changeQty(index, delta) {
  cart[index].qty += delta;
  if (cart[index].qty <= 0) cart.splice(index, 1);
  saveCart();
  updateCartBadge();
  renderCartItems();
}

function removeItem(index) {
  cart.splice(index, 1);
  saveCart();
  updateCartBadge();
  renderCartItems();
}

function addToCart(name, price) {
  const existing = cart.find(i => i.name === name);
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ name, price, qty: 1 });
  }
  saveCart();
  updateCartBadge();
  renderCartItems();

  // Feedback animation on cart icon
  const icon = document.querySelector('.cart-float');
  if (icon) {
    icon.style.transform = 'scale(1.2)';
    setTimeout(() => icon.style.transform = '', 200);
  }
}

function sendWhatsApp() {
  if (cart.length === 0) return;
  const lines = cart.map(i => `— ${i.name} x${i.qty} · ${(i.price * i.qty).toLocaleString('fr-FR')} FCFA`).join('\n');
  const total = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  let msg = `Bonjour, voici ma commande :\n${lines}\nTotal : ${total.toLocaleString('fr-FR')} FCFA`;
  if (cartNote.trim()) msg += `\n${cartNote.trim()}`;
  window.open(`https://wa.me/22870486840?text=${encodeURIComponent(msg)}`, '_blank');
}

// ===========================
// CART DRAWER
// ===========================
function initCart() {
  updateCartBadge();
  renderCartItems();

  const floatBtn = document.querySelector('.cart-float');
  const overlay = document.querySelector('.cart-overlay');
  const drawer = document.querySelector('.cart-drawer');
  const closeBtn = document.querySelector('.cart-close');
  const noteTA = document.querySelector('.cart-note textarea');
  const whatsappBtn = document.querySelector('.cart-whatsapp');

  if (!floatBtn) return;

  floatBtn.addEventListener('click', () => {
    overlay.classList.add('open');
    drawer.classList.add('open');
    renderCartItems();
  });

  overlay.addEventListener('click', () => {
    overlay.classList.remove('open');
    drawer.classList.remove('open');
  });

  if (closeBtn) closeBtn.addEventListener('click', () => {
    overlay.classList.remove('open');
    drawer.classList.remove('open');
  });

  if (noteTA) noteTA.addEventListener('input', e => { cartNote = e.target.value; });
  if (whatsappBtn) whatsappBtn.addEventListener('click', sendWhatsApp);
}

// ===========================
// ARROW DOWN PULSE
// ===========================
function initArrowPulse() {
  const arrow = document.querySelector('.arrow-down');
  if (!arrow) return;
  setInterval(() => {
    arrow.style.opacity = '0.7';
    setTimeout(() => arrow.style.opacity = '0.35', 1000);
  }, 3000);
}

// ===========================
// PAGE TRANSITIONS
// ===========================
function initPageTransition() {
  document.body.style.opacity = '0';
  document.body.style.transition = 'opacity 300ms ease';
  setTimeout(() => document.body.style.opacity = '1', 50);

  document.querySelectorAll('a[href]').forEach(link => {
    const href = link.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('http') || href.startsWith('tel') || href.startsWith('mailto')) return;
    link.addEventListener('click', e => {
      e.preventDefault();
      document.body.style.opacity = '0';
      setTimeout(() => window.location.href = href, 300);
    });
  });
}

// ===========================
// INIT
// ===========================
document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initMobileMenu();
  initReveal();
  initCart();
  initArrowPulse();
  initPageTransition();
});
