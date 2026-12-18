(() => {
  'use strict';

  /* ====================================================================
     常量与图标
     ==================================================================== */

  const CATEGORIES = window.BEGIN_CATEGORIES || [];
  const SEED = window.BEGIN_SEED || [];
  const CATEGORY_IDS = CATEGORIES.map((c) => c.id);
  const DEFAULT_FOLDER = 'default';
  const KEYS = {
    folders: 'beginNav.folders',
    active: 'beginNav.activeFolder',
    prefs: 'beginNav.prefs',
    seed: 'beginNav.seed',
    theme: 'beginNav.theme',
    recent: 'beginNav.recent'
  };
  const SEED_MAP = new Map(SEED.map((s) => [s.id, s]));
  const RECENT_MAX = 8;
  const sig = (s) => JSON.stringify([s.title, s.description, s.url, s.icon, s.category]);

  // 线性图标：统一 20×20 网格、1.6 描边；每个选项、按钮、分类都有对应图标
  const ICONS = {
    // 通用动作
    open: '<path d="M8 4.5H5.6A1.6 1.6 0 0 0 4 6.1v8.3A1.6 1.6 0 0 0 5.6 16h8.3a1.6 1.6 0 0 0 1.6-1.6V12"/><path d="M11.5 3.5h5v5"/><path d="M16.5 3.5 9.6 10.4"/>',
    edit: '<path d="M4 15.9 4.9 12.5 12.6 4.8a1.7 1.7 0 0 1 2.4 2.4L7.3 14.9z"/><path d="M11.4 6l2.4 2.4"/>',
    up: '<path d="M10 15.5v-11"/><path d="M5.5 9 10 4.5 14.5 9"/>',
    down: '<path d="M10 4.5v11"/><path d="M5.5 11 10 15.5 14.5 11"/>',
    trash: '<path d="M4.5 6h11"/><path d="M8 6V4.7c0-.7.5-1.2 1.2-1.2h1.6c.7 0 1.2.5 1.2 1.2V6"/><path d="M6.3 6l.6 8.9c.05.7.6 1.1 1.2 1.1h3.8c.6 0 1.15-.45 1.2-1.1L13.7 6"/>',
    copy: '<path d="M7.6 7.6V5.7c0-.7.5-1.2 1.2-1.2h6.5c.7 0 1.2.5 1.2 1.2v6.5c0 .7-.5 1.2-1.2 1.2h-1.9"/><rect x="3.5" y="7.6" width="9" height="9" rx="1.4"/>',
    plus: '<path d="M10 4.5v11"/><path d="M4.5 10h11"/>',
    x: '<path d="M5.5 5.5 14.5 14.5M14.5 5.5 5.5 14.5"/>',
    check: '<path d="M4.8 10.4 8.4 14l6.8-7.4"/>',
    more: '<path d="M5.6 10h.01M10 10h.01M14.4 10h.01" stroke-width="2.2"/>',
    search: '<circle cx="9" cy="9" r="5.5"/><path d="M13.4 13.4 17 17"/>',
    settings: '<path d="M3.5 6h6M13.5 6h3M3.5 14h3M10.5 14h6"/><circle cx="11.5" cy="6" r="2"/><circle cx="8.5" cy="14" r="2"/>',
    reset: '<path d="M4.2 10a5.8 5.8 0 1 0 1.9-4.3"/><path d="M3.6 3.6v3.6h3.6"/>',
    sparkle: '<path d="M10 3.4 11.3 7.6 15.5 8.9 11.3 10.2 10 14.4 8.7 10.2 4.5 8.9 8.7 7.6z"/><path d="M15.2 12.6v2.6M13.9 13.9h2.6"/>',
    dice: '<rect x="3.6" y="3.6" width="12.8" height="12.8" rx="2.6"/><path d="M7.2 7.2h.01M12.8 12.8h.01M10 10h.01" stroke-width="2"/>',
    info: '<circle cx="10" cy="10" r="6.6"/><path d="M10 9.2v4.2"/><path d="M10 6.6h.01" stroke-width="2"/>',
    keyboard: '<rect x="2.8" y="5.5" width="14.4" height="9" rx="1.6"/><path d="M5.8 8.6h.01M8.4 8.6h.01M11 8.6h.01M13.6 8.6h.01M6.6 11.6h6.8"/>',
    shield: '<path d="M10 3.4 4.4 5.4v4.4c0 3.4 2.3 6 5.6 6.8 3.3-.8 5.6-3.4 5.6-6.8V5.4z"/>',
    book: '<path d="M4 4.6c1.8-.8 3.9-.8 6 .4 2.1-1.2 4.2-1.2 6-.4v10.8c-1.8-.8-3.9-.8-6 .4-2.1-1.2-4.2-1.2-6-.4z"/><path d="M10 5v10.8"/>',
    code: '<path d="M7.2 6.4 3.6 10l3.6 3.6M12.8 6.4 16.4 10l-3.6 3.6"/>',
    compass: '<circle cx="10" cy="10" r="6.6"/><path d="M12.9 7.1 11.3 11.3 7.1 12.9 8.7 8.7z"/>',
    checkSquare: '<rect x="3.5" y="3.5" width="13" height="13" rx="2.2"/><path d="M7 10.2 9.2 12.4 13.2 7.8"/>',

    // 外观与配色
    palette: '<path d="M10 3.4c-3.6 0-6.6 2.9-6.6 6.6s3 6.6 6.6 6.6c.8 0 1.4-.6 1.4-1.4 0-.4-.1-.7-.4-1-.2-.3-.4-.6-.4-1 0-.8.6-1.4 1.4-1.4h1.5c2 0 3.6-1.6 3.6-3.6 0-3-2.9-4.8-7.1-4.8z"/><path d="M6.6 9.6h.01M9 6.8h.01M12.4 6.8h.01" stroke-width="2"/>',
    droplet: '<path d="M10 3.4c2.4 2.8 4 4.9 4 7a4 4 0 0 1-8 0c0-2.1 1.6-4.2 4-7z"/>',
    contrast: '<circle cx="10" cy="10" r="6.6"/><path d="M10 3.4v13.2a6.6 6.6 0 0 0 0-13.2z" fill="currentColor" stroke="none"/>',
    sun: '<circle cx="10" cy="10" r="3.4"/><path d="M10 2.6v2M10 15.4v2M2.6 10h2M15.4 10h2M4.8 4.8l1.4 1.4M13.8 13.8l1.4 1.4M4.8 15.2l1.4-1.4M13.8 6.2l1.4-1.4"/>',
    moon: '<path d="M15.4 12.2A5.9 5.9 0 0 1 7.8 4.6a6.1 6.1 0 1 0 7.6 7.6z"/>',
    monitor: '<rect x="3.5" y="4.5" width="13" height="9" rx="1.4"/><path d="M7.5 16.5h5M10 13.5v3"/>',

    // 布局与图标样式
    layout: '<rect x="3.4" y="4.4" width="13.2" height="11.2" rx="2"/><path d="M3.4 8.4h13.2"/>',
    grid: '<rect x="3.4" y="3.4" width="5.6" height="5.6" rx="1.4"/><rect x="11" y="3.4" width="5.6" height="5.6" rx="1.4"/><rect x="3.4" y="11" width="5.6" height="5.6" rx="1.4"/><rect x="11" y="11" width="5.6" height="5.6" rx="1.4"/>',
    layers: '<path d="M10 3.6 3.4 7 10 10.4 16.6 7z"/><path d="M3.4 10.4 10 13.8l6.6-3.4"/><path d="M3.4 13.4 10 16.8l6.6-3.4"/>',
    type: '<path d="M10 4.4 5.2 15.6M10 4.4l4.8 11.2M6.9 11.8h6.2"/>',
    smile: '<circle cx="10" cy="10" r="6.6"/><path d="M7.4 11.6c.7.9 1.6 1.4 2.6 1.4s1.9-.5 2.6-1.4"/><path d="M7.8 8.2h.01M12.2 8.2h.01" stroke-width="2"/>',
    globe: '<circle cx="10" cy="10" r="6.6"/><path d="M3.4 10h13.2"/><path d="M10 3.4c1.9 1.8 2.9 4.1 2.9 6.6s-1 4.8-2.9 6.6c-1.9-1.8-2.9-4.1-2.9-6.6s1-4.8 2.9-6.6z"/>',
    image: '<rect x="3.5" y="4.5" width="13" height="11" rx="1.6"/><circle cx="7.6" cy="8.4" r="1.1"/><path d="M4 14.5 8 11l2.8 2.4 1.9-1.5 3.3 2.6"/>',
    text: '<path d="M4 5.4h12M4 10h12M4 14.6h7"/>',
    border: '<rect x="3.6" y="3.6" width="12.8" height="12.8" rx="2.4" stroke-dasharray="2.4 2"/>',
    width: '<path d="M3.4 10h13.2"/><path d="M6.4 7.2 3.6 10l2.8 2.8M13.6 7.2l2.8 2.8-2.8 2.8"/>',
    spacing: '<rect x="3.2" y="4.6" width="5" height="10.8" rx="1.4"/><rect x="11.8" y="4.6" width="5" height="10.8" rx="1.4"/><path d="M10 6.6v6.8" stroke-dasharray="1.6 1.8"/>',
    sort: '<path d="M6.4 4.4v11.2M3.8 12.8l2.6 2.8 2.6-2.8"/><path d="M13.6 15.6V4.4M11 7.2l2.6-2.8 2.6 2.8"/>',
    clock: '<circle cx="10" cy="10" r="6"/><path d="M10 6.8V10l2.2 1.5"/>',
    star: '<path d="M10 3.6l1.9 3.9 4.3.6-3.1 3 .7 4.3-3.8-2-3.8 2 .7-4.3-3.1-3 4.3-.6z"/>',

    // 分类
    folder: '<path d="M3.5 6.4c0-.8.6-1.4 1.4-1.4h3.1l1.6 1.8h5.5c.8 0 1.4.6 1.4 1.4v6.4c0 .8-.6 1.4-1.4 1.4H4.9c-.8 0-1.4-.6-1.4-1.4z"/>',
    school: '<path d="M10 3.6 3.4 7l6.6 3.4L16.6 7z"/><path d="M5.6 8.6v4.6c0 1.2 2 2.2 4.4 2.2s4.4-1 4.4-2.2V8.6"/><path d="M16.6 7v4.4"/>',
    wrench: '<path d="M12.4 3.6a3.6 3.6 0 0 0-3.4 4.8l-5 5a1.6 1.6 0 0 0 2.3 2.3l5-5a3.6 3.6 0 0 0 4.8-3.4l-2.1 2.1-2.2-.6-.6-2.2z"/>',
    certificate: '<circle cx="10" cy="8.2" r="4.4"/><path d="M7.4 11.6 6.6 16.4 10 14.8l3.4 1.6-.8-4.8"/>',

    // 数据
    database: '<ellipse cx="10" cy="5.4" rx="5.8" ry="2.2"/><path d="M4.2 5.4v9.2c0 1.2 2.6 2.2 5.8 2.2s5.8-1 5.8-2.2V5.4"/><path d="M4.2 10c0 1.2 2.6 2.2 5.8 2.2s5.8-1 5.8-2.2"/>',
    download: '<path d="M10 3.8v8.6"/><path d="M6.4 9 10 12.6 13.6 9"/><path d="M4.5 15.8h11"/>',
    upload: '<path d="M10 13.4V4.6"/><path d="M6.4 8.2 10 4.6l3.6 3.6"/><path d="M4.4 15.8h11.2"/>'
  };

  // 分类图标：分类标题与直达标签共用
  const CATEGORY_ICONS = {
    favorites: 'star',
    official: 'school',
    course: 'book',
    tools: 'wrench',
    software: 'certificate'
  };

  // 主题色预设：h / c / l 直接喂给 oklch()，其余色阶全部派生。
  // 每个预设都校验过：sRGB 色域内 + 主按钮文字对比度 ≥ 4.5（琥珀用深色字）
  const ACCENTS = [
    { id: 'indigo', name: '靛蓝', h: 275, c: 0.17, l: 0.55 },   // #5863D3
    { id: 'blue', name: '海蓝', h: 250, c: 0.15, l: 0.55 },     // #0F74C5
    { id: 'sky', name: '天青', h: 215, c: 0.13, l: 0.52 },      // #007A97
    { id: 'teal', name: '青绿', h: 185, c: 0.1, l: 0.52 },      // #007B70
    { id: 'green', name: '翠绿', h: 152, c: 0.14, l: 0.55 },    // #108846
    { id: 'amber', name: '琥珀', h: 80, c: 0.14, l: 0.66 },     // #BE8700
    { id: 'orange', name: '橙', h: 50, c: 0.16, l: 0.55 },      // #B74D00
    { id: 'rose', name: '玫红', h: 350, c: 0.18, l: 0.56 },     // #BC3A83
    { id: 'violet', name: '紫罗兰', h: 295, c: 0.18, l: 0.55 }, // #7C54CD
    { id: 'graphite', name: '石墨', h: 250, c: 0.01, l: 0.42 }  // #494E52
  ];
  const DEFAULT_ACCENT = { h: 275, c: 0.17, l: 0.55 };

  // 徽标色相：从一组耐看的色相里按哈希取，避免随机撞进脏色
  const HUES = [6, 22, 38, 68, 142, 168, 190, 208, 228, 252, 282, 318, 342];

  /* ====================================================================
     基础工具
     ==================================================================== */

  const $ = (id) => {
    const node = document.getElementById(id);
    if (!node) throw new Error(`缺少元素 #${id}`);
    return node;
  };
  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const svg = (name, size = 16) => {
    const tpl = document.createElement('template');
    tpl.innerHTML = `<svg viewBox="0 0 20 20" width="${size}" height="${size}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${ICONS[name] || ''}</svg>`;
    return tpl.content.firstElementChild;
  };
  const ico = (name, size = 15) => {
    const wrap = el('i', 'ico');
    wrap.append(svg(name, size));
    return wrap;
  };
  // 静态 HTML 里用 <i class="ico" data-icon="name"> 占位，启动时统一换成 SVG
  function hydrateIcons(root = document) {
    root.querySelectorAll('i.ico[data-icon]').forEach((node) => {
      const size = Number(node.dataset.size) || 15;
      node.replaceChildren(svg(node.dataset.icon, size));
    });
  }
  const uid = () => (typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`);
  const clamp = (value, min, max, fallback) => (
    Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback
  );
  const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function normalizeUrl(input) {
    const t = String(input || '').trim();
    if (!t || /\s/.test(t)) return null;
    const candidate = /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(t) ? t : `https://${t}`;
    try {
      const url = new URL(candidate);
      if ((url.protocol !== 'http:' && url.protocol !== 'https:') || !url.hostname) return null;
      return url.href;
    } catch {
      return null;
    }
  }

  const hostOf = (url) => {
    try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return ''; }
  };
  const isLocalIconPath = (path) => /^\/[A-Za-z0-9._/-]+$/.test(path) && !path.includes('..');

  function hueOf(text) {
    let h = 2166136261;
    for (let i = 0; i < text.length; i += 1) {
      h ^= text.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return HUES[Math.abs(h) % HUES.length];
  }

  function monogram(title) {
    const text = String(title || '').trim();
    if (!text) return '·';
    const first = Array.from(text)[0];
    if (/[\u3400-\u9fff\uf900-\ufaff]/.test(first)) return first;
    const words = text.split(/[\s·\-_./]+/).filter(Boolean);
    if (words.length >= 2) return (Array.from(words[0])[0] + Array.from(words[1])[0]).toUpperCase();
    return first.toUpperCase();
  }

  /* ====================================================================
     数据读写
     ==================================================================== */

  function readJson(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  const defaultPrefs = () => ({
    compact: false,
    icons: true,
    desc: true,
    rule: true,
    recent: true,
    iconMode: 'mono',
    colWide: 15,
    colCompact: 9,
    gap: 0.6,
    groupOrder: 'default',
    accent: { ...DEFAULT_ACCENT }
  });

  function readAccent(value) {
    if (!value || typeof value !== 'object') return { ...DEFAULT_ACCENT };
    const num = (v, d) => (Number.isFinite(Number(v)) ? Number(v) : d);
    return {
      h: clamp(num(value.h, DEFAULT_ACCENT.h), 0, 360, DEFAULT_ACCENT.h),
      c: clamp(num(value.c, DEFAULT_ACCENT.c), 0, 0.26, DEFAULT_ACCENT.c),
      l: clamp(num(value.l, DEFAULT_ACCENT.l), 0.42, 0.72, DEFAULT_ACCENT.l)
    };
  }

  const emptySeed = () => ({ seen: {}, removed: [] });
  const initialFolders = () => [{
    id: DEFAULT_FOLDER,
    name: '默认收藏',
    icon: '★',
    sites: SEED.map((s) => ({ ...s }))
  }];

  function readPrefs(value) {
    const base = defaultPrefs();
    if (!value || typeof value !== 'object') return base;
    const bool = (key) => (typeof value[key] === 'boolean' ? value[key] : base[key]);
    const order = ['default', 'count', 'name'].includes(value.groupOrder) ? value.groupOrder : base.groupOrder;
    const iconMode = ['mono', 'emoji', 'favicon'].includes(value.iconMode) ? value.iconMode : base.iconMode;
    return {
      compact: bool('compact'),
      icons: bool('icons'),
      desc: bool('desc'),
      rule: bool('rule'),
      recent: bool('recent'),
      iconMode,
      colWide: clamp(Number(value.colWide), 7, 20, base.colWide),
      colCompact: clamp(Number(value.colCompact), 7, 20, base.colCompact),
      gap: clamp(Number(value.gap), 0, 1.5, base.gap),
      groupOrder: order,
      accent: readAccent(value.accent)
    };
  }

  function readSite(value) {
    if (!value || typeof value !== 'object') return null;
    if (typeof value.title !== 'string' || !value.title.trim() || typeof value.url !== 'string') return null;
    const url = normalizeUrl(value.url);
    if (!url) return null;
    let icon = typeof value.icon === 'string' ? value.icon.trim().slice(0, 120) : '';
    if (icon.includes('/') && !isLocalIconPath(icon)) icon = '';
    return {
      id: typeof value.id === 'string' && value.id ? value.id : uid(),
      title: value.title.trim().slice(0, 60),
      description: typeof value.description === 'string' ? value.description.trim().slice(0, 60) : '',
      url,
      icon,
      category: CATEGORY_IDS.includes(value.category) ? value.category : 'favorites'
    };
  }

  function readFolders(value) {
    if (!Array.isArray(value) || value.length === 0) return null;
    const out = [];
    const seen = new Set();
    for (const item of value) {
      if (!item || typeof item !== 'object') continue;
      if (typeof item.id !== 'string' || !item.id || seen.has(item.id)) continue;
      if (typeof item.name !== 'string' || !item.name.trim()) continue;
      seen.add(item.id);
      const sites = Array.isArray(item.sites) ? item.sites.map(readSite).filter(Boolean) : [];
      out.push({
        id: item.id,
        name: item.name.trim().slice(0, 20),
        icon: typeof item.icon === 'string' && item.icon.trim() ? item.icon.trim().slice(0, 4) : '📁',
        sites
      });
    }
    return out.some((f) => f.id === DEFAULT_FOLDER) ? out : null;
  }

  function readSeed(value) {
    if (!value || typeof value !== 'object') return null;
    if (!value.seen || typeof value.seen !== 'object' || Array.isArray(value.seen)) return null;
    const seen = {};
    for (const [k, v] of Object.entries(value.seen)) if (typeof v === 'string') seen[k] = v;
    return { seen, removed: Array.isArray(value.removed) ? value.removed.filter((v) => typeof v === 'string') : [] };
  }

  const readRecent = (value) => (Array.isArray(value)
    ? [...new Set(value.filter((v) => typeof v === 'string'))].slice(0, RECENT_MAX)
    : []);

  let folders = readFolders(readJson(KEYS.folders)) ?? initialFolders();
  let seedState = readSeed(readJson(KEYS.seed)) ?? emptySeed();
  let prefs = readPrefs(readJson(KEYS.prefs));
  let recent = readRecent(readJson(KEYS.recent));
  let activeId = (() => {
    try {
      const saved = localStorage.getItem(KEYS.active);
      return saved && folders.some((f) => f.id === saved) ? saved : DEFAULT_FOLDER;
    } catch {
      return DEFAULT_FOLDER;
    }
  })();
  let storageDenied = false;

  const activeFolder = () => folders.find((f) => f.id === activeId) ?? folders[0];
  const isDefaultFolder = (folder) => folder.id === DEFAULT_FOLDER;

  function findSite(id) {
    for (const folder of folders) {
      const index = folder.sites.findIndex((s) => s.id === id);
      if (index !== -1) return { folder, index };
    }
    return null;
  }

  const siteById = (id) => {
    const found = findSite(id);
    return found ? found.folder.sites[found.index] : null;
  };

  function save() {
    try {
      localStorage.setItem(KEYS.folders, JSON.stringify(folders));
      localStorage.setItem(KEYS.active, activeId);
      localStorage.setItem(KEYS.prefs, JSON.stringify(prefs));
      localStorage.setItem(KEYS.seed, JSON.stringify(seedState));
      localStorage.setItem(KEYS.recent, JSON.stringify(recent));
    } catch {
      if (!storageDenied) {
        storageDenied = true;
        showToast('浏览器拒绝写入本地存储，本次改动不会被保存。');
      }
    }
  }

  /* ---------- 初始条目同步 ---------- */

  function syncSeed() {
    const folder = folders.find((f) => f.id === DEFAULT_FOLDER);
    if (!folder) return 0;
    const pristine = Object.keys(seedState.seen).length === 0;
    const removed = new Set(seedState.removed);
    const present = new Set(folder.sites.map((s) => s.id));
    const elsewhere = new Set(
      folders.filter((f) => f.id !== DEFAULT_FOLDER).flatMap((f) => f.sites.map((s) => s.id))
    );
    const next = [];
    const nextSeen = {};
    let added = 0;

    for (const site of folder.sites) {
      const orig = SEED_MAP.get(site.id);
      if (!orig || site.category === 'favorites') {
        next.push(site);
        continue;
      }
      const untouched = pristine || seedState.seen[site.id] === sig(site);
      const result = untouched ? { ...orig } : site;
      next.push(result);
      nextSeen[site.id] = sig(orig);
    }

    for (let i = 0; i < SEED.length; i += 1) {
      const orig = SEED[i];
      if (present.has(orig.id) || removed.has(orig.id) || elsewhere.has(orig.id)) continue;
      let pos = 0;
      for (let j = i - 1; j >= 0; j -= 1) {
        const idx = next.findIndex((s) => s.id === SEED[j].id);
        if (idx !== -1) { pos = idx + 1; break; }
      }
      next.splice(pos, 0, { ...orig });
      present.add(orig.id);
      nextSeen[orig.id] = sig(orig);
      added += 1;
    }

    folder.sites = next;
    seedState = { seen: nextSeen, removed: [...removed].filter((id) => !present.has(id)) };
    return added;
  }

  /* ====================================================================
     DOM 引用
     ==================================================================== */

  const dom = {
    toolbar: $('nav-toolbar'),
    folders: $('nav-folders'),
    jumps: $('nav-jumps'),
    board: $('nav-board'),
    empty: $('nav-empty'),
    filter: $('nav-filter'),
    filterClear: $('nav-filter-clear'),
    filterKbd: $('nav-filter-kbd'),
    menu: $('nav-menu'),
    toast: $('nav-toast'),
    toastText: $('nav-toast-text'),
    toastUndo: $('nav-toast-undo'),
    toTop: $('nav-top'),
    greeting: $('hero-greeting'),
    clock: $('hero-clock'),
    date: $('hero-date'),
    recentGroup: $('recent-group'),
    recentGrid: $('recent-grid'),
    recentCount: $('recent-count'),
    recentClear: $('recent-clear'),
    dialogSite: $('dialog-site'),
    dialogSiteTitle: $('dialog-site-title'),
    formSite: $('form-site'),
    siteTitle: $('site-title'),
    siteUrl: $('site-url'),
    siteDesc: $('site-desc'),
    siteIcon: $('site-icon'),
    siteIconPreview: $('site-icon-preview'),
    siteFolder: $('site-folder'),
    siteCategoryField: $('site-category-field'),
    siteCategory: $('site-category'),
    siteError: $('site-error'),
    dialogFolder: $('dialog-folder'),
    dialogFolderTitle: $('dialog-folder-title'),
    formFolder: $('form-folder'),
    folderName: $('folder-name'),
    folderIcon: $('folder-icon'),
    folderIconPreview: $('folder-icon-preview'),
    folderError: $('folder-error'),
    dialogConfirm: $('dialog-confirm'),
    confirmTitle: $('confirm-title'),
    confirmBody: $('confirm-body'),
    confirmOk: $('confirm-ok'),
    dialogSettings: $('dialog-settings'),
    dialogPalette: $('dialog-palette'),
    paletteInput: $('palette-input'),
    paletteList: $('palette-list'),
    paletteEmpty: $('palette-empty'),
    prefIcons: $('pref-icons'),
    prefDesc: $('pref-desc'),
    prefRule: $('pref-rule'),
    prefRecent: $('pref-recent'),
    prefCol: $('pref-col'),
    prefColOut: $('pref-col-out'),
    prefGap: $('pref-gap'),
    prefGapOut: $('pref-gap-out'),
    prefGroup: $('pref-group'),
    prefReset: $('pref-reset'),
    accentSwatches: $('accent-swatches'),
    accentHue: $('accent-hue'),
    accentHueOut: $('accent-hue-out'),
    accentRandom: $('accent-random'),
    stats: $('nav-stats'),
    dataFile: $('data-file'),
    dataError: $('data-error')
  };

  /* ====================================================================
     提示条与确认框
     ==================================================================== */

  let toastTimer = 0;
  let toastOutTimer = 0;
  let toastUndo = null;

  function hideToast() {
    window.clearTimeout(toastTimer);
    window.clearTimeout(toastOutTimer);
    dom.toast.hidden = true;
    dom.toast.classList.remove('is-out');
    toastUndo = null;
  }

  function showToast(text, undo) {
    window.clearTimeout(toastTimer);
    window.clearTimeout(toastOutTimer);
    toastUndo = undo ?? null;
    dom.toastText.textContent = text;
    dom.toastUndo.hidden = !undo;
    const ms = undo ? 9000 : 4500;
    dom.toast.style.setProperty('--toast-ms', `${ms}ms`);
    dom.toast.classList.remove('is-out');
    dom.toast.hidden = false;
    // 重新触发入场与进度条动画
    dom.toast.style.animation = 'none';
    void dom.toast.offsetWidth;
    dom.toast.style.animation = '';
    const bar = dom.toast.querySelector('.toast-bar');
    if (bar) {
      bar.style.animation = 'none';
      void bar.offsetWidth;
      bar.style.animation = '';
    }
    toastTimer = window.setTimeout(() => {
      dom.toast.classList.add('is-out');
      toastOutTimer = window.setTimeout(hideToast, 240);
    }, ms);
  }

  dom.toastUndo.addEventListener('click', () => {
    const fn = toastUndo;
    hideToast();
    fn?.();
  });

  function confirmDialog(title, body, okLabel = '确定', iconName = 'info') {
    return new Promise((resolve) => {
      dom.confirmTitle.replaceChildren(ico(iconName, 16), document.createTextNode(title));
      dom.confirmBody.textContent = body;
      dom.confirmOk.replaceChildren(ico('check', 15), document.createTextNode(okLabel));
      const onClose = () => {
        dom.dialogConfirm.removeEventListener('close', onClose);
        resolve(dom.dialogConfirm.returnValue === 'ok');
      };
      dom.dialogConfirm.addEventListener('close', onClose);
      dom.dialogConfirm.returnValue = '';
      dom.dialogConfirm.showModal();
    });
  }

  const allDialogs = [dom.dialogSite, dom.dialogFolder, dom.dialogConfirm, dom.dialogSettings, dom.dialogPalette];
  allDialogs.forEach((dialog) => {
    dialog.querySelectorAll('[data-close]').forEach((btn) => {
      btn.addEventListener('click', () => dialog.close());
    });
    // 点遮罩关闭：只有点在对话框矩形之外才算
    dialog.addEventListener('pointerdown', (e) => {
      if (e.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const outside = e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom;
      if (outside) dialog.close();
    });
  });

  /* ====================================================================
     菜单
     ==================================================================== */

  let menuReturnFocus = null;

  function closeMenu(restoreFocus = true) {
    if (dom.menu.hidden) return;
    dom.menu.hidden = true;
    dom.menu.replaceChildren();
    document.querySelectorAll('.more.menu-open').forEach((node) => node.classList.remove('menu-open'));
    if (restoreFocus) menuReturnFocus?.focus?.();
    menuReturnFocus = null;
  }

  function openMenu(x, y, items, returnFocus) {
    menuReturnFocus = returnFocus ?? null;
    dom.menu.replaceChildren();
    for (const item of items) {
      if (item.separator) dom.menu.append(document.createElement('hr'));
      const btn = el('button');
      btn.type = 'button';
      btn.setAttribute('role', 'menuitem');
      if (item.danger) btn.classList.add('is-danger');
      if (item.icon) {
        const iconWrap = el('span', 'menu-icon');
        iconWrap.append(svg(item.icon, 15));
        btn.append(iconWrap);
      }
      btn.append(el('span', 'menu-label', item.label));
      btn.addEventListener('click', () => {
        closeMenu(false);
        item.run();
      });
      dom.menu.append(btn);
    }
    dom.menu.hidden = false;
    dom.menu.style.left = '0px';
    dom.menu.style.top = '0px';
    const rect = dom.menu.getBoundingClientRect();
    const left = Math.min(Math.max(8, x), window.innerWidth - rect.width - 8);
    const top = Math.min(Math.max(8, y), window.innerHeight - rect.height - 8);
    dom.menu.style.left = `${left}px`;
    dom.menu.style.top = `${top}px`;
    dom.menu.style.setProperty('--menu-origin', `${y > window.innerHeight - rect.height - 8 ? 'bottom' : 'top'} ${x > window.innerWidth - rect.width - 8 ? 'right' : 'left'}`);
    if (returnFocus?.classList.contains('more')) returnFocus.classList.add('menu-open');
    dom.menu.querySelector('button')?.focus();
  }

  document.addEventListener('pointerdown', (e) => {
    if (!dom.menu.hidden && !dom.menu.contains(e.target)) closeMenu(false);
  });

  dom.menu.addEventListener('keydown', (e) => {
    const buttons = [...dom.menu.querySelectorAll('button')];
    const current = buttons.indexOf(document.activeElement);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const next = (current + (e.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length;
      buttons[next]?.focus();
    }
  });

  /* ====================================================================
     图标渲染
     ==================================================================== */

  function paintMono(span, site) {
    span.className = 'icon icon--mono';
    span.replaceChildren();
    span.style.setProperty('--tile-h', String(hueOf(site.url || site.title)));
    span.textContent = monogram(site.title);
  }

  function paintImage(span, src, site) {
    span.className = 'icon icon--favicon';
    span.replaceChildren();
    const img = document.createElement('img');
    img.src = src;
    img.alt = '';
    img.width = 32;
    img.height = 32;
    img.loading = 'lazy';
    img.decoding = 'async';
    img.draggable = false;
    img.referrerPolicy = 'no-referrer';
    img.addEventListener('error', () => paintMono(span, site), { once: true });
    span.append(img);
  }

  function buildIcon(site, mode = prefs.iconMode) {
    const span = el('span', 'icon');
    span.setAttribute('aria-hidden', 'true');
    const raw = String(site.icon || '').trim();
    if (raw.includes('/')) {
      if (isLocalIconPath(raw)) paintImage(span, raw, site);
      else paintMono(span, site);
      return span;
    }
    if (mode === 'emoji' && raw) {
      span.classList.add('icon--emoji');
      span.textContent = raw;
      return span;
    }
    if (mode === 'favicon') {
      const host = hostOf(site.url);
      if (host) {
        paintImage(span, `https://${host}/favicon.ico`, site);
        return span;
      }
    }
    paintMono(span, site);
    return span;
  }

  /* ====================================================================
     渲染：卡片
     ==================================================================== */

  function openSite(site) {
    window.open(site.url, '_blank', 'noopener,noreferrer');
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.cssText = 'position:fixed;top:-100px;opacity:0';
      document.body.append(area);
      area.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch { ok = false; }
      area.remove();
      return ok;
    }
  }

  function siteMenu(site) {
    return [
      { label: '打开', icon: 'open', run: () => openSite(site) },
      {
        label: '复制网址',
        icon: 'copy',
        run: async () => {
          const ok = await copyText(site.url);
          showToast(ok ? `已复制 ${hostOf(site.url)}` : '复制失败，浏览器不允许访问剪贴板。');
        }
      },
      { label: '编辑', icon: 'edit', run: () => openSiteDialog(site), separator: true },
      { label: '上移', icon: 'up', run: () => moveSite(site.id, -1, true) },
      { label: '下移', icon: 'down', run: () => moveSite(site.id, 1, true) },
      { label: '删除', icon: 'trash', run: () => deleteSite(site.id), danger: true, separator: true }
    ];
  }

  function buildCell(site, index = 0) {
    const li = el('li', 'cell');
    li.dataset.id = site.id;
    li.dataset.category = site.category;
    li.site = site;
    li.style.setProperty('--cell-i', String(Math.min(index, 14)));

    const link = document.createElement('a');
    link.href = site.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.draggable = false;
    link.append(buildIcon(site));

    const text = el('span', 'cell-text');
    const name = el('span', 'site-name', site.title);
    const desc = el('span', site.description ? 'site-desc' : 'site-desc site-desc--host',
      site.description || hostOf(site.url));
    text.append(name, desc);
    link.append(text);
    li.nameNode = name;
    li.descNode = desc;

    link.addEventListener('keydown', (e) => {
      if (!e.altKey) return;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        moveSite(site.id, -1, true);
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        moveSite(site.id, 1, true);
      }
    });

    const more = el('button', 'more');
    more.type = 'button';
    more.setAttribute('aria-label', `管理 ${site.title}`);
    more.setAttribute('aria-haspopup', 'menu');
    more.append(svg('more', 16));
    more.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const rect = more.getBoundingClientRect();
      openMenu(rect.right - 40, rect.bottom + 6, siteMenu(site), more);
    });

    li.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (drag) return; // 长按拖拽中不弹菜单
      openMenu(e.clientX, e.clientY, siteMenu(site), more);
    });

    li.append(link, more);
    return li;
  }

  function buildRecentCell(site) {
    const li = el('li', 'cell');
    li.dataset.id = site.id;
    li.site = site;

    const link = document.createElement('a');
    link.href = site.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.draggable = false;
    link.append(buildIcon(site));
    const text = el('span', 'cell-text');
    text.append(el('span', 'site-name', site.title));
    link.append(text);
    li.append(link);

    li.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      e.stopPropagation();
      openMenu(e.clientX, e.clientY, [
        { label: '打开', icon: 'open', run: () => openSite(site) },
        {
          label: '复制网址',
          icon: 'copy',
          run: async () => {
            const ok = await copyText(site.url);
            showToast(ok ? `已复制 ${hostOf(site.url)}` : '复制失败，浏览器不允许访问剪贴板。');
          }
        },
        { label: '从最近记录移除', icon: 'x', run: () => removeRecent(site.id), separator: true }
      ], null);
    });

    return li;
  }

  /* ====================================================================
     渲染：收藏夹、分组、跳转、最近
     ==================================================================== */

  function switchFolder(id) {
    if (!folders.some((f) => f.id === id)) return;
    activeId = id;
    introPending = true;
    save();
    renderFolders();
    renderBoard();
  }

  function renderFolders() {
    dom.folders.replaceChildren();
    for (const folder of folders) {
      const btn = el('button', 'folder');
      btn.type = 'button';
      btn.dataset.folder = folder.id;
      btn.setAttribute('aria-pressed', String(folder.id === activeId));
      btn.append(el('span', 'folder-icon', folder.icon));
      btn.append(document.createTextNode(folder.name));
      btn.append(el('span', 'folder-count', String(folder.sites.length)));
      btn.addEventListener('click', () => {
        if (activeId !== folder.id) switchFolder(folder.id);
      });
      btn.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        openMenu(e.clientX, e.clientY, folderMenu(folder), btn);
      });
      btn.addEventListener('keydown', (e) => {
        if (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) {
          e.preventDefault();
          const rect = btn.getBoundingClientRect();
          openMenu(rect.left, rect.bottom + 6, folderMenu(folder), btn);
        }
      });
      dom.folders.append(btn);
    }

    const addBtn = el('button', 'folder folder--new');
    addBtn.type = 'button';
    addBtn.append(svg('plus', 13), el('span', '', '新建收藏夹'));
    addBtn.addEventListener('click', () => openFolderDialog(null));
    dom.folders.append(addBtn);

    const manageBtn = el('button', 'folder folder--manage');
    manageBtn.type = 'button';
    manageBtn.title = '管理当前收藏夹';
    manageBtn.setAttribute('aria-label', '管理当前收藏夹');
    manageBtn.append(svg('more', 16));
    manageBtn.addEventListener('click', () => {
      const rect = manageBtn.getBoundingClientRect();
      openMenu(rect.right - 40, rect.bottom + 6, folderMenu(activeFolder()), manageBtn);
    });
    dom.folders.append(manageBtn);
  }

  function folderMenu(folder) {
    const items = [
      { label: '重命名 / 换图标', icon: 'edit', run: () => openFolderDialog(folder.id) },
      { label: '在此收藏夹添加网站', icon: 'plus', run: () => openSiteDialog(null, folder.id) }
    ];
    if (folder.id !== DEFAULT_FOLDER) {
      items.push({ label: '删除收藏夹', icon: 'trash', run: () => void deleteFolder(folder.id), danger: true, separator: true });
    }
    return items;
  }

  function orderedCategories() {
    const list = [...CATEGORIES];
    if (prefs.groupOrder === 'count') {
      const folder = activeFolder();
      const count = (id) => folder.sites.filter((s) => s.category === id).length;
      list.sort((a, b) => count(b.id) - count(a.id));
    } else if (prefs.groupOrder === 'name') {
      list.sort((a, b) => a.name.localeCompare(b.name, 'zh-Hans-CN'));
    }
    return list;
  }

  function buildGroup(name, categoryId, sites) {
    const isEmpty = sites.length === 0;
    const wrap = document.createElement(isEmpty ? 'details' : 'section');
    wrap.className = 'group';
    wrap.dataset.category = categoryId;
    if (isEmpty) wrap.classList.add('group--empty');
    if (categoryId) wrap.id = `cat-${categoryId}`;

    const title = document.createElement(isEmpty ? 'summary' : 'h2');
    title.className = 'group-title';
    const iconName = categoryId ? CATEGORY_ICONS[categoryId] : 'folder';
    if (iconName) title.append(ico(iconName, 15));
    title.append(el('span', 'group-name', name), el('span', 'count', String(sites.length)));
    wrap.append(title);

    if (isEmpty) {
      wrap.append(el('p', 'group-empty', '空分类：把卡片拖到这里，或在「添加网站」里选择这个分类。'));
      return wrap;
    }

    const grid = el('ul', 'grid');
    sites.forEach((site, index) => grid.append(buildCell(site, index)));
    wrap.append(grid);
    return wrap;
  }

  function renderJumps(categories) {
    dom.jumps.replaceChildren(...categories.map((cat) => {
      const link = el('a', 'jump');
      link.href = `#cat-${cat.id}`;
      link.dataset.cat = cat.id;
      const iconName = CATEGORY_ICONS[cat.id];
      if (iconName) link.append(ico(iconName, 14));
      link.append(el('span', '', cat.name));
      link.addEventListener('click', () => {
        const target = document.getElementById(`cat-${cat.id}`);
        if (target instanceof HTMLDetailsElement) target.open = true;
      });
      return link;
    }));
    dom.jumps.hidden = categories.length === 0;
  }

  function renderRecent() {
    const ids = recent.filter((id) => siteById(id));
    if (ids.length !== recent.length) recent = ids;
    const visible = prefs.recent && ids.length > 0;
    dom.recentGroup.hidden = !visible;
    if (!visible) {
      dom.recentGrid.replaceChildren();
      return;
    }
    dom.recentCount.textContent = String(ids.length);
    dom.recentGrid.replaceChildren(...ids.map((id) => buildRecentCell(siteById(id))));
  }

  let introPending = true;

  function renderBoard() {
    const folder = activeFolder();
    const board = dom.board;
    board.className = 'board';
    board.classList.toggle('is-intro', introPending);
    introPending = false;
    board.classList.toggle('is-compact', prefs.compact);
    board.classList.toggle('no-icons', !prefs.icons);
    board.classList.toggle('no-desc', !prefs.desc);
    board.classList.toggle('no-rule', !prefs.rule);
    board.style.setProperty('--nav-col', `${prefs.compact ? prefs.colCompact : prefs.colWide}rem`);
    board.style.setProperty('--nav-gap', `${prefs.gap}rem`);

    const cats = orderedCategories();
    if (isDefaultFolder(folder)) {
      const groups = cats.map((cat) => buildGroup(
        cat.name,
        cat.id,
        folder.sites.filter((s) => s.category === cat.id)
      ));
      board.replaceChildren(...groups);
      renderJumps(cats);
    } else {
      board.replaceChildren(buildGroup(folder.name, '', folder.sites));
      renderJumps([]);
    }
    renderRecent();
    applyFilter();
    updateSpy();
  }

  /* ====================================================================
     筛选
     ==================================================================== */

  function highlight(node, text, query) {
    if (!query) {
      node.textContent = text;
      return;
    }
    const idx = text.toLowerCase().indexOf(query);
    if (idx === -1) {
      node.textContent = text;
      return;
    }
    node.replaceChildren(
      document.createTextNode(text.slice(0, idx)),
      el('mark', 'hit', text.slice(idx, idx + query.length)),
      document.createTextNode(text.slice(idx + query.length))
    );
  }

  function applyFilter() {
    const query = dom.filter.value.trim().toLowerCase();
    let matched = 0;

    for (const group of dom.board.querySelectorAll('.group')) {
      const cells = [...group.querySelectorAll('.cell')];
      const total = cells.length;
      if (!group.dataset.total) group.dataset.total = String(total);
      let shown = 0;
      for (const cell of cells) {
        const site = cell.site;
        const hay = site
          ? `${site.title} ${site.description} ${site.url}`.toLowerCase()
          : (cell.textContent || '').toLowerCase();
        const hit = !query || hay.includes(query);
        cell.hidden = !hit;
        if (hit) shown += 1;
        if (site && cell.nameNode) {
          highlight(cell.nameNode, site.title, query);
          const descText = site.description || hostOf(site.url);
          if (cell.descNode) highlight(cell.descNode, descText, query);
        }
      }
      matched += shown;
      const count = group.querySelector('.count');
      if (count) count.textContent = query ? `${shown}/${group.dataset.total}` : group.dataset.total;
      group.hidden = Boolean(query) && shown === 0;
      const hint = group.querySelector('.group-empty');
      if (hint) hint.hidden = Boolean(query);
      if (group.id) {
        const jump = dom.jumps.querySelector(`a[href="#${group.id}"]`);
        if (jump) jump.hidden = group.hidden;
      }
    }

    dom.jumps.hidden = ![...dom.jumps.querySelectorAll('.jump')].some((a) => !a.hidden);
    dom.filterClear.hidden = !dom.filter.value;
    dom.filterKbd.hidden = Boolean(dom.filter.value);
    dom.recentGroup.hidden = !(prefs.recent && recent.some((id) => siteById(id))) || Boolean(query);

    const folder = activeFolder();
    if (query) {
      dom.empty.textContent = `没有匹配「${dom.filter.value.trim()}」的条目。`;
      dom.empty.hidden = matched > 0;
    } else if (folder.sites.length === 0) {
      dom.empty.textContent = '这个收藏夹还是空的：点上面的「添加网站」，或把别的收藏夹里的条目编辑到这里。';
      dom.empty.hidden = false;
    } else {
      dom.empty.hidden = true;
    }
  }

  dom.filter.addEventListener('input', applyFilter);
  dom.filter.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && dom.filter.value) {
      e.stopPropagation();
      dom.filter.value = '';
      applyFilter();
    }
  });
  dom.filterClear.addEventListener('click', () => {
    dom.filter.value = '';
    applyFilter();
    dom.filter.focus();
  });

  /* ====================================================================
     最近打开
     ==================================================================== */

  function pushRecent(id) {
    if (!siteById(id)) return;
    recent = [id, ...recent.filter((v) => v !== id)].slice(0, RECENT_MAX);
    try { localStorage.setItem(KEYS.recent, JSON.stringify(recent)); } catch { /* 忽略 */ }
    window.setTimeout(renderRecent, 0);
  }

  function removeRecent(id) {
    recent = recent.filter((v) => v !== id);
    save();
    renderRecent();
    showToast('已从最近记录移除。');
  }

  function clearRecent() {
    if (!recent.length) return;
    const snapshot = [...recent];
    recent = [];
    save();
    renderRecent();
    showToast('已清除最近打开记录。', () => {
      recent = snapshot;
      save();
      renderRecent();
    });
  }

  dom.recentClear.addEventListener('click', clearRecent);

  function onCardActivate(e) {
    if (Date.now() < suppressClickUntil) return;
    const cell = e.target.closest?.('.cell');
    if (!cell?.dataset.id) return;
    if (e.type === 'auxclick' && e.button !== 1) return;
    pushRecent(cell.dataset.id);
  }
  dom.board.addEventListener('click', onCardActivate);
  dom.board.addEventListener('auxclick', onCardActivate);
  dom.recentGrid.addEventListener('click', onCardActivate);
  dom.recentGrid.addEventListener('auxclick', onCardActivate);

  /* ====================================================================
     排序与删除
     ==================================================================== */

  function moveSite(id, direction, focusAfter = false) {
    const found = findSite(id);
    if (!found) return;
    const { folder } = found;
    const category = folder.sites[found.index].category;
    const sameGroup = isDefaultFolder(folder);
    const positions = [];
    folder.sites.forEach((site, idx) => {
      if (!sameGroup || site.category === category) positions.push(idx);
    });
    const pos = positions.indexOf(found.index);
    const target = pos + direction;
    if (pos === -1 || target < 0 || target >= positions.length) {
      showToast(direction < 0 ? '已经是第一个了。' : '已经是最后一个了。');
      return;
    }
    const rects = captureRects();
    const a = positions[pos];
    const b = positions[target];
    [folder.sites[a], folder.sites[b]] = [folder.sites[b], folder.sites[a]];
    save();
    renderBoard();
    playFlip(rects);
    if (focusAfter) {
      dom.board.querySelector(`.cell[data-id="${CSS.escape(id)}"] a`)?.focus();
    }
  }

  function deleteSite(id) {
    const found = findSite(id);
    if (!found) return;
    const { folder, index } = found;
    const [site] = folder.sites.splice(index, 1);
    const folderId = folder.id;
    const restorable = folderId === DEFAULT_FOLDER && SEED_MAP.has(id);
    if (restorable && !seedState.removed.includes(id)) seedState.removed.push(id);
    save();
    renderFolders();
    renderBoard();
    showToast(`已删除「${site.title}」。`, () => {
      const targetFolder = folders.find((f) => f.id === folderId);
      if (!targetFolder) return;
      targetFolder.sites.splice(Math.min(index, targetFolder.sites.length), 0, site);
      if (restorable) seedState.removed = seedState.removed.filter((v) => v !== id);
      save();
      renderFolders();
      renderBoard();
      showToast(`已恢复「${site.title}」。`);
    });
  }

  async function deleteFolder(id) {
    if (id === DEFAULT_FOLDER) {
      showToast('默认收藏夹不能删除。');
      return;
    }
    const index = folders.findIndex((f) => f.id === id);
    if (index === -1) return;
    const folder = folders[index];
    const ok = await confirmDialog(
      '删除收藏夹',
      `确定删除「${folder.name}」吗？其中的 ${folder.sites.length} 个网站会一起删除。删除后可以在底部提示里撤销。`,
      '删除',
      'trash'
    );
    if (!ok) return;
    folders.splice(index, 1);
    if (activeId === id) activeId = DEFAULT_FOLDER;
    save();
    renderFolders();
    renderBoard();
    showToast(`已删除收藏夹「${folder.name}」。`, () => {
      folders.splice(Math.min(index, folders.length), 0, folder);
      activeId = folder.id;
      save();
      renderFolders();
      renderBoard();
      showToast(`已恢复收藏夹「${folder.name}」。`);
    });
  }

  /* ====================================================================
     拖拽（指针事件 + FLIP 动画）
     ==================================================================== */

  let drag = null;
  let dragFrameId = 0;
  let suppressClickUntil = 0;

  function captureRects() {
    const map = new Map();
    for (const cell of dom.board.querySelectorAll('.cell')) {
      map.set(cell.dataset.id, cell.getBoundingClientRect());
    }
    return map;
  }

  function playFlip(map) {
    if (!map || map.size === 0 || reducedMotion()) return;
    const moving = [];
    for (const cell of dom.board.querySelectorAll('.cell')) {
      const prev = map.get(cell.dataset.id);
      if (!prev) continue;
      const next = cell.getBoundingClientRect();
      const dx = prev.left - next.left;
      const dy = prev.top - next.top;
      if (!dx && !dy) continue;
      cell.style.animation = 'none';
      cell.style.transition = 'none';
      cell.style.transform = `translate(${dx}px, ${dy}px)`;
      moving.push(cell);
    }
    if (!moving.length) return;
    void dom.board.offsetWidth;
    for (const cell of moving) {
      cell.style.transition = 'transform 0.36s cubic-bezier(0.16, 1, 0.3, 1)';
      cell.style.transform = '';
    }
    window.setTimeout(() => {
      for (const cell of moving) cell.style.transition = '';
    }, 380);
  }

  function clearDropMarks() {
    document.querySelectorAll('.drop-before, .drop-after, .group.is-over, .folder.is-drop-target')
      .forEach((node) => node.classList.remove('drop-before', 'drop-after', 'is-over', 'is-drop-target'));
  }

  function moveGhost(x, y) {
    if (!drag?.ghost) return;
    drag.ghost.style.transform = `translate3d(${Math.round(x - drag.offsetX)}px, ${Math.round(y - drag.offsetY)}px, 0) scale(1.03) rotate(-1.2deg)`;
  }

  function updateDropTarget(x, y) {
    clearDropMarks();
    drag.target = null;
    const under = document.elementFromPoint(x, y);
    if (!under) return;

    const folderTab = under.closest?.('.folder[data-folder]');
    if (folderTab) {
      folderTab.classList.add('is-drop-target');
      drag.target = { kind: 'folder', folderId: folderTab.dataset.folder };
      return;
    }

    const group = under.closest?.('.group');
    if (!group || group.classList.contains('group--recent')) return;

    const cell = under.closest('.cell');
    if (cell && cell.dataset.id !== drag.id) {
      const rect = cell.getBoundingClientRect();
      const after = x > rect.left + rect.width / 2;
      cell.classList.add(after ? 'drop-after' : 'drop-before');
      drag.target = { kind: 'cell', id: cell.dataset.id, after, group };
    } else if (cell) {
      drag.target = null;
    } else {
      group.classList.add('is-over');
      if (group instanceof HTMLDetailsElement) group.open = true;
      drag.target = { kind: 'group', group };
    }
  }

  function dragAutoScroll() {
    if (!drag?.started) return;
    const edge = 96;
    let v = 0;
    if (drag.y < edge) v = -Math.ceil((edge - drag.y) / 5);
    else if (drag.y > window.innerHeight - edge) v = Math.ceil((drag.y - (window.innerHeight - edge)) / 5);
    if (v) window.scrollBy(0, v);
    dragFrameId = window.requestAnimationFrame(dragAutoScroll);
  }

  function startDrag() {
    if (!drag || drag.started) return;
    const rect = drag.cell.getBoundingClientRect();
    drag.started = true;
    drag.offsetX = drag.x - rect.left;
    drag.offsetY = drag.y - rect.top;
    const ghost = drag.cell.cloneNode(true);
    ghost.classList.add('drag-ghost');
    ghost.style.width = `${rect.width}px`;
    ghost.style.height = `${rect.height}px`;
    document.body.append(ghost);
    drag.ghost = ghost;
    drag.cell.classList.add('is-dragging');
    document.documentElement.classList.add('is-dragging-card');
    moveGhost(drag.x, drag.y);
    if (navigator.vibrate) { try { navigator.vibrate(8); } catch { /* 忽略 */ } }
    dragFrameId = window.requestAnimationFrame(dragAutoScroll);
  }

  function endDrag(apply) {
    if (!drag) return;
    const state = drag;
    drag = null;
    window.clearTimeout(state.timer);
    window.cancelAnimationFrame(dragFrameId);
    clearDropMarks();
    state.ghost?.remove();
    state.cell.classList.remove('is-dragging');
    document.documentElement.classList.remove('is-dragging-card');
    if (!state.started) return;
    suppressClickUntil = Date.now() + 320;
    if (apply && state.target) applyDrop(state.id, state.target);
  }

  function applyDrop(id, target) {
    const found = findSite(id);
    if (!found) return;

    if (target.kind === 'folder') {
      const dest = folders.find((f) => f.id === target.folderId);
      if (!dest || dest.id === found.folder.id) return;
      const [site] = found.folder.sites.splice(found.index, 1);
      if (!isDefaultFolder(dest)) site.category = 'favorites';
      dest.sites.push(site);
      activeId = dest.id;
      save();
      renderFolders();
      renderBoard();
      showToast(`已移到收藏夹「${dest.name}」。`);
      return;
    }

    const folder = activeFolder();
    const from = folder.sites.findIndex((s) => s.id === id);
    if (from === -1) return;
    const groupCat = target.group.dataset.category;
    const rects = captureRects();
    const [site] = folder.sites.splice(from, 1);
    if (isDefaultFolder(folder) && CATEGORY_IDS.includes(groupCat)) site.category = groupCat;

    if (target.kind === 'cell') {
      const idx = folder.sites.findIndex((s) => s.id === target.id);
      if (idx === -1) folder.sites.push(site);
      else folder.sites.splice(idx + (target.after ? 1 : 0), 0, site);
    } else {
      let insertAt = folder.sites.length;
      if (isDefaultFolder(folder) && CATEGORY_IDS.includes(groupCat)) {
        let last = -1;
        folder.sites.forEach((s, i) => { if (s.category === groupCat) last = i; });
        insertAt = last === -1 ? folder.sites.length : last + 1;
      }
      folder.sites.splice(insertAt, 0, site);
    }

    save();
    renderFolders();
    renderBoard();
    playFlip(rects);
  }

  dom.board.addEventListener('pointerdown', (e) => {
    if (drag) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const cell = e.target.closest?.('.cell');
    if (!cell?.dataset.id || e.target.closest('.more')) return;
    drag = {
      id: cell.dataset.id,
      cell,
      x: e.clientX,
      y: e.clientY,
      started: false,
      touch: e.pointerType !== 'mouse',
      timer: 0,
      ghost: null,
      target: null,
      offsetX: 0,
      offsetY: 0
    };
    if (drag.touch) drag.timer = window.setTimeout(startDrag, 260);
  });

  document.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (!drag.started) {
      const dist = Math.hypot(dx, dy);
      if (drag.touch) {
        if (dist > 10) { window.clearTimeout(drag.timer); drag = null; }
        return;
      }
      if (dist > 5) startDrag();
      else return;
    }
    drag.x = e.clientX;
    drag.y = e.clientY;
    moveGhost(e.clientX, e.clientY);
    updateDropTarget(e.clientX, e.clientY);
  });

  document.addEventListener('pointerup', () => endDrag(true));
  document.addEventListener('pointercancel', () => endDrag(false));
  document.addEventListener('touchmove', (e) => {
    if (drag?.started) e.preventDefault();
  }, { passive: false });
  document.addEventListener('click', (e) => {
    if (Date.now() < suppressClickUntil) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);

  dom.board.addEventListener('contextmenu', (e) => {
    if (e.target.closest?.('.cell')) return;
    e.preventDefault();
    openMenu(e.clientX, e.clientY, [
      { label: '添加网站', icon: 'plus', run: () => openSiteDialog(null) },
      { label: '新建收藏夹', icon: 'folder', run: () => openFolderDialog(null) },
      { label: '筛选站内条目', icon: 'search', run: () => dom.filter.focus() },
      { label: '打开设置', icon: 'settings', run: () => openSettings(), separator: true }
    ], null);
  });

  /* ====================================================================
     添加 / 编辑网站
     ==================================================================== */

  let editingSiteId = null;

  function refreshCategoryVisibility() {
    dom.siteCategoryField.hidden = dom.siteFolder.value !== DEFAULT_FOLDER;
  }

  function updateIconPreview() {
    const preview = dom.siteIconPreview;
    const draft = {
      icon: dom.siteIcon.value,
      title: dom.siteTitle.value || '·',
      url: normalizeUrl(dom.siteUrl.value) || 'https://x'
    };
    preview.replaceWith(Object.assign(buildIcon(draft), { id: 'site-icon-preview' }));
    dom.siteIconPreview = $('site-icon-preview');
    dom.siteIconPreview.classList.add('icon--preview');
  }

  function fillSelect(select, options, value) {
    select.replaceChildren(...options.map((opt) => {
      const option = document.createElement('option');
      option.value = opt.value;
      option.textContent = opt.label;
      return option;
    }));
    select.value = value;
  }

  function openSiteDialog(site = null, presetFolderId = null) {
    editingSiteId = site?.id ?? null;
    dom.dialogSiteTitle.replaceChildren(ico(site ? 'edit' : 'plus', 16), document.createTextNode(site ? '编辑网站' : '添加网站'));
    dom.siteTitle.value = site?.title ?? '';
    dom.siteUrl.value = site?.url ?? '';
    dom.siteDesc.value = site?.description ?? '';
    dom.siteIcon.value = site?.icon ?? '';

    const currentFolderId = site ? (findSite(site.id)?.folder.id ?? activeId) : (presetFolderId ?? activeId);
    fillSelect(
      dom.siteFolder,
      folders.map((f) => ({ value: f.id, label: `${f.icon} ${f.name}` })),
      folders.some((f) => f.id === currentFolderId) ? currentFolderId : DEFAULT_FOLDER
    );
    fillSelect(
      dom.siteCategory,
      CATEGORIES.map((c) => ({ value: c.id, label: c.name })),
      site?.category && CATEGORY_IDS.includes(site.category) ? site.category : 'favorites'
    );
    refreshCategoryVisibility();
    dom.siteError.hidden = true;
    dom.siteError.textContent = '';
    updateIconPreview();
    dom.dialogSite.showModal();
    dom.siteTitle.focus();
  }

  dom.siteFolder.addEventListener('change', refreshCategoryVisibility);
  dom.siteIcon.addEventListener('input', updateIconPreview);
  dom.siteTitle.addEventListener('input', updateIconPreview);
  dom.siteUrl.addEventListener('input', updateIconPreview);

  $('site-autofill').addEventListener('click', () => {
    const url = normalizeUrl(dom.siteUrl.value);
    if (!url) {
      dom.siteError.textContent = '先填一个有效的 http / https 网址。';
      dom.siteError.hidden = false;
      return;
    }
    dom.siteError.hidden = true;
    dom.siteUrl.value = url;
    if (!dom.siteTitle.value.trim()) {
      const host = new URL(url).hostname.replace(/^www\./, '');
      const head = host.split('.')[0] || host;
      dom.siteTitle.value = head.charAt(0).toUpperCase() + head.slice(1);
    }
    updateIconPreview();
    dom.siteTitle.focus();
  });

  dom.formSite.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = dom.siteTitle.value.trim();
    const url = normalizeUrl(dom.siteUrl.value);
    const icon = dom.siteIcon.value.trim();
    const showError = (message) => {
      dom.siteError.textContent = message;
      dom.siteError.hidden = false;
    };
    if (!title) return showError('标题不能为空。');
    if (!url) return showError('网址无效：只接受 http / https，且不能含空格。');
    if (icon.includes('/') && !isLocalIconPath(icon)) {
      return showError('图标路径只能是本站路径，例如 /icons/name.png；也可以直接填 emoji。');
    }

    const targetFolder = folders.find((f) => f.id === dom.siteFolder.value) ?? activeFolder();
    const existing = editingSiteId ? findSite(editingSiteId) : null;
    const category = targetFolder.id === DEFAULT_FOLDER
      ? dom.siteCategory.value
      : (existing && !isDefaultFolder(existing.folder) ? existing.folder.sites[existing.index].category : 'favorites');

    if (existing) {
      const updated = {
        id: editingSiteId,
        title: title.slice(0, 60),
        description: dom.siteDesc.value.trim().slice(0, 60),
        url,
        icon: icon.slice(0, 120),
        category
      };
      if (existing.folder.id === targetFolder.id) {
        targetFolder.sites[existing.index] = updated;
      } else {
        existing.folder.sites.splice(existing.index, 1);
        targetFolder.sites.push(updated);
      }
      activeId = targetFolder.id;
      showToast(`已保存「${updated.title}」。`);
    } else {
      targetFolder.sites.push({
        id: uid(),
        title: title.slice(0, 60),
        description: dom.siteDesc.value.trim().slice(0, 60),
        url,
        icon: icon.slice(0, 120),
        category: targetFolder.id === DEFAULT_FOLDER ? dom.siteCategory.value : 'favorites'
      });
      activeId = targetFolder.id;
      showToast(`已添加「${title}」。`);
    }

    save();
    dom.dialogSite.close();
    renderFolders();
    renderBoard();
  });

  /* ====================================================================
     收藏夹新建 / 改名
     ==================================================================== */

  let editingFolderId = null;

  function openFolderDialog(folderId = null) {
    editingFolderId = folderId;
    const folder = folderId ? folders.find((f) => f.id === folderId) : null;
    dom.dialogFolderTitle.replaceChildren(ico(folder ? 'edit' : 'folder', 16), document.createTextNode(folder ? '修改收藏夹' : '新建收藏夹'));
    dom.folderName.value = folder?.name ?? '';
    dom.folderIcon.value = folder?.icon ?? '';
    dom.folderIconPreview.textContent = folder?.icon || '📁';
    dom.folderError.hidden = true;
    dom.folderError.textContent = '';
    dom.dialogFolder.showModal();
    dom.folderName.focus();
  }

  dom.folderIcon.addEventListener('input', () => {
    dom.folderIconPreview.textContent = dom.folderIcon.value.trim() || '📁';
  });

  dom.formFolder.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = dom.folderName.value.trim();
    if (!name) {
      dom.folderError.textContent = '名称不能为空。';
      dom.folderError.hidden = false;
      return;
    }
    const icon = dom.folderIcon.value.trim().slice(0, 4) || '📁';
    if (editingFolderId) {
      const folder = folders.find((f) => f.id === editingFolderId);
      if (folder) {
        folder.name = name.slice(0, 20);
        folder.icon = icon;
      }
      showToast(`已更新收藏夹「${name}」。`);
    } else {
      const folder = { id: uid(), name: name.slice(0, 20), icon, sites: [] };
      folders.push(folder);
      activeId = folder.id;
      showToast(`已新建收藏夹「${name}」。`);
    }
    save();
    dom.dialogFolder.close();
    renderFolders();
    renderBoard();
  });

  /* ====================================================================
     配色
     ==================================================================== */

  const themeMedia = window.matchMedia('(prefers-color-scheme: dark)');
  const themeModes = ['system', 'light', 'dark'];
  const themeLabels = { system: '跟随系统', light: '浅色', dark: '深色' };
  let themeMode = (() => {
    try {
      const saved = localStorage.getItem(KEYS.theme);
      return themeModes.includes(saved) ? saved : 'system';
    } catch {
      return 'system';
    }
  })();

  function resolvedTheme() {
    return themeMode === 'system' ? (themeMedia.matches ? 'dark' : 'light') : themeMode;
  }

  function applyTheme() {
    document.documentElement.dataset.theme = resolvedTheme();
    const btn = $('nav-theme');
    btn.replaceChildren(ico(themeMode === 'system' ? 'monitor' : themeMode === 'dark' ? 'moon' : 'sun', 16));
    btn.title = `明暗模式：${themeLabels[themeMode]}（点击切换）`;
    btn.setAttribute('aria-label', `明暗模式：${themeLabels[themeMode]}，点击切换`);
    const radio = document.querySelector(`input[name="pref-theme"][value="${themeMode}"]`);
    if (radio) radio.checked = true;
  }

  /* ---------- 主题色：只改 --accent-h / -c / -l，其余色阶全部派生 ---------- */

  const sameAccent = (a, b) => Math.abs(a.h - b.h) < 0.5 && Math.abs(a.c - b.c) < 0.005 && Math.abs(a.l - b.l) < 0.005;

  function applyAccent() {
    const root = document.documentElement;
    const a = prefs.accent;
    root.style.setProperty('--accent-h', String(a.h));
    root.style.setProperty('--accent-c', String(a.c));
    root.style.setProperty('--accent-l', String(a.l));
    // 亮色强调色上用深色字，保证按钮对比度
    root.style.setProperty('--accent-fg', a.l > 0.6 ? '#0b0c0e' : '#ffffff');
  }

  function renderSwatches() {
    dom.accentSwatches.replaceChildren(...ACCENTS.map((preset) => {
      const btn = el('button', 'swatch');
      btn.type = 'button';
      btn.dataset.accent = preset.id;
      btn.title = `${preset.name}（色相 ${preset.h}°）`;
      btn.setAttribute('aria-pressed', String(sameAccent(prefs.accent, preset)));
      const dot = el('span', 'swatch-dot');
      dot.style.setProperty('--sw-h', String(preset.h));
      dot.style.setProperty('--sw-c', String(preset.c));
      dot.style.setProperty('--sw-l', String(preset.l));
      btn.append(dot, el('span', '', preset.name));
      btn.addEventListener('click', () => setAccent(preset, preset.name));
      return btn;
    }));
  }

  function syncAccentControls() {
    const a = prefs.accent;
    dom.accentHue.value = String(Math.round(a.h));
    dom.accentHueOut.textContent = `${Math.round(a.h)}°`;
    const preset = ACCENTS.find((p) => sameAccent(a, p));
    dom.accentHueOut.title = preset ? `当前：${preset.name}` : '自定义色相';
  }

  function setAccent(next, label) {
    prefs = { ...prefs, accent: readAccent(next) };
    save();
    applyAccent();
    renderSwatches();
    syncAccentControls();
    if (label) showToast(`主题色：${label}`);
  }

  function randomAccent() {
    const pick = (min, max) => min + Math.random() * (max - min);
    const next = {
      h: Math.round(pick(0, 360)),
      c: Number(pick(0.11, 0.18).toFixed(3)),
      l: Number(pick(0.5, 0.58).toFixed(3))
    };
    setAccent(next, `随机色相 ${next.h}°`);
  }

  function withTransition(fn) {
    if (typeof document.startViewTransition === 'function' && !reducedMotion()) {
      document.startViewTransition(fn);
    } else {
      fn();
    }
  }

  function setThemeMode(mode) {
    themeMode = mode;
    try { localStorage.setItem(KEYS.theme, themeMode); } catch { /* 忽略 */ }
    withTransition(applyTheme);
  }

  function cycleTheme() {
    setThemeMode(themeModes[(themeModes.indexOf(themeMode) + 1) % themeModes.length]);
    showToast(`明暗模式：${themeLabels[themeMode]}`);
  }

  $('nav-theme').addEventListener('click', cycleTheme);
  themeMedia.addEventListener('change', () => {
    if (themeMode === 'system') applyTheme();
  });
  document.querySelectorAll('input[name="pref-theme"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      if (radio.checked) setThemeMode(radio.value);
    });
  });

  // 色相滑块：只改色相；石墨这类近无彩色先补回彩度，避免滑块“没反应”
  dom.accentHue.addEventListener('input', () => {
    const h = clamp(Number(dom.accentHue.value), 0, 360, DEFAULT_ACCENT.h);
    const c = prefs.accent.c < 0.06 ? 0.15 : prefs.accent.c;
    const l = prefs.accent.l < 0.46 ? 0.52 : prefs.accent.l;
    prefs = { ...prefs, accent: readAccent({ h, c, l }) };
    applyAccent();
    syncAccentControls();
    renderSwatches();
  });
  dom.accentHue.addEventListener('change', () => save());
  dom.accentRandom.addEventListener('click', randomAccent);

  /* ====================================================================
     设置
     ==================================================================== */

  function syncRangeFill(input) {
    const min = Number(input.min);
    const max = Number(input.max);
    const pct = ((Number(input.value) - min) / (max - min)) * 100;
    input.style.setProperty('--range-p', `${pct}%`);
  }

  function hydrateSettings() {
    const setRadio = (name, value) => {
      const radio = document.querySelector(`input[name="${name}"][value="${value}"]`);
      if (radio) radio.checked = true;
    };
    setRadio('pref-theme', themeMode);
    setRadio('pref-density', prefs.compact ? 'compact' : 'roomy');
    setRadio('pref-iconmode', prefs.iconMode);
    dom.prefIcons.checked = prefs.icons;
    dom.prefDesc.checked = prefs.desc;
    dom.prefRule.checked = prefs.rule;
    dom.prefRecent.checked = prefs.recent;
    dom.prefCol.value = String(prefs.compact ? prefs.colCompact : prefs.colWide);
    dom.prefColOut.textContent = `${dom.prefCol.value}rem · ${prefs.compact ? '紧凑' : '详细'}`;
    dom.prefGap.value = String(prefs.gap);
    dom.prefGapOut.textContent = `${prefs.gap.toFixed(2)}rem`;
    dom.prefGroup.value = prefs.groupOrder;
    syncRangeFill(dom.prefCol);
    syncRangeFill(dom.prefGap);
    renderSwatches();
    syncAccentControls();
  }

  function updatePrefs(patch) {
    prefs = { ...prefs, ...patch };
    save();
    hydrateSettings();
    renderBoard();
  }

  function renderStats() {
    const total = folders.reduce((sum, f) => sum + f.sites.length, 0);
    const bytes = new Blob([JSON.stringify({ folders, prefs, seed: seedState, recent })]).size;
    const rows = [
      ['folder', '收藏夹', String(folders.length)],
      ['layers', '条目', String(total)],
      ['clock', '最近打开', String(recent.length)],
      ['database', '本地占用', `${(bytes / 1024).toFixed(1)} KB`]
    ];
    dom.stats.replaceChildren(...rows.map(([icon, label, value]) => {
      const wrap = document.createElement('div');
      const dt = el('dt');
      dt.append(ico(icon, 13), el('span', '', label));
      wrap.append(dt, el('dd', '', value));
      return wrap;
    }));
  }

  function openSettings(tab = 'appearance') {
    hydrateSettings();
    renderStats();
    dom.dataError.hidden = true;
    const radio = $(`tab-${tab}`);
    if (radio) radio.checked = true;
    dom.dialogSettings.showModal();
  }

  $('nav-settings').addEventListener('click', () => openSettings('appearance'));
  $('nav-add').addEventListener('click', () => openSiteDialog(null));
  $('footer-shortcuts').addEventListener('click', () => openSettings('about'));

  document.querySelectorAll('input[name="pref-density"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      if (radio.checked) updatePrefs({ compact: radio.value === 'compact' });
    });
  });
  document.querySelectorAll('input[name="pref-iconmode"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      if (radio.checked) updatePrefs({ iconMode: radio.value });
    });
  });

  dom.prefIcons.addEventListener('change', () => updatePrefs({ icons: dom.prefIcons.checked }));
  dom.prefDesc.addEventListener('change', () => updatePrefs({ desc: dom.prefDesc.checked }));
  dom.prefRule.addEventListener('change', () => updatePrefs({ rule: dom.prefRule.checked }));
  dom.prefRecent.addEventListener('change', () => updatePrefs({ recent: dom.prefRecent.checked }));
  dom.prefCol.addEventListener('input', () => {
    const value = clamp(Number(dom.prefCol.value), 7, 20, 15);
    updatePrefs(prefs.compact ? { colCompact: value } : { colWide: value });
  });
  dom.prefGap.addEventListener('input', () => {
    updatePrefs({ gap: clamp(Number(dom.prefGap.value), 0, 1.5, 0.6) });
  });
  dom.prefGroup.addEventListener('change', () => updatePrefs({ groupOrder: dom.prefGroup.value }));
  dom.prefReset.addEventListener('click', () => {
    const base = defaultPrefs();
    updatePrefs({
      compact: base.compact,
      icons: base.icons,
      desc: base.desc,
      rule: base.rule,
      recent: base.recent,
      iconMode: base.iconMode,
      colWide: base.colWide,
      colCompact: base.colCompact,
      gap: base.gap,
      groupOrder: base.groupOrder
    });
    setAccent(base.accent);
    showToast('外观已恢复默认值。');
  });

  /* ---------- 导入 / 导出 / 重置 ---------- */

  function exportData() {
    const payload = {
      version: 2,
      exportedAt: new Date().toISOString(),
      folders,
      prefs,
      seed: seedState,
      recent
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const href = URL.createObjectURL(blob);
    const link = el('a');
    link.href = href;
    link.download = `begin-nav-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(href);
    showToast('已导出备份 JSON。');
  }

  $('data-export').addEventListener('click', exportData);
  $('data-import').addEventListener('click', () => dom.dataFile.click());

  dom.dataFile.addEventListener('change', async () => {
    const file = dom.dataFile.files?.[0];
    dom.dataFile.value = '';
    if (!file) return;
    let parsed;
    try {
      parsed = JSON.parse(await file.text());
    } catch {
      dom.dataError.textContent = '这个文件不是有效的 JSON。';
      dom.dataError.hidden = false;
      return;
    }
    const nextFolders = readFolders(parsed?.folders);
    if (!nextFolders) {
      dom.dataError.textContent = '文件里没有可识别的收藏夹数据（需要包含默认收藏夹）。';
      dom.dataError.hidden = false;
      return;
    }
    const ok = await confirmDialog(
      '导入备份',
      `将用备份里的 ${nextFolders.length} 个收藏夹替换当前数据，现有改动会被覆盖。`,
      '导入',
      'upload'
    );
    if (!ok) return;
    folders = nextFolders;
    prefs = readPrefs(parsed?.prefs);
    applyAccent();
    seedState = readSeed(parsed?.seed) ?? emptySeed();
    recent = readRecent(parsed?.recent);
    activeId = DEFAULT_FOLDER;
    dom.dataError.hidden = true;
    syncSeed();
    save();
    dom.dialogSettings.close();
    renderFolders();
    renderBoard();
    showToast('已导入备份。');
  });

  $('data-reset').addEventListener('click', async () => {
    const ok = await confirmDialog(
      '恢复初始数据',
      `将清空自建收藏夹、增删改、偏好与最近记录，回到初始的 ${SEED.length} 个条目。此操作不可撤销。`,
      '恢复',
      'reset'
    );
    if (!ok) return;
    folders = initialFolders();
    prefs = defaultPrefs();
    applyAccent();
    seedState = emptySeed();
    recent = [];
    activeId = DEFAULT_FOLDER;
    dom.filter.value = '';
    syncSeed();
    save();
    dom.dialogSettings.close();
    renderFolders();
    renderBoard();
    showToast('已恢复初始数据。');
  });

  /* ====================================================================
     命令面板
     ==================================================================== */

  const palette = { rows: [], active: 0 };

  function paletteActions() {
    return [
      { title: '添加网站', icon: 'plus', kbd: 'N', run: () => openSiteDialog(null) },
      { title: '新建收藏夹', icon: 'folder', run: () => openFolderDialog(null) },
      { title: '切换明暗模式', icon: 'contrast', kbd: 'T', run: cycleTheme },
      { title: '随机主题色', icon: 'dice', run: randomAccent },
      { title: '打开设置', icon: 'settings', kbd: ',', run: () => openSettings('appearance') },
      { title: '查看快捷键', icon: 'keyboard', run: () => openSettings('about') },
      { title: '导出备份 JSON', icon: 'download', run: exportData },
      { title: '清除最近打开记录', icon: 'clock', run: clearRecent }
    ];
  }

  function buildPaletteGroups(query) {
    const q = query.trim().toLowerCase();
    const groups = [];

    const matches = [];
    for (const folder of folders) {
      for (const site of folder.sites) {
        const title = site.title.toLowerCase();
        const hay = `${title} ${site.description.toLowerCase()} ${site.url.toLowerCase()}`;
        if (q && !hay.includes(q)) continue;
        const score = !q ? 0 : title.startsWith(q) ? 0 : title.includes(q) ? 1 : 2;
        matches.push({ score, site, folder });
      }
    }
    if (q) {
      matches.sort((a, b) => a.score - b.score || a.site.title.localeCompare(b.site.title, 'zh-Hans-CN'));
    }

    let list = matches;
    let groupName = q ? '网站' : '当前收藏夹';
    if (!q) {
      const recents = recent.map((id) => siteById(id)).filter(Boolean);
      if (recents.length) {
        list = recents.map((site) => ({ site, folder: findSite(site.id).folder, score: 0 }));
        groupName = '最近打开';
      } else {
        list = matches.filter((m) => m.folder.id === activeId);
      }
    }

    const limited = list.slice(0, q ? 14 : 8);
    if (limited.length) {
      groups.push({
        name: groupName,
        items: limited.map(({ site, folder }) => ({
          title: site.title,
          sub: site.description || hostOf(site.url),
          iconEl: () => buildIcon(site),
          tag: folders.length > 1 && folder.id !== activeId ? folder.name : '',
          run: () => openSite(site)
        }))
      });
    }

    if (folders.length > 1) {
      const fs = folders.filter((f) => !q || f.name.toLowerCase().includes(q));
      if (fs.length) {
        groups.push({
          name: '收藏夹',
          items: fs.map((f) => ({
            title: `切换到「${f.name}」`,
            sub: `${f.sites.length} 个条目`,
            iconEl: () => {
              const span = el('span', 'icon icon--emoji', f.icon);
              return span;
            },
            run: () => switchFolder(f.id)
          }))
        });
      }
    }

    const actions = paletteActions().filter((a) => !q || a.title.toLowerCase().includes(q));
    if (actions.length) {
      groups.push({
        name: '命令',
        items: actions.map((a) => ({
          title: a.title,
          sub: '',
          iconEl: () => {
            const span = el('span', 'icon icon--cmd');
            span.append(svg(a.icon, 16));
            return span;
          },
          kbd: a.kbd || '',
          run: a.run
        }))
      });
    }

    return groups;
  }

  function renderPalette(query) {
    const groups = buildPaletteGroups(query);
    palette.rows = [];
    dom.paletteList.replaceChildren();
    for (const group of groups) {
      dom.paletteList.append(el('li', 'palette-group', group.name));
      for (const item of group.items) {
        const li = document.createElement('li');
        const btn = el('button', 'palette-item');
        btn.type = 'button';
        btn.setAttribute('role', 'option');
        btn.append(item.iconEl());
        const text = el('span', 'palette-item-text');
        text.append(el('span', 'palette-item-title', item.title));
        if (item.sub) text.append(el('span', 'palette-item-sub', item.sub));
        btn.append(text);
        if (item.tag) btn.append(el('span', 'palette-item-tag', item.tag));
        if (item.kbd) btn.append(el('kbd', '', item.kbd));
        const index = palette.rows.length;
        palette.rows.push({ btn, item });
        btn.addEventListener('pointermove', () => setPaletteActive(index, false));
        btn.addEventListener('click', () => {
          closePalette();
          item.run();
        });
        li.append(btn);
        dom.paletteList.append(li);
      }
    }
    dom.paletteEmpty.hidden = palette.rows.length > 0;
    setPaletteActive(0, false);
  }

  function setPaletteActive(index, scroll = true) {
    if (!palette.rows.length) return;
    const next = (index + palette.rows.length) % palette.rows.length;
    palette.active = next;
    palette.rows.forEach((row, i) => {
      row.btn.classList.toggle('is-active', i === next);
      row.btn.setAttribute('aria-selected', String(i === next));
    });
    if (scroll) palette.rows[next].btn.scrollIntoView({ block: 'nearest' });
  }

  function openPalette() {
    if (dom.dialogPalette.open) return;
    closeMenu(false);
    dom.paletteInput.value = '';
    renderPalette('');
    dom.dialogPalette.showModal();
    dom.paletteInput.focus();
  }

  function closePalette() {
    if (dom.dialogPalette.open) dom.dialogPalette.close();
  }

  dom.paletteInput.addEventListener('input', () => renderPalette(dom.paletteInput.value));
  dom.paletteInput.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setPaletteActive(palette.active + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setPaletteActive(palette.active - 1); }
    else if (e.key === 'Home') { e.preventDefault(); setPaletteActive(0); }
    else if (e.key === 'End') { e.preventDefault(); setPaletteActive(palette.rows.length - 1); }
    else if (e.key === 'Enter') {
      e.preventDefault();
      const row = palette.rows[palette.active];
      if (!row) return;
      closePalette();
      row.item.run();
    }
  });
  dom.dialogPalette.addEventListener('close', () => {
    dom.paletteList.replaceChildren();
    palette.rows = [];
  });
  $('nav-palette').addEventListener('click', openPalette);

  /* ====================================================================
     滚动高亮、吸顶与回到顶部
     ==================================================================== */

  let scrollTick = 0;

  function setActiveJump(id) {
    for (const chip of dom.jumps.querySelectorAll('.jump')) {
      chip.classList.toggle('is-active', Boolean(id) && chip.getAttribute('href') === `#${id}`);
    }
  }

  function updateSpy() {
    const toolbarH = dom.toolbar.offsetHeight || 0;
    const line = window.scrollY + toolbarH + 140;
    let current = '';
    for (const group of dom.board.querySelectorAll('.group')) {
      if (group.hidden) continue;
      const top = group.getBoundingClientRect().top + window.scrollY;
      if (top <= line) current = group.id;
    }
    setActiveJump(current);
  }

  function onScroll() {
    if (scrollTick) return;
    scrollTick = window.requestAnimationFrame(() => {
      scrollTick = 0;
      updateSpy();
      const stuck = window.scrollY > dom.toolbar.offsetTop;
      dom.toolbar.classList.toggle('is-stuck', stuck);
      dom.toTop.hidden = window.scrollY < 620;
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });

  function syncToolbarHeight() {
    const h = dom.toolbar.hidden ? 0 : dom.toolbar.offsetHeight;
    document.documentElement.style.setProperty('--toolbar-h', `${h}px`);
  }

  if ('ResizeObserver' in window) {
    new ResizeObserver(syncToolbarHeight).observe(dom.toolbar);
  }
  window.addEventListener('resize', () => {
    syncToolbarHeight();
    updateSpy();
  });

  dom.toTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' });
  });

  /* ====================================================================
     时间与问候
     ==================================================================== */

  function tickClock() {
    const now = new Date();
    const h = now.getHours();
    dom.greeting.textContent = h < 5 ? '夜深了' : h < 11 ? '早上好' : h < 14 ? '中午好' : h < 18 ? '下午好' : '晚上好';
    dom.clock.textContent = now.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false });
    dom.date.textContent = now.toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', weekday: 'long' });
  }

  /* ====================================================================
     全局键盘
     ==================================================================== */

  function dialogOpen() {
    return allDialogs.some((d) => d.open);
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeMenu();
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (dom.dialogPalette.open) closePalette();
      else openPalette();
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (dialogOpen()) return;
    if (e.target.closest?.('input, textarea, select, [contenteditable]')) return;

    if (e.key === '/') {
      e.preventDefault();
      dom.filter.focus();
      dom.filter.select();
    } else if (e.key === 'n' || e.key === 'N') {
      e.preventDefault();
      openSiteDialog(null);
    } else if (e.key === ',') {
      e.preventDefault();
      openSettings('appearance');
    } else if (e.key === 't' || e.key === 'T') {
      e.preventDefault();
      cycleTheme();
    } else if (e.key === '?') {
      e.preventDefault();
      openSettings('about');
    }
  });

  window.addEventListener('blur', () => closeMenu(false));
  window.addEventListener('resize', () => closeMenu(false));

  /* ====================================================================
     启动
     ==================================================================== */

  hydrateIcons();
  applyAccent();
  applyTheme();
  tickClock();
  window.setInterval(tickClock, 30000);

  const added = syncSeed();
  save();
  dom.toolbar.hidden = false;
  renderFolders();
  renderBoard();
  syncToolbarHeight();
  onScroll();
  if (added > 0) showToast(`已同步站点新增的 ${added} 个条目。`);
})();
