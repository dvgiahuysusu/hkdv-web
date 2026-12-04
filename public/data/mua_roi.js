/* =====================================================================
   mua_roi.js — MÚA RỐI NƯỚC KỂ CHUYỆN: sân khấu thủy đình, chú Tễu dẫn chuyện
   - Tích trò: tieu (chú Tễu giới thiệu), rongtien, sontinh, giong, ruavang, haiba, vinhquy (sau khi đỗ đạt).
   - Mời xem sau khi xong nhiệm vụ gắn với tích (v1, v2, v6, c3, q23); xem lại bằng nút "Múa rối" trong Sổ Sử Việt.
   - Con rối vẽ bằng SVG (gỗ sơn son, má hồng, bóng sơn mài); mặt nước cắt ngang thân rối như rối thật.
   - Lưu: S.mr = { seen: [mã tích đã xem], asked: [mã tích đã mời] }.
   - HK.MUAROI.play(id, { name, deg }) để diễn; HK.MUAROI.shows để thêm tích.
   ===================================================================== */
(function (HK) {
  'use strict';
  let UID = 0;
  const uid = () => 'mr' + (++UID);
  function shade(hex, k) {
    const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const f = v => Math.max(0, Math.min(255, Math.round(k >= 0 ? v + (255 - v) * k : v * (1 + k))));
    return '#' + ((1 << 24) | (f(r) << 16) | (f(g) << 8) | f(b)).toString(16).slice(1);
  }

  // ======================= CON RỐI (SVG) =======================
  const INK = '#24140c';
  function face(o, cx, cy, r) {
    const t = o.face || 'smile', e = r * 0.36, y = cy - r * 0.02;
    let s = '';
    if (t === 'smile' || t === 'grin') {
      s += '<path d="M' + (cx - e - 7) + ' ' + y + ' q7 -7 14 0 M' + (cx + e - 7) + ' ' + y + ' q7 -7 14 0" stroke="' + INK + '" stroke-width="3.6" fill="none" stroke-linecap="round"/>';
      s += '<path d="M' + (cx - e - 9) + ' ' + (y - 13) + ' q9 -6 18 -1 M' + (cx + e - 9) + ' ' + (y - 14) + ' q9 -5 18 1" stroke="' + INK + '" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
      s += t === 'grin' ? '<path d="M' + (cx - 17) + ' ' + (cy + r * 0.38) + ' Q' + cx + ' ' + (cy + r * 0.38 + 22) + ' ' + (cx + 17) + ' ' + (cy + r * 0.38) + ' Z" fill="#8e1c12"/><path d="M' + (cx - 13) + ' ' + (cy + r * 0.38 + 1) + ' h26 v4 h-26z" fill="#fff6e8"/>'
        : '<path d="M' + (cx - 11) + ' ' + (cy + r * 0.42) + ' Q' + cx + ' ' + (cy + r * 0.42 + 13) + ' ' + (cx + 11) + ' ' + (cy + r * 0.42) + ' Q' + cx + ' ' + (cy + r * 0.42 + 5) + ' ' + (cx - 11) + ' ' + (cy + r * 0.42) + 'Z" fill="#a8241a"/>';
    } else if (t === 'calm') {
      s += '<path d="M' + (cx - e - 8) + ' ' + y + ' q8 -5 16 0 q-8 5 -16 0z M' + (cx + e - 8) + ' ' + y + ' q8 -5 16 0 q-8 5 -16 0z" fill="' + INK + '"/>';
      s += '<path d="M' + (cx - e - 10) + ' ' + (y - 11) + ' q10 -5 20 0 M' + (cx + e - 10) + ' ' + (y - 11) + ' q10 -5 20 0" stroke="' + INK + '" stroke-width="2" fill="none" stroke-linecap="round"/>';
      s += '<path d="M' + (cx - 7) + ' ' + (cy + r * 0.44) + ' q7 5 14 0 q-7 -3 -14 0z" fill="#c02a2a"/>';
    } else {   // stern
      s += '<ellipse cx="' + (cx - e) + '" cy="' + y + '" rx="5.5" ry="4" fill="' + INK + '"/><ellipse cx="' + (cx + e) + '" cy="' + y + '" rx="5.5" ry="4" fill="' + INK + '"/>';
      s += '<path d="M' + (cx - e - 12) + ' ' + (y - 14) + ' L' + (cx - e + 8) + ' ' + (y - 9) + ' M' + (cx + e + 12) + ' ' + (y - 14) + ' L' + (cx + e - 8) + ' ' + (y - 9) + '" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>';
      s += '<path d="M' + (cx - 9) + ' ' + (cy + r * 0.45) + ' q9 4 18 0" stroke="#8e1c12" stroke-width="3.4" fill="none" stroke-linecap="round"/>';
    }
    s += '<circle cx="' + (cx - r * 0.56) + '" cy="' + (cy + r * 0.26) + '" r="' + r * 0.17 + '" fill="#f06a5a" opacity=".42"/><circle cx="' + (cx + r * 0.56) + '" cy="' + (cy + r * 0.26) + '" r="' + r * 0.17 + '" fill="#f06a5a" opacity=".42"/>';
    if (o.beard) s += '<path d="M' + (cx - 16) + ' ' + (cy + r * 0.36) + ' q8 -6 16 1 q8 -7 16 -1" stroke="' + INK + '" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M' + (cx - 12) + ' ' + (cy + r * 0.62) + ' Q' + cx + ' ' + (cy + r * 1.25) + ' ' + (cx + 12) + ' ' + (cy + r * 0.62) + ' Q' + cx + ' ' + (cy + r * 0.8) + ' ' + (cx - 12) + ' ' + (cy + r * 0.62) + 'Z" fill="' + INK + '"/>';
    return s;
  }
  function hat(o, cx, cy, r) {
    const h = o.hair, g = o.hatc || '#e8b84a', dk = '#1c120c';
    if (h === 'bun' || h === 'tien') {
      let s = '<path d="M' + (cx - r) + ' ' + (cy + 2) + ' Q' + (cx - r) + ' ' + (cy - r * 1.08) + ' ' + cx + ' ' + (cy - r * 1.08) + ' Q' + (cx + r) + ' ' + (cy - r * 1.08) + ' ' + (cx + r) + ' ' + (cy + 2) + ' Q' + (cx + r * 0.8) + ' ' + (cy - r * 0.5) + ' ' + cx + ' ' + (cy - r * 0.62) + ' Q' + (cx - r * 0.8) + ' ' + (cy - r * 0.5) + ' ' + (cx - r) + ' ' + (cy + 2) + 'Z" fill="' + dk + '"/>';
      s += '<circle cx="' + cx + '" cy="' + (cy - r * 1.18) + '" r="' + r * 0.42 + '" fill="' + dk + '"/>';
      if (h === 'tien') s += '<ellipse cx="' + (cx - r * 0.5) + '" cy="' + (cy - r * 1.3) + '" rx="' + r * 0.26 + '" ry="' + r * 0.34 + '" fill="' + dk + '"/><ellipse cx="' + (cx + r * 0.5) + '" cy="' + (cy - r * 1.3) + '" rx="' + r * 0.26 + '" ry="' + r * 0.34 + '" fill="' + dk + '"/>';
      s += '<path d="M' + (cx - r * 0.6) + ' ' + (cy - r * 1.1) + ' L' + (cx + r * 0.7) + ' ' + (cy - r * 1.3) + '" stroke="' + g + '" stroke-width="3.5" stroke-linecap="round"/>';
      s += '<circle cx="' + (cx + r * 0.42) + '" cy="' + (cy - r * 1.0) + '" r="' + r * 0.17 + '" fill="' + (o.flower || '#ff7aa0') + '"/><circle cx="' + (cx + r * 0.42) + '" cy="' + (cy - r * 1.0) + '" r="' + r * 0.07 + '" fill="#ffe27a"/>';
      return s;
    }
    if (h === 'tuft') return '<path d="M' + (cx - 9) + ' ' + (cy - r * 0.86) + ' Q' + (cx - 2) + ' ' + (cy - r * 1.42) + ' ' + (cx + 14) + ' ' + (cy - r * 0.96) + ' Q' + (cx + 4) + ' ' + (cy - r * 1.06) + ' ' + (cx + 1) + ' ' + (cy - r * 0.78) + ' Q' + (cx - 4) + ' ' + (cy - r * 0.92) + ' ' + (cx - 9) + ' ' + (cy - r * 0.86) + 'Z" fill="' + dk + '"/>';
    if (h === 'khan') return '<path d="M' + (cx - r * 1.02) + ' ' + (cy - r * 0.15) + ' Q' + cx + ' ' + (cy - r * 1.25) + ' ' + (cx + r * 1.02) + ' ' + (cy - r * 0.15) + ' L' + (cx + r * 0.98) + ' ' + (cy + r * 0.05) + ' Q' + cx + ' ' + (cy - r * 0.55) + ' ' + (cx - r * 0.98) + ' ' + (cy + r * 0.05) + 'Z" fill="' + (o.hatc || '#3a2418') + '"/><path d="M' + (cx - r * 0.9) + ' ' + (cy - r * 0.35) + ' Q' + cx + ' ' + (cy - r * 0.95) + ' ' + (cx + r * 0.9) + ' ' + (cy - r * 0.35) + '" stroke="' + shade(o.hatc || '#3a2418', 0.25) + '" stroke-width="3" fill="none"/>';
    if (h === 'crown') return '<path d="M' + (cx - r * 0.9) + ' ' + (cy - r * 0.5) + ' L' + (cx - r * 0.78) + ' ' + (cy - r * 1.35) + ' L' + (cx - r * 0.42) + ' ' + (cy - r * 0.95) + ' L' + cx + ' ' + (cy - r * 1.62) + ' L' + (cx + r * 0.42) + ' ' + (cy - r * 0.95) + ' L' + (cx + r * 0.78) + ' ' + (cy - r * 1.35) + ' L' + (cx + r * 0.9) + ' ' + (cy - r * 0.5) + ' Z" fill="' + g + '" stroke="#8a5a14" stroke-width="2"/><rect x="' + (cx - r * 0.95) + '" y="' + (cy - r * 0.62) + '" width="' + r * 1.9 + '" height="' + r * 0.26 + '" rx="3" fill="#b8302a"/><circle cx="' + cx + '" cy="' + (cy - r * 1.05) + '" r="' + r * 0.14 + '" fill="#e0302a"/>';
    if (h === 'helmet') return '<path d="M' + (cx - r * 1.05) + ' ' + (cy - r * 0.1) + ' Q' + (cx - r * 1.05) + ' ' + (cy - r * 1.18) + ' ' + cx + ' ' + (cy - r * 1.18) + ' Q' + (cx + r * 1.05) + ' ' + (cy - r * 1.18) + ' ' + (cx + r * 1.05) + ' ' + (cy - r * 0.1) + ' L' + (cx + r * 0.85) + ' ' + (cy - r * 0.1) + ' Q' + (cx + r * 0.8) + ' ' + (cy - r * 0.78) + ' ' + cx + ' ' + (cy - r * 0.8) + ' Q' + (cx - r * 0.8) + ' ' + (cy - r * 0.78) + ' ' + (cx - r * 0.85) + ' ' + (cy - r * 0.1) + 'Z" fill="' + (o.hatc || '#6a6a74') + '" stroke="' + shade(o.hatc || '#6a6a74', -0.4) + '" stroke-width="2"/><path d="M' + cx + ' ' + (cy - r * 1.15) + ' q' + (-r * 0.2) + ' ' + (-r * 0.7) + ' ' + r * 0.45 + ' ' + (-r * 0.95) + ' q' + (-r * 0.15) + ' ' + r * 0.5 + ' ' + (-r * 0.2) + ' ' + r * 0.95 + 'z" fill="' + (o.plume || '#d8302a') + '"/>';
    if (h === 'mu') return '<path d="M' + (cx - r * 0.86) + ' ' + (cy - r * 0.32) + ' Q' + (cx - r * 0.86) + ' ' + (cy - r * 1.22) + ' ' + cx + ' ' + (cy - r * 1.22) + ' Q' + (cx + r * 0.86) + ' ' + (cy - r * 1.22) + ' ' + (cx + r * 0.86) + ' ' + (cy - r * 0.32) + 'Z" fill="' + dk + '"/><ellipse cx="' + (cx - r * 1.35) + '" cy="' + (cy - r * 0.7) + '" rx="' + r * 0.62 + '" ry="' + r * 0.16 + '" fill="' + dk + '" transform="rotate(-12 ' + (cx - r * 1.35) + ' ' + (cy - r * 0.7) + ')"/><ellipse cx="' + (cx + r * 1.35) + '" cy="' + (cy - r * 0.7) + '" rx="' + r * 0.62 + '" ry="' + r * 0.16 + '" fill="' + dk + '" transform="rotate(12 ' + (cx + r * 1.35) + ' ' + (cy - r * 0.7) + ')"/><rect x="' + (cx - r * 0.86) + '" y="' + (cy - r * 0.5) + '" width="' + r * 1.72 + '" height="' + r * 0.16 + '" fill="' + g + '"/>';
    if (h === 'wave') return '<path d="M' + (cx - r * 0.95) + ' ' + (cy - r * 0.5) + ' q' + r * 0.1 + ' ' + (-r * 0.9) + ' ' + r * 0.5 + ' ' + (-r * 0.6) + ' q' + (-r * 0.25) + ' ' + (-r * 0.6) + ' ' + r * 0.45 + ' ' + (-r * 0.7) + ' q' + (-r * 0.1) + ' ' + (-r * 0.5) + ' ' + r * 0.45 + ' ' + (-r * 0.25) + ' q' + r * 0.3 + ' ' + (-r * 0.4) + ' ' + r * 0.55 + ' ' + r * 0.35 + ' q' + r * 0.25 + ' ' + (-r * 0.2) + ' ' + r * 0.4 + ' ' + r * 0.25 + ' L' + (cx + r * 0.95) + ' ' + (cy - r * 0.5) + 'Z" fill="#3a8ad0" stroke="#1a4a8a" stroke-width="2"/><rect x="' + (cx - r * 0.95) + '" y="' + (cy - r * 0.6) + '" width="' + r * 1.9 + '" height="' + r * 0.2 + '" fill="#e8f4ff"/>';
    return '';
  }
  function item(o) {
    const it = o.item; if (!it) return '';
    const hx = 150, hy = 232;
    if (it === 'staff') return '<line x1="' + hx + '" y1="132" x2="' + hx + '" y2="276" stroke="#6a3a1a" stroke-width="7" stroke-linecap="round"/><circle cx="' + hx + '" cy="128" r="9" fill="' + (o.itemc || '#3aa060') + '"/>';
    if (it === 'spear') return '<line x1="' + hx + '" y1="96" x2="' + hx + '" y2="276" stroke="#5a3a1a" stroke-width="6"/><path d="M' + (hx - 8) + ' 100 L' + hx + ' 70 L' + (hx + 8) + ' 100Z" fill="#b8c0c8"/><path d="M' + (hx - 9) + ' 104 h18" stroke="#c0302a" stroke-width="5"/>';
    if (it === 'flag') return '<line x1="' + hx + '" y1="70" x2="' + hx + '" y2="276" stroke="#5a3a1a" stroke-width="6"/><path d="M' + hx + ' 72 L' + (hx + 62) + ' 84 L' + (hx + 52) + ' 104 L' + (hx + 62) + ' 124 L' + hx + ' 118Z" fill="' + (o.itemc || '#d0302a') + '" stroke="#e8b84a" stroke-width="3"/><circle cx="' + (hx + 26) + '" cy="97" r="9" fill="#e8b84a"/>';
    if (it === 'whip') return '<path d="M' + hx + ' 236 Q' + (hx + 30) + ' 180 ' + (hx + 10) + ' 120" stroke="' + (o.itemc || '#e8b84a') + '" stroke-width="7" fill="none" stroke-linecap="round"/>';
    if (it === 'sword') return '<path d="M' + hx + ' 228 L' + (hx + 4) + ' 120 L' + (hx + 10) + ' 112 L' + (hx + 12) + ' 226Z" fill="#d8e0e8" stroke="#7a8490" stroke-width="2"/><rect x="' + (hx - 8) + '" y="224" width="26" height="7" rx="3" fill="#e8b84a"/>';
    if (it === 'scroll') return '<rect x="' + (hx - 6) + '" y="196" width="12" height="46" rx="5" fill="#f3e2b0" stroke="#b8862a" stroke-width="2"/><rect x="' + (hx - 9) + '" y="194" width="18" height="6" rx="3" fill="#9e2616"/>';
    if (it === 'rice') return '<ellipse cx="' + hx + '" cy="226" rx="22" ry="10" fill="#8a5a2a"/><ellipse cx="' + hx + '" cy="220" rx="20" ry="8" fill="#fff6e0"/>';
    if (it === 'parasol') return '<line x1="' + hx + '" y1="60" x2="' + hx + '" y2="276" stroke="#5a3a1a" stroke-width="5"/><path d="M' + (hx - 54) + ' 78 Q' + hx + ' 22 ' + (hx + 54) + ' 78 Z" fill="#d8302a" stroke="#e8b84a" stroke-width="4"/><path d="M' + (hx - 54) + ' 78 h108" stroke="#e8b84a" stroke-width="5"/>';
    return '';
  }
  // người: thân áo, tay, đầu (mặt nước cắt ngang dưới thắt lưng)
  function person(o) {
    o = o || {}; const id = uid(), skin = o.skin || '#f3c6a0', robe = o.robe || '#c0301c', trim = o.trim || '#e8b84a', sash = o.sash || trim;
    const armL = o.pose === 'up2' ? ' mrUpL' : '', armR = (o.pose === 'up' || o.pose === 'up2') ? ' mrUpR' : '';
    const armor = o.armor ? '<g opacity=".55" stroke="' + shade(robe, -0.45) + '" stroke-width="2" fill="none">' + [190, 206, 222, 238, 254].map(y => '<path d="M70 ' + y + ' q10 8 20 0 q10 8 20 0 q10 8 20 0 q10 8 20 0"/>').join('') + '</g>' : '';
    return '<svg class="mrSvg" viewBox="0 0 200 280" aria-hidden="true"><defs>' +
      '<linearGradient id="r' + id + '" x1="0" x2="1"><stop offset="0" stop-color="' + shade(robe, -0.28) + '"/><stop offset=".42" stop-color="' + shade(robe, 0.12) + '"/><stop offset="1" stop-color="' + shade(robe, -0.38) + '"/></linearGradient>' +
      '<radialGradient id="s' + id + '" cx=".38" cy=".34" r=".75"><stop offset="0" stop-color="' + shade(skin, 0.16) + '"/><stop offset="1" stop-color="' + shade(skin, -0.16) + '"/></radialGradient></defs>' +
      (o.back || '') +
      '<path d="M54 282 L64 170 Q100 148 136 170 L146 282 Z" fill="url(#r' + id + ')"/>' + armor +
      '<path d="M84 160 L100 196 L116 160" fill="none" stroke="' + trim + '" stroke-width="8" stroke-linejoin="round"/>' +
      '<rect x="60" y="226" width="80" height="14" rx="5" fill="' + sash + '"/><path d="M96 238 l-6 26 h8z M104 238 l6 26 h-8z" fill="' + sash + '"/>' +
      '<g class="mrArmL' + armL + '"><path d="M72 172 Q48 192 42 230 L60 236 Q66 208 86 188 Z" fill="url(#r' + id + ')"/><path d="M42 230 L60 236" stroke="' + trim + '" stroke-width="6"/><circle cx="50" cy="240" r="9" fill="url(#s' + id + ')"/></g>' +
      '<g class="mrArmR' + armR + '">' + item(o) + '<path d="M128 172 Q152 192 158 230 L140 236 Q134 208 114 188 Z" fill="url(#r' + id + ')"/><path d="M158 230 L140 236" stroke="' + trim + '" stroke-width="6"/><circle cx="150" cy="240" r="9" fill="url(#s' + id + ')"/></g>' +
      '<rect x="90" y="138" width="20" height="20" fill="' + shade(skin, -0.12) + '"/>' +
      '<ellipse cx="63" cy="118" rx="7" ry="10" fill="' + shade(skin, -0.08) + '"/><ellipse cx="137" cy="118" rx="7" ry="10" fill="' + shade(skin, -0.08) + '"/>' +
      '<circle cx="100" cy="112" r="37" fill="url(#s' + id + ')"/>' + face(o, 100, 112, 37) + hat(o, 100, 112, 37) +
      '<ellipse cx="84" cy="90" rx="13" ry="7" fill="#fff" opacity=".3" transform="rotate(-28 84 90)"/></svg>';
  }
  // chú Tễu: cởi trần, bụng phệ, đóng khố, tóc trái đào
  function teu(o) {
    o = o || {}; const id = uid(), skin = o.skin || '#f6c4a2', kho = o.kho || '#c0301c';
    return '<svg class="mrSvg" viewBox="0 0 200 280" aria-hidden="true"><defs><radialGradient id="t' + id + '" cx=".4" cy=".32" r=".78"><stop offset="0" stop-color="' + shade(skin, 0.2) + '"/><stop offset="1" stop-color="' + shade(skin, -0.2) + '"/></radialGradient></defs>' +
      '<path d="M60 282 Q52 206 74 172 Q100 154 126 172 Q148 206 140 282Z" fill="url(#t' + id + ')"/>' +
      '<ellipse cx="100" cy="238" rx="46" ry="40" fill="url(#t' + id + ')"/><ellipse cx="88" cy="222" rx="16" ry="10" fill="#fff" opacity=".22"/><circle cx="100" cy="246" r="3.5" fill="' + shade(skin, -0.4) + '"/>' +
      '<circle cx="84" cy="198" r="2.6" fill="' + shade(skin, -0.35) + '"/><circle cx="116" cy="198" r="2.6" fill="' + shade(skin, -0.35) + '"/>' +
      '<path d="M54 262 Q100 280 146 262 L148 284 L52 284Z" fill="' + kho + '"/><path d="M58 262 Q100 278 142 262" stroke="#e8b84a" stroke-width="6" fill="none"/><path d="M95 268 L100 284 L105 268Z" fill="#e8b84a"/>' +
      '<g class="mrArmL mrUpL"><path d="M74 176 Q52 196 46 226 L60 232 Q66 206 84 192Z" fill="url(#t' + id + ')"/><circle cx="52" cy="234" r="10" fill="url(#t' + id + ')"/></g>' +
      '<g class="mrArmR' + (o.down ? '' : ' mrUpR') + '">' + item(o) + '<path d="M126 176 Q148 196 154 226 L140 232 Q134 206 116 192Z" fill="url(#t' + id + ')"/><circle cx="148" cy="234" r="10" fill="url(#t' + id + ')"/></g>' +
      '<ellipse cx="60" cy="116" rx="9" ry="12" fill="' + shade(skin, -0.06) + '"/><ellipse cx="140" cy="116" rx="9" ry="12" fill="' + shade(skin, -0.06) + '"/>' +
      '<circle cx="100" cy="114" r="41" fill="url(#t' + id + ')"/>' + face({ face: 'grin' }, 100, 114, 41) + hat({ hair: 'tuft' }, 100, 114, 41) +
      '<ellipse cx="82" cy="90" rx="14" ry="8" fill="#fff" opacity=".3" transform="rotate(-28 82 90)"/></svg>';
  }
  function dragon() {
    const id = uid();
    const hump = (x0, x1, h) => 'M' + x0 + ' 236 C' + (x0 + 10) + ' ' + (236 - h) + ' ' + (x1 - 10) + ' ' + (236 - h) + ' ' + x1 + ' 236';
    const humps = [[20, 140, 150], [150, 270, 170]];
    let fins = ''; for (const [a, b, h] of humps) for (let k = 1; k < 6; k++) { const t = k / 6, x = a + (b - a) * t, y = 236 - h * 4 * t * (1 - t) * 0.75 - 18; fins += '<path d="M' + (x - 8) + ' ' + (y + 6) + ' L' + x + ' ' + (y - 14) + ' L' + (x + 8) + ' ' + (y + 6) + 'Z" fill="#d0302a"/>'; }
    return '<svg class="mrSvg" viewBox="0 0 520 250" aria-hidden="true"><defs><linearGradient id="d' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6d860"/><stop offset=".5" stop-color="#4aa060"/><stop offset="1" stop-color="#1e5a3a"/></linearGradient></defs>' +
      fins + humps.map(([a, b, h]) => '<path d="' + hump(a, b, h) + '" stroke="url(#d' + id + ')" stroke-width="40" fill="none" stroke-linecap="round"/><path d="' + hump(a, b, h) + '" stroke="#f8e690" stroke-width="7" fill="none" stroke-dasharray="3 13" opacity=".8"/>').join('') +
      '<path d="M296 236 C300 170 330 130 372 120" stroke="url(#d' + id + ')" stroke-width="40" fill="none" stroke-linecap="round"/><path d="M296 236 C300 170 330 130 372 120" stroke="#f8e690" stroke-width="7" fill="none" stroke-dasharray="3 13" opacity=".8"/>' +
      '<path d="M330 128 q-20 -40 6 -64 q2 26 22 30 q-4 -30 24 -40 q-6 28 14 38 z" fill="#e8482a"/>' +
      '<path d="M360 96 Q420 70 470 98 Q492 112 486 128 L432 136 Q450 150 470 152 Q440 166 404 150 Q372 150 356 128 Z" fill="url(#d' + id + ')" stroke="#1e5a3a" stroke-width="3"/>' +
      '<path d="M382 88 q-6 -34 -30 -44 M402 84 q4 -36 -14 -54" stroke="#f6d860" stroke-width="7" fill="none" stroke-linecap="round"/>' +
      '<circle cx="410" cy="104" r="9" fill="#fff6e0"/><circle cx="412" cy="104" r="5" fill="' + INK + '"/>' +
      '<path d="M470 122 q30 4 40 -14 M462 140 q26 18 44 10" stroke="#f6d860" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<circle cx="498" cy="134" r="11" fill="#fff4c0" stroke="#e8b84a" stroke-width="3"/>' +
      '<path d="M22 236 q-24 -30 -4 -56 q4 22 20 26" fill="#e8482a"/>' +
      '<ellipse cx="400" cy="92" rx="16" ry="6" fill="#fff" opacity=".3" transform="rotate(-16 400 92)"/></svg>';
  }
  function turtle() {
    const id = uid();
    let hex = ''; for (const [x, y] of [[150, 150], [190, 140], [230, 150], [130, 182], [170, 176], [210, 176], [250, 182]]) hex += '<path d="M' + (x - 16) + ' ' + y + ' l8 -14 h16 l8 14 l-8 14 h-16z" fill="none" stroke="#a86a14" stroke-width="3"/>';
    return '<svg class="mrSvg" viewBox="0 0 380 240" aria-hidden="true"><defs><radialGradient id="k' + id + '" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#fff0a0"/><stop offset=".55" stop-color="#e8b43a"/><stop offset="1" stop-color="#9a6410"/></radialGradient></defs>' +
      '<path d="M296 226 q40 -6 64 -40 q-30 6 -58 22z" fill="url(#k' + id + ')"/>' +
      '<path d="M70 236 Q76 108 190 104 Q304 108 310 236Z" fill="url(#k' + id + ')" stroke="#8a5410" stroke-width="4"/>' + hex +
      '<path d="M86 228 Q190 210 294 228" stroke="#8a5410" stroke-width="5" fill="none"/>' +
      '<path d="M290 200 Q300 140 330 118" stroke="url(#k' + id + ')" stroke-width="34" fill="none" stroke-linecap="round"/>' +
      '<ellipse cx="340" cy="108" rx="34" ry="26" fill="url(#k' + id + ')" stroke="#8a5410" stroke-width="3"/>' +
      '<circle cx="350" cy="100" r="5" fill="' + INK + '"/><path d="M340 120 q12 7 26 0" stroke="#8a3a10" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<ellipse cx="160" cy="130" rx="40" ry="14" fill="#fff" opacity=".28" transform="rotate(-10 160 130)"/></svg>';
  }
  function horse(rider, o) {
    o = o || {}; const id = uid(), c = o.color || '#4a4e58', fire = (o.mane || 'fire') === 'fire', dk = shade(c, -0.45);
    const mane = fire ? '<path d="M252 150 q-14 -30 6 -52 q2 20 14 22 q-6 -26 14 -40 q2 22 14 26 q2 -20 18 -26 q-6 22 2 36 q8 -10 20 -10 q-14 14 -14 30z" fill="#ff7a2a"/><path d="M262 146 q-6 -20 6 -32 q2 14 10 16 q-2 -16 10 -24 q0 16 10 20 q4 -10 14 -12 q-8 12 -6 24z" fill="#ffd24a"/>'
      : '<path d="M256 150 q-8 -32 16 -50 q-2 18 10 22 q0 -20 22 -28 q-6 22 4 34 q6 -8 16 -8 q-12 14 -12 30z" fill="' + shade(c, -0.25) + '"/>';
    const leg = (x, y, k) => '<path d="M' + x + ' ' + y + ' q' + 26 * k + ' -14 ' + 42 * k + ' 4 l' + 4 * k + ' 22 l' + (-13 * k) + ' 3 l' + (-4 * k) + ' -14 q' + (-14 * k) + ' -6 ' + (-26 * k) + ' 4z" fill="url(#h' + id + ')" stroke="' + dk + '" stroke-width="2"/><path d="M' + (x + 44 * k) + ' ' + (y + 24) + ' l' + (-12 * k) + ' 4" stroke="#2a2a30" stroke-width="7" stroke-linecap="round"/>';
    return '<svg class="mrSvg" viewBox="0 0 380 300" aria-hidden="true"><defs><linearGradient id="h' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + shade(c, 0.4) + '"/><stop offset="1" stop-color="' + shade(c, -0.3) + '"/></linearGradient></defs>' +
      (fire ? '<path d="M86 226 q-40 -6 -60 -44 q26 10 40 6 q-22 -22 -14 -50 q14 26 40 34z" fill="#ff7a2a"/><path d="M90 228 q-24 -8 -38 -30 q18 6 28 2 q-12 -14 -8 -30 q10 16 26 24z" fill="#ffd24a"/>' : '<path d="M86 222 q-34 4 -50 40 q22 -8 34 -6 q-12 -10 22 -26z" fill="' + shade(c, -0.3) + '"/>') +
      '<ellipse cx="170" cy="240" rx="98" ry="44" fill="url(#h' + id + ')" stroke="' + dk + '" stroke-width="2"/>' +
      leg(226, 238, 1) + leg(204, 250, 1) +
      '<path d="M230 216 C236 176 256 140 290 118 L316 104 Q344 96 358 114 Q364 126 352 134 L332 138 Q320 152 302 156 Q284 174 276 214 Z" fill="url(#h' + id + ')" stroke="' + dk + '" stroke-width="2.5"/>' +
      '<path d="M300 106 l2 -24 l12 20z" fill="' + shade(c, 0.15) + '" stroke="' + dk + '" stroke-width="2"/>' +
      '<circle cx="322" cy="112" r="5.5" fill="' + (fire ? '#ffd24a' : INK) + '"/><circle cx="352" cy="124" r="3" fill="' + dk + '"/>' +
      '<path d="M336 136 q8 6 18 2" stroke="' + dk + '" stroke-width="2.5" fill="none"/>' + mane +
      (fire ? '<path d="M358 128 q20 -2 30 -16 q-6 18 -22 26z" fill="#ff7a2a" opacity=".9"/>' : '') +
      '<path d="M118 206 q52 -18 104 0 l-4 30 q-48 12 -96 0z" fill="' + (o.saddle || '#c0301c') + '" stroke="#e8b84a" stroke-width="4"/>' +
      (rider ? '<svg x="104" y="22" width="132" height="185" viewBox="0 0 200 280">' + rider.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '') + '</svg>' : '') +
      '<ellipse cx="140" cy="218" rx="40" ry="10" fill="#fff" opacity=".16"/></svg>';
  }
  function elephant(rider) {
    const id = uid();
    return '<svg class="mrSvg" viewBox="0 0 400 320" aria-hidden="true"><defs><linearGradient id="e' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b8b4ba"/><stop offset="1" stop-color="#5e5a64"/></linearGradient></defs>' +
      '<ellipse cx="180" cy="250" rx="140" ry="74" fill="url(#e' + id + ')"/>' +
      '<path d="M100 196 Q180 170 262 196 L256 244 Q180 228 106 244Z" fill="#c0301c" stroke="#e8b84a" stroke-width="5"/><path d="M110 236 q70 -14 140 0" stroke="#e8b84a" stroke-width="4" fill="none" stroke-dasharray="6 6"/>' +
      '<circle cx="310" cy="208" r="58" fill="url(#e' + id + ')"/>' +
      '<path d="M276 172 Q236 200 252 262 Q290 250 300 214Z" fill="#8a8690" stroke="#5e5a64" stroke-width="3"/>' +
      '<path d="M350 222 Q384 238 382 196 Q380 160 356 150" stroke="url(#e' + id + ')" stroke-width="26" fill="none" stroke-linecap="round"/>' +
      '<path d="M338 236 q22 10 30 -8" stroke="#fff8e8" stroke-width="9" fill="none" stroke-linecap="round"/>' +
      '<circle cx="324" cy="196" r="6" fill="' + INK + '"/><circle cx="326" cy="194" r="2" fill="#fff"/>' +
      '<path d="M296 160 q10 -10 26 -6" stroke="#e8b84a" stroke-width="6" fill="none"/>' +
      (rider ? '<svg x="104" y="-12" width="164" height="230" viewBox="0 0 200 280">' + rider.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '') + '</svg>' : '') +
      '<ellipse cx="300" cy="186" rx="20" ry="8" fill="#fff" opacity=".2"/></svg>';
  }
  function sack() {
    return '<svg class="mrSvg" viewBox="0 0 200 240" aria-hidden="true"><defs><radialGradient id="bk" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#ffe4ee"/><stop offset="1" stop-color="#e88aa8"/></radialGradient></defs><path d="M100 40 Q172 110 160 190 Q150 236 100 236 Q50 236 40 190 Q28 110 100 40Z" fill="url(#bk)" stroke="#c0587a" stroke-width="4"/><path d="M84 52 q16 10 32 0" stroke="#e8b84a" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M100 46 q-10 -26 6 -34 q4 18 -6 34z" fill="#e8b84a"/><ellipse cx="78" cy="120" rx="14" ry="26" fill="#fff" opacity=".35" transform="rotate(18 78 120)"/></svg>';
  }
  function bamboo() {
    let s = '<svg class="mrSvg" viewBox="0 0 200 300" aria-hidden="true">';
    [[50, 40, '#d8b43a'], [92, 10, '#e8c64a'], [134, 34, '#c8a42e'], [72, 70, '#5a9a4a'], [118, 60, '#6aaa52']].forEach(([x, top, c]) => {
      s += '<rect x="' + (x - 7) + '" y="' + top + '" width="14" height="' + (300 - top) + '" rx="5" fill="' + c + '"/>';
      for (let y = top + 34; y < 296; y += 38) s += '<rect x="' + (x - 9) + '" y="' + y + '" width="18" height="5" rx="2" fill="' + shade(c, -0.3) + '"/>';
      s += '<path d="M' + x + ' ' + (top + 30) + ' q28 -18 46 -6 q-26 0 -46 6z M' + x + ' ' + (top + 70) + ' q-30 -14 -44 0 q24 -4 44 0z" fill="#4a8a3a"/>';
    });
    return s + '</svg>';
  }
  function mountains(c) {
    c = c || '#3a8a4a';
    return '<svg class="mrSvg" viewBox="0 0 300 260" aria-hidden="true"><path d="M0 260 L80 70 L150 190 L210 40 L300 260Z" fill="' + shade(c, -0.25) + '"/><path d="M40 260 L120 110 L200 260Z" fill="' + c + '"/><path d="M190 260 L250 130 L300 260Z" fill="' + shade(c, 0.15) + '"/><path d="M210 40 L224 66 L212 62 L200 70 L196 66Z" fill="#f4f8ff"/><path d="M80 70 L92 94 L80 90 L70 96Z" fill="#f4f8ff"/><path d="M0 230 q60 -24 120 0 q60 24 120 0 q30 -12 60 0" stroke="#fff" stroke-width="10" fill="none" opacity=".35"/></svg>';
  }
  function waves() {
    let s = '<svg class="mrSvg" viewBox="0 0 320 220" aria-hidden="true">';
    [[40, 150, 1], [140, 120, 1.25], [240, 150, 1]].forEach(([x, y, k]) => {
      s += '<path d="M' + (x - 70 * k) + ' 220 Q' + (x - 60 * k) + ' ' + (y - 60 * k) + ' ' + x + ' ' + (y - 70 * k) + ' Q' + (x + 50 * k) + ' ' + (y - 72 * k) + ' ' + (x + 40 * k) + ' ' + (y - 20 * k) + ' Q' + (x + 20 * k) + ' ' + (y - 50 * k) + ' ' + (x - 4 * k) + ' ' + (y - 30 * k) + ' Q' + (x + 30 * k) + ' ' + (y + 10 * k) + ' ' + (x + 70 * k) + ' 220Z" fill="#2a6ab0" stroke="#e8f4ff" stroke-width="5"/>';
    });
    return s + '</svg>';
  }
  function claw() { return '<svg class="mrSvg" viewBox="0 0 100 100" aria-hidden="true"><path d="M30 80 Q20 40 50 14 Q60 40 72 52 Q80 70 70 86 Q50 96 30 80Z" fill="#ffe27a" stroke="#c8862a" stroke-width="4"/><circle cx="50" cy="50" r="30" fill="#fff6c0" opacity=".25"/></svg>'; }
  function wall() { return '<svg class="mrSvg" viewBox="0 0 600 200" aria-hidden="true">' + [[300, 190, 290, 70], [300, 190, 210, 50], [300, 190, 130, 34]].map(([cx, cy, rx, ry], i) => '<path d="M' + (cx - rx) + ' ' + cy + ' A' + rx + ' ' + ry + ' 0 0 1 ' + (cx + rx) + ' ' + cy + '" stroke="' + ['#8a6a3a', '#9a7a44', '#aa8a4e'][i] + '" stroke-width="' + (26 - i * 5) + '" fill="none"/><path d="M' + (cx - rx) + ' ' + cy + ' A' + rx + ' ' + ry + ' 0 0 1 ' + (cx + rx) + ' ' + cy + '" stroke="#5a8a3a" stroke-width="4" fill="none" stroke-dasharray="10 8" transform="translate(0 -' + (12 - i * 2) + ')"/>').join('') + '</svg>'; }
  function ghost() { return person({ robe: '#8ab0d0', trim: '#d0e4f4', skin: '#d8e8f0', face: 'stern', hair: 'khan', hatc: '#5a7a9a' }); }

  const ROBE = {
    teu: () => teu(), con: o => teu({ kho: (o && o.kho) || '#2f7a4a', down: true }),
    rong: dragon, ruavang: turtle, boc: sack, tre: bamboo, nui: () => mountains(), song: waves, mong: claw, thanh: wall, ma: ghost,
    auco: () => person({ robe: '#f4a6c0', trim: '#fff0f4', sash: '#e8b84a', face: 'calm', hair: 'tien', flower: '#ffffff', back: '<path d="M60 180 Q10 120 30 60 Q40 140 80 160Z M140 180 Q190 120 170 60 Q160 140 120 160Z" fill="#fff0f6" opacity=".85"/>' }),
    mynuong: () => person({ robe: '#e86a7a', trim: '#ffe0a0', face: 'calm', hair: 'bun' }),
    sontinh: () => person({ robe: '#2f7a4a', trim: '#e8b84a', face: 'smile', hair: 'khan', hatc: '#1e4a2a', beard: true, item: 'staff', itemc: '#6ad080' }),
    thuytinh: () => person({ robe: '#2a5a9a', trim: '#a8d8ff', face: 'stern', hair: 'wave', beard: true, item: 'spear' }),
    giongnho: () => teu({ kho: '#c0301c', down: true }),
    giong: () => horse(person({ robe: '#7a7e8a', trim: '#e8b84a', face: 'stern', hair: 'helmet', hatc: '#5a5e68', armor: true, item: 'whip' }), { mane: 'fire' }),
    giac: () => person({ robe: '#3a3640', trim: '#7a7480', face: 'stern', hair: 'helmet', hatc: '#2a282e', plume: '#5a5a62', item: 'spear' }),
    dan: () => person({ robe: '#7a5a3a', trim: '#e8d0a0', face: 'smile', hair: 'khan', hatc: '#2a1a10', item: 'rice' }),
    dannu: () => person({ robe: '#5a6a3a', trim: '#f0d8a0', face: 'smile', hair: 'bun', flower: '#ffd24a' }),
    anduong: () => person({ robe: '#e0a82a', trim: '#c0301c', sash: '#c0301c', face: 'smile', hair: 'crown', beard: true, item: 'sword' }),
    trungtrac: () => elephant(person({ robe: '#c0301c', trim: '#e8b84a', face: 'calm', hair: 'helmet', hatc: '#e8b84a', plume: '#d8302a', armor: true, item: 'flag' })),
    trungnhi: () => elephant(person({ robe: '#d0602a', trim: '#e8b84a', face: 'calm', hair: 'helmet', hatc: '#e8b84a', plume: '#ffffff', armor: true, item: 'sword' })),
    tankhoa: () => horse(person({ robe: '#c0301c', trim: '#e8b84a', face: 'smile', hair: 'mu', item: 'scroll' }), { color: '#e8e4dc', mane: 'plain', saddle: '#2a5a9a' }),
    longcan: () => person({ robe: '#2a5a9a', trim: '#e8b84a', face: 'smile', hair: 'khan', hatc: '#1a2a4a', item: 'parasol' }),
    cokieu: () => person({ robe: '#c0301c', trim: '#e8b84a', face: 'smile', hair: 'khan', hatc: '#c0301c', item: 'flag', itemc: '#e8b84a' })
  };
  // kích thước (phần trăm bề ngang sân khấu) và tỉ lệ khung
  const SIZE = { rong: [34, 250 / 520], ruavang: [26, 240 / 380], giong: [26, 300 / 380], tankhoa: [24, 300 / 380], trungtrac: [26, 320 / 400], trungnhi: [26, 320 / 400], boc: [9, 1.2], tre: [11, 1.5], nui: [24, 260 / 300], song: [24, 220 / 320], mong: [5, 1], thanh: [44, 1 / 3], con: [6, 1.4], giongnho: [7.5, 1.4] };

  // ======================= SÂN KHẤU =======================
  const CSS = `
#mrBox{position:fixed;inset:0;z-index:32;background:#0a0503;display:flex;align-items:center;justify-content:center}
#mrBox[hidden]{display:none}
#mrBox .mrFrame{position:relative;width:min(100vw,calc(100vh * 16 / 9));width:min(100vw,calc(100dvh * 16 / 9));aspect-ratio:16/9;overflow:hidden;container-type:inline-size;font-family:var(--f-body)}
#mrBox .mrL{position:absolute;inset:0;pointer-events:none}
#mrBox .mrL svg{width:100%;height:100%;display:block}
#mrBox .mrWater{position:absolute;left:0;right:0;top:61%;bottom:0;background:linear-gradient(180deg,#3a5a64 0%,#1e3a44 30%,#0e222a 100%);overflow:hidden}
#mrBox .mrWater::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(180deg,rgba(255,240,200,.0) 0 7px,rgba(255,230,180,.10) 7px 8px,rgba(255,255,255,0) 8px 17px);animation:mrRip 5s linear infinite}
#mrBox .mrWater::after{content:"";position:absolute;left:30%;right:30%;top:0;height:40%;background:radial-gradient(ellipse at 50% 0,rgba(255,200,120,.35),transparent 70%)}
@keyframes mrRip{from{background-position:0 0}to{background-position:0 34px}}
#mrBox .mrRefl{position:absolute;inset:auto;left:27%;width:46%;top:61%;aspect-ratio:600/330;transform:scaleY(-1);transform-origin:50% 50%;opacity:.2;filter:blur(1.5px);-webkit-mask-image:linear-gradient(0deg,transparent 10%,#000);mask-image:linear-gradient(0deg,transparent 10%,#000)}
#mrBox .mrPav{position:absolute;inset:auto;left:27%;width:46%;bottom:38.6%;aspect-ratio:600/330}
#mrBox .mrLane{position:absolute;left:0;right:0;top:0;overflow:hidden;pointer-events:none}
#mrBox .mrLane::after{content:"";position:absolute;left:0;right:0;bottom:0;height:2px;background:linear-gradient(90deg,transparent,rgba(255,240,210,.28),transparent)}
#mrBox .mrP{position:absolute;bottom:-1.5%;left:50%;transform:translateX(-50%) scale(var(--s,1)) scaleX(var(--f,1));transform-origin:50% 100%;transition-property:left,bottom,transform,opacity,filter;transition-timing-function:cubic-bezier(.45,.05,.4,1)}
#mrBox .mrBody{width:100%;height:100%;animation:mrBob var(--bd,2.6s) ease-in-out infinite;animation-delay:var(--dl,0s);transform-origin:50% 100%}
#mrBox .mrSvg{width:100%;height:100%;display:block;overflow:visible;filter:drop-shadow(0 .4cqw .5cqw rgba(0,0,0,.35))}
#mrBox .mrRing{position:absolute;left:50%;bottom:-.6cqw;width:110%;height:2.4cqw;transform:translateX(-50%);border-radius:50%;border:.25cqw solid rgba(230,245,255,.45);animation:mrRing 2.2s ease-out infinite}
@keyframes mrBob{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-2.5%) rotate(.6deg)}}
@keyframes mrRing{0%{transform:translateX(-50%) scale(.8);opacity:.8}100%{transform:translateX(-50%) scale(1.25);opacity:0}}
#mrBox .mrHop .mrBody{animation:mrHop .7s cubic-bezier(.3,1.4,.5,1)}
@keyframes mrHop{0%,100%{transform:translateY(0)}40%{transform:translateY(-22%) rotate(-4deg)}}
#mrBox .mrSpin .mrBody{animation:mrSpin .9s ease-in-out}
@keyframes mrSpin{to{transform:rotateY(360deg)}}
#mrBox .mrShake .mrBody{animation:mrShake .5s ease-in-out 2}
@keyframes mrShake{25%{transform:translateX(-4%) rotate(-5deg)}75%{transform:translateX(4%) rotate(5deg)}}
#mrBox .mrBow .mrBody{animation:mrBow 1.4s ease-in-out}
@keyframes mrBow{40%,60%{transform:rotate(14deg) translateY(4%)}}
#mrBox .mrArmR,#mrBox .mrArmL{transform-box:view-box;transition:transform .5s}
#mrBox .mrArmR{transform-origin:128px 174px}#mrBox .mrArmL{transform-origin:72px 174px}
#mrBox .mrUpR{transform:rotate(-112deg)}#mrBox .mrUpL{transform:rotate(112deg)}
#mrBox .mrWave .mrArmR{animation:mrWave .5s ease-in-out 4 alternate}
@keyframes mrWave{from{transform:rotate(-80deg)}to{transform:rotate(-135deg)}}
#mrBox .mrFx{position:absolute;inset:0;pointer-events:none;overflow:hidden}
#mrBox .mrSpl{position:absolute;width:.9cqw;height:.9cqw;border-radius:50%;background:rgba(225,245,255,.9);animation:mrSpl .9s ease-out forwards}
@keyframes mrSpl{from{transform:translate(0,0)}to{transform:translate(var(--dx),var(--dy));opacity:0}}
#mrBox .mrSpark{position:absolute;width:.7cqw;height:.7cqw;border-radius:50%;background:var(--c,#ffd24a);box-shadow:0 0 1cqw var(--c,#ffd24a);animation:mrSpk 1.3s ease-out forwards}
@keyframes mrSpk{from{transform:translate(0,0) scale(1)}to{transform:translate(var(--dx),var(--dy)) scale(.3);opacity:0}}
#mrBox .mrFlash{position:absolute;inset:0;background:radial-gradient(circle at var(--x,50%) 55%,rgba(255,240,180,.95),rgba(255,180,60,.3) 30%,transparent 60%);animation:mrFl .9s ease-out forwards}
@keyframes mrFl{from{opacity:1}to{opacity:0}}
#mrBox .mrFlood{position:absolute;left:0;right:0;bottom:0;height:0;background:linear-gradient(180deg,rgba(80,150,210,.55),rgba(20,60,110,.75));transition:height 2.6s ease-in-out;pointer-events:none}
#mrBox .mrFlood::before{content:"";position:absolute;left:0;right:0;top:-1cqw;height:2cqw;background:radial-gradient(ellipse at 50% 100%,rgba(230,245,255,.6),transparent 70%) 0 0/8cqw 2cqw repeat-x;animation:mrRip2 2s linear infinite}
@keyframes mrRip2{to{background-position:8cqw 0}}
#mrBox .mrLant{position:absolute;top:0;width:4.2%;aspect-ratio:1/2;animation:mrSwing 3.2s ease-in-out infinite;transform-origin:50% 0}
@keyframes mrSwing{50%{transform:rotate(3deg)}}
#mrBox .mrCap{position:absolute;left:0;right:0;bottom:0;padding:1.4cqw 3cqw 1.6cqw;min-height:15%;box-sizing:border-box;background:linear-gradient(0deg,rgba(18,6,3,.94),rgba(30,10,5,.78) 70%,rgba(30,10,5,0));color:#fff4dc;display:flex;align-items:flex-end;gap:2cqw}
#mrBox .mrCapT{flex:1;min-width:0}
#mrBox .mrWho{display:inline-block;margin-bottom:.5cqw;padding:.2cqw 1.2cqw;border-radius:.4cqw;background:#9e2616;font:800 clamp(11px,1.35cqw,17px) var(--f-body);letter-spacing:.06em;color:#ffe9b0}
#mrBox .mrSay{font:500 clamp(13px,1.85cqw,24px)/1.45 var(--f-body);text-shadow:0 1px 3px #000;min-height:2.9em}
#mrBox .mrBtns{display:flex;gap:.8cqw;flex:none}
#mrBox button{font-family:var(--f-body);cursor:pointer}
#mrBox .mrNext{border:1px solid #e8c070;background:linear-gradient(180deg,#c0301c,#7a1408);color:#fff0c8;border-radius:999px;padding:.7cqw 1.8cqw;font:800 clamp(12px,1.5cqw,18px) var(--f-body);white-space:nowrap}
#mrBox .mrTop{position:absolute;top:1.2cqw;left:1.6cqw;right:1.6cqw;display:flex;align-items:center;gap:1cqw;pointer-events:none}
#mrBox .mrTop > *{pointer-events:auto}
#mrBox .mrTitle{padding:.4cqw 1.4cqw;border-radius:999px;background:rgba(30,10,5,.7);border:1px solid rgba(232,192,112,.6);color:#ffe2a0;font:700 clamp(11px,1.3cqw,16px) var(--f-body)}
#mrBox .mrSp{margin-left:auto}
#mrBox .mrIco{display:flex;align-items:center;gap:.5cqw;border:1px solid rgba(232,192,112,.6);background:rgba(30,10,5,.7);color:#ffe2a0;border-radius:999px;padding:.4cqw 1.2cqw;font:700 clamp(11px,1.3cqw,16px) var(--f-body)}
#mrBox .mrIco svg{width:1.6cqw;height:1.6cqw;min-width:14px;min-height:14px;stroke:currentColor;fill:none;stroke-width:2}
#mrBox .mrIco[aria-pressed=false]{opacity:.6}
#mrBox .mrBanner{position:absolute;left:50%;top:16%;transform:translateX(-50%);text-align:center;padding:1.6cqw 4cqw 1.8cqw;background:linear-gradient(180deg,#b8301c,#7a1408);border:.3cqw solid #e8c070;box-shadow:0 1cqw 3cqw rgba(0,0,0,.5);color:#ffe9b0;border-radius:.4cqw;animation:mrUnroll .8s cubic-bezier(.2,.9,.3,1);white-space:nowrap}
#mrBox .mrBanner small{display:block;font:700 clamp(11px,1.3cqw,16px) var(--f-body);letter-spacing:.14em;text-transform:uppercase;color:#f8d890}
#mrBox .mrBanner b{display:block;font:800 clamp(20px,3.6cqw,46px)/1.15 var(--f-disp);color:#fff4d0;text-shadow:0 .3cqw 0 #3a0c06}
#mrBox .mrBanner .mrRow{display:flex;gap:1cqw;justify-content:center;margin-top:1.4cqw}
#mrBox .mrBanner .mrRow button{border:1px solid #e8c070;background:#fff2c8;color:#5a1a06;border-radius:999px;padding:.6cqw 1.6cqw;font:800 clamp(12px,1.4cqw,17px) var(--f-body)}
@keyframes mrUnroll{from{clip-path:inset(0 50% 0 50%)}to{clip-path:inset(0 0 0 0)}}
@media (prefers-reduced-motion:reduce){#mrBox .mrBody,#mrBox .mrRing,#mrBox .mrLant,#mrBox .mrWater::before{animation:none!important}}
`;
  const SKY = '<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="mrSkyG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a1230"/><stop offset=".35" stop-color="#4a2848"/><stop offset=".55" stop-color="#b8603e"/><stop offset=".62" stop-color="#f0b46a"/></linearGradient><radialGradient id="mrMoon"><stop offset="0" stop-color="#fff6d8"/><stop offset=".5" stop-color="#ffe6a0" stop-opacity=".5"/><stop offset="1" stop-color="#ffe6a0" stop-opacity="0"/></radialGradient></defs>' +
    '<rect width="1600" height="900" fill="url(#mrSkyG)"/><circle cx="1260" cy="170" r="150" fill="url(#mrMoon)"/><circle cx="1260" cy="170" r="52" fill="#fff4d6"/>' +
    [[180, 80], [420, 140], [760, 60], [980, 120], [1480, 90], [300, 220], [620, 200]].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="2.4" fill="#fff" opacity=".7"/>').join('') +
    '<path d="M0 560 L120 470 L260 520 L420 430 L560 500 L700 450 L860 520 L1000 440 L1160 500 L1320 430 L1480 490 L1600 450 L1600 560Z" fill="#3a2440" opacity=".9"/>' +
    '<path d="M0 560 L160 510 L320 540 L520 490 L720 540 L940 500 L1140 540 L1360 500 L1600 530 L1600 560Z" fill="#2a1a2e"/>' +
    '<g fill="#160c16">' + [40, 90, 140, 1460, 1510, 1560].map((x, i) => '<path d="M' + x + ' 560 L' + (x + 6) + ' ' + (300 + (i % 3) * 30) + ' L' + (x + 12) + ' 560Z"/><path d="M' + (x + 6) + ' ' + (320 + (i % 3) * 30) + ' q40 10 60 40 q-36 -16 -60 -20z M' + (x + 6) + ' ' + (360 + (i % 3) * 30) + ' q-44 6 -64 36 q34 -20 64 -24z"/>').join('') + '</g></svg>';
  const PAV = '<svg viewBox="0 0 600 330"><defs><linearGradient id="mrRoof" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a8402a"/><stop offset="1" stop-color="#5a1a10"/></linearGradient><linearGradient id="mrPil" x1="0" x2="1"><stop offset="0" stop-color="#7a1a10"/><stop offset=".5" stop-color="#c8402a"/><stop offset="1" stop-color="#7a1a10"/></linearGradient><pattern id="mrManh" width="8" height="10" patternUnits="userSpaceOnUse"><rect width="8" height="10" fill="#c8a060"/><rect width="8" height="2" fill="#8a6430"/><rect x="3.5" width="1" height="10" fill="#a8803c"/></pattern></defs>' +
    '<g fill="#3a2214">' + [70, 170, 300, 430, 530].map(x => '<rect x="' + (x - 6) + '" y="250" width="12" height="80"/>').join('') + '</g>' +
    '<rect x="40" y="236" width="520" height="22" fill="#6a3a1c"/><rect x="40" y="236" width="520" height="5" fill="#e8b84a"/>' +
    [80, 180, 420, 520].map(x => '<rect x="' + (x - 9) + '" y="130" width="18" height="110" fill="url(#mrPil)"/>').join('') +
    '<rect x="96" y="140" width="408" height="98" fill="url(#mrManh)" opacity=".92"/><rect x="190" y="140" width="220" height="98" fill="#1a0c08" opacity=".55"/><rect x="190" y="140" width="220" height="98" fill="url(#mrManh)" opacity=".5"/>' +
    '<path d="M96 140 h408" stroke="#e8b84a" stroke-width="5"/><path d="M190 238 v-98 M410 238 v-98" stroke="#7a1a10" stroke-width="8"/>' +
    '<path d="M30 140 Q10 120 0 96 Q60 112 130 100 L470 100 Q540 112 600 96 Q590 120 570 140Z" fill="url(#mrRoof)"/><path d="M40 136 h520" stroke="#e8b84a" stroke-width="4"/>' +
    '<rect x="160" y="70" width="280" height="32" fill="#7a2416"/><rect x="250" y="76" width="100" height="20" rx="3" fill="#e8b84a"/><path d="M262 86 h76" stroke="#7a2416" stroke-width="3" stroke-dasharray="8 6"/>' +
    '<path d="M120 74 Q100 58 90 36 Q150 52 200 44 L400 44 Q450 52 510 36 Q500 58 480 74Z" fill="url(#mrRoof)"/><path d="M130 70 h340" stroke="#e8b84a" stroke-width="4"/>' +
    '<path d="M200 44 Q300 28 400 44" stroke="#e8b84a" stroke-width="6" fill="none"/><circle cx="300" cy="28" r="11" fill="#ffd24a"/><path d="M286 30 q-18 -16 -34 -4 M314 30 q18 -16 34 -4" stroke="#e8b84a" stroke-width="5" fill="none" stroke-linecap="round"/>' +
    '<path d="M0 96 q-8 -16 4 -30 M600 96 q8 -16 -4 -30 M90 36 q-6 -14 6 -24 M510 36 q6 -14 -6 -24" stroke="#e8b84a" stroke-width="6" fill="none" stroke-linecap="round"/>' +
    [[60, '#d8302a'], [540, '#2a6ab0']].map(([x, c]) => '<line x1="' + x + '" y1="250" x2="' + x + '" y2="20" stroke="#5a3a1a" stroke-width="5"/><path d="M' + x + ' 22 l40 10 l-8 14 l8 14 l-40 -4z" fill="' + c + '" stroke="#e8b84a" stroke-width="2"/>').join('') + '</svg>';
  const LANT = '<svg viewBox="0 0 40 80"><line x1="20" y1="0" x2="20" y2="18" stroke="#3a2214" stroke-width="2"/><ellipse cx="20" cy="42" rx="16" ry="22" fill="#d8302a"/><ellipse cx="20" cy="42" rx="22" ry="26" fill="#ff8a3a" opacity=".25"/><path d="M8 42 h24 M10 32 h20 M10 52 h20" stroke="#ffd24a" stroke-width="1.5" opacity=".7"/><rect x="14" y="18" width="12" height="4" fill="#e8b84a"/><rect x="14" y="62" width="12" height="4" fill="#e8b84a"/><path d="M20 66 v12" stroke="#e8b84a" stroke-width="2"/></svg>';
  const FRONT = '<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice"><g opacity=".95">' +
    [[60, 860, 120, '#2f6a3a'], [180, 890, 90, '#3a7a44'], [1500, 870, 130, '#2f6a3a'], [1390, 895, 80, '#3a7a44']].map(([x, y, r, c]) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + r + '" ry="' + r * 0.34 + '" fill="' + c + '"/><path d="M' + x + ' ' + y + ' L' + (x - r * 0.8) + ' ' + (y - r * 0.12) + ' M' + x + ' ' + y + ' L' + (x + r * 0.8) + ' ' + (y - r * 0.1) + ' M' + x + ' ' + y + ' L' + x + ' ' + (y - r * 0.3) + '" stroke="' + shade(c, 0.3) + '" stroke-width="3"/>').join('') +
    '<path d="M240 900 q4 -120 -6 -170" stroke="#2f6a3a" stroke-width="6" fill="none"/><path d="M234 730 q-30 -40 0 -70 q30 30 0 70z M234 730 q-46 -14 -44 -54 q34 6 44 54z M234 730 q46 -14 44 -54 q-34 6 -44 54z" fill="#f28ab0"/><circle cx="234" cy="700" r="8" fill="#ffd24a"/>' +
    '<path d="M1330 900 q-4 -100 8 -140" stroke="#2f6a3a" stroke-width="6" fill="none"/><path d="M1338 760 q-26 -34 0 -60 q26 26 0 60z M1338 760 q-40 -12 -38 -46 q30 6 38 46z M1338 760 q40 -12 38 -46 q-30 6 -38 46z" fill="#f6a8c4"/></g></svg>';

  const X_SVG = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  const VO_SVG = '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/></svg>';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const LANES = [{ b: 39, s: 0.78 }, { b: 30, s: 0.9 }, { b: 21.5, s: 1 }];
  let box = null, cast = {}, cur = null, inputWas = null, voiceOn = true, playing = 0;

  function ensure() {
    if (box) return;
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    box = document.createElement('div'); box.id = 'mrBox'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Múa rối nước');
    document.body.appendChild(box);
    box.addEventListener('pointerdown', e => e.stopPropagation());
    document.addEventListener('keydown', e => {
      if (!box || box.hidden) return;
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); stop(); }
      else if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') { e.preventDefault(); e.stopPropagation(); if (cur) cur.skip(); }
    }, true);
  }
  function build(title) {
    box.innerHTML = '<div class="mrFrame">' +
      '<div class="mrL">' + SKY + '</div><div class="mrWater"></div><div class="mrL mrRefl">' + PAV + '</div><div class="mrL mrPav">' + PAV + '</div>' +
      LANES.map((l, i) => '<div class="mrLane" data-l="' + i + '" style="bottom:' + l.b + '%"></div>').join('') +
      '<div class="mrFlood"></div><div class="mrFx"></div><div class="mrL">' + FRONT + '</div>' +
      '<div class="mrLant" style="left:23.5%;top:22%">' + LANT + '</div><div class="mrLant" style="right:23.5%;top:22%;animation-delay:-1.4s">' + LANT + '</div>' +
      '<div class="mrTop"><span class="mrTitle">Múa rối nước · ' + esc(title) + '</span><button class="mrIco mrSp" type="button" aria-pressed="' + voiceOn + '" data-a="vo">' + VO_SVG + '<span>Đọc lời</span></button><button class="mrIco" type="button" data-a="x">' + X_SVG + '<span>Bỏ qua</span></button></div>' +
      '<div class="mrCap"><div class="mrCapT"><span class="mrWho" hidden></span><div class="mrSay"></div></div><div class="mrBtns"><button class="mrNext" type="button">Tiếp ›</button></div></div></div>';
    const pv = box.querySelector('.mrPav'), rf = box.querySelector('.mrRefl'); rf.style.top = '61%';
    box.querySelector('[data-a=x]').onclick = () => stop();
    box.querySelector('[data-a=vo]').onclick = e => { voiceOn = !voiceOn; e.currentTarget.setAttribute('aria-pressed', voiceOn); if (!voiceOn && HK.audio && HK.audio.hush) HK.audio.hush(); try { localStorage.setItem('hk.mr.vo', voiceOn ? '1' : '0'); } catch (_) {} };
    box.querySelector('.mrNext').onclick = () => cur && cur.skip();
    box.querySelector('.mrFrame').onclick = e => { if (e.target.closest('button')) return; if (cur) cur.skip(); };
    void pv; cast = {};
  }
  const frame = () => box.querySelector('.mrFrame');
  const lane = i => box.querySelector('.mrLane[data-l="' + i + '"]');

  // ---------- âm thanh nhỏ: trống, nước bắn ----------
  function sfx(name) {
    const A = HK.audio; if (!A || !A.ctx || A.on === false || (HK.CFG && HK.CFG.sfx === false)) return;
    const c = A.ctx, out = A.sfx || A.master || c.destination, t = c.currentTime + 0.01;
    try {
      if (name === 'drum' || name === 'tung') {
        const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(name === 'tung' ? 180 : 130, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.32);
        g.gain.setValueAtTime(0.9, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.45); o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.5);
      } else if (name === 'splash') {
        const n = c.sampleRate * 0.5, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.2);
        const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = 1400; f.Q.value = 0.6; g.gain.value = 0.55;
        s.connect(f); f.connect(g); g.connect(out); s.start(t);
      } else if (name === 'gong') {
        [220, 331, 441].forEach((fq, i) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = fq; g.gain.setValueAtTime(0.28 / (i + 1), t); g.gain.exponentialRampToValueAtTime(0.001, t + 1.8); o.connect(g); g.connect(out); o.start(t); o.stop(t + 1.9); });
      }
    } catch (e) {}
  }

  // ---------- con rối trên sân ----------
  function enter(id, kind, o) {
    o = o || {}; const L = LANES[o.lane == null ? 2 : o.lane], sz = SIZE[kind] || [12, 1.4];
    const el = document.createElement('div'); el.className = 'mrP';
    const w = sz[0] * (o.k || 1); el.style.width = w + '%';
    el.style.aspectRatio = (1 / sz[1]).toFixed(4);
    el.innerHTML = '<div class="mrBody" style="--dl:' + (-Math.random() * 2).toFixed(2) + 's">' + (ROBE[kind] ? ROBE[kind](o) : '') + '</div>' + (o.noRing ? '' : '<div class="mrRing"></div>');
    lane(o.lane == null ? 2 : o.lane).appendChild(el);
    const P = cast[id] = { el, kind, lane: o.lane == null ? 2 : o.lane, x: o.x == null ? 50 : o.x, s: (o.s || 1) * L.s, f: o.flip ? -1 : 1 };
    // xuất hiện: từ sau mành thủy đình, từ dưới nước, hoặc từ hai bên
    const from = o.from || 'water', sx = from === 'left' ? -18 : from === 'right' ? 118 : from === 'pav' ? 50 : P.x;
    el.style.transitionDuration = '0s'; el.style.left = sx + '%'; el.style.bottom = (from === 'water' || from === 'pav') ? '-110%' : '-1.5%';
    el.style.setProperty('--s', from === 'pav' ? P.s * 0.8 : P.s); el.style.setProperty('--f', P.f);
    void el.offsetWidth;
    const dur = o.dur || (from === 'water' || from === 'pav' ? 1.6 : 2.2);
    el.style.transitionDuration = dur + 's'; el.style.left = P.x + '%'; el.style.bottom = '-1.5%'; el.style.setProperty('--s', P.s);
    if (from === 'water' || from === 'pav') { setTimeout(() => splash(P.x, P.lane, 10), dur * 400); sfx('splash'); }
    return P;
  }
  function move(id, x, dur, o) {
    const P = cast[id]; if (!P) return; o = o || {}; P.x = x; P.el.style.transitionDuration = (dur || 1.8) + 's'; P.el.style.left = x + '%';
    if (o.flip != null) { P.f = o.flip ? -1 : 1; P.el.style.setProperty('--f', P.f); }
    if (o.s) { P.s = o.s * LANES[P.lane].s; P.el.style.setProperty('--s', P.s); }
  }
  function cls(id, c, ms) { const P = cast[id]; if (!P) return; P.el.classList.remove(c); void P.el.offsetWidth; P.el.classList.add(c); if (ms) setTimeout(() => P.el.classList.remove(c), ms); }
  function sink(id, dur) { const P = cast[id]; if (!P) return; dur = dur || 1.4; P.el.style.transitionDuration = dur + 's'; P.el.style.bottom = '-110%'; splash(P.x, P.lane, 8); sfx('splash'); delete cast[id]; setTimeout(() => P.el.remove(), dur * 1000 + 100); }
  function leave(id, side, dur) { const P = cast[id]; if (!P) return; dur = dur || 2; P.el.style.transitionDuration = dur + 's'; P.el.style.left = (side === 'left' ? -25 : 125) + '%'; delete cast[id]; setTimeout(() => P.el.remove(), dur * 1000 + 100); }
  function fly(id, dur) { const P = cast[id]; if (!P) return; dur = dur || 2.4; P.el.style.transitionDuration = dur + 's'; P.el.style.bottom = '160%'; P.el.style.opacity = '0'; P.el.style.setProperty('--s', P.s * 0.6); delete cast[id]; setTimeout(() => P.el.remove(), dur * 1000 + 100); }
  function swap(id, kind, o) { const P = cast[id]; if (!P) return; const x = P.x, l = P.lane; flash(x); P.el.remove(); delete cast[id]; return enter(id, kind, Object.assign({ x, lane: l, from: 'here', dur: 0.01 }, o)); }
  function splash(x, l, n) {
    const fx = box.querySelector('.mrFx'), b = LANES[l == null ? 2 : l].b;
    for (let i = 0; i < (n || 8); i++) { const d = document.createElement('i'); d.className = 'mrSpl'; d.style.left = (x + (Math.random() - 0.5) * 4) + '%'; d.style.bottom = b + '%'; d.style.setProperty('--dx', ((Math.random() - 0.5) * 7) + 'cqw'); d.style.setProperty('--dy', (-2 - Math.random() * 6) + 'cqw'); fx.appendChild(d); setTimeout(() => d.remove(), 950); }
  }
  function sparks(x, y, n, colors) {
    const fx = box.querySelector('.mrFx'); colors = colors || ['#ffd24a', '#ff7a3a', '#fff4c0', '#ff5a8a'];
    for (let i = 0; i < (n || 26); i++) { const d = document.createElement('i'); d.className = 'mrSpark'; d.style.left = x + '%'; d.style.top = y + '%'; const a = Math.random() * 6.283, r = 4 + Math.random() * 10; d.style.setProperty('--dx', Math.cos(a) * r + 'cqw'); d.style.setProperty('--dy', Math.sin(a) * r + 'cqw'); d.style.setProperty('--c', colors[i % colors.length]); fx.appendChild(d); setTimeout(() => d.remove(), 1350); }
  }
  function flash(x) { const fx = box.querySelector('.mrFx'), d = document.createElement('div'); d.className = 'mrFlash'; d.style.setProperty('--x', (x || 50) + '%'); fx.appendChild(d); setTimeout(() => d.remove(), 950); sfx('gong'); }
  function flood(h) { box.querySelector('.mrFlood').style.height = h + '%'; }

  // hẹn giờ trong một cảnh; sang cảnh mới (hoặc bấm Tiếp) thì chạy nốt các việc còn hẹn để sân khấu không lệch
  let pend = [];
  function T(fn, ms) { const h = { fn }; h.id = setTimeout(() => { pend = pend.filter(x => x !== h); try { fn(); } catch (e) {} }, ms); pend.push(h); }
  function flush() { const L = pend; pend = []; for (const h of L) { clearTimeout(h.id); try { h.fn(); } catch (e) {} } }
  // ======================= TÍCH TRÒ =======================
  // mỗi cảnh: [người nói, lời, hàm diễn]; người nói '' là lời kể
  const V = { 'Chú Tễu': { id: 'cuoi' }, 'Lạc Long Quân': { id: 'vuahung' }, 'Âu Cơ': { id: 'mynuong' }, 'Sơn Tinh': { id: 'lactuong' }, 'Thủy Tinh': { id: 'tuongngua' }, 'Cậu bé Gióng': { id: 'mucdong' },
    'Rùa Vàng': { id: 'gialang' }, 'An Dương Vương': { id: 'anduong' }, 'Trưng Trắc': { id: 'mynuong' }, 'Trưng Nhị': { id: 'quanho' }, '': { id: 'onglai' } };
  const SHOWS = {
    tieu: { title: 'Chú Tễu ra mắt', page: 'muaroi', beats: [
      ['Chú Tễu', 'Kính thưa bà con cô bác! Tễu xin chào cả làng! Tễu là chú bé bụng phệ của phường rối nước đây.', () => { enter('teu', 'teu', { from: 'pav', x: 46 }); T(() => cls('teu', 'mrWave', 2200), 1700); }],
      ['Chú Tễu', 'Sân khấu của Tễu là mặt ao, gọi là thủy đình. Các nghệ nhân đứng sau tấm mành tre kia, ngâm mình dưới nước, điều khiển con rối bằng sào và dây giấu dưới mặt nước.', () => { move('teu', 30, 2); cls('teu', 'mrHop', 800); }],
      ['Chú Tễu', 'Rối của Tễu tạc bằng gỗ sung cho nhẹ, sơn son thếp vàng nhiều lớp để khỏi thấm nước. Nghề này có từ thời Lý, gần một nghìn năm rồi đấy!', () => { move('teu', 58, 2.4, { flip: true }); T(() => cls('teu', 'mrSpin', 1000), 1200); }],
      ['Chú Tễu', 'Mỗi lần người nghe xong một chuyện xưa, Tễu sẽ mời phường rối diễn lại cho mà xem. Giờ Tễu xin phép vào trong, bà con nhớ đón xem nhé!', () => { cls('teu', 'mrBow', 1500); T(() => sink('teu'), 1800); }]
    ] },
    rongtien: { title: 'Con Rồng cháu Tiên', page: 'rongtien', quest: 'v1', beats: [
      ['Chú Tễu', 'Kính thưa bà con! Phường rối làng ta xin diễn tích Con Rồng cháu Tiên, chuyện cội nguồn của người Việt mình đây!', () => { enter('teu', 'teu', { from: 'pav', x: 44 }); T(() => cls('teu', 'mrWave', 2000), 1600); }],
      ['', 'Ngày xưa, dưới nước sâu có Lạc Long Quân, nòi Rồng, sức khỏe vô địch, thường lên cạn giúp dân diệt trừ yêu quái.', () => { leave('teu', 'left', 2.2); T(() => enter('rong', 'rong', { from: 'right', x: 68, lane: 1, flip: true, dur: 3 }), 600); }],
      ['', 'Trên núi cao có nàng Âu Cơ dòng Tiên, xinh đẹp tuyệt trần, nghe tiếng đất Lạc Việt nhiều hoa thơm cỏ lạ thì tìm đến thăm.', () => { enter('auco', 'auco', { from: 'pav', x: 33, lane: 1 }); }],
      ['', 'Rồng gặp Tiên, đem lòng thương mến, rồi nên duyên vợ chồng.', () => { move('rong', 60, 2.2); move('auco', 40, 2.2); T(() => sparks(50, 40, 22, ['#ff8ab0', '#ffd24a', '#fff']), 1600); }],
      ['', 'Ít lâu sau, Âu Cơ sinh ra một cái bọc trăm trứng.', () => { enter('boc', 'boc', { from: 'water', x: 50, lane: 2 }); sfx('drum'); }],
      ['', 'Trăm trứng nở ra trăm người con, đứa nào cũng hồng hào, khỏe mạnh như thần!', () => { flash(50); sink('boc', 0.6); [34, 42, 50, 58, 66, 38, 46, 54, 62].forEach((x, i) => T(() => { enter('c' + i, 'con', { from: 'water', x, lane: i < 5 ? 2 : 1, dur: 0.9, kho: i % 2 ? '#c0301c' : '#2f7a4a' }); }, 200 + i * 140)); }],
      ['Lạc Long Quân', 'Ta là nòi Rồng ở miền nước thẳm, nàng là dòng Tiên ở chốn non cao. Ta đưa năm mươi con xuống biển, nàng đưa năm mươi con lên núi. Có việc thì báo cho nhau, đừng quên lời hẹn!', () => { cls('rong', 'mrShake', 1100); }],
      ['', 'Năm mươi con theo cha xuống biển, năm mươi con theo mẹ lên núi, chia nhau trông coi các phương.', () => { ['c0', 'c1', 'c5', 'c6'].forEach(k => leave(k, 'left', 2.6)); leave('auco', 'left', 3); ['c2', 'c3', 'c4', 'c7', 'c8'].forEach(k => leave(k, 'right', 2.6)); T(() => sink('rong', 1.6), 900); }],
      ['Chú Tễu', 'Người con trưởng làm vua, hiệu là Hùng Vương, đặt tên nước là Văn Lang. Bởi thế người Việt ta gọi nhau là đồng bào, nghĩa là cùng một bọc sinh ra đấy bà con ạ!', () => { enter('teu', 'teu', { from: 'water', x: 50 }); T(() => cls('teu', 'mrHop', 800), 1700); }]
    ] },
    sontinh: { title: 'Sơn Tinh, Thủy Tinh', page: 'sontinh', quest: 'v2', beats: [
      ['Chú Tễu', 'Lại là Tễu đây! Tích trò hôm nay: Sơn Tinh, Thủy Tinh, chuyện kén rể nhà vua Hùng!', () => { enter('teu', 'teu', { from: 'pav', x: 46 }); T(() => cls('teu', 'mrWave', 2000), 1600); }],
      ['', 'Vua Hùng thứ mười tám có người con gái là Mỵ Nương, người đẹp như hoa, tính nết hiền dịu. Vua muốn kén cho con một người chồng xứng đáng.', () => { sink('teu', 1.2); enter('mn', 'mynuong', { from: 'pav', x: 50, lane: 0 }); }],
      ['Sơn Tinh', 'Ta là Sơn Tinh, chúa miền non cao! Vẫy tay về đông, nổi cồn bãi; vẫy tay về tây, mọc núi đồi!', () => { enter('nui', 'nui', { from: 'water', x: 14, lane: 0, dur: 2.4 }); enter('st', 'sontinh', { from: 'left', x: 27, lane: 1 }); T(() => cls('st', 'mrWave', 2000), 2000); }],
      ['Thủy Tinh', 'Ta là Thủy Tinh, chúa miền nước thẳm! Gọi gió, gió đến; hô mưa, mưa về!', () => { enter('song', 'song', { from: 'water', x: 86, lane: 0, dur: 2.4 }); enter('tt', 'thuytinh', { from: 'right', x: 73, lane: 1, flip: true }); T(() => cls('tt', 'mrShake', 1100), 2000); }],
      ['', 'Vua hẹn: ai đem đủ sính lễ đến trước thì được rước Mỵ Nương. Lễ gồm trăm ván cơm nếp, trăm nệp bánh chưng, voi chín ngà, gà chín cựa, ngựa chín hồng mao.', () => { sfx('drum'); cls('mn', 'mrSpin', 1000); }],
      ['', 'Sáng sớm, Sơn Tinh mang đủ lễ vật đến trước, rước Mỵ Nương về núi.', () => { move('st', 44, 1.6); T(() => { leave('mn', 'left', 3); leave('st', 'left', 3); }, 1700); }],
      ['Thủy Tinh', 'Hừ! Ta đến chậm một bước! Dâng nước lên, đánh cho Sơn Tinh một trận!', () => { cls('tt', 'mrHop', 800); flood(18); sfx('splash'); move('song', 70, 2.4, { s: 1.5 }); T(() => splash(50, 2, 16), 900); }],
      ['', 'Nước dâng cao bao nhiêu, đồi núi dâng cao bấy nhiêu. Sơn Tinh bốc từng quả đồi, dời từng dãy núi chặn dòng nước lũ.', () => { enter('st', 'sontinh', { from: 'left', x: 24, lane: 1 }); move('nui', 20, 2.4, { s: 1.3 }); T(() => cls('st', 'mrWave', 2000), 1500); }],
      ['', 'Thủy Tinh đuối sức, đành rút quân. Nhưng năm nào hắn cũng dâng nước báo thù.', () => { flood(0); sink('tt', 1.8); T(() => sink('song', 1.6), 500); }],
      ['Chú Tễu', 'Thế nên năm nào làng ta cũng phải đắp đê cho chắc, giữ lấy ruộng lúa. Đê có vững thì làng mới yên, bà con nhỉ!', () => { leave('st', 'left', 2); sink('nui', 2); enter('teu', 'teu', { from: 'water', x: 52 }); T(() => cls('teu', 'mrHop', 800), 1700); }]
    ] },
    giong: { title: 'Thánh Gióng', page: 'thanhgiong', quest: 'v6', beats: [
      ['Chú Tễu', 'Tễu đây! Tích trò hôm nay là Thánh Gióng đánh giặc. Bà con giữ chặt nón, trận này to lắm đấy!', () => { enter('teu', 'teu', { from: 'pav', x: 46 }); T(() => cls('teu', 'mrWave', 2000), 1600); }],
      ['', 'Làng Phù Đổng có cậu bé lên ba, chẳng nói chẳng cười, đặt đâu nằm đấy.', () => { sink('teu', 1.2); enter('gn', 'giongnho', { from: 'pav', x: 36, lane: 1 }); }],
      ['', 'Giặc ngoại xâm tràn đến, khắp nơi khói lửa. Vua sai sứ giả đi khắp nơi tìm người tài cứu nước.', () => { sfx('drum'); [76, 86, 66].forEach((x, i) => T(() => enter('g' + i, 'giac', { from: 'right', x, lane: i === 2 ? 1 : 0, flip: true }), i * 400)); }],
      ['Cậu bé Gióng', 'Về tâu vua rèn cho ta một con ngựa sắt, một cây roi sắt, một tấm áo giáp sắt. Ta sẽ phá tan lũ giặc!', () => { cls('gn', 'mrHop', 800); }],
      ['', 'Bà con cả làng góp gạo nuôi Gióng. Gióng ăn bao nhiêu cũng không no, lớn nhanh như thổi.', () => { enter('d1', 'dan', { from: 'left', x: 16, lane: 2 }); enter('d2', 'dannu', { from: 'left', x: 24, lane: 1 }); T(() => move('gn', 36, 1.2, { s: 1.6 }), 1200); T(() => move('gn', 36, 1.2, { s: 2.3 }), 2600); }],
      ['', 'Ngựa sắt vừa mang tới, Gióng vươn vai thành tráng sĩ, nhảy lên ngựa. Ngựa hí vang, phun lửa!', () => { leave('d1', 'left', 2); leave('d2', 'left', 2); swap('gn', 'giong', { lane: 1, x: 34 }); T(() => sparks(44, 40, 30, ['#ff7a2a', '#ffd24a', '#ff4a1a']), 300); }],
      ['', 'Gióng xông vào trận, roi sắt quật tới đâu giặc tan tới đó.', () => { move('gn', 60, 1.6); T(() => { cls('gn', 'mrShake', 1000); sink('g2', 1.2); }, 1500); }],
      ['', 'Roi sắt gãy, Gióng nhổ những bụi tre bên đường quật vào giặc.', () => { enter('tre', 'tre', { from: 'water', x: 50, lane: 2, dur: 1.2 }); T(() => { flash(78); sink('g0', 1.2); sink('g1', 1.2); sink('tre', 1.4); }, 1600); }],
      ['', 'Giặc tan, Gióng phi ngựa lên núi Sóc, cởi áo giáp để lại, rồi cả người lẫn ngựa bay về trời.', () => { move('gn', 70, 1.4); T(() => fly('gn', 2.8), 1200); T(() => sparks(70, 20, 24), 2400); }],
      ['Chú Tễu', 'Gióng lớn lên nhờ cơm gạo của cả làng. Sức một người là sức của muôn người đấy, bà con ạ!', () => { enter('teu', 'teu', { from: 'water', x: 50 }); T(() => cls('teu', 'mrHop', 800), 1700); }]
    ] },
    ruavang: { title: 'Rùa Vàng giúp vua', page: 'ruavang', quest: 'c3', beats: [
      ['Chú Tễu', 'Tễu lại ra đây! Tích trò: Rùa Vàng giúp An Dương Vương xây thành Cổ Loa!', () => { enter('teu', 'teu', { from: 'pav', x: 46 }); T(() => cls('teu', 'mrWave', 2000), 1600); }],
      ['An Dương Vương', 'Ta đắp thành ở Phong Khê, sao ngày đắp đêm lở thế này? Phải lập đàn cầu đảo, xin trời đất giúp sức.', () => { sink('teu', 1.2); enter('adv', 'anduong', { from: 'left', x: 26, lane: 1 }); enter('thanh', 'thanh', { from: 'water', x: 50, lane: 0, dur: 2, s: 0.55, noRing: true }); T(() => sink('thanh', 1.6), 2600); }],
      ['', 'Đêm đêm lũ yêu quái kéo về phá thành. Đầu sỏ là con gà trắng nghìn năm hóa tinh trên núi Thất Diệu.', () => { [68, 80, 58].forEach((x, i) => T(() => enter('ma' + i, 'ma', { from: 'water', x, lane: i === 2 ? 2 : 0, flip: true }), i * 350)); }],
      ['Rùa Vàng', 'Ta là sứ Thanh Giang, đến giúp nhà vua trừ yêu, xây thành!', () => { enter('rua', 'ruavang', { from: 'water', x: 52, lane: 1, dur: 2.2 }); T(() => { flash(52); splash(52, 1, 18); }, 1500); }],
      ['', 'Rùa Vàng chỉ phép, lũ yêu quái tan tác, gà tinh bỏ chạy. Nửa tháng sau, thành Cổ Loa xây xong, xoáy tròn như vỏ ốc.', () => { ['ma0', 'ma1', 'ma2'].forEach((k, i) => T(() => sink(k, 1.2), i * 300)); T(() => enter('thanh', 'thanh', { from: 'water', x: 50, lane: 0, dur: 2.4, s: 0.6, noRing: true }), 1200); }],
      ['Rùa Vàng', 'Ta tặng nhà vua chiếc móng này. Làm lẫy nỏ thì giặc nào cũng không đến gần được. Nhưng nhớ cho: giữ nước phải luôn cảnh giác!', () => { enter('mong', 'mong', { from: 'here', x: 50, lane: 2, dur: 0.01, noRing: true }); T(() => move('mong', 30, 2), 200); T(() => { sparks(30, 55, 20); sink('mong', 0.4); }, 2300); }],
      ['', 'Rùa Vàng lặn xuống đầm. Vua cúi đầu cảm tạ, sai Cao Lỗ làm nỏ thần giữ thành.', () => { sink('rua', 2); cls('adv', 'mrBow', 1500); }],
      ['Chú Tễu', 'Nỏ thần mạnh thật, nhưng lòng người cảnh giác mới là chiếc lẫy giữ nước. Bà con nhớ lấy nhé!', () => { leave('adv', 'left', 2.4); sink('thanh', 2); enter('teu', 'teu', { from: 'water', x: 52 }); T(() => cls('teu', 'mrHop', 800), 1700); }]
    ] },
    haiba: { title: 'Hai Bà Trưng', page: 'loithe', quest: 'q23', beats: [
      ['Chú Tễu', 'Kính thưa bà con! Tích trò hôm nay oai hùng lắm: Hai Bà Trưng khởi nghĩa!', () => { enter('teu', 'teu', { from: 'pav', x: 46 }); T(() => cls('teu', 'mrWave', 2000), 1600); }],
      ['', 'Nước bị quân đô hộ cai trị, dân phải lên rừng săn voi, xuống biển mò ngọc. Chồng bà Trưng Trắc là Thi Sách bị chúng giết hại.', () => { sink('teu', 1.2); [70, 82].forEach((x, i) => enter('gd' + i, 'giac', { from: 'right', x, lane: i, flip: true })); }],
      ['Trưng Trắc', 'Một xin rửa sạch nước thù, hai xin đem lại nghiệp xưa họ Hùng!', () => { enter('tt', 'trungtrac', { from: 'pav', x: 34, lane: 1, dur: 2.2 }); sfx('drum'); }],
      ['Trưng Nhị', 'Ba kẻo oan ức lòng chồng, bốn xin vẻn vẹn sở công lênh này!', () => { enter('tn', 'trungnhi', { from: 'left', x: 16, lane: 2 }); sfx('drum'); }],
      ['', 'Mùa xuân năm 40, tiếng trống đồng vang khắp Mê Linh. Nghĩa quân bốn phương kéo về theo Hai Bà.', () => { [0, 1, 2].forEach(i => T(() => sfx(i % 2 ? 'tung' : 'drum'), i * 330)); enter('ck', 'cokieu', { from: 'left', x: 8, lane: 0 }); }],
      ['', 'Voi chiến xông lên, quân đô hộ tan vỡ. Viên thái thú bỏ thành Luy Lâu chạy trốn.', () => { move('tt', 56, 1.8); move('tn', 44, 2); T(() => { flash(76); sink('gd0', 1.2); sink('gd1', 1.2); }, 1700); }],
      ['', 'Nghĩa quân lấy lại sáu mươi lăm thành trì. Trưng Trắc lên ngôi vua, đóng đô ở Mê Linh.', () => { T(() => sparks(50, 30, 34), 400); cls('tt', 'mrHop', 800); cls('tn', 'mrHop', 800); }],
      ['Chú Tễu', 'Hai Bà là những nữ anh hùng đầu tiên trong sử nước ta. Bà con đọc thêm trang Lời thề sông Hát trong Sổ Sử Việt nhé!', () => { leave('tt', 'left', 3); leave('tn', 'left', 3); leave('ck', 'left', 3); enter('teu', 'teu', { from: 'water', x: 52 }); T(() => cls('teu', 'mrHop', 800), 1700); }]
    ] },
    cuitu: { title: 'Mưu cũi tù hạ thành', page: 'db_cuitu', quest: 'q149', beats: [
      ['Chú Tễu', 'Kính thưa bà con! Tích trò hôm nay: ba anh em áo vải đất Tây Sơn và mưu cũi tù hạ thành!', () => { enter('teu', 'teu', { from: 'pav', x: 46 }); T(() => cls('teu', 'mrWave', 2000), 1600); }],
      ['', 'Ở ấp Tây Sơn có ba anh em nhà nông, theo thầy học chữ, học võ. Quan lại tham nhũng, thuế má nặng nề, dân nghèo khổ cực.', () => { sink('teu', 1.2); [22, 32, 42].forEach((x, i) => T(() => enter('a' + i, 'dan', { from: 'left', x, lane: 1 + (i % 2) }), i * 380)); enter('dn', 'dannu', { from: 'right', x: 80, lane: 2, flip: true }); }],
      ['', 'Năm 1771, ba anh em dựng cờ khởi nghĩa, lấy của nhà giàu chia cho dân nghèo. Người theo đông như nước.', () => { enter('ck', 'cokieu', { from: 'left', x: 12, lane: 0 }); [0, 1, 2].forEach(i => T(() => sfx(i % 2 ? 'tung' : 'drum'), i * 330)); cls('dn', 'mrHop', 800); }],
      ['', 'Thành Quy Nhơn tường cao hào sâu, quân giữ đông, đánh thẳng thì khó.', () => { enter('thanh', 'thanh', { from: 'water', x: 74, lane: 0, dur: 2.4 }); move('a0', 30, 1.2); move('a1', 38, 1.2); move('a2', 46, 1.2); }],
      ['Anh Cả Tây Sơn', 'Anh em trói ta bỏ vào cũi, giả làm quân đi bắt được ta, khiêng vào nộp cho chúng!', () => { cls('a0', 'mrBow', 1200); T(() => { move('a0', 62, 2); move('a1', 56, 2.2); }, 600); }],
      ['', 'Nửa đêm, Anh Cả phá cũi, mở toang cổng thành. Nghĩa quân bên ngoài ùa vào, thành Quy Nhơn về tay nghĩa quân.', () => { flash(66); sfx('drum'); move('a2', 64, 1.4); move('ck', 56, 2); T(() => { sparks(66, 30, 34); cls('a0', 'mrHop', 800); cls('a1', 'mrHop', 800); }, 1200); }],
      ['', 'Năm 1778, Anh Cả lên ngôi Hoàng đế, niên hiệu Thái Đức, đóng đô ở thành Đồ Bàn.', () => { [30, 50, 70].forEach((x, i) => T(() => sparks(x, 24 + i * 4, 28), i * 380)); sfx('gong'); }],
      ['Chú Tễu', 'Mưu trí hơn sức mạnh, bà con nhỉ! Bà con đọc thêm trang Mưu cũi tù hạ thành trong Sổ Sử Việt nhé!', () => { ['a0', 'a1', 'a2', 'ck', 'dn'].forEach(k => leave(k, 'left', 3)); sink('thanh', 2); enter('teu', 'teu', { from: 'water', x: 52 }); T(() => cls('teu', 'mrHop', 800), 1700); }]
    ] },
    vinhquy: { title: 'Vinh quy bái tổ', page: 'khoacu', beats: [
      ['Chú Tễu', 'Làng ta có tin vui! Tân khoa {name} vừa đỗ {deg}, nay vinh quy bái tổ!', () => { enter('teu', 'teu', { from: 'pav', x: 50 }); T(() => cls('teu', 'mrWave', 2000), 1600); sfx('gong'); }],
      ['', 'Trống chiêng rộn ràng, cờ quạt rợp trời. Tân khoa áo mũ chỉnh tề, cưỡi ngựa về làng.', () => { move('teu', 70, 1.6); enter('ck', 'cokieu', { from: 'left', x: 46, lane: 1, dur: 3.2 }); enter('tk', 'tankhoa', { from: 'left', x: 30, lane: 2, dur: 3.4 }); enter('lc', 'longcan', { from: 'left', x: 14, lane: 1, dur: 3.6 }); [0, 1, 2, 3].forEach(i => T(() => sfx(i % 2 ? 'tung' : 'drum'), i * 420)); }],
      ['', 'Cả làng ra đón, ai cũng mừng rỡ: làng có người đỗ đạt là vinh dự của cả làng.', () => { enter('d1', 'dan', { from: 'right', x: 82, lane: 1, flip: true }); enter('d2', 'dannu', { from: 'right', x: 90, lane: 2, flip: true }); T(() => { cls('teu', 'mrHop', 800); cls('d1', 'mrHop', 800); }, 2200); }],
      ['{name}', 'Con xin lạy tạ tổ tiên, cảm tạ thầy dạy và bà con làng xóm. Con sẽ học hành chăm chỉ hơn nữa!', () => { cls('tk', 'mrBow', 1500); }],
      ['Chú Tễu', 'Học hành chăm chỉ thì có ngày vinh quy. Chúc mừng {deg} {name}! Bà con vỗ tay nào!', () => { [30, 50, 70].forEach((x, i) => T(() => sparks(x, 22 + i * 4, 28), i * 380)); cls('teu', 'mrSpin', 1000); sfx('gong'); }]
    ] }
  };
  // trang sổ có nút xem tích tương ứng
  const PAGE_SHOW = { rongtien: 'rongtien', sontinh: 'sontinh', thanhgiong: 'giong', trenga: 'giong', ruavang: 'ruavang', loithe: 'haiba', trungvuong: 'haiba', khoacu: 'vinhquy', muaroi: 'tieu' };
  if (HK.SUVIET) {
    HK.SUVIET.add([{ id: 'muaroi', ch: 9, img: 'thuy_dinh', title: 'Múa rối nước', era: 'Nghệ thuật dân gian', show: 'tieu',
      fn: S => !!(S && S.mr && S.mr.seen && S.mr.seen.length), hint: 'Xem một tích múa rối nước (chú Tễu sẽ mời sau khi bạn nghe xong chuyện Con Rồng cháu Tiên) để chép trang này.',
      story: ['Múa rối nước là nghệ thuật của cư dân lúa nước. Sân khấu là mặt ao hồ, phía sau có thủy đình che mành tre. Nghệ nhân đứng sau mành, ngâm mình dưới nước, điều khiển con rối bằng sào và dây giấu dưới mặt nước.',
        'Con rối tạc bằng gỗ sung cho nhẹ, sơn nhiều lớp cho khỏi thấm nước. Tích trò quen thuộc là cày cấy, đánh cá, múa rồng, đua thuyền, vinh quy bái tổ.',
        'Mở màn bao giờ cũng là chú Tễu: cậu bé bụng phệ, cởi trần, đóng khố, tóc để trái đào, cười tươi, vừa ra là chào khán giả và giới thiệu các trò.'],
      fact: 'Bia Sùng Thiện Diên Linh (năm 1121) ở chùa Long Đọi (Duy Tiên, Hà Nam) ghi lại một buổi múa rối nước chúc thọ vua Lý Nhân Tông, là dấu tích sớm nhất về nghệ thuật này. Làng Đào Thục (Đông Anh, Hà Nội), gần thành Cổ Loa, có phường rối nước lâu đời.',
      place: 'Làng rối nước Đào Thục (Đông Anh, Hà Nội); Nhà hát Múa rối Thăng Long (Hà Nội).' }]);
    for (const p of HK.SUVIET.pages()) if (PAGE_SHOW[p.id] && !p.show) p.show = PAGE_SHOW[p.id];
  }

  // ======================= DIỄN =======================
  const getS = () => (HK.game && HK.game.dbg && HK.game.dbg.save && HK.game.dbg.save()) || null;
  const mrState = S => { if (!S.mr || typeof S.mr !== 'object') S.mr = {}; S.mr.seen = S.mr.seen || []; S.mr.asked = S.mr.asked || []; return S.mr; };
  function play(id, ctx) {
    const sh = SHOWS[id]; if (!sh) return; ensure();
    try { voiceOn = localStorage.getItem('hk.mr.vo') !== '0'; } catch (_) {}
    if (HK.CFG && HK.CFG.voice === false) voiceOn = false;
    ctx = ctx || {}; const S = getS();
    const name = ctx.name || (HK.SQ && HK.SQ.api && HK.SQ.api.heroName && HK.SQ.api.heroName()) || 'hào kiệt', deg = ctx.deg || (HK.THI && HK.THI.deg()) || 'tân khoa';
    const fill = t => String(t).replace(/\{name\}/g, name).replace(/\{deg\}/g, deg);
    build(sh.title); box.hidden = false;
    if (HK.input && inputWas === null) { inputWas = HK.input.enabled; HK.input.enabled = false; HK.input.keys && HK.input.keys.clear(); }
    if (HK.hud && HK.hud.dlgOpen) { /* hội thoại đang mở thì vẫn diễn đè lên */ }
    const my = ++playing;
    const say = box.querySelector('.mrSay'), who = box.querySelector('.mrWho');
    let i = -1, wait = 0, typing = 0;
    const banner = (sub, title, btns) => {
      const b = document.createElement('div'); b.className = 'mrBanner'; b.innerHTML = '<small>' + esc(sub) + '</small><b>' + esc(title) + '</b>' + (btns ? '<div class="mrRow">' + btns + '</div>' : ''); frame().appendChild(b); return b;
    };
    const step = () => {
      if (my !== playing || box.hidden) return;
      clearTimeout(wait); clearInterval(typing); flush();
      i++;
      if (i >= sh.beats.length) return end();
      const [w, t0, act] = sh.beats[i], t = fill(t0), wn = fill(w);
      who.hidden = !wn; who.textContent = wn; let k = 0; say.textContent = '';
      typing = setInterval(() => { k += 2; say.textContent = t.slice(0, k); if (k >= t.length) clearInterval(typing); }, 24);
      try { act && act(); } catch (e) { console.warn('muaroi', e); }
      const A = HK.audio, spoke = voiceOn && A && A.say && A.say(t, V[w] || V['']);
      const minT = 2600 + t.length * (spoke ? 30 : 55);
      const t1 = performance.now();
      const chk = () => {
        if (my !== playing) return;
        const el = performance.now() - t1, talking = spoke && (A.speaking || (window.speechSynthesis && window.speechSynthesis.speaking));
        if (el > minT && (!talking || el > minT + 15000)) wait = setTimeout(step, 700); else wait = setTimeout(chk, 300);
      };
      wait = setTimeout(chk, 900);
    };
    const end = () => {
      clearTimeout(wait); clearInterval(typing); who.hidden = true; say.textContent = '';
      if (S) { const m = mrState(S); if (!m.seen.includes(id)) m.seen.push(id); }
      sfx('gong');
      const b = banner('Hết tích trò', sh.title, '<button type="button" data-a="again">Xem lại</button>' + (sh.page && HK.SUVIET ? '<button type="button" data-a="page">Đọc trang sổ</button>' : '') + '<button type="button" data-a="close">Đóng</button>');
      b.querySelector('[data-a=again]').onclick = e => { e.stopPropagation(); play(id, ctx); };
      const pg = b.querySelector('[data-a=page]'); if (pg) pg.onclick = e => { e.stopPropagation(); stop(); HK.SUVIET.open(sh.page); };
      b.querySelector('[data-a=close]').onclick = e => { e.stopPropagation(); stop(); };
      cur = { skip: () => {} };
    };
    cur = { skip: () => { if (HK.audio && HK.audio.hush) HK.audio.hush(); step(); } };
    // màn mở: băng rôn tên tích
    const b0 = banner('Phường rối nước xin trình diễn', sh.title);
    sfx('gong'); cur = { skip: () => { b0.remove(); cur = { skip: () => { if (HK.audio && HK.audio.hush) HK.audio.hush(); step(); } }; step(); } };
    wait = setTimeout(() => { if (my === playing && box.querySelector('.mrBanner') === b0) cur.skip(); }, 2600);
  }
  function stop() {
    playing++; for (const h of pend) clearTimeout(h.id); pend = []; if (!box) return; if (HK.audio && HK.audio.hush) HK.audio.hush(); box.hidden = true; box.innerHTML = ''; cast = {}; cur = null;
    if (HK.input && inputWas !== null) HK.input.enabled = inputWas; inputWas = null;
  }

  // ======================= MỜI XEM SAU NHIỆM VỤ =======================
  const qIdx = id => (HK.QUESTS || []).findIndex(q => q.id === id);
  function tick() {
    const G = HK.game, HUD = HK.hud; if (!G || !G.started || !HUD || HUD.dlgOpen || HUD.askOpen || (box && !box.hidden)) return;
    if (document.getElementById('svBook') && !document.getElementById('svBook').hidden) return;
    if (document.getElementById('thiBox') && !document.getElementById('thiBox').hidden) return;
    const S = getS(); if (!S || !S.q) return; const m = mrState(S);
    if (!m.init) { m.init = 1; for (const k in SHOWS) { const q = SHOWS[k].quest; if (q && qIdx(q) >= 0 && qIdx(q) < S.q.i - 1) m.asked.push(k); } }   // nhân vật cũ: không mời lại tích đã qua lâu
    for (const k in SHOWS) {
      const sh = SHOWS[k]; if (!sh.quest || m.asked.includes(k) || m.seen.includes(k)) continue;
      const qi = qIdx(sh.quest); if (qi < 0 || qi >= S.q.i) continue;
      m.asked.push(k);
      if (!HUD.ask) return;
      HUD.ask('Chú Tễu mời xem múa rối nước', '«' + sh.title + '» — một tích trò ngắn trên thủy đình, kể lại chuyện bạn vừa nghe.', 'Xem ngay', 'Để sau', ok => { if (ok) play(k); else HUD.log('Có thể xem lại tích «' + sh.title + '» bằng nút Múa rối trong Sổ Sử Việt (phím J).', 'dim'); });
      return;
    }
  }
  // bản 205: bỏ lời mời xem múa rối tự hiện sau khi qua các chương (chủ game yêu cầu); vẫn xem được ở thủy đình / HK.MUAROI.play
  // setInterval(tick, 2000);

  HK.MUAROI = { play, stop, shows: SHOWS, next: () => cur && cur.skip() };
})(window.HK);
