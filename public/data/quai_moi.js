/* =====================================================================
   quai_moi.js — ĐA DẠNG QUÁI THÚ (bản 76)
   • Mô hình thú lấy từ Nguyệt Ảnh, đã đổi màu nhẹ, gói trong assets/mob/thu1.wasm (Văn Lang) và thu2.wasm (các bản đồ sau)
     (công cụ: _tools/quai/export_na_mob.py xuất ra _tools/quai/mob_src, _tools/quai/pack_mob.py gói lại).
   • Nhuộm thêm lúc chạy bằng hậu tố "@rrggbb" sau khóa mô hình: mỗi kênh/128 là hệ số sáng nhìn thấy
     (vd. 'mob/chohoang@c88458' = chó rừng xám nhuộm nâu đỏ thành chó sói lửa; 'q008@1e2228' = hổ nhuộm đen thành báo đen).
   • Gán lại hình cho các quái thú cũ, GIỮ NGUYÊN MÃ (nhiệm vụ đang làm dở không hỏng). Mỗi bản đồ một bộ thú riêng:
       Văn Lang   : Hồ Ly, Sói Xám, Sói Đầu Đàn, Mãnh Hổ (giữ) · Lợn Rừng (thay Hôi Hùng)
       Cổ Loa     : Chó Sói Lửa, Nai Rừng, ★ Hổ Mang Chúa (thay Sói Hoang, Gấu Ngựa, Hổ Xám)
       Mê Linh    : Báo Đen, Khỉ Rừng Cọ (thay Hổ, Sói Rừng Cọ) · thêm Ong Vò Vẽ (Đồi Sim), Chó Săn Hắc Vân (trại)
       Dạ Trạch   : Trăn Đầm, Kỳ Đà (thay Sói Đói, Gấu Ven Đầm) · thêm Oan Hồn (Gò Nhất Dạ)
       Bạch Đằng  : Hổ Rừng Lim (giữ) · thêm Tê Tê Vảy Sắt (Rừng Lim), Dơi Hang (Hòn Mây)
   • Mọi quái đi nhanh hơn 25% (SPEED).
   • Bản 95: 28 quái hình người (Hắc Vân Hội, âm hồn, yêu tinh…) dùng mô hình người của Nguyệt Ảnh — lính giáp gai, cướp núi,
     hải tặc, thích khách áo đen, nữ độc sư, hồn ma… kèm vũ khí riêng — thay cho thân + áo môn phái của người chơi.
     Gói assets/mob/nguoi1/2/3.wasm theo chặng; thu1.wasm gộp thêm 3 thú Võ Lâm 2 cũ (q003, q004, q008).
   • Bản 96: THÚ CƯỠI ở cuối tệp này (trang game chạm giới hạn 511 tệp nên không tách tệp riêng); mô hình 5 ngựa Nguyệt Ảnh,
     gấu ngựa, bạch hổ (mob/tc_*) gói chung trong thu2.wasm.
   Nạp ngay trước game.js (sau mọi tệp khai báo HK.MOBDEF).
   ===================================================================== */
(function (HK) {
  'use strict';
  const VL = HK.VL, SPEED = 1.25;

  // ---- gói mô hình thú (trang game giới hạn số tệp): thu1.wasm = thú Văn Lang (nhẹ, tải ngay), thu2.wasm = các con còn lại
  //      (chỉ tải khi tới bản đồ có chúng). [u32 dài phần đầu][JSON { khóa: { meta, h16:[vị trí, số], u16:[vị trí, số], png:[vị trí, số byte] } }][dữ liệu]; số thực lưu float16
  // bản 95: thu1 gộp luôn 3 thú Võ Lâm 2 cũ (q003 hồ ly, q004 sói, q008 hổ — trước là 9 tệp rời); quái hình người Nguyệt Ảnh
  // 'mob/ng_*' chia 3 gói theo chặng: nguoi1 (Cổ Loa, Mê Linh), nguoi2 (Dạ Trạch, Vượt Ải), nguoi3 (Bạch Đằng, Đông Đoài)
  const IN1 = { 'mob/lonrung': 1, 'mob/q003': 1, 'mob/q004': 1, 'mob/q008': 1, 'mob/tc_trau': 1 }, PACKS = {}; let H16 = null;
  const NG = {
    nguoi1: 'thichkhach daothu tasu hontd bachke docsu thuongbinh nothu huusu',
    nguoi2: 'thuytac thambao matroi phuthuy thuybinh cungthu thuysu aichu',
    nguoi3: 'lamtac thuyquy docthuy haitac hoatieu haichu tusi dodoc hoatieutr hvtk hvlt' };
  const NGP = {}; for (const f in NG) for (const k of NG[f].split(' ')) NGP['mob/ng_' + k] = f;
  const LEGACY = { q003: 'mob/q003', q004: 'mob/q004', q008: 'mob/q008', q009: 'mob/lonrung' };   // q009 (gấu) đã bỏ, không còn quái nào dùng
  // bản 98: tải TỪNG PHẦN gói bằng HTTP Range — đầu gói (bảng mục) trước, rồi chỉ những con cần dùng. Máy chủ không hỗ trợ Range
  // (trả 200 cả tệp) hoặc dữ liệu trả về sai độ dài thì dùng cả tệp như cũ. Nhờ vậy thú cưỡi gói chung thu2.wasm mà không làm nặng bản đồ.
  function pack(key) {
    const f = IN1[key] ? 'thu1' : NGP[key] || 'thu2';
    if (PACKS[f]) return PACKS[f];
    const url = VL.base + 'mob/' + f + '.wasm', fail = r => new Error('Không tải được gói thú ' + f + ' (' + r.status + ')');
    const full = () => fetch(url).then(r => { if (!r.ok) throw fail(r); return r.arrayBuffer(); }).then(buf => {
      const n = new DataView(buf).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n)));
      return { head, buf, base: 4 + n, url };
    });
    return PACKS[f] = fetch(url, { headers: { Range: 'bytes=0-65535' } }).then(async r => {
      if (!r.ok) throw fail(r);
      let buf = await r.arrayBuffer();
      if (r.status !== 206) { const n = new DataView(buf).getUint32(0, true); return { head: JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), buf, base: 4 + n, url }; }
      const n = new DataView(buf).getUint32(0, true);
      if (n + 4 > buf.byteLength) { const r2 = await fetch(url, { headers: { Range: 'bytes=0-' + (n + 3) } }); buf = await r2.arrayBuffer(); if (r2.status !== 206 && buf.byteLength < n + 4) throw fail(r2); }
      return { head: JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), base: 4 + n, url, part: {} };
    }).catch(e => { console.warn('quai_moi: tải từng phần không được, tải cả gói', f, e && e.message); return full(); });
  }
  // lấy dữ liệu của một mục (h16, u16, png nằm liền nhau) → { buf, at } với at = vị trí đầu mục trong gói (so với base)
  function need(P, key) {
    if (P.buf) return Promise.resolve({ buf: P.buf, at: -P.base });
    if (P.part[key]) return P.part[key];
    const E = P.head[key], segs = ['h16', 'u16', 'png'].filter(k => E[k]).map(k => [E[k][0], E[k][0] + E[k][1] * (k === 'png' ? 1 : 2)]);
    const s = Math.min(...segs.map(x => x[0])), e = Math.max(...segs.map(x => x[1]));
    const whole = () => P.whole || (P.whole = fetch(P.url).then(r => r.arrayBuffer()).then(b => { P.buf = b; return { buf: b, at: -P.base }; }));
    return P.part[key] = fetch(P.url, { headers: { Range: 'bytes=' + (P.base + s) + '-' + (P.base + e - 1) } }).then(async r => {
      const buf = await r.arrayBuffer();
      if (r.status === 206 && buf.byteLength === e - s) return { buf, at: s };
      if (buf.byteLength >= P.base + e) { P.buf = buf; return { buf, at: -P.base }; }   // máy chủ trả cả tệp
      return whole();   // trả về sai độ dài (nén, cắt…) → tải cả gói
    }).catch(() => whole());
  }
  function half() {   // bảng giải float16 -> float32
    if (H16) return H16; H16 = new Float32Array(65536);
    for (let u = 0; u < 65536; u++) { const e = (u >> 10) & 31, f = u & 1023, s = u >> 15 ? -1 : 1; H16[u] = e === 0 ? s * f * 5.960464477539063e-8 : e === 31 ? 0 : s * (1 + f / 1024) * Math.pow(2, e - 15); }
    return H16;
  }
  function fromPack(key) {
    return pack(key).then(async P => {
      const E = P.head[key]; if (!E) throw new Error('Gói thú không có ' + key);
      // bản 98: "ref" = mượn cả hình học + động tác của mục khác (cùng lưới, khác ảnh); "animFrom" = mượn khối động tác (cùng bộ xương)
      const gk = E.ref || key, G = P.head[gk], rk = G.animFrom, meta = E.meta, T = half();
      const [dE, dG, dR] = await Promise.all([need(P, key), need(P, gk), rk ? need(P, rk) : null]);
      let hs = new Uint16Array(dG.buf, G.h16[0] - dG.at, G.h16[1]);
      if (rk) { const R = P.head[rk], a0 = R.meta.anims[0].offset, ra = new Uint16Array(dR.buf, R.h16[0] - dR.at + a0 * 2, R.h16[1] - a0), c = new Uint16Array(hs.length + ra.length); c.set(hs); c.set(ra, hs.length); hs = c; }
      const f32 = new Float32Array(hs.length);
      for (let i = 0; i < f32.length; i++) f32[i] = T[hs[i]];
      const u16 = new Uint16Array(dG.buf, G.u16[0] - dG.at, G.u16[1]);
      const url = URL.createObjectURL(new Blob([new Uint8Array(dE.buf, E.png[0] - dE.at, E.png[1])], { type: 'image/png' }));
      return new Promise(res => { const t = new THREE.TextureLoader().load(url, () => { URL.revokeObjectURL(url); res(t); }, undefined, () => res(t)); }).then(tex => {
        tex.encoding = THREE.sRGBEncoding; tex.flipY = false; tex.needsUpdate = true;
        const nv = meta.nv, nb = meta.nb; let o = 0; const take = c => f32.subarray(o, o += c);
        const pos = take(nv * 3), nrm = take(nv * 3), uv = take(nv * 2), sw = take(nv * 4), inv = take(nb * 16);
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nrm, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
        geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(u16.slice(0, nv * 4), 4)); geo.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
        geo.setIndex(new THREE.BufferAttribute(u16.slice(nv * 4), 1)); geo.computeBoundingBox();
        const matl = new THREE.MeshLambertMaterial({ map: tex, skinning: true, alphaTest: 0.35, side: THREE.DoubleSide });
        const h = meta.height || (geo.boundingBox.max.y - geo.boundingBox.min.y);
        return { key, meta, f32, nb, geo, matl, h, inv: Array.from({ length: nb }, (_, i) => new THREE.Matrix4().fromArray(inv, i * 16)) };
      });
    });
  }

  // ---- nạp mô hình: 'mob/…' lấy từ gói; hậu tố @rrggbb = nhuộm màu (dùng chung hình học, chỉ nhân bản vật liệu) ----
  if (VL && !VL._tintL) {
    const L0 = VL.loadModel; VL._tintL = true;
    VL.loadModel = function (k) {
      if (typeof k !== 'string' || k.slice(0, 4) === 'glb/') return L0.apply(this, arguments);   // 'glb/…~h30' là kiểu riêng của glb.js, không đụng
      { const j = k.indexOf('@'), b0 = j < 0 ? k : k.slice(0, j); if (LEGACY[b0]) return VL.loadModel(LEGACY[b0] + (j < 0 ? '' : k.slice(j))); }
      const i = k.indexOf('@'), b = i < 0 ? k : k.slice(0, i), mob = b.slice(0, 4) === 'mob/';
      if (i < 0 && !mob) return L0.apply(this, arguments);
      if (VL.models[k]) return VL.models[k];
      const p = mob ? (VL.models[b] = VL.models[b] || fromPack(b)) : Promise.resolve(L0.call(this, b));
      if (i < 0) return p;
      // '@rrggbb' nhuộm màu; thêm 'gNN' = hồn ma vẽ mờ (độ đục 0.NN, tự sáng lam lục), vd. 'mob/ng_matroi@a8d8d0g55'
      const tail = k.slice(i + 1), n = parseInt(tail.slice(0, 6), 16), gm = /g(\d\d)/.exec(tail), lin = c => Math.pow(c / 128, 2.2);
      return VL.models[k] = p.then(d => {
        if (!d) return d;
        const m = d.matl.clone(); m.color.setRGB(lin((n >> 16) & 255), lin((n >> 8) & 255), lin(n & 255));
        if (gm) { m.transparent = true; m.opacity = +gm[1] / 100; m.depthWrite = false; m.alphaTest = 0.05; if (m.emissive) m.emissive.setHex(0x163a3a); }
        return Object.assign({}, d, { key: k, matl: m });
      });
    };
  }

  const D = HK.MOBDEF = HK.MOBDEF || {};
  const set = (id, o) => { D[id] = Object.assign({}, D[id] || {}, o); delete D[id].outfit; };

  // ---- Văn Lang: Hôi Hùng -> Lợn Rừng (ủi măng tre của làng) ----
  set('gau', { name: 'Lợn Rừng', model: 'mob/lonrung', sc: 64, hp: 1.9, atk: 1.3, reach: 115, speed: 0.085, rad: 50, aggro: 300 });

  // ---- Cổ Loa, Bãi Lau Tây Nam ----
  set('soihoang', { name: 'Chó Sói Lửa', model: 'mob/chohoang@c88458', sc: 80, hp: 1.3, atk: 1.25, reach: 115, speed: 0.125, rad: 42, aggro: 360 });
  set('gaungua', { name: 'Nai Rừng', model: 'mob/hoang@806048', sc: 76, hp: 2.1, atk: 1.35, reach: 120, speed: 0.1, rad: 50, aggro: 280 });
  set('hoxam', { name: 'Hổ Mang Chúa', model: 'mob/hmang@383430', sc: 72, hp: 3.4, atk: 1.75, reach: 150, speed: 0.1, rad: 58, elite: true, aggro: 360 });

  // ---- Mê Linh ----
  set('hocoi', { name: 'Báo Đen Rừng Cọ', model: 'q008@1e2228', sc: 64, hp: 2.0, atk: 1.5, reach: 135, speed: 0.115, rad: 58, aggro: 340 });
  set('soicoi', { name: 'Khỉ Rừng Cọ', model: 'mob/khi', sc: 68, hp: 1.25, atk: 1.25, reach: 110, speed: 0.12, rad: 40, aggro: 340 });
  set('ongsim', { name: 'Ong Vò Vẽ', model: 'mob/ong', sc: 62, hp: 1.0, atk: 1.5, reach: 125, speed: 0.13, rad: 34, aggro: 380 });
  set('chosan', { name: 'Chó Săn Hắc Vân', model: 'mob/ngao@7a7488', sc: 66, hp: 1.5, atk: 1.45, reach: 120, speed: 0.13, rad: 42, aggro: 420 });

  // ---- Dạ Trạch ----
  set('soidam', { name: 'Trăn Đầm', model: 'mob/hmang@b09070', sc: 62, hp: 1.5, atk: 1.3, reach: 130, speed: 0.1, rad: 46, aggro: 340 });
  set('gaudam', { name: 'Kỳ Đà Ven Đầm', model: 'mob/kynhong@6a6050', sc: 88, hp: 2.3, atk: 1.45, reach: 125, speed: 0.09, rad: 54, aggro: 300 });
  set('oanhon', { name: 'Oan Hồn Gò Nhất Dạ', model: 'mob/oanhon@70a8a0', sc: 68, hp: 1.4, atk: 1.55, reach: 135, speed: 0.11, rad: 38, aggro: 380 });

  // ---- Bạch Đằng ----
  set('tete', { name: 'Tê Tê Vảy Sắt', model: 'mob/sammet', sc: 46, hp: 2.6, atk: 1.5, reach: 130, speed: 0.09, rad: 58, aggro: 320 });
  set('doihang', { name: 'Dơi Hang Mây', model: 'mob/doi', sc: 76, hp: 1.3, atk: 1.6, reach: 135, speed: 0.13, rad: 36, aggro: 420 });

  // ---- bản 95: QUÁI HÌNH NGƯỜI dùng mô hình Nguyệt Ảnh (trước mặc áo môn phái của người chơi, nhìn như người chơi) ----
  //      giữ nguyên mã quái và chỉ số; chỉ đổi hình + cỡ (mô hình to sẵn thì hạ sc cho cân với người chơi). Công cụ: _tools/quai/export_na_nguoi.py
  const NGUOI = [
    // Cổ Loa
    ['thichkhach', 'ng_thichkhach', 60], ['daothu', 'ng_daothu', 64], ['tasu', 'ng_tasu', 70],
    ['hontd', 'ng_hontd@b8c8e8g60', 50], ['bachke', 'ng_bachke', 60],
    // Mê Linh
    ['docsu', 'ng_docsu', 62], ['thuongbinh', 'ng_thuongbinh', 54], ['nothu', 'ng_nothu', 62], ['huusu', 'ng_huusu', 72],
    // Dạ Trạch
    ['thuytac', 'ng_thuytac', 64], ['thambao', 'ng_thambao', 62], ['matroi', 'ng_matroi@a8d8d0g55', 58], ['phuthuy', 'ng_phuthuy', 64],
    ['hvthuybinh', 'ng_thuybinh', 66], ['cungthu', 'ng_cungthu', 62], ['thuysu', 'ng_thuysu', 72],
    // Bạch Đằng
    ['lamtac', 'ng_lamtac', 64], ['thuyquy', 'ng_thuyquy', 64], ['docthuy', 'ng_docthuy', 62], ['haitac', 'ng_haitac', 58], ['hoatieu', 'ng_hoatieu', 62],
    ['haichu', 'ng_haichu', 66], ['tusi', 'ng_tusi', 66], ['dodoc', 'ng_dodoc', 68], ['hoatieutr', 'ng_hoatieutr', 64],
    // Vượt Ải, Hắc Vân ở chiến trường Đông Đoài (quân hai phe giữ áo phe)
    ['aichu', 'ng_aichu', 72], ['dd_hvtk', 'ng_hvtk', 64], ['dd_hvlt', 'ng_hvlt', 66]];
  function nguoi() { for (const [id, k, sc] of NGUOI) { const m = D[id]; if (m && (m.outfit || m.model !== 'mob/' + k)) set(id, { model: 'mob/' + k, sc }); } }
  nguoi(); document.addEventListener('DOMContentLoaded', nguoi);   // dong_doai.js nạp sau tệp này

  // ---- quái đi nhanh hơn ----
  function faster() { for (const k in D) { const m = D[k]; if (m && !m._spd && m.speed) { m.speed *= SPEED; m._spd = 1; } } }
  faster(); document.addEventListener('DOMContentLoaded', faster);   // (chạy sau nguoi() vì đăng ký sau)
})(window.HK);

