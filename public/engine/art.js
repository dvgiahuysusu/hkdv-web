/* =====================================================================
   art.js — hình vẽ tự tạo bằng code (không dùng ảnh ngoài):
   • mặt trống đồng Đông Sơn (ngôi sao 14 cánh, chim Lạc, vòng tròn tiếp tuyến, răng lược)
   • biểu tượng chiêu thức, ảnh hạt sáng, ảnh cờ
   ===================================================================== */
(function (HK) {
  'use strict';
  const TAU = Math.PI * 2;
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h || w; return c; };

  // ---- chim Lạc cách điệu: mỏ dài, mào, cánh dang, đuôi xòe (hướng +x) ----
  function bird(g, L) {
    g.beginPath();
    g.moveTo(L * 0.62, 0);                       // mũi mỏ
    g.lineTo(L * 0.22, -L * 0.035);
    g.quadraticCurveTo(L * 0.16, -L * 0.11, L * 0.08, -L * 0.07);   // đầu + mào
    g.lineTo(L * 0.14, -L * 0.16); g.lineTo(L * 0.03, -L * 0.075);
    g.lineTo(-L * 0.05, -L * 0.055);
    g.lineTo(-L * 0.12, -L * 0.33); g.lineTo(-L * 0.2, -L * 0.3); g.lineTo(-L * 0.17, -L * 0.05);   // cánh trên
    g.lineTo(-L * 0.36, -L * 0.1); g.lineTo(-L * 0.46, -L * 0.03); g.lineTo(-L * 0.38, 0.0); g.lineTo(-L * 0.46, L * 0.05); g.lineTo(-L * 0.35, L * 0.07);   // đuôi
    g.lineTo(-L * 0.17, L * 0.05);
    g.lineTo(-L * 0.2, L * 0.28); g.lineTo(-L * 0.12, L * 0.3); g.lineTo(-L * 0.04, L * 0.055);   // cánh dưới
    g.lineTo(L * 0.22, L * 0.035); g.closePath(); g.fill();
  }

  // mặt trống: ink = màu nét, bg = nền (null = trong suốt, dùng làm mặt nạ cho hiệu ứng)
  HK.drawDrum = function (g, S, ink, bg, opt) {
    opt = opt || {};
    const c = S / 2, R = S / 2 * 0.98;
    g.save(); g.translate(c, c);
    if (bg) { const gr = g.createRadialGradient(0, 0, R * 0.1, 0, 0, R); gr.addColorStop(0, bg[0]); gr.addColorStop(1, bg[1]); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill(); }
    g.strokeStyle = g.fillStyle = ink; g.lineCap = 'round';
    const ring = r => { g.beginPath(); g.arc(0, 0, r * R, 0, TAU); g.stroke(); };
    const lw = Math.max(1, S / 300);
    g.lineWidth = lw;
    // ngôi sao 14 cánh, giữa các cánh là hoa văn lông công (vạch xiên)
    const N = 14, r0 = 0.19;
    g.beginPath(); g.arc(0, 0, R * 0.035, 0, TAU); g.fill();
    for (let i = 0; i < N; i++) {
      const a = i / N * TAU, w = TAU / N * 0.2;
      g.beginPath(); g.moveTo(Math.cos(a - w) * R * 0.035, Math.sin(a - w) * R * 0.035); g.lineTo(Math.cos(a) * R * r0, Math.sin(a) * R * r0); g.lineTo(Math.cos(a + w) * R * 0.035, Math.sin(a + w) * R * 0.035); g.fill();
      if (!opt.simple) { const am = a + TAU / N / 2; for (let k = 0; k < 3; k++) { const rr = R * (0.07 + k * 0.035); g.beginPath(); g.moveTo(Math.cos(am - 0.13) * rr, Math.sin(am - 0.13) * rr); g.lineTo(Math.cos(am) * (rr + R * 0.02), Math.sin(am) * (rr + R * 0.02)); g.lineTo(Math.cos(am + 0.13) * rr, Math.sin(am + 0.13) * rr); g.stroke(); } }
    }
    // các vành hoa văn
    const ladder = (a, b, n) => { ring(a); ring(b); g.beginPath(); for (let i = 0; i < n; i++) { const t = i / n * TAU; g.moveTo(Math.cos(t) * a * R, Math.sin(t) * a * R); g.lineTo(Math.cos(t) * b * R, Math.sin(t) * b * R); } g.stroke(); };
    const tangent = (a, b, n) => {   // vòng tròn có chấm, nối nhau bằng đường tiếp tuyến
      ring(a); ring(b); const m = (a + b) / 2 * R, rr = (b - a) * R * 0.34;
      for (let i = 0; i < n; i++) { const t = i / n * TAU, x = Math.cos(t) * m, y = Math.sin(t) * m; g.beginPath(); g.arc(x, y, rr, 0, TAU); g.stroke(); g.beginPath(); g.arc(x, y, rr * 0.3, 0, TAU); g.fill(); }
      g.beginPath(); for (let i = 0; i < n; i++) { const t0 = i / n * TAU, t1 = (i + 1) / n * TAU; g.moveTo(Math.cos(t0) * m + Math.cos(t0 - 1.2) * rr, Math.sin(t0) * m + Math.sin(t0 - 1.2) * rr); g.lineTo(Math.cos(t1) * m + Math.cos(t1 + 1.9) * rr, Math.sin(t1) * m + Math.sin(t1 + 1.9) * rr); } g.stroke();
    };
    const zigzag = (a, b, n) => { ring(a); ring(b); g.beginPath(); for (let i = 0; i <= n; i++) { const t = i / n * TAU, r = (i % 2 ? b : a) * R; i ? g.lineTo(Math.cos(t) * r, Math.sin(t) * r) : g.moveTo(Math.cos(t) * r, Math.sin(t) * r); } g.stroke(); };
    const dots = (r, n) => { for (let i = 0; i < n; i++) { const t = i / n * TAU; g.beginPath(); g.arc(Math.cos(t) * r * R, Math.sin(t) * r * R, R * 0.006, 0, TAU); g.fill(); } };
    const birds = (r, n, L, off) => { for (let i = 0; i < n; i++) { const t = (i + (off || 0)) / n * TAU; g.save(); g.rotate(t); g.translate(r * R, 0); g.rotate(-Math.PI / 2); bird(g, L * R); g.restore(); } };
    ladder(0.20, 0.235, 96);
    tangent(0.235, 0.29, 22);
    ladder(0.29, 0.315, 110);
    if (!opt.simple) birds(0.4, 8, 0.15, 0.25); else dots(0.4, 40);
    ladder(0.48, 0.505, 160);
    tangent(0.505, 0.56, 40);
    zigzag(0.56, 0.6, 120);
    if (!opt.simple) birds(0.665, 16, 0.1); else dots(0.66, 60);
    dots(0.735, 120);
    tangent(0.75, 0.81, 54);
    ladder(0.81, 0.835, 220);
    g.lineWidth = lw * 2; ring(0.97);
    g.restore();
  };

  // ---- kết quả dựng sẵn ----
  HK.art = {};
  HK.art.init = function () {
    // mặt trống màu đồng cho giao diện
    const d = cv(512); HK.drawDrum(d.getContext('2d'), 512, 'rgba(255,226,160,.92)', ['#9a6a2c', '#4a2c12']);
    HK.art.drumURL = d.toDataURL('image/png');
    const d2 = cv(256); HK.drawDrum(d2.getContext('2d'), 256, 'rgba(232,190,110,.75)', null, { simple: true });
    HK.art.drumThinURL = d2.toDataURL('image/png');
    document.documentElement.style.setProperty('--drum', 'url(' + HK.art.drumURL + ')');
    document.documentElement.style.setProperty('--drumThin', 'url(' + HK.art.drumThinURL + ')');
    // dải hoa văn ngang (viền khung)
    const b = cv(256, 24), g = b.getContext('2d'); g.strokeStyle = g.fillStyle = 'rgba(232,190,110,.85)'; g.lineWidth = 1.4;
    g.beginPath(); g.moveTo(0, 3); g.lineTo(256, 3); g.moveTo(0, 21); g.lineTo(256, 21); g.stroke();
    for (let i = 0; i < 16; i++) { const x = i * 16 + 8; g.beginPath(); g.arc(x, 12, 5, 0, TAU); g.stroke(); g.beginPath(); g.arc(x, 12, 1.6, 0, TAU); g.fill(); g.beginPath(); g.moveTo(x + 4, 8); g.lineTo(x + 12, 16); g.stroke(); }
    document.documentElement.style.setProperty('--band', 'url(' + b.toDataURL('image/png') + ')');
  };

  // mặt nạ trống (trắng trên nền trong) làm texture cho hiệu ứng mặt đất
  let drumMask = null;
  HK.art.drumMask = () => {
    if (drumMask) return drumMask;
    const c = cv(512); HK.drawDrum(c.getContext('2d'), 512, '#fff', null);
    drumMask = new THREE.CanvasTexture(c); return drumMask;
  };
  const texCache = {};
  const tex = (k, fn, s) => texCache[k] || (texCache[k] = (() => { const c = cv(s || 64); fn(c.getContext('2d'), s || 64); const t = new THREE.CanvasTexture(c); return t; })());
  HK.art.glow = () => tex('glow', (g, s) => { const r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, s, s); });
  HK.art.spark = () => tex('spark', (g, s) => { g.translate(s / 2, s / 2); const r = g.createRadialGradient(0, 0, 0, 0, 0, s / 2); r.addColorStop(0, '#fff'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; for (const a of [0, Math.PI / 2]) { g.save(); g.rotate(a); g.beginPath(); g.ellipse(0, 0, s / 2, s / 14, 0, 0, TAU); g.fill(); g.restore(); } g.beginPath(); g.arc(0, 0, s / 8, 0, TAU); g.fill(); });
  HK.art.dust = () => tex('dust', (g, s) => { for (let i = 0; i < 14; i++) { const x = s / 2 + HK.rnd(-s / 6, s / 6), y = s / 2 + HK.rnd(-s / 6, s / 6), r = HK.rnd(s / 7, s / 3.2); const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, s, s); } }, 128);
  // mảnh đá vụn (hạt đá văng)
  HK.art.rock = () => tex('rock', (g, s) => { for (let k = 0; k < 3; k++) { const cx = s / 2 + HK.rnd(-6, 6), cy = s / 2 + HK.rnd(-6, 6), r = s * HK.rnd(0.18, 0.3), n = 6 + (k % 3); g.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * TAU + HK.rnd(-0.3, 0.3), rr = r * HK.rnd(0.6, 1); i ? g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr) : g.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.closePath(); g.fillStyle = 'rgba(255,255,255,' + (0.95 - k * 0.2) + ')'; g.fill(); } });
  // lá cờ đỏ viền vàng, giữa là ngôi sao trống đồng
  HK.art.flag = () => tex('flag', (g, s) => {
    g.fillStyle = '#b3201a'; g.fillRect(0, 0, s, s); g.strokeStyle = '#e8b54a'; g.lineWidth = s * 0.05; g.strokeRect(s * 0.04, s * 0.04, s * 0.92, s * 0.92);
    g.save(); g.translate(s / 2, s / 2); g.fillStyle = '#f1c35c';
    for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; g.beginPath(); g.moveTo(Math.cos(a - 0.1) * s * 0.05, Math.sin(a - 0.1) * s * 0.05); g.lineTo(Math.cos(a) * s * 0.3, Math.sin(a) * s * 0.3); g.lineTo(Math.cos(a + 0.1) * s * 0.05, Math.sin(a + 0.1) * s * 0.05); g.fill(); }
    g.beginPath(); g.arc(0, 0, s * 0.07, 0, TAU); g.fill(); g.restore();
  }, 128);

  // ---- biểu tượng chiêu thức: đĩa sơn mài, viền răng lược trống đồng, hình vẽ nét bút ----
  const GLYPH = {
    staff(g) { g.lineWidth = 7; line(g, -24, 26, 26, -24); g.lineWidth = 3; arc(g, -6, -6, 30, -2.6, -1.2); arc(g, -6, -6, 22, -2.5, -1.4); },
    spin(g) { g.lineWidth = 6; line(g, -28, 8, 28, -8); g.lineWidth = 4; arc(g, 0, 0, 30, 0.3, 5.6); arrow(g, 30, 0.3); dustDots(g); },
    fan(g) { g.lineWidth = 4; for (let i = -2; i <= 2; i++) { const a = -Math.PI / 2 + i * 0.32; g.save(); g.rotate(a + Math.PI / 2); arc(g, 0, 10, 26 + Math.abs(i) * 2, -2.2, -0.95); g.restore(); } g.lineWidth = 6; line(g, -6, 30, 4, 4); },
    slam(g) { g.lineWidth = 7; line(g, 0, -32, 0, 14); g.lineWidth = 3; for (const a of [-2.6, -2.1, -0.5, -1.0, 2.7, 0.4]) line(g, Math.cos(a) * 8, 22 + Math.sin(a) * 3, Math.cos(a) * 30, 22 + Math.sin(a) * 12); tri(g, -20, 22, 6, 14); tri(g, 18, 22, 6, 16); },
    banner(g) { g.lineWidth = 4; line(g, -18, 32, -18, -30); g.beginPath(); g.moveTo(-16, -28); g.quadraticCurveTo(4, -36, 26, -24); g.quadraticCurveTo(14, -12, 26, 0); g.quadraticCurveTo(4, -10, -16, -4); g.closePath(); g.fillStyle = '#d23a2a'; g.fill(); g.stroke(); },
    xslash(g) { g.lineWidth = 5; blade(g, -1); blade(g, 1); },
    dash(g) { g.lineWidth = 3; for (let i = 0; i < 4; i++) line(g, -32, -12 + i * 8, -8, -12 + i * 8); g.lineWidth = 5; g.save(); g.rotate(-0.3); blade(g, 0); g.restore(); g.fillStyle = '#d23a2a'; g.beginPath(); g.moveTo(-6, -30); g.lineTo(10, -26); g.lineTo(-6, -20); g.fill(); },
    boomerang(g) { g.lineWidth = 6; g.beginPath(); g.moveTo(-22, 14); g.quadraticCurveTo(0, -30, 22, 14); g.stroke(); g.lineWidth = 3; arc(g, 0, 4, 32, 3.6, 5.8); arrow(g, 32, 5.8, 0, 4); },
    storm(g) { g.lineWidth = 4; for (let i = 0; i < 5; i++) { g.save(); g.rotate(i / 5 * TAU); line(g, 6, -30, 18, 4); g.restore(); } g.beginPath(); g.arc(0, 0, 7, 0, TAU); g.fill(); },
    // ---- Xích Quỷ ----
    oni(g) { g.lineWidth = 4; g.beginPath(); g.moveTo(-20, -6); g.quadraticCurveTo(-22, 26, 0, 30); g.quadraticCurveTo(22, 26, 20, -6); g.quadraticCurveTo(0, -18, -20, -6); g.stroke();
      g.beginPath(); g.moveTo(-16, -10); g.quadraticCurveTo(-30, -24, -24, -34); g.moveTo(16, -10); g.quadraticCurveTo(30, -24, 24, -34); g.stroke();
      g.fillStyle = '#e8402a'; g.beginPath(); g.ellipse(-8, 4, 5, 3, 0.4, 0, TAU); g.ellipse(8, 4, 5, 3, -0.4, 0, TAU); g.fill(); g.lineWidth = 3; line(g, -9, 18, 9, 18); },
    firering(g) { g.lineWidth = 4; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.save(); g.rotate(a); g.beginPath(); g.moveTo(22, 0); g.quadraticCurveTo(30, -6, 26, -14); g.stroke(); g.restore(); } g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 16, 0, TAU); g.stroke(); g.lineWidth = 6; line(g, -10, 10, 12, -12); },
    ghostdash(g) { g.lineWidth = 3; for (let i = 0; i < 3; i++) { g.globalAlpha = 0.35 + i * 0.3; g.beginPath(); g.arc(-20 + i * 14, 0, 9, Math.PI, 0); g.lineTo(-11 + i * 14, 16); g.lineTo(-20 + i * 14, 10); g.lineTo(-29 + i * 14, 16); g.closePath(); g.stroke(); } g.globalAlpha = 1; g.lineWidth = 5; g.save(); g.translate(14, -4); g.rotate(-0.4); blade(g, 0.7); g.restore(); },
    hellfire(g) { g.lineWidth = 3.5; for (const [x, s] of [[-18, 0.8], [0, 1.15], [18, 0.85]]) { g.save(); g.translate(x, 22); g.scale(s, s); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-12, -16, -2, -30); g.quadraticCurveTo(-4, -16, 6, -18); g.quadraticCurveTo(12, -8, 0, 0); g.stroke(); g.restore(); }
      g.fillStyle = '#e8402a'; for (const x of [-4, 4]) { g.beginPath(); g.arc(x, -2, 2, 0, TAU); g.fill(); } g.lineWidth = 2; line(g, -30, 28, 30, 28); },
    flameheart(g) { g.lineWidth = 4; g.beginPath(); g.moveTo(0, 30); g.bezierCurveTo(-30, 8, -22, -22, 0, -8); g.bezierCurveTo(22, -22, 30, 8, 0, 30); g.stroke();
      g.fillStyle = '#e8402a'; g.beginPath(); g.moveTo(0, 18); g.quadraticCurveTo(-10, 4, -2, -10); g.quadraticCurveTo(0, 0, 6, -4); g.quadraticCurveTo(10, 8, 0, 18); g.fill(); g.lineWidth = 2.5; line(g, -6, -26, -2, -36); line(g, 6, -26, 10, -34); },
    bloodmoon(g) { g.lineWidth = 5; g.beginPath(); g.arc(4, 0, 28, 1.9, 4.4); g.quadraticCurveTo(-6, 0, -10, 26); g.stroke(); g.fillStyle = '#d23a2a'; g.beginPath(); g.arc(4, 0, 22, 2.1, 4.2); g.quadraticCurveTo(-2, 0, -8, 20); g.fill(); g.lineWidth = 3; for (const y of [-14, 0, 14]) line(g, 14, y, 30, y - 4); },
    claw(g) { g.lineWidth = 4.5; for (const [x, k] of [[-20, -0.35], [-7, -0.12], [7, 0.12], [20, 0.35]]) { g.beginPath(); g.moveTo(x, 30); g.quadraticCurveTo(x + k * 30, -4, x - k * 50, -30); g.stroke(); } g.lineWidth = 2; line(g, -30, 30, 30, 30); },
    gate(g) { g.lineWidth = 4; g.beginPath(); for (let i = 0; i < 60; i++) { const t = i / 60, a = t * 14, r = 4 + t * 26; i ? g.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.7 + 6) : g.moveTo(Math.cos(a) * r, Math.sin(a) * r * 0.7 + 6); } g.stroke(); line(g, -30, -24, -30, 30); line(g, 30, -24, 30, 30); line(g, -34, -24, 34, -24); },
    blast(g) { g.lineWidth = 4; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, r0 = 10 + (i % 2) * 4, r1 = i % 2 ? 24 : 34; line(g, Math.cos(a) * r0, Math.sin(a) * r0, Math.cos(a) * r1, Math.sin(a) * r1); } g.fillStyle = '#e8402a'; g.beginPath(); g.arc(0, 0, 9, 0, TAU); g.fill(); },
    // ---- Phù Đổng ----
    giant(g) { g.lineWidth = 4; g.beginPath(); g.arc(0, -22, 7, 0, TAU); g.stroke(); line(g, 0, -14, 0, 12); line(g, 0, -8, -20, -26); line(g, 0, -8, 20, -26); line(g, 0, 12, -12, 30); line(g, 0, 12, 12, 30); g.lineWidth = 2.5; arc(g, 0, -4, 34, -2.7, -0.45); arc(g, 0, -4, 28, -2.5, -0.65); },
    bamboo(g) { g.lineWidth = 6; for (const [x, h] of [[-14, 30], [2, 34], [16, 26]]) { line(g, x, 30, x + 4, 30 - h * 1.7); g.lineWidth = 2; for (let k = 1; k < 4; k++) line(g, x - 4 + k * 1.3, 30 - k * h * 0.42, x + 5 + k * 1.3, 30 - k * h * 0.42); g.lineWidth = 6; } },
    horse(g) { g.lineWidth = 4; g.beginPath(); g.moveTo(-26, 4); g.quadraticCurveTo(-6, -6, 14, 0); g.lineTo(22, -18); g.lineTo(30, -12); g.lineTo(22, 4); g.stroke(); line(g, -20, 6, -24, 28); line(g, -8, 8, -6, 28); line(g, 8, 6, 6, 28); line(g, 16, 4, 20, 28);
      g.fillStyle = '#e8402a'; g.beginPath(); g.moveTo(30, -12); g.quadraticCurveTo(40, -16, 44, -6); g.quadraticCurveTo(38, -10, 32, -6); g.fill(); },
    drum(g) { g.lineWidth = 4; g.beginPath(); g.ellipse(0, -6, 18, 7, 0, 0, TAU); g.stroke(); line(g, -18, -6, -14, 18); line(g, 18, -6, 14, 18); g.beginPath(); g.ellipse(0, 18, 14, 5, 0, 0, Math.PI); g.stroke(); g.lineWidth = 3; arc(g, 0, -6, 28, -2.6, -0.5); arc(g, 0, -6, 36, -2.4, -0.7); }
  };
  function line(g, a, b, c, d) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }
  function arc(g, x, y, r, a0, a1) { g.beginPath(); g.arc(x, y, r, a0, a1); g.stroke(); }
  function arrow(g, r, a, ox, oy) { ox = ox || 0; oy = oy || 0; const x = ox + Math.cos(a) * r, y = oy + Math.sin(a) * r, t = a + Math.PI / 2; g.beginPath(); g.moveTo(x + Math.cos(t) * 9, y + Math.sin(t) * 9); g.lineTo(x + Math.cos(a) * 7, y + Math.sin(a) * 7); g.lineTo(x - Math.cos(a) * 7, y - Math.sin(a) * 7); g.closePath(); g.fill(); }
  function tri(g, x, y, w, h) { g.beginPath(); g.moveTo(x - w, y); g.lineTo(x, y - h); g.lineTo(x + w, y); g.fill(); }
  function dustDots(g) { for (const [x, y] of [[-30, 26], [-20, 30], [24, 28], [30, 22]]) { g.beginPath(); g.arc(x, y, 2.5, 0, TAU); g.fill(); } }
  function blade(g, s) { g.save(); g.scale(s || 1, 1); g.beginPath(); g.moveTo(-26, 28); g.quadraticCurveTo(-4, 2, 24, -28); g.stroke(); g.lineWidth = 3; line(g, -30, 18, -18, 32); g.restore(); }


  // ---- phông nền cảnh hội thoại (vẽ tay bằng code, làm mờ nhẹ như máy ảnh lấy nét vào NPC) ----
  //   'dinh': trong đình làng (cột sơn son, cửa bức bàn, trống đồng treo, đèn lồng) · 'lang': lũy tre, mái tranh, núi xa · 'song': bến sông, đầm sen
  const bdCache = {};
  HK.art.backdrop = function (kind) {
    if (bdCache[kind]) return bdCache[kind];
    const W = 1280, H = 640, c = cv(W, H), g = c.getContext('2d'), R = (a, b) => a + Math.random() * (b - a);
    const lin = (y0, y1, stops) => { const gr = g.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, col]) => gr.addColorStop(o, col)); return gr; };
    const glow = (x, y, r, col, a) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col.replace('A', a)); gr.addColorStop(1, col.replace('A', 0)); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); };
    const blossom = (x, y, sc, flip) => {   // cành đào
      g.save(); g.translate(x, y); g.scale(flip ? -sc : sc, sc); g.strokeStyle = '#3a1e14'; g.lineCap = 'round';
      const br = (x0, y0, a, len, w, d) => { if (d > 4 || len < 8) return; const x1 = x0 + Math.cos(a) * len, y1 = y0 + Math.sin(a) * len; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2 + R(-8, 8), (y0 + y1) / 2 + R(-8, 8), x1, y1); g.stroke();
        for (let i = 0; i < 6; i++) { const t = Math.random(), px = x0 + (x1 - x0) * t + R(-14, 14), py = y0 + (y1 - y0) * t + R(-14, 14); g.fillStyle = ['#ffb6c8', '#ff8fb0', '#ffd4e0', '#f77aa0'][i % 4]; g.beginPath(); g.arc(px, py, R(3, 7), 0, 6.283); g.fill(); }
        br(x1, y1, a + R(-0.7, -0.2), len * 0.7, w * 0.65, d + 1); br(x1, y1, a + R(0.2, 0.7), len * 0.66, w * 0.6, d + 1); };
      br(0, 0, 0.35, 150, 12, 0); g.restore();
    };
    if (kind === 'dinh') {
      g.fillStyle = lin(0, H, [[0, '#1c0c07'], [0.55, '#2c150b'], [1, '#120806']]); g.fillRect(0, 0, W, H);
      // cửa bức bàn gỗ (song cửa) phía sau, có nắng lọt qua
      for (let i = 0; i < 6; i++) {
        const x = 150 + i * 165, y = 120, w = 150, h = 360;
        g.fillStyle = '#3a1d0e'; g.fillRect(x, y, w, h); g.fillStyle = '#5a2e14'; g.fillRect(x + 6, y + 6, w - 12, h - 12);
        g.fillStyle = 'rgba(255,196,120,.55)'; g.fillRect(x + 14, y + 14, w - 28, h * 0.58);
        g.strokeStyle = '#3a1a0a'; g.lineWidth = 4; for (let k = 1; k < 6; k++) { g.beginPath(); g.moveTo(x + 14 + k * (w - 28) / 6, y + 14); g.lineTo(x + 14 + k * (w - 28) / 6, y + 14 + h * 0.58); g.stroke(); }
        for (let k = 1; k < 9; k++) { g.beginPath(); g.moveTo(x + 14, y + 14 + k * h * 0.58 / 9); g.lineTo(x + w - 14, y + 14 + k * h * 0.58 / 9); g.stroke(); }
        g.fillStyle = '#4a240f'; g.fillRect(x + 14, y + h * 0.66, w - 28, h * 0.3); g.strokeStyle = '#7a4a22'; g.lineWidth = 2; g.strokeRect(x + 26, y + h * 0.7, w - 52, h * 0.22);
      }
      glow(W / 2, 260, 520, 'rgba(255,170,90,A)', 0.32);
      // trống đồng treo giữa vách
      const dc = cv(256); HK.drawDrum(dc.getContext('2d'), 256, 'rgba(255,214,140,.85)', ['#8a5a26', '#3a2210']); g.save(); g.globalAlpha = 0.9; g.drawImage(dc, W / 2 - 120, 150, 240, 240); g.restore();
      glow(W / 2, 270, 170, 'rgba(255,210,120,A)', 0.25);
      // xà ngang, đầu dư chạm rồng
      g.fillStyle = lin(0, 100, [[0, '#0e0604'], [1, '#2a140a']]); g.fillRect(0, 0, W, 104); g.fillStyle = '#5a2c12'; g.fillRect(0, 92, W, 16); g.fillStyle = '#c89a4a'; for (let x = 20; x < W; x += 60) { g.beginPath(); g.arc(x, 100, 4, 0, 6.283); g.fill(); }
      // cột sơn son + câu đối
      for (const cx of [70, W - 70]) {
        g.fillStyle = (() => { const gr = g.createLinearGradient(cx - 60, 0, cx + 60, 0); gr.addColorStop(0, '#4a0a06'); gr.addColorStop(0.45, '#b8321e'); gr.addColorStop(0.6, '#d4482a'); gr.addColorStop(1, '#3a0804'); return gr; })(); g.fillRect(cx - 60, 0, 120, H);
        g.fillStyle = '#d8a84a'; g.fillRect(cx - 62, 108, 124, 10); g.fillRect(cx - 62, H - 120, 124, 10);
        g.fillStyle = '#1a0a06'; g.fillRect(cx - 26, 150, 52, 330); g.strokeStyle = '#d8a84a'; g.lineWidth = 3; g.strokeRect(cx - 26, 150, 52, 330);
        g.fillStyle = '#e8c060'; for (let k = 0; k < 6; k++) { const y = 175 + k * 52; g.fillRect(cx - 10, y, 20, 4); g.fillRect(cx - 2, y - 8, 4, 22); g.fillRect(cx - 12, y + 12, 24, 3); }
      }
      // đèn lồng
      for (const [x, y] of [[300, 150], [W - 300, 150], [520, 120], [W - 520, 120]]) { g.strokeStyle = '#2a1408'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 104); g.lineTo(x, y - 34); g.stroke(); glow(x, y, 120, 'rgba(255,120,50,A)', 0.45); g.fillStyle = lin(y - 34, y + 34, [[0, '#ff6a3a'], [0.5, '#e83a20'], [1, '#9a1a0a']]); g.beginPath(); g.ellipse(x, y, 26, 34, 0, 0, 6.283); g.fill(); g.fillStyle = '#e8b84a'; g.fillRect(x - 14, y - 38, 28, 6); g.fillRect(x - 14, y + 32, 28, 6); g.strokeStyle = '#e8b84a'; g.beginPath(); g.moveTo(x, y + 38); g.lineTo(x, y + 64); g.stroke(); }
      // nền gạch bát
      g.fillStyle = lin(H * 0.76, H, [[0, '#3a2014'], [1, '#160a06']]); g.fillRect(0, H * 0.76, W, H * 0.24); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2;
      for (let k = 0; k < 6; k++) { const y = H * 0.76 + k * k * 4.5 + k * 6; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } for (let k = -12; k <= 12; k++) { g.beginPath(); g.moveTo(W / 2 + k * 40, H * 0.76); g.lineTo(W / 2 + k * 160, H); g.stroke(); }
      blossom(0, 30, 1.3, false);
    } else if (kind === 'song') {
      g.fillStyle = lin(0, H * 0.55, [[0, '#f6d6a8'], [0.5, '#f0b48a'], [1, '#c8d4c0']]); g.fillRect(0, 0, W, H * 0.55);
      glow(W * 0.62, H * 0.3, 260, 'rgba(255,236,190,A)', 0.8);
      const hill = (y, amp, col, f) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 16) g.lineTo(x, y - Math.sin(x * f) * amp - Math.sin(x * f * 2.7 + 1) * amp * 0.4); g.lineTo(W, H); g.fill(); };
      hill(H * 0.42, 60, '#a8b8b0', 0.006); hill(H * 0.5, 40, '#7a948a', 0.009);
      g.fillStyle = lin(H * 0.52, H, [[0, '#9ab8b4'], [0.4, '#5a8a8a'], [1, '#2a4a4c']]); g.fillRect(0, H * 0.52, W, H * 0.48);
      g.strokeStyle = 'rgba(255,240,210,.45)'; g.lineWidth = 2; for (let i = 0; i < 70; i++) { const x = R(0, W), y = R(H * 0.55, H), l = R(20, 80); g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y); g.stroke(); }
      // thuyền nan
      g.fillStyle = '#3a2414'; g.beginPath(); g.moveTo(W * 0.68, H * 0.6); g.quadraticCurveTo(W * 0.76, H * 0.66, W * 0.86, H * 0.6); g.lineTo(W * 0.84, H * 0.63); g.quadraticCurveTo(W * 0.76, H * 0.68, W * 0.7, H * 0.63); g.fill(); g.fillStyle = '#5a3a1c'; g.beginPath(); g.ellipse(W * 0.77, H * 0.585, 50, 22, 0, Math.PI, 0); g.fill();
      // sen
      for (let i = 0; i < 38; i++) { const x = R(0, W), y = R(H * 0.66, H), r = R(18, 46); g.fillStyle = ['#3a6a3a', '#4a7a40', '#2e5a32'][i % 3]; g.beginPath(); g.ellipse(x, y, r, r * 0.38, 0, 0, 6.283); g.fill(); if (i % 4 === 0) { g.fillStyle = '#ff9ab8'; g.beginPath(); g.ellipse(x, y - r * 0.5, 9, 14, 0, 0, 6.283); g.fill(); } }
      // bụi tre hai bên
      for (const side of [0, 1]) for (let i = 0; i < 14; i++) { const x = side ? W - R(0, 180) : R(0, 180), w = R(8, 16); g.fillStyle = ['#4a6a2a', '#5a7a30', '#3a5a22'][i % 3]; g.fillRect(x, 0, w, H * R(0.6, 0.85)); g.fillStyle = 'rgba(30,50,20,.6)'; for (let k = 1; k < 8; k++) g.fillRect(x - 1, k * 70, w + 2, 3); }
      for (let i = 0; i < 160; i++) { const side = i % 2, x = side ? W - R(0, 260) : R(0, 260), y = R(0, H * 0.6); g.fillStyle = ['#5a8a34', '#6a9a3c', '#4a7a2c'][i % 3]; g.beginPath(); g.ellipse(x, y, R(16, 30), R(4, 7), R(-1, 1), 0, 6.283); g.fill(); }
    } else {   // 'lang'
      g.fillStyle = lin(0, H * 0.6, [[0, '#bcd8e8'], [0.6, '#f4e2c0'], [1, '#e8d8b0']]); g.fillRect(0, 0, W, H * 0.6);
      glow(W * 0.3, H * 0.22, 240, 'rgba(255,246,220,A)', 0.8);
      const hill = (y, amp, col, f) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 16) g.lineTo(x, y - Math.sin(x * f + 2) * amp - Math.sin(x * f * 3.1) * amp * 0.35); g.lineTo(W, H); g.fill(); };
      hill(H * 0.4, 70, '#9ab0b8', 0.005); hill(H * 0.5, 36, '#7a9a7a', 0.008);
      g.fillStyle = lin(H * 0.55, H, [[0, '#8aa45a'], [1, '#4a6a2a']]); g.fillRect(0, H * 0.55, W, H * 0.45);
      g.fillStyle = '#a88a5a'; g.beginPath(); g.moveTo(W * 0.42, H); g.quadraticCurveTo(W * 0.5, H * 0.7, W * 0.55, H * 0.56); g.lineTo(W * 0.58, H * 0.56); g.quadraticCurveTo(W * 0.6, H * 0.75, W * 0.7, H); g.fill();
      // nhà mái tranh
      for (const [x, y, s] of [[W * 0.3, H * 0.56, 1], [W * 0.72, H * 0.58, 0.8], [W * 0.84, H * 0.55, 0.6]]) { g.fillStyle = '#6a4a2a'; g.fillRect(x - 70 * s, y - 40 * s, 140 * s, 50 * s); g.fillStyle = '#c8a050'; g.beginPath(); g.moveTo(x - 100 * s, y - 36 * s); g.lineTo(x, y - 110 * s); g.lineTo(x + 100 * s, y - 36 * s); g.fill(); g.fillStyle = '#3a2410'; g.fillRect(x - 15 * s, y - 30 * s, 30 * s, 40 * s); }
      // cây đa
      g.fillStyle = '#4a3420'; g.fillRect(W * 0.12, H * 0.2, 34, H * 0.42); for (let i = 0; i < 26; i++) { g.fillStyle = ['#3a6a2a', '#4a7a32', '#2e5a22'][i % 3]; g.beginPath(); g.arc(W * 0.12 + R(-150, 170), H * 0.18 + R(-90, 70), R(40, 80), 0, 6.283); g.fill(); }
      for (let i = 0; i < 12; i++) { const x = W - R(0, 200), w = R(8, 15); g.fillStyle = ['#5a7a30', '#4a6a28'][i % 2]; g.fillRect(x, H * 0.05, w, H * 0.6); }
      for (let i = 0; i < 90; i++) { const x = W - R(0, 280), y = R(0, H * 0.55); g.fillStyle = ['#5a8a34', '#6a9a3c', '#4a7a2c'][i % 3]; g.beginPath(); g.ellipse(x, y, R(16, 30), R(4, 7), R(-1, 1), 0, 6.283); g.fill(); }
      blossom(W, 20, 1.1, true);
    }
    // làm mờ như hậu cảnh xa (thu nhỏ rồi phóng lại) + tối viền
    const sm = cv(W / 3, H / 3); sm.getContext('2d').drawImage(c, 0, 0, W / 3, H / 3);
    const out = cv(W, H), o = out.getContext('2d'); o.imageSmoothingQuality = 'high'; o.drawImage(sm, 0, 0, W, H);
    const vg = o.createRadialGradient(W / 2, H * 0.48, H * 0.3, W / 2, H / 2, W * 0.62); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)'); o.fillStyle = vg; o.fillRect(0, 0, W, H);
    return bdCache[kind] = out;
  };


  // ---- nền thủy mặc mờ sương (núi, chùa tháp) cho bảng kỹ năng ----
  HK.art.mist = function () {
    if (HK.art._mist) return HK.art._mist;
    const W = 1280, H = 640, c = cv(W, H), g = c.getContext('2d'), R = (a, b) => a + Math.random() * (b - a);
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#e6e4de'); gr.addColorStop(0.55, '#c4c2bc'); gr.addColorStop(1, '#8e8c88'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const ridge = (y, amp, col, f, ph) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 8) g.lineTo(x, y - Math.abs(Math.sin(x * f + ph)) * amp - Math.sin(x * f * 3.3 + ph) * amp * 0.25); g.lineTo(W, H); g.fill(); };
    const fog = (y, h, a) => { const f = g.createLinearGradient(0, y - h, 0, y + h); f.addColorStop(0, 'rgba(240,238,232,0)'); f.addColorStop(0.5, 'rgba(240,238,232,' + a + ')'); f.addColorStop(1, 'rgba(240,238,232,0)'); g.fillStyle = f; g.fillRect(0, y - h, W, h * 2); };
    ridge(H * 0.38, 120, 'rgba(120,120,118,.35)', 0.004, 1); fog(H * 0.42, 60, 0.55);
    ridge(H * 0.52, 90, 'rgba(96,96,94,.45)', 0.006, 2.2);
    // chùa tháp nhiều tầng mờ
    for (const [x, y, s] of [[W * 0.32, H * 0.5, 1], [W * 0.68, H * 0.47, 0.8], [W * 0.5, H * 0.56, 0.6]]) { g.fillStyle = 'rgba(70,68,66,.55)'; for (let k = 0; k < 4; k++) { const w = (70 - k * 12) * s, yy = y - k * 26 * s; g.beginPath(); g.moveTo(x - w, yy); g.quadraticCurveTo(x, yy - 16 * s, x + w, yy); g.lineTo(x + w * 0.7, yy + 6 * s); g.lineTo(x - w * 0.7, yy + 6 * s); g.fill(); g.fillRect(x - w * 0.5, yy, w, 20 * s); } g.fillRect(x - 2 * s, y - 120 * s, 4 * s, 24 * s); }
    fog(H * 0.6, 70, 0.6);
    ridge(H * 0.72, 70, 'rgba(70,70,68,.6)', 0.008, 4); fog(H * 0.8, 60, 0.5);
    ridge(H * 0.9, 50, 'rgba(50,50,48,.7)', 0.011, 5.5);
    for (let i = 0; i < 18; i++) { g.fillStyle = 'rgba(255,255,255,' + R(0.04, 0.12).toFixed(2) + ')'; g.beginPath(); g.ellipse(R(0, W), R(H * 0.2, H), R(120, 300), R(20, 50), 0, 0, 6.283); g.fill(); }
    return HK.art._mist = c.toDataURL('image/jpeg', 0.82);
  };

  HK.art.GLYPH = GLYPH; HK.art.gh = { line, arc, arrow, tri, dustDots, blade, TAU };
  HK.art.icon = function (glyph, color) {
    const S = 96, c = cv(S), g = c.getContext('2d');
    const gr = g.createRadialGradient(S * 0.4, S * 0.35, 4, S / 2, S / 2, S / 2); gr.addColorStop(0, '#5d1f17'); gr.addColorStop(1, '#22100b');
    g.fillStyle = gr; g.beginPath(); g.arc(S / 2, S / 2, S / 2 - 1, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(232,190,110,.8)'; g.lineWidth = 1.2; g.beginPath(); g.arc(S / 2, S / 2, S / 2 - 4, 0, TAU); g.stroke();
    g.beginPath(); for (let i = 0; i < 48; i++) { const a = i / 48 * TAU; g.moveTo(S / 2 + Math.cos(a) * (S / 2 - 4), S / 2 + Math.sin(a) * (S / 2 - 4)); g.lineTo(S / 2 + Math.cos(a) * (S / 2 - 9), S / 2 + Math.sin(a) * (S / 2 - 9)); } g.stroke();
    g.translate(S / 2, S / 2); g.scale(0.82, 0.82);
    g.strokeStyle = g.fillStyle = color || '#f3e3bd'; g.lineCap = g.lineJoin = 'round';
    g.shadowColor = '#000'; g.shadowBlur = 4;
    (GLYPH[glyph] || GLYPH.staff)(g);
    return c.toDataURL('image/png');
  };

  // icon vẽ tay (bản 8.5): gộp chung một ảnh assets/ui/icons.webp (10×10 ô, 128px/ô)
  //   hàng 0–8: phái theo thứ tự PRE, cột 0 = bị động (_np), cột 1–9 = chiêu _1.._9; hàng 9: biểu tượng 9 phái
  const ATLAS = 'assets/ui/icons.webp', PRE = ['xq', 'pd', 'tc', 'lk', 'tt', 'tl', 'tp', 'trl', 'bt'];
  const FACS = ['xichquy', 'phudong', 'thanco', 'lackiem', 'thanthi', 'tranlinh', 'thanhphu', 'truclam', 'bachthao'];
  const cell = id => { const m = /^([a-z]+)_(np|\d)$/.exec(id || ''); if (!m) return null; const r = PRE.indexOf(m[1]); return r < 0 ? null : [m[2] === 'np' ? 0 : +m[2], r]; };
  const paint = (el, c) => { el.style.backgroundImage = 'url(' + ATLAS + ')'; el.style.backgroundSize = '1000% 1000%'; el.style.backgroundPosition = (c[0] / 9 * 100) + '% ' + (c[1] / 9 * 100) + '%'; el.style.backgroundRepeat = 'no-repeat'; };
  // gán icon chiêu làm nền cho phần tử (chưa có ô trong ảnh thì dùng icon vẽ bằng code)
  HK.art.skPaint = function (el, s) { const c = s && cell(s.id); if (c) paint(el, c); else { el.style.backgroundImage = 'url(' + HK.art.icon(s && s.icon) + ')'; el.style.backgroundSize = 'cover'; el.style.backgroundPosition = 'center'; } return el; };
  // màu riêng từng phái (theo bộ icon chia màu)
  HK.art.FAC_COLOR = { xichquy: '#7fe060', phudong: '#ff6a4a', thanco: '#f0b84a', lackiem: '#6ccaff', thanthi: '#f0dca8', tranlinh: '#c49cff', thanhphu: '#ffa040', truclam: '#d4e86a', bachthao: '#ff9ccc' };
  HK.art.facPaint = function (el, id) { const k = FACS.indexOf(id); if (k >= 0) paint(el, [k, 9]); return el; };
})(window.HK);
