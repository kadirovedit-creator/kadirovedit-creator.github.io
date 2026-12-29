(() => {
  const toggleBtn = document.getElementById('btn-mobile-menu');
  const drawer = document.getElementById('side-drawer');
  const backdrop = document.getElementById('drawer-backdrop');
  const closeBtn = document.getElementById('drawer-close-btn');
  const profileBtn = document.getElementById('drawer-profile-btn');
  if (!toggleBtn || !drawer || !backdrop) return;

  let isOpen = false;
  let touchStartX = 0;
  let touchStartY = 0;

  function setDrawerOpen(open) {
    isOpen = !!open;
    drawer.classList.toggle('is-open', isOpen);
    backdrop.classList.toggle('is-open', isOpen);
    toggleBtn.classList.toggle('is-open', isOpen);
    toggleBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    drawer.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
    backdrop.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
    document.body.classList.toggle('drawer-open', isOpen);
    if (isOpen) syncDrawerProfile();
  }

  function syncDrawerProfile() {
    const nickEl = document.getElementById('drawer-nick');
    const subEl = document.getElementById('drawer-sub');
    const avatarWrap = document.getElementById('drawer-avatar-wrap');
    const navUser = document.getElementById('nav-username');
    const navCab = document.getElementById('btn-open-cabinet');
    const navHead = document.getElementById('nav-head-avatar');

    if (!nickEl || !avatarWrap) return;
    const isLoggedIn = navCab && !navCab.classList.contains('hidden');
    if (isLoggedIn && navUser) {
      const name = (navUser.textContent || 'Kabinet').trim();
      nickEl.textContent = name;
      if (subEl) subEl.textContent = 'Shaxsiy kabinet';
      if (navHead && navHead.width > 0) {
        try {
          const dataUrl = navHead.toDataURL('image/png');
          avatarWrap.innerHTML = `<img src="${dataUrl}" alt="${name}" />`;
          return;
        } catch {}
      }
      avatarWrap.textContent = name.slice(0, 1).toUpperCase();
    } else if (navCab) {
      nickEl.textContent = 'Mehmon';
      if (subEl) subEl.textContent = 'Hisobga kirish';
      avatarWrap.textContent = 'C';
    }
  }

  toggleBtn.addEventListener('click', () => setDrawerOpen(!isOpen));
  backdrop.addEventListener('click', () => setDrawerOpen(false));
  if (closeBtn) closeBtn.addEventListener('click', () => setDrawerOpen(false));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen) setDrawerOpen(false);
  });

  drawer.querySelectorAll('.drawer-link').forEach((link) => {
    link.addEventListener('click', () => setDrawerOpen(false));
  });

  // On homepage, tapping drawer profile opens login or cabinet modal
  if (profileBtn && profileBtn.tagName === 'BUTTON') {
    profileBtn.addEventListener('click', () => {
      setDrawerOpen(false);
      const navCab = document.getElementById('btn-open-cabinet');
      const navLogin = document.getElementById('btn-open-login');
      if (navCab && !navCab.classList.contains('hidden')) {
        navCab.click();
      } else if (navLogin) {
        navLogin.click();
      }
    });
  }

  // Swipe right to close
  drawer.addEventListener('touchstart', (e) => {
    if (!isOpen || !e.touches || !e.touches[0]) return;
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  }, { passive: true });

  drawer.addEventListener('touchend', (e) => {
    if (!isOpen || !e.changedTouches || !e.changedTouches[0]) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = Math.abs(e.changedTouches[0].clientY - touchStartY);
    if (dx > 60 && dx > dy * 1.3) {
      setDrawerOpen(false);
    }
  }, { passive: true });

  // Active link highlight (both mobile drawer and desktop navbar)
  function setActiveNav(key) {
    drawer.querySelectorAll('.drawer-link').forEach((a) => {
      a.classList.toggle('is-active', a.dataset.nav === key);
    });
    document.querySelectorAll('#nav-links a[data-nav]').forEach((a) => {
      a.classList.toggle('is-active', a.dataset.nav === key);
    });
  }

  // Navbar scrolled state via IntersectionObserver (zero scroll event listener)
  const navbar = document.getElementById('navbar');
  const sentinel = document.getElementById('scroll-sentinel');
  if (navbar && sentinel && 'IntersectionObserver' in window) {
    const navObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          navbar.classList.toggle('is-scrolled', !en.isIntersecting);
        });
      },
      { threshold: 0 }
    );
    navObs.observe(sentinel);
  }

  if (window.location.pathname.startsWith('/mods')) {
    setActiveNav('mods');
  } else {
    const sections = ['hero', 'features', 'versions', 'download', 'rules']
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    setActiveNav('hero');
    if (sections.length && 'IntersectionObserver' in window) {
      const obs = new IntersectionObserver(
        (entries) => {
          const visible = entries
            .filter((en) => en.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
          if (visible && visible.target.id) {
            setActiveNav(visible.target.id);
          }
        },
        { rootMargin: '-25% 0px -55% 0px', threshold: [0.05, 0.25, 0.5] }
      );
      sections.forEach((sec) => obs.observe(sec));
    }
  }
})();
