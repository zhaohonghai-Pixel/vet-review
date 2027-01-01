/* VetPharm 研习台 — application logic */
(function () {
  'use strict';

  const CFG = Object.assign({
    key: 'vetpharm-review-v1',
    appId: 'vetpharm-review',
    subject: '兽医药理学',
    docTitle: '兽医药理学研习台',
    exportPrefix: '兽医药理学-学习进度',
    examSub: '大三上 · 药理历年真题',
    author: '动医241赵弘扬',
    slogan: '随便共享，严禁转卖',
    thanks: '感谢动医院辩论队，特别感谢杨泽帆学长',
    examDefault: 'exam-2025',
    examBtnLabel: '真题',
    examBtnIcon: 'i-cap',
    helpExamTitle: '真题精讲',
    helpExamIcon: 'cap',
    popular: ['青霉素G', '首过效应', '肝肠循环', '糖皮质激素', '抗球虫药', '消毒防腐药', '阿莫西林', '不良反应'],
    helpExam: '收录 2018、2020、2022–2026 年真题，逐题给出采分点与答题框架；每道真题都配有对应自测题（按题号标注）。',
    helpFoot: '内容仅供参考。',
    hub: '../../hub/index.html',
    single: false,
  }, window.APP_CONFIG || {});

  const SECTIONS = window.ORIGINAL_SECTIONS || [];
  const EXPS = window.EXPLANATIONS || {};
  const SECTION_MAP = new Map(SECTIONS.map(s => [s.id, s]));
  const SECTION_INDEX = new Map(SECTIONS.map((s, i) => [s.id, i]));
  const STORAGE_KEY = CFG.key;
  const TOTAL = SECTIONS.length;

  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') || {}; } catch (e) { saved = {}; }

  const state = {
    sectionId: saved.lastId && SECTION_MAP.has(saved.lastId) ? saved.lastId : (SECTIONS[0] ? SECTIONS[0].id : null),
    tab: 'learn',
    theme: (saved.theme === 'dark' || saved.theme === 'light') ? saved.theme : (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'),
    fontSize: Math.min(21, Math.max(15, Number(saved.fontSize) || 17)),
    read: (function () {
      const r = (saved.read && typeof saved.read === 'object') ? saved.read : {};
      const num = (v, d, a, b) => { const n = Number(v); return isFinite(n) ? Math.min(b, Math.max(a, n)) : d; };
      return {
        source: num(r.source != null ? r.source : saved.fontSize, 17, 15, 22),
        explain: num(r.explain, 14, 12, 19),
        line: num(r.line, 1.9, 1.5, 2.3),
        gap: num(r.gap, 1, 0.6, 1.8),
      };
    })(),
    mastered: new Set(Array.isArray(saved.mastered) ? saved.mastered : []),
    wrong: new Set(Array.isArray(saved.wrong) ? saved.wrong : []),
    outlineCollapsed: typeof saved.outlineCollapsed === 'boolean' ? saved.outlineCollapsed : window.innerWidth < 1180,
    sourceCollapsed: !!saved.sourceCollapsed,
    headCollapsed: !!saved.headCollapsed,
    mobileView: 'source',
    cardIndex: 0,
    cardFlipped: false,
    quizState: (saved.quiz && typeof saved.quiz === 'object' && !Array.isArray(saved.quiz)) ? saved.quiz : {},
    searchScope: 'all',
    searchSelected: 0,
  };

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const app = $('#app');
  const workspace = $('#workspace');
  const outline = $('#outline');
  const outlineScroll = $('#outlineScroll');
  const sourceScroll = $('#sourceScroll');
  const sourceContent = $('#sourceContent');
  const sourceMeta = $('#sourceMeta');
  const explainHead = $('#explainHead');
  const explainScroll = $('#explainScroll');
  const explainContent = $('#explainContent');
  const toastEl = $('#toast');
  const searchModal = $('#searchModal');
  const quizModal = $('#quizModal');
  const helpModal = $('#helpModal');
  const reportModal = $('#reportModal');

  /* ------------------------------------------------------------------ utils */
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const escReg = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const icon = (name, cls = '') => `<svg class="icon ${cls}" aria-hidden="true"><use href="#i-${name}"></use></svg>`;
  const stripHtml = (html) => { const d = document.createElement('div'); d.innerHTML = html || ''; return (d.textContent || '').replace(/\s+/g, ' ').trim(); };
  const pad2 = (n) => String(n).padStart(2, '0');
  const shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        lastId: state.sectionId, mastered: Array.from(state.mastered), wrong: Array.from(state.wrong),
        quiz: state.quizState,
        theme: state.theme, fontSize: state.read.source, read: state.read, outlineCollapsed: state.outlineCollapsed,
        sourceCollapsed: state.sourceCollapsed, headCollapsed: state.headCollapsed,
      }));
    } catch (e) { /* storage may be unavailable */ }
  }

  let toastTimer = null;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2000);
  }

  function expFor(id) {
    const e = EXPS[id];
    return e ? Object.assign({ terms: [], points: [], tables: [], memory: [], pitfalls: [], quiz: [] }, e) : { hook: '', terms: [], points: [], tables: [], memory: [], pitfalls: [], quiz: [] };
  }

  /* ------------------------------------------------------------- theme / font */
  function applyTheme() {
    document.documentElement.dataset.theme = state.theme;
  }
  function toggleTheme() {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    applyTheme(); save();
    toast(state.theme === 'dark' ? '已切换到夜读模式' : '已切换到日间模式');
  }
  const READ_RANGE = { source: [15, 22, 1], explain: [12, 19, 1], line: [1.5, 2.3, 0.1], gap: [0.6, 1.8, 0.2] };
  const READ_LABEL = { source: ['原文正文字号', 'px'], explain: ['精讲正文字号', 'px'], line: ['行距', '倍'], gap: ['段落间距', '倍'] };
  function applyRead() {
    const r = state.read, root = document.documentElement.style;
    root.setProperty('--source-size', r.source + 'px');
    root.setProperty('--read-size', r.explain + 'px');
    root.setProperty('--line-h', String(r.line));
    root.setProperty('--para-gap', String(r.gap));
    const fv = $('#fontVal'); if (fv) fv.textContent = r.source;
  }
  function renderReadPanel() {
    const pop = $('#readPop');
    if (!pop) return;
    const rows = ['source', 'explain', 'line', 'gap'].map(k => {
      const [label, unit] = READ_LABEL[k];
      const val = k === 'source' || k === 'explain' ? state.read[k] + ' ' + unit : Number(state.read[k]).toFixed(1) + ' ' + unit;
      return `<div class="read-row"><span class="read-label">${label}</span><div class="read-step"><button type="button" data-read="${k}" data-delta="-1" aria-label="${label}减小">−</button><b>${val}</b><button type="button" data-read="${k}" data-delta="1" aria-label="${label}增大">+</button></div></div>`;
    }).join('');
    pop.innerHTML = `<div class="read-head"><b>阅读设置</b><button type="button" class="read-reset" data-read-reset>恢复默认</button></div>${rows}<div class="read-tip">${icon('spark')} 调整后自动保存，原文与精讲同步生效</div>`;
  }
  function toggleReadPop(force) {
    const pop = $('#readPop'), btn = $('#readBtn');
    if (!pop) return;
    const open = typeof force === 'boolean' ? force : pop.hidden;
    if (open) renderReadPanel();
    pop.hidden = !open;
    if (btn) { btn.classList.toggle('active', open); btn.setAttribute('aria-expanded', open ? 'true' : 'false'); }
  }
  function changeRead(key, delta) {
    const rg = READ_RANGE[key];
    if (!rg) return;
    const next = Math.round(Math.min(rg[1], Math.max(rg[0], state.read[key] + delta * rg[2])) * 10) / 10;
    if (next === state.read[key]) return;
    state.read[key] = next;
    applyRead(); save(); scheduleRebuildAnchors(80); renderReadPanel();
  }
  function resetRead() {
    state.read = { source: 17, explain: 14, line: 1.9, gap: 1 };
    applyRead(); save(); scheduleRebuildAnchors(80); renderReadPanel();
    toast('已恢复默认阅读设置');
  }
  function changeFont(delta) { changeRead('source', delta); }

  /* ----------------------------------------------------------------- outline */
  const GROUP_ORDER = ['绪论', '总论', '各论', '真题', '附录'];

  function renderOutline(scrollToActive = false) {
    if (!outlineScroll) return;
    const prevScroll = outlineScroll.scrollTop;
    const groups = new Map();
    SECTIONS.forEach((s, idx) => {
      if (!groups.has(s.group)) groups.set(s.group, new Map());
      const g = groups.get(s.group);
      if (!g.has(s.chapter)) g.set(s.chapter, []);
      g.get(s.chapter).push({ s, idx });
    });
    let html = '';
    const ordered = GROUP_ORDER.filter(g => groups.has(g)).concat(Array.from(groups.keys()).filter(g => !GROUP_ORDER.includes(g)));
    ordered.forEach(group => {
      html += `<div class="ol-group">${esc(group === '真题' ? '真题 · 实战' : group === '附录' ? '附录' : group)}</div>`;
      groups.get(group).forEach((items, chapter) => {
        html += `<div class="ol-chapter">${esc(chapter)}</div>`;
        items.forEach(({ s, idx }) => {
          const active = s.id === state.sectionId;
          const done = state.mastered.has(s.id);
          html += `<button type="button" class="ol-item ${active ? 'active' : ''} ${done ? 'mastered' : ''}" data-id="${esc(s.id)}" ${active ? 'aria-current="true"' : ''} title="${esc(s.title)}">
            <span class="ol-num">${pad2(idx + 1)}</span>
            <span class="ol-title">${esc(s.title)}</span>
            ${s.kind === 'exam' ? '<span class="ol-badge">真题</span>' : ''}
            ${icon('check-circle', 'ol-tick')}
          </button>`;
        });
      });
    });
    outlineScroll.innerHTML = html;
    outlineScroll.scrollTop = prevScroll;
    if (scrollToActive) {
      const activeEl = $('.ol-item.active', outlineScroll);
      if (activeEl) {
        const top = activeEl.offsetTop;
        const viewTop = outlineScroll.scrollTop;
        const viewBottom = viewTop + outlineScroll.clientHeight;
        if (top < viewTop + 36 || top + activeEl.offsetHeight > viewBottom - 36) {
          outlineScroll.scrollTop = Math.max(0, top - outlineScroll.clientHeight / 2 + activeEl.offsetHeight / 2);
        }
      }
    }
    const oc = $('#outlineCount'); if (oc) oc.textContent = `${TOTAL} 节`;
  }

  function updateProgress() {
    const n = state.mastered.size;
    const pct = TOTAL ? Math.round(n / TOTAL * 100) : 0;
    const mc = $('#masteredCount'); if (mc) mc.textContent = n;
    const tc = $('#totalCount'); if (tc) tc.textContent = TOTAL;
    const rf = $('#ringFg'); if (rf) rf.style.strokeDashoffset = String(94.25 * (1 - pct / 100));
    const ob = $('#outlineBar'); if (ob) ob.style.width = pct + '%';
    const op = $('#outlinePct'); if (op) op.textContent = pct + '%';
    const pc = $('#progressChip'); if (pc) pc.title = `已掌握 ${n} / ${TOTAL} 节（${pct}%）`;
    updateMasterButton();
  }

  function updateMasterButton() {
    const btn = $('#masterBtn');
    if (!btn) return;
    const done = state.mastered.has(state.sectionId);
    btn.classList.toggle('done', done);
    btn.innerHTML = `${icon(done ? 'check-circle' : 'check')}<span>${done ? '已掌握' : '标记掌握'}</span>`;
    btn.setAttribute('aria-pressed', done ? 'true' : 'false');
  }

  function toggleMastered() {
    const id = state.sectionId;
    if (state.mastered.has(id)) {
      state.mastered.delete(id);
      toast('已取消「已掌握」标记');
    } else {
      state.mastered.add(id);
      toast('已掌握 +1，继续保持');
    }
    save(); updateProgress(); renderOutline(true);
  }

  /* -------------------------------------------------------------- navigation */
  function selectSection(id, opts = {}) {
    if (!SECTION_MAP.has(id)) return;
    resetSync();
    const changed = id !== state.sectionId;
    state.sectionId = id;
    state.tab = opts.tab || 'learn';
    state.cardIndex = 0;
    state.cardFlipped = false;
    if (opts.mobileView) state.mobileView = opts.mobileView;
    else if (!opts.keepMobileView) state.mobileView = 'source';
    app.dataset.mobileView = state.mobileView;
    updateMobileTabs();
    save();
    renderOutline(true);
    renderSource();
    renderExplainHead();
    renderExplainContent();
    if (changed || !opts.keepScroll) {
      sourceScroll.scrollTop = 0;
      explainScroll.scrollTop = 0;
    }
    closeDrawer();
    const sec = SECTION_MAP.get(id);
    document.title = `${sec.title} · ${CFG.docTitle}`;
    if (opts.term) setTimeout(() => focusTerm(opts.term, true), 60);
  }

  function goRelative(delta) {
    const idx = SECTION_INDEX.get(state.sectionId);
    const next = SECTIONS[idx + delta];
    if (next) { selectSection(next.id); return true; }
    toast(delta > 0 ? '已是最后一节' : '已是第一节');
    return false;
  }

  function updateMobileTabs() {
    $$('#mobileTabs button').forEach(b => b.classList.toggle('active', b.dataset.view === state.mobileView));
  }
  function setMobileView(view) {
    state.mobileView = view;
    app.dataset.mobileView = view;
    updateMobileTabs();
  }
  function closeDrawer() { app.classList.remove('drawer-open'); }

  function toggleOutline() {
    if (window.innerWidth <= 980) {
      app.classList.toggle('drawer-open');
      return;
    }
    state.outlineCollapsed = !state.outlineCollapsed;
    app.classList.toggle('outline-collapsed', state.outlineCollapsed);
    const oh = $('#outlineHead');
    if (oh) { oh.title = state.outlineCollapsed ? '点击展开研习目录' : '点击收起研习目录'; oh.setAttribute('aria-expanded', String(!state.outlineCollapsed)); }
    save();
  }

  function toggleSource() {
    if (window.innerWidth <= 980) return;
    state.sourceCollapsed = !state.sourceCollapsed;
    app.classList.toggle('source-collapsed', state.sourceCollapsed);
    const pbl = $('#paneBarLeft');
    if (pbl) { pbl.title = state.sourceCollapsed ? '点击展开原文' : '点击收起原文'; pbl.setAttribute('aria-expanded', String(!state.sourceCollapsed)); }
    save();
  }

  function toggleExplainHead() {
    if (window.innerWidth <= 980) return;
    state.headCollapsed = !state.headCollapsed;
    app.classList.toggle('head-collapsed', state.headCollapsed);
    const tb = $('#explainTitleBlock');
    if (tb) { tb.title = state.headCollapsed ? '点击展开精讲栏' : '点击收起精讲栏'; tb.setAttribute('aria-expanded', String(!state.headCollapsed)); }
    save();
  }

  /* ---------------------------------------------------------------- source UI */
  function renderSource() {
    const sec = SECTION_MAP.get(state.sectionId);
    if (!sec) return;
    const exp = expFor(sec.id);
    const idx = SECTION_INDEX.get(sec.id);
    const prev = SECTIONS[idx - 1], next = SECTIONS[idx + 1];
    const isExam = sec.kind === 'exam';
    sourceMeta.textContent = isExam ? (sec.pages || '真题') : sec.pages;
    const railLabel = $('#sourceRailLabel');
    if (railLabel) railLabel.textContent = isExam ? '真题' : '原文';
    const pbl = $('#paneBarLeft');
    if (pbl) { pbl.title = state.sourceCollapsed ? '点击展开原文' : '点击收起原文'; pbl.setAttribute('aria-expanded', String(!state.sourceCollapsed)); }
    sourceContent.innerHTML = `
      <header class="source-header">
        <div class="source-kicker">
          <span>${esc(sec.group)}</span><span class="sep"></span><span>${esc(sec.chapter)}</span><span class="sep"></span><span class="page">${esc(sec.pages)}</span>
        </div>
        <h1>${esc(sec.title)}</h1>
        ${isExam ? `<p class="source-sub">${CFG.examSub}</p>` : ''}
      </header>
      <div class="source-body" id="sourceBody">${sec.html}</div>
      <footer class="source-footer">
        <div class="source-nav">
          <button type="button" data-nav="prev" ${prev ? '' : 'disabled'}>
            <span class="nav-dir">${icon('left')} 上一节</span>
            <span class="nav-title">${prev ? esc(prev.title) : '已是第一节'}</span>
          </button>
          <button type="button" data-nav="next" class="next" ${next ? '' : 'disabled'}>
            <span class="nav-dir">下一节 ${icon('right')}</span>
            <span class="nav-title">${next ? esc(next.title) : '已是最后一节'}</span>
          </button>
        </div>
        <p class="source-note">${isExam ? '内容仅供参考；答案与解析在右侧「逐题精讲」。' : '划线术语可直接点击，右侧会定位到对应释义卡。'}</p>
        <div class="source-credit">
          <span class="credit-author">作者：${esc(CFG.author)}</span>
          <span class="credit-sep">·</span>
          <span class="credit-slogan">${esc(CFG.slogan)}</span>
          <span class="credit-thanks">${esc(CFG.thanks)}</span>
        </div>
      </footer>`;
    enhanceSourceMedia($('#sourceBody'), sec);
    if (!isExam) applyTermHighlights($('#sourceBody'), exp, sec);
  }

  function applyTermHighlights(root, exp, sec) {
    if (!root || !exp || !exp.terms || !exp.terms.length) return;
    const terms = Array.from(new Set(exp.terms.map(t => (t.t || '').trim()).filter(t => t.length >= 2)));
    if (!terms.length) return;
    // 词条 + 别名（如“来苏儿”→“甲酚皂溶液（来苏儿）”）都映射到规范术语名；长词优先，避免“甲噻嘧啶”被“噻嘧啶”截胡
    const aliasMap = (window.TERM_ALIASES && window.TERM_ALIASES[sec.id]) || {};
    const canonical = new Map();
    terms.forEach(t => canonical.set(t, t));
    terms.forEach(t => {
      (aliasMap[t] || []).forEach(a => {
        const k = String(a || '').trim();
        if (k.length >= 2 && !canonical.has(k)) canonical.set(k, t);
      });
    });
    const keys = Array.from(canonical.keys()).sort((a, b) => b.length - a.length);
    let re;
    try { re = new RegExp(keys.map(escReg).join('|'), 'g'); } catch (e) { return; }
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        const p = node.parentElement;
        if (!p || p.closest('.term-link, script, style, .orig-table th, .exam-note, figcaption, .source-fig')) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(node => {
      const text = node.nodeValue;
      re.lastIndex = 0;
      let m, last = 0, hit = false;
      const frag = document.createDocumentFragment();
      while ((m = re.exec(text))) {
        if (!m[0]) { re.lastIndex++; continue; }
        if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
        const name = canonical.get(m[0]) || m[0];
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'term-link'; b.dataset.term = name; b.textContent = m[0];
        b.title = `查看「${name}」的详细释义`;
        frag.appendChild(b);
        last = m.index + m[0].length; hit = true;
      }
      if (hit) {
        if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
        node.parentNode.replaceChild(frag, node);
      }
    });
  }

  function focusTerm(term, fromNav = false) {
    cancelSyncAnim();
    sync.paused = true;
    setSyncActiveCard(null);
    if (state.tab !== 'learn') {
      state.tab = 'learn';
      renderExplainHead();
      renderExplainContent();
    }
    setMobileView('explain');
    $$('.term-link.active', sourceContent).forEach(el => el.classList.remove('active'));
    $$('.term-link', sourceContent).forEach(el => { if (el.dataset.term === term) el.classList.add('active'); });
    let card = null;
    $$('.term-card', explainContent).forEach(el => { if (el.dataset.term === term) card = el; });
    if (!card) { explainScroll.scrollTop = 0; return; }
    requestAnimationFrame(() => {
      const top = card.offsetTop - explainScroll.clientHeight / 2 + card.offsetHeight / 2;
      explainScroll.scrollTo({ top: Math.max(0, top), behavior: fromNav ? 'auto' : 'smooth' });
      card.classList.remove('flash');
      void card.offsetWidth;
      card.classList.add('flash');
      setTimeout(() => card.classList.remove('flash'), 1900);
    });
  }

  /* ------------------------------------------------- scroll sync (原文 → 精讲) */
  // 左侧滚到哪，右侧就用缓动动画滑到对应的释义位置：
  // 以每个术语在原文中首次出现的位置为锚点，建立 (原文 scrollTop → 精讲 scrollTop) 的分段线性映射，
  // 再用 rAF 指数缓动让右侧“追”过去，而不是生硬跳转。
  const sync = {
    anchors: null,          // { pts: [[sTop, eTop, term], ...], sMax, eMax } 或 { proportional: true, sMax, eMax }
    raf: 0, cur: 0, target: 0, lastTs: 0, selfTop: -1,
    paused: false,          // 用户手动滚动右侧后暂停跟随，直到再次滚动左侧
    activeTerm: null,
    rebuildTimer: 0,
  };

  function cancelSyncAnim() {
    if (sync.raf) { cancelAnimationFrame(sync.raf); sync.raf = 0; }
    sync.lastTs = 0;
  }

  function buildSyncAnchors() {
    sync.anchors = null;
    if (state.tab !== 'learn') return;
    if (window.innerWidth <= 980) return;
    const sMax = sourceScroll.scrollHeight - sourceScroll.clientHeight;
    const eMax = explainScroll.scrollHeight - explainScroll.clientHeight;
    if (sMax < 40 || eMax < 40) return;
    const sRect = sourceScroll.getBoundingClientRect();
    const eRect = explainScroll.getBoundingClientRect();
    const sLine = sourceScroll.clientHeight * 0.30;   // 左侧“阅读线”距顶部 30%
    const eLine = explainScroll.clientHeight * 0.24;  // 右侧“阅读线”距顶部 24%
    const norm = (t) => String(t || '').replace(/\s+/g, '');
    const firstLink = new Map();
    $$('.term-link', sourceContent).forEach(el => {
      const k = norm(el.dataset.term);
      if (k && !firstLink.has(k)) firstLink.set(k, el);
    });
    const pts = [];
    $$('.term-card', explainContent).forEach(card => {
      const link = firstLink.get(norm(card.dataset.term));
      if (!link) return;
      const lTop = link.getBoundingClientRect().top - sRect.top + sourceScroll.scrollTop;
      const cTop = card.getBoundingClientRect().top - eRect.top + explainScroll.scrollTop;
      pts.push([lTop - sLine, clamp(cTop - eLine, 0, eMax), card.dataset.term, link]);
    });
    const anchors = [];
    let lastS = -12, lastP = -1;
    pts.forEach(([sRaw, p, term, link]) => {
      if (sRaw > sMax - 4) return;          // 滚不到阅读线的术语不设锚点，交给尾段线性插值收尾
      const s = Math.max(0, sRaw);
      if (s <= lastS + 12) return;          // 同一处原文只保留第一个锚点
      const pp = Math.max(p, lastP);        // 保证单调不回退
      anchors.push([s, pp, term, link]);
      lastS = s; lastP = pp;
    });
    sync.anchors = anchors.length >= 2 ? { pts: anchors, sMax, eMax } : { proportional: true, sMax, eMax };
  }

  function scheduleRebuildAnchors(delay = 160) {
    clearTimeout(sync.rebuildTimer);
    sync.rebuildTimer = setTimeout(() => { buildSyncAnchors(); }, delay);
  }

  function syncTargetFor(s) {
    const a = sync.anchors;
    if (!a) return null;
    if (a.proportional) return a.sMax > 0 ? (s / a.sMax) * a.eMax : 0;
    const pts = a.pts, n = pts.length;
    if (s <= pts[0][0]) return pts[0][0] > 0 ? (s / pts[0][0]) * pts[0][1] : pts[0][1];
    const last = pts[n - 1];
    if (s >= last[0]) { const span = a.sMax - last[0]; return span > 0 ? last[1] + ((s - last[0]) / span) * (a.eMax - last[1]) : a.eMax; }
    let lo = 0, hi = n - 1;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (pts[mid][0] <= s) lo = mid; else hi = mid; }
    const [s0, p0] = pts[lo], [s1, p1] = pts[lo + 1];
    const k = s1 > s0 ? (s - s0) / (s1 - s0) : 0;
    return p0 + (p1 - p0) * k;
  }

  function syncActiveTermFor(s) {
    const a = sync.anchors;
    if (!a || a.proportional) return null;
    const pts = a.pts;
    if (s < pts[0][0] - 80) return null;
    let lo = 0, hi = pts.length - 1;
    while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (pts[mid][0] <= s + 80) lo = mid; else hi = mid - 1; }
    return pts[lo][2];
  }

  function setSyncActiveCard(term) {
    if (sync.activeTerm === term) return;
    sync.activeTerm = term;
    $$('.term-card.sync-active', explainContent).forEach(el => el.classList.remove('sync-active'));
    $$('.term-link.sync-current', sourceContent).forEach(el => el.classList.remove('sync-current'));
    if (!term) return;
    $$('.term-card', explainContent).forEach(el => { if (el.dataset.term === term) el.classList.add('sync-active'); });
    const a = sync.anchors;
    if (a && a.pts) {
      for (let i = 0; i < a.pts.length; i++) {
        if (a.pts[i][2] === term) { if (a.pts[i][3]) a.pts[i][3].classList.add('sync-current'); break; }
      }
    }
  }

  function syncTick(ts) {
    sync.raf = 0;
    const dt = Math.min(80, Math.max(1, ts - (sync.lastTs || ts - 16.7)));
    sync.lastTs = ts;
    const k = 1 - Math.pow(0.82, dt / 16.7);      // 每 16.7ms 逼近约 18%，尾段柔和收拢
    sync.cur += (sync.target - sync.cur) * k;
    if (Math.abs(sync.target - sync.cur) < 0.5) {
      sync.cur = sync.target;
      explainScroll.scrollTo({ top: sync.cur, behavior: 'instant' });
      sync.selfTop = sync.cur;
      sync.lastTs = 0;
      return;
    }
    explainScroll.scrollTo({ top: sync.cur, behavior: 'instant' });
    sync.selfTop = sync.cur;
    sync.raf = requestAnimationFrame(syncTick);
  }

  function runSyncFromSource() {
    if (state.tab !== 'learn' || window.innerWidth <= 980 || sync.paused) return;
    if (!sync.anchors) buildSyncAnchors();
    if (!sync.anchors) return;
    const s = sourceScroll.scrollTop;
    const target = syncTargetFor(s);
    if (target == null) return;
    setSyncActiveCard(syncActiveTermFor(s));
    if (!sync.raf) sync.cur = explainScroll.scrollTop;
    sync.target = clamp(target, 0, sync.anchors.eMax);
    if (!sync.raf) { sync.lastTs = 0; sync.raf = requestAnimationFrame(syncTick); }
  }

  function pauseSyncByUser() {
    sync.paused = true;
    cancelSyncAnim();
    setSyncActiveCard(null);
  }

  function resetSync() {
    cancelSyncAnim();
    sync.paused = false;
    sync.anchors = null;
    sync.activeTerm = null;
    sync.cur = 0; sync.target = 0; sync.selfTop = -1;
    $$('.term-card.sync-active', explainContent).forEach(el => el.classList.remove('sync-active'));
    $$('.term-link.sync-current', sourceContent).forEach(el => el.classList.remove('sync-current'));
  }

  /* ---------------------------------------------------- source tables & images */
  function enhanceSourceMedia(root, sec) {
    if (!root) return;
    // 1) 任何未包裹的裸表格补横向滚动容器；按有效列数决定是否加宽滚动
    Array.from(root.querySelectorAll('table')).forEach(tb => {
      if (!tb.classList.contains('orig-table')) tb.classList.add('orig-table');
      if (!tb.parentElement || !tb.parentElement.classList.contains('orig-table-wrap')) {
        const wrap = document.createElement('div');
        wrap.className = 'orig-table-wrap';
        tb.parentNode.insertBefore(wrap, tb);
        wrap.appendChild(tb);
      }
      let maxCols = 1;
      Array.from(tb.rows || []).forEach(tr => {
        let n = 0;
        Array.from(tr.cells).forEach(c => { n += Number(c.getAttribute('colspan') || 1); });
        if (n > maxCols) maxCols = n;
      });
      if (maxCols >= 5) tb.classList.add('wide');
      // 无 thead 但首行全为 th 时，保持原样；补齐 alt 语义
    });
    // 2) 图片懒加载、兜底包装为 figure、alt 文本
    Array.from(root.querySelectorAll('img')).forEach(img => {
      img.loading = 'lazy';
      img.decoding = 'async';
      img.title = '点击放大查看';
      if (img.classList.contains('formula-inline')) {
        if (!img.getAttribute('alt')) img.setAttribute('alt', '公式');
        return;
      }
      let fig = img.closest('figure');
      if (!fig || !fig.classList.contains('source-fig')) {
        const p = img.parentElement;
        const capText = (img.getAttribute('alt') || '').trim();
        if (p && p.tagName === 'P' && p.querySelectorAll('img').length === 1 && (p.textContent || '').trim().length <= 60) {
          const f = document.createElement('figure');
          f.className = 'source-fig';
          p.parentNode.replaceChild(f, p);
          f.appendChild(img);
          if (capText) {
            const fc = document.createElement('figcaption');
            fc.textContent = capText;
            f.appendChild(fc);
          }
          fig = f;
        } else {
          const f = document.createElement('figure');
          f.className = 'source-fig';
          img.parentNode.insertBefore(f, img);
          f.appendChild(img);
          if (capText) {
            const fc = document.createElement('figcaption');
            fc.textContent = capText;
            f.appendChild(fc);
          }
          fig = f;
        }
      }
      const cap = fig.querySelector('figcaption');
      if (!img.getAttribute('alt') || img.getAttribute('alt') === '图片') {
        img.setAttribute('alt', (cap ? cap.textContent : '') || (sec ? sec.title : '') || '原文配图');
      }
      img.title = '点击放大查看';
    });
  }

  /* ---------------------------------------------------- image lightbox viewer */
  let lbState = { list: [], idx: 0, open: false };
  let lbEl = null;

  function ensureLightbox() {
    if (lbEl) return lbEl;
    lbEl = document.createElement('div');
    lbEl.className = 'img-lightbox';
    lbEl.id = 'imgLightbox';
    lbEl.hidden = true;
    lbEl.setAttribute('role', 'dialog');
    lbEl.setAttribute('aria-label', '原图查看器');
    lbEl.innerHTML = `
      <div class="img-lightbox-bar">
        <span class="img-lightbox-count"></span>
        <div class="img-lightbox-tools">
          <button type="button" data-lb="fit" title="适应窗口">适应窗口</button>
          <button type="button" data-lb="close" title="关闭 (Esc)">关闭 ✕</button>
        </div>
      </div>
      <button type="button" class="img-lightbox-nav img-lightbox-prev" data-lb="prev" aria-label="上一张">‹</button>
      <div class="img-lightbox-stage"><img alt=""></div>
      <button type="button" class="img-lightbox-nav img-lightbox-next" data-lb="next" aria-label="下一张">›</button>
      <div class="img-lightbox-cap"></div>`;
    document.body.appendChild(lbEl);
    lbEl.addEventListener('click', (e) => {
      const btn = e.target.closest && e.target.closest('[data-lb]');
      if (btn) {
        const a = btn.getAttribute('data-lb');
        if (a === 'close') closeLightbox();
        else if (a === 'prev') stepLightbox(-1);
        else if (a === 'next') stepLightbox(1);
        else if (a === 'fit') lbEl.querySelector('img').classList.remove('zoomed');
        return;
      }
      if (e.target.tagName === 'IMG') { e.target.classList.toggle('zoomed'); return; }
      if (e.target === lbEl || e.target.classList.contains('img-lightbox-stage')) closeLightbox();
    });
    let tx = null, ty = null;
    lbEl.addEventListener('touchstart', (e) => { if (e.touches.length === 1) { tx = e.touches[0].clientX; ty = e.touches[0].clientY; } }, { passive: true });
    lbEl.addEventListener('touchend', (e) => {
      if (tx === null || !e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
      tx = ty = null;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) stepLightbox(dx < 0 ? 1 : -1);
    }, { passive: true });
    return lbEl;
  }

  function openLightbox(img) {
    const root = $('#sourceBody') || document;
    const imgs = Array.from(root.querySelectorAll('img'));
    const list = imgs.map(el => {
      const fig = el.closest('figure');
      const cap = fig ? (fig.querySelector('figcaption') || {}).textContent || '' : (el.getAttribute('alt') || '');
      return { src: el.getAttribute('src'), cap: cap.trim(), full: el.src };
    });
    const idx = imgs.indexOf(img);
    lbState = { list: list.length ? list : [{ src: img.src, cap: img.alt || '', full: img.src }], idx: Math.max(0, idx), open: true };
    ensureLightbox();
    lbEl.hidden = false;
    renderLightbox();
    document.body.classList.add('lb-open');
  }

  function renderLightbox() {
    if (!lbEl || !lbState.list.length) return;
    const item = lbState.list[lbState.idx];
    const im = lbEl.querySelector('img');
    im.classList.remove('zoomed');
    im.src = item.full || item.src;
    im.alt = item.cap || '原文原图';
    lbEl.querySelector('.img-lightbox-count').textContent = `${lbState.idx + 1} / ${lbState.list.length}`;
    lbEl.querySelector('.img-lightbox-cap').textContent = item.cap || '';
    const multi = lbState.list.length > 1;
    lbEl.querySelector('.img-lightbox-prev').style.display = multi ? '' : 'none';
    lbEl.querySelector('.img-lightbox-next').style.display = multi ? '' : 'none';
  }

  function stepLightbox(d) {
    if (!lbState.list.length) return;
    const n = lbState.list.length;
    lbState.idx = ((lbState.idx + d) % n + n) % n;
    renderLightbox();
  }

  function closeLightbox() {
    lbState.open = false;
    if (lbEl) lbEl.hidden = true;
    document.body.classList.remove('lb-open');
  }

  /* --------------------------------------------------------------- explain UI */
  function renderExplainHead() {
    const sec = SECTION_MAP.get(state.sectionId);
    if (!sec) return;
    const exp = expFor(sec.id);
    const isExam = sec.kind === 'exam';
    const done = state.mastered.has(sec.id);
    const erl = $('#explainRailLabel');
    if (erl) erl.textContent = isExam ? '真题精讲' : '精讲释义';
    const tabs = [
      { key: 'learn', icon: isExam ? 'target' : 'spark', label: isExam ? '逐题精讲' : '精讲' },
      { key: 'cards', icon: 'cards', label: isExam ? '背诵卡' : '名词卡', count: exp.terms.length },
      { key: 'quiz', icon: 'quiz', label: isExam ? '真题自测' : '随堂测', count: exp.quiz.length },
    ];
    explainHead.innerHTML = `
      <div class="explain-title-row">
        <div class="explain-title-block" id="explainTitleBlock" role="button" tabindex="0" title="${state.headCollapsed ? '点击展开精讲栏' : '点击收起精讲栏'}" aria-expanded="${!state.headCollapsed}">
          <div class="explain-kicker"><span class="kind">${isExam ? '真题精讲' : '精读释义'}</span><span>${esc(sec.chapter)}</span>${icon('right', 'kicker-caret')}</div>
          <h2 class="explain-title">${esc(sec.title)}</h2>
        </div>
        <div class="explain-head-actions">
          <button type="button" class="master-btn print-btn" id="printBtn" title="打印本节精讲（A4）">${icon('print')}<span>打印</span></button>
          <button type="button" class="master-btn ${done ? 'done' : ''}" id="masterBtn" aria-pressed="${done}">${icon(done ? 'check-circle' : 'check')}<span>${done ? '已掌握' : '标记掌握'}</span></button>
        </div>
      </div>
      <div class="explain-tabs" role="tablist">
        ${tabs.map(t => `<button type="button" role="tab" aria-selected="${state.tab === t.key}" class="explain-tab ${state.tab === t.key ? 'active' : ''}" data-tab="${t.key}">${icon(t.icon)}<span>${t.label}</span>${typeof t.count === 'number' ? `<span class="tab-badge">${t.count}</span>` : ''}</button>`).join('')}
      </div>`;
  }

  function switchTab(tab) {
    if (state.tab === tab) return;
    cancelSyncAnim();
    sync.paused = false;
    setSyncActiveCard(null);
    state.tab = tab;
    renderExplainHead();
    renderExplainContent();
    explainScroll.scrollTop = 0;
    sync.selfTop = -1;
  }

  function printSection() {
    if (state.tab !== 'learn') {
      state.tab = 'learn';
      renderExplainHead();
      renderExplainContent();
    }
    toast('正在准备打印视图…');
    setTimeout(() => { try { window.print(); } catch (e) { toast('当前浏览器不支持打印'); } }, 120);
  }

  function blockHead(title, count, sub) {
    return `<div class="block-head"><h3 class="block-title">${esc(title)}</h3>${typeof count === 'number' ? `<span class="block-count">${count}</span>` : ''}${sub ? `<span class="block-sub">${esc(sub)}</span>` : ''}</div>`;
  }

  function renderTable(t) {
    const head = (t.head || []).map(h => `<th>${esc(h)}</th>`).join('');
    const rows = (t.rows || []).map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('');
    return `<div class="table-block">${t.title ? `<div class="table-name">${esc(t.title)}</div>` : ''}<div class="data-table-wrap"><table class="data-table"><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table></div>${t.note ? `<div class="table-caption">${esc(t.note)}</div>` : ''}</div>`;
  }

  function renderLearn(exp, sec) {
    const isExam = sec.kind === 'exam';
    let html = '';
    if (exp.hook) {
      html += `<div class="hook"><div class="hook-label">${icon(isExam ? 'target' : 'spark')}${isExam ? '真题主线' : '本节主线'}</div><p>${exp.hook}</p></div>`;
    }
    if (exp.terms && exp.terms.length) {
      html += `<section class="block">${blockHead(isExam ? '必背采分点' : '名词详解', exp.terms.length, isExam ? '先背框架，再落笔' : '点击原文划线词可直达')}`;
      exp.terms.forEach((t, i) => {
        html += `<article class="term-card" data-term="${esc(t.t)}">
          <div class="term-top"><span class="term-idx">${pad2(i + 1)}</span><h4 class="term-name">${esc(t.t)}</h4>${t.en ? `<span class="term-en">${esc(t.en)}</span>` : ''}</div>
          <p class="term-def">${t.d || ''}</p>
          ${t.more ? `<div class="term-more"><span class="mini-label">理解</span><p>${t.more}</p></div>` : ''}
          ${t.tip ? `<div class="term-tip">${icon('target')}<div><b>考点：</b>${t.tip}</div></div>` : ''}
        </article>`;
      });
      html += `</section>`;
    }
    if (exp.points && exp.points.length) {
      html += `<section class="block">${blockHead(isExam ? '逐题详解' : '难点拆解', exp.points.length, isExam ? '按采分点作答' : '把“是什么”讲透')}`;
      exp.points.forEach((p, i) => {
        html += `<div class="point-card"><div class="point-num">${pad2(i + 1)}</div><div class="point-body"><h4 class="point-title">${esc(p.title)}</h4><div class="point-text">${p.body || ''}</div></div></div>`;
      });
      html += `</section>`;
    }
    if (exp.tables && exp.tables.length) {
      html += `<section class="block">${blockHead(isExam ? '对比速记表' : '易混对比', exp.tables.length, '表格记忆更省力')}${exp.tables.map(renderTable).join('')}</section>`;
    }
    if (exp.memory && exp.memory.length) {
      html += `<section class="block">${blockHead('记忆锦囊')}<div class="memory-box"><div class="mb-head">${icon('bulb')}口诀 / 联想 / 一句话</div><ul>${exp.memory.map(m => `<li>${m}</li>`).join('')}</ul></div></section>`;
    }
    if (exp.pitfalls && exp.pitfalls.length) {
      html += `<section class="block">${blockHead('避坑指南')}<div class="pitfall-box"><div class="pb-head">${icon('alert')}易错点 / 原文勘误 / 限定条件</div><ul>${exp.pitfalls.map(m => `<li>${m}</li>`).join('')}</ul></div></section>`;
    }
    html += renderSectionNav();
    return html;
  }

  function renderSectionNav() {
    const idx = SECTION_INDEX.get(state.sectionId);
    const prev = SECTIONS[idx - 1], next = SECTIONS[idx + 1];
    return `<nav class="section-nav">
      <button type="button" data-goto="${prev ? esc(prev.id) : ''}" ${prev ? '' : 'disabled'}><span class="nav-dir">← 上一节</span><span class="nav-title">${prev ? esc(prev.title) : '已是第一节'}</span></button>
      <button type="button" class="next" data-goto="${next ? esc(next.id) : ''}" ${next ? '' : 'disabled'}><span class="nav-dir">下一节 →</span><span class="nav-title">${next ? esc(next.title) : '已是最后一节'}</span></button>
    </nav>`;
  }

  function renderCards(exp) {
    const terms = exp.terms || [];
    if (!terms.length) return `<div class="empty-state">${icon('cards')}<p>这一节还没有名词卡，去「精讲」里看看吧。</p></div>`;
    const n = terms.length;
    state.cardIndex = clamp(state.cardIndex, 0, n - 1);
    const t = terms[state.cardIndex];
    const chips = terms.map((x, i) => `<button type="button" class="flash-chip ${i === state.cardIndex ? 'active' : ''}" data-card-jump="${i}" title="${esc(x.t)}">${esc(x.t.length > 10 ? x.t.slice(0, 9) + '…' : x.t)}</button>`).join('');
    const frontEn = !!(t.en && String(t.en).trim());
    return `<div class="flash-wrap">
      <div class="flash-meta"><span>${icon('cards')} ${frontEn ? '正面只给英文 · 先回忆中文与释义，再翻面核对' : '点击卡片翻面 · 先回忆再核对'}</span><span><b>${state.cardIndex + 1}</b> / ${n}</span></div>
      <div class="flash-stage">
        <div class="flashcard ${state.cardFlipped ? 'flipped' : ''}" id="flashcard" tabindex="0" role="button" aria-label="翻转术语卡">
          <div class="flash-face flash-front">
            <div class="f-kicker"><span>${frontEn ? 'English Term · 英文名解' : 'Term Card · 术语卡'}</span><span>${pad2(state.cardIndex + 1)} / ${pad2(n)}</span></div>
            ${frontEn
              ? `<div class="f-term f-term-en">${esc(t.en)}</div><div class="f-en f-en-hint">写出它的中文名称与完整释义</div>`
              : `<div class="f-term">${esc(t.t)}</div>`}
            <div class="f-hint">${icon('flip')} 点击翻面，查看中文名与释义</div>
          </div>
          <div class="flash-face flash-back">
            <div class="fb-term">${esc(t.t)}</div>
            ${t.en ? `<div class="fb-en">${esc(t.en)}</div>` : ''}
            <p class="fb-def">${t.d || ''}</p>
            ${t.more ? `<p class="fb-more">${t.more}</p>` : ''}
            ${t.tip ? `<div class="fb-tip"><b>考点：</b>${t.tip}</div>` : ''}
          </div>
        </div>
      </div>
      <div class="flash-controls">
        <button type="button" class="flash-btn" data-card-prev>${icon('left')} 上一个</button>
        <button type="button" class="flash-btn primary" data-card-flip>${icon('flip')} 翻面</button>
        <button type="button" class="flash-btn" data-card-next>下一个 ${icon('right')}</button>
        <button type="button" class="flash-btn" data-card-shuffle title="随机一张">${icon('shuffle')}</button>
      </div>
      <div class="flash-chips">${chips}</div>
      <div class="flash-help">也可以点击上方术语，直接跳到对应卡片</div>
    </div>`;
  }

  function renderQuiz(exp, sec) {
    const qs = exp.quiz || [];
    if (!qs.length) return `<div class="empty-state">${icon('quiz')}<p>这一节暂无随堂测，去「精讲」里复习吧。</p></div>`;
    const answers = state.quizState[sec.id] || {};
    const answeredCount = Object.keys(answers).length;
    let correct = 0;
    qs.forEach((q, i) => { if (answers[i] === q.a) correct++; });
    const allDone = answeredCount === qs.length;
    let html = `<div class="quiz-top">
      <div class="quiz-progress-text">本节自测 · 共 <b>${qs.length}</b> 题 · 已答 <b>${answeredCount}</b> 题 · 键盘 1–4 作答</div>
      <div style="display:flex;align-items:center;gap:6px"><span class="quiz-score-pill">答对 ${correct} / ${qs.length}</span>${answeredCount ? `<button type="button" class="flash-btn" data-action="quiz-reset" style="height:29px;padding:0 9px;font-size:11px">${icon('rotate')} 重做</button>` : ''}</div>
    </div>
    <div class="quiz-list">`;
    qs.forEach((q, qi) => {
      const answered = Object.prototype.hasOwnProperty.call(answers, qi);
      const picked = answers[qi];
      const opts = (q.opts || []).map((o, oi) => {
        let cls = '';
        if (answered) {
          if (oi === q.a) cls = 'correct';
          else if (oi === picked) cls = 'wrong';
          else cls = 'dimmed';
        }
        return `<button type="button" class="q-opt ${cls}" data-q="${qi}" data-opt="${oi}" ${answered ? 'disabled' : ''}><span class="q-letter">${String.fromCharCode(65 + oi)}</span><span>${esc(o)}</span></button>`;
      }).join('');
      html += `<div class="q-card" data-qcard="${qi}">
        <div class="q-head"><span class="q-no">Q${qi + 1}</span><p class="q-text">${q.tag ? `<span class="q-tag">${esc(q.tag)}</span>` : ''}${q.q}</p></div>
        <div class="q-opts">${opts}</div>
        <div class="q-exp ${answered ? 'show' : ''}"><span class="exp-label">${icon('bulb')}解析</span>${q.exp || ''}</div>
      </div>`;
    });
    html += `</div>`;
    if (allDone) {
      const pct = Math.round(correct / qs.length * 100);
      const msg = pct === 100 ? '全对！这一节可以标记为已掌握。' : pct >= 60 ? '基本掌握，回看错题解析再巩固一下。' : '别急，回到「精讲」把对应知识点再过一遍。';
      html += `<div class="quiz-result" style="margin-top:16px;border-top:1px solid var(--line);padding-top:18px">
        <div class="score-big">${correct}<small> / ${qs.length}</small></div>
        <p>${msg}</p>
        <div class="quiz-actions"><button type="button" class="flash-btn" data-action="quiz-reset">${icon('rotate')} 再做一次</button><button type="button" class="flash-btn primary" data-action="quiz-goto-learn">${icon('book')} 回看精讲</button></div>
      </div>`;
    }
    html += `<div style="margin-top:18px">${renderSectionNav()}</div>`;
    return html;
  }

  function renderExplainContent(keepScroll = false) {
    const sec = SECTION_MAP.get(state.sectionId);
    if (!sec) return;
    const exp = expFor(sec.id);
    const top = explainScroll.scrollTop;
    let html = '';
    if (state.tab === 'cards') html = renderCards(exp);
    else if (state.tab === 'quiz') html = renderQuiz(exp, sec);
    else html = renderLearn(exp, sec);
    explainContent.innerHTML = html;
    if (keepScroll) explainScroll.scrollTop = top; else explainScroll.scrollTop = 0;
    buildSyncAnchors();
  }

  function answerSectionQuiz(qi, oi) {
    const sec = SECTION_MAP.get(state.sectionId);
    const exp = expFor(sec.id);
    const q = exp.quiz && exp.quiz[qi];
    if (!q) return;
    if (!state.quizState[sec.id]) state.quizState[sec.id] = {};
    const answers = state.quizState[sec.id];
    if (Object.prototype.hasOwnProperty.call(answers, qi)) return;
    answers[qi] = oi;
    const key = `${sec.id}:${qi}`;
    if (oi !== q.a) state.wrong.add(key); else state.wrong.delete(key);
    save();
    renderExplainContent(true);
    if (oi === q.a) toast('答对了，继续保持');
    else toast('答错了，已加入错题本');
  }

  function resetSectionQuiz() {
    const sec = SECTION_MAP.get(state.sectionId);
    const exp = expFor(sec.id);
    delete state.quizState[sec.id];
    (exp.quiz || []).forEach((_, qi) => state.wrong.delete(`${sec.id}:${qi}`));
    save();
    renderExplainContent(false);
    toast('本节自测已重置');
  }

  /* ------------------------------------------------------------------ search */
  let searchIndex = [];
  function buildSearchIndex() {
    searchIndex = [];
    SECTIONS.forEach(sec => {
      const exp = expFor(sec.id);
      searchIndex.push({
        type: 'section', id: sec.id, title: sec.title, chapter: sec.chapter, group: sec.group,
        text: stripHtml(sec.plain), hook: exp.hook || '', terms: (exp.terms || []).map(t => t.t).join(' '),
      });
      (exp.terms || []).forEach(t => {
        searchIndex.push({
          type: 'term', id: sec.id, term: t.t, title: t.t, en: t.en || '', chapter: sec.chapter,
          text: `${t.d || ''} ${t.more || ''} ${t.tip || ''}`.replace(/\s+/g, ' ').trim(),
          sectionTitle: sec.title,
        });
      });
    });
  }

  function markText(text, tokens) {
    let out = esc(text);
    if (!tokens.length) return out;
    const re = new RegExp(tokens.map(escReg).join('|'), 'gi');
    return out.replace(re, m => `<mark>${m}</mark>`);
  }

  function makeSnippet(text, tokens) {
    const plain = (text || '').replace(/\s+/g, ' ').trim();
    if (!plain) return '';
    let pos = -1;
    const lower = plain.toLowerCase();
    tokens.forEach(t => { const i = lower.indexOf(t); if (i >= 0 && (pos < 0 || i < pos)) pos = i; });
    if (pos < 0) pos = 0;
    const start = Math.max(0, pos - 26);
    const end = Math.min(plain.length, pos + 70);
    return (start > 0 ? '…' : '') + plain.slice(start, end) + (end < plain.length ? '…' : '');
  }

  const POPULAR = CFG.popular;

  function openSearch(prefill = '') {
    searchModal.innerHTML = `
      <div class="modal-backdrop" data-close></div>
      <div class="modal" role="document">
        <div class="search-box">
          ${icon('search')}
          <input id="searchInput" type="search" autocomplete="off" spellcheck="false" placeholder="搜索名词、原文、真题…" value="${esc(prefill)}">
          <button type="button" class="clear-btn" data-search-clear title="清空">${icon('x')}</button>
        </div>
        <div class="search-scope">
          <button type="button" class="scope-chip ${state.searchScope === 'all' ? 'active' : ''}" data-scope="all">全部</button>
          <button type="button" class="scope-chip ${state.searchScope === 'section' ? 'active' : ''}" data-scope="section">原文 / 章节</button>
          <button type="button" class="scope-chip ${state.searchScope === 'term' ? 'active' : ''}" data-scope="term">名词详解</button>
        </div>
        <div class="modal-body" style="padding:0"><div class="search-results" id="searchResults"></div></div>
        <div class="search-tips"><span><kbd>↑</kbd><kbd>↓</kbd> 选择</span><span><kbd>Enter</kbd> 打开</span><span><kbd>Esc</kbd> 关闭</span></div>
      </div>`;
    searchModal.classList.add('open');
    const input = $('#searchInput', searchModal);
    input.addEventListener('input', () => runSearch());
    input.addEventListener('keydown', onSearchKey);
    runSearch();
    setTimeout(() => { input.focus(); input.select(); }, 40);
  }

  function closeSearch() {
    searchModal.classList.remove('open');
    searchModal.innerHTML = '';
  }

  function currentTokens() {
    const input = $('#searchInput', searchModal);
    return input ? input.value.trim().toLowerCase().split(/\s+/).filter(Boolean) : [];
  }

  function runSearch() {
    const box = $('#searchResults', searchModal);
    if (!box) return;
    const tokens = currentTokens();
    state.searchSelected = 0;
    if (!tokens.length) {
      box.innerHTML = `<div style="padding:18px 12px 8px"><div class="sr-group" style="margin-left:0">试试搜索</div><div class="flash-chips" style="gap:7px">${POPULAR.map(p => `<button type="button" class="scope-chip" data-suggest="${esc(p)}">${esc(p)}</button>`).join('')}</div><p style="font-size:12px;color:var(--faint);line-height:1.7;margin:14px 0 0">可以搜药名、术语、章节标题，也可以搜真题里的关键词，比如「青霉素 口服」「抗球虫 峰期」。</p></div>`;
      return;
    }
    const scored = [];
    searchIndex.forEach(item => {
      if (state.searchScope !== 'all' && item.type !== state.searchScope) return;
      const title = (item.title || '').toLowerCase();
      const hay = `${title} ${(item.en || '').toLowerCase()} ${(item.chapter || '').toLowerCase()} ${(item.text || '').toLowerCase()} ${(item.hook || '').toLowerCase()} ${(item.terms || '').toLowerCase()}`;
      if (!tokens.every(t => hay.includes(t))) return;
      let score = 0;
      tokens.forEach(t => {
        if (title === t) score += 120;
        else if (title.startsWith(t)) score += 80;
        else if (title.includes(t)) score += 55;
        if ((item.term || '').toLowerCase() === t) score += 40;
        if ((item.en || '').toLowerCase() === t) score += 30;
      });
      if (item.type === 'term') score += 18;
      if (tokens.every(t => title.includes(t))) score += 25;
      scored.push({ item, score });
    });
    scored.sort((a, b) => b.score - a.score);
    const sections = scored.filter(x => x.item.type === 'section').slice(0, 8).map(x => x.item);
    const terms = scored.filter(x => x.item.type === 'term').slice(0, 14).map(x => x.item);
    if (!sections.length && !terms.length) {
      box.innerHTML = `<div class="search-empty">${icon('search')}<p style="margin-top:8px">没有找到「${esc(tokens.join(' '))}」相关的内容，换个关键词试试。</p></div>`;
      return;
    }
    let html = '';
    let idx = 0;
    if (sections.length) {
      html += `<div class="sr-group">章节 / 原文</div>`;
      sections.forEach(item => {
        const n = idx++;
        html += `<button type="button" class="sr-item ${n === 0 ? 'selected' : ''}" data-type="section" data-id="${esc(item.id)}" data-index="${n}">
          <span class="sr-icon">${icon(item.group === '真题' ? 'cap' : 'book')}</span>
          <span class="sr-main"><span class="sr-title">${markText(item.title, tokens)}</span><span class="sr-desc">${markText(makeSnippet(item.text, tokens), tokens)}</span><span class="sr-path">${esc(item.group)} · ${esc(item.chapter)}</span></span>
        </button>`;
      });
    }
    if (terms.length) {
      html += `<div class="sr-group">名词详解</div>`;
      terms.forEach(item => {
        const n = idx++;
        html += `<button type="button" class="sr-item ${n === 0 ? 'selected' : ''}" data-type="term" data-id="${esc(item.id)}" data-term="${esc(item.term)}" data-index="${n}">
          <span class="sr-icon">${icon('spark')}</span>
          <span class="sr-main"><span class="sr-title">${markText(item.title, tokens)}${item.en ? ` <span style="font-family:var(--font-mono);font-size:10px;color:var(--faint);font-weight:400">${esc(item.en)}</span>` : ''}</span><span class="sr-desc">${markText(makeSnippet(item.text, tokens), tokens)}</span><span class="sr-path">${esc(item.chapter)} · ${esc(item.sectionTitle)}</span></span>
        </button>`;
      });
    }
    box.innerHTML = html;
  }

  function moveSearchSelection(delta) {
    const items = $$('.sr-item', searchModal);
    if (!items.length) return;
    state.searchSelected = (state.searchSelected + delta + items.length) % items.length;
    items.forEach((el, i) => el.classList.toggle('selected', i === state.searchSelected));
    const cur = items[state.searchSelected];
    if (cur) cur.scrollIntoView({ block: 'nearest' });
  }

  function onSearchKey(e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); moveSearchSelection(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); moveSearchSelection(-1); }
    else if (e.key === 'Enter') {
      e.preventDefault();
      const items = $$('.sr-item', searchModal);
      const cur = items[state.searchSelected] || items[0];
      if (cur) cur.click();
    } else if (e.key === 'Escape') { e.preventDefault(); closeSearch(); }
  }

  /* --------------------------------------------------------------- quiz modal */
  let quizSession = null;

  function allQuestions() {
    const pool = [];
    SECTIONS.forEach(sec => {
      const exp = expFor(sec.id);
      (exp.quiz || []).forEach((q, qi) => {
        pool.push({ key: `${sec.id}:${qi}`, sectionId: sec.id, sectionTitle: sec.title, sectionChapter: sec.chapter, qi, q });
      });
    });
    return pool;
  }

  function allWriteTables() {
    const pool = [];
    SECTIONS.forEach(sec => {
      const exp = expFor(sec.id);
      (exp.tables || []).forEach((t, ti) => {
        if (!t || !Array.isArray(t.head) || t.head.length < 2 || !Array.isArray(t.rows) || t.rows.length < 2) return;
        pool.push({ key: `${sec.id}:${ti}`, sectionId: sec.id, sectionTitle: sec.title, sectionChapter: sec.chapter, table: t });
      });
    });
    return pool;
  }

  function openQuizModal(mode = 'random') {
    const wrongCount = allQuestions().filter(x => state.wrong.has(x.key)).length;
    quizModal.innerHTML = `
      <div class="modal-backdrop" data-close></div>
      <div class="modal quiz-modal" role="document">
        <div class="modal-head">
          <div><h3 class="modal-title">自测与默写</h3><div class="modal-sub">随机自测 · 错题重练 · 对比默写</div></div>
          <div class="qm-head-right">
            <div class="qm-mode">
              <button type="button" data-qm-mode="random" class="${mode === 'random' ? 'active' : ''}">随机 10 题</button>
              <button type="button" data-qm-mode="wrong" class="${mode === 'wrong' ? 'active' : ''}">错题重练 <span id="qmWrongCount">${wrongCount}</span></button>
              <button type="button" data-qm-mode="write" class="${mode === 'write' ? 'active' : ''}">对比默写</button>
            </div>
            <button type="button" class="modal-close" data-close aria-label="关闭">${icon('x')}</button>
          </div>
        </div>
        <div class="qm-body" id="qmBody"></div>
      </div>`;
    quizModal.classList.add('open');
    startQuiz(mode);
  }

  function closeQuizModal() {
    quizModal.classList.remove('open');
    quizModal.innerHTML = '';
    quizSession = null;
  }

  function startQuiz(mode) {
    const pool = allQuestions();
    let queue;
    if (mode === 'write') queue = shuffle(allWriteTables()).slice(0, 8);
    else if (mode === 'wrong') queue = shuffle(pool.filter(x => state.wrong.has(x.key)));
    else queue = shuffle(pool).slice(0, 10);
    $$('[data-qm-mode]', quizModal).forEach(b => b.classList.toggle('active', b.dataset.qmMode === mode));
    const body = $('#qmBody', quizModal);
    if (!body) return;
    if (!queue.length) {
      quizSession = null;
      body.innerHTML = `<div class="empty-state">${icon('check-circle')}<p style="margin-bottom:14px">错题本是空的，说明目前手感不错。先来一组随机自测吧。</p><div class="quiz-actions"><button type="button" class="btn btn-primary" data-qm-mode="random">随机 10 题</button></div></div>`;
      return;
    }
    if (mode === 'write') {
      quizSession = { mode: 'write', queue, pos: 0, revealed: false };
      renderWriteStep();
      return;
    }
    quizSession = { mode, queue, pos: 0, answers: new Map(), correct: 0, wrongItems: [] };
    renderQuizStep();
  }

  function renderWriteStep() {
    if (!quizSession || quizSession.mode !== 'write') return;
    const s = quizSession;
    const cur = s.queue[s.pos];
    const t = cur.table;
    const body = $('#qmBody', quizModal);
    if (!body) return;
    const pct = ((s.pos + (s.revealed ? 1 : 0)) / s.queue.length) * 100;
    const headHtml = t.head.map(h => `<span>${esc(String(h))}</span>`).join('');
    const rowsHtml = t.rows.map(r => `<span class="wr-row">${esc(String(r[0]))}</span>`).join('');
    body.innerHTML = `
      <div class="qm-progress"><div class="bar"><i style="width:${pct}%"></i></div><span>${s.pos + 1} / ${s.queue.length}</span></div>
      <div class="qm-source">${icon('layers')} ${esc(cur.sectionChapter)} · ${esc(cur.sectionTitle)}</div>
      <p class="qm-question">${esc(t.title || '对比默写')}</p>
      <p class="wr-tip">${s.revealed ? '对照下方表格检查：每一格的关键词都写出来了吗？漏掉的用红笔补上，再进入下一张。' : '先别看答案：按下面给出的表头和行标题，在草稿纸上写出每一格该填的要点（对比题按“归属 → 机制 → 作用/应用 → 不良反应 → 一句话”回忆），写完再核对。'}</p>
      ${s.revealed ? `<div class="wr-reveal">${renderTable(t)}</div>` : `<div class="wr-sheet">
        <div class="wr-head">${headHtml}</div>
        <div class="wr-rows">${rowsHtml}</div>
      </div>`}
      <div class="qm-foot">
        <span class="hint">${s.revealed ? '对照表格，把漏写的采分点补上（Enter 继续）' : '默写完成后点右侧按钮核对（Enter 查看对照表）'}</span>
        <div style="display:flex;gap:8px">
          <button type="button" class="btn btn-ghost" data-close>先退出</button>
          <button type="button" class="btn btn-primary" data-qm-reveal>${s.revealed ? (s.pos === s.queue.length - 1 ? '再来一组' : '下一张') : '查看对照表'} ${icon('arrow-right')}</button>
        </div>
      </div>`;
    body.scrollTop = 0;
  }

  function revealWrite() {
    const s = quizSession;
    if (!s || s.mode !== 'write') return;
    if (!s.revealed) { s.revealed = true; renderWriteStep(); return; }
    if (s.pos < s.queue.length - 1) { s.pos++; s.revealed = false; renderWriteStep(); }
    else startQuiz('write');
  }

  function renderQuizStep() {
    if (!quizSession) return;
    const s = quizSession;
    const cur = s.queue[s.pos];
    const q = cur.q;
    const picked = s.answers.get(s.pos);
    const answered = picked !== undefined;
    const opts = (q.opts || []).map((o, oi) => {
      let cls = '';
      if (answered) { if (oi === q.a) cls = 'correct'; else if (oi === picked) cls = 'wrong'; else cls = 'dimmed'; }
      return `<button type="button" class="q-opt ${cls}" data-qm-opt="${oi}" ${answered ? 'disabled' : ''}><span class="q-letter">${String.fromCharCode(65 + oi)}</span><span>${esc(o)}</span></button>`;
    }).join('');
    const pct = ((s.pos + (answered ? 1 : 0)) / s.queue.length) * 100;
    const body = $('#qmBody', quizModal);
    body.innerHTML = `
      <div class="qm-progress"><div class="bar"><i style="width:${pct}%"></i></div><span>${s.pos + 1} / ${s.queue.length}</span></div>
      <div class="qm-source">${icon(cur.sectionChapter.includes('真题') ? 'cap' : 'book')} ${esc(cur.sectionChapter)} · ${esc(cur.sectionTitle)}${q.tag ? ` <span class="q-tag">${esc(q.tag)}</span>` : ''}</div>
      <p class="qm-question">${q.q}</p>
      <div class="q-opts">${opts}</div>
      <div class="q-exp ${answered ? 'show' : ''}"><span class="exp-label">${icon('bulb')}解析</span>${q.exp || ''}</div>
      <div class="qm-foot">
        <span class="hint">${answered ? (picked === q.a ? '回答正确 ✓' : '回答错误，已加入错题本') : '选择你认为正确的选项（键盘 1–4 / A–D，Enter 下一题）'}</span>
        <div style="display:flex;gap:8px">
          <button type="button" class="btn btn-ghost" data-close>先退出</button>
          <button type="button" class="btn btn-primary" data-qm-next ${answered ? '' : 'disabled'}>${s.pos === s.queue.length - 1 ? '查看结果' : '下一题'} ${icon('arrow-right')}</button>
        </div>
      </div>`;
    body.scrollTop = 0;
  }

  function answerGlobal(oi) {
    if (!quizSession) return;
    const s = quizSession;
    if (s.answers.has(s.pos)) return;
    const cur = s.queue[s.pos];
    s.answers.set(s.pos, oi);
    if (oi === cur.q.a) { s.correct++; state.wrong.delete(cur.key); }
    else { s.wrongItems.push({ cur, picked: oi }); state.wrong.add(cur.key); }
    save();
    renderQuizStep();
  }

  function nextGlobal() {
    if (!quizSession) return;
    const s = quizSession;
    if (!s.answers.has(s.pos)) return;
    if (s.pos < s.queue.length - 1) { s.pos++; renderQuizStep(); }
    else renderQuizResult();
  }

  function renderQuizResult() {
    const s = quizSession;
    const body = $('#qmBody', quizModal);
    if (!body) return;
    const total = s.queue.length;
    const pct = Math.round(s.correct / total * 100);
    const title = pct === 100 ? '全对，漂亮！' : pct >= 80 ? '很稳，只差一点' : pct >= 60 ? '基础在线，错题再练' : '别灰心，回看精讲再战';
    const wrongHtml = s.wrongItems.length ? `<div class="qm-review">${s.wrongItems.map(w => `<div class="qm-review-item">${icon('alert')}<div><b>${esc(w.cur.sectionTitle)}</b> · ${esc(w.cur.q.q)}<br><span style="opacity:.85">正确答案：${esc((w.cur.q.opts || [])[w.cur.q.a] || '')}</span></div></div>`).join('')}</div>` : '';
    const wrongLeft = allQuestions().filter(x => state.wrong.has(x.key)).length;
    body.innerHTML = `
      <div class="qm-result">
        <div class="score-big">${s.correct}<small> / ${total}</small></div>
        <h3>${title}</h3>
        <p>正确率 ${pct}%${s.wrongItems.length ? ` · ${s.wrongItems.length} 道错题已存入错题本` : ' · 没有新增错题'}</p>
        ${wrongHtml}
        <div class="quiz-actions">
          <button type="button" class="btn btn-primary" data-qm-mode="random">${icon('shuffle')} 再来一组</button>
          ${wrongLeft ? `<button type="button" class="btn btn-ghost" data-qm-mode="wrong">${icon('rotate')} 重练错题 (${wrongLeft})</button>` : ''}
          <button type="button" class="btn btn-ghost" data-close>完成</button>
        </div>
      </div>`;
    const wc = $('#qmWrongCount', quizModal); if (wc) wc.textContent = wrongLeft;
  }

  /* ------------------------------------------------- report / wrong book / backup */
  function learningStats() {
    let answered = 0, correct = 0;
    const perSection = [];
    SECTIONS.forEach(sec => {
      const exp = expFor(sec.id);
      const ans = state.quizState[sec.id] || {};
      let a = 0, c = 0;
      (exp.quiz || []).forEach((q, qi) => {
        if (Object.prototype.hasOwnProperty.call(ans, qi)) { a++; if (ans[qi] === q.a) c++; }
      });
      answered += a; correct += c;
      if (a > 0) perSection.push({ sec, a, c, total: (exp.quiz || []).length, pct: Math.round(c / a * 100) });
    });
    const wrongCount = allQuestions().filter(x => state.wrong.has(x.key)).length;
    return { answered, correct, wrongCount, perSection, accuracy: answered ? Math.round(correct / answered * 100) : 0 };
  }

  function openReport() {
    if (!reportModal) return;
    renderReport();
    reportModal.classList.add('open');
  }
  function closeReport() {
    if (!reportModal) return;
    reportModal.classList.remove('open');
    reportModal.innerHTML = '';
  }

  function renderReport() {
    if (!reportModal) return;
    const st = learningStats();
    const weak = st.perSection.filter(x => x.a >= 3 && x.pct < 85).sort((x, y) => x.pct - y.pct || y.a - x.a).slice(0, 6);
    const wrongPool = allQuestions().filter(x => state.wrong.has(x.key));
    const wrongBySection = new Map();
    wrongPool.forEach(w => { if (!wrongBySection.has(w.sectionId)) wrongBySection.set(w.sectionId, []); wrongBySection.get(w.sectionId).push(w); });
    const pctMastered = TOTAL ? Math.round(state.mastered.size / TOTAL * 100) : 0;
    const weakHtml = weak.length
      ? weak.map(w => `<button type="button" class="rp-weak" data-rp-goto="${esc(w.sec.id)}" title="去 ${esc(w.sec.title)} 的随堂测重练"><span class="rp-weak-title">${esc(w.sec.title)}</span><span class="rp-weak-bar"><i style="width:${w.pct}%"></i></span><span class="rp-weak-num">${w.c}/${w.a}</span></button>`).join('')
      : `<p class="rp-empty">${st.answered < 3 ? '测验数据还不多：去各节「随堂测」做几题，这里会自动找出正确率偏低的章节。' : '已完成章节的正确率都在 85% 以上，没有明显薄弱章节。'}</p>`;
    let wrongHtml = '';
    if (wrongPool.length) {
      wrongBySection.forEach((items, sid) => {
        const sec = SECTION_MAP.get(sid);
        wrongHtml += `<div class="rp-wgroup"><div class="rp-wgroup-head"><span>${esc(sec ? sec.chapter : '')} · ${esc(sec ? sec.title : sid)}</span><button type="button" class="rp-link" data-rp-goto="${esc(sid)}">去本节随堂测 →</button></div>`;
        items.forEach(w => {
          const picked = state.quizState[sid] ? state.quizState[sid][w.qi] : undefined;
          const pickedTxt = (typeof picked === 'number' && w.q.opts && w.q.opts[picked] != null) ? w.q.opts[picked] : '（未作答）';
          wrongHtml += `<div class="rp-witem">
            <div class="rp-wq">${w.q.q}</div>
            <div class="rp-wa"><span class="rp-bad">你的答案：${esc(pickedTxt)}</span><span class="rp-good">正确答案：${esc((w.q.opts || [])[w.q.a] || '')}</span></div>
            <div class="rp-wexp"><span class="exp-label">${icon('bulb')}解析</span>${w.q.exp || ''}</div>
            <div class="rp-wtools"><button type="button" class="rp-link" data-rp-unwrong="${esc(w.key)}">移出错题本</button></div>
          </div>`;
        });
        wrongHtml += `</div>`;
      });
    } else {
      wrongHtml = `<p class="rp-empty">错题本是空的。答错的题会自动收进这里，可以看解析、逐题移出，也可以整组重练。</p>`;
    }
    reportModal.innerHTML = `
      <div class="modal-backdrop" data-close></div>
      <div class="modal report-modal" role="document">
        <div class="modal-head">
          <div><h3 class="modal-title">学习报告</h3><div class="modal-sub">进度 · 正确率 · 错题本 · 备份</div></div>
          <button type="button" class="modal-close" data-close aria-label="关闭">${icon('x')}</button>
        </div>
        <div class="modal-body rp-body">
          <div class="rp-stats">
            <div class="rp-stat"><b>${state.mastered.size}<small>/${TOTAL}</small></b><span>已掌握 · ${pctMastered}%</span></div>
            <div class="rp-stat"><b>${st.answered}</b><span>已练题目</span></div>
            <div class="rp-stat"><b>${st.accuracy}<small>%</small></b><span>测验正确率</span></div>
            <div class="rp-stat"><b>${st.wrongCount}</b><span>错题待清</span></div>
          </div>
          <h4 class="rp-h">薄弱章节 <small>作答 ≥3 题且正确率低于 85%</small></h4>
          <div class="rp-weaks">${weakHtml}</div>
          <h4 class="rp-h">错题本 <small>共 ${wrongPool.length} 道</small>${wrongPool.length ? `<button type="button" class="rp-link rp-h-act" data-rp-retry>重练全部错题 →</button>` : ''}</h4>
          <div class="rp-wrongs">${wrongHtml}</div>
          <h4 class="rp-h">进度备份 <small>换浏览器或清缓存前先导出一份</small></h4>
          <div class="rp-backup">
            <button type="button" class="flash-btn" data-rp-export>${icon('arrow-right')} 导出进度 JSON</button>
            <button type="button" class="flash-btn" data-rp-import>${icon('rotate')} 导入进度（合并）</button>
            <input type="file" id="rpImportFile" accept=".json,application/json" hidden>
            <span class="rp-backup-hint">导出内容：已掌握章节、错题本、随堂测作答记录、主题与字号；导入为合并，不会覆盖已有进度。</span>
          </div>
        </div>
      </div>`;
  }

  function exportProgress() {
    const data = {
      app: CFG.appId, version: 1, exportedAt: new Date().toISOString(),
      mastered: Array.from(state.mastered), wrong: Array.from(state.wrong), quiz: state.quizState,
      theme: state.theme, fontSize: state.read.source, read: state.read, lastId: state.sectionId,
    };
    try {
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `${CFG.exportPrefix}-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { try { URL.revokeObjectURL(a.href); a.remove(); } catch (e) {} }, 600);
      toast('已导出学习进度 JSON');
    } catch (e) { toast('导出失败：当前浏览器不支持'); }
  }

  function importProgress(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const d = JSON.parse(String(reader.result || '{}'));
        if (!d || typeof d !== 'object' || Array.isArray(d)) throw new Error('bad');
        let addedM = 0, addedW = 0, addedQ = 0;
        if (Array.isArray(d.mastered)) d.mastered.forEach(id => { if (SECTION_MAP.has(id) && !state.mastered.has(id)) { state.mastered.add(id); addedM++; } });
        if (Array.isArray(d.wrong)) d.wrong.forEach(k => { if (typeof k === 'string' && /^[a-z0-9-]+:\d+$/.test(k) && !state.wrong.has(k)) { state.wrong.add(k); addedW++; } });
        if (d.quiz && typeof d.quiz === 'object' && !Array.isArray(d.quiz)) {
          Object.keys(d.quiz).forEach(sid => {
            if (!SECTION_MAP.has(sid) || !d.quiz[sid] || typeof d.quiz[sid] !== 'object') return;
            const cur = state.quizState[sid] || (state.quizState[sid] = {});
            Object.keys(d.quiz[sid]).forEach(qi => {
              const oi = d.quiz[sid][qi];
              if (typeof oi === 'number' && !Object.prototype.hasOwnProperty.call(cur, qi)) { cur[qi] = oi; addedQ++; }
            });
          });
        }
        if (d.read && typeof d.read === 'object' && !Array.isArray(d.read)) {
          const rg = READ_RANGE, num = (v, a, b) => { const n = Number(v); return isFinite(n) ? Math.min(b, Math.max(a, n)) : null; };
          Object.keys(rg).forEach(k => { const v = num(d.read[k], rg[k][0], rg[k][1]); if (v != null) state.read[k] = v; });
          applyRead(); scheduleRebuildAnchors(80);
        }
        save(); updateProgress(); renderOutline(true);
        if (state.tab === 'quiz') renderExplainContent(true);
        renderReport();
        toast(`已合并导入：新增掌握 ${addedM} 节、错题 ${addedW} 道、作答 ${addedQ} 题`);
      } catch (e) { toast('导入失败：文件格式不正确'); }
    };
    reader.onerror = () => toast('导入失败：无法读取文件');
    reader.readAsText(file);
  }

  function handleModalKeys(e) {
    if (!quizModal.classList.contains('open') || !quizSession) return;
    const s = quizSession;
    if (s.mode === 'write') {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); revealWrite(); }
      return;
    }
    const k = e.key.toLowerCase();
    const map = { '1': 0, '2': 1, '3': 2, '4': 3, 'a': 0, 'b': 1, 'c': 2, 'd': 3 };
    if (Object.prototype.hasOwnProperty.call(map, k)) {
      const cur = s.queue[s.pos];
      const idx = map[k];
      if (cur && cur.q.opts && idx < cur.q.opts.length && !s.answers.has(s.pos)) { e.preventDefault(); answerGlobal(idx); }
      return;
    }
    const active = document.activeElement;
    const tag = active && active.tagName ? active.tagName.toLowerCase() : '';
    if (e.key === 'Enter' && s.answers.has(s.pos) && tag !== 'button') { e.preventDefault(); nextGlobal(); }
  }

  /* ---------------------------------------------------------------- help modal */
  function openHelp() {
    const cards = [
      ['book', '左侧原文', '原文按章节切分，去掉了页眉页脚；点击带下划线的术语，右侧会自动跳到对应释义卡。滚动原文时，右侧精讲会跟着丝滑滑动到相应位置，当前对应的释义卡会亮起左侧绿条。'],
      ['spark', '右侧精讲', '每节包含「本节主线 → 名词详解 → 难点拆解 → 易混对比 → 记忆锦囊 → 避坑指南」，先理解再背。'],
      ['cards', '背诵卡（名词卡）', '带英文的术语卡正面只显示英文，先回忆中文名与释义，翻面核对中文、英文、完整定义与考点——名解全英卷就靠它。可以上一个/下一个、随机抽卡，也能点上方术语直接跳转。'],
      ['quiz', '随堂测与默写', '每节配随堂选择题，选完立即显示解析，键盘 1–4 / A–D 也能作答；答错的题自动进入错题本。顶部「随机自测」里还有「错题重练」和「对比默写」——给一张表的表头与行标题，先自己默写再翻看答案。'],
      [CFG.helpExamIcon, CFG.helpExamTitle, CFG.helpExam],
      ['check-circle', '进度与报告', '点「标记掌握」记录进度；点顶部进度环打开「学习报告」：各章正确率、薄弱章节、错题本（可看解析、逐题移出、整组重练）以及进度导出 / 导入备份。'],
      ['target', '阅读设置', '点顶栏「Aa」打开阅读设置：分别调原文与精讲字号、行距和段落间距，自动保存；左栏的 A−/A+ 也能快速调正文字号。'],
    ];
    helpModal.innerHTML = `
      <div class="modal-backdrop" data-close></div>
      <div class="modal" role="document" style="width:min(640px,100%)">
        <div class="modal-head">
          <div><h3 class="modal-title">怎么用这座研习台</h3><div class="modal-sub">30 秒上手</div></div>
          <button type="button" class="modal-close" data-close aria-label="关闭">${icon('x')}</button>
        </div>
        <div class="modal-body">
          <div class="help-grid">${cards.map(c => `<div class="help-card"><div class="hc-icon">${icon(c[0])}</div><div><h4>${c[1]}</h4><p>${c[2]}</p></div></div>`).join('')}</div>
          <div class="help-keys">
            <span><kbd>Ctrl</kbd>+<kbd>K</kbd> 全局搜索</span><span><kbd>←</kbd><kbd>→</kbd> 上一节 / 下一节</span><span><kbd>↑</kbd><kbd>↓</kbd> 滚动原文，右侧自动同步</span><span><kbd>1</kbd>–<kbd>4</kbd> / <kbd>A</kbd>–<kbd>D</kbd> 随堂测作答</span><span><kbd>Esc</kbd> 关闭弹窗 / 目录</span><span>拖动中间分隔条可调左右宽度</span><span>移动端底部切换「原文 / 精讲」</span>
          </div>
          <p class="help-foot">${CFG.helpFoot}</p>
          <div class="help-credit">
            <span>作者：${esc(CFG.author)}</span><span>${esc(CFG.slogan)}</span><span>${esc(CFG.thanks)}</span>
          </div>
        </div>
      </div>`;
    helpModal.classList.add('open');
  }
  function closeHelp() { helpModal.classList.remove('open'); helpModal.innerHTML = ''; }

  /* ------------------------------------------------------------------ splitter */
  function initSplitter() {
    const sp = $('#splitter');
    if (!sp) return;
    let dragging = false;
    const onMove = (e) => {
      if (!dragging) return;
      const rect = workspace.getBoundingClientRect();
      const x = e.touches ? e.touches[0].clientX : e.clientX;
      const outlineW = outline.getBoundingClientRect().width || 0;
      const minSource = Math.min(440, rect.width * 0.42);
      const maxExplain = Math.max(360, rect.width - outlineW - minSource - 7);
      const next = clamp(rect.right - x - 3.5, 360, Math.min(680, maxExplain));
      workspace.style.setProperty('--explain-w', Math.round(next) + 'px');
    };
    const onUp = () => { if (!dragging) return; dragging = false; sp.classList.remove('dragging'); document.body.style.userSelect = ''; };
    sp.addEventListener('pointerdown', (e) => {
      if (window.innerWidth <= 980 || app.classList.contains('source-collapsed') || app.classList.contains('head-collapsed')) return;
      dragging = true; sp.classList.add('dragging'); document.body.style.userSelect = 'none';
      try { sp.setPointerCapture(e.pointerId); } catch (err) {}
      e.preventDefault();
    });
    sp.addEventListener('pointermove', onMove);
    sp.addEventListener('pointerup', onUp);
    sp.addEventListener('pointercancel', onUp);
    sp.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      if (app.classList.contains('source-collapsed') || app.classList.contains('head-collapsed')) return;
      e.preventDefault();
      const cur = parseFloat(getComputedStyle(workspace).getPropertyValue('--explain-w')) || 500;
      const next = clamp(cur + (e.key === 'ArrowLeft' ? 24 : -24), 360, 680);
      workspace.style.setProperty('--explain-w', next + 'px');
    });
  }

  /* ------------------------------------------------------------------- events */
  function bindEvents() {
    sourceContent.addEventListener('click', (e) => {
      const t = e.target;
      if (t && t.tagName === 'IMG' && t.closest('#sourceBody')) { e.preventDefault(); openLightbox(t); }
    });
    $('#outlineBtn').addEventListener('click', toggleOutline);
    $('#menuBtn').addEventListener('click', toggleOutline);
    const outlineHeadEl = $('#outlineHead');
    if (outlineHeadEl) outlineHeadEl.addEventListener('click', toggleOutline);
    const outlineRailEl = $('#outlineRail');
    if (outlineRailEl) outlineRailEl.addEventListener('click', toggleOutline);
    const sourcePaneEl = $('#sourcePane');
    if (sourcePaneEl) {
      sourcePaneEl.addEventListener('click', (e) => {
        if (e.target.closest('#sourceRail') || e.target.closest('#paneBarLeft')) toggleSource();
      });
      sourcePaneEl.addEventListener('keydown', (e) => {
        if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('#paneBarLeft')) { e.preventDefault(); toggleSource(); }
      });
    }
    const explainRailEl = $('#explainRail');
    if (explainRailEl) explainRailEl.addEventListener('click', toggleExplainHead);
    $('#drawerBackdrop').addEventListener('click', closeDrawer);
    $('#themeBtn').addEventListener('click', toggleTheme);
    $('#helpBtn').addEventListener('click', openHelp);
    $('#quizBtn').addEventListener('click', () => openQuizModal('random'));
    const examBtnBind = $('#examBtn');
    if (examBtnBind) examBtnBind.addEventListener('click', () => selectSection(SECTION_MAP.has(CFG.examDefault) ? CFG.examDefault : (SECTION_MAP.keys().next().value)));
    $('#searchTrigger').addEventListener('click', () => openSearch(''));
    const readBtn = $('#readBtn'), readPop = $('#readPop');
    if (readBtn && readPop) {
      readBtn.addEventListener('click', (e) => { e.stopPropagation(); toggleReadPop(); });
      readPop.addEventListener('click', (e) => {
        e.stopPropagation();
        const st = e.target.closest('[data-read]');
        if (st) { changeRead(st.dataset.read, Number(st.dataset.delta)); return; }
        if (e.target.closest('[data-read-reset]')) resetRead();
      });
      document.addEventListener('click', (e) => { if (!readPop.hidden && !e.target.closest('#readPop') && !e.target.closest('#readBtn')) toggleReadPop(false); });
    }
    const homeBtn = $('#homeBtn');
    if (homeBtn) {
      if (CFG.single) homeBtn.addEventListener('click', (e) => { e.preventDefault(); location.hash = ''; location.reload(); });
      else homeBtn.href = CFG.hub;
    }
    $('#brandBtn').addEventListener('click', () => {
      if (state.sectionId === SECTIONS[0].id) { sourceScroll.scrollTo({ top: 0, behavior: 'smooth' }); explainScroll.scrollTo({ top: 0, behavior: 'smooth' }); }
      else selectSection(SECTIONS[0].id);
    });
    $('#progressChip').addEventListener('click', () => openReport());
    $('#fontDown').addEventListener('click', () => changeFont(-1));
    $('#fontUp').addEventListener('click', () => changeFont(1));

    // 左侧原文滚动 → 右侧精讲丝滑跟随
    sourceScroll.addEventListener('scroll', () => {
      if (window.innerWidth <= 980) return;
      if (sync.paused) sync.paused = false;      // 重新滚动原文 → 恢复跟随
      runSyncFromSource();
    }, { passive: true });
    explainScroll.addEventListener('wheel', pauseSyncByUser, { passive: true });
    explainScroll.addEventListener('touchstart', pauseSyncByUser, { passive: true });
    explainScroll.addEventListener('pointerdown', pauseSyncByUser, { passive: true });
    explainScroll.addEventListener('keydown', (e) => {
      if (/^(Arrow|Page|Home|End| )/.test(e.key)) pauseSyncByUser();
    });
    explainScroll.addEventListener('scroll', () => {
      // 不是同步动画造成的位置变化（拖滚动条 / 术语定位的平滑滚动）→ 让位给用户
      const diff = Math.abs(explainScroll.scrollTop - sync.selfTop);
      if (diff <= (sync.raf ? 4 : 1.5)) return;
      if (sync.raf) pauseSyncByUser(); else sync.paused = true;
    }, { passive: true });

    outlineScroll.addEventListener('click', (e) => {
      const btn = e.target.closest('.ol-item');
      if (btn) selectSection(btn.dataset.id);
    });

    sourceContent.addEventListener('click', (e) => {
      const link = e.target.closest('.term-link');
      if (link) { e.preventDefault(); focusTerm(link.dataset.term); return; }
      const nav = e.target.closest('[data-nav]');
      if (nav && !nav.disabled) goRelative(nav.dataset.nav === 'next' ? 1 : -1);
    });

    explainHead.addEventListener('click', (e) => {
      const tab = e.target.closest('.explain-tab');
      if (tab) { switchTab(tab.dataset.tab); return; }
      if (e.target.closest('#masterBtn')) { toggleMastered(); return; }
      if (e.target.closest('#printBtn')) { printSection(); return; }
      if (e.target.closest('#explainTitleBlock')) toggleExplainHead();
    });
    explainHead.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('#explainTitleBlock')) { e.preventDefault(); toggleExplainHead(); }
    });

    explainContent.addEventListener('click', (e) => {
      const goto = e.target.closest('[data-goto]');
      if (goto && goto.dataset.goto) { selectSection(goto.dataset.goto); return; }
      const opt = e.target.closest('.q-opt');
      if (opt) { answerSectionQuiz(Number(opt.dataset.q), Number(opt.dataset.opt)); return; }
      const action = e.target.closest('[data-action]');
      if (action) {
        if (action.dataset.action === 'quiz-reset') resetSectionQuiz();
        else if (action.dataset.action === 'quiz-goto-learn') switchTab('learn');
        return;
      }
      const card = e.target.closest('#flashcard');
      if (card) { state.cardFlipped = !state.cardFlipped; card.classList.toggle('flipped', state.cardFlipped); return; }
      const flip = e.target.closest('[data-card-flip]');
      if (flip) { state.cardFlipped = !state.cardFlipped; const c = $('#flashcard', explainContent); if (c) c.classList.toggle('flipped', state.cardFlipped); return; }
      const prev = e.target.closest('[data-card-prev]');
      if (prev) { const exp = expFor(state.sectionId); state.cardIndex = (state.cardIndex - 1 + exp.terms.length) % exp.terms.length; state.cardFlipped = false; renderExplainContent(false); return; }
      const next = e.target.closest('[data-card-next]');
      if (next) { const exp = expFor(state.sectionId); state.cardIndex = (state.cardIndex + 1) % exp.terms.length; state.cardFlipped = false; renderExplainContent(false); return; }
      const sh = e.target.closest('[data-card-shuffle]');
      if (sh) { const exp = expFor(state.sectionId); if (exp.terms.length > 1) { let ni = state.cardIndex; while (ni === state.cardIndex) ni = Math.floor(Math.random() * exp.terms.length); state.cardIndex = ni; } state.cardFlipped = false; renderExplainContent(false); return; }
      const jump = e.target.closest('[data-card-jump]');
      if (jump) { state.cardIndex = Number(jump.dataset.cardJump); state.cardFlipped = false; renderExplainContent(false); }
    });

    explainContent.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('#flashcard')) {
        e.preventDefault(); state.cardFlipped = !state.cardFlipped; e.target.closest('#flashcard').classList.toggle('flipped', state.cardFlipped);
      }
    });

    $('#mobileTabs').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-view]');
      if (b) setMobileView(b.dataset.view);
    });

    // search modal delegation
    searchModal.addEventListener('click', (e) => {
      if (e.target.closest('[data-close]')) { closeSearch(); return; }
      const clear = e.target.closest('[data-search-clear]');
      if (clear) { const input = $('#searchInput', searchModal); if (input) { input.value = ''; input.focus(); runSearch(); } return; }
      const scope = e.target.closest('[data-scope]');
      if (scope) { state.searchScope = scope.dataset.scope; $$('.scope-chip[data-scope]', searchModal).forEach(b => b.classList.toggle('active', b.dataset.scope === state.searchScope)); runSearch(); const input = $('#searchInput', searchModal); if (input) input.focus(); return; }
      const sug = e.target.closest('[data-suggest]');
      if (sug) { const input = $('#searchInput', searchModal); if (input) { input.value = sug.dataset.suggest; input.focus(); runSearch(); } return; }
      const item = e.target.closest('.sr-item');
      if (item) {
        const id = item.dataset.id;
        const term = item.dataset.term || '';
        closeSearch();
        selectSection(id, term ? { term, mobileView: 'explain' } : {});
      }
    });

    // quiz modal delegation
    quizModal.addEventListener('click', (e) => {
      if (e.target.closest('[data-close]')) { closeQuizModal(); return; }
      const mode = e.target.closest('[data-qm-mode]');
      if (mode) { startQuiz(mode.dataset.qmMode); return; }
      const opt = e.target.closest('[data-qm-opt]');
      if (opt) { answerGlobal(Number(opt.dataset.qmOpt)); return; }
      if (e.target.closest('[data-qm-reveal]')) { revealWrite(); return; }
      if (e.target.closest('[data-qm-next]')) nextGlobal();
    });

    // report modal delegation
    if (reportModal) {
      reportModal.addEventListener('click', (e) => {
        if (e.target.closest('[data-close]')) { closeReport(); return; }
        const un = e.target.closest('[data-rp-unwrong]');
        if (un) { state.wrong.delete(un.dataset.rpUnwrong); save(); renderReport(); updateProgress(); toast('已移出错题本'); return; }
        const go = e.target.closest('[data-rp-goto]');
        if (go) { closeReport(); selectSection(go.dataset.rpGoto, { tab: 'quiz', mobileView: 'explain' }); return; }
        if (e.target.closest('[data-rp-retry]')) { closeReport(); openQuizModal('wrong'); return; }
        if (e.target.closest('[data-rp-export]')) { exportProgress(); return; }
        if (e.target.closest('[data-rp-import]')) { const f = $('#rpImportFile', reportModal); if (f) { f.value = ''; f.click(); } }
      });
      reportModal.addEventListener('change', (e) => {
        if (e.target && e.target.id === 'rpImportFile' && e.target.files && e.target.files[0]) importProgress(e.target.files[0]);
      });
    }

    // help modal delegation
    helpModal.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closeHelp(); });

    document.addEventListener('keydown', (e) => {
      if (lbState.open) {
        if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeLightbox(); }
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); stepLightbox(e.key === 'ArrowRight' ? 1 : -1); }
        else if (e.key === 'Home') { e.preventDefault(); lbState.idx = 0; renderLightbox(); }
        else if (e.key === 'End') { e.preventDefault(); lbState.idx = lbState.list.length - 1; renderLightbox(); }
        return;
      }
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (searchModal.classList.contains('open')) closeSearch(); else openSearch('');
        return;
      }
      if (e.key === 'Escape') {
        const rp = $('#readPop'); if (rp && !rp.hidden) { toggleReadPop(false); return; }
        if (searchModal.classList.contains('open')) { closeSearch(); return; }
        if (quizModal.classList.contains('open')) { closeQuizModal(); return; }
        if (reportModal && reportModal.classList.contains('open')) { closeReport(); return; }
        if (helpModal.classList.contains('open')) { closeHelp(); return; }
        if (app.classList.contains('drawer-open')) closeDrawer();
        return;
      }
      if (mod || e.altKey) return;
      if (searchModal.classList.contains('open') || quizModal.classList.contains('open') || helpModal.classList.contains('open') || (reportModal && reportModal.classList.contains('open'))) {
        handleModalKeys(e);   // 自测弹窗：1–4/A–D 作答、Enter 下一题；对比默写：Enter 翻看
        return;
      }
      const t = e.target;
      const tag = t && t.tagName ? t.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || (t && t.isContentEditable)) return;

      // 随堂测 Tab：1–4 / A–D 直接作答当前第一道未答题
      if (state.tab === 'quiz' && /^[1-4a-dA-D]$/.test(e.key)) {
        const lower = e.key.toLowerCase();
        const idx = '1234'.indexOf(lower) >= 0 ? Number(lower) - 1 : 'abcd'.indexOf(lower);
        const card = Array.from($$('.q-card', explainContent)).find(c => !c.querySelector('.q-opt[disabled]'));
        if (card) {
          const opt = card.querySelectorAll('.q-opt')[idx];
          if (opt && !opt.disabled) { e.preventDefault(); opt.click(); return; }
        }
      }

      // ← / → 翻页：上一节 / 下一节
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        if (t && t.closest && t.closest('#splitter')) return;   // 分隔条获得焦点时 ←→ 用于调宽度
        e.preventDefault();
        goRelative(e.key === 'ArrowRight' ? 1 : -1);
        return;
      }
      // ↑ / ↓：焦点不在任何面板上时，滚动当前可见的正文面板
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        if (t && t.closest && t.closest('#sourceScroll, #explainScroll, .outline-scroll, .modal-root')) return;
        const mobile = window.innerWidth <= 980;
        const pane = mobile && state.mobileView === 'explain' ? explainScroll : sourceScroll;
        e.preventDefault();
        if (mobile) pauseSyncByUser();
        pane.scrollBy({ top: e.key === 'ArrowDown' ? 110 : -110, behavior: 'smooth' });
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 980) closeDrawer();
      scheduleRebuildAnchors(200);
    });
  }

  /* --------------------------------------------------------------------- init */
  function init() {
    if (!SECTIONS.length) {
      document.body.innerHTML = '<p style="padding:40px;font-family:sans-serif">数据加载失败，请确认 data/original.js 是否存在。</p>';
      return;
    }
    applyTheme();
    const examBtnEl = $('#examBtn');
    if (examBtnEl && CFG.examBtnLabel) {
      examBtnEl.title = CFG.examBtnTitle || ('直达' + CFG.examBtnLabel);
      examBtnEl.innerHTML = `<svg class="icon"><use href="#${CFG.examBtnIcon}"></use></svg><span>${esc(CFG.examBtnLabel)}</span>`;
    }
    applyRead();
    app.classList.toggle('outline-collapsed', state.outlineCollapsed);
    app.classList.toggle('source-collapsed', state.sourceCollapsed);
    app.classList.toggle('head-collapsed', state.headCollapsed);
    app.dataset.mobileView = state.mobileView;
    if (!Array.from(state.mastered).every(id => SECTION_MAP.has(id))) {
      state.mastered = new Set(Array.from(state.mastered).filter(id => SECTION_MAP.has(id)));
    }
    buildSearchIndex();
    renderOutline(false);
    updateProgress();
    bindEvents();
    initSplitter();
    selectSection(state.sectionId, { keepMobileView: true });
    // 首次进入时若在移动端，仍先展示原文
    if (window.innerWidth <= 980) { setMobileView('source'); }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
