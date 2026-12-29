(function () {
  "use strict";

  const tg = window.Telegram && window.Telegram.WebApp
    ? window.Telegram.WebApp
    : null;
  const inTelegram = Boolean(tg && tg.platform && tg.platform !== "unknown");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const emblemStage = document.getElementById("emblemStage");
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
      text: "查看当前已开放的游戏，并按照等级和状态进入对应玩法。",
    },
    bounty: {
      kind: "游戏",
      icon: "🏛️",
      title: "赏金公会",
      text: "接取委托、提交视频证明，验收后结算金币；也可以托管金币发布委托。",
    },
    niumiu: {
      kind: "游戏",
      icon: "🐮",
      title: "牛牛的自我救赎",
      text: "49 格单人棋盘。抽取任务并完成目标，直到两条对角线全部走完。",
    },
    court: {
      kind: "游戏",
      icon: "⚖️",
      title: "羞耻法庭",
      text: "提交自首状，由常务庭长立案，合议庭提出惩戒，主群玩家公开投票。",
    },
    prison: {
      kind: "游戏",
      icon: "🔒",
      title: "囚徒困境",
      text: "佩戴贞操锁每日打卡，审核通过后积累赛季积分并解锁专属欣赏群。",
    },
    puppy: {
      kind: "游戏",
      icon: "🎴",
      title: "狗姿认证",
      text: "抽取不同稀有度的姿势，完成拍摄并制成个人卡片，补全狗姿图鉴。",
    },
    jbti: {
      kind: "游戏",
      icon: "🧬",
      title: "性癖鉴定",
      text: "用 12 个性癖板块逐题作答，生成类型码、称号与稀有度。",
    },
    shudong: {
      kind: "游戏",
      icon: "🌳",
      title: "骚狗树洞",
      text: "以匿名编号发布文字或图片，内容会不带玩家身份地挂在树洞里。",
    },
    sush: {
      kind: "游戏",
      icon: "⚡",
      title: "速射竞技",
      text: "按验证码拍摄一镜到底的挑战视频，Bot 计算用时并更新榜单。",
    },
    roll: {
      kind: "游戏",
      icon: "🎲",
      title: "骰子游戏",
      text: "单人猜测骰子点数，猜中积累恩宠，猜错完成当轮挑战。",
    },
    rollpvp: {
      kind: "游戏",
      icon: "⚔️",
      title: "骰子对战",
      text: "与随机对手或指定玩家一对一比拼，结束对局并结算排位积分。",
    },
    jielong: {
      kind: "游戏",
      icon: "🔗",
      title: "任务接龙",
      text: "五名玩家依次续写同一份任务，再依照最终文本提交视频证明。",
    },
    dang: {
      kind: "游戏",
      icon: "📁",
      title: "骚狗档案",
      text: "按身份、测量、自述、体态和狗姿等板块建立个人留档。",
    },
    cp: {
      kind: "游戏",
      icon: "🎫",
      title: "高潮彩票",
      text: "每周锁定七个号码，由 Bot 开奖并生成个人高潮日历。",
    },
    pager: {
      kind: "主菜单功能",
      icon: "📻",
      title: "寻呼电台",
      text: "输入对方 XPID 和留言，经审核备份后发送呼叫信。",
    },
    feedback: {
      kind: "主菜单功能",
      icon: "📝",
      title: "问题与建议",
      text: "将故障、体验问题或功能建议提交成带编号的工单并查看进度。",
    },
    profile: {
      kind: "主菜单功能",
      icon: "🆔",
      title: "个人中心",
      text: "查看 XPID、等级、PAT 标记、金币、游戏数据与个人资料卡。",
    },
    cert: {
      kind: "主菜单功能",
      icon: "🏅",
      title: "等级认证",
      text: "提交认证材料，通过后提升账号等级并解锁对应游戏。",
    },
    support: {
      kind: "主菜单功能",
      icon: "✪",
      title: "支持赏赞",
      text: "首次支持会获得永恒者 PAT 身份，后续支持也会作为独立记录留存。",
    },
    join: {
      kind: "主菜单功能",
      icon: "↗",
      title: "加入游戏总群",
      text: "通过 Bot 申请进入主群，参与公开报名、投票和群内互动。",
    },
  };

  let emblemBusy = false;
  let emblemOpenTimer = 0;
  let emblemCloseTimer = 0;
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
    }, 5200);

    if (sourceButton && sourceButton.dataset.egg === "pat") {
      turnEmblemOnce();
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
    });
    featureTrack.appendChild(duplicateSet);

    featureTrack.addEventListener("click", (event) => {
      const button = event.target.closest(".feature-tag");
      if (!button) return;
      showFeature(button.dataset.feature, button);
    });

    firstSet.querySelectorAll(".feature-tag").forEach((button) => {
      const active = button.dataset.feature === "game-list";
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });

    window.requestAnimationFrame(() => {
      featureTrack.classList.add("is-ready");
    });
  }

  function initializeEmblem() {
    if (!emblemStage) return;
    emblemStage.addEventListener("click", turnEmblemOnce);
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
  initializeReveal();
  initializeChapterDock();
  initializeNavigation();
})();
