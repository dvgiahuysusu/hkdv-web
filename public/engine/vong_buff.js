/* =====================================================================
   vong_buff.js — VÒNG BUFF NẰM ĐÚNG CHÂN NHÂN VẬT
   Yêu cầu chủ dự án: "các skill buff bị thấp quá không nằm ngay chân nhân vật".
   Nguyên nhân: hiệu ứng .3e gốc có độ lệch vị trí (el.pos) và phần cắt ảnh (box) riêng của từng lớp;
   khi gắn bám người (VL.on … follow), các lệch đó đẩy vòng sáng dưới đất về phía máy quay → trông tụt khỏi chân.
   Cách sửa (không đụng engine/vl2.js): bọc VL.play để biết các hiệu ứng đang chạy, bọc VL.update để SAU khi
   vl2 đặt vị trí từng lớp trong khung hình thì với hiệu ứng bám người (f.follow):
     • mọi lớp hình khối (vòng nằm, vòng trụ, quầng bán cầu, lưới) dời để tâm hình nằm đúng dưới chân;
     • lớp nằm trên mặt đất (vòng nằm, vòng trụ) không chìm dưới đất.
   Ảnh luôn quay về máy quay (Sprite) giữ nguyên. Chiêu ném ra / nổ tại chỗ (không follow) giữ nguyên.
   Gỡ: HK.VL.buffFixOff = true.
   ===================================================================== */
(function (HK) {
  'use strict';
  const VL = HK && HK.VL; if (!VL || VL._buffFix || !VL.play || !VL.update) return;
  VL._buffFix = true;
  const L = [], v = new THREE.Vector3();
  const p0 = VL.play;
  VL.play = function () { const f = p0.apply(this, arguments); if (f && f.g && f.parts) L.push(f); return f; };
  const u0 = VL.update;
  VL.update = function () {
    const r = u0.apply(this, arguments);
    for (let i = L.length - 1; i >= 0; i--) {
      const f = L[i];
      if (!f.g.parent) { L.splice(i, 1); continue; }   // hiệu ứng đã tắt
      if (!f.follow || VL.buffFixOff) continue;
      for (const p of f.parts) {
        const o = p.obj; if (!o || !o.visible || p.kind === 5 || o.isSprite || !o.geometry) continue;
        const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); if (!g.boundingSphere) continue;
        const c = g.boundingSphere.center;
        v.set(c.x * o.scale.x, c.y * o.scale.y, c.z * o.scale.z).applyEuler(o.rotation);
        o.position.x = -v.x; o.position.z = -v.z;
        if ((p.kind === 1 || p.kind === 4) && o.position.y + v.y < 1) o.position.y = 1 - v.y;
      }
    }
    return r;
  };
})(window.HK);
