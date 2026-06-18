/* ============================================================
   VOX Press, Inc. — Main JavaScript
   ============================================================ */

/* ---------- Sticky Header ---------- */
(function () {
  const header = document.getElementById('site-header');
  if (!header) return;

  const onScroll = () => {
    if (window.scrollY > 40) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

/* ---------- Mobile Nav Toggle ---------- */
(function () {
  const toggle = document.getElementById('nav-toggle');
  const nav    = document.getElementById('site-nav');
  if (!toggle || !nav) return;

  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });

  // Close on nav link click
  nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!nav.contains(e.target) && !toggle.contains(e.target)) {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    }
  });
})();

/* ---------- Book Filters ---------- */
(function () {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const bookCards  = document.querySelectorAll('.book-card');
  if (!filterBtns.length) return;

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;

      // Update active button
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      // Show/hide cards
      bookCards.forEach(card => {
        if (filter === 'all' || card.dataset.category === filter) {
          card.classList.remove('hidden');
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });
})();

/* ---------- Scroll Reveal ---------- */
(function () {
  const targets = document.querySelectorAll(
    '.pillar, .book-card, .program-card, .impact-card, .events-list li, .press-item'
  );

  if (!targets.length) return;

  // Stagger siblings in the same parent
  const seen = new Map();
  targets.forEach(el => {
    const parent = el.parentElement;
    const idx    = seen.get(parent) || 0;
    seen.set(parent, idx + 1);

    el.classList.add('reveal');
    if (idx === 1) el.classList.add('reveal-delay-1');
    if (idx === 2) el.classList.add('reveal-delay-2');
    if (idx === 3) el.classList.add('reveal-delay-3');
  });

  // Observe
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  targets.forEach(el => io.observe(el));
})();

/* ---------- Section reveals (bigger blocks) ---------- */
(function () {
  const sections = document.querySelectorAll('.section-header, .about-text, .artists-text, .support-text, .contact-text');

  sections.forEach(el => {
    el.classList.add('reveal');
  });

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08 }
  );

  sections.forEach(el => io.observe(el));
})();

/* ---------- Contact Form (demo handler) ---------- */
(function () {
  const form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const btn = form.querySelector('button[type="submit"]');
    const original = btn.textContent;

    btn.textContent = 'Message Sent!';
    btn.style.background = '#2a6e4a';
    btn.style.borderColor = '#2a6e4a';
    btn.disabled = true;

    setTimeout(() => {
      btn.textContent = original;
      btn.style.background = '';
      btn.style.borderColor = '';
      btn.disabled = false;
      form.reset();
    }, 3000);
  });
})();

