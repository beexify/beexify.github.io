# Knowledge Atlas `framework/v1` — 20 項共通元件速查手冊

所有子 Repo 在實作知識頁時，優先使用本清冊中的 **Tier 1 `.ka-*` 共通元件**與 `window.KA` API。設計 Token 完整數值與視覺規範請參閱 [`../../DESIGN.md`](../../DESIGN.md)，即時預覽與複製範例請見線上展間：`https://beexify.github.io/showcase/`。

---

## 一、標準 HTML 引入契約（1 CSS + 3 JS + 防閃爍腳本）

```html
<!DOCTYPE html>
<html lang="zh-Hant" data-ka-accent="teal">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>主題標題 · Repo 名稱</title>
  <script>try{var t=localStorage.getItem('ka-theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme:dark)').matches))document.documentElement.dataset.theme='dark';}catch(e){}</script>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link
    href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Noto+Sans+TC:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700&display=swap"
    rel="stylesheet"
  />
  <link rel="stylesheet" href="https://beexify.github.io/framework/v1/framework.css" />
  <!-- 如有 Tier 3 局部模擬器樣式，掛載於 framework.css 之後 -->
  <link rel="stylesheet" href="./styles.css" />
</head>
<body data-ka-base="." data-ka-page="home">
  <div id="ka-header-mount"></div>
  <main>...</main>
  <div id="ka-pager-mount"></div>
  <div id="ka-footer-mount"></div>

  <script src="./site.config.js"></script>
  <script src="https://beexify.github.io/framework/v1/registry.js"></script>
  <script src="https://beexify.github.io/framework/v1/ka.js"></script>
</body>
</html>
```

### `site.config.js` 規格

```js
window.KA_SITE = {
  id: 'my-knowledge-repo',          // 對應 registry.js 的 repos[].id
  title: 'My Knowledge Guide',      // 顯示於 Header 與 Footer
  zhTitle: '互動知識圖解手冊',
  accent: 'teal',                   // 'teal' | 'emerald' | 'blue' | 'amber' | 'violet' | 'rose'
  repoUrl: 'https://github.com/beexify/my-knowledge-repo',
  navMode: 'auto',                  // 'auto' | 'links' | 'dropdown'（<=5 頁橫列，>5 頁或設為 'dropdown' 時一律收合為下拉選單）
  showPager: true,                  // 是否自動渲染 #ka-pager-mount 上下頁
  pages: [
    { id: 'home', title: '總覽', shortTitle: '總覽', path: 'index.html' },
    { id: 'topic-1', title: '第 1 課', shortTitle: '01 第 1 課', path: 'topics/topic-1/index.html' }
  ]
};
```

---

## 二、20 項共通元件清冊

| # | 分類 | 元件名稱 | 核心 Class / 屬性 | `ka.js` 自動行為 |
| :-: | :--- | :--- | :--- | :--- |
| 1 | 外殼 | 統一頂部導覽列 | `#ka-header-mount`（`.ka-header`） | 「← 知識首頁」、站內導覽／下拉、跨 Repo 切換、淺色／深色切換、GitHub、手機抽屜 |
| 2 | 外殼 | 麵包屑與上下頁 | `.ka-breadcrumb`、`#ka-pager-mount` | 依 `KA_SITE.pages` 順序自動渲染上一頁／下一頁卡片 |
| 3 | 外殼 | 統一頁尾 | `#ka-footer-mount`（`.ka-footer`） | 附知識首頁、元件展間、GitHub 連結 |
| 4 | 骨架 | Hero 頁首 | `.ka-hero`（可選 `.ka-hero--center`）、`.ka-eyebrow`、`.ka-lead`、`.ka-meta-row`、`.ka-hero__actions` | 單欄左對齊（內頁）或置中編輯風（目錄首頁）頁首排版 |
| 5 | 骨架 | Sticky TOC 雙欄 | `.ka-page-layout`、`.ka-toc[data-ka-toc]`、`.ka-toc__link` | `IntersectionObserver` ScrollSpy 自動高亮當前閱讀章節 |
| 6 | 骨架 | 章節標題與格線 | `.ka-section-head`、`.ka-grid-2`、`.ka-grid-3`、`.ka-split` | 桌機多欄／手機單欄收斂 |
| 7 | 內容 | 卡片與內凹面板 | `.ka-card`、`.ka-card--interactive`、`.ka-inset` | 統一圓角、邊框、層次與懸停回饋 |
| 8 | 內容 | 公式／核心洞見橫幅 | `.ka-formula`、`.ka-formula__label` | 醒目呈現一句話結論或公式 |
| 9 | 內容 | 語意提示框 | `.ka-callout`（`--info`/`--tip`/`--ok`/`--warn`/`--danger`） | 實戰提醒、反例與邊界警示 |
| 10 | 內容 | 標籤與狀態徽章 | `.ka-tag`（`--accent`/`--ok`/`--warn`/`--danger`/`--info`） | 膠囊狀態標籤 |
| 11 | 內容 | KPI 指標卡網格 | `.ka-metric-grid`、`.ka-metric`（`__label`/`__value`/`__sub`） | 內建 `tabular-nums` 等寬對齊 |
| 12 | 內容 | 響應式比較表 | `.ka-table-wrap`、`.ka-table` | 手機橫向捲動不破版 |
| 13 | 內容 | 摺疊問答 | `.ka-accordion`（原生 `<details>` + `<summary>`） | 零 JS 展開收合 |
| 14 | 程式碼 | 程式碼複製面板 | `.ka-code[data-ka-copy]`、`__bar`、`__body` | 自動注入並綁定「複製程式碼」按鈕（支援 `.tok-*`） |
| 15 | 互動 | 按鈕與分段切換 | `.ka-btn`（`--primary`/`--ok`/`--warn`/`--danger`/`--ghost`/`--sm`）、`.ka-segmented` | 統一按鈕與選項群組 |
| 16 | 互動 | 分頁與情境選擇卡 | `.ka-tabs[data-ka-tabs]` + `[data-ka-tab]`、`.ka-scenario-tabs` | 宣告式切換對應面板與 `aria-selected` |
| 17 | 互動 | 滑桿控制組 | `.ka-control-group`、`.ka-control-head`、`.ka-control-val`、`.ka-range` | 跨瀏覽器自訂軌道滑桿 |
| 18 | 互動 | 動畫播放控制列 | `.ka-playback` + `KA.createPlaybackController(opts)` | 播放／暫停、上下步、重設、進度點、倍速切換 |
| 19 | 互動 | 互動舞台與敘事日誌 | `.ka-stage`、`.ka-legend`、`.ka-canvas-wrap`、`.ka-narrative`、`.ka-log` | 搭配 `KA.setupHiDPICanvas()` 與 `KA.getPalette()` |
| 20 | 目錄 | 篩選膠囊與搜尋列 | `.ka-filter-bar`、`.ka-filter-pills`、`.ka-filter-pill`、`.ka-search` | 總站與各知識庫目錄共用 |

