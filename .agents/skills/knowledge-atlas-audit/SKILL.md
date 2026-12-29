---
name: knowledge-atlas-audit
description: Audit Knowledge Atlas repositories, folders, files, or git diffs against beexify.github.io/AGENTS.md, member sub-repo AGENTS.md, DESIGN.md, and framework/v1/COMPONENTS.md, combining automated scripts/validate.mjs checks with semantic inspection (HTML contract, unified shell, single-column Hero, Tier 1/2/3 boundaries, dynamic theme colors, sub-repo guardrails, and registry sync). Defaults to a lightweight read-only severity-tiered report with concrete fix suggestions before applying approved edits. Apply when the user asks to check rule compliance or review Knowledge Atlas changes against rules ("檢查有沒有符合 rules", "規則合規檢查", "稽核 AGENTS.md", "檢查規範並提出修改建議").
---
# Knowledge Atlas — 規則合規稽核 SOP（`knowledge-atlas-audit`）

本 Skill 專用於檢查 Knowledge Atlas 生態系（總站與所有成員子 Repo）的檔案、目錄、Repo 或近期 `git diff` **是否符合全站與子站規則**，並產出精簡的唯讀違規清單與具體修改建議。

> 本 Skill **不重複抄寫規則數值或子站特例清單**；每次稽核皆動態讀取現行規範檔作為唯一判準，確保規則更新後稽核標準自動同步。

---

## 1. 核心護欄

- **預設唯讀**：除非使用者明確要求「直接修改」，否則一律只產出精簡稽核報告與修改建議，**不修改任何檔案**；待使用者確認編號後才套用修正。
- **先自動化、再語意深查**：先執行 [`scripts/validate.mjs`](../../../scripts/validate.mjs) 抓出機械性違規，再把重心放在腳本無法自動攔截的結構、契約、版型、事件與局部規則稽核，避免重複做手工掃描。
- **反誤報與誠實回報**：
  - 放行 [`DESIGN.md`](../../../DESIGN.md) 明列的合法例外（`framework/v1/framework.css` 的 `@layer ka.tokens` 與 `.ka-select` Data URI SVG 箭頭）。
  - 放行刻意示範用的反例程式碼或註解說明；對每筆疑似違規回查上下文確認。
  - 若範圍內查無違規，直接誠實回報「通過」，絕不為了湊數吹毛求疵。

---

## 2. 步驟一：劃定檢視範圍與載入現行規則

1. **確認目標範圍**：支援單一／多檔、主題目錄、單一子 Repo、跨多 Repo 或 `git diff`（未指定範圍時，先列出當前工作區有異動的檔案或候選 Repo 請使用者確認，不擅自全站逐行深掃）。
2. **動態載入依據規範（必讀現行檔）**：
   - 全站紅線：[`AGENTS.md`](../../../AGENTS.md)
   - 目標子 Repo 局部設定：對應的 `<sub-repo>/AGENTS.md`（若目標跨多 Repo，則逐一讀取受影響的 `<sub-repo>/AGENTS.md`）
   - 靜態規格字典：[`DESIGN.md`](../../../DESIGN.md) 與 [`framework/v1/COMPONENTS.md`](../../../framework/v1/COMPONENTS.md)
   - 中央目錄註冊表：[`framework/v1/registry.js`](../../../framework/v1/registry.js)

---

## 3. 步驟二：雙層合規稽核

### Layer 1：自動化基線檢查
於 `/home/antigravity/beexify/beexify.github.io` 執行：
```bash
node scripts/validate.mjs
```
- 記錄通過／失敗摘要；凡出現 `FAIL`（如硬編碼色碼、JS 語法錯誤、缺檔、`registry.js` schema 或 topicCount 不同步），一律列為 **🔴 紅線違規**。

### Layer 2：語意與架構規則稽核（`validate.mjs` 抓不到的項目）
依目標範圍與檔案類型，逐項比對以下 6 大維度：

1. **HTML 引入契約與統一外殼（`AGENTS.md` #2–#3、`COMPONENTS.md`）**
   - `<head>` 載入 `framework.css` 前是否具備防閃爍 `localStorage('ka-theme')` inline `<script>`（Anti-FOUC）。
   - `<html lang="zh-Hant" data-ka-accent="...">` 主色是否屬於 `DESIGN.md` 6 組標準主色，且與該 Repo `AGENTS.md`、`site.config.js`、`registry.js` 一致。
   - `<body data-ka-base="..." data-ka-page="...">` 路徑深度與頁面 ID 是否正確對應；`#ka-header-mount`、`<main>`、`#ka-pager-mount`、`#ka-footer-mount` 與腳本載入順序（領域資料檔 → `site.config.js` → `registry.js` → `ka.js`）是否符合契約。
   - 有無違規在 Header 插入自訂按鈕或插槽（領域切換必須置於頁面內文控制列或 `.ka-inset`）。
   - 0 第三方框架耦合：外部套件僅於需要頁面按需引入核准鎖版 CDN（`highlight.js`、`KaTeX`、`Chart.js`），且不污染 `framework.css`。

