/* =====================================================================
   data/dong_que.js — ĐỒNG QUÊ: RUỘNG LÚA, VƯỜN RAU, RUỘNG CẢI, NƯƠNG NGÔ, GIÀN BẦU, VƯỜN QUẢ (bản 1)
   - Ruộng lúa: bỏ ruộng cũ (nước phẳng + cây lúa que + bờ hộp, hoặc ruộng vẽ tay gt/ruong_*) và lát lại bằng
     ô ruộng Nguyệt Ảnh (ml_ruongmau2 / ml_ruongmau3) ghép theo lưới chéo, đúng cách Chiến trường Đông Đoài
     (ô thoi 326 × 261 theo hai trục chéo, bước 344 × 279, chừa bờ 18). Thêm bù nhìn, đống rơm ven ruộng.
   - Khu trồng trọt mới quanh làng: vườn rau (luống ml_ruongmau1), ruộng cải (đất xới + hàng cải), nương ngô,
     giàn bầu bí, vườn quả (cam, hồng, chuối, cau); rào tre phía sau, thúng, chum, bù nhìn, bướm bay.
     Tự tìm chỗ đất trống: không đè đường, nhà, cây, nước, NPC, lối vào bản đồ, không dốc.
   - Ảnh: Nguyệt Ảnh (ml_atlas0: ô ruộng, luống rau, cây quả, rào, thúng, rơm), Võ Lâm 2 (cải, ngô, giàn bầu,
     bù nhìn, đống rơm, ảnh động bướm). Không thêm tệp ảnh mới.
   - Không sửa maps/*.js: bọc HK.MAPS.<id>.build như map_vl2.js / vien_rung.js (bắt lời gọi SP.build của bản đồ,
     bỏ đồ trang trí cũ nằm trong ruộng trước khi dựng, dựng xong thì đặt cảnh mới và dựng riêng nhóm ảnh mới).
   Toạ độ trong CFG là đv thiết kế của từng bản đồ (thế giới = × K).
   ===================================================================== */
