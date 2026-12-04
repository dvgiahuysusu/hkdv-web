/* =====================================================================
   bản 374: MẪU 3D THAY ẢNH CẢNH VẬT (đợt 1 — Làng Văn Lang; chủ dự án làm bằng Tripo 14/11/2026)
   Khoá = khoá ảnh trong spr.json; mọi bản đồ đặt ảnh đó đều hiện mẫu 3D. Tệp: assets/glb3d/<khoá>.wasm
   (bản 375: qa/m3/bake3d.py — giảm lưới theo hình rồi NƯỚNG LẠI ẢNH từ mẫu gốc trên UV mới: nhà 15–24 nghìn tam giác ảnh 2048,
   đồ vật 5–14 nghìn tam giác ảnh 1024; đuôi _b. Bản 374 dùng opt3d.py giữ UV cũ nên ảnh bị kéo xoắn, mờ). Tham số xem engine/canh_3d.js.
   Bản 376: mặc định TẮT (web giữ cảnh 2.5D cũ). Bật thử: localStorage 'hk.canh3d' = '1' (kèm xoay máy quay ở Văn Lang).
   ===================================================================== */
(function (HK) {
  'use strict';
  // bản 376: TẮT MẶC ĐỊNH theo chủ dự án — web giữ cảnh 2.5D cũ, phần 3D làm ở bản Godot. Bật thử: localStorage 'hk.canh3d' = '1'
  let on = false; try { on = localStorage.getItem('hk.canh3d') === '1'; } catch (e) { }
  if (!on || !HK.BC) return;
  const B = 0.55, M = (glb, o) => Object.assign({ glb: 'glb3d/' + glb + '_b' }, o || {}), N = o => Object.assign({ rot: B, k: 1.15 }, o || {});
  Object.assign(HK.BC.MODELS, {
    // nhà
    leu_chua: M('leu_chua', N()),
    leu_tranh: M('leu_chua', N({ k: 1 })),
    nt_dan1: M('nt_dan1', N()),
    nt_dan2: M('nt_dan2', N()),
    nt_thapcanh: M('nt_thapcanh', N({ k: 0.85 })),
    mai_tranh: M('mai_tranh', N()),
    nt_congdong: M('nt_congdong', N()),
    nt_sanlon: M('nt_sanlon', N()),
    nt_cong: M('nt_cong', { rot: 0, rotJit: 0 }),
    cong_nghe: M('cong_nghe', { rot: 0, rotJit: 0 }),
    lau_no: M('lau_no', N({ k: 0.85 })),
    tuong_llq: M('tuong_llq', { rot: 0, rotJit: 0, k: 0.45 }),
    den_ngoc_son: M('den_ngoc_son', { rot: 0.3, rotJit: 0 }),
    // đồ vật
    dong_rom: M('dong_rom', { rotJit: 3.14 }),
    cay_neu: M('cay_neu', { rotJit: 3.14, k: 1.2 }),
    totem2: M('totem2', { rotJit: 0.4 }),
    gia_vk: M('gia_vk', { rot: 0.3 }),
    trong_dong: M('trong_dong', { rotJit: 3.14 }),
    gieng_da: M('gieng_da', { rotJit: 3.14 }),
    thuyen_mai: M('thuyen_mai', { rot: 1.57, k: 1.1 }),
    thuyen_chai: M('thuyen_chai', { rot: 1.57, k: 1.1 }),
    bu_nhin: M('bu_nhin', { rotJit: 0.5 }),
    rao_tre: M('rao_tre', { rot: 1.57, rotJit: 0.1 }),
    rao_go: M('rao_go', { rot: 1.57, rotJit: 0.1 })
  });
  HK.BC.XOAY.add('vanlang');
})(window.HK);
