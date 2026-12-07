/* Green Hero — Founder workspace pages (FO1–FO4)
   Read-only views over the shared sample data in data.js. */
(() => {
  const GH = window.GreenHeroData;
  const { esc, RM, badge, fmtDate, fmtShort, today, dayOffset, addDays } = GH;
  const S = () => GH.state;
  const head = (title, intro) => GH.head('FOUNDER WORKSPACE', title, intro);

  // Period filter shared by all founder pages
  let period = 7;
  const range = () => ({ from: dayOffset(-(period - 1)), to: today() });
  const periodBar = () => `<div class="gh-filters gh-period"><label class="gh-field"><span>Period</span><select id="fPeriod">${GH.options([[7, 'Last 7 days'], [14, 'Last 14 days'], [21, 'Last 21 days']], period)}</select></label><span class="gh-hint" id="fRange"></span></div>`;
  const bindPeriod = (content, draw) => {
    const sel = content.querySelector('#fPeriod');
    const run = () => { period = Number(sel.value); const r = range(); content.querySelector('#fRange').textContent = `${fmtDate(r.from)} – ${fmtDate(r.to)}`; draw(r); };
    sel.onchange = run; run();
  };
  const live = ({ from, to }) => S().listings.filter(l => GH.isLive(l) && l.date >= from && l.date <= to);
  const days = ({ from, to }) => { const out = []; for (let d = from; d <= to; d = addDays(d, 1)) out.push(d); return out; };
  const donatedIn = ({ from, to }) => S().listings.filter(l => l.handoff?.status === 'Completed' && (l.handoff.completedOn || l.date) >= from && (l.handoff.completedOn || l.date) <= to);
  const donatedBundlesValue = l => { // value donated bundles at their listed price, smallest bundles first
    let n = l.handoff.bundles, v = 0, p = 0;
    for (const b of [...l.bundles].sort((a, c) => a.price - c.price)) { const k = Math.min(n, b.listed - b.sold); v += k * b.price; p += k * b.size; n -= k; }
    return { value: v, pieces: p };
  };
  const card = (label, value, sub) => `<article class="portal-overview-card"><span>${label}</span><strong>${value}</strong><small>${sub}</small></article>`;

  const pages = {};

  /* ===== FO1: Dashboard ===== */
  pages['Overview'] = ({ content }) => {
    content.innerHTML = `<p class="portal-page-kicker">GREEN HERO · FOUNDER</p><h1>Marketplace performance</h1><p class="portal-welcome">How Green Hero is doing across all partners and outlets.</p>${periodBar()}<div id="fBody"></div>`;
    bindPeriod(content, r => {
      const ls = live(r), don = donatedIn(r);
      const sales = ls.reduce((a, l) => a + GH.value(l), 0), bundles = ls.reduce((a, l) => a + GH.sold(l), 0);
      const listedN = ls.reduce((a, l) => a + GH.listed(l), 0);
      const commission = S().partners.reduce((a, p) => a + ls.filter(l => GH.outlet(l.outletId).partnerId === p.id).reduce((x, l) => x + GH.value(l) * GH.rateOn(p.id, l.date) / 100, 0), 0);
      const rescuedPieces = ls.reduce((a, l) => a + GH.pieces(l), 0) + don.reduce((a, l) => a + donatedBundlesValue(l).pieces, 0);
      const daily = days(r).map(d => ({ k: fmtDate(d), short: fmtShort(d), v: ls.filter(l => l.date === d).reduce((a, l) => a + GH.value(l), 0) }));
      const byPartner = S().partners.map(p => { const g = ls.filter(l => GH.outlet(l.outletId).partnerId === p.id); return { p, sales: g.reduce((a, l) => a + GH.value(l), 0), bundles: g.reduce((a, l) => a + GH.sold(l), 0) }; }).filter(x => x.bundles).sort((a, b) => b.sales - a.sales);
      content.querySelector('#fBody').innerHTML = `
        <section class="portal-overview-grid gh-grid-4">
          ${card('Total sales', RM(sales), `${bundles} bundles sold`)}
          ${card('Green Hero commission', RM(commission), `${GH.pct(sales ? commission / sales : 0)} of sales`)}
          ${card('Sell-through rate', GH.pct(listedN ? bundles / listedN : 0), `${bundles} of ${listedN} bundles listed`)}
          ${card('Food rescued', `${rescuedPieces.toLocaleString()} pcs`, `${don.length} donations completed`)}
        </section>
        <section class="gh-panel"><div class="gh-panel-head"><h2>Daily sales</h2><span class="gh-hint">Hover a bar for the exact value</span></div>${GH.barChart(daily, RM, 'Daily sales value')}</section>
        <section class="gh-two-panels">
          <section class="gh-panel"><h2>Partners by sales</h2><div class="gh-table-wrap"><table class="gh-table"><thead><tr><th>Partner</th><th class="gh-num">Bundles</th><th class="gh-num">Sales</th><th>Share</th></tr></thead><tbody>
            ${byPartner.map(x => `<tr><td>${esc(x.p.name)}</td><td class="gh-num">${x.bundles}</td><td class="gh-num">${RM(x.sales)}</td><td><div class="gh-share"><div style="width:${sales ? x.sales / sales * 100 : 0}%"></div></div><small>${GH.pct(sales ? x.sales / sales : 0)}</small></td></tr>`).join('')}
          </tbody></table></div></section>
          <section class="gh-panel"><h2>Marketplace at a glance</h2><dl class="gh-dl">
            <dt>Active partners</dt><dd>${S().partners.filter(p => p.status === 'Active').length} of ${S().partners.length}</dd>
            <dt>Active outlets</dt><dd>${S().outlets.filter(o => o.status === 'Active').length} of ${S().outlets.length}</dd>
            <dt>Listings published</dt><dd>${ls.length}</dd>
            <dt>Unsold bundles</dt><dd>${ls.filter(l => GH.status(l) === 'Closed').reduce((a, l) => a + GH.remaining(l), 0)}</dd>
            <dt>Promotion codes active</dt><dd>${S().promos.filter(p => GH.promoState(p) === 'Active').length}</dd>
          </dl></section>
        </section>`;
    });
  };

  /* ===== FO2: Food rescued ===== */
  pages['Food rescued'] = ({ content }) => {
    content.innerHTML = head('Food rescued', 'Surplus food that was saved from waste, either sold to customers through Green Hero or donated after the selling period.') + `${periodBar()}<div id="fBody"></div>`;
    bindPeriod(content, r => {
      const ls = live(r), don = donatedIn(r);
      const soldB = ls.reduce((a, l) => a + GH.sold(l), 0), soldP = ls.reduce((a, l) => a + GH.pieces(l), 0), soldV = ls.reduce((a, l) => a + GH.value(l), 0);
      const dv = don.map(donatedBundlesValue);
      const donB = don.reduce((a, l) => a + l.handoff.bundles, 0), donP = dv.reduce((a, x) => a + x.pieces, 0), donV = dv.reduce((a, x) => a + x.value, 0);
      const daily = days(r).map(d => ({ k: fmtDate(d), short: fmtShort(d), v: ls.filter(l => l.date === d).reduce((a, l) => a + GH.pieces(l), 0) + don.filter(l => (l.handoff.completedOn || l.date) === d).reduce((a, l) => a + donatedBundlesValue(l).pieces, 0) }));
      const cats = [...new Set(ls.map(l => l.category))].map(c => { const g = ls.filter(l => l.category === c), gd = don.filter(l => l.category === c); return { c, b: g.reduce((a, l) => a + GH.sold(l), 0) + gd.reduce((a, l) => a + l.handoff.bundles, 0), p: g.reduce((a, l) => a + GH.pieces(l), 0) + gd.reduce((a, l) => a + donatedBundlesValue(l).pieces, 0), v: g.reduce((a, l) => a + GH.value(l), 0) + gd.reduce((a, l) => a + donatedBundlesValue(l).value, 0) }; }).sort((a, b) => b.p - a.p);
      content.querySelector('#fBody').innerHTML = `
        <section class="portal-overview-grid gh-grid-4">
          ${card('Bundles rescued', (soldB + donB).toLocaleString(), `${soldB} sold · ${donB} donated`)}
          ${card('Food items rescued', `${(soldP + donP).toLocaleString()} pcs`, `${soldP} sold · ${donP} donated`)}
          ${card('Estimated value', RM(soldV + donV), `${RM(soldV)} sold · ${RM(donV)} donated`)}
          ${card('Average per day', `${Math.round((soldP + donP) / period)} pcs`, `over ${period} days`)}
        </section>
        <section class="gh-panel"><div class="gh-panel-head"><h2>Food items rescued per day</h2><span class="gh-hint">Pieces sold + donated</span></div>${GH.barChart(daily, v => `${v} pieces`, 'Food items rescued per day')}</section>
        <section class="gh-panel"><h2>By food category</h2><div class="gh-table-wrap"><table class="gh-table"><thead><tr><th>Category</th><th class="gh-num">Bundles</th><th class="gh-num">Pieces</th><th class="gh-num">Estimated value</th></tr></thead><tbody>
          ${cats.map(x => `<tr><td>${esc(x.c)}</td><td class="gh-num">${x.b}</td><td class="gh-num">${x.p}</td><td class="gh-num">${RM(x.v)}</td></tr>`).join('')}
        </tbody><tfoot><tr><td>Total</td><td class="gh-num">${soldB + donB}</td><td class="gh-num">${soldP + donP}</td><td class="gh-num">${RM(soldV + donV)}</td></tr></tfoot></table></div>
        <p class="gh-hint">Estimated value = the surplus selling price of every bundle sold, plus donated bundles valued at the price they were listed at.</p></section>`;
    });
  };

  /* ===== FO3: Partner & outlet sales ===== */
  pages['Partner & outlet sales'] = ({ content }) => {
    content.innerHTML = head('Partner & outlet sales', 'Sales made through the marketplace by each food partner and each of their outlets.') + `${periodBar()}<div id="fBody"></div>`;
    bindPeriod(content, r => {
      const ls = live(r), total = ls.reduce((a, l) => a + GH.value(l), 0);
      const row = g => ({ n: g.length, listed: g.reduce((a, l) => a + GH.listed(l), 0), sold: g.reduce((a, l) => a + GH.sold(l), 0), sales: g.reduce((a, l) => a + GH.value(l), 0) });
      const parts = S().partners.map(p => ({ p, ...row(ls.filter(l => GH.outlet(l.outletId).partnerId === p.id)), outlets: GH.outletsOf(p.id).map(o => ({ o, ...row(ls.filter(l => l.outletId === o.id)) })).filter(x => x.n) })).filter(x => x.n).sort((a, b) => b.sales - a.sales);
      const tr = (name, x, cls, sub) => `<tr class="${cls}"><td>${name}${sub ? `<br><small>${sub}</small>` : ''}</td><td class="gh-num">${x.n}</td><td class="gh-num">${x.sold} / ${x.listed}</td><td class="gh-num">${GH.pct(x.listed ? x.sold / x.listed : 0)}</td><td class="gh-num">${RM(x.sales)}</td><td><div class="gh-share"><div style="width:${total ? x.sales / total * 100 : 0}%"></div></div><small>${GH.pct(total ? x.sales / total : 0)}</small></td></tr>`;
      content.querySelector('#fBody').innerHTML = `
        <section class="gh-panel"><div class="gh-panel-head"><h2>Total ${RM(total)}</h2><button class="gh-btn gh-btn-outline gh-btn-sm" id="fCsv">Download CSV</button></div>
        <div class="gh-table-wrap"><table class="gh-table"><thead><tr><th>Partner / outlet</th><th class="gh-num">Listings</th><th class="gh-num">Bundles sold / listed</th><th class="gh-num">Sell-through</th><th class="gh-num">Sales</th><th>Share of sales</th></tr></thead><tbody>
          ${parts.map(x => tr(`<strong>${esc(x.p.name)}</strong>`, x, 'gh-row-group', `${x.outlets.length} outlet(s)`) + x.outlets.map(y => tr(`<span class="gh-indent">${esc(y.o.name)}</span>`, y, 'gh-row-sub')).join('')).join('')}
        </tbody></table></div></section>`;
      content.querySelector('#fCsv').onclick = () => GH.csv(`partner-outlet-sales-${r.from}-to-${r.to}.csv`, [['Partner', 'Outlet', 'Listings', 'Bundles listed', 'Bundles sold', 'Sales (RM)'], ...parts.flatMap(x => x.outlets.map(y => [x.p.name, y.o.name, y.n, y.listed, y.sold, y.sales.toFixed(2)]))]);
    });
  };

  /* ===== FO4: Unsold food & donations report ===== */
  pages['Unsold food & donations'] = ({ content }) => {
    content.innerHTML = head('Unsold food & donations', 'Food left unsold after selling periods closed, and donations that have been completed.') + `${periodBar()}<div id="fBody"></div>`;
    bindPeriod(content, r => {
      const closed = live(r).filter(l => GH.status(l) === 'Closed');
      const unsold = closed.filter(l => GH.remaining(l) > 0);
      const don = donatedIn(r).sort((a, b) => (b.handoff.completedOn || b.date).localeCompare(a.handoff.completedOn || a.date));
      const uB = unsold.reduce((a, l) => a + GH.remaining(l), 0), uP = unsold.reduce((a, l) => a + GH.unsoldPieces(l), 0), uV = unsold.reduce((a, l) => a + GH.unsoldValue(l), 0);
      const dB = don.reduce((a, l) => a + l.handoff.bundles, 0);
      const byOutlet = S().outlets.map(o => { const g = unsold.filter(l => l.outletId === o.id), gd = don.filter(l => l.outletId === o.id); return { o, listedB: closed.filter(l => l.outletId === o.id).reduce((a, l) => a + GH.listed(l), 0), uB: g.reduce((a, l) => a + GH.remaining(l), 0), uP: g.reduce((a, l) => a + GH.unsoldPieces(l), 0), dB: gd.reduce((a, l) => a + l.handoff.bundles, 0) }; }).filter(x => x.listedB);
      content.querySelector('#fBody').innerHTML = `
        <section class="portal-overview-grid gh-grid-4">
          ${card('Unsold bundles', uB, `${uP} pieces · ${RM(uV)} at listed price`)}
          ${card('Unsold rate', GH.pct(closed.reduce((a, l) => a + GH.listed(l), 0) ? uB / closed.reduce((a, l) => a + GH.listed(l), 0) : 0), 'of bundles listed')}
          ${card('Donations completed', don.length, `${dB} bundles handed over`)}
          ${card('Unsold food donated', GH.pct(uB ? Math.min(1, dB / uB) : 0), 'of unsold bundles')}
        </section>
        <section class="gh-panel"><h2>Unsold food by outlet</h2><div class="gh-table-wrap"><table class="gh-table"><thead><tr><th>Outlet</th><th>Partner</th><th class="gh-num">Bundles listed</th><th class="gh-num">Unsold bundles</th><th class="gh-num">Unsold pieces</th><th class="gh-num">Unsold rate</th><th class="gh-num">Bundles donated</th></tr></thead><tbody>
          ${byOutlet.map(x => `<tr><td>${esc(x.o.name)}</td><td>${esc(GH.partner(x.o.partnerId).name)}</td><td class="gh-num">${x.listedB}</td><td class="gh-num">${x.uB}</td><td class="gh-num">${x.uP}</td><td class="gh-num">${GH.pct(x.listedB ? x.uB / x.listedB : 0)}</td><td class="gh-num">${x.dB}</td></tr>`).join('')}
        </tbody></table></div></section>
        <section class="gh-panel"><h2>Completed donations (${don.length})</h2><div class="gh-table-wrap"><table class="gh-table"><thead><tr><th>Date</th><th>Partner / outlet</th><th>Food</th><th>Recipient</th><th class="gh-num">Bundles</th><th class="gh-num">Pieces</th></tr></thead><tbody>
          ${don.map(l => `<tr><td>${fmtDate(l.handoff.completedOn || l.date)}</td><td>${esc(GH.partnerOf(l).name)}<br><small>${esc(GH.outlet(l.outletId).name)}</small></td><td>${esc(l.description)}</td><td>${esc(l.handoff.org)}</td><td class="gh-num">${l.handoff.bundles}</td><td class="gh-num">${donatedBundlesValue(l).pieces}</td></tr>`).join('') || `<tr><td colspan="6" class="gh-empty">No completed donations in this period.</td></tr>`}
        </tbody></table></div></section>`;
    });
  };

  window.GreenHeroPages = window.GreenHeroPages || {};
  window.GreenHeroPages.founder = {
    pages,
    init() { GH.mountShell('founder', { name: 'Aisyah Rahim', sub: 'Green Hero · Founder', initials: 'AR' }); }
  };
})();
