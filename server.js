#!/usr/bin/env node
/* =====================================================================
   Hào Kiệt Đại Việt — MÁY CHỦ TỰ LƯU TRỮ (một tệp, không cần cài thư viện)
   Yêu cầu: Node.js 22.13 trở lên (khuyên dùng Node 24 LTS) — có sẵn SQLite.

   • Phát tệp game trong thư mục public/ (Range cho gói .wasm, ETag, nén br/gzip)
   • Tự chèn client/claude_shim.js vào index.html → game dùng máy chủ này thay cho Claude
   • /api/login  : đăng nhập, lần đầu tự tạo tài khoản (mật khẩu băm scrypt)
     /api/me     : kiểm tra phiên      /api/logout : đăng xuất      /api/health : tình trạng
   • WebSocket /ws: phòng trực tuyến (thấy người chơi khác, khoa thi, chiến trường)
                    + cơ sở dữ liệu (lưu nhân vật, bảng vàng, lịch thi) có quyền theo người
   • Lệnh quản trị: node server.js help
   ===================================================================== */
'use strict';

// SQLite của Node còn gắn nhãn "thử nghiệm": ẩn đúng cảnh báo đó, cảnh báo khác vẫn hiện
{
  const ew = process.emitWarning;
  process.emitWarning = function (w, ...a) {
    const t = a[0] && (typeof a[0] === 'string' ? a[0] : a[0].type);
    if (t === 'ExperimentalWarning' && /sqlite/i.test(String((w && w.message) || w))) return;
    return ew.call(this, w, ...a);
  };
}

const http = require('http'), fs = require('fs'), fsp = fs.promises, path = require('path'), crypto = require('crypto'), zlib = require('zlib');

// ======================= CẤU HÌNH =======================
const ROOT = __dirname;
const DEF = {
  port: 8080,                 // cổng chạy (đặt sau nginx thì để 8080, mở thẳng ra ngoài thì 80)
  host: '0.0.0.0',            // '127.0.0.1' nếu chỉ cho nginx trên cùng máy truy cập
  publicDir: 'public',        // thư mục chứa game (index.html, game.js, assets/…)
  dataDir: 'data',            // nơi lưu cơ sở dữ liệu hkdv.sqlite
  admins: [],                 // tên tài khoản chủ game (thấy công cụ GM, mở kỳ thi thử chung…)
  allowRegister: true,        // cho người lạ tự tạo tài khoản ở lần đăng nhập đầu
  minPassword: 6,             // độ dài mật khẩu tối thiểu khi tạo tài khoản mới
  registerPerHour: 10,        // số tài khoản mới tối đa mỗi giờ từ một địa chỉ IP
  sessionDays: 30,            // phiên đăng nhập giữ bao nhiêu ngày
  trustProxy: false,          // true khi chạy sau nginx / Cloudflare (lấy IP thật của người chơi)
  maxDocKB: 512,              // giới hạn mỗi tài liệu (bản lưu nhân vật của game < 240 KB)
  maxMessageKB: 2048,         // giới hạn mỗi gói tin WebSocket
  cacheSeconds: 0,            // giữ ảnh / gói mẫu trong bộ nhớ trình duyệt bao lâu (0 = luôn hỏi lại, an toàn khi cập nhật)
  allowEmit: 'user',          // ai được gửi sự kiện phòng: 'user' (mọi người đã đăng nhập) | 'admin'
  origins: [],                // để trống = cho mọi trang; hoặc ['https://tengame.vn'] để chỉ cho tên miền của bạn
  accessLog: false,           // ghi từng yêu cầu ra màn hình (để dò lỗi)
  localThree: true,           // dùng three.js có sẵn trong client/vendor thay vì tải từ cdnjs (chạy được cả mạng nội bộ)
  lobbyByMap: true,           // phòng chung chỉ gửi vị trí của người cùng bản đồ (đỡ băng thông khi đông người)
  wsDeflate: true,            // nén gói tin WebSocket (trình duyệt tự giải nén)
  // quyền đọc / ghi cơ sở dữ liệu (giống khai báo của bản trên Claude)
  // mức: 'user' = đã đăng nhập, 'admin' = chủ game, 'none' = không ai; {self} = mã của chính người đó
  // riêng data/users/<mã người>/… luôn là của riêng người đó (không đổi được)
  rules: [
    { path: 'bangvang', read: 'user', write: 'admin' },
    { path: 'bangvang/{self}', write: 'user' },
    { path: 'khoathi', read: 'user', write: 'admin' }
  ],
  defaultRule: { read: 'user', write: 'user' }
};
function loadConfig() {
  const f = process.env.HKDV_CONFIG || path.join(ROOT, 'config.json');
  let c = {};
  if (fs.existsSync(f)) {
    try { c = JSON.parse(fs.readFileSync(f, 'utf8')); }
    catch (e) { console.error('Lỗi đọc ' + f + ': ' + e.message + '\n(Tệp cấu hình phải là JSON hợp lệ: dùng dấu " cho chữ, không để dấu phẩy thừa ở cuối.)'); process.exit(1); }
  }
  const C = Object.assign({}, DEF, c);
  if (process.env.PORT) C.port = +process.env.PORT;
  if (process.env.HOST) C.host = process.env.HOST;
  if (process.env.HKDV_ADMINS) C.admins = process.env.HKDV_ADMINS.split(',').map(s => s.trim()).filter(Boolean);
  C.admins = (C.admins || []).map(s => String(s).toLowerCase());
  C.rules = (C.rules || []).map(r => Object.assign({}, r, { s: String(r.path).split('/').filter(Boolean) }));
  C._file = fs.existsSync(f) ? f : null;
  return C;
}
const CFG = loadConfig();
const PUB = path.resolve(ROOT, CFG.publicDir), DATA = path.resolve(ROOT, CFG.dataDir);
const INDEX = path.join(PUB, 'index.html'), SHIM = path.join(ROOT, 'client', 'claude_shim.js'), VENDOR = path.join(ROOT, 'client', 'vendor');
const THREE_CDN = /https:\/\/cdnjs\.cloudflare\.com\/ajax\/libs\/three\.js\/r128\/three\.min\.js/g;
const MAXDOC = CFG.maxDocKB * 1024, MAXMSG = CFG.maxMessageKB * 1024, PRES_MAX = 4096, EMIT_MAX = 4096;
const log = (...a) => console.log(new Date().toISOString().slice(0, 19).replace('T', ' '), ...a);

// ======================= CƠ SỞ DỮ LIỆU (SQLite có sẵn trong Node) =======================
let DatabaseSync;
try { ({ DatabaseSync } = require('node:sqlite')); }
catch (e) {
  console.error('Máy chủ cần Node.js 22.13 trở lên (khuyên dùng Node 24 LTS). Bản đang chạy: ' + process.version + '\nXem mục "Cài Node.js" trong HUONG_DAN.md.');
  process.exit(1);
}
fs.mkdirSync(DATA, { recursive: true });
const db = new DatabaseSync(path.join(DATA, 'hkdv.sqlite'));
db.exec(`PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL; PRAGMA busy_timeout = 5000;
CREATE TABLE IF NOT EXISTS docs (path TEXT PRIMARY KEY, coll TEXT NOT NULL, data TEXT NOT NULL, ts INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS docs_coll ON docs(coll);
CREATE TABLE IF NOT EXISTS users (name TEXT PRIMARY KEY, uid TEXT UNIQUE NOT NULL, salt TEXT NOT NULL, hash TEXT NOT NULL,
  admin INTEGER NOT NULL DEFAULT 0, banned INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL, last INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS sessions (th TEXT PRIMARY KEY, uid TEXT NOT NULL, exp INTEGER NOT NULL, ip TEXT);
CREATE INDEX IF NOT EXISTS sessions_uid ON sessions(uid);`);
const Q = {
  docGet: db.prepare('SELECT data, ts FROM docs WHERE path = ?'),
  docSet: db.prepare('INSERT INTO docs(path, coll, data, ts) VALUES(?, ?, ?, ?) ON CONFLICT(path) DO UPDATE SET data = excluded.data, ts = excluded.ts'),
  docDel: db.prepare('DELETE FROM docs WHERE path = ?'),
  docColl: db.prepare('SELECT path, data FROM docs WHERE coll = ?'),
  docCount: db.prepare('SELECT COUNT(*) AS n FROM docs'),
  userGet: db.prepare('SELECT * FROM users WHERE name = ?'),
  userByUid: db.prepare('SELECT * FROM users WHERE uid = ?'),
  userAdd: db.prepare('INSERT INTO users(name, uid, salt, hash, admin, banned, created, last) VALUES(?, ?, ?, ?, 0, 0, ?, ?)'),
  userPw: db.prepare('UPDATE users SET salt = ?, hash = ? WHERE name = ?'),
  userLast: db.prepare('UPDATE users SET last = ? WHERE uid = ?'),
  userAdmin: db.prepare('UPDATE users SET admin = ? WHERE name = ?'),
  userBan: db.prepare('UPDATE users SET banned = ? WHERE name = ?'),
  userList: db.prepare('SELECT name, uid, admin, banned, created, last FROM users ORDER BY created'),
  userCount: db.prepare('SELECT COUNT(*) AS n FROM users'),
  sesAdd: db.prepare('INSERT INTO sessions(th, uid, exp, ip) VALUES(?, ?, ?, ?)'),
  sesGet: db.prepare('SELECT uid, exp FROM sessions WHERE th = ?'),
  sesTouch: db.prepare('UPDATE sessions SET exp = ? WHERE th = ?'),
  sesDel: db.prepare('DELETE FROM sessions WHERE th = ?'),
  sesDelUid: db.prepare('DELETE FROM sessions WHERE uid = ?'),
  sesGc: db.prepare('DELETE FROM sessions WHERE exp < ?')
};

// ======================= TÀI KHOẢN, MẬT KHẨU, PHIÊN =======================
const NAME_RE = /^[a-z0-9_]{3,20}$/;
const scrypt = (p, salt) => new Promise((ok, no) => crypto.scrypt(p, salt, 32, { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }, (e, k) => e ? no(e) : ok(k)));
async function hashPw(p) { const salt = crypto.randomBytes(16).toString('base64'); return { salt, hash: (await scrypt(p, salt)).toString('base64') }; }
async function checkPw(p, u) { const k = await scrypt(p, u.salt), h = Buffer.from(u.hash, 'base64'); return h.length === k.length && crypto.timingSafeEqual(h, k); }
const sha = s => crypto.createHash('sha256').update(s).digest('base64url');
const newUid = () => 'u' + crypto.randomBytes(9).toString('base64url');
const isAdmin = u => !!u.admin || CFG.admins.includes(u.name);
const pubUser = u => ({ uid: u.uid, name: u.name, admin: isAdmin(u) });
const SES_MS = () => CFG.sessionDays * 864e5;
function newSession(uid, ip) { const tok = crypto.randomBytes(32).toString('base64url'); Q.sesAdd.run(sha(tok), uid, Date.now() + SES_MS(), String(ip || '').slice(0, 64)); return tok; }
function authToken(tok) {
  if (typeof tok !== 'string' || tok.length < 20 || tok.length > 120) return null;
  const th = sha(tok), s = Q.sesGet.get(th), now = Date.now();
  if (!s) return null;
  if (s.exp < now) { Q.sesDel.run(th); return null; }
  const u = Q.userByUid.get(s.uid); if (!u || u.banned) return null;
  if (s.exp - now < SES_MS() - 864e5) Q.sesTouch.run(now + SES_MS(), th);   // gia hạn phiên (tối đa một lần mỗi ngày)
  return pubUser(u);
}
// giới hạn số lần thử (chống dò mật khẩu, chống tạo tài khoản ồ ạt)
const RL = new Map();
function hit(key, winMs) { const now = Date.now(); let r = RL.get(key); if (!r || now - r.t0 > winMs) { r = { n: 0, t0: now, w: winMs }; RL.set(key, r); } r.n++; return r.n; }
function count(key) { const r = RL.get(key); return r && Date.now() - r.t0 <= r.w ? r.n : 0; }
setInterval(() => { const now = Date.now(); for (const [k, r] of RL) if (now - r.t0 > r.w) RL.delete(k); try { Q.sesGc.run(now); } catch (e) {} }, 300e3).unref();

// ======================= TIỆN ÍCH HTTP =======================
function clientIp(req) {
  if (CFG.trustProxy) {
    const cf = req.headers['cf-connecting-ip']; if (cf) return String(cf);
    const x = req.headers['x-forwarded-for']; if (x) return String(x).split(',')[0].trim();
    const r = req.headers['x-real-ip']; if (r) return String(r);
  }
  return req.socket.remoteAddress || '';
}
const bearer = req => { const m = /^Bearer\s+(\S+)$/i.exec(req.headers.authorization || ''); return m ? m[1] : null; };
function readJson(req, limit) {
  return new Promise((ok, no) => {
    let n = 0; const parts = [];
    req.on('data', d => { n += d.length; if (n > limit) { no(new Error('too big')); req.destroy(); } else parts.push(d); });
    req.on('end', () => { try { const s = Buffer.concat(parts).toString('utf8'); ok(s ? JSON.parse(s) : {}); } catch (e) { no(e); } });
    req.on('error', no);
  });
}
function sendJson(res, code, obj) {
  const b = Buffer.from(JSON.stringify(obj));
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Content-Length': b.length, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  res.end(b);
}

