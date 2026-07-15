/**
 * script.js
 * ------------------------------------------------------------------
 * Kept as one file by request, but internally split into sections so
 * each piece is still easy to find and reason about independently:
 *
 *   1. PRODUCTS + ICONS  — the "database" and its matching artwork
 *   2. WishlistManager    — state + localStorage persistence, no DOM code
 *   3. UI                 — render functions, no state mutation
 *   4. App (bottom)       — wires DOM events to state changes + re-renders
 * ------------------------------------------------------------------
 */

"use strict";

/* ==================================================================
   1. PRODUCTS — each one paired with a hand-drawn icon below, so
   artwork can never mismatch the product (no external photo service
   involved).
   ================================================================== */

const PRODUCTS = [
  {
    id: "P-1001",
    name: "Aravel Mechanical Keyboard 65%",
    description: "Hot-swappable board with warm-toned PBT keycaps and a satisfying thocky switch.",
    price: 4999,
    category: "Desk Gear",
  },
  {
    id: "P-1002",
    name: "Orbit Wireless Mouse",
    description: "Lightweight ergonomic mouse with a silent click and a 70-hour battery life.",
    price: 1799,
    category: "Desk Gear",
  },
  {
    id: "P-1003",
    name: "Nimbus 27\" QHD Monitor",
    description: "Color-accurate panel with a thin bezel, built for long study and code sessions.",
    price: 18999,
    category: "Displays",
  },
  {
    id: "P-1004",
    name: "Fieldnote A5 Notebook",
    description: "Dot-grid pages that lie flat, stitched binding, a pocket for loose receipts.",
    price: 349,
    category: "Stationery",
  },
  {
    id: "P-1005",
    name: "Halo Desk Lamp",
    description: "Adjustable color temperature lamp with a flicker-free driver, easy on late nights.",
    price: 1299,
    category: "Desk Gear",
  },
  {
    id: "P-1006",
    name: "Transit 15L Backpack",
    description: "Padded 15-inch laptop sleeve, water-resistant shell, one strap for the whole day.",
    price: 2199,
    category: "Carry",
  },
  {
    id: "P-1007",
    name: "Echo ANC Headphones",
    description: "Over-ear active noise cancelling headphones tuned for long focus sessions.",
    price: 5499,
    category: "Audio",
  },
  {
    id: "P-1008",
    name: "Anchor USB-C Dock",
    description: "7-in-1 hub with HDMI, 100W pass-through charging and a UHS-II card reader.",
    price: 2599,
    category: "Desk Gear",
  },
  {
    id: "P-1009",
    name: "Solace Ergonomic Chair Cushion",
    description: "Memory-foam cushion shaped to hold posture through multi-hour exam-prep sessions.",
    price: 899,
    category: "Comfort",
  },
  {
    id: "P-1010",
    name: "Ledger Cable Organizer Roll",
    description: "Rolls up six cables and two chargers into one slim, drawer-friendly pouch.",
    price: 449,
    category: "Carry",
  },
  {
    id: "P-1011",
    name: "Pocket Whiteboard Sheet",
    description: "A4 dry-erase sheet that sticks to any desk — quick diagrams before they vanish.",
    price: 249,
    category: "Stationery",
  },
  {
    id: "P-1012",
    name: "Current 65W GaN Charger",
    description: "Pocket-sized charger, two ports, enough wattage for a laptop and a phone at once.",
    price: 1699,
    category: "Desk Gear",
  },
];

/** Inline SVG artwork, one per product id, drawn to depict that exact
 *  product rather than a random stock photo. Pure shapes/strokes so
 *  there is zero network dependency and zero chance of a mismatch. */
