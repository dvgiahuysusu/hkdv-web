/* =====================================================================
   sidequest.js — NHIỆM VỤ PHỤ (chạy song song với chuỗi nhiệm vụ chính)
   Dữ liệu: HK.SQ.def([...]) trong data/<bản đồ>_side.js. game.js gọi:
     HK.SQ.start(api)   sau khi dựng xong bản đồ
     HK.SQ.interact(n)  khi bấm vào NPC/vật (trả true nếu đã xử lý)
     HK.SQ.kill(m)      khi hạ quái
     HK.SQ.mark(n)      dấu trên đầu NPC ('!' nhận việc, '?' trả việc)
   Mỗi nhiệm vụ: { id, name, giver, need:{main,lv}, offer, remind, done, reward, steps:[…] }
   Bước (type):
     kill    – hạ n con quái mob (chuỗi hoặc mảng), có thể tự sinh quái riêng (spawn)
     collect – hạ quái mob, mỗi con có chance rơi vật item; gom đủ n
     gather  – nhặt n vật ở các điểm spots [[x,z]…] (vật hiện trên bản đồ, bấm để nhặt)
               bản 86: bấm vào thì nhân vật ngồi xuống hái, hiện ống tiến trình ~5 giây (step.dur ms) rồi mới
               nhận vật; đi chỗ khác / ra chiêu / bị đánh là ngắt. Chữ trên ống: step.act hoặc lấy từ đầu step.goal.
     talk    – gặp NPC npc, nghe lời say (đưa thư, hỏi chuyện…)
   Xong bước cuối → quay về người giao (hoặc q.to) để nhận thưởng.
   Bước có thể có map riêng (step.map) khi phải sang bản đồ khác.
   Lưu trong S.sq = { a: { id: { s, c, got:[] , r } }, d: { id: 1 } }
   ===================================================================== */