/* =====================================================================
   THÚ CƯỠI (bản 96)
   • Người cưỡi dùng sẵn động tác cưỡi ngựa của thân Võ Lâm 2 (rst đứng, rwlk đi, rrun phi — có trong body0, body2),
     nên mọi môn phái, cả nam lẫn nữ, đều ngồi đúng tư thế, tay vẫn cầm binh khí của phái.
   • Thú: 5 ngựa Nguyệt Ảnh (gói chung trong assets/mob/thu2.wasm, có động tác "cưỡi ngựa đứng / đi / phi" riêng, xem
     _tools/quai/export_na_thucuoi.py) + gấu, hổ, sói, hươu, heo rừng, tê tê lấy từ các gói thú sẵn có, phóng to cho vừa người ngồi.
   • Lên / xuống: phím R, nút ngựa cạnh vòng chiêu, hoặc bảng Thú cưỡi (nút ngựa trên thanh chức năng).
     Đang cưỡi mà ra chiêu, khinh công, ngồi thiền… thì tự xuống; đi tiếp (không còn mục tiêu, sau 2,5 giây) thì tự lên lại.
   • Cưỡi thì chạy nhanh hơn (spd), bị đánh không bị giật ngã. Nhận thử mọi thú cưỡi trong Thẻ GM.
   • Lưu trong hồ sơ nhân vật: S.tc = { own: [mã…], cur: mã đang chọn, ride: có đang cưỡi không }.
   • Bản 97: xếp lại theo ý người chơi — thưởng chương: Trâu (xong Chương 1), Ngựa Nâu (3), Ngựa Hồng (5), Bạch Mã (7);
     giữ Chiến Mã Giáp Vàng, Ngựa Sắt Phù Đổng, Mãnh Hổ, Bạch Hổ; thêm voi (Voi Rừng, Voi Chiến, Bạch Tượng, Voi Chín Ngà).
     Trâu, voi lấy từ Võ Lâm 2 (\image\animal\006, \image\enemy\167); bỏ heo, gấu, hươu, sói, tê tê.
   Chạy lúc DOMContentLoaded (tức là sau game.js, vì tệp này nạp trước game.js).
   ===================================================================== */
