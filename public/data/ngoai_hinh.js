/* =====================================================================
   ngoai_hinh.js — MẶC GÌ HIỆN NẤY: áo đổi trọn bộ (đầu, thân, chân — bản 243), vũ khí trên tay
   - Mô hình nhân vật Võ Lâm 2 / Nguyệt Ảnh chia 3 phần hd (đầu) · bd (thân) · le (chân).
     Bộ môn phái (assets/outfit/<phái>.json) là 3 phần ghép liền: SPLIT[bộ][giới] = [mặt cắt hd|bd, bd|le]
     (đếm theo tam giác) để ẩn riêng từng phần, rồi gắn phần mới lên cùng bộ xương.
   - Phần mới lấy từ:
       'p:<mã>'  gói assets/eq/nam.wasm · nu.wasm (16 bộ Nguyệt Ảnh, mỗi bộ hd/bd/le, ảnh webp; tải từng khúc bằng HTTP Range)
                 bản 242: nu.wasm là thân nữ dễ thương (body3, 22 bộ na_nfj); mã bậc nào không có bản nữ dễ thương thì gói trỏ sang bộ gần màu nhất
       'o:<bộ>'  phần tương ứng của một bộ môn phái khác (áo cũ mang it.o)
   - Chuỗi ngoại hình: '<phái>#hd=<v>;bd=<v>;le=<v>;w=<v>' (heroLook() của game.js) — makeHero gọi HK.NH.dress.
   ===================================================================== */
