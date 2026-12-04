/* =====================================================================
   factions.js — 9 MÔN PHÁI (mỗi phái một lối đánh, không chia hệ)
   Bản chơi riêng mượn động tác + hiệu ứng .3e của lưu phái VLTK2 tương ứng,
   rồi vẽ chồng hiệu ứng tự tạo (engine/fx.js) để mỗi phái có dấu riêng.
     Xích Quỷ  – Ngũ Độc (r20 + r21)      Phù Đổng  – bổng Cái Bang (r12)
     Thần Cơ   – Đường Môn               Lạc Kiếm  – Côn Lôn kiếm tôn
     Thần Thi  – bút Võ Đang             Trấn Linh – bút Minh Giáo
     Thánh Phủ – Thánh Hỏa đao Minh Giáo (r25)   Trúc Lâm  – trượng Thiếu Lâm
     Bách Thảo – kiếm Nga My
   Mốc thời gian trong chiêu tính theo độ dài động tác gốc; 'rate' tăng tốc động tác.
   Mỗi phái còn lại nằm trong data/phai/<id>.js, dùng chung tiện ích HK.FH ở đây.
   ===================================================================== */
(function (HK) {
  'use strict';
  const VL = () => HK.VL, FX = () => HK.fx, H = (x, z) => HK.world.height(x, z);
  const face = (m, u) => Math.atan2(u.x - m.x, u.z - m.z);
  const onHit = (tag, key, sc) => (c, m) => { VL().on(tag, key, m, { yaw: face(m, c.u) + Math.PI, sc }); };
  const onMe = (tag, key, o) => c => VL().on(tag, key, c.u, Object.assign({ yaw: (c.u.theta || 0) + Math.PI }, o || {}));
  const g = (key, sc) => (c, m) => VL().on('g', key, m, { yaw: face(m, c.u), sc: (sc || 1) * 0.72 });
  const trail = (c, ms, c1, c2) => c.u.model && c.u.model.W && c.u.model.W[0] && FX().weaponTrail(c.u.model, 0, ms, { color: c1, color2: c2, life: 150, n: 14 });
  const ahead = (u, d) => ({ x: u.x + Math.sin(u.theta || 0) * d, z: u.z + Math.cos(u.theta || 0) * d });
  const imp = (c, o) => FX().impact(c, o);
  // hất văng / hút vào (chỉ khi chính người chơi ra chiêu)
  const shove = (c, x, z, r, d) => { if (!c.src || !c.src.dmg) return; for (const m of HK.skills.targets(x, z, r)) { const dx = m.x - x, dz = m.z - z, l = Math.hypot(dx, dz) || 1; let t = 0; FX().add({ update(dt) { t += dt; const st = d * dt / 240 * (1.6 - t / 240); HK.world.tryMove(m, m.x + dx / l * st, m.z + dz / l * st); return t < 240 && m.alive; } }); } };
  const pull = (c, x, z, r, ms) => { if (!c.src || !c.src.dmg) return; let t = 0; FX().add({ update(dt) { t += dt; for (const m of HK.skills.targets(x, z, r)) { const dx = x - m.x, dz = z - m.z, l = Math.hypot(dx, dz); if (l > 40) { const st = Math.min(l - 40, 0.32 * dt); HK.world.tryMove(m, m.x + dx / l * st, m.z + dz / l * st); } } return t < ms; } }); };

  // ====== màu riêng từng phái ======

  // tween tỉ lệ mô hình (Phù Đổng vươn vai)
  function grow(u, to, ms) {
    const m = u.model; if (!m || !m.root) return; const from = m.root.scale.x; let t = 0;
    FX().add({ update(dt) { t += dt; const k = Math.min(1, t / ms), e = 1 - Math.pow(1 - k, 3); m.root.scale.setScalar(from + (to - from) * e); return k < 1; } });
  }

  // ---- tiện ích chung cho mọi phái (data/phai/*.js dùng lại) ----
  const TAU = Math.PI * 2;
  // gọi fn tại n điểm trên vòng tròn
  const circle = (x, z, r, n, fn, a0) => { for (let i = 0; i < n; i++) { const a = (a0 || 0) + i / n * TAU; fn(x + Math.cos(a) * r, z + Math.sin(a) * r, i, a); } };
  // vật bay rơi chéo từ trời xuống (phi tiêu, kiếm, chữ, chưởng…), chạm đất gọi o.land(x, z)
  function fall(x, z, o) {
    o = o || {}; const ms = o.ms || 260, h = o.hy || 700, side = o.side || 0, sa = o.sa != null ? o.sa : Math.random() * TAU;
    const x0 = x + Math.cos(sa) * side, z0 = z + Math.sin(sa) * side, y1 = H(x, z) + (o.y1 || 20);
    const d = FX().dart(Object.assign({ w: 90, h: 90 }, o)); let t = -(o.delay || 0), done = false;
    d.obj.visible = false;
    FX().add({ update(dt) { t += dt; if (t < 0) return true; d.obj.visible = true; const k = Math.min(1, t / ms), e = k * k;
      d.obj.position.set(x0 + (x - x0) * e, y1 + h * (1 - e), z0 + (z - z0) * e);
      if (k >= 1 && !done) { done = true; d.end(); if (o.land) o.land(x, z); return false; } return true; } });
    return d;
  }
  // đạn là chữ thư pháp (Thần Thi) — đối tượng gắn vào đạn của skills.js
  function textMissile(txt, o) {
    o = o || {}; const mt = new THREE.SpriteMaterial({ map: HK.art.text(txt, o), transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, fog: false });
    const sp = new THREE.Sprite(mt), g = new THREE.Group(); g.add(sp); sp.scale.setScalar(o.size || 130); sp.renderOrder = 9;
    let t = 0, dying = false;
    FX().add({ obj: g, update(dt) { t += dt; if (dying) { mt.opacity -= dt / 140; sp.scale.multiplyScalar(1 + dt * 0.003); return mt.opacity > 0; } mt.opacity = Math.min(1, t / 90); sp.material.rotation = Math.sin(t * 0.01) * 0.08; return true; } });
    return { obj: g, end() { dying = true; } };
  }
  // n đốm sáng xoay quanh nhân vật trong ms (khí công hộ thể)
  function orbit(u, n, o) {
    o = o || {}; const g = new THREE.Group(), cols = o.colors || [o.color || 0xffffff], R = o.r || 110, ms = o.ms || 1800; let t = 0;
    for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: o.map ? o.map() : HK.art.glow(), color: cols[i % cols.length], transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); s.scale.setScalar(o.size || 70); g.add(s); }
    g.renderOrder = 8;
    return FX().add({ obj: g, update(dt) { t += dt; const k = t / ms; if (k >= 1) return false; const r = R * (k < 0.15 ? k / 0.15 : k > 0.85 ? 1 + (k - 0.85) * 4 : 1);
      g.children.forEach((s, i) => { const a = t * (o.spin || 0.005) + i / n * TAU; s.position.set(Math.cos(a) * r, (o.y || 110) + Math.sin(t * 0.004 + i) * 20, Math.sin(a) * r); s.material.opacity = k > 0.85 ? 1 - (k - 0.85) / 0.15 : 1; });
      g.position.set(u.x, H(u.x, u.z), u.z); return true; } });
  }
  // sét lan từ điểm (x,z) sang tối đa n kẻ địch quanh đó
  function chain(c, x, z, n, r, o) {
    const list = HK.skills.targets(x, z, r || 420).slice(0, n || 3); let px = x, pz = z, py = H(x, z) + 90;
    list.forEach((m, i) => HK.later(() => { const y = H(m.x, m.z) + 90; FX().lightning(px, py, pz, m.x, y, m.z, Object.assign({ w: 22, branch: 1, dur: 300 }, o)); px = m.x; pz = m.z; py = y; if (c.s.fx.hit) c.s.fx.hit(c, m); }, i * 90));
  }
  // chất liệu riêng của phái: cột sáng / sóng chấn / đá vụn / kiếm rơi tự mang 'kind' (lửa, nước, mực, phấn hoa…)
  const styled = (kp, ks) => { let S = null; return () => S || (S = (() => {
    const own = { pillar: (x, z, o) => HK.fx.pillar(x, z, Object.assign({ kind: kp }, o)), shock: (x, z, o) => HK.fx.shock(x, z, Object.assign({ kind: ks || kp }, o)),
      debris: (x, z, o) => HK.fx.debris(x, z, Object.assign({ kind: kp }, o)), blade: (x, z, o) => HK.fx.blade(x, z, Object.assign({ kind: kp }, o)) };
    // bản 365: mọi lời gọi hiệu ứng của phái chạy trong ngữ cảnh chiêu (HK.fx.glare.skill) → không chớp sáng, không lấp lánh, không đèn rọi
    const O = Object.create(HK.fx);
    for (const k of Object.keys(HK.fx)) { const f = own[k] || HK.fx[k]; if (typeof f !== 'function') continue;
      O[k] = function () { const G = HK.fx.glare; if (!G) return f.apply(HK.fx, arguments); G.skill++; try { return f.apply(HK.fx, arguments); } finally { G.skill--; } }; }
    return O; })()); };
  HK.FH = { styled, VL, FX, H, face, onHit, onMe, g, trail, ahead, imp, shove, pull, grow, circle, fall, textMissile, orbit, chain, TAU };


  // ====== danh sách môn phái (thứ tự hiện ở màn tạo nhân vật) ======
  const BODY = { M: 'body0', F: 'body2' };   // bản 358: nữ trở lại thân Nữ Gợi Cảm VLTK2 (body2, động tác FM_SEX) theo chủ dự án; trước đó (bản 242) là Nữ dễ thương body3
  //   // nam tiêu chuẩn, nữ dễ thương (bản 242: đổi thân nữ sang kiểu Nữ dễ thương của Nguyệt Ảnh — body3 + trang phục na_nfj)
  const PAL = { M: { ao: 0x3b2a22, trim: 0xc9a24a, dai: 0xb3261c, quan: 0xd9cfb8, khan: 0xb3261c }, F: { ao: 0x7a2318, trim: 0xd9b25a, dai: 0xd4a03c, quan: 0x2e2620, khan: 0xb3261c } };
  HK.FAC_ORDER = [
    { id: 'xichquy', name: 'Xích Quỷ', weapon: 'Đao độc', role: 'Ngũ độc · hút hồn', open: true },
    { id: 'phudong', name: 'Phù Đổng', weapon: 'Bổng sắt', role: 'Lì đòn · khống chế', open: true },
    { id: 'thanco', name: 'Thần Cơ', weapon: 'Ám khí, nỏ', role: 'Bắn xa · bẫy', open: true },
    { id: 'lackiem', name: 'Lạc Kiếm', weapon: 'Kiếm', role: 'Kiếm khí · phép', open: true },
    { id: 'thanthi', name: 'Thần Thi', weapon: 'Bút', role: 'Văn võ · khống chế', open: true },
    { id: 'tranlinh', name: 'Trấn Linh', weapon: 'Bút', role: 'Bùa chú · khống chế', open: true },
    { id: 'thanhphu', name: 'Thánh Phủ', weapon: 'Đao lửa', role: 'Cận chiến · lửa thiêng', open: true },
    { id: 'truclam', name: 'Trúc Lâm', weapon: 'Thiền trượng', role: 'Hộ thể · hồi máu', open: true },
    { id: 'bachthao', name: 'Bách Thảo', weapon: 'Quạt', role: 'Hỗ trợ đồng đội', open: true }
  ];
  const mk = HK.FH.mk = (id, o) => Object.assign({ id, sexes: ['M', 'F'], body: BODY, pal: PAL }, o);
  HK.FACTIONS = {};   // mỗi phái tự khai trong data/phai/<id>.js
  // nhân vật tạo từ bản cũ (phái Tây Sơn 2 hệ) -> phái mới
  HK.FAC_MIGRATE = c => { try { return facMig(c); } catch (e) { console.warn(e); return false; } };
  const facMig = c => { if (c.fac === 'tayson') { c.fac = c.lp === 'dao' ? 'xichquy' : 'phudong'; c.lp = 'm'; return true; } if (HK.FACTIONS[c.fac] && !HK.FACTIONS[c.fac].routes[c.lp]) { c.lp = 'm'; return true; } return false; };
})(window.HK);

/* ===================================================================== 
   Bản 64: gộp 9 tệp data/phai/*.js vào đây (trang game chạm giới hạn 512 tệp). Thứ tự giữ nguyên như index.html cũ.
   ===================================================================== */

/* ---------- data/phai/xichquy.js ---------- */
/* XÍCH QUỶ — quỷ đỏ + ngũ độc (động tác Ngũ Độc đao r20, hiệu ứng Ngũ Độc r20 + cổ sư r21):
   cóc vàng, rắn, bọ cạp, rết, nhện; hút hồn, quỷ hỏa đỏ. */
