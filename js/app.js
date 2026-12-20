// AA EYEWEAR — store logic: product grid, filters, shopping bag, WhatsApp order.
// Depends on the global `products` array from js/products.js.
(function () {
  'use strict';

  /* ---------- Settings ---------- */

  const WHATSAPP_NUMBER = '212656405188';
  const STORAGE_KEY = 'aa-eyewear-bag-v1';
  const DELIVERY_KEY = 'aa-eyewear-delivery-v1';
  // Delivery options: free inside Marrakech, a flat fee elsewhere in Morocco.
  const DELIVERY = {
    marrakech: { label: 'Marrakech', fee: 0 },
    outside:   { label: 'Outside Marrakech', fee: 25 }
  };

  /* ---------- State ---------- */

  let bag = [];          // product objects, in the order they were added (duplicates allowed)
  let activeFilter = 'all';
  let delivery = 'marrakech'; // key of DELIVERY
  let lastTrigger = null; // the element that opened the bag, so focus can return to it

  /* ---------- Helpers ---------- */

  const byId = id => document.getElementById(id);
  const formatPrice = n => new Intl.NumberFormat('fr-MA').format(n) + ' DH';
  const escapeHtml = value => String(value).replace(/[&<>"']/g, ch =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const altText = p => p.alt || `${p.name}, ${p.tag} frame sunglasses`;
  const itemsText = n => `${n} ${n === 1 ? 'item' : 'items'} in your bag`;

  // Screen-reader announcement through a visually hidden live region.
  const announce = (id, message) => { byId(id).textContent = message; };

  /* ---------- Bag storage (localStorage, fails safely) ----------
     Only product names are stored. They are matched back to products.js on load,
     so prices always come from the current price list, and unknown or corrupted
     entries are ignored. If storage is unavailable (private mode, blocked, full),
     the bag keeps working in memory for the current visit. */

  const bagStorage = {
    load() {
      try {
        const names = JSON.parse(window.localStorage.getItem(STORAGE_KEY));
        if (!Array.isArray(names)) return [];
        return names
          .map(name => products.find(p => p.name === name))
          .filter(Boolean);
      } catch (err) {
        return [];
      }
    },
    save(items) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items.map(p => p.name)));
      } catch (err) {
        /* storage unavailable: ignore, the in-memory bag still works */
      }
    }
  };

  const deliveryStorage = {
    load() {
      try {
        const v = window.localStorage.getItem(DELIVERY_KEY);
        return DELIVERY[v] ? v : 'marrakech';
      } catch (err) { return 'marrakech'; }
    },
    save(v) {
      try { window.localStorage.setItem(DELIVERY_KEY, v); } catch (err) { /* ignore */ }
    }
  };

  /* ---------- Rendering ---------- */

  function visibleProducts() {
    return products
      .map((p, index) => ({ p, index }))
      .filter(({ p }) => activeFilter === 'all' || p.tag === activeFilter || p.gender === activeFilter);
  }

  function renderGrid() {
    byId('grid').innerHTML = visibleProducts()
      .map(({ p, index }) => `<article class="card"><div class="photo"><img src="${escapeHtml(p.image)}" alt="${escapeHtml(altText(p))}" width="1000" height="1180" loading="lazy" decoding="async"><button type="button" class="add" data-add="${index}" aria-label="Add ${escapeHtml(p.name)} to bag">+</button></div><div class="meta"><span>${escapeHtml(p.name)}<small>${escapeHtml(p.tag)} frame</small></span><strong>${formatPrice(p.price)}</strong></div></article>`)
      .join('');
  }

  function renderBag() {
    const subtotal = bag.reduce((sum, p) => sum + p.price, 0);
    const fee = bag.length ? DELIVERY[delivery].fee : 0; // no delivery fee on an empty bag
    const total = subtotal + fee;
    const items = byId('items');
    const radio = drawer.querySelector('input[name="delivery"][value="' + delivery + '"]');
    if (radio) radio.checked = true;

    byId('count').textContent = bag.length;
    byId('count2').textContent = bag.length;
    byId('total').textContent = formatPrice(total);

    items.innerHTML = bag.length
      ? bag.map((p, index) => `<div class="line" role="listitem"><img src="${escapeHtml(p.image)}" alt="" width="68" height="80" decoding="async"><div class="line-body"><strong>${escapeHtml(p.name)}</strong><small>${formatPrice(p.price)}</small><br><button type="button" class="remove" data-remove="${index}" aria-label="Remove ${escapeHtml(p.name)} from bag">Remove</button></div></div>`).join('')
      : '<p class="empty">Your bag is waiting for a good pair.</p>';
    // Announce the lines as a list only when there are lines
    if (bag.length) items.setAttribute('role', 'list'); else items.removeAttribute('role');

    const message = 'Hello AA EYEWEAR — I would like to order: '
      + bag.map(p => p.name + ' (' + formatPrice(p.price) + ')').join(', ')
      + ' — Delivery: ' + DELIVERY[delivery].label + ' (' + (DELIVERY[delivery].fee ? formatPrice(DELIVERY[delivery].fee) : 'free') + ')'
      + ' — Total ' + formatPrice(total);
    byId('order').href = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(message);
  }

  function renderYear() {
    byId('year').textContent = new Date().getFullYear();
  }

  /* ---------- Mobile menu (links dropdown, small screens only) ---------- */

  const menuToggle = document.querySelector('.menu-toggle');
  const siteNav = byId('site-nav');
  const isMenuOpen = () => siteNav.classList.contains('open');

  function setMenu(open, returnFocus) {
    siteNav.classList.toggle('open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    if (!open && returnFocus) menuToggle.focus();
  }

  /* ---------- Bag drawer (dialog): open, close, focus ---------- */

  const panel = byId('panel');
  const drawer = panel.querySelector('.drawer');
  const closeButton = drawer.querySelector('.close');
  const isCartOpen = () => panel.classList.contains('open');

  // While the dialog is open, everything behind it is inert (not focusable, hidden from screen readers).
  function setPageInert(inert) {
    document.querySelectorAll('body > :not(#panel):not(script)').forEach(el => { el.inert = inert; });
  }

  function openCart(trigger) {
    if (isCartOpen()) return;
    setMenu(false);
    lastTrigger = trigger || document.activeElement;
    panel.classList.add('open');
    // Order matters: move focus while the opening button still has focus, and only then make the
    // page inert. Otherwise the browser forgets the user is on the keyboard and shows no focus ring.
    closeButton.focus();
    setPageInert(true);
  }

  function closeCart() {
    if (!isCartOpen()) return;
    // Same rule in reverse: restore focus while the bag is still showing, then hide it.
    setPageInert(false);
    const target = lastTrigger && document.contains(lastTrigger) ? lastTrigger : document.querySelector('.cart');
    lastTrigger = null;
    if (target) target.focus();
    panel.classList.remove('open');
  }

  function toggleCart(trigger) {
    if (isCartOpen()) closeCart(); else openCart(trigger);
  }

  // Keep Tab / Shift+Tab inside the open drawer
  function trapFocus(event) {
    const focusable = [...drawer.querySelectorAll('a[href], button:not([disabled]), input:not([disabled])')];
    if (!focusable.length) { event.preventDefault(); return; }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;
    if (!drawer.contains(active)) {
      event.preventDefault(); first.focus();
    } else if (event.shiftKey && active === first) {
      event.preventDefault(); last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault(); first.focus();
    }
  }

  /* ---------- Actions ---------- */

  function setFilter(tag) {
    activeFilter = tag;
    document.querySelectorAll('.filters button').forEach(button => {
      const isActive = button.dataset.filter === tag;
      button.classList.toggle('active', isActive);
      button.setAttribute('aria-pressed', String(isActive));
    });
    renderGrid();
    const shown = visibleProducts().length;
    const label = tag === 'men' ? "men's" : tag === 'women' ? "women's" : tag;
    announce('filter-status', tag === 'all' ? `Showing all ${shown} frames.` : `Showing ${shown} ${label} frames.`);
  }

  function addToBag(productIndex, trigger) {
    const product = products[productIndex];
    if (!product) return;
    bag.push(product);
    bagStorage.save(bag);
    renderBag();
    openCart(trigger);
    announce('bag-status', `${product.name} added. ${itemsText(bag.length)}.`);
  }

  function removeFromBag(bagIndex) {
    const removed = bag.splice(bagIndex, 1)[0];
    if (!removed) return;
    bagStorage.save(bag);
    renderBag();
    announce('bag-status', `${removed.name} removed. ${itemsText(bag.length)}.`);
    // The clicked button no longer exists: move focus to the next item, the previous one, or Close
    const buttons = byId('items').querySelectorAll('button[data-remove]');
    (buttons[Math.min(bagIndex, buttons.length - 1)] || closeButton).focus();
  }

  /* ---------- Events ---------- */

  function bindEvents() {
    drawer.addEventListener('change', event => {
      const input = event.target.closest('input[name="delivery"]');
      if (!input || !DELIVERY[input.value]) return;
      delivery = input.value;
      deliveryStorage.save(delivery);
      renderBag();
      announce('bag-status', 'Delivery: ' + DELIVERY[delivery].label + '. Total ' + byId('total').textContent);
    });
    // Filter buttons
    byId('shop').querySelector('.filters').addEventListener('click', event => {
      const button = event.target.closest('button[data-filter]');
      if (button) setFilter(button.dataset.filter);
    });

    // Menu links "Men" / "Women": filter the shop, then the link scrolls to it
    document.querySelectorAll('a[data-filter-link]').forEach(link => {
      link.addEventListener('click', () => setFilter(link.dataset.filterLink));
    });

    // "+" buttons in the product grid
    byId('grid').addEventListener('click', event => {
      const button = event.target.closest('button[data-add]');
      if (button) addToBag(Number(button.dataset.add), button);
    });

    // "Remove" buttons in the bag
    byId('items').addEventListener('click', event => {
      const button = event.target.closest('button[data-remove]');
      if (button) removeFromBag(Number(button.dataset.remove));
    });

    // Header "Cart", floating "Bag" and the drawer's close button
    document.querySelectorAll('[data-action="toggle-cart"]').forEach(button => {
      button.addEventListener('click', () => toggleCart(button));
    });

    // Click on the dark backdrop (outside the drawer) closes the bag
    panel.addEventListener('click', event => {
      if (event.target === event.currentTarget) closeCart();
    });

    // Keyboard: Escape closes the bag (Tab stays inside it) or, otherwise, the mobile menu
    document.addEventListener('keydown', event => {
      if (isCartOpen()) {
        if (event.key === 'Escape') { event.preventDefault(); closeCart(); }
        else if (event.key === 'Tab') trapFocus(event);
      } else if (event.key === 'Escape' && isMenuOpen()) {
        event.preventDefault();
        setMenu(false, true);
      }
    });

    // Mobile menu: button toggles, choosing a link or tapping elsewhere closes it,
    // and it closes by itself when the window becomes wide enough for the normal links
    menuToggle.addEventListener('click', () => setMenu(!isMenuOpen()));
    siteNav.addEventListener('click', event => {
      if (event.target.closest('a')) setMenu(false);
    });
    document.addEventListener('click', event => {
      if (isMenuOpen() && !siteNav.contains(event.target) && !menuToggle.contains(event.target)) setMenu(false);
    });
    window.matchMedia('(min-width: 801px)').addEventListener('change', event => {
      if (event.matches) setMenu(false);
    });

    // Keep the bag in sync when it changes in another tab or window
    window.addEventListener('storage', event => {
      if (event.key === STORAGE_KEY || event.key === DELIVERY_KEY || event.key === null) {
        bag = bagStorage.load();
        delivery = deliveryStorage.load();
        renderBag();
        // If the focused button was re-rendered away, keep focus inside the open drawer
        if (isCartOpen() && !drawer.contains(document.activeElement)) closeButton.focus();
      }
    });
  }

  /* ---------- Hero slideshow ---------- */
  // Photos rotate every few seconds. Add or remove files in HERO_SLIDES to change them.
  // Respects "reduce motion" (stays on the first photo) and has a Pause button.

  var HERO_SLIDES = [
    "assets/images/hero.webp",
    "assets/images/hero-2.webp",
    "assets/images/hero-3.webp",
    "assets/images/hero-4.webp"
  ];
  var HERO_DELAY = 4500;

  function initHeroSlides() {
    var box = document.querySelector(".hero-img");
    if (!box || HERO_SLIDES.length < 2) return;
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;

    var wrap = document.createElement("div");
    wrap.className = "hero-slides";
    wrap.setAttribute("aria-hidden", "true");
    var slides = HERO_SLIDES.map(function (src, i) {
      var d = document.createElement("div");
      d.className = "hero-slide" + (i === 0 ? " on" : "");
      d.style.backgroundImage = 'url("' + src + '")';
      wrap.appendChild(d);
      return d;
    });
    var pause = document.createElement("button");
    pause.type = "button";
    pause.className = "hero-pause";
    pause.setAttribute("aria-pressed", "false");
    pause.setAttribute("aria-label", "Pause slideshow");
    pause.textContent = "Pause";
    box.appendChild(wrap);
    box.appendChild(pause);

    var index = 0, timer = null, userPaused = false;
    function show(n) {
      slides[index].classList.remove("on");
      index = n;
      slides[index].classList.add("on");
    }
    function start() { stop(); timer = setInterval(function () { show((index + 1) % slides.length); }, HERO_DELAY); }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    function refresh() { if (userPaused || document.hidden) stop(); else start(); }

    pause.addEventListener("click", function () {
      userPaused = !userPaused;
      pause.setAttribute("aria-pressed", String(userPaused));
      pause.setAttribute("aria-label", userPaused ? "Play slideshow" : "Pause slideshow");
      pause.textContent = userPaused ? "Play" : "Pause";
      refresh();
    });
    document.addEventListener("visibilitychange", refresh);

    // Load the other photos once the page is ready, so they never slow the first view
    function preload() { HERO_SLIDES.slice(1).forEach(function (src) { new Image().src = src; }); start(); }
    if (document.readyState === "complete") preload(); else window.addEventListener("load", preload);
  }

  /* ---------- Logo animation: plays by itself (silent) while on screen ---------- */
  // The video has no player controls. An invisible button over it pauses/resumes it.
  function initFilm() {
    var video = document.querySelector('.film video');
    var toggle = document.querySelector('.film-toggle');
    if (!video || !toggle || !('IntersectionObserver' in window)) return;
    video.muted = true;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var userPaused = reduce; // with "reduce motion" it stays on the still picture until tapped
    var visible = false;

    function sync() {
      if (visible && !userPaused && !document.hidden) { var p = video.play(); if (p && p.catch) p.catch(function () {}); }
      else video.pause();
      toggle.setAttribute('aria-pressed', String(userPaused));
      toggle.setAttribute('aria-label', userPaused ? 'Play animation' : 'Pause animation');
    }
    toggle.addEventListener('click', function () { userPaused = !userPaused; sync(); });
    document.addEventListener('visibilitychange', sync);
    new IntersectionObserver(function (entries) {
      visible = entries[entries.length - 1].isIntersecting;
      sync();
    }, { threshold: 0.35 }).observe(video);
  }

  /* ---------- Start ---------- */

  bag = bagStorage.load();
  delivery = deliveryStorage.load();
  renderGrid();
  renderBag();
  renderYear();
  bindEvents();
  initHeroSlides();
  initFilm();
})();