---

## 三、`window.KA` JavaScript API

- `KA.getTheme()` → `'light' | 'dark'`
- `KA.setTheme(theme)` → 設定並同步 `localStorage('ka-theme')`，觸發 `ka:themechange` 事件（`e.detail = { theme, palette }`）
- `KA.toggleTheme()` → 切換淺色／深色並回傳新主題
- `KA.setAccent(accent)` → 即時切換主色（`'teal' | 'emerald' | 'blue' | 'amber' | 'violet' | 'rose'`）
- `KA.getPalette()` → 回傳當前主題下主要的 `--ka-*` 計算後色彩值（含表面、邊框、文字、主色、遮罩與格線 `backdrop` / `gridLine` / `gridAxis`、語意色及其實心前景 `okFg` / `warnFg` / `dangerFg` / `infoFg`，以及多系列圖表色票陣列 `charts`［`--ka-chart-1..6`］；不含 `--ka-header-bg` 與 `--ka-code-*`／`--ka-diff-*`；Canvas 與圖表繪圖必用）
- `KA.setupHiDPICanvas(canvas, logicalHeight)` → 自動處理 DPR 縮放，回傳 `{ ctx, width, height, dpr }`
- `KA.getRecentVisits()` / `KA.clearRecentVisits()` → 讀取或清除同源最近瀏覽紀錄
- `KA.createPlaybackController(opts)` → 傳入 `{ container, stepCount, intervalMs, speeds, playBtn, prevBtn, nextBtn, resetBtn, dotsContainer, speedButtons, onStep }`，回傳 `{ play, pause, toggle, next, prev, reset, goTo, setStepCount, setSpeed, getState, destroy }`

---

## 四、`--ka-*` CSS Tokens

完整淺色／深色色票與設計規格請見 [`../../DESIGN.md`](../../DESIGN.md)。

- **畫布與表面**：`--ka-canvas`、`--ka-surface`、`--ka-recessed`、`--ka-elevated`、`--ka-header-bg`、`--ka-backdrop`、`--ka-grid-line`、`--ka-grid-axis`
- **程式碼面板、語法高亮與差異色**：`--ka-code-bg`、`--ka-code-bar`、`--ka-code-border`、`--ka-code-ink`、`--ka-code-muted`、`--ka-code-btn-bg`、`--ka-code-btn-bg-hover`、`--ka-code-btn-border`、`--ka-tok-kw`、`--ka-tok-type`、`--ka-tok-str`、`--ka-tok-cmt`、`--ka-tok-num`、`--ka-tok-fn`、`--ka-diff-add-fg/bg`、`--ka-diff-chg-fg/bg`、`--ka-diff-del-fg/bg`、`--ka-diff-rep-fg/bg`
- **文字與邊框**：`--ka-ink`、`--ka-ink-2`、`--ka-muted`、`--ka-border`、`--ka-border-strong`
- **主色**：`--ka-accent`、`--ka-accent-hover`、`--ka-accent-soft`、`--ka-accent-border`、`--ka-accent-fg`
- **語意色**：`--ka-ok` / `--ka-warn` / `--ka-danger` / `--ka-info`（各自含 `-soft`、`-border` 與 `-fg` 變體）
- **圖表分類色票**：`--ka-chart-1`、`--ka-chart-2`、`--ka-chart-3`、`--ka-chart-4`、`--ka-chart-5`、`--ka-chart-6`
- **字體、字級與行高**：`--ka-font-sans`、`--ka-font-mono`、`--ka-text-xs/sm/md/base/lg/xl/2xl/3xl`、`--ka-leading-tight/snug/normal`
- **間距階梯（4px 基準）**：`--ka-space-1`、`--ka-space-2`、`--ka-space-3`、`--ka-space-4`、`--ka-space-5`、`--ka-space-6`、`--ka-space-8`、`--ka-space-10`、`--ka-space-12`、`--ka-space-16`
- **圓角、陰影與版面**：`--ka-radius-xs/sm/md/lg/pill`、`--ka-shadow-xs/sm/md`、`--ka-container`、`--ka-header-h`
- **動效與圖層層級**：`--ka-duration-fast/base/slow`、`--ka-ease-standard`、`--ka-z-base/sticky/drawer/header/popover/modal`
