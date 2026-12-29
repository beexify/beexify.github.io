---
name: knowledge-atlas-new-repo
description: Create, scaffold, register, and publish a brand-new Knowledge Atlas member repository under beexify (GitHub repo creation, templates/repo-starter setup, registry.js registration, same-origin validation/preview, and GitHub Pages activation). Apply ONLY when starting or onboarding a new Knowledge Atlas sub-repository; for adding topics to an existing repo or updating shared framework/v1 components and tokens, use knowledge-atlas-framework instead.
---
# Knowledge Atlas — 新建子知識庫 Repo 上架 SOP

本 Skill 專用於在 `knowledge` 專案下**從零建立並上架一個全新的 Knowledge Atlas 成員知識庫 Repo**。全站紅線與設計規格不在此重複抄錄，請搭配查閱：

- **全站紅線**：[`AGENTS.md`](../../../AGENTS.md)
- **六組領域主色與視覺規範**：[`DESIGN.md`](../../../DESIGN.md)
- **HTML 引入契約與 `site.config.js` 規格**：[`framework/v1/COMPONENTS.md`](../../../framework/v1/COMPONENTS.md)
- **中央目錄註冊表**：[`framework/v1/registry.js`](../../../framework/v1/registry.js)
- **開站範本**：[`templates/repo-starter/`](../../../templates/repo-starter/)

---

## 步驟 1：確認開站規格（未指定時先向使用者確認）

動手前確認以下 7 項參數：
1. **Repo Slug（`id`）**：kebab-case，例如 `algorithms-guide`、`ml-guide`、`security-guide`。
2. **中英文名稱**：`title`（如 `Algorithms Interactive Guide`）與 `zhTitle`（如 `演算法與資料結構互動圖解`）。
3. **領域主色（`accent`）**：從 [`DESIGN.md`](../../../DESIGN.md) 6 組標準主色中擇一（`teal` / `emerald` / `blue` / `amber` / `violet` / `rose`）。
4. **分類（`category` / `categoryLabel`）**：沿用 [`registry.js`](../../../framework/v1/registry.js) 既有 `categories[]`，或明確新增一組分類。
5. **導覽與目錄模式**：`navMode`（`auto` / `links` / `dropdown`），以及是否需要資料驅動目錄檔（例如 `data/topics.js`）與領域共用樣式檔（例如 `shared/<domain>.css`）。
6. **Tier 3 專屬 CSS 前綴**：2–3 字元縮寫（如 `.alg-*`、`.ml-*`、`.sec-*`）。
7. **首頁簡介與標籤**：`summary` 與 `tags[]`（非空陣列，供總站目錄卡與篩選用）。

---

## 步驟 2：建立 GitHub Repo 並掛載至專案相鄰目錄

1. 透過 `create_github_repository` 在 `beexify` 個人帳號下建立公開（`private: false`）新 Repo（`auto_init: false`），使其自動掛載進 `knowledge` 專案資源。
2. 於與 `beexify.github.io` 相鄰之目錄 `/home/antigravity/beexify/<repo-id>` 初始化本機 Repo（`git init -b main` 並綁定 `origin` 為 `https://github.com/beexify/<repo-id>.git`；[`validate.mjs`](../../../scripts/validate.mjs) 與 [`preview.mjs`](../../../scripts/preview.mjs) 會自動探索相鄰的 `../<repo-id>` 目錄）。

---

## 步驟 3：複製並替換 `templates/repo-starter/` 範本

將 [`templates/repo-starter/`](../../../templates/repo-starter/) 全部檔案（含隱藏檔 `.nojekyll`）複製至 `/home/antigravity/beexify/<repo-id>/`，並逐檔完成替換：