const ICONS = {
  "P-1001": `<g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round">
      <rect x="6" y="20" width="52" height="26" rx="4"/>
      <path d="M6 30h52M14 20v10M22 20v10M30 20v10M38 20v10M46 20v10" stroke-width="1.6"/>
      <rect x="20" y="34" width="24" height="6" rx="2" fill="currentColor" stroke="none" opacity="0.35"/>
    </g>`,
  "P-1002": `<g fill="none" stroke="currentColor" stroke-width="2.2">
      <path d="M32 10c11 0 16 9 16 21s-6 21-16 21-16-9-16-21 5-21 16-21z"/>
      <path d="M32 10v18" />
      <path d="M24 28h16" />
    </g>`,
  "P-1003": `<g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round">
      <rect x="8" y="12" width="48" height="30" rx="3"/>
      <path d="M26 48h12M32 42v6"/>
      <path d="M14 18h36" stroke-width="1.4" opacity="0.5"/>
    </g>`,
  "P-1004": `<g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round">
      <rect x="14" y="8" width="34" height="48" rx="2"/>
      <path d="M14 14c-3 0-3 36 0 36" stroke-width="1.8"/>
      <path d="M22 20h20M22 27h20M22 34h14" stroke-width="1.4" opacity="0.6"/>
    </g>`,
  "P-1005": `<g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">
      <path d="M14 12l18 10-22 6z"/>
      <path d="M32 22v20M20 56h24M32 42l-8 14M32 42l8 14"/>
    </g>`,
  "P-1006": `<g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round">
      <rect x="12" y="20" width="40" height="36" rx="8"/>
      <path d="M22 20v-4a10 10 0 0 1 20 0v4"/>
      <rect x="24" y="30" width="16" height="12" rx="2" opacity="0.5"/>
    </g>`,
  "P-1007": `<g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
      <path d="M12 34v-4a20 20 0 0 1 40 0v4"/>
      <rect x="8" y="32" width="10" height="18" rx="4"/>
      <rect x="46" y="32" width="10" height="18" rx="4"/>
    </g>`,
  "P-1008": `<g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round">
      <rect x="10" y="24" width="44" height="16" rx="4"/>
      <circle cx="20" cy="32" r="2" fill="currentColor" stroke="none"/>
      <circle cx="28" cy="32" r="2" fill="currentColor" stroke="none"/>
      <path d="M38 28h4v8h-4zM46 28h4v8h-4z"/>
    </g>`,
  "P-1009": `<g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round">
      <path d="M12 30c0-10 8-16 20-16s20 6 20 16-8 20-20 20-20-10-20-20z"/>
      <path d="M18 24c8-6 20-6 28 0" stroke-width="1.6" opacity="0.5"/>
    </g>`,
  "P-1010": `<g fill="none" stroke="currentColor" stroke-width="2.2">
      <circle cx="32" cy="32" r="20"/>
      <circle cx="32" cy="32" r="12"/>
      <circle cx="32" cy="32" r="4" fill="currentColor" stroke="none"/>
    </g>`,
  "P-1011": `<g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round">
      <rect x="8" y="12" width="48" height="34" rx="2"/>
      <path d="M16 34l10-10 8 6 12-14" stroke-width="2"/>
      <path d="M40 40l14 10" stroke-width="2.2" stroke-linecap="round"/>
    </g>`,
  "P-1012": `<g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round">
      <rect x="20" y="8" width="24" height="34" rx="4"/>
      <path d="M27 8v-4M37 8v-4"/>
      <path d="M28 20l-4 8h8l-4 8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M32 42v14" />
    </g>`,
};

/* ==================================================================
   2. WishlistManager — state + persistence, no DOM code
   ================================================================== */

const STORAGE_KEY = "orbit.wishlists.v2";

class WishlistManager {
  constructor() {
    /** @type {{id:string, name:string, productIds:string[], createdAt:number}[]} */
    this.wishlists = [];
    this._load();

    // Guarantee there is always at least one wishlist, so the very
    // first heart tap has somewhere to go without asking.
    if (this.wishlists.length === 0) {
      this.createWishlist("My Wishlist");
    }
  }