(function (HK) {
  'use strict';
  const { VL, styled, H, face, onHit, onMe, g, trail, ahead, imp, shove, pull, circle, fall, orbit, TAU } = HK.FH;
  const FX = styled('poison', 'poison');   // chất liệu riêng của phái
  const T = 'r20', C = 'r21', K = s => '五毒\\' + s + '.3e', M = s => 'mod_3e_4\\' + s + '.3e';
  const QUY = { color: 0xff6a3a, color2: 0x6a0404 }, DOC = { color: 0xc8ff70, color2: 0x1a5a10 }, TIM = { color: 0xe0a0ff, color2: 0x3a0a5a };
  const heal = (c, k) => { if (c.src.dmg && HK.game && HK.game.heal) HK.game.heal(k); };
  const cloud = (x, z, s, c1, c2) => { s = s || 1; FX().burst(x, H(x, z) + 40, z, { tex: 'dust', normal: true, alpha: 0.55, color: c1 || 0x8ad050, color2: c2 || 0x2a4a10, n: 12 * s, size: 90 * s, sp0: 0.02, sp1: 0.1, up0: 0.02, up1: 0.08, grav: -0.00002, life: 1400, r0: 50 * s, grow: 0.03 }); FX().embers(x, H(x, z) + 30, z, { color: 0xd8ff90, color2: 0x2a8a2a, n: 5 * s, r0: 60 * s }); FX().decal(x, z, { map: HK.art.blot(), color: 0x3a6a14, r: 150 * s, dur: 2000, a: 0.45 }); };
  const oni = (x, z, o) => FX().ghostFire(x, z, Object.assign({ face: true, h: 220, dur: 900, growT: 90 }, QUY, o));
  const S = [
    { id: 'xq_np', fac: 'xichquy', name: 'Xích Quỷ Độc Tâm', icon: 'venomheart', learn: 1, kind: 'passive',
      passive: { leech: 0.03, proc: 0.15, dmg: 0.6, label: 'Quỷ Độc', labelColor: '#a8ff70' },
      desc: 'Nhập môn (bị động): mỗi đòn hút lại 3% sát thương thành máu, tăng dần theo cấp; 15% cơ hội quỷ độc phát tác, khói độc và lửa quỷ bùng lên gây thêm 60% sát thương.',
      fx: { proc(c, m) { cloud(m.x, m.z, 0.8); oni(m.x, m.z, { h: 180, dur: 700 }); VL().on(T, K('709_b(邪毒心法)'), m, {}); } } },
    { id: 'xq_1', fac: 'xichquy', name: 'Vạn Độc Đao', icon: 'venomblade', learn: 1, cd: 600, kind: 'atk', basic: true,
      anim: 'atk', rate: 1.35, range: 165, dmg: 1.0, form: 'melee', melee: { reach: 180, arc: 1.9, hits: [450], max: 2 },
      desc: 'Đao tẩm vạn độc chém liên hoàn, nhát đao để lại vệt độc lục pha máu đỏ.',
      fx: { cast(c, L) { trail(c, L(800), DOC.color, QUY.color2); },
        swing(c) { const u = c.u, sd = (u.model && u.model.swing || 0) % 2 ? 1 : -1; FX().arc(u.x, H(u.x, u.z) + 105, u.z, u.theta || 0, { r: 175, w: 70, len: 2.3, tilt: 0.85 * sd, dir: sd, dur: 260, color: 0xd8ff90, color2: 0x8a0a0a }); },
        hit(c, m) { onHit(T, K('705_b(万毒夺命刀)'))(c, m); g('hit')(c, m); FX().sparks(m.x, H(m.x, m.z) + 80, m.z, Object.assign({ n: 8 }, DOC)); imp(c, { stop: 30 }); } } },
    { id: 'xq_2', fac: 'xichquy', name: 'Xích Quỷ Phụ Thể', icon: 'oni', learn: 2, cd: 25000, kind: 'buff',
      anim: 'k376', rate: 1.2, buffAt: 1000, buff: { dur: 60000, atk: 0.3, leech: 0.08 }, aura: { tag: T, key: M('buff_5docdep') },
      desc: 'Trận độc mở dưới chân, sáu hồn quỷ đỏ cùng khói ngũ độc xoắn vào nhập thân: tăng 30% sức đánh, hút 8% sát thương thành máu trong 60 giây.',
      fx: { cast(c, L) { const u = c.u; onMe(T, M('duongmon_4'), { follow: true })(c); FX().vortex(u.x, u.z, { r: 260, dur: 1800, color: 0xb8ff60, color2: 0x3a0404 }); FX().ring(u.x, u.z, { r: 300, dur: 1900, map: HK.art.seal('web'), color: 0xd8ff90, color2: 0x5a0a2a, grow: 0.4, spin: 0.0016, follow: u });
          circle(u.x, u.z, 240, 6, (x, z, i, a) => oni(x, z, { h: 240, dur: 950, delay: i * 90, drift: [-Math.cos(a) * 0.22, -Math.sin(a) * 0.22] }));
          orbit(u, 6, { map: HK.art.skull, colors: [0xd8ff90, 0xff7a5a], size: 70, r: 150, ms: 1700, spin: -0.006 });
          HK.later(() => { FX().pillar(u.x, u.z, { r: 90, h: 800, dur: 900, color: 0xc8ff80, color2: 0x8a0606 }); FX().shock(u.x, u.z, { r: 420, color: 0xd8ff90, color2: 0x8a0606 }); cloud(u.x, u.z, 1.8);
            imp(c, { stop: 60, shake: 240, amp: 12, punch: 0.06, flash: { color: '120,200,60', a: 0.3 } }); }, L(950)); } } },
    { id: 'xq_3', fac: 'xichquy', name: 'Kim Thiềm Phun Độc', icon: 'toad', learn: 3, cd: 5500, kind: 'atk',
      anim: 'k372', rate: 1.1, range: 360, dmg: 1.6, form: 'melee', melee: { reach: 420, arc: 1.5, hits: [700, 1000], max: 6 },
      desc: 'Gọi cóc vàng ngũ độc nhảy ra trước mặt, há miệng phun hai luồng độc khí hình quạt, đất phía trước loang vũng độc.',
      fx: { cast(c, L) { const p = ahead(c.u, 90); VL().on(T, M('5doc_ech'), { x: p.x, z: p.z, theta: c.u.theta }, { yaw: (c.u.theta || 0) + Math.PI, sc: 1.3 }); },
        swing(c, i) { const u = c.u, a = u.theta || 0; FX().burst(u.x + Math.sin(a) * 90, H(u.x, u.z) + 70, u.z + Math.cos(a) * 90, { tex: 'dust', normal: true, alpha: 0.6, color: 0xb8f070, color2: 0x2a5a10, n: 30, size: 90, dir: { x: Math.sin(a) * 0.8, z: Math.cos(a) * 0.8 }, sp1: 0.4, up0: 0, up1: 0.1, grav: 0, drag: 0.004, life: 900, grow: 0.06, force: true });
          FX().burst(u.x + Math.sin(a) * 90, H(u.x, u.z) + 70, u.z + Math.cos(a) * 90, { tex: 'glow', color: 0xe8ff90, color2: 0x4a8a10, n: 20, size: 40, dir: { x: Math.sin(a) * 0.9, z: Math.cos(a) * 0.9 }, sp1: 0.3, up0: 0.1, up1: 0.3, grav: 0.0012, life: 700 });
          for (let k = 1; k <= 3; k++) { const p = ahead(u, 110 * k + i * 30); cloud(p.x, p.z, 0.6 + k * 0.2); } imp(c, { shake: 90, amp: 6 }); },
        hit(c, m) { onHit(T, K('705_b(万毒夺命刀)'))(c, m); } } },
    { id: 'xq_4', fac: 'xichquy', name: 'Xích Xà Truy Hồn', icon: 'snake', learn: 4, cd: 6000, kind: 'atk',
      anim: 'k368', rate: 0.8, range: 560, dmg: 1.7, form: 'missiles', missiles: { shape: 'fan', n: 3, gap: 0.26, at: 500, speed: 1.1, dist: 640, r: 75, pierce: true, y: 60 },
      desc: 'Thả ba con rắn độc đỏ trườn uốn lượn xuyên hàng địch, cắn tới đâu độc phát tới đó.',
      fx: { cast: onMe(T, K('707_a(催尸邪气)')),
        missile(c, m) { const d = FX().dart({ map: HK.art.glow(), w: 70, h: 70, color: 0xff7a5a, color2: 0x1a6a10, glowSize: 90, tw: 22, tail: 420 }); let t = 0, e = 0;
          return { obj: d.obj, tick(dt, mm) { t += dt; mm.y = 50 + Math.abs(Math.sin(t * 0.012 + mm.i)) * 40; if ((e -= dt) <= 0) { e = 90; FX().decal(mm.x, mm.z, { map: HK.art.blot(), color: 0x3a6a14, r: 45, dur: 1200, a: 0.5 }); } }, end() { d.end(); } }; },
        hit(c, m) { VL().on(C, M('5doc_ran'), m, { yaw: face(m, c.u) + Math.PI }); cloud(m.x, m.z, 0.6); imp(c, { stop: 25 }); } } },
    { id: 'xq_5', fac: 'xichquy', name: 'Thiên Hạt Thần Châm', icon: 'scorpion', learn: 6, cd: 8000, kind: 'atk',
      anim: 'k369', rate: 1.0, range: 480, dmg: 2.2, form: 'rain', rain: { n: 1, r: 0, at: 500, hitR: 170 }, stun: 2000,
      desc: 'Bọ cạp ngàn năm chui lên từ lòng đất, hai càng kẹp chặt rồi đuôi độc chích thẳng xuống, kẻ địch tê liệt 2 giây.',
      fx: { cast: onMe(T, K('710_a(尸裂魔功)')),
        drop(c, x, z) { VL().on(C, M('5doc_bocap'), { x, z, theta: 0 }, { yaw: face({ x, z }, c.u) + Math.PI, sc: 1.4 }); FX().claws(x, z, { n: 2, r: 120, h: 240, dur: 1300, color: 0xe0a0ff, color2: 0x4a0a5a, rot: face({ x, z }, c.u) });
          FX().debris(x, z, { r0: 80, rock: { n: 8 }, spark: Object.assign({}, TIM) }); FX().decal(x, z, { map: HK.art.ink(), color: 0x2a0a3a, r: 200, dur: 1800, a: 0.6 });
          HK.later(() => { FX().shock(x, z, { r: 300, color: 0xe0a0ff, color2: 0x4a0a5a }); FX().flash(x, H(x, z) + 120, z, { size: 300, color: 0xc070ff }); cloud(x, z, 1.2, 0xb070e0, 0x3a1a5a); imp(c, { stop: 70, shake: 220, amp: 12, punch: 0.05 }); }, 300); },
        hit: g('crit', 0.7) } },
    { id: 'xq_6', fac: 'xichquy', name: 'Ngô Công Xuyên Địa', icon: 'centipede', learn: 8, cd: 8000, kind: 'atk',
      anim: 'k2429', rate: 1.2, range: 540, dmg: 1.9, form: 'lunge', lunge: { dist: 620, speed: 1.7, r: 110, at: 200, pass: true, endR: 250 },
      desc: 'Hóa thân rết khổng lồ trườn xuyên hàng địch, thân rết đỏ tía để lại vệt độc; điểm dừng trăm chân rết đâm vọt lên hất văng kẻ địch.',
      fx: { cast: onMe(T, K('708_a(邪灵大法)'), { follow: true }),
        lungeTick(c, dt) { const u = c.u; c.acc = (c.acc || 0) + dt; if (c.acc > 50) { c.acc = 0; FX().flash(u.x, H(u.x, u.z) + 60, u.z, { size: 150, color: 0xc0306a, dur: 500, tex: 'glow' }); FX().decal(u.x, u.z, { map: HK.art.blot(), color: 0x5a0a3a, r: 70, dur: 1400, a: 0.5 }); const s = (c.k = -(c.k || 1)); const p = { x: u.x + Math.cos(u.theta || 0) * 60 * s, z: u.z - Math.sin(u.theta || 0) * 60 * s }; FX().spikes([[p.x, p.z, 0]], { color: 0x3a0a1a, top: 0xa03050, thin: 0.1, h0: 70, h1: 110, dur: 700 }); } },
        lungeEnd(c) { const u = c.u; VL().on(C, M('5doc_ret'), u, { sc: 1.3 }); const pts = []; circle(u.x, u.z, 160, 16, (x, z, i) => pts.push([x, z, i * 12])); FX().spikes(pts, { color: 0x3a0a1a, top: 0xc04060, thin: 0.11, h0: 140, h1: 220, dur: 1300 });
          FX().shock(u.x, u.z, { r: 420, color: 0xff8ab0, color2: 0x5a0a3a }); cloud(u.x, u.z, 1.4, 0xa05080, 0x3a0a2a); shove(c, u.x, u.z, 290, 150); imp(c, { stop: 70, shake: 260, amp: 14, punch: 0.06, flash: { color: '200,60,120', a: 0.25 } }); },
        hit: onHit(T, K('708_c(邪灵大法)')) } },
    { id: 'xq_7', fac: 'xichquy', name: 'Độc Chu Thiên Võng', icon: 'spider', learn: 10, cd: 12000, kind: 'atk',
      anim: 'k374', rate: 1.2, range: 500, dmg: 2.6, form: 'rain', rain: { n: 5, r: 110, every: 260, at: 700, hitR: 210 }, stun: 1200,
      desc: 'Nhện độc giăng lưới trời giữa vùng địch: mạng nhện phát sáng hút kẻ địch vào giữa, nọc độc nhỏ xuống từng đợt, đợt cuối lưới siết chặt làm choáng.',
      fx: { cast(c, L) { const t = c.t ? { x: c.t.x, z: c.t.z } : ahead(c.u, 300);
          HK.later(() => { FX().ring(t.x, t.z, { r: 440, dur: 2400, map: HK.art.seal('web'), color: 0xe8ffd0, color2: 0x3a6a2a, grow: 0.25, spin: 0.0004 }); VL().on(C, M('5doc_nhen'), { x: t.x, z: t.z, theta: 0 }, { sc: 1.5 }); pull(c, t.x, t.z, 520, 1400); imp(c, { shake: 1300, amp: 4 }); }, L(250)); },
        drop(c, x, z, i, last) { fall(x, z, Object.assign({ w: 60, h: 60, glowSize: 110, tw: 6, tail: 260, ms: 220, hy: 600, side: 0, land(px, pz) { cloud(px, pz, last ? 1.8 : 0.8); } }, DOC));
          if (last) { HK.later(() => { FX().ring(x, z, { r: 300, dur: 900, map: HK.art.seal('web'), color: 0xffffff, color2: 0x6a9a3a, grow: 0.15 }); FX().shock(x, z, { r: 460, color: 0xd8ff90, color2: 0x2a6a10 }); imp(c, { stop: 80, shake: 280, amp: 14, punch: 0.06, flash: { color: '160,255,120', a: 0.28 } }); }, 220); } else HK.later(() => imp(c, { shake: 70, amp: 5 }), 220); },
        hit: onHit(T, K('701_c(操尸术)')) } },
    { id: 'xq_8', fac: 'xichquy', name: 'Âm Tà Hấp Hồn', icon: 'soulsuck', learn: 12, cd: 12000, kind: 'atk',
      anim: 'k373', rate: 0.6, range: 320, dmg: 2.6, form: 'self', self: { r: 420, hits: [550, 1100] },
      desc: 'Mở miệng quỷ hút hồn: hồn phách kẻ địch quanh mình bị lôi ra thành đầu lâu tím bay về nhập vào thân, mỗi đợt hút hồi lại 4% máu.',
      fx: { cast(c, L) { const u = c.u; onMe(T, K('706_a(阴邪吸魂气)'), { follow: true })(c); FX().vortex(u.x, u.z, { r: 420, dur: L(1600), arms: 6, color: 0xd080ff, color2: 0x1a0a2a }); FX().halo(u, { map: HK.art.skull(), size: 170, dur: L(1600), y: 250, color: 0x9a50d0, spin: 0, back: 20, a: 0.7 }); },
        land(c, x, z, i) { const u = c.u; for (const m of HK.skills.targets(x, z, 420).slice(0, 8)) { FX().wisp(m.x, H(m.x, m.z) + 90, m.z, u.x, H(u.x, u.z) + 140, u.z, Object.assign({ dur: 420, arc: 120, size: 60, delay: Math.random() * 120 }, TIM)); VL().on(T, K('706_c(阴邪吸魂气)'), m, {}); }
          FX().shock(x, z, { r: 460, color: 0xe0a0ff, color2: 0x3a0a5a }); heal(c, 0.04); HK.later(() => FX().flash(u.x, H(u.x, u.z) + 140, u.z, { size: 260, color: 0xc080ff }), 420); imp(c, i ? { stop: 60, shake: 220, amp: 11 } : { shake: 120, amp: 7 }); },
        hit: g('hit') } },
    { id: 'xq_9', fac: 'xichquy', name: 'Vô Thiên Ma Công', icon: 'demonface', learn: 14, cd: 20000, kind: 'atk',
      anim: 'k775', rate: 1.6, range: 480, dmg: 3.8, form: 'rain', rain: { n: 6, r: 0, every: 300, at: 500, hitR: 320 },
      desc: 'Tuyệt kỹ: trời đỏ như máu, năm độc vật cóc · rắn · bọ cạp · rết · nhện lần lượt hiện quanh kẻ địch, xích độc nối liền thành ngũ độc trận; mặt quỷ khổng lồ trồi lên, trận nổ tung biển độc lửa quỷ.',
      fx: { cast(c, L) { onMe(T, K('无天魔功_a1'), { follow: true })(c); const t = c.t ? { x: c.t.x, z: c.t.z } : ahead(c.u, 300); c.P = []; circle(t.x, t.z, 280, 5, (x, z) => c.P.push([x, z]), -Math.PI / 2);
          imp(c, { flash: { color: '80,0,0', a: 0.4, center: 0.6, ms: 1100 } });
          HK.later(() => { FX().ring(t.x, t.z, { r: 470, dur: 3000, map: HK.art.seal('star'), color: 0xd8ff90, color2: 0x6a0404, band: 0.25, spin: 0.001 }); FX().scorch(t.x, t.z, { r: 420, dur: 3400, growT: 600 }); FX().text(t.x, H(t.x, t.z) + 460, t.z, 'NGŨ ĐỘC', { size: 320, dur: 1500, fill: '#f0ffe0', glow: '#ff3a20' }); }, L(200)); },
        drop(c, x, z, i, last) {
          const CR = [[T, M('5doc_ech')], [C, M('5doc_ran')], [C, M('5doc_bocap')], [C, M('5doc_ret')], [C, M('5doc_nhen')]];
          if (!last) { const [px, pz] = c.P[i]; VL().on(CR[i][0], CR[i][1], { x: px, z: pz, theta: 0 }, { yaw: face({ x: px, z: pz }, { x, z }) + Math.PI, sc: 1.4 }); oni(px, pz, { h: 280, dur: 1600 }); cloud(px, pz, 1);
            if (i) { const q = c.P[i - 1]; FX().lightning(q[0], H(q[0], q[1]) + 60, q[1], px, H(px, pz) + 60, pz, { color: 0xe8ffb0, color2: 0x4a8a10, w: 22, branch: 1, dur: 700, flash: 120 }); }
            imp(c, { shake: 110, amp: 7 }); return; }
          c.P.forEach(([px, pz]) => FX().lightning(px, H(px, pz) + 60, pz, x, H(x, z) + 120, z, { color: 0xffb0a0, color2: 0x8a0a0a, w: 30, branch: 1, dur: 500 }));
          FX().halo({ x, z }, { map: HK.art.skull(), size: 460, dur: 1600, y: 380, back: 0, front: true, spin: 0, color: 0xc02a1a, a: 0.75 });
          HK.later(() => { VL().on(T, K('无天魔功_c1'), { x, z, theta: 0 }, { sc: 1.6 }); VL().on(C, K('无影魔蛊_c1'), { x, z, theta: 0 }, { sc: 1.4 }); FX().pillar(x, z, { r: 190, h: 1200, dur: 1200, spread: 1.1, color: 0xff8a5a, color2: 0x6a0404 }); FX().shock(x, z, { r: 680, color: 0xd8ff90, color2: 0x6a0404 }); FX().shock(x, z, { r: 500, delay: 150, w: 0.08, color: 0xff8a5a });
            cloud(x, z, 2.6); FX().debris(x, z, { r0: 180, spark: Object.assign({}, QUY) }); circle(x, z, 280, 8, (px, pz, k, a) => oni(x, z, { face: k % 2 === 0, h: 220, dur: 1000, drift: [Math.cos(a) * 0.4, Math.sin(a) * 0.4] }));
            imp(c, { stop: 130, shake: 440, amp: 24, punch: 0.12, flash: { color: '180,255,90', a: 0.5 } }); }, 220); },
        hit: g('crit', 0.8) } }
  ];
  HK.skills.register(S);
  HK.FACTIONS.xichquy = HK.FH.mk('xichquy', { name: 'Xích Quỷ', color: '#8a1a1a', fx: { [T]: 'r_20.json', [C]: 'r_21.json' },
    lore: 'Mang tên nước Xích Quỷ thuở Kinh Dương Vương, nuôi năm độc vật nơi rừng thiêng nước độc. Đao tẩm vạn độc, gọi cóc · rắn · bọ cạp · rết · nhện trợ chiến, hút hồn kẻ địch để hồi máu.',
    routes: { m: { id: 'm', name: 'Đao độc', weapon: 'dao', vl: 20, role: 'Ngũ độc · hút hồn', desc: '', passive: 'xq_np', skills: S.slice(1).map(s => s.id) } } });
})(window.HK);

/* ---------- data/phai/phudong.js ---------- */
/* PHÙ ĐỔNG — bổng sắt (động tác + hiệu ứng Cái Bang r12). Sắt nung đỏ, tre ngà, ngựa sắt phun lửa. */
(function (HK) {
  'use strict';
  const { VL, styled, H, onHit, onMe, g, trail, ahead, imp, shove, grow, circle, TAU } = HK.FH;
  const FX = styled('fire', 'dust');   // chất liệu riêng của phái
  const T = 'r12';
  const SAT = { color: 0xfff0c8, color2: 0x9a6a22 }, LUA = { color: 0xffd070, color2: 0xc0300a };
  const TRE = { color: 0x3e6a1a, top: 0x8ab83a, thin: 0.09, bamboo: true };
  const bamboo = (x, z, r, n, o) => { const pts = []; for (let k = 0; k < n; k++) { const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * r; pts.push([x + Math.cos(a) * d, z + Math.sin(a) * d, k * 16]); } FX().spikes(pts, Object.assign({ h0: 110, h1: 220, dur: 1300 }, TRE, o)); };
  const S = [
    { id: 'pd_np', fac: 'phudong', name: 'Thiết Cốt Tâm Pháp', icon: 'ironbone', learn: 1, kind: 'passive',
      passive: { proc: 0.15, dmg: 0.7, label: 'Chấn Địa', labelColor: '#ffd070' },
      desc: 'Nhập môn (bị động): xương cứng như sắt; 15% cơ hội mỗi đòn nện bổng chấn đất, gây thêm 70% sát thương quanh mục tiêu.',
      fx: { proc(c, m) { FX().shock(m.x, m.z, { r: 260, color: 0xfff0c0, color2: 0xc08020, w: 0.06 }); FX().dust(m.x, m.z, { n: 10, size: 120 }); FX().debris(m.x, m.z, { r0: 40, rock: { n: 6 }, spark: { n: 8 } }); VL().on(T, '丐帮\\棍扫六合_c.3e', m, { yaw: 0 }); } } },
    { id: 'pd_1', fac: 'phudong', name: 'Roi Sắt Đả Giặc', icon: 'staff', learn: 1, cd: 650, kind: 'atk', basic: true,
      anim: 'atk', rate: 1.35, range: 175, dmg: 1.0, form: 'melee', melee: { reach: 190, arc: 1.8, hits: [450], max: 2 },
      desc: 'Bổ roi sắt liên tiếp, nhát roi để lại vệt sắt nung, trúng tối đa 2 mục tiêu phía trước.',
      fx: { cast(c, L) { trail(c, L(800), SAT.color, SAT.color2); },
        swing(c) { const u = c.u, sd = (u.model && u.model.swing || 0) % 2 ? 1 : -1; FX().arc(u.x, H(u.x, u.z) + 100, u.z, u.theta || 0, Object.assign({ r: 180, w: 60, len: 2.1, tilt: 0.7 * sd, dir: sd, dur: 240 }, SAT)); },
        hit(c, m) { onHit(T, 'mod_3e_2\\53.3e')(c, m); g('hit')(c, m); FX().dust(m.x, m.z, { n: 6, size: 80 }); FX().sparks(m.x, H(m.x, m.z) + 80, m.z, { color: 0xfff0c0, color2: 0xc06010, n: 8 }); imp(c, { stop: 25 }); } } },
    { id: 'pd_2', fac: 'phudong', name: 'Vươn Vai Tráng Sĩ', icon: 'giant', learn: 2, cd: 25000, kind: 'buff',
      anim: 'k122', rate: 1.5, buffAt: 900, buff: { dur: 60000, atk: 0.2, def: 0.35 }, aura: { tag: T, key: 'mod_3e_4\\buff_cbb.3e' },
      desc: 'Vươn vai một cái thành tráng sĩ: thân hình to lớn hẳn lên, đất rung trời chuyển; tăng 20% sức đánh, 35% phòng thủ trong 60 giây.',
      fx: { cast(c, L) { onMe(T, '丐帮\\315_a(偷天换日).3e', { follow: true })(c); const u = c.u; FX().ring(u.x, u.z, { r: 300, dur: 1400, color: 0xffe6a0, color2: 0x9a6a22, grow: 0.5, spin: 0.001 });
          HK.later(() => { FX().pillar(u.x, u.z, { r: 110, h: 900, dur: 900, color: 0xffe08a, color2: 0xa0500a }); FX().shock(u.x, u.z, { r: 460, color: 0xfff0c0, color2: 0xc08020 }); FX().debris(u.x, u.z, { r0: 120 }); FX().text(u.x, H(u.x, u.z) + 380, u.z, 'TRÁNG SĨ', { size: 300, dur: 1300, fill: '#fff4d0', glow: '#ffb030' });
            imp(c, { stop: 60, shake: 300, amp: 14, punch: 0.06, flash: { color: '255,200,90', a: 0.3 } }); }, L(850)); },
        buffOn(u) { grow(u, 1.28, 600); FX().dust(u.x, u.z, { n: 22, size: 150, sp1: 0.5 }); },
        buffEnd(u) { grow(u, 1, 500); } } },
    { id: 'pd_3', fac: 'phudong', name: 'Nhổ Tre Quét Giặc', icon: 'bamboo', learn: 3, cd: 6000, kind: 'atk',
      anim: 'k2337', rate: 1.0, range: 240, dmg: 1.9, form: 'self', self: { r: 320, hits: [420, 800] },
      desc: 'Nhổ cả bụi tre ngà quét hai vòng: tre nhọn trồi lên quanh mình, lá tre bay mù trời, đánh mọi kẻ địch đứng gần.',
      fx: { cast(c, L) { trail(c, L(1000), SAT.color, SAT.color2); }, hit: onHit(T, '丐帮\\棍扫六合_c.3e'),
        land(c, x, z, i) { FX().arc(x, H(x, z) + 70, z, (c.u.theta || 0) + i * 3, { r: 290, w: 90, len: 6, dur: 360, color: 0xe8f0a0, color2: 0x4a6a1a }); FX().leaves(x, z, { n: 30, r0: 200 });
          if (i) { imp(c, { shake: 160, amp: 9 }); return; }
          const pts = []; for (let k = 0; k < 16; k++) { const a = k / 16 * TAU, r = 170 + (k % 2) * 100; pts.push([x + Math.cos(a) * r, z + Math.sin(a) * r, k * 18]); }
          FX().spikes(pts, Object.assign({ h0: 100, h1: 190, dur: 1400 }, TRE)); FX().shock(x, z, { r: 380, color: 0xf0f0b0, color2: 0x6a8a20 }); imp(c, { stop: 40, shake: 200, amp: 10 }); } } },
    { id: 'pd_4', fac: 'phudong', name: 'Thiết Bổng Phá Thạch', icon: 'slam', learn: 4, cd: 7000, kind: 'atk',
      anim: 'k117', rate: 1.2, range: 320, dmg: 2.2, form: 'melee', melee: { reach: 360, arc: 0.9, hits: [760], max: 5 }, stun: 1200,
      desc: 'Giơ bổng sắt nện thẳng xuống: đất nứt thành một đường đá nhọn lao về phía trước, kẻ địch trên đường bị choáng.',
      fx: { cast(c, L) { trail(c, L(1000), LUA.color, LUA.color2); },
        swing(c) { const u = c.u, a = u.theta || 0, pts = []; for (let k = 0; k < 9; k++) { const d = 60 + k * 42; pts.push([u.x + Math.sin(a) * d + HK.rnd(-20, 20), u.z + Math.cos(a) * d + HK.rnd(-20, 20), k * 30]); }
          FX().spikes(pts, { color: 0x4a3a2c, top: 0x8a6a48, h0: 90, h1: 180, dur: 1200 }); const p = ahead(u, 380);
          HK.later(() => { FX().debris(p.x, p.z, { r0: 80 }); FX().shock(p.x, p.z, { r: 260, color: 0xffe0a0, color2: 0xa04010 }); }, 270);
          FX().shock(u.x, u.z, { r: 240, w: 0.07 }); FX().scorch(ahead(u, 200).x, ahead(u, 200).z, { r: 200, dur: 1400, color: 0xffa040, color2: 0x5a1a06 });
          imp(c, { stop: 70, shake: 260, amp: 14, punch: 0.05 }); },
        hit(c, m) { onHit(T, '丐帮\\314_c(霸王卸甲).3e')(c, m); g('crit', 0.7)(c, m); } } },
    { id: 'pd_5', fac: 'phudong', name: 'Phong Ba Roi Sắt', icon: 'fan', learn: 6, cd: 8000, kind: 'atk',
      anim: 'k123', rate: 1.3, range: 360, dmg: 1.6, form: 'melee', melee: { reach: 400, arc: 2.4, hits: [700, 1100, 1500], max: 6 },
      desc: 'Ba đợt roi sắt quét hình quạt, mỗi đợt một vầng sóng sắt nung, gió cuốn bụi mù trúng nhiều kẻ địch phía trước.',
      fx: { cast(c, L) { onMe(T, 'mod_3e\\10.3e')(c); trail(c, L(1800), SAT.color, SAT.color2); },
        swing(c, i) { const u = c.u, p = ahead(u, 200); FX().arc(u.x, H(u.x, u.z) + 80, u.z, u.theta || 0, Object.assign({ r: 360, w: 110, len: 2.6, tilt: (i - 1) * 0.4, dir: i % 2 ? 1 : -1, dur: 320 }, LUA));
          FX().dust(p.x, p.z, { n: 12, size: 150, dir: { x: Math.sin(u.theta) * 0.4, z: Math.cos(u.theta) * 0.4 } }); imp(c, { shake: 120, amp: 7 + i * 2 }); },
        hit: onHit(T, 'mod_3e_2\\53.3e') } },
    { id: 'pd_6', fac: 'phudong', name: 'Thiết Mã Xung Trận', icon: 'hoof', learn: 8, cd: 9000, kind: 'atk',
      anim: 'k120', rate: 1.4, range: 560, dmg: 2.0, form: 'lunge', lunge: { dist: 620, speed: 1.6, r: 120, at: 260, pass: true, endR: 260 },
      desc: 'Thúc ngựa sắt lao xuyên trận giặc, vó ngựa để lại vệt lửa cháy rực; điểm dừng nện bổng hất tung kẻ địch.',
      fx: { cast: onMe(T, '丐帮\\311_a(泥鳅功).3e', { follow: true }),
        lungeTick(c, dt) { const u = c.u; c.acc = (c.acc || 0) + dt; if (c.acc > 60) { c.acc = 0; FX().ghostFire(u.x + HK.rnd(-30, 30), u.z + HK.rnd(-30, 30), Object.assign({ h: 170, dur: 900, growT: 60, add: true }, LUA)); FX().dust(u.x, u.z, { n: 3, size: 110 }); } },
        lungeEnd(c) { const u = c.u; FX().pillar(u.x, u.z, { r: 100, h: 700, dur: 800, color: 0xffe080, color2: 0xc0400a }); FX().shock(u.x, u.z, { r: 440 }); FX().scorch(u.x, u.z, { r: 280, dur: 1600, color: 0xffb050, color2: 0x7a2006 }); FX().debris(u.x, u.z, { r0: 100 });
          shove(c, u.x, u.z, 300, 150); imp(c, { stop: 80, shake: 300, amp: 16, punch: 0.07, flash: { color: '255,170,60', a: 0.28 } }); },
        hit: onHit(T, '丐帮\\314_c2(霸王卸甲).3e') } },
    { id: 'pd_7', fac: 'phudong', name: 'Tre Ngà Vạn Trận', icon: 'bamboogrove', learn: 10, cd: 13000, kind: 'atk',
      anim: 'k121', rate: 1.3, range: 480, dmg: 2.8, form: 'rain', rain: { n: 8, r: 260, every: 160, at: 600, hitR: 150 }, stun: 1000,
      desc: 'Cắm bổng xuống đất gọi rừng tre ngà: từng cụm tre nhọn đâm vọt lên giữa vùng địch, cụm cuối cao vút như tường thành.',
      fx: { cast(c, L) { trail(c, L(1400), SAT.color, SAT.color2); const t = c.t || ahead(c.u, 300); HK.later(() => { FX().ring(t.x, t.z, { r: 380, dur: 1800, color: 0xe2f0a0, color2: 0x3a5a10, band: 0.2 }); FX().leaves(t.x, t.z, { n: 40, r0: 260, life: 2000 }); }, L(400)); },
        drop(c, x, z, i, last) { if (!last) { bamboo(x, z, 90, 6); FX().dust(x, z, { n: 6, size: 120 }); FX().shock(x, z, { r: 200, w: 0.06, color: 0xf0f0b0, color2: 0x6a8a20 }); imp(c, { shake: 90, amp: 6 }); return; }
          const pts = []; circle(x, z, 150, 14, (px, pz, k) => pts.push([px, pz, k * 12])); circle(x, z, 70, 7, (px, pz, k) => pts.push([px, pz, 60 + k * 12]));
          FX().spikes(pts, Object.assign({ h0: 220, h1: 360, dur: 1800 }, TRE)); FX().leaves(x, z, { n: 50, r0: 120, up1: 0.6 }); FX().shock(x, z, { r: 480 }); FX().debris(x, z, { r0: 120 });
          imp(c, { stop: 90, shake: 320, amp: 16, punch: 0.07, flash: { color: '200,255,120', a: 0.22 } }); },
        hit: onHit(T, '丐帮\\棍扫六合_c.3e') } },
    { id: 'pd_8', fac: 'phudong', name: 'Thiên Vương Giáng Thế', icon: 'heavenking', learn: 12, cd: 12000, kind: 'atk',
      anim: 'k118', rate: 1.2, range: 300, dmg: 3.0, form: 'self', self: { r: 420, hits: [1300] },
      desc: 'Hóa thân Phù Đổng Thiên Vương cao lớn gấp rưỡi, nhảy vọt lên rồi giáng bổng xuống: cột lửa vàng vút trời, đá văng, kẻ địch quanh mình bị hất tung.',
      fx: { cast(c, L) { const u = c.u; onMe(T, '丐帮\\313_a(偷龙 转凤).3e', { follow: true })(c); grow(u, (u.model && u.model.root.scale.x || 1) * 1.45, L(500)); trail(c, L(1500), LUA.color, LUA.color2);
          FX().ring(u.x, u.z, { r: 260, dur: L(1300), color: 0xffd070, color2: 0x7a3006, grow: 0.9, follow: u }); HK.later(() => imp(c, { slow: [0.35, 200] }), L(1050)); },
        land(c, x, z) { const u = c.u, base = c.src.dmg && G2().buffs && G2().buffs.pd_2 ? 1.28 : 1; HK.later(() => grow(u, base, 500), 300);
          FX().pillar(x, z, { r: 170, h: 1100, dur: 1100, spread: 1, color: 0xffe08a, color2: 0xc04008 }); FX().shock(x, z, { r: 640, color: 0xfff0c0, color2: 0xd06010 }); FX().shock(x, z, { r: 460, delay: 140, w: 0.07 });
          FX().debris(x, z, { r0: 140 }); FX().debris(x, z, { r0: 280, rock: { n: 10 } }); FX().scorch(x, z, { r: 420, dur: 2200, color: 0xffb050, color2: 0x6a2006 });
          VL().on(T, '丐帮\\打狗棍阵_c1.3e', { x, z, theta: 0 }, { sc: 1.3 }); shove(c, x, z, 440, 200);
          imp(c, { stop: 110, shake: 400, amp: 20, punch: 0.1, flash: { color: '255,210,110', a: 0.45 } }); },
        hit: g('crit', 0.8) } },
    { id: 'pd_9', fac: 'phudong', name: 'Ngựa Sắt Phun Lửa', icon: 'horse', learn: 14, cd: 20000, kind: 'atk',
      anim: 'k124', rate: 1.6, range: 330, dmg: 4.2, form: 'self', self: { r: 400, hits: [900, 1800, 2700, 3600, 4500] }, stun: 1500,
      desc: 'Tuyệt kỹ: múa roi thành trận, ngựa sắt hí vang phun lửa quanh trận năm đợt liên hoàn; đợt cuối cột lửa xé trời, kẻ địch trong trận bị choáng.',
      fx: { cast(c, L) { onMe(T, '丐帮\\打狗棍阵_a1.3e', { follow: true })(c); trail(c, L(5000), LUA.color, LUA.color2); const u = c.u;
          FX().text(u.x, H(u.x, u.z) + 420, u.z, 'PHÙ ĐỔNG', { size: 340, dur: 1600, fill: '#fff0c8', glow: '#ff7a20' }); FX().ring(u.x, u.z, { r: 440, dur: L(5000), color: 0xffd070, color2: 0xa0300a, band: 0.18, spin: 0.0015 }); },
        hit: onHit(T, '丐帮\\打狗棍阵_c1.3e'),
        land(c, x, z, i) {
          FX().shock(x, z, { r: 460, color: 0xffe0a0, color2: 0xd0401a }); circle(x, z, 310, 6, (px, pz, k, a) => FX().ghostFire(px, pz, Object.assign({ h: 230, w: 130, dur: 700, growT: 90, add: true, drift: [Math.cos(a + 1.6) * 0.25, Math.sin(a + 1.6) * 0.25] }, LUA)), i * 0.5);
          if (i < 4) { imp(c, { shake: 160, amp: 9 }); return; }
          FX().pillar(x, z, { r: 200, h: 1300, dur: 1300, spread: 1.1, color: 0xffd070, color2: 0xc0200a }); FX().scorch(x, z, { r: 420, dur: 2400, color: 0xffb050, color2: 0x7a2006 }); FX().debris(x, z, { r0: 200, rock: { n: 12 } });
          imp(c, { stop: 120, shake: 420, amp: 22, punch: 0.1, flash: { color: '255,140,40', a: 0.5 } }); } } }
  ];
  const G2 = () => HK.game || {};
  HK.skills.register(S);
  HK.FACTIONS.phudong = HK.FH.mk('phudong', { name: 'Phù Đổng', color: '#9a6a22', fx: { [T]: 'r_12.json' },
    lore: 'Truyền nhân roi sắt của Phù Đổng Thiên Vương. Vươn vai hóa tráng sĩ, nhổ tre ngà quét giặc, ngựa sắt phun lửa: lì đòn, đánh choáng cả bầy.',
    routes: { m: { id: 'm', name: 'Bổng sắt', weapon: 'roi', vl: 12, role: 'Lì đòn · khống chế', desc: '', passive: 'pd_np', skills: S.slice(1).map(s => s.id) } } });
})(window.HK);

