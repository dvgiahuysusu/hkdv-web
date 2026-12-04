/* =====================================================================
   skills.js — cơ chế chiêu thức dạng dữ liệu (giữ cơ chế bản Bắc Tuyền Châu,
   bỏ phần đọc file VLTK2). Môn phái chỉ cần khai báo bảng chiêu trong data/*.js.

   Một chiêu:
     { id, name, lp, icon, learn (cấp học), cd (ms), kind: 'atk' | 'buff',
       anim (tên động tác), range (tầm cần đứng gần mục tiêu), dmg (hệ số),
       form: 'melee' | 'self' | 'missiles' | 'lunge' | 'rain',
       melee   : { reach, arc (rad), hits: [ms...], max }
       self    : { r, hits: [ms...] }
       missiles: { shape: 'fan'|'line'|'ring'|'wall', n, gap (rad hoặc đơn vị), at (ms),
                   speed (đv/ms), dist, r (bán kính va chạm), pierce, back (bay về), y }
       lunge   : { dist, speed, r, at }
       rain    : { n, r, every, at, hitR }
       buff    : { dur, atk, def, aspd, mspd }
       stun    : ms (choáng)
       fx      : { cast(c), swing(c), hit(c, mob), missile(c, m) -> hình ảnh, land(c, x, z), buff(c) } }
   Nguồn ra chiêu (src): { u: đơn vị có x,z,theta,model; dmg: có gây sát thương không; aspd }
   ===================================================================== */
