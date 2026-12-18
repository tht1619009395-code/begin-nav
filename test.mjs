import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const pub = (name) => fileURLToPath(new URL(`./public/${name}`, import.meta.url));
const dataSource = await readFile(pub('data.js'), 'utf8');
const appSource = await readFile(pub('app.js'), 'utf8');
const html = await readFile(pub('index.html'), 'utf8');
const css = await readFile(pub('styles.css'), 'utf8');

const ctx = { window: {} };
vm.runInNewContext(dataSource, ctx);
const { BEGIN_CATEGORIES: categories, BEGIN_SEED: seed } = ctx.window;

assert.ok(Array.isArray(categories) && categories.length >= 5, 'categories 数量');
assert.ok(Array.isArray(seed) && seed.length >= 40, 'seed 数量');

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
  assert.ok(site.icon && !site.icon.includes('/'), `图标应为 emoji: ${site.id}`);
}

const referencedIds = [...appSource.matchAll(/\$\('([^']+)'\)/g)].map((m) => m[1]);
for (const id of new Set(referencedIds)) {
  assert.ok(html.includes(`id="${id}"`), `HTML 缺少 id="${id}"`);
}
for (const id of [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1])) {
  assert.equal(html.split(`id="${id}"`).length - 1, 1, `HTML id 重复: ${id}`);
}

const join = (cat) => seed.filter((s) => s.category === cat).length;
for (const cat of categories) {
  if (cat.id === 'favorites') continue;
  assert.ok(join(cat.id) > 0, `分类为空: ${cat.id}`);
}

assert.ok(css.includes('prefers-color-scheme') || css.includes('data-theme="dark"'), '缺少深色主题');
assert.ok(html.includes('lang="zh-CN"'), '缺少中文语言标记');
const appUrls = [...appSource.matchAll(/https?:\/\/[a-z0-9.-]+\.[a-z]{2,}/gi)].map((m) => m[0]);
for (const url of appUrls) {
  assert.ok(/^https:\/\/(github\.com|sign\.muririn\.cn)$/.test(url), `app.js 出现未预期的外链: ${url}`);
}

// 新版能力：命令面板、拖拽、图标系统、最近打开、主题分段控件、主题色
for (const needle of ['dialog-palette', 'palette-input', 'pointerdown', 'playFlip', 'iconMode', 'beginNav.recent', 'startViewTransition', 'applyAccent', 'accent-hue', 'hydrateIcons']) {
  assert.ok(appSource.includes(needle) || html.includes(needle), `缺少实现: ${needle}`);
}
for (const id of ['dialog-palette', 'palette-input', 'palette-list', 'recent-group', 'recent-grid', 'nav-top', 'theme-system', 'iconmode-mono', 'density-compact', 'accent-swatches', 'accent-hue', 'accent-random']) {
  assert.ok(html.includes(`id="${id}"`), `HTML 缺少 id="${id}"`);
}
for (const cls of ['.palette', '.drag-ghost', '.icon--mono', '.is-compact', '.seg', '.to-top', '.swatch', '.hue']) {
  assert.ok(css.includes(cls), `样式缺少 ${cls}`);
}

// 每个静态选项都要有图标：HTML 里出现的 data-icon 必须在 ICONS 表里存在
const iconNames = new Set([...appSource.matchAll(/^\s{4}([a-zA-Z]+):\s*'</gm)].map((m) => m[1]));
const usedIcons = [...html.matchAll(/data-icon="([a-zA-Z]+)"/g)].map((m) => m[1]);
assert.ok(usedIcons.length >= 40, `HTML 里的图标占位太少: ${usedIcons.length}`);
for (const name of new Set(usedIcons)) {
  assert.ok(iconNames.has(name), `ICONS 表缺少图标: ${name}`);
}
assert.ok(appSource.includes('CATEGORY_ICONS'), '分类缺少图标映射');

// 配色：强调色必须是可切换旋钮，且状态色不跟随主题
assert.ok(css.includes('--accent-h') && css.includes('oklch('), '缺少可切换强调色变量');
assert.ok(css.includes('--danger'), '缺少固定状态色');
assert.ok(!css.includes('#faf8f3') && !css.includes('#b23a26'), '旧的暖黄纸墨配色未清理');
assert.ok(!css.includes('mix-blend-mode: multiply'), '纸纹噪点未清理');
assert.ok(!/https?:\/\/[^'"`\s]*favicon/i.test(appSource) || appSource.includes('${host}'), 'favicon 只能按站点域名拼接');

console.log(`PASS  data: ${seed.length} 条 / ${categories.length} 个分类`);
console.log(`PASS  html: ${new Set(referencedIds).size} 个脚本引用 id 全部存在`);
console.log(`PASS  icons: HTML 使用 ${new Set(usedIcons).size} 种图标 / ICONS 表共 ${iconNames.size} 个`);
console.log('PASS  新版能力（命令面板 / 拖拽 / 图标系统 / 最近打开 / 主题色）已覆盖');
console.log('PASS  静态自检通过');
