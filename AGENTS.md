# AGENTS.md — Knowledge Atlas 中央總站開發規範

本 Repository 託管 **Knowledge Atlas 中央首頁**、**`/showcase/` 共通元件展間**、**`/framework/v1/` 統一靜態知識頁框架** 與 **`/templates/repo-starter/` 起手式範本**。

## 修改框架與擴充規範

1. **完整規範閱讀**：異動任何框架樣式、Design Tokens 或元件前，請先閱讀 [`DESIGN.md`](./DESIGN.md)、[`framework/v1/AI_GUIDE.md`](./framework/v1/AI_GUIDE.md) 與 [`framework/v1/COMPONENTS.md`](./framework/v1/COMPONENTS.md)。
2. **單一分區 CSS + `@layer`**：`framework/v1/framework.css` 採單檔分區設計（禁止引入 `@import`），並保留 `@layer ka.reset, ka.tokens, ka.base, ka.shell, ka.components;`。
3. **單一註冊表**：`framework/v1/registry.js` 為全站目錄與跨 Repo 切換選單的單一真相來源，切勿另建重複的 `registry.json`。
4. **Tier 2 新元件升級與 Token 變更流程**：
   - 實作進 `framework/v1/framework.css`（`@layer ka.tokens` / `@layer ka.components`）與 `framework/v1/ka.js`。
   - 補齊 `showcase/index.html` 互動範例與可複製 HTML 片段（或 `#cat-tokens` 預覽）。
   - 更新 `DESIGN.md`、`framework/v1/COMPONENTS.md`（本 Repo 的 [`.agents/skills/knowledge-atlas-framework/SKILL.md`](./.agents/skills/knowledge-atlas-framework/SKILL.md) 僅記錄原則與流程，僅於架構規範或工作流程異動時同步更新）。
5. **嚴禁硬編碼色碼**：除 `framework/v1/framework.css` 的 `@layer ka.tokens` 與 [`DESIGN.md`](./DESIGN.md) 明列之 `.ka-select` Data URI SVG 箭頭例外外，全站（含 `showcase/`、`templates/` 與各子 Repo）禁止在 CSS、HTML、SVG 或 JS 中硬編碼 hex（`#...`）、`rgb()`/`rgba()`、`hsl()` 或具名色碼；所有色彩必讀 `--ka-*` Token 與 `KA.getPalette()`。
6. **驗證必過**：每次提交前必須執行 `node scripts/validate.mjs`（含核心 Token 斷言與所有已掛載 Repo 之零硬編碼色碼自動掃描）並確認全數 `PASS`，且在 `node scripts/preview.mjs` 下實測淺色／深色與桌機／手機寬度。
