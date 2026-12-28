---
name: knowledge-atlas-framework
description: Build, extend, or migrate Knowledge Atlas static interactive knowledge pages and member repositories for beexify (beexify.github.io and its knowledge sub-sites such as design-patterns-guide, investment-guide, containers-guide, k8s-guide, terraform-guide). Apply when creating new knowledge repos, adding interactive visual guide topics, updating the central hub or showcase, or promoting shared UI components/tokens. Do NOT apply automatically to unrelated web apps, product landing pages, or work projects; if intent is ambiguous, ask the user before applying the Knowledge Atlas shell.
---
# Knowledge Atlas Unified Static Framework (`framework/v1`)

Knowledge Atlas 是 `beexify` 的純靜態、零建置、同源跨 Repo 互動知識生態系（總站：`https://beexify.github.io/`，展間：`https://beexify.github.io/showcase/`）。

## 1. 單一真相來源（動手前必查）

本 Skill 僅保留原則、邊界與流程，不重複抄錄完整 Token 數值表或元件清冊。異動樣式、色票或版型前，請直接查閱以下檔案：

- **完整 `--ka-*` 色票與 Design Tokens 規格**：[`DESIGN.md`](../../../DESIGN.md) 與 [`framework/v1/framework.css`](../../../framework/v1/framework.css)（`@layer ka.tokens`）
- **`.ka-*` 共通元件清冊與 `window.KA` API**：[`framework/v1/COMPONENTS.md`](../../../framework/v1/COMPONENTS.md) 與 [`showcase/index.html`](../../../showcase/index.html)
- **治理與三層決策詳解**：[`framework/v1/AI_GUIDE.md`](../../../framework/v1/AI_GUIDE.md)
- **全站目錄註冊表**：[`framework/v1/registry.js`](../../../framework/v1/registry.js)

若工作區未掛載 `beexify/beexify.github.io`，先透過 `gh` 讀取總站最新文件，勿憑記憶臆測 Token 或 class 名稱。

---

## 2. 精準觸發邊界

- **自動套用**：操作含 `AGENTS.md` 或引入 `framework/v1` 的 `beexify` 個人知識庫 Repo，或使用者明確要求新建個人知識圖解靜態站。
- **不應誤觸**：與個人知識圖譜無關的產品頁、一般工具網站或外部專案；界線模糊時先確認。

---

## 3. 核心架構原則

1. **純靜態零建置**：僅使用原生 HTML / CSS / Vanilla JS（不導入 Vite / Webpack / Tailwind CLI）。
2. **單一分區 CSS + `@layer`**：`framework.css` 宣告 `@layer ka.reset, ka.tokens, ka.base, ka.shell, ka.components;` 且禁止使用 `@import`；子 Repo 樣式後置即可自然覆寫，不濫用 `!important`。
3. **統一外殼與單欄 Hero**：禁止新增 Header 自訂插槽或按鈕；領域切換一律放頁面內文控制列或 `.ka-inset`。目錄首頁採 `.ka-hero.ka-hero--center`，主題內頁採左對齊 `.ka-hero`；僅透過 `<html data-ka-accent="...">` 與 `site.config.js` 的 `accent` 選用既有領域主色。
4. **優先使用既有色票 Token、嚴禁硬編碼色碼**：所有 CSS、HTML、SVG 與 JS（Canvas／圖表）色彩一律優先取用既有 `--ka-*` Token 與 `KA.getPalette()`（並監聽 `ka:themechange` 重繪），禁止寫死 hex、`rgb()`/`rgba()`、`hsl()` 或具名色碼（`DESIGN.md` 明列例外除外）。缺色票時走 Tier 2 回填總站，不可直接寫死；總站 `node scripts/validate.mjs` 會自動掃描全部已掛載 Repo。
5. **單一註冊表與 0 第三方耦合**：僅維護 `framework/v1/registry.js`（不另建 `registry.json`）；僅按頁按需引入鎖版 CDN（`highlight.js`、`KaTeX`、`Chart.js`）。

---

## 4. 三層元件與 Token 決策順序

- **Tier 1（優先）**：優先使用 `COMPONENTS.md` 既有 `.ka-*` 元件、`DESIGN.md` 既有 `--ka-*` Token 與 `window.KA` API。
- **Tier 2（跨領域通用新元件／新 Token）**：
  - **已掛載 `beexify.github.io`**：直接升級至 `framework/v1/` → 補齊 `showcase/index.html` → 更新 `DESIGN.md`、`COMPONENTS.md` 與 `scripts/validate.mjs`。
  - **未掛載總站**：先以主題專屬前綴暫寫並加註 `/* TODO(ka-tier2): 待收編至 framework/v1/ */`（仍必用 `--ka-*`），交付時附待收編補丁清單。
- **Tier 3（局部領域模擬器）**：僅屬單一主題的互動畫布／模擬器寫於主題獨立 `styles.css` / `simulator.js`，使用領域前綴不污染 `.ka-*`，色彩必讀 `--ka-*` 與 `KA.getPalette()`。

---

## 5. 子 Repo 引入契約與上架驗證 SOP

1. **標準引入順序**：防閃爍 `localStorage('ka-theme')` inline `<script>` → 字體 → `framework/v1/framework.css` →（可選）領域 CSS；`<body>` 含 `#ka-header-mount`、`<main>`、`#ka-pager-mount`、`#ka-footer-mount` 與 `data-ka-base` / `data-ka-page`；腳本依序載入 `site.config.js` → `registry.js` → `ka.js`。
2. **新建 Repo 上架**：複製 `templates/repo-starter/` → 更新 `framework/v1/registry.js` → 執行 `node scripts/validate.mjs`（含零硬編碼色碼掃描）並於 `node scripts/preview.mjs` 實測淺／深色與桌機／手機寬度 → 啟用 GitHub Pages（`main` `/ (root)`）。
3. **維護原則**：本檔不重複抄錄 Token 數值表或元件完整清單，僅於架構原則、觸發邊界或工作流程變更時才更新。
