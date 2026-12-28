# AGENTS.md — Knowledge Atlas 全站共通開發規範

本規範適用於 **Knowledge Atlas 中央總站（`beexify.github.io`）與所有掛載之子知識庫 Repo**；各子 Repo 根目錄的 `AGENTS.md` 僅記錄該 Repo 的局部差異（主色、Tier 3 前綴、特例與新增主題 SOP）。

## 全站不可違背紅線

1. **動手前必啟用 Skill 與查閱規格**：凡建置或修改頁面、樣式、元件、Token 或新建知識庫，必先啟用 `knowledge-atlas-framework` Skill（[`.agents/skills/knowledge-atlas-framework/SKILL.md`](./.agents/skills/knowledge-atlas-framework/SKILL.md)），並依任務查閱 [`DESIGN.md`](./DESIGN.md)（完整 Token／色票）與 [`framework/v1/COMPONENTS.md`](./framework/v1/COMPONENTS.md)（20 項 `.ka-*` 元件／`window.KA` API）。
2. **框架不變量**：全站純靜態零建置；[`framework/v1/framework.css`](./framework/v1/framework.css) 採單檔無 `@import` 並保留 `@layer ka.reset, ka.tokens, ka.base, ka.shell, ka.components;`；[`framework/v1/registry.js`](./framework/v1/registry.js) 為全站目錄與跨 Repo 切換之單一真相來源（不另建 `registry.json`）。
3. **統一外殼與三層元件順序**：禁止在 Header 新增自訂按鈕或插槽（領域切換放頁面內文控制列或 `.ka-inset`）；UI 開發一律遵循 **Tier 1（優先使用 `.ka-*`）→ Tier 2（跨領域通用元件／Token 直接升級進總站 `framework/v1/` 與 `showcase/`）→ Tier 3（領域專屬前綴，不污染 `.ka-*`、不寫裸元素重設）**。
4. **嚴禁硬編碼色碼**：除 `framework/v1/framework.css` 的 `@layer ka.tokens` 與 [`DESIGN.md`](./DESIGN.md) 明列之 `.ka-select` Data URI SVG 箭頭例外外，全站（含總站、`showcase/`、`templates/` 與所有子 Repo）禁止在 CSS、HTML、SVG 或 JS 中硬編碼 hex（`#...`）、`rgb()`/`rgba()`、`hsl()` 或具名色碼；所有色彩必讀 `--ka-*` Token 與 `KA.getPalette()`（並監聽 `ka:themechange` 重繪）。
5. **驗證必過**：每次提交前必於 `beexify.github.io` 執行 `node scripts/validate.mjs`（含核心 Token 斷言與所有已掛載 Repo 零硬編碼色碼自動掃描）確認全數 `PASS`，且於 `node scripts/preview.mjs` 下實測淺色／深色與桌機／手機寬度。