  _load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.wishlists)) {
        this.wishlists = parsed.wishlists;
      }
    } catch (err) {
      // Corrupted JSON or storage unavailable: fall back to empty state
      // rather than throwing and breaking the whole app.
      console.warn("WishlistManager: could not load saved state.", err);
      this.wishlists = [];
    }
  }

  _save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ wishlists: this.wishlists }));
    } catch (err) {
      // Non-fatal: app keeps working in-memory for the session, it just
      // won't persist across a reload.
      console.warn("WishlistManager: could not save state.", err);
    }
  }

  _generateId() {
    return "wl-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7);
  }

  /** Trim + collapse whitespace, cap length, guard against empty names. */
  _sanitizeName(name, fallback = "Untitled wishlist") {
    const trimmed = (name || "").trim().replace(/\s+/g, " ");
    if (!trimmed) return fallback;
    return trimmed.slice(0, 60);
  }

  getWishlist(id) {
    return this.wishlists.find((w) => w.id === id) || null;
  }

  getAllWishlists() {
    return this.wishlists;
  }

  /** All wishlists that currently contain this product (usually 0 or 1,
   *  but a merge can legitimately put a product in two). */
  findWishlistsContaining(productId) {
    return this.wishlists.filter((w) => w.productIds.includes(productId));
  }

  isSavedAnywhere(productId) {
    return this.findWishlistsContaining(productId).length > 0;
  }

  /** Union of product ids across ALL wishlists — a product saved in two
   *  wishlists still counts once. Used for the nav pill / hero stat. */
  totalSavedItems() {
    const all = new Set();
    this.wishlists.forEach((w) => w.productIds.forEach((id) => all.add(id)));
    return all.size;
  }

  createWishlist(name) {
    const wishlist = {
      id: this._generateId(),
      name: this._sanitizeName(name),
      productIds: [],
      createdAt: Date.now(),
    };
    this.wishlists.push(wishlist);
    this._save();
    return wishlist;
  }

  deleteWishlist(id) {
    const index = this.wishlists.findIndex((w) => w.id === id);
    if (index === -1) return false;
    this.wishlists.splice(index, 1);
    // Never let the app end up with zero wishlists to save into.
    if (this.wishlists.length === 0) {
      this.createWishlist("My Wishlist");
    }
    this._save();
    return true;
  }

  addProduct(wishlistId, productId) {
    const wishlist = this.getWishlist(wishlistId);
    if (!wishlist) return false;
    if (!wishlist.productIds.includes(productId)) {
      wishlist.productIds.push(productId);
      this._save();
    }
    return true;
  }

  removeProduct(wishlistId, productId) {
    const wishlist = this.getWishlist(wishlistId);
    if (!wishlist) return false;
    wishlist.productIds = wishlist.productIds.filter((id) => id !== productId);
    this._save();
    return true;
  }

  /** Un-hearting a product removes it from every wishlist it's in, so
   *  the heart's on/off state always matches "saved somewhere or not" —
   *  this is what fixes the old "adding to both wishlists" confusion. */
  removeProductFromAll(productId) {
    const affected = this.findWishlistsContaining(productId);
    affected.forEach((w) => {
      w.productIds = w.productIds.filter((id) => id !== productId);
    });
    if (affected.length > 0) this._save();
    return affected;
  }

  /**
   * Merge two wishlists into a brand-new third wishlist, de-duplicating
   * by product id. Source wishlists are left untouched (non-destructive).
   * Returns { ok: boolean, wishlist?: object, error?: string }
   */
  mergeWishlists(idA, idB, newName) {
    if (idA === idB) {
      return { ok: false, error: "Choose two different wishlists to merge." };
    }
    const wishlistA = this.getWishlist(idA);
    const wishlistB = this.getWishlist(idB);
    if (!wishlistA || !wishlistB) {
      return { ok: false, error: "One of the selected wishlists no longer exists." };
    }

    const mergedIds = Array.from(new Set([...wishlistA.productIds, ...wishlistB.productIds]));
    const mergedName = this._sanitizeName(newName, `${wishlistA.name} + ${wishlistB.name}`);

    const merged = {
      id: this._generateId(),
      name: mergedName,
      productIds: mergedIds,
      createdAt: Date.now(),
    };
    this.wishlists.push(merged);
    this._save();
    return { ok: true, wishlist: merged };
  }
}

/* ==================================================================
   3. UI — render functions, no state mutation
   ================================================================== */