// ======================= API ĐĂNG NHẬP =======================
async function api(req, res, url) {
  const ip = clientIp(req), p = url.pathname.slice(5);
  const fail = (code, c, m) => sendJson(res, code, { ok: false, code: c, message: m });
  if (p === 'health') return sendJson(res, 200, { ok: true, up: Math.round(process.uptime()), online: ONLINE(), users: Q.userCount.get().n });
  if (p === 'me') { const u = authToken(bearer(req)); return u ? sendJson(res, 200, Object.assign({ ok: true }, u)) : fail(401, 'unauthenticated', 'Phiên đăng nhập đã hết hạn, hãy đăng nhập lại.'); }
  if (req.method !== 'POST') return fail(405, 'method', 'Chỉ nhận POST.');
  let body; try { body = await readJson(req, 4096); } catch (e) { return fail(400, 'bad_request', 'Dữ liệu gửi lên không hợp lệ.'); }
  if (!body || typeof body !== 'object') body = {};
  if (p === 'logout') { const t = bearer(req); if (t) Q.sesDel.run(sha(t)); return sendJson(res, 200, { ok: true }); }
  if (p === 'login') {
    if (hit('ip:' + ip, 600e3) > 60) return fail(429, 'rate_limited', 'Thử quá nhiều lần, đợi vài phút rồi thử lại.');
    const name = String(body.u || '').trim().toLowerCase(), pw = String(body.p || '');
    if (!NAME_RE.test(name)) return fail(400, 'bad_name', 'Tài khoản dài 3–20 ký tự, chỉ gồm chữ không dấu, số và dấu gạch dưới.');
    if (pw.length < 3 || pw.length > 128) return fail(400, 'bad_password', 'Mật khẩu cần 3–128 ký tự.');
    if (count('fail:' + name) >= 10) return fail(429, 'rate_limited', 'Sai mật khẩu nhiều lần, tài khoản tạm khoá 10 phút.');
    let u = Q.userGet.get(name), created = false;
    if (u) {
      if (!(await checkPw(pw, u))) { hit('fail:' + name, 600e3); return fail(401, 'wrong_password', 'Sai mật khẩu cho tài khoản này.'); }
      if (u.banned) return fail(403, 'banned', 'Tài khoản này đã bị khoá. Liên hệ chủ game.');
    } else {
      if (!CFG.allowRegister) return fail(403, 'no_register', 'Máy chủ không nhận tài khoản mới. Liên hệ chủ game để được cấp tài khoản.');
      if (pw.length < CFG.minPassword) return fail(400, 'short_password', 'Tài khoản mới cần mật khẩu ít nhất ' + CFG.minPassword + ' ký tự.');
      if (count('reg:' + ip) >= CFG.registerPerHour) return fail(429, 'rate_limited', 'Đã tạo nhiều tài khoản từ mạng này, thử lại sau một giờ.');
      const h = await hashPw(pw);
      try { Q.userAdd.run(name, newUid(), h.salt, h.hash, Date.now(), Date.now()); }
      catch (e) { return fail(409, 'exists', 'Tài khoản vừa được tạo ở nơi khác, hãy thử lại.'); }
      hit('reg:' + ip, 3600e3); u = Q.userGet.get(name); created = true; log('Tài khoản mới: ' + name + ' (' + ip + ')');
    }
    Q.userLast.run(Date.now(), u.uid);
    return sendJson(res, 200, Object.assign({ ok: true, token: newSession(u.uid, ip), created }, pubUser(u)));
  }
  if (p === 'password') {   // đổi mật khẩu: { p: cũ, np: mới } kèm phiên
    const me = authToken(bearer(req)); if (!me) return fail(401, 'unauthenticated', 'Phiên đăng nhập đã hết hạn.');
    const u = Q.userGet.get(me.name), np = String(body.np || '');
    if (!(await checkPw(String(body.p || ''), u))) return fail(401, 'wrong_password', 'Mật khẩu cũ không đúng.');
    if (np.length < CFG.minPassword || np.length > 128) return fail(400, 'short_password', 'Mật khẩu mới cần ít nhất ' + CFG.minPassword + ' ký tự.');
    const h = await hashPw(np); Q.userPw.run(h.salt, h.hash, u.name); Q.sesDelUid.run(u.uid);
    return sendJson(res, 200, { ok: true, token: newSession(u.uid, ip) });
  }
  return fail(404, 'not_found', 'Không có đường dẫn này.');
}