/* ---------- data/phai/thanco.js ---------- */
/* THẦN CƠ — ám khí, nỏ thần, cơ quan, độc (động tác + hiệu ứng Đường Môn r6). Thép xanh lạnh + độc lục. */
(function (HK) {
  'use strict';
  const { VL, styled, H, face, onHit, onMe, g, ahead, imp, pull, circle, fall, orbit, TAU } = HK.FH;
  const FX = styled('steel', 'steel');   // chất liệu riêng của phái
  const T = 'r6', K = s => '唐门\\' + s + '.3e';
  const THEP = { color: 0xe8f6ff, color2: 0x3a7ac0 }, DOC = { color: 0xb8ff70, color2: 0x1a6a1a }, VANG = { color: 0xfff0b0, color2: 0xc08a20 };
  const needle = (o) => FX().dart(Object.assign({ map: HK.art.needle(), w: 90, h: 30, glowSize: 60, tw: 5, tail: 120 }, THEP, o));
  const poisonPuff = (x, z, s) => { s = s || 1; FX().burst(x, H(x, z) + 40, z, { tex: 'dust', normal: true, alpha: 0.5, color: 0x8ad050, color2: 0x1a5a14, n: 12 * s, size: 90 * s, sp0: 0.02, sp1: 0.1, up0: 0.02, up1: 0.08, grav: -0.00002, life: 1300, r0: 50 * s, grow: 0.03 }); FX().embers(x, H(x, z) + 30, z, { color: 0xd8ff90, color2: 0x2a8a2a, n: 6 * s, r0: 60 * s }); FX().decal(x, z, { map: HK.art.blot(), color: 0x3a9a20, r: 140 * s, dur: 1800, a: 0.5 }); };
  const S = [
    { id: 'tc_np', fac: 'thanco', name: 'Cơ Quan Tâm Pháp', icon: 'gear', learn: 1, kind: 'passive',
      passive: { proc: 0.16, dmg: 0.5, label: 'Độc Châm', labelColor: '#a8ff70' },
      desc: 'Nhập môn (bị động): mọi ám khí đều tẩm độc; 16% cơ hội kim độc phát tác, nổ khói lục gây thêm 50% sát thương.',
      fx: { proc(c, m) { poisonPuff(m.x, m.z, 0.8); VL().on(T, K('111_c(锁命针)'), m, { yaw: 0 }); } } },
    { id: 'tc_1', fac: 'thanco', name: 'Phi Châm', icon: 'needle', learn: 1, cd: 600, kind: 'atk', basic: true,
      anim: 'atk', rate: 1.4, range: 480, dmg: 1.0, form: 'missiles', missiles: { shape: 'fan', n: 2, gap: 0.08, at: 380, speed: 1.7, dist: 560, r: 50, y: 100 },
      desc: 'Búng hai mũi phi châm thép xanh, bay nhanh như chớp, đâm xuyên giáp kẻ địch ở xa.',
      fx: { missile(c, m) { return needle(); }, hit(c, m) { onHit(T, K('穿心针_b'))(c, m); g('hit')(c, m); FX().sparks(m.x, H(m.x, m.z) + 90, m.z, Object.assign({ n: 6 }, THEP)); imp(c, { stop: 20 }); } } },
    { id: 'tc_2', fac: 'thanco', name: 'Thần Cơ Nhãn', icon: 'eye', learn: 2, cd: 25000, kind: 'buff',
      anim: 'k2300', rate: 1.0, buffAt: 700, buff: { dur: 60000, atk: 0.25, aspd: 0.2 }, aura: { color: 0x9ad8ff, color2: 0x1a4a8a, r: 48, h: 200 },
      desc: 'Mở thần nhãn soi thấu cơ quan: bánh răng thép xoay dưới chân, phi đao lơ lửng quanh mình; tăng 25% sức đánh, 20% tốc độ ra đòn trong 60 giây.',
      fx: { cast(c, L) { const u = c.u; onMe(T, K('101_a(心眼)'), { follow: true })(c); FX().ring(u.x, u.z, { r: 280, dur: 1800, map: HK.art.seal('gear'), color: 0xd8f0ff, color2: 0x2a5a9a, grow: 0.4, spin: 0.002, follow: u });
          orbit(u, 8, { map: HK.art.needle, colors: [0xe8f6ff], size: 70, r: 120, ms: 1600, spin: 0.008 });
          HK.later(() => { FX().shock(u.x, u.z, { r: 380, color: 0xe8f6ff, color2: 0x3a7ac0 }); FX().flash(u.x, H(u.x, u.z) + 140, u.z, { size: 360, color: 0x9ad8ff }); imp(c, { stop: 40, shake: 160, amp: 8, flash: { color: '120,200,255', a: 0.22 } }); }, L(700)); } } },
    { id: 'tc_3', fac: 'thanco', name: 'Bạo Vũ Lê Hoa Châm', icon: 'needles', learn: 3, cd: 5000, kind: 'atk',
      anim: 'k61', rate: 1.6, range: 520, dmg: 1.6, form: 'missiles', missiles: { shape: 'fan', n: 9, gap: 0.11, at: 700, speed: 1.6, dist: 600, r: 55, y: 100, k: 0.45 },
      desc: 'Mở hộp Lê Hoa: chín mũi kim bung xòe như mưa rào, mỗi mũi để lại vệt sáng, phủ kín cả quạt phía trước.',
      fx: { cast(c, L) { onMe(T, K('110_a(暴雨梨花针)'))(c); HK.later(() => { const p = ahead(c.u, 80); FX().flash(p.x, H(p.x, p.z) + 110, p.z, { size: 260, color: 0xbfe4ff }); imp(c, { shake: 100, amp: 6 }); }, L(700)); },
        missile(c, m) { return needle({ tail: 160 }); },
        hit(c, m) { onHit(T, K('110_c(暴雨梨花针)'))(c, m); FX().sparks(m.x, H(m.x, m.z) + 90, m.z, Object.assign({ n: 5 }, THEP)); } } },
    { id: 'tc_4', fac: 'thanco', name: 'Liên Châu Thần Nỏ', icon: 'crossbow', learn: 4, cd: 6500, kind: 'atk',
      anim: 'k70', rate: 1.2, range: 600, dmg: 2.0, form: 'missiles', missiles: { shape: 'line', n: 5, gap: 70, at: 600, speed: 2.0, dist: 720, r: 70, pierce: true, y: 100, k: 0.5 },
      desc: 'Nỏ liên châu theo phép nỏ thần Cổ Loa: năm mũi tên vàng nối đuôi nhau bắn xuyên cả hàng địch, mũi nào trúng cũng nổ chớp vàng.',
      fx: { cast(c, L) { onMe(T, K('112_a(含沙射影)'))(c); HK.later(() => imp(c, { shake: 140, amp: 7, punch: 0.03 }), L(600)); },
        missile(c, m) { return FX().dart(Object.assign({ map: HK.art.bolt(), w: 130, h: 130, glowSize: 80, tw: 8, tail: 200 }, VANG)); },
        hit(c, m) { onHit(T, K('105_c(追心箭)'))(c, m); FX().flash(m.x, H(m.x, m.z) + 90, m.z, { size: 200, color: 0xffd070 }); FX().sparks(m.x, H(m.x, m.z) + 90, m.z, Object.assign({ n: 8 }, VANG)); imp(c, { stop: 25 }); } } },
    { id: 'tc_5', fac: 'thanco', name: 'Câu Hồn Tỉnh', icon: 'trap', learn: 6, cd: 9000, kind: 'atk',
      anim: 'k65', rate: 1.0, range: 480, dmg: 2.0, form: 'rain', rain: { n: 1, r: 0, at: 500, hitR: 170 }, stun: 2200,
      desc: 'Ném bẫy cơ quan xuống chân địch: bánh răng mở toang, hàng cọc thép đâm vọt lên kẹp chặt, kẻ địch bị choáng 2,2 giây.',
      fx: { cast: onMe(T, K('104_b(勾魂阱)')),
        drop(c, x, z) { FX().ring(x, z, { r: 230, dur: 1500, map: HK.art.seal('gear'), color: 0xd8f0ff, color2: 0x2a5a9a, grow: 0.25, spin: -0.004 });
          const pts = []; circle(x, z, 130, 12, (px, pz, k) => pts.push([px, pz, 120 + k * 10])); circle(x, z, 60, 6, (px, pz, k) => pts.push([px, pz, 180 + k * 10]));
          FX().spikes(pts, { color: 0x3a4a5a, top: 0x9ab8d0, thin: 0.12, h0: 120, h1: 200, dur: 1500 }); VL().on(T, K('104_c(勾魂阱)'), { x, z, theta: 0 }, {});
          HK.later(() => { FX().shock(x, z, { r: 300, color: 0xe8f6ff, color2: 0x3a7ac0 }); FX().sparks(x, H(x, z) + 60, z, Object.assign({ n: 16 }, THEP)); imp(c, { stop: 60, shake: 200, amp: 10, punch: 0.04 }); }, 140); },
        hit: g('crit', 0.7) } },
    { id: 'tc_6', fac: 'thanco', name: 'Dẫn Độc Sa', icon: 'poison', learn: 8, cd: 8000, kind: 'atk',
      anim: 'k66', rate: 1.5, range: 340, dmg: 2.2, form: 'melee', melee: { reach: 400, arc: 1.5, hits: [500, 900, 1300], max: 6 },
      desc: 'Vung tay rải ba đợt cát độc thành hình quạt, khói lục cuộn trào, đất phía trước loang vũng độc.',
      fx: { cast: onMe(T, K('引毒砂_a')),
        swing(c, i) { const u = c.u, a = u.theta || 0; FX().burst(u.x + Math.sin(a) * 60, H(u.x, u.z) + 90, u.z + Math.cos(a) * 60, { tex: 'dust', normal: true, alpha: 0.5, color: 0x9ae060, color2: 0x2a6a1a, n: 26, size: 80, dir: { x: Math.sin(a) * 0.7, z: Math.cos(a) * 0.7 }, sp1: 0.4, up0: 0, up1: 0.1, grav: 0, drag: 0.004, life: 900, grow: 0.06 });
          const p = ahead(u, 220 + i * 50); poisonPuff(p.x, p.z, 1 + i * 0.2); imp(c, { shake: 80, amp: 5 }); },
        hit(c, m) { onHit(T, K('引毒砂_b'))(c, m); } } },
    { id: 'tc_7', fac: 'thanco', name: 'Mãn Thiên Hoa Vũ', icon: 'flowerrain', learn: 10, cd: 12000, kind: 'atk',
      anim: 'k68', rate: 1.6, range: 500, dmg: 2.8, form: 'rain', rain: { n: 12, r: 280, every: 110, at: 700, hitR: 130 },
      desc: 'Tung ám khí lên trời rồi để chúng rơi như mưa hoa: trăm mũi phi tiêu từ trên cao trút xuống vùng địch, cánh hoa thép bay lả tả.',
      fx: { cast(c, L) { onMe(T, K('113_a_1(满天花雨)'), { follow: true })(c); const t = c.t || ahead(c.u, 300); HK.later(() => { FX().ring(t.x, t.z, { r: 360, dur: 2200, map: HK.art.seal('star'), color: 0xd8f0ff, color2: 0x2a5a9a, band: 0.3, spin: 0.001 }); FX().petals(t.x, t.z, { n: 40, r0: 280, y0: 400, life: 2400, color: 0xd8f0ff, color2: 0xff8ab8 }); }, L(500)); },
        drop(c, x, z, i, last) { for (let k = 0; k < (last ? 6 : 2); k++) fall(x + HK.rnd(-50, 50), z + HK.rnd(-50, 50), Object.assign({ map: HK.art.needle(), w: 110, h: 34, glowSize: 60, tw: 5, ms: 200, hy: 700, side: 260, delay: k * 40, land(px, pz) { FX().sparks(px, H(px, pz) + 20, pz, Object.assign({ n: 6 }, THEP)); } }, THEP));
          HK.later(() => { if (!last) { FX().shock(x, z, { r: 170, w: 0.06, color: 0xe8f6ff, color2: 0x3a7ac0 }); if (i % 3 === 0) VL().on(T, K('113_c_1(满天花雨)'), { x, z, theta: 0 }, {}); return; }
            FX().shock(x, z, { r: 420, color: 0xe8f6ff, color2: 0x3a7ac0 }); FX().petals(x, z, { n: 50, r0: 60, sp1: 0.6, up1: 0.5, color: 0xffd0e0, color2: 0xff6a9a }); VL().on(T, K('113_c_1(满天花雨)'), { x, z, theta: 0 }, { sc: 1.4 });
            imp(c, { stop: 80, shake: 280, amp: 14, punch: 0.06, flash: { color: '200,230,255', a: 0.3 } }); }, 220); },
        hit: onHit(T, K('穿心针_b')) } },
    { id: 'tc_8', fac: 'thanco', name: 'Hấp Tinh Trận', icon: 'starvortex', learn: 12, cd: 14000, kind: 'atk',
      anim: 'k73', rate: 1.6, range: 480, dmg: 3.0, form: 'rain', rain: { n: 6, r: 60, every: 280, at: 800, hitR: 200 },
      desc: 'Bày trận Hấp Tinh: sáu lưỡi đao xoáy hút kẻ địch vào giữa, độc khí cuộn thành lốc, cuối cùng trận nổ tung tóe kim độc.',
      fx: { cast(c, L) { const t = c.t ? { x: c.t.x, z: c.t.z } : ahead(c.u, 300);
          HK.later(() => { VL().on(T, K('吸星阵_a1'), { x: t.x, z: t.z, theta: 0 }, { sc: 1.3 }); FX().vortex(t.x, t.z, { r: 420, dur: 2400, arms: 6, color: 0xb8ff70, color2: 0x0a3a0a }); FX().ring(t.x, t.z, { r: 440, dur: 2400, map: HK.art.seal('star'), color: 0xc8ff90, color2: 0x1a5a1a, spin: 0.002 }); pull(c, t.x, t.z, 560, 1700); imp(c, { shake: 1500, amp: 4 }); }, L(300)); },
        drop(c, x, z, i, last) { if (!last) { VL().on(T, K('吸星阵_b1'), { x, z, theta: 0 }, { yaw: i }); poisonPuff(x + HK.rnd(-120, 120), z + HK.rnd(-120, 120), 0.8); return; }
          FX().pillar(x, z, { r: 150, h: 900, dur: 1000, color: 0xc8ff80, color2: 0x1a6a1a }); FX().shock(x, z, { r: 540, color: 0xd8ff90, color2: 0x2a8a2a }); poisonPuff(x, z, 2.2);
          for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; const d = needle({ tail: 140 }); let t = 0; FX().add({ update(dt) { t += dt; const r = 40 + t * 0.9; d.obj.position.set(x + Math.cos(a) * r, H(x, z) + 90, z + Math.sin(a) * r); if (t > 380) { d.end(); return false; } return true; } }); }
          imp(c, { stop: 90, shake: 320, amp: 16, punch: 0.07, flash: { color: '160,255,120', a: 0.3 } }); },
        hit: onHit(T, K('103_c(毒刺骨)')) } },
    { id: 'tc_9', fac: 'thanco', name: 'Thiên Cơ Vạn Tiễn', icon: 'arrows', learn: 14, cd: 20000, kind: 'atk',
      anim: 'k74', rate: 1.4, range: 520, dmg: 3.8, form: 'rain', rain: { n: 14, r: 320, every: 120, at: 800, hitR: 130 },
      desc: 'Tuyệt kỹ: dựng giàn nỏ cơ quan trên không, vạn mũi tên vàng trút xuống như mưa sao băng, mũi cuối là mũi nỏ thần nổ tung cả trận địa.',
      fx: { cast(c, L) { onMe(T, 'mod_3e_4\\duongmon_5.3e', { follow: true })(c); const t = c.t || ahead(c.u, 300); imp(c, { flash: { color: '10,30,60', a: 0.3, center: 0.6, ms: 900 } });
          HK.later(() => { FX().ring(t.x, t.z, { r: 470, dur: 3000, map: HK.art.seal('gear'), color: 0xffe8a0, color2: 0x8a5a10, band: 0.25, spin: 0.0012 }); FX().text(t.x, H(t.x, t.z) + 420, t.z, 'VẠN TIỄN', { size: 320, dur: 1500, fill: '#fff6d8', glow: '#ffb020' }); }, L(300)); },
        drop(c, x, z, i, last) { const u = c.u, sa = Math.atan2(u.z - z, u.x - x);
          for (let k = 0; k < (last ? 1 : 3); k++) fall(x + HK.rnd(-40, 40), z + HK.rnd(-40, 40), Object.assign({ map: HK.art.bolt(), w: last ? 300 : 140, h: last ? 300 : 140, glowSize: last ? 200 : 80, tw: last ? 20 : 8, ms: last ? 300 : 220, hy: 800, side: 420, sa: sa + HK.rnd(-0.3, 0.3), delay: k * 50, tail: 200, land(px, pz) { FX().flash(px, H(px, pz) + 30, pz, { size: last ? 500 : 160, color: 0xffd070 }); FX().sparks(px, H(px, pz) + 20, pz, Object.assign({ n: last ? 30 : 6 }, VANG)); } }, VANG));
          HK.later(() => { if (!last) { FX().shock(x, z, { r: 190, w: 0.06, color: 0xfff0b0, color2: 0xc08a20 }); if (i % 2) imp(c, { shake: 80, amp: 6 }); return; }
            FX().pillar(x, z, { r: 170, h: 1200, dur: 1200, spread: 1, color: 0xfff0a0, color2: 0xb06a10 }); FX().shock(x, z, { r: 640, color: 0xfff0c0, color2: 0xd09020 }); FX().shock(x, z, { r: 460, delay: 140, w: 0.07 }); FX().debris(x, z, { r0: 160 }); FX().scorch(x, z, { r: 380, dur: 2200, color: 0xffd070, color2: 0x5a3a06 });
            imp(c, { stop: 120, shake: 420, amp: 22, punch: 0.1, flash: { color: '255,220,120', a: 0.5 } }); }, last ? 300 : 220); },
        hit: g('crit', 0.8) } }
  ];
  HK.skills.register(S);
  HK.FACTIONS.thanco = HK.FH.mk('thanco', { name: 'Thần Cơ', color: '#3a7ac0', fx: { [T]: 'r_6.json' },
    lore: 'Hậu duệ thợ nỏ thành Cổ Loa, giữ bí truyền cơ quan và ám khí. Đánh từ xa bằng phi châm, nỏ liên châu, bẫy cơ quan và độc sa.',
    routes: { m: { id: 'm', name: 'Ám khí', weapon: 'tay', vl: 6, role: 'Bắn xa · bẫy', desc: '', passive: 'tc_np', skills: S.slice(1).map(s => s.id) } } });
})(window.HK);

