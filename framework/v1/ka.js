/**
 * Knowledge Atlas Unified Framework Runtime (v1)
 * Renders the unified editorial shell, syncs light/dark theme and recent visits
 * across same-origin GitHub Pages repos, and provides declarative UI behaviors
 * plus interactive simulation helpers on `window.KA`.
 */
(function (root) {
  'use strict';

  var THEME_KEY = 'ka-theme';
  var RECENT_KEY = 'ka-recent-visits';
  var VALID_ACCENTS = ['teal', 'emerald', 'blue', 'amber', 'violet', 'rose'];
  var MAX_RECENT = 6;
  var initialized = false;

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function isLocalHost() {
    var h = root.location && root.location.hostname;
    return h === 'localhost' || h === '127.0.0.1';
  }

  function resolveSiteUrl(url) {
    if (!url) return '/';
    if (isLocalHost() && url.indexOf('https://beexify.github.io') === 0) {
      var rel = url.slice('https://beexify.github.io'.length);
      return rel || '/';
    }
    return url;
  }

  function resolveRel(basePath, targetPath) {
    var cleanBase = !basePath || basePath === '.' ? '.' : basePath.replace(/\/+$/, '');
    var cleanTarget = String(targetPath || '').replace(/^\.\//, '');
    return cleanBase + '/' + cleanTarget;
  }

  /* ========================================================================
     Theme & Accent Management
     ======================================================================== */
  function getTheme() {
    var attr = document.documentElement.dataset.theme;
    if (attr === 'dark' || attr === 'light') return attr;
    try {
      var saved = root.localStorage.getItem(THEME_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch (e) {}
    if (root.matchMedia && root.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  }

  function updateThemeButtons() {
    var theme = getTheme();
    var isDark = theme === 'dark';
    var buttons = document.querySelectorAll('[data-ka-theme-toggle]');
    for (var i = 0; i < buttons.length; i++) {
      var btn = buttons[i];
      btn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
      btn.setAttribute('title', isDark ? '切換為淺色模式' : '切換為深色模式');
      var labelEl = btn.querySelector('.ka-theme-btn__label');
      if (labelEl) {
        labelEl.textContent = isDark ? '淺色' : '深色';
      }
      var iconEl = btn.querySelector('[data-ka-theme-icon]');
      if (iconEl) {
        iconEl.innerHTML = isDark ? getSunIcon() : getMoonIcon();
      }
    }
  }

  function getPalette() {
    var s = root.getComputedStyle(document.documentElement);
    function css(name) {
      return s.getPropertyValue(name).trim();
    }
    return {
      theme: getTheme(),
      accent: css('--ka-accent'),
      accentHover: css('--ka-accent-hover'),
      accentSoft: css('--ka-accent-soft'),
      accentBorder: css('--ka-accent-border'),
      accentFg: css('--ka-accent-fg'),
      canvas: css('--ka-canvas'),
      surface: css('--ka-surface'),
      recessed: css('--ka-recessed'),
      elevated: css('--ka-elevated'),
      border: css('--ka-border'),
      borderStrong: css('--ka-border-strong'),
      ink: css('--ka-ink'),
      ink2: css('--ka-ink-2'),
      muted: css('--ka-muted'),
      ok: css('--ka-ok'),
      okSoft: css('--ka-ok-soft'),
      okBorder: css('--ka-ok-border'),
      warn: css('--ka-warn'),
      warnSoft: css('--ka-warn-soft'),
      warnBorder: css('--ka-warn-border'),
      danger: css('--ka-danger'),
      dangerSoft: css('--ka-danger-soft'),
      dangerBorder: css('--ka-danger-border'),
      info: css('--ka-info'),
      infoSoft: css('--ka-info-soft'),
      infoBorder: css('--ka-info-border'),
      backdrop: css('--ka-backdrop'),
      gridLine: css('--ka-grid-line'),
      gridAxis: css('--ka-grid-axis'),
      okFg: css('--ka-ok-fg'),
      warnFg: css('--ka-warn-fg'),
      dangerFg: css('--ka-danger-fg'),
      infoFg: css('--ka-info-fg'),
      charts: [
        css('--ka-chart-1'),
        css('--ka-chart-2'),
        css('--ka-chart-3'),
        css('--ka-chart-4'),
        css('--ka-chart-5'),
        css('--ka-chart-6')
      ]
    };
  }

  function setTheme(theme, persist) {
    var next = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.dataset.theme = next;
    if (persist !== false) {
      try {
        root.localStorage.setItem(THEME_KEY, next);
      } catch (e) {}
    }
    updateThemeButtons();
    root.dispatchEvent(
      new CustomEvent('ka:themechange', {
        detail: { theme: next, palette: getPalette() }
      })
    );
    return next;
  }

  function toggleTheme() {
    return setTheme(getTheme() === 'dark' ? 'light' : 'dark', true);
  }

  function setAccent(accent) {
    var next = VALID_ACCENTS.indexOf(accent) !== -1 ? accent : 'teal';
    document.documentElement.dataset.kaAccent = next;
    root.dispatchEvent(
      new CustomEvent('ka:accentchange', {
        detail: { accent: next, palette: getPalette() }
      })
    );
    return next;
  }

  /* ========================================================================
     HiDPI Canvas Helper
     ======================================================================== */
  function setupHiDPICanvas(canvas, logicalHeight) {
    if (!canvas) return null;
    var parent = canvas.parentElement;
    var width = Math.max(240, Math.floor((parent && parent.clientWidth) || canvas.clientWidth || 640));
    var height = Math.max(120, Math.floor(logicalHeight || parseInt(canvas.getAttribute('height'), 10) || 280));
    var dpr = Math.min(root.devicePixelRatio || 1, 2);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';

    var ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    return { ctx: ctx, width: width, height: height, dpr: dpr };
  }

  /* ========================================================================
     Same-Origin Recent Visits History
     ======================================================================== */
  function getRecentVisits() {
    try {
      var raw = root.localStorage.getItem(RECENT_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function clearRecentVisits() {
    try {
      root.localStorage.removeItem(RECENT_KEY);
    } catch (e) {}
  }

  function normalizeVisitPath(path) {
    return String(path || '/').replace(/\/index\.html$/, '/');
  }

  function recordVisit(site, pageId) {
    if (!site || site.isHub) return;
    var pages = Array.isArray(site.pages) ? site.pages : [];
    var current = null;
    for (var i = 0; i < pages.length; i++) {
      if (pages[i].id === pageId) {
        current = pages[i];
        break;
      }
    }
    var urlPath = (root.location.pathname || '/') + (root.location.search || '');
    var entry = {
      repoId: site.id || 'unknown',
      repoTitle: site.title || 'Knowledge Repo',
      repoZhTitle: site.zhTitle || '',
      pageId: pageId || 'home',
      pageTitle: (current && (current.title || current.shortTitle)) || document.title,
      url: urlPath,
      accent: site.accent || 'teal',
      visitedAt: new Date().toISOString()
    };

    var list = getRecentVisits().filter(function (item) {
      return normalizeVisitPath(item.url) !== normalizeVisitPath(entry.url);
    });
    list.unshift(entry);
    if (list.length > MAX_RECENT) {
      list = list.slice(0, MAX_RECENT);
    }
    try {
      root.localStorage.setItem(RECENT_KEY, JSON.stringify(list));
    } catch (e) {}
  }

  /* ========================================================================
     Icons
     ======================================================================== */
  function getBrandIcon() {
    return (
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
        '<rect x="3" y="3" width="7" height="7" rx="1.5"></rect>' +
        '<rect x="14" y="3" width="7" height="7" rx="1.5"></rect>' +
        '<rect x="14" y="14" width="7" height="7" rx="1.5"></rect>' +
        '<path d="M10 6.5h4M17.5 10v4"></path>' +
        '<rect x="3" y="14" width="7" height="7" rx="1.5"></rect>' +
      '</svg>'
    );
  }

  function getSunIcon() {
    return (
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
        '<circle cx="12" cy="12" r="4"></circle>' +
        '<path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path>' +
      '</svg>'
    );
  }

  function getMoonIcon() {
    return (
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>' +
      '</svg>'
    );
  }

  function getGithubIcon() {
    return (
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
        '<path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.44 9.8 8.21 11.39.6.11.82-.26.82-.58 0-.29-.01-1.05-.02-2.06-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.21.08 1.85 1.24 1.85 1.24 1.07 1.84 2.81 1.31 3.5 1 .11-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.13-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6.01 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.66.25 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.63-5.48 5.92.43.37.81 1.1.81 2.22 0 1.61-.01 2.9-.01 3.29 0 .32.22.7.82.58C20.57 21.8 24 17.3 24 12c0-6.63-5.37-12-12-12z"/>' +
      '</svg>'
    );
  }

  function getMenuIcon() {
    return (
      '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
        '<line x1="3" y1="6" x2="21" y2="6"></line>' +
        '<line x1="3" y1="12" x2="21" y2="12"></line>' +
        '<line x1="3" y1="18" x2="21" y2="18"></line>' +
      '</svg>'
    );
  }

  /* ========================================================================
     Unified Shell Rendering (Header, Drawer, Pager, Footer)
     ======================================================================== */
  function renderShell() {
    var registry = root.KA_REGISTRY || { hub: {}, repos: [] };
    var hub = registry.hub || {};
    var repos = Array.isArray(registry.repos) ? registry.repos : [];
    var site = root.KA_SITE || {
      id: 'knowledge-atlas',
      isHub: true,
      title: hub.title || 'Knowledge Atlas',
      zhTitle: hub.zhTitle || '個人知識圖譜',
      accent: 'teal',
      repoUrl: hub.repoUrl || 'https://github.com/beexify/beexify.github.io',
      pages: []
    };

    var bodyData = (document.body && document.body.dataset) || {};
    var basePath = bodyData.kaBase || '.';
    var pageId = bodyData.kaPage || 'home';
    var pages = Array.isArray(site.pages) ? site.pages : [];

    var hubUrl = resolveSiteUrl(hub.url || 'https://beexify.github.io/');
    var showcaseUrl = resolveSiteUrl(hub.showcaseUrl || 'https://beexify.github.io/showcase/');
    var repoUrl = site.repoUrl || hub.repoUrl || 'https://github.com/beexify/beexify.github.io';
    var homeUrl = pages.length > 0 ? resolveRel(basePath, pages[0].path) : resolveRel(basePath, 'index.html');

    var currentPage = null;
    var currentIdx = -1;
    for (var i = 0; i < pages.length; i++) {
      if (pages[i].id === pageId) {
        currentPage = pages[i];
        currentIdx = i;
        break;
      }
    }

    // Apply accent from KA_SITE if defined
    if (site.accent && VALID_ACCENTS.indexOf(site.accent) !== -1) {
      document.documentElement.dataset.kaAccent = site.accent;
    } else if (!document.documentElement.dataset.kaAccent) {
      document.documentElement.dataset.kaAccent = 'teal';
    }

    // Build Header
    var headerMount = document.getElementById('ka-header-mount');
    if (headerMount) {
      var showHubBack = !site.isHub || pageId === 'showcase';
      var backLinkHtml = showHubBack
        ? '<a class="ka-hub-back" id="ka-nav-hub-back" href="' + esc(hubUrl) + '" title="返回 Knowledge Atlas 知識首頁">' +
            '<span aria-hidden="true">←</span>' +
            '<span class="ka-hub-back__label">知識首頁</span>' +
          '</a>'
        : '';

      var breadcrumbLabel = currentPage
        ? currentPage.shortTitle || currentPage.title
        : pageId === 'showcase'
        ? '共通元件展間'
        : '';

      var breadcrumbHtml = '';
      if (breadcrumbLabel && pageId !== 'home') {
        breadcrumbHtml =
          '<nav class="ka-breadcrumb" aria-label="麵包屑導覽">' +
            '<span aria-hidden="true">/</span>' +
            '<span class="ka-breadcrumb__current">' + esc(breadcrumbLabel) + '</span>' +
          '</nav>';
      }

      var useInlineNav = pages.length > 0 && site.navMode !== 'dropdown' && pages.length <= 5;
      var inlineNavHtml = '';
      if (useInlineNav) {
        inlineNavHtml =
          '<nav class="ka-header__nav" aria-label="站內頁面導覽">' +
            pages.map(function (p) {
              var cls = 'ka-nav-link' + (p.id === pageId ? ' is-active' : '');
              return '<a class="' + cls + '" href="' + esc(resolveRel(basePath, p.path)) + '">' + esc(p.shortTitle || p.title) + '</a>';
            }).join('') +
          '</nav>';
      }

      var pageSelectHtml = '';
      if (!useInlineNav && pages.length > 1) {
        pageSelectHtml =
          '<select class="ka-select ka-select--page" id="ka-page-select" aria-label="切換站內主題">' +
            pages.map(function (p) {
              var selected = p.id === pageId ? ' selected' : '';
              return '<option value="' + esc(resolveRel(basePath, p.path)) + '"' + selected + '>' + esc(p.title || p.shortTitle) + '</option>';
            }).join('') +
          '</select>';
      }

      var repoOptionsHtml =
        '<option value="' + esc(hubUrl) + '"' + (site.isHub && pageId !== 'showcase' ? ' selected' : '') + '>🏠 Knowledge Atlas（知識首頁）</option>' +
        '<option value="' + esc(showcaseUrl) + '"' + (site.isHub && pageId === 'showcase' ? ' selected' : '') + '>🧩 共通元件展間</option>' +
        repos.map(function (r) {
          var targetUrl = resolveSiteUrl(r.url);
          var selected = !site.isHub && site.id === r.id ? ' selected' : '';
          return '<option value="' + esc(targetUrl) + '"' + selected + '>' + esc(r.title) + '（' + esc(r.zhTitle) + '）</option>';
        }).join('');

      var repoSelectHtml =
        '<select class="ka-select ka-select--repo" id="ka-repo-select" aria-label="跨知識庫切換">' +
          repoOptionsHtml +
        '</select>';

      var themeBtnHtml =
        '<button type="button" class="ka-theme-btn" id="ka-theme-toggle" data-ka-theme-toggle aria-label="切換淺色或深色模式">' +
          '<span data-ka-theme-icon aria-hidden="true">' + (getTheme() === 'dark' ? getSunIcon() : getMoonIcon()) + '</span>' +
          '<span class="ka-theme-btn__label">' + (getTheme() === 'dark' ? '淺色' : '深色') + '</span>' +
        '</button>';

      var ghLinkHtml =
        '<a class="ka-repo-link" id="ka-nav-github" href="' + esc(repoUrl) + '" target="_blank" rel="noopener noreferrer" aria-label="開啟 GitHub Repository">' +
          getGithubIcon() +
          '<span class="ka-repo-link__label">GitHub</span>' +
        '</a>';

      var drawerPagesHtml = '';
      if (pages.length > 0) {
        drawerPagesHtml =
          '<div>' +
            '<div class="ka-drawer__section-label">本知識庫頁面</div>' +
            '<div class="ka-drawer__links">' +
              pages.map(function (p) {
                var cls = 'ka-nav-link' + (p.id === pageId ? ' is-active' : '');
                return '<a class="' + cls + '" href="' + esc(resolveRel(basePath, p.path)) + '">' + esc(p.title || p.shortTitle) + '</a>';
              }).join('') +
            '</div>' +
          '</div>';
      }

      headerMount.innerHTML =
        '<header class="ka-header">' +
          '<div class="ka-container ka-header__inner">' +
            '<div class="ka-header__left">' +
              backLinkHtml +
              '<a class="ka-brand" id="ka-nav-brand" href="' + esc(homeUrl) + '">' +
                '<span class="ka-brand__mark" aria-hidden="true">' + getBrandIcon() + '</span>' +
                '<span class="ka-brand__text">' + esc(site.title || 'Knowledge Atlas') + '</span>' +
              '</a>' +
              breadcrumbHtml +
            '</div>' +
            inlineNavHtml +
            '<div class="ka-header__right">' +
              pageSelectHtml +
              repoSelectHtml +
              themeBtnHtml +
              ghLinkHtml +
              '<button type="button" class="ka-menu-btn" id="ka-mobile-menu-btn" aria-expanded="false" aria-controls="ka-mobile-drawer" aria-label="開啟導覽選單">' +
                getMenuIcon() +
              '</button>' +
            '</div>' +
          '</div>' +
        '</header>' +
        '<div class="ka-drawer" id="ka-mobile-drawer" hidden>' +
          '<div class="ka-container ka-drawer__inner">' +
            drawerPagesHtml +
            '<div class="ka-drawer__controls">' +
              '<div class="ka-drawer__section-label">跨知識庫切換</div>' +
              '<select class="ka-select" id="ka-drawer-repo-select" aria-label="切換其他知識庫">' + repoOptionsHtml + '</select>' +
              '<div style="display:flex;gap:0.5rem;flex-wrap:wrap;">' +
                (showHubBack ? '<a class="ka-btn ka-btn--sm" href="' + esc(hubUrl) + '">← 返回知識首頁</a>' : '') +
                '<a class="ka-btn ka-btn--sm" href="' + esc(repoUrl) + '" target="_blank" rel="noopener noreferrer">GitHub 原始碼</a>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>';

      // Bind Header & Drawer interactions
      var pageSelectEl = document.getElementById('ka-page-select');
      if (pageSelectEl) {
        pageSelectEl.addEventListener('change', function () {
          if (pageSelectEl.value) root.location.href = pageSelectEl.value;
        });
      }

      ['ka-repo-select', 'ka-drawer-repo-select'].forEach(function (selId) {
        var sel = document.getElementById(selId);
        if (sel) {
          sel.addEventListener('change', function () {
            if (sel.value) root.location.href = sel.value;
          });
        }
      });

      var themeBtn = document.getElementById('ka-theme-toggle');
      if (themeBtn) {
        themeBtn.addEventListener('click', function () {
          toggleTheme();
        });
      }

      var menuBtn = document.getElementById('ka-mobile-menu-btn');
      var drawer = document.getElementById('ka-mobile-drawer');
      if (menuBtn && drawer) {
        menuBtn.addEventListener('click', function () {
          var isOpen = !drawer.hidden;
          drawer.hidden = isOpen;
          menuBtn.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
        });
      }
      updateThemeButtons();
    }

    // Build Pager
    var pagerMount = document.getElementById('ka-pager-mount');
    if (pagerMount && site.showPager !== false && pages.length > 1 && currentIdx !== -1) {
      var prevPage = currentIdx > 0 ? pages[currentIdx - 1] : null;
      var nextPage = currentIdx < pages.length - 1 ? pages[currentIdx + 1] : null;
      if (prevPage || nextPage) {
        var prevHtml = prevPage
          ? '<a class="ka-pager__link ka-pager__link--prev" href="' + esc(resolveRel(basePath, prevPage.path)) + '">' +
              '<span class="ka-pager__dir">← 上一頁</span>' +
              '<span class="ka-pager__title">' + esc(prevPage.title || prevPage.shortTitle) + '</span>' +
            '</a>'
          : '';
        var nextHtml = nextPage
          ? '<a class="ka-pager__link ka-pager__link--next" href="' + esc(resolveRel(basePath, nextPage.path)) + '">' +
              '<span class="ka-pager__dir">下一頁 →</span>' +
              '<span class="ka-pager__title">' + esc(nextPage.title || nextPage.shortTitle) + '</span>' +
            '</a>'
          : '';
        pagerMount.innerHTML =
          '<nav class="ka-container ka-pager" aria-label="章節上下頁切換">' +
            prevHtml +
            nextHtml +
          '</nav>';
      }
    }

    // Build Footer
    var footerMount = document.getElementById('ka-footer-mount');
    if (footerMount) {
      var footerDesc = site.isHub
        ? esc(hub.tagline || '個人靜態互動知識圖譜')
        : esc(site.zhTitle || 'Knowledge Atlas 成員知識庫');
      footerMount.innerHTML =
        '<footer class="ka-footer">' +
          '<div class="ka-container ka-footer__inner">' +
            '<div>' +
              '<strong>' + esc(site.title || 'Knowledge Atlas') + '</strong> — ' + footerDesc +
            '</div>' +
            '<div class="ka-footer__links">' +
              '<a href="' + esc(hubUrl) + '">Knowledge Atlas 首頁</a>' +
              '<a href="' + esc(showcaseUrl) + '">共通元件展間</a>' +
              '<a href="' + esc(repoUrl) + '" target="_blank" rel="noopener noreferrer">GitHub 原始碼</a>' +
            '</div>' +
          '</div>' +
        '</footer>';
    }

    recordVisit(site, pageId);
  }

  /* ========================================================================
     Declarative Behaviors: ScrollSpy, Tabs, Copy Buttons
     ======================================================================== */
  function initScrollSpy() {
    var tocEls = document.querySelectorAll('[data-ka-toc]');
    for (var t = 0; t < tocEls.length; t++) {
      (function (toc) {
        var links = Array.prototype.slice.call(toc.querySelectorAll('a[href^="#"]'));
        if (links.length === 0) return;

        var items = links
          .map(function (link) {
            var id = link.getAttribute('href').slice(1);
            var target = id ? document.getElementById(id) : null;
            return target ? { link: link, target: target } : null;
          })
          .filter(Boolean);

        if (items.length === 0) return;

        function setActive(activeLink) {
          for (var i = 0; i < items.length; i++) {
            items[i].link.classList.toggle('is-active', items[i].link === activeLink);
          }
        }

        if ('IntersectionObserver' in root) {
          var visibleSet = new Map();
          var observer = new IntersectionObserver(
            function (entries) {
              for (var i = 0; i < entries.length; i++) {
                var e = entries[i];
                visibleSet.set(e.target, e.isIntersecting);
              }
              var picked = null;
              for (var j = 0; j < items.length; j++) {
                if (visibleSet.get(items[j].target)) {
                  picked = items[j].link;
                  break;
                }
              }
              if (picked) {
                setActive(picked);
              } else {
                // Fallback to closest section above viewport threshold
                var scrollPos = root.scrollY + 150;
                var candidate = items[0].link;
                for (var k = 0; k < items.length; k++) {
                  if (items[k].target.offsetTop <= scrollPos) {
                    candidate = items[k].link;
                  }
                }
                setActive(candidate);
              }
            },
            { rootMargin: '-18% 0px -64% 0px', threshold: [0, 0.25] }
          );

          for (var i = 0; i < items.length; i++) {
            observer.observe(items[i].target);
          }
        } else {
          root.addEventListener(
            'scroll',
            function () {
              var scrollPos = root.scrollY + 150;
              var active = items[0].link;
              for (var k = 0; k < items.length; k++) {
                if (items[k].target.offsetTop <= scrollPos) active = items[k].link;
              }
              setActive(active);
            },
            { passive: true }
          );
        }
      })(tocEls[t]);
    }
  }

  function initTabs() {
    var tabGroups = document.querySelectorAll('[data-ka-tabs]');
    for (var g = 0; g < tabGroups.length; g++) {
      (function (group) {
        var btns = Array.prototype.slice.call(group.querySelectorAll('[data-ka-tab]'));
        if (btns.length === 0) return;

        function findPanel(btn) {
          var controls = btn.getAttribute('aria-controls');
          if (controls) return document.getElementById(controls);
          var targetSel = btn.dataset.kaTabTarget;
          if (targetSel) return document.querySelector(targetSel);
          var key = btn.dataset.kaTab;
          if (!key) return null;
          var scope = group.parentElement || document;
          return scope.querySelector('[data-ka-tab-panel="' + key + '"]') || document.getElementById(key);
        }

        function activate(activeBtn, emitEvent) {
          for (var i = 0; i < btns.length; i++) {
            var b = btns[i];
            var isMatch = b === activeBtn;
            b.classList.toggle('is-active', isMatch);
            b.setAttribute('aria-selected', isMatch ? 'true' : 'false');
            var panel = findPanel(b);
            if (panel) {
              panel.hidden = !isMatch;
            }
          }
          if (emitEvent) {
            group.dispatchEvent(
              new CustomEvent('ka:tabchange', {
                bubbles: true,
                detail: { tab: activeBtn.dataset.kaTab }
              })
            );
          }
        }

        for (var i = 0; i < btns.length; i++) {
          (function (btn) {
            btn.addEventListener('click', function () {
              activate(btn, true);
            });
          })(btns[i]);
        }

        var initial = group.querySelector('[data-ka-tab].is-active') || btns[0];
        if (initial) activate(initial, false);
      })(tabGroups[g]);
    }
  }

  function copyTextToClipboard(text, btn) {
    function showDone() {
      if (!btn) return;
      var orig = btn.dataset.kaOrigLabel || btn.textContent;
      btn.dataset.kaOrigLabel = orig;
      btn.textContent = '已複製 ✓';
      clearTimeout(btn._kaCopyTimer);
      btn._kaCopyTimer = setTimeout(function () {
        btn.textContent = orig;
      }, 1600);
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showDone).catch(fallbackCopy);
    } else {
      fallbackCopy();
    }

    function fallbackCopy() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        showDone();
      } catch (e) {}
      document.body.removeChild(ta);
    }
  }

  function initCopyButtons() {
    var codePanels = document.querySelectorAll('.ka-code[data-ka-copy]');
    for (var i = 0; i < codePanels.length; i++) {
      (function (panel) {
        var bar = panel.querySelector('.ka-code__bar');
        var btn = panel.querySelector('.ka-code__copy');
        if (!btn) {
          if (!bar) {
            bar = document.createElement('div');
            bar.className = 'ka-code__bar';
            var title = panel.getAttribute('data-ka-copy-title') || 'Code';
            bar.innerHTML = '<span class="ka-code__title">' + esc(title) + '</span>';
            panel.insertBefore(bar, panel.firstChild);
          }
          btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'ka-code__copy';
          btn.textContent = '複製程式碼';
          bar.appendChild(btn);
        }
        if (btn.dataset.kaBound === '1') return;
        btn.dataset.kaBound = '1';
        btn.addEventListener('click', function () {
          var targetId = btn.dataset.kaCopyTarget;
          var codeEl = targetId
            ? document.getElementById(targetId)
            : panel.querySelector('pre code') || panel.querySelector('pre');
          if (!codeEl) return;
          copyTextToClipboard(codeEl.textContent || '', btn);
        });
      })(codePanels[i]);
    }

    // Standalone buttons with data-ka-copy-target
    var standalone = document.querySelectorAll('[data-ka-copy-target]');
    for (var j = 0; j < standalone.length; j++) {
      (function (btn) {
        if (btn.dataset.kaBound === '1') return;
        btn.dataset.kaBound = '1';
        btn.addEventListener('click', function () {
          var target = document.getElementById(btn.dataset.kaCopyTarget);
          if (!target) return;
          copyTextToClipboard(target.textContent || '', btn);
        });
      })(standalone[j]);
    }
  }

  /* ========================================================================
     Playback Controller API: KA.createPlaybackController(opts)
     ======================================================================== */
  function createPlaybackController(opts) {
    var cfg = opts || {};
    var container = typeof cfg.container === 'string' ? document.querySelector(cfg.container) : cfg.container;
    var stepCount = Math.max(1, Number(cfg.stepCount) || 1);
    var intervalMs = Number(cfg.intervalMs) || 2800;
    var speeds = Array.isArray(cfg.speeds) && cfg.speeds.length > 0 ? cfg.speeds : [0.75, 1, 1.5];
    var playLabel = cfg.playLabel || '▶ 自動播放';
    var pauseLabel = cfg.pauseLabel || '⏸ 暫停播放';
    var onStep = typeof cfg.onStep === 'function' ? cfg.onStep : function () {};

    var currentIndex = 0;
    var isPlaying = false;
    var speed = Number(cfg.initialSpeed) || 1;
    var timerId = null;

    function resolveEl(ref, fallbackAttr) {
      if (typeof ref === 'string') return document.querySelector(ref);
      if (ref) return ref;
      if (container && fallbackAttr) return container.querySelector('[' + fallbackAttr + ']');
      return null;
    }

    // Auto-build .ka-playback markup when container is empty
    if (container && container.children.length === 0) {
      container.classList.add('ka-playback');
      container.innerHTML =
        '<div class="ka-playback__actions">' +
          '<button type="button" class="ka-btn ka-btn--primary ka-btn--sm" data-ka-play>' + esc(playLabel) + '</button>' +
          '<button type="button" class="ka-btn ka-btn--sm" data-ka-prev>← 上一步</button>' +
          '<button type="button" class="ka-btn ka-btn--sm" data-ka-next>下一步 →</button>' +
          '<button type="button" class="ka-btn ka-btn--sm" data-ka-reset>↺ 重設</button>' +
        '</div>' +
        '<div class="ka-playback__meta">' +
          '<div class="ka-playback__dots" data-ka-dots aria-label="步驟進度"></div>' +
          '<div class="ka-speed-group" role="group" aria-label="播放速度">' +
            speeds.map(function (s) {
              var cls = 'ka-speed-btn' + (s === speed ? ' is-active' : '');
              return '<button type="button" class="' + cls + '" data-ka-speed="' + s + '">' + s + 'x</button>';
            }).join('') +
          '</div>' +
        '</div>';
    }

    var playBtn = resolveEl(cfg.playBtn, 'data-ka-play');
    var prevBtn = resolveEl(cfg.prevBtn, 'data-ka-prev');
    var nextBtn = resolveEl(cfg.nextBtn, 'data-ka-next');
    var resetBtn = resolveEl(cfg.resetBtn, 'data-ka-reset');
    var dotsContainer = resolveEl(cfg.dotsContainer, 'data-ka-dots');
    var speedBtns = cfg.speedButtons
      ? Array.prototype.slice.call(
          typeof cfg.speedButtons === 'string'
            ? document.querySelectorAll(cfg.speedButtons)
            : cfg.speedButtons
        )
      : container
      ? Array.prototype.slice.call(container.querySelectorAll('[data-ka-speed]'))
      : [];

    function syncUI() {
      if (playBtn) {
        playBtn.textContent = isPlaying ? pauseLabel : playLabel;
      }
      if (prevBtn) {
        prevBtn.disabled = currentIndex <= 0;
      }
      if (nextBtn) {
        nextBtn.disabled = currentIndex >= stepCount - 1;
      }
      if (dotsContainer) {
        var dotsHtml = '';
        for (var i = 0; i < stepCount; i++) {
          var cls = 'ka-step-dot';
          if (i === currentIndex) cls += ' is-active';
          else if (i < currentIndex) cls += ' is-done';
          dotsHtml +=
            '<button type="button" class="' + cls + '" data-ka-step-dot="' + i + '" aria-label="跳至第 ' + (i + 1) + ' 步"></button>';
        }
        dotsContainer.innerHTML = dotsHtml;
        var dotNodes = dotsContainer.querySelectorAll('[data-ka-step-dot]');
        for (var d = 0; d < dotNodes.length; d++) {
          (function (dot) {
            dot.addEventListener('click', function () {
              pause();
              goTo(parseInt(dot.getAttribute('data-ka-step-dot'), 10), 'dot');
            });
          })(dotNodes[d]);
        }
      }
      for (var s = 0; s < speedBtns.length; s++) {
        var b = speedBtns[s];
        var val = parseFloat(b.getAttribute('data-ka-speed') || b.dataset.speed);
        b.classList.toggle('is-active', val === speed);
      }
    }

    function clearTimer() {
      if (timerId) {
        clearTimeout(timerId);
        timerId = null;
      }
    }

    function scheduleNext() {
      clearTimer();
      if (!isPlaying) return;
      var delay = Math.round(intervalMs / speed);
      timerId = setTimeout(function () {
        if (currentIndex < stepCount - 1) {
          goTo(currentIndex + 1, 'auto');
          scheduleNext();
        } else {
          pause();
        }
      }, delay);
    }

    function goTo(idx, reason) {
      var clamped = Math.max(0, Math.min(stepCount - 1, Number(idx) || 0));
      currentIndex = clamped;
      syncUI();
      onStep(currentIndex, {
        speed: speed,
        isPlaying: isPlaying,
        stepCount: stepCount,
        reason: reason || 'manual'
      });
    }

    function play() {
      if (isPlaying) return;
      if (currentIndex >= stepCount - 1) {
        currentIndex = 0;
        syncUI();
        onStep(currentIndex, { speed: speed, isPlaying: true, stepCount: stepCount, reason: 'restart' });
      }
      isPlaying = true;
      syncUI();
      scheduleNext();
    }

    function pause() {
      isPlaying = false;
      clearTimer();
      syncUI();
    }

    function toggle() {
      if (isPlaying) pause();
      else play();
    }

    function next() {
      pause();
      if (currentIndex < stepCount - 1) goTo(currentIndex + 1, 'next');
    }

    function prev() {
      pause();
      if (currentIndex > 0) goTo(currentIndex - 1, 'prev');
    }

    function reset() {
      pause();
      goTo(0, 'reset');
    }

    function setStepCount(newCount, resetToZero) {
      pause();
      stepCount = Math.max(1, Number(newCount) || 1);
      if (resetToZero !== false || currentIndex >= stepCount) {
        currentIndex = 0;
      }
      goTo(currentIndex, 'scenario');
    }

    function setSpeed(nextSpeed) {
      var parsed = parseFloat(nextSpeed);
      if (!parsed || parsed <= 0) return;
      speed = parsed;
      syncUI();
      if (isPlaying) scheduleNext();
    }

    function onPlayClick() { toggle(); }
    function onPrevClick() { prev(); }
    function onNextClick() { next(); }
    function onResetClick() { reset(); }

    if (playBtn) playBtn.addEventListener('click', onPlayClick);
    if (prevBtn) prevBtn.addEventListener('click', onPrevClick);
    if (nextBtn) nextBtn.addEventListener('click', onNextClick);
    if (resetBtn) resetBtn.addEventListener('click', onResetClick);

    var speedListeners = [];
    for (var s = 0; s < speedBtns.length; s++) {
      (function (btn) {
        function handler() {
          var v = parseFloat(btn.getAttribute('data-ka-speed') || btn.dataset.speed);
          setSpeed(v);
        }
        btn.addEventListener('click', handler);
        speedListeners.push({ btn: btn, handler: handler });
      })(speedBtns[s]);
    }

    if (cfg.autoInit !== false) {
      goTo(0, 'init');
    } else {
      syncUI();
    }

    return {
      play: play,
      pause: pause,
      toggle: toggle,
      next: next,
      prev: prev,
      reset: reset,
      goTo: goTo,
      setStepCount: setStepCount,
      setSpeed: setSpeed,
      getState: function () {
        return { currentIndex: currentIndex, stepCount: stepCount, isPlaying: isPlaying, speed: speed };
      },
      destroy: function () {
        pause();
        if (playBtn) playBtn.removeEventListener('click', onPlayClick);
        if (prevBtn) prevBtn.removeEventListener('click', onPrevClick);
        if (nextBtn) nextBtn.removeEventListener('click', onNextClick);
        if (resetBtn) resetBtn.removeEventListener('click', onResetClick);
        for (var i = 0; i < speedListeners.length; i++) {
          speedListeners[i].btn.removeEventListener('click', speedListeners[i].handler);
        }
      }
    };
  }

  /* ========================================================================
     Initialization & Public API
     ======================================================================== */
  function init() {
    if (initialized) return;
    initialized = true;
    setTheme(getTheme(), false);
    renderShell();
    initScrollSpy();
    initTabs();
    initCopyButtons();
  }

  root.KA = {
    version: '1.0.0',
    init: init,
    getTheme: getTheme,
    setTheme: setTheme,
    toggleTheme: toggleTheme,
    setAccent: setAccent,
    getPalette: getPalette,
    setupHiDPICanvas: setupHiDPICanvas,
    getRecentVisits: getRecentVisits,
    clearRecentVisits: clearRecentVisits,
    createPlaybackController: createPlaybackController,
    initTabs: initTabs,
    initCopyButtons: initCopyButtons,
    resolveSiteUrl: resolveSiteUrl
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
