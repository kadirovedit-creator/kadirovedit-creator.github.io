/**
 * COFCLIENT — 🇺🇿 O'zbek Serverlari Directory Logic
 * Fetches real-time Minecraft server status from api.mcsrvstat.us/3/{ip}
 * with localStorage caching and strict honesty (STATUS UNKNOWN on API failure).
 */
(() => {
  'use strict';

  const SERVERS = Array.isArray(window.COFCLIENT_SERVERS) ? window.COFCLIENT_SERVERS : [];
  const CATEGORIES = Array.isArray(window.COFCLIENT_CATEGORIES)
    ? window.COFCLIENT_CATEGORIES
    : ['PvP', 'SMP', 'Survival', 'Anarchy', 'BoxPvP', 'BedWars', 'SkyBlock', 'Lifesteal', 'MiniGames', 'Vanilla', 'Other'];
  const CACHE_KEY = 'cofclient_uz_servers_status_v2';
  const CACHE_TTL_MS = 60 * 1000; // 60 seconds
  const AUTO_REFRESH_MS = 90 * 1000; // 90 seconds while tab is visible
  const FETCH_TIMEOUT_MS = 9000;
  const BATCH_SIZE = 6; // Polite concurrent status checks for large directories

  const state = {
    category: 'ALL',
    search: '',
    editionFilter: new Set(),
    statusFilter: new Set(),
    sort: 'online_first',
    statuses: {}, // ip -> { state: 'online'|'offline'|'unknown'|'loading', playersOnline, playersMax, version, motd, checkedAt }
    lastUpdated: null,
    isRefreshing: false,
    activeModalServer: null,
    toastTimer: null
  };

  // DOM Elements
  const els = {
    grid: document.getElementById('servers-grid'),
    tabsContainer: document.getElementById('srv-tabs'),
    empty: document.getElementById('srv-empty'),
    resultsText: document.getElementById('srv-results-text'),
    statTotal: document.getElementById('srv-stat-total'),
    statOnline: document.getElementById('srv-stat-online'),
    statPlayers: document.getElementById('srv-stat-players'),
    updatedAt: document.getElementById('srv-updated-at'),
    refreshBtn: document.getElementById('srv-refresh-btn'),
    search: document.getElementById('srv-search'),
    sort: document.getElementById('srv-sort'),
    clearBtn: document.getElementById('srv-clear-filters'),
    emptyReset: document.getElementById('srv-empty-reset'),
    tabs: [],
    chips: Array.from(document.querySelectorAll('.srv-chip')),
    toast: document.getElementById('srv-toast'),
    // Details Modal
    modal: document.getElementById('server-modal'),
    modalClose: document.getElementById('smod-close'),
    smodLogoBox: document.getElementById('smod-logo-box'),
    smodName: document.getElementById('smod-name'),
    smodVerified: document.getElementById('smod-verified'),
    smodStatusRow: document.getElementById('smod-status-row'),
    smodTags: document.getElementById('smod-tags'),
    smodIp: document.getElementById('smod-ip'),
    smodCopyIp: document.getElementById('smod-copy-ip'),
    smodBedrockPanel: document.getElementById('smod-bedrock-panel'),
    smodBedrockPort: document.getElementById('smod-bedrock-port'),
    smodCopyPort: document.getElementById('smod-copy-port'),
    smodMetrics: document.getElementById('smod-metrics'),
    smodMotdWrap: document.getElementById('smod-motd-wrap'),
    smodMotd: document.getElementById('smod-motd'),
    smodDesc: document.getElementById('smod-desc'),
    smodLinksWrap: document.getElementById('smod-links-wrap'),
    smodLinks: document.getElementById('smod-links'),
    smodHowToJoin: document.getElementById('smod-how-to-join'),
    smodWebsite: document.getElementById('smod-website'),
    // Join Modal
    joinModal: document.getElementById('join-modal'),
    joinClose: document.getElementById('jmod-close'),
    joinOk: document.getElementById('jmod-ok'),
    joinCopy: document.getElementById('jmod-copy-btn'),
    joinOpenBtn: document.getElementById('srv-open-join-guide'),
    joinTabs: Array.from(document.querySelectorAll('.jmod-tab')),
    jmodStepsJava: document.getElementById('jmod-steps-java'),
    jmodStepsBedrock: document.getElementById('jmod-steps-bedrock'),
    jmodJavaIp: document.getElementById('jmod-java-ip'),
    jmodBedrockIp: document.getElementById('jmod-bedrock-ip'),
    jmodBedrockPort: document.getElementById('jmod-bedrock-port'),
    jmodServerNote: document.getElementById('jmod-server-note')
  };

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getInitials(name) {
    const parts = String(name || 'MC').trim().split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return String(name || 'MC').slice(0, 2).toUpperCase();
  }

  function showToast(msg) {
    if (!els.toast) return;
    els.toast.textContent = msg;
    els.toast.classList.add('is-show');
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => {
      els.toast.classList.remove('is-show');
    }, 2400);
  }

  async function copyText(text, successMsg) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      showToast(successMsg || `Nusxalandi: ${text}`);
    } catch {
      showToast(`IP: ${text}`);
    }
  }

  function formatTime(ts) {
    if (!ts) return '—';
    try {
      return new Date(ts).toLocaleTimeString('uz-UZ', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });
    } catch {
      return '—';
    }
  }

  function cleanMotdLines(motd) {
    if (!motd) return '';
    if (Array.isArray(motd.clean) && motd.clean.length) {
      return motd.clean.map((l) => String(l).trim()).filter(Boolean).join('\n');
    }
    return '';
  }

  function loadCache() {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || !parsed.statuses) return false;
      if (Date.now() - (parsed.savedAt || 0) > CACHE_TTL_MS) return false;
      state.statuses = parsed.statuses;
      state.lastUpdated = parsed.savedAt || Date.now();
      return true;
    } catch {
      return false;
    }
  }

  function saveCache() {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({
        savedAt: state.lastUpdated || Date.now(),
        statuses: state.statuses
      }));
    } catch {
      // Ignore storage quota errors
    }
  }

  function getStatus(server) {
    return state.statuses[server.ip] || {
      state: 'loading',
      playersOnline: null,
      playersMax: null,
      version: null,
      motd: '',
      checkedAt: null
    };
  }

  async function fetchServerStatus(server) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
    try {
      const res = await fetch(`https://api.mcsrvstat.us/3/${encodeURIComponent(server.ip)}`, {
        signal: controller.signal,
        headers: { Accept: 'application/json' }
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = await res.json();
      if (!data || typeof data.online !== 'boolean') {
        throw new Error('Invalid payload');
      }

      if (data.online) {
        return {
          state: 'online',
          playersOnline: typeof data.players?.online === 'number' ? data.players.online : 0,
          playersMax: typeof data.players?.max === 'number' ? data.players.max : null,
          version: data.version ? String(data.version).trim() : null,
          motd: cleanMotdLines(data.motd),
          checkedAt: Date.now()
        };
      }

      return {
        state: 'offline',
        playersOnline: null,
        playersMax: null,
        version: null,
        motd: '',
        checkedAt: Date.now()
      };
    } catch {
      // Never assume API failure means server is offline
      return {
        state: 'unknown',
        playersOnline: null,
        playersMax: null,
        version: null,
        motd: '',
        checkedAt: Date.now()
      };
    } finally {
      clearTimeout(timer);
    }
  }

  async function refreshAllStatuses(force = false) {
    if (state.isRefreshing) return;
    if (!force && loadCache()) {
      updateSummary();
      render();
      return;
    }

    state.isRefreshing = true;
    els.refreshBtn?.classList.add('is-spinning');
    if (els.updatedAt) els.updatedAt.textContent = 'Tekshirilmoqda...';

    for (let i = 0; i < SERVERS.length; i += BATCH_SIZE) {
      const batch = SERVERS.slice(i, i + BATCH_SIZE);
      const results = await Promise.all(
        batch.map(async (srv) => [srv.ip, await fetchServerStatus(srv)])
      );
      results.forEach(([ip, st]) => {
        state.statuses[ip] = st;
      });
      state.lastUpdated = Date.now();
      updateSummary();
      render();
    }

    state.isRefreshing = false;
    els.refreshBtn?.classList.remove('is-spinning');
    saveCache();
    updateSummary();
    render();

    if (state.activeModalServer && els.modal?.classList.contains('is-open')) {
      populateDetailsModal(state.activeModalServer);
    }
  }

  function buildCategoryTabs() {
    if (!els.tabsContainer) return;
    const counts = { ALL: SERVERS.length };
    CATEGORIES.forEach((cat) => { counts[cat] = 0; });
    SERVERS.forEach((s) => {
      (s.categories || []).forEach((cat) => {
        if (cat in counts) counts[cat]++;
      });
    });

    const items = ['ALL', ...CATEGORIES];
    els.tabsContainer.innerHTML = items.map((cat) => {
      const label = cat === 'ALL' ? 'Barchasi' : cat;
      const active = state.category === cat;
      return `
        <button type="button" class="srv-tab ${active ? 'is-active' : ''}" role="tab" aria-selected="${active}" data-cat="${escapeHtml(cat)}">
          <span>${escapeHtml(label)}</span>
          <span class="srv-tab-count">${counts[cat] || 0}</span>
        </button>
      `;
    }).join('');

    els.tabs = Array.from(els.tabsContainer.querySelectorAll('.srv-tab'));
    els.tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        state.category = tab.dataset.cat || 'ALL';
        els.tabs.forEach((t) => {
          const isAct = t === tab;
          t.classList.toggle('is-active', isAct);
          t.setAttribute('aria-selected', String(isAct));
        });
        render();
      });
    });
  }

  function updateCategoryCounts() {
    buildCategoryTabs();
  }

  function updateSummary() {
    let onlineCount = 0;
    let totalPlayers = 0;
    let knownPlayers = false;

    SERVERS.forEach((s) => {
      const st = getStatus(s);
      if (st.state === 'online') {
        onlineCount++;
        if (typeof st.playersOnline === 'number') {
          totalPlayers += st.playersOnline;
          knownPlayers = true;
        }
      }
    });

    if (els.statTotal) els.statTotal.textContent = String(SERVERS.length);
    if (els.statOnline) {
      els.statOnline.textContent = state.lastUpdated ? `${onlineCount}/${SERVERS.length}` : '—';
    }
    if (els.statPlayers) {
      els.statPlayers.textContent = knownPlayers ? totalPlayers.toLocaleString('uz-UZ') : '—';
    }
    if (els.updatedAt) {
      els.updatedAt.textContent = state.lastUpdated ? formatTime(state.lastUpdated) : 'Kutilmoqda...';
    }
  }

  function hasActiveFilters() {
    return (
      state.category !== 'ALL' ||
      state.search.trim().length > 0 ||
      state.editionFilter.size > 0 ||
      state.statusFilter.size > 0
    );
  }

  function getFilteredServers() {
    const q = state.search.trim().toLowerCase();

    const list = SERVERS.filter((s) => {
      if (state.category !== 'ALL' && !s.categories.includes(state.category)) {
        return false;
      }
      if (q) {
        const hay = `${s.name} ${s.ip} ${s.categories.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (state.editionFilter.size > 0) {
        for (const ed of state.editionFilter) {
          if (!s.edition.includes(ed)) return false;
        }
      }
      if (state.statusFilter.size > 0) {
        const st = getStatus(s).state;
        if (!state.statusFilter.has(st)) return false;
      }
      return true;
    });

    const rank = (st) => {
      if (st.state === 'online') return 0;
      if (st.state === 'unknown') return 1;
      if (st.state === 'loading') return 2;
      return 3;
    };

    list.sort((a, b) => {
      const sa = getStatus(a);
      const sb = getStatus(b);
      if (state.sort === 'alpha') {
        return a.name.localeCompare(b.name);
      }
      if (state.sort === 'most_players') {
        const pa = sa.state === 'online' ? (sa.playersOnline ?? -1) : -2;
        const pb = sb.state === 'online' ? (sb.playersOnline ?? -1) : -2;
        if (pb !== pa) return pb - pa;
        return a.name.localeCompare(b.name);
      }
      // Default: online_first
      const ra = rank(sa);
      const rb = rank(sb);
      if (ra !== rb) return ra - rb;
      const pa = sa.playersOnline ?? -1;
      const pb = sb.playersOnline ?? -1;
      if (pb !== pa) return pb - pa;
      return a.name.localeCompare(b.name);
    });

    return list;
  }

  function renderStatusBadge(st) {
    if (st.state === 'online') {
      return '<span class="srv-status-pill is-online"><span class="s-dot" aria-hidden="true"></span>Online</span>';
    }
    if (st.state === 'offline') {
      return '<span class="srv-status-pill is-offline"><span class="s-dot" aria-hidden="true"></span>Offline</span>';
    }
    if (st.state === 'unknown') {
      return '<span class="srv-status-pill is-unknown"><span class="s-dot" aria-hidden="true"></span>STATUS UNKNOWN</span>';
    }
    return '<span class="srv-status-pill is-loading">Tekshirilmoqda...</span>';
  }

  function renderCategoryTags(server) {
    const modeTags = (server.categories || []).map((cat) => {
      const slug = String(cat).toLowerCase().replace(/[^a-z0-9]+/g, '');
      return `<span class="srv-tag srv-tag-${escapeHtml(slug || 'other')}">${escapeHtml(cat)}</span>`;
    });
    const edTags = (server.edition || []).map((ed) => `<span class="srv-tag srv-tag-ed">${escapeHtml(ed)}</span>`);
    return [...modeTags, ...edTags].join('');
  }

  function renderLogoHtml(server, cls = 'srv-logo-img') {
    const initials = escapeHtml(getInitials(server.name));
    if (!server.logo) {
      return `<span class="srv-logo-fallback">${initials}</span>`;
    }
    return `<img src="${escapeHtml(server.logo)}" alt="${escapeHtml(server.name)} rasmiy logotipi" class="${cls}" loading="lazy" decoding="async" data-fallback="${initials}" />`;
  }

  function attachLogoFallbacks(root) {
    root.querySelectorAll('img[data-fallback]').forEach((img) => {
      img.addEventListener('error', () => {
        const span = document.createElement('span');
        span.className = 'srv-logo-fallback';
        span.textContent = img.getAttribute('data-fallback') || 'MC';
        img.replaceWith(span);
      }, { once: true });
    });
  }

  function renderSkeletons() {
    els.grid.innerHTML = Array.from({ length: 6 }, () => '<div class="srv-skeleton" aria-hidden="true"></div>').join('');
  }

  function render() {
    const filtered = getFilteredServers();
    els.clearBtn?.classList.toggle('hidden', !hasActiveFilters());

    if (els.resultsText) {
      els.resultsText.textContent = `${filtered.length} ta server ko'rsatilmoqda (jami ${SERVERS.length} ta)`;
    }

    if (filtered.length === 0) {
      els.grid.innerHTML = '';
      els.empty?.classList.remove('hidden');
      return;
    }

    els.empty?.classList.add('hidden');

    els.grid.innerHTML = filtered.map((s, idx) => {
      const st = getStatus(s);
      const stateCls = st.state === 'offline' ? 'is-offline' : st.state === 'unknown' ? 'is-unknown' : '';
      const hasPlayers = st.state === 'online' && typeof st.playersOnline === 'number';
      const playersText = hasPlayers
        ? (typeof st.playersMax === 'number' ? `${st.playersOnline} / ${st.playersMax}` : `${st.playersOnline}`)
        : '—';
      const pct = hasPlayers && st.playersMax > 0 ? Math.min(1, st.playersOnline / st.playersMax) : 0;
      const versionText = st.version ? st.version : (st.state === 'loading' ? '...' : '—');
      const editionText = s.edition.join(' / ');

      return `
        <article class="srv-card ${stateCls}" data-server-id="${escapeHtml(s.id)}" style="animation-delay:${Math.min(idx * 45, 270)}ms">
          <div class="srv-card-head">
            <div class="srv-logo-box">${renderLogoHtml(s)}</div>
            <div class="srv-card-info">
              <div class="srv-name-row">
                <h2 class="srv-name">${escapeHtml(s.name)}</h2>
                <span class="srv-uz-badge">🇺🇿 UZ</span>
              </div>
              <div class="srv-tags">${renderCategoryTags(s)}</div>
            </div>
            ${renderStatusBadge(st)}
          </div>

          <div class="srv-card-meta">
            <div class="srv-meta-item">
              <span class="srv-meta-k">O'yinchilar</span>
              <span class="srv-meta-v ${hasPlayers ? 'is-players' : 'is-muted'}">${escapeHtml(playersText)}</span>
              ${hasPlayers && st.playersMax > 0 ? `<div class="srv-bar-track"><div class="srv-bar-fill" style="transform:scaleX(${pct.toFixed(3)})"></div></div>` : ''}
            </div>
            <div class="srv-meta-item">
              <span class="srv-meta-k">Versiya</span>
              <span class="srv-meta-v ${st.version ? '' : 'is-muted'}" title="${escapeHtml(versionText)}">${escapeHtml(versionText)}</span>
            </div>
            <div class="srv-meta-item">
              <span class="srv-meta-k">Platforma</span>
              <span class="srv-meta-v">${escapeHtml(editionText)}</span>
            </div>
          </div>

          <div class="srv-ip-row">
            <span class="srv-ip-text" title="${escapeHtml(s.ip)}">${escapeHtml(s.ip)}</span>
            <button type="button" class="srv-copy-btn" data-copy-ip="${escapeHtml(s.ip)}">
              <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
              IP nusxalash
            </button>
          </div>

          <div class="srv-card-actions">
            <button type="button" class="srv-act-btn srv-act-details" data-open-details="${escapeHtml(s.id)}">
              Batafsil
            </button>
            ${s.website ? `<a href="${escapeHtml(s.website)}" target="_blank" rel="noopener noreferrer" class="srv-act-btn srv-act-site">Rasmiy sayt ↗</a>` : ''}
          </div>
        </article>
      `;
    }).join('');

    attachLogoFallbacks(els.grid);
  }

  function populateDetailsModal(server) {
    const st = getStatus(server);
    els.smodLogoBox.innerHTML = renderLogoHtml(server, 'srv-logo-img');
    attachLogoFallbacks(els.smodLogoBox);

    els.smodName.textContent = server.name;
    els.smodVerified.classList.toggle('hidden', !server.verified);
    els.smodStatusRow.innerHTML = renderStatusBadge(st);
    els.smodTags.innerHTML = renderCategoryTags(server);
    els.smodIp.textContent = server.ip;

    if (server.bedrockPort) {
      els.smodBedrockPanel.classList.remove('hidden');
      els.smodBedrockPort.textContent = String(server.bedrockPort);
    } else {
      els.smodBedrockPanel.classList.add('hidden');
    }

    const playersVal = st.state === 'online' && typeof st.playersOnline === 'number'
      ? (typeof st.playersMax === 'number' ? `${st.playersOnline} / ${st.playersMax}` : String(st.playersOnline))
      : '—';

    els.smodMetrics.innerHTML = `
      <div class="srv-meta-item">
        <span class="srv-meta-k">O'yinchilar</span>
        <span class="srv-meta-v ${st.state === 'online' ? 'is-players' : 'is-muted'}">${escapeHtml(playersVal)}</span>
      </div>
      <div class="srv-meta-item">
        <span class="srv-meta-k">Versiya</span>
        <span class="srv-meta-v ${st.version ? '' : 'is-muted'}">${escapeHtml(st.version || '—')}</span>
      </div>
      <div class="srv-meta-item">
        <span class="srv-meta-k">Edition</span>
        <span class="srv-meta-v">${escapeHtml(server.edition.join(' / '))}</span>
      </div>
    `;

    if (st.motd) {
      els.smodMotdWrap.classList.remove('hidden');
      els.smodMotd.textContent = st.motd;
    } else {
      els.smodMotdWrap.classList.add('hidden');
    }

    els.smodDesc.textContent = server.description || "O'zbekiston Minecraft serveri.";

    const socials = Array.isArray(server.socials) ? server.socials : [];
    if (socials.length > 0) {
      els.smodLinksWrap.classList.remove('hidden');
      els.smodLinks.innerHTML = socials
        .map((lnk) => `<a href="${escapeHtml(lnk.url)}" target="_blank" rel="noopener noreferrer" class="smod-link-pill">${escapeHtml(lnk.label)} ↗</a>`)
        .join('');
    } else {
      els.smodLinksWrap.classList.add('hidden');
    }

    if (server.website) {
      els.smodWebsite.classList.remove('hidden');
      els.smodWebsite.href = server.website;
    } else {
      els.smodWebsite.classList.add('hidden');
    }
  }

  function openDetailsModal(serverId) {
    const server = SERVERS.find((s) => s.id === serverId);
    if (!server) return;
    state.activeModalServer = server;
    populateDetailsModal(server);
    els.modal.classList.add('is-open');
    els.modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeDetailsModal() {
    els.modal.classList.remove('is-open');
    els.modal.setAttribute('aria-hidden', 'true');
    if (!els.joinModal.classList.contains('is-open')) {
      document.body.style.overflow = '';
    }
  }

  function openJoinModal(server) {
    const target = server || SERVERS[0] || { name: 'Server', ip: 'afandismp.uz', bedrockPort: 19132 };
    els.jmodJavaIp.textContent = target.ip;
    els.jmodBedrockIp.textContent = target.ip;
    els.jmodBedrockPort.textContent = String(target.bedrockPort || 19132);
    els.jmodServerNote.textContent = server
      ? `${server.name} serveriga ulanish bo'yicha yo'riqnoma:`
      : "Minecraft serveriga ulanish uchun quyidagi qadamlarni bajaring:";
    els.joinCopy.setAttribute('data-copy-ip', target.ip);

    els.joinModal.classList.add('is-open');
    els.joinModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeJoinModal() {
    els.joinModal.classList.remove('is-open');
    els.joinModal.setAttribute('aria-hidden', 'true');
    if (!els.modal.classList.contains('is-open')) {
      document.body.style.overflow = '';
    }
  }

  function resetAllFilters() {
    state.category = 'ALL';
    state.search = '';
    state.editionFilter.clear();
    state.statusFilter.clear();
    state.sort = 'online_first';
    if (els.search) els.search.value = '';
    if (els.sort) els.sort.value = 'online_first';
    els.tabs.forEach((t) => {
      const active = t.dataset.cat === 'ALL';
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', String(active));
    });
    els.chips.forEach((c) => c.classList.remove('is-active'));
    render();
  }

  // Event Listeners
  els.tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      state.category = tab.dataset.cat || 'ALL';
      els.tabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      render();
    });
  });

  els.chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const type = chip.dataset.filterType;
      const val = chip.dataset.filterVal;
      const set = type === 'edition' ? state.editionFilter : state.statusFilter;
      if (set.has(val)) {
        set.delete(val);
        chip.classList.remove('is-active');
      } else {
        set.add(val);
        chip.classList.add('is-active');
      }
      render();
    });
  });

  els.search?.addEventListener('input', () => {
    state.search = els.search.value;
    render();
  });

  els.sort?.addEventListener('change', () => {
    state.sort = els.sort.value;
    render();
  });

  els.clearBtn?.addEventListener('click', resetAllFilters);
  els.emptyReset?.addEventListener('click', resetAllFilters);

  els.refreshBtn?.addEventListener('click', () => {
    refreshAllStatuses(true);
  });

  els.grid?.addEventListener('click', (e) => {
    const copyBtn = e.target.closest('[data-copy-ip]');
    if (copyBtn) {
      const ip = copyBtn.getAttribute('data-copy-ip');
      copyText(ip, `IP nusxalandi: ${ip}`);
      return;
    }
    const detailBtn = e.target.closest('[data-open-details]');
    if (detailBtn) {
      openDetailsModal(detailBtn.getAttribute('data-open-details'));
    }
  });

  // Details modal controls
  els.modalClose?.addEventListener('click', closeDetailsModal);
  els.modal?.addEventListener('click', (e) => {
    if (e.target === els.modal) closeDetailsModal();
  });
  els.smodCopyIp?.addEventListener('click', () => {
    if (state.activeModalServer) {
      copyText(state.activeModalServer.ip, `IP nusxalandi: ${state.activeModalServer.ip}`);
    }
  });
  els.smodCopyPort?.addEventListener('click', () => {
    if (state.activeModalServer?.bedrockPort) {
      const p = String(state.activeModalServer.bedrockPort);
      copyText(p, `Bedrock port nusxalandi: ${p}`);
    }
  });
  els.smodHowToJoin?.addEventListener('click', () => {
    openJoinModal(state.activeModalServer);
  });

  // Join modal controls
  els.joinOpenBtn?.addEventListener('click', () => openJoinModal(null));
  els.joinClose?.addEventListener('click', closeJoinModal);
  els.joinOk?.addEventListener('click', closeJoinModal);
  els.joinModal?.addEventListener('click', (e) => {
    if (e.target === els.joinModal) closeJoinModal();
  });
  els.joinCopy?.addEventListener('click', () => {
    const ip = els.joinCopy.getAttribute('data-copy-ip');
    if (ip) copyText(ip, `IP nusxalandi: ${ip}`);
  });
  els.joinTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const ed = tab.dataset.editionTab;
      els.joinTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      els.jmodStepsJava.classList.toggle('hidden', ed !== 'java');
      els.jmodStepsBedrock.classList.toggle('hidden', ed !== 'bedrock');
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (els.joinModal?.classList.contains('is-open')) {
        closeJoinModal();
      } else if (els.modal?.classList.contains('is-open')) {
        closeDetailsModal();
      }
    }
  });

  // Init
  updateCategoryCounts();
  updateSummary();
  if (loadCache()) {
    updateSummary();
    render();
  } else {
    renderSkeletons();
    refreshAllStatuses(true);
  }

  // Auto-refresh while visible
  setInterval(() => {
    if (!document.hidden) {
      refreshAllStatuses(true);
    }
  }, AUTO_REFRESH_MS);
})();
