/* =====================================================================
   net.js — trực tuyến + máy chủ lưu (giữ cơ chế bản cũ, tách khỏi dữ liệu):
   • room  : thấy người chơi khác đang mở game, thấy họ chạy và ra chiêu (chỉ hình ảnh)
   • db    : lưu tài khoản + nhân vật theo tài khoản Claude, gộp bản mới hơn
   Game cung cấp: HK.net.myState() và HK.net.makePeer(P) (tạo hình người chơi khác).
   ===================================================================== */
(function (HK) {
  'use strict';
  const NET = HK.net = { room: null, peers: new Map(), sent: '', next: 0, seq: 0, last: null };
  const num = (v, a, b, d) => { v = +v; return isFinite(v) ? Math.min(b, Math.max(a, v)) : d; };
  const LOOP = /^(idle|run|walk|sit)$/;

  // ---------------- room ----------------
  NET.cast = (id, t) => { NET.seq++; NET.last = { c: id, tx: t ? Math.round(t.x) : null, tz: t ? Math.round(t.z) : null }; };
  function drop(peer) { const R = NET.peers.get(peer); if (!R) return; if (R.model) R.model.remove(); if (R.lb) HK.hud.drop(R.lb); NET.peers.delete(peer); }
  function count() { const el = HK.$('olCnt'); if (!el) return; el.hidden = !NET.room; const n = NET.peers.size; el.textContent = n ? 'Trực tuyến: ' + (n + 1) + ' người' : 'Trực tuyến: chỉ có bạn'; }
  function upd(peer) {
    const P = peer.presence && peer.presence.p;
    if (!P || typeof P !== 'object' || !HK.net.makePeer) { drop(peer.peer); return; }
    if ((P.m || 'vanlang') !== (NET.mapId || 'vanlang')) { drop(peer.peer); return; }   // người chơi ở bản đồ khác: không hiện
    const key = String(P.fac) + '/' + String(P.lp) + '/' + String(P.sx) + '/' + String(P.o || '');   // P.o: trang phục tạm (áo dài sĩ tử, data/khoa_thi.js)
    let R = NET.peers.get(peer.peer);
    if (R && R.key !== key) { drop(peer.peer); R = null; }
    if (!R) {
      R = { key, x: num(P.x, 0, 1e5, 0), z: num(P.z, 0, 1e5, 0), theta: 0, cs: P.cs, a: '', busy: 0, model: null };
      R.u = { x: R.x, z: R.z, theta: 0, model: null };
      R.lb = HK.hud.label('peer', '', true); NET.peers.set(peer.peer, R);
      let mm = null; try { mm = HK.net.makePeer(P); } catch (e) { console.warn(e); }
      Promise.resolve(mm).then(model => { if (!model) return; if (NET.peers.get(peer.peer) !== R) { model.remove(); return; } R.model = R.u.model = model; HK.R.scene.add(model.root); }).catch(e => console.warn(e));
    }
    R.P = P;
    R.lb.firstChild.textContent = String(P.n || 'Hiệp khách').slice(0, 16) + ' · ' + (num(P.lv, 1, 999, 1) | 0) + (P.f ? ' · ' + String(P.f).slice(0, 24) : '');
    HK.hud.hp(R.lb, num(P.hp, 0, 100, 100));
    if (HK.xh && HK.xh.peer) HK.xh.peer(R, P, peer.by);   // bản 395: tên bang trên đầu, đồng đội đổi màu, nhớ mã tài khoản để bấm vào tương tác
    if (P.cs !== R.cs) {   // người kia vừa ra chiêu: phát lại hình ảnh, không gây sát thương
      R.cs = P.cs; const id = String(P.c || ''), s = HK.skills.get(id);
      if (s && R.model) { const t = P.tx != null ? { x: num(P.tx, 0, 1e5, R.u.x), z: num(P.tz, 0, 1e5, R.u.z), alive: false } : null; try { const d = HK.skills.cast({ u: R.u, dmg: false, aspd: 1 }, id, t); R.busy = HK.now + (d || 500); } catch (e) { console.warn(e); } }
    }
  }
  NET.update = function (dt) {
    const k = 1 - Math.exp(-dt / 120);
    for (const R of NET.peers.values()) {
      const P = R.P, u = R.u, tx = num(P.x, 0, 1e5, u.x), tz = num(P.z, 0, 1e5, u.z);
      if (!HK.skills.lunging(u)) { const dx = tx - u.x, dz = tz - u.z; if (Math.hypot(dx, dz) > 900) { u.x = tx; u.z = tz; } else { u.x += dx * k; u.z += dz * k; } }
      const m = R.model; if (!m) continue;
      if (!(R.busy > HK.now)) { u.theta = num(P.t, -10, 10, u.theta); m.face(u.theta); const a = String(P.a || 'idle'); if (a !== R.a && m.has(a)) { R.a = a; if (a === 'sit') { m.play('sit', false); if (m.cur) m.cur.hold = true; } else m.play(a, LOOP.test(a)); } }
      m.update(dt); m.root.position.set(u.x, HK.world.height(u.x, u.z) + (P.lift || 0), u.z);
      HK.hud.place(R.lb, u.x, HK.world.height(u.x, u.z) + m.height + 30, u.z, Math.hypot(u.x - HK.cam.tx, u.z - HK.cam.tz) < 2200);
    }
    if (NET.room && HK.net.myState && HK.now >= NET.next) {
      NET.next = HK.now + 100; const P = HK.net.myState(); if (!P) return;
      P.cs = NET.seq; if (NET.last) Object.assign(P, NET.last);
      const j = JSON.stringify(P); if (j !== NET.sent) { NET.sent = j; NET.room.presence({ p: P }).catch(() => {}); }
    }
  };
  NET.initRoom = async function () {
    try {
      if (!window.claude || !claude.use) return;
      const room = await claude.use('room'); if (!room) return;
      NET.room = room; count();
      room.onPeers(ch => { for (const p of ch.left) drop(p.peer); for (const p of [...ch.joined, ...ch.updated]) if (!p.sameTab && p.kind === 'viewer') upd(p); count(); },
        () => { NET.room = null; for (const k of [...NET.peers.keys()]) drop(k); count(); });
    } catch (e) { console.warn('room', e); }
  };

  // ---------------- máy chủ lưu ----------------
  const CL = NET.cloud = { ref: null, dirty: false, busy: false, next: 0, sent: {} };
  const docId = k => {   // máy chủ: mỗi đoạn ≤ 200 byte → tên dài thì cắt và thêm mã băm để hai nhân vật không trùng tài liệu
    const e = encodeURIComponent(k).replace(/%/g, '~').replace(/[^A-Za-z0-9_\-.~:@+]/g, '_'); if (e.length <= 190) return e;
    let h1 = 0x811c9dc5, h2 = 0x2545f491; for (const c of k) { const x = c.codePointAt(0); h1 = Math.imul(h1 ^ x, 16777619) >>> 0; h2 = Math.imul(h2 ^ x, 2246822519) >>> 0; }
    return e.slice(0, 170) + '.' + h1.toString(36) + h2.toString(36);
  };
  // build(): tài liệu cần lưu; merge(d): gộp từ máy chủ, trả về true nếu máy này mới hơn; note(t, màu)
  NET.initCloud = async function (o) {
    CL.o = o;
    try {
      if (!window.claude || !claude.use) return;
      const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
      if (!db || !user) return;
      const uid = await user.id(); if (!uid) { o.note('Chưa đăng nhập Claude · dữ liệu lưu trên trình duyệt này.'); return; }
      CL.ref = db.doc('data/users/' + uid + '/save');
      o.note('Đang tải dữ liệu từ máy chủ…');
      CL.base = 'data/users/' + uid + '/nv-'; CL.db = db;   // bản 395: trước là '/nv/' → đường dẫn 5 đoạn (lẻ) bị từ chối, bản lưu từng nhân vật chưa bao giờ lên được máy chủ
      const snap = await CL.ref.get();
      let up = true;
      if (snap.exists) {
        const d = JSON.parse(JSON.stringify(snap.data() || {}));
        // bản 300: mỗi nhân vật một tài liệu riêng (tài liệu chung quá 240 000 ký tự thì trước đây không lưu được nữa → mất nhân vật)
        if (Array.isArray(d.keys)) { d.chars = d.chars || {};
          await Promise.all(d.keys.map(async k => { try { const s = await db.doc(CL.base + docId(k)).get(); if (s.exists) { const v = s.data() || {}; if (v.k === k && v.s) { d.chars[k] = JSON.parse(v.s); CL.sent[k] = v.s; } } } catch (e) { console.warn('cloud nv', k, e); } })); }
        up = o.merge(d); o.note('Đã đồng bộ với máy chủ theo tài khoản Claude của bạn.', 'ok'); }
      else o.note('Máy chủ sẵn sàng · dữ liệu sẽ lưu theo tài khoản Claude của bạn.', 'ok');
      if (up) { CL.dirty = true; flush(); }
    } catch (e) { console.warn('cloud', e); o.note('Máy chủ tạm thời không kết nối được · đang lưu trên máy này.'); }
  };
  NET.mark = () => { if (!CL.ref) return; CL.dirty = true; if (!CL.next) CL.next = Date.now() + 4000; };
  async function flush() {
    if (!CL.ref || CL.busy || !CL.dirty) return;
    CL.busy = true; CL.dirty = false; CL.next = 0;
    try {
      const doc = CL.o.build(), chars = doc.chars || {}, keys = Object.keys(chars);
      // nhân vật: mỗi người một tài liệu; chỉ gửi người có thay đổi
      for (const k of keys) { const s = JSON.stringify(chars[k]); if (CL.sent[k] === s) continue;
        if (s.length > 900000) { console.warn('cloud: bản lưu nhân vật quá lớn', k, s.length); continue; }
        try { await CL.db.doc(CL.base + docId(k)).set({ k, s, t: Date.now() }); CL.sent[k] = s; }
        catch (e) { const c = e && e.code; if (c === 'revoked' || c === 'not_granted') throw e; console.warn('cloud nv', k, e); CL.dirty = true; CL.next = Date.now() + 8000; } }
      const main = { v: 2, accT: doc.accT, acc: doc.acc, keys, t: doc.t };
      if (JSON.stringify(main).length < 240000) await CL.ref.set(main); else console.warn('cloud: danh sách tài khoản quá lớn');
    }
    catch (e) { const c = e && e.code; if (c === 'invalid_argument' || c === 'revoked' || c === 'not_granted') { CL.ref = null; CL.o.note('Không có quyền lưu lên máy chủ · đang lưu trên máy này.'); } else { CL.dirty = true; CL.next = Date.now() + 8000; } }
    CL.busy = false;
  }
  NET.flush = flush;
  setInterval(() => { if (CL.dirty && CL.next && Date.now() >= CL.next) flush(); }, 1000);
  addEventListener('pagehide', () => { if (CL.dirty) flush(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && CL.dirty) flush(); });
})(window.HK);
