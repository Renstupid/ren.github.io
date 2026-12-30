window.addEventListener('scroll', function () {
    const navbar = document.getElementById('navbar');
    const btn = document.getElementById("hamburgerBtn");
    const menu = document.querySelector(".nav-menu");

    btn.addEventListener("click", () => {
      menu.classList.toggle("active");
    });

    if (window.scrollY > 10) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  function goToMap() {
    window.open("https://wkd.gg/minecraft/world-explorer/?s=1.egYyNi40LjGVv-u9xa6Qq2sAgASsn7UBoonWBYLsgEf5PuIyAAEOAQIEBgcTFBUXGSAhIiM&latest=release", "_blank");
  }
  function goToGithub() {
    window.open("https://github.com/Renstupid/", "_blank");
  }
  function goToYoutube() {
    window.open("https://www.youtube.com/", "_blank");
  }
  function goToThirdParty() {
    window.open("https://assetstore.unity.com/zh-CN", "_blank");
  }

  
  
  