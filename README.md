# begin · 导航 (`begin.muririn.cn`)

部署在 [begin.muririn.cn](https://begin.muririn.cn/) 的现代极简玻璃质感新标签页与同济校园常用网址导航，纯静态原生 HTML / CSS / JS 编写，零依赖、零追踪、秒开响应。

## 亮点特性

- **全新星辰罗盘网站图标**：蓝青渐变液态玻璃方圆底 + 四芒星罗盘矢量 Favicon，适配浅色/深色标签栏与主屏图标。
- **全能聚合搜索框**：默认实时筛选并高亮站内所有网址；一键或按 `Tab` 切换 **Bing / Google / 百度 / GitHub / Bilibili** 联网搜索。
- **更直观的交互体验**：
  - 顶部生态直达（导航 / [Canvas 签到](https://sign.muririn.cn/) / [同济绳网 App](https://github.com/tht1619009395-code/TongJiDaily)）
  - 卡片悬停直接点 ⭐ 收藏或 ✎ 编辑，开启「整理模式」可拖拽自由排序，删除支持 5 秒内一键撤销
  - 支持新建与删除自定义分类、自动记录最近访问的 8 个网站
  - 支持 `Ctrl / ⌘ + K` 命令面板与 `/` 快捷聚焦搜索
- **多主题与本地备份**：浅色 / 深色 / 跟随系统 + 6 种主题强调色 + 3 种图标风格（智能图标 / Emoji / 字母徽标）+ 紧凑密度切换；全部数据本地存储，支持 JSON 一键导出与导入。

## 本地预览与校验

```bash
npm run check   # 语法检查
npm test        # 数据与 DOM 引用校验
npm start       # http://localhost:38090/
```

## 部署

纯静态目录为 `public/`，推送 `main` 分支后 EdgeOne Pages 自动构建部署至 `begin.muririn.cn`。
