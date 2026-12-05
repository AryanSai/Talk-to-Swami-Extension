(function () {
  "use strict";

  const FALLBACK_QUOTES = [
    "Love all, Serve all.",
    "Help ever, hurt never.",
    "Why fear when I am here.",
    "Do your best, I will do the rest."
  ];

  const quotes =
    Array.isArray(globalThis.TALK_TO_SWAMI_QUOTES) && globalThis.TALK_TO_SWAMI_QUOTES.length > 0
      ? globalThis.TALK_TO_SWAMI_QUOTES
      : FALLBACK_QUOTES;

  let lastQuote = null;

  function pickQuote() {
    if (quotes.length === 1) return quotes[0];
    let next = quotes[Math.floor(Math.random() * quotes.length)];
    if (next === lastQuote) {
      next = quotes[(quotes.indexOf(next) + 1) % quotes.length];
    }
    lastQuote = next;
    return next;
  }

  function renderQuote() {
    const quoteEl = document.getElementById("quote");
    if (!quoteEl) return;
    const quote = pickQuote();
    quoteEl.classList.remove("is-long", "is-very-long");
    if (quote.length > 110) {
      quoteEl.classList.add("is-very-long");
    } else if (quote.length > 68) {
      quoteEl.classList.add("is-long");
    }
    quoteEl.textContent = quote;
  }

  const nextBtn = document.getElementById("nextBtn");
  if (nextBtn) {
    nextBtn.addEventListener("click", renderQuote);
  }

  renderQuote();
})();
