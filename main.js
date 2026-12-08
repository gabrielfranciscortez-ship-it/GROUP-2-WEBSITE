/* =====================================================================
   main.js  -  ALL WEBSITE BEHAVIOUR

   THE WHOLE WEBSITE IS NOW ONE PAGE (index.html). The "pages" (Home, Models,
   About, Service, News, Contact) are sections inside it, and the menu
   switches between them (see section 2b).

   TABLE OF CONTENTS
     1. Small helper functions
     2. Header and footer (shown on every page)
        2b. Page switching (#home, #models, #about, #service, #news, #contact)
     3. Shopping cart
        3b. Payment methods (GCash, Maya, BPI, BDO) + service booking
     4. Popup window (modal)
     5. Search
     6. Models (Home lineup + Models page filter)
     7. Home page hero slider
     8. Service packages
     9. News list
    10. Contact form
    11. Start-up (runs when the page loads)

   Needs data.js to be loaded first (it provides MODELS, SERVICES, NEWS).
   ===================================================================== */



/* =====================================================================
   1. SMALL HELPER FUNCTIONS
   ===================================================================== */

// Find ONE element on the page, e.g. selectOne("#nav")
function selectOne(selector, parent = document) {
  return parent.querySelector(selector);
}

// Find ALL matching elements, returned as a normal array
function selectAll(selector, parent = document) {
  return [...parent.querySelectorAll(selector)];
}

// 77900  ->  "PHP 77,900"
function formatPeso(amount) {
  return "PHP " + amount.toLocaleString("en-PH");
}

// Look up one model from data.js using its id
function getModelById(modelId) {
  return MODELS.find(function (model) {
    return model.id === modelId;
  });
}

// Returns the picture of a motorcycle:
//   - your photo, if "img" is filled in data.js
//   - otherwise a simple coloured drawing (placeholder)
function getBikePictureHtml(model) {
  if (model.img) {
    // If this photo was already trimmed earlier, reuse the trimmed copy right away
    const src = TRIMMED_PHOTOS[model.id] || model.img;

    // data-pending = "still being trimmed": CSS keeps the photo invisible until
    // it is ready, so you never see the small photo suddenly jump bigger.
    const pending = TRIMMED_PHOTOS[model.id] ? "" : "data-pending";

    // onload : after the photo loads, trimBikePhoto() cuts away its empty margins
    //          so EVERY motorcycle fills its box the same way (same visible size)
    // onerror: if the photo file is missing or misnamed, show the
    //          placeholder drawing instead of a broken-image icon (see useBikePlaceholder)
    return `<img class="bike-photo" ${pending} src="${src}" alt="${model.name}" data-id="${model.id}" onload="trimBikePhoto(this)" onerror="useBikePlaceholder(this)">`;
  }

  return getPlaceholderSvgHtml(model);
}

// ---------------------------------------------------------------------
// AUTO-TRIM: makes all motorcycle photos the same visible size.
// Your photos have different amounts of empty space around the bike
// (so some bikes looked small). This code finds the real edges of the
// bike and cuts the empty space away, so you never have to edit the
// pictures or the sizes by hand. The original files are NOT changed.
// ---------------------------------------------------------------------

// Remembers the trimmed picture of each model: { "mio-i125": "blob:..." }
const TRIMMED_PHOTOS = {};

function trimBikePhoto(img) {
  // Second time this runs = the trimmed picture has just finished loading
  // (we changed src below). Now it is safe to show it (it fades in).
  if (img.dataset.trimmed) {
    img.removeAttribute("data-pending");
    return;
  }
  img.dataset.trimmed = "1";

  const modelId = img.dataset.id;

  // Trimmed copy already made by another <img> (e.g. Home slider + lineup)? Reuse it.
  if (TRIMMED_PHOTOS[modelId]) {
    img.src = TRIMMED_PHOTOS[modelId];
    return;
  }

  let waitingForNewPicture = false;   // true while the trimmed picture is being created

  try {
    // 1) Draw the photo on a hidden canvas (shrunk to max 1800px wide to stay fast)
    const scale = Math.min(1, 1800 / img.naturalWidth);
    const w = Math.round(img.naturalWidth * scale);
    const h = Math.round(img.naturalHeight * scale);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, w, h);
    const pixels = ctx.getImageData(0, 0, w, h).data;   // [r,g,b,a, r,g,b,a, ...]

    // 2) Does the photo have a transparent background? (PNG cut-outs do)
    let hasTransparency = false;
    for (let i = 3; i < pixels.length; i += 4) {
      if (pixels[i] < 250) { hasTransparency = true; break; }
    }

    // 3) Count how many "bike" pixels are in every row and every column.
    //    A pixel is "empty" if it is see-through, or (for photos with a
    //    solid white background) almost pure white.
    const rowCount = new Array(h).fill(0);
    const colCount = new Array(w).fill(0);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        const empty = pixels[i + 3] < 30 ||
          (!hasTransparency && pixels[i] > 245 && pixels[i + 1] > 245 && pixels[i + 2] > 245);
        if (!empty) { rowCount[y]++; colCount[x]++; }
      }
    }

    // 4) The bike's edges = first and last row/column with at least 2 bike pixels
    //    (ignores single stray dots)
    const first = (counts) => counts.findIndex((c) => c >= 2);
    const last = (counts) => counts.length - 1 - [...counts].reverse().findIndex((c) => c >= 2);
    let top = first(rowCount), bottom = last(rowCount);
    let left = first(colCount), right = last(colCount);

    // Nothing found? Leave the photo as it is (the "finally" below shows it).
    if (top < 0 || left < 0 || right <= left || bottom <= top) return;

    // Keep a tiny margin so the edges are not cut
    const pad = 4;
    left = Math.max(0, left - pad);
    top = Math.max(0, top - pad);
    right = Math.min(w - 1, right + pad);
    bottom = Math.min(h - 1, bottom + pad);

    // 5) Copy only the bike area into a new picture and show that instead
    const cropW = right - left + 1;
    const cropH = bottom - top + 1;
    const out = document.createElement("canvas");
    out.width = cropW;
    out.height = cropH;
    out.getContext("2d").drawImage(canvas, left, top, cropW, cropH, 0, 0, cropW, cropH);

    waitingForNewPicture = true;
    out.toBlob(function (blob) {
      if (!blob) {                                   // could not create it: show the original
        img.removeAttribute("data-pending");
        return;
      }
      TRIMMED_PHOTOS[modelId] = URL.createObjectURL(blob);
      img.src = TRIMMED_PHOTOS[modelId];             // when this loads, the photo is shown (see top)
    }, "image/png");

  } catch (error) {
    // Happens only when the page is opened straight from a file (file://).
    // The browser blocks reading pixels there, so we can't auto-trim.
    // Fall back: force the image to fill the card box consistently using CSS.
    // We add a class so CSS can apply object-fit: cover as a fallback.
    img.classList.add("fallback-fit");
    console.warn("Photo trimming skipped (file:// protocol):", error.message);
  } finally {
    // If we are NOT waiting for a new picture, show the photo now
    if (!waitingForNewPicture) img.removeAttribute("data-pending");
  }
}

