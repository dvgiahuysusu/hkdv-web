/* =====================================================================
   hud.js — giao diện trong game (giữ bố cục kiểu điện thoại của bản cũ):
   co giãn theo màn hình, vòng nút chiêu, nhãn tên + máu trên đầu,
   số sát thương bay, bản đồ nhỏ / lớn, hộp thoại, biểu ngữ, cài đặt, toàn màn hình.
   ===================================================================== */
(function (HK) {
  'use strict';
  const $ = HK.$, HUD = HK.hud = { u: 1, floats: [], labels: new Set() };

  // ---- bộ giao diện vẽ tay (bản 8.5): mảnh ảnh trong assets/ui/hud.webp ----
  const AW = 1672, AH = 1240, SPR = {"hpfill":[144,960,355,22],"xpfill":[219,1000,196,25],"knob":[0,1040,94,94],"ring":[120,1040,110,110],"qrow":[260,1040,290,67],"qic_tre":[72,200,54,54],"qic_sen":[72,270,54,54],"qic_la":[72,340,54,54],"qic_may":[72,410,54,54],"qic_tre2":[72,480,54,54],"quill":[302,270,48,52],"hero":[4,4,507,162],"m_map":[809,11,99,97],"m_cho":[919,11,97,96],"m_den":[1027,10,97,95],"m_trong":[1134,10,96,94],"m_vang":[1240,11,96,94],"m_arrow":[1348,16,84,84],"zonebox":[1410,6,258,92],"m_nv":[964,116,99,97],"m_riu":[1075,114,97,99],"m_ngua":[1184,115,99,98],"m_tui":[1295,117,125,97],"m_sach":[1432,117,99,97],"m_bxh":[1548,117,104,99],"m_qua":[1116,228,99,96],"m_trongdan":[1227,229,100,96],"m_rong":[1338,229,99,97],"m_binh":[1454,230,99,95],"m_lan":[1565,226,99,100],"b_auto":[1451,505,80,80],"b_target":[1563,505,80,80],"joy":[103,616,218,216],"f_run":[1425,610,108,108],"f_swirl":[1545,609,110,111],"f_bow":[1336,697,109,108],"f_dash":[1208,805,123,123],"f_zen":[1339,816,107,107],"chat":[426,700,671,224],"c_bag":[1108,728,73,66],"c_ban":[1108,797,73,66],"c_set":[1108,866,73,67],"big":[1450,724,191,189],"b_swap":[1571,847,81,80],"b_compass":[10,843,84,84]};
  HUD.SPR = SPR;
  // gán mảnh ảnh làm nền (toạ độ phần trăm nên phần tử to nhỏ tuỳ ý, giữ đúng tỉ lệ mảnh)
  HUD.sp = function (el, name) {
    const r = SPR[name]; if (!el || !r) return el;
    el.style.backgroundImage = 'url(assets/ui/hud.webp)'; el.style.backgroundRepeat = 'no-repeat';
    el.style.backgroundSize = (AW / r[2] * 100) + '% ' + (AH / r[3] * 100) + '%';
    el.style.backgroundPosition = (r[0] / (AW - r[2]) * 100) + '% ' + (r[1] / (AH - r[3]) * 100) + '%';
    return el;
  };
  HUD.skin = function (root) {
    (root || document).querySelectorAll('#hud [data-sp]').forEach(el => {
      const n = el.dataset.sp, r = SPR[n]; HUD.sp(el, n);
      if (r && !el.style.width && !el.closest('#miniWrap') && el.id !== 'joy' && !el.matches('#wheel *') && !el.closest('#qTab')) { el.style.width = r[2] + 'px'; el.style.height = r[3] + 'px'; }
    });
    // vị trí các nút trên thanh chức năng (gốc toạ độ: góc (805, 4) của tranh thiết kế)
    document.querySelectorAll('#menu [data-sp]').forEach(el => { const r = SPR[el.dataset.sp]; if (!r || el.id === 'miniWrap' || el.closest('#miniWrap')) return; el.style.left = (r[0] - 805) + 'px'; el.style.top = (r[1] - 4) + 'px'; el.dataset.row = r[1] < 100 ? 1 : r[1] < 220 ? 2 : 3; });
    const mw = $('miniWrap'); if (mw) { mw.style.left = '639px'; mw.style.top = '100px'; }
    const hp = SPR.hpfill, xp = SPR.xpfill;
    Object.assign($('hpBox').style, { left: '144px', top: '21px', width: hp[2] + 'px', height: hp[3] + 'px' });
    // bản 234: ống thứ hai là NỘI LỰC (xanh), kinh nghiệm thành ống mảnh ngay dưới
    if ($('mpBox')) { Object.assign($('mpBox').style, { left: '219px', top: '63px', width: xp[2] + 'px', height: xp[3] + 'px' }); Object.assign($('xpBox').style, { left: '166px', top: '92px', width: '262px', height: '12px' }); }
    else Object.assign($('xpBox').style, { left: '219px', top: '63px', width: xp[2] + 'px', height: xp[3] + 'px' });
    const cb = { bBag2: 28, bFriend: 97, bSet2: 166 }; for (const id in cb) $(id).style.top = cb[id] + 'px';
  };

  // ---- co giãn theo màn hình: mọi mảnh nhân hệ số k so với tranh thiết kế 1672×941 ----
  HUD.fit = function () {
    const vv = window.visualViewport, w = vv ? vv.width : innerWidth, h = vv ? vv.height : innerHeight;
    if (!HUD._skin) { HUD._skin = true; HUD.skin(); }
    const port = h > w * 1.05, k = HUD.k = Math.max(0.3, Math.min(0.74, h / 990, w / (port ? 980 : 1150)));
    const u = HUD.u = Math.max(0.5, Math.min(1, h / 700, w / 620, (w + h) / 1500));
    document.documentElement.style.setProperty('--u', u.toFixed(3));
    const hud = $('hud'); hud.style.setProperty('--k', k.toFixed(4)); hud.classList.toggle('port', port);
    const m = Math.round(Math.max(6, 10 * k)), px = v => Math.round(v) + 'px';
    const set = (id, o) => { const e = $(id); if (e) for (const key in o) e.style[key] = o[key]; };
    set('heroCard', { left: px(m), top: px(m) });
    set('buffs', { left: px(m + 175 * k), top: px(m + 166 * k) });
    set('menu', { right: px(m), top: px(m), left: 'auto' });
    const mn = $('menu'); mn.classList.toggle('port', port);
    set('olCnt', { right: px(m), top: px(m + (mn.classList.contains('open') ? 330 : 300) * k) });
    set('quest', { left: px(m), top: px(m + 166 * k + 40 * k + 12) }); set('qTab', { left: '0px', top: px(m + 166 * k + 40 * k + 12) });
    // cần điều khiển, la bàn, khung trò chuyện
    const joyL = m + 70 * k, joyB = m + 62 * k;
    set('joy', { left: px(joyL), bottom: px(joyB), top: 'auto' });
    set('bFull', { left: px(m * 0.6), bottom: px(m * 0.6), top: 'auto' });
    const wheelL = w - (1672 - 1190) * k, joyR = joyL + 218 * k, need = 770 * k, space = wheelL - joyR;
    if (space >= need * 0.82) { const kc = Math.min(k, space / 770); set('chat', { left: px(joyR + Math.max(0, (space - 770 * kc) / 2)), top: 'auto', bottom: px(m * 0.4), transform: 'scale(' + kc.toFixed(4) + ')', transformOrigin: '0 100%' }); }
    else { const kc = Math.min(k * 0.9, (w * 0.62) / 770); set('chat', { left: px(m), top: 'auto', bottom: px(joyB + 218 * k + 10), transform: 'scale(' + kc.toFixed(4) + ')', transformOrigin: '0 100%' }); }
    // vòng chiêu quanh nút đánh lớn (tâm theo tranh: cách phải 126, cách dưới 122)
    const cx = w - 126 * k - m * 0.4, cy = h - 122 * k - m * 0.4;
    const put = (id, x, y, s) => { const e = $(id); if (!e) return; Object.assign(e.style, { left: px(x - s / 2), top: px(y - s / 2), width: px(s), height: px(s) }); };
    const pol = (a, r) => [cx + Math.cos(a * Math.PI / 180) * r * k, cy - Math.sin(a * Math.PI / 180) * r * k];
    put('sk0', cx, cy, 191 * k);
    [200, 160, 120, 80].forEach((a, i) => { const [x, y] = pol(a, 170); put('sk' + (i + 1), x, y, 108 * k); });
    [196, 171, 146, 121].forEach((a, i) => { const [x, y] = pol(a, 296); put('sk' + (i + 5), x, y, 94 * k); });
    { const [x, y] = pol(97, 296); put('bAuto', x, y, 80 * k); }
    { const [x, y] = pol(73, 300); put('bJump', x, y, 86 * k); }
    put('bTarget', cx + 66 * k, cy + 68 * k, 81 * k);
    { const [x, y] = pol(160, 420); put('rxHp', x, y, 78 * k); } { const [x, y] = pol(139, 410); put('rxMp', x, y, 78 * k); }   // bản 239: ô thuốc
  };
  // ---- nhật ký ----
  HUD.log = function (t, c) { const d = HK.mk('div', c || '', t); const L = $('log'); L.appendChild(d); while (L.children.length > 7) L.firstChild.remove(); };

  // ---- số bay ----
  HUD.float = function (x, y, z, txt, color, big) {
    if (!HK.CFG.dmg && /^[\d-]/.test(txt)) return;
    if (HUD.floats.length > 40) { const f = HUD.floats.shift(); f.d.remove(); }
    const cls = color && color[0] === '.' ? color.slice(1) : '';
    const d = HK.mk('div', 'fl' + (big ? ' big' : '') + (cls ? ' ' + cls : ''), txt); if (!cls) d.style.color = color || '#fff'; $('labels').appendChild(d);
    HUD.floats.push({ d, x, y, z, t: 0, dx: HK.rnd(-26, 26), vx: HK.rnd(-0.03, 0.03), pop: cls && cls !== 'exp' ? 1 : 0, lb: HUD.lbNear(x, y, z) });
    // bản 372 (chủ dự án, theo clip VLTK2): số nảy ra PHÍA TRÊN tên + ống máu của người / quái gần nhất, không đè lên tên và ống máu   // bản 346: chữ kinh nghiệm (.exp) chỉ bay lên, không nảy
  };
  // ---- nhãn trên đầu ----
  HUD.label = function (cls, name, bar) {
    const d = HK.mk('div', 'lb ' + (cls || '')); const s = HK.mk('span', '', name); d.appendChild(s);
    if (bar) { const hb = HK.mk('div', 'hb'); hb.appendChild(HK.mk('i')); hb.appendChild(HK.mk('b')); d.appendChild(hb); }
    $('labels').appendChild(d); HUD.labels.add(d); return d;
  };
  HUD.hp = function (lb, pct) { const hb = lb && lb.lastChild; if (!hb || !hb.firstChild) return; const w = HK.clamp(pct, 0, 100).toFixed(1) + '%'; if (hb.firstChild.style.width === w) return; hb.firstChild.style.width = w; if (hb.lastChild !== hb.firstChild) hb.lastChild.style.width = w; };
  // nhãn tên gần điểm bật số nhất (theo toạ độ màn hình HUD.place lưu lại): dưới tối đa 160 px, trên tối đa 60 px, lệch ngang 90 px
  HUD.lbNear = function (x, y, z) {
    const p = HK.R.toScreen(x, y, z); if (!p.ok) return null; let best = null, bd = 1e9;
    for (const el of HUD.labels) { if (el._sx == null || el.style.display === 'none' || el.classList.contains('loot') || el.classList.contains('npc')) continue;
      const dx = Math.abs(el._sx - p.x), dy = el._sy - p.y; if (dx > 90 || dy > 160 || dy < -60) continue; const d = dx * 1.5 + Math.abs(dy); if (d < bd) { bd = d; best = el; } }
    return best;
  };
  HUD.place = function (el, x, y, z, show) {
    if (!show) { if (el.style.display !== 'none') el.style.display = 'none'; return; }
    const p = HK.R.toScreen(x, y, z);
    if (!p.ok || p.x < -80 || p.x > innerWidth + 80 || p.y < -40 || p.y > innerHeight + 40) { if (el.style.display !== 'none') el.style.display = 'none'; return; }
    if (el.style.display === 'none') { el.style.display = ''; el._h = 0; }
    el._sx = p.x; el._sy = p.y; if (!el._h) el._h = el.offsetHeight || 22;   // bản 372: để số bay đặt lên trên nhãn
    el.style.transform = 'translate(' + p.x.toFixed(1) + 'px,' + p.y.toFixed(1) + 'px) translate(-50%,-100%)';
  };
  HUD.drop = el => { el.remove(); HUD.labels.delete(el); };
  HUD.update = function (dt) {
    for (let i = HUD.floats.length - 1; i >= 0; i--) {
      const f = HUD.floats[i]; f.t += dt; const p = HK.R.toScreen(f.x, f.y, f.z);
      const sc = f.pop ? (f.t < 90 ? 0.6 + f.t / 90 * 1.1 : f.t < 220 ? 1.7 - (f.t - 90) / 130 * 0.7 : 1) : (f.t < 120 ? 1.35 - f.t / 120 * 0.35 : 1), up = f.pop ? (f.t < 220 ? f.t * 0.02 : 4.4 + (f.t - 220) * 0.075) : f.t * 0.06;
      let bx = p.x, by = p.y; const L = f.lb;
      if (L && L.isConnected && L.style.display !== 'none' && L._sx != null) { bx = L._sx; by = Math.min(p.y, L._sy - (L._h || 22) - 4); }   // bản 372: gốc số = mép trên của nhãn tên
      f.d.style.transform = 'translate(' + (bx + f.dx + f.t * (f.vx || 0)).toFixed(1) + 'px,' + (by - up).toFixed(1) + 'px) translate(-50%,-100%) scale(' + sc.toFixed(3) + ')';
      f.d.style.opacity = Math.max(0, 1 - Math.max(0, f.t - 500) / 400);
      if (f.t > 900 || !p.ok) { f.d.remove(); HUD.floats.splice(i, 1); }
    }
  };

  // ---- vòng chiêu ----
  HUD.setSkills = function (list, onUse) {
    HUD.skillIds = list.map(s => s ? s.id : null);
    for (let i = 0; i < 9; i++) { const b = $('sk' + i); if (b) b.hidden = i >= list.length; }
    HUD.fit();
    list.forEach((s, i) => {
      const b = $('sk' + i); if (!b) return;
      b.classList.toggle('empty', !s);
      if (!s) { b.title = 'Ô trống'; b.setAttribute('aria-label', 'Ô trống'); b.onclick = null; b.classList.remove('locked', 'on'); b.style.setProperty('--cd', 0); if (b.firstChild) b.firstChild.textContent = ''; return; }
      if (i === 0) { HUD.sp(b, 'big'); b.style.backgroundColor = 'transparent'; } else HK.art.skPaint(b, s); b.title = s.name + ' — ' + s.desc;
      b.setAttribute('aria-label', s.name);
      b.onclick = () => onUse(s.id);
    });
  };
  HUD.tickSkills = function (state) {   // state(id) -> {cd: 0..1, left (s), locked, learn, on}
    (HUD.skillIds || []).forEach((id, i) => {
      if (!id) return;
      const b = $('sk' + i), st = state(id), em = b.firstChild;
      b.style.setProperty('--cd', st.cd || 0);
      b.classList.toggle('locked', !!st.locked); b.classList.toggle('on', !!st.on); b.classList.toggle('nomp', !st.locked && !!st.nomp);
      const t = st.locked ? 'Cấp ' + st.learn : st.left > 0 ? String(Math.ceil(st.left)) : '';
      if (em.textContent !== t) em.textContent = t;
    });
  };

  // ---- bản đồ nhỏ ----
  // ảnh bản đồ (WD.mini) có thể là ảnh chụp thật nhìn nghiêng như trong game: trục z co theo chiều cao ảnh
  HUD.minimap = function (WD, hero, units, mark) {
    const cv = $('mini'), g = cv.getContext('2d'), S = cv.width, src = WD.mini, skx = src.width / WD.W, skz = src.height / WD.H, pw = 2600 * skx, k = S / pw;
    g.save(); g.clearRect(0, 0, S, S); g.beginPath(); g.arc(S / 2, S / 2, S / 2, 0, 6.283); g.clip();
    g.fillStyle = '#2a3a20'; g.fillRect(0, 0, S, S);
    g.imageSmoothingEnabled = true;
    g.drawImage(src, hero.x * skx - pw / 2, hero.z * skz - pw / 2, pw, pw, 0, 0, S, S);
    const X = x => (x - hero.x) * skx * k + S / 2, Y = z => (z - hero.z) * skz * k + S / 2;
    for (const u of units) { g.fillStyle = u.c; g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 1; g.beginPath(); g.arc(X(u.x), Y(u.z), u.r || 4, 0, 6.283); g.fill(); g.stroke(); }
    if (mark) { g.strokeStyle = '#ffe07a'; g.lineWidth = 3; const mx = HK.clamp(X(mark.x), 10, S - 10), my = HK.clamp(Y(mark.z), 10, S - 10); g.beginPath(); g.arc(mx, my, 9, 0, 6.283); g.stroke(); g.fillStyle = '#ffe07a'; g.font = 'bold 14px sans-serif'; g.textAlign = 'center'; g.fillText('!', mx, my + 5); }
    g.translate(S / 2, S / 2); g.scale(1, skz / skx); g.rotate(-hero.theta + Math.PI); g.fillStyle = '#fff'; g.strokeStyle = '#000'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -13); g.lineTo(9, 10); g.lineTo(0, 4); g.lineTo(-9, 10); g.closePath(); g.fill(); g.stroke();
    g.restore();
  };
  // ---- bản đồ lớn ----
  HUD.big = { open: false, v: { k: 1, cx: 0.5, cz: 0.5 } };   // bản 253: khung nhìn bản đồ lớn — k: độ phóng (1–5), cx/cz: tâm (tỉ lệ 0–1)
  // khung nhìn theo toạ độ thế giới: [vx, vz, vw, vh]
  HUD.bigView = function (WD) { const v = HUD.big.v, k = Math.max(1, Math.min(5, v.k)), vw = WD.W / k, vh = WD.H / k;
    v.k = k; v.cx = Math.max(0.5 / k, Math.min(1 - 0.5 / k, v.cx)); v.cz = Math.max(0.5 / k, Math.min(1 - 0.5 / k, v.cz));
    return [v.cx * WD.W - vw / 2, v.cz * WD.H - vh / 2, vw, vh]; };
  // điểm bấm trên canvas → toạ độ thế giới
  HUD.bigPick = function (WD, e) { const r = $('bigCv').getBoundingClientRect(), [vx, vz, vw, vh] = HUD.bigView(WD);
    return { x: vx + (e.clientX - r.left) / r.width * vw, z: vz + (e.clientY - r.top) / r.height * vh, tol: 16 / r.width * vw }; };
  HUD.toggleBig = function (v, draw) { if (draw) HUD.big.draw = draw; HUD.big.open = v == null ? !HUD.big.open : v; $('bigmap').hidden = !HUD.big.open; if (HUD.big.open && draw) draw(); };
  HUD.drawBig = function (WD, hero, units, path, mark) {
    const c = $('bigCv'), src = WD.mini, W = Math.min(1600, Math.max(900, src.width)), Hh = Math.round(W * src.height / src.width);
    if (c.width !== W || c.height !== Hh) { c.width = W; c.height = Hh; c.style.aspectRatio = W + ' / ' + Hh; }
    const [vx, vz, vw, vh] = HUD.bigView(WD), g = c.getContext('2d'), kx = W / vw, kz = Hh / vh, X = x => (x - vx) * kx, Y = z => (z - vz) * kz, F = W / 900;
    const sx = src.width / WD.W, sz = src.height / WD.H;
    g.imageSmoothingEnabled = true; g.fillStyle = '#1a1008'; g.fillRect(0, 0, W, Hh); g.drawImage(src, vx * sx, vz * sz, vw * sx, vh * sz, 0, 0, W, Hh);
    const zl = $('bmZoomK'); if (zl) zl.textContent = '×' + (Math.round(HUD.big.v.k * 10) / 10);
    g.font = '700 ' + Math.round(15 * F) + 'px "Be Vietnam Pro",sans-serif'; g.textAlign = 'center'; g.lineJoin = 'round';
    for (const zn of WD.zones) if (zn.r < 2000) { g.lineWidth = 4 * F; g.strokeStyle = 'rgba(20,10,6,.8)'; g.strokeText(zn.name, X(zn.x), Y(zn.z) - 12 * F); g.fillStyle = '#ffe9b8'; g.fillText(zn.name, X(zn.x), Y(zn.z) - 12 * F); }
    for (const u of units) { g.fillStyle = u.c; g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 1.5; g.beginPath(); g.arc(X(u.x), Y(u.z), (u.r || 4) * 1.3 * F, 0, 6.283); g.fill(); g.stroke(); }
    // bản 251: tên NPC cạnh chấm — ưu tiên nhiệm vụ / bán thuốc / đi xa; tên đè lên tên khác thì thử phía dưới chấm, vẫn đè thì bỏ tên (chấm vẫn còn)
    { const boxes = [], hit = b => boxes.some(o => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]);
      for (const zn of WD.zones) if (zn.r < 2000) { const w = g.measureText(zn.name).width, x = X(zn.x), y = Y(zn.z) - 12 * F; boxes.push([x - w / 2, y - 15 * F, x + w / 2, y + 3 * F]); }
      g.font = '700 ' + Math.round(12.5 * F) + 'px "Be Vietnam Pro",sans-serif'; g.textAlign = 'center'; g.lineWidth = 3.2 * F; g.strokeStyle = 'rgba(8,4,2,.9)';
      for (const u of units.filter(u => u.t).sort((a, b) => (b.p || 0) - (a.p || 0))) {
        const w = g.measureText(u.t).width, x = X(u.x), H = 13 * F, d = (u.r || 4) * 1.3 * F + 3 * F;
        let y = Y(u.z) - d, b = [x - w / 2 - 2, y - H, x + w / 2 + 2, y + 2];
        if (hit(b) && (u.p || 0) < 2) { y = Y(u.z) + d + H - 2 * F; b = [x - w / 2 - 2, y - H, x + w / 2 + 2, y + 2]; if (hit(b)) continue; }
        if ((u.p || 0) >= 2) { g.fillStyle = 'rgba(8,4,2,.55)'; g.fillRect(b[0] - 2, b[1], b[2] - b[0] + 4, b[3] - b[1]); }
        boxes.push(b); g.strokeText(u.t, x, y); g.fillStyle = u.tc || '#7dff7d'; g.fillText(u.t, x, y);
      } }
    if (path && path.length) { g.strokeStyle = 'rgba(255,240,200,.95)'; g.lineWidth = 3 * F; g.setLineDash([8 * F, 6 * F]); g.beginPath(); g.moveTo(X(hero.x), Y(hero.z)); path.forEach(p => g.lineTo(X(p.x), Y(p.z))); g.stroke(); g.setLineDash([]); }
    if (mark) { g.strokeStyle = '#ffe07a'; g.lineWidth = 3 * F; g.beginPath(); g.arc(X(mark.x), Y(mark.z), 12 * F, 0, 6.283); g.stroke(); }
    g.save(); g.translate(X(hero.x), Y(hero.z)); g.scale(F, F * kz / kx); g.rotate(-hero.theta + Math.PI); g.fillStyle = '#fff'; g.strokeStyle = '#000'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -15); g.lineTo(10, 11); g.lineTo(0, 5); g.lineTo(-10, 11); g.closePath(); g.fill(); g.stroke(); g.restore();
  };

  // ---- hộp thoại ----
  // đối thoại: chữ hiện dần, chạm bất kỳ đâu để hiện hết / sang câu sau
  (function petals() { const d = $('dialog'); if (!d) return; for (let i = 0; i < 12; i++) { const p = HK.mk('i', 'pet'); p.style.left = (8 + Math.random() * 95) + '%'; p.style.animationDuration = (6 + Math.random() * 6).toFixed(1) + 's'; p.style.animationDelay = (-Math.random() * 10).toFixed(1) + 's'; p.style.transform = 'scale(' + (0.6 + Math.random() * 0.8).toFixed(2) + ')'; d.insertBefore(p, d.firstChild); } })();
  HUD.dialog = function (lines, onDone) {
    let i = 0, timer = 0, full = '', shown = 0; const box = $('dialog'), btn = $('dlgNext'), tx = $('dlgTxt'), who = $('dlgWho');
    const type = () => { shown = Math.min(full.length, shown + 2); tx.textContent = full.slice(0, shown); if (shown < full.length) timer = setTimeout(type, 22); };
    const show = () => {
      const [w, t] = lines[i]; who.innerHTML = ''; if (w) { who.append(HK.mk('span'), ' ' + w + ' ', HK.mk('span')); } who.hidden = !w;
      full = t || ''; shown = 0; clearTimeout(timer); type();
      btn.firstChild.textContent = i < lines.length - 1 ? 'Nhấp tiếp tục ' : 'Đóng ';
      if (HUD.onDlgLine) HUD.onDlgLine(w || '', i, full);
    };
    const next = () => {
      if (shown < full.length) { clearTimeout(timer); shown = full.length; tx.textContent = full; return; }
      i++; if (i >= lines.length) { clearTimeout(timer); box.hidden = true; HUD.dlgOpen = false; $('hud').classList.remove('talk'); document.body.classList.remove('talk'); if (HUD.onDlgEnd) HUD.onDlgEnd(); if (onDone) onDone(); } else show();
    };
    box.hidden = false; HUD.dlgOpen = true; $('hud').classList.add('talk'); document.body.classList.add('talk'); show(); setTimeout(() => btn.focus(), 30);
    btn.onclick = e => { e.stopPropagation(); next(); }; box.onclick = next;
  };
  // hỏi có / không (đi đò, chuyển bản đồ…): cb(true|false)
  HUD.ask = function (title, sub, yes, no, cb) {
    const box = $('askDlg'); $('askT').textContent = title; $('askS').textContent = sub || ''; $('askY').textContent = yes || 'Đồng ý'; $('askN').textContent = no || 'Thôi';
    const done = v => { box.hidden = true; HUD.askOpen = false; document.removeEventListener('keydown', kd, true); cb && cb(v); };
    const kd = e => { if (e.key === 'Escape') { e.stopPropagation(); done(false); } else if (e.key === 'Enter') { e.stopPropagation(); done(true); } };
    $('askY').onclick = () => done(true); $('askN').onclick = () => done(false); box.onclick = e => { if (e.target === box) done(false); };
    box.hidden = false; HUD.askOpen = true; document.addEventListener('keydown', kd, true); setTimeout(() => $('askY').focus(), 30);
  };
  HUD.banner = function (t, s, ms) { const b = $('banner'); $('banT').textContent = t; $('banS').textContent = s || ''; b.hidden = false; b.style.opacity = 1; clearTimeout(HUD._bt); HUD._bt = setTimeout(() => { b.style.opacity = 0; setTimeout(() => b.hidden = true, 600); }, ms || 2600); };
  HUD.foldQuest = function (v) { $('quest').classList.toggle('fold', v); $('qTab').hidden = !v; };
  $('qFold').onclick = () => HUD.foldQuest(true);
  $('qTab').onclick = () => HUD.foldQuest(false);
  HUD.foldChat = function (v) { $('chat').classList.toggle('fold', v); $('chatFold').setAttribute('aria-expanded', !v); $('chatFold').setAttribute('aria-label', v ? 'Mở khung trò chuyện' : 'Thu khung trò chuyện'); try { localStorage.setItem('hk.chatFold', v ? '1' : ''); } catch (_) {} };
  $('chatFold').onclick = () => HUD.foldChat(!$('chat').classList.contains('fold'));
  try { if (localStorage.getItem('hk.chatFold')) HUD.foldChat(true); } catch (_) {}
  HUD.toast = function (t, ms) { const e = $('toast'); e.textContent = t; e.hidden = false; clearTimeout(HUD._tt); HUD._tt = setTimeout(() => e.hidden = true, ms || 1600); };

  // ---- toàn màn hình ----
  const isFull = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  HUD.fullscreen = function () {
    const de = document.documentElement;
    if (isFull()) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
    const rq = de.requestFullscreen || de.webkitRequestFullscreen;
    const alt = () => {
      let d = $('fullTip'); if (d) d.remove(); d = HK.mk('div', 'lac band'); d.id = 'fullTip';
      d.innerHTML = '<b>Trình duyệt này không cho bật toàn màn hình từ trang.</b><br><br>Trên iPhone: trong Safari bấm Chia sẻ, chọn Thêm vào Màn hình chính rồi mở game từ biểu tượng đó. Xoay ngang điện thoại để có nhiều chỗ hơn.<div class="row" style="margin-top:12px"><button class="btn pri" type="button">Đóng</button></div>';
      d.querySelector('button').onclick = () => d.remove(); document.body.appendChild(d);
    };
    if (!rq) return alt();
    try { const p = rq.call(de, { navigationUI: 'hide' }); if (p && p.then) p.then(() => { try { screen.orientation.lock('landscape').catch(() => {}); } catch (e) {} }, alt); } catch (e) { alt(); }
  };
  document.addEventListener('fullscreenchange', () => setTimeout(() => { HK.R.resize(); HUD.fit(); }, 200));
})(window.HK);
