/* =====================================================================
   claude_shim.js — cho Hào Kiệt Đại Việt chạy trên MÁY CHỦ RIÊNG (server.js)
   Thay window.claude.use('room' | 'db' | 'user') của bản chạy trên Claude bằng
   máy chủ của bạn, KHÔNG phải sửa mã game:
   • Ô "Vào cổng làng" của game cũng là đăng nhập máy chủ (lần đầu tự tạo tài khoản);
     đăng nhập xong mới cho game mở tài khoản, sau khi đã tải bản lưu từ máy chủ về.
   • room: thấy người chơi khác (WebSocket /ws) · db: lưu nhân vật, bảng vàng, lịch thi
   • user: mã người chơi, chủ game (tài khoản trong "admins" của config.json)
   Máy chủ tự chèn tệp này vào đầu index.html. Chạy trong Claude thì tệp tự tắt.
   ===================================================================== */
(function () {
  'use strict';
  if (window.claude && typeof window.claude.use === 'function') return;   // đang ở trong Claude: giữ nguyên

  const mkStore = get => ({ get(k) { try { return get().getItem(k); } catch (e) { return null; } }, set(k, v) { try { get().setItem(k, v); } catch (e) {} }, del(k) { try { get().removeItem(k); } catch (e) {} } });
  const LS = mkStore(() => localStorage), SS = mkStore(() => sessionStorage);
  const K_TOK = 'hkSrv.token', K_USER = 'hkSrv.user';
  const url = p => new URL(p, location.href).href;   // đường dẫn tương đối: chạy được cả khi game nằm trong thư mục con
  const $ = id => document.getElementById(id);
  const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
  const enc = new TextEncoder(), bytes = s => enc.encode(s).length;
  const jsonCopy = v => JSON.parse(JSON.stringify(v));
  const freeze = o => { if (o && typeof o === 'object' && !Object.isFrozen(o)) { Object.freeze(o); for (const k of Object.keys(o)) freeze(o[k]); } return o; };

  // ======================= PHIÊN ĐĂNG NHẬP =======================
  let token = LS.get(K_TOK), me = null, settled = false, authDone;
  const authP = new Promise(r => { authDone = r; });
  const settle = v => { if (!settled) { settled = true; authDone(v); } };
  // chưa có phiên máy chủ (hoặc phiên của người khác) → không cho game tự vào thẳng sau khi đổi bản đồ
  { const sess = SS.get('hk.sess'), last = LS.get(K_USER); if (sess && (!token || (last && sess !== last))) { SS.del('hk.sess'); SS.del('hk.auto'); } }

  async function api(p, body, tok) {
    const r = await fetch(url('api/' + p), {
      method: body ? 'POST' : 'GET', cache: 'no-store', credentials: 'omit',
      headers: Object.assign(body ? { 'Content-Type': 'application/json' } : {}, tok ? { Authorization: 'Bearer ' + tok } : {}),
      body: body ? JSON.stringify(body) : undefined
    });
    let j = null; try { j = await r.json(); } catch (e) {}
    if (!j) throw new Error('Máy chủ trả về lỗi ' + r.status);
    j.status = r.status; return j;
  }
  function setMe(u) { me = { uid: u.uid, name: u.name, admin: !!u.admin }; LS.set(K_USER, u.name); settle(me); connect(); }
  if (token) (function check(n) {
    api('me', null, token).then(j => {
      if (j.ok) return setMe(j);
      if (j.status === 401) { token = null; LS.del(K_TOK); return expired(); }
      throw new Error(j.message);
    }).catch(() => { if (n < 40) setTimeout(() => check(n + 1), Math.min(10000, 600 * Math.pow(1.6, n))); });
  })(0);
  // phiên hết hạn: đang ở cổng đăng nhập thì thôi (ô đăng nhập lo), đã vào game thì hỏi lại mật khẩu
  function expired() {
    const go = () => { const L = $('loginScr'); if ((L && !L.hidden) || me) return; overlay('Phiên đăng nhập máy chủ đã hết hạn. Nhập lại mật khẩu để tiếp tục lưu nhân vật lên máy chủ.'); };
    if (document.readyState === 'complete') setTimeout(go, 900); else addEventListener('load', () => setTimeout(go, 900));
  }

  // ======================= KẾT NỐI WEBSOCKET =======================
  let ws = null, wsOk = false, myPeer = null, rid = 0, tries = 0, dead = false, waitT = null;
  const pend = new Map();
  function connect() {
    if (ws || dead || !token) return;
    const u = new URL('ws', location.href); u.protocol = u.protocol === 'https:' ? 'wss:' : 'ws:'; u.search = ''; u.hash = '';
    let s; try { s = new WebSocket(u.href); } catch (e) { return retry(); }
    ws = s;
    s.onopen = () => { try { s.send(JSON.stringify({ t: 'auth', token, peer: myPeer })); } catch (e) {} };
    s.onmessage = ev => { let m; try { m = JSON.parse(ev.data); } catch (e) { return; } try { onMsg(m); } catch (e) { console.error('claude_shim', e); } };
    s.onclose = () => { if (ws !== s) return; ws = null; const was = wsOk; wsOk = false; if (was) down(); retry(); };
    s.onerror = () => {};
  }
  function retry() { if (dead || waitT) return; const d = Math.min(10000, 300 * Math.pow(1.7, tries++)) * (0.8 + Math.random() * 0.4); waitT = setTimeout(() => { waitT = null; connect(); }, d); }
  const kick = () => { if (!ws && waitT && !dead) { clearTimeout(waitT); waitT = null; tries = 0; connect(); } };
  addEventListener('online', kick);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });
  const raw = o => { if (wsOk && ws) { try { ws.send(JSON.stringify(o)); return true; } catch (e) {} } return false; };
  const dbErr = e => { const x = new Error((e && e.message) || 'Lỗi máy chủ'); x.code = (e && e.code) || 'unavailable'; x.name = 'DbError'; return x; };
  // yêu cầu chờ trả lời; mất kết nối thì gửi lại khi nối lại (set/update/delete ghi đè nên gửi lại an toàn)
  function req(o, ms, once) {
    return new Promise((res, rej) => {
      const id = ++rid; o.id = id;
      const p = { o, res, rej, once, t: setTimeout(() => { pend.delete(id); rej(dbErr({ code: 'unavailable', message: 'Máy chủ không phản hồi, thử lại sau.' })); }, ms || 20000) };
      pend.set(id, p); raw(o);
    });
  }
  function up() {
    for (const [id, p] of [...pend]) { if (p.once) { pend.delete(id); clearTimeout(p.t); p.rej(dbErr({ code: 'unavailable' })); } else raw(p.o); }
    for (const R of ROOMS.values()) rejoin(R);
    for (const S of SUBS.values()) S.open();
    for (const f of [...XHS]) { try { f({ t: 'xh', ev: 'up' }); } catch (e) { console.error('xh', e); } }   // nối lại: game gửi lại 'hello'
  }
  function down() { for (const R of ROOMS.values()) R.conn(false); }
  function onMsg(m) {
    switch (m.t) {
      case 'auth':
        if (!m.ok) {
          dead = true; wsOk = false; token = null; LS.del(K_TOK);
          for (const p of pend.values()) { clearTimeout(p.t); p.rej(dbErr({ code: 'unavailable', message: 'Phiên đăng nhập đã hết hạn.' })); }
          pend.clear(); overlay('Phiên đăng nhập máy chủ đã hết hạn. Nhập lại mật khẩu để tiếp tục.'); return;
        }
        wsOk = true; tries = 0; myPeer = m.peer; if (me) me.admin = !!m.admin; up(); return;
      case 'res': { const p = pend.get(m.id); if (!p) return; pend.delete(m.id); clearTimeout(p.t); if (m.ok) p.res(m.v); else p.rej(dbErr(m.e)); return; }
      case 'snap': case 'qsnap': { const S = SUBS.get(m.sid); if (S) S.data(m); return; }
      case 'pj': case 'pl': case 'pu': case 'msg': { const R = ROOMS.get(m.r); if (R) R.recv(m); return; }
      case 'xh': for (const f of [...XHS]) { try { f(m); } catch (e) { console.error('xh', e); } } return;
    }
  }

  // ======================= db =======================
  const SEG = /^[A-Za-z0-9_\-.~:@+]+$/, OPS = ['==', '!=', '<', '<=', '>', '>=', 'in', 'not-in', 'array-contains'];
  function chk(p, kind) {
    if (typeof p !== 'string' || !p) throw new TypeError('Đường dẫn phải là chuỗi khác rỗng');
    const s = p.split('/');
    if (s.length > 16 || bytes(p) > 1000) throw new TypeError('Đường dẫn quá dài: ' + p);
    for (const x of s) if (!x || x === '.' || x === '..' || bytes(x) > 200 || !SEG.test(x)) throw new TypeError('Đoạn đường dẫn không hợp lệ "' + x + '" trong ' + p);
    if (kind === 'doc' && s.length % 2) throw new TypeError('Tài liệu cần số đoạn chẵn (đang có ' + s.length + '): ' + p);
    if (kind === 'coll' && !(s.length % 2)) throw new TypeError('Bộ sưu tập cần số đoạn lẻ (đang có ' + s.length + '): ' + p);
    return s;
  }
  const META = Object.freeze({ fromCache: false, hasPendingWrites: false });
  function snapOf(id, exists, data) { const d = exists ? freeze(data) : undefined; return Object.freeze({ id, exists: !!exists, data: () => d, metadata: META }); }
  function qsnap(docs, changes) { docs = Object.freeze(docs); return Object.freeze({ docs, size: docs.length, empty: !docs.length, docChanges: () => changes, metadata: META, forEach: fn => docs.forEach(fn) }); }
  const newId = () => { const a = new Uint8Array(20); crypto.getRandomValues(a); let s = ''; for (const b of a) s += 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'[b % 62]; return s; };
  // bản lưu nhân vật vừa tải về: game gộp ngay sau đó → lúc này mới cho ô đăng nhập của game chạy
  let cloudAt = 0; const cloudQ = [];
  function cloudMark(path) { if (cloudAt || !/^data\/users\/[^/]+\/save$/.test(path)) return; cloudAt = Date.now(); setTimeout(() => cloudQ.splice(0).forEach(f => f()), 80); }
  function cloudReady(ms) { if (cloudAt && Date.now() - cloudAt >= 80) return Promise.resolve(); return new Promise(r => { cloudQ.push(r); setTimeout(r, ms); }); }
  // giữ riêng tài khoản của người đang đăng nhập trong bản lưu (máy dùng chung không đẩy tài khoản người khác lên)
  function ownSave(path, data) {
    if (!me || !/^data\/users\/[^/]+\/save$/.test(path) || !isObj(data) || !isObj(data.acc)) return data;
    const u = me.name;   // tài khoản trong game luôn trùng tên tài khoản máy chủ
    const out = Object.assign({}, data, { acc: data.acc[u] ? { [u]: data.acc[u] } : {} });
    if (isObj(data.chars)) { out.chars = {}; for (const k in data.chars) if (k.indexOf('hk.c.' + u + '.') === 0) out.chars[k] = data.chars[k]; }
    return out;
  }
  function docRef(path) {
    const s = chk(path, 'doc'), id = s[s.length - 1];
    return Object.freeze({
      id, path,
      get: () => req({ t: 'get', path }).then(v => { cloudMark(path); return snapOf(id, v.exists, v.data); }, e => { cloudMark(path); throw e; }),
      set: data => isObj(data) ? req({ t: 'set', path, data: ownSave(path, jsonCopy(data)) }).then(() => {}) : Promise.reject(dbErr({ code: 'invalid_argument', message: 'set() cần một đối tượng' })),
      update: data => isObj(data) ? req({ t: 'update', path, data: jsonCopy(data) }).then(() => {}) : Promise.reject(dbErr({ code: 'invalid_argument', message: 'update() cần một đối tượng' })),
      delete: () => req({ t: 'del', path }).then(() => {}),
      acquire: o => req({ t: 'acquire', path, holder: o && o.holder, ttl: o && o.ttlMs, data: o && isObj(o.data) ? jsonCopy(o.data) : undefined }),
      onSnapshot: (next, error) => subscribe({ path }, next, error, true),
      collection: p => collRef(path + '/' + p)
    });
  }
  function query(coll, q) {
    const make = q2 => query(coll, Object.assign({}, q, q2));
    return {
      where(f, op, v) { if (q.where.length >= 10) throw new TypeError('Tối đa 10 điều kiện where'); if (!OPS.includes(op)) throw new TypeError('Phép so sánh không hỗ trợ: ' + op); return make({ where: q.where.concat([[String(f), op, v === undefined ? null : jsonCopy(v)]]) }); },
      orderBy(f, dir) { if (q.order) throw new TypeError('Chỉ dùng được một orderBy'); return make({ order: [String(f), dir === 'desc' ? 'desc' : 'asc'] }); },
      limit(n) { n = Math.floor(n); if (!(n >= 1 && n <= 1000)) throw new TypeError('limit phải từ 1 đến 1000'); return make({ limit: n }); },
      get: () => req({ t: 'query', coll, q }).then(v => { const docs = v.docs.map(d => snapOf(d.id, true, d.data)); return qsnap(docs, docs.map((d, i) => ({ type: 'added', doc: d, oldIndex: -1, newIndex: i }))); }),
      onSnapshot: (next, error) => subscribe({ coll, q }, next, error, false)
    };
  }
  function collRef(path) {
    const s = chk(path, 'coll');
    return Object.freeze(Object.assign(query(path, { where: [], order: null, limit: null }), {
      path, id: s[s.length - 1],
      doc: id => docRef(path + '/' + (id == null ? newId() : id)),
      add: data => { const r = docRef(path + '/' + newId()); return r.set(data).then(() => r); }
    }));
  }
  // ---- theo dõi (onSnapshot) ----
  const SUBS = new Map(); let sidN = 0;
  function Sub(spec, next, error, isDoc) { this.sid = ++sidN; this.spec = spec; this.next = next; this.error = error; this.isDoc = isDoc; this.dead = false; this.prev = null; this.cache = new Map(); this.got = false; }
  Sub.prototype.open = function () {
    if (this.dead || !wsOk) return;
    req(Object.assign({ t: 'sub', sid: this.sid }, this.spec), 20000, true).catch(e => { if (e.code !== 'unavailable') this.kill(e); });
  };
  Sub.prototype.kill = function (e) {
    if (this.dead) return; this.dead = true; SUBS.delete(this.sid);
    if (typeof this.error === 'function') { try { this.error(e); } catch (x) { console.error(x); } } else console.warn('onSnapshot', e);
  };
  Sub.prototype.data = function (m) {
    if (this.dead) return;
    if (this.isDoc) {
      const js = m.exists ? JSON.stringify(m.data) : '';
      if (this.got && this.prev === js) return;
      this.got = true; this.prev = js;
      const s = this.spec.path.split('/');
      try { this.next(snapOf(s[s.length - 1], m.exists, m.data)); } catch (e) { console.error(e); }
      return;
    }
    const old = this.prev || [], oldIdx = new Map(old.map((d, i) => [d.id, i])), nc = new Map(), docs = [], ch = [];
    m.docs.forEach(d => { const js = JSON.stringify(d.data), c = this.cache.get(d.id), sn = c && c.js === js ? c.snap : snapOf(d.id, true, d.data); nc.set(d.id, { js, snap: sn }); docs.push(sn); });
    old.forEach((sn, i) => { if (!nc.has(sn.id)) ch.push({ type: 'removed', doc: sn, oldIndex: i, newIndex: -1 }); });
    docs.forEach((sn, i) => { if (!oldIdx.has(sn.id)) ch.push({ type: 'added', doc: sn, oldIndex: -1, newIndex: i }); else if (this.cache.get(sn.id).snap !== sn) ch.push({ type: 'modified', doc: sn, oldIndex: oldIdx.get(sn.id), newIndex: i }); });
    const moved = docs.some((sn, i) => old[i] !== sn) || docs.length !== old.length;
    this.cache = nc; this.prev = docs;
    if (this.got && !ch.length && !moved) return;
    this.got = true;
    try { this.next(qsnap(docs, ch)); } catch (e) { console.error(e); }
  };
  function subscribe(spec, next, error, isDoc) {
    if (typeof next !== 'function') throw new TypeError('onSnapshot cần một hàm');
    const S = new Sub(spec, next, error, isDoc); SUBS.set(S.sid, S); S.open();
    return () => { if (S.dead) return; S.dead = true; SUBS.delete(S.sid); raw({ t: 'unsub', sid: S.sid }); };
  }
  const DB = Object.freeze({ doc: docRef, collection: collRef });

  // ======================= room =======================
  const ROOMS = new Map(), NAMED = new Map();
  const roomErr = (code, message) => { const e = new Error(message || code); e.code = code; return e; };
  class Room {
    constructor(name) { this.name = name; this.peers = new Map(); this.pjs = new Map(); this.snap = Object.freeze([]); this.mine = {}; this.hs = []; this.topics = new Map(); this.ch = new Set(); this.joined = false; this.left = false; this.C = { j: new Map(), l: new Map(), u: new Map() }; this.timer = null; this.presT = null; this.waiters = []; this.selfKey = null; }
    mkPeer(r) { return Object.freeze({ peer: r.peer, by: r.by || null, isMe: !!(me && r.by && r.by === me.uid), sameTab: r.peer === myPeer, kind: 'viewer', guest: false, presence: freeze(Object.assign({}, r.presence || {})), updatedAt: Date.now() }); }
    selfPeer() { return this.mkPeer({ peer: myPeer, by: me && me.uid, presence: this.mine }); }
    mark(k, p) {
      const C = this.C, id = p.peer;
      if (k === 'j') { if (C.l.has(id)) { C.l.delete(id); C.u.set(id, p); } else C.j.set(id, p); }
      else if (k === 'u') { if (C.j.has(id)) C.j.set(id, p); else C.u.set(id, p); }
      else { if (C.j.has(id)) C.j.delete(id); else { C.u.delete(id); C.l.set(id, p); } }
      this.soon();
    }
    soon() { if (!this.timer) this.timer = setTimeout(() => this.deliver(), 16); }
    deliver() {
      this.timer = null; if (this.left) return;
      const C = this.C, j = [...C.j.values()], l = [...C.l.values()], u = [...C.u.values()]; C.j.clear(); C.l.clear(); C.u.clear();
      const changed = j.length + l.length + u.length > 0;
      if (changed) this.snap = Object.freeze([...this.peers.values()]);
      const E = Object.freeze([]), ch = Object.freeze({ peers: this.snap, joined: Object.freeze(j), left: Object.freeze(l), updated: Object.freeze(u) });
      for (const h of this.hs.slice()) {
        if (h.dead) continue;
        let c = null;
        if (!h.primed) { if (!this.joined) continue; h.primed = true; c = Object.freeze({ peers: this.snap, joined: this.snap, left: E, updated: E }); }   // lần đầu: cả phòng là "joined", có cả mình
        else if (changed) c = ch;
        if (c) { try { h.fn(c); } catch (e) { console.error(e); } }
      }
    }
    joinedWith(list) {
      this.joined = true; const seen = new Set([myPeer]);
      for (const r of list || []) {
        if (r.peer === myPeer) continue; seen.add(r.peer);
        const js = JSON.stringify(r.presence || {}), had = this.peers.has(r.peer);
        if (had && this.pjs.get(r.peer) === js) continue;
        const p = this.mkPeer(r); this.peers.set(r.peer, p); this.pjs.set(r.peer, js); this.mark(had ? 'u' : 'j', p);
      }
      for (const [k, p] of [...this.peers]) if (!seen.has(k)) { this.peers.delete(k); this.pjs.delete(k); this.mark('l', p); }
      const had = this.peers.has(myPeer), sp = this.selfPeer(); this.peers.set(myPeer, sp); this.selfKey = myPeer; this.mark(had ? 'u' : 'j', sp);
      if (JSON.stringify(this.mine) !== this.joinJs) raw({ t: 'pres', r: this.name, v: this.mine });   // trạng thái đặt trong lúc đang vào phòng: gửi bù
      this.conn(true); this.waiters.splice(0).forEach(f => f());
    }
    conn(v) { if (!v) this.joined = false; for (const f of [...this.ch]) { try { f(v); } catch (e) { console.error(e); } } }
    fail(e) { for (const h of this.hs) if (!h.dead && typeof h.err === 'function') { h.dead = true; try { h.err({ code: e.code || 'upstream_error', message: e.message }); } catch (x) { console.error(x); } } }
    recv(m) {
      if (this.left) return;
      if (m.t === 'pj') { const r = m.p; if (!r || r.peer === myPeer) return; const had = this.peers.has(r.peer), p = this.mkPeer(r); this.peers.set(r.peer, p); this.pjs.set(r.peer, JSON.stringify(r.presence || {})); this.mark(had ? 'u' : 'j', p); return; }
      if (m.t === 'pl') { const p = this.peers.get(m.peer); if (!p || m.peer === myPeer) return; this.peers.delete(m.peer); this.pjs.delete(m.peer); this.mark('l', p); return; }
      if (m.t === 'pu') {
        for (const [peer, pres, by] of m.l || []) {
          if (peer === myPeer) continue;
          const js = JSON.stringify(pres || {}), old = this.peers.get(peer);
          if (old && this.pjs.get(peer) === js) continue;
          const p = this.mkPeer({ peer, by: by || (old && old.by), presence: pres }); this.peers.set(peer, p); this.pjs.set(peer, js); this.mark(old ? 'u' : 'j', p);
        }
        return;
      }
      if (m.t === 'msg') {
        const hs = this.topics.get(m.topic); if (!hs || !hs.size) return;
        const msg = Object.freeze({ peer: m.peer, by: m.by || null, isMe: !!(me && m.by === me.uid), sameTab: m.peer === myPeer, kind: 'viewer', guest: false, topic: m.topic, data: freeze(m.data) });
        for (const f of [...hs]) { try { f(msg); } catch (e) { console.error(e); } }
      }
    }
    presence(patch) {
      if (!isObj(patch)) return Promise.reject(roomErr('invalid_argument', 'presence() cần một đối tượng'));
      const next = Object.assign({}, this.mine);
      for (const k of Object.keys(patch)) { if (patch[k] === null) delete next[k]; else next[k] = patch[k]; }
      let js; try { js = JSON.stringify(next); } catch (e) { return Promise.reject(roomErr('invalid_argument', 'presence không chuyển được sang JSON')); }
      if (bytes(js) > 4096) return Promise.reject(roomErr('invalid_argument', 'presence vượt 4 KiB'));
      this.mine = JSON.parse(js);
      if (this.joined && myPeer) { const sp = this.selfPeer(); this.peers.set(myPeer, sp); this.mark('u', sp); }
      if (!this.presT) this.presT = setTimeout(() => { this.presT = null; if (this.joined) raw({ t: 'pres', r: this.name, v: this.mine }); }, 30);
      return Promise.resolve();
    }
    onPeers(fn, err) {
      if (typeof fn !== 'function') throw new TypeError('onPeers cần một hàm');
      const h = { fn, err, primed: false, dead: false }; this.hs.push(h); if (this.joined) this.soon();
      return () => { h.dead = true; this.hs = this.hs.filter(x => x !== h); };
    }
  }
  function rejoin(R) {
    if (R.left || !wsOk) return;
    R.joinJs = JSON.stringify(R.mine);
    req({ t: 'join', r: R.name, v: R.mine }, 15000, true).then(v => { if (!R.left) R.joinedWith(v && v.peers); }, e => { if (e.code !== 'unavailable') R.fail(e); });
  }
  function roomApi(R) {
    return {
      emit: (topic, data) => {
        if (typeof topic !== 'string' || !/^[A-Za-z0-9_.:-]{1,64}$/.test(topic)) return Promise.reject(roomErr('invalid_argument', 'Chủ đề không hợp lệ'));
        let d = null; try { d = data === undefined ? null : jsonCopy(data); } catch (e) { return Promise.reject(roomErr('invalid_argument', 'Dữ liệu không chuyển được sang JSON')); }
        if (bytes(JSON.stringify(d)) > 4096) return Promise.reject(roomErr('invalid_argument', 'Dữ liệu vượt 4 KiB'));
        if (R.joined) raw({ t: 'emit', r: R.name, topic, data: d });   // mất kết nối: bỏ (không xếp hàng), như bản trên Claude
        return Promise.resolve();
      },
      on: (topic, fn) => { if (typeof fn !== 'function') throw new TypeError('handler phải là hàm'); let s = R.topics.get(topic); if (!s) R.topics.set(topic, s = new Set()); s.add(fn); return () => { s.delete(fn); }; },
      presence: patch => R.presence(patch),
      peers: () => R.snap,
      onPeers: (fn, err) => R.onPeers(fn, err),
      connected: () => wsOk && R.joined,
      onConnection: fn => { if (typeof fn !== 'function') throw new TypeError('handler phải là hàm'); R.ch.add(fn); return () => { R.ch.delete(fn); }; }
    };
  }
  let LOBBY = null;
  function lobby() {
    if (LOBBY) return LOBBY;
    const R = new Room(''); ROOMS.set('', R); rejoin(R);
    return LOBBY = Object.freeze(Object.assign(roomApi(R), {
      join: name => joinNamed(name),
      sendToClaudeSession: () => Promise.reject(roomErr('capability_disabled', 'Không có trên máy chủ riêng')),
      canSendToClaudeSession: () => Promise.resolve('unsupported')
    }));
  }
  function joinNamed(name) {
    if (typeof name !== 'string' || !/^[a-z0-9_.-]{1,64}$/.test(name)) return Promise.reject(roomErr('invalid_argument', 'Tên phòng không hợp lệ: ' + name));
    const had = NAMED.get(name); if (had) return had.p;
    const R = new Room(name); ROOMS.set(name, R);
    const api = Object.freeze(Object.assign(roomApi(R), {
      name,
      leave: () => { if (!R.left) { R.left = true; ROOMS.delete(name); NAMED.delete(name); raw({ t: 'leave', r: name }); R.hs = []; R.topics.clear(); R.ch.clear(); } return Promise.resolve(); }
    }));
    const p = new Promise(res => { R.waiters.push(() => res(api)); setTimeout(() => res(api), 4000); });
    NAMED.set(name, { api, p }); rejoin(R); return p;
  }

  // ======================= user =======================
  const COLORS = ['#c0392b', '#d35400', '#b7950b', '#27ae60', '#16a085', '#2980b9', '#8e44ad', '#a04000'];
  const color = id => { let h = 0; for (const c of String(id || '')) h = (h * 31 + c.charCodeAt(0)) | 0; return COLORS[Math.abs(h) % COLORS.length]; };
  const USER = Object.freeze({
    id: () => Promise.resolve(me ? me.uid : null),
    me: () => Promise.resolve(Object.freeze({ id: me ? me.uid : null, name: me ? me.name : '', avatarUrl: '', color: color(me && me.uid), email: null, isOwner: !!(me && me.admin), canEdit: !!(me && me.admin) })),
    isOwner: () => Promise.resolve(!!(me && me.admin)),
    canEdit: () => Promise.resolve(!!(me && me.admin)),
    can: c => Promise.resolve(c === 'data.write' ? !!me : !!(me && me.admin)),
    name: () => Promise.resolve(me ? me.name : ''),
    avatarUrl: () => Promise.resolve(null),
    email: () => Promise.resolve(null),
    profiles: ids => {
      ids = typeof ids === 'string' ? [ids] : Array.from(ids || []).filter(x => typeof x === 'string');
      if (!ids.length) return Promise.resolve({});
      return req({ t: 'profiles', ids }).catch(() => ({})).then(v => { const o = {}; for (const id of ids) { const p = v && v[id]; o[id] = Object.freeze({ id, name: p ? p.name : '', avatarUrl: '', color: color(id), email: null, isMe: !!(me && id === me.uid), guest: false }); } return o; });
    },
    search: () => Promise.resolve([])
  });

  // ======================= window.claude =======================
  // ======================= xh — xã hội (bản 395, chỉ có trên máy chủ riêng, artifact không có) =======================
  // call(op, args) → Promise kết quả; on(fn) nhận sự kiện máy chủ đẩy {ev, …} (ev 'up' = vừa nối lại, cần gửi lại 'hello'); trả về hàm huỷ
  const XHS = new Set();
  const XH = Object.freeze({
    call: (op, a) => req({ t: 'xh', op: String(op), a: a || {} }, 15000, true),
    on: fn => { XHS.add(fn); return () => XHS.delete(fn); },
    ready: () => wsOk
  });
  const NS = { db: () => DB, user: () => USER, room: () => lobby(), xh: () => XH };
  const use = name => NS[name] ? authP.then(m => (m ? NS[name]() : null)) : Promise.resolve(null);
  try { Object.defineProperty(window, 'claude', { value: Object.freeze({ use }), configurable: true }); } catch (e) { window.claude = { use }; }

  // ======================= Ô ĐĂNG NHẬP CỦA GAME = ĐĂNG NHẬP MÁY CHỦ =======================
  let passing = false, busy = false;
  const setNote = (t, ok) => { const n = $('lgNote'); if (n) { n.textContent = t; n.style.color = ok ? '#a8e8b0' : ''; } };
  function pass(f) { passing = true; try { f.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })); } finally { passing = false; } }
  document.addEventListener('submit', e => {
    const f = e.target; if (!f || f.id !== 'loginF' || passing) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (!busy) doLogin(f);
  }, true);
  async function doLogin(f) {
    const U = $('lgU'), P = $('lgP'), E = $('lgE'), B = $('lgOk');
    const u = String((U && U.value) || '').trim().toLowerCase(), p = String((P && P.value) || '');
    if (!/^[a-z0-9_]{3,20}$/.test(u) || p.length < 3) return pass(f);   // sai định dạng: để game tự báo
    busy = true; const label = B ? B.textContent : '';
    if (B) { B.disabled = true; B.textContent = 'Đang kết nối máy chủ…'; } if (E) E.textContent = '';
    try {
      let r;
      try { r = await api('login', { u, p }); }
      catch (err) { if (!settled) settle(null); setNote('Không kết nối được máy chủ · đang lưu trên trình duyệt này.'); return pass(f); }   // chơi tạm trên máy này
      if (!r.ok) { if (E) E.textContent = r.message || 'Đăng nhập máy chủ không thành công.'; return; }
      if ((me && me.uid !== r.uid) || (settled && !me)) return switchTo(r, u);
      token = r.token; LS.set(K_TOK, token); dead = false;
      if (!me) setMe(r); else { me.admin = !!r.admin; LS.set(K_USER, r.name); connect(); }
      if (B) B.textContent = 'Đang tải dữ liệu…';
      await cloudReady(7000);
      if (B) { B.disabled = false; B.textContent = label || 'Đăng nhập'; }
      pass(f);
      if (r.created) setNote('Đã tạo tài khoản trên máy chủ · nhân vật lưu theo tài khoản này.', true);
      if (E && /Sai mật khẩu/.test(E.textContent)) fixLocalPw(u, p);   // máy này còn mật khẩu cũ của tài khoản
    } finally { busy = false; if (B) { B.disabled = false; if (/^Đang /.test(B.textContent)) B.textContent = label || 'Đăng nhập'; } }
  }
  function switchTo(r, u) {
    LS.set(K_TOK, r.token); LS.set(K_USER, r.name); LS.set('hk.lastAcc', u);
    SS.del('hk.sess'); SS.del('hk.auto'); SS.set('hkSrv.msg', 'Đã đăng nhập máy chủ bằng tài khoản ' + r.name + ' — nhập lại mật khẩu để vào làng.');
    location.reload();
  }
  // giống hàm băm mật khẩu của game (game.js) để cập nhật bản lưu trên máy khi mật khẩu máy chủ đã đổi
  function gameHash(s) { let h = 2166136261; for (const ch of 'hkdv:' + s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return (h >>> 0).toString(36); }
  function fixLocalPw(u, p) {
    let acc; try { acc = JSON.parse(LS.get('hk.acc') || '{}'); } catch (e) { return; }
    if (!isObj(acc) || !acc[u]) return;
    acc[u].pw = gameHash(p); LS.set('hk.acc', JSON.stringify(acc)); LS.set('hk.accT', String(Date.now())); SS.set('hk.sess', u);
    const E = $('lgE'); if (E) { E.textContent = 'Mật khẩu trên máy này đã được cập nhật theo máy chủ, đang vào lại…'; E.style.color = '#a8e8b0'; }
    setTimeout(() => location.reload(), 700);
  }
  // nhắn sau khi tải lại (đổi tài khoản)
  (function msgLater(n) {
    const t = SS.get('hkSrv.msg'); if (!t) return;
    const L = $('loginScr'), E = $('lgE');
    if (L && !L.hidden && E) { E.textContent = t; SS.del('hkSrv.msg'); return; }
    if (n < 80) setTimeout(() => msgLater(n + 1), 250);
  })(0);
  // Đăng xuất trong game → đăng xuất cả máy chủ (máy dùng chung không giữ phiên người trước)
  document.addEventListener('click', e => {
    const b = e.target && e.target.closest ? e.target.closest('#selOut, #setOut') : null; if (!b) return;
    setTimeout(() => {
      try { if (window.HK && HK.net && HK.net.flush) HK.net.flush(); } catch (_) {}   // đẩy nốt bản lưu trước khi rời
      const t = token; token = null; LS.del(K_TOK); dead = true;
      if (t) fetch(url('api/logout'), { method: 'POST', headers: { Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' }, body: '{}', keepalive: true, credentials: 'omit' }).catch(() => {});
      if (b.id === 'selOut') setTimeout(() => location.reload(), 300);
    }, 0);
  }, true);

  // ======================= HỘP ĐĂNG NHẬP LẠI (phiên hết hạn khi đang chơi) =======================
  function overlay(msg) {
    if ($('hkSrvBox') || !document.body) return;
    const box = document.createElement('div'); box.id = 'hkSrvBox';
    box.style.cssText = 'position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;background:rgba(10,5,3,.66);font:15px/1.45 "Be Vietnam Pro",system-ui,sans-serif;padding:16px;box-sizing:border-box';
    box.innerHTML = '<form style="width:min(380px,100%);box-sizing:border-box;padding:18px 18px 16px;border-radius:10px;background:linear-gradient(180deg,#4a1e10,#2a0f0b);box-shadow:inset 0 0 0 2px #c8923a,0 20px 60px rgba(0,0,0,.6);color:#f1e6cc">'
      + '<div style="font:800 20px/1.2 \'Noto Serif Display\',Georgia,serif;color:#ffe2a0;margin-bottom:6px">Đăng nhập máy chủ</div>'
      + '<div data-m style="font-size:13.5px;color:#e8d2a6;margin-bottom:12px"></div>'
      + '<label style="display:block;font-size:13px;color:#bfae8c">Tài khoản</label><input data-u maxlength="20" autocomplete="username" style="width:100%;box-sizing:border-box;margin:3px 0 9px;padding:9px 10px;border-radius:6px;border:1px solid #8a6a3a;background:#1a0c08;color:#f1e6cc;font:inherit">'
      + '<label style="display:block;font-size:13px;color:#bfae8c">Mật khẩu</label><input data-p type="password" maxlength="128" autocomplete="current-password" style="width:100%;box-sizing:border-box;margin:3px 0 6px;padding:9px 10px;border-radius:6px;border:1px solid #8a6a3a;background:#1a0c08;color:#f1e6cc;font:inherit">'
      + '<div data-e style="min-height:20px;font-size:13px;color:#ff9a7a;margin-bottom:6px"></div>'
      + '<div style="display:flex;gap:8px;flex-wrap:wrap"><button data-ok type="submit" style="flex:1;min-width:120px;padding:10px;border:0;border-radius:6px;background:linear-gradient(180deg,#d0402a,#a3261a);color:#fff3d8;font:700 15px/1 inherit;cursor:pointer">Đăng nhập</button>'
      + '<button data-skip type="button" style="padding:10px 12px;border:1px solid #8a6a3a;border-radius:6px;background:transparent;color:#e8d2a6;font:inherit;cursor:pointer">Chơi tiếp, không lưu lên máy chủ</button></div></form>';
    document.body.appendChild(box);
    const q = s => box.querySelector('[data-' + s + ']'), F = box.firstChild;
    q('m').textContent = msg; q('u').value = LS.get(K_USER) || LS.get('hk.lastAcc') || '';
    setTimeout(() => (q('u').value ? q('p') : q('u')).focus(), 30);
    q('skip').onclick = () => { if (!settled) settle(null); box.remove(); };
    F.onsubmit = async e => {
      e.preventDefault(); const u = q('u').value.trim().toLowerCase(), p = q('p').value, E = q('e'), B = q('ok');
      if (!/^[a-z0-9_]{3,20}$/.test(u)) { E.textContent = 'Tài khoản dài 3–20 ký tự, chỉ gồm chữ không dấu, số và dấu gạch dưới.'; return; }
      B.disabled = true; B.textContent = 'Đang kết nối…'; E.textContent = '';
      try {
        const r = await api('login', { u, p });
        if (!r.ok) { E.textContent = r.message || 'Không đăng nhập được.'; return; }
        if ((me && me.uid !== r.uid) || (settled && !me)) return switchTo(r, u);
        token = r.token; LS.set(K_TOK, token); dead = false;
        if (!me) setMe(r); else { me.admin = !!r.admin; connect(); }
        box.remove();
      } catch (err) { E.textContent = 'Không kết nối được máy chủ, thử lại sau.'; }
      finally { B.disabled = false; B.textContent = 'Đăng nhập'; }
    };
  }

  // ======================= ĐỔI CHỮ "tài khoản Claude" TRONG GAME =======================
  const REP = [[/tài khoản Claude của bạn/g, 'tài khoản của bạn'], [/Chưa đăng nhập Claude/g, 'Chưa đăng nhập máy chủ'], [/đã đăng nhập Claude/g, 'đã đăng nhập'], [/tài khoản Claude/g, 'tài khoản máy chủ']];
  function fixNode(n) {
    if (n.nodeType === 3) { if (n.nodeValue.indexOf('Claude') < 0) return; let v = n.nodeValue; for (const [a, b] of REP) v = v.replace(a, b); if (v !== n.nodeValue) n.nodeValue = v; }
    else if (n.nodeType === 1 && n.textContent.indexOf('Claude') >= 0) { const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT); let t; while ((t = w.nextNode())) fixNode(t); }
  }
  (function watch() {
    if (!document.body) return setTimeout(watch, 30);
    new MutationObserver(ms => { for (const m of ms) for (const a of m.addedNodes) fixNode(a); }).observe(document.body, { childList: true, subtree: true });
  })();

  // để dò lỗi trong bảng điều khiển trình duyệt: HKDV_SERVER.status()
  window.HKDV_SERVER = Object.freeze({ status: () => ({ user: me && me.name, uid: me && me.uid, admin: !!(me && me.admin), connected: wsOk, peer: myPeer, rooms: [...ROOMS.keys()], pending: pend.size, subs: SUBS.size }) });
})();
