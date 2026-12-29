# Knowledge Atlas 設計系統與 UI Tokens 規範（`DESIGN.md`）

本文件為 `beexify` 個人知識圖譜（Knowledge Atlas）的前端視覺設計系統單一真相參考，對應實作檔案 [`framework/v1/framework.css`](./framework/v1/framework.css)（`@layer ka.tokens`）與即時預覽展間 [`showcase/`](./showcase/index.html)。

---

## 一、視覺哲學與 CSS 分層

> 全站架構原則、統一外殼紅線與 Tier 1/2/3 作業流程見 [`AGENTS.md`](./AGENTS.md) 與 [`.agents/skills/knowledge-atlas-framework/SKILL.md`](./.agents/skills/knowledge-atlas-framework/SKILL.md)。

- **溫潤編輯風（Warm Editorial Paper）× 清晰板岩深色（Crisp Slate）**：淺色模式以紙質底色 `#F8F6F1` 搭配 `#1D222B` 墨色文字降低長時間閱讀疲勞；深色模式以 `#11151B` / `#181E27` 層次區隔畫布與卡片。
- **單檔分區 CSS `@layer`**：[`framework/v1/framework.css`](./framework/v1/framework.css) 禁止使用 `@import`，固定宣告順序為：
  ```css
  @layer ka.reset, ka.tokens, ka.base, ka.shell, ka.components;
  ```
  子 Repo 的局部樣式（Tier 3）未分層並置於 `framework.css` 之後載入即可自然覆寫，避免濫用 `!important`。
- **單欄 Hero 版型**：Hero 區一律採單欄排版，禁止放置右側統計或架構資訊卡；知識庫目錄首頁採 `.ka-hero.ka-hero--center`，含全寬公式橫幅或控制列的主題內頁採左對齊 `.ka-hero`。

---

## 二、完整 `--ka-*` Design Tokens 清冊

### 2.1 畫布、表面、邊框與文字（Surfaces / Borders / Ink）

| Token | 淺色模式（`light`） | 深色模式（`dark`） | 用途說明 |
| :--- | :--- | :--- | :--- |
| `--ka-canvas` | `#F8F6F1` | `#11151B` | 頁面底布 |
| `--ka-surface` | `#FDFCFA` | `#181E27` | 卡片、頁首、頁尾、表格表面 |
| `--ka-recessed` | `#F0EDE6` | `#202836` | 內凹面板、行內 `code`、表格表頭、日誌底色 |
| `--ka-elevated` | `#FFFFFF` | `#232D3D` | 高層級浮動表面與反白徽章前景 |
| `--ka-header-bg` | `rgba(248, 246, 241, 0.92)` | `rgba(17, 21, 27, 0.90)` | 頂部導覽列毛玻璃底色 |
| `--ka-backdrop` | `rgba(12, 16, 23, 0.56)` | `rgba(5, 8, 13, 0.72)` | 遮罩與聚焦背景 |
| `--ka-grid-line` | `rgba(29, 34, 43, 0.08)` | `rgba(238, 242, 247, 0.08)` | 舞台／圖表輔助格線 |
| `--ka-grid-axis` | `rgba(29, 34, 43, 0.28)` | `rgba(238, 242, 247, 0.28)` | 圖表座標軸與基準線 |
| `--ka-border` | `#E2DDD3` | `#2A3445` | 一般分隔線與卡片邊框 |
| `--ka-border-strong` | `#C9C1B3` | `#3E4C63` | 輸入框、按鈕、滑桿軌道等強調邊框 |
| `--ka-ink` | `#1D222B` | `#EEF2F7` | 主標題與主要內文 |
| `--ka-ink-2` | `#525B6B` | `#B1BCCB` | 次要說明文字、導覽連結預設色 |
| `--ka-muted` | `#768091` | `#7E8B9E` | Eyebrow、計數器、輔助註記 |

### 2.2 六組領域主色（Domain Accents）

透過 `<html data-ka-accent="...">` 與 `site.config.js` 的 `accent` 設定切換；未指定時預設為 `teal`。

