# begin · 导航

部署在 [begin.muririn.cn](https://begin.muririn.cn/) 的纯静态网址导航页，交互参考 [tongji.studio](https://tongji.studio/) 的编辑排版风格导航，用原生 HTML / CSS / JS 重写，无依赖、无后端、无第三方请求。

## 功能

- 分类导航：我的收藏 / 学校官网 / 课程常用 / 实用工具 / 正版申请，点击分类胶囊直达
- 收藏夹：新建、改名、换图标、删除（可撤销）
- 条目管理：添加、编辑、删除条目，添加时选择收藏夹与分类，支持右键或 `⋯` 菜单、上移 / 下移
- 拖动排序：鼠标拖动卡片排序，拖到别的分类即改分类
- 筛选：顶部搜索框实时过滤（按 `/` 聚焦，`Esc` 清空）
- 外观设置：简洁模式、显示图标 / 描述 / 描边、卡片宽度、间距、分类排序；浅色 / 深色 / 跟随系统
- 数据：localStorage 本地保存、JSON 导出 / 导入、恢复初始数据
- 初始条目同步：默认收藏夹里的初始条目随站点数据自动增补，用户改过 / 删过的保留用户版本
- 响应式布局与键盘可达性（`Alt` + 方向键移动卡片、`Esc` 关闭菜单）

## 本地运行

```bash
node server.mjs      # http://localhost:38090/
npm test             # 静态自检
```

## 部署

纯静态文件在 `public/`，EdgeOne Pages 输出目录填 `public` 即可。仓库关联后每次推送 `main` 自动部署。

## 目录

```
public/
  index.html      页面骨架、对话框
  styles.css      主题变量与全部样式
  app.js          状态、渲染与交互
  data.js         分类与初始条目
  favicon.svg
server.mjs        本地静态服务（仅开发用）
test.mjs          数据与引用自检
```