/* ---------- data/phai/lackiem.js ---------- */
/* LẠC KIẾM — kiếm khí ngọc bích, sóng Bạch Đằng, chim Lạc, rùa vàng (động tác lưu phái Lạc Hồng r32). */
(function (HK) {
  'use strict';
  const { VL, styled, H, onHit, onMe, g, trail, ahead, imp, shove, pull, circle, orbit, TAU } = HK.FH;
  const FX = styled('water', 'water');   // chất liệu riêng của phái
  const T = 'r32';
  const NGOC = { color: 0xd8fff6, color2: 0x0a8a8a }, NUOC = { color: 0xe8fbff, color2: 0x2a7ad0 }, KIM = { color: 0xfff0b0, color2: 0xb07a10 };
  const fly = (o) => FX().dart(Object.assign({ map: HK.art.sword(), w: 150, h: 150, glowSize: 90, tw: 10, tail: 180 }, NGOC, o));
  const S = [
    { id: 'lk_np', fac: 'lackiem', name: 'Lạc Thần Kiếm Ý', icon: 'swordqi', learn: 1, kind: 'passive',
      passive: { proc: 0.15, dmg: 0.7, label: 'Kiếm Khí', labelColor: '#7ff0dc' },
      desc: 'Nhập môn (bị động): kiếm ý theo người; 15% cơ hội một thanh kiếm khí từ trời cắm xuống mục tiêu, gây thêm 70% sát thương.',
      fx: { proc(c, m) { FX().blade(m.x, m.z, { len: 200, h: 500, fall: 150, stay: 260, r: 160, color: 0x40e0c0, tint: 0xd8fff6 }); } } },
    { id: 'lk_1', fac: 'lackiem', name: 'Lạc Thần Kiếm Pháp', icon: 'sword', learn: 1, cd: 550, kind: 'atk', basic: true,
      anim: 'atk', rate: 1.4, range: 170, dmg: 1.0, form: 'melee', melee: { reach: 185, arc: 1.7, hits: [420], max: 2 },
      desc: 'Kiếm pháp Lạc Hồng nhẹ như nước chảy, mỗi đường kiếm để lại vầng sáng ngọc bích.',
      fx: { cast(c, L) { trail(c, L(700), NGOC.color, NGOC.color2); },
        swing(c) { const u = c.u, sd = (u.model && u.model.swing || 0) % 2 ? 1 : -1; FX().arc(u.x, H(u.x, u.z) + 105, u.z, u.theta || 0, Object.assign({ r: 175, w: 50, len: 2.2, tilt: 0.8 * sd, dir: sd, dur: 230 }, NGOC)); },
        hit(c, m) { onHit(T, '昆仑\\银色被击2.3e')(c, m); g('hit')(c, m); FX().sparks(m.x, H(m.x, m.z) + 90, m.z, Object.assign({ n: 8 }, NGOC)); imp(c, { stop: 22 }); } } },
    { id: 'lk_2', fac: 'lackiem', name: 'Lạc Long Thần Công', icon: 'dragon', learn: 2, cd: 25000, kind: 'buff',
      anim: 'k2350', rate: 1.0, buffAt: 800, buff: { dur: 60000, atk: 0.25, aspd: 0.12, mspd: 0.15 }, aura: { color: 0x7ff0dc, color2: 0x0a4a6a, r: 50, h: 210 },
      desc: 'Gọi hồn rồng Lạc Long Quân: sóng nước xoáy dưới chân, chín thanh kiếm ngọc bay quanh mình; tăng 25% sức đánh, 12% tốc đánh, 15% tốc chạy trong 60 giây.',
      fx: { cast(c, L) { const u = c.u; onMe(T, 'mod_3e_3\\vong_nobang.3e', { follow: true })(c); FX().ring(u.x, u.z, { r: 300, dur: 1800, map: HK.art.seal('wave'), color: 0xd8fff6, color2: 0x0a6a8a, grow: 0.4, spin: 0.0016, follow: u });
          orbit(u, 9, { map: HK.art.sword, colors: [0xd8fff6], size: 110, r: 130, ms: 1700, spin: 0.007 });
          HK.later(() => { FX().pillar(u.x, u.z, { r: 100, h: 820, dur: 900, color: 0xc8fff0, color2: 0x0a6a8a }); FX().splash(u.x, u.z, { r: 420 }); FX().wisp(u.x - 200, H(u.x, u.z) + 40, u.z, u.x + 200, H(u.x, u.z) + 300, u.z, Object.assign({ dur: 600, arc: 260, size: 90 }, NGOC));
            imp(c, { stop: 50, shake: 200, amp: 10, punch: 0.05, flash: { color: '120,255,230', a: 0.25 } }); }, L(750)); } } },
    { id: 'lk_3', fac: 'lackiem', name: 'Lạc Điểu Truy Hồn', icon: 'lacbird', learn: 3, cd: 5000, kind: 'atk',
      anim: 'k1892', rate: 1.3, range: 560, dmg: 1.5, form: 'missiles', missiles: { shape: 'fan', n: 3, gap: 0.28, at: 700, speed: 1.2, dist: 640, r: 80, pierce: true, y: 120 },
      desc: 'Kiếm khí hóa ba con chim Lạc trên mặt trống đồng, sải cánh bay xuyên hàng địch, lông vũ ánh ngọc rơi lả tả.',
      fx: { cast: onMe(T, '昆仑\\惊蛰剑罡（剑）_a.3e'),
        missile(c, m) { const d = FX().dart(Object.assign({ map: HK.art.bird(), w: 170, h: 170, glowSize: 120, tw: 18, tail: 260 }, NGOC)); let e = 0;
          return { obj: d.obj, tick(dt, mm) { if ((e -= dt) <= 0 && !FX().busy()) { e = 70; FX().embers(mm.x, H(mm.x, mm.z) + mm.y, mm.z, { color: 0xd8fff6, color2: 0x0a8a8a, n: 2, r0: 30 }); } }, end() { d.end(); } }; },
        hit(c, m) { onHit(T, '昆仑\\凌霜剑气（剑）_b.3e')(c, m); FX().sparks(m.x, H(m.x, m.z) + 100, m.z, Object.assign({ n: 10 }, NGOC)); imp(c, { stop: 25 }); } } },
    { id: 'lk_4', fac: 'lackiem', name: 'Đông Sơn Kiếm Trận', icon: 'drum', learn: 4, cd: 7000, kind: 'atk',
      anim: 'k2351', rate: 1.1, range: 260, dmg: 2.0, form: 'self', self: { r: 330, hits: [700, 1200] },
      desc: 'Mặt trống đồng Đông Sơn hiện dưới chân, tám thanh kiếm ngọc cắm xuống quanh vành trống rồi nổ sóng kiếm hai lần.',
      fx: { cast(c, L) { const u = c.u; FX().ring(u.x, u.z, { r: 360, dur: L(1700), color: 0xd8fff6, color2: 0x0a7a7a, band: 0.25, spin: 0.001, follow: u }); trail(c, L(1400), NGOC.color, NGOC.color2);
          circle(u.x, u.z, 260, 8, (x, z, i) => FX().blade(x, z, { len: 220, h: 600, fall: 160, stay: L(900), delay: L(300) + i * 45, r: 140, color: 0x40e0c0, tint: 0xd8fff6 }), u.theta); },
        land(c, x, z, i) { FX().shock(x, z, { r: 420 + i * 60, color: 0xd8fff6, color2: 0x0a8a8a }); VL().on(T, 'mod_3e_3\\kiem_no.3e', { x, z, theta: 0 }, { sc: 1.2 });
          if (i) { FX().splash(x, z, { r: 460 }); imp(c, { stop: 60, shake: 240, amp: 12, punch: 0.05 }); } else imp(c, { shake: 140, amp: 8 }); },
        hit: onHit(T, '昆仑\\银色被击2.3e') } },
    { id: 'lk_5', fac: 'lackiem', name: 'Tản Viên Thần Bộ', icon: 'stride', learn: 6, cd: 8000, kind: 'atk',
      anim: 'k1886', rate: 1.0, range: 560, dmg: 1.8, form: 'lunge', lunge: { dist: 620, speed: 1.9, r: 110, at: 200, pass: true, endR: 240 },
      desc: 'Thân pháp Sơn Tinh vượt núi: lướt xuyên hàng địch để lại chuỗi bóng kiếm và sóng nước, điểm dừng cuộn sóng hất văng kẻ địch.',
      fx: { cast: onMe(T, 'mod_3e_4\\doanthi_satnguoi2.3e', { follow: true }),
        lungeTick(c, dt) { const u = c.u; c.acc = (c.acc || 0) + dt; if (c.acc > 55) { c.acc = 0; FX().flash(u.x, H(u.x, u.z) + 100, u.z, { size: 160, color: 0x7ff0dc, dur: 300 }); FX().decal(u.x, u.z, { map: HK.art.blot(), color: 0x5ad0e0, r: 70, dur: 900, a: 0.4, add: true }); } },
        lungeEnd(c) { const u = c.u; FX().splash(u.x, u.z, { r: 440 }); VL().on(T, 'mod_3e_3\\nuoc_nguoito.3e', u, { sc: 1.3 }); FX().ring(u.x, u.z, { r: 300, dur: 900, map: HK.art.seal('wave'), color: 0xd8fff6, color2: 0x0a6a8a });
          shove(c, u.x, u.z, 280, 140); imp(c, { stop: 70, shake: 240, amp: 12, punch: 0.06, flash: { color: '120,230,255', a: 0.22 } }); },
        hit: onHit(T, '昆仑\\凌霜剑气（剑）_b.3e') } },
    { id: 'lk_6', fac: 'lackiem', name: 'Thuận Thiên Kiếm Quyết', icon: 'bigsword', learn: 8, cd: 10000, kind: 'atk',
      anim: 'k1893', rate: 1.4, range: 500, dmg: 2.6, form: 'rain', rain: { n: 1, r: 0, at: 900, hitR: 190 }, stun: 1600,
      desc: 'Giơ kiếm thỉnh gươm Thuận Thiên: thanh gươm thần khổng lồ từ mây giáng thẳng xuống, sấm ngọc nổ tung, kẻ địch bị choáng.',
      fx: { cast(c, L) { onMe(T, '昆仑\\炼剑-天冥_a.3e', { follow: true })(c); const t = c.t || ahead(c.u, 300); HK.later(() => FX().ring(t.x, t.z, { r: 300, dur: 1200, color: 0xfff0b0, color2: 0x0a6a6a, map: HK.art.seal('batquai'), grow: 0.5 }), L(300)); },
        drop(c, x, z) { FX().blade(x, z, { len: 560, h: 1000, fall: 200, stay: 800, r: 420, color: 0x40e0c0, tint: 0xfff6d0 }); FX().strike(x, z, { color: 0xe8fff6, color2: 0x20c0b0, w: 40 });
          HK.later(() => { VL().on(T, '武当\\406_b_2(奔雷剑法).3e', { x, z, theta: 0 }, { sc: 1.4 }); FX().debris(x, z, { r0: 120, spark: Object.assign({}, KIM) }); FX().shock(x, z, { r: 300, delay: 120, w: 0.08 });
            imp(c, { stop: 100, shake: 360, amp: 18, punch: 0.09, flash: { color: '200,255,240', a: 0.42 } }); }, 200); },
        hit: g('crit', 0.8) } },
    { id: 'lk_7', fac: 'lackiem', name: 'Bạch Đằng Kiếm Vực', icon: 'stakes', learn: 10, cd: 13000, kind: 'atk',
      anim: 'k1896', rate: 1.8, range: 480, dmg: 2.8, form: 'rain', rain: { n: 9, r: 280, every: 150, at: 700, hitR: 150 },
      desc: 'Biến vùng địch thành sông Bạch Đằng: nước triều dâng, từng hàng cọc gỗ bịt sắt đâm vọt lên giữa sóng, cọc cuối dựng thành rừng.',
      fx: { cast(c, L) { const t = c.t || ahead(c.u, 300); HK.later(() => { FX().ring(t.x, t.z, { r: 420, dur: 2400, map: HK.art.seal('wave'), color: 0xd8f6ff, color2: 0x1a5aa0, band: 0.35, spin: 0.0008 }); FX().decal(t.x, t.z, { map: HK.art.blot(), color: 0x3a8ad0, r: 420, dur: 2600, a: 0.45, add: true }); }, L(300)); },
        drop(c, x, z, i, last) { const pts = [], n = last ? 14 : 4; for (let k = 0; k < n; k++) { const a = Math.random() * TAU, r = last ? 60 + Math.random() * 140 : Math.random() * 60; pts.push([x + Math.cos(a) * r, z + Math.sin(a) * r, k * 15]); }
          FX().spikes(pts, { color: 0x4a2e18, top: 0x8a7a6a, thin: 0.12, h0: last ? 200 : 140, h1: last ? 320 : 220, dur: last ? 1800 : 1200 }); FX().splash(x, z, { r: last ? 520 : 220, r0: last ? 120 : 40 });
          if (last) { VL().on(T, 'mod_3e_3\\nuoc_nguoito.3e', { x, z, theta: 0 }, { sc: 1.6 }); imp(c, { stop: 90, shake: 340, amp: 16, punch: 0.07, flash: { color: '140,210,255', a: 0.3 } }); } else imp(c, { shake: 80, amp: 6 }); },
        hit: onHit(T, 'mod_3e_3\\nuoc_nguoi.3e') } },
    { id: 'lk_8', fac: 'lackiem', name: 'Kim Quy Trận Pháp', icon: 'turtle', learn: 12, cd: 12000, kind: 'atk',
      anim: 'k2352', rate: 1.6, range: 300, dmg: 2.8, form: 'self', self: { r: 400, hits: [800, 1500, 2200] },
      desc: 'Bày trận Rùa Vàng: mai rùa ánh kim úp quanh mình như thành Cổ Loa, bát quái xoay dưới chân, ba lần mai rùa rung lên nghiền nát kẻ địch xung quanh.',
      fx: { cast(c, L) { const u = c.u; VL().on(T, 'mod_3e\\145.3e', u, { follow: true }); FX().dome(u, { r: 380, dur: L(2600), color: 0xfff0b0, color2: 0x8a6a10 }); FX().ring(u.x, u.z, { r: 400, dur: L(2600), map: HK.art.seal('batquai'), color: 0xfff0b0, color2: 0x8a5a10, spin: 0.0012, follow: u }); },
        land(c, x, z, i) { FX().shock(x, z, { r: 480, color: 0xfff0c0, color2: 0xc09020 }); circle(x, z, 330, 6, (px, pz) => FX().flash(px, H(px, pz) + 60, pz, { size: 200, color: 0xffd070 }), i);
          if (i < 2) { imp(c, { shake: 160, amp: 9 }); return; } FX().pillar(x, z, { r: 160, h: 900, dur: 900, color: 0xfff0a0, color2: 0xa07010 }); shove(c, x, z, 420, 170); imp(c, { stop: 90, shake: 320, amp: 16, punch: 0.07, flash: { color: '255,230,140', a: 0.32 } }); },
        hit: onHit(T, '昆仑\\炼剑-天冥_b.3e') } },
    { id: 'lk_9', fac: 'lackiem', name: 'Long Tiên Hợp Bích', icon: 'twinsword', learn: 14, cd: 20000, kind: 'atk',
      anim: 'k1897', rate: 2.0, range: 480, dmg: 3.8, form: 'rain', rain: { n: 14, r: 320, every: 130, at: 700, hitR: 135 },
      desc: 'Tuyệt kỹ: rồng tiên hợp bích, trăng ngọc treo đỉnh trời; vạn kiếm Lạc Hồng trút xuống như mưa, thanh cuối là thần kiếm rẽ đất dâng sóng.',
      fx: { cast(c, L) { onMe(T, 'mod_3e_2\\197.3e', { follow: true })(c); const t = c.t || ahead(c.u, 300); imp(c, { flash: { color: '0,30,40', a: 0.3, center: 0.6, ms: 900 } });
          HK.later(() => { FX().ring(t.x, t.z, { r: 470, dur: 3000, color: 0xd8fff6, color2: 0x0a6a6a, band: 0.2, spin: 0.0012 }); FX().ring(t.x, t.z, { r: 300, dur: 3000, map: HK.art.seal('wave'), color: 0xfff0b0, color2: 0x0a6a6a, spin: -0.002 }); FX().text(t.x, H(t.x, t.z) + 440, t.z, 'LẠC HỒNG', { size: 340, dur: 1600, fill: '#e8fff8', glow: '#20d0b0' }); }, L(300)); },
        drop(c, x, z, i, last) {
          if (!last) { FX().blade(x, z, { len: 220, h: 700, fall: 160, stay: 380, r: 170, color: 0x40e0c0, tint: 0xd8fff6 }); if (i % 3 === 0) HK.later(() => VL().on(T, 'mod_3e_3\\kiem_no.3e', { x, z, theta: 0 }, {}), 160); HK.later(() => imp(c, { shake: 70, amp: 6 }), 160); return; }
          FX().blade(x, z, { len: 640, h: 1100, fall: 220, stay: 900, r: 560, color: 0x40e0c0, tint: 0xfff6d0, onHit(px, pz) { FX().pillar(px, pz, { r: 180, h: 1200, dur: 1200, spread: 1, color: 0xc8fff0, color2: 0x0a6a8a }); FX().splash(px, pz, { r: 680, r0: 160 }); FX().shock(px, pz, { r: 480, delay: 140, w: 0.08, color: 0xfff0b0, color2: 0x0a8a8a }); FX().debris(px, pz, { r0: 180 });
            imp(c, { stop: 120, shake: 420, amp: 22, punch: 0.11, flash: { color: '180,255,240', a: 0.5 } }); } }); },
        hit: g('crit', 0.8) } }
  ];
  HK.skills.register(S);
  HK.FACTIONS.lackiem = HK.FH.mk('lackiem', { name: 'Lạc Kiếm', color: '#0a8a8a', fx: { [T]: 'r_32.json' },
    lore: 'Kiếm phái dòng Lạc Hồng, luyện kiếm bên sông nước. Kiếm khí ngọc bích hóa chim Lạc, trống đồng, cọc Bạch Đằng: đánh cả gần lẫn xa, phép kiếm diện rộng.',
    routes: { m: { id: 'm', name: 'Kiếm ngọc', weapon: 'kiem', vl: 32, role: 'Kiếm khí · phép', desc: '', passive: 'lk_np', skills: S.slice(1).map(s => s.id) } } });
})(window.HK);

