/* =====================================================================
   quai_ngoai_thanh.js — bản 288: QUÁI CHỈ Ở NGOÀI THÀNH / NGOÀI LÀNG
   Chủ dự án: "các quái trong maps đông hơn ở khu vực bên ngoài thành thôi, bên trong nội ô các thành là sẽ không có quái".
   - Nội ô = các khu (WD.zones) là thành, làng, xóm, phố, chợ, bến, đền, chùa, doanh trại phe ta… (theo tên khu),
     cộng thêm danh sách riêng từng bản đồ (THEM). Trại / đồn của giặc (Hắc Vân, sứ quân, quân xâm lược…) không tính.
   - Sau khi bản đồ dựng xong (kể cả vùng "rải" quái gấp đôi của maps/vung_luyen.js): mọi vùng quái không được sinh
     quái trong nội ô (bỏ ô lưới nằm trong nội ô, chặn thêm ở hàm thử chỗ). Số quái giữ nguyên nên ngoài thành đông hơn.
   - Vùng quái của nhiệm vụ có tâm nằm hẳn trong nội ô thì giữ nguyên (không làm hỏng nhiệm vụ).
   - Quái chỉ đi dạo quanh chỗ sinh (≤ 260 đv) nên không lạc vào nội ô; nội ô đã nới thêm 120 đv quanh mép.
   Tắt: localStorage 'hk.quaiThanh' = '0'.
   ===================================================================== */
(function (HK) {
  'use strict';
  if (!HK || HK._quaiThanh) return; HK._quaiThanh = true;
  const off = () => { try { return localStorage.getItem('hk.quaiThanh') === '0'; } catch (_) { return false; } };
  const TOWN = /^(Làng|Xóm|Thôn|Thành|Kinh|Hoàng Thành|Phố|Phường|Chợ|Bến|Đền|Chùa|Miếu|Đình|Văn Miếu|Doanh Trại|Dinh|Phủ|Cung|Điện|Lán Chỉ Huy|Trướng|Đài Chỉ Huy|Xưởng|Trại Lạc Tướng|Trại Ngô|Trại Nghĩa Quân|Hội Quán|Cầu Nhật Bản|Nhà|Sân|Giếng|Cây Đa|Lò|Dịch Trạm|Trạm)/;
  const ENEMY = /Hắc Vân|Sứ Quân|[Gg]iặc|Nam Hán|Tống|Nguyên|Mông|Minh|Xiêm|Thanh Binh|Thổ Phỉ|Cướp|Hải Tặc/;
  // thêm tay theo bản đồ (tên khu): những nơi đông NPC phe ta nhưng tên không theo mẫu trên
  const THEM = {
    vanlang: ['Gò Đền Hùng Vương'],
    melinh: ['Bãi Voi', 'Nương Dâu', 'Ao Làng'],
    datrach: ['Bãi Màn Trò'],
    vankiep: ['Đại Bản Doanh Vạn Kiếp'],
    lamson: ['Lều Ức Trai'],
    bachdang: ['Cầu Phao'],
    hoalu: ['Suối Sào Khê']
  };
  // bỏ hẳn (khu có tên giống nội ô nhưng thực ra là bãi quái)
  const BO = { };
  const towns = WD => {
    const id = WD.map && WD.map.id, add = THEM[id] || [], bo = BO[id] || [];
    return (WD.zones || []).filter(z => z && z.r && z.name && !bo.includes(z.name) && (add.includes(z.name) ||
      (TOWN.test(z.name) && !ENEMY.test(z.name) && (z.r < 5000 || (/^(Thành|Kinh|Hoàng Thành)/.test(z.name) && z.r < 9000)))))
      .map(z => ({ name: z.name, x: z.x, z: z.z, r: z.r * (z.r > 2000 ? 0.98 : 1.0) + 120 }));   // khu nhỏ (bến, đền…) nới thêm một chút
  };
  let T = [], Tmap = null;
  HK.inTown = (x, z) => { for (const t of T) { const dx = x - t.x, dz = z - t.z; if (dx * dx + dz * dz < t.r * t.r) return t; } return null; };
  HK.townList = () => T.slice();
  function apply(WD) {
    T = []; Tmap = WD.map && WD.map.id; if (off() || !WD.regions || !WD.regions.length) return;
    T = towns(WD); if (!T.length) return;
    let cut = 0, keep = 0;
    for (const r of WD.regions) {
      if (!r || r._town) continue; r._town = true;
      // tâm vùng gốc nằm trong nội ô (vd. nhiệm vụ đuổi chuột trong thành): giữ nguyên
      const c = r.rect && r.rect.length ? r.rect.reduce((a, f) => [a[0] + (f.x0 + f.x1) / 2 / r.rect.length, a[1] + (f.z0 + f.z1) / 2 / r.rect.length], [0, 0]) : r.circle ? [r.circle[0], r.circle[1]] : null;
      if (c && !/_rai$/.test(r.id || '') && HK.inTown(c[0], c[1])) { keep++; continue; }
      if (r.rect && r.rect.length > 1) {   // bỏ ô nằm trong nội ô
        const n0 = r.rect.length, L = r.rect.filter(f => !HK.inTown((f.x0 + f.x1) / 2, (f.z0 + f.z1) / 2));
        if (L.length) { r.rect = L; cut += n0 - L.length; }
      }
      const t0 = r.test; r.test = (x, z) => !HK.inTown(x, z) && (t0 ? t0(x, z) : true);
    }
    WD.quaiThanh = { towns: T.map(t => t.name), cut, keep };
  }
  (function wrap(n) {
    const WD = HK.world; if (!WD || !WD.load || !WD.load._vl) { if (n < 200) setTimeout(() => wrap(n + 1), 100); else if (WD && WD.load) hook(WD); return; }
    hook(WD);
  })(0);
  function hook(WD) {
    if (WD.load._qt) return; const l0 = WD.load;
    WD.load = async function () { const r = await l0.apply(this, arguments); try { apply(WD); } catch (e) { console.warn('quái ngoài thành', e); } return r; };
    WD.load._qt = true;
  }
})(window.HK);