// ======================= PHÁT TỆP GAME =======================
const MIME = {
  '.html': 'text/html; charset=utf-8', '.htm': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.map': 'application/json; charset=utf-8', '.css': 'text/css; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml', '.wasm': 'application/wasm', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.gif': 'image/gif', '.ico': 'image/x-icon', '.avif': 'image/avif', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.m4a': 'audio/mp4',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json', '.bin': 'application/octet-stream',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.otf': 'font/otf', '.xml': 'application/xml', '.pdf': 'application/pdf'
};
const TEXTY = t => /^(text\/|application\/(json|javascript|xml)|image\/svg\+xml|model\/gltf\+json)/.test(t);
const ZC = new Map(); let zcBytes = 0; const ZC_MAX = 200 * 1024 * 1024;   // bộ nhớ đệm bản nén
function pickEnc(ae) { ae = String(ae || ''); return /\bbr\b/.test(ae) ? 'br' : /\bgzip\b/.test(ae) ? 'gzip' : null; }
function compress(buf, enc) {
  return new Promise((ok, no) => enc === 'br'
    ? zlib.brotliCompress(buf, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 6, [zlib.constants.BROTLI_PARAM_SIZE_HINT]: buf.length } }, (e, r) => e ? no(e) : ok(r))
    : zlib.gzip(buf, { level: 6 }, (e, r) => e ? no(e) : ok(r)));
}
async function zget(key, enc, load) {
  const k = key + '|' + enc; let b = ZC.get(k);
  if (b) { ZC.delete(k); ZC.set(k, b); return b; }
  b = await compress(await load(), enc);
  ZC.set(k, b); zcBytes += b.length;
  for (const [kk, v] of ZC) { if (zcBytes <= ZC_MAX) break; ZC.delete(kk); zcBytes -= v.length; }
  return b;
}
const cacheCtl = type => TEXTY(type) || CFG.cacheSeconds <= 0 ? 'no-cache' : 'public, max-age=' + (CFG.cacheSeconds | 0);
const etagOf = st => '"' + st.size.toString(36) + '-' + Math.floor(st.mtimeMs).toString(36) + '"';
const encTag = (tag, enc) => enc ? tag.slice(0, -1) + '-' + (enc === 'br' ? 'b' : 'g') + '"' : tag;
const matchTag = (inm, tag) => !!inm && String(inm).split(',').some(t => { t = t.trim().replace(/^W\//, ''); return t === tag || t === '*'; });
function notFound(res, msg) { const b = Buffer.from(msg || 'Không tìm thấy tệp.'); res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8', 'Content-Length': b.length }); res.end(b); }
function pipeFile(fp, res, opt) { const s = fs.createReadStream(fp, opt); s.on('error', () => res.destroy()); res.on('close', () => s.destroy()); s.pipe(res); }

// gửi một nội dung có sẵn trong bộ nhớ (index.html đã chèn shim)
async function sendBuffer(req, res, buf, type, tag, key) {
  const enc = TEXTY(type) && buf.length > 1024 ? pickEnc(req.headers['accept-encoding']) : null, t = encTag(tag, enc);
  const h = { 'Content-Type': type, 'ETag': t, 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff', 'Vary': 'Accept-Encoding' };
  if (matchTag(req.headers['if-none-match'], t)) { res.writeHead(304, h); return res.end(); }
  let body = buf;
  if (enc) { body = await zget(key + tag, enc, async () => buf); h['Content-Encoding'] = enc; }
  h['Content-Length'] = body.length; res.writeHead(200, h); res.end(req.method === 'HEAD' ? undefined : body);
}
async function sendFile(req, res, fp) {
  let st; try { st = await fsp.stat(fp); } catch (e) { return notFound(res); }
  if (st.isDirectory()) { fp = path.join(fp, 'index.html'); try { st = await fsp.stat(fp); } catch (e) { return notFound(res); } }
  if (!st.isFile()) return notFound(res);
  const type = MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream', tag = etagOf(st), size = st.size;
  const h = { 'Content-Type': type, 'Last-Modified': st.mtime.toUTCString(), 'Accept-Ranges': 'bytes', 'Cache-Control': cacheCtl(type), 'X-Content-Type-Options': 'nosniff' };
  if (TEXTY(type)) h['Vary'] = 'Accept-Encoding';
  // tải một đoạn (gói mẫu .wasm đọc phần đầu rồi từng mẫu cần dùng)
  let range = req.headers.range;
  if (range && req.headers['if-range']) { const ir = String(req.headers['if-range']); if (ir !== tag && ir !== h['Last-Modified']) range = null; }
  if (range) {
    const m = /^bytes=(\d*)-(\d*)$/.exec(String(range).trim());
    if (m && (m[1] || m[2])) {
      let a, b;
      if (m[1] === '') { a = Math.max(0, size - +m[2]); b = size - 1; } else { a = +m[1]; b = m[2] === '' ? size - 1 : Math.min(+m[2], size - 1); }
      h['ETag'] = tag;
      if (!(a <= b) || a >= size) { h['Content-Range'] = 'bytes */' + size; res.writeHead(416, h); return res.end(); }
      h['Content-Range'] = 'bytes ' + a + '-' + b + '/' + size; h['Content-Length'] = b - a + 1;
      res.writeHead(206, h); if (req.method === 'HEAD') return res.end();
      return pipeFile(fp, res, { start: a, end: b });
    }
  }
  const enc = TEXTY(type) && size > 1024 && size < 48 * 1024 * 1024 ? pickEnc(req.headers['accept-encoding']) : null, t = encTag(tag, enc);
  h['ETag'] = t;
  if (matchTag(req.headers['if-none-match'], t)) { res.writeHead(304, h); return res.end(); }
  if (enc) {
    const z = await zget(fp + tag, enc, () => fsp.readFile(fp));
    h['Content-Encoding'] = enc; h['Content-Length'] = z.length; res.writeHead(200, h); return res.end(req.method === 'HEAD' ? undefined : z);
  }
  h['Content-Length'] = size; res.writeHead(200, h);
  if (req.method === 'HEAD') return res.end();
  pipeFile(fp, res);
}
// index.html: tự chèn claude_shim.js (thay window.claude) nếu tệp game chưa có
let IDX = null;
function injectShim(s) {
  const tag = '<script src="claude_shim.js"></script>';
  const m = /<body[^>]*>/i.exec(s) || /<head[^>]*>/i.exec(s);
  return m ? s.slice(0, m.index + m[0].length) + tag + s.slice(m.index + m[0].length) : tag + s;
}
async function sendIndex(req, res) {
  let st; try { st = await fsp.stat(INDEX); }
  catch (e) { return notFound(res, 'Chưa có game trong thư mục ' + PUB + ' — hãy chép toàn bộ tệp game (index.html, game.js, engine/, data/, maps/, assets/…) vào đó.'); }
  if (!IDX || IDX.mt !== st.mtimeMs || IDX.size !== st.size) {
    let s = await fsp.readFile(INDEX, 'utf8');
    if (!/claude_shim\.js/.test(s)) s = injectShim(s);
    if (CFG.localThree !== false && fs.existsSync(path.join(VENDOR, 'three.min.js'))) s = s.replace(THREE_CDN, 'vendor/three.min.js');
    const buf = Buffer.from(s);
    IDX = { mt: st.mtimeMs, size: st.size, buf, tag: '"i' + crypto.createHash('sha1').update(buf).digest('base64url').slice(0, 20) + '"' };
  }
  return sendBuffer(req, res, IDX.buf, MIME['.html'], IDX.tag, 'index');
}
async function handleStatic(req, res, url) {
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405, { Allow: 'GET, HEAD' }); return res.end(); }
  let rel; try { rel = decodeURIComponent(url.pathname); } catch (e) { return notFound(res); }
  if (rel.includes('\0') || rel.split('/').some(s => s.startsWith('.') && s !== '')) return notFound(res);
  if (rel === '/' || rel === '/index.html') return sendIndex(req, res);
  if (rel === '/claude_shim.js') return sendFile(req, res, SHIM);
  if (rel.startsWith('/vendor/')) { const vp = path.join(VENDOR, path.normalize(rel.slice(8))); return vp.startsWith(VENDOR + path.sep) ? sendFile(req, res, vp) : notFound(res); }
  const fp = path.join(PUB, path.normalize(rel));
  if (!fp.startsWith(PUB + path.sep)) return notFound(res);
  if (rel === '/favicon.ico' && !fs.existsSync(fp)) { res.writeHead(204); return res.end(); }
  return sendFile(req, res, fp);
}

// ======================= QUYỀN CƠ SỞ DỮ LIỆU =======================
const SEG_RE = /^[A-Za-z0-9_\-.~:@+]+$/;
function segs(p, kind) {
  if (typeof p !== 'string' || !p || Buffer.byteLength(p) > 1000) return null;
  const s = p.split('/'); if (s.length > 16) return null;
  for (const x of s) if (!x || x === '.' || x === '..' || Buffer.byteLength(x) > 200 || !SEG_RE.test(x)) return null;
  if (kind === 'doc' && s.length % 2) return null;
  if (kind === 'coll' && !(s.length % 2)) return null;
  return s;
}
const isPrivate = s => s[0] === 'data' && (s.length < 3 ? s.length === 1 || s[1] === 'users' : s[1] === 'users');
const ownPrivate = (s, u) => s.length >= 3 && s[0] === 'data' && s[1] === 'users' && s[2] === u.uid;
function allowed(u, s, op) {
  if (isPrivate(s)) return ownPrivate(s, u);   // data/users/<mã>/… chỉ của chính người đó
  let best = null, bl = -1;
  for (const r of CFG.rules) {
    if (r[op] == null || r.s.length > s.length || r.s.length <= bl) continue;
    let ok = true;
    for (let i = 0; i < r.s.length; i++) { const a = r.s[i]; if (a === '*') continue; if (a === '{self}' ? s[i] !== u.uid : a !== s[i]) { ok = false; break; } }
    if (ok) { best = r; bl = r.s.length; }
  }
  const need = best ? best[op] : CFG.defaultRule[op];
  return need === 'all' || need === 'user' || (need === 'admin' && u.admin);
}
const isPlain = v => v !== null && typeof v === 'object' && !Array.isArray(v);
function depthOk(v, d) { if (d > 32) return false; if (v && typeof v === 'object') { for (const k in v) if (!depthOk(v[k], d + 1)) return false; } return true; }
function deepMerge(a, b) { const o = Object.assign({}, a); for (const k of Object.keys(b)) o[k] = isPlain(b[k]) && isPlain(o[k]) ? deepMerge(o[k], b[k]) : b[k]; return o; }

// ---- truy vấn (lọc, sắp xếp, giới hạn) trên các trường cấp ngoài cùng ----
const OPS = new Set(['==', '!=', '<', '<=', '>', '>=', 'in', 'not-in', 'array-contains']);
const rank = v => v === null ? 0 : typeof v === 'boolean' ? 1 : typeof v === 'number' ? 2 : typeof v === 'string' ? 3 : Array.isArray(v) ? 4 : 5;
function cmp(a, b) {
  const ra = rank(a), rb = rank(b); if (ra !== rb) return ra - rb;
  if (ra <= 3) return a < b ? -1 : a > b ? 1 : 0;
  const ja = JSON.stringify(a), jb = JSON.stringify(b); return ja < jb ? -1 : ja > jb ? 1 : 0;
}
function testOp(v, op, x) {
  switch (op) {
    case '==': return cmp(v, x) === 0;
    case '!=': return cmp(v, x) !== 0;
    case '<': return rank(v) === rank(x) && cmp(v, x) < 0;
    case '<=': return rank(v) === rank(x) && cmp(v, x) <= 0;
    case '>': return rank(v) === rank(x) && cmp(v, x) > 0;
    case '>=': return rank(v) === rank(x) && cmp(v, x) >= 0;
    case 'in': return x.some(y => cmp(v, y) === 0);
    case 'not-in': return !x.some(y => cmp(v, y) === 0);
    case 'array-contains': return Array.isArray(v) && v.some(y => cmp(y, x) === 0);
  }
  return false;
}
function cleanQuery(q) {
  q = isPlain(q) ? q : {};
  const where = Array.isArray(q.where) ? q.where : [];
  if (where.length > 10) return null;
  for (const w of where) {
    if (!Array.isArray(w) || typeof w[0] !== 'string' || !w[0] || w[0].length > 200 || !OPS.has(w[1])) return null;
    if ((w[1] === 'in' || w[1] === 'not-in') && (!Array.isArray(w[2]) || w[2].length > 30)) return null;
  }
  let order = null;
  if (q.order) { if (!Array.isArray(q.order) || typeof q.order[0] !== 'string' || !q.order[0]) return null; order = [q.order[0], q.order[1] === 'desc' ? 'desc' : 'asc']; }
  let limit = q.limit == null ? 1000 : Math.floor(+q.limit); if (!(limit >= 1 && limit <= 1000)) return null;
  return { where, order, limit };
}
function runQuery(rows, q) {
  let L = rows;
  if (q.where.length) L = L.filter(d => q.where.every(([f, op, x]) => Object.prototype.hasOwnProperty.call(d.data, f) && testOp(d.data[f], op, x)));
  if (q.order) {
    const [f, dir] = q.order, k = dir === 'desc' ? -1 : 1;
    L = L.slice().sort((a, b) => {
      const ha = Object.prototype.hasOwnProperty.call(a.data, f), hb = Object.prototype.hasOwnProperty.call(b.data, f);
      if (ha !== hb) return ha ? -1 : 1;   // thiếu trường: xếp cuối
      const c = ha ? cmp(a.data[f], b.data[f]) * k : 0;
      return c || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
    });
  } else L = L.slice().sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  return L.slice(0, q.limit);
}
function loadColl(coll) { return Q.docColl.all(coll).map(r => ({ id: r.path.slice(r.path.lastIndexOf('/') + 1), raw: r.data, data: JSON.parse(r.data) })); }
const outDocs = L => '[' + L.map(d => '{"id":' + JSON.stringify(d.id) + ',"data":' + d.raw + '}').join(',') + ']';

// ---- theo dõi thay đổi (onSnapshot) ----
const SUB_DOC = new Map(), SUB_Q = new Map(), LEASES = new Map();
const addIdx = (M, k, s) => { let S = M.get(k); if (!S) M.set(k, S = new Set()); S.add(s); };
const delIdx = (M, k, s) => { const S = M.get(k); if (S) { S.delete(s); if (!S.size) M.delete(k); } };
function docMsgTail(path) { const r = Q.docGet.get(path); return r ? ',"exists":true,"data":' + r.data + '}' : ',"exists":false,"data":null}'; }
function pushQuery(sub, rows) {
  const L = runQuery(rows, sub.q), js = outDocs(L);
  if (js === sub.last) return; sub.last = js;
  sub.conn.sendRaw('{"t":"qsnap","sid":' + sub.sid + ',"docs":' + js + '}');
}
function notify(path, coll) {
  const ds = SUB_DOC.get(path);
  if (ds) { const tail = docMsgTail(path); for (const s of ds) s.conn.sendRaw('{"t":"snap","sid":' + s.sid + tail); }
  const qs = SUB_Q.get(coll);
  if (qs) { const rows = loadColl(coll); for (const s of qs) pushQuery(s, rows); }
}

// ======================= WEBSOCKET =======================
const GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';
const CONNS = new Set(), PEERS = new Map(), ROOMS = new Map();
const ONLINE = () => { const u = new Set(); for (const c of CONNS) if (c.user) u.add(c.user.uid); return u.size; };
const ROOM_RE = /^[a-z0-9_.-]{1,64}$/, TOPIC_RE = /^[A-Za-z0-9_.:-]{1,64}$/;
const newPeer = () => { let p; do p = crypto.randomBytes(10).toString('hex').slice(0, 16); while (PEERS.has(p)); return p; };
const blen = s => Buffer.byteLength(s);

// nén từng gói tin (permessage-deflate, không giữ ngữ cảnh): gói vị trí, bản lưu nhân vật nhỏ đi 3–6 lần
const ZOPT = { level: 5, finishFlush: zlib.constants.Z_SYNC_FLUSH }, ZTAIL = Buffer.from([0, 0, 0xff, 0xff]);
function packet(s) {
  let buf = null, raw = null, z = null, zt = false;
  const B = () => buf || (buf = Buffer.from(s));
  return {
    raw() { return raw || (raw = frame(0x01, B())); },
    z() {
      if (!zt) { zt = true; const b = B(); if (b.length >= 400) { let d = zlib.deflateRawSync(b, ZOPT); if (d.length >= 4 && d.subarray(d.length - 4).equals(ZTAIL)) d = d.subarray(0, d.length - 4); if (d.length < b.length * 0.9) z = frame(0x01, d, true); } }
      return z || this.raw();
    }
  };
}
function frame(op, payload, rsv1) {
  const n = payload.length; let h;
  if (n < 126) { h = Buffer.allocUnsafe(2); h[1] = n; }
  else if (n < 65536) { h = Buffer.allocUnsafe(4); h[1] = 126; h.writeUInt16BE(n, 2); }
  else { h = Buffer.allocUnsafe(10); h[1] = 127; h.writeUInt32BE(Math.floor(n / 4294967296), 2); h.writeUInt32BE(n >>> 0, 6); }
  h[0] = 0x80 | (rsv1 ? 0x40 : 0) | op; return [h, payload];
}
function onUpgrade(req, sock, head) {
  let url; try { url = new URL(req.url, 'http://x'); } catch (e) { return sock.destroy(); }
  const key = req.headers['sec-websocket-key'];
  if (!/\/ws$/.test(url.pathname) || String(req.headers.upgrade || '').toLowerCase() !== 'websocket' || !key || req.headers['sec-websocket-version'] !== '13') {
    sock.end('HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n'); return;
  }
  if (CFG.origins && CFG.origins.length && !CFG.origins.includes(req.headers.origin)) { sock.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n'); return; }
  const accept = crypto.createHash('sha1').update(key + GUID).digest('base64');
  const defl = CFG.wsDeflate !== false && /permessage-deflate/i.test(String(req.headers['sec-websocket-extensions'] || ''));
  sock.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + accept + '\r\n'
    + (defl ? 'Sec-WebSocket-Extensions: permessage-deflate; client_no_context_takeover\r\n' : '') + '\r\n');
  sock.setNoDelay(true); sock.setTimeout(0);
  const c = new Conn(sock, clientIp(req), defl);
  if (head && head.length) c.feed(head);
}

class Conn {
  constructor(sock, ip, deflate) {
    this.deflate = !!deflate; this.sock = sock; this.ip = ip; this.buf = null; this.frag = null; this.fragOp = 0; this.fragLen = 0;
    this.user = null; this.peer = null; this.rooms = new Map(); this.subs = new Map(); this.alive = Date.now(); this.closed = false;
    this.tok = 80; this.tokT = Date.now();
    sock.on('data', d => this.feed(d));
    sock.on('close', () => this.cleanup());
    sock.on('error', () => this.cleanup());
    this.authTimer = setTimeout(() => { if (!this.user) this.close(4001, 'auth timeout'); }, 15000);
    CONNS.add(this);
  }
  // ---- khung WebSocket ----
  feed(d) {
    if (this.closed) return;
    this.alive = Date.now();
    this.buf = this.buf && this.buf.length ? Buffer.concat([this.buf, d]) : d;
    for (;;) {
      const b = this.buf; if (!b || b.length < 2) return;
      const fin = b[0] & 0x80, op = b[0] & 0x0f; let len = b[1] & 0x7f, off = 2;
      const rsv = b[0] & 0x70;
      if (rsv && !(rsv === 0x40 && this.deflate && (op === 1 || op === 2))) return this.close(1002, 'rsv');
      if (!(b[1] & 0x80)) return this.close(1002, 'unmasked');
      if (len === 126) { if (b.length < 4) return; len = b.readUInt16BE(2); off = 4; }
      else if (len === 127) { if (b.length < 10) return; if (b.readUInt32BE(2)) return this.close(1009, 'too big'); len = b.readUInt32BE(6); off = 10; }
      if (len > MAXMSG) return this.close(1009, 'too big');
      if (b.length < off + 4 + len) return;
      const m0 = b[off], m1 = b[off + 1], m2 = b[off + 2], m3 = b[off + 3]; off += 4;
      const pl = Buffer.allocUnsafe(len);
      for (let i = 0; i < len; i++) { const k = i & 3; pl[i] = b[off + i] ^ (k === 0 ? m0 : k === 1 ? m1 : k === 2 ? m2 : m3); }
      this.buf = b.length > off + len ? b.subarray(off + len) : null;
      if (op >= 8) {
        if (!fin || len > 125) return this.close(1002, 'control');
        if (op === 8) return this.close(1000, '');
        if (op === 9) { this.write(frame(0x0a, pl)); continue; }
        if (op === 10) continue;
        return this.close(1002, 'opcode');
      }
      if (op === 0) {
        if (!this.frag) return this.close(1002, 'continuation');
        this.frag.push(pl); this.fragLen += len; if (this.fragLen > MAXMSG) return this.close(1009, 'too big');
        if (fin) { const all = Buffer.concat(this.frag), fop = this.fragOp; this.frag = null; this.message(fop, all, this.fragZ); }
        continue;
      }
      if (op === 1 || op === 2) {
        if (this.frag) return this.close(1002, 'fragment');
        if (!fin) { this.frag = [pl]; this.fragOp = op; this.fragLen = len; this.fragZ = !!rsv; continue; }
        this.message(op, pl, !!rsv); continue;
      }
      return this.close(1002, 'opcode');
    }
  }
  write(parts) {
    if (this.closed || this.sock.destroyed) return;
    if (this.sock.writableLength > 32 * 1024 * 1024) { this.sock.destroy(); return; }   // máy khách quá chậm
    this.sock.cork(); for (const p of parts) this.sock.write(p); this.sock.uncork();
  }
  sendPacket(pk) { this.write(this.deflate ? pk.z() : pk.raw()); }
  sendRaw(s) { if (!this.deflate || s.length < 400) this.write(frame(0x01, Buffer.from(s))); else this.sendPacket(packet(s)); }
  send(o) { this.sendRaw(JSON.stringify(o)); }
  close(code, reason) {
    if (this.closed) return;
    const r = Buffer.from(String(reason || '').slice(0, 100)), p = Buffer.allocUnsafe(2 + r.length); p.writeUInt16BE(code || 1000, 0); r.copy(p, 2);
    try { this.write(frame(0x08, p)); } catch (e) {}
    this.closed = true; try { this.sock.end(); } catch (e) {}
    setTimeout(() => this.sock.destroy(), 2000).unref();
    this.cleanup();
  }
  cleanup() {
    if (this.cleaned) return; this.cleaned = true; this.closed = true;
    clearTimeout(this.authTimer); CONNS.delete(this);
    if (this.peer && PEERS.get(this.peer) === this) PEERS.delete(this.peer);
    for (const name of [...this.rooms.keys()]) leaveRoom(this, name);
    try { xhDetach(this); } catch (e) { console.error('xh detach', e); }
    for (const s of this.subs.values()) s.path ? delIdx(SUB_DOC, s.path, s) : delIdx(SUB_Q, s.coll, s);
    this.subs.clear();
  }
  rate() { const now = Date.now(); this.tok = Math.min(80, this.tok + (now - this.tokT) * 0.04); this.tokT = now; if (this.tok < 1) return false; this.tok--; return true; }
  message(op, pl, z) {
    if (op !== 1) return this.close(1003, 'text only');
    if (z) { try { pl = zlib.inflateRawSync(Buffer.concat([pl, ZTAIL]), { finishFlush: zlib.constants.Z_SYNC_FLUSH, maxOutputLength: MAXMSG }); } catch (e) { return this.close(1009, 'inflate'); } }
    let m; try { m = JSON.parse(pl.toString('utf8')); } catch (e) { return this.close(1007, 'bad json'); }
    if (!isPlain(m)) return;
    try { this.handle(m); } catch (e) { console.error('ws', e); if (m.id != null) this.send({ t: 'res', id: m.id, ok: false, e: { code: 'internal', message: 'Lỗi máy chủ.' } }); }
  }
  // ---- xử lý yêu cầu ----
  handle(m) {
    const id = typeof m.id === 'number' ? m.id : null, t = m.t;
    const ok = v => { if (id != null) this.send({ t: 'res', id, ok: true, v: v === undefined ? null : v }); };
    const err = (code, message) => { if (id != null) this.send({ t: 'res', id, ok: false, e: { code, message } }); };
    if (t === 'auth') {
      if (this.user) return;
      const u = authToken(m.token);
      if (!u) { this.send({ t: 'auth', ok: false, code: 'unauthenticated' }); return this.close(4001, 'unauthenticated'); }
      this.user = u; clearTimeout(this.authTimer);
      let pe = typeof m.peer === 'string' && /^[a-f0-9]{16}$/.test(m.peer) ? m.peer : null;
      if (pe && PEERS.has(pe)) { const old = PEERS.get(pe); if (old.user && old.user.uid === u.uid) old.close(4000, 'replaced'); else pe = null; }   // nối lại: giữ nhãn cũ
      this.peer = pe || newPeer(); PEERS.set(this.peer, this);
      return this.send({ t: 'auth', ok: true, peer: this.peer, uid: u.uid, name: u.name, admin: u.admin });
    }
    if (!this.user) return err('unauthenticated', 'Chưa đăng nhập.');
    if (t === 'ping') return ok(Date.now());
    if (!this.rate()) { if (t === 'pres' || t === 'emit') return; return err('rate_limited', 'Gửi quá nhanh, thử lại sau.'); }
    const U = this.user;
    switch (t) {
      // ---------- phòng ----------
      case 'join': {
        const name = m.r === '' ? '' : String(m.r || '');
        if (name !== '' && !ROOM_RE.test(name)) return err('invalid_argument', 'Tên phòng không hợp lệ.');
        if (!this.rooms.has(name) && this.rooms.size >= 16) return err('limit_reached', 'Vào quá nhiều phòng.');
        let pres = isPlain(m.v) ? m.v : {}; if (blen(JSON.stringify(pres)) > PRES_MAX) pres = {};
        let R = ROOMS.get(name); if (!R) ROOMS.set(name, R = { name, members: new Map(), dirty: new Set() });
        const fresh = !this.rooms.has(name);
        this.rooms.set(name, { presence: pres, mk: mapKey(pres) }); R.members.set(this.peer, this);
        ok({ peers: [...R.members.values()].map(c => c.info(name)) });
        if (fresh) { const s = JSON.stringify({ t: 'pj', r: name, p: this.info(name) }); const pk = packet(s); for (const c of R.members.values()) if (c !== this) c.sendPacket(pk); }
        else { R.dirty.add(this.peer); flushSoon(); }
        return;
      }
      case 'leave': { leaveRoom(this, m.r === '' ? '' : String(m.r || '')); return ok(); }
      case 'pres': {
        const name = m.r === '' ? '' : String(m.r || ''), st = this.rooms.get(name), R = ROOMS.get(name);
        if (!st || !R || !isPlain(m.v)) return err('invalid_argument', 'Chưa vào phòng.');
        if (blen(JSON.stringify(m.v)) > PRES_MAX) return err('invalid_argument', 'Trạng thái quá 4 KiB.');
        st.presence = m.v; R.dirty.add(this.peer); flushSoon();
        if (byMap(R)) { const k = mapKey(m.v); if (k !== st.mk) { if (st.k0 === undefined) st.k0 = st.mk; st.mk = k; resync(this, R, k); } }
        return;
      }
      case 'emit': {
        const name = m.r === '' ? '' : String(m.r || ''), R = ROOMS.get(name);
        if (!R || !this.rooms.has(name)) return err('invalid_argument', 'Chưa vào phòng.');
        if (typeof m.topic !== 'string' || !TOPIC_RE.test(m.topic)) return err('invalid_argument', 'Chủ đề không hợp lệ.');
        if (CFG.allowEmit === 'admin' && !U.admin) return err('not_permitted', 'Chỉ chủ game được gửi.');
        const s = JSON.stringify({ t: 'msg', r: name, topic: m.topic, data: m.data === undefined ? null : m.data, peer: this.peer, by: U.uid });
        if (blen(JSON.stringify(m.data === undefined ? null : m.data)) > EMIT_MAX) return err('invalid_argument', 'Dữ liệu quá 4 KiB.');
        const pk = packet(s); for (const c of R.members.values()) c.sendPacket(pk);
        return ok();
      }
      case 'profiles': {
        const ids = Array.isArray(m.ids) ? m.ids.slice(0, 200) : [], out = {};
        for (const x of ids) { if (typeof x !== 'string') continue; const u = Q.userByUid.get(x); if (u) out[x] = { id: x, name: u.name }; }
        return ok(out);
      }
      // ---------- cơ sở dữ liệu ----------
      case 'get': {
        const s = segs(m.path, 'doc'); if (!s) return err('invalid_argument', 'Đường dẫn tài liệu không hợp lệ.');
        if (isPrivate(s) && !ownPrivate(s, U)) return ok({ exists: false, data: null });
        if (!allowed(U, s, 'read')) return err('not_granted', 'Không có quyền đọc.');
        const r = Q.docGet.get(m.path);
        if (id != null) this.sendRaw('{"t":"res","id":' + id + ',"ok":true,"v":{"exists":' + (r ? 'true,"data":' + r.data : 'false,"data":null') + '}}');
        return;
      }
      case 'set': case 'update': case 'del': {
        const s = segs(m.path, 'doc'); if (!s) return err('invalid_argument', 'Đường dẫn tài liệu không hợp lệ.');
        if (isPrivate(s) && !ownPrivate(s, U)) return err('invalid_argument', 'Không ghi được vào dữ liệu riêng của người khác.');
        if (!allowed(U, s, 'write')) return err('not_granted', 'Không có quyền ghi.');
        const coll = s.slice(0, -1).join('/');
        if (t === 'del') { Q.docDel.run(m.path); notify(m.path, coll); return ok(); }
        if (!isPlain(m.data) || !depthOk(m.data, 0)) return err('invalid_argument', 'Tài liệu phải là một đối tượng JSON.');
        let data = m.data;
        if (t === 'update') { const r = Q.docGet.get(m.path); if (!r) return err('invalid_argument', 'Tài liệu chưa có, dùng set().'); data = deepMerge(JSON.parse(r.data), m.data); }
        const js = JSON.stringify(data); if (blen(js) > MAXDOC) return err('invalid_argument', 'Tài liệu quá ' + CFG.maxDocKB + ' KiB.');
        Q.docSet.run(m.path, coll, js, Date.now()); notify(m.path, coll); return ok();
      }
      case 'acquire': {
        const s = segs(m.path, 'doc'); if (!s) return err('invalid_argument', 'Đường dẫn tài liệu không hợp lệ.');
        if ((isPrivate(s) && !ownPrivate(s, U)) || !allowed(U, s, 'write')) return err('not_granted', 'Không có quyền ghi.');
        const holder = String(m.holder || '').slice(0, 200); if (!holder) return err('invalid_argument', 'Thiếu holder.');
        const ttl = Math.min(600000, Math.max(1000, +m.ttl || 30000)), now = Date.now(), L = LEASES.get(m.path);
        if (L && L.exp > now && L.holder !== holder) return ok({ acquired: false, expiresAt: new Date(L.exp).toISOString() });
        LEASES.set(m.path, { holder, exp: now + ttl });
        if (isPlain(m.data)) { const r = Q.docGet.get(m.path), d = deepMerge(r ? JSON.parse(r.data) : {}, m.data), js = JSON.stringify(d); if (blen(js) <= MAXDOC) { Q.docSet.run(m.path, s.slice(0, -1).join('/'), js, now); notify(m.path, s.slice(0, -1).join('/')); } }
        const r2 = Q.docGet.get(m.path);
        return ok({ acquired: true, version: r2 ? r2.ts : 0, expiresAt: new Date(now + ttl).toISOString(), holder });
      }
      case 'query': {
        const s = segs(m.coll, 'coll'); if (!s) return err('invalid_argument', 'Đường dẫn bộ sưu tập không hợp lệ.');
        const q = cleanQuery(m.q); if (!q) return err('invalid_argument', 'Truy vấn không hợp lệ.');
        if (isPrivate(s) && !ownPrivate(s, U)) return ok({ docs: [] });
        if (!allowed(U, s, 'read')) return err('not_granted', 'Không có quyền đọc.');
        const js = outDocs(runQuery(loadColl(m.coll), q));
        if (id != null) this.sendRaw('{"t":"res","id":' + id + ',"ok":true,"v":{"docs":' + js + '}}');
        return;
      }
      case 'sub': {
        const sid = m.sid; if (typeof sid !== 'number' || this.subs.has(sid)) return err('invalid_argument', 'Mã theo dõi không hợp lệ.');
        if (this.subs.size >= 64) return err('resource_exhausted', 'Theo dõi quá 64 mục.');
        if (m.path != null) {
          const s = segs(m.path, 'doc'); if (!s) return err('invalid_argument', 'Đường dẫn tài liệu không hợp lệ.');
          const hidden = isPrivate(s) && !ownPrivate(s, U);
          if (!hidden && !allowed(U, s, 'read')) return err('not_granted', 'Không có quyền đọc.');
          const sub = { conn: this, sid, path: m.path };
          this.subs.set(sid, sub); ok();
          if (hidden) return this.sendRaw('{"t":"snap","sid":' + sid + ',"exists":false,"data":null}');   // dữ liệu riêng của người khác: luôn như không có
          addIdx(SUB_DOC, m.path, sub);
          return this.sendRaw('{"t":"snap","sid":' + sid + docMsgTail(m.path));
        }
        const s = segs(m.coll, 'coll'); if (!s) return err('invalid_argument', 'Đường dẫn bộ sưu tập không hợp lệ.');
        const q = cleanQuery(m.q); if (!q) return err('invalid_argument', 'Truy vấn không hợp lệ.');
        const hidden = isPrivate(s) && !ownPrivate(s, U);
        if (!hidden && !allowed(U, s, 'read')) return err('not_granted', 'Không có quyền đọc.');
        const sub = { conn: this, sid, coll: m.coll, q, last: null };
        this.subs.set(sid, sub); ok();
        if (hidden) return this.sendRaw('{"t":"qsnap","sid":' + sid + ',"docs":[]}');
        addIdx(SUB_Q, m.coll, sub); return pushQuery(sub, loadColl(m.coll));
      }
      // ---------- xã hội (bản 395) ----------
      case 'xh': return xhOp(this, m, ok, err);
      case 'unsub': {
        const s = this.subs.get(m.sid); if (s) { this.subs.delete(m.sid); s.path ? delIdx(SUB_DOC, s.path, s) : delIdx(SUB_Q, s.coll, s); }
        return ok();
      }
    }
    return err('invalid_argument', 'Yêu cầu không rõ: ' + String(t).slice(0, 20));
  }
  info(name) { const st = this.rooms.get(name); return { peer: this.peer, by: this.user.uid, presence: st ? st.presence : {} }; }
}
// ======================= XÃ HỘI (bản 395): chat riêng, hồ sơ, tố cáo, bạn bè, tổ đội, bang hội, sư đồ, không gian =======================
// Mỗi nhân vật một mã cid = uid + '/' + tên nhân vật (trong một tài khoản tên nhân vật không trùng nhau).
// Máy khách gửi {t:'xh', op, a:{…}} (claude.use('xh').call(op, a)); máy chủ đẩy {t:'xh', ev, …} cho nhân vật đang trực tuyến.
// Tổ đội giữ trong bộ nhớ (khởi động lại máy chủ thì tan); còn lại lưu SQLite.
db.exec(`
CREATE TABLE IF NOT EXISTS xh_card (cid TEXT PRIMARY KEY, uid TEXT NOT NULL, n TEXT NOT NULL, data TEXT NOT NULL, ts INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS xh_card_uid ON xh_card(uid);
CREATE TABLE IF NOT EXISTS xh_msg (id INTEGER PRIMARY KEY AUTOINCREMENT, a TEXT NOT NULL, b TEXT NOT NULL, s TEXT NOT NULL, ts INTEGER NOT NULL, rd INTEGER NOT NULL DEFAULT 0);
CREATE INDEX IF NOT EXISTS xh_msg_a ON xh_msg(a, id);
CREATE INDEX IF NOT EXISTS xh_msg_b ON xh_msg(b, id);
CREATE TABLE IF NOT EXISTS xh_rel (a TEXT NOT NULL, b TEXT NOT NULL, k TEXT NOT NULL, ts INTEGER NOT NULL, PRIMARY KEY(a, b, k));
CREATE INDEX IF NOT EXISTS xh_rel_b ON xh_rel(b, k);
CREATE TABLE IF NOT EXISTS xh_req (k TEXT NOT NULL, a TEXT NOT NULL, b TEXT NOT NULL, x INTEGER NOT NULL DEFAULT 0, ts INTEGER NOT NULL, PRIMARY KEY(k, a, b));
CREATE INDEX IF NOT EXISTS xh_req_b ON xh_req(b, k);
CREATE TABLE IF NOT EXISTS xh_guild (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, lname TEXT UNIQUE NOT NULL, lead TEXT NOT NULL, notice TEXT NOT NULL DEFAULT '', ts INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS xh_gmem (cid TEXT PRIMARY KEY, gid INTEGER NOT NULL, role INTEGER NOT NULL DEFAULT 0, ts INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS xh_gmem_g ON xh_gmem(gid);
CREATE TABLE IF NOT EXISTS xh_master (dis TEXT PRIMARY KEY, mas TEXT NOT NULL, lv0 INTEGER NOT NULL, lv INTEGER NOT NULL, st INTEGER NOT NULL DEFAULT 0, ts INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS xh_master_m ON xh_master(mas);
CREATE TABLE IF NOT EXISTS xh_space (cid TEXT PRIMARY KEY, sig TEXT NOT NULL DEFAULT '', likes INTEGER NOT NULL DEFAULT 0, views INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS xh_like (cid TEXT NOT NULL, by TEXT NOT NULL, day INTEGER NOT NULL, PRIMARY KEY(cid, by, day));
CREATE TABLE IF NOT EXISTS xh_wall (id INTEGER PRIMARY KEY AUTOINCREMENT, cid TEXT NOT NULL, by TEXT NOT NULL, s TEXT NOT NULL, ts INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS xh_wall_c ON xh_wall(cid, id);
CREATE TABLE IF NOT EXISTS xh_gift (id INTEGER PRIMARY KEY AUTOINCREMENT, cid TEXT NOT NULL, silver INTEGER NOT NULL, why TEXT NOT NULL, ts INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS xh_gift_c ON xh_gift(cid);
CREATE TABLE IF NOT EXISTS xh_report (id INTEGER PRIMARY KEY AUTOINCREMENT, by TEXT NOT NULL, who TEXT NOT NULL, why TEXT NOT NULL, note TEXT NOT NULL, ev TEXT NOT NULL, ts INTEGER NOT NULL, done INTEGER NOT NULL DEFAULT 0);`);
const X = {
  cardGet: db.prepare('SELECT * FROM xh_card WHERE cid = ?'),
  cardSet: db.prepare('INSERT INTO xh_card(cid, uid, n, data, ts) VALUES(?, ?, ?, ?, ?) ON CONFLICT(cid) DO UPDATE SET data = excluded.data, ts = excluded.ts'),
  msgAdd: db.prepare('INSERT INTO xh_msg(a, b, s, ts) VALUES(?, ?, ?, ?)'),
  msgHist: db.prepare('SELECT id, a, b, s, ts, rd FROM xh_msg WHERE (a = ? AND b = ?) OR (a = ? AND b = ?) ORDER BY id DESC LIMIT ?'),
  msgRead: db.prepare('UPDATE xh_msg SET rd = 1 WHERE a = ? AND b = ? AND rd = 0'),
  msgUnread: db.prepare('SELECT a, COUNT(*) AS n FROM xh_msg WHERE b = ? AND rd = 0 GROUP BY a'),
  msgConvs: db.prepare('SELECT CASE WHEN a = ? THEN b ELSE a END AS o, MAX(id) AS mid, SUM(CASE WHEN b = ? AND rd = 0 THEN 1 ELSE 0 END) AS un FROM xh_msg WHERE a = ? OR b = ? GROUP BY o ORDER BY mid DESC LIMIT 40'),
  msgById: db.prepare('SELECT a, s, ts FROM xh_msg WHERE id = ?'),
  msgGc: db.prepare('DELETE FROM xh_msg WHERE ts < ?'),
  relGet: db.prepare('SELECT 1 AS y FROM xh_rel WHERE a = ? AND b = ? AND k = ?'),
  relAdd: db.prepare('INSERT OR IGNORE INTO xh_rel(a, b, k, ts) VALUES(?, ?, ?, ?)'),
  relDel: db.prepare('DELETE FROM xh_rel WHERE a = ? AND b = ? AND k = ?'),
  relOf: db.prepare('SELECT b FROM xh_rel WHERE a = ? AND k = ? ORDER BY ts'),
  relCnt: db.prepare('SELECT COUNT(*) AS n FROM xh_rel WHERE a = ? AND k = ?'),
  reqGet: db.prepare('SELECT * FROM xh_req WHERE k = ? AND a = ? AND b = ?'),
  reqAdd: db.prepare('INSERT INTO xh_req(k, a, b, x, ts) VALUES(?, ?, ?, ?, ?) ON CONFLICT(k, a, b) DO UPDATE SET x = excluded.x, ts = excluded.ts'),
  reqDel: db.prepare('DELETE FROM xh_req WHERE k = ? AND a = ? AND b = ?'),
  reqTo: db.prepare('SELECT * FROM xh_req WHERE b = ? ORDER BY ts DESC LIMIT 60'),
  reqDelA: db.prepare('DELETE FROM xh_req WHERE k = ? AND a = ?'),
  reqDelB: db.prepare('DELETE FROM xh_req WHERE b = ?'),
  reqGc: db.prepare('DELETE FROM xh_req WHERE ts < ?'),
  gGet: db.prepare('SELECT * FROM xh_guild WHERE id = ?'),
  gByL: db.prepare('SELECT id FROM xh_guild WHERE lname = ?'),
  gAdd: db.prepare('INSERT INTO xh_guild(name, lname, lead, notice, ts) VALUES(?, ?, ?, ?, ?)'),
  gLead: db.prepare('UPDATE xh_guild SET lead = ? WHERE id = ?'),
  gNotice: db.prepare('UPDATE xh_guild SET notice = ? WHERE id = ?'),
  gDel: db.prepare('DELETE FROM xh_guild WHERE id = ?'),
  gList: db.prepare('SELECT g.id, g.name, g.lead, g.notice, (SELECT COUNT(*) FROM xh_gmem m WHERE m.gid = g.id) AS n FROM xh_guild g ORDER BY n DESC, g.id LIMIT 60'),
  mGet: db.prepare('SELECT gid, role FROM xh_gmem WHERE cid = ?'),
  mAdd: db.prepare('INSERT INTO xh_gmem(cid, gid, role, ts) VALUES(?, ?, ?, ?)'),
  mRole: db.prepare('UPDATE xh_gmem SET role = ? WHERE cid = ?'),
  mDel: db.prepare('DELETE FROM xh_gmem WHERE cid = ?'),
  mDelG: db.prepare('DELETE FROM xh_gmem WHERE gid = ?'),
  mOf: db.prepare('SELECT cid, role, ts FROM xh_gmem WHERE gid = ? ORDER BY role DESC, ts'),
  mCnt: db.prepare('SELECT COUNT(*) AS n FROM xh_gmem WHERE gid = ?'),
  sGet: db.prepare('SELECT mas, lv0, lv, st, ts FROM xh_master WHERE dis = ?'),
  sOf: db.prepare('SELECT dis, lv0, lv, st, ts FROM xh_master WHERE mas = ? ORDER BY st, ts'),
  sAct: db.prepare('SELECT COUNT(*) AS n FROM xh_master WHERE mas = ? AND st = 0'),
  sAdd: db.prepare('INSERT INTO xh_master(dis, mas, lv0, lv, st, ts) VALUES(?, ?, ?, ?, 0, ?) ON CONFLICT(dis) DO UPDATE SET mas = excluded.mas, lv0 = excluded.lv0, lv = excluded.lv, st = 0, ts = excluded.ts'),
  sLv: db.prepare('UPDATE xh_master SET lv = ?, st = ? WHERE dis = ?'),
  sDel: db.prepare('DELETE FROM xh_master WHERE dis = ? AND mas = ? AND st = 0'),
  spGet: db.prepare('SELECT sig, likes, views FROM xh_space WHERE cid = ?'),
  spInit: db.prepare('INSERT OR IGNORE INTO xh_space(cid) VALUES(?)'),
  spSig: db.prepare('UPDATE xh_space SET sig = ? WHERE cid = ?'),
  spView: db.prepare('UPDATE xh_space SET views = views + 1 WHERE cid = ?'),
  spLike: db.prepare('UPDATE xh_space SET likes = likes + 1 WHERE cid = ?'),
  likeAdd: db.prepare('INSERT OR IGNORE INTO xh_like(cid, by, day) VALUES(?, ?, ?)'),
  likeGet: db.prepare('SELECT 1 AS y FROM xh_like WHERE cid = ? AND by = ? AND day = ?'),
  likeGc: db.prepare('DELETE FROM xh_like WHERE day < ?'),
  wAdd: db.prepare('INSERT INTO xh_wall(cid, by, s, ts) VALUES(?, ?, ?, ?)'),
  wOf: db.prepare('SELECT id, by, s, ts FROM xh_wall WHERE cid = ? ORDER BY id DESC LIMIT 30'),
  wBy: db.prepare('SELECT s, ts FROM xh_wall WHERE cid = ? AND by = ? ORDER BY id DESC LIMIT 10'),
  wGet: db.prepare('SELECT cid, by FROM xh_wall WHERE id = ?'),
  wDel: db.prepare('DELETE FROM xh_wall WHERE id = ?'),
  wTrim: db.prepare('DELETE FROM xh_wall WHERE cid = ? AND id <= (SELECT id FROM xh_wall WHERE cid = ? ORDER BY id DESC LIMIT 1 OFFSET 200)'),
  giftAdd: db.prepare('INSERT INTO xh_gift(cid, silver, why, ts) VALUES(?, ?, ?, ?)'),
  giftOf: db.prepare('SELECT id, silver, why, ts FROM xh_gift WHERE cid = ? ORDER BY id LIMIT 100'),
  giftDel: db.prepare('DELETE FROM xh_gift WHERE id = ?'),
  giftCnt: db.prepare('SELECT COUNT(*) AS n FROM xh_gift WHERE cid = ?'),
  repAdd: db.prepare('INSERT INTO xh_report(by, who, why, note, ev, ts) VALUES(?, ?, ?, ?, ?, ?)'),
  repList: db.prepare('SELECT * FROM xh_report ORDER BY done, id DESC LIMIT ?'),
  repDone: db.prepare('UPDATE xh_report SET done = ? WHERE id = ?'),
  repOpen: db.prepare('SELECT COUNT(*) AS n FROM xh_report WHERE done = 0')
};
// dọn dữ liệu cũ: tin nhắn riêng 90 ngày, lời mời 14 ngày, lượt thích theo ngày 3 ngày
function xhGc() { const now = Date.now(); try { X.msgGc.run(now - 90 * 864e5); X.reqGc.run(now - 14 * 864e5); X.likeGc.run(Math.floor(now / 864e5) - 3); } catch (e) { console.error('xh gc', e); } }
xhGc(); setInterval(xhGc, 6 * 3600e3).unref();

const XH = { GRAD: 40, MAS_LV: 30, MAS_GAP: 10, MAX_DIS: 3, FR_MAX: 100, PARTY: 6, GUILD_MAX: 50, GUILD_LV: 20, GONE_MS: 180000, INV_MS: 60000 };
const XC = new Map();                                   // cid → Set<Conn> đang chơi nhân vật đó
const PARTY = new Map(), PMEM = new Map(), PINV = new Map(), PGONE = new Map(); let partySeq = 0;
const GCHAT = new Map();                                // gid → 40 câu gần nhất của kênh bang
const REP_WHY = ['Ngôn từ xúc phạm', 'Quấy rối', 'Lừa đảo', 'Tên hoặc hình ảnh không phù hợp', 'Gian lận', 'Khác'];
const CID_RE = /^u[A-Za-z0-9_-]{4,40}\/[^\/\u0000-\u001f]{1,24}$/;
const xtxt = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2060-\u2064\ufeff]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const xint = (v, a, b, d) => { v = Math.round(+v); return isFinite(v) ? Math.min(b, Math.max(a, v)) : d; };
const online = cid => { const S = XC.get(cid); return !!(S && S.size); };
function xpush(cid, o) { const S = XC.get(cid); if (!S || !S.size) return; const s = JSON.stringify(Object.assign({ t: 'xh' }, o)); for (const c of S) c.sendRaw(s); }
function cardOf(cid) { const r = X.cardGet.get(cid); if (!r) return null; try { return Object.assign(JSON.parse(r.data), { cid, n: r.n, ts: r.ts }); } catch (e) { return null; } }
const nameOf = cid => { const r = X.cardGet.get(cid); return r ? r.n : String(cid).slice(String(cid).indexOf('/') + 1); };
function guildOf(cid) { const m = X.mGet.get(cid); if (!m) return null; const g = X.gGet.get(m.gid); return g ? { id: g.id, name: g.name, role: m.role } : null; }
function brief(cid) {
  const c = cardOf(cid) || { n: nameOf(cid), lv: 1 };
  const g = guildOf(cid);
  return { cid, n: c.n, lv: c.lv || 1, f: c.f || '', fac: c.fac || '', sx: c.sx || 'M', pow: c.pow || 0, map: c.map || '', on: online(cid), seen: c.ts || 0, g: g ? g.name : '', gid: g ? g.id : 0 };
}
const blocked = (a, b) => !!X.relGet.get(a, b, 'bl');   // a chặn b
const isFriend = (a, b) => !!X.relGet.get(a, b, 'fr');
// lưu thẻ nhân vật (cấp, môn phái, trang bị, chỉ số) — người khác bấm "Xem thông tin" thì đọc thẻ này
function saveCard(cid, uid, n, c) {
  const st = isPlain(c.st) ? c.st : {}, eq = isPlain(c.eq) ? c.eq : {};
  const d = { lv: xint(c.lv, 1, 999, 1), f: xtxt(c.f, 48), fac: xtxt(c.fac, 24), sx: c.sx === 'F' ? 'F' : 'M', lp: xtxt(c.lp, 24), pow: xint(c.pow, 0, 1e12, 0), map: xtxt(c.map, 24), st: {}, eq: {} };
  for (const k of Object.keys(st).slice(0, 40)) if (typeof st[k] === 'number' || typeof st[k] === 'string') d.st[xtxt(k, 16)] = typeof st[k] === 'number' ? st[k] : xtxt(st[k], 24);
  for (const k of Object.keys(eq).slice(0, 16)) if (isPlain(eq[k])) d.eq[xtxt(k, 12)] = eq[k];
  let s = JSON.stringify(d); if (s.length > 48000) { d.eq = {}; s = JSON.stringify(d); }
  const old = cardOf(cid);
  X.cardSet.run(cid, uid, n, s, Date.now());
  // sư đồ: đệ tử lên cấp → thầy được thưởng; đủ cấp xuất sư → cả hai được thưởng
  const M = X.sGet.get(cid);
  if (M && M.st === 0 && d.lv > M.lv) {
    const to = Math.min(d.lv, M.lv + 20), now = Date.now(); let sum = 0;
    for (let L = M.lv + 1; L <= to; L++) sum += L * 30;
    if (sum) { X.giftAdd.run(M.mas, sum, 'Đệ tử ' + n + ' lên cấp ' + to, now); }
    const grad = to >= XH.GRAD ? 1 : 0;
    X.sLv.run(to, grad, cid);
    if (grad) { X.giftAdd.run(M.mas, 5000, 'Đệ tử ' + n + ' xuất sư', now); X.giftAdd.run(cid, 3000, 'Xuất sư — tạ ơn sư phụ ' + nameOf(M.mas), now); xpush(cid, { ev: 'gift' }); xpush(cid, { ev: 'mas' }); xpush(M.mas, { ev: 'mas' }); }
    xpush(M.mas, { ev: 'gift' });
  }
  if (old && old.lv !== d.lv) { const pid = PMEM.get(cid); if (pid) partyCast(pid); }
}
function reqList(cid) {
  const out = [];
  for (const r of X.reqTo.all(cid)) out.push({ k: r.k, a: r.a, n: nameOf(r.a), lv: (cardOf(r.a) || {}).lv || 1, x: r.x, ts: r.ts, gn: r.k === 'gi' ? ((X.gGet.get(r.x) || {}).name || '') : '' });
  const g = X.mGet.get(cid);
  if (g && g.role >= 1) for (const r of X.reqTo.all('g:' + g.gid)) out.push({ k: r.k, a: r.a, n: nameOf(r.a), lv: (cardOf(r.a) || {}).lv || 1, x: r.x, ts: r.ts });
  return out;
}
function masInfo(cid) {
  const m = X.sGet.get(cid);
  return { mas: m ? Object.assign(brief(m.mas), { lv0: m.lv0, st: m.st }) : null, dis: X.sOf.all(cid).map(r => Object.assign(brief(r.dis), { lv0: r.lv0, lvm: r.lv, st: r.st })) };
}
function xhState(cid, U) {
  const un = {}; for (const r of X.msgUnread.all(cid)) un[r.a] = { n: nameOf(r.a), c: r.n };
  return { me: cid, admin: !!U.admin, unread: un, reqs: reqList(cid), party: partyView(PMEM.get(cid)), guild: guildOf(cid), gifts: X.giftCnt.get(cid).n,
    mas: masInfo(cid), reps: U.admin ? X.repOpen.get().n : 0, rules: XH };
}
// ---- tổ đội (trong bộ nhớ) ----
function partyView(pid) { const P = pid && PARTY.get(pid); if (!P) return null; return { id: P.id, lead: P.lead, mem: P.mem.map(brief) }; }
function partyCast(pid, extra) { const P = PARTY.get(pid); if (!P) return; const v = partyView(pid); for (const c of P.mem) xpush(c, Object.assign({ ev: 'party', p: v }, extra || {})); }
function partyDrop(cid, why) {
  const pid = PMEM.get(cid), P = pid && PARTY.get(pid); PMEM.delete(cid); clearTimeout(PGONE.get(cid)); PGONE.delete(cid);
  if (!P) return;
  P.mem = P.mem.filter(x => x !== cid);
  xpush(cid, { ev: 'party', p: null, why });
  if (P.mem.length < 2) { for (const c of P.mem) { PMEM.delete(c); xpush(c, { ev: 'party', p: null, why: 'tan' }); } PARTY.delete(pid); return; }
  if (P.lead === cid) P.lead = P.mem.find(online) || P.mem[0];
  partyCast(pid, { note: nameOf(cid) + (why === 'kick' ? ' bị mời ra khỏi tổ đội.' : why === 'off' ? ' mất kết nối quá lâu, đã rời tổ đội.' : ' đã rời tổ đội.') });
}
function gcast(gid, o) { for (const r of X.mOf.all(gid)) xpush(r.cid, o); }
function gsys(gid, s) { const L = GCHAT.get(gid) || []; const m = { ch: 'guild', a: '', an: 'Bang', s, ts: Date.now(), sys: 1 }; L.push(m); if (L.length > 40) L.shift(); GCHAT.set(gid, L); gcast(gid, Object.assign({ ev: 'say' }, m)); }
function joinGuild(cid, gid) {
  if (X.mGet.get(cid)) return 'Người này đã có bang.';
  if (X.mCnt.get(gid).n >= XH.GUILD_MAX) return 'Bang đã đủ ' + XH.GUILD_MAX + ' người.';
  X.mAdd.run(cid, gid, 0, Date.now()); X.reqDelA.run('ga', cid);
  xpush(cid, { ev: 'guild', g: guildOf(cid) }); gsys(gid, nameOf(cid) + ' đã gia nhập bang.');
  return null;
}
function friendCast(cid, on) { for (const r of X.relOf.all(cid, 'fr')) xpush(r.b, { ev: 'fon', cid, n: nameOf(cid), on }); }
function xhDetach(C) {
  const cid = C.xc; if (!cid) return; C.xc = null;
  const S = XC.get(cid); if (S) { S.delete(C); if (S.size) return; XC.delete(cid); }
  friendCast(cid, false);
  const pid = PMEM.get(cid);
  if (pid) { partyCast(pid); PGONE.set(cid, setTimeout(() => { PGONE.delete(cid); if (!online(cid)) partyDrop(cid, 'off'); }, XH.GONE_MS)); }
}
// chống gửi dồn: mỗi nhân vật tối đa 5 câu liền, hồi 1 câu / 1,2 giây
function chatOk(C) { const now = Date.now(); C.ct = Math.min(5, (C.ct == null ? 5 : C.ct) + (now - (C.ctT || now)) / 1200); C.ctT = now; if (C.ct < 1) return false; C.ct--; return true; }

function xhOp(C, m, ok, err) {
  const U = C.user, op = String(m.op || ''), a = isPlain(m.a) ? m.a : {};
  if (op === 'hello') {
    const c = isPlain(a.c) ? a.c : null, n = c ? xtxt(c.n, 24).replace(/\//g, '') : '';
    if (!n) return err('invalid_argument', 'Thiếu tên nhân vật.');
    const cid = U.uid + '/' + n;
    if (C.xc !== cid) { xhDetach(C); C.xc = cid; let S = XC.get(cid); if (!S) XC.set(cid, S = new Set()); const first = !S.size; S.add(C); if (first) friendCast(cid, true); }
    clearTimeout(PGONE.get(cid)); PGONE.delete(cid);
    saveCard(cid, U.uid, n, c); X.spInit.run(cid);
    const pid = PMEM.get(cid); if (pid) partyCast(pid);
    return ok(xhState(cid, U));
  }
  const me = C.xc; if (!me) return err('failed_precondition', 'Chưa vào game.');
  const who = k => { const v = String(a[k] || ''); return CID_RE.test(v) ? v : null; };
  const myCard = () => cardOf(me) || { lv: 1 };
  switch (op) {
    case 'card': { const c = isPlain(a.c) ? a.c : null; if (!c) return err('invalid_argument', 'Thiếu thẻ.'); saveCard(me, U.uid, nameOf(me), c); return ok(); }
    case 'state': return ok(xhState(me, U));
    // ---------- hồ sơ / xem thông tin ----------
    case 'view': {
      const t = who('cid'); if (!t) return err('invalid_argument', 'Mã nhân vật không hợp lệ.');
      const c = cardOf(t); if (!c) return err('not_found', 'Không tìm thấy nhân vật.');
      const g = guildOf(t), M = X.sGet.get(t);
      return ok(Object.assign(c, { on: online(t), g: g ? g.name : '', gid: g ? g.id : 0, grole: g ? g.role : 0, fr: isFriend(me, t), bl: blocked(me, t), party: PMEM.get(t) || 0,
        mas: M ? { n: nameOf(M.mas), cid: M.mas, st: M.st } : null, ndis: X.sAct.get(t).n }));
    }
    // ---------- chat riêng ----------
    case 'dm': {
      const t = who('to'), s = xtxt(a.s, 200);
      if (!t || !s) return err('invalid_argument', 'Tin nhắn trống.');
      if (t === me) return err('invalid_argument', 'Không tự nhắn cho mình.');
      if (!X.cardGet.get(t)) return err('not_found', 'Không tìm thấy nhân vật.');
      if (blocked(t, me)) return err('not_permitted', 'Người này không nhận tin nhắn của bạn.');
      if (blocked(me, t)) return err('not_permitted', 'Bạn đang chặn người này — bỏ chặn để nhắn.');
      if (!chatOk(C)) return err('rate_limited', 'Gửi nhanh quá, chờ một chút.');
      const ts = Date.now(), id = Number(X.msgAdd.run(me, t, s, ts).lastInsertRowid), msg = { id, a: me, an: nameOf(me), b: t, bn: nameOf(t), s, ts };
      xpush(t, { ev: 'dm', m: msg }); const S = XC.get(me); if (S) for (const c of S) if (c !== C) c.send({ t: 'xh', ev: 'dm', m: msg });
      return ok(msg);
    }
    case 'hist': {
      const t = who('cid'); if (!t) return err('invalid_argument', 'Mã nhân vật không hợp lệ.');
      const L = X.msgHist.all(me, t, t, me, 60).reverse(); X.msgRead.run(t, me);
      return ok({ cid: t, n: nameOf(t), on: online(t), bl: blocked(me, t), m: L.map(r => ({ id: r.id, a: r.a, s: r.s, ts: r.ts })) });
    }
    case 'read': { const t = who('cid'); if (t) X.msgRead.run(t, me); return ok(); }
    case 'convs': {
      return ok(X.msgConvs.all(me, me, me, me).map(r => { const l = X.msgById.get(r.mid) || {}; return { cid: r.o, n: nameOf(r.o), on: online(r.o), un: r.un, s: l.s || '', ts: l.ts || 0, mine: l.a === me }; }));
    }
    // ---------- tố cáo (lưu cho chủ game xem) ----------
    case 'report': {
      const t = who('cid'), why = REP_WHY.includes(a.why) ? a.why : 'Khác', note = xtxt(a.note, 300);
      if (!t || t === me) return err('invalid_argument', 'Không tố cáo được nhân vật này.');
      if (hit('rep:' + U.uid, 864e5) > 20) return err('rate_limited', 'Bạn đã gửi nhiều tố cáo hôm nay.');
      const dms = X.msgHist.all(me, t, t, me, 20).reverse().map(r => ({ by: r.a === me ? 'người tố cáo' : 'bị tố cáo', s: r.s, ts: r.ts }));
      const ev = JSON.stringify({ card: brief(t), acc: (Q.userByUid.get(t.slice(0, t.indexOf('/'))) || {}).name || '', dm: dms, wall: X.wBy.all(me, t) });
      const id = Number(X.repAdd.run(me, t, why, note, ev, Date.now()).lastInsertRowid);
      log('Tố cáo #' + id + ': ' + nameOf(me) + ' → ' + nameOf(t) + ' (' + why + ')' + (note ? ': ' + note : ''));
      for (const c of CONNS) if (c.user && c.user.admin && c.xc) c.send({ t: 'xh', ev: 'report', id, n: nameOf(t), why });
      return ok({ id });
    }
    case 'reports': {
      if (!U.admin) return err('not_permitted', 'Chỉ chủ game xem được.');
      return ok(X.repList.all(xint(a.n, 1, 300, 100)).map(r => { let e = {}; try { e = JSON.parse(r.ev); } catch (_) {} return { id: r.id, by: r.by, bn: nameOf(r.by), who: r.who, wn: nameOf(r.who), why: r.why, note: r.note, ev: e, ts: r.ts, done: r.done }; }));
    }
    case 'rdone': { if (!U.admin) return err('not_permitted', 'Chỉ chủ game.'); X.repDone.run(a.done === false ? 0 : 1, xint(a.id, 0, 1e12, 0)); return ok(); }
    // ---------- bạn bè / chặn ----------
    case 'freq': {
      const t = who('to'); if (!t || t === me || !X.cardGet.get(t)) return err('invalid_argument', 'Không kết bạn được với nhân vật này.');
      if (isFriend(me, t)) return err('already_exists', 'Hai người đã là bằng hữu.');
      if (blocked(t, me)) return err('not_permitted', 'Người này không nhận lời mời của bạn.');
      if (blocked(me, t)) return err('not_permitted', 'Bạn đang chặn người này.');
      if (X.relCnt.get(me, 'fr').n >= XH.FR_MAX) return err('limit_reached', 'Danh sách bằng hữu đã đủ ' + XH.FR_MAX + ' người.');
      if (X.reqGet.get('fr', t, me)) { X.reqDel.run('fr', t, me); const now = Date.now(); X.relAdd.run(me, t, 'fr', now); X.relAdd.run(t, me, 'fr', now); xpush(t, { ev: 'fr', cid: me, n: nameOf(me), yes: true }); return ok({ done: true }); }
      X.reqAdd.run('fr', me, t, 0, Date.now()); xpush(t, { ev: 'req', r: { k: 'fr', a: me, n: nameOf(me), lv: myCard().lv } });
      return ok({ done: false });
    }
    case 'facc': {
      const t = who('cid'); if (!t || !X.reqGet.get('fr', t, me)) return err('not_found', 'Lời mời không còn.');
      X.reqDel.run('fr', t, me);
      if (a.yes) {
        if (X.relCnt.get(me, 'fr').n >= XH.FR_MAX || X.relCnt.get(t, 'fr').n >= XH.FR_MAX) return err('limit_reached', 'Danh sách bằng hữu đã đầy.');
        const now = Date.now(); X.relAdd.run(me, t, 'fr', now); X.relAdd.run(t, me, 'fr', now);
      }
      xpush(t, { ev: 'fr', cid: me, n: nameOf(me), yes: !!a.yes });
      return ok();
    }
    case 'fdel': { const t = who('cid'); if (!t) return err('invalid_argument', 'Mã nhân vật không hợp lệ.'); X.relDel.run(me, t, 'fr'); X.relDel.run(t, me, 'fr'); xpush(t, { ev: 'fr', cid: me, n: nameOf(me), del: true }); return ok(); }
    case 'flist': return ok({ fr: X.relOf.all(me, 'fr').map(r => brief(r.b)), bl: X.relOf.all(me, 'bl').map(r => ({ cid: r.b, n: nameOf(r.b) })), reqs: reqList(me) });
    case 'block': {
      const t = who('cid'); if (!t || t === me) return err('invalid_argument', 'Mã nhân vật không hợp lệ.');
      if (a.on === false) { X.relDel.run(me, t, 'bl'); return ok({ on: false }); }
      X.relAdd.run(me, t, 'bl', Date.now()); X.relDel.run(me, t, 'fr'); X.relDel.run(t, me, 'fr');
      for (const k of ['fr', 'ms', 'gi']) { X.reqDel.run(k, t, me); X.reqDel.run(k, me, t); }
      return ok({ on: true });
    }
    // ---------- tổ đội ----------
    case 'pinv': {
      const t = who('to'); if (!t || t === me) return err('invalid_argument', 'Không mời được nhân vật này.');
      if (!online(t)) return err('unavailable', 'Người này không trực tuyến.');
      if (blocked(t, me)) return err('not_permitted', 'Người này không nhận lời mời của bạn.');
      if (PMEM.get(t)) return err('already_exists', nameOf(t) + ' đã ở trong một tổ đội.');
      const pid = PMEM.get(me), P = pid && PARTY.get(pid);
      if (P && P.lead !== me) return err('not_permitted', 'Chỉ đội trưởng được mời người vào đội.');
      if (P && P.mem.length >= XH.PARTY) return err('limit_reached', 'Tổ đội đã đủ ' + XH.PARTY + ' người.');
      let I = PINV.get(t); if (!I) PINV.set(t, I = new Map()); I.set(me, Date.now());
      xpush(t, { ev: 'pinv', a: me, n: nameOf(me), lv: myCard().lv, cnt: P ? P.mem.length : 1 });
      return ok();
    }
    case 'pans': {
      const f = who('from'), I = PINV.get(me), t0 = f && I && I.get(f);
      if (I && f) I.delete(f);
      if (!t0 || Date.now() - t0 > XH.INV_MS) return err('not_found', 'Lời mời tổ đội đã hết hạn.');
      if (!a.yes) { xpush(f, { ev: 'pno', cid: me, n: nameOf(me) }); return ok(); }
      if (PMEM.get(me)) return err('already_exists', 'Bạn đã ở trong một tổ đội — rời đội cũ trước.');
      let pid = PMEM.get(f), P = pid && PARTY.get(pid);
      if (P && P.lead !== f) return err('not_permitted', 'Người mời không còn là đội trưởng.');
      if (!P) { pid = ++partySeq; P = { id: pid, lead: f, mem: [f] }; PARTY.set(pid, P); PMEM.set(f, pid); }
      if (P.mem.length >= XH.PARTY) return err('limit_reached', 'Tổ đội đã đủ người.');
      P.mem.push(me); PMEM.set(me, pid); PINV.delete(me);
      partyCast(pid, { note: nameOf(me) + ' đã vào tổ đội.' });
      return ok(partyView(pid));
    }
    case 'pleave': partyDrop(me, 'leave'); return ok();
    case 'pkick': {
      const t = who('cid'), pid = PMEM.get(me), P = pid && PARTY.get(pid);
      if (!P || P.lead !== me) return err('not_permitted', 'Chỉ đội trưởng được mời người ra.');
      if (!t || t === me || PMEM.get(t) !== pid) return err('invalid_argument', 'Người này không ở trong đội.');
      partyDrop(t, 'kick'); return ok();
    }
    case 'plead': {
      const t = who('cid'), pid = PMEM.get(me), P = pid && PARTY.get(pid);
      if (!P || P.lead !== me) return err('not_permitted', 'Chỉ đội trưởng được nhường chức.');
      if (!t || PMEM.get(t) !== pid) return err('invalid_argument', 'Người này không ở trong đội.');
      P.lead = t; partyCast(pid, { note: nameOf(t) + ' trở thành đội trưởng.' }); return ok();
    }
    case 'pexp': {   // chia kinh nghiệm: báo đồng đội (cùng bản đồ, ở gần thì máy họ tự cộng)
      const pid = PMEM.get(me), P = pid && PARTY.get(pid); if (!P) return ok(0);
      const now = Date.now(); if (now - (C.pxT || 0) < 150) return ok(0); C.pxT = now;
      const o = { ev: 'pexp', a: me, n: xint(a.n, 1, 1e8, 1), m: xtxt(a.m, 24), x: xint(a.x, -1e6, 1e6, 0), z: xint(a.z, -1e6, 1e6, 0) };
      let k = 0; for (const c of P.mem) if (c !== me && online(c)) { xpush(c, o); k++; }
      return ok(k);
    }
    // ---------- kênh đội / bang ----------
    case 'say': {
      const s = xtxt(a.s, 200), ch = a.ch === 'guild' ? 'guild' : 'team'; if (!s) return err('invalid_argument', 'Tin nhắn trống.');
      if (!chatOk(C)) return err('rate_limited', 'Gửi nhanh quá, chờ một chút.');
      const msg = { ch, a: me, an: nameOf(me), s, ts: Date.now() };
      if (ch === 'team') { const pid = PMEM.get(me), P = pid && PARTY.get(pid); if (!P) return err('failed_precondition', 'Bạn chưa có tổ đội.'); for (const c of P.mem) xpush(c, Object.assign({ ev: 'say' }, msg)); return ok(); }
      const g = X.mGet.get(me); if (!g) return err('failed_precondition', 'Bạn chưa vào bang.');
      const L = GCHAT.get(g.gid) || []; L.push(msg); if (L.length > 40) L.shift(); GCHAT.set(g.gid, L);
      gcast(g.gid, Object.assign({ ev: 'say' }, msg)); return ok();
    }
    // ---------- bang hội ----------
    case 'gcreate': {
      const name = xtxt(a.name, 16);
      if (!/^[\p{L}\p{N} ]{2,16}$/u.test(name)) return err('invalid_argument', 'Tên bang 2–16 chữ, chỉ gồm chữ, số và dấu cách.');
      if (X.mGet.get(me)) return err('already_exists', 'Bạn đang ở trong một bang.');
      if ((myCard().lv || 1) < XH.GUILD_LV) return err('failed_precondition', 'Cần đạt cấp ' + XH.GUILD_LV + ' để lập bang.');
      if (X.gByL.get(name.toLowerCase())) return err('already_exists', 'Tên bang đã có người dùng.');
      const now = Date.now(), gid = Number(X.gAdd.run(name, name.toLowerCase(), me, '', now).lastInsertRowid);
      X.mAdd.run(me, gid, 2, now); X.reqDelA.run('ga', me);
      gsys(gid, nameOf(me) + ' lập bang ' + name + '.');
      return ok(guildOf(me));
    }
    case 'glist': return ok(X.gList.all().map(g => ({ id: g.id, name: g.name, n: g.n, lead: nameOf(g.lead), notice: g.notice })));
    case 'ginfo': {
      const my = X.mGet.get(me), gid = xint(a.gid, 0, 1e12, 0) || (my && my.gid); const g = gid && X.gGet.get(gid);
      if (!g) return err('not_found', 'Không tìm thấy bang.');
      const mine = !!(my && my.gid === g.id);
      return ok({ id: g.id, name: g.name, lead: g.lead, notice: g.notice, ts: g.ts, mine, role: mine ? my.role : -1, max: XH.GUILD_MAX,
        mem: X.mOf.all(g.id).map(r => Object.assign(brief(r.cid), { role: r.role, jt: r.ts })),
        chat: mine ? GCHAT.get(g.id) || [] : [], apps: mine && my.role >= 1 ? X.reqTo.all('g:' + g.id).map(r => Object.assign(brief(r.a), { ts: r.ts })) : [],
        applied: !!X.reqGet.get('ga', me, 'g:' + g.id) });
    }
    case 'gapply': {
      const gid = xint(a.gid, 0, 1e12, 0), g = X.gGet.get(gid); if (!g) return err('not_found', 'Không tìm thấy bang.');
      if (X.mGet.get(me)) return err('already_exists', 'Bạn đang ở trong một bang.');
      if (X.mCnt.get(gid).n >= XH.GUILD_MAX) return err('limit_reached', 'Bang đã đủ người.');
      X.reqAdd.run('ga', me, 'g:' + gid, gid, Date.now());
      for (const r of X.mOf.all(gid)) if (r.role >= 1) xpush(r.cid, { ev: 'req', r: { k: 'ga', a: me, n: nameOf(me), lv: myCard().lv, x: gid } });
      return ok({ name: g.name });
    }
    case 'gacc': {
      const t = who('cid'), my = X.mGet.get(me); if (!my || my.role < 1) return err('not_permitted', 'Chỉ bang chủ / phó bang duyệt đơn.');
      if (!t || !X.reqGet.get('ga', t, 'g:' + my.gid)) return err('not_found', 'Đơn xin vào bang không còn.');
      X.reqDel.run('ga', t, 'g:' + my.gid);
      if (a.yes) { const e = joinGuild(t, my.gid); if (e) return err('failed_precondition', e); }
      else xpush(t, { ev: 'guild', g: null, note: 'Bang ' + X.gGet.get(my.gid).name + ' chưa nhận đơn của bạn.' });
      return ok();
    }
    case 'ginv': {
      const t = who('to'), my = X.mGet.get(me); if (!my || my.role < 1) return err('not_permitted', 'Chỉ bang chủ / phó bang được mời.');
      if (!t || t === me || !X.cardGet.get(t)) return err('invalid_argument', 'Không mời được nhân vật này.');
      if (X.mGet.get(t)) return err('already_exists', nameOf(t) + ' đã có bang.');
      if (blocked(t, me)) return err('not_permitted', 'Người này không nhận lời mời của bạn.');
      X.reqAdd.run('gi', me, t, my.gid, Date.now());
      xpush(t, { ev: 'req', r: { k: 'gi', a: me, n: nameOf(me), lv: myCard().lv, x: my.gid, gn: X.gGet.get(my.gid).name } });
      return ok();
    }
    case 'gjoin': {
      const f = who('from'), r = f && X.reqGet.get('gi', f, me); if (!r) return err('not_found', 'Lời mời vào bang không còn.');
      X.reqDel.run('gi', f, me); if (!a.yes) return ok();
      if (!X.gGet.get(r.x)) return err('not_found', 'Bang không còn.');
      const e = joinGuild(me, r.x); if (e) return err('failed_precondition', e === 'Người này đã có bang.' ? 'Bạn đang ở trong một bang.' : e);
      return ok(guildOf(me));
    }
    case 'gleave': {
      const my = X.mGet.get(me); if (!my) return err('failed_precondition', 'Bạn chưa vào bang.');
      const n = X.mCnt.get(my.gid).n;
      if (my.role === 2 && n > 1) return err('failed_precondition', 'Bang chủ phải nhường chức trước khi rời bang (hoặc giải tán bang).');
      X.mDel.run(me); xpush(me, { ev: 'guild', g: null });
      if (n <= 1) { X.gDel.run(my.gid); X.reqDelB.run('g:' + my.gid); GCHAT.delete(my.gid); } else gsys(my.gid, nameOf(me) + ' đã rời bang.');
      return ok();
    }
    case 'gkick': {
      const t = who('cid'), my = X.mGet.get(me), th = t && X.mGet.get(t);
      if (!my || my.role < 1 || !th || th.gid !== my.gid || th.role >= my.role) return err('not_permitted', 'Không đủ quyền mời người này ra khỏi bang.');
      X.mDel.run(t); xpush(t, { ev: 'guild', g: null, note: 'Bạn đã bị mời ra khỏi bang ' + X.gGet.get(my.gid).name + '.' });
      gsys(my.gid, nameOf(t) + ' bị mời ra khỏi bang.'); return ok();
    }
    case 'grole': {
      const t = who('cid'), role = xint(a.role, 0, 2, 0), my = X.mGet.get(me), th = t && X.mGet.get(t);
      if (!my || my.role !== 2 || !th || th.gid !== my.gid || t === me) return err('not_permitted', 'Chỉ bang chủ được phong chức.');
      if (role === 2) { X.mRole.run(2, t); X.mRole.run(1, me); X.gLead.run(t, my.gid); gsys(my.gid, nameOf(me) + ' nhường chức bang chủ cho ' + nameOf(t) + '.'); xpush(me, { ev: 'guild', g: guildOf(me) }); }
      else { X.mRole.run(role, t); gsys(my.gid, nameOf(t) + (role ? ' được phong phó bang.' : ' trở lại làm bang chúng.')); }
      xpush(t, { ev: 'guild', g: guildOf(t) }); return ok();
    }
    case 'gnotice': {
      const my = X.mGet.get(me); if (!my || my.role < 1) return err('not_permitted', 'Chỉ bang chủ / phó bang sửa thông báo.');
      X.gNotice.run(xtxt(a.s, 160), my.gid); gcast(my.gid, { ev: 'gup' }); return ok();
    }
    case 'gdisband': {
      const my = X.mGet.get(me); if (!my || my.role !== 2) return err('not_permitted', 'Chỉ bang chủ giải tán được bang.');
      const g = X.gGet.get(my.gid), L = X.mOf.all(my.gid);
      X.mDelG.run(my.gid); X.gDel.run(my.gid); X.reqDelB.run('g:' + my.gid); GCHAT.delete(my.gid);
      db.prepare("DELETE FROM xh_req WHERE k = 'gi' AND x = ?").run(my.gid);
      for (const r of L) xpush(r.cid, { ev: 'guild', g: null, note: 'Bang ' + g.name + ' đã giải tán.' });
      return ok();
    }
    // ---------- sư đồ ----------
    case 'mreq': {   // mình xin người kia nhận làm đệ tử
      const t = who('to'); if (!t || t === me) return err('invalid_argument', 'Không bái sư được nhân vật này.');
      const mc = myCard(), tc = cardOf(t); if (!tc) return err('not_found', 'Không tìm thấy nhân vật.');
      const cur = X.sGet.get(me);
      if (cur && cur.st === 0) return err('already_exists', 'Bạn đang có sư phụ (' + nameOf(cur.mas) + ').');
      if (cur && cur.st === 1) return err('failed_precondition', 'Bạn đã xuất sư.');
      if (mc.lv >= XH.GRAD) return err('failed_precondition', 'Chỉ nhân vật dưới cấp ' + XH.GRAD + ' mới bái sư.');
      if (tc.lv < XH.MAS_LV || tc.lv < mc.lv + XH.MAS_GAP) return err('failed_precondition', 'Sư phụ cần từ cấp ' + XH.MAS_LV + ' và hơn bạn ít nhất ' + XH.MAS_GAP + ' cấp.');
      if (X.sAct.get(t).n >= XH.MAX_DIS) return err('limit_reached', nameOf(t) + ' đã đủ ' + XH.MAX_DIS + ' đệ tử.');
      if (blocked(t, me)) return err('not_permitted', 'Người này không nhận lời của bạn.');
      X.reqAdd.run('ms', me, t, 0, Date.now()); xpush(t, { ev: 'req', r: { k: 'ms', a: me, n: nameOf(me), lv: mc.lv } });
      return ok();
    }
    case 'macc': {
      const t = who('cid'); if (!t || !X.reqGet.get('ms', t, me)) return err('not_found', 'Lời bái sư không còn.');
      X.reqDel.run('ms', t, me);
      if (!a.yes) { xpush(t, { ev: 'mas', note: nameOf(me) + ' chưa nhận bạn làm đệ tử.' }); return ok(); }
      const dc = cardOf(t) || { lv: 1 }, cur = X.sGet.get(t);
      if (cur && cur.st === 0) return err('already_exists', nameOf(t) + ' đã có sư phụ.');
      if (X.sAct.get(me).n >= XH.MAX_DIS) return err('limit_reached', 'Bạn đã đủ ' + XH.MAX_DIS + ' đệ tử.');
      X.sAdd.run(t, me, dc.lv, dc.lv, Date.now());
      xpush(t, { ev: 'mas', note: nameOf(me) + ' đã nhận bạn làm đệ tử.' }); xpush(me, { ev: 'mas' });
      return ok();
    }
    case 'mquit': {
      const t = who('cid'); if (!t) return err('invalid_argument', 'Mã nhân vật không hợp lệ.');
      X.sDel.run(me, t); X.sDel.run(t, me); xpush(t, { ev: 'mas', note: nameOf(me) + ' đã cắt đứt quan hệ sư đồ.' }); return ok();
    }
    case 'minfo': return ok(masInfo(me));
    case 'gifts': {   // nhận quà (bạc) đang chờ: xoá ngay khi đọc để không nhận hai lần
      const L = X.giftOf.all(me); for (const g of L) X.giftDel.run(g.id);
      return ok(L.map(g => ({ silver: g.silver, why: g.why, ts: g.ts })));
    }
    // ---------- không gian ----------
    case 'space': {
      const t = who('cid') || me, c = cardOf(t); if (!c) return err('not_found', 'Không tìm thấy nhân vật.');
      X.spInit.run(t); if (t !== me) X.spView.run(t);
      const sp = X.spGet.get(t), g = guildOf(t), M = X.sGet.get(t), day = Math.floor(Date.now() / 864e5);
      return ok({ cid: t, n: c.n, lv: c.lv, f: c.f, fac: c.fac, sx: c.sx, pow: c.pow, on: online(t), seen: c.ts, sig: sp.sig, likes: sp.likes, views: sp.views,
        liked: !!X.likeGet.get(t, me, day), g: g ? g.name : '', mas: M ? nameOf(M.mas) : '', dis: X.sOf.all(t).map(r => nameOf(r.dis)), nfr: X.relCnt.get(t, 'fr').n,
        wall: X.wOf.all(t).map(r => ({ id: r.id, by: r.by, n: nameOf(r.by), s: r.s, ts: r.ts })) });
    }
    case 'sig': { X.spInit.run(me); X.spSig.run(xtxt(a.s, 80), me); return ok(); }
    case 'like': {
      const t = who('cid'); if (!t || t === me || !X.cardGet.get(t)) return err('invalid_argument', 'Không thích được không gian này.');
      X.spInit.run(t); const r = X.likeAdd.run(t, me, Math.floor(Date.now() / 864e5));
      if (!r.changes) return err('already_exists', 'Hôm nay bạn đã thích không gian này rồi.');
      X.spLike.run(t); xpush(t, { ev: 'like', a: me, n: nameOf(me) }); return ok(X.spGet.get(t).likes);
    }
    case 'wall': {
      const t = who('cid') || me, s = xtxt(a.s, 120); if (!s) return err('invalid_argument', 'Lời nhắn trống.');
      if (!X.cardGet.get(t)) return err('not_found', 'Không tìm thấy nhân vật.');
      if (blocked(t, me)) return err('not_permitted', 'Người này không nhận lời nhắn của bạn.');
      if (!chatOk(C)) return err('rate_limited', 'Gửi nhanh quá, chờ một chút.');
      const id = Number(X.wAdd.run(t, me, s, Date.now()).lastInsertRowid); X.wTrim.run(t, t);
      if (t !== me) xpush(t, { ev: 'wall', a: me, n: nameOf(me), s });
      return ok({ id });
    }
    case 'wdel': { const r = X.wGet.get(xint(a.id, 0, 1e12, 0)); if (!r || (r.cid !== me && r.by !== me && !U.admin)) return err('not_permitted', 'Không xoá được lời nhắn này.'); X.wDel.run(xint(a.id, 0, 1e12, 0)); return ok(); }
  }
  return err('invalid_argument', 'Thao tác xã hội không rõ: ' + op.slice(0, 20));
}
function leaveRoom(c, name) {
  if (!c.rooms.has(name)) return;
  c.rooms.delete(name); const R = ROOMS.get(name); if (!R) return;
  R.members.delete(c.peer); R.dirty.delete(c.peer);
  if (!R.members.size) { ROOMS.delete(name); return; }
  const s = JSON.stringify({ t: 'pl', r: name, peer: c.peer }); const pk = packet(s); for (const x of R.members.values()) x.sendPacket(pk);
}
// gom thay đổi trạng thái (vị trí, động tác…) gửi đi ~20 lần mỗi giây
let flushT = null;
function flushSoon() { if (!flushT) flushT = setTimeout(flushPresence, 50); }
function flushPresence() {
  flushT = null;
  for (const R of ROOMS.values()) {
    if (!R.dirty.size) continue;
    const ent = [];
    for (const p of R.dirty) { const c = R.members.get(p), st = c && c.rooms.get(R.name); if (st) { ent.push({ e: [p, st.presence, c.user.uid], k: st.mk, k0: st.k0 }); st.k0 = undefined; } }
    R.dirty.clear(); if (!ent.length) continue;
    if (!byMap(R)) { const pk = packet(JSON.stringify({ t: 'pu', r: R.name, l: ent.map(x => x.e) })); for (const c of R.members.values()) c.sendPacket(pk); continue; }
    // phòng chung: chỉ gửi vị trí người cùng bản đồ (người ở bản đồ khác game cũng không vẽ) → đỡ băng thông rất nhiều
    const cache = new Map();
    for (const c of R.members.values()) {
      const ck = c.rooms.get(R.name).mk; let s = cache.get(ck);
      if (s === undefined) {
        const l = ent.filter(x => x.k === '*' || (ck !== '*' && (x.k === ck || x.k0 === ck))).map(x => x.e);
        s = l.length ? packet(JSON.stringify({ t: 'pu', r: R.name, l })) : null; cache.set(ck, s);
      }
      if (s) c.sendPacket(s);
    }
  }
}
// khoá bản đồ của một người trong phòng chung (presence.p.m của game; chưa vào game = '*')
const byMap = R => R.name === '' && CFG.lobbyByMap !== false;
function mapKey(v) { const P = v && v.p; return P && typeof P === 'object' ? (typeof P.m === 'string' && P.m ? P.m.slice(0, 64) : 'vanlang') : '*'; }
// vừa đổi bản đồ / vừa vào game: gửi ngay trạng thái mọi người cùng bản đồ
function resync(c, R, k) {
  if (k === '*') return; const l = [];
  for (const x of R.members.values()) { if (x === c) continue; const s2 = x.rooms.get(R.name); if (s2 && (s2.mk === k || s2.mk === '*')) l.push([x.peer, s2.presence, x.user.uid]); }
  if (l.length) c.sendRaw(JSON.stringify({ t: 'pu', r: R.name, l }));
}
// giữ kết nối sống qua nginx / Cloudflare; ngắt máy khách im lặng quá 75 giây
setInterval(() => {
  const now = Date.now(), ping = frame(0x09, Buffer.alloc(0));
  for (const c of CONNS) { if (now - c.alive > 75000) { c.sock.destroy(); c.cleanup(); } else c.write(ping); }
}, 25000).unref();

// ======================= KHỞI ĐỘNG =======================
function start() {
  const server = http.createServer(async (req, res) => {
    let url; try { url = new URL(req.url, 'http://x'); } catch (e) { res.writeHead(400); return res.end(); }
    if (CFG.accessLog) log(clientIp(req), req.method, url.pathname, req.headers.range || '');
    try {
      if (url.pathname.startsWith('/api/')) return await api(req, res, url);
      if (url.pathname === '/ws') { res.writeHead(426, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('Cần kết nối WebSocket.'); }
      return await handleStatic(req, res, url);
    } catch (e) {
      console.error('Lỗi xử lý ' + url.pathname + ':', e);
      if (!res.headersSent) { res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('Lỗi máy chủ.'); } else res.destroy();
    }
  });
  server.on('upgrade', onUpgrade);
  server.on('clientError', (e, sock) => { try { sock.end('HTTP/1.1 400 Bad Request\r\n\r\n'); } catch (_) {} });
  server.keepAliveTimeout = 65000; server.headersTimeout = 70000; server.requestTimeout = 0;
  server.on('error', e => {
    if (e.code === 'EADDRINUSE') console.error('Cổng ' + CFG.port + ' đang bị chương trình khác dùng. Đổi "port" trong config.json hoặc tắt chương trình kia.');
    else if (e.code === 'EACCES') console.error('Không có quyền mở cổng ' + CFG.port + ' (cổng dưới 1024 cần quyền quản trị). Dùng cổng 8080 và đặt nginx phía trước.');
    else console.error(e);
    process.exit(1);
  });
  server.listen(CFG.port, CFG.host, () => {
    const hasGame = fs.existsSync(INDEX);
    log('Hào Kiệt Đại Việt — máy chủ đang chạy: http://' + (CFG.host === '0.0.0.0' ? 'localhost' : CFG.host) + ':' + CFG.port);
    log('Thư mục game: ' + PUB + (hasGame ? '' : '  (CHƯA CÓ index.html — hãy chép tệp game vào đây)'));
    log('Dữ liệu: ' + path.join(DATA, 'hkdv.sqlite') + ' · ' + Q.userCount.get().n + ' tài khoản · ' + Q.docCount.get().n + ' tài liệu');
    log('Chủ game: ' + (CFG.admins.length ? CFG.admins.join(', ') : '(chưa đặt — thêm "admins" trong config.json hoặc chạy: node server.js admin <tên>)') + (CFG._file ? '' : ' · đang dùng cấu hình mặc định'));
  });
  let stopping = false;
  const stop = () => {
    if (stopping) return; stopping = true; log('Đang tắt máy chủ…');
    for (const c of CONNS) c.close(1001, 'server restart');
    server.close(); setTimeout(() => { try { db.close(); } catch (e) {} process.exit(0); }, 400);
  };
  process.on('SIGINT', stop); process.on('SIGTERM', stop);
}

// ======================= LỆNH QUẢN TRỊ =======================
async function cli(a) {
  const cmd = a[0], name = String(a[1] || '').toLowerCase(), onoff = v => v == null || /^(on|1|true|bat|bật|yes|co|có)$/i.test(v);
  const need = () => { const u = Q.userGet.get(name); if (!u) { console.error('Không có tài khoản "' + name + '".'); process.exit(1); } return u; };
  const day = t => t ? new Date(t).toISOString().slice(0, 16).replace('T', ' ') : '—';
  switch (cmd) {
    case 'users': case 'list': {
      const L = Q.userList.all(); console.log(L.length + ' tài khoản:');
      for (const u of L) console.log('  ' + u.name.padEnd(20) + (isAdmin(u) ? ' [chủ game]' : '          ') + (u.banned ? ' [khoá]' : '       ') + '  tạo ' + day(u.created) + '  vào gần nhất ' + day(u.last));
      return 0;
    }
    case 'passwd': case 'adduser': {
      const pw = String(a[2] || '');
      if (!NAME_RE.test(name) || pw.length < 3) { console.error('Dùng: node server.js passwd <tên> <mật khẩu mới>'); return 1; }
      const h = await hashPw(pw), u = Q.userGet.get(name);
      if (u) { Q.userPw.run(h.salt, h.hash, name); Q.sesDelUid.run(u.uid); console.log('Đã đổi mật khẩu "' + name + '" (các phiên cũ đã bị đăng xuất).'); }
      else { Q.userAdd.run(name, newUid(), h.salt, h.hash, Date.now(), 0); console.log('Đã tạo tài khoản "' + name + '".'); }
      return 0;
    }
    case 'admin': { const u = need(), v = onoff(a[2]) ? 1 : 0; Q.userAdmin.run(v, name); console.log((v ? 'Đã cho ' : 'Đã bỏ quyền chủ game của ') + '"' + name + '"' + (v ? ' quyền chủ game.' : '.') + ' Người đó cần tải lại trang.'); return u ? 0 : 1; }
    case 'ban': { const u = need(), v = onoff(a[2]) ? 1 : 0; Q.userBan.run(v, name); if (v) Q.sesDelUid.run(u.uid); console.log(v ? 'Đã khoá "' + name + '".' : 'Đã mở khoá "' + name + '".'); return 0; }
    case 'backup': {
      const out = path.resolve(a[1] || path.join(DATA, 'backup-' + new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '') + '.sqlite'));
      if (fs.existsSync(out)) { console.error('Tệp đã có: ' + out); return 1; }
      db.exec("VACUUM INTO '" + out.replace(/'/g, "''") + "'"); console.log('Đã sao lưu: ' + out + ' (' + (fs.statSync(out).size / 1048576).toFixed(1) + ' MB)'); return 0;
    }
    case 'reports': case 'tocao': {   // bản 395: xem tố cáo của người chơi
      const L = X.repList.all(+a[1] || 50); if (!L.length) { console.log('Chưa có tố cáo nào.'); return 0; }
      for (const r of L) { let e = {}; try { e = JSON.parse(r.ev); } catch (_) {}
        console.log('#' + r.id + (r.done ? ' [đã xử lý]' : ' [MỚI]') + '  ' + day(r.ts) + '  ' + nameOf(r.by) + ' tố cáo ' + nameOf(r.who) + (e.acc ? ' (tài khoản ' + e.acc + ')' : '') + ' — ' + r.why + (r.note ? ': ' + r.note : ''));
        for (const d of (e.dm || []).slice(-6)) console.log('      ' + d.by + ': ' + d.s); }
      return 0;
    }
    default:
      console.log(['Hào Kiệt Đại Việt — lệnh quản trị (chạy trong thư mục máy chủ):',
        '  node server.js                      chạy máy chủ',
        '  node server.js users                xem danh sách tài khoản',
        '  node server.js passwd <tên> <mk>    đặt lại mật khẩu (chưa có thì tạo mới)',
        '  node server.js admin <tên> [on|off] cho / bỏ quyền chủ game',
        '  node server.js ban <tên> [on|off]   khoá / mở khoá tài khoản',
        '  node server.js backup [tệp]         sao lưu cơ sở dữ liệu (chạy được khi máy chủ đang chạy)',
        '  node server.js reports [số]         xem tố cáo của người chơi (mới nhất trước)'].join('\n'));
      return cmd && cmd !== 'help' ? 1 : 0;
  }
}

if (process.argv.length > 2) cli(process.argv.slice(2)).then(c => { try { db.close(); } catch (e) {} process.exit(c || 0); }, e => { console.error(e); process.exit(1); });
else start();
