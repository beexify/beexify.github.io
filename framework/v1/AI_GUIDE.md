# Knowledge Atlas AI 建站指南與治理規範 (`AI_GUIDE.md`)

本規範適用對象：協助建置或擴充 `beexify` 個人知識圖譜（Knowledge Atlas）任一靜態互動知識頁或知識庫 Repository 的 AI 助理與開發者。

---

## 一、核心原則（不可違背）

1. **純靜態零建置**：所有知識頁皆使用純 HTML / CSS / Vanilla JS（ES5/ES6 皆可，無需 Webpack/Vite/Tailwind CLI），確保直接透過 GitHub Pages 部署即可運作。
2. **單一分區框架 + CSS `@layer`**：子 Repo 一律引入 `https://beexify.github.io/framework/v1/framework.css`（內部採 `@layer ka.reset, ka.tokens, ka.base, ka.shell, ka.components`）。所有 Design Tokens 完整規格以總站 `DESIGN.md` 為準；子 Repo 自己的局部樣式（未分層）放在後面引入即可自然覆寫，禁止濫用 `!important`。
3. **嚴格全站統一視覺（無 Header 客製插槽）**：
   - 統一溫潤紙質淺色（`#F8F6F1`）與深灰板岩深色（`#11151B`）基底與字體系統。
   - **不可新增自訂 Header 按鈕或客製插槽**。領域偏好（例如「台股紅漲綠跌／國際制綠漲紅跌」、「程式碼語言切換」）一律放進頁面內文的控制列或 `.ka-inset` 面板中。
   - **Hero 區維持單欄簡潔版面**：不放置右側統計／架構資訊卡；知識庫目錄首頁使用 `.ka-hero.ka-hero--center` 置中平衡寬螢幕留白，含全寬公式橫幅或控制列的主題內頁使用左對齊 `.ka-hero`。
   - 僅透過 `site.config.js` 的 `accent` 與 `<html data-ka-accent="...">` 選用 6 組標準主色之一：`teal`（軟體架構）、`emerald`（投資金融）、`blue`（雲端 K8s）、`amber`（演算法／資料庫）、`violet`（AI／ML）、`rose`（資安／除錯）。
4. **0 第三方耦合邊界 + 核准按需套件**：
   - `framework.css` 本身不綁定任何外部套件樣式。
   - 需要進階語法高亮、數學公式或統計圖表時，**僅在該頁面 `<head>`/`<body>` 按需引入**以下核准鎖版 CDN 套件：
     - **程式碼語法高亮**：`highlight.js`（搭配深色主題或自訂對應 `.ka-code` 深色底；簡單片段仍可用內建 `.tok-kw` / `.tok-type` / `.tok-str` / `.tok-cmt` / `.tok-num` / `.tok-fn`）
     - **數學公式排版**：`KaTeX`（文字自動繼承 `currentColor`，天然相容淺色／深色）
     - **數據圖表**：`Chart.js`（繪製顏色必讀 `KA.getPalette()` 並監聽 `ka:themechange` 重繪）

---

## 二、三層元件決策樹（Component-First Governance）

實作任何知識頁 UI 區塊前，必先查閱 `COMPONENTS.md` 與總站 `DESIGN.md`：

1. **Tier 1：優先直接使用 `.ka-*` 共通元件**
   - 只要總站框架已有對應元件（外殼、Hero、Sticky TOC、卡片、公式橫幅、Callout、標籤、KPI、表格、摺疊問答、程式碼複製面板、按鈕、分段切換、分頁、情境卡、滑桿、播放控制列、舞台與敘事卡），**必須直接使用**，禁止手寫重複功能的基礎元件或 CSS。
2. **Tier 2：跨領域通用元件升級（雙路徑機制）**
   - 若目前沒有對應元件，先判斷：「這個 UI 模式是否具備跨 >= 2 個知識領域重複使用的通用性？」（例如：互動測驗題卡 Quiz、時間軸 Timeline、程式碼 Diff 左右對照器）。
   - **路徑 A（目前環境已掛載 `beexify/beexify.github.io`）**：
     1. 將新元件實作進 `beexify.github.io/framework/v1/framework.css`（`@layer ka.tokens` / `@layer ka.components`）與 `ka.js`。
     2. 在 `beexify.github.io/showcase/index.html` 補齊互動展示與可複製範例。
     3. 更新 `DESIGN.md` 與 `COMPONENTS.md`（僅於架構原則或流程異動時同步更新 [`.agents/skills/knowledge-atlas-framework/SKILL.md`](../../.agents/skills/knowledge-atlas-framework/SKILL.md)），執行 `node scripts/validate.mjs` 驗證。
   - **路徑 B（目前僅開啟子 Repo、未掛載總站）**：
     1. 不可卡死。先在該子 Repo 的局部 CSS/JS 中以**主題專屬前綴**實作，加上 `/* TODO(ka-tier2): 待收編至 framework/v1/ */` 註解，並嚴格讀取 `--ka-*` 變數。
     2. 交付時主動附上一份「待收編至 `beexify.github.io/framework/v1/` 的元件補丁清單」，供下次開啟總站時一併升級。
3. **Tier 3：局部領域專屬客製**
   - 僅屬於該知識主題的複雜模擬器（如 Outbox 5 節點拓撲畫布、Black-Scholes 3D 曲面、K8s Pod 排程舞台）：
     - 寫於該主題獨立的 `styles.css` 與 `simulator.js`。
     - 使用主題專屬前綴（不可使用 `.ka-*` 污染框架命名空間）。
     - 外框放在 `.ka-card` / `.ka-stage` 內，播放控制列盡可能接入 `KA.createPlaybackController()`，所有色彩必讀 `--ka-*` CSS Token 或 `KA.getPalette()`（禁止寫死亮色色碼導致深色模式文字無法辨識）。

---

## 三、新建知識 Repo 上架 SOP

1. 複製 `templates/repo-starter/` 至新 Repo 目錄（確認含 `.nojekyll`、`AGENTS.md`、`README.md`、`site.config.js`、`index.html` 與 `topics/_template/index.html`）。
2. 設定 `<html lang="zh-Hant" data-ka-accent="...">` 與 `site.config.js` 的 `id`, `title`, `zhTitle`, `accent`, `repoUrl`, `pages`。
3. 確認每個頁面（包含子目錄內頁）皆含：
   - 防閃爍 inline `<script>`
   - `https://beexify.github.io/framework/v1/framework.css`
   - 依序載入 `site.config.js` → `https://beexify.github.io/framework/v1/registry.js` → `https://beexify.github.io/framework/v1/ka.js`
4. 同步於 `beexify/beexify.github.io/framework/v1/registry.js` 的 `repos[]` 新增一筆紀錄，並執行 `node scripts/validate.mjs`。
5. 推送至 GitHub 後確認 Repo Settings → Pages 已啟用（`main` branch `/ (root)`）。