| `data-ka-accent` | 適用領域 | 淺色 `--ka-accent` / `hover` / `soft` / `border` / `fg` | 深色 `--ka-accent` / `hover` / `soft` / `border` / `fg` |
| :--- | :--- | :--- | :--- |
| `teal`（預設） | 軟體架構／設計模式 | `#1B616E` / `#134A54` / `#E8F3F5` / `#8CC0C9` / `#FFFFFF` | `#45C2D6` / `#64CFE0` / `rgba(69, 194, 214, 0.15)` / `rgba(69, 194, 214, 0.42)` / `#0C1418` |
| `emerald` | 投資與金融市場 | `#156B52` / `#0F523E` / `#E6F4EF` / `#86C5B1` / `#FFFFFF` | `#3ED09F` / `#5EDBB1` / `rgba(62, 208, 159, 0.15)` / `rgba(62, 208, 159, 0.42)` / `#091712` |
| `blue` | 雲端／K8s／容器／Terraform | `#1E57A6` / `#174482` / `#EBF2FC` / `#93B7E8` / `#FFFFFF` | `#68ACFA` / `#87BEFC` / `rgba(104, 172, 250, 0.15)` / `rgba(104, 172, 250, 0.44)` / `#0A1420` |
| `amber` | 演算法／資料庫 | `#9C530C` / `#7E4107` / `#FBF1E3` / `#DEB178` / `#FFFFFF` | `#F0A944` / `#F5BB69` / `rgba(240, 169, 68, 0.15)` / `rgba(240, 169, 68, 0.44)` / `#1C1306` |
| `violet` | AI／機器學習 | `#5C43AD` / `#47328A` / `#F0ECFA` / `#B3A2E3` / `#FFFFFF` | `#A98FF9` / `#BEA9FB` / `rgba(169, 143, 249, 0.16)` / `rgba(169, 143, 249, 0.44)` / `#130D24` |
| `rose` | 資安／系統排錯 | `#AD2D50` / `#8A213E` / `#FBECEF` / `#E09BB0` / `#FFFFFF` | `#F47296` / `#F790AD` / `rgba(244, 114, 150, 0.16)` / `rgba(244, 114, 150, 0.44)` / `#210910` |

### 2.3 語意狀態色與圖表分類色票（Semantic Status & Categorical Charts）

| 群組 | Token | 淺色模式（`light`） | 深色模式（`dark`） | 用途 |
| :--- | :--- | :--- | :--- | :--- |
| `ok` | `--ka-ok` / `-soft` / `-border` / `-fg` | `#1D6E4B` / `#E9F6EF` / `#8EC9AC` / `#FFFFFF` | `#4AC991` / `rgba(45, 178, 120, 0.16)` / `rgba(74, 201, 145, 0.42)` / `#091912` | 正確行為、安全邊界、成功回饋 |
| `warn` | `--ka-warn` / `-soft` / `-border` / `-fg` | `#A3610E` / `#FCF3E3` / `#DFB56A` / `#FFFFFF` | `#F2AE49` / `rgba(242, 174, 73, 0.16)` / `rgba(242, 174, 73, 0.44)` / `#1F1405` | 邊界警示、重試與暫態風險 |
| `danger` | `--ka-danger` / `-soft` / `-border` / `-fg` | `#B93225` / `#FDECEB` / `#E5A099` / `#FFFFFF` | `#F2756A` / `rgba(242, 117, 106, 0.16)` / `rgba(242, 117, 106, 0.44)` / `#240B09` | 反例、故障、不可逆危險 |
| `info` | `--ka-info` / `-soft` / `-border` / `-fg` | `#275C94` / `#EDF3FA` / `#8FB2D8` / `#FFFFFF` | `#69AEF8` / `rgba(105, 174, 248, 0.16)` / `rgba(105, 174, 248, 0.44)` / `#091524` | 背景脈絡、非同步佇列、系統資訊 |

#### 多系列圖表分類色票（Categorical Chart Series Palette）

校準自 6 組領域主色，供雷達圖、長條圖、折線圖等多序列視覺化透過 `var(--ka-chart-*)` 或 `KA.getPalette().charts` 取用。