// File endings to try if the photo is not found with the ending written in data.js
// (e.g. your file is "ytx-125.jpg" but data.js says "ytx-125.png")
const PHOTO_ENDINGS = ["png", "jpg", "jpeg", "webp", "PNG", "JPG", "JPEG"];

// Called automatically when a photo cannot be loaded.
//   1) It tries the same file name with each ending in PHOTO_ENDINGS,
//      first as written, then in all small letters
//      (a website on GitHub treats "Sniper.PNG" and "sniper.png" as DIFFERENT files).
//   2) If none works, it shows the placeholder drawing instead.
function useBikePlaceholder(imgElement) {
  // Remember the original file name the first time (without its ending)
  if (!imgElement.dataset.base) {
    imgElement.dataset.base = imgElement.getAttribute("src").replace(/\.[^./]+$/, "");
  }
  const base = imgElement.dataset.base;

  // Every file name to try, one after the other
  const candidates = [];
  PHOTO_ENDINGS.forEach(function (ending) { candidates.push(base + "." + ending); });
  PHOTO_ENDINGS.forEach(function (ending) { candidates.push(base.toLowerCase() + "." + ending); });

  const tried = Number(imgElement.dataset.tried || 0);   // how many names were tried so far
  if (tried < candidates.length) {
    imgElement.dataset.tried = tried + 1;
    imgElement.src = candidates[tried];
    return;
  }

  const model = getModelById(imgElement.dataset.id);
  imgElement.outerHTML = getPlaceholderSvgHtml(model);
}

// The simple coloured motorcycle drawing (used when there is no photo)
function getPlaceholderSvgHtml(model) {
  return `
    <svg viewBox="0 0 200 120" role="img" aria-label="${model.name}">
      <circle cx="45"  cy="90" r="22" fill="none" stroke="#111" stroke-width="8"/>
      <circle cx="155" cy="90" r="22" fill="none" stroke="#111" stroke-width="8"/>
      <path d="M45 90 L78 56 L125 50 L155 90 M125 50 L132 28 L148 28"
            fill="none" stroke="${model.color}" stroke-width="9"
            stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="70" y="44" width="50" height="9" rx="4" fill="#111"/>
    </svg>`;
}

// Returns the HTML of one motorcycle card (picture, name, price, button)
function getModelCardHtml(model) {
  return `
    <article class="card">
      <div class="card__img">${getBikePictureHtml(model)}</div>
      <h3>${model.name}</h3>
      <p>${model.type} | ${model.cc}cc</p>
      <strong>${formatPeso(model.price)}</strong>
      <button class="btn-sm" data-details="${model.id}">View Details &rarr;</button>
    </article>`;
}


/* =====================================================================
   2. HEADER AND FOOTER
   Written once here, so every page gets the same header and footer.
   ===================================================================== */

// Menu links: [page name, text shown].
// The page name must match the id in index.html:  "models" -> <div id="page-models">
const MENU_LINKS = [
  ["home",    "Home"],
  ["models",  "Model"],
  ["about",   "About"],
  ["service", "Service"],
  ["news",    "News"],
  ["contact", "Contact"]
];