(function (HK) {
  'use strict';
  const SQ = HK.SQ = { list: [], by: {}, api: null, nodes: [], regs: {} };
  SQ.def = arr => { for (const q of arr) { SQ.list.push(q); SQ.by[q.id] = q; } };

  const A = () => SQ.api, S = () => SQ.api.S(), st = () => { const s = S(); if (!s.sq) s.sq = { a: {}, d: {} }; return s.sq; };
  const npcById = id => A().G.npcs.find(n => n.id === id);
  const npcName = id => { const n = npcById(id); return n ? n.name : (SQ.names[id] || id); };
  SQ.names = {};
  const mobOk = (step, id) => Array.isArray(step.mob) ? step.mob.includes(id) : step.mob === id;
  const isActive = id => !!st().a[id];
  const isDone = id => !!st().d[id];
  const curStep = id => { const a = st().a[id]; return a && !a.r ? SQ.by[id].steps[a.s] : null; };
  const turnTo = q => q.to || q.giver;
  // chương 2: nhiều bản đồ — nhiệm vụ phụ thuộc bản đồ q.map (mặc định Làng Văn Lang); ở bản đồ khác thì không dựng vật nhặt / quái riêng
  // bước có thể nằm ở bản đồ khác (step.map, ví dụ mang thư về Văn Lang); về trả việc thì ở bản đồ của nhiệm vụ
  const mapOf = q => q.map || 'vanlang', curMap = () => (A().map ? A().map() : 'vanlang');
  const mapNow = q => { const a = st().a[q.id], s = a && !a.r ? q.steps[a.s] : null; return (s && s.map) || mapOf(q); };
  const onMap = q => mapNow(q) === curMap();
  // lời thoại: người nói '@' = nhân vật của người chơi
  const L = lines => (lines || []).map(([w, t]) => [w === '@' ? A().heroName() : w, t]);

  // ---------- điều kiện mở ----------
  function canTake(q) {
    if (isActive(q.id) || isDone(q.id)) return false;
    const s = S(), n = q.need || {};
    if (n.main != null && s.q.i < n.main) return false;
    if (n.lv && s.lv < n.lv) return false;
    if (n.after && !(Array.isArray(n.after) ? n.after : [n.after]).every(isDone)) return false;
    return true;
  }
  // nhiệm vụ đủ cốt truyện nhưng chưa đủ cấp (để NPC nhắc)
  const lowLv = q => !isActive(q.id) && !isDone(q.id) && q.need && q.need.lv && S().lv < q.need.lv && (q.need.main == null || S().q.i >= q.need.main) && (!q.need.after || (Array.isArray(q.need.after) ? q.need.after : [q.need.after]).every(isDone));

  // ---------- vào bước ----------
  function enterStep(q) {
    const a = st().a[q.id]; if (!a || a.r || !onMap(q)) return;
    const step = q.steps[a.s];
    if (step.type === 'gather') makeNodes(q, step, a);
    if (step.spawn) spawnFor(q, step);
  }
  function advance(q) {
    const a = st().a[q.id]; clearNodes(q.id);
    a.s++; a.c = 0; a.got = [];
    if (a.s >= q.steps.length) { a.r = 1; A().HUD.log(q.name + ': đã xong, về gặp ' + npcName(turnTo(q)) + '.', 'q'); }
    else { const s = q.steps[a.s]; A().HUD.log(q.name + ': ' + goalText(q, s, a), 'q'); enterStep(q); }
    A().save();
  }
  function accept(q) {
    st().a[q.id] = { s: 0, c: 0, got: [] }; A().save();
    HK.audio.play('coin'); A().HUD.log('Nhận nhiệm vụ phụ: ' + q.name + '.', 'q'); A().HUD.toast('Nhiệm vụ phụ: ' + q.name, 2200);
    enterStep(q); drawTrack(true);
  }
  // thẻ nhiệm vụ phụ: mô tả = bước đầu (lúc nhận) / lời tóm tắt (lúc trả); thưởng trang bị hiện ô trang bị
  function sqCardOpt(q, mode) { const s0 = q.steps && q.steps[0]; let d = '';
    try { d = mode === 'tra' ? 'Đã xong mọi việc, về gặp ' + npcName(turnTo(q)) + '.' : (s0 ? goalText(q, s0, { s: 0, c: 0, got: [] }) : ''); } catch (e) { d = ''; }
    return { kind: 'Nhiệm Vụ Phụ', desc: d || q.name }; }
  function finish(q, viaCard) {
    const s = S(), r = q.reward || {}, api = A();
    delete st().a[q.id]; st().d[q.id] = 1; clearNodes(q.id);
    HK.audio.play('quest');
    s.silver += r.silver || 0;
    if (r.item) { (Array.isArray(r.item) ? r.item : [r.item]).forEach(it => { s.items.push(it); api.HUD.log('Nhận được: ' + it + '.', 'loot'); }); }
    if (r.gear) {
      const g = r.gear, it = api.genItem(g.slot, Math.max(s.lv, g.lv || 1), g.q || 1);
      if (g.n) it.n = g.n; it.lk = 1;   // bản 253: đồ thưởng nhiệm vụ bị khoá
      if (s.bag.length < api.BAG_MAX) { s.bag.push(it); api.HUD.log('Nhận trang bị: ' + it.n + ' (cấp ' + it.lv + ').', 'loot'); }
      else api.HUD.log('Hành trang đầy, không nhận được ' + it.n + '.', 'dim');
    }
    api.HUD.log('Hoàn thành nhiệm vụ phụ: ' + q.name + '. +' + (r.exp || 0) + ' kinh nghiệm, +' + (r.silver || 0) + ' bạc.', 'q');
    api.gainExp(r.exp || 0); api.save();
    if (!viaCard) api.HUD.banner('Nhiệm vụ phụ hoàn thành', q.name, 2400);
    else if ((r.item || r.gear) && api.HUD.reward) api.HUD.reward({ items: api.HUD.rewardItems({ item: r.item, gear: r.gear ? { n: (s.bag[s.bag.length - 1] || {}).n, q: r.gear.q, it: s.bag[s.bag.length - 1] } : null }) });
    const h = api.hero; HK.fx.embers(h.x, api.WD.height(h.x, h.z) + 160, h.z, { n: 24, r0: 60, up1: 0.4 });
    drawTrack(true);
  }

  // ---------- quái riêng của nhiệm vụ ----------
  function spawnFor(q, step) {
    const key = q.id + ':' + q.steps.indexOf(step); if (SQ.regs[key]) return;
    const sp = step.spawn, WD = A().WD;
    const r = SQ.regs[key] = { id: 'sq_' + key, name: sp.name || q.name, circle: [sp.at[0], sp.at[1], sp.r || 500], count: sp.count || 1, mobs: sp.mobs, lv: sp.lv || [1, 3],
      test: (x, z) => Math.hypot(x - sp.at[0], z - sp.at[1]) < (sp.r || 500) && !WD.blocked(x, z),
      active: () => curStep(q.id) === step };
    for (let i = 0; i < r.count; i++) A().spawnMob(r);
  }

  // ---------- vật nhặt trên bản đồ ----------
  // điểm đứng được gần nhất (tìm xoắn ốc), để vật không rơi vào nhà / nước
  function freeNear(x, z) {
    const WD = A().WD; if (!WD.blocked(x, z)) return [x, z];
    for (let r = 60; r < 700; r += 60) for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r; if (!WD.blocked(px, pz)) return [px, pz]; }
    return [x, z];
  }
  function nodeVisual(n, step) {
    const g = new THREE.Group(), WD = A().WD, y0 = WD.height(n.x, n.z);
    const col = step.color || 0xffe08a;
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: HK.art.glow(), color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    glow.scale.set(150, 150, 1); glow.position.y = 40; g.add(glow);
    const beam = new THREE.Sprite(new THREE.SpriteMaterial({ map: HK.art.glow(), color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.45, fog: false }));
    beam.scale.set(46, 340, 1); beam.position.y = 170; g.add(beam);
    let icon = null;
    if (step.spr && HK.SP.has(step.spr)) {
      const I = HK.SP.info(step.spr), tex = HK.VL.tex['spr/' + step.spr + '.webp'];
      if (tex) { const sc = step.sprScale || 1; icon = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, alphaTest: 0.3 }));
        icon.scale.set(I.w * sc, I.h * sc, 1); icon.center.set(I.ax != null ? I.ax : 0.5, I.ay != null ? I.ay : 0); icon.position.y = 6; g.add(icon); }
    }
    g.position.set(n.x, y0, n.z); g.renderOrder = 6;
    let t = Math.random() * 3000;
    n.vis = HK.fx.add({ obj: g, keep: true, update(dt) { if (n.gone) return false; t += dt;
      const p = 0.75 + 0.25 * Math.sin(t * 0.005); glow.material.opacity = p; beam.material.opacity = 0.25 + 0.2 * Math.sin(t * 0.004 + 1);
      glow.scale.setScalar(130 + 30 * p); return true; } });
  }
  function makeNodes(q, step, a) {
    clearNodes(q.id);
    const api = A();
    step.spots.forEach((p, i) => {
      if (a.got.includes(i)) return;
      const [x, z] = freeNear(p[0], p[1]);
      const n = { id: 'sqn:' + q.id + ':' + i, qid: q.id, idx: i, name: step.label || step.item, x, z, h: 110, isObj: true, sqNode: true, lb: api.HUD.label('npc', step.label || step.item) };
      n.lb.prepend(HK.mk('span', 'mk')); n.lb.classList.add('sqn');
      api.G.npcs.push(n); SQ.nodes.push(n); nodeVisual(n, step);
    });
  }
  function dropNode(n) {
    n.gone = true; A().HUD.drop(n.lb);
    const L = A().G.npcs, i = L.indexOf(n); if (i >= 0) L.splice(i, 1);
    const j = SQ.nodes.indexOf(n); if (j >= 0) SQ.nodes.splice(j, 1);
  }
  function clearNodes(qid) { SQ.nodes.filter(n => n.qid === qid).forEach(dropNode); }
  function pickNode(n) {
    const q = SQ.by[n.qid], step = curStep(n.qid), a = st().a[n.qid], api = A();
    if (!q || !step || step.type !== 'gather') { dropNode(n); return; }
    const y = api.WD.height(n.x, n.z);
    HK.fx.flash(n.x, y + 60, n.z, { size: 260, color: step.color || 0xffe08a });
    HK.fx.embers(n.x, y + 40, n.z, { n: 14, r0: 30, up1: 0.35 });
    if (step.fx === 'leaves') HK.fx.leaves(n.x, n.z, { n: 10, r0: 40 });
    if (step.fx === 'petals') HK.fx.petals(n.x, n.z, { n: 12, y0: 60, r0: 40 });
    HK.audio.play('coin');
    a.got.push(n.idx); a.c = a.got.length; dropNode(n);
    api.HUD.float(n.x, y + 150, n.z, step.item + ' ' + a.c + '/' + step.n, '#ffe6a0');
    if (step.pickSay) api.HUD.dialog(L(step.pickSay), () => { if (a.c >= step.n) advance(q); });
    else if (a.c >= step.n) advance(q); else api.save();
    drawTrack(true);
  }

  // ---------- thu thập có thời gian: ngồi xuống hái + ống tiến trình ----------
  const GATHER_MS = 5000;
  let chan = null, castEl = null;
  // "Hái búp chè trên đồi quanh Bãi Đẵn Gỗ" → "Hái búp chè"; "Nhóm thử ba đống lửa hiệu…" → "Nhóm thử đống lửa hiệu"
  const actOf = step => step.act || (step.goal || '').replace(/\s+(trên|ở|quanh|ngoài|trong|lúc|về|ven|bên|dưới|tại|phía|khắp|giữa|cạnh|gần|sau|trước|nơi|dọc)\s.*$/i, '')
    .replace(/(^|\s)(một|hai|ba|bốn|năm|sáu|bảy|tám|chín|mười)\s+/gi, '$1').trim() || ('Thu thập ' + (step.label || step.item));
  function castUI() {
    if (castEl) return castEl;
    const css = HK.mk('style'); css.textContent = `
#sqCast{position:fixed;left:50%;top:69%;transform:translate(-50%,6px);width:min(330px,72vw);z-index:24;pointer-events:none;text-align:center;opacity:0;transition:opacity .16s,transform .16s}
#sqCast.on{opacity:1;transform:translate(-50%,0)}
#sqCast .t{font:800 15px/1.2 var(--f-disp,Georgia),serif;color:#fff1c4;letter-spacing:.03em;margin-bottom:6px;text-shadow:-1px 0 0 #000,1px 0 0 #000,0 -1px 0 #000,0 1px 0 #000,0 0 6px rgba(0,0,0,.8)}
#sqCast .b{position:relative;height:17px;border-radius:9px;overflow:hidden;background:linear-gradient(#140904,#2c150a);box-shadow:0 0 0 2px #d4a94e,0 0 0 3.5px #2a0c04,0 5px 12px rgba(0,0,0,.6),inset 0 2px 5px rgba(0,0,0,.7)}
#sqCast .f{position:absolute;left:0;top:0;bottom:0;width:100%;transform-origin:0 50%;transform:scaleX(0);background:linear-gradient(#fff4b0,#f4bd3e 45%,#b8700e);box-shadow:0 0 10px rgba(255,200,80,.85)}
#sqCast .f::after{content:'';position:absolute;inset:0;background:repeating-linear-gradient(-45deg,rgba(255,255,255,.26) 0 6px,rgba(255,255,255,0) 6px 13px);background-size:18px 18px;animation:sqCastMv .55s linear infinite}
@keyframes sqCastMv{to{background-position:18px 0}}
#sqCast .p{position:absolute;inset:0;font:800 11.5px/17px var(--f-body,sans-serif);color:#fff6d8;text-shadow:-1px 0 0 #2a1004,1px 0 0 #2a1004,0 -1px 0 #2a1004,0 1px 0 #2a1004}
#sqCast.ok .f{background:linear-gradient(#e8ffc0,#8ad84a 50%,#4a9a1a)}
#sqCast.no .f{background:linear-gradient(#ffc0a8,#e8603a 50%,#9a2a10)}`;
    document.head.appendChild(css);
    castEl = HK.mk('div'); castEl.id = 'sqCast'; castEl.setAttribute('role', 'progressbar'); castEl.setAttribute('aria-valuemin', '0'); castEl.setAttribute('aria-valuemax', '100');
    castEl.innerHTML = '<div class="t"></div><div class="b"><div class="f"></div><div class="p"></div></div>';
    document.body.appendChild(castEl); return castEl;
  }
  function castShow(t) { const e = castUI(); e.className = 'on'; e.querySelector('.t').textContent = t; castSet(0, ''); }
  function castSet(p, txt) { const e = castEl; if (!e) return; e.querySelector('.f').style.transform = 'scaleX(' + p.toFixed(3) + ')'; e.querySelector('.p').textContent = txt; e.setAttribute('aria-valuenow', Math.round(p * 100)); }
  function castHide(kind) { const e = castEl; if (!e) return; if (kind) { e.classList.add(kind); setTimeout(() => { if (!chan) e.className = ''; }, kind === 'ok' ? 260 : 420); } else e.className = ''; }
  // tư thế: khung f của động tác 'sit' trong gói VLTK2 (0 đứng · 5–7 quỳ cúi xuống · 10 ngồi hẳn), đứng yên ở khung đó
  const sitAnim = m => (m && typeof m.find === 'function' && m.find('sit')) || null;
  function pose(m, f) {
    const a = sitAnim(m); if (!a) return;
    if (!m.cur || m.cur.k !== 'sit' || m.cur.a !== a) m.cur = { name: 'sit', k: 'sit', a, loop: false, done: null, fired: false, hold: true };
    m.cur.hold = true; m.cur.fired = false; m.rate = 0; m.t = a.interval * Math.max(0, Math.min(a.frames - 1.01, f));
  }
  function release(m) { if (!m) return; if (sitAnim(m)) { m.cur = null; m.rate = 1; } m.play('idle', true); }
  function gatherStart(n) {
    const api = A(), q = SQ.by[n.qid], step = curStep(n.qid), h = api.hero, G = api.G;
    if (!q || !step || step.type !== 'gather') { dropNode(n); return; }
    if (chan) { if (chan.n === n) return; gatherStop(''); }
    if (h.dead) return;
    const dur = step.dur || GATHER_MS, act = actOf(step);
    G.moveTo = null; G.path = []; G.talkTo = null; G.target = null; G.pending = null; G.queued = null; G.chase = false;
    h.theta = Math.atan2(n.x - h.x, n.z - h.z); h.model.face(h.theta);
    h.busyUntil = HK.now + dur + 600;
    chan = { n, q, step, act, dur, t0: performance.now(), hp: api.S().hp, x: h.x, z: h.z, m: h.model, vl: !!sitAnim(h.model) };
    if (!chan.vl) h.model.play('sit', true);
    castShow(act + '…');
    HK.audio.play('click');
    requestAnimationFrame(gatherTick);
  }
  function gatherStop(msg) {
    const c = chan; if (!c) return; chan = null; castHide(msg ? 'no' : '');
    const api = A(); if (!api) return; const h = api.hero;
    if (h.model === c.m) release(h.model); h.busyUntil = 0;
    if (msg) api.HUD.float(h.x, api.WD.height(h.x, h.z) + 200, h.z, msg, '#ffb8a0');
  }
  function gatherTick() {
    const c = chan; if (!c) return;
    const api = A(); if (!api || !api.G) { chan = null; castHide(''); return; }
    const h = api.hero, G = api.G, s = api.S(), now = HK.now, el = performance.now() - c.t0;   // đồng hồ thật: máy chậm vẫn đúng ~5 giây
    if (el < 300) { c.x = h.x; c.z = h.z; }   // vừa ngồi xuống: máy còn đẩy nhân vật ra khỏi chỗ vướng
    let why = null;
    if (c.n.gone || !SQ.nodes.includes(c.n) || curStep(c.n.qid) !== c.step || h.dead || s.hp <= 0) why = '';
    else if (s.hp < c.hp - 0.5) why = 'Bị tấn công, ngừng tay';   // so với khung trước (hồi máu chỉ làm tăng)
    else if ((HK.input.dir && HK.input.dir()) || G.moveTo || G.target || G.pending || G.queued || G.talkTo || (h.lift || 0) > 2 || Math.hypot(h.x - c.x, h.z - c.z) > 45) why = 'Đã ngừng';
    if (why != null) { gatherStop(why); return; }
    c.hp = s.hp; const p = Math.max(0, Math.min(1, el / c.dur)), m = h.model;
    h.busyUntil = Math.max(h.busyUntil, now + 400);
    if (m !== c.m) { c.m = m; c.vl = !!sitAnim(m); if (!c.vl) m.play('sit', true); }
    // cúi xuống (0,55 giây) rồi lom khom nhặt: nhún nhẹ giữa khung 5 và 6,8
    if (c.vl) pose(m, el < 550 ? 6 * el / 550 : 5.9 + 0.9 * Math.sin((el - 550) / 1000 * Math.PI * 1.5));
    castSet(p, Math.max(0, (c.dur - el) / 1000).toFixed(1).replace('.', ',') + ' giây');
    if (p >= 1) { gatherDone(); return; }
    requestAnimationFrame(gatherTick);
  }
  function gatherDone() {
    const c = chan; chan = null; castSet(1, 'Xong'); castHide('ok');
    const api = A(), h = api.hero, m = h.model;
    if (c.vl && m === c.m) {   // đứng dậy: tua ngược động tác ngồi trong ~0,35 giây
      const a = sitAnim(m), f0 = m.t / a.interval, t0 = performance.now(); h.busyUntil = HK.now + 400;
      const up = () => { if (chan || h.model !== m || m.cur == null || m.cur.k !== 'sit') return; const k = (performance.now() - t0) / 350;
        if (k >= 1 || h.dead) { release(m); h.busyUntil = 0; return; } pose(m, f0 * (1 - k)); requestAnimationFrame(up); };
      requestAnimationFrame(up);
    } else { release(m); h.busyUntil = 0; }
    pickNode(c.n);
  }

  // ---------- hooks từ game.js ----------
  SQ.start = function (api) {
    if (chan) { chan = null; castHide(''); }
    SQ.api = api; SQ.regs = {}; SQ.nodes.length = 0;
    const s = st();
    for (const id in s.a) { if (!SQ.by[id]) { delete s.a[id]; continue; } enterStep(SQ.by[id]); }
    initTrack();
  };
  SQ.kill = function (m) {
    if (!SQ.api) return;
    for (const id in st().a) {
      const q = SQ.by[id], step = curStep(id), a = st().a[id]; if (!step || !mobOk(step, m.id)) continue;
      if (step.type === 'kill') {
        a.c++; A().HUD.log(q.name + ': ' + Math.min(a.c, step.n) + '/' + step.n, 'q');
        if (a.c >= step.n) advance(q); else A().save();
      } else if (step.type === 'collect' && Math.random() < (step.chance || 0.5)) {
        a.c++; HK.audio.play('coin');
        A().HUD.float(m.x, A().WD.height(m.x, m.z) + m.T.h + 70, m.z, step.item + ' ' + Math.min(a.c, step.n) + '/' + step.n, '#ffe6a0');
        A().HUD.log(q.name + ': nhặt được ' + step.item + ' (' + Math.min(a.c, step.n) + '/' + step.n + ').', 'q');
        if (a.c >= step.n) advance(q); else A().save();
      }
    }
    drawTrack(true);
  };
  SQ.interact = function (n) {
    if (!SQ.api || !n) return false;
    const api = A();
    if (n.sqNode) { gatherStart(n); return true; }
    const s = st();
    // 1) bước gặp NPC
    for (const id in s.a) {
      const q = SQ.by[id], step = curStep(id);
      if (step && step.type === 'talk' && step.npc === n.id) { api.HUD.dialog(L(step.say), () => { if (step.give) { S().items.push(step.give); api.HUD.log('Nhận được: ' + step.give + '.', 'loot'); } advance(q); drawTrack(true); }); return true; }
    }
    // 2) trả nhiệm vụ
    for (const id in s.a) { const q = SQ.by[id]; if (s.a[id].r && turnTo(q) === n.id) { api.HUD.dialog(L(q.done || [[n.name, 'Cảm ơn người.']]), () => (api.HUD.questCard ? api.HUD.questCard(q, 'tra', () => finish(q, true), sqCardOpt(q, 'tra')) : finish(q))); return true; } }
    // 3) nhận việc mới
    const off = SQ.list.find(q => q.giver === n.id && canTake(q));
    if (off) { api.HUD.dialog(L(off.offer), () => (api.HUD.questCard ? api.HUD.questCard(off, 'nhan', () => accept(off), sqCardOpt(off, 'nhan')) : accept(off))); return true; }
    // 4) đang làm dở việc của người này: nhắc
    for (const id in s.a) { const q = SQ.by[id]; if (q.giver === n.id) { const step = curStep(id), rm = L(q.remind);
      api.HUD.dialog(rm.length ? rm : [[n.name, step ? goalText(q, step, s.a[id]) : 'Người cứ thong thả.']]); return true; } }
    // 5) có việc nhưng chưa đủ cấp
    const low = SQ.list.find(q => q.giver === n.id && lowLv(q));
    if (low && low.early) { api.HUD.dialog(L(low.early)); return true; }
    return false;
  };
  SQ.mark = function (n) {
    if (!SQ.api || n.sqNode) return '';
    const s = st();
    for (const id in s.a) { const q = SQ.by[id], step = curStep(id); if ((step && step.type === 'talk' && step.npc === n.id) || (s.a[id].r && turnTo(q) === n.id)) return '?'; }
    return SQ.list.some(q => q.giver === n.id && canTake(q)) ? '!' : '';
  };

  // bấm chỉ dẫn nhiệm vụ phụ: cùng bản đồ thì chạy nhanh tới (gió lướt); khác bản đồ thì hỏi rồi đưa thẳng tới bản đồ đó (bản 254)
  function guideSQ(q) {
    const api = A(); if (!api) return;
    if (!onMap(q) && api.travel && HK.MAPS[mapNow(q)]) { const mp = mapNow(q), nm = HK.MAPS[mp].name;
      return api.HUD.ask('Nhiệm vụ ở ' + nm, q.name + ' — bạn muốn tới ' + nm + ' ngay không?', 'Tới ngay', 'Để sau', ok => {
        if (!ok || (HK.travelGate && HK.travelGate(mp, null) === false)) return; try { sessionStorage.setItem('hk.autoQ', 'sq:' + q.id); } catch (_) {} api.travel(mp, null); }); }
    const w = whereOf(q); if (!w) return;
    if (w.id) { api.G.talkTo = w; api.goTo(w.x, w.z + 110, false, true); } else api.goTo(w.x, w.z, false, true);
    api.HUD.log('Tự đi tới mục tiêu: ' + q.name + '.', 'dim');
  }
  // ---------- mô tả mục tiêu + chỗ cần tới ----------
  function goalText(q, step, a) {
    const c = Math.min(a.c || 0, step.n || 1);
    if (step.type === 'talk') return step.goal || ('Gặp ' + npcName(step.npc));
    return (step.goal || '') + ' (' + c + '/' + step.n + ')';
  }
  function whereOf(q) {
    const a = st().a[q.id], api = A(), h = api.hero;
    if (!onMap(q)) return api.G.npcs.find(n => n.travel && n.travel.map === mapNow(q)) || null;   // việc ở bản đồ khác: dẫn tới người chở đò
    if (a.r) return npcById(turnTo(q));
    const step = q.steps[a.s];
    if (step.type === 'talk') return npcById(step.npc);
    if (step.type === 'gather') { let best = null, bd = 1e9; for (const n of SQ.nodes) if (n.qid === q.id) { const d = Math.hypot(n.x - h.x, n.z - h.z); if (d < bd) { bd = d; best = n; } } return best; }
    if (step.spawn) return { x: step.spawn.at[0], z: step.spawn.at[1] };
    if (step.at) return { x: step.at[0], z: step.at[1] };
    const r = api.WD.regions.find(r => r.id === step.region);
    return r && (r.rect ? { x: (r.rect[0].x0 + r.rect[0].x1) / 2, z: (r.rect[0].z0 + r.rect[0].z1) / 2 } : { x: r.circle[0], z: r.circle[1] });
  }
  SQ.rows = () => { const s = st(); return Object.keys(s.a).map(id => { const q = SQ.by[id], a = s.a[id]; return { id, t: q.name, s: (a.r ? 'Về gặp ' + npcName(turnTo(q)) + ' nhận thưởng' : goalText(q, q.steps[a.s], a)) + (onMap(q) ? '' : ' · ở ' + ((HK.MAPS && HK.MAPS[mapNow(q)]) ? HK.MAPS[mapNow(q)].name : mapNow(q))), done: !!a.r }; }); };

  // ---------- khung theo dõi (dưới khung nhiệm vụ chính) ----------
  let box = null, open = true, more = false, lastH = '';
  function initTrack() {
    if (!box) {
      const css = HK.mk('style'); css.textContent = `
#sqList{position:absolute;left:-12px;top:calc(100% + 6px);width:300px;display:flex;flex-direction:column;gap:4px;pointer-events:auto}
#sqList:empty{display:none}
#sqList .sqh{align-self:flex-start;font:800 13px var(--f-disp);color:#e8d6a6;background:linear-gradient(90deg,rgba(40,18,10,.85),rgba(40,18,10,0));padding:3px 26px 3px 10px;border-left:3px solid #c9a24a;cursor:pointer;text-shadow:0 1px 2px #000;letter-spacing:.3px}
#sqList .sqh i{font-style:normal;color:#9fd8ff;margin-left:4px}
#sqList.fold .sqr{display:none}
#sqList .sqr{display:block;text-align:left;width:100%;background:linear-gradient(90deg,rgba(24,12,8,.82),rgba(24,12,8,.35) 80%,rgba(24,12,8,0));border:0;border-left:3px solid #6fa8d8;padding:5px 10px 6px;cursor:pointer;color:inherit;font:inherit}
#sqList .sqr b{display:block;font:800 14px var(--f-disp);color:#bfe2ff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 1px 2px #000}
#sqList .sqr span{display:block;font-size:13px;color:var(--paper,#f2e6c8);line-height:1.3;text-shadow:0 1px 2px #000}
#sqList.fold .sqm{display:none}
#sqList .sqm{align-self:flex-start;background:none;border:0;color:#9fd8ff;font:700 12.5px var(--f-ui,inherit);padding:0 10px;cursor:pointer;text-shadow:0 1px 2px #000}
#sqList .sqr.ok{border-left-color:#7fd08a}#sqList .sqr.ok b{color:#c4f0b8}
.lb .mk.sq{color:#8fd0ff}
.lb.sqn{color:#ffe6a0}`;
      document.head.appendChild(css);
      box = HK.mk('div'); box.id = 'sqList'; const qp = HK.$('quest'); (qp || document.body).appendChild(box);
      box.addEventListener('click', e => {
        e.stopPropagation();
        if (e.target.closest('.sqh')) { open = !open; box.classList.toggle('fold', !open); return; }
        if (e.target.closest('.sqm')) { more = !more; drawTrack(true); return; }
        const r = e.target.closest('.sqr'); if (!r) return; const q = SQ.by[r.dataset.id]; if (!q || !st().a[q.id]) return;
        guideSQ(q);
      });
      // bản 254: vào bản đồ mới sau khi bấm "Tới ngay" thì tự chạy tới chỗ làm nhiệm vụ phụ
      setInterval(() => { const api = A(); if (!api || !api.G.started) return; let k = null; try { k = sessionStorage.getItem('hk.autoQ'); } catch (_) {} if (!k || k.indexOf('sq:') !== 0) return;
        try { sessionStorage.removeItem('hk.autoQ'); } catch (_) {} const q = SQ.by[k.slice(3)]; if (q && st().a[q.id]) setTimeout(() => guideSQ(q), 1200); }, 700);
      setInterval(() => drawTrack(false), 500);
    }
    drawTrack(true);
  }
  function drawTrack(force) {
    if (!box || !SQ.api || !SQ.api.S()) return;
    // việc đã xong (chờ trả) lên đầu; mặc định hiện tối đa 3 dòng cho đỡ che màn hình
    const rows = SQ.rows().sort((x, y) => y.done - x.done), MAX = 3, shown = more ? rows : rows.slice(0, MAX);
    const h = rows.length ? '<div class="sqh" role="button" tabindex="0">Nhiệm vụ phụ<i>' + rows.length + '</i></div>' + shown.map(r => '<button type="button" class="sqr' + (r.done ? ' ok' : '') + '" data-id="' + r.id + '"><b>' + HK.esc(r.t) + '</b><span>' + HK.esc(r.s) + '</span></button>').join('')
      + (rows.length > MAX ? '<button type="button" class="sqm">' + (more ? 'Thu gọn' : '+ ' + (rows.length - MAX) + ' việc khác') + '</button>' : '') : '';
    if (h !== lastH || force) { lastH = h; box.innerHTML = h; }
  }
  // để kiểm thử
  SQ.dbg = { st, curStep, canTake, whereOf, accept: id => accept(SQ.by[id]), finish: id => finish(SQ.by[id]), advance: id => advance(SQ.by[id]), actOf, gather: () => chan, stopGather: gatherStop };
})(window.HK);

