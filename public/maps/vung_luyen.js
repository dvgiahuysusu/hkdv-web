/* =====================================================================
   maps/vung_luyen.js — 6 VÙNG LUYỆN CẤP + QUÁI ĐÔNG GẤP ĐÔI, RẢI ĐỀU KHẮP BẢN ĐỒ (bản 2, 10/11/2026: rộng gấp 3, mỗi vùng một địa hình riêng)
   Chủ dự án chọn: bản đồ luyện cấp (cảnh riêng theo địa danh, quái nhiều theo cấp, vài NPC, đi lại qua dịch trạm).
   Vùng (theo thứ tự cấp, nối nhau bằng phu trạm):
     Phong Châu (5–15) → Tản Viên Sơn (15–25) → Tam Đảo (25–35) → Tiên Du (35–45) → Như Nguyệt (45–55) → Lạng Châu (55–65)
   - Dùng lại ảnh có sẵn: engine SP (cây, tre, nhà…), tấm Hoa Lư (núi đá vôi, đền, cổng, tường, ruộng, cầu đá) qua HK.HL.
   - Ở mọi bản đồ chương có thêm "Phu Trạm Đường Bộ" cạnh chỗ xuất hiện: đưa tới vùng luyện cấp hợp cấp người chơi.
   - Quái mọi bản đồ: mỗi vùng quái thường có thêm một vùng "rải" cùng loại quái, cùng số lượng, trải trên cả phần đất
     gần vùng đó nhất (chia theo Voronoi), tránh chỗ xuất hiện, NPC, nước, đường → tổng số quái gấp đôi và rải đều.
     Tắt: localStorage 'hk.quaix2' = '0'.
   Enemies chỉ là thú dữ, Hắc Vân Hội và giặc ngoại xâm.
   ===================================================================== */
