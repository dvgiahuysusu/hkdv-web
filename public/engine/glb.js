/* =====================================================================
   glb.js — NẠP MÔ HÌNH glTF / .glb (NPC dựng bằng AI, Sketchfab, Blender…)
   Tự đọc tệp .glb (không cần GLTFLoader ngoài): lưới, áo (ảnh png/jpg trong tệp),
   bộ xương + động tác. GLBActor có cùng giao diện với VLActor (vl2.js) nên game,
   hội thoại, dân thường dùng y như mô hình VLTK2.

   Cách dùng: chép tệp vào assets/glb/<tên>.wasm (tệp .glb đổi đuôi — trang chỉ phục vụ kiểu tệp web chuẩn;
   chạy thử trong máy thì để .glb cũng được), rồi đặt body: 'glb/<tên>' cho NPC.
   Chỉnh riêng từng mẫu (không bắt buộc):
     HK.GLB.cfg['glb/<tên>'] = { h: 180, rot: 0, anims: { idle: 'Idle', walk: 'Walking' }, light: 1 }
       h     chiều cao trong game (NPC VLTK2 cao 170–220)
       rot   xoay thêm (radian) nếu mẫu xuất ra quay lưng / quay ngang
       anims tên động tác trong tệp cho từng việc (mặc định tự đoán theo tên: idle/stand, walk, run, talk…)
       light hệ số sáng áo (mặc định 1)
   Biến thể màu áo (dùng một tệp cho nhiều NPC): body 'glb/<tên>~<mã>' — mã gồm các mục nối nhau:
       h<độ>    xoay sắc CỤM MÀU CHÍNH của áo (đỏ → lục, lam…); viền vàng, màu phụ, da giữ nguyên; phần đầu tách riêng
                (chất liệu 'hkHead', ảnh nét — headsplit.py) không đổi màu; tệp chưa tách đầu thì giữ phần trên cổ (neck)
       s<hệ số> độ đậm màu áo · v<hệ số> độ sáng áo · t<độ>:<0–1> nhuộm phần áo đen / trắng / xám sang màu <độ>
       b<độ>:<độ> chỉ xoay các màu quanh sắc <độ> (± <độ>)
     ví dụ 'glb/linhgac~h210s0.9' lính áo lam. HK.GLB.cfg['glb/<tên>~<mã>'] chỉnh riêng (h, neck = độ cao cổ theo phần chiều cao…).
   HK.GLB.light['glb/<tên>'] hệ số sáng chung của tệp (đồng bộ độ sáng giữa các mẫu).
   Mẫu không có động tác: tự thở nhẹ, lắc nhẹ cho đỡ cứng.
   Chưa hỗ trợ tệp nén Draco / Meshopt / KTX2 — xuất .glb thường (không nén).
   ===================================================================== */