/* =====================================================================
   HÀNH ĐỘNG NHIỆM VỤ & THƯỚC PHIM (bản 190, gộp vào sidequest.js để giữ số tệp)
   HK.ACT — nhiệm vụ "chạm" (type 'touch') thành nhiệm vụ hành động:
     tới gần vật nhiệm vụ → hiện nút biểu tượng (phất cờ, đánh trống, thắp hương…); mỗi lần bấm nhân vật làm
     động tác ~3 giây, có ống tiến trình; đủ số lần (n) mới xong. Bấm thẳng vào vật cũng làm một lần.
     Định nghĩa: HK.ACT.DEF[mã nhiệm vụ] = { kind, n, label, icon, prop, snd } hoặc q.act trong dữ liệu nhiệm vụ;
     không có thì tự đoán theo chữ của q.goal. Đếm số lần trong S.q.c (lưu cùng bản lưu).
     kind: wave (phất cờ) · strike (đánh trống/chiêng) · kneel (cúi làm) · bow (vái) · touch (đặt tay) · read (đọc) · search (lục tìm) · chop (chặt, bổ)
   HK.CINE — thước phim cốt truyện: dải đen trên dưới, camera lia theo cảnh, chữ dẫn truyện, nhạc riêng, ẩn giao diện,
     khoá điều khiển, có nút Bỏ qua. Chạy trước lời kết (done) của nhiệm vụ có thước phim:
       HK.CINE.reg[mã] = q => kịch bản   (bản đồ đăng ký cảnh riêng, có toạ độ thật)
       HK.CINE.Q[mã]   = { focus, title, lines:[…], music }   (cảnh chung: lia quanh vật / người nhiệm vụ)
     Kịch bản: { shots:[{ d, from?, to, cut?, fn? }], caps:[{ at, d, t?, s, say? }], ev:[{ at, fn }], music, night, tick(t,dt), end(skip) }
       camera: { x, z, y?, dist, pitch, yaw } (dist cùng nghĩa HK.cam.dist).
   ===================================================================== */