| Token | 淺色模式（`light`） | 深色模式（`dark`） | 對應色系 |
| :--- | :--- | :--- | :--- |
| `--ka-chart-1` | `#156B52` | `#3ED09F` | 翠綠（`emerald`） |
| `--ka-chart-2` | `#1E57A6` | `#68ACFA` | 天藍（`blue`） |
| `--ka-chart-3` | `#9C530C` | `#F0A944` | 琥珀（`amber`） |
| `--ka-chart-4` | `#AD2D50` | `#F47296` | 玫瑰（`rose`） |
| `--ka-chart-5` | `#5C43AD` | `#A98FF9` | 紫羅蘭（`violet`） |
| `--ka-chart-6` | `#1B616E` | `#45C2D6` | 青藍（`teal`） |

### 2.4 程式碼面板與語法高亮色（Code Surface & Syntax Highlight）

`.ka-code` 在淺色與深色模式下皆採用深灰板岩底色以保持高對比度；`--ka-code-btn-*`、`--ka-tok-*` 與 `--ka-diff-*` 定義於 `:root, [data-theme="light"]` 並自然繼承至深色模式。

| Token | 淺色模式／預設值 | 深色模式覆寫 | 對應元素／用途 |
| :--- | :--- | :--- | :--- |
| `--ka-code-bg` | `#1D222B` | `#0D1117` | 程式碼區塊底色 |
| `--ka-code-bar` | `#151922` | `#090C11` | 程式碼標題列底色 |
| `--ka-code-border` | `#2D3545` | `#263042` | 程式碼外框與分隔線 |
| `--ka-code-ink` | `#E6ECF5` | `#E6ECF5` | 主程式碼文字 |
| `--ka-code-muted` | `#9AA7BA` | `#8C9AB0` | 檔名與次要提示字色 |
| `--ka-code-btn-bg` | `rgba(255, 255, 255, 0.08)` | 繼承 | `.ka-code__copy` 預設底色 |
| `--ka-code-btn-bg-hover` | `rgba(255, 255, 255, 0.16)` | 繼承 | `.ka-code__copy:hover` 底色 |
| `--ka-code-btn-border` | `rgba(255, 255, 255, 0.18)` | 繼承 | `.ka-code__copy` 邊框 |
| `--ka-tok-kw` | `#7DD3FC` | 繼承 | `.tok-kw` 關鍵字 |
| `--ka-tok-type` | `#FCD34D` | 繼承 | `.tok-type` 型別 |
| `--ka-tok-str` | `#86EFAC` | 繼承 | `.tok-str` 字串 |
| `--ka-tok-cmt` | `#94A3B8` | 繼承 | `.tok-cmt` 註解（斜體） |
| `--ka-tok-num` | `#FDA4AF` | 繼承 | `.tok-num` 數值 |
| `--ka-tok-fn` | `#E2E8F0` | 繼承 | `.tok-fn` 函式（粗體 `600`） |
| `--ka-diff-add-fg` | `#86EFAC` | 繼承 | Diff 新增行前景文字 |
| `--ka-diff-add-bg` | `rgba(34, 197, 94, 0.14)` | 繼承 | Diff 新增行背景底襯 |
| `--ka-diff-chg-fg` | `#FCD34D` | 繼承 | Diff 變更行前景文字 |
| `--ka-diff-chg-bg` | `rgba(245, 158, 11, 0.14)` | 繼承 | Diff 變更行背景底襯 |
| `--ka-diff-del-fg` | `#FCA5A5` | 繼承 | Diff 刪除行前景文字 |
| `--ka-diff-del-bg` | `rgba(239, 68, 68, 0.16)` | 繼承 | Diff 刪除行背景底襯 |
| `--ka-diff-rep-fg` | `#FDBA74` | 繼承 | Diff 取代／重建前景文字 |
| `--ka-diff-rep-bg` | `rgba(249, 115, 22, 0.18)` | 繼承 | Diff 取代／重建背景底襯 |

### 2.5 字體、字級階梯與行高（Typography）