2. **版型、無障礙與 Tier 1/2/3 邊界（`AGENTS.md` #3、`DESIGN.md`、`COMPONENTS.md`）**
   - **單欄 Hero 版型**：不得放置右側統計或架構資訊卡；目錄首頁採 `.ka-hero.ka-hero--center`，含公式橫幅或控制列的主題內頁採左對齊 `.ka-hero`。
   - **Tier 1 優先／Tier 2 升級機會**：檢查是否重造 `COMPONENTS.md` 既有 20 項 `.ka-*` 元件；若跨 `>= 2` 領域出現重複 UI 模式，提出升級為 Tier 2 的建議（🔵）。
   - **Tier 3 邊界**：局部樣式是否遵守該 Repo 指定前綴、不污染 `.ka-*`、不寫裸元素重設、不濫用 `!important`；互動播放器是否優先接 `KA.createPlaybackController()`。
   - **無障礙契約**：頁籤容器是否維護 `role="tablist"` / `role="tab"` / `role="tabpanel"`，互動元件是否避開明顯無障礙缺口。

3. **動態主題色彩與重繪（`AGENTS.md` #4、`DESIGN.md` 四）**
   - Canvas／SVG／圖表 JS 是否一律透過 `KA.getPalette()`（或子 Repo 規定之橋接 API）取色，且監聽 `ka:themechange`（或子 Repo 轉發事件）即時重繪。
   - 排查 regex 難以抓出的隱性色碼、僅適用淺色或深色單一主題造成對比失效的寫法。

4. **目標子 Repo 局部規則（動態對照 `<sub-repo>/AGENTS.md`）**
   - 逐條核對目標子 Repo `AGENTS.md` 載明的每一項專屬規定，例如：檔案放置路徑與範本必載腳本、CSS 變數橋接清單、專屬繪圖 API（禁止硬編碼備援色）、控制列掛載點、額外必要產物（如 YAML manifests 或指標欄位）、語言／框架版本慣例等。

5. **跨檔同步完整性（`AGENTS.md` #2、#6、`registry.js`）**
   - 若檢視範圍涉及主題增減：檢查 [`registry.js`](../../../framework/v1/registry.js) 的 `topicCount` 與實際上線頁數是否一致（涵蓋所有子 Repo，不限 `validate.mjs` 已自動化檢查者）。
   - 若檢視範圍涉及 `framework/v1/` Token 或元件修改：檢查 [`showcase/index.html`](../../../showcase/index.html)、[`DESIGN.md`](../../../DESIGN.md)、[`COMPONENTS.md`](../../../framework/v1/COMPONENTS.md) 與 [`scripts/validate.mjs`](../../../scripts/validate.mjs) 斷言是否同步更新。
   - **兩層章節編號一致性（`DESIGN.md` 五）**：檢查 `site.config.js`（`第 N 章：`／`N. `）、首頁目錄卡（由未篩選陣列計算章號）、內頁 Hero（含 `第 N 章`，無殘留單層 `0N /`）、TOC 連結（`N.1`、`N.2`…）、Eyebrow（`N.1 /`、`N.2 /`…）與內文跨章／跨節引用是否完全同步且無殘留單層 `01 /` 或混稱「第 X 章」指代小節。

6. **台灣繁體中文用語原則（`AGENTS.md` #5）**
   - 檢查可見文案是否混用明顯非台灣工程用語或硬譯專有名詞；若發現大範圍文字潤飾需求，列出代表項目並提示可另啟用全域 `content-quality-audit` Skill 深度審稿。

---

## 4. 步驟三：輸出精簡唯讀稽核報告（固定單一格式）

嚴重度定義：
- **🔴 紅線違規**：違反 `AGENTS.md` 全站紅線、`validate.mjs` 失敗、破壞外殼／引入契約或動態主題顯著失效。
- **🟡 局部／規格偏移**：違反子 Repo `AGENTS.md` 局部規則、`DESIGN.md`／`COMPONENTS.md` 規格偏移、跨檔未同步或明顯用語違規。
- **🔵 優化建議**：未直接違規但可改善一致性的建議（如改用 Tier 1 `.ka-*` 元件、接入 `KA.createPlaybackController()` 或抽升為 Tier 2）。

報告格式（無問題時省略表格，直接輸出一行通過結論）：

```markdown
### Knowledge Atlas 規則合規稽核報告
- **檢視範圍**：`<目標範圍>`
- **依據規範**：`beexify.github.io/AGENTS.md`、`<涉及的子 Repo AGENTS.md>`、`DESIGN.md`、`COMPONENTS.md`
- **基線驗證**：`node scripts/validate.mjs` → `<X passed, Y failed>`
- **結果統計**：🔴 紅線違規 `N` 項 ｜ 🟡 局部／規格偏移 `N` 項 ｜ 🔵 優化建議 `N` 項

| 編號 | 級別 | 規則來源 | 位置（`檔案:行號`） | 問題說明 | 具體修改建議 |
| :--- | :-: | :--- | :--- | :--- | :--- |
| `R-01` | 🔴 | `AGENTS.md` #4 | `path/file:L42` | ... | ... |

> 以上為唯讀稽核報告，尚未修改任何檔案。請回覆要套用的編號（例如「套用 `R-01`、`R-02`」或「套用全部 🔴🟡」）。
```

---

## 5. 步驟四：確認後套用修正與複驗

僅在使用者明確核准編號後執行：
1. 僅修正核准項目，不順手改動未核准區塊；若修正涉及新增主題頁或升級框架元件，依循 [`knowledge-atlas-framework`](../knowledge-atlas-framework/SKILL.md) 對應流程同步相關檔案。
2. 修改完成後，必於 `beexify.github.io` 重跑 `node scripts/validate.mjs` 確認全數 `PASS`；若有影響畫面排版或主題切換，啟動 [`scripts/preview.mjs`](../../../scripts/preview.mjs) 實測淺／深色與桌機（`1280px`）／手機（`390px`）寬度。
