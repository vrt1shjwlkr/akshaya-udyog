// ===== Config — update with the real WhatsApp number (country code, no +) =====
const WHATSAPP_NUMBER = "919876543210"; // PLACEHOLDER

// ===== Header: solid background after scroll =====
const header = document.querySelector(".site-header");
const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 40);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// ===== Mobile menu =====
const toggle = document.getElementById("menu-toggle");
const nav = document.getElementById("main-nav");
const setMenu = (open) => {
  nav.classList.toggle("open", open);
  header.classList.toggle("menu-open", open);
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
};
toggle.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));

// ===== Reveal on scroll + stat counters =====
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const animateCount = (el) => {
  const target = Number(el.dataset.count);
  const suffix = el.dataset.suffix || "";
  const decimals = Number(el.dataset.decimals || 0);
  const fmt = (val) =>
    val.toLocaleString("en-IN", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }) + suffix;

  if (prefersReducedMotion) {
    el.textContent = fmt(target);
    return;
  }

  const duration = 1400;
  const start = performance.now();
  const step = (now) => {
    const p = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = fmt(decimals ? target * eased : Math.round(target * eased));
    if (p < 1) requestAnimationFrame(step);
    else el.textContent = fmt(target);
  };
  requestAnimationFrame(step);
};

const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("in");
      entry.target.querySelectorAll("[data-count]").forEach(animateCount);
      io.unobserve(entry.target);
    });
  },
  { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
);
document.querySelectorAll(".reveal").forEach((el, i) => {
  el.style.transitionDelay = `${(i % 3) * 70}ms`;
  io.observe(el);
});

// ===== Solar estimate (rough assumptions for Maharashtra) =====
// ~₹9/unit avg tariff, ~120 units/kW/month generation, ~100 sq ft per kW
const TARIFF = 9;
const UNITS_PER_KW_MONTH = 120;
const SQFT_PER_KW = 100;
const bill = document.getElementById("bill-input");
const inr = (n) => "₹" + Math.round(n).toLocaleString("en-IN");

const updateCalc = () => {
  const monthly = Number(bill.value);
  const kw = Math.max(1, Math.round(monthly / TARIFF / UNITS_PER_KW_MONTH));
  const yearlySavings = kw * UNITS_PER_KW_MONTH * 12 * TARIFF;
  document.getElementById("bill-output").textContent = inr(monthly);
  document.getElementById("calc-kw").textContent = `${kw} kW`;
  document.getElementById("calc-area").textContent = `${(kw * SQFT_PER_KW).toLocaleString("en-IN")} sq ft`;
  document.getElementById("calc-savings").textContent = inr(Math.min(yearlySavings, monthly * 12));
};
bill.addEventListener("input", updateCalc);
updateCalc();

// ===== Enquiry form → WhatsApp =====
const form = document.getElementById("enquiry-form");
const note = document.getElementById("form-note");

form.addEventListener("submit", (e) => {
  e.preventDefault();
  let valid = true;
  ["f-name", "f-phone"].forEach((id) => {
    const input = document.getElementById(id);
    const ok = input.value.trim().length > 1;
    input.closest(".field").classList.toggle("invalid", !ok);
    if (!ok) valid = false;
  });
  if (!valid) {
    note.textContent = "Please add your name and phone number.";
    return;
  }

  const d = Object.fromEntries(new FormData(form));
  const msg =
    `Hello Akshaya Udyog,\n\n` +
    `Name: ${d.name}\nPhone: ${d.phone}\n` +
    (d.city ? `City: ${d.city}\n` : "") +
    `Interested in: ${d.service}\n` +
    (d.message ? `Requirement: ${d.message}\n` : "");

  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  note.textContent = "Thanks! WhatsApp should open with your message ready to send.";
});

document.getElementById("year").textContent = new Date().getFullYear();
