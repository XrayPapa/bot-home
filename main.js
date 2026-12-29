(function () {
  "use strict";

  const tg = window.Telegram && window.Telegram.WebApp
    ? window.Telegram.WebApp
    : null;
  const inTelegram = Boolean(tg && tg.platform && tg.platform !== "unknown");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const emblemStage = document.getElementById("emblemStage");
  const emblemFlipper = document.getElementById("emblemFlipper");
  const emblemCaption = document.getElementById("emblemCaption");
  const emblemBurst = document.getElementById("emblemBurst");
  const particleCanvas = document.getElementById("particleCanvas");
  const featureTrack = document.getElementById("featureTrack");
  const featureBrief = document.getElementById("featureBrief");
  const featureBriefIcon = document.getElementById("featureBriefIcon");
  const featureBriefKind = document.getElementById("featureBriefKind");
  const featureBriefTitle = document.getElementById("featureBriefTitle");
  const featureBriefText = document.getElementById("featureBriefText");
  const backToBot = document.getElementById("backToBot");

  const featureData = {
    "game-list": {
      kind: "游戏入口",
      icon: "🎮",
      title: "游戏列表",
      text: "从同一个入口查看当前已开放的游戏，并按照账号等级和游戏状态进入对应玩法。",
    },
    bounty: {
      kind: "游戏",
      icon: "🏛️",
      title: "赏金公会",
      text: "在赏金大厅接取委托、拍摄并提交证明，验收后结算金币；也可以托管金币发布自己的委托。",
    },
    niumiu: {
      kind: "游戏",
      icon: "🐮",
      title: "牛牛的自我救赎",
      text: "49 格单人棋盘。抽取任务、完成或按规则跳过，直到主、副两条对角线全部完成。",
    },
    court: {
      kind: "游戏",
      icon: "⚖️",
      title: "羞耻法庭",
      text: "玩家提交自首状，由常务庭长立案，再招募合议庭提出惩戒并由游戏主群公开投票。",
    },
    prison: {
      kind: "游戏",
      icon: "🔒",
      title: "囚徒困境",
      text: "佩戴贞操锁的玩家每日打卡，审核通过后积累赛季积分与段位，并解锁专属欣赏群。",
    },
    puppy: {
      kind: "游戏",
      icon: "🎴",
      title: "狗姿认证",
      text: "每天抽取不同稀有度的姿势，完成拍摄并制成个人卡片，逐步补全自己的狗姿图鉴。",
    },
    jbti: {
      kind: "游戏",
      icon: "🧬",
      title: "性癖鉴定",
      text: "用 12 个性癖板块逐题作答，生成类型码、称号与稀有度，也可以申请鉴定回执。",
    },
    shudong: {
      kind: "游戏",
      icon: "🌳",
      title: "骚狗树洞",
      text: "以不带玩家身份的编号发布文字或图片，经短暂处理后匿名挂在树洞里。",
    },
    sush: {
      kind: "游戏",
      icon: "⚡",
      title: "速射竞技",
      text: "按验证码拍摄一镜到底的挑战视频，Bot 计算用时；四个赛道分别更新榜单和称号。",
    },
    roll: {
      kind: "游戏",
      icon: "🎲",
      title: "骰子游戏",
      text: "单人猜测骰子点数，猜中积累恩宠，猜错按照轮次完成脱衣与拍照挑战。",
    },
    rollpvp: {
      kind: "游戏",
      icon: "⚔️",
      title: "骰子对战",
      text: "与随机对手或指定玩家进行一对一对战，通过骰子或猜拳决定脱衣进度并结算排位。",
    },
    jielong: {
      kind: "游戏",
      icon: "🔗",
      title: "任务接龙",
      text: "五名玩家依次续写同一份任务，再在 72 小时内依照最终文本提交视频证明。",
    },
    dang: {
      kind: "游戏",
      icon: "📁",
      title: "骚狗档案",
      text: "按身份、测量、自述、体态和狗姿等板块建立个人档案，审核后生成只读留档文件。",
    },
    cp: {
      kind: "游戏",
      icon: "🎫",
      title: "高潮彩票",
      text: "每周锁定七个号码，由 Bot 开奖并生成高潮日历；获得许可的日期可以继续上传证明。",
    },
    pager: {
      kind: "主菜单功能",
      icon: "📻",
      title: "寻呼电台",
      text: "输入对方的 XPID 和留言，经审核备份后发送呼叫信；对方确认后才会看到完整内容与联系方式。",
    },
    feedback: {
      kind: "主菜单功能",
      icon: "📝",
      title: "问题与建议",
      text: "把故障、体验问题或功能建议提交成带编号的工单，后续处理进度也会回到这张工单里。",
    },
    profile: {
      kind: "主菜单功能",
      icon: "🆔",
      title: "个人中心",
      text: "集中查看 XPID、等级、PAT 标记、金币、游戏数据和个人资料卡等账号信息。",
    },
    cert: {
      kind: "主菜单功能",
      icon: "🏅",
      title: "等级认证",
      text: "提交等级认证材料，由 XrayPapa 审核；通过后会提升账号等级并解锁对应游戏。",
    },
    support: {
      kind: "主菜单功能",
      icon: "❤️",
      title: "支持赏赞",
      text: "记录玩家主动提供的支持。首次支持会获得永恒者 PAT 身份，后续支持也会作为独立记录留存。",
    },
    join: {
      kind: "主菜单功能",
      icon: "🔗",
      title: "加入游戏总群",
      text: "通过 Bot 提交加入主群申请，符合等级条件后进入社区话题，参与公开报名、投票和群内互动。",
    },
  };

  let particleFrame = 0;
  let particles = [];
  let particleWidth = 0;
  let particleHeight = 0;
  let particleDpr = 1;

  let brandPhase = "pat";
  let brandEggActive = false;
  let brandEggTimer = 0;
  let phaseTimers = [];
  let featurePauseTimer = 0;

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

  function applyBrandPhase() {
    if (!emblemStage || !emblemCaption) return;
    if (brandEggActive) {
      emblemStage.dataset.phase = "name";
      emblemCaption.textContent = "你点亮了 PAT 星徽";
      return;
    }

    const textByPhase = {
      pat: "PAT 永恒者品牌徽章",
      turning: "PAT 徽章正在旋转换面",
      name: "XrayPapa · 社区创始人",
      returning: "XrayPapa 正在回到 PAT 徽章",
    };
    emblemStage.dataset.phase = brandPhase === "name" ? "name" : "pat";
    emblemCaption.textContent = textByPhase[brandPhase] || textByPhase.pat;
  }

  function setBrandPhase(phase) {
    brandPhase = phase;
    applyBrandPhase();
  }

  function clearPhaseTimers() {
    phaseTimers.forEach((timer) => window.clearTimeout(timer));
    phaseTimers = [];
  }

  function queueBrandCycle() {
    clearPhaseTimers();
    setBrandPhase("pat");
    phaseTimers.push(
      window.setTimeout(() => setBrandPhase("turning"), 1320),
      window.setTimeout(() => setBrandPhase("name"), 3740),
      window.setTimeout(() => setBrandPhase("returning"), 7350),
      window.setTimeout(() => setBrandPhase("pat"), 9720)
    );
  }

  function createStarBurst() {
    if (!emblemBurst || reducedMotion) return;
    emblemBurst.replaceChildren();
    const glyphs = ["✦", "✧", "✪"];
    const count = 15;
    for (let index = 0; index < count; index += 1) {
      const star = document.createElement("span");
      const angle = (Math.PI * 2 * index) / count + (Math.random() - 0.5) * 0.22;
      const distance = 76 + Math.random() * 58;
      star.className = "star-fragment";
      star.textContent = glyphs[index % glyphs.length];
      star.style.setProperty("--x", `${Math.cos(angle) * distance}px`);
      star.style.setProperty("--y", `${Math.sin(angle) * distance}px`);
      star.style.setProperty("--r", `${Math.round(80 + Math.random() * 220)}deg`);
      star.style.setProperty("--size", `${10 + Math.round(Math.random() * 8)}px`);
      emblemBurst.appendChild(star);
    }
    window.setTimeout(() => emblemBurst.replaceChildren(), 1100);
  }

  function triggerPatEasterEgg() {
    if (!emblemStage || !emblemCaption) return;
    window.clearTimeout(brandEggTimer);
    brandEggActive = true;
    emblemStage.classList.remove("is-pat-egg");
    void emblemStage.offsetWidth;
    emblemStage.classList.add("is-pat-egg");
    createStarBurst();
    applyBrandPhase();
    brandEggTimer = window.setTimeout(() => {
      brandEggActive = false;
      emblemStage.classList.remove("is-pat-egg");
      applyBrandPhase();
    }, 2500);
  }

  function initializeEmblem() {
    if (!emblemStage) return;
    const settleDelay = reducedMotion ? 20 : 2660;
    window.setTimeout(() => {
      emblemStage.classList.add("is-settled");
    }, settleDelay);

    if (!reducedMotion && emblemFlipper) {
      const startCycleForAnimation = (event) => {
        if (event.animationName !== "badgeLifecycle") return;
        queueBrandCycle();
      };
      emblemFlipper.addEventListener("animationstart", startCycleForAnimation);
      emblemFlipper.addEventListener("animationiteration", startCycleForAnimation);
    }
  }

  function showFeature(key, sourceButton) {
    const item = featureData[key];
    if (!item || !featureTrack || !featureBrief) return;

    featureTrack.querySelectorAll(".feature-tag").forEach((button) => {
      const active = button.dataset.feature === key;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });

    featureBriefIcon.textContent = item.icon;
    featureBriefKind.textContent = item.kind;
    featureBriefTitle.textContent = item.title;
    featureBriefText.textContent = item.text;
    featureBrief.classList.remove("is-changing");
    void featureBrief.offsetWidth;
    featureBrief.classList.add("is-changing");

    featureTrack.classList.add("is-manual-pause");
    window.clearTimeout(featurePauseTimer);
    featurePauseTimer = window.setTimeout(() => {
      featureTrack.classList.remove("is-manual-pause");
    }, 5500);

    if (sourceButton && sourceButton.dataset.egg === "pat") {
      triggerPatEasterEgg();
    }
  }

  function initializeFeatureTrack() {
    if (!featureTrack || !featureBrief) return;
    const firstSet = featureTrack.querySelector(".feature-set");
    if (!firstSet) return;

    const duplicateSet = firstSet.cloneNode(true);
    duplicateSet.setAttribute("aria-hidden", "true");
    duplicateSet.querySelectorAll("button").forEach((button) => {
      button.tabIndex = -1;
      button.setAttribute("aria-pressed", "false");
    });
    featureTrack.appendChild(duplicateSet);

    featureTrack.addEventListener("click", (event) => {
      const button = event.target.closest(".feature-tag");
      if (!button) return;
      showFeature(button.dataset.feature, button);
    });

    firstSet.querySelectorAll(".feature-tag").forEach((button) => {
      button.setAttribute("aria-pressed", button.dataset.feature === "game-list" ? "true" : "false");
      if (button.dataset.feature === "game-list") button.classList.add("is-active");
    });

    window.requestAnimationFrame(() => {
      featureTrack.classList.add("is-ready");
    });
  }

  function createParticles() {
    const area = particleWidth * particleHeight;
    const count = reducedMotion
      ? 34
      : Math.max(48, Math.min(96, Math.round(area / 7200)));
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
        radius: 0.45 + Math.random() * 1.7,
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
      { threshold: 0.14, rootMargin: "0px 0px -5% 0px" }
    );
    items.forEach((item) => observer.observe(item));
  }

  function initializeChapterDock() {
    const links = Array.from(document.querySelectorAll(".chapter-dock a[data-section]"));
    if (!links.length) return;
    const setActive = (sectionId) => {
      links.forEach((link) => {
        link.classList.toggle("is-active", link.dataset.section === sectionId);
      });
    };
    links.forEach((link) => {
      link.addEventListener("click", () => setActive(link.dataset.section));
    });

    if (!("IntersectionObserver" in window)) return;
    const visible = new Map();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          visible.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
        });
        let winner = "";
        let score = 0;
        visible.forEach((value, key) => {
          if (value > score) {
            score = value;
            winner = key;
          }
        });
        if (winner) setActive(winner);
      },
      { threshold: [0.1, 0.25, 0.5], rootMargin: "-18% 0px -44% 0px" }
    );
    ["home", "community", "universe", "pat"].forEach((id) => {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    });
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
  initializeFeatureTrack();
  startParticles();
  initializeReveal();
  initializeChapterDock();
  initializeNavigation();
})();