(function (HK) {
  'use strict';
  const SP = HK.SP; if (!SP || !HK.MAPS) return;
  HK.DONGQUE = { v: 7 };   // bản đồ đọc cờ này: không tô bùn hình chữ nhật dưới ruộng / ruộng muối nữa
  const S2 = Math.SQRT1_2, hyp = Math.hypot;
  const EA = [S2, -S2], EB = [S2, S2];          // hai trục chéo của ô ruộng (như Chiến trường)
  const TA = 344, TB = 279;                     // bước ô ml_ruongmau2/3 theo trục a, b (cạnh 326 / 261 + bờ 18)
  const T1A = 226, T1B = 144;                   // bước luống ml_ruongmau1 (cạnh 213 / 130)

  const CFG = {
    vanlang: { K: 1, n: 7, seed: 31, lua: true,
      fields: [{ x0: 4300, z0: 1500, x1: 9700, z1: 3900 }, { x0: 9300, z0: 3800, x1: 10800, z1: 5600 }],
      anchors: [[7900, 5500], [6050, 7950], [5000, 4700], [9900, 6400], [8450, 7250], [4800, 6900]] },
    coloa: { K: 1.4, n: 7, seed: 32, lua: true,
      fields: [{ x0: 6300, z0: 14050, x1: 7550, z1: 15750 }, { x0: 8250, z0: 14050, x1: 10400, z1: 15750 }, { x0: 11500, z0: 13650, x1: 12700, z1: 14950 }],
      anchors: [[12600, 4400], [4200, 4750], [11250, 15950], [3100, 11500], [13600, 13250], [9300, 13300]] },
    melinh: { K: 1.4, n: 5, seed: 33, lua: true,
      fields: [{ x0: 4400, z0: 13050, x1: 5500, z1: 13900 }, { x0: 5950, z0: 13250, x1: 7300, z1: 14250 }, { x0: 7800, z0: 12900, x1: 9000, z1: 13850 }],
      anchors: [[4900, 12150], [6500, 12500], [3500, 10900], [8400, 12300]] },
    datrach: { K: 1.4, n: 5, seed: 34, lua: true,
      fields: [{ x0: 2500, z0: 11600, x1: 3700, z1: 12500 }, { x0: 4100, z0: 11800, x1: 5200, z1: 12700 }, { x0: 2500, z0: 4300, x1: 3700, z1: 5150 }],
      anchors: [[3600, 10300], [4700, 11100], [3100, 5800], [2600, 9400]] },
    bachdang: { K: 1.4, n: 5, seed: 35,
      fields: [{ x0: 3800, z0: 11050, x1: 5000, z1: 11950 }, { x0: 5300, z0: 11350, x1: 6400, z1: 12250 }, { x0: 2400, z0: 11450, x1: 3400, z1: 12250 }],
      anchors: [[2900, 9520], [4300, 10300], [1900, 10600], [5800, 10600]],
      lua: true, bd: true,   // ruộng lúa (ảnh của chủ dự án, spr/bd2_atlas.webp); bd: cọc, xác thuyền
      salt: [{ x0: 9300, z0: 11000, x1: 10300, z1: 11650 }, { x0: 10450, z0: 11050, x1: 11200, z1: 11650 }, { x0: 9400, z0: 11850, x1: 10500, z1: 12400 }] }
  };
  // thứ tự loại vườn (xoay vòng theo từng bản đồ)
  const KINDS = ['cai', 'rau', 'ngo', 'qua', 'bau', 'cai', 'rau', 'ngo'];
  const DIMS = { cai: [2, 2], rau: [3, 3], ngo: [2, 2], bau: [2, 1], qua: [3, 2] };   // số ô theo trục a, b

  const segD = (x, z, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz, t = L ? Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L)) : 0; return hyp(x - ax - dx * t, z - az - dz * t); };

  // ======================= BẠCH ĐẰNG: ẢNH CỦA CHỦ DỰ ÁN (bản 3) =======================
  // spr/bd2_atlas.webp: 6 xác thuyền nhỏ, xác thuyền buồm lớn (nhìn ngang), xác thuyền mắc cọc (nhìn chéo), 6 cọc lẻ, 3 cụm cọc, ô ruộng lúa chín.
  // [x, y, rộng, cao, ax, ay] trong atlas; ax, ay: điểm neo (tỉ lệ từ trái, từ đáy)
  const BD2_A = {"bd2_dam0":[823,1656,470,263,0.219,0.046],"bd2_dam1":[1295,1656,470,237,0.241,0.0],"bd2_dam2":[944,1978,470,199,0.216,0.0],"bd2_dam3":[0,1978,470,235,0.253,0.0],"bd2_dam4":[472,1978,470,221,0.266,0.0],"bd2_dam5":[1416,1978,470,192,0.124,0.0],"bd2_damlon":[842,1125,900,409,0.533,0.0],"bd2_coc_c5":[1744,1125,198,330,0.389,0.0],"bd2_coc_c3":[570,1656,137,300,0.464,0.0],"bd2_coc_c1":[709,1656,112,300,0.228,0.003],"bd2_damcoc":[0,0,880,592,0.178,0.0],"bd2_coc0":[0,1656,119,320,0.181,0.0],"bd2_coc1":[121,1656,59,320,0.542,0.0],"bd2_coc2":[182,1656,109,320,0.835,0.0],"bd2_coc3":[293,1656,57,320,0.395,0.0],"bd2_coc4":[352,1656,90,320,0.189,0.0],"bd2_coc5":[444,1656,124,320,0.198,0.0],"bd2_lua":[0,594,840,529,0.511,0.023],"bd2_luax":[882,0,840,532,0.501,0.011],"bd2_ruong0":[842,594,840,529,0.483,0.008],"bd2_ruong1":[0,1125,840,529,0.485,0.006]};
  const BD2_FP = {"bd2_lua":{"L":[17.3,296.5],"T":[420.3,71.4],"R":[825.7,294.1],"B":[422.7,519.1],"W":840,"H":529},"bd2_luax":{"L":[16.7,307.8],"T":[419.7,78.0],"R":[825.1,302.4],"B":[422.1,532.2],"W":840,"H":532},"bd2_ruong0":{"L":[17.3,296.5],"T":[420.3,71.4],"R":[825.7,294.1],"B":[422.7,519.1],"W":840,"H":529},"bd2_ruong1":{"L":[17.3,296.5],"T":[420.3,71.4],"R":[825.7,294.1],"B":[422.7,519.1],"W":840,"H":529}};   // góc thoi mặt ruộng trong từng ảnh ô ruộng (T suy ra)
  const BD2_FIX = { bd2_dam0: [0.5, 0.25], bd2_dam1: [0.5, 0.22], bd2_dam2: [0.5, 0.22], bd2_dam3: [0.5, 0.22], bd2_dam4: [0.5, 0.22], bd2_dam5: [0.5, 0.2], bd2_damlon: [0.52, 0.07], bd2_damcoc: [0.5, 0.3] };
  for (const k in BD2_FP) { const F = BD2_FP[k]; BD2_FIX[k] = [(F.L[0] + F.R[0]) / 2 / F.W, 1 - (F.T[1] + F.B[1]) / 2 / F.H]; }   // ô ruộng: neo ở tâm thoi
  const TILE_WS = 1.4, TILE_D = 620;   // ô ruộng: cỡ thế giới như nhau ở mọi bản đồ (đường chéo ngang thoi 620)
  // ruộng: đất cày (bd2_ruong0), mạ mới cấy (bd2_ruong1), lúa xanh (bd2_luax), lúa chín (bd2_lua)
  let bd2Tex = null;
  async function bd2Load() {
    if (bd2Tex) return bd2Tex;
    const VL = HK.VL, img = await new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = VL.base + 'spr/bd2_atlas.webp?v=4'; });   // ?v: atlas đổi bố cục thì tăng số để trình duyệt không dùng ảnh cũ
    if (!img) { console.warn('dong_que: không tải được spr/bd2_atlas.webp'); return null; }
    bd2Tex = {};
    for (const k in BD2_A) {
      const [x, y, w, h] = BD2_A[k], c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(img, x, y, w, h, 0, 0, w, h);
      const tx = new THREE.CanvasTexture(c); tx.encoding = THREE.sRGBEncoding; tx.anisotropy = 4; bd2Tex[k] = tx; VL.tex['spr/' + k + '.webp'] = tx;
    }
    // khai báo cho HK.SP (cỡ theo đv thiết kế Bạch Đằng; bản đồ nhân K)
    const man = (k, kind, wd, extra) => { const [, , w, h] = BD2_A[k], fx = BD2_FIX[k], a = fx || [BD2_A[k][4], BD2_A[k][5]]; SP.man[k] = Object.assign({ k: kind, w: wd, h: wd * h / w, ax: a[0], ay: a[1] }, extra || {}); };
    for (const k in BD2_FP) { const F = BD2_FP[k]; man(k, 'flat', TILE_D / TILE_WS * F.W / (F.R[0] - F.L[0])); }
    for (let i = 0; i < 6; i++) man('bd2_dam' + i, 'prop', 420, { r: 70 });
    man('bd2_damlon', 'prop', 600, { r: 110 }); man('bd2_damcoc', 'prop', 620, { r: 120 });
    return bd2Tex;
  }
  // ảnh đứng (billboard như HK.SP) chìm dưới nước (bản 4): mép nước gợn sóng theo thời gian và vị trí, có viền bọt,
  // phần dưới mặt nước không cắt phẳng mà mờ dần, ám màu nước đục. Hai lượt: phần nổi (đặc, ghi độ sâu) + phần chìm (trong suốt, vẽ sau mặt nước)
  const WL_GLSL = 'uniform float uSurf, uT; varying vec3 vWP;\n' +
    'float wh1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }\n' +
    'float wvn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(wh1(i), wh1(i + vec2(1.0, 0.0)), f.x), mix(wh1(i + vec2(0.0, 1.0)), wh1(i + vec2(1.0, 1.0)), f.x), f.y); }\n' +
    'float wlD(){ float t = uT * 0.001; float w = 2.4 * sin(vWP.x * 0.045 + t * 1.6) + 1.7 * sin(vWP.z * 0.06 - t * 2.1 + vWP.x * 0.013) + 4.0 * (wvn(vWP.xz * 0.018 + vec2(t * 0.12, -t * 0.07)) - 0.5) + 1.2 * sin(vWP.x * 0.11 - t * 3.3); return vWP.y - (uSurf + w); }\n';
  function clipBillboardMat(tex, uSurf, under) {
    const m = under ? new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: THREE.DoubleSide, alphaTest: 0.01 })
      : new THREE.MeshBasicMaterial({ map: tex, alphaTest: 0.45, side: THREE.DoubleSide });
    m.onBeforeCompile = sh => {
      sh.uniforms.uSurf = uSurf; sh.uniforms.uT = SP.U.uT;
      sh.vertexShader = 'varying vec3 vWP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\nvWP = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;\n#else\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;\n#endif');
      sh.fragmentShader = WL_GLSL + sh.fragmentShader.replace('void main() {', 'void main() {\nfloat wd = wlD();\n' + (under ? 'if (wd > 1.5 || wd < -60.0) discard;' : 'if (wd < 1.5) discard;'))
        .replace('#include <map_fragment>', '#include <map_fragment>\n' +
          'diffuseColor.rgb *= mix(0.55, 1.0, smoothstep(0.0, 32.0, wd));\n' +   // sát nước sẫm ướt
          (under ? 'float uw = clamp(-wd / 34.0, 0.0, 1.0); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.15, 0.25, 0.24), 0.45 + 0.45 * uw); diffuseColor.a *= 0.62 * (1.0 - uw) * (1.0 - uw);\n' : '') +
          'float t2 = uT * 0.001, foam = (1.0 - smoothstep(0.0, 2.8, abs(wd - 0.6))) * (0.55 + 0.45 * sin(vWP.x * 0.21 + vWP.z * 0.13 + t2 * 3.0));\n' +
          'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.80, 0.87, 0.85), foam * 0.5);');
    };
    m.customProgramCacheKey = () => under ? 'bd2wl_u' : 'bd2wl_a';
    return m;
  }
  const bbGeo = (() => { let g = null; return () => g || (g = new THREE.PlaneGeometry(1, 1).translate(0.5, 0.5, 0)); })();
  // ma trận billboard giống HK.SP: dời tới (x, y, z) · nghiêng theo góc nhìn · cỡ · neo
  function bbMatrix(m4, k, x, y, z, w, flip) {
    const [, , iw, ih] = BD2_A[k], fx = BD2_FIX[k], ax = fx ? fx[0] : BD2_A[k][4], ay = fx ? fx[1] : BD2_A[k][5], h = w * ih / iw;
    const tr = new THREE.Matrix4().makeTranslation(x, y, z), rot = new THREE.Matrix4().makeRotationX(-(SP.pitch || 0.62)), sc = new THREE.Matrix4().makeScale(flip ? -w : w, h, 1), off = new THREE.Matrix4().makeTranslation(-ax, -ay, 0);
    return m4.copy(tr).multiply(rot).multiply(sc).multiply(off);
  }
  // bãi cọc: thay cọc 3D (trụ + nón) bằng ảnh cọc gỗ / cụm cọc; vẫn nằm trong nhóm nhô lên hạ xuống theo con nước
  function bd2Stakes(K) {
    let old = null; HK.R.scene.traverse(o => { if (!old && o.isInstancedMesh && o.material && o.material.customProgramCacheKey && o.material.customProgramCacheKey() === 'bdclip_coc') old = o; });
    if (!old || !old.parent) return { n: 0 };
    const fake = { uniforms: {}, vertexShader: '#include <begin_vertex>', fragmentShader: 'void main() {\n#include <color_fragment>' };
    try { old.material.onBeforeCompile(fake); } catch (e) {}
    const uSurf = fake.uniforms.uSurf || { value: -1e9 };
    const R = HK.seeded(4471), m4 = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3();
    const SINGLE = ['bd2_coc0', 'bd2_coc1', 'bd2_coc2', 'bd2_coc3', 'bd2_coc4', 'bd2_coc5', 'bd2_coc_c1'], CLUSTER = ['bd2_coc_c3', 'bd2_coc_c5', 'bd2_coc_c3'];
    const by = {};
    for (let i = 0; i < old.count; i++) {
      old.getMatrixAt(i, m4); m4.decompose(p, q, s);
      const cl = R() < 0.15, k = cl ? CLUSTER[(R() * CLUSTER.length) | 0] : SINGLE[(R() * SINGLE.length) | 0], sz = s.y || 1;
      const hgt = (cl ? 175 : 165) * sz * (0.9 + R() * 0.2), w = hgt * BD2_A[k][2] / BD2_A[k][3];
      (by[k] = by[k] || []).push([p.x, -48 * sz, p.z, w, R() < 0.5]);
    }
    let n = 0;
    for (const k in by) {
      const L = by[k];
      for (const under of [false, true]) {
        const im = new THREE.InstancedMesh(bbGeo(), clipBillboardMat(bd2Tex[k], uSurf, under), L.length);
        L.forEach(([x, y, z, w, f], i) => im.setMatrixAt(i, bbMatrix(m4, k, x, y, z, w, f))); im.instanceMatrix.needsUpdate = true; im.frustumCulled = false; if (under) im.renderOrder = 2; old.parent.add(im);
      }
      n += L.length;
    }
    old.visible = false;
    return { n, uSurf };
  }
  // xác thuyền giặc sau trận: thay thuyền 3D đang mắc cọc bằng ảnh xác thuyền (trong trận vẫn là thuyền 3D chạy, cháy)
  let BDW = null;
  function bd2Wrecks(uSurf) {
    WFX = null;
    const ships = []; HK.R.scene.traverse(o => { const u = o.userData; if (u && u.body && u.sails && u.L >= 330 && !u.rowers) ships.push(o); });
    if (!ships.length || !uSurf) return 0;
    ships.sort((a, b) => b.userData.L - a.userData.L);   // thuyền lớn nhất trước
    const KEYS = ['bd2_damcoc', 'bd2_damlon', 'bd2_dam1', 'bd2_dam3', 'bd2_dam0', 'bd2_dam4', 'bd2_dam2'], m4 = new THREE.Matrix4();
    BDW = ships.map((o, i) => {
      const k = KEYS[i % KEYS.length], w = k === 'bd2_damcoc' ? 640 : k === 'bd2_damlon' ? 600 : 430;
      const mesh = new THREE.Group(); mesh.matrixAutoUpdate = false; mesh.visible = false;
      for (const under of [false, true]) { const ms = new THREE.Mesh(bbGeo(), clipBillboardMat(bd2Tex[k], uSurf, under)); ms.frustumCulled = false; if (under) ms.renderOrder = 2; mesh.add(ms); }
      (o.parent || HK.R.scene).add(mesh);
      return { o, mesh, k, w, flip: i % 2 === 1 };
    });
    return BDW.length;
  }
  // lửa âm ỉ, khói đen, sương mù trên xác thuyền (bản 5): ảnh động Võ Lâm 2 (lửa, ngọn lửa, sương) dựng một lần khi xác thuyền hiện,
  // khói đen + tàn lửa bay lên phát theo nhịp (HK.fx), chỉ khi camera ở gần
  let WFX = null;
  // điểm nằm trên thân xác thuyền: lấy mẫu điểm ảnh đặc trong ảnh xác thuyền, đổi ra toạ độ thế giới trên tấm billboard
  // (điểm cao v trong mặt phẳng nghiêng → y = v·cos(góc nhìn), lùi z = v·sin(góc nhìn)), bỏ phần sát / dưới mặt nước
  const MASK = {};
  function hullPoints(w, n, R) {
    const k = w.k, K = (HK.BD && HK.BD.K) || 1.4;
    let M = MASK[k];
    if (!M) { const cv = bd2Tex[k] && bd2Tex[k].image; if (!cv || !cv.getContext) return []; const W = cv.width, H = cv.height, d = cv.getContext('2d').getImageData(0, 0, W, H).data, pts = [];
      for (let y = 4; y < H; y += 6) for (let x = 4; x < W; x += 6) if (d[(y * W + x) * 4 + 3] > 225) pts.push([x / W, y / H]);
      M = MASK[k] = pts; }
    const [, , iw, ih] = BD2_A[k], fx = BD2_FIX[k], ax = fx[0], ay = fx[1], h = w.w * ih / iw, p = SP.pitch || 0.62, cp = Math.cos(p), sp = Math.sin(p);
    const ok = M.map(([u, v]) => [((w.flip ? -1 : 1) * (u - ax)) * w.w, (1 - v - ay) * h]).filter(([, v]) => v * cp - 16 > 34);
    const out = [];
    for (let i = 0; i < n && ok.length; i++) { const [u, v] = ok[(R() * ok.length) | 0]; out.push({ x: (w.o.position.x + u) * K, z: (w.o.position.z - v * sp) * K, y: (v * cp - 16) * K }); }
    return out;
  }
  function wreckFx() {
    const ASP = HK.ASP; if (!ASP || !BDW) return;
    const K = (HK.BD && HK.BD.K) || 1.4, R = HK.seeded(8123), sr = (a, b) => a + R() * (b - a), low = HK.R.GFX && HK.R.GFX.lv === 'thap';
    const before = new Set(HK.R.scene.children); ASP.items = [];
    for (const w of BDW) {
      if (!w.mesh.visible) continue;
      const x = w.o.position.x * K, z = w.o.position.z * K, big = w.w > 500;
      // đốm lửa đỏ đậm (a_ngon2) chỉ trên thân thuyền, to nhỏ khác nhau
      const fire = hullPoints(w, (big ? 8 : 4) - (low ? 2 : 0), R);
      fire.forEach((p, i) => { const sz = i % 3 === 0 ? sr(1.25, 1.7) : sr(0.55, 1.0); ASP.add('a_ngon2', p.x, p.z, { s: sz * K, y: p.y, op: sr(0.82, 0.98), flip: R() < 0.5 }); });
      for (let i = 0; i < (low ? 1 : 2); i++) ASP.add('a_suong', x + sr(-1, 1) * w.w * K * 0.4, z + sr(-60, 120) * K, { s: sr(1.5, 2.1) * K, y: sr(10, 40), op: sr(0.28, 0.4), drift: sr(70, 120), flip: R() < 0.5 });
      w.fx = { t: sr(0, 1500), e: sr(0, 600), x, z, big, pts: hullPoints(w, 12, R) };
    }
    if (ASP.items.length) ASP.build(HK.R.scene, low);
    WFX = HK.R.scene.children.filter(o => !before.has(o));
  }
  function wreckFxTick(dt) {
    const cam = HK.cam, F = HK.fx; if (!cam || !F) return;
    for (const w of BDW) {
      const f = w.fx; if (!f || !f.pts.length || !w.mesh.visible || hyp(cam.tx - f.x, cam.tz - f.z) > 3600) continue;
      if ((f.t -= dt) < 0) {   // khói đen bốc lên từ chỗ cháy trên thân thuyền
        f.t = (f.big ? 900 : 1400) + Math.random() * 1200; const p = f.pts[(Math.random() * f.pts.length) | 0];
        if (F.cloud) F.cloud(p.x, p.y + 30, p.z - 10, { kind: 'smoke', n: f.big ? 2 : 1, size: (f.big ? 230 : 170) + Math.random() * 60, life: 5200, up: 0.05, sp: 0.014, r0: 30, color: 0x2e2a27, color2: 0x0e0d0c });
      }
      if ((f.e -= dt) < 0) {   // tàn lửa đỏ bay lên
        f.e = 500 + Math.random() * 900; const p = f.pts[(Math.random() * f.pts.length) | 0];
        if (F.embers) F.embers(p.x, p.y + 10, p.z, { n: f.big ? 5 : 3, r0: 30, up1: 0.3, size: 15, color: 0xff4a1e, color2: 0x7a0c06 });
      }
    }
  }
  function bd2WreckSync(dt) {
    if (!BDW) return;
    const D = HK.world && HK.world.dbg, ev = D && typeof D.evt === 'function' ? D.evt() : null, battle = !!(ev && ev.on);
    let shown = false;
    for (const w of BDW) {
      if (battle) { if (w.mesh.visible) w.mesh.visible = false; continue; }
      if (w.o.visible) { bbMatrix(w.mesh.matrix, w.k, w.o.position.x, -16, w.o.position.z, w.w, w.flip); w.mesh.matrixWorldNeedsUpdate = true; w.mesh.visible = true; w.o.visible = false; shown = true; }
    }
    if (shown && !WFX) { try { wreckFx(); } catch (e) { WFX = []; console.warn('dong_que lửa xác thuyền', e); } }
    if (WFX) for (const o of WFX) o.visible = !battle;
    if (!battle) wreckFxTick(dt || 16);
  }
  // ẩn thuyền nan 3D neo dưới Đài Chỉ Huy và ở Hòn Mây (chỉ còn mép mạn cong + lá cờ nổi trên nước vì thân bị mặt nước che).
  // Không đụng thuyền nhử / thuyền dẫn đường của cảnh quay (có người chèo) và thuyền cầu phao (không cờ).
  function bd2HideCanoes() {
    let n = 0;
    HK.R.scene.traverse(o => { const u = o.userData; if (u && u.body && u.flag && !u.rowers && u.L && u.L <= 220 && o.visible) { o.visible = false; n++; } });
    return n;
  }
  // xác thuyền nhỏ ven bờ hai đầu bãi cọc (ảnh tĩnh)
  function bd2Shore(WD, K, stakesN) {
    const D = WD.dbg || {}, water = typeof D.inWater === 'function' ? D.inWater : () => false, pathD = typeof D.pathD === 'function' ? D.pathD : () => 1e9;
    const people = [...(WD.npcs || []), ...Object.values(WD.entries || {}), WD.spawn].filter(p => p && p.x != null);
    let old = null; HK.R.scene.traverse(o => { if (!old && o.isInstancedMesh && o.material && o.material.customProgramCacheKey && o.material.customProgramCacheKey() === 'bdclip_coc') old = o; });
    if (!old) return 0;
    const m4 = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(), pts = [];
    for (let i = 0; i < old.count; i += 7) { old.getMatrixAt(i, m4); m4.decompose(p, q, s); pts.push([p.x * K, p.z * K]); }
    pts.sort((a, b) => a[0] - b[0]);
    const R = HK.seeded(5150), keys = ['bd2_dam5', 'bd2_dam2', 'bd2_dam0', 'bd2_dam4']; let n = 0;
    for (const f of [0.03, 0.3, 0.7, 0.97]) {
      const [x0, z0] = pts[Math.floor(f * (pts.length - 1))] || [];
      if (x0 == null) continue;
      for (const sg of R() < 0.5 ? [-1, 1] : [1, -1]) {
        let z = z0, ok = false;
        for (let st = 0; st < 60; st++) { z += sg * 40 * K; if (!water(x0, z, 0)) { z += sg * 110 * K; ok = true; break; } }
        if (!ok || WD.blocked(x0, z) || pathD(x0, z) < 150 * K || people.some(pp => hyp(pp.x - x0, pp.z - z) < 500 * K)) continue;
        SP.add(keys[n % keys.length], x0, z, { s: K * 0.95, flip: R() < 0.5 }); n++; break;
      }
    }
    return n;
  }

  // ---------------- ẩn ruộng cũ (mọi kiểu đã từng dùng) ----------------
  function hideOldPaddies(scene, C) {
    let n = 0;
    scene.traverse(o => {
      const m = o.material; if (!m || !o.isMesh || !o.visible) return;
      const vs = m.vertexShader || '', fs = m.fragmentShader || '', U = m.uniforms || {};
      const old = (C && C.salt && (
          (m.isShaderMaterial && fs.indexOf('vec3(0.70, 0.72, 0.70)') >= 0) ||                                             // ruộng muối cũ: mặt phẳng
          (o.isInstancedMesh && o.geometry && o.geometry.type === 'BoxGeometry' && m.color && m.color.getHex() === 0xb8a888) ||  // bờ hộp
          (o.isInstancedMesh && o.geometry && o.geometry.type === 'ConeGeometry' && m.color && m.color.getHex() === 0x9a9a94))) || // đống muối hình nón
        (o.isInstancedMesh && m.customProgramCacheKey && m.customProgramCacheKey() === 'rice') ||                       // cây lúa que
        (m.isShaderMaterial && /vec3\(0\.30,0\.38,0\.30\)/.test(fs)) ||                                                   // nước ruộng phẳng
        (o.isInstancedMesh && o.geometry && o.geometry.type === 'BoxGeometry' && m.color && m.color.getHex() === 0xd8c8a0) ||  // bờ hộp
        (m.isShaderMaterial && U.uMask && U.uBox) ||                                                                       // nước ruộng vẽ tay
        (m.isShaderMaterial && vs.indexOf('attribute vec4 aBox; attribute vec3 aTone') >= 0) ||                           // lúa / hông lúa vẽ tay
        (m.isShaderMaterial && vs.indexOf('attribute vec3 aL; varying vec2 vU; varying float vH') >= 0);                  // bờ ruộng vẽ tay
      if (old) { o.visible = false; n++; }
    });
    return n;
  }

  // ---------------- đặt cảnh ----------------
  function farm(id, WD, C) {
    const K = C.K, R = HK.seeded(C.seed * 7919), sr = (a, b) => a + R() * (b - a), pick = a => a[(R() * a.length) | 0];
    const has = k => !!SP.man[k];
    const D = WD.dbg || {}, low = HK.R && HK.R.GFX && HK.R.GFX.lv === 'thap';
    const FW = C.fields.map(f => ({ x0: f.x0 * K, z0: f.z0 * K, x1: f.x1 * K, z1: f.z1 * K }));
    const inField = (x, z, p) => FW.some(f => x > f.x0 - p && x < f.x1 + p && z > f.z0 - p && z < f.z1 + p);
    // đường: dùng pathD của bản đồ nếu có, không thì tự đo theo các đường gấp khúc
    const segs = []; for (const L of [...(D.roads || []), ...(D.lanes || [])]) if (Array.isArray(L)) for (let i = 0; i + 1 < L.length; i++) { const a = L[i], b = L[i + 1]; if (a && b) segs.push([a[0], a[1], b[0], b[1]]); }
    const roadD = typeof D.pathD === 'function' ? (x, z) => D.pathD(x, z) : (x, z) => { let d = 1e9; for (const s of segs) d = Math.min(d, segD(x, z, s[0], s[1], s[2], s[3])); return d; };
    const water = typeof D.inWater === 'function' ? (x, z, p) => D.inWater(x, z, p) : () => false;
    const ADJ = { grass: 0.8, bush: 0.85, tree: 0.93, bamboo: 0.93, prop: 1, flat: 1, build: 1.1 };
    const items0 = SP.items.slice();
    const A = (k, x, z, o) => { if (!has(k)) return null; o = Object.assign({ block: false }, o || {}); o.s = (o.s || 1) * K * (ADJ[(SP.man[k] || {}).k] || 1); return SP.add(k, x, z, o); };
    const W = (a, b, c) => [c[0] + a * EA[0] + b * EB[0], c[1] + a * EA[1] + b * EB[1]];   // (a, b) quanh tâm c → thế giới
    const st = { rice: 0, gardens: [], skipped: 0 };

    // ===== 1) ruộng lúa: lát ô Nguyệt Ảnh theo lưới chéo, như Chiến trường =====
    const riceAt = [];
    // ô lúa chín (Bạch Đằng): lát theo hai cạnh thoi của chính ảnh (đo trên ảnh, đổi ra mặt đất theo góc nhìn)
    const LUA = C.lua && SP.man.bd2_lua ? (() => {
      const e = SP.man.bd2_lua, w = e.w * TILE_WS, h = e.h * TILE_WS, sinP = Math.sin(SP.pitch || 0.62), F = BD2_FP.bd2_lua;
      const G = p => [(p[0] / F.W - e.ax) * w, -((1 - p[1] / F.H) - e.ay) * h / sinP];
      const L = G(F.L), T = G(F.T), B = G(F.B), k = 0.95;
      return { u: [(T[0] - L[0]) * k, (T[1] - L[1]) * k], v: [(B[0] - L[0]) * k, (B[1] - L[1]) * k] };
    })() : null;
    if (LUA) for (const f of FW) {
      const c = [(f.x0 + f.x1) / 2, (f.z0 + f.z1) / 2], lu = hyp(LUA.u[0], LUA.u[1]), lv = hyp(LUA.v[0], LUA.v[1]), N = Math.ceil(hyp(f.x1 - f.x0, f.z1 - f.z0) / Math.min(lu, lv)) + 1;
      for (let i = -N; i <= N; i++) for (let j = -N; j <= N; j++) {
        const x = c[0] + i * LUA.u[0] + j * LUA.v[0], z = c[1] + i * LUA.u[1] + j * LUA.v[1];
        if (x < f.x0 - 30 * K || x > f.x1 + 30 * K || z < f.z0 - 30 * K || z > f.z1 + 30 * K || roadD(x, z) < 130 * K || water(x, z, 60)) continue;
        // mùa vụ theo từng khoảnh (nhiễu tần thấp): đất cày · mạ mới cấy · lúa xanh · lúa chín
        const nv = HK.noise(x / 1150 + C.seed * 1.7, z / 1150 - C.seed) + 0.3 * HK.noise(x / 420 - 3.1, z / 420 + 7.7);
        const k = nv < -0.42 ? 'bd2_ruong0' : nv < -0.14 ? 'bd2_ruong1' : nv < 0.3 ? 'bd2_luax' : 'bd2_lua';
        if (!SP.man[k]) continue;
        A(k, x, z, { s: TILE_WS / K }); riceAt.push([x, z, k]); st.rice++; (st.crop = st.crop || {})[k] = (st.crop[k] || 0) + 1;
      }
    }
    if (!LUA) for (const f of FW) {
      const cx = (f.x0 + f.x1) / 2, cz = (f.z0 + f.z1) / 2, c = [cx, cz], ha = (f.x1 - f.x0 + f.z1 - f.z0) * S2 / 2 + TA * K;
      const na = Math.ceil(ha / (TA * K)), nb = Math.ceil(ha / (TB * K));
      for (let ia = -na; ia <= na; ia++) for (let ib = -nb; ib <= nb; ib++) {
        const a = ia * TA * K, b = ib * TB * K, [x, z] = W(a, b, c);
        if (x < f.x0 - 40 * K || x > f.x1 + 40 * K || z < f.z0 - 40 * K || z > f.z1 + 40 * K) continue;   // bản 2: tâm ô trong ruộng là lát, phủ kín (mép ruộng thành răng cưa thoi như Chiến trường)
        let ok = roadD(x, z) > 120 * K && !water(x, z, 60);
        for (const [sa, sb] of [[-1, 0], [1, 0], [0, 1], [0, -1]]) {
          const [px, pz] = W(a + sa * 150 * K, b + sb * 120 * K, c);
          if (roadD(px, pz) < 45 * K || water(px, pz, 10)) { ok = false; break; }
        }
        if (!ok) continue;
        A(((ia + ib) % 3 + 3) % 3 ? 'ml_ruongmau2' : 'ml_ruongmau3', x, z, { s: 1 }); riceAt.push([x, z]); st.rice++;
      }
    }
    // bù nhìn giữa ruộng, rơm ven ruộng
    for (let i = 0; i < riceAt.length; i += 7) { const p = riceAt[(i * 5 + 3) % riceAt.length]; if (p[2] === 'bd2_ruong0') continue; A('bu_nhin', p[0] + sr(-40, 40), p[1] + sr(-30, 30), { s: sr(0.9, 1.05), flip: R() < 0.5 }); }
    for (const f of FW) for (let i = 0; i < 4; i++) {
      const side = i % 4, x = side < 2 ? sr(f.x0 + 150, f.x1 - 150) : side === 2 ? f.x0 - 110 * K : f.x1 + 110 * K, z = side === 0 ? f.z0 - 110 * K : side === 1 ? f.z1 + 110 * K : sr(f.z0 + 150, f.z1 - 150);
      if (roadD(x, z) > 80 * K && !WD.blocked(x, z) && !water(x, z, 60)) A(pick(['dong_rom', 'ml_rom1', 'ml_rom2', 'chong_rom', 'ml_romleu']), x, z, { s: sr(0.85, 1.0), flip: R() < 0.5 });
    }

    // ===== 1b) ruộng muối: ô thoi theo lưới chéo (mesh dựng ở saltPans), quanh bờ: thúng, bao, giá, chum =====
    st.saltCells = [];
    if (C.salt) {
      const SA = 300 * K, SB = 240 * K;
      for (const f0 of C.salt) {
        const f = { x0: f0.x0 * K, z0: f0.z0 * K, x1: f0.x1 * K, z1: f0.z1 * K }, c = [(f.x0 + f.x1) / 2, (f.z0 + f.z1) / 2], ha = (f.x1 - f.x0 + f.z1 - f.z0) * S2 / 2 + SA;
        for (let ia = -Math.ceil(ha / SA); ia <= Math.ceil(ha / SA); ia++) for (let ib = -Math.ceil(ha / SB); ib <= Math.ceil(ha / SB); ib++) {
          const [x, z] = W(ia * SA, ib * SB, c);
          if (x < f.x0 - 30 * K || x > f.x1 + 30 * K || z < f.z0 - 30 * K || z > f.z1 + 30 * K || roadD(x, z) < 110 * K || water(x, z, 40)) continue;
          const state = R() < 0.42 ? 1 : R() < 0.5 ? 0.55 : 0.1;   // 1: muối đã kết trắng, 0.55: đang kết, 0.1: nước chạt
          st.saltCells.push([x, z, state, R()]);
        }
      }
      // thúng, bao muối, giá cào, chum nước chạt ven ô muối
      for (let i = 0; i < st.saltCells.length; i += 3) {
        const [x, z] = st.saltCells[(i * 7 + 2) % st.saltCells.length], [px, pz] = [x + sr(-1, 1) * 150 * K, z + sr(-1, 1) * 120 * K];
        A(pick(['ml_ro', 'ml_bao1', 'ml_bao2', 'thung_thoc', 'ro_tre', 'chum_nuoc', 'ml_bao1']), px, pz, { s: sr(0.8, 0.95), flip: R() < 0.5 });
      }
      for (const f0 of C.salt.slice(0, 2)) { const x = (f0.x0 - 160) * K, z = (f0.z0 + f0.z1) / 2 * K; if (!WD.blocked(x, z) && roadD(x, z) > 80 * K) A(pick(['ml_giado', 'ml_romleu']), x, z, { s: 0.9 }); }
    }

    // ===== 2) khu trồng trọt mới quanh làng =====
    // chỗ đã có vật: nhà, cây, đồ lớn (không tính cỏ, mảng nền)
    const G = 300, grid = new Map(), key = (i, j) => i * 100003 + j;
    for (const it of items0) { const k = it.e && it.e.k; if (!k || k === 'flat' || k === 'grass') continue; const g = key(Math.floor(it.x / G), Math.floor(it.z / G)); let a = grid.get(g); if (!a) grid.set(g, a = []); a.push(it); }
    const people = [...(WD.npcs || []), ...(WD.objs || []), ...Object.values(WD.entries || {}), WD.spawn].filter(p => p && p.x != null);
    const used = [];
    function fits(c, A0, B0) {   // A0, B0: nửa bề dài theo trục a, b (thế giới)
      const m = 60 * K;
      for (const u of used) if (hyp(u.c[0] - c[0], u.c[1] - c[1]) < u.r + Math.hypot(A0, B0) + 120 * K) return false;
      for (const p of people) if (hyp(p.x - c[0], p.z - c[1]) < Math.hypot(A0, B0) + 260 * K) return false;
      const h0 = WD.height(c[0], c[1]);
      for (let a = -A0 - m; a <= A0 + m; a += 100 * K) for (let b = -B0 - m; b <= B0 + m; b += 100 * K) {
        const [x, z] = W(a, b, c);
        if (WD.blocked(x, z) || water(x, z, 120) || inField(x, z, 140 * K) || roadD(x, z) < 110 * K || Math.abs(WD.height(x, z) - h0) > 22 * K) return false;
      }
      // nhà / cây / đồ lớn chồng lên khu
      const i0 = Math.floor((c[0] - A0 - B0 - 400) / G), i1 = Math.floor((c[0] + A0 + B0 + 400) / G), j0 = Math.floor((c[1] - A0 - B0 - 400) / G), j1 = Math.floor((c[1] + A0 + B0 + 400) / G);
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) for (const it of grid.get(key(i, j)) || []) {
        const dx = it.x - c[0], dz = it.z - c[1], a = dx * EA[0] + dz * EA[1], b = dx * EB[0] + dz * EB[1];
        const r = it.e.k === 'build' ? Math.max(it.e.w, it.e.h) * it.s * 0.45 : it.e.k === 'tree' || it.e.k === 'bamboo' ? 90 * it.s : 50 * it.s;
        if (Math.abs(a) < A0 + r && Math.abs(b) < B0 + r) return false;
      }
      return true;
    }
    function fence(c, A0, B0) {   // rào phía sau (hai cạnh xa camera), chừa lối giữa
      const edges = [[[-A0, -B0], [A0, -B0]], [[A0, -B0], [A0, B0]], [[A0, B0], [-A0, B0]], [[-A0, B0], [-A0, -B0]]]
        .map(e => ({ e, z: (W(e[0][0], e[0][1], c)[1] + W(e[1][0], e[1][1], c)[1]) / 2 })).sort((p, q) => p.z - q.z).slice(0, 2);
      const fk = pick(['rao_tre', 'ml_raotre', 'rao_van']);
      for (const { e } of edges) {
        const L = hyp(e[1][0] - e[0][0], e[1][1] - e[0][1]), n = Math.max(2, Math.round(L / (112 * K)));
        for (let i = 0; i <= n; i++) { if (Math.abs(i - n / 2) < 0.6) continue; const t = i / n, [x, z] = W(e[0][0] + (e[1][0] - e[0][0]) * t, e[0][1] + (e[1][1] - e[0][1]) * t, c); A(fk, x, z, { s: sr(0.92, 1.02), flip: R() < 0.5 }); }
      }
    }
    function rows(c, A0, B0, k, sa, sb, s) {   // hàng cây trồng phủ khu (so le nhẹ)
      for (let a = -A0 + sa * 0.6; a <= A0 - sa * 0.4; a += sa) for (let b = -B0 + sb * 0.6; b <= B0 - sb * 0.4; b += sb) {
        const [x, z] = W(a + sr(-0.12, 0.12) * sa, b + sr(-0.12, 0.12) * sb, c); A(k, x, z, { s: s * sr(0.88, 1.08), flip: R() < 0.5 });
      }
    }
    function soil(c, na, nb, k, ta, tb) { for (let ia = 0; ia < na; ia++) for (let ib = 0; ib < nb; ib++) { const [x, z] = W((ia - (na - 1) / 2) * ta * K, (ib - (nb - 1) / 2) * tb * K, c); A(k, x, z, { s: 1 }); } }
    function extras(c, A0, B0) {   // thúng, chum, rơm, bù nhìn ở góc trước
      const [x1, z1] = W(A0 + 70 * K, B0 * 0.2, c), [x2, z2] = W(-A0 * 0.3, B0 + 80 * K, c);
      if (!WD.blocked(x1, z1) && roadD(x1, z1) > 70 * K) A(pick(['ml_ro', 'ro_tre', 'chum_nuoc', 'ml_bao2', 'thung_thoc']), x1, z1, { s: sr(0.85, 1) });
      if (!WD.blocked(x2, z2) && roadD(x2, z2) > 70 * K && R() < 0.7) A(pick(['dong_rom', 'ml_rom1', 'chum_nuoc', 'ml_ro']), x2, z2, { s: sr(0.85, 1) });
    }
    const MAKE = {
      cai(c, A0, B0) { soil(c, 2, 2, 'ml_ruongmau2', TA, TB); rows(c, A0 - 30 * K, B0 - 30 * K, 'cai', 86 * K, 74 * K, 0.95); if (R() < 0.7) { const [x, z] = W(sr(-A0, A0) * 0.4, sr(-B0, B0) * 0.4, c); A('bu_nhin', x, z, { s: 1 }); } },
      rau(c, A0, B0) { soil(c, 3, 3, 'ml_ruongmau1', T1A, T1B); for (let i = 0; i < 9; i++) { const [x, z] = W(sr(-A0, A0) * 0.85, sr(-B0, B0) * 0.85, c); A(pick(['cai', 'cai', 'hoacuc']), x, z, { s: sr(0.85, 1) }); } const [wx, wz] = W(-A0 - 120 * K, 0, c); if (!WD.blocked(wx, wz) && roadD(wx, wz) > 90 * K) A(pick(['gieng_da', 'chum_nuoc']), wx, wz, { s: 0.9, block: true }); },
      ngo(c, A0, B0) { soil(c, 2, 2, 'ml_ruongmau2', TA, TB); rows(c, A0 - 30 * K, B0 - 30 * K, 'ngo', 96 * K, 92 * K, 1.0); },
      bau(c, A0, B0) { soil(c, 2, 1, 'ml_ruongmau2', TA, TB); for (const t of [-0.5, 0.5]) { const [x, z] = W(t * A0, 0, c); A('gian_bau', x, z, { s: sr(0.9, 1.0), flip: R() < 0.5, block: true }); } rows(c, A0 - 40 * K, B0 - 40 * K, 'cai', 120 * K, 110 * K, 0.85); },
      qua(c, A0, B0) {
        for (const [dx, dz] of [[-60, -40], [60, 40], [-30, 70], [50, -60]]) { const [x, z] = W(sr(-A0, A0) * 0.7 + dx * K, sr(-B0, B0) * 0.6 + dz * K, c); A(pick(['dc_dat', 'ml_soi1', 'dc_nau']), x, z, { s: sr(0.9, 1.1) }); }
        for (let ia = 0; ia < 3; ia++) for (let ib = 0; ib < 2; ib++) { const [x, z] = W((ia - 1) * A0 * 0.62 + sr(-30, 30) * K, (ib - 0.5) * B0 * 0.9 + sr(-30, 30) * K, c); A(pick(['ml_cam', 'ml_hong', 'ml_cam', 'chuoi1', 'chuoi2', 'ml_cau']), x, z, { s: sr(0.82, 0.95), flip: R() < 0.5, block: true }); }
        for (let i = 0; i < 5; i++) { const [x, z] = W(sr(-A0, A0) * 0.9, sr(-B0, B0) * 0.9, c); A(pick(['co1', 'co3', 'hoacuc', 'bui_hoatrang']), x, z, { s: sr(0.8, 1) }); }
      }
    };
    const want = Math.max(2, low ? Math.ceil(C.n * 0.7) : C.n);
    let ki = 0;
    for (let pass = 0; pass < 3 && st.gardens.length < want; pass++) {
      for (const [ax, az] of C.anchors) {
        if (st.gardens.length >= want) break;
        const kind = KINDS[(ki + C.seed) % KINDS.length], [na, nb] = DIMS[kind];
        const A0 = (kind === 'rau' ? na * T1A : kind === 'qua' ? na * 300 : na * TA) * K / 2, B0 = (kind === 'rau' ? nb * T1B : kind === 'qua' ? nb * 300 : nb * TB) * K / 2;
        let spot = null;
        for (let t = 0; t < 70 && !spot; t++) {
          const r = (550 + pass * 450 + t * 28) * K, ang = sr(0, Math.PI * 2), c = [ax * K + Math.cos(ang) * r, az * K + Math.sin(ang) * r];
          if (fits(c, A0, B0)) spot = c;
        }
        if (!spot) { st.skipped++; continue; }
        ki++;
        MAKE[kind](spot, A0, B0); fence(spot, A0, B0); extras(spot, A0, B0);
        used.push({ c: spot, r: Math.hypot(A0, B0) });
        st.gardens.push({ kind, x: Math.round(spot[0]), z: Math.round(spot[1]) });
      }
    }
    return st;
  }

  // ---------------- ruộng muối: ô thoi soft-edge, nước chạt phản chiếu trời, muối kết trắng lốm đốm, vệt cào ----------------
  const nightU = { value: 0 }; if (HK.on) HK.on('night', k => nightU.value = k);
  function saltPans(scene, cells, K) {
    if (!cells.length) return 0;
    const geo = new THREE.PlaneGeometry(1, 1); geo.rotateX(-Math.PI / 2);
    const aS = new Float32Array(cells.length * 2);
    cells.forEach((c, i) => { aS[i * 2] = c[2]; aS[i * 2 + 1] = c[3]; });
    geo.setAttribute('aS', new THREE.InstancedBufferAttribute(aS, 2));
    const mat = new THREE.ShaderMaterial({
      uniforms: Object.assign({ uT: SP.U.uT, uNight: nightU }, THREE.UniformsUtils.clone(THREE.UniformsLib.fog)), fog: true, transparent: true, depthWrite: false,
      vertexShader: 'attribute vec2 aS; varying vec2 vUv; varying vec2 vS; varying vec3 vW;\n#include <fog_pars_vertex>\nvoid main(){ vUv = uv; vS = aS; vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0); vW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
      fragmentShader: 'uniform float uT, uNight; varying vec2 vUv; varying vec2 vS; varying vec3 vW;\n#include <fog_pars_fragment>\n' +
        'float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }\n' +
        'float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1.0, 0.0)), f.x), mix(h1(i + vec2(0.0, 1.0)), h1(i + vec2(1.0, 1.0)), f.x), f.y); }\n' +
        'void main(){\n' +
        ' vec2 q = abs(vUv - 0.5) * 2.0; float wob = (vn(vW.xz * 0.02) - 0.5) * 0.08; float e = max(q.x, q.y) + wob;\n' +
        ' float a = 1.0 - smoothstep(0.86, 1.0, e); if (a < 0.01) discard;\n' +
        ' float t = uT * 0.001, n = vn(vW.xz * 0.012 + vS.y * 7.0) * 0.6 + vn(vW.xz * 0.05) * 0.4;\n' +
        ' vec3 sky = vec3(0.70, 0.80, 0.84), deep = vec3(0.47, 0.56, 0.58);\n' +
        ' float sh = 0.5 + 0.5 * sin(vW.x * 0.021 + vW.z * 0.017 + t * 0.9) * sin(vW.x * 0.013 - vW.z * 0.023 - t * 0.7);\n' +
        ' vec3 brine = mix(deep, sky, 0.35 + 0.45 * sh + 0.2 * n);\n' +
        ' float crust = smoothstep(0.62 - vS.x * 0.75, 0.78 - vS.x * 0.7, n);\n' +
        ' vec3 salt = mix(vec3(0.88, 0.89, 0.86), vec3(0.98, 0.98, 0.96), vn(vW.xz * 0.09));\n' +
        ' salt *= 0.94 + 0.06 * sin((vUv.y + wob) * 90.0);\n' +
        ' vec3 col = mix(brine, salt, crust);\n' +
        ' float spark = step(0.992, h1(floor(vW.xz / 5.0))) * (0.5 + 0.5 * sin(t * 4.0 + h1(floor(vW.xz / 5.0)) * 40.0)) * (1.0 - crust * 0.5);\n' +
        ' col += spark * 0.22;\n' +
        ' float rim = smoothstep(0.66, 0.92, e); col = mix(col, vec3(0.43, 0.39, 0.32), rim * 0.65);\n' +
        ' col = mix(col, col * vec3(0.42, 0.47, 0.66), uNight);\n' +
        ' gl_FragColor = vec4(col, a);\n#include <fog_fragment>\n}' });
    const im = new THREE.InstancedMesh(geo, mat, cells.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 4), v = new THREE.Vector3(), s = new THREE.Vector3(286 * K, 1, 226 * K);
    cells.forEach((c, i) => { m4.compose(v.set(c[0], (HK.world && HK.world.height ? HK.world.height(c[0], c[1]) : 0) + 1.2, c[1]), q, s); im.setMatrixAt(i, m4); });
    im.renderOrder = -1; im.frustumCulled = false; scene.add(im);
    // đống muối: vòm trắng méo tự nhiên trên các ô đã kết muối
    const heaps = cells.filter(c => c[2] > 0.9).filter((c, i) => i % 2 === 0);
    if (heaps.length) {
      const g = new THREE.SphereGeometry(1, 14, 7, 0, Math.PI * 2, 0, Math.PI / 2), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.12 * Math.sin(x * 5.1 + z * 3.7) + 0.08 * Math.sin(z * 7.3 - x * 2.1); p.setXYZ(i, x * k, y * (0.9 + 0.2 * Math.sin(x * 4 + z * 6)), z * k); }
      g.computeVertexNormals();
      const hm = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ color: 0xf1efe7, emissive: 0x2a2a28 }), heaps.length * 2);
      let n = 0;
      heaps.forEach(c => { for (let j = 0; j < 2; j++) { const r = (j ? 22 : 30) * K * (0.8 + c[3] * 0.4), off = (j ? 60 : -40) * K; const hx = c[0] + off * S2, hz = c[1] + (j ? 40 : -50) * K * S2; m4.compose(v.set(hx, (HK.world && HK.world.height ? HK.world.height(hx, hz) : 0) + 0.5, hz), new THREE.Quaternion(), new THREE.Vector3(r, r * 0.85, r)); hm.setMatrixAt(n++, m4); } });
      hm.count = n; hm.castShadow = true; hm.frustumCulled = false; scene.add(hm);
    }
    return cells.length;
  }

  // bướm, lá rơi quanh vườn (ảnh động Võ Lâm 2)
  function life(st, low) {
    const ASP = HK.ASP; if (!ASP) return 0;
    const R = HK.seeded(97), sr = (a, b) => a + R() * (b - a); let n = 0;
    for (const g of st.gardens) for (let i = 0; i < (low ? 1 : 3); i++) if (ASP.add('a_buom', g.x + sr(-260, 260), g.z + sr(-200, 200), { s: sr(0.8, 1), y: sr(40, 90), drift: sr(50, 80), flip: R() < 0.5 })) n++;
    return n;
  }

  // xác thuyền sau trận: đồng bộ mỗi khung (bọc update của Bạch Đằng)
  { const M = HK.MAPS.bachdang; if (M && typeof M.update === 'function' && !M._dongqueU) { M._dongqueU = true; const u0 = M.update; M.update = function (dt) { const r = u0.apply(this, arguments); try { bd2WreckSync(dt); } catch (e) { BDW = null; console.warn('dong_que xác thuyền', e); } return r; }; } }

  // ---------------- bọc build ----------------
  for (const id of Object.keys(CFG)) {
    const M = HK.MAPS[id]; if (!M || M._dongque || typeof M.build !== 'function') continue;
    M._dongque = true; const b0 = M.build, C = CFG[id];
    const FW = C.fields.map(f => ({ x0: f.x0 * C.K, z0: f.z0 * C.K, x1: f.x1 * C.K, z1: f.z1 * C.K }));
    const OLD = k => k.startsWith('dc_') || k === 'bolua' || k === 'rom_phoi';
    M.build = async function (WD) {
      let cap = null; const sb = SP.build;
      // trước khi dựng: bỏ mảng nền / bó lúa cũ nằm hẳn trong ruộng (sẽ lát ô ruộng mới lên)
      SP.build = function (scene, opt) {
        if (!cap) cap = { scene, opt, refl: SP.refl };
        try { SP.items = SP.items.filter(it => !(it && OLD(it.key) && FW.some(f => it.x > f.x0 + 20 && it.x < f.x1 - 20 && it.z > f.z0 + 20 && it.z < f.z1 - 20))); } catch (e) { console.warn('dong_que', e); }
        return sb.apply(this, arguments);
      };
      let r; try { r = await b0.apply(this, arguments); } finally { SP.build = sb; }
      try {
        if (!cap) return r;
        const T0 = performance.now();
        if (HK.ML_ATLAS && !(SP.man.ml_ruongmau2 && HK.VL.tex['spr/ml_ruongmau2.webp'])) {
          for (const k in HK.ML_ATLAS.SPR) if (!SP.man[k]) SP.man[k] = HK.ML_ATLAS.SPR[k];
          await HK.ML_ATLAS.load();
        }
        if (!SP.man.ml_ruongmau2) return r;
        if (C.lua || C.bd) { try { await bd2Load(); } catch (e) { console.warn('dong_que bd2', e); } }
        const hidden = hideOldPaddies(HK.R.scene, C);
        const all = SP.items, n0 = all.length;
        const st = farm(id, WD, C);
        let bd2 = null;
        if (C.bd && bd2Tex) { try { st.shoreWrecks = bd2Shore(WD, C.K); bd2 = bd2Stakes(C.K); st.stakes = bd2.n; st.wrecks = bd2Wrecks(bd2.uSurf); st.canoesHidden = bd2HideCanoes(); } catch (e) { console.warn('dong_que bd2', e); } }
        const mine = all.slice(n0);
        if (mine.length) { SP.items = mine; SP.refl = cap.refl; try { sb.call(SP, cap.scene, cap.opt); } finally { SP.items = all; } }
        try { st.salt = saltPans(HK.R.scene, st.saltCells || [], C.K); } catch (e) { console.warn('dong_que muối', e); }
        let asp = 0;
        try {
          const low = !!(cap.opt && cap.opt.low);
          if (HK.ASP && HK.MAP_VL2 && st.gardens.length) { const ok = await HK.MAP_VL2.load(); if (ok && ok.B) { HK.ASP.items = []; asp = life(st, low); if (asp) HK.ASP.build(cap.scene, low); } }
        } catch (e) { console.warn('dong_que bướm', e); }
        WD.dongQue = Object.assign(st, { hidden, sp: mine.length, asp, ms: Math.round(performance.now() - T0) });
      } catch (e) { console.warn('dong_que', id, e); }
      return r;
    };
  }
})(window.HK);
;
/* ===== gộp từ data/toi_uu.js (giữ số tệp) ===== */
/* =====================================================================
   toi_uu.js — LÀM GAME NHẸ HƠN (bản 81)
   Đo trên bản đồ Cổ Loa: ~70% số tam giác vẽ mỗi khung là của nhân vật ĐANG Ở NGOÀI MÀN HÌNH
   (NPC .glb 10–20 nghìn tam giác mỗi người, quái, dân làng), vì mô hình có xương tắt "frustumCulled"
   nên máy vẽ hết, cả lượt vẽ bóng đổ, và còn tính động tác xương cho họ mỗi khung.
   Tệp này, không sửa engine:
     1) Mỗi khung, trước khi vẽ: thử từng nhân vật (quái, NPC, dân, hào kiệt, người chơi khác) với khung nhìn
        của camera (nới rộng để bóng đổ sát mép vẫn còn). Ngoài khung thì ẩn phần thân (VLActor.mesh /
        GLBActor.pivot) — không đụng root.visible mà mã game và bản đồ vẫn dùng.
     2) Nhân vật đang ẩn: bỏ qua bước tính xương / AnimationMixer (vẫn xoay hướng, vẫn đếm giờ động tác).
     3) Đồ họa Thấp: ảnh cây cối / nhà cửa vẽ một lượt (bỏ lượt viền mềm trong suốt), vật che nhân vật mờ kiểu chấm lưới.
   HK.PERF.off = true để tắt (so sánh), HK.PERF.stat xem số nhân vật đang ẩn.
   ===================================================================== */
