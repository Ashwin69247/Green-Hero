/* Green Hero — Admin workspace pages (AD1–AD11)
   Uses the shared sample data in data.js. */
(() => {
  const GH = window.GreenHeroData;
  const { esc, RM, badge, fmtDate, today, dayOffset, addDays, nowHM, weekStart } = GH;
  const S = () => GH.state;
  const head = (title, intro) => GH.head('ADMIN WORKSPACE', title, intro);
  const outletName = id => GH.outlet(id).name;
  const partnerName = l => GH.partnerOf(l).name;
  const listingOf = o => GH.listing(o.listingId);

  // One-time message shown after a page re-renders
  let notice = null;
  const noticeHtml = () => { const n = notice; notice = null; return n ? `<div class="gh-alert gh-alert-${n.type}">${n.html}</div>` : ''; };
  let goRef = () => {};
  const done = (page, html, type = 'success') => { notice = { type, html }; goRef(page); };
  const fail = (box, errs) => { box.innerHTML = `<div class="gh-alert gh-alert-error">${GH.errorList(errs)}</div>`; box.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); };
  const val = (form, n) => (form.elements[n]?.value ?? '').trim();
  const emailOk = e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
  const phoneOk = p => /^0\d{8,10}$/.test(p.replace(/[\s-]/g, ''));
  const releaseStock = o => { const b = listingOf(o).bundles.find(x => x.size === o.size); if (b) b.sold = Math.max(0, b.sold - o.qty); };

  const pages = {};

  /* ===== Overview ===== */
  pages['Overview'] = ({ content, go }) => {
    const t = today();
    const pendingListings = S().listings.filter(l => l.approval === 'Pending').length;
    const toVerify = S().orders.filter(o => o.payment.status === 'Pending verification').length;
    const toBook = S().orders.filter(o => o.fulfilment === 'Delivery' && o.payment.status === 'Verified' && !o.delivery && o.status !== 'Cancelled').length;
    const handoffs = S().listings.filter(l => l.donation === 'given' && (!l.handoff || l.handoff.status === 'Scheduled')).length;
    const lastWeek = weekStart(addDays(t, -7));
    const unpaid = S().partners.map(p => GH.settlement(p.id, lastWeek)).filter(s => s.status === 'Pending payout' && s.gross > 0).length;
    const todays = S().listings.filter(l => l.date === t && GH.isLive(l));
    const ordersToday = S().orders.filter(o => o.date === t);
    const task = (n, label, sub, page) => `<button class="gh-quick-card gh-task ${n ? 'gh-task-due' : ''}" data-go="${page}"><span class="gh-task-n">${n}</span><strong>${label}</strong><small>${sub}</small></button>`;
    content.innerHTML = `
      <p class="portal-page-kicker">GREEN HERO · ADMIN</p>
      <h1>Today's operations</h1>
      <p class="portal-welcome">${fmtDate(t)} · ${S().partners.filter(p => p.status === 'Active').length} active partners · ${S().outlets.filter(o => o.status === 'Active').length} active outlets</p>
      ${noticeHtml()}
      <section class="portal-overview-grid gh-grid-4">
        <article class="portal-overview-card"><span>Orders today</span><strong>${ordersToday.length}</strong><small>${ordersToday.filter(o => o.status === 'Completed').length} completed · ${ordersToday.filter(o => o.status === 'Cancelled').length} cancelled</small></article>
        <article class="portal-overview-card"><span>Sales today</span><strong>${RM(todays.reduce((a, l) => a + GH.value(l), 0))}</strong><small>${todays.reduce((a, l) => a + GH.sold(l), 0)} bundles sold</small></article>
        <article class="portal-overview-card"><span>Live listings</span><strong>${todays.filter(l => GH.status(l) === 'Open').length}</strong><small>${todays.reduce((a, l) => a + GH.remaining(l), 0)} bundles still available</small></article>
        <article class="portal-overview-card"><span>Promotion codes</span><strong>${S().promos.filter(p => GH.promoState(p) === 'Active').length}</strong><small>active right now</small></article>
      </section>
      <section class="gh-panel"><h2>Needs your attention</h2>
        <div class="gh-quick gh-quick-5">
          ${task(pendingListings, 'Listings to review', 'Approve before publication', 'Review listings')}
          ${task(toVerify, 'Payments to verify', 'Check against bank transfers', 'Payment verification')}
          ${task(toBook, 'Deliveries to book', 'Book a delivery service', 'Delivery arrangements')}
          ${task(handoffs, 'Donation handoffs', 'Consented food to coordinate', 'Unsold food & donations')}
          ${task(unpaid, 'Settlements to pay', `Week of ${GH.fmtShort(lastWeek)}`, 'Partner settlements')}
        </div>
      </section>
      <p class="gh-reset">Prototype sample data, shared by all workspaces. <button type="button" id="ghReset">Reset sample data</button></p>`;
    content.querySelector('#ghReset').onclick = () => { GH.reset(); go('Overview'); };
  };

  /* ===== AD1: Partners & outlets ===== */
  pages['Partners & outlets'] = ({ content }) => {
    content.innerHTML = head('Partners & outlets', 'Register food partners and their outlets, update their details, and activate or deactivate accounts.') + `
      ${noticeHtml()}
      <div class="gh-panel-head gh-bare"><span class="gh-hint">${S().partners.length} partners · ${S().outlets.length} outlets</span><button class="gh-btn" id="pNew">＋ Register food partner</button></div>
      <div id="pForm"></div>
      ${S().partners.map(p => `
      <section class="gh-panel">
        <div class="gh-panel-head"><div><p class="gh-meta">${p.id} · Joined ${fmtDate(p.joined)} · Commission ${GH.currentRate(p.id)}%</p><h2>${esc(p.name)}</h2><p class="gh-meta">${esc(p.contact)} · ${esc(p.email)} · ${esc(p.phone)}</p></div>
          <div class="gh-row-btns">${badge(p.status)}<button class="gh-btn gh-btn-sm gh-btn-outline" data-edit-p="${p.id}">Edit details</button><button class="gh-btn gh-btn-sm gh-btn-outline" data-add-o="${p.id}">＋ Add outlet</button><button class="gh-btn gh-btn-sm ${p.status === 'Active' ? 'gh-btn-ghost' : ''}" data-toggle-p="${p.id}">${p.status === 'Active' ? 'Deactivate' : 'Activate'}</button></div></div>
        <div id="pf-${p.id}"></div>
        <div class="gh-table-wrap"><table class="gh-table"><thead><tr><th>Outlet</th><th>Address</th><th>Collection time</th><th>Status</th><th></th></tr></thead><tbody>
        ${GH.outletsOf(p.id).map(o => `<tr><td><strong>${esc(o.name)}</strong><br><small>${o.id} · ${esc(o.area)}</small></td><td>${esc(o.address)}</td><td>${esc(o.collection)}</td><td>${badge(o.status)}</td><td class="gh-nowrap"><button class="gh-link" data-edit-o="${o.id}">Edit</button> · <button class="gh-link" data-toggle-o="${o.id}">${o.status === 'Active' ? 'Deactivate' : 'Activate'}</button></td></tr>`).join('') || `<tr><td colspan="5" class="gh-empty">No outlets registered yet.</td></tr>`}
        </tbody></table></div>
      </section>`).join('')}`;

    const partnerForm = (host, p) => {
      host.innerHTML = `<form class="gh-panel gh-subform" novalidate><h2>${p ? 'Edit partner details' : 'Register a new food partner'}</h2><div class="gh-msg"></div>
        <div class="gh-fields gh-cols-3">
          <label class="gh-field gh-span-2"><span>Business name *</span><input name="name" value="${esc(p?.name)}"></label>
          ${p ? '' : `<label class="gh-field"><span>Commission rate (%) *</span><input name="rate" type="number" min="0" max="50" step="0.5" value="15"></label>`}
          <label class="gh-field"><span>Contact person *</span><input name="contact" value="${esc(p?.contact)}"></label>
          <label class="gh-field"><span>Email *</span><input name="email" type="email" value="${esc(p?.email)}"></label>
          <label class="gh-field"><span>Phone *</span><input name="phone" value="${esc(p?.phone)}" placeholder="012-345 6789"></label>
        </div>
        <div class="gh-actions"><button type="button" class="gh-btn gh-btn-outline" data-cancel>Cancel</button><button class="gh-btn">${p ? 'Save changes' : 'Register partner'}</button></div></form>`;
      const f = host.querySelector('form');
      f.querySelector('[data-cancel]').onclick = () => { host.innerHTML = ''; };
      f.onsubmit = e => {
        e.preventDefault();
        const v = { name: val(f, 'name'), contact: val(f, 'contact'), email: val(f, 'email').toLowerCase(), phone: val(f, 'phone') };
        const errs = [];
        if (!v.name) errs.push('Enter the business name.');
        else if (S().partners.some(x => x !== p && x.name.toLowerCase() === v.name.toLowerCase())) errs.push('A partner with this business name is already registered.');
        if (!v.contact) errs.push('Enter the contact person.');
        if (!emailOk(v.email)) errs.push('Enter a valid email address.');
        else if (S().partners.some(x => x !== p && x.email === v.email)) errs.push('This email is already used by another partner account.');
        if (!phoneOk(v.phone)) errs.push('Enter a valid Malaysian phone number, e.g. 012-345 6789.');
        let rate;
        if (!p) { rate = Number(val(f, 'rate')); if (val(f, 'rate') === '' || !(rate >= 0 && rate <= 50)) errs.push('Commission rate must be between 0% and 50%.'); }
        if (errs.length) return fail(f.querySelector('.gh-msg'), errs);
        if (p) { Object.assign(p, v); GH.save(); return done('Partners & outlets', `<strong>${esc(p.name)} updated.</strong>`); }
        const np = { id: GH.nextId('partner', 'P'), ...v, status: 'Active', joined: today(), rates: [{ rate, from: today(), note: 'Rate agreed at registration' }] };
        S().partners.push(np); GH.save();
        done('Partners & outlets', `<strong>${esc(np.name)} registered as ${np.id}.</strong> Add at least one outlet so the partner can submit listings.`);
      };
      host.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };
    const outletForm = (host, pid, o) => {
      const [cs, ce] = o ? o.collection.split(' – ') : ['20:00', '21:00'];
      host.innerHTML = `<form class="gh-subform gh-subform-inline" novalidate><h2>${o ? 'Edit outlet' : 'Add an outlet'}</h2><div class="gh-msg"></div>
        <div class="gh-fields gh-cols-3">
          <label class="gh-field"><span>Outlet name *</span><input name="name" value="${esc(o?.name)}" placeholder="${esc(GH.partner(pid).name)} — Area"></label>
          <label class="gh-field"><span>Area *</span><input name="area" value="${esc(o?.area)}" placeholder="e.g. Bangsar"></label>
          <label class="gh-field"><span>Collection time *</span><span class="gh-time-pair"><input name="cs" type="time" value="${cs}"><input name="ce" type="time" value="${ce}"></span></label>
          <label class="gh-field gh-span-3"><span>Full address *</span><input name="address" value="${esc(o?.address)}"></label>
        </div>
        <div class="gh-actions"><button type="button" class="gh-btn gh-btn-outline" data-cancel>Cancel</button><button class="gh-btn">${o ? 'Save outlet' : 'Add outlet'}</button></div></form>`;
      const f = host.querySelector('form');
      f.querySelector('[data-cancel]').onclick = () => { host.innerHTML = ''; };
      f.onsubmit = e => {
        e.preventDefault();
        const v = { name: val(f, 'name'), area: val(f, 'area'), address: val(f, 'address'), cs: val(f, 'cs'), ce: val(f, 'ce') };
        const errs = [];
        if (!v.name) errs.push('Enter the outlet name.');
        else if (S().outlets.some(x => x !== o && x.name.toLowerCase() === v.name.toLowerCase())) errs.push('Another outlet already uses this name.');
        if (!v.area) errs.push('Enter the area.');
        if (v.address.length < 10) errs.push('Enter the full outlet address.');
        if (!v.cs || !v.ce) errs.push('Enter the collection start and end time.');
        else if (v.ce <= v.cs) errs.push('Collection end time must be later than the start time.');
        if (errs.length) return fail(f.querySelector('.gh-msg'), errs);
        const data = { name: v.name, area: v.area, address: v.address, collection: `${v.cs} – ${v.ce}` };
        if (o) Object.assign(o, data); else S().outlets.push({ id: GH.nextId('outlet', 'O'), partnerId: pid, ...data, status: 'Active' });
        GH.save(); done('Partners & outlets', `<strong>Outlet ${esc(v.name)} ${o ? 'updated' : 'added'}.</strong>`);
      };
      host.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };
    content.querySelector('#pNew').onclick = () => partnerForm(content.querySelector('#pForm'));
    content.querySelectorAll('[data-edit-p]').forEach(b => b.onclick = () => partnerForm(content.querySelector('#pf-' + b.dataset.editP), GH.partner(b.dataset.editP)));
    content.querySelectorAll('[data-add-o]').forEach(b => b.onclick = () => outletForm(content.querySelector('#pf-' + b.dataset.addO), b.dataset.addO));
    content.querySelectorAll('[data-edit-o]').forEach(b => b.onclick = () => { const o = GH.outlet(b.dataset.editO); outletForm(content.querySelector('#pf-' + o.partnerId), o.partnerId, o); });
    content.querySelectorAll('[data-toggle-p]').forEach(b => b.onclick = () => {
      const p = GH.partner(b.dataset.toggleP); p.status = p.status === 'Active' ? 'Inactive' : 'Active'; GH.save();
      done('Partners & outlets', `<strong>${esc(p.name)} is now ${p.status.toLowerCase()}.</strong>${p.status === 'Inactive' ? ' The partner can no longer sign in or submit listings.' : ''}`);
    });
    content.querySelectorAll('[data-toggle-o]').forEach(b => b.onclick = () => {
      const o = GH.outlet(b.dataset.toggleO);
      if (o.status === 'Inactive' && GH.partner(o.partnerId).status !== 'Active') return done('Partners & outlets', `<strong>Activate ${esc(GH.partner(o.partnerId).name)} first.</strong> An outlet cannot be active while its partner account is inactive.`, 'error');
      o.status = o.status === 'Active' ? 'Inactive' : 'Active'; GH.save();
      done('Partners & outlets', `<strong>${esc(o.name)} is now ${o.status.toLowerCase()}.</strong>`);
    });
  };

  /* ===== AD2: Review listings ===== */
  pages['Review listings'] = ({ content }) => {
    content.innerHTML = head('Review listings', 'Check each surplus listing submitted by food partners and approve it before it is published to customers.') + `
      ${noticeHtml()}
      <div class="gh-filters"><label class="gh-field"><span>Show</span><select id="rShow">${GH.options([['Pending', 'Waiting for approval'], ['Approved', 'Approved (last 7 days)'], ['Rejected', 'Rejected']], 'Pending')}</select></label></div>
      <div id="rList"></div>`;
    const draw = () => {
      const show = content.querySelector('#rShow').value;
      const ls = S().listings.filter(l => l.approval === show && (show !== 'Approved' || l.date >= dayOffset(-7))).sort((a, b) => (show === 'Pending' ? 1 : -1) * (a.date + a.start).localeCompare(b.date + b.start));
      content.querySelector('#rList').innerHTML = ls.length ? ls.map(l => `
        <section class="gh-panel">
          <div class="gh-panel-head"><div><p class="gh-meta">${l.id} · ${esc(partnerName(l))}${l.submitted ? ` · submitted ${esc(l.submitted.slice(11))}` : ''}</p><h2>${esc(l.description)}</h2><p class="gh-meta">${esc(outletName(l.outletId))} · ${esc(l.category)} · ${fmtDate(l.date)}, ${l.start} – ${l.end}</p></div>${badge(GH.status(l))}</div>
          <div class="gh-table-wrap"><table class="gh-table"><thead><tr><th>Bundle</th><th class="gh-num">Price</th><th class="gh-num">Price per piece</th><th class="gh-num">Quantity</th><th>Recommendation</th></tr></thead><tbody>
            ${l.bundles.map(b => `<tr><td>${b.size}-piece bundle</td><td class="gh-num">${RM(b.price)}</td><td class="gh-num">${RM(b.price / b.size)}</td><td class="gh-num">${b.listed}</td><td>${b.recommendation ? `${b.recommendation} recommended · ${esc(b.decision)}` : '—'}</td></tr>`).join('')}
          </tbody></table></div>
          ${l.approval === 'Rejected' ? `<p class="gh-hint"><strong>Reason:</strong> ${esc(l.rejectReason)}</p>` : ''}
          ${l.approval === 'Pending' ? `<div class="gh-msg" id="m-${l.id}"></div><div class="gh-decide"><label class="gh-field"><span>Reason (required if rejecting)</span><input id="why-${l.id}" placeholder="e.g. Price per piece is higher than normal retail price"></label><div class="gh-row-btns"><button class="gh-btn gh-btn-ghost" data-reject="${l.id}">Reject</button><button class="gh-btn" data-approve="${l.id}">Approve & publish</button></div></div>` : ''}
        </section>`).join('') : `<section class="gh-panel"><p class="gh-empty">No ${show.toLowerCase()} listings.</p></section>`;
      content.querySelectorAll('[data-approve]').forEach(b => b.onclick = () => {
        const l = GH.listing(b.dataset.approve), errs = [];
        if (l.date < today() || (l.date === today() && l.end <= nowHM())) errs.push('This listing\'s selling period has already ended, so it cannot be published. Reject it instead.');
        if (GH.partnerOf(l).status !== 'Active') errs.push('The partner account is inactive.');
        if (GH.outlet(l.outletId).status !== 'Active') errs.push('The outlet is inactive.');
        if (errs.length) return fail(content.querySelector('#m-' + l.id), errs);
        l.approval = 'Approved'; l.approvedAt = `${today()} ${nowHM()}`; GH.save();
        done('Review listings', `<strong>${l.id} approved.</strong> It is now ${GH.status(l) === 'Open' ? 'open for orders' : 'published and will open at ' + l.start + ' on ' + fmtDate(l.date)}.`);
      });
      content.querySelectorAll('[data-reject]').forEach(b => b.onclick = () => {
        const l = GH.listing(b.dataset.reject), why = content.querySelector('#why-' + l.id).value.trim();
        if (why.length < 10) return fail(content.querySelector('#m-' + l.id), ['Enter a reason of at least 10 characters so the partner knows what to change.']);
        l.approval = 'Rejected'; l.rejectReason = why; GH.save();
        done('Review listings', `<strong>${l.id} rejected.</strong> The partner can see the reason in Manage listings.`);
      });
    };
    content.querySelector('#rShow').onchange = draw; draw();
  };

  /* ===== AD3: Customer orders ===== */
  const ORDER_STATUSES = ['Awaiting payment', 'Payment under review', 'Confirmed', 'Out for delivery', 'Completed', 'Payment rejected', 'Cancelled'];
  pages['Customer orders'] = ({ content }) => {
    content.innerHTML = head('Customer orders', `View every customer order, its payment and fulfilment status, and update or cancel orders when needed. Orders of ${RM(GH.LUCKY_DRAW_MIN)} or more after discount are entered into the lucky draw.`) + `
      ${noticeHtml()}
      <section class="gh-panel">
        <div class="gh-filters">
          <label class="gh-field"><span>Search</span><input id="oQ" placeholder="Order ID or customer name"></label>
          <label class="gh-field"><span>Status</span><select id="oS">${GH.options(ORDER_STATUSES.map(s => [s, s]), '', 'All statuses')}</select></label>
          <label class="gh-field"><span>Lucky draw</span><select id="oL">${GH.options([['yes', 'Eligible only']], '', 'All orders')}</select></label>
          <label class="gh-field"><span>Fulfilment</span><select id="oF">${GH.options([['Self collection', 'Self collection'], ['Delivery', 'Delivery']], '', 'All')}</select></label>
          <label class="gh-field"><span>Date</span><select id="oD">${GH.options([[today(), 'Today'], [dayOffset(-1), 'Yesterday']], '', 'All dates')}</select></label>
        </div>
        <div class="gh-table-wrap"><table class="gh-table"><thead><tr><th>Order</th><th>Customer</th><th>Items</th><th class="gh-num">Total</th><th>Fulfilment</th><th>Payment</th><th>Status</th><th></th></tr></thead><tbody id="oBody"></tbody></table></div>
      </section>
      <div id="oDetail"></div>`;
    const draw = () => {
      const q = content.querySelector('#oQ').value.trim().toLowerCase(), s = content.querySelector('#oS').value, f = content.querySelector('#oF').value, d = content.querySelector('#oD').value, lk = content.querySelector('#oL').value;
      const rows = S().orders.filter(o => (!q || o.id.toLowerCase().includes(q) || o.customer.toLowerCase().includes(q)) && (!s || o.status === s) && (!f || o.fulfilment === f) && (!d || o.date === d) && (!lk || GH.luckyDraw(o))).sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
      content.querySelector('#oBody').innerHTML = rows.length ? rows.map(o => { const l = listingOf(o); return `<tr><td><strong>${o.id}</strong><br><small>${fmtDate(o.date)} · ${o.time}</small></td><td>${esc(o.customer)}<br><small>${esc(o.phone)}</small></td><td>${o.qty} × ${o.size}-pc<br><small>${esc(outletName(l.outletId))}</small></td><td class="gh-num">${RM(o.total)}</td><td>${o.fulfilment}${o.code ? `<br><small>${o.code}</small>` : ''}</td><td>${badge(o.payment.status)}</td><td>${badge(o.status)}${GH.luckyDraw(o) ? '<br>' + badge('Lucky draw') : ''}</td><td><button class="gh-link" data-view="${o.id}">View</button></td></tr>`; }).join('') : `<tr><td colspan="8" class="gh-empty">No orders match these filters.</td></tr>`;
      content.querySelectorAll('[data-view]').forEach(b => b.onclick = () => detail(b.dataset.view));
    };
    const detail = id => {
      const o = S().orders.find(x => x.id === id), l = listingOf(o);
      const canCancel = !['Completed', 'Cancelled', 'Payment rejected'].includes(o.status);
      const canComplete = o.status === 'Out for delivery' || (o.status === 'Confirmed' && o.fulfilment === 'Self collection');
      const host = content.querySelector('#oDetail');
      host.innerHTML = `<section class="gh-panel"><div class="gh-panel-head"><div><p class="gh-meta">ORDER ${o.id} · ${fmtDate(o.date)} ${o.time}</p><h2>${esc(o.customer)}</h2><p class="gh-meta">${esc(o.email)} · ${esc(o.phone)}</p></div>${badge(o.status)}</div>
        <div class="gh-two">
          <dl class="gh-dl"><dt>Listing</dt><dd>${l.id} — ${esc(l.description)}</dd><dt>Partner / outlet</dt><dd>${esc(partnerName(l))}<br>${esc(outletName(l.outletId))}</dd><dt>Items</dt><dd>${o.qty} × ${o.size}-piece bundle @ ${RM(o.unitPrice)}</dd><dt>Fulfilment</dt><dd>${o.fulfilment}${o.code ? ` · pickup code <strong>${o.code}</strong>` : ''}${o.collectedAt ? ` · collected ${o.collectedAt}` : ''}</dd>${o.address ? `<dt>Delivery address</dt><dd>${esc(o.address)}</dd>` : ''}${o.delivery ? `<dt>Delivery</dt><dd>${esc(o.delivery.provider)} · ${esc(o.delivery.ref)} · ${badge(o.delivery.status)}</dd>` : ''}${o.cancelReason ? `<dt>Cancel reason</dt><dd>${esc(o.cancelReason)}</dd>` : ''}</dl>
          <table class="gh-table"><tbody><tr><td>Subtotal</td><td class="gh-num">${RM(o.subtotal)}</td></tr>${o.promo ? `<tr><td>Promotion ${esc(o.promo)}</td><td class="gh-num">– ${RM(o.discount)}</td></tr>` : ''}${o.deliveryFee ? `<tr><td>Delivery fee</td><td class="gh-num">${RM(o.deliveryFee)}</td></tr>` : ''}</tbody><tfoot><tr class="gh-total"><td>Total</td><td class="gh-num">${RM(o.total)}</td></tr><tr><td>Payment</td><td class="gh-num">${badge(o.payment.status)}</td></tr><tr><td>Lucky draw</td><td class="gh-num">${GH.luckyDraw(o) ? badge('Lucky draw') : `<small>Below ${RM(GH.LUCKY_DRAW_MIN)}</small>`}</td></tr></tfoot></table>
        </div>
        <div class="gh-msg"></div>
        ${canCancel || canComplete ? `<div class="gh-decide">${canCancel ? `<label class="gh-field"><span>Cancellation reason (required to cancel)</span><input id="cWhy" placeholder="e.g. Customer requested cancellation"></label>` : '<span></span>'}<div class="gh-row-btns">${canCancel ? `<button class="gh-btn gh-btn-ghost" id="cBtn">Cancel order</button>` : ''}${canComplete ? `<button class="gh-btn" id="dBtn">Mark as completed</button>` : ''}</div></div>` : ''}
      </section>`;
      host.querySelector('#cBtn')?.addEventListener('click', () => {
        const why = host.querySelector('#cWhy').value.trim();
        if (why.length < 5) return fail(host.querySelector('.gh-msg'), ['Enter a reason for cancelling this order.']);
        o.status = 'Cancelled'; o.cancelReason = why; releaseStock(o); GH.save();
        done('Customer orders', `<strong>${o.id} cancelled.</strong> ${o.qty} bundle(s) returned to listing ${l.id}.`);
      });
      host.querySelector('#dBtn')?.addEventListener('click', () => {
        o.status = 'Completed'; if (o.delivery) o.delivery.status = 'Delivered'; if (o.fulfilment === 'Self collection' && !o.collectedAt) o.collectedAt = nowHM();
        GH.save(); done('Customer orders', `<strong>${o.id} marked as completed.</strong>`);
      });
      host.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    content.querySelectorAll('#oQ,#oS,#oF,#oD,#oL').forEach(el => el.addEventListener('input', draw));
    draw();
  };

  /* ===== AD4: Payment verification ===== */
  pages['Payment verification'] = ({ content }) => {
    const pending = S().orders.filter(o => o.payment.status === 'Pending verification').sort((a, b) => a.time.localeCompare(b.time));
    const recent = S().orders.filter(o => ['Verified', 'Rejected'].includes(o.payment.status)).sort((a, b) => (b.payment.verifiedAt || '').localeCompare(a.payment.verifiedAt || '')).slice(0, 8);
    content.innerHTML = head('Payment verification', 'Compare each uploaded bank transfer screenshot with the transfer received in the Green Hero bank account, then verify or reject the payment.') + `
      ${noticeHtml()}
      <h2 class="gh-section-title">Waiting for verification (${pending.length})</h2>
      ${pending.map(o => { const l = listingOf(o); return `
      <section class="gh-panel gh-pay">
        <div class="gh-proof"><div class="gh-proof-img" aria-hidden="true">🧾</div><strong>${esc(o.payment.file)}</strong><small>Customer's uploaded screenshot · ${esc(o.payment.uploadedAt.slice(11))}</small><small class="gh-proof-note">Sample placeholder — no real image in the prototype</small></div>
        <div>
          <div class="gh-panel-head"><div><p class="gh-meta">${o.id} · ${esc(o.customer)} · ${o.fulfilment}</p><h2>Order total ${RM(o.total)}</h2><p class="gh-meta">${o.qty} × ${o.size}-pc from ${esc(outletName(l.outletId))}${o.promo ? ` · promo ${esc(o.promo)} (– ${RM(o.discount)})` : ''}</p></div>${badge(o.status)}</div>
          <form class="gh-fields gh-cols-2" data-pay="${o.id}" novalidate>
            <label class="gh-field"><span>Amount received in bank (RM) *</span><input name="amount" type="number" step="0.01" min="0" placeholder="0.00"></label>
            <label class="gh-field"><span>Bank transaction reference *</span><input name="ref" placeholder="e.g. MBB123456"></label>
            <label class="gh-field gh-span-2"><span>Reason (required if rejecting)</span><input name="why" placeholder="e.g. No matching transfer found in bank statement"></label>
            <div class="gh-msg gh-span-2"></div>
            <div class="gh-row-btns gh-span-2"><button type="button" class="gh-btn gh-btn-ghost" data-act="reject">Reject payment</button><button class="gh-btn" data-act="verify">Verify payment</button></div>
          </form>
        </div>
      </section>`; }).join('') || `<section class="gh-panel"><p class="gh-empty">No payments are waiting for verification.</p></section>`}
      <section class="gh-panel"><h2>Recently checked</h2><div class="gh-table-wrap"><table class="gh-table"><thead><tr><th>Order</th><th>Customer</th><th class="gh-num">Total</th><th>Bank reference</th><th>Checked</th><th>Result</th></tr></thead><tbody>
        ${recent.map(o => `<tr><td>${o.id}</td><td>${esc(o.customer)}</td><td class="gh-num">${RM(o.total)}</td><td>${esc(o.payment.bankRef || '—')}</td><td>${esc((o.payment.verifiedAt || '').slice(11) || '—')} <small>${o.payment.verifiedAt ? fmtDate(o.payment.verifiedAt) : ''}</small></td><td>${badge(o.payment.status)}${o.payment.note ? `<br><small>${esc(o.payment.note)}</small>` : ''}</td></tr>`).join('')}
      </tbody></table></div></section>`;
    content.querySelectorAll('[data-pay]').forEach(f => {
      const o = S().orders.find(x => x.id === f.dataset.pay), msg = f.querySelector('.gh-msg');
      f.onsubmit = e => {
        e.preventDefault();
        const amtRaw = val(f, 'amount'), amt = Number(amtRaw), ref = val(f, 'ref').toUpperCase(), errs = [];
        if (amtRaw === '') errs.push('Enter the amount received in the bank account.');
        else if (Math.abs(amt - o.total) > 0.009) errs.push(`Amount received (${RM(amt)}) does not match the order total (${RM(o.total)}). Check the bank statement again, or reject the payment.`);
        if (!/^[A-Z0-9-]{6,20}$/.test(ref)) errs.push('Enter the bank transaction reference (6–20 letters or numbers).');
        else if (S().orders.some(x => x !== o && x.payment.bankRef === ref)) errs.push('This bank reference has already been used to verify another order.');
        if (errs.length) return fail(msg, errs);
        Object.assign(o.payment, { status: 'Verified', bankRef: ref, amountReceived: amt, verifiedAt: `${today()} ${nowHM()}` });
        o.status = 'Confirmed'; GH.save();
        done('Payment verification', `<strong>${o.id} payment verified.</strong> ${o.fulfilment === 'Delivery' ? 'Book the delivery in Delivery arrangements.' : `The customer can now collect with code ${o.code}.`}`);
      };
      f.querySelector('[data-act="reject"]').onclick = () => {
        const why = val(f, 'why');
        if (why.length < 10) return fail(msg, ['Enter a reason of at least 10 characters for rejecting this payment.']);
        Object.assign(o.payment, { status: 'Rejected', note: why, verifiedAt: `${today()} ${nowHM()}` });
        o.status = 'Payment rejected'; releaseStock(o); GH.save();
        done('Payment verification', `<strong>${o.id} payment rejected.</strong> The reserved bundle(s) have been released back to the listing.`);
      };
    });
  };

  /* ===== AD5: Delivery arrangements ===== */
  const PROVIDERS = ['Lalamove', 'GrabExpress', 'Borzo'];
  pages['Delivery arrangements'] = ({ content }) => {
    const del = S().orders.filter(o => o.fulfilment === 'Delivery' && o.status !== 'Cancelled');
    const toBook = del.filter(o => o.payment.status === 'Verified' && !o.delivery);
    const booked = del.filter(o => o.delivery?.status === 'Booked');
    const doneList = del.filter(o => o.delivery?.status === 'Delivered');
    const waitingPay = del.filter(o => o.payment.status !== 'Verified');
    const pickupDefault = o => { const l = listingOf(o); return `${l.date}T${l.end === '23:59' ? '23:30' : l.end}`; };
    content.innerHTML = head('Delivery arrangements', 'Record the delivery address for each paid delivery order and book a third-party delivery service to collect from the outlet.') + `
      ${noticeHtml()}
      <h2 class="gh-section-title">To book (${toBook.length})</h2>
      ${toBook.map(o => { const l = listingOf(o), out = GH.outlet(l.outletId); return `
      <section class="gh-panel">
        <div class="gh-panel-head"><div><p class="gh-meta">${o.id} · ${esc(o.customer)} · ${esc(o.phone)}</p><h2>${o.qty} × ${o.size}-piece bundle</h2><p class="gh-meta">Collect from ${esc(out.name)}, ${esc(out.address)}</p></div>${badge(o.status)}</div>
        <form class="gh-fields gh-cols-3" data-book="${o.id}" novalidate>
          <label class="gh-field gh-span-3"><span>Delivery address *</span><input name="address" value="${esc(o.address)}"></label>
          <label class="gh-field"><span>Delivery service *</span><select name="provider"><option value="">Select a service</option>${PROVIDERS.map(p => `<option>${p}</option>`).join('')}</select></label>
          <label class="gh-field"><span>Booking reference *</span><input name="ref" placeholder="From the delivery service"></label>
          <label class="gh-field"><span>Pickup at outlet *</span><input name="pickup" type="datetime-local" value="${pickupDefault(o)}"></label>
          <label class="gh-field"><span>Fee charged by service (RM) *</span><input name="fee" type="number" step="0.01" min="0" placeholder="0.00"></label>
          <div class="gh-msg gh-span-3"></div>
          <div class="gh-row-btns gh-span-3"><button class="gh-btn">Record booking</button></div>
        </form>
      </section>`; }).join('') || `<section class="gh-panel"><p class="gh-empty">No paid delivery orders waiting to be booked.</p></section>`}
      <section class="gh-panel"><h2>Booked deliveries (${booked.length})</h2><div class="gh-table-wrap"><table class="gh-table"><thead><tr><th>Order</th><th>Deliver to</th><th>Service</th><th>Pickup</th><th class="gh-num">Fee</th><th></th></tr></thead><tbody>
        ${booked.map(o => `<tr><td><strong>${o.id}</strong><br><small>${esc(o.customer)}</small></td><td>${esc(o.address)}</td><td>${esc(o.delivery.provider)}<br><small>${esc(o.delivery.ref)}</small></td><td>${esc(o.delivery.pickup.replace('T', ' '))}</td><td class="gh-num">${RM(o.delivery.fee)}</td><td><button class="gh-btn gh-btn-sm" data-delivered="${o.id}">Mark delivered</button></td></tr>`).join('') || `<tr><td colspan="6" class="gh-empty">No deliveries in progress.</td></tr>`}
      </tbody></table></div></section>
      <section class="gh-panel"><h2>Waiting for payment (${waitingPay.length})</h2><p class="gh-hint">Delivery can only be booked after the payment is verified.</p><div class="gh-table-wrap"><table class="gh-table"><tbody>
        ${waitingPay.map(o => `<tr><td><strong>${o.id}</strong></td><td>${esc(o.customer)}</td><td>${esc(o.address)}</td><td>${badge(o.payment.status)}</td></tr>`).join('') || `<tr><td class="gh-empty">None.</td></tr>`}
      </tbody></table></div></section>
      <section class="gh-panel"><h2>Delivered</h2><div class="gh-table-wrap"><table class="gh-table"><tbody>
        ${doneList.map(o => `<tr><td><strong>${o.id}</strong> <small>${fmtDate(o.date)}</small></td><td>${esc(o.customer)}</td><td>${esc(o.delivery.provider)} · ${esc(o.delivery.ref)}</td><td class="gh-num">${RM(o.delivery.fee)}</td><td>${badge('Delivered')}</td></tr>`).join('') || `<tr><td class="gh-empty">None yet.</td></tr>`}
      </tbody></table></div></section>`;
    content.querySelectorAll('[data-book]').forEach(f => f.onsubmit = e => {
      e.preventDefault();
      const o = S().orders.find(x => x.id === f.dataset.book);
      const v = { address: val(f, 'address'), provider: val(f, 'provider'), ref: val(f, 'ref').toUpperCase(), pickup: val(f, 'pickup'), fee: val(f, 'fee') };
      const errs = [];
      if (v.address.length < 15) errs.push('Enter the full delivery address, including postcode.');
      else if (!/\b\d{5}\b/.test(v.address)) errs.push('The delivery address must include a 5-digit postcode.');
      if (!v.provider) errs.push('Select the delivery service.');
      if (v.ref.length < 4) errs.push('Enter the booking reference from the delivery service.');
      if (!v.pickup) errs.push('Enter the pickup date and time.');
      else if (v.pickup < `${today()}T${nowHM()}`) errs.push('The pickup time cannot be in the past.');
      if (v.fee === '' || Number(v.fee) < 0) errs.push('Enter the fee charged by the delivery service (RM 0.00 or more).');
      if (errs.length) return fail(f.querySelector('.gh-msg'), errs);
      o.address = v.address;
      o.delivery = { provider: v.provider, ref: v.ref, pickup: v.pickup, fee: Number(v.fee), status: 'Booked', bookedAt: `${today()} ${nowHM()}` };
      o.status = 'Out for delivery'; GH.save();
      done('Delivery arrangements', `<strong>${o.id}: ${esc(v.provider)} booked (${esc(v.ref)}).</strong>`);
    });
    content.querySelectorAll('[data-delivered]').forEach(b => b.onclick = () => {
      const o = S().orders.find(x => x.id === b.dataset.delivered);
      o.delivery.status = 'Delivered'; o.status = 'Completed'; GH.save();
      done('Delivery arrangements', `<strong>${o.id} delivered and completed.</strong>`);
    });
  };

  /* ===== AD6: Promotion codes ===== */
  pages['Promotion codes'] = ({ content }) => {
    content.innerHTML = head('Promotion codes', 'Create and update promotion codes, and activate or deactivate them. Customers can only use a code that is active, within its dates and under its usage limit.') + `
      ${noticeHtml()}
      <div class="gh-panel-head gh-bare"><span class="gh-hint">${S().promos.length} codes</span><button class="gh-btn" id="prNew">＋ Create promotion code</button></div>
      <div id="prForm"></div>
      <section class="gh-panel"><div class="gh-table-wrap"><table class="gh-table"><thead><tr><th>Code</th><th>Discount</th><th class="gh-num">Min. spend</th><th>Applies to</th><th>Valid</th><th class="gh-num">Used</th><th>Status</th><th></th></tr></thead><tbody>
        ${S().promos.map((p, i) => `<tr><td><strong>${esc(p.code)}</strong><br><small>${esc(p.description)}</small></td><td>${p.type === 'percent' ? p.value + '%' : RM(p.value)} off</td><td class="gh-num">${RM(p.minSpend)}</td><td>${esc(p.fulfilment === 'All' ? 'All orders' : p.fulfilment)}</td><td>${fmtDate(p.start)}<br><small>to ${fmtDate(p.end)}</small></td><td class="gh-num">${p.used} / ${p.limit}</td><td>${badge(GH.promoState(p))}</td><td class="gh-nowrap"><button class="gh-link" data-edit="${i}">Edit</button> · <button class="gh-link" data-toggle="${i}">${p.active ? 'Deactivate' : 'Activate'}</button></td></tr>`).join('')}
      </tbody></table></div></section>`;
    const form = p => {
      const host = content.querySelector('#prForm');
      host.innerHTML = `<form class="gh-panel gh-subform" novalidate><h2>${p ? `Edit ${esc(p.code)}` : 'New promotion code'}</h2><div class="gh-msg"></div>
        <div class="gh-fields gh-cols-3">
          <label class="gh-field"><span>Code *</span><input name="code" value="${esc(p?.code)}" ${p ? 'readonly' : ''} placeholder="e.g. RESCUE10" class="gh-upper"></label>
          <label class="gh-field gh-span-2"><span>Description *</span><input name="description" value="${esc(p?.description)}" placeholder="Shown to customers"></label>
          <label class="gh-field"><span>Discount type *</span><select name="type">${GH.options([['percent', 'Percentage (%)'], ['fixed', 'Fixed amount (RM)']], p?.type || 'percent')}</select></label>
          <label class="gh-field"><span>Discount value *</span><input name="value" type="number" step="0.01" min="0" value="${p?.value ?? ''}"></label>
          <label class="gh-field"><span>Minimum spend (RM) *</span><input name="minSpend" type="number" step="0.01" min="0" value="${p?.minSpend ?? 0}"></label>
          <label class="gh-field"><span>Applies to *</span><select name="fulfilment">${GH.options([['All', 'All orders'], ['Self collection', 'Self collection only'], ['Delivery', 'Delivery only']], p?.fulfilment || 'All')}</select></label>
          <label class="gh-field"><span>Start date *</span><input name="start" type="date" value="${p?.start || today()}"></label>
          <label class="gh-field"><span>End date *</span><input name="end" type="date" value="${p?.end || addDays(today(), 30)}"></label>
          <label class="gh-field"><span>Usage limit *</span><input name="limit" type="number" min="1" step="1" value="${p?.limit ?? 100}"></label>
        </div>
        <div class="gh-actions"><button type="button" class="gh-btn gh-btn-outline" data-cancel>Cancel</button><button class="gh-btn">${p ? 'Save changes' : 'Create code'}</button></div></form>`;
      const f = host.querySelector('form');
      f.code.oninput = () => { f.code.value = f.code.value.toUpperCase(); };
      f.querySelector('[data-cancel]').onclick = () => { host.innerHTML = ''; };
      f.onsubmit = e => {
        e.preventDefault();
        const v = { code: val(f, 'code').toUpperCase(), description: val(f, 'description'), type: val(f, 'type'), value: Number(val(f, 'value')), minSpend: Number(val(f, 'minSpend')), fulfilment: val(f, 'fulfilment'), start: val(f, 'start'), end: val(f, 'end'), limit: Number(val(f, 'limit')) };
        const errs = [];
        if (!/^[A-Z0-9]{4,12}$/.test(v.code)) errs.push('Code must be 4–12 capital letters or numbers, with no spaces.');
        else if (!p && S().promos.some(x => x.code === v.code)) errs.push(`The code ${v.code} already exists.`);
        if (!v.description) errs.push('Enter a description.');
        if (!(v.value > 0)) errs.push('Discount value must be more than 0.');
        else if (v.type === 'percent' && v.value > 100) errs.push('A percentage discount cannot be more than 100%.');
        if (!(v.minSpend >= 0)) errs.push('Minimum spend cannot be negative.');
        else if (v.type === 'fixed' && v.value >= v.minSpend) errs.push('A fixed discount must be less than the minimum spend, so no order total goes to zero or below.');
        if (!v.start || !v.end) errs.push('Enter the start and end dates.');
        else if (v.end < v.start) errs.push('End date must be on or after the start date.');
        else if (!p && v.end < today()) errs.push('End date cannot be in the past.');
        if (!Number.isInteger(v.limit) || v.limit < 1) errs.push('Usage limit must be a whole number of at least 1.');
        else if (p && v.limit < p.used) errs.push(`Usage limit cannot be lower than the ${p.used} times this code has already been used.`);
        if (errs.length) return fail(f.querySelector('.gh-msg'), errs);
        if (p) Object.assign(p, v); else S().promos.unshift({ ...v, used: 0, active: true });
        GH.save(); done('Promotion codes', `<strong>${v.code} ${p ? 'updated' : 'created and activated'}.</strong>`);
      };
      host.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };
    content.querySelector('#prNew').onclick = () => form();
    content.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => form(S().promos[b.dataset.edit]));
    content.querySelectorAll('[data-toggle]').forEach(b => b.onclick = () => { const p = S().promos[b.dataset.toggle]; p.active = !p.active; GH.save(); done('Promotion codes', `<strong>${p.code} ${p.active ? 'activated' : 'deactivated'}.</strong>${p.active && GH.promoState(p) !== 'Active' ? ` It is switched on but customers still cannot use it: ${GH.promoState(p).toLowerCase()}.` : ''}`); });
  };

  /* ===== AD7: Commission rates ===== */
  pages['Commission rates'] = ({ content }) => {
    const nextMonday = addDays(weekStart(today()), 7);
    content.innerHTML = head('Commission rates', 'Manage the commission rate agreed with each food partner. A new rate starts on a Monday, so each weekly settlement uses one rate.') + `
      ${noticeHtml()}
      <section class="gh-panel"><h2>Change a commission rate</h2>
        <form class="gh-fields gh-cols-3" id="cForm" novalidate>
          <label class="gh-field"><span>Food partner *</span><select name="pid"><option value="">Select a partner</option>${GH.options(S().partners.map(p => [p.id, p.name]), '')}</select></label>
          <label class="gh-field"><span>New rate (%) *</span><input name="rate" type="number" min="0" max="50" step="0.5"></label>
          <label class="gh-field"><span>Effective from (Monday) *</span><input name="from" type="date" value="${nextMonday}" min="${today()}"></label>
          <label class="gh-field gh-span-3"><span>Reason / agreement note *</span><input name="note" placeholder="e.g. Agreed in partner review meeting on 4 Dec"></label>
          <div class="gh-msg gh-span-3"></div>
          <div class="gh-row-btns gh-span-3"><button class="gh-btn">Save new rate</button></div>
        </form></section>
      <section class="gh-panel"><h2>Current rates</h2><div class="gh-table-wrap"><table class="gh-table"><thead><tr><th>Partner</th><th class="gh-num">Current rate</th><th>Rate history</th><th>Status</th></tr></thead><tbody>
        ${S().partners.map(p => `<tr><td><strong>${esc(p.name)}</strong></td><td class="gh-num"><strong>${GH.currentRate(p.id)}%</strong></td><td>${[...p.rates].sort((a, b) => b.from.localeCompare(a.from)).map(r => `${r.rate}% from ${fmtDate(r.from)}${r.from > today() ? ' <em>(scheduled)</em>' : ''} <small>— ${esc(r.note)}</small>`).join('<br>')}</td><td>${badge(p.status)}</td></tr>`).join('')}
      </tbody></table></div></section>`;
    const f = content.querySelector('#cForm');
    f.onsubmit = e => {
      e.preventDefault();
      const v = { pid: val(f, 'pid'), rateRaw: val(f, 'rate'), from: val(f, 'from'), note: val(f, 'note') };
      const rate = Number(v.rateRaw), errs = [];
      if (!v.pid) errs.push('Select a food partner.');
      if (v.rateRaw === '' || !(rate >= 0 && rate <= 50)) errs.push('Commission rate must be between 0% and 50%.');
      else if (v.pid && rate === GH.rateOn(v.pid, v.from || today())) errs.push(`This partner is already on ${rate}% on that date.`);
      if (!v.from) errs.push('Enter the date the new rate starts.');
      else if (v.from <= today()) errs.push('The new rate must start in the future, so settlements already in progress are not changed.');
      else if (weekStart(v.from) !== v.from) errs.push('The effective date must be a Monday (the start of a settlement week).');
      if (v.note.length < 5) errs.push('Enter a short note on why the rate is changing.');
      if (errs.length) return fail(f.querySelector('.gh-msg'), errs);
      const p = GH.partner(v.pid);
      p.rates = p.rates.filter(r => r.from !== v.from); p.rates.push({ rate, from: v.from, note: v.note }); GH.save();
      done('Commission rates', `<strong>${esc(p.name)} will move to ${rate}% from ${fmtDate(v.from)}.</strong>`);
    };
  };

  /* ===== AD8: Partner settlements ===== */
  pages['Partner settlements'] = ({ content }) => {
    const weeks = GH.weeks();
    const def = weeks.find(w => w < weekStart(today())) || weeks[0];
    content.innerHTML = head('Partner settlements', 'Calculate each partner\'s weekly settlement: gross sales minus the agreed commission. Record the bank transfer once the partner is paid.') + `
      ${noticeHtml()}
      <div class="gh-filters"><label class="gh-field"><span>Settlement week</span><select id="wSel">${GH.options(weeks.map(w => [w, `${fmtDate(w)} – ${fmtDate(addDays(w, 6))}${w === weekStart(today()) ? ' (in progress)' : ''}`]), def)}</select></label></div>
      <div id="wBody"></div>`;
    const draw = () => {
      const ws = content.querySelector('#wSel').value;
      const rows = S().partners.map(p => GH.settlement(p.id, ws)).filter(s => s.gross > 0 || (GH.partner(s.pid).status === 'Active' && GH.partner(s.pid).joined <= s.we));
      const tot = k => rows.reduce((a, s) => a + s[k], 0);
      content.querySelector('#wBody').innerHTML = `<section class="gh-panel"><div class="gh-panel-head"><h2>Week of ${fmtDate(ws)}</h2><button class="gh-btn gh-btn-outline gh-btn-sm" id="wCsv">Download CSV</button></div>
        <div class="gh-table-wrap"><table class="gh-table"><thead><tr><th>Partner</th><th class="gh-num">Bundles sold</th><th class="gh-num">Gross sales</th><th class="gh-num">Rate</th><th class="gh-num">Commission</th><th class="gh-num">Net payout</th><th>Status</th><th></th></tr></thead><tbody>
        ${rows.map(s => `<tr><td><strong>${esc(GH.partner(s.pid).name)}</strong><br><small>${s.byOutlet.map(x => `${esc(x.outlet.name.split(' — ')[1] || x.outlet.name)}: ${RM(x.gross)}`).join(' · ')}</small></td><td class="gh-num">${s.bundles}</td><td class="gh-num">${RM(s.gross)}</td><td class="gh-num">${s.rate}%</td><td class="gh-num">– ${RM(s.commission)}</td><td class="gh-num"><strong>${RM(s.net)}</strong></td><td>${badge(s.status)}${s.paid ? `<br><small>${esc(s.paid.ref)}</small>` : ''}</td>
          <td>${s.status === 'Pending payout' && s.net > 0 ? `<div class="gh-pay-inline"><input placeholder="Transfer ref." data-ref="${s.pid}"><button class="gh-btn gh-btn-sm" data-paid="${s.pid}">Mark paid</button></div>` : ''}</td></tr>`).join('')}
        </tbody><tfoot><tr><td>Total</td><td class="gh-num">${tot('bundles')}</td><td class="gh-num">${RM(tot('gross'))}</td><td></td><td class="gh-num">– ${RM(tot('commission'))}</td><td class="gh-num">${RM(tot('net'))}</td><td colspan="2"></td></tr></tfoot></table></div>
        <div class="gh-msg" id="wMsg"></div>
        ${ws === weekStart(today()) ? `<p class="gh-hint">This week is still in progress. Settlements can be paid after Sunday.</p>` : ''}</section>`;
      content.querySelector('#wCsv').onclick = () => GH.csv(`settlements-${ws}.csv`, [['Partner', 'Week start', 'Bundles sold', 'Gross sales (RM)', 'Rate (%)', 'Commission (RM)', 'Net payout (RM)', 'Status', 'Transfer ref'], ...rows.map(s => [GH.partner(s.pid).name, ws, s.bundles, s.gross.toFixed(2), s.rate, s.commission.toFixed(2), s.net.toFixed(2), s.status, s.paid?.ref || ''])]);
      content.querySelectorAll('[data-paid]').forEach(b => b.onclick = () => {
        const ref = content.querySelector(`[data-ref="${b.dataset.paid}"]`).value.trim().toUpperCase();
        if (ref.length < 6) return fail(content.querySelector('#wMsg'), ['Enter the bank transfer reference (at least 6 characters) before marking a settlement as paid.']);
        S().settlements[`${b.dataset.paid}|${ws}`] = { paidOn: today(), ref }; GH.save();
        notice = { type: 'success', html: `<strong>Settlement for ${esc(GH.partner(b.dataset.paid).name)} marked as paid.</strong> The partner can see it in Sales & payouts.` };
        content.querySelector('#wBody').insertAdjacentHTML('beforebegin', ''); draw(); content.querySelector('#wBody').insertAdjacentHTML('afterbegin', noticeHtml());
      });
    };
    content.querySelector('#wSel').onchange = draw; draw();
  };

  /* ===== AD9 + AD10: Unsold food & donations ===== */
  const ORGS = ['Hope Community Kitchen', 'Rumah Kasih Shelter', 'Pusat Jagaan Sinar Harapan'];
  pages['Unsold food & donations'] = ({ content }) => {
    content.innerHTML = head('Unsold food & donations', 'Identify food left unsold after each selling period, and coordinate donation handoffs for food the partner has agreed to donate.') + `
      ${noticeHtml()}
      <div class="gh-filters"><label class="gh-field"><span>From</span><input type="date" id="uFrom" value="${dayOffset(-7)}"></label><label class="gh-field"><span>To</span><input type="date" id="uTo" value="${today()}"></label></div>
      <div id="uBody"></div>`;
    const draw = () => {
      const f = content.querySelector('#uFrom').value, t = content.querySelector('#uTo').value;
      const closed = S().listings.filter(l => GH.isLive(l) && GH.status(l) === 'Closed' && (!f || l.date >= f) && (!t || l.date <= t) && GH.remaining(l) > 0).sort((a, b) => b.date.localeCompare(a.date));
      const ready = S().listings.filter(l => l.donation === 'given' && !l.handoff);
      const scheduled = S().listings.filter(l => l.handoff?.status === 'Scheduled');
      const donated = closed.filter(l => l.handoff?.status === 'Completed');
      const consentLabel = l => { const d = GH.donationInfo(l); return d.done ? badge(d.done) : d.eligible ? badge('Awaiting partner') : `<small>${esc(d.reason)}</small>`; };
      content.querySelector('#uBody').innerHTML = `
        <section class="portal-overview-grid gh-grid-4">
          <article class="portal-overview-card"><span>Unsold bundles</span><strong>${closed.reduce((a, l) => a + GH.remaining(l), 0)}</strong><small>${closed.reduce((a, l) => a + GH.unsoldPieces(l), 0)} pieces across ${closed.length} listings</small></article>
          <article class="portal-overview-card"><span>Ready for handoff</span><strong>${ready.length}</strong><small>partner consent given</small></article>
          <article class="portal-overview-card"><span>Pickups scheduled</span><strong>${scheduled.length}</strong><small>waiting to be completed</small></article>
          <article class="portal-overview-card"><span>Donations completed</span><strong>${donated.length}</strong><small>${donated.reduce((a, l) => a + l.handoff.bundles, 0)} bundles in this period</small></article>
        </section>
        <h2 class="gh-section-title">Ready for handoff (${ready.length})</h2>
        ${ready.map(l => `<section class="gh-panel">
          <div class="gh-panel-head"><div><p class="gh-meta">${l.id} · ${fmtDate(l.date)} · ${esc(partnerName(l))}</p><h2>${esc(l.description)}</h2><p class="gh-meta">Collect from ${esc(GH.outlet(l.outletId).address)}</p></div>${badge('Consent given')}</div>
          <p class="gh-hint">Unsold: ${l.bundles.filter(b => b.listed > b.sold).map(b => `${b.listed - b.sold} × ${b.size}-pc`).join(', ')} (${GH.remaining(l)} bundles)</p>
          <form class="gh-fields gh-cols-3" data-handoff="${l.id}" novalidate>
            <label class="gh-field"><span>Recipient organisation *</span><select name="org"><option value="">Select</option>${ORGS.map(o => `<option>${o}</option>`).join('')}</select></label>
            <label class="gh-field"><span>Contact person & phone *</span><input name="contact" placeholder="e.g. Encik Rahman, 019-334 2210"></label>
            <label class="gh-field"><span>Pickup date & time *</span><input name="pickup" type="datetime-local" value="${nowHM() < '21:00' ? today() + 'T21:30' : addDays(today(), 1) + 'T10:00'}"></label>
            <label class="gh-field"><span>Bundles to donate *</span><input name="bundles" type="number" min="1" max="${GH.remaining(l)}" value="${GH.remaining(l)}"></label>
            <div class="gh-msg gh-span-3"></div>
            <div class="gh-row-btns gh-span-3"><button class="gh-btn">Schedule handoff</button></div>
          </form></section>`).join('') || `<section class="gh-panel"><p class="gh-empty">No consented food waiting for a handoff.</p></section>`}
        <section class="gh-panel"><h2>Scheduled handoffs (${scheduled.length})</h2><div class="gh-table-wrap"><table class="gh-table"><thead><tr><th>Listing</th><th>Recipient</th><th>Pickup</th><th class="gh-num">Bundles</th><th></th></tr></thead><tbody>
          ${scheduled.map(l => `<tr><td><strong>${l.id}</strong><br><small>${esc(outletName(l.outletId))}</small></td><td>${esc(l.handoff.org)}<br><small>${esc(l.handoff.contact)}</small></td><td>${esc(l.handoff.pickup.replace('T', ' '))}</td><td class="gh-num">${l.handoff.bundles}</td><td class="gh-nowrap"><button class="gh-btn gh-btn-sm" data-complete="${l.id}">Mark handed over</button> <button class="gh-link" data-unschedule="${l.id}">Cancel</button></td></tr>`).join('') || `<tr><td colspan="5" class="gh-empty">None scheduled.</td></tr>`}
        </tbody></table></div></section>
        <section class="gh-panel"><h2>All unsold food in this period</h2><div class="gh-table-wrap"><table class="gh-table"><thead><tr><th>Listing</th><th>Partner / outlet</th><th class="gh-num">Unsold bundles</th><th class="gh-num">Pieces</th><th>Partner consent</th><th>Handoff</th></tr></thead><tbody>
          ${closed.map(l => `<tr><td><strong>${l.id}</strong><br><small>${fmtDate(l.date)}</small></td><td>${esc(partnerName(l))}<br><small>${esc(outletName(l.outletId))}</small></td><td class="gh-num">${GH.remaining(l)}</td><td class="gh-num">${GH.unsoldPieces(l)}</td><td>${consentLabel(l)}</td><td>${l.handoff ? badge(l.handoff.status) + `<br><small>${esc(l.handoff.org)}</small>` : '—'}</td></tr>`).join('') || `<tr><td colspan="6" class="gh-empty">No unsold food in this period.</td></tr>`}
        </tbody></table></div></section>`;
      content.querySelectorAll('[data-handoff]').forEach(form => form.onsubmit = e => {
        e.preventDefault();
        const l = GH.listing(form.dataset.handoff), v = { org: val(form, 'org'), contact: val(form, 'contact'), pickup: val(form, 'pickup'), bundles: Number(val(form, 'bundles')) }, errs = [];
        if (!v.org) errs.push('Select the recipient organisation.');
        if (v.contact.length < 5) errs.push('Enter the contact person and phone number.');
        if (!v.pickup) errs.push('Enter the pickup date and time.');
        else if (v.pickup < `${today()}T${nowHM()}`) errs.push('The pickup time cannot be in the past.');
        if (!Number.isInteger(v.bundles) || v.bundles < 1 || v.bundles > GH.remaining(l)) errs.push(`Bundles to donate must be between 1 and ${GH.remaining(l)} (the unsold quantity).`);
        if (errs.length) return fail(form.querySelector('.gh-msg'), errs);
        l.handoff = { status: 'Scheduled', ...v }; GH.save();
        done('Unsold food & donations', `<strong>Handoff scheduled for ${l.id}:</strong> ${esc(v.org)} at ${esc(v.pickup.replace('T', ' '))}.`);
      });
      content.querySelectorAll('[data-complete]').forEach(b => b.onclick = () => { const l = GH.listing(b.dataset.complete); l.handoff.status = 'Completed'; l.handoff.completedOn = today(); GH.save(); done('Unsold food & donations', `<strong>${l.id}: ${l.handoff.bundles} bundle(s) handed over to ${esc(l.handoff.org)}.</strong> This now counts as a completed donation in the founder's reports.`); });
      content.querySelectorAll('[data-unschedule]').forEach(b => b.onclick = () => { const l = GH.listing(b.dataset.unschedule); l.handoff = null; GH.save(); done('Unsold food & donations', `<strong>Handoff for ${l.id} cancelled.</strong> It is back in Ready for handoff.`); });
    };
    content.querySelectorAll('#uFrom,#uTo').forEach(el => el.onchange = draw); draw();
  };

  /* ===== AD11: Reports ===== */
  const REPORTS = {
    sales: { name: 'Sales by partner and outlet', build: (f, t) => {
      const rows = S().outlets.map(o => { const ls = S().listings.filter(l => GH.isLive(l) && l.outletId === o.id && l.date >= f && l.date <= t && l.date <= today()); return [GH.partner(o.partnerId).name, o.name, ls.length, ls.reduce((a, l) => a + GH.listed(l), 0), ls.reduce((a, l) => a + GH.sold(l), 0), ls.reduce((a, l) => a + GH.value(l), 0)]; }).filter(r => r[2]);
      return { cols: ['Partner', 'Outlet', 'Listings', 'Bundles listed', 'Bundles sold', 'Sales (RM)'], money: [5], rows, total: ['Total', '', ...[2, 3, 4, 5].map(i => rows.reduce((a, r) => a + r[i], 0))] }; } },
    orders: { name: 'Orders and payments', build: (f, t) => {
      const rows = S().orders.filter(o => o.date >= f && o.date <= t).map(o => [o.id, o.date, o.customer, outletName(listingOf(o).outletId), o.fulfilment, o.promo || '', o.total, o.payment.status, o.status]);
      return { cols: ['Order', 'Date', 'Customer', 'Outlet', 'Fulfilment', 'Promo', 'Total (RM)', 'Payment', 'Status'], money: [6], rows, total: ['Total', '', `${rows.length} orders`, '', '', '', rows.reduce((a, r) => a + r[6], 0), '', ''] }; } },
    unsold: { name: 'Unsold food and donations', build: (f, t) => {
      const rows = S().listings.filter(l => GH.isLive(l) && GH.status(l) === 'Closed' && l.date >= f && l.date <= t && GH.remaining(l) > 0).map(l => [l.id, l.date, outletName(l.outletId), GH.remaining(l), GH.unsoldPieces(l), GH.donationInfo(l).done || (GH.donationInfo(l).eligible ? 'Awaiting partner' : 'Not eligible'), l.handoff?.status === 'Completed' ? l.handoff.bundles : 0, l.handoff?.org || '']);
      return { cols: ['Listing', 'Date', 'Outlet', 'Unsold bundles', 'Unsold pieces', 'Consent', 'Bundles donated', 'Recipient'], money: [], rows, total: ['Total', '', '', rows.reduce((a, r) => a + r[3], 0), rows.reduce((a, r) => a + r[4], 0), '', rows.reduce((a, r) => a + r[6], 0), ''] }; } },
    settlements: { name: 'Partner settlements', build: (f, t) => {
      const rows = GH.weeks().filter(w => w >= weekStart(f) && w <= t).flatMap(w => S().partners.map(p => GH.settlement(p.id, w)).filter(s => s.gross > 0).map(s => [fmtDate(s.ws), GH.partner(s.pid).name, s.gross, `${s.rate}%`, s.commission, s.net, s.status]));
      return { cols: ['Week', 'Partner', 'Gross (RM)', 'Rate', 'Commission (RM)', 'Net payout (RM)', 'Status'], money: [2, 4, 5], rows, total: ['Total', '', rows.reduce((a, r) => a + r[2], 0), '', rows.reduce((a, r) => a + r[4], 0), rows.reduce((a, r) => a + r[5], 0), ''] }; } }
  };
  pages['Reports'] = ({ content }) => {
    content.innerHTML = head('Reports', 'Generate operational reports for a chosen period. Download them as a CSV file to open in Excel, or print them.') + `
      <section class="gh-panel gh-noprint"><form class="gh-fields gh-cols-4" id="repForm" novalidate>
        <label class="gh-field"><span>Report *</span><select name="type">${GH.options(Object.entries(REPORTS).map(([k, r]) => [k, r.name]), 'sales')}</select></label>
        <label class="gh-field"><span>From *</span><input type="date" name="from" value="${dayOffset(-6)}"></label>
        <label class="gh-field"><span>To *</span><input type="date" name="to" value="${today()}"></label>
        <div class="gh-field"><span>&nbsp;</span><button class="gh-btn">Generate report</button></div>
        <div class="gh-msg gh-span-4"></div>
      </form></section>
      <div id="repOut"></div>`;
    const f = content.querySelector('#repForm');
    f.onsubmit = e => {
      e.preventDefault();
      const type = val(f, 'type'), from = val(f, 'from'), to = val(f, 'to'), errs = [];
      if (!from || !to) errs.push('Enter both dates.');
      else if (to < from) errs.push('The "To" date must be on or after the "From" date.');
      else if (from > today()) errs.push('The report period cannot start in the future.');
      if (errs.length) return fail(f.querySelector('.gh-msg'), errs);
      f.querySelector('.gh-msg').innerHTML = '';
      const R = REPORTS[type], r = R.build(from, to);
      const cell = (v, i) => r.money.includes(i) && typeof v === 'number' ? RM(v) : esc(v);
      const out = content.querySelector('#repOut');
      out.innerHTML = `<section class="gh-panel gh-report"><div class="gh-panel-head"><div><p class="gh-meta">GREEN HERO OPERATIONAL REPORT · generated ${fmtDate(today())} ${nowHM()}</p><h2>${R.name}</h2><p class="gh-meta">${fmtDate(from)} – ${fmtDate(to)} · ${r.rows.length} row(s)</p></div>
        <div class="gh-row-btns gh-noprint"><button class="gh-btn gh-btn-outline gh-btn-sm" id="repCsv">Download CSV</button><button class="gh-btn gh-btn-outline gh-btn-sm" onclick="window.print()">Print</button></div></div>
        ${r.rows.length ? `<div class="gh-table-wrap"><table class="gh-table"><thead><tr>${r.cols.map((c, i) => `<th class="${typeof r.rows[0][i] === 'number' ? 'gh-num' : ''}">${esc(c)}</th>`).join('')}</tr></thead><tbody>
        ${r.rows.map(row => `<tr>${row.map((v, i) => `<td class="${typeof v === 'number' ? 'gh-num' : ''}">${cell(v, i)}</td>`).join('')}</tr>`).join('')}</tbody>
        <tfoot><tr>${r.total.map((v, i) => `<td class="${typeof v === 'number' ? 'gh-num' : ''}">${cell(v, i)}</td>`).join('')}</tr></tfoot></table></div>` : `<p class="gh-empty">No data for this period.</p>`}</section>`;
      out.querySelector('#repCsv').onclick = () => GH.csv(`green-hero-${type}-${from}-to-${to}.csv`, [r.cols, ...r.rows.map(row => row.map((v, i) => r.money.includes(i) && typeof v === 'number' ? v.toFixed(2) : v))]);
    };
  };

  window.GreenHeroPages = window.GreenHeroPages || {};
  window.GreenHeroPages.admin = {
    pages,
    init({ go }) { goRef = go; GH.mountShell('admin', { name: 'Nadia Hassan', sub: 'Green Hero · Operations admin', initials: 'NH' }); }
  };
})();