/* ---------- data/phai/thanthi.js ---------- */
/* THẦN THI — bút pháp văn võ: mực tàu, chữ vàng, thơ thần (động tác + hiệu ứng bút Võ Đang r15). */
(function (HK) {
  'use strict';
  const { VL, styled, H, onHit, onMe, g, trail, ahead, imp, shove, circle, fall, textMissile, orbit, TAU } = HK.FH;
  const FX = styled('ink', 'ink');   // chất liệu riêng của phái
  const T = 'r15', K = s => '武当\\' + s + '.3e';
  const VANG = { color: 0xfff2c0, color2: 0xc08a20 }, CHU = { fill: '#fff2c0', glow: '#ffb030', keep: true };
  // mực loang: vết mực trên đất + giọt mực bắn + tia vàng
  const ink = (x, z, s) => { s = s || 1; FX().decal(x, z, { map: HK.art.ink(), color: 0x0c0c14, r: 150 * s, dur: 2000, a: 0.8 });
    FX().burst(x, H(x, z) + 60, z, { tex: 'glow', normal: true, color: 0x14141e, color2: 0x2a2a44, n: 18 * s, size: 40 * s, sp0: 0.15, sp1: 0.5, up0: 0.3, up1: 0.8, grav: 0.003, life: 700, force: true });
    FX().sparks(x, H(x, z) + 60, z, Object.assign({ n: 8 * s }, VANG)); };
  // rồng mực: chuỗi đốm mực bay vòng quanh tâm, đầu rồng ánh vàng
  function inkDragon(u, R, ms, turns) {
    const grp = new THREE.Group(), N = 16; for (let i = 0; i < N; i++) { const head = i === 0, s = new THREE.Sprite(new THREE.SpriteMaterial({ map: head ? HK.art.glow() : HK.art.blot(), color: head ? 0xffd070 : 0x101018, transparent: true, depthWrite: false, blending: head ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false })); s.scale.setScalar(head ? 130 : 90 - i * 3.5); grp.add(s); }
    grp.renderOrder = 7; let t = 0;
    return FX().add({ obj: grp, update(dt) { t += dt; const k = t / ms; if (k >= 1) return false;
      grp.children.forEach((s, i) => { const p = Math.max(0, k - i * 0.012), a = p * TAU * (turns || 2), r = R * (0.5 + 0.5 * Math.min(1, p * 4)); s.position.set(u.x + Math.cos(a) * r, H(u.x, u.z) + 90 + Math.sin(a * 3) * 30, u.z + Math.sin(a) * r); s.material.opacity = (k > 0.85 ? 1 - (k - 0.85) / 0.15 : 1) * (p > 0 ? 1 : 0); });
      return true; } });
  }
  const S = [
    { id: 'tt_np', fac: 'thanthi', name: 'Bút Tâm Văn Khí', icon: 'brush', learn: 1, kind: 'passive',
      passive: { proc: 0.15, dmg: 0.6, label: 'Mực Thần', labelColor: '#ffe08a' },
      desc: 'Nhập môn (bị động): nét bút mang văn khí; 15% cơ hội mỗi đòn hiện chữ PHÁ bằng vàng ròng, mực thần nổ loang gây thêm 60% sát thương.',
      fx: { proc(c, m) { ink(m.x, m.z, 0.7); FX().text(m.x, H(m.x, m.z) + 200, m.z, 'PHÁ', Object.assign({ size: 150, dur: 700 }, CHU)); } } },
    { id: 'tt_1', fac: 'thanthi', name: 'Phán Quan Bút', icon: 'inkdot', learn: 1, cd: 600, kind: 'atk', basic: true,
      anim: 'atk', rate: 1.35, range: 440, dmg: 1.0, form: 'missiles', missiles: { shape: 'fan', n: 1, at: 420, speed: 1.4, dist: 520, r: 60, y: 110 },
      desc: 'Vẩy bút phóng một nét mực vàng bay vút, trúng đâu mực loang tới đó.',
      fx: { cast(c, L) { trail(c, L(700), VANG.color, 0x1a1a3a); },
        missile(c, m) { return FX().dart(Object.assign({ map: HK.art.brush(), w: 130, h: 130, glowSize: 80, tw: 10, tail: 200, color2: 0x1a1a3a }, { color: 0xfff2c0 })); },
        hit(c, m) { ink(m.x, m.z, 0.5); onHit(T, K('425_c(少阳诀)'))(c, m); imp(c, { stop: 20 }); } } },
    { id: 'tt_2', fac: 'thanthi', name: 'Thi Hồn Nhập Bút', icon: 'scroll', learn: 2, cd: 25000, kind: 'buff',
      anim: 'k2322', rate: 1.2, buffAt: 900, buff: { dur: 60000, atk: 0.3, aspd: 0.1 }, aura: { tag: T, key: 'mod_3e_3\\buff_vodang.3e' },
      desc: 'Ngâm một câu thơ, hồn thơ nhập vào ngọn bút: chữ vàng THI · HỒN bay quanh mình, bát quái xoay dưới chân; tăng 30% sức đánh, 10% tốc đánh trong 60 giây.',
      fx: { cast(c, L) { const u = c.u; onMe(T, K('422_a(太乙逍遥功)'), { follow: true })(c); FX().ring(u.x, u.z, { r: 300, dur: 2000, map: HK.art.seal('batquai'), color: 0xfff2c0, color2: 0x3a2a6a, grow: 0.4, spin: 0.0016, follow: u });
          ['THI', 'HỒN', 'VĂN', 'KHÍ'].forEach((w, i) => { const a = i / 4 * TAU; FX().text(u.x + Math.cos(a) * 160, H(u.x, u.z) + 160, u.z + Math.sin(a) * 160, w, Object.assign({ size: 130, dur: 1500, delay: L(150) + i * 120, vel: [-Math.cos(a) * 0.08, 0.1, -Math.sin(a) * 0.08] }, CHU)); });
          HK.later(() => { FX().pillar(u.x, u.z, { r: 90, h: 800, dur: 900, color: 0xfff2c0, color2: 0x5a3a8a }); ink(u.x, u.z, 1.6); imp(c, { stop: 40, shake: 180, amp: 9, flash: { color: '255,230,150', a: 0.25 } }); }, L(850)); } } },
    { id: 'tt_3', fac: 'thanthi', name: 'Bút Tẩu Long Xà', icon: 'strokes', learn: 3, cd: 5000, kind: 'atk',
      anim: 'k153', rate: 1.2, range: 540, dmg: 1.5, form: 'missiles', missiles: { shape: 'fan', n: 3, gap: 0.22, at: 600, speed: 1.3, dist: 620, r: 75, pierce: true, y: 100 },
      desc: 'Bút đi như rồng rắn: ba nét mực uốn lượn xuyên qua hàng địch, nét nào đi qua cũng để lại vệt mực vàng.',
      fx: { cast: onMe(T, K('425_a(少阳诀)')),
        missile(c, m) { const d = FX().dart({ map: HK.art.brush(), w: 160, h: 160, color: 0xfff2c0, color2: 0x14142a, glowSize: 90, tw: 22, tail: 320 }); let t = 0;
          return { obj: d.obj, tick(dt, mm) { t += dt; mm.y = 100 + Math.sin(t * 0.012 + mm.i) * 40; if (((t / 90) | 0) !== (((t - dt) / 90) | 0)) FX().decal(mm.x, mm.z, { map: HK.art.blot(), color: 0x0c0c14, r: 50, dur: 1400, a: 0.6 }); }, end() { d.end(); } }; },
        hit(c, m) { ink(m.x, m.z, 0.6); imp(c, { stop: 20 }); } } },
    { id: 'tt_4', fac: 'thanthi', name: 'Mực Phá Sơn Hà', icon: 'inksplash', learn: 4, cd: 7000, kind: 'atk',
      anim: 'k152', rate: 1.2, range: 500, dmg: 2.2, form: 'rain', rain: { n: 1, r: 0, at: 800, hitR: 200 }, stun: 1500,
      desc: 'Hất cả nghiên mực lên trời, chữ PHÁ khổng lồ giáng xuống đầu địch: mực tàu nổ loang, chấn động làm kẻ địch choáng váng.',
      fx: { cast: onMe(T, K('426_a(少阴诀)')),
        drop(c, x, z) { fall(x, z, { map: HK.art.text('PHÁ', CHU), w: 340, h: 340, glowSize: 240, color: 0xffd070, color2: 0x3a2a1a, ms: 240, hy: 800, side: 0, tail: 120, trail: false, noRot: true,
          land(px, pz) { ink(px, pz, 2.2); FX().text(px, H(px, pz) + 150, pz, 'PHÁ', Object.assign({ size: 300, dur: 900, vel: [0, 0.03, 0], grow: 0.3 }, CHU)); FX().shock(px, pz, { r: 420, color: 0xfff2c0, color2: 0x3a2a6a }); FX().debris(px, pz, { r0: 100, rock: { color: 0x14141e, color2: 0x2a2a3a }, spark: Object.assign({}, VANG) }); VL().on(T, K('429_c(上清无极功)'), { x: px, z: pz, theta: 0 }, { sc: 1.2 });
            imp(c, { stop: 90, shake: 320, amp: 16, punch: 0.07, flash: { color: '255,230,150', a: 0.3 } }); } }); },
        hit: g('crit', 0.7) } },
    { id: 'tt_5', fac: 'thanthi', name: 'Mặc Long Phi Thiên', icon: 'inkdragon', learn: 6, cd: 8000, kind: 'atk',
      anim: 'k155', rate: 1.2, range: 280, dmg: 2.2, form: 'self', self: { r: 340, hits: [600, 1050, 1500] },
      desc: 'Một nét bút hóa rồng mực uốn quanh thân ba vòng, đuôi rồng quét tới đâu mực loang tới đó, đầu rồng vàng cắn xé kẻ địch.',
      fx: { cast(c, L) { const u = c.u; inkDragon(u, 260, L(1800), 3); trail(c, L(1600), VANG.color, 0x1a1a3a); onMe(T, 'mod_3e\\3.3e', { follow: true })(c); },
        land(c, x, z, i) { circle(x, z, 260, 4, (px, pz) => FX().decal(px, pz, { map: HK.art.ink(), color: 0x0c0c14, r: 90, dur: 1600, a: 0.7 }), i); FX().shock(x, z, { r: 400 + i * 40, color: 0xfff2c0, color2: 0x2a2a4a, w: 0.05 });
          if (i === 2) { ink(x, z, 1.8); imp(c, { stop: 60, shake: 240, amp: 12, punch: 0.05 }); } else imp(c, { shake: 100, amp: 6 }); },
        hit(c, m) { onHit(T, K('425_c(少阳诀)'))(c, m); } } },
    { id: 'tt_6', fac: 'thanthi', name: 'Thái Cực Bút Pháp', icon: 'taiji', learn: 8, cd: 9000, kind: 'atk',
      anim: 'k149', rate: 1.2, range: 300, dmg: 2.4, form: 'self', self: { r: 360, hits: [700, 1300] }, stun: 1200,
      desc: 'Vẽ vòng Thái Cực dưới chân: âm dương xoay cuồn cuộn hút kẻ địch, rồi bật tung ra hai đợt chấn khí.',
      fx: { cast(c, L) { const u = c.u; VL().on(T, K('太极神功_b1'), u, { follow: true, sc: 1.4 }); FX().ring(u.x, u.z, { r: 360, dur: L(1800), map: HK.art.seal('batquai'), color: 0xfff2c0, color2: 0x1a1a3a, spin: 0.004, follow: u }); HK.FH.pull(c, u.x, u.z, 420, L(700)); },
        land(c, x, z, i) { VL().on(T, K('太极神功_c1'), { x, z, theta: 0 }, { sc: 1.5 }); FX().shock(x, z, { r: 460, color: 0xffffff, color2: 0x1a1a3a }); FX().shock(x, z, { r: 360, delay: 100, color: 0x14141e, color2: 0x000000, w: 0.07 });
          if (i) { shove(c, x, z, 380, 160); ink(x, z, 1.4); imp(c, { stop: 70, shake: 260, amp: 13, punch: 0.06 }); } else imp(c, { shake: 120, amp: 7 }); },
        hit: g('hit') } },
    { id: 'tt_7', fac: 'thanthi', name: 'Lôi Đình Phán Bút', icon: 'brushbolt', learn: 10, cd: 12000, kind: 'atk',
      anim: 'k158', rate: 1.4, range: 500, dmg: 2.8, form: 'rain', rain: { n: 7, r: 260, every: 170, at: 800, hitR: 140 },
      desc: 'Chỉ bút lên trời phán một nét: sấm sét mực vàng giáng xuống từng kẻ địch, tia cuối đánh nát đất đá.',
      fx: { cast(c, L) { onMe(T, 'mod_3e\\97.3e', { follow: true })(c); imp(c, { flash: { color: '20,20,40', a: 0.25, center: 0.6, ms: 700 } }); },
        drop(c, x, z, i, last) { FX().strike(x, z, { color: 0xfff6d0, color2: 0xc08a20, w: last ? 60 : 32, flash: last ? 420 : 220 }); ink(x, z, last ? 1.8 : 0.6); VL().on(T, 'mod_3e_2\\136.3e', { x, z, theta: 0 }, { yaw: Math.random() * 6 });
          if (last) { FX().shock(x, z, { r: 460, color: 0xfff2c0, color2: 0x6a4a10 }); FX().debris(x, z, { r0: 120 }); imp(c, { stop: 90, shake: 320, amp: 16, punch: 0.07, flash: { color: '255,240,180', a: 0.4 } }); } else imp(c, { shake: 90, amp: 7 }); },
        hit: onHit(T, K('425_c(少阳诀)')) } },
    { id: 'tt_8', fac: 'thanthi', name: 'Hịch Tướng Sĩ', icon: 'proclaim', learn: 12, cd: 11000, kind: 'atk',
      anim: 'k150', rate: 1.2, range: 560, dmg: 2.8, form: 'missiles', missiles: { shape: 'wall', n: 3, gap: 120, at: 700, speed: 0.9, dist: 700, r: 100, pierce: true, y: 140 },
      desc: 'Tung cuộn hịch, ba chữ HỊCH · TƯỚNG · SĨ hóa tường chữ vàng tiến về phía địch, đi tới đâu mực loang tới đó, quét sạch cả hàng.',
      fx: { cast(c, L) { onMe(T, K('423_a(六气化玉功)'))(c); const u = c.u; FX().ring(u.x, u.z, { r: 240, dur: 1000, map: HK.art.seal('batquai'), color: 0xfff2c0, color2: 0x3a2a6a, grow: 0.6 }); },
        missile(c, m) { const tm = textMissile(['HỊCH', 'TƯỚNG', 'SĨ'][m.i] || 'SĨ', Object.assign({ size: 200 }, CHU)); let e = 0;
          return { obj: tm.obj, tick(dt, mm) { if ((e -= dt) <= 0) { e = 110; FX().decal(mm.x, mm.z, { map: HK.art.ink(), color: 0x0c0c14, r: 70, dur: 1600, a: 0.6 }); } }, end() { tm.end(); } }; },
        hit(c, m) { ink(m.x, m.z, 0.8); g('crit', 0.6)(c, m); imp(c, { stop: 30, shake: 60, amp: 5 }); } } },
    { id: 'tt_9', fac: 'thanthi', name: 'Nam Quốc Sơn Hà', icon: 'mountain', learn: 14, cd: 20000, kind: 'atk',
      anim: 'k159', rate: 2.0, range: 500, dmg: 3.8, form: 'rain', rain: { n: 8, r: 300, every: 210, at: 500, hitR: 160 },
      desc: 'Tuyệt kỹ: ngâm bài thơ thần, từng chữ NAM · QUỐC · SƠN · HÀ · NAM · ĐẾ · CƯ bằng vàng ròng như núi đổ xuống đầu giặc; chữ cuối rực sáng cả trời.',
      fx: { cast(c, L) { onMe(T, K('上清无极功'), { follow: true })(c); const t = c.t || ahead(c.u, 300); imp(c, { flash: { color: '30,20,10', a: 0.35, center: 0.6, ms: 900 } });
          HK.later(() => { FX().ring(t.x, t.z, { r: 480, dur: 3000, map: HK.art.seal('batquai'), color: 0xfff2c0, color2: 0x6a4a10, spin: 0.001, band: 0.3 }); FX().decal(t.x, t.z, { map: HK.art.ink(), color: 0x0c0c14, r: 460, dur: 3200, a: 0.55, growT: 600 }); }, L(200)); },
        drop(c, x, z, i, last) { const W = ['NAM', 'QUỐC', 'SƠN', 'HÀ', 'NAM', 'ĐẾ', 'CƯ', 'NAM QUỐC'][i] || 'HÀ';
          fall(x, z, { map: HK.art.text(W, CHU), w: last ? 520 : 260, h: last ? 520 : 260, glowSize: last ? 360 : 200, color: 0xffd070, color2: 0x3a2a1a, ms: last ? 300 : 230, hy: 900, side: 80, trail: false, noRot: true,
            land(px, pz) { ink(px, pz, last ? 2.6 : 1); FX().text(px, H(px, pz) + (last ? 260 : 140), pz, W, Object.assign({ size: last ? 460 : 230, dur: last ? 1400 : 900, vel: [0, 0.03, 0], grow: 0.25 }, CHU)); FX().shock(px, pz, { r: last ? 640 : 260, color: 0xfff2c0, color2: 0x6a4a10, w: last ? 0.05 : 0.06 });
              if (!last) { imp(c, { shake: 120, amp: 8 }); return; }
              FX().pillar(px, pz, { r: 180, h: 1300, dur: 1300, spread: 1, color: 0xfff2c0, color2: 0xa07010 }); FX().shock(px, pz, { r: 460, delay: 150, w: 0.08 }); FX().debris(px, pz, { r0: 180, spark: Object.assign({}, VANG) }); VL().on(T, K('429_c(上清无极功)'), { x: px, z: pz, theta: 0 }, { sc: 1.6 });
              imp(c, { stop: 120, shake: 420, amp: 22, punch: 0.11, flash: { color: '255,230,150', a: 0.55 } }); } }); },
        hit: g('crit', 0.8) } }
  ];
  HK.skills.register(S);
  HK.FACTIONS.thanthi = HK.FH.mk('thanthi', { name: 'Thần Thi', color: '#c08a20', fx: { [T]: 'r_15.json' },
    lore: 'Môn phái của các bậc văn võ song toàn, lấy bút làm binh khí, lấy thơ làm chiêu thức. Mực tàu và chữ vàng hóa sấm sét, núi non; vừa đánh xa vừa khống chế.',
    routes: { m: { id: 'm', name: 'Bút thần', weapon: 'but', vl: 15, role: 'Văn võ · khống chế', desc: '', passive: 'tt_np', skills: S.slice(1).map(s => s.id) } } });
})(window.HK);

