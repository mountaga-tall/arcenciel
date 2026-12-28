(() => {
  "use strict";
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const CONFIG = {
    cartKey: "arcMenuCartV2",
    whatsappNumber: "2250140490490",
    cacheMode: "no-cache"
  };
  const state = {
    menu: null,
    section: "restaurant",
    category: "all",
    cart: loadCart(),
    addable: new Map(),
    revealObserver: null,
    toastTimer: null
  };
  const SECTION_NAMES = {
    restaurant: "Carte complète · Restaurant & Bar Lounge",
    lounge: "Carte complète · Restaurant & Bar Lounge"
  };
  function formatPrice(amount) {
    return new Intl.NumberFormat("fr-FR").format(Number(amount) || 0) + " FCFA";
  }
  function safeReadStorage(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }
  function safeWriteStorage(key, value) {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch {
      return false;
    }
  }
  function loadCart() {
    try {
      const saved = JSON.parse(safeReadStorage(CONFIG.cartKey) || "[]");
      if (!Array.isArray(saved)) return [];
      return saved.filter(item =>
        item &&
        typeof item.id === "string" &&
        typeof item.name === "string" &&
        Number.isFinite(Number(item.price)) &&
        Number(item.price) >= 0 &&
        Number.isInteger(Number(item.qty)) &&
        Number(item.qty) > 0
      );
    } catch {
      return [];
    }
  }
  function saveCart() {
    const stored = safeWriteStorage(CONFIG.cartKey, JSON.stringify(state.cart));
    renderCart();
    if (!stored) showToast("Le panier reste disponible pendant cette session.");
  }
  function cartCount() {
    return state.cart.reduce((sum, item) => sum + item.qty, 0);
  }
  function cartTotal() {
    return state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  }
  function currentCategories() {
    return state.menu?.[state.section]?.categories || [];
  }
  function normaliseMenu(raw) {
    if (!raw || !Array.isArray(raw.categories)) {
      throw new TypeError("Format de menu invalide.");
    }
    return {
      title: String(raw.title || ""),
      categories: raw.categories.map(([id, name, products]) => ({
        id: String(id),
        name: String(name),
        items: products.map(([name, description, prices, badge, corrected, note]) => ({
          name: String(name),
          description: String(description || ""),
          prices: (prices || []).map(([label, amount]) => ({
            label: String(label || ""),
            amount: Number(amount)
          })),
          badge: String(badge || ""),
          priceCorrected: Boolean(corrected),
          note: String(note || "")
        }))
      }))
    };
  }
  function updateCartBadges() {
    $$(".cart-count").forEach(node => {
      node.textContent = String(cartCount());
    });
    $("#cart-open")?.setAttribute(
      "aria-label",
      "Ouvrir le panier, " + cartCount() + " article(s)"
    );
    const checkout = $("#checkout-button");
    if (checkout) checkout.disabled = state.cart.length === 0;
  }
  function renderSectionTabs() {
    $$(".menu-tab").forEach(button => {
      const active = button.dataset.section === state.section;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-selected", String(active));
      button.tabIndex = active ? 0 : -1;
    });
  }
  function renderCategoryFilters() {
    const filters = $("#category-filters");
    if (!filters) return;
    filters.replaceChildren();
    const total = currentCategories().reduce((sum, item) => sum + item.items.length, 0);
    const categories = [
      { id: "all", name: "Toutes", count: total },
      ...currentCategories().map(category => ({
        id: category.id,
        name: category.name,
        count: category.items.length
      }))
    ];
    categories.forEach(category => {
      const button = document.createElement("button");
      const active = state.category === category.id;
      button.type = "button";
      button.className = "filter-chip" + (active ? " is-active" : "");
      button.dataset.category = category.id;
      button.setAttribute("aria-pressed", String(active));
      button.textContent = category.name;
      filters.append(button);
    });
    requestAnimationFrame(() => {
      keepActiveCategoryVisible();
      syncCategoryArrows();
    });
  }
  function keepActiveCategoryVisible() {
    const rail = $("#category-filters");
    const active = rail?.querySelector(".filter-chip.is-active");
    if (!rail || !active) return;
    const left = active.offsetLeft;
    const right = left + active.offsetWidth;
    const viewLeft = rail.scrollLeft;
    const viewRight = viewLeft + rail.clientWidth;
    if (left < viewLeft) {
      rail.scrollTo({ left: Math.max(0, left - 10), behavior: "smooth" });
    } else if (right > viewRight) {
      rail.scrollTo({ left: right - rail.clientWidth + 10, behavior: "smooth" });
    }
  }
  function syncCategoryArrows() {
    const rail = $("#category-filters");
    const previous = $("#category-prev");
    const next = $("#category-next");
    if (!rail || !previous || !next) return;
    const maxScroll = Math.max(0, rail.scrollWidth - rail.clientWidth);
    previous.disabled = maxScroll < 2 || rail.scrollLeft <= 2;
    next.disabled = maxScroll < 2 || rail.scrollLeft >= maxScroll - 2;
  }
  function scrollCategoryRail(direction) {
    const rail = $("#category-filters");
    if (!rail) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const distance = Math.max(150, rail.clientWidth * 0.72);
    rail.scrollBy({
      left: direction * distance,
      behavior: reducedMotion ? "auto" : "smooth"
    });
  }
  function createPriceButton(product, category, productIndex, priceIndex, price) {
    const key = [
      state.section,
      category.id,
      productIndex,
      priceIndex
    ].join("|");
    state.addable.set(key, {
      key,
      section: state.section,
      category: category.name,
      product: product.name,
      variant: price.label,
      price: price.amount
    });
    const button = document.createElement("button");
    button.type = "button";
    button.className = "price-add";
    button.dataset.addKey = key;
    button.setAttribute(
      "aria-label",
      "Ajouter " + product.name +
      (price.label ? " " + price.label : "") +
      " au panier, " + formatPrice(price.amount)
    );
    const copy = document.createElement("span");
    copy.className = "price-button-copy";
    copy.textContent = (price.label ? price.label + " · " : "") +
      formatPrice(price.amount);
    const icon = document.createElement("span");
    icon.className = "price-add-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = "+";
    button.append(copy, icon);
    return button;
  }
  function createProductCard(product, category, productIndex) {
    const card = document.createElement("article");
    card.className = "menu-card reveal";
    const top = document.createElement("div");
    top.className = "menu-card-top";
    const categoryLabel = document.createElement("span");
    categoryLabel.className = "menu-category-label";
    categoryLabel.textContent = category.name;
    top.append(categoryLabel);
    if (product.badge) {
      const badge = document.createElement("span");
      badge.className = "menu-badge";
      badge.textContent = product.badge;
      top.append(badge);
    }
    const title = document.createElement("h4");
    title.textContent = product.name;
    const priceList = document.createElement("div");
    priceList.className = "price-list";
    if (product.prices.length) {
      product.prices.forEach((price, priceIndex) => {
        priceList.append(
          createPriceButton(product, category, productIndex, priceIndex, price)
        );
      });
    } else {
      const unavailable = document.createElement("span");
      unavailable.className = "price-unavailable";
      unavailable.textContent = product.note || "Prix non communiqué sur la carte";
      priceList.append(unavailable);
    }
    card.append(top, title);
    if (product.description) {
      const description = document.createElement("p");
      description.className = "product-description";
      description.textContent = product.description;
      card.append(description);
    }
    card.append(priceList);
    if (product.note || product.priceCorrected) {
      const note = document.createElement("p");
      note.className = "product-note";
      note.textContent = product.note ||
        "Tarif corrigé selon la carte transmise.";
      card.append(note);
    }
    return card;
  }
  function renderMenu() {
    const root = $("#menu-grid");
    const search = $("#menu-search");
    if (!root || !search) return;
    const query = search.value.trim().toLocaleLowerCase("fr");
    root.replaceChildren();
    state.addable.clear();
    let visibleItems = 0;
    const groups = currentCategories()
      .filter(item => state.category === "all" || item.id === state.category)
      .map(category => ({
        category,
        products: category.items
          .map((product, index) => ({ product, index }))
          .filter(({ product }) => {
            const haystack = [
              product.name,
              product.description,
              category.name
            ].join(" ").toLocaleLowerCase("fr");
            return !query || haystack.includes(query);
          })
      }))
      .filter(group => group.products.length > 0);
    groups.forEach(({ category, products }) => {
      const group = document.createElement("section");
      group.className = "category-group";
      group.id = "category-" + category.id;
      const heading = document.createElement("div");
      heading.className = "category-heading";
      const title = document.createElement("h3");
      title.textContent = category.name;
      const count = document.createElement("span");
      count.textContent = products.length +
        " article" + (products.length > 1 ? "s" : "");
      heading.append(title, count);
      const grid = document.createElement("div");
      grid.className = "category-products";
      products.forEach(({ product, index }) => {
        grid.append(createProductCard(product, category, index));
      });
      group.append(heading, grid);
      root.append(group);
      visibleItems += products.length;
    });
    const sectionTitle = $("#menu-section-title");
    const summary = $("#menu-count");
    if (sectionTitle) sectionTitle.textContent = SECTION_NAMES[state.section];
    if (summary) {
      summary.textContent = visibleItems +
        " article" + (visibleItems > 1 ? "s" : "") +
        " · " + groups.length +
        " catégorie" + (groups.length > 1 ? "s" : "");
    }
    if (!visibleItems) {
      const empty = document.createElement("div");
      empty.className = "menu-empty";
      empty.textContent = "Aucun article ne correspond à votre recherche.";
      root.append(empty);
    }
    observeReveals();
  }
  function selectSection(section) {
    if (!["restaurant", "lounge"].includes(section)) return;
    state.section = section;
    state.category = "all";
    renderSectionTabs();
    renderCategoryFilters();
    renderMenu();
  }
  function addToCart(entry) {
    const existing = state.cart.find(item => item.id === entry.key);
    if (existing) {
      existing.qty += 1;
    } else {
      state.cart.push({
        id: entry.key,
        section: entry.section,
        category: entry.category,
        name: entry.product,
        variant: entry.variant,
        price: entry.price,
        qty: 1
      });
    }
    saveCart();
    showToast(entry.product + " ajouté au panier.");
  }
  function createCartItem(item) {
    const row = document.createElement("article");
    row.className = "cart-item";
    const details = document.createElement("div");
    details.className = "cart-item-main";
    const name = document.createElement("strong");
    name.textContent = item.name;
    const description = document.createElement("small");
    description.textContent = item.category +
      (item.variant ? " · " + item.variant : "");
    const lineTotal = document.createElement("span");
    lineTotal.textContent = formatPrice(item.price * item.qty);
    details.append(name, description, lineTotal);
    const controls = document.createElement("div");
    controls.className = "quantity-controls";
    const minus = document.createElement("button");
    minus.type = "button";
    minus.textContent = "−";
    minus.setAttribute("aria-label", "Retirer une unité de " + item.name);
    minus.dataset.quantity = "minus";
    minus.dataset.id = item.id;
    const quantity = document.createElement("b");
    quantity.textContent = String(item.qty);
    quantity.setAttribute("aria-label", "Quantité " + item.qty);
    const plus = document.createElement("button");
    plus.type = "button";
    plus.textContent = "+";
    plus.setAttribute("aria-label", "Ajouter une unité de " + item.name);
    plus.dataset.quantity = "plus";
    plus.dataset.id = item.id;
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "remove-item";
    remove.textContent = "Supprimer";
    remove.dataset.quantity = "remove";
    remove.dataset.id = item.id;
    controls.append(minus, quantity, plus, remove);
    row.append(details, controls);
    return row;
  }
  function renderCart() {
    const root = $("#cart-items");
    const total = $("#cart-total");
    if (!root || !total) return;
    root.replaceChildren();
    if (!state.cart.length) {
      const empty = document.createElement("p");
      empty.className = "cart-empty";
      empty.textContent = "Votre panier est encore vide. Ajoutez vos envies depuis la carte.";
      root.append(empty);
    } else {
      state.cart.forEach(item => root.append(createCartItem(item)));
    }
    total.textContent = formatPrice(cartTotal());
    updateCartBadges();
  }
  function changeQuantity(id, action) {
    const item = state.cart.find(entry => entry.id === id);
    if (!item) return;
    if (action === "remove") {
      state.cart = state.cart.filter(entry => entry.id !== id);
    } else if (action === "plus") {
      item.qty += 1;
    } else if (action === "minus") {
      item.qty -= 1;
      if (item.qty <= 0) {
        state.cart = state.cart.filter(entry => entry.id !== id);
      }
    }
    saveCart();
  }
  function openCart() {
    const dialog = $("#cart-dialog");
    if (!dialog) return;
    if (typeof dialog.showModal === "function") {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
    renderCart();
  }
  function closeCart() {
    const dialog = $("#cart-dialog");
    if (!dialog) return;
    if (typeof dialog.close === "function" && dialog.open) {
      dialog.close();
    } else {
      dialog.removeAttribute("open");
    }
  }
  function showToast(message) {
    let toast = $("#site-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "site-toast";
      toast.className = "site-toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      document.body.append(toast);
    }
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(state.toastTimer);
    state.toastTimer = window.setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 2600);
  }
  function observeReveals() {
    if (state.revealObserver) state.revealObserver.disconnect();
    const elements = $$(".reveal:not(.is-visible)");
    if (!elements.length) return;
    if (!("IntersectionObserver" in window)) {
      elements.forEach(element => element.classList.add("is-visible"));
      return;
    }
    state.revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        state.revealObserver.unobserve(entry.target);
      });
    }, {
      threshold: 0.08,
      rootMargin: "0px 0px -24px 0px"
    });
    elements.forEach(element => state.revealObserver.observe(element));
  }
  function setNavigationOpen(open) {
    const nav = $("#main-nav");
    const toggle = $("#menu-toggle");
    if (!nav || !toggle) return;
    nav.classList.toggle("is-open", open);
    document.body.classList.toggle("nav-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute(
      "aria-label",
      open ? "Fermer la navigation" : "Ouvrir la navigation"
    );
  }
  function buildOrderMessage(name, phone, orderType, address) {
    const lines = state.cart.map((item, index) => {
      const variant = item.variant ? " (" + item.variant + ")" : "";
      return (index + 1) + ". " + item.name + variant +
        " × " + item.qty + " — " +
        formatPrice(item.price * item.qty);
    });
    return [
      "Bonjour Restaurant L'Arc-en-ciel, je souhaite passer une commande.",
      "",
      "Nom : " + name,
      "Téléphone : " + phone,
      "Mode : " + orderType,
      ...(orderType === "Livraison" ? ["Adresse : " + address] : []),
      "",
      "COMMANDE",
      ...lines,
      "",
      "TOTAL : " + formatPrice(cartTotal()),
      "",
      "Merci de confirmer la disponibilité et les modalités."
    ].join("\n");
  }
  function handleCheckout(event) {
    event.preventDefault();
    if (!state.cart.length) return;
    const name = $("#customer-name")?.value.trim() || "";
    const phone = $("#customer-phone")?.value.trim() || "";
    const orderType = $("#order-type")?.value || "Sur place";
    const address = $("#delivery-address")?.value.trim() || "";
    if (name.length < 2 || phone.replace(/\D/g, "").length < 8) {
      showToast("Vérifiez votre nom et votre numéro de téléphone.");
      return;
    }
    if (orderType === "Livraison" && address.length < 5) {
      showToast("Veuillez préciser votre adresse de livraison.");
      $("#delivery-address")?.focus();
      return;
    }
    const message = buildOrderMessage(name, phone, orderType, address);
    const url = "https://wa.me/" + CONFIG.whatsappNumber +
      "?text=" + encodeURIComponent(message);
    window.open(url, "_blank", "noopener,noreferrer");
    showToast("Récapitulatif prêt dans WhatsApp. Confirmez l'envoi au restaurant.");
  }
  async function loadMenus() {
    try {
      const menuResponse = await fetch("./data/menu.json", { cache: CONFIG.cacheMode });
      if (!menuResponse.ok) throw new Error("Impossible de charger la carte complète.");
      const menu = await menuResponse.json();
      state.menu = { restaurant: normaliseMenu(menu) };
      selectSection("restaurant");
      renderCart();
    } catch {
      const root = $("#menu-grid");
      if (root) {
        root.replaceChildren();
        const error = document.createElement("div");
        error.className = "menu-empty";
        error.textContent = "La carte n'a pas pu être chargée. Actualisez la page ou réessayez plus tard.";
        root.append(error);
      }
    }
  }
  function setupEvents() {
    $("#menu-grid")?.addEventListener("click", event => {
      const button = event.target.closest("[data-add-key]");
      if (!button) return;
      const entry = state.addable.get(button.dataset.addKey);
      if (entry) addToCart(entry);
    });
    $(".menu-switch")?.addEventListener("click", event => {
      const button = event.target.closest("[data-section]");
      if (button) selectSection(button.dataset.section);
    });
    $("#category-filters")?.addEventListener("click", event => {
      const button = event.target.closest("[data-category]");
      if (!button) return;
      state.category = button.dataset.category;
      renderCategoryFilters();
      renderMenu();
    });
    $("#category-prev")?.addEventListener("click", () => scrollCategoryRail(-1));
    $("#category-next")?.addEventListener("click", () => scrollCategoryRail(1));
    $("#category-filters")?.addEventListener("scroll", syncCategoryArrows, { passive: true });
    $("#category-filters")?.addEventListener("keydown", event => {
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        scrollCategoryRail(event.key === "ArrowLeft" ? -1 : 1);
        event.preventDefault();
      }
    });
    window.addEventListener("resize", syncCategoryArrows, { passive: true });
    $("#menu-search")?.addEventListener("input", renderMenu);
    $(".theme-toggle")?.addEventListener("click", () => {
      const dark = document.body.dataset.theme !== "dark";
      document.body.dataset.theme = dark ? "dark" : "light";
      safeWriteStorage("arcTheme", document.body.dataset.theme);
      $(".theme-toggle")?.setAttribute(
        "aria-label",
        dark ? "Activer le thème clair" : "Activer le thème sombre"
      );
    });
    const savedTheme = safeReadStorage("arcTheme");
    if (savedTheme === "dark" || savedTheme === "light") {
      document.body.dataset.theme = savedTheme;
    }
    $("#menu-toggle")?.addEventListener("click", () => {
      const open = $("#menu-toggle").getAttribute("aria-expanded") !== "true";
      setNavigationOpen(open);
    });
    $$("#main-nav a").forEach(link => {
      link.addEventListener("click", () => setNavigationOpen(false));
    });
    document.addEventListener("pointerdown", event => {
      if (!document.body.classList.contains("nav-open")) return;
      if (event.target.closest("#main-nav, #menu-toggle")) return;
      setNavigationOpen(false);
    });
    $("#cart-open")?.addEventListener("click", openCart);
    $("#mobile-cart-open")?.addEventListener("click", openCart);
    $("#cart-close")?.addEventListener("click", closeCart);
    $("#cart-items")?.addEventListener("click", event => {
      const button = event.target.closest("[data-quantity]");
      if (button) changeQuantity(button.dataset.id, button.dataset.quantity);
    });
    $("#cart-dialog")?.addEventListener("click", event => {
      if (event.target === $("#cart-dialog")) closeCart();
    });
    $("#order-type")?.addEventListener("change", event => {
      const delivery = event.target.value === "Livraison";
      const addressWrap = $("#delivery-address-wrap");
      const addressField = $("#delivery-address");
      if (addressWrap) addressWrap.hidden = !delivery;
      if (addressField) addressField.required = delivery;
    });
    $("#checkout-form")?.addEventListener("submit", handleCheckout);
    document.addEventListener("keydown", event => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        $("#menu-search")?.focus();
      }
      if (event.key === "Escape") setNavigationOpen(false);
    });
    const backToTop = $(".back-to-top");
    const syncScrollDecorations = () => {
      const hasScrolled = window.scrollY > 120;
      document.body.classList.toggle("has-scrolled", hasScrolled);
      backToTop?.classList.toggle("is-visible", window.scrollY > 480);
    };
    window.addEventListener("scroll", syncScrollDecorations, { passive: true });
    syncScrollDecorations();
    const year = $("#year");
    if (year) year.textContent = String(new Date().getFullYear());
    const navMedia = window.matchMedia("(min-width: 761px)");
    navMedia.addEventListener?.("change", event => {
      if (event.matches) setNavigationOpen(false);
    });
  }
  function registerServiceWorker() {
    if (!("serviceWorker" in navigator)) return;
    if (!/^https?:$/.test(window.location.protocol)) return;
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" })
        .catch(() => {});
    }, { once: true });
  }
  function init() {
    setupEvents();
    renderCart();
    loadMenus();
    registerServiceWorker();
  }
  init();
})();
