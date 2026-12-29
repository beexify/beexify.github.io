---
name: knowledge-atlas-framework
description: Build or extend Knowledge Atlas static interactive knowledge pages and shared framework/v1 components/tokens for beexify (beexify.github.io and existing member sub-sites such as design-patterns-guide, investment-guide, containers-guide, k8s-guide, terraform-guide). Apply when adding or updating interactive visual guide topics, updating the central hub or showcase, or promoting shared UI components/tokens. For creating and onboarding a brand-new Knowledge Atlas repository, use knowledge-atlas-new-repo instead. Do NOT apply automatically to unrelated web apps, product landing pages, or work projects; if intent is ambiguous, ask the user before applying the Knowledge Atlas shell.
---
# Knowledge Atlas Unified Static Framework (`framework/v1`)

Knowledge Atlas 是 `beexify` 的純靜態、零建置、同源跨 Repo 互動知識生態系（總站：`https://beexify.github.io/`，展間：`https://beexify.github.io/showcase/`）。本 Skill 專注於跨 Repo **作業流程（SOP / Runbooks）**；靜態紅線與規格字典請直接查閱以下單一真相來源，不在此重複抄錄。

## 1. 單一真相來源（動手前必查）

- **全站不可違背紅線**：[`AGENTS.md`](../../../AGENTS.md)
- **目標子 Repo 局部設定**：`<sub-repo>/AGENTS.md`（主色、頁面路徑、資料驅動檔、Tier 3 橋接與領域特例）
- **完整 `--ka-*` 色票、版型與 Design Tokens 規格**：[`DESIGN.md`](../../../DESIGN.md) 與 [`framework/v1/framework.css`](../../../framework/v1/framework.css)（`@layer ka.tokens`）
- **HTML 引入契約、`site.config.js`、20 項 `.ka-*` 元件、`window.KA` API 與核准按需 CDN**：[`framework/v1/COMPONENTS.md`](../../../framework/v1/COMPONENTS.md) 與 [`showcase/index.html`](../../../showcase/index.html)
- **全站目錄註冊表**：[`framework/v1/registry.js`](../../../framework/v1/registry.js)

---

## 2. 流程 A：新增／擴充知識主題頁 SOP

1. **讀取目標子 Repo 局部設定**：確認該 Repo 的 `AGENTS.md`（`data-ka-accent`、範本與頁面目錄、必載領域 CSS/JS、資料註冊檔與額外產物如 `manifests/` 或 `metrics`）。
2. **建立頁面並對齊引入契約**：依目標 Repo 範本（或 [`COMPONENTS.md`](../../../framework/v1/COMPONENTS.md) 標準 HTML 引入契約）建立主題頁，設定正確的 `<html lang="zh-Hant" data-ka-accent="...">` 與 `<body data-ka-base="..." data-ka-page="<slug>">`，並遵守 [`DESIGN.md`](../../../DESIGN.md) 兩層章節編號規範（Hero 標示 `第 N 章`，`<title>` 帶 `第 N 章：`，頁內 TOC 與 Eyebrow 採 `N.1`、`N.2`…）。
3. **套用三層元件與互動規範**：優先採用 Tier 1 `.ka-*` 元件；單一主題專屬模擬器／畫布採 Tier 3（置於 `.ka-card` / `.ka-stage`、播放控制列優先接 `KA.createPlaybackController()`、所有色彩讀 `--ka-*` Token 與 `KA.getPalette()` 並監聽 `ka:themechange` 重繪）。
4. **更新目標子 Repo 註冊檔**：依該 Repo `AGENTS.md` 登記新主題（例如將 `data/topics.js` 設為 `status: 'live'`，或更新 `data/patterns.js`／`shared/topics.js`／`site.config.js`），確認目錄、導覽選單與上下頁自動同步。若在既有章節中間插入新章，須依最終順序對該 Repo 整體重新編號並同步所有受影響章節的 Hero／TOC／Eyebrow 與跨節引用。
5. **同步總站註冊表**：更新 [`framework/v1/registry.js`](../../../framework/v1/registry.js) 中該 Repo 的 `topicCount` 與 `updatedAt`。
6. **驗證與審稿**：
   - 於 `beexify.github.io` 執行 `node scripts/validate.mjs` 確認全數 `PASS`。
   - 啟動 `node scripts/preview.mjs` 實測淺色／深色模式與桌機（`1280px`）／手機（`390px`）寬度無溢位、破版或對比異常。
   - 若涉及大量長文撰寫或用語調整，可按需啟用 `content-quality-audit` Skill 校對台灣繁體中文與跨頁一致性。

---

## 3. 流程 B：Tier 1/2/3 決策與升級框架元件／調整 Tokens

- **Tier 1（優先）**：查閱 [`COMPONENTS.md`](../../../framework/v1/COMPONENTS.md) 與 [`DESIGN.md`](../../../DESIGN.md)，直接使用既有 `.ka-*` 元件、`--ka-*` Token 與 `window.KA` API。
- **Tier 2（跨 `>= 2` 領域通用元件，或新增／調整 Design Token）**：依序完成以下 5 步：
  1. 更新 [`framework/v1/framework.css`](../../../framework/v1/framework.css)（`@layer ka.tokens` / `@layer ka.components`）與（視需要）[`framework/v1/ka.js`](../../../framework/v1/ka.js)。
  2. 同步補齊 [`showcase/index.html`](../../../showcase/index.html)（對應元件展示或 `#cat-tokens` 預覽）。
  3. 同步更新 [`DESIGN.md`](../../../DESIGN.md)（Token／版型規格）與／或 [`COMPONENTS.md`](../../../framework/v1/COMPONENTS.md)（元件／`window.KA` API）。
  4. 若新增核心 Token 群組，更新 [`scripts/validate.mjs`](../../../scripts/validate.mjs) 斷言並執行 `node scripts/validate.mjs` 確認全數 `PASS`。
  5. 啟動 `node scripts/preview.mjs` 實測淺色／深色、領域主色切換、桌機（`1280px`）／手機（`390px`）寬度無異常。（本 `SKILL.md` 僅於作業流程變更時更新。）
- **Tier 3（單一主題專屬模擬器／畫布）**：寫於主題獨立 `styles.css` / `simulator.js`，使用領域前綴，色彩讀 `--ka-*` 與 `KA.getPalette()` 並監聽 `ka:themechange` 重繪。

---

> 新建與上架全新的子知識庫 Repo 請改用 [`knowledge-atlas-new-repo`](../knowledge-atlas-new-repo/SKILL.md) Skill。
