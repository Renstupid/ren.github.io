document.addEventListener('DOMContentLoaded', () => {
  const navbar = document.getElementById('navbar');
  const btn = document.getElementById('hamburgerBtn');
  const menu = document.querySelector('.nav-menu');

  // 導覽列捲動變色（載入時先執行一次，避免重新整理在頁面中段時漏掉狀態）
  if (navbar) {
    const updateNavbar = () => {
      navbar.classList.toggle('scrolled', window.scrollY > 10);
    };
    updateNavbar();
    window.addEventListener('scroll', updateNavbar, { passive: true });
  }

  // 手機版漢堡選單：獨立綁定一次點擊事件
  if (btn && menu) {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      menu.classList.toggle('active');
    });

    // 點擊選單內任一連結後自動收合
    menu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        menu.classList.remove('active');
      });
    });

    // 點擊導覽列以外區域自動收合
    document.addEventListener('click', (e) => {
      if (!e.target.closest('#navbar')) {
        menu.classList.remove('active');
      }
    });
  }
});

// 全螢幕載入遮罩（包在 IIFE 內避免變數撞名）
(() => {
  const startTime = Date.now();
  const minDisplayMs = 1500;

  const hideLoader = () => {
    const loader = document.getElementById('loader');
    if (!loader) return;
    const elapsed = Date.now() - startTime;
    const remaining = Math.max(0, minDisplayMs - elapsed);
    setTimeout(() => loader.classList.add('hidden'), remaining);
  };

  window.addEventListener('load', hideLoader);
  setTimeout(hideLoader, 3000);
})();

function goToMap() {
  window.open(
    'https://wkd.gg/minecraft/world-explorer/?s=1.egYyNi40LjGVv-u9xa6Qq2sAgASsn7UBoonWBYLsgEf5PuIyAAEOAQIEBgcTFBUXGSAhIiM&latest=release',
    '_blank',
    'noopener,noreferrer'
  );
}

function goToGithub() {
  window.open('https://github.com/Renstupid/', '_blank', 'noopener,noreferrer');
}

function goToYoutube() {
  window.open('https://www.youtube.com/', '_blank', 'noopener,noreferrer');
}

function goToThirdParty() {
  window.open('https://assetstore.unity.com/zh-CN', '_blank', 'noopener,noreferrer');
}