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
  const gameDialog = document.getElementById("gameDialog");
  const gameDialogTitle = document.getElementById("gameDialogTitle");
  const gameDialogConfirm = document.getElementById("gameDialogConfirm");
  const contactLinks = Array.from(document.querySelectorAll("[data-contact]"));

  const gameDeepLinks = {
    bounty: "g_bounty",
    niumiu: "g_niumiu",
    cp: "g_cp",
    court: "g_court",
    prison: "g_prison",
    puppy: "g_puppy",
    jbti: "g_jbti",
    shudong: "g_shudong",
    sush: "g_sush",
    roll: "g_roll",
    rollpvp: "g_rollpvp",
    jielong: "g_jielong",
    dang: "g_dang",
  };

  let emblemBusy = false;
  let emblemOpenTimer = 0;
  let emblemCloseTimer = 0;
  let selectedGameKey = "";
  let gameDialogTrigger = null;
  let gameDialogCloseTimer = 0;
  let restoreGameFocusOnClose = false;
  let particleFrame = 0;
  let particleLastTime = 0;
  let particleLastDraw = 0;
  let particleVisible = true;
  let particleWidth = 0;
  let particleHeight = 0;
  let particleDpr = 1;
  let particleContext = null;
  let haloParticles = [];
  let haloSprites = [];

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

  function createHaloSprite(red, green, blue) {
    const sprite = document.createElement("canvas");
    sprite.width = 48;
    sprite.height = 48;
    const context = sprite.getContext("2d");
    const glow = context.createRadialGradient(24, 24, 0, 24, 24, 24);
    glow.addColorStop(0, "rgba(255,255,255,1)");
    glow.addColorStop(0.14, `rgba(${red},${green},${blue},.96)`);
    glow.addColorStop(0.36, `rgba(${red},${green},${blue},.42)`);
    glow.addColorStop(0.72, `rgba(${red},${green},${blue},.08)`);
    glow.addColorStop(1, `rgba(${red},${green},${blue},0)`);
    context.fillStyle = glow;
    context.fillRect(0, 0, 48, 48);
    return sprite;
  }

  function createHaloParticles() {
    const count = reducedMotion ? 66 : 90;
    const palette = [
      [255, 255, 255],
      [229, 226, 255],
      [167, 143, 255],
      [111, 194, 255],
      [116, 230, 255],
    ];
    haloSprites = palette.map(([red, green, blue]) =>
      createHaloSprite(red, green, blue)
    );
    const random = (() => {
      let seed = 481516;
      return () => {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        return seed / 4294967296;
      };
    })();

    haloParticles = Array.from({ length: count }, (_, index) => {
      const star = index % 9 === 0;
      const paletteIndex = index % palette.length;
      const [red, green, blue] = palette[paletteIndex];
      return {
        angle: random() * Math.PI * 2,
        radius: 0.49 + random() * 0.43,
        tilt: 0.26 + random() * 0.38,
        vertical: (random() - 0.5) * 22,
        speed: (0.11 + random() * 0.34) * (index % 7 === 0 ? -1 : 1),
        wobble: random() * Math.PI * 2,
        size: star ? 1.6 + random() * 1.1 : 0.55 + random() * 1.45,
        alpha: 0.32 + random() * 0.62,
        sprite: haloSprites[paletteIndex],
        lineColor: `rgb(${red},${green},${blue})`,
        star,
        trail: star || index % 2 === 0,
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
    particleDpr = Math.min(1.5, window.devicePixelRatio || 1);
    particleHalo.width = Math.round(particleWidth * particleDpr);
    particleHalo.height = Math.round(particleHeight * particleDpr);
    particleContext = particleHalo.getContext("2d", {
      alpha: true,
      desynchronized: true,
    });
    haloParticles.forEach((particle) => {
      particle.previousX = null;
      particle.previousY = null;
    });
  }

  function drawParticleHalo(time, deltaSeconds) {
    if (!particleHalo || !particleContext) return;
    const context = particleContext;
    if (!particleWidth || !particleHeight) return;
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

      if (particle.trail && particle.previousX !== null && !reducedMotion) {
        context.beginPath();
        context.moveTo(particle.previousX, particle.previousY);
        context.lineTo(x, y);
        context.globalAlpha = alpha * 0.16;
        context.strokeStyle = particle.lineColor;
        context.lineWidth = Math.max(0.45, radius * 0.72);
        context.stroke();
      }

      const spriteSize = Math.max(4, radius * 11);
      context.globalAlpha = alpha;
      context.drawImage(
        particle.sprite,
        x - spriteSize * 0.5,
        y - spriteSize * 0.5,
        spriteSize,
        spriteSize
      );

      if (particle.star && depthLight > 0.58) {
        const streak = radius * (3.2 + depthLight);
        context.beginPath();
        context.moveTo(x - streak, y);
        context.lineTo(x + streak, y);
        context.moveTo(x, y - streak * 0.65);
        context.lineTo(x, y + streak * 0.65);
        context.globalAlpha = alpha * 0.46;
        context.strokeStyle = particle.lineColor;
        context.lineWidth = Math.max(0.45, radius * 0.42);
        context.stroke();
      }

      particle.previousX = x;
      particle.previousY = y;
    }

    context.globalCompositeOperation = "source-over";
    context.globalAlpha = 1;
  }

  function runParticleHalo(time) {
    if (!particleHalo || reducedMotion || document.hidden || !particleVisible) {
      particleFrame = 0;
      return;
    }
    particleFrame = window.requestAnimationFrame(runParticleHalo);
    if (time - particleLastDraw < 31) return;
    const deltaSeconds = particleLastTime
      ? Math.min(0.04, Math.max(0.001, (time - particleLastTime) / 1000))
      : 0.016;
    particleLastTime = time;
    particleLastDraw = time;
    drawParticleHalo(time, deltaSeconds);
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
        particleLastDraw = 0;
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

  function getGameButton(key) {
    if (!gameTrack) return null;
    return Array.from(gameTrack.querySelectorAll(".game-link")).find(
      (button) => button.dataset.gameKey === key
    );
  }

  function pauseGameTrack() {
    if (!gameTrack) return;
    gameTrack.classList.add("is-manual-pause");
  }

  function openGameDialog(trigger, restoreFocusOnClose = false) {
    if (!gameDialog || !gameDialogTitle || !gameDialogConfirm || !trigger) return;
    const key = trigger.dataset.gameKey || "";
    if (!gameDeepLinks[key]) return;

    window.clearTimeout(gameDialogCloseTimer);
    selectedGameKey = key;
    gameDialogTrigger = trigger;
    restoreGameFocusOnClose = restoreFocusOnClose;
    const name = trigger.textContent.trim();
    gameDialogTitle.textContent = `进入「${name}」？`;
    pauseGameTrack();
    gameDialog.hidden = false;
    document.body.classList.add("is-game-dialog-open");
    window.requestAnimationFrame(() => {
      gameDialog.classList.add("is-open");
      gameDialogConfirm.focus();
    });
  }

  function closeGameDialog(options = {}) {
    if (!gameDialog || gameDialog.hidden) return;
    const { restoreFocus = restoreGameFocusOnClose } = options;
    const triggerKey = selectedGameKey;
    gameDialog.classList.remove("is-open");
    document.body.classList.remove("is-game-dialog-open");
    if (gameTrack) gameTrack.classList.remove("is-manual-pause");
    window.clearTimeout(gameDialogCloseTimer);
    gameDialogCloseTimer = window.setTimeout(() => {
      gameDialog.hidden = true;
      selectedGameKey = "";
      gameDialogTrigger = null;
      restoreGameFocusOnClose = false;
      if (restoreFocus && triggerKey) {
        const original = Array.from(
          gameTrack.querySelectorAll(".game-set:first-child .game-link")
        ).find((button) => button.dataset.gameKey === triggerKey);
        if (original) original.focus({ preventScroll: true });
      }
    }, 210);
  }

  function openSelectedGame() {
    const payload = gameDeepLinks[selectedGameKey];
    if (!payload) return;
    const url = `https://t.me/XrayPapaGame_bot?start=${payload}`;
    closeGameDialog({ restoreFocus: false });
    if (inTelegram && tg && typeof tg.openTelegramLink === "function") {
      tg.openTelegramLink(url);
      return;
    }
    window.open(url, "_blank", "noopener,noreferrer");
  }

  function initializeGameDialog() {
    if (!gameDialog || !gameDialogConfirm) return;
    gameDialog.querySelectorAll("[data-game-dialog-close]").forEach((element) => {
      element.addEventListener("click", () => closeGameDialog());
    });
    gameDialogConfirm.addEventListener("click", openSelectedGame);
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !gameDialog.hidden) {
        closeGameDialog();
      }
    });
  }

  function initializeGameTrack() {
    if (!gameTrack) return;
    const firstSet = gameTrack.querySelector(".game-set");
    if (!firstSet) return;
    const duplicateSet = firstSet.cloneNode(true);
    duplicateSet.setAttribute("aria-hidden", "true");
    duplicateSet.querySelectorAll("button").forEach((button) => {
      button.tabIndex = -1;
    });
    gameTrack.appendChild(duplicateSet);

    gameTrack.addEventListener("pointerdown", pauseGameTrack);
    gameTrack.addEventListener("click", (event) => {
      const trigger = event.target.closest(".game-link");
      if (!trigger) return;
      openGameDialog(trigger, event.detail === 0);
    });

    const updateDistance = () => {
      const distance = firstSet.getBoundingClientRect().width;
      gameTrack.style.setProperty("--marquee-distance", `${-distance}px`);
    };
    const begin = () => {
      updateDistance();
      if (!gameTrack.classList.contains("is-ready")) {
        gameTrack.classList.add("is-ready");
      }
    };

    begin();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(updateDistance);
    }

    if ("ResizeObserver" in window) {
      const observer = new ResizeObserver(updateDistance);
      observer.observe(firstSet);
    } else {
      window.addEventListener("resize", updateDistance);
    }

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          gameTrack.classList.toggle(
            "is-offscreen",
            !entries.some((entry) => entry.isIntersecting)
          );
        },
        { threshold: 0.01 }
      );
      observer.observe(gameTrack);
    }
  }

  initializeTelegram();
  initializeContacts();
  initializeGameTrack();
  initializeGameDialog();
  startParticleHalo();
  if (emblemStage) {
    emblemStage.addEventListener("click", turnEmblemOnce);
  }
})();
