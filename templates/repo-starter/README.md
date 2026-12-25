# <Repo Title> · <中文名稱>

本專案為 **Knowledge Atlas（個人知識圖譜）** 成員知識庫，採用純靜態 HTML/CSS/JS 與中央框架 [`framework/v1`](https://beexify.github.io/showcase/) 建置，透過 GitHub Pages 發布。

- **中央知識首頁**：[https://beexify.github.io/](https://beexify.github.io/)
- **共通元件展間**：[https://beexify.github.io/showcase/](https://beexify.github.io/showcase/)

## 本機預覽

```bash
python3 -m http.server 8765
```

若需要連同未發布的中央框架一併整合預覽，請於 `beexify/beexify.github.io` 執行 `node scripts/preview.mjs --mount /<repo-slug>=/path/to/this/repo`。