function renderHeaderAndFooter() {
  // Build the menu links. href="#models" switches to the Models section
  // (the "active" red underline is set later by showPage)
  const menuLinksHtml = MENU_LINKS.map(function ([pageName, label]) {
    return `<a href="#${pageName}" data-page="${pageName}">${label}</a>`;
  }).join("");

  // ----- Header -----
  selectOne("#site-header").innerHTML = `
    <div class="header__inner">
      <!-- Logo picture (file: images/yamaha-logo.png). Click it to go Home -->
      <a href="#home" class="logo" aria-label="Yamaha home">
        <img src="images/yamaha-logo.png" alt="Yamaha - Revs Your Heart">
      </a>

      <nav id="nav" aria-label="Main">${menuLinksHtml}</nav>

      <div class="tools">
        <!-- Icon pictures: images/search.png and images/shopping-bag.png.
             If a picture is missing, onerror shows the old emoji instead. -->
        <button id="btn-search" aria-label="Search">
          <img src="images/search.png" alt="" onerror="this.replaceWith('&#128269;')">
        </button>
        <button id="btn-cart" aria-label="Cart">
          <img src="images/shopping-bag.png" alt="" onerror="this.replaceWith('&#128722;')">
          <span id="cart-count" hidden>0</span>
        </button>
        <button id="btn-menu" aria-label="Menu" aria-expanded="false">&#9776;</button>
      </div>
    </div>`;

  // ----- Footer -----
  selectOne("#site-footer").innerHTML = `
    <div class="footer__inner">
      <!-- Same logo picture in the footer -->
      <a href="#home" class="logo" aria-label="Yamaha home">
        <img src="images/yamaha-logo.png" alt="Yamaha - Revs Your Heart">
      </a>
      <div>
        <h4>Why choose Yamaha?</h4>
        <p>Yamaha is more than a brand. For over 70 years, we have been creating innovative and reliable motorcycles that inspire people to go further, dream bigger, and live bolder.</p>
      </div>
      <div>
        <h4>Terms &amp; Conditions</h4>
        <p>Privacy Policy<br>Support<br>Careers</p>
      </div>
      <div>
        <h4>Follow us on:</h4>
        <p>Facebook: Yamaha Motor Philippines, Inc.<br>Instagram: yamahaphilippines<br>TikTok: @yamahaph</p>
      </div>
    </div>`;

  // Hamburger button: opens/closes the menu on small (mobile) screens
  selectOne("#btn-menu").onclick = function (event) {
    const isOpen = selectOne("#nav").classList.toggle("open");
    event.currentTarget.setAttribute("aria-expanded", isOpen);
  };
}


/* =====================================================================
   2b. PAGE SWITCHING
   All pages live inside index.html as <div class="page" id="page-...">.
   Only the one in the address (#home, #models ...) is visible.
   Works on GitHub Pages too, because the part after # never goes to a server.
   ===================================================================== */

// Must match the ids in index.html and the names in MENU_LINKS
const PAGE_NAMES = ["home", "models", "about", "service", "news", "contact"];

// Show one page and hide the others
function showPage(pageName) {
  if (!PAGE_NAMES.includes(pageName)) pageName = "home";   // unknown address -> Home

  // Show only the chosen page
  selectAll(".page").forEach(function (page) {
    page.hidden = page.id !== "page-" + pageName;
  });

  // Red underline on the matching menu link
  selectAll("#nav a").forEach(function (link) {
    link.classList.toggle("active", link.dataset.page === pageName);
  });

  // Close the phone menu and any open popup, then go back to the top
  selectOne("#nav").classList.remove("open");
  selectOne("#btn-menu").setAttribute("aria-expanded", false);
  const popup = selectOne("#modal");
  if (popup && popup.open) popup.close();
  window.scrollTo(0, 0);
}

// The page name written in the address, e.g. ".../index.html#models" -> "models"
function getPageFromAddress() {
  return location.hash.replace("#", "");
}

// Opens the Contact page with a subject already chosen (e.g. "Purchase")
function goToContact(subject) {
  selectOne("#contact-form").subject.value = subject;
  if (getPageFromAddress() === "contact") showPage("contact");
  else location.hash = "contact";
}

// Connect the address bar and the links on the page
function setupPageSwitching() {
  // Back/forward buttons or a typed address
  window.addEventListener("hashchange", function () {
    showPage(getPageFromAddress());
  });

  // Clicking a link such as <a href="#models">
  document.addEventListener("click", function (event) {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    const pageName = link.getAttribute("href").replace("#", "");
    if (!PAGE_NAMES.includes(pageName)) return;

    // Clicking the page you are already on does not change the address,
    // so switch (and scroll to the top) ourselves
    if (getPageFromAddress() === pageName) {
      event.preventDefault();
      showPage(pageName);
    }
  });

  showPage(getPageFromAddress());   // first load
}


/* =====================================================================
   3. SHOPPING CART
   cartItems is a list of model ids, e.g. ["mio-i125", "yzf-r15"].
   It is saved in the browser (localStorage) so it survives page changes.
   ===================================================================== */

let cartItems = [];

// Load the saved cart when the site starts (ignore errors if storage is blocked)
try {
  cartItems = JSON.parse(localStorage.getItem("yamaha-cart")) || [];
} catch (error) {}

// Save the cart and update the little red number on the cart icon
function saveCartAndUpdateBadge() {
  try {
    localStorage.setItem("yamaha-cart", JSON.stringify(cartItems));
  } catch (error) {}

  const badge = selectOne("#cart-count");
  badge.textContent = cartItems.length;
  badge.hidden = cartItems.length === 0;   // hide the badge when the cart is empty
}

