# XrayPapaGame · Main Mini App

蓝紫色移动端品牌主页，用作 `@XrayPapaGame_bot` 的 Main Mini App。页面按照手机竖屏设计，桌面端也保持同一套单列视图，最大宽度 520px。

## 文件

- `index.html`：单页品牌叙事与 PAT 矢量徽章
- `styles.css`：手机优先单列布局、蓝紫星环、通透玻璃层次与状态样式
- `main.js`：手动徽章翻转、游戏与功能轨道、全屏安全区与返回 Bot

## 页面内容

- PAT 徽章与 `XrayPapaGame` 标题；
- Telegram 频道、Telegram Bot、X 账号联系标签；
- 当前 13 个开放游戏的名称循环；
- 永恒者 PAT 说明；
- 作者 `XrayPapa`。

徽章默认保持静止；点击徽章时，执行一次 3D 翻转到 `XrayPapa` 并自动回正。

不读取玩家身份、不显示实时统计、不使用 CloudStorage、不调用 `sendData()`。

## 部署

通过 GitHub Pages 从 `main` 分支根目录发布：

```text
https://xraypapa.github.io/bot-home/
```

随后在 BotFather 中将 Main Mini App 指向该地址。`bot-zwjs` 继续保持为“牛牛的自我救赎”游戏地址。
