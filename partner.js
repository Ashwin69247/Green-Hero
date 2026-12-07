/* Green Hero — Food Partner workspace pages (FP1–FP10)
   Uses the shared sample data in data.js. The signed-in demo partner is Roti Lane Bakery (P1). */
(() => {
  const GH = window.GreenHeroData;
  const { esc, RM, badge, fmtDate, today, dayOffset, nowHM, weekStart } = GH;
  const PID = 'P1';
  const CATEGORIES = ['Bread & pastries', 'Cakes & desserts', 'Cooked meals', 'Groceries & produce', 'Beverages', 'Mixed items'];

  const me = () => GH.partner(PID);
  const myOutlets = () => GH.outletsOf(PID);
  const activeOutlets = () => myOutlets().filter(o => o.status === 'Active');
  const mine = () => GH.state.listings.filter(l => GH.outlet(l.outletId).partnerId === PID);
  const myOrders = () => GH.state.orders.filter(o => { const l = GH.listing(o.listingId); return l && GH.outlet(l.outletId).partnerId === PID; });
  const outletName = id => GH.outlet(id).name;
  const head = (title, intro) => GH.head('FOOD PARTNER WORKSPACE', title, intro);
  const outletOptions = (sel, all) => GH.options(myOutlets().map(o => [o.id, o.name + (o.status === 'Active' ? '' : ' (inactive)')]), sel, all ? 'All outlets' : '');
  const bundleLines = l => l.bundles.map(b => `<div class="gh-bundle-line"><strong>${b.size}-pc</strong> · ${RM(b.price)} · ${b.sold}/${b.listed} sold · <em>${b.listed - b.sold} left</em></div>`).join('');

  // FP10: recommended quantity = average sold for this outlet and bundle size over the last 7 closed days
  const recommend = (outletId, size) => {
    const from = dayOffset(-7);
    const rows = GH.state.listings.filter(l => l.outletId === outletId && l.date >= from && GH.status(l) === 'Closed').flatMap(l => l.bundles.filter(b => b.size === Number(size)));
    if (!rows.length) return null;
    return { qty: Math.max(1, Math.round(rows.reduce((a, b) => a + b.sold, 0) / rows.length)), days: rows.length };
  };

  const pages = {};

  /* ----- Overview ----- */
  pages['Overview'] = ({ content, go }) => {
    const t = today(), ws = weekStart(t);
    const todays = mine().filter(l => l.date === t && GH.isLive(l));
    const weekSales = mine().filter(l => GH.isLive(l) && l.date >= ws && l.date <= t).reduce((a, l) => a + GH.value(l), 0);
    const pendingDon = mine().filter(l => GH.donationInfo(l).eligible).length;
    const awaiting = myOrders().filter(o => o.fulfilment === 'Self collection' && o.payment.status === 'Verified' && !o.collectedAt && o.status !== 'Cancelled').length;
    const pendingApproval = mine().filter(l => l.approval === 'Pending').length;
    content.innerHTML = `
      <p class="portal-page-kicker">GREEN HERO · FOOD PARTNER</p>
      <h1>Welcome back, ${esc(me().contact.split(' ').slice(-2).join(' '))}.</h1>
      <p class="portal-welcome">${esc(me().name)} · ${activeOutlets().length} registered outlets</p>
      <section class="portal-overview-grid gh-grid-4">
        <article class="portal-overview-card"><span>Today's listings</span><strong>${todays.length}</strong><small>${todays.filter(l => GH.status(l) === 'Open').length} open · ${pendingApproval} awaiting approval</small></article>
        <article class="portal-overview-card"><span>Bundles remaining today</span><strong>${todays.reduce((a, l) => a + GH.remaining(l), 0)}</strong><small>of ${todays.reduce((a, l) => a + GH.listed(l), 0)} listed</small></article>
        <article class="portal-overview-card"><span>Sales this week</span><strong>${RM(weekSales)}</strong><small>Before ${GH.currentRate(PID)}% commission</small></article>
        <article class="portal-overview-card"><span>Awaiting your action</span><strong>${pendingDon + awaiting}</strong><small>${awaiting} pickups · ${pendingDon} donation decisions</small></article>
      </section>
      <section class="gh-panel">
        <div class="gh-panel-head"><h2>Today's listings</h2><button class="gh-btn" data-go="Create surplus listing">＋ Create surplus listing</button></div>
        ${todays.length ? `<div class="gh-table-wrap"><table class="gh-table"><thead><tr><th>Listing</th><th>Outlet</th><th>Selling period</th><th>Bundles</th><th>Status</th></tr></thead><tbody>
          ${todays.map(l => `<tr><td><strong>${l.id}</strong><br><small>${esc(l.description)}</small></td><td>${esc(outletName(l.outletId))}</td><td>${l.start} – ${l.end}</td><td>${bundleLines(l)}</td><td>${badge(GH.status(l))}</td></tr>`).join('')}
        </tbody></table></div>` : `<p class="gh-empty">No approved listings for today yet.</p>`}
      </section>
      <section class="gh-quick">
        <button class="gh-quick-card" data-go="Verify pickup code"><strong>Verify pickup code</strong><small>${awaiting} paid self-collection order(s) waiting</small></button>
        <button class="gh-quick-card" data-go="Donation consent"><strong>Donation consent</strong><small>${pendingDon} listing(s) with unsold food to review</small></button>
        <button class="gh-quick-card" data-go="Sales & payouts"><strong>Sales & payouts</strong><small>Weekly statements after commission</small></button>
      </section>
      <p class="gh-reset">Prototype sample data, shared by all workspaces. <button type="button" id="ghReset">Reset sample data</button></p>`;
    content.querySelector('#ghReset').onclick = () => { GH.reset(); go('Overview'); };
  };

  /* ----- Create surplus listing (FP2, FP3, FP4, FP5, FP10) ----- */
  pages['Create surplus listing'] = ({ content }) => {
    content.innerHTML = head('Create surplus listing', 'Submit surplus food for one of your registered outlets. Green Hero admin approves each listing before customers can see it.') + `
      <form class="gh-form" id="ghListingForm" novalidate>
        <div class="gh-alert gh-alert-error" id="ghFormErrors" hidden></div>
        <section class="gh-panel">
          <h2>1. Outlet and selling period</h2>
          <div class="gh-fields gh-cols-3">
            <label class="gh-field gh-span-3"><span>Registered outlet *</span><select name="outlet"><option value="">Select an outlet</option>${GH.options(activeOutlets().map(o => [o.id, o.name]), '')}</select><small id="ghOutletInfo">Only active outlets registered by Green Hero admin are shown.</small></label>
            <label class="gh-field"><span>Listing date *</span><input type="date" name="date" value="${today()}" min="${today()}"></label>
            <label class="gh-field"><span>Selling starts *</span><input type="time" name="start" value="18:00"></label>
            <label class="gh-field"><span>Selling ends *</span><input type="time" name="end" value="22:00"></label>
          </div>
        </section>
        <section class="gh-panel">
          <h2>2. Food details</h2>
          <div class="gh-fields gh-cols-3">
            <label class="gh-field gh-span-2"><span>Food description *</span><textarea name="description" rows="3" maxlength="200" placeholder="e.g. Assorted sourdough loaves and butter croissants"></textarea><small><span id="ghDescCount">0</span>/200 characters</small></label>
            <label class="gh-field"><span>Food category *</span><select name="category"><option value="">Select a category</option>${CATEGORIES.map(c => `<option>${esc(c)}</option>`).join('')}</select></label>
          </div>
        </section>
        <section class="gh-panel">
          <div class="gh-panel-head"><h2>3. Bundles, price and quantity</h2><button type="button" class="gh-btn gh-btn-outline" id="ghAddBundle">＋ Add bundle</button></div>
          <p class="gh-hint">Green Hero recommends a quantity from what sold at this outlet over the last 7 days. Accept, edit or reject each recommendation before submitting.</p>
          <div id="ghBundles"></div>
        </section>
        <div class="gh-actions"><button type="button" class="gh-btn gh-btn-outline" data-go="Manage listings">Cancel</button><button type="submit" class="gh-btn">Submit for approval</button></div>
      </form>`;

    const form = content.querySelector('#ghListingForm');
    const wrap = content.querySelector('#ghBundles');
    const rows = [{ size: 10, price: '', qty: '', decision: null }];

    const renderRows = () => {
      const oid = form.outlet.value;
      wrap.innerHTML = rows.map((r, i) => {
        const rec = oid && r.size ? recommend(oid, r.size) : null;
        r.rec = rec ? rec.qty : null;
        let recHtml;
        if (!oid) recHtml = `<div class="gh-rec gh-rec-muted">Select an outlet to see a recommended quantity.</div>`;
        else if (!rec) { r.decision = 'none'; recHtml = `<div class="gh-rec gh-rec-muted">No sales history for a ${esc(r.size || '?')}-piece bundle at this outlet. Enter your own quantity.</div>`; }
        else {
          if (r.decision === 'none') r.decision = null;
          const lbl = { accepted: 'Accepted', edited: 'Edited', rejected: 'Rejected' }[r.decision];
          recHtml = `<div class="gh-rec ${r.decision ? 'gh-rec-done' : ''}"><div><strong>Recommended: ${rec.qty} bundles</strong><small>Average sold over the last ${rec.days} day(s)</small></div>
            <div class="gh-rec-btns">${lbl ? `<span class="gh-rec-state">${lbl}</span><button type="button" class="gh-link" data-act="undo" data-i="${i}">Change</button>` :
            `<button type="button" class="gh-btn gh-btn-sm" data-act="accept" data-i="${i}">Accept</button><button type="button" class="gh-btn gh-btn-sm gh-btn-outline" data-act="edit" data-i="${i}">Edit</button><button type="button" class="gh-btn gh-btn-sm gh-btn-ghost" data-act="reject" data-i="${i}">Reject</button>`}</div></div>`;
        }
        const qtyLocked = rec && (r.decision === null || r.decision === 'accepted');
        return `<div class="gh-bundle-row">
          <label class="gh-field"><span>Bundle size (pieces) *</span><input type="number" min="1" max="100" step="1" data-f="size" data-i="${i}" value="${esc(r.size)}"></label>
          <label class="gh-field"><span>Selling price (RM) *</span><input type="number" min="0.01" step="0.01" data-f="price" data-i="${i}" value="${esc(r.price)}" placeholder="0.00"></label>
          <label class="gh-field"><span>Available quantity *</span><input type="number" min="1" step="1" data-f="qty" data-i="${i}" value="${esc(r.qty)}" ${qtyLocked ? 'readonly' : ''} placeholder="${qtyLocked && !r.decision ? 'Choose an option →' : 'Bundles'}"></label>
          ${recHtml}
          ${rows.length > 1 ? `<button type="button" class="gh-remove" data-act="remove" data-i="${i}" aria-label="Remove bundle">×</button>` : ''}
        </div>`;
      }).join('');
    };

    form.outlet.addEventListener('change', () => {
      const o = GH.outlet(form.outlet.value);
      content.querySelector('#ghOutletInfo').textContent = o ? `${o.address} · Collection time ${o.collection}` : 'Only active outlets registered by Green Hero admin are shown.';
      rows.forEach(r => { r.decision = null; r.qty = ''; });
      renderRows();
    });
    form.description.addEventListener('input', () => { content.querySelector('#ghDescCount').textContent = form.description.value.length; });
    content.querySelector('#ghAddBundle').onclick = () => { rows.push({ size: '', price: '', qty: '', decision: null }); renderRows(); };
    wrap.addEventListener('input', e => { const { i, f } = e.target.dataset; if (i !== undefined && f) rows[i][f] = e.target.value; });
    wrap.addEventListener('change', e => { if (e.target.dataset.f === 'size') { const r = rows[e.target.dataset.i]; r.decision = null; r.qty = ''; renderRows(); } });
    wrap.addEventListener('click', e => {
      const { act, i } = e.target.dataset; if (!act) return;
      const r = rows[i];
      if (act === 'accept') { r.decision = 'accepted'; r.qty = r.rec; }
      if (act === 'edit') { r.decision = 'edited'; r.qty = r.rec; }
      if (act === 'reject') { r.decision = 'rejected'; r.qty = ''; }
      if (act === 'undo') { r.decision = null; r.qty = ''; }
      if (act === 'remove') rows.splice(i, 1);
      renderRows();
      if (act === 'edit' || act === 'reject') wrap.querySelector(`[data-f="qty"][data-i="${i}"]`)?.focus();
    });
    renderRows();

    form.addEventListener('submit', e => {
      e.preventDefault();
      const errs = [];
      const v = { outletId: form.outlet.value, date: form.date.value, start: form.start.value, end: form.end.value, description: form.description.value.trim(), category: form.category.value };
      if (!v.outletId) errs.push('Select a registered outlet.');
      if (!v.date) errs.push('Enter the listing date.');
      else if (v.date < today()) errs.push('The listing date cannot be in the past.');
      if (!v.start || !v.end) errs.push('Enter the selling start and end times.');
      else if (v.end <= v.start) errs.push('The selling end time must be later than the start time.');
      else if (v.date === today() && v.end <= nowHM()) errs.push('This selling period has already ended today. Choose a later end time or date.');
      if (!v.description) errs.push('Enter a food description.');
      if (!v.category) errs.push('Select a food category.');
      const sizes = new Set();
      rows.forEach((r, i) => {
        const n = `Bundle ${i + 1}`;
        const size = Number(r.size), price = Number(r.price), qty = Number(r.qty);
        if (!Number.isInteger(size) || size < 1 || size > 100) errs.push(`${n}: bundle size must be a whole number from 1 to 100.`);
        else if (sizes.has(size)) errs.push(`${n}: a ${size}-piece bundle is already in this listing.`);
        sizes.add(size);
        if (!(price > 0)) errs.push(`${n}: enter a selling price greater than RM 0.00.`);
        if (r.rec !== null && r.decision === null && v.outletId) errs.push(`${n}: accept, edit or reject the recommended quantity.`);
        else if (!Number.isInteger(qty) || qty < 1) errs.push(`${n}: available quantity must be a whole number of at least 1.`);
      });
      if (v.outletId && v.date && v.start && v.end && v.end > v.start) {
        const clash = GH.state.listings.find(l => l.approval !== 'Rejected' && l.outletId === v.outletId && l.date === v.date && v.start < l.end && l.start < v.end);
        if (clash) errs.push(`${outletName(v.outletId)} already has listing ${clash.id} from ${clash.start} to ${clash.end} on this date.`);
      }
      const box = content.querySelector('#ghFormErrors');
      if (errs.length) { box.innerHTML = GH.errorList(errs); box.hidden = false; box.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
      const l = { id: GH.nextId('listing', 'L-'), ...v, bundles: rows.map(r => ({ size: Number(r.size), price: Number(Number(r.price).toFixed(2)), listed: Number(r.qty), sold: 0, recommendation: r.rec, decision: r.decision })), approval: 'Pending', submitted: `${today()} ${nowHM()}`, donation: null, handoff: null };
      GH.state.listings.push(l); GH.save();
      content.innerHTML = head('Listing submitted', 'Your listing has been sent to Green Hero admin. Customers will see it once it is approved.') + `
        <div class="gh-alert gh-alert-success"><strong>${l.id} submitted for ${esc(outletName(l.outletId))}</strong><br>${fmtDate(l.date)} · ${l.start} – ${l.end} · ${badge(GH.status(l))}</div>
        <section class="gh-panel"><h2>${esc(l.description)}</h2><p class="gh-hint">${esc(l.category)}</p>
          <div class="gh-table-wrap"><table class="gh-table"><thead><tr><th>Bundle</th><th>Price</th><th>Quantity</th><th>Recommendation</th></tr></thead><tbody>
          ${l.bundles.map(b => `<tr><td>${b.size}-piece bundle</td><td>${RM(b.price)}</td><td>${b.listed}</td><td>${b.recommendation ? `${b.recommendation} · ${b.decision}` : 'None available'}</td></tr>`).join('')}
          </tbody></table></div></section>
        <div class="gh-actions"><button class="gh-btn gh-btn-outline" data-go="Create surplus listing">Create another listing</button><button class="gh-btn" data-go="Manage listings">Go to Manage listings</button></div>`;
    });
  };

  /* ----- Manage listings (FP6) ----- */
  pages['Manage listings'] = ({ content }) => {
    const t = today();
    const cur = mine().filter(l => l.date >= t).sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start));
    content.innerHTML = head('Manage listings', 'Today\'s and upcoming listings, with their approval status and the quantities sold and remaining for each bundle.') + `
      <div class="gh-panel-head gh-bare"><span class="gh-hint">${cur.length} current or upcoming listing(s)</span><button class="gh-btn" data-go="Create surplus listing">＋ Create surplus listing</button></div>
      ${cur.length ? cur.map(l => `
      <section class="gh-panel gh-listing">
        <div class="gh-panel-head"><div><p class="gh-meta">${l.id} · ${fmtDate(l.date)} · ${l.start} – ${l.end}</p><h2>${esc(l.description)}</h2><p class="gh-meta">${esc(outletName(l.outletId))} · ${esc(l.category)}</p></div>${badge(GH.status(l))}</div>
        ${l.approval === 'Rejected' ? `<div class="gh-alert gh-alert-error"><strong>Rejected by admin:</strong> ${esc(l.rejectReason)}</div>` : ''}
        ${l.approval === 'Pending' ? `<div class="gh-alert gh-alert-warning">Waiting for Green Hero admin to approve this listing before it is shown to customers.</div>` : ''}
        ${l.bundles.map(b => { const p = b.listed ? Math.round(b.sold / b.listed * 100) : 0; return `
          <div class="gh-progress-row"><div class="gh-progress-label"><strong>${b.size}-piece bundle</strong><small>${RM(b.price)}</small></div>
          <div class="gh-progress"><div style="width:${p}%"></div></div>
          <div class="gh-progress-nums"><span><b>${b.listed}</b> listed</span><span><b>${b.sold}</b> sold</span><span><b>${b.listed - b.sold}</b> remaining</span></div></div>`; }).join('')}
      </section>`).join('') : `<section class="gh-panel"><p class="gh-empty">No current or upcoming listings. Create one to start selling tonight's surplus.</p></section>`}`;
  };

  /* ----- Listing history (FP6) ----- */
  pages['Listing history'] = ({ content }) => {
    content.innerHTML = head('Listing history', 'Every listing you have submitted, with the quantities listed, sold and remaining.') + `
      <section class="gh-panel">
        <div class="gh-filters">
          <label class="gh-field"><span>Outlet</span><select id="hOutlet">${outletOptions('', true)}</select></label>
          <label class="gh-field"><span>From</span><input type="date" id="hFrom" value="${dayOffset(-14)}"></label>
          <label class="gh-field"><span>To</span><input type="date" id="hTo" value="${dayOffset(7)}"></label>
        </div>
        <div id="hSummary" class="gh-summary"></div>
        <div class="gh-table-wrap"><table class="gh-table"><thead><tr><th>Listing</th><th>Date & period</th><th>Outlet</th><th>Bundles (sold / listed)</th><th class="gh-num">Listed</th><th class="gh-num">Sold</th><th class="gh-num">Remaining</th><th>Status</th></tr></thead><tbody id="hBody"></tbody></table></div>
      </section>`;
    const draw = () => {
      const o = content.querySelector('#hOutlet').value, f = content.querySelector('#hFrom').value, to = content.querySelector('#hTo').value;
      const rows = mine().filter(l => (!o || l.outletId === o) && (!f || l.date >= f) && (!to || l.date <= to)).sort((a, b) => (b.date + b.start).localeCompare(a.date + a.start));
      const live = rows.filter(GH.isLive);
      const tl = live.reduce((a, l) => a + GH.listed(l), 0), ts = live.reduce((a, l) => a + GH.sold(l), 0);
      content.querySelector('#hSummary').innerHTML = `<span><b>${rows.length}</b> listings</span><span><b>${tl}</b> bundles listed</span><span><b>${ts}</b> sold</span><span><b>${tl - ts}</b> remaining / unsold</span>`;
      content.querySelector('#hBody').innerHTML = rows.length ? rows.map(l => `<tr><td><strong>${l.id}</strong><br><small>${esc(l.description)}</small></td><td>${fmtDate(l.date)}<br><small>${l.start} – ${l.end}</small></td><td>${esc(outletName(l.outletId))}</td><td>${l.bundles.map(b => `${b.size}-pc @ ${RM(b.price)}: ${b.sold}/${b.listed}`).join('<br>')}</td><td class="gh-num">${GH.listed(l)}</td><td class="gh-num">${GH.sold(l)}</td><td class="gh-num">${GH.remaining(l)}</td><td>${badge(GH.status(l))}</td></tr>`).join('')
        : `<tr><td colspan="8" class="gh-empty">No listings match these filters.</td></tr>`;
    };
    content.querySelectorAll('#hOutlet,#hFrom,#hTo').forEach(el => el.addEventListener('change', draw));
    draw();
  };

  /* ----- Sales & payouts (FP7) ----- */
  pages['Sales & payouts'] = ({ content }) => {
    const t = today();
    const stmts = GH.weeks().map(ws => GH.settlement(PID, ws));
    content.innerHTML = head('Sales & payouts', `Sales for each outlet and weekly payout statements. Green Hero deducts your agreed commission (currently ${GH.currentRate(PID)}%) before paying out.`) + `
      <section class="gh-panel">
        <h2>Sales by outlet</h2>
        <div class="gh-filters">
          <label class="gh-field"><span>Outlet</span><select id="sOutlet">${outletOptions('', true)}</select></label>
          <label class="gh-field"><span>From</span><input type="date" id="sFrom" value="${dayOffset(-6)}"></label>
          <label class="gh-field"><span>To</span><input type="date" id="sTo" value="${t}"></label>
        </div>
        <div class="gh-table-wrap"><table class="gh-table"><thead><tr><th>Date</th><th>Outlet</th><th class="gh-num">Bundles sold</th><th class="gh-num">Sales value</th></tr></thead><tbody id="sBody"></tbody><tfoot id="sFoot"></tfoot></table></div>
      </section>
      <section class="gh-panel">
        <h2>Weekly payout statements</h2>
        <div class="gh-table-wrap"><table class="gh-table"><thead><tr><th>Statement</th><th>Week</th><th class="gh-num">Gross sales</th><th class="gh-num">Commission</th><th class="gh-num">Net payout</th><th>Status</th><th></th></tr></thead><tbody>
          ${stmts.map((s, i) => `<tr><td><strong>${s.ref}</strong></td><td>${fmtDate(s.ws)} – ${fmtDate(s.we)}</td><td class="gh-num">${RM(s.gross)}</td><td class="gh-num">– ${RM(s.commission)} <small>(${s.rate}%)</small></td><td class="gh-num"><strong>${RM(s.net)}</strong></td><td>${badge(s.status)}</td><td><button class="gh-link" data-stmt="${i}">View</button></td></tr>`).join('')}
        </tbody></table></div>
        <div id="sDetail"></div>
      </section>`;
    const draw = () => {
      const o = content.querySelector('#sOutlet').value, f = content.querySelector('#sFrom').value, to = content.querySelector('#sTo').value;
      const rows = [];
      mine().filter(l => GH.isLive(l) && l.date <= t).forEach(l => { if ((o && l.outletId !== o) || (f && l.date < f) || (to && l.date > to)) return; const k = l.date + l.outletId; let r = rows.find(x => x.k === k); if (!r) rows.push(r = { k, date: l.date, oid: l.outletId, b: 0, v: 0 }); r.b += GH.sold(l); r.v += GH.value(l); });
      rows.sort((a, b) => b.date.localeCompare(a.date) || a.oid.localeCompare(b.oid));
      content.querySelector('#sBody').innerHTML = rows.length ? rows.map(r => `<tr><td>${fmtDate(r.date)}${r.date === t ? ' <small>(so far)</small>' : ''}</td><td>${esc(outletName(r.oid))}</td><td class="gh-num">${r.b}</td><td class="gh-num">${RM(r.v)}</td></tr>`).join('') : `<tr><td colspan="4" class="gh-empty">No sales match these filters.</td></tr>`;
      content.querySelector('#sFoot').innerHTML = `<tr><td colspan="2">Total</td><td class="gh-num">${rows.reduce((a, r) => a + r.b, 0)}</td><td class="gh-num">${RM(rows.reduce((a, r) => a + r.v, 0))}</td></tr>`;
    };
    content.querySelectorAll('#sOutlet,#sFrom,#sTo').forEach(el => el.addEventListener('change', draw)); draw();
    content.querySelectorAll('[data-stmt]').forEach(b => b.onclick = () => {
      const s = stmts[b.dataset.stmt];
      content.querySelector('#sDetail').innerHTML = `<div class="gh-statement"><div class="gh-panel-head"><div><p class="gh-meta">PAYOUT STATEMENT ${s.ref}</p><h2>${esc(me().name)}</h2><p class="gh-meta">${fmtDate(s.ws)} – ${fmtDate(s.we)}${s.paid ? ` · Paid on ${fmtDate(s.paid.paidOn)} (ref ${esc(s.paid.ref)})` : ''}</p></div>${badge(s.status)}</div>
        <table class="gh-table"><thead><tr><th>Outlet</th><th class="gh-num">Bundles sold</th><th class="gh-num">Gross sales</th></tr></thead><tbody>
        ${s.byOutlet.map(x => `<tr><td>${esc(x.outlet.name)}</td><td class="gh-num">${x.bundles}</td><td class="gh-num">${RM(x.gross)}</td></tr>`).join('')}</tbody>
        <tfoot><tr><td colspan="2">Gross sales</td><td class="gh-num">${RM(s.gross)}</td></tr><tr><td colspan="2">Less commission (${s.rate}%)</td><td class="gh-num">– ${RM(s.commission)}</td></tr><tr class="gh-total"><td colspan="2">Net payout</td><td class="gh-num">${RM(s.net)}</td></tr></tfoot></table></div>`;
      content.querySelector('#sDetail').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  };

  /* ----- Verify pickup code (FP8) ----- */
  pages['Verify pickup code'] = ({ content }) => {
    content.innerHTML = head('Verify pickup code', 'When a customer arrives to collect, enter the pickup code shown in their order to confirm it is eligible.') + `
      <section class="gh-panel gh-narrow">
        <form id="vForm" class="gh-fields" novalidate>
          <label class="gh-field"><span>Your outlet *</span><select name="outlet">${GH.options(activeOutlets().map(o => [o.id, o.name]), 'O1')}</select></label>
          <label class="gh-field"><span>Customer pickup code *</span><input name="code" class="gh-code-input" placeholder="GH-XXXX" maxlength="7" autocomplete="off"></label>
          <button class="gh-btn" type="submit">Verify code</button>
        </form>
        <div id="vResult"></div>
      </section>
      <p class="gh-hint">Sample codes: GH-7K2P (valid at Bangsar), GH-3M9Q (already collected), GH-5T4X (SS2 outlet), GH-8B1D (payment not verified yet — verify it as admin, then try again).</p>`;
    const form = content.querySelector('#vForm'), out = content.querySelector('#vResult');
    const show = (type, title, body) => { out.innerHTML = `<div class="gh-alert gh-alert-${type}"><strong>${title}</strong>${body ? `<div>${body}</div>` : ''}</div>`; };
    const details = o => { const l = GH.listing(o.listingId); return `<dl class="gh-dl"><dt>Order</dt><dd>${o.id}</dd><dt>Customer</dt><dd>${esc(o.customer)}</dd><dt>Items</dt><dd>${o.qty} × ${o.size}-piece bundle — ${esc(l.description)}</dd><dt>Outlet</dt><dd>${esc(outletName(l.outletId))}</dd><dt>Payment</dt><dd>${esc(o.payment.status)}</dd></dl>`; };
    form.code.addEventListener('input', () => { form.code.value = form.code.value.toUpperCase(); });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const code = form.code.value.trim().toUpperCase();
      if (!code) return show('error', 'Enter the customer\'s pickup code.');
      if (!/^GH-[A-Z0-9]{4}$/.test(code)) return show('error', 'Invalid code format.', 'Pickup codes look like GH-7K2P (GH- followed by 4 letters or numbers).');
      const o = myOrders().find(x => x.code === code && x.fulfilment === 'Self collection');
      if (!o) return show('error', 'Pickup code not found.', 'No self-collection order at your outlets uses this code. Ask the customer to check the code in their order.');
      const l = GH.listing(o.listingId);
      if (o.status === 'Cancelled') return show('error', 'This order was cancelled.', 'Do not release the food.' + details(o));
      if (l.outletId !== form.outlet.value) return show('error', 'This order is for a different outlet.', `Please direct the customer to <strong>${esc(outletName(l.outletId))}</strong>.` + details(o));
      if (o.collectedAt) return show('warning', `Already collected at ${o.collectedAt}.`, 'Do not release the food again.' + details(o));
      if (l.date !== today()) return show('error', 'This order was for another day.', `The order was for ${fmtDate(l.date)}.` + details(o));
      if (o.payment.status !== 'Verified') return show('error', 'Not eligible for collection: payment not verified yet.', 'Green Hero admin has not confirmed this payment. Do not release the food.' + details(o));
      out.innerHTML = `<div class="gh-alert gh-alert-success"><strong>✓ Valid code — eligible for collection</strong>${details(o)}<button class="gh-btn" id="vConfirm">Confirm food handed over</button></div>`;
      out.querySelector('#vConfirm').onclick = () => { o.collectedAt = nowHM(); o.status = 'Completed'; GH.save(); show('success', `Collection recorded at ${o.collectedAt}.`, details(o)); form.code.value = ''; };
    });
  };

  /* ----- Donation consent (FP9) ----- */
  pages['Donation consent'] = ({ content, go }) => {
    const closedUnsold = mine().filter(l => GH.status(l) === 'Closed' && GH.remaining(l) > 0).sort((a, b) => (b.date + b.start).localeCompare(a.date + a.start));
    const pending = closedUnsold.filter(l => GH.donationInfo(l).eligible);
    const others = closedUnsold.filter(l => !GH.donationInfo(l).eligible).slice(0, 10);
    content.innerHTML = head('Donation consent', 'Review food left unsold after the selling period closes, and decide whether eligible unsold food may be donated. Decisions are accepted within 24 hours of the listing closing.') + `
      <div id="dMsg"></div>
      <section class="gh-panel"><h2>Awaiting your decision (${pending.length})</h2>
        ${pending.length ? pending.map(l => `<div class="gh-donation">
          <div><p class="gh-meta">${l.id} · ${fmtDate(l.date)} · ${l.start} – ${l.end}</p><strong>${esc(l.description)}</strong><p class="gh-meta">${esc(outletName(l.outletId))}</p>
          <ul class="gh-unsold">${l.bundles.filter(b => b.listed > b.sold).map(b => `<li>${b.listed - b.sold} × ${b.size}-piece bundle (${(b.listed - b.sold) * b.size} pieces)</li>`).join('')}</ul></div>
          <div class="gh-donation-btns"><button class="gh-btn" data-d="given" data-id="${l.id}">Give consent to donate</button><button class="gh-btn gh-btn-outline" data-d="declined" data-id="${l.id}">Do not donate</button></div></div>`).join('')
        : `<p class="gh-empty">No unsold food is waiting for a donation decision.</p>`}
      </section>
      <section class="gh-panel"><h2>Recent unsold food</h2>
        <div class="gh-table-wrap"><table class="gh-table"><thead><tr><th>Listing</th><th>Date</th><th>Outlet</th><th class="gh-num">Unsold bundles</th><th>Donation</th></tr></thead><tbody>
        ${others.map(l => { const d = GH.donationInfo(l); const h = l.handoff ? ` <small>· ${esc(l.handoff.status === 'Completed' ? `Donated to ${l.handoff.org}` : `Pickup scheduled (${l.handoff.org})`)}</small>` : ''; return `<tr><td><strong>${l.id}</strong><br><small>${esc(l.description)}</small></td><td>${fmtDate(l.date)}</td><td>${esc(outletName(l.outletId))}</td><td class="gh-num">${GH.remaining(l)}</td><td>${d.done ? badge(d.done) + h : `<small>Not eligible: ${esc(d.reason)}</small>`}</td></tr>`; }).join('') || `<tr><td colspan="5" class="gh-empty">No records.</td></tr>`}
        </tbody></table></div></section>`;
    content.querySelectorAll('[data-d]').forEach(b => b.onclick = () => {
      const l = GH.listing(b.dataset.id);
      if (!GH.donationInfo(l).eligible) return;
      l.donation = b.dataset.d; GH.save();
      go('Donation consent');
      content.querySelector('#dMsg').innerHTML = `<div class="gh-alert gh-alert-success"><strong>${l.id}: ${b.dataset.d === 'given' ? 'consent to donate recorded. Green Hero admin will arrange the donation handoff.' : 'recorded as not to be donated.'}</strong></div>`;
    });
  };

  /* ----- Partner profile + log out (FP1) ----- */
  pages['Partner profile'] = ({ content }) => {
    const p = me();
    content.innerHTML = head('Partner profile', 'Your business and outlet details as registered by Green Hero admin. Contact admin to change these details.') + `
      <section class="gh-panel"><h2>${esc(p.name)}</h2>
        <dl class="gh-dl"><dt>Contact person</dt><dd>${esc(p.contact)}</dd><dt>Email</dt><dd>${esc(p.email)}</dd><dt>Phone</dt><dd>${esc(p.phone)}</dd><dt>Commission rate</dt><dd>${GH.currentRate(PID)}%</dd></dl></section>
      <section class="gh-panel"><h2>Registered outlets</h2>
        <div class="gh-table-wrap"><table class="gh-table"><thead><tr><th>Outlet</th><th>Address</th><th>Collection time</th><th>Status</th></tr></thead><tbody>
        ${myOutlets().map(o => `<tr><td><strong>${esc(o.name)}</strong></td><td>${esc(o.address)}</td><td>${esc(o.collection)}</td><td>${badge(o.status)}</td></tr>`).join('')}</tbody></table></div></section>
      <div class="gh-actions"><button class="gh-btn gh-btn-outline" onclick="document.getElementById('ghLogout').click()">Log out</button></div>`;
  };

  window.GreenHeroPages = window.GreenHeroPages || {};
  window.GreenHeroPages.partner = {
    pages,
    init() { const p = me(); GH.mountShell('partner', { name: p.contact, sub: p.name, initials: p.contact.split(' ').map(w => w[0]).slice(-2).join('') }); }
  };
})();
