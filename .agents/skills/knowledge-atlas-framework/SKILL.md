---
name: knowledge-atlas-framework
description: Build, extend, or migrate Knowledge Atlas static interactive knowledge pages and member repositories for beexify (beexify.github.io and its knowledge sub-sites such as design-patterns-guide, investment-guide, containers-guide, k8s-guide, terraform-guide). Apply when creating new knowledge repos, adding interactive visual guide topics, updating the central hub or showcase, or promoting shared UI components/tokens. Do NOT apply automatically to unrelated web apps, product landing pages, or work projects; if intent is ambiguous, ask the user before applying the Knowledge Atlas shell.
---
# Knowledge Atlas Unified Static Framework (`framework/v1`)

Knowledge Atlas 是 `beexify` 的純靜態、零建置、同源跨 Repo 互動知識生態系（總站：`https://beexify.github.io/`，展間：`https://beexify.github.io/showcase/`）。全站不可違背紅線見總站 [`AGENTS.md`](../../../AGENTS.md)。

## 1. 單一真相來源（動手前必查）

本 Skill 僅保留作業流程、版型細則與三層決策，不重複抄錄完整 Token 數值表或元件清冊。異動樣式、色票或版型前，請直接查閱以下檔案：

- **完整 `--ka-*` 色票與 Design Tokens 規格**：[`DESIGN.md`](../../../DESIGN.md) 與 [`framework/v1/framework.css`](../../../framework/v1/framework.css)（`@layer ka.tokens`）
- **`.ka-*` 共通元件清冊、`window.KA` API 與核准按需 CDN**：[`framework/v1/COMPONENTS.md`](../../../framework/v1/COMPONENTS.md) 與 [`showcase/index.html`](../../../showcase/index.html)
- **全站目錄註冊表**：[`framework/v1/registry.js`](../../../framework/v1/registry.js)

---

## 2. 精準觸發邊界

- **自動套用**：操作含 `AGENTS.md` 或引入 `framework/v1` 的 `beexify` 個人知識庫 Repo，或使用者明確要求新建個人知識圖解靜態站。
- **不應誤觸**：與個人知識圖譜無關的產品頁、一般工具網站或外部專案；界線模糊時先確認。

---

## 3. 架構與版型細則

1. **單欄 Hero 版型**：不放右側統計／架構資訊卡；知識庫目錄首頁採 `.ka-hero.ka-hero--center`，含全寬公式橫幅或控制列的主題內頁採左對齊 `.ka-hero`。
2. **領域主色與 CSS 覆寫**：透過 `<html data-ka-accent="...">` 與 `site.config.js` 的 `accent` 選用 `DESIGN.md` 6 組標準主色之一；子站未分層 CSS 置於 `framework.css` 之後即可自然覆寫，禁止濫用 `!important` 或裸元素重設。
3. **0 第三方耦合**：框架不綁定外部套件樣式；僅按頁按需引入核准鎖版 CDN（`highlight.js`、`KaTeX`、`Chart.js`，實作規則見 [`COMPONENTS.md`](../../../framework/v1/COMPONENTS.md)）。

---

## 4. 三層元件與 Token 決策流程

- **Tier 1（優先）**：查閱 `COMPONENTS.md` 與 `DESIGN.md`，直接使用既有 `.ka-*` 元件、`--ka-*` Token 與 `window.KA` API。
- **Tier 2（跨 `>= 2` 領域通用元件或新 Token）**：直接實作進 [`framework/v1/framework.css`](../../../framework/v1/framework.css)（`@layer ka.tokens` / `@layer ka.components`）與 [`framework/v1/ka.js`](../../../framework/v1/ka.js) → 補齊 [`showcase/index.html`](../../../showcase/index.html)（元件範例或 `#cat-tokens`）→ 更新 [`DESIGN.md`](../../../DESIGN.md)（Token）與／或 [`COMPONENTS.md`](../../../framework/v1/COMPONENTS.md)（元件／API）→ 若新增核心 Token 群組，更新 [`scripts/validate.mjs`](../../../scripts/validate.mjs) 斷言 → 驗證通過。（本 `SKILL.md` 僅於架構原則或流程變更時更新。）
- **Tier 3（單一主題專屬模擬器／畫布）**：寫於主題獨立 `styles.css` / `simulator.js`，外框置於 `.ka-card` / `.ka-stage`，播放控制列優先接入 `KA.createPlaybackController()`，使用領域前綴不污染 `.ka-*`，色彩必讀 `--ka-*` Token 與 `KA.getPalette()`（並監聽 `ka:themechange` 重繪）。

---

## 5. 子 Repo 引入契約與新建 Repo 上架 SOP

1. **標準引入順序**：防閃爍 `localStorage('ka-theme')` inline `<script>` → 字體 → `framework/v1/framework.css` →（可選）領域 CSS；`<body>` 含 `#ka-header-mount`、`<main>`、`#ka-pager-mount`、`#ka-footer-mount` 與 `data-ka-base` / `data-ka-page`；腳本依序載入 `site.config.js` → `registry.js` → `ka.js`（完整 HTML 範例與 `site.config.js` 規格見 [`COMPONENTS.md`](../../../framework/v1/COMPONENTS.md)）。
2. **新建 Repo 上架 SOP**：
   - 複製 `templates/repo-starter/` 至新 Repo 目錄。
   - 設定 `data-ka-accent`、`site.config.js` 與該 Repo 的精簡 `AGENTS.md`（僅留局部差異與新增主題 SOP）。
   - 更新 [`framework/v1/registry.js`](../../../framework/v1/registry.js) 的 `repos[]`。
   - 執行 `node scripts/validate.mjs`（含零硬編碼色碼掃描），並於 `node scripts/preview.mjs` 實測淺／深色與桌機（`1280px`）／手機（`390px`）寬度。
   - 推送至 GitHub 後啟用 GitHub Pages（`main` `/ (root)`）。