(function () {
  function thuCuoi(HK) {
  'use strict';
  const VL = HK.VL, WD = HK.world, $ = id => document.getElementById(id);
  if (!VL || !WD) return;

  // ---- danh sách thú cưỡi ----
  //  sc: cỡ (× VL.S) · lift: nâng người ngồi lên cho khớp yên (đơn vị thế giới) · fwd: dời thú ra trước (+) / sau (−) so với người ngồi
  //  spd: hệ số tốc độ chạy · rate: tốc độ động tác chạy của thú · q: phẩm (0 thường … 4 truyền thuyết)
  const Q = [['Thường', '#d9d1bf'], ['Tốt', '#86d86c'], ['Quý', '#62aefc'], ['Hiếm', '#c787ff'], ['Truyền thuyết', '#ffb547']];
  //  ch: phần thưởng khi hoàn thành chương (không có = chỉ nhận qua Thẻ GM, chưa mở cách nhận trong game)
  const LIST = [
    { id: 'trau', name: 'Trâu', model: 'mob/tc_trau', sc: 1.5, lift: -12, fwd: 8, spd: 1.2, rate: 1.0, q: 0, ch: 1, d: 'Trâu cày của làng Văn Lang, yên thêu sen, chiếu cuộn sau lưng — con trâu là đầu cơ nghiệp. Chậm mà chắc, lội ruộng không sợ lầy.' },
    { id: 'nguanau', name: 'Ngựa Nâu', model: 'mob/tc_ngua1', sc: 0.92, lift: 0, fwd: 6, spd: 1.3, rate: 1.7, q: 1, ch: 3, d: 'Ngựa thồ của nghĩa quân Mê Linh, hiền lành, bền sức.' },
    { id: 'nguahong', name: 'Ngựa Hồng', model: 'mob/tc_ngua2', sc: 0.92, lift: 0, fwd: 6, spd: 1.35, rate: 1.7, q: 1, ch: 5, d: 'Lông hồng, yên chạm đồng, khoác chăn lam.' },
    { id: 'bachma', name: 'Bạch Mã', model: 'mob/tc_ngua3', sc: 0.92, lift: 0, fwd: 6, spd: 1.4, rate: 1.75, q: 2, ch: 7, d: 'Ngựa trắng đeo giáp ngọc bích, chạy nhẹ như gió.' },
    { id: 'kimgiap', name: 'Chiến Mã Giáp Vàng', model: 'mob/tc_ngua4', sc: 0.92, lift: 0, fwd: 6, spd: 1.45, rate: 1.8, q: 3, d: 'Ngựa chiến khoác giáp vảy vàng của tướng lĩnh.' },
    { id: 'nguasat', name: 'Ngựa Sắt Phù Đổng', model: 'mob/tc_ngua5', sc: 0.95, lift: 0, fwd: 6, spd: 1.5, rate: 1.85, q: 4, d: 'Ngựa giáp sắt đen như ngựa sắt của Thánh Gióng.' },
    { id: 'manhho', name: 'Mãnh Hổ', model: 'q008', sc: 1.2, lift: -8, fwd: 0, spd: 1.45, rate: 1.3, q: 3, d: 'Hổ vằn rừng già, một tiếng gầm vang cả thung lũng.' },
    { id: 'bachho', name: 'Bạch Hổ', model: 'mob/tc_bachho', sc: 1.25, lift: -4, fwd: 0, spd: 1.5, rate: 1.3, q: 4, d: 'Hổ trắng trăm năm có một, chỉ theo người có đức.' },
    // bản 98: voi thú cưỡi Võ Lâm 2 người chơi tự làm (image\player: xiang, voidv1–5, voihg1–5, voi9nga) — động tác cưỡi riêng của voi;
    //         người ngồi trong đoạn cưỡi voi cao ~343 (ngựa 159) → lift = 343·sc − 159
    { id: 'voichien', name: 'Voi Chiến Giáp Tím', model: 'mob/tc_voixiang', sc: 0.9, lift: 150, fwd: 15, spd: 1.35, rate: 1, q: 2, d: 'Voi chiến khoác giáp tím viền đồng, ngà bịt đồng.' },
    { id: 'voingoc', name: 'Voi Giáp Ngọc Bích', model: 'mob/tc_voidv1', sc: 0.9, lift: 150, fwd: 15, spd: 1.35, rate: 1, q: 2, d: 'Giáp xanh ngọc bích chạm hoa văn trống đồng.' },
    { id: 'voikim', name: 'Voi Giáp Kim Hoàng', model: 'mob/tc_voidv2', sc: 0.9, lift: 150, fwd: 15, spd: 1.4, rate: 1, q: 3, d: 'Giáp vàng rực, voi của tướng cầm quân.' },
    { id: 'voihuyen', name: 'Voi Giáp Huyền Hỏa', model: 'mob/tc_voidv3', sc: 0.9, lift: 150, fwd: 15, spd: 1.4, rate: 1, q: 3, d: 'Giáp đen viền lửa đỏ, ra trận như bóng đêm.' },
    { id: 'voimenlam', name: 'Voi Giáp Men Lam', model: 'mob/tc_voidv4', sc: 0.9, lift: 150, fwd: 15, spd: 1.4, rate: 1, q: 3, d: 'Giáp trắng vẽ lam như men gốm cổ.' },
    { id: 'bachtuong', name: 'Bạch Tượng', model: 'mob/tc_voidv5', sc: 0.9, lift: 150, fwd: 15, spd: 1.45, rate: 1, q: 3, d: 'Voi trắng hiếm có — điềm lành của xứ sở, khoác giáp đỏ thếp vàng.' },
    { id: 'voingudo', name: 'Voi Ngự Giáp Đỏ', model: 'mob/tc_voihg1', sc: 0.9, lift: 150, fwd: 15, spd: 1.4, rate: 1, q: 3, d: 'Voi ngự trong đoàn rước, giáp đỏ son thếp vàng.' },
    { id: 'voingubac', name: 'Voi Ngự Giáp Bạc', model: 'mob/tc_voihg2', sc: 0.9, lift: 150, fwd: 15, spd: 1.4, rate: 1, q: 3, d: 'Giáp thép bạc chạm hoa văn, voi hộ giá.' },
    { id: 'voingucam', name: 'Voi Ngự Giáp Cam', model: 'mob/tc_voihg4', sc: 0.9, lift: 150, fwd: 15, spd: 1.4, rate: 1, q: 3, d: 'Giáp cam vằn đen, dữ dằn trước trận.' },
    { id: 'voingulam', name: 'Voi Ngự Giáp Lam', model: 'mob/tc_voihg3', sc: 0.9, lift: 150, fwd: 15, spd: 1.45, rate: 1, q: 4, d: 'Voi ngự giáp lam, mũ giáp cao, đi đầu đoàn rước.' },
    { id: 'voingungoc', name: 'Voi Ngự Giáp Ngọc', model: 'mob/tc_voihg5', sc: 0.9, lift: 150, fwd: 15, spd: 1.45, rate: 1, q: 4, d: 'Voi ngự giáp ngọc lam, mũ giáp cao, đi đầu đoàn rước.' },
    { id: 'voichinnga', name: 'Voi Chín Ngà', model: 'mob/tc_voi9nga', sc: 0.9, lift: 150, fwd: 15, spd: 1.5, rate: 1, q: 4, d: 'Lễ vật Sơn Tinh dâng Vua Hùng cầu hôn Mỵ Nương: voi chín ngà, gà chín cựa, ngựa chín hồng mao.' }];
  const BY = {}; LIST.forEach(m => BY[m.id] = m);
  HK.MOUNTS = LIST;

  // ---- trạng thái ----
  const G = () => HK.game, hero = () => G() && G().hero, S = () => { const g = G(); try { return g && g.dbg && g.dbg.save(); } catch (e) { return null; } };
  const T = () => { const s = S(); if (!s) return null; if (!s.tc || typeof s.tc !== 'object') s.tc = { own: [], cur: null, ride: false }; if (!Array.isArray(s.tc.own)) s.tc.own = [];
    if (s.tc.own.some(id => !BY[id])) { s.tc.own = s.tc.own.filter(id => BY[id]); if (!BY[s.tc.cur]) { s.tc.cur = s.tc.own[0] || null; if (!s.tc.cur) s.tc.ride = false; } }   // bản 97: bỏ heo, gấu, hươu, sói, tê tê
    return s.tc; };
  let on = false, off = false, offT = 0, cur = null, A = null, Aid = null, loading = null, last = performance.now();
  const ACT = {};   // mã -> VL.Actor của thú (giữ lại, đổi qua đổi lại không tải lại)
  const RIDE = { idle: 'rst', run: 'rrun', move: 'rrun', walk: 'rwlk' };
  HK.tc = { list: LIST, riding: () => on && !!A, get: () => cur };   // (grant / choose / toggle gắn thêm ở dưới, để thử từ bảng điều khiển)

  function toast(t) { const h = HK.hud; if (h && h.toast) h.toast(t); }
  function log(t, c) { const h = HK.hud; if (h && h.log) h.log(t, c || 'loot'); }
  function puff() { const h = hero(); if (!h) return; try { HK.fx.dust(h.x, h.z, { n: 14 }); } catch (e) {} try { HK.audio.play('click'); } catch (e) {} }

  // nhân vật: động tác đứng / chạy đổi sang tư thế cưỡi; động tác khác (chiêu, khinh công, ngồi thiền…) thì xuống thú trước
  function wrapModel(m) {
    if (!m || m._tc || typeof m.play !== 'function' || typeof m.real !== 'function' || typeof m.find !== 'function') return; m._tc = true;
    const r0 = m.real, p0 = m.play;
    m.real = function (n) { if (on && A && RIDE[n] && this.find(RIDE[n])) return RIDE[n]; return r0.call(this, n); };
    m.play = function (n, loop, done, rate) {
      if (on && A) { if (n === 'hit') return; if (!RIDE[n]) down(true); }
      return p0.call(this, n, loop, done, rate);
    };
  }
  // nhãn tên trên đầu cao theo người ngồi
  function setLift(h, v, ride) { h.lift = v; if (h.model) { if (h.model._h0 == null) h.model._h0 = h.model.height; h.model.height = h.model._h0 + (ride ? 72 : 0); } }

  async function actorFor(M) {
    if (ACT[M.id]) return ACT[M.id];
    const d = await VL.loadModel(M.model);
    const a = new VL.Actor(d, { scale: (VL.S || 1) * M.sc, names: { idle: ['st'], run: ['run', 'wlk'], move: ['run', 'wlk'], walk: ['wlk', 'run'] } });
    a.mesh.castShadow = true; return ACT[M.id] = a;
  }

  // lên thú
  function up(quiet) {
    const t = T(), h = hero(); if (!t || !h || !h.model || h.dead) return false;
    const M = BY[t.cur] || BY[t.own[0]]; if (!M) { toast('Chưa có thú cưỡi — hoàn thành Chương 1 để nhận Trâu'); return false; }
    t.cur = M.id; t.ride = true; off = false; cur = M; drawAll();
    if (A && Aid === M.id) { mountNow(quiet); return true; }
    const want = M.id;
    loading = actorFor(M).then(a => { loading = null; if (!T().ride || T().cur !== want || off) return; if (A && A !== a) A.remove(); A = a; Aid = want; mountNow(quiet); })
      .catch(e => { loading = null; console.warn('thu_cuoi', e); toast('Không tải được ' + M.name); T().ride = false; drawAll(); });
    return true;
  }
  function mountNow(quiet) {
    const h = hero(); if (!h || !A || !cur) return;
    on = true; wrapModel(h.model); setLift(h, cur.lift, true);
    if (A.root.parent !== HK.R.scene) HK.R.scene.add(A.root);
    A.root.visible = true; A.cur = null; A.play('idle', true);
    h.model.cur = null; h.model.play(h.model._wasRun ? 'run' : 'idle', true);
    if (!quiet) { puff(); log('Lên ' + cur.name + ' — chạy nhanh hơn ' + Math.round((cur.spd - 1) * 100) + '%.'); }
    drawAll();
  }
  // xuống thú: tmp = xuống tạm vì ra chiêu / khinh công (đi tiếp thì tự lên lại)
  function down(tmp) {
    const h = hero(); const was = on; on = false;
    if (A) { A.root.visible = false; if (A.root.parent) A.root.parent.remove(A.root); }
    if (h) { setLift(h, 0, false); if (h.model && was && !tmp) { h.model.cur = null; h.model.play('idle', true); } }
    const t = T(); if (t && !tmp) t.ride = false;
    off = !!tmp; offT = performance.now();
    if (was) puff();
    drawAll();
  }
  function toggle() {
    const t = T(); if (!t) return;
    if (on || (t.ride && !off)) { down(false); return; }
    up();
  }
  function choose(id) {
    const t = T(); if (!t || !BY[id]) return;
    if (!t.own.includes(id)) { const M = BY[id]; toast(M.name + ' — ' + (M.ch ? 'phần thưởng hoàn thành Chương ' + M.ch : 'đổi ở bảng Kỳ Trân')); return; }
    if (on && t.cur === id) { down(false); return; }
    if (on) down(true);
    t.cur = id; t.ride = true; off = false; up();
  }
  function grant(ids) {
    const t = T(); if (!t) return 0; let n = 0;
    for (const id of ids) if (BY[id] && !t.own.includes(id)) { t.own.push(id); n++; }
    if (!t.cur && t.own.length) t.cur = t.own[0];
    drawAll(); return n;
  }

  // ---- bản 97: phần thưởng chương — Trâu (chương 1), Ngựa Nâu (3), Ngựa Hồng (5), Bạch Mã (7) ----
  const CHMAP = { 1: 'vanlang', 2: 'coloa', 3: 'melinh', 4: 'datrach', 5: 'bachdang', 6: 'hoalu', 7: 'thanglong', 8: 'vankiep', 9: 'lamson', 10: 'hoian', 11: 'doban', 12: 'linhnam' };   // bản 240: thêm chương 8–12 (thưởng thú cưỡi gán ở data/trang_bi.js)
  function chDone(n) {
    const TG = HK.THEGIOI, id = CHMAP[n]; if (TG && TG.chapterDone) return TG.chapterDone(id);
    const s = S(), Q = HK.QUESTS || []; let k = -1; for (let i = 0; i < Q.length; i++) if ((Q[i].map || 'vanlang') === id && Q[i].type !== 'travel') k = i;
    return !!(s && s.q && k >= 0 && s.q.i > k);
  }
  // live: vừa xong chương lúc đang chơi (hiện biểu ngữ sau biểu ngữ "Chương N hoàn thành"); không thì chỉ báo nhẹ (hồ sơ cũ đã qua chương)
  function rewards(live) {
    const t = T(); if (!t) return [];
    const got = LIST.filter(M => M.ch && !t.own.includes(M.id) && chDone(M.ch)); if (!got.length) return got;
    const best = got[got.length - 1], prev = BY[t.cur];
    for (const M of got) t.own.push(M.id);
    if (!prev || (prev.ch && prev.q <= best.q)) { t.cur = best.id; if (on) { down(true); off = false; } }   // đang cưỡi thú thưởng cũ thì đổi sang con mới
    const names = got.map(M => M.name).join(', '), chs = got.map(M => M.ch).join(', ');
    for (const M of got) log('Phần thưởng hoàn thành Chương ' + M.ch + ': thú cưỡi ' + M.name + ' — chạy nhanh hơn ' + Math.round((M.spd - 1) * 100) + '%. Bấm R hoặc nút ngựa cạnh vòng chiêu để cưỡi.');
    if (live) setTimeout(() => { const h = HK.hud;
      if (h && h.reward) h.reward({ mount: got.map(M => ({ model: M.model, sc: M.sc, name: M.name, q: M.q, note: 'Phần thưởng hoàn thành Chương ' + M.ch + ' · chạy nhanh hơn ' + Math.round((M.spd - 1) * 100) + '%' })).reverse(), note: 'Bấm R hoặc nút ngựa cạnh vòng chiêu để cưỡi' });
      else if (h && h.banner) h.banner('Nhận thú cưỡi', names, 5200); try { HK.audio.play('quest'); } catch (e) {} }, 6400);
    else toast('Nhận thú cưỡi ' + names + ' — thưởng Chương ' + chs);
    drawAll(); return got;
  }

  Object.assign(HK.tc, { grant, choose, toggle, down: () => down(false), rewards, chDone });

  // ---- mỗi khung hình (trước khi vẽ): đặt thú dưới chân người cưỡi, đổi động tác theo người ----
  function tick() {
    const now = performance.now(), dt = Math.min(100, now - last); last = now;
    const g = G(), h = hero(); if (!g || !g.started || !h || !h.model) return;
    wrapModel(h.model);
    const t = T(); if (!t) return;
    const nm = h.model.cur ? h.model.cur.name : '', moving = nm === 'run' || nm === 'move' || nm === 'walk';
    h.model._wasRun = moving;
    // chưa lên (mới vào bản đồ / vừa đổi nhân vật) hoặc xuống tạm vì đánh: tự lên lại khi đi tiếp
    // bản 280 (chủ dự án): KHÔNG tự lên thú — chỉ lên khi bấm nút Cưỡi / phím R. Đã xuống (vì đánh, khinh công, vào bản đồ mới…) thì đứng dưới đất luôn.
    if (t.ride && !on && !loading) { t.ride = false; off = false; drawAll(); }
    if (!on || !A || !cur) return;
    if (h.dead) { down(true); return; }
    if (A.root.parent !== HK.R.scene) HK.R.scene.add(A.root);
    if (Math.abs(h.lift - cur.lift) > 0.5) setLift(h, cur.lift, true);
    const yaw = h.model.yaw, fx = Math.sin(yaw + Math.PI), fz = Math.cos(yaw + Math.PI), f = cur.fwd || 0;
    A.root.position.set(h.x + fx * f, WD.height(h.x, h.z), h.z + fz * f);
    A.yaw = A.wantYaw = yaw; A.mesh.rotation.y = yaw;
    A.play(moving ? 'run' : 'idle', true); A.rate = moving ? cur.rate : 1;
    A.update(dt);
  }
  // ---- bản 104: người chơi khác thấy thú cưỡi của nhau ----
  // gửi mã thú đang cưỡi trong trạng thái trực tuyến (P.rd); máy kia dựng con thú riêng dưới chân người đó,
  // đổi tư thế người đó sang tư thế cưỡi (rst / rrun) và nâng nhãn tên theo độ cao yên
  const N = HK.net;
  if (N && N.myState && !N._tcRd) { N._tcRd = true; const ms0 = N.myState; N.myState = function () { const P = ms0.apply(this, arguments); if (P && on && A && cur) P.rd = cur.id; return P; }; }
  const PM = new Map(), POOL = {};   // người chơi khác (R trong HK.net.peers) -> { id, a: VL.Actor của thú }; POOL: thú cất lại để dùng lại
  const free = o => { if (!o.a) return; o.a.remove(); (POOL[o.id] = POOL[o.id] || []).push(o.a); o.a = null; };
  let lastP = performance.now();
  function peerActor(M) { const L = POOL[M.id]; if (L && L.length) return Promise.resolve(L.pop()); return Promise.resolve(VL.loadModel(M.model)).then(d => { const a = new VL.Actor(d, { scale: (VL.S || 1) * M.sc, names: { idle: ['st'], run: ['run', 'wlk'], move: ['run', 'wlk'], walk: ['wlk', 'run'] } }); a.mesh.castShadow = true; return a; }); }
  function ridePose(R, v) {
    const m = R.model; if (!m || typeof m.real !== 'function' || typeof m.find !== 'function') return;
    if (!m._tcPeer) { m._tcPeer = true; const r0 = m.real; m.real = function (n) { if (this._ride && RIDE[n] && this.find(RIDE[n])) return RIDE[n]; return r0.call(this, n); }; }
    if (m._h0 == null) m._h0 = m.height;
    m.height = m._h0 + (v ? Math.max(0, (R.P && +R.P.lift) || 0) + 72 : 0);   // nhãn tên theo độ cao yên (voi cao hơn ngựa)
    if (m._ride === v) return;
    m._ride = v;
    const a = String((R.P && R.P.a) || 'idle'); if (m.has(a)) m.play(a, /^(idle|run|walk|sit)$/.test(a));   // đổi ngay sang tư thế cưỡi / tư thế thường
  }
  function peerMounts() {
    const now = performance.now(), dt = Math.min(100, now - lastP); lastP = now;
    const Nt = HK.net; if (!Nt || !Nt.peers) return;
    const live = new Set(Nt.peers.values());
    for (const [R, o] of PM) if (!live.has(R)) { free(o); PM.delete(R); }
    for (const R of live) {
      const P = R.P || {}, M = BY[P.rd], m = R.model; let o = PM.get(R);
      if (o && (!M || o.id !== M.id)) { free(o); PM.delete(R); o = null; if (!M) ridePose(R, false); }
      if (!M || !m || !R.u) continue;
      ridePose(R, true);
      if (!o) {
        o = { id: M.id, a: null }; PM.set(R, o);
        peerActor(M).then(a => { if (PM.get(R) === o) { o.a = a; a.root.visible = true; HK.R.scene.add(a.root); } else (POOL[M.id] = POOL[M.id] || []).push(a); }).catch(e => console.warn('thu_cuoi (người khác)', e));
      }
      if (!o.a) continue;
      const u = R.u, yaw = m.yaw, f = M.fwd || 0, mv = /^(run|move|walk)$/.test(String(P.a || ''));
      o.a.root.visible = !!(m.root && m.root.visible !== false);
      o.a.root.position.set(u.x + Math.sin(yaw + Math.PI) * f, WD.height(u.x, u.z), u.z + Math.cos(yaw + Math.PI) * f);
      o.a.yaw = o.a.wantYaw = yaw; o.a.mesh.rotation.y = yaw;
      o.a.play(mv ? 'run' : 'idle', true); o.a.rate = mv ? M.rate : 1;
      o.a.update(dt, Math.hypot(u.x - HK.cam.tx, u.z - HK.cam.tz) > 3000);   // ở xa: khỏi tính xương
    }
  }
  HK.tc.peers = PM;
  if (HK.R && !HK.R._tc) { HK.R._tc = true; const r0 = HK.R.render; HK.R.render = function () {
    try { tick(); } catch (e) { if (!HK.R._tcErr) { HK.R._tcErr = 1; console.warn('thu_cuoi', e); } }
    try { peerMounts(); } catch (e) { if (!HK.R._tcErr2) { HK.R._tcErr2 = 1; console.warn('thu_cuoi (người khác)', e); } }
    return r0.apply(this, arguments); }; }

  // ---- tốc độ: cưỡi thì chạy nhanh hơn ----
  if (!WD._tcSpd) {
    WD._tcSpd = true; const s0 = WD.stepToward, d0 = WD.moveDir;
    const k = u => (on && A && cur && u === hero()) ? cur.spd : 1;
    WD.stepToward = function (u, tx, tz, sp) { const m = k(u); return m === 1 ? s0.apply(this, arguments) : s0.call(this, u, tx, tz, sp * m); };
    WD.moveDir = function (u, dx, dz, sp, fly) { const m = k(u); return m === 1 ? d0.apply(this, arguments) : d0.call(this, u, dx, dz, sp * m, fly); };
  }

  // ---- phím R ----
  HK.on && HK.on('key', k => { const g = G(); if (k !== 'KeyR' || !g || !g.started) return; const h = HK.hud; if (h && (h.dlgOpen || h.askOpen)) return; toggle(); });

  // ---- giao diện ----
  const css = document.createElement('style');
  css.textContent = [
    '#tcDlg{position:fixed;z-index:31;left:50%;top:50%;transform:translate(-50%,-50%);width:min(520px,calc(100% - 24px));max-height:calc(100% - 24px);overflow:auto;padding:18px;display:flex;flex-direction:column;gap:10px}',
    '#tcDlg h3{margin:0;font-family:var(--f-disp);font-size:20px;color:var(--gold2)}',
    '#tcDlg .note,.tcGm .note{margin:0;font-size:13px;color:var(--muted)}',
    '.tcGrid{display:grid;grid-template-columns:repeat(2,1fr);gap:6px}',
    '.tcCard{display:flex;flex-direction:column;gap:2px;text-align:left;border:1px solid rgba(217,164,65,.35);background:rgba(10,5,4,.45);border-radius:8px;padding:7px 9px;color:var(--paper);font:600 13px var(--f-body);cursor:pointer}',
    '.tcCard:hover{border-color:rgba(241,208,138,.8)}',
    '.tcCard b{font-size:14px}',
    '.tcCard small{font-weight:400;font-size:11.5px;color:var(--muted);line-height:1.3}',
    '.tcCard .tcTag{display:flex;justify-content:space-between;gap:6px;font-size:11.5px;font-weight:600}',
    '.tcCard.on{border-color:#f1d08a;box-shadow:0 0 0 1px #f1d08a inset;background:rgba(80,50,10,.45)}',
    '.tcCard.no{opacity:.55}',
    '.tcGm{margin:6px 0 2px;padding:10px 12px;border:1px solid rgba(217,164,65,.35);border-radius:10px;background:rgba(0,0,0,.14);display:flex;flex-direction:column;gap:8px}',
    '.tcGm .tcH{font-weight:700;color:#f1d08a}',
    '#bRide.on{filter:drop-shadow(0 0 6px #ffd27a) brightness(1.15)}',
    '@media (max-width:520px){.tcGrid{grid-template-columns:1fr}}'].join('\n');
  document.head.appendChild(css);

  function card(M, t, gm) {
    const own = t && t.own.includes(M.id), ride = on && cur && cur.id === M.id, [qn, qc] = Q[M.q] || Q[0];
    const st = ride ? 'Đang cưỡi' : own ? 'Cưỡi' : gm ? 'Nhận và cưỡi' : M.ch ? 'Thưởng Chương ' + M.ch : 'Đổi ở Kỳ Trân';
    return '<button type="button" class="tcCard' + (ride ? ' on' : '') + (!own && !gm ? ' no' : '') + '" data-tc="' + M.id + '">' +
      '<b style="color:' + qc + '">' + M.name + '</b><span class="tcTag"><span>' + qn + ' · tốc độ +' + Math.round((M.spd - 1) * 100) + '%</span><span style="color:#f1d08a">' + st + '</span></span>' +
      '<small>' + M.d + '</small></button>';
  }
  // bảng Thú cưỡi (nút ngựa trên thanh chức năng)
  const dlg = document.createElement('div'); dlg.id = 'tcDlg'; dlg.className = 'lac band'; dlg.hidden = true;
  dlg.innerHTML = '<h3>Thú cưỡi</h3><p class="note" id="tcNote"></p><div class="tcGrid" id="tcList"></div>' +
    '<div class="row"><button class="btn" id="tcTog" type="button">Lên thú</button><button class="btn pri" id="tcClose" type="button" style="margin-left:auto">Đóng</button></div>';
  document.body.appendChild(dlg);
  // mục nhận thử trong Thẻ GM
  let gmBox = null;
  function gmMount() {
    const gd = $('gmDlg'); if (!gd || gmBox) return;
    gmBox = document.createElement('div'); gmBox.className = 'tcGm';
    gmBox.innerHTML = '<div class="tcH">Thú cưỡi · nhận thử</div><p class="note">Bấm một con để nhận và cưỡi ngay. Phím R hoặc nút ngựa cạnh vòng chiêu để lên / xuống.</p>' +
      '<div class="tcGrid" id="tcGmList"></div><div class="row"><button class="btn" type="button" data-tcall="1">Nhận tất cả thú cưỡi</button></div>';
    const tb = gd.querySelector('.gmTest'); gd.insertBefore(gmBox, tb || gd.lastElementChild);
    gmBox.addEventListener('click', e => {
      const b = e.target.closest('[data-tc],[data-tcall]'); const g = G(); if (!b || !g || !g.started) return;
      if (b.dataset.tcall) { const n = grant(LIST.map(m => m.id)); toast(n ? 'GM: nhận ' + n + ' thú cưỡi' : 'Đã có đủ thú cưỡi'); if (n) log('GM: nhận đủ ' + LIST.length + ' thú cưỡi. Mở bảng Thú cưỡi để chọn con muốn cưỡi.'); return; }
      const id = b.dataset.tc, t = T(); if (!t) return;
      if (!t.own.includes(id)) { grant([id]); log('GM: nhận thú cưỡi ' + BY[id].name + '.'); }
      choose(id);
    });
  }
  function drawAll() {
    const t = T();
    const L = $('tcList'); if (L && !dlg.hidden) {
      const own = t ? LIST.filter(m => t.own.includes(m.id)) : [];
      $('tcNote').innerHTML = (own.length ? 'Chọn thú để cưỡi. Phím <b>R</b> hoặc nút ngựa cạnh vòng chiêu để lên / xuống. Ra chiêu thì tự xuống, đi tiếp thì tự lên lại.' : 'Chưa có thú cưỡi nào.') +
        ' Hoàn thành chương để nhận thú thưởng; con chưa có cách nhận thì đổi ở bảng Kỳ Trân (rương báu trên thanh chức năng), nơi xem cả chỉ số và độ thuần dưỡng.';
      L.innerHTML = own.concat(LIST.filter(m => !own.includes(m))).map(m => card(m, t, false)).join('');
      $('tcTog').textContent = on ? 'Xuống thú' : 'Lên thú'; $('tcTog').disabled = !own.length;
    }
    const GL = $('tcGmList'); if (GL) GL.innerHTML = LIST.map(m => card(m, t, true)).join('');
    const b = $('bRide'); if (b) { b.classList.toggle('on', on); b.title = (on ? 'Xuống thú' : 'Lên thú cưỡi') + ' (R)'; b.hidden = !(t && t.own.length); }
  }
  dlg.addEventListener('click', e => { const b = e.target.closest('[data-tc]'); if (b) choose(b.dataset.tc); });
  $('tcTog').onclick = toggle; $('tcClose').onclick = () => { dlg.hidden = true; };

  function initUI() {
    gmMount();
    const gb = $('bGM'); if (gb && !gb._tc) { gb._tc = true; gb.addEventListener('click', () => setTimeout(() => { gmMount(); drawAll(); }, 0)); }
    // nút ngựa có sẵn trên thanh chức năng (trước ghi "sắp mở")
    const mb = document.querySelector('#menu [data-sp="m_ngua"]');
    if (mb && !mb._tc) { mb._tc = true; mb.id = mb.id || 'bMount'; delete mb.dataset.soon; mb.title = 'Thú cưỡi'; mb.onclick = () => { dlg.hidden = !dlg.hidden; drawAll(); }; }
    // nút lên / xuống cạnh vòng chiêu (trên nút Tự đánh / Khinh công)
    if (!$('bRide')) {
      const wh = $('wheel'); if (wh) {
        const b = document.createElement('button'); b.id = 'bRide'; b.className = 'rb'; b.type = 'button'; b.setAttribute('aria-label', 'Lên / xuống thú cưỡi'); b.hidden = true;
        wh.appendChild(b); if (HK.hud && HK.hud.sp) HK.hud.sp(b, 'm_ngua');
        b.onclick = toggle;
      }
    }
    const H = HK.hud; if (H && H.fit && !H._tcFit) {
      H._tcFit = true; const f0 = H.fit;
      H.fit = function () { const r = f0.apply(this, arguments); place(); return r; };
    }
    place(); drawAll();
  }
  function place() {
    const b = $('bRide'), a = $('bAuto'), j = $('bJump'); if (!b || !a || !j) return;
    const pa = parseFloat(a.style.left) + parseFloat(a.style.width) / 2, qa = parseFloat(a.style.top) + parseFloat(a.style.height) / 2;
    const pj = parseFloat(j.style.left) + parseFloat(j.style.width) / 2, qj = parseFloat(j.style.top) + parseFloat(j.style.height) / 2;
    const s = parseFloat(a.style.width) || 60; if (!isFinite(pa) || !isFinite(pj)) return;
    const x = (pa + pj) / 2, y = Math.min(qa, qj) - s * 1.08;
    Object.assign(b.style, { left: Math.round(x - s / 2) + 'px', top: Math.round(y - s / 2) + 'px', width: Math.round(s) + 'px', height: Math.round(s) + 'px' });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initUI); else initUI();
  // vào game (chọn nhân vật / đổi nhân vật): vẽ lại, nhân vật mới chưa có thì tắt cưỡi
  let seenS = null, seenQ = -1, chk = false;
  setInterval(() => {
    const s = S(); if (s !== seenS) { seenS = s; seenQ = -1; chk = false; if (on) down(true); off = false; A = null; Aid = null; cur = null; drawAll(); }
    const g = G(); if (!s || !s.q || !g || !g.started) return;
    if (!chk) { chk = true; seenQ = s.q.i; rewards(false); return; }   // vào game: hồ sơ cũ đã qua chương thì nhận bù
    if (s.q.i !== seenQ) { seenQ = s.q.i; rewards(true); }
  }, 700);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => thuCuoi(window.HK)); else thuCuoi(window.HK);
})();
;
/* ===== gộp từ data/ten_nv.js (giữ số tệp) ===== */
/* =====================================================================
   ten_nv.js — DANH XƯNG THAY TÊN NHÂN VẬT LỊCH SỬ
   Trong game không để nguyên tên thật của nhân vật lịch sử; dùng danh xưng (họ + tước, chức):
     Trưng Trắc → Đại Nữ Tướng · Trưng Nhị → Nhị Nữ Tướng · Hai Bà Trưng → Hai Nữ Tướng · Ngô Quyền → Ngô Tướng Quân …
   Nhân vật dân gian, truyền thuyết giữ tên (Vua Hùng, Lạc Long Quân, Âu Cơ, Thánh Gióng, Sơn Tinh, Thủy Tinh,
   Mỵ Nương, Mỵ Châu, Chử Đồng Tử, Tiên Dung, Thạch Sanh, Cô Tấm, Chú Cuội…); danh hiệu dân gian như
   Dạ Trạch Vương, Phù Đổng Thiên Vương, Bố Cái Đại Vương, Ngô Vương cũng giữ.
   Không sửa tệp nội dung của các chương: đổi chữ lúc chạy, ở ba lớp
     1) dữ liệu: nhiệm vụ, lời NPC, nhiệm vụ phụ, tên quái, tên bản đồ, trang Sổ Sử Việt, đề thi, tích múa rối
        (đi một lượt khi tải trang và sau mỗi lần dựng bản đồ: tên NPC, vùng, vật);
     2) lời gọi giao diện: hộp thoại (cả giọng đọc), biểu ngữ, nhật ký, hỏi đáp, thông báo, nhãn tên;
     3) lưới an toàn: MutationObserver sửa mọi chữ mới hiện trên trang.
   Thêm tên: HK.TEN.add([[/mẫu/g, 'danh xưng'], …]) (mẫu dài đặt trước mẫu ngắn).
   ===================================================================== */