/* ---------- data/phai/tranlinh.js ---------- */
/* TRẤN LINH — bùa ấn, trận pháp ngũ hành (động tác + hiệu ứng bút trận Minh Giáo r26). Tím huyền + vàng ấn. */
(function (HK) {
  'use strict';
  const { VL, styled, H, onHit, onMe, g, trail, ahead, imp, shove, pull, circle, fall, orbit, TAU } = HK.FH;
  const FX = styled('arcane', 'arcane');   // chất liệu riêng của phái
  const T = 'r26', K = s => '明教\\' + s + '.3e';
  const LINH = { color: 0xffe8a0, color2: 0x6a2a9a };
  const NH = [{ n: 'KIM', c: 0xffe080, c2: 0x9a6a10 }, { n: 'THỦY', c: 0x80c0ff, c2: 0x1a4aa0 }, { n: 'MỘC', c: 0x9ae870, c2: 0x2a6a1a }, { n: 'HỎA', c: 0xff7a3a, c2: 0x9a1a06 }, { n: 'THỔ', c: 0xe0b070, c2: 0x6a4010 }];
  const charm = (o) => FX().dart(Object.assign({ map: HK.art.talisman(), w: 110, h: 110, normal: true, glowSize: 110, color: 0xffd070, color2: 0x8a2aaa, tw: 10, tail: 200, noRot: true, spin: 0.012 }, o));
  const star = (x, z, r, dur, o) => FX().ring(x, z, Object.assign({ r, dur, map: HK.art.seal('star'), color: 0xffe8a0, color2: 0x5a1a8a, spin: 0.0014 }, o));
  const S = [
    { id: 'tl_np', fac: 'tranlinh', name: 'Trấn Linh Ấn Quyết', icon: 'seal', learn: 1, kind: 'passive',
      passive: { proc: 0.16, dmg: 0.6, label: 'Bùa Trấn', labelColor: '#d8a0ff' },
      desc: 'Nhập môn (bị động): 16% cơ hội mỗi đòn dán một lá bùa trấn lên kẻ địch, ấn tím nổ tung gây thêm 60% sát thương.',
      fx: { proc(c, m) { star(m.x, m.z, 160, 800, { grow: 0.3 }); HK.later(() => { FX().flash(m.x, H(m.x, m.z) + 90, m.z, { size: 260, color: 0xc890ff }); FX().sparks(m.x, H(m.x, m.z) + 90, m.z, Object.assign({ n: 10 }, LINH)); }, 200); VL().on(T, K('901_c(光明笔法)'), m, {}); } } },
    { id: 'tl_1', fac: 'tranlinh', name: 'Phù Bút', icon: 'talisman', learn: 1, cd: 600, kind: 'atk', basic: true,
      anim: 'atk', rate: 1.35, range: 440, dmg: 1.0, form: 'missiles', missiles: { shape: 'fan', n: 1, at: 420, speed: 1.3, dist: 520, r: 60, y: 110 }, slow: [0.7, 1500],
      desc: 'Vẽ nhanh một lá bùa rồi phóng đi, bùa xoay tít, chạm địch là nổ ấn tím, bùa dính người làm kẻ địch chậm lại.',
      fx: { cast(c, L) { trail(c, L(700), LINH.color, LINH.color2); }, missile(c, m) { return charm(); },
        hit(c, m) { onHit(T, K('901_c(光明笔法)'))(c, m); FX().flash(m.x, H(m.x, m.z) + 100, m.z, { size: 180, color: 0xc890ff }); imp(c, { stop: 20 }); } } },
    { id: 'tl_2', fac: 'tranlinh', name: 'Ngũ Hành Hộ Pháp', icon: 'pentagon', learn: 2, cd: 25000, kind: 'buff',
      anim: 'k2445', rate: 1.6, buffAt: 900, buff: { dur: 60000, atk: 0.2, def: 0.3 }, aura: { color: 0xd8a0ff, color2: 0x3a0a5a, r: 50, h: 200 },
      desc: 'Vẽ ngũ giác ấn dưới chân, năm linh châu Kim · Thủy · Mộc · Hỏa · Thổ xoay quanh hộ thân; tăng 20% sức đánh, 30% phòng thủ trong 60 giây.',
      fx: { cast(c, L) { const u = c.u; onMe(T, K('光明五行阵_b'), { follow: true })(c); star(u.x, u.z, 300, 2000, { grow: 0.4, follow: u });
          orbit(u, 5, { colors: NH.map(e => e.c), size: 90, r: 140, ms: 1900, spin: 0.005 });
          HK.later(() => { circle(u.x, u.z, 200, 5, (x, z, i) => FX().pillar(x, z, { r: 40, h: 500, dur: 700, color: NH[i].c, color2: NH[i].c2 }), -Math.PI / 2); FX().shock(u.x, u.z, { r: 380, color: 0xffe8a0, color2: 0x6a2a9a }); imp(c, { stop: 40, shake: 180, amp: 9, flash: { color: '200,150,255', a: 0.24 } }); }, L(850)); } } },
    { id: 'tl_3', fac: 'tranlinh', name: 'Kim Tỏa Trận', icon: 'chain', learn: 3, cd: 8000, kind: 'atk',
      anim: 'k1086', rate: 1.0, range: 500, dmg: 1.8, form: 'rain', rain: { n: 1, r: 0, at: 700, hitR: 200 }, root: 3000,
      desc: 'Năm cọc ấn vàng cắm quanh kẻ địch, xích sét vàng giăng chằng chịt khóa chặt cả vùng, kẻ địch bị trói chân 3 giây không đi được.',
      fx: { cast: onMe(T, K('901_a(光明笔法)')),
        drop(c, x, z) { star(x, z, 260, 2200, { grow: 0.2, color: 0xfff0a0, color2: 0x8a6010 }); VL().on(T, K('902_b(金锁阵)'), { x, z, theta: 0 }, {});
          const P = []; circle(x, z, 220, 5, (px, pz) => P.push([px, pz]), -Math.PI / 2);
          P.forEach(([px, pz], i) => { FX().pillar(px, pz, { r: 26, h: 260, dur: 1800, color: 0xfff0a0, color2: 0x8a6010, growT: 80 }); });
          for (let k = 0; k < 3; k++) HK.later(() => P.forEach(([px, pz], i) => { const q = P[(i + 2) % 5]; FX().lightning(px, H(px, pz) + 120, pz, q[0], H(q[0], q[1]) + 120, q[1], { color: 0xfff6c0, color2: 0xd0a020, w: 18, branch: 0, dur: 420, flash: 80 }); }), k * 450);
          imp(c, { stop: 60, shake: 200, amp: 10, punch: 0.04, flash: { color: '255,220,120', a: 0.2 } }); },
        hit: g('crit', 0.7) } },
    { id: 'tl_4', fac: 'tranlinh', name: 'Huyền Thủy Trận', icon: 'wave', learn: 4, cd: 7000, kind: 'atk',
      anim: 'k1088', rate: 1.0, range: 480, dmg: 2.0, form: 'rain', rain: { n: 5, r: 200, every: 180, at: 600, hitR: 150 }, slow: [0.45, 3500],
      desc: 'Trận nước huyền vũ: vòng sóng mở ra giữa vùng địch, năm cột nước xanh thẫm phụt lên liên tiếp, nước huyền vũ níu chân làm kẻ địch chậm hẳn lại.',
      fx: { cast(c, L) { const t = c.t || ahead(c.u, 300); HK.later(() => { FX().ring(t.x, t.z, { r: 330, dur: 1800, map: HK.art.seal('wave'), color: 0xc8e8ff, color2: 0x1a3a8a, spin: 0.0016 }); VL().on(T, K('904_b(玄水阵)'), { x: t.x, z: t.z, theta: 0 }, { sc: 1.2 }); }, L(300)); },
        drop(c, x, z, i, last) { FX().pillar(x, z, { r: last ? 120 : 70, h: last ? 800 : 500, dur: 800, color: 0xd8f0ff, color2: 0x1a4aa0 }); FX().splash(x, z, { r: last ? 400 : 220 });
          imp(c, last ? { stop: 60, shake: 220, amp: 11, punch: 0.04 } : { shake: 80, amp: 5 }); },
        hit: onHit(T, K('904_b(玄水阵)')) } },
    { id: 'tl_5', fac: 'tranlinh', name: 'Bàn Mộc Trận', icon: 'tree', learn: 6, cd: 8000, kind: 'atk',
      anim: 'k1090', rate: 0.9, range: 480, dmg: 2.2, form: 'rain', rain: { n: 3, r: 150, every: 260, at: 500, hitR: 170 }, root: 2500,
      desc: 'Trận rễ cây: rễ gỗ nhọn đâm vọt lên thành vòng quấn quanh kẻ địch, lá xanh tung bay; rễ cây trói chân kẻ địch.',
      fx: { cast: onMe(T, K('906_b(盘木阵)')),
        drop(c, x, z, i, last) { const pts = []; circle(x, z, 110, 10, (px, pz, k) => pts.push([px, pz, k * 15])); if (last) circle(x, z, 50, 5, (px, pz, k) => pts.push([px, pz, 150 + k * 15]));
          FX().spikes(pts, { color: 0x4a2e14, top: 0x6ab040, thin: 0.12, h0: 120, h1: last ? 260 : 190, dur: 1500 }); FX().leaves(x, z, { n: last ? 40 : 18, color: 0xb8f080, color2: 0x2a6a1a }); FX().shock(x, z, { r: last ? 360 : 220, color: 0xd8ffb0, color2: 0x2a6a1a, w: 0.06 });
          imp(c, last ? { stop: 60, shake: 220, amp: 11 } : { shake: 90, amp: 6 }); },
        hit: onHit(T, K('906_b(盘木阵)')) } },
    { id: 'tl_6', fac: 'tranlinh', name: 'Nghiệp Hỏa Trận', icon: 'flame', learn: 8, cd: 10000, kind: 'atk',
      anim: 'k1091', rate: 1.0, range: 480, dmg: 2.6, form: 'rain', rain: { n: 7, r: 240, every: 150, at: 600, hitR: 140 }, confuse: 2500,
      desc: 'Trận lửa nghiệp: ấn lửa tím cháy rực mặt đất, từng ngọn lửa nghiệp bốc cao thiêu đốt kẻ địch, rắn lửa trườn quanh trận; lửa nghiệp làm kẻ địch mê loạn, đi loạng choạng không đánh được.',
      fx: { cast(c, L) { const t = c.t || ahead(c.u, 300); HK.later(() => { star(t.x, t.z, 360, 2000, { color: 0xffb070, color2: 0x7a0a5a }); FX().scorch(t.x, t.z, { r: 320, dur: 2400, color: 0xff7a40, color2: 0x4a0a2a }); VL().on(T, K('909_b(业火阵)'), { x: t.x, z: t.z, theta: 0 }, { sc: 1.2 }); }, L(300)); },
        drop(c, x, z, i, last) { FX().ghostFire(x, z, { face: true, h: last ? 380 : 240, w: last ? 220 : 130, dur: last ? 1400 : 900, color: 0xffa060, color2: 0x8a0a6a, add: true });
          if (i % 2) VL().on(T, K('火蛇_b'), { x, z, theta: 0 }, { yaw: Math.random() * 6 });
          if (last) { FX().shock(x, z, { r: 440, color: 0xffd0a0, color2: 0x8a0a6a }); FX().pillar(x, z, { r: 130, h: 900, dur: 900, color: 0xffa070, color2: 0x7a0a6a }); imp(c, { stop: 80, shake: 280, amp: 14, punch: 0.06, flash: { color: '255,110,160', a: 0.3 } }); } else imp(c, { shake: 70, amp: 5 }); },
        hit: onHit(T, K('火蛇_a')) } },
    { id: 'tl_7', fac: 'tranlinh', name: 'Thổ Lao Trận', icon: 'rockcage', learn: 10, cd: 11000, kind: 'atk',
      anim: 'k1093', rate: 1.2, range: 480, dmg: 2.6, form: 'rain', rain: { n: 1, r: 0, at: 700, hitR: 230 }, stun: 2400,
      desc: 'Nhốt kẻ địch trong ngục đất: vòng cột đá dựng đứng, đất sụt, đá rơi; kẻ địch bên trong bị giam 2,4 giây.',
      fx: { cast: onMe(T, K('910_b(土牢阵)')),
        drop(c, x, z) { FX().ring(x, z, { r: 300, dur: 2200, map: HK.art.seal('gear'), color: 0xf0d0a0, color2: 0x6a4010, spin: 0.001 });
          const pts = []; circle(x, z, 200, 14, (px, pz, k) => pts.push([px, pz, k * 20])); FX().spikes(pts, { color: 0x2e2218, top: 0x4a3a28, thin: 0.15, h0: 220, h1: 320, dur: 2200 });
          HK.later(() => { FX().debris(x, z, { r0: 160, rock: { n: 16 } }); FX().shock(x, z, { r: 380, color: 0xf0d0a0, color2: 0x8a5010 }); FX().scorch(x, z, { r: 220, dur: 2000, color: 0xd09050, color2: 0x3a2008 });
            imp(c, { stop: 80, shake: 300, amp: 15, punch: 0.06 }); }, 280); },
        hit: g('crit', 0.7) } },
    { id: 'tl_8', fac: 'tranlinh', name: 'Phong Binh Lệnh', icon: 'talismans', learn: 12, cd: 9000, kind: 'atk',
      anim: 'k1094', rate: 1.2, range: 540, dmg: 2.4, form: 'missiles', missiles: { shape: 'fan', n: 7, gap: 0.16, at: 800, speed: 1.2, dist: 600, r: 70, y: 110, k: 0.6 }, confuse: 3000,
      desc: 'Rút bảy lá lệnh bài tung xòe như quạt, mỗi lá gặp địch là nổ thành ấn trấn tím vàng, bùa mê làm kẻ địch hỗn loạn.',
      fx: { cast(c, L) { onMe(T, K('907_a(迅影令)'))(c); const u = c.u; star(u.x, u.z, 220, 1200, { grow: 0.5 }); },
        missile(c, m) { return charm({ w: 120, h: 120 }); },
        hit(c, m) { onHit(T, K('905_c(封兵令)'))(c, m); star(m.x, m.z, 150, 700, { grow: 0.25 }); FX().flash(m.x, H(m.x, m.z) + 100, m.z, { size: 220, color: 0xc890ff }); imp(c, { stop: 25, shake: 50, amp: 4 }); } } },
    { id: 'tl_9', fac: 'tranlinh', name: 'Ngũ Linh Quy Nguyên', icon: 'fiveorbs', learn: 14, cd: 20000, kind: 'atk',
      anim: 'k1096', rate: 2.0, range: 500, dmg: 3.8, form: 'rain', rain: { n: 6, r: 0, every: 300, at: 500, hitR: 300 }, slow: [0.5, 4000], confuse: 2000,
      desc: 'Tuyệt kỹ: dựng đại trận ngũ hành, năm cột linh khí Kim · Thủy · Mộc · Hỏa · Thổ lần lượt bùng lên, xích sét nối liền; cuối cùng ngũ linh quy về một, nổ tung cột sáng tím vàng.',
      fx: { cast(c, L) { onMe(T, K('911_a(五灵散元)'), { follow: true })(c); const t = c.t || ahead(c.u, 300); c.P = []; circle(t.x, t.z, 300, 5, (x, z) => c.P.push([x, z]), -Math.PI / 2); c.ct = t;
          imp(c, { flash: { color: '30,0,50', a: 0.35, center: 0.6, ms: 900 } }); HK.later(() => { star(t.x, t.z, 480, 3000, { band: 0.2, spin: 0.0008 }); FX().text(t.x, H(t.x, t.z) + 460, t.z, 'NGŨ HÀNH', { size: 320, dur: 1500, fill: '#f8e8ff', glow: '#a040ff' }); }, L(200)); },
        drop(c, x, z, i, last) {
          if (!last) { const [px, pz] = c.P[i], e = NH[i]; FX().pillar(px, pz, { r: 70, h: 800, dur: 1600, color: e.c, color2: e.c2 }); FX().text(px, H(px, pz) + 300, pz, e.n, { size: 150, dur: 1200, fill: '#ffffff', glow: '#' + e.c.toString(16).padStart(6, '0') }); FX().shock(px, pz, { r: 220, color: e.c, color2: e.c2, w: 0.07 });
            if (i) { const q = c.P[i - 1]; FX().lightning(q[0], H(q[0], q[1]) + 300, q[1], px, H(px, pz) + 300, pz, { color: 0xffffff, color2: e.c2, w: 24, branch: 1, dur: 600 }); }
            if (i === 3) VL().on(T, K('911_a(五灵散元)'), { x, z, theta: 0 }, { sc: 1.3 }); imp(c, { shake: 110, amp: 7 }); return; }
          c.P.forEach(([px, pz], k) => FX().lightning(px, H(px, pz) + 300, pz, x, H(x, z) + 120, z, { color: 0xffffff, color2: NH[k].c2, w: 30, branch: 1, dur: 500 }));
          HK.later(() => { FX().pillar(x, z, { r: 200, h: 1300, dur: 1300, spread: 1.1, color: 0xf0d8ff, color2: 0x6a1a9a }); FX().shock(x, z, { r: 660, color: 0xffe8a0, color2: 0x8a2aaa }); FX().shock(x, z, { r: 480, delay: 150, w: 0.08, color: 0xd8a0ff }); FX().debris(x, z, { r0: 180, spark: Object.assign({}, LINH) }); VL().on(T, K('912_c(五灵归元)'), { x, z, theta: 0 }, { sc: 1.6 });
            imp(c, { stop: 120, shake: 420, amp: 22, punch: 0.11, flash: { color: '220,160,255', a: 0.55 } }); }, 200); },
        hit: g('crit', 0.8) } }
  ];
  HK.skills.register(S);
  HK.FACTIONS.tranlinh = HK.FH.mk('tranlinh', { name: 'Trấn Linh', color: '#6a2a9a', fx: { [T]: 'r_26.json' },
    lore: 'Môn phái thầy bùa trấn yểm, giữ bí lục ngũ hành. Dùng bút vẽ bùa, bày trận Kim · Thủy · Mộc · Hỏa · Thổ: khống chế cả vùng, giam giữ kẻ địch.',
    routes: { m: { id: 'm', name: 'Bút trận', weapon: 'but', vl: 26, role: 'Bùa chú · khống chế', desc: '', passive: 'tl_np', skills: S.slice(1).map(s => s.id) } } });
})(window.HK);

/* ---------- data/phai/thanhphu.js ---------- */
/* THÁNH PHỦ — đao lửa thiêng (động tác + hiệu ứng Thánh Hỏa đao của Minh Giáo r25). Lửa trắng vàng như mặt trời trống đồng. */
(function (HK) {
  'use strict';
  const { VL, styled, H, face, onHit, onMe, g, trail, ahead, imp, shove, pull, circle, fall, orbit, TAU } = HK.FH;
  const FX = styled('holyfire', 'holyfire');   // chất liệu riêng của phái
  const T = 'r25', K = s => '明教\\' + s + '.3e';
  const THANH = { color: 0xfff4c8, color2: 0xd0700a }, VANG = { color: 0xffe8a0, color2: 0xb05a06 };
  const holy = (x, z, o) => FX().ghostFire(x, z, Object.assign({ h: 220, dur: 900, add: true, growT: 90 }, THANH, o));
  const sun = (x, z, r, dur, o) => FX().ring(x, z, Object.assign({ r, dur, map: HK.art.seal('sun'), color: 0xfff4c8, color2: 0xc0600a, spin: 0.0012 }, o));
  const S = [
    { id: 'tp_np', fac: 'thanhphu', name: 'Thánh Hỏa Kim Lư Công', icon: 'sunheart', learn: 1, kind: 'passive',
      passive: { proc: 0.16, dmg: 0.65, label: 'Thánh Hỏa', labelColor: '#ffe08a' },
      desc: 'Nhập môn (bị động): lửa thiêng hộ đao; 16% cơ hội mỗi đòn bùng cột lửa trắng vàng dưới chân kẻ địch, gây thêm 65% sát thương.',
      fx: { proc(c, m) { sun(m.x, m.z, 170, 800, { grow: 0.3 }); holy(m.x, m.z, { h: 260, w: 110 }); FX().sparks(m.x, H(m.x, m.z) + 90, m.z, Object.assign({ n: 10 }, THANH)); } } },
    { id: 'tp_1', fac: 'thanhphu', name: 'Liệt Dương Trảm', icon: 'xslash', learn: 1, cd: 600, kind: 'atk', basic: true,
      anim: 'atk', rate: 1.35, range: 165, dmg: 1.0, form: 'melee', melee: { reach: 180, arc: 1.9, hits: [450], max: 2 },
      desc: 'Đao lửa thiêng chém liên hoàn, mỗi nhát để lại vầng trăng lửa trắng vàng rực như nắng.',
      fx: { cast(c, L) { trail(c, L(800), THANH.color, THANH.color2); },
        swing(c) { const u = c.u, sd = (u.model && u.model.swing || 0) % 2 ? 1 : -1; FX().arc(u.x, H(u.x, u.z) + 105, u.z, u.theta || 0, Object.assign({ r: 175, w: 70, len: 2.3, tilt: 0.85 * sd, dir: sd, dur: 260 }, THANH)); },
        hit(c, m) { onHit(T, K('915_c(烈炀斩)'))(c, m); g('hit')(c, m); FX().sparks(m.x, H(m.x, m.z) + 80, m.z, Object.assign({ n: 10 }, THANH)); imp(c, { stop: 30 }); } } },
    { id: 'tp_2', fac: 'thanhphu', name: 'Kim Lô Hộ Thể', icon: 'furnace', learn: 2, cd: 25000, kind: 'buff',
      anim: 'k1055', rate: 1.6, buffAt: 1100, buff: { dur: 60000, atk: 0.2, def: 0.3 }, aura: { color: 0xffe8a0, color2: 0xa04a06, r: 54, h: 220 },
      desc: 'Thân hóa lò vàng: vòng mặt trời xoay dưới chân, tám ngọn lửa thiêng bao quanh, vòm lửa úp xuống hộ thể; tăng 20% sức đánh, 30% phòng thủ trong 60 giây.',
      fx: { cast(c, L) { const u = c.u; onMe(T, K('914_a(金炉护体)'), { follow: true })(c); sun(u.x, u.z, 320, 2200, { grow: 0.4, follow: u }); FX().halo(u, { size: 440, dur: 2000, color: 0xffb850, y: 170, a: 0.6 });
          circle(u.x, u.z, 230, 8, (x, z, i) => holy(x, z, { delay: i * 70, h: 240, dur: 1300 }));
          HK.later(() => { FX().dome(u, { r: 230, dur: 1600, color: 0xfff0b0, color2: 0xa05006 }); FX().pillar(u.x, u.z, { r: 110, h: 900, dur: 900, color: 0xfff4c8, color2: 0xc0600a }); FX().shock(u.x, u.z, { r: 440, color: 0xfff4c8, color2: 0xd0700a }); VL().on(T, K('914_b(金炉护体)'), u, { follow: true, sc: 1.3 });
            imp(c, { stop: 60, shake: 240, amp: 12, punch: 0.05, flash: { color: '255,230,150', a: 0.32 } }); }, L(1000)); } } },
    { id: 'tp_3', fac: 'thanhphu', name: 'Bá Hoàng Đoạn', icon: 'suncrescent', learn: 3, cd: 5000, kind: 'atk',
      anim: 'k1062', rate: 1.3, range: 560, dmg: 1.4, form: 'missiles', missiles: { shape: 'fan', n: 3, gap: 0.3, at: 650, speed: 1.15, dist: 640, r: 75, pierce: true, y: 95 },
      desc: 'Vung đao phóng ba vầng trăng lửa vàng bay xuyên hàng địch, đốt cháy mọi kẻ trên đường bay.',
      fx: { cast: onMe(T, K('921_a(霸煌断)')),
        missile(c, m) { const cr = FX().crescent({ r: 125, w: 48, len: 2.3, tilt: 0.22, color: 0xfffae0, color2: 0xd0700a }); let e = 0;
          return { obj: cr.obj, tick(dt, mm) { if ((e -= dt) <= 0 && !FX().busy()) { e = 60; FX().embers(mm.x, H(mm.x, mm.z) + mm.y, mm.z, { color: 0xfff0b0, color2: 0xd0700a, n: 2, r0: 40 }); } }, end() { cr.end(); } }; },
        hit(c, m) { onHit(T, K('921_c(霸煌断)'))(c, m); FX().sparks(m.x, H(m.x, m.z) + 90, m.z, Object.assign({ n: 12 }, THANH)); imp(c, { stop: 25 }); } } },
    { id: 'tp_4', fac: 'thanhphu', name: 'Chích Phong Tuyền', icon: 'sunwheel', learn: 4, cd: 7000, kind: 'atk',
      anim: 'k1061', rate: 1.2, range: 260, dmg: 2.0, form: 'self', self: { r: 330, hits: [500, 900, 1300] },
      desc: 'Xoay đao thành bánh xe mặt trời, ba vòng lửa thiêng quét quanh mình; vòng cuối nổ cột sáng, gió nóng thổi bạt kẻ địch.',
      fx: { cast(c, L) { onMe(T, 'mod_3e_2\\45.3e', { follow: true })(c); trail(c, L(1500), THANH.color, THANH.color2); sun(c.u.x, c.u.z, 360, L(1700), { follow: c.u, spin: 0.004 }); },
        land(c, x, z, i) { FX().arc(x, H(x, z) + 70, z, (c.u.theta || 0) + i * 2.1, Object.assign({ r: 290, w: 100, len: 6.0, dur: 380, tilt: (i - 1) * 0.18 }, THANH)); FX().shock(x, z, { r: 380 + i * 60, w: 0.045, color: 0xfff4c8, color2: 0xd0700a });
          circle(x, z, 260, 4, (px, pz) => holy(px, pz, { h: 180, dur: 700 }), i);
          if (i < 2) imp(c, { shake: 120, amp: 8 }); else { FX().pillar(x, z, { r: 130, h: 900, dur: 900, color: 0xfff4c8, color2: 0xc0600a }); shove(c, x, z, 340, 140); imp(c, { stop: 70, shake: 260, amp: 14, punch: 0.05, flash: { color: '255,230,150', a: 0.25 } }); } },
        hit: onHit(T, K('焚身决_b')) } },
    { id: 'tp_5', fac: 'thanhphu', name: 'Cuồng Diễm Bôn', icon: 'flamedash', learn: 6, cd: 8000, kind: 'atk',
      anim: 'k1060', rate: 1.3, range: 540, dmg: 1.8, form: 'lunge', lunge: { dist: 640, speed: 1.7, r: 110, at: 200, pass: true, endR: 240 },
      desc: 'Hóa thành vệt lửa thiêng lao xuyên hàng địch, sau lưng để lại dải lửa trắng vàng; điểm dừng mặt trời nổ tung hất văng kẻ địch.',
      fx: { cast: onMe(T, K('919_a(狂焰奔)'), { follow: true }),
        lungeTick(c, dt) { const u = c.u; c.acc = (c.acc || 0) + dt; if (c.acc > 55) { c.acc = 0; holy(u.x + HK.rnd(-25, 25), u.z + HK.rnd(-25, 25), { h: 200, dur: 900, growT: 60, rise: 0.03 }); } },
        lungeEnd(c) { const u = c.u; sun(u.x, u.z, 360, 1000, { grow: 0.3 }); FX().pillar(u.x, u.z, { r: 100, h: 760, dur: 800, color: 0xfff4c8, color2: 0xc0600a }); FX().shock(u.x, u.z, { r: 440, color: 0xfff4c8, color2: 0xd0700a }); FX().scorch(u.x, u.z, { r: 280, dur: 1600, color: 0xffd070, color2: 0x6a3006 });
          shove(c, u.x, u.z, 280, 140); imp(c, { stop: 80, shake: 280, amp: 15, punch: 0.07, flash: { color: '255,230,150', a: 0.3 } }); },
        hit: onHit(T, K('915_c(烈炀斩)')) } },
    { id: 'tp_6', fac: 'thanhphu', name: 'Ngưng Hỏa Bích', icon: 'firewall', learn: 8, cd: 9000, kind: 'atk',
      anim: 'k1059', rate: 0.9, range: 520, dmg: 2.2, form: 'missiles', missiles: { shape: 'wall', n: 5, gap: 85, at: 500, speed: 0.75, dist: 560, r: 80, pierce: true, y: 60, k: 0.6 },
      desc: 'Dựng bức tường lửa thiêng rồi đẩy nó tiến về phía trước, lửa cháy rừng rực trên đường đi, thiêu cả hàng địch.',
      fx: { cast: onMe(T, K('918_a(凝火璧)')),
        missile(c, m) { const d = FX().dart(Object.assign({ w: 60, h: 60, glowSize: 180, trail: false }, THANH)); let e = 0;
          return { obj: d.obj, tick(dt, mm) { if ((e -= dt) <= 0) { e = 75; holy(mm.x, mm.z, { h: 240, w: 110, dur: 650, growT: 60, emb: 400 }); } }, end() { d.end(); } }; },
        hit(c, m) { onHit(T, K('焚身决_b'))(c, m); imp(c, { stop: 20 }); } } },
    { id: 'tp_7', fac: 'thanhphu', name: 'Bạo Sát Kình', icon: 'flamelance', learn: 10, cd: 11000, kind: 'atk',
      anim: 'k1065', rate: 0.8, range: 480, dmg: 2.6, form: 'rain', rain: { n: 1, r: 0, at: 500, hitR: 200 }, stun: 2000,
      desc: 'Đâm đao xuống đất: tám mũi giáo lửa thiêng trồi lên vây quanh kẻ địch, khép lại thành lồng lửa, kẻ địch bị giam 2 giây.',
      fx: { cast: onMe(T, K('924_a(暴杀劲)')),
        drop(c, x, z) { sun(x, z, 280, 2000, { color2: 0xa0400a }); circle(x, z, 190, 8, (px, pz, i) => { FX().pillar(px, pz, { r: 30, h: 420, dur: 1800, color: 0xfff4c8, color2: 0xc0600a, growT: 60 }); holy(px, pz, { h: 260, w: 80, dur: 1500, delay: i * 30 }); });
          VL().on(T, K('924_a(暴杀劲)'), { x, z, theta: 0 }, { sc: 1.3 });
          HK.later(() => { FX().shock(x, z, { r: 340, color: 0xfff4c8, color2: 0xd0700a }); FX().debris(x, z, { r0: 120, spark: Object.assign({}, THANH) }); imp(c, { stop: 70, shake: 240, amp: 12, punch: 0.05 }); }, 200); },
        hit: g('crit', 0.7) } },
    { id: 'tp_8', fac: 'thanhphu', name: 'Thiên Kiếp Phần', icon: 'meteor', learn: 12, cd: 13000, kind: 'atk',
      anim: 'k1058', rate: 1.0, range: 500, dmg: 3.0, form: 'rain', rain: { n: 7, r: 260, every: 170, at: 700, hitR: 150 },
      desc: 'Gọi kiếp hỏa từ trời: bảy khối lửa thiêng như sao băng lao xuống vùng địch, khối cuối nổ tung thành biển lửa.',
      fx: { cast(c, L) { onMe(T, K('917_a(天劫焚)'), { follow: true })(c); imp(c, { flash: { color: '60,20,0', a: 0.2, center: 0.6, ms: 700 } }); },
        drop(c, x, z, i, last) { const u = c.u;
          fall(x, z, Object.assign({ w: last ? 200 : 110, h: last ? 200 : 110, glowSize: last ? 360 : 200, tw: last ? 40 : 22, tail: 300, ms: last ? 320 : 240, hy: 900, side: 380, sa: Math.atan2(u.z - z, u.x - x) + HK.rnd(-0.4, 0.4),
            land(px, pz) { FX().scorch(px, pz, { r: last ? 360 : 160, dur: 1800, color: 0xffd070, color2: 0x5a2a06 }); FX().shock(px, pz, { r: last ? 520 : 220, color: 0xfff4c8, color2: 0xd0700a });
              if (!last) { holy(px, pz, { h: 240, w: 140 }); if (i % 2 === 0) VL().on(T, K('917_a(天劫焚)'), { x: px, z: pz, theta: 0 }, {}); imp(c, { shake: 100, amp: 7 }); return; }
              VL().on(T, 'mod_3e_2\\14.3e', { x: px, z: pz, theta: u.theta }, { sc: 1.3 }); FX().pillar(px, pz, { r: 170, h: 1100, dur: 1100, spread: 1, color: 0xfff4c8, color2: 0xc0600a }); FX().debris(px, pz, { r0: 160, spark: Object.assign({}, THANH) });
              circle(px, pz, 240, 8, (qx, qz, k, a) => holy(px, pz, { h: 200, dur: 900, drift: [Math.cos(a) * 0.4, Math.sin(a) * 0.4] }));
              imp(c, { stop: 100, shake: 360, amp: 18, punch: 0.09, flash: { color: '255,220,140', a: 0.45 } }); } }, THANH)); },
        hit: g('crit', 0.8) } },
    { id: 'tp_9', fac: 'thanhphu', name: 'Càn Khôn Đại Na Di', icon: 'sun', learn: 14, cd: 20000, kind: 'atk',
      anim: 'k1066', rate: 1.7, range: 480, dmg: 3.8, form: 'rain', rain: { n: 12, r: 300, every: 150, at: 600, hitR: 135 },
      desc: 'Tuyệt kỹ: xoay chuyển càn khôn, mặt trời trống đồng hiện giữa trời trên đầu giặc; tia lửa thiêng trút xuống như mưa, cuối cùng mặt trời giáng thẳng xuống nổ tung cả vùng.',
      fx: { cast(c, L) { onMe(T, K('乾坤大挪移_a'), { follow: true })(c); const t = c.t ? { x: c.t.x, z: c.t.z } : ahead(c.u, 300); c.sun = t; imp(c, { flash: { color: '40,15,0', a: 0.35, center: 0.6, ms: 1000 } });
          HK.later(() => { sun(t.x, t.z, 480, 3000, { band: 0.25, spin: 0.001 }); FX().halo(t, { size: 680, dur: 2800, y: 620, back: 0, front: true, spin: 0.0008, color: 0xffc060, a: 0.55 }); FX().text(t.x, H(t.x, t.z) + 460, t.z, 'THÁNH HỎA', { size: 340, dur: 1600, fill: '#fff8e0', glow: '#ff9a20' }); }, L(250)); },
        drop(c, x, z, i, last) { const t = c.sun || { x, z }, y0 = H(t.x, t.z) + 650;
          if (!last) { FX().lightning(t.x, y0, t.z, x, H(x, z) + 5, z, { color: 0xfff6d0, color2: 0xe08010, w: 30, branch: 0, dur: 300, flash: 200 }); HK.later(() => { holy(x, z, { h: 230, w: 120, dur: 800 }); FX().shock(x, z, { r: 190, w: 0.06, color: 0xfff4c8, color2: 0xd0700a }); }, 60); if (i % 3 === 0) imp(c, { shake: 80, amp: 6 }); return; }
          fall(x, z, Object.assign({ w: 320, h: 320, glowSize: 380, tw: 60, tail: 300, ms: 360, hy: 650, side: 0, map: HK.art.rays(), noRot: true, trail: false,
            land(px, pz) { VL().on(T, 'mod_3e_2\\14.3e', { x: px, z: pz, theta: 0 }, { sc: 1.5 }); FX().pillar(px, pz, { r: 150, h: 950, dur: 1000, spread: 1.1, color: 0xffd890, color2: 0xd0700a }); FX().shock(px, pz, { r: 700, color: 0xfff4c8, color2: 0xd0700a }); FX().shock(px, pz, { r: 520, delay: 150, w: 0.08 });
              FX().scorch(px, pz, { r: 460, dur: 2600, color: 0xffd070, color2: 0x5a2a06 }); FX().debris(px, pz, { r0: 200, rock: { n: 12 }, spark: Object.assign({}, THANH) }); circle(px, pz, 300, 10, (qx, qz, k, a) => holy(px, pz, { h: 220, dur: 1000, drift: [Math.cos(a) * 0.45, Math.sin(a) * 0.45] }));
              imp(c, { stop: 130, shake: 440, amp: 24, punch: 0.12, flash: { color: '255,235,170', a: 0.3 } }); } }, THANH)); },
        hit: g('crit', 0.8) } }
  ];
  HK.skills.register(S);
  HK.FACTIONS.thanhphu = HK.FH.mk('thanhphu', { name: 'Thánh Phủ', color: '#d0700a', fx: { [T]: 'r_25.json' },
    lore: 'Giữ ngọn lửa thiêng thờ Thánh trên non Nghĩa Lĩnh. Đệ tử luyện đao lửa trắng vàng như mặt trời trống đồng: chém diện rộng, tường lửa, mưa sao băng thiêu cả trận giặc.',
    routes: { m: { id: 'm', name: 'Đao lửa thiêng', weapon: 'dao', vl: 25, role: 'Cận chiến · lửa thiêng', desc: '', passive: 'tp_np', skills: S.slice(1).map(s => s.id) } } });
})(window.HK);

