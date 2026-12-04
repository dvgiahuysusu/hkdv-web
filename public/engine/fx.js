/* =====================================================================
   fx.js — thư viện hiệu ứng tự vẽ bằng shader (không dùng file hiệu ứng game cũ).
   Mỗi hàm tạo một hiệu ứng tự sống/tự tắt, quản lý chung bằng HK.fx.update(dt).
     trail   : vệt vũ khí (dải sáng nối gốc–mũi vũ khí theo thời gian)
     ring    : vòng hoa văn trống đồng lan trên mặt đất
     crack   : vết nứt đất nóng đỏ
     spikes  : cọc / trụ đất trồi lên
     burst   : hạt (tia lửa, bụi đất, than hồng)
     arc     : nhát chém hình trăng khuyết quét qua
     crescent: sóng trăng khuyết bay (đạn)
     flag    : cờ đỏ cắm xuống, tung bay rồi tan
     aura    : hào quang lửa + vòng trống quay dưới chân (chiêu trạng thái)
     flash   : chớp sáng tại điểm trúng
   ===================================================================== */
(function (HK) {
  'use strict';
  const FX = HK.fx = { list: [], max: 170 };
  const scene = () => HK.R.scene;
  const col = c => c instanceof THREE.Color ? c : new THREE.Color(c);
  const NOISE = [
    'float hh(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }',
    'float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(hh(i),hh(i+vec2(1,0)),f.x), mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x), f.y); }'
  ].join('\n');
  const VS_UV = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }';

  // độ sáng chung của hiệu ứng tự vẽ (bản 9.11): nhân độ trong suốt lúc vẽ, không đổi giá trị gốc
  FX.dim = 0.82;
  FX.life = 3000;
  // ---- bản 365: CHỐNG CHÓI (chủ dự án 13/11: "bỏ hết các hiệu ứng cháy sáng lấp lánh của các phái, nhiều skill ra một lượt trắng xoá chẳng thấy gì") ----
  //  1) Hiệu ứng chiêu thức (FX.glare.skill > 0: đang chạy hàm hiệu ứng của chiêu, hoặc vật do chiêu tạo ra) KHÔNG còn chớp sáng (flash),
  //     kim tuyến lấp lánh (glitter), đèn rọi (light), chớp màn hình (screen).
  //  2) Bộ hãm sáng chung: càng nhiều hiệu ứng cùng lúc (tự vẽ + .3e VLTK2 / Nguyệt Ảnh) thì mỗi hiệu ứng càng mờ đi
  //     (g = (n0 / n)^pw, thấp nhất min) → vẫn thấy hình chiêu, không cộng dồn thành mảng trắng. Tắt: HK.fx.glare.on = false.
  // bản 370: chủ dự án tắt bộ hãm sáng (mục 2) — "skill sẽ nhìn không đẹp nữa". Bật lại: HK.fx.glare.hold = true. Mục 1 (bỏ chớp / lấp lánh) giữ nguyên.
  // bản 374: mọi shader hiệu ứng kết thúc bằng gl_FragColor = max(gl_FragColor, 0) — điểm ảnh NaN (pow số âm, chia 0…) không còn thành vệt đen trên card đồ hoạ thật
  const GL = FX.glare = { on: true, hold: false, n0: 60, pw: 1.5, min: 0.2, g: 1, u: { value: 1 }, skill: 0, n: 0 };
  FX.noGlare = o => GL.on && (GL.skill > 0 || !!(o && o.skill));
  // bản 372 (chủ dự án 13/11, xem clip VLTK2: "hiệu ứng skill nhỏ hơn, màu rực rỡ nhưng ít mảng lấp lánh loé sáng"):
  //  hiệu ứng tự vẽ tạo trong ngữ cảnh chiêu nhỏ lại GL.size (bán kính, cỡ hạt, chiều cao, chiều dài) và bớt hạt GL.parts (tia lửa, bụi sáng).
  GL.size = 0.7; GL.parts = 0.55; GL.e3 = 0.72;   // e3: cỡ hiệu ứng .3e (vl2.js VL.play)
  const SZ = () => GL.on && GL.skill > 0 ? GL.size : 1, NZ = () => GL.on && GL.skill > 0 ? GL.parts : 1;
  FX.SZ = SZ;
  const dimB = (r, sc, cam, g, m) => { if (m && m.transparent) { m.__op = m.opacity; m.opacity *= FX.dim * GL.g; } };
  const dimA = (r, sc, cam, g, m) => { if (m && m.__op != null) { m.opacity = m.__op; m.__op = null; } };
  // vật liệu shader tự viết không dùng opacity: chèn hệ số hãm sáng vào cuối shader (một lần cho mỗi vật liệu)
  const glareShader = m => { if (!m || !m.isShaderMaterial || m.__hkG || !m.fragmentShader) return; m.__hkG = 1; const fs = m.fragmentShader, i = fs.lastIndexOf('}'); if (i < 0) return;
    m.uniforms = m.uniforms || {}; m.uniforms.hkG = GL.u; m.fragmentShader = 'uniform float hkG;\n' + fs.slice(0, i) + '\ngl_FragColor = max(gl_FragColor, vec4(0.0)) * hkG;\n' + fs.slice(i); m.needsUpdate = true; };
  const dimObj = o => o.traverse(c => { if ((c.isMesh || c.isSprite || c.isPoints || c.isLine) && !c.__dim) { c.__dim = 1; c.onBeforeRender = dimB; c.onAfterRender = dimA; (Array.isArray(c.material) ? c.material : [c.material]).forEach(glareShader); } });
  FX.add = o => { if (GL.skill > 0) o.sk = 1; FX.list.push(o); if (o.obj) { scene().add(o.obj); dimObj(o.obj); } return o; };
  FX.update = function (dt) {
    FX.ptScale = innerHeight * HK.R.renderer.getPixelRatio() / (2 * Math.tan(HK.R.camera.fov * Math.PI / 360));
    if (FX.tickLights) FX.tickLights(dt);
    { let n = 0; for (const o of FX.list) if (o.obj) n++; n += HK.VL && HK.VL.liveN ? HK.VL.liveN() : 0; GL.n = n;   // bộ hãm sáng
      const tg = !GL.on || !GL.hold || n <= GL.n0 ? 1 : Math.max(GL.min, Math.pow(GL.n0 / n, GL.pw)); GL.g += (tg - GL.g) * Math.min(1, dt / (tg < GL.g ? 80 : 600)); GL.u.value = GL.g; }
    for (let i = FX.list.length - 1; i >= 0; i--) {
      const o = FX.list[i]; let alive = false; const sk0 = GL.skill; if (o.sk) GL.skill = sk0 + 1;
      try { alive = o.update(dt); } catch (e) { console.error(e); } GL.skill = sk0;
      // bản 9.13: hiệu ứng chiêu tự vẽ không đọng lại trên đất quá FX.life ms (trừ hào quang / vệt vũ khí có stop/end)
      if (alive && !o.keep && !o.stop && !o.end && (o._age = (o._age || 0) + dt) > FX.life) alive = false;
      if (!alive) { FX.list.splice(i, 1); if (o.obj) { scene().remove(o.obj); dispose(o.obj); } }
    }
  };
  FX.busy = () => FX.list.length > (HK.CFG.fxLow ? 60 : (HK.R.GFX && HK.R.GFX.lv === 'thap') ? 100 : FX.max);
  function dispose(o) { o.traverse(c => { if (c.geometry && !c.geometry.__shared) c.geometry.dispose(); if (c.material && !c.material.__shared) c.material.dispose(); }); }

  // ================= vệt vũ khí =================
  const TRAIL_FS = [
    'uniform vec3 uC1, uC2; varying float vA, vS;',
    'void main(){ float st = 0.75 + 0.25 * sin(vA * 40.0 + vS * 9.0); float a = pow(max(0.0,1.0-vA),1.5) * smoothstep(0.0,0.4,vS) * (0.5 + 0.5*vS) * st;',
    '  vec3 c = mix(uC2, uC1, smoothstep(0.45,1.0,vS)) + vec3(1.0)*(pow(vS,10.0)*1.2 + pow(vS,3.0)*0.25)*(1.0-vA);',
    '  gl_FragColor = vec4(c*a, a); }'].join('\n');
  FX.trail = function (sample, o) {
    o = o || {}; const N = o.n || 22, life = o.life || 200;
    const pos = new Float32Array(N * 6), A = new Float32Array(N * 2), S = new Float32Array(N * 2), idx = [];
    for (let i = 0; i < N; i++) { S[i * 2] = 0; S[i * 2 + 1] = 1; }
    for (let i = 0; i < N - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aA', new THREE.BufferAttribute(A, 1)); g.setAttribute('aS', new THREE.BufferAttribute(S, 1)); g.setIndex(idx);
    const m = new THREE.ShaderMaterial({ uniforms: { uC1: { value: col(o.color || 0xffd28a) }, uC2: { value: col(o.color2 || 0xc0281c) } },
      vertexShader: 'attribute float aA, aS; varying float vA, vS; void main(){ vA = aA; vS = aS; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: TRAIL_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 5;
    const smp = [], va = new THREE.Vector3(), vb = new THREE.Vector3();
    const h = { obj: mesh, on: true, t: 0, stop() { h.on = false; },
      update(dt) {
        h.t += dt;
        if (h.on && sample(va, vb)) smp.unshift({ a: va.clone(), b: vb.clone(), t: h.t });
        while (smp.length && h.t - smp[smp.length - 1].t > life) smp.pop();
        if (smp.length > N) smp.length = N;
        if (smp.length < 2) { mesh.visible = false; return h.on; }
        mesh.visible = true;
        for (let i = 0; i < N; i++) {
          const s = smp[Math.min(i, smp.length - 1)], k = i * 6;
          pos[k] = s.a.x; pos[k + 1] = s.a.y; pos[k + 2] = s.a.z; pos[k + 3] = s.b.x; pos[k + 4] = s.b.y; pos[k + 5] = s.b.z;
          const ag = i >= smp.length ? 1 : (h.t - s.t) / life; A[i * 2] = A[i * 2 + 1] = ag;
        }
        g.attributes.position.needsUpdate = true; g.attributes.aA.needsUpdate = true; g.computeBoundingSphere();
        return true;
      } };
    return FX.add(h);
  };
  // vệt theo vũ khí của nhân vật trong một khoảng thời gian
  FX.weaponTrail = function (actor, i, ms, o) {
    const tr = FX.trail((a, b) => { if (!actor.root.parent) return false; actor.root.updateMatrixWorld(true); return actor.base(i, a) && actor.tip(i, b); }, o);
    HK.later(() => tr.stop(), ms); return tr;
  };

  // ================= vòng trống đồng trên mặt đất =================
  const RING_FS = [
    'uniform sampler2D uMap; uniform float uP, uRot, uBand, uO, uT; uniform vec3 uC1, uC2; varying vec2 vUv;',
    'float hh(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }',
    'void main(){ vec2 p = vUv - 0.5; float r = length(p) * 2.0; if (r > 1.0) discard;',
    '  float s = sin(uRot), c = cos(uRot); vec2 q = mat2(c,-s,s,c) * p + 0.5;',
    '  float m = texture2D(uMap, q).a;',
    '  float gw = (texture2D(uMap, q + vec2(0.008, 0.0)).a + texture2D(uMap, q - vec2(0.008, 0.0)).a + texture2D(uMap, q + vec2(0.0, 0.008)).a + texture2D(uMap, q - vec2(0.0, 0.008)).a',
    '    + texture2D(uMap, q + vec2(0.016, 0.016)).a + texture2D(uMap, q - vec2(0.016, 0.016)).a + texture2D(uMap, q + vec2(0.016, -0.016)).a + texture2D(uMap, q - vec2(0.016, -0.016)).a) * 0.125;',
    '  float edge = smoothstep(uP - 0.06, uP, r) * (1.0 - smoothstep(uP, uP + 0.015, r));',
    '  float body = uBand > 0.0 ? smoothstep(uP - uBand, uP, r) * step(r, uP) : step(r, uP);',
    '  float ang = atan(p.y, p.x); float sw = pow(max(0.0, cos(ang - uT * 0.0025)), 16.0) + pow(max(0.0, cos(ang + 3.1416 - uT * 0.0025)), 16.0);',
    '  vec2 cell = floor(q * 70.0); float tw = step(0.9, hh(cell)) * (0.5 + 0.5 * sin(uT * 0.012 + hh(cell + 3.1) * 40.0));',
    '  float a = (m * body * (0.65 + sw * 0.6) + gw * body * 0.3 + edge * 0.6 + tw * m * body * 1.2) * uO;',
    '  vec3 col = mix(uC2, uC1, clamp(m*0.6 + edge + sw * m * 0.5, 0.0, 1.0)) + vec3(1.0) * (tw * m * 0.9 + sw * m * 0.35 + edge * 0.25);',
    '  gl_FragColor = vec4(col * a, a); }'].join('\n');
  FX.ring = function (x, z, o) {
    o = o || {}; const R = (o.r || 300) * SZ(), dur = o.dur || 700, y = (o.y != null ? o.y : HK.world.height(x, z)) + 3;
    const m = new THREE.ShaderMaterial({ uniforms: { uMap: { value: o.map || HK.art.drumMask() }, uP: { value: 0 }, uRot: { value: o.rot || 0 }, uBand: { value: o.band || 0 }, uO: { value: 1 }, uT: { value: Math.random() * 9000 }, uC1: { value: col(o.color || 0xffd480) }, uC2: { value: col(o.color2 || 0xc0281c) } },
      vertexShader: VS_UV, fragmentShader: RING_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4 });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(R * 2, R * 2), m); mesh.rotation.x = -Math.PI / 2; mesh.position.set(x, y, z); mesh.renderOrder = 3;
    const U = m.uniforms, spin = o.spin || 0.0006, grow = o.grow || 0.35; let t = 0;
    return FX.add({ obj: mesh, follow: o.follow, update(dt) {
      t += dt; const k = t / dur; if (k >= 1) return false;
      const gk = Math.min(1, k / grow); U.uP.value = 1 - Math.pow(1 - gk, 3); U.uRot.value += spin * dt; U.uT.value += dt; U.uO.value = (k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4) * Math.min(1, t / 90);
      if (!this.gl && gk >= 1 && R > 140) { this.gl = 1; const fx = this.follow ? this.follow.x : x, fz = this.follow ? this.follow.z : z; FX.glitter(fx, HK.world.height(fx, fz) + 20, fz, { color: o.color || 0xffe8b0, r0: R * 0.85, n: Math.min(26, 8 + R / 25), up1: 0.08, life: 1200 }); }
      if (this.follow) mesh.position.set(this.follow.x, HK.world.height(this.follow.x, this.follow.z) + 3, this.follow.z);
      return true; } });
  };

  // ================= vết nứt đất =================
  const CRACK_FS = [
    NOISE, 'uniform float uP, uO, uHeat, uSeed; varying vec2 vUv;',
    'void main(){ vec2 p = vUv - 0.5; float r = length(p) * 2.0; if (r > 1.0 || r > uP) discard;',
    '  float a = atan(p.y, p.x); float best = 1.0;',
    '  for (int k = 0; k < 9; k++) { float fk = float(k); float ak = fk * 0.698 + hh(vec2(fk, uSeed)) * 0.5 + sin(r * 11.0 + fk * 3.1) * 0.12 + (vn(vec2(r*9.0, fk+uSeed))-0.5)*0.25;',
    '    float d = abs(sin((a - ak) * 0.5)) * r; best = min(best, d / (0.012 + 0.03 * (1.0 - r))); }',
    '  float line = 1.0 - smoothstep(0.4, 1.0, best);',
    '  float ring = smoothstep(0.06, 0.0, abs(r - uP*0.92)) * 0.5;',
    '  float al = max(line, ring) * (1.0 - smoothstep(0.75, 1.0, r)) * uO + smoothstep(0.35,0.0,r)*0.35*uO;',
    '  vec3 hot = mix(vec3(1.0,0.35,0.08), vec3(1.0,0.86,0.5), line*line);',
    '  vec3 c = mix(vec3(0.09,0.05,0.03), hot, uHeat * line);',
    '  gl_FragColor = vec4(c, al); }'].join('\n');
  FX.crack = function (x, z, o) {
    o = o || {}; const R = (o.r || 320) * SZ(), dur = o.dur || 2200;
    const m = new THREE.ShaderMaterial({ uniforms: { uP: { value: 0 }, uO: { value: 1 }, uHeat: { value: 1 }, uSeed: { value: Math.random() * 50 } }, vertexShader: VS_UV, fragmentShader: CRACK_FS, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(R * 2, R * 2), m); mesh.rotation.x = -Math.PI / 2; mesh.position.set(x, HK.world.height(x, z) + 2, z); mesh.renderOrder = 2;
    const U = m.uniforms; let t = 0;
    return FX.add({ obj: mesh, update(dt) { t += dt; const k = t / dur; if (k >= 1) return false; U.uP.value = Math.min(1, t / 160); U.uHeat.value = Math.max(0, 1 - k * 1.6); U.uO.value = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3; return true; } });
  };


  // ================= vết cháy lửa địa ngục trên mặt đất (vòng lửa nhấp nháy, viền than) =================
  const SCORCH_FS = [NOISE, 'uniform float uP, uO, uT, uSeed; uniform vec3 uC1, uC2; varying vec2 vUv;',
    'void main(){ vec2 p = (vUv - 0.5) * 2.0; float r = length(p); if (r > 1.0) discard;',
    '  float a = atan(p.y, p.x); float t = uT * 0.001;',
    '  float n = vn(vec2(a * 2.5 + uSeed, r * 5.0 - t * 1.5)) * 0.6 + vn(vec2(p * 7.0 + t * 0.5 + uSeed)) * 0.4;',
    '  float edge = r / max(uP, 0.001); if (edge > 1.0) discard;',
    '  float burnt = (1.0 - smoothstep(0.55, 1.0, edge + (n - 0.5) * 0.45)) * (0.55 + 0.35 * n);',
    '  float veins = pow(1.0 - abs(sin(a * 6.0 + n * 5.0 + r * 4.0)), 18.0) * smoothstep(0.08, 0.3, r) * (1.0 - smoothstep(0.75, 1.0, edge));',
    '  float rim = smoothstep(0.7, 0.92, edge + (n - 0.5) * 0.3) * (1.0 - smoothstep(0.92, 1.0, edge));',
    '  float glow = clamp(veins * 1.2 + rim * 0.9, 0.0, 1.0) * (0.75 + 0.25 * sin(t * 9.0 + r * 6.0));',
    '  vec3 c = mix(vec3(0.07, 0.025, 0.02), uC2, burnt * 0.35); c = mix(c, uC1, glow);',
    '  float al = clamp(max(burnt * 0.78, glow), 0.0, 1.0) * uO;',
    '  gl_FragColor = vec4(c, al); }'].join('\n');
  FX.scorch = function (x, z, o) {
    o = o || {}; const R = (o.r || 300) * SZ(), dur = o.dur || 1800;
    const m = new THREE.ShaderMaterial({ uniforms: { uP: { value: 0 }, uO: { value: 1 }, uT: { value: 0 }, uSeed: { value: Math.random() * 30 }, uC1: { value: col(o.color || 0xff7a3a) }, uC2: { value: col(o.color2 || 0x5a0404) } },
      vertexShader: VS_UV, fragmentShader: SCORCH_FS, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(R * 2, R * 2), m); mesh.rotation.x = -Math.PI / 2; mesh.position.set(x, HK.world.height(x, z) + 2.5, z); mesh.renderOrder = 2;
    const U = m.uniforms; let t = 0;
    return FX.add({ obj: mesh, update(dt) { t += dt; const k = t / dur; if (k >= 1) return false; U.uT.value = HK.now; U.uP.value = Math.min(1, t / (o.growT || 260)); U.uO.value = k < 0.65 ? 1 : 1 - (k - 0.65) / 0.35; return true; } });
  };

  // ================= trụ đất trồi lên =================
  // khối đá nhọn lởm chởm (3 biến thể) và đốt tre — đổ bóng phẳng, màu chuyển từ chân lên ngọn
  const rockGeos = [], bambooG = {};
  function rockGeo(i) {
    if (rockGeos[i]) return rockGeos[i];
    const g = new THREE.IcosahedronGeometry(1, 0), p = g.attributes.position, h = (x, y, z) => { const v = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719 + i * 13.1) * 43758.5453; return v - Math.floor(v); };
    for (let k = 0; k < p.count; k++) { let x = p.getX(k), y = p.getY(k), z = p.getZ(k); const j = 0.75 + h(x, y, z) * 0.5; y = (y + 1) / 2; const tp = 1 - y * 0.82; p.setXYZ(k, x * j * tp, y * (0.9 + h(z, x, y) * 0.25), z * j * tp); }
    g.computeVertexNormals(); const c = new Float32Array(p.count * 3); for (let k = 0; k < p.count; k++) { const y = p.getY(k), v = 0.55 + y * 0.6; c[k * 3] = c[k * 3 + 1] = c[k * 3 + 2] = v; } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.__shared = true; return rockGeos[i] = g;
  }
  function bambooGeo() {
    if (bambooG.g) return bambooG.g; const g = new THREE.CylinderGeometry(0.42, 0.5, 1, 8, 6, false); g.translate(0, 0.5, 0); const p = g.attributes.position, c = new Float32Array(p.count * 3);
    for (let k = 0; k < p.count; k++) { const y = p.getY(k), x = p.getX(k); if (y > 0.99) p.setY(k, 1 + x * 0.35); const node = Math.abs(((y * 6) % 1) - 0) < 0.04 || y < 0.02 ? 0.6 : 1, v = (0.7 + y * 0.4) * node; c[k * 3] = c[k * 3 + 1] = c[k * 3 + 2] = v; }
    g.computeVertexNormals(); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.__shared = true; return bambooG.g = g;
  }
  const spikeMat = {}; const sMat = (hex, flat) => spikeMat[hex + '' + flat] || (spikeMat[hex + '' + flat] = Object.assign(new THREE.MeshLambertMaterial({ color: hex, vertexColors: true, flatShading: flat }), { __shared: true }));
  const spikeGeo = i => rockGeo(i % 3);
  FX.spikes = function (pts, o) {
    o = o || {}; const g = new THREE.Group(), list = [], dur = o.dur || 1500, bam = !!o.bamboo, mat = sMat(o.color || 0x7a5434, !bam), top = sMat(o.top || 0xc9864a, !bam);
    pts.forEach(([x, z, delay], i) => {
      const h = HK.rnd(o.h0 || 70, o.h1 || 150), r = h * (o.thin ? HK.rnd(o.thin * 0.8, o.thin * 1.2) * (bam ? 1 : 1.6) : HK.rnd(0.2, 0.3)), s = new THREE.Mesh(bam ? bambooGeo() : spikeGeo(i), i % 3 ? mat : top);
      s.position.set(x, HK.world.height(x, z) - 4, z); s.rotation.set(HK.rnd(-0.3, 0.3) * (bam ? 0.4 : 1), HK.rnd(0, 6), HK.rnd(-0.3, 0.3) * (bam ? 0.4 : 1)); s.scale.set(r, 0.01, r); s.castShadow = true; g.add(s);
      list.push({ s, h, d: delay || 0 });
    });
    // bụi đất bung ở chân cọc (một đám mây chung cho cả cụm)
    if (pts.length) FX.cloud(0, 0, 0, { kind: o.kind || 'dust', pts: pts.map(p => [p[0], p[1]]), n: Math.min(14, 4 + pts.length), sp: 0.05, up: 0.05, size: 110, life: 1000, color: o.color, color2: o.color2, force: true });
    let t = 0;
    return FX.add({ obj: g, update(dt) {
      t += dt; if (t > dur) return false;
      for (const e of list) { const tt = t - e.d; if (tt < 0) continue; const up = Math.min(1, tt / 120), dn = Math.max(0, (t - dur * 0.7) / (dur * 0.3)); const k = (up < 1 ? 1 - Math.pow(1 - up, 3) * (1 - up * 0.2) : 1); e.s.scale.y = Math.max(0.01, e.h * k * (up < 1 ? 1.12 - 0.12 * up : 1)); e.s.position.y = HK.world.height(e.s.position.x, e.s.position.z) - 4 - e.h * dn * 1.05; }
      return true; } });
  };

  // ================= hạt =================
  const PT_VS = 'attribute float aA, aS, aR; varying float vA, vTw; uniform float uScale, uT, uTw; void main(){ vA = aA; vTw = 1.0 + uTw * sin(uT * (0.012 + aR * 0.02) + aR * 40.0); vec4 mv = modelViewMatrix * vec4(position,1.0); gl_PointSize = aS * uScale / -mv.z * (1.0 + uTw * 0.25 * (vTw - 1.0)); gl_Position = projectionMatrix * mv; }';
  const PT_FS = 'uniform sampler2D uMap; uniform vec3 uC1, uC2; uniform float uA; varying float vA, vTw; void main(){ vec4 t = texture2D(uMap, gl_PointCoord); vec3 c = mix(uC2, uC1, vA) * max(vTw, 0.15) + vec3(1.0) * t.a * pow(max(vA, 0.0), 3.0) * 0.25 * vTw; gl_FragColor = vec4(c * t.rgb, t.a * vA * uA); }';
  FX.burst = function (x, y, z, o) {
    o = o || {}; if (FX.busy() && !o.force) return null;
    const n = Math.max(1, Math.round((o.n || 20) * NZ() * (HK.R.GFX.lv === 'thap' ? 0.5 : 1))), life = o.life || 700;
    const pos = new Float32Array(n * 3), A = new Float32Array(n), S = new Float32Array(n), RR = new Float32Array(n), V = []; for (let i = 0; i < n; i++) RR[i] = Math.random();
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, sp = HK.rnd(o.sp0 != null ? o.sp0 : 0.15, o.sp1 || 0.6), up = HK.rnd(o.up0 != null ? o.up0 : 0.1, o.up1 || 0.5);
      const dx = o.dir ? o.dir.x * HK.rnd(0.6, 1.3) + Math.cos(a) * sp * 0.35 : Math.cos(a) * sp, dz = o.dir ? o.dir.z * HK.rnd(0.6, 1.3) + Math.sin(a) * sp * 0.35 : Math.sin(a) * sp;
      const r0 = o.r0 ? HK.rnd(0, o.r0) : 0;
      pos[i * 3] = x + Math.cos(a) * r0; pos[i * 3 + 1] = y + HK.rnd(0, o.yr || 0); pos[i * 3 + 2] = z + Math.sin(a) * r0;
      V.push([dx, up, dz, HK.rnd(0.7, 1.15) * life]); S[i] = ((o.size || 26) * SZ()) * HK.rnd(0.6, 1.4);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aA', new THREE.BufferAttribute(A, 1)); g.setAttribute('aS', new THREE.BufferAttribute(S, 1)); g.setAttribute('aR', new THREE.BufferAttribute(RR, 1));
    const tw = o.twinkle != null ? o.twinkle : (o.normal ? 0 : (o.tex === 'spark' || o.tex === 'glow' || o.tex === 'star4' || !o.tex) ? 0.55 : 0);
    const m = new THREE.ShaderMaterial({ uniforms: { uT: { value: Math.random() * 1000 }, uTw: { value: tw }, uMap: { value: (HK.art[o.tex || 'spark'])() }, uC1: { value: col(o.color || 0xffe0a0) }, uC2: { value: col(o.color2 || o.color || 0xc0281c) }, uScale: { value: 1 }, uA: { value: o.alpha != null ? o.alpha : 1 } },
      vertexShader: PT_VS, fragmentShader: PT_FS, transparent: true, depthWrite: false, blending: o.normal ? THREE.NormalBlending : THREE.AdditiveBlending });
    const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 6;
    const grav = o.grav != null ? o.grav : 0.0012, drag = o.drag || 0.002; let t = 0;
    return FX.add({ obj: pts, update(dt) {
      t += dt; let any = false; m.uniforms.uScale.value = FX.ptScale; m.uniforms.uT.value += dt;
      for (let i = 0; i < n; i++) {
        const v = V[i], k = t / v[3]; if (k >= 1) { A[i] = 0; continue; } any = true;
        const f = Math.exp(-drag * dt); v[0] *= f; v[2] *= f; v[1] = v[1] * f - grav * dt;
        pos[i * 3] += v[0] * dt; pos[i * 3 + 1] += v[1] * dt; pos[i * 3 + 2] += v[2] * dt;
        A[i] = (1 - k) * (o.fadeIn ? Math.min(1, k * 6) : 1); if (o.grow) S[i] += o.grow * dt;
      }
      g.attributes.position.needsUpdate = true; g.attributes.aA.needsUpdate = true; if (o.grow) g.attributes.aS.needsUpdate = true;
      return any; } });
  };
  FX.dust = (x, z, o) => { o = o || {}; return FX.cloud(x, HK.world.height(x, z) + 10, z, { kind: 'dust', n: Math.max(3, Math.round((o.n || 18) * 0.55)), r0: (o.r0 || 40) * SZ(), sp: (o.sp1 || 0.35) * 0.35, up: 0.03, size: ((o.size || 120) * SZ()) * 1.1, life: o.life || 1100, dir: o.dir ? { x: o.dir.x * 0.4, z: o.dir.z * 0.4 } : null }); };
  FX.sparks = (x, y, z, o) => { o = o || {}; FX.streaks(x, y, z, { color: o.color || 0xffe6a8, color2: o.color2 || 0xe03a1c, n: Math.round((o.n || 14) * 1.2), sp1: (o.sp1 || 0.7) * 1.3, life: (o.life || 420) * 1.1 }); return FX.burst(x, y, z, Object.assign({ tex: 'spark', color: 0xffe6a8, color2: 0xe03a1c, n: 14, size: 34, sp0: 0.2, sp1: 0.7, up0: 0.1, up1: 0.6, grav: 0.0016, life: 420 }, o)); };
  // tia lửa vệt dài theo hướng bay (đường mảnh sáng, nhìn sắc và động hơn hạt tròn)
  FX.streaks = function (x, y, z, o) {
    o = o || {}; if (FX.busy() && !o.force) return null; const n = Math.max(1, Math.round((o.n || 16) * NZ() * (HK.R.GFX.lv === 'thap' ? 0.5 : 1))), life = o.life || 450;
    const pos = new Float32Array(n * 6), colA = new Float32Array(n * 6), V = [], c1 = col(o.color || 0xfff0c0), c2 = col(o.color2 || 0xff6020);
    for (let i = 0; i < n; i++) { const a = Math.random() * TAU, el = HK.rnd(-0.2, 1.0), sp = HK.rnd(o.sp0 || 0.3, o.sp1 || 0.9); V.push([Math.cos(a) * sp * Math.cos(el * 0.6), Math.abs(Math.sin(el)) * sp * 0.9 + 0.1, Math.sin(a) * sp * Math.cos(el * 0.6), HK.rnd(0.6, 1.2) * life, x, y, z]); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(colA, 3));
    const m = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
    const ln = new THREE.LineSegments(g, m); ln.frustumCulled = false; ln.renderOrder = 7; let t = 0; const grav = o.grav != null ? o.grav : 0.0018, L = (o.len || 45) * SZ();
    return FX.add({ obj: ln, update(dt) { t += dt; let any = false;
      for (let i = 0; i < n; i++) { const v = V[i], k = t / v[3], j = i * 6; if (k >= 1) { for (let q = 0; q < 6; q++) colA[j + q] = 0; continue; } any = true;
        v[1] -= grav * dt; const f = Math.exp(-0.0025 * dt); v[0] *= f; v[2] *= f; v[4] += v[0] * dt; v[5] += v[1] * dt; v[6] += v[2] * dt;
        pos[j] = v[4]; pos[j + 1] = v[5]; pos[j + 2] = v[6]; pos[j + 3] = v[4] - v[0] * L; pos[j + 4] = v[5] - v[1] * L; pos[j + 5] = v[6] - v[2] * L;
        const b = (1 - k) * 1.4; colA[j] = Math.min(1, (c1.r + 0.3) * b); colA[j + 1] = Math.min(1, (c1.g + 0.3) * b); colA[j + 2] = Math.min(1, (c1.b + 0.3) * b); colA[j + 3] = c2.r * b * 0.5; colA[j + 4] = c2.g * b * 0.5; colA[j + 5] = c2.b * b * 0.5; }
      g.attributes.position.needsUpdate = true; g.attributes.color.needsUpdate = true; return any; } });
  };
  FX.embers = (x, y, z, o) => FX.burst(x, y, z, Object.assign({ tex: 'glow', color: 0xffc070, color2: 0xd0301a, n: 10, size: 22, sp0: 0.01, sp1: 0.06, up0: 0.08, up1: 0.2, grav: -0.00002, life: 1300, r0: 40, fadeIn: true }, o || {}));

  // ================= nhát chém trăng khuyết =================
  function arcGeo(R, w, len, S) {
    const p = [], uv = [], idx = [];
    for (let i = 0; i <= S; i++) { const u = i / S, a = -len / 2 + u * len; for (const v of [0, 1]) { const r = R - w + v * w; p.push(Math.sin(a) * r, 0, Math.cos(a) * r); uv.push(u, v); } }
    for (let i = 0; i < S; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
  }
  const ARC_FS = [
    NOISE, 'uniform float uP, uO, uDir, uSeed; uniform vec3 uC1, uC2; varying vec2 vUv;',
    'void main(){ float u = uDir > 0.0 ? vUv.x : 1.0 - vUv.x; float v = vUv.y;',
    '  float n = vn(vec2(u * 26.0 + uSeed, v * 4.0)) * 0.6 + vn(vec2(u * 70.0 - uSeed, v * 9.0)) * 0.4;',
    '  float vis = step(u, uP) * smoothstep(uP - 0.8, uP - 0.05, u + (n - 0.5) * 0.25);',
    '  float prof = smoothstep(0.0, 0.8, v) * (1.0 - smoothstep(0.93, 1.0, v));',
    '  float dl = (uP - u) * 12.0; float lead = exp(-dl * dl) * step(u, uP + 0.02) * smoothstep(0.2, 0.9, v);',   // bản 374: pow(số âm) = NaN trên card thật (ANGLE/D3D) → vệt đen
    '  float a = (vis * prof * (0.55 + 0.45 * n) + lead * 0.9) * uO * smoothstep(0.0, 0.08, u);',
    '  vec3 c = mix(uC2, uC1, smoothstep(0.35, 0.95, v) * (0.7 + 0.3 * n)) + vec3(1.0) * (smoothstep(0.82, 0.97, v) * 0.7 * smoothstep(uP - 0.35, uP, u) + lead * 1.3);',
    '  gl_FragColor = vec4(c * a, a); }'].join('\n');
  function arcMat(o) {
    return new THREE.ShaderMaterial({ uniforms: { uP: { value: 0 }, uO: { value: 1 }, uSeed: { value: Math.random() * 50 }, uDir: { value: o.dir || 1 }, uC1: { value: col(o.color || 0xffe7b0) }, uC2: { value: col(o.color2 || 0xc0281c) } },
      vertexShader: VS_UV, fragmentShader: ARC_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  }
  // x,y,z = tâm; yaw = hướng giữa cung; tilt = nghiêng mặt phẳng cung (0 = nằm ngang)
  FX.arc = function (x, y, z, yaw, o) {
    o = o || {}; const R = (o.r || 160) * SZ(), dur = o.dur || 300;
    const m = arcMat(o), mesh = new THREE.Mesh(arcGeo(R, o.w || R * 0.35, o.len || 2.4, 36), m);
    const g = new THREE.Group(); g.add(mesh); g.position.set(x, y, z); g.rotation.order = 'YZX'; g.rotation.set(0, yaw, 0); mesh.rotation.z = o.tilt || 0; mesh.rotation.x = o.pitch || 0; g.renderOrder = 6;
    const U = m.uniforms; let t = 0;
    let gl = 0; const tip = new THREE.Vector3();
    return FX.add({ obj: g, update(dt) { t += dt; const k = t / dur; if (k >= 1) return false; const e = 1 - Math.pow(1 - Math.min(1, k * 1.6), 2.5); U.uP.value = e * 1.7; U.uO.value = k < 0.5 ? 1 : 1 - Math.pow((k - 0.5) / 0.5, 1.5);
      if (!gl && k > 0.25 && R > 120) { gl = 1; const a = yaw + (o.dir || 1) * (o.len || 2.4) * 0.25; tip.set(x + Math.sin(a) * R * 0.9, y, z + Math.cos(a) * R * 0.9); FX.glitter(tip.x, tip.y, tip.z, { color: o.color || 0xfff0c0, n: 8, r0: R * 0.4, life: 700, size: 34 }); }
      return true; } });
  };
  // sóng trăng khuyết bay (dùng làm đạn): trả về đối tượng, kỹ năng tự di chuyển
  FX.crescent = function (o) {
    o = o || {}; const R = (o.r || 90) * SZ();
    const m = arcMat(o); m.uniforms.uP.value = 1.25;
    const mesh = new THREE.Mesh(arcGeo(R, (o.w || 34) * SZ(), o.len || 2.0, 24), m); mesh.position.z = -R + 20; mesh.rotation.z = o.tilt || 0;
    const g = new THREE.Group(); g.add(mesh); g.renderOrder = 6;
    const wq = new THREE.Vector3(); let gq = 0; const h = { obj: g, alive: true, t: 0, end() { h.dying = true; }, update(dt) { h.t += dt; if (h.dying) { m.uniforms.uO.value -= dt / 160; return m.uniforms.uO.value > 0; } m.uniforms.uO.value = Math.min(1, h.t / 80); if ((gq -= dt) <= 0 && g.position.x !== 0 && !FX.busy()) { gq = 70; g.getWorldPosition(wq); FX.glitter(wq.x, wq.y, wq.z, { color: o.color || 0xfff0c0, n: 3, r0: R * 0.6, size: 30, life: 560, sp1: 0.05, up1: 0.08 }); } return true; } };
    return FX.add(h);
  };

  // ================= cờ đỏ =================
  const FLAG_VS = 'uniform float uT; varying vec2 vUv; varying float vSh; void main(){ vUv = uv; vec3 p = position; float k = (p.x + 21.0) / 42.0; float w = sin(p.x * 0.16 - uT * 0.009) * 5.0 * k + sin(p.y * 0.2 - uT * 0.006) * 1.5 * k; p.z += w; vSh = cos(p.x * 0.16 - uT * 0.009) * k; gl_Position = projectionMatrix * modelViewMatrix * vec4(p,1.0); }';
  const FLAG_FS = 'uniform sampler2D uMap; uniform float uO; varying vec2 vUv; varying float vSh; void main(){ vec4 t = texture2D(uMap, vUv); gl_FragColor = vec4(t.rgb * (0.78 + 0.22 * vSh), uO); }';
  HK.flagMaterial = () => new THREE.ShaderMaterial({ uniforms: { uMap: { value: HK.art.flag() }, uT: { value: 0 }, uO: { value: 1 } }, vertexShader: FLAG_VS, fragmentShader: FLAG_FS, side: THREE.DoubleSide, transparent: true });
  FX.flag = function (x, z, yaw, o) {
    o = o || {}; const dur = o.dur || 1600, g = new THREE.Group(), y0 = HK.world.height(x, z);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.6, 150, 6), new THREE.MeshToonMaterial({ color: 0x5a3a1e, transparent: true })); pole.position.y = 75; g.add(pole);
    const m = HK.flagMaterial(), cloth = new THREE.Mesh(new THREE.PlaneGeometry(42, 42, 8, 4), m); cloth.position.set(21, 125, 0); g.add(cloth);
    g.position.set(x, y0, z); g.rotation.y = yaw + Math.PI / 2; g.scale.setScalar(0.01);
    let t = 0;
    return FX.add({ obj: g, update(dt) {
      t += dt; const k = t / dur; if (k >= 1) return false;
      const s = Math.min(1, t / 140); g.scale.setScalar((o.scale || 1) * (s < 1 ? 1.15 * s - 0.15 * s * s : 1)); m.uniforms.uT.value = HK.now + (o.ph || 0);
      m.uniforms.uO.value = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3; pole.material.opacity = m.uniforms.uO.value;
      g.position.y = y0 - Math.max(0, k - 0.7) * 120; return true; } });
  };

  // ================= hào quang chiêu trạng thái =================
  const AURA_FS = [NOISE, 'uniform float uT, uO; uniform vec3 uC1, uC2; varying vec2 vUv;',
    'void main(){ float n = vn(vec2(vUv.x * 10.0, vUv.y * 3.0 - uT * 0.0016)) * 0.6 + vn(vec2(vUv.x * 22.0, vUv.y * 6.0 - uT * 0.0029)) * 0.4;',
    '  float f = smoothstep(0.0, 0.12, vUv.y) * pow(1.0 - vUv.y, 1.3);',
    '  float a = smoothstep(0.42, 0.85, n + (0.55 - vUv.y) * 0.6) * f * uO;',
    '  vec3 c = mix(uC2, uC1, n); gl_FragColor = vec4(c * a, a); }'].join('\n');
  FX.aura = function (u, o) {
    o = o || {}; const g = new THREE.Group();
    const m = new THREE.ShaderMaterial({ uniforms: { uT: { value: 0 }, uO: { value: 0 }, uC1: { value: col(o.color || 0xffc46a) }, uC2: { value: col(o.color2 || 0xb3201a) } }, vertexShader: VS_UV, fragmentShader: AURA_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(((o.r || 46) * SZ()), ((o.r || 46) * SZ()) * 1.15, (o.h || 190) * SZ(), 20, 1, true), m); cyl.position.y = ((o.h || 190) * SZ()) / 2; g.add(cyl);
    const rm = new THREE.ShaderMaterial({ uniforms: { uMap: { value: HK.art.drumMask() }, uP: { value: 1 }, uRot: { value: 0 }, uBand: { value: 0 }, uO: { value: 0 }, uT: { value: 0 }, uC1: { value: col(o.color || 0xffd480) }, uC2: { value: col(o.color2 || 0xb3201a) } }, vertexShader: VS_UV, fragmentShader: RING_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4 });
    const disc = new THREE.Mesh(new THREE.PlaneGeometry(190, 190), rm); disc.rotation.x = -Math.PI / 2; disc.position.y = 3; g.add(disc);
    let t = 0, emb = 0; const h = { obj: g, on: true, stop() { h.on = false; }, update(dt) {
      t += dt; const tgt = h.on ? 1 : 0; m.uniforms.uO.value += HK.clamp(tgt * 0.55 - m.uniforms.uO.value, -dt / 400, dt / 400); rm.uniforms.uO.value = m.uniforms.uO.value * 1.2;
      m.uniforms.uT.value = HK.now; rm.uniforms.uRot.value += dt * 0.0008; rm.uniforms.uT.value += dt;
      g.visible = !u.hidden; g.position.set(u.x, HK.world.height(u.x, u.z) + (u.lift || 0), u.z);
      if (h.on && (emb -= dt) <= 0 && !FX.busy()) { emb = 420; FX.embers(u.x, g.position.y + 40, u.z, { color: o.color || 0xffc46a, color2: o.color2 || 0xb3201a, n: 4 }); FX.glitter(u.x, g.position.y + 60, u.z, { color: o.color || 0xffc46a, n: 3, r0: ((o.r || 46) * SZ()) * 1.4, size: 28, up0: 0.05, up1: 0.12, life: 1100 }); }
      return h.on || m.uniforms.uO.value > 0.01; } };
    return FX.add(h);
  };


  // ================= QUỶ HỎA: cột lửa ma có mặt quỷ (luôn quay về camera) =================
  // x,z: chân; o: { h, w, dur, color (lõi), color2 (viền), face (vẽ mặt quỷ), rise (bay lên đv/ms), drift [dx,dz đv/ms], delay }
  const GHOST_FS = [NOISE, 'uniform float uT, uO, uSeed, uFace, uGrow; uniform vec3 uC1, uC2; varying vec2 vUv;',
    'void main(){ vec2 p = vUv; float t = uT * 0.001 + uSeed;',
    '  float y = p.y / max(uGrow, 0.001); if (y > 1.0) discard;',
    '  float sway = (vn(vec2(y * 3.0 - t * 1.7, uSeed)) - 0.5) * 0.28 * y;',
    '  float x = (p.x - 0.5 - sway) * 2.0;',
    '  float width = mix(0.95, 0.12, pow(max(y, 0.0), 0.9)) * (0.82 + 0.25 * vn(vec2(y * 5.0 - t * 3.0, uSeed + 4.0)));',
    '  float n = vn(vec2(x * 3.0, y * 4.0 - t * 4.2)) * 0.6 + vn(vec2(x * 7.0, y * 9.0 - t * 6.5)) * 0.4;',
    '  float body = 1.0 - smoothstep(width * 0.55, width, abs(x) + (n - 0.5) * 0.5);',
    '  body *= smoothstep(0.0, 0.08, y) * (1.0 - smoothstep(0.78, 1.0, y + (n - 0.5) * 0.3));',
    '  float core = (1.0 - smoothstep(0.0, width * 0.5, abs(x))) * (1.0 - smoothstep(0.2, 0.75, y));',
    '  if (uFace > 0.5) {',
    '    vec2 q = vec2(x * 1.25, (y - 0.47) * 2.4);',
    '    float eyes = 1.0 - smoothstep(0.05, 0.13, length(vec2(abs(q.x) - 0.28, q.y * 1.5 + (abs(q.x) - 0.28) * 0.8)));',
    '    float mouth = (1.0 - smoothstep(0.05, 0.11, abs(q.y + 0.42 + 0.12 * cos(q.x * 7.0)))) * step(abs(q.x), 0.3);',
    '    body *= 1.0 - max(eyes, mouth * 0.9);',
    '  }',
    '  float a = clamp(body, 0.0, 1.0) * uO;',
    '  vec3 c = mix(uC2, uC1, clamp(core * 1.3 + n * 0.3, 0.0, 1.0)) + vec3(1.0, 0.9, 0.7) * core * core * 0.5;',
    '  gl_FragColor = vec4(c, a * 0.92); }'].join('\n');
  const bbGeo = (() => { let g; return () => g || (g = (() => { const q = new THREE.PlaneGeometry(1, 1); q.translate(0, 0.5, 0); q.__shared = true; return q; })()); })();
  FX.ghostFire = function (x, z, o) {
    o = o || {}; if (FX.busy() && !o.force) return null;
    const H = (o.h || 260) * SZ(), Wd = o.w || H * 0.55, dur = o.dur || 1400, y0 = (o.y != null ? o.y : HK.world.height(x, z));
    const m = new THREE.ShaderMaterial({ uniforms: { uT: { value: 0 }, uO: { value: 0 }, uSeed: { value: Math.random() * 40 }, uFace: { value: o.face ? 1 : 0 }, uGrow: { value: 0.01 }, uC1: { value: col(o.color || 0xffb050) }, uC2: { value: col(o.color2 || 0xb0100c) } },
      vertexShader: VS_UV, fragmentShader: GHOST_FS, transparent: true, depthWrite: false, blending: o.add ? THREE.AdditiveBlending : THREE.NormalBlending, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(bbGeo(), m); mesh.scale.set(Wd, H, 1); mesh.position.set(x, y0, z); mesh.renderOrder = 7; mesh.frustumCulled = false;
    let t = -(o.delay || 0), px = x, pz = z, py = y0, emb = 0; const U = m.uniforms;
    return FX.add({ obj: mesh, update(dt) {
      t += dt; mesh.quaternion.copy(HK.R.camera.quaternion);
      if (t < 0) { mesh.visible = false; return true; } mesh.visible = true;
      const k = t / dur; if (k >= 1) return false;
      U.uT.value = HK.now; U.uGrow.value = Math.min(1, t / (o.growT || 220)); U.uO.value = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3;
      if (o.rise) py += o.rise * dt; if (o.drift) { px += o.drift[0] * dt; pz += o.drift[1] * dt; }
      mesh.position.set(px, py, pz);
      if ((emb -= dt) <= 0 && !FX.busy()) { emb = o.emb || 260; FX.embers(px, py + H * 0.45, pz, { color: o.color || 0xffb050, color2: o.color2 || 0xb0100c, n: 3, r0: Wd * 0.3 }); }
      return true; } });
  };
  // hồn quỷ bay: quả cầu lửa ma có vệt đuôi, bay từ A tới B theo đường cong
  FX.wisp = function (x0, y0, z0, x1, y1, z1, o) {
    o = o || {}; if (FX.busy() && !o.force) return null;
    const dur = o.dur || 600, mt = new THREE.SpriteMaterial({ map: HK.art.glow(), color: o.color || 0xff6a3a, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
    const sp = new THREE.Sprite(mt), S = (o.size || 70) * SZ(), lift = o.arc != null ? o.arc : 160; sp.scale.setScalar(S); sp.renderOrder = 7;
    const cur = new THREE.Vector3(x0, y0, z0), prev = cur.clone(), tmp = new THREE.Vector3();
    const tr = FX.trail((a, b) => { a.copy(cur).add(tmp.set(0, -S * 0.22, 0)); b.copy(cur).add(tmp.set(0, S * 0.22, 0)); return true; }, { color: o.color || 0xff9a50, color2: o.color2 || 0x6a0806, life: o.tail || 260, n: 16 });
    let t = -(o.delay || 0);
    return FX.add({ obj: sp, update(dt) {
      t += dt; if (t < 0) { sp.visible = false; return true; } sp.visible = true;
      const k = Math.min(1, t / dur), e = k * k * (3 - 2 * k);
      prev.copy(cur); cur.set(x0 + (x1 - x0) * e, y0 + (y1 - y0) * e + Math.sin(k * Math.PI) * lift, z0 + (z1 - z0) * e);
      if ((this.gw = (this.gw || 0) - dt) <= 0 && !FX.busy()) { this.gw = 85; FX.glitter(cur.x, cur.y, cur.z, { color: o.color || 0xff9a50, n: 2, r0: 10, size: 24, life: 480, sp1: 0.03, up1: 0.05 }); }
      sp.position.copy(cur); mt.rotation += dt * 0.01; sp.scale.setScalar(S * (0.85 + 0.25 * Math.sin(HK.now * 0.03)));
      if (k >= 1) { tr.stop(); if (o.onEnd) o.onEnd(x1, z1); return false; }
      return true; } });
  };


  // =====================================================================
  //  CHẤN ĐỘNG: khựng hình, làm chậm, chớp màn hình, rung, camera giật
  //  chỉ áp dụng cho chiêu của chính người chơi (c.src.dmg) — người khác ra chiêu không làm chậm máy mình
  // =====================================================================
  let flashEl = null;
  FX.screen = function (o) {
    if (FX.noGlare(o)) return; o = o || {}; if (!flashEl) { flashEl = document.createElement('div'); Object.assign(flashEl.style, { position: 'fixed', inset: '0', pointerEvents: 'none', zIndex: '3', opacity: '0', mixBlendMode: 'screen' }); document.body.appendChild(flashEl); }
    const c = o.color || '255,90,40';
    flashEl.style.background = o.radial === false ? 'rgba(' + c + ',1)' : 'radial-gradient(ellipse at center, rgba(' + c + ',' + (o.center != null ? o.center : 0.25) + ') 0%, rgba(' + c + ',0.85) 100%)';
    flashEl.style.transition = 'none'; flashEl.style.opacity = String((o.a || 0.45) * 0.4);   // chớp màn hình nhẹ (bản 9.11) void flashEl.offsetWidth;
    flashEl.style.transition = 'opacity ' + (o.ms || 320) + 'ms ease-out'; flashEl.style.opacity = '0';
  };
  // o: { stop: ms khựng hình, slow: [hệ số, ms], shake: ms, amp, punch: 0..0.2, flash: {...} }
  FX.impact = function (c, o) {
    if (!c || !c.src || !c.src.dmg) return; o = o || {};
    // bản 9.12: bỏ khựng hình / chậm hình (gây cảm giác lag)
    if (o.shake) HK.R.shake(o.shake, o.amp);
    if (o.punch && HK.R.punch) HK.R.punch(o.punch);
    if (o.flash && !(HK.R.GFX && HK.R.GFX.lv === 'thap' && o.flash.a < 0.3)) FX.screen(o.flash);
  };

  // ================= sóng chấn lan trên mặt đất (vòng sáng mỏng, mép trắng nóng) =================
  const SHOCK_FS = [NOISE, 'uniform float uP, uO, uW, uT, uSeed; uniform vec3 uC1, uC2; varying vec2 vUv;',
    'void main(){ vec2 p = vUv - 0.5; float r = length(p) * 2.0; if (r > 1.0) discard;',
    '  float ang = atan(p.y, p.x); float w = uW * (0.65 + 0.7 * vn(vec2(ang * 5.0 + uSeed, uT * 0.003)));',
    '  float d = r - uP; float band = exp(-d * d / (w * w)); float halo = exp(-d * d / (w * w * 10.0)) * 0.3; float tail = smoothstep(-0.4, 0.0, d) * step(d, 0.0) * 0.28 * (0.6 + 0.4 * vn(vec2(ang * 9.0, r * 8.0 - uT * 0.004)));',
    '  float cell = floor((ang + 3.1416) / 6.2832 * 90.0); float gl = step(0.78, hh(vec2(cell, uSeed))) * exp(-d * d / (w * w * 0.35)) * (0.55 + 0.45 * sin(uT * 0.03 + cell * 1.7));',
    '  float a = clamp(band + halo + tail + gl, 0.0, 1.0) * uO;',
    '  vec3 c = mix(uC2, uC1, band) + vec3(1.0) * (pow(band, 5.0) * 0.7 + gl * 1.4);',
    '  gl_FragColor = vec4(c * a, a); }'].join('\n');
  FX.shock = function (x, z, o) {
    o = o || {}; const R = (o.r || 400) * SZ(), dur = o.dur || 520, kind = o.kind || 'energy', y0 = HK.world.height(x, z);
    const m = new THREE.ShaderMaterial({ uniforms: { uP: { value: 0 }, uO: { value: 1 }, uT: { value: 0 }, uSeed: { value: Math.random() * 50 }, uW: { value: (o.w || 0.05) * 0.75 }, uC1: { value: col(o.color || 0xffe0b0) }, uC2: { value: col(o.color2 || 0xff4020) } },
      vertexShader: VS_UV, fragmentShader: SHOCK_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -5 });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(R * 2, R * 2), m); mesh.rotation.x = -Math.PI / 2; mesh.position.set(x, y0 + 4, z); mesh.renderOrder = 4;
    // làn mây/bụi/nước toả ra theo vòng — thay cho vòng sáng cứng
    const life = dur * 1.35; FX.cloud(x, y0 + 15, z, { kind, color: o.color, color2: o.color2, n: Math.round(HK.clamp(R / 32, 6, 14)), ring: true, r0: R * 0.15, sp: R * 0.85 / life, up: 0.012, size: HK.clamp(R * 0.32, 60, 150), life, delay: o.delay || 0, a: 0.75 });
    const ringA = { ink: 0.25, smoke: 0.2, dust: 0.25, poison: 0.35 }[kind] || 0.5;
    const U = m.uniforms; let t = -(o.delay || 0);
    return FX.add({ obj: mesh, update(dt) { t += dt; if (t < 0) { mesh.visible = false; return true; } mesh.visible = true; const k = t / dur; if (k >= 1) return false; U.uP.value = 1 - Math.pow(1 - k, 3); U.uO.value = (1 - k * k) * ringA; U.uT.value += dt; return true; } });
  };

  // ================= đá vụn văng lên =================
  FX.debris = function (x, z, o) {
    o = o || {}; const y = HK.world.height(x, z) + 8;
    FX.burst(x, y, z, Object.assign({ tex: 'rock', normal: true, color: 0x6a4a34, color2: 0x2a1a12, n: 16, size: 34, sp0: 0.15, sp1: 0.55, up0: 0.45, up1: 1.0, grav: 0.0032, life: 900, r0: (o.r0 || 60) * SZ(), force: true }, o.rock || {}));
    FX.burst(x, y + 20, z, Object.assign({ tex: 'spark', color: o.color || 0xffd080, color2: o.color2 || 0xe0401a, n: 22, size: 40, sp0: 0.25, sp1: 0.9, up0: 0.2, up1: 0.8, grav: 0.002, life: 600, force: true }, o.spark || {}));
    FX.streaks(x, y + 20, z, { color: (o.spark && o.spark.color) || o.color || 0xffd080, color2: (o.spark && o.spark.color2) || o.color2 || 0xe0401a, n: 22, sp1: 1.15, life: 650, len: 55, force: true });
    FX.cloud(x, y + 10, z, { kind: 'dust', n: 9, r0: ((o.r0 || 60) * SZ()) * 0.8, sp: 0.12, up: 0.04, size: 170, life: 1100, force: true });
    if (o.kind && o.kind !== 'dust') { FX.cloud(x, y + 30, z, { kind: o.kind, color: o.color, color2: o.color2, n: 8, r0: ((o.r0 || 60) * SZ()) * 0.6, sp: 0.1, size: 130, life: 800, force: true }); FX.kindExtra(o.kind, x, y + 40, z, 1, o); }
  };

  // ================= cột sáng / cột lửa phụt lên trời =================
  const PILLAR_FS = [NOISE, 'uniform float uT, uO, uG; uniform vec3 uC1, uC2; varying vec2 vUv;',
    'void main(){ float y = vUv.y / max(uG, 0.001); if (y > 1.0) discard;',
    '  float n = vn(vec2(vUv.x * 12.0, y * 3.0 - uT * 0.004)) * 0.6 + vn(vec2(vUv.x * 26.0, y * 7.0 - uT * 0.007)) * 0.4;',
    '  float f = smoothstep(0.0, 0.06, y) * pow(1.0 - y, 1.4);',
    '  float a = smoothstep(0.3, 0.8, n + (0.6 - y) * 0.5) * f * uO;',
    '  float st = pow(max(vn(vec2(vUv.x * 48.0, y * 1.2 - uT * 0.006)), 0.0), 5.0) * 2.2;',
    '  vec3 c = mix(uC2, uC1, n * (1.0 - y * 0.5)) + vec3(1.0) * (pow(max(0.0, 1.0 - y * 1.6), 3.0) * 0.45 + st * (1.0 - y));',
    '  gl_FragColor = vec4(c * a + vec3(1.0) * st * f * uO * 0.4, a); }'].join('\n');
  FX.pillar = function (x, z, o) {
    o = o || {}; const kind = o.kind || 'energy', R = Math.min(((o.r || 90) * SZ()), 160), Hh = Math.min(((o.h || 700) * SZ()), 1050), dur = o.dur || 900,   // bản 9.14: chặn cột sáng quá to (gây trắng xoá)
     y0 = HK.world.height(x, z), g = new THREE.Group();
    o = Object.assign({}, o, { color: new THREE.Color(o.color || 0xffc070).lerp(new THREE.Color(o.color2 || 0xc0200a), 0.35).getHex() });   // lõi bớt trắng, đậm màu phái
    const coreA = { energy: 0.7, holy: 0.5, arcane: 0.55, water: 0.45, steel: 0.55, pollen: 0.4, fire: 0.3, holyfire: 0.45, demonfire: 0.3, poison: 0.25, ink: 0.45, smoke: 0, dust: 0 }[kind], low = kind === 'ink' || kind === 'dust' || kind === 'smoke' || kind === 'poison' || kind === 'water';
    const m = new THREE.ShaderMaterial({ uniforms: { uT: { value: 0 }, uO: { value: 1 }, uG: { value: 0.01 }, uC1: { value: col(o.color || 0xffc070) }, uC2: { value: col(o.color2 || 0xc0200a) } },
      vertexShader: VS_UV, fragmentShader: PILLAR_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    if (coreA > 0) { const cyl = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.3, R * 0.45, Hh * 1.1, 16, 1, true), m); cyl.position.y = Hh * 0.55; g.add(cyl); }
    g.position.set(x, y0, z); g.renderOrder = 6;
    // cột mây/lửa/nước bốc lên — phần chính, mềm và tan dần
    const life = dur * 0.95, n = Math.round(HK.clamp(R / 5 + Hh / 70, 10, 34));
    FX.cloud(x, y0 + 10, z, { kind, color: o.color, color2: o.color2, n, r0: R * (low ? 0.8 : 0.5), yr: Hh * (low ? 0.05 : 0.15), emit: dur * 0.45, up: Hh * (low ? 0.22 : 0.9) / life, size: R * (low ? 2.0 : 1.7), life, sp: R * (low ? 0.0016 : 0.0005), swirl: kind === 'arcane' || kind === 'water' || kind === 'holy' ? 3 : 1, force: true });
    FX.cloud(x, y0 + 10, z, { kind, color: o.color, color2: o.color2, n: 8, ring: true, r0: R * 0.3, sp: R * 0.0014, up: 0.015, size: R * 1.35, life: dur * 0.7, force: true });
    FX.kindExtra(kind, x, y0 + 60, z, R > 110 ? 1.4 : 1, o);
    const U = m.uniforms; let t = 0;
    if (R > 45 && KIND[kind] && KIND[kind].add) { FX.glitter(x, y0 + 30, z, { color: o.color || 0xffe8b0, r0: R * 1.1, n: Math.min(20, 6 + R / 10), up0: 0.2, up1: 0.55, grav: -0.0001, life: 1300, size: 40 }); FX.light(x, y0 + 120, z, o.color2 || o.color || 0xffc070, Math.min(3, 1 + R / 80), dur * 0.9); }
    return FX.add({ obj: g, update(dt) { t += dt; const k = t / dur; if (k >= 1) return false; U.uT.value = HK.now; U.uG.value = Math.min(1, t / (o.growT || 140)); U.uO.value = coreA * (k < 0.35 ? 1 : 1 - (k - 0.35) / 0.65); g.scale.x = g.scale.z = 1 + k * (o.spread || 0.6); return true; } });
  };

  // ================= xoáy địa ngục trên mặt đất =================
  const VORTEX_FS = [NOISE, 'uniform float uT, uO, uP, uArms; uniform vec3 uC1, uC2; varying vec2 vUv;',
    'void main(){ vec2 p = (vUv - 0.5) * 2.0; float r = length(p); if (r > uP) discard;',
    '  float a = atan(p.y, p.x); float t = uT * 0.001;',
    '  float sp = sin(a * uArms + log(r + 0.02) * 7.0 + t * 5.0);',
    '  float n = vn(p * 6.0 + t);',
    '  float arm = smoothstep(0.35, 0.95, sp + (n - 0.5) * 0.6);',
    '  float hole = 1.0 - smoothstep(0.0, 0.32, r);',
    '  float fade = 1.0 - smoothstep(uP * 0.8, uP, r);',
    '  vec3 c = mix(vec3(0.05, 0.0, 0.0), uC2, smoothstep(0.1, 0.9, r)); c = mix(c, uC1, arm * (0.4 + 0.6 * r));',
    '  float al = clamp(max(arm * 0.95, 0.55 * (1.0 - r)) + hole * 0.6, 0.0, 1.0) * fade * uO;',
    '  gl_FragColor = vec4(c, al); }'].join('\n');
  FX.vortex = function (x, z, o) {
    o = o || {}; const R = (o.r || 320) * SZ(), dur = o.dur || 1800;
    const m = new THREE.ShaderMaterial({ uniforms: { uT: { value: 0 }, uO: { value: 1 }, uP: { value: 0 }, uArms: { value: o.arms || 5 }, uC1: { value: col(o.color || 0xff6a2a) }, uC2: { value: col(o.color2 || 0x5a0404) } },
      vertexShader: VS_UV, fragmentShader: VORTEX_FS, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(R * 2, R * 2), m); mesh.rotation.x = -Math.PI / 2; mesh.position.set(x, HK.world.height(x, z) + 3, z); mesh.renderOrder = 3;
    const U = m.uniforms; let t = 0, emb = 0;
    return FX.add({ obj: mesh, update(dt) {
      t += dt; const k = t / dur; if (k >= 1) return false; U.uT.value = HK.now; U.uP.value = Math.min(1, t / 260); U.uO.value = k < 0.75 ? 1 : 1 - (k - 0.75) / 0.25;
      if ((emb -= dt) <= 0 && !FX.busy()) { emb = 110; const a = Math.random() * 6.28, r = R * (0.6 + Math.random() * 0.4); FX.embers(x + Math.cos(a) * r, HK.world.height(x, z) + 20, z + Math.sin(a) * r, { color: o.color || 0xff6a2a, color2: o.color2 || 0x5a0404, n: 2, r0: 10 }); }
      return true; } });
  };

  // ================= móng quỷ trồi lên, khép lại bóp nghẹt mục tiêu =================
  const CLAW_FS = ['uniform float uP, uO; uniform vec3 uC1, uC2; varying vec2 vUv;',
    'void main(){ if (vUv.x > uP) discard; float core = 1.0 - abs(vUv.y - 0.5) * 2.0;',
    '  float tip = smoothstep(uP - 0.25, uP, vUv.x);',
    '  vec3 c = mix(vec3(0.12, 0.01, 0.01), uC2, smoothstep(0.0, 0.5, core)); c = mix(c, uC1, pow(max(core, 0.0), 3.0) * (0.6 + 0.4 * vUv.x)); c += vec3(1.0, 0.8, 0.5) * tip * core * core * 0.6;',
    '  gl_FragColor = vec4(c, smoothstep(0.0, 0.18, core) * uO); }'].join('\n');
  const clawGeo = (() => { let g; return () => g || (g = (() => {
    const S = 14, pos = [], uv = [], idx = [];
    for (let i = 0; i <= S; i++) { const t = i / S, x = -0.55 * t * t, y = t * (1 - 0.12 * t), w = 0.16 * Math.pow(1 - t, 0.8) + 0.01; for (const v of [0, 1]) { pos.push(x, y, (v - 0.5) * w); uv.push(t, v); } if (i) idx.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2); }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); q.setIndex(idx); q.__shared = true; return q; })()); })();
  FX.claws = function (x, z, o) {
    o = o || {}; const n = o.n || 6, R = (o.r || 150) * SZ(), Hh = (o.h || 320) * SZ(), dur = o.dur || 1500, g = new THREE.Group(), list = [];
    const m = new THREE.ShaderMaterial({ uniforms: { uP: { value: 0 }, uO: { value: 1 }, uC1: { value: col(o.color || 0xff7a3a) }, uC2: { value: col(o.color2 || 0x7a0606) } }, vertexShader: VS_UV, fragmentShader: CLAW_FS, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2 + (o.rot || 0), piv = new THREE.Group(); piv.rotation.y = -a; const arm = new THREE.Group(); arm.position.x = R; piv.add(arm);
      const mesh = new THREE.Mesh(clawGeo(), m); const s = Hh * (0.85 + Math.random() * 0.3); mesh.scale.set(s, s, s * 1.4); arm.add(mesh); g.add(piv); list.push(arm);
    }
    g.position.set(x, HK.world.height(x, z), z); g.renderOrder = 6;
    const U = m.uniforms; let t = 0;
    if (R > 45) { FX.glitter(x, HK.world.height(x, z) + 30, z, { color: o.color || 0xffe8b0, r0: R * 1.1, n: Math.min(24, 8 + R / 8), up0: 0.2, up1: 0.55, grav: -0.0001, life: 1300, size: 40 }); FX.light(x, HK.world.height(x, z) + 120, z, o.color2 || o.color || 0xffc070, Math.min(3, 1 + R / 80), dur * 0.9); }
    return FX.add({ obj: g, update(dt) {
      t += dt; const k = t / dur; if (k >= 1) return false;
      U.uP.value = Math.min(1, t / 180);
      const close = HK.smooth(0.15, 0.4, k), sink = HK.smooth(0.75, 1, k);
      for (const arm of list) { arm.rotation.z = close * 0.55; arm.position.y = -sink * Hh * 0.9; }
      U.uO.value = 1 - HK.smooth(0.8, 1, k); return true; } });
  };


  // ================= SÉT: tia sét gấp khúc (tự vẽ lại mỗi 50ms), có nhánh =================
  const BOLT_FS = 'uniform vec3 uC1, uC2; uniform float uO; varying vec2 vUv; void main(){ float d = abs(vUv.y - 0.5) * 2.0; float core = exp(-d * d * 30.0), glow = exp(-d * d * 4.0); float a = (core + glow * 0.55) * uO; vec3 c = mix(uC2, uC1, core) + vec3(1.0) * core * 0.6; gl_FragColor = vec4(c * a, a); }';
  function boltPts(a, b, n, jit) { const P = [a.clone(), b.clone()]; for (let k = 0; k < n; k++) { const Q = [P[0]]; for (let i = 0; i < P.length - 1; i++) { const m = P[i].clone().add(P[i + 1]).multiplyScalar(0.5), L = P[i].distanceTo(P[i + 1]) * jit; m.x += HK.rnd(-L, L); m.y += HK.rnd(-L, L) * 0.6; m.z += HK.rnd(-L, L); Q.push(m, P[i + 1]); } P.length = 0; P.push(...Q); } return P; }
  FX.lightning = function (x0, y0, z0, x1, y1, z1, o) {
    o = o || {}; const dur = o.dur || 360, W = (o.w || 26) * SZ(), g = new THREE.Group(), m = new THREE.ShaderMaterial({ uniforms: { uC1: { value: col(o.color || 0xe8f4ff) }, uC2: { value: col(o.color2 || 0x5a7aff) }, uO: { value: 1 } }, vertexShader: VS_UV, fragmentShader: BOLT_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    const A = new THREE.Vector3(x0, y0, z0), B = new THREE.Vector3(x1, y1, z1), cam = HK.R.camera;
    const make = () => {
      while (g.children.length) { const c = g.children.pop(); c.geometry.dispose(); }
      const lines = [[A, B, W]]; for (let k = 0; k < (o.branch != null ? o.branch : 2); k++) { const t = HK.rnd(0.25, 0.7), s0 = A.clone().lerp(B, t), e = s0.clone().add(new THREE.Vector3(HK.rnd(-1, 1), HK.rnd(-0.6, 0.2), HK.rnd(-1, 1)).multiplyScalar(A.distanceTo(B) * 0.3)); lines.push([s0, e, W * 0.5]); }
      for (const [a, b, w] of lines) {
        const P = boltPts(a, b, 5, 0.18), pos = [], uv = [], idx = [], view = new THREE.Vector3();
        P.forEach((p, i) => { const q = P[Math.min(i + 1, P.length - 1)], r = P[Math.max(i - 1, 0)], dir = q.clone().sub(r).normalize(); view.copy(cam.position).sub(p).normalize(); const side = dir.clone().cross(view).normalize().multiplyScalar(w / 2); pos.push(p.x - side.x, p.y - side.y, p.z - side.z, p.x + side.x, p.y + side.y, p.z + side.z); uv.push(i / (P.length - 1), 0, i / (P.length - 1), 1); if (i) idx.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2); });
        const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
        const me = new THREE.Mesh(geo, m); me.frustumCulled = false; g.add(me);
      }
    };
    make(); g.renderOrder = 8; let t = 0, rt = 0;
    FX.flash(x1, y1 + 10, z1, { size: o.flash || 260, color: o.color2 || 0x9ab8ff, dur: 260 });
    return FX.add({ obj: g, update(dt) { t += dt; rt += dt; if (t >= dur) { while (g.children.length) g.children.pop().geometry.dispose(); return false; } if (rt > 50) { rt = 0; make(); } m.uniforms.uO.value = (1 - t / dur) * (0.7 + 0.3 * Math.random()); return true; } });
  };
  // sét đánh từ trời xuống một điểm
  FX.strike = function (x, z, o) { o = o || {}; const y = HK.world.height(x, z); return FX.lightning(x + HK.rnd(-60, 60), y + ((o.h || 900) * SZ()), z + HK.rnd(-60, 60), x, y + 5, z, o); };

  // ================= CHỮ: chữ thư pháp phát sáng bay lên / bay đi =================
  const textCache = {};
  HK.art.text = function (txt, o) {
    o = o || {}; const k = txt + '|' + (o.font || '') + (o.fill || '') + (o.glow || '') + (o.box ? 'b' : ''); if (textCache[k]) return textCache[k];
    const S = 256, c = document.createElement('canvas'); c.width = S; c.height = S; const g = c.getContext('2d');
    if (o.box) { g.fillStyle = o.box; g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 6; g.fillRect(S * 0.3, S * 0.06, S * 0.4, S * 0.88); g.shadowBlur = 0; g.strokeStyle = o.boxLine || '#a0201a'; g.lineWidth = 5; g.strokeRect(S * 0.33, S * 0.1, S * 0.34, S * 0.8); }
    const n = Math.max(1, [...txt].length), fs = o.box ? Math.min(90, 200 / n) : Math.min(170, 360 / n);
    const fam = o.font || '"Noto Serif Display", "Times New Roman", serif'; let f2 = fs; g.font = '800 ' + f2 + 'px ' + fam;
    if (!o.box) while (f2 > 24 && g.measureText(txt).width > S * 0.9) { f2 -= 6; g.font = '800 ' + f2 + 'px ' + fam; }
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = o.glow || '#ffd060'; g.shadowBlur = o.box ? 0 : 22; g.fillStyle = o.fill || '#fff2c0';
    if (o.box && n > 1) [...txt].forEach((ch, i) => g.fillText(ch, S / 2, S * (0.5 + (i - (n - 1) / 2) * 0.8 / n)));
    else { g.fillText(txt, S / 2, S / 2); g.shadowBlur = 0; g.fillText(txt, S / 2, S / 2); }
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return textCache[k] = t;
  };
  FX.text = function (x, y, z, txt, o) {
    if (HK.cineOn && o && !o.keep && (o.size || 0) >= 250) return null;   // bản 9.14: tuyệt kỹ đã có tên lớn ở màn điện ảnh
    o = o || {}; const mt = new THREE.SpriteMaterial({ map: HK.art.text(txt, o), transparent: true, depthWrite: false, depthTest: false, blending: o.normal ? THREE.NormalBlending : THREE.AdditiveBlending, fog: false, color: o.tint || 0xffffff });
    const sp = new THREE.Sprite(mt), S = (o.size || 160) * SZ(), dur = o.dur || 1100; sp.renderOrder = 9; sp.position.set(x, y, z);
    let t = -(o.delay || 0); const v = o.vel || [0, 0.06, 0];
    return FX.add({ obj: sp, update(dt) { t += dt; if (t < 0) { sp.visible = false; return true; } sp.visible = true; const k = t / dur; if (k >= 1) return false;
      const sIn = Math.min(1, t / 140); sp.scale.setScalar(S * (sIn < 1 ? 1.6 - 0.6 * sIn : 1 + k * (o.grow || 0.15)));
      sp.position.x += v[0] * dt; sp.position.y += v[1] * dt; sp.position.z += v[2] * dt; mt.opacity = k < 0.7 ? Math.min(1, t / 100) : 1 - (k - 0.7) / 0.3; return true; } });
  };

  // ================= ĐẠN TỰ VẼ: phi tiêu / mũi nỏ / bùa / kiếm bay, có vệt đuôi, xoay theo hướng bay =================
  FX.dart = function (o) {
    o = o || {}; const mt = new THREE.SpriteMaterial({ map: o.map || HK.art.glow(), color: o.tint || 0xffffff, transparent: true, depthWrite: false, blending: o.normal ? THREE.NormalBlending : THREE.AdditiveBlending, fog: false });
    const sp = new THREE.Sprite(mt), g = new THREE.Group(); sp.scale.set(((o.w || 60) * SZ()), (o.h || 60) * SZ(), 1); g.add(sp);
    let glow = null; if (o.glow !== false) { glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: HK.art.glow(), color: o.color || 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); glow.scale.setScalar(o.glowSize || 90); g.add(glow); }
    const wp = new THREE.Vector3(), last = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(); let has = false;
    const tr = o.trail === false ? null : FX.trail((p, q) => { if (!g.parent || !g.visible) return false; g.getWorldPosition(wp); p.copy(wp).add(a.set(0, -(o.tw || 12), 0)); q.copy(wp).add(b.set(0, o.tw || 12, 0)); return true; }, { color: o.color || 0xffffff, color2: o.color2 || 0x6080ff, life: o.tail || 160, n: 12 });
    const h = { obj: g, dying: false, t: 0, end() { h.dying = true; if (tr) tr.stop(); }, update(dt) {
      h.t += dt; if (h.dying) { mt.opacity -= dt / 120; if (glow) glow.material.opacity = mt.opacity; return mt.opacity > 0; }
      if (g.position.x === 0 && g.position.z === 0) { g.visible = false; return true; }   // chưa được đặt vị trí
      g.visible = true;
      g.getWorldPosition(wp); if (o.glitter !== false && (h.gl = (h.gl || 0) - dt) <= 0 && has && !FX.busy()) { h.gl = 75; FX.glitter(wp.x, wp.y, wp.z, { color: o.color || 0xffffff, n: 2, r0: 14, size: 26, life: 520, sp1: 0.04, up1: 0.06 }); } if (has && !o.noRot) { const P = HK.R.toScreen(last.x, last.y, last.z), Q = HK.R.toScreen(wp.x, wp.y, wp.z); if (Math.hypot(Q.x - P.x, Q.y - P.y) > 0.5) mt.rotation = Math.atan2(-(Q.y - P.y), Q.x - P.x) + (o.rot || 0); } last.copy(wp); has = true;
      if (o.spin) mt.rotation += o.spin * dt; return true; } };
    return FX.add(h);
  };
  // ảnh nét vẽ cho đạn
  HK.art.needle = () => tex('needle', (g, s) => { const gr = g.createLinearGradient(0, s / 2, s, s / 2); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.6, 'rgba(255,255,255,.9)'); gr.addColorStop(1, '#fff'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, s / 2 - 2); g.lineTo(s, s / 2); g.lineTo(0, s / 2 + 2); g.fill(); });
  HK.art.bolt = () => tex('boltArrow', (g, s) => { g.fillStyle = '#e8e2d0'; g.fillRect(s * 0.1, s / 2 - 2, s * 0.7, 4); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(s * 0.78, s / 2 - 8); g.lineTo(s, s / 2); g.lineTo(s * 0.78, s / 2 + 8); g.fill(); g.fillStyle = '#c03a2a'; g.beginPath(); g.moveTo(s * 0.06, s / 2 - 9); g.lineTo(s * 0.22, s / 2); g.lineTo(s * 0.06, s / 2 + 9); g.fill(); }, 128);
  HK.art.sword = () => tex('swordImg', (g, s) => { g.fillStyle = '#eef6ff'; g.beginPath(); g.moveTo(s * 0.98, s / 2); g.lineTo(s * 0.3, s / 2 - 6); g.lineTo(s * 0.3, s / 2 + 6); g.fill(); g.fillStyle = '#e0b040'; g.fillRect(s * 0.25, s / 2 - 14, 7, 28); g.fillStyle = '#6a3a1a'; g.fillRect(s * 0.06, s / 2 - 4, s * 0.19, 8); }, 128);
  HK.art.talisman = () => tex('talisman', (g, s) => { g.fillStyle = '#f0d070'; g.fillRect(s * 0.32, s * 0.05, s * 0.36, s * 0.9); g.strokeStyle = '#b01a10'; g.lineWidth = 3; g.strokeRect(s * 0.35, s * 0.09, s * 0.3, s * 0.82); g.beginPath(); for (let i = 0; i < 6; i++) { const y = s * (0.18 + i * 0.12); g.moveTo(s * 0.42, y); g.quadraticCurveTo(s * 0.6, y + 6, s * 0.44, y + 12); } g.stroke(); }, 128);
  HK.art.petal = () => tex('petal', (g, s) => { g.translate(s / 2, s / 2); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, 0, s * 0.42, s * 0.2, 0, 0, TAU); g.fill(); });
  HK.art.leaf = () => tex('leafImg', (g, s) => { g.translate(s / 2, s / 2); g.rotate(0.6); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-s * 0.46, 0); g.quadraticCurveTo(0, -s * 0.16, s * 0.46, 0); g.quadraticCurveTo(0, s * 0.16, -s * 0.46, 0); g.fill(); });
  const TAU = Math.PI * 2;
  function tex(k, fn, S) { const key = 'fx_' + k; if (textCache[key]) return textCache[key]; const c = document.createElement('canvas'); c.width = c.height = S || 64; fn(c.getContext('2d'), S || 64); return textCache[key] = new THREE.CanvasTexture(c); }

  // ================= TRẬN ĐỒ trên mặt đất (bát quái, sen, thất tinh, sóng, cơ quan) =================
  HK.art.seal = function (kind) {
    return tex('seal_' + kind, (g, S) => {
      const c = S / 2; g.translate(c, c); g.strokeStyle = g.fillStyle = '#fff'; g.lineCap = 'round';
      const ring = (r, w) => { g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); };
      ring(c * 0.97, 5); ring(c * 0.88, 2); ring(c * 0.5, 3); ring(c * 0.44, 1.5);
      for (let i = 0; i < 72; i++) { const a = i / 72 * TAU; g.lineWidth = 2; g.beginPath(); g.moveTo(Math.cos(a) * c * 0.88, Math.sin(a) * c * 0.88); g.lineTo(Math.cos(a) * c * (i % 3 ? 0.84 : 0.8), Math.sin(a) * c * (i % 3 ? 0.84 : 0.8)); g.stroke(); }
      if (kind === 'batquai') {
        const T = ['111', '011', '101', '001', '110', '010', '100', '000'];
        T.forEach((tr, i) => { g.save(); g.rotate(i / 8 * TAU); for (let k = 0; k < 3; k++) { const y = -c * (0.6 + k * 0.07); if (tr[k] === '1') g.fillRect(-c * 0.1, y, c * 0.2, c * 0.035); else { g.fillRect(-c * 0.1, y, c * 0.08, c * 0.035); g.fillRect(c * 0.02, y, c * 0.08, c * 0.035); } } g.restore(); });
        g.beginPath(); g.arc(0, 0, c * 0.3, 0, TAU); g.lineWidth = 3; g.stroke(); g.beginPath(); g.arc(0, -c * 0.15, c * 0.15, -Math.PI / 2, Math.PI / 2); g.arc(0, c * 0.15, c * 0.15, -Math.PI / 2, Math.PI / 2, true); g.arc(0, 0, c * 0.3, Math.PI / 2, -Math.PI / 2); g.fill();
      } else if (kind === 'lotus') {
        for (let i = 0; i < 12; i++) { g.save(); g.rotate(i / 12 * TAU); g.lineWidth = 3; g.beginPath(); g.moveTo(0, -c * 0.46); g.quadraticCurveTo(c * 0.14, -c * 0.66, 0, -c * 0.84); g.quadraticCurveTo(-c * 0.14, -c * 0.66, 0, -c * 0.46); g.stroke(); g.restore(); }
        for (let i = 0; i < 8; i++) { g.save(); g.rotate(i / 8 * TAU + 0.2); g.beginPath(); g.moveTo(0, -c * 0.1); g.quadraticCurveTo(c * 0.1, -c * 0.26, 0, -c * 0.42); g.quadraticCurveTo(-c * 0.1, -c * 0.26, 0, -c * 0.1); g.fill(); g.restore(); }
      } else if (kind === 'star') {
        for (const [n, r, st] of [[7, 0.82, 3], [5, 0.44, 2]]) { g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= n; i++) { const a = (i * st) / n * TAU - Math.PI / 2; const x = Math.cos(a) * c * r, y = Math.sin(a) * c * r; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
        for (let i = 0; i < 7; i++) { const a = i / 7 * TAU - Math.PI / 2; g.beginPath(); g.arc(Math.cos(a) * c * 0.66, Math.sin(a) * c * 0.66, c * 0.05, 0, TAU); g.fill(); }
      } else if (kind === 'wave') {
        for (let k = 0; k < 3; k++) { g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 120; i++) { const a = i / 120 * TAU, r = c * (0.58 + k * 0.1) + Math.sin(a * 12 + k) * c * 0.03; i ? g.lineTo(Math.cos(a) * r, Math.sin(a) * r) : g.moveTo(Math.cos(a) * r, Math.sin(a) * r); } g.stroke(); }
        for (let i = 0; i < 6; i++) { g.save(); g.rotate(i / 6 * TAU); g.lineWidth = 4; g.beginPath(); g.moveTo(0, -c * 0.08); g.lineTo(0, -c * 0.42); g.stroke(); g.beginPath(); g.moveTo(-c * 0.05, -c * 0.36); g.lineTo(0, -c * 0.46); g.lineTo(c * 0.05, -c * 0.36); g.fill(); g.restore(); }
      } else if (kind === 'sun') {
        for (let i = 0; i < 16; i++) { g.save(); g.rotate(i / 16 * TAU); g.beginPath(); g.moveTo(-c * 0.05, -c * 0.16); g.lineTo(0, -c * (i % 2 ? 0.62 : 0.78)); g.lineTo(c * 0.05, -c * 0.16); g.fill(); g.restore(); }
        for (let i = 0; i < 24; i++) { g.save(); g.rotate(i / 24 * TAU); g.lineWidth = 3; g.beginPath(); g.moveTo(0, -c * 0.82); g.quadraticCurveTo(c * 0.05, -c * 0.88, 0, -c * 0.94); g.stroke(); g.restore(); }
        ring(c * 0.14, 6);
      } else if (kind === 'web') {
        for (let i = 0; i < 12; i++) { g.save(); g.rotate(i / 12 * TAU); g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -c * 0.9); g.stroke(); g.restore(); }
        for (let k = 1; k <= 7; k++) { const r = c * k * 0.125; g.lineWidth = 2; g.beginPath(); for (let i = 0; i <= 12; i++) { const a = i / 12 * TAU, a2 = (i - 0.5) / 12 * TAU, rr = r * 0.9; if (i) g.quadraticCurveTo(Math.cos(a2) * rr, Math.sin(a2) * rr, Math.cos(a) * r, Math.sin(a) * r); else g.moveTo(r, 0); } g.stroke(); }
      } else if (kind === 'gear') {
        for (let i = 0; i < 16; i++) { g.save(); g.rotate(i / 16 * TAU); g.fillRect(-c * 0.05, -c * 0.6, c * 0.1, c * 0.12); g.restore(); }
        ring(c * 0.62, 6); for (let i = 0; i < 6; i++) { g.save(); g.rotate(i / 6 * TAU); g.lineWidth = 4; g.beginPath(); g.moveTo(0, -c * 0.1); g.lineTo(0, -c * 0.62); g.stroke(); g.restore(); } ring(c * 0.12, 6);
      }
    }, 512);
  };

  // ================= VÒM hộ thể (bán cầu sáng mép, có lưới) =================
  const DOME_FS = 'uniform vec3 uC1, uC2; uniform float uO, uT; varying vec3 vN, vV; varying vec2 vUv; void main(){ float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.2); float hex = smoothstep(0.92, 1.0, abs(sin(vUv.x * 60.0)) * abs(sin(vUv.y * 30.0 - uT * 0.002))); float a = (f * 0.9 + hex * 0.25 + 0.06) * uO; vec3 c = mix(uC2, uC1, f); gl_FragColor = vec4(c * a, a); }';
  const DOME_VS = 'varying vec3 vN, vV; varying vec2 vUv; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position,1.0); vN = normalize(mat3(modelMatrix) * normal); vV = cameraPosition - w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }';
  FX.dome = function (u, o) {
    o = o || {}; const R = (o.r || 150) * SZ(), dur = o.dur || 1600;
    const m = new THREE.ShaderMaterial({ uniforms: { uC1: { value: col(o.color || 0xffe8a0) }, uC2: { value: col(o.color2 || 0xa06010) }, uO: { value: 0 }, uT: { value: 0 } }, vertexShader: DOME_VS, fragmentShader: DOME_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(R, 32, 16, 0, TAU, 0, Math.PI / 2), m); mesh.renderOrder = 7;
    let t = 0;
    return FX.add({ obj: mesh, update(dt) { t += dt; const k = t / dur; if (k >= 1) return false; const s = Math.min(1, t / 180); mesh.scale.setScalar(0.3 + 0.7 * (1 - Math.pow(1 - s, 3))); m.uniforms.uO.value = k < 0.75 ? 1 : 1 - (k - 0.75) / 0.25; m.uniforms.uT.value = HK.now; const px = u.x != null ? u.x : u[0], pz = u.z != null ? u.z : u[1]; mesh.position.set(px, HK.world.height(px, pz) + 2, pz); return true; } });
  };

  // ================= KIẾM TRỜI rơi cắm xuống đất =================
  // kiếm 3D phát sáng (lưỡi hình thoi, chuôi vàng) rơi cắm xuống đất, có quầng sáng và mây kiếm khí
  const swordG = {};
  function swordGeo() {
    if (swordG.blade) return swordG;
    const b = new THREE.CylinderGeometry(0.0, 0.085, 0.86, 4, 1); b.rotateY(Math.PI / 4); b.scale(1, 1, 0.3); b.translate(0, -0.43, 0); swordG.blade = b;
    const gd = new THREE.CylinderGeometry(0.02, 0.02, 0.15, 6); gd.rotateZ(Math.PI / 2); swordG.guard = gd; swordG.grip = new THREE.CylinderGeometry(0.016, 0.02, 0.15, 6); swordG.grip.translate(0, 0.09, 0); swordG.pom = new THREE.SphereGeometry(0.026, 8, 6); swordG.pom.translate(0, 0.18, 0);
    Object.values(swordG).forEach(g => g.__shared = true); return swordG;
  }
  FX.blade = function (x, z, o) {
    o = o || {}; const y0 = HK.world.height(x, z), L = (o.len || 260) * SZ(), G = swordGeo(), grp = new THREE.Group(), sw = new THREE.Group();
    const bm = new THREE.MeshBasicMaterial({ color: o.bladeColor || 0x8fe8e0, transparent: true, opacity: 0.92 });
    const gm = new THREE.MeshBasicMaterial({ color: o.hilt || 0xd8a040, transparent: true });
    const blade = new THREE.Mesh(G.blade, bm), core = new THREE.Mesh(G.blade, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false })); core.scale.set(0.3, 0.97, 1.6); core.material.blending = THREE.AdditiveBlending; core.material.opacity = 0.9;
    sw.add(blade, core, new THREE.Mesh(G.guard, gm), new THREE.Mesh(G.grip, gm), new THREE.Mesh(G.pom, gm)); sw.scale.setScalar(L); grp.add(sw);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: HK.art.glow(), color: o.color || 0x9adfff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); glow.scale.set(L * 0.5, L * 1.1, 1); glow.position.y = -L * 0.35; grp.add(glow);
    grp.renderOrder = 8; sw.rotation.y = Math.random() * TAU;
    const tr = FX.trail((p, q) => { if (!grp.visible || hit) return false; p.set(grp.position.x, grp.position.y - L * 0.8, grp.position.z); q.set(grp.position.x, grp.position.y + L * 0.1, grp.position.z); return true; }, { color: 0xffffff, color2: o.color || 0x40a0ff, life: 140, n: 10 });
    const H0 = (o.h || 700) * SZ(), fall = o.fall || 180, stay = o.stay || 500; let t = -(o.delay || 0), hit = false;
    return FX.add({ obj: grp, update(dt) { t += dt; if (t < 0) { grp.visible = false; return true; } grp.visible = true;
      const k = Math.min(1, t / fall); grp.position.set(x, y0 + L * 0.72 + H0 * (1 - k * k), z); sw.rotation.y += dt * 0.004 * (1 - k);
      if (k >= 1 && !hit) { hit = true; tr.stop(); FX.flash(x, y0 + 20, z, { size: 220, color: o.color || 0x9adfff }); FX.shock(x, z, { r: (o.r || 200) * SZ(), color: 0xe0f6ff, color2: o.color || 0x40a0ff, w: 0.07, kind: o.kind }); FX.streaks(x, y0 + 20, z, { color: 0xffffff, color2: o.color || 0x40a0ff, n: 12 }); FX.cloud(x, y0 + 20, z, { kind: o.kind || 'energy', color: o.tint || 0xd8f4ff, color2: o.color || 0x40a0ff, n: 6, r0: 30, sp: 0.1, size: L * 0.5, life: 700 }); if (o.onHit) o.onHit(x, z); }
      if (hit) glow.material.opacity = 0.6 + 0.4 * Math.sin(t * 0.02);
      if (t > fall + stay) { const f = Math.max(0, 1 - (t - fall - stay) / 260); bm.opacity = f; core.material.opacity = f; gm.opacity = f; glow.material.opacity = f * 0.8; grp.position.y -= dt * 0.15; return f > 0; } return true; } });
  };

  // ================= hạt bay: cánh hoa, lá tre, bọt nước =================
  FX.petals = (x, z, o) => FX.burst(x, HK.world.height(x, z) + (o && o.y0 || 160), z, Object.assign({ tex: 'petal', normal: true, color: 0xffb0c8, color2: 0xff6a9a, n: 26, size: 26, sp0: 0.05, sp1: 0.3, up0: 0.02, up1: 0.18, grav: 0.00025, drag: 0.004, life: 1600, r0: 120 }, o || {}));
  FX.leaves = (x, z, o) => FX.burst(x, HK.world.height(x, z) + (o && o.y0 || 120), z, Object.assign({ tex: 'leaf', normal: true, color: 0xa8d060, color2: 0x4a7a20, n: 24, size: 34, sp0: 0.12, sp1: 0.45, up0: 0.05, up1: 0.3, grav: 0.0004, drag: 0.003, life: 1400, r0: 80 }, o || {}));
  FX.splash = (x, z, o) => { o = o || {}; FX.burst(x, HK.world.height(x, z) + 10, z, Object.assign({ tex: 'glow', color: 0xe8fbff, color2: 0x3aa0e0, n: 26, size: 30, sp0: 0.12, sp1: 0.5, up0: 0.5, up1: 1.1, grav: 0.0035, life: 800, r0: (o.r0 || 40) * SZ(), force: true }, o.drops || {})); FX.shock(x, z, { r: (o.r || 260) * SZ(), color: 0xe8fbff, color2: 0x2a8ad0, w: 0.06, kind: 'water' }); FX.cloud(x, HK.world.height(x, z) + 20, z, { kind: 'water', n: 8, r0: 40, sp: 0.12, up: 0.08, size: 110, life: 800 }); };
  FX.heal = (u, o) => { o = o || {}; FX.burst(u.x, HK.world.height(u.x, u.z) + 20, u.z, { tex: 'glow', color: o.color || 0xc8ffb0, color2: o.color2 || 0x40c060, n: 22, size: 26, sp0: 0.0, sp1: 0.03, up0: 0.08, up1: 0.22, grav: -0.00003, life: 1300, r0: 70, fadeIn: true, force: true }); FX.ring(u.x, u.z, { r: (o.r || 180) * SZ(), dur: 900, color: o.color || 0xc8ffb0, color2: o.color2 || 0x2a8040, map: HK.art.seal('lotus'), grow: 0.4 }); };


  // ================= vệt trên mặt đất (vết mực, vũng độc, vũng nước…) =================
  FX.decal = function (x, z, o) {
    o = o || {}; const R = (o.r || 200) * SZ(), dur = o.dur || 1600;
    const mt = new THREE.MeshBasicMaterial({ map: o.map || HK.art.ink(), color: o.color || 0x101018, transparent: true, depthWrite: false, opacity: 0, blending: o.add ? THREE.AdditiveBlending : THREE.NormalBlending, polygonOffset: true, polygonOffsetFactor: -3, fog: false });
    const me = new THREE.Mesh(new THREE.PlaneGeometry(R * 2, R * 2), mt); me.rotation.x = -Math.PI / 2; me.rotation.z = o.rot != null ? o.rot : Math.random() * 6.28; me.position.set(x, H(x, z) + 2, z); me.renderOrder = 2;
    let t = -(o.delay || 0); const grow = o.growT || 160, A = o.a || 0.85;
    return FX.add({ obj: me, update(dt) { t += dt; if (t < 0) { me.visible = false; return true; } me.visible = true; const k = t / dur; if (k >= 1) { me.geometry.dispose(); return false; }
      const s = Math.min(1, t / grow); me.scale.setScalar(0.4 + 0.6 * (1 - Math.pow(1 - s, 3))); mt.opacity = A * (k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3); return true; } });
  };
  const H = (x, z) => HK.world.height(x, z);
  HK.art.ink = () => tex('ink', (g, S) => { g.translate(S / 2, S / 2); g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, r = S * (0.3 + 0.08 * Math.sin(i * 2.7) + 0.05 * Math.sin(i * 7.1)); i ? g.lineTo(Math.cos(a) * r, Math.sin(a) * r) : g.moveTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill();
    for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + Math.sin(i) * 0.3, r = S * (0.36 + (i % 3) * 0.04); g.beginPath(); g.arc(Math.cos(a) * r, Math.sin(a) * r, S * (0.015 + (i % 4) * 0.012), 0, TAU); g.fill(); } }, 256);
  HK.art.blot = () => tex('blot', (g, S) => { const r = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.55, 'rgba(255,255,255,.8)'); r.addColorStop(0.8, 'rgba(255,255,255,.25)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, S, S); }, 128);
  HK.art.brush = () => tex('brush', (g, S) => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(S * 0.02, S / 2); g.quadraticCurveTo(S * 0.4, S * 0.3, S * 0.98, S * 0.42); g.quadraticCurveTo(S * 0.85, S * 0.56, S * 0.4, S * 0.62); g.quadraticCurveTo(S * 0.15, S * 0.6, S * 0.02, S / 2); g.fill(); for (let i = 0; i < 6; i++) { g.fillRect(S * (0.1 + i * 0.05), S * (0.4 + (i % 3) * 0.08), S * 0.08, 2); } }, 128);
  // chim Lạc cách điệu hoa văn trống đồng: mỏ dài, đuôi xòe
  HK.art.bird = () => tex('lacbird', (g, S) => { g.translate(S / 2, S / 2); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(S * 0.48, -S * 0.02); g.lineTo(S * 0.12, -S * 0.04); g.quadraticCurveTo(S * 0.05, -S * 0.14, -S * 0.04, -S * 0.08); g.quadraticCurveTo(-S * 0.2, -S * 0.3, -S * 0.34, -S * 0.36); g.quadraticCurveTo(-S * 0.24, -S * 0.12, -S * 0.2, -S * 0.04); g.lineTo(-S * 0.46, -S * 0.12); g.lineTo(-S * 0.36, S * 0.02); g.lineTo(-S * 0.48, S * 0.1); g.quadraticCurveTo(-S * 0.2, S * 0.1, -S * 0.04, S * 0.06); g.quadraticCurveTo(S * 0.08, S * 0.04, S * 0.12, 0); g.closePath(); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.arc(S * 0.06, -S * 0.06, S * 0.015, 0, TAU); g.fill(); }, 128);
  // bàn tay Phật (chưởng) nhìn từ trên xuống
  HK.art.palm = () => tex('palm', (g, S) => { g.translate(S / 2, S * 0.56); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, S * 0.08, S * 0.2, S * 0.24, 0, 0, TAU); g.fill(); for (const [x, l, a] of [[-0.15, 0.24, -0.18], [-0.05, 0.3, -0.05], [0.05, 0.31, 0.04], [0.15, 0.26, 0.15]]) { g.save(); g.translate(x * S, -S * 0.08); g.rotate(a); g.beginPath(); g.ellipse(0, -l * S / 2, S * 0.045, l * S / 2, 0, 0, TAU); g.fill(); g.restore(); } g.save(); g.translate(-S * 0.2, S * 0.1); g.rotate(-0.9); g.beginPath(); g.ellipse(0, -S * 0.1, S * 0.05, S * 0.13, 0, 0, TAU); g.fill(); g.restore();
    g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(0, S * 0.06, S * 0.05, 0, TAU); g.fill(); }, 256);
  // dây xích vàng (trận khóa)
  HK.art.chainTex = () => tex('chain', (g, S) => { g.strokeStyle = '#fff'; g.lineWidth = 5; for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(S * (0.14 + i * 0.24), S / 2, S * 0.12, i % 2 ? S * 0.05 : S * 0.1, 0, 0, TAU); g.stroke(); } }, 128);


  // ================= CHUÔNG VÀNG 3D (Kim Chung) — rơi xuống, ngân vang, toả sóng =================
  const bellGeo = {};
  function bellGeometry() {
    if (bellGeo.g) return bellGeo;
    const P = [[0, 1.3], [0.1, 1.29], [0.16, 1.24], [0.2, 1.14], [0.27, 1.02], [0.33, 0.82], [0.37, 0.58], [0.41, 0.34], [0.47, 0.14], [0.56, 0.03], [0.6, 0], [0.55, 0.0], [0.5, 0.05]];
    bellGeo.g = new THREE.LatheGeometry(P.map(p => new THREE.Vector2(p[0], p[1])), 36);
    bellGeo.band = new THREE.TorusGeometry(1, 0.035, 6, 36); bellGeo.knob = new THREE.SphereGeometry(0.09, 12, 8);
    return bellGeo;
  }
  FX.bell = function (x, z, o) {
    o = o || {}; const S = (o.size || 140) * SZ(), dur = o.dur || 1800, G = bellGeometry(), grp = new THREE.Group(), body = new THREE.Group();
    const mat = new THREE.MeshPhongMaterial({ color: o.color || 0xd8a238, emissive: o.emissive || 0x6a3a06, specular: 0xfff2c0, shininess: 70, transparent: true, opacity: o.opacity != null ? o.opacity : 0.95, side: THREE.DoubleSide, depthWrite: (o.opacity || 1) > 0.9 });
    const glow = new THREE.ShaderMaterial({ uniforms: { uC1: { value: col(0xfff0b0) }, uC2: { value: col(0xc07a10) }, uO: { value: 1 }, uT: { value: 0 } }, vertexShader: DOME_VS, fragmentShader: DOME_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    const b = new THREE.Mesh(G.g, mat); body.add(b); const sh = new THREE.Mesh(G.g, glow); sh.scale.setScalar(1.06); body.add(sh);
    for (const [y, r] of [[0.16, 0.47], [0.36, 0.41], [0.95, 0.28]]) { const t = new THREE.Mesh(G.band, mat); t.rotation.x = Math.PI / 2; t.position.y = y; t.scale.set(r, r, 1); body.add(t); }
    const k = new THREE.Mesh(G.knob, mat); k.position.y = 1.36; body.add(k);
    body.scale.setScalar(S); grp.add(body); grp.renderOrder = 4;
    const y0 = H(x, z), Hd = (o.h != null ? o.h : 520) * SZ(), fall = o.fall || 240, rings = o.rings || [fall + 40]; let t = -(o.delay || 0), next = 0;
    return FX.add({ obj: grp, update(dt) { t += dt; if (t < 0) { grp.visible = false; return true; } grp.visible = true; const k2 = t / dur; if (k2 >= 1) return false;
      const fu = o.follow, px = fu ? fu.x : x, pz = fu ? fu.z : z, gy = fu ? H(px, pz) : y0;
      const f = Math.min(1, t / fall); let yy = gy + Hd * (1 - f * f); if (f >= 1) yy = gy + Math.abs(Math.sin((t - fall) * 0.02)) * 18 * Math.exp(-(t - fall) * 0.008);
      grp.position.set(px, yy, pz);
      if (next < rings.length && t >= rings[next]) { next++; FX.shock(px, pz, { r: S * 3.2, color: 0xfff0c0, color2: 0xc08a20, w: 0.05 }); FX.shock(px, pz, { r: S * 2.3, delay: 110, color: 0xffe080, color2: 0x8a5a10, w: 0.04 }); FX.flash(px, gy + S * 0.7, pz, { size: S * 3, color: 0xffd070, dur: 300 }); body.userData.w = 1; }
      const w = body.userData.w || 0; if (w > 0) { body.userData.w = Math.max(0, w - dt * 0.0016); body.rotation.z = Math.sin(t * 0.045) * 0.12 * w; body.rotation.x = Math.cos(t * 0.04) * 0.06 * w; }
      glow.uniforms.uT.value = HK.now; const fade = k2 > 0.8 ? 1 - (k2 - 0.8) / 0.2 : 1; mat.opacity = (o.opacity != null ? o.opacity : 0.95) * fade; glow.uniforms.uO.value = fade * (0.6 + 0.4 * (body.userData.w || 0));
      return true; } });
  };

  // ================= SEN NỞ 3D — cánh sen xoè ra, xoay chậm, toả sáng =================
  const PETAL_FS = 'uniform vec3 uC1, uC2; uniform float uO; varying vec2 vUv; void main(){ float e = 1.0 - abs(vUv.x - 0.5) * 2.0; float a = (smoothstep(0.0, 0.25, e) * 0.6 + 0.25 + (1.0 - smoothstep(0.0, 0.12, e)) * 0.9) * uO; vec3 c = mix(uC2, uC1, vUv.y * 0.8 + (1.0 - e) * 0.5); gl_FragColor = vec4(c * a, a); }';
  function petalGeo(L, W, cup) {
    const pos = [], uv = [], idx = [], N = 10;
    for (let j = 0; j <= N; j++) { const t = j / N, w = Math.sin(Math.PI * Math.pow(t, 0.75)) * W * (1 - t * 0.15), x = t * L, y = cup * t * t * L; pos.push(x, y, -w, x, y, w); uv.push(0, t, 1, t); if (j) { const a = j * 2; idx.push(a - 2, a - 1, a, a - 1, a + 1, a); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
  }
  FX.lotus = function (x, z, o) {
    o = o || {}; const R = (o.r || 200) * SZ(), dur = o.dur || 1800, openT = o.openT || 500, grp = new THREE.Group(), list = [];
    const mk = (c1, c2) => new THREE.ShaderMaterial({ uniforms: { uC1: { value: col(c1) }, uC2: { value: col(c2) }, uO: { value: 1 } }, vertexShader: VS_UV, fragmentShader: PETAL_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    const mOut = mk(o.color || 0xfff0c0, o.color2 || 0xd08a20), mIn = mk(o.color3 || 0xffffff, o.color || 0xffe0a0);
    for (const [n, L, W, c0, c1, m, a0, cup] of [[o.n || 12, R, R * 0.22, 1.35, 0.32, mOut, 0, 0.25], [o.n2 || 9, R * 0.68, R * 0.18, 1.45, 0.62, mIn, 0.35, 0.4], [6, R * 0.38, R * 0.12, 1.5, 1.0, mIn, 0.1, 0.5]]) {
      const geo = petalGeo(L, W, cup);
      for (let i = 0; i < n; i++) { const piv = new THREE.Group(); piv.rotation.y = a0 + i / n * TAU; const tilt = new THREE.Group(); piv.add(tilt); tilt.add(new THREE.Mesh(geo, m)); grp.add(piv); list.push({ tilt, c0, c1 }); }
    }
    const core = new THREE.Sprite(new THREE.SpriteMaterial({ map: HK.art.glow(), color: o.coreColor || 0xffe8a0, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); core.scale.setScalar(R * 1.1); core.position.y = R * 0.15; grp.add(core);
    grp.renderOrder = 6; const y0 = H(x, z) + (o.y || 4); let t = -(o.delay || 0), em = 0;
    return FX.add({ obj: grp, update(dt) { t += dt; if (t < 0) { grp.visible = false; return true; } grp.visible = true; const k = t / dur; if (k >= 1) return false;
      const f = Math.min(1, t / openT), e = 1 - Math.pow(1 - f, 3); list.forEach(p => { p.tilt.rotation.z = p.c0 + (p.c1 - p.c0) * e; });
      const fu = o.follow; grp.position.set(fu ? fu.x : x, fu ? H(fu.x, fu.z) + 4 : y0, fu ? fu.z : z); grp.rotation.y += (o.spin || 0.0006) * dt; grp.scale.setScalar(0.5 + 0.5 * e);
      const fade = k > 0.75 ? 1 - (k - 0.75) / 0.25 : 1; mOut.uniforms.uO.value = fade * 0.62; mIn.uniforms.uO.value = fade * 0.5; core.material.opacity = fade * (0.7 + 0.3 * Math.sin(t * 0.01));
      if ((em -= dt) <= 0 && !FX.busy() && k < 0.7) { em = 140; FX.embers(grp.position.x, grp.position.y + 30, grp.position.z, { color: o.color || 0xfff0c0, color2: o.color2 || 0xd08a20, n: 3, r0: R * 0.6 }); }
      return true; } });
  };

  // ================= HÀO QUANG sau lưng / hình hiện (tượng Phật, mặt trời…) =================
  FX.halo = function (u, o) {
    o = o || {}; const mt = new THREE.SpriteMaterial({ map: o.map || HK.art.rays(), color: o.color || 0xffe0a0, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, opacity: 0 });
    const sp = new THREE.Sprite(mt), S = (o.size || 360) * SZ(), dur = o.dur || 1600; sp.renderOrder = o.front ? 9 : 1; let t = -(o.delay || 0); const v = new THREE.Vector3();
    return FX.add({ obj: sp, update(dt) { t += dt; if (t < 0) { sp.visible = false; return true; } sp.visible = true; const k = t / dur; if (k >= 1) return false;
      const ux = u.x, uz = u.z; v.set(ux - HK.R.camera.position.x, 0, uz - HK.R.camera.position.z).normalize().multiplyScalar(o.back != null ? o.back : 60);
      sp.position.set(ux + v.x, H(ux, uz) + (o.y || 150) + (o.rise || 0) * t, uz + v.z);
      const s = Math.min(1, t / (o.growT || 260)); sp.scale.setScalar(S * (0.5 + 0.5 * (1 - Math.pow(1 - s, 3))) * (1 + k * (o.grow || 0)));
      mt.rotation += (o.spin != null ? o.spin : 0.0004) * dt; mt.opacity = (o.a || 1) * (k < 0.7 ? Math.min(1, t / 200) : 1 - (k - 0.7) / 0.3); return true; } });
  };
  HK.art.rays = () => tex('rays', (g, S) => { g.translate(S / 2, S / 2); const r = g.createRadialGradient(0, 0, 0, 0, 0, S / 2); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.18, 'rgba(255,255,255,.7)'); r.addColorStop(0.45, 'rgba(255,255,255,.18)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(-S / 2, -S / 2, S, S);
    for (let i = 0; i < 36; i++) { const a = i / 36 * TAU, L = S * (i % 2 ? 0.34 : 0.48), w = i % 2 ? 0.035 : 0.05; const gr = g.createLinearGradient(0, 0, Math.cos(a) * L, Math.sin(a) * L); gr.addColorStop(0, 'rgba(255,255,255,.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a - w) * L, Math.sin(a - w) * L); g.lineTo(Math.cos(a + w) * L, Math.sin(a + w) * L); g.fill(); }
    g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, S * 0.2, 0, TAU); g.stroke(); g.lineWidth = 1.5; g.beginPath(); g.arc(0, 0, S * 0.24, 0, TAU); g.stroke(); }, 512);
  // tượng Phật ngồi thiền (bóng sáng, vẽ bằng nét đơn giản) cho Phật quang
  HK.art.buddha = () => tex('buddha', (g, S) => { const c = S / 2;
    const path = () => { g.beginPath(); g.moveTo(c - S * 0.045, S * 0.35); g.quadraticCurveTo(c - S * 0.17, S * 0.365, c - S * 0.2, S * 0.48); g.quadraticCurveTo(c - S * 0.22, S * 0.6, c - S * 0.3, S * 0.72); g.quadraticCurveTo(c, S * 0.79, c + S * 0.3, S * 0.72); g.quadraticCurveTo(c + S * 0.22, S * 0.6, c + S * 0.2, S * 0.48); g.quadraticCurveTo(c + S * 0.17, S * 0.365, c + S * 0.045, S * 0.35); g.closePath(); };
    // vầng sáng lớn sau thân
    let r = g.createRadialGradient(c, S * 0.5, 0, c, S * 0.5, S * 0.46); r.addColorStop(0, 'rgba(255,255,255,.28)'); r.addColorStop(0.75, 'rgba(255,255,255,.1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.beginPath(); g.ellipse(c, S * 0.5, S * 0.36, S * 0.46, 0, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 3; g.beginPath(); g.ellipse(c, S * 0.5, S * 0.34, S * 0.44, 0, 0, TAU); g.stroke();
    // vầng tròn sau đầu
    r = g.createRadialGradient(c, S * 0.27, S * 0.04, c, S * 0.27, S * 0.15); r.addColorStop(0, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.beginPath(); g.arc(c, S * 0.27, S * 0.15, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 4; g.beginPath(); g.arc(c, S * 0.27, S * 0.125, 0, TAU); g.stroke();
    // thân: tô mờ + viền sáng
    path(); r = g.createLinearGradient(0, S * 0.35, 0, S * 0.78); r.addColorStop(0, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,.3)'); g.fillStyle = r; g.fill();
    g.shadowColor = '#fff'; g.shadowBlur = 14; g.strokeStyle = '#fff'; g.lineWidth = 5; path(); g.stroke();
    // đầu, nhục kế, tai
    g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(c, S * 0.28, S * 0.062, S * 0.078, 0, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.arc(c, S * 0.192, S * 0.028, 0, TAU); g.fill(); g.stroke();
    g.lineWidth = 3; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(c + s * S * 0.066, S * 0.3, S * 0.012, S * 0.036, 0, 0, TAU); g.stroke(); }
    // nếp áo, tay kết ấn
    g.lineWidth = 3; g.beginPath(); g.moveTo(c - S * 0.05, S * 0.37); g.quadraticCurveTo(c + S * 0.06, S * 0.5, c + S * 0.18, S * 0.63); g.stroke(); g.beginPath(); g.moveTo(c - S * 0.14, S * 0.5); g.quadraticCurveTo(c - S * 0.1, S * 0.58, c - S * 0.16, S * 0.66); g.stroke();
    g.beginPath(); g.ellipse(c, S * 0.63, S * 0.075, S * 0.028, 0, 0, TAU); g.stroke(); g.beginPath(); g.moveTo(c - S * 0.26, S * 0.71); g.quadraticCurveTo(c, S * 0.66, c + S * 0.26, S * 0.71); g.stroke();
    // đài sen
    g.lineWidth = 3.5; for (let i = -4; i <= 4; i++) { g.save(); g.translate(c + i * S * 0.07, S * 0.81); g.rotate(i * 0.12); g.beginPath(); g.moveTo(0, S * 0.04); g.quadraticCurveTo(S * 0.05, -S * 0.02, 0, -S * 0.07); g.quadraticCurveTo(-S * 0.05, -S * 0.02, 0, S * 0.04); g.fillStyle = 'rgba(255,255,255,.35)'; g.fill(); g.stroke(); g.restore(); }
    g.shadowBlur = 0; g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(c - S * 0.32, S * 0.855, S * 0.64, S * 0.012); }, 512);
  HK.art.skull = () => tex('skull', (g, S) => { g.translate(S / 2, S / 2); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, -S * 0.06, S * 0.3, Math.PI * 0.85, Math.PI * 2.15); g.lineTo(S * 0.18, S * 0.3); g.lineTo(-S * 0.18, S * 0.3); g.closePath(); g.fill(); g.globalCompositeOperation = 'destination-out'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * S * 0.12, -S * 0.04, S * 0.08, S * 0.1, 0, 0, TAU); g.fill(); } g.beginPath(); g.moveTo(0, S * 0.08); g.lineTo(-S * 0.04, S * 0.16); g.lineTo(S * 0.04, S * 0.16); g.fill(); for (let i = -2; i <= 2; i++) g.fillRect(i * S * 0.06 - 2, S * 0.22, 4, S * 0.08); }, 128);
  // hình hiện lớn (tượng Phật, mặt quỷ…) mọc lên rồi tan
  FX.apparition = function (x, z, o) { o = o || {}; return FX.halo({ x, z }, Object.assign({ map: HK.art.buddha(), size: 700, y: 360, back: 120, spin: 0, dur: 2000, growT: 400 }, o)); };


  // =====================================================================
  //  MÂY / KHÓI / LỬA MỀM — hạt điểm có vân nhiễu (ảnh nhiễu dựng sẵn, nhẹ cho điện thoại).
  //  Mỗi hạt là một cụm mây xoay, mép bông, bị "ăn mòn" dần theo tuổi nên tan rất tự nhiên.
  //  kind: fire, holyfire, demonfire, smoke, poison, water, ink, arcane, holy, pollen, dust, steel, energy
  // =====================================================================
  let noiseTex = null;
  HK.art.noise = function () {
    if (noiseTex) return noiseTex; const S = 128, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), img = g.createImageData(S, S);
    const lat = (seed, P) => { const a = new Float32Array(P * P); let x = seed * 9301 + 49297; for (let i = 0; i < P * P; i++) { x = (x * 9301 + 49297) % 233280; a[i] = x / 233280; } return a; };
    const fbm = seed => { const out = new Float32Array(S * S); let amp = 0.5, tot = 0; for (const P of [4, 8, 16, 32]) { const L = lat(seed + P, P), cs = S / P; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const gx = x / cs, gy = y / cs, x0 = gx | 0, y0 = gy | 0, fx = gx - x0, fy = gy - y0, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy); const v = (a, b) => L[(b % P) * P + (a % P)]; const top = v(x0, y0) + (v(x0 + 1, y0) - v(x0, y0)) * sx, bot = v(x0, y0 + 1) + (v(x0 + 1, y0 + 1) - v(x0, y0 + 1)) * sx; out[y * S + x] += (top + (bot - top) * sy) * amp; } tot += amp; amp *= 0.5; } for (let i = 0; i < out.length; i++) out[i] /= tot; return out; };
    const A = fbm(7), B = fbm(31), C = fbm(77);
    for (let i = 0; i < S * S; i++) { img.data[i * 4] = A[i] * 255; img.data[i * 4 + 1] = B[i] * 255; img.data[i * 4 + 2] = C[i] * 255; img.data[i * 4 + 3] = 255; }
    g.putImageData(img, 0, 0); noiseTex = new THREE.CanvasTexture(c); noiseTex.wrapS = noiseTex.wrapT = THREE.RepeatWrapping; return noiseTex;
  };
  const CLOUD_VS = 'attribute float aA, aS, aR, aRot; varying float vA, vR, vRot; uniform float uScale; void main(){ vA = aA; vR = aR; vRot = aRot; vec4 mv = modelViewMatrix * vec4(position,1.0); gl_PointSize = (aA < 0.0 || aA >= 1.0) ? 0.0 : aS * uScale / -mv.z; gl_Position = projectionMatrix * mv; }';
  const CLOUD_FS = ['uniform sampler2D uN; uniform vec3 uC1, uC2; uniform float uA, uHot, uSoft; varying float vA, vR, vRot;',
    'void main(){ vec2 p = gl_PointCoord - 0.5; float cs = cos(vRot), sn = sin(vRot); p = mat2(cs, -sn, sn, cs) * p; float r = length(p) * 2.0; if (r > 1.0) discard;',
    '  vec4 t1 = texture2D(uN, p * 0.5 + vec2(vR, vR * 1.37) + vec2(0.0, vA * 0.22)); vec4 t2 = texture2D(uN, p * 1.1 + vec2(vR * 2.3, vR) - vec2(vA * 0.15, 0.0));',
    '  float n = t1.r * 0.62 + t2.g * 0.38;',
    '  float shape = 1.0 - smoothstep(uSoft, 1.0, r + (n - 0.5) * 0.85);',
    '  float er = smoothstep(vA * 0.9 - 0.05, vA * 0.9 + 0.22, n * 0.8 + shape * 0.45);',
    '  float a = shape * er * smoothstep(0.0, 0.07, vA) * uA;',
    '  float heat = clamp(shape * (1.05 - vA * 1.25) * 1.25 + (t2.b - 0.5) * 0.3, 0.0, 1.0);',
    '  vec3 c = mix(uC2, uC1, heat) + vec3(1.0) * pow(max(heat, 0.0), 3.0) * uHot;',
    '  gl_FragColor = vec4(c, a); }'].join('\n');
  const KIND = {
    fire: { add: 1, c1: 0xffc870, c2: 0xe03a08, hot: 0.6, a: 0.8, size: 110, life: 900, up: 0.12, grow: 0.9, drag: 0.002, spin: 0.002, soft: 0.3 },
    holyfire: { add: 1, c1: 0xffe0a0, c2: 0xe07a08, hot: 0.45, a: 0.6, size: 110, life: 950, up: 0.12, grow: 0.9, drag: 0.002, spin: 0.002, soft: 0.3 },
    demonfire: { add: 1, c1: 0xff8a50, c2: 0x8a0606, hot: 0.35, a: 0.85, size: 110, life: 950, up: 0.11, grow: 0.9, drag: 0.002, spin: 0.002, soft: 0.3 },
    smoke: { add: 0, c1: 0x8a8a8a, c2: 0x3a3a3a, hot: 0, a: 0.45, size: 140, life: 1500, up: 0.05, grow: 1.2, drag: 0.003, spin: 0.001, soft: 0.2, fixed: 1 },
    poison: { add: 0, c1: 0xb0e868, c2: 0x2a5a14, hot: 0.1, a: 0.6, size: 130, life: 1400, up: 0.04, grow: 1.0, drag: 0.003, spin: 0.0015, soft: 0.2 },
    water: { add: 0, c1: 0xb8e6ff, c2: 0x2a74c8, hot: 0.2, a: 0.5, size: 90, life: 800, up: 0.06, grow: 0.7, drag: 0.003, spin: 0.003, soft: 0.25 },
    ink: { add: 0, c1: 0x22222e, c2: 0x050508, hot: 0, a: 0.85, size: 120, life: 1300, up: 0.02, grow: 1.1, drag: 0.004, spin: 0.001, soft: 0.25, fixed: 1 },
    arcane: { add: 1, c1: 0xe8c8ff, c2: 0x5a18b0, hot: 0.4, a: 0.55, size: 100, life: 1000, up: 0.07, grow: 0.8, drag: 0.003, spin: 0.004, soft: 0.28 },
    holy: { add: 1, c1: 0xffe6a8, c2: 0xb07008, hot: 0.3, a: 0.34, size: 120, life: 1200, up: 0.09, grow: 0.9, drag: 0.003, spin: 0.0015, soft: 0.2 },
    pollen: { add: 1, c1: 0xffd0e4, c2: 0xc03a80, hot: 0.35, a: 0.48, size: 90, life: 1100, up: 0.05, grow: 0.8, drag: 0.003, spin: 0.002, soft: 0.25 },
    dust: { add: 0, c1: 0xc8b090, c2: 0x7a6048, hot: 0, a: 0.42, size: 150, life: 1200, up: 0.03, grow: 1.3, drag: 0.004, spin: 0.001, soft: 0.15, fixed: 1 },
    steel: { add: 1, c1: 0xd8ecff, c2: 0x3a6ab0, hot: 0.45, a: 0.45, size: 80, life: 700, up: 0.05, grow: 0.7, drag: 0.003, spin: 0.003, soft: 0.3 },
    energy: { add: 1, c1: 0xffe8b0, c2: 0xc0401a, hot: 0.45, a: 0.55, size: 100, life: 900, up: 0.08, grow: 0.8, drag: 0.003, spin: 0.002, soft: 0.28 }
  };
  FX.KIND = KIND;
  FX.cloud = function (x, y, z, o) {
    o = o || {}; if (FX.busy() && !o.force) return null;
    const K = KIND[o.kind] || KIND.energy, low = HK.R.GFX.lv === 'thap', n = Math.max(1, Math.round((o.n || 10) * NZ() * (low ? 0.6 : 1)));
    const life = o.life || K.life, size = (o.size || K.size) * SZ(), up = o.up != null ? o.up : K.up, emit = o.emit || 0;
    const pos = new Float32Array(n * 3), A = new Float32Array(n), S = new Float32Array(n), Rr = new Float32Array(n), Ro = new Float32Array(n), P = [];
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU, r0 = o.ring ? o.r0 || 0 : Math.sqrt(Math.random()) * (o.r0 || 0), sp = o.sp != null ? HK.rnd(o.sp * 0.6, o.sp * 1.2) : HK.rnd(0.01, 0.06);
      let px = x + Math.cos(a) * r0, pz = z + Math.sin(a) * r0, py = y + HK.rnd(0, o.yr || 0);
      if (o.pts) { const q = o.pts[i % o.pts.length]; px = q[0] + HK.rnd(-20, 20); pz = q[1] + HK.rnd(-20, 20); py = (q[2] != null ? q[2] : HK.world.height(q[0], q[1])) + HK.rnd(0, 30); }
      pos[i * 3] = px; pos[i * 3 + 1] = py; pos[i * 3 + 2] = pz;
      const vx = (o.dir ? o.dir.x : 0) + Math.cos(a) * sp, vz = (o.dir ? o.dir.z : 0) + Math.sin(a) * sp;
      P.push({ vx, vy: up * HK.rnd(0.6, 1.3), vz, l: life * HK.rnd(0.7, 1.2), t: -Math.random() * emit - (o.delay || 0), s0: size * HK.rnd(0.65, 1.3), sw: (o.swirl || 0) * HK.rnd(0.7, 1.3), a, cx: x, cz: z, spin: K.spin * HK.rnd(-1, 1) * 2 });
      A[i] = -1; Rr[i] = Math.random(); Ro[i] = Math.random() * TAU; S[i] = P[i].s0;
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aA', new THREE.BufferAttribute(A, 1)); g.setAttribute('aS', new THREE.BufferAttribute(S, 1)); g.setAttribute('aR', new THREE.BufferAttribute(Rr, 1)); g.setAttribute('aRot', new THREE.BufferAttribute(Ro, 1));
    const c1 = K.fixed || !o.color ? K.c1 : o.color, c2 = K.fixed || !o.color2 ? K.c2 : o.color2;
    const m = new THREE.ShaderMaterial({ uniforms: { uN: { value: HK.art.noise() }, uC1: { value: col(c1) }, uC2: { value: col(c2) }, uA: { value: (o.a || 1) * K.a }, uHot: { value: o.hot != null ? o.hot : K.hot }, uSoft: { value: K.soft }, uScale: { value: 1 } },
      vertexShader: CLOUD_VS, fragmentShader: CLOUD_FS, transparent: true, depthWrite: false, blending: K.add ? THREE.AdditiveBlending : THREE.NormalBlending });
    const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.renderOrder = K.add ? 6 : 5;
    const grav = o.grav || 0, drag = o.drag || K.drag, grow = o.grow != null ? o.grow : K.grow;
    return FX.add({ obj: pts, update(dt) { m.uniforms.uScale.value = FX.ptScale; let any = false;
      for (let i = 0; i < n; i++) { const q = P[i]; q.t += dt; if (q.t < 0) { any = true; A[i] = -1; continue; } const k = q.t / q.l; if (k >= 1) { A[i] = 1; continue; } any = true;
        const f = Math.exp(-drag * dt); q.vx *= f; q.vz *= f; q.vy = q.vy * Math.exp(-drag * 0.5 * dt) - grav * dt;
        let px = pos[i * 3], pz = pos[i * 3 + 2]; if (q.sw) { const dx = px - q.cx, dz = pz - q.cz; px += -dz * q.sw * dt * 0.001; pz += dx * q.sw * dt * 0.001; }
        pos[i * 3] = px + q.vx * dt; pos[i * 3 + 1] += q.vy * dt; pos[i * 3 + 2] = pz + q.vz * dt;
        A[i] = k; S[i] = q.s0 * (0.55 + 0.45 * Math.min(1, k * 5)) * (1 + grow * k); Ro[i] += q.spin * dt; }
      g.attributes.position.needsUpdate = true; g.attributes.aA.needsUpdate = true; g.attributes.aS.needsUpdate = true; g.attributes.aRot.needsUpdate = true; return any; } });
  };
  // phần phụ theo chất liệu: giọt nước, cánh hoa, đốm sáng, tia thép, than hồng, giọt mực…
  FX.kindExtra = function (kind, x, y, z, s, o) {
    s = s || 1; o = o || {}; const c = o.color, c2 = o.color2;
    if (kind === 'water') FX.burst(x, y, z, { tex: 'glow', color: 0xf0fdff, color2: c2 || 0x3aa0e0, n: 16 * s, size: 22, sp0: 0.1, sp1: 0.4 * s, up0: 0.35, up1: 0.8, grav: 0.003, life: 800, r0: 40 * s });
    else if (kind === 'pollen') FX.petals(x, z, { n: 12 * s, y0: y - HK.world.height(x, z) + 20, r0: 60 * s, sp1: 0.3 * s });
    else if (kind === 'holy') FX.glitter(x, y, z, { color: c || 0xfff0c0, n: 10 * s, r0: 60 * s, up0: 0.08, up1: 0.25, life: 1300 });
    else if (kind === 'steel') FX.streaks(x, y, z, { color: 0xffffff, color2: c2 || 0x4a7ac0, n: 14 * s, sp1: 0.9, life: 450 });
    else if (kind === 'fire' || kind === 'holyfire' || kind === 'demonfire') FX.embers(x, y, z, { color: c || (kind === 'demonfire' ? 0xff7a4a : 0xffd070), color2: c2 || 0xd0300a, n: 8 * s, r0: 50 * s });
    else if (kind === 'ink') FX.burst(x, y, z, { tex: 'glow', normal: true, color: 0x14141e, color2: 0x2a2a44, n: 12 * s, size: 30, sp0: 0.1, sp1: 0.4, up0: 0.3, up1: 0.7, grav: 0.003, life: 700 });
    else if (kind === 'arcane') FX.glitter(x, y, z, { color: c || 0xe0b0ff, n: 8 * s, r0: 50 * s, life: 1000 });
    else if (kind === 'poison') FX.embers(x, y, z, { color: 0xd8ff90, color2: 0x2a8a2a, n: 6 * s, r0: 50 * s });
  };

  // ================= chớp sáng =================
  FX.flash = function (x, y, z, o) {
    if (FX.noGlare(o)) return null; o = o || {}; const S0 = Math.min(((o.size || 120) * SZ()), 300), dur = o.dur || 260, grp = new THREE.Group();   // bản 9.14: chặn chớp trắng quá to
    const mt = new THREE.SpriteMaterial({ map: HK.art[o.tex || 'star4'](), color: o.color || 0xffe0a0, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
    const mg = new THREE.SpriteMaterial({ map: HK.art.glow(), color: o.color || 0xffe0a0, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
    const s = new THREE.Sprite(mt), gs = new THREE.Sprite(mg), core = new THREE.Sprite(new THREE.SpriteMaterial({ map: HK.art.glow(), color: new THREE.Color(o.color || 0xffe0a0).lerp(new THREE.Color(0xffffff), 0.5), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    grp.add(gs, s, core); grp.position.set(x, y, z); grp.renderOrder = 8; mt.rotation = Math.random() * 3; const spin = HK.rnd(-0.003, 0.003); let t = 0;
    if (S0 >= 200) { FX.glitter(x, y, z, { color: o.color || 0xffe0a0, n: Math.min(16, 4 + S0 / 40), r0: S0 * 0.25, sp1: 0.12, life: 800, size: 30 }); if (S0 >= 260) FX.light(x, y + 40, z, o.color || 0xffe0a0, Math.min(2.5, S0 / 200), dur * 2); }
    return FX.add({ obj: grp, update(dt) { t += dt; const q = t / dur; if (q >= 1) return false; const e = 1 - Math.pow(1 - Math.min(1, q * 2), 3);
      s.scale.setScalar(S0 * (0.4 + e * 0.9)); gs.scale.setScalar(S0 * (0.7 + e * 0.8)); core.scale.setScalar(S0 * 0.35 * (1 - q)); mt.rotation += spin * dt;
      mt.opacity = 1 - q * q; mg.opacity = (1 - q) * 0.4; core.material.opacity = (1 - q) * 0.6; return true; } });
  };

  // ================= KIM TUYẾN: sao 4 cánh lấp lánh, trôi nhẹ (rải lên mọi hiệu ứng lớn) =================
  FX.glitter = function (x, y, z, o) {
    if (FX.noGlare(o)) return null; o = o || {}; if (FX.busy() && !o.force) return null;
    return FX.burst(x, y, z, Object.assign({ tex: 'star4', twinkle: 1.0, color: o.color || 0xfff4d0, color2: 0xffffff, n: 12, size: 34, sp0: 0.0, sp1: 0.08, up0: 0.04, up1: 0.2, grav: -0.00003, drag: 0.004, life: 1000, r0: 60, fadeIn: true }, o, { color2: o.color2 || 0xffffff }));
  };
  // ảnh sao 4 cánh: tia mảnh dài + lõi tròn
  HK.art.star4 = () => tex('star4', (g, S) => { const c = S / 2; g.translate(c, c);
    const r = g.createRadialGradient(0, 0, 0, 0, 0, c * 0.35); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.beginPath(); g.arc(0, 0, c * 0.35, 0, TAU); g.fill();
    for (const [a, L, w] of [[0, 1, 0.07], [Math.PI / 2, 1, 0.07], [Math.PI / 4, 0.55, 0.05], [-Math.PI / 4, 0.55, 0.05]]) { g.save(); g.rotate(a); const gr = g.createLinearGradient(-c * L, 0, c * L, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(-c * L, 0); g.quadraticCurveTo(0, -c * w, c * L, 0); g.quadraticCurveTo(0, c * w, -c * L, 0); g.fill(); g.restore(); } }, 128);

  // ================= ÁNH SÁNG ĐỘNG: vài đèn điểm dùng chung, rọi màu hiệu ứng lên đất và nhân vật =================
  // (đèn được tạo sẵn một lần trong cảnh với cường độ 0 để không phải biên dịch lại shader)
  FX.lights = [];
  FX.initLights = function () { if (FX.lights.length || HK.R.GFX.lv === 'thap' && HK.MOBILE) return; for (let i = 0; i < 3; i++) { const l = new THREE.PointLight(0xffffff, 0, 900, 2); l.position.set(0, -9999, 0); scene().add(l); FX.lights.push({ l, t: 1, dur: 1, I: 0 }); } };
  FX.tickLights = dt => { for (const L of FX.lights) { if (L.t >= L.dur) { L.l.intensity = 0; continue; } L.t += dt; const k = L.t / L.dur; L.l.intensity = L.I * (k < 0.15 ? k / 0.15 : Math.pow(Math.max(0, 1 - (k - 0.15) / 0.85), 2)); } };
  FX.light = function (x, y, z, color, I, dur, dist) {
    if (!FX.lights.length || FX.noGlare()) return; let best = FX.lights[0]; for (const L of FX.lights) { const left = L.I * Math.max(0, 1 - L.t / L.dur); if (left < best.I * Math.max(0, 1 - best.t / best.dur)) best = L; }
    best.l.color.set(color || 0xffe0a0); best.l.position.set(x, y, z); best.l.distance = dist || 1100; best.I = I || 2; best.t = 0; best.dur = dur || 600;
  };

  // ================= dấu chỉ điểm đến =================
  FX.marker = function (x, z, color) {
    const mt = new THREE.MeshBasicMaterial({ color: color || 0xffffff, transparent: true, depthWrite: false });
    const r = new THREE.Mesh(new THREE.RingGeometry(16, 24, 32), mt); r.rotation.x = -Math.PI / 2; r.position.set(x, HK.world.height(x, z) + 3, z); let t = 0;
    return FX.add({ obj: r, update(dt) { t += dt; if (t > 700) return false; mt.opacity = 1 - t / 700; r.scale.setScalar(1 + t / 1400); return true; } });
  };
})(window.HK);