const UI = (() => {
  /** Escape user-supplied text before inserting it as HTML, so a
   *  wishlist name like `<img onerror=...>` can never execute. */
  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  function formatPrice(amount) {
    return "₹" + amount.toLocaleString("en-IN");
  }

  function heartIconSvg(isFilled) {
    return isFilled
      ? `<svg viewBox="0 0 24 24" class="heart-icon" aria-hidden="true">
           <path fill="currentColor" d="M12 21s-6.716-4.35-9.428-8.06C.86 10.42 1.2 7.02 3.76 5.24
             6.02 3.66 9 4.24 12 7.2c3-2.96 5.98-3.54 8.24-1.96 2.56 1.78 2.9 5.18 1.19 7.7
             C18.716 16.65 12 21 12 21z"/>
         </svg>`
      : `<svg viewBox="0 0 24 24" class="heart-icon" aria-hidden="true">
           <path fill="none" stroke="currentColor" stroke-width="1.8"
             d="M12 21s-6.716-4.35-9.428-8.06C.86 10.42 1.2 7.02 3.76 5.24
             6.02 3.66 9 4.24 12 7.2c3-2.96 5.98-3.54 8.24-1.96 2.56 1.78 2.9 5.18 1.19 7.7
             C18.716 16.65 12 21 12 21z"/>
         </svg>`;
  }

  function productIconSvg(productId) {
    const inner = ICONS[productId] || `<circle cx="32" cy="32" r="20" fill="none" stroke="currentColor" stroke-width="2"/>`;
    return `<svg class="product-icon" viewBox="0 0 64 64" aria-hidden="true">${inner}</svg>`;
  }

  function renderProductCard(product, isFavorited) {
    return `
      <article class="product-card" data-product-id="${escapeHtml(product.id)}">
        <div class="product-media">
          ${productIconSvg(product.id)}
          <button
            type="button"
            class="heart-btn ${isFavorited ? "is-active" : ""}"
            data-action="toggle-wishlist"
            data-product-id="${escapeHtml(product.id)}"
            aria-pressed="${isFavorited ? "true" : "false"}"
            aria-label="${isFavorited ? "Remove from wishlist" : "Add to wishlist"}"
            title="${isFavorited ? "Remove from wishlist" : "Add to wishlist"}"
          >
            ${heartIconSvg(isFavorited)}
          </button>
        </div>
        <div class="product-body">
          <div class="product-top-row">
            <h3 class="product-name">${escapeHtml(product.name)}</h3>
            <span class="product-id">${escapeHtml(product.id)}</span>
          </div>
          <p class="product-desc">${escapeHtml(product.description)}</p>
          <div class="product-bottom-row">
            <span class="product-price">${formatPrice(product.price)}</span>
          </div>
        </div>
      </article>
    `;
  }

  function renderProductGrid(container, products, wishlistManager, emptyMessage) {
    if (!products.length) {
      container.innerHTML = `<div class="empty-state"><p>${escapeHtml(emptyMessage || "No products match this filter.")}</p></div>`;
      return;
    }
    container.innerHTML = products
      .map((p) => renderProductCard(p, wishlistManager.isSavedAnywhere(p.id)))
      .join("");
  }

  function renderWishlistTabs(container, wishlistManager, activeViewWishlistId) {
    container.innerHTML = wishlistManager
      .getAllWishlists()
      .map((w) => {
        const isActive = w.id === activeViewWishlistId;
        return `
          <div class="wl-tab ${isActive ? "is-active" : ""}" data-wishlist-id="${escapeHtml(w.id)}">
            <button
              type="button"
              class="wl-tab-select"
              data-action="select-wishlist"
              data-wishlist-id="${escapeHtml(w.id)}"
              aria-pressed="${isActive ? "true" : "false"}"
            >
              <span class="wl-tab-name">${escapeHtml(w.name)}</span>
              <span class="wl-tab-count">${w.productIds.length}</span>
            </button>
            <button
              type="button"
              class="wl-tab-delete"
              data-action="delete-wishlist"
              data-wishlist-id="${escapeHtml(w.id)}"
              aria-label="Delete ${escapeHtml(w.name)}"
              title="Delete wishlist"
            >&times;</button>
          </div>
        `;
      })
      .join("");
  }

  function renderWishlistOptions(selectEl, wishlistManager, selectedId) {
    const current = selectedId !== undefined ? selectedId : selectEl.value;
    selectEl.innerHTML = wishlistManager
      .getAllWishlists()
      .map((w) => `<option value="${escapeHtml(w.id)}">${escapeHtml(w.name)} (${w.productIds.length})</option>`)
      .join("");
    if (current && wishlistManager.getWishlist(current)) {
      selectEl.value = current;
    }
  }

  function renderPickerList(container, wishlistManager) {
    container.innerHTML = wishlistManager
      .getAllWishlists()
      .map(
        (w) => `
        <button type="button" class="picker-item" data-action="picker-select" data-wishlist-id="${escapeHtml(w.id)}">
          <span>${escapeHtml(w.name)}</span>
          <span class="wl-tab-count">${w.productIds.length}</span>
        </button>
      `
      )
      .join("");
  }

  function showToast(container, message) {
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    container.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add("is-visible"));
    setTimeout(() => {
      toast.classList.remove("is-visible");
      setTimeout(() => toast.remove(), 300);
    }, 2600);
  }

  return {
    escapeHtml,
    formatPrice,
    renderProductGrid,
    renderWishlistTabs,
    renderWishlistOptions,
    renderPickerList,
    showToast,
  };
})();

