# Knowledge Atlas · 個人知識圖譜中央首頁與統一框架

**Knowledge Atlas** 是 `beexify` 個人互動知識圖譜的中央總站與統一純靜態前端框架（`framework/v1`）。

- **線上首頁**：[https://beexify.github.io/](https://beexify.github.io/)
- **共通元件即時展間**：[https://beexify.github.io/showcase/](https://beexify.github.io/showcase/)
- **AI 規範與元件清冊**：[`framework/v1/AI_GUIDE.md`](./framework/v1/AI_GUIDE.md) · [`framework/v1/COMPONENTS.md`](./framework/v1/COMPONENTS.md)

---

## 目錄結構

```text
beexify.github.io/
├── .nojekyll
├── index.html                  # Knowledge Atlas 中央知識首頁
├── showcase/index.html         # 20 項 .ka-* 共通元件即時展間
├── framework/v1/
│   ├── framework.css           # 單一分區 CSS（@layer + Tokens/Base/Shell/20 元件）
│   ├── registry.js             # 中央知識庫單一真相註冊表
│   ├── ka.js                   # 外殼渲染、跨站狀態同步與互動控制器引擎
│   ├── COMPONENTS.md           # 元件規格速查手冊
│   └── AI_GUIDE.md             # AI 建站 SOP 與三層元件決策規範
├── templates/repo-starter/     # 新知識 Repo 標準起手式範本
└── scripts/
    ├── validate.mjs            # 零依賴一致性和語法檢查腳本
    └── preview.mjs             # 本機同源跨 Repo 聯調伺服器
```

---

## 本機驗證與同源聯調

```bash
# 1. 執行一致性與語法檢查
node scripts/validate.mjs

# 2. 啟動本機同源聯調伺服器（自動掛載 / 與 ../design-patterns-guide/，並重寫線上框架 URL 至本地）
node scripts/preview.mjs
```

接著開啟瀏覽器造訪 `http://localhost:8780/`（或額外掛載其他相鄰 Repo：`node scripts/preview.mjs --mount /investment-guide=../investment-guide`）。