| Token | 數值 | 用途說明 |
| :--- | :--- | :--- |
| `--ka-font-sans` | `"Plus Jakarta Sans", "Noto Sans TC", -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang TC", "Microsoft JhengHei", sans-serif` | 主文字與介面字體 |
| `--ka-font-mono` | `"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace` | 程式碼、標籤、KPI 數值（搭配 `font-variant-numeric: tabular-nums`） |
| `--ka-text-xs` | `0.75rem`（`12px`） | Eyebrow、標籤膠囊、程式碼列、日誌、TOC 標題 |
| `--ka-text-sm` | `0.85rem`（`13.6px`） | 導覽連結、下拉選單、TOC 連結、頁尾、控制項說明 |
| `--ka-text-md` | `0.9375rem`（`15px`） | 品牌字、公式橫幅、Callout、表格、按鈕、摺疊內文 |
| `--ka-text-base` | `1rem`（`16px`） | 本文基準、`h4`、Hero 導言、敘事標題 |
| `--ka-text-lg` | `1.125rem`（`18px`） | `h3`、Hero 副標題 |
| `--ka-text-xl` | `1.45rem`（`23.2px`） | KPI 指標數值（`.ka-metric__value`） |
| `--ka-text-2xl` | `clamp(1.38rem, 2.2vw, 1.85rem)` | `h2` 章節主標題 |
| `--ka-text-3xl` | `clamp(1.85rem, 3.3vw, 2.7rem)` | `h1` 頁面主標題 |
| `--ka-leading-tight` | `1.3` | 標題（`h1`–`h4`）與按鈕 |
| `--ka-leading-snug` | `1.5` | 程式碼區塊（`pre`）與日誌（`.ka-log`） |
| `--ka-leading-normal` | `1.7` | 中文長段落內文（`body`） |

> 行內 `code` 採相對字級 `0.875em`，以自然跟隨所處標題或段落大小。

### 2.6 間距階梯（Spacing Scale — 4px 基準網格）

| Token | 數值 | 換算像素 | 常見用途 |
| :--- | :--- | :--- | :--- |
| `--ka-space-1` | `0.25rem` | `4px` | 標籤與圖示微間距、TOC 項目垂直間距 |
| `--ka-space-2` | `0.5rem` | `8px` | 元件內部小間距、群組按鈕間距 |
| `--ka-space-3` | `0.75rem` | `12px` | 控制列與表格儲存格垂直內距 |
| `--ka-space-4` | `1rem` | `16px` | 內凹面板、提示框、摺疊內容、舞台內距 |
| `--ka-space-5` | `1.25rem` | `20px` | 卡片內距、雙欄／三欄網格間距 |
| `--ka-space-6` | `1.5rem` | `24px` | 章節標題下邊距、雙欄版面主間距 |
| `--ka-space-8` | `2rem` | `32px` | 頁面頂部留白、頁尾垂直內距 |
| `--ka-space-10` | `2.5rem` | `40px` | Hero 下方最大留白 |
| `--ka-space-12` | `3rem` | `48px` | 主欄區塊間距、上下頁導覽上邊距 |
| `--ka-space-16` | `4rem` | `64px` | 頁尾與主內容區間距 |

### 2.7 圓角、陰影與版面尺寸（Radii / Shadows / Layout）

| Token | 淺色模式（`light`） | 深色模式（`dark`） | 用途說明 |
| :--- | :--- | :--- | :--- |
| `--ka-radius-xs` | `4px` | 繼承 | 行內 `code`、複製鈕、圖例色塊、公式標籤 |
| `--ka-radius-sm` | `6px` | 繼承 | 按鈕、導覽連結、下拉選單、日誌、輸入框 |
| `--ka-radius-md` | `10px` | 繼承 | TOC、內凹面板、提示框、表格外框、播放列、舞台 |
| `--ka-radius-lg` | `14px` | 繼承 | 內容卡片 `.ka-card` |
| `--ka-radius-pill` | `999px` | 繼承 | 返回首頁膠囊、`.ka-tag`、篩選膠囊、進度點、滑桿軌道 |
| `--ka-shadow-xs` | `0 1px 2px rgba(24, 28, 36, 0.04)` | `0 1px 2px rgba(0, 0, 0, 0.25)` | TOC、KPI、表格外框微層次 |
| `--ka-shadow-sm` | `0 2px 8px rgba(24, 28, 36, 0.05), 0 1px 2px rgba(24, 28, 36, 0.04)` | `0 2px 10px rgba(0, 0, 0, 0.34), 0 1px 3px rgba(0, 0, 0, 0.24)` | 卡片與程式碼面板預設陰影 |
| `--ka-shadow-md` | `0 8px 24px rgba(24, 28, 36, 0.08), 0 2px 6px rgba(24, 28, 36, 0.04)` | `0 10px 28px rgba(0, 0, 0, 0.45), 0 3px 8px rgba(0, 0, 0, 0.30)` | 互動卡片懸停態與手機版抽屜 |
| `--ka-container` | `1280px` | 繼承 | 主內容容器最大寬度 |
| `--ka-header-h` | `64px` | 繼承 | 頂部導覽列固定高度 |