(function (HK) {
  'use strict';
  const R = HK.R, VL = HK.VL, GLB = HK.GLB;
  if (!R || !window.THREE) return;
  const PERF = HK.PERF = { off: false, stat: { on: 0, hid: 0 } };
  try { if (localStorage.getItem('hk.noperf')) PERF.off = true; } catch (e) {}
  const FR = new THREE.Frustum(), PM = new THREE.Matrix4(), SPH = new THREE.Sphere();

  function test(a) {
    if (!a || !a.root) return;
    const node = a.pivot || a.mesh; if (!node) return;
    let on = true;
    if (!PERF.off && a.root.parent) {
      const h = a.height || 180, p = a.root.position;
      SPH.center.set(p.x, p.y + h * 0.5, p.z); SPH.radius = h * 0.8 + 260;   // nới thêm cho bóng đổ và động tác lao tới
      on = FR.intersectsSphere(SPH);
    }
    a._off = !on;
    if (node.visible !== on) node.visible = on;
    if (on) PERF.stat.on++; else PERF.stat.hid++;
  }
  function cull() {
    const G = HK.game; if (!G || !G.started) return;
    const cam = R.camera; cam.updateMatrixWorld(); PM.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); FR.setFromProjectionMatrix(PM);
    PERF.stat.on = 0; PERF.stat.hid = 0;
    for (const m of G.mobs) test(m.model);
    for (const n of G.npcs) test(n.model);
    if (G.folk) for (const f of G.folk) test(f.model);
    if (G.bots) for (const b of G.bots) test(b.model);
    const P = HK.net && HK.net.peers; if (P && P.values) for (const q of P.values()) test(q.model);
    if (G.folk && !PERF.off) apart(G);
  }
  // dân làng đi dạo không được lấn vào chỗ NPC đứng (khỏi hai người chồng lên nhau): đẩy ra ≥ 150 đv, bỏ đích đang đi
  function apart(G) {
    const W = HK.world, NP = G.npcs;
    for (const f of G.folk) {
      if (!f.model) continue;
      for (const n of NP) {
        if (!n.model || !n.body) continue;
        const dx = f.x - n.x, dz = f.z - n.z, d = Math.hypot(dx, dz); if (d >= 150) continue;
        const ux = d > 1 ? dx / d : 0, uz = d > 1 ? dz / d : 1, x = n.x + ux * 150, z = n.z + uz * 150;
        if (!W.blocked(x, z)) { f.x = x; f.z = z; f.model.root.position.set(x, W.height(x, z), z); }
        if (f.tx) { f.tx = null; f.t = 1500; if (f.model.play) f.model.play('idle', true); }
      }
    }
  }
  // 3) đồ họa Thấp: cây cối, nhà cửa vẽ MỘT lượt thay vì hai (lượt viền mềm trong suốt tốn gấp đôi điểm ảnh trên máy yếu);
  //    vật che nhân vật thì mờ kiểu lưới chấm như bản cũ. Lên Vừa / Cao thì trả lại viền mềm.
  let spN = -1, spLv = '';
  function sprites() {
    const SP = HK.SP; if (!SP || !SP.mats) return;
    const lv = R.GFX && R.GFX.lv, low = lv === 'thap' && !PERF.off;
    if (SP.mats.length === spN && lv === spLv) return; spN = SP.mats.length; spLv = lv;
    const mats = new Set(SP.mats);
    R.scene.traverse(o => {
      if (!o.isInstancedMesh || !mats.has(o.material)) return;
      const m = o.material;
      if (m.transparent && !m.depthWrite && o.renderOrder === 1) { o.visible = !low; return; }   // lượt viền mềm
      if (m.userData.hkSolid0 === undefined && m.userData.hkSolid !== undefined) m.userData.hkSolid0 = m.userData.hkSolid;
      if (m.userData.hkSolid0) { const want = !low; if (m.userData.hkSolid !== want) { m.userData.hkSolid = want; m.needsUpdate = true; } }
    });
  }
  if (!R._perfCull) {
    R._perfCull = true; const r0 = R.render;
    R.render = function () { try { cull(); sprites(); } catch (e) { PERF.off = true; console.warn('toi_uu', e); } return r0.apply(this, arguments); };
  }
  // nhân vật ngoài màn hình: chỉ xoay hướng + đếm giờ động tác, không tính xương
  const lite = C => {
    if (!C || !C.prototype || C.prototype._perfU) return; C.prototype._perfU = true;
    const u0 = C.prototype.update;
    C.prototype.update = function (dt, cheap) { return u0.call(this, dt, cheap || (this._off === true && !PERF.off)); };
  };
  lite(VL && VL.Actor); lite(GLB && GLB.Actor);

  // =====================================================================
  //  BẢN 82 — CẢNH VẬT VÀ NPC (yêu cầu của người chơi)
  // =====================================================================
  const WD = HK.world, SP = HK.SP;

  // 4) Mờ khi che (bản 84, thay cách làm của bản 82):
  //    • CÂY CỐI (cây, tre) che nhân vật: mờ 40% (còn 60%).
  //    • Nhà cửa, đình, cổng, đồ vật lớn che nhân vật: KHÔNG mờ.
  //    • Mọi vật cao nằm SÁT CAMERA (chân đã ra ngoài mép dưới màn hình): ẩn gần hết (còn NEAR_TO). Camera nhìn chéo từ phía nam
  //      nên vật cách nhân vật ~700 đv về phía nam đứng ngay trước ống kính, phóng to 5–7 lần, che nửa màn hình (lỗi xóm chài Bạch Đằng).
  if (WD) WD.FADE_TO = 0.6;
  const FADE_K = { tree: 1, bamboo: 1 }, NEAR_TO = 0.08, BEHIND = 12;   // BEHIND: gốc cây phải ở trước chân nhân vật (về phía camera) ít nhất ngần này mới mờ
  let kindIdx = null, kindN = -1;
  function kinds() {   // mục WD.fade không ghi loại ảnh: tra lại theo toạ độ chân ảnh
    if (kindIdx && kindN === WD.fade.length) return; kindN = WD.fade.length; kindIdx = new Map();
    const M = new Map(); for (const it of (SP && SP.items) || []) M.set(it.x + ',' + it.z, it.e && it.e.k);
    for (const o of WD.fade) kindIdx.set(o, !!FADE_K[M.get(o.x + ',' + o.z)]);
  }
  if (WD && !WD._perfFade) {
    WD._perfFade = true;
    WD.updateFade = function (hx, hz, hy, dt) {
      if (!WD.fade.length) return; kinds();
      const R = HK.R, cam = HK.cam, hp = R.toScreen(hx, hy + 90, hz), cy = Math.sin(cam.yaw || 0), cz = Math.cos(cam.yaw || 0), k = Math.min(1, dt / 120);
      const fov = (R.camera.fov || 34) * Math.PI / 180, H = cam.dist * (cam.kEff || 1) * Math.sin(cam.pitch), D = cam.dist * (cam.kEff || 1) * Math.cos(cam.pitch);   // khoảng cách thật (góc nhìn chiếu thẳng: × K)
      const near = D - H / Math.tan(cam.pitch + fov / 2) - 60;   // từ đây về phía camera: chân vật đã khuất dưới mép màn hình
      for (const o of WD.fade) {
        let tgt = 1; const dx = o.x - hx, dz = o.z - hz, ahead = dx * cy + dz * cz, side = dx * cz - dz * cy;
        // bản 126: chỉ cây cối (tree, bamboo) được mờ; nhà, tường, núi, đá, cảnh vật khác luôn đứng nguyên, không mờ
        if (!kindIdx.get(o)) tgt = 1;
        else if (ahead > near && ahead < D + 300 && Math.abs(side) < 1800) tgt = NEAR_TO;
        // chỉ mờ khi nhân vật đi PHÍA SAU cây (gốc cây gần camera hơn chân nhân vật); đi phía trước thì cây giữ nguyên
        else if (kindIdx.get(o) && Math.abs(dx) < 1400 && Math.abs(dz) < 1400 && ahead > BEHIND) {
          const b = R.toScreen(o.x, 0, o.z), t = R.toScreen(o.x, o.h, o.z), s2 = R.toScreen(o.x + o.r * cz, o.h * 0.5, o.z - o.r * cy);
          if (b.ok && t.ok && hp.y > t.y - 10 && hp.y < b.y + 40 && Math.abs(hp.x - b.x) < Math.abs(s2.x - b.x) + 20) tgt = WD.FADE_TO;
        }
        if (o.f == null) o.f = 1;
        if (o.f !== tgt) { o.f += (tgt - o.f) * k; if (Math.abs(o.f - tgt) < 0.02) o.f = tgt; o.set(o.f); }
      }
    };
  }

  // 5) Bỏ các ảnh người tí hon trong cảnh (người giặt đồ, nấu ăn, giã gạo): ảnh của chúng thay bằng ảnh trống,
  //    dựng bản đồ xong thì gỡ hẳn khỏi cảnh. Trâu gặm cỏ, lửa trại vẫn giữ.
  const BLANK = document.createElement('canvas'); BLANK.width = BLANK.height = 2;
  if (VL && VL.tex) for (const n of ['washer', 'cook', 'pounder']) { const t = new THREE.CanvasTexture(BLANK); VL.tex[n + '.webp'] = t; }
  function noPeople() {
    const rm = []; R.scene.traverse(o => { if (o.isSprite && o.material && o.material.map && o.material.map.image === BLANK) rm.push(o); });
    for (const o of rm) if (o.parent) o.parent.remove(o);
    return rm.length;
  }

  // 6) NPC bị cây / nhà che thì dời ra chỗ trống gần đó; hai NPC không đứng sát nhau (cách ≥ NPC_GAP);
  //    dân làng không tên cũng dời nhà cho cách NPC ≥ FOLK_GAP, và lúc đi dạo bị đẩy ra nếu lấn vào chỗ NPC.
  //    Thử che bằng phép chiếu song song theo đúng góc camera (nghiêng 0,66 rad, nhìn từ phía nam): ảnh cảnh vật
  //    đứng vuông góc tia nhìn nên che một hình chữ nhật trên màn hình, ở độ sâu của chân ảnh; thân NPC thẳng đứng.
  const NPC_GAP = 200, NPC_H = 180, FOLK_GAP = 190;
  const OCC = { tree: [0.36, 0.15, 0.04], bamboo: [0.3, 0.1, 0.04], build: [0.45, 0.02, 0.08], prop: [0.36, 0.05, 0.06], bush: [0.4, 0.1, 0.1] };   // [nửa bề ngang có che (phần của w), bỏ đáy, bỏ đỉnh]
  function occluders() {
    const ph = SP.pitch || 0.66, cp = Math.cos(ph), sp = Math.sin(ph), L = [], G = new Map(), C = 400, key = (i, j) => i * 100003 + j;
    for (const it of SP.items) {
      const e = it.e, k = e && e.k, s = OCC[k]; if (!s) continue;
      const w = e.w * it.s, h = e.h * it.s, top = (1 - e.ay) * h; if (top < (k === 'bush' ? 150 : 120)) continue;
      const gy = WD.height(it.x, it.z) + ((it.o && it.o.y) || 0), va = gy * cp - it.z * sp;
      const cx = it.x + (0.5 - e.ax) * w * (it.flip ? -1 : 1);
      const o = { x0: cx - s[0] * w, x1: cx + s[0] * w, v0: va - e.ay * h + s[1] * h, v1: va + top - s[2] * h, d: gy * sp + it.z * cp, z: it.z };
      L.push(o); const i0 = Math.floor(o.x0 / C), i1 = Math.floor(o.x1 / C), j = Math.floor(it.z / C);
      for (let i = i0; i <= i1; i++) { const kk = key(i, j); let a = G.get(kk); if (!a) G.set(kk, a = []); a.push(o); }
    }
    return { L, G, C, key, cp, sp };
  }
  function covered(O, x, z) {   // số điểm (trong 9 điểm trên thân NPC) bị che
    const gy = WD.height(x, z), { G, C, key, cp, sp } = O, near = [];
    const i0 = Math.floor((x - 40) / C), i1 = Math.floor((x + 40) / C), j0 = Math.floor(z / C);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j0 + 4; j++) { const a = G.get(key(i, j)); if (a) for (const o of a) if (o.z > z && near.indexOf(o) < 0) near.push(o); }
    if (!near.length) return 0;
    let n = 0;
    for (const dx of [-25, 0, 25]) for (const y of [30, 95, 160]) {
      const px = x + dx, v = (gy + y) * cp - z * sp, d = (gy + y) * sp + z * cp;
      for (const o of near) if (px > o.x0 && px < o.x1 && v > o.v0 && v < o.v1 && o.d > d + 4) { n++; break; }
    }
    return n;
  }
  function placeNpcs(W) {
    if (!SP || !SP.items || !Array.isArray(W.npcs) || !W.npcs.length) return { moved: 0 };
    const O = occluders(), objs = (W.objs || []).filter(o => o && o.x != null), done = [], moved = [];
    const freeAt = (x, z) => { if (x < 300 || z < 300 || x > W.W - 300 || z > W.H - 300) return false; if (W.blocked(x, z)) return false;
      for (let a = 0; a < 6.28; a += 1.05) if (W.blocked(x + Math.cos(a) * 45, z + Math.sin(a) * 45)) return false; return true; };
    const crowd = (x, z, self) => { for (const p of done) if (Math.hypot(p.x - x, p.z - z) < NPC_GAP) return true;
      for (const n of W.npcs) if (n !== self && done.indexOf(n) < 0 && Math.hypot(n.x - x, n.z - z) < NPC_GAP) return true;
      for (const o of objs) if (Math.hypot(o.x - x, o.z - z) < 110) return true; return false; };
    for (const n of W.npcs) {
      if (!n || n.x == null || !n.body || n.y != null || n.fixed || n.hidden) { if (n) done.push(n); continue; }   // vật chạm (trống, giá nỏ…) không có body: giữ nguyên
      const bad = covered(O, n.x, n.z) >= 3, near = crowd(n.x, n.z, n);
      if (bad || near) {
        let best = null;
        for (let r = 70; r <= 560 && !best; r += 45) {
          const steps = Math.max(10, Math.round(r / 28));
          for (let k = 0; k < steps; k++) {
            const a = Math.PI / 2 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * (2 * Math.PI / steps);   // ưu tiên phía trước (phía camera)
            const x = n.x + Math.cos(a) * r, z = n.z + Math.sin(a) * r;
            if (!freeAt(x, z) || crowd(x, z, n) || covered(O, x, z) >= 2) continue;
            best = { x, z }; break;
          }
        }
        if (best) { moved.push([n.id, Math.round(n.x), Math.round(n.z), Math.round(best.x), Math.round(best.z), bad ? 'che' : 'sat']); n.x = best.x; n.z = best.z; }
      }
      done.push(n);
    }
    // dân làng (không tên): nhà của họ cũng phải cách NPC ≥ FOLK_GAP, cách nhau ≥ 140, không đứng sau cây / nhà
    const folk = Array.isArray(W.folk) ? W.folk : [], fdone = [], fmoved = [];
    const npcAt = W.npcs.filter(n => n && n.body && n.x != null);
    const fcrowd = (x, z) => { for (const n of npcAt) if (Math.hypot(n.x - x, n.z - z) < FOLK_GAP) return true;
      for (const p of fdone) if (Math.hypot(p.x - x, p.z - z) < 140) return true;
      for (const o of objs) if (Math.hypot(o.x - x, o.z - z) < 110) return true; return false; };
    for (const f of folk) {
      if (!f || f.x == null || f.y != null || f.fixed) { if (f) fdone.push(f); continue; }
      if (fcrowd(f.x, f.z) || covered(O, f.x, f.z) >= 3) {
        let best = null;
        for (let r = 70; r <= 520 && !best; r += 45) {
          const steps = Math.max(10, Math.round(r / 28));
          for (let k = 0; k < steps; k++) {
            const a = Math.PI / 2 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * (2 * Math.PI / steps), x = f.x + Math.cos(a) * r, z = f.z + Math.sin(a) * r;
            if (!freeAt(x, z) || fcrowd(x, z) || covered(O, x, z) >= 2) continue;
            best = { x, z }; break;
          }
        }
        if (best) { fmoved.push([f.body, Math.round(f.x), Math.round(f.z), Math.round(best.x), Math.round(best.z)]); f.x = best.x; f.z = best.z; }
      }
      fdone.push(f);
    }
    return { moved: moved.length, list: moved, folkMoved: fmoved.length, folkList: fmoved };
  }

  // 7) Người chơi (nhân vật mình và hào kiệt đi cùng) chạy nhanh hơn 20%; động tác chạy cũng nhanh theo cho khỏi trượt chân.
  const RUN = 1.2;
  if (WD && !WD._perfRun) {
    WD._perfRun = true;
    const isPlayer = u => { const G = HK.game; return !!G && (u === G.hero || (G.bots && G.bots.indexOf(u) >= 0)); };
    const pace = u => { const m = u.model; if (m && m.cur && (m.cur.name === 'run' || m.cur.name === 'move' || m.cur.name === 'walk')) m.rate = RUN; };
    const s0 = WD.stepToward, d0 = WD.moveDir;
    WD.stepToward = function (u, tx, tz, sp) { if (isPlayer(u)) { pace(u); return s0.call(this, u, tx, tz, sp * RUN); } return s0.apply(this, arguments); };
    WD.moveDir = function (u, dx, dz, sp, fly) { if (isPlayer(u)) { pace(u); return d0.call(this, u, dx, dz, sp * RUN, fly); } return d0.apply(this, arguments); };
  }

  // bản 127: ngoài giới hạn bản đồ phủ màu đen (mờ dần trong 650 đv từ mép), thay cho nền cỏ xanh nhạt lẫn sương
  function edgeMask(W) {
    const sc = HK.R && HK.R.scene; if (!sc || !W || !W.W || !W.H) return;
    if (W.edgeMask) sc.remove(W.edgeMask);
    const mw = W.W, mh = W.H, E = 40000, g = new THREE.PlaneGeometry(mw + 2 * E, mh + 2 * E); g.rotateX(-Math.PI / 2); g.translate(mw / 2, 0, mh / 2);
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false,
      uniforms: { uB: { value: new THREE.Vector4(0, 0, mw, mh) }, uF: { value: 650 } },
      vertexShader: 'varying vec2 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: 'uniform vec4 uB; uniform float uF; varying vec2 vW; void main(){ vec2 d = max(uB.xy - vW, vW - uB.zw); float a = smoothstep(0.0, uF, max(d.x, d.y)); if (a < 0.004) discard; gl_FragColor = vec4(0.0, 0.0, 0.0, a); }' });
    const mesh = new THREE.Mesh(g, m); mesh.position.y = 70; mesh.renderOrder = 4; mesh.frustumCulled = false; mesh.name = 'edgeMask';
    sc.add(mesh); W.edgeMask = mesh;
  }

  // =====================================================================
  //  BÓNG ĐỔ CHO KIẾN TRÚC KHÔNG CÓ BÓNG VẼ SẴN (bản 1794006xxx)
  //  Ảnh nhà vẽ tay mới và nhà Võ Lâm 2 ghép mảnh không có bóng → nhìn như bay lơ lửng.
  //  Mỗi khóa ảnh được dò một lần: đáy ảnh có nhiều điểm tối nửa trong suốt (bóng vẽ sẵn) thì bỏ qua.
  //  Bóng: tấm phẳng mềm mép theo chân móng (fp) nới rộng, lệch nhẹ sang phải về phía trước (hướng bóng của ảnh Võ Lâm 2).
  // =====================================================================
  const SHADOW = HK.SHADOW = (() => {
    const CACHE = {}; let tex = null;
    const softTex = () => { if (tex) return tex; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
      // khối vẽ ngoài khung, chỉ vệt mờ (shadowBlur) lệch vào khung → tấm bóng mềm mép
      g.save(); g.shadowColor = '#000'; g.shadowBlur = 22; g.shadowOffsetX = 1000; g.fillStyle = '#000'; g.fillRect(-1000 + 24, 24, 80, 80); g.restore();
      tex = new THREE.CanvasTexture(c); return tex; };
    const SKIPK = /^(tuong|tl_tuong|tn_wall|cau|hl_cau|cauda|dc_|w_|ha_benp|ha_de|ha_tb|ha_ghe|ha_ca|ha_mai|thuyen|hl_nui|ml_vach|bd_da|da_|ha_dabien|ha_den|cho_den)/;
    // ảnh đã có bóng vẽ sẵn chưa: điểm tối nửa trong suốt ở 45% dưới ảnh
    const baked = key => {
      if (key in CACHE) return CACHE[key];
      let r = true;
      try { const t = HK.VL.T('spr/' + key + '.webp'), im = t && t.image; if (im && (im.width || im.naturalWidth)) {
          const w0 = im.naturalWidth || im.width, h0 = im.naturalHeight || im.height, k = Math.min(1, 128 / w0), w = Math.max(8, Math.round(w0 * k)), h = Math.max(8, Math.round(h0 * k));
          const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(im, 0, 0, w, h);
          const d = g.getImageData(0, Math.floor(h * 0.55), w, h - Math.floor(h * 0.55)).data; let semi = 0, op = 0;
          for (let i = 0; i < d.length; i += 4) { const a = d[i + 3]; if (a < 12) continue; if (a > 225) { op++; continue; } const L = (d[i] + d[i + 1] + d[i + 2]) / 765; if (L < 0.3) semi++; }
          r = semi > (op + semi) * 0.15; } } catch (e) { r = true; }
      return CACHE[key] = r;
    };
    const want = it => { const e = it.e; if (!e || SKIPK.test(it.key)) return false; if (e.k === 'build' && e.fp) return true; return e.k === 'prop' && e.w * (it.s || 1) > 170 && e.h * (it.s || 1) > 140; };
    function make(items, scene, force) {
      const P = [], UV = [], hgt = HK.world && HK.world.height ? (x, z) => HK.world.height(x, z) : () => 0; let n = 0;
      for (const it of items) { if (!want(it) || (!force && baked(it.key))) continue; const e = it.e, s = it.s || 1, hv = e.h * s;
        const off = Math.min(170, hv * 0.12), ox = off, oz = off * 0.45;
        let Q;
        if (e.k === 'build' && e.fp) { const F = HK.SP.foot(it.key, it.x, it.z, s, it.flip, 1); if (!F) continue; const cx = F.reduce((a, p) => a + p[0], 0) / 4, cz = F.reduce((a, p) => a + p[1], 0) / 4; Q = F.map(([x, z]) => [cx + (x - cx) * 1.22 + ox, cz + (z - cz) * 1.22 + oz]); }
        else { const rx = e.w * s * 0.46, rz = Math.max(60, e.w * s * 0.26); const cx = it.x + ox * 0.6, cz = it.z + oz * 0.6 - 10; Q = [[cx - rx, cz - rz], [cx + rx * 0.2, cz + rz], [cx + rx, cz + rz * 0.2], [cx - rx * 0.2, cz - rz]]; }
        const y = (hgt(it.x, it.z) || 0) + 0.9, U = [[0, 0], [1, 0], [1, 1], [0, 1]];
        for (const i of [0, 1, 2, 0, 2, 3]) { P.push(Q[i][0], y, Q[i][1]); UV.push(U[i][0], U[i][1]); } n++; }
      if (!n) return null;
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2));
      // lượt ĐẶC (transparent: false, trộn alpha tự đặt) như mảng nền dc_: vẽ trước ảnh nhà, cây (renderOrder −1.55 < 0) nên ảnh đè lên bóng.
      // Bản trước để transparent: true → bóng vẽ SAU mọi ảnh, phủ lên phần ảnh nằm dưới mặt đất (thềm, chân tường dưới điểm neo) thành vệt đen cắt ngang.
      const m = new THREE.MeshBasicMaterial({ map: softTex(), color: 0x000000, transparent: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, opacity: 0.42, depthWrite: false });
      HK.on && HK.on('night', k => m.opacity = 0.42 * (1 - 0.55 * k));
      const mesh = new THREE.Mesh(g, m); mesh.renderOrder = -1.55; mesh.frustumCulled = false; mesh.name = 'contactShadow'; mesh.userData.n = n; scene.add(mesh); return mesh;
    }
    return { make, baked, want };
  })();

  // bọc build của mọi bản đồ (tệp này nạp sau cùng nên bọc ngoài cùng: thấy đủ cây viền, NPC do tệp khác thêm vào)
  for (const id of Object.keys(HK.MAPS || {})) {
    const M = HK.MAPS[id]; if (!M || M._perfMap || typeof M.build !== 'function') continue;
    M._perfMap = true; const b0 = M.build;
    M.build = async function (W) {
      const r = await b0.apply(this, arguments);
      try { const p = noPeople(), q = placeNpcs(W); W.perfFix = { people: p, npc: q }; } catch (e) { console.warn('toi_uu: cảnh vật / NPC', id, e); }
      try { edgeMask(W); } catch (e) { console.warn('toi_uu: viền đen', id, e); }
      try { const m = SHADOW.make(HK.SP.items || [], HK.R.scene); W.shadowN = m ? m.userData.n : 0; } catch (e) { console.warn('toi_uu: bóng đổ', id, e); }
      return r;
    };
  }

  // =====================================================================
  //  8) BẢN 94 — GHÉP LẠI CẢNH VẬT BỊ CẮT
  //  Nhà tranh, giàn phơi, cầu tàu, giá phơi lụa lấy từ Nguyệt Ảnh vốn chia làm 2 mảnh (2 khung trong tệp .spr);
  //  bản cũ chỉ dùng một mảnh nên trong game bị cắt thẳng một bên. Ảnh ghép đủ hai mảnh nối thêm vào đáy
  //  spr/ml_atlas0.webp (trang game đã chạm giới hạn số tệp; ml_atlas0 vốn được 4 bản đồ dưới đây tải sẵn).
  //  Công cụ: _tools/ghep_canh.py (tự tìm chỗ nối, dựng lại ml_atlas0 + nối ảnh ghép, in bảng FIX).
  //    bd_nhabien  nhà tranh ven biển      — thêm nửa phải, thành nhà có nền móng (chặn đường, đặt nhà đúng hình)
  //    bd_gian1/2  giàn phơi nhiều tầng    — thêm nửa còn lại, có nền móng
  //    ml_cauca1/2 cầu tàu sàn gỗ          — đủ hai đoạn (chữ L); mảnh cũ giữ nguyên chỗ, đoạn thêm nối dài ra
  //    ml_phoilua  giá phơi lụa            — thêm nửa phải, mảnh cũ giữ nguyên chỗ
  //    ml_vach3    vách đá                 — khung cũ bị cắt, thay khung trọn vẹn cùng bộ
  //  Trước khi dựng bản đồ: khóa khai báo các khóa trên trong HK.SP.man (bản đồ gán lại khai báo cũ cũng không ghi đè)
  //  và đặt sẵn kết cấu VL.tex['spr/<khóa>.webp'] (bộ cắt atlas của bản đồ thấy có sẵn thì bỏ qua).
  // =====================================================================
  {
    const SPm = HK.SP, MAPS_ML = { melinh: 1, datrach: 1, bachdang: 1, vuotai: 1 };
    const FIX = {"bd_nhabien":{"k":"build","w":705.1,"h":600.3,"ax":0.5,"ay":0.285,"fp":[[-317.3,-53.8],[70.5,239.9],[317.3,53.8],[-70.5,-239.9]],"at":[0,2478,469,399]},"bd_gian1":{"k":"build","w":745.8,"h":700.9,"ax":0.49,"ay":0.26,"fp":[[-305.8,45.7],[7.5,240.0],[305.8,-45.7],[-7.5,-240.0]],"at":[0,2050,453,426]},"bd_gian2":{"k":"build","w":764.0,"h":689.1,"ax":0.505,"ay":0.28,"fp":[[-324.7,-67.4],[11.5,258.5],[324.7,67.4],[-11.5,-258.5]],"at":[1297,2050,464,419]},"ml_cauca1":{"k":"prop","w":1049.7,"h":526.4,"ax":0.2543,"ay":0.2537,"at":[455,2050,840,421]},"ml_cauca2":{"k":"prop","w":1049.7,"h":526.4,"ax":0.7523,"ay":0.1699,"at":[455,2050,840,421]},"ml_phoilua":{"k":"prop","w":405.5,"h":301.7,"ax":0.2375,"ay":0.1324,"r":40,"at":[471,2478,406,302]},"ml_vach3":{"k":"build","w":252.5,"h":429.1,"ax":0.5,"ay":0.19,"fp":[[-116.2,-7.0],[-20.2,112.0],[116.2,7.0],[20.2,-112.0]],"at":[1763,2050,168,285]}};
    let maxY = 0; for (const k in FIX) maxY = Math.max(maxY, FIX[k].at[1] + FIX[k].at[3]);
    let ready = null; const TEX = {};
    const img = src => new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; });
    const loadFix = () => ready || (ready = (async () => {
      let im = await img(VL.base + 'spr/ml_atlas0.webp');
      if (im && im.naturalHeight < maxY) im = await img(VL.base + 'spr/ml_atlas0.webp?v=94');   // trình duyệt còn giữ bản cũ (thấp hơn) trong bộ nhớ đệm
      if (!im || im.naturalHeight < maxY) { console.warn('toi_uu: chưa có ảnh ghép trong ml_atlas0, giữ ảnh cũ'); return false; }
      for (const k in FIX) {
        const [x, y, w, h] = FIX[k].at, id = x + ',' + y;
        if (TEX[id]) continue;
        const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(im, x, y, w, h, 0, 0, w, h);
        const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; TEX[id] = t;
      }
      return true;
    })());
    const lockFix = () => {
      const man = SPm && SPm.man; if (!man) return;
      for (const k in FIX) {
        const d = Object.getOwnPropertyDescriptor(man, k);
        if (!(d && d.get && d.get._ghep)) {
          const get = () => FIX[k]; get._ghep = true;
          Object.defineProperty(man, k, { get, set: () => {}, enumerable: true, configurable: true });
        }
        const [x, y] = FIX[k].at; VL.tex['spr/' + k + '.webp'] = TEX[x + ',' + y];
      }
    };
    for (const id of Object.keys(HK.MAPS || {})) {
      const M = HK.MAPS[id]; if (!MAPS_ML[id] || !M || M._ghep || typeof M.build !== 'function') continue;
      M._ghep = true; const b0 = M.build;
      M.build = async function () {
        try { if (SPm) { await SPm.load(); if (await loadFix()) lockFix(); } } catch (e) { console.warn('toi_uu: ghép cảnh vật', e); }
        return b0.apply(this, arguments);
      };
    }
    HK.GHEP_CANH = { FIX, load: loadFix, lock: lockFix };
  }
})(window.HK);

