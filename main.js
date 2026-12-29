(function () {
  "use strict";

  const tg = window.Telegram && window.Telegram.WebApp
    ? window.Telegram.WebApp
    : null;
  const inTelegram = Boolean(tg && tg.platform && tg.platform !== "unknown");
  const emblemStage = document.getElementById("emblemStage");
  const particleCanvas = document.getElementById("particleCanvas");
  const backToBot = document.getElementById("backToBot");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let particleFrame = 0;
  let particles = [];
  let particleWidth = 0;
  let particleHeight = 0;
  let particleDpr = 1;

  function insetValue(source, side) {
    const value = source && Number(source[side]);
    return Number.isFinite(value) ? Math.max(0, value) : 0;
  }

  function syncTelegramInsets() {
    if (!inTelegram || !tg) return;
    const safe = tg.safeAreaInset || {};
    const content = tg.contentSafeAreaInset || {};
    const mobile = ["android", "ios", "ipados"].includes(String(tg.platform || ""));
    const fallbackTop = tg.isFullscreen && mobile ? 48 : 0;
    const values = {
      top: Math.max(
        insetValue(safe, "top"),
        insetValue(content, "top"),
        fallbackTop
      ),
      right: Math.max(
        insetValue(safe, "right"),
        insetValue(content, "right")
      ),
      bottom: Math.max(
        insetValue(safe, "bottom"),
        insetValue(content, "bottom")
      ),
      left: Math.max(
        insetValue(safe, "left"),
        insetValue(content, "left")
      ),
    };
    const root = document.documentElement.style;
    Object.entries(values).forEach(([side, value]) => {
      root.setProperty(`--app-safe-${side}`, `${value}px`);
    });
    document.body.classList.toggle("is-fullscreen", Boolean(tg.isFullscreen));
  }

  function requestImmersiveMode() {
    if (!inTelegram || !tg) return;
    try {
      if (
        typeof tg.requestFullscreen === "function" &&
        (!tg.isVersionAtLeast || tg.isVersionAtLeast("8.0"))
      ) {
        const result = tg.requestFullscreen();
        if (result && typeof result.then === "function") {
          result
            .then(() => {
              syncTelegramInsets();
              window.setTimeout(syncTelegramInsets, 120);
            })
            .catch(() => tg.expand());
        }
      } else {
        tg.expand();
      }
    } catch (_) {
      tg.expand();
    }
  }

  function initializeTelegram() {
    if (!inTelegram || !tg) return;
    try {
      tg.ready();
      tg.expand();
      if (tg.setHeaderColor) tg.setHeaderColor("#05060d");
      if (tg.setBackgroundColor) tg.setBackgroundColor("#05060d");
      if (tg.setBottomBarColor) tg.setBottomBarColor("#05060d");
      if (tg.disableVerticalSwipes) tg.disableVerticalSwipes();
      if (tg.onEvent) {
        tg.onEvent("safeAreaChanged", syncTelegramInsets);
        tg.onEvent("contentSafeAreaChanged", syncTelegramInsets);
        tg.onEvent("fullscreenChanged", syncTelegramInsets);
        tg.onEvent("activated", syncTelegramInsets);
      }
      syncTelegramInsets();
    } catch (error) {
      console.warn("Telegram initialization failed:", error);
    }

    let fullscreenRequested = false;
    document.addEventListener(
      "pointerdown",
      () => {
        if (fullscreenRequested) return;
        fullscreenRequested = true;
        requestImmersiveMode();
      },
      { capture: true, passive: true }
    );
  }

  function initializeEmblem() {
    if (!emblemStage) return;
    const settleDelay = reducedMotion ? 20 : 2660;
    window.setTimeout(() => {
      emblemStage.classList.add("is-settled");
    }, settleDelay);
  }

  function createParticles() {
    const area = particleWidth * particleHeight;
    const count = reducedMotion
      ? 34
      : Math.max(46, Math.min(92, Math.round(area / 7600)));
    const palette = [
      [246, 243, 255],
      [196, 181, 253],
      [167, 139, 250],
      [125, 211, 252],
      [139, 92, 246],
    ];
    particles = Array.from({ length: count }, (_, index) => {
      const color = palette[index % palette.length];
      return {
        x: Math.random() * particleWidth,
        y: Math.random() * particleHeight,
        radius: 0.45 + Math.random() * 1.65,
        velocityX: (Math.random() - 0.5) * 0.055,
        velocityY: -(0.025 + Math.random() * 0.12),
        alpha: 0.16 + Math.random() * 0.56,
        phase: Math.random() * Math.PI * 2,
        speed: 0.4 + Math.random() * 1.25,
        color,
      };
    });
  }

  function resizeParticles() {
    if (!particleCanvas) return;
    particleWidth = window.innerWidth;
    particleHeight = window.innerHeight;
    particleDpr = Math.min(2, window.devicePixelRatio || 1);
    particleCanvas.width = Math.round(particleWidth * particleDpr);
    particleCanvas.height = Math.round(particleHeight * particleDpr);
    particleCanvas.style.width = `${particleWidth}px`;
    particleCanvas.style.height = `${particleHeight}px`;
    createParticles();
    drawParticles(performance.now());
  }

  function drawParticles(time) {
    if (!particleCanvas) return;
    const context = particleCanvas.getContext("2d");
    if (!context) return;
    context.setTransform(particleDpr, 0, 0, particleDpr, 0, 0);
    context.clearRect(0, 0, particleWidth, particleHeight);
    for (const particle of particles) {
      if (!reducedMotion) {
        particle.x += particle.velocityX;
        particle.y += particle.velocityY;
        if (particle.y < -8) particle.y = particleHeight + 8;
        if (particle.x < -8) particle.x = particleWidth + 8;
        if (particle.x > particleWidth + 8) particle.x = -8;
      }
      const twinkle = reducedMotion
        ? 0.8
        : 0.65 + Math.sin(time * 0.001 * particle.speed + particle.phase) * 0.35;
      const [red, green, blue] = particle.color;
      context.beginPath();
      context.fillStyle = `rgba(${red},${green},${blue},${particle.alpha * twinkle})`;
      context.shadowColor = `rgba(${red},${green},${blue},.72)`;
      context.shadowBlur = particle.radius * 5;
      context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      context.fill();
    }
    if (!reducedMotion && !document.hidden) {
      particleFrame = window.requestAnimationFrame(drawParticles);
    }
  }

  function startParticles() {
    if (!particleCanvas) return;
    resizeParticles();
    if (particleFrame) window.cancelAnimationFrame(particleFrame);
    if (!reducedMotion) {
      particleFrame = window.requestAnimationFrame(drawParticles);
    }
    window.addEventListener("resize", () => {
      window.cancelAnimationFrame(particleFrame);
      resizeParticles();
      if (!reducedMotion && !document.hidden) {
        particleFrame = window.requestAnimationFrame(drawParticles);
      }
    });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        window.cancelAnimationFrame(particleFrame);
      } else if (!reducedMotion) {
        particleFrame = window.requestAnimationFrame(drawParticles);
      }
    });
  }

  function initializeReveal() {
    const items = Array.from(document.querySelectorAll(".reveal"));
    if (reducedMotion || !("IntersectionObserver" in window)) {
      items.forEach((item) => item.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.16, rootMargin: "0px 0px -5% 0px" }
    );
    items.forEach((item) => observer.observe(item));
  }

  function initializeNavigation() {
    if (!backToBot) return;
    backToBot.addEventListener("click", (event) => {
      if (!inTelegram || !tg || typeof tg.openTelegramLink !== "function") return;
      event.preventDefault();
      tg.openTelegramLink("https://t.me/XrayPapaGame_bot");
    });
  }

  initializeTelegram();
  initializeEmblem();
  startParticles();
  initializeReveal();
  initializeNavigation();
})();
