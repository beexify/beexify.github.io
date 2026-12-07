/**
 * Knowledge Atlas Child Site Configuration.
 * Load BEFORE `registry.js` and `ka.js`.
 */
window.KA_SITE = {
  id: 'new-knowledge-repo',
  title: 'New Knowledge Guide',
  zhTitle: '互動知識圖解手冊',
  accent: 'teal', // 'teal' | 'emerald' | 'blue' | 'amber' | 'violet' | 'rose'
  repoUrl: 'https://github.com/beexify/new-knowledge-repo',
  navMode: 'auto', // 'auto' | 'links' | 'dropdown'
  showPager: true,
  pages: [
    { id: 'home', title: '總覽', shortTitle: '總覽', path: 'index.html' },
    { id: 'topic-template', title: '第 1 課：示範主題', shortTitle: '01 示範主題', path: 'topics/_template/index.html' }
  ]
};
