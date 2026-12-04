/* =====================================================================
   input.js — bàn phím (WASD theo hướng camera), kéo chuột xoay camera,
   chạm để đi / chọn quái, lăn chuột + hai ngón tay để phóng to,
   cần điều khiển ảo cho điện thoại.
   ===================================================================== */
(function (HK) {
  'use strict';
  const IN = HK.input = { keys: new Set(), joy: { on: false, x: 0, y: 0 }, enabled: true };
  const typing = () => { const a = document.activeElement; return a && /INPUT|TEXTAREA|SELECT/.test(a.tagName); };

  IN.init = function (canvas, joyEl) {
    addEventListener('keydown', e => {
      if (typing() || !IN.enabled) return;
      const k = e.code;
      if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(k)) { IN.keys.add(k); e.preventDefault(); }
      if (k === 'Space' || k === 'Tab') e.preventDefault();
      if (!e.repeat) HK.emit('key', k, e);
    });
    addEventListener('keyup', e => IN.keys.delete(e.code));
    addEventListener('blur', () => IN.keys.clear());

    // kéo = xoay camera, chạm nhẹ = đi tới / chọn mục tiêu
    let drag = null; const P = new Map(); let pinch = false, d0 = 0;
    const pdist = () => { const a = [...P.values()]; return Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y); };
    canvas.addEventListener('pointerdown', e => {
      P.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (P.size === 2) { pinch = true; d0 = pdist(); drag = null; return; }
      drag = { x: e.clientX, y: e.clientY, moved: false, btn: e.button }; try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
    });
    canvas.addEventListener('pointermove', e => {
      if (P.has(e.pointerId)) P.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch && P.size >= 2) { const d = pdist(); if (d0 > 10 && d > 10) HK.cam.dist = HK.clamp(HK.cam.dist * d0 / d, HK.cam.min, HK.cam.max); d0 = d; return; }
      if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) > 7) drag.moved = true;
      if (drag.moved && !HK.cam.fixed) { HK.cam.yaw -= dx * 0.0062; HK.cam.pitch = HK.clamp(HK.cam.pitch + dy * 0.004, 0.12, 1.32); drag.x = e.clientX; drag.y = e.clientY; }
    });
    const up = e => {
      P.delete(e.pointerId);
      if (pinch) { if (P.size === 0) pinch = false; drag = null; return; }
      if (drag && !drag.moved && IN.enabled) HK.emit(drag.btn === 2 ? 'rtap' : 'tap', e.clientX, e.clientY);
      drag = null;
    };
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('wheel', e => { e.preventDefault(); HK.cam.dist = HK.clamp(HK.cam.dist * (e.deltaY > 0 ? 1.1 : 0.9), HK.cam.min, HK.cam.max); }, { passive: false });
    canvas.addEventListener('contextmenu', e => e.preventDefault());

    // cần điều khiển ảo
    if (joyEl) {
      const knob = joyEl.querySelector('i'); let pid = null;
      const upd = e => {
        const r = joyEl.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, Rr = r.width * 0.36;
        let dx = e.clientX - cx, dy = e.clientY - cy; const d = Math.hypot(dx, dy); if (d > Rr) { dx *= Rr / d; dy *= Rr / d; }
        IN.joy.x = dx / Rr; IN.joy.y = dy / Rr; IN.joy.on = Math.hypot(IN.joy.x, IN.joy.y) > 0.18;
        const sc = r.width / (joyEl.offsetWidth || r.width); knob.style.transform = 'translate(' + (dx / sc) + 'px,' + (dy / sc) + 'px)';
      };
      joyEl.addEventListener('pointerdown', e => { pid = e.pointerId; try { joyEl.setPointerCapture(pid); } catch (_) {} upd(e); });
      joyEl.addEventListener('pointermove', e => { if (e.pointerId === pid) upd(e); });
      const end = e => { if (e.pointerId !== pid) return; pid = null; IN.joy.on = false; IN.joy.x = IN.joy.y = 0; knob.style.transform = ''; };
      joyEl.addEventListener('pointerup', end); joyEl.addEventListener('pointercancel', end);
    }
  };

  // hướng đi theo phím / cần điều khiển, quy về mặt đất theo góc camera
  IN.dir = function () {
    const K = IN.keys;
    let f = (K.has('KeyW') || K.has('ArrowUp') ? 1 : 0) - (K.has('KeyS') || K.has('ArrowDown') ? 1 : 0);
    let r = (K.has('KeyD') || K.has('ArrowRight') ? 1 : 0) - (K.has('KeyA') || K.has('ArrowLeft') ? 1 : 0);
    if (IN.joy.on) { f = -IN.joy.y; r = IN.joy.x; }
    if (!f && !r) return null;
    const y = HK.cam.yaw, fx = -Math.sin(y), fz = -Math.cos(y), rx = Math.cos(y), rz = -Math.sin(y);
    const x = fx * f + rx * r, z = fz * f + rz * r, n = Math.hypot(x, z) || 1;
    return { x: x / n, z: z / n };
  };
})(window.HK);
