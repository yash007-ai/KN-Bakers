/* K.N. Bakers & Gifts - interactions (vanilla JS)
   Real integration: WhatsApp click-to-chat links (work once a number is set).
   Frontend only: filters, validation, lightbox. There is no backend. */

const CONFIG = {
  // Country code + number, digits only. Example: "919876543210". PLACEHOLDER until the owner shares the real number.
  whatsappNumber: "91XXXXXXXXXX",
  // Paste a Google Maps "Embed a map" URL (the src value) to show the shop map.
  mapEmbedUrl: "",
  // Optional social links. Leave empty to show a "coming soon" message.
  social: { instagram: "", facebook: "" }
};

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const hasNumber = () => /^\d{10,15}$/.test(CONFIG.whatsappNumber);

/* Toast feedback */
const toastEl = $("#toast");
let toastTimer;
function toast(msg, ms = 4500) {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), ms);
}

/* WhatsApp helper: opens chat if number is set, otherwise explains and copies the message */
function sendWhatsApp(message) {
  if (hasNumber()) {
    window.open(`https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`, "_blank", "noopener");
    return true;
  }
  if (navigator.clipboard) navigator.clipboard.writeText(message).catch(() => {});
  toast("Demo mode: the shop's WhatsApp number is not set yet. Your message was copied instead.", 6000);
  return false;
}

/* Mobile menu */
const menuBtn = $("#menuBtn");
const nav = $("#nav");
function setMenu(open) {
  nav.classList.toggle("open", open);
  menuBtn.setAttribute("aria-expanded", String(open));
  menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}
menuBtn.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
nav.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
document.addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });

/* Highlight current section in nav */
const links = $$('.nav a[href^="#"]:not(.btn)');
const targets = links.map(a => $(a.getAttribute("href"))).filter(Boolean);
const io = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (en.isIntersecting) {
      links.forEach(a => a.classList.toggle("is-current", a.getAttribute("href") === "#" + en.target.id));
    }
  });
}, { rootMargin: "-45% 0px -50% 0px" });
targets.forEach(t => io.observe(t));

/* Product filters */
const chips = $$(".chip");
const products = $$(".product");
const emptyMsg = $("#emptyMsg");
chips.forEach(chip => chip.addEventListener("click", () => {
  const f = chip.dataset.filter;
  chips.forEach(c => { const on = c === chip; c.classList.toggle("is-active", on); c.setAttribute("aria-pressed", String(on)); });
  let shown = 0;
  products.forEach(p => {
    const match = f === "all" || p.dataset.category.split(" ").includes(f);
    p.hidden = !match;
    if (match) shown++;
  });
  emptyMsg.hidden = shown > 0;
}));

/* Order buttons */
document.addEventListener("click", e => {
  const btn = e.target.closest("[data-order]");
  if (!btn) return;
  const item = btn.dataset.order;
  if (item === "general") {
    // The nav "Order Now" button scrolls to products; no message needed.
    return;
  }
  e.preventDefault();
  const msg = `Hello K.N. Bakers, I would like to order: ${item}. Please tell me the price and when I can collect it.`;
  btn.classList.add("is-loading");
  const original = btn.textContent;
  btn.textContent = "Opening...";
  setTimeout(() => { btn.classList.remove("is-loading"); btn.textContent = original; sendWhatsApp(msg); }, 350);
});

/* Gallery lightbox */
const lb = $("#lightbox");
const lbImg = $("#lbImg");
const lbCap = $("#lbCap");
const items = $$(".g-item");
let idx = 0;
function showPhoto(i) {
  idx = (i + items.length) % items.length;
  const img = $("img", items[idx]);
  lbImg.src = img.src;
  lbImg.alt = img.alt;
  lbCap.textContent = items[idx].dataset.caption || img.alt;
}
items.forEach((it, i) => it.addEventListener("click", () => { showPhoto(i); lb.showModal(); }));
$("#lbClose").addEventListener("click", () => lb.close());
$("#lbPrev").addEventListener("click", () => showPhoto(idx - 1));
$("#lbNext").addEventListener("click", () => showPhoto(idx + 1));
lb.addEventListener("click", e => { if (e.target === lb) lb.close(); });
lb.addEventListener("keydown", e => {
  if (e.key === "ArrowLeft") showPhoto(idx - 1);
  if (e.key === "ArrowRight") showPhoto(idx + 1);
});

/* Contact form validation */
const form = $("#contactForm");
const rules = {
  name: v => v.trim().length >= 2 || "Enter your name.",
  phone: v => /^[6-9]\d{9}$/.test(v.replace(/[\s-]/g, "")) || "Enter a 10-digit Indian mobile number.",
  topic: v => v !== "" || "Choose what you need.",
  message: v => v.trim().length >= 10 || "Add a few details (at least 10 characters)."
};
const errIds = { name: "nameErr", phone: "phoneErr", topic: "topicErr", message: "msgErr" };
function check(field) {
  const el = form.elements[field];
  const res = rules[field](el.value);
  const ok = res === true;
  el.closest(".field").classList.toggle("invalid", !ok);
  el.setAttribute("aria-invalid", String(!ok));
  $("#" + errIds[field]).textContent = ok ? "" : res;
  return ok;
}
Object.keys(rules).forEach(f => {
  form.elements[f].addEventListener("blur", () => check(f));
  form.elements[f].addEventListener("input", () => { if (form.elements[f].closest(".invalid")) check(f); });
});
form.addEventListener("submit", e => {
  e.preventDefault();
  const results = Object.keys(rules).map(check);
  if (results.includes(false)) {
    form.querySelector(".invalid input, .invalid select, .invalid textarea")?.focus();
    return;
  }
  const d = Object.fromEntries(new FormData(form));
  const msg = `Hello K.N. Bakers, I am ${d.name.trim()} (${d.phone.replace(/[\s-]/g, "")}). Enquiry: ${d.topic}. Details: ${d.message.trim()}`;
  const btn = $("#submitBtn");
  btn.classList.add("is-loading");
  btn.textContent = "Preparing message...";
  setTimeout(() => {
    btn.classList.remove("is-loading");
    btn.textContent = "Send on WhatsApp";
    if (sendWhatsApp(msg)) form.reset();
  }, 500);
});

/* Back to top */
const toTop = $("#toTop");
window.addEventListener("scroll", () => { toTop.hidden = window.scrollY < 700; }, { passive: true });
toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

/* Config-driven bits */
$("#year").textContent = new Date().getFullYear();
if (CONFIG.mapEmbedUrl) {
  $("#mapBox").innerHTML = `<iframe src="${CONFIG.mapEmbedUrl}" title="K.N. Bakers location on Google Maps" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>`;
}
$$("[data-social]").forEach(a => {
  const url = CONFIG.social[a.dataset.social];
  if (url) { a.href = url; a.target = "_blank"; a.rel = "noopener"; }
  else a.addEventListener("click", e => { e.preventDefault(); toast("This social link is not set up yet."); });
});
$("#phoneLink").addEventListener("click", e => { e.preventDefault(); toast("Phone number not added yet. Edit it in index.html."); });
