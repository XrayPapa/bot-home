# XrayPapaGame · Main Mini App

蓝紫色移动端品牌主页，用作 `@XrayPapaGame_bot` 的 Main Mini App。页面按照手机竖屏设计，桌面端也保持同一套单列视图，最大宽度 520px。

## 文件

- `index.html`：单页品牌叙事与 PAT 矢量徽章
- `styles.css`：手机优先单列布局、金属徽章、标题动画、PAT 卡片与签名样式
- `main.js`：徽章周围粒子、手动 3D 翻转、平台链接、游戏轨道与全屏安全区

## 页面内容

- PAT 徽章与 `XrayPapaGame` 标题；
- Telegram 频道、Telegram Bot、X 账号联系标签；
- 当前 13 个开放游戏的名称循环，点击后确认并通过 `g_游戏键` 深链进入 Bot；
- 永恒者 PAT 说明；
- 作者 `XrayPapa`。

徽章正面为银色底板、黑色金属覆板与镂空五角星，并带有低强度蓝紫边框反光与星形扫光；背面为 `Patron <PAT>`、`永恒者` 和 `XrayPapa` 签名。徽章默认保持静止，点击时执行一次 3D 翻面并自动回正。周围粒子使用预渲染光斑以 30fps 绘制，并以约 14 秒为周期完成 `游离 → 粒子汇聚 → 实体 PAT 强化 3 秒 → 蓄能 → 碎成粒子爆散 → 回稳` 动画；离开视口或翻转徽章时自动暂停。

不读取玩家身份、不显示实时统计、不使用 CloudStorage、不调用 `sendData()`。

## 部署

通过 GitHub Pages 从 `main` 分支根目录发布：

```text
https://xraypapa.github.io/bot-home/
```

随后在 BotFather 中将 Main Mini App 指向该地址。`bot-zwjs` 继续保持为“牛牛的自我救赎”游戏地址。