// Show the cart inside the popup window
function showCart() {
  const total = cartItems.reduce(function (sum, modelId) {
    return sum + getModelById(modelId).price;
  }, 0);

  if (cartItems.length === 0) {
    openModal(`<h2>Your Cart</h2><p>Your cart is empty.</p>`);
    return;
  }

  const rowsHtml = cartItems.map(function (modelId, position) {
    const model = getModelById(modelId);
    return `
      <li>${model.name}
        <span>${formatPeso(model.price)}
          <button data-remove="${position}" aria-label="Remove">&times;</button>
        </span>
      </li>`;
  }).join("");

  openModal(`
    <h2>Your Cart</h2>
    <ul class="cart-list">${rowsHtml}</ul>
    <p class="total">Total: <strong>${formatPeso(total)}</strong></p>
    <div class="cart-actions">
      <!-- data-checkout is handled by the click listener in section 4 -> opens the payment popup -->
      <button class="btn" data-checkout>Proceed to Payment</button>
      <!-- data-contact: closes the popup and opens the Contact page with this subject -->
      <button class="btn-sm" data-contact="Purchase">Inquire about these</button>
    </div>`);
}


/* =====================================================================
   3b. PAYMENT METHODS  (GCash, Maya, BPI, BDO)
   Opened from the cart with "Proceed to Payment".
   The list of methods (names, logos, account numbers, steps) is in
   data.js -> PAYMENT_METHODS. This is a DEMONSTRATION: no real money moves.
   ===================================================================== */

// The payment method the visitor tapped (null = none chosen yet)
let selectedPaymentId = null;

// Add up the price of everything in the cart
function getCartTotal() {
  return cartItems.reduce(function (sum, modelId) {
    return sum + getModelById(modelId).price;
  }, 0);
}

// Make text safe before putting it inside HTML (visitor typed it)
function escapeHtml(text) {
  const box = document.createElement("div");
  box.textContent = text;
  return box.innerHTML.replace(/"/g, "&quot;");
}

// What the visitor is paying for right now. It is filled in either by
//  - showPayment()                  -> buying motorcycles from the cart, or
//  - continueBookingToPayment()     -> booking a service.
// summaryRows = list of ["Label", "Value"] lines shown in the popup and on the receipt.
let currentOrder = null;

// The service booking form values are remembered here, so "Back to booking" keeps them
let bookingDraft = null;

// Payment for the CART (motorcycles)
function showPayment() {
  if (cartItems.length === 0) {
    showCart();
    return;
  }
  currentOrder = {
    type: "purchase",
    total: getCartTotal(),
    customer: null,                       // name and phone are asked in the payment popup
    summaryRows: [["Items", cartItems.map(function (id) { return getModelById(id).name; }).join(", ")]],
    clearsCart: true,                     // after paying, the cart is emptied
    backAttr: "data-back-cart",
    backLabel: "Back to cart"
  };
  renderPaymentPopup();
}

// "Buy now": pay for ONE motorcycle right away, without using the cart
function showBuyNow(modelId) {
  const model = getModelById(modelId);
  currentOrder = {
    type: "purchase",
    total: model.price,
    customer: null,
    summaryRows: [["Items", model.name]],
    clearsCart: false,                    // the cart is NOT touched
    backAttr: `data-back-details="${model.id}"`,
    backLabel: "Back to details"
  };
  renderPaymentPopup();
}

// Draws the payment popup for whatever is in currentOrder
function renderPaymentPopup() {
  selectedPaymentId = null;
  const order = currentOrder;

  // One tappable card per payment method (logo + name + type)
  const optionsHtml = PAYMENT_METHODS.map(function (method) {
    return `
      <button type="button" class="pay-option" data-pay="${method.id}" aria-pressed="false">
        <img src="${method.logo}" alt="${method.name} logo" onerror="paymentLogoMissing(this)">
        <b>${method.name}</b>
        <small>${method.kind}</small>
      </button>`;
  }).join("");

  // Short summary of what is being paid (e.g. the booked service, date and time)
  const summaryHtml = order.summaryRows.map(function (row) {
    return `<p><b>${row[0]}:</b> ${row[1]}</p>`;
  }).join("");

  // A service booking already has the name and phone, so only the cart asks for them here
  const contactFieldsHtml = order.customer ? "" : `
      <div><label for="pay-name">Full name*</label><input id="pay-name" autocomplete="name"></div>
      <div><label for="pay-phone">Mobile number*</label><input id="pay-phone" type="tel" autocomplete="tel"></div>`;

  openModal(`
    <h2>Payment</h2>
    <div class="pay-receipt">${summaryHtml}</div>
    <p class="total">Amount to pay: <strong>${formatPeso(order.total)}</strong></p>

    <h3 class="pay-step">1. Choose a payment method</h3>
    <div class="pay-grid">${optionsHtml}</div>

    <!-- Account number + steps appear here after a method is tapped -->
    <div id="pay-details" hidden></div>

    <h3 class="pay-step">2. ${order.customer ? "Payment reference" : "Your details"}</h3>
    <div class="pay-form">
      ${contactFieldsHtml}
      <div><label for="pay-ref">Payment reference number*</label><input id="pay-ref" placeholder="From your payment receipt"></div>
    </div>

    <p id="pay-msg" role="status"></p>
    <div class="cart-actions">
      <button class="btn" data-confirm-pay>Confirm Payment</button>
      <button class="btn-sm" ${order.backAttr}>&larr; ${order.backLabel}</button>
    </div>
    <p class="pay-note">Demo website: no real payment is made.</p>`);
}


/* ----- Service booking (opened by "Book now" on the Service page) ----- */

// Today's date as YYYY-MM-DD in the visitor's own time zone (used as the earliest bookable date)
function getTodayIso() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return now.getFullYear() + "-" + month + "-" + day;
}

