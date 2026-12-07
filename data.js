/* Green Hero — shared prototype data and helpers
   One sample data store used by every workspace (partner, admin, founder; customer can use it too).
   Saved in the browser's localStorage so changes made in one role show up in the others.
   Prototype only: no server, no real accounts or payments. */
(() => {
  const STORE = 'gh_marketplace_demo_v3';

  /* ---------- formatting helpers ---------- */
  const pad = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const today = () => iso(new Date());
  const dayOffset = n => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };
  const addDays = (s, n) => { const [y, m, d] = s.split('-').map(Number); return iso(new Date(y, m - 1, d + n)); };
  const nowHM = () => { const d = new Date(); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  const minsAgo = m => { const d = new Date(); d.setMinutes(d.getMinutes() - m); return d.getDate() === new Date().getDate() ? `${pad(d.getHours())}:${pad(d.getMinutes())}` : '00:00'; };
  const RM = n => 'RM ' + Number(n || 0).toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmtDate = s => { if (!s) return '—'; const [y, m, d] = s.slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('en-MY', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }); };
  const fmtShort = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('en-MY', { day: 'numeric', month: 'short' }); };
  const weekStart = s => { const [y, m, d] = s.split('-').map(Number); const dt = new Date(y, m - 1, d); dt.setDate(dt.getDate() - ((dt.getDay() + 6) % 7)); return iso(dt); };
  const pct = n => `${Math.round(n * 1000) / 10}%`;

  /* ---------- sample data ---------- */
  const seed = () => {
    const h = new Date().getHours();
    const start = h >= 1 ? `${pad(h - 1)}:00` : '00:00';
    const end = h + 3 <= 23 ? `${pad(h + 3)}:00` : '23:59';
    const T = today();

    const partners = [
      { id: 'P1', name: 'Roti Lane Bakery Sdn. Bhd.', contact: 'Tan Mei Ling', email: 'meiling@rotilane.my', phone: '012-345 6789', status: 'Active', joined: '2026-03-02', rates: [{ rate: 15, from: '2026-01-01', note: 'Standard rate' }] },
      { id: 'P2', name: 'Kopi & Kuih Corner', contact: 'Ahmad Faizal', email: 'faizal@kopikuih.my', phone: '013-882 4410', status: 'Active', joined: '2026-05-18', rates: [{ rate: 15, from: '2026-01-01', note: 'Standard rate' }, { rate: 12, from: '2026-09-07', note: 'Reduced rate for high monthly volume' }] },
      { id: 'P3', name: 'Seri Rasa Catering', contact: 'Lakshmi Devi', email: 'lakshmi@serirasa.my', phone: '017-650 2391', status: 'Active', joined: '2026-07-06', rates: [{ rate: 15, from: '2026-01-01', note: 'Standard rate' }] },
      { id: 'P4', name: 'Green Bowl Café', contact: 'Jason Wong', email: 'jason@greenbowl.my', phone: '016-221 9087', status: 'Inactive', joined: '2026-04-13', rates: [{ rate: 15, from: '2026-01-01', note: 'Standard rate' }] }
    ];
    const outlets = [
      { id: 'O1', partnerId: 'P1', name: 'Roti Lane — Bangsar', address: '12, Jalan Telawi 3, Bangsar Baru, 59100 Kuala Lumpur', area: 'Bangsar', collection: '21:00 – 22:00', status: 'Active' },
      { id: 'O2', partnerId: 'P1', name: 'Roti Lane — SS2 Petaling Jaya', address: '45, Jalan SS 2/24, 47300 Petaling Jaya, Selangor', area: 'Petaling Jaya', collection: '20:30 – 21:30', status: 'Active' },
      { id: 'O3', partnerId: 'P2', name: 'Kopi & Kuih — Bangsar South', address: 'G-07, The Sphere, Bangsar South, 59200 Kuala Lumpur', area: 'Bangsar South', collection: '19:30 – 20:30', status: 'Active' },
      { id: 'O4', partnerId: 'P2', name: 'Kopi & Kuih — SS15 Subang Jaya', address: '18, Jalan SS 15/4, 47500 Subang Jaya, Selangor', area: 'Subang Jaya', collection: '20:00 – 21:00', status: 'Active' },
      { id: 'O5', partnerId: 'P3', name: 'Seri Rasa — Cheras', address: '3, Jalan Manis 4, Taman Segar, 56100 Cheras, Kuala Lumpur', area: 'Cheras', collection: '20:30 – 21:30', status: 'Active' },
      { id: 'O6', partnerId: 'P4', name: 'Green Bowl — Mont Kiara', address: 'L1-12, Arcoris Mont Kiara, 50480 Kuala Lumpur', area: 'Mont Kiara', collection: '20:00 – 21:00', status: 'Inactive' }
    ];
    const templates = {
      O1: { description: 'Assorted sourdough loaves and butter croissants', category: 'Bread & pastries', start: '19:00', end: '22:00', bundles: [[10, 18, 8], [15, 25, 5]] },
      O2: { description: 'Cheesecake slices, brownies and muffins', category: 'Cakes & desserts', start: '18:30', end: '21:30', bundles: [[10, 20, 6], [25, 38, 3]] },
      O3: { description: 'Nyonya kuih and curry puffs', category: 'Cakes & desserts', start: '17:30', end: '20:30', bundles: [[12, 15, 6]] },
      O4: { description: 'Kuih lapis, onde-onde and seri muka', category: 'Cakes & desserts', start: '18:00', end: '21:00', bundles: [[12, 15, 5]] },
      O5: { description: 'Nasi lemak and mixed rice set portions', category: 'Cooked meals', start: '18:00', end: '21:30', bundles: [[4, 22, 6], [8, 40, 3]] }
    };
    const orgs = ['Hope Community Kitchen', 'Rumah Kasih Shelter', 'Pusat Jagaan Sinar Harapan'];
    const listings = [];
    let id = 1001;
    for (let d = 21; d >= 1; d--) {
      const date = dayOffset(-d);
      ['O1', 'O2', 'O3', 'O4', 'O5'].forEach((oid, k) => {
        if (oid === 'O4' && d % 3 === 0) return; // SS15 does not list every day
        const t = templates[oid];
        const bundles = t.bundles.map(([size, price, listed], j) => {
          const v = (d * 5 + k * 3 + j * 7) % 5;
          return { size, price, listed, sold: Math.max(0, listed - (v === 0 ? 3 : v === 1 ? 2 : v === 2 ? 1 : 0)) };
        });
        if (d === 1 && oid === 'O1') { bundles[0].sold = 7; bundles[1].sold = 3; }
        if (d === 1 && oid === 'O2') { bundles[0].sold = 6; bundles[1].sold = 2; }
        if (d === 1 && oid === 'O3') { bundles[0].sold = 4; }
        if (d === 1 && oid === 'O5') { bundles[0].sold = 4; bundles[1].sold = 3; }
        const l = { id: 'L-' + id++, outletId: oid, date, start: t.start, end: t.end, description: t.description, category: t.category, bundles, approval: 'Approved', donation: null, handoff: null };
        const unsold = bundles.reduce((a, b) => a + b.listed - b.sold, 0);
        if (unsold > 0) {
          if (d === 1) l.donation = ['O1', 'O2'].includes(oid) ? null : 'given';     // P1 still to decide; others consented, waiting for admin
          else if (d === 2 && oid === 'O2') l.donation = 'declined';
          else if (d <= 4) { l.donation = 'given'; l.handoff = d === 2 && oid === 'O5' ? { status: 'Scheduled', org: orgs[0], contact: 'Encik Rahman, 019-334 2210', pickup: `${today()}T21:45`, bundles: unsold } : { status: 'Completed', org: orgs[(d + k) % 3], contact: 'Volunteer desk', pickup: `${addDays(date, 0)}T22:15`, bundles: unsold, completedOn: date }; }
          else if (d % 2 === 0) { l.donation = 'given'; l.handoff = { status: 'Completed', org: orgs[(d + k) % 3], contact: 'Volunteer desk', pickup: `${date}T22:15`, bundles: unsold, completedOn: date }; }
          else l.donation = 'expired';
        }
        listings.push(l);
      });
    }
    // A rejected listing from last week
    listings.push({ id: 'L-' + id++, outletId: 'O3', date: dayOffset(-5), start: '12:00', end: '14:00', description: 'Leftover kuih from morning', category: 'Cakes & desserts', bundles: [{ size: 12, price: 30, listed: 4, sold: 0 }], approval: 'Rejected', rejectReason: 'Selling period is outside the evening surplus window and the price is too high for a surplus bundle.', donation: null, handoff: null });
    // Today's approved listings (open now, so the demo always has a live selling window)
    const mk = (oid, sold) => { const t = templates[oid]; return { id: 'L-' + id++, outletId: oid, date: T, start, end, description: t.description, category: t.category, bundles: t.bundles.slice(0, sold.length).map(([size, price, listed], j) => ({ size, price, listed, sold: sold[j] })), approval: 'Approved', donation: null, handoff: null }; };
    const tO1 = mk('O1', [5, 2]), tO2 = mk('O2', [1]), tO3 = mk('O3', [1]), tO5 = mk('O5', [1, 0]);
    listings.push(tO1, tO2, tO3, tO5);
    // Submitted listings waiting for admin approval
    listings.push({ id: 'L-' + id++, outletId: 'O4', date: dayOffset(1), start: '18:00', end: '21:00', description: 'Kuih lapis, onde-onde and seri muka', category: 'Cakes & desserts', bundles: [{ size: 12, price: 15, listed: 5, sold: 0 }], approval: 'Pending', submitted: `${T} ${minsAgo(95)}`, donation: null, handoff: null });
    listings.push({ id: 'L-' + id++, outletId: 'O5', date: dayOffset(1), start: '18:00', end: '21:30', description: 'Nasi lemak and mixed rice set portions', category: 'Cooked meals', bundles: [{ size: 4, price: 22, listed: 6, sold: 0 }, { size: 8, price: 40, listed: 3, sold: 0 }], approval: 'Pending', submitted: `${T} ${minsAgo(40)}`, donation: null, handoff: null });

    const order = (o) => ({ promo: null, discount: 0, deliveryFee: 0, address: '', code: null, delivery: null, collectedAt: null, cancelReason: null, date: T, ...o });
    const proof = (file, at) => ({ status: 'Pending verification', file, uploadedAt: `${T} ${at}` });
    const ok = (file, at) => ({ status: 'Verified', file, uploadedAt: `${T} ${at}`, bankRef: 'MBB' + Math.floor(100000 + Math.random() * 899999), amountReceived: null, verifiedAt: `${T} ${at}` });
    const orders = [
      order({ id: 'ORD-20427', time: minsAgo(55), customer: 'Daniel Lee', email: 'daniel.lee@mail.com', phone: '011-2345 6611', listingId: tO1.id, size: 15, qty: 1, unitPrice: 25, fulfilment: 'Self collection', code: 'GH-3M9Q', payment: ok('daniel_transfer.jpg', minsAgo(52)), status: 'Completed', collectedAt: minsAgo(10) }),
      order({ id: 'ORD-20431', time: minsAgo(48), customer: 'Nurul Aina', email: 'nurul.aina@mail.com', phone: '012-998 2104', listingId: tO1.id, size: 10, qty: 1, unitPrice: 18, fulfilment: 'Self collection', code: 'GH-7K2P', payment: ok('nurul_payment.png', minsAgo(45)), status: 'Confirmed' }),
      order({ id: 'ORD-20433', time: minsAgo(44), customer: 'Siti Hajar', email: 'sitihajar@mail.com', phone: '019-441 7720', listingId: tO1.id, size: 10, qty: 1, unitPrice: 18, fulfilment: 'Delivery', deliveryFee: 8, address: 'Unit 8-3, Residensi Bangsar Hill, Jalan Bukit Bandaraya, 59100 Kuala Lumpur', payment: ok('siti_bank.jpg', minsAgo(40)), status: 'Confirmed' }),
      order({ id: 'ORD-20434', time: minsAgo(41), customer: 'Lim Wei Jie', email: 'weijie.lim@mail.com', phone: '016-552 8031', listingId: tO1.id, size: 10, qty: 1, unitPrice: 18, fulfilment: 'Delivery', deliveryFee: 8, address: '22, Jalan Ara, Bangsar, 59100 Kuala Lumpur', payment: ok('weijie_transfer.jpg', minsAgo(38)), status: 'Out for delivery', delivery: { provider: 'Lalamove', ref: 'LLM-88213', pickup: `${T}T${end === '23:59' ? '23:30' : end}`, fee: 7.5, status: 'Booked', bookedAt: `${T} ${minsAgo(30)}` } }),
      order({ id: 'ORD-20435', time: minsAgo(36), customer: 'Priya Ramasamy', email: 'priya.r@mail.com', phone: '012-776 1093', listingId: tO2.id, size: 10, qty: 1, unitPrice: 20, fulfilment: 'Self collection', code: 'GH-5T4X', payment: ok('priya_receipt.png', minsAgo(33)), status: 'Confirmed' }),
      order({ id: 'ORD-20438', time: minsAgo(30), customer: 'Arif Hakimi', email: 'arif.hakimi@mail.com', phone: '013-205 6648', listingId: tO1.id, size: 10, qty: 2, unitPrice: 18, fulfilment: 'Self collection', code: 'GH-8B1D', payment: proof('arif_transfer.jpg', minsAgo(26)), status: 'Payment under review' }),
      order({ id: 'ORD-20439', time: minsAgo(25), customer: 'Kavitha Nair', email: 'kavitha.n@mail.com', phone: '017-310 4482', listingId: tO1.id, size: 15, qty: 1, unitPrice: 25, promo: 'SAVE5', discount: 5, fulfilment: 'Self collection', code: 'GH-2R6W', payment: proof('kavitha_payment.jpg', minsAgo(20)), status: 'Payment under review' }),
      order({ id: 'ORD-20440', time: minsAgo(18), customer: 'Hafiz Rahman', email: 'hafiz.r@mail.com', phone: '014-889 0275', listingId: tO3.id, size: 12, qty: 1, unitPrice: 15, fulfilment: 'Delivery', deliveryFee: 8, address: 'B-12-5, Pantai Hillpark, Jalan Pantai Murni, 59200 Kuala Lumpur', payment: { status: 'Not uploaded' }, status: 'Awaiting payment' }),
      order({ id: 'ORD-20441', time: minsAgo(12), customer: 'Chong Mei Yee', email: 'meiyee.chong@mail.com', phone: '018-660 3317', listingId: tO5.id, size: 4, qty: 1, unitPrice: 22, promo: 'WELCOME10', discount: 2.2, fulfilment: 'Self collection', code: 'GH-9C3L', payment: proof('meiyee_transfer.png', minsAgo(8)), status: 'Payment under review' }),
      order({ id: 'ORD-20419', date: dayOffset(-1), time: '20:05', customer: 'Nurul Aina', email: 'nurul.aina@mail.com', phone: '012-998 2104', listingId: listings.find(l => l.date === dayOffset(-1) && l.outletId === 'O1').id, size: 10, qty: 1, unitPrice: 18, fulfilment: 'Self collection', code: 'GH-4H8N', payment: { status: 'Verified', file: 'nurul_y.png', uploadedAt: `${dayOffset(-1)} 20:07`, bankRef: 'MBB552013', verifiedAt: `${dayOffset(-1)} 20:20` }, status: 'Completed', collectedAt: '21:12' }),
      order({ id: 'ORD-20422', date: dayOffset(-1), time: '20:31', customer: 'Aaron Tan', email: 'aaron.tan@mail.com', phone: '012-404 1188', listingId: listings.find(l => l.date === dayOffset(-1) && l.outletId === 'O2').id, size: 25, qty: 1, unitPrice: 38, fulfilment: 'Delivery', deliveryFee: 8, address: '7, Jalan SS 2/55, 47300 Petaling Jaya', payment: { status: 'Verified', file: 'aaron.jpg', uploadedAt: `${dayOffset(-1)} 20:33`, bankRef: 'CIMB771902', verifiedAt: `${dayOffset(-1)} 20:40` }, status: 'Completed', delivery: { provider: 'GrabExpress', ref: 'GRB-55102', pickup: `${dayOffset(-1)}T21:00`, fee: 9, status: 'Delivered', bookedAt: `${dayOffset(-1)} 20:45` } }),
      order({ id: 'ORD-20424', date: dayOffset(-1), time: '20:50', customer: 'Farah Izzati', email: 'farah.i@mail.com', phone: '011-5120 7743', listingId: listings.find(l => l.date === dayOffset(-1) && l.outletId === 'O5').id, size: 4, qty: 1, unitPrice: 22, fulfilment: 'Self collection', code: 'GH-6P2E', payment: { status: 'Not uploaded' }, status: 'Cancelled', cancelReason: 'No payment received before the selling period ended.' })
    ];
    orders.forEach(o => { o.subtotal = o.unitPrice * o.qty; o.total = +(o.subtotal - o.discount + o.deliveryFee).toFixed(2); });

    const promos = [
      { code: 'SAVE5', description: 'RM 5 off orders of RM 20 and above', type: 'fixed', value: 5, minSpend: 20, fulfilment: 'All', start: addDays(today(), -20), end: addDays(today(), 25), limit: 200, used: 41, active: true },
      { code: 'WELCOME10', description: '10% off for new customers', type: 'percent', value: 10, minSpend: 15, fulfilment: 'All', start: '2026-06-01', end: '2026-12-31', limit: 500, used: 188, active: true },
      { code: 'MERDEKA20', description: '20% off for Merdeka week', type: 'percent', value: 20, minSpend: 25, fulfilment: 'All', start: '2026-08-25', end: '2026-09-01', limit: 300, used: 300, active: false },
      { code: 'YEAREND15', description: '15% off year-end clearance', type: 'percent', value: 15, minSpend: 30, fulfilment: 'Self collection', start: addDays(today(), 10), end: addDays(today(), 26), limit: 150, used: 0, active: true }
    ];
    // Settlements: weeks older than last week are already paid
    const settlements = {};
    const lastWeek = weekStart(addDays(today(), -7));
    for (const l of listings) { const ws = weekStart(l.date); if (ws < lastWeek) for (const p of partners) settlements[`${p.id}|${ws}`] = { paidOn: addDays(ws, 9), ref: `IBG-${ws.replace(/-/g, '').slice(2)}-${p.id}` }; }

    return { version: 3, seededOn: T, partners, outlets, listings, orders, promos, settlements, nextIds: { listing: id, partner: 5, outlet: 7, order: 20442 } };
  };

  /* ---------- storage ---------- */
  let state;
  const load = () => { try { const s = localStorage.getItem(STORE); state = s ? JSON.parse(s) : null; } catch { state = null; } if (!state || state.version !== 3 || state.seededOn !== today()) { state = seed(); save(); } };
  const save = () => { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch { /* storage unavailable: keep in memory */ } };
  const reset = () => { state = seed(); save(); };
  load();

  /* ---------- lookups and rules ---------- */
  const partner = id => state.partners.find(p => p.id === id);
  const outlet = id => state.outlets.find(o => o.id === id);
  const listing = id => state.listings.find(l => l.id === id);
  const partnerOf = l => partner(outlet(l.outletId).partnerId);
  const outletsOf = pid => state.outlets.filter(o => o.partnerId === pid);
  const listed = l => l.bundles.reduce((a, b) => a + b.listed, 0);
  const sold = l => l.bundles.reduce((a, b) => a + b.sold, 0);
  const remaining = l => listed(l) - sold(l);
  const value = l => l.bundles.reduce((a, b) => a + b.sold * b.price, 0);
  const pieces = l => l.bundles.reduce((a, b) => a + b.sold * b.size, 0);
  const unsoldPieces = l => l.bundles.reduce((a, b) => a + (b.listed - b.sold) * b.size, 0);
  const unsoldValue = l => l.bundles.reduce((a, b) => a + (b.listed - b.sold) * b.price, 0);

  // System FR4: a listing closes when its selling period ends. Listings must be approved first (Admin FR2).
  const status = l => {
    if (l.approval === 'Pending') return 'Pending approval';
    if (l.approval === 'Rejected') return 'Rejected';
    const t = today();
    if (l.date < t) return 'Closed';
    if (l.date > t) return 'Upcoming';
    const n = nowHM();
    if (n < l.start) return 'Upcoming';
    if (n >= l.end) return 'Closed';
    return remaining(l) === 0 ? 'Sold out' : 'Open';
  };
  const isLive = l => l.approval === 'Approved'; // counts towards sales

  // Partner FR9: consent within 24 hours of closing
  const donationInfo = l => {
    if (status(l) !== 'Closed') return { eligible: false, reason: 'Selling period has not ended' };
    if (remaining(l) === 0) return { eligible: false, reason: 'All bundles sold' };
    if (l.donation === 'given') return { eligible: false, done: 'Consent given' };
    if (l.donation === 'declined') return { eligible: false, done: 'Consent declined' };
    if (l.date < dayOffset(-1)) return { eligible: false, reason: 'Past the 24-hour donation window' };
    return { eligible: true };
  };

  // Admin FR7: commission rate in force on a date
  const rateOn = (pid, date) => { const r = [...partner(pid).rates].sort((a, b) => a.from.localeCompare(b.from)).filter(x => x.from <= date).pop(); return r ? r.rate : 15; };
  const currentRate = pid => rateOn(pid, today());

  // Admin FR8: weekly settlement = gross sales − commission
  const settlement = (pid, ws) => {
    const we = addDays(ws, 6);
    const ls = state.listings.filter(l => isLive(l) && l.date >= ws && l.date <= we && outlet(l.outletId).partnerId === pid && l.date <= today());
    const byOutlet = outletsOf(pid).map(o => { const g = ls.filter(l => l.outletId === o.id); return { outlet: o, bundles: g.reduce((a, l) => a + sold(l), 0), gross: g.reduce((a, l) => a + value(l), 0) }; }).filter(x => x.bundles || x.outlet.status === 'Active');
    const gross = byOutlet.reduce((a, x) => a + x.gross, 0);
    const rate = rateOn(pid, ws);
    const commission = +(gross * rate / 100).toFixed(2);
    const paid = state.settlements[`${pid}|${ws}`];
    const thisWeek = weekStart(today());
    const st = ws >= thisWeek ? 'In progress' : paid ? 'Paid' : gross === 0 ? 'No sales' : 'Pending payout';
    return { pid, ws, we, byOutlet, bundles: byOutlet.reduce((a, x) => a + x.bundles, 0), gross, rate, commission, net: +(gross - commission).toFixed(2), status: st, paid, ref: `PS-${ws.replace(/-/g, '')}-${pid}` };
  };
  const weeks = () => [...new Set(state.listings.filter(l => l.date <= today()).map(l => weekStart(l.date)))].sort().reverse();

  // System FR5: promotion code validity
  const promoState = p => {
    if (!p.active) return 'Inactive';
    if (today() < p.start) return 'Scheduled';
    if (today() > p.end) return 'Expired';
    if (p.used >= p.limit) return 'Limit reached';
    return 'Active';
  };

  // System FR5: check a code at checkout (for the customer pages). Returns { ok, discount, message }.
  const checkPromo = (code, subtotal, fulfilment) => {
    const p = state.promos.find(x => x.code === String(code || '').trim().toUpperCase());
    if (!p) return { ok: false, message: 'This promotion code does not exist.' };
    const st = promoState(p);
    if (st !== 'Active') return { ok: false, message: `This promotion code is ${st.toLowerCase()}.` };
    if (p.fulfilment !== 'All' && p.fulfilment !== fulfilment) return { ok: false, message: `This code can only be used for ${p.fulfilment.toLowerCase()} orders.` };
    if (subtotal < p.minSpend) return { ok: false, message: `Spend at least ${RM(p.minSpend)} to use this code.` };
    const discount = +(p.type === 'percent' ? subtotal * p.value / 100 : Math.min(p.value, subtotal)).toFixed(2);
    return { ok: true, discount, promo: p, message: `${p.code} applied: ${RM(discount)} off.` };
  };

  // System FR6: an order whose amount after discount reaches the threshold enters the lucky draw
  const LUCKY_DRAW_MIN = 30;
  const luckyDraw = o => o.status !== 'Cancelled' && o.payment?.status !== 'Rejected' && (o.subtotal - o.discount) >= LUCKY_DRAW_MIN;

  /* ---------- shared UI helpers ---------- */
  const badge = s => `<span class="gh-badge gh-badge-${String(s).toLowerCase().replace(/[^a-z]+/g, '-')}">${esc(s)}</span>`;
  const head = (kicker, title, intro) => `<p class="portal-page-kicker">${esc(kicker)}</p><h1>${title}</h1><p class="portal-welcome">${intro}</p>`;
  const flash = (el, type, html) => { el.innerHTML = `<div class="gh-alert gh-alert-${type}">${html}</div>`; el.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); };
  const errorList = errs => `<strong>Please fix the following:</strong><ul>${errs.map(e => `<li>${esc(e)}</li>`).join('')}</ul>`;
  const options = (items, sel, all) => (all ? `<option value="">${esc(all)}</option>` : '') + items.map(([v, t]) => `<option value="${esc(v)}" ${String(v) === String(sel) ? 'selected' : ''}>${esc(t)}</option>`).join('');
  const csv = (filename, rows) => {
    const text = rows.map(r => r.map(c => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv' }));
    a.download = filename; document.body.appendChild(a); a.click(); a.remove();
  };
  // Single-series bar chart (one hue, value labels in the tooltip, table view provided by each page)
  const barChart = (rows, fmt, label) => {
    const max = Math.max(1, ...rows.map(r => r.v));
    return `<div class="gh-chart" role="img" aria-label="${esc(label)}">${rows.map(r => `<div class="gh-chart-col" tabindex="0"><span class="gh-chart-tip">${esc(r.k)}<b>${esc(fmt(r.v))}</b></span><div class="gh-chart-bar" style="height:${Math.max(2, r.v / max * 100)}%"></div><small>${esc(r.short || r.k)}</small></div>`).join('')}</div>`;
  };

  // Top bar user details, larger text and a Log out button for each workspace
  const mountShell = (role, { name, sub, initials }) => {
    document.body.classList.add('gh-ws');
    document.getElementById('portalUserName').textContent = name;
    document.getElementById('portalUserRole').textContent = sub;
    document.getElementById('portalAvatar').textContent = initials;
    const user = document.querySelector('.portal-user');
    if (user && !document.getElementById('ghLogout')) {
      const btn = document.createElement('button');
      btn.id = 'ghLogout'; btn.type = 'button'; btn.className = 'gh-logout'; btn.textContent = 'Log out';
      btn.onclick = () => { try { sessionStorage.removeItem('gh_session_role'); } catch { } location.href = `${role}-login.html?loggedout=1`; };
      user.appendChild(btn);
    }
  };

  window.GreenHeroData = {
    get state() { return state; }, save, reset, load,
    today, dayOffset, addDays, nowHM, weekStart, RM, esc, fmtDate, fmtShort, pct,
    partner, outlet, listing, partnerOf, outletsOf, listed, sold, remaining, value, pieces, unsoldPieces, unsoldValue,
    status, isLive, donationInfo, rateOn, currentRate, settlement, weeks, promoState, checkPromo, LUCKY_DRAW_MIN, luckyDraw,
    badge, head, flash, errorList, options, csv, barChart, mountShell,
    nextId(kind, prefix) { const n = state.nextIds[kind]++; save(); return prefix + n; }
  };
})();
