/* =====================================================================
   Hào Kiệt Đại Việt — BỘ KHUNG (engine)
   core.js: không gian tên HK, tiện ích, hẹn giờ theo thời gian game,
   sự kiện, lưu cấu hình. Không phụ thuộc dữ liệu game nào.
   ===================================================================== */
window.HK = window.HK || {};
(function (HK) {
  'use strict';
  HK.$ = id => document.getElementById(id);
  HK.mk = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  HK.fmt = n => Math.round(n).toLocaleString('vi-VN');
  HK.rnd = (a, b) => a + Math.random() * (b - a);
  HK.clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  HK.lerp = (a, b, t) => a + (b - a) * t;
  HK.smooth = (a, b, x) => { const t = HK.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  HK.angWrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  HK.dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  HK.pick = list => list[(Math.random() * list.length) | 0];
  HK.esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // số ngẫu nhiên có hạt giống (dựng bản đồ ra giống nhau mỗi lần)
  HK.seeded = seed => { let s = seed >>> 0 || 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; };

  // nhiễu giá trị 2D mượt (dùng cho địa hình, mây, hoa văn)
  const P = new Uint8Array(512); { const r = HK.seeded(1789); const p = [...Array(256).keys()]; for (let i = 255; i > 0; i--) { const j = (r() * (i + 1)) | 0; [p[i], p[j]] = [p[j], p[i]]; } for (let i = 0; i < 512; i++) P[i] = p[i & 255]; }
  const fade = t => t * t * t * (t * (t * 6 - 15) + 10);
  const grad = (h, x, y) => { const u = h & 1 ? x : -x, v = h & 2 ? y : -y; return (h & 4 ? u + v : u - v) * 0.7071; };
  HK.noise = (x, y) => {
    const X = Math.floor(x) & 255, Y = Math.floor(y) & 255; x -= Math.floor(x); y -= Math.floor(y);
    const u = fade(x), v = fade(y), A = P[X] + Y, B = P[X + 1] + Y;
    return HK.lerp(HK.lerp(grad(P[A], x, y), grad(P[B], x - 1, y), u), HK.lerp(grad(P[A + 1], x, y - 1), grad(P[B + 1], x - 1, y - 1), u), v);
  };
  HK.fbm = (x, y, oct) => { let s = 0, a = 0.5, f = 1; for (let i = 0; i < (oct || 4); i++) { s += a * HK.noise(x * f, y * f); f *= 2.03; a *= 0.5; } return s; };
  // bản 389: mép vùng chơi mềm — thay "if (!PLAY(x, z)) dark += k" (đường cắt thẳng thô trên nền) bằng tỉ lệ phần ngoài vùng trong bán kính r, mép có nhiễu
  HK.softOut = (F, x, z, r) => {
    r = r || 520; const w = r * 0.35 * HK.noise(x / 900 + 5.1, z / 900 - 2.7); x += w; z -= w * 0.6;
    const c = F(x, z) ? 0 : 1; let n = c, k = 1;
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { n += F(x + a * r, z + b * r) ? 0 : 1; k++; }
    if (n === 0 || n === k) return c;
    for (let i = 0; i < 12; i++) { const t = i / 12 * Math.PI * 2 + 0.26, q = (i & 1) ? r * 0.5 : r * 0.8; n += F(x + Math.cos(t) * q, z + Math.sin(t) * q) ? 0 : 1; k++; }
    const f = n / k; return f * f * (3 - 2 * f);
  };
  // bản 392: nước trong, lấp lánh — dùng chung cho mọi sông, hồ, biển. Mỗi shader nước của bản đồ gọi hkClear(màu, p, t, độ sâu, uNight, alpha) ngay trước khi xuất màu:
  // sóng hướng chồng nhau (không theo ô lưới → hết vân ô vuông), màu trong xanh ngọc ở chỗ nông / lam thẫm chỗ sâu, vân sáng đáy nước chỗ nông,
  // trời phản chiếu theo góc nhìn, vệt nắng và đốm lấp lánh nhấp nháy, chỗ nông trong hơn (thấy đáy)
  HK.WFX = [
    'float hkWh(vec2 p){ return fract(sin(dot(p, vec2(41.37, 289.13))) * 45758.5453); }',
    '#define HKW(dx, dz, f, A, s) { vec2 D = normalize(vec2(dx, dz)); float ph = dot(D, q) * f + t * s; g += D * (f * A * cos(ph)); h += A * sin(ph); }',
    'vec3 hkWN(vec2 p, float t){ vec2 q = p + 38.0 * vec2(sin(p.y * 0.0041 + t * 0.11), cos(p.x * 0.0037 - t * 0.09)); vec2 g = vec2(0.0); float h = 0.0;',
    '  HKW(1.0, 0.31, 0.024, 4.6, 0.9) HKW(-0.42, 1.0, 0.037, 3.0, 1.1) HKW(0.83, -0.66, 0.058, 1.9, 1.5)',
    '  HKW(-1.0, -0.17, 0.091, 1.15, 1.9) HKW(0.21, -1.0, 0.142, 0.72, 2.4) HKW(-0.71, 0.74, 0.221, 0.42, 3.1)',
    '  return normalize(vec3(-g.x, 1.0, -g.y)); }',
    'float hkSpk(vec2 p, float t, float sc, float sd){ vec2 q = mat2(0.866, -0.5, 0.5, 0.866) * p / sc; vec2 i = floor(q), f = fract(q) - 0.5;',
    '  float r = hkWh(i + sd); vec2 o = (vec2(hkWh(i + sd + 3.1), hkWh(i + sd + 7.7)) - 0.5) * 0.55;',
    '  float tw = pow(max(0.0, sin(t * (1.3 + r * 2.6) + r * 40.0)), 9.0); float dd = length(f - o); return (smoothstep(0.2, 0.0, dd) + smoothstep(0.07, 0.0, dd) * 1.5) * tw * step(0.3, r); }',
    'vec3 hkClear(vec3 c, vec2 p, float t, float dep, float night, inout float al){',
    '  float k = smoothstep(0.0, 260.0, dep); vec3 N = hkWN(p, t); vec3 V = normalize(cameraPosition - vec3(p.x, 0.0, p.y));',
    '  vec3 clr = mix(vec3(0.19, 0.55, 0.50), vec3(0.03, 0.22, 0.36), k); clr = mix(clr, clr * vec3(0.32, 0.4, 0.62), night);',
    '  c = mix(c, clr, 0.62);',
    '  float a1 = dot(p, vec2(0.047, 0.021)) + t * 0.85 + sin(p.y * 0.031 - t * 0.6) * 1.6, a2 = dot(p, vec2(-0.026, 0.043)) - t * 0.7 + sin(p.x * 0.027 + t * 0.5) * 1.6;',
    '  float cz = pow(1.0 - abs(sin(a1) + sin(a2)) * 0.5, 7.0); c += vec3(0.10, 0.17, 0.15) * cz * (1.0 - k) * smoothstep(2.0, 30.0, dep) * (1.0 - night * 0.8);',
    '  float fr = pow(1.0 - max(dot(N, V), 0.0), 4.0); vec3 sky = mix(vec3(0.58, 0.75, 0.86), vec3(0.10, 0.14, 0.24), night);',
    '  c = mix(c, sky, clamp(0.10 + fr * 0.75, 0.0, 0.5));',
    '  vec3 L = normalize(vec3(-0.4, 0.75, 0.35)); vec3 H = normalize(L + V); float nh = max(dot(N, H), 0.0);',
    '  float sp = pow(nh, 260.0) * 1.8 + pow(nh, 50.0) * 0.22;',
    '  float sk = (hkSpk(p, t, 34.0, 0.0) + hkSpk(p + 11.0, t * 1.17, 22.0, 5.3) * 0.8) * (0.3 + 2.6 * pow(nh, 14.0));',
    '  float edge = smoothstep(4.0, 26.0, dep);',
    '  c += vec3(1.0, 0.97, 0.88) * (sp + sk) * edge * (1.0 - 0.82 * night);',
    '  al *= mix(0.74, 1.0, k); return c; }'].join('\n');
  // bản 391: làm loang mặt nạ nền — nhoè hộp 2 lượt (≈ Gauss) trên các kênh màu nền, bán kính theo đơn vị thế giới; mọi mảng nền chuyển từ từ, không cắt gấp
  HK.blurMask = (A, MS, Wd, chans, R) => {
    const r = Math.max(1, Math.min(6, Math.round(R / (Wd / MS)))), n = MS, tmp = new Float32Array(n), w = 2 * r + 1;
    for (const c of chans) for (let pass = 0; pass < 2; pass++) for (const dir of [0, 1]) for (let a = 0; a < n; a++) {
      const at = b => ((dir ? b * n + a : a * n + b) * 4 + c);
      for (let b = 0; b < n; b++) tmp[b] = A[at(b)];
      let s = 0; for (let b = -r; b <= r; b++) s += tmp[Math.min(n - 1, Math.max(0, b))];
      for (let b = 0; b < n; b++) { A[at(b)] = s / w; s += tmp[Math.min(n - 1, b + r + 1)] - tmp[Math.max(0, b - r)]; }
    }
  };
  // bản 391: chân đồi / núi 3D hoà vào nền — lưới đồi cắt theo ô tam giác nên mép chân đồi thành bậc thang; nay chân đồi mờ dần theo độ cao (có nhiễu loang),
  // vẽ trộn trong lượt đặc ngay sau nền (như mặt nước) nên không lộ mép
  HK.hillFade = (obj, o) => {
    o = o || {}; const h0 = o.h0 != null ? o.h0 : 3.5, h1 = o.h1 != null ? o.h1 : 70, done = new Set();
    obj.traverse(m => { if (!m.isMesh) return; m.renderOrder = o.order != null ? o.order : -1.9; const M = m.material; if (done.has(M)) return; done.add(M);
      const prev = M.onBeforeCompile, key = M.customProgramCacheKey ? M.customProgramCacheKey() : '';
      M.onBeforeCompile = (sh, r) => { if (prev) prev.call(M, sh, r);
        sh.vertexShader = 'varying vec3 vHkFW;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vHkFW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
        sh.fragmentShader = 'varying vec3 vHkFW;\nfloat hkFh(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }\n' +
          'float hkFn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hkFh(i), hkFh(i + vec2(1.0, 0.0)), f.x), mix(hkFh(i + vec2(0.0, 1.0)), hkFh(i + vec2(1.0, 1.0)), f.x), f.y); }\n' +
          sh.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\n { vec2 q = vHkFW.xz; float nz = hkFn(q * 0.0031) * 0.6 + hkFn(mat2(0.8, -0.6, 0.6, 0.8) * q * 0.0075 + 7.0) * 0.4;' +
          ' gl_FragColor.a *= smoothstep(' + h0.toFixed(1) + ', ' + h0.toFixed(1) + ' + ' + (h1 - h0).toFixed(1) + ' * (0.35 + 1.3 * nz), vHkFW.y); }'); };
      M.customProgramCacheKey = () => key + '|hkfade';
      M.transparent = false; M.blending = THREE.CustomBlending; M.blendSrc = THREE.SrcAlphaFactor; M.blendDst = THREE.OneMinusSrcAlphaFactor; M.needsUpdate = true; });
    return obj;
  };

  // ---- thời gian game: mọi hẹn giờ của chiêu thức chạy theo nhịp khung hình, máy chậm thì chậm đều ----
  HK.now = 0;
  // khựng hình (hit-stop) / làm chậm: hệ số nhân thời gian game, đếm ngược theo thời gian thật
  const SLOW = { k: 1, left: 0 };
  HK.slowmo = (k, ms) => { if (SLOW.left <= 0 || k < SLOW.k) SLOW.k = k; SLOW.left = Math.max(SLOW.left, ms); };
  HK.timeK = rdt => { if (SLOW.left <= 0) return 1; SLOW.left -= rdt; const k = SLOW.k; if (SLOW.left <= 0) SLOW.k = 1; return k; };
  const TL = [];
  HK.later = (f, ms) => { TL.push({ t: ms || 0, f }); };
  HK.tickTimers = dt => { for (let i = TL.length - 1; i >= 0; i--) { const e = TL[i]; e.t -= dt; if (e.t <= 0) { TL.splice(i, 1); try { e.f(); } catch (er) { console.error(er); } } } };

  // ---- sự kiện ----
  const EV = {};
  HK.on = (n, f) => (EV[n] = EV[n] || []).push(f);
  HK.emit = (n, ...a) => (EV[n] || []).forEach(f => { try { f(...a); } catch (e) { console.error(e); } });

  // ---- lưu trên trình duyệt (bọc try: khung xem có thể chặn) ----
  HK.ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
    json(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} }
  };

  // ---- cấu hình người chơi ----
  HK.CFG = Object.assign({ gfx: 'auto', shadow: true, dmg: true, auto: true, cam: 1500, fxLow: false, autoBuff: true, test: false }, HK.ls.json('hk.cfg', {}));
  HK.cfgSave = () => HK.ls.set('hk.cfg', JSON.stringify(HK.CFG));

  HK.MOBILE = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (window.matchMedia && matchMedia('(pointer:coarse)').matches);
})(window.HK);
