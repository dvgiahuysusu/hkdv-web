/* =====================================================================
   npc_glb.js — TOÀN BỘ NPC + DÂN THƯỜNG DÙNG MẪU .glb DỰNG BẰNG TRIPO (bỏ hẳn mẫu NPC VLTK2)
   - 57 tệp assets/glb/<tên>.wasm (đợt 5: thay 6 mẫu bằng bản gốc, bỏ kydo + tuongdo, thêm tuongtre + thuongnhat; bản 64 thêm 20 mẫu quan, tướng, sư, thầy thuốc, nho sinh; bỏ hẳn biến thể đổi màu áo '~'); NPC trùng tệp thì đổi màu áo bằng biến thể 'glb/<tên>~<mã>' (xem engine/glb.js)
   - Đồng bộ độ sáng: HK.GLB.light — đo trong game (ánh sáng bản đồ) cho mẫu .glb nhận sáng như mẫu nhân vật VLTK2
     (sáng khi chiếu / sáng ảnh áo ≈ 0,79), trước đó mẫu .glb sáng hơn ~25% nên trông chói, bệch
   - Không sửa maps/coloa.js: bọc HK.MAPS.<bản đồ>.build, đổi body theo id NPC, còn dân thường đổi theo loại mẫu cũ (xoay vòng màu)
   ===================================================================== */
