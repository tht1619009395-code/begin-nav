(() => {
  'use strict';

  const CATEGORIES = window.BEGIN_CATEGORIES || [];
  const SEED = window.BEGIN_SEED || [];
  const CATEGORY_IDS = CATEGORIES.map((c) => c.id);
  const DEFAULT_FOLDER = 'default';
  const KEYS = {
    folders: 'beginNav.folders',
    active: 'beginNav.activeFolder',
    prefs: 'beginNav.prefs',
    seed: 'beginNav.seed',
    theme: 'beginNav.theme'
  };
  const SEED_MAP = new Map(SEED.map((s) => [s.id, s]));
  const sig = (s) => JSON.stringify([s.title, s.description, s.url, s.icon, s.category]);

  /* ---------- 基础工具 ---------- */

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
  const uid = () => (typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`);
  const clamp = (value, min, max, fallback) => (
    Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback
  );
  const firstChar = (text) => (Array.from(String(text).trim())[0] || '·').toUpperCase();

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

  const isLocalIconPath = (path) => /^\/[A-Za-z0-9._/-]+$/.test(path) && !path.includes('..');

  function resolveIcon(site) {
    const raw = String(site.icon || '').trim();
    if (raw.includes('/')) {
      return isLocalIconPath(raw) ? { kind: 'image', value: raw } : { kind: 'letter', value: firstChar(site.title) };
    }
    return raw ? { kind: 'emoji', value: raw } : { kind: 'letter', value: firstChar(site.title) };
  }

  /* ---------- 数据读写 ---------- */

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
    colWide: 15,
    colCompact: 9,
    gap: 0.6,
    groupOrder: 'default'
  });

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
    return {
      compact: bool('compact'),
      icons: bool('icons'),
      desc: bool('desc'),
      rule: bool('rule'),
      colWide: clamp(Number(value.colWide), 7, 20, base.colWide),
      colCompact: clamp(Number(value.colCompact), 7, 20, base.colCompact),
      gap: clamp(Number(value.gap), 0, 1.5, base.gap),
      groupOrder: order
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

  let folders = readFolders(readJson(KEYS.folders)) ?? initialFolders();
  let seedState = readSeed(readJson(KEYS.seed)) ?? emptySeed();
  let prefs = readPrefs(readJson(KEYS.prefs));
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

  function save() {
    try {
      localStorage.setItem(KEYS.folders, JSON.stringify(folders));
      localStorage.setItem(KEYS.active, activeId);
      localStorage.setItem(KEYS.prefs, JSON.stringify(prefs));
      localStorage.setItem(KEYS.seed, JSON.stringify(seedState));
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

  /* ---------- DOM 引用 ---------- */

  const dom = {
    toolbar: $('nav-toolbar'),
    folders: $('nav-folders'),
    jumps: $('nav-jumps'),
    board: $('nav-board'),
    empty: $('nav-empty'),
    filter: $('nav-filter'),
    menu: $('nav-menu'),
    toast: $('nav-toast'),
    toastText: $('nav-toast-text'),
    toastUndo: $('nav-toast-undo'),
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
    folderError: $('folder-error'),
    dialogConfirm: $('dialog-confirm'),
    confirmTitle: $('confirm-title'),
    confirmBody: $('confirm-body'),
    confirmOk: $('confirm-ok'),
    dialogSettings: $('dialog-settings'),
    prefCompact: $('pref-compact'),
    prefIcons: $('pref-icons'),
    prefDesc: $('pref-desc'),
    prefRule: $('pref-rule'),
    prefCol: $('pref-col'),
    prefColOut: $('pref-col-out'),
    prefGap: $('pref-gap'),
    prefGapOut: $('pref-gap-out'),
    prefGroup: $('pref-group'),
    prefReset: $('pref-reset'),
    stats: $('nav-stats'),
    dataFile: $('data-file'),
    dataError: $('data-error')
  };

  /* ---------- 提示条 ---------- */

  let toastTimer = 0;
  let toastUndo = null;

  function hideToast() {
    window.clearTimeout(toastTimer);
    dom.toast.hidden = true;
    toastUndo = null;
  }

  function showToast(text, undo) {
    window.clearTimeout(toastTimer);
    toastUndo = undo ?? null;
    dom.toastText.textContent = text;
    dom.toastUndo.hidden = !undo;
    dom.toast.hidden = false;
    dom.toast.style.animation = 'none';
    void dom.toast.offsetWidth;
    dom.toast.style.animation = '';
    toastTimer = window.setTimeout(hideToast, undo ? 9000 : 4500);
  }

  dom.toastUndo.addEventListener('click', () => {
    const fn = toastUndo;
    hideToast();
    fn?.();
  });

  /* ---------- 确认框 ---------- */

  function confirmDialog(title, body, okLabel = '确定') {
    return new Promise((resolve) => {
      dom.confirmTitle.textContent = title;
      dom.confirmBody.textContent = body;
      dom.confirmOk.textContent = okLabel;
      const onClose = () => {
        dom.dialogConfirm.removeEventListener('close', onClose);
        resolve(dom.dialogConfirm.returnValue === 'ok');
      };
      dom.dialogConfirm.addEventListener('close', onClose);
      dom.dialogConfirm.returnValue = '';
      dom.dialogConfirm.showModal();
    });
  }

  [dom.dialogSite, dom.dialogFolder, dom.dialogSettings].forEach((dialog) => {
    dialog.querySelectorAll('[data-close]').forEach((btn) => {
      btn.addEventListener('click', () => dialog.close());
    });
  });

  /* ---------- 右键 / 更多菜单 ---------- */

  let menuReturnFocus = null;

  function closeMenu(restoreFocus = true) {
    if (dom.menu.hidden) return;
    dom.menu.hidden = true;
    dom.menu.replaceChildren();
    if (restoreFocus) menuReturnFocus?.focus?.();
    menuReturnFocus = null;
  }

  function openMenu(x, y, items, returnFocus) {
    menuReturnFocus = returnFocus ?? null;
    dom.menu.replaceChildren();
    for (const item of items) {
      if (item.separator) dom.menu.append(document.createElement('hr'));
      const btn = el('button', item.danger ? 'is-danger' : '', item.label);
      btn.type = 'button';
      btn.setAttribute('role', 'menuitem');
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

  /* ---------- 渲染：图标与卡片 ---------- */

  function buildIcon(site) {
    const icon = resolveIcon(site);
    const span = el('span', 'icon');
    span.setAttribute('aria-hidden', 'true');
    if (icon.kind === 'image') {
      const img = document.createElement('img');
      img.src = icon.value;
      img.alt = '';
      img.width = 32;
      img.height = 32;
      img.loading = 'lazy';
      img.addEventListener('error', () => {
        span.className = 'icon icon--letter';
        span.textContent = firstChar(site.title);
      });
      span.append(img);
    } else if (icon.kind === 'emoji') {
      span.textContent = icon.value;
    } else {
      span.classList.add('icon--letter');
      span.textContent = icon.value;
    }
    return span;
  }

  function siteMenu(site) {
    return [
      { label: '编辑', run: () => openSiteDialog(site) },
      { label: '上移', run: () => moveSite(site.id, -1, true) },
      { label: '下移', run: () => moveSite(site.id, 1, true) },
      { label: '删除', run: () => deleteSite(site.id), danger: true, separator: true }
    ];
  }

  function buildCell(site) {
    const li = el('li', 'cell');
    li.dataset.id = site.id;
    li.dataset.category = site.category;
    li.draggable = true;

    const link = document.createElement('a');
    link.href = site.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.draggable = false;
    link.append(buildIcon(site));

    const text = el('span', 'cell-text');
    text.append(el('span', 'site-name', site.title));
    if (site.description) text.append(el('span', 'site-desc', site.description));
    link.append(text);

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

    const more = el('button', 'more', '⋯');
    more.type = 'button';
    more.setAttribute('aria-label', `管理 ${site.title}`);
    more.setAttribute('aria-haspopup', 'menu');
    more.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const rect = more.getBoundingClientRect();
      openMenu(rect.left, rect.bottom + 4, siteMenu(site), more);
    });

    li.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      e.stopPropagation();
      openMenu(e.clientX, e.clientY, siteMenu(site), more);
    });

    li.append(link, more);
    return li;
  }

  /* ---------- 渲染：收藏夹、分组、跳转 ---------- */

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
        if (activeId === folder.id) return;
        activeId = folder.id;
        save();
        renderFolders();
        renderBoard();
      });
      btn.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        openMenu(e.clientX, e.clientY, folderMenu(folder), btn);
      });
      btn.addEventListener('keydown', (e) => {
        if (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) {
          e.preventDefault();
          const rect = btn.getBoundingClientRect();
          openMenu(rect.left, rect.bottom + 4, folderMenu(folder), btn);
        }
      });
      dom.folders.append(btn);
    }

    const addBtn = el('button', 'folder folder--new', '+ 新建收藏夹');
    addBtn.type = 'button';
    addBtn.addEventListener('click', () => openFolderDialog(null));
    dom.folders.append(addBtn);

    const manageBtn = el('button', 'folder', '⋯');
    manageBtn.type = 'button';
    manageBtn.title = '管理当前收藏夹';
    manageBtn.setAttribute('aria-label', '管理当前收藏夹');
    manageBtn.addEventListener('click', () => {
      const rect = manageBtn.getBoundingClientRect();
      openMenu(rect.left, rect.bottom + 4, folderMenu(activeFolder()), manageBtn);
    });
    dom.folders.append(manageBtn);
  }

  function folderMenu(folder) {
    const items = [
      { label: '重命名 / 换图标', run: () => openFolderDialog(folder.id) },
      { label: '在此收藏夹添加网站', run: () => openSiteDialog(null, folder.id) }
    ];
    if (folder.id !== DEFAULT_FOLDER) {
      items.push({ label: '删除收藏夹', run: () => void deleteFolder(folder.id), danger: true, separator: true });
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
    title.append(el('span', 'group-name', name), el('span', 'count', String(sites.length)));
    wrap.append(title);

    if (isEmpty) {
      wrap.append(el('p', 'group-empty', '空分类：把卡片拖到这里，或在「添加网站」里选择这个分类。'));
      return wrap;
    }

    const grid = el('ul', 'grid');
    for (const site of sites) grid.append(buildCell(site));
    wrap.append(grid);
    return wrap;
  }

  function renderJumps(categories) {
    dom.jumps.replaceChildren(...categories.map((cat) => {
      const link = el('a', 'jump', cat.name);
      link.href = `#cat-${cat.id}`;
      link.addEventListener('click', () => {
        const target = document.getElementById(`cat-${cat.id}`);
        if (target instanceof HTMLDetailsElement) target.open = true;
      });
      return link;
    }));
    dom.jumps.hidden = categories.length === 0;
  }

  function renderBoard() {
    const folder = activeFolder();
    const board = dom.board;
    board.className = 'board';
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
    applyFilter();
  }

  /* ---------- 筛选 ---------- */

  function applyFilter() {
    const query = dom.filter.value.trim().toLowerCase();
    let matched = 0;

    for (const group of dom.board.querySelectorAll('.group')) {
      const cells = [...group.querySelectorAll('.cell')];
      const total = cells.length;
      if (!group.dataset.total) group.dataset.total = String(total);
      let shown = 0;
      for (const cell of cells) {
        const hit = !query
          || (cell.textContent || '').toLowerCase().includes(query)
          || (cell.querySelector('a')?.href || '').toLowerCase().includes(query);
        cell.hidden = !hit;
        if (hit) shown += 1;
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

  /* ---------- 排序与删除 ---------- */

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
    const a = positions[pos];
    const b = positions[target];
    [folder.sites[a], folder.sites[b]] = [folder.sites[b], folder.sites[a]];
    save();
    renderBoard();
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
      '删除'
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

  /* ---------- 拖动排序 ---------- */

  let dragId = null;

  function clearDropMarks() {
    dom.board.querySelectorAll('.is-over').forEach((node) => node.classList.remove('is-over'));
  }

  function markDropTarget(target) {
    clearDropMarks();
    const cell = target.closest?.('.cell');
    if (cell && cell.dataset.id !== dragId) {
      cell.classList.add('is-over');
      return;
    }
    const group = target.closest?.('.group');
    if (group) {
      group.classList.add('is-over');
      if (group instanceof HTMLDetailsElement) group.open = true;
    }
  }

  dom.board.addEventListener('dragstart', (e) => {
    const cell = e.target.closest?.('.cell');
    if (!cell?.dataset.id) {
      e.preventDefault();
      return;
    }
    dragId = cell.dataset.id;
    cell.classList.add('is-dragging');
    if (e.dataTransfer) {
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', dragId);
    }
  });

  dom.board.addEventListener('dragover', (e) => {
    if (!dragId) return;
    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
    markDropTarget(e.target);
  });

  dom.board.addEventListener('dragenter', (e) => {
    if (!dragId) return;
    e.preventDefault();
    markDropTarget(e.target);
  });

  dom.board.addEventListener('dragleave', (e) => {
    if (!dom.board.contains(e.relatedTarget)) clearDropMarks();
  });

  dom.board.addEventListener('drop', (e) => {
    if (!dragId) return;
    e.preventDefault();
    const id = dragId;
    const cell = e.target.closest?.('.cell');
    const group = e.target.closest?.('.group');
    clearDropMarks();
    if (!group) return;

    const folder = activeFolder();
    const from = folder.sites.findIndex((s) => s.id === id);
    if (from === -1) return;
    if (cell && cell.dataset.id === id) return;
    const [site] = folder.sites.splice(from, 1);

    const groupCat = group.dataset.category;
    if (isDefaultFolder(folder) && CATEGORY_IDS.includes(groupCat)) site.category = groupCat;

    if (cell && cell.dataset.id && cell.dataset.id !== id) {
      const targetIndex = folder.sites.findIndex((s) => s.id === cell.dataset.id);
      if (targetIndex !== -1) {
        const rect = cell.getBoundingClientRect();
        const after = e.clientX > rect.left + rect.width / 2;
        folder.sites.splice(targetIndex + (after ? 1 : 0), 0, site);
      } else {
        folder.sites.push(site);
      }
    } else {
      folder.sites.push(site);
    }
    save();
    renderFolders();
    renderBoard();
  });

  dom.board.addEventListener('dragend', () => {
    dragId = null;
    clearDropMarks();
    dom.board.querySelectorAll('.is-dragging').forEach((node) => node.classList.remove('is-dragging'));
  });

  dom.board.addEventListener('contextmenu', (e) => {
    if (e.target.closest?.('.cell')) return;
    e.preventDefault();
    openMenu(e.clientX, e.clientY, [
      { label: '添加网站', run: () => openSiteDialog(null) },
      { label: '新建收藏夹', run: () => openFolderDialog(null) },
      { label: '筛选站内条目', run: () => dom.filter.focus() },
      { label: '设置', run: () => openSettings(), separator: true }
    ], null);
  });

  /* ---------- 添加 / 编辑网站 ---------- */

  let editingSiteId = null;

  function refreshCategoryVisibility() {
    dom.siteCategoryField.hidden = dom.siteFolder.value !== DEFAULT_FOLDER;
  }

  function updateIconPreview() {
    const preview = dom.siteIconPreview;
    preview.replaceChildren();
    const icon = resolveIcon({ icon: dom.siteIcon.value, title: dom.siteTitle.value || '·' });
    preview.className = `icon icon--preview${icon.kind === 'letter' ? ' icon--letter' : ''}`;
    if (icon.kind === 'image') {
      const img = document.createElement('img');
      img.src = icon.value;
      img.alt = '';
      img.addEventListener('error', () => {
        preview.replaceChildren();
        preview.textContent = resolveIcon({ icon: '', title: dom.siteTitle.value || '·' }).value;
      });
      preview.append(img);
    } else {
      preview.textContent = icon.value;
    }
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
    dom.dialogSiteTitle.textContent = site ? '编辑网站' : '添加网站';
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

  /* ---------- 收藏夹新建 / 改名 ---------- */

  let editingFolderId = null;

  function openFolderDialog(folderId = null) {
    editingFolderId = folderId;
    const folder = folderId ? folders.find((f) => f.id === folderId) : null;
    dom.dialogFolderTitle.textContent = folder ? '修改收藏夹' : '新建收藏夹';
    dom.folderName.value = folder?.name ?? '';
    dom.folderIcon.value = folder?.icon ?? '';
    dom.folderError.hidden = true;
    dom.folderError.textContent = '';
    dom.dialogFolder.showModal();
    dom.folderName.focus();
  }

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

  /* ---------- 设置 ---------- */

  function hydrateSettings() {
    dom.prefCompact.checked = prefs.compact;
    dom.prefIcons.checked = prefs.icons;
    dom.prefDesc.checked = prefs.desc;
    dom.prefRule.checked = prefs.rule;
    dom.prefCol.value = String(prefs.compact ? prefs.colCompact : prefs.colWide);
    dom.prefColOut.textContent = `${dom.prefCol.value}rem · ${prefs.compact ? '简洁模式' : '详细模式'}`;
    dom.prefGap.value = String(prefs.gap);
    dom.prefGapOut.textContent = `${prefs.gap.toFixed(2)}rem`;
    dom.prefGroup.value = prefs.groupOrder;
  }

  function updatePrefs(patch) {
    prefs = { ...prefs, ...patch };
    save();
    hydrateSettings();
    renderBoard();
  }

  function renderStats() {
    const total = folders.reduce((sum, f) => sum + f.sites.length, 0);
    const bytes = new Blob([JSON.stringify({ folders, prefs, seed: seedState })]).size;
    const rows = [
      ['收藏夹', String(folders.length)],
      ['条目', String(total)],
      ['本地占用', `${(bytes / 1024).toFixed(1)} KB`]
    ];
    dom.stats.replaceChildren(...rows.map(([label, value]) => {
      const wrap = document.createElement('div');
      wrap.append(el('dt', '', label), el('dd', '', value));
      return wrap;
    }));
  }

  function openSettings() {
    hydrateSettings();
    renderStats();
    dom.dataError.hidden = true;
    dom.dialogSettings.showModal();
  }

  $('nav-settings').addEventListener('click', openSettings);
  $('nav-add').addEventListener('click', () => openSiteDialog(null));

  dom.prefCompact.addEventListener('change', () => updatePrefs({ compact: dom.prefCompact.checked }));
  dom.prefIcons.addEventListener('change', () => updatePrefs({ icons: dom.prefIcons.checked }));
  dom.prefDesc.addEventListener('change', () => updatePrefs({ desc: dom.prefDesc.checked }));
  dom.prefRule.addEventListener('change', () => updatePrefs({ rule: dom.prefRule.checked }));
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
      colWide: base.colWide,
      colCompact: base.colCompact,
      gap: base.gap,
      groupOrder: base.groupOrder
    });
    showToast('外观已恢复默认值。');
  });

  $('data-export').addEventListener('click', () => {
    const payload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      folders,
      prefs,
      seed: seedState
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
  });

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
      '导入'
    );
    if (!ok) return;
    folders = nextFolders;
    prefs = readPrefs(parsed?.prefs);
    seedState = readSeed(parsed?.seed) ?? emptySeed();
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
      `将清空自建收藏夹、增删改与偏好设置，回到初始的 ${SEED.length} 个条目。此操作不可撤销。`,
      '恢复'
    );
    if (!ok) return;
    folders = initialFolders();
    prefs = defaultPrefs();
    seedState = emptySeed();
    activeId = DEFAULT_FOLDER;
    dom.filter.value = '';
    syncSeed();
    save();
    dom.dialogSettings.close();
    renderFolders();
    renderBoard();
    showToast('已恢复初始数据。');
  });

  /* ---------- 配色切换 ---------- */

  const themeMedia = window.matchMedia('(prefers-color-scheme: dark)');
  const themeModes = ['system', 'light', 'dark'];
  let themeMode = (() => {
    try {
      const saved = localStorage.getItem(KEYS.theme);
      return themeModes.includes(saved) ? saved : 'system';
    } catch {
      return 'system';
    }
  })();

  function applyTheme() {
    const resolved = themeMode === 'system' ? (themeMedia.matches ? 'dark' : 'light') : themeMode;
    document.documentElement.dataset.theme = resolved;
    const labels = { system: '跟随系统', light: '浅色', dark: '深色' };
    const btn = $('nav-theme');
    btn.title = `配色：${labels[themeMode]}（点击切换）`;
    btn.setAttribute('aria-label', `配色：${labels[themeMode]}，点击切换`);
  }

  $('nav-theme').addEventListener('click', () => {
    themeMode = themeModes[(themeModes.indexOf(themeMode) + 1) % themeModes.length];
    try { localStorage.setItem(KEYS.theme, themeMode); } catch { /* 忽略 */ }
    applyTheme();
  });

  themeMedia.addEventListener('change', () => {
    if (themeMode === 'system') applyTheme();
  });

  /* ---------- 全局键盘 ---------- */

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeMenu();
      return;
    }
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target.closest?.('input, textarea, select, [contenteditable]')) return;
    if (dom.dialogSite.open || dom.dialogFolder.open || dom.dialogSettings.open || dom.dialogConfirm.open) return;
    e.preventDefault();
    dom.filter.focus();
  });

  window.addEventListener('blur', () => closeMenu(false));
  window.addEventListener('resize', () => closeMenu(false));

  /* ---------- 启动 ---------- */

  applyTheme();
  const added = syncSeed();
  save();
  dom.toolbar.hidden = false;
  renderFolders();
  renderBoard();
  if (added > 0) showToast(`已同步站点新增的 ${added} 个条目。`);
})();