### 2.8 動效與圖層層級（Motion & Z-Index）

| Token | 預設值 | `prefers-reduced-motion: reduce` | 用途說明 |
| :--- | :--- | :--- | :--- |
| `--ka-duration-fast` | `150ms` | `0ms` | 按鈕、連結、分頁、輸入框懸停回饋 |
| `--ka-duration-base` | `200ms` | `0ms` | 卡片微抬升、摺疊箭頭旋轉、播放進度點展開 |
| `--ka-duration-slow` | `300ms` | `0ms` | 較大範圍狀態轉場（保留供新元件／模擬器使用） |
| `--ka-ease-standard` | `cubic-bezier(0.2, 0.8, 0.2, 1)` | 繼承 | 全站標準減速貝茲曲線 |
| `--ka-z-base` | `1` | — | 一般內容層基準 |
| `--ka-z-sticky` | `20` | — | 頁面內黏著控制列／TOC |
| `--ka-z-drawer` | `59` | — | 手機版導覽抽屜 `.ka-drawer` |
| `--ka-z-header` | `60` | — | 統一頂部導覽列 `#ka-header-mount` |
| `--ka-z-popover` | `70` | — | 浮動選單與提示氣泡 |
| `--ka-z-modal` | `80` | — | 對話框與遮罩層 |

> **刻意保留的非 Token 例外**：`.ka-select` 的 `background-image` 為內嵌 `data:image/svg+xml` 下拉箭頭（`stroke='%23768091'`），因瀏覽器不支援在 Data URI SVG 內直接解析 CSS 自訂屬性，故於 `framework.css` 中維持單一硬編碼色值。

---

## 三、響應式斷點規範

| 斷點 | 版面調整行為 |
| :--- | :--- |
| `<= 1024px` | `.ka-page-layout` 收斂為單欄、`.ka-toc` 改為靜態橫向膠囊列、`.ka-grid-3` 降為 2 欄、`.ka-split` 收斂為單欄；Header 隱藏麵包屑／橫列導覽／頁內下拉選單並顯示漢堡選單按鈕 |
| `<= 960px` | `.ka-search` 展開為全寬輸入列、`.ka-topic-card` 收斂為單欄 |
| `<= 820px` | `.ka-scenario-tabs` 收斂為單欄 |
| `<= 768px` | `.ka-grid-2` / `.ka-grid-3` / `.ka-pager` 收斂為單欄；Header 隱藏跨 Repo 下拉選單與主題／GitHub 按鈕文字，改以 34px 圖示按鈕呈現 |
| `<= 480px` | Header 隱藏「知識首頁」文字標籤與 GitHub 按鈕，縮小 `.ka-brand` 字級至 `--ka-text-sm` |

---

## 四、無障礙、主題同步與子 Repo 橋接

