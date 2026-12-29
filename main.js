(function () {
  "use strict";

  const tg = window.Telegram && window.Telegram.WebApp
    ? window.Telegram.WebApp
    : null;
  const inTelegram = Boolean(tg && tg.platform && tg.platform !== "unknown");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const emblemStage = document.getElementById("emblemStage");
  const particleHalo = document.getElementById("particleHalo");
  const gameTrack = document.getElementById("gameTrack");
  const contactLinks = Array.from(document.querySelectorAll("[data-contact]"));

  let emblemBusy = false;
  let emblemOpenTimer = 0;
  let emblemCloseTimer = 0;
  let particleFrame = 0;
  let particleLastTime = 0;
  let particleVisible = true;
  let particleWidth = 0;
  let particleHeight = 0;
  let particleDpr = 1;
  let haloParticles = [];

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
      if (tg.setHeaderColor) tg.setHeaderColor("#050711");
      if (tg.setBackgroundColor) tg.setBackgroundColor("#050711");
      if (tg.setBottomBarColor) tg.setBottomBarColor("#050711");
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

  function turnEmblemOnce() {
    const stage = emblemStage;
    if (!stage || reducedMotion || emblemBusy) return;
    emblemBusy = true;
    window.clearTimeout(emblemOpenTimer);
    window.clearTimeout(emblemCloseTimer);
    stage.classList.remove("is-returning");
    void stage.offsetWidth;
    stage.classList.add("is-name");
    stage.setAttribute("aria-pressed", "true");

    emblemOpenTimer = window.setTimeout(() => {
      stage.classList.remove("is-name");
      stage.classList.add("is-returning");
    }, 2200);

    emblemCloseTimer = window.setTimeout(() => {
      stage.classList.add("is-resetting");
      stage.classList.remove("is-name", "is-returning");
      stage.setAttribute("aria-pressed", "false");
      void stage.offsetWidth;
      window.requestAnimationFrame(() => {
        stage.classList.remove("is-resetting");
      });
      emblemBusy = false;
    }, 3340);
  }

  function initializeContacts() {
    contactLinks.forEach((link) => {
      link.addEventListener("click", (event) => {
        if (!inTelegram || !tg) return;
        if (
          ["telegram", "author"].includes(link.dataset.contact) &&
          typeof tg.openTelegramLink === "function"
        ) {
          event.preventDefault();
          tg.openTelegramLink(link.href);
          return;
        }
        if (link.dataset.contact === "x" && typeof tg.openLink === "function") {
          event.preventDefault();
          tg.openLink(link.href);
        }
      });
    });
  }

  function createHaloParticles() {
    const count = reducedMotion ? 72 : 98;
    const palette = [
      [255, 255, 255],
      [229, 226, 255],
      [167, 143, 255],
      [111, 194, 255],
      [116, 230, 255],
    ];
    const random = (() => {
      let seed = 481516;
      return () => {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        return seed / 4294967296;
      };
    })();

    haloParticles = Array.from({ length: count }, (_, index) => {
      const star = index % 9 === 0;
      return {
        angle: random() * Math.PI * 2,
        radius: 0.49 + random() * 0.43,
        tilt: 0.26 + random() * 0.38,
        vertical: (random() - 0.5) * 22,
        speed: (0.11 + random() * 0.34) * (index % 7 === 0 ? -1 : 1),
        wobble: random() * Math.PI * 2,
        size: star ? 1.6 + random() * 1.1 : 0.55 + random() * 1.45,
        alpha: 0.32 + random() * 0.62,
        color: palette[index % palette.length],
        star,
        previousX: null,
        previousY: null,
      };
    });
  }

  function resizeParticleHalo() {
    if (!particleHalo) return;
    const rect = particleHalo.getBoundingClientRect();
    particleWidth = Math.max(1, rect.width);
    particleHeight = Math.max(1, rect.height);
    particleDpr = Math.min(2, window.devicePixelRatio || 1);
    particleHalo.width = Math.round(particleWidth * particleDpr);
    particleHalo.height = Math.round(particleHeight * particleDpr);
    haloParticles.forEach((particle) => {
      particle.previousX = null;
      particle.previousY = null;
    });
  }

  function drawParticleHalo(time, deltaSeconds) {
    if (!particleHalo) return;
    const context = particleHalo.getContext("2d");
    if (!context || !particleWidth || !particleHeight) return;
    const centerX = particleWidth * 0.5;
    const centerY = particleHeight * 0.5;
    const haloRadius = Math.min(particleWidth, particleHeight) * 0.5;
    context.setTransform(particleDpr, 0, 0, particleDpr, 0, 0);
    context.clearRect(0, 0, particleWidth, particleHeight);
    context.globalCompositeOperation = "lighter";

    for (const particle of haloParticles) {
      if (!reducedMotion) {
        particle.angle += particle.speed * deltaSeconds;
      }
      const pulseRadius =
        haloRadius *
        (particle.radius + Math.sin(time * 0.00065 + particle.wobble) * 0.008);
      const orbitX = Math.cos(particle.angle) * pulseRadius;
      const orbitZ = Math.sin(particle.angle) * pulseRadius;
      const cosTilt = Math.cos(particle.tilt);
      const sinTilt = Math.sin(particle.tilt);
      const depth = orbitZ * cosTilt;
      const projectedY = orbitZ * sinTilt + particle.vertical;
      const perspective = 430 / (430 - depth);
      const x = centerX + orbitX * perspective;
      const y = centerY + projectedY * perspective;
      const depthLight = Math.max(0.28, Math.min(1, 0.58 + (depth / haloRadius) * 0.62));
      const alpha = particle.alpha * depthLight;
      const radius = particle.size * perspective * (0.9 + depthLight * 0.16);
      const [red, green, blue] = particle.color;

      if (particle.previousX !== null && !reducedMotion) {
        context.beginPath();
        context.moveTo(particle.previousX, particle.previousY);
        context.lineTo(x, y);
        context.strokeStyle = `rgba(${red},${green},${blue},${alpha * 0.18})`;
        context.lineWidth = Math.max(0.45, radius * 0.72);
        context.stroke();
      }

      context.beginPath();
      context.fillStyle = `rgba(${red},${green},${blue},${alpha})`;
      context.shadowColor = `rgba(${red},${green},${blue},.95)`;
      context.shadowBlur = particle.star ? radius * 7 : radius * 5;
      context.arc(x, y, radius, 0, Math.PI * 2);
      context.fill();

      if (particle.star && depthLight > 0.58) {
        const streak = radius * (3.2 + depthLight);
        context.beginPath();
        context.moveTo(x - streak, y);
        context.lineTo(x + streak, y);
        context.moveTo(x, y - streak * 0.65);
        context.lineTo(x, y + streak * 0.65);
        context.strokeStyle = `rgba(${red},${green},${blue},${alpha * 0.46})`;
        context.lineWidth = Math.max(0.45, radius * 0.42);
        context.stroke();
      }

      particle.previousX = x;
      particle.previousY = y;
    }

    context.globalCompositeOperation = "source-over";
    context.shadowBlur = 0;
  }

  function runParticleHalo(time) {
    if (!particleHalo || reducedMotion || document.hidden || !particleVisible) {
      particleFrame = 0;
      return;
    }
    const deltaSeconds = particleLastTime
      ? Math.min(0.04, Math.max(0.001, (time - particleLastTime) / 1000))
      : 0.016;
    particleLastTime = time;
    drawParticleHalo(time, deltaSeconds);
    particleFrame = window.requestAnimationFrame(runParticleHalo);
  }

  function startParticleHalo() {
    if (!particleHalo) return;
    createHaloParticles();
    resizeParticleHalo();
    drawParticleHalo(0, 0);
    if (reducedMotion) return;

    const restart = () => {
      if (!particleFrame && !document.hidden && particleVisible) {
        particleLastTime = 0;
        particleFrame = window.requestAnimationFrame(runParticleHalo);
      }
    };
    const stop = () => {
      if (particleFrame) window.cancelAnimationFrame(particleFrame);
      particleFrame = 0;
    };

    if ("ResizeObserver" in window) {
      const observer = new ResizeObserver(() => {
        stop();
        resizeParticleHalo();
        drawParticleHalo(0, 0);
        restart();
      });
      observer.observe(particleHalo);
    } else {
      window.addEventListener("resize", () => {
        stop();
        resizeParticleHalo();
        drawParticleHalo(0, 0);
        restart();
      });
    }

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          particleVisible = entries.some((entry) => entry.isIntersecting);
          if (particleVisible) restart();
          else stop();
        },
        { threshold: 0.01 }
      );
      observer.observe(particleHalo);
    }

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stop();
      else restart();
    });
    restart();
  }

  function initializeGameTrack() {
    if (!gameTrack) return;
    const firstSet = gameTrack.querySelector(".game-set");
    if (!firstSet) return;
    const duplicateSet = firstSet.cloneNode(true);
    duplicateSet.setAttribute("aria-hidden", "true");
    gameTrack.appendChild(duplicateSet);
    window.requestAnimationFrame(() => {
      gameTrack.classList.add("is-ready");
    });
  }

  initializeTelegram();
  initializeContacts();
  initializeGameTrack();
  startParticleHalo();
  if (emblemStage) {
    emblemStage.addEventListener("click", turnEmblemOnce);
  }
})();
