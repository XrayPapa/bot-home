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
  let haloFlashSprite = null;
  let haloPatText = null;
  let patTargets = [];
  let particleAnimationClock = 0;
  let patPhaseIndex = 0;
  let patPhaseElapsed = 0;

  const PAT_PARTICLE_COUNT = 64;
  const PAT_PHASES = [
    ["free", 6000],
    ["converge", 1600],
    ["hold", 3000],
    ["charge", 450],
    ["burst", 800],
    ["recover", 1800],
  ];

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
    stage.classList.add("is-flipping");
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
      stage.classList.remove("is-name", "is-returning", "is-flipping");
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

  function createHaloFlashSprite() {
    const sprite = document.createElement("canvas");
    sprite.width = 160;
    sprite.height = 160;
    const context = sprite.getContext("2d");
    const glow = context.createRadialGradient(80, 80, 0, 80, 80, 80);
    glow.addColorStop(0, "rgba(255,255,255,.96)");
    glow.addColorStop(0.12, "rgba(225,218,255,.78)");
    glow.addColorStop(0.3, "rgba(143,120,255,.42)");
    glow.addColorStop(0.58, "rgba(75,164,255,.16)");
    glow.addColorStop(1, "rgba(75,164,255,0)");
    context.fillStyle = glow;
    context.fillRect(0, 0, 160, 160);
    return sprite;
  }

  function clamp(value, minimum = 0, maximum = 1) {
    return Math.max(minimum, Math.min(maximum, value));
  }

  function easeInOutCubic(value) {
    return value < 0.5
      ? 4 * value * value * value
      : 1 - Math.pow(-2 * value + 2, 3) / 2;
  }

  function easeOutCubic(value) {
    return 1 - Math.pow(1 - value, 3);
  }

  function resetPatCycle() {
    patPhaseIndex = 0;
    patPhaseElapsed = 0;
    particleAnimationClock = 0;
    if (emblemStage) emblemStage.dataset.particlePhase = "free";
    haloParticles.forEach((particle) => {
      particle.currentX = null;
      particle.currentY = null;
      particle.currentAlpha = 0;
      particle.currentRadius = 0;
      particle.previousX = null;
      particle.previousY = null;
    });
  }

  function enterPatPhase(index) {
    patPhaseIndex = index;
    patPhaseElapsed = 0;
    const phase = PAT_PHASES[index][0];
    if (emblemStage) emblemStage.dataset.particlePhase = phase;

    if (phase === "converge") {
      haloParticles.forEach((particle) => {
        particle.transitionStartX =
          particle.currentX ?? particle.previousX ?? particleWidth * 0.5;
        particle.transitionStartY =
          particle.currentY ?? particle.previousY ?? particleHeight * 0.5;
      });
    } else if (phase === "burst") {
      haloParticles.forEach((particle) => {
        particle.burstStartX = particle.currentX ?? particleWidth * 0.5;
        particle.burstStartY = particle.currentY ?? particleHeight * 0.5;
        particle.burstStartAlpha =
          particle.patIndex >= 0 ? 1 : particle.currentAlpha || 0.9;
        particle.burstStartRadius = particle.currentRadius || 0.8;
      });
    } else if (phase === "recover") {
      haloParticles.forEach((particle) => {
        particle.recoverStartX = particle.currentX ?? particleWidth * 0.5;
        particle.recoverStartY = particle.currentY ?? particleHeight * 0.5;
        particle.recoverStartAlpha = particle.currentAlpha || 0.4;
        particle.recoverStartRadius = particle.currentRadius || 0.75;
      });
    }
  }

  function advancePatCycle(deltaMs) {
    patPhaseElapsed += deltaMs;
    let duration = PAT_PHASES[patPhaseIndex][1];
    while (patPhaseElapsed >= duration) {
      patPhaseElapsed -= duration;
      const nextIndex = (patPhaseIndex + 1) % PAT_PHASES.length;
      enterPatPhase(nextIndex);
      duration = PAT_PHASES[nextIndex][1];
    }
  }

  function createPatTextSprite(
    sampleWidth,
    sampleHeight,
    font,
    letters,
    widths,
    gap,
    startX,
    drawY
  ) {
    const padding = 18;
    const sprite = document.createElement("canvas");
    sprite.width = sampleWidth + padding * 2;
    sprite.height = sampleHeight + padding * 2;
    const context = sprite.getContext("2d");
    context.clearRect(0, 0, sprite.width, sprite.height);
    context.font = font;
    context.textBaseline = "middle";
    context.textAlign = "left";
    const gradient = context.createLinearGradient(
      0,
      padding,
      0,
      padding + sampleHeight
    );
    gradient.addColorStop(0, "#ffffff");
    gradient.addColorStop(0.34, "#f1edff");
    gradient.addColorStop(0.64, "#b8a8ff");
    gradient.addColorStop(1, "#7dc9ff");

    const drawLetters = (method) => {
      let x = padding + startX;
      letters.forEach((letter, index) => {
        context[method](letter, x, padding + drawY);
        x += widths[index] + gap;
      });
    };

    context.save();
    context.shadowColor = "rgba(139,112,255,.94)";
    context.shadowBlur = 13;
    context.fillStyle = gradient;
    drawLetters("fillText");
    context.shadowBlur = 0;
    context.strokeStyle = "rgba(255,255,255,.76)";
    context.lineWidth = 1.15;
    drawLetters("strokeText");
    context.restore();
    haloPatText = sprite;
  }

  function createPatTargets() {
    const centerX = particleWidth * 0.5;
    const centerY = particleHeight * 0.5;
    const fontSize = Math.max(
      22,
      Math.round(Math.min(particleWidth, particleHeight) * 0.095)
    );
    const sampleWidth = Math.max(100, Math.round(particleWidth * 0.62));
    const sampleHeight = Math.round(fontSize * 1.9);
    const sample = document.createElement("canvas");
    sample.width = sampleWidth;
    sample.height = sampleHeight;
    const context = sample.getContext("2d", { willReadFrequently: true });
    context.clearRect(0, 0, sampleWidth, sampleHeight);
    const font = `900 ${fontSize}px Arial, "Arial Black", sans-serif`;
    context.font = font;
    context.fillStyle = "#fff";
    context.textBaseline = "middle";
    context.textAlign = "left";

    const letters = ["P", "A", "T"];
    const gap = Math.max(2, Math.round(fontSize * 0.075));
    const widths = letters.map((letter) => context.measureText(letter).width);
    const totalWidth =
      widths.reduce((sum, width) => sum + width, 0) + gap * (letters.length - 1);
    const startX = Math.round((sampleWidth - totalWidth) * 0.5);
    let drawX = startX;
    const drawY = Math.round(sampleHeight * 0.52);
    letters.forEach((letter, index) => {
      context.fillText(letter, drawX, drawY);
      drawX += widths[index] + gap;
    });
    createPatTextSprite(
      sampleWidth,
      sampleHeight,
      font,
      letters,
      widths,
      gap,
      startX,
      drawY
    );

    const pixels = context.getImageData(0, 0, sampleWidth, sampleHeight).data;
    let step = 3;
    let points = [];
    while (step >= 1) {
      points = [];
      for (let y = 2; y < sampleHeight; y += step) {
        for (let x = 1; x < sampleWidth; x += step) {
          if (pixels[(y * sampleWidth + x) * 4 + 3] > 128) {
            points.push({ x, y });
          }
        }
      }
      if (points.length >= PAT_PARTICLE_COUNT + 16) break;
      step -= 1;
    }

    const selected = [];
    if (points.length >= PAT_PARTICLE_COUNT) {
      for (let index = 0; index < PAT_PARTICLE_COUNT; index += 1) {
        const sourceIndex = Math.floor(
          (index * points.length) / PAT_PARTICLE_COUNT
        );
        const point = points[sourceIndex];
        selected.push({
          x: centerX + point.x - sampleWidth * 0.5,
          y: centerY + point.y - sampleHeight * 0.5,
        });
      }
    } else {
      points.forEach((point) => {
        selected.push({
          x: centerX + point.x - sampleWidth * 0.5,
          y: centerY + point.y - sampleHeight * 0.5,
        });
      });
    }
    patTargets = selected;

    haloParticles.forEach((particle, index) => {
      if (index >= patTargets.length) {
        particle.patIndex = -1;
        particle.target = null;
        particle.writeSprite = null;
        return;
      }
      const target = patTargets[index];
      const baseAngle =
        Math.atan2(target.y - centerY, target.x - centerX) +
        ((index % 7) - 3) * 0.055;
      const distance = 72 + (index % 9) * 7 + ((index * 13) % 11);
      particle.patIndex = index;
      particle.target = target;
      particle.writerSize = 0.72 + (index % 5) * 0.05;
      particle.writeSprite = haloSprites[index % 2];
      particle.burstDX = Math.cos(baseAngle) * distance;
      particle.burstDY = Math.sin(baseAngle) * distance;
      particle.curveSign = index % 2 === 0 ? 1 : -1;
    });
    if (emblemStage) {
      emblemStage.dataset.patParticles = String(patTargets.length);
      emblemStage.dataset.patText = "solid";
    }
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
        patIndex: -1,
        target: null,
        writerSize: 0.68,
        writeSprite: null,
        burstDX: 0,
        burstDY: 0,
        curveSign: index % 2 === 0 ? 1 : -1,
        currentX: null,
        currentY: null,
        currentAlpha: 0,
        currentRadius: 0,
        transitionStartX: null,
        transitionStartY: null,
        burstStartX: null,
        burstStartY: null,
        burstStartAlpha: 0,
        burstStartRadius: 0,
        recoverStartX: null,
        recoverStartY: null,
        recoverStartAlpha: 0,
        recoverStartRadius: 0,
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
    if (!haloFlashSprite) haloFlashSprite = createHaloFlashSprite();
    createPatTargets();
    resetPatCycle();
  }

  function drawParticleHalo(_time, deltaSeconds) {
    if (!particleHalo || !particleContext) return;
    const context = particleContext;
    if (!particleWidth || !particleHeight) return;
    const advancing =
      deltaSeconds > 0 && !reducedMotion && !emblemBusy;
    if (advancing) {
      const deltaMs = deltaSeconds * 1000;
      particleAnimationClock += deltaMs;
      advancePatCycle(deltaMs);
    }

    const animationTime = particleAnimationClock;
    const phase = PAT_PHASES[patPhaseIndex][0];
    const phaseElapsed = patPhaseElapsed;
    const patVisiblePhase =
      phase === "converge" ||
      phase === "hold" ||
      phase === "charge" ||
      phase === "burst";
    const centerX = particleWidth * 0.5;
    const centerY = particleHeight * 0.5;
    const haloRadius = Math.min(particleWidth, particleHeight) * 0.5;
    context.setTransform(particleDpr, 0, 0, particleDpr, 0, 0);
    context.clearRect(0, 0, particleWidth, particleHeight);

    if (phase === "burst" && haloFlashSprite) {
      const progress = clamp(phaseElapsed / 800);
      const flashAlpha = Math.pow(1 - progress, 1.65);
      const flashSize = particleWidth * (0.42 + progress * 1.22);
      context.globalCompositeOperation = "source-over";
      context.globalAlpha = flashAlpha;
      context.drawImage(
        haloFlashSprite,
        centerX - flashSize * 0.5,
        centerY - flashSize * 0.5,
        flashSize,
        flashSize
      );
      context.globalCompositeOperation = "lighter";
      context.globalAlpha = (1 - progress) * 0.86;
      context.strokeStyle = "rgb(205,196,255)";
      context.lineWidth = 3.2 * (1 - progress) + 0.65;
      context.beginPath();
      context.arc(
        centerX,
        centerY,
        haloRadius * (0.2 + easeOutCubic(progress) * 0.94),
        0,
        Math.PI * 2
      );
      context.stroke();
    }

    if (haloPatText) {
      let textAlpha = 0;
      let textScale = 1;
      if (phase === "converge") {
        const progress = clamp(phaseElapsed / 1600);
        textAlpha = easeInOutCubic(clamp((progress - 0.68) / 0.32));
        textScale = 0.94 + textAlpha * 0.06;
      } else if (phase === "hold") {
        textAlpha = clamp(phaseElapsed / 260);
        textScale = 1 + Math.sin(animationTime * 0.0032) * 0.012;
      } else if (phase === "charge") {
        const progress = easeInOutCubic(clamp(phaseElapsed / 450));
        textAlpha = 1;
        textScale = 1 - progress * 0.035;
      } else if (phase === "burst") {
        const progress = clamp(phaseElapsed / 800);
        textAlpha = 1 - clamp(progress / 0.17);
        textScale = 1 + easeOutCubic(progress) * 0.045;
      }

      if (textAlpha > 0) {
        const width = haloPatText.width * textScale;
        const height = haloPatText.height * textScale;
        const x = centerX - width * 0.5;
        const y = centerY - height * 0.5;
        context.globalCompositeOperation = "source-over";
        context.globalAlpha = textAlpha;
        context.drawImage(haloPatText, x, y, width, height);
        context.globalCompositeOperation = "lighter";
        context.globalAlpha = textAlpha * 0.42;
        context.drawImage(haloPatText, x, y, width, height);
      }
    }

    context.globalCompositeOperation = "lighter";

    for (const particle of haloParticles) {
      if (advancing) {
        particle.angle += particle.speed * deltaSeconds;
      }
      const pulseRadius =
        haloRadius *
        (particle.radius +
          Math.sin(animationTime * 0.00065 + particle.wobble) * 0.008);
      const orbitX = Math.cos(particle.angle) * pulseRadius;
      const orbitZ = Math.sin(particle.angle) * pulseRadius;
      const cosTilt = Math.cos(particle.tilt);
      const sinTilt = Math.sin(particle.tilt);
      const depth = orbitZ * cosTilt;
      const projectedY = orbitZ * sinTilt + particle.vertical;
      const perspective = 430 / (430 - depth);
      const freeX = centerX + orbitX * perspective;
      const freeY = centerY + projectedY * perspective;
      const depthLight = Math.max(0.28, Math.min(1, 0.58 + (depth / haloRadius) * 0.62));
      const freeAlpha = particle.alpha * depthLight;
      const freeRadius =
        particle.size * perspective * (0.9 + depthLight * 0.16);
      let x = freeX;
      let y = freeY;
      let alpha = freeAlpha;
      let radius = freeRadius;
      let trailAllowed =
        particle.trail && !reducedMotion && phase !== "hold" && phase !== "charge";

      if (particle.patIndex < 0 && patVisiblePhase) {
        alpha *= 0.42;
      }

      if (particle.patIndex >= 0 && particle.target) {
        const target = particle.target;
        if (phase === "converge") {
          const progress = clamp(phaseElapsed / 1600);
          const eased = easeInOutCubic(progress);
          const startX = particle.transitionStartX ?? freeX;
          const startY = particle.transitionStartY ?? freeY;
          const dx = target.x - startX;
          const dy = target.y - startY;
          const length = Math.hypot(dx, dy) || 1;
          const arc =
            Math.sin(Math.PI * progress) *
            particle.curveSign *
            Math.min(22, length * 0.16) *
            (0.78 + particle.size * 0.13);
          x = startX + dx * eased + (-dy / length) * arc;
          y = startY + dy * eased + (dx / length) * arc;
          const solidMix = easeInOutCubic(
            clamp((progress - 0.68) / 0.32)
          );
          alpha =
            (freeAlpha + (1 - freeAlpha) * eased) * (1 - solidMix);
          radius += (particle.writerSize - radius) * eased;
        } else if (phase === "hold") {
          x =
            target.x +
            Math.sin(animationTime * 0.003 + particle.wobble) * 0.34;
          y =
            target.y +
            Math.cos(animationTime * 0.0034 + particle.wobble) * 0.24;
          alpha = 0;
          radius =
            particle.writerSize *
            (1.06 +
              0.06 *
                Math.sin(animationTime * 0.0052 + particle.wobble * 0.7));
          trailAllowed = false;
        } else if (phase === "charge") {
          const progress = easeInOutCubic(clamp(phaseElapsed / 450));
          const jitter = (1 - progress) * 0.32;
          x =
            target.x +
            (centerX - target.x) * 0.15 * progress +
            Math.sin(animationTime * 0.009 + particle.wobble) * jitter;
          y =
            target.y +
            (centerY - target.y) * 0.15 * progress +
            Math.cos(animationTime * 0.008 + particle.wobble) * jitter;
          alpha = 0;
          radius = particle.writerSize * (1.18 + progress * 0.25);
          trailAllowed = false;
        } else if (phase === "burst") {
          const progress = clamp(phaseElapsed / 800);
          const travel = easeOutCubic(progress);
          x = particle.burstStartX + particle.burstDX * travel;
          y = particle.burstStartY + particle.burstDY * travel;
          alpha = Math.max(
            0.34,
            particle.burstStartAlpha * (1 - progress * 0.46)
          );
          radius = Math.max(
            0.5,
            particle.burstStartRadius * (1 - progress * 0.28)
          );
        } else if (phase === "recover") {
          const progress = easeInOutCubic(clamp(phaseElapsed / 1800));
          x =
            particle.recoverStartX +
            (freeX - particle.recoverStartX) * progress;
          y =
            particle.recoverStartY +
            (freeY - particle.recoverStartY) * progress;
          alpha =
            particle.recoverStartAlpha +
            (freeAlpha - particle.recoverStartAlpha) * progress;
          radius =
            particle.recoverStartRadius +
            (freeRadius - particle.recoverStartRadius) * progress;
        }
      }

      if (trailAllowed && particle.previousX !== null) {
        context.beginPath();
        context.moveTo(particle.previousX, particle.previousY);
        context.lineTo(x, y);
        context.globalAlpha = alpha * 0.16;
        context.strokeStyle = particle.lineColor;
        context.lineWidth = Math.max(0.45, radius * 0.72);
        context.stroke();
      }

      const writingVisual =
        particle.patIndex >= 0 &&
        particle.writeSprite &&
        patVisiblePhase;
      const spriteSize = Math.max(4, radius * (writingVisual ? 12.4 : 11));
      context.globalAlpha = alpha;
      context.drawImage(
        writingVisual ? particle.writeSprite : particle.sprite,
        x - spriteSize * 0.5,
        y - spriteSize * 0.5,
        spriteSize,
        spriteSize
      );

      if (
        particle.star &&
        depthLight > 0.58 &&
        (phase === "free" || phase === "recover")
      ) {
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

      particle.currentX = x;
      particle.currentY = y;
      particle.currentAlpha = alpha;
      particle.currentRadius = radius;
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
    if (emblemBusy) {
      particleLastTime = time;
      particleLastDraw = time;
      return;
    }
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
