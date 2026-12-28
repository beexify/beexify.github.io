# AGENTS.md — `<Repo Title>` 局部設定

- **主色與導覽**：`data-ka-accent="<teal|emerald|blue|amber|violet|rose>"`、`navMode: '<auto|links|dropdown>'`；頁面註冊與導覽由 [`site.config.js`](./site.config.js) 的 `window.KA_SITE.pages` 驅動。
- **頁面與註冊**：複製 [`topics/_template/index.html`](./topics/_template/index.html) 至 `topics/<slug>/index.html`（`data-ka-base="../.."`、`data-ka-page="<slug>"`），並於 [`site.config.js`](./site.config.js) 註冊新頁面。
- **Tier 3 樣式與前綴**：局部模擬器樣式置於 `<shared/xxx.css>` 與 `topics/<slug>/styles.css` / `simulator.js`，統一使用 `<prefix>-*` 前綴。
- **領域特例**：（無則刪除此行；有則僅記錄變數橋接、事件轉發、內文控制列掛載點或版本慣例）。