/* =====================================================================
   LẠC NHI — cô bé dẫn chuyện, đồng hành với người chơi qua mọi chương (bản 1)
   - Đầu mỗi chương: việc "ln_s<k>" — Lạc Nhi đứng gần chỗ người chơi tới, kể bối cảnh, chỉ người giao việc đầu tiên.
     Chương 1: Lạc Nhi chào đón người chơi vào thế giới, chỉ đường tới Già Làng.
   - Cuối mỗi chương: việc "ln_e<k>" — sau việc cuối của chương, Lạc Nhi khép chương, trao thưởng, chỉ người dẫn sang chương sau.
   - Chèn theo mã (không sửa tệp nội dung các chương). Bản lưu theo mã (data/su_viet.js) nên người đang chơi dở không bị lệch;
     need.main của nhiệm vụ phụ (chỉ số) được đổi lại theo chuỗi mới.
   - 4 bộ trang phục theo thời kỳ (ERA): Hồng Bàng – Âu Lạc (ch 1–2), Hai Bà – Ngô (ch 3–5), Đinh – Lý – Trần (ch 6–8),
     Lê – Hội An – Tây Sơn (ch 9–11). Đổi bộ thì Lạc Nhi hỏi "trông bộ trang phục thế nào?".
     Mẫu riêng Lạc Nhi (Tripo, xương + 8 động tác dựng bằng /home/claude/lnm/rig.py): glb/lacnhi2, lacnhi3, lacnhi4; bộ 1 còn mẫu tạm.
     Động tác: idle, walk, run, talk, wave (vẫy chào), spin (xoay khoe áo), cheer (nhảy vỗ tay), think (chống cằm) — chọn theo lời thoại.
   - Bí ẩn (hé lộ ở Chương 12): Lạc Nhi không lớn lên qua các đời, hiểu chữ cổ, không sợ nước, có vết vảy trên cổ tay,
     "mẹ ở trên núi, cha ở dưới biển", sợ hồ Tây (Hồ Tinh), nghe biển gọi ở Thị Nại.
   - Lời người chơi: người nói '@' → tên nhân vật.
   ===================================================================== */