/* ---------- data/phai/truclam.js ---------- */
/* TRÚC LÂM — thiền trượng: chuông vàng 3D, sen nở, hào quang, La Hán, bàn tay Phật, lá tre
   (động tác + hiệu ứng Thiếu Lâm r3). Nhận cả nam lẫn nữ. */
(function (HK) {
  'use strict';
  const { VL, styled, H, face, onHit, onMe, g, trail, ahead, imp, shove, pull, circle, fall, orbit, TAU } = HK.FH;
  const FX = styled('holy', 'holy');   // chất liệu riêng của phái
  const T = 'r3', K = s => '少林\\' + s + '.3e';
  const THIEN = { color: 0xfff0b8, color2: 0xb07a10 };
  const heal = (c, k) => { if (c.src.dmg && HK.game && HK.game.heal) HK.game.heal(k); };
  const lotusSeal = (x, z, r, dur, o) => FX().ring(x, z, Object.assign({ r, dur, map: HK.art.seal('lotus'), color: 0xfff0b8, color2: 0x8a5a10, spin: 0.001 }, o));
  const motes = (x, z, n, r) => FX().burst(x, H(x, z) + 20, z, { tex: 'glow', color: 0xfff4c0, color2: 0xd0901a, n: n || 18, size: 26, sp0: 0, sp1: 0.04, up0: 0.1, up1: 0.3, grav: -0.00004, life: 1500, r0: r || 120, fadeIn: true, force: true });
  const bell = (x, z, o) => FX().bell(x, z, o);
  const S = [
    { id: 'trl_np', fac: 'truclam', name: 'Cư Trần Lạc Đạo', icon: 'lotusheart', learn: 1, kind: 'passive',
      passive: { leech: 0.02, proc: 0.14, dmg: 0.55, label: 'Hồng Chung', labelColor: '#ffe08a' },
      desc: 'Nhập môn (bị động): tâm thiền an định, mỗi đòn hồi lại 2% sát thương thành máu; 14% cơ hội một quả chuông vàng từ trời úp xuống kẻ địch, ngân vang chấn thêm 55% sát thương.',
      fx: { proc(c, m) { bell(m.x, m.z, { size: 70, dur: 1000, h: 360, fall: 200, rings: [230] }); motes(m.x, m.z, 8, 60); } } },
    { id: 'trl_1', fac: 'truclam', name: 'Hoa Yên Trượng Pháp', icon: 'zenstaff', learn: 1, cd: 650, kind: 'atk', basic: true,
      anim: 'atk', rate: 1.35, range: 180, dmg: 1.0, form: 'melee', melee: { reach: 195, arc: 1.9, hits: [450], max: 2 },
      desc: 'Thiền trượng vung tròn, khuyên đồng ngân vang, vầng Phật quang quét qua, mỗi đòn trúng nở một vòng sen vàng.',
      fx: { cast(c, L) { trail(c, L(800), THIEN.color, THIEN.color2); },
        swing(c) { const u = c.u, sd = (u.model && u.model.swing || 0) % 2 ? 1 : -1; FX().arc(u.x, H(u.x, u.z) + 100, u.z, u.theta || 0, Object.assign({ r: 185, w: 64, len: 2.3, tilt: 0.7 * sd, dir: sd, dur: 260 }, THIEN)); },
        hit(c, m) { g('hit')(c, m); lotusSeal(m.x, m.z, 110, 600, { grow: 0.3 }); FX().sparks(m.x, H(m.x, m.z) + 90, m.z, Object.assign({ n: 8 }, THIEN)); imp(c, { stop: 25 }); } } },
    { id: 'trl_2', fac: 'truclam', name: 'Hồng Chung Hộ Thể', icon: 'bell', learn: 2, cd: 25000, kind: 'buff',
      anim: 'k50', rate: 1.0, buffAt: 900, heal: 0.2, buff: { dur: 60000, def: 0.45, atk: 0.1 }, aura: { tag: T, key: 'mod_3e_4\\buff_kimcang_kt.3e' },
      desc: 'Hào quang bừng sau lưng, sen vàng nở dưới chân, chuông vàng khổng lồ từ trời úp xuống hộ thân và ngân ba hồi: hồi ngay 20% máu, tăng 45% phòng thủ, 10% sức đánh trong 60 giây.',
      fx: { cast(c, L) { const u = c.u; FX().halo(u, { size: 520, dur: 1500, y: 170, spin: 0.0005, a: 0.8 }); FX().lotus(u.x, u.z, { r: 230, dur: 2600, openT: 600, follow: u, coreColor: 0x806020 }); lotusSeal(u.x, u.z, 320, 2400, { grow: 0.4, follow: u });
          orbit(u, 18, { colors: [0xffe090, 0xd09030], size: 34, r: 120, ms: 2200, spin: 0.004, y: 120 });
          HK.later(() => { FX().pillar(u.x, u.z, { r: 110, h: 1000, dur: 700, color: 0xfff6c8, color2: 0xa07010 }); motes(u.x, u.z, 30, 200); }, L(150));
          HK.later(() => { bell(u.x, u.z, { size: 160, dur: 2000, h: 650, fall: 260, rings: [280, 720, 1160], opacity: 0.93, follow: u }); FX().heal(u, { color: 0xfff0b0, color2: 0xc08a20, r: 260 });
            HK.later(() => imp(c, { stop: 50, shake: 220, amp: 10, flash: { color: '255,220,130', a: 0.3 } }), 260); }, L(650)); } } },
    { id: 'trl_3', fac: 'truclam', name: 'Yên Tử Hổ Trảo', icon: 'tigerfist', learn: 3, cd: 5000, kind: 'atk',
      anim: 'k46', rate: 1.0, range: 220, dmg: 2.0, form: 'melee', melee: { reach: 260, arc: 1.2, hits: [620], max: 4 },
      desc: 'Dồn toàn lực vào một quyền phục hổ: năm vuốt hổ vàng xé đất trước mặt, chưởng phong nổ tung đánh bật kẻ địch ra xa.',
      fx: { cast(c, L) { trail(c, L(900), THIEN.color, THIEN.color2); FX().halo(c.u, { size: 300, dur: L(900), y: 130 }); },
        swing(c) { const u = c.u, p = ahead(u, 170); FX().claws(p.x, p.z, { n: 5, r: 90, h: 280, dur: 1100, color: 0xfff0a0, color2: 0xa06010, rot: u.theta || 0 }); VL().on(T, K('019_c(伏虎气功)'), { x: p.x, z: p.z, theta: u.theta }, { sc: 1.6 });
          for (let k = 0; k < 3; k++) FX().arc(u.x, H(u.x, u.z) + 80, u.z, u.theta || 0, Object.assign({ r: 160 + k * 80, w: 60, len: 1.6, dur: 300 + k * 60 }, THIEN));
          FX().flash(p.x, H(p.x, p.z) + 100, p.z, { size: 420, color: 0xffd070 }); FX().shock(p.x, p.z, { r: 300, color: 0xfff0c0, color2: 0xc08a20 }); FX().debris(p.x, p.z, { r0: 60, rock: { n: 8 }, spark: Object.assign({}, THIEN) }); shove(c, p.x, p.z, 220, 170);
          imp(c, { stop: 90, shake: 240, amp: 13, punch: 0.06, flash: { color: '255,220,130', a: 0.18 } }); },
        hit: g('crit', 0.7) } },
    { id: 'trl_4', fac: 'truclam', name: 'Pháp Loa Chân Ngôn', icon: 'prayerwave', learn: 4, cd: 6000, kind: 'atk',
      anim: 'k49', rate: 1.3, range: 560, dmg: 1.9, form: 'missiles', missiles: { shape: 'fan', n: 1, at: 800, speed: 0.95, dist: 640, r: 150, pierce: true, y: 90 },
      desc: 'Niệm chú phá ma, sau lưng hào quang bừng sáng; một vầng sóng Phật quang khổng lồ lăn về phía trước, đi tới đâu sen vàng nở tới đó.',
      fx: { cast(c, L) { const u = c.u; FX().halo(u, { size: 420, dur: L(1600), y: 160 }); lotusSeal(u.x, u.z, 240, L(1400), { follow: u }); onMe(T, K('024_a(因陀罗雷印破)'))(c); },
        missile(c, m) { const cr = FX().crescent({ r: 210, w: 90, len: 2.7, tilt: 0, color: 0xfffae0, color2: 0xc08a20 }); const cr2 = FX().crescent({ r: 150, w: 50, len: 2.4, tilt: 0, color: 0xffffff, color2: 0xffd070 }); cr.obj.add(cr2.obj); let e = 0;
          return { obj: cr.obj, tick(dt, mm) { if ((e -= dt) <= 0) { e = 90; lotusSeal(mm.x, mm.z, 90, 900, { grow: 0.2, color: 0xffe8a0 }); motes(mm.x, mm.z, 4, 80); } }, end() { cr.end(); cr2.end(); } }; },
        hit(c, m) { FX().flash(m.x, H(m.x, m.z) + 100, m.z, { size: 240, color: 0xffd070 }); VL().on(T, K('024_c(因陀罗雷印破)'), m, {}); g('hit')(c, m); imp(c, { stop: 30 }); } } },
    { id: 'trl_5', fac: 'truclam', name: 'Huyền Quang Chỉ', icon: 'finger', learn: 6, cd: 8000, kind: 'atk',
      anim: 'k56', rate: 2.0, range: 520, dmg: 2.4, form: 'rain', rain: { n: 5, r: 150, every: 220, at: 900, hitR: 150 },
      desc: 'Chỉ lực kim cương: năm luồng sáng vàng như ngón tay Phật từ trời điểm xuống, mỗi luồng nổ sét kim cương tím, đất nứt vàng; luồng cuối nở sen vàng giữa trận.',
      fx: { cast(c, L) { onMe(T, K('028_a(大力金刚指)'), { follow: true })(c); FX().halo(c.u, { size: 380, dur: L(2400), y: 160 }); },
        drop(c, x, z, i, last) { FX().pillar(x, z, { r: last ? 90 : 55, h: 1300, dur: 650, color: 0xfffae0, color2: 0xc08a20, growT: 50 }); VL().on(T, K('028_c(大力金刚指)'), { x, z, theta: 0 }, { sc: last ? 1.6 : 1.1 }); VL().on(T, K('024_c(因陀罗雷印破)'), { x, z, theta: 0 }, { sc: last ? 1.4 : 0.9 });
          FX().shock(x, z, { r: last ? 400 : 220, color: 0xfff0c0, color2: 0xa07010 }); FX().debris(x, z, { r0: 60, rock: { n: 6 }, spark: Object.assign({ n: 10 }, THIEN) });
          if (last) { FX().lotus(x, z, { r: 230, dur: 1600 }); imp(c, { stop: 80, shake: 280, amp: 14, punch: 0.06, flash: { color: '255,220,130', a: 0.3 } }); } else imp(c, { shake: 100, amp: 7 }); },
        hit: onHit(T, K('028_b(大力金刚指)')) } },
    { id: 'trl_6', fac: 'truclam', name: 'Bát Tôn Hộ Pháp', icon: 'arhat', learn: 8, cd: 10000, kind: 'atk',
      anim: 'k2366', rate: 1.0, range: 300, dmg: 2.4, form: 'self', self: { r: 380, hits: [600, 1100, 1600] },
      desc: 'Bày trận Thập Bát La Hán: tám bóng La Hán vàng hiện quanh mình, sen vàng xoay dưới chân, ba hồi chuông chấn động; mỗi hồi chuông hồi lại chút máu.',
      fx: { cast(c, L) { const u = c.u; lotusSeal(u.x, u.z, 400, L(2000), { follow: u, band: 0.2 }); FX().lotus(u.x, u.z, { r: 170, dur: L(2000), follow: u });
          circle(u.x, u.z, 300, 8, (x, z, i) => FX().apparition(x, z, { size: 260, y: 150, back: 0, dur: L(1900), delay: i * 50, growT: 240, color: 0xffe0a0, a: 0.9 }), u.theta);
          onMe(T, K('荡魔罡气_b'), { follow: true })(c); },
        land(c, x, z, i) { FX().shock(x, z, { r: 440 + i * 50, color: 0xfff0c0, color2: 0xc08a20 }); FX().shock(x, z, { r: 320 + i * 40, delay: 120, color: 0xffe080, color2: 0x8a5a10, w: 0.04 }); circle(x, z, 300, 8, (px, pz) => FX().flash(px, H(px, pz) + 160, pz, { size: 180, color: 0xffd070 }), c.u.theta); heal(c, 0.03); motes(x, z, 14, 300);
          imp(c, i === 2 ? { stop: 60, shake: 240, amp: 12, punch: 0.05, flash: { color: '255,220,130', a: 0.2 } } : { shake: 110, amp: 7 }); },
        hit: onHit(T, K('023_b(袈裟伏魔神通)')) } },
    { id: 'trl_7', fac: 'truclam', name: 'Thanh Trúc Phong Vũ', icon: 'bambooleaf', learn: 10, cd: 12000, kind: 'atk',
      anim: 'k52', rate: 1.5, range: 480, dmg: 2.8, form: 'rain', rain: { n: 9, r: 280, every: 150, at: 700, hitR: 150 },
      desc: 'Gọi gió rừng trúc Yên Tử: bão lá tre xoáy cuồn cuộn quanh vùng địch, từng cụm măng tre đâm vọt lên, cụm cuối mọc thành rừng trúc giữa ánh Phật quang.',
      fx: { cast(c, L) { const t = c.t ? { x: c.t.x, z: c.t.z } : ahead(c.u, 300); HK.later(() => { FX().vortex(t.x, t.z, { r: 420, dur: 2400, arms: 5, color: 0xd8f0a0, color2: 0x1a3a0a }); FX().leaves(t.x, t.z, { n: 60, r0: 320, life: 2400, sp1: 0.6 }); orbit(t, 16, { map: HK.art.leaf, colors: [0xb8e070, 0xe8f0a0], size: 60, r: 300, ms: 2200, spin: 0.005, y: 120 }); lotusSeal(t.x, t.z, 400, 2400, { color: 0xe8ffc0, color2: 0x3a6a1a }); }, L(300)); },
        drop(c, x, z, i, last) { const pts = [], n = last ? 18 : 6; for (let k = 0; k < n; k++) { const a = Math.random() * TAU, r = last ? 40 + Math.random() * 160 : Math.random() * 70; pts.push([x + Math.cos(a) * r, z + Math.sin(a) * r, k * 14]); }
          FX().spikes(pts, { color: 0x3e6a1a, top: 0x8ab83a, thin: 0.09, bamboo: true, h0: last ? 260 : 150, h1: last ? 400 : 230, dur: last ? 1900 : 1200 }); FX().leaves(x, z, { n: last ? 50 : 14 }); FX().shock(x, z, { r: last ? 460 : 190, color: 0xe8ffc0, color2: 0x3a6a1a, w: 0.06 });
          if (last) { FX().pillar(x, z, { r: 140, h: 900, dur: 900, color: 0xf0ffd0, color2: 0x6a9a20 }); motes(x, z, 24, 200); imp(c, { stop: 80, shake: 300, amp: 15, punch: 0.06, flash: { color: '200,255,140', a: 0.24 } }); } else imp(c, { shake: 70, amp: 5 }); },
        hit: g('hit') } },
    { id: 'trl_8', fac: 'truclam', name: 'Điều Ngự Lôi Âm', icon: 'lion', learn: 12, cd: 11000, kind: 'atk',
      anim: 'k54', rate: 1.6, range: 400, dmg: 2.8, form: 'melee', melee: { reach: 480, arc: 1.3, hits: [1500], max: 8 }, stun: 1600,
      desc: 'Hít sâu tụ khí rồi gầm như sư tử: bóng sư tử vàng hiện sau lưng, năm vòng sóng âm cuộn về phía trước làm đất đá bật tung, kẻ địch choáng váng bị hất văng.',
      fx: { cast(c, L) { onMe(T, 'mod_3e_4\\consutu.3e', { follow: true, sc: 1.4 })(c); FX().halo(c.u, { size: 460, dur: L(2200), y: 180, spin: 0.001 }); lotusSeal(c.u.x, c.u.z, 260, L(1800), { follow: c.u }); HK.later(() => imp(c, { slow: [0.4, 160] }), L(1350)); },
        swing(c) { const u = c.u; for (let k = 0; k < 5; k++) HK.later(() => { const p = ahead(u, 70 + k * 90); FX().arc(u.x, H(u.x, u.z) + 90, u.z, u.theta || 0, { r: 120 + k * 90, w: 50, len: 1.5, dur: 320, color: 0xfff6d0, color2: 0xd09020 }); FX().shock(p.x, p.z, { r: 150 + k * 50, color: 0xfff0c0, color2: 0xc08a20, w: 0.08 }); FX().dust(p.x, p.z, { n: 5, size: 140 }); }, k * 60);
          const p = ahead(u, 280); VL().on(T, K('荡魔罡气_b'), { x: p.x, z: p.z, theta: u.theta }, { sc: 1.5 }); FX().debris(p.x, p.z, { r0: 140, rock: { n: 10 } }); shove(c, p.x, p.z, 340, 210);
          imp(c, { stop: 90, shake: 360, amp: 18, punch: 0.08, flash: { color: '255,220,130', a: 0.3 } }); },
        hit: g('crit', 0.7) } },
    { id: 'trl_9', fac: 'truclam', name: 'Phật Hoàng Hiển Thánh', icon: 'palm', learn: 14, cd: 20000, kind: 'atk',
      anim: 'k53', rate: 1.0, range: 500, dmg: 3.8, form: 'rain', rain: { n: 5, r: 220, every: 320, at: 1000, hitR: 210 },
      desc: 'Tuyệt kỹ: Phật quang chiếu khắp, tượng Phật vàng khổng lồ hiện sau lưng, năm bàn tay Phật từ trời ấn xuống; chưởng cuối to như núi, sen ngàn cánh nở giữa trận, chuông vàng ngân vang, bản thân hồi 15% máu.',
      fx: { cast(c, L) { const u = c.u; onMe(T, K('024_a(因陀罗雷印破)'), { follow: true })(c); imp(c, { flash: { color: '255,200,90', a: 0.28, center: 0.4, ms: 1000 } });
          FX().halo(u, { size: 560, dur: L(3200), y: 255, back: 200, spin: 0.0004, color: 0xd08a20, a: 0.45 }); FX().apparition(u.x, u.z, { size: 470, y: 235, back: 160, dur: L(3200), growT: 500, color: 0xffb840, a: 0.8 });
          FX().lotus(u.x, u.z, { r: 210, dur: L(3000), follow: u }); const t = c.t ? { x: c.t.x, z: c.t.z } : ahead(u, 300);
          HK.later(() => lotusSeal(t.x, t.z, 480, 3000, { band: 0.3 }), L(300)); },
        drop(c, x, z, i, last) {
          fall(x, z, { map: HK.art.palm(), w: last ? 720 : 340, h: last ? 720 : 340, glowSize: last ? 640 : 300, tint: 0xffc850, normal: true, color: 0xffd070, color2: 0xa07010, ms: last ? 360 : 260, hy: 1000, side: 0, trail: false, noRot: true,
            land(px, pz) { FX().decal(px, pz, { map: HK.art.palm(), color: 0xffd070, r: last ? 340 : 170, dur: 2400, a: 0.6, add: true, rot: 0 }); FX().shock(px, pz, { r: last ? 700 : 300, color: 0xfff0c0, color2: 0xc08a20 }); FX().debris(px, pz, { r0: last ? 200 : 80, spark: Object.assign({}, THIEN) });
              VL().on(T, K('024_c(因陀罗雷印破)'), { x: px, z: pz, theta: 0 }, { sc: last ? 1.8 : 1.1 });
              if (!last) { lotusSeal(px, pz, 160, 900, { grow: 0.3 }); imp(c, { shake: 160, amp: 9 }); return; }
              FX().lotus(px, pz, { r: 360, dur: 2200, openT: 600 }); bell(px, pz, { size: 120, dur: 1600, h: 700, fall: 260, rings: [300, 700], delay: 150 }); FX().pillar(px, pz, { r: 230, h: 1400, dur: 1300, spread: 1, color: 0xfff6c8, color2: 0xa07010 }); FX().shock(px, pz, { r: 520, delay: 150, w: 0.08 });
              VL().on(T, 'mod_3e_2\\132.3e', { x: px, z: pz, theta: 0 }, { sc: 1.6 }); motes(px, pz, 40, 300); heal(c, 0.15);
              imp(c, { stop: 130, shake: 440, amp: 24, punch: 0.12, flash: { color: '255,230,150', a: 0.55 } }); } }); },
        hit: g('crit', 0.8) } }
  ];
  HK.skills.register(S);
  HK.FACTIONS.truclam = HK.FH.mk('truclam', { name: 'Trúc Lâm', color: '#b07a10', fx: { [T]: 'r_3.json' },
    lore: 'Thiền phái nơi rừng trúc Yên Tử, võ tăng cầm thiền trượng hộ quốc an dân. Chuông vàng hộ thể, sen vàng, La Hán trận, bàn tay Phật trấn ma; vừa đánh vừa hồi máu. Nhận cả nam lẫn nữ đệ tử.',
    routes: { m: { id: 'm', name: 'Thiền trượng', weapon: 'truong', vl: 3, role: 'Hộ thể · hồi máu', desc: '', passive: 'trl_np', skills: S.slice(1).map(s => s.id) } } });
})(window.HK);

