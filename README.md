# Knowledge Atlas · 個人知識圖譜中央首頁與統一框架

**Knowledge Atlas** 是 `beexify` 個人互動知識圖譜的中央總站與統一純靜態前端框架（`framework/v1`）。

- **線上首頁**：[https://beexify.github.io/](https://beexify.github.io/)
- **共通元件即時展間**：[https://beexify.github.io/showcase/](https://beexify.github.io/showcase/)
- **設計系統與 AI 規範**：[`DESIGN.md`](./DESIGN.md) · [`framework/v1/AI_GUIDE.md`](./framework/v1/AI_GUIDE.md) · [`framework/v1/COMPONENTS.md`](./framework/v1/COMPONENTS.md)

---

## 目錄結構

```text
beexify.github.io/
├── .nojekyll
├── DESIGN.md                   # 完整 --ka-* Design Tokens 與視覺系統規範
├── index.html                  # Knowledge Atlas 中央知識首頁
├── showcase/index.html         # 設計系統 Tokens 與 20 項 .ka-* 共通元件即時展間
├── framework/v1/
│   ├── framework.css           # 單一分區 CSS（@layer + Tokens/Base/Shell/20 元件）
│   ├── registry.js             # 中央知識庫單一真相註冊表
│   ├── ka.js                   # 外殼渲染、跨站狀態同步與互動控制器引擎
│   ├── COMPONENTS.md           # 元件規格速查手冊
│   └── AI_GUIDE.md             # AI 建站 SOP 與三層元件決策規範
├── templates/repo-starter/     # 新知識 Repo 標準起手式範本
└── scripts/
    ├── validate.mjs            # 零依賴一致性與語法檢查腳本
    └── preview.mjs             # 本機同源跨 Repo 整合預覽伺服器
```

---

## 本機驗證與同源整合預覽

```bash
# 1. 執行一致性與語法檢查
node scripts/validate.mjs

# 2. 啟動本機同源整合預覽伺服器（自動掛載 / 與 registry.js 中存在的相鄰 Repo，並將線上框架 URL 改寫至本機）
node scripts/preview.mjs
```

接著開啟瀏覽器造訪 `http://localhost:8780/`（若需額外掛載未收錄於 `registry.js` 或位於其他路徑的 Repo，可加上 `--mount /<repo-slug>=/path/to/repo`）。
