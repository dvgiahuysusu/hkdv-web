/* =====================================================================
   xa_hoi.js — tương tác giữa người chơi (bản 395, chủ dự án 14/11/2026)
   • Bấm vào người chơi khác → bảng lệnh: Gửi chat · Xem thông tin · Mời tổ đội · Kết bạn · Xin vào bang / Mời vào bang ·
     Xem không gian · Bái sư · Chặn · Tố cáo (tố cáo lưu cho chủ game: node server.js reports, hoặc thẻ "Tố cáo" khi đăng nhập chủ game).
   • Nút "Bằng hữu" (cạnh khung chat) và nút "Bang hội" (bảng chức năng) mở bảng Xã hội:
     Tin nhắn (riêng / đội / bang) · Bằng hữu · Tổ đội · Bang hội · Sư đồ · Không gian (· Tố cáo — chỉ chủ game).
   • Tổ đội: tối đa 6 người, khung đồng đội bên trái, hạ quái thì đồng đội cùng bản đồ ở gần nhận thêm 30% kinh nghiệm.
   • Bang hội hiện tên bang trên đầu nhân vật. Sư đồ: đệ tử lên cấp → sư phụ nhận bạc; đệ tử đạt cấp xuất sư → cả hai nhận bạc.
   Máy chủ: server.js mục "XÃ HỘI"; máy khách gọi qua claude.use('xh') (client/claude_shim.js). Trong artifact không có 'xh' → tự tắt.
   Game cấp: HK.game.xhApi (game.js) — thẻ nhân vật, thẻ món đồ, cộng kinh nghiệm / bạc.
   ===================================================================== */