(function (HK) {
  'use strict';
  const VL = HK.VL;
  const GLB = HK.GLB = { cfg: {}, cache: {}, light: {} };
  const fileOf = b => String(b).split('~')[0];
  const isGlb = b => typeof b === 'string' && (/^glb\//.test(b) || /\.glb$/i.test(b));
  // trang game chỉ phục vụ các kiểu tệp web chuẩn, nên tệp .glb được đăng với đuôi .wasm (nội dung y nguyên);
  // body 'glb/<tên>' → thử assets/glb/<tên>.wasm rồi tới <tên>.glb
  const urlsOf = b => { b = fileOf(b); const base = (VL ? VL.base : 'assets/'); const V = '?v=357';   // bản 357: ảnh áo / mặt NPC làm nét lại → đổi địa chỉ để trình duyệt không dùng tệp cũ đã lưu
    return /\.(glb|wasm)$/i.test(b) ? [base + b + V] : [base + b + '.wasm' + V, base + b + '.glb' + V]; };
  GLB.is = isGlb;

  // ---------------- đọc tệp ----------------
  const CT = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };
  const NORM = { 5120: 127, 5121: 255, 5122: 32767, 5123: 65535 };
  const NC = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT2: 4, MAT3: 9, MAT4: 16 };
  const GET = { 5120: 'getInt8', 5121: 'getUint8', 5122: 'getInt16', 5123: 'getUint16', 5125: 'getUint32', 5126: 'getFloat32' };
  const OK_EXT = new Set(['KHR_materials_unlit', 'KHR_texture_transform', 'KHR_mesh_quantization', 'KHR_materials_emissive_strength', 'KHR_materials_specular', 'KHR_materials_ior', 'KHR_texture_basisu_fallback']);

  function readView(J, bin, bv, T, n, count, byteOffset) {
    const es = T.BYTES_PER_ELEMENT, V = J.bufferViews[bv], stride = V.byteStride || es * n, base = (V.byteOffset || 0) + (byteOffset || 0);
    const out = new T(count * n);
    if (stride === es * n && base % es === 0) out.set(new T(bin, base, count * n));
    else { const dv = new DataView(bin), g = GET[Object.keys(CT).find(k => CT[k] === T)]; for (let i = 0; i < count; i++) for (let c = 0; c < n; c++) out[i * n + c] = dv[g](base + i * stride + c * es, true); }
    return out;
  }
  function acc(J, bin, i, toFloat) {
    const a = J.accessors[i], T = CT[a.componentType], n = NC[a.type], cnt = a.count;
    let out = a.bufferView != null ? readView(J, bin, a.bufferView, T, n, cnt, a.byteOffset) : new T(cnt * n);
    if (a.sparse) {
      const s = a.sparse, IT = CT[s.indices.componentType];
      const idx = readView(J, bin, s.indices.bufferView, IT, 1, s.count, s.indices.byteOffset), val = readView(J, bin, s.values.bufferView, T, n, s.count, s.values.byteOffset);
      for (let k = 0; k < s.count; k++) for (let c = 0; c < n; c++) out[idx[k] * n + c] = val[k * n + c];
    }
    if ((a.normalized || toFloat) && T !== Float32Array) { const m = a.normalized ? NORM[a.componentType] : 1, f = new Float32Array(out.length); for (let k = 0; k < out.length; k++) f[k] = a.normalized ? Math.max(out[k] / m, -1) : out[k]; out = f; }
    return { arr: out, n, cnt };
  }
  function loadImage(J, bin, ii) {
    const im = J.images[ii];
    let src;
    if (im.bufferView != null) { const V = J.bufferViews[im.bufferView]; src = URL.createObjectURL(new Blob([new Uint8Array(bin, V.byteOffset || 0, V.byteLength)], { type: im.mimeType || 'image/png' })); }
    else if (im.uri) src = /^data:/.test(im.uri) ? im.uri : null;
    return new Promise(res => { if (!src) return res(null); const img = new Image(); img.onload = () => res(img); img.onerror = () => res(null); img.src = src; });
  }

  async function parse(key) {
    let r = null; for (const u of urlsOf(key)) { r = await fetch(u).catch(() => null); if (r && r.ok) break; }
    if (!r || !r.ok) throw new Error('Không tải được ' + urlsOf(key).join(' / ') + (r ? ' (' + r.status + ')' : ''));
    const buf = await r.arrayBuffer(), dv = new DataView(buf);
    if (dv.getUint32(0, true) !== 0x46546C67) throw new Error(key + ': không phải tệp .glb');
    let off = 12, J = null, bin = null;
    while (off + 8 <= buf.byteLength) {
      const len = dv.getUint32(off, true), type = dv.getUint32(off + 4, true), s = off + 8;
      if (type === 0x4E4F534A) J = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, s, len)));
      else if (type === 0x004E4942) bin = buf.slice(s, s + len);
      off = s + len + ((4 - len % 4) % 4);
    }
    if (!J) throw new Error(key + ': tệp .glb hỏng');
    const bad = (J.extensionsRequired || []).filter(e => !OK_EXT.has(e));
    if (bad.length) throw new Error(key + ': tệp dùng nén ' + bad.join(', ') + ' — hãy xuất .glb không nén');
    bin = bin || new ArrayBuffer(0);
    for (const b of J.buffers || []) if (b.uri && !/^data:/.test(b.uri)) throw new Error(key + ': tệp tách .bin riêng — hãy xuất dạng .glb một tệp');

    // ảnh áo
    const imgs = await Promise.all((J.images || []).map((_, i) => loadImage(J, bin, i)));
    const texs = (J.textures || []).map(t => {
      let img = imgs[t.source]; if (!img) return null;
      // đồ hoạ "thấp" (máy yếu): thu ảnh áo về 1024 cho nhẹ bộ nhớ đồ hoạ (ảnh 2048 tốn ~22 MB mỗi mẫu)
      const low = HK.R && HK.R.GFX && HK.R.GFX.lv === 'thap', MX = low ? 1024 : 4096;
      if (Math.max(img.width, img.height) > MX) { const k = MX / Math.max(img.width, img.height), cv = document.createElement('canvas'); cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k); cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height); img = cv; }
      const tx = new THREE.Texture(img); tx.flipY = false; tx.encoding = THREE.sRGBEncoding;
      const sm = t.sampler != null ? J.samplers[t.sampler] : {};
      const W = { 33071: THREE.ClampToEdgeWrapping, 33648: THREE.MirroredRepeatWrapping, 10497: THREE.RepeatWrapping };
      tx.wrapS = W[sm.wrapS] || THREE.RepeatWrapping; tx.wrapT = W[sm.wrapT] || THREE.RepeatWrapping;
      tx.anisotropy = 8; tx.needsUpdate = true; return tx;
    });
    // khớp xương: nút nào nằm trong skin.joints
    const joint = new Set(); for (const s of J.skins || []) for (const j of s.joints) joint.add(j);
    // lưới (dùng chung giữa các bản sao)
    const geos = (J.meshes || []).map(m => m.primitives.map(p => {
      if (p.mode != null && p.mode !== 4) return null;   // chỉ tam giác
      const g = new THREE.BufferGeometry(), A = p.attributes;
      const set = (name, k, toF) => { if (A[k] == null) return null; const a = acc(J, bin, A[k], toF); g.setAttribute(name, new THREE.BufferAttribute(a.arr, a.n)); return a; };
      set('position', 'POSITION', true); set('normal', 'NORMAL', true); set('uv', 'TEXCOORD_0', true);
      if (A.COLOR_0 != null) { const c = acc(J, bin, A.COLOR_0, true); g.setAttribute('color', new THREE.BufferAttribute(c.arr, c.n)); }
      if (A.JOINTS_0 != null) { const j = acc(J, bin, A.JOINTS_0); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(Uint16Array.from(j.arr), 4)); }
      if (A.WEIGHTS_0 != null) { const w = acc(J, bin, A.WEIGHTS_0, true); g.setAttribute('skinWeight', new THREE.BufferAttribute(w.arr, 4)); }
      if (p.indices != null) { const ix = acc(J, bin, p.indices); g.setIndex(new THREE.BufferAttribute(ix.arr instanceof Uint8Array ? Uint16Array.from(ix.arr) : ix.arr, 1)); }
      if (!g.attributes.normal) g.computeVertexNormals();
      g.computeBoundingBox(); g.computeBoundingSphere();
      return { g, mat: p.material, skinned: A.JOINTS_0 != null && A.WEIGHTS_0 != null, vc: A.COLOR_0 != null };
    }));
    // chất liệu: đổi PBR sang Lambert cho hợp ánh sáng của game (như mô hình VLTK2)
    const mats = {};
    const matOf = (mi, skinned, vc) => {
      const k = mi + '|' + skinned + '|' + vc; if (mats[k]) return mats[k];
      const M = mi != null ? J.materials[mi] : {}, pb = M.pbrMetallicRoughness || {}, bc = pb.baseColorFactor || [1, 1, 1, 1];
      const o = { color: new THREE.Color(bc[0], bc[1], bc[2]), skinning: skinned, vertexColors: vc, side: M.doubleSided ? THREE.DoubleSide : THREE.FrontSide };
      if (pb.baseColorTexture && texs[pb.baseColorTexture.index]) o.map = texs[pb.baseColorTexture.index];
      if (M.alphaMode === 'MASK') o.alphaTest = M.alphaCutoff != null ? M.alphaCutoff : 0.5;
      else if (M.alphaMode === 'BLEND') { o.transparent = true; o.opacity = bc[3]; o.depthWrite = false; }
      if (M.emissiveFactor && (M.emissiveFactor[0] || M.emissiveFactor[1] || M.emissiveFactor[2])) { o.emissive = new THREE.Color(...M.emissiveFactor); if (M.emissiveTexture && texs[M.emissiveTexture.index]) o.emissiveMap = texs[M.emissiveTexture.index]; }
      const unlit = M.extensions && M.extensions.KHR_materials_unlit;
      const mt = unlit ? new THREE.MeshBasicMaterial(Object.assign(o, { skinning: skinned })) : new THREE.MeshLambertMaterial(o);
      if (M.name === 'hkHead') { mt.userData.hkHead = 1; if (o.map) o.map.anisotropy = 8; }   // bản 141: đầu tách riêng, ảnh nét — giữ nguyên màu
      return mats[k] = mt;
    };
    // động tác (gắn theo tên nút 'g<i>')
    const clips = (J.animations || []).map((an, ai) => {
      const tracks = [];
      for (const ch of an.channels) {
        const sm = an.samplers[ch.sampler], tg = ch.target; if (tg.node == null || tg.path === 'weights') continue;
        const tIn = acc(J, bin, sm.input, true).arr, oA = acc(J, bin, sm.output, true); let v = oA.arr; const n = oA.n;
        const cubic = sm.interpolation === 'CUBICSPLINE';
        if (cubic) { const c = tIn.length, w = new Float32Array(c * n); for (let i = 0; i < c; i++) for (let k = 0; k < n; k++) w[i * n + k] = v[(i * 3 + 1) * n + k]; v = w; }
        const name = 'g' + tg.node + '.' + ({ translation: 'position', rotation: 'quaternion', scale: 'scale' })[tg.path];
        const T = tg.path === 'rotation' ? THREE.QuaternionKeyframeTrack : THREE.VectorKeyframeTrack;
        const tr = new T(name, Array.from(tIn), Array.from(v));
        if (sm.interpolation === 'STEP') tr.setInterpolation(THREE.InterpolateDiscrete);
        tracks.push(tr);
      }
      return tracks.length ? new THREE.AnimationClip(an.name || ('anim' + ai), -1, tracks) : null;
    }).filter(Boolean);
    const sceneIx = J.scene || 0, roots = J.scenes && J.scenes[sceneIx] ? J.scenes[sceneIx].nodes : (J.nodes || []).map((_, i) => i).filter(i => !(J.nodes || []).some(nd => (nd.children || []).includes(i)));
    const ibm = (J.skins || []).map(s => { if (s.inverseBindMatrices == null) return s.joints.map(() => new THREE.Matrix4()); const a = acc(J, bin, s.inverseBindMatrices, true).arr; return s.joints.map((_, i) => new THREE.Matrix4().fromArray(a, i * 16)); });
    return { key, J, geos, matOf, clips, roots, joint, ibm, fit: null, hasHead: (J.materials || []).some(m => m.name === 'hkHead') };
  }
  GLB.load = key => { key = fileOf(key); return GLB.cache[key] || (GLB.cache[key] = parse(key).catch(e => { delete GLB.cache[key]; throw e; })); };

  // ---------------- biến thể màu áo ----------------
  const parseVar = key => {
    const m = String(key).split('~')[1]; if (!m) return null;
    const v = { hue: 0, sat: 1, val: 1, tint: null, band: null }; let ok = false;
    m.replace(/([hsvtb])(-?[\d.]+)(?::(-?[\d.]+))?/g, (_, k, a, b) => { ok = true; a = +a; b = b == null ? null : +b;
      if (k === 'h') v.hue = a; else if (k === 's') v.sat = a; else if (k === 'v') v.val = a; else if (k === 't') v.tint = [a, b == null ? 0.5 : b]; else if (k === 'b') v.band = [a, b == null ? 30 : b]; return ''; });
    return ok ? v : null;
  };
  // mặt nạ giữ nguyên: các tam giác trên cổ (mặt, tóc, mũ) vẽ trắng lên ảnh 256×256 theo UV
  function headMask(P, neck) {
    const k = 'm' + neck; P.masks = P.masks || {}; if (P.masks[k]) return P.masks[k];
    const N = 256, cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, N, N);
    g.fillStyle = g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.lineJoin = 'round';
    let y0 = Infinity, y1 = -Infinity;
    for (const ps of P.geos) for (const pr of ps || []) if (pr) { const b = pr.g.boundingBox; y0 = Math.min(y0, b.min.y); y1 = Math.max(y1, b.max.y); }
    const yc = y0 + (y1 - y0) * neck;
    for (const ps of P.geos) for (const pr of ps || []) {
      if (!pr || !pr.g.attributes.uv) continue; const pos = pr.g.attributes.position, uv = pr.g.attributes.uv, ix = pr.g.index, nT = ix ? ix.count / 3 : pos.count / 3;
      for (let t = 0; t < nT; t++) {
        const a = ix ? ix.getX(3 * t) : 3 * t, b = ix ? ix.getX(3 * t + 1) : 3 * t + 1, c = ix ? ix.getX(3 * t + 2) : 3 * t + 2;
        if (Math.min(pos.getY(a), pos.getY(b), pos.getY(c)) < yc) continue;
        g.beginPath(); g.moveTo(uv.getX(a) * N, uv.getY(a) * N); g.lineTo(uv.getX(b) * N, uv.getY(b) * N); g.lineTo(uv.getX(c) * N, uv.getY(c) * N); g.closePath(); g.fill(); g.stroke();
      }
    }
    const tx = new THREE.CanvasTexture(cv); tx.flipY = false; return P.masks[k] = tx;
  }
  // bản 141: chỉ xoay CỤM MÀU CHÍNH của áo — viền vàng, dải màu phụ, da tay giữ nguyên, không còn lem
  // (trước đây xoay mọi màu đậm nên viền cam/vàng thành xanh nõn, áo đỏ chuyển dở dang thành nâu ô liu)
  //   hkC = (tâm sắc, nửa bề rộng, bật, độ đậm tối thiểu) · hkD = (độ sáng tối đa, hệ số gom sắc, nâng sáng màu vàng, độ sáng tối thiểu)
  //   gom sắc: các sắc trong cụm dồn về một màu đích (0,4 × độ lệch) nên áo ra một màu sạch, không loang lổ
  //   đích rơi vào vàng / cam thì nâng sáng (vàng tối trông như ô liu, nâu bẩn)
  const RC_PARS = `
uniform sampler2D hkMask; uniform vec4 hkP; uniform vec4 hkT; uniform vec4 hkC; uniform vec4 hkD;
vec3 hkHSV(vec3 c) { vec4 K = vec4(0.0, -1.0 / 3.0, 2.0 / 3.0, -1.0); vec4 p = mix(vec4(c.bg, K.wz), vec4(c.gb, K.xy), step(c.b, c.g)); vec4 q = mix(vec4(p.xyw, c.r), vec4(c.r, p.yzx), step(p.x, c.r)); float d = q.x - min(q.w, q.y); return vec3(abs(q.z + (q.w - q.y) / (6.0 * d + 1e-10)), d / (q.x + 1e-10), q.x); }
vec3 hkRGB(vec3 c) { vec3 p = abs(fract(c.xxx + vec3(1.0, 2.0 / 3.0, 1.0 / 3.0)) * 6.0 - 3.0); return c.z * mix(vec3(1.0), clamp(p - 1.0, 0.0, 1.0), c.y); }
vec3 hkRecolor(vec3 lin, vec2 uv) {
  vec3 c = clamp(LinearTosRGB(vec4(lin, 1.0)).rgb, 0.0, 1.0), h = hkHSV(c);
  float keep = texture2D(hkMask, uv).r;
  float hd = abs(fract(h.x - 0.07 + 0.5) - 0.5);   // da tay, cổ: cam nhạt, sáng vừa
  float skin = (1.0 - smoothstep(0.05, 0.08, hd)) * smoothstep(0.10, 0.16, h.y) * (1.0 - smoothstep(0.55, 0.66, h.y)) * smoothstep(0.42, 0.55, h.z);
  float fr = (1.0 - keep) * (1.0 - skin);
  float bd = abs(fract(h.x - hkT.z + 0.5) - 0.5), band = hkT.w >= 0.5 ? 1.0 : 1.0 - smoothstep(hkT.w, hkT.w + 0.04, bd);
  float on = step(0.5, hkC.z), sd = fract(h.x - hkC.x + 0.5) - 0.5;
  float clu = mix(1.0, (1.0 - smoothstep(hkC.y, hkC.y + 0.014, abs(sd))) * smoothstep(hkC.w - 0.07, hkC.w + 0.03, h.y) * (1.0 - smoothstep(hkD.x, hkD.x + 0.07, h.z)) * smoothstep(hkD.w - 0.05, hkD.w + 0.04, h.z), on);
  float gd = abs(fract(h.x - 0.12 + 0.5) - 0.5), gold = (1.0 - on) * (1.0 - smoothstep(0.035, 0.06, gd));
  float wc = smoothstep(0.07, 0.16, h.y) * fr * band * clu * (1.0 - gold);
  float tg = on > 0.5 ? fract(hkC.x + hkP.x + sd * hkD.y) : fract(h.x + hkP.x);
  float yl = on * hkD.z * (1.0 - smoothstep(0.045, 0.085, abs(fract(tg - 0.125 + 0.5) - 0.5)));
  vec3 o = vec3(tg, clamp(h.y * hkP.y, 0.0, 1.0), h.z * mix(1.0, hkP.z, max(wc, 0.0)));
  o.z = mix(o.z, min(1.0, o.z * 1.3 + 0.07), yl);
  vec3 rgb = mix(c, hkRGB(o), wc);
  float wn = (1.0 - smoothstep(0.10, 0.22, h.y)) * (1.0 - smoothstep(0.55, 0.75, h.z)) * fr * hkT.y;   // nhuộm áo đen / xám (trắng giữ nguyên)
  rgb = mix(rgb, hkRGB(vec3(hkT.x, 0.5, 0.16 + h.z * 0.95)), wn);
  return sRGBToLinear(vec4(rgb, 1.0)).rgb;
}
`;
  // cụm màu chính từng mẫu: [tâm sắc°, nửa bề rộng°, độ đậm tối thiểu, độ sáng tối đa, độ sáng tối thiểu] — đo trên ảnh chụp thân
  // (trước + sau, bỏ đầu) rồi soát bằng mắt từng mẫu (mặt nạ tô xanh). 't' = áo chính đen / xám (thầy đồ, cụ già): mã h<độ> đổi thành
  // nhuộm phần áo tối sang sắc <độ>. cfg { rc: [...] } để chỉnh tay; mẫu ngoài bảng thì tự đo biểu đồ sắc ảnh áo.
  const RC = GLB.rc = {
    'glb/anduong': [12, 10, 0.42], 'glb/bacu': [17.5, 7.5, 0.42, 1.01, 0.22], 'glb/banhoa': [317.5, 12.5, 0.42], 'glb/banuoc': [17, 7, 0.42, 1.01, 0.2], 'glb/caolo': [8, 10, 0.45], 'glb/cotam': [17.5, 7.5, 0.42],
    'glb/cugia': 't', 'glb/gainon': [17.5, 7.5, 0.42], 'glb/gaisen': [18, 9, 0.42, 0.62, 0.27], 'glb/ganhhang': [21, 8, 0.42, 0.6], 'glb/haisen': [347, 12, 0.35], 'glb/hoctro': [359, 11, 0.4],
    'glb/lacnu': [22, 8, 0.42], 'glb/lactuong': [3, 9, 0.5], 'glb/laonong': [13, 7, 0.4, 0.42], 'glb/linhgac': [4, 8, 0.45], 'glb/lytruong': [8, 10, 0.42], 'glb/muaroi': [2, 8, 0.5],
    'glb/mychau': [5, 10, 0.45], 'glb/mynuong': [5, 9, 0.5, 1.01, 0.22], 'glb/nongphu': [20, 8, 0.38, 0.5], 'glb/nubinh': [4, 11, 0.42], 'glb/onglai': [18.5, 4.5, 0.4, 0.62], 'glb/quanho': [15, 9, 0.28, 0.55],
    'glb/quanvan': [5, 9, 0.45], 'glb/thachsanh': [17, 9, 0.3, 0.58], 'glb/thaycung': [8, 13, 0.42, 0.6], 'glb/thaydo': 't', 'glb/thoren': [20, 8, 0.42, 0.55], 'glb/thusinh': [230, 12, 0.35],
    'glb/tuongngua': [2, 11, 0.45], 'glb/tuongvoi': [2, 9, 0.5], 'glb/vebinh': [2, 8, 0.42], 'glb/vosinh': [6, 8, 0.5, 1.01, 0.25], 'glb/xathu': [2, 8, 0.5]
  };
  function cluster(P, tex, C) {
    const t = C.rc || RC[P.key]; if (t === 't') return null; if (t) return [t[0] / 360, t[1] / 360, t[2] != null ? t[2] : 0.4, t[3] != null ? t[3] : 1.01, t[4] || 0];
    P.rcl = P.rcl || new Map(); if (P.rcl.has(tex)) return P.rcl.get(tex);
    let r = null;
    try {
      const N = 128, cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d'); g.drawImage(tex.image, 0, 0, N, N);
      const d = g.getImageData(0, 0, N, N).data, H = new Float32Array(72);
      for (let i = 0; i < d.length; i += 4) {
        const R = d[i] / 255, G = d[i + 1] / 255, B = d[i + 2] / 255, mx = Math.max(R, G, B), mn = Math.min(R, G, B), v = mx, sat = mx > 0 ? (mx - mn) / mx : 0;
        if (sat < 0.45 || v < 0.12) continue;
        let hu = mx === mn ? 0 : mx === R ? ((G - B) / (mx - mn)) / 6 : mx === G ? (2 + (B - R) / (mx - mn)) / 6 : (4 + (R - G) / (mx - mn)) / 6; if (hu < 0) hu += 1;
        if (v > 0.5 && sat < 0.58 && Math.abs(hu - 0.07) < 0.05) continue;   // da
        H[Math.floor(hu * 72) % 72] += sat * Math.min(1, v * 2);
      }
      const S = H.map((_, i) => H[(i + 71) % 72] + 2 * H[i] + H[(i + 1) % 72]); let pk = 0; for (let i = 1; i < 72; i++) if (S[i] > S[pk]) pk = i;
      let a = 0, b = 0; while (a < 3 && S[(pk - a - 1 + 72) % 72] > S[pk] * 0.35) a++; while (b < 3 && S[(pk + b + 1) % 72] > S[pk] * 0.35) b++;
      const lo = (pk - a) / 72, hi = (pk + b + 1) / 72; r = [((lo + hi) / 2) % 1, (hi - lo) / 2, 0.42, 1.01, 0];
    } catch (e) { r = null; }
    P.rcl.set(tex, r); return r;
  }
  const BLACK = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1, THREE.RGBAFormat); BLACK.needsUpdate = true;
  const RC_MAP = `
#ifdef USE_MAP
  vec4 texelColor = texture2D( map, vUv );
  texelColor = mapTexelToLinear( texelColor );
  texelColor.rgb = hkRecolor( texelColor.rgb, vUv );
  diffuseColor *= texelColor;
#endif
`;
  function recolor(mat, v, mask, cl) {
    const m = mat.clone();
    const P = new THREE.Vector4(v.hue / 360, v.sat, v.val, 0), Tn = new THREE.Vector4(v.tint ? (v.tint[0] / 360) % 1 : 0, v.tint ? v.tint[1] : 0, v.band ? (v.band[0] / 360) % 1 : 0, v.band ? v.band[1] / 360 : 1);
    const on = cl && !v.band;   // mã 'b' (chọn dải sắc) thì dùng dải đó thay cụm màu chính
    const Cl = new THREE.Vector4(on ? cl[0] : 0, on ? cl[1] : 0.5, on ? 1 : 0, on ? cl[2] : 0), Dl = new THREE.Vector4(on ? cl[3] : 1.01, on ? 0.4 : 1, on ? 1 : 0, on ? cl[4] : 0);
    m.onBeforeCompile = sh => {
      sh.uniforms.hkMask = { value: mask }; sh.uniforms.hkP = { value: P }; sh.uniforms.hkT = { value: Tn }; sh.uniforms.hkC = { value: Cl }; sh.uniforms.hkD = { value: Dl };
      sh.fragmentShader = sh.fragmentShader.replace('void main() {', RC_PARS + 'void main() {').replace('#include <map_fragment>', RC_MAP);
    };
    m.customProgramCacheKey = () => 'hkrc4'; return m;
  }

  // dựng một bản sao (cây nút riêng, lưới + chất liệu dùng chung)
  function build(P) {
    const J = P.J, N = J.nodes || [], obj = N.map((nd, i) => {
      const o = P.joint.has(i) ? new THREE.Bone() : new THREE.Group(); o.name = 'g' + i; o.userData.name = nd.name || '';
      if (nd.matrix) new THREE.Matrix4().fromArray(nd.matrix).decompose(o.position, o.quaternion, o.scale);
      else { if (nd.translation) o.position.fromArray(nd.translation); if (nd.rotation) o.quaternion.fromArray(nd.rotation); if (nd.scale) o.scale.fromArray(nd.scale); }
      return o;
    });
    N.forEach((nd, i) => (nd.children || []).forEach(c => obj[i].add(obj[c])));
    const scene = new THREE.Group(); for (const r of P.roots) scene.add(obj[r]);
    const meshes = [], skinned = [];
    N.forEach((nd, i) => {
      if (nd.mesh == null) return;
      for (const pr of P.geos[nd.mesh]) {
        if (!pr) continue;
        const sk = pr.skinned && nd.skin != null, m = sk ? new THREE.SkinnedMesh(pr.g, P.matOf(pr.mat, true, pr.vc)) : new THREE.Mesh(pr.g, P.matOf(pr.mat, false, pr.vc));
        m.castShadow = true; m.frustumCulled = false; obj[i].add(m); meshes.push(m); if (sk) skinned.push([m, nd.skin]);
      }
    });
    scene.updateMatrixWorld(true);
    for (const [m, si] of skinned) { const s = J.skins[si]; m.bind(new THREE.Skeleton(s.joints.map(j => obj[j]), P.ibm[si].map(x => x.clone())), m.matrixWorld); }
    return { scene, meshes };
  }

  // đoán động tác theo tên
  const GUESS = { idle: /idle|stand|breath|wait|rest|站立/i, walk: /walk|行走/i, move: /walk|行走/i, run: /run|跑/i, talk: /talk|speak|greet|wave|chat/i, hit: /hit|hurt|damage|被击/i, die: /die|death|dead/i, atk: /attack|slash|punch|kick/i };

  // bề rộng chỗ chân chạm đất: các đỉnh thấp hơn 8% chiều cao
  function footprint(obj, y0, hh) {
    obj.updateMatrixWorld(true); const v = new THREE.Vector3(); let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    obj.traverse(o => { const p = o.geometry && o.geometry.attributes.position; if (!p) return;
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); if (v.y > y0 + hh * 0.08) continue; x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); z0 = Math.min(z0, v.z); z1 = Math.max(z1, v.z); } });
    return isFinite(x0) ? { w: x1 - x0, d: z1 - z0, cx: (x0 + x1) / 2, cz: (z0 + z1) / 2 } : { w: 0, d: 0, cx: 0, cz: 0 };
  }
  const BLOB_M = {};
  // bóng mờ tính ngay trong shader (không cần ảnh); vẽ ở lượt trong suốt sau mặt đất (renderOrder 2), trước hiệu ứng chiêu (3+)
  function blobMat(a) {
    if (BLOB_M[a]) return BLOB_M[a];
    return BLOB_M[a] = new THREE.ShaderMaterial({
      uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uCol: { value: new THREE.Color(0x1a140c) }, uA: { value: a } }]),
      vertexShader: 'varying vec2 vUv;\n#include <fog_pars_vertex>\nvoid main() { vUv = uv; vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
      fragmentShader: 'uniform vec3 uCol; uniform float uA; varying vec2 vUv;\n#include <fog_pars_fragment>\nvoid main() { float r = length(vUv * 2.0 - 1.0); float k = 1.0 - smoothstep(0.2, 1.0, r); gl_FragColor = vec4(uCol, uA * k * (0.55 + 0.45 * k));\n#include <fog_fragment>\n}',
      fog: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4
    });
  }

  // bản 12 (Thăng Long): BƯỚC CHÂN GIẢ cho mẫu không có động tác (mẫu Tripo đứng yên) khi được cho đi (play 'walk' / 'move' / 'run').
  // Shader đỉnh: phần dưới hông (chân, vạt áo) xoay quanh trục ngang qua hông, nửa trái / phải ngược pha (giữa thân chuyển mượt nên
  // váy, áo dài đánh như vạt áo); thân trên vặn nhẹ ngược chiều chân. Toạ độ tính trong khung fitG (chân y = 0, cao hh), hướng mặt
  // theo cfg rot. Mỗi người đi có chất liệu riêng (đồng bộ chương trình shader), mẫu có xương / động tác thật thì không dùng.
  //   cfg: legs: false — tắt; hip — độ cao hông theo phần chiều cao (mặc định 0,47); stride — biên độ (rad, mặc định 0,36)
  const WALK_PARS = 'uniform mat4 hkWR, hkWI; uniform vec4 hkWA, hkWB;\n';
  const WALK_GL = [
    'if (hkWB.x > 0.001) {',
    '  vec4 hq = hkWR * vec4(transformed, 1.0); float HH = hkWB.w, hy = hkWB.z * HH;',
    '  vec2 hF = hkWA.xy, hL = hkWA.zw; float lat = dot(hq.xz, hL), fw = dot(hq.xz, hF), dy = hq.y - hy, sp = sin(hkWB.y);',
    '  float wl = 1.0 - smoothstep(-0.13 * HH, 0.03 * HH, dy);',
    '  float ang = hkWB.x * sp * clamp(lat / (0.075 * HH), -1.0, 1.0) * wl, c = cos(ang), s = sin(ang);',
    '  float fw2 = fw * c - dy * s, dy2 = fw * s + dy * c;',
    '  float tw = -hkWB.x * 0.2 * sp * smoothstep(0.0, 0.3 * HH, dy), ct = cos(tw), st = sin(tw);',
    '  hq.xz = hL * (lat * ct - fw2 * st) + hF * (lat * st + fw2 * ct); hq.y = hy + dy2;',
    '  transformed = (hkWI * hq).xyz;',
    '}'].join('\n');
  function walkMat(src, U) {
    const m = src.clone(), ob = src.onBeforeCompile, base = THREE.Material.prototype.onBeforeCompile, ck = src.customProgramCacheKey !== THREE.Material.prototype.customProgramCacheKey ? src.customProgramCacheKey.call(src) : '';
    m.onBeforeCompile = (sh, r) => {
      if (ob && ob !== base) ob.call(m, sh, r);
      Object.assign(sh.uniforms, U);
      sh.vertexShader = WALK_PARS + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + WALK_GL);
    };
    m.customProgramCacheKey = () => ck + '|hkwalk1'; m.userData = Object.assign({}, src.userData); return m;
  }

  class GLBActor {
    constructor(P, o) {
      o = o || {}; this.opt = o; this.P = P; this.d = { key: P.key }; this.meta = { anims: [] }; this.names = {}; this.wpn = []; this.W = [];
      const key = o.key || P.key; this.key = key;
      const C = this.C = Object.assign({ h: 180, rot: 0, light: 1, neck: 0.8 }, GLB.cfg[P.key] || {}, key !== P.key ? GLB.cfg[key] || {} : {}, o.glb || {});
      const I = build(P);
      this.model = I.scene; this.mesh = I.meshes[0] || new THREE.Mesh(); this.meshes = I.meshes;
      this.fitG = new THREE.Group(); this.fitG.add(this.model);
      this.pivot = new THREE.Group(); this.pivot.add(this.fitG);
      this.root = new THREE.Group(); this.root.add(this.pivot);
      // đưa về chiều cao C.h, chân chạm đất, tâm ở gốc (tính một lần cho mỗi tệp)
      if (!P.fit) { const b = new THREE.Box3().setFromObject(this.model), hh = Math.max(1e-6, b.max.y - b.min.y); P.fit = { hh, cx: (b.min.x + b.max.x) / 2, cz: (b.min.z + b.max.z) / 2, y0: b.min.y, foot: footprint(this.model, b.min.y, hh) }; }
      const s = C.h / P.fit.hh; this.s = s; this.fitG.scale.setScalar(s); this.model.position.set(-P.fit.cx, -P.fit.y0, -P.fit.cz);
      // bóng tròn mờ dưới chân (luôn có, kể cả khi tắt bóng đổ / ngoài vùng bóng của nắng) cho NPC khỏi trông lơ lửng
      if (C.blob !== false) {
        const f = P.fit.foot, rx = Math.max(C.h * 0.34, f.w * s * 0.95), rz = Math.max(C.h * 0.29, f.d * s * 0.95), m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), blobMat(C.blobA != null ? C.blobA : 0.75));
        m.rotation.x = -Math.PI / 2; m.scale.set(rx * 2, rz * 2, 1); m.position.set((f.cx - P.fit.cx) * s, 2.5, (f.cz - P.fit.cz) * s); m.renderOrder = 2; m.frustumCulled = false; this.pivot.add(m); this.blob = m;
      }
      this.height = C.h;
      // độ sáng chung của tệp × riêng của NPC, và biến thể màu áo — chất liệu dùng chung giữa các bản sao cùng khoá
      const lt = C.light * (GLB.light[P.key] || 1); let vr = parseVar(key);
      if (vr && vr.hue && !vr.tint && (C.rc || RC[P.key]) === 't') vr = Object.assign({}, vr, { tint: [vr.hue, 0.75], hue: 0 });   // áo chính đen / xám: nhuộm thay vì xoay sắc
      if (lt !== 1 || vr) {
        P.vm = P.vm || {}; const vk = key + '|' + lt + '|' + C.neck, cache = P.vm[vk] || (P.vm[vk] = new Map());
        for (const m of I.meshes) {
          let nm = cache.get(m.material);
          if (!nm) { nm = vr && m.material.map && !m.material.userData.hkHead ? recolor(m.material, vr, P.hasHead ? BLACK : headMask(P, C.neck), cluster(P, m.material.map, C)) : m.material.clone(); nm.color.multiplyScalar(lt); cache.set(m.material, nm); }
          m.material = nm;
        }
      }
      this.mixer = P.clips.length ? new THREE.AnimationMixer(this.model) : null; this.act = null;
      this.yaw = 0; this.wantYaw = 0; this.rate = 1; this.cur = null; this.t = Math.random() * 5000; this.swing = 0;
      this.play('idle', true);
    }
    clip(n) {
      const C = this.C, L = this.P.clips; if (!L.length) return null;
      const want = C.anims && C.anims[n]; if (want) { const c = L.find(c => c.name === want); if (c) return c; }
      { const c = L.find(c => c.name === n); if (c) return c; }   // động tác riêng theo đúng tên (Lạc Nhi: wave, spin, cheer, think…)
      const re = GUESS[n]; if (re) { const c = L.find(c => re.test(c.name)); if (c) return c; }
      if (n === 'run') return this.clip('walk');
      if (n === 'idle') return L[0];
      return null;
    }
    has(n) { return n === 'idle' || !!this.clip(n); }
    dur(n) { const c = this.clip(n); return c ? c.duration * 1000 : 500; }
    play(n, loop, done, rate) {
      if (this.cur && this.cur.name === n && loop && this.cur.loop) return;
      const c = this.clip(n) || this.clip('idle');
      this.cur = { name: n, k: c ? c.name : n, loop: !!loop, done, fired: false, hold: n === 'die', t: 0, d: c ? c.duration * 1000 : 600 }; this.rate = rate || 1;
      if (!this.mixer || !c) return;
      const a = this.mixer.clipAction(c); a.reset(); a.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, Infinity); a.clampWhenFinished = !loop;
      if (this.act && this.act !== a) { a.play(); this.act.crossFadeTo(a, 0.22, false); } else a.play();
      this.act = a;
    }
    face(th) { this.wantYaw = th + Math.PI; }
    get yawGame() { return this.yaw - Math.PI; }
    update(dt, cheap) {
      let d = this.wantYaw - this.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); this.yaw += d * Math.min(1, dt / 120);
      this.pivot.rotation.y = this.yaw - Math.PI + this.C.rot;   // glTF nhìn về +Z, VLTK2 nhìn về −Z
      const c = this.cur; this.t += dt;
      if (c) { c.t += dt * (this.rate || 1); if (!c.loop && !c.fired && c.t >= c.d) { c.fired = true; const f = c.done; if (!c.hold) this.play('idle', true); if (f) f(); } }
      if (cheap) return;
      if (this.mixer && this.act) this.mixer.update(dt / 1000 * (this.rate || 1));
      else {   // không có động tác: thở + lắc nhẹ; đi thì nhún
        const k = this.t * 0.0021, walk = c && (c.name === 'walk' || c.name === 'run' || c.name === 'move');
        this.fitG.scale.set(this.s, this.s * (1 + 0.012 * Math.sin(k)), this.s);
        const W = (walk || this.wk) && this.C.legs !== false ? this.walkInit() : null;
        if (W) {   // bước chân giả: biên độ vào / ra mềm, nhịp theo tốc đi (walkSp, đv/ms) và cỡ người
          const B = W.B.value, amp = walk ? this.C.stride || 0.36 : 0; B.x += (amp - B.x) * Math.min(1, dt / 160);
          if (B.x < 0.004 && !walk) B.x = 0;
          B.y += dt * (this.walkSp || 0.09) * 6.2832 / (4 * this.P.fit.hh * this.s * (this.C.hip || 0.47) * Math.sin(this.C.stride || 0.36)) * (walk ? 1 : 0.5);
          const sp = Math.sin(B.y), on = B.x / (this.C.stride || 0.36);
          this.fitG.rotation.z = 0.022 * sp * on + 0.012 * Math.sin(k * 0.5) * (1 - on);
          this.fitG.position.y = (1 - Math.abs(sp)) * this.C.h * 0.016 * on;
        } else {
          this.fitG.rotation.z = walk ? 0.03 * Math.sin(this.t * 0.012) : 0.012 * Math.sin(k * 0.5);
          this.fitG.position.y = walk ? Math.abs(Math.sin(this.t * 0.012)) * this.C.h * 0.025 : 0;
        }
      }
    }
    walkInit() {
      if (this.wk !== undefined) return this.wk;
      this.wk = null; if (this.P.clips.length || !this.meshes || !this.meshes.length) return null;
      const rot = this.C.rot || 0, A = { value: new THREE.Vector4(-Math.sin(rot), Math.cos(rot), Math.cos(rot), Math.sin(rot)) }, B = { value: new THREE.Vector4(0, 0, this.C.hip || 0.47, this.P.fit.hh) };
      const p0 = this.pivot.rotation.y, z0 = this.fitG.rotation.z, y0 = this.fitG.position.y; this.pivot.rotation.y = 0; this.fitG.rotation.z = 0; this.fitG.position.y = 0;
      this.root.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(this.fitG.matrixWorld).invert();
      for (const m of this.meshes) { if (m.isSkinnedMesh) continue;
        const R = new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld);
        m.material = walkMat(m.material, { hkWR: { value: R }, hkWI: { value: R.clone().invert() }, hkWA: A, hkWB: B }); }
      this.pivot.rotation.y = p0; this.fitG.rotation.z = z0; this.fitG.position.y = y0;
      return this.wk = { A, B };
    }
    tip() { return null; }
    base() { return null; }
    setFlag() {}
    remove() { if (this.root.parent) this.root.parent.remove(this.root); }
  }
  GLB.Actor = GLBActor;
  GLB.actor = async (key, o) => new GLBActor(await GLB.load(key), Object.assign({}, o, { key }));

  // VL.actor nhận luôn mô hình .glb (body: 'glb/<tên>')
  if (VL && VL.actor && !VL._glb) {
    const base = VL.actor; VL._glb = true;
    VL.actor = function (body, route, o) { return isGlb(body) ? GLB.actor(body, o) : base.apply(this, arguments); };
  }
  // tải trước (M.preload của bản đồ) nhận luôn 'glb/<tên>'; lỗi tải không chặn màn tải
  if (VL && VL.loadModel && !VL._glbL) {
    const bl = VL.loadModel; VL._glbL = true;
    VL.loadModel = function (k) { return isGlb(k) ? GLB.load(k).catch(e => { console.warn(e); return null; }) : bl.apply(this, arguments); };
  }
})(window.HK);