/* ==================================================================
   4. App — wires DOM events to state changes + re-renders
   ================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const wishlistManager = new WishlistManager();

  // ---- DOM references -------------------------------------------
  const productGridEl = document.getElementById("product-grid");
  const viewTitleEl = document.getElementById("view-title");
  const allProductsTab = document.getElementById("all-products-tab");
  const wishlistTabsEl = document.getElementById("wishlist-tabs");
  const newWishlistForm = document.getElementById("new-wishlist-form");
  const newWishlistInput = document.getElementById("new-wishlist-input");
  const mergeSelectA = document.getElementById("merge-select-a");
  const mergeSelectB = document.getElementById("merge-select-b");
  const mergeBtn = document.getElementById("merge-btn");
  const categoryFilterEl = document.getElementById("category-filter");
  const toastHostEl = document.getElementById("toast-host");

  const navWishlistPill = document.getElementById("nav-wishlist-pill");
  const navWishlistCount = document.getElementById("nav-wishlist-count");
  const heroTotalProducts = document.getElementById("hero-stat-products");
  const heroTotalSaved = document.getElementById("hero-stat-saved");
  const heroTotalWishlists = document.getElementById("hero-stat-wishlists");

  const pickerModal = document.getElementById("picker-modal");
  const pickerClose = document.getElementById("picker-close");
  const pickerProductName = document.getElementById("picker-product-name");
  const pickerList = document.getElementById("picker-list");
  const pickerNewForm = document.getElementById("picker-new-form");
  const pickerNewInput = document.getElementById("picker-new-input");

  // currentView: { type: "all" } | { type: "wishlist", id }
  let currentView = { type: "all" };
  let activeCategory = "all";
  let lastUsedWishlistId = wishlistManager.getAllWishlists()[0].id;
  let pickerProductId = null;

  const categories = ["all", ...Array.from(new Set(PRODUCTS.map((p) => p.category)))];

  // ---- Derived views --------------------------------------------

  function baseProductList() {
    if (currentView.type === "wishlist") {
      const wishlist = wishlistManager.getWishlist(currentView.id);
      if (!wishlist) return [];
      return wishlist.productIds.map((id) => PRODUCTS.find((p) => p.id === id)).filter(Boolean);
    }
    return PRODUCTS;
  }

  function visibleProducts() {
    const base = baseProductList();
    if (activeCategory === "all") return base;
    return base.filter((p) => p.category === activeCategory);
  }

  function emptyMessageForView() {
    if (currentView.type === "wishlist") {
      const wishlist = wishlistManager.getWishlist(currentView.id);
      return wishlist
        ? `"${wishlist.name}" is empty. Tap a heart on any product to save it here.`
        : "This wishlist no longer exists.";
    }
    return "No products match this filter.";
  }

  // ---- Rendering ---------------------------------------------------

  function renderAll() {
    // Guard: if the wishlist being viewed was deleted, fall back to "all".
    if (currentView.type === "wishlist" && !wishlistManager.getWishlist(currentView.id)) {
      currentView = { type: "all" };
    }

    UI.renderProductGrid(productGridEl, visibleProducts(), wishlistManager, emptyMessageForView());
    UI.renderWishlistTabs(wishlistTabsEl, wishlistManager, currentView.type === "wishlist" ? currentView.id : null);
    UI.renderWishlistOptions(mergeSelectA, wishlistManager, mergeSelectA.value);
    UI.renderWishlistOptions(mergeSelectB, wishlistManager, mergeSelectB.value);
    updateMergeButtonState();
    updateStats();
    renderViewTitle();
    allProductsTab.classList.toggle("is-active", currentView.type === "all");
  }

  function renderViewTitle() {
    if (currentView.type === "wishlist") {
      const wishlist = wishlistManager.getWishlist(currentView.id);
      viewTitleEl.textContent = wishlist ? wishlist.name : "All products";
    } else {
      viewTitleEl.textContent = "All products";
    }
  }

  function updateStats() {
    navWishlistCount.textContent = wishlistManager.totalSavedItems();
    heroTotalProducts.textContent = PRODUCTS.length;
    heroTotalSaved.textContent = wishlistManager.totalSavedItems();
    heroTotalWishlists.textContent = wishlistManager.getAllWishlists().length;
  }

  function renderCategoryFilter() {
    categoryFilterEl.innerHTML = categories
      .map(
        (c) => `
        <button type="button" class="chip ${c === activeCategory ? "is-active" : ""}" data-category="${UI.escapeHtml(c)}">
          ${c === "all" ? "All" : UI.escapeHtml(c)}
        </button>
      `
      )
      .join("");
  }

  function updateMergeButtonState() {
    const sameSelection = mergeSelectA.value && mergeSelectA.value === mergeSelectB.value;
    const notEnoughWishlists = wishlistManager.getAllWishlists().length < 2;
    mergeBtn.disabled = sameSelection || notEnoughWishlists;
    mergeBtn.title = notEnoughWishlists
      ? "Create a second wishlist to merge"
      : sameSelection
      ? "Choose two different wishlists"
      : "";
  }

  // ---- Save-to-wishlist picker --------------------------------------

  function openPicker(productId) {
    const product = PRODUCTS.find((p) => p.id === productId);
    if (!product) return;
    pickerProductId = productId;
    pickerProductName.textContent = product.name;
    UI.renderPickerList(pickerList, wishlistManager);
    pickerNewInput.value = "";
    pickerModal.classList.add("is-open");
    pickerModal.setAttribute("aria-hidden", "false");
  }

  function closePicker() {
    pickerProductId = null;
    pickerModal.classList.remove("is-open");
    pickerModal.setAttribute("aria-hidden", "true");
  }

  function saveProductToWishlist(productId, wishlistId) {
    wishlistManager.addProduct(wishlistId, productId);
    lastUsedWishlistId = wishlistId;
    const wishlist = wishlistManager.getWishlist(wishlistId);
    renderAll();
    UI.showToast(toastHostEl, `Added to "${wishlist.name}" (${wishlist.productIds.length})`);
  }

  // ---- Events -------------------------------------------------------

  allProductsTab.addEventListener("click", () => {
    currentView = { type: "all" };
    renderAll();
  });

  newWishlistForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = newWishlistInput.value.trim();
    if (!name) {
      UI.showToast(toastHostEl, "Give the wishlist a name first.");
      return;
    }
    const created = wishlistManager.createWishlist(name);
    lastUsedWishlistId = created.id;
    newWishlistInput.value = "";
    currentView = { type: "wishlist", id: created.id };
    renderAll();
    UI.showToast(toastHostEl, `Created "${created.name}".`);
  });

  categoryFilterEl.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-category]");
    if (!btn) return;
    activeCategory = btn.dataset.category;
    renderCategoryFilter();
    renderAll();
  });

  // Heart clicks: works the same whether we're looking at "All products"
  // or a single wishlist's contents.
  productGridEl.addEventListener("click", (e) => {
    const btn = e.target.closest('[data-action="toggle-wishlist"]');
    if (!btn) return;
    const productId = btn.dataset.productId;
    const savedIn = wishlistManager.findWishlistsContaining(productId);

    if (savedIn.length > 0) {
      // Already saved somewhere — un-hearting removes it from every
      // wishlist it's in, so the heart state and "saved" are never
      // out of sync with each other.
      const names = savedIn.map((w) => w.name).join(", ");
      wishlistManager.removeProductFromAll(productId);
      renderAll();
      UI.showToast(toastHostEl, `Removed from "${names}"`);
      return;
    }

    // Not saved anywhere yet.
    if (wishlistManager.totalSavedItems() === 0) {
      // Very first save in the app: goes straight into the one
      // default wishlist, no picker needed.
      const only = wishlistManager.getAllWishlists()[0];
      saveProductToWishlist(productId, only.id);
      return;
    }

    // Second-or-later distinct item: ask which wishlist it should join.
    openPicker(productId);
  });

  wishlistTabsEl.addEventListener("click", (e) => {
    const selectBtn = e.target.closest('[data-action="select-wishlist"]');
    const deleteBtn = e.target.closest('[data-action="delete-wishlist"]');

    if (selectBtn) {
      currentView = { type: "wishlist", id: selectBtn.dataset.wishlistId };
      lastUsedWishlistId = selectBtn.dataset.wishlistId;
      renderAll();
      return;
    }
    if (deleteBtn) {
      const wishlist = wishlistManager.getWishlist(deleteBtn.dataset.wishlistId);
      if (!wishlist) return;
      const confirmed = confirm(`Delete "${wishlist.name}"? This can't be undone.`);
      if (!confirmed) return;
      wishlistManager.deleteWishlist(wishlist.id);
      if (currentView.type === "wishlist" && currentView.id === wishlist.id) {
        currentView = { type: "all" };
      }
      renderAll();
      UI.showToast(toastHostEl, `Deleted "${wishlist.name}".`);
    }
  });

  navWishlistPill.addEventListener("click", () => {
    const target = wishlistManager.getWishlist(lastUsedWishlistId) || wishlistManager.getAllWishlists()[0];
    if (!target) return;
    currentView = { type: "wishlist", id: target.id };
    renderAll();
  });

  mergeSelectA.addEventListener("change", updateMergeButtonState);
  mergeSelectB.addEventListener("change", updateMergeButtonState);

  mergeBtn.addEventListener("click", () => {
    const idA = mergeSelectA.value;
    const idB = mergeSelectB.value;
    const wishlistA = wishlistManager.getWishlist(idA);
    const wishlistB = wishlistManager.getWishlist(idB);
    if (!wishlistA || !wishlistB) return;

    const suggestedName = `${wishlistA.name} + ${wishlistB.name}`;
    const result = wishlistManager.mergeWishlists(idA, idB, suggestedName);

    if (!result.ok) {
      UI.showToast(toastHostEl, result.error);
      return;
    }
    lastUsedWishlistId = result.wishlist.id;
    currentView = { type: "wishlist", id: result.wishlist.id };
    renderAll();
    UI.showToast(toastHostEl, `Merged into "${result.wishlist.name}" (duplicates removed).`);
  });

  // ---- Picker events --------------------------------------------

  pickerList.addEventListener("click", (e) => {
    const btn = e.target.closest('[data-action="picker-select"]');
    if (!btn || !pickerProductId) return;
    saveProductToWishlist(pickerProductId, btn.dataset.wishlistId);
    closePicker();
  });

  pickerNewForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!pickerProductId) return;
    const name = pickerNewInput.value.trim();
    if (!name) {
      UI.showToast(toastHostEl, "Give the new wishlist a name first.");
      return;
    }
    const created = wishlistManager.createWishlist(name);
    saveProductToWishlist(pickerProductId, created.id);
    closePicker();
  });

  pickerClose.addEventListener("click", closePicker);
  pickerModal.addEventListener("click", (e) => {
    if (e.target === pickerModal) closePicker();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && pickerModal.classList.contains("is-open")) {
      closePicker();
    }
  });

  // ---- Initial paint --------------------------------------------------
  renderCategoryFilter();
  renderAll();
});