(function (HK) {
  'use strict';
  const TAU = Math.PI * 2, hyp = Math.hypot, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const GM = () => HK.game, SAVE = () => { const g = GM(); return g && g.dbg ? g.dbg.save() : null; };
  const curQ = () => { const s = SAVE(); return s && s.q ? HK.QUESTS[s.q.i] : null; };
  const qMap = q => (q && q.map) || 'vanlang';
  const ease = k => k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
  const css = HK.mk('style');
  css.textContent = `
#actBtn{position:fixed;left:calc(50% + 200px);bottom:calc(27% + 10px + env(safe-area-inset-bottom,0px));transform:translate(-50%,10px);z-index:23;display:flex;flex-direction:column;align-items:center;gap:6px;opacity:0;pointer-events:none;transition:opacity .2s,transform .2s;-webkit-tap-highlight-color:transparent}
#actBtn.on{opacity:1;transform:translate(-50%,0);pointer-events:auto}
#actBtn .ic{position:relative;width:76px;height:76px;border-radius:50%;border:0;padding:0;cursor:pointer;background:radial-gradient(circle at 50% 38%,#8a3418,#3a1006 70%,#1e0804);box-shadow:0 0 0 3px #d9ad52,0 0 0 5.5px #2a0c04,0 6px 16px rgba(0,0,0,.6),0 0 26px rgba(255,190,80,.55);animation:actPulse 1.6s ease-in-out infinite}
#actBtn .ic:active{transform:scale(.94)}
#actBtn .ic svg{position:absolute;left:13px;top:13px;width:50px;height:50px}
#actBtn .ic i{position:absolute;right:-4px;bottom:-4px;min-width:20px;height:20px;border-radius:10px;background:#2a0c04;color:#ffe9b0;font:800 11px/20px var(--f-body,sans-serif);box-shadow:0 0 0 2px #d9ad52;font-style:normal}
#actBtn .t{font:800 14px/1.25 var(--f-disp,Georgia),serif;color:#fff1c4;letter-spacing:.03em;padding:3px 12px 4px;border-radius:10px;background:rgba(24,8,3,.72);box-shadow:0 0 0 1.5px rgba(217,173,82,.7);text-shadow:0 1px 2px #000;white-space:nowrap}
#actBtn.busy .ic{animation:none;filter:saturate(.6) brightness(.8)}
@media (max-width:760px),(max-aspect-ratio:1/1){#actBtn{left:50%;bottom:calc(33% + env(safe-area-inset-bottom,0px))}#actCast{top:58%}}
@keyframes actPulse{0%,100%{box-shadow:0 0 0 3px #d9ad52,0 0 0 5.5px #2a0c04,0 6px 16px rgba(0,0,0,.6),0 0 18px rgba(255,190,80,.4)}50%{box-shadow:0 0 0 3px #ffe08a,0 0 0 5.5px #2a0c04,0 6px 16px rgba(0,0,0,.6),0 0 34px rgba(255,200,90,.85)}}
#actCast{position:fixed;left:50%;top:63%;transform:translate(-50%,6px);width:min(330px,72vw);z-index:24;pointer-events:none;text-align:center;opacity:0;transition:opacity .16s,transform .16s}
#actCast.on{opacity:1;transform:translate(-50%,0)}
#actCast .t small{font:800 13px var(--f-body,sans-serif);margin-left:4px;color:#ffe08a}
#actCast .t{font:800 15px/1.2 var(--f-disp,Georgia),serif;color:#fff1c4;letter-spacing:.03em;margin-bottom:6px;text-shadow:-1px 0 0 #000,1px 0 0 #000,0 -1px 0 #000,0 1px 0 #000,0 0 6px rgba(0,0,0,.8)}
#actCast .b{position:relative;height:17px;border-radius:9px;overflow:hidden;background:linear-gradient(#140904,#2c150a);box-shadow:0 0 0 2px #d4a94e,0 0 0 3.5px #2a0c04,0 5px 12px rgba(0,0,0,.6),inset 0 2px 5px rgba(0,0,0,.7)}
#actCast .f{position:absolute;left:0;top:0;bottom:0;width:100%;transform-origin:0 50%;transform:scaleX(0);background:linear-gradient(#fff4b0,#f4bd3e 45%,#b8700e);box-shadow:0 0 10px rgba(255,200,80,.85)}
#actCast .f::after{content:'';position:absolute;inset:0;background:repeating-linear-gradient(-45deg,rgba(255,255,255,.26) 0 6px,rgba(255,255,255,0) 6px 13px);background-size:18px 18px;animation:actCastMv .55s linear infinite}
@keyframes actCastMv{to{background-position:18px 0}}
#actCast .p{position:absolute;inset:0;font:800 11.5px/17px var(--f-body,sans-serif);color:#fff6d8;text-shadow:-1px 0 0 #2a1004,1px 0 0 #2a1004,0 -1px 0 #2a1004,0 1px 0 #2a1004}
#actCast.ok .f{background:linear-gradient(#e8ffc0,#8ad84a 50%,#4a9a1a)}
#actCast.no .f{background:linear-gradient(#ffc0a8,#e8603a 50%,#9a2a10)}
body.hkcine #hud,body.hkcine #labels,body.hkcine #banner,body.hkcine #actBtn,body.hkcine #actCast,body.hkcine #sqCast{opacity:0!important;pointer-events:none!important;transition:opacity .5s}
#cine{position:fixed;inset:0;z-index:40;pointer-events:none;display:none}
#cine.on{display:block}
#cine .bar{position:absolute;left:0;right:0;height:0;background:#000;transition:height .9s cubic-bezier(.4,0,.2,1);pointer-events:none}
#cine.in .bar{height:11.5vh}
#cine .bar.t{top:0}#cine .bar.b{bottom:0}
#cine .vig{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 46%,rgba(0,0,0,0) 52%,rgba(0,0,0,.42) 100%);opacity:0;transition:opacity 1.2s}
#cine.in .vig{opacity:1}
#cine .sk{position:absolute;right:max(14px,env(safe-area-inset-right,0px));top:calc(11.5vh - 40px);pointer-events:auto;border:0;cursor:pointer;padding:6px 14px 7px;border-radius:14px;background:rgba(255,240,200,.08);color:#e8d6a8;font:700 13px var(--f-body,sans-serif);letter-spacing:.04em;box-shadow:0 0 0 1px rgba(232,214,168,.35);opacity:0;transition:opacity .6s .6s}
#cine.in .sk{opacity:.85}
#cine .sk:hover{opacity:1;background:rgba(255,240,200,.16)}
#cine .cap{position:absolute;left:50%;bottom:calc(11.5vh + 3vh);transform:translateX(-50%);width:min(960px,92vw);padding:16px 28px 18px;text-align:center;color:#fff3d6;background:radial-gradient(ellipse 60% 70% at 50% 62%,rgba(0,0,0,.5),rgba(0,0,0,0));opacity:0;transition:opacity 1s}
#cine .cap.on{opacity:1}
#cine .ct{font:700 clamp(22px,3.6vw,40px)/1.15 var(--f-disp,Georgia),serif;letter-spacing:.06em;color:#ffe2a0;text-shadow:0 2px 14px rgba(0,0,0,.85),0 0 2px #000;opacity:0;transform:translateY(8px);transition:opacity 1.1s,transform 1.4s}
#cine .cs{margin-top:10px;font:italic 500 clamp(15px,1.9vw,21px)/1.45 var(--f-disp,Georgia),serif;letter-spacing:.02em;text-shadow:0 1px 10px rgba(0,0,0,.95),0 0 2px #000;opacity:0;transform:translateY(6px);transition:opacity 1.1s .25s,transform 1.4s .25s}
#cine .cap.on .ct,#cine .cap.on .cs{opacity:1;transform:none}
#cine .cap .ct:empty{display:none}
#cine .blk{position:absolute;inset:0;background:#000;opacity:0;transition:opacity .32s}
#cine .blk.on{opacity:1}
#cine .orn{display:block;width:120px;height:10px;margin:0 auto 8px;opacity:.8;background:linear-gradient(90deg,transparent,#d9ad52 30%,#ffe2a0 50%,#d9ad52 70%,transparent);mask:radial-gradient(circle at 50% 50%,#000 2px,transparent 2.5px) 0 0/12px 10px,linear-gradient(#000,#000) 0 4px/100% 2px no-repeat;-webkit-mask:radial-gradient(circle at 50% 50%,#000 2px,transparent 2.5px) 0 0/12px 10px,linear-gradient(#000,#000) 0 4px/100% 2px no-repeat}
#cineTap{position:fixed;inset:0;z-index:41;display:grid;place-items:center;background:radial-gradient(ellipse at 50% 50%,rgba(20,8,4,.55),rgba(0,0,0,.82));cursor:pointer;-webkit-tap-highlight-color:transparent}
#cineTap .bx{display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center;padding:0 24px}
#cineTap .pl{width:84px;height:84px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 50% 38%,#8a3418,#3a1006 70%,#1e0804);box-shadow:0 0 0 3px #d9ad52,0 0 26px rgba(255,190,90,.55);animation:ctPulse 1.6s ease-in-out infinite}
#cineTap .pl svg{width:38px;height:38px;margin-left:6px}
#cineTap b{font:700 clamp(20px,3vw,30px)/1.2 var(--f-disp,Georgia),serif;color:#ffe2a0;letter-spacing:.05em;text-shadow:0 2px 10px #000}
#cineTap span{font:500 14px var(--f-body,sans-serif);color:#e8d6a8;opacity:.85}
@keyframes ctPulse{50%{box-shadow:0 0 0 3px #ffe2a0,0 0 40px rgba(255,200,110,.85)}}`;
  document.head.appendChild(css);

  // ---------------- biểu tượng (vẽ nét, nền đĩa sơn mài) ----------------
  const SVG = (b) => '<svg viewBox="0 0 64 64" fill="none" stroke="#ffe2a0" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">' + b + '</svg>';
  const ICON = {
    flag: SVG('<path d="M18 58V6"/><path d="M18 9c9-4 15 4 26 0v22c-11 4-17-4-26 0" fill="#c8281c" stroke="#ffe2a0"/><circle cx="31" cy="20" r="3.5" fill="#ffd060" stroke="none"/>'),
    drum: SVG('<ellipse cx="32" cy="22" rx="20" ry="7" fill="#8a4a1c"/><path d="M12 22v18c0 4 9 7 20 7s20-3 20-7V22"/><path d="M14 41l-4 10M50 41l4 10"/><path d="M44 6l-9 13" stroke-width="4"/><circle cx="45" cy="5" r="3" fill="#ffe2a0"/><circle cx="32" cy="22" r="4" fill="#ffd060" stroke="none"/>'),
    gong: SVG('<path d="M10 8h44"/><path d="M22 8v8M42 8v8"/><circle cx="32" cy="34" r="17" fill="#b07a20"/><circle cx="32" cy="34" r="6" fill="#ffd060" stroke="none"/><path d="M54 40l-8 14" stroke-width="4"/><circle cx="55" cy="38" r="3" fill="#ffe2a0"/>'),
    fire: SVG('<path d="M32 58c-11 0-17-7-17-15 0-9 7-13 9-22 4 4 5 8 5 11 3-4 4-12 2-21 11 6 18 18 18 31 0 9-7 16-17 16z" fill="#e0581c"/><path d="M32 58c-5 0-8-3-8-8 0-5 4-7 6-12 3 4 9 7 9 13 0 4-3 7-7 7z" fill="#ffd060" stroke="none"/>'),
    lantern: SVG('<path d="M32 4v6"/><path d="M22 12h20"/><path d="M20 14c-6 8-6 24 0 32h24c6-8 6-24 0-32z" fill="#d8302a"/><path d="M26 14c-3 8-3 24 0 32M38 14c3 8 3 24 0 32"/><path d="M22 48h20"/><path d="M32 48v10"/><circle cx="32" cy="30" r="5" fill="#ffd060" stroke="none"/>'),
    lotus: SVG('<path d="M32 46c-10 0-18-6-20-14 7 0 13 3 16 8-2-8 0-16 4-22 4 6 6 14 4 22 3-5 9-8 16-8-2 8-10 14-20 14z" fill="#e8607a"/><path d="M10 52c7-3 14 3 22 0s15-3 22 0"/><circle cx="32" cy="36" r="3.2" fill="#ffe08a" stroke="none"/>'),
    stone: SVG('<path d="M10 46l8-20 16-8 14 6 6 18-12 10H20z" fill="#8a8478"/><path d="M18 26l10 10 20-12M28 36l-4 18M28 36l18 18"/>'),
    incense: SVG('<path d="M14 52h36l-4 8H18z" fill="#9a5a20"/><path d="M24 52V22M32 52V18M40 52V22"/><circle cx="24" cy="20" r="2.4" fill="#ff6a30" stroke="none"/><circle cx="32" cy="16" r="2.4" fill="#ff6a30" stroke="none"/><circle cx="40" cy="20" r="2.4" fill="#ff6a30" stroke="none"/><path d="M24 14c-3-3 3-5 0-8M32 10c-3-3 3-5 0-8M40 14c-3-3 3-5 0-8" stroke-width="2"/>'),
    hand: SVG('<path d="M22 58V30c0-3 5-3 5 0v-16c0-3 5-3 5 0v14-18c0-3 5-3 5 0v18-14c0-3 5-3 5 0v20-8c0-3 5-3 5 0v12c0 10-6 20-16 20h-4c-3 0-5-2-5-4z" fill="#d8a070"/>'),
    scroll: SVG('<path d="M14 12h36v40H14z" fill="#f0dca8"/><path d="M10 10h8v44h-8zM46 10h8v44h-8z" fill="#8a4a1c"/><path d="M22 20v24M28 20v20M34 20v24M40 20v16" stroke="#6a2a10" stroke-width="2.6"/>'),
    search: SVG('<circle cx="27" cy="27" r="15" fill="rgba(255,226,160,.18)"/><path d="M38 38l16 16" stroke-width="5"/>'),
    sack: SVG('<path d="M22 14h20l-4 8c10 4 14 14 14 22 0 9-8 14-20 14s-20-5-20-14c0-8 4-18 14-22z" fill="#c8a060"/><path d="M24 22h16"/><path d="M28 40c4 3 8 3 12 0" stroke-width="2.4"/>'),
    leaf: SVG('<path d="M12 52C12 26 28 10 54 10c0 26-16 42-42 42z" fill="#5a9a3a"/><path d="M12 52L44 20M26 38h10M34 30V20"/>'),
    axe: SVG('<path d="M20 58L44 14" stroke-width="5" stroke="#c89050"/><path d="M38 10c8 0 16 6 16 16l-18-6z" fill="#b8c0c8"/>'),
    sword: SVG('<path d="M14 50L46 18" stroke-width="5"/><path d="M46 18l8-10-10 8"/><path d="M12 40l12 12M10 54l6-6" stroke-width="4"/>'),
    gate: SVG('<path d="M10 58V16h44v42"/><path d="M6 16h52L48 6H16z" fill="#8a3a1c"/><path d="M22 58V26h20v32" fill="rgba(255,226,160,.15)"/><path d="M32 26v32"/>'),
    buoy: SVG('<path d="M32 6v14"/><path d="M26 6h12l-6 6z" fill="#1a1a2a"/><path d="M18 30h28l-4 18H22z" fill="#2a2a3a"/><path d="M8 50c8-4 16 4 24 0s16-4 24 0"/>'),
    crossbow: SVG('<path d="M10 22c12-8 32-8 44 0" stroke-width="4"/><path d="M32 16v40" stroke-width="5" stroke="#c89050"/><path d="M10 22l22 10 22-10" stroke-width="2"/><circle cx="32" cy="44" r="4" fill="#ffd060" stroke="none"/>'),
    oath: SVG('<path d="M22 58V36l-8-10c-2-3 2-6 5-3l7 7V12c0-3 5-3 5 0v18-20c0-3 5-3 5 0v20-16c0-3 5-3 5 0v18-12c0-3 5-3 5 0v20c0 12-6 20-14 20z" fill="#d8a070"/><path d="M48 8l4-4M54 14l5-2M44 4l1-4" stroke-width="2.4"/>')
  };

  // ---------------- định nghĩa hành động ----------------
  const ACT = HK.ACT = { DEF: {}, ICON, on: null, chan: null, pend: null };
  Object.assign(ACT.DEF, {
    q6: { kind: 'touch', n: 1, label: 'Đặt tay lên trống đồng', icon: 'hand' },
    v6: { kind: 'chop', n: 2, label: 'Chặt tre đằng ngà', icon: 'axe', snd: 'chop' },
    q10: { kind: 'search', n: 1, label: 'Xem giá Nỏ Thần', icon: 'search' },
    q14: { kind: 'kneel', n: 1, label: 'Gắn lẫy Nỏ Thần', icon: 'crossbow', snd: 'stone' },
    q18: { kind: 'search', n: 1, label: 'Xem máng nước', icon: 'search' },
    q23: { kind: 'strike', n: 3, label: 'Đánh trống đồng', icon: 'drum', prop: 'mallet', snd: 'drum' },
    q30: { kind: 'search', n: 2, label: 'Lục soát thuyền', icon: 'search' },
    q33: { kind: 'bow', n: 3, label: 'Thắp hương', icon: 'incense', prop: 'incense' },
    q37: { kind: 'strike', n: 3, label: 'Đánh trống đồng', icon: 'drum', prop: 'mallet', snd: 'drum' },
    q45: { kind: 'kneel', n: 3, label: 'Nhổ phao tiêu', icon: 'buoy', snd: 'splash' },
    q50: { kind: 'strike', n: 3, label: 'Đánh trống trận', icon: 'drum', prop: 'mallet', snd: 'drum' },
    q53: { kind: 'strike', n: 3, label: 'Đánh trống đồng', icon: 'drum', prop: 'mallet', snd: 'drum' },
    q60: { kind: 'search', n: 1, label: 'Tìm chỗ khói bốc', icon: 'search' },
    q65: { kind: 'bow', n: 3, label: 'Bái lễ lên ngôi', icon: 'incense', prop: 'incense' },
    q71: { kind: 'search', n: 1, label: 'Xem chân cột đá', icon: 'search' },
    q78: { kind: 'bow', n: 1, label: 'Dâng trang sách', icon: 'scroll', prop: 'scroll' },
    q84: { kind: 'read', n: 1, label: 'Đọc hịch', icon: 'scroll', prop: 'scroll', dur: 4000 },
    q88: { kind: 'kneel', n: 3, label: 'Giấu thóc xuống hầm', icon: 'sack', snd: 'stone' },
    q93: { kind: 'search', n: 2, label: 'Tìm dấu cọc', icon: 'search' },
    q95: { kind: 'strike', n: 3, label: 'Đánh trống trận', icon: 'drum', prop: 'mallet', snd: 'drum' },
    q98: { kind: 'bow', n: 1, label: 'Đặt trang sách lên án thờ', icon: 'scroll', prop: 'scroll' },
    q101: { kind: 'touch', n: 1, label: 'Đặt tay lên đá', icon: 'hand' },
    q105: { kind: 'touch', n: 1, label: 'Đặt tay lên đàn thề', icon: 'oath', dur: 3600 },
    q107: { kind: 'search', n: 1, label: 'Xem lá cây', icon: 'leaf' },
    q110: { kind: 'kneel', n: 3, label: 'Phủ lá kho lương', icon: 'leaf', snd: 'leaf' },
    q117: { kind: 'wave', n: 3, label: 'Phất cờ phục binh', icon: 'flag', prop: 'flag', color: '#d8a020' },
    q126: { kind: 'kneel', n: 1, label: 'Đặt đá móng cầu', icon: 'stone', prop: 'stone', snd: 'stone' },
    q128: { kind: 'kneel', n: 3, label: 'Nhóm lửa lò gốm', icon: 'fire', prop: 'torch', snd: 'fire' },
    q130: { kind: 'strike', n: 3, label: 'Đánh chiêng khai chợ', icon: 'gong', prop: 'mallet', snd: 'gong' },
    q134: { kind: 'wave', n: 7, label: 'Phất cờ hiệu', icon: 'flag', prop: 'flag' },
    q137: { kind: 'kneel', n: 1, label: 'Thả đèn hoa đăng', icon: 'lotus', prop: 'lantern', snd: 'splash', dur: 3400 }
  });
  // đoán theo chữ của mục tiêu (nhiệm vụ mới, chương sau)
  const GUESS = [
    [/phất cờ|cờ hiệu|vẫy cờ/i, { kind: 'wave', n: 3, icon: 'flag', prop: 'flag' }],
    [/chiêng/i, { kind: 'strike', n: 3, icon: 'gong', prop: 'mallet', snd: 'gong' }],
    [/trống/i, { kind: 'strike', n: 3, icon: 'drum', prop: 'mallet', snd: 'drum' }],
    [/thắp hương|đốt hương|dâng hương|bái|vái/i, { kind: 'bow', n: 3, icon: 'incense', prop: 'incense' }],
    [/nhóm lửa|đốt lửa|châm lửa/i, { kind: 'kneel', n: 2, icon: 'fire', prop: 'torch', snd: 'fire' }],
    [/thả đèn|đèn hoa đăng/i, { kind: 'kneel', n: 1, icon: 'lotus', prop: 'lantern', snd: 'splash' }],
    [/đọc|hịch|chiếu/i, { kind: 'read', n: 1, icon: 'scroll', prop: 'scroll' }],
    [/bổ|chặt|đẽo|phá/i, { kind: 'chop', n: 2, icon: 'axe', snd: 'chop' }],
    [/lấy gươm|rút gươm|gươm|kiếm/i, { kind: 'kneel', n: 1, icon: 'sword' }],
    [/mở cửa|mở cổng|cũi/i, { kind: 'touch', n: 1, icon: 'gate' }],
    [/lục soát|tìm|xem|dò/i, { kind: 'search', n: 1, icon: 'search' }],
    [/giấu|lấp|phủ|chôn/i, { kind: 'kneel', n: 2, icon: 'sack' }],
    [/nhổ|kéo/i, { kind: 'kneel', n: 2, icon: 'buoy' }],
    [/đặt|gắn|dâng/i, { kind: 'kneel', n: 1, icon: 'stone', snd: 'stone' }],
    [/chạm|đặt tay|sờ/i, { kind: 'touch', n: 1, icon: 'hand' }]
  ];
  const STRIP = /\s+(trên|ở|quanh|ngoài|trong|lúc|về|ven|bên|dưới|tại|phía|khắp|giữa|cạnh|gần|sau|trước|nơi|dọc|cho|để|vào|lên|xuống)\s.*$/i;
  const labelOf = q => { let g = String(q.goal || q.name || '').split(/,\s*/).pop().replace(STRIP, '').trim(); g = g.replace(/^(tới|đi|ra|lên|xuống|vào)\s+/i, ''); return g ? g[0].toUpperCase() + g.slice(1) : 'Làm việc'; };
  ACT.defOf = function (q) {
    if (!q || q.type !== 'touch') return null;
    if (q.act === false) return null;
    let d = q.act || ACT.DEF[q.id];
    if (!d) { const t = (q.goal || '') + ' ' + (q.name || ''); for (const [re, g] of GUESS) if (re.test(t)) { d = Object.assign({}, g); break; } if (!d) d = { kind: 'touch', n: 1, icon: 'hand' }; }
    return Object.assign({ n: 1, dur: 3000, r: 340, reach: 230 }, d, { label: d.label || labelOf(q) });
  };

  // ---------------- giao diện nút + ống tiến trình ----------------
  let btn = null, cast = null;
  function ui() {
    if (btn) return;
    btn = HK.mk('div'); btn.id = 'actBtn';
    btn.innerHTML = '<button class="ic" type="button" aria-label="Làm"><span></span><i></i></button><div class="t"></div>';
    document.body.appendChild(btn);
    const press = e => { e.preventDefault(); e.stopPropagation(); ACT.press(); };
    btn.querySelector('.ic').addEventListener('pointerdown', press);
    cast = HK.mk('div'); cast.id = 'actCast'; cast.setAttribute('role', 'progressbar');
    cast.innerHTML = '<div class="t"></div><div class="b"><div class="f"></div><div class="p"></div></div>';
    document.body.appendChild(cast);
  }
  let btnSig = '';
  function btnShow(d, c, busy) {
    ui(); const sig = d.icon + '|' + d.label + '|' + c + '|' + busy;
    if (sig !== btnSig) { btnSig = sig;
      btn.querySelector('.ic span').innerHTML = ICON[d.icon] || ICON.hand;
      btn.querySelector('.ic i').textContent = d.n > 1 ? (c + '/' + d.n) : '';
      btn.querySelector('.ic i').style.display = d.n > 1 ? '' : 'none';
      btn.querySelector('.t').textContent = d.label + (HK.MOBILE ? '' : '  [G]');
      btn.querySelector('.ic').setAttribute('aria-label', d.label); }
    btn.classList.add('on'); btn.classList.toggle('busy', !!busy);
  }
  function btnHide() { if (btn) btn.classList.remove('on'); }
  const castSet = (p, t) => { cast.querySelector('.f').style.transform = 'scaleX(' + p.toFixed(3) + ')'; cast.querySelector('.p').textContent = t; cast.setAttribute('aria-valuenow', Math.round(p * 100)); };

  // ---------------- đạo cụ cầm tay (dựng trong thế giới, bám theo tay cầm vũ khí) ----------------
  const V = () => new THREE.Vector3();
  const tmp = { o: V(), t: V(), d: V(), y: V(), z: V(), c: V(), m: new THREE.Matrix4() };
  let clothTex = {};
  function flagTex(col) {
    const k = col || '#b3201a'; if (clothTex[k]) return clothTex[k];
    if (!col && HK.art && HK.art.flag) return clothTex[k] = HK.art.flag();
    const s = 128, cv = document.createElement('canvas'); cv.width = cv.height = s; const g = cv.getContext('2d');
    g.fillStyle = k; g.fillRect(0, 0, s, s); g.strokeStyle = '#fff0b0'; g.lineWidth = 6; g.strokeRect(5, 5, s - 10, s - 10);
    g.fillStyle = '#7a1a10'; g.beginPath(); g.arc(s / 2, s / 2, s * 0.22, 0, TAU); g.fill(); g.fillStyle = '#fff0b0'; g.beginPath(); g.arc(s / 2, s / 2, s * 0.08, 0, TAU); g.fill();
    const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; return clothTex[k] = t;
  }
  const CLOTH_VS = 'uniform float uT; varying vec2 vUv; varying float vSh; void main(){ vUv = uv; vec3 p = position; float k = clamp(-p.y / 58.0, 0.0, 1.0);' +
    ' float ph = -p.y * 0.11 - uT * 0.011 + p.x * 0.035; p.z += sin(ph) * 9.0 * k + sin(p.x * 0.09 - uT * 0.007) * 2.5 * k; p.y += cos(ph) * 2.0 * k; vSh = cos(ph) * k;' +
    ' gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }';
  const CLOTH_FS = 'uniform sampler2D uMap; varying vec2 vUv; varying float vSh; void main(){ vec4 t = texture2D(uMap, vUv); gl_FragColor = vec4(t.rgb * (0.72 + 0.28 * vSh) * 0.95, 1.0); }';
  function glowSprite(color, size) {
    const m = new THREE.SpriteMaterial({ map: HK.art.glow(), color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });
    const s = new THREE.Sprite(m); s.scale.set(size, size, 1); return s;
  }
  const PROPS = {
    flag(d) {
      const g = new THREE.Group(), wood = new THREE.MeshLambertMaterial({ color: 0x6a4424 });
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 2.2, 250, 6), wood); pole.rotation.z = -Math.PI / 2; pole.position.x = 80; g.add(pole);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(4, 14, 6), new THREE.MeshLambertMaterial({ color: 0xd9ad52 })); tip.rotation.z = -Math.PI / 2; tip.position.x = 211; g.add(tip);
      const mat = new THREE.ShaderMaterial({ uniforms: { uMap: { value: flagTex(d.color) }, uT: { value: 0 } }, vertexShader: CLOTH_VS, fragmentShader: CLOTH_FS, side: THREE.DoubleSide });
      const geo = new THREE.PlaneGeometry(82, 58, 14, 8); geo.translate(41, -29, 0);
      const cl = new THREE.Mesh(geo, mat); cl.position.x = 118; g.add(cl);
      return { g, grip: 0, len: 205, upd(t) { mat.uniforms.uT.value = t; }, sway: 0.7 };
    },
    mallet() {
      const g = new THREE.Group();
      const st = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2.2, 78, 6), new THREE.MeshLambertMaterial({ color: 0x7a4a24 })); st.rotation.z = -Math.PI / 2; st.position.x = 30; g.add(st);
      const hd = new THREE.Mesh(new THREE.SphereGeometry(9, 10, 8), new THREE.MeshLambertMaterial({ color: 0xa8281c })); hd.scale.set(1.25, 1, 1); hd.position.x = 70; g.add(hd);
      return { g, len: 72 };
    },
    torch() {
      const g = new THREE.Group();
      const st = new THREE.Mesh(new THREE.CylinderGeometry(2, 2.6, 62, 6), new THREE.MeshLambertMaterial({ color: 0x5a3a1c })); st.rotation.z = -Math.PI / 2; st.position.x = 22; g.add(st);
      const f1 = glowSprite(0xff7a2a, 54), f2 = glowSprite(0xffe08a, 26); f1.position.x = 58; f2.position.x = 56; g.add(f1, f2);
      return { g, len: 56, upd(t) { const k = 1 + 0.14 * Math.sin(t * 0.03) + 0.08 * Math.sin(t * 0.071); f1.scale.set(54 * k, 62 * k, 1); f2.scale.set(26 * k, 30 * k, 1); } };
    },
    lantern() {
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.CylinderGeometry(12, 9, 10, 10), new THREE.MeshBasicMaterial({ color: 0xff7a9a }));
      const pet = new THREE.Mesh(new THREE.ConeGeometry(15, 16, 8, 1, true), new THREE.MeshBasicMaterial({ color: 0xffa0b8, side: THREE.DoubleSide })); pet.position.y = 10; pet.rotation.x = Math.PI;
      const fl = glowSprite(0xffc060, 46), core = glowSprite(0xfff0c0, 16); fl.position.y = 14; core.position.y = 12;
      const L = new THREE.Group(); L.add(body, pet, fl, core); L.position.x = 40; g.add(L);
      return { g, len: 40, hold: L, upd(t) { const k = 1 + 0.1 * Math.sin(t * 0.04); fl.scale.set(46 * k, 46 * k, 1); }, upright: true };
    },
    stone() {
      const g = new THREE.Group();
      const s = new THREE.Mesh(new THREE.DodecahedronGeometry(17, 0), new THREE.MeshLambertMaterial({ color: 0x9a948a })); s.scale.set(1.3, 0.8, 1); s.position.x = 26; g.add(s);
      return { g, len: 26, upright: true };
    },
    incense() {
      const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: 0x7a2a14 });
      for (let i = -1; i <= 1; i++) { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 46, 4), m); st.rotation.z = -Math.PI / 2; st.position.set(22, i * 3, i * 2); g.add(st);
        const e = glowSprite(0xff5a20, 9); e.position.set(46, i * 3, i * 2); g.add(e); }
      const sm = glowSprite(0xd8d0c0, 30); sm.material.opacity = 0.25; sm.material.blending = THREE.NormalBlending; sm.position.x = 66; g.add(sm);
      return { g, len: 46, upd(t) { sm.position.x = 60 + (t * 0.02) % 30; sm.material.opacity = 0.25 * (1 - ((t * 0.02) % 30) / 30); } };
    },
    scroll() {
      const g = new THREE.Group();
      const cv = document.createElement('canvas'); cv.width = 128; cv.height = 96; const x = cv.getContext('2d');
      x.fillStyle = '#efdcae'; x.fillRect(0, 0, 128, 96); x.strokeStyle = 'rgba(90,40,16,.75)'; x.lineWidth = 3;
      for (let i = 0; i < 7; i++) { x.beginPath(); const u = 18 + i * 15; x.moveTo(u, 14); x.lineTo(u, 30 + (i * 37 % 50)); x.stroke(); }
      const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding;
      const pap = new THREE.Mesh(new THREE.PlaneGeometry(58, 42), new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide })); pap.position.set(30, 0, 0); g.add(pap);
      const rodM = new THREE.MeshLambertMaterial({ color: 0x7a3a18 });
      for (const sx of [0, 60]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 48, 6), rodM); r.position.set(sx, 0, 0); g.add(r); }
      return { g, len: 30, face: true };
    }
  };
  // vị trí tay cầm: gốc + mũi vũ khí trong gói động tác (lấy trực tiếp từ xương, không trễ khung hình)
  function handFrame(h, t, out) {
    const m = h.model;
    if (m && m.wpn && m.wpn.length && m.W && m.W.length) {
      m.root.updateMatrixWorld(true); const w = m.W[0].g;
      out.o.set(0, 0, 0).applyMatrix4(w.matrixWorld); out.t.copy(m.W[0].tip).applyMatrix4(w.matrixWorld);
      out.d.subVectors(out.t, out.o); const L = out.d.length(); if (L > 1) { out.d.multiplyScalar(1 / L); return true; }
    }
    const th = h.theta || 0, fx = Math.sin(th), fz = Math.cos(th), rx = Math.cos(th), rz = -Math.sin(th), H = (m && m.height) || 170, y0 = HK.world.height(h.x, h.z);
    const a = 0.55 * Math.sin(t * 0.006);
    out.o.set(h.x + rx * 22 + fx * 16, y0 + H * 0.5, h.z + rz * 22 + fz * 16);
    out.d.set(rx * Math.sin(a) + fx * 0.25, Math.cos(a), rz * Math.sin(a) + fz * 0.25).normalize();
    return false;
  }
  function propStart(d, h) {
    const mk = d.prop && PROPS[d.prop]; if (!mk) return null;
    const P = mk(d); P.g.matrixAutoUpdate = false; P.g.frustumCulled = false; P.g.traverse(o => { o.frustumCulled = false; }); HK.R.scene.add(P.g);
    const m = h.model; P.hid = []; if (d.kind !== 'chop' && m && m.wpn) for (const w of m.wpn) { if (w.o.visible) { w.o.visible = false; P.hid.push(w.o); } }
    return P;
  }
  function propStop(P) { if (!P) return; for (const o of P.hid) o.visible = true; if (P.g.parent) P.g.parent.remove(P.g); P.g.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
  function propTick(P, h, t, d, k) {
    if (!P) return; const F = tmp; handFrame(h, t, F);
    const cam = HK.R.camera; cam.getWorldDirection(F.c);
    if (P.upright || (d.kind === 'kneel' && !P.len)) {   // vật cầm trước người (đèn, đá): thẳng đứng, hạ dần xuống
      const th = h.theta || 0, fx = Math.sin(th), fz = Math.cos(th), y0 = HK.world.height(h.x, h.z), H = (h.model && h.model.height) || 170;
      const down = clamp(k * 1.25, 0, 1), y = y0 + H * (0.42 - 0.34 * down);
      F.o.set(h.x + fx * (38 + 22 * down), y, h.z + fz * (38 + 22 * down));
      F.d.set(fx, 0, fz); F.y.set(0, 1, 0); F.z.crossVectors(F.d, F.y).normalize();
      tmp.m.makeBasis(F.d, F.y, F.z).setPosition(F.o.x - fx * P.len, F.o.y, F.o.z - fz * P.len); P.g.matrix.copy(tmp.m); P.g.matrixWorldNeedsUpdate = true;
      if (P.upd) P.upd(t); return;
    }
    // trục cán theo vũ khí; mặt cờ/giấy quay về phía máy quay, cờ quét qua lại quanh cán
    F.z.copy(F.c).multiplyScalar(-1); F.z.addScaledVector(F.d, -F.z.dot(F.d)); if (F.z.lengthSq() < 1e-4) F.z.set(0, 0, 1); F.z.normalize();
    F.y.crossVectors(F.z, F.d).normalize();
    if (!P.face) { if (P.side == null) P.side = F.y.y >= 0 ? 1 : -1; else if (F.y.y * P.side < -0.25) P.side = -P.side; if (P.side < 0) { F.y.multiplyScalar(-1); F.z.multiplyScalar(-1); } }   // mặt cờ bay ngang, mép tự do thấp hơn cán (đổi bên có trễ, khỏi nhấp nháy)
    if (P.sway) { const a = P.sway * Math.sin(t * 0.0055); const c = Math.cos(a), s = Math.sin(a); const yy = F.y.clone().multiplyScalar(c).addScaledVector(F.z, s), zz = F.z.clone().multiplyScalar(c).addScaledVector(F.y, -s); F.y.copy(yy); F.z.copy(zz); }
    tmp.m.makeBasis(F.d, F.y, F.z).setPosition(F.o.x - F.d.x * 8, F.o.y - F.d.y * 8, F.o.z - F.d.z * 8);
    P.g.matrix.copy(tmp.m); P.g.matrixWorldNeedsUpdate = true;
    if (P.upd) P.upd(t);
  }

  // ---------------- tư thế ----------------
  const sitAnim = m => (m && typeof m.find === 'function' && m.find('sit')) || null;
  function pose(m, f) { const a = sitAnim(m); if (!a) return; if (!m.cur || m.cur.k !== 'sit' || m.cur.a !== a) m.cur = { name: 'sit', k: 'sit', a, loop: false, done: null, fired: false, hold: true }; m.cur.hold = true; m.cur.fired = false; m.rate = 0; m.t = a.interval * clamp(f, 0, a.frames - 1.01); }
  function release(m) { if (!m) return; if (m.cur && m.cur.k === 'sit') { m.cur = null; m.rate = 1; } m.play('idle', true); }
  const playOnce = (m, n, rate) => { if (!m) return; if (!m.cur || m.cur.name !== n || m.cur.fired) m.play(n, false, null, rate); };

  // ---------------- âm thanh nhỏ ----------------
  const snd = n => { try { HK.audio.play(n); } catch (e) {} };

  // ---------------- vòng chạy ----------------
  ACT.state = () => {
    const g = GM(), s = SAVE(); if (!g || !g.started || !s || !s.q) return null;
    const q = HK.QUESTS[s.q.i]; if (!q || q.type !== 'touch' || s.q.st !== 'go' || qMap(q) !== s.map) return null;
    const d = ACT.defOf(q); if (!d) return null;
    const o = g.npcs.find(n => n.id === q.to); if (!o) return null;
    return { g, s, q, d, o, c: Math.min(d.n, s.q.c | 0) };
  };
  function hint(h, txt) { const W = HK.world; HK.hud.float(h.x, W.height(h.x, h.z) + 210, h.z, txt, '#ffe2a0'); }
  ACT.press = function () {
    if (ACT.chan || (HK.CINE && HK.CINE.on) || HK.hud.dlgOpen || HK.hud.askOpen) return;
    const S = ACT.state(); if (!S) return; const h = S.g.hero;
    if (h.dead) return;
    if (S.c >= S.d.n) { ACT.finish(S); return; }
    const dist = hyp(S.o.x - h.x, S.o.z - h.z);
    if (dist > S.d.reach + 40) {   // còn xa: tự bước lại gần rồi làm
      const api = HK.SQ && HK.SQ.api; ACT.pend = { id: S.q.id, t: HK.now };
      if (api && api.goTo) { const a = Math.atan2(h.x - S.o.x, h.z - S.o.z); api.goTo(S.o.x + Math.sin(a) * (S.d.reach - 60), S.o.z + Math.cos(a) * (S.d.reach - 60)); }
      return;
    }
    start(S);
  };
  function start(S) {
    const g = S.g, h = g.hero, d = S.d; ACT.pend = null;
    g.moveTo = null; g.path = []; g.talkTo = null; g.target = null; g.pending = null; g.queued = null; g.chase = false;
    h.theta = Math.atan2(S.o.x - h.x, S.o.z - h.z); if (h.model) { h.model.face(h.theta); h.model.yaw = h.model.wantYaw; }
    h.busyUntil = HK.now + d.dur + 600;
    const m = h.model;
    ACT.chan = { S, d, t0: performance.now(), x: h.x, z: h.z, hp: S.s.hp, m, vl: !!sitAnim(m), hits: 0, P: propStart(d, h), lastAtk: -1 };
    if (!ACT.chan.vl && (d.kind === 'kneel' || d.kind === 'search' || d.kind === 'bow' || d.kind === 'touch')) m.play('sit', true);
    ui(); cast.className = 'on'; const ct = cast.querySelector('.t'); ct.textContent = d.label + '… '; if (d.n > 1) { const sm = HK.mk('small', '', (S.c + 1) + '/' + d.n); ct.appendChild(sm); } castSet(0, '');
    if (d.kind === 'wave') snd('flag'); else snd('click');
  }
  function stop(msg) {
    const c = ACT.chan; if (!c) return; ACT.chan = null;
    const h = c.S.g.hero; propStop(c.P); if (h.model === c.m) release(h.model); h.busyUntil = 0;
    cast.classList.add(msg ? 'no' : 'ok'); setTimeout(() => { if (!ACT.chan) cast.className = ''; }, msg ? 420 : 300);
    if (msg) hint(h, msg);
  }
  function tickChan() {
    const c = ACT.chan; if (!c) return;
    const S = c.S, g = S.g, h = g.hero, s = S.s, d = c.d, el = performance.now() - c.t0, k = el / d.dur;
    if (el < 300) { c.x = h.x; c.z = h.z; }
    const cur = ACT.state();
    if (!cur || cur.q !== S.q || h.dead || s.hp <= 0) { stop(''); return; }
    if (s.hp < c.hp - 0.5) { stop('Bị tấn công, ngừng tay'); return; }
    if ((HK.input.dir && HK.input.dir()) || g.moveTo || g.target || g.pending || g.talkTo || (h.lift || 0) > 2 || hyp(h.x - c.x, h.z - c.z) > 45) { stop('Đã ngừng'); return; }
    c.hp = s.hp; h.busyUntil = Math.max(h.busyUntil, HK.now + 400);
    const m = h.model; if (m !== c.m) { c.m = m; c.vl = !!sitAnim(m); }
    const o = S.o, W = HK.world;
    switch (d.kind) {
      case 'wave': playOnce(m, 'atk', 0.72); break;
      case 'strike': case 'chop': {
        const slot = Math.floor(el / (d.dur / 2)); if (slot !== c.lastAtk && slot < 2) { c.lastAtk = slot; m.play('atk', false, null, 0.85); c.hitAt = el + 330; }
        if (c.hitAt && el >= c.hitAt) { c.hitAt = 0; c.hits++; snd(d.snd || 'drum');
          const y = W.height(o.x, o.z) + (o.h || 200) * 0.5;
          if (d.kind === 'strike') { HK.fx.ring(o.x, o.z, { r: 260 + c.hits * 40, dur: 900, color: 0xffe2a0, color2: 0xc0281c, grow: 0.4 }); HK.fx.flash && HK.fx.flash(o.x, y, o.z, { size: 260, dur: 300 }); }
          else HK.fx.sparks && HK.fx.sparks(o.x, y, o.z, { n: 14 });
          if (HK.R.shake) HK.R.shake(140, 4); }
        break; }
      case 'kneel': case 'search':
        if (c.vl) pose(m, el < 550 ? 6 * el / 550 : 5.9 + 0.9 * Math.sin((el - 550) / 1000 * Math.PI * (d.kind === 'search' ? 2.2 : 1.5)));
        if (d.prop === 'torch' && Math.random() < 0.06) HK.fx.embers(o.x, W.height(o.x, o.z) + 60, o.z, { n: 6, r0: 40, up1: 0.4 });
        break;
      case 'bow': if (c.vl) { const ph = (el % 1000) / 1000; pose(m, 3.4 * Math.sin(Math.PI * ph)); } break;
      case 'touch': if (c.vl) pose(m, el < 600 ? 3 * el / 600 : 3 + 0.25 * Math.sin(el * 0.004)); if (Math.random() < 0.05) HK.fx.sparks && HK.fx.sparks(o.x, W.height(o.x, o.z) + (o.h || 200) * 0.45, o.z, { n: 3 }); break;
      case 'read': default: if (m.cur && m.cur.name !== 'idle') m.play('idle', true); break;
    }
    propTick(c.P, h, HK.now, d, k);
    castSet(clamp(k, 0, 1), Math.max(0, (d.dur - el) / 1000).toFixed(1).replace('.', ',') + ' giây');
    if (k >= 1) done();
  }
  function done() {
    const c = ACT.chan; ACT.chan = null; castSet(1, 'Xong'); cast.classList.add('ok'); setTimeout(() => { if (!ACT.chan) cast.className = ''; }, 300);
    const S = c.S, h = S.g.hero, d = c.d, o = S.o, W = HK.world;
    propStop(c.P);
    if (c.vl && h.model === c.m && c.m.cur && c.m.cur.k === 'sit') {
      const m = c.m, a = sitAnim(m), f0 = m.t / a.interval, t0 = performance.now(); h.busyUntil = HK.now + 400;
      const up = () => { if (ACT.chan || h.model !== m || !m.cur || m.cur.k !== 'sit') return; const kk = (performance.now() - t0) / 350; if (kk >= 1 || h.dead) { release(m); h.busyUntil = 0; return; } pose(m, f0 * (1 - kk)); requestAnimationFrame(up); };
      requestAnimationFrame(up);
    } else { release(h.model); h.busyUntil = 0; }
    S.s.q.c = (S.s.q.c | 0) + 1; const n = Math.min(S.s.q.c, d.n);
    if (d.snd && d.kind !== 'strike' && d.kind !== 'chop') snd(d.snd);
    const y = W.height(o.x, o.z) + (o.h || 200) * 0.55;
    if (d.kind === 'wave') HK.fx.ring(h.x, h.z, { r: 220, dur: 800, color: 0xffe2a0 });
    else if (d.prop === 'torch') HK.fx.embers(o.x, y, o.z, { n: 30, r0: 80, up1: 0.5 });
    else if (d.kind !== 'strike') HK.fx.ring(o.x, o.z, { r: 240, dur: 900, color: 0xffe2a0 });
    hint(h, d.label + (d.n > 1 ? ' ' + n + '/' + d.n : ''));
    try { HK.SQ && HK.SQ.api && HK.SQ.api.save && HK.SQ.api.save(); } catch (e) {}
    if (typeof d.onRep === 'function') try { d.onRep(n, S); } catch (e) { console.warn(e); }
    if (HK.ACT.onRep) try { HK.ACT.onRep(S.q, n, d, S); } catch (e) { console.warn(e); }
    if (n >= d.n) setTimeout(() => ACT.finish(ACT.state() || S), 650);
  }
  ACT.finish = function (S) {
    if (!S || !S.g) return; ACT.ok = S.q.id;
    try { S.g.dbg.interact(S.q.to); } finally { ACT.ok = null; }
  };
  ACT.tick = function () {
    if (ACT.chan) tickChan();
    const S = ACT.state();
    if (!S || (HK.CINE && HK.CINE.on)) { btnHide(); ACT.pend = null; return; }
    const h = S.g.hero, dist = hyp(S.o.x - h.x, S.o.z - h.z);
    if (ACT.pend && ACT.pend.id === S.q.id && !ACT.chan) {
      if (dist <= S.d.reach + 40 && !S.g.moveTo) start(S);
      else if (HK.now - ACT.pend.t > 12000 || (!S.g.moveTo && dist > S.d.reach + 40)) ACT.pend = null;
    }
    if (HK.hud.dlgOpen || HK.hud.askOpen || dist > S.d.r + (ACT.pend ? 400 : 0)) { btnHide(); return; }
    btnShow(S.d, S.c, !!ACT.chan);
  };
  addEventListener('keydown', e => {
    if (e.code !== 'KeyG' || e.repeat || !HK.input.enabled) return;   // R đã dùng để cưỡi thú
    const a = document.activeElement; if (a && /input|textarea|select/i.test(a.tagName)) return;
    if (btn && btn.classList.contains('on')) { e.preventDefault(); ACT.press(); }
  });

  // =====================================================================
  //                          THƯỚC PHIM
  // =====================================================================
  const CINE = HK.CINE = { on: false, reg: {}, Q: {}, seen: {} };
  let el = null, C = null;
  function cineUI() {
    if (el) return el;
    el = HK.mk('div'); el.id = 'cine';
    el.innerHTML = '<div class="vig"></div><div class="bar t"></div><div class="bar b"></div><div class="cap"><span class="orn"></span><div class="ct"></div><div class="cs"></div></div><div class="blk"></div><button class="sk" type="button">Bỏ qua ›</button>';
    document.body.appendChild(el);
    el.querySelector('.sk').addEventListener('click', e => { e.stopPropagation(); CINE.skip(); });
    return el;
  }
  const camP = (p, fb) => ({ x: p.x != null ? p.x : fb.x, z: p.z != null ? p.z : fb.z, y: p.y, dist: p.dist != null ? p.dist : fb.dist, pitch: p.pitch != null ? p.pitch : fb.pitch, yaw: p.yaw != null ? p.yaw : fb.yaw });

  // ---- lời dẫn truyện (bản 201): đọc mọi câu chữ của thước phim — giọng thu sẵn (voice.json) nếu có câu đó, không thì giọng máy
  //      tiếng Việt. Đọc lần lượt, không cắt câu trước; chữ chờ đọc xong mới sang câu sau; cuối phim giữ khung tới khi đọc hết.
  //      cap.say: 'M' | 'F' (giọng nam / nữ, mặc định CINE.VOICE) · false = không đọc. Tắt "Giọng NPC" trong Cài đặt là tắt luôn lời dẫn.
  CINE.VOICE = 'M';
  const NAR = { q: [], cur: null, id: 0, tm: 0 };
  const hashText = t => { let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
  CINE.canSay = () => { const A = HK.audio; return !!(A && HK.CFG.voice !== false && ((A.voicePack && A.voicePack.clips) || (window.speechSynthesis && A.hasVoice && A.hasVoice()))); };
  function narSay(text, sex, cap) { if (!text) return; NAR.q.push({ text: String(text), sex: sex === 'F' ? 'F' : 'M', cap }); if (cap) cap.spk = true; if (!NAR.cur) narNext(); }
  function narDone(it) { if (it && it.cap && !NAR.q.some(x => x.cap === it.cap)) it.cap.spk = false; }
  function narNext() {
    clearTimeout(NAR.tm); const prev = NAR.cur; NAR.cur = null; narDone(prev);
    const A = HK.audio, it = NAR.q.shift();
    if (!it) { if (A) { A.speaking = false; A.duck = 0; if (A.applyVol) A.applyVol(); } return; }
    NAR.cur = it; const id = ++NAR.id, next = () => { if (id === NAR.id) narNext(); };
    const clip = A && A.voicePack && A.voicePack.clips && A.voicePack.clips[hashText(it.text)];
    if (clip && A.say) { A.duck = 0.55; try { A.say(it.text, { sex: it.sex }); } catch (e) {} NAR.tm = setTimeout(next, clip[1] * 1000 + 380); return; }
    const SY = window.speechSynthesis;
    if (!SY || !A || !A.hasVoice || !A.hasVoice()) { NAR.tm = setTimeout(next, 0); return; }
    const v = A.pickVoice ? A.pickVoice(it.sex) : null;
    const u = new SpeechSynthesisUtterance(it.text.replace(/[«»"“”]/g, '').replace(/…/g, ', ').replace(/\s[—–]\s/g, ', '));
    u.lang = v ? v.lang : 'vi-VN'; if (v) u.voice = v; u.rate = 0.9; u.pitch = it.sex === 'F' ? 1 : 0.92; u.volume = HK.CFG.voiceVol != null ? HK.CFG.voiceVol : 1;
    u.onstart = () => { if (id !== NAR.id) return; A.speaking = true; A.duck = 0.55; if (A.applyVol) A.applyVol(); };
    u.onend = u.onerror = next;
    try { SY.speak(u); } catch (e) { NAR.tm = setTimeout(next, 0); return; }
    NAR.tm = setTimeout(next, 3200 + it.text.length * 120);   // phòng khi trình duyệt không báo đọc xong
  }
  function narStop() {
    NAR.q.length = 0; NAR.id++; clearTimeout(NAR.tm); const it = NAR.cur; NAR.cur = null; if (it && it.cap) it.cap.spk = false;
    if (window.speechSynthesis) try { speechSynthesis.cancel(); } catch (e) {}
    const A = HK.audio; if (A) { A.speaking = false; A.duck = 0; if (A.applyVol) A.applyVol(); }
  }
  CINE.narrating = () => !!(NAR.cur || NAR.q.length);

  CINE.play = function (sc, onEnd) {
    if (!sc || !sc.shots || !sc.shots.length) { if (onEnd) onEnd(); return; }
    if (C) CINE.end(true);
    narStop(); if (HK.audio && HK.audio.unlock) try { HK.audio.unlock(); } catch (e) {}   // mở khoá âm thanh (nếu đã có lần chạm)
    const g = GM(), h = g && g.hero, cam = HK.cam;
    const base = { x: h ? h.x : cam.tx, z: h ? h.z : cam.tz, dist: cam.dist, pitch: cam.pitch, yaw: cam.yaw };
    let t = 0, prev = base; const shots = [];
    for (const s of sc.shots) { const a = s.fn ? null : camP(s.from || prev, prev), b = s.fn ? null : camP(s.to || a, a); shots.push({ t0: t, t1: t + s.d, a, b, fn: s.fn, cut: !!(s.cut || (s.from && shots.length)), ease: s.ease || 'io' }); t += s.d; if (b) prev = b; }
    C = { sc, t: 0, T: t, shots, onEnd, caps: (sc.caps || []).map(c => Object.assign({ st: 0 }, c)), ev: (sc.ev || []).map(e => Object.assign({ done: false }, e)),
      saved: { dist: cam.dist, pitch: cam.pitch, yaw: cam.yaw, dist0: cam.dist0, pitch0: cam.pitch0 }, night0: HK.R.nightTarget || 0, inp: HK.input.enabled, blk: -1 };
    CINE.on = true; cineUI(); el.classList.add('on'); requestAnimationFrame(() => el.classList.add('in'));
    { const bk = el.querySelector('.blk'); bk.style.transition = 'none'; bk.classList.add('on'); void bk.offsetWidth; bk.style.transition = ''; C.blk = 1; }   // mở màn từ tối: đổi trời / đêm sau màn đen
    document.body.classList.add('hkcine'); el.querySelector('.cap').classList.remove('on');
    HK.input.enabled = false; if (HK.input.keys) HK.input.keys.clear();
    if (g) { g.moveTo = null; g.path = []; g.target = null; g.talkTo = null; g.pending = null; g.queued = null; g.chase = false; if (h) { h.busyUntil = HK.now + 1e9; if (h.model && !sc.keepPose) h.model.play('idle', true); } }
    if (sc.night != null && HK.R.setNight) { HK.R.setNight(sc.night); HK.R.night = sc.night; }
    // trời quang suốt thước phim (sương / mưa che mất cảnh), hết phim trả lại thời tiết; sc.weather = true để giữ thời tiết đang có
    const wx = HK.WX; C.wx0 = wx ? { k: wx.holdK, to: wx.holdTo } : null; if (wx && wx.hold && !sc.weather) try { wx.hold('quang', t + 20000, true); } catch (e) {}
    if (sc.music && HK.audio) { HK.audio.lock = sc.music; HK.audio.setTheme(sc.music); }
    if (sc.start) try { sc.start(); } catch (e) { console.warn(e); }
  };
  function capShow(c) { const cp = el.querySelector('.cap'); el.querySelector('.ct').textContent = c.t || ''; el.querySelector('.cs').textContent = c.s || ''; el.querySelector('.orn').style.display = c.t ? '' : 'none';
    cp.classList.remove('on'); void cp.offsetWidth; cp.classList.add('on');
    if (c.say !== false && CINE.canSay()) { const sx = c.say === 'F' || c.say === 'M' ? c.say : CINE.VOICE; if (c.t) narSay(c.t, sx, c); if (c.s) narSay(c.s, sx, c); } }
  function camAt(t) {
    const S = C.shots; let s = S[S.length - 1]; for (const x of S) if (t < x.t1) { s = x; break; }
    const k = clamp((t - s.t0) / (s.t1 - s.t0), 0, 1), e = s.ease === 'lin' ? k : s.ease === 'out' ? 1 - Math.pow(1 - k, 3) : s.ease === 'in' ? k * k * k : ease(k);
    if (s.fn) return s.fn(k, t - s.t0);
    const a = s.a, b = s.b, L = (u, v) => u + (v - u) * e;
    let yaw = b.yaw - a.yaw; yaw = Math.atan2(Math.sin(yaw), Math.cos(yaw));
    const p = { x: L(a.x, b.x), z: L(a.z, b.z), dist: L(a.dist, b.dist), pitch: L(a.pitch, b.pitch), yaw: a.yaw + yaw * e };
    p.y = a.y != null && b.y != null ? L(a.y, b.y) : (a.y != null ? a.y : HK.world.height(p.x, p.z));
    return p;
  }
  function cineStep(dt) {
    const c = C;
    // cuối phim: còn câu chưa hiện / đang đọc thì giữ khung hình (tối đa 9 giây) cho đọc xong
    const busy = NAR.cur || NAR.q.length || c.caps.some(o => o.st === 0 || o.spk);
    if (c.t + dt >= c.T - 450 && busy && (c.hold || 0) < 9000) { c.hold = (c.hold || 0) + dt; c.t = Math.max(c.t, c.T - 450); } else c.t += dt;
    const t = c.t;
    // chuyển cảnh: tối màn ngắn quanh lúc cắt
    let blk = t > c.T - 360 || t < 480; for (const s of c.shots) if (s.cut && t > s.t0 - 330 && t < s.t0 + 140) blk = true;
    if (blk !== (c.blk === 1)) { c.blk = blk ? 1 : 0; el.querySelector('.blk').classList.toggle('on', blk); }
    // chữ dẫn truyện: câu sau chờ câu trước đọc xong; câu đang đọc thì chưa ẩn
    for (const cp of c.caps) {
      if (cp.st === 0 && t >= cp.at && !c.caps.some(o => o !== cp && o.spk)) { cp.st = 1; cp.t0 = t; for (const o of c.caps) if (o.st === 1 && o !== cp) o.st = 2; capShow(cp); }
      else if (cp.st === 1 && t >= cp.t0 + (cp.d || 4000) && !cp.spk) { cp.st = 2; if (!c.caps.some(o => o.st === 1 && o !== cp)) el.querySelector('.cap').classList.remove('on'); }
    }
    for (const e of c.ev) if (!e.done && t >= e.at) { e.done = true; try { e.fn(); } catch (er) { console.warn(er); } }
    if (c.sc.tick) try { c.sc.tick(t, dt); } catch (er) { console.warn(er); }
    const g = GM(); if (g && g.hero) g.hero.busyUntil = HK.now + 1e9;
    if (t >= c.T) CINE.end(false);
  }
  CINE.skip = () => { if (C) CINE.end(true); };
  CINE.seek = ms => { if (C) C.t = ms; return !!C; };   // kiểm thử: nhảy tới thời điểm
  CINE.state = () => C ? { t: Math.round(C.t), T: C.T } : null;
  CINE.end = function (skip) {
    const c = C; if (!c) return; C = null; CINE.on = false;
    if (skip) for (const e of c.ev) if (!e.done && e.must) { e.done = true; try { e.fn(); } catch (er) { console.warn(er); } }
    if (c.sc.end) try { c.sc.end(skip); } catch (er) { console.warn(er); }
    const cam = HK.cam; cam.dist = c.saved.dist; cam.pitch = c.saved.pitch; cam.yaw = c.saved.yaw; if (c.saved.dist0 != null) { cam.dist0 = c.saved.dist0; cam.pitch0 = c.saved.pitch0; }
    el.classList.remove('in'); el.querySelector('.cap').classList.remove('on'); const bk = el.querySelector('.blk'); bk.classList.add('on'); setTimeout(() => { if (!C) bk.classList.remove('on'); }, 280);
    setTimeout(() => { if (!C) el.classList.remove('on'); }, 900);
    document.body.classList.remove('hkcine'); HK.input.enabled = c.inp !== false;
    const g = GM(); if (g && g.hero) { g.hero.busyUntil = 0; const cm = g.hero.model; if (cm && cm.cur && cm.cur.k === 'sit') release(cm); }
    if (c.sc.night != null && !c.sc.keepNight && HK.R.setNight) { const n0 = c.night0; if (c.sc.nightBack) setTimeout(() => { if (!CINE.on) HK.R.setNight(n0); }, c.sc.nightBack); else { HK.R.setNight(n0); HK.R.night = n0; } }
    if (HK.WX && c.wx0) { HK.WX.holdK = c.wx0.k; HK.WX.holdTo = c.wx0.to; }
    if (HK.audio && HK.audio.lock) { HK.audio.lock = null; if (HK.audio._after) HK.audio.setTheme(HK.audio._after); }
    narStop(); try { if (HK.audio && HK.audio.hush) HK.audio.hush(); } catch (e) {}
    if (c.onEnd) try { c.onEnd(skip); } catch (er) { console.warn(er); }
  };
  addEventListener('keydown', e => { if (C && (e.code === 'Escape' || e.code === 'Enter') && !e.repeat) { e.preventDefault(); CINE.skip(); } }, true);

  // ---- cảnh chung: lia quanh vật nhiệm vụ (dùng cho các chương trước) ----
  CINE.around = function (p, o) {
    o = o || {}; const g = GM(), h = g && g.hero ? g.hero : p, mx = (p.x + h.x) / 2, mz = (p.z + h.z) / 2, Lines = o.lines || [];
    // bản 201: giãn nhịp cho lời dẫn (mỗi câu ~6,5 giây), vòng sáng nhỏ và ít hơn
    const caps = [{ at: 800, d: 5600, t: o.title || '', s: Lines[0] || '', say: o.say }];
    if (Lines[1]) caps.push({ at: 7600, d: 5400, s: Lines[1], say: o.say });
    if (Lines[2]) caps.push({ at: 14000, d: 5600, s: Lines[2], say: o.say });
    const T = Lines[2] ? 20500 : Lines[1] ? 14000 : 7600;
    const W = HK.world, y = W.height(p.x, p.z) + (p.h || 200) * 0.5;
    return {
      music: o.music || 'sutich', night: o.night,
      shots: [
        { d: 7000, from: { x: p.x, z: p.z + 420, dist: 3000, pitch: 0.86, yaw: -0.1 }, to: { x: p.x, z: p.z + 60, dist: 1700, pitch: 0.64, yaw: 0.02 } },
        { d: 6600, from: { x: mx, z: mz, dist: 980, pitch: 0.44, yaw: 0.14 }, to: { x: mx, z: mz, dist: 760, pitch: 0.4, yaw: -0.06 } },
        { d: Math.max(1000, T - 13600), from: { x: p.x, z: p.z, dist: 1500, pitch: 0.6, yaw: -0.04 }, to: { x: p.x, z: p.z - 500, dist: 3800, pitch: 0.84, yaw: 0.06 }, ease: 'io' }
      ].slice(0, T > 14000 ? 3 : T > 7600 ? 2 : 1),
      caps,
      ev: [{ at: 1800, fn: () => { for (let i = 0; i < 2; i++) HK.later(() => HK.fx.ring(p.x, p.z, { r: 300 + i * 160, dur: 1500, color: 0xffe2a0, color2: 0xc0281c, grow: 0.4 }), i * 300); HK.fx.embers(p.x, y, p.z, { n: 36, r0: 120, up1: 0.5 }); } },
        { at: 7700, fn: () => { HK.fx.flash && HK.fx.flash(p.x, y, p.z, { size: 420, dur: 600 }); } }]
    };
  };
  CINE.Q = {
    q6: { title: 'Mảnh trống đồng thứ nhất', lines: ['Tiếng trống đồng vang khắp Văn Lang, hồn làng thức dậy.', 'Mặt trống in hình chim Lạc, nhà sàn, người giã gạo, thuyền đua.', 'Mảnh trống đầu tiên đã về. Còn nhiều mảnh nằm rải trên đất nước.'] },
    q14: { title: 'Nỏ Thần trở lại', lines: ['Lẫy móng Thần Kim Quy khớp vào giá nỏ.', 'Một phát nỏ bắn ra, trăm mũi tên đồng cùng bay.', 'Loa Thành chín vòng xoáy ốc đứng vững giữa đất Âu Lạc.'] },
    q23: { title: 'Hồi trống Mê Linh', lines: ['Hồi trống đồng vang lên trước trướng chỉ huy.', 'Năm 40, Hai Nữ Tướng phất cờ khởi nghĩa ở Hát Môn.', 'Sáu mươi lăm thành Lĩnh Nam cùng đứng dậy theo tiếng trống.'] },
    q37: { title: 'Hồi trống Dạ Trạch', lines: ['Tiếng trống lan khắp đầm lầy mênh mông.', 'Triệu Tướng Quân đóng quân giữa bãi Dạ Trạch, ngày ẩn đêm ra đánh giặc.', 'Dân gian tôn ngài là Dạ Trạch Vương.'] },
    q50: { title: 'Hồi trống Bạch Đằng', lines: ['Nước triều lên. Trống trận nổi khắp hai bờ sông.', 'Năm 938, Ngô Tướng Quân cho đóng cọc gỗ đầu bịt sắt dưới lòng sông Bạch Đằng.', 'Chờ nước rút, cọc nhô lên, thuyền giặc vỡ tan.'] },
    q65: { title: 'Nước Đại Cồ Việt', lines: ['Kinh đô Hoa Lư giữa núi đá vôi trùng điệp.', 'Năm 968, Đinh Vương lên ngôi hoàng đế, đặt tên nước là Đại Cồ Việt.', 'Non sông thu về một mối sau loạn mười hai sứ quân.'] },
    q78: { title: 'Nam quốc sơn hà', lines: ['Trang sách đặt lên án thờ trong đền bên sông.', 'Bài thơ Nam quốc sơn hà vang lên giữa đêm, quân ta nức lòng.', 'Sông núi nước Nam, vua Nam ở. Rành rành định phận tại sách trời.'] },
    q84: { title: 'Hịch tướng sĩ', lines: ['Tờ hịch dán trước sân Đại Bản Doanh Vạn Kiếp.', 'Trần Tướng Quân viết: "Ta thường tới bữa quên ăn, nửa đêm vỗ gối…"', 'Tướng sĩ đọc xong, ai nấy đều xin đánh giặc.'] },
    q105: { title: 'Hội thề Lũng Nhai', lines: ['Năm 1416, giữa rừng Lũng Nhai.', 'Lê Vương cùng mười tám người bạn chí thiết thề sống chết có nhau.', 'Ngọn lửa khởi nghĩa Lam Sơn bắt đầu cháy từ đó.'] }
  };
  // ---- Thăng Long (q78, bản 201): đêm sông Như Nguyệt — bờ sông có lửa canh, phòng tuyến, đền Hai Vị Thần, trang Thiên Thư sáng lên ----
  CINE.reg.q78 = () => {
    const W = HK.world, D = W.dbg || {}, P2 = D.P2, g = GM(); if (!P2 || !D.thanglong || !g) return null;
    const den = g.npcs.find(n => n.id === 'dentruong') || P2.DEN2, P = { x: den.x, z: den.z }, NN = P2.NN, BN = P2.BENNN;
    const M = { x: (P.x + P2.DEN2.x) / 2, z: (P.z + P2.DEN2.z) / 2 };   // giữa đền và án thờ: thấy trọn mái đền và người dâng sách
    const dry = (x, z) => { for (let k = 0; k < 40 && D.inWater && D.inWater(x, z); k++) z -= 60; return { x, z }; };
    const fires = [[-900, -380], [-80, -460], [800, -640], [1600, -900]].map(([dx, dz]) => dry(BN.x + dx, BN.z + dz))
      .concat([[-300, 420], [460, 360], [-560, -220], [700, -520]].map(([dx, dz]) => ({ x: NN.x + dx, z: NN.z + dz })));
    const Y = (x, z, h) => W.height(x, z) + (h || 0), fx = HK.fx, rnd = (a, b) => a + Math.random() * (b - a);
    let acc = 0, lt = 0, li = 0;
    return {
      music: 'sutich', night: 1,
      tick(t, dt) {
        acc += dt; lt += dt;
        if (acc > 240) {
          acc = 0;
          for (const f of fires) fx.embers(f.x + rnd(-14, 14), Y(f.x, f.z, 16), f.z, { n: 3, r0: 22, size: 22, up0: 0.1, up1: 0.28, life: 1100, color: 0xffb050, color2: 0xd03010, force: true });   // lửa canh
          fx.embers(P.x - 40 + rnd(-8, 8), Y(P.x, P.z, 95), P.z - 30, { n: 1, r0: 8, size: 30, up0: 0.04, up1: 0.1, life: 2600, color: 0xd8cfc0, color2: 0x6a625a, force: true });   // khói hương trước án
          if (Math.random() < 0.45 && fx.glitter) fx.glitter(P.x + rnd(-700, 700), Y(P.x, P.z, rnd(50, 160)), P.z + rnd(-300, 700), { n: 2, color: 0xe6ff9a, size: 18, life: 1700, r0: 40, force: true });   // đom đóm
        }
        if (lt > 1400 && fx.light) { lt = 0; li++; const f = li % 2 ? P : fires[(li >> 1) % fires.length]; fx.light(f.x, Y(f.x, f.z, f === P ? 160 : 90), f.z, f === P ? 0xffc070 : 0xff9040, f === P ? 1.6 : 1.3, 2600, 950); }
      },
      shots: [
        { d: 7600, from: { x: BN.x - 900, z: BN.z + 700, dist: 4400, pitch: 0.74, yaw: -0.05 }, to: { x: BN.x + 300, z: BN.z + 150, dist: 3700, pitch: 0.66, yaw: 0.03 }, ease: 'lin' },
        { d: 7400, from: { x: NN.x + 420, z: NN.z - 120, dist: 2500, pitch: 0.56, yaw: 0.08 }, to: { x: NN.x - 260, z: NN.z - 640, dist: 2200, pitch: 0.52, yaw: -0.04 } },
        { d: 8200, from: { x: M.x - 140, z: M.z + 220, dist: 1500, pitch: 0.46, yaw: -0.1 }, to: { x: M.x + 60, z: M.z + 130, dist: 1260, pitch: 0.44, yaw: 0.06 } },
        { d: 10600, from: { x: M.x, z: M.z + 120, dist: 1500, pitch: 0.5, yaw: 0.02 }, to: { x: (P.x + NN.x) / 2 - 500, z: P.z + 1900, dist: 5200, pitch: 0.82, yaw: -0.02 }, ease: 'io' }
      ],
      caps: [
        { at: 900, d: 6000, t: 'Sông Như Nguyệt · năm 1077', s: 'Giặc đã xin giảng hòa. Thuyền chiến lặng lẽ rút về phương Bắc.' },
        { at: 8100, d: 6000, s: 'Trên phòng tuyến, lửa canh của quân Đại Việt vẫn cháy suốt đêm.' },
        { at: 15300, d: 6800, s: 'Trong đền Hai Vị Thần bên sông, trang Thiên Thư được đặt lên án thờ.' },
        { at: 23200, d: 5200, t: 'Nam quốc sơn hà', s: 'Sông núi nước Nam, vua Nam ở. Rành rành định phận tại sách trời.' },
        { at: 29200, d: 4400, s: 'Lời thơ năm ấy còn vang mãi cùng non sông.' }
      ],
      ev: [
        { at: 16600, fn: () => { const y = Y(P.x, P.z, 120); fx.flash && fx.flash(P.x, y, P.z, { size: 300, dur: 700 }); fx.glitter && fx.glitter(P.x, y, P.z, { n: 18, color: 0xffe8a0, r0: 50, up0: 0.1, up1: 0.35, life: 1800, size: 30, force: true }); fx.light && fx.light(P.x, y + 40, P.z, 0xffe0a0, 2.4, 5200, 1200); } },
        { at: 23000, fn: () => { fx.pillar && fx.pillar(P.x, P.z, { kind: 'holy', r: 70, h: 720, dur: 6500, color: 0xffe2a0, color2: 0xd08a20 }); fx.embers(P.x, Y(P.x, P.z, 60), P.z, { n: 30, r0: 90, up1: 0.6, color: 0xffe2a0, color2: 0xd08a20, life: 2200, force: true }); } }
      ]
    };
  };
  CINE.forQuest = function (q) {
    if (!q || HK.CFG.cine === false) return null;
    if (CINE.reg[q.id]) { try { return CINE.reg[q.id](q); } catch (e) { console.warn(e); return null; } }
    const def = CINE.Q[q.id]; if (!def) return null;
    const g = GM(); if (!g) return null;
    const p = g.npcs.find(n => n.id === (def.focus || q.glow || q.to)) || (q.id === 'q6' && HK.world.drumPos ? Object.assign({ h: 220 }, HK.world.drumPos) : null) || g.hero;
    return CINE.around(p, def);
  };

  // ---- chiếu thử (Thẻ GM · công cụ thử của chủ game): không tính là đã xem, xong thì trả lại cảnh vật như cũ ----
  CINE.NAME = { q126: 'Chùa Cầu dựng xong', q130: 'Khai chợ Hội An', q134: 'Thuyền buôn vào cửa sông', q137: 'Đêm hội hoa đăng' };
  CINE.list = function () {
    const ids = new Set(Object.keys(CINE.Q).concat(Object.keys(CINE.reg))), L = [];
    (HK.QUESTS || []).forEach((q, i) => {
      if (!ids.has(q.id)) return; const map = q.map || 'vanlang', M = HK.MAPS[map] || {}, c = /Chương\s*(\d+)/.exec(M.chapter || '');
      L.push({ id: q.id, i, map, ch: c ? +c[1] : 0, mapName: M.name || map, title: (CINE.Q[q.id] && CINE.Q[q.id].title) || CINE.NAME[q.id] || q.name });
    });
    return L;
  };
  CINE.test = function (id) {
    const g = GM(), q = (HK.QUESTS || []).find(x => x.id === id), W = HK.world, R = HK.R;
    if (!g || !g.started || !g.hero || !q || C) return false;
    const h = g.hero, def = CINE.Q[id], to = g.npcs.find(n => n.id === q.to) || g.npcs.find(n => n.id === q.glow);
    // đứng cạnh vật / người nhiệm vụ như lúc làm thật
    if (to && hyp(to.x - h.x, to.z - h.z) > 420) {
      let sp = W.standNear ? W.standNear(to.x, to.z, to.x, to.z + 400) : null;
      if (!sp) for (let k = 0; k < 12 && !sp; k++) { const a = k * Math.PI / 6, x = to.x + Math.sin(a) * 230, z = to.z + Math.cos(a) * 230; if (!W.blocked || !W.blocked(x, z)) sp = { x, z }; }
      if (sp) { h.x = sp.x; h.z = sp.z; }
    }
    if (to) { h.theta = Math.atan2(to.x - h.x, to.z - h.z); if (h.model && h.model.face) h.model.face(h.theta); }
    g.moveTo = null; g.path = []; g.target = null; g.talkTo = null; g.pending = null;
    const st = W.dbg && W.dbg.stage ? W.dbg.stage() : null, wx = HK.WX;
    const snap = { night: R.nightTarget || 0, force: st && st.force ? Object.assign({}, st.force) : null, uF: st && st.lan ? st.lan.uniforms.uF.value : null, wx: wx ? { k: wx.holdK, to: wx.holdTo } : null };
    let sc = null;
    try { if (CINE.reg[id]) sc = CINE.reg[id](q); } catch (e) { console.warn(e); }
    if (!sc && def) { const p = g.npcs.find(n => n.id === (def.focus || q.glow || q.to)) || (id === 'q6' && W.drumPos ? Object.assign({ h: 220 }, W.drumPos) : null) || h; sc = CINE.around(p, def); }
    if (!sc) return false;
    const it = CINE.list().find(x => x.id === id);
    CINE.play(sc, () => {
      try {
        if (st && snap.force) { for (const k in st.force) delete st.force[k]; Object.assign(st.force, snap.force); st.t = 0; }
        if (st && st.lan && snap.uF != null) st.lan.uniforms.uF.value = snap.uF;
        if (wx && snap.wx) { wx.holdK = snap.wx.k; wx.holdTo = snap.wx.to; }
        if (R.setNight) R.setNight(snap.night);
      } catch (e) { console.warn(e); }
      if (HK.hud && HK.hud.toast) HK.hud.toast('Chiếu thử xong: ' + (it ? it.title : id), 2400);
    });
    return true;
  };
  // chiếu thử ở bản đồ khác: Thẻ GM ghi hk.cineTest rồi lên đường; vào bản đồ xong thì chiếu
  function cinePending() {
    let id = null; try { id = sessionStorage.getItem('hk.cineTest'); } catch (e) {}
    if (!id) return; const t0 = Date.now();
    const iv = setInterval(() => {
      const g = GM(); if (Date.now() - t0 > 90000) { clearInterval(iv); try { sessionStorage.removeItem('hk.cineTest'); } catch (e) {} return; }
      if (!g || !g.started || !g.hero || C) return;
      clearInterval(iv); try { sessionStorage.removeItem('hk.cineTest'); } catch (e) {}
      // vừa tải lại trang: trình duyệt chặn nhạc và giọng đọc tới lần chạm đầu → hiện nút chạm để chiếu
      const it = CINE.list().find(x => x.id === id);
      setTimeout(() => cineTap(it ? it.title : 'Thước phim', () => { if (!CINE.test(id) && HK.hud && HK.hud.toast) HK.hud.toast('Không chiếu được thước phim ' + id); }), 1200);
    }, 500);
  }
  function cineTap(title, go) {
    const old = document.getElementById('cineTap'); if (old) old.remove();
    const d = HK.mk('div'); d.id = 'cineTap'; d.setAttribute('role', 'button'); d.tabIndex = 0;
    d.innerHTML = '<div class="bx"><div class="pl"><svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z" fill="#ffe2a0"/></svg></div><b></b><span>Chạm để chiếu thước phim (có nhạc và lời dẫn)</span></div>';
    d.querySelector('b').textContent = title;
    let done = false;
    const fire = e => { if (done) return; done = true; if (e) { e.preventDefault(); e.stopPropagation(); } d.remove(); try { if (HK.audio && HK.audio.unlock) HK.audio.unlock(); } catch (er) {} go(); };
    d.addEventListener('pointerdown', e => e.stopPropagation());
    d.addEventListener('click', fire); d.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') fire(e); });
    document.body.appendChild(d); try { d.focus(); } catch (e) {}
  }
  CINE.tap = cineTap;

  // ---------------- móc vào game ----------------
  // 1) lời kết nhiệm vụ: nhiệm vụ hành động chưa đủ lần thì làm hành động; có thước phim thì chiếu trước
  function hookDialog() {
    const H = HK.hud; if (!H || H._actHook) return; H._actHook = true;
    const d0 = H.dialog;
    H.dialog = function (lines, onDone) {
      const q = curQ(), g = GM();
      if (q && lines && lines === q.done && g && g.started) {
        const d = ACT.defOf(q), s = SAVE();
        if (d && s && s.q.st === 'go' && ACT.ok !== q.id && (s.q.c | 0) < d.n) {
          if (g) g.dlgFocus = null;
          const S = ACT.state(); if (S && !ACT.chan) { const h = g.hero; if (hyp(S.o.x - h.x, S.o.z - h.z) <= S.d.reach + 60) start(S); else ACT.press(); }
          return;
        }
        if (!CINE.seen[q.id]) { const sc = CINE.forQuest(q); if (sc) { CINE.seen[q.id] = 1; const self = this; CINE.play(sc, () => d0.call(self, lines, onDone)); return; } }
      }
      return d0.call(this, lines, onDone);
    };
  }
  // 2) mỗi khung hình (trước khi vẽ): chạy hành động + điều khiển camera của thước phim
  function hookCam() {
    const R = HK.R; if (!R || R._cineHook) return; R._cineHook = true;
    const uc = R.updateCamera;
    R.updateCamera = function (dt, x, y, z) {
      try { ACT.tick(); } catch (e) { console.warn(e); }
      if (C) {
        try { cineStep(dt); } catch (e) { console.warn(e); CINE.end(true); }
        if (C) { const p = camAt(C.t), cam = HK.cam; cam.tx = p.x; cam.ty = p.y; cam.tz = p.z; cam.dist = p.dist; cam.pitch = p.pitch; cam.yaw = p.yaw; return uc.call(this, dt, p.x, p.y, p.z); }
      }
      return uc.call(this, dt, x, y, z);
    };
  }
  const boot = () => { hookDialog(); hookCam(); cinePending(); };
  if (document.readyState === 'complete') setTimeout(boot, 0); else addEventListener('load', () => setTimeout(boot, 0));
})(window.HK);
