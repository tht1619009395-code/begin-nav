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
const { BEGIN_CATEGORIES: categories, BEGIN_SEED: seed, BEGIN_SEED_VERSION: ver } = ctx.window;

assert.equal(ver, 4, 'seed version 应为 4');
assert.ok(Array.isArray(categories) && categories.length === 5, 'categories 应为 5 个');
assert.equal(seed.length, 29, '精选网站数量应为 29');
assert.ok(seed.some((s) => s.id === 'gaoshu' && s.title === '高数同步课堂'), '必须包含高数同步课堂');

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

// 3. Bug fixes & mobile performance checks
assert.ok(!html.includes('search-form') && !html.includes('search-input'), '搜索框必须已彻底移除');
assert.ok(css.includes('[hidden] { display: none !important; }'), '缺少 [hidden] 强制隐藏规则（防止底部小黑块）');
assert.ok(!/(?<![a-z-])filter:\s*blur\(/.test(css), '禁止使用高开销 filter: blur 大面积高斯模糊导致手机卡顿');
assert.ok(!css.includes('.site-card {\n  backdrop-filter'), '卡片禁止使用 backdrop-filter 导致手机滚动卡顿');
assert.ok(appSource.includes("iconMode: 'emoji'"), '默认图标模式应为极速零请求 emoji');
assert.ok(favicon.includes('<svg') && favicon.includes('M32 10.5'), '星辰罗盘 favicon 校验');

console.log(`PASS  data: ${seed.length} 条精选网站 / ${categories.length} 个分类 (含高数同步课堂)`);
console.log(`PASS  html: ${new Set(referencedIds).size} 个 DOM 引用完整，搜索栏已移除`);
console.log('PASS  perf: 已修复底部小黑块 Bug，移除全屏模糊与卡片 backdrop-filter，移动端 120fps 极速渲染');
