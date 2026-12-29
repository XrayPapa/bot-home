(function () {
  "use strict";

  const tg = window.Telegram && window.Telegram.WebApp
    ? window.Telegram.WebApp
    : null;
  const inTelegram = Boolean(tg && tg.platform && tg.platform !== "unknown");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const emblemStage = document.getElementById("emblemStage");
  const gameTrack = document.getElementById("gameTrack");
  const contactLinks = Array.from(document.querySelectorAll("[data-contact]"));

  let emblemBusy = false;
  let emblemOpenTimer = 0;
  let emblemCloseTimer = 0;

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
        if (link.dataset.contact === "telegram" && typeof tg.openTelegramLink === "function") {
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
  if (emblemStage) {
    emblemStage.addEventListener("click", turnEmblemOnce);
  }
})();
