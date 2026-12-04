/* =====================================================================
   thoi_tiet_that.js — (1) gộp nhiều phần thưởng vào MỘT hộp nhận thưởng
                       (2) mưa dày, rõ hơn; tiếng mưa nhỏ và êm hơn
                       (3) thời tiết theo trời thật nơi người chơi đang ở
   Không sửa maps/hoian.js (khối thời tiết HK.WX) hay engine/hop_thuong.js: chỉ bọc từ ngoài.
   ===================================================================== */
(function (HK) {
  'use strict';
  if (!HK || HK._ttThat) return; HK._ttThat = true;

  // ---------------- (1) GỘP PHẦN THƯỞNG ----------------
  // Mọi lời gọi HK.hud.reward tới gần nhau (nhiệm vụ trả nhiều món, mở rương, thưởng chương…) được gom
  // thành một hộp "Chúc mừng nhận được" duy nhất: bấm một lần là nhận hết.
  function wrapReward() {
    const H = HK.hud; if (!H || !H.reward || H.reward._gop) return !!(H && H.reward && H.reward._gop);
    const r0 = H.reward.bind(H); let buf = [], tmr = 0, first = 0;
    const flush = () => {
      tmr = 0; const L = buf; buf = []; if (!L.length) return;
      if (L.length === 1) return r0(L[0]);
      const items = [], mount = [], closes = [], notes = [], seen = new Map();
      for (const o of L) {
        for (const it of (o.items || [])) {   // cùng loại cùng tên thì cộng số lượng
          const k = (it.k || '') + '|' + (it.name || '') + '|' + (it.q || '') + '|' + (it.html ? it.html.length : 0);
          if (!it.html && seen.has(k)) { const a = seen.get(k); a.n = (+a.n || 1) + (+it.n || 1); continue; }
          const c = Object.assign({}, it); items.push(c); if (!it.html) seen.set(k, c);
        }
        for (const m of (o.mount || [])) mount.push(m);
        if (o.onClose) closes.push(o.onClose);
        if (o.note) notes.push(o.note); else if (o.desc) notes.push(o.desc);
      }
      const titles = [...new Set(L.map(o => o.title).filter(Boolean))];
      r0({ title: titles.length === 1 ? titles[0] : (mount.length ? 'Mở Thú Cưỡi Mới' : 'Chúc mừng nhận được'),
        items, mount: mount.length ? mount : undefined, desc: mount.length ? (L.find(o => o.desc) || {}).desc : undefined,
        note: [...new Set(notes)].slice(0, 3).join(' · ') || undefined,
        onClose: () => { for (const f of closes) try { f(); } catch (e) { console.warn(e); } } });
    };
    H.reward = function (o) {
      if (!o || o.now) return r0(o);
      buf.push(o); const t = performance.now(); if (!tmr) first = t;
      clearTimeout(tmr); tmr = setTimeout(flush, t - first > 1500 ? 0 : 450);   // chờ 0,45 s xem còn thưởng nữa không (tối đa 1,5 s)
    };
    H.reward._gop = true; return true;
  }
  (function tryR(n) { if (!wrapReward() && n < 100) setTimeout(() => tryR(n + 1), 200); })(0);

  // ---------------- (2) MƯA DÀY + TIẾNG MƯA ÊM ----------------
  const RAIN_ALPHA = 1.9, RAIN_LEN = 1.55, SPLASH = 1.7;
  let G = null, extra = [];
  function findWx() {
    const sc = HK.R && HK.R.scene; if (!sc) return null;
    if (G && G.parent === sc) return G;
    G = null; extra = []; for (const o of sc.children) if (o.name === 'weather') { G = o; break; }
    if (!G) return null;
    const rain = G.children.find(o => o.isLineSegments); if (!rain) return G;
    // thêm 3 lớp vệt mưa: hai lớp lệch chỗ (dày gấp ba), mỗi vệt được tô đậm thêm 1 điểm ảnh bên cạnh
    const m0 = rain.material;
    for (const [sx, sz, off] of [[0.37, 0.61, 1], [0.71, 0.23, 0], [0.71, 0.23, 1]]) {
      const U = Object.assign({}, m0.uniforms, { uA: { value: 0 }, uSh: { value: new THREE.Vector2(sx * 9000, sz * 9000) }, uOff: { value: 0 }, uOn: { value: off } });
      const vs = m0.vertexShader
        .replace('uniform float uN;', 'uniform float uN; uniform vec2 uSh; uniform float uOff, uOn;')
        .replace('wrap(aS.x * 9000.0, uC.x, uB)', 'wrap(aS.x * 9000.0 + uSh.x, uC.x, uB)')
        .replace('wrap(aS.y * 9000.0, uC.z, uB)', 'wrap(aS.y * 9000.0 + uSh.y, uC.z, uB)')
        .replace(/gl_Position = projectionMatrix \* modelViewMatrix \* vec4\(p, 1\.0\); \}$/, 'gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); gl_Position.x += uOff * uOn * gl_Position.w; }');
      const m = new THREE.ShaderMaterial({ uniforms: U, vertexShader: vs, fragmentShader: m0.fragmentShader, transparent: true, depthWrite: false, depthTest: true, fog: false });
      const r = new THREE.LineSegments(rain.geometry, m); r.frustumCulled = false; r.renderOrder = 8; G.add(r); extra.push({ r, U });
    }
    // lớp gốc cũng được tô đậm thêm 1 điểm ảnh
    { const U = Object.assign({}, m0.uniforms, { uA: { value: 0 }, uSh: { value: new THREE.Vector2(0, 0) }, uOff: { value: 0 }, uOn: { value: 1 } });
      const vs = m0.vertexShader.replace('uniform float uN;', 'uniform float uN; uniform vec2 uSh; uniform float uOff, uOn;')
        .replace(/gl_Position = projectionMatrix \* modelViewMatrix \* vec4\(p, 1\.0\); \}$/, 'gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); gl_Position.x += uOff * uOn * gl_Position.w; }');
      const m = new THREE.ShaderMaterial({ uniforms: U, vertexShader: vs, fragmentShader: m0.fragmentShader, transparent: true, depthWrite: false, depthTest: true, fog: false });
      const r = new THREE.LineSegments(rain.geometry, m); r.frustumCulled = false; r.renderOrder = 8; G.add(r); extra.push({ r, U }); }
    G.userData.rain = rain; G.userData.spl = G.children.find(o => o.isPoints);
    return G;
  }
  function boostRain() {
    const g = findWx(); if (!g || !g.visible || !g.userData.rain) return;
    const rain = g.userData.rain, U = rain.material.uniforms;
    // khối thời tiết đặt lại uniform mỗi khung → nhân thêm ngay sau đó
    U.uA.value = Math.min(0.85, U.uA.value * RAIN_ALPHA); U.uLen.value *= RAIN_LEN;
    const W = innerWidth || 1000, px = 1.6 / W;   // 1 điểm ảnh CSS theo toạ độ màn
    for (const e of extra) { e.r.visible = rain.visible; e.U.uOff.value = px * (e.U.uOn.value ? 1 : 0); e.U.uA.value = U.uA.value * 0.85; }
    const sp = g.userData.spl; if (sp && sp.material.uniforms) { const S = sp.material.uniforms; S.uA.value = Math.min(0.8, S.uA.value * SPLASH); S.uPx.value *= 1.35; }
  }
  function wrapSky() {
    const R = HK.R; if (!R || !R.updateSky || R.updateSky._ttRain) return !!(R && R.updateSky && R.updateSky._ttRain);
    const u0 = R.updateSky; R.updateSky = function () { const r = u0.apply(this, arguments); try { boostRain(); } catch (e) { } return r; };
    R.updateSky._ttRain = true; return true;
  }
  (function tryS(n) { if (!wrapSky() && n < 100) setTimeout(() => tryS(n + 1), 200); })(0);

  // tiếng mưa: nguồn tiếng ồn lặp nối vào bộ lọc thông cao 500 Hz chính là tiếng mưa của khối thời tiết.
  // Chen vào giữa: lọc bớt tiếng rít (thông thấp ~1,3 kHz), thêm tiếng lộp độp nhẹ, giảm còn ~30 % âm lượng.
  const RAIN_VOL = 0.3;
  function wrapAudio() {
    const A = HK.audio; if (!A || !A.ctx) return false; const c = A.ctx; if (c._ttRain) return true; c._ttRain = true;
    const mk = c.createBufferSource.bind(c);
    c.createBufferSource = function () {
      const s = mk(), con = s.connect.bind(s);
      s.connect = function (dst) {
        if (s.loop && s.buffer && s.buffer === A.noise && s.playbackRate.value === 1 && dst && dst.type === 'highpass' && Math.abs(dst.frequency.value - 500) < 1) {
          const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1300; lp.Q.value = 0.4;
          const pk = c.createBiquadFilter(); pk.type = 'peaking'; pk.frequency.value = 700; pk.gain.value = 3; pk.Q.value = 0.8;
          const g = c.createGain(); g.gain.value = RAIN_VOL;
          con(lp); lp.connect(pk); pk.connect(g); g.connect(dst);
          if (dst.frequency) dst.frequency.value = 300;   // bớt chói
          HK._rainGain = g; return dst;
        }
        return con.apply(s, arguments);
      };
      return s;
    };
    return true;
  }
  (function tryA(n) { if (!wrapAudio() && n < 600) setTimeout(() => tryA(n + 1), 500); })(0);
  HK.rainVol = v => { if (HK._rainGain) HK._rainGain.gain.value = v; };

  // ---------------- (3) THỜI TIẾT THẬT ----------------
  // Lấy vị trí: định vị của trình duyệt (nếu người chơi cho phép) → không được thì đoán theo địa chỉ mạng.
  // Lấy trời: Open-Meteo (miễn phí, không cần khoá), cập nhật 15 phút / lần.
  // Lưu ý: trang artifact trên claude.ai chặn mọi kết nối ra ngoài và chặn định vị, nên ở đó game tự lùi về
  // thời tiết giả lập như cũ. Chạy trên máy chủ riêng (HUONG_DAN máy chủ riêng) thì thời tiết thật hoạt động.
  const RW = HK.realWx = { on: true, src: null, at: 0, kind: null, place: null, err: null };
  try { if (localStorage.getItem('hk.wxThat') === '0') RW.on = false; } catch (_) { }
  RW.toggle = on => { RW.on = !!on; try { localStorage.setItem('hk.wxThat', on ? '1' : '0'); } catch (_) { } if (!on && HK.WX) HK.WX.auto(); else tick(true); };
  const getJ = (u, ms) => Promise.race([fetch(u, { credentials: 'omit' }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }), new Promise((_, j) => setTimeout(() => j(new Error('hết giờ')), ms || 8000))]);
  function locate() {
    return new Promise(res => {
      let done = false; const fin = v => { if (!done) { done = true; res(v); } };
      try {
        if (navigator.geolocation) navigator.geolocation.getCurrentPosition(p => fin({ lat: p.coords.latitude, lon: p.coords.longitude, src: 'gps' }), () => fin(null), { maximumAge: 3600e3, timeout: 7000 });
        else fin(null);
      } catch (_) { fin(null); }
      setTimeout(() => fin(null), 8000);
    }).then(v => v || getJ('https://ipwho.is/?fields=latitude,longitude,city,success', 6000).then(j => j && j.success !== false && j.latitude != null ? { lat: j.latitude, lon: j.longitude, city: j.city, src: 'ip' } : null).catch(() => null));
  }
  function kindOf(c) {   // mã thời tiết WMO → loại của game
    const w = c.weather_code, pr = +c.precipitation || 0, vis = c.visibility;
    if (w >= 95) return 'muarao';
    if ((w >= 61 && w <= 67) || (w >= 80 && w <= 82)) return pr >= 1.2 || w === 63 || w === 65 || w === 81 || w === 82 ? 'muarao' : 'muaphun';
    if ((w >= 51 && w <= 57) || (w >= 71 && w <= 77) || (w >= 85 && w <= 86)) return 'muaphun';
    if (w === 45 || w === 48 || (vis != null && vis < 1500)) return 'suong';
    if (pr >= 0.3) return 'muaphun';
    return 'quang';
  }
  let loc = null, busy = false;
  async function tick(force) {
    if (busy || !RW.on || !HK.WX) return; if (!force && Date.now() - RW.at < 15 * 60e3) return;
    busy = true;
    try {
      if (!loc) loc = await locate();
      if (!loc) throw new Error('không lấy được vị trí');
      const u = 'https://api.open-meteo.com/v1/forecast?latitude=' + loc.lat.toFixed(3) + '&longitude=' + loc.lon.toFixed(3) +
        '&current=weather_code,precipitation,rain,cloud_cover,wind_speed_10m,wind_direction_10m,visibility,is_day&timezone=auto';
      const j = await getJ(u, 9000), c = j && j.current; if (!c) throw new Error('không có số liệu');
      const k = kindOf(c); RW.at = Date.now(); RW.kind = k; RW.src = loc.src; RW.place = loc.city || null; RW.cur = c; RW.err = null;
      HK.WX.set(k);
      const ws = Math.min(1, (+c.wind_speed_10m || 0) / 35), dir = Math.sin(((+c.wind_direction_10m || 0) * Math.PI) / 180) >= 0 ? 1 : -1;
      HK.WX.windT = HK.WX.wind = ws * dir * 0.9 + 0.1 * dir;
    } catch (e) {
      RW.err = String(e && e.message || e); RW.at = Date.now() - 10 * 60e3;   // thử lại sau ~5 phút
      if (HK.WX && RW.kind) { HK.WX.auto(); RW.kind = null; }
    } finally { busy = false; }
  }
  RW.tick = tick;
  setInterval(() => tick(false), 60e3);
  (function first(n) { if (HK.WX) tick(true); else if (n < 120) setTimeout(() => first(n + 1), 500); })(0);
})(window.HK);
