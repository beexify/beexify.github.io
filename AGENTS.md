# AGENTS.md — Knowledge Atlas 全站共通開發規範

本規範適用於 **Knowledge Atlas 中央總站（`beexify.github.io`）與所有掛載於 `knowledge` 專案之子知識庫 Repo**；各子 Repo 根目錄的 `AGENTS.md` 僅記錄該 Repo 的局部設定與防踩雷特例，全站共通作業流程收錄於 [`knowledge-atlas-framework`](./.agents/skills/knowledge-atlas-framework/SKILL.md)（日常開發）、[`knowledge-atlas-new-repo`](./.agents/skills/knowledge-atlas-new-repo/SKILL.md)（新建子 Repo）與 [`knowledge-atlas-audit`](./.agents/skills/knowledge-atlas-audit/SKILL.md)（規則合規稽核）三支 Skill。

## 全站不可違背紅線

1. **動手前必啟用對應 Skill 與查閱規格**：凡新增／修改頁面、樣式、元件或 Token，必先啟用 `knowledge-atlas-framework` Skill；凡新建並上架子知識庫 Repo，必先啟用 `knowledge-atlas-new-repo` Skill；凡檢查是否符合規範並提出修改建議，啟用 `knowledge-atlas-audit` Skill；動手前依任務查閱 [`DESIGN.md`](./DESIGN.md)（完整 Token／色票／版型規範）與 [`framework/v1/COMPONENTS.md`](./framework/v1/COMPONENTS.md)（HTML 契約／20 項 `.ka-*` 元件／`window.KA` API）。
2. **框架不變量與 0 第三方耦合**：全站純靜態零建置；[`framework/v1/framework.css`](./framework/v1/framework.css) 採單檔無 `@import`、不綁定外部套件樣式，並保留 `@layer ka.reset, ka.tokens, ka.base, ka.shell, ka.components;`（外部套件僅依 [`COMPONENTS.md`](./framework/v1/COMPONENTS.md) 按頁按需引入核准鎖版 CDN）；[`framework/v1/registry.js`](./framework/v1/registry.js) 為全站目錄與跨 Repo 切換之單一真相來源（不另建 `registry.json`）。
3. **統一外殼與三層元件順序**：禁止在 Header 新增自訂按鈕或插槽（領域切換放頁面內文控制列或 `.ka-inset`）；UI 開發一律遵循 **Tier 1（優先使用 `.ka-*`）→ Tier 2（跨領域通用元件／Token 直接升級進總站 `framework/v1/` 與 `showcase/`）→ Tier 3（領域專屬前綴，不污染 `.ka-*`、不寫裸元素重設、不濫用 `!important`）**；全站子知識庫採兩層章節編號（第一層 `第 N 章`／`N.`，第二層 `N.1`、`N.2`…，完整細則見 [`DESIGN.md`](./DESIGN.md) 與 [`framework/v1/COMPONENTS.md`](./framework/v1/COMPONENTS.md)）。
4. **嚴禁硬編碼色碼**：除 `framework/v1/framework.css` 的 `@layer ka.tokens` 與 [`DESIGN.md`](./DESIGN.md) 明列之 `.ka-select` Data URI SVG 箭頭例外外，全站（含總站、`showcase/`、`templates/` 與所有子 Repo）禁止在 CSS、HTML、SVG 或 JS 中硬編碼 hex（`#...`）、`rgb()`/`rgba()`、`hsl()` 或具名色碼；所有色彩必讀 `--ka-*` Token 與 `KA.getPalette()`（並監聽 `ka:themechange` 重繪）。
5. **語言與用語原則**：全站內文一律採**台灣繁體中文**工程用語（如程式碼、專案、設定、檔案、網路、叢集、映像檔、記憶體、執行個體、元件、管線），專有名詞保持英文不強譯；大幅新增或修訂文字時可搭配 `content-quality-audit` Skill 審稿。
6. **驗證必過**：每次提交前必於 `beexify.github.io` 執行 `node scripts/validate.mjs`（含核心 Token 斷言、所有已掛載 Repo 零硬編碼色碼自動掃描與章節編號一致性檢查）確認全數 `PASS`，且於 `node scripts/preview.mjs` 下實測淺色／深色與桌機／手機寬度。