/* ---------- data/phai/bachthao.js ---------- */
/* BÁCH THẢO — quạt hoa, độc thảo, hồi xuân (động tác + hiệu ứng Nga My r8). Nhận cả nam lẫn nữ; cầm quạt hoa (bản 9.10). */
(function (HK) {
  'use strict';
  const { VL, styled, H, onHit, onMe, g, trail, ahead, imp, shove, pull, circle, fall, orbit, TAU } = HK.FH;
  const FX = styled('pollen', 'pollen');   // chất liệu riêng của phái
  const T = 'r8', K = s => '峨嵋\\' + s + '.3e';
  const HOA = { color: 0xffd8e8, color2: 0xd04080 }, LA = { color: 0xd8ffb0, color2: 0x2a8a3a }, DOC = { color: 0xe0a0ff, color2: 0x4a1a6a };
  const heal = (c, k) => { if (c.src.dmg && HK.game && HK.game.heal) HK.game.heal(k); };
  const venom = (x, z, s) => { s = s || 1; FX().burst(x, H(x, z) + 40, z, { tex: 'dust', normal: true, alpha: 0.5, color: 0xb070e0, color2: 0x3a1a5a, n: 12 * s, size: 90 * s, sp0: 0.02, sp1: 0.12, up0: 0.02, up1: 0.12, grav: -0.00003, life: 1400, r0: 60 * s, grow: 0.05 }); FX().decal(x, z, { map: HK.art.blot(), color: 0x6a2a8a, r: 150 * s, dur: 2000, a: 0.45 }); };
  const pinkHit = (c, m) => { FX().flash(m.x, H(m.x, m.z) + 100, m.z, { size: 200, color: 0xff8ac0 }); FX().petals(m.x, m.z, { n: 6, y0: 100, r0: 30, sp1: 0.35 }); };
  const S = [
    { id: 'bt_np', fac: 'bachthao', name: 'Bách Thảo Tâm Kinh', icon: 'herb', learn: 1, kind: 'passive',
      passive: { leech: 0.04, proc: 0.15, dmg: 0.55, label: 'Độc Hoa', labelColor: '#e0a0ff' },
      desc: 'Nhập môn (bị động): thuộc tính trăm loài cỏ, mỗi đòn hút lại 4% sát thương thành máu; 15% cơ hội phấn hoa độc nổ tím gây thêm 55% sát thương.',
      fx: { proc(c, m) { venom(m.x, m.z, 0.7); VL().on(T, K('209_c(不灭心法)'), m, {}); FX().petals(m.x, m.z, { n: 10, y0: 100, r0: 50, color: 0xe0a0ff, color2: 0x8a2aaa }); } } },
    { id: 'bt_1', fac: 'bachthao', name: 'Hoa Phiến', icon: 'flowersword', learn: 1, cd: 550, kind: 'atk', basic: true,
      anim: 'atk', rate: 1.4, range: 170, dmg: 1.0, form: 'melee', melee: { reach: 185, arc: 1.7, hits: [420], max: 2 },
      desc: 'Quạt hoa phe phẩy mềm mại như cánh hoa, mỗi đường quạt rắc cánh hoa hồng phấn.',
      fx: { cast(c, L) { trail(c, L(700), HOA.color, HOA.color2); },
        swing(c) { const u = c.u, sd = (u.model && u.model.swing || 0) % 2 ? 1 : -1; FX().arc(u.x, H(u.x, u.z) + 105, u.z, u.theta || 0, Object.assign({ r: 175, w: 50, len: 2.2, tilt: 0.8 * sd, dir: sd, dur: 230 }, HOA)); const p = ahead(u, 120); FX().petals(p.x, p.z, { n: 6, y0: 110, r0: 60 }); },
        hit(c, m) { pinkHit(c, m); g('hit')(c, m); imp(c, { stop: 20 }); } } },
    { id: 'bt_2', fac: 'bachthao', name: 'Hồi Xuân Thảo', icon: 'heal', learn: 2, cd: 20000, kind: 'buff', team: true,
      anim: 'k2410', rate: 1.2, buffAt: 600, heal: 0.3, buff: { dur: 30000, regen: 0.01 },
      desc: 'Hỗ trợ: rắc thuốc trăm thảo khắp quanh mình — bản thân và đồng đội gần hồi ngay 30% máu, sau đó hồi thêm 1% máu mỗi giây trong 30 giây.',
      fx: { cast(c, L) { const u = c.u; FX().heal(u, { r: 320 }); orbit(u, 10, { map: HK.art.leaf, colors: [0xd8ffb0, 0x8ae070], size: 46, r: 150, ms: 1500, spin: 0.006 });
          HK.later(() => { FX().ring(u.x, u.z, { r: 520, dur: 1400, map: HK.art.seal('lotus'), color: 0xe8ffd8, color2: 0x2a8a3a, grow: 0.3 }); FX().leaves(u.x, u.z, { n: 30, r0: 300, color: 0xd8ffb0, color2: 0x2a8a3a }); FX().petals(u.x, u.z, { n: 24, y0: 260, r0: 300 }); }, L(500)); } } },
    { id: 'bt_3', fac: 'bachthao', name: 'Phi Hoa Phiến', icon: 'petalblade', learn: 3, cd: 5000, kind: 'atk',
      anim: 'k76', rate: 0.9, range: 540, dmg: 1.5, form: 'missiles', missiles: { shape: 'fan', n: 5, gap: 0.18, at: 500, speed: 1.4, dist: 600, r: 70, pierce: true, y: 110, k: 0.6 },
      desc: 'Phẩy quạt phóng năm cánh hoa sắc như dao xòe hình quạt, xuyên qua hàng địch, cánh hoa rơi theo đường bay.',
      fx: { cast: onMe(T, K('205_c(莲华心经)')),
        missile(c, m) { const d = FX().dart(Object.assign({ map: HK.art.sword(), w: 140, h: 140, tint: 0xffd8e8, glowSize: 90, tw: 10, tail: 200 }, HOA)); let e = 0;
          return { obj: d.obj, tick(dt, mm) { if ((e -= dt) <= 0 && !FX().busy()) { e = 90; FX().petals(mm.x, mm.z, { n: 2, y0: mm.y, r0: 20, life: 900 }); } }, end() { d.end(); } }; },
        hit(c, m) { pinkHit(c, m); onHit(T, K('201_c(观音诀)'))(c, m); imp(c, { stop: 20 }); } } },
    { id: 'bt_4', fac: 'bachthao', name: 'Lưu Thủy Hành Vân', icon: 'water', learn: 4, cd: 30000, kind: 'buff', team: true,
      anim: 'k78', rate: 1.3, buffAt: 500, buff: { dur: 120000, mspd: 1.0 },
      desc: 'Hỗ trợ: thân nhẹ như mây trôi nước chảy — bản thân và đồng đội gần tăng 100% tốc độ di chuyển trong 2 phút.',
      fx: { cast(c, L) { const u = c.u; FX().ring(u.x, u.z, { r: 420, dur: L(1200), map: HK.art.seal('wave'), color: 0xd8f6ff, color2: 0x1a7a9a, spin: 0.004, follow: u });
          HK.later(() => { FX().leaves(u.x, u.z, { n: 26, r0: 260, color: 0xd8fff0, color2: 0x2aa08a }); FX().splash(u.x, u.z, { r: 360 }); }, L(450)); } } },
    { id: 'bt_5', fac: 'bachthao', name: 'Bách Độc Vụ', icon: 'poisoncloud', learn: 6, cd: 9000, kind: 'atk',
      anim: 'k79', rate: 1.0, range: 480, dmg: 2.4, form: 'rain', rain: { n: 6, r: 90, every: 300, at: 600, hitR: 200 },
      desc: 'Rắc bột trăm loài độc thảo: đám sương tím độc trùm lên vùng địch, độc khí phát tác liên tục từng đợt.',
      fx: { cast: onMe(T, K('209_c(不灭心法)')),
        drop(c, x, z, i, last) { if (i === 0) { FX().decal(x, z, { map: HK.art.ink(), color: 0x5a1a7a, r: 280, dur: 2400, a: 0.5 }); VL().on(T, K('209_c(不灭心法)'), { x, z, theta: 0 }, { sc: 1.6 }); }
          venom(x, z, last ? 1.8 : 1); venom(x + HK.rnd(-80, 80), z + HK.rnd(-80, 80), 0.6);
          imp(c, last ? { stop: 50, shake: 160, amp: 8, flash: { color: '200,120,255', a: 0.2 } } : { shake: 50, amp: 4 }); },
        hit: g('hit') } },
    { id: 'bt_6', fac: 'bachthao', name: 'Liên Hoa Kiếm Tâm', icon: 'lotus', learn: 8, cd: 40000, kind: 'buff', team: true,
      anim: 'k85', rate: 1.4, buffAt: 600, buff: { dur: 30000, aspd: 0.5 },
      desc: 'Hỗ trợ: sen hồng nở dưới chân, tâm kiếm thông suốt — bản thân và đồng đội gần tăng 50% tốc độ đánh trong 30 giây.',
      fx: { cast(c, L) { const u = c.u; FX().ring(u.x, u.z, { r: 400, dur: L(1600), map: HK.art.seal('lotus'), color: 0xffd8e8, color2: 0xa02a6a, spin: 0.002, follow: u });
          FX().lotus(u.x, u.z, { r: 200, dur: L(1600), openT: 500, follow: u, coreColor: 0xc0306a }); HK.later(() => FX().petals(u.x, u.z, { n: 40, y0: 120, r0: 260, sp1: 0.5, up1: 0.5 }), L(500)); } } },
    { id: 'bt_7', fac: 'bachthao', name: 'Hoa Ảnh Lưu Hương', icon: 'petaldash', learn: 10, cd: 9000, kind: 'atk',
      anim: 'k82', rate: 0.9, range: 560, dmg: 2.2, form: 'lunge', lunge: { dist: 600, speed: 1.9, r: 110, at: 150, pass: true, endR: 240 },
      desc: 'Thân pháp như hoa bay: lướt xuyên hàng địch để lại dải cánh hoa thơm ngát, điểm dừng hoa nở tung hất văng kẻ địch.',
      fx: { cast: onMe(T, K('201_a(观音诀)'), { follow: true }),
        lungeTick(c, dt) { const u = c.u; c.acc = (c.acc || 0) + dt; if (c.acc > 50) { c.acc = 0; FX().petals(u.x, u.z, { n: 4, y0: 120, r0: 40, life: 1400 }); FX().flash(u.x, H(u.x, u.z) + 100, u.z, { size: 140, color: 0xff9ac8, dur: 260 }); } },
        lungeEnd(c) { const u = c.u; FX().petals(u.x, u.z, { n: 50, y0: 60, r0: 60, sp1: 0.6, up1: 0.6 }); FX().ring(u.x, u.z, { r: 300, dur: 900, map: HK.art.seal('lotus'), color: 0xffd8e8, color2: 0xa02a6a }); FX().shock(u.x, u.z, { r: 420, color: 0xffd8e8, color2: 0xd04080 });
          shove(c, u.x, u.z, 280, 140); imp(c, { stop: 60, shake: 220, amp: 11, punch: 0.05, flash: { color: '255,170,210', a: 0.22 } }); },
        hit: pinkHit } },
    { id: 'bt_8', fac: 'bachthao', name: 'Thần Nông Bách Thảo', icon: 'vines', learn: 12, cd: 40000, kind: 'buff', team: true,
      anim: 'k86', rate: 1.5, buffAt: 700, buff: { dur: 30000, atk: 0.3 },
      desc: 'Hỗ trợ: bình rượu thuốc Thần Nông trăm loài cỏ quý — bản thân và đồng đội gần tăng 30% sát thương trong 30 giây.',
      fx: { cast(c, L) { const u = c.u; FX().ring(u.x, u.z, { r: 420, dur: L(1700), map: HK.art.seal('lotus'), color: 0xfff0c0, color2: 0xa04a10, spin: 0.002, follow: u });
          HK.later(() => { FX().pillar(u.x, u.z, { r: 110, h: 700, dur: 900, color: 0xffe0a0, color2: 0xc04010 }); FX().leaves(u.x, u.z, { n: 30, r0: 280, color: 0xffe8a0, color2: 0x8a6a10 }); }, L(600)); } } },
    { id: 'bt_9', fac: 'bachthao', name: 'Bách Hoa Thịnh Phóng', icon: 'bloom', learn: 14, cd: 20000, kind: 'atk',
      anim: 'k88', rate: 1.4, range: 500, dmg: 3.8, form: 'rain', rain: { n: 12, r: 320, every: 140, at: 700, hitR: 140 },
      desc: 'Tuyệt kỹ: trăm hoa đua nở giữa trận địch, mỗi đóa nở là một vụ nổ cánh hoa; đóa cuối là sen ngàn cánh bung tỏa ánh hồng, bản thân hồi 15% máu.',
      fx: { cast(c, L) { onMe(T, 'mod_3e_2\\598.3e', { follow: true })(c); const t = c.t || ahead(c.u, 300); imp(c, { flash: { color: '60,10,30', a: 0.25, center: 0.6, ms: 900 } });
          HK.later(() => { FX().ring(t.x, t.z, { r: 480, dur: 3000, map: HK.art.seal('lotus'), color: 0xffd8e8, color2: 0xa02a6a, band: 0.25, spin: 0.001 }); FX().text(t.x, H(t.x, t.z) + 440, t.z, 'BÁCH HOA', { size: 320, dur: 1500, fill: '#fff0f6', glow: '#ff5aa0' }); FX().petals(t.x, t.z, { n: 60, y0: 500, r0: 380, life: 3000 }); }, L(200)); },
        drop(c, x, z, i, last) {
          if (!last) { FX().ring(x, z, { r: 130, dur: 700, map: HK.art.seal('lotus'), color: 0xffd8e8, color2: 0xd04080, grow: 0.3 }); FX().petals(x, z, { n: 18, y0: 40, r0: 30, sp1: 0.45, up0: 0.2, up1: 0.6 }); FX().flash(x, H(x, z) + 60, z, { size: 200, color: 0xff8ac0 }); if (i % 3 === 0) VL().on(T, K('212_c(大慈大悲咒)'), { x, z, theta: 0 }, {}); if (i % 2) imp(c, { shake: 60, amp: 5 }); return; }
          FX().ring(x, z, { r: 560, dur: 1600, map: HK.art.seal('lotus'), color: 0xfff0f6, color2: 0xd04080, grow: 0.25, spin: 0.002 }); FX().pillar(x, z, { r: 200, h: 1200, dur: 1200, spread: 1, color: 0xffe0ec, color2: 0xc0306a }); FX().shock(x, z, { r: 640, color: 0xffd8e8, color2: 0xd04080 });
          FX().petals(x, z, { n: 100, y0: 60, r0: 80, sp1: 0.8, up0: 0.3, up1: 0.9, life: 2200 }); VL().on(T, K('212_c(大慈大悲咒)'), { x, z, theta: 0 }, { sc: 1.8 }); heal(c, 0.15);
          imp(c, { stop: 120, shake: 400, amp: 20, punch: 0.1, flash: { color: '255,180,220', a: 0.5 } }); },
        hit: g('crit', 0.8) } }
  ];
  HK.skills.register(S);
  HK.FACTIONS.bachthao = HK.FH.mk('bachthao', { name: 'Bách Thảo', color: '#d04080', fx: { [T]: 'r_8.json' }, wmodel: 'fan',
    lore: 'Môn phái y giả, truyền thuật trăm loài cỏ của Thần Nông. Môn phái hỗ trợ: hồi máu, tăng tốc chạy, tốc đánh và sát thương cho cả đội; quạt hoa và độc thảo để đánh. Nhận cả nam lẫn nữ đệ tử.',
    routes: { m: { id: 'm', name: 'Quạt hoa', weapon: 'quat', vl: 8, role: 'Hỗ trợ đồng đội', desc: '', passive: 'bt_np', skills: S.slice(1).map(s => s.id) } } });
})(window.HK);
