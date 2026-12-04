/* =====================================================================
   game.js — ghép bộ khung + dữ liệu thành trò chơi:
   đăng nhập / chọn / tạo nhân vật (xem trước 3D), vào bản đồ, vòng lặp
   (đi lại, tự đánh, quái AI, hồi sinh), nhiệm vụ, NPC, cài đặt, lưu.
   ===================================================================== */
(function (HK) {
  'use strict';
  const $ = HK.$, CFG = HK.CFG, SK = HK.skills, WD = HK.world, HUD = HK.hud;
  const G = HK.game = { mobs: [], npcs: [], cds: {}, buffs: {}, target: null, moveTo: null, path: [], started: false, bots: [] };
  G.dbg = { save: () => S, interact: id => interact(G.npcs.find(n => n.id === id)), use: id => useSkill(id, true), travel: (m, e) => travel(m, e), setQ: (i, st) => { S.q = { i, st: st || 'new', c: 0 }; save(); } };   // để kiểm thử từ bảng điều khiển
  let ACC = HK.ls.json('hk.acc', {}), ACCOUNT = null, CHAR = null, S = null, SAVE_ID = null;
  let M = HK.MAPS.vanlang;   // bản đồ đang chơi (chương 2: nhiều bản đồ — Làng Văn Lang, Thành Cổ Loa…)
  G.map = () => M;
  const qMap = q => (q && q.map) || 'vanlang';
  const FAC_ORDER = HK.FAC_ORDER;
  // nhân vật bản cũ (Tây Sơn 2 hệ) -> môn phái mới
  const migrateAll = () => { let ch = false; for (const u in ACC) { if (ACC[u] && Object.isFrozen(ACC[u]) || (ACC[u] && ACC[u].chars && ACC[u].chars.some(c => Object.isFrozen(c)))) ACC[u] = JSON.parse(JSON.stringify(ACC[u])); for (const c of (ACC[u].chars || [])) if (HK.FAC_MIGRATE(c)) ch = true; } if (ch) saveAcc(); };
  const hashPw = s => { let h = 2166136261; for (const ch of 'hkdv:' + s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return (h >>> 0).toString(36); };
  const charKey = (acc, name) => 'hk.c.' + acc + '.' + name;
  function saveAcc() { HK.ls.set('hk.acc', JSON.stringify(ACC)); HK.ls.set('hk.accT', String(Date.now())); HK.net.mark(); }
  function save() {
    if (!SAVE_ID || !S) return; S._t = Date.now(); HK.ls.set(SAVE_ID, JSON.stringify(S));
    const c = ACC[ACCOUNT] && ACC[ACCOUNT].chars.find(c => c.name === CHAR.name); if (c && c.lv !== S.lv) { c.lv = S.lv; saveAcc(); }
    HK.net.mark();
  }

  // ======================= KHỞI ĐỘNG =======================
  HK.art.init();
  HK.R.init($('view'));
  HK.input.init(HK.R.renderer.domElement, $('joy'));
  HK.input.enabled = false;
  document.body.classList.toggle('touch', HK.MOBILE);
  HK.R.startGfx();
  // camera cố định góc chéo như VLTK2 (chỉ phóng to / thu nhỏ)
  Object.assign(HK.cam, { fixed: true, yaw: 0, pitch: 0.66, dist: HK.clamp(CFG.cam || 1800, 900, 2800), min: 900, max: 2800 });
  // màn dọc (điện thoại): mở rộng góc nhìn để chiều ngang không quá hẹp
  const fitFov = () => { const a = innerWidth / innerHeight; HK.cam.fov0 = a < 1 ? HK.clamp(30 / Math.pow(a, 0.55), 30, 52) : 30; HK.R.setK(1); };   // ống kính gốc; khi vào làng R.updateCamera thu hẹp theo HK.cam.K
  fitFov(); HK.on('resize', fitFov);
  const VL = HK.VL;
  // hiệu ứng .3e: bộ chung tải ngay, bộ của từng phái chỉ tải khi có người dùng phái đó
  const fxLoad = {};
  const fxOne = (t, f) => fxLoad[t] || (fxLoad[t] = VL.fxReady(t, f).catch(e => { console.warn(e); delete fxLoad[t]; }));
  const fxP = fxOne('g', 'fx3e.json');
  // bộ hiệu ứng Nguyệt Ảnh của phái (data/na_fx.js): nạp kèm; khi đã nạp, .3e VLTK2 cũ của phái đó tạm tắt
  const naRoute = {};
  for (const fac in HK.FACTIONS) { const N = HK.NAFX && HK.NAFX[fac]; if (N) for (const t in (HK.FACTIONS[fac].fx || {})) naRoute[t] = N.tag; }
  VL.muted = () => false;   // bản 9.13: kết hợp 3e Võ Lâm 2 + Nguyệt Ảnh (không tắt lớp gốc)
  const fxFac = fac => { const F = HK.FACTIONS[fac], N = HK.NAFX && HK.NAFX[fac];
    return Promise.all([fxP, ...Object.entries((F && F.fx) || {}).map(([t, f]) => fxOne(t, f)), ...(N && CFG.naFx !== false ? [fxOne(N.tag, N.tag + '.json')] : [])]); };
  // tạo nhân vật VLTK2 theo phái / lưu phái / giới tính (lỗi tải thì dùng nhân vật dựng bằng code)
  // look: bộ trang phục đang mặc (mã tệp assets/outfit/<look>.json, bản 106: theo áo đang mang), mặc định bộ của phái
  // lite = true: luôn dùng bản nhẹ (hào kiệt đi theo, người chơi khác); mặc định xin bản cao của trang phục khi Đồ họa = Cao (bản 343)
  async function makeHero(fac, lp, sex, look, lite) {
    const F = HK.FACTIONS[fac], r = F.routes[lp]; fxFac(fac); sex = String(sex || 'M')[0] === 'F' ? 'F' : 'M';
    const of = OUTFIT_CODE[look] ? look : fac;
    try { const m = await VL.actor(F.body[sex] || 'body0', r.vl, { outfit: CFG.outfit !== false && F.body[sex] ? { fac: of, sex, hi: !lite } : null, weapon: F.wmodel });
      if (HK.NH && typeof look === 'string' && look.indexOf('#') > 0) await HK.NH.dress(m, look, sex, of);   // bản 241: nón · áo · quần · vũ khí hiện trên người (data/ngoai_hinh.js)
      return m; }
    catch (e) { console.warn(e); HK.diag && HK.diag('Không tải được mô hình VLTK2, dùng nhân vật tạm: ' + e.message); const sx = String(sex)[0] === 'F' ? 'F' : 'M'; return new HK.Humanoid({ sex: sx, weapon: r.weapon, pal: F.pal[sx] }); }
  }
  const curName = m => m && m.cur ? (m.cur.name || m.cur) : '';

  // ======================= MÀN HÌNH XEM TRƯỚC 3D =======================
  const PRE = { g: new THREE.Group(), u: { x: 0, z: 0, theta: 0, model: null }, key: '', t: 0, i: 0 };
  (function buildPreview() {
    const sc = HK.R.scene;
    sc.background = new THREE.Color(0x160907); sc.fog.color.set(0x160907); sc.fog.near = 900; sc.fog.far = 2600; HK.R.sky.visible = false;
    const tc = document.createElement('canvas'); tc.width = tc.height = 512; HK.drawDrum(tc.getContext('2d'), 512, 'rgba(232,186,100,.95)', ['#3a1a0e', '#1a0b07']);
    const tx = new THREE.CanvasTexture(tc); tx.encoding = THREE.sRGBEncoding;
    const disc = new THREE.Mesh(new THREE.CircleGeometry(230, 64), new THREE.MeshLambertMaterial({ map: tx })); disc.rotation.x = -Math.PI / 2; disc.receiveShadow = true; PRE.g.add(disc);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(232, 240, 26, 64, 1, true), HK.toon(0x8c6a3b)); rim.position.y = -13; PRE.g.add(rim);
    const key = new THREE.PointLight(0xffb070, 0.8, 1400); key.position.set(-220, 380, 260); PRE.g.add(key);
    PRE.disc = disc; sc.add(PRE.g);
  })();
  async function previewChar(fac, lp, sex) {
    const k = fac + lp + sex; if (PRE.key === k) return; PRE.key = k;
    const F = HK.FACTIONS[fac], r = F.routes[lp];
    const m = await makeHero(fac, lp, sex); await fxFac(fac);
    if (PRE.key !== k || G.started) return;
    if (PRE.u.model) PRE.u.model.remove();
    PRE.u.model = m; m.root.scale.setScalar(1.3);
    HK.R.scene.add(m.root); PRE.u.x = PRE.u.z = 0; PRE.u.theta = 0.35; m.face(0.35); m.yaw = m.wantYaw; PRE.t = 1200; PRE.i = 0; PRE.route = r;
  }
  function previewTick(dt) {
    if (HK.preHook) { let r; try { r = HK.preHook(dt, PRE); } catch (e) { console.warn('preHook', e); } if (r === 'skip') return; }   // bản 284: thước phim tạo / chọn nhân vật (engine/phim_tao_nv.js)
    const u = PRE.u; if (!u.model) return;
    PRE.t -= dt;
    if (PRE.t <= 0 && !SK.lunging(u)) {
      const ids = PRE.route.skills, id = ids[PRE.i++ % ids.length], s = SK.get(id);
      u.x = 0; u.z = 0; u.theta = 0.35; u.model.face(0.35);
      const d = SK.cast({ u, dmg: false, aspd: 1 }, id, s.kind === 'buff' ? null : { x: Math.sin(0.35) * 260, z: Math.cos(0.35) * 260, alive: false });
      PRE.t = (d || 800) + 1500;
    }
    if (!SK.lunging(u) && PRE.t < 1200) { u.x *= 0.9; u.z *= 0.9; }
    u.model.update(dt); u.model.root.position.set(u.x, 0, u.z);
    const narrow = innerWidth < 700, cam = HK.R.camera; HK.R.setK(1);   // màn chọn nhân vật: ống kính thường
    cam.position.set(Math.sin(HK.now * 0.00012) * 120 + 60, narrow ? 420 : 330, narrow ? 1500 : 1250); cam.lookAt(0, narrow ? 220 : 150, 0);
    const P = narrow ? 0 : Math.min(470, innerWidth * 0.36);
    if (P) cam.setViewOffset(innerWidth, innerHeight, P / 2, 0, innerWidth, innerHeight); else cam.clearViewOffset();
    HK.R.sun.position.set(-300, 900, 500); HK.R.sun.target.position.set(0, 0, 0);
  }

  // ======================= ĐĂNG NHẬP / CHỌN / TẠO =======================
  const showScr = id => { for (const s of ['loadScr', 'loginScr', 'selScr', 'crScr']) $(s).hidden = s !== id; $('introTitle').hidden = id === 'loadScr';
    if (!G.started && !G.daVao && HK.audio && HK.audio.setTheme) HK.audio.setTheme('dangnhap'); };   // bản 347: nhạc cổng làng / tải dữ liệu / tạo – chọn nhân vật
  function openLogin() { showScr('loginScr'); const last = HK.ls.get('hk.lastAcc', ''); $('lgU').value = last; setTimeout(() => (last ? $('lgP') : $('lgU')).focus(), 50); previewChar('xichquy', 'm', 'M'); }
  $('loginF').addEventListener('submit', e => {
    e.preventDefault();
    const u = $('lgU').value.trim().toLowerCase(), p = $('lgP').value;
    if (!/^[a-z0-9_]{3,20}$/.test(u)) { $('lgE').textContent = 'Tài khoản dài 3–20 ký tự, chỉ gồm chữ không dấu, số và dấu gạch dưới.'; return; }
    if (p.length < 3) { $('lgE').textContent = 'Mật khẩu cần ít nhất 3 ký tự.'; return; }
    if (ACC[u] && ACC[u].pw !== hashPw(p)) { $('lgE').textContent = 'Sai mật khẩu cho tài khoản này.'; return; }
    if (!ACC[u]) { ACC[u] = { pw: hashPw(p), chars: [] }; saveAcc(); }
    $('lgE').textContent = ''; ACCOUNT = u; HK.ls.set('hk.lastAcc', u); try { sessionStorage.setItem('hk.sess', u); } catch (_) {}
    openSelect();
  });
  let selIdx = 0;
  HK.preAPI = { PRE, makeHero, fxFac, chars: () => (ACCOUNT && ACC[ACCOUNT] ? ACC[ACCOUNT].chars : []), sel: () => selIdx };   // bản 284
  function openSelect() {
    migrateAll();
    const chars = ACC[ACCOUNT].chars; if (!chars.length) { openCreate(); return; }
    showScr('selScr'); $('selAcc').textContent = 'Tài khoản ' + ACCOUNT; $('selConfirm').innerHTML = ''; $('selE').textContent = '';
    selIdx = Math.min(selIdx, chars.length - 1);
    const box = $('slots'); box.innerHTML = '';
    chars.forEach((c, i) => {
      const F = HK.FACTIONS[c.fac], r = F && F.routes[c.lp];
      const b = HK.mk('button', 'slot'); b.type = 'button'; b.setAttribute('aria-pressed', i === selIdx);
      const lv = HK.mk('div', 'lv', String(c.lv || 1)), t = HK.mk('div'); t.append(HK.mk('b', '', c.name), HK.mk('span', '', (F ? F.name : '?') + ' · ' + (r ? r.name : '') + ' · ' + (HK.BODY_NAMES[String(c.sex || 'M')[0]] || 'Nam')));
      b.append(lv, t); b.onclick = () => { selIdx = i; openSelect(); }; b.ondblclick = () => enter(c);
      box.appendChild(b);
    });
    if (chars.length < 4) { const b = HK.mk('button', 'slot empty', '+ Tạo nhân vật mới'); b.type = 'button'; b.onclick = openCreate; box.appendChild(b); }
    const c = chars[selIdx]; if (c && HK.FACTIONS[c.fac]) previewChar(c.fac, c.lp, c.sex);
  }
  $('selGo').onclick = () => { const c = ACC[ACCOUNT].chars[selIdx]; if (c) enter(c); };
  $('selOut').onclick = () => { ACCOUNT = null; try { sessionStorage.removeItem('hk.sess'); } catch (_) {} openLogin(); };
  $('selDel').onclick = () => {
    const c = ACC[ACCOUNT].chars[selIdx]; if (!c) return; const box = $('selConfirm'); box.innerHTML = '';
    const d = HK.mk('div', 'confirm'); d.append(HK.mk('div', '', 'Xóa vĩnh viễn nhân vật ' + c.name + ' (cấp ' + (c.lv || 1) + ')? Không thể hoàn tác.'));
    const r = HK.mk('div', 'row'), y = HK.mk('button', 'btn pri', 'Xóa nhân vật'), n = HK.mk('button', 'btn ghost', 'Giữ lại'); y.type = n.type = 'button';
    y.onclick = () => { HK.ls.del(charKey(ACCOUNT, c.name)); ACC[ACCOUNT].chars.splice(selIdx, 1); selIdx = 0; saveAcc(); openSelect(); };
    n.onclick = () => box.innerHTML = ''; r.append(y, n); d.appendChild(r); box.appendChild(d);
  };
  HK.BODY_NAMES = { M: 'Nam', F: 'Nữ' };   // bản 9.9: chỉ còn nam tiêu chuẩn + nữ gợi cảm
  const CR = { sex: 'M', fac: 'xichquy', lp: 'm' };
  function openCreate() {
    showScr('crScr'); $('crE').textContent = ''; $('crBack').hidden = !ACC[ACCOUNT].chars.length;
    const fb = $('crFac'); fb.innerHTML = '';
    for (const f of FAC_ORDER) {
      const on = !!HK.FACTIONS[f.id], b = HK.mk('button', 'fac'); b.type = 'button'; b.disabled = !on; b.dataset.id = f.id; b.title = f.weapon + ' · ' + f.role;
      const fi = HK.art.facPaint(HK.mk('i', 'fi'), f.id); b.append(fi, f.name, HK.mk('small', '', on ? f.weapon : 'sắp mở'));
      b.onclick = () => { CR.fac = f.id; CR.lp = Object.keys(HK.FACTIONS[f.id].routes)[0]; fixSex(); drawRoutes(); };
      fb.appendChild(b);
    }
    fixSex(); drawRoutes(); setTimeout(() => $('crName').focus(), 50);
  }
  // phái chỉ nhận nam / chỉ nhận nữ: khóa nút kiểu hình không hợp lệ
  const sexOk = (F, v) => !F.sexes || F.sexes.includes(v[0]);
  function fixSex() { const F = HK.FACTIONS[CR.fac]; if (!sexOk(F, CR.sex)) CR.sex = ['M', 'F'].find(v => sexOk(F, v)); }
  function drawRoutes() {
    const F = HK.FACTIONS[CR.fac], box = $('crRoute'); box.innerHTML = '';
    document.querySelectorAll('#crFac .fac').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === CR.fac));
    for (const r of Object.values(F.routes)) {
      const b = HK.mk('button', 'route'); b.type = 'button'; b.setAttribute('aria-pressed', r.id === CR.lp);
      const ics = HK.mk('div', 'ics'); (r.passive ? [r.passive, ...r.skills] : r.skills).forEach(id => { const s = SK.get(id), im = HK.art.skPaint(HK.mk('i', 'ic'), s); im.title = s.name; im.setAttribute('role', 'img'); im.setAttribute('aria-label', s.name); ics.appendChild(im); });
      b.append(HK.mk('b', '', F.name), HK.mk('span', '', r.role), ics);
      b.onclick = () => { CR.lp = r.id; drawRoutes(); }; box.appendChild(b);
    }
    { const rr = F.routes[CR.lp]; $('crDesc').textContent = F.lore + (rr.passive ? ' Nhập môn: ' + SK.get(rr.passive).name + '.' : '') + ' Chiêu: ' + rr.skills.map(id => SK.get(id).name).join(', ') + '.'; }
    document.querySelectorAll('#crSex button').forEach(b => { b.setAttribute('aria-pressed', b.dataset.v === CR.sex); b.disabled = !sexOk(F, b.dataset.v); b.title = b.disabled ? F.name + (F.sexes[0] === 'F' ? ' chỉ nhận nữ đệ tử' : ' chỉ nhận nam đệ tử') : ''; });
    previewChar(CR.fac, CR.lp, CR.sex);
  }
  document.querySelectorAll('#crSex button').forEach(b => b.onclick = () => { if (b.disabled) return; CR.sex = b.dataset.v; drawRoutes(); });
  $('crBack').onclick = openSelect;
  $('crOk').onclick = () => {
    const name = $('crName').value.trim().replace(/\s+/g, ' ');
    if (!/^[\p{L}][\p{L}0-9 ]{1,13}$/u.test(name)) { $('crE').textContent = 'Tên dài 2–14 ký tự, bắt đầu bằng chữ cái, không dùng ký hiệu.'; return; }
    if (ACC[ACCOUNT].chars.some(c => c.name.toLowerCase() === name.toLowerCase())) { $('crE').textContent = 'Tài khoản này đã có nhân vật tên ' + name + '.'; return; }
    if (ACC[ACCOUNT].chars.length >= 4) { $('crE').textContent = 'Mỗi tài khoản có tối đa 4 nhân vật.'; return; }
    const c = { name, fac: CR.fac, lp: CR.lp, sex: CR.sex, lv: 1 };
    ACC[ACCOUNT].chars.push(c); selIdx = ACC[ACCOUNT].chars.length - 1; saveAcc(); enter(c);
  };

  // ======================= VÀO BẢN ĐỒ =======================
  const hero = G.hero = { x: 0, z: 0, theta: 0, model: null, rad: 30, busyUntil: 0, dead: false, lift: 0 };
  const MAPV = 3;   // đổi bản đồ thì tăng số này để mọi người về điểm xuất hiện
  let worldBuilt = false, jumpT = -1, jumpDir = null, autoFight = CFG.auto, lastHurt = -1e9, lastAct = 0;
  function enter(c) {
    if (HK.FAC_MIGRATE(c)) saveAcc();
    if (c.sex === 'M2' || c.sex === 'F2') { c.sex = c.sex[0]; saveAcc(); }   // bỏ kiểu hình khôi ngô / kiều nữ
    CHAR = c; SAVE_ID = charKey(ACCOUNT, c.name);
    S = Object.assign({ lv: 1, exp: 0, silver: 0, kills: 0, hp: null, q: { i: 0, st: 'new', c: 0 }, items: [], pos: null, map: 'vanlang' }, HK.ls.json(SAVE_ID, {}));
    if (!HK.MAPS[S.map]) S.map = 'vanlang';
    // phó bản / chiến trường (bản đồ khai `instance`): chỉ vào được bằng đường đi (travel); vào lại game sau khi văng / tải lại trang thì đưa ra ngoài
    { let go = null; try { go = sessionStorage.getItem('hk.go'); sessionStorage.removeItem('hk.go'); } catch (_) {}
      const IM = HK.MAPS[S.map]; G.kickedFrom = null;
      if (IM.instance && go !== c.name + '|' + S.map) {
        let o = null; try { o = typeof IM.instance === 'function' ? IM.instance(S) : IM.instance; } catch (e) { console.warn('instance', e); }
        o = o || {}; G.kickedFrom = IM.name;
        S.map = HK.MAPS[o.map] && !HK.MAPS[o.map].instance ? o.map : 'vanlang'; S.entry = o.entry || null; S.pos = null; save();
      } }
    M = HK.MAPS[S.map]; HK.net.mapId = S.map;
    if (!S.equip) { S.equip = { vk: genItem('vk', 1, 0, c.fac), ao: genItem('ao', 1, 0, c.fac), giay: genItem('giay', 1, 0, c.fac) }; S.bag = []; S.sk = {}; }
    if (!S.bag) S.bag = []; if (!S.sk) S.sk = {}; migrateGear();
    if (!S.rx) S.rx = { hp1: 20, mp1: 20, hp2: 3 };   // bản 239: túi thuốc khởi đầu
    showScr('loadScr'); $('loadT').textContent = 'Đang tải tài nguyên ' + M.name + '…'; $('loadI').style.width = '5%';
    const mobIds = M.mobs || Object.keys(HK.MOBDEF), mobDefs = mobIds.map(id => HK.MOBDEF[id]).filter(Boolean);
    const mobKeys = [...new Set(mobDefs.filter(d => d.model && !d.lazy).map(d => d.model))];   // lazy: quái nhiệm vụ phụ, tải khi cần
    const F = HK.FACTIONS[c.fac];
    const npcKeys = M.preload || ['npc/vn_gialang', 'npc/vn_banuoc', 'npc/vn_vosu'];   // NPC nhiệm vụ đầu; các NPC khác tải ngầm sau khi vào bản đồ
    const sprP = HK.SP.load().then(man => Promise.all([...Object.keys(man).map(k => VL.texReady('spr/' + k + '.webp')), ...(M.tex || []).map(t => VL.texReady(t))]));
    // quái hình người (Hắc Vân Hội…): nạp sẵn gói động tác + trang phục
    const humanJobs = mobDefs.filter(d => d.outfit).map(d => { const Fm = HK.FACTIONS[d.outfit]; return Fm ? VL.actor(Fm.body[d.sex || 'M'] || 'body0', Fm.routes.m.vl, { outfit: { fac: d.outfit, sex: d.sex || 'M' } }).catch(e => console.warn(e)) : null; }).filter(Boolean);
    const jobs = [fxFac(c.fac), sprP, makeHero(c.fac, c.lp, c.sex, heroLook()).then(m => { G.heroModel = m; G.heroLook = heroLook(); }), ...npcKeys.map(k => VL.loadModel(k)), ...mobKeys.map(k => VL.loadModel(k)), ...humanJobs];
    void F;
    VL.preload(jobs, k => $('loadI').style.width = Math.round(5 + k * 80) + '%')
      .then(() => { $('loadT').textContent = 'Đang dựng ' + M.name + '…'; return new Promise(r => setTimeout(r, 40)); })
      .then(buildWorld).catch(e => { console.error(e); HK.diag('Lỗi dựng bản đồ: ' + (e && e.message || e)); });
  }
  async function buildWorld() {
    const sc = HK.R.scene;
    // bỏ cảnh xem trước
    if (PRE.u.model) PRE.u.model.remove(); sc.remove(PRE.g); PRE.u.model = null; HK.R.camera.clearViewOffset();
    sc.background = null; HK.R.sky.visible = true; sc.fog.color.set(0xcfd9cf); sc.fog.near = 4000; sc.fog.far = HK.R.GFX.lv === 'thap' ? 9000 : 14000;
    VL.clear();
    HK.fx.list.slice().forEach(f => { if (f.obj) sc.remove(f.obj); }); HK.fx.list.length = 0; SK.missiles.length = 0; SK.lunges.length = 0;
    if (!worldBuilt) { await WD.load(M); worldBuilt = true; }
    $('loadI').style.width = '100%';
    const F = HK.FACTIONS[CHAR.fac], route = G.route = F.routes[CHAR.lp];
    hero.model = G.heroModel || await makeHero(CHAR.fac, CHAR.lp, CHAR.sex, heroLook()); hero.model.root.scale.setScalar(1); sc.add(hero.model.root);
    const ent = S.entry && WD.entries && WD.entries[S.entry]; if (S.entry) { S.entry = null; S.pos = null; }
    const sp = ent ? ent : S.pos && S.mapv === MAPV && !WD.blocked(S.pos.x, S.pos.z) && Math.hypot(S.pos.x - WD.spawn.x, S.pos.z - WD.spawn.z) < 9000 ? S.pos : WD.spawn; hero.x = sp.x; hero.z = sp.z; hero.theta = Math.PI; hero.model.face(Math.PI); hero.model.yaw = hero.model.wantYaw;
    if (S.hp == null) S.hp = stats().maxHp;
    if (S.mp == null) S.mp = stats().maxMp;
    HK.cam.tx = hero.x; HK.cam.ty = WD.height(hero.x, hero.z); HK.cam.tz = hero.z;
    G.skills = route.skills.map(SK.get); G.passive = route.passive ? SK.get(route.passive) : null;
    barLoad(); barApply();
    placeThayLang(); mergeFerries();
    try { if (HK.NPCVIS && HK.NPCVIS.late) HK.NPCVIS.late(WD); } catch (e) { console.warn('npcvis late', e); }   // bản 360: NPC + điểm nhiệm vụ thêm muộn cũng không bị che
    // NPC + trống đồng
    const addNpc = async n => { const m = await VL.actor(n.body, n.route); sc.add(m.root); m.face(HK.cam.yaw); m.yaw = m.wantYaw; const u = Object.assign({}, n, { model: m, lb: HUD.label('npc', n.name) }); u.lb.prepend(HK.mk('span', 'mk')); G.npcs.push(u); };
    for (const n of WD.npcs) if (n.q) await addNpc(n);
    G.folk = [];
    const addFolk = async f => { const m = await VL.actor(f.body); sc.add(m.root); m.face(f.face || 0); m.yaw = m.wantYaw; G.folk.push(Object.assign({}, f, { model: m, hx: f.x, hz: f.z, t: HK.rnd(1000, 5000), tx: null, rad: 25 })); };
    // NPC văn hoá + dân làng: tải ngầm từng người (gần nhân vật trước), không bắt chờ màn tải
    G.npcLoad = (async () => {
      const rest = [...WD.npcs.filter(n => !n.q).map(n => [n, addNpc]), ...(WD.folk || []).map(f => [f, addFolk])];
      rest.sort((a, b) => Math.hypot(a[0].x - hero.x, a[0].z - hero.z) - Math.hypot(b[0].x - hero.x, b[0].z - hero.z));
      for (const [d, fn] of rest) { try { await fn(d); } catch (e) { console.warn(e); } }
    })();
    // vật chạm được trong nhiệm vụ (trống đồng, nỏ thần…)
    const objs = WD.objs || (WD.drumPos ? [{ id: 'drum', name: 'Trống Đồng', x: WD.drumPos.x, z: WD.drumPos.z + 150, h: 220 }] : []);
    for (const o of objs) { const ob = Object.assign({ isObj: true, h: 220 }, o, { lb: HUD.label('npc', o.name) }); ob.lb.prepend(HK.mk('span', 'mk')); G.npcs.push(ob); }
    // quái
    for (const r of WD.regions) for (let i = 0; i < r.count; i++) await spawnMob(r);
    hero.lb = HUD.label('me', '', true);
    // giao diện
    $('hName').textContent = CHAR.name; $('hRoute').textContent = F.name; $('hRoute').parentNode.title = F.name + ' · ' + route.name; HK.art.facPaint($('hEmb'), CHAR.fac); if ($('hFac')) HK.art.facPaint($('hFac'), CHAR.fac); $('hud').style.setProperty('--fc', HK.art.FAC_COLOR[CHAR.fac] || '#f1d08a'); $('avaT').textContent = CHAR.name.trim()[0].toUpperCase();
    $('zoneS').textContent = M.chapter + ' · ' + (M.sub || '');
    $('intro').hidden = true; $('hud').hidden = false; HUD.fit(); HK.input.enabled = true;
    $('fade').style.opacity = 1; requestAnimationFrame(() => setTimeout(() => $('fade').style.opacity = 0, 60));
    G.started = true; G.daVao = true; HK.fx.initLights(); hudTick(); setAuto(CFG.auto, true); setTimeout(() => G.shootMap && G.shootMap(), 2500);
    HUD.log('Chào mừng ' + CHAR.name + ' đến ' + (M.welcome || M.name) + '.', 'lv');
    HUD.banner(M.name, M.chapter + ' · Hào Kiệt Đại Việt', 3000);
    if (G.kickedFrom) { HUD.log('Bạn vào lại game nên đã được đưa ra khỏi ' + G.kickedFrom + '.', 'q'); G.kickedFrom = null; }
    if (S.map === 'vanlang' && S.q.i === 0 && S.q.st === 'new') HUD.log('Già Làng đang đứng dưới gốc cây đa đầu làng, phía tây bắc sân trống đồng — hãy tới nói chuyện (bấm vào ông).', 'q');
    { const q = Q(); if (q && q.hint && qMap(q) === S.map && S.q.st === 'new') HUD.log(q.hint, 'q'); }
    HK.net.initRoom();
    // nhiệm vụ phụ (engine/sidequest.js + data/vanlang_side.js)
    if (HK.SQ) HK.SQ.start({ S: () => S, G, HUD, WD, hero, save, gainExp, genItem, BAG_MAX, spawnMob, goTo, travel: (m, e) => travel(m, e), heroName: () => CHAR.name, map: () => S.map });
  }

  // ======================= CHỈ SỐ =======================
  const expNeed = lv => Math.floor(70 * Math.pow(lv, 1.55));
  function buffSum() { const b = { atk: 0, def: 0, aspd: 0, mspd: 0, leech: 0 }; for (const id in G.buffs) { const B = G.buffs[id]; if (B.until > HK.now) for (const k in b) b[k] += B.s.buff[k] || 0; } return b; }
  function eqSum() { const e = { atk: 0, def: 0, hp: 0 }, TB = HK.TB; for (const k in (S.equip || {})) { const it = S.equip[k]; if (it) { e.atk += TB ? TB.base(it, 'atk') : it.atk || 0; e.def += TB ? TB.base(it, 'def') : it.def || 0; e.hp += TB ? TB.base(it, 'hp') : it.hp || 0; } } return e; }
  // bản 240 (Kỳ Trân · data/trang_bi.js): dòng phụ trang bị, bộ đồ, mật tịch, thú cưỡi, thú nuôi cộng vào đây
  function stats() { const lv = S.lv, b = buffSum(), e = eqSum(), x = HK.TB ? HK.TB.extra(S) : {}, g = k => x[k] || 0;
    return { atk: (24 + lv * 7.5 + e.atk) * (1 + b.atk + g('atkP')), def: (5 + lv * 2.4 + e.def) * (1 + b.def + g('defP')), maxHp: Math.round((300 + lv * 62 + e.hp) * (1 + g('hpP'))), maxMp: Math.round(120 + lv * 14), crit: Math.min(0.75, 0.1 + g('crit')), critD: 0.8 + g('critD'), aspd: 1 + b.aspd + g('aspd'), mspd: 1 + b.mspd + g('mspd'),
      boss: g('boss'), leech: Math.min(0.15, g('leech')), dodge: Math.min(0.4, g('dodge')), dr: Math.min(0.5, g('dr')), regen: g('regen'), khac: g('khac'), khang: Math.min(0.6, g('khang')), exp: g('exp'), silver: g('silver'), el: HK.TB ? HK.TB.heroEl() : null }; }
  const heroTake = (m, dmg) => HK.TB ? HK.TB.take(m, dmg, stats()) : dmg;   // né · khắc hành · giảm sát thương · khiên (0 = né được)
  function gainExp(n) {
    S.exp += n; let up = false; while (S.exp >= expNeed(S.lv)) { S.exp -= expNeed(S.lv); S.lv++; up = true; }
    if (up) {
      S.hp = stats().maxHp; S.mp = stats().maxMp; HK.audio.play('lvup'); HUD.log('Thăng cấp! Đạt cấp ' + S.lv + '.', 'lv'); HUD.float(hero.x, WD.height(hero.x, hero.z) + 230, hero.z, 'Thăng cấp ' + S.lv, '#ffd480', true);
      VL.on('g', 'lvup2', hero, { follow: true }); VL.on('g', 'lvup', hero, { follow: true, sc: 0.8 });
      G.skills.forEach(s => { if (s.learn === S.lv) HUD.log('Lĩnh ngộ chiêu mới: ' + s.name + '.', 'loot'); });
    }
  }

  // ======================= QUÁI =======================
  // ======================= CHỖ SINH QUÁI (bản 353, chủ dự án 13/11/2026 — áp dụng cho MỌI bản đồ) =======================
  // Trước đây lấy điểm ngẫu nhiên trong vòng tròn của vùng: quái hay dồn thành cụm, hai loại quái ở hai vùng sát nhau đứng lẫn vào nhau,
  // có con sinh ngay cạnh NPC / vật nhiệm vụ / nhà. Nay:
  //   1. rải đều: thử nhiều điểm hợp lệ, lấy điểm cách xa các quái khác nhất (kể cả quái vùng khác và chỗ vừa chọn nhưng mẫu chưa tải xong);
  //   2. rộng hơn: lấy điểm trong vòng tròn nới 1,4 lần — vẫn phải nằm trong vùng thật (r.test);
  //   3. không sinh trong vòng 420 đv quanh NPC, vật nhiệm vụ, dân làng; không sinh sát nhà / thành (ảnh loại 'build'): cách mép nhà ≥ 260 đv;
  //   4. vùng quá chật (trùm, vùng nhỏ cạnh NPC) không còn điểm nào đạt 3 → nới điều kiện, vẫn sinh như cũ để nhiệm vụ không kẹt.
  const SPN = { pend: [], map: null, keep: null, bld: null };
  function spawnAvoid() {   // danh sách chỗ phải tránh của bản đồ hiện tại (dựng một lần)
    if (SPN.map === WD.map && SPN.keep) return; SPN.map = WD.map; SPN.pend = [];
    SPN.keep = (WD.npcs || []).concat(WD.objs || [], WD.folk || []).map(n => [n.x, n.z]);
    SPN.bld = []; try { for (const it of (HK.SP && HK.SP.items) || []) if (it.e && it.e.k === 'build') SPN.bld.push([it.x, it.z - it.e.w * it.s * 0.18, Math.max(160, it.e.w * it.s * 0.5) + 260]); } catch (e) { }
  }
  function spawnOk(x, z) { for (const p of SPN.keep) if (Math.abs(p[0] - x) < 420 && Math.hypot(p[0] - x, p[1] - z) < 420) return false;
    for (const b of SPN.bld) if (Math.abs(b[0] - x) < b[2] && Math.hypot(b[0] - x, b[1] - z) < b[2]) return false; return true; }
  function spawnGap(x, z) {   // khoảng cách tới quái gần nhất (tối đa 1200)
    let d = 1200; for (const m of G.mobs) { if (!m.alive) continue; const q = Math.hypot(m.x - x, m.z - z); if (q < d) d = q; }
    for (const p of SPN.pend) { const q = Math.hypot(p.x - x, p.z - z); if (q < d) d = q; } return d;
  }
  function spawnPoint(r) {
    spawnAvoid(); const now = performance.now(); SPN.pend = SPN.pend.filter(p => now - p.t < 20000);
    let best = null, bs = -1, n = 0, loose = null;
    for (let t = 0; t < 90 && n < 14; t++) {
      let x, z;
      if (r.rect) { const f = HK.pick(r.rect); x = HK.rnd(f.x0 + 80, f.x1 - 80); z = HK.rnd(f.z0 + 80, f.z1 - 80); }
      else { const a = HK.rnd(0, 6.28), d = Math.sqrt(Math.random()) * r.circle[2] * (t < 60 ? 1.4 : 1); x = r.circle[0] + Math.cos(a) * d; z = r.circle[1] + Math.sin(a) * d; }
      if (WD.blocked(x, z) || !r.test(x, z) || Math.hypot(x - hero.x, z - hero.z) <= 380) continue;
      if (!spawnOk(x, z)) { if (!loose) loose = { x, z }; continue; }
      n++; const g = spawnGap(x, z); if (g > bs) { bs = g; best = { x, z }; }
    }
    const p = best || loose; if (p) SPN.pend.push({ x: p.x, z: p.z, t: now });
    return p;
  }
  // dân thường: đứng chơi, ai có động tác đi thì dạo quanh nhà
  function folkStep(dt) {
    for (const f of G.folk || []) {
      const far = Math.abs(f.x - hero.x) > 2600 || Math.abs(f.z - hero.z) > 2600;
      if (f.wander && f.model.has('walk')) {
        if (f.tx) {
          const dx = f.tx.x - f.x, dz = f.tx.z - f.z, d = Math.hypot(dx, dz), st = 0.07 * dt;
          if (d < st || !WD.tryMove(f, f.x + dx / d * st, f.z + dz / d * st)) { f.tx = null; f.t = HK.rnd(2500, 7000); f.model.play('idle', true); }
          else { f.theta = Math.atan2(dx, dz); f.model.face(f.theta); f.model.play('walk', true); }
        } else if ((f.t -= dt) < 0) { const a = HK.rnd(0, 6.28), r = HK.rnd(60, f.wander); const x = f.hx + Math.cos(a) * r, z = f.hz + Math.sin(a) * r; if (!WD.blocked(x, z)) f.tx = { x, z }; else f.t = 800; }
      }
      f.model.update(dt, far); f.model.root.position.set(f.x, WD.height(f.x, f.z), f.z);
    }
  }
  // quái hình người (Hắc Vân Hội): thân + trang phục môn phái + gói động tác lưu phái, nhuộm tối theo D.tint
  const TINT = {};
  async function humanMob(D) {
    const F = HK.FACTIONS[D.outfit], sex = D.sex || 'M';
    const m = await VL.actor(F.body[sex] || 'body0', F.routes.m.vl, { outfit: { fac: D.skin || D.outfit, sex }, names: { move: ['run'] }, scale: VL.S * (D.sc || 60) / 60, weapon: F.wmodel });
    if (D.tint) { const k = (D.skin || D.outfit) + sex + D.tint + (D.ghost || '') + (D.emis || ''); if (!TINT[k]) { TINT[k] = m.mesh.material.clone(); TINT[k].color.setHex(D.tint);
      if (D.ghost) { TINT[k].transparent = true; TINT[k].opacity = D.ghost; TINT[k].depthWrite = false; if (TINT[k].emissive) TINT[k].emissive.setHex(0x18223c); }   // âm hồn: mờ, ánh lam
      if (D.emis && TINT[k].emissive) TINT[k].emissive.setHex(D.emis); }   // tự sáng (yêu tinh trắng)
      m.mesh.material = TINT[k]; }
    m.human = true; return m;
  }
  async function spawnMob(r) {
    if (r.active && !r.active()) return;   // vùng quái của nhiệm vụ phụ đã xong
    if (HK.mobNet && !HK.mobNet.canSpawn(r)) return;   // quái chung (data/quai_chung.js): chỉ chủ khu sinh quái của vùng chung
    const p = spawnPoint(r); if (!p) { HK.later(() => spawnMob(r), 3000); return; }
    let tot = r.mobs.reduce((a, m) => a + m[1], 0), k = Math.random() * tot, id = r.mobs[0][0];
    for (const [mid, w] of r.mobs) { k -= w; if (k <= 0) { id = mid; break; } }
    const D = HK.MOBDEF[id], lvl = Math.round(HK.rnd(r.lv[0], r.lv[1]) + (D.elite ? 1 : 0));
    return makeMob(r, id, lvl, p);
  }
  // dựng một con quái — dùng cho quái tự sinh và quái chung nhận từ chủ khu (net = { net: true, nid })
  async function makeMob(r, id, lvl, p, net) {
    const D = HK.MOBDEF[id]; if (!D) return null;
    const model = D.outfit ? await humanMob(D) : new VL.Actor(await VL.loadModel(D.model), { scale: VL.S * D.sc / 60 });
    const m = { id, D, region: r, model, x: p.x, z: p.z, hx: p.x, hz: p.z, theta: p.t != null ? p.t : HK.rnd(0, 6.28), lvl, rad: D.rad, T: { h: model.height }, alive: true, cd: 0, wait: HK.rnd(500, 3000), aggro: false, busy: 0, stun: 0, tx: p.x, tz: p.z };
    if (net) Object.assign(m, net);
    m.maxHp = Math.round((70 + lvl * 34) * D.hp); m.hp = m.maxHp; m.atk = Math.round((7 + lvl * 4.2) * D.atk);
    model.face(m.theta); model.yaw = model.wantYaw; HK.R.scene.add(model.root); model.root.position.set(m.x, WD.height(m.x, m.z), m.z);
    const rank = D.boss || (D.elite && (D.hp || 1) >= 6) ? 'boss' : D.elite ? 'elite' : '';   // boss: đầu lĩnh nhiều máu (Hộ Pháp, Tả Sứ…), tinh anh: Sói Đầu Đàn, Mãnh Hổ…
    m.lb = HUD.label(rank, (D.elite ? '★ ' : '') + D.name + ' · ' + lvl, true);
    G.mobs.push(m); if (HK.mobNet) HK.mobNet.born(m);
    return m;
  }
  // ---- bản 9.14: tuyệt kỹ có màn điện ảnh + cao trào theo màu phái ----
  const SEAL = { xichquy: 'web', phudong: 'sun', thanco: 'gear', lackiem: 'wave', thanthi: 'batquai', tranlinh: 'star', thanhphu: 'sun', truclam: 'lotus', bachthao: 'lotus' };
  const hexN = h => parseInt(String(h || '#e0a040').slice(1), 16);
  const lift = (n, k) => { const c = new THREE.Color(n); c.lerp(new THREE.Color(0xffffff), k); return c.getHex(); };
  let cineEl = null, cineT = 0;
  SK.onUlt = (src, s) => {
    if (src.bot || CFG.cine === false) return;
    if (!cineEl) { cineEl = HK.mk('div'); cineEl.id = 'ultCine'; cineEl.innerHTML = '<i class="uv"></i><i class="ub t"></i><i class="ub b"></i><b class="un"><span></span></b>'; document.body.appendChild(cineEl); }
    const F = HK.FACTIONS[s.fac] || {}; cineEl.style.setProperty('--uc', F.color || '#d0a040');
    cineEl.querySelector('.un span').textContent = s.name;
    cineEl.classList.remove('on'); void cineEl.offsetWidth; cineEl.classList.add('on');
    HK.cineOn = true; clearTimeout(cineT); cineT = setTimeout(() => { cineEl.classList.remove('on'); HK.cineOn = false; }, 2300);
  };
  SK.onClimax = (c, x, z) => {
    const F = HK.FACTIONS[c.s.fac] || {}, col = hexN(F.color), hi = lift(col, 0.55), big = c.na.tier >= 3;
    HK.fx.ring(x, z, { r: big ? 470 : 330, dur: big ? 2400 : 1600, map: HK.art.seal(SEAL[c.s.fac] || 'star'), color: hi, color2: col, spin: 0.0012, band: 0.22 });
    HK.fx.shock(x, z, { r: big ? 620 : 420, color: hi, color2: col, w: 0.07 });
    if (big) HK.fx.shock(x, z, { r: 440, delay: 170, w: 0.09, color: lift(col, 0.75), color2: col });   // bản 365: bỏ đèn rọi + kim tuyến lấp lánh của cao trào (chống chói)
  };
  SK.targets = (x, z, r) => G.mobs.filter(m => m.alive && Math.hypot(m.x - x, m.z - z) <= r + m.rad);
  SK.onHit = (src, m, mult, s) => {
    if (!m.alive) return;
    if (m.guard) {   // bản 356: quái đang được che (rễ che thân Mộc Tinh…): không mất máu, hiện chữ báo thay cho số sát thương
      m.aggro = true; if (!src.bot) lastAct = HK.now;
      if (!(m._gf > HK.now)) { m._gf = HK.now + 500; HUD.float(m.x, WD.height(m.x, m.z) + m.T.h + 20, m.z, m.guard, '#a8e070'); }
      return;
    }
    const st = stats(), crit = Math.random() < st.crit, mine = src === heroSrc || src.pet, kx = mine && HK.TB ? HK.TB.dmgMul(m, s, st, src) : 1;
    const dmg = Math.max(1, Math.round(st.atk * mult * (src.k || 1) * (src === heroSrc && s ? skMul(s.id) : 1) * kx * HK.rnd(0.9, 1.1) * (crit ? 1 + st.critD : 1) - m.lvl * 1.5));
    m.hp -= dmg; m.aggro = true; if (src.bot) m.foe = src.u; else { m.foe = null; lastAct = HK.now; }
    const P = src === heroSrc && G.passive ? G.passive.passive : null;
    const lc = src === heroSrc ? buffSum().leech + st.leech + (P && P.leech ? P.leech * (1 + S.lv * 0.05) : 0) : 0; if (lc > 0 && S.hp > 0) S.hp = Math.min(st.maxHp, S.hp + dmg * lc);
    // chiêu nhập môn bị động: có xác suất kích phát thêm sát thương + hiệu ứng riêng của phái
    if (P && P.proc && !(s && s.passive) && Math.random() < P.proc) HK.later(() => {
      if (!m.alive) return; const ex = Math.max(1, Math.round(dmg * (P.dmg || 0.5))); m.hp -= ex;
      HUD.float(m.x, WD.height(m.x, m.z) + m.T.h + 46, m.z, (P.label || '') + ' ' + HK.fmt(ex), P.labelColor || '#ff9a5a');
      if (G.passive.fx && G.passive.fx.proc) G.passive.fx.proc({ src, u: hero }, m);
      const NA = SK.na(G.passive); if (NA) SK.naOn(NA, 'proc', m, { yaw: Math.atan2(hero.x - m.x, hero.z - m.z) + Math.PI });
      if (m.hp <= 0) killMob(m);
    }, 160);
    HK.audio.hit(crit, !src.bot); HUD.float(m.x, WD.height(m.x, m.z) + m.T.h + 20, m.z, String(dmg), crit ? '.crit' : '.gold');   // bản 346: đồng đội đánh quái dùng chung màu với mình
    if (mine && HK.TB) HK.TB.onHit(src, m, dmg, crit, s);   // nội tại binh khí danh tiếng
    if (m.hp <= 0) return killMob(m);
    if (s && s.stun) { m.stun = HK.now + s.stun; HUD.float(m.x, WD.height(m.x, m.z) + m.T.h + 50, m.z, 'Choáng', '#9fd8ff'); m.model.play('idle', true); }
    if (s) ccApply(m, s);
    else if (!(m.busy > HK.now)) m.model.play('hit', false);
    if (crit && !src.bot) VL.on('g', 'crit', m, { yaw: Math.atan2(hero.x - m.x, hero.z - m.z), sc: 0.8 });
  };
  function killMob(m, o) {
    if (!m.alive) return;
    if (m.net && !o) { if (HK.mobNet) HK.mobNet.localKill(m); return; }   // quái chung: báo chủ khu, đợi chủ khu xác nhận ai kết liễu
    m.alive = false; HUD.drop(m.lb); if (G.target === m) G.target = null;
    if (!o || o.reward !== false) {   // người kết liễu nhận thưởng
      const st = stats(), exp = Math.round((14 + m.lvl * 5) * m.D.hp * (m.D.elite ? 2.5 : 1) * (1 + st.exp)), silver = Math.round((HK.rnd(2, 5) + m.lvl) * (m.D.elite ? 6 : 1) * (1 + st.silver));
      S.kills++; S.silver += silver;
      HUD.float(m.x, WD.height(m.x, m.z) + 80, m.z, '+' + exp + ' kinh nghiệm', '.exp');   // bản 346: xanh lá, cỡ chữ bằng nửa (lớp .fl.exp trong index.html)
      if (m.D.elite) HUD.log('Đã hạ ' + m.D.name + '. +' + exp + ' kinh nghiệm, +' + silver + ' bạc.', 'loot');
      gainExp(exp); if (HK.xh && HK.xh.kill) HK.xh.kill(exp, m); questKill(m); if (HK.SQ) HK.SQ.kill(m); dropGear(m); dropRx(m); if (HK.TB) HK.TB.onKill(m);
    }
    m.model.play('die', false); m.deadT = 0;
    if (HK.mobNet) HK.mobNet.died(m, o);
    if (!m.net) HK.later(() => spawnMob(m.region), m.D.respawn || 4500);   // bản 9.15: quái hồi nhanh hơn (trước 6,5 s); boss có D.respawn riêng
    save();
  }

  // quái chung: đòn của quái do chủ khu tính (raw = công trước khi trừ phòng), trúng nhân vật trên máy này
  function hurtHero(m, raw) {
    if (!G.started || hero.dead || S.hp <= 0) return 0;
    const dmg = heroTake(m, Math.max(1, Math.round(raw - stats().def * 0.45))); if (!dmg) return 0; S.hp = Math.max(0, S.hp - dmg); lastHurt = HK.now; HK.audio.play('hurt');
    HUD.float(hero.x, WD.height(hero.x, hero.z) + 190, hero.z, '-' + dmg, '.hurt'); VL.on('g', 'hurt', hero, { yaw: Math.atan2(m.x - hero.x, m.z - hero.z) });
    if (m.D.elite) HK.R.shake(140);
    if (!G.target || !G.target.alive) G.target = m;
    return dmg;
  }
  G.mobApi = { make: makeMob, spawn: spawnMob, kill: killMob, hurtHero };

  // ======================= ĐÁNH =======================
  const heroSrc = { u: hero, dmg: true, aspd: 1, onBuff: s => s.team ? teamBuff(hero, s) : applyBuff(s) };
  const learned = s => CFG.test || S.lv >= s.learn;
  const ready = s => HK.now >= (G.cds[s.id] || 0);
  const nearest = (r, aggroOnly, open) => { let best = null, bd = r; for (const m of G.mobs) { if (!m.alive) continue; if (aggroOnly && !m.aggro) continue; if (open && m.guard) continue; const d = Math.hypot(m.x - hero.x, m.z - hero.z) - m.rad; if (d < bd) { bd = d; best = m; } } return best; };
  function canAct() { return G.started && !hero.dead && jumpT < 0 && !HUD.dlgOpen && !HUD.askOpen; }
  // bản 234 — NỘI LỰC: chiêu (trừ đòn thường, bị động) tốn nội lực theo bậc chiêu; s.mp đặt riêng thì theo s.mp
  function mpCost(s) { if (!s || s.basic || s.kind === 'passive') return 0; if (s.mp != null) return s.mp; const T = SK.tierOf(s); return Math.round(stats().maxMp * (s.kind === 'buff' ? 0.12 : [0.07, 0.1, 0.14, 0.22][T])); }
  G.mpCost = mpCost;
  function useSkill(id, manual) {
    const s = SK.get(id); if (!s || !canAct()) return false;
    if (!learned(s)) { if (manual) HUD.float(hero.x, WD.height(hero.x, hero.z) + 220, hero.z, 'Cấp ' + s.learn + ' mới học được', '#cfc3a8'); return false; }
    if (!ready(s)) { if (manual) HUD.float(hero.x, WD.height(hero.x, hero.z) + 220, hero.z, 'Chưa hồi chiêu', '#cfc3a8'); return false; }
    if ((S.mp || 0) < mpCost(s)) { if (manual) HUD.float(hero.x, WD.height(hero.x, hero.z) + 220, hero.z, 'Không đủ nội lực', '#8fc8ff'); return false; }
    if (HK.now < hero.busyUntil || SK.lunging(hero)) { if (manual) G.queued = id; return false; }
    if (s.kind === 'buff') { castNow(s, null); return true; }
    let t = G.target && G.target.alive ? G.target : null;
    if (!t) t = nearest(manual ? s.range + 600 : 1000);
    if (!t) { if (manual && s.form === 'self') { castNow(s, null); return true; } if (manual) HUD.float(hero.x, WD.height(hero.x, hero.z) + 220, hero.z, 'Không có mục tiêu', '#cfc3a8'); return false; }
    const d = Math.hypot(t.x - hero.x, t.z - hero.z) - t.rad;
    if (d > s.range) { if (manual) { G.target = t; G.pending = id; G.moveTo = null; G.path = []; } return false; }
    castNow(s, t); return true;
  }
  function castNow(s, t) {
    const st = stats(); heroSrc.aspd = st.aspd;
    G.cds[s.id] = HK.now + s.cd * (s.basic ? 1 / st.aspd : 1);
    S.mp = Math.max(0, (S.mp || 0) - mpCost(s));
    if (t) G.target = t;
    G.moveTo = null; G.path = []; G.pending = null; G.talkTo = null;
    HK.audio.skill(s, hero, true); const d = SK.cast(heroSrc, s.id, t); hero.busyUntil = HK.now + (d || 400) * 0.88; lastAct = HK.now;
    HK.net.cast(s.id, t);
    // bản 346 (chủ dự án 12/11): không còn hiện tên chiêu trên đầu nhân vật khi ra chiêu
  }
  // hồi máu theo tỉ lệ máu tối đa (chiêu trạng thái có 'heal', hoặc hiệu ứng chiêu gọi HK.game.heal)
  G.heal = k => { if (hero.dead || S.hp <= 0) return; const st = stats(), v = Math.round(st.maxHp * k); S.hp = Math.min(st.maxHp, S.hp + v); HUD.float(hero.x, WD.height(hero.x, hero.z) + 200, hero.z, '+' + HK.fmt(v), '#8dff8a'); };
  // ---- khống chế (Trấn Linh…): chậm / trói / hỗn loạn — s.slow: [hệ số tốc, ms], s.root: ms, s.confuse: ms ----
  const CC_TXT = { slow: ['Chậm', '#9fe8ff'], root: ['Trói', '#ffd27a'], confuse: ['Hỗn loạn', '#e0a8ff'] };
  function ccApply(m, s) {
    const now = HK.now, put = (k, ms) => { const fresh = !(m[k] > now); m[k] = Math.max(m[k] || 0, now + ms); if (fresh) { HUD.float(m.x, WD.height(m.x, m.z) + m.T.h + 70, m.z, CC_TXT[k][0], CC_TXT[k][1]); ccFx(m, k, s); } };
    if (s.slow) { m.slowK = s.slow[0]; put('slow', s.slow[1]); }
    if (s.root) put('root', s.root);
    if (s.confuse) { put('confuse', s.confuse); m.ctx = m.x + HK.rnd(-260, 260); m.ctz = m.z + HK.rnd(-260, 260); }
  }
  function ccFx(m, k, s) {
    const A = SK.na(s); if (!A || !A.N.cc || !A.N.cc[k]) return;
    m.ccF = m.ccF || {}; if (m.ccF[k]) m.ccF[k].stop();
    const v = A.N.cc[k], [key, sc, dy] = Array.isArray(v) ? v : [v]; m.ccF[k] = VL.on(A.tag, key, m, { follow: true, loop: true, sc: sc || 1, dy: dy || 0 });
  }
  function ccTick(m) { if (!m.ccF) return; for (const k in m.ccF) if (!(m[k] > HK.now) || !m.alive) { if (m.ccF[k]) m.ccF[k].stop(); delete m.ccF[k]; } }
  // ---- chiêu trạng thái cho cả đội (Bách Thảo…): s.team = true -> bản thân + nhân vật + hào kiệt trong bán kính ----
  const TEAM_R = 1000;
  function teamBuff(cu, s) {
    const A = SK.na(s);
    if (!hero.dead && Math.hypot(hero.x - cu.x, hero.z - cu.z) < TEAM_R) { applyBuff(s, cu !== hero); if (cu !== hero && A) SK.naOn(A, 'ally', hero, { follow: true }); }
    for (const b of G.bots) if (!b.dead && Math.hypot(b.x - cu.x, b.z - cu.z) < TEAM_R) { botBuff(b, s); if (b !== cu && A) SK.naOn(A, 'ally', b, { follow: true }); }
  }
  function applyBuff(s, fromAlly) {
    if (s.heal) G.heal(s.heal);
    const old = G.buffs[s.id];
    if (old && old.aura) old.aura.stop();
    let aura = null;
    const naA = SK.na(s), naF = naA && naA.N.aura ? SK.naOn(naA, 'aura', hero, { follow: true, loop: true }) : null;
    if (naF) aura = { stop: () => naF.stop() };
    else if (s.aura && s.aura.tag) { const f = VL.on(s.aura.tag, s.aura.key, hero, { follow: true, loop: true }); if (f) aura = { stop: () => f.stop() }; }
    else if (s.aura) aura = HK.fx.aura(hero, s.aura);
    if (!old && s.fx && s.fx.buffOn) s.fx.buffOn(hero);
    const B = G.buffs[s.id] = { s, until: HK.now + s.buff.dur, aura, pulse: 0 };
    if (s.flag) hero.model.setFlag(true);
    HUD.log((fromAlly ? 'Đồng đội trợ giúp: ' : 'Bật ') + s.name + '.', 'lv'); void B;
  }
  function buffTick(dt) {
    for (const id in G.buffs) {
      const B = G.buffs[id];
      if (B.until <= HK.now) { if (B.aura) B.aura.stop(); if (B.s.flag) hero.model.setFlag(false); if (B.s.fx && B.s.fx.buffEnd) B.s.fx.buffEnd(hero); delete G.buffs[id]; HUD.log(B.s.name + ' đã hết.', 'dim'); continue; }
      if (B.s.pulse && B.s.fx.pulse && (B.pulse -= dt) <= 0) { B.pulse = B.s.pulse.every; B.s.fx.pulse(hero); }
      if (B.s.buff.regen && S.hp > 0 && !hero.dead) S.hp = Math.min(stats().maxHp, S.hp + stats().maxHp * B.s.buff.regen * dt / 1000);
    }
  }
  function autoStep() {
    // chiêu trạng thái trước
    if (CFG.autoBuff) for (const s of G.skills) if (s.kind === 'buff' && onBar(s) && learned(s) && ready(s) && !(G.buffs[s.id] && G.buffs[s.id].until > HK.now + 2000)) { if (useSkill(s.id)) return true; }
    let t = G.target && G.target.alive ? G.target : null;
    // bản 346: vừa hạ xong mục tiêu → chạy lại nhặt vật rơi trong 700 đv rồi mới tìm quái tiếp (kẹt quá 5 giây thì bỏ qua vật đó, 60 giây sau nó tự bay về)
    if (!t) { const L = lootNear(700); if (L) { L.tried += G.dt; if (L.tried > 5000) L.skip = true; else { approach(L); return true; } } }
    if (!t) t = nearest(autoFight ? 1100 : 0); if (!t) t = nearest(500, true);
    if (t && t.guard) t = nearest(1500, false, true) || t;   // bản 356: mục tiêu đang được che (m.guard) → đánh quái che nó trước (rễ quanh Mộc Tinh)
    if (!t) return false;
    G.target = t;
    const d = Math.hypot(t.x - hero.x, t.z - hero.z) - t.rad;
    const order = G.skills.filter(s => s.kind === 'atk' && onBar(s)).sort((a, b) => b.learn - a.learn);
    // chiêu vòng chỉ dùng khi có từ 2 quái quanh mình (trừ khi chỉ còn chiêu đó)
    for (const s of order) {
      if (!learned(s) || !ready(s) || d > s.range) continue;
      if (s.form === 'self' && SK.targets(hero.x, hero.z, s.self.r).length < 2 && !s.basic) continue;
      if (useSkill(s.id)) return true;
    }
    const basic = order[order.length - 1];
    if (d > basic.range) { approach(t); return true; }
    if (curName(hero.model) === 'run') hero.model.play('idle', true);
    hero.theta = Math.atan2(t.x - hero.x, t.z - hero.z); hero.model.face(hero.theta);
    return true;
  }
  function approach(t) {
    const st = stats(), sp = 0.34 * st.mspd * G.dt;
    WD.stepToward(hero, t.x, t.z, sp); hero.model.face(hero.theta); hero.model.play('run', true);
  }


  // ======================= THẺ GM: HÀO KIỆT (SIMBOT) ĐÁNH CÙNG =======================
  const BOT_MAX = HK.MOBILE ? 5 : 8;
  const BOT_NAMES = { M: ['Lạc Phong', 'Tiểu Hùng', 'Văn Dũng', 'Trấn Sơn', 'Thiên Long', 'Mộc Kiệt', 'Hải Bảo', 'Minh Khang', 'Đông A', 'Vũ Lâm', 'Thạch Sanh', 'Cao Lỗ'], F: ['Mỵ Lan', 'Ngọc Hoa', 'Thảo Vy', 'Bích Trâm', 'Hồng Mai', 'Tiên Dung', 'Thu Trang', 'An Nhiên', 'Lạc Nương', 'Hạ Vy'] };
  async function addBot(fac) {
    if (!G.started) return;
    if (G.bots.length >= BOT_MAX) { HUD.toast('Đội đã đủ ' + BOT_MAX + ' hào kiệt'); return; }
    const F = HK.FACTIONS[fac]; if (!F) return;
    const lp = Object.keys(F.routes)[0], route = F.routes[lp];
    const sexes = ['M', 'F'].filter(v => !F.sexes || F.sexes.includes(v[0])), sex = sexes[(Math.random() * sexes.length) | 0];
    const pool = BOT_NAMES[sex[0]], used = new Set(G.bots.map(b => b.name)); let name = pool[(Math.random() * pool.length) | 0];
    for (let i = 0; i < 6 && used.has(name); i++) name = pool[(Math.random() * pool.length) | 0];
    const idx = [0, 1, 2, 3, 4, 5, 6, 7].find(i => !G.bots.some(b => b.slot === i));
    const a = idx / BOT_MAX * Math.PI * 2 + 0.5, st = stats();
    const b = { bot: true, fac, name, slot: idx, x: hero.x + Math.cos(a) * 160, z: hero.z + Math.sin(a) * 160, theta: hero.theta, model: null, rad: 30, busyUntil: 0, dead: false, lift: 0,
      maxHp: Math.round(st.maxHp * 0.85), hp: 0, cds: {}, buffs: {}, target: null, think: 0, skills: route.skills.map(SK.get).filter(Boolean) };
    b.hp = b.maxHp;
    b.src = { u: b, dmg: true, aspd: 1, bot: true, k: 0.5, onBuff: s => s.team ? teamBuff(b, s) : botBuff(b, s) };
    b.lb = HUD.label('peer', (F.name) + ' · ' + name, true);
    G.bots.push(b); drawGM();
    try { b.model = await makeHero(fac, lp, sex, null, true); } catch (e) { console.warn(e); }
    if (!G.bots.includes(b)) { if (b.model) b.model.remove(); return; }
    if (b.model) { HK.R.scene.add(b.model.root); b.model.face(b.theta); b.model.yaw = b.model.wantYaw; b.model.play('idle', true); }
    VL.on('g', 'lvup2', b, { follow: true }); HK.fx.ring(b.x, b.z, { r: 200, dur: 800, color: 0xfff0c0 });
    HUD.log(F.name + ' · ' + name + ' nhận thẻ GM, theo bạn đánh cùng.', 'lv');
  }
  function removeBot(b, quiet) {
    const i = G.bots.indexOf(b); if (i < 0) return; G.bots.splice(i, 1);
    for (const id in b.buffs) { const B = b.buffs[id]; if (B.aura) B.aura.stop(); }
    if (b.model) { HK.fx.ring(b.x, b.z, { r: 160, dur: 600 }); b.model.remove(); }
    HUD.drop(b.lb); for (const m of G.mobs) if (m.foe === b) m.foe = null;
    if (!quiet) HUD.log(b.name + ' đã rời đội.', 'dim'); drawGM();
  }
  function botRecalc(b) { const v = Object.values(b.buffs), sum = k => v.reduce((t, B) => t + (B.s.buff[k] || 0), 0); b.src.k = 0.5 * (1 + sum('atk')) * (HK.TB ? HK.TB.botMul() : 1); b.src.aspd = 1 + sum('aspd'); b.mspd = 1 + sum('mspd'); b.regen = sum('regen'); }
  function botBuff(b, s) {
    if (s.heal) { const v = Math.round(b.maxHp * s.heal); b.hp = Math.min(b.maxHp, b.hp + v); HUD.float(b.x, WD.height(b.x, b.z) + 200, b.z, '+' + HK.fmt(v), '#8dff8a'); }
    const old = b.buffs[s.id]; if (old && old.aura) old.aura.stop();
    let aura = null;
    const naA = SK.na(s), naF = naA && naA.N.aura ? SK.naOn(naA, 'aura', b, { follow: true, loop: true }) : null;
    if (naF) aura = { stop: () => naF.stop() };
    else if (s.aura && s.aura.tag) { const f = VL.on(s.aura.tag, s.aura.key, b, { follow: true, loop: true }); if (f) aura = { stop: () => f.stop() }; }
    else if (s.aura) aura = HK.fx.aura(b, s.aura);
    b.buffs[s.id] = { s, until: HK.now + s.buff.dur, aura }; botRecalc(b);
  }
  function botHurt(b, dmg, m) {
    if (b.dead) return; b.hp -= dmg; b.lastHurt = HK.now;
    HUD.float(b.x, WD.height(b.x, b.z) + 180, b.z, '-' + dmg, '.hurt');   // bản 346: người bị đánh luôn hiện số đỏ
    if (b.target == null || !b.target.alive) b.target = m;
    if (b.hp <= 0) {
      b.hp = 0; b.dead = true; b.deadAt = HK.now; b.target = null; if (b.model) b.model.play('die', false);
      for (const mm of G.mobs) if (mm.foe === b) mm.foe = null;
      HUD.log(b.name + ' trọng thương, lát nữa sẽ quay lại.', 'dim');
    }
  }
  function botStep(dt) {
    if (!G.bots.length) return;
    const st = stats();
    for (const b of G.bots) {
      const md = b.model;
      for (const id in b.buffs) { const B = b.buffs[id]; if (B.until <= HK.now) { if (B.aura) B.aura.stop(); delete b.buffs[id]; botRecalc(b); } }
      if (b.regen && !b.dead) b.hp = Math.min(b.maxHp, b.hp + b.maxHp * b.regen * dt / 1000);
      if (b.dead) {
        if (HK.now - b.deadAt > 9000) { b.dead = false; b.hp = b.maxHp; const a = Math.random() * 6.28; b.x = hero.x + Math.cos(a) * 140; b.z = hero.z + Math.sin(a) * 140; if (md) { md.cur = null; md.play('idle', true); } VL.on('g', 'lvup2', b, { follow: true }); }
        if (md) { md.update(dt); md.root.position.set(b.x, WD.height(b.x, b.z), b.z); }
        continue;
      }
      if (HK.now - (b.lastHurt || 0) > 5000) b.hp = Math.min(b.maxHp, b.hp + b.maxHp * 0.0004 * dt);
      const dHero = Math.hypot(hero.x - b.x, hero.z - b.z);
      if (dHero > 1800) { const a = b.slot / BOT_MAX * 6.28; b.x = hero.x + Math.cos(a) * 160; b.z = hero.z + Math.sin(a) * 160; b.target = null; if (md) md.play('idle', true); }
      const lunging = SK.lunging(b);
      if (!lunging && HK.now >= b.busyUntil && md) {
        // chọn mục tiêu: mục tiêu của nhân vật > quái đang đánh mình/nhân vật > quái gần nhất quanh nhân vật
        let t = b.target && b.target.alive && Math.hypot(b.target.x - hero.x, b.target.z - hero.z) < 1300 ? b.target : null;
        if (!t && G.target && G.target.alive && Math.hypot(G.target.x - hero.x, G.target.z - hero.z) < 1300) t = G.target;
        if (!t) { let bd = 900; for (const m of G.mobs) { if (!m.alive) continue; const d = Math.hypot(m.x - hero.x, m.z - hero.z) - (m.aggro ? 400 : 0); if (d < bd) { bd = d; t = m; } } }
        b.target = t;
        if (t) {
          const d = Math.hypot(t.x - b.x, t.z - b.z) - t.rad;
          let pick = null;
          for (const s of b.skills) if (s.kind === 'buff' && HK.now >= (b.cds[s.id] || 0) && !b.buffs[s.id]) { pick = s; break; }
          if (!pick) for (const s of b.skills.filter(s => s.kind === 'atk').sort((x, y) => y.learn - x.learn)) {
            if (HK.now < (b.cds[s.id] || 0) || d > s.range) continue;
            if (s.form === 'self' && !s.basic && SK.targets(b.x, b.z, s.self.r).length < 2) continue;
            pick = s; break;
          }
          if (pick) {
            b.cds[pick.id] = HK.now + pick.cd * (pick.basic ? 1.25 : 1.6);
            HK.audio.skill(pick, b, false); const dur = SK.cast(b.src, pick.id, pick.kind === 'buff' ? null : t);
            b.busyUntil = HK.now + (dur || 400) * 0.9 + HK.rnd(120, 380);
          } else {
            const basic = b.skills.find(s => s.basic) || b.skills[0];
            if (d > (basic ? basic.range : 160) * 0.9) { WD.stepToward(b, t.x, t.z, 0.36 * (b.mspd || 1) * dt); md.face(b.theta); md.play('run', true); }
            else { b.theta = Math.atan2(t.x - b.x, t.z - b.z); md.face(b.theta); if (curName(md) === 'run') md.play('idle', true); }
          }
        } else {
          // đi theo nhân vật, đứng thành vòng quanh
          const a = b.slot / BOT_MAX * Math.PI * 2 + 0.5 + hero.theta, tx = hero.x + Math.cos(a) * 190, tz = hero.z + Math.sin(a) * 190, dd = Math.hypot(tx - b.x, tz - b.z);
          if (dd > 60) { WD.stepToward(b, tx, tz, (dd > 500 ? 0.5 : 0.36) * Math.max(st.mspd, b.mspd || 1) * dt); md.face(b.theta); md.play('run', true); }
          else if (curName(md) === 'run') md.play('idle', true);
        }
      }
      if (!lunging) WD.unstick(b);
      if (md) { md.update(dt); md.root.position.set(b.x, WD.height(b.x, b.z), b.z); }
    }
  }
  // bảng thẻ GM
  function drawGM() {
    const L = $('gmList'); if (!L) return; L.innerHTML = '';
    for (const b of G.bots) { const sp = HK.mk('span'); sp.append(HK.mk('b', '', HK.FACTIONS[b.fac].name), ' ' + b.name + (b.dead ? ' (trọng thương)' : '')); const x = HK.mk('button', '', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Cho ' + b.name + ' về'); x.onclick = () => removeBot(b); sp.appendChild(x); L.appendChild(sp); }
    if (!G.bots.length) L.appendChild(HK.mk('small', 'note', 'Chưa gọi ai.'));
  }
  (function initGM() {
    $('gmMax').textContent = BOT_MAX;
    const box = $('gmFacs');
    for (const f of HK.FAC_ORDER) { if (!HK.FACTIONS[f.id]) continue; const bt = HK.mk('button'); bt.type = 'button'; bt.append(HK.art.facPaint(HK.mk('i'), f.id), f.name); bt.title = f.weapon + ' · ' + f.role; bt.onclick = () => addBot(f.id); box.appendChild(bt); }
    $('bGM').onclick = () => { drawGM(); $('gmDlg').hidden = !$('gmDlg').hidden; };
    $('gmClose').onclick = () => $('gmDlg').hidden = true;
    $('gmClear').onclick = () => { G.bots.slice().forEach(b => removeBot(b, true)); HUD.log('Đã cho các hào kiệt về.', 'dim'); };
    $('gmAll').onclick = () => { const ids = HK.FAC_ORDER.map(f => f.id).filter(id => HK.FACTIONS[id] && id !== CHAR.fac).sort(() => Math.random() - 0.5); const n = BOT_MAX - G.bots.length; ids.slice(0, n).forEach((id, i) => HK.later(() => addBot(id), i * 350)); };
  })();


  // ======================= TRANG BỊ · HÀNH TRANG · KỸ NĂNG (bản 8.9 · bản 119 · bản 120) =======================
  // bản 106: 11 ô — cột trái nón · áo · quần · giày · ngọc bội · nhẫn · vũ khí; cột phải áo choàng · lệnh bài · bí kíp · thú cưỡi
  // (3 khung dưới cột phải thành ô tổng chỉ số). Đồ ô cũ đổi sang ô gần nhất: dây chuyền → ngọc bội, đai → áo choàng, bao tay → nhẫn, bùa → lệnh bài.
  const SLOTS = [['mu', 'Nón'], ['ao', 'Áo'], ['quan', 'Quần'], ['giay', 'Giày'], ['boi', 'Ngọc bội'], ['nhan', 'Nhẫn'], ['vk', 'Vũ khí'], ['choang', 'Áo choàng'], ['lenh', 'Lệnh bài'], ['an', 'Bí kíp'], ['ngua', 'Yên cương']];
  const OLD_SLOT = { day: 'boi', dai: 'choang', bao: 'nhan', phu: 'lenh' }, OLD_NAME = [['Dây chuyền', 'Ngọc bội'], ['Đai lưng', 'Áo choàng'], ['Bao tay', 'Nhẫn'], ['Bùa chú', 'Lệnh bài'], ['Hộ cước', 'Quần'], ['Mũ', 'Nón']];
  const SLOT_SVG = {
    vk: 'M5 19l3-3M7 21l-4-4M8 16L19 5l1-1v3L9 18z', mu: 'M4 15c2-6 14-6 16 0M3 15h18M8 10c1-4 7-4 8 0', day: 'M6 4c0 6 3 10 6 10s6-4 6-10M12 14v2M10 18.5a2 2 0 1 0 4 0 2 2 0 0 0-4 0',
    ao: 'M8 4L4 7l2 4 2-1v10h8V10l2 1 2-4-4-3c-1 2-2 3-4 3S9 6 8 4z', nhan: 'M6 14a6 6 0 1 0 12 0 6 6 0 0 0-12 0M10 5l2-2 2 2-2 3z', dai: 'M3 10h18v4H3zM10 9h4v6h-4z',
    boi: 'M7 8a5 5 0 1 0 10 0 5 5 0 0 0-10 0M12 13v3M9 17l3 4 3-4z', quan: 'M7 3h10l1 18h-4l-2-11-2 11H6z', bao: 'M7 21v-8L5 9l2-1 2 3V4h2v6V3h2v7V4h2v7l1-2 2 1-3 8v3z',
    giay: 'M8 3h5v10l6 3v4H6v-4l2-2z', choang: 'M8 3h8l1 3 3 15H4L7 6zM10 3l2 4 2-4M12 7v14', lenh: 'M8 5l4-3 4 3v14l-4 3-4-3zM10 9h4M10 13h4', ngua: 'M7 21l1-7-3-3 3-6 4-3 2 3 4 2-1 3-3-1-1 5 2 7z', an: 'M7 3h10v6H7zM9 9v3h6V9M5 12h14v8H5z', phu: 'M7 3h10v18H7zM10 7h4M10 11h4M10 15h4', it: 'M6 4h10a2 2 0 0 1 2 2v14H8a2 2 0 0 1-2-2zM9 8h6M9 12h6'
  };
  const svgOf = k => '<svg viewBox="0 0 24 24"><path d="' + (SLOT_SVG[k] || SLOT_SVG.it) + '"/></svg>';
  // ---- biểu tượng trang bị (bản 106): tấm gộp assets/ui/trang_bi.webp, ảnh gốc Nguyệt Ảnh Truyền Thuyết (+ áo choàng, bút, quạt VLTK2) ----
  // fam: { i: ô đầu, n: số ô, codes?: mã bộ đồ }; món đồ chọn ô theo cấp (Lạc Hồng lên một bậc); áo mang bộ đồ thì dùng ảnh đúng bộ đó
  const TBI = /*TBI*/{"cols":16,"rows":15,"fam":{"mu":{"i":0,"n":12},"ao":{"i":12,"n":12},"quan":{"i":24,"n":12},"giay":{"i":36,"n":12},"boi":{"i":48,"n":12},"nhan":{"i":60,"n":12},"vk_dar":{"i":72,"n":14},"vk_ddao":{"i":86,"n":14},"vk_kiem":{"i":100,"n":14},"vk_dao":{"i":114,"n":14},"vk_con":{"i":128,"n":14},"vk_bru":{"i":142,"n":14},"vk_fan":{"i":156,"n":3},"choang":{"i":159,"n":10},"lenh":{"i":169,"n":12},"an":{"i":181,"n":14},"ngua":{"i":195,"n":10},"ao_o":{"i":205,"n":9,"codes":["056a","061a","063a","087a","094a","102a","001a","017a","042a"]},"mu_o":{"i":214,"n":6,"codes":["056a","061a","063a","087a","094a","102a"]},"quan_o":{"i":220,"n":6,"codes":["056a","061a","063a","087a","094a","102a"]}}}/*TBI*/;
  const WFAM = { thanco: 'vk_dar', xichquy: 'vk_ddao', lackiem: 'vk_kiem', thanhphu: 'vk_dao', phudong: 'vk_con', truclam: 'vk_con', thanthi: 'vk_bru', tranlinh: 'vk_bru', bachthao: 'vk_fan' };
  function icoCell(it) {   // ô của món đồ trong tấm gộp trang_bi.webp (-1 = không có ảnh); bản 348 tách ra để vật rơi trên đất dùng chung
    let fam = it.s === 'vk' ? (WFAM[it.f || (CHAR && CHAR.fac)] || 'vk_kiem') : it.s, idx = -1;
    if (it.s === 'ao' && it.o && TBI.fam.ao_o) { const j = TBI.fam.ao_o.codes.indexOf(OUTFIT_CODE[it.o]); if (j >= 0) { fam = 'ao_o'; idx = j; } }
    const F = TBI.fam[fam]; if (!F) return -1;
    if (idx < 0) idx = Math.min(F.n - 1, Math.floor(Math.min(99, it.lv || 1) * F.n / 100) + (it.q >= 3 ? 1 : 0));
    return F.i + idx;
  }
  function icoOf(it) {
    const k = icoCell(it); if (k < 0) return svgOf(it.s);
    const c = k % TBI.cols, r = Math.floor(k / TBI.cols);
    return '<i class="u-ico" style="background-size:' + TBI.cols * 100 + '% ' + TBI.rows * 100 + '%;background-position:' + (c / Math.max(1, TBI.cols - 1) * 100).toFixed(3) + '% ' + (r / Math.max(1, TBI.rows - 1) * 100).toFixed(3) + '%"></i>';
  }
  // ---- biểu tượng vật phẩm nhiệm vụ (bản 252): tấm gộp assets/ui/vat_pham_nv.webp, ảnh gốc Võ Lâm 2 (image/item/other · quest · weapon); chọn ô theo từ khóa trong tên ----
  /*VQI*/const VQI_R = [[/dùi trống/,0],[/mảnh trống|mảnh đồng/,1],[/trống trận/,2],[/trống/,3],[/thiên thư/,4],[/bánh chưng/,5],[/(^|\s)mạ(\s|$)/,6],[/^rice$|lúa|gạo/,7],[/tên đồng|nỏ liên châu/,8],[/lẫy nỏ/,9],[/bó hoa/,10],[/đài sen/,11],[/sen/,12],[/(^|\s)hương|ngọn đèn/,13],[/lửa hiệu/,14],[/đuốc/,15],[/chè xanh/,16],[/búp chè|chè/,6],[/măng/,17],[/cây thuốc/,17],[/lá thuốc|lá ngải|lá chàm|rau/,6],[/lá đa|lá trầu|lá buông|bông lau/,18],[/bản đồ/,19],[/mảnh giấy/,20],[/sách cháy|trang sách/,21],[/sách/,22],[/^scroll$/,23],[/bầu/,24],[/cau/,25],[/dừa/,26],[/mía|nan tre|ống tre|gỗ khô|gỗ nỏ/,27],[/gỗ lim|chiên đàn/,28],[/vỏ cây/,29],[/nón/,30],[/ngao|(^|\s)ốc/,31],[/rối/,32],[/(^|\s)tơ(\s|$)/,33],[/cờ lau/,34],[/cờ sáu|^flag$/,35],[/cờ/,36],[/gương/,37],[/lưỡi cày/,38],[/gióng tre/,39],[/roi sắt|^staff$/,40],[/roi|^whip$/,41],[/^spear$/,42],[/gươm cổ/,43],[/gươm|^sword$/,44],[/giỏ cá/,45],[/^lờ/,46],[/giỏ/,47],[/gàu/,48],[/nước/,49],[/gân/,50],[/dấu chân/,51],[/lông/,51],[/vảy/,52],[/móng rồng/,53],[/quặng/,54],[/sắt/,55],[/lệnh bài/,56],[/(^|\s)ấn(\s|$)/,57],[/phao tiêu/,58],[/^parasol$/,59]], VQI_F = 60, VQI_C = 8, VQI_ROWS = 8;/*VQI*/
  function vqiOf(n) { const s = String(n || '').toLowerCase(); let k = VQI_F; for (const [re, i] of VQI_R) if (re.test(s)) { k = i; break; }
    const c = k % VQI_C, r = (k / VQI_C) | 0;
    return '<i class="u-ico vqi" style="background-size:' + VQI_C * 100 + '% ' + VQI_ROWS * 100 + '%;background-position:' + (c / (VQI_C - 1) * 100).toFixed(3) + '% ' + (r / (VQI_ROWS - 1) * 100).toFixed(3) + '%"></i>'; }
  HK.vqi = vqiOf; HK.icoOf = it => icoOf(it);
  const QN = ['Tân Thủ', 'Đồng', 'Bạc', 'Lạc Hồng', 'Truyền Thuyết'], SLOTN = Object.fromEntries(SLOTS);
  // tổng hệ số giữ như 14 ô cũ (tấn công 2,85 · phòng thủ 3,8 · sinh lực 3,7) để sức mạnh không đổi
  const ATK_SLOT = { vk: 1, nhan: 0.6, boi: 0.5, an: 0.6, lenh: 0.15 }, DEF_SLOT = { mu: 0.65, ao: 1.05, quan: 0.75, giay: 0.55, choang: 0.5, ngua: 0.3 }, HP_SLOT = { choang: 0.9, lenh: 1.1, ao: 0.5, boi: 0.6, ngua: 0.6 };
  function genItem(slot, lv, q, fac) {
    slot = OLD_SLOT[slot] || (SLOTN[slot] ? slot : 'ao');   // nội dung cũ còn gọi ô day / dai / bao / phu
    const f = HK.FAC_ORDER.find(o => o.id === (fac || (CHAR && CHAR.fac))), base = slot === 'vk' ? (f ? f.weapon.split(',')[0] : 'Binh khí') : SLOTN[slot];
    const k = 1 + q * 0.55, it = { id: Math.random().toString(36).slice(2, 9), n: base + ' ' + QN[q], s: slot, lv: Math.max(1, lv | 0), q };
    if (slot === 'vk' && f) it.f = f.id;   // biểu tượng vũ khí theo môn phái
    if (slot === 'ao') { it.o = isStarterAo(it) && f ? f.id : lookFor(lv, q, f && f.id); it.n = 'Áo ' + OUTFIT_NAME[it.o] + ' ' + QN[q]; }   // mỗi áo là một bộ ngoại trang
    if (ATK_SLOT[slot]) it.atk = Math.round((4 + lv * 1.7) * k * ATK_SLOT[slot]);
    if (DEF_SLOT[slot]) it.def = Math.round((2 + lv * 0.95) * k * DEF_SLOT[slot]);
    if (HP_SLOT[slot]) it.hp = Math.round((18 + lv * 9) * k * HP_SLOT[slot]);
    if (HK.TB) HK.TB.roll(it);   // dòng phụ ngẫu nhiên theo phẩm (data/trang_bi.js)
    if (HK.TB && HK.TB.frame) HK.TB.frame(it);   // bản 253: bậc, tên kiếm hiệp, hành, dòng ẩn, chỉ số ±12%
    return it;
  }
  const BAG_PAGE = 30, BAG_PAGES = 5, BAG_MAX = BAG_PAGE * BAG_PAGES - 30;   // bản 255: 30 ô / trang; 30 ô để dành cho dược phẩm, nguyên liệu, vật phẩm nhiệm vụ //   // bản 106: túi 5 trang × 25 ô · bản 252: 7 ô dành cho 7 loại dược phẩm (chung trang với trang bị)
  // ---- áo đổi hình (bản 106): mỗi áo gắn một bộ ngoại trang Nguyệt Ảnh (mã NATT), mặc vào là nhân vật đổi sang bộ đó ----
  // hiện có 9 bộ (tệp assets/outfit/<khoá>.json); áo cấp càng cao càng sang bộ khác; tháo áo thì về bộ của phái
  const OUTFIT_CODE = { thanco: '056a', xichquy: '061a', lackiem: '063a', thanthi: '087a', truclam: '094a', tranlinh: '102a', bachthao: '001a', phudong: '017a', thanhphu: '042a' };
  const OUTFIT_NAME = { thanco: 'Hiệp Khách', xichquy: 'Quân Tử', lackiem: 'Bách Hoa', thanthi: 'Vân Mặc', truclam: 'Vô Vọng', tranlinh: 'Nghiêu Hoa', bachthao: 'Thanh Thảo', phudong: 'Thiết Bổng', thanhphu: 'Hỏa Phủ' };
  // bản 120: mọi áo (trừ áo tân thủ lúc tạo nhân vật) đều là bộ KHÁC bộ của phái mình → mặc vào là thấy đổi ngay, kể cả áo cấp 1–9
  const LOOK_LADDER = ['lackiem', 'thanco', 'xichquy', 'phudong', 'bachthao', 'thanhphu', 'truclam', 'tranlinh', 'thanthi'];
  function lookFor(lv, q, fac) {
    const own = fac || (CHAR && CHAR.fac), L = LOOK_LADDER.filter(k => k !== own);
    return L[Math.min(L.length - 1, Math.floor((lv || 1) / 10) + (q >= 3 ? 1 : 0))];
  }
  const isStarterAo = it => it && it.s === 'ao' && (it.lv || 1) <= 1 && !it.q;   // áo tân thủ: giữ bộ của phái
  const heroLook = () => { if (HK.NH && HK.NH.lookOf && S && CHAR) return HK.NH.lookOf(S, CHAR.fac); const a = S && S.equip && S.equip.ao; return a && OUTFIT_CODE[a.o] ? a.o : (CHAR && CHAR.fac); };
  let lookBusy = 0;
  async function refreshLook() {
    const k = heroLook(), tok = ++lookBusy;
    if (DS.models.hero && DS.models.hero._look !== k) { try { DS.models.hero.remove(); } catch (e) {} delete DS.models.hero; }   // khung hội thoại dựng lại theo bộ mới
    if (PV.model && PV.look !== k) {   // ô xem trước trong túi đồ
      const m = await makeHero(CHAR.fac, CHAR.lp, CHAR.sex, k); if (tok !== lookBusy) return;
      if (PV.model) PV.scene.remove(PV.model.root); PV.model = m; PV.look = k; PV.scene.add(m.root); m.play('idle', true);
    }
    if (G.started && hero.model && G.heroLook !== k && !document.body.classList.contains('ktOn')) {   // nhân vật ngoài bản đồ (đang ngồi trường thi thì để sau)
      const m = await makeHero(CHAR.fac, CHAR.lp, CHAR.sex, k); if (tok !== lookBusy || !hero.model) return;
      const old = hero.model; m.root.scale.setScalar(1); HK.R.scene.add(m.root); m.root.position.copy(old.root.position);
      m.face(hero.theta); if (m.yaw != null) m.yaw = m.wantYaw; m.play('idle', true); old.remove(); hero.model = m; G.heroModel = m; G.heroLook = k;
      if (!gfxSwap) VL.on && VL.on('g', 'lvup2', hero, { follow: true });
    }
  }
  // bản 343: đổi mức Đồ họa → nhân vật của mình đổi giữa bản nhẹ và bản cao của trang phục (nếu bộ đó có bản cao)
  let gfxSwap = false;
  // bản 345: máy chạy chậm → tự hạ một lần, có báo: (1) đang dùng bản cao của trang phục thì về bản nhẹ; (2) vẫn chậm mà Đồ họa = Cao không phải do người chơi tự bấm chọn thì chuyển sang Tự động.
  // Đo bằng đồng hồ thật (không dùng dt đã chặn 50 ms). Chậm = dưới 26 khung/giây (đang dùng bản cao) hoặc dưới 22 (bản nhẹ) suốt 9 giây liền. Người chơi đã tự bấm công tắc / tự chọn mức Đồ họa thì không tự hạ nữa.
  const NVM = G.nvm = { last: 0, acc: 0, n: 0, bad: 0, hold: 0, gap: 2000, fps: 0 };   // gap: khung dài hơn mức này coi là tạm dừng (đổi thẻ, tải), không tính
  function nvMeter(t) {
    const d = t - NVM.last; NVM.last = t;
    if (!(d > 0) || d > NVM.gap || document.hidden || !hero || !hero.model || document.body.classList.contains('talk')) { NVM.acc = NVM.n = 0; return; }
    if (!NVM.hold) NVM.hold = t + 10000; if (t < NVM.hold) return;   // bỏ 10 giây đầu và 10 giây sau mỗi lần hạ (đang tải / dựng lại)
    NVM.acc += d; NVM.n++; if (NVM.acc < 3000) return;
    const fps = NVM.n * 1000 / NVM.acc; NVM.acc = NVM.n = 0; NVM.fps = fps;
    const hi = !!(hero.model.d && hero.model.d.hiOutfit);
    NVM.bad = fps < (hi ? 26 : 22) ? NVM.bad + 1 : 0; if (NVM.bad < 3) return;   // ngưỡng dưới 30 để máy bị giới hạn 30 khung/giây (chế độ tiết kiệm pin) không bị coi là chậm
    NVM.bad = 0; NVM.hold = t + 10000;
    const get = k => { try { return localStorage.getItem(k); } catch (_) { return null; } }, set = (k, v) => { try { localStorage.setItem(k, v); } catch (_) {} };
    if (hi && get('hk.nvCaoTay') !== '1') { set('hk.nvCao', '0'); gfxHero(); HUD.toast('Máy đang chậm: đã tắt "Nhân vật nét cao" (bật lại trong Cài đặt)', 6000); HUD.log && HUD.log('Máy chạy chậm (' + (fps < 1 ? 'dưới 1' : Math.round(fps)) + ' khung/giây) nên đã tắt "Nhân vật nét cao". Có thể bật lại trong Cài đặt.', 'dim'); drawSet(); return; }
    if (CFG.gfx === 'cao' && get('hk.gfxTay') !== '1' && get('hk.gfxHa') !== '1') { set('hk.gfxHa', '1'); CFG.gfx = 'auto'; HK.cfgSave(); HK.R.startGfx(); drawSet(); HUD.toast('Máy đang chậm: đã chuyển Đồ họa sang Tự động (đổi lại trong Cài đặt)', 6000); HUD.log && HUD.log('Máy chạy chậm (' + (fps < 1 ? 'dưới 1' : Math.round(fps)) + ' khung/giây) nên Đồ họa đã chuyển từ Cao sang Tự động. Có thể đổi lại trong Cài đặt.', 'dim'); }
  }
  async function gfxHero() {
    const m = hero && hero.model, d = m && m.d; if (!G.started || !d || !d.hasHi || !VL.hiOn) return;
    if (!!d.hiOutfit === !!VL.hiOn()) return;
    gfxSwap = true; G.heroLook = null; if (PV.model) PV.look = null;
    try { await refreshLook(); } catch (e) { console.warn(e); } gfxSwap = false;
  }
  // bản lưu cũ (14 ô): đổi đồ ô bỏ đi sang ô mới, đổi tên gốc; trùng ô thì cất vào túi
  function migrateGear() {
    migrateGear0(); if (S && (S.gearV || 0) === 5 && HK.TB && HK.TB.migrate6) { HK.TB.migrate6(S); S.gearV = 6; }   // bản 253: khung trang bị mới
  }
  function migrateGear0() {
    if (S && (S.gearV || 0) >= 3 && (S.gearV || 0) < 5 && HK.TB) { if (S.gearV === 3) HK.TB.migrate(S); if (HK.TB.migrate5) HK.TB.migrate5(S); S.gearV = 5; return; }   // bản 240: dòng phụ cho đồ cũ · bản 241: nón, quần cũ có ngoại hình
    if (!S || (S.gearV || 0) >= 3) return;
    if ((S.gearV || 0) < 2) {
      const fix = it => { if (!it) return it; if (OLD_SLOT[it.s]) it.s = OLD_SLOT[it.s]; if (!SLOTN[it.s]) it.s = 'ao';
        for (const [a, b] of OLD_NAME) if (it.n && it.n.indexOf(a + ' ') === 0) { it.n = b + it.n.slice(a.length); break; } return it; };
      const eq = S.equip || {}, ne = {}, extra = [];
      for (const k in eq) { const it = fix(eq[k]); if (!it) continue; if (!ne[it.s]) ne[it.s] = it; else extra.push(it); }
      S.equip = ne; S.bag = (S.bag || []).map(fix).concat(extra);
    }
    // bản 120: áo cấp thấp trước đây mang bộ của phái (mặc vào không thấy đổi) → gán bộ khác; áo tân thủ giữ nguyên
    for (const it of [S.equip.ao, ...S.bag]) if (it && it.s === 'ao' && (!OUTFIT_CODE[it.o] || (it.o === CHAR.fac && !isStarterAo(it)))) {
      it.o = isStarterAo(it) ? CHAR.fac : lookFor(it.lv, it.q, CHAR.fac); it.n = 'Áo ' + OUTFIT_NAME[it.o] + ' ' + (QN[it.q] || '');
    }
    S.gearV = 3; if (HK.TB) { HK.TB.migrate(S); if (HK.TB.migrate5) HK.TB.migrate5(S); S.gearV = 5; }
  }
  const itemPrice = it => Math.round((it.lv * 4 + 6) * (1 + it.q * 1.2));
  function dropGear(m) {
    const ch = m.D.elite ? 0.4 : 0.04; if (Math.random() > ch || S.bag.length >= BAG_MAX) return;
    const r = Math.random(), q = m.D.elite ? (r < 0.025 && m.lvl >= 20 ? 4 : r < 0.15 ? 3 : r < 0.5 ? 2 : 1) : (r < 0.05 ? 2 : r < 0.35 ? 1 : 0);
    const it = genItem(SLOTS[(Math.random() * SLOTS.length) | 0][0], m.lvl, q);
    lootDrop(m, { kind: 'gear', it, name: it.n, col: LOOT_COL[q] || LOOT_COL[0], q });   // bản 346: rơi ra đất, nhân vật tới nhặt
  }
  // ======================= VẬT RƠI TRÊN ĐẤT (bản 346, chủ dự án 12/11/2026) =======================
  // Trang bị và thuốc quái rơi ra nằm trên mặt đất (không còn vào thẳng hành trang kèm chữ bay); nhân vật tới gần 150 đv thì nhặt.
  // Đang tự đánh: hạ xong quái, quanh mình không còn quái đang đuổi thì tự chạy lại nhặt rồi mới tìm quái tiếp.
  // Không mất đồ: nằm quá 60 giây thì vật tự bay về nhân vật; chuyển bản đồ thì nhặt hết trước khi đi. Hành trang đầy thì trang bị nằm lại rồi tan.
  const LOOT = G.loot = [], LOOT_COL = ['#e8eef6', '#6ae08a', '#6cbcff', '#d49cff', '#ffb84a'], LOOT_TEX = {}; let LOOT_SH = null;
  // bản 348 (chủ dự án 12/11: "hình bạn vẽ quá xấu"): vật rơi dùng đúng biểu tượng của món đồ trong hành trang —
  //   trang bị: ô của nó trong assets/ui/trang_bi.webp (ảnh gốc Nguyệt Ảnh Truyền Thuyết / Võ Lâm 2), tách bỏ nền đen quanh món đồ;
  //   thuốc: khung của nó trong assets/ui/duoc_pham.webp. Mỗi ô chỉ dựng ảnh một lần (LOOT_TEX).
  const LOOT_IMG = {}, RX_FRAME = { hp1: 0, hp2: 1, hp3: 2, mp1: 3, mp2: 4, mp3: 5, nv: 6 };
  function lootImg(file, cb) {
    let I = LOOT_IMG[file]; if (!I) { I = LOOT_IMG[file] = { img: new Image(), ok: false, q: [] }; I.img.onload = () => { I.ok = true; for (const f of I.q) f(I.img); I.q = null; }; I.img.src = 'assets/ui/' + file; }
    if (I.ok) cb(I.img); else if (I.q) I.q.push(cb);
  }
  // bỏ nền tối liền với mép ô (loang từ viền vào), giữ phần tối nằm trong món đồ; mép vừa tách làm mờ một nửa
  function lootCut(g, w, h) {
    let D; try { D = g.getImageData(0, 0, w, h); } catch (e) { return; } const d = D.data, N = w * h, seen = new Uint8Array(N), st = [];
    const dark = k => d[k * 4 + 3] < 20 || Math.max(d[k * 4], d[k * 4 + 1], d[k * 4 + 2]) < 62, push = k => { if (!seen[k] && dark(k)) { seen[k] = 1; st.push(k); } };
    for (let x = 0; x < w; x++) { push(x); push((h - 1) * w + x); } for (let y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
    while (st.length) { const k = st.pop(), x = k % w, y = (k / w) | 0; if (x > 0) push(k - 1); if (x < w - 1) push(k + 1); if (y > 0) push(k - w); if (y < h - 1) push(k + w); }
    for (let k = 0; k < N; k++) {
      if (seen[k]) { d[k * 4 + 3] = 0; continue; }
      if (Math.max(d[k * 4], d[k * 4 + 1], d[k * 4 + 2]) >= 96) continue; const x = k % w, y = (k / w) | 0;
      if ((x > 0 && seen[k - 1]) || (x < w - 1 && seen[k + 1]) || (y > 0 && seen[k - w]) || (y < h - 1 && seen[k + w])) d[k * 4 + 3] >>= 1;
    }
    g.putImageData(D, 0, 0);
  }
  function lootTex(o) {
    const cell = o.kind === 'gear' ? icoCell(o.it) : -1, key = o.kind === 'gear' ? 'g' + cell : 'r' + o.id; if (LOOT_TEX[key]) return LOOT_TEX[key];
    const cv = document.createElement('canvas'); cv.width = cv.height = 96; const g = cv.getContext('2d');
    const t = new THREE.CanvasTexture(cv); if (THREE.sRGBEncoding) t.encoding = THREE.sRGBEncoding; LOOT_TEX[key] = t;
    if (o.kind === 'gear' && cell >= 0) lootImg('trang_bi.webp', img => { const cw = img.width / TBI.cols, ch = img.height / TBI.rows; g.drawImage(img, (cell % TBI.cols) * cw, Math.floor(cell / TBI.cols) * ch, cw, ch, 0, 0, 96, 96); lootCut(g, 96, 96); t.needsUpdate = true; });
    else if (o.kind === 'rx' && RX_FRAME[o.id] != null) lootImg('duoc_pham.webp', img => { const fw = img.width / 7; g.drawImage(img, RX_FRAME[o.id] * fw, 0, fw, img.height, 0, 0, 96, 96); t.needsUpdate = true; });
    else {   // món đồ chưa có biểu tượng: bọc vải buộc dây
      g.scale(1.5, 1.5); g.fillStyle = '#8a5a2c'; g.beginPath(); g.moveTo(14, 58); g.quadraticCurveTo(4, 34, 22, 24); g.lineTo(42, 24); g.quadraticCurveTo(60, 34, 50, 58); g.closePath(); g.fill();
      g.fillStyle = '#6a4220'; g.beginPath(); g.moveTo(22, 24); g.lineTo(17, 10); g.lineTo(27, 15); g.lineTo(32, 7); g.lineTo(37, 15); g.lineTo(47, 10); g.lineTo(42, 24); g.closePath(); g.fill();
      g.strokeStyle = '#e8c060'; g.lineWidth = 4; g.beginPath(); g.moveTo(20, 24); g.lineTo(44, 24); g.stroke();
    }
    return t;
  }
  // o: { kind: 'gear', it, name, col, q } | { kind: 'rx', id, n, name, col }
  function lootDrop(m, o) {
    m._ld = (m._ld | 0) + 1;   // nhiều vật rơi từ một con quái thì toả ra các hướng khác nhau, tên khỏi đè lên nhau
    const a = Math.random() * Math.PI * 2 + m._ld * 2.1, r = 60 + Math.random() * 50; let x = m.x + Math.sin(a) * r, z = m.z + Math.cos(a) * r; if (WD.blocked(x, z)) { x = m.x; z = m.z; }
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: lootTex(o), transparent: true, depthWrite: false })); sp.center.set(0.5, 0.06); sp.renderOrder = 4;
    const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: HK.art.glow(), color: new THREE.Color(o.col), transparent: true, opacity: 0.32, blending: THREE.AdditiveBlending, depthWrite: false })); gl.renderOrder = 3;
    const lb = HUD.label('loot', o.name); lb.style.color = o.col;
    // bản 349: bóng đổ tròn mờ dưới vật rơi (một tấm phẳng nằm sát đất; chất liệu dùng chung cho mọi vật)
    if (!LOOT_SH) { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'), q = g.createRadialGradient(32, 32, 2, 32, 32, 31);
      q.addColorStop(0, 'rgba(0,0,0,.95)'); q.addColorStop(0.6, 'rgba(0,0,0,.7)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64);
      LOOT_SH = { geo: new THREE.PlaneGeometry(1, 1), mat: new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, opacity: 0.8, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }) }; }
    const sh = new THREE.Mesh(LOOT_SH.geo, LOOT_SH.mat); sh.rotation.x = -Math.PI / 2; sh.renderOrder = 2;
    Object.assign(o, { x, z, x0: m.x, z0: m.z, y0: (m.T && m.T.h || 120) * 0.5, t: 0, fly: -1, sp, gl, sh, lb, ly: (m._ld % 2) * 20, tried: 0, skip: false, big: o.kind === 'gear' && o.q >= 3 });
    HK.R.scene.add(sh); HK.R.scene.add(gl); HK.R.scene.add(sp); LOOT.push(o); HK.audio.play('coin');
  }
  function lootGive(o) {   // đưa vào hành trang; false = hành trang đầy
    if (o.kind === 'gear') { if (S.bag.length >= BAG_MAX) return false; S.bag.push(o.it); HUD.log('Nhặt được: ' + o.it.n + ' (cấp ' + o.it.lv + ').', 'loot'); }
    else { S.rx[o.id] = rxN(o.id) + o.n; HUD.log('Nhặt được: ' + RX_DEF[o.id].n + (o.n > 1 ? ' ×' + o.n : '') + '.', 'loot'); }
    return true;
  }
  function lootRemove(o) { HK.R.scene.remove(o.sp); HK.R.scene.remove(o.gl); HK.R.scene.remove(o.sh); o.sp.material.dispose(); o.gl.material.dispose(); HUD.drop(o.lb); const i = LOOT.indexOf(o); if (i >= 0) LOOT.splice(i, 1); }
  function lootAll() { for (const o of LOOT.slice()) { lootGive(o); lootRemove(o); } }   // chuyển bản đồ: nhặt hết trước khi đi
  // vật gần nhất mà chế độ tự đánh nên chạy lại nhặt
  function lootNear(r) { let best = null, bd = r; for (const o of LOOT) { if (o.skip || o.fly >= 0 || o.t < 350) continue; const d = Math.hypot(o.x - hero.x, o.z - hero.z); if (d < bd) { bd = d; best = o; } } return best; }
  function lootTick(dt) {
    if (!LOOT.length) return; const alive = !hero.dead && S.hp > 0, hy = WD.height(hero.x, hero.z) + 90;
    for (let i = LOOT.length - 1; i >= 0; i--) {
      const o = LOOT[i]; o.t += dt; let x = o.x, z = o.z, y = WD.height(o.x, o.z), s = 1;
      if (o.fly >= 0) {   // đang bay về tay nhân vật
        o.fly += dt; const k = Math.min(1, o.fly / 240); x = o.x + (hero.x - o.x) * k; z = o.z + (hero.z - o.z) * k; y = y + (hy - y) * k + Math.sin(k * Math.PI) * 60; s = 1 - 0.55 * k;
        if (k >= 1) { lootRemove(o); continue; }
      } else {
        if (o.t < 380) { const k = o.t / 380; x = o.x0 + (o.x - o.x0) * k; z = o.z0 + (o.z - o.z0) * k; y += o.y0 * (1 - k) + Math.sin(k * Math.PI) * 110; }   // văng ra từ xác quái
        else y += Math.abs(Math.sin((o.t - 380) * 0.006)) * Math.max(0, 16 - (o.t - 380) * 0.02);                                                      // nảy vài cái rồi nằm yên
        const d = Math.hypot(o.x - hero.x, o.z - hero.z);
        if (alive && o.t > 380 && (d < 150 || o.t > 60000)) {
          if (lootGive(o)) { o.fly = 0; HK.audio.play('coin'); }
          else { o.skip = true; if (HK.now - (G.lootFullT || 0) > 5000) { G.lootFullT = HK.now; HUD.log('Hành trang đầy — không nhặt được ' + o.name + '.', 'loot'); } if (o.t > 60000) { lootRemove(o); continue; } }
        }
        if (o.t > 50000 && o.fly < 0) s = 0.75 + 0.25 * Math.abs(Math.sin(o.t * 0.012));   // sắp hết giờ: nhấp nháy
      }
      // bản 349 (chủ dự án 12/11): biểu tượng thu nhỏ lại (trang bị 80 → 52, phẩm cao 92 → 60, thuốc 66 → 44) và có bóng dưới chân
      const sz = (o.kind === 'gear' ? (o.big ? 60 : 52) : 44) * s; o.sp.scale.set(sz, sz, 1); o.sp.position.set(x, y, z);
      const gs = (o.big ? 150 : 86) * (0.9 + 0.1 * Math.sin(o.t * 0.005)) * s; o.gl.scale.set(gs, gs, 1); o.gl.position.set(x, y + sz * 0.3, z);
      const gy = WD.height(x, z), hk = Math.max(0.35, 1 - Math.max(0, y - gy) / 220);   // vật càng cao bóng càng nhỏ
      o.sh.scale.set(sz * 1.1 * hk, sz * 0.55 * hk, 1); o.sh.position.set(x, gy + 2, z);
      HUD.place(o.lb, x, y + sz + 8 + o.ly, z,   // ly: hai vật rơi cạnh nhau thì tên so le, khỏi đè lên nhau
        o.fly < 0 && o.t > 380 && Math.hypot(x - hero.x, z - hero.z) < 1500);
    }
  }

  // ======================= DƯỢC PHẨM (bản 239) =======================
  // Sinh lực không tự hồi: uống thuốc (Z) / trà (X), nhặt từ quái hoặc mua ở Thầy Lang; nằm chung trang với trang bị trong Hành Trang.
  const RX_DEF = {
    hp1: { n: 'Cao Lá Nam', k: 'hp', v: 0.25, p: 12, d: 'Cao thuốc nam nấu từ lá rừng.' },
    hp2: { n: 'Hoạt Huyết Tán', k: 'hp', v: 0.45, p: 40, d: 'Bột tam thất, nghệ, ngải cứu — cầm máu, liền thương.' },
    hp3: { n: 'Sâm Ngọc Linh Hoàn', k: 'hp', v: 0.7, p: 110, d: 'Hoàn sâm quý núi Ngọc Linh, cứu người trọng thương.' },
    mp1: { n: 'Trà Tâm Sen', k: 'mp', v: 0.3, p: 12, d: 'Trà tim sen Đồng Tháp, tĩnh tâm định khí.' },
    mp2: { n: 'Ích Khí Tán', k: 'mp', v: 0.5, p: 40, d: 'Đảng sâm, hoài sơn, cam thảo — bổ khí, dưỡng nội lực.' },
    mp3: { n: 'Thanh Tâm Đan', k: 'mp', v: 0.8, p: 110, d: 'Đan luyện từ sâm và mật ong rừng, hồi gần cạn nội lực.' },
    nv: { n: 'Ngũ Vị Hoàn', k: 'all', v: 0.5, p: 180, d: 'Hoàn năm vị quý, hồi cả sinh lực lẫn nội lực.' }
  };
  const RX_ORD = ['hp1', 'hp2', 'hp3', 'mp1', 'mp2', 'mp3', 'nv'], RX_CD = 1800; G.rxCd = { hp: 0, mp: 0 };
  const rxN = id => (S.rx && S.rx[id]) | 0;
  const rxLab = R => R.k === 'hp' ? 'hồi ' + Math.round(R.v * 100) + '% sinh lực' : R.k === 'mp' ? 'hồi ' + Math.round(R.v * 100) + '% nội lực' : 'hồi ' + Math.round(R.v * 100) + '% sinh lực và nội lực';
  function rxUse(id, manual) {
    const R = RX_DEF[id]; if (!R || hero.dead || S.hp <= 0) return false;
    if (rxN(id) <= 0) { if (manual) HUD.toast('Hết ' + R.n + ' — mua thêm ở Thầy Lang'); return false; }
    const ks = R.k === 'all' ? ['hp', 'mp'] : [R.k]; if (ks.some(k => HK.now < G.rxCd[k])) { if (manual) HUD.toast('Thuốc chưa ngấm, đợi chút'); return false; }
    const st = stats(), y = WD.height(hero.x, hero.z);
    if (ks.includes('hp')) { const v = Math.round(st.maxHp * R.v); S.hp = Math.min(st.maxHp, S.hp + v); HUD.float(hero.x, y + 210, hero.z, '+' + HK.fmt(v), '#7cf08a'); }
    if (ks.includes('mp')) { const v = Math.round(st.maxMp * R.v); S.mp = Math.min(st.maxMp, (S.mp || 0) + v); HUD.float(hero.x + 30, y + 180, hero.z, '+' + HK.fmt(v), '#8fc8ff'); }
    for (const k of ks) G.rxCd[k] = HK.now + RX_CD;
    S.rx[id] = rxN(id) - 1; HK.audio.play('coin'); if (P.on) drawPanel(); hudTick(); return true;
  }
  // chọn thuốc vừa đủ: loại nhỏ nhất hồi đủ phần thiếu, không có thì loại lớn nhất còn lại; cuối cùng là Ngũ Vị Hoàn
  function rxPick(k) {
    const st = stats(), miss = k === 'hp' ? st.maxHp - S.hp : st.maxMp - (S.mp || 0), max = k === 'hp' ? st.maxHp : st.maxMp;
    const own = RX_ORD.filter(id => RX_DEF[id].k === k && rxN(id) > 0); if (!own.length) return rxN('nv') > 0 ? 'nv' : null;
    return own.find(id => RX_DEF[id].v * max >= miss) || own[own.length - 1];
  }
  function rxQuick(k, manual) { const id = rxPick(k); if (!id) { if (manual) HUD.toast(k === 'hp' ? 'Hết thuốc hồi sinh lực' : 'Hết thuốc hồi nội lực'); return false; } return rxUse(id, manual); }
  G.rxUse = rxUse; G.rxQuick = rxQuick; G.RX = RX_DEF;
  // tự uống khi máu dưới 35% / nội lực dưới 20% (tắt được trong Cài đặt)
  function rxAuto() {
    if (CFG.autoRx === false || hero.dead || S.hp <= 0 || HUD.dlgOpen) return; const st = stats();
    if (S.hp < st.maxHp * 0.35 && HK.now >= G.rxCd.hp) rxQuick('hp');
    if ((S.mp || 0) < st.maxMp * 0.2 && HK.now >= G.rxCd.mp && (autoFight || HK.now - lastHurt < 6000)) rxQuick('mp');
  }
  // quái rơi thuốc: quái thường 14%, tinh anh 70% (1–3 lọ); quái cấp cao rơi loại mạnh hơn
  function dropRx(m) {
    const el = !!m.D.elite; if (Math.random() > (el ? 0.7 : 0.14)) return;
    const n = el ? 1 + ((Math.random() * 3) | 0) : 1, t = m.lvl >= 45 && Math.random() < 0.4 ? 3 : m.lvl >= 18 && Math.random() < 0.5 ? 2 : 1;
    const id = el && Math.random() < 0.12 ? 'nv' : (Math.random() < 0.55 ? 'hp' : 'mp') + t;
    lootDrop(m, { kind: 'rx', id, n, name: RX_DEF[id].n + (n > 1 ? ' ×' + n : ''), col: RX_DEF[id].k === 'mp' ? '#8fc8ff' : '#ff9a8a' });   // bản 346: thuốc cũng rơi ra đất
  }
  function rxPop(id) {
    const R = RX_DEF[id], pop = $('iPop'); pop.innerHTML = '';
    { const ic = HK.mk('div', 'pico u-cell has rxc ' + R.k); ic.innerHTML = '<i class="rxi ' + R.k + ' ' + id + '"></i>'; pop.appendChild(ic); }
    pop.appendChild(HK.mk('h4', R.k === 'mp' ? 'qc2' : R.k === 'all' ? 'qc3' : 'qc1', R.n)); pop.appendChild(HK.mk('div', 'sub', 'Dược phẩm · đang có ' + rxN(id) + ' · ' + R.p + ' bạc/lọ'));
    pop.appendChild(HK.mk('div', 'ln', R.d)); pop.appendChild(HK.mk('div', 'ln', 'Công dụng: ' + rxLab(R) + '.'));
    const bt = HK.mk('div', 'bt'), btn = (t, f, gh) => { const b = HK.mk('button', gh ? 'gh' : '', t); b.type = 'button'; b.onclick = f; bt.appendChild(b); };
    btn('Dùng', () => { rxUse(id, true); rxPop(id); });
    const buy = n => { const c = R.p * n; if (S.silver < c) return HUD.toast('Không đủ bạc (cần ' + HK.fmt(c) + ')'); S.silver -= c; S.rx[id] = rxN(id) + n; HK.audio.play('coin'); HUD.log('Mua ' + n + ' ' + R.n + ' (−' + HK.fmt(c) + ' bạc).', 'loot'); save(); drawPanel(); rxPop(id); };
    void buy; pop.appendChild(HK.mk('div', 'ln', 'Mua ở Thầy Lang: Văn Lang, Cổ Loa, Hoa Lư, Thăng Long, Đồ Bàn.')); btn('Đóng', () => { pop.hidden = true; }, true);
    pop.appendChild(bt); pop.hidden = false;
  }

  // ======================= THẦY LANG — TIỆM THUỐC (bản 242) =======================
  // Văn Lang, Cổ Loa, Thăng Long, Đồ Bàn: thêm NPC "Thầy Lang" cạnh chợ / bến; Hoa Lư: Thầy Lang Núi Đá có sẵn mở tiệm.
  const THAYLANG = {
    vanlang: { name: 'Thầy Lang Văn Lang', at: () => ({ x: WD.spawn.x + 480, z: WD.spawn.z - 40 }) },
    coloa: { name: 'Thầy Lang Loa Thành', near: 'bahang', d: [320, 90] },
    thanglong: { name: 'Thầy Lang Phố Thuốc Bắc', near: 'bahangtl', d: [300, 80] },
    doban: { name: 'Thầy Lang Chà Bàn', at: () => ({ x: WD.spawn.x + 420, z: WD.spawn.z - 60 }) },
    hoalu: { id: 'thaylanghl' }
  };
  const TL_LINES = [['Thầy Lang', 'Thuốc nam ta tự hái, tự sao. Đi đường xa nhớ mang theo cao lá, trà sen.'], ['Thầy Lang', 'Máu chảy không tự cầm đâu. Bị thương thì uống thuốc, đừng cố.'], ['Thầy Lang', 'Sâm Ngọc Linh quý lắm, để dành lúc nguy mới dùng.']];
  function placeThayLang() {
    const T = THAYLANG[S.map]; if (!T || !WD.npcs) return;
    if (T.id) { const n = WD.npcs.find(n => n.id === T.id); if (n) { n.shop = 'rx'; n.q = 1; } return; }
    if (WD.npcs.some(n => n.id === 'thaylang')) return;
    const a = T.at ? T.at() : (n => n ? { x: n.x + T.d[0], z: n.z + T.d[1] } : { x: WD.spawn.x + 400, z: WD.spawn.z })(WD.npcs.find(n => n.id === T.near));
    const others = WD.npcs.concat(WD.objs || []), ok = (x, z) => {
      for (let i = 0; i < 12; i++) { const t = i / 12 * Math.PI * 2; if (WD.blocked(x + Math.sin(t) * 110, z + Math.cos(t) * 110)) return false; }
      return !WD.blocked(x, z) && !others.some(o => Math.hypot(o.x - x, o.z - z) < 230);
    };
    let p = null; for (let r = 0; r <= 1400 && !p; r += 60) for (let k = 0; k < Math.max(1, r / 30) && !p; k++) { const t = k / Math.max(1, r / 30) * Math.PI * 2, x = a.x + Math.sin(t) * r, z = a.z + Math.cos(t) * r; if (ok(x, z)) p = { x, z }; }
    p = p || a; const face = Math.atan2(WD.spawn.x - p.x, WD.spawn.z - p.z);
    WD.npcs.push({ id: 'thaylang', name: T.name, x: Math.round(p.x), z: Math.round(p.z), face, body: 'glb/cugia~h120', q: 1, shop: 'rx' });
  }
  function rxShop(n) {
    G.dlgFocus = null; const box = $('shopDlg'); if (!box) return; const qty = {};
    $('shopT').textContent = n.name; $('shopS').textContent = 'Tiệm thuốc nam · bấm − / + để chọn số lượng rồi Mua';
    const draw = () => {
      const L = $('shopL'); L.innerHTML = '';
      for (const id of RX_ORD) {
        const R = RX_DEF[id], q = qty[id] || 1, row = HK.mk('div', 'shRow ' + R.k);
        row.innerHTML = '<i class="rxi ' + R.k + ' ' + id + '"></i><div class="shN"><b>' + R.n + '</b><span>' + rxLab(R) + ' · đang có ' + rxN(id) + '</span></div><div class="shP"><b>' + HK.fmt(R.p) + '</b> bạc</div>';
        const st = HK.mk('div', 'shQ'), mk = (t, d) => { const b = HK.mk('button', '', t); b.type = 'button'; b.setAttribute('aria-label', (d > 0 ? 'Thêm ' : 'Bớt ') + Math.abs(d)); b.onclick = () => { qty[id] = Math.max(1, Math.min(99, q + d)); draw(); }; return b; };
        st.append(mk('−', -1), HK.mk('em', '', String(q)), mk('+', 1), mk('+10', 10));
        const buy = HK.mk('button', 'btn pri shB', 'Mua · ' + HK.fmt(R.p * q)); buy.type = 'button'; buy.disabled = S.silver < R.p * q;
        buy.onclick = () => { const c = R.p * q; if (S.silver < c) return HUD.toast('Không đủ bạc'); S.silver -= c; S.rx[id] = rxN(id) + q; qty[id] = 1; HK.audio.play('coin'); HUD.log('Mua ' + q + ' ' + R.n + ' (−' + HK.fmt(c) + ' bạc).', 'loot'); HUD.toast('Đã mua ' + q + ' ' + R.n); save(); hudTick(); draw(); };
        row.append(st, buy); L.appendChild(row);
      }
      $('shopM').innerHTML = 'Bạc: <b>' + HK.fmt(S.silver) + '</b>';
    };
    draw(); box.hidden = false; HUD.askOpen = true;
    const close = () => { box.hidden = true; HUD.askOpen = false; document.removeEventListener('keydown', kd, true); }, kd = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
    document.addEventListener('keydown', kd, true); $('shopX').onclick = close; box.onclick = e => { if (e.target === box) close(); };
  }
  G.rxShop = rxShop;

  // ======================= LÁI ĐÒ GỘP (bản 280) =======================
  // Nhiều NPC chở đi các hướng đứng gần nhau (≤ 1200) → gộp thành một người, bấm vào thì chọn bến muốn đi.
  // Người được giữ: ưu tiên người có trong nhiệm vụ (giao / nhận việc), rồi người có tên "Lái Đò". Người bị gộp chỉ xoá khi không dính nhiệm vụ nào.
  function ferryUsed() {
    const u = new Set(); for (const q of HK.QUESTS || []) { u.add(q.from); u.add(q.to); u.add(q.glow); }
    for (const q of (HK.SQ && HK.SQ.list) || []) { u.add(q.giver); for (const st of q.steps || []) { u.add(st.npc); u.add(st.to); } }
    return u;
  }
  const isFerry = n => !!n.travel || /Lái Đò|^Đò |^Thuyền /.test(n.name || '');
  function mergeFerries() {
    const L = WD.npcs; if (!L || !L.length) return; const used = ferryUsed(), F = L.filter(isFerry), seen = new Set();
    for (const a of F) {
      if (seen.has(a)) continue; const grp = [a]; seen.add(a);
      for (let i = 0; i < grp.length; i++) for (const b of F) if (!seen.has(b) && Math.hypot(b.x - grp[i].x, b.z - grp[i].z) < 1200) { seen.add(b); grp.push(b); }
      const opts = grp.filter(n => n.travel).map(n => Object.assign({ who: n.name }, n.travel)); if (!opts.length || grp.length < 2) continue;
      const host = grp.find(n => used.has(n.id) && /Đò|Thuyền/.test(n.name || '')) || grp.find(n => used.has(n.id)) || grp.find(n => /Lái Đò/.test(n.name || '')) || grp.find(n => n.q) || grp[0];
      host.travels = opts; if (!host.travel) host.travel = opts[0]; host.q = 1;
      for (const n of grp) if (n !== host && !used.has(n.id)) n._gone = true;
    }
    WD.npcs = L.filter(n => !n._gone);
  }
  const ferryOpts = n => (n.travels || (n.travel ? [n.travel] : [])).filter(t => questDone(t.need));
  const ferryLabel = t => (t.ask || ('Đi ' + ((HK.MAPS[t.map] || {}).name || t.map))).replace(/\?\s*$/, '');
  function ferryGo(t) { if (HK.travelGate && HK.travelGate(t.map, t.entry) === false) return; travel(t.map, t.entry); }
  // bảng chọn bến
  function ferryMenu(n, opts) {
    let box = $('ferryDlg');
    if (!box) { box = HK.mk('div', ''); box.id = 'ferryDlg'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); document.body.appendChild(box);
      const st = document.createElement('style'); st.textContent = '#ferryDlg{position:fixed;inset:0;z-index:26;display:grid;place-items:center;background:rgba(10,4,2,.45)}#ferryDlg[hidden]{display:none}#ferryDlg .fdBox{width:min(400px,calc(100% - 32px));padding:18px;border:1px solid var(--gold);border-radius:12px;background:linear-gradient(180deg,rgba(78,26,16,.97),rgba(34,12,8,.97));box-shadow:0 10px 40px rgba(0,0,0,.6);text-align:center}#ferryDlg h3{margin:0 0 4px;font:700 22px "Dancing Script",var(--f-disp);color:var(--gold2)}#ferryDlg p{margin:0 0 12px;font-size:13px;color:var(--muted)}#ferryDlg .fdL{display:flex;flex-direction:column;gap:8px}#ferryDlg .fdL button{display:flex;flex-direction:column;align-items:flex-start;text-align:left;padding:10px 14px;border-radius:8px;border:1px solid rgba(217,164,65,.55);background:linear-gradient(180deg,#5a1d14,#2c110c);color:#ffe8b8;font:700 15px var(--f-body);cursor:pointer}#ferryDlg .fdL button:hover{border-color:var(--gold2)}#ferryDlg .fdL button small{font:500 12px var(--f-body);color:#d8c090;margin-top:2px}#ferryDlg .fdL button.q{border-color:#ffd24a;box-shadow:0 0 10px rgba(255,210,74,.35)}#ferryDlg .fdL button.x{align-items:center;background:transparent;color:var(--muted)}';
      document.head.appendChild(st); }
    const q = Q(), qm = q ? qMap(q) : null;
    box.innerHTML = '<div class="fdBox"><h3></h3><p>Người muốn đi đâu?</p><div class="fdL"></div></div>'; box.querySelector('h3').textContent = n.name;
    const Lx = box.querySelector('.fdL'), close = () => { box.hidden = true; HUD.askOpen = false; };
    for (const t of opts) { const b = HK.mk('button', ''); b.type = 'button'; b.append(HK.mk('span', '', ferryLabel(t)), HK.mk('small', '', t.sub || ((HK.MAPS[t.map] || {}).name || ''))); if (q && (t.map === qm && qm !== S.map || ferryNeed(q, t))) { b.classList.add('q'); b.firstChild.textContent += '  · Nhiệm vụ'; } b.onclick = () => { close(); ferryGo(t); }; Lx.appendChild(b); }
    const x = HK.mk('button', 'x', 'Ở lại'); x.type = 'button'; x.onclick = close; Lx.appendChild(x);
    box.onclick = e => { if (e.target === box) close(); }; box.hidden = false; HUD.askOpen = true;
  }
  // nhiệm vụ cùng bản đồ nhưng ở bờ bên kia (không có đường bộ): đò nào đưa tới được chỗ đó
  function ferryNeed(q, t) {
    if (!q || t.map !== S.map || !WD.entries) return false; const e = WD.entries[t.entry]; if (!e) return false;
    const w = questInfo().where; if (!w) return false; return !WD.findPath(hero.x, hero.z, w.x, w.z) && !!WD.findPath(e.x, e.z, w.x, w.z);
  }
  // tìm người chở đò trên bản đồ này đưa tới bản đồ mp (hoặc bờ bên kia có chỗ w), đi bộ tới được
  function ferryFor(mp, w) {
    let best = null, bd = 1e18;
    for (const n of G.npcs) { if (n.isObj || (n.model && n.model.root && n.model.root.visible === false)) continue;
      const ok = ferryOpts(n).some(t => mp ? t.map === mp : (t.map === S.map && WD.entries && WD.entries[t.entry] && WD.findPath(WD.entries[t.entry].x, WD.entries[t.entry].z, w.x, w.z)));
      if (!ok) continue; const d = Math.hypot(n.x - hero.x, n.z - hero.z); if (d < bd && WD.findPath(hero.x, hero.z, n.x, n.z)) { bd = d; best = n; } }
    return best;
  }
  // cấp kỹ năng: mỗi cấp nhân vật được 1 điểm, mỗi cấp chiêu +6% sát thương
  const skLv = id => (S && S.sk && S.sk[id]) || 1;
  const skMul = id => 1 + 0.06 * (skLv(id) - 1);
  const skPts = () => { const tot = S.lv, used = Object.values(S.sk || {}).reduce((a, v) => a + Math.max(0, v - 1), 0); return { tot, free: tot - used }; };

  const P = { tab: 'bag', side: 'bag', f: 'all', pg: {}, kpg: 0, info: 'base', g: 'eq', sel: null, on: false, page: 0, pageIt: 0 };
  const PV = { scene: null, cam: null, model: null, theta: 0.3, loading: false };
  function pvInit() {
    if (PV.scene) return;
    const sc = PV.scene = new THREE.Scene();
    const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d');
    const gr = g.createRadialGradient(512, 300, 40, 512, 260, 620); gr.addColorStop(0, '#2a4f86'); gr.addColorStop(0.5, '#132a52'); gr.addColorStop(1, '#060f22'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 420; i++) { const x = Math.random() * 1024, y = Math.random() * 512, r = Math.random() < 0.06 ? 1.6 : Math.random() * 0.9 + 0.2; g.fillStyle = 'rgba(220,235,255,' + (0.3 + Math.random() * 0.7).toFixed(2) + ')'; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); }
    g.fillStyle = 'rgba(8,16,34,.9)'; g.beginPath(); g.moveTo(0, 512); for (let x = 0; x <= 1024; x += 32) g.lineTo(x, 470 - Math.sin(x * 0.011) * 18 - Math.sin(x * 0.031) * 8); g.lineTo(1024, 512); g.fill();
    void c; const ctx = new THREE.TextureLoader().load('assets/ui/bag_center.webp'); ctx.encoding = THREE.sRGBEncoding; ctx.minFilter = THREE.LinearFilter; ctx.generateMipmaps = false; sc.background = ctx;
    sc.add(new THREE.HemisphereLight(0xdfeaff, 0x30405a, 1.0)); const d = new THREE.DirectionalLight(0xffffff, 0.9); d.position.set(200, 400, 500); sc.add(d);
    const gc = document.createElement('canvas'); gc.width = gc.height = 128; const gg = gc.getContext('2d'), rr = gg.createRadialGradient(64, 64, 4, 64, 64, 64); rr.addColorStop(0, 'rgba(0,0,0,.55)'); rr.addColorStop(0.55, 'rgba(0,0,0,.2)'); rr.addColorStop(1, 'rgba(0,0,0,0)'); gg.fillStyle = rr; gg.fillRect(0, 0, 128, 128);
    const disc = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(gc), transparent: true, depthWrite: false })); disc.rotation.x = -Math.PI / 2; disc.position.y = 1.5; disc.scale.set(0.75, 0.45, 1); sc.add(disc);
    const dc = document.createElement('canvas'); dc.width = dc.height = 512; HK.drawDrum(dc.getContext('2d'), 512, 'rgba(255,214,140,.95)', ['#6a4220', '#24140a']); const dt2 = new THREE.CanvasTexture(dc); dt2.encoding = THREE.sRGBEncoding;
    const drum = new THREE.Mesh(new THREE.CircleGeometry(130, 64), new THREE.MeshLambertMaterial({ map: dt2, color: 0x8a7462 })); drum.rotation.x = -Math.PI / 2; drum.position.y = 0.5; void drum;
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(131, 137, 16, 64, 1, true), new THREE.MeshLambertMaterial({ color: 0x4a3018 })); rim.position.y = -8.5; void rim;
    PV.cam = new THREE.PerspectiveCamera(30, innerWidth / innerHeight, 10, 6000);
    const el = $('pView'); let drag = null;
    el.addEventListener('pointerdown', e => { drag = e.clientX; try { el.setPointerCapture(e.pointerId); } catch (_) {} });
    el.addEventListener('pointermove', e => { if (drag == null) return; PV.theta += (e.clientX - drag) * 0.012; drag = e.clientX; });
    const up = () => { drag = null; }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  }
  async function pvModel() {
    if (PV.model || PV.loading) return; PV.loading = true;
    try { PV.model = await makeHero(CHAR.fac, CHAR.lp, CHAR.sex, heroLook()); PV.look = heroLook(); PV.scene.add(PV.model.root); PV.model.play('idle', true); PV.model.root.position.set(0, 0, 0); } catch (e) { console.warn(e); }
    PV.loading = false;
  }
  function pvTick(dt) {
    if (!P.on || !PV.cam || P.tab !== 'bag') return;
    const r = $('pView').getBoundingClientRect(), cam = PV.cam;
    if (r.width < 10) return;
    HK.R.alt = { scene: PV.scene, camera: PV.cam, rect: { x: r.left, y: r.top, w: r.width, h: r.height } };
    cam.aspect = r.width / r.height;
    const mh = PV.model && PV.model.height ? PV.model.height : 190, visH = mh * 1.42, dist = visH / (2 * Math.tan(15 * Math.PI / 180));   // bản 256: nhân vật to hơn
    cam.position.set(0, mh * 0.57, dist); cam.lookAt(0, mh * 0.57, 0); cam.clearViewOffset(); cam.updateProjectionMatrix();
    if (PV.model) { PV.model.face(PV.theta); PV.model.update(dt); PV.model.root.position.set(0, 0, 0); }
  }
  // toạ độ theo bản vẽ 1536×1024 → phần trăm
  const pct = (el, x0, y0, x1, y1) => { Object.assign(el.style, { left: (x0 / 15.36) + '%', top: (y0 / 10.24) + '%', width: ((x1 - x0) / 15.36) + '%', height: ((y1 - y0) / 10.24) + '%' }); return el; };
  const ROWS = [[168, 283], [288, 398], [402, 510], [513, 612], [615, 712], [714, 815], [817, 918]];
  function openPanel(tab) {
    if (!G.started || HUD.dlgOpen) return;
    P.tab = tab || P.tab; P.on = true;
    $('pnl').hidden = false; $('iPop').hidden = true; $('hud').classList.add('talk'); document.body.classList.add('talk');
    pvInit(); pvModel(); HK.audio.play('open');
    drawPanel();
  }
  function closePanel() { P.on = false; $('pnl').hidden = true; HK.R.alt = null; $('hud').classList.remove('talk'); document.body.classList.remove('talk'); save(); }
  function drawPanel() {
    const st = stats();
    $('pf').classList.toggle('skm', P.tab === 'skill');
    $('pBag').hidden = P.tab !== 'bag'; $('pSkill').hidden = P.tab !== 'skill';
    $('pTitle').textContent = P.tab === 'bag' ? ({ info: 'Nhân Vật', kho: 'Kho Đồ' })[P.side] || 'Hành Trang' : 'Võ Công';
    document.querySelectorAll('#pSide button').forEach(b => b.setAttribute('aria-pressed', P.tab === 'skill' ? b.dataset.t === 'skill' : b.dataset.t === (P.side || 'bag')));
    if (P.tab !== 'bag') HK.R.alt = null;
    if (P.tab === 'bag') drawBag(st); else drawSkills();
  }
  // ======================= HÀNH TRANG BẢN 255: danh sách theo thẻ lọc, ô, kho, thuộc tính =======================
  const KHO_PAGE = 42, KHO_PAGES = 2, KHO_MAX = KHO_PAGE * KHO_PAGES;
  const tierN = it => (HK.TB && HK.TB.tierOf && !it.dk ? HK.TB.tierOf(it.lv) : Math.max(0, Math.min(9, Math.floor((it.lv || 1) / 10)))) + 1;
  { const k = VQI_R.find(([re]) => re.test('lưỡi cày')); if (k) VQI_R.unshift([/huyền tinh/, k[1]]); }
  function questStacks() { const c = {}; for (const n of (S.items || [])) c[n] = (c[n] || 0) + 1; return Object.keys(c).map(n => ({ qi: n, n: c[n] })); }
  function useStacks() { const L = RX_ORD.filter(id => rxN(id) > 0).map(id => ({ rx: id })); const ht = (S.tb && S.tb.ht) | 0; if (ht > 0) L.push({ mat: 'ht', n: ht }); return L; }
  function bagList(f) { const u = useStacks(), m = questStacks(); return f === 'use' ? u : f === 'eq' ? S.bag.slice() : f === 'misc' ? m : u.concat(S.bag, m); }
  const bagUsed = () => useStacks().length + S.bag.length + questStacks().length;
  function itemScore(it) {
    const b = k => HK.TB ? HK.TB.base(it, k) : it[k] || 0, base = Math.round(b('atk') * 2.2 + b('def') * 2.6 + b('hp') * 0.35); let ex = 0;
    for (const [a, v] of [...(it.x || []), ...(it.hx || [])]) { const A = HK.TB && HK.TB.AF && HK.TB.AF[a]; ex += A && A.flat ? v * 12 : v * 900 * (1 + (it.lv || 1) / 25); }
    return { base, total: Math.round(base + ex) };
  }
  function bagCell(en, khoMode) {
    if (en.rx) { const id = en.rx, R = RX_DEF[id], c = rxN(id), b = HK.mk('button', 'u-cell has rxc ' + R.k); b.type = 'button'; b.innerHTML = '<i class="rxi ' + R.k + ' ' + id + '"></i>'; b.appendChild(HK.mk('em', '', '×' + c)); b.appendChild(HK.mk('small', '', R.n)); b.title = R.n + ' — ' + rxLab(R) + ' (bấm đúp để dùng)'; b.onclick = () => rxPop(id); b.ondblclick = () => rxUse(id, true); return b; }
    if (en.mat) { const b = HK.mk('button', 'u-cell has q2 qit'); b.type = 'button'; b.innerHTML = vqiOf('huyền tinh'); b.appendChild(HK.mk('em', '', '×' + HK.fmt(en.n))); b.appendChild(HK.mk('small', '', 'Huyền Tinh'));
      b.title = 'Huyền Tinh — nguyên liệu cường hoá (bấm đúp để mở Cường hoá)'; b.onclick = () => HUD.toast('Huyền Tinh ×' + HK.fmt(en.n) + ' · nguyên liệu cường hoá trang bị'); b.ondblclick = () => { if (HK.TB) HK.TB.open('cuong'); }; return b; }
    if (en.qi) { const b = HK.mk('button', 'u-cell has q2 qit'); b.type = 'button'; b.innerHTML = vqiOf(en.qi); if (en.n > 1) b.appendChild(HK.mk('em', '', '×' + en.n)); b.appendChild(HK.mk('small', '', en.qi)); b.title = en.qi + ' — vật phẩm nhiệm vụ'; b.onclick = () => HUD.toast(en.qi + ' · vật phẩm nhiệm vụ'); return b; }
    const it = en, b = HK.mk('button', 'u-cell has q' + it.q + (HK.TB && HK.TB.canWear && !HK.TB.canWear(it) ? ' nolv' : '')); b.type = 'button'; b.innerHTML = icoOf(it);
    b.appendChild(HK.mk('b', 'u-tier', 'Bậc ' + tierN(it))); b.appendChild(HK.mk('em', '', String(it.lv))); if (it.e) b.appendChild(HK.mk('i', 'u-enh', '+' + it.e));
    b.title = it.n + (khoMode ? ' (bấm đúp để cất vào kho)' : ' (bấm đúp để mặc)'); b.setAttribute('aria-label', it.n);
    b.onclick = () => itemPop(it, false); b.ondblclick = () => khoMode ? toKho(it) : equip(it); return b;
  }
  function toKho(it) { const i = S.bag.indexOf(it); if (i < 0) return; S.kho = S.kho || []; if (S.kho.length >= KHO_MAX) return HUD.toast('Kho đã đầy'); S.bag.splice(i, 1); S.kho.push(it); HK.audio.play('click'); save(); drawPanel(); }
  function fromKho(it) { S.kho = S.kho || []; const i = S.kho.indexOf(it); if (i < 0) return; if (S.bag.length >= BAG_MAX) return HUD.toast('Túi đã đầy'); S.kho.splice(i, 1); S.bag.push(it); HK.audio.play('click'); save(); drawPanel(); }
  function drawKho() {
    const box = $('pKho'), K = S.kho = S.kho || []; P.kpg = Math.max(0, Math.min(KHO_PAGES - 1, P.kpg | 0)); const p0 = P.kpg * KHO_PAGE;
    box.innerHTML = '<div class="khT">Kho đồ</div>'; const gd = HK.mk('div', 'khG');
    for (let i = 0; i < KHO_PAGE; i++) { const it = K[p0 + i]; if (!it) { gd.appendChild(HK.mk('div', 'khE')); continue; }
      const b = HK.mk('button', 'u-cell has q' + it.q); b.type = 'button'; b.innerHTML = icoOf(it); b.appendChild(HK.mk('b', 'u-tier', 'Bậc ' + tierN(it))); b.appendChild(HK.mk('em', '', String(it.lv))); if (it.e) b.appendChild(HK.mk('i', 'u-enh', '+' + it.e));
      b.title = it.n + ' (bấm đúp để lấy ra túi)'; b.onclick = () => itemPop(it, false, true); b.ondblclick = () => fromKho(it); gd.appendChild(b); }
    box.appendChild(gd);
    const ft = HK.mk('div', 'khF'); ft.appendChild(HK.mk('span', 'khC', K.length + '/' + KHO_MAX)); ft.appendChild(HK.mk('span', 'khN', 'Nhấp đúp vật phẩm để cất vào hoặc lấy ra'));
    const pg = HK.mk('span', 'khP'); for (let i = 0; i < KHO_PAGES; i++) { const b = HK.mk('button', '', String(i + 1)); b.type = 'button'; b.setAttribute('aria-pressed', i === P.kpg); b.onclick = () => { P.kpg = i; drawPanel(); }; pg.appendChild(b); }
    ft.appendChild(pg); box.appendChild(ft);
  }
  function drawInfo(st) {
    const box = $('pInfo'), sub = P.info || 'base'; box.innerHTML = '';
    const tb = HK.mk('div', 'inTabs'); [['base', 'Thông Tin Cơ Bản'], ['det', 'Thông Tin Chi Tiết']].forEach(([k, n]) => { const b = HK.mk('button', '', n); b.type = 'button'; b.setAttribute('aria-pressed', k === sub); b.onclick = () => { P.info = k; drawPanel(); }; tb.appendChild(b); }); box.appendChild(tb);
    const bd = HK.mk('div', 'inBody'); box.appendChild(bd);
    if (sub === 'base') {
      const f = HK.FACTIONS[CHAR.fac] || {}, eqs = SLOTS.reduce((t, [k]) => t + (S.equip[k] ? itemScore(S.equip[k]).total : 0), 0);
      bd.innerHTML = '<div class="inName">' + CHAR.name + '</div><div class="inPow"><i>Đánh Giá</i><b>' + $('power').textContent + '</b></div>';
      [['Sinh lực', HK.fmt(Math.round(S.hp)) + ' / ' + HK.fmt(Math.round(st.maxHp))], ['Nội lực', HK.fmt(Math.round(S.mp)) + ' / ' + HK.fmt(Math.round(st.maxMp))], ['Kinh nghiệm', HK.fmt(Math.floor(S.exp)) + ' / ' + HK.fmt(expNeed(S.lv))],
       ['Môn phái', f.name || '—'], ['Cấp độ', S.lv], ['Điểm trang bị', HK.fmt(eqs)], ['Ngũ hành', HK.TB ? HK.TB.EL.name[st.el] : '—'], ['Bang phái', (HK.xh && HK.xh.guildName && HK.xh.guildName()) || 'Không'], ['Danh hiệu', '—'], ['Bạc', HK.fmt(S.silver)]]
        .forEach(([a, v]) => { const d = HK.mk('div', 'inRow'); d.append(HK.mk('span', '', a), HK.mk('b', '', String(v))); bd.appendChild(d); });
    } else {
      const P2 = G.passive && G.passive.passive, lc = buffSum().leech + (P2 && P2.leech ? P2.leech * (1 + S.lv * 0.05) : 0);
      [['Tấn công', HK.fmt(Math.round(st.atk))], ['Phòng thủ', HK.fmt(Math.round(st.def))], ['Bạo kích', Math.round(st.crit * 100) + '%'], ['Sát thương bạo kích', Math.round((1 + st.critD) * 100) + '%'], ['Tốc đánh', Math.round(st.aspd * 100) + '%'], ['Tốc chạy', Math.round(st.mspd * 100) + '%'], ['Hút máu', Math.round((lc + st.leech) * 100) + '%'], ['Né tránh', Math.round(st.dodge * 100) + '%'], ['Giảm sát thương', Math.round(st.dr * 100) + '%'], ['Sát thương lên tinh anh, trùm', Math.round(st.boss * 100) + '%'], ['Ngũ hành khắc chế', Math.round(st.khac * 100) + '%'], ['Kháng ngũ hành', Math.round(st.khang * 100) + '%'], ['Kinh nghiệm nhận thêm', Math.round(st.exp * 100) + '%'], ['Bạc nhặt thêm', Math.round(st.silver * 100) + '%'], ['Huyền Tinh', HK.fmt((S.tb && S.tb.ht) || 0)], ['Đã hạ quái', HK.fmt(S.kills || 0)]]
        .forEach(([a, v]) => { const d = HK.mk('div', 'inRow'); d.append(HK.mk('span', '', a), HK.mk('b', '', String(v))); bd.appendChild(d); });
    }
  }
  function drawBag(st) {
    $('pvName').textContent = CHAR.name + ' · Cấp ' + S.lv; $('pvPow').textContent = $('power').textContent;
    const eq = $('pEq'); eq.innerHTML = '';
    SLOTS.forEach(([k, nm], i) => {
      const col = i < 7 ? [133, 258] : [706, 831], row = ROWS[i < 7 ? i : i - 7], it = S.equip[k];
      const b = pct(HK.mk('button', 'u-slot ' + (it ? 'has q' + it.q : 'e')), col[0] + 11, row[0] + 10, col[1] - 11, row[1] - 10);
      b.type = 'button'; b.title = it ? it.n + ' (bấm đúp để tháo)' : nm + ' (trống)'; b.setAttribute('aria-label', it ? nm + ': ' + it.n : nm + ' (trống)');
      b.innerHTML = it ? icoOf(it) : svgOf(k) + '<span class="nm">' + nm + '</span>';
      if (it) { b.appendChild(HK.mk('b', 'u-tier', 'Bậc ' + tierN(it))); b.appendChild(HK.mk('em', '', String(it.lv))); }
      if (it && it.e) b.appendChild(HK.mk('i', 'u-enh', '+' + it.e));
      b.onclick = () => { if (it) return itemPop(it, true); const n = S.bag.filter(x => x.s === k).length; HUD.toast(nm + ': chưa mang' + (n ? ' · trong túi có ' + n + ' món' : '')); };
      if (it) b.ondblclick = () => unequip(it);
      eq.appendChild(b);
    });
    // ba khung dưới cột phải: bảng tổng chỉ số trang bị đang mang
    { const e = eqSum(), n = SLOTS.filter(([k]) => S.equip[k]).length, inf = pct(HK.mk('div', 'u-eqInfo'), 712, ROWS[4][0] + 6, 825, ROWS[6][1] - 6);
      inf.innerHTML = '<b>Trang bị</b><i>' + n + ' / ' + SLOTS.length + ' món</i>' + [['Tấn công', e.atk], ['Phòng thủ', e.def], ['Sinh lực', e.hp]].map(([a, v]) => '<p><span>' + a + '</span><em>+' + HK.fmt(Math.round(v)) + '</em></p>').join('');
      eq.appendChild(inf); }
    // ---- bản 255: hành trang mới — thẻ dọc (Túi đồ · Thuộc tính · Thú cưỡi · Thú nuôi · Võ công · Kho), 4 thẻ lọc, 30 ô / trang (5 × 6) ----
    const cs = $('pCells'); cs.innerHTML = ''; cs.classList.remove('list'); cs.classList.add('nb');
    const side = P.side || 'bag', info = side === 'info';
    ['pFtabs', 'pCells', 'pCap', 'pPages', 'bCapAdd', 'bLock', 'bSort', 'bSell', 'bDrop'].forEach(id => { const el = $(id); if (el) el.style.visibility = info ? 'hidden' : ''; });
    $('pInfo').hidden = !info; $('pKho').hidden = side !== 'kho';
    document.querySelectorAll('#pFtabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === P.f));
    const L = bagList(P.f), nP = Math.max(BAG_PAGES, Math.ceil(L.length / BAG_PAGE));
    P.pg[P.f] = Math.max(0, Math.min(nP - 1, P.pg[P.f] | 0)); const p0 = P.pg[P.f] * BAG_PAGE;
    L.slice(p0, p0 + BAG_PAGE).forEach((en, i) => { const b = bagCell(en, side === 'kho'); b.style.gridRow = 1 + ((i / 5) | 0); b.style.gridColumn = 1 + i % 5; cs.appendChild(b); });
    if (!L.length) cs.appendChild(HK.mk('div', 'u-empt', ({ all: 'Túi trống.', use: 'Chưa có dược phẩm, nguyên liệu.', eq: 'Chưa có trang bị. Đánh quái, nhất là quái tinh anh, để nhặt.', misc: 'Chưa có vật phẩm nhiệm vụ.' })[P.f]));
    else if (L.length <= p0) cs.appendChild(HK.mk('div', 'u-empt', 'Trang ' + (P.pg[P.f] + 1) + ' còn trống.'));
    $('pCap').textContent = 'Túi ' + bagUsed() + '/' + BAG_PAGE * BAG_PAGES + ' · Bạc ' + HK.fmt(S.silver);
    { const pg = $('pPages'); pg.hidden = false; pg.innerHTML = '';
      for (let i = 0; i < nP; i++) { const b = HK.mk('button', L.length > i * BAG_PAGE ? 'has' : '', String(i + 1)); b.type = 'button'; b.title = 'Trang ' + (i + 1); b.setAttribute('aria-pressed', i === P.pg[P.f]); b.onclick = () => { P.pg[P.f] = i; $('iPop').hidden = true; drawPanel(); }; pg.appendChild(b); } }
    for (let i = Math.max(0, Math.min(BAG_PAGE, L.length - p0)); i < BAG_PAGE; i++) { const d = HK.mk('div', 'u-ecell'); d.style.gridRow = 1 + ((i / 5) | 0); d.style.gridColumn = 1 + i % 5; cs.appendChild(d); }
    if (info) drawInfo(st);
    if (side === 'kho') drawKho();
    $('bLock').classList.toggle('on', !!S.lockBag);
  }
  const powOf = st => (st.atk * 12 * (1 + (st.crit - 0.1) * st.critD + st.boss * 0.3) + st.def * 16 * (1 + st.dr + st.dodge) + st.maxHp * 2);
  function powDiff(it) {   // bản 253: chiến lực thay đổi nếu mặc món này
    const cur = S.equip[it.s], dirty = () => { if (HK.TB) HK.TB.dirty(); };
    try { dirty(); const p0 = powOf(stats()); S.equip[it.s] = it; dirty(); const p1 = powOf(stats()); return Math.round(p1 - p0); }
    finally { if (cur) S.equip[it.s] = cur; else delete S.equip[it.s]; dirty(); }
  }
  // bản 255: thẻ món đồ kiểu "Điểm cơ bản / Điểm tổng hợp"; xem món trong túi thì hiện thẻ món đang mặc bên cạnh (nhãn "Đang mặc")
  function itemCard(it, worn, cmpTo) {
    const c = HK.mk('div', 'iCard'), sc = itemScore(it), rq = HK.TB && HK.TB.reqOf ? HK.TB.reqOf(it) : 1, ok = S.lv >= rq;
    if (worn) c.appendChild(HK.mk('div', 'iWorn', 'Đang mặc'));
    const hd = HK.mk('div', 'iHd'), ic = HK.mk('div', 'pico u-cell has q' + it.q); ic.innerHTML = icoOf(it); ic.appendChild(HK.mk('b', 'u-tier', 'Bậc ' + tierN(it))); hd.appendChild(ic);
    const tx = HK.mk('div', 'iHt'); tx.appendChild(HK.mk('h4', 'qc' + it.q, it.n));
    tx.appendChild(HK.mk('div', 'sub', SLOTN[it.s] + ' · ' + QN[it.q] + ' · cấp độ trang bị ' + it.lv));
    if (!ok) tx.appendChild(HK.mk('div', 'sub bad', 'Yêu cầu cấp ' + rq + ' (chưa đủ)'));
    const ps = HK.mk('div', 'iSc'); ps.innerHTML = '<span>Điểm cơ bản: <b>' + HK.fmt(sc.base) + '</b></span><span>Điểm tổng hợp: <b>' + HK.fmt(sc.total) + '</b></span>'; tx.appendChild(ps);
    hd.appendChild(tx); c.appendChild(hd);
    c.appendChild(HK.mk('div', 'iSec', 'Thuộc tính cơ bản'));
    const bv = (o, k) => o ? Math.round(HK.TB ? HK.TB.base(o, k) : o[k] || 0) : 0;
    const line = (lab, k) => { const v = bv(it, k), o = bv(cmpTo, k); if (!v && !o) return; const d = HK.mk('div', 'ln'); d.append(HK.mk('span', '', lab + ': ' + HK.fmt(v))); const df = cmpTo ? v - o : 0; if (df) d.appendChild(HK.mk('b', df < 0 ? 'dn' : '', (df > 0 ? '▲ ' : '▼ ') + HK.fmt(Math.abs(df)))); c.appendChild(d); };
    line('Tấn công', 'atk'); line('Phòng thủ', 'def'); line('Sinh lực', 'hp');
    if (it.s === 'ao' && !it.v && OUTFIT_NAME[it.o]) c.appendChild(HK.mk('div', 'ln', 'Ngoại trang: áo bộ ' + OUTFIT_NAME[it.o]));
    if (HK.TB) { c.appendChild(HK.mk('div', 'iSec', 'Thuộc tính trang bị')); HK.TB.pop(c, it, cmpTo, worn); }
    return c;
  }
  function itemPop(it, worn, inKho) {
    const pop = $('iPop'), cur = S.equip[it.s], cmp = !worn && !inKho && cur && cur !== it; pop.innerHTML = ''; pop.classList.toggle('cmp', !!cmp);
    const wrap = HK.mk('div', 'iWrap'); if (cmp) wrap.appendChild(itemCard(cur, true, null)); const main = itemCard(it, worn || S.equip[it.s] === it, cmp ? cur : null); wrap.appendChild(main); pop.appendChild(wrap);
    if (!worn && !inKho) { const d = powDiff(it), e = HK.mk('div', 'ln iPow'); e.append(HK.mk('span', '', 'Chiến lực nếu mặc')); e.appendChild(HK.mk('b', d < 0 ? 'dn' : '', d === 0 ? '—' : (d > 0 ? '▲ ' : '▼ ') + HK.fmt(Math.abs(d)))); main.insertBefore(e, main.children[1] || null); }
    const bt = HK.mk('div', 'bt');
    const btn = (t, f, gh) => { const b = HK.mk('button', gh ? 'gh' : '', t); b.type = 'button'; b.onclick = f; bt.appendChild(b); };
    if (inKho) btn('Lấy ra túi', () => { pop.hidden = true; fromKho(it); });
    else if (worn) btn('Tháo ra', () => unequip(it));
    else {
      btn('Trang bị', () => equip(it));
      if ((P.side || 'bag') === 'kho') btn('Cất vào kho', () => { pop.hidden = true; toKho(it); }, true);
      if (!it.dk) btn('Bán ' + itemPrice(it) + ' bạc', () => { if (S.lockBag) return HUD.toast('Túi đang khóa, mở khóa để bán'); S.bag = S.bag.filter(x => x !== it); S.silver += itemPrice(it); afterGear(); }, true);
    }
    if (HK.TB && !inKho && (it.q >= 1 || it.e)) btn('Cường hoá', () => { pop.hidden = true; HK.TB.open('cuong', it); }, true);
    btn('Đóng', () => { pop.hidden = true; }, true);
    pop.appendChild(bt); pop.hidden = false;
  }
  // mặc: món trong túi vào ô của nó, món đang mang ở ô đó trở lại đúng chỗ trong túi; tháo: trở lại cuối túi
  function equip(it) {
    const i = S.bag.indexOf(it); if (i < 0) return;
    if (HK.TB && HK.TB.canWear && !HK.TB.canWear(it)) { HK.audio.play('click'); return HUD.toast('Cần đạt cấp ' + HK.TB.reqOf(it) + ' để mặc ' + it.n); } const cur = S.equip[it.s];
    if (cur) S.bag[i] = cur; else S.bag.splice(i, 1);
    S.equip[it.s] = it; HK.audio.play('click'); HUD.log('Trang bị ' + it.n + '.', 'lv'); afterGear();
  }
  function unequip(it) {
    if (S.equip[it.s] !== it) return; if (S.bag.length >= BAG_MAX) return HUD.toast('Túi đã đầy');
    delete S.equip[it.s]; S.bag.push(it); P.pg[P.f] = Math.max(0, Math.floor((bagList(P.f).indexOf(it)) / BAG_PAGE)); HK.audio.play('click'); HUD.log('Tháo ' + it.n + ', cất vào túi.', 'dim'); afterGear();
  }
  // ======================= SỬ DỤNG NHANH (bản 255): nhặt / nhận được món tốt hơn món đang mặc → bảng nhỏ "Trang Bị (5)", hết giờ tự mặc =======================
  const QE = { seen: new WeakSet(), s: null, q: [], cur: null, t: 0, el: null };
  function qeEl() {
    if (QE.el) return QE.el; const el = QE.el = HK.mk('div'); el.id = 'qeq'; el.hidden = true; document.body.appendChild(el);
    el.addEventListener('click', e => { const b = e.target.closest('[data-qe]'); if (!b) return; e.stopPropagation(); if (b.dataset.qe === 'x') qeNext(); else qeDo(); }); return el;
  }
  const qeBetter = it => it && S.bag.includes(it) && (!HK.TB || !HK.TB.canWear || HK.TB.canWear(it)) && powDiff(it) > 0;
  function qeShow(it) {
    const el = qeEl(); QE.cur = it; QE.t = 5;
    el.innerHTML = '<div class="qeH">Sử dụng<button type="button" data-qe="x" aria-label="Bỏ qua">×</button></div><div class="qeN qc' + it.q + '">' + it.n + (it.e ? ' +' + it.e : '') + '</div>' +
      '<div class="qeI u-cell has q' + it.q + '">' + icoOf(it) + '<b class="u-tier">Bậc ' + tierN(it) + '</b></div><button type="button" class="qeB" data-qe="ok">Trang Bị (5)</button>';
    el.hidden = false; HK.audio.play('open');
  }
  function qeNext() { QE.cur = null; if (QE.el) QE.el.hidden = true; while (QE.q.length) { const it = QE.q.shift(); if (qeBetter(it)) return qeShow(it); } }
  function qeDo() { const it = QE.cur; if (it && qeBetter(it)) equip(it); qeNext(); }
  setInterval(() => {
    if (!G.started || !S || !S.bag) return;
    if (QE.s !== S) { QE.s = S; QE.seen = new WeakSet(); S.bag.forEach(o => QE.seen.add(o)); QE.q = []; qeNext(); return; }
    for (const it of S.bag) if (!QE.seen.has(it)) { QE.seen.add(it); if (qeBetter(it)) { QE.q = QE.q.filter(o => o.s !== it.s || powDiff(o) > powDiff(it)); if (!QE.q.some(o => o.s === it.s)) QE.q.push(it); } }
    if (!QE.cur && QE.q.length) qeNext();
    if (QE.cur) { if (!qeBetter(QE.cur)) return qeNext(); if (HUD.dlgOpen || P.on) return; QE.t--; const b = QE.el && QE.el.querySelector('.qeB'); if (b) b.textContent = 'Trang Bị (' + Math.max(0, QE.t) + ')'; if (QE.t <= 0) qeDo(); }
  }, 1000);
  { const css = document.createElement('style'); css.textContent = [
    // thẻ lọc, lưới 5 × 6, ô nhỏ hơn
    '#pFtabs{display:flex;gap:.35cqw;z-index:2;padding:.35cqw;border-radius:.4cqw;background:linear-gradient(180deg,#3a160a,#24100a);box-shadow:inset 0 0 0 .12cqw #8a5a20}',
    '#pFtabs button{flex:1;border:0;padding:0;border-radius:.35cqw .35cqw .15cqw .15cqw;font:700 1.2cqw/1 var(--f-body);color:#f0d8a0;background:linear-gradient(180deg,#7a2414,#4a1208);box-shadow:inset 0 0 0 .1cqw #c8923a;cursor:pointer}',
    '#pFtabs button[aria-pressed=true]{background:linear-gradient(180deg,#fff0c0,#e8c060 60%,#b07a20);color:#4a1a08}',
    '#pCells.nb{z-index:2;grid-template-columns:repeat(5,1fr);grid-template-rows:repeat(6,1fr);gap:.4cqw;padding:.55cqw;border-radius:.4cqw;background:linear-gradient(180deg,#3a160a,#1e0c06);box-shadow:inset 0 0 0 .12cqw #8a5a20,inset 0 0 1.2cqw rgba(0,0,0,.6)}',
    '#pCells.nb .u-cell{margin:0;width:100%;height:100%;min-width:0;min-height:0}',
    '.u-ecell{border-radius:.3cqw;background:radial-gradient(circle at 50% 40%,rgba(90,40,20,.5),rgba(30,12,6,.9));box-shadow:inset 0 0 0 .1cqw rgba(200,146,58,.32)}',
    '.u-tier{position:absolute;right:.2cqw;top:.15cqw;z-index:2;font:800 .78cqw/1 var(--f-body);color:#ffe2a0;text-shadow:0 0 .2cqw #000,0 0 .35cqw #000;pointer-events:none}',
    '#pCells.nb .u-cell small{font-size:.8cqw}',
    '#pCells.nb .u-empt{position:absolute;left:0;right:0;top:44%;text-align:center;pointer-events:none;z-index:3;color:#e2c890;font-size:1.2cqw}',
    // thuộc tính
    '#pInfo,#pKho{z-index:4;display:flex;flex-direction:column;gap:.6cqw;padding:1cqw;border-radius:.5cqw;background:linear-gradient(180deg,#4a1e10,#24100a);box-shadow:inset 0 0 0 .14cqw #c8923a,inset 0 0 0 .35cqw #3a1608,inset 0 0 0 .45cqw rgba(240,200,120,.45);color:#f3e6c8;font:500 1.25cqw var(--f-body)}',
    '#pInfo[hidden],#pKho[hidden]{display:none}',
    '.inTabs{display:flex;gap:.4cqw}.inTabs button{flex:1;border:0;padding:.55cqw 0;border-radius:.35cqw;font:700 1.2cqw var(--f-body);color:#f0d8a0;background:linear-gradient(180deg,#7a2414,#4a1208);box-shadow:inset 0 0 0 .1cqw #c8923a;cursor:pointer}',
    '.inTabs button[aria-pressed=true]{background:linear-gradient(180deg,#fff0c0,#e8c060 60%,#b07a20);color:#4a1a08}',
    '.inBody{flex:1;overflow:auto;display:flex;flex-direction:column;gap:.15cqw;padding:0 .4cqw}',
    '.inName{text-align:center;font:800 1.8cqw var(--f-disp);color:#ffe2a0;margin-top:.4cqw}',
    '.inPow{display:flex;align-items:baseline;justify-content:center;gap:1cqw;margin:.2cqw 0 .6cqw}.inPow i{font:italic 800 1.6cqw "Dancing Script",var(--f-disp);color:#f0c060}.inPow b{font:900 3.4cqw var(--f-disp);color:#fff0c0;text-shadow:0 0 .8cqw rgba(255,190,80,.7),0 .15cqw .2cqw #000}',
    '.inRow{display:flex;justify-content:space-between;gap:1cqw;padding:.45cqw .3cqw;border-bottom:1px solid rgba(200,146,58,.22)}.inRow span{color:#e2c890}.inRow b{color:#fff4dc;text-align:right}',
    // kho
    '.khT{text-align:center;font:800 1.7cqw var(--f-disp);color:#ffe2a0}',
    '.khG{flex:1;display:grid;grid-template-columns:repeat(7,1fr);grid-template-rows:repeat(6,1fr);gap:.4cqw}',
    '.khG>*{position:relative;border-radius:.3cqw;min-width:0;min-height:0}.khG .u-cell{margin:0;width:100%;height:100%}',
    '.khE{background:radial-gradient(circle at 50% 40%,rgba(90,40,20,.5),rgba(30,12,6,.9));box-shadow:inset 0 0 0 .1cqw rgba(200,146,58,.32)}',
    '.khF{display:flex;align-items:center;gap:1cqw;font-size:1.1cqw}.khC{color:#ffe2a0;font-weight:800}.khN{flex:1;color:#e2c890}.khP{display:flex;gap:.3cqw}',
    '.khP button{width:2cqw;height:2cqw;border:0;border-radius:50%;font:800 1cqw var(--f-body);color:#f0d8a0;background:radial-gradient(circle at 40% 35%,#7a2a14,#3a1006);cursor:pointer}.khP button[aria-pressed=true]{color:#4a1606;background:radial-gradient(circle at 40% 35%,#fff2c0,#e8b850 60%,#a8701c)}',
    // thẻ món đồ + so sánh
    '.pf .iPop.cmp{width:min(64cqw,96%)}.iWrap{display:flex;gap:1cqw;align-items:flex-start}',
    '.iCard{flex:1;min-width:0;max-height:46cqw;overflow:auto;position:relative;padding:.2cqw .3cqw}',
    '.iPop.cmp .iCard:first-child{opacity:.92;padding-right:1cqw;border-right:1px solid rgba(240,200,120,.3)}',
    '.iHd{display:flex;gap:.8cqw;align-items:flex-start;margin-bottom:.4cqw}',
    '.iCard .pico{position:relative!important;flex:0 0 5.4cqw;width:5.4cqw;height:5.4cqw;left:auto!important;top:auto!important;margin:0!important}',
    '.iHt{flex:1;min-width:0}.iHt h4{margin:0 0 .2cqw}.iHt .sub{font-size:1.05cqw;color:#e2c890}.iHt .sub.bad{color:#ff7a6a}',
    '.iSc{display:flex;flex-direction:column;font-size:1.1cqw;color:#ffcf70;margin-top:.2cqw}.iSc b{color:#fff0c0}',
    '.iSec{margin:.6cqw 0 .25cqw;padding:.25cqw .6cqw;font:700 1.15cqw var(--f-body);color:#ffe2a0;border-left:.25cqw solid #e8c060;background:linear-gradient(90deg,rgba(232,192,96,.22),transparent)}',
    '.iWorn{position:absolute;right:.2cqw;top:.2cqw;z-index:3;padding:.2cqw .7cqw;border-radius:.3cqw;font:800 1cqw var(--f-body);color:#4a1a08;background:linear-gradient(180deg,#fff0c0,#e8c060 60%,#b07a20);box-shadow:0 0 .6cqw rgba(255,200,90,.6)}',
    '.iPow{margin:.2cqw 0 .3cqw}',
    // bảng sử dụng nhanh
    '#qeq{position:fixed;z-index:24;right:clamp(150px,22vw,330px);bottom:clamp(170px,30vh,300px);width:clamp(160px,15vw,210px);padding:8px 10px 10px;border-radius:8px;text-align:center;color:#f3e6c8;font-family:var(--f-body);background:linear-gradient(180deg,rgba(74,30,16,.97),rgba(36,16,10,.97));box-shadow:inset 0 0 0 2px #c8923a,inset 0 0 0 4px #3a1608,0 10px 24px rgba(0,0,0,.55);animation:dlgIn .3s ease}',
    '#qeq[hidden]{display:none}.qeH{position:relative;font:800 16px var(--f-disp);color:#ffe2a0;letter-spacing:.06em;padding-bottom:4px;border-bottom:1px solid rgba(232,192,96,.35)}',
    '.qeH button{position:absolute;right:-4px;top:-4px;width:22px;height:22px;border:0;border-radius:50%;background:#6a1a0a;color:#ffe2a0;font:700 15px/1 var(--f-body);cursor:pointer}',
    '.qeN{margin:6px 0;font:700 14px var(--f-body)}.qc4{color:#ffb84a}',
    '.qeI{position:relative;width:64px;height:64px;margin:0 auto 8px;border-radius:6px}.qeI .u-tier{font-size:10px;right:3px;top:2px}',
    '.qeB{width:100%;padding:7px 0;border:0;border-radius:18px;font:800 15px var(--f-body);color:#4a1a08;background:linear-gradient(180deg,#fff0c0,#e8c060 60%,#b07a20);box-shadow:0 0 0 1px #6a3e10,0 3px 6px rgba(0,0,0,.45);cursor:pointer}',
    // thẻ dọc bên phải: 6 thẻ
    '#pBtnBar{z-index:2;border-radius:.4cqw;background:linear-gradient(180deg,#3a160a,#1e0c06);box-shadow:inset 0 0 0 .12cqw #8a5a20}',
    '#pBag .nbB{z-index:3;display:flex;align-items:center;justify-content:center;gap:.45cqw;border:0;padding:0;border-radius:.45cqw;cursor:pointer;color:#f0d8a0;font:700 1.05cqw/1 var(--f-body);background:linear-gradient(180deg,#7a2414,#4a1208);box-shadow:inset 0 0 0 .1cqw #c8923a,0 .15cqw .3cqw rgba(0,0,0,.5)}',
    '#pBag .nbB svg{width:1.6cqw;height:1.6cqw;fill:none;stroke:#ffe2a0;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}',
    '#pBag .nbB.on{background:linear-gradient(180deg,#fff0c0,#e8c060 60%,#b07a20);color:#4a1a08}#pBag .nbB.on svg{stroke:#4a1a08}',
    '#pBag .nbB::before,#pBag .nbB::after{display:none!important}',
    '.u-side{gap:.7cqw!important;top:12%!important}.u-side button{padding:.8cqw 0 .7cqw!important;font-size:1.4cqw!important}'
  ].join('\n'); document.head.appendChild(css); }
  function afterGear() { if (HK.TB) HK.TB.dirty(); refreshLook(); $('iPop').hidden = true; const st = stats(); S.hp = Math.min(S.hp, st.maxHp); hudTick(); save(); drawPanel(); }
  const TREE = [[659, 242, 62], [507, 430, 52], [663, 430, 52], [820, 430, 52], [507, 612, 52], [663, 612, 52], [820, 612, 52], [507, 795, 52], [663, 795, 52], [820, 795, 52]];
  function drawSkills() {
    const pts = skPts(), all = [...(G.passive ? [G.passive] : []), ...G.skills].slice(0, 10);
    if (!P.sel || !all.includes(P.sel)) P.sel = all[0];
    const tr = $('sTree'); tr.innerHTML = '';
    all.forEach((s, i) => {
      const [x, y, r] = TREE[i], lk = !learned(s), b = pct(HK.mk('button', 'u-node' + (lk ? ' lock' : '') + (P.sel === s ? ' sel' : '')), x - r, y - r, x + r, y + r);
      b.type = 'button'; b.title = s.name; b.setAttribute('aria-label', s.name + (lk ? ', cấp ' + s.learn + ' mở khóa' : ''));
      b.appendChild(HK.art.skPaint(HK.mk('i'), s)); if (lk) b.appendChild(HK.mk('span', 'lk', '🔒'));
      b.onclick = () => { P.sel = s; drawSkills(); }; tr.appendChild(b);
      const t = pct(HK.mk('div', 'u-nlv' + (lk ? ' lk' : ''), lk ? 'Cấp ' + s.learn : (s.kind === 'atk' ? skLv(s.id) + '/15' : s.kind === 'buff' ? 'Trạng thái' : 'Bị động')), x - 70, y + r + 2, x + 70, y + r + 26);
      tr.appendChild(t);
    });
    const s = P.sel, l = skLv(s.id), lk = !learned(s);
    HK.art.skPaint($('sIc'), s); $('sName').textContent = s.name;
    $('sLv').textContent = s.kind === 'atk' ? 'Cấp ' + l + ' / 15' : s.kind === 'buff' ? 'Trạng thái' : 'Bị động';
    const eff = (lv) => {
      if (s.kind === 'atk') return 'Gây <span class="v">' + Math.round((s.dmg || 1) * 100 * (1 + 0.06 * (lv - 1))) + '%</span> sát thương' + (s.stun ? ', choáng ' + (s.stun / 1000) + ' giây' : '') + (s.slow ? ', làm chậm ' + Math.round((1 - s.slow[0]) * 100) + '% trong ' + (s.slow[1] / 1000) + ' giây' : '') + (s.root ? ', trói chân ' + (s.root / 1000) + ' giây' : '') + (s.confuse ? ', gây hỗn loạn ' + (s.confuse / 1000) + ' giây' : '');
      if (s.kind === 'buff') { const B = s.buff || {}, a = []; if (B.atk) a.push('+' + Math.round(B.atk * 100) + '% tấn công'); if (B.def) a.push('+' + Math.round(B.def * 100) + '% phòng thủ'); if (B.aspd) a.push('+' + Math.round(B.aspd * 100) + '% tốc đánh'); if (B.mspd) a.push('+' + Math.round(B.mspd * 100) + '% tốc chạy'); if (s.heal) a.unshift('hồi ngay ' + Math.round(s.heal * 100) + '% máu'); if (B.regen) a.push('hồi ' + (B.regen * 100).toFixed(1) + '% máu mỗi giây'); return a.join(', ') + ' trong ' + Math.round((B.dur || 0) / 1000) + ' giây' + (s.team ? ' — cho cả bản thân và đồng đội gần' : ''); }
      const Pp = s.passive || {}; return Math.round((Pp.proc || 0) * 100) + '% cơ hội gây thêm ' + Math.round((Pp.dmg || 0) * 100) + '% sát thương';
    };
    const body = $('sBody'); body.innerHTML = '';
    body.appendChild(HK.mk('div', 'ty', s.kind === 'passive' ? 'Kĩ năng bị động' : s.kind === 'buff' ? 'Kĩ năng trạng thái' : 'Kĩ năng chủ động'));
    body.appendChild(HK.mk('p', '', s.desc || ''));
    const sec = (t, h) => { body.appendChild(HK.mk('div', 'k', t)); const p = HK.mk('p'); p.innerHTML = h; body.appendChild(p); };
    sec('Hiệu quả hiện tại:', eff(l));
    if (s.kind === 'atk' && l < 15) sec('Cấp tiếp theo:', eff(l + 1));
    if (mpCost(s)) body.appendChild(HK.mk('div', 'k', 'Tốn nội lực: ' + mpCost(s)));
    if (s.cd) body.appendChild(HK.mk('div', 'k', 'Hồi chiêu: ' + (s.cd / 1000).toFixed(s.cd < 1000 ? 1 : 0) + ' giây'));
    if (lk) body.appendChild(HK.mk('div', 'k warn', 'Đạt cấp ' + s.learn + ' để lĩnh ngộ.'));
    const cost = 20 * l, can = !lk && s.kind === 'atk' && l < 15 && pts.free > 0 && S.silver >= cost;
    $('sCost').innerHTML = ''; $('sCost').append(HK.mk('b', '', s.kind === 'atk' && !lk ? cost + ' bạc · 1 điểm' : '—'), HK.mk('span', '', 'Điểm kỹ năng còn ' + pts.free + ' / ' + pts.tot + ' · Bạc ' + HK.fmt(S.silver)));
    const up = () => { S.sk[s.id] = skLv(s.id) + 1; S.silver -= 20 * (S.sk[s.id] - 1); };
    const b1 = $('sUp'), b2 = $('sUp2'); b1.disabled = b2.disabled = !can;
    b1.onclick = () => { if (!can) return; up(); HUD.toast(s.name + ' lên cấp ' + skLv(s.id)); hudTick(); save(); drawPanel(); };
    b2.onclick = () => { if (!can) return; let n = 0; while (skLv(s.id) < 15 && skPts().free > 0 && S.silver >= 20 * skLv(s.id)) { up(); n++; } HUD.toast(s.name + ' +' + n + ' cấp'); hudTick(); save(); drawPanel(); };
  }
  Object.assign(G.dbg, { S: () => S, genItem, openPanel, addBot, stats: () => stats() });
  if (HK.TB) HK.TB.bind({ QN, stats0: () => stats(), genItem, BAG_MAX, icoOf, hero, fac: () => CHAR && CHAR.fac, targets: SK.targets, kill: m => killMob(m), save: () => save(),
    after: () => { const p = $('pnl'); if (p && !p.hidden) afterGear(); else { const st = stats(); S.hp = Math.min(S.hp, st.maxHp); hudTick(); save(); } },
    float: (m, t, c, dy) => HUD.float(m.x, WD.height(m.x, m.z) + m.T.h + (dy || 70), m.z, t, c), floatHero: (t, c) => HUD.float(hero.x, WD.height(hero.x, hero.z) + 200, hero.z, t, c),
    heal: k => { if (hero.dead || S.hp <= 0) return; const st = stats(); S.hp = Math.min(st.maxHp, S.hp + st.maxHp * k); },
    petHit: (m, k) => SK.onHit({ u: hero, pet: true, k }, m, 1, null) });
  // ======================= CÔNG CỤ THỬ CỦA CHỦ GAME (trong bảng Thẻ GM, chỉ chủ artifact thấy) =======================
  // chọn chương → hoàn thành tới hết chương / reset nhiệm vụ chương; hoàn thành tất cả các chương; đạt cấp 90
  (function initGMTest() {
    const dlg = $('gmDlg'), bt = $('bGM'); if (!dlg || !bt) return;
    const box = HK.mk('div', 'gmTest'); box.hidden = true;
    box.style.cssText = 'margin:12px 0 4px;padding:10px 12px;border:1px dashed rgba(241,208,138,.55);border-radius:10px;background:rgba(0,0,0,.18)';
    const SEL = 'flex:1 1 170px;min-width:150px;background:rgba(10,5,4,.6);color:var(--paper);border:1px solid rgba(217,164,65,.45);border-radius:8px;padding:8px;font:500 13px var(--f-body)';
    box.innerHTML = '<div style="font-weight:700;color:#f1d08a;margin-bottom:4px">Công cụ thử · chỉ chủ game thấy</div>' +
      '<div class="note" style="margin:0 0 8px;font-size:12.5px">Dùng để chạy thử. Áp vào nhân vật đang chơi và lưu luôn.</div>' +
      '<div class="row" style="flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:8px"><select id="gmCh" aria-label="Chọn chương" style="' + SEL + '"></select>' +
      '<button class="btn" type="button" data-g="done">Hoàn thành tới hết chương</button><button class="btn" type="button" data-g="reset">Reset nhiệm vụ chương</button></div>' +
      '<div class="row" style="flex-wrap:wrap;gap:8px"><button class="btn" type="button" data-g="all">Hoàn thành tất cả các chương</button><button class="btn" type="button" data-g="lv90">Đạt cấp 90</button></div>' +
      '<div class="note" id="gmChNow" style="margin:8px 0 0;font-size:12.5px"></div>' +
      '<div class="note" style="margin:4px 0 0;font-size:12px;opacity:.85">Reset chương: nhiệm vụ chính về đầu chương đã chọn (các chương sau cũng thành chưa làm), xoá nhiệm vụ phụ của chương đó, rồi đưa bạn tới bản đồ đầu chương.</div>' +
      '<div style="font-weight:700;color:#f1d08a;margin:12px 0 6px;padding-top:10px;border-top:1px solid rgba(241,208,138,.25)">Thử thước phim cốt truyện</div>' +
      '<div class="row" style="flex-wrap:wrap;gap:8px;align-items:center"><select id="gmCine" aria-label="Chọn thước phim" style="' + SEL + '"></select><button class="btn" type="button" data-g="cine">Chiếu thử</button></div>' +
      '<div class="note" style="margin:6px 0 0;font-size:12px;opacity:.85">Chiếu lại thước phim, không đổi nhiệm vụ; xong thì cảnh vật trả như cũ. Thước phim ở bản đồ khác: tự đưa bạn tới đó rồi chiếu.</div>';
    dlg.insertBefore(box, dlg.lastElementChild);
    let owner = null;
    const isOwner = async () => { if (owner != null) return owner; try { const u = window.claude && claude.use && await claude.use('user'); owner = !!(u && await u.isOwner()); } catch (e) { owner = false; } return owner; };
    const fixT = t => (HK.TEN && HK.TEN.fix ? HK.TEN.fix(t) : t);
    // chương theo bản đồ của nhiệm vụ chính ("Chương N" của HK.MAPS); bản đồ phụ (Vượt Ải, Trường Thi…) tính vào chương đang đi
    function chapList() {
      const L = [], by = {}; let cur = 1;
      HK.QUESTS.forEach((q, i) => {
        const id = qMap(q), Mq = HK.MAPS[id], m = Mq && /Chương\s*(\d+)/.exec(Mq.chapter || ''); if (m) cur = +m[1];
        let c = by[cur]; if (!c) { c = by[cur] = { n: cur, start: i, end: -1, map: id, maps: new Set() }; L.push(c); }
        c.maps.add(id); if (q.type !== 'travel') c.end = i;   // end: nhiệm vụ cuối, không tính "lên đường" sang chương sau
      });
      return L.filter(c => c.end >= 0).sort((a, b) => a.n - b.n);
    }
    const chOf = (L, i) => { let r = L[0]; for (const c of L) if (c.start <= i) r = c; return r; };
    function fill() {
      const L = chapList(), sel = $('gmCh'), now = $('gmChNow'); if (!sel || !S) return;
      const cur = chOf(L, Math.min(S.q.i, HK.QUESTS.length - 1)), keep = sel.value;
      sel.innerHTML = L.map(c => '<option value="' + c.n + '">Chương ' + c.n + ' · ' + fixT((HK.MAPS[c.map] && HK.MAPS[c.map].name) || c.map) + ' (' + (c.end - c.start + 1) + ' nv)</option>').join('');
      sel.value = keep && L.some(c => String(c.n) === keep) ? keep : String(cur ? cur.n : 1);
      const q = HK.QUESTS[S.q.i];
      const cs = $('gmCine'), CL = HK.CINE && HK.CINE.list ? HK.CINE.list() : [];
      if (cs) { const k2 = cs.value; cs.innerHTML = CL.length ? CL.map(c => '<option value="' + c.id + '">Chương ' + c.ch + ' · ' + fixT(c.title) + ' (' + fixT(c.mapName) + ')' + (c.map === S.map ? ' ★' : '') + '</option>').join('') : '<option value="">Chưa có thước phim</option>';
        cs.value = k2 && CL.some(c => c.id === k2) ? k2 : ((CL.find(c => c.map === S.map) || CL[0] || {}).id || ''); }
      now.textContent = q ? 'Đang ở chương ' + (cur ? cur.n : '?') + ': ' + fixT(q.name) + ' (nhiệm vụ ' + (S.q.i + 1) + '/' + HK.QUESTS.length + ')' : 'Đã xong toàn bộ nhiệm vụ chính (' + HK.QUESTS.length + ').';
    }
    bt.addEventListener('click', () => { isOwner().then(o => { box.hidden = !o; if (o) fill(); }); });
    // dời con trỏ nhiệm vụ chính; vật phẩm nhiệm vụ (mảnh trống…) nhận / nộp như làm thật (lùi thì trả lại); không cộng kinh nghiệm, bạc
    function setPtr(to) {
      const from = Math.min(S.q.i, HK.QUESTS.length);
      if (to > from) for (let i = from; i < to; i++) {
        const q = HK.QUESTS[i], r = q.reward || {};
        if (r.item && !S.items.includes(r.item)) S.items.push(r.item);
        if (q.take) { const k = S.items.indexOf(q.take); if (k >= 0) S.items.splice(k, 1); }
      }
      else for (let i = from - 1; i >= to; i--) {
        const q = HK.QUESTS[i], r = q.reward || {};
        if (q.take && !S.items.includes(q.take)) S.items.push(q.take);
        if (r.item) { const k = S.items.indexOf(r.item); if (k >= 0) S.items.splice(k, 1); }
      }
      S.q = { i: to, st: 'new', c: 0 };
    }
    function doneTo(c, all) {
      const to = c.end + 1; if (S.q.i >= to) return HUD.toast(all ? 'Nhân vật đã xong tất cả các chương' : 'Nhân vật đã qua chương ' + c.n + ' rồi');
      const n0 = S.q.i; setPtr(to); save(); hudTick(); fill();
      HK.audio.play('quest'); HUD.banner(all ? 'GM · Hoàn thành tất cả các chương' : 'GM · Hoàn thành chương 1–' + c.n, 'Mở bản đồ (Tab) để đi nhanh tới các vùng đã khai mở', 4200);
      HUD.log('GM: đã hoàn thành ' + (to - n0) + ' nhiệm vụ chính, tới hết chương ' + c.n + '. Các vùng đất đã mở đi nhanh trên bản đồ (cần đủ cấp — có nút Đạt cấp 90).', 'q');
    }
    function resetSide(c) {
      const sq = S.sq; if (!sq || !HK.SQ) return 0; let n = 0;
      for (const k of Object.keys(Object.assign({}, sq.a || {}, sq.d || {}))) { const q = HK.SQ.by[k]; if (q && c.maps.has(q.map || 'vanlang')) { if (sq.a) delete sq.a[k]; if (sq.d) delete sq.d[k]; n++; } }
      return n;
    }
    function resetCh(c) {
      const mapN = fixT((HK.MAPS[c.map] && HK.MAPS[c.map].name) || c.map);
      HUD.ask('Reset nhiệm vụ chương ' + c.n + '?', 'Nhiệm vụ chính về đầu chương, các chương sau cũng thành chưa làm; xoá nhiệm vụ phụ của chương này rồi tới ' + mapN + '.', 'Reset', 'Huỷ', ok => {
        if (!ok || !S) return;
        setPtr(c.start); const n = resetSide(c); save(); hudTick();
        HUD.log('GM: reset chương ' + c.n + ' — nhiệm vụ chính về "' + fixT(HK.QUESTS[c.start].name) + '"' + (n ? ', xoá ' + n + ' nhiệm vụ phụ' : '') + '.', 'q');
        dlg.hidden = true; travel(c.map, null, true);   // tải lại bản đồ đầu chương (bỏ qua khoá cấp để thử)
      });
    }
    function lv90() {
      if (S.lv >= 90) return HUD.toast('Nhân vật đã cấp ' + S.lv);
      const from = S.lv; S.lv = 90; S.exp = 0; S.hp = stats().maxHp;
      HK.audio.play('lvup'); VL.on('g', 'lvup2', hero, { follow: true }); VL.on('g', 'lvup', hero, { follow: true, sc: 0.8 });
      HUD.float(hero.x, WD.height(hero.x, hero.z) + 230, hero.z, 'Cấp 90', '#ffd480', true);
      HUD.log('GM: từ cấp ' + from + ' lên cấp 90. Điểm kỹ năng mới nằm trong bảng Võ công.', 'lv');
      G.skills.forEach(s => { if (s.learn > from && s.learn <= 90) HUD.log('Lĩnh ngộ chiêu mới: ' + s.name + '.', 'loot'); });
      save(); hudTick(); try { drawPanel(); } catch (_) {}
    }
    // chiếu thử thước phim cốt truyện (HK.CINE.test trong engine/sidequest.js); ở bản đồ khác thì lên đường rồi chiếu
    function playCine() {
      const C = HK.CINE, id = $('gmCine') && $('gmCine').value; if (!C || !C.test || !id) return HUD.toast('Chưa có thước phim');
      const it = C.list().find(x => x.id === id); if (!it) return;
      if (C.on) return HUD.toast('Đang chiếu một thước phim');
      if (it.map !== S.map) {
        try { sessionStorage.setItem('hk.cineTest', id); } catch (_) { return HUD.toast('Hãy tới ' + fixT(it.mapName) + ' rồi bấm Chiếu thử', 2600); }
        HUD.log('GM: tới ' + fixT(it.mapName) + ' để chiếu thử "' + fixT(it.title) + '".', 'q');
        dlg.hidden = true; travel(it.map, null, true); return;
      }
      dlg.hidden = true; if (!C.test(id)) HUD.toast('Chưa chiếu được lúc này, thử lại sau giây lát');
    }
    box.addEventListener('click', e => {
      const b = e.target.closest('[data-g]'); if (!b || !G.started || !S) return;
      isOwner().then(o => {
        if (!o) return; const g = b.dataset.g;
        if (g === 'lv90') return lv90();
        if (g === 'cine') return playCine();
        const L = chapList(); if (!L.length) return HUD.toast('Không tìm thấy nhiệm vụ chương');
        if (g === 'all') return doneTo(L[L.length - 1], true);
        const c = L.find(x => String(x.n) === $('gmCh').value); if (!c) return HUD.toast('Chọn một chương');
        if (g === 'done') doneTo(c); else if (g === 'reset') resetCh(c);
      });
    });
  })();
  (function initPanel() {
    $('pClose').onclick = closePanel;
    // nút bấm / ô đặt theo toạ độ bản vẽ
    pct($('pTitle'), 585, 52, 945, 112); pct($('pClose'), 1420, 58, 1500, 138);
    pct($('pView'), 264, 141, 698, 938);
    [['eq', 876, 1052], ['it', 1066, 1242], ['st', 1256, 1432]].forEach(([g, a, b]) => pct(document.querySelector('#pGtabs [data-g=' + g + ']'), a, 165, b, 227));
    pct($('pCells'), 873, 240, 1430, 795); pct($('pCap'), 1132, 816, 1370, 848); pct($('bCapAdd'), 1378, 810, 1422, 852);
    { const pg = HK.mk('div'); pg.id = 'pPages'; pg.setAttribute('aria-label', 'Trang túi đồ'); $('pBag').appendChild(pg); pct(pg, 946, 814, 1128, 850);
      $('pCells').addEventListener('wheel', e => { if ((P.side || 'bag') === 'info' || Math.abs(e.deltaY) < 20) return; e.preventDefault(); const nb = $('pPages').children.length || BAG_PAGES, n = Math.max(0, Math.min(nb - 1, (P.pg[P.f] | 0) + Math.sign(e.deltaY))); if (n !== (P.pg[P.f] | 0)) { P.pg[P.f] = n; $('iPop').hidden = true; drawPanel(); } }, { passive: false }); }
    [['bLock', 898, 1006], ['bSort', 1032, 1140], ['bSell', 1166, 1276], ['bDrop', 1302, 1410]].forEach(([id, a, b]) => pct($(id), a, 868, b, 927));
    [215, 328, 435, 543, 652, 762].forEach((y, i) => pct($('sTabs').children[i], 128, y - 46, 220, y + 46));
    pct($('sIc'), 983, 181, 1107, 305); pct($('sName'), 1128, 283, 1418, 324); pct($('sLv'), 984, 309, 1110, 336);
    pct($('sBody'), 982, 346, 1424, 676); pct($('sCost'), 1080, 692, 1424, 774); pct($('sUp'), 974, 843, 1182, 904); pct($('sUp2'), 1208, 843, 1418, 904);
    $('pSide').innerHTML = [['bag', 'Túi<br>đồ'], ['info', 'Thuộc<br>tính'], ['tc', 'Thú<br>cưỡi'], ['pet', 'Thú<br>nuôi'], ['skill', 'Võ<br>công'], ['kho', 'Kho']].map(([t, n]) => '<button type="button" data-t="' + t + '" aria-pressed="false">' + n + '</button>').join('');
    document.querySelectorAll('#pSide button').forEach(b => b.onclick = () => { const t = b.dataset.t; $('iPop').hidden = true;
      if (t === 'tc' || t === 'pet') { if (HK.TB) HK.TB.open(t); return; }
      if (t === 'skill') P.tab = 'skill'; else { P.tab = 'bag'; P.side = t; } drawPanel(); });
    { const ft = HK.mk('div'); ft.id = 'pFtabs'; ft.innerHTML = [['all', 'Tất cả'], ['use', 'Thường Dùng'], ['eq', 'Trang Bị'], ['misc', 'Tạp Mục']].map(([f, n]) => '<button type="button" data-f="' + f + '">' + n + '</button>').join('');
      $('pBag').appendChild(ft); pct(ft, 870, 158, 1438, 228); ft.querySelectorAll('button').forEach(b => b.onclick = () => { P.f = b.dataset.f; $('iPop').hidden = true; drawPanel(); });
      const inf = HK.mk('div'); inf.id = 'pInfo'; inf.hidden = true; $('pBag').appendChild(inf); pct(inf, 866, 150, 1442, 940);
      const kh = HK.mk('div'); kh.id = 'pKho'; kh.hidden = true; $('pBag').appendChild(kh); pct(kh, 120, 142, 852, 942);
      $('pGtabs').style.display = 'none'; pct($('pCells'), 872, 236, 1436, 792);
      const bar = HK.mk('div'); bar.id = 'pBtnBar'; $('pBag').insertBefore(bar, $('bLock')); pct(bar, 872, 858, 1436, 936);
      const ICO = { bLock: ['M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5zM12 15v2', 'Khoá túi'], bSort: ['M4 7h16M4 12h11M4 17h6M18 14v6M15 17l3 3 3-3', 'Sắp xếp'], bSell: ['M4 20l6-6M14 4l6 6-8 8-6-6zM16 8h.01', 'Bán nhanh'], bDrop: ['M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13', 'Bỏ đồ'] };
      [['bLock', 884, 1012], ['bSort', 1022, 1150], ['bSell', 1160, 1288], ['bDrop', 1298, 1426]].forEach(([id, a, b]) => { const el = $(id); el.classList.add('nbB'); el.innerHTML = '<svg viewBox="0 0 24 24"><path d="' + ICO[id][0] + '"/></svg><span>' + ICO[id][1] + '</span>'; pct(el, a, 870, b, 924); }); }
    document.querySelectorAll('#pGtabs button').forEach(b => b.onclick = () => { P.g = b.dataset.g; $('iPop').hidden = true; drawPanel(); });
    $('bCapAdd').onclick = () => HUD.toast('Mở rộng túi — sắp mở');
    $('bLock').onclick = () => { S.lockBag = !S.lockBag; HUD.toast(S.lockBag ? 'Đã khóa túi: không bán nhầm đồ' : 'Đã mở khóa túi'); drawPanel(); };
    $('bSort').onclick = () => { const order = Object.fromEntries(SLOTS.map(([k], i) => [k, i])); S.bag.sort((a, b) => b.q - a.q || (order[a.s] - order[b.s]) || b.lv - a.lv); HUD.toast('Đã sắp xếp túi'); drawPanel(); };
    $('bSell').onclick = () => {   // bản 253: bán nhanh theo phẩm (bỏ qua đồ khoá, binh khí danh tiếng)
      if (S.lockBag) return HUD.toast('Túi đang khóa'); const pop = $('iPop'); pop.innerHTML = ''; pop.appendChild(HK.mk('h4', '', 'Bán nhanh'));
      pop.appendChild(HK.mk('div', 'sub', 'Bán mọi món trong túi có phẩm từ mức chọn trở xuống. Đồ khoá và binh khí danh tiếng giữ lại.'));
      const bt = HK.mk('div', 'bt');
      [0, 1, 2].forEach(mq => { const w = S.bag.filter(it => it.q <= mq && !it.lk && !it.dk), g = w.reduce((t, it) => t + itemPrice(it), 0);
        const b = HK.mk('button', mq ? 'gh' : '', '≤ ' + QN[mq] + ' · ' + w.length + ' món · ' + HK.fmt(g) + ' bạc'); b.type = 'button'; b.disabled = !w.length;
        b.onclick = () => { S.bag = S.bag.filter(it => !w.includes(it)); S.silver += g; HK.audio.play('coin'); HUD.toast('Bán ' + w.length + ' món, +' + HK.fmt(g) + ' bạc'); afterGear(); }; bt.appendChild(b); });
      const c = HK.mk('button', 'gh', 'Đóng'); c.type = 'button'; c.onclick = () => { pop.hidden = true; }; bt.appendChild(c); pop.appendChild(bt); pop.hidden = false; };
    $('bDrop').onclick = () => HUD.toast('Chạm vào món đồ rồi chọn Bán để bỏ đồ');
    const tabs = $('sTabs').children; tabs[1].onclick = () => { P.tab = 'bag'; P.side = 'bag'; drawPanel(); }; tabs[2].onclick = () => { P.tab = 'bag'; P.side = 'info'; drawPanel(); };
    [[3, 'Tâm pháp'], [4, 'Trận pháp'], [5, 'Thiền định']].forEach(([i, n]) => tabs[i].onclick = () => HUD.toast(n + ' — sắp mở'));
    tabs[0].onclick = () => {};
  })();

  // ======================= CÀI ĐẶT KỸ NĂNG: xếp chiêu vào ô bấm nhanh (bản 79) =======================
  // S.bar = mã chiêu theo từng ô của vòng chiêu (phím 1–9). Ô 1 (nút lớn) luôn là đòn đánh thường;
  // các ô còn lại người chơi tự xếp, có thể để trống. Tự đánh chỉ dùng chiêu đang nằm trên ô.
  function barLoad() {
    const ids = G.skills.map(s => s.id), basic = (G.skills.find(s => s.basic) || G.skills[0]).id, N = Math.min(9, ids.length);
    let b = null;
    if (Array.isArray(S.bar) && S.bar.length === N && S.bar[0] === basic) { const seen = new Set([basic]); b = S.bar.map((id, i) => i === 0 ? basic : (id && ids.includes(id) && !seen.has(id) && seen.add(id)) ? id : null); }
    if (!b) b = [basic, ...ids.filter(id => id !== basic)].slice(0, N);
    G.bar = b; return b;
  }
  function barApply() { HUD.setSkills(G.bar.map(id => id ? SK.get(id) : null), id => useSkill(id, true)); }
  const onBar = s => !G.bar || s.basic || G.bar.includes(s.id);
  (function initSkSet() {
    const st = document.createElement('style');
    st.textContent = '#sSet{z-index:2;color:#5a1a06;background:linear-gradient(180deg,#fff0c0,#e8c060 55%,#b07a20);box-shadow:inset 0 0 0 .15cqw #fff2c8,0 0 0 .2cqw #7a3a10,0 .3cqw .8cqw rgba(0,0,0,.5);border-radius:2cqw;font-size:1.9cqw;text-shadow:0 .1cqw 0 rgba(255,240,200,.6)}' +
      '#skSet{position:fixed;z-index:24;left:50%;top:50%;transform:translate(-62%,-50%);width:min(88vw,560px);padding:12px 16px 14px;border-radius:14px;background:linear-gradient(180deg,rgba(74,20,10,.96),rgba(36,12,6,.96));box-shadow:0 0 0 2px #c8923a,0 0 0 4px #3a0e06,0 10px 30px rgba(0,0,0,.6);color:#f3e6c8;font-family:var(--f-body);touch-action:none;user-select:none;-webkit-user-select:none}' +
      '#skSet[hidden]{display:none}#skSet h4{margin:0 0 2px;font:700 24px "Dancing Script",var(--f-disp);color:#ffe7a8;text-align:center}' +
      '#skSet p{margin:0 0 12px;font-size:12.5px;line-height:1.45;color:#e8d2a8;text-align:center}' +
      '#skSet .ics{display:flex;flex-wrap:wrap;justify-content:center;gap:14px 12px}' +
      '#skSet .ic{position:relative;width:56px;height:56px;border-radius:50%;border:0;padding:0;cursor:grab;touch-action:none;background:#1a0c08 center/cover no-repeat;box-shadow:0 0 0 2px #3a1608,0 0 0 4px #e2b24a}' +
      '#skSet .ic.lock{filter:grayscale(1) brightness(.6)}#skSet .ic.used{opacity:.5}#skSet .ic:active{cursor:grabbing}' +
      '#skSet .ic.sel,#wheel.skset .sk.sel{box-shadow:0 0 0 3px #fff0a0,0 0 16px 4px rgba(255,210,90,.9)}' +
      '#skSet .ic b{position:absolute;right:-4px;bottom:-4px;min-width:18px;height:18px;padding:0 3px;border-radius:9px;background:#7a1a08;box-shadow:0 0 0 1px #e8c070;font:700 11px/18px var(--f-body);color:#ffe2a0;pointer-events:none}' +
      '#skSet .nm{margin:12px 0 0;min-height:1.4em;text-align:center;font-weight:700;color:#ffe08a;font-size:14px}' +
      '#skSet .row{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:10px}' +
      '#skSet .row button{border:0;cursor:pointer;padding:8px 16px;border-radius:999px;font:700 14px var(--f-body)}#skSet .row button:disabled{opacity:.4;cursor:default}' +
      '#skSet .ok{background:linear-gradient(180deg,#fff0c0,#e8c060 60%,#b07a20);color:#5a1a06}#skSet .gh{background:rgba(255,220,150,.12);color:#ffe2a0;box-shadow:inset 0 0 0 1px rgba(232,192,112,.6)}' +
      '#wheel.skset .sk:not(#sk0){outline:2px dashed rgba(255,226,140,.95);outline-offset:3px;animation:skPulse 1.2s ease-in-out infinite;touch-action:none}' +
      '#wheel.skset .sk.hov,#skSet .ic.hov{outline:3px solid #fff;box-shadow:0 0 18px 6px rgba(255,220,120,.9)}#wheel.skset #sk0{filter:brightness(.55)}' +
      '.sk.empty{background-image:none!important;background-color:rgba(30,14,8,.6)}.sk.empty em{display:none}' +
      '@keyframes skPulse{50%{outline-color:rgba(255,226,140,.3)}}' +
      '.skGhost{position:fixed;z-index:60;width:58px;height:58px;margin:-29px 0 0 -29px;border-radius:50%;pointer-events:none;background:center/cover no-repeat;box-shadow:0 0 0 3px #fff0a0,0 8px 20px rgba(0,0,0,.6);opacity:.92}';
    document.head.appendChild(st);
    const btn = HK.mk('button', 'u-btn', 'Cài Đặt Kỹ Năng'); btn.id = 'sSet'; btn.type = 'button'; btn.title = 'Xếp chiêu vào ô bấm nhanh';
    $('pSkill').appendChild(btn); pct(btn, 470, 870, 850, 934);
    const box = HK.mk('div'); box.id = 'skSet'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Cài đặt kỹ năng');
    document.body.appendChild(box);
    const wheel = $('wheel'); let sel = null, D = null;   // sel = { id } chiêu đang chọn; D = đang kéo { s: { id, slot? , tray? } }
    const slotOf = id => G.bar.indexOf(id);
    const commit = () => { S.bar = G.bar.slice(); barApply(); save(); };
    const place = (id, to, from) => {
      if (!id || to < 1 || to >= G.bar.length) return;   // ô 1 cố định: đòn đánh thường
      const old = G.bar[to], prev = from >= 1 ? from : slotOf(id);
      if (prev === to) return;
      G.bar[to] = id; if (prev >= 1) G.bar[prev] = old || null;   // chiêu đã ở ô khác thì đổi chỗ hai ô
      commit();
    };
    const clear = i => { if (i >= 1 && G.bar[i]) { G.bar[i] = null; commit(); } };
    const slotAt = (x, y) => { for (let i = 1; i < G.bar.length; i++) { const b = $('sk' + i); if (!b || b.hidden) continue; const r = b.getBoundingClientRect(); if (x > r.left - 8 && x < r.right + 8 && y > r.top - 8 && y < r.bottom + 8) return i; } return -1; };
    function draw() {
      box.innerHTML = '';
      box.append(HK.mk('h4', '', 'Cài Đặt Kỹ Năng'), HK.mk('p', '', 'Kéo chiêu thả vào ô bấm nhanh bên phải, hoặc thả lên chiêu khác để đổi chỗ. Trên điện thoại: chạm chiêu rồi chạm ô (hoặc chiêu) muốn đổi. Ô lớn luôn là đòn đánh thường.'));
      const ics = HK.mk('div', 'ics');
      // xếp theo thứ tự ô (ô 2 → ô 9), chiêu chưa đặt vào ô nằm cuối
      const list = [...G.bar.slice(1).filter(Boolean).map(id => SK.get(id)), ...G.skills.filter(s => s.id !== G.bar[0] && slotOf(s.id) < 0)];
      for (const s of list) {
        const k = slotOf(s.id), e = HK.art.skPaint(HK.mk('button', 'ic' + (learned(s) ? '' : ' lock') + (k > 0 ? '' : ' used') + (sel && sel.id === s.id ? ' sel' : '')), s);
        e.type = 'button'; e.dataset.id = s.id; e.title = s.name + (learned(s) ? '' : ' (mở ở cấp ' + s.learn + ')') + (k > 0 ? ' · phím ' + (k + 1) : ' · chưa đặt vào ô'); e.setAttribute('aria-label', e.title);
        e.appendChild(HK.mk('b', '', k > 0 ? String(k + 1) : '–'));
        ics.appendChild(e);
      }
      const cur = sel && SK.get(sel.id);
      const nm = HK.mk('div', 'nm', cur ? cur.name + ' — chạm ô hoặc chiêu khác để đặt / đổi chỗ' : '');
      const row = HK.mk('div', 'row');
      const bt = (t, c, f, dis) => { const b = HK.mk('button', c, t); b.type = 'button'; b.disabled = !!dis; b.onclick = f; row.appendChild(b); };
      bt('Gỡ khỏi ô', 'gh', () => { clear(slotOf(sel.id)); sel = null; draw(); }, !(sel && slotOf(sel.id) > 0));
      bt('Mặc định', 'gh', () => { S.bar = null; barLoad(); commit(); sel = null; draw(); HUD.toast('Đã xếp lại chiêu như ban đầu'); });
      bt('Xong', 'ok', exit);
      box.append(ics, nm, row);
      for (let i = 0; i < 9; i++) { const b = $('sk' + i); if (b) b.classList.toggle('sel', !!(sel && sel.id && G.bar[i] === sel.id)); }
    }
    // điểm thả: ô bấm nhanh (1..8) hoặc một chiêu trong bảng (thì lấy ô của chiêu đó; chiêu chưa đặt thì trả về mã chiêu)
    function dropAt(x, y) {
      const i = slotAt(x, y); if (i > 0) return { slot: i };
      const el = document.elementFromPoint(x, y), ic = el && el.closest && el.closest('#skSet .ic');
      if (ic) { const k = slotOf(ic.dataset.id); return k > 0 ? { slot: k } : { id: ic.dataset.id }; }
      return null;
    }
    function drop(src, t) {
      if (!t) return false;
      if (t.slot > 0) { if (src.id) place(src.id, t.slot, slotOf(src.id)); return true; }
      if (t.id && t.id !== src.id) { const k = slotOf(src.id); if (k > 0) { G.bar[k] = t.id; commit(); } return true; }   // thả lên chiêu chưa đặt: thay chỗ
      return false;
    }
    function tap(src, t) {
      if (sel && sel.id && t && (t.slot > 0 ? G.bar[t.slot] !== sel.id : t.id !== sel.id)) { drop(sel, t); sel = null; }
      else sel = src.id && !(sel && sel.id === src.id) ? { id: src.id } : null;
      draw();
    }
    // bắt sự kiện ở cấp tài liệu (không phụ thuộc nút nào được dựng lại)
    const unhov = () => document.querySelectorAll('#wheel .sk.hov,#skSet .ic.hov').forEach(b => b.classList.remove('hov'));
    document.addEventListener('pointerdown', e => {
      if (!G.skSet || e.button > 0) return;
      const el = e.target.closest && e.target.closest('#skSet .ic,#wheel .sk'); if (!el) return;
      let src;
      if (el.classList.contains('ic')) src = { id: el.dataset.id, tray: true };
      else { const i = +el.id.slice(2); if (!(i > 0)) return; src = { id: G.bar[i] || null, slot: i }; }
      e.preventDefault(); e.stopPropagation();
      D = { s: src, x: e.clientX, y: e.clientY, moved: false, g: null };
    }, true);
    document.addEventListener('pointermove', e => {
      if (!D || !D.s.id) return;
      if (!D.moved && Math.hypot(e.clientX - D.x, e.clientY - D.y) < 8) return;
      if (!D.moved) { D.moved = true; D.g = HK.art.skPaint(HK.mk('div', 'skGhost'), SK.get(D.s.id)); document.body.appendChild(D.g); }
      D.g.style.left = e.clientX + 'px'; D.g.style.top = e.clientY + 'px';
      unhov(); const t = dropAt(e.clientX, e.clientY);
      if (t && t.slot > 0) $('sk' + t.slot).classList.add('hov');
      const ic = t && box.querySelector('.ic[data-id="' + (t.slot > 0 ? G.bar[t.slot] : t.id) + '"]'); if (ic) ic.classList.add('hov');
    }, true);
    document.addEventListener('pointerup', e => {
      if (!D) return; const d = D; D = null; unhov(); if (d.g) d.g.remove();
      const t = dropAt(e.clientX, e.clientY);
      if (!d.moved) return tap(d.s, t);
      if (!drop(d.s, t) && d.s.slot > 0) clear(d.s.slot);   // kéo từ ô ra ngoài: gỡ
      sel = null; draw();
    }, true);
    document.addEventListener('pointercancel', () => { if (D && D.g) D.g.remove(); D = null; unhov(); }, true);
    document.addEventListener('click', e => { if (G.skSet && e.target.closest && e.target.closest('#wheel .sk')) { e.stopPropagation(); e.preventDefault(); } }, true);   // đang cài thì bấm ô không ra chiêu
    addEventListener('keydown', e => { if (G.skSet && e.key === 'Escape') { e.stopPropagation(); exit(); } }, true);
    function enter() { if (!G.bar) return; closePanel(); G.skSet = true; sel = null; $('wheel').classList.add('skset'); box.hidden = false; draw(); }
    function exit() { G.skSet = false; sel = null; D = null; $('wheel').classList.remove('skset'); box.hidden = true; for (let i = 0; i < 9; i++) { const b = $('sk' + i); if (b) b.classList.remove('sel', 'hov'); } save(); }
    btn.onclick = enter;
    G.skSetOpen = enter;
  })();

  // ======================= CẢNH HỘI THOẠI: NPC GẦN, TRỰC DIỆN, PHÔNG VẼ RIÊNG (bản 9.0) =======================
  const DS = { scene: null, cam: null, bg: {}, models: {}, cur: null, kind: '', t: 0 };
  // phông người dùng vẽ: assets/ui/bg9.webp (3×3 ô 512×341): đình · cổng làng · làng ven sông / đền · cầu son hồ sen · trại lính / lũy tre ruộng · chợ bến · gốc đa sân đình
  const BG9 = { dinh: [0, 0], cong: [1, 0], song: [2, 0], den: [0, 1], ho: [1, 1], trai: [2, 1], dong: [0, 2], cho: [1, 2], gocda: [2, 2] };
  const BG9_TO = { dinh: 'san_trong', cong: 'cong_lang', song: 'ben_song', den: 'den_san', ho: 'hosen_den', trai: 'trai_linh', dong: 'dong_que', cho: 'cho_que', gocda: 'goc_da' };
  // bản 9.21: phông hội thoại vẽ tay theo từng nơi (assets/ui/dlg/*.webp, tranh người dùng gửi) — phủ kín màn hình, giữ tỉ lệ
  const DLG_BG = ['hosen_den', 'ben_song', 'goc_da', 'trai_linh', 'den_san', 'den_trong', 'thuy_dinh', 'san_trong', 'dong_que', 'cong_lang', 'cho_que'];
  const DS_KIND = { gialang: 'goc_da', cuoi: 'goc_da', vuahung: 'den_trong', mynuong: 'den_san', haisen: 'thuy_dinh', quanho: 'hosen_den', lytruong: 'san_trong', lacnu: 'san_trong', thaydo: 'cho_que', onglai: 'ben_song', thachsanh: 'dong_que', cotam: 'hosen_den', mucdong: 'dong_que', banuoc: 'cho_que', banhoa: 'cho_que', vosu: 'cong_lang', lactuong: 'trai_linh', tuongvoi: 'trai_linh', tuongngua: 'trai_linh',
    caolo: 'trai_linh', anduong: 'den_trong', linhgac: 'cong_lang', lainuoc: 'ben_song', thoren: 'trai_linh', bahang: 'cho_que', thuybinh: 'thuy_dinh', laonong: 'dong_que', noothan: 'trai_linh', tuongkq: 'hosen_den', giengngoc: 'den_san' };
  const dlgTex = {}, DS_WAIT = new THREE.Color(0x1c100a);
  const dlgBg = k => { if (!dlgTex[k]) { const t = dlgTex[k] = new THREE.TextureLoader().load('assets/ui/dlg/' + k + '.webp', () => { t.ok = true; if (DS.scene && DS.kind === k) DS.scene.background = t; }); t.encoding = THREE.sRGBEncoding; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; } return dlgTex[k]; };
  setTimeout(() => DLG_BG.forEach((k, i) => setTimeout(() => dlgBg(k), i * 1500)), 15000);   // tải dần lúc rảnh để lần đầu nói chuyện đã có sẵn tranh
  let bg9Tex = null;
  const bg9 = () => { if (!bg9Tex) { bg9Tex = new THREE.TextureLoader().load('assets/ui/bg9.webp'); bg9Tex.encoding = THREE.sRGBEncoding; bg9Tex.generateMipmaps = false; bg9Tex.minFilter = THREE.LinearFilter; } return bg9Tex; };
  // chọn một ô trong ảnh ghép, phủ kín màn hình (cắt bớt theo tỉ lệ)
  function fitBg(t, cell, W, H) {
    const cw = 1 / 3, ch = 341 / 1024, ia = 512 / 341, ca = W / H, sx = Math.min(1, ca / ia), sy = Math.min(1, ia / ca);
    t.repeat.set(cw * sx * 0.985, ch * sy * 0.985); t.offset.set(cell[0] * cw + cw * (1 - sx * 0.985) / 2, 1 - (cell[1] + 1) * ch + ch * (1 - sy * 0.985) / 2);
  }
  function dsInit() {
    if (DS.scene) return;
    const sc = DS.scene = new THREE.Scene();
    sc.add(new THREE.HemisphereLight(0xfff0dc, 0x4a3020, 0.85));
    const key = new THREE.DirectionalLight(0xffe2c0, 1.05); key.position.set(-160, 260, 420); sc.add(key);
    const rim = new THREE.DirectionalLight(0x9ac8ff, 0.7); rim.position.set(220, 200, -300); sc.add(rim);
    DS.cam = new THREE.PerspectiveCamera(26, innerWidth / innerHeight, 5, 5000);
  }
  async function dsModel(u) {
    if (u !== hero && !u.body) return null;   // vật (trống đồng, điểm nhặt) không có mô hình hội thoại
    const key = u === hero ? 'hero' : u.id;
    if (DS.models[key]) return DS.models[key];
    let m = null;
    try { m = u === hero ? await makeHero(CHAR.fac, CHAR.lp, CHAR.sex, heroLook()) : await VL.actor(u.body, u.route); } catch (e) { console.warn(e); }
    if (m) { m.play('idle', true); if (u === hero) m._look = heroLook(); DS.models[key] = m; }
    return m;
  }
  function dsBg(kind) {
    if (DLG_BG.includes(kind)) { const t = dlgBg(kind); return t.ok ? t : DS_WAIT; }
    if (BG9[kind]) return bg9();
    if (!DS.bg[kind]) { const t = new THREE.CanvasTexture(HK.art.backdrop(kind)); t.encoding = THREE.sRGBEncoding; DS.bg[kind] = t; }
    return DS.bg[kind];
  }
  async function dsShow(u) {
    dsInit();
    const n = G.dlgFocus; DS.kind = (n && (n.dlg || DS_KIND[n.id])) || 'cong_lang';
    if (BG9_TO[DS.kind]) DS.kind = BG9_TO[DS.kind];   // bản 106: tấm ghép bg9.webp đã gỡ (nhường chỗ ảnh trang bị), dùng ảnh riêng từng cảnh
    DS.scene.background = dsBg(DS.kind);
    const m = await dsModel(u);
    if (!HUD.dlgOpen || (G.dlgWho || G.dlgFocus) !== u || !m) return;
    if (DS.cur && DS.cur !== m) DS.scene.remove(DS.cur.root);
    DS.cur = m; DS.scene.add(m.root); m.root.position.set(0, 0, 0); m.face(0.12); m.yaw = m.wantYaw; m.play('idle', true); DS.t = 0;
    HK.R.alt = { scene: DS.scene, camera: DS.cam }; $('dialog').classList.add('ds');
  }
  // cận cảnh hội thoại chỉ có một nhân vật nên vẽ nét hơn: tạm nâng tỉ lệ điểm ảnh (tối đa 2), đóng thì trả lại mức cũ
  function dsPR(on) {
    const r = HK.R.renderer; if (!r) return; const cur = r.getPixelRatio();
    if (on) { const want = Math.min(devicePixelRatio || 1, 2); if (cur !== want) { DS.pr0 = cur; r.setPixelRatio(DS.prOn = want); } }
    else if (DS.pr0 != null) { if (cur === DS.prOn) r.setPixelRatio(DS.pr0); DS.pr0 = null; }
  }
  function dsHide() { dsPR(false); if (DS.cur) DS.scene.remove(DS.cur.root); DS.cur = null; if (HK.R.alt && HK.R.alt.scene === DS.scene) HK.R.alt = null; $('dialog').classList.remove('ds'); if (DS.cam) DS.cam.clearViewOffset(); }
  function dsTick(dt) {
    if (!DS.cur || !HK.R.alt || HK.R.alt.scene !== DS.scene) { if (DS.pr0 != null) dsPR(false); return; }
    dsPR(true);
    const W = innerWidth, H = innerHeight, cam = DS.cam, m = DS.cur, h = m.height || 180, port = H > W;
    DS.t += dt; const e = Math.min(1, DS.t / 450), ease = 1 - Math.pow(1 - e, 3);
    // khung nửa người: đầu ở 1/4 trên, NPC lệch phải (dọc thì ở giữa), máy quay trôi nhẹ
    const visH = h * (port ? 0.95 : 0.78), dist = visH / (2 * Math.tan(13 * Math.PI / 180)) * (1.25 - 0.25 * ease);
    const sway = Math.sin(HK.now * 0.0004) * 6;
    cam.aspect = W / H; cam.position.set(sway, h * 0.8, dist); cam.lookAt(sway * 0.3, h * (port ? 0.64 : 0.7), 0);
    cam.setViewOffset(W, H, port ? 0 : -W * 0.12, port ? -H * 0.06 : 0, W, H); cam.updateProjectionMatrix();
    const bg = DS.scene.background; if (bg && BG9[DS.kind]) fitBg(bg, BG9[DS.kind], W, H); else if (bg && bg.image) { const ia = bg.image.width / bg.image.height, ca = W / H; bg.repeat.set(Math.min(1, ca / ia), Math.min(1, ia / ca)); bg.offset.set((1 - bg.repeat.x) / 2, (1 - bg.repeat.y) / 2); }
    m.face(0.12); m.update(dt); m.root.position.set(0, 0, 0);
  }

  // ======================= ĐI LẠI =======================
  function travel(map, entry, force) {   // force: công cụ thử GM, bỏ qua khoá cấp
    if (!HK.MAPS[map]) return; if (!force && HK.travelGate && HK.travelGate(map, entry) === false) return;   // khoá cấp độ bản đồ (data/the_gioi.js)
    G.started = false; HK.input.enabled = false;
    lootAll(); S.map = map; S.entry = entry || null; S.pos = null; save();
    try { sessionStorage.setItem('hk.sess', ACCOUNT || ''); sessionStorage.setItem('hk.auto', CHAR.name); sessionStorage.setItem('hk.go', CHAR.name + '|' + map); } catch (_) {}
    HK.net.flush(); $('fade').style.opacity = 1; HUD.banner(HK.MAPS[map].name, 'Đang lên đường…', 3000);
    setTimeout(() => location.reload(), 700);
  }
  function goTo(x, z, silent, guide) {
    G.guide = !!guide; if (guide) windFx();   // bản 254: đi theo chỉ dẫn nhiệm vụ: nhanh hơn 50%, có gió lướt
    x = HK.clamp(x, 300, WD.W - 300); z = HK.clamp(z, 300, WD.H - 300);
    const tt = G.talkTo; if (tt && WD.standNear && Math.hypot(x - tt.x, z - tt.z) < 220) { const sp = WD.standNear(tt.x, tt.z, hero.x, hero.z); if (sp) { x = sp.x; z = sp.z; } }   // chỗ đứng trống cạnh NPC, không bên kia tường
    const p = WD.findPath(hero.x, hero.z, x, z); G.path = p && p.length ? p : [{ x, z }]; G.moveTo = G.path.shift();
    G.dest = { x, z }; G.stk = { x: hero.x, z: hero.z, t: HK.now, n: 0, p: 0 };
    G.target = null; G.pending = null; G.manualUntil = HK.now + 2500; if (!silent) HK.fx.marker(x, z, 0xffe2a8);
  }
  function jump() {
    if (!canAct() || SK.lunging(hero) || HK.now < hero.busyUntil) return;
    const d = HK.input.dir(); jumpDir = d || { x: Math.sin(hero.theta), z: Math.cos(hero.theta) }; jumpT = 0;
    hero.theta = Math.atan2(jumpDir.x, jumpDir.z); hero.model.face(hero.theta); hero.model.play('jump', false); G.moveTo = null; G.path = [];
    HK.fx.dust(hero.x, hero.z, { n: 8 }); HK.audio.play('jump');
  }

  // ======================= NHIỆM VỤ =======================
  const Q = () => HK.QUESTS[S.q.i];
  function questKill(m) {
    const q = Q(); if (!q || q.type !== 'kill' || S.q.st !== 'go' || q.mob !== m.id) return;
    S.q.c++; HUD.log(q.name + ': ' + Math.min(S.q.c, q.n) + '/' + q.n, 'q');
    if (S.q.c >= q.n) { S.q.st = 'ret'; HUD.log('Đã đủ. Quay về gặp ' + npcName(q.to) + '.', 'q'); }
  }
  const npcName = id => { const n = G.npcs.find(n => n.id === id); return n ? n.name : id; };
  // thẻ nhiệm vụ (engine/hop_thuong.js): trả nhiệm vụ qua thẻ "Hoàn Thành", vật phẩm thưởng hiện hộp "Chúc mừng nhận được"
  function turnIn(q) { if (HUD.questCard) HUD.questCard(q, 'tra', () => complete(q, true)); else complete(q); }
  function complete(q, viaCard) {
    HK.audio.play('quest');
    const r = q.reward || {}; S.silver += r.silver || 0; if (r.item) { S.items.push(r.item); HUD.log('Nhận được: ' + r.item + '.', 'loot'); }
    if (q.take) { const i = S.items.indexOf(q.take); if (i >= 0) S.items.splice(i, 1); }   // vật nhiệm vụ đã dùng (lẫy nỏ gắn vào Nỏ Thần)
    HUD.log('Hoàn thành nhiệm vụ: ' + q.name + '. +' + (r.exp || 0) + ' kinh nghiệm, +' + (r.silver || 0) + ' bạc.', 'q');
    gainExp(r.exp || 0); S.q = { i: S.q.i + 1, st: 'new', c: 0 }; save();
    const ob = q.glow && G.npcs.find(n => n.id === q.glow);
    if (q.id === 'q6' || ob) {
      const d = ob || WD.drumPos, y = WD.height(d.x, d.z) + 220;
      for (let i = 0; i < 4; i++) HK.later(() => HK.fx.ring(d.x, d.z, { r: 420 + i * 120, dur: 1600, color: 0xffe2a0, color2: 0xc0281c, grow: 0.5 }), i * 260);
      HK.fx.flash(d.x, y, d.z, { size: 600, dur: 500 }); HK.fx.embers(d.x, y, d.z, { n: 50, r0: 120, up1: 0.5 });
    }
    if (q.id === 'q6') setTimeout(() => HUD.banner('Chương 1 hoàn thành', 'Đã nhận Mảnh Trống Đồng I · Chương 2: Loa Thành đã mở — gặp Ông Lái Đò ở bến sông', 5600), 600);
    else if (q.banner) setTimeout(() => HUD.banner(q.banner[0], q.banner[1], 5600), 600);
    else if (!viaCard) HUD.banner('Hoàn thành', q.name, 2200);
    if (viaCard && r.item && HUD.reward) HUD.reward({ items: [{ k: 'item', n: 1, name: r.item, q: 2, html: vqiOf(r.item) }] });
    if (q.type === 'travel') setTimeout(() => travel(q.dest, q.entry), 900);
    else chainNext();
  }
  // bản 280: giao xong nhận luôn việc mới — người giao việc kế tiếp ở gần (≤ 700) thì tự mở lời giao việc, không phải bấm lại.
  // Đợi hết hội thoại, thước phim, hộp phần thưởng; quá 12 giây thì thôi (bảng nhiệm vụ vẫn chỉ đường như cũ).
  function chainNext() {
    const i0 = S.q.i, t0 = performance.now();
    const tick = () => {
      if (!G.started || S.q.i !== i0 || S.q.st !== 'new' || hero.dead || performance.now() - t0 > 12000) return;
      const busy = HUD.dlgOpen || HUD.askOpen || HUD.cardOpen || (HK.CINE && HK.CINE.on) || (document.getElementById('rwPop') && !document.getElementById('rwPop').hidden) || P.on;
      if (busy) { setTimeout(tick, 350); return; }
      const nq = Q(); if (!nq || qMap(nq) !== S.map) return;
      const n = G.npcs.find(u => u.id === nq.from && !(u.model && u.model.root && u.model.root.visible === false));
      if (!n || Math.hypot(n.x - hero.x, n.z - hero.z) > 700) return;
      interact(n);
    };
    setTimeout(tick, 700);
  }
  HUD.onDlgLine = (w, i, txt) => {   // bản 258: đọc giọng trước, rồi mới dựng hình (lỗi dựng hình không làm mất tiếng)
    const show = u => { try { if (G.dlgLite) liteShow(G.dlgFocus); else dsShow(u); } catch (e) { console.warn('hội thoại', e); } };
    const say = (t, who) => { try { const A = HK.audio; if (A.unlock) A.unlock(); if (A.ctx && A.ctx.state === 'suspended') A.ctx.resume(); A.say(t, who); } catch (e) { console.warn('giọng đọc', e); } };
    if (G.dlgMute) { HK.audio.hush(true); if (G.dlgFocus) { G.dlgWho = G.dlgFocus; show(G.dlgWho); } return; }
    const n = G.dlgFocus; if (!n) { say(txt, null); return; }
    G.dlgWho = (w && CHAR && w === CHAR.name) ? hero : n;
    say(txt, G.dlgWho === hero ? { sex: String(CHAR.sex)[0] } : n); show(G.dlgWho); };
  HUD.onDlgEnd = () => { G.dlgFocus = null; G.dlgWho = null; G.dlgMute = false; G.dlgLite = false; dsHide(); liteHide(); HK.audio.hush(); };
  // ---- bản 254: NPC ngoài nhiệm vụ chính / phụ: không cận cảnh, chỉ chân dung nhỏ góc trái dưới + dòng chữ ở đáy, vẫn đọc giọng ----
  const LP = { r: null, sc: null, cam: null, cv: null, m: null, raf: 0, last: 0 };
  function liteInit() {
    if (LP.r) return true; const box = $('dialog'); if (!box || !window.THREE) return false;
    const cv = LP.cv = HK.mk('canvas', 'dlgPor'); box.appendChild(cv);
    try { LP.r = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, powerPreference: 'low-power' }); } catch (e) { cv.remove(); return false; }
    LP.r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); LP.r.outputEncoding = THREE.sRGBEncoding;
    const sc = LP.sc = new THREE.Scene(); sc.add(new THREE.HemisphereLight(0xfff0dc, 0x4a3020, 0.95));
    const key = new THREE.DirectionalLight(0xffe2c0, 1.05); key.position.set(-160, 260, 420); sc.add(key); const rim = new THREE.DirectionalLight(0x9ac8ff, 0.6); rim.position.set(220, 200, -300); sc.add(rim);
    LP.cam = new THREE.PerspectiveCamera(24, 1, 5, 5000); return true;
  }
  function liteLoop() {
    if (!LP.m) { LP.raf = 0; return; } LP.raf = requestAnimationFrame(liteLoop);
    const now = performance.now(), dt = Math.min(60, now - (LP.last || now)); LP.last = now;
    const cv = LP.cv, w = cv.clientWidth | 0, h = cv.clientHeight | 0; if (!w || !h) return;
    if (cv.width !== Math.round(w * LP.r.getPixelRatio())) { LP.r.setSize(w, h, false); LP.cam.aspect = w / h; LP.cam.updateProjectionMatrix(); }
    const m = LP.m, H = m.height || 180, vis = H * 0.92, dist = vis / (2 * Math.tan(12 * Math.PI / 180));   // bản 256: khung rộng, đủ đầu tóc
    LP.cam.position.set(-H * 0.04, H * 0.66, dist); LP.cam.lookAt(0, H * 0.64, 0);
    try { m.face(0.35); m.update(dt); m.root.position.set(0, 0, 0); } catch (e) {}
    LP.r.render(LP.sc, LP.cam);
  }
  async function liteShow(u) {
    const box = $('dialog'); box.classList.add('lite');
    box.style.backgroundImage = '';   // bản 257: giữ nguyên cảnh bản đồ phía sau (không tranh nền, không cận cảnh)
    if (!u || !liteInit()) return;
    const m = await dsModel(u); if (!m || !HUD.dlgOpen || !G.dlgLite || G.dlgFocus !== u) return;
    if (DS.cur === m) { DS.scene.remove(m.root); DS.cur = null; }
    if (LP.m && LP.m !== m) LP.sc.remove(LP.m.root);
    LP.m = m; LP.sc.add(m.root); m.root.position.set(0, 0, 0); m.face(0.35); m.yaw = m.wantYaw; m.play('idle', true); LP.cv.classList.add('on');
    if (!LP.raf) { LP.last = 0; LP.raf = requestAnimationFrame(liteLoop); }
  }
  function liteHide() { const box = $('dialog'); if (box) { box.classList.remove('lite'); box.style.backgroundImage = ''; } if (LP.cv) LP.cv.classList.remove('on'); if (LP.m) LP.sc.remove(LP.m.root); LP.m = null; if (LP.raf) cancelAnimationFrame(LP.raf); LP.raf = 0; }
  { const css = document.createElement('style'); css.textContent = [
    '#dialog .dlgPor{display:none}',
    '#dialog.lite{background:none}#dialog.lite .pet{display:none}',
    '#dialog.lite .dbar{padding-left:max(250px,26vw)}',
    '#dialog.lite #dlgNext{opacity:.8}',
    '#dialog.lite .dlgPor.on{display:block;position:absolute;left:0;bottom:0;z-index:2;width:clamp(220px,26vw,400px);height:clamp(300px,52vh,600px);pointer-events:none;filter:drop-shadow(0 6px 10px rgba(0,0,0,.55))}'
  ].join('\n'); document.head.appendChild(css); }
  // bản 78: lời nhiệm vụ (chính, phụ) đọc đủ mọi câu. Lời thường của NPC (HK.NPC_TALK) và lời người chở đò
  // mỗi lần bấm chỉ hiện và đọc một câu (chọn ngẫu nhiên, không lặp câu vừa nói). G.dlgMute = true thì chỉ hiện chữ.
  { const dlg0 = HUD.dialog, lastIdle = new Map();
    HUD.dialog = function (lines, onDone) {
      const f = G.dlgFocus, talk = HK.NPC_TALK || {};
      const idle = Array.isArray(lines) && (Object.values(talk).indexOf(lines) >= 0 || !!(f && f.travel && lines === f.travel.lines));
      G.dlgMute = false;
      if ((idle || G.dlgLite) && Array.isArray(lines) && lines.length > 1) { const k = lastIdle.get(lines); let j = Math.floor(Math.random() * lines.length); if (j === k) j = (j + 1) % lines.length; lastIdle.set(lines, j); lines = [lines[j]]; }
      return dlg0.call(this, lines, onDone);
    }; }
  function interact(n) {
    G.talkTo = null; G.moveTo = null; G.path = [];
    hero.theta = Math.atan2(n.x - hero.x, n.z - hero.z); hero.model.face(hero.theta); hero.model.play('idle', true);
    if (n.model) n.model.face(Math.atan2(hero.x - n.x, hero.z - n.z));
    G.dlgFocus = n; G.dlgWho = n; G.dlgLite = false;
    const q = Q();
    if (q) {
      if (qMap(q) === S.map && S.q.st === 'new' && n.id === q.from) { HUD.dialog(q.intro, () => { if (q.type === 'travel') { if (HK.travelGate && HK.travelGate(q.dest, q.entry) === false) return; HUD.ask(q.ask || ('Lên đường tới ' + HK.MAPS[q.dest].name + '?'), q.askSub || '', 'Lên đường', 'Để sau', ok => { if (ok) complete(q); }); return; } if (q.type === 'talk' && q.to === q.from) { if (q.done) HUD.dialog(q.done, () => turnIn(q)); else turnIn(q); } else { const acc = () => { S.q.st = 'go'; S.q.c = 0; save(); HUD.log('Nhận nhiệm vụ: ' + q.name + '.', 'q'); }; if (HUD.questCard) HUD.questCard(q, 'nhan', acc); else acc(); } }); return; }
      if (qMap(q) === S.map && ((S.q.st === 'go' && q.type !== 'kill') || S.q.st === 'ret') && n.id === q.to) { HUD.dialog(q.done || [['', 'Xong việc.']], () => turnIn(q)); return; }
    }
    // người chở đò / dẫn đường sang bản đồ khác (mở khi đã xong nhiệm vụ cần thiết)
    const fo = ferryOpts(n);
    if (fo.length > 1) { G.dlgLite = true; HUD.dialog(HK.NPC_TALK[n.id] || fo[0].lines || [[n.name, 'Đò sẵn rồi, người muốn sang đâu?']], () => ferryMenu(n, fo)); return; }
    const tv = fo[0];
    if (tv) {
      G.dlgLite = true; HUD.dialog(tv.lines || HK.NPC_TALK[n.id] || [[n.name, '…']], () => (HK.travelGate && HK.travelGate(tv.map, tv.entry) === false) || HUD.ask(tv.ask || ('Đi ' + HK.MAPS[tv.map].name + '?'), tv.sub || '', tv.yes || 'Lên đường', 'Ở lại', ok => { if (ok) travel(tv.map, tv.entry); }));
      return;
    }
    if (n.shop === 'rx' || n.id === 'thaylanghl') { HUD.ask(n.name, 'Thuốc nam tự hái, tự sao. Người cần gì?', 'Mua thuốc', 'Hỏi chuyện', ok => { if (ok) return rxShop(n); if (HK.SQ && HK.SQ.interact(n)) return; G.dlgLite = true; HUD.dialog(HK.NPC_TALK[n.id] || TL_LINES.map(l => [n.name, l[1]])); }); return; }
    if (HK.SQ && HK.SQ.interact(n)) return;   // nhiệm vụ phụ
    G.dlgLite = true; HUD.dialog(HK.NPC_TALK[n.id] || [[n.name, '…']]);
  }
  const questDone = id => !id || HK.QUESTS.findIndex(q => q.id === id) < S.q.i;
  function questInfo() {
    const q = Q();
    if (!q) { const L = HK.QUESTS[HK.QUESTS.length - 1]; return L && L.after ? { t: L.after[0], s: L.after[1], where: null } : { t: 'Chương 1 đã xong', s: 'Mảnh Trống Đồng I đã về tay. Chương 2: Loa Thành sắp mở.', where: null }; }
    if (qMap(q) !== S.map) { const tv = G.npcs.find(n => ferryOpts(n).some(t => t.map === qMap(q))); return { t: q.name, s: 'Việc ở ' + HK.MAPS[qMap(q)].name + (tv ? ' — gặp ' + tv.name + ' để lên đường.' : '.'), where: tv || null }; }
    if (S.q.st === 'new') return { t: q.name, s: 'Gặp ' + npcName(q.from) + ' để nhận việc.', where: G.npcs.find(n => n.id === q.from) };
    if (S.q.st === 'go' && q.type === 'kill') { const r = WD.regions.find(r => r.id === q.region); return { t: q.name, s: q.goal + ' (' + S.q.c + '/' + q.n + ')', where: r && (r.rect ? { x: (r.rect[0].x0 + r.rect[0].x1) / 2, z: (r.rect[0].z0 + r.rect[0].z1) / 2 } : { x: r.circle[0], z: r.circle[1] }) }; }
    if (S.q.st === 'go') return { t: q.name, s: q.goal || ('Gặp ' + npcName(q.to)), where: G.npcs.find(n => n.id === q.to) };
    return { t: q.name, s: 'Quay về gặp ' + npcName(q.to) + '.', where: G.npcs.find(n => n.id === q.to) };
  }
  function npcMark(n) {
    const q = Q(); let mk = '';
    if (q) {
      if (qMap(q) !== S.map) { if (ferryOpts(n).some(t => t.map === qMap(q))) mk = '!'; }   // việc ở bản đồ khác: dấu trên người chở đò
      else if (S.q.st === 'new' && n.id === q.from) mk = '!';
      else if (((S.q.st === 'go' && q.type !== 'kill') || S.q.st === 'ret') && n.id === q.to) mk = '?';
    }
    const sq = !mk && HK.SQ ? HK.SQ.mark(n) : '';   // dấu nhiệm vụ phụ: màu lam
    if (n.lb && n.lb.firstChild) n.lb.firstChild.classList.toggle('sq', !!sq);
    return mk || sq;
  }
  $('qBody').onclick = () => {
    const q = Q();
    if (q && qMap(q) !== S.map && HK.MAPS[qMap(q)]) { const fn = ferryFor(qMap(q)); if (fn) { G.talkTo = fn; goTo(fn.x, fn.z + 110, false, true); HUD.log('Tự đi tới ' + fn.name + ' để lên đường.', 'dim'); return; } }   // bản 280: có người chở đò trên bản đồ này thì chạy tới chỗ họ trước
    if (q && qMap(q) !== S.map && HK.MAPS[qMap(q)]) {   // bản 254: việc ở bản đồ khác → hỏi rồi đưa thẳng tới đó, vào bản đồ thì tự chạy tới chỗ làm nhiệm vụ
      const mp = qMap(q), nm = HK.MAPS[mp].name;
      return HUD.ask('Nhiệm vụ ở ' + nm, q.name + ' — bạn muốn tới ' + nm + ' ngay không?', 'Tới ngay', 'Để sau', ok => {
        if (!ok || (HK.travelGate && HK.travelGate(mp, null) === false)) return;
        try { sessionStorage.setItem('hk.autoQ', 'main'); } catch (_) {} travel(mp, null);
      });
    }
    const w = questInfo().where; if (!w) return;
    if (!WD.findPath(hero.x, hero.z, w.x, w.z)) { const fn = ferryFor(null, w); if (fn) { G.talkTo = fn; goTo(fn.x, fn.z + 110, false, true); HUD.log('Mục tiêu ở bờ bên kia — tự đi tới ' + fn.name + ' để qua sông.', 'dim'); return; } }   // bản 280
    if (w.id) { G.talkTo = w; goTo(w.x, w.z + 120, false, true); } else goTo(w.x, w.z, false, true); HUD.log('Tự đi tới mục tiêu nhiệm vụ.', 'dim'); };
  setInterval(() => { if (!G.started || !S) return; let k = null; try { k = sessionStorage.getItem('hk.autoQ'); } catch (_) {} if (k !== 'main') return;
    try { sessionStorage.removeItem('hk.autoQ'); } catch (_) {} setTimeout(() => { if (!HUD.dlgOpen) $('qBody').onclick(); }, 1200); }, 700);
  // gió lướt quanh người khi chạy theo chỉ dẫn (một vật thể, bám theo nhân vật, tắt dần khi dừng)
  function windFx() {
    if (G.windFx || !HK.fx || !HK.fx.add) return;
    const n = 26, pos = new Float32Array(n * 6), col = new Float32Array(n * 6), L = [];
    for (let i = 0; i < n; i++) L.push({ a: Math.random() * Math.PI * 2, r: 30 + Math.random() * 55, y: 15 + Math.random() * 160, p: Math.random(), len: 70 + Math.random() * 90, sp: 0.8 + Math.random() * 0.7 });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const ln = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    ln.frustumCulled = false; ln.renderOrder = 7; let fade = 0, dustT = 0;
    G.windFx = HK.fx.add({ obj: ln, keep: true, update(dt) {
      const on = G.guide && G.moveTo && G.started; fade = Math.max(0, Math.min(1, fade + (on ? dt / 220 : -dt / 320)));
      if (!on && fade <= 0) { G.windFx = null; return false; }
      const th = hero.theta, fx = Math.sin(th), fz = Math.cos(th), sx = fz, sz = -fx, hy = WD.height(hero.x, hero.z) + (hero.lift || 0);
      for (let i = 0; i < n; i++) { const s = L[i], j = i * 6; s.p += dt * 0.0024 * s.sp; if (s.p > 1) { s.p -= 1; s.a = Math.random() * Math.PI * 2; s.y = 15 + Math.random() * 160; }
        const off = (0.55 - s.p) * 240, lat = Math.cos(s.a) * s.r, bx = hero.x + fx * off + sx * lat, bz = hero.z + fz * off + sz * lat, by = hy + s.y;
        pos[j] = bx; pos[j + 1] = by; pos[j + 2] = bz; pos[j + 3] = bx - fx * s.len; pos[j + 4] = by + 4; pos[j + 5] = bz - fz * s.len;
        const a = Math.sin(s.p * Math.PI) * fade * 0.9; col[j] = 0.8 * a; col[j + 1] = 0.92 * a; col[j + 2] = a; col[j + 3] = 0.2 * a; col[j + 4] = 0.35 * a; col[j + 5] = 0.5 * a; }
      g.attributes.position.needsUpdate = true; g.attributes.color.needsUpdate = true;
      if (on && (dustT += dt) > 220) { dustT = 0; HK.fx.dust(hero.x - fx * 40, hero.z - fz * 40, { n: 5, size: 70, life: 600 }); }
      return true; } });
  }
  $('qBody').onkeydown = e => { if (e.key === 'Enter') $('qBody').onclick(); };

  // ======================= CHẠM / PHÍM =======================
  function pickUnit(cx, cy, list, rad, hFn) { let best = null, bd = rad; for (const u of list) { const p = HK.R.toScreen(u.x, WD.height(u.x, u.z) + hFn(u), u.z); if (!p.ok) continue; const d = Math.hypot(p.x - cx, p.y - cy); if (d < bd) { bd = d; best = u; } } return best; }
  HK.on('tap', (cx, cy) => {
    if (!G.started || HUD.dlgOpen || HUD.askOpen || hero.dead) return;
    const m = pickUnit(cx, cy, G.mobs.filter(m => m.alive), 70, m => m.T.h * 0.5);
    if (m) { G.target = m; G.moveTo = null; G.path = []; G.talkTo = null; G.chase = true; HK.fx.marker(m.x, m.z, 0xff6a50); return; }
    if (HK.xh && HK.xh.pick && HK.xh.pick(cx, cy)) return;   // bản 395: bấm vào người chơi khác → bảng tương tác (engine/xa_hoi.js)
    const n = pickUnit(cx, cy, G.npcs.filter(n => !(n.model && n.model.root && n.model.root.visible === false)), 80, n => (n.h || 120));
    if (n) { if (Math.hypot(n.x - hero.x, n.z - hero.z) < 200) interact(n); else { G.talkTo = n; goTo(n.x, n.z + 110); } return; }
    const p = WD.pickGround(cx, cy); if (p) { G.talkTo = null; goTo(p.x, p.z); }
  });
  HK.on('key', (k) => {
    if (!G.started || HUD.askOpen) return;
    if (HUD.dlgOpen) { if (k === 'Space' || k === 'Enter') $('dlgNext').click(); return; }
    const m = /^Digit([1-9])$/.exec(k); if (m && !G.skSet) { const id = G.bar ? G.bar[+m[1] - 1] : (G.skills[+m[1] - 1] || {}).id; if (id) useSkill(id, true); }
    if (k === 'Space') jump();
    if (k === 'Tab') toggleBig();
    if (k === 'KeyF') setAuto(!autoFight);
    if (k === 'KeyZ') rxQuick('hp', true); if (k === 'KeyX') rxQuick('mp', true);
    if (!HK.cam.fixed) { if (k === 'KeyQ') HK.cam.yaw += 0.3; if (k === 'KeyE') HK.cam.yaw -= 0.3; }
    if (k === 'KeyN') $('bDay').click();
    if (k === 'Escape') { HUD.toggleBig(false); $('setDlg').hidden = true; if (P.on) closePanel(); }
    if (!P.on && !HUD.dlgOpen && G.started) { if (k === 'KeyB') openPanel('bag'); if (k === 'KeyK') openPanel('skill'); }
  });
  function setAuto(v, quiet) { autoFight = CFG.auto = !!v; HK.cfgSave(); $('bAuto').classList.toggle('on', autoFight); $('bAuto').title = autoFight ? 'Đang tự đánh (F)' : 'Thủ công — bấm để tự đánh (F)'; $('bAuto').setAttribute('aria-label', autoFight ? 'Đang tự đánh' : 'Thủ công'); if (!quiet) HUD.log(autoFight ? 'Bật tự đánh quái.' : 'Tắt tự đánh, chỉ ra đòn khi bạn bấm.', 'dim'); }
  $('bAuto').onclick = () => setAuto(!autoFight);
  if ($('rxHp')) { $('rxHp').onclick = () => rxQuick('hp', true); $('rxMp').onclick = () => rxQuick('mp', true); }
  $('bJump').onclick = jump;
  $('bTarget').onclick = () => { const l = G.mobs.filter(m => m.alive && Math.hypot(m.x - hero.x, m.z - hero.z) < 1400).sort((a, b) => HK.dist(a, hero) - HK.dist(b, hero)); if (!l.length) return; const i = l.indexOf(G.target); G.target = l[(i + 1) % Math.min(l.length, 5)]; G.chase = true; HK.fx.marker(G.target.x, G.target.z, 0xff6a50); };
  $('bDay').onclick = () => { const n = HK.R.nightTarget ? 0 : 1; HK.R.setNight(n); $('bDay').classList.toggle('on', !!n); HUD.log(n ? 'Trời tối dần.' : 'Trời sáng.', 'dim'); };
  $('bFull').onclick = () => HUD.fullscreen();
  const bigUnits = () => [...G.mobs.filter(m => m.alive).map(m => ({ x: m.x, z: m.z, c: m.D.elite ? '#ffcf6a' : '#d8503a', r: m.D.elite ? 5 : 3 })), ...G.bots.map(b => ({ x: b.x, z: b.z, c: '#7fd0ff', r: 4 })), ...npcUnits()];
  // bản 251: NPC trên bản đồ lớn có tên — mục tiêu nhiệm vụ vàng, bán thuốc đỏ hồng, đi xa xanh, còn lại xanh lá (như nhãn trong game)
  function npcUnits() {
    const qw = (questInfo().where || {}).id, seen = new Set(), out = [];
    const vis = n => !(n.model && n.model.root && n.model.root.visible === false);
    const add = n => { const k = n.id || n.name; if (seen.has(k)) return; seen.add(k);
      if (n.isObj && n.id !== qw) { out.push({ x: n.x, z: n.z, c: '#ffe07a', r: 4 }); return; }
      const [c, p] = n.id === qw ? ['#ffd24a', 3] : n.shop ? ['#ff9a8a', 2] : n.travel ? ['#8fc8ff', 2] : ['#7dff7d', 1];
      out.push({ x: n.x, z: n.z, c, r: p > 1 ? 6 : 5, t: n.name, tc: c, p }); };
    for (const n of G.npcs) if (n.name && vis(n)) add(n);
    for (const n of WD.npcs || []) if (n.name) add(n);
    return out;
  }
  // bản đồ thật: chụp toàn cảnh bằng camera trực giao cùng góc nghiêng trong game (ẩn người, quái, hiệu ứng)
  let mapShots = 0, mapShotAt = 0;
  function shootMap() {
    if (!G.started || HK.R.night > 0.05) return false;
    const hide = [hero.model && hero.model.root, ...G.mobs.map(m => m.model && m.model.root), ...G.npcs.map(n => n.model && n.model.root), ...(G.folk || []).map(f => f.model && f.model.root), ...G.bots.map(b => b.model && b.model.root), ...[...HK.net.peers.values()].map(p => p.model && p.model.root), ...HK.fx.list.map(f => f.obj)];
    const cv = HK.R.mapShot(WD.W, WD.H, HK.cam.pitch, hide); if (!cv) return false;
    WD.mini = cv; mapShots++; mapShotAt = HK.now; return true;
  }
  G.shootMap = shootMap;
  const toggleBig0 = v => { if (v !== false && !HUD.big.open && (mapShots === 0 || (mapShots < 2 && HK.now - mapShotAt > 20000))) shootMap(); return HUD.toggleBig(v, () => HUD.drawBig(WD, hero, bigUnits(), G.moveTo ? [G.moveTo, ...G.path] : null, questInfo().where)); };
  const toggleBig = v => { if (v !== false && !HUD.big.open) Object.assign(HUD.big.v, { k: 1, cx: 0.5, cz: 0.5 }); const r = toggleBig0(v); if (HUD.big.open) bigZoomUI(); if (HUD.big.open && $('bigNpc')) { let o = null; try { o = localStorage.getItem('hk_npcList'); } catch (_) {} npcOpen(o == null ? innerWidth >= 1000 && innerWidth > innerHeight : o === '1'); setTimeout(npcView, 0); } return r; };
  $('miniWrap').onclick = () => toggleBig();
  // thanh chức năng (bản 8.5)
  $('bMap').onclick = () => toggleBig();
  $('bMenu').onclick = () => { const o = $('menu').classList.toggle('open'); $('bMenu').setAttribute('aria-expanded', o); $('bMenu').style.transform = o ? 'scaleX(-1)' : ''; HUD.fit(); };
  $('bQuest').onclick = () => HUD.foldQuest(!$('quest').classList.contains('fold'));
  const showBag = () => { const it = S.items || []; HUD.toast(it.length ? 'Hành trang: ' + it.slice(-4).join(', ') + (it.length > 4 ? '…' : '') : 'Hành trang còn trống', 2600); if (it.length) HUD.log('Hành trang: ' + it.join(', ') + '.', 'loot'); };
  void showBag; $('bBag').onclick = () => openPanel('bag'); $('bBag2').onclick = () => openPanel('bag'); $('bEquip').onclick = () => openPanel('bag'); $('bSkill').onclick = () => openPanel('skill');
  $('bFriend').onclick = () => { const n = HK.net && HK.net.peers ? HK.net.peers.size : 0; HUD.toast(n ? 'Đang có ' + (n + 1) + ' người trong làng' : 'Chưa có bằng hữu nào trực tuyến'); };
  document.querySelectorAll('#hud [data-soon]').forEach(b => b.onclick = () => HUD.toast(b.dataset.soon + ' — sắp mở'));
  $('qGo').onclick = () => $('qBody').onclick();
  // bản 251: bấm trúng chấm NPC thì tự đi tới và nói chuyện; rê chuột lên chấm hiện tên
  // bản 253: phóng to / thu nhỏ bản đồ lớn — lăn chuột (quanh con trỏ), chụm hai ngón, kéo để dời; nút + − ⌖ (về chỗ mình) ⟲ (toàn cảnh)
  const bigRedraw = () => { if (HUD.big.open && HUD.big.draw) HUD.big.draw(); };
  function bigZoom(k2, e) {
    const v = HUD.big.v, [vx, vz, vw, vh] = HUD.bigView(WD);
    let fx = 0.5, fz = 0.5; if (e) { const r = $('bigCv').getBoundingClientRect(); fx = (e.clientX - r.left) / r.width; fz = (e.clientY - r.top) / r.height; }
    const wx = vx + fx * vw, wz = vz + fz * vh; v.k = Math.max(1, Math.min(5, k2));
    const nw = WD.W / v.k, nh = WD.H / v.k; v.cx = (wx - fx * nw + nw / 2) / WD.W; v.cz = (wz - fz * nh + nh / 2) / WD.H; bigRedraw();
  }
  const bigDrag = { pts: new Map(), moved: false };
  {
    const cv = $('bigCv');
    cv.addEventListener('wheel', e => { e.preventDefault(); bigZoom(HUD.big.v.k * (e.deltaY < 0 ? 1.25 : 0.8), e); }, { passive: false });
    cv.addEventListener('pointerdown', e => { bigDrag.pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); bigDrag.moved = false; bigDrag.d0 = null; bigDrag.sx = e.clientX; bigDrag.sy = e.clientY; try { cv.setPointerCapture(e.pointerId); } catch (_) {} });
    cv.addEventListener('pointermove', e => {
      const p = bigDrag.pts.get(e.pointerId); if (!p) return; const r = cv.getBoundingClientRect(), v = HUD.big.v;
      if (bigDrag.pts.size >= 2) {   // chụm / mở hai ngón
        const [a, b] = [...bigDrag.pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y); p.x = e.clientX; p.y = e.clientY;
        const [a2, b2] = [...bigDrag.pts.values()], d2 = Math.hypot(a2.x - b2.x, a2.y - b2.y);
        if (d > 10) bigZoom(v.k * d2 / d, { clientX: (a2.x + b2.x) / 2, clientY: (a2.y + b2.y) / 2 }); bigDrag.moved = true; return;
      }
      const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
      if (Math.hypot(e.clientX - bigDrag.sx, e.clientY - bigDrag.sy) > 6) bigDrag.moved = true;
      if (bigDrag.moved && v.k > 1) { v.cx -= dx / r.width / v.k; v.cz -= dy / r.height / v.k; cv.style.cursor = 'grabbing'; bigRedraw(); }
    });
    const up = e => { bigDrag.pts.delete(e.pointerId); if (!bigDrag.pts.size) cv.style.cursor = ''; };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.style.touchAction = 'none';
  }
  function bigZoomUI() {
    if ($('bmZoom')) return; const box = $('bmBox') || $('bigmap'), z = HK.mk('div', ''); z.id = 'bmZoom';
    const b = (t, lab, f) => { const e = HK.mk('button', '', t); e.type = 'button'; e.title = lab; e.setAttribute('aria-label', lab); e.onclick = ev => { ev.stopPropagation(); f(); }; z.appendChild(e); };
    b('+', 'Phóng to', () => bigZoom(HUD.big.v.k * 1.5)); z.appendChild(Object.assign(HK.mk('span', ''), { id: 'bmZoomK' })); b('−', 'Thu nhỏ', () => bigZoom(HUD.big.v.k / 1.5));
    b('⌖', 'Về chỗ mình đứng', () => { const v = HUD.big.v; v.k = Math.max(v.k, 2.5); v.cx = hero.x / WD.W; v.cz = hero.z / WD.H; bigRedraw(); });
    b('⟲', 'Xem toàn cảnh', () => { Object.assign(HUD.big.v, { k: 1, cx: 0.5, cz: 0.5 }); bigRedraw(); });
    z.onclick = e => e.stopPropagation(); box.appendChild(z);
  }
  const npcAt = e => { const { x, z, tol } = HUD.bigPick(WD, e);
    let best = null, bd = tol; for (const u of npcUnits()) if (u.t) { const d = Math.hypot(u.x - x, u.z - z); if (d < bd) { bd = d; best = u; } } return { x, z, u: best }; };
  $('bigCv').onclick = e => { if (bigDrag.moved) { bigDrag.moved = false; return; } const { x, z, u } = npcAt(e); if (u) { const n = G.npcs.find(v => v.name === u.t) || (WD.npcs || []).find(v => v.name === u.t); if (n) { G.target = null; G.talkTo = G.npcs.find(v => v.id === n.id) || n; goTo(n.x, n.z + 110); HUD.log('Tự đi tới ' + n.name + '.', 'dim'); setTimeout(() => toggleBig(false), 250); return; } }
    G.talkTo = null; goTo(x, z); setTimeout(() => toggleBig(false), 350); };
  $('bigCv').onmousemove = e => { const { u } = npcAt(e), t = u ? u.t + ' — bấm để tới nói chuyện' : ''; if ($('bigCv').title !== t) $('bigCv').title = t; $('bigCv').style.cursor = u ? 'pointer' : ''; };
  $('bigmap').onclick = e => { if (e.target.id === 'bigmap') toggleBig(false); };

  // bản 244: danh sách NPC trên bản đồ lớn — mục tiêu nhiệm vụ lên đầu, còn lại theo khoảng cách; bấm để tự đi tới rồi nói chuyện
  let npcQ = '';
  function npcList() {
    const L = $('bigNpcL'); if (!L) return; L.innerHTML = '';
    const qw = (questInfo().where || {}).id, seen = new Set(), all = [];
    const vis = n => !(n.model && n.model.root && n.model.root.visible === false);
    for (const n of G.npcs) if (n.name && (!n.isObj || n.id === qw) && vis(n) && !seen.has(n.id || n.name)) { seen.add(n.id || n.name); all.push(n); }
    for (const n of WD.npcs || []) if (n.name && !seen.has(n.id)) { seen.add(n.id); all.push(n); }
    const dist = n => Math.hypot(n.x - hero.x, n.z - hero.z), q = npcQ.trim().toLowerCase();
    const list = all.filter(n => !q || n.name.toLowerCase().includes(q)).sort((a, b) => (b.id === qw) - (a.id === qw) || dist(a) - dist(b));
    for (const n of list) {
      const tag = n.id === qw ? ['q', 'Nhiệm vụ'] : n.shop ? ['s', 'Bán thuốc'] : n.travel ? ['t', 'Đi xa'] : n.isObj ? ['o', 'Vật'] : null;
      const b = HK.mk('button', 'bnI' + (tag ? ' ' + tag[0] : '')); b.type = 'button';
      b.innerHTML = '<b></b>' + (tag ? '<i>' + tag[1] + '</i>' : '') + '<em>' + Math.max(1, Math.round(dist(n) / 100)) + ' m</em>'; b.querySelector('b').textContent = n.name;
      b.title = 'Tự đi tới ' + n.name;
      b.onclick = () => { toggleBig(false); const t = G.npcs.find(u => u.id === n.id && u.name === n.name) || n; G.target = null; G.talkTo = t; goTo(t.x, t.z + 110); HUD.log('Tự đi tới ' + n.name + '.', 'dim'); };
      L.appendChild(b);
    }
    if (!list.length) L.appendChild(HK.mk('div', 'bnE', q ? 'Không thấy ai tên như vậy.' : 'Chưa có NPC.'));
    $('bigNpcN').textContent = all.length;
  }
  const npcOpen = v => { const p = $('bigNpc'); if (!p) return; p.hidden = !v; $('bigmap').classList.toggle('npcOn', !!v); $('bigNpcB').setAttribute('aria-expanded', String(!!v)); try { localStorage.setItem('hk_npcList', v ? '1' : '0'); } catch (_) {} if (v) npcList(); };
  if ($('bigNpcB')) {
    $('bigNpcB').onclick = e => { e.stopPropagation(); npcOpen($('bigNpc').hidden); };
    $('bigNpcF').oninput = e => { npcQ = e.target.value; npcList(); };
    $('bigNpcF').onkeydown = e => e.stopPropagation();
    $('bigNpc').onclick = e => e.stopPropagation();
    $('bigmap').addEventListener('click', () => setTimeout(npcView, 0), true);   // đổi sang bản đồ thế giới (the_gioi.js) thì ẩn danh sách
  }
  function npcView() { const w = $('bigCv').hidden; $('bigmap').classList.toggle('bmW', w); }

  // ======================= CÀI ĐẶT =======================
  const sw = (id, v) => $(id).setAttribute('aria-checked', v ? 'true' : 'false');
  function drawSet() {
    document.querySelectorAll('#cfgGfx button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === CFG.gfx));
    sw('cfgShadow', CFG.shadow); sw('cfgBloom', CFG.bloom !== false); if ($('cfgNvCao')) sw('cfgNvCao', !!(VL.hiOn && VL.hiOn())); sw('cfgDmg', CFG.dmg); drawVoices(); sw('cfgFx', CFG.fxLow); sw('cfgNa', CFG.naFx !== false); sw('cfgCine', CFG.cine !== false); if ($('cfgOrtho')) sw('cfgOrtho', CFG.ortho !== false); sw('cfgMusic', CFG.music !== false); sw('cfgSfx', CFG.sfx !== false); sw('cfgVoice', CFG.voice !== false); sw('cfgBuff', CFG.autoBuff); if ($('cfgRx')) sw('cfgRx', CFG.autoRx !== false); sw('cfgTest', CFG.test);
    $('setWho').textContent = CHAR ? CHAR.name + ' · ' + HK.FACTIONS[CHAR.fac].name + ' ' + G.route.name + ' · tài khoản ' + ACCOUNT + ' · đồ họa đang ở mức ' + HK.R.GFX.names[HK.R.GFX.lv] : '';
  }
  $('bSet').onclick = () => { drawSet(); $('setDlg').hidden = !$('setDlg').hidden; };
  $('bSet2').onclick = () => $('bSet').onclick();
  $('setClose').onclick = () => $('setDlg').hidden = true;
  document.querySelectorAll('#cfgGfx button').forEach(b => b.onclick = () => { CFG.gfx = b.dataset.v; HK.cfgSave(); try { localStorage.setItem('hk.gfxTay', '1'); } catch (_) {} HK.R.startGfx(); drawSet(); gfxHero(); });
  if ($('cfgNvCao')) $('cfgNvCao').onclick = () => { try { localStorage.setItem('hk.nvCao', VL.hiOn && VL.hiOn() ? '0' : '1'); localStorage.setItem('hk.nvCaoTay', '1'); } catch (_) {} drawSet(); gfxHero(); };   // bản 345
  $('cfgShadow').onclick = () => { CFG.shadow = !CFG.shadow; HK.cfgSave(); HK.R.applyGfx(HK.R.GFX.lv); drawSet(); };
  $('cfgDmg').onclick = () => { CFG.dmg = !CFG.dmg; HK.cfgSave(); drawSet(); };
  $('cfgBloom').onclick = () => { CFG.bloom = CFG.bloom === false; HK.cfgSave(); HK.R.applyGfx(HK.R.GFX.lv); drawSet(); };
  $('cfgFx').onclick = () => { CFG.fxLow = !CFG.fxLow; HK.cfgSave(); drawSet(); };
  $('cfgCine').onclick = () => { CFG.cine = CFG.cine === false; HK.cfgSave(); drawSet(); };
  if ($('cfgOrtho')) $('cfgOrtho').onclick = () => { CFG.ortho = CFG.ortho === false; HK.cfgSave(); drawSet(); };
  $('cfgNa').onclick = () => { CFG.naFx = CFG.naFx === false; HK.cfgSave(); if (CFG.naFx !== false && typeof CHAR !== 'undefined' && CHAR) fxFac(CHAR.fac); drawSet(); };
  function drawVoices() {
    const vs = HK.audio.voiceInfo(), F = $('cfgVoiceF'), Mv = $('cfgVoiceM'), note = $('vNote');
    const fill = (sel, g, cur) => { sel.innerHTML = ''; const o0 = HK.mk('option', '', g === 'F' ? 'Giọng nữ: tự chọn' : 'Giọng nam: tự chọn'); o0.value = ''; sel.appendChild(o0); vs.forEach(v => { const o = HK.mk('option', '', (v.natural ? '★ ' : '') + v.name); o.value = v.name; if (v.name === cur) o.selected = true; sel.appendChild(o); }); };
    fill(F, 'F', CFG.voiceF); fill(Mv, 'M', CFG.voiceM);
    note.textContent = !vs.length ? 'Máy chưa có giọng tiếng Việt. iPhone: Cài đặt → Trợ năng → Nội dung được đọc → Giọng nói → Tiếng Việt. Android: cài dữ liệu giọng Tiếng Việt trong mục Chuyển văn bản thành giọng nói.'
      : vs.some(v => v.natural) ? 'Giọng có dấu ★ là giọng tự nhiên, nghe hay nhất.' : 'Máy này chỉ có giọng thường. Mở game bằng trình duyệt Microsoft Edge sẽ có giọng tự nhiên HoaiMy (nữ) và NamMinh (nam); trên Chrome thử chọn giọng Google.';
  }
  HK.audio.onVoices = () => { if (!$('setDlg').hidden) drawVoices(); };
  $('cfgVoiceF').onchange = e => { CFG.voiceF = e.target.value; HK.cfgSave(); };
  $('cfgVoiceM').onchange = e => { CFG.voiceM = e.target.value; HK.cfgSave(); };
  $('vTest').onclick = () => { HK.audio.unlock(); HK.audio.say('Người lạ từ đâu tới? Lũ cáo kéo về ruộng phía bắc, người giúp làng được chăng?', { id: 'gialang' }); setTimeout(() => HK.audio.speaking || HK.audio.say('Dạ, con xin nhận lời.', { id: 'mynuong' }), 6500); };
  $('cfgMusic').onclick = () => { CFG.music = CFG.music === false; HK.cfgSave(); HK.audio.applyVol(); drawSet(); };
  $('cfgSfx').onclick = () => { CFG.sfx = CFG.sfx === false; HK.cfgSave(); HK.audio.applyVol(); drawSet(); };
  $('cfgVoice').onclick = () => { CFG.voice = CFG.voice === false; HK.cfgSave(); if (CFG.voice === false) HK.audio.hush(); else if (!HK.audio.hasVoice()) HUD.toast('Máy này chưa có giọng đọc tiếng Việt', 2600); drawSet(); };
  $('cfgBuff').onclick = () => { CFG.autoBuff = !CFG.autoBuff; HK.cfgSave(); drawSet(); };
  if ($('cfgRx')) $('cfgRx').onclick = () => { CFG.autoRx = CFG.autoRx === false; HK.cfgSave(); drawSet(); };
  $('cfgTest').onclick = () => { CFG.test = !CFG.test; HK.cfgSave(); drawSet(); HUD.log(CFG.test ? 'Chế độ thử: đã mở cả 5 chiêu.' : 'Tắt chế độ thử: chiêu mở theo cấp.', 'dim'); };
  const leave = () => { save(); try { sessionStorage.setItem('hk.sess', ACCOUNT || ''); } catch (_) {} HK.net.flush(); setTimeout(() => location.reload(), 150); };
  $('setSel').onclick = leave;
  $('setOut').onclick = () => { save(); try { sessionStorage.removeItem('hk.sess'); } catch (_) {} setTimeout(() => location.reload(), 150); };

  // ======================= HUD =======================
  // nhạc theo vùng: đền/đình trầm mặc, trại lính có trống trận, ruộng đồng có sáo, bến sông có đàn bầu; đêm ở làng chuyển điệu oán
  function musicFor(nm) {
    return M.nhac || 'nhacmap';   // bản 347: mọi bản đồ dùng chung nhạc thu sẵn Trống Cơm (sau này đặt M.nhac = tên chủ đề tệp cho từng bản đồ)
    const base = M.music || 'lang'; if (M.musicAll) return base;
    let th = /Đền|Đình|Miếu|Chùa/i.test(nm) ? 'den' : /Trại|Tập Võ|Lò Rèn|Doanh/i.test(nm) ? 'trai' : /Ruộng|Sân Phơi|Đồng/i.test(nm) ? 'dong' : /Sông|Bến|Đầm|Hồ/i.test(nm) ? 'song' : /Rừng|Đồi/i.test(nm) ? 'rung' : base;
    if (th === 'lang' && HK.R.night > 0.5) th = 'dem';
    return th;
  }
  // bản 234 — ảnh đại diện vẽ từ chính nhân vật (trang phục môn phái), nền màu phái; vẽ lại khi đổi ngoại trang
  let portKey = '', portT = 0;
  let portBusy = false;
  async function heroPortrait() {   // ảnh đại diện: dựng riêng một bản nhân vật (y như bảng hành trang), chụp nửa người trên nền màu môn phái
    if (portBusy || !HK.R.renderer || performance.now() < portT) return; const key = CHAR.fac + '/' + CHAR.lp + '/' + CHAR.sex + '/' + heroLook();
    if (key === portKey) return; portT = performance.now() + 1500; portBusy = true;
    const r = HK.R.renderer, N = 256; let rt = null, M = null;
    try {
      M = await makeHero(CHAR.fac, CHAR.lp, CHAR.sex, heroLook()); const sc = new THREE.Scene(), root = M.root;
      sc.add(new THREE.HemisphereLight(0xfff4e0, 0x50402c, 1.1)); const dl = new THREE.DirectionalLight(0xffffff, 0.9); dl.position.set(-160, 300, 420); sc.add(dl);
      sc.add(root); root.position.set(0, 0, 0); if (M.play) M.play('idle', true); if (M.update) M.update(0.016); root.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(root), h = M.height || Math.max(120, box.max.y - box.min.y), ty = h * 0.86, cam = new THREE.PerspectiveCamera(30, 1, 5, 5000);
      const A = Math.PI - 0.3; cam.position.set(Math.sin(A) * h * 1.05, ty + h * 0.03, Math.cos(A) * h * 1.05); cam.lookAt(0, ty - h * 0.05, 0);   // mặt nhân vật quay về -z: nhìn chếch 3/4 cam.updateMatrixWorld(); cam.updateProjectionMatrix();
      rt = new THREE.WebGLRenderTarget(N, N, { depthBuffer: true }); rt.texture.encoding = THREE.sRGBEncoding;
      const cc = r.getClearColor(new THREE.Color()), ca = r.getClearAlpha(); r.setClearColor(0x000000, 0);
      r.setRenderTarget(rt); r.clear(); r.render(sc, cam); const buf = new Uint8Array(N * N * 4); r.readRenderTargetPixels(rt, 0, 0, N, N, buf); r.setRenderTarget(null); r.setClearColor(cc, ca);
      let nz = 0; for (let i = 3; i < buf.length; i += 16) if (buf[i]) nz++;
      const cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d'), col = (HK.art.FAC_COLOR && HK.art.FAC_COLOR[CHAR.fac]) || '#d9a441';
      const gr = g.createRadialGradient(N * 0.5, N * 0.4, 8, N * 0.5, N * 0.5, N * 0.7); gr.addColorStop(0, col); gr.addColorStop(0.6, '#4a2414'); gr.addColorStop(1, '#160a06'); g.fillStyle = gr; g.fillRect(0, 0, N, N);
      const im = g.createImageData(N, N); for (let y = 0; y < N; y++) im.data.set(buf.subarray((N - 1 - y) * N * 4, (N - y) * N * 4), y * N * 4);
      const tmp = document.createElement('canvas'); tmp.width = tmp.height = N; tmp.getContext('2d').putImageData(im, 0, 0); g.drawImage(tmp, 0, 0);
      if (nz > 40) { Object.assign($('hEmb').style, { backgroundImage: 'url(' + cv.toDataURL('image/png') + ')', backgroundSize: 'cover', backgroundPosition: '50% 40%' }); $('hEmb').classList.add('port'); }
      portKey = key;
    } catch (e) { console.warn('ảnh đại diện', e); portKey = key; }
    finally { if (rt) rt.dispose(); if (M && M.root && M.root.parent) M.root.parent.remove(M.root); if (M && M.dispose) try { M.dispose(); } catch (_) {} portBusy = false; }
  }
  function hudTick() {
    if (!S) return; const st = stats(), need = expNeed(S.lv);
    $('hLv').textContent = S.lv; $('hpI').style.width = (100 * S.hp / st.maxHp) + '%'; $('hpT').textContent = HK.fmt(Math.max(0, S.hp)) + ' / ' + HK.fmt(st.maxHp);
    if (S.mp == null) S.mp = st.maxMp; if (S.mp > st.maxMp) S.mp = st.maxMp;
    if ($('mpI')) { $('mpI').style.width = (100 * S.mp / st.maxMp) + '%'; $('mpT').textContent = HK.fmt(Math.max(0, S.mp)) + ' / ' + HK.fmt(st.maxMp); }
    heroPortrait();
    $('xpI').style.width = (100 * S.exp / need) + '%'; $('xpT').textContent = 'Kinh nghiệm ' + Math.floor(100 * S.exp / need) + '%'; $('silver').textContent = HK.fmt(S.silver);
    $('power').textContent = HK.fmt((st.atk * 12 * (1 + (st.crit - 0.1) * st.critD + st.boss * 0.3) + st.def * 16 * (1 + st.dr + st.dodge) + st.maxHp * 2) + G.skills.filter(learned).length * 240);
    const qi = questInfo(), qb = $('qBody'), html = '<b>' + HK.esc(qi.t) + '</b><span>' + HK.esc(qi.s) + '</span>' + (qi.where ? '<small>Bấm để tự đi tới</small>' : '');
    if (qb.dataset.h !== html) { qb.dataset.h = html; qb.innerHTML = html; }
    for (const [el, k] of [['rxHp', 'hp'], ['rxMp', 'mp']]) { const e = $(el); if (!e) continue; const n = RX_ORD.filter(id => RX_DEF[id].k === k).reduce((a, id) => a + rxN(id), 0) + rxN('nv'), left = Math.max(0, G.rxCd[k] - HK.now);
      e.querySelector('em').textContent = n; { const pk = rxPick(k) || (k + '1'), ic = e.querySelector('.rxi'); if (ic && ic.dataset.id !== pk) { ic.dataset.id = pk; ic.className = 'rxi ' + k + ' ' + pk; } } e.classList.toggle('none', !n); e.style.setProperty('--cd', (left / RX_CD).toFixed(3)); }
    HUD.tickSkills(id => { const s = SK.get(id), left = Math.max(0, (G.cds[id] || 0) - HK.now) / 1000, cdT = s.cd * (s.basic ? 1 / st.aspd : 1); return { locked: !learned(s), learn: s.learn, left: s.basic ? 0 : left, cd: cdT ? left * 1000 / cdT : 0, on: !!(G.buffs[id] && G.buffs[id].until > HK.now), nomp: (S.mp || 0) < mpCost(s) }; });
    const bb = $('buffs'), sig = (G.passive ? G.passive.id : '') + Object.keys(G.buffs).map(id => id + Math.ceil((G.buffs[id].until - HK.now) / 1000)).join();
    if (bb.dataset.s !== sig) { bb.dataset.s = sig; bb.innerHTML = '';
      if (G.passive) { const e = HK.mk('div', 'bf'); HK.art.skPaint(e, G.passive); e.title = G.passive.name + ' (bị động) — ' + G.passive.desc; e.appendChild(HK.mk('i', '', 'BĐ')); bb.appendChild(e); } for (const id in G.buffs) { const B = G.buffs[id], e = HK.mk('div', 'bf'); HK.art.skPaint(e, B.s); e.title = B.s.name; e.appendChild(HK.mk('i', '', Math.ceil((B.until - HK.now) / 1000) + 's')); bb.appendChild(e); } }
    const units = [...G.mobs.filter(m => m.alive && Math.abs(m.x - hero.x) < 1500 && Math.abs(m.z - hero.z) < 2300).map(m => ({ x: m.x, z: m.z, c: m.D.elite ? '#ffcf6a' : '#e0503a', r: m.D.elite ? 5 : 3.5 })), ...G.bots.map(b => ({ x: b.x, z: b.z, c: '#7fd0ff', r: 4 })), ...G.npcs.map(n => ({ x: n.x, z: n.z, c: '#ffe07a', r: 4.5 })), ...[...HK.net.peers.values()].map(R => ({ x: R.u.x, z: R.u.z, c: '#8fe8a0', r: 4 }))];
    HUD.minimap(WD, hero, units, qi.where);
    if (HUD.big.open) HUD.drawBig(WD, hero, bigUnits(), G.moveTo ? [G.moveTo, ...G.path] : null, qi.where);
    const zn = WD.zoneAt(hero.x, hero.z), nm = zn ? zn.name : M.name; HK.audio.setTheme(musicFor(nm)); if ($('zoneT').textContent !== nm) $('zoneT').textContent = nm;
  }
  setInterval(() => { if (G.started) hudTick(); }, 150);
  // hồi máu + lưu
  setInterval(() => {
    if (!G.started || hero.dead) return; const st = stats(), calm = HK.now - lastHurt > 5000;
    S.mp = Math.min(st.maxMp, (S.mp || 0) + st.maxMp * (calm ? 0.04 : 0.012)); S.pos = { x: Math.round(hero.x), z: Math.round(hero.z) }; S.mapv = MAPV;   // bản 239: sinh lực không tự hồi — phải dùng dược phẩm
    if (st.regen && S.hp > 0) S.hp = Math.min(st.maxHp, S.hp + st.regen);   // bản 240: dòng phụ "Hồi sinh lực mỗi giây"
  }, 1000);
  setInterval(() => { if (G.started) save(); }, 6000);

  // ======================= MẠNG =======================
  HK.net.myState = () => { if (!G.started || !hero.model) return null; const st = stats(); return { n: CHAR.name, f: HK.FACTIONS[CHAR.fac].name + ' · ' + G.route.name, fac: CHAR.fac, lp: CHAR.lp, sx: CHAR.sex, lv: S.lv, x: Math.round(hero.x), z: Math.round(hero.z), t: Math.round(hero.theta * 100) / 100, a: curName(hero.model), hp: Math.round(100 * S.hp / st.maxHp), lift: Math.round(hero.lift), m: S.map, o: heroLook() !== CHAR.fac ? heroLook() : undefined }; };
  // bản 395: cho engine/xa_hoi.js (tương tác người chơi) — thẻ nhân vật người khác xem, thẻ món đồ, cộng kinh nghiệm tổ đội / bạc sư đồ
  G.xhApi = {
    card: () => { const st = stats(); return { pow: Math.round(powOf(st)), st: { atk: Math.round(st.atk), def: Math.round(st.def), hp: st.maxHp, mp: st.maxMp, crit: Math.round(st.crit * 100), critD: Math.round((1 + st.critD) * 100), aspd: Math.round(st.aspd * 100), mspd: Math.round(st.mspd * 100), dodge: Math.round(st.dodge * 100), el: HK.TB && HK.TB.EL ? HK.TB.EL.name[st.el] || '' : '' },
      eq: Object.fromEntries(SLOTS.filter(([k]) => S.equip && S.equip[k]).map(([k]) => [k, S.equip[k]])) }; },
    SLOTS, icoOf, tierN, itemCard: it => itemCard(it, true, null),
    gainExp: n => { if (G.started && S) gainExp(n); }, addSilver: n => { if (!S) return; S.silver = Math.max(0, (S.silver || 0) + n); save(); hudTick(); },
    lv: () => (S ? S.lv : 1), silver: () => (S ? S.silver || 0 : 0)
  };
  HK.net.makePeer = P => { const F = HK.FACTIONS[P.fac]; if (!F || !F.routes[P.lp]) return null; return makeHero(P.fac, P.lp, P.sx, OUTFIT_CODE[P.o] || /#/.test(P.o || '') ? P.o : null, true); };
  HK.net.initCloud({
    note: (t, ok) => { const n = $('lgNote'); if (n) { n.textContent = t; n.style.color = ok ? '#a8e8b0' : ''; } },
    build: () => { const chars = {}; for (const u in ACC) for (const c of ACC[u].chars || []) { const k = charKey(u, c.name), v = HK.ls.json(k, null); if (v) chars[k] = v; } return { v: 1, accT: +HK.ls.get('hk.accT', 0), acc: ACC, chars, t: Date.now() }; },
    merge: d => {
      let up = false; const lt = +HK.ls.get('hk.accT', 0), ct = +(d.accT || 0);
      if (d.acc && typeof d.acc === 'object') { if (ct > lt) { for (const u in d.acc) if (d.acc[u] && Array.isArray(d.acc[u].chars)) ACC[u] = JSON.parse(JSON.stringify(d.acc[u])); /* dữ liệu đám mây chỉ đọc: chép ra bản sửa được */ HK.ls.set('hk.acc', JSON.stringify(ACC)); HK.ls.set('hk.accT', String(ct)); } else { /* bản 395: máy mới đăng nhập tạo tài khoản rỗng (giờ mới hơn bản trên máy chủ) → trước đây bỏ qua danh sách nhân vật trên máy chủ: tài khoản rỗng thì lấy danh sách của máy chủ */ let add = false; for (const u in d.acc) { const cv = d.acc[u]; if (cv && Array.isArray(cv.chars) && cv.chars.length && (!ACC[u] || !(ACC[u].chars || []).length)) { const pw = ACC[u] && ACC[u].pw; ACC[u] = JSON.parse(JSON.stringify(cv)); if (pw) ACC[u].pw = pw; add = true; if (u === ACCOUNT) d._mine = true; } } if (add) HK.ls.set('hk.acc', JSON.stringify(ACC)); if (lt > ct) up = true; } for (const u in ACC) if (!d.acc[u]) up = true; } else up = true;
      const chars = d.chars || {};
      for (const k in chars) { if (G.started && k === SAVE_ID) { up = true; continue; } const loc = HK.ls.json(k, null), cv = chars[k]; if (!cv || typeof cv !== 'object') continue; if (!loc || (+cv._t || 0) > (+loc._t || 0)) HK.ls.set(k, JSON.stringify(cv)); else if ((+loc._t || 0) > (+cv._t || 0)) up = true; }
      if (!G.started && ACCOUNT && (!$('selScr').hidden || (d._mine && !$('crScr').hidden))) openSelect();
      return up;
    }
  });

  // ======================= VÒNG LẶP =======================
  let last = performance.now();
  function frame(t) {
    requestAnimationFrame(frame);
    const rdt = Math.min(50, t - last); last = t; const dt = rdt * HK.timeK(rdt); G.dt = dt; HK.now += dt;
    HK.tickTimers(dt); SK.update(dt); HK.fx.update(dt); VL.update(dt);
    if (!G.started) { previewTick(dt); PRE.disc.rotation.z += dt * 0.00005; HK.R.render(); return; }
    HK.R.gfxMeter(dt); nvMeter(t); M.update(dt);
    gameStep(dt); pvTick(rdt); dsTick(rdt);
    HK.R.updateSky(dt);
    // đối thoại: camera áp sát người đang nói (NPC lệch phải, giống cảnh hội thoại)
    if (HUD.dlgOpen && G.dlgFocus && !G.dlgLite) {   // bản 257: NPC thường (dlgLite) giữ nguyên góc nhìn bản đồ
      const u = G.dlgWho || G.dlgFocus, cm = HK.cam; if (cm.dist0 == null) { cm.dist0 = cm.dist; cm.pitch0 = cm.pitch; }
      const kk = Math.min(1, rdt / 260); cm.dist += (400 - cm.dist) * kk; cm.pitch += (0.36 - cm.pitch) * kk;
      HK.R.updateCamera(rdt, u.x - 70, WD.height(u.x, u.z) + 110, u.z);
    } else {
      const cm = HK.cam; if (cm.dist0 != null) { const kk = Math.min(1, rdt / 260); cm.dist += (cm.dist0 - cm.dist) * kk; cm.pitch += (cm.pitch0 - cm.pitch) * kk; if (Math.abs(cm.dist - cm.dist0) < 4) { cm.dist = cm.dist0; cm.pitch = cm.pitch0; cm.dist0 = null; } }
      HK.R.updateCamera(rdt, hero.x, WD.height(hero.x, hero.z) + hero.lift * 0.5, hero.z);
    }
    { const fu = HUD.dlgOpen && G.dlgFocus && !G.dlgLite ? (G.dlgWho || G.dlgFocus) : hero; WD.updateFade(fu.x, fu.z, WD.height(fu.x, fu.z) + (fu.lift || 0), dt); }
    HK.net.update(rdt); HUD.update(rdt); labels();
    HK.R.render();
  }
  function gameStep(dt) {
    const st = stats(); buffTick(dt); rxAuto();
    // chết / hồi sinh
    if (S.hp <= 0 && !hero.dead) {
      hero.dead = true; hero.model.play('die', false); G.target = null; G.moveTo = null; HUD.log(M.reviveText || 'Trọng thương! Được dân làng khiêng về gốc đa…', 'dim');
      setTimeout(() => { hero.dead = false; S.hp = st.maxHp; S.mp = st.maxMp; hero.x = WD.spawn.x; hero.z = WD.spawn.z; hero.model.cur = null; hero.model.play('idle', true); VL.on('g', 'lvup2', hero, { follow: true }); HK.fx.ring(hero.x, hero.z, { r: 220, dur: 900 }); hudTick(); }, 3000);
    }
    const kd = HK.input.dir(); let moving = false;
    if (hero.dead) { /* nằm yên */ }
    else if (jumpT >= 0) {
      jumpT += dt; const k = jumpT / 820; hero.lift = Math.sin(Math.min(1, k) * Math.PI) * 170;
      if (kd) { jumpDir = kd; hero.theta = Math.atan2(kd.x, kd.z); hero.model.face(hero.theta); }
      WD.moveDir(hero, jumpDir.x, jumpDir.z, 0.6 * st.mspd * dt, false); moving = true;
      if (k >= 1) { jumpT = -1; hero.lift = 0; HK.fx.dust(hero.x, hero.z, { n: 10 }); hero.model.play(kd ? 'run' : 'idle', true); }
    } else if (SK.lunging(hero)) { moving = true; }
    else if (kd && !HUD.dlgOpen) {
      if (HK.now < hero.busyUntil - 120) { /* đang ra chiêu: không cắt ngang */ }
      else {
        hero.busyUntil = 0; G.moveTo = null; G.path = []; G.guide = false; G.target = autoFight ? G.target : null; G.pending = null; G.talkTo = null; G.manualUntil = HK.now + 1800;
        WD.moveDir(hero, kd.x, kd.z, 0.36 * st.mspd * dt, false); hero.theta = Math.atan2(kd.x, kd.z); hero.model.face(hero.theta); hero.model.play('run', true); moving = true;
      }
    } else if (HK.now >= hero.busyUntil && !HUD.dlgOpen) {
      if (G.queued) { const q = G.queued; G.queued = null; if (useSkill(q, true)) return; }
      if (G.moveTo) {
        // đi tắt: thấy thẳng (đủ rộng) tới điểm kế tiếp thì bỏ điểm hiện tại
        if (G.path.length && WD.losWide && WD.losWide(hero.x, hero.z, G.path[0].x, G.path[0].z, 22)) G.moveTo = G.path.shift();
        hero._pf = true; const d = WD.stepToward(hero, G.moveTo.x, G.moveTo.z, 0.36 * st.mspd * (G.guide ? 1.5 : 1) * dt); hero._pf = false; hero.model.face(hero.theta); hero.model.play('run', true); moving = true;
        if (d < (G.path.length ? 24 : 12)) { if (G.path.length) G.moveTo = G.path.shift(); else { G.moveTo = null; G.guide = false; hero.model.play('idle', true); } }
        // bị kẹt (0,65 giây không nhích quá 40): kéo ra ô trống, tìm đường lại từ chỗ đang đứng; quá 6 lần thì dừng
        const sk = G.stk || (G.stk = { x: hero.x, z: hero.z, t: HK.now, n: 0, p: 0 });
        if (Math.hypot(hero.x - sk.x, hero.z - sk.z) > 40) { sk.x = hero.x; sk.z = hero.z; sk.t = HK.now; if ((sk.p += 40) > 600) { sk.n = 0; sk.p = 0; } }
        else if (G.moveTo && G.dest && HK.now - sk.t > 650) {
          sk.t = HK.now; sk.n++;
          if (sk.n > 6) { G.moveTo = null; G.path = []; hero.model.play('idle', true); HUD.log('Vướng đường, hãy đi tay một đoạn rồi bấm lại.', 'dim'); }
          else {
            WD.unstick(hero);
            if (sk.n >= 2) { const a = Math.random() * Math.PI * 2; for (let i = 0; i < 8; i++) { const b = a + i * Math.PI / 4, nx = hero.x + Math.sin(b) * 45, nz = hero.z + Math.cos(b) * 45; if (!WD.blocked(nx, nz)) { hero.x = nx; hero.z = nz; break; } } }
            const p = WD.findPath(hero.x, hero.z, G.dest.x, G.dest.z); if (p && p.length) { G.path = p; G.moveTo = G.path.shift(); }
          }
        }
        if (G.talkTo && Math.hypot(G.talkTo.x - hero.x, G.talkTo.z - hero.z) < (G.moveTo ? 240 : 380)) interact(G.talkTo.model || G.talkTo.isObj ? G.talkTo : (G.npcs.find(u => u.id === G.talkTo.id) || G.talkTo));
      } else if (G.pending && G.target && G.target.alive) {
        const s = SK.get(G.pending), d = Math.hypot(G.target.x - hero.x, G.target.z - hero.z) - G.target.rad;
        if (d > s.range) { approach(G.target); moving = true; } else useSkill(G.pending, true);
      } else if (G.target && G.target.alive && G.chase && !autoFight) {
        const b = G.skills[0], d = Math.hypot(G.target.x - hero.x, G.target.z - hero.z) - G.target.rad;
        if (d > b.range) { approach(G.target); moving = true; } else useSkill(b.id);
      } else if (autoFight && HK.now > (G.manualUntil || 0)) {
        if (!autoStep()) hero.model.play('idle', true); else moving = curName(hero.model) === 'run';
      } else { const ag = nearest(220, true); if (ag && !autoFight) { G.target = ag; } hero.model.play('idle', true); }
    }
    void moving;
    if (!SK.lunging(hero)) WD.unstick(hero);
    hero.model.update(dt); hero.model.root.position.set(hero.x, WD.height(hero.x, hero.z) + hero.lift, hero.z);
    // NPC
    // bản 288: NPC luôn quay mặt ra màn hình (về phía camera); chỉ quay sang người chơi khi đang nói chuyện / mở tiệm / chọn đò
    const npcFaceCam = !(HK.CINE && HK.CINE.on), talkN = (HUD.dlgOpen || HUD.askOpen || ($('shopDlg') && !$('shopDlg').hidden) || ($('ferryDlg') && !$('ferryDlg').hidden)) ? G.dlgFocus : null;
    for (const n of G.npcs) if (n.model) { if (npcFaceCam && n !== talkN && !n.noFace) n.model.face(HK.cam.yaw); n.model.update(dt, Math.abs(n.x - hero.x) > 2600 || Math.abs(n.z - hero.z) > 2600); n.model.root.position.set(n.x, WD.height(n.x, n.z), n.z); }
    folkStep(dt); botStep(dt);
    // quái — đi dạo nhân HK.MOB_SPD (1,8); đuổi đánh / chạy về / hành quân xa thì CHẠY bằng động tác chạy,
    // tốc độ ≈ HK.MOB_RUN (80%) tốc chạy gốc của nhân vật (loài chậm/nhanh xê dịch nhẹ quanh mức đó)
    const MSP = HK.MOB_SPD || 1.8;
    for (let i = G.mobs.length - 1; i >= 0; i--) {
      const m = G.mobs[i], dh = Math.hypot(hero.x - m.x, hero.z - m.z); m._sp = 0;
      if (!m.alive) { m.deadT += dt; m.model.update(dt); if (m.deadT > 1800) m.model.root.position.y -= dt * 0.04; if (m.deadT > 3200) { m.model.remove(); G.mobs.splice(i, 1); } continue; }
      if (m.net) { ccTick(m); if (HK.mobNet) HK.mobNet.step(m, dt); continue; }   // quái chung của chủ khu: chỉ hiện theo tin nhận được
      if (dh > 3200 && !m.awake) continue;   // m.awake: có người chơi khác ở gần (chủ khu vẫn điều khiển)
      m.cd -= dt;
      ccTick(m);
      if (m.stun > HK.now) { m.model.update(dt * 0.3); continue; }
      const slowK = m.slow > HK.now ? (m.slowK || 0.5) : 1;
      if (m.confuse > HK.now) {   // hỗn loạn: đi loạng choạng, không đánh
        const d = WD.stepToward(m, m.ctx, m.ctz, m.D.speed * MSP * 0.6 * slowK * dt); m.model.face(m.theta); m.model.play('move', true);
        if (d < 20) { m.ctx = m.x + HK.rnd(-260, 260); m.ctz = m.z + HK.rnd(-260, 260); }
        WD.unstick(m); m.model.update(dt * slowK); m.model.root.position.set(m.x, WD.height(m.x, m.z), m.z); continue;
      }
      const rooted = m.root > HK.now;
      if (m.D.skill && m.aggro && !hero.dead && dh < 900 && HK.now > (m.skT || 0) && !(m.busy > HK.now)) { mobSkill(m); continue; }
      // mục tiêu của quái: hào kiệt (simbot) vừa đánh nó nếu còn đứng gần, không thì nhân vật
      const bf = m.foe && !m.foe.dead && (G.bots.includes(m.foe) || m.foe.netP) && Math.hypot(m.foe.x - m.x, m.foe.z - m.z) < 900 ? m.foe : null, T = bf || hero, dT = bf ? Math.hypot(bf.x - m.x, bf.z - m.z) : dh;
      const reach = m.D.reach + T.rad, home = Math.hypot(m.x - m.hx, m.z - m.hz);
      if (((!hero.dead && (dh < m.D.aggro || m.aggro)) || bf) && home < 1500 && dT < 1600) {
        m.aggro = true;
        if (!(m.busy > HK.now)) {
          if (dT > reach) { if (rooted) { m.theta = Math.atan2(T.x - m.x, T.z - m.z); m.model.face(m.theta); if (mobMoving(m)) m.model.play('idle', true); } else { m._sp = mobRunSp(m); WD.stepToward(m, T.x, T.z, m._sp * slowK * dt); m.model.face(m.theta); m.model.play(mobRunAnim(m), true); } }
          else if (m.cd <= 0) {
            m.theta = Math.atan2(T.x - m.x, T.z - m.z); m.model.face(m.theta); m.cd = (m.D.elite ? 2000 : 1600) / slowK;
            m.model.play('atk', false); m.busy = HK.now + m.model.dur('atk');
            if (m.model.human && m.model.W.length && HK.fx.weaponTrail && dh < 1600) HK.fx.weaponTrail(m.model, 0, m.model.dur('atk') * 0.7, { color: m.D.trail || 0xb0a0ff, color2: 0x200a30 });
            HK.later(() => {
              if (!m.alive || T.dead || Math.hypot(T.x - m.x, T.z - m.z) > reach + 70) return;
              if (T !== hero && T.netP) { if (HK.mobNet) HK.mobNet.hurt(T, Math.round(m.atk * HK.rnd(0.85, 1.15)), m); return; }   // người chơi khác: báo sang máy họ
              if (T !== hero) { botHurt(T, Math.max(1, Math.round(m.atk * HK.rnd(0.85, 1.15) - stats().def * 0.45)), m); return; }
              const dmg = heroTake(m, Math.max(1, Math.round(m.atk * HK.rnd(0.85, 1.15) - st.def * 0.45))); if (!dmg) return; S.hp = Math.max(0, S.hp - dmg); lastHurt = HK.now; HK.audio.play('hurt');
              HUD.float(hero.x, WD.height(hero.x, hero.z) + 190, hero.z, '-' + dmg, '.hurt'); VL.on('g', 'hurt', hero, { yaw: Math.atan2(m.x - hero.x, m.z - hero.z) });
              if (m.D.elite) HK.R.shake(140);
              if (!G.target || !G.target.alive) G.target = m;
            }, m.model.dur('atk') * 0.45);
          } else if (mobMoving(m)) m.model.play('idle', true);
        }
      } else {
        if (m.aggro) { m.aggro = false; m.tx = m.hx; m.tz = m.hz; m.hp = m.maxHp; m.model.play(mobRunAnim(m), true); }
        m.wait -= dt;
        if (mobMoving(m)) {   // còn xa (chạy về chỗ cũ, hành quân) thì chạy; gần thì đi bộ thong thả
          const far = Math.hypot(m.tx - m.x, m.tz - m.z) > 320, an = far ? mobRunAnim(m) : mobWalkAnim(m); if (curName(m.model) !== an) m.model.play(an, true);
          m._sp = far ? mobRunSp(m) : m.D.speed * MSP * 0.45;
          const d = WD.stepToward(m, m.tx, m.tz, m._sp * slowK * dt); m.model.face(m.theta); if (d < 12) { m.model.play('idle', true); m.wait = HK.rnd(1500, 4500); m._sp = 0; } }
        else if (m.wait <= 0) { const a = HK.rnd(0, 6.28), r = HK.rnd(60, 260); m.tx = m.hx + Math.cos(a) * r; m.tz = m.hz + Math.sin(a) * r; if (!WD.blocked(m.tx, m.tz)) m.model.play(mobWalkAnim(m), true); else m.wait = 1000; }
      }
      WD.unstick(m);
      if (dh < 2400) m.model.update(dt * slowK * mobAnimK(m));
      m.model.root.position.set(m.x, WD.height(m.x, m.z), m.z);
    }
  }
  // ---- quái chạy: tốc độ + động tác (khớp sải chân với quãng đường để khỏi trượt) ----
  function HERO_RUN() { return 0.36 * (WD._perfRun ? 1.2 : 1); }   // tốc chạy gốc của nhân vật (toi_uu.js cộng 20%)
  function mobRunSp(m) { return HERO_RUN() * (HK.MOB_RUN || 0.8) * Math.sqrt((m.D.speed || 0) / 0.115); }
  HK.mobRunSp = mobRunSp;
  function mobRunAnim(m) {   // có động tác chạy thật thì dùng, không thì dùng bước đi (tăng nhịp)
    const md = m.model; if (md._rk == null) { let k = false; try { k = md.find ? !!md.find('run') : (md.clip ? !!md.clip('run') && md.clip('run') !== md.clip('walk') : md.has('run')); } catch (e) { k = false; } md._rk = k; }
    return md._rk ? 'run' : 'move';
  }
  HK.mobRunAnim = mobRunAnim;
  // đi dạo: bước đi thật (quái người mặc định 'move' = động tác chạy, nên đổi sang 'walk' nếu gói có)
  function mobWalkAnim(m) { const md = m.model; if (md._wk == null) { let k = false; try { k = md.find ? !!md.find('wlk') : false; } catch (e) { k = false; } md._wk = k; } return md._wk ? 'walk' : 'move'; }
  function mobMoving(m) { const c = curName(m.model); return c === 'move' || c === 'run' || c === 'walk'; }
  function clipIsRun(md) { const c = md.cur; if (!c) return false; if (md.find) return c.k === 'run'; return c.name === 'run' && !!md._rk; }
  function mobAnimK(m) {   // nhịp động tác theo quãng đi thật: sải chạy gốc ≈ 0,36/ms, sải đi ≈ 0,12/ms (theo cỡ quái)
    if (!m._sp || !mobMoving(m)) return 1; const sk = (m.D.sc || 60) / 60;
    return clipIsRun(m.model) ? HK.clamp(m._sp / (0.36 * sk), 0.75, 1.4) : HK.clamp(m._sp / (0.12 * sk), 0.85, 2.3);
  }
  // chiêu vùng của quái tinh anh: vòng đỏ báo trước dưới chân nhân vật rồi nổ (tránh được nếu chạy ra)
  function mobSkill(m) {
    const K = m.D.skill, x = hero.x, z = hero.z, rr = K.r || 260, warn = K.warn || 1200;
    m.skT = HK.now + (K.cd || 7000); m.busy = HK.now + warn * 0.6; m.theta = Math.atan2(x - m.x, z - m.z); m.model.face(m.theta); m.model.play(m.model.has('crit') ? 'crit' : 'atk', false);
    HK.fx.ring(x, z, { r: rr, dur: warn, color: 0xff6a4a, color2: 0x5a0a0a, grow: 0.15, band: 0.18 });
    // bản 346: không còn hiện tên chiêu của quái / trùm (vòng báo dưới đất vẫn có)
    HK.later(() => {
      if (!m.alive) return;
      HK.fx.pillar(x, z, { kind: K.kind || 'arcane', r: rr * 0.55, h: 700, dur: 900, color: K.color || 0xc070ff, color2: K.color2 || 0x2a0a4a });
      HK.fx.shock(x, z, { r: rr * 1.5, color: K.color || 0xd0a0ff, color2: K.color2 || 0x2a0a4a, w: 0.08 });
      if (!hero.dead && Math.hypot(hero.x - x, hero.z - z) < rr + hero.rad) { const dmg = heroTake(m, Math.max(1, Math.round(m.atk * (K.k || 2.2) * HK.rnd(0.9, 1.1) - stats().def * 0.3))); if (dmg) S.hp = Math.max(0, S.hp - dmg); lastHurt = HK.now; HK.audio.play('hurt'); HUD.float(hero.x, WD.height(hero.x, hero.z) + 200, hero.z, '-' + dmg, '.hurt'); }
    }, warn);
  }
  function labels() {
    const hy = WD.height(hero.x, hero.z);
    HUD.place(hero.lb, hero.x, hy + hero.model.height + hero.lift + 30, hero.z, !hero.dead);
    const t = (CHAR.name || '') + ' · ' + S.lv; if (hero.lb.firstChild.textContent !== t) hero.lb.firstChild.textContent = t;
    HK.hud.hp(hero.lb, HK.clamp(100 * S.hp / stats().maxHp, 0, 100));
    lootTick(G.dt);
    for (const m of G.mobs) { if (!m.alive) continue; const d = Math.hypot(m.x - hero.x, m.z - hero.z); HUD.place(m.lb, m.x, WD.height(m.x, m.z) + m.T.h + 26, m.z, d < 1700); if (d < 1700) { HK.hud.hp(m.lb, (100 * m.hp / m.maxHp)); m.lb.classList.toggle('tg', G.target === m); } }
    for (const b of G.bots) { HUD.place(b.lb, b.x, WD.height(b.x, b.z) + (b.model ? b.model.height : 160) + 30, b.z, Math.hypot(b.x - hero.x, b.z - hero.z) < 2400); HK.hud.hp(b.lb, HK.clamp(100 * b.hp / b.maxHp, 0, 100)); }
    for (const n of G.npcs) { const d = Math.hypot(n.x - hero.x, n.z - hero.z); HUD.place(n.lb, n.x, WD.height(n.x, n.z) + (n.model ? n.model.height : n.h) + 28, n.z, d < 2600); const mk = npcMark(n); if (n.lb.firstChild.textContent !== mk) n.lb.firstChild.textContent = mk; }
  }

  // ======================= BẮT ĐẦU =======================
  showScr('loadScr'); $('loadI').style.width = '60%';
  setTimeout(() => {
    $('loadI').style.width = '100%';
    let sess = null; try { sess = sessionStorage.getItem('hk.sess'); } catch (_) {}
    let auto = null; try { auto = sessionStorage.getItem('hk.auto'); sessionStorage.removeItem('hk.auto'); } catch (_) {}
    if (sess && ACC[sess]) { ACCOUNT = sess; const c = auto && ACC[sess].chars.find(c => c.name === auto); if (c) { migrateAll(); enter(c); } else openSelect(); } else openLogin();
  }, 350);
  requestAnimationFrame(frame);
})(window.HK);