(function (HK) {
  'use strict';
  const GLB = HK.GLB; if (!GLB) return;
  // chiều cao trong game (tính cả mũ, mão, cờ) — NPC VLTK2 nam ~200, nhân vật chính ~199
  Object.assign(GLB.cfg, {
    'glb/cotam': { h: 175 }, 'glb/mynuong': { h: 177 }, 'glb/haisen': { h: 172 }, 'glb/lacnu': { h: 172 }, 'glb/banhoa': { h: 174 }, 'glb/quanho': { h: 175 }, 'glb/mychau': { h: 177 },
    'glb/banuoc': { h: 168 }, 'glb/tuongvoi': { h: 420 }, 'glb/vuahung': { h: 204 }, 'glb/lytruong': { h: 192 }, 'glb/thaydo': { h: 186 }, 'glb/onglai': { h: 190 },
    'glb/thachsanh': { h: 194 }, 'glb/anduong': { h: 204 }, 'glb/caolo': { h: 200 }, 'glb/linhgac': { h: 196 },
    // đợt 3 (20 mẫu): đã đứng sẵn dáng tự nhiên, cầm đồ nghề; mẫu chỉ làm dân thường dùng ảnh áo 1024
    'glb/nongphu': { h: 188 }, 'glb/tuongngua': { h: 340 }, 'glb/gainon': { h: 178 }, 'glb/quanvan': { h: 196 }, 'glb/hoctro': { h: 190 }, 'glb/nubinh': { h: 200 },
    'glb/vosinh': { h: 194 }, 'glb/cugia': { h: 188 }, 'glb/laonong': { h: 184 }, 'glb/bacu': { h: 165 }, 'glb/muaroi': { h: 236 }, 'glb/thoren': { h: 194 },
    'glb/ganhhang': { h: 182 }, 'glb/lactuong': { h: 222 }, 'glb/gaisen': { h: 172 }, 'glb/xathu': { h: 206 }, 'glb/vebinh': { h: 214 }, 'glb/mucdong': { h: 232 },
    'glb/thaycung': { h: 212 }, 'glb/thusinh': { h: 190 },
    // biến thể cần chiều cao riêng
    'glb/onglai~h130': { h: 166 }, 'glb/onglai~h300': { h: 166 }   // chú bé mục đồng
  });
  Object.assign(GLB.light, {
    'glb/cotam': 0.64, 'glb/mynuong': 0.6, 'glb/haisen': 0.54, 'glb/lacnu': 0.565, 'glb/banhoa': 0.59, 'glb/quanho': 0.63, 'glb/mychau': 0.62, 'glb/banuoc': 0.59,
    'glb/tuongvoi': 0.5, 'glb/vuahung': 0.57, 'glb/lytruong': 0.64, 'glb/thaydo': 0.64, 'glb/onglai': 0.51, 'glb/thachsanh': 0.58, 'glb/anduong': 0.57, 'glb/caolo': 0.565, 'glb/linhgac': 0.58,
    'glb/nongphu': 0.557, 'glb/tuongngua': 0.529, 'glb/gainon': 0.53, 'glb/quanvan': 0.596, 'glb/hoctro': 0.608, 'glb/nubinh': 0.58, 'glb/vosinh': 0.594, 'glb/cugia': 0.584, 'glb/laonong': 0.54,
    'glb/bacu': 0.578, 'glb/muaroi': 0.546, 'glb/thoren': 0.566, 'glb/ganhhang': 0.522, 'glb/lactuong': 0.608, 'glb/gaisen': 0.565, 'glb/xathu': 0.58, 'glb/vebinh': 0.626, 'glb/mucdong': 0.503,
    'glb/thaycung': 0.559, 'glb/thusinh': 0.611
  });
  // NPC có tên: id → body
  const BY_ID = {
    vanlang: {
      gialang: 'glb/cugia', vosu: 'glb/vosinh', lactuong: 'glb/lactuong', mucdong: 'glb/mucdong', tuongngua: 'glb/tuongngua', cuoi: 'glb/nongphu',
      banuoc: 'glb/banuoc', onglai: 'glb/onglai', thaydo: 'glb/thaydo', vuahung: 'glb/vuahung', lytruong: 'glb/lytruong', tuongvoi: 'glb/tuongvoi', thachsanh: 'glb/thachsanh'
    },
    coloa: {
      lainuoc: 'glb/onglai~h170', linhgac: 'glb/linhgac', caolo: 'glb/caolo', anduong: 'glb/anduong', thoren: 'glb/thoren', bahang: 'glb/bacu',
      thuybinh: 'glb/vebinh', laonong: 'glb/laonong', cutu: 'glb/thaycung', coikho: 'glb/xathu'
    }
  };
  // dân thường theo từng bản đồ (đúng thứ tự xuất hiện trong WD.folk), hết danh sách thì xoay vòng; không có thì dùng BY_BODY
  const BY_MAP = {
    vanlang: {
      'npc/vn_dongson_nu': ['glb/gainon', 'glb/ganhhang', 'glb/cotam~h150'], 'npc/vn_dongson_nam': ['glb/muaroi', 'glb/thusinh'], 'npc/vn_aulac_nam': ['glb/hoctro'],
      'npc/vn_nonla': ['glb/nongphu~h200'], 'npc/vn_linh': ['glb/linhgac~h200', 'glb/vebinh', 'glb/nubinh', 'glb/linhgac'], 'npc/vn_lacnu': ['glb/gaisen']
    },
    coloa: {
      'npc/vn_linh': ['glb/linhgac~h200', 'glb/vebinh', 'glb/xathu~h200', 'glb/linhgac', 'glb/nubinh', 'glb/vebinh~h120', 'glb/xathu', 'glb/linhgac~h120', 'glb/vebinh~h200'],
      'npc/vn_dongson_nu': ['glb/ganhhang', 'glb/gainon'], 'npc/vn_dongson_nam': ['glb/thoren~h200', 'glb/quanvan'], 'npc/vn_aulac_nam': ['glb/muaroi'],
      'npc/vn_nonla': ['glb/nongphu~h120'], 'npc/vn_lacnu': ['glb/haisen~h180'], 'npc/vn_cuoitrau': ['glb/mucdong'], 'npc/vn_tuongngua': ['glb/tuongngua']
    }
  };
  // dân thường / NPC còn lại: theo loại mẫu cũ, xoay vòng các màu
  const BY_BODY = {
    'npc/vn_linh': ['glb/linhgac~h200', 'glb/linhgac', 'glb/linhgac~h120', 'glb/linhgac~h270s0.8', 'glb/linhgac~h30', 'glb/linhgac~h170'],
    'npc/vn_dongson_nu': ['glb/lacnu~h200', 'glb/quanho~h200', 'glb/cotam~h150', 'glb/banhoa~h120', 'glb/quanho~h120', 'glb/mynuong~h220'],
    'npc/vn_dongson_nam': ['glb/onglai~h270', 'glb/lytruong~h120', 'glb/thachsanh~h200', 'glb/lytruong~h270'],
    'npc/vn_aulac_nam': ['glb/thachsanh~h300', 'glb/thachsanh~h270'],
    'npc/vn_nonla': ['glb/onglai~h200', 'glb/onglai~h120'],
    'npc/vn_lacnu': ['glb/haisen~h180', 'glb/lacnu~h300'],
    'npc/vn_cuoitrau': ['glb/onglai~h300'], 'npc/vn_tuongngua': ['glb/caolo~h270'], 'npc/vn_tuongvoi': ['glb/tuongvoi'],
    'npc/vn_gialang': ['glb/thaydo~t30:0.7'], 'npc/vn_banuoc': ['glb/banuoc~h120'], 'npc/vn_vosu': ['glb/thachsanh~h215s1.1v0.9'],
    'npc/vn_lactuong': ['glb/caolo~h200'], 'npc/vn_vuahung': ['glb/vuahung'], 'npc/vn_lytruong': ['glb/lytruong'], 'npc/vn_thaydo': ['glb/thaydo']
  };
  const NAME = {};
  // dự trữ cho bản đồ Lĩnh Nam (thời Hai Bà Trưng) — đã có tệp, chiều cao, độ sáng; đổi màu bằng '~h…'
  const LINHNAM = { nu_tuong: ['glb/nubinh', 'glb/tuongvoi', 'glb/mynuong~h220'], tuong_linh: ['glb/vebinh', 'glb/xathu', 'glb/lactuong', 'glb/tuongngua', 'glb/caolo'],
    quan_lai: ['glb/quanvan', 'glb/thusinh', 'glb/hoctro', 'glb/lytruong'], dan: ['glb/nongphu', 'glb/gainon', 'glb/ganhhang', 'glb/gaisen', 'glb/muaroi', 'glb/bacu', 'glb/laonong', 'glb/mucdong'], thay: ['glb/thaycung', 'glb/cugia'] };
  const fallback = b => (BY_BODY[b] || [])[0] || b;
  function apply(id, WD) {
    const cnt = {}, MB = BY_MAP[id] || {}, pick = b => { const L = MB[b] || BY_BODY[b]; if (!L) return b; const i = cnt[b] = (cnt[b] || 0); cnt[b]++; return L[i % L.length]; };
    const ids = BY_ID[id] || {};
    for (const n of WD.npcs || []) {
      if (ids[n.id]) n.body = ids[n.id]; else if (/^npc\/vn_/.test(n.body)) n.body = pick(n.body);
      if (NAME[n.id]) n.name = NAME[n.id];
    }
    for (const f of WD.folk || []) if (/^npc\/vn_/.test(f.body)) f.body = pick(f.body);
  }
  for (const id of ['vanlang', 'coloa']) {
    const M = HK.MAPS && HK.MAPS[id]; if (!M || M._npcGlb) continue;
    M._npcGlb = true; const b0 = M.build;
    if (M.preload) M.preload = [...new Set(M.preload.map(b => ((BY_MAP[id] || {})[b] || [])[0] || fallback(b)))];
    M.build = async function (WD) { const r = await b0.apply(this, arguments); try { apply(id, WD); } catch (e) { console.warn('npc_glb', e); } return r; };
  }
  HK.NPC_GLB = { BY_ID, BY_MAP, BY_BODY, LINHNAM };

  // ======================= ĐỢT 4 (bản 64): 20 MẪU MỚI + BỎ HẲN NPC ĐỔI MÀU ÁO =======================
  // Người dùng thấy nhiều NPC đổi màu áo bằng shader ('glb/<tệp>~<mã>') bị lem màu, mặt nhoè → bỏ hẳn kiểu đổi màu:
  // mọi body có '~' được thay bằng một mẫu THẬT cùng vai (lính, tướng, quan, sư, dân…), không nhuộm lại ảnh áo.
  // NPC có tên quan trọng (vua, tướng, sư, thầy thuốc…) nhận mẫu riêng trong 20 mẫu mới theo id (ID4).
  Object.assign(GLB.cfg, {
    'glb/quanlam': { h: 202 }, 'glb/quanhot': { h: 202 }, 'glb/thaitu': { h: 198 }, 'glb/quanquat': { h: 202 }, 'glb/thuongthu': { h: 204 },
    'glb/quanluc': { h: 202 }, 'glb/thaythuoc': { h: 194 }, 'glb/quantim': { h: 202 }, 'glb/kybach': { h: 345 }, 'glb/daituong': { h: 204 },
    'glb/laosi': { h: 194 }, 'glb/daosi': { h: 194 }, 'glb/sinhdo': { h: 188 }, 'glb/thaisu': { h: 204 },
    'glb/tuongco': { h: 240 }, 'glb/quanhot2': { h: 202 }, 'glb/thiensu': { h: 196 }, 'glb/suco': { h: 208 }
  });
  Object.assign(GLB.light, {
    'glb/quanlam': 0.58, 'glb/quanhot': 0.6, 'glb/thaitu': 0.58, 'glb/quanquat': 0.6, 'glb/thuongthu': 0.58, 'glb/quanluc': 0.6, 'glb/thaythuoc': 0.56,
    'glb/quantim': 0.6, 'glb/kybach': 0.54, 'glb/daituong': 0.58, 'glb/laosi': 0.58, 'glb/daosi': 0.58, 'glb/sinhdo': 0.6,
    'glb/thaisu': 0.56, 'glb/tuongco': 0.58, 'glb/quanhot2': 0.58, 'glb/thiensu': 0.58, 'glb/suco': 0.58
  });
  // NPC có tên → mẫu mới (id duy nhất trong game)
  const ID4 = {
    // Bạch Đằng
    ngoquyen: 'glb/kybach', photuongbd: 'glb/tuongtre', onglaonuoc: 'glb/thiensu', thaycungbd: 'glb/daosi',
    // Đa Trạch
    trieuqp: 'glb/daituong', photuong: 'glb/tuongco', thaycungdt: 'glb/daosi',
    // Hoa Lư
    dinhvuong: 'glb/kybach', dinhvuong2: 'glb/kybach', letuong: 'glb/daituong', suco: 'glb/suco', thaylanghl: 'glb/thaythuoc', mucdong6: 'glb/mucdong',
    // Thăng Long
    lytuong: 'glb/daituong', lytuongnn: 'glb/daituong', quanvantl: 'glb/thuongthu', suquantl: 'glb/laosi', sutrutri: 'glb/suco', hoctrotl: 'glb/sinhdo',
    // Trường Thi
    quantruong: 'glb/thaisu', ttsitu: 'glb/sinhdo',
    // Vạn Kiếp
    trantuong: 'glb/kybach', trantuong2: 'glb/kybach', nhanhue: 'glb/tuongngua', diensuy: 'glb/tuongtre', hoaivan: 'glb/tuongco', bolao: 'glb/laosi',
    thaythuoc8: 'glb/thaythuoc', thuytuong: 'glb/caolo',
    // Lam Sơn
    levuong: 'glb/kybach', levuongcl: 'glb/kybach', levuong2: 'glb/kybach', levuongtl: 'glb/kybach', letuongls: 'glb/tuongtre', uctrai: 'glb/quanlam', bolaotd: 'glb/laosi', thaythuocls: 'glb/thaythuoc',
    // Vượt ải, Đông Đoài
    sugia: 'glb/thiensu', vaexit: 'glb/thiensu', dd_chuhoi: 'glb/kybach',
    // Hội An — Thương Nhân Phố Nhật: lãng khách áo lam sóng biển, khăn mặt trời đỏ, kiếm cong, gùi tre
    thuongnhat: 'glb/thuongnhat'
  };
  // mẫu thay cho biến thể đổi màu, theo tệp gốc (chọn cố định theo mã biến thể để dân thường vẫn khác nhau)
  const LINH = ['linhgac', 'vebinh', 'xathu', 'nubinh'], TUONG = ['tuongtre', 'daituong', 'tuongco', 'lactuong', 'caolo'], KY = ['kybach', 'tuongngua'],
    QUAN = ['quanlam', 'quanhot', 'quanhot2', 'quanquat', 'quanluc', 'quantim', 'thuongthu', 'thaisu', 'thaitu', 'quanvan'], NHO = ['sinhdo', 'thusinh', 'hoctro'],
    GIA = ['laosi', 'thaythuoc', 'cugia'], SU = ['daosi', 'thiensu', 'suco', 'thaycung'], NONG = ['laonong', 'nongphu', 'thiensu'], DO = ['onglai', 'nongphu', 'laonong'],
    TRAI = ['nongphu', 'thoren', 'thachsanh', 'vosinh'], GAI = ['gainon', 'ganhhang', 'gaisen', 'cotam', 'haisen', 'quanho', 'lacnu'], BA = ['bacu', 'banuoc', 'banhoa'];
  const POOL = { linhgac: LINH, vebinh: LINH, xathu: LINH, nubinh: LINH, lactuong: TUONG, caolo: TUONG, tuongngua: KY, quanvan: QUAN, lytruong: QUAN,
    thaydo: ['laosi', 'thaydo'], thusinh: NHO, hoctro: NHO, cugia: GIA, thaycung: SU, laonong: NONG, onglai: DO, nongphu: TRAI, thoren: TRAI, thachsanh: TRAI,
    vosinh: TRAI, muaroi: ['muaroi'], gaisen: GAI, gainon: GAI, ganhhang: GAI, cotam: GAI, haisen: GAI, quanho: GAI, lacnu: GAI, mynuong: GAI, mychau: GAI,
    bacu: BA, banuoc: BA, banhoa: BA, tuongvoi: ['tuongvoi'], mucdong: ['mucdong'], vuahung: ['vuahung'], anduong: ['anduong'] };
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const fix = {};
  GLB.resolve = function (key) {
    if (typeof key !== 'string' || key.indexOf('~') < 0 || !/^glb\//.test(key) || HK.NPC_GLB.doiMau) return key;   // doiMau = true: dùng lại kiểu đổi màu áo (bản 161)
    if (fix[key]) return fix[key];
    const f = key.slice(4).split('~')[0], L = POOL[f];
    return fix[key] = 'glb/' + (L ? L[hash(key) % L.length] : f);
  };
  if (!GLB._r4) {
    GLB._r4 = true;
    const a0 = GLB.actor, l0 = GLB.load;
    GLB.actor = (key, o) => a0(GLB.resolve(key), o);
    GLB.load = key => l0(GLB.resolve(key));
  }
  // sau khi dựng bản đồ: NPC có tên theo ID4; quan văn / nho sinh làm cảnh (mẫu gốc, không tên) xoay vòng các mẫu mới
  const ROT4 = { quanvan: QUAN, thusinh: NHO };
  function apply4(WD) {
    const cnt = {};
    const rot = b => { if (typeof b !== 'string') return b; const f = b.slice(4).split('~')[0], L = ROT4[f]; if (!L || !/^glb\//.test(b)) return GLB.resolve(b); const i = cnt[f] = (cnt[f] || 0); cnt[f]++; return 'glb/' + L[i % L.length]; };
    for (const n of WD.npcs || []) { if (ID4[n.id]) n.body = ID4[n.id]; else if (n.body && !n.id) n.body = rot(n.body); else n.body = GLB.resolve(n.body); }
    for (const f of WD.folk || []) f.body = rot(f.body);
  }
  const W = HK.world;
  if (W && !W._npc4) {
    W._npc4 = true; const L0 = W.load;
    W.load = function (def) {
      if (def && !def._npc4 && typeof def.build === 'function') {
        def._npc4 = true; const b0 = def.build;
        def.build = async function (WD) { const r = await b0.apply(this, arguments); try { apply4(WD); } catch (e) { console.warn('npc_glb 4', e); } return r; };
        if (Array.isArray(def.preload)) def.preload = [...new Set(def.preload.map(b => GLB.resolve(b)))];
      }
      return L0.apply(this, arguments);
    };
  }
  // ======================= ĐỢT 5: 8 MẪU GỐC NGƯỜI DÙNG GỬI LẠI =======================
  // Thay đúng tên tệp (mẫu gốc, mặt gốc — bỏ các mặt ghép trước đây): daituong (tướng trung niên áo choàng đỏ), kybach (tướng mũ trụ
  // cưỡi ngựa đen), lactuong, muaroi, mucdong, ganhhang. Bỏ hẳn kydo, tuongdo (hai mẫu bị ghép chung một mặt trẻ, trông như một
  // người đổi màu áo). Thêm tuongtre (tướng trẻ cầm giáo tre, áo choàng đỏ) và thuongnhat (lãng khách phố Nhật, Hội An).
  Object.assign(GLB.cfg, { 'glb/daituong': { h: 202 }, 'glb/kybach': { h: 338 }, 'glb/mucdong': { h: 215 }, 'glb/tuongtre': { h: 206 }, 'glb/thuongnhat': { h: 196 } });
  Object.assign(GLB.light, { 'glb/daituong': 0.56, 'glb/kybach': 0.5, 'glb/mucdong': 0.47, 'glb/lactuong': 0.59, 'glb/tuongtre': 0.57, 'glb/thuongnhat': 0.58 });
  // bản 363 (13/11/2026): mẫu Tripo chủ dự án gửi — Sơn Tinh, Thủy Tinh, Thánh Gióng cưỡi ngựa, ba trẻ mục đồng, đe rèn, áo giáp Gióng.
  // Bản đủ (lưới gốc ~97 nghìn tam giác, ảnh 4096): sontinh, thuytinh, thanhgiong, mucdong_a (Gióng lúc nhỏ — có hội thoại cận mặt).
  // Bản nhẹ (~32–40 nghìn tam giác, ảnh 2048): mucdong_a_n / mucdong_b / mucdong_nu (trẻ trong lồng, đàn con hồi kết), deren, aogiap_giong.
  Object.assign(GLB.cfg, { 'glb/sontinh': { h: 216 }, 'glb/thuytinh': { h: 216 }, 'glb/thanhgiong': { h: 350 }, 'glb/mucdong_a': { h: 128 }, 'glb/mucdong_a_n': { h: 124 },
    'glb/mucdong_b': { h: 126 }, 'glb/mucdong_nu': { h: 120 }, 'glb/deren': { h: 70 }, 'glb/aogiap_giong': { h: 160 } });
  Object.assign(GLB.light, { 'glb/sontinh': 0.56, 'glb/thuytinh': 0.56, 'glb/thanhgiong': 0.56, 'glb/mucdong_a': 0.56, 'glb/mucdong_a_n': 0.56, 'glb/mucdong_b': 0.56,
    'glb/mucdong_nu': 0.56, 'glb/deren': 0.56, 'glb/aogiap_giong': 0.56 });
  HK.NPC_GLB.ID4 = ID4; HK.NPC_GLB.POOL = POOL;
  HK.NPC_GLB.doiMau = false;   // false: bỏ hẳn NPC đổi màu áo (yêu cầu bản 64); đặt true để dùng lại biến thể '~' đổi màu
})(window.HK);
