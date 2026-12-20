(() => {
  'use strict';

  const STORAGE_DATA = 'beginNav.v2.data';
  const STORAGE_PREFS = 'beginNav.v2.prefs';
  const STORAGE_RECENT = 'beginNav.v2.recent';

  const DEFAULT_PREFS = {
    theme: 'system',     // 'light' | 'dark' | 'system'
    accent: 'blue',      // 'blue' | 'cyan' | 'violet' | 'emerald' | 'amber' | 'rose'
    iconMode: 'smart',   // 'smart' | 'emoji' | 'mono'
    compact: false,
    newTab: true,
    showRecent: true,
    engine: 'local'
  };

  const SEARCH_ENGINES = [
    { id: 'local', name: '站内直达', placeholder: '输入关键词实时筛选本站，按 Enter 直达匹配网站…', url: '' },
    { id: 'bing', name: 'Bing', placeholder: '在 Bing 必应搜索全网…', url: 'https://www.bing.com/search?q=' },
    { id: 'google', name: 'Google', placeholder: '在 Google 搜索全网…', url: 'https://www.google.com/search?q=' },
    { id: 'baidu', name: '百度', placeholder: '在百度搜索…', url: 'https://www.baidu.com/s?wd=' },
    { id: 'github', name: 'GitHub', placeholder: '在 GitHub 搜索开源项目…', url: 'https://github.com/search?q=' },
    { id: 'bilibili', name: 'Bilibili', placeholder: '在 B 站搜索课程与视频…', url: 'https://search.bilibili.com/all?keyword=' }
  ];

  const MONO_PALETTE = [
    ['rgba(37, 99, 235, 0.14)', '#2563eb'],
    ['rgba(8, 145, 178, 0.14)', '#0891b2'],
    ['rgba(124, 58, 237, 0.14)', '#7c3aed'],
    ['rgba(5, 150, 105, 0.14)', '#059669'],
    ['rgba(217, 119, 6, 0.14)', '#d97706'],
    ['rgba(225, 29, 72, 0.13)', '#e11d48'],
    ['rgba(79, 70, 229, 0.14)', '#4f46e5']
  ];

  const $ = (id) => document.getElementById(id);

  const state = {
    categories: [],
    sites: [],
    favorites: [],
    removedSeeds: [],
    prefs: { ...DEFAULT_PREFS },
    recent: [],
    activeCat: 'all',
    query: '',
    editMode: false,
    dragId: null,
    undoSnapshot: null,
    toastTimer: null,
    paletteIndex: 0,
    paletteItems: []
  };

  /* ========================================================================
     Persistence & Seed Migration
     ======================================================================== */
  function safeJsonParse(raw, fallback) {
    try {
      const parsed = JSON.parse(raw);
      return parsed !== null && typeof parsed === 'object' ? parsed : fallback;
    } catch {
      return fallback;
    }
  }

  function loadState() {
    const seedVer = Number(window.BEGIN_SEED_VERSION || 2);
    const seedCats = Array.isArray(window.BEGIN_CATEGORIES) ? window.BEGIN_CATEGORIES : [];
    const seedSites = Array.isArray(window.BEGIN_SEED) ? window.BEGIN_SEED : [];
    const defaultFavs = Array.isArray(window.BEGIN_DEFAULT_FAVORITES)
      ? window.BEGIN_DEFAULT_FAVORITES
      : ['1sys', 'canvas', 'batchtj', 'chatgpt', 'deepseek', 'github', 'bilibili'];

    // Prefs
    const savedPrefs = safeJsonParse(localStorage.getItem(STORAGE_PREFS), null);
    if (savedPrefs) {
      state.prefs = { ...DEFAULT_PREFS, ...savedPrefs };
    } else {
      const legacyTheme = localStorage.getItem('beginNav.theme');
      if (legacyTheme === 'light' || legacyTheme === 'dark') {
        state.prefs.theme = legacyTheme;
      }
    }

    // Recent
    const savedRecent = safeJsonParse(localStorage.getItem(STORAGE_RECENT), []);
    state.recent = Array.isArray(savedRecent) ? savedRecent.slice(0, 8) : [];

    // Data
    const saved = safeJsonParse(localStorage.getItem(STORAGE_DATA), null);
    if (saved && Array.isArray(saved.sites)) {
      const builtInCats = seedCats.filter((c) => c.id !== 'favorites').map((c) => ({ ...c, builtIn: true }));
      const customCats = (Array.isArray(saved.categories) ? saved.categories : []).filter((c) => !c.builtIn);

      if ((saved.seedVersion || 0) < seedVer) {
        // 升级到新版精选默认列表，同时保留用户自建的网站与自建分类
        const customSites = saved.sites.filter((s) => String(s.id || '').startsWith('u_'));
        const validCatIds = new Set([...builtInCats, ...customCats].map((c) => c.id));
        const migratedCustom = customSites.map((s) => ({
          ...s,
          category: validCatIds.has(s.category) ? s.category : 'tools'
        }));
        state.categories = [...builtInCats, ...customCats];
        state.sites = [...migratedCustom, ...seedSites.map((s) => ({ ...s }))];
        const newSiteIds = new Set(state.sites.map((s) => s.id));
        const keptFavs = (Array.isArray(saved.favorites) ? saved.favorites : []).filter((id) => newSiteIds.has(id));
        state.favorites = keptFavs.length > 0 ? Array.from(new Set([...keptFavs, ...defaultFavs.filter((id) => newSiteIds.has(id))])).slice(0, 10) : [...defaultFavs];
        state.removedSeeds = [];
        saveData();
      } else {
        state.categories = Array.isArray(saved.categories) && saved.categories.length > 0
          ? saved.categories
          : builtInCats;
        state.sites = saved.sites;
        state.favorites = Array.isArray(saved.favorites) ? saved.favorites : [];
        state.removedSeeds = Array.isArray(saved.removedSeeds) ? saved.removedSeeds : [];

        // Merge any newly added seed sites that user didn't explicitly delete
        const existingIds = new Set(state.sites.map((s) => s.id));
        const removedSet = new Set(state.removedSeeds);
        for (const s of seedSites) {
          if (!existingIds.has(s.id) && !removedSet.has(s.id)) {
            state.sites.push({ ...s });
          }
        }
      }
    } else {
      state.categories = seedCats
        .filter((c) => c.id !== 'favorites')
        .map((c) => ({ ...c, builtIn: true }));
      state.sites = seedSites.map((s) => ({ ...s }));
      state.favorites = [...defaultFavs];
      state.removedSeeds = [];
      saveData();
    }
  }

  function saveData() {
    localStorage.setItem(STORAGE_DATA, JSON.stringify({
      version: 2,
      seedVersion: Number(window.BEGIN_SEED_VERSION || 3),
      categories: state.categories,
      sites: state.sites,
      favorites: state.favorites,
      removedSeeds: state.removedSeeds
    }));
  }

  function savePrefs() {
    localStorage.setItem(STORAGE_PREFS, JSON.stringify(state.prefs));
  }

  function saveRecent() {
    localStorage.setItem(STORAGE_RECENT, JSON.stringify(state.recent));
  }

  /* ========================================================================
     Theme, Accent & Clock
     ======================================================================== */
  function resolveTheme(pref) {
    if (pref === 'light' || pref === 'dark') return pref;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function applyPrefs(animate = false) {
    const apply = () => {
      const root = document.documentElement;
      const mode = resolveTheme(state.prefs.theme);
      root.dataset.theme = mode;
      root.dataset.accent = state.prefs.accent || 'blue';
      root.classList.toggle('is-compact', Boolean(state.prefs.compact));
      updateThemeIcon(mode);
      syncSettingsUI();
    };

    if (animate && typeof document.startViewTransition === 'function') {
      document.startViewTransition(apply);
    } else {
      apply();
    }
  }

  function updateThemeIcon(mode) {
    const svg = $('theme-icon');
    if (!svg) return;
    if (mode === 'dark') {
      svg.innerHTML = '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>';
    } else {
      svg.innerHTML = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>';
    }
  }

  function updateClock() {
    const now = new Date();
    const h = now.getHours();
    const m = String(now.getMinutes()).padStart(2, '0');
    const hh = String(h).padStart(2, '0');
    const weeks = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
    const greeting = h < 6 ? '夜深了，注意休息'
      : h < 11 ? '早上好，开启高效一天'
      : h < 14 ? '中午好，放松片刻'
      : h < 18 ? '下午好，专注当下'
      : '晚上好，欢迎回到 begin';

    $('hero-greeting').textContent = greeting;
    $('hero-date').textContent = `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日 ${weeks[now.getDay()]} · ${state.sites.length} 个精选入口随时直达`;
    $('clock-label').textContent = `${hh}:${m} · muririn.cn`;
  }

  /* ========================================================================
     Helpers
     ======================================================================== */
  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function highlightText(text, query) {
    const safe = escapeHtml(text);
    if (!query) return safe;
    const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return safe.replace(new RegExp(`(${escaped})`, 'gi'), '<mark>$1</mark>');
  }

  function extractHost(url) {
    try {
      return new URL(url).hostname;
    } catch {
      return '';
    }
  }

  function normalizeUrl(raw) {
    const s = (raw || '').trim();
    if (!s) return '';
    if (/^https?:\/\//i.test(s)) return s;
    return `https://${s}`;
  }

  function colorPairForKey(key) {
    let hash = 0;
    for (let i = 0; i < key.length; i++) {
      hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
    }
    return MONO_PALETTE[hash % MONO_PALETTE.length];
  }

  function monogramLetter(site) {
    const t = (site.title || '').trim();
    if (t) return t[0].toUpperCase();
    const host = extractHost(site.url).replace(/^www\./, '');
    return (host[0] || 'B').toUpperCase();
  }

  function buildIconNode(site) {
    const wrap = document.createElement('div');
    wrap.className = 'site-icon';
    const [bg, fg] = colorPairForKey(extractHost(site.url) || site.id);
    wrap.style.setProperty('--icon-bg', bg);
    wrap.style.setProperty('--icon-fg', fg);

    const mode = state.prefs.iconMode;
    if (mode === 'emoji') {
      wrap.textContent = site.icon || monogramLetter(site);
      return wrap;
    }
    if (mode === 'mono') {
      wrap.textContent = monogramLetter(site);
      return wrap;
    }

    // Smart mode: try site's real favicon, fall back seamlessly to emoji or monogram
    const fallbackText = site.icon || monogramLetter(site);
    const host = extractHost(site.url);
    if (!host) {
      wrap.textContent = fallbackText;
      return wrap;
    }
    const span = document.createElement('span');
    span.textContent = fallbackText;
    wrap.appendChild(span);

    const img = document.createElement('img');
    img.alt = '';
    img.loading = 'lazy';
    img.decoding = 'async';
    img.referrerPolicy = 'no-referrer';
    img.style.display = 'none';
    img.src = `https://${host}/favicon.ico`;
    img.addEventListener('load', () => {
      if (img.naturalWidth >= 16) {
        span.remove();
        img.style.display = 'block';
      } else {
        img.remove();
      }
    });
    img.addEventListener('error', () => {
      img.remove();
    });
    wrap.appendChild(img);
    return wrap;
  }

  function showToast(msg, undoFn = null) {
    const toast = $('toast');
    const msgEl = $('toast-msg');
    const undoBtn = $('toast-undo');
    msgEl.textContent = msg;
    state.undoSnapshot = undoFn;
    undoBtn.hidden = !undoFn;
    toast.hidden = false;
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => {
      toast.hidden = true;
      state.undoSnapshot = null;
    }, undoFn ? 5000 : 2600);
  }

  /* ========================================================================
     Rendering
     ======================================================================== */
  function renderEngines() {
    const bar = $('engine-bar');
    bar.innerHTML = '';
    for (const eng of SEARCH_ENGINES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'engine-pill' + (state.prefs.engine === eng.id ? ' is-active' : '');
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(state.prefs.engine === eng.id));
      btn.textContent = eng.name;
      btn.addEventListener('click', () => {
        state.prefs.engine = eng.id;
        savePrefs();
        renderEngines();
        updateSearchPlaceholder();
        $('search-input').focus();
      });
      bar.appendChild(btn);
    }
    updateSearchPlaceholder();
  }

  function updateSearchPlaceholder() {
    const cur = SEARCH_ENGINES.find((e) => e.id === state.prefs.engine) || SEARCH_ENGINES[0];
    $('search-input').placeholder = cur.placeholder;
    $('search-submit').textContent = cur.id === 'local' ? '前往' : cur.name;
  }

  function renderRecent() {
    const sec = $('recent-section');
    const list = $('recent-list');
    if (!state.prefs.showRecent || state.query || state.recent.length === 0) {
      sec.hidden = true;
      return;
    }
    const siteMap = new Map(state.sites.map((s) => [s.id, s]));
    const valid = state.recent.map((id) => siteMap.get(id)).filter(Boolean);
    if (valid.length === 0) {
      sec.hidden = true;
      return;
    }
    sec.hidden = false;
    list.innerHTML = '';
    for (const site of valid) {
      const a = document.createElement('a');
      a.className = 'recent-chip';
      a.href = site.url;
      if (state.prefs.newTab) {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      }
      a.innerHTML = `<span>${escapeHtml(site.icon || '🔗')}</span><span class="recent-chip-title">${escapeHtml(site.title)}</span>`;
      a.addEventListener('click', () => recordRecent(site.id));
      list.appendChild(a);
    }
  }

  function renderCategoryTabs() {
    const strip = $('category-tabs');
    strip.innerHTML = '';

    const favCount = state.favorites.filter((id) => state.sites.some((s) => s.id === id)).length;
    const tabs = [
      { id: 'all', name: '全部', count: state.sites.length },
      { id: 'favorites', name: '⭐ 我的收藏', count: favCount },
      ...state.categories.map((c) => ({
        id: c.id,
        name: c.name,
        count: state.sites.filter((s) => s.category === c.id).length
      }))
    ];

    for (const t of tabs) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cat-pill' + (state.activeCat === t.id ? ' is-active' : '');
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(state.activeCat === t.id));
      btn.innerHTML = `<span>${escapeHtml(t.name)}</span><span class="cat-count">${t.count}</span>`;
      btn.addEventListener('click', () => {
        state.activeCat = t.id;
        renderCategoryTabs();
        renderGroups();
      });
      strip.appendChild(btn);
    }
  }

  function matchSite(site, q) {
    if (!q) return true;
    const lower = q.toLowerCase();
    return (site.title || '').toLowerCase().includes(lower)
      || (site.description || '').toLowerCase().includes(lower)
      || (site.url || '').toLowerCase().includes(lower);
  }

  function renderGroups() {
    const container = $('groups-container');
    container.innerHTML = '';
    const q = state.query.trim();
    const favSet = new Set(state.favorites);

    const groups = [];
    if (q) {
      const matched = state.sites.filter((s) => matchSite(s, q));
      if (matched.length > 0) {
        groups.push({ id: 'search', name: `搜索结果「${q}」`, items: matched, draggable: false });
      }
    } else if (state.activeCat === 'favorites') {
      const favItems = state.favorites
        .map((id) => state.sites.find((s) => s.id === id))
        .filter(Boolean);
      groups.push({ id: 'favorites', name: '我的收藏', items: favItems, draggable: true });
    } else if (state.activeCat === 'all') {
      const favItems = state.favorites
        .map((id) => state.sites.find((s) => s.id === id))
        .filter(Boolean);
      if (favItems.length > 0) {
        groups.push({ id: 'favorites', name: '我的收藏', items: favItems, draggable: true });
      }
      for (const cat of state.categories) {
        const items = state.sites.filter((s) => s.category === cat.id);
        if (items.length > 0) {
          groups.push({ id: cat.id, name: cat.name, items, draggable: true });
        }
      }
    } else {
      const cat = state.categories.find((c) => c.id === state.activeCat);
      if (cat) {
        const items = state.sites.filter((s) => s.category === cat.id);
        groups.push({ id: cat.id, name: cat.name, items, draggable: true });
      }
    }

    if (groups.length === 0 || (groups.length === 1 && groups[0].items.length === 0)) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      if (q) {
        empty.innerHTML = `<h3>站内未找到「${escapeHtml(q)}」</h3><p>按 Enter 可直接使用 Bing 搜索全网，或点击下方将其添加到导航。</p>`;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'primary-btn';
        btn.textContent = `使用 Bing 搜索「${q}」`;
        btn.addEventListener('click', () => {
          window.open(`https://www.bing.com/search?q=${encodeURIComponent(q)}`, '_blank', 'noopener,noreferrer');
        });
        empty.appendChild(btn);
      } else {
        empty.innerHTML = '<h3>这个分类还没有网站</h3><p>点击右上角「添加网站」或点卡片星标收藏常用入口。</p>';
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'primary-btn';
        btn.textContent = '立即添加网站';
        btn.addEventListener('click', () => openSiteModal(null));
        empty.appendChild(btn);
      }
      container.appendChild(empty);
      return;
    }

    for (const grp of groups) {
      const section = document.createElement('section');
      section.className = 'group-section';
      section.dataset.groupId = grp.id;

      const header = document.createElement('div');
      header.className = 'group-header';
      header.innerHTML = `
        <div class="group-title-wrap">
          <span class="group-bar"></span>
          <h2 class="group-title">${escapeHtml(grp.name)}</h2>
          <span class="group-badge">${grp.items.length}</span>
        </div>
      `;
      section.appendChild(header);

      const grid = document.createElement('div');
      grid.className = 'sites-grid';

      for (const site of grp.items) {
        grid.appendChild(buildSiteCard(site, favSet.has(site.id), grp.id, q, grp.draggable));
      }

      section.appendChild(grid);
      container.appendChild(section);
    }
  }

  function buildSiteCard(site, isFav, groupId, query, allowDrag) {
    const card = document.createElement('a');
    card.className = 'site-card';
    card.href = site.url;
    card.dataset.siteId = site.id;
    card.dataset.groupId = groupId;
    if (state.prefs.newTab) {
      card.target = '_blank';
      card.rel = 'noopener noreferrer';
    }
    if (allowDrag) {
      card.draggable = true;
    }

    card.appendChild(buildIconNode(site));

    const info = document.createElement('div');
    info.className = 'site-info';
    info.innerHTML = `
      <span class="site-title">${highlightText(site.title, query)}</span>
      <span class="site-desc">${highlightText(site.description || extractHost(site.url), query)}</span>
    `;
    card.appendChild(info);

    if (isFav && groupId !== 'favorites') {
      const dot = document.createElement('span');
      dot.className = 'fav-dot';
      dot.title = '已收藏';
      card.appendChild(dot);
    }

    const actions = document.createElement('div');
    actions.className = 'site-actions';

    const favBtn = document.createElement('button');
    favBtn.type = 'button';
    favBtn.className = 'card-act' + (isFav ? ' is-fav' : '');
    favBtn.title = isFav ? '取消收藏' : '加入收藏';
    favBtn.innerHTML = '<svg viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>';
    favBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      toggleFavorite(site.id);
    });

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'card-act';
    editBtn.title = '编辑网站';
    editBtn.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>';
    editBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      openSiteModal(site);
    });

    actions.appendChild(favBtn);
    actions.appendChild(editBtn);
    card.appendChild(actions);

    card.addEventListener('click', (e) => {
      if (state.editMode) {
        e.preventDefault();
        openSiteModal(site);
        return;
      }
      recordRecent(site.id);
    });

    if (allowDrag) {
      card.addEventListener('dragstart', (e) => {
        state.dragId = site.id;
        card.classList.add('is-dragging');
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', site.id);
      });
      card.addEventListener('dragend', () => {
        state.dragId = null;
        card.classList.remove('is-dragging');
        document.querySelectorAll('.is-drop-target').forEach((el) => el.classList.remove('is-drop-target'));
      });
      card.addEventListener('dragover', (e) => {
        if (!state.dragId || state.dragId === site.id) return;
        e.preventDefault();
        card.classList.add('is-drop-target');
      });
      card.addEventListener('dragleave', () => {
        card.classList.remove('is-drop-target');
      });
      card.addEventListener('drop', (e) => {
        e.preventDefault();
        card.classList.remove('is-drop-target');
        if (!state.dragId || state.dragId === site.id) return;
        reorderSite(state.dragId, site.id, groupId);
      });
    }

    return card;
  }

  function renderAll() {
    renderRecent();
    renderCategoryTabs();
    renderGroups();
    updateClock();
  }

  /* ========================================================================
     Actions & Mutations
     ======================================================================== */
  function recordRecent(siteId) {
    state.recent = [siteId, ...state.recent.filter((id) => id !== siteId)].slice(0, 8);
    saveRecent();
    renderRecent();
  }

  function toggleFavorite(siteId) {
    const idx = state.favorites.indexOf(siteId);
    if (idx >= 0) {
      state.favorites.splice(idx, 1);
      showToast('已移出我的收藏');
    } else {
      state.favorites.unshift(siteId);
      showToast('已加入我的收藏');
    }
    saveData();
    renderAll();
  }

  function reorderSite(fromId, toId, groupId) {
    if (groupId === 'favorites') {
      const fromIdx = state.favorites.indexOf(fromId);
      const toIdx = state.favorites.indexOf(toId);
      if (fromIdx < 0 || toIdx < 0) return;
      const [moved] = state.favorites.splice(fromIdx, 1);
      state.favorites.splice(toIdx, 0, moved);
    } else {
      const fromIdx = state.sites.findIndex((s) => s.id === fromId);
      const toIdx = state.sites.findIndex((s) => s.id === toId);
      if (fromIdx < 0 || toIdx < 0) return;
      const [moved] = state.sites.splice(fromIdx, 1);
      moved.category = state.sites[toIdx >= fromIdx ? toIdx - 1 : toIdx]?.category || groupId;
      state.sites.splice(toIdx, 0, moved);
    }
    saveData();
    renderAll();
    showToast('已更新排序');
  }

  /* ========================================================================
     Modals: Add/Edit Site, Categories, Settings, Command Palette
     ======================================================================== */
  function populateCategorySelect(selectedId) {
    const sel = $('site-category');
    sel.innerHTML = '';
    for (const c of state.categories) {
      const opt = document.createElement('option');
      opt.value = c.id;
      opt.textContent = c.name;
      if (c.id === selectedId) opt.selected = true;
      sel.appendChild(opt);
    }
  }

  function openSiteModal(site) {
    const dlg = $('dialog-site');
    $('dialog-site-title').textContent = site ? '编辑网站' : '添加网站';
    $('site-id').value = site ? site.id : '';
    $('site-url').value = site ? site.url : '';
    $('site-title').value = site ? site.title : '';
    $('site-icon').value = site ? (site.icon || '') : '';
    $('site-desc').value = site ? (site.description || '') : '';
    const defaultCat = site ? site.category
      : (state.activeCat !== 'all' && state.activeCat !== 'favorites' ? state.activeCat : state.categories[0]?.id || 'tools');
    populateCategorySelect(defaultCat);
    $('site-fav').checked = site ? state.favorites.includes(site.id) : false;
    $('btn-delete-site').hidden = !site;
    dlg.showModal();
    setTimeout(() => (site ? $('site-title') : $('site-url')).focus(), 40);
  }

  function saveSiteFromModal(e) {
    e.preventDefault();
    const id = $('site-id').value.trim();
    const url = normalizeUrl($('site-url').value);
    const title = $('site-title').value.trim();
    const icon = $('site-icon').value.trim() || '🌐';
    const description = $('site-desc').value.trim();
    const category = $('site-category').value || state.categories[0]?.id || 'tools';
    const isFav = $('site-fav').checked;

    if (!url || !title) {
      showToast('请填写完整的网址与名称');
      return;
    }

    let finalId = id;
    if (id) {
      const target = state.sites.find((s) => s.id === id);
      if (target) {
        target.url = url;
        target.title = title;
        target.icon = icon;
        target.description = description;
        target.category = category;
      }
    } else {
      finalId = `u_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
      state.sites.unshift({ id: finalId, title, description, url, icon, category });
    }

    const favIdx = state.favorites.indexOf(finalId);
    if (isFav && favIdx < 0) state.favorites.unshift(finalId);
    if (!isFav && favIdx >= 0) state.favorites.splice(favIdx, 1);

    saveData();
    $('dialog-site').close();
    renderAll();
    showToast(id ? `已更新「${title}」` : `已添加「${title}」`);
  }

  function deleteSiteFromModal() {
    const id = $('site-id').value.trim();
    if (!id) return;
    const prevSites = JSON.parse(JSON.stringify(state.sites));
    const prevFavs = [...state.favorites];
    const prevRemoved = [...state.removedSeeds];
    const target = state.sites.find((s) => s.id === id);

    state.sites = state.sites.filter((s) => s.id !== id);
    state.favorites = state.favorites.filter((fid) => fid !== id);
    if (!state.removedSeeds.includes(id)) state.removedSeeds.push(id);
    saveData();
    $('dialog-site').close();
    renderAll();

    showToast(`已删除「${target ? target.title : '网站'}」`, () => {
      state.sites = prevSites;
      state.favorites = prevFavs;
      state.removedSeeds = prevRemoved;
      saveData();
      renderAll();
      showToast('已撤销删除');
    });
  }

  function openCategoryModal() {
    $('cat-name').value = '';
    renderCategoryManageList();
    $('dialog-category').showModal();
    setTimeout(() => $('cat-name').focus(), 40);
  }

  function renderCategoryManageList() {
    const list = $('cat-manage-list');
    list.innerHTML = '';
    const custom = state.categories.filter((c) => !c.builtIn);
    if (custom.length === 0) return;

    const label = document.createElement('span');
    label.className = 'setting-title';
    label.textContent = '已创建的自定义分类';
    list.appendChild(label);

    for (const c of custom) {
      const row = document.createElement('div');
      row.className = 'cat-manage-item';
      const count = state.sites.filter((s) => s.category === c.id).length;
      row.innerHTML = `<span>${escapeHtml(c.name)} (${count})</span>`;
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'text-btn';
      del.textContent = '删除';
      del.addEventListener('click', () => {
        const fallbackCat = state.categories.find((x) => x.id === 'tools')?.id || state.categories[0].id;
        for (const s of state.sites) {
          if (s.category === c.id) s.category = fallbackCat;
        }
        state.categories = state.categories.filter((x) => x.id !== c.id);
        if (state.activeCat === c.id) state.activeCat = 'all';
        saveData();
        renderCategoryManageList();
        renderAll();
        showToast(`已删除分类「${c.name}」`);
      });
      row.appendChild(del);
      list.appendChild(row);
    }
  }

  function syncSettingsUI() {
    document.querySelectorAll('#seg-theme button').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.val === state.prefs.theme);
    });
    document.querySelectorAll('#accent-swatches .swatch').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.accent === state.prefs.accent);
    });
    document.querySelectorAll('#seg-icon-mode button').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.val === state.prefs.iconMode);
    });
    $('opt-compact').checked = Boolean(state.prefs.compact);
    $('opt-newtab').checked = Boolean(state.prefs.newTab);
    $('opt-recent').checked = Boolean(state.prefs.showRecent);
  }

  /* ========================================================================
     Command Palette
     ======================================================================== */
  function openPalette() {
    $('palette-input').value = '';
    state.paletteIndex = 0;
    renderPaletteList('');
    $('dialog-palette').showModal();
    setTimeout(() => $('palette-input').focus(), 30);
  }

  function renderPaletteList(rawQuery) {
    const q = (rawQuery || '').trim().toLowerCase();
    const commands = [
      { kind: 'cmd', icon: '➕', title: '添加新网站', sub: '快捷命令', run: () => openSiteModal(null) },
      { kind: 'cmd', icon: '📁', title: '新建自定义分类', sub: '快捷命令', run: () => openCategoryModal() },
      { kind: 'cmd', icon: '🌗', title: '切换浅色 / 深色模式', sub: '外观', run: () => toggleQuickTheme() },
      { kind: 'cmd', icon: '⚙️', title: '打开偏好设置与备份', sub: '设置', run: () => { syncSettingsUI(); $('dialog-settings').showModal(); } },
      { kind: 'cmd', icon: '💾', title: '导出本地 JSON 备份', sub: '数据', run: () => exportBackup() }
    ];

    const matchedSites = state.sites
      .filter((s) => !q || matchSite(s, q))
      .slice(0, q ? 12 : 6)
      .map((s) => ({
        kind: 'site',
        icon: s.icon || '🔗',
        title: s.title,
        sub: s.description || extractHost(s.url),
        run: () => {
          recordRecent(s.id);
          window.open(s.url, state.prefs.newTab ? '_blank' : '_self', 'noopener,noreferrer');
        }
      }));

    const matchedCmds = commands.filter((c) => !q || c.title.toLowerCase().includes(q) || c.sub.toLowerCase().includes(q));
    state.paletteItems = [...matchedSites, ...matchedCmds];
    state.paletteIndex = Math.min(state.paletteIndex, Math.max(0, state.paletteItems.length - 1));

    const list = $('palette-list');
    list.innerHTML = '';
    if (state.paletteItems.length === 0) {
      list.innerHTML = '<div style="padding:20px;text-align:center;color:var(--text-3);font-size:13px">无匹配结果</div>';
      return;
    }

    state.paletteItems.forEach((item, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'palette-item' + (idx === state.paletteIndex ? ' is-selected' : '');
      btn.innerHTML = `<span>${escapeHtml(item.icon)}</span><span class="palette-item-title">${escapeHtml(item.title)}</span><span class="palette-item-sub">${escapeHtml(item.sub)}</span>`;
      btn.addEventListener('click', () => {
        $('dialog-palette').close();
        item.run();
      });
      list.appendChild(btn);
    });
  }

  /* ========================================================================
     Backup Export / Import / Reset
     ======================================================================== */
  function exportBackup() {
    const payload = {
      app: 'begin.muririn.cn',
      version: 2,
      exportedAt: new Date().toISOString(),
      categories: state.categories,
      sites: state.sites,
      favorites: state.favorites,
      prefs: state.prefs
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `begin-nav-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('已导出本地 JSON 备份');
  }

  function importBackupFile(file) {
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = safeJsonParse(String(reader.result || ''), null);
      if (!parsed || !Array.isArray(parsed.sites)) {
        showToast('备份文件格式无效');
        return;
      }
      if (Array.isArray(parsed.categories) && parsed.categories.length > 0) {
        state.categories = parsed.categories;
      }
      state.sites = parsed.sites;
      if (Array.isArray(parsed.favorites)) state.favorites = parsed.favorites;
      if (parsed.prefs && typeof parsed.prefs === 'object') {
        state.prefs = { ...DEFAULT_PREFS, ...parsed.prefs };
        savePrefs();
        applyPrefs(false);
      }
      saveData();
      renderAll();
      $('dialog-settings').close();
      showToast(`已成功导入 ${state.sites.length} 个网站`);
    };
    reader.readAsText(file);
  }

  function toggleQuickTheme() {
    const cur = resolveTheme(state.prefs.theme);
    state.prefs.theme = cur === 'dark' ? 'light' : 'dark';
    savePrefs();
    applyPrefs(true);
  }

  /* ========================================================================
     Event Binding & Boot
     ======================================================================== */
  function bindEvents() {
    // Search Form
    const searchInput = $('search-input');
    const clearBtn = $('search-clear');

    searchInput.addEventListener('input', () => {
      state.query = searchInput.value;
      clearBtn.hidden = !state.query;
      if (state.prefs.engine === 'local') {
        renderRecent();
        renderGroups();
      }
    });

    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        const idx = SEARCH_ENGINES.findIndex((en) => en.id === state.prefs.engine);
        state.prefs.engine = SEARCH_ENGINES[(idx + 1) % SEARCH_ENGINES.length].id;
        savePrefs();
        renderEngines();
        if (state.prefs.engine !== 'local') {
          state.query = '';
          renderGroups();
        } else {
          state.query = searchInput.value;
          renderGroups();
        }
      } else if (e.key === 'Escape') {
        searchInput.value = '';
        state.query = '';
        clearBtn.hidden = true;
        renderAll();
        searchInput.blur();
      }
    });

    clearBtn.addEventListener('click', () => {
      searchInput.value = '';
      state.query = '';
      clearBtn.hidden = true;
      renderAll();
      searchInput.focus();
    });

    $('search-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const q = searchInput.value.trim();
      if (!q) return;
      const eng = SEARCH_ENGINES.find((en) => en.id === state.prefs.engine) || SEARCH_ENGINES[0];
      if (eng.id === 'local') {
        const hit = state.sites.find((s) => matchSite(s, q));
        if (hit) {
          recordRecent(hit.id);
          window.open(hit.url, state.prefs.newTab ? '_blank' : '_self', 'noopener,noreferrer');
          return;
        }
        window.open(`https://www.bing.com/search?q=${encodeURIComponent(q)}`, '_blank', 'noopener,noreferrer');
      } else {
        window.open(`${eng.url}${encodeURIComponent(q)}`, '_blank', 'noopener,noreferrer');
      }
    });

    // Topbar buttons
    $('btn-add-site').addEventListener('click', () => openSiteModal(null));
    $('btn-add-cat').addEventListener('click', () => openCategoryModal());
    $('btn-theme').addEventListener('click', () => toggleQuickTheme());
    $('btn-palette').addEventListener('click', () => openPalette());
    $('btn-settings').addEventListener('click', () => {
      syncSettingsUI();
      $('dialog-settings').showModal();
    });

    const toggleEdit = (force) => {
      state.editMode = typeof force === 'boolean' ? force : !state.editMode;
      document.body.classList.toggle('is-editing', state.editMode);
      $('btn-edit-mode').setAttribute('aria-pressed', String(state.editMode));
      $('edit-banner').hidden = !state.editMode;
    };
    $('btn-edit-mode').addEventListener('click', () => toggleEdit());
    $('btn-exit-edit').addEventListener('click', () => toggleEdit(false));

    $('btn-clear-recent').addEventListener('click', () => {
      state.recent = [];
      saveRecent();
      renderRecent();
      showToast('已清空最近访问');
    });

    // Site Modal
    $('form-site').addEventListener('submit', saveSiteFromModal);
    $('btn-delete-site').addEventListener('click', deleteSiteFromModal);
    $('btn-auto-title').addEventListener('click', () => {
      const host = extractHost(normalizeUrl($('site-url').value));
      if (!host) {
        showToast('请先输入有效网址');
        return;
      }
      const clean = host.replace(/^www\./, '').split('.')[0];
      $('site-title').value = clean.charAt(0).toUpperCase() + clean.slice(1);
    });

    // Category Modal
    $('form-category').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('cat-name').value.trim();
      if (!name) return;
      const id = `cat_${Date.now().toString(36)}`;
      state.categories.push({ id, name, builtIn: false });
      saveData();
      $('cat-name').value = '';
      renderCategoryManageList();
      renderAll();
      showToast(`已新建分类「${name}」`);
    });

    // Settings Controls
    document.querySelectorAll('#seg-theme button').forEach((b) => {
      b.addEventListener('click', () => {
        state.prefs.theme = b.dataset.val;
        savePrefs();
        applyPrefs(true);
      });
    });

    document.querySelectorAll('#accent-swatches .swatch').forEach((b) => {
      b.addEventListener('click', () => {
        state.prefs.accent = b.dataset.accent;
        savePrefs();
        applyPrefs(false);
      });
    });

    document.querySelectorAll('#seg-icon-mode button').forEach((b) => {
      b.addEventListener('click', () => {
        state.prefs.iconMode = b.dataset.val;
        savePrefs();
        syncSettingsUI();
        renderGroups();
      });
    });

    $('opt-compact').addEventListener('change', (e) => {
      state.prefs.compact = e.target.checked;
      savePrefs();
      applyPrefs(false);
    });
    $('opt-newtab').addEventListener('change', (e) => {
      state.prefs.newTab = e.target.checked;
      savePrefs();
      renderAll();
    });
    $('opt-recent').addEventListener('change', (e) => {
      state.prefs.showRecent = e.target.checked;
      savePrefs();
      renderRecent();
    });

    $('btn-export').addEventListener('click', exportBackup);
    $('btn-import').addEventListener('click', () => $('file-import').click());
    $('file-import').addEventListener('change', (e) => {
      const f = e.target.files && e.target.files[0];
      if (f) importBackupFile(f);
      e.target.value = '';
    });
    $('btn-reset').addEventListener('click', () => {
      if (!window.confirm('确认恢复全部默认网址与设置？自定义条目将被清空。')) return;
      localStorage.removeItem(STORAGE_DATA);
      localStorage.removeItem(STORAGE_PREFS);
      localStorage.removeItem(STORAGE_RECENT);
      state.activeCat = 'all';
      state.query = '';
      loadState();
      applyPrefs(true);
      renderEngines();
      renderAll();
      $('dialog-settings').close();
      showToast('已恢复默认导航数据');
    });

    // Palette
    const palInput = $('palette-input');
    palInput.addEventListener('input', () => {
      state.paletteIndex = 0;
      renderPaletteList(palInput.value);
    });
    palInput.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        state.paletteIndex = (state.paletteIndex + 1) % Math.max(1, state.paletteItems.length);
        renderPaletteList(palInput.value);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        state.paletteIndex = (state.paletteIndex - 1 + Math.max(1, state.paletteItems.length)) % Math.max(1, state.paletteItems.length);
        renderPaletteList(palInput.value);
      } else if (e.key === 'Enter' && state.paletteItems[state.paletteIndex]) {
        e.preventDefault();
        const item = state.paletteItems[state.paletteIndex];
        $('dialog-palette').close();
        item.run();
      }
    });

    // Close dialogs on backdrop click or close button
    document.querySelectorAll('[data-close-dialog]').forEach((btn) => {
      btn.addEventListener('click', () => btn.closest('dialog')?.close());
    });
    document.querySelectorAll('dialog.modal').forEach((dlg) => {
      dlg.addEventListener('click', (e) => {
        if (e.target === dlg) dlg.close();
      });
    });

    // Toast Undo
    $('toast-undo').addEventListener('click', () => {
      if (typeof state.undoSnapshot === 'function') {
        const fn = state.undoSnapshot;
        state.undoSnapshot = null;
        $('toast').hidden = true;
        fn();
      }
    });

    // Back-to-top
    const toTop = $('btn-to-top');
    window.addEventListener('scroll', () => {
      toTop.hidden = window.scrollY < 320;
    }, { passive: true });
    toTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // Global Keyboard Shortcuts
    window.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openPalette();
        return;
      }
      const tag = (document.activeElement?.tagName || '').toLowerCase();
      if (e.key === '/' && tag !== 'input' && tag !== 'textarea' && !document.querySelector('dialog[open]')) {
        e.preventDefault();
        searchInput.focus();
      }
    });

    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      if (state.prefs.theme === 'system') applyPrefs(false);
    });
  }

  /* ========================================================================
     Init
     ======================================================================== */
  loadState();
  applyPrefs(false);
  renderEngines();
  renderAll();
  bindEvents();
  setInterval(updateClock, 30000);
})();