(function () {
  'use strict';
  const HK = window.HK; if (!HK) return;
  const NH = HK.NH = {};
  const VL = () => HK.VL;
  NH.SPLIT = {"phudong":{"M":[4460,16182],"F":[7714,20702]},"lackiem":{"M":[5664,16472],"F":[6958,20594]},"thanthi":{"M":[6662,17306],"F":[9958,22388]},"truclam":{"M":[7066,18517],"F":[7190,20948]},"thanco":{"M":[5216,17368],"F":[7370,20576]},"xichquy":{"M":[5283,16548],"F":[10744,20184]},"tranlinh":{"M":[5194,19208],"F":[7340,21872]},"bachthao":{"M":[4254,14554],"F":[6592,22174]},"thanhphu":{"M":[5962,17928],"F":[6204,19042]},"aodai":{"M":[590,1344],"F":[388,918]}};
  const PI = { hd: 0, bd: 1, le: 2 };
  // 16 bộ trong gói, xếp theo bậc (càng về sau càng sang) + tên hiển thị trên món đồ
  NH.LADDER = ['094a', '055a', '081a', '097a', '100a', '068a', '057a', '090a', '078a', '063a', '103a', '066a', '011a', '087a', '058a', '062a'];
  NH.NAME = { '094a': 'Thiền Y', '055a': 'Mộc Lâm', '081a': 'Hoàng Sa', '097a': 'Xích Thổ', '100a': 'Huyền Ảnh', '068a': 'Đan Tâm', '057a': 'Lam Giang', '090a': 'Hải Lam',
    '078a': 'Tùng Bách', '063a': 'Bích Ngọc', '103a': 'Đào Hoa', '066a': 'Tử Vân', '011a': 'Thanh Vân', '087a': 'Ngân Sương', '058a': 'Hồng Liên', '062a': 'Phong Vũ' };
  NH.SLOT = { mu: 'hd', ao: 'bd', quan: 'le' };
  // chọn bộ theo cấp + phẩm (mỗi 7 cấp lên một bậc, Lạc Hồng / Truyền Thuyết lên thêm), lệch ngẫu nhiên ±1 cho đa dạng
  NH.pick = (lv, q, seed) => { const r = seed != null ? seed : Math.random(); const i = Math.floor((lv || 1) / 7) + (q >= 3 ? 1 : 0) + (q >= 4 ? 1 : 0) + (r < 0.25 ? -1 : r > 0.75 ? 1 : 0);
    return NH.LADDER[Math.max(0, Math.min(NH.LADDER.length - 1, i))]; };
  // phần hiển thị của một món: it.v ('p:<mã>' | 'o:<bộ>'); áo cũ chỉ có it.o (bộ môn phái) → áo của bộ đó
  NH.vis = (it, fac) => { if (!it) return ''; if (it.v) return it.v; if (it.s === 'ao' && it.o && it.o !== fac && NH.SPLIT[it.o]) return 'o:' + it.o; return ''; };
  // bản 243: mặc lẻ nón / quần khác bộ thì hở khúc giữa → chỉ ÁO quyết định ngoại hình, và đổi TRỌN BỘ (đầu + thân + chân cùng một bộ)
  NH.lookOf = (S, fac) => { const e = (S && S.equip) || {}, bd = NH.vis(e.ao, fac), hd = bd, le = bd, w = NH.wvis ? NH.wvis(e.vk, fac) : '';
    if (!hd && !bd && !le && !w) return fac; return fac + '#hd=' + hd + ';bd=' + bd + ';le=' + le + ';w=' + w; };

  // ---------------- gói phần (HTTP Range: đầu gói trước, rồi đúng khúc cần) ----------------
  const PACKS = {};
  function pack(sex) {
    const f = sex === 'F' ? 'nu' : 'nam'; if (PACKS[f]) return PACKS[f];
    const url = VL().base + 'eq/' + f + '.wasm';
    const whole = () => fetch(url).then(r => { if (!r.ok) throw new Error('Không tải được gói ngoại hình ' + f); return r.arrayBuffer(); })
      .then(buf => { const n = new DataView(buf).getUint32(0, true); return { head: JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), base: 4 + n, buf, url }; });
    return PACKS[f] = fetch(url, { headers: { Range: 'bytes=0-16383' } }).then(async r => {
      if (!r.ok) throw new Error('Không tải được gói ngoại hình ' + f);
      let b = await r.arrayBuffer(); if (r.status !== 206) { const n = new DataView(b).getUint32(0, true); return { head: JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), base: 4 + n, buf: b, url }; }
      const n = new DataView(b).getUint32(0, true);
      if (n + 4 > b.byteLength) { const r2 = await fetch(url, { headers: { Range: 'bytes=0-' + (n + 3) } }); b = await r2.arrayBuffer(); if (r2.status !== 206) { return { head: JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), base: 4 + n, buf: b, url }; } }
      return { head: JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), base: 4 + n, url, cache: {} };
    }).catch(e => { console.warn('ngoai_hinh: tải từng khúc không được, tải cả gói', e && e.message); return whole(); });
  }
  async function range(P, o, l) {
    if (P.buf) return P.buf.slice(P.base + o, P.base + o + l);
    const k = o + ':' + l; if (P.cache[k]) return P.cache[k];
    return P.cache[k] = fetch(P.url, { headers: { Range: 'bytes=' + (P.base + o) + '-' + (P.base + o + l - 1) } }).then(async r => {
      const b = await r.arrayBuffer(); if (r.status === 206 && b.byteLength === l) return b;
      if (b.byteLength >= P.base + o + l) { P.buf = b; return b.slice(P.base + o, P.base + o + l); }
      throw new Error('ngoai_hinh: khúc sai độ dài');
    });
  }
  const TEX = {};
  function packTex(sex, P, i) {
    const k = sex + i; if (TEX[k]) return TEX[k];
    const t = P.head.tex[i];
    return TEX[k] = range(P, t[0], t[1]).then(b => new Promise(res => {
      const url = URL.createObjectURL(new Blob([b], { type: 'image/webp' }));
      const tx = new THREE.TextureLoader().load(url, () => { URL.revokeObjectURL(url); res(tx); }, undefined, () => res(tx));
      tx.flipY = false; tx.encoding = THREE.sRGBEncoding; tx.anisotropy = 4; tx.alpha = !!t[2]; tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
    }));
  }
  const PG = {};
  function packPart(sex, code, part) {
    const k = sex + code + part; if (PG[k]) return PG[k];
    return PG[k] = pack(sex).then(async P => {
      const E = P.head.parts[code + '_' + part]; if (!E) throw new Error('Gói ngoại hình thiếu ' + code + '_' + part);
      const b = await range(P, E.o, E.l), nv = E.nv; let o = 0;
      const f = n => { const a = new Float32Array(b, o, n); o += n * 4; return a; };
      const pos = f(nv * 3), nrm = f(nv * 3), uv = f(nv * 2), sw = f(nv * 4), si = new Uint8Array(b, o, nv * 4); o += nv * 4;
      const idx = new Uint16Array(b, o, E.nf * 3);
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(Uint16Array.from(si), 4));
      g.setIndex(new THREE.BufferAttribute(Uint16Array.from(idx), 1)); g.computeBoundingBox(); g.computeBoundingSphere();
      const texs = await Promise.all(E.g.map(x => packTex(sex, P, x[2])));
      E.g.forEach((x, i) => g.addGroup(x[0], x[1], i));
      return { g, texs };
    });
  }
  // ---------------- phần của một bộ môn phái khác ----------------
  const OG = {};
  function outfitGeo(fac, sex, body) {
    const k = fac + sex; if (OG[k]) return OG[k];
    return OG[k] = VL().loadOutfit(fac).then(J => {
      const M = J && J.models[sex]; if (!M || !J.texO) throw new Error('Thiếu bộ ' + fac);
      const buf = M._f ? null : Uint8Array.from(atob(M.b64), c => c.charCodeAt(0)).buffer, nv = M.nv;
      const f = M._f || new Float32Array(buf, 0, nv * 12), u = M._u || new Uint16Array(buf, nv * 48, nv * 4 + M.nf * 3);
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(f.slice(0, nv * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(f.slice(nv * 3, nv * 6), 3));
      g.setAttribute('uv', new THREE.BufferAttribute(f.slice(nv * 6, nv * 8), 2)); g.setAttribute('skinWeight', new THREE.BufferAttribute(f.slice(nv * 8, nv * 12), 4));
      g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(u.slice(0, nv * 4), 4)); g.setIndex(new THREE.BufferAttribute(u.slice(nv * 4), 1)); g.computeBoundingBox(); g.computeBoundingSphere();
      setGroups(g, (NH.SPLIT[fac] || {})[sex], M.nf);
      return { g, tex: (J.texM && J.texM[sex]) || J.texO, body: M.body };
    });
  }
  function setGroups(g, sp, nf) {
    g.clearGroups(); if (!sp) { g.addGroup(0, nf * 3, 0); return false; }
    g.addGroup(0, sp[0] * 3, 0); g.addGroup(sp[0] * 3, (sp[1] - sp[0]) * 3, 1); g.addGroup(sp[1] * 3, (nf - sp[1]) * 3, 2); return true;
  }
  const HIDE = new THREE.MeshBasicMaterial({ visible: false });
  function matFrom(base, map) {
    const m = base.clone(); m.map = map; m.skinning = true; if (map && map.alpha) { m.alphaTest = 0.35; } m.needsUpdate = true; return m;
  }
  function attach(a, g, mats) {
    const sm = new THREE.SkinnedMesh(g, mats); sm.frustumCulled = false; sm.castShadow = true; sm.renderOrder = a.mesh.renderOrder;
    a.mesh.add(sm); sm.bind(a.mesh.skeleton, new THREE.Matrix4()); (a._nh = a._nh || []).push(sm); return sm;
  }
  // ---------------- chuỗi ngoại hình ----------------
  NH.parse = s => { const o = {}; String(s || '').split('#')[1]?.split(';').forEach(kv => { const [k, v] = kv.split('='); if (k && v) o[k] = v; }); return o; };
  // mặc: a = VLActor (đã có bộ môn phái làm thân gốc)
  NH.dress = async function (a, look, sex, fac) {
    if (!a || !a.mesh || !a.mesh.skeleton) return a;
    const spec = NH.parse(look); sex = sex === 'F' ? 'F' : 'M';
    const of = a.opt && a.opt.outfit ? a.opt.outfit.fac : null, nf = a.mesh.geometry.index ? a.mesh.geometry.index.count / 3 : 0;
    const want = ['hd', 'bd', 'le'].filter(p => spec[p] && spec[p] !== 'o:' + of);
    if (!want.length && !spec.w) return a;
    // thân gốc: chia 3 nhóm để ẩn riêng phần bị thay
    const base = Array.isArray(a.mesh.material) ? a.mesh.material[0] : a.mesh.material;
    const ok = of && setGroups(a.mesh.geometry, (a.mesh.geometry.userData && a.mesh.geometry.userData.split) || (NH.SPLIT[of] || {})[sex], nf);   // bản 343: bản cao của trang phục mang mặt cắt riêng
    if (!ok) return a;   // thân gốc không chia được (áo tân thủ VLTK2): giữ nguyên
    const mats = [base, base, base];
    const jobs = want.map(async p => {
      const v = spec[p];
      try {
        const key = a.d && a.d.key;   // bản 358: gói Nguyệt Ảnh (p:) làm cho thân Nữ dễ thương body3 — không mặc lên thân khác; phần của bộ khác (o:) phải cùng thân
        if (v.slice(0, 2) === 'p:') { if (sex === 'F' && key !== 'body3') return; const P = await packPart(sex, v.slice(2), p); attach(a, P.g, P.texs.map(t => matFrom(base, t))); }
        else if (v.slice(0, 2) === 'o:') { const O = await outfitGeo(v.slice(2), sex); if (O.body && key && O.body !== key) return; const m = matFrom(base, O.tex), arr = [HIDE, HIDE, HIDE]; arr[PI[p]] = m; attach(a, O.g, arr); }
        else return;
        mats[PI[p]] = HIDE;
      } catch (e) { console.warn('ngoai_hinh', e); }
    });
    await Promise.all(jobs);
    a.mesh.material = mats;
    if (spec.w && NH.weapon) { try { await NH.weapon(a, spec.w, sex); } catch (e) { console.warn('vu_khi', e); } }
    return a;
  };
})();
