# AGENTS.md — `<Repo Title>` 開發規範

本 Repo 屬 **Knowledge Atlas（`framework/v1`）** 成員知識庫；全站共通規則（純靜態、統一外殼、Tier 1/2/3、嚴禁硬編碼色碼與 `validate.mjs`／`preview.mjs` 驗證）一律遵循總站 `beexify.github.io/AGENTS.md` 與 `knowledge-atlas-framework` Skill，動手前必先查閱總站 `beexify.github.io/DESIGN.md` 與 `beexify.github.io/framework/v1/COMPONENTS.md`。

## 本 Repo 專屬設定

- **主色與導覽**：`data-ka-accent="<teal|emerald|blue|amber|violet|rose>"`、`navMode: '<auto|links|dropdown>'`；頁面註冊與導覽由 `site.config.js` 的 `window.KA_SITE.pages` 驅動。
- **Tier 3 專屬樣式與前綴**：局部模擬器樣式置於 `<shared/xxx.css>` 與 `topics/<slug>/styles.css` / `simulator.js`，使用 `<prefix>-*` 前綴，不污染 `.ka-*`、不寫裸元素重設。
- **領域特例**：<無則刪除；有則記錄於此，例如內文控制列掛載點、事件橋接或語言／版本慣例>。

## 新增主題頁 SOP（3 步驟）

1. 複製 `topics/_template/index.html` 至 `topics/<slug>/index.html`，將 `<body data-ka-base="../.." data-ka-page="<slug>">` 更新為該主題 ID。
2. 於 `site.config.js` 的 `window.KA_SITE.pages` 註冊新頁面（頂部導覽、手機抽屜與上下頁即會自動同步）。
3. 同步更新總站 `beexify.github.io/framework/v1/registry.js` 的 `topicCount` 與 `updatedAt`，並於 `beexify.github.io` 執行 `node scripts/validate.mjs` 確認全數 `PASS`。