(function (HK) {
  'use strict';
  const L = HK.QUESTS; if (!L || L.some(q => q.id === 'ln_s1')) return;
  const idx = id => L.findIndex(q => q.id === id), LN = 'Lạc Nhi', ME = '@';
  const CH = ['vanlang', 'coloa', 'melinh', 'datrach', 'bachdang', 'hoalu', 'thanglong', 'vankiep', 'lamson', 'hoian', 'doban'];
  const ERA = [
    { ch: [1, 2], body: 'glb/lacnhi1', ao: 'váy quấn, áo hoa văn trống đồng, mũ cài lông chim, dây quấn chân' },
    { ch: [3, 4, 5], body: 'glb/lacnhi2', ao: 'áo tứ thân, yếm đỏ thêu chim Lạc, khăn vấn đỏ cài hoa, nón quai thao đeo sau lưng' },
    { ch: [6, 7, 8], body: 'glb/lacnhi3', ao: 'giáp nhẹ của nữ tướng nhí, áo choàng đỏ thêu phượng, ủng da — thời Lý Trần ai cũng phải biết giữ nước mà' },
    { ch: [9, 10, 11], body: 'glb/lacnhi4', ao: 'áo ngũ thân đỏ thêu sen, nón lá, túi gấm nhỏ bên hông' }];
  const eraOf = k => ERA.find(e => e.ch.indexOf(k) >= 0) || ERA[0];
  // bộ riêng cho từng chương (ghi đè bộ thời kỳ): Hội An mặc áo phố cảng
  const CHB = { 10: { body: 'glb/lacnhi5', ao: 'áo nhật bình đỏ thêu sen và sóng nước, khăn lụa vắt tay, nón đỏ — đúng kiểu thiếu nữ phố cảng' } };
  const outfit = k => CHB[k] || eraOf(k);
  // mẫu tạm: thu nhỏ thành cô bé; không cho GLB.resolve đổi sang mẫu khác cùng nhóm
  const GLB = HK.GLB;
  if (GLB) { for (const e of ERA) GLB.cfg[e.body] = Object.assign({ h: 150 }, GLB.cfg[e.body] || {});
    for (const k of ['glb/lacnhi1', 'glb/lacnhi2', 'glb/lacnhi3', 'glb/lacnhi4', 'glb/lacnhi5']) GLB.cfg[k] = Object.assign({ h: 152, light: 0.92 }, GLB.cfg[k] || {});
    const r0 = GLB.resolve; if (r0) GLB.resolve = k => typeof k === 'string' && k.indexOf('lacnhi') >= 0 ? k : r0(k); }

  // ---------------- lời thoại ----------------
  const AO = k => { const e = outfit(k); return [[LN, 'Hihi, trông bộ trang phục của Lạc Nhi thế nào? Đẹp không?'], [ME, 'Đẹp lắm. Lại đổi áo rồi à?'],
    [LN, 'Tới thời nào thì Lạc Nhi mặc áo thời ấy: ' + e.ao + '. Mặc áo người xưa thì mới nghe được người xưa nói chứ!']]; };
  const S1 = {   // lời đầu chương (k = số chương); [ ...lời ] — tên người giao việc đầu tiên điền khi chèn
    1: [[LN, 'A, người tỉnh rồi! Chào mừng người đến với Hào Kiệt Đại Việt, nơi các đời hào kiệt nước Việt còn đang sống, đang đánh giặc, đang dựng nước.'],
      [LN, 'Lạc Nhi là Lạc Nhi. Lạc Nhi sẽ đi cùng người qua các thời: từ thuở Hùng Vương dựng nước Văn Lang, qua thành Cổ Loa, Mê Linh, sông Bạch Đằng, tới kinh thành Thăng Long và xa hơn nữa.'],
      [ME, 'Đây là đâu? Sao ta lại ở đây?'],
      [LN, 'Đây là làng Văn Lang, đất Phong Châu, đất Tổ của người Việt. Sao người tới được đây thì… Lạc Nhi cũng chưa biết hết. Nhưng trống đồng của làng đang gặp nạn, mà người lại có võ.'],
      [LN, 'Bọn áo đen Hắc Vân Hội đang rình rập quanh làng. Người tới gặp Già Làng ở sân trống đồng trước đi. Ông ấy hiền lắm, chỉ hơi lo thôi.']],
    2: [[LN, 'Vòng thành xoáy trôn ốc kìa! Thành Cổ Loa có ba vòng, đắp bằng đất, quanh co như vỏ ốc, giặc vào rồi là lạc lối.'],
      [LN, 'Người ta nói thần Kim Quy giúp vua Thục xây thành. Rùa Vàng ấy… à, Lạc Nhi nghe kể thôi. Người vào cổng thành, Lính Gác đang đứng đó.']],
    3: [[LN, 'Đất Mê Linh rồi. Nơi này sắp có một ngọn cờ do hai người phụ nữ phất lên, cả sáu mươi lăm thành hưởng ứng.'],
      [LN, 'Mẹ Lạc Nhi hay hát một câu ru… "con ơi nhớ lấy giống Rồng"… Lạc Nhi nhớ được mỗi câu ấy. Thôi, người qua bến gặp ông lái đò đi.']],
    4: [[LN, 'Đầm Dạ Trạch mênh mông quá, lau sậy cao hơn đầu người. Nghĩa quân ẩn trong này, ngày im đêm đánh.'],
      [ME, 'Nước sâu lắm, em đứng sát mép thế không sợ à?'],
      [LN, 'Lạc Nhi chưa từng sợ nước. Lạ ghê, nhỉ? Người đi gặp lão chài trước, ông ấy biết lạch đầm.']],
    5: [[LN, 'Nghe tiếng sóng không? Sông Bạch Đằng đổ ra biển ở đây. Nước triều lên xuống mỗi ngày hai lần, ai hiểu con nước thì thắng.'],
      [LN, 'Biển… Lạc Nhi thấy thân lắm, như nhà mình vậy. Người hỏi ông lão chài về con nước nhé.']],
    6: [[LN, 'Núi đá vôi dựng đứng, sông uốn quanh: Hoa Lư đây rồi. Sau trăm năm đánh giặc, đất nước lại chia mười hai mảnh, mười hai sứ quân tranh nhau.'],
      [LN, 'Mẹ ở trên núi, cha ở dưới biển. Lạc Nhi… à không, Lạc Nhi đọc câu ấy trong sách cổ thôi. Người gặp bà lái đò đi.']],
    7: [[LN, 'Rồng bay lên rồi! Kinh thành Thăng Long — đất đóng đô của các vua Lý, rộng nhất từ trước tới giờ.'],
      [LN, 'Lạc Nhi thích phố chợ ở đây lắm. Chỉ có cái hồ lớn phía tây… Lạc Nhi không thích. Dưới đáy hồ hình như có cái gì đang ngủ. Thôi, người tới Cửa Nam gặp lính canh đi.']],
    8: [[LN, 'Sáu con sông gặp nhau ở Lục Đầu Giang. Giặc phương bắc lại kéo sang, lần này ba lần, và người Việt sẽ ba lần đánh thắng.'],
      [LN, 'Người đưa Lạc Nhi xem trang sách bay ấy đi… Chữ này là chữ rất cổ. Lạc Nhi đọc được! Đừng hỏi sao. Người gặp ông lái đò trước nhé.']],
    9: [[LN, 'Rừng Lam Sơn, núi Chí Linh. Mười năm nằm gai nếm mật mới có ngày đuổi giặc khỏi bờ cõi.'],
      [LN, 'Rồi người sẽ gặp lại Rùa Vàng đấy, ông ấy vẫn khỏe như ngày xưa. … Lạc Nhi nói gì thế nhỉ. Người qua sông gặp ông lái đò đi.']],
    10: [[LN, 'Phố cảng Hội An! Thuyền buôn từ khắp nơi ghé bến, đèn lồng treo kín phố.'],
      [LN, 'Người ta đồn dưới sông có con thủy quái tên Cù. Lạc Nhi không sợ đâu, có khi nó sợ Lạc Nhi ấy chứ. Người gặp bà lái đò trước nhé.']],
    11: [[LN, 'Thành Đồ Bàn, đất cũ của Chiêm Thành. Đất võ, trời văn, áo nâu Tây Sơn sắp dấy lên từ đây.'],
      [LN, 'Từ hôm tới đây, mấy trang Thiên Thư người giữ cứ ấm lên mỗi đêm. Lạc Nhi lo lo. Người gặp bà lái đò sông Côn trước đi.']] };
  const E1 = {   // lời cuối chương
    1: [[LN, 'Mảnh trống đồng đầu tiên! Người giữ được hồn của làng rồi.'], [ME, 'Có Lạc Nhi chỉ đường mà.'],
      [LN, 'Hihi. Nhưng trống còn thiếu nhiều mảnh lắm, mảnh kế tiếp ở thành Cổ Loa. Lạc Nhi đi cùng người. Ông Lái Đò đang chờ ở bến sông đấy.']],
    2: [[LN, 'Nỏ thần trở lại tay vua Thục. Người có nghe chuyện Mỵ Châu rắc lông ngỗng không? Thương nàng ghê.'],
      [LN, 'Mảnh trống thứ hai có rồi. Tiếp theo là đất Mê Linh. Ông lái đò bến Hoàng Giang chờ người.']],
    3: [[LN, 'Hồi trống Mê Linh vang rồi. Hai nữ tướng dựng cờ, cả Lĩnh Nam theo về. Lạc Nhi nổi da gà luôn!'],
      [LN, 'Mảnh trống thứ ba. Còn một mảnh ở đầm Dạ Trạch. Ông lái đò Sông Hát sẽ đưa người đi.']],
    4: [[LN, 'Dạ Trạch Vương! Ngày ẩn đêm đánh, giặc không biết đâu mà lần.'], [LN, 'Bốn mảnh rồi, Lạc Nhi nghe trong trống như có tiếng sóng biển… Triệu Tướng Quân có lời muốn nói với người.']],
    5: [[LN, 'Trống Đồng Lạc Hồng trọn vẹn rồi! Cọc gỗ dưới sông Bạch Đằng còn đó, nghìn năm sau người ta vẫn tìm thấy.'],
      [ME, 'Giờ trống trọn vẹn, ta về được chưa?'],
      [LN, 'Chưa đâu. Trong trống có một trang sách bay ra, người thấy không? Thiên Thư. Phần hai bắt đầu rồi. Ngô Tướng Quân trên đài chỉ huy đang chờ.']],
    6: [[LN, 'Cờ lau tập trận ngày nào giờ thành nước Đại Cồ Việt. Lạc Nhi thích chuyện cậu bé chăn trâu lắm.'], [LN, 'Rồng sắp bay lên. Đinh Vương ở Sân Rồng có lời với người.']],
    7: [[LN, '"Sông núi nước Nam vua Nam ở…" Bài thơ ấy đọc lên ai cũng phải đứng thẳng lưng.'],
      [LN, 'Thêm một trang Thiên Thư. Mỗi trang ấm hơn trang trước… Lý Tướng Quân ở phòng tuyến Như Nguyệt muốn gặp người.']],
    8: [[LN, 'Hào khí Đông A! Ba lần giặc tới, ba lần giặc thua.'], [LN, 'Trang sách lại bay về phía rừng thẳm. Trần Tướng Quân ở đại bản doanh đang chờ người.']],
    9: [[LN, 'Ải Chi Lăng… giặc đến là hết đường về. Lê Vương sắp trả gươm cho Rùa Vàng rồi đấy.'], [LN, 'Trang Thiên Thư kế tiếp theo dòng nước về phương nam. Lê Vương có lời với người.']],
    10: [[LN, 'Hội An đẹp quá, đèn hoa đăng trôi kín sông. Lạc Nhi ước gì được ở lại đây.'], [LN, 'Nhưng trang sách lại bay về phương nam nữa. Ông Cai Phố trước dinh chờ người.']],
    11: [[LN, 'Trống trận đêm đăng quang… Lạc Nhi chưa bao giờ nghe tiếng trống nào hào hùng như thế.'],
      [LN, 'Nhưng người có thấy không? Sáu trang Thiên Thư đang sáng lên, chữ trên đó ghép lại thành hai chữ "Lĩnh Nam".'],
      [ME, 'Lĩnh Nam… như trong sách Lĩnh Nam chích quái?'],
      [LN, 'Biển Thị Nại đang gọi Lạc Nhi. Lạc Nhi nghe rõ lắm… Người đi cùng Lạc Nhi nhé? Lần này, có lẽ Lạc Nhi phải kể cho người nghe một chuyện.']] };
  const IDLE = {
    vanlang: [[LN, 'Trống đồng làng mình đẹp nhất vùng đấy, mặt trống có hình chim Lạc bay quanh mặt trời.'], [LN, 'Người đã thắp hương ở Gò Đền chưa?'], [LN, 'Lạc Nhi ở đây lâu rồi… à, ý Lạc Nhi là Lạc Nhi biết đường ở đây.']],
    coloa: [[LN, 'Đi lạc trong thành Cổ Loa là chuyện thường. Lạc Nhi thì không lạc đâu, hihi.'], [LN, 'Móng rùa làm lẫy nỏ, bắn một phát trăm mũi tên.']],
    melinh: [[LN, 'Người có thấy voi chiến không? To ơi là to.'], [LN, 'Cổ tay Lạc Nhi á? Vết ấy có từ bé rồi, như cái vảy cá nhỏ. Không đau đâu.']],
    datrach: [[LN, 'Đêm ở đầm có ma trơi. Lạc Nhi không sợ, người có sợ không?'], [LN, 'Chử Đồng Tử nghèo đến mức chỉ có một cái khố, vậy mà lấy được công chúa Tiên Dung đấy.']],
    bachdang: [[LN, 'Nước triều xuống rồi, nhìn kìa, đầu cọc nhô lên!'], [LN, 'Lạc Nhi thích tiếng sóng. Nghe như ai đang gọi tên mình.']],
    hoalu: [[LN, 'Cưỡi trâu, cờ lau, tập trận giả… người có muốn chơi không?'], [LN, 'Lạc Nhi không lớn lên à? Hihi, người hỏi kì ghê.']],
    thanglong: [[LN, 'Phố Thăng Long đông vui ghê, người với người đi lại tấp nập.'], [LN, 'Đừng ra hồ phía tây vào ban đêm nhé. Lạc Nhi nói thật đấy.'], [LN, 'Văn Miếu thờ Khổng Tử, Quốc Tử Giám dạy học trò. Người có muốn đi thi không?']],
    vankiep: [[LN, 'Người lính thích chữ "Sát Thát" lên cánh tay, thề không cho giặc qua.'], [LN, 'Chữ trên trang Thiên Thư là chữ thời Hùng Vương đấy. Lạc Nhi đọc được, nhưng chưa nói được.']],
    lamson: [[LN, 'Rừng Lam Sơn nhiều voi, nhiều hổ, người đi cẩn thận.'], [LN, 'Thanh gươm ấy rồi sẽ về với hồ. Lạc Nhi biết thế.']],
    hoian: [[LN, 'Đèn lồng ở đây làm bằng tre và lụa, thắp lên đẹp lắm.'], [LN, 'Chùa Cầu được dựng để trấn con Cù dưới sông. Lạc Nhi mà gặp nó thì nó phải chạy.']],
    doban: [[LN, 'Tháp Chăm cao lắm, gạch xếp khít không cần vữa.'], [LN, 'Đêm nào Lạc Nhi cũng nghe biển Thị Nại gọi… người có nghe không?']] };

  // ---------------- chèn việc ----------------
  const sqAnchor = [];   // need.main (chỉ số) → mã việc mốc, đổi lại sau khi chèn
  if (HK.SQ) for (const q of HK.SQ.list) { const n = q.need; if (n && n.main > 0 && L[n.main - 1]) sqAnchor.push([n, L[n.main - 1].id]); }
  const TRAVEL_IN = {};   // bản đồ → cổng tới (của việc "lên đường")
  for (const q of L) if (q.type === 'travel' && q.dest) TRAVEL_IN[q.dest] = q.entry;
  const npcName = {};   // tên người giao việc (dò từ lời thoại)
  const nameOf = (q, key) => { const l = q && q[key] && q[key][0]; return l ? l[0] : ''; };
  CH.forEach((map, i) => {
    const k = i + 1, qs = L.filter(q => (q.map || 'vanlang') === map), nt = qs.filter(q => q.type !== 'travel');
    if (!nt.length) return;
    const F = nt[0], E = nt[nt.length - 1], T = qs.find(q => q.type === 'travel'), rE = E.reward || {};
    const fN = nameOf(F, 'intro') || F.from, tN = T ? nameOf(T, 'intro') : '';
    const era0 = i === 0 || outfit(k).body !== outfit(k - 1).body;
    const sIntro = S1[k].slice(); if (era0) sIntro.splice(k === 1 ? 2 : 1, 0, ...AO(k));
    const s = { id: 'ln_s' + k, name: k === 1 ? 'Lạc Nhi' : 'Lạc Nhi · ' + (HK.MAPS[map] ? HK.MAPS[map].name : 'chương mới'), map, from: 'lacnhi', to: 'lacnhi', type: 'talk',
      goal: 'Gặp Lạc Nhi', intro: sIntro, done: [[LN, 'Đi thôi! ' + (fN ? fN + ' đang chờ người đấy.' : '')]],
      reward: { exp: Math.max(40, Math.round((rE.exp || 500) * 0.08)), silver: Math.max(20, Math.round((rE.silver || 200) * 0.05)) } };
    const e = { id: 'ln_e' + k, name: 'Lạc Nhi · khép lại Chương ' + k, map, from: 'lacnhi', to: 'lacnhi', type: 'talk', goal: 'Về gặp Lạc Nhi',
      intro: E1[k], banner: ['Chương ' + k + ' hoàn thành', k < 11 ? (tN ? 'Gặp ' + tN + ' để sang chương sau' : 'Chương sau đã mở') : 'Lạc Nhi đang nghe biển Thị Nại gọi…'],
      reward: { exp: Math.round((rE.exp || 500) * 0.3), silver: Math.round((rE.silver || 200) * 0.2) } };
    if (E.after) e.after = E.after;
    if (k === 11) e.after = ['Chương 11 đã xong', 'Lạc Nhi nghe biển Thị Nại gọi… Chương 12 sắp mở. Đồ Bàn vẫn còn việc phụ cho người chịu khó.'];
    L.splice(idx(E.id) + 1, 0, e); L.splice(idx(F.id), 0, s);
  });
  for (const [n, id] of sqAnchor) { const j = idx(id); if (j >= 0) n.main = j + 1; }

  // ---------------- Lạc Nhi trên từng bản đồ ----------------
  CH.forEach((map, i) => {
    const M = HK.MAPS && HK.MAPS[map]; if (!M || M._lacnhi || typeof M.build !== 'function') return;
    M._lacnhi = true; const b0 = M.build;
    M.build = async function (WD) {
      const r = await b0.apply(this, arguments);
      try {
        const ent = TRAVEL_IN[map], p0 = (ent && WD.entries && WD.entries[ent]) || WD.spawn; if (!p0) return r;
        // bị che: ảnh cảnh vật (nhà, cây, cổng…) đứng TRƯỚC chỗ đứng (gần máy quay hơn) mà phủ lên hình Lạc Nhi trên màn hình
        const SP = HK.SP, sinP = Math.sin(SP.pitch || 0.66), cosP = Math.cos(SP.pitch || 0.66);
        const hidden = (x, z) => (SP.items || []).some(it => { const e = it.e; if (!e || e.k === 'flat' || e.k === 'grass' || e.k === 'bush' || it.z <= z + 20) return false;
          const w = e.w * it.s, h = e.h * it.s, x0 = it.x + (it.flip ? -(1 - e.ax) : -e.ax) * w, x1 = x0 + w; if (x < x0 - 30 || x > x1 + 30) return false;
          const top = (1 - e.ay) * h, dz = it.z - z; return dz * sinP < top - 30 && dz < 1600; });
        const near = (x, z) => (WD.npcs || []).some(n => Math.hypot(n.x - x, n.z - z) < 150);
        const busy = (x, z) => WD.blocked(x, z) || near(x, z) || WD.blocked(x + 40, z) || WD.blocked(x - 40, z) || WD.blocked(x, z + 40);
        let best = null, fall = null;
        for (const d of [200, 260, 330, 420, 520, 650]) for (const a of [3.14, 2.6, -2.6, 2.0, -2.0, 1.4, -1.4, 0.8, -0.8, 0]) {   // ưu tiên phía trước (gần máy quay)
          const x = p0.x + Math.sin(a) * d, z = p0.z - Math.cos(a) * d; if (busy(x, z)) continue;
          if (!fall) fall = { x, z }; if (!hidden(x, z)) { best = { x, z }; break; } }
        if (!best) best = fall;
        if (!best) best = { x: p0.x + 160, z: p0.z + 120 };
        WD.npcs.push({ id: 'lacnhi', name: LN, x: best.x, z: best.z, face: Math.atan2(p0.x - best.x, p0.z - best.z), body: outfit(i + 1).body, q: 1, fixed: true });
        HK.NPC_TALK = HK.NPC_TALK || {}; HK.NPC_TALK.lacnhi = IDLE[map] || IDLE.vanlang;
      } catch (e) { console.warn('lacnhi', map, e); }
      return r;
    };
  });

  // ---------------- lời người chơi: '@' → tên nhân vật ----------------
  const H = HK.hud;
  if (H && H.dialog && !H._lnMe) { H._lnMe = true; const d0 = H.dialog;
    H.dialog = function (lines, cb) {
      if (Array.isArray(lines) && lines.some(l => l && l[0] === ME)) { let nm = 'Bạn'; try { nm = HK.SQ.api.heroName() || nm; } catch (e) {} lines = lines.map(l => l && l[0] === ME ? [nm, l[1]] : l); }
      try { lnAct(lines); } catch (e) {}
      return d0.call(this, lines, cb); }; }
  // động tác của Lạc Nhi theo lời thoại (mẫu có động tác riêng): khoe áo → xoay; khép chương → nhảy vỗ tay; lỡ lời / bí ẩn → chống cằm;
  // đầu chương → vẫy chào; còn lại → nói. Phát một lần rồi tự về đứng.
  const MYS = /Lạc Nhi (nghe kể|đọc được|biết thế|không sợ|không lớn)|à không|vảy|ngủ|gọi tên|đang gọi|ở đây lâu|như nhà/;
  function lnAct(lines) {
    const G = HK.game, n = G && G.dlgFocus; if (!n || n.id !== 'lacnhi' || !n.model || !n.model.has || !n.model.P || !n.model.P.clips || !n.model.P.clips.length) return;
    const txt = lines.map(l => l && l[1] || '').join(' ');
    const a = /trông bộ trang phục/.test(txt) ? 'spin' : /Chương \d+ hoàn thành|khép|đã xong|trọn vẹn|vang rồi|Mảnh trống|Thêm một trang/.test(txt) ? 'cheer' : MYS.test(txt) ? 'think' : /Chào mừng|tỉnh rồi|rồi!|đây rồi|kìa/.test(txt) ? 'wave' : 'talk';
    n.model.play(a, false);
    if (a === 'spin') setTimeout(() => { try { if (n.model.cur && n.model.cur.name === 'idle') n.model.play('wave', false); } catch (e) {} }, 2400);
  }
  HK.LACNHI = { ERA, CH, IDLE };
})(window.HK);
