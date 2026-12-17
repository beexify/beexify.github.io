/**
 * Knowledge Atlas — Central Knowledge Repository Registry
 * Single source of truth for the hub catalog, cross-repo switcher, and validation.
 */
window.KA_REGISTRY = {
  version: '1.0.0',
  hub: {
    title: 'Knowledge Atlas',
    zhTitle: '個人知識圖譜',
    tagline: '以互動動畫、故障模擬與第一性原理打造的個人靜態知識庫',
    url: 'https://beexify.github.io/',
    showcaseUrl: 'https://beexify.github.io/showcase/',
    repoUrl: 'https://github.com/beexify/beexify.github.io'
  },
  categories: [
    { id: 'all', label: '全部知識' },
    { id: 'architecture', label: '軟體架構與設計模式' },
    { id: 'infrastructure', label: '雲端與基礎設施' },
    { id: 'finance', label: '投資與金融市場' }
  ],
  repos: [
    {
      id: 'design-patterns-guide',
      title: 'Design Patterns Atlas',
      zhTitle: '軟體設計模式互動圖解',
      category: 'architecture',
      categoryLabel: '軟體架構與設計模式',
      accent: 'teal',
      url: 'https://beexify.github.io/design-patterns-guide/',
      repoUrl: 'https://github.com/beexify/design-patterns-guide',
      summary:
        '以互動動畫、故障注入模擬與適用邊界分析拆解分散式交易與後端架構模式（收錄 Transactional Outbox & Inbox 等）。',
      tags: ['Outbox & Inbox', 'Distributed Systems', 'PostgreSQL', 'Idempotency'],
      topicCount: 1,
      updatedAt: '2026-12-09'
    },
    {
      id: 'investment-guide',
      title: 'Investment Research Lab',
      zhTitle: '投資工具互動研究室',
      category: 'finance',
      categoryLabel: '投資與金融市場',
      accent: 'emerald',
      url: 'https://beexify.github.io/investment-guide/',
      repoUrl: 'https://github.com/beexify/investment-guide',
      summary:
        '涵蓋股票、債券、期貨、選擇權與跨商品總經沙盒的互動視覺化金融研究指南。',
      tags: ['Stocks', 'Bonds', 'Futures', 'Options', 'Macro'],
      topicCount: 5,
      updatedAt: '2026-12-07'
    },
    {
      id: 'containers-guide',
      title: 'Containers Interactive Guide',
      zhTitle: '容器化原理與實戰互動圖解',
      category: 'infrastructure',
      categoryLabel: '雲端與基礎設施',
      accent: 'blue',
      url: 'https://beexify.github.io/containers-guide/',
      repoUrl: 'https://github.com/beexify/containers-guide',
      summary:
        '從 VM 與容器本質差異、Linux 三大核心基石（Namespaces / cgroups / OverlayFS）、映像檔生命週期到 OCI 生態系的互動視覺化容器指南。',
      tags: ['Containers', 'Namespaces', 'cgroups', 'OverlayFS', 'OCI'],
      topicCount: 1,
      updatedAt: '2026-12-09'
    },
    {
      id: 'k8s-guide',
      title: 'Kubernetes Interactive Guide',
      zhTitle: 'Kubernetes 從無到有部署圖解',
      category: 'infrastructure',
      categoryLabel: '雲端與基礎設施',
      accent: 'blue',
      url: 'https://beexify.github.io/k8s-guide/',
      repoUrl: 'https://github.com/beexify/k8s-guide',
      summary:
        '從叢集架構、Pod、Probe、RollingUpdate、Service、Gateway API 到 HPA 自動擴縮的 7 課互動教學。',
      tags: ['Kubernetes', 'Deployment', 'Gateway API', 'HPA'],
      topicCount: 7,
      updatedAt: '2026-12-07'
    },
    {
      id: 'terraform-guide',
      title: 'Terraform Interactive Guide',
      zhTitle: 'Terraform 基礎設施即程式碼互動圖解',
      category: 'infrastructure',
      categoryLabel: '雲端與基礎設施',
      accent: 'blue',
      url: 'https://beexify.github.io/terraform-guide/',
      repoUrl: 'https://github.com/beexify/terraform-guide',
      summary:
        '以 GCP（VPC / GCE / GCS / GKE / Cloud SQL / WIF）為主軸的互動式 IaC 教學：涵蓋宣告式原理、GCS 原生鎖定與 Drift 沙盒、DAG 並行與 for_each 避坑實測，以及零靜態金鑰 CI/CD 閉環。',
      tags: ['Terraform', 'GCP', 'IaC', 'GCS State', 'Modules', 'CI/CD'],
      topicCount: 4,
      updatedAt: '2026-12-17'
    }
  ]
};