(function (HK) {
  'use strict';
  if (!HK || !HK.MAPS) return;
  const W = 21000, H = 21000, C = 10500, RX = 8800, RZ = 8100, U = 21;   // bản 2: diện tích gấp 3 bản 1 (12000²)
  const SPAWN = { x: C, z: 860 * U };
  const ell = (x, z) => Math.hypot((x - C) / RX, (z - C) / RZ);   // < 1: trong vùng đi được
  const segD = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = dx * dx + dz * dz || 1; let t = ((x - a[0]) * dx + (z - a[1]) * dz) / L; t = Math.max(0, Math.min(1, t)); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); };
  const lineD = (x, z, P) => { let d = 1e9; for (let i = 0; i < P.length - 1; i++) d = Math.min(d, segD(x, z, P[i], P[i + 1])); return d; };
  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  if (HK.MOBDEF && HK.MOBDEF.soidam && /hmang/.test(HK.MOBDEF.soidam.model || '')) { HK.MOBDEF.soidam.model = 'mob/tran@907860'; HK.MOBDEF.soidam.sc = Math.round((HK.MOBDEF.soidam.sc || 62) * 0.8); }   // Trăn Đầm: trăn Võ Lâm 2 thay rắn hổ mang
  // ======================= QUÁI =======================
  // kiểu quái: mô hình + dáng; hp / atk nhân theo cấp vùng (khớp các bản đồ chương: cấp 10 ≈ 1,45 / 1,3; cấp 70 ≈ 4,2 / 3,2)
  const KIND = {
    cao:   { model: 'q003', sc: 62, reach: 95, speed: 0.1, rad: 34, hp: 0.8, atk: 0.85, aggro: 300 },
    choh:  { model: 'mob/chohoang', sc: 70, reach: 125, speed: 0.13, rad: 42, hp: 1, atk: 1.05, aggro: 400 },
    soi:   { model: 'q004', sc: 76, reach: 118, speed: 0.12, rad: 44, hp: 1, atk: 1.05, aggro: 380 },
    gau:   { model: 'mob/gau', sc: 66, reach: 125, speed: 0.075, rad: 58, hp: 1.35, atk: 1.05, aggro: 320 },
    ho:    { model: 'q008', sc: 70, reach: 140, speed: 0.11, rad: 62, hp: 1.2, atk: 1.15, aggro: 380 },
    lon:   { model: 'mob/lonrung', sc: 64, reach: 125, speed: 0.1, rad: 50, hp: 1.15, atk: 1, aggro: 360 },
    ran:   { model: 'mob/hmang', sc: 62, reach: 138, speed: 0.1, rad: 44, hp: 0.95, atk: 1.1, aggro: 380 },
    kyda:  { model: 'mob/kynhong', sc: 86, reach: 130, speed: 0.09, rad: 54, hp: 1.2, atk: 1, aggro: 340 },
    moc:   { model: 'glb/moctinh', sc: 28, reach: 150, speed: 0.09, rad: 46, hp: 1.3, atk: 1.05, aggro: 420 },
    dao:   { model: 'mob/ng_daothu', sc: 64, reach: 142, speed: 0.115, rad: 40, hp: 1.05, atk: 1.05, aggro: 440 },
    cung:  { model: 'mob/ng_cungthu', sc: 62, reach: 160, speed: 0.12, rad: 38, hp: 0.85, atk: 1.15, aggro: 480 },
    tk:    { model: 'mob/ng_thichkhach', sc: 60, reach: 145, speed: 0.13, rad: 38, hp: 0.9, atk: 1.15, aggro: 460 },
    thuan: { model: 'mob/ng_thuybinh', sc: 66, reach: 140, speed: 0.1, rad: 44, hp: 1.3, atk: 0.95, aggro: 440 },
    tusi:  { model: 'mob/ng_tusi', sc: 66, reach: 145, speed: 0.115, rad: 42, hp: 1.1, atk: 1.1, aggro: 460 },
    tham:  { model: 'mob/ng_thambao', sc: 62, reach: 142, speed: 0.12, rad: 40, hp: 0.95, atk: 1.05, aggro: 460 },
    lamtac:{ model: 'mob/ng_lamtac', sc: 62, reach: 150, speed: 0.12, rad: 42, hp: 1.05, atk: 1.05, aggro: 440 },
    phuthuy:{ model: 'mob/ng_phuthuy', sc: 64, reach: 380, speed: 0.1, rad: 40, hp: 0.9, atk: 1.15, aggro: 500 },
    dodoc: { model: 'mob/ng_dodoc', sc: 74, reach: 170, speed: 0.1, rad: 52, hp: 1.2, atk: 1.1, aggro: 520 },
    // 12/11: lính giặc ngoại xâm dùng mô hình lính Võ Lâm 2 (thương, đao, cung) thay cho mô hình Hắc Vân
    gthuong:{ model: 'mob/giacthuong', sc: 64, reach: 150, speed: 0.115, rad: 42, hp: 1.1, atk: 1.1, aggro: 460 },
    gdao:  { model: 'mob/giacdao', sc: 70, reach: 142, speed: 0.115, rad: 40, hp: 1.05, atk: 1.05, aggro: 440 },
    gcung: { model: 'mob/giaccung', sc: 66, reach: 160, speed: 0.12, rad: 38, hp: 0.85, atk: 1.15, aggro: 480 },
    holy:  { model: 'glb/holy', sc: 70, reach: 210, speed: 0.12, rad: 70, hp: 1, atk: 1.05, aggro: 560 }
  };
  const SKILL = {
    steel: (n, c) => ({ name: n, r: 340, warn: 1200, cd: 5600, k: 2.8, kind: 'steel', color: c || 0xf0e0b0, color2: 0x201000 }),
    arcane: (n, c) => ({ name: n, r: 340, warn: 1200, cd: 5600, k: 2.8, kind: 'arcane', color: c || 0xc0a0ff, color2: 0x200a40 }),
    dust: (n, c) => ({ name: n, r: 360, warn: 1200, cd: 6000, k: 2.8, kind: 'dust', color: c || 0xd8b070, color2: 0x3a2410 }),
    fire: (n, c) => ({ name: n, r: 360, warn: 1200, cd: 5400, k: 3, kind: 'demonfire', color: c || 0xff7ad8, color2: 0x3a0830 })
  };
  function mob(kind, name, L, o) {
    const K = KIND[kind], hpL = 1 + L * 0.045, atL = 1 + L * 0.032; o = o || {};
    const d = { name, model: K.model + (o.tint ? '@' + o.tint : ''), sc: Math.round(K.sc * (o.big || 1)), hp: +(K.hp * hpL * (o.hpk || 1)).toFixed(2), atk: +(K.atk * atL * (o.atk || 1)).toFixed(2),
      reach: Math.round(K.reach * (o.big ? Math.sqrt(o.big) : 1)), speed: K.speed, rad: Math.round(K.rad * (o.big || 1)), aggro: K.aggro + (o.big ? 80 : 0) };
    if (o.elite) Object.assign(d, { elite: true, respawn: 60000 }, o.skill ? { skill: o.skill } : {});
    if (o.boss) d.boss = true;
    return d;
  }

  // ======================= 6 VÙNG (bản 2: rộng gấp 3, mỗi vùng một địa hình riêng) =======================
  // Toạ độ trong cấu hình theo thang 0–1000 (u); nhân U ra đơn vị thế giới. Vùng đi được: elip tâm (500, 500).
  // hills: [u, v, bán kính, cao, kiểu]  kiểu: 'tron' đồi bát úp · 'nui' đỉnh nhọn · 'khoi' khối núi lớn · 'luy' luỹ đất (theo đường) · 'bac' đồi ruộng bậc thang
  const P = a => a.map(p => [p[0] * U, p[1] * U]);
  const V = {};
  V.phongchau = { name: 'Đất Tổ Phong Châu', lv: 5, hub: 'vanlang', music: 'hongbang',
    sub: 'Trung du đồi bát úp · luyện cấp 5–15',
    desc: 'Trung du đất Tổ: hàng trăm quả đồi bát úp phủ chè và cọ, đất đỏ ba-dan; núi Nghĩa Lĩnh cao nhất có Đền Thượng; ba sông Thao, Đà, Lô gặp nhau ở ngã ba Hạc rồi thành Sông Cái; làng nhà sàn, giếng Ngọc, ruộng lúa thung.',
    pal: { grass: [0.92, 1.02, 0.78], earth: [0.86, 0.5, 0.36], rock: [0.62, 0.52, 0.44], far: 0x4a6a34, fog: 0xc8d8b8, rim: 260, tea: true, rockAt: 1100 },
    ground: { dry: 0.12, dark: 0.08, red: 0.35 }, forest: ['xanh1', 'xanh2', 'sw_cau', 'dua1', 'dua2', 'tre5', 'chuoi1', 'ml_du', 'da'], hillTrees: ['sw_cau', 'dua1', 'dua2', 'tre2', 'ml_sim'], ring: 'forest', karst: 0.1,
    bowls: { n: 46, r: [32, 56], h: [300, 480] },
    hills: [[500, 150, 95, 1250, 'nui'], [395, 175, 55, 560, 'tron'], [610, 170, 58, 600, 'tron']],
    water: { rivers: [{ p: [[20, 420], [140, 520], [235, 640]], w: 22 }, { p: [[20, 780], [130, 700], [235, 640]], w: 20 }, { p: [[330, 70], [300, 330], [255, 520], [235, 640]], w: 20 }, { p: [[235, 640], [270, 760], [300, 1000]], w: 34 }], lakes: [[760, 640, 34, 22], [640, 470, 16, 11]] },
    roads: [[[500, 960], [500, 820], [520, 700], [500, 560], [505, 300]], [[500, 820], [380, 760], [290, 700]], [[520, 700], [700, 680], [840, 600]], [[500, 560], [330, 470], [210, 390]], [[500, 560], [690, 430], [800, 350]]],
    fields: [[620, 740, 800, 830], [180, 300, 300, 360], [700, 500, 800, 570]],
    lm: [['hl_den', 500, 140, { s: 0.85 }], ['hl_den2', 500, 235, { s: 0.6 }], ['hl_dinh', 470, 330, { s: 0.55 }], ['ml_du', 455, 365, { s: 1.3 }], ['trong_dong', 520, 360, {}], ['cot_co', 485, 375, {}], ['cot_co', 545, 375, { flip: true }],
      ['nha_san', 300, 470, { s: 0.85 }], ['nha_san', 260, 500, { s: 0.8, flip: true }], ['ml_nsan2', 330, 515, {}], ['mai_tranh', 290, 545, { s: 0.8 }], ['gieng_da', 320, 455, {}],
      ['nha_san', 830, 560, { s: 0.8 }], ['leu_tranh', 860, 610, { s: 0.8 }], ['gieng_co', 845, 640, {}], ['thuyen_chai', 248, 668, {}], ['bu_nhin', 720, 790, {}], ['totem1', 520, 580, {}]],
    zones: [['Núi Nghĩa Lĩnh · Đền Thượng', 500, 160, 140], ['Đền Trung · Đền Hạ', 490, 290, 90], ['Ngã Ba Hạc', 235, 640, 110], ['Làng Nhà Sàn Bên Sông Lô', 300, 500, 90], ['Làng Giếng Ngọc', 845, 600, 90], ['Ruộng Thung Đất Tổ', 710, 780, 110], ['Đồi Chè Bát Úp', 650, 300, 160]],
    r: [['Đồi Chè Ven Làng', 640, 620, 90, [['pc_cao', 3], ['pc_soi', 1]], [5, 6], 15], ['Bãi Lau Ngã Ba', 340, 640, 85, [['pc_soi', 3], ['pc_ran', 1]], [6, 8], 15],
      ['Thung Sông Lô', 360, 380, 90, [['pc_ran', 2], ['pc_cao', 1]], [7, 9], 15], ['Đồi Cọ Phía Đông', 830, 450, 95, [['pc_lon', 2], ['pc_ran', 1]], [8, 10], 15],
      ['Bờ Đầm Giếng Ngọc', 760, 710, 70, [['pc_ran', 2], ['pc_lon', 1]], [9, 11], 12], ['Rừng Cọ Phía Tây', 170, 260, 90, [['pc_lon', 2], ['pc_hv', 1]], [10, 12], 15],
      ['Sườn Nghĩa Lĩnh Tây', 330, 220, 90, [['pc_hv', 3], ['pc_soi', 1]], [12, 14], 15], ['Sườn Nghĩa Lĩnh Đông', 700, 220, 90, [['pc_hv', 3], ['pc_lon', 1]], [12, 14], 15],
      ['Hang Gấu Nghĩa Lĩnh', 610, 300, 30, [['pc_gauchua', 1]], [15, 15], 1], ['Ổ Lâu La Gò Tây', 180, 470, 30, [['pc_dauhv', 1]], [14, 14], 1]],
    mobs: () => ({ pc_cao: mob('cao', 'Hồ Ly Đồi Chè', 6), pc_soi: mob('soi', 'Sói Bãi Lau', 8, { tint: '8a8478' }), pc_lon: mob('lon', 'Lợn Rừng Đồi Cọ', 10, { tint: '7a6048' }), pc_ran: mob('ran', 'Rắn Ráo Bờ Đầm', 11, { tint: '6a7a40' }),
      pc_hv: mob('dao', 'Hắc Vân Lâu La', 13, { tint: '5a5a68' }), pc_gauchua: mob('gau', 'Gấu Chúa Nghĩa Lĩnh', 15, { big: 1.5, hpk: 7, atk: 1.3, elite: true, skill: SKILL.dust('Gấu Vồ Đất') }),
      pc_dauhv: mob('dao', 'Đầu Mục Lâu La', 14, { big: 1.2, hpk: 5, atk: 1.2, elite: true, tint: '3a3a48', skill: SKILL.steel('Đao Loạn Gò Tây') }) }),
    npcs: [['Lão Từ Đền Hùng', 'glb/laosi', [['Lão Từ Đền Hùng', 'Đền Thượng trên đỉnh Nghĩa Lĩnh là nơi các vua Hùng tế trời đất, cầu mùa màng.'], ['Lão Từ Đền Hùng', 'Đất này đồi nối đồi như trăm cái bát úp, đồi nào cũng xanh chè, xanh cọ.']]],
      ['Cô Hái Chè', 'glb/banhoa', [['Cô Hái Chè', 'Ba con sông Thao, Đà, Lô gặp nhau ở ngã ba Hạc. Nước sông Thao đỏ phù sa, nước sông Lô xanh trong.']]],
      ['Thợ Săn Làng Cọ', 'glb/laonong', [['Thợ Săn Làng Cọ', 'Bọn Hắc Vân Lâu La trốn trên gò phía tây và hai sườn núi. Đi đông người cho chắc.']]]] };

  V.tanvien = { name: 'Tản Viên Sơn', lv: 15, hub: 'coloa', music: 'hongbang',
    sub: 'Núi thiêng của Đức Thánh Tản · luyện cấp 15–25',
    desc: 'Khối núi Ba Vì khổng lồ chiếm cả phương bắc, ba đỉnh Vua, Tản Viên, Ngọc Hoa chìm trong mây; thác Ao Vua đổ xuống hồ; rừng già nguyên sinh tối và ẩm, suối Ngà chảy qua thung; ba tòa đền Hạ, Trung, Thượng nối theo sườn núi.',
    pal: { grass: [0.7, 0.86, 0.66], earth: [0.5, 0.44, 0.36], rock: [0.5, 0.52, 0.5], far: 0x2c4a2c, fog: 0xa8b8b0, rim: 520, mist: true, rockAt: 1500 },
    ground: { dry: 0.02, dark: 0.42 }, forest: ['sw_cayto', 'xanh1', 'xanh3', 'gao', 'tre5', 'tre1', 'sw_cay4', 'hoe', 'ml_du', 'sw_duongxi'], hillTrees: ['xanh1', 'xanh3', 'sw_cayto', 'tre5'], ring: 'forest', karst: 0.2, dense: 1.6,
    hills: [[330, 70, 230, 2700, 'khoi'], [520, 40, 260, 3400, 'khoi'], [700, 90, 220, 2600, 'khoi'], [430, 170, 130, 1300, 'nui'], [620, 180, 120, 1200, 'nui'], [180, 190, 110, 600, 'tron'], [840, 230, 110, 560, 'tron']],
    falls: [[455, 270, 26, 120]],
    water: { rivers: [{ p: [[455, 275], [470, 380], [560, 480], [600, 600], [690, 760], [760, 1000]], w: 16 }, { p: [[180, 300], [250, 420], [300, 560], [280, 700], [210, 1000]], w: 12 }], lakes: [[455, 285, 32, 18], [290, 620, 40, 24]] },
    roads: [[[500, 960], [490, 820], [470, 680], [500, 540], [470, 400], [500, 300]], [[470, 680], [300, 680], [200, 600]], [[500, 540], [700, 500], [830, 420]], [[490, 820], [700, 830]]],
    fields: [],
    lm: [['hl_den2', 520, 232, { s: 0.85 }], ['hl_den', 460, 470, { s: 0.7 }], ['hl_dinh', 470, 760, { s: 0.65 }], ['den_da', 485, 290, {}], ['den_da', 545, 290, { flip: true }], ['cot_co', 520, 785, {}],
      ['ml_du', 420, 780, { s: 1.4 }], ['ml_dalon', 620, 640, {}], ['hl_da0', 250, 470, {}], ['hl_da6', 760, 600, {}], ['leu_go', 300, 640, { s: 0.85 }], ['thuyen_chai', 300, 628, {}], ['ml_banglang', 700, 520, {}]],
    zones: [['Đỉnh Vua · Đỉnh Tản Viên · Đỉnh Ngọc Hoa', 520, 80, 250], ['Đền Thượng Tản Viên', 520, 235, 70], ['Thác Ao Vua', 455, 280, 70], ['Đền Trung', 460, 470, 70], ['Đền Hạ', 470, 760, 80], ['Suối Ngà', 600, 600, 120], ['Hồ Rừng Già', 290, 620, 80], ['Rừng Già Nguyên Sinh', 780, 460, 150]],
    r: [['Rừng Đền Hạ', 330, 820, 95, [['tv_soi', 3], ['tv_gau', 1]], [15, 16], 15], ['Bờ Hồ Rừng Già', 200, 640, 95, [['tv_gau', 2], ['tv_ran', 1]], [16, 18], 15],
      ['Thung Suối Ngà', 680, 720, 95, [['tv_ran', 3], ['tv_soi', 1]], [17, 19], 15], ['Rừng Già Sườn Đông', 800, 470, 100, [['tv_moc', 3], ['tv_ran', 1]], [19, 21], 15],
      ['Rừng Trúc Đền Trung', 590, 420, 80, [['tv_moc', 2], ['tv_lam', 1]], [20, 22], 13], ['Sườn Tây Ba Vì', 230, 380, 95, [['tv_lam', 3], ['tv_moc', 1]], [21, 23], 15],
      ['Chân Thác Ao Vua', 380, 330, 70, [['tv_lam', 2], ['tv_gau', 1]], [22, 24], 12], ['Lưng Núi Phía Đông', 700, 300, 80, [['tv_lam', 2], ['tv_moc', 1]], [23, 24], 13],
      ['Hang Hổ Tản Viên', 300, 270, 30, [['tv_hochua', 1]], [25, 25], 1], ['Gốc Cổ Thụ Ngàn Năm', 860, 330, 30, [['tv_mocvuong', 1]], [24, 24], 1]],
    mobs: () => ({ tv_soi: mob('soi', 'Sói Núi Ba Vì', 16, { tint: '6a6a5a' }), tv_gau: mob('gau', 'Gấu Ngựa Tản Viên', 18), tv_ran: mob('ran', 'Rắn Hổ Mang Suối Ngà', 19, { tint: '3a4a2a' }),
      tv_moc: mob('moc', 'Mộc Tinh Rừng Già', 21), tv_lam: mob('lamtac', 'Hắc Vân Lâm Tặc', 23, { tint: '4a4436' }),
      tv_hochua: mob('ho', 'Hổ Núi Tản', 25, { big: 1.35, hpk: 7, atk: 1.3, elite: true, tint: 'c09050', skill: SKILL.steel('Hổ Gầm Núi Tản', 0xffc060) }),
      tv_mocvuong: mob('moc', 'Cổ Thụ Ngàn Năm', 24, { big: 1.5, hpk: 6, atk: 1.2, elite: true, skill: SKILL.dust('Rễ Cây Trói Đất', 0x8ab060) }) }),
    npcs: [['Thủ Từ Đền Hạ', 'glb/thaycung', [['Thủ Từ Đền Hạ', 'Đức Thánh Tản dâng nước lên bao nhiêu, núi Tản cao lên bấy nhiêu. Năm nào nước lũ cũng thua núi.'], ['Thủ Từ Đền Hạ', 'Ba tòa đền Hạ, Trung, Thượng nối nhau theo lối lên đỉnh.']]],
      ['Tiều Phu Ba Vì', 'glb/thoren', [['Tiều Phu Ba Vì', 'Rừng già sườn đông có cây hoá tinh, chặt củi phải tránh chỗ đó.'], ['Tiều Phu Ba Vì', 'Thác Ao Vua mùa này nước trắng xoá, đứng xa vẫn nghe ầm ầm.']]],
      ['Người Hái Nấm', 'glb/thaythuoc', [['Người Hái Nấm', 'Sương núi xuống sớm lắm, chiều là cả thung trắng mờ.']]]] };

  V.tamdao = { name: 'Tam Đảo', lv: 25, hub: 'melinh', music: 'den',
    sub: 'Ba đảo nổi trên biển mây · luyện cấp 25–35',
    desc: 'Ba đỉnh Thiên Thị, Thạch Bàn, Phù Nghĩa nhô lên như ba hòn đảo giữa biển mây trắng; mây trôi lững lờ qua các thung; cao nguyên đá tảng, thông xanh và bậc đá; thác Bạc đổ từ đỉnh Thiên Thị; khí trời lạnh, sương bạc.',
    pal: { grass: [0.74, 0.86, 0.8], earth: [0.6, 0.58, 0.56], rock: [0.66, 0.68, 0.72], far: 0x9aa8b4, fog: 0xdfe6ee, rim: 360, clouds: true, rockAt: 1500 },
    ground: { dry: 0.0, dark: 0.3, stone: 0.45 }, forest: ['xanh1', 'xanh3', 'sw_cayto', 'tre4', 'xanh2', 'sw_duongxi', 'ml_du'], hillTrees: ['xanh1', 'xanh3', 'tre4'], ring: 'karst', karst: 0.5, dense: 1.1,
    hills: [[230, 150, 150, 2500, 'nui'], [500, 110, 170, 3000, 'nui'], [770, 150, 150, 2500, 'nui'], [360, 470, 55, 260, 'tron'], [650, 520, 60, 280, 'tron'], [500, 690, 50, 220, 'tron']],
    falls: [[275, 300, 22, 110]],
    boulders: 60,
    water: { rivers: [{ p: [[275, 305], [300, 450], [250, 620], [200, 800], [160, 1000]], w: 14 }, { p: [[770, 310], [790, 470], [740, 640], [820, 820], [880, 1000]], w: 14 }], lakes: [[275, 310, 26, 14]] },
    roads: [[[500, 960], [500, 800], [470, 640], [520, 470], [500, 300]], [[470, 640], [330, 600], [230, 520]], [[520, 470], [680, 420], [790, 380]], [[500, 800], [700, 760]]],
    stairs: true,
    lm: [['hl_dien', 500, 290, { s: 0.75 }], ['den_da', 470, 330, {}], ['den_da', 530, 330, { flip: true }], ['hl_bia', 555, 335, {}], ['hl_hang', 160, 380, { s: 0.95 }], ['leu_go', 720, 760, { s: 0.85 }], ['ml_dalon', 410, 560, {}], ['hl_da6', 640, 640, {}]],
    zones: [['Đỉnh Thiên Thị', 230, 160, 160], ['Đỉnh Thạch Bàn', 500, 120, 170], ['Đỉnh Phù Nghĩa', 770, 160, 160], ['Thác Bạc', 275, 300, 70], ['Đền Bà Chúa Thượng Ngàn', 500, 300, 70], ['Biển Mây', 500, 600, 400]],
    r: [['Rừng Thông Phía Nam', 320, 820, 95, [['td_soi', 3], ['td_kyda', 1]], [25, 26], 15], ['Khe Suối Đông', 760, 820, 95, [['td_kyda', 3], ['td_soi', 1]], [26, 28], 15],
      ['Bãi Đá Tảng Giữa', 520, 600, 90, [['td_ho', 2], ['td_kyda', 1]], [27, 29], 15], ['Thung Mây Phía Tây', 220, 620, 95, [['td_ho', 2], ['td_soi', 1]], [28, 30], 15],
      ['Lưng Chừng Thạch Bàn', 640, 380, 90, [['td_tham', 3], ['td_ho', 1]], [30, 32], 15], ['Rừng Mây Phía Đông', 830, 560, 90, [['td_tham', 2], ['td_kyda', 1]], [30, 32], 14],
      ['Sườn Thiên Thị', 330, 360, 85, [['td_cung', 2], ['td_tham', 2]], [32, 34], 15], ['Sườn Phù Nghĩa', 700, 300, 80, [['td_cung', 2], ['td_tham', 1]], [32, 34], 13],
      ['Hang Mây', 175, 410, 30, [['td_sonchu', 1]], [35, 35], 1], ['Thác Bạc', 300, 345, 25, [['td_kydavuong', 1]], [33, 33], 1]],
    mobs: () => ({ td_soi: mob('soi', 'Sói Mây Tam Đảo', 26, { tint: 'a0a8b4' }), td_kyda: mob('kyda', 'Kỳ Đà Núi', 28, { tint: '5a6a48' }), td_ho: mob('ho', 'Hổ Đốm Rừng Mây', 29, { tint: 'a07848' }),
      td_tham: mob('tham', 'Hắc Vân Thám Báo', 31, { tint: '4a5848' }), td_cung: mob('cung', 'Hắc Vân Cung Thủ', 33, { tint: '4a4252' }),
      td_sonchu: mob('dodoc', 'Hắc Vân Sơn Chủ', 35, { big: 1.15, hpk: 7, atk: 1.3, elite: true, tint: '2a2a3a', skill: SKILL.arcane('Mây Đen Phủ Núi') }),
      td_kydavuong: mob('kyda', 'Kỳ Đà Chúa Thác Bạc', 33, { big: 1.4, hpk: 6, atk: 1.2, elite: true, tint: '3a5040', skill: SKILL.dust('Quẫy Đuôi Đá Lở', 0xc0c8d0) }) }),
    npcs: [['Đạo Sĩ Thạch Bàn', 'glb/daosi', [['Đạo Sĩ Thạch Bàn', 'Ba đỉnh Thiên Thị, Thạch Bàn, Phù Nghĩa đứng như ba hòn đảo nổi giữa biển mây, nên gọi là Tam Đảo.'], ['Đạo Sĩ Thạch Bàn', 'Sáng sớm mây dâng kín thung, người đi rừng dễ lạc.']]],
      ['Người Hái Thuốc', 'glb/thaythuoc', [['Người Hái Thuốc', 'Trong Hang Mây có kẻ cầm đầu Hắc Vân Hội trú ẩn. Bọn thám báo canh hai sườn núi.']]],
      ['Tiều Phu Đỉnh Mây', 'glb/thoren', [['Tiều Phu Đỉnh Mây', 'Trên này một ngày có đủ bốn mùa: sáng xuân, trưa hè, chiều thu, đêm đông.']]]] };

  V.tiendu = { name: 'Tiên Du', lv: 35, hub: 'thanglong', music: 'den',
    sub: 'Đồng bằng Kinh Bắc · núi Lạn Kha · luyện cấp 35–45',
    desc: 'Đồng bằng Kinh Bắc phẳng và trù phú: ao sen, đầm, kênh nối nhau như mạng nhện, ruộng lúa vàng trải tít tắp; giữa đồng nổi một quả núi đất Lạn Kha có chùa cổ; làng có đình, cây gạo, vườn đào hồng; thuyền quan họ trên ao.',
    pal: { grass: [1.02, 1.0, 0.76], earth: [0.8, 0.66, 0.46], rock: [0.62, 0.56, 0.48], far: 0x6a7a3a, fog: 0xe0dcc0, rim: 120 },
    ground: { dry: 0.42, dark: 0.0 }, forest: ['hoe', 'da', 'xanh2', 'dao', 'tre5', 'tre3', 'phuong', 'gao', 'ml_banglang', 'ml_du'], hillTrees: ['xanh2', 'dao', 'tre3', 'ml_banglang'], ring: 'forest', karst: 0.0, dense: 0.8,
    hills: [[470, 230, 130, 820, 'tron'], [380, 170, 60, 380, 'tron']],
    water: { rivers: [{ p: [[0, 540], [200, 560], [420, 600], [640, 560], [1000, 600]], w: 9 }, { p: [[640, 560], [660, 760], [700, 1000]], w: 7 }, { p: [[200, 560], [180, 360], [150, 100]], w: 7 }],
      lakes: [[300, 690, 70, 34], [560, 430, 44, 22], [800, 380, 50, 26], [760, 700, 40, 22], [170, 470, 36, 20], [420, 820, 36, 18], [880, 840, 30, 18]] },
    roads: [[[500, 960], [500, 800], [520, 640], [480, 470], [470, 360]], [[500, 800], [300, 800], [160, 740]], [[520, 640], [700, 620], [880, 560]], [[480, 470], [300, 430], [140, 320]], [[480, 470], [650, 330], [820, 250]]],
    fields: [[560, 700, 700, 860], [720, 760, 880, 900], [100, 560, 260, 660], [600, 220, 760, 330], [820, 450, 940, 560], [220, 860, 380, 940], [100, 160, 230, 280]],
    lm: [['hl_dien', 470, 175, { s: 0.75 }], ['hl_den2', 395, 150, { s: 0.55 }], ['hl_cong', 470, 360, { s: 0.55 }], ['den_da', 445, 375, {}], ['den_da', 500, 375, { flip: true }], ['gao', 540, 395, { s: 1.15 }],
      ['dinh_lang', 830, 610, { s: 0.75 }], ['gao', 870, 630, {}], ['dinh_nho_2', 200, 750, { s: 0.8 }], ['khue_van_cac', 330, 600, { s: 0.6 }], ['thuyen_chai', 300, 690, {}], ['thuyen_mai', 800, 385, {}], ['gieng_da', 860, 650, {}], ['leu_tranh', 170, 760, { s: 0.8 }]],
    orchard: [[700, 120, 860, 230]],
    zones: [['Núi Lạn Kha · Chùa Cổ', 470, 220, 160], ['Cổng Chùa', 470, 360, 60], ['Ao Sen Lớn', 300, 690, 90], ['Làng Đình Cây Gạo', 840, 620, 90], ['Vườn Đào', 780, 170, 100], ['Đồng Lúa Kinh Bắc', 640, 780, 160], ['Làng Quan Họ', 200, 750, 90]],
    r: [['Bờ Ao Sen Lớn', 330, 780, 90, [['tu_ran', 3], ['tu_cao', 1]], [35, 36], 15], ['Đồng Lúa Phía Nam', 720, 840, 95, [['tu_cao', 3], ['tu_ran', 1]], [36, 38], 15],
      ['Đầm Phía Tây', 170, 560, 90, [['tu_ran', 2], ['tu_dao', 1]], [37, 39], 14], ['Kênh Làng Đông', 880, 480, 80, [['tu_cao', 2], ['tu_dao', 1]], [38, 40], 13],
      ['Vườn Đào Hoang', 780, 280, 90, [['tu_dao', 3], ['tu_cao', 1]], [39, 41], 15], ['Gò Tháp Cổ', 200, 260, 90, [['tu_moc', 2], ['tu_dao', 1]], [40, 42], 15],
      ['Lối Mòn Sau Chùa', 640, 220, 80, [['tu_phu', 2], ['tu_dao', 2]], [42, 44], 14], ['Rừng Hoè Ven Đầm', 560, 520, 70, [['tu_moc', 2], ['tu_phu', 1]], [42, 44], 12],
      ['Động Lạn Kha', 330, 240, 30, [['tu_holy', 1]], [45, 45], 1], ['Gốc Gạo Đầu Làng', 800, 700, 25, [['tu_daotac', 1]], [43, 43], 1]],
    mobs: () => ({ tu_ran: mob('ran', 'Rắn Nước Ao Sen', 36, { tint: '4a6a52' }), tu_cao: mob('cao', 'Cáo Lửa Đồng Hoa', 38, { tint: 'e07040' }), tu_dao: mob('dao', 'Hắc Vân Đạo Tặc', 40, { tint: '7a6a5a' }),
      tu_moc: mob('moc', 'Cổ Thụ Hoá Tinh', 41, { big: 1.15 }), tu_phu: mob('phuthuy', 'Hắc Vân Phù Thuỷ', 43, { tint: '3a2a4a' }),
      tu_holy: mob('holy', 'Hồ Tinh Lạn Kha', 45, { big: 1.1, hpk: 7, atk: 1.3, elite: true, skill: SKILL.fire('Hồ Hoả Mê Hồn') }),
      tu_daotac: mob('tk', 'Thủ Lĩnh Đạo Tặc Kinh Bắc', 43, { big: 1.2, hpk: 5, atk: 1.25, elite: true, tint: '5a4a3a', skill: SKILL.steel('Ám Khí Liên Hoàn') }) }),
    npcs: [['Sư Cụ Chùa Núi', 'glb/thiensu', [['Sư Cụ Chùa Núi', 'Chuyện xưa kể người tiều phu lên núi Lạn Kha xem tiên đánh cờ, xuống núi thì đã qua mấy đời người.'], ['Sư Cụ Chùa Núi', 'Ao sen dưới chân núi mùa hạ thơm khắp cả làng.']]],
      ['Liền Chị Quan Họ', 'glb/banhoa', [['Liền Chị Quan Họ', 'Hội làng tháng Giêng, liền anh liền chị hát đối đáp trên thuyền giữa ao.'], ['Liền Chị Quan Họ', 'Vườn đào phía bắc dạo này có bọn đạo tặc, chẳng ai dám lên hái hoa.']]],
      ['Lão Nông Kinh Bắc', 'glb/nongphu', [['Lão Nông Kinh Bắc', 'Đồng này một năm hai vụ, kênh mương nối khắp làng, khô hạn mấy cũng có nước.']]]] };

  V.nhunguyet = { name: 'Phòng Tuyến Như Nguyệt', lv: 45, hub: 'thanglong', music: 'den',
    sub: 'Chiến luỹ sông Như Nguyệt · luyện cấp 45–55',
    desc: 'Dòng sông rộng mênh mông cắt ngang bản đồ, giữa sông có bãi bồi cát vàng; bờ nam là chiến luỹ đất đắp cao, rào cọc tre dày, tháp canh và trại quân ta; bờ bắc là doanh trại giặc ngoại xâm với soái trướng; đất khô cằn, cháy sém sau giao tranh; cầu phao và bến đò là đường qua sông.',
    pal: { grass: [1.0, 0.92, 0.66], earth: [0.78, 0.64, 0.44], rock: [0.6, 0.54, 0.46], far: 0x7a6a42, fog: 0xd8ccae, rim: 160, scorch: true },
    ground: { dry: 0.62, dark: 0.0, burn: 0.3 }, forest: ['tre5', 'tre2', 'tre3', 'xanh2', 'bang', 'gao', 'lieu', 'bui4'], hillTrees: ['tre2', 'tre5', 'bui4'], ring: 'forest', karst: 0.05, dense: 0.7,
    hills: [],
    luy: [[[90, 600], [300, 590], [470, 610]], [[530, 610], [700, 590], [910, 605]]],
    water: { rivers: [{ p: [[-20, 450], [200, 420], [420, 455], [600, 425], [800, 460], [1020, 430]], w: 120 }], lakes: [], isles: [[300, 445, 70, 22], [720, 445, 60, 20], [880, 448, 40, 14]] },
    roads: [[[500, 960], [500, 800], [495, 640], [500, 520], [500, 380], [505, 230]], [[500, 800], [250, 760], [140, 700]], [[500, 800], [760, 770], [880, 700]], [[860, 700], [860, 520], [860, 360], [850, 230]], [[500, 300], [270, 260], [150, 300]]],
    fields: [[140, 780, 280, 900], [700, 820, 860, 920]],
    stakes: { z: 585, gaps: [[480, 520], [840, 880]] },
    lm: [['doanh_trai', 250, 680, { s: 0.9 }], ['doanh_trai', 760, 690, { s: 0.9, flip: true }], ['doanh_trai', 380, 720, { s: 0.8 }], ['cot_co', 480, 640, {}], ['cot_co', 520, 640, { flip: true }], ['trong_cai', 545, 660, {}],
      ['nt_thapcanh', 330, 630, { s: 0.85 }], ['nt_thapcanh', 670, 635, { s: 0.85, flip: true }], ['nt_thapcanh', 150, 620, { s: 0.8 }], ['nt_thapcanh', 870, 630, { s: 0.8, flip: true }], ['den_tranh', 600, 700, {}], ['thuyen_chai', 230, 515, {}], ['thuyen_mai', 840, 520, {}],
      ['doanh_trai', 300, 250, { s: 0.9 }], ['doanh_trai', 700, 240, { s: 0.9, flip: true }], ['doanh_trai', 500, 170, { s: 1.05 }], ['cho_co', 440, 300, {}], ['cho_co', 560, 300, { flip: true }], ['xe_lua', 640, 330, {}], ['xe_lua', 370, 320, { flip: true }], ['rao_go', 420, 210, {}], ['rao_go', 580, 210, { flip: true }]],
    zones: [['Chiến Luỹ Bờ Nam', 500, 610, 420], ['Sông Như Nguyệt', 500, 445, 1000], ['Bãi Bồi Giữa Sông', 300, 445, 80], ['Cầu Phao', 500, 445, 60], ['Bến Đò Phía Đông', 860, 445, 60], ['Doanh Trại Giặc Bờ Bắc', 500, 240, 300], ['Soái Trướng Giặc', 500, 160, 70]],
    r: [['Bãi Lau Bờ Nam', 200, 700, 90, [['nn_gd', 3], ['nn_ran', 1]], [45, 46], 15], ['Đồng Bãi Phía Đông', 760, 750, 90, [['nn_gd', 2], ['nn_ran', 2]], [46, 48], 15],
      ['Mép Nước Bờ Nam', 380, 540, 70, [['nn_ran', 2], ['nn_gd', 1]], [46, 48], 12], ['Bến Tây Bờ Bắc', 180, 340, 95, [['nn_tp', 3], ['nn_cung', 1]], [47, 49], 15],
      ['Bãi Bồi Bờ Bắc', 800, 340, 95, [['nn_cung', 2], ['nn_tp', 2]], [48, 50], 15], ['Đồi Cỏ Cháy', 620, 330, 70, [['nn_tp', 2], ['nn_thuan', 1]], [49, 51], 13],
      ['Trại Giặc Phía Tây', 290, 200, 80, [['nn_thuan', 3], ['nn_cung', 1]], [51, 53], 15], ['Trại Giặc Phía Đông', 710, 190, 80, [['nn_thuan', 2], ['nn_tp', 2]], [52, 54], 15],
      ['Soái Trướng Giặc', 500, 120, 30, [['nn_tuong', 1]], [55, 55], 1], ['Kho Lương Giặc', 760, 260, 25, [['nn_photuong', 1]], [53, 53], 1]],
    mobs: () => ({ nn_gd: mob('tk', 'Hắc Vân Gián Điệp', 46, { tint: '6a6878' }), nn_ran: mob('ran', 'Rắn Nước Sông Cầu', 47, { tint: '3a5a52' }),
      nn_tp: mob('gthuong', 'Giặc Ngoại Xâm Tiên Phong', 48, { tint: '908070' }), nn_cung: mob('gcung', 'Giặc Ngoại Xâm Cung Thủ', 50, { tint: '908070' }), nn_thuan: mob('thuan', 'Giặc Ngoại Xâm Thuẫn Binh', 52, { tint: '6a5a4a' }),
      nn_tuong: mob('dodoc', 'Tướng Giặc Ngoại Xâm', 55, { big: 1.15, hpk: 7.5, atk: 1.3, elite: true, tint: '5a4030', skill: SKILL.steel('Thiết Kỵ Xung Trận', 0xffd090) }),
      nn_photuong: mob('thuan', 'Phó Tướng Giữ Kho Lương', 53, { big: 1.2, hpk: 5.5, atk: 1.25, elite: true, tint: '4a3a2a', skill: SKILL.dust('Khiên Đồng Dội Đất') }) }),
    npcs: [['Quân Sĩ Giữ Luỹ', 'glb/vebinh', [['Quân Sĩ Giữ Luỹ', 'Thái úy cho đóng cọc, đắp luỹ dọc bờ nam. Giặc ngoại xâm bên kia sông mấy lần bắc cầu phao đều bị đánh lui.'], ['Quân Sĩ Giữ Luỹ', 'Đêm đêm trong đền bên sông vang lên bài thơ “Nam quốc sơn hà”, quân ta nghe mà vững lòng.']]],
      ['Lão Lái Đò Sông Cầu', 'glb/laonong', [['Lão Lái Đò Sông Cầu', 'Qua cầu phao hoặc bến đò phía đông là sang bờ bắc, đất của giặc. Cẩn thận cung thủ trên bãi bồi.']]],
      ['Đội Trưởng Tuần Sông', 'glb/tuongco', [['Đội Trưởng Tuần Sông', 'Kho lương của giặc ở phía đông bắc bờ bên kia. Phá được kho lương thì giặc phải lui.']]]] };

  V.langchau = { name: 'Lạng Châu', lv: 55, hub: 'vankiep', music: 'den',
    sub: 'Mê cung núi đá biên ải · luyện cấp 55–65',
    desc: 'Rừng núi đá vôi dựng đứng như mê cung, thung lũng hẹp len lỏi giữa vách đá; ải Chi Lăng là hẻm dài kẹp giữa hai dãy núi; sông Kỳ Cùng uốn khúc; ruộng bậc thang trên sườn đồi; phía bắc là thành ải biên giới với cổng đá, tường thành và tháp canh; đá xám, cỏ vàng, gió bấc.',
    pal: { grass: [0.86, 0.86, 0.66], earth: [0.66, 0.6, 0.5], rock: [0.66, 0.66, 0.64], far: 0x5a6050, fog: 0xc0c4b8, rim: 480, rockAt: 120 },
    ground: { dry: 0.5, dark: 0.22, stone: 0.4 }, forest: ['xanh1', 'xanh3', 'tre4', 'sw_cay4', 'gao', 'bang', 'ml_sim'], hillTrees: ['tre4', 'xanh3', 'ml_sim'], ring: 'karst', karst: 0.95, dense: 0.75,
    hills: [[265, 705, 95, 380, 'bac'], [745, 745, 90, 360, 'bac'], [810, 420, 85, 300, 'bac']],
    karstWalls: [[[330, 340], [360, 470], [345, 600], [370, 720]], [[640, 330], [610, 470], [630, 600], [600, 720]]],   // hai dãy núi đá kẹp ải Chi Lăng
    water: { rivers: [{ p: [[80, -20], [150, 200], [120, 380], [210, 520], [160, 660], [250, 820], [220, 1020]], w: 16 }], lakes: [] },
    roads: [[[500, 960], [510, 820], [490, 700], [500, 520], [490, 330], [500, 220]], [[510, 820], [300, 860], [170, 900]], [[490, 700], [250, 640], [230, 470]], [[500, 520], [760, 560], [880, 600]], [[490, 330], [760, 300], [880, 260]]],
    fields: [],
    lm: [['hl_cong', 500, 175, { s: 0.85 }], ['hl_tuongA', 375, 180, { s: 0.85 }], ['hl_tuongB', 625, 182, { s: 0.85, flip: true }], ['hl_tuongA', 250, 190, { s: 0.85 }], ['hl_tuongB', 750, 192, { s: 0.85, flip: true }],
      ['nt_thapcanh', 430, 225, { s: 0.9 }], ['nt_thapcanh', 570, 225, { s: 0.9, flip: true }], ['cot_co', 500, 240, {}], ['doanh_trai', 820, 560, { s: 0.85 }], ['doanh_trai', 200, 640, { s: 0.85, flip: true }], ['cot_co', 490, 840, {}],
      ['hl_hang', 880, 330, { s: 0.9 }], ['hl_bia', 520, 470, {}], ['ml_dalon', 450, 610, {}], ['hl_da0', 540, 380, {}], ['hl_da6', 260, 420, {}]],
    zones: [['Ải Bắc · Thành Biên Giới', 500, 190, 280], ['Ải Chi Lăng', 495, 530, 160], ['Sông Kỳ Cùng', 170, 500, 120], ['Ruộng Bậc Thang', 160, 760, 120], ['Đồn Biên Phía Đông', 820, 560, 90], ['Hang Gió', 880, 330, 60]],
    r: [['Thung Đá Phía Nam', 330, 860, 90, [['lc_soi', 3], ['lc_gau', 1]], [55, 56], 15], ['Chân Ruộng Bậc Thang', 640, 830, 80, [['lc_gau', 2], ['lc_soi', 1]], [56, 57], 13],
      ['Bờ Sông Kỳ Cùng', 250, 560, 90, [['lc_ho', 2], ['lc_gau', 1]], [57, 59], 15], ['Hẻm Chi Lăng', 495, 600, 70, [['lc_ho', 2], ['lc_tham', 2]], [58, 60], 14],
      ['Đồn Biên Phía Đông', 860, 620, 85, [['lc_tham', 3], ['lc_ho', 1]], [59, 61], 15], ['Đèo Đá Phía Tây', 220, 330, 90, [['lc_dao', 3], ['lc_tham', 1]], [61, 63], 15],
      ['Đèo Gió Phía Đông', 740, 330, 85, [['lc_dao', 2], ['lc_phu', 1]], [61, 63], 14], ['Chân Ải Bắc', 500, 290, 80, [['lc_phu', 2], ['lc_dao', 2]], [62, 64], 15],
      ['Trước Cổng Ải', 500, 245, 25, [['lc_dothong', 1]], [65, 65], 1], ['Hang Gió', 860, 360, 25, [['lc_hovuong', 1]], [62, 62], 1]],
    mobs: () => ({ lc_soi: mob('soi', 'Sói Đá Lạng Châu', 56, { tint: '8a8a8a' }), lc_gau: mob('gau', 'Gấu Núi Đá', 57, { tint: '4a3a2a' }), lc_ho: mob('ho', 'Hổ Xám Ải Bắc', 58, { tint: '9a9a8a' }),
      lc_tham: mob('tham', 'Giặc Ngoại Xâm Thám Báo', 60, { tint: '6a5a4a' }), lc_dao: mob('gdao', 'Giặc Ngoại Xâm Đao Thủ', 62, { tint: '908070' }), lc_phu: mob('phuthuy', 'Hắc Vân Phù Thuỷ Ải Bắc', 63, { tint: '2a2236' }),
      lc_dothong: mob('dodoc', 'Đô Thống Giặc Ngoại Xâm', 65, { big: 1.2, hpk: 8, atk: 1.35, elite: true, tint: '4a3020', skill: SKILL.steel('Phá Ải Cuồng Đao', 0xffb070) }),
      lc_hovuong: mob('ho', 'Bạch Hổ Hang Gió', 62, { big: 1.45, hpk: 6.5, atk: 1.3, elite: true, tint: 'e8e8e0', skill: SKILL.steel('Bạch Hổ Khiếu Phong', 0xe0f0ff) }) }),
    npcs: [['Phiên Thần Giữ Ải', 'glb/tuongco', [['Phiên Thần Giữ Ải', 'Lạng Châu là cửa ngõ phương bắc. Ải này giữ được thì đất nước yên.'], ['Phiên Thần Giữ Ải', 'Hẻm Chi Lăng kẹp giữa hai dãy núi đá, giặc vào đó như vào túi.']]],
      ['Người Buôn Ngựa', 'glb/ganhhang', [['Người Buôn Ngựa', 'Từ đây theo đèo đá lên ải bắc, đường hiểm lắm, nhớ mang đủ thuốc.']]],
      ['Cô Gái Cấy Ruộng Bậc Thang', 'glb/banhoa', [['Cô Gái Cấy Ruộng Bậc Thang', 'Ruộng bậc thang trên sườn đồi, nước dẫn từ khe núi xuống từng bậc một.']]]] };
  const ORDER = ['phongchau', 'tanvien', 'tamdao', 'tiendu', 'nhunguyet', 'langchau'];

  // ======================= ẢNH VẼ BẰNG MÃ: mây, thác =======================
  let cloudTex = null;
  function mkCloud() {
    if (cloudTex) return cloudTex; const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'), r = HK.seeded(77);
    for (let i = 0; i < 46; i++) { const x = 40 + r() * 176, y = 50 + r() * 40 - Math.abs(x - 128) * 0.12, rr = 16 + r() * 30; const gr = g.createRadialGradient(x, y, 0, x, y, rr);
      gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
    cloudTex = new THREE.CanvasTexture(c); return cloudTex;
  }
  function fallMat() {
    return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uT: { value: 0 } },
      vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: ['uniform float uT; varying vec2 vU;', 'float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }',
        'float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }',
        'void main(){ float t = uT * 0.001; float s = n(vec2(vU.x * 7.0, vU.y * 40.0 + t * 3.0)) * 0.6 + n(vec2(vU.x * 16.0, vU.y * 90.0 + t * 5.0)) * 0.4;',
        '  float edge = smoothstep(0.0, 0.18, vU.x) * smoothstep(1.0, 0.82, vU.x); float top = smoothstep(1.0, 0.85, vU.y);',
        '  vec3 col = mix(vec3(0.62, 0.74, 0.82), vec3(1.0), smoothstep(0.35, 0.8, s));', '  float a = edge * top * (0.55 + 0.45 * s);',
        '  a = max(a, smoothstep(0.08, 0.0, vU.y) * edge);', '  gl_FragColor = vec4(col, a * 0.92); }'].join('\n') });
  }

  // ======================= DỰNG MỘT VÙNG =======================
  function makeMap(id, cfg) {
    const R = HK.seeded(id.split('').reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0), sr = (a, b) => a + R() * (b - a), pick = a => a[(R() * a.length) | 0];
    const WATER = { rivers: (cfg.water.rivers || []).map(r => ({ p: P(r.p), w: r.w * U })), lakes: (cfg.water.lakes || []).map(l => ({ x: l[0] * U, z: l[1] * U, rx: l[2] * U, rz: l[3] * U })),
      isles: (cfg.water.isles || []).map(l => ({ x: l[0] * U, z: l[1] * U, rx: l[2] * U, rz: l[3] * U })) };
    const ROADS = cfg.roads.map(P), FIELDS = (cfg.fields || []).map(f => f.map(v => v * U)), LM = cfg.lm.map(l => [l[0], l[1] * U, l[2] * U, l[3] || {}]);
    // đồi bát úp sinh ngẫu nhiên (Phong Châu)
    const HILLS = (cfg.hills || []).map(h => ({ x: h[0] * U, z: h[1] * U, r: h[2] * U, h: h[3], k: h[4] }));
    const waterD0 = (x, z) => { let d = 1e9; for (const rv of WATER.rivers) d = Math.min(d, lineD(x, z, rv.p) - rv.w / 2); for (const l of WATER.lakes) d = Math.min(d, (Math.hypot((x - l.x) / l.rx, (z - l.z) / l.rz) - 1) * Math.min(l.rx, l.rz));
      for (const l of WATER.isles) d = Math.max(d, -(Math.hypot((x - l.x) / l.rx, (z - l.z) / l.rz) - 1) * Math.min(l.rx, l.rz)); return d; };
    const roadD = (x, z) => { let d = 1e9; for (const p of ROADS) d = Math.min(d, lineD(x, z, p)); return d; };
    if (cfg.bowls) { const B = cfg.bowls; for (let t = 0, n = 0; t < 4000 && n < B.n; t++) { const x = sr(0.12, 0.88) * W, z = sr(0.14, 0.8) * H, r = sr(B.r[0], B.r[1]) * U;
      if (ell(x, z) > 0.9 || waterD0(x, z) < r + 300 || roadD(x, z) < r + 260 || Math.hypot(x - SPAWN.x, z - SPAWN.z) < r + 2200) continue;
      if (HILLS.some(h => Math.hypot(h.x - x, h.z - z) < h.r + r + 500) || LM.some(l => Math.hypot(l[1] - x, l[2] - z) < r + 500)) continue;
      HILLS.push({ x, z, r, h: sr(B.h[0], B.h[1]), k: 'tron' }); n++; } }
    const LUY = (cfg.luy || []).map(P);
    const prof = (h, d, ang) => { const t = d / (h.k === 'khoi' || h.k === 'nui' ? h.r * (0.8 + 0.2 * (HK.noise(ang * 1.4 + h.x * 0.001, h.z * 0.001) + 1)) : h.r); if (t >= 1) return 0;
      if (h.k === 'tron' || h.k === 'bac') return h.h * Math.pow(1 - t * t, 1.6);
      if (h.k === 'nui') return h.h * Math.pow(1 - t, 1.5) * (0.85 + 0.15 * HK.noise(d / 300, h.x / 500));
      return h.h * Math.pow(1 - t, 1.25); };
    const rimH = cfg.pal.rim || 200;
    function height(x, z) {
      let hh = 0;
      for (const h of HILLS) { const dx = x - h.x, dz = z - h.z; if (Math.abs(dx) > h.r || Math.abs(dz) > h.r) continue;
        let v = prof(h, Math.hypot(dx, dz), Math.atan2(dz, dx)); if (v > 0 && (h.k === 'khoi' || h.k === 'nui')) v *= 0.72 + 0.22 * (HK.noise(x / 700 + h.r, z / 700) * 0.5 + 0.5) + 0.3 * (1 - Math.abs(HK.noise(x / 1300 - 3, z / 1300 + 7))); hh = Math.max(hh, v); }
      for (const L of LUY) { const d = lineD(x, z, L); if (d < 160) hh = Math.max(hh, 70 * Math.pow(1 - d / 160, 0.8)); }
      const e = ell(x, z); if (e > 0.97) hh = Math.max(hh, smooth(0.97, 1.22, e) * rimH * (0.7 + 0.3 * (HK.noise(x / 900, z / 900) * 0.5 + 0.5)) + Math.max(0, e - 1.22) * rimH * 2);
      if (hh > 0 && roadD(x, z) < 120 && e < 0.97 && hh < 90) hh *= smooth(40, 120, roadD(x, z));   // đường xẻ qua luỹ
      return hh < 4 ? 0 : hh;
    }
    const waterD = (x, z) => height(x, z) > 30 ? Math.max(waterD0(x, z), 1) : waterD0(x, z);
    const inField = (x, z) => FIELDS.some(f => x > f[0] && x < f[2] && z > f[1] && z < f[3]);
    const fieldK = (x, z) => { let k = 0; const nz = 170 * HK.fbm(x / 700 + 2.3, z / 700 - 6.1, 3) + 50 * HK.noise(x / 160, z / 160); for (const f of FIELDS) { const d = Math.max(f[0] - x, x - f[2], f[1] - z, z - f[3]); if (d < 420) k = Math.max(k, smooth(220, -200, d + nz)); } return k; };   // bản 391: ruộng loang mép, không thành bậc thang
    const lmNear = (x, z, r) => LM.some(l => Math.hypot(x - l[1], z - l[2]) < r);
    let waterU = null; const anim = [];

    async function build(WD) {
      const scene = HK.R.scene, low = HK.R.GFX.lv === 'thap', SP = HK.SP, KIT = HK.DTKIT, PAL = cfg.pal;
      const Tb = performance.now();
      await SP.load(); SP.clear(); SP.pitch = HK.cam.pitch;
      if (HK.ML_ATLAS) { Object.assign(SP.man, HK.ML_ATLAS.SPR); await HK.ML_ATLAS.load(); }
      if (HK.HL && HK.HL.HL_SPR) { Object.assign(SP.man, HK.HL.HL_SPR); await HK.HL.atlas(); }
      const T0 = performance.now(), TM = { atlas: Math.round(performance.now() - Tb) }, mark = k => TM[k] = Math.round(performance.now() - T0);
      // ---- nền ----
      const MS = low ? 384 : 640, ma = new Uint8ClampedArray(MS * MS * 4), mb = new Uint8ClampedArray(MS * MS * 4), mw = new Uint8ClampedArray(MS * MS * 4);
      const G0 = cfg.ground || {};
      for (let j = 0; j < MS; j++) for (let i = 0; i < MS; i++) {
        const x = (i + 0.5) / MS * W, z = (j + 0.5) / MS * H, p = (j * MS + i) * 4;
        const n1 = HK.noise(x / 900 + 3, z / 900 - 1), n2 = HK.noise(x / 260 - 7, z / 260 + 2), n3 = HK.noise(x / 1800 + 9, z / 1800), out = ell(x, z);
        const wd = waterD0(x, z), rd = roadD(x, z);
        let dark = (G0.dark || 0.1) + 0.22 * n1 + smooth(160, 0, wd) * 0.25;
        let dry = (G0.dry || 0.2) + 0.3 * n2 - smooth(300, 0, wd) * 0.5;
        let dirt = smooth(260, 70, rd) * 0.35 + 0.55 * fieldK(x, z) + (G0.red || 0) * smooth(0.1, 0.5, n3);
        if (G0.stone) dirt = Math.max(dirt, G0.stone * smooth(0.0, 0.6, n2 * 0.6 + n3 * 0.6));
        if (G0.burn) dark = Math.max(dark, G0.burn * smooth(0.35, 0.6, HK.noise(x / 520 + 4, z / 520 - 3)));
        for (const l of WATER.isles) { const d = Math.hypot((x - l.x) / l.rx, (z - l.z) / l.rz); if (d < 1.15) { dirt = Math.max(dirt, 0.9 * smooth(1.15, 0.8, d)); dry = 1; } }
        dirt = Math.max(dirt, smooth(900, 300, Math.hypot(x - SPAWN.x, z - SPAWN.z + 300)) * 0.75);
        const rw = 70 + 12 * HK.noise(x / 300, z / 300), rs = rw - rd;
        ma[p] = HK.clamp(dark, 0, 1) * 255; ma[p + 1] = HK.clamp(dry, 0, 1) * 255; ma[p + 2] = HK.clamp(dirt, 0, 1) * 255; ma[p + 3] = HK.clamp((rs + 60) / 180, 0, 1) * 255;
        mb[p] = HK.clamp(smooth(120, -20, wd) * 0.8, 0, 1) * 255; mb[p + 3] = rd < 120 ? 255 : 0;
        mw[p] = HK.clamp((wd + 140) / 280, 0, 1) * 255; mw[p + 3] = 255;
      }
      const mk = d => { const t = new THREE.DataTexture(d, MS, MS, THREE.RGBAFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; };
      HK.blurMask(ma, MS, W, [0, 1, 2], 110); HK.blurMask(mb, MS, W, [0], 70);   // bản 391: mảng nền loang dần
      mark('mask'); const maskA = mk(ma), maskB = mk(mb), maskW = mk(mw);
      const gp = new THREE.PlaneGeometry(W, H); gp.rotateX(-Math.PI / 2); gp.translate(W / 2, 0, H / 2);
      let gmat;
      if (KIT && KIT.groundMaterial) gmat = KIT.groundMaterial(maskA, maskB, { k: W / 512 });
      else { const t = HK.VL.T('gt/t_grass.webp'); gmat = new THREE.MeshLambertMaterial({ map: t }); }
      const ground = new THREE.Mesh(gp, gmat); ground.receiveShadow = true; ground.renderOrder = -2; scene.add(ground); WD.ground = ground;
      const far = new THREE.Mesh(new THREE.PlaneGeometry(90000, 90000).rotateX(-Math.PI / 2).translate(W / 2, -6, H / 2), new THREE.MeshLambertMaterial({ color: new THREE.Color(PAL.far).multiplyScalar(0.55), depthWrite: false }));
      far.renderOrder = -3; scene.add(far);
      // ---- đồi núi 3D: đồi bát úp, khối núi, luỹ đất, ruộng bậc thang, vành ngoài ----
      {
        const SEG = low ? 190 : 340, EXT = 1.5, g = new THREE.PlaneGeometry(W * EXT, H * EXT, SEG, SEG); g.rotateX(-Math.PI / 2); g.translate(W / 2, 0, H / 2);
        const p = g.attributes.position, uv = g.attributes.uv, hs = new Float32Array(p.count);
        for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), h = height(x, z); hs[i] = h; p.setY(i, h); uv.setXY(i, x / 512, z / 512); }
        const idx = g.index.array, keep = []; for (let t = 0; t < idx.length; t += 3) if (Math.max(hs[idx[t]], hs[idx[t + 1]], hs[idx[t + 2]]) > 3) keep.push(idx[t], idx[t + 1], idx[t + 2]);
        g.setIndex(keep); g.computeVertexNormals();
        const nrm = g.attributes.normal, col = new Float32Array(p.count * 3), wt = new Float32Array(p.count * 4), Gc = PAL.grass;
        const RS = PAL.rockAt || 900, FOREST = !PAL.tea && !PAL.scorch;
        for (let i = 0; i < p.count; i++) {
          const x = p.getX(i), z = p.getZ(i), y = p.getY(i), slope = 1 - nrm.getY(i), nn = HK.noise(x / 400, z / 400) * 0.5 + 0.5;
          const rock = HK.clamp(slope * 2.6 - 0.5 + (y - RS) / 650 + (nn - 0.5) * 0.6, 0, 1) * smooth(60, 260, y);
          const earth = HK.clamp(slope * 2.4 - 0.25 + (nn - 0.5) * 0.5, 0, 1) * (PAL.tea ? 0.75 : 0.45) * (1 - rock);
          const forest = FOREST ? smooth(40, 260, y) * (1 - rock) * (0.65 + 0.35 * nn) : 0;
          const tea = PAL.tea ? smooth(20, 70, y) * (1 - rock) * smooth(0.45, 0.2, slope) * smooth(1.0, 0.93, ell(x, z)) : 0;
          wt[i * 4] = forest; wt[i * 4 + 1] = earth; wt[i * 4 + 2] = rock; wt[i * 4 + 3] = tea;
          let c = Gc.slice();
          if (PAL.clouds || PAL.mist) { const hz = smooth(RS, RS + 1400, y) * 0.3; c = c.map(v => v * (1 - hz) + 0.95 * hz); }
          col[i * 3] = c[0]; col[i * 3 + 1] = c[1]; col[i * 3 + 2] = c[2];
        }
        // ruộng bậc thang: các bậc mặt phẳng theo độ cao, bậc ướt bậc khô xen nhau
        for (const h of HILLS) if (h.k === 'bac') for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); if (Math.hypot(x - h.x, z - h.z) > h.r) continue;
          const y = p.getY(i), st = 34, yq = Math.floor(y / st) * st; p.setY(i, yq + Math.min(st, (y - yq)) * 0.15); const wet = (Math.floor(y / st) % 2) ? 0.9 : 1.0;
          const fall = smooth(h.r, h.r * 0.85, Math.hypot(x - h.x, z - h.z)); const cc = wet < 1 ? [0.78, 1.0, 0.82] : [1.3, 1.12, 0.5]; for (let q = 0; q < 3; q++) col[i * 3 + q] = col[i * 3 + q] * (1 - fall) + cc[q] * fall;
          wt[i * 4 + 2] *= 1 - fall; wt[i * 4] *= 1 - fall; wt[i * 4 + 1] *= 1 - fall * 0.7; }
        g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('wt', new THREE.BufferAttribute(wt, 4)); g.computeVertexNormals();
        const TT = f => { const t = HK.VL.T('gt/' + f + '.webp'); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
        const tx = TT('t_grass'), hu = { tD: { value: TT('t_dark') }, tE: { value: TT('t_dirt') }, uEarth: { value: new THREE.Color().setRGB(PAL.earth[0] * 1.5, PAL.earth[1] * 1.5, PAL.earth[2] * 1.5) },
          uRock: { value: new THREE.Color().setRGB(PAL.rock[0] * 1.6, PAL.rock[1] * 1.6, PAL.rock[2] * 1.6) } };
        const hm = new THREE.MeshLambertMaterial({ map: tx, vertexColors: true });
        hm.onBeforeCompile = sh => { Object.assign(sh.uniforms, hu);
          sh.vertexShader = 'attribute vec4 wt; varying vec4 vWt; varying float vHy;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vWt = wt; vHy = position.y;');
          sh.fragmentShader = 'uniform sampler2D tD, tE; uniform vec3 uEarth, uRock; varying vec4 vWt; varying float vHy;\n' + sh.fragmentShader.replace('#include <map_fragment>', [
            'vec4 texelColor = texture2D(map, vUv); vec3 cD = texture2D(tD, vUv * 1.7).rgb, cE = texture2D(tE, vUv * 0.8).rgb; float gE = dot(cE, vec3(0.333));',
            'texelColor.rgb = mix(texelColor.rgb, cD * 0.8, vWt.x);',
            'float row = smoothstep(-0.75, -0.35, sin(vHy * 0.13 + sin(vUv.x * 9.0) * 0.6));',   // luống chè vòng quanh đồi
            'texelColor.rgb = mix(texelColor.rgb, mix(cE * uEarth * 0.62, cD * vec3(0.7, 0.92, 0.55), row), vWt.w);',
            'texelColor.rgb = mix(texelColor.rgb, cE * uEarth, vWt.y);',
            'texelColor.rgb = mix(texelColor.rgb, mix(vec3(gE), cE, 0.25) * uRock, vWt.z);',
            'texelColor = mapTexelToLinear(texelColor); diffuseColor *= texelColor;'].join('\n')); };
        // chia 4×4 mảnh để máy chỉ vẽ phần trong khung nhìn; nhóm đặt tên 'edgeMask' để bộ dò "người bị che" (NPCVIS) bỏ qua địa hình, không bắn tia vào hàng trăm nghìn tam giác
        const grp = new THREE.Group(); grp.name = 'edgeMask'; const NC = 4, x0 = -W * (EXT - 1) / 2, cw = W * EXT / NC, buckets = Array.from({ length: NC * NC }, () => []);
        const ii = g.index.array; for (let t = 0; t < ii.length; t += 3) { const cx = (p.getX(ii[t]) + p.getX(ii[t + 1]) + p.getX(ii[t + 2])) / 3, cz = (p.getZ(ii[t]) + p.getZ(ii[t + 1]) + p.getZ(ii[t + 2])) / 3;
          const bi = HK.clamp(Math.floor((cx - x0) / cw), 0, NC - 1), bj = HK.clamp(Math.floor((cz - x0) / cw), 0, NC - 1); buckets[bj * NC + bi].push(ii[t], ii[t + 1], ii[t + 2]); }
        buckets.forEach(b => { if (!b.length) return; const cg = new THREE.BufferGeometry(); for (const k in g.attributes) cg.setAttribute(k, g.attributes[k]); cg.setIndex(b);
          const bx = new THREE.Box3(), v = new THREE.Vector3(); for (const q of b) bx.expandByPoint(v.fromBufferAttribute(p, q)); cg.boundingBox = bx; cg.boundingSphere = bx.getBoundingSphere(new THREE.Sphere());
          const hill = new THREE.Mesh(cg, hm); hill.receiveShadow = true; grp.add(hill); });
        HK.hillFade(grp); scene.add(grp);
      }
      mark('hill');
      // ---- nước ----
      if (WATER.rivers.length || WATER.lakes.length) {
        waterU = { uT: { value: 0 }, tW: { value: maskW }, uNight: { value: 0 } };
        const wm = new THREE.ShaderMaterial({ uniforms: Object.assign(waterU, THREE.UniformsUtils.clone(THREE.UniformsLib.fog)), fog: true, transparent: true, depthWrite: false,
          vertexShader: 'varying vec3 vW; varying vec2 vUv;\n#include <fog_pars_vertex>\nvoid main(){ vUv = uv; vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
          fragmentShader: ['uniform float uT, uNight; uniform sampler2D tW; varying vec3 vW; varying vec2 vUv;', '#include <fog_pars_fragment>', HK.WFX,
            'float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }',
            'float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }',
            'void main(){ float t = uT * 0.001; vec2 p = vW.xz;',
            '  float d = texture2D(tW, vec2(vUv.x, 1.0 - vUv.y)).r * 280.0 - 140.0;',
            '  float e = n(p * 0.02 + t * 0.1) * 30.0 - 15.0; float a = smoothstep(14.0, -26.0, d + e); if (a < 0.01) discard;',
            '  float w1 = n(p * 0.01 + vec2(t * 0.12, t * 0.05)), w2 = n(mat2(0.8, -0.6, 0.6, 0.8) * p * 0.022 - vec2(t * 0.2, -t * 0.08));',
            '  vec3 deep = ' + (cfg.water.tone || 'vec3(0.13, 0.27, 0.30)') + ', lite = vec3(0.36, 0.52, 0.52);',
            '  vec3 col = mix(deep, lite, w1 * 0.6 + w2 * 0.4) * (1.0 - 0.6 * uNight);',
            '  col = mix(col, vec3(0.55, 0.5, 0.36), smoothstep(-40.0, 4.0, d + e) * 0.55);',
            '  col += vec3(0.9) * (smoothstep(6.0, 0.0, abs(d + e + 6.0)) * 0.25);',
            '  { float hkA = a * 0.94; col = hkClear(col, p, t, -(d + e), uNight, hkA); gl_FragColor = vec4(col, hkA); }', '#include <fog_fragment>', '}'].join('\n') });
        const wg = new THREE.PlaneGeometry(W, H); wg.rotateX(-Math.PI / 2); wg.translate(W / 2, 1.5, H / 2);
        const water = new THREE.Mesh(wg, wm); water.renderOrder = -1; scene.add(water);
      }
      const inWater = (x, z) => waterD(x, z) < 0;
      WD.blockFn((x, z) => ell(x, z) > 1 || height(x, z) > 25 || (inWater(x, z) && roadD(x, z) > 80));

      // ---- cảnh vật ----
      const has = k => !!(SP.man && SP.man[k]);
      const A = (k, x, z, o) => has(k) ? SP.add(k, x, z, o || {}) : null;
      const free = (x, z, rw, rr) => ell(x, z) < 0.985 && waterD(x, z) > (rw || 90) && roadD(x, z) > (rr || 150) && Math.hypot(x - SPAWN.x, z - SPAWN.z) > 900 && !lmNear(x, z, 480) && height(x, z) < 6;
      const NUI = ['hl_nui0', 'hl_nui1', 'hl_nui2', 'hl_nui3', 'hl_nui4', 'hl_nui5', 'hl_nui6', 'hl_nui7'].filter(has);
      for (const [k, x, z, o] of LM) A(k, x, z, Object.assign({}, o));
      // cầu nơi đường cắt sông
      for (const Pp of ROADS) for (let i = 0; i < Pp.length - 1; i++) { let was = false; const a = Pp[i], b = Pp[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
        for (let s = 0; s <= L; s += 40) { const x = a[0] + (b[0] - a[0]) * s / L, z = a[1] + (b[1] - a[1]) * s / L, w = inWater(x, z);
          if (w && !was) { let s2 = s; while (s2 < L && inWater(a[0] + (b[0] - a[0]) * s2 / L, a[1] + (b[1] - a[1]) * s2 / L)) s2 += 40; const m = (s + s2) / 2, wide = s2 - s > 600;
            A(wide ? 'cau_go' : (has('hl_cauda') ? 'hl_cauda' : 'cau_go'), a[0] + (b[0] - a[0]) * m / L, a[1] + (b[1] - a[1]) * m / L, { block: false, s: Math.max(0.6, Math.min(wide ? 2.6 : 1.3, (s2 - s + 160) / 700)), flip: Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1]) });
            if (wide) for (let q = s; q < s2; q += 260) A('thuyen_chai', a[0] + (b[0] - a[0]) * q / L + 90, a[1] + (b[1] - a[1]) * q / L, { block: false, s: 0.8 }); }   // cầu phao
          was = w; } }
      // cây trên đồi (đồi bát úp xanh cọ, chè; núi rừng)
      for (const h of HILLS) { if (h.k === 'bac') continue; const big = h.k === 'khoi' || h.k === 'nui', nT = Math.round(h.r * h.r / (big ? 300000 : (PAL.tea ? 160000 : 90000)) * (low ? 0.5 : 1));
        for (let t = 0; t < nT; t++) { const a = R() * 6.283, d = Math.sqrt(R()) * h.r * 0.92, x = h.x + Math.cos(a) * d, z = h.z + Math.sin(a) * d; if (ell(x, z) > 1.25 || lmNear(x, z, 260)) continue;
          if (big && height(x, z) > h.h * 0.5) continue;
          A(pick(cfg.hillTrees || cfg.forest), x, z, { s: sr(0.75, 1.1), flip: R() < 0.5, block: false }); } }
      // dãy núi đá kẹp ải (Lạng Châu)
      for (const wall of (cfg.karstWalls || []).map(P)) for (let i = 0; i < wall.length - 1; i++) { const a = wall[i], b = wall[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
        for (let s = 0; s < L; s += sr(260, 420)) { const x = a[0] + (b[0] - a[0]) * s / L + sr(-160, 160), z = a[1] + (b[1] - a[1]) * s / L; if (roadD(x, z) < 260) continue;
          A(pick(NUI), x, z, { s: sr(0.55, 0.95), flip: R() < 0.5, rk: 1.5 }); } }
      // vành ngoài
      for (let a = 0; a < Math.PI * 2; a += sr(0.03, 0.05)) {
        const south = Math.sin(a) > 0.55, k1 = 1.03 + sr(0, 0.05), x = C + Math.cos(a) * RX * k1, z = C + Math.sin(a) * RZ * k1;
        if (south) { A(pick(['bui1', 'bui3', 'tre2', 'co3']), x, z + 120, { s: sr(0.7, 0.95), flip: R() < 0.5 }); continue; }
        if (NUI.length && R() < (cfg.karst || 0)) A(pick(NUI), C + Math.cos(a) * RX * (k1 + 0.08), C + Math.sin(a) * RZ * (k1 + 0.08), { s: sr(0.75, 1.25), flip: R() < 0.5 });
        else A(pick(cfg.forest), x, z, { s: sr(0.95, 1.2), flip: R() < 0.5 });
        if (R() < 0.7) A(pick(cfg.forest), C + Math.cos(a) * RX * (k1 + 0.07), C + Math.sin(a) * RZ * (k1 + 0.07), { s: sr(1, 1.25), flip: R() < 0.5 });
      }
      // rừng cụm, núi đá lẻ, đá tảng, cỏ hoa
      const NT = Math.round((low ? 500 : 1100) * (cfg.dense || 1)); let n = 0;
      for (let t = 0; t < NT * 14 && n < NT; t++) {
        const x = sr(0.06, 0.94) * W, z = sr(0.06, 0.94) * H; if (!free(x, z)) continue;
        const v = HK.noise(x / 2200 + 11, z / 2200 - 5); if (v < 0.1) continue;
        if (NUI.length && R() < (cfg.karst || 0) * 0.07 && ell(x, z) < 0.85) { A(pick(['hl_nui3', 'hl_nui4', 'hl_nui5', 'hl_nui7'].filter(has)), x, z, { s: sr(0.45, 0.8), flip: R() < 0.5 }); n += 3; continue; }
        A(pick(cfg.forest), x, z, { s: sr(0.8, 1.15), flip: R() < 0.5 }); n++;
        if (R() < 0.35) A(pick(['bui1', 'bui3', 'tre2', 'sw_duongxi', 'bui_hoatrang']), x + sr(-160, 160), z + sr(60, 160), { block: false, s: sr(0.7, 1) });
      }
      for (let t = 0, m = 0; t < 2500 && m < (cfg.boulders || 0); t++) { const x = sr(0.1, 0.9) * W, z = sr(0.1, 0.9) * H; if (!free(x, z, 60, 120)) continue; A(pick(['hl_da0', 'hl_da1', 'hl_da3', 'hl_da6', 'ml_dalon', 'ml_da2', 'hl_reu0'].filter(has)), x, z, { s: sr(0.7, 1.2), flip: R() < 0.5 }); m++; }
      for (let t = 0, m = 0; t < 6000 && m < (low ? 150 : 380); t++) {
        const x = sr(0.08, 0.92) * W, z = sr(0.08, 0.92) * H; if (!free(x, z, 40, 70)) continue;
        A(pick(['co1', 'co3', 'hoacuc', 'sw_hoa', 'reu_dan', 'bui3', 'co2', 'hoatrang', 'hl_da2', 'hl_reu2', 'ml_hoatim'].filter(has)), x, z, { block: false, s: sr(0.7, 1) }); m++;
      }
      for (let t = 0, m = 0; t < 4000 && m < (cfg.id === 'tiendu' ? 260 : 90); t++) {
        const x = sr(0.04, 0.96) * W, z = sr(0.04, 0.96) * H, d = waterD(x, z); if (ell(x, z) > 1 || d > 60 || d < -160) continue;
        A(d < -20 ? pick(['sen', 'sen', 'sung', 'beo']) : pick(['lau1', 'lau2', 'lau_nuoc']), x, z, { block: false, s: sr(0.8, 1.05) }); m++;
      }
      // vườn đào (Tiên Du)
      for (const o of (cfg.orchard || [])) for (let z = o[1] * U; z < o[3] * U; z += 330) for (let x = o[0] * U + ((z / 330) % 2) * 160; x < o[2] * U; x += 360) if (free(x, z, 60, 100)) A('dao', x + sr(-60, 60), z, { s: sr(0.8, 1.05), flip: R() < 0.5 });
      // ruộng
      const RU = Object.keys(SP.man).filter(k => /^dc_hl_ruong\d+$/.test(k));
      if (RU.length) for (const f of FIELDS) for (let z = f[1] + 160; z < f[3] - 120; z += 300) for (let x = f[0] + 200 + ((z / 300) % 2) * 160; x < f[2] - 200; x += 330) if (waterD(x, z) > 60 && height(x, z) < 6) A(pick(RU), x, z, { block: false, s: 0.9 });
      // rào cọc chiến luỹ (Như Nguyệt)
      if (cfg.stakes) { const gaps = cfg.stakes.gaps.map(g => [g[0] * U, g[1] * U]);
        for (let x = 0.08 * W; x < 0.92 * W; x += 110) { const z = cfg.stakes.z * U + Math.sin(x / 1100) * 160 - 240; if (ell(x, z) > 0.98 || gaps.some(g => x > g[0] && x < g[1]) || waterD(x, z) < 40) continue;
          A(R() < 0.75 ? 'rao_coc' : 'coc_go', x, z, { s: 0.95, flip: R() < 0.5 }); }
        for (let t = 0, m = 0; t < 2000 && m < 120; t++) { const x = sr(0.1, 0.9) * W, z = sr(0.2, 0.36) * H; if (!free(x, z, 60, 140)) continue; A(pick(['rao_go', 'coc_go', 'xe_cut_kit', 'cho_co', 'bep_lua']), x, z, { s: sr(0.8, 1), flip: R() < 0.5 }); m++; }
      }
      // dịch trạm ở chỗ xuất hiện
      A('leu_go', SPAWN.x - 620, SPAWN.z - 260, { s: 0.85 }); A('cot_co', SPAWN.x + 380, SPAWN.z - 380, {}); A('xe_day', SPAWN.x - 300, SPAWN.z + 260, { flip: true }); A('chum_nuoc', SPAWN.x + 560, SPAWN.z - 120, {});
      A('den_da', SPAWN.x - 220, SPAWN.z - 620, {}); A('den_da', SPAWN.x + 220, SPAWN.z - 620, { flip: true });
      mark('scenery'); SP.build(scene, { low }); mark('spbuild');
      // ---- thác nước ----
      for (const f of (cfg.falls || [])) {   // thác: dải nước phủ theo sườn núi, đổ từ trên cao xuống hồ
        const x0 = f[0] * U, z0 = f[1] * U, w = f[2] * U, L = f[3] * U, N = 60, pos = [], uvs = [], ix = [];
        for (let k = 0; k <= N; k++) { const zz = z0 - L * k / N, xx = x0 + Math.sin(k * 0.35) * w * 0.25, ww = w * (0.55 + 0.45 * (1 - k / N));
          for (const sd of [-1, 1]) { const px = xx + sd * ww / 2; pos.push(px, height(px, zz) + 14, zz); uvs.push(sd < 0 ? 0 : 1, k / N); }
          if (k) { const q = (k - 1) * 2; ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } }
        const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gg.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); gg.setIndex(ix);
        const m = new THREE.Mesh(gg, fallMat()); m.renderOrder = 5; scene.add(m); anim.push(m.material.uniforms.uT); }
      // ---- mây (Tam Đảo: biển mây quanh đảo núi · Tản Viên: mây quấn đỉnh) ----
      if (PAL.clouds || PAL.mist) { const ct = mkCloud(), N = (PAL.clouds ? (low ? 40 : 80) : (low ? 14 : 26)), group = new THREE.Group(); group.name = 'mayVung';
        for (let i = 0; i < N; i++) { let x, z, y;
          if (PAL.clouds && i % 3) { const a = R() * 6.283, k = sr(1.02, 1.5); x = C + Math.cos(a) * RX * k; z = C + Math.sin(a) * RZ * k; y = sr(140, 520); if (Math.sin(a) > 0.6) { z = Math.min(z, C + RZ * 1.08); y = sr(60, 160); } }
          else { const h = pick(HILLS.filter(q => q.k === 'khoi' || q.k === 'nui')); if (!h) break; x = h.x + sr(-h.r, h.r); z = h.z + sr(-h.r * 0.5, h.r * 0.5); y = h.h * sr(0.55, 0.85); }
          const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: ct, transparent: true, depthWrite: false, opacity: sr(0.55, 0.9), fog: false }));
          const sc = sr(2200, 4200); s.scale.set(sc, sc * 0.42, 1); s.position.set(x, y, z); s.userData.v = sr(-0.04, 0.04); s.renderOrder = 6; group.add(s); }
        scene.add(group); anim.push({ set value(t) { for (const s of group.children) { s.position.x += s.userData.v * 16; } } });
      }
      if (PAL.fog && scene.fog) { scene.fog.color.set(PAL.fog); }

      // ---- người ----
      const i = ORDER.indexOf(id), prev = ORDER[i - 1], next = ORDER[i + 1], hubName = (HK.MAPS[cfg.hub] || {}).name || cfg.hub;
      const TV = (to, label) => ({ map: to, entry: to === cfg.hub ? null : 'tram', ask: 'Đi ' + label + '?', sub: 'Phu trạm dắt ngựa, đưa bạn theo đường bộ.', yes: 'Lên đường', lines: [['Phu Trạm', 'Ngựa trạm sẵn sàng. Đi ' + label + ' chứ?']] });
      WD.npcs = [];
      if (next && V[next]) WD.npcs.push({ id: id + '_tram_t', name: 'Phu Trạm · ' + V[next].name, x: SPAWN.x + 300, z: SPAWN.z - 520, face: 0.3, body: 'glb/vebinh', q: 1, travel: TV(next, V[next].name + ' (cấp ' + V[next].lv + '+)') });
      if (prev && V[prev]) WD.npcs.push({ id: id + '_tram_l', name: 'Phu Trạm · ' + V[prev].name, x: SPAWN.x - 300, z: SPAWN.z - 520, face: -0.3, body: 'glb/vebinh', q: 1, travel: TV(prev, V[prev].name) });
      WD.npcs.push({ id: id + '_tram_v', name: 'Phu Trạm · ' + hubName, x: SPAWN.x + 620, z: SPAWN.z - 140, face: -0.6, body: 'glb/linhgac', q: 1, travel: TV(cfg.hub, hubName) });
      cfg.npcs.forEach((nn, k) => { const nid = id + '_npc' + k, x = SPAWN.x - [640, 900, 380][k % 3], z = SPAWN.z - [380, 60, 760][k % 3];
        WD.npcs.push({ id: nid, name: nn[0], x, z, face: 0, body: nn[1] }); HK.NPC_TALK[nid] = nn[2]; });
      HK.NPC_TALK[id + '_tram_t'] = HK.NPC_TALK[id + '_tram_l'] = HK.NPC_TALK[id + '_tram_v'] = [['Phu Trạm', 'Đường bộ xa, có ngựa trạm thì nhanh hơn.']];
      WD.folk = [{ body: 'npc/vn_linh', x: SPAWN.x - 120, z: SPAWN.z - 720, face: 0 }];
      // ---- quái ----
      WD.regions = cfg.r.map(([name, x, z, r, mobs, lv, count], k) => ({ id: id + '_r' + k, name, circle: [x * U, z * U, Math.max(r * U, 500)], count: low ? Math.max(1, Math.round(count * 0.7)) : count, mobs, lv,
        test: (px, pz) => ell(px, pz) < 0.98 && height(px, pz) < 6 && waterD(px, pz) > 40 && roadD(px, pz) > 40 && Math.hypot(px - SPAWN.x, pz - SPAWN.z) > 1600 }));
      WD.noX2 = true;
      WD.zones = cfg.zones.map(([name, x, z, r]) => ({ name, x: x * U, z: z * U, r: r * U })).concat([{ name: 'Dịch Trạm', x: SPAWN.x, z: SPAWN.z - 300, r: 900 }, { name: cfg.name, x: C, z: C, r: 30000 }]);
      WD.spawn = SPAWN; WD.entries = { tram: { x: SPAWN.x, z: SPAWN.z } };
      WD.dbg = Object.assign(WD.dbg || {}, { inWater, waterD, roadD, hAt: height, vungLuyen: id, items: SP.items.length, hills: HILLS.length, tm: TM });
      WD.mini = miniMap();
    }
    function miniMap() {
      const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), k = S / W, PAL = cfg.pal;
      const hex = v => '#' + v.toString(16).padStart(6, '0');
      g.fillStyle = hex(PAL.far); g.fillRect(0, 0, S, S);
      const gr = PAL.grass.map(v => Math.round(Math.min(1, v * 0.62) * 255)); g.fillStyle = 'rgb(' + gr + ')'; g.beginPath(); g.ellipse(C * k, C * k, RX * k, RZ * k, 0, 0, 7); g.fill();
      g.fillStyle = '#9a8a52'; for (const f of FIELDS) g.fillRect(f[0] * k, f[1] * k, (f[2] - f[0]) * k, (f[3] - f[1]) * k);
      for (const h of HILLS) { const gg = g.createRadialGradient(h.x * k, h.z * k, 0, h.x * k, h.z * k, h.r * k); gg.addColorStop(0, h.h > 900 ? '#8a8476' : '#5a6a3a'); gg.addColorStop(1, 'rgba(70,90,50,0)'); g.fillStyle = gg; g.beginPath(); g.arc(h.x * k, h.z * k, h.r * k, 0, 7); g.fill(); }
      g.strokeStyle = '#4a7a8a'; g.lineCap = 'round'; for (const rv of WATER.rivers) { g.lineWidth = Math.max(2, rv.w * k); g.beginPath(); rv.p.forEach((p, i) => i ? g.lineTo(p[0] * k, p[1] * k) : g.moveTo(p[0] * k, p[1] * k)); g.stroke(); }
      g.fillStyle = '#4a7a8a'; for (const l of WATER.lakes) { g.beginPath(); g.ellipse(l.x * k, l.z * k, l.rx * k, l.rz * k, 0, 0, 7); g.fill(); }
      g.fillStyle = '#c8b078'; for (const l of WATER.isles) { g.beginPath(); g.ellipse(l.x * k, l.z * k, l.rx * k, l.rz * k, 0, 0, 7); g.fill(); }
      g.strokeStyle = '#c8b080'; g.lineWidth = 2.5; for (const p of ROADS) { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0] * k, q[1] * k) : g.moveTo(q[0] * k, q[1] * k)); g.stroke(); }
      g.strokeStyle = '#6a5034'; g.lineWidth = 4; for (const L of LUY) { g.beginPath(); L.forEach((q, i) => i ? g.lineTo(q[0] * k, q[1] * k) : g.moveTo(q[0] * k, q[1] * k)); g.stroke(); }
      g.fillStyle = '#6a6458'; for (const w of (cfg.karstWalls || []).map(P)) for (const q of w) { g.beginPath(); g.arc(q[0] * k, q[1] * k, 9, 0, 7); g.fill(); }
      g.fillStyle = '#a03a24'; for (const l of LM) if (/den|dien|dinh|cong|doanh|nha_san|leu|tuong/.test(l[0])) g.fillRect(l[1] * k - 5, l[2] * k - 4, 10, 8);
      return c;
    }
    const mobDefs = cfg.mobs();
    HK.MOBDEF = Object.assign(HK.MOBDEF || {}, mobDefs);
    cfg.id = id;
    HK.MAPS[id] = { id, name: cfg.name, chapter: 'Vùng luyện cấp', sub: cfg.sub, desc: cfg.desc, welcome: cfg.name, music: cfg.music,
      W, H, height, build, get tex() { return HK.DTKIT ? HK.DTKIT.TEX.slice() : []; },
      mobs: Object.keys(mobDefs), preload: ['glb/vebinh', 'glb/linhgac'], reviveText: 'Trọng thương! Phu trạm cõng bạn về dịch trạm…',
      update(dt) { const kit = HK.DTKIT; if (kit && kit.U) kit.U.uT.value = HK.now; if (kit && kit.billsUpdate) kit.billsUpdate(dt); if (waterU) { waterU.uT.value = HK.now; waterU.uNight.value = HK.R.night || 0; } for (const a of anim) a.value = HK.now; HK.SP.update(); } };
  }
  for (const id of ORDER) try { makeMap(id, V[id]); } catch (e) { console.warn('vùng luyện cấp', id, e); }
  HK.MAPLV = Object.assign(HK.MAPLV || {}, Object.fromEntries(ORDER.map(id => [id, V[id].lv])));
  HK.VUNGLUYEN = { V, ORDER };

  // ---- gắn vào Bản đồ thế giới (biển tên có sẵn trên tranh) ----
  (function tg(n) {
    const T = HK.THEGIOI; if (!T || !T.PLACES) { if (n < 40) setTimeout(() => tg(n + 1), 250); return; }
    const NAME = { phongchau: 'Phong Châu', tanvien: 'Tản Viên Sơn', tamdao: 'Tam Đảo', tiendu: 'Tiên Du', nhunguyet: 'Như Nguyệt', langchau: 'Lạng Châu' };
    for (const id of ORDER) { const Pl = T.PLACES.find(p => p.t === NAME[id]); if (Pl && (!Pl.id || Pl.id === id)) { Pl.id = id; Pl.desc = V[id].desc + ' Vùng luyện cấp ' + V[id].lv + '–' + (V[id].lv + 10) + '. Đi bằng Phu Trạm Đường Bộ ở các bản đồ.'; } }
  })(0);
  // ======================= MỌI BẢN ĐỒ: QUÁI GẤP ĐÔI, RẢI ĐỀU + PHU TRẠM ĐƯỜNG BỘ =======================
  const SKIP = new Set(['truongthi', 'vuotai', 'dongdoai']);
  function spreadMobs(WD, def) {
    let on = true; try { on = localStorage.getItem('hk.quaix2') !== '0'; } catch (_) { }
    if (!on || WD.noX2 || SKIP.has(def.id) || def.instance || !WD.regions || !WD.regions.length) return;
    const base = WD.regions.filter(r => r.count >= 2 && r.mobs && r.mobs.length && !r.mobs.every(m => HK.MOBDEF[m[0]] && (HK.MOBDEF[m[0]].elite || HK.MOBDEF[m[0]].boss)));
    if (!base.length) return;
    const cen = r => r.rect ? (() => { let x = 0, z = 0; for (const f of r.rect) { x += (f.x0 + f.x1) / 2; z += (f.z0 + f.z1) / 2; } return [x / r.rect.length, z / r.rect.length]; })() : [r.circle[0], r.circle[1]];
    const CEN = base.map(cen), STEP = 500, groups = base.map(() => []);
    const npcs = (WD.npcs || []).filter(n => n.x != null), sp = WD.spawn || { x: -1e9, z: -1e9 };
    const ents = Object.values(WD.entries || {});
    for (let z = STEP / 2; z < WD.H; z += STEP) for (let x = STEP / 2; x < WD.W; x += STEP) {
      if (WD.blocked(x, z)) continue;
      if (Math.hypot(x - sp.x, z - sp.z) < 1300 || ents.some(e => Math.hypot(x - e.x, z - e.z) < 900) || npcs.some(n => Math.hypot(x - n.x, z - n.z) < 750)) continue;
      // không quá xa vùng quái gốc (giữ đúng tầm cấp từng khu): trong 3,2 lần bán kính hoặc 3 200 đv
      let bi = -1, bd = 1e9; CEN.forEach((c, i) => { const d = Math.hypot(x - c[0], z - c[1]); if (d < bd) { bd = d; bi = i; } });
      const r0 = base[bi], lim = Math.max(3200, (r0.circle ? r0.circle[2] : 1200) * 3.2); if (bd > lim) continue;
      groups[bi].push({ x0: x - STEP / 2, x1: x + STEP / 2, z0: z - STEP / 2, z1: z + STEP / 2 });
    }
    let added = 0;
    base.forEach((r, i) => {
      const g = groups[i]; if (g.length < 2) { r.count *= 2; added += r.count / 2; return; }   // không có đất trống quanh đó: nhân đôi tại chỗ
      const nr = Object.assign({}, r, { id: r.id + '_rai', name: r.name, rect: g, circle: undefined, count: r.count,
        test: (x, z) => !WD.blocked(x, z) && !npcs.some(n => Math.hypot(x - n.x, z - n.z) < 650) && Math.hypot(x - sp.x, z - sp.z) > 1200 });
      delete nr.circle; WD.regions.push(nr); added += r.count;
    });
    WD.quaiX2 = { base: base.length, added };
  }
  function addPost(WD, def) {
    if (SKIP.has(def.id) || def.instance || V[def.id] || !WD.spawn || !WD.npcs) return;
    const S = HK.game && HK.game.dbg && HK.game.dbg.save ? HK.game.dbg.save() : null, lv = S && S.lv || 1;
    let to = ORDER[0]; for (const id of ORDER) if (lv >= V[id].lv) to = id;
    const sp = WD.spawn; let p = null;
    for (const [dx, dz] of [[420, -260], [-420, -260], [520, 120], [-520, 120], [300, -520], [-300, -520], [700, -400], [-700, -400]]) {
      const x = sp.x + dx, z = sp.z + dz; if (!WD.blocked(x, z) && !WD.npcs.some(n => Math.hypot(n.x - x, n.z - z) < 200)) { p = { x, z }; break; } }
    if (!p) return;
    const nid = def.id + '_phutram', label = V[to].name;
    WD.npcs.push({ id: nid, name: 'Phu Trạm Đường Bộ', x: p.x, z: p.z, face: 0.2, body: 'glb/vebinh', q: 1,
      travel: { map: to, entry: 'tram', ask: 'Đi ' + label + '?', sub: 'Vùng luyện cấp ' + V[to].lv + '–' + (V[to].lv + 10) + ' hợp với cấp của bạn. Tới nơi có phu trạm đi tiếp các vùng khác.', yes: 'Lên đường',
        lines: [['Phu Trạm Đường Bộ', 'Muốn rèn luyện thêm thì ra ' + label + ', quái ở đó vừa sức với cấp ' + lv + ' của bạn.'], ['Phu Trạm Đường Bộ', 'Sáu vùng luyện cấp nối nhau bằng ngựa trạm: Phong Châu, Tản Viên Sơn, Tam Đảo, Tiên Du, Như Nguyệt, Lạng Châu.']] } });
    HK.NPC_TALK[nid] = [['Phu Trạm Đường Bộ', 'Ngựa trạm sẵn sàng.']];
  }
  (function wrap(n) {
    const WD = HK.world; if (!WD || !WD.load) { if (n < 100) setTimeout(() => wrap(n + 1), 100); return; }
    if (WD.load._vl) return; const l0 = WD.load;
    WD.load = async function (def) {
      const r = await l0.apply(this, arguments);
      try { addPost(WD, def); } catch (e) { console.warn('phu trạm', e); }
      try { spreadMobs(WD, def); } catch (e) { console.warn('quái gấp đôi', e); }
      return r;
    };
    WD.load._vl = true;
  })(0);
})(window.HK);