(function (HK) {
  'use strict';
  const XH = HK.xh = { on: false, api: null, me: null, st: null, name: '', lv: 0, party: null, guild: null, mas: null, reqs: [], unread: {}, admin: false, reps: 0,
    rules: { GRAD: 40, MAS_LV: 30, MAS_GAP: 10, PARTY: 6, GUILD_LV: 20 }, chan: { team: [], guild: [] }, tab: 'chat', cur: null, vc: new Map() };
  const GUILD_COST = 5000, SHARE = 0.3, SHARE_R = 1800;
  const $ = id => document.getElementById(id);
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const btn = (txt, cls, fn) => { const b = el('button', cls || '', txt); b.type = 'button'; if (fn) b.onclick = e => { e.stopPropagation(); fn(b); }; return b; };
  const A = () => (HK.game && HK.game.xhApi) || null;
  const H = () => HK.hud;
  const toast = (t, ms) => H() && H().toast(t, ms || 2400);
  const log = (t, c) => H() && H().log(t, c);
  const call = (op, a) => XH.api ? XH.api.call(op, a) : Promise.reject(new Error('Chưa kết nối máy chủ.'));
  const fail = e => toast((e && e.message) || 'Máy chủ không phản hồi, thử lại sau.', 2800);
  const norm = s => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2060-\u2064\ufeff]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 24).replace(/\//g, '');
  const nameOf = cid => String(cid || '').slice(String(cid || '').indexOf('/') + 1);
  const fmt = n => HK.fmt ? HK.fmt(n) : String(n);
  const hhmm = ts => { const d = new Date(ts); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  const ago = ts => { if (!ts) return ''; const s = (Date.now() - ts) / 1000; return s < 90 ? 'vừa xong' : s < 3600 ? Math.round(s / 60) + ' phút trước' : s < 86400 ? Math.round(s / 3600) + ' giờ trước' : Math.round(s / 86400) + ' ngày trước'; };
  const ROLE = ['Bang chúng', 'Phó bang', 'Bang chủ'];
  let ms0 = null;   // HK.net.myState gốc của game
  const base = () => { try { return ms0 ? ms0() : null; } catch (e) { return null; } };
  const myLv = () => { const a = A(); return a ? a.lv() : XH.lv || 1; };
  const inParty = cid => !!(XH.party && XH.party.mem.some(m => m.cid === cid));
  const isLead = () => !!(XH.party && XH.party.lead === XH.me);

  // ======================= KHỞI ĐỘNG =======================
  async function init() {
    if (!window.claude || !claude.use) return;
    let api = null; try { api = await claude.use('xh'); } catch (e) { api = null; }
    if (!api || !api.call) return;   // artifact / bản không có máy chủ riêng
    XH.api = api; XH.on = true; css();
    ms0 = HK.net && HK.net.myState;
    if (ms0) HK.net.myState = () => { const P = ms0(); if (P && XH.guild) P.g = XH.guild.name; return P; };   // tên bang trên đầu (người khác thấy)
    api.on(onEv); hookUi(); setInterval(tick, 1500);
  }
  function tick() {
    const g = HK.game; if (!g || !g.started) return;
    const P = base(); if (!P || !P.n) return;
    const now = Date.now();
    if (norm(P.n) !== XH.name || !XH.st) { if (!XH.busy && now >= (XH.helloT || 0)) hello(); return; }
    if (P.lv !== XH.lv || now >= XH.cardT) {
      const c = card(), j = JSON.stringify(c); XH.cardT = now + 30000;
      if (j !== XH.cardJ) { XH.cardJ = j; XH.lv = P.lv; call('card', { c }).catch(() => {}); }
    }
    heroTag(); partyHud();
  }
  function card() {
    const P = base() || {}, a = A();
    return Object.assign({ n: norm(P.n), lv: P.lv, f: P.f, fac: P.fac, sx: P.sx, lp: P.lp, map: P.m }, a ? a.card() : {});
  }
  async function hello() {
    XH.busy = true; const c = card();
    try {
      const st = await call('hello', { c });
      XH.st = st; XH.me = st.me; XH.name = c.n; XH.lv = c.lv; XH.cardJ = JSON.stringify(c); XH.cardT = Date.now() + 30000;
      apply(st);
    } catch (e) { XH.st = null; XH.helloT = Date.now() + 6000; }
    XH.busy = false;
  }
  function apply(st) {
    const first = !XH.seen || XH.seen !== st.me; XH.seen = st.me;
    XH.unread = st.unread || {}; XH.reqs = st.reqs || []; XH.party = st.party; XH.guild = st.guild; XH.mas = st.mas; XH.admin = !!st.admin; XH.reps = st.reps || 0;
    if (st.rules) Object.assign(XH.rules, st.rules);
    if (first) {
      const nU = Object.values(XH.unread).reduce((t, u) => t + u.c, 0);
      if (nU) log('Bạn có ' + nU + ' tin nhắn riêng chưa đọc — bấm nút Bằng hữu để xem.', 'xhdm');
      if (XH.reqs.length) log('Bạn có ' + XH.reqs.length + ' lời mời / yêu cầu đang chờ — bấm nút Bằng hữu để xem.', 'xhgd');
      if (XH.admin && XH.reps) log('Chủ game: có ' + XH.reps + ' tố cáo chưa xử lý (bảng Xã hội → Tố cáo).', 'xhdm');
    }
    if (st.gifts) gifts();
    badge(); refresh();
  }
  async function gifts() {
    try {
      const L = await call('gifts'); let sum = 0;
      for (const g of L) { sum += g.silver; log('Quà sư đồ: ' + g.why + ' — +' + fmt(g.silver) + ' bạc.', 'loot'); }
      if (sum && A()) A().addSilver(sum);
    } catch (e) {}
  }

  // ======================= SỰ KIỆN MÁY CHỦ =======================
  function onEv(m) {
    switch (m.ev) {
      case 'up': XH.st = null; XH.helloT = 0; return;
      case 'dm': {
        const d = m.m, other = d.a === XH.me ? d.b : d.a;
        if (XH.cur === other && isOpen()) { pushMsg(d); if (d.a !== XH.me) call('read', { cid: other }).catch(() => {}); }
        else if (d.a !== XH.me) { const u = XH.unread[d.a] || (XH.unread[d.a] = { n: d.an, c: 0 }); u.c++; log('[Riêng] ' + d.an + ': ' + d.s, 'xhdm'); badge(); }
        if (isOpen() && XH.tab === 'chat') convList();
        return;
      }
      case 'say': {
        const L = XH.chan[m.ch] || (XH.chan[m.ch] = []); L.push(m); if (L.length > 60) L.shift();
        if (isOpen() && XH.tab === 'chat' && XH.cur === '#' + m.ch) pushMsg({ a: m.a, an: m.an, s: m.s, ts: m.ts, sys: m.sys });
        else log((m.ch === 'team' ? '[Đội] ' : '[Bang] ') + (m.sys ? '' : m.an + ': ') + m.s, m.ch === 'team' ? 'xhtm' : 'xhgd');
        return;
      }
      case 'req': {
        const r = m.r; XH.reqs = XH.reqs.filter(x => !(x.k === r.k && x.a === r.a)); XH.reqs.unshift(r); badge();
        const T = { fr: ' muốn kết làm bằng hữu.', ms: ' xin bái bạn làm sư phụ.', gi: ' mời bạn vào bang ' + (r.gn || '') + '.', ga: ' xin vào bang của bạn.' };
        ask(r.n + ' (cấp ' + r.lv + ')' + (T[r.k] || ''), yes => answer(r, yes), r.k === 'ga' ? 'Nhận' : 'Đồng ý');
        if (isOpen()) refresh();
        return;
      }
      case 'fr': {
        if (m.del) log(m.n + ' đã xoá bạn khỏi danh sách bằng hữu.', 'dim');
        else log(m.n + (m.yes ? ' đã đồng ý kết làm bằng hữu.' : ' chưa nhận lời kết bạn.'), m.yes ? 'xhgd' : 'dim');
        if (isOpen()) refresh(); return;
      }
      case 'fon': log('Bằng hữu ' + m.n + (m.on ? ' vừa vào game.' : ' vừa rời game.'), 'dim'); if (isOpen() && XH.tab === 'friends') refresh(); return;
      case 'pinv': ask(m.n + ' (cấp ' + m.lv + ') mời bạn vào tổ đội (' + m.cnt + '/' + XH.rules.PARTY + ').', yes => call('pans', { from: m.a, yes }).then(p => { if (p) { XH.party = p; partyHud(true); } }).catch(fail), 'Vào đội', 45000); return;
      case 'pno': log(m.n + ' chưa nhận lời vào tổ đội.', 'dim'); return;
      case 'party': {
        const had = !!XH.party; XH.party = m.p;
        if (m.note) log(m.note, 'xhtm');
        if (!m.p && had) { log(m.why === 'kick' ? 'Bạn đã bị mời ra khỏi tổ đội.' : m.why === 'tan' ? 'Tổ đội đã giải tán.' : 'Bạn đã rời tổ đội.', 'xhtm'); XH.chan.team = []; }
        partyHud(true); if (isOpen()) refresh(); return;
      }
      case 'pexp': {
        const g = HK.game, h = g && g.hero, a = A(), P = base(); if (!g || !g.started || !h || h.dead || !a || !P) return;
        if ((P.m || 'vanlang') !== (m.m || 'vanlang') || Math.hypot(h.x - m.x, h.z - m.z) > SHARE_R) return;
        const n = Math.max(1, Math.round(m.n * SHARE)); a.gainExp(n);
        H().float(h.x, HK.world.height(h.x, h.z) + (h.model ? h.model.height : 180) + 50, h.z, '+' + fmt(n) + ' kinh nghiệm tổ đội', '.exp');
        return;
      }
      case 'guild': {
        const was = XH.guild; XH.guild = m.g;
        if (m.note) log(m.note, 'xhgd');
        else if (m.g && (!was || was.id !== m.g.id)) log('Bạn đã là thành viên bang ' + m.g.name + '.', 'xhgd');
        else if (m.g && was && was.role !== m.g.role) log('Chức vụ trong bang: ' + ROLE[m.g.role] + '.', 'xhgd');
        else if (!m.g && was) log('Bạn không còn ở trong bang ' + was.name + '.', 'xhgd');
        if (!m.g) XH.chan.guild = [];
        if (isOpen()) refresh(); return;
      }
      case 'gup': if (isOpen() && XH.tab === 'guild') refresh(); return;
      case 'mas': if (m.note) log(m.note, 'xhgd'); call('minfo').then(v => { XH.mas = v; if (isOpen()) refresh(); }).catch(() => {}); return;
      case 'gift': gifts(); call('minfo').then(v => { XH.mas = v; if (isOpen() && XH.tab === 'master') refresh(); }).catch(() => {}); return;
      case 'like': log(m.n + ' vừa thích không gian của bạn.', 'dim'); return;
      case 'wall': log(m.n + ' để lại lời nhắn trong không gian của bạn: ' + m.s, 'xhgd'); return;
      case 'report': XH.reps++; log('Chủ game: tố cáo mới #' + m.id + ' về ' + m.n + ' (' + m.why + ').', 'xhdm'); badge(); return;
    }
  }
  function answer(r, yes) {
    const op = { fr: ['facc', { cid: r.a }], ms: ['macc', { cid: r.a }], gi: ['gjoin', { from: r.a }], ga: ['gacc', { cid: r.a }] }[r.k]; if (!op) return;
    call(op[0], Object.assign({ yes }, op[1])).then(v => {
      XH.reqs = XH.reqs.filter(x => !(x.k === r.k && x.a === r.a)); badge();
      if (yes && r.k === 'gi' && v) XH.guild = v;
      if (yes) log({ fr: 'Đã kết làm bằng hữu với ' + r.n + '.', ms: 'Đã nhận ' + r.n + ' làm đệ tử.', gi: 'Đã vào bang ' + (r.gn || '') + '.', ga: 'Đã nhận ' + r.n + ' vào bang.' }[r.k], 'xhgd');
      if (r.k === 'ms') call('minfo').then(v2 => { XH.mas = v2; if (isOpen()) refresh(); }).catch(() => {});
      if (isOpen()) refresh();
    }).catch(e => { XH.reqs = XH.reqs.filter(x => !(x.k === r.k && x.a === r.a)); badge(); fail(e); if (isOpen()) refresh(); });
  }

  // ======================= GẮN VÀO GIAO DIỆN GAME =======================
  function hookUi() {
    const bf = $('bFriend'); if (bf) { bf.onclick = () => openPanel(); bf.title = 'Bằng hữu · Tin nhắn · Tổ đội · Bang hội'; }
    const bh = document.querySelector('#hud [data-soon="Bang hội"]'); if (bh) { bh.onclick = () => openPanel('guild'); bh.removeAttribute('data-soon'); }
    addEventListener('keydown', e => { if (e.key === 'Escape') { if ($('xhMenu')) { closeMenu(); e.stopPropagation(); } } }, true);
  }
  function badge() {
    const bf = $('bFriend'); if (!bf) return;
    const n = Object.values(XH.unread).reduce((t, u) => t + u.c, 0) + XH.reqs.length + (XH.admin ? XH.reps : 0);
    bf.classList.toggle('xhDot', n > 0); bf.dataset.n = n > 99 ? '99+' : String(n);
    const t = $('xhP') && $('xhP').querySelector('.xhTabs');
    if (t) t.querySelectorAll('button').forEach(b => { const k = b.dataset.k; const c = k === 'chat' ? Object.values(XH.unread).reduce((s, u) => s + u.c, 0) : k === 'friends' ? XH.reqs.filter(r => r.k === 'fr').length : k === 'guild' ? XH.reqs.filter(r => r.k === 'gi' || r.k === 'ga').length : k === 'master' ? XH.reqs.filter(r => r.k === 'ms').length : k === 'admin' ? XH.reps : 0; b.dataset.n = c ? String(c) : ''; });
  }
  // tên bang trên đầu mình; đồng đội tổ đội đổi màu tên
  function heroTag() { const h = HK.game && HK.game.hero; if (h && h.lb) XH.tag(h.lb, XH.guild ? XH.guild.name : ''); }
  // tên bang chèn sau tên (con đầu = tên, con cuối = thanh máu — HUD.hp đọc lastChild)
  XH.tag = (lb, g, team) => {
    if (!lb) return; let t = lb.querySelector(':scope>.xhG');
    if (g) { if (!t) { t = el('span', 'xhG'); lb.insertBefore(t, lb.firstChild ? lb.firstChild.nextSibling : null); } const s = '〔' + String(g).slice(0, 16) + '〕'; if (t.textContent !== s) t.textContent = s; }
    else if (t) t.remove();
    lb.classList.toggle('xhTm', !!team);
  };
  XH.peer = (R, P, by) => { if (!XH.on) return; R.by = by || R.by; XH.tag(R.lb, P && P.g, !!(by && P && inParty(by + '/' + norm(P.n)))); };

  // ======================= BẤM VÀO NGƯỜI CHƠI =======================
  const peerCid = R => R.by + '/' + norm(R.P.n);
  XH.pick = (cx, cy) => {
    if (!XH.on || !XH.st || !HK.net || !HK.net.peers) return false;
    let best = null, bd = 46;
    for (const R of HK.net.peers.values()) {
      const m = R.model; if (!m || !R.by || !R.P || !R.P.n) continue;
      const y0 = HK.world.height(R.u.x, R.u.z), a = HK.R.toScreen(R.u.x, y0 + 10, R.u.z), b = HK.R.toScreen(R.u.x, y0 + (m.height || 180), R.u.z);
      if (!a.ok || !b.ok) continue;
      const dx = b.x - a.x, dy = b.y - a.y, L = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((cx - a.x) * dx + (cy - a.y) * dy) / L));
      const d = Math.hypot(cx - (a.x + dx * t), cy - (a.y + dy * t)); if (d < bd) { bd = d; best = R; }
    }
    if (!best) return false;
    if (HK.fx && HK.fx.marker) HK.fx.marker(best.u.x, best.u.z, 0x7fd0ff);
    openMenu(peerCid(best), best.P);
    return true;
  };
  function closeMenu() { const m = $('xhMenu'); if (m) m.remove(); }
  function openMenu(cid, P) {
    closeMenu(); if (cid === XH.me) return;
    const box = el('div', 'xhMenu xhBox'); box.id = 'xhMenu';
    const hd = el('div', 'xhMH'); hd.appendChild(el('b', '', nameOf(cid))); hd.appendChild(el('span', '', 'Cấp ' + ((P && P.lv) || '?') + (P && P.f ? ' · ' + String(P.f).split(' · ')[0] : '')));
    const gl = el('span', 'xhMG', P && P.g ? 'Bang ' + P.g : ''); hd.appendChild(gl);
    hd.appendChild(btn('×', 'xhX', closeMenu)); box.appendChild(hd);
    const L = el('div', 'xhML'); box.appendChild(L); document.body.appendChild(box);
    const fill = v => {
      L.innerHTML = ''; const lv = myLv(), R = XH.rules, n = nameOf(cid);
      const add = (t, f, cls) => L.appendChild(btn(t, 'xhMB' + (cls ? ' ' + cls : ''), () => { closeMenu(); f(); }));
      add('Gửi chat', () => openPanel('chat', cid));
      add('Xem thông tin', () => openInfo(cid));
      if (!inParty(cid) && (!XH.party || (isLead() && XH.party.mem.length < R.PARTY))) add('Mời tổ đội', () => call('pinv', { to: cid }).then(() => toast('Đã gửi lời mời tổ đội tới ' + n)).catch(fail));
      if (!v || !v.fr) add('Kết bạn', () => call('freq', { to: cid }).then(r => toast(r && r.done ? 'Đã kết làm bằng hữu với ' + n : 'Đã gửi lời kết bạn tới ' + n)).catch(fail));
      if (v && v.g && !XH.guild) add('Xin vào bang', () => call('gapply', { gid: v.gid }).then(r => toast('Đã gửi đơn xin vào bang ' + r.name)).catch(fail));
      if (v && !v.g && XH.guild && XH.guild.role >= 1) add('Mời vào bang', () => call('ginv', { to: cid }).then(() => toast('Đã mời ' + n + ' vào bang ' + XH.guild.name)).catch(fail));
      add('Xem không gian', () => openSpace(cid));
      if (v && !(XH.mas && XH.mas.mas) && lv < R.GRAD && v.lv >= R.MAS_LV && v.lv >= lv + R.MAS_GAP) add('Bái sư', () => call('mreq', { to: cid }).then(() => toast('Đã gửi lời xin bái ' + n + ' làm sư phụ')).catch(fail));
      add(v && v.bl ? 'Bỏ chặn' : 'Chặn', () => call('block', { cid, on: !(v && v.bl) }).then(r => toast(r.on ? 'Đã chặn ' + n + ' — không nhận tin nhắn, lời mời của người này' : 'Đã bỏ chặn ' + n)).catch(fail));
      add('Tố cáo', () => openReport(cid), 'bad');
      if (v) { gl.textContent = v.g ? 'Bang ' + v.g + (v.on ? '' : '') : ''; }
    };
    fill(XH.vc.get(cid) || null);   // lần trước đã xem: hiện ngay theo kết quả cũ, rồi cập nhật
    call('view', { cid }).then(v => { XH.vc.set(cid, v); if (XH.vc.size > 60) XH.vc.delete(XH.vc.keys().next().value); if ($('xhMenu') === box) fill(v); }).catch(() => {});
    setTimeout(() => { const off = e => { if (!$('xhMenu')) return document.removeEventListener('pointerdown', off, true); if (!box.contains(e.target)) { closeMenu(); document.removeEventListener('pointerdown', off, true); } }; document.addEventListener('pointerdown', off, true); }, 0);
  }

  // ======================= LỜI MỜI (thẻ nhỏ trên cùng) =======================
  function ask(text, cb, yesT, ms) {
    let st = $('xhAsks'); if (!st) { st = el('div'); st.id = 'xhAsks'; document.body.appendChild(st); }
    const c = el('div', 'xhAsk xhBox'); c.appendChild(el('div', 'xhAT', text));
    const row = el('div', 'xhRow'); let done = false;
    const fin = v => { if (done) return; done = true; c.remove(); if (v !== null) cb(v); };
    row.appendChild(btn(yesT || 'Đồng ý', 'xhB1', () => fin(true))); row.appendChild(btn('Từ chối', 'xhB2', () => fin(false))); row.appendChild(btn('Để sau', 'xhB3', () => fin(null)));
    c.appendChild(row); st.appendChild(c); while (st.children.length > 3) st.firstChild.remove();
    setTimeout(() => fin(null), ms || 30000);
  }

  // ======================= BẢNG XÃ HỘI =======================
  const TABS = [['chat', 'Tin nhắn'], ['friends', 'Bằng hữu'], ['party', 'Tổ đội'], ['guild', 'Bang hội'], ['master', 'Sư đồ'], ['space', 'Không gian'], ['admin', 'Tố cáo']];
  const isOpen = () => { const p = $('xhP'); return !!(p && !p.hidden); };
  function shell(id, title, onClose) {
    let ov = $(id); if (ov) ov.remove();
    ov = el('div', 'xhOv'); ov.id = id; const box = el('div', 'xhWin xhBox'); ov.appendChild(box);
    const hd = el('div', 'xhH'); hd.appendChild(el('h3', '', title)); const x = btn('×', 'xhX', () => { ov.remove(); if (onClose) onClose(); }); hd.appendChild(x); box.appendChild(hd);
    ov.addEventListener('pointerdown', e => { if (e.target === ov) { ov.remove(); if (onClose) onClose(); } });
    document.body.appendChild(ov); return box;
  }
  function openPanel(tab, cid) {
    if (!XH.on) return toast('Phần xã hội chỉ có khi chơi trên máy chủ của game.');
    if (!XH.st) { toast('Đang kết nối máy chủ…'); return; }
    closeMenu();
    XH.tab = tab || (Object.keys(XH.unread).length ? 'chat' : XH.reqs.length ? (XH.reqs.some(r => r.k === 'fr') ? 'friends' : XH.reqs.some(r => r.k === 'ms') ? 'master' : 'guild') : XH.tab || 'chat');
    if (cid) XH.cur = cid;
    const box = shell('xhP', 'Xã Hội', () => { XH.cur = XH.cur; });
    box.classList.add('xhPan');
    const tb = el('div', 'xhTabs');
    for (const [k, n] of TABS) { if (k === 'admin' && !XH.admin) continue; const b = btn(n, '', () => { XH.tab = k; refresh(); }); b.dataset.k = k; tb.appendChild(b); }
    box.appendChild(tb); const body = el('div', 'xhBody'); body.id = 'xhBody'; box.appendChild(body);
    refresh();
  }
  XH.open = openPanel;
  function refresh() {
    if (!isOpen()) return;
    $('xhP').querySelectorAll('.xhTabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === XH.tab));
    const body = $('xhBody'); const keep = body.querySelector('.xhIn input'); const draft = keep ? keep.value : '';
    body.innerHTML = ''; body.className = 'xhBody t-' + XH.tab;
    ({ chat: tabChat, friends: tabFriends, party: tabParty, guild: tabGuild, master: tabMaster, space: tabSpace, admin: tabAdmin }[XH.tab] || tabChat)(body);
    const ni = body.querySelector('.xhIn input'); if (ni && draft) ni.value = draft;
    badge();
  }
  const sec = (p, t) => { const s = el('div', 'xhSec'); if (t) s.appendChild(el('h4', '', t)); p.appendChild(s); return s; };
  const empty = (p, t) => p.appendChild(el('div', 'xhEmp', t));
  function row(p, title, sub, btns, cls) {
    const r = el('div', 'xhR' + (cls ? ' ' + cls : '')); const t = el('div', 'xhRT'); t.appendChild(el('b', '', title)); if (sub) t.appendChild(el('span', '', sub)); r.appendChild(t);
    const bb = el('div', 'xhRB'); for (const b of btns || []) if (b) bb.appendChild(b); r.appendChild(bb); p.appendChild(r); return r;
  }
  const dot = on => on ? '● ' : '○ ';

  // ---------- Tin nhắn ----------
  function tabChat(body) {
    const L = el('div', 'xhCL'); L.id = 'xhCL'; const T = el('div', 'xhCT'); T.id = 'xhCT'; body.appendChild(L); body.appendChild(T);
    convList(); thread();
  }
  function convList() {
    const L = $('xhCL'); if (!L) return; L.innerHTML = '';
    const item = (key, t, sub, un, on) => { const b = btn('', 'xhCI' + (XH.cur === key ? ' on' : ''), () => { XH.cur = key; convList(); thread(); }); b.appendChild(el('b', '', (on == null ? '' : dot(on)) + t)); if (sub) b.appendChild(el('span', '', sub)); if (un) b.appendChild(el('i', '', String(un))); L.appendChild(b); };
    if (XH.party) item('#team', 'Kênh tổ đội', XH.party.mem.length + ' người');
    if (XH.guild) item('#guild', 'Kênh bang ' + XH.guild.name, '');
    const draw = cs => {
      const seen = new Set();
      for (const c of cs) { seen.add(c.cid); item(c.cid, c.n, (c.mine ? 'Bạn: ' : '') + c.s, (XH.unread[c.cid] || {}).c || c.un, c.on); }
      if (XH.cur && XH.cur[0] !== '#' && !seen.has(XH.cur)) item(XH.cur, nameOf(XH.cur), 'Cuộc trò chuyện mới', 0, null);
      if (!L.querySelector('.xhCI')) empty(L, 'Chưa có tin nhắn. Bấm vào một người chơi → "Gửi chat" để bắt đầu.');
    };
    draw([]);
    call('convs').then(cs => { if ($('xhCL') === L) { L.innerHTML = ''; if (XH.party) item('#team', 'Kênh tổ đội', XH.party.mem.length + ' người'); if (XH.guild) item('#guild', 'Kênh bang ' + XH.guild.name, ''); draw(cs); } }).catch(() => {});
  }
  function thread() {
    const T = $('xhCT'); if (!T) return; T.innerHTML = ''; const cur = XH.cur;
    if (!cur) { T.appendChild(el('div', 'xhEmp', 'Chọn một cuộc trò chuyện bên trái.')); return; }
    const hd = el('div', 'xhTH'), M = el('div', 'xhMsgs'); M.id = 'xhMsgs'; T.appendChild(hd); T.appendChild(M);
    const inp = el('div', 'xhIn'), ip = el('input'); ip.type = 'text'; ip.maxLength = 200; ip.placeholder = 'Nhập tin nhắn…'; ip.setAttribute('aria-label', 'Nhập tin nhắn');
    const send = () => {
      const s = ip.value.trim(); if (!s) return; ip.value = '';
      const p = cur === '#team' ? call('say', { ch: 'team', s }) : cur === '#guild' ? call('say', { ch: 'guild', s }) : call('dm', { to: cur, s }).then(d => { if (XH.cur === cur) { pushMsg(d); convList(); } });
      p.catch(e => { fail(e); ip.value = s; });
    };
    ip.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') send(); });
    inp.appendChild(ip); inp.appendChild(btn('Gửi', 'xhB1', send)); T.appendChild(inp);
    if (cur[0] === '#') {
      const ch = cur.slice(1); hd.appendChild(el('b', '', ch === 'team' ? 'Kênh tổ đội' : 'Kênh bang ' + (XH.guild ? XH.guild.name : '')));
      const show = () => { M.innerHTML = ''; for (const m of XH.chan[ch] || []) pushMsg({ a: m.a, an: m.an, s: m.s, ts: m.ts, sys: m.sys }); if (!M.children.length) M.appendChild(el('div', 'xhEmp', 'Chưa có ai nói gì.')); };
      if (ch === 'guild' && XH.guild && !XH.chan.gload) call('ginfo').then(g => { XH.chan.gload = 1; XH.chan.guild = (g.chat || []).concat(XH.chan.guild.filter(m => !(g.chat || []).some(x => x.ts === m.ts && x.s === m.s))); if (XH.cur === cur) show(); }).catch(() => {});
      show();
    } else {
      hd.appendChild(el('b', '', nameOf(cur))); const st = el('span', 'xhSt', ''); hd.appendChild(st);
      hd.appendChild(btn('Thông tin', 'xhB3', () => openInfo(cur))); hd.appendChild(btn('Không gian', 'xhB3', () => openSpace(cur)));
      M.appendChild(el('div', 'xhEmp', 'Đang tải…'));
      call('hist', { cid: cur }).then(h => {
        if (XH.cur !== cur) return; M.innerHTML = ''; st.textContent = h.on ? ' ● đang trực tuyến' : ' ○ ngoại tuyến (tin nhắn sẽ chờ người này vào game)'; st.classList.toggle('on', !!h.on);
        for (const m of h.m) pushMsg(m);
        if (!h.m.length) M.appendChild(el('div', 'xhEmp', 'Hãy gửi lời chào tới ' + h.n + '.'));
        if (XH.unread[cur]) { delete XH.unread[cur]; badge(); convList(); }
      }).catch(e => { M.innerHTML = ''; M.appendChild(el('div', 'xhEmp', (e && e.message) || 'Không tải được.')); });
    }
    setTimeout(() => { try { ip.focus({ preventScroll: true }); } catch (e) {} }, 60);
  }
  function pushMsg(m) {
    const M = $('xhMsgs'); if (!M) return; const e0 = M.querySelector('.xhEmp'); if (e0) e0.remove();
    const mine = m.a === XH.me, d = el('div', 'xhMsg' + (mine ? ' me' : '') + (m.sys ? ' sys' : ''));
    if (!m.sys) d.appendChild(el('b', '', (mine ? 'Bạn' : m.an || nameOf(m.a)) + ' · ' + hhmm(m.ts)));
    d.appendChild(el('span', '', m.s)); M.appendChild(d); M.scrollTop = M.scrollHeight;
  }

  // ---------- Bằng hữu ----------
  function reqRows(p, kinds) {
    const L = XH.reqs.filter(r => kinds.includes(r.k)); if (!L.length) return;
    const s = sec(p, 'Lời mời đang chờ');
    const T = { fr: 'muốn kết làm bằng hữu', ms: 'xin bái bạn làm sư phụ', gi: 'mời bạn vào bang', ga: 'xin vào bang' };
    for (const r of L) row(s, r.n + ' · cấp ' + r.lv, T[r.k] + (r.k === 'gi' && r.gn ? ' ' + r.gn : '') + ' · ' + (r.ts ? new Date(r.ts).toLocaleDateString('vi-VN') : ''), [btn(r.k === 'ga' ? 'Nhận' : 'Đồng ý', 'xhB1', () => answer(r, true)), btn('Từ chối', 'xhB2', () => answer(r, false))]);
  }
  function tabFriends(body) {
    reqRows(body, ['fr']);
    const s = sec(body, 'Bằng hữu'); empty(s, 'Đang tải…');
    call('flist').then(v => {
      s.innerHTML = ''; s.appendChild(el('h4', '', 'Bằng hữu (' + v.fr.length + ')'));
      const fr = v.fr.sort((a, b) => (b.on - a.on) || (b.lv - a.lv));
      for (const f of fr) row(s, dot(f.on) + f.n + ' · cấp ' + f.lv, (f.f ? f.f.split(' · ')[0] : '') + (f.g ? ' · bang ' + f.g : '') + (f.on ? '' : ' · ' + ago(f.seen)), [
        btn('Chat', 'xhB3', () => { XH.cur = f.cid; XH.tab = 'chat'; refresh(); }),
        f.on && !inParty(f.cid) && (!XH.party || isLead()) ? btn('Mời đội', 'xhB3', () => call('pinv', { to: f.cid }).then(() => toast('Đã mời ' + f.n + ' vào tổ đội')).catch(fail)) : null,
        btn('Thông tin', 'xhB3', () => openInfo(f.cid)),
        btn('Xoá', 'xhB2', () => H().ask('Xoá bằng hữu', 'Xoá ' + f.n + ' khỏi danh sách bằng hữu?', 'Xoá', 'Thôi', ok => { if (ok) call('fdel', { cid: f.cid }).then(refresh).catch(fail); }))], f.on ? 'on' : '');
      if (!fr.length) empty(s, 'Chưa có bằng hữu. Bấm vào một người chơi → "Kết bạn".');
      if (v.bl.length) { const b = sec(body, 'Đang chặn'); for (const x of v.bl) row(b, x.n, 'Không nhận tin nhắn, lời mời của người này', [btn('Bỏ chặn', 'xhB3', () => call('block', { cid: x.cid, on: false }).then(refresh).catch(fail))]); }
    }).catch(e => { s.innerHTML = ''; empty(s, (e && e.message) || 'Không tải được.'); });
  }

  // ---------- Tổ đội ----------
  function tabParty(body) {
    const P = XH.party;
    if (!P) {
      const s = sec(body, 'Chưa có tổ đội');
      s.appendChild(el('p', 'xhP1', 'Bấm vào một người chơi khác → "Mời tổ đội". Tổ đội tối đa ' + XH.rules.PARTY + ' người. Hạ quái khi có đồng đội cùng bản đồ ở gần: mỗi đồng đội nhận thêm ' + Math.round(SHARE * 100) + '% số kinh nghiệm của con quái đó.'));
      friendsInvite(body); return;
    }
    const s = sec(body, 'Tổ đội (' + P.mem.length + '/' + XH.rules.PARTY + ')'); const lead = isLead();
    for (const m of P.mem) {
      const me = m.cid === XH.me;
      row(s, (P.lead === m.cid ? '★ ' : '') + dot(m.on) + m.n + (me ? ' (bạn)' : '') + ' · cấp ' + m.lv, (m.f ? m.f.split(' · ')[0] : '') + (m.on ? '' : ' · mất kết nối'), [
        !me ? btn('Chat', 'xhB3', () => { XH.cur = m.cid; XH.tab = 'chat'; refresh(); }) : null,
        !me && lead ? btn('Nhường đội trưởng', 'xhB3', () => call('plead', { cid: m.cid }).catch(fail)) : null,
        !me && lead ? btn('Mời ra', 'xhB2', () => call('pkick', { cid: m.cid }).catch(fail)) : null], m.on ? 'on' : '');
    }
    const r = el('div', 'xhRow'); r.appendChild(btn('Kênh tổ đội', 'xhB1', () => { XH.cur = '#team'; XH.tab = 'chat'; refresh(); })); r.appendChild(btn('Rời tổ đội', 'xhB2', () => call('pleave').then(() => { XH.party = null; partyHud(true); refresh(); }).catch(fail))); s.appendChild(r);
    if (lead && P.mem.length < XH.rules.PARTY) friendsInvite(body);
  }
  function friendsInvite(body) {
    const s = sec(body, 'Mời bằng hữu đang trực tuyến');
    call('flist').then(v => { const L = v.fr.filter(f => f.on && !inParty(f.cid)); for (const f of L) row(s, dot(true) + f.n + ' · cấp ' + f.lv, f.map ? 'Bản đồ: ' + f.map : '', [btn('Mời đội', 'xhB3', () => call('pinv', { to: f.cid }).then(() => toast('Đã mời ' + f.n)).catch(fail))], 'on'); if (!L.length) empty(s, 'Không có bằng hữu nào đang trực tuyến.'); }).catch(() => {});
  }

  // ---------- Bang hội ----------
  function tabGuild(body) {
    reqRows(body, ['gi']);
    if (!XH.guild) {
      const s = sec(body, 'Lập bang mới');
      s.appendChild(el('p', 'xhP1', 'Cần cấp ' + XH.rules.GUILD_LV + ' và ' + fmt(GUILD_COST) + ' bạc. Bang tối đa 50 người; bang chủ và phó bang duyệt đơn xin vào.'));
      const r = el('div', 'xhIn'), ip = el('input'); ip.maxLength = 16; ip.placeholder = 'Tên bang (2–16 chữ)'; ip.setAttribute('aria-label', 'Tên bang'); ip.addEventListener('keydown', e => e.stopPropagation());
      r.appendChild(ip); r.appendChild(btn('Lập bang', 'xhB1', () => {
        const a = A(), name = ip.value.trim(); if (!name) return toast('Nhập tên bang');
        if (myLv() < XH.rules.GUILD_LV) return toast('Cần đạt cấp ' + XH.rules.GUILD_LV + ' để lập bang');
        if (a && a.silver() < GUILD_COST) return toast('Cần ' + fmt(GUILD_COST) + ' bạc để lập bang');
        call('gcreate', { name }).then(g => { if (a) a.addSilver(-GUILD_COST); XH.guild = g; log('Đã lập bang ' + g.name + ' (−' + fmt(GUILD_COST) + ' bạc).', 'xhgd'); refresh(); }).catch(fail);
      })); s.appendChild(r);
      const l = sec(body, 'Các bang hiện có'); empty(l, 'Đang tải…');
      call('glist').then(L => { l.innerHTML = ''; l.appendChild(el('h4', '', 'Các bang hiện có (' + L.length + ')')); for (const g of L) row(l, g.name + ' · ' + g.n + ' người', 'Bang chủ ' + g.lead + (g.notice ? ' · ' + g.notice : ''), [btn('Xem', 'xhB3', () => guildView(g.id)), btn('Xin vào', 'xhB1', () => call('gapply', { gid: g.id }).then(() => toast('Đã gửi đơn xin vào bang ' + g.name)).catch(fail))]); if (!L.length) empty(l, 'Chưa có bang nào — hãy là người đầu tiên lập bang.'); }).catch(() => {});
      return;
    }
    const s = sec(body, ''); empty(s, 'Đang tải…');
    call('ginfo').then(g => {
      s.innerHTML = ''; const off = g.role >= 1, boss = g.role === 2;
      const hd = el('div', 'xhGH'); hd.appendChild(el('b', '', 'Bang ' + g.name)); hd.appendChild(el('span', '', g.mem.length + '/' + g.max + ' người · chức vụ của bạn: ' + ROLE[g.role])); s.appendChild(hd);
      const nt = el('div', 'xhNote', g.notice || (off ? 'Chưa có thông báo — bấm "Sửa thông báo".' : 'Chưa có thông báo.')); s.appendChild(nt);
      const r = el('div', 'xhRow');
      r.appendChild(btn('Kênh bang', 'xhB1', () => { XH.cur = '#guild'; XH.tab = 'chat'; refresh(); }));
      if (off) r.appendChild(btn('Sửa thông báo', 'xhB3', () => promptText('Thông báo của bang', g.notice, 160, t => call('gnotice', { s: t }).then(refresh).catch(fail))));
      r.appendChild(btn(boss && g.mem.length > 1 ? 'Giải tán bang' : 'Rời bang', 'xhB2', () => {
        const dis = boss && g.mem.length > 1;
        H().ask(dis ? 'Giải tán bang' : 'Rời bang', dis ? 'Giải tán bang ' + g.name + '? Mọi thành viên sẽ rời bang, không hoàn tác được.' : 'Rời bang ' + g.name + '?' + (boss ? ' Bang chỉ còn mình bạn nên bang sẽ bị xoá.' : ''), dis ? 'Giải tán' : 'Rời bang', 'Thôi', ok => { if (ok) call(dis ? 'gdisband' : 'gleave').then(() => { XH.guild = null; refresh(); }).catch(fail); });
      }));
      s.appendChild(r);
      if (off && g.apps.length) { const a = sec(body, 'Đơn xin vào bang (' + g.apps.length + ')'); for (const p of g.apps) row(a, dot(p.on) + p.n + ' · cấp ' + p.lv, p.f ? p.f.split(' · ')[0] : '', [btn('Nhận', 'xhB1', () => answer({ k: 'ga', a: p.cid, n: p.n }, true)), btn('Từ chối', 'xhB2', () => answer({ k: 'ga', a: p.cid, n: p.n }, false))]); }
      const m = sec(body, 'Thành viên');
      for (const p of g.mem.sort((a, b) => (b.role - a.role) || (b.on - a.on) || (b.lv - a.lv))) {
        const me = p.cid === XH.me;
        row(m, dot(p.on) + p.n + (me ? ' (bạn)' : '') + ' · cấp ' + p.lv, ROLE[p.role] + (p.on ? '' : ' · ' + ago(p.seen)), [
          !me ? btn('Chat', 'xhB3', () => { XH.cur = p.cid; XH.tab = 'chat'; refresh(); }) : null,
          !me && boss ? btn(p.role === 1 ? 'Bỏ phó bang' : 'Phong phó bang', 'xhB3', () => call('grole', { cid: p.cid, role: p.role === 1 ? 0 : 1 }).then(refresh).catch(fail)) : null,
          !me && boss ? btn('Nhường bang chủ', 'xhB3', () => H().ask('Nhường bang chủ', 'Nhường chức bang chủ cho ' + p.n + '? Bạn sẽ thành phó bang.', 'Nhường', 'Thôi', ok => { if (ok) call('grole', { cid: p.cid, role: 2 }).then(refresh).catch(fail); })) : null,
          !me && g.role > p.role ? btn('Mời ra', 'xhB2', () => H().ask('Mời ra khỏi bang', 'Mời ' + p.n + ' ra khỏi bang?', 'Mời ra', 'Thôi', ok => { if (ok) call('gkick', { cid: p.cid }).then(refresh).catch(fail); })) : null], p.on ? 'on' : '');
      }
    }).catch(e => { s.innerHTML = ''; empty(s, (e && e.message) || 'Không tải được.'); });
  }
  function guildView(gid) {
    const box = shell('xhGv', 'Bang hội'); const b = el('div', 'xhBody'); box.appendChild(b); empty(b, 'Đang tải…');
    call('ginfo', { gid }).then(g => {
      b.innerHTML = ''; const s = sec(b, 'Bang ' + g.name + ' · ' + g.mem.length + '/' + g.max + ' người'); if (g.notice) s.appendChild(el('div', 'xhNote', g.notice));
      if (!XH.guild) { const r = el('div', 'xhRow'); r.appendChild(btn(g.applied ? 'Đã gửi đơn' : 'Xin vào bang', 'xhB1', () => call('gapply', { gid }).then(() => toast('Đã gửi đơn xin vào bang ' + g.name)).catch(fail))); s.appendChild(r); }
      for (const p of g.mem) row(s, dot(p.on) + p.n + ' · cấp ' + p.lv, ROLE[p.role], []);
    }).catch(e => { b.innerHTML = ''; empty(b, (e && e.message) || 'Không tải được.'); });
  }

  // ---------- Sư đồ ----------
  function tabMaster(body) {
    if (Date.now() - (XH.mT || 0) > 4000) { XH.mT = Date.now(); call('minfo').then(v => { if (JSON.stringify(v) !== JSON.stringify(XH.mas)) { XH.mas = v; if (isOpen() && XH.tab === 'master') refresh(); } }).catch(() => {}); }   // cấp đệ tử mới nhất
    reqRows(body, ['ms']); const R = XH.rules, M = XH.mas || { mas: null, dis: [] };
    const s = sec(body, 'Sư phụ');
    if (M.mas) row(s, dot(M.mas.on) + M.mas.n + ' · cấp ' + M.mas.lv, M.mas.st ? 'Bạn đã xuất sư' : 'Bái sư từ cấp ' + M.mas.lv0 + ' · xuất sư khi đạt cấp ' + R.GRAD, [
      btn('Chat', 'xhB3', () => { XH.cur = M.mas.cid; XH.tab = 'chat'; refresh(); }),
      !M.mas.st ? btn('Cắt đứt', 'xhB2', () => H().ask('Cắt đứt sư đồ', 'Rời sư phụ ' + M.mas.n + '?', 'Cắt đứt', 'Thôi', ok => { if (ok) call('mquit', { cid: M.mas.cid }).then(() => call('minfo')).then(v => { XH.mas = v; refresh(); }).catch(fail); })) : null], M.mas.on ? 'on' : '');
    else s.appendChild(el('p', 'xhP1', myLv() < R.GRAD ? 'Bấm vào một người chơi từ cấp ' + R.MAS_LV + ' và hơn bạn ít nhất ' + R.MAS_GAP + ' cấp → "Bái sư". Khi bạn đạt cấp ' + R.GRAD + ' là xuất sư: bạn nhận 3.000 bạc, sư phụ nhận 5.000 bạc.' : 'Bạn đã quá cấp ' + R.GRAD + ', không bái sư được nữa.'));
    const d = sec(body, 'Đệ tử (' + M.dis.filter(x => !x.st).length + '/3)');
    for (const x of M.dis) row(d, dot(x.on) + x.n + ' · cấp ' + x.lv, x.st ? 'Đã xuất sư' : 'Nhận từ cấp ' + x.lv0 + ' · còn ' + Math.max(0, R.GRAD - x.lv) + ' cấp nữa là xuất sư', [
      btn('Chat', 'xhB3', () => { XH.cur = x.cid; XH.tab = 'chat'; refresh(); }),
      !x.st ? btn('Trục xuất', 'xhB2', () => H().ask('Trục xuất đệ tử', 'Không nhận ' + x.n + ' làm đệ tử nữa?', 'Đồng ý', 'Thôi', ok => { if (ok) call('mquit', { cid: x.cid }).then(() => call('minfo')).then(v => { XH.mas = v; refresh(); }).catch(fail); })) : null], x.on ? 'on' : '');
    if (!M.dis.length) d.appendChild(el('p', 'xhP1', myLv() >= R.MAS_LV ? 'Người chơi kém bạn từ ' + R.MAS_GAP + ' cấp có thể xin bái bạn làm sư phụ. Mỗi lần đệ tử lên cấp, bạn nhận số bạc = cấp mới × 30.' : 'Đạt cấp ' + R.MAS_LV + ' thì có thể nhận đệ tử.'));
  }

  // ---------- Không gian ----------
  function tabSpace(body) { spaceInto(body, XH.me); }
  function openSpace(cid) { const box = shell('xhSp', 'Không gian của ' + nameOf(cid)); const b = el('div', 'xhBody t-space'); box.appendChild(b); spaceInto(b, cid); }
  function spaceInto(b, cid) {
    empty(b, 'Đang tải…');
    call('space', { cid }).then(v => {
      b.innerHTML = ''; const mine = cid === XH.me;
      const hd = el('div', 'xhSpH'); hd.appendChild(el('b', '', v.n)); hd.appendChild(el('span', '', 'Cấp ' + v.lv + (v.f ? ' · ' + v.f : '') + (v.g ? ' · bang ' + v.g : '')));
      hd.appendChild(el('span', '', (v.on ? '● đang trực tuyến' : '○ ' + ago(v.seen)) + (v.mas ? ' · sư phụ: ' + v.mas : '') + (v.dis.length ? ' · đệ tử: ' + v.dis.join(', ') : '')));
      const ct = el('div', 'xhSpC'); ct.appendChild(el('span', '', '❤ ' + fmt(v.likes) + ' lượt thích')); ct.appendChild(el('span', '', '👁 ' + fmt(v.views) + ' lượt xem')); ct.appendChild(el('span', '', fmt(v.nfr) + ' bằng hữu')); ct.appendChild(el('span', '', 'Chiến lực ' + fmt(v.pow || 0)));
      hd.appendChild(ct); b.appendChild(hd);
      const sg = el('div', 'xhNote', v.sig || (mine ? 'Chưa có lời giới thiệu — bấm "Sửa lời giới thiệu".' : 'Chưa có lời giới thiệu.')); b.appendChild(sg);
      const r = el('div', 'xhRow');
      if (mine) r.appendChild(btn('Sửa lời giới thiệu', 'xhB3', () => promptText('Lời giới thiệu', v.sig, 80, t => call('sig', { s: t }).then(() => spaceInto(b, cid)).catch(fail))));
      else { r.appendChild(btn(v.liked ? 'Đã thích hôm nay' : '❤ Thích', 'xhB1', bb => call('like', { cid }).then(() => spaceInto(b, cid)).catch(fail))); r.appendChild(btn('Gửi chat', 'xhB3', () => { const o = $('xhSp'); if (o) o.remove(); openPanel('chat', cid); })); r.appendChild(btn('Xem thông tin', 'xhB3', () => openInfo(cid))); }
      b.appendChild(r);
      const w = sec(b, 'Lưu bút (' + v.wall.length + ')');
      const wi = el('div', 'xhIn'), ip = el('input'); ip.maxLength = 120; ip.placeholder = mine ? 'Viết vài dòng lên lưu bút của mình…' : 'Để lại lời nhắn cho ' + v.n + '…'; ip.setAttribute('aria-label', 'Lời nhắn lưu bút');
      const post = () => { const s = ip.value.trim(); if (!s) return; call('wall', { cid, s }).then(() => spaceInto(b, cid)).catch(fail); };
      ip.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') post(); });
      wi.appendChild(ip); wi.appendChild(btn('Gửi', 'xhB1', post)); w.appendChild(wi);
      for (const x of v.wall) { const d = el('div', 'xhMsg' + (x.by === XH.me ? ' me' : '')); d.appendChild(el('b', '', x.n + ' · ' + ago(x.ts))); d.appendChild(el('span', '', x.s)); if (mine || x.by === XH.me || XH.admin) d.appendChild(btn('Xoá', 'xhB2 sm', () => call('wdel', { id: x.id }).then(() => spaceInto(b, cid)).catch(fail))); w.appendChild(d); }
      if (!v.wall.length) empty(w, 'Chưa có lời nhắn nào.');
    }).catch(e => { b.innerHTML = ''; empty(b, (e && e.message) || 'Không tải được.'); });
  }

  // ---------- Tố cáo (chủ game) ----------
  function tabAdmin(body) {
    const s = sec(body, 'Tố cáo của người chơi'); empty(s, 'Đang tải…');
    call('reports', { n: 100 }).then(L => {
      s.innerHTML = ''; s.appendChild(el('h4', '', 'Tố cáo của người chơi (' + L.filter(r => !r.done).length + ' chưa xử lý)'));
      XH.reps = L.filter(r => !r.done).length; badge();
      for (const r of L) {
        const e = r.ev || {}, c = e.card || {};
        const x = row(s, '#' + r.id + ' · ' + r.wn + (e.acc ? ' (tài khoản ' + e.acc + ')' : '') + ' — ' + r.why, 'Người tố cáo: ' + r.bn + ' · ' + new Date(r.ts).toLocaleString('vi-VN') + (r.note ? ' · "' + r.note + '"' : '') + (c.lv ? ' · cấp ' + c.lv : ''), [
          btn('Xem thông tin', 'xhB3', () => openInfo(r.who)), btn(r.done ? 'Mở lại' : 'Đã xử lý', r.done ? 'xhB3' : 'xhB1', () => call('rdone', { id: r.id, done: !r.done }).then(refresh).catch(fail))], r.done ? 'done' : '');
        if ((e.dm || []).length) { const d = el('div', 'xhEv'); for (const m of e.dm.slice(-8)) d.appendChild(el('div', '', m.by + ': ' + m.s)); x.appendChild(d); }
      }
      if (!L.length) empty(s, 'Chưa có tố cáo nào.');
      s.appendChild(el('p', 'xhP1', 'Khoá tài khoản vi phạm trên máy chủ: sudo -u hkdv node /opt/hkdv/server.js ban <tên tài khoản> (xem HUONG_DAN.md).'));
    }).catch(e => { s.innerHTML = ''; empty(s, (e && e.message) || 'Không tải được.'); });
  }

  // ======================= XEM THÔNG TIN =======================
  const STL = [['atk', 'Tấn công'], ['def', 'Phòng thủ'], ['hp', 'Sinh lực'], ['mp', 'Nội lực'], ['crit', 'Bạo kích', '%'], ['critD', 'Sát thương bạo kích', '%'], ['aspd', 'Tốc đánh', '%'], ['mspd', 'Tốc chạy', '%'], ['dodge', 'Né tránh', '%'], ['el', 'Ngũ hành']];
  function openInfo(cid) {
    const box = shell('xhInf', 'Thông tin nhân vật'); const b = el('div', 'xhBody t-info'); box.appendChild(b); empty(b, 'Đang tải…');
    call('view', { cid }).then(v => {
      b.innerHTML = ''; const a = A(), me = cid === XH.me;
      const hd = el('div', 'xhSpH'); hd.appendChild(el('b', '', v.n)); hd.appendChild(el('span', '', 'Cấp ' + v.lv + (v.f ? ' · ' + v.f : '') + (v.g ? ' · bang ' + v.g + ' (' + ROLE[v.grole] + ')' : '')));
      hd.appendChild(el('span', '', (v.on ? '● đang trực tuyến' : '○ ngoại tuyến · ' + ago(v.ts)) + (v.mas ? ' · sư phụ: ' + v.mas.n : '') + (v.ndis ? ' · ' + v.ndis + ' đệ tử' : '')));
      b.appendChild(hd);
      const wr = el('div', 'xhInfW'), eq = el('div', 'xhEq'), stb = el('div', 'xhSt2'); wr.appendChild(eq); wr.appendChild(stb); b.appendChild(wr);
      const SL = a ? a.SLOTS : [];
      for (const [k, nm] of SL) {
        const it = v.eq && v.eq[k], c = el('button', 'xhSlot u-cell' + (it ? ' has q' + (it.q || 0) : '')); c.type = 'button'; c.title = it ? it.n : nm + ' (trống)';
        if (it && a) { try { c.innerHTML = a.icoOf(it); c.appendChild(el('b', 'u-tier', 'Bậc ' + a.tierN(it))); } catch (e) { c.textContent = it.n; } c.onclick = () => itemPop(it); }
        else c.appendChild(el('small', '', nm));
        eq.appendChild(c);
      }
      stb.appendChild(el('div', 'xhPow', 'Chiến lực ' + fmt(v.pow || 0)));
      for (const [k, n, u] of STL) { const x = v.st && v.st[k]; if (x == null || x === '') continue; const d = el('div', 'inRow'); d.appendChild(el('span', '', n)); d.appendChild(el('b', '', (typeof x === 'number' ? fmt(x) : x) + (u || ''))); stb.appendChild(d); }
      if (!me) {
        const r = el('div', 'xhRow');
        r.appendChild(btn('Gửi chat', 'xhB1', () => { const o = $('xhInf'); if (o) o.remove(); openPanel('chat', cid); }));
        if (!v.fr) r.appendChild(btn('Kết bạn', 'xhB3', () => call('freq', { to: cid }).then(x => toast(x && x.done ? 'Đã kết làm bằng hữu' : 'Đã gửi lời kết bạn')).catch(fail)));
        if (v.on && !inParty(cid) && (!XH.party || isLead())) r.appendChild(btn('Mời tổ đội', 'xhB3', () => call('pinv', { to: cid }).then(() => toast('Đã gửi lời mời tổ đội')).catch(fail)));
        r.appendChild(btn('Không gian', 'xhB3', () => openSpace(cid)));
        r.appendChild(btn('Tố cáo', 'xhB2', () => openReport(cid)));
        b.appendChild(r);
      }
    }).catch(e => { b.innerHTML = ''; empty(b, (e && e.message) || 'Không tải được.'); });
  }
  function itemPop(it) {
    const a = A(); if (!a) return; let ov = $('xhIP'); if (ov) ov.remove();
    ov = el('div', 'xhOv xhIPo'); ov.id = 'xhIP'; const box = el('div', 'xhIPb xhBox iPop'); ov.appendChild(box);
    try { box.appendChild(a.itemCard(it)); } catch (e) { box.appendChild(el('div', '', it.n)); }
    box.appendChild(btn('Đóng', 'xhB3', () => ov.remove()));
    ov.addEventListener('pointerdown', e => { if (e.target === ov) ov.remove(); });
    document.body.appendChild(ov);
  }

  // ======================= TỐ CÁO =======================
  const WHY = ['Ngôn từ xúc phạm', 'Quấy rối', 'Lừa đảo', 'Tên hoặc hình ảnh không phù hợp', 'Gian lận', 'Khác'];
  function openReport(cid) {
    const box = shell('xhRep', 'Tố cáo ' + nameOf(cid)); const b = el('div', 'xhBody t-rep'); box.appendChild(b);
    b.appendChild(el('p', 'xhP1', 'Tố cáo được gửi tới chủ game kèm 20 tin nhắn riêng gần nhất giữa hai người để xem xét. Tố cáo sai sự thật có thể bị xử lý.'));
    let why = null; const L = el('div', 'xhWhy');
    for (const w of WHY) { const x = btn(w, 'xhB3', () => { why = w; L.querySelectorAll('button').forEach(y => y.setAttribute('aria-pressed', y === x)); }); x.setAttribute('aria-pressed', 'false'); L.appendChild(x); }
    b.appendChild(L);
    const ta = el('textarea'); ta.maxLength = 300; ta.placeholder = 'Mô tả thêm (không bắt buộc)'; ta.setAttribute('aria-label', 'Mô tả thêm'); ta.addEventListener('keydown', e => e.stopPropagation()); b.appendChild(ta);
    const r = el('div', 'xhRow');
    r.appendChild(btn('Gửi tố cáo', 'xhB1', () => { if (!why) return toast('Chọn lý do tố cáo'); call('report', { cid, why, note: ta.value }).then(() => { $('xhRep').remove(); toast('Đã gửi tố cáo tới chủ game. Cảm ơn bạn.', 3200); }).catch(fail); }));
    r.appendChild(btn('Chặn người này', 'xhB3', () => call('block', { cid, on: true }).then(() => toast('Đã chặn ' + nameOf(cid))).catch(fail)));
    r.appendChild(btn('Huỷ', 'xhB2', () => $('xhRep').remove())); b.appendChild(r);
  }
  function promptText(title, val, max, cb) {
    const box = shell('xhTxt', title); const b = el('div', 'xhBody'); box.appendChild(b);
    const ta = el('textarea'); ta.maxLength = max; ta.value = val || ''; ta.addEventListener('keydown', e => e.stopPropagation()); b.appendChild(ta);
    const r = el('div', 'xhRow'); r.appendChild(btn('Lưu', 'xhB1', () => { $('xhTxt').remove(); cb(ta.value.trim()); })); r.appendChild(btn('Huỷ', 'xhB2', () => $('xhTxt').remove())); b.appendChild(r);
    setTimeout(() => ta.focus(), 50);
  }

  // ======================= KHUNG TỔ ĐỘI (HUD) =======================
  let ptSig = '';
  function partyHud(force) {
    let box = $('xhPt'); const P = XH.party;
    if (!P || P.mem.length < 2) { if (box) box.remove(); ptSig = ''; return; }
    if (!box) { box = el('div', 'xhPt'); box.id = 'xhPt'; const hud = $('hud') || document.body; hud.appendChild(box); ptSig = ''; }
    // máu đồng đội: lấy từ trạng thái trực tuyến (cùng bản đồ mới thấy)
    const near = new Map(); if (HK.net && HK.net.peers) for (const R of HK.net.peers.values()) if (R.by && R.P) near.set(R.by + '/' + norm(R.P.n), R);
    const L = P.mem.filter(m => m.cid !== XH.me);
    // đặt bên phải khung nhiệm vụ (bên trái màn hình), không đè lên khung nhiệm vụ
    const q = $('quest'); if (q && !q.classList.contains('fold') && !q.classList.contains('hide') && !q.hidden) { const r = q.getBoundingClientRect(); if (r.width > 0 && r.right > 0) { XH.ptL = Math.round(r.right + 8); XH.ptT = Math.round(r.top); } }
    box.style.left = (XH.ptL || 8) + 'px'; box.style.top = (XH.ptT || 200) + 'px';
    const sig = JSON.stringify(L.map(m => { const R = near.get(m.cid); return [m.cid, m.on, P.lead === m.cid, R ? R.P.hp : -1, R ? R.P.lv : m.lv]; }));
    if (!force && sig === ptSig) return; ptSig = sig; box.innerHTML = '';
    for (const m of L) {
      const R = near.get(m.cid), f = el('button', 'xhPm' + (m.on ? '' : ' off')); f.type = 'button';
      f.appendChild(el('b', '', (P.lead === m.cid ? '★ ' : '') + m.n));
      f.appendChild(el('span', '', 'Cấp ' + (R ? R.P.lv : m.lv) + (m.on ? (R ? '' : ' · khác bản đồ') : ' · mất kết nối')));
      const hb = el('i', 'xhHb'), hi = el('em'); hi.style.width = (R ? Math.max(0, Math.min(100, +R.P.hp || 0)) : m.on ? 100 : 0) + '%'; hb.appendChild(hi); f.appendChild(hb);
      f.onclick = () => { if (m.on) openMenu(m.cid, R ? R.P : { lv: m.lv, f: m.f }); else openPanel('party'); };
      box.appendChild(f);
    }
  }

  // ======================= HẠ QUÁI: chia kinh nghiệm =======================
  XH.kill = (exp, mob) => {
    if (!XH.on || !XH.party || XH.party.mem.length < 2 || !(exp > 0)) return;
    const P = base(); call('pexp', { n: Math.round(exp), m: (P && P.m) || 'vanlang', x: Math.round(mob.x), z: Math.round(mob.z) }).catch(() => {});
  };
  XH.guildName = () => (XH.guild ? XH.guild.name + ' (' + ROLE[XH.guild.role] + ')' : '');

  // ======================= GIAO DIỆN (CSS) =======================
  function css() {
    if ($('xhCss')) return; const s = el('style'); s.id = 'xhCss';
    s.textContent = [
      '.xhBox{border:1px solid var(--gold,#d9a441);border-radius:12px;background:linear-gradient(180deg,rgba(78,26,16,.97),rgba(34,12,8,.97));box-shadow:0 10px 40px rgba(0,0,0,.6),inset 0 0 0 1px rgba(255,220,150,.08);color:#f3e6c8;font-family:var(--f-body,"Be Vietnam Pro",sans-serif)}',
      '.xhOv{position:fixed;inset:0;z-index:27;display:grid;place-items:center;background:rgba(10,4,2,.5);padding:max(8px,env(safe-area-inset-top,0px)) max(10px,env(safe-area-inset-right,0px)) max(8px,env(safe-area-inset-bottom,0px)) max(10px,env(safe-area-inset-left,0px))}',
      '#xhInf,#xhSp,#xhGv,#xhRep,#xhTxt{z-index:28}#xhIP{z-index:29}',
      '.xhWin{display:flex;flex-direction:column;width:min(860px,100%);max-height:100%;min-height:0;overflow:hidden}',
      '#xhRep .xhWin,#xhTxt .xhWin{width:min(460px,100%)}#xhGv .xhWin{width:min(520px,100%)}#xhInf .xhWin{width:min(720px,100%)}#xhSp .xhWin{width:min(620px,100%)}',
      '.xhH{position:relative;display:flex;align-items:center;justify-content:center;padding:8px 44px 6px;border-bottom:1px solid rgba(217,164,65,.35);background:linear-gradient(180deg,rgba(255,210,120,.08),transparent)}',
      '.xhH h3{margin:0;font:700 20px/1.2 var(--f-disp,serif);color:var(--gold2,#f1d08a);letter-spacing:.04em}',
      '.xhX{position:absolute;right:8px;top:50%;transform:translateY(-50%);width:32px;height:32px;border-radius:50%;border:1px solid rgba(217,164,65,.6);background:#4a1610;color:#ffe2a0;font:700 20px/1 var(--f-body);cursor:pointer;padding:0}',
      '.xhTabs{display:flex;gap:4px;padding:6px 8px 0;overflow-x:auto;scrollbar-width:none;flex:0 0 auto}.xhTabs::-webkit-scrollbar{display:none}',
      '.xhTabs button{position:relative;flex:0 0 auto;padding:7px 14px;border:1px solid rgba(217,164,65,.45);border-bottom:0;border-radius:8px 8px 0 0;background:linear-gradient(180deg,#4a1a10,#2a0e08);color:#e8d2a0;font:700 14px var(--f-body);cursor:pointer}',
      '.xhTabs button[aria-pressed=true]{background:linear-gradient(180deg,#fff0c0,#e8c060 60%,#b07a20);color:#4a1a08;border-color:#f1d08a}',
      '.xhTabs button[data-n]:not([data-n=""])::after{content:attr(data-n);position:absolute;right:-4px;top:-6px;min-width:16px;height:16px;padding:0 4px;border-radius:8px;background:#d23a2a;color:#fff;font:700 11px/16px var(--f-body);box-shadow:0 0 0 1px #2a0e08}',
      '.xhBody{flex:1 1 auto;min-height:0;overflow:auto;padding:8px 12px 12px;border-top:1px solid rgba(217,164,65,.35)}',
      '.xhBody.t-chat{display:flex;gap:8px;overflow:hidden;height:min(440px,70vh)}',
      '.xhCL{flex:0 0 min(240px,36%);overflow:auto;display:flex;flex-direction:column;gap:4px}',
      '.xhCI{position:relative;display:flex;flex-direction:column;align-items:flex-start;text-align:left;gap:1px;padding:6px 10px;border-radius:8px;border:1px solid rgba(217,164,65,.3);background:rgba(20,8,4,.45);color:#f3e6c8;cursor:pointer;font:600 14px var(--f-body);min-width:0}',
      '.xhCI.on{border-color:var(--gold2,#f1d08a);background:rgba(120,50,20,.55)}.xhCI span{max-width:100%;font-size:12px;color:var(--muted,#bfae8c);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.xhCI i{position:absolute;right:8px;top:8px;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:#d23a2a;color:#fff;font:700 11px/18px var(--f-body);font-style:normal;text-align:center}',
      '.xhCT{flex:1;min-width:0;display:flex;flex-direction:column;border-radius:8px;background:rgba(14,6,3,.45);border:1px solid rgba(217,164,65,.25)}',
      '.xhTH{display:flex;align-items:center;flex-wrap:wrap;gap:6px;padding:6px 8px;border-bottom:1px solid rgba(217,164,65,.25)}.xhTH b{font:700 16px var(--f-disp,serif);color:var(--gold2,#f1d08a)}',
      '.xhSt{flex:1;font-size:12px;color:var(--muted,#bfae8c)}.xhSt.on{color:var(--jade,#86c08e)}',
      '.xhMsgs{flex:1;min-height:0;overflow:auto;padding:8px;display:flex;flex-direction:column;gap:6px}',
      '.xhMsg{align-self:flex-start;max-width:82%;padding:5px 10px;border-radius:10px 10px 10px 2px;background:rgba(90,40,20,.6);border:1px solid rgba(217,164,65,.25);font-size:14px;line-height:1.4;word-break:break-word}',
      '.xhMsg.me{align-self:flex-end;border-radius:10px 10px 2px 10px;background:rgba(40,70,40,.55);border-color:rgba(134,192,142,.35)}.xhMsg.sys{align-self:center;background:none;border:0;color:var(--muted,#bfae8c);font-size:12px}',
      '.xhMsg b{display:block;font-size:11px;font-weight:600;color:var(--gold,#d9a441)}.xhMsg .xhB2.sm{margin-left:8px;padding:1px 8px;font-size:11px}',
      '.xhIn{display:flex;gap:6px;padding:6px}.xhIn input,.xhBody textarea{flex:1;min-width:0;padding:8px 10px;border-radius:8px;border:1px solid rgba(217,164,65,.5);background:rgba(10,4,2,.7);color:#fff4dc;font:500 15px var(--f-body);outline:none}',
      '.xhIn input:focus,.xhBody textarea:focus{border-color:var(--gold2,#f1d08a)}.xhBody textarea{width:100%;min-height:70px;resize:vertical;box-sizing:border-box;margin:6px 0}',
      '.xhB1,.xhB2,.xhB3,.xhMB{border-radius:8px;cursor:pointer;font:700 13px var(--f-body);padding:6px 12px;white-space:nowrap}',
      '.xhB1{border:0;color:#4a1a08;background:linear-gradient(180deg,#fff0c0,#e8c060 60%,#b07a20);box-shadow:0 0 0 1px #6a3e10,0 2px 4px rgba(0,0,0,.4)}',
      '.xhB2{border:1px solid rgba(255,120,100,.5);color:#ffb0a0;background:linear-gradient(180deg,#5a1610,#2c0a06)}',
      '.xhB3{border:1px solid rgba(217,164,65,.55);color:#ffe8b8;background:linear-gradient(180deg,#5a1d14,#2c110c)}.xhB3[aria-pressed=true]{background:linear-gradient(180deg,#fff0c0,#e8c060 60%,#b07a20);color:#4a1a08}',
      '.xhSec{margin:4px 0 10px}.xhSec h4{margin:4px 0 6px;font:700 15px var(--f-disp,serif);color:var(--gold2,#f1d08a);border-left:3px solid var(--gold,#d9a441);padding-left:8px}',
      '.xhR{display:flex;align-items:center;gap:8px;padding:6px 8px;border-bottom:1px solid rgba(217,164,65,.18);flex-wrap:wrap}.xhR.done{opacity:.6}',
      '.xhRT{flex:1 1 200px;min-width:0;display:flex;flex-direction:column}.xhRT b{font-size:14px;color:#fff0d0;font-weight:700}.xhRT span{font-size:12px;color:var(--muted,#bfae8c)}.xhR.on .xhRT b{color:#c8f0c8}',
      '.xhRB{display:flex;gap:4px;flex-wrap:wrap}.xhRow{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin:8px 0}',
      '.xhEmp{padding:14px 8px;text-align:center;color:var(--muted,#bfae8c);font-size:13px}.xhP1{margin:4px 2px 8px;font-size:13px;line-height:1.5;color:#e8d8b8}',
      '.xhNote{margin:6px 0;padding:8px 10px;border-radius:8px;background:rgba(14,6,3,.5);border:1px dashed rgba(217,164,65,.4);font-size:14px;line-height:1.45;white-space:pre-wrap}',
      '.xhGH,.xhSpH{display:flex;flex-direction:column;align-items:center;gap:2px;margin:4px 0 6px;text-align:center}.xhGH b,.xhSpH>b{font:700 22px var(--f-disp,serif);color:var(--gold2,#f1d08a)}.xhGH span,.xhSpH span{font-size:13px;color:#e8d8b8}',
      '.xhSpC{display:flex;flex-wrap:wrap;justify-content:center;gap:6px 14px;margin-top:4px}.xhSpC span{font-size:13px;color:#ffe2a0!important}',
      '.xhEv{width:100%;margin:2px 0 0 10px;padding:4px 8px;border-left:2px solid rgba(255,120,100,.5);font-size:12px;color:#e8d8b8}',
      '.xhWhy{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}',
      // bảng lệnh khi bấm vào người chơi
      '#xhMenu{position:fixed;z-index:26;right:max(12px,env(safe-area-inset-right,0px));top:50%;transform:translateY(-50%);width:200px;max-height:calc(100% - 16px);display:flex;flex-direction:column;overflow:hidden}',
      '.xhMH{position:relative;display:flex;flex-direction:column;align-items:center;padding:8px 34px 6px;border-bottom:1px solid rgba(217,164,65,.35)}.xhMH b{font:700 17px var(--f-disp,serif);color:var(--gold2,#f1d08a);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.xhMH span{font-size:12px;color:#e8d8b8}.xhMH .xhMG{color:#ffd27a}.xhMH .xhMG:empty{display:none}',
      '.xhMH .xhX{width:26px;height:26px;font-size:17px;right:4px;top:6px;transform:none}',
      '.xhML{display:flex;flex-direction:column;gap:4px;padding:6px;overflow:auto}',
      '.xhMB{width:100%;padding:8px 10px;border:1px solid rgba(217,164,65,.5);color:#ffe8b8;background:linear-gradient(180deg,#6a2414,#3a120a);font-size:14px;text-align:center}.xhMB:hover{border-color:var(--gold2,#f1d08a)}.xhMB.bad{color:#ffb0a0;border-color:rgba(255,120,100,.5)}',
      // lời mời
      '#xhAsks{position:fixed;z-index:30;left:50%;top:max(10px,env(safe-area-inset-top,0px));transform:translateX(-50%);display:flex;flex-direction:column;gap:6px;width:min(420px,calc(100% - 24px));pointer-events:none}',
      '.xhAsk{padding:10px 12px 8px;pointer-events:auto;animation:xhIn .25s ease}.xhAT{font-size:14px;line-height:1.45;text-align:center}.xhAsk .xhRow{margin:8px 0 0}',
      '@keyframes xhIn{from{transform:translateY(-12px);opacity:0}to{transform:none;opacity:1}}',
      // xem thông tin
      '.xhInfW{display:flex;gap:12px;flex-wrap:wrap}.xhEq{flex:0 0 auto;display:grid;grid-template-columns:repeat(5,64px);gap:6px;align-content:start;margin:0 auto}',
      '.xhSlot{position:relative!important;left:auto!important;top:auto!important;width:64px;height:64px;padding:0;border:0;border-radius:6px;cursor:pointer;display:grid;place-items:center;color:#d8c8a8;background:radial-gradient(circle at 50% 40%,rgba(90,40,20,.5),rgba(30,12,6,.9));box-shadow:inset 0 0 0 1px rgba(200,146,58,.32)}',
      '.xhSlot small{font-size:11px;color:rgba(232,216,184,.55)}.xhSlot .u-tier{position:absolute;right:3px;top:2px;font-size:9px}',
      '.xhSt2{flex:1 1 240px;min-width:0}.xhSt2 .inRow{display:flex;justify-content:space-between;padding:4px 2px;border-bottom:1px solid rgba(200,146,58,.22);font-size:14px}.xhSt2 .inRow span{color:#e2c890}.xhSt2 .inRow b{color:#fff4dc}',
      '.xhPow{text-align:center;font:900 22px var(--f-disp,serif);color:#fff0c0;text-shadow:0 0 8px rgba(255,190,90,.5);margin:2px 0 6px}',
      '.xhIPo{container-type:inline-size}.xhIPb{width:min(460px,100%);max-height:100%;overflow:auto;padding:10px 12px;display:flex;flex-direction:column;gap:8px}.xhIPb .iCard{max-height:none;font-size:13px}.xhIPb .iCard .bad{display:none}',
      '.xhIPb .iCard .pico{flex:0 0 64px!important;width:64px!important;height:64px!important}.xhIPb .iHt .sub,.xhIPb .iSc,.xhIPb .iSec{font-size:12px}.xhIPb .iWorn{display:none}',
      // khung tổ đội
      '#xhPt{position:fixed;z-index:6;left:8px;top:200px;display:flex;flex-direction:column;gap:4px;pointer-events:auto}',
      '.xhPm{display:flex;flex-direction:column;align-items:flex-start;gap:1px;width:150px;padding:4px 8px 5px;border-radius:8px;border:1px solid rgba(217,164,65,.55);background:rgba(30,16,10,.72);color:#fff0d0;cursor:pointer;text-align:left;font:700 13px var(--f-body)}',
      '.xhPm b{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.xhPm span{font-size:11px;font-weight:500;color:var(--muted,#bfae8c)}.xhPm.off{opacity:.55}',
      '.xhHb{display:block;width:100%;height:5px;margin-top:2px;background:rgba(70,70,76,.8);border-radius:1px;overflow:hidden}.xhHb em{display:block;height:100%;background:linear-gradient(180deg,#c8ffb0,#4ccf3a 55%,#2a9a20)}',
      // nhãn trên đầu: tên bang, đồng đội
      '.lb>.xhG{position:absolute;left:50%;bottom:100%;transform:translateX(-50%);margin-bottom:1px;font-size:12px;font-weight:700;color:#ffd27a;white-space:nowrap}',
      '.lb.xhTm{color:#7fd7ff}',
      // chấm báo trên nút Bằng hữu
      '#bFriend.xhDot::after{content:attr(data-n);position:absolute;right:-2px;top:-2px;min-width:22px;height:22px;padding:0 5px;border-radius:11px;background:#d23a2a;color:#fff;font:800 13px/22px var(--f-body);box-shadow:0 0 0 2px #2a0e08;box-sizing:border-box;text-align:center}',
      '#log .xhdm{color:#ff9ad5}#log .xhtm{color:#7fd7ff}#log .xhgd{color:#a8e870}',
      '@media (max-height:460px){.xhH{padding:4px 40px 3px}.xhH h3{font-size:17px}.xhTabs button{padding:5px 10px;font-size:13px}.xhBody.t-chat{height:calc(100vh - 120px)}#xhMenu{width:180px}.xhMB{padding:6px 8px;font-size:13px}.xhEq{grid-template-columns:repeat(5,52px)}.xhSlot{width:52px;height:52px}}'
    ].join('\n');
    document.head.appendChild(s);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => init()); else init();
})(window.HK);
