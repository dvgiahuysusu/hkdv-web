/* =====================================================================
   vl2.js — LỚP TÀI NGUYÊN VÕ LÂM 2 (chỉ dùng cho bản chơi riêng)
   Chuyển nguyên từ bản Bắc Tuyền Châu:
     • mô hình có xương (.json + .b64.txt + .png), gói động tác lưu phái (ani/r<id>.wasm), vũ khí
     • trình phát hiệu ứng .3e (billboard SPR + mesh, keyframe vị trí/xoay/màu/tỉ lệ)
     • cây cỏ 3D cắt từ ảnh VLTK2 (btc/veg3d.json)
   VLActor có cùng giao diện với HK.Humanoid nên game không phải đổi gì.
   ===================================================================== */
(function (HK) {
  'use strict';
  const VL = HK.VL = { base: 'assets/', models: {}, packs: {}, fx: {}, tex: {}, S: 1, ready: false };
  const txl = new THREE.TextureLoader();
  // ---- ảnh cảnh vật nhỏ gom chung tấm assets/spr/chung<i>.webp (bớt số tệp): khi cần thì cắt ra canvas, gán vào kho y như tệp riêng spr/<khoá>.webp ----
  const CHUNG = {"nt_congdong":[0,0,0,373,405],"dinh_nho_2":[0,375,0,420,395],"nt_thapcanh":[0,797,0,342,394],"dua2":[0,1141,0,262,380],"dinh_nho_4":[0,1405,0,316,362],"nt_cong":[0,1723,0,285,353],"lau_nuoc":[0,0,407,170,351],"nt_dan1":[0,172,407,407,341],"dinh_nho_3":[0,581,407,272,339],"dua1":[0,855,407,232,323],"nt_dan2":[0,1089,407,388,321],"gia_chu":[0,1479,407,414,319],"tre3":[0,0,760,220,316],"tre1":[0,222,760,140,314],"tuong_gach_1":[0,364,760,389,308],"sw_cau":[0,755,760,191,303],"dinh_nho_1":[0,948,760,420,301],"chuoi1":[0,1370,760,212,301],"gian_bau":[0,1584,760,310,300],"trong_dong":[0,0,1078,304,299],"chuoi2":[0,306,1078,239,296],"totem1":[0,547,1078,229,296],"mai_tranh":[0,778,1078,335,295],"thuyen_mai":[0,1115,1078,525,294],"leu_go":[0,1642,1078,344,294],"sap_qua":[0,0,1379,367,288],"gieng_co":[0,369,1379,216,280],"cong_ben":[0,587,1379,232,279],"trong_cai":[0,821,1379,189,278],"cho_sap":[0,1012,1379,242,276],"tru_bieu":[0,1256,1379,183,272],"sw_chuoi2":[0,1441,1379,274,271],"san_ds_lon":[0,0,1669,525,268],"bui1":[0,527,1669,242,268],"rua_vang":[0,771,1669,359,263],"tre4":[0,1132,1669,330,255],"day_phoi":[0,1464,1669,316,254],"den_tranh":[0,1782,1669,152,253],"nt_loren":[1,0,0,334,252],"leu_tranh":[1,336,0,316,251],"chong_rom":[1,654,0,243,247],"hoagiay":[1,899,0,261,243],"den_long":[1,1162,0,144,241],"khung_cui":[1,1308,0,240,240],"hoahong":[1,1550,0,251,236],"cay_neu":[0,1936,1669,94,233],"kho_lua":[1,0,254,267,226],"tuong_gach_3":[1,269,254,353,223],"sw_chuoi":[1,624,254,233,221],"hac_dong":[1,859,254,192,218],"co":[1,1053,254,181,215],"cho_lan":[1,1236,254,219,213],"dc_covang":[1,1457,254,211,211],"cho_co":[1,1670,254,110,209],"gia_vk":[1,1782,254,134,208],"thuyen_chai":[1,0,482,270,207],"totem2":[1,272,482,134,205],"sw_cay4":[1,408,482,154,201],"voi_da":[1,564,482,150,199],"dc_coxanh":[1,716,482,211,198],"dc_thamco":[1,929,482,213,193],"cau_go":[1,1144,482,305,189],"dc_cothua":[1,1451,482,250,187],"dc_ven":[1,1703,482,250,187],"dc_datda":[1,0,691,220,186],"ga_da":[1,222,691,125,186],"dong_rom":[1,349,691,190,185],"tre2":[1,541,691,180,185],"den_da2":[1,723,691,136,185],"dc_xam":[1,861,691,333,184],"luoi_ca":[1,1196,691,333,180],"leu_chua":[1,1531,691,241,179],"dc_covl":[1,1774,691,171,179],"dc_ulo":[1,0,879,308,176],"dc_bun":[1,310,879,237,174],"dc_dat":[1,549,879,273,173],"dc_nau":[1,824,879,170,172],"den_da":[1,996,879,88,171],"dc_co":[1,1086,879,276,169],"cho_den":[1,1364,879,128,169],"bep_lua":[1,1494,879,139,162],"bui3":[1,1635,879,157,160],"lau2":[1,1794,879,118,160],"thamco":[1,0,1057,214,158],"bui_hoatrang":[1,216,1057,195,157],"bia_tap":[1,413,1057,98,157],"dc_ugo":[1,513,1057,262,155],"bu_nhin":[1,777,1057,122,155],"ban_do":[1,901,1057,185,154],"rao_tre":[1,1088,1057,124,152],"xe_lua":[1,1214,1057,240,150],"gieng_da":[1,1456,1057,180,148],"xe_day":[1,1638,1057,191,143],"cho_chum":[1,1831,1057,136,141],"bui4":[1,0,1217,124,141],"rao_van":[1,126,1217,167,140],"kinnara":[1,295,1217,122,140],"phoi_thuoc":[1,419,1217,232,139],"van_go":[1,653,1217,321,138],"co1":[1,976,1217,213,135],"dc_coxam2":[1,1191,1217,182,133],"sen":[1,1375,1217,130,133],"hinh_nom":[1,1507,1217,371,132],"coc_go":[1,0,1360,240,132],"dc_dak":[1,242,1360,184,130],"sw_duongxi":[1,428,1360,152,130],"beo":[1,582,1360,211,129],"sw_chuoinho":[1,795,1360,198,128],"dc_covx":[1,995,1360,150,128],"rao_coc":[1,1147,1360,217,126],"rao_go":[1,1366,1360,134,126],"xe_cut_kit":[1,1502,1360,97,124],"lau1":[1,1601,1360,100,123],"dc_coxam":[1,1703,1360,181,122],"dc_ruong":[1,0,1494,166,121],"dc_coluc":[1,168,1494,200,118],"co2":[1,370,1494,154,118],"dc_bun2":[1,526,1494,182,113],"vo_ruou":[1,710,1494,109,113],"thung_thoc":[1,821,1494,141,112],"goc_cay":[1,964,1494,156,111],"ro_tre":[1,1122,1494,378,110],"ngo":[1,1502,1494,110,110],"sw_hoa":[0,0,1939,182,106],"dc_la":[0,184,1939,122,106],"da_reu":[0,308,1939,190,105],"chum_nuoc":[0,500,1939,140,105],"dc_colow":[0,642,1939,116,105],"cui":[0,760,1939,203,104],"dc_datvang":[0,965,1939,121,104],"reu_dan":[0,1088,1939,171,103],"rom_phoi":[0,1261,1939,233,101],"dc_soi2":[0,1496,1939,169,99],"dc_soi":[0,1667,1939,121,97],"dc_cosong":[0,1790,1939,115,97],"xo_nuoc":[0,1907,1939,113,94],"bui2":[1,1614,1494,118,93],"dc_dam":[1,1734,1494,201,92],"thung_chai":[1,0,1617,176,89],"bui5":[1,178,1617,80,89],"da_giat":[1,260,1617,168,87],"dc_dasoi":[1,430,1617,124,86],"hoatrang":[1,556,1617,97,86],"lat_da":[1,655,1617,165,85],"dc_coda2":[1,822,1617,113,85],"dc_re":[1,937,1617,134,84],"dc_coda":[1,1073,1617,100,77],"hoacuc":[1,1175,1617,84,69],"co3":[1,1261,1617,81,68],"bolua":[1,1344,1617,154,62],"sung":[1,1500,1617,64,62],"cai":[1,1566,1617,134,52],"co4":[1,1702,1617,71,52],"da_nuoc":[1,1775,1617,89,49],"da_suoi":[1,1866,1617,93,42]}, chPg = [];
  const chPage = i => chPg[i] || (chPg[i] = new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => { console.warn('Không tải được spr/chung' + i + '.webp'); res(null); }; im.src = VL.base + 'spr/chung' + i + '.webp'; }));
  const chKey = path => { const m = /^spr\/([^/]+)\.webp$/.exec(path); return m && CHUNG[m[1]] ? m[1] : null; };
  const chTex = (path, k, lin) => { const [p, x, y, w, h] = CHUNG[k], t = new THREE.Texture(); if (!lin) t.encoding = THREE.sRGBEncoding; VL.tex[path] = t;
    t.ready = chPage(p).then(im => { if (im) { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(im, x, y, w, h, 0, 0, w, h); t.image = c; t.needsUpdate = true; } return t; }); return t; };
  VL.T = (path, lin) => { if (VL.tex[path]) return VL.tex[path]; const k = chKey(path); if (k) return chTex(path, k, lin); const t = txl.load(VL.base + path); if (!lin) t.encoding = THREE.sRGBEncoding; return VL.tex[path] = t; };
  const getText = p => fetch(VL.base + p).then(r => { if (!r.ok) throw new Error('Không tải được ' + p + ' (' + r.status + ')'); return r.text(); });
  const getJSON = p => getText(p).then(JSON.parse);
  const texReady = path => new Promise(res => { if (VL.tex[path] && VL.tex[path].image) return res(VL.tex[path]); if (VL.tex[path] && VL.tex[path].ready) return VL.tex[path].ready.then(res); const ck = chKey(path); if (ck) return chTex(path, ck).ready.then(res); const t = txl.load(VL.base + path, () => res(t), undefined, () => res(t)); t.encoding = THREE.sRGBEncoding; VL.tex[path] = t; });

  VL.texReady = texReady;
  // ---------------- mô hình có xương ----------------
  VL.loadModel = function (key) {
    if (VL.models[key]) return VL.models[key];
    return VL.models[key] = Promise.all([getJSON(key + '.json'), getText(key + '.b64.txt'), texReady(key + '.png')]).then(([meta, b64, tex]) => {
      const buf = Uint8Array.from(atob(b64.trim()), c => c.charCodeAt(0)).buffer;
      const f32 = new Float32Array(buf, 0, meta.f32), u16 = new Uint16Array(buf, meta.f32 * 4, meta.u16);
      const nv = meta.nv, nb = meta.nb; let o = 0; const take = n => f32.subarray(o, o += n);
      const pos = take(nv * 3), nrm = take(nv * 3), uv = take(nv * 2), sw = take(nv * 4), inv = take(nb * 16);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
      geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(u16.slice(0, nv * 4), 4)); geo.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
      geo.setIndex(new THREE.BufferAttribute(u16.slice(nv * 4), 1)); geo.computeBoundingBox();
      tex.flipY = false; tex.needsUpdate = true;
      const matl = new THREE.MeshLambertMaterial({ map: tex, skinning: true, alphaTest: 0.35, side: THREE.DoubleSide });
      const h = meta.height || (geo.boundingBox.max.y - geo.boundingBox.min.y);
      return { key, meta, f32, nb, geo, matl, h, inv: Array.from({ length: nb }, (_, i) => new THREE.Matrix4().fromArray(inv, i * 16)) };
    });
  };

  // ---------------- gói động tác lưu phái (float16 nén) ----------------
  function h16(u) { const e = (u >> 10) & 31, f = u & 1023, s = u >> 15 ? -1 : 1; return e === 0 ? s * f * 5.960464477539063e-8 : e === 31 ? (f ? NaN : s * Infinity) : s * (1 + f / 1024) * Math.pow(2, e - 15); }
  VL.loadPack = function (route, body) {
    const k = route + '_' + body; if (VL.packs[k]) return VL.packs[k];
    // bản tối ưu: mỗi gói chứa 4 thân, nhân vật chỉ cần 1 → tải từng khúc (HTTP Range) cho nhẹ 3/4; máy chủ không hỗ trợ thì tải cả tệp như cũ
    const url = VL.base + 'ani/r' + route + '.wasm';
    const rng = (a, b) => fetch(url, { headers: { Range: 'bytes=' + a + '-' + (b - 1) } }).then(r => { if (!r.ok) throw new Error('Không tải được động tác r' + route); return r.status === 206 ? r.arrayBuffer().then(x => ({ part: x })) : r.arrayBuffer().then(x => ({ full: x })); });
    const getPack = async () => {
      if (VL.rangeOff) { const r = await fetch(url); if (!r.ok) throw new Error('Không tải được động tác r' + route); return { full: await r.arrayBuffer() }; }
      const h = await rng(0, 32768); if (h.full) { VL.rangeOff = true; return h; }
      const n = new DataView(h.part).getUint32(0, true); let hb = h.part;
      if (4 + n > hb.byteLength) { const m = await rng(0, 4 + n); if (m.full) return m; hb = m.part; }
      const meta = JSON.parse(new TextDecoder().decode(new Uint8Array(hb, 4, n))), base = 4 + n, B = meta.bodies[body];
      if (!B || !B.anims.length) return { meta, data: null };
      const d = await rng(base + B.a, base + B.b); if (d.full) return d;
      if (d.part.byteLength !== B.b - B.a) { VL.rangeOff = true; const r = await fetch(url); return { full: await r.arrayBuffer() }; }
      return { meta, data: d.part, B };
    };
    return VL.packs[k] = getPack().then(G => {
      let meta, B, data;
      if (G.full) { const full = G.full, n = new DataView(full).getUint32(0, true); meta = JSON.parse(new TextDecoder().decode(new Uint8Array(full, 4, n))); const base = 4 + n; B = meta.bodies[body]; if (!B || !B.anims.length) return null; data = full.slice(base + B.a, base + B.b); }
      else { meta = G.meta; B = G.B; data = G.data; if (!data) return null; }
      const out = {};
      for (const a of B.anims) {
        const nb = B.nb, cnt = a.frames * nb, o = a.off - B.a;
        const rot = new Uint16Array(data, o, cnt * 9), tr = new Int16Array(data, o + cnt * 18, cnt * 3), F = new Float32Array(cnt * 16);
        for (let i = 0; i < cnt; i++) { const q = i * 16, r = i * 9, t = i * 3;
          F[q] = h16(rot[r]); F[q + 1] = h16(rot[r + 1]); F[q + 2] = h16(rot[r + 2]); F[q + 4] = h16(rot[r + 3]); F[q + 5] = h16(rot[r + 4]); F[q + 6] = h16(rot[r + 5]);
          F[q + 8] = h16(rot[r + 6]); F[q + 9] = h16(rot[r + 7]); F[q + 10] = h16(rot[r + 8]); F[q + 12] = tr[t] * a.k; F[q + 13] = tr[t + 1] * a.k; F[q + 14] = tr[t + 2] * a.k; F[q + 15] = 1; }
        out[a.name] = { name: a.name, frames: a.frames, interval: a.interval, offset: 0, F };
      }
      return { anims: out, nb: B.nb, wp: B.wp, weap: meta.weap };
    }).catch(e => { console.warn(e); return null; });
  };

  // ---------------- nhân vật / quái VLTK2 ----------------
  // map: tên động tác chung -> tên trong gói VLTK2 (mảng = chọn luân phiên)
  const NAMES = { idle: ['st'], run: ['run'], walk: ['wlk'], move: ['wlk'], hit: ['hit'], die: ['die'], sit: ['sit'], jump: ['run'], atk: ['at0', 'at1'], crit: ['crit'], cast: ['crit'] };
  // ---- quạt giấy: nan tre + mặt giấy vẽ hoa sen / hoa đào (vẽ bằng canvas) ----
  let FAN_G = null, FAN_T = null;
  function fanGeo() {
    if (FAN_G) return FAN_G;
    const n = 14, A = 1.2, R0 = 9, R1 = 52, P = [], U = [], I = [];
    for (let i = 0; i <= n; i++) { const a = -A + 2 * A * i / n, c = Math.cos(a), sn = Math.sin(a), u = i / n;
      P.push(R0 * c, 0, R0 * sn, R1 * c, 0, R1 * sn); U.push(u, 0.02, u, 0.98); }
    for (let i = 0; i < n; i++) { const k = i * 2; I.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); }
    // cán quạt
    const b = P.length / 3; P.push(-10, -1.2, -1.5, R0, -1.2, -1.5, R0, 1.2, 1.5, -10, 1.2, 1.5); U.push(0.5, 0, 0.5, 0.02, 0.52, 0.02, 0.52, 0); I.push(b, b + 1, b + 2, b, b + 2, b + 3);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); g.computeBoundingBox();
    return FAN_G = g;
  }
  function fanTex() {
    if (FAN_T) return FAN_T;
    const W = 512, H = 256, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
    const gr = x.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#5a2a18'); gr.addColorStop(0.18, '#f6d9de'); gr.addColorStop(0.75, '#fbeef0'); gr.addColorStop(0.92, '#e9a3b8'); gr.addColorStop(1, '#7a2c3a');
    x.fillStyle = gr; x.fillRect(0, 0, W, H);
    // nan quạt
    x.strokeStyle = 'rgba(110,60,30,.35)'; x.lineWidth = 2; for (let i = 0; i <= 14; i++) { const u = i / 14 * W; x.beginPath(); x.moveTo(u, 0); x.lineTo(u, H); x.stroke(); }
    // cành đào + hoa
    x.strokeStyle = '#4a2a1a'; x.lineWidth = 5; x.lineCap = 'round'; x.beginPath(); x.moveTo(30, 200); x.bezierCurveTo(140, 150, 230, 170, 330, 110); x.bezierCurveTo(390, 80, 440, 90, 490, 70); x.stroke();
    x.lineWidth = 3; x.beginPath(); x.moveTo(230, 160); x.quadraticCurveTo(260, 200, 300, 205); x.stroke();
    const flower = (cx, cy, r, c) => { x.fillStyle = c; for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; x.beginPath(); x.ellipse(cx + Math.cos(a) * r * 0.6, cy + Math.sin(a) * r * 0.6, r * 0.55, r * 0.38, a, 0, Math.PI * 2); x.fill(); } x.fillStyle = '#f2c14e'; x.beginPath(); x.arc(cx, cy, r * 0.22, 0, Math.PI * 2); x.fill(); };
    [[90, 175, 16], [160, 160, 20], [250, 140, 18], [300, 205, 14], [350, 102, 20], [420, 88, 16], [470, 74, 13], [200, 150, 11]].forEach(([a, b, r], i) => flower(a, b, r, i % 2 ? '#e0607e' : '#f08aa4'));
    // con dấu đỏ
    x.fillStyle = '#b3261c'; x.fillRect(60, 70, 26, 26); flower(73, 83, 8, '#fbeef0');   // ấn hoa (không dùng chữ Hán)
    const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; return FAN_T = t;
  }
  // ======================= BÓNG DƯỚI CHÂN (bản 352, chủ dự án 13/11/2026) =======================
  // Bóng đổ thật (shadow map của nắng) lúc có lúc không trên cùng một bản đồ: tắt khi đồ họa Tự động tụt xuống Thấp (dưới 34 khung/giây),
  // rất nhạt về đêm, tắt hẳn nếu bỏ ô "Bóng đổ". Vì vậy mọi nhân vật / quái / NPC dựng bằng VL.Actor luôn có thêm một bóng tròn mờ dưới chân
  // (như mẫu .glb đã có từ trước): không phụ thuộc mức đồ họa, giờ trong ngày hay vùng bóng của nắng. Tắt riêng một mẫu: { blob: false }.
  const BLOB = { geo: null, mat: {} };
  HK.blobMesh = VL.blobMesh = function (w, d, a) {   // tấm bóng nằm sát đất, rộng w × sâu d
    a = a == null ? 0.78 : a; if (!BLOB.geo) BLOB.geo = new THREE.PlaneGeometry(1, 1);
    const mt = BLOB.mat[a] || (BLOB.mat[a] = new THREE.ShaderMaterial({
      uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uCol: { value: new THREE.Color(0x1a140c) }, uA: { value: a } }]),
      vertexShader: 'varying vec2 vUv;\n#include <fog_pars_vertex>\nvoid main() { vUv = uv; vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
      fragmentShader: 'uniform vec3 uCol; uniform float uA; varying vec2 vUv;\n#include <fog_pars_fragment>\nvoid main() { float r = length(vUv * 2.0 - 1.0); float k = 1.0 - smoothstep(0.2, 1.0, r); gl_FragColor = vec4(uCol, uA * k * (0.55 + 0.45 * k));\n#include <fog_fragment>\n}',
      fog: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));
    const m = new THREE.Mesh(BLOB.geo, mt); m.rotation.x = -Math.PI / 2; m.scale.set(w, d, 1); m.position.y = 2.5; m.renderOrder = 2; m.frustumCulled = false; return m;
  };
  // vùng chân chạm đất của mẫu (các đỉnh thấp hơn 15% chiều cao), tính một lần cho mỗi bộ dữ liệu
  function footOf(d) {
    if (d.foot) return d.foot; const p = d.geo.attributes.position, n = p.count; let y0 = Infinity, y1 = -Infinity;
    for (let i = 0; i < n; i++) { const y = p.getY(i); if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const lim = y0 + (y1 - y0) * 0.15; let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (let i = 0; i < n; i++) { if (p.getY(i) > lim) continue; const x = p.getX(i), z = p.getZ(i); if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; }
    if (!(x1 >= x0)) { x0 = x1 = z0 = z1 = 0; }
    return d.foot = { w: (x1 - x0) / 2, d: (z1 - z0) / 2, cx: (x0 + x1) / 2, cz: (z0 + z1) / 2 };
  }
  class VLActor {
    constructor(d, o) {
      o = o || {}; this.d = d; this.opt = o; this.nb = d.nb; this.f32 = d.f32; this.meta = d.meta; this.extra = null; this.wpn = []; this.W = [];
      this.mesh = new THREE.SkinnedMesh(d.geo, d.matl); this.mesh.frustumCulled = false; this.mesh.castShadow = true;
      this.bones = []; for (let i = 0; i < d.nb; i++) { const b = new THREE.Bone(); b.matrixAutoUpdate = false; this.mesh.add(b); this.bones.push(b); }
      const invs = d.inv.map(m => m.clone());
      // bản 339: hai xương xoắn cẳng tay ảo (51, 52) — bằng xương cẳng tay cộng góc xoắn của bàn tay quanh trục cẳng tay; da cẳng tay của các bộ mới trộn dần sang xương này
      const AR = VL.ARMS[d.key]; this.tw = null;
      if (AR && d.nb === 51) this.tw = AR.map(([up, fo, hd]) => {
        const b = new THREE.Bone(); b.matrixAutoUpdate = false; this.mesh.add(b); this.bones.push(b); invs.push(d.inv[fo].clone());
        const bind = d.inv[fo].clone().invert(), e = new THREE.Vector3().setFromMatrixPosition(bind), w = new THREE.Vector3().setFromMatrixPosition(d.inv[hd].clone().invert());
        b.matrix.copy(bind); return { up, fo, hd, i: this.bones.length - 1, bind, e, ax: w.sub(e).normalize(), th: 0, an: null, t0: 0 };
      });
      this.mesh.bind(new THREE.Skeleton(this.bones, invs), new THREE.Matrix4());
      this.root = new THREE.Group(); this.root.add(this.mesh);
      const sc = o.scale || VL.S; this.mesh.scale.setScalar(sc); this.height = d.h * sc;
      if (o.blob !== false) { const f = footOf(d), H = this.height, cl = (v, a, b) => Math.max(a, Math.min(b, v));
        this._bs = [cl(f.w * sc * 0.95, H * 0.3, H * 1.1) * 2, cl(f.d * sc * 0.95, H * 0.25, H * 1.1) * 2]; this._bc = [f.cx * sc, f.cz * sc];
        this.blob = VL.blobMesh(this._bs[0], this._bs[1]); this.root.add(this.blob); }
      this.names = Object.assign({}, NAMES, o.names || {}); this.swing = 0;
      this.yaw = 0; this.wantYaw = 0; this.rate = 1; this.cur = null;
      if (o.pack) this.dress(o.pack);
      this.play('idle', true);
    }
    // gắn gói động tác + vũ khí của lưu phái
    dress(P) {
      if (!P || P.nb !== this.nb) return; this.extra = P.anims;
      this.wpn.forEach(w => this.mesh.remove(w.o)); this.wpn = []; this.W = [];
      const wt = VL.T('ani/weap.webp'); wt.flipY = false;
      if (this.opt.weapon === 'fan' && P.wp.length) {   // quạt (Bách Thảo) thay cho kiếm của gói động tác
        const w = P.wp[0], g = fanGeo(), ob = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: fanTex(), side: THREE.DoubleSide, alphaTest: 0.3 }));
        ob.matrixAutoUpdate = false; ob.castShadow = true; ob.frustumCulled = false; this.mesh.add(ob);
        this.wpn.push({ o: ob, b: w.bone, S: new THREE.Matrix4().fromArray(w.Sm) });
        this.W.push({ g: ob, tip: new THREE.Vector3(50, 0, 0), base: new THREE.Vector3(18, 0, 0) });
        this.cur = null; this.play('idle', true); return;
      }
      for (const w of P.wp) {
        const G = P.weap[w.w]; if (!G) continue;
        if (!G.geo) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(G.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(G.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(G.uv, 2)); g.setIndex(G.f); g.computeBoundingBox(); G.geo = g; }
        const ob = new THREE.Mesh(G.geo, new THREE.MeshLambertMaterial({ map: wt, side: THREE.DoubleSide, alphaTest: 0.3 }));
        ob.matrixAutoUpdate = false; ob.castShadow = true; ob.frustumCulled = false; this.mesh.add(ob);
        this.wpn.push({ o: ob, b: w.bone, S: new THREE.Matrix4().fromArray(w.Sm) });
        const bb = G.geo.boundingBox; this.W.push({ g: ob, tip: new THREE.Vector3(bb.max.x * 0.97, 0, 0), base: new THREE.Vector3(bb.max.x * 0.45, 0, 0) });
      }
      this.cur = null; this.play('idle', true);
    }
    find(n) { return (this.extra && this.extra[n]) || this.meta.anims.find(a => a.name === n) || null; }
    real(n) {   // tên chung -> tên thật trong gói
      if (this.find(n)) return n;
      // động tác chiêu riêng không có trong gói của kiểu hình này (vd. nam Bách Thảo, nữ Trúc Lâm): mượn động tác đánh chung
      if (/^k\d+$/.test(n)) { const alt = ['crit', 'at1', 'at0'], i = +n.slice(1) % 3; for (let j = 0; j < 3; j++) if (this.find(alt[(i + j) % 3])) return alt[(i + j) % 3]; }
      const L = this.names[n]; if (!L) return null;
      if (L.length > 1) { for (let i = 0; i < L.length; i++) { const k = L[(this.swing + i) % L.length]; if (this.find(k)) return k; } }
      return L.find(k => this.find(k)) || null;
    }
    has(n) { return !!this.real(n); }
    dur(n) { const a = this.find(this.real(n) || ''); return a ? a.frames * a.interval : 500; }
    play(n, loop, done, rate) {
      let k = this.real(n); if (!k) k = this.real('idle') || this.meta.anims[0].name;
      if (this.cur && this.cur.k === k && loop && this.cur.loop) return;
      if (n === 'atk') this.swing++;
      const a = this.find(k) || this.meta.anims[0];
      this.cur = { name: n, k, a, loop: !!loop, done, fired: false, hold: n === 'die' }; this.t = 0; this.rate = rate || 1;
    }
    face(th) { this.wantYaw = th + Math.PI; }
    get yawGame() { return this.yaw - Math.PI; }
    update(dt, cheap) {
      const c = this.cur, a = c.a, nb = this.nb, F = a.F || this.f32; this.t += dt * (this.rate || 1);
      let fi = this.t / a.interval;
      if (c.loop) fi %= a.frames;
      else if (fi >= a.frames - 1) { fi = a.frames - 1; if (!c.fired) { c.fired = true; const d = c.done; if (!c.hold) this.play('idle', true); if (d) d(); } }
      let d = this.wantYaw - this.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); this.yaw += d * Math.min(1, dt / 120); this.mesh.rotation.y = this.yaw;
      if (this.blob) {   // bóng xoay theo thân (thú bốn chân thân dài); trong game: bám mặt đất khi nhân vật nhảy / cưỡi thú, lên cao thì bóng nhỏ lại
        const b = this.blob, r = this.root, cy = Math.cos(this.yaw), sy = Math.sin(this.yaw); b.rotation.z = this.yaw; b.position.x = this._bc[0] * cy + this._bc[1] * sy; b.position.z = -this._bc[0] * sy + this._bc[1] * cy;
        const W = HK.world, G = HK.game;
        if (r.parent && r.parent.isScene && W && W.map && G && G.started) { const lift = Math.max(0, r.position.y - W.height(r.position.x, r.position.z)), k = 1 - Math.min(0.45, lift / 400); b.position.y = 2.5 - lift / (r.scale.y || 1); b.scale.set(this._bs[0] * k, this._bs[1] * k, 1); }
      }
      if (cheap) return;
      const A = this.cur.a === a ? a : this.cur.a, FF = A.F || this.f32;
      const fr = this.cur.a === a ? fi : 0, f0 = Math.floor(fr), f1 = this.cur.loop ? (f0 + 1) % A.frames : Math.min(f0 + 1, A.frames - 1), w = fr - f0;
      for (let b = 0; b < nb; b++) { const e = this.bones[b].matrix.elements, p0 = A.offset + (f0 * nb + b) * 16, p1 = A.offset + (f1 * nb + b) * 16; for (let i = 0; i < 16; i++) e[i] = FF[p0 + i] + (FF[p1 + i] - FF[p0 + i]) * w; }
      if (this.d.hd && nb === 51) { const H = VL.HEADB[this.d.key] || VL.HEADB.def; headDamp(this, H[0], H[1], H[3], H[2]); }
      if (this._ik) this._ik(this);   // bản 339: dáng cầm dựng bằng IK (vu_khi.js) — đặt lại xương tay trước khi tính xương xoắn và vũ khí
      if (this.tw) twistBones(this);
      for (const q of this.wpn) q.o.matrix.multiplyMatrices(this.bones[q.b].matrix, q.S);
      void F;
    }
    tip(i, out) { const w = this.W[i]; if (!w) return null; return out.copy(w.tip).applyMatrix4(w.g.matrixWorld); }
    base(i, out) { const w = this.W[i]; if (!w) return null; return out.copy(w.base).applyMatrix4(w.g.matrixWorld); }
    setFlag() {}
    remove() { if (this.root.parent) this.root.parent.remove(this.root); }
  }
  VL.Actor = VLActor;
  // tạo nhân vật đầy đủ (mô hình + gói lưu phái); trả về Promise<VLActor>
  // trang phục môn phái (assets/outfit/<phái>.json): lưới mới ghép trên bộ xương của body gốc, dùng chung động tác
  const outfitP = {}, outfitD = {};
  // bản 336: da theo dual quaternion (DQS) cho các bộ mới — cổ tay / khuỷu xoắn tới 170° trong chiêu không bị thắt teo như trộn ma trận
  const DQ_GLSL = `
vec4 dqQ(mat3 m){ float t=m[0][0]+m[1][1]+m[2][2]; vec4 q;
 if(t>0.0){ float s=sqrt(t+1.0)*2.0; q=vec4((m[1][2]-m[2][1])/s,(m[2][0]-m[0][2])/s,(m[0][1]-m[1][0])/s,0.25*s); }
 else if(m[0][0]>m[1][1]&&m[0][0]>m[2][2]){ float s=sqrt(1.0+m[0][0]-m[1][1]-m[2][2])*2.0; q=vec4(0.25*s,(m[1][0]+m[0][1])/s,(m[2][0]+m[0][2])/s,(m[1][2]-m[2][1])/s); }
 else if(m[1][1]>m[2][2]){ float s=sqrt(1.0+m[1][1]-m[0][0]-m[2][2])*2.0; q=vec4((m[1][0]+m[0][1])/s,0.25*s,(m[2][1]+m[1][2])/s,(m[2][0]-m[0][2])/s); }
 else { float s=sqrt(1.0+m[2][2]-m[0][0]-m[1][1])*2.0; q=vec4((m[2][0]+m[0][2])/s,(m[2][1]+m[1][2])/s,0.25*s,(m[0][1]-m[1][0])/s); }
 float ql=length(q); return ql>1e-6 ? q/ql : vec4(0.0,0.0,0.0,1.0); }
mat3 dqM3(vec4 q){ float x=q.x,y=q.y,z=q.z,w=q.w; return mat3(1.0-2.0*(y*y+z*z),2.0*(x*y+w*z),2.0*(x*z-w*y), 2.0*(x*y-w*z),1.0-2.0*(x*x+z*z),2.0*(y*z+w*x), 2.0*(x*z+w*y),2.0*(y*z-w*x),1.0-2.0*(x*x+y*y)); }
mat3 dqT(mat3 m){ return mat3(m[0][0],m[1][0],m[2][0], m[0][1],m[1][1],m[2][1], m[0][2],m[1][2],m[2][2]); }
vec4 dqMul(vec4 a,vec4 b){ return vec4(a.w*b.xyz+b.w*a.xyz+cross(a.xyz,b.xyz),a.w*b.w-dot(a.xyz,b.xyz)); }
vec4 dqR(mat4 M){ float a=length(M[0].xyz),b=length(M[1].xyz),c=length(M[2].xyz); if(!(min(a,min(b,c))>1e-6)) return vec4(0.0,0.0,0.0,1.0); return dqQ(mat3(M[0].xyz/a,M[1].xyz/b,M[2].xyz/c)); }
void dqAdd(mat4 M,float w,vec4 r0,inout vec4 A,inout vec4 B,inout mat3 S){ vec4 q=dqR(M); if(dot(q,r0)<0.0) q=-q; mat3 Am=mat3(M[0].xyz,M[1].xyz,M[2].xyz); S+=w*(dqT(dqM3(q))*Am); A+=w*q; B+=w*0.5*dqMul(vec4(M[3].xyz,0.0),q); }
mat4 dqBlend(mat4 X,mat4 Y,mat4 Z,mat4 W,vec4 wt){ mat4 P=X; float m=wt.x; if(wt.y>m){P=Y;m=wt.y;} if(wt.z>m){P=Z;m=wt.z;} if(wt.w>m){P=W;}
 vec4 r0=dqR(P); vec4 A=vec4(0.0),B=vec4(0.0); mat3 S=mat3(0.0);
 dqAdd(X,wt.x,r0,A,B,S); dqAdd(Y,wt.y,r0,A,B,S); dqAdd(Z,wt.z,r0,A,B,S); dqAdd(W,wt.w,r0,A,B,S);
 float n=length(A); if(!(n>1e-6)) return P; A/=n; B/=n;   /* bản 374: chặn chia 0 → đỉnh NaN = gai đen dài trên card thật */ vec3 t=2.0*dqMul(B,vec4(-A.xyz,A.w)).xyz; mat3 R=dqM3(A)*S;
 return mat4(vec4(R[0],0.0),vec4(R[1],0.0),vec4(R[2],0.0),vec4(t,1.0)); }`;
  function dqMat(m) {
    if (!/<skinbase_vertex>/.test(THREE.ShaderLib.lambert.vertexShader + THREE.ShaderLib.phong.vertexShader + THREE.ShaderLib.standard.vertexShader)) return;
    m.onBeforeCompile = sh => {
      sh.vertexShader = sh.vertexShader.replace('#include <skinning_pars_vertex>', '#include <skinning_pars_vertex>\n#ifdef USE_SKINNING\n' + DQ_GLSL + '\n#endif')
        .replace('#include <skinbase_vertex>', '#include <skinbase_vertex>\n#ifdef USE_SKINNING\n{ mat4 dqM = dqBlend(boneMatX, boneMatY, boneMatZ, boneMatW, skinWeight); boneMatX = dqM; boneMatY = dqM; boneMatZ = dqM; boneMatW = dqM; }\n#endif');
    };
    m.customProgramCacheKey = () => 'vl-dq';
  }
  VL.dqMat = dqMat;
  // bản 336: đầu chỉ xoay một phần so với cổ (gói động tác VLTK2 bẻ đầu rất mạnh — mặt VLTK2 cũ trộn ~50% với cổ nên không lộ; mặt mới cứng theo xương đầu nên bị "niểng")
  const _hm = [new THREE.Matrix4(), new THREE.Matrix4(), new THREE.Matrix4(), new THREE.Matrix4()], _hq = [new THREE.Quaternion(), new THREE.Quaternion()], _hv = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  function dampBone(a, b, C, k, keep) {   // xoay xương b chỉ k phần so với xương C (ngực), khớp b đặt tại keep (hoặc giữ chỗ cũ)
    const B = a.bones, inv = a.mesh.skeleton.boneInverses; a._hdJ = a._hdJ || {};
    const J = a._hdJ[b] || (a._hdJ[b] = new THREE.Vector3().setFromMatrixPosition(new THREE.Matrix4().copy(inv[b]).invert()));
    const Dc = _hm[0].multiplyMatrices(B[C].matrix, inv[C]), Db = _hm[1].multiplyMatrices(B[b].matrix, inv[b]);
    Dc.decompose(_hv[0], _hq[0], _hv[1]); Db.decompose(_hv[0], _hq[1], _hv[1]);
    const p = keep ? _hv[2].copy(keep) : _hv[2].copy(J).applyMatrix4(Db);
    _hq[0].slerp(_hq[1], k);
    const D2 = _hm[2].compose(_hv[0].set(0, 0, 0), _hq[0], _hv[1]); const j2 = _hv[0].copy(J).applyMatrix4(D2); D2.setPosition(p.x - j2.x, p.y - j2.y, p.z - j2.z);
    const M2 = _hm[3].multiplyMatrices(D2, _hm[0].copy(inv[b]).invert());
    const R = new THREE.Matrix4().multiplyMatrices(M2, _hm[1].copy(B[b].matrix).invert());   // phép đổi để kéo theo các xương con
    B[b].matrix.copy(M2); return R;
  }
  function headDamp(a, HB, NB, kids, CH) {
    CH = CH || 0;
    const B = a.bones, inv = a.mesh.skeleton.boneInverses, k = a.d.hd; if (!B[HB] || !B[NB] || !B[0]) return;
    a._hdJ = a._hdJ || {}; const JH = a._hdJ[HB] || (a._hdJ[HB] = new THREE.Vector3().setFromMatrixPosition(new THREE.Matrix4().copy(inv[HB]).invert()));
    dampBone(a, NB, CH, Math.min(1, k + 0.15));   // cổ: theo ngực nhiều hơn
    const ph = new THREE.Vector3().copy(JH).applyMatrix4(_hm[0].multiplyMatrices(B[NB].matrix, inv[NB]));   // khớp đầu bám theo cổ đã giảm
    const R = dampBone(a, HB, CH, k, ph);
    for (const c of kids) if (B[c]) B[c].matrix.premultiply(R);
  }

  // bản 339: xương xoắn cẳng tay. Góc xoắn = phần xoay của bàn tay so với cẳng tay quanh trục cẳng tay (tách swing–twist); theo đủ tới 100°, quá thì giảm dần.
  const _tm = [new THREE.Matrix4(), new THREE.Matrix4(), new THREE.Matrix4()], _tq = [new THREE.Quaternion(), new THREE.Quaternion()], _tv = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  function twistBones(a) {
    const B = a.bones, inv = a.mesh.skeleton.boneInverses, an = a.cur && a.cur.a, PI2 = Math.PI * 2;
    for (const t of a.tw) {
      const Df = _tm[0].multiplyMatrices(B[t.fo].matrix, inv[t.fo]), Dh = _tm[1].multiplyMatrices(B[t.hd].matrix, inv[t.hd]);
      Df.decompose(_tv[0], _tq[0], _tv[1]); Dh.decompose(_tv[0], _tq[1], _tv[1]);
      const q = _tq[0].invert().multiply(_tq[1]);
      let th = 2 * Math.atan2(q.x * t.ax.x + q.y * t.ax.y + q.z * t.ax.z, q.w);
      if (th > Math.PI) th -= PI2; else if (th < -Math.PI) th += PI2;
      { const a1 = Math.abs(th), L = 1.75; if (a1 > L) th = (th < 0 ? -1 : 1) * L * (Math.PI - a1) / (Math.PI - L); }   // quá 100° (múa bút, xoay cổ tay tròn vòng) thì giảm dần về 0 ở 180° → liên tục qua điểm ±180°, không cần nhớ khung trước
      if (VL.twOff) th = 0;   // (thử) tắt xoắn để so sánh
      t.th = th; t.an = an; t.t0 = a.t;
      const R = _tm[2].makeRotationAxis(t.ax, th), p = _tv[2].copy(t.e).applyMatrix4(R); R.setPosition(t.e.x - p.x, t.e.y - p.y, t.e.z - p.z);
      B[t.i].matrix.multiplyMatrices(Df, R).multiply(t.bind);
    }
  }
  VL.ARMS = { body0: [[8, 15, 16], [7, 9, 10]], body3: [[6, 4, 5], [14, 15, 16]], body2: [[14, 16, 17], [7, 8, 9]] };   // bản 358: body2 = Nữ Gợi Cảm VLTK2 (thứ tự xương FM_SEX)
  // [đầu, cổ, ngực, xương con của đầu] cho headDamp; body2 theo thứ tự FM_SEX: 0 Head · 4 Neck · 2 Spine3
  VL.HEADB = { def: [21, 1, 0, [25, 26, 27, 28, 29]], body2: [0, 4, 2, [25, 26, 27, 28, 29]] };   // [bắp tay, cẳng tay, bàn tay] — bên cầm vũ khí trước

  // giải mã lưới nhị phân gọn của một bộ (models[sex] hoặc models[sex].hi); chỉ số u32 khi M.i32 (lưới > 65 535 đỉnh)
  function decodeBin(M, b) {
      const nv = M.nv, nf = M.nf, pq = !!M.p; let o = nv * (pq ? 6 : 12); const pos = pq ? new Int16Array(b, 0, nv * 3) : new Float32Array(b, 0, nv * 3), n8 = new Int8Array(b, o, nv * 3); o += nv * 3; o = (o + 3) & ~3;
      const uv = new Uint16Array(b, o, nv * 2); o += nv * 4; const w8 = new Uint8Array(b, o, nv * 4); o += nv * 4; const j8 = new Uint8Array(b, o, nv * 4); o += nv * 4;
      const idx = M.i32 ? new Uint32Array(b, o, nf * 3) : new Uint16Array(b, o, nf * 3), f = new Float32Array(nv * 12), u0 = M.uv[0], du = (M.uv[1] - M.uv[0]) / 65535; if (pq) { for (let i = 0; i < nv * 3; i++) { const k = i % 3; f[i] = M.p[k] + (pos[i] + 32768) / 65535 * (M.p[k + 3] - M.p[k]); } } else f.set(pos, 0);
      for (let i = 0; i < nv * 3; i++) f[nv * 3 + i] = n8[i] / 127;
      for (let i = 0; i < nv * 2; i++) f[nv * 6 + i] = u0 + uv[i] * du;
      for (let i = 0; i < nv; i++) { let s = 0; for (let k = 0; k < 4; k++) s += w8[i * 4 + k]; s = s || 1; for (let k = 0; k < 4; k++) f[nv * 8 + i * 4 + k] = w8[i * 4 + k] / s; }
      const u = new (M.i32 ? Uint32Array : Uint16Array)(nv * 4 + nf * 3); u.set(j8, 0); u.set(idx, nv * 4); M._f = f; M._u = u; }
  VL.loadOutfit = fac => outfitP[fac] || (outfitP[fac] = getJSON('outfit/' + fac + '.json?v=25').then(J => texReady(J.tex).then(async tex => { tex.flipY = false; tex.needsUpdate = true; J.texO = tex; tex.anisotropy = 8;
    // bản 242: mỗi giới có thể có ảnh riêng (models[sex].tex) — thân nữ dễ thương (body3) dùng ảnh *_f.webp
    // bản 328: lưới nhị phân gọn (models[sex].bin): vị trí f32 · pháp tuyến i8 · UV u16 (theo M.uv) · trọng số u8 · xương u8 · chỉ số u16
    await Promise.all(Object.values(J.models).filter(M => M.bin && !M._f).map(M => fetch(VL.base + M.bin).then(r => r.arrayBuffer()).then(b => decodeBin(M, b))));
    J.texM = {}; for (const k in J.models) { const t = J.models[k].tex; if (t) { try { const x = await texReady(t); x.flipY = false; x.anisotropy = 8; x.needsUpdate = true; J.texM[k] = x; } catch (e) { console.warn(e); } } }
    return J; })).catch(e => { console.warn(e); return null; }));
  // bản 343: BẢN CAO của trang phục (models[sex].hi = { bin, tex, nv, nf, p, uv, split }): lưới đủ + ảnh lớn, tải khi cần.
  // Chỉ dùng khi VL.hiOn() và nơi gọi xin bản cao (o.outfit.hi): nhân vật của mình, màn tạo / chọn nhân vật.
  VL.hiOn = () => { try { const v = localStorage.getItem('hk.nvCao'); return v === '1' ? true : v === '0' ? false : !!(HK.CFG && HK.CFG.gfx === 'cao'); } catch (_) { return false; } };   // bản 345: công tắc "Nhân vật nét cao" trong Cài đặt ('1' bật, '0' tắt); chưa chọn thì theo Đồ họa = Cao
  const hiP = {};
  const loadHi = (J, fac, sex) => hiP[fac + sex] || (hiP[fac + sex] = (async () => {
    const H = J.models[sex].hi, M = Object.assign({}, J.models[sex], H); delete M._f; delete M._u; delete M.hi; delete M.b64;
    const [b, tx] = await Promise.all([fetch(VL.base + H.bin).then(r => { if (!r.ok) throw new Error('Không tải được ' + H.bin + ' (' + r.status + ')'); return r.arrayBuffer(); }), texReady(H.tex)]);
    decodeBin(M, b); tx.flipY = false; tx.anisotropy = 8; tx.needsUpdate = true; if (!tx.image) throw new Error('Thiếu ảnh ' + H.tex);
    return { M, TX: tx };
  })().catch(e => { console.warn('bản cao ' + fac, e); return null; }));
  async function outfitData(body, fac, sex, hi) {
    const k = fac + '|' + sex + (hi ? '|hi' : ''); if (outfitD[k]) return outfitD[k];
    const [d0, J] = await Promise.all([VL.loadModel(body), VL.loadOutfit(fac)]);
    let M = J && J.models[sex], TX = J && ((J.texM && J.texM[sex]) || J.texO); if (!M || M.body !== body || !TX || !TX.image) return null;
    const hasHi = !!M.hi; let isHi = false;
    if (hi) { const H = hasHi && await loadHi(J, fac, sex); if (!H) return outfitData(body, fac, sex, false); M = H.M; TX = H.TX; isHi = true; }
    const buf = M._f ? null : Uint8Array.from(atob(M.b64), c => c.charCodeAt(0)).buffer, nv = M.nv;
    const f = M._f || new Float32Array(buf, 0, nv * 12), u = M._u || new Uint16Array(buf, nv * 48, nv * 4 + M.nf * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(f.slice(0, nv * 3), 3)); geo.setAttribute('normal', new THREE.BufferAttribute(f.slice(nv * 3, nv * 6), 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(f.slice(nv * 6, nv * 8), 2)); geo.setAttribute('skinWeight', new THREE.BufferAttribute(f.slice(nv * 8, nv * 12), 4));
    geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(u.slice(0, nv * 4), 4)); geo.setIndex(new THREE.BufferAttribute(u.slice(nv * 4), 1)); geo.computeBoundingBox();
    if (M.split) geo.userData.split = M.split;   // mặt cắt đầu | thân | chân của chính lưới này (ngoai_hinh.js dùng thay NH.SPLIT)
    const matl = d0.matl.clone(); matl.map = TX; if (M.dq) dqMat(matl);
    if (M.lt) matl.color.setScalar(M.lt);   // bản 362: hệ số sáng của bộ (ảnh Tripo đã có sẵn bóng sáng → dưới đèn game bị chói, bệch)
    return outfitD[k] = Object.assign({}, d0, { geo, matl, hd: M.hd || 0, twOn: !!M.tw, hiOutfit: isHi, hasHi });
  }
  // o.outfit = { fac, sex }: mặc trang phục môn phái (lỗi thì dùng áo tân thủ)
  VL.actor = async function (body, route, o) {
    o = o || {};
    const [d0, P, od] = await Promise.all([VL.loadModel(body), route ? VL.loadPack(route, +String(body).replace(/\D/g, '') || 0) : null, o.outfit ? outfitData(body, o.outfit.fac, o.outfit.sex, !!o.outfit.hi && VL.hiOn()).catch(e => { console.warn(e); return null; }) : null]);
    return new VLActor(od || d0, Object.assign({ pack: P }, o));
  };

  // ---------------- hiệu ứng .3e ----------------
  const E3K = 0.85, live = VL.live = [], geoC = {}, texBase = {}, E3G = {};
  VL.liveN = () => { let n = 0; for (const f of live) if (!f.loop && !f.keep) n++; return n; };   // bản 365: số hiệu ứng chiêu đang chạy (bộ hãm sáng HK.fx.glare)
  VL.loadFx = function (tag, file) {
    if (VL.fx[tag]) return VL.fx[tag];
    return VL.fx[tag] = getJSON('fx/' + file).then(D => { D.tag = tag; warm(D); return D; }).catch(e => { console.warn(e); return null; });
  };
  VL.fxData = {}; // tag -> dữ liệu đã nạp (đồng bộ)
  VL.dim = 1;    // độ sáng chung hiệu ứng .3e (bản 9.11)
  VL.life = 2000; VL.fade = 500;   // bản 9.13: thời gian sống tối đa của hiệu ứng chiêu (không phải hào quang)
  // bản 9.13: game thuần Việt — chặn các hiệu ứng .3e có chữ Hán / chữ Phạn trên hình (ngũ hành Kim-Mộc-Thủy-Hỏa-Thổ, vòng kinh văn...)
  VL.ban = new Set(['明教\\902_a(金锁阵).3e', '明教\\904_a(玄水阵).3e', '明教\\906_a(盘木阵).3e', '明教\\909_a(业火阵).3e', '明教\\910_a(土牢阵).3e',
    '少林\\022_a(金刚不坏).3e', '少林\\020_a(五转指).3e', '少林\\洗髓经_a1.3e', '少林\\慧眼咒_b.3e', '峨嵋\\210_b(佛光战气).3e', '峨嵋\\206_c(清音梵唱).3e', '#4ff94aef', '#1932be9d',
    '关卡\\混乱.3e', '关卡\\小怪金钟罩.3e', '少林\\不动明王_a_p.3e', '少林\\不灭金身_a.3e', 'dh_cast', '明教\\912_a(五灵归元).3e', '明教\\905_a(封兵令).3e', '昆仑\\斗转星移_c.3e', '关卡\\芭珠的法阵.3e', '关卡\\火剑.3e',
    '峨嵋\\211_a(佛音战意).3e', 'mod_3e_2\\594.3e', '少林\\025_a(无相神功).3e', '少林\\025_c(无相神功).3e', '少林\\021_a(破魔咒).3e', '丐帮\\棍扫六合_c.3e']);
  function uvT() { return { repeat: new THREE.Vector2(1, 1), m: new THREE.Matrix3(), dispose() {} }; }
  function uvMat(mat, tex) {
    mat.customProgramCacheKey = () => 'e3uv';
    mat.onBeforeCompile = sh => { sh.uniforms.uvT2 = { value: tex.m }; sh.vertexShader = 'uniform mat3 uvT2;\n' + sh.vertexShader.replace('#include <uv_vertex>', '#ifdef USE_UV\n vUv = ( uvT2 * vec3( uv, 1 ) ).xy;\n#endif'); };
  }
  function baseTex(id, D) { const S = D.spr[id], k = S && S.pg != null ? D.tag + '_p' + S.pg : D.tag + '_' + id; if (!texBase[k]) { const t = VL.T(S && S.pg != null ? 'fx/' + D.pages[S.pg] : 'fx/s_' + id + '.webp'); t.magFilter = THREE.LinearFilter; texBase[k] = t; } return texBase[k]; }
  function warm(D) { for (const id in D.spr) baseTex(id, D); }
  function meshGeo(id, D) {
    const gid = D.tag + '_' + id;
    if (!geoC[gid]) { const m = D.mesh[id], g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(m.p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(m.uv.map((v, i) => i % 2 ? 1 - v : v), 2)); g.setIndex(m.f); geoC[gid] = g; }
    return geoC[gid];
  }
  function key(tk, vals, t, out) {
    const n = tk.length; if (!n) return null;
    if (t <= tk[0] || n === 1) return vals[0]; if (t >= tk[n - 1]) return vals[n - 1];
    let i = 1; while (tk[i] < t) i++; const w = (t - tk[i - 1]) / Math.max(1, tk[i] - tk[i - 1]), a = vals[i - 1], b = vals[i];
    if (typeof a === 'number') return a + (b - a) * w;
    for (let k = 0; k < a.length; k++) out[k] = a[k] + (b[k] - a[k]) * w; return out;
  }
  function quadB(b) { const k = 'qb' + b.join('_'); if (E3G[k]) return E3G[k]; const bw = b[2] - b[0], bh = b[3] - b[1], g = new THREE.PlaneGeometry(2 / bw, 2 / bh); g.translate((0.5 - (b[0] + b[2]) / 2) / bw * 2, -(0.5 - (b[1] + b[3]) / 2) / bh * 2, 0); return E3G[k] = g; }
  function hemi(r, s1, s2) {
    s1 = Math.max(1, s1 | 0); s2 = Math.max(3, s2 | 0); const k = 'h' + r + '_' + s1 + '_' + s2; if (E3G[k]) return E3G[k];
    const P = [], U = [], I = [], dt = Math.PI / 2 / s1, dp = Math.PI * 2 / s2;
    for (let i = 0; i < s1; i++) { const th = i * dt, rr = r * Math.cos(th), yy = r * Math.sin(th), tr = 0.5 * rr / r; for (let j = 0; j < s2; j++) { const c = Math.cos(j * dp), sn = Math.sin(j * dp); P.push(rr * c, yy, rr * sn); U.push(0.5 + tr * c, 1 - (0.5 + tr * sn)); } }
    P.push(0, r, 0); U.push(0.5, 0.5);
    for (let i = 0; i < s1 - 1; i++) for (let j = 0; j < s2; j++) { const a = i * s2 + j, b = i * s2 + (j + 1) % s2, c = (i + 1) * s2 + j, d = (i + 1) * s2 + (j + 1) % s2; I.push(a, b, c, c, b, d); }
    for (let j = 0; j < s2; j++) I.push((s1 - 1) * s2 + j, (s1 - 1) * s2 + (j + 1) % s2, s1 * s2);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return E3G[k] = g;
  }
  function cyl(r1, r2, hh, seg, ring, dyn) {
    seg = Math.max(3, seg | 0); const k = 'c' + r1 + '_' + r2 + '_' + hh + '_' + seg + '_' + ring;
    if (!dyn && E3G[k]) return E3G[k];
    const P = [], U = [], I = [];
    for (let i = 0; i <= seg; i++) { const th = (i % seg) * Math.PI * 2 / seg, c = Math.cos(th), sn = Math.sin(th); P.push(r1 * c, hh, r1 * sn, r2 * c, -hh, r2 * sn);
      if (ring) { const u = 0.15 * c + 0.5, v = 1 - (0.5 * sn + 0.5); U.push(u, v, u, v); } else { const u = i < seg ? i / seg : 0; U.push(u, 1, u, 0); } }
    for (let i = 0; i < seg; i++) { const a = 2 * i; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I);
    if (dyn) { g.userData.base = P.slice(); return g; }
    return E3G[k] = g;
  }
  function step(tk, vals, t) { const n = tk.length; if (!n) return 1; let i = 0; while (i + 1 < n && tk[i + 1] <= t) i++; return vals[i]; }
  // phát hiệu ứng: tag = gói ('r12', 'r25', 'g'), k = tên hiệu ứng
  VL.play = function (tag, k, x, y, z, yaw, sc) {
    const D = VL.fxData[tag]; if (!D || !D.fx[k] || VL.ban.has(k)) return null;
    if (!VL._keep && VL.muted && VL.muted(tag)) return null;   // chiêu đã dùng bộ Nguyệt Ảnh
    if (live.length > (HK.CFG.fxLow || HK.R.GFX.lv === 'thap' ? 26 : 70)) return null;
    const F = D.fx[k], g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = yaw || 0; const GLs = HK.fx && HK.fx.glare, ks = !VL._keep && GLs && GLs.on ? (GLs.e3 || 1) : 1;   // bản 372: hiệu ứng chiêu .3e (VLTK2 + Nguyệt Ảnh) nhỏ lại, hào quang lặp giữ nguyên
    g.scale.setScalar(E3K * 1.7 * VL.S / 0.85 * (sc || 1) * ks); HK.R.scene.add(g);
    const parts = F.els.map(el => {
      const S = D.spr[el.s], tex = uvT(), fl = el.fl != null ? el.fl : (el.add ? 0x101 : 1), t = el.t;
      const cw = S.pg != null ? S.cw : 1 / S.cols, ch = S.pg != null ? S.ch : 1 / Math.ceil(S.n / S.cols), b = S.box || [0, 0, 1, 1];
      const opt = { map: baseTex(el.s, D), transparent: true, depthWrite: false, depthTest: ((fl >> 16) & 255) !== 1, blending: ((fl >> 8) & 255) ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false };
      let obj, kind = t, dynGeo = null, full = false;
      const p1 = el.size[0], p2 = el.size[1], p3 = el.p3 || 0, sg = el.sg || [16, 8];
      if (el.m) { obj = new THREE.Mesh(meshGeo(el.m, D), new THREE.MeshBasicMaterial(Object.assign(opt, { side: THREE.DoubleSide }))); obj.userData.k = el.size[0] / 100; kind = 6; }
      else if (t === 1 || t === 2) { full = true; obj = new THREE.Mesh(quadB(b), new THREE.MeshBasicMaterial(Object.assign(opt, { side: THREE.DoubleSide }))); }
      else if (t === 3) obj = new THREE.Mesh(hemi(p1, sg[0], sg[1]), new THREE.MeshBasicMaterial(Object.assign(opt, { side: THREE.DoubleSide })));
      else if (t === 4) { const ring = (fl & 255) === 4, dyn = el.S.length > 1, s0 = el.S.length ? el.S[0] : [1, 1, 1]; const geo = dyn ? cyl(p1, p2, p3 * 0.5, sg[0], ring, true) : cyl(s0[0] * p1, s0[1] * p2, s0[2] * p3 * 0.5, sg[0], ring, false); if (dyn) dynGeo = geo; obj = new THREE.Mesh(geo, new THREE.MeshBasicMaterial(Object.assign(opt, { side: THREE.DoubleSide }))); }
      else { obj = new THREE.Sprite(new THREE.SpriteMaterial(opt)); kind = 5; full = true; obj.center.set((b[0] + b[2]) / 2, 1 - (b[1] + b[3]) / 2); }
      if (full) tex.repeat.set(cw, ch); else tex.repeat.set(cw * (b[2] - b[0]), ch * (b[3] - b[1]));
      uvMat(obj.material, tex); obj.visible = false; obj.renderOrder = 5; obj.frustumCulled = false; g.add(obj);
      return { el, S, obj, tex, kind, dynGeo, cw, ch, b: full ? [0, 0, 1, 1] : b, bw: full ? b[2] - b[0] : 1, bh: full ? b[3] - b[1] : 1, c: [0, 0, 0, 0], s: [1, 1, 1], p: [0, 0, 0] };
    });
    const fx = { g, parts, a: D.a || 1, t: 0, dur: F.dur, yaw: yaw || 0, loop: false, follow: null, stop() { fx.loop = false; fx.t = fx.dur + 1; } };
    live.push(fx); return fx;
  };
  // gắn lên một đơn vị (đi theo nếu follow)
  VL.on = function (tag, k, u, o) {
    o = o || {}; VL._keep = !!o.loop; const f = VL.play(tag, k, u.x, HK.world.height(u.x, u.z) + (o.dy || 0), u.z, o.yaw != null ? o.yaw : (u.theta || 0), o.sc); VL._keep = false;
    if (f && o.follow) { f.follow = u; f.dy = o.dy || 0; } if (f && o.loop) f.loop = true; return f;
  };
  // đạn bay: trục Y hiệu ứng theo hướng bay
  VL.fly = (f, a) => { f.g.rotation.order = 'YXZ'; f.g.rotation.set(-Math.PI / 2, a + Math.PI, 0); f.yaw = a; };
  VL.update = function (dt) {
    for (let i = live.length - 1; i >= 0; i--) {
      const f = live[i]; f.t += dt;
      if (f.loop && f.t > f.dur) f.t = f.t % f.dur;
      // bản 9.13: hiệu ứng chiêu (không lặp) tắt nhanh — tối đa VL.life ms, mờ dần VL.fade ms cuối; hào quang (loop/keep) giữ nguyên
      const life = f.loop || f.keep ? f.dur : Math.min(f.dur, f.life || VL.life);
      if (f.t > life) { f.parts.forEach(p => { p.obj.material.dispose(); if (p.dynGeo) p.dynGeo.dispose(); }); HK.R.scene.remove(f.g); live.splice(i, 1); continue; }
      const fd = life < f.dur ? Math.min(1, (life - f.t) / VL.fade) : 1;
      if (f.follow) f.g.position.set(f.follow.x, HK.world.height(f.follow.x, f.follow.z) + (f.follow.lift || 0) + f.dy, f.follow.z);
      const t = f.t;
      for (const p of f.parts) {
        const el = p.el, o = p.obj;
        if (el.V && el.V.length && !step(el.tV, el.V, t)) { o.visible = false; continue; }
        const c = el.C.length ? key(el.tC, el.C, t, p.c) : [255, 255, 255, 255], s = el.S.length ? key(el.tS, el.S, t, p.s) : [1, 1, 1];
        const r = el.R.length ? key(el.tR, el.R, t) : 0;
        o.visible = c[3] > 2; if (!o.visible) continue;
        const ca = (el.ca || 0) / 256, GL = HK.fx && HK.fx.glare, cl = v => Math.min(1, Math.max(0, 0.5 * v / 255 + ca)) * (GL && GL.on ? 1.35 : 2);   // bản 365: bớt màu vượt sáng (trước ×2 → cộng dồn ra trắng)
        o.material.color.setRGB(cl(c[0]), cl(c[1]), cl(c[2])); o.material.opacity = Math.min(1, c[3] / 255 * 1.3) * f.a * VL.dim * fd * (GL && !f.loop && !f.keep ? GL.g : 1);
        if (el.P.length) { const q = key(el.tP, el.P, t, p.p); o.position.set(q[0] + el.pos[0], q[1] + el.pos[1] + (f.oy || 0), q[2] + el.pos[2]); }
        else o.position.set(el.pos[0], el.pos[1] + (f.oy || 0), el.pos[2]);
        switch (p.kind) {
          case 1: o.rotation.set(Math.PI / 2, r, 0, 'YXZ'); o.scale.set(el.size[0] * 0.5 * s[0], el.size[1] * 0.5 * s[1], 1); break;
          case 2: o.rotation.set(0, r, 0, 'YXZ'); o.scale.set(el.size[0] * 0.5 * s[0], el.size[1] * 0.5 * s[1], 1); break;
          case 3: o.rotation.set(0, r, 0); o.scale.set(s[0], s[1], s[0]); break;
          case 4: o.rotation.set(0, r, 0);
            if (p.dynGeo) { const B = p.dynGeo.userData.base, A = p.dynGeo.attributes.position.array; for (let k = 0; k < B.length; k += 6) { A[k] = B[k] * s[0]; A[k + 1] = B[k + 1] * s[2]; A[k + 2] = B[k + 2] * s[0]; A[k + 3] = B[k + 3] * s[1]; A[k + 4] = B[k + 4] * s[2]; A[k + 5] = B[k + 5] * s[1]; } p.dynGeo.attributes.position.needsUpdate = true; }
            break;
          case 6: { const k = o.userData.k || 1; o.scale.set(s[0] * k, s[1] * k, s[0] * k); o.rotation.set(0, r, 0); } break;
          default: o.scale.set(el.size[0] * s[0] / p.bw, el.size[1] * s[1] / p.bh, 1);
        }
        const S = p.S, nf = S.nf || S.n * (S.st || 1), per = el.sp > 0 ? (S.iv || 1) * el.sp : f.dur / nf;
        const fi = (Math.floor(t / Math.max(1, per)) + (el.u || 0)) % nf, idx = Math.min(S.n - 1, Math.floor(fi / (S.st || 1)));
        const ox = (S.pg != null ? S.ox : 0) + (idx % S.cols) * p.cw + p.b[0] * p.cw, oy = 1 - ((S.pg != null ? S.oy : 0) + Math.floor(idx / S.cols) * p.ch + p.b[3] * p.ch);
        p.tex.m.setUvTransform(ox, oy, p.tex.repeat.x, p.tex.repeat.y, 0, 0, 0);
      }
    }
  };
  VL.clear = () => { for (const f of live.slice()) f.stop(); };

  // ---------------- cây cỏ 3D ----------------
  VL.treeGeo = function (g) {
    const buf = Uint8Array.from(atob(g.b64), c => c.charCodeAt(0)).buffer, nv = g.nv;
    const f = new Float32Array(buf, 0, nv * 8), geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(f.slice(0, nv * 3), 3)); geo.setAttribute('normal', new THREE.BufferAttribute(f.slice(nv * 3, nv * 6), 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(f.slice(nv * 6, nv * 8), 2));
    geo.setIndex(new THREE.BufferAttribute(new Uint16Array(buf, nv * 32, g.ni).slice(), 1)); return geo;
  };
  VL.loadVeg = () => VL.veg || (VL.veg = getJSON('btc/veg3d.json').catch(e => { console.warn(e); return {}; }));

  // ---------------- nạp trước theo nhóm, báo tiến độ ----------------
  VL.preload = async function (jobs, onProg) {
    let done = 0; const n = jobs.length;
    const wrap = p => Promise.resolve(p).then(v => { done++; if (onProg) onProg(done / n); return v; });
    return Promise.all(jobs.map(wrap));
  };
  VL.fxReady = async function (tag, file) { const D = await VL.loadFx(tag, file); if (D) VL.fxData[tag] = D; return D; };
})(window.HK);
