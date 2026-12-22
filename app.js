(function () {
  "use strict";

  const cfg = window.RESTAURANT_CONFIG;
  if (!cfg) return;

  const state = {
    activeHighlightId: cfg.highlights[0].id,
    activeCategory: cfg.menuCategories[0].id,
    searchQuery: "",
    cart: Object.create(null),
    cartTouched: false,
    cartBarSuppressed: false,
    bookingMode: "table",
    selectedAddons: ["Birthday Song & Dessert Request", "Poolside Patio Table"],
    lightboxIndex: 0
  };

  function formatNaira(amount) {
    return "₦" + Number(amount).toLocaleString("en-NG");
  }

  function cleanText(val, maxLen) {
    return String(val || "").replace(/\s+/g, " ").trim().slice(0, maxLen);
  }

  function buildWhatsAppUrl(message) {
    return "https://wa.me/" + cfg.whatsappNumber + "?text=" + encodeURIComponent(message);
  }

  /* ---- Live Enugu Clock ---- */
  const clockEl = document.getElementById("enugu-clock");
  function updateClock() {
    if (!clockEl) return;
    try {
      const t = new Intl.DateTimeFormat("en-NG", {
        timeZone: "Africa/Lagos",
        hour: "numeric",
        minute: "2-digit",
        hour12: true
      }).format(new Date());
      clockEl.textContent = "Enugu · " + t + " WAT";
    } catch (_) {
      clockEl.textContent = "Enugu, WAT";
    }
  }
  updateClock();
  window.setInterval(updateClock, 30000);

  /* ---- Interactive Hero Dish & Space Switcher ---- */
  const highlightTabsEl = document.getElementById("highlight-tabs");
  const highlightPhotoEl = document.getElementById("highlight-photo");
  const highlightPhotoBtn = document.getElementById("highlight-photo-btn");
  const highlightBadgeEl = document.getElementById("highlight-badge");
  const highlightTitleEl = document.getElementById("highlight-title");
  const highlightNoteEl = document.getElementById("highlight-note");
  const highlightDetailEl = document.getElementById("highlight-detail");

  function renderHighlightTabs() {
    highlightTabsEl.textContent = "";
    cfg.highlights.forEach(function (h) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "showcase-tab";
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(h.id === state.activeHighlightId));
      btn.textContent = h.tab;
      btn.addEventListener("click", function () {
        state.activeHighlightId = h.id;
        renderHighlightTabs();
        renderHighlightStage();
      });
      highlightTabsEl.appendChild(btn);
    });
  }

  function renderHighlightStage() {
    const h = cfg.highlights.find(function (x) { return x.id === state.activeHighlightId; }) || cfg.highlights[0];
    highlightPhotoEl.src = h.photo;
    highlightPhotoEl.alt = h.photoAlt;
    highlightBadgeEl.textContent = h.badge;
    highlightTitleEl.textContent = h.title;
    highlightNoteEl.textContent = h.note;
    highlightDetailEl.textContent = h.detail;
    highlightPhotoBtn.onclick = function () {
      const idx = cfg.gallery.findIndex(function (g) { return g.src === h.photo; });
      openLightbox(idx >= 0 ? idx : 0);
    };
  }

  /* ---- Real Photography Gallery & Lightbox ---- */
  const galleryGridEl = document.getElementById("gallery-grid");
  const lightboxEl = document.getElementById("lightbox");
  const lightboxImgEl = document.getElementById("lightbox-img");
  const lightboxTitleEl = document.getElementById("lightbox-title");
  const lightboxDescEl = document.getElementById("lightbox-desc");
  const lightboxCounterEl = document.getElementById("lightbox-counter");
  const lightboxCloseBtn = document.getElementById("lightbox-close");
  const lightboxPrevBtn = document.getElementById("lightbox-prev");
  const lightboxNextBtn = document.getElementById("lightbox-next");

  function renderGallery() {
    galleryGridEl.textContent = "";
    cfg.gallery.forEach(function (item, idx) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "gallery-tile";
      btn.setAttribute("aria-label", "Inspect photo: " + item.title);

      const img = document.createElement("img");
      img.src = item.src;
      img.alt = item.title + ": " + item.caption;
      img.loading = "lazy";

      const cap = document.createElement("div");
      cap.className = "gallery-caption";
      const strong = document.createElement("strong");
      strong.textContent = item.title;
      const span = document.createElement("span");
      span.textContent = item.caption;
      cap.appendChild(strong);
      cap.appendChild(span);

      btn.appendChild(img);
      btn.appendChild(cap);
      btn.addEventListener("click", function () { openLightbox(idx); });
      galleryGridEl.appendChild(btn);
    });
  }

  function showSlide(index) {
    const total = cfg.gallery.length;
    state.lightboxIndex = ((index % total) + total) % total;
    const item = cfg.gallery[state.lightboxIndex];
    lightboxImgEl.src = item.src;
    lightboxImgEl.alt = item.title;
    lightboxTitleEl.textContent = item.title;
    lightboxDescEl.textContent = item.caption;
    lightboxCounterEl.textContent = (state.lightboxIndex + 1) + " / " + total;
  }

  function openLightbox(index) {
    showSlide(index);
    lightboxEl.hidden = false;
    lightboxCloseBtn.focus();
  }

  function closeLightbox() {
    lightboxEl.hidden = true;
  }

  lightboxCloseBtn.addEventListener("click", closeLightbox);
  lightboxPrevBtn.addEventListener("click", function () { showSlide(state.lightboxIndex - 1); });
  lightboxNextBtn.addEventListener("click", function () { showSlide(state.lightboxIndex + 1); });
  lightboxEl.addEventListener("click", function (e) { if (e.target === lightboxEl) closeLightbox(); });

  /* ---- Offline Table QR Modal ---- */
  const qrModalEl = document.getElementById("qr-modal");
  const openQrBtn = document.getElementById("open-qr-btn");
  const menuQrTrigger = document.getElementById("menu-qr-trigger");
  const qrCloseBtn = document.getElementById("qr-close");
  const qrPrintBtn = document.getElementById("qr-print-btn");
  const qrCopyLinkBtn = document.getElementById("qr-copy-link");
  const qrStatusEl = document.getElementById("qr-status");

  function openQr() {
    qrModalEl.hidden = false;
    qrStatusEl.textContent = "";
    qrCloseBtn.focus();
  }
  function closeQr() { qrModalEl.hidden = true; }

  if (openQrBtn) openQrBtn.addEventListener("click", openQr);
  if (menuQrTrigger) menuQrTrigger.addEventListener("click", openQr);
  qrCloseBtn.addEventListener("click", closeQr);
  qrModalEl.addEventListener("click", function (e) { if (e.target === qrModalEl) closeQr(); });
  qrPrintBtn.addEventListener("click", function () { window.print(); });
  qrCopyLinkBtn.addEventListener("click", function () {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(cfg.liveMenuUrl).then(
        function () { qrStatusEl.textContent = "Menu link copied to clipboard."; },
        function () { qrStatusEl.textContent = "Copy unavailable here."; }
      );
    }
  });

  document.addEventListener("keydown", function (e) {
    if (!lightboxEl.hidden) {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") showSlide(state.lightboxIndex - 1);
      if (e.key === "ArrowRight") showSlide(state.lightboxIndex + 1);
    } else if (!qrModalEl.hidden && e.key === "Escape") {
      closeQr();
    }
  });

  /* ---- Interactive Menu, Live Search & Cart ---- */
  const tabsEl = document.getElementById("menu-tabs");
  const searchEl = document.getElementById("menu-search");
  const listEl = document.getElementById("menu-list");
  const cartItemsEl = document.getElementById("cart-items");
  const cartEmptyEl = document.getElementById("cart-empty");
  const cartTotalEl = document.getElementById("cart-total");
  const orderTypeEl = document.getElementById("order-type");
  const orderNameEl = document.getElementById("order-name");
  const orderSendBtn = document.getElementById("order-send-btn");
  const orderCopyBtn = document.getElementById("order-copy-btn");
  const orderClearBtn = document.getElementById("order-clear-btn");
  const orderStatusEl = document.getElementById("order-status");
  const mobileBarEl = document.getElementById("mobile-cart-bar");
  const mobileCountEl = document.getElementById("mobile-cart-count");
  const mobileTotalEl = document.getElementById("mobile-cart-total");

  function renderMenuTabs() {
    tabsEl.textContent = "";
    cfg.menuCategories.forEach(function (cat) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tab-btn";
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(cat.id === state.activeCategory));
      btn.textContent = cat.label;
      btn.addEventListener("click", function () {
        state.activeCategory = cat.id;
        renderMenuTabs();
        renderMenu();
      });
      tabsEl.appendChild(btn);
    });
  }

  function adjustQty(itemId, delta) {
    state.cartTouched = true;
    const next = Math.max(0, Math.min(20, (state.cart[itemId] || 0) + delta));
    if (next === 0) delete state.cart[itemId];
    else state.cart[itemId] = next;
    renderMenu();
    renderCart();
  }

  function renderMenu() {
    listEl.textContent = "";
    const q = state.searchQuery.toLowerCase();
    const filtered = cfg.menuItems.filter(function (item) {
      const catOk = state.activeCategory === "all" || item.category === state.activeCategory;
      const searchOk = !q || item.name.toLowerCase().includes(q) || item.detail.toLowerCase().includes(q);
      return catOk && searchOk;
    });

    if (!filtered.length) {
      const empty = document.createElement("div");
      empty.className = "menu-empty";
      empty.textContent = "No dishes matched that search. Try clearing the filter or switching to All Items.";
      listEl.appendChild(empty);
      return;
    }

    filtered.forEach(function (item) {
      const qty = state.cart[item.id] || 0;
      const row = document.createElement("div");
      row.className = "menu-row";

      const info = document.createElement("div");
      const h3 = document.createElement("h3");
      h3.textContent = item.name;
      const p = document.createElement("p");
      p.textContent = item.detail;
      info.appendChild(h3);
      info.appendChild(p);

      const controls = document.createElement("div");
      controls.className = "menu-row-controls";

      const price = document.createElement("span");
      price.className = "menu-price";
      price.textContent = formatNaira(item.price);

      const qtyGroup = document.createElement("div");
      qtyGroup.className = "qty-group";

      const minusBtn = document.createElement("button");
      minusBtn.type = "button";
      minusBtn.className = "qty-btn";
      minusBtn.setAttribute("aria-label", "Remove one " + item.name);
      minusBtn.textContent = "−";
      minusBtn.addEventListener("click", function () { adjustQty(item.id, -1); });

      const valSpan = document.createElement("span");
      valSpan.className = "qty-val";
      valSpan.textContent = String(qty);

      const plusBtn = document.createElement("button");
      plusBtn.type = "button";
      plusBtn.className = "qty-btn";
      plusBtn.setAttribute("aria-label", "Add one " + item.name);
      plusBtn.textContent = "+";
      plusBtn.addEventListener("click", function () { adjustQty(item.id, 1); });

      qtyGroup.appendChild(minusBtn);
      qtyGroup.appendChild(valSpan);
      qtyGroup.appendChild(plusBtn);

      controls.appendChild(price);
      controls.appendChild(qtyGroup);

      row.appendChild(info);
      row.appendChild(controls);
      listEl.appendChild(row);
    });
  }

  if (searchEl) {
    searchEl.addEventListener("input", function () {
      state.searchQuery = cleanText(searchEl.value, 50);
      renderMenu();
    });
  }

  function getOrderEntries() {
    return cfg.menuItems
      .filter(function (item) { return (state.cart[item.id] || 0) > 0; })
      .map(function (item) {
        const qty = state.cart[item.id];
        return { item: item, qty: qty, subtotal: item.price * qty };
      });
  }

  function composeOrderMessage() {
    const entries = getOrderEntries();
    if (!entries.length) return "";
    const total = entries.reduce(function (sum, e) { return sum + e.subtotal; }, 0);
    const serviceMode = cleanText(orderTypeEl.value, 80) || "Dine-in order";
    const guestName = cleanText(orderNameEl.value, 60);

    const lines = [
      "Hello " + cfg.name + " (New Haven, Enugu),",
      "I would like to confirm a " + serviceMode + " (sample menu inquiry):",
      ""
    ];
    entries.forEach(function (e) {
      lines.push("- " + e.qty + "x " + e.item.name + " (" + formatNaira(e.subtotal) + ")");
    });
    lines.push("");
    lines.push("Estimated total (sample rates): " + formatNaira(total));
    if (guestName) lines.push("Name: " + guestName);
    lines.push("Please confirm availability and final bill.");
    return lines.join("\n");
  }

  function renderCart() {
    const entries = getOrderEntries();
    cartItemsEl.textContent = "";

    if (!entries.length) {
      cartEmptyEl.hidden = false;
      cartItemsEl.hidden = true;
      cartTotalEl.textContent = formatNaira(0);
      orderSendBtn.disabled = true;
      orderCopyBtn.disabled = true;
      orderClearBtn.hidden = true;
      if (mobileBarEl) mobileBarEl.hidden = true;
      return;
    }

    cartEmptyEl.hidden = true;
    cartItemsEl.hidden = false;
    orderClearBtn.hidden = false;

    let total = 0;
    let count = 0;
    entries.forEach(function (e) {
      total += e.subtotal;
      count += e.qty;
      const li = document.createElement("li");
      const left = document.createElement("span");
      left.textContent = e.qty + "× " + e.item.name;
      const right = document.createElement("span");
      right.textContent = formatNaira(e.subtotal);
      li.appendChild(left);
      li.appendChild(right);
      cartItemsEl.appendChild(li);
    });

    cartTotalEl.textContent = formatNaira(total);
    orderSendBtn.disabled = false;
    orderCopyBtn.disabled = false;

    if (mobileBarEl) {
      mobileBarEl.hidden = !state.cartTouched || state.cartBarSuppressed;
      mobileCountEl.textContent = count + (count === 1 ? " item in draft" : " items in draft");
      mobileTotalEl.textContent = formatNaira(total);
    }
  }

  orderSendBtn.addEventListener("click", function () {
    const msg = composeOrderMessage();
    if (!msg) return;
    window.open(buildWhatsAppUrl(msg), "_blank", "noopener,noreferrer");
    orderStatusEl.textContent = "Opened WhatsApp with your itemized order draft.";
  });

  orderCopyBtn.addEventListener("click", function () {
    const msg = composeOrderMessage();
    if (!msg) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(msg).then(
        function () { orderStatusEl.textContent = "Order summary copied to clipboard."; },
        function () { orderStatusEl.textContent = "Clipboard unavailable here."; }
      );
    }
  });

  orderClearBtn.addEventListener("click", function () {
    state.cart = Object.create(null);
    orderStatusEl.textContent = "Cleared selected items.";
    renderMenu();
    renderCart();
  });

  /* ---- Table Reservation & Birthday / Group Planner ---- */
  const modeTableBtn = document.getElementById("mode-table");
  const modePartyBtn = document.getElementById("mode-party");
  const bookingSpaceEl = document.getElementById("booking-space");
  const bookingDateEl = document.getElementById("booking-date");
  const bookingTimeEl = document.getElementById("booking-time");
  const bookingGuestsEl = document.getElementById("booking-guests");
  const guestsWrapEl = document.getElementById("guests-field-wrap");
  const bookingNameEl = document.getElementById("booking-name");
  const bookingNotesEl = document.getElementById("booking-notes");
  const bookingSummaryEl = document.getElementById("booking-summary");
  const bookingSendBtn = document.getElementById("booking-send-btn");
  const bookingCopyBtn = document.getElementById("booking-copy-btn");
  const bookingStatusEl = document.getElementById("booking-status");

  const partyPlannerEl = document.getElementById("party-planner");
  const partySliderEl = document.getElementById("party-slider");
  const partySliderValEl = document.getElementById("party-slider-val");
  const seatingRecEl = document.getElementById("seating-rec");
  const partyAddonsEl = document.getElementById("party-addons");

  const tableSpaces = [
    "Glass-Walled Dining Room",
    "Outdoor Poolside Patio",
    "Cocktail Bar & Lounge",
    "Any Available Table"
  ];
  const partySpaces = [
    "Birthday Celebration: Poolside Patio",
    "Birthday Celebration: Glass Dining Room",
    "Anniversary or Group Dinner",
    "Corporate Team Dinner"
  ];

  function renderPartyAddons() {
    partyAddonsEl.textContent = "";
    cfg.celebrationAddons.forEach(function (label) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "addon-chip";
      const active = state.selectedAddons.includes(label);
      btn.setAttribute("aria-pressed", String(active));
      btn.textContent = (active ? "✓ " : "+ ") + label;
      btn.addEventListener("click", function () {
        if (state.selectedAddons.includes(label)) {
          state.selectedAddons = state.selectedAddons.filter(function (x) { return x !== label; });
        } else {
          state.selectedAddons.push(label);
        }
        renderPartyAddons();
        updateBookingSummary();
      });
      partyAddonsEl.appendChild(btn);
    });
  }

  function updatePartySlider() {
    const n = Number(partySliderEl.value);
    partySliderValEl.textContent = String(n);
    bookingGuestsEl.value = String(n);
    if (n <= 10) seatingRecEl.textContent = "Intimate Group Booth";
    else if (n <= 22) seatingRecEl.textContent = "Long Celebration Table";
    else seatingRecEl.textContent = "Dedicated Patio / Section";
  }

  function populateBookingSpaces() {
    const opts = state.bookingMode === "table" ? tableSpaces : partySpaces;
    bookingSpaceEl.textContent = "";
    opts.forEach(function (label) {
      const o = document.createElement("option");
      o.value = label;
      o.textContent = label;
      bookingSpaceEl.appendChild(o);
    });
    const isParty = state.bookingMode === "party";
    partyPlannerEl.hidden = !isParty;
    guestsWrapEl.hidden = isParty;
    if (isParty) updatePartySlider();
    else bookingGuestsEl.value = "2";
    updateBookingSummary();
  }

  function setBookingMode(mode) {
    state.bookingMode = mode;
    modeTableBtn.setAttribute("aria-pressed", String(mode === "table"));
    modePartyBtn.setAttribute("aria-pressed", String(mode === "party"));
    populateBookingSpaces();
  }

  function setDefaultDate() {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    bookingDateEl.min = new Date().toISOString().split("T")[0];
    bookingDateEl.value = d.toISOString().split("T")[0];
  }

  function composeBookingMessage() {
    const isParty = state.bookingMode === "party";
    const kind = isParty ? "Birthday / Group Celebration Booking" : "Table Reservation";
    const space = cleanText(bookingSpaceEl.value, 80);
    const dateVal = cleanText(bookingDateEl.value, 20) || "Flexible date";
    const timeVal = cleanText(bookingTimeEl.value, 20) || "Evening";
    const guests = isParty ? partySliderEl.value : (cleanText(bookingGuestsEl.value, 10) || "2");
    const guestName = cleanText(bookingNameEl.value, 60) || "Guest";
    const notes = cleanText(bookingNotesEl.value, 240);

    const lines = [
      "Hello " + cfg.name + " (5b Nnaji St, New Haven),",
      "Request: " + kind,
      "Seating: " + space,
      "Date & Time: " + dateVal + " at " + timeVal,
      "Guests: " + guests
    ];
    if (isParty && state.selectedAddons.length) {
      lines.push("Requested touches: " + state.selectedAddons.join(", "));
    }
    lines.push("Name: " + guestName);
    if (notes) lines.push("Notes: " + notes);
    lines.push("Please confirm table availability.");
    return lines.join("\n");
  }

  function updateBookingSummary() {
    bookingSummaryEl.textContent = composeBookingMessage();
  }

  modeTableBtn.addEventListener("click", function () { setBookingMode("table"); });
  modePartyBtn.addEventListener("click", function () { setBookingMode("party"); });
  partySliderEl.addEventListener("input", function () {
    updatePartySlider();
    updateBookingSummary();
  });

  [bookingSpaceEl, bookingDateEl, bookingTimeEl, bookingGuestsEl, bookingNameEl, bookingNotesEl].forEach(function (el) {
    el.addEventListener("input", updateBookingSummary);
    el.addEventListener("change", updateBookingSummary);
  });

  bookingSendBtn.addEventListener("click", function () {
    window.open(buildWhatsAppUrl(composeBookingMessage()), "_blank", "noopener,noreferrer");
    bookingStatusEl.textContent = "Opened WhatsApp with your reservation draft.";
  });

  bookingCopyBtn.addEventListener("click", function () {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(composeBookingMessage()).then(
        function () { bookingStatusEl.textContent = "Reservation draft copied to clipboard."; },
        function () { bookingStatusEl.textContent = "Clipboard unavailable here."; }
      );
    }
  });

  /* ---- Auto-hide floating mobile cart bar over Cart / Reserve / Location ---- */
  if (mobileBarEl && "IntersectionObserver" in window) {
    const suppressTargets = [
      document.getElementById("order-cart"),
      document.getElementById("reserve"),
      document.getElementById("location")
    ].filter(Boolean);
    const visibleSet = new Set();
    const obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) visibleSet.add(entry.target);
        else visibleSet.delete(entry.target);
      });
      state.cartBarSuppressed = visibleSet.size > 0;
      const hasItems = getOrderEntries().length > 0;
      mobileBarEl.hidden = !hasItems || !state.cartTouched || state.cartBarSuppressed;
    }, { threshold: 0.08 });
    suppressTargets.forEach(function (el) { obs.observe(el); });
  }

  /* ---- Initial Render ---- */
  state.cart["caribbean-rice"] = 1;
  renderHighlightTabs();
  renderHighlightStage();
  renderGallery();
  renderMenuTabs();
  renderMenu();
  renderCart();
  renderPartyAddons();
  setDefaultDate();
  populateBookingSpaces();
})();