// "2026-12-20" -> "December 20, 2026"
function formatBookingDate(isoDate) {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-PH", {
    year: "numeric", month: "long", day: "numeric"
  });
}

// Step 1 of booking: the form (name, phone, motorcycle, date, time)
function showBooking(serviceIndex) {
  const service = SERVICES[serviceIndex];
  const saved = (bookingDraft && bookingDraft.serviceIndex === serviceIndex) ? bookingDraft : {};

  const itemsHtml = service.items.map(function (item) { return `<li>${item}</li>`; }).join("");
  const timeOptionsHtml = SERVICE_TIME_SLOTS.map(function (time) {
    return `<option${saved.time === time ? " selected" : ""}>${time}</option>`;
  }).join("");

  openModal(`
    <h2>Book a Service</h2>
    <div class="pay-receipt">
      <p><b>${service.name}</b></p>
      <ul>${itemsHtml}</ul>
      <p class="total">Price: <strong>${formatPeso(service.price)}</strong></p>
    </div>

    <div class="pay-form">
      <div><label for="bk-name">Full name*</label><input id="bk-name" autocomplete="name" value="${escapeHtml(saved.name || "")}"></div>
      <div><label for="bk-phone">Mobile number*</label><input id="bk-phone" type="tel" autocomplete="tel" value="${escapeHtml(saved.phone || "")}"></div>
      <div><label for="bk-bike">Motorcycle (model and plate number)*</label><input id="bk-bike" placeholder="e.g. Mio i125 - ABC 1234" value="${escapeHtml(saved.bike || "")}"></div>
      <div><label for="bk-date">Preferred date*</label><input id="bk-date" type="date" min="${getTodayIso()}" value="${saved.date || ""}"></div>
      <div><label for="bk-time">Preferred time*</label>
        <select id="bk-time"><option value="">Select time</option>${timeOptionsHtml}</select></div>
    </div>

    <p id="pay-msg" role="status"></p>
    <div class="cart-actions">
      <button class="btn" data-to-payment="${serviceIndex}">Continue to Payment</button>
    </div>
    <p class="pay-note">Demo website: no real booking is made.</p>`);
}

// Step 2 of booking: check the form, then open the payment popup
function continueBookingToPayment(serviceIndex) {
  const service = SERVICES[serviceIndex];
  const message = selectOne("#pay-msg");

  const draft = {
    serviceIndex: serviceIndex,
    name: selectOne("#bk-name").value.trim(),
    phone: selectOne("#bk-phone").value.trim(),
    bike: selectOne("#bk-bike").value.trim(),
    date: selectOne("#bk-date").value,
    time: selectOne("#bk-time").value
  };
  bookingDraft = draft;                    // remember it for "Back to booking"

  message.className = "err";
  if (!draft.name || !draft.phone || !draft.bike || !draft.date || !draft.time) {
    message.textContent = "Please fill in all the fields marked *.";
    return;
  }
  if (draft.date < getTodayIso()) {
    message.textContent = "Please choose today or a later date.";
    return;
  }

  currentOrder = {
    type: "service",
    total: service.price,
    customer: { name: draft.name, phone: draft.phone },
    summaryRows: [
      ["Service", service.name],
      ["Motorcycle", escapeHtml(draft.bike)],
      ["Date", formatBookingDate(draft.date)],
      ["Time", draft.time]
    ],
    backAttr: "data-back-booking",
    backLabel: "Back to booking"
  };
  renderPaymentPopup();
}

// Called when a payment logo cannot be loaded.
//  1) First it tries the other folder: "images/gcash.png" <-> "images/payment/gcash.png"
//  2) If that fails too, the logo is hidden (the card still shows the method's name).
function paymentLogoMissing(img) {
  if (img.dataset.retried) {
    img.style.display = "none";
    return;
  }
  img.dataset.retried = "1";
  const file = img.getAttribute("src").split("/").pop();
  img.src = img.getAttribute("src").includes("images/payment/")
    ? "images/" + file
    : "images/payment/" + file;
}

