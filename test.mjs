import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const pub = (name) => fileURLToPath(new URL(`./public/${name}`, import.meta.url));
const dataSource = await readFile(pub('data.js'), 'utf8');
const appSource = await readFile(pub('app.js'), 'utf8');
const html = await readFile(pub('index.html'), 'utf8');
const css = await readFile(pub('styles.css'), 'utf8');
const favicon = await readFile(pub('favicon.svg'), 'utf8');

// 1. Seed data validation
const ctx = { window: {} };
vm.runInNewContext(dataSource, ctx);
const { BEGIN_CATEGORIES: categories, BEGIN_SEED: seed } = ctx.window;

assert.ok(Array.isArray(categories) && categories.length >= 5, 'categories 数量异常');
assert.ok(Array.isArray(seed) && seed.length >= 40, 'seed 数量异常');

const ids = new Set();
const catIds = new Set(categories.map((c) => c.id));
for (const site of seed) {
  assert.ok(!ids.has(site.id), `重复 id: ${site.id}`);
  ids.add(site.id);
  assert.ok(site.title && site.title.length <= 60, `标题异常: ${site.id}`);
  assert.ok(site.description && site.description.length <= 60, `描述异常: ${site.id}`);
  assert.ok(catIds.has(site.category) && site.category !== 'favorites', `分类异常: ${site.id}`);
  const url = new URL(site.url);
  assert.ok(url.protocol === 'http:' || url.protocol === 'https:', `协议异常: ${site.id}`);
}

// 2. HTML ID integrity check
const referencedIds = [...appSource.matchAll(/\$\('([^']+)'\)/g)].map((m) => m[1]);
for (const id of new Set(referencedIds)) {
  assert.ok(html.includes(`id="${id}"`), `HTML 缺少 id="${id}"`);
}
for (const id of [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1])) {
  assert.equal(html.split(`id="${id}"`).length - 1, 1, `HTML id 重复: ${id}`);
}

// 3. Favicon & UI feature coverage
assert.ok(favicon.includes('<svg') && favicon.includes('linearGradient') && favicon.includes('M32 10.5'), '新星辰罗盘 favicon 缺失');
assert.ok(html.includes('lang="zh-CN"') && html.includes('/favicon.svg'), 'HTML 基础元信息缺失');
assert.ok(css.includes('[data-theme="dark"]') && css.includes('backdrop-filter'), '缺少深色主题与玻璃质感样式');
for (const token of ['SEARCH_ENGINES', 'dialog-palette', 'dialog-settings', 'dialog-site', 'dialog-category', 'exportBackup', 'reorderSite']) {
  assert.ok(appSource.includes(token) || html.includes(token), `缺少核心能力: ${token}`);
}

console.log(`PASS  data: ${seed.length} 条精选网站 / ${categories.length} 个默认分类`);
console.log(`PASS  html: ${new Set(referencedIds).size} 个 DOM 引用全部存在且无重复 ID`);
console.log('PASS  favicon: 新版星辰罗盘矢量图标与现代玻璃 UI 校验通过');
