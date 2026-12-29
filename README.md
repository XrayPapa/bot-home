# XrayPapaGame · Main Mini App

蓝紫色品牌展示页，用作 `@XrayPapaGame_bot` 的 Main Mini App。

## 文件

- `index.html`：单页品牌叙事与 PAT 矢量徽章
- `styles.css`：蓝紫星环、粒子背景、响应式布局与动效
- `main.js`：开场徽章动画、Canvas 星尘、全屏安全区与返回 Bot

## 页面内容

- XrayPapaGame 主品牌；
- 社区介绍；
- XPID、原创游戏、PAT 三大支柱；
- XrayPapaGame 游戏宇宙；
- 永恒者 PAT 说明；
- 返回 `@XrayPapaGame_bot` 入口。

不读取玩家身份、不显示实时统计、不使用 CloudStorage、不调用 `sendData()`。

## 部署

通过 GitHub Pages 从 `main` 分支根目录发布：

```text
https://xraypapa.github.io/bot-home/
```

随后在 BotFather 中将 Main Mini App 指向该地址。`bot-zwjs` 继续保持为“牛牛的自我救赎”游戏地址。