// The visitor tapped a payment method: highlight it and show its details
function selectPaymentMethod(methodId) {
  selectedPaymentId = methodId;
  const method = PAYMENT_METHODS.find(function (item) { return item.id === methodId; });

  selectOne("#pay-msg").textContent = "";   // remove an old error message

  // Red border on the chosen card only
  selectAll(".pay-option").forEach(function (card) {
    const isChosen = card.dataset.pay === methodId;
    card.classList.toggle("selected", isChosen);
    card.setAttribute("aria-pressed", isChosen);
  });

  // Account details and step-by-step instructions of this method
  const stepsHtml = method.steps.map(function (step) {
    return `<li>${step}</li>`;
  }).join("");

  const details = selectOne("#pay-details");
  details.innerHTML = `
    <h4>Pay with ${method.name}</h4>
    <p><b>Account name:</b> ${method.accountName}</p>
    <p><b>${method.numberLabel}:</b> ${method.accountNumber}</p>
    <p><b>Exact amount:</b> ${formatPeso(currentOrder.total)}</p>
    <ol>${stepsHtml}</ol>`;
  details.hidden = false;
}

// The visitor pressed "Confirm Payment" (works for the cart AND for a service booking)
function confirmPayment() {
  const order = currentOrder;
  const message = selectOne("#pay-msg");

  // A service booking already knows the name and phone; the cart asks for them
  const name = order.customer ? order.customer.name : selectOne("#pay-name").value.trim();
  const phone = order.customer ? order.customer.phone : selectOne("#pay-phone").value.trim();
  const reference = selectOne("#pay-ref").value.trim();

  // Check that everything is filled in
  message.className = "err";
  if (!selectedPaymentId) { message.textContent = "Please choose a payment method."; return; }
  if (!name || !phone || !reference) { message.textContent = "Please fill in all the fields marked *."; return; }

  const method = PAYMENT_METHODS.find(function (item) { return item.id === selectedPaymentId; });
  const isService = order.type === "service";

  // Make a simple number, e.g. YMH-261207-4821 (orders) or YMH-SVC-261207-4821 (bookings)
  const today = new Date().toISOString().slice(2, 10).replace(/-/g, "");
  const number = (isService ? "YMH-SVC-" : "YMH-") + today + "-" + Math.floor(1000 + Math.random() * 9000);

  const summaryHtml = order.summaryRows.map(function (row) {
    return `<p><b>${row[0]}:</b> ${row[1]}</p>`;
  }).join("");

  // Only a payment started from the cart empties the cart
  // ("Buy now" and service bookings leave the cart as it is)
  if (order.clearsCart) {
    cartItems = [];
    saveCartAndUpdateBadge();
  }

  // Thank-you screen
  openModal(`
    <h2>${isService ? "Booking Submitted" : "Payment Submitted"}</h2>
    <p>Thank you, <strong>${escapeHtml(name)}</strong>! We will check your payment and
       ${isService ? "confirm your service schedule" : "contact you"} at ${escapeHtml(phone)}.</p>
    <div class="pay-receipt">
      <p><b>${isService ? "Booking number" : "Order number"}:</b> ${number}</p>
      ${summaryHtml}
      <p><b>Payment method:</b> ${method.name}</p>
      <p><b>Reference number:</b> ${escapeHtml(reference)}</p>
      <p class="total">Total paid: <strong>${formatPeso(order.total)}</strong></p>
    </div>
    <button class="btn" data-close-modal>Close</button>
    <p class="pay-note">Demo website: no real ${isService ? "booking or " : ""}payment was made.</p>`);
}


/* =====================================================================
   4. POPUP WINDOW (MODAL)
   One popup is reused for: model details, cart, and search.
   ===================================================================== */

// Put HTML inside the popup and open it
function openModal(contentHtml) {
  selectOne("#modal-body").innerHTML = contentHtml;
  if (!selectOne("#modal").open) {
    selectOne("#modal").showModal();
  }
}

// Popup content for one motorcycle
function showModelDetails(modelId) {
  const model = getModelById(modelId);

  openModal(`
    <div class="detail">
      <div class="card__img">${getBikePictureHtml(model)}</div>
      <div>
        <h2>${model.name}</h2>
        <p>${model.tagline}</p>
        <ul>
          <li>Type: ${model.type}</li>
          <li>Engine: ${model.cc}cc</li>
          <li>Category: ${model.cats.join(", ")}</li>
        </ul>
        <p class="total">SRP <strong>${formatPeso(model.price)}</strong></p>
        <div class="cart-actions">
          <!-- Add to cart: only puts the motorcycle in the cart (stays on this popup) -->
          <button class="btn btn--dark" data-add="${model.id}">Add to cart</button>
          <!-- Buy now: goes straight to payment for THIS motorcycle only -->
          <button class="btn" data-buy="${model.id}">Buy now</button>
        </div>
      </div>
    </div>`);
}

