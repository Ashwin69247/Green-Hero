(() => {
  const menuToggle = document.getElementById('menuToggle');
  const mainNav = document.getElementById('mainNav');
  const filterButtons = [...document.querySelectorAll('.filter-chip')];
  const foodCards = [...document.querySelectorAll('.food-card')];
  const searchInput = document.getElementById('foodSearch');
  const noResults = document.getElementById('noResults');
  const portalMenu = document.querySelector('.portal-menu');

  if (menuToggle && mainNav) {
    menuToggle.addEventListener('click', () => {
      const open = menuToggle.getAttribute('aria-expanded') !== 'true';
      menuToggle.setAttribute('aria-expanded', String(open));
      menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
      mainNav.classList.toggle('open', open);
    });

    mainNav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        mainNav.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.setAttribute('aria-label', 'Open navigation');
      });
    });

    document.addEventListener('click', event => {
      if (window.innerWidth <= 760 && !mainNav.contains(event.target) && !menuToggle.contains(event.target)) {
        mainNav.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.setAttribute('aria-label', 'Open navigation');
      }
    });
  }


  if (portalMenu) {
    document.addEventListener('click', event => {
      if (!portalMenu.contains(event.target)) portalMenu.removeAttribute('open');
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') portalMenu.removeAttribute('open');
    });
  }

  let activeFilter = 'all';
  function filterFood() {
    const query = (searchInput?.value || '').trim().toLowerCase();
    let visibleCount = 0;

    foodCards.forEach(card => {
      const categoryMatches = activeFilter === 'all' || card.dataset.category === activeFilter;
      const textMatches = !query || `${card.dataset.search || ''} ${card.textContent}`.toLowerCase().includes(query);
      const show = categoryMatches && textMatches;
      card.hidden = !show;
      if (show) visibleCount += 1;
    });

    if (noResults) noResults.hidden = visibleCount > 0;
  }

  filterButtons.forEach(button => {
    button.addEventListener('click', () => {
      activeFilter = button.dataset.filter || 'all';
      filterButtons.forEach(item => {
        const active = item === button;
        item.classList.toggle('active', active);
        item.setAttribute('aria-pressed', String(active));
      });
      filterFood();
    });
  });

  searchInput?.addEventListener('input', filterFood);

  // Smooth-scroll anchors with a reduced-motion-friendly browser fallback.
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', event => {
      const targetId = link.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const target = document.querySelector(targetId);
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      if (history.replaceState) history.replaceState(null, '', targetId);
    });
  });
})();
