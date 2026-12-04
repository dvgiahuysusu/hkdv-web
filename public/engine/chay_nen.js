/* =====================================================================
   bản 358: CHẠY NỀN — game tiếp tục khi chuyển sang tab khác / thu nhỏ cửa sổ
   ---------------------------------------------------------------------
   Trình duyệt dừng hẳn requestAnimationFrame khi tab bị ẩn, nên mọi vòng lặp
   của game (đánh quái, đi đường, nhiệm vụ, hái lượm, mạng…) đứng yên.
   Cách làm: khi tab ẩn, thay requestAnimationFrame bằng hàng đợi được "gõ nhịp"
   bởi một Web Worker (bộ đếm giờ trong Worker không bị trình duyệt dừng),
   20 nhịp mỗi giây; bỏ qua bước vẽ hình (HK.R.render) cho nhẹ máy.
   Quay lại tab: trả về requestAnimationFrame thật, vẽ tiếp bình thường.
   Tắt: localStorage 'hk.chayNen' = '0'.
   Giới hạn: máy ngủ / khoá máy làm trình duyệt ngừng hẳn; trình duyệt có thể
   "đóng băng" tab ẩn khi thiếu bộ nhớ.
   ===================================================================== */
(function (HK) {
  'use strict';
  let off = false; try { off = localStorage.getItem('hk.chayNen') === '0'; } catch (e) { }
  if (off || !window.requestAnimationFrame) return;

  const nRAF = window.requestAnimationFrame.bind(window), nCAF = window.cancelAnimationFrame.bind(window);
  const STEP = 50;            // ms mỗi nhịp logic (vòng chính của game cũng kẹp dt ≤ 50)
  const MAXN = 10;            // tối đa 10 nhịp bù mỗi lần (nếu Worker gõ trễ)
  const BASE = 1e9;           // số hiệu riêng, không trùng số hiệu của trình duyệt
  let bg = false, q = new Map(), seq = BASE, lastT = 0, tickN = 0, worker = null, iv = 0;
  const CB = HK.chayNen = { on: () => bg, ticks: () => tickN };

  function raf(cb) { if (!bg) return nRAF(cb); const id = ++seq; q.set(id, cb); return id; }
  function caf(id) { if (id > BASE) q.delete(id); else nCAF(id); }
  window.requestAnimationFrame = raf; window.cancelAnimationFrame = caf;

  // setInterval của game (hồi nội lực mỗi giây, tự lưu, bảng HUD…): Chrome làm chậm còn 1 lần/phút khi tab ẩn lâu.
  // Ghi lại các nhịp 100 ms – 10 s; khi tab ẩn, nhịp nào trễ quá 1,5 lần thì gọi bù từ Worker.
  const IVS = new Map(), nSI = window.setInterval.bind(window), nCI = window.clearInterval.bind(window);
  window.setInterval = function (f, ms, ...a) {
    if (typeof f !== 'function' || !(ms >= 100 && ms <= 10000)) return nSI(f, ms, ...a);
    const e = { f, ms, a, last: performance.now() }; const run = () => { e.last = performance.now(); return f(...a); };
    e.run = run; const id = nSI(run, ms); IVS.set(id, e); return id;
  };
  window.clearInterval = function (id) { IVS.delete(id); return nCI(id); };
  function catchUp(now) { for (const e of IVS.values()) if (now - e.last >= e.ms * 1.5) { try { e.run(); } catch (er) { console.warn('chạy nền', er); } } }

  function flush() {
    if (!bg) return;
    const now = performance.now(); let el = now - lastT;
    if (el < STEP * 0.6) return;
    let n = Math.max(1, Math.min(MAXN, Math.round(el / STEP))); if (el > STEP * MAXN) el = STEP * MAXN;   // vắng quá lâu: không bù quá 0,5 giây/nhịp
    const st = el / n; lastT = now;
    for (let i = 0; i < n && bg; i++) {
      const cbs = q; q = new Map(); const ts = now - (n - 1 - i) * st;
      for (const cb of cbs.values()) { try { cb(ts); } catch (e) { console.warn('chạy nền', e); } }
    }
    catchUp(performance.now()); tickN++;
  }
  function startTicker() {
    if (worker) { worker.postMessage(STEP); return; }
    if (iv) return;
    try {
      const src = 'let h=0;onmessage=e=>{clearInterval(h);if(e.data>0)h=setInterval(()=>postMessage(0),e.data)}';
      worker = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
      worker.onmessage = flush; worker.postMessage(STEP);
    } catch (e) { worker = null; iv = setInterval(flush, STEP); }   // dự phòng: bộ đếm giờ thường (bị trình duyệt làm chậm còn ~1 lần/giây)
  }
  function stopTicker() { if (worker) worker.postMessage(0); if (iv) { clearInterval(iv); iv = 0; } }

  // không vẽ khi tab ẩn (vẫn cập nhật mọi thứ khác)
  function wrapRender() {
    const R = HK.R; if (!R || !R.render || R._nen) return; R._nen = true;
    const r0 = R.render; R.render = function () { if (bg) return; return r0.apply(this, arguments); };
  }

  function setBg(on) {
    if (on === bg) return;
    if (on) {
      wrapRender(); bg = true; lastT = performance.now(); startTicker();
    } else {
      bg = false; stopTicker();
      const cbs = q; q = new Map(); for (const cb of cbs.values()) nRAF(cb);   // trả các vòng lặp về requestAnimationFrame thật
    }
  }
  document.addEventListener('visibilitychange', () => setBg(document.hidden));
  if (document.hidden) setBg(true);
  // trình duyệt có tạm dừng trang (pagehide/freeze) thì thôi; khi trở lại sẽ tự chạy
  addEventListener('pageshow', () => setBg(document.hidden));
})(window.HK);