(function (HK) {
  'use strict';
  const NL = '(?![\\p{L}\\p{M}])';   // hết từ (chữ Việt có dấu)
  const R = (src, f) => new RegExp('(?:' + src + ')' + NL, 'gu' + (f || ''));
  const RULES = [
    // Hai Bà Trưng và các nữ tướng
    [R('[Hh]ai [Bb]à Trưng'), 'Hai Nữ Tướng'],
    [R('(?:[Bb]à )?Trưng Trắc'), 'Đại Nữ Tướng'],
    [R('(?:[Bb]à )?Trưng Nhị'), 'Nhị Nữ Tướng'],
    [R('Trưng Vương'), 'Đại Nữ Tướng'],
    [R('[Bb]à Trưng'), 'Nữ Tướng'],
    [R('Hai Bà'), 'Hai Nữ Tướng'],
    [R('(?:[Nn]ữ [Tt]ướng )?Lê Chân'), 'Lê Nữ Tướng'],
    [R('Thi Sách'), 'Thi Công'],
    [R('(?:[Cc]ông chúa )?Thánh Thiên'), 'Thiên Nữ Tướng'],
    [R('Bà Triệu|Triệu Thị Trinh|Triệu Ẩu'), 'Triệu Nữ Tướng'],
    // Âu Lạc
    [R('Thục Phán\\s*\\(An Dương Vương\\)|An Dương Vương\\s*\\(Thục Phán\\)|Thục Phán\\s*[–-]\\s*An Dương Vương'), 'Thục Vương'],
    [R('(?:[Vv]ua )?An Dương Vương'), 'Thục Vương'],
    [R('Thục Phán'), 'Thục Vương'],
    [R('(?:[Tt]ướng (?:[Qq]uân )?)?Cao Lỗ'), 'Cao Tướng Quân'],
    // Vạn Xuân
    [R('Lý Nam Đế|Lý Bí|Lý Bôn'), 'Lý Vương'],
    [R('Lý Phật Tử'), 'Lý Hậu Vương'],
    [R('(?:[Tt]ướng (?:[Qq]uân )?)?Triệu Quang Phục'), 'Triệu Tướng Quân'],
    [R('Triệu Việt Vương'), 'Triệu Vương'],
    [R('Triệu Túc'), 'Triệu Lão Tướng'],
    // Bạch Đằng
    [R('(?:[Tt]ướng (?:[Qq]uân )?)?Ngô Quyền'), 'Ngô Tướng Quân'],
    [R('(?:[Tt]ướng (?:[Qq]uân )?)?Dương Đình Nghệ'), 'Dương Tướng Quân'],
    [R('Khúc Thừa Dụ'), 'Khúc Công'],
    [R('Khúc Thừa Mỹ'), 'Khúc Thiếu Công'],
    [R('Khúc Hạo'), 'Khúc Trung Công'],
    [R('Kiều Công Tiễn'), 'Kiều Công'],
    // các đời sau (nhắc trong sử)
    [R('Hưng Đạo (?:Đại )?Vương|Trần Hưng Đạo|Trần Quốc Tuấn'), 'Trần Tướng Quân'],
    [R('Lý Thường Kiệt'), 'Lý Tướng Quân'],
    [R('Lê Lợi'), 'Lê Vương'],
    [R('Quang Trung|Nguyễn Huệ'), 'Tây Sơn Vương'],
    [R('(?:[Vv]ua )?Lý (?:Thánh|Nhân|Thái|Anh) Tông|Lý Thái Tổ|Lý Công Uẩn'), m => (m[0] === 'V' ? 'Vua Lý' : 'vua Lý')],
    [R('Lê Văn Thịnh'), 'Lê Thủ Khoa'],
    [R('([Ss]ử (?:thần|gia) )Lê Văn Hưu'), '$1họ Lê'], [R('Lê Văn Hưu'), 'Sử gia họ Lê'],
    [R('([Ss]ử (?:thần|gia) )Ngô Sĩ Liên'), '$1họ Ngô'], [R('Ngô Sĩ Liên'), 'Sử gia họ Ngô'],
    [R('Phan Huy Chú'), 'Học giả họ Phan'],
    [R('Lê Quý Đôn'), 'Bác học họ Lê'],
    // Hoa Lư (chương 6)
    [R('Đinh Tiên Hoàng(?: Đế)?'), 'Đinh Hoàng Đế'],
    [R('Đinh Bộ Lĩnh'), 'Đinh Vương'],
    [R('Đinh Liễn'), 'Nam Việt Vương'],
    [R('(?:[Vv]ua )?Lê Đại Hành'), 'vua Lê'],
    [R('(?:[Tt]ướng (?:[Qq]uân )?)?Lê Hoàn'), 'Thập Đạo Tướng Quân'],
    [R('Trần Lãm|Trần Minh Công'), 'Trần Sứ Quân'],
    [R('Ngô Chân Lưu'), 'Khuông Việt Đại Sư'],
    // dọn chỗ lặp do hai tên một người: "Lý Vương (Lý Vương)", "vua vua"
    [/((?:[\p{Lu}][\p{L}\p{M}]*)(?: [\p{Lu}][\p{L}\p{M}]*){0,3}) \(\1\)/gu, '$1'],
    [/([Vv]ua) vua /gu, '$1 ']
  ];
  const TEST = /Trưng|Hai Bà|Đinh |Lê Hoàn|Lê Đại Hành|Trần Lãm|Trần Minh|Ngô Chân|Lê Chân|Thi Sách|Thánh Thiên|Bà Triệu|Triệu|Thục Phán|An Dương|Cao Lỗ|Lý |Ngô Quyền|Dương Đình|Khúc |Kiều Công|Hưng Đạo|Trần Quốc|Lê Lợi|Quang Trung|Nguyễn Huệ|Lê Văn|Ngô Sĩ|Phan Huy|Lê Quý/u;
  const fix = s => {
    if (typeof s !== 'string' || !TEST.test(s)) return s;
    let t = s; for (const [re, v] of RULES) t = t.replace(re, v); return t;
  };
  // ---------- 1) dữ liệu ----------
  function walk(o, depth, seen) {
    if (!o || typeof o !== 'object' || depth > 7 || seen.has(o)) return; seen.add(o);
    if (o.nodeType || o.isObject3D || o instanceof Map || o instanceof Set || ArrayBuffer.isView(o)) return;
    if (Array.isArray(o)) { for (let i = 0; i < o.length; i++) { const v = o[i]; if (typeof v === 'string') { const f = fix(v); if (f !== v) o[i] = f; } else if (v && typeof v === 'object') walk(v, depth + 1, seen); } return; }
    for (const k of Object.keys(o)) {
      if (k === 'model' || k === 'lb' || k === 'root' || k === 'mesh') continue;
      const d = Object.getOwnPropertyDescriptor(o, k); if (!d || !('value' in d)) continue;
      const v = d.value;
      if (typeof v === 'string') { const f = fix(v); if (f !== v && d.writable) o[k] = f; }
      else if (v && typeof v === 'object') walk(v, depth + 1, seen);
    }
  }
  function fixData() {
    const seen = new Set();
    try { walk(HK.QUESTS, 0, seen); walk(HK.NPC_TALK, 0, seen); } catch (e) {}
    try { if (HK.SQ) { walk(HK.SQ.list, 0, seen); walk(HK.SQ.names, 0, seen); } } catch (e) {}
    try { for (const id in HK.MOBDEF || {}) { const d = HK.MOBDEF[id]; if (d && typeof d.name === 'string') d.name = fix(d.name); } } catch (e) {}
    try { for (const id in HK.MAPS || {}) { const M = HK.MAPS[id]; for (const k of ['name', 'chapter', 'sub', 'welcome', 'reviveText']) { const d = Object.getOwnPropertyDescriptor(M, k); if (d && typeof d.value === 'string' && d.writable) M[k] = fix(d.value); } } } catch (e) {}
    try { if (HK.SUVIET && HK.SUVIET.pages) walk(HK.SUVIET.pages(), 0, seen); } catch (e) {}
    try { if (HK.THI && HK.THI.bank) walk(HK.THI.bank, 0, seen); } catch (e) {}
    try { if (HK.MUAROI && HK.MUAROI.shows) walk(HK.MUAROI.shows, 0, seen); } catch (e) {}
  }
  // sau khi dựng mỗi bản đồ: tên NPC, dân, vật chạm, vùng (và dữ liệu mà bộ bọc bản đồ vừa thêm)
  function wrapMaps() {
    for (const id of Object.keys(HK.MAPS || {})) {
      const M = HK.MAPS[id]; if (!M || M._tennv || typeof M.build !== 'function') continue;
      M._tennv = true; const b0 = M.build;
      M.build = async function (WD) {
        const r = await b0.apply(this, arguments);
        try { const seen = new Set(); for (const L of [WD.npcs, WD.folk, WD.objs, WD.zones]) if (Array.isArray(L)) for (const n of L) { if (n && typeof n.name === 'string') n.name = fix(n.name); if (n && n.travel) walk(n.travel, 0, seen); } fixData(); }
        catch (e) { console.warn('ten_nv', id, e); }
        return r;
      };
    }
  }
  // ---------- 2) lời gọi giao diện ----------
  function wrapHud() {
    const H = HK.hud; if (!H || H._tennv) return; H._tennv = true;
    const w = (name, fn) => { const f0 = H[name]; if (typeof f0 === 'function') H[name] = fn(f0); };
    w('dialog', f0 => function (lines, done) { const L = Array.isArray(lines) ? lines.map(l => Array.isArray(l) ? l.map(fix) : fix(l)) : lines; return f0.call(this, L, done); });
    w('banner', f0 => function (t, s, ms) { return f0.call(this, fix(t), fix(s), ms); });
    w('log', f0 => function (t, c) { return f0.call(this, fix(t), c); });
    w('ask', f0 => function (t, s, y, n, cb) { return f0.call(this, fix(t), fix(s), y, n, cb); });
    w('toast', f0 => function (t, ms) { return f0.call(this, fix(t), ms); });
    w('label', f0 => function (cls, name, bar) { return f0.call(this, cls, fix(name), bar); });
    const A = HK.audio; if (A && typeof A.say === 'function' && !A._tennv) { A._tennv = true; const s0 = A.say; A.say = function (t) { const a = Array.prototype.slice.call(arguments); a[0] = fix(t); return s0.apply(this, a); }; }
  }
  // ---------- 3) lưới an toàn: chữ mới hiện trên trang ----------
  function fixNode(n) {
    if (n.nodeType === 3) { const v = n.nodeValue, f = fix(v); if (f !== v) n.nodeValue = f; return; }
    if (n.nodeType !== 1 || n.tagName === 'SCRIPT' || n.tagName === 'STYLE' || n.tagName === 'TEXTAREA' || n.isContentEditable) return;
    if (!TEST.test(n.textContent || '')) return;
    const tw = document.createTreeWalker(n, NodeFilter.SHOW_TEXT); let t; while ((t = tw.nextNode())) { const v = t.nodeValue, f = fix(v); if (f !== v) t.nodeValue = f; }
  }
  function observe() {
    if (!document.body || observe._on) return; observe._on = true;
    fixNode(document.body);
    new MutationObserver(ms => { for (const m of ms) { if (m.type === 'characterData') fixNode(m.target); else for (const n of m.addedNodes) fixNode(n); } })
      .observe(document.body, { subtree: true, childList: true, characterData: true });
  }

  HK.TEN = { fix, RULES, fixData, add: list => { RULES.splice(RULES.length - 2, 0, ...list); fixData(); } };
  fixData(); wrapMaps(); wrapHud();
  if (document.body) observe(); else addEventListener('DOMContentLoaded', observe);
  // nội dung nạp muộn (trang Sổ tự chép, đề thi thêm sau…): đi lại vài lượt đầu
  let n = 0; const iv = setInterval(() => { fixData(); wrapHud(); if (++n >= 5) clearInterval(iv); }, 3000);
})(window.HK);
;
/* ===== gộp từ data/quai_chung.js — quái dùng chung (giữ số tệp: gói trên Claude đã đủ 512 tệp) ===== */
/* =====================================================================
   quai_chung.js — QUÁI DÙNG CHUNG giữa những người chơi cùng bản đồ (bản 104)

   Mỗi bản đồ có một CHỦ KHU: người vào bản đồ sớm nhất (đang mở game, trang không bị ẩn).
   • Chủ khu sinh quái của các vùng chung và chạy AI như khi chơi một mình; quái đuổi đánh cả người chơi khác.
   • Máy khác không tự sinh quái vùng chung, chỉ hiện quái theo tin của chủ khu (vị trí, động tác, máu)
     qua phòng 'quai-<bản đồ>' (room presence — chạy được cả trên Claude lẫn máy chủ riêng).
   • Đánh quái: máy nào cũng tự tính sát thương như thường (chiêu, đạn, hào kiệt đi theo…) rồi báo chủ khu;
     chủ khu trừ máu. Ai ra đòn KẾT LIỄU thì nhận thưởng (kinh nghiệm, bạc, đồ rơi, tính nhiệm vụ).
   • Quái đánh trúng người chơi khác: chủ khu báo sang máy người đó, máy đó tự trừ theo phòng thủ của mình.
   • Chủ khu rời đi / ẩn trang quá 4,5 giây: người kế tiếp nhận quyền, giữ nguyên quái đang có.
   • Vẫn riêng từng người: quái nhiệm vụ (vùng có active, nhiệm vụ chính), nhiệm vụ phụ, Vượt Ải, Đông Đoài, Trường Thi.
   Cần các móc trong game.js (_tools/patch_quai_chung.py: G.mobApi, HK.mobNet.*). Thiếu móc thì tự tắt, game chạy như cũ.
   ===================================================================== */
