/* ============================================================
   AURA PERFUMES — main.js
   Funcionalidades: Nav, Hero Slider, Filtros, Carrito,
   Wishlist, Newsletter, Toast, Cart Drawer, Scroll Header
   ============================================================ */

(function () {
  'use strict';

  /* ── DATOS DE PRODUCTOS ─────────────────────────────────── */
  const PRODUCTS = {
    1: { name: 'Rose Oud Elixir',    price: 38.00, color: 'product-card__img--rose'   },
    2: { name: 'Black Cedar Noir',   price: 42.00, color: 'product-card__img--dark'   },
    3: { name: 'Golden Amber Dusk',  price: 36.00, color: 'product-card__img--amber'  },
    4: { name: 'Jasmine Soleil',     price: 30.00, color: 'product-card__img--floral' },
    5: { name: 'Fougère Sauvage',    price: 40.00, color: 'product-card__img--green'  },
    6: { name: 'Smoke & Iris',       price: 44.00, color: 'product-card__img--smoke'  },
  };

  /* ── ESTADO GLOBAL ──────────────────────────────────────── */
  const state = {
    cart: [],        // [{ id, name, price, qty, color }]
    wishlist: [],    // [id, ...]
  };

  /* ══════════════════════════════════════════════════════════
     1. UTILIDADES
  ══════════════════════════════════════════════════════════ */
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.from((ctx || document).querySelectorAll(sel)); }

  function formatPrice(n) {
    return '$' + n.toFixed(2);
  }

  /* ── TOAST ─────────────────────────────────────────────── */
  let toastTimer = null;
  function showToast(msg) {
    const toast = $('#toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
  }

  /* ══════════════════════════════════════════════════════════
     2. HEADER — scroll shadow + sticky
  ══════════════════════════════════════════════════════════ */
  function initHeader() {
    const header = $('#header');
    if (!header) return;
    const onScroll = () => {
      header.style.boxShadow = window.scrollY > 10
        ? '0 2px 20px rgba(0,0,0,0.10)'
        : '0 1px 4px rgba(0,0,0,0.08)';
    };
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ══════════════════════════════════════════════════════════
     3. NAV MOBILE — burger + dropdowns
  ══════════════════════════════════════════════════════════ */
  function initNav() {
    const burger  = $('#nav-burger');
    const menu    = $('#nav-menu');
    const dropItems = $$('.nav__item--dropdown');

    // Burger toggle
    if (burger && menu) {
      burger.addEventListener('click', () => {
        const open = menu.classList.toggle('open');
        burger.setAttribute('aria-expanded', open);
        burger.classList.toggle('open', open);
        // Animación líneas burger
        const spans = $$('span', burger);
        if (open) {
          spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
          spans[1].style.opacity   = '0';
          spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
        } else {
          spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
        }
      });
    }

    // Cerrar menú al hacer click fuera
    document.addEventListener('click', (e) => {
      if (menu && !menu.contains(e.target) && !burger.contains(e.target)) {
        menu.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
        burger.classList.remove('open');
        const spans = $$('span', burger);
        spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
      }
    });

    // Dropdowns mobile — toggle al click
    dropItems.forEach(item => {
      const link = item.querySelector('.nav__link');
      if (!link) return;
      link.addEventListener('click', (e) => {
        if (window.innerWidth <= 768) {
          e.preventDefault();
          item.classList.toggle('open');
        }
      });
    });

    // Búsqueda en nav
    const searchInput = $('#search-input');
    if (searchInput) {
      searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && searchInput.value.trim()) {
          showToast(`Buscando: "${searchInput.value.trim()}"…`);
          searchInput.blur();
        }
      });
    }
  }

  /* ══════════════════════════════════════════════════════════
     4. HERO SLIDER
  ══════════════════════════════════════════════════════════ */
  function initHeroSlider() {
    const slides   = $$('.hero__slide');
    const dots     = $$('.hero__dot');
    const prevBtn  = $('#hero-prev');
    const nextBtn  = $('#hero-next');
    if (!slides.length) return;

    let current   = 0;
    let autoTimer = null;

    function goTo(idx) {
      slides[current].classList.remove('hero__slide--active');
      dots[current].classList.remove('hero__dot--active');
      current = (idx + slides.length) % slides.length;
      slides[current].classList.add('hero__slide--active');
      dots[current].classList.add('hero__dot--active');
    }

    function startAuto() {
      clearInterval(autoTimer);
      autoTimer = setInterval(() => goTo(current + 1), 5000);
    }

    function resetAuto() {
      startAuto();
    }

    if (prevBtn) prevBtn.addEventListener('click', () => { goTo(current - 1); resetAuto(); });
    if (nextBtn) nextBtn.addEventListener('click', () => { goTo(current + 1); resetAuto(); });

    dots.forEach((dot, i) => {
      dot.addEventListener('click', () => { goTo(i); resetAuto(); });
    });

    // Swipe táctil
    let touchStartX = 0;
    const heroEl = $('.hero');
    if (heroEl) {
      heroEl.addEventListener('touchstart', (e) => {
        touchStartX = e.touches[0].clientX;
      }, { passive: true });
      heroEl.addEventListener('touchend', (e) => {
        const diff = touchStartX - e.changedTouches[0].clientX;
        if (Math.abs(diff) > 40) { goTo(diff > 0 ? current + 1 : current - 1); resetAuto(); }
      }, { passive: true });
    }

    startAuto();
  }

  /* ══════════════════════════════════════════════════════════
     5. FILTROS DE PRODUCTOS
  ══════════════════════════════════════════════════════════ */
  function initFilters() {
    const filterBtns = $$('.filter-btn');
    const cards      = $$('.product-card');
    if (!filterBtns.length) return;

    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        // Actualizar botón activo
        filterBtns.forEach(b => b.classList.remove('filter-btn--active'));
        btn.classList.add('filter-btn--active');

        const filter = btn.dataset.filter;

        cards.forEach(card => {
          const match = filter === 'all' || card.dataset.category === filter;
          card.dataset.hidden = match ? 'false' : 'true';
          // Animación suave
          if (match) {
            card.style.display = '';
            requestAnimationFrame(() => { card.style.opacity = '1'; card.style.transform = ''; });
          } else {
            card.style.opacity = '0';
            card.style.transform = 'scale(0.95)';
            setTimeout(() => {
              if (card.dataset.hidden === 'true') card.style.display = 'none';
            }, 250);
          }
        });
      });
    });
  }

  /* ══════════════════════════════════════════════════════════
     6. CARRITO
  ══════════════════════════════════════════════════════════ */
  function cartTotal() {
    return state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  }

  function cartCount() {
    return state.cart.reduce((sum, item) => sum + item.qty, 0);
  }

  function updateCartUI() {
    // Badge contador
    const countEl = $('#cart-count');
    if (countEl) {
      const count = cartCount();
      countEl.textContent = count;
      countEl.style.display = count > 0 ? 'flex' : 'none';
    }

    // Cuerpo del drawer
    const body   = $('#cart-body');
    const footer = $('#cart-footer');
    const totalEl = $('#cart-total');
    if (!body) return;

    if (state.cart.length === 0) {
      body.innerHTML = '<p class="cart-drawer__empty">Tu carrito está vacío.</p>';
      if (footer) footer.hidden = true;
      return;
    }

    body.innerHTML = state.cart.map(item => `
      <div class="cart-item" data-id="${item.id}">
        <div class="cart-item__img ${item.color}"></div>
        <div class="cart-item__info">
          <p class="cart-item__name">${item.name}</p>
          <p class="cart-item__price">${formatPrice(item.price)}</p>
          <div style="display:flex;align-items:center;gap:10px;margin-top:6px;">
            <button class="cart-qty-btn" data-action="dec" data-id="${item.id}" aria-label="Quitar uno" style="width:26px;height:26px;border-radius:50%;border:1px solid #ccc;font-size:14px;display:flex;align-items:center;justify-content:center;">−</button>
            <span style="font-size:14px;font-weight:500;min-width:16px;text-align:center;">${item.qty}</span>
            <button class="cart-qty-btn" data-action="inc" data-id="${item.id}" aria-label="Añadir uno" style="width:26px;height:26px;border-radius:50%;border:1px solid #ccc;font-size:14px;display:flex;align-items:center;justify-content:center;">+</button>
            <button class="cart-item__remove" data-id="${item.id}">Eliminar</button>
          </div>
        </div>
      </div>
    `).join('');

    if (footer) footer.hidden = false;
    if (totalEl) totalEl.textContent = formatPrice(cartTotal());

    // Eventos de cantidad y eliminar
    $$('.cart-qty-btn', body).forEach(btn => {
      btn.addEventListener('click', () => {
        const id  = parseInt(btn.dataset.id);
        const act = btn.dataset.action;
        const item = state.cart.find(i => i.id === id);
        if (!item) return;
        if (act === 'inc') { item.qty++; }
        else { item.qty--; if (item.qty <= 0) state.cart = state.cart.filter(i => i.id !== id); }
        updateCartUI();
      });
    });

    $$('.cart-item__remove', body).forEach(btn => {
      btn.addEventListener('click', () => {
        const id = parseInt(btn.dataset.id);
        state.cart = state.cart.filter(i => i.id !== id);
        updateCartUI();
        showToast('Producto eliminado del carrito.');
      });
    });
  }

  function addToCart(id) {
    const product = PRODUCTS[id];
    if (!product) return;
    const existing = state.cart.find(i => i.id === id);
    if (existing) {
      existing.qty++;
    } else {
      state.cart.push({ id, name: product.name, price: product.price, qty: 1, color: product.color });
    }
    updateCartUI();
    showToast(`✓ ${product.name} añadido al carrito`);
    openCart();
  }

  /* ── Cart Drawer ────────────────────────────────────────── */
  function openCart() {
    const drawer = $('#cart-drawer');
    if (!drawer) return;
    drawer.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    $('#cart-close')?.focus();
  }

  function closeCart() {
    const drawer = $('#cart-drawer');
    if (!drawer) return;
    drawer.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    $('#cart-btn')?.focus();
  }

  function initCart() {
    const cartBtn  = $('#cart-btn');
    const closeBtn = $('#cart-close');
    const overlay  = $('#cart-overlay');

    if (cartBtn)  cartBtn.addEventListener('click', (e) => { e.preventDefault(); openCart(); });
    if (closeBtn) closeBtn.addEventListener('click', closeCart);
    if (overlay)  overlay.addEventListener('click', closeCart);

    // Cerrar con Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && $('#cart-drawer')?.classList.contains('open')) closeCart();
    });

    // Botones "Añadir al carrito"
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('.product-card__quick-add');
      if (btn) { addToCart(parseInt(btn.dataset.id)); }
    });

    // Botón "Seguir comprando" en drawer
    const keepShopping = $('.cart-drawer__footer .btn--ghost');
    if (keepShopping) keepShopping.addEventListener('click', (e) => { e.preventDefault(); closeCart(); });

    updateCartUI();
  }

  /* ══════════════════════════════════════════════════════════
     7. WISHLIST
  ══════════════════════════════════════════════════════════ */
  function initWishlist() {
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('.product-card__wishlist');
      if (!btn) return;
      const card = btn.closest('.product-card');
      const id   = parseInt(card?.dataset.id);
      if (!id) return;

      const idx = state.wishlist.indexOf(id);
      if (idx === -1) {
        state.wishlist.push(id);
        btn.classList.add('active');
        showToast(`❤ ${PRODUCTS[id]?.name} guardado en favoritos`);
      } else {
        state.wishlist.splice(idx, 1);
        btn.classList.remove('active');
        showToast(`${PRODUCTS[id]?.name} eliminado de favoritos`);
      }
    });
  }

  /* ══════════════════════════════════════════════════════════
     8. NEWSLETTER
  ══════════════════════════════════════════════════════════ */
  function initNewsletter() {
    const form   = $('#newsletter-form');
    const input  = $('#newsletter-email');
    const msg    = $('#newsletter-msg');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = input?.value.trim() || '';
      const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      if (!valid) {
        input?.classList.add('error');
        if (msg) { msg.textContent = 'Por favor ingresa un email válido.'; msg.className = 'newsletter__msg newsletter__msg--error'; }
        return;
      }

      input?.classList.remove('error');
      input.value = '';
      if (msg) { msg.textContent = '¡Gracias! Revisa tu correo para confirmar tu suscripción.'; msg.className = 'newsletter__msg newsletter__msg--success'; }
      showToast('¡Suscripción exitosa! 🎉');
      setTimeout(() => { if (msg) msg.textContent = ''; }, 5000);
    });

    input?.addEventListener('input', () => input.classList.remove('error'));
  }

  /* ══════════════════════════════════════════════════════════
     9. CATEGORY CARDS — click navegación
  ══════════════════════════════════════════════════════════ */
  function initCategoryCards() {
    $$('.category-card').forEach(card => {
      card.addEventListener('click', () => {
        const href = card.dataset.href;
        if (href && href !== '#') window.location.href = href;
      });
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') card.click();
      });
    });
  }

  /* ══════════════════════════════════════════════════════════
     10. SMOOTH SCROLL — enlaces internos
  ══════════════════════════════════════════════════════════ */
  function initSmoothScroll() {
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[href^="#"]');
      if (!link) return;
      const id = link.getAttribute('href').slice(1);
      const target = id ? document.getElementById(id) : null;
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }

  /* ══════════════════════════════════════════════════════════
     11. ANIMACIÓN AL HACER SCROLL (Intersection Observer)
  ══════════════════════════════════════════════════════════ */
  function initScrollAnimations() {
    if (!('IntersectionObserver' in window)) return;

    const style = document.createElement('style');
    style.textContent = `
      .aura-reveal { opacity: 0; transform: translateY(24px); transition: opacity 0.55s ease, transform 0.55s ease; }
      .aura-reveal.visible { opacity: 1; transform: translateY(0); }
    `;
    document.head.appendChild(style);

    const targets = [
      ...$$('.product-card'),
      ...$$('.testimonial-card'),
      ...$$('.category-card'),
      ...$$('.banner-ai__text'),
    ];

    targets.forEach(el => el.classList.add('aura-reveal'));

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          setTimeout(() => entry.target.classList.add('visible'), i * 60);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    targets.forEach(el => observer.observe(el));
  }

  /* ══════════════════════════════════════════════════════════
     12. PRODUCT CARDS — transiciones CSS para el filtro
  ══════════════════════════════════════════════════════════ */
  function initProductCardTransitions() {
    $$('.product-card').forEach(card => {
      card.style.transition = 'opacity 0.25s ease, transform 0.25s ease, box-shadow 0.45s cubic-bezier(0.22,1,0.36,1)';
    });
  }

  /* ══════════════════════════════════════════════════════════
     13. ACCESIBILIDAD — focus-visible global
  ══════════════════════════════════════════════════════════ */
  function initFocusVisible() {
    const style = document.createElement('style');
    style.textContent = `
      *:focus-visible {
        outline: 2px solid #C9A84C;
        outline-offset: 2px;
        border-radius: 4px;
      }
      *:focus:not(:focus-visible) { outline: none; }
    `;
    document.head.appendChild(style);
  }

  /* ══════════════════════════════════════════════════════════
     14. REDUCED MOTION
  ══════════════════════════════════════════════════════════ */
  function initReducedMotion() {
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const style = document.createElement('style');
    style.textContent = `
      *, *::before, *::after {
        animation-duration: 0.01ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: 0.01ms !important;
      }
    `;
    document.head.appendChild(style);
  }

  /* ══════════════════════════════════════════════════════════
     15. SEARCH INPUT — limpiar X nativo
  ══════════════════════════════════════════════════════════ */
  function initSearchCancel() {
    const style = document.createElement('style');
    style.textContent = `input[type="search"]::-webkit-search-cancel-button { display: none; }`;
    document.head.appendChild(style);
  }

  /* ══════════════════════════════════════════════════════════
     16. CART COUNT — ocultar badge si es 0
  ══════════════════════════════════════════════════════════ */
  function initCartCountInit() {
    const countEl = $('#cart-count');
    if (countEl) countEl.style.display = 'none';
  }

  /* ══════════════════════════════════════════════════════════
     INIT — punto de entrada
  ══════════════════════════════════════════════════════════ */
  function init() {
    initReducedMotion();
    initFocusVisible();
    initSearchCancel();
    initHeader();
    initNav();
    initHeroSlider();
    initFilters();
    initCart();
    initCartCountInit();
    initWishlist();
    initNewsletter();
    initCategoryCards();
    initSmoothScroll();
    initProductCardTransitions();
    initScrollAnimations();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();