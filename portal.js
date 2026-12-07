(() => {
  const configs = {
    customer: {
      label: 'Customer', name: 'Customer workspace', avatar: 'C',
      intro: 'Find discounted surplus food, manage your orders and keep collection or delivery details together.',
      metrics: [['Available bundles', 'Browse listings', 'Search participating outlets'], ['Your orders', 'Order history', 'View current and previous orders'], ['Payment records', 'Payment history', 'Review submitted payment proofs']],
      nav: [['Overview','⌂'],['Browse surplus food','⌕'],['My orders','▤'],['Order & payment history','▧'],['My profile','○']]
    },
    partner: {
      label: 'Food partner', name: 'Food partner workspace', avatar: 'P',
      intro: 'Submit daily surplus bundles for your registered outlets and monitor sales, remaining quantities and payouts.',
      metrics: [['Surplus listings','Listing management','Create and review your daily listings'],['Sales overview','Sales history','View outlet sales and quantities sold'],['Partner statements','Payout history','Review weekly settlement statements']],
      nav: [['Overview','⌂'],['Create surplus listing','＋'],['Manage listings','▦'],['Listing history','◷'],['Sales & payouts','▤'],['Verify pickup code','✓'],['Donation consent','♡'],['Partner profile','○']]
    },
    admin: {
      label: 'Admin', name: 'Admin workspace', avatar: 'A',
      intro: 'Coordinate marketplace operations, including partner and outlet records, listings, orders, payment checks and settlements.',
      metrics: [['Partner & outlets','Registration','Manage partner and outlet information'],['Orders & payments','Verification','Review order and payment status'],['Weekly settlements','Payout records','Calculate partner amount after commission']],
      nav: [['Overview','⌂'],['Partners & outlets','♧'],['Review listings','▦'],['Customer orders','▤'],['Payment verification','✓'],['Delivery arrangements','↗'],['Promotion codes','％'],['Commission rates','⅟'],['Partner settlements','＄'],['Unsold food & donations','♡'],['Reports','▧']]
    },
    founder: {
      label: 'Founder', name: 'Founder workspace', avatar: 'F',
      intro: 'Monitor the marketplace through food rescue, partner and outlet sales, unsold bundles, donations and reports.',
      metrics: [['Food rescued','Impact overview','View quantity and estimated value'],['Partner & outlet sales','Marketplace performance','Compare sales by partner and outlet'],['Reports','Operational insights','Review unsold food and completed donations']],
      nav: [['Overview','⌂'],['Food rescued','♧'],['Partner & outlet sales','▤'],['Unsold food & donations','♡'],['Reports','▧']]
    }
  };
  const params = new URLSearchParams(window.location.search);
  const role = params.get('role') || 'customer';
  const config = configs[role] || configs.customer;
  const nav = document.getElementById('portalNav');
  const content = document.getElementById('portalContent');
  const sidebar = document.getElementById('portalSidebar');
  const menuToggle = document.getElementById('portalMobileToggle');

  document.title = `${config.label} Workspace — Green Hero`;
  document.getElementById('portalRoleCaption').textContent = `${config.label.toUpperCase()} NAVIGATION`;
  document.getElementById('portalUserName').textContent = `Demo ${config.label.toLowerCase()}`;
  document.getElementById('portalUserRole').textContent = `${config.label} · Prototype preview`;
  document.getElementById('portalAvatar').textContent = config.avatar;
  document.getElementById('portalBreadcrumb').textContent = `Green Hero / ${config.label} / Overview`;

  const makeOverview = () => {
    content.innerHTML = `
      <p class="portal-page-kicker">GREEN HERO · ${config.label.toUpperCase()}</p>
      <h1>Welcome to your workspace.</h1>
      <p class="portal-welcome">${config.intro}</p>
      <p class="portal-demo-notice"><strong>Prototype navigation:</strong> These menu items establish the planned screens for this role. Their individual workflows and live data will be added in the next stage. No real account or marketplace data is connected.</p>
      <section class="portal-overview-grid" aria-label="Workspace sections">
        ${config.metrics.map(m => `<article class="portal-overview-card"><span>${m[0]}</span><strong>${m[1]}</strong><small>${m[2]}</small></article>`).join('')}
      </section>
      <section class="portal-next-card"><div><h2>Continue building Green Hero</h2><p>Select a section from the navigation to see its planned purpose. The dashboard is a starting shell for the role-specific prototype screens.</p></div><span class="portal-next-tag">WORKSPACE OVERVIEW</span></section>
      <section class="portal-placeholder"><div class="portal-placeholder-mark">✳</div><h2>${config.name}</h2><p>Choose an item from the left navigation. This prototype shell is ready for the next screen to be designed.</p></section>`;
  };

  const makePlaceholder = (label, icon) => {
    document.getElementById('portalBreadcrumb').textContent = `Green Hero / ${config.label} / ${label}`;
    content.innerHTML = `
      <p class="portal-page-kicker">${config.label.toUpperCase()} WORKSPACE</p>
      <h1>${label}</h1>
      <p class="portal-welcome">This section belongs to the ${config.label.toLowerCase()} workspace.</p>
      <p class="portal-demo-notice"><strong>Navigation ready:</strong> This is a planned screen in the Green Hero prototype. Its form, tables and workflow will be designed in the next stage using the case study and agreed requirements.</p>
      <section class="portal-placeholder"><div class="portal-placeholder-mark">${icon}</div><h2>${label}</h2><p>The navigation is connected. The detailed screen content has not been implemented yet.</p></section>`;
  };

  config.nav.forEach(([label, icon], index) => {
    const a = document.createElement('a');
    a.href = index === 0 ? '#overview' : `#${encodeURIComponent(label.toLowerCase().replace(/[^a-z0-9]+/g,'-'))}`;
    a.className = index === 0 ? 'active' : '';
    a.innerHTML = `<span class="portal-nav-icon" aria-hidden="true">${icon}</span><span>${label}</span>`;
    a.addEventListener('click', event => {
      event.preventDefault();
      nav.querySelectorAll('a').forEach(item => item.classList.remove('active'));
      a.classList.add('active');
      const rolePages = window.GreenHeroPages?.[role]?.pages || {};
      if (rolePages[label]) {
        document.getElementById('portalBreadcrumb').textContent = `Green Hero / ${config.label} / ${label}`;
        rolePages[label]({ content, go });
        window.scrollTo(0, 0);
      } else if (index === 0) {
        document.getElementById('portalBreadcrumb').textContent = `Green Hero / ${config.label} / Overview`;
        makeOverview();
      } else {
        makePlaceholder(label, icon);
      }
      if (window.innerWidth <= 760) {
        sidebar.classList.remove('nav-open');
        menuToggle?.setAttribute('aria-expanded', 'false');
        if (menuToggle) menuToggle.textContent = 'Menu ☰';
      }
    });
    nav.appendChild(a);
  });

  // Role pages (e.g. partner.js) can move to another menu item with go('Label') or a data-go="Label" button
  function go(label) {
    const link = [...nav.querySelectorAll('a')].find(a => a.textContent.trim().endsWith(label));
    if (link) { link.click(); return; }
    // Internal journey screens (e.g. Food details and Checkout) do not need sidebar items.
    const rolePages = window.GreenHeroPages?.[role]?.pages || {};
    if (rolePages[label]) {
      document.getElementById('portalBreadcrumb').textContent = `Green Hero / ${config.label} / ${label}`;
      rolePages[label]({ content, go });
      window.scrollTo(0, 0);
    }
  }
  content.addEventListener('click', event => {
    const target = event.target.closest('[data-go]');
    if (target) { event.preventDefault(); go(target.dataset.go); }
  });
  window.GreenHeroPages?.[role]?.init?.({ content, go });

  menuToggle?.addEventListener('click', () => {
    const open = !sidebar.classList.contains('nav-open');
    sidebar.classList.toggle('nav-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.textContent = open ? 'Close ×' : 'Menu ☰';
  });
  if (window.GreenHeroPages?.[role]?.pages?.Overview) go('Overview'); else makeOverview();
})();