(function (HK) {
  'use strict';
  const SK = HK.skills = { defs: {}, missiles: [], lunges: [] };
  // bản 365: mọi hàm hiệu ứng của chiêu (s.fx.*) chạy trong ngữ cảnh chiêu → HK.fx bỏ chớp sáng / lấp lánh / đèn rọi (HK.fx.glare)
  const skWrap = fn => function () { const G = HK.fx && HK.fx.glare; if (!G) return fn.apply(this, arguments); G.skill++; try { return fn.apply(this, arguments); } finally { G.skill--; } };
  SK.register = list => list.forEach(s => { if (s.fx && !s.fx.__sk) { for (const k of Object.keys(s.fx)) if (typeof s.fx[k] === 'function') s.fx[k] = skWrap(s.fx[k]); Object.defineProperty(s.fx, '__sk', { value: 1 }); } SK.defs[s.id] = s; });
  SK.get = id => SK.defs[id];
  // trò chơi cung cấp: danh sách mục tiêu gần và hàm gây sát thương
  SK.targets = () => [];
  SK.onHit = () => {};

  const near = (x, z, r) => SK.targets(x, z, r);
  // ---- hiệu ứng Nguyệt Ảnh (data/na_fx.js): chỉ dùng khi bật trong Cài đặt và gói của phái đã nạp ----
  // bản 9.14: phân bậc theo chiêu — chiêu thường gọn nhỏ, chiêu lớn to dần, tuyệt kỹ to + đậm + sống lâu hơn (vẫn tắt sạch sau cao trào)
  //   bậc 0: chiêu 1-3 · bậc 1: 4-6 · bậc 2: 7-8 · bậc 3: tuyệt kỹ 9
  SK.TIER = { k: [0.62, 0.8, 0.98, 1.15], al: [0.72, 0.8, 0.88, 0.95], life: [1700, 1900, 2300, 2900] };
  SK.tierOf = s => { const n = parseInt(String(s.id).split('_').pop(), 10) || 0; return n >= 9 ? 3 : n >= 7 ? 2 : n >= 4 ? 1 : 0; };
  SK.na = function (s) {
    if (!s || HK.CFG.naFx === false || !HK.NAFX) return null; const F = HK.NAFX[s.fac]; if (!F) return null;
    const D = HK.VL.fxData[F.tag]; if (!F.S[s.id] || !D) return null; D.a = F.a || 1; const T = SK.tierOf(s), Z = SK.TIER;
    return { tag: F.tag, N: F.S[s.id], k: (F.k || 1) * Z.k[T], ka: F.ka || 1.1, al: Z.al[T], life: Z.life[T], tier: T, fac: s.fac };
  };
  // một ô có thể là 'khóa', [khóa, tỉ lệ, cao, trễ] hoặc nhiều lớp {m: [...]}
  const specs = v => v && v.m ? v.m.map(x => Array.isArray(x) ? x : [x]) : [Array.isArray(v) ? v : [v]];
  // phát trên một đơn vị (o: yaw, follow); trả về lớp đầu tiên
  SK.naOn = function (A, k, u, o) {
    const v = A && A.N[k]; if (!v || !u) return null; o = o || {}; let first = null; const all = [];
    const K = (k === 'aura' || k === 'ally') ? A.ka : A.k;
    for (const [key, sc, dy, dl, al] of specs(v)) {
      const go = () => { const f = HK.VL.on(A.tag, key, u, { yaw: o.yaw != null ? o.yaw : (u.theta || 0) + Math.PI, sc: (sc || 1) * K, dy: dy || 0, follow: !!o.follow, loop: !!o.loop }); if (f && (al || o.al)) f.a *= (al || 1) * (o.al || 1); if (f && k !== 'aura') { f.a *= A.al; f.life = A.life; } return f; };   // hào quang buff giữ đủ sáng
      if (dl && !o.loop) HK.later(go, dl); else { const f = go(); if (f) all.push(f); first = first || f; }
    }
    // hào quang nhiều lớp: dừng một lần là tắt hết các lớp
    if (first && all.length > 1) { const s0 = first.stop; first.stop = () => { s0(); for (let i = 1; i < all.length; i++) all[i].stop(); }; }
    return first;
  };
  // phát tại một điểm trên mặt đất
  SK.naAt = function (A, k, x, z, yaw) {
    const v = A && A.N[k]; if (!v) return null; let first = null;
    for (const [key, sc, dy, dl, al] of specs(v)) {
      const go = () => { const f = HK.VL.play(A.tag, key, x, HK.world.height(x, z) + (dy || 0), z, yaw || 0, (sc || 1) * A.k); if (f) { f.a *= A.al * (al || 1); f.life = A.life; } return f; };
      if (dl) HK.later(go, dl); else { const f = go(); first = first || f; }
    }
    return first;
  };
  const ctxOf = (src, s, t) => ({ src, u: src.u, s, t, lv: src.lv || 1 });

  // ra chiêu; trả về thời lượng động tác (ms) hoặc false
  SK.cast = function (src, id, t) {
    const s = SK.defs[id]; if (!s) return false;
    const u = src.u, c = ctxOf(src, s, t), spd = (src.aspd || 1) * (s.rate || 1);
    if (t) { u.theta = Math.atan2(t.x - u.x, t.z - u.z); u.model && u.model.face(u.theta); }
    const anim = s.anim || 'atk', model = u.model;
    const full = model ? model.dur(anim) : 500, dur = full / spd;
    if (model) model.play(anim, false, null, spd);
    const L = ms => (ms || 0) / spd;   // mốc thời gian co theo tốc độ đánh
    if (s.fx && s.fx.cast) s.fx.cast(c, L);
    const A = c.na = SK.na(s);
    if (A) { const al = s.kind === 'buff' ? 0.5 : 1; SK.naOn(A, 'cast', u, { follow: true, al }); SK.naOn(A, 'cast2', u, { follow: true, al }); }   // chiêu trạng thái: dịu hơn, không che nhân vật
    if (s.kind !== 'buff' && SK.tierOf(s) === 3 && SK.onUlt) SK.onUlt(src, s, c);   // tuyệt kỹ: màn điện ảnh (viền tối, tên chiêu)
    if (s.kind === 'buff') { HK.later(() => { if (s.fx && s.fx.buff) s.fx.buff(c); if (src.onBuff) src.onBuff(s); }, L(s.buffAt || 350)); return dur; }
    const F = s[s.form] || {};
    switch (s.form) {
      case 'melee': (F.hits || [full * 0.45]).forEach((ms, i) => HK.later(() => meleeHit(c, F, i), L(ms))); break;
      case 'self': (F.hits || [full * 0.5]).forEach((ms, i) => HK.later(() => areaHit(c, u.x, u.z, F.r, i, F.hits ? F.hits.length : 1), L(ms))); break;
      case 'missiles': HK.later(() => fireMissiles(c, F), L(F.at)); break;
      case 'lunge': HK.later(() => startLunge(c, F, dur), L(F.at)); break;
      case 'rain': HK.later(() => startRain(c, F), L(F.at)); break;
    }
    return dur;
  };

  function hit(c, mob, k) {
    if (c.s.fx && c.s.fx.hit) c.s.fx.hit(c, mob);
    if (c.na && c.na.N.hit && !(HK.now - (mob._naT || -1e9) < 150)) { mob._naT = HK.now; SK.naOn(c.na, 'hit', mob, { yaw: Math.atan2(c.u.x - mob.x, c.u.z - mob.z) + Math.PI }); }
    // bản 365: bỏ kim tuyến lấp lánh mỗi lần trúng đòn (chủ dự án: nhiều chiêu cùng lúc trắng xoá)
    if (c.src.dmg) SK.onHit(c.src, mob, (c.s.dmg || 1) * (k == null ? 1 : k), c.s);
  }
  function meleeHit(c, F, i) {
    const u = c.u, reach = F.reach || 170, arc = F.arc || 1.4;
    if (c.s.fx && c.s.fx.swing) c.s.fx.swing(c, i);
    const list = near(u.x, u.z, reach + 40).filter(m => { const a = Math.atan2(m.x - u.x, m.z - u.z); return Math.abs(HK.angWrap(a - u.theta)) <= arc / 2 || HK.dist(m, u) < 60; })
      .sort((a, b) => HK.dist(a, u) - HK.dist(b, u)).slice(0, F.max || 3);
    if (c.t && c.t.alive && !list.includes(c.t) && HK.dist(c.t, u) < reach + 90) list.unshift(c.t);
    const per = F.hits ? 1 / F.hits.length : 1;
    list.forEach((m, k) => hit(c, m, per * (k ? 0.7 : 1)));
  }
  function areaHit(c, x, z, r, i, n) {
    const list = near(x, z, r).slice(0, 10);
    list.forEach(m => hit(c, m, 1 / n));
    if (c.s.fx && c.s.fx.land) c.s.fx.land(c, x, z, i);
    if (c.na && c.s.form === 'self') { if (i === 0) SK.naAt(c.na, 'land', x, z, (c.u.theta || 0) + Math.PI); SK.naAt(c.na, 'ring', x, z, i * 0.9); if (i === n - 1) climax(c, x, z); }
  }

  // cao trào cuối chiêu lớn: lớp NA 'climax' + sóng chấn / vệt cháy theo màu phái (tắt dần trong ~2,5 s)
  function climax(c, x, z) {
    if (!c.na) return; if (c.na.N.climax) SK.naAt(c.na, 'climax', x, z, Math.random() * 6.28);
    if (c.na.tier >= 2 && SK.onClimax) SK.onClimax(c, x, z);
  }
  // ---- đạn bay ----
  function fireMissiles(c, F) {
    const u = c.u, n = F.n || 1, t = c.t, dir = t ? Math.atan2(t.x - u.x, t.z - u.z) : u.theta, list = [];
    if (F.shape === 'ring') for (let i = 0; i < n; i++) list.push([u.x, u.z, dir + i * Math.PI * 2 / n]);
    else if (F.shape === 'line') for (let i = 0; i < n; i++) list.push([u.x - Math.sin(dir) * i * (F.gap || 60), u.z - Math.cos(dir) * i * (F.gap || 60), dir]);
    else if (F.shape === 'wall') for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * (F.gap || 60); list.push([u.x + Math.cos(dir) * o, u.z - Math.sin(dir) * o, dir]); }
    else for (let i = 0; i < n; i++) list.push([u.x, u.z, dir + (i - (n - 1) / 2) * (F.gap || 0.25)]);
    list.forEach(([x, z, a], i) => {
      const m = { c, F, x: x + Math.sin(a) * 40, z: z + Math.cos(a) * 40, a, y: F.y || 70, v: F.speed || 0.9, left: F.dist || 600, out: F.dist || 600, back: !!F.back, ret: false, hit: new Set(), vis: null, i };
      if (c.s.fx && c.s.fx.missile) m.vis = c.s.fx.missile(c, m);
      if (c.na && c.na.N.fly) { const [key, sc] = specs(c.na.N.fly)[0]; const f = HK.VL.play(c.na.tag, key, m.x, HK.world.height(m.x, m.z) + m.y, m.z, 0, (sc || 1) * 0.7); if (f) { f.loop = true; HK.VL.fly(f, m.a); m.na = f; } }
      SK.missiles.push(m);
    });
  }
  function mEnd(m) { if (m.vis && m.vis.end) m.vis.end(); if (m.na) m.na.stop(); if (m.c.na && !m.ret) SK.naAt(m.c.na, 'boom', m.x, m.z, m.a); }
  // ---- lao tới ----
  function startLunge(c, F, dur) {
    const u = c.u, t = c.t, a = t ? Math.atan2(t.x - u.x, t.z - u.z) : u.theta;
    const d = F.pass ? F.dist : Math.min(F.dist, t ? Math.max(0, HK.dist(t, u) - 60) : F.dist);
    SK.lunges.push({ c, F, a, left: d, v: F.speed || 1.6, hit: new Set() });
    if (c.s.fx && c.s.fx.lunge) c.s.fx.lunge(c, a, d);
  }
  // ---- mưa đòn trong vùng ----
  function startRain(c, F) {
    const t = c.t || c.u, cx = t.x, cz = t.z, n = F.n || 6;
    for (let i = 0; i < n; i++) HK.later(() => {
      const last = i === n - 1, a = Math.random() * Math.PI * 2, r = last ? 0 : Math.sqrt(Math.random()) * (F.r || 260), x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r;
      if (c.s.fx && c.s.fx.drop) c.s.fx.drop(c, x, z, i, last);
      if (c.na) {
        if (i === 0 && c.na.N.first) SK.naAt(c.na, 'first', cx, cz);
        if (last && c.na.N.last) SK.naAt(c.na, 'last', x, z);
        if (last) climax(c, cx, cz);
        else if (c.na.N.drop && i % Math.max(1, Math.ceil(n / 6)) === 0) SK.naAt(c.na, 'drop', x, z, Math.random() * 6.28);
      }
      near(x, z, (F.hitR || 110) * (last ? 1.8 : 1)).slice(0, 8).forEach(m => hit(c, m, (last ? 2 : 1) / (n + 1)));
    }, i * (F.every || 90));
  }

  SK.update = function (dt) {
    for (let i = SK.missiles.length - 1; i >= 0; i--) {
      const m = SK.missiles[i], u = m.c.u, st = m.v * dt; let done = false;
      if (m.ret) { const a = Math.atan2(u.x - m.x, u.z - m.z); m.a = a; if (Math.hypot(u.x - m.x, u.z - m.z) < 50) done = true; }
      m.x += Math.sin(m.a) * st; m.z += Math.cos(m.a) * st; m.left -= st;
      if (m.left <= 0 && !m.ret) { if (m.back) { m.ret = true; m.hit.clear(); m.left = 1e9; } else done = true; }
      if (m.vis && m.vis.obj) { m.vis.obj.position.set(m.x, HK.world.height(m.x, m.z) + m.y, m.z); m.vis.obj.rotation.y = m.a; }
      if (m.vis && m.vis.tick) m.vis.tick(dt, m);
      if (m.na) { m.na.g.position.set(m.x, HK.world.height(m.x, m.z) + m.y, m.z); HK.VL.fly(m.na, m.a); }
      for (const o of near(m.x, m.z, (m.F.r || 50) + 30)) {
        if (m.hit.has(o)) continue; m.hit.add(o); hit(m.c, o, m.F.k || 1);
        if (!m.F.pierce && !m.back) { done = true; break; }
      }
      if (done) { mEnd(m); SK.missiles.splice(i, 1); }
    }
    for (let i = SK.lunges.length - 1; i >= 0; i--) {
      const L = SK.lunges[i], u = L.c.u, st = Math.min(L.left, L.v * dt);
      const ok = HK.world.tryMove(u, u.x + Math.sin(L.a) * st, u.z + Math.cos(L.a) * st); L.left -= st;
      if (L.c.s.fx && L.c.s.fx.lungeTick) L.c.s.fx.lungeTick(L.c, dt);
      if (L.c.na && L.c.na.N.trail && (L.tt = (L.tt || 0) + dt) > 110) { L.tt = 0; SK.naAt(L.c.na, 'trail', u.x, u.z, L.a + Math.PI); }
      if (L.F.r !== 0) for (const o of near(u.x, u.z, L.F.r || 90)) { if (L.hit.has(o)) continue; L.hit.add(o); hit(L.c, o, 1); }
      if (L.left <= 0 || !ok) {
        SK.lunges.splice(i, 1);
        if (L.F.endR) areaHit(L.c, u.x, u.z, L.F.endR, 0, 1);   // tiếp đất: sát thương vùng
        if (L.c.s.fx && L.c.s.fx.lungeEnd) L.c.s.fx.lungeEnd(L.c);
        if (L.c.na) SK.naOn(L.c.na, 'end', u);
      }
    }
  };
  SK.lunging = u => SK.lunges.some(L => L.c.u === u);
})(window.HK);