- **`.nojekyll`**：務必保留（GitHub Pages 停用 Jekyll、`validate.mjs` 必檢檔）。
- **`site.config.js`**：替換 `id`、`title`、`zhTitle`、`accent`、`repoUrl`、`navMode` 與初始 `pages[]`（遵守 [`DESIGN.md`](../../../DESIGN.md) 兩層章節編號：`title: '第 N 章：...'`、`shortTitle: 'N. ...'`；若採資料驅動目錄如 `data/topics.js`，改由資料檔組裝 `pages[]`）。
- **`index.html`**：更新 `<html lang="zh-Hant" data-ka-accent="...">`、`<title>`、`<meta name="description">`、`<h1>`、`.ka-hero__subtitle`、`.ka-lead` 與目錄卡片。
- **`topics/_template/index.html`**：更新 `<html lang="zh-Hant" data-ka-accent="...">`、`<title>` 站名後綴，保留兩層章節編號範例（`第 1 章`、`1.1` / `1.2`），並掛上該 Repo 必載的領域 CSS／資料檔（若有）。
- **`AGENTS.md`**：填入該 Repo 的 3–4 行局部設定（主色與導覽、頁面與註冊契約、Tier 3 樣式與前綴、領域特例；無特例則刪除該行；**不重複總站紅線與共通 SOP**）。
- **`README.md`**：替換 `<Repo Title>`、`<中文名稱>` 與 `<repo-slug>`。

---

## 步驟 4：註冊進總站 `framework/v1/registry.js`

1. 於 [`framework/v1/registry.js`](../../../framework/v1/registry.js) 的 `repos[]` 新增對應項目，必填欄位（皆受 [`scripts/validate.mjs`](../../../scripts/validate.mjs) 驗證）：
   `id`、`title`、`zhTitle`、`category`、`categoryLabel`、`accent`、`url`（`https://beexify.github.io/<repo-id>/`）、`repoUrl`（`https://github.com/beexify/<repo-id>`）、`summary`、`tags`（非空陣列）、`topicCount`（非負整數，與實際上線主題數一致）、`updatedAt`（`YYYY-MM-DD`）。
2. 若使用了新的 `category`，同步補入 `categories[]`。
3. （選用）若該子 Repo 採 `data/topics.js` 驅動目錄，可視需要於 [`scripts/validate.mjs`](../../../scripts/validate.mjs) 補上 `liveTopics.length === registry.topicCount` 同步斷言。

---

## 步驟 5：本機驗證與同源整合預覽

1. 於 `/home/antigravity/beexify/beexify.github.io` 執行：
   ```bash
   node scripts/validate.mjs
   ```
   確認新 Repo 的基本檔案（`.nojekyll`、`AGENTS.md`、`site.config.js`、`index.html`）、`registry.js` schema、所有 JS 語法與零硬編碼色碼掃描全數 `PASS`。
2. 啟動 `node scripts/preview.mjs`（會自動將相鄰的 `../<repo-id>` 掛載在 `/<repo-id>/`），於瀏覽器實測：
   - 總站首頁目錄卡顯示正常且可切換進入新 Repo；
   - 新 Repo 內 Header 跨 Repo 下拉選單、返回知識首頁、淺色／深色切換與領域主色正確套用；
   - 桌機（`1280px`）與手機（`390px`）寬度無溢位或破版。

---

## 步驟 6：推送上線並啟用 GitHub Pages

1. 確認變更無誤並經使用者同意推送後，分別提交並推送新 Repo 與總站 `beexify.github.io` 至 `main`。
2. 透過 `gh api` 為新 Repo 啟用 GitHub Pages（`main` 分支 `/ (root)`）：
   ```bash
   printf '{"source":{"branch":"main","path":"/"}}' | gh api -X POST repos/beexify/<repo-id>/pages --input -
   ```
3. 確認線上網址 `https://beexify.github.io/<repo-id>/` 可正常存取。

---

## 下一步銜接

開站完成後，如需立即撰寫第一個互動主題頁，請接續啟用 [`knowledge-atlas-framework`](../knowledge-atlas-framework/SKILL.md) Skill（流程 A）。