1. **焦點與動態偏好**：全域 `:focus-visible` 使用 `2px solid var(--ka-accent)`；`@media (prefers-reduced-motion: reduce)` 自動將 `--ka-duration-*` 歸零並將 `html` 的 `scroll-behavior` 設為 `auto`。
2. **防閃爍腳本（Anti-FOUC）**：每個 HTML 頁面的 `<head>` 在載入 `framework.css` 前必須執行 `localStorage('ka-theme')` 判斷腳本，避免深色模式閃白。
3. **ARIA 契約**：頁籤容器搭配 `role="tablist"` / `role="tab"` / `role="tabpanel"`；主題按鈕維護 `aria-pressed`；手機抽屜維護 `aria-expanded` / `aria-controls`。
4. **Canvas／圖表色彩**：不得在 JS 中寫死僅適用淺色模式的色碼；繪圖一律呼叫 `KA.getPalette()` 讀取計算後 Token，並監聽 `ka:themechange`（與需要主色連動時的 `ka:accentchange`）即時重繪。
5. **子 Repo Token 橋接規範**：各子 Repo 專屬 CSS（Tier 3）一律使用領域前綴（如 `.cg-*`、`.tf-*`）且不得撰寫裸元素重設規則；既有領域變數橋接檔（如 `invest.css`、`k8s.css`）應將基礎色彩、字體、圓角與陰影映射至 `--ka-*`。

---

## 五、全站兩層章節編號規範

所有成員子知識庫一律採**兩層不補零自然數編號系統**（`1, 2, 3, ...` → `1.1, 1.2, 2.1, ...`），避免跨頁章號與頁內小節編號撞號；**中央總站首頁（`index.html`）與共通元件展間（`showcase/index.html`）屬單頁文件，不適用跨頁兩層編號**。

1. **第一層（章／單頁主題）**：依該子 Repo `site.config.js` 的 `pages[]`（排除 `home`）自 `1` 起連續編號，稱呼統一為**「第 N 章」**（不補零）。
   - `site.config.js`：`title` 一律為 `第 N 章：<標題>`；`shortTitle` 一律為 `N. <精簡標題>`。
   - 首頁目錄卡：徽章顯示 `第 N 章`，標題顯示 `N. <標題>`；章號一律從**未篩選的完整已上線陣列**計算（如 `liveAll.indexOf(t) + 1`），確保篩選分類或搜尋時章號不位移。
   - 內頁 Hero：於 `.ka-tag--accent` 或 `.ka-eyebrow` 標示 `第 N 章 · <脈絡>`，`<title>` 帶 `第 N 章：`，`<h1>` 維持乾淨主題名稱（不重複印出兩次 `第 N 章`）；**禁止**在 Hero 使用 `0N /` 單層斜線格式。
   - **URL 穩定原則**：既有資料夾與 URL 路徑維持不變（如 `01-cluster-and-pod/`、`topics/*`、`patterns/*`、`sandbox/`），不因編號格式調整或重編而更動網址。
2. **第二層（節／頁內頂層 `<section>`）**：第 `N` 章內各節自 `1` 起採 **`N.1`、`N.2`、`N.3`…**（不補零）。
   - Sticky TOC（`.ka-toc__link`）：`N.1 <精簡節名>`、`N.2 <精簡節名>`…
   - 章節 Eyebrow（`.ka-eyebrow` 或 `.section-step`）：`N.1 / <英文或中文副題>`、`N.2 / <...>`…
   - 頁內／跨頁文字與註解引用：引用章寫「`第 N 章`」，引用節寫「`N.M 節`」；嚴禁把頁內小節稱作「第 X 章」或寫成單層「第 05 節」。
3. **第三層（區塊內步驟／頁籤／情境／陷阱）**：禁止使用點號或 `01 /` 前綴，一律改用語意詞（如 `步驟 1`、`Step 1`、`情境 1`、`陷阱 1`、`反例 1`）。
4. **擴充與重編政策**：未來在既有序列中間插入新章時，**允許並要求**依最終順序對該 Repo 整體重新編號，並同步更新資料檔、`site.config.js`、首頁、路線圖、各章 Hero／TOC／Eyebrow 與跨節／跨章引用；自動化檢查見 `scripts/validate.mjs`。

---

## 六、Token 與元件變更流程

修改任何 Design Token 或升級 Tier 2 共用元件之完整操作步驟與驗證門檻，一律以 [`.agents/skills/knowledge-atlas-framework/SKILL.md`](./.agents/skills/knowledge-atlas-framework/SKILL.md) 為單一流程來源。