// Creates the popup and connects all buttons that exist on every page
function setupPopupAndGlobalButtons() {
  // Add the (hidden) popup element to the page
  document.body.insertAdjacentHTML("beforeend", `
    <dialog id="modal">
      <button class="modal__x" id="modal-x" aria-label="Close">&times;</button>
      <div id="modal-body"></div>
    </dialog>`);

  // Close the popup: X button, or clicking the dark area outside it
  selectOne("#modal-x").onclick = function () {
    selectOne("#modal").close();
  };
  selectOne("#modal").addEventListener("click", function (event) {
    if (event.target.id === "modal") {
      event.target.close();
    }
  });

  // Header buttons
  selectOne("#btn-cart").onclick = showCart;
  selectOne("#btn-search").onclick = showSearch;

  // Buttons created later by JavaScript (View Details, Add to cart, Remove)
  // are handled here with ONE listener for the whole page.
  document.addEventListener("click", function (event) {
    const button = event.target.closest(
      "[data-details], [data-add], [data-remove], " +
      "[data-checkout], [data-pay], [data-confirm-pay], [data-back-cart], [data-close-modal], " +
      "[data-book], [data-to-payment], [data-back-booking], [data-buy], [data-back-details], [data-contact]");
    if (!button) return;

    if (button.dataset.details) {              // "View Details"
      showModelDetails(button.dataset.details);
    }
    if (button.dataset.add) {                  // "Add to cart": just add it (no jump to the cart)
      cartItems.push(button.dataset.add);
      saveCartAndUpdateBadge();                // the little red number on the cart icon goes up

      // Show a short "added" message on the button, then change it back
      button.textContent = "Added to cart ✓";
      setTimeout(function () { button.textContent = "Add to cart"; }, 1500);
    }

    if (button.dataset.buy) showBuyNow(button.dataset.buy);                 // "Buy now"
    if (button.dataset.backDetails) showModelDetails(button.dataset.backDetails);  // "Back to details"
    if (button.dataset.remove) {               // "x" in the cart
      cartItems.splice(Number(button.dataset.remove), 1);
      saveCartAndUpdateBadge();
      showCart();
    }

    // ----- Payment buttons (see section 3b) -----
    if (button.hasAttribute("data-checkout")) showPayment();                // "Proceed to Payment"
    if (button.dataset.pay) selectPaymentMethod(button.dataset.pay);        // a payment card
    if (button.hasAttribute("data-confirm-pay")) confirmPayment();          // "Confirm Payment"
    if (button.hasAttribute("data-back-cart")) showCart();                  // "Back to cart"
    if (button.hasAttribute("data-close-modal")) selectOne("#modal").close();

    if (button.dataset.contact) goToContact(button.dataset.contact);        // "Inquire about these"

    // ----- Service booking buttons (see section 3b) -----
    if (button.hasAttribute("data-book")) showBooking(Number(button.dataset.book));                     // "Book now"
    if (button.hasAttribute("data-to-payment")) continueBookingToPayment(Number(button.dataset.toPayment)); // "Continue to Payment"
    if (button.hasAttribute("data-back-booking")) showBooking(bookingDraft.serviceIndex);              // "Back to booking"
  });

  // While the visitor types in the payment form, remove the old error message
  document.addEventListener("input", function (event) {
    if (event.target.closest(".pay-form")) {
      selectOne("#pay-msg").textContent = "";
    }
  });

  saveCartAndUpdateBadge();   // show the saved cart count right away
}


/* =====================================================================
   5. SEARCH
   Opens the popup with a search box that filters models while typing.
   ===================================================================== */

function showSearch() {
  openModal(`
    <h2>Search models</h2>
    <input id="q" type="search" placeholder="Try &quot;sniper&quot; or &quot;scooter&quot;" autofocus>
    <div id="q-out" class="grid grid--2"></div>`);

  selectOne("#q").oninput = function (event) {
    const searchText = event.target.value.trim().toLowerCase();

    // Nothing typed yet -> show nothing
    // Otherwise keep models whose name, type or category contains the text
    const matches = searchText === "" ? [] : MODELS.filter(function (model) {
      const searchableText = (model.name + model.type + model.cats.join()).toLowerCase();
      return searchableText.includes(searchText);
    });

    let resultsHtml = matches.map(getModelCardHtml).join("");
    if (resultsHtml === "" && searchText !== "") {
      resultsHtml = "<p>No models found.</p>";
    }
    selectOne("#q-out").innerHTML = resultsHtml;
  };
}


/* =====================================================================
   6. MODELS
   (a) Home page "Our Lineup"   (b) Models page with category filter
   ===================================================================== */

function setupModels() {
  // (a) Home page: fill the lineup row (only runs if #lineup exists)
  const lineup = selectOne("#lineup");
  if (lineup) {
    lineup.innerHTML = LINEUP_IDS
      .map(function (modelId) { return getModelCardHtml(getModelById(modelId)); })
      .join("");
  }

  // (b) Models page: only runs if #model-grid exists
  const grid = selectOne("#model-grid");
  if (!grid) return;

  const filterBar = selectOne("#model-filters");
  const categories = ["All Models", "Sport", "Scooter", "Underbone", "Premium"];

  // Draw the filter buttons (first one starts as "active")
  filterBar.innerHTML = categories.map(function (category, index) {
    const activeClass = index === 0 ? "active" : "";
    return `<button class="${activeClass}" data-cat="${category}">${category} <span>&rarr;</span></button>`;
  }).join("");

  // Draw the model cards for the chosen category
  function showCategory(category) {
    const models = category === "All Models"
      ? MODELS
      : MODELS.filter(function (model) { return model.cats.includes(category); });

    grid.innerHTML = models.length
      ? models.map(getModelCardHtml).join("")
      : "<p>No models in this category yet.</p>";
  }

  // When a filter button is clicked: highlight it and update the cards
  filterBar.onclick = function (event) {
    const clickedButton = event.target.closest("button");
    if (!clickedButton) return;

    selectAll("button", filterBar).forEach(function (button) {
      button.classList.toggle("active", button === clickedButton);
    });
    showCategory(clickedButton.dataset.cat);
  };

  showCategory("All Models");   // first load: show everything
}