(function (HK) {
  'use strict';
  if (!HK || !HK.net) return;
  const SOLO_MAPS = { dongdoai: 1, vuotai: 1, truongthi: 1 };
  const SEND_MS = 160, STALE_MS = 4500, NEAR = 3400, MAXB = 3800;
  const MN = HK.mobNet = { role: 'off', map: null, room: null, me: null, host: null };
  const byNid = new Map(), making = new Map(), members = new Map(), rps = new Map();
  let mt = Date.now(), hb = 0, hbT = 0, sendT = 0, decT = 0, lastSent = '', joinedAt = 0, hiddenAt = 0;
  let nidTag = Math.random().toString(36).slice(2, 5), nidN = 0;
  // chủ khu: sự kiện gửi đi (chết, đánh trúng người khác), số thứ tự đòn đã nhận của từng người
  let evSeq = 0; const events = [], lastHit = {};
  // máy khách: đòn đã gửi, sự kiện đã xử lý
  let hitSeq = 0; const hitsOut = [], pend = new Map(); let lastEv = -1, evHost = null;
  const G = () => HK.game, WD = () => HK.world;
  const on = () => !!(G() && G().mobApi);
  const curMap = () => { try { return G().dbg.save().map || 'vanlang'; } catch (e) { return 'vanlang'; } };
  const shared = r => !!r && !SOLO_MAPS[MN.map || curMap()] && !r.active && !r.mq && !r.solo && (WD().regions || []).includes(r);
  const sharedRegions = () => (WD().regions || []).filter(shared);
  const newNid = () => nidTag + (nidN++).toString(36);
  const warned = {}; const warn = (k, e) => { if (!warned[k]) { warned[k] = 1; console.warn('quai_chung ' + k, e); } };

  // ======================= MÓC GỌI TỪ game.js =======================
  // spawnMob: vùng chung chỉ chủ khu (hoặc chơi một mình) được sinh quái
  MN.canSpawn = r => { if (!on() || !shared(r)) return true; return MN.role === 'host' || MN.role === 'solo'; };   // chưa rõ ai giữ quái: đợi
  MN.born = m => { if (m.net) { byNid.set(m.nid, m); return; } if (shared(m.region)) { m.shared = true; if (!m.nid) m.nid = newNid(); byNid.set(m.nid, m); } };
  // máy khách hạ quái chung (máu về 0): chưa chết thật, đợi chủ khu báo ai kết liễu
  MN.localKill = m => { m._wantDie = true; };
  MN.died = (m, o) => {
    if (m.net) { byNid.delete(m.nid); pend.delete(m.nid); return; }
    if (!m.shared) return; byNid.delete(m.nid);
    if (MN.role === 'host' && MN.me) pushEv(['d', m.nid, (o && o.by) || MN.me]);
  };
  // quái của chủ khu đánh trúng người chơi khác
  MN.hurt = (T, raw, m) => { if (MN.role === 'host' && T && T.peer) pushEv(['a', T.peer, raw | 0, m.nid || '']); };
  function pushEv(e) { events.push([++evSeq, Date.now()].concat(e)); while (events.length > 24) events.shift(); }

  // máy khách: mỗi khung hình với từng quái chung (thay cho AI)
  MN.step = function (m, dt) {
    // sát thương máy này vừa gây ra → hàng đợi báo chủ khu
    if (m._hpSeen == null) m._hpSeen = m.hp;
    if (m.hp < m._hpSeen) queueHit(m, m._hpSeen - m.hp);
    m._hpSeen = m.hp;
    // khống chế vừa gây ra (choáng, trói, chậm, hỗn loạn)
    const now = HK.now; let cc = null;
    for (const k of ['stun', 'root', 'slow', 'confuse']) if (m[k] > now && m[k] !== m['_c' + k]) { m['_c' + k] = m[k]; (cc = cc || {})[k] = Math.round(m[k] - now); if (k === 'slow') cc.k = m.slowK || 0.5; }
    if (cc) queueHit(m, 0, cc);
    // đi tới vị trí chủ khu báo, quay mặt, động tác
    const tx = m._tx != null ? m._tx : m.x, tz = m._tz != null ? m._tz : m.z, dx = tx - m.x, dz = tz - m.z, d = Math.hypot(dx, dz), k = 1 - Math.exp(-dt / 130);
    if (d > 700) { m.x = tx; m.z = tz; } else { m.x += dx * k; m.z += dz * k; }
    if (m._tt != null) { m.theta = m._tt; m.model.face(m._tt); }
    const a = m._ta || 'idle';
    if (a !== m._pa) { m._pa = a; if (m.model.has(a) || a === 'move') m.model.play(a, /^(idle|move|run|walk)$/.test(a)); }
    const h = G().hero, far = !h || Math.abs(m.x - h.x) > 2600 || Math.abs(m.z - h.z) > 2600;
    m.model.update(dt, far); m.model.root.position.set(m.x, WD().height(m.x, m.z), m.z);
  };
  function queueHit(m, dmg, cc) {
    if (!m.nid || MN.role !== 'guest') return;
    dmg = Math.round(dmg); if (dmg <= 0 && !cc) return;
    const e = [++hitSeq, m.nid, Math.max(0, dmg)]; if (cc) e.push(cc);
    hitsOut.push({ e, t: Date.now() }); while (hitsOut.length > 24) hitsOut.shift();
    if (dmg > 0) { let L = pend.get(m.nid); if (!L) pend.set(m.nid, L = []); L.push([hitSeq, dmg]); }
  }

  // ======================= VAI TRÒ: chủ khu / máy khách =======================
  function decide() {
    if (MN.role === 'off' || MN.role === 'solo') return;
    if (!MN.room || !MN.me || performance.now() - joinedAt < 900) return;
    const now = performance.now(); let best = MN.me, bmt = mt;
    for (const [p, M] of members) {
      if (now - M.seen > STALE_MS || !(M.mt > 0)) continue;
      if (M.mt < bmt || (M.mt === bmt && p < best)) { best = p; bmt = M.mt; }
    }
    setRole(best === MN.me ? 'host' : 'guest', best);
  }
  const owner = r => r === 'host' || r === 'solo';
  function setRole(r, host) {
    const old = MN.role; MN.host = r === 'guest' ? host : r === 'host' ? MN.me : null;
    if (r === old) return;
    MN.role = r;
    if (owner(r) && !owner(old)) takeOver();
    if (r === 'guest' && owner(old)) yieldUp();
    if (r === 'guest') { lastEv = -1; evHost = null; }
    const say = t => { if (HK.hud && HK.hud.log) HK.hud.log(t, 'dim'); };
    if (r === 'guest' && !MN._told) { MN._told = true; say('Khu này có người chơi khác: quái dùng chung, ai ra đòn kết liễu người đó nhận thưởng.'); }
    else if (r === 'host' && old === 'guest') say('Người giữ quái đã rời khu — quái trong khu giờ do bạn giữ.');
  }
  // nhận quyền: quái đang hiện thành quái của mình, bổ sung đủ số quái các vùng
  function takeOver() {
    for (const m of [...byNid.values()]) {
      if (!m.net) continue;
      if (!m.alive) continue;
      m.net = false; m.shared = true; if (m._hh != null) m.hp = Math.max(1, Math.min(m.maxHp, m._hh));
      m.hx = m.x; m.hz = m.z; m.tx = m.x; m.tz = m.z; m.aggro = false; m.foe = null; m.busy = 0; m.cd = 0; m.wait = HK.rnd(300, 1500);
      delete m._tx; delete m._tz; delete m._tt; delete m._ta; delete m._pa; delete m._hpSeen; delete m._wantDie;
    }
    pend.clear(); hitsOut.length = 0; nidTag = Math.random().toString(36).slice(2, 5);
    setTimeout(fill, 300);
  }
  // nhường quyền: bỏ quái chung của mình (chủ khu mới gửi quái của họ sang)
  function yieldUp() {
    for (const m of [...G().mobs]) if (m.shared && !m.net) removeMob(m);
    events.length = 0;
  }
  const fillPend = new Map();
  function fill() {
    if (!(MN.role === 'host' || MN.role === 'solo') || !on()) return;
    for (const r of sharedRegions()) {
      const have = G().mobs.filter(m => m.alive && m.region === r).length + (fillPend.get(r) || 0);
      for (let i = have; i < r.count; i++) { fillPend.set(r, (fillPend.get(r) || 0) + 1); Promise.resolve(G().mobApi.spawn(r)).catch(e => warn('spawn', e)).then(() => fillPend.set(r, Math.max(0, (fillPend.get(r) || 0) - 1))); }
    }
  }
  function removeMob(m) {
    const g = G(), i = g.mobs.indexOf(m); if (i >= 0) g.mobs.splice(i, 1);
    if (m.model) m.model.remove(); if (m.lb && HK.hud) HK.hud.drop(m.lb);
    if (m.ccF) for (const k in m.ccF) if (m.ccF[k]) m.ccF[k].stop();
    if (g.target === m) g.target = null; if (m.nid) { byNid.delete(m.nid); pend.delete(m.nid); }
    for (const x of g.mobs) if (x.foe === m) x.foe = null;
  }

  // ======================= PHÒNG 'quai-<bản đồ>' =======================
  async function start() {
    if (!on()) { MN.role = 'off'; return; }
    MN.map = curMap(); mt = Date.now();
    if (SOLO_MAPS[MN.map] || !sharedRegions().length) { setRole('solo'); return; }
    const lobby = HK.net.room;
    if (!lobby || typeof lobby.join !== 'function') { setRole('solo'); return; }
    MN.role = 'wait';
    let R = null; try { R = await lobby.join('quai-' + String(MN.map).toLowerCase().replace(/[^a-z0-9_.-]/g, '-').slice(0, 48)); } catch (e) { warn('join', e); }
    if (!R) { setRole('solo'); return; }
    MN.room = R; joinedAt = performance.now();
    R.onPeers(onPeers, () => { MN.room = null; members.clear(); rps.clear(); setRole('solo'); });
    publish(true);
    setTimeout(decide, 950);
    setTimeout(() => { if (MN.role === 'wait') setRole('solo'); }, 8000);   // phòng không trả lời: chơi một mình
  }
  function onPeers(ch) {
    for (const p of ch.left) { members.delete(p.peer); rps.delete(p.peer); }
    for (const p of [...ch.joined, ...ch.updated]) {
      if (p.sameTab) { MN.me = p.peer; continue; }
      if (p.kind && p.kind !== 'viewer') continue;
      const P = p.presence || {}; if (!(+P.mt > 0)) continue;
      let M = members.get(p.peer); if (!M) members.set(p.peer, M = {});
      Object.assign(M, { mt: +P.mt, x: +P.x || 0, z: +P.z || 0, dd: !!P.dd, seen: performance.now() });
      let rp = rps.get(p.peer); if (!rp) rps.set(p.peer, rp = { netP: true, peer: p.peer, rad: 30, x: M.x, z: M.z, dead: false });
      rp.x = M.x; rp.z = M.z; rp.dead = M.dd;
      if (MN.role === 'host' && Array.isArray(P.H)) onHits(p.peer, P.H);
      if (MN.role === 'guest' && p.peer === MN.host && P.h) onHost(p.peer, P);
    }
    decide();
  }
  // chủ khu nhận đòn của máy khác
  function onHits(peer, H) {
    let last = lastHit[peer] || 0;
    for (const e of H) {
      if (!Array.isArray(e) || !(e[0] > last)) continue; last = e[0];
      const m = byNid.get(e[1]); if (!m || !m.alive || m.net) continue;
      const dmg = Math.max(0, Math.min(1e7, +e[2] || 0)), cc = e[3], now = HK.now, rp = rps.get(peer);
      if (cc && typeof cc === 'object') {
        if (cc.stun > 0) m.stun = Math.max(m.stun || 0, now + Math.min(8000, cc.stun));
        if (cc.root > 0) m.root = Math.max(m.root || 0, now + Math.min(8000, cc.root));
        if (cc.slow > 0) { m.slow = Math.max(m.slow || 0, now + Math.min(8000, cc.slow)); m.slowK = Math.min(1, Math.max(0.1, +cc.k || 0.5)); }
        if (cc.confuse > 0) { m.confuse = Math.max(m.confuse || 0, now + Math.min(8000, cc.confuse)); m.ctx = m.x + HK.rnd(-260, 260); m.ctz = m.z + HK.rnd(-260, 260); }
      }
      if (dmg <= 0) continue;
      m.hp -= dmg; m.aggro = true; if (rp && !rp.dead) m.foe = rp;
      const h = G().hero; if (h && Math.hypot(m.x - h.x, m.z - h.z) < 1800 && HK.hud && HK.hud.float) HK.hud.float(m.x, WD().height(m.x, m.z) + m.T.h + 20, m.z, String(dmg), '.gold');   // bản 346: ai đánh lên quái cũng hiện màu đòn thường
      if (m.hp <= 0) G().mobApi.kill(m, { reward: false, by: peer });
      else if (!(m.busy > HK.now) && !(m.stun > HK.now)) m.model.play('hit', false);
    }
    lastHit[peer] = last;
  }
  // máy khách nhận tin chủ khu: danh sách quái, sự kiện, đòn đã nhận
  function onHost(peer, P) {
    const now = performance.now(), regs = WD().regions || [], got = new Set();
    if (Array.isArray(P.L)) for (const e of P.L) {
      if (!Array.isArray(e)) continue; got.add(e[0]);
      const [nid, ri, id, lvl, x, z, t, a, hp] = e;
      let m = byNid.get(nid);
      if (!m) {
        if (making.has(nid) || !HK.MOBDEF || !HK.MOBDEF[id]) { const w = making.get(nid); if (w) w.e = e; continue; }
        const r = regs[ri] || { id: 'net', count: 0, mobs: [[id, 1]], lv: [lvl, lvl], test: () => true };
        const w = { e }; making.set(nid, w);
        Promise.resolve(G().mobApi.make(r, id, lvl | 0, { x: +x, z: +z, t: (+t || 0) / 100 }, { net: true, nid, shared: true })).then(mm => {
          making.delete(nid); if (!mm) return;
          if (MN.role !== 'guest') { if (MN.role === 'host' || MN.role === 'solo') { takeOneOver(mm); } return; }
          applyState(mm, w.e, performance.now());
        }).catch(err => { making.delete(nid); warn('make', err); });
        continue;
      }
      if (m.net && m.alive) applyState(m, e, now);
    }
    // quái không còn trong danh sách 3 lần liền (ra xa / đã mất): bỏ
    if (Array.isArray(P.L)) for (const m of [...G().mobs]) { if (!m.net || !m.alive) continue; if (got.has(m.nid)) m._miss = 0; else if ((m._miss = (m._miss || 0) + 1) >= 3) removeMob(m); }
    // sự kiện: chết (ai kết liễu), bị đánh
    if (evHost !== peer) {   // chủ khu mới: bỏ sự kiện cũ, đòn chưa được tính thì thôi
      evHost = peer; lastEv = Array.isArray(P.E) && P.E.length ? Math.max(...P.E.map(v => +v[0] || 0)) : 0; hitsOut.length = 0; pend.clear();
    }
    else if (Array.isArray(P.E)) for (const v of P.E) {
      if (!Array.isArray(v) || !(v[0] > lastEv)) continue; lastEv = v[0];
      if (v[1] === 'd') {   // [số, 'd', mã quái, người kết liễu]
        const m = byNid.get(v[2]); if (!m || !m.alive) { pend.delete(v[2]); continue; }
        m.hp = 0; G().mobApi.kill(m, { reward: v[3] === MN.me, by: v[3] });
      } else if (v[1] === 'a' && v[2] === MN.me) {   // [số, 'a', người bị đánh, công, mã quái]
        const g = G(), h = g.hero, m = byNid.get(v[4]), f = m || { x: h.x + 1, z: h.z + 1, D: {}, alive: false };
        g.mobApi.hurtHero(f, +v[3] || 0); if (g.target === f && !m) g.target = null;
      }
    }
    // đòn của mình đã được chủ khu tính: bỏ khỏi hàng đợi
    const ack = P.K && +P.K[MN.me];
    if (ack > 0) {
      while (hitsOut.length && hitsOut[0].e[0] <= ack) hitsOut.shift();
      for (const [nid, L] of pend) { while (L.length && L[0][0] <= ack) L.shift(); if (!L.length) pend.delete(nid); }
    }
  }
  function applyState(m, e, now) {
    const [, , , , x, z, t, a, hp] = e;
    m._tx = +x; m._tz = +z; m._tt = (+t || 0) / 100; m._ta = String(a || 'idle'); m._seen = now;
    m._hh = +hp; const L = pend.get(m.nid), p = L ? L.reduce((s, v) => s + v[1], 0) : 0;
    m.hp = Math.max(0, Math.min(m.maxHp, m._hh - p)); m._hpSeen = m.hp;
  }
  function takeOneOver(m) { m.net = false; m.shared = true; m.hx = m.x; m.hz = m.z; m.tx = m.x; m.tz = m.z; byNid.set(m.nid, m); }

  // ======================= MỖI KHUNG HÌNH =======================
  function tick() {
    if (MN.role === 'off') return;
    const now = performance.now(), g = G(), h = g && g.hero; if (!g || !g.started || !h) return;
    if (now - hbT > 1000) { hb++; hbT = now; }
    if (now - decT > 500) { decT = now; decide(); }
    if (MN.role === 'host') {
      // quái gần người chơi khác vẫn chạy AI; người khác tới gần quái hung hăng (mà gần hơn chủ khu) thì quái đuổi người đó
      for (const m of g.mobs) {
        if (!m.alive || m.net || !m.shared) continue;
        let best = null, bd = 1e9, near = false;
        for (const rp of rps.values()) { if (rp.dead) continue; const d = Math.hypot(rp.x - m.x, rp.z - m.z); if (d < 3300) near = true; if (d < bd) { bd = d; best = rp; } }
        m.awake = near;
        if (m.foe && m.foe.netP && (!rps.has(m.foe.peer) || m.foe.dead)) m.foe = null;
        if (best && !m.aggro && !m.foe && bd < (m.D.aggro || 0) && bd < Math.hypot(h.x - m.x, h.z - m.z)) { m.aggro = true; m.foe = best; }
      }
    }
    if (MN.room && now - sendT >= SEND_MS) { sendT = now; publish(); }
  }
  function publish(force) {
    const R = MN.room; if (!R) return;
    const g = G(), h = g && g.hero;
    const P = { mt, hb, x: h ? Math.round(h.x) : 0, z: h ? Math.round(h.z) : 0, dd: h && h.dead ? 1 : 0, h: null, L: null, E: null, K: null, H: null };
    const tNow = Date.now();
    if (MN.role === 'host') {
      P.h = 1;
      const guests = []; const pn = performance.now();
      for (const [p, M] of members) if (pn - M.seen < STALE_MS) guests.push(M);
      const regs = WD().regions || [], list = [];
      if (guests.length) for (const m of g.mobs) {
        if (!m.alive || m.net || !m.shared || !m.nid) continue;
        let d = 1e9; for (const M of guests) d = Math.min(d, Math.hypot(M.x - m.x, M.z - m.z));
        if (d > NEAR) continue;
        const a = m.model && m.model.cur ? String(m.model.cur.name || 'idle').slice(0, 10) : 'idle';
        list.push([d, [m.nid, regs.indexOf(m.region), m.id, m.lvl, Math.round(m.x), Math.round(m.z), Math.round((m.theta || 0) * 100), a, Math.max(0, Math.round(m.hp))]]);
      }
      list.sort((u, v) => u[0] - v[0]);
      P.L = list.map(v => v[1]);
      while (events.length && tNow - events[0][1] > 4000) events.shift();
      P.E = events.map(v => [v[0]].concat(v.slice(2)));   // bỏ mốc giờ (chỉ dùng để dọn)
      const K = {}; for (const p in lastHit) if (members.has(p)) K[p] = lastHit[p]; P.K = K;
    } else if (MN.role === 'guest') {
      while (hitsOut.length && tNow - hitsOut[0].t > 3000) hitsOut.shift();
      P.H = hitsOut.map(v => v.e);
    }
    let js = JSON.stringify(P);
    while (js.length > MAXB && P.L && P.L.length) { P.L.length = Math.max(0, P.L.length - Math.max(1, Math.ceil(P.L.length * 0.2))); js = JSON.stringify(P); }   // quá 4 KiB: bớt quái xa nhất
    if (!force && js === lastSent) return;
    lastSent = js; Promise.resolve(R.presence(P)).catch(e => warn('presence', e));
  }

  // ẩn trang lâu (trình duyệt dừng vẽ): nhường quyền chủ khu, vào lại thì xếp sau người khác
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) hiddenAt = Date.now();
    else if (hiddenAt && Date.now() - hiddenAt > 2500) { mt = Date.now(); hiddenAt = 0; decide(); }
  });

  // gắn vào vòng trực tuyến của game (engine/net.js)
  const NET = HK.net;
  if (!NET._qc) {
    NET._qc = true;
    const u0 = NET.update; NET.update = function () { const r = u0.apply(this, arguments); try { tick(); } catch (e) { warn('tick', e); } return r; };
    const i0 = NET.initRoom; NET.initRoom = async function () { const r = await i0.apply(this, arguments); try { await start(); } catch (e) { warn('start', e); if (MN.role === 'wait') setRole('solo'); } return r; };
  }
  MN.debug = () => ({ sent: lastSent.slice(0, 600), sentLen: lastSent.length, members: [...members].map(([p, M]) => [p, Math.round(performance.now() - M.seen), M.x, M.z, M.mt]), byNid: [...byNid.keys()].slice(0, 10), making: making.size, lastEv, evHost });
  MN.status = () => ({ role: MN.role, map: MN.map, me: MN.me, host: MN.host, members: members.size, shared: byNid.size, proxies: G() ? G().mobs.filter(m => m.net).length : 0, pendingHits: hitsOut.length });
})(window.HK);
