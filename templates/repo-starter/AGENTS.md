# AGENTS.md — Knowledge Atlas 知識庫規範

本 Repo 已接入 **Knowledge Atlas 統一靜態知識頁框架（`framework/v1`）**（`https://beexify.github.io/`）。

## AI 開發與擴充強制規則

1. **三層元件決策順序**：
   - **Tier 1（優先）**：凡結構、卡片、表格、公式橫幅、Callout、按鈕、分頁、滑桿、播放控制列、Sticky TOC 與程式碼複製面板，一律直接使用 `.ka-*` 共通元件與 `window.KA` API（參閱 `https://beexify.github.io/framework/v1/COMPONENTS.md`）。
   - **Tier 2（跨領域通用新元件）**：若環境有掛載 `beexify/beexify.github.io`，升級收編進 `framework/v1/`；若未掛載，先以本 Repo 專屬前綴實作並加註 `/* TODO(ka-tier2): 待收編至 framework/v1/ */`，交付時附上待收編補丁清單。
   - **Tier 3（局部領域模擬器）**：專屬動畫舞台或數學模擬器寫於主題獨立 `styles.css` / `simulator.js`，不污染 `.ka-*` 命名空間，且色彩必讀 `--ka-*` Token 與 `KA.getPalette()`（同時支援淺色與深色模式）。
2. **嚴格全站統一外殼**：不自訂 Header 客製按鈕或插槽；領域設定放頁面內文控制列。
3. **新增主題頁 SOP**：
   - 複製 `topics/_template/index.html` 至 `topics/<slug>/index.html`，將 `<body data-ka-base="../.." data-ka-page="<slug>">` 更新為該主題 ID。
   - 於 `site.config.js` 的 `window.KA_SITE.pages` 註冊新頁面，頂部導覽、手機抽屜與底部上下頁切換即會自動同步。
   - 同步確認 `https://github.com/beexify/beexify.github.io` 的 `framework/v1/registry.js` 中本 Repo 的 `topicCount` 與 `updatedAt`。
