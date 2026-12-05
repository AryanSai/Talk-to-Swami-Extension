(function (global) {
  "use strict";

  const HOST_ID = "talk-to-swami-3d-host";
  const DEFAULT_QUOTES = [
    "Love all, Serve all.",
    "Help ever, hurt never.",
    "Why fear when I am here.",
    "Do your best, I will do the rest."
  ];

  function getQuotes() {
    if (Array.isArray(global.TALK_TO_SWAMI_QUOTES) && global.TALK_TO_SWAMI_QUOTES.length > 0) {
      return global.TALK_TO_SWAMI_QUOTES;
    }
    return DEFAULT_QUOTES;
  }

  function getLogoUrl() {
    if (typeof chrome !== "undefined" && chrome.runtime && typeof chrome.runtime.getURL === "function") {
      return chrome.runtime.getURL("logo.png");
    }
    return "logo.png";
  }

  const STYLES = `
    :host {
      all: initial;
      position: fixed;
      inset: 0;
      z-index: 2147483647;
      pointer-events: none;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Georgia, serif;
    }

    *, *::before, *::after {
      box-sizing: border-box;
    }

    .tts-overlay {
      position: fixed;
      inset: 0;
      pointer-events: auto;
      perspective: 1400px;
      overflow: hidden;
    }

    .tts-backdrop {
      position: absolute;
      inset: 0;
      z-index: 1;
      background: radial-gradient(circle at 82% 82%, rgba(28, 14, 6, 0.35), rgba(10, 6, 4, 0.58));
      backdrop-filter: blur(3px);
      -webkit-backdrop-filter: blur(3px);
      opacity: 0;
      transition: opacity 420ms ease;
    }

    .tts-overlay.is-visible .tts-backdrop {
      opacity: 1;
    }

    .tts-overlay.is-closing .tts-backdrop {
      opacity: 0;
      transition: opacity 380ms ease;
    }

    /* Box dimensions: W=168, H=96, D=124 (half-depth = 62) */
    .tts-box-anchor {
      position: fixed;
      right: 42px;
      bottom: 38px;
      width: 168px;
      height: 120px;
      z-index: 20;
      perspective: 950px;
      pointer-events: auto;
      cursor: pointer;
      transform: translate3d(0, 170px, 0) scale(0.72);
      opacity: 0;
      transition:
        transform 620ms cubic-bezier(0.2, 1.18, 0.32, 1),
        opacity 360ms ease;
    }

    .tts-overlay.is-visible .tts-box-anchor {
      transform: translate3d(0, 0, 0) scale(1);
      opacity: 1;
    }

    .tts-overlay.is-closing .tts-box-anchor {
      transform: translate3d(0, 170px, 0) scale(0.72);
      opacity: 0;
      transition:
        transform 420ms cubic-bezier(0.55, 0, 0.85, 0.5),
        opacity 300ms ease;
    }

    .tts-box-anchor:hover .tts-box-3d {
      transform: rotateX(-21deg) rotateY(-32deg) translateY(-4px);
    }

    .tts-box-shadow {
      position: absolute;
      left: 12px;
      right: 12px;
      bottom: -14px;
      height: 28px;
      background: radial-gradient(ellipse at center, rgba(0, 0, 0, 0.55) 0%, rgba(0, 0, 0, 0) 72%);
      transform: rotateX(75deg);
      filter: blur(6px);
      transition: transform 350ms ease, opacity 350ms ease;
    }

    .tts-box-3d {
      position: relative;
      width: 168px;
      height: 96px;
      margin-top: 24px;
      transform-style: preserve-3d;
      transform: rotateX(-22deg) rotateY(-34deg);
      transition: transform 420ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    /* Box dimensions: W=168, H=96, D=124 (half-depth = 62) */
    .tts-face {
      position: absolute;
      backface-visibility: visible;
      border: 1.5px solid rgba(212, 175, 55, 0.58);
      box-shadow: inset 0 0 18px rgba(0, 0, 0, 0.45);
    }

    .tts-face-front {
      width: 168px;
      height: 96px;
      transform: translateZ(62px);
      background:
        repeating-linear-gradient(
          90deg,
          rgba(255, 255, 255, 0.02) 0px,
          rgba(255, 255, 255, 0.02) 2px,
          transparent 2px,
          transparent 8px
        ),
        linear-gradient(155deg, #5c2d16 0%, #3d1c0c 58%, #281106 100%);
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .tts-plaque {
      padding: 7px 14px;
      border-radius: 5px;
      background: linear-gradient(135deg, #f2d57e 0%, #c99a2e 50%, #e7c565 100%);
      box-shadow:
        0 2px 6px rgba(0, 0, 0, 0.45),
        inset 0 1px 1px rgba(255, 255, 255, 0.65);
      border: 1px solid #8c6514;
      text-align: center;
      color: #2b1407;
    }

    .tts-plaque-title {
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 1.4px;
      text-transform: uppercase;
      line-height: 1.2;
    }

    .tts-plaque-sub {
      font-size: 7.5px;
      font-weight: 700;
      letter-spacing: 0.7px;
      opacity: 0.85;
      margin-top: 2px;
    }

    .tts-face-back {
      width: 168px;
      height: 96px;
      transform: rotateY(180deg) translateZ(62px);
      background: linear-gradient(160deg, #3a1a0a, #220e05);
    }

    .tts-face-right {
      width: 124px;
      height: 96px;
      left: 22px;
      transform: rotateY(90deg) translateZ(84px);
      background: linear-gradient(160deg, #4b2310 0%, #2c1308 100%);
    }

    .tts-face-left {
      width: 124px;
      height: 96px;
      left: 22px;
      transform: rotateY(-90deg) translateZ(84px);
      background: linear-gradient(160deg, #542812 0%, #341709 100%);
    }

    .tts-face-bottom {
      width: 168px;
      height: 124px;
      top: -14px;
      transform: rotateX(-90deg) translateZ(48px);
      background: #1d0b04;
    }

    /* Inner velvet well & upright stacked landscape chits */
    .tts-box-interior {
      position: absolute;
      width: 158px;
      height: 114px;
      left: 5px;
      top: -9px;
      transform: rotateX(90deg) translateZ(-6px);
      background: radial-gradient(circle at center, #381808 0%, #140702 100%);
      border: 2px solid #8a6420;
      transform-style: preserve-3d;
      overflow: visible;
    }

    .tts-inner-glow {
      position: absolute;
      inset: 6px;
      border-radius: 6px;
      background: radial-gradient(circle, rgba(255, 184, 77, 0.95) 0%, rgba(255, 136, 0, 0.45) 55%, rgba(255, 136, 0, 0) 80%);
      opacity: 0;
      filter: blur(4px);
      transition: opacity 420ms ease;
    }

    .tts-box-3d.is-open .tts-inner-glow {
      opacity: 1;
    }

    /* Upright landscape chits stacked one behind the other filling the open box */
    .tts-mini-chit {
      position: absolute;
      left: 6px;
      top: 50%;
      width: 146px;
      height: 60px;
      background: linear-gradient(165deg, #fffef8 0%, #f5e9cf 100%);
      border: 1.5px solid rgba(201, 154, 46, 0.88);
      border-radius: 5px;
      box-shadow: 0 -2px 6px rgba(0, 0, 0, 0.35), inset 0 0 8px rgba(186, 141, 44, 0.14);
      transform-origin: bottom center;
      backface-visibility: visible;
      transition: transform 420ms cubic-bezier(0.22, 1.12, 0.36, 1);
    }

    .tts-mini-chit::after {
      content: "";
      position: absolute;
      inset: 5px;
      border: 1px solid rgba(186, 141, 44, 0.34);
      border-radius: 3px;
    }

    .tts-mini-chit:nth-child(2) { transform: translate3d(0, -8px, 2px) rotateX(-78deg); }
    .tts-mini-chit:nth-child(3) { transform: translate3d(0, -20px, 2px) rotateX(-80deg); }
    .tts-mini-chit:nth-child(4) { transform: translate3d(0, -32px, 2px) rotateX(-82deg); }
    .tts-mini-chit:nth-child(5) { transform: translate3d(0, -44px, 2px) rotateX(-84deg); }
    .tts-mini-chit:nth-child(6) { transform: translate3d(0, -56px, 2px) rotateX(-86deg); }
    .tts-mini-chit:nth-child(7) { transform: translate3d(0, -68px, 2px) rotateX(-88deg); }

    /* Gently rise slightly when drawing a chit */
    .tts-box-3d.is-open .tts-mini-chit:nth-child(2) { transform: translate3d(0, -8px, 12px) rotateX(-78deg); }
    .tts-box-3d.is-open .tts-mini-chit:nth-child(3) { transform: translate3d(0, -20px, 12px) rotateX(-80deg); }
    .tts-box-3d.is-open .tts-mini-chit:nth-child(4) { transform: translate3d(0, -32px, 12px) rotateX(-82deg); }
    .tts-box-3d.is-open .tts-mini-chit:nth-child(5) { transform: translate3d(0, -44px, 12px) rotateX(-84deg); }
    .tts-box-3d.is-open .tts-mini-chit:nth-child(6) { transform: translate3d(0, -56px, 12px) rotateX(-86deg); }
    .tts-box-3d.is-open .tts-mini-chit:nth-child(7) { transform: translate3d(0, -68px, 12px) rotateX(-88deg); }



    /* Golden glow beam rising from open box */
    .tts-light-beam {
      position: absolute;
      left: 16px;
      right: 16px;
      bottom: 72px;
      height: 110px;
      background: linear-gradient(to top, rgba(255, 196, 86, 0.48), rgba(255, 180, 60, 0));
      clip-path: polygon(18% 100%, 82% 100%, 100% 0%, 0% 0%);
      filter: blur(8px);
      opacity: 0;
      pointer-events: none;
      transform: scaleY(0.4);
      transform-origin: bottom center;
      transition: opacity 420ms ease, transform 500ms ease;
    }

    .tts-box-anchor.is-glowing .tts-light-beam {
      opacity: 1;
      transform: scaleY(1);
    }

    /* ==================== 3D CHIT CARD STAGE ==================== */
    .tts-stage {
      position: fixed;
      inset: 0;
      z-index: 10;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      pointer-events: none;
      perspective: 1400px;
      padding: 20px;
    }

    /* Card wrapper handles emergence from bottom-right box -> center (Landscape) */
    .tts-card-flight {
      position: relative;
      width: min(460px, 90vw);
      height: min(295px, 60vh);
      transform-style: preserve-3d;
      pointer-events: auto;
      opacity: 0;
      will-change: transform, opacity;
      transition:
        transform 780ms cubic-bezier(0.18, 1.06, 0.3, 1),
        opacity 280ms ease;
    }

    /* Starting position: tucked inside the bottom-right box */
    .tts-card-flight.state-in-box {
      opacity: 0;
      pointer-events: none;
      transform: translate3d(calc(50vw - 118px), calc(50vh - 90px), -140px) scale(0.24) rotateX(22deg) rotateZ(-10deg);
    }

    /* Emerging upward out of the box */
    .tts-card-flight.state-center {
      opacity: 1;
      pointer-events: auto;
      transform: translate3d(0, -10px, 0) scale(1) rotateX(0deg) rotateZ(0deg);
    }

    /* Returning / dismissing: gentle downward glide + smooth fade without shrinking into a tiny box */
    .tts-card-flight.state-exit {
      opacity: 0;
      pointer-events: none;
      transform: translate3d(0, 72px, -40px) scale(0.88) rotateX(10deg);
      transition:
        transform 380ms cubic-bezier(0.4, 0, 0.2, 1),
        opacity 280ms ease;
    }

    /* Interactive 3D tilt & smooth float container (driven by rAF) */
    .tts-card-tilt {
      width: 100%;
      height: 100%;
      transform-style: preserve-3d;
      will-change: transform;
      cursor: pointer;
    }

    .tts-card-float {
      width: 100%;
      height: 100%;
      transform-style: preserve-3d;
      will-change: transform;
    }

    /* Flip container: 0deg = BACKSIDE (Baba's image), 180deg = FRONTSIDE (Quote) */
    .tts-card-flipper {
      position: relative;
      width: 100%;
      height: 100%;
      transform-style: preserve-3d;
      transform: rotateY(0deg);
      transition: transform 860ms cubic-bezier(0.22, 1.14, 0.36, 1);
      will-change: transform;
    }

    .tts-card-flipper.is-flipped {
      transform: rotateY(180deg);
    }

    .tts-card-face {
      position: absolute;
      inset: 0;
      border-radius: 20px;
      backface-visibility: hidden;
      -webkit-backface-visibility: hidden;
      overflow: hidden;
      box-shadow:
        0 26px 60px rgba(0, 0, 0, 0.52),
        0 6px 18px rgba(0, 0, 0, 0.35),
        0 0 0 1px rgba(212, 175, 55, 0.45);
    }

    /* Dynamic specular sheen overlay */
    .tts-sheen {
      position: absolute;
      inset: 0;
      pointer-events: none;
      background: radial-gradient(
        circle at var(--sheen-x, 50%) var(--sheen-y, 30%),
        rgba(255, 255, 255, 0.24) 0%,
        rgba(255, 255, 255, 0.05) 35%,
        rgba(255, 255, 255, 0) 65%
      );
      mix-blend-mode: screen;
      transition: opacity 250ms ease;
    }

    .tts-card-front .tts-sheen {
      background: radial-gradient(
        circle at calc(100% - var(--sheen-x, 50%)) var(--sheen-y, 30%),
        rgba(255, 255, 255, 0.28) 0%,
        rgba(255, 255, 255, 0.06) 35%,
        rgba(255, 255, 255, 0) 65%
      );
    }

    /* ---- CARD BACK (BABA'S IMAGE) ---- */
    .tts-card-back {
      transform: rotateY(0deg);
      background:
        radial-gradient(circle at 50% 44%, #2d180a 0%, #140c06 62%, #090604 100%);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 24px;
    }

    .tts-card-back::before {
      content: "";
      position: absolute;
      inset: 12px;
      border-radius: 13px;
      border: 1.5px solid rgba(226, 189, 76, 0.48);
      pointer-events: none;
    }

    .tts-card-back::after {
      content: "";
      position: absolute;
      inset: 17px;
      border-radius: 10px;
      border: 1px dashed rgba(226, 189, 76, 0.25);
      pointer-events: none;
    }

    .tts-baba-aura {
      position: relative;
      width: min(186px, 42vh);
      height: min(186px, 42vh);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow:
        0 0 42px rgba(255, 168, 52, 0.28),
        0 0 16px rgba(226, 189, 76, 0.32);
    }

    .tts-baba-img {
      width: 100%;
      height: 100%;
      object-fit: contain;
      border-radius: 50%;
      display: block;
      filter: drop-shadow(0 6px 14px rgba(0, 0, 0, 0.6));
    }

    /* ---- CARD FRONT (QUOTE MESSAGE) ---- */
    .tts-card-front {
      transform: rotateY(180deg);
      background:
        radial-gradient(ellipse at 50% 0%, rgba(255, 255, 255, 0.92) 0%, transparent 55%),
        radial-gradient(circle at 50% 45%, #fffdf7 0%, #faf0dc 68%, #f0dfc0 100%);
      color: #2a1508;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-between;
      padding: 22px 38px 22px;
      box-shadow:
        0 26px 60px rgba(0, 0, 0, 0.52),
        0 6px 18px rgba(0, 0, 0, 0.35),
        inset 0 0 28px rgba(186, 141, 44, 0.14),
        0 0 0 1px rgba(212, 175, 55, 0.55);
    }

    .tts-card-front::before {
      content: "";
      position: absolute;
      inset: 11px;
      border-radius: 13px;
      border: 1.5px solid rgba(186, 141, 44, 0.42);
      pointer-events: none;
    }

    .tts-card-front::after {
      content: "";
      position: absolute;
      inset: 16px;
      border-radius: 10px;
      border: 1px solid rgba(186, 141, 44, 0.18);
      pointer-events: none;
    }

    .tts-front-header {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 7px;
      width: 100%;
      z-index: 1;
    }

    .tts-front-badge {
      width: 38px;
      height: 38px;
      border-radius: 50%;
      overflow: hidden;
      border: 1.5px solid #c99a2e;
      box-shadow:
        0 3px 10px rgba(92, 45, 22, 0.22),
        0 0 0 3px rgba(212, 175, 55, 0.16);
      background: #0d0805;
    }

    .tts-front-badge img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }

    .tts-front-kicker-row {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      width: 72%;
    }

    .tts-front-rule {
      flex: 1;
      height: 1px;
      background: linear-gradient(90deg, transparent, rgba(168, 118, 28, 0.45), transparent);
    }

    .tts-front-kicker {
      font-size: 9.5px;
      font-weight: 700;
      letter-spacing: 2.4px;
      text-transform: uppercase;
      color: #8f5e14;
      white-space: nowrap;
    }

    .tts-quote-body {
      position: relative;
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: 10px 12px;
      z-index: 1;
    }

    .tts-quote-text {
      position: relative;
      margin: 0;
      font-family: Georgia, "Palatino Linotype", "Book Antiqua", serif;
      font-size: clamp(18.5px, 2.2vw, 23px);
      line-height: 1.48;
      font-weight: 400;
      color: #2b1507;
      letter-spacing: 0.15px;
      text-wrap: balance;
    }

    .tts-quote-text.is-long {
      font-size: clamp(16px, 1.9vw, 20px);
      line-height: 1.42;
    }

    .tts-quote-text.is-very-long {
      font-size: clamp(14.5px, 1.6vw, 17.5px);
      line-height: 1.38;
    }

    .tts-front-footer {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      width: 46%;
      z-index: 1;
      opacity: 0.72;
    }

    .tts-front-diamond {
      width: 5px;
      height: 5px;
      background: #b58222;
      transform: rotate(45deg);
      flex-shrink: 0;
    }

    .tts-close-btn {
      position: fixed;
      top: 20px;
      right: 22px;
      z-index: 30;
      width: 36px;
      height: 36px;
      border-radius: 50%;
      border: 1px solid rgba(226, 189, 76, 0.42);
      background: rgba(24, 12, 6, 0.65);
      color: rgba(255, 240, 206, 0.9);
      font-size: 20px;
      line-height: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      pointer-events: auto;
      opacity: 0;
      transform: scale(0.88);
      transition:
        opacity 320ms ease,
        transform 220ms ease,
        background-color 200ms ease,
        border-color 200ms ease;
      backdrop-filter: blur(6px);
      -webkit-backdrop-filter: blur(6px);
    }

    .tts-overlay.is-visible .tts-close-btn {
      opacity: 1;
      transform: scale(1);
    }

    .tts-overlay.is-closing .tts-close-btn {
      opacity: 0;
      transform: scale(0.88);
    }

    .tts-close-btn:hover,
    .tts-close-btn:focus-visible {
      background: rgba(58, 28, 12, 0.88);
      border-color: rgba(226, 189, 76, 0.85);
      outline: none;
    }

    @media (max-width: 560px) {
      .tts-box-anchor {
        right: 20px;
        bottom: 18px;
        transform-origin: bottom right;
      }
      .tts-overlay.is-visible .tts-box-anchor {
        transform: translate3d(0, 0, 0) scale(0.82);
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .tts-backdrop,
      .tts-box-anchor,
      .tts-box-3d,
      .tts-mini-chit,
      .tts-light-beam,
      .tts-card-flight,
      .tts-card-flipper,
      .tts-close-btn {
        transition-duration: 120ms !important;
        transition-delay: 0ms !important;
      }
    }
  `;

  let activeInstance = null;

  function createChitboxSession(options = {}) {
    const quotes = getQuotes();
    const logoUrl = getLogoUrl();
    const persistent = Boolean(options.persistent);

    let lastQuote = null;
    let isClosing = false;
    let isBusy = false;
    let sequenceId = 0;
    let timers = [];

    // Pointer tilt & smooth float state (lerped via on-demand rAF)
    let targetRx = 0;
    let targetRy = 0;
    let currentRx = 0;
    let currentRy = 0;
    let sheenX = 50;
    let sheenY = 30;
    let targetSheenX = 50;
    let targetSheenY = 30;
    let floatAmplitude = 0;
    let floatPhase = 0;
    let lastFrameTime = 0;
    let rafId = null;

    const prefersReducedMotion =
      typeof global.matchMedia === "function" &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function pickQuote() {
      if (quotes.length === 1) return quotes[0];
      let next = quotes[Math.floor(Math.random() * quotes.length)];
      if (next === lastQuote) {
        next = quotes[(quotes.indexOf(next) + 1) % quotes.length];
      }
      lastQuote = next;
      return next;
    }

    function schedule(fn, delay) {
      const id = setTimeout(fn, delay);
      timers.push(id);
      return id;
    }

    function clearTimers() {
      timers.forEach((id) => clearTimeout(id));
      timers = [];
    }

    // Create isolated Shadow DOM host
    const host = document.createElement("div");
    host.id = HOST_ID;
    const shadow = host.attachShadow({ mode: "open" });

    const styleEl = document.createElement("style");
    styleEl.textContent = STYLES;
    shadow.appendChild(styleEl);

    const overlay = document.createElement("div");
    overlay.className = "tts-overlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "Talk to Swami Chit Box");
    overlay.innerHTML = `
      <div class="tts-backdrop"></div>
      ${persistent ? "" : '<button type="button" class="tts-close-btn" aria-label="Close Talk to Swami" title="Close (Esc)">&times;</button>'}

      <div class="tts-stage">
        <div class="tts-card-flight state-in-box">
          <div class="tts-card-float">
            <div class="tts-card-tilt" role="button" tabindex="0" aria-label="Chit card">
              <div class="tts-card-flipper">
                <div class="tts-card-face tts-card-back">
                  <div class="tts-baba-aura">
                    <img class="tts-baba-img" alt="Bhagwan Sri Sathya Sai Baba" />
                  </div>
                  <div class="tts-sheen"></div>
                </div>
                <div class="tts-card-face tts-card-front">
                  <div class="tts-front-header">
                    <div class="tts-front-badge">
                      <img alt="Talk to Swami" />
                    </div>
                    <div class="tts-front-kicker-row">
                      <span class="tts-front-rule"></span>
                      <div class="tts-front-kicker">Talk to Swami</div>
                      <span class="tts-front-rule"></span>
                    </div>
                  </div>
                  <div class="tts-quote-body">
                    <p class="tts-quote-text"></p>
                  </div>
                  <div class="tts-front-footer" aria-hidden="true">
                    <span class="tts-front-rule"></span>
                    <span class="tts-front-diamond"></span>
                    <span class="tts-front-rule"></span>
                  </div>
                  <div class="tts-sheen"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="tts-box-anchor" role="button" tabindex="0" aria-label="Pick a new chit" title="Click box to pick a chit">
        <div class="tts-light-beam"></div>
        <div class="tts-box-shadow"></div>
        <div class="tts-box-3d">
          <div class="tts-face tts-face-back"></div>
          <div class="tts-face tts-face-left"></div>
          <div class="tts-face tts-face-right"></div>
          <div class="tts-face tts-face-bottom"></div>
          <div class="tts-box-interior">
            <div class="tts-inner-glow"></div>
            <div class="tts-mini-chit"></div>
            <div class="tts-mini-chit"></div>
            <div class="tts-mini-chit"></div>
            <div class="tts-mini-chit"></div>
            <div class="tts-mini-chit"></div>
            <div class="tts-mini-chit"></div>
          </div>
          <div class="tts-face tts-face-front">
            <div class="tts-plaque">
              <div class="tts-plaque-title">Talk to Swami</div>
              <div class="tts-plaque-sub">Your Digital Chitbox</div>
            </div>
          </div>
        </div>
      </div>
    `;

    shadow.appendChild(overlay);
    document.documentElement.appendChild(host);

    // Element references
    const backdrop = overlay.querySelector(".tts-backdrop");
    const closeBtn = overlay.querySelector(".tts-close-btn");
    const boxAnchor = overlay.querySelector(".tts-box-anchor");
    const box3d = overlay.querySelector(".tts-box-3d");
    const cardFlight = overlay.querySelector(".tts-card-flight");
    const cardFloat = overlay.querySelector(".tts-card-float");
    const cardTilt = overlay.querySelector(".tts-card-tilt");
    const cardFlipper = overlay.querySelector(".tts-card-flipper");
    const quoteTextEl = overlay.querySelector(".tts-quote-text");
    const sheenEls = overlay.querySelectorAll(".tts-sheen");
    let cardOut = false;
    let canEarlyFlip = false;
    let flipTimerId = null;

    overlay.querySelector(".tts-baba-img").src = logoUrl;
    overlay.querySelector(".tts-front-badge img").src = logoUrl;

    function applyQuoteText(quote) {
      quoteTextEl.classList.remove("is-long", "is-very-long");
      if (quote.length > 110) {
        quoteTextEl.classList.add("is-very-long");
      } else if (quote.length > 68) {
        quoteTextEl.classList.add("is-long");
      }
      quoteTextEl.textContent = quote;
    }

    // On-demand rAF loop for smooth 3D tilt, sheen, and gentle float
    function tickAnimation(now) {
      if (!lastFrameTime) lastFrameTime = now;
      const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
      lastFrameTime = now;

      const lerp = 1 - Math.pow(0.001, dt); // framerate-independent smoothing
      currentRx += (targetRx - currentRx) * lerp;
      currentRy += (targetRy - currentRy) * lerp;
      sheenX += (targetSheenX - sheenX) * lerp;
      sheenY += (targetSheenY - sheenY) * lerp;

      const targetAmp = cardOut && !isClosing && !prefersReducedMotion ? 1 : 0;
      floatAmplitude += (targetAmp - floatAmplitude) * (1 - Math.pow(0.02, dt));
      if (floatAmplitude > 0.005) {
        floatPhase += dt * ((Math.PI * 2) / 4.2);
      } else {
        floatPhase = 0;
      }

      const floatY = -Math.sin(floatPhase) * 3.5 * floatAmplitude - 3.5 * floatAmplitude;

      cardTilt.style.transform = `rotateX(${currentRx.toFixed(2)}deg) rotateY(${currentRy.toFixed(2)}deg)`;
      cardFloat.style.transform = `translate3d(0, ${floatY.toFixed(2)}px, 0)`;
      sheenEls.forEach((el) => {
        el.style.setProperty("--sheen-x", `${sheenX.toFixed(1)}%`);
        el.style.setProperty("--sheen-y", `${sheenY.toFixed(1)}%`);
      });

      const isSettled =
        targetAmp === 0 &&
        floatAmplitude < 0.005 &&
        Math.abs(targetRx - currentRx) < 0.01 &&
        Math.abs(targetRy - currentRy) < 0.01 &&
        Math.abs(targetSheenX - sheenX) < 0.05 &&
        Math.abs(targetSheenY - sheenY) < 0.05;

      if (isSettled) {
        rafId = null;
        lastFrameTime = 0;
        cardTilt.style.transform = "rotateX(0deg) rotateY(0deg)";
        cardFloat.style.transform = "translate3d(0, 0, 0)";
        return;
      }

      rafId = requestAnimationFrame(tickAnimation);
    }

    function ensureAnimationLoop() {
      if (rafId === null && !isClosing) {
        lastFrameTime = 0;
        rafId = requestAnimationFrame(tickAnimation);
      }
    }

    function handlePointerMove(e) {
      if (!cardOut || isClosing) return;
      const rect = cardFlight.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      targetRy = Math.max(-13, Math.min(13, nx * 24));
      targetRx = Math.max(-13, Math.min(13, -ny * 24));
      targetSheenX = (nx + 0.5) * 100;
      targetSheenY = (ny + 0.5) * 100;
      ensureAnimationLoop();
    }

    function handlePointerLeave() {
      targetRx = 0;
      targetRy = 0;
      targetSheenX = 50;
      targetSheenY = 30;
      ensureAnimationLoop();
    }

    cardTilt.addEventListener("pointermove", handlePointerMove);
    cardTilt.addEventListener("pointerleave", handlePointerLeave);

    function handleCardActivate(e) {
      if (e) e.stopPropagation();
      if (isClosing || !cardOut) return;

      if (canEarlyFlip) {
        if (flipTimerId !== null) {
          clearTimeout(flipTimerId);
          flipTimerId = null;
        }
        canEarlyFlip = false;
        cardFlipper.classList.add("is-flipped");
        isBusy = false;
        return;
      }

      if (isBusy) return;
      returnCardToBox();
    }

    cardTilt.addEventListener("click", handleCardActivate);
    cardTilt.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        handleCardActivate(e);
      }
    });

    // Core choreography: Open box -> Card rises (backside with Baba) -> Pause 1s -> Flip to message
    function runDrawSequence(isInitial) {
      if (isClosing) return;
      clearTimers();
      const seq = ++sequenceId;
      isBusy = true;
      cardOut = true;
      canEarlyFlip = false;
      flipTimerId = null;
      handlePointerLeave();
      ensureAnimationLoop();

      const quote = pickQuote();
      applyQuoteText(quote);

      // Ensure card starts unflipped (showing Baba on the back) and inside the box
      cardFlipper.classList.remove("is-flipped");
      cardFlight.classList.remove("state-center", "state-exit");
      cardFlight.classList.add("state-in-box");
      void cardFlight.offsetWidth;

      const lidOpenDelay = prefersReducedMotion ? 40 : isInitial ? 360 : 100;
      const cardEmergeDelay = lidOpenDelay + (prefersReducedMotion ? 60 : 320);
      const cardSettleDuration = prefersReducedMotion ? 120 : 760;
      const pauseDuration = prefersReducedMotion ? 350 : 1000;
      const flipDelay = cardEmergeDelay + cardSettleDuration + pauseDuration;

      schedule(() => {
        if (seq !== sequenceId || isClosing) return;
        box3d.classList.add("is-open");
        boxAnchor.classList.add("is-glowing");
      }, lidOpenDelay);

      schedule(() => {
        if (seq !== sequenceId || isClosing) return;
        cardFlight.classList.remove("state-in-box");
        cardFlight.classList.add("state-center");
        canEarlyFlip = true;
      }, cardEmergeDelay);

      flipTimerId = schedule(() => {
        if (seq !== sequenceId || isClosing) return;
        flipTimerId = null;
        canEarlyFlip = false;
        cardFlipper.classList.add("is-flipped");
        isBusy = false;
      }, flipDelay);
    }

    function returnCardToBox() {
      if (isBusy || isClosing || !cardOut) return;
      clearTimers();
      const seq = ++sequenceId;
      isBusy = true;
      cardOut = false;
      canEarlyFlip = false;
      handlePointerLeave();

      cardFlipper.classList.remove("is-flipped");
      cardFlight.classList.remove("state-center");
      cardFlight.classList.add("state-exit");

      schedule(() => {
        if (seq !== sequenceId || isClosing) return;
        box3d.classList.remove("is-open");
        boxAnchor.classList.remove("is-glowing");
      }, prefersReducedMotion ? 60 : 180);

      schedule(() => {
        if (seq !== sequenceId || isClosing) return;
        cardFlight.classList.remove("state-exit");
        cardFlight.classList.add("state-in-box");
        isBusy = false;
      }, prefersReducedMotion ? 140 : 400);
    }

    function drawAnother() {
      if (isClosing || isBusy) return;
      if (!cardOut) {
        runDrawSequence(false);
        return;
      }

      clearTimers();
      const seq = ++sequenceId;
      isBusy = true;
      cardOut = false;
      canEarlyFlip = false;
      handlePointerLeave();

      cardFlipper.classList.remove("is-flipped");
      cardFlight.classList.remove("state-center");
      cardFlight.classList.add("state-exit");

      schedule(() => {
        if (seq !== sequenceId || isClosing) return;
        box3d.classList.remove("is-open");
        boxAnchor.classList.remove("is-glowing");
      }, prefersReducedMotion ? 50 : 180);

      schedule(() => {
        if (seq !== sequenceId || isClosing) return;
        runDrawSequence(false);
      }, prefersReducedMotion ? 140 : 400);
    }

    function dismiss() {
      if (isClosing || persistent) return;
      isClosing = true;
      sequenceId++;
      clearTimers();

      if (cardOut) {
        cardOut = false;
        cardFlight.classList.remove("state-center");
        cardFlight.classList.add("state-exit");
      }
      box3d.classList.remove("is-open");
      boxAnchor.classList.remove("is-glowing");
      overlay.classList.add("is-closing");
      overlay.classList.remove("is-visible");

      document.removeEventListener("keydown", onKeyDown);

      setTimeout(() => {
        if (rafId !== null) cancelAnimationFrame(rafId);
        host.remove();
        if (activeInstance && activeInstance.host === host) {
          activeInstance = null;
        }
      }, 460);
    }

    function onKeyDown(e) {
      if (e.key === "Escape") {
        dismiss();
      }
    }

    boxAnchor.addEventListener("click", (e) => {
      e.stopPropagation();
      drawAnother();
    });

    boxAnchor.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        e.stopPropagation();
        drawAnother();
      }
    });

    if (!persistent) {
      backdrop.addEventListener("click", dismiss);
      if (closeBtn) {
        closeBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          dismiss();
        });
      }
      document.addEventListener("keydown", onKeyDown);
    }

    // Kick off entrance on next frame
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        overlay.classList.add("is-visible");
        runDrawSequence(true);
      });
    });

    return {
      host,
      dismiss,
      drawAnother,
    };
  }

  global.__talkToSwamiMount = function (options) {
    if (activeInstance) {
      activeInstance.dismiss();
      return;
    }
    activeInstance = createChitboxSession(options);
  };

  global.__talkToSwamiToggle = function () {
    global.__talkToSwamiMount({ persistent: false });
  };
})(globalThis);
