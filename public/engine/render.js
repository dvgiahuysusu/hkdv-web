/* =====================================================================
   render.js — Three.js: bộ vẽ, cảnh, ánh sáng, bầu trời ngày/đêm,
   camera xoay quanh nhân vật, mức đồ họa tự điều chỉnh theo máy.
   ===================================================================== */
(function (HK) {
  'use strict';
  const R = HK.R = {};

  R.init = function (host) {
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: !HK.MOBILE && (devicePixelRatio || 1) < 1.5, powerPreference: HK.MOBILE ? 'default' : 'high-performance' }); }
    catch (e) { HK.diag && HK.diag('Không tạo được WebGL: ' + e.message); throw e; }
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(innerWidth, innerHeight);
    host.appendChild(renderer.domElement);
    // điện thoại hết bộ nhớ đồ họa: hạ mức đồ họa và báo tải lại
    renderer.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); HK.CFG.gfx = 'thap'; HK.cfgSave(); HK.diag && HK.diag('Thiết bị hết bộ nhớ đồ họa. Đã chuyển đồ họa Thấp, hãy tải lại trang.'); });
    renderer.domElement.addEventListener('webglcontextrestored', () => location.reload());
    R.renderer = renderer;

    const scene = R.scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0xcfd9cf, 3200, 12500);
    const camera = R.camera = new THREE.PerspectiveCamera(34, innerWidth / innerHeight, 20, 30000);
    R.hemi = new THREE.HemisphereLight(0xfff1d8, 0x5b6a3a, 0.95); scene.add(R.hemi);
    const sun = R.sun = new THREE.DirectionalLight(0xffe6c2, 1.05);
    sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -1300, right: 1300, top: 1300, bottom: -1300, near: 10, far: 5000 });
    sun.shadow.bias = -0.0006; sun.shadow.normalBias = 1.5;
    scene.add(sun); scene.add(sun.target);
    R.sky = makeSky(); scene.add(R.sky);
    addEventListener('resize', R.resize);
    addEventListener('orientationchange', () => setTimeout(R.resize, 300));
  };
  R.resize = function () {
    if (!R.renderer) return;
    R.renderer.setSize(innerWidth, innerHeight); R.camera.aspect = innerWidth / innerHeight; R.camera.updateProjectionMatrix();
    HK.emit('resize');
  };

  // ---- bầu trời: dải màu chân trời, mặt trời, mây trôi, sao ban đêm (một shader) ----
  function makeSky() {
    const m = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { uT: { value: 0 }, uNight: { value: 0 }, uSun: { value: new THREE.Vector3(-0.45, 0.55, 0.3).normalize() } },
      vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: [
        'uniform float uT, uNight; uniform vec3 uSun; varying vec3 vD;',
        'float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }',
        'float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }',
        'float fbm(vec2 p){ float s=0.0, a=0.5; for(int i=0;i<5;i++){ s+=a*n(p); p*=2.07; a*=0.5; } return s; }',
        'void main(){',
        '  float y = max(vD.y, 0.0);',
        '  vec3 dayTop = vec3(0.36,0.58,0.82), dayHor = vec3(0.93,0.88,0.76);',
        '  vec3 nTop = vec3(0.02,0.04,0.10), nHor = vec3(0.10,0.12,0.20);',
        '  vec3 top = mix(dayTop, nTop, uNight), hor = mix(dayHor, nHor, uNight);',
        '  vec3 c = mix(hor, top, pow(y, 0.55));',
        '  float s = max(dot(vD, uSun), 0.0);',
        '  c += (1.0-uNight) * (vec3(1.0,0.82,0.55) * pow(s, 9.0) * 0.45 + vec3(1.0,0.95,0.85) * smoothstep(0.9985,0.9995,s));',
        '  c += uNight * vec3(0.85,0.9,1.0) * smoothstep(0.9993,0.9997,dot(vD, normalize(vec3(0.5,0.6,-0.4))));',
        '  if (vD.y > 0.0) {',
        '    vec2 p = vD.xz / (vD.y + 0.18) * 1.6 + vec2(uT*0.000012, uT*0.000005);',
        '    float cl = smoothstep(0.48, 0.82, fbm(p));',
        '    vec3 cc = mix(vec3(1.0,0.97,0.92), vec3(0.18,0.2,0.28), uNight);',
        '    c = mix(c, cc, cl * 0.75 * smoothstep(0.0, 0.25, vD.y));',
        '    float st = step(0.9965, h(floor(vD.xz / (vD.y+0.3) * 220.0)));',
        '    c += uNight * st * (1.0-cl) * smoothstep(0.1,0.4,vD.y);',
        '  }',
        '  gl_FragColor = vec4(c, 1.0);',
        '}'].join('\n')
    });
    const s = new THREE.Mesh(new THREE.SphereGeometry(20000, 32, 16), m); s.frustumCulled = false; s.renderOrder = -10; return s;
  }

  // ---- ngày / đêm (chuyển dần) ----
  R.night = 0; R.nightTarget = 0;
  const DAY = { fog: new THREE.Color(0xcfd9cf), sun: new THREE.Color(0xffe6c2), hemi: new THREE.Color(0xfff1d8), sunI: 1.05, hemiI: 0.95 };
  const NIGHT = { fog: new THREE.Color(0x141c2c), sun: new THREE.Color(0x8ea8ff), hemi: new THREE.Color(0x52608a), sunI: 0.32, hemiI: 0.42 };
  R.setNight = v => { R.nightTarget = v ? 1 : 0; };
  R.updateSky = function (dt) {
    R.night += HK.clamp(R.nightTarget - R.night, -dt / 2500, dt / 2500);
    const k = R.night;
    R.scene.fog.color.copy(DAY.fog).lerp(NIGHT.fog, k);
    R.sun.color.copy(DAY.sun).lerp(NIGHT.sun, k); R.sun.intensity = HK.lerp(DAY.sunI, NIGHT.sunI, k);
    R.hemi.color.copy(DAY.hemi).lerp(NIGHT.hemi, k); R.hemi.intensity = HK.lerp(DAY.hemiI, NIGHT.hemiI, k);
    R.sky.material.uniforms.uNight.value = k; R.sky.material.uniforms.uT.value = HK.now;
    R.sky.position.copy(R.camera.position);
    HK.emit('night', k);
  };

  // ---- camera xoay quanh nhân vật ----
  const cam = HK.cam = { yaw: 0.6, pitch: 0.62, dist: HK.CFG.cam || 1500, min: 500, max: 3600, shake: 0, amp: 7, punch: 0, tx: 0, ty: 0, tz: 0, K: 10, fov0: 34, kEff: 1 };
  // bản 81 — GÓC NHÌN GẦN CHIẾU THẲNG (như VLTK2): camera lùi xa K lần, ống kính hẹp lại K lần → khung hình giữ nguyên,
  // người / cây / nhà ở mép màn hình không còn ngả nghiêng, cảnh không trôi lệch khi đi. cam.dist vẫn là khoảng cách "quy đổi"
  // (phóng to / thu nhỏ như cũ); khoảng cách thật = cam.dist × K. Tắt: CFG.ortho = false (Cài đặt → Góc nhìn chiếu thẳng).
  R.kNow = 1; R.fogOff = 0;
  R.setK = function (K, D) {
    const c = R.camera; if (!c) return; K = K > 1 ? K : 1;
    const f = K > 1 ? 2 * Math.atan(Math.tan((cam.fov0 || 34) * Math.PI / 360) / K) * 180 / Math.PI : (cam.fov0 || 34);
    const nr = K > 1 && D ? Math.max(20, D - 5000) : 20, fr = K > 1 && D ? D + 26000 : 30000;
    if (Math.abs(c.fov - f) > 1e-6 || c.near !== nr || c.far !== fr) { c.fov = f; c.near = nr; c.far = fr; c.updateProjectionMatrix(); }
    R.kNow = cam.kEff = K;
    if (R.sky) R.sky.scale.setScalar(K > 1 && D ? (D + 12000) / 20000 : 1);
  };
  R.updateCamera = function (dt, x, y, z) {
    const k = 1 - Math.exp(-dt / 90);
    cam.tx += (x - cam.tx) * k; cam.ty += (y - cam.ty) * k; cam.tz += (z - cam.tz) * k;
    const K = HK.CFG.ortho === false ? 1 : (cam.K || 1), d0 = cam.dist * (1 - cam.punch), cy0 = cam.ty + 90, cp = Math.cos(cam.pitch), dist = d0 * K;
    cam.punch *= Math.exp(-dt / 110); if (cam.punch < 0.001) cam.punch = 0;
    const cx = cam.tx + Math.sin(cam.yaw) * cp * dist, cz = cam.tz + Math.cos(cam.yaw) * cp * dist;
    let cy = cy0 + Math.sin(cam.pitch) * dist; if (HK.world && K === 1) cy = Math.max(cy, HK.world.height(cx, cz) + 60);   // camera chiếu thẳng ở rất cao, không cần tránh đất
    const sh = cam.shake > 0 ? Math.min(1, cam.shake / 200) * cam.amp : 0; if (cam.shake > 0) cam.shake -= dt; else cam.amp = 0;
    R.camera.position.set(cx + HK.rnd(-sh, sh), cy + HK.rnd(-sh, sh), cz);
    R.camera.lookAt(cam.tx, cy0, cam.tz);
    R.setK(K, dist); R.fogOff = K > 1 ? dist - d0 : 0;   // sương mù tính từ camera: bù phần camera lùi xa
    R.sun.position.set(cam.tx - 900, cam.ty + 1600, cam.tz + 500); R.sun.target.position.set(cam.tx, cam.ty, cam.tz);
  };
  // rung màn hình nhẹ (bản 9.11): biên độ ~1/3, ngắn hơn, tối đa 5; giật camera còn 35%
  R.shakeK = 0;   // bản 9.12: tắt rung (người chơi báo lag, khựng)
  R.shake = (ms, amp) => { if (!R.shakeK) return; ms = (ms || 0) * 0.6; const A = Math.min(5, (amp || 7) * R.shakeK); cam.shake = Math.max(cam.shake, ms); cam.amp = Math.max(cam.shake > ms ? cam.amp : 0, A); };
  R.punch = k => { };   // tắt giật camera   // camera giật vào gần rồi bật ra

  const v3 = new THREE.Vector3();
  R.toScreen = (x, y, z) => { v3.set(x, y, z).project(R.camera); return { x: (v3.x + 1) / 2 * innerWidth, y: (1 - v3.y) / 2 * innerHeight, ok: v3.z < 1 && v3.z > -1 }; };


  // ---- TOẢ SÁNG (bloom): vẽ cảnh vào ảnh tạm, lọc phần sáng, làm nhoè 2 tầng rồi ghép lại ----
  // Hiệu ứng cộng sáng (lửa, sét, trận đồ…) sẽ có quầng sáng long lanh. Tắt ở mức đồ họa Thấp.
  const BL = R.bloom = { on: false, strength: 0.32, th: 0.93, knee: 0.12 };   // bản 372: toả sáng dịu hơn nữa (trước 0.6 / 0.87) — bớt quầng loé quanh hiệu ứng chiêu   // bản 9.11: dịu hơn để hiệu ứng không trắng xoá
  const FSQ_VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
  function blInit() {
    if (BL.ready) return; BL.ready = true;
    const r = R.renderer, gl2 = !!(r.capabilities && r.capabilities.isWebGL2);
    const mk = (w, h) => { const t = new THREE.WebGLRenderTarget(w, h, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false }); t.texture.generateMipmaps = false; return t; };
    BL.scene = gl2 && !HK.MOBILE && THREE.WebGLMultisampleRenderTarget ? new THREE.WebGLMultisampleRenderTarget(4, 4, { samples: 4 }) : new THREE.WebGLRenderTarget(4, 4, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    BL.scene.texture.encoding = THREE.sRGBEncoding; BL.scene.texture.generateMipmaps = false;
    BL.a = mk(4, 4); BL.b = mk(4, 4); BL.c = mk(4, 4); BL.d = mk(4, 4);
    BL.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); BL.sc = new THREE.Scene();
    BL.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); BL.quad.frustumCulled = false; BL.sc.add(BL.quad);
    const M = (fs, u) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: FSQ_VS, fragmentShader: fs, depthTest: false, depthWrite: false });
    BL.bright = M('uniform sampler2D t; uniform float th, knee; uniform vec2 px; varying vec2 vUv; vec3 s(vec2 o){ vec3 c = max(texture2D(t, vUv + o).rgb, vec3(0.0)); float l = max(c.r, max(c.g, c.b)); return c * smoothstep(th, th + knee, l); }'
      + ' void main(){ vec3 c = (s(vec2(-px.x,-px.y)) + s(vec2(px.x,-px.y)) + s(vec2(-px.x,px.y)) + s(vec2(px.x,px.y))) * 0.25; gl_FragColor = vec4(c, 1.0); }', { t: { value: null }, th: { value: BL.th }, knee: { value: BL.knee }, px: { value: new THREE.Vector2() } });
    BL.blur = M('uniform sampler2D t; uniform vec2 dir; varying vec2 vUv; void main(){ vec3 c = texture2D(t, vUv).rgb * 0.2270270270;'
      + ' c += (texture2D(t, vUv + dir * 1.3846153846).rgb + texture2D(t, vUv - dir * 1.3846153846).rgb) * 0.3162162162;'
      + ' c += (texture2D(t, vUv + dir * 3.2307692308).rgb + texture2D(t, vUv - dir * 3.2307692308).rgb) * 0.0702702703; gl_FragColor = vec4(c, 1.0); }', { t: { value: null }, dir: { value: new THREE.Vector2() } });
    BL.comp = M('uniform sampler2D t, b1, b2; uniform float k; varying vec2 vUv; void main(){ vec3 c = texture2D(t, vUv).rgb; vec3 b = (texture2D(b1, vUv).rgb * 0.7 + texture2D(b2, vUv).rgb * 1.1) * k;'
      + ' gl_FragColor = vec4(1.0 - (1.0 - c) * (1.0 - min(b, vec3(1.0))) + max(b - 1.0, 0.0) * 0.3, 1.0); }', { t: { value: null }, b1: { value: null }, b2: { value: null }, k: { value: BL.strength } });
  }
  function blSize() {
    const v = R.renderer.getDrawingBufferSize(new THREE.Vector2()), w = Math.max(4, v.x | 0), h = Math.max(4, v.y | 0);
    if (BL.w === w && BL.h === h && BL.lw === BL.lite) return; BL.w = w; BL.h = h; BL.lw = BL.lite;
    BL.scene.setSize(w, h); const sh = BL.lite ? 1 : 0, w2 = Math.max(2, w >> (1 + sh)), h2 = Math.max(2, h >> (1 + sh)), w4 = Math.max(2, w >> (2 + sh)), h4 = Math.max(2, h >> (2 + sh));
    BL.a.setSize(w2, h2); BL.b.setSize(w2, h2); BL.c.setSize(w4, h4); BL.d.setSize(w4, h4);
  }
  function pass(mat, target) { BL.quad.material = mat; R.renderer.setRenderTarget(target); R.renderer.render(BL.sc, BL.cam); }
  // ---- chụp toàn bản đồ bằng camera trực giao cùng góc nhìn trong game (dùng cho bản đồ lớn / nhỏ) ----
  R.mapShot = function (W, H, pitch, hide) {
    const r = R.renderer, sc = R.scene, sp = Math.sin(pitch), cp = Math.cos(pitch);
    const sx = HK.MOBILE ? 1536 : 2048, sy = Math.round(sx * H * sp / W);
    let rt = null;
    const saved = { near: sc.fog.near, far: sc.fog.far, sky: R.sky.visible, bg: sc.background };
    const hidden = (hide || []).filter(o => o && o.visible); hidden.forEach(o => o.visible = false);
    try {
      rt = new THREE.WebGLRenderTarget(sx, sy, { depthBuffer: true }); rt.texture.encoding = THREE.sRGBEncoding;
      const cam = new THREE.OrthographicCamera(-W / 2, W / 2, H * sp / 2, -H * sp / 2, 10, 60000);
      cam.position.set(W / 2, 30000 * sp, H / 2 + 30000 * cp); cam.lookAt(W / 2, 0, H / 2); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
      sc.fog.near = 1e7; sc.fog.far = 2e7; R.sky.visible = false; sc.background = new THREE.Color(0x2a3a20);
      r.setRenderTarget(rt); r.clear(); r.render(sc, cam);
      const buf = new Uint8Array(sx * sy * 4); r.readRenderTargetPixels(rt, 0, 0, sx, sy, buf);
      const cv = document.createElement('canvas'); cv.width = sx; cv.height = sy; const g = cv.getContext('2d'), img = g.createImageData(sx, sy);
      for (let y = 0; y < sy; y++) img.data.set(buf.subarray((sy - 1 - y) * sx * 4, (sy - y) * sx * 4), y * sx * 4);
      g.putImageData(img, 0, 0);
      return cv;
    } catch (e) { console.warn('Không chụp được bản đồ:', e); return null; }
    finally {
      r.setRenderTarget(null); if (rt) rt.dispose();
      sc.fog.near = saved.near; sc.fog.far = saved.far; R.sky.visible = saved.sky; sc.background = saved.bg; hidden.forEach(o => o.visible = true);
    }
  };
  R.render = function () {
    const f = R.scene && R.scene.fog, fo = R.kNow > 1 ? R.fogOff : 0;
    if (!f || !fo) return draw();
    const n0 = f.near, f0 = f.far; f.near += fo; f.far += fo;
    try { draw(); } finally { f.near = n0; f.far = f0; }
  };
  function draw() {
    const r = R.renderer;
    if (R.alt && !R.alt.rect) { r.setRenderTarget(null); r.render(R.alt.scene, R.alt.camera); return; }   // cảnh hội thoại: chỉ vẽ cảnh riêng
    if (R.alt && R.alt.rect) {   // bảng hành trang: vẽ làng bình thường rồi vẽ nhân vật vào ô giữa bảng
      const A = R.alt, q = A.rect, H = r.domElement.clientHeight || innerHeight;
      r.setRenderTarget(null); r.render(R.scene, R.camera);
      r.setScissorTest(true); r.setScissor(q.x, H - q.y - q.h, q.w, q.h); r.setViewport(q.x, H - q.y - q.h, q.w, q.h);
      const ac = r.autoClear; r.autoClear = false; r.clear(true, true, true); r.render(A.scene, A.camera); r.autoClear = ac;
      r.setScissorTest(false); r.setViewport(0, 0, r.domElement.clientWidth || innerWidth, H); return;
    }
    if (!BL.on || BL.bad) { r.render(R.scene, R.camera); return; }
    try { blInit(); blSize(); } catch (e) { console.warn('Tắt toả sáng:', e); BL.bad = true; r.setRenderTarget && r.setRenderTarget(null); r.render(R.scene, R.camera); return; }
    r.setRenderTarget(BL.scene); r.render(R.scene, R.camera);
    BL.bright.uniforms.t.value = BL.scene.texture; BL.bright.uniforms.px.value.set(0.5 / BL.w, 0.5 / BL.h); pass(BL.bright, BL.a);
    const bl = BL.blur.uniforms;
    bl.t.value = BL.a.texture; bl.dir.value.set(1 / BL.a.width, 0); pass(BL.blur, BL.b);
    bl.t.value = BL.b.texture; bl.dir.value.set(0, 1 / BL.a.height); pass(BL.blur, BL.a);
    bl.t.value = BL.a.texture; bl.dir.value.set(2 / BL.c.width, 0); pass(BL.blur, BL.c);
    bl.t.value = BL.c.texture; bl.dir.value.set(0, 2 / BL.c.height); pass(BL.blur, BL.d);
    if (!BL.lite) { bl.t.value = BL.d.texture; bl.dir.value.set(1.5 / BL.c.width, 0); pass(BL.blur, BL.c);
      bl.t.value = BL.c.texture; bl.dir.value.set(0, 1.5 / BL.c.height); pass(BL.blur, BL.d); }
    const cu = BL.comp.uniforms; cu.t.value = BL.scene.texture; cu.b1.value = BL.a.texture; cu.b2.value = BL.d.texture; cu.k.value = BL.strength * (BL.lite ? 0.7 : 1) * (1 - R.night * 0.15); BL.bright.uniforms.th.value = BL.lite ? 0.9 : BL.th;
    pass(BL.comp, null);
  };

  // ---- mức đồ họa ----
  const GFX = R.GFX = { lv: 'vua', names: { thap: 'Thấp', vua: 'Vừa', cao: 'Cao' }, acc: 0, n: 0, auto: true, checks: 0 };
  R.applyGfx = function (lv) {
    GFX.lv = lv; const r = R.renderer, dpr = devicePixelRatio || 1;
    r.setPixelRatio(lv === 'thap' ? Math.min(dpr, HK.MOBILE ? 0.75 : 1) : lv === 'vua' ? Math.min(dpr, 1) : Math.min(dpr, 1.6));
    const sh = HK.CFG.shadow && lv !== 'thap';
    r.shadowMap.enabled = sh; R.sun.castShadow = sh;
    const ms = lv === 'cao' ? 2048 : 1024; if (R.sun.shadow.mapSize.x !== ms) { R.sun.shadow.mapSize.set(ms, ms); if (R.sun.shadow.map) { R.sun.shadow.map.dispose(); R.sun.shadow.map = null; } }
    R.scene.fog.far = lv === 'thap' ? 8000 : 12500;
    BL.on = HK.CFG.bloom !== false; BL.lite = lv === 'thap';
    R.scene.traverse(o => { if (o.material) { const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach(m => m.needsUpdate = true); } });
    HK.emit('gfx', lv); R.resize();
  };
  R.startGfx = function () {
    GFX.auto = HK.CFG.gfx === 'auto';
    R.applyGfx(GFX.auto ? (HK.ls.get('hk.gfxAuto') || (HK.MOBILE ? 'thap' : 'vua')) : HK.CFG.gfx);
  };
  // đo khung hình: chậm thì hạ, rất nhanh thì nâng (chỉ khi để Tự động)
  R.gfxMeter = function (dt) {
    if (!GFX.auto) return; GFX.acc += dt; GFX.n++;
    if (GFX.acc < 4000) return; const fps = GFX.n * 1000 / GFX.acc; GFX.acc = 0; GFX.n = 0; GFX.checks++;
    const order = ['thap', 'vua', 'cao'], i = order.indexOf(GFX.lv);
    if (fps < 34 && i > 0) { R.applyGfx(order[i - 1]); HK.ls.set('hk.gfxAuto', GFX.lv); }
    else if (fps < 26 && i === 0 && BL.on) { BL.on = false; HK.diag && console.info('Máy yếu: tạm tắt toả sáng'); }
    else if (fps > 57 && i < 2 && GFX.checks < 4 && !HK.MOBILE) { R.applyGfx(order[i + 1]); HK.ls.set('hk.gfxAuto', GFX.lv); }
  };
})(window.HK);