/* =====================================================================
   7. HOME PAGE HERO SLIDER
   One slide per model. Changes every 5 seconds; dots jump to a slide.
   ===================================================================== */

function setupHeroSlider() {
  const slider = selectOne("#hero-slider");
  if (!slider) return;                       // not the Home page

  let currentSlide = 0;
  let autoPlayTimer;

  // Build all slides + the dots
  const slidesHtml = MODELS.map(function (model) {
    return `
      <div class="slide">
        <div class="slide__text">
          <h1>${model.name}</h1>
          <h2>${model.tagline.toUpperCase()}</h2>
          <p>${model.desc || model.type + " | " + model.cc + "cc"}</p>
          <button class="btn" data-details="${model.id}">View Details &rarr;</button>
          <!-- The price is inside the text block so it is always visible next to the button -->
          <div class="slide__srp">SRP<strong>${formatPeso(model.price)}</strong></div>
        </div>
        <div class="slide__art">${getBikePictureHtml(model)}</div>
      </div>`;
  }).join("");

  const dotsHtml = MODELS.map(function (model, number) {
    return `<button aria-label="Slide ${number + 1}" data-n="${number}"></button>`;
  }).join("");

  slider.innerHTML = slidesHtml + `<div class="dots">${dotsHtml}</div>`;

  const slides = selectAll(".slide", slider);
  const dots = selectAll(".dots button", slider);

  // Show slide number "n" (wraps around: after the last comes the first)
  function goToSlide(n) {
    currentSlide = (n + slides.length) % slides.length;
    slides.forEach(function (slide, index) {
      slide.classList.toggle("on", index === currentSlide);
    });
    dots.forEach(function (dot, index) {
      dot.classList.toggle("on", index === currentSlide);
    });
  }

  // (Re)start the automatic 5-second timer
  function startAutoPlay() {
    clearInterval(autoPlayTimer);
    autoPlayTimer = setInterval(function () {
      goToSlide(currentSlide + 1);
    }, 5000);
  }

  // Clicking a dot jumps to that slide
  selectOne(".dots", slider).onclick = function (event) {
    const dot = event.target.closest("button");
    if (dot) {
      goToSlide(Number(dot.dataset.n));
      startAutoPlay();
    }
  };

  goToSlide(0);
  startAutoPlay();
}


/* =====================================================================
   8. SERVICE PACKAGES  (Service page)
   ===================================================================== */

function setupServicePackages() {
  const container = selectOne("#packages");
  if (!container) return;

  container.innerHTML = SERVICES.map(function (service, index) {
    const itemsHtml = service.items.map(function (item) {
      return `<li>${item}</li>`;
    }).join("");

    return `
      <article class="package">
        <h3>${service.name}</h3>
        <p class="price">${formatPeso(service.price)}</p>
        <ul>${itemsHtml}</ul>
        <!-- data-book = position of this package in SERVICES (data.js); opens the booking popup -->
        <button class="btn-sm" data-book="${index}">Book now &rarr;</button>
      </article>`;
  }).join("");
}


/* =====================================================================
   9. NEWS LIST  (News page)
   ===================================================================== */

function setupNewsList() {
  const container = selectOne("#news-list");
  if (!container) return;

  container.innerHTML = NEWS.map(function (post) {
    const prettyDate = new Date(post.date).toLocaleDateString("en-PH", {
      year: "numeric", month: "long", day: "numeric"
    });

    return `
      <article class="card news">
        <time>${prettyDate}</time>
        <h3>${post.title}</h3>
        <p>${post.text}</p>
      </article>`;
  }).join("");
}


/* =====================================================================
   10. CONTACT FORM  (Contact page)
   Checks required fields. It does NOT send email (there is no server).
   ===================================================================== */

function setupContactForm() {
  const form = selectOne("#contact-form");
  if (!form) return;

  form.addEventListener("submit", function (event) {
    event.preventDefault();                  // stop the page from reloading
    let formIsValid = true;

    // Check every field marked with data-req in index.html (Contact page)
    selectAll("[data-req]", form).forEach(function (field) {
      const isEmpty = field.value.trim() === "";
      const isBadEmail = field.type === "email" && !/^\S+@\S+\.\S+$/.test(field.value);
      const hasError = isEmpty || isBadEmail;

      field.classList.toggle("invalid", hasError);   // red border when wrong
      if (hasError) formIsValid = false;
    });

    // Show a success or error message under the button
    const message = selectOne("#form-msg");
    if (formIsValid) {
      message.textContent = "Thank you! Your message has been sent. We'll get back to you soon.";
      message.className = "ok";
      form.reset();   // demo only: connect a backend/form service to really send
    } else {
      message.textContent = "Please fill in all required fields correctly.";
      message.className = "err";
    }
  });
}


/* =====================================================================
   11. START-UP
   When the page has finished loading, run every setup function.
   Each one checks if its part exists on the current page and skips if not.
   ===================================================================== */

document.addEventListener("DOMContentLoaded", function () {
  renderHeaderAndFooter();
  setupPopupAndGlobalButtons();
  setupPageSwitching();          // must come after the header and popup exist
  setupModels();
  setupHeroSlider();
  setupServicePackages();
  setupNewsList();
  setupContactForm();
});