/* ---------- Cart & Demo Checkout ---------- */
(function () {
  const addButtons   = document.querySelectorAll('.btn-add-cart');
  const cartToggle    = document.getElementById('cart-toggle');
  const cartDrawer     = document.getElementById('cart-drawer');
  const cartOverlay    = document.getElementById('cart-overlay');
  const cartClose      = document.getElementById('cart-close');
  const cartItemsEl    = document.getElementById('cart-items');
  const cartEmptyEl    = document.getElementById('cart-empty');
  const cartCountEl    = document.getElementById('cart-count');
  const cartSubtotalEl = document.getElementById('cart-subtotal');
  const checkoutBtn    = document.getElementById('cart-checkout-btn');
  const checkoutOverlay   = document.getElementById('checkout-overlay');
  const checkoutClose     = document.getElementById('checkout-close');
  const checkoutForm      = document.getElementById('checkout-form');
  const checkoutTotalEl   = document.getElementById('checkout-total');
  const checkoutFormView  = document.getElementById('checkout-form-view');
  const checkoutSuccess   = document.getElementById('checkout-success-view');
  const checkoutDone      = document.getElementById('checkout-done');

  if (!cartToggle || !cartDrawer) return;

  const STORAGE_KEY = 'voxpress-demo-cart';
  let cart = [];

  try {
    cart = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch (e) {
    cart = [];
  }

  const formatPrice = (n) => `$${n.toFixed(2)}`;

  const save = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  };

  const getSubtotal = () => cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  const render = () => {
    const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
    cartCountEl.textContent = totalQty;
    cartCountEl.classList.toggle('empty', totalQty === 0);

    cartItemsEl.innerHTML = '';

    if (!cart.length) {
      cartItemsEl.appendChild(cartEmptyEl);
      checkoutBtn.disabled = true;
    } else {
      cart.forEach(item => {
        const row = document.createElement('div');
        row.className = 'cart-item';
        row.innerHTML = `
          <div class="cart-item-title">${item.title}</div>
          <div class="cart-item-price">${formatPrice(item.price * item.qty)}</div>
          <div class="cart-item-qty">
            <button class="cart-qty-btn" data-action="dec" data-id="${item.id}" aria-label="Decrease quantity">&minus;</button>
            <span>${item.qty}</span>
            <button class="cart-qty-btn" data-action="inc" data-id="${item.id}" aria-label="Increase quantity">+</button>
          </div>
          <button class="cart-item-remove" data-action="remove" data-id="${item.id}">Remove</button>
        `;
        cartItemsEl.appendChild(row);
      });
      checkoutBtn.disabled = false;
    }

    const subtotal = getSubtotal();
    cartSubtotalEl.textContent = formatPrice(subtotal);
    checkoutTotalEl.textContent = formatPrice(subtotal);
    save();
  };

  const addToCart = (id, title, price) => {
    const existing = cart.find(item => item.id === id);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ id, title, price, qty: 1 });
    }
    render();
  };

  addButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const { id, title, price } = btn.dataset;
      addToCart(id, title, parseFloat(price));

      const original = btn.textContent;
      btn.textContent = 'Added ✓';
      btn.classList.add('added');
      setTimeout(() => {
        btn.textContent = original;
        btn.classList.remove('added');
      }, 1400);
    });
  });

  cartItemsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const { action, id } = btn.dataset;
    const item = cart.find(i => i.id === id);
    if (!item) return;

    if (action === 'inc') item.qty += 1;
    if (action === 'dec') item.qty = Math.max(1, item.qty - 1);
    if (action === 'remove') cart = cart.filter(i => i.id !== id);

    render();
  });

  const openCart = () => {
    cartDrawer.classList.add('open');
    cartOverlay.classList.add('open');
    cartDrawer.setAttribute('aria-hidden', 'false');
  };

  const closeCart = () => {
    cartDrawer.classList.remove('open');
    cartOverlay.classList.remove('open');
    cartDrawer.setAttribute('aria-hidden', 'true');
  };

  cartToggle.addEventListener('click', openCart);
  cartClose.addEventListener('click', closeCart);
  cartOverlay.addEventListener('click', closeCart);

  const openCheckout = () => {
    if (!cart.length) return;
    closeCart();
    checkoutFormView.hidden = false;
    checkoutSuccess.hidden = true;
    checkoutOverlay.classList.add('open');
  };

  const closeCheckout = () => {
    checkoutOverlay.classList.remove('open');
  };

  checkoutBtn.addEventListener('click', openCheckout);
  checkoutClose.addEventListener('click', closeCheckout);
  checkoutOverlay.addEventListener('click', (e) => {
    if (e.target === checkoutOverlay) closeCheckout();
  });

  checkoutForm.addEventListener('submit', (e) => {
    e.preventDefault();
    checkoutFormView.hidden = true;
    checkoutSuccess.hidden = false;
  });

  checkoutDone.addEventListener('click', () => {
    closeCheckout();
    cart = [];
    checkoutForm.reset();
    render();
  });

  render();
})();

/* ---------- Smooth anchor offset (account for fixed header) ---------- */
(function () {
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const id = link.getAttribute('href').slice(1);
      if (!id) return;
      const target = document.getElementById(id);
      if (!target) return;

      e.preventDefault();
      const headerH = document.getElementById('site-header').offsetHeight;
      const y = target.getBoundingClientRect().top + window.scrollY - headerH - 12;
      window.scrollTo({ top: y, behavior: 'smooth' });
    });
  });
})();
