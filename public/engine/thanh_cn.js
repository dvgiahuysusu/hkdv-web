/* =====================================================================
   thanh_cn.js — bản 257: sắp lại thanh chức năng theo yêu cầu chủ dự án
   • Thanh trên cùng chỉ còn 5 nút (thu nhỏ một chút): Thẻ GM (ngoài cùng) · Quà Tặng · Chợ Phiên · Sự Kiện · Cửa Hàng (icon rương báu).
     Nút mũi tên chỉ ẩn / hiện 3 nút Quà Tặng · Chợ Phiên · Sự Kiện.
   • Bộ chức năng thứ hai (Hành Trang · Kỹ Năng · Nhiệm Vụ · Bảng Xếp Hạng · Kỳ Trân · Bang Hội) nằm ở vòng chiêu:
     nút chuyển #bCN dùng ảnh nút xoay ở góc (b_swap), đặt phía trên giữa Tự đánh và Khinh công (chỗ nút cưỡi ngựa cũ) — bấm một lần hiện bộ chức năng, bấm lần nữa về các chiêu đánh.
     Nút Đổi mục tiêu ở góc giữ chức năng cũ; nút cưỡi ngựa dời sang trái một chút.
     Ở bộ chức năng ẩn 9 nút chiêu, Tự đánh, Khinh công, 2 ô thuốc, nút cưỡi ngựa; 6 nút cùng cỡ xếp lưới 3 × 2.
   Nạp sau game.js. Không sửa HTML gốc: chỉ ẩn / đặt lại vị trí bằng lớp CSS và nút tạo thêm.
   ===================================================================== */
(function () {
  'use strict';
  const HK = window.HK; if (!HK) return;
  const $ = id => document.getElementById(id);
  const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (_) { return null; } };

  const CSS = `
  /* thanh trên cùng: chỉ hiện các nút đã chọn; bỏ hàng phụ cũ */
  #menu.cn .mb:not(.cnTop):not(#bMenu){display:none!important}
  #menu.cn .more{display:none!important}
  #menu.cn #miniWrap,#menu.cn .mbtns{display:block!important}
  #menu.cn .mbtns{display:flex!important}
  #menu.cn .mb.cnTop{display:block!important;transform:none;transition:left .25s ease,opacity .2s,transform .12s;width:84px!important;height:84px!important;top:10px!important}
  #menu.cn .mb.cnTop:active{transform:scale(.92)}
  #menu.cn #bMenu{width:72px!important;height:72px!important;left:549px!important;top:16px!important;display:block!important;transform:none!important}
  #menu.cn.cnMin #bMenu{transform:scaleX(-1)!important}
  #menu.cn.cnMin .mb.cnHide{opacity:0;pointer-events:none!important;transform:scale(.6)}
  #menu.cn .cnTop .cnL,#wheel .cnF .cnL{position:absolute;left:50%;bottom:-4px;transform:translateX(-50%);white-space:nowrap;font:700 13px var(--f-body);color:#ffe9b0;text-shadow:0 0 3px #000,0 1px 2px #000;pointer-events:none}
  #wheel .cnF .cnL{font-size:calc(12px * var(--u,1));bottom:-6%}
  /* nút chuyển: ảnh nút xoay b_swap, phía trên vòng chiêu */
  #bCN{border:0;padding:0;border-radius:50%;cursor:pointer;background-color:transparent;transition:transform .12s}
  #bCN:active{transform:scale(.92)}
  #hud.cnMenu #bCN{filter:drop-shadow(0 0 8px #ffd26a) brightness(1.2)}
  /* chế độ bộ chức năng: ẩn 9 chiêu, Tự đánh, Khinh công, ô thuốc, cưỡi ngựa; hiện 6 nút cùng cỡ xếp lưới 3 × 2 */
  #wheel .cnF{display:none;border:0;padding:0;background-color:transparent;cursor:pointer;filter:drop-shadow(0 3px 5px rgba(0,0,0,.55));transition:transform .1s}
  #wheel .cnF:active{transform:scale(.92)}
  #wheel .cnF .cnI{position:absolute;left:50%;top:46%;transform:translate(-50%,-50%);pointer-events:none}
  #hud.cnMenu #wheel .cnF{display:block}
  #hud.cnMenu #wheel .sk,#hud.cnMenu #bAuto,#hud.cnMenu #bJump,#hud.cnMenu #wheel .rx,#hud.cnMenu #bRide,#hud.cnMenu #bTarget{display:none!important}
  `;

  // thanh trên: [phần tử data-sp gốc, nhãn, có ẩn khi thu gọn] — từ ngoài cùng (trái) vào gần mũi tên
  const TOP = [['m_trong', 'Thẻ GM', 0], ['m_qua', 'Quà Tặng', 1], ['m_cho', 'Chợ Phiên', 1], ['m_trongdan', 'Sự Kiện', 1], ['m_binh', 'Cửa Hàng', 0]];
  // bộ chức năng ở vòng chiêu: [id, ảnh, nhãn, hành động]
  const FN = [
    ['cnBag', 'm_tui', 'Hành Trang', () => $('bBag') && $('bBag').click()],
    ['cnSkill', 'm_sach', 'Kỹ Năng', () => $('bSkill') && $('bSkill').click()],
    ['cnQuest', 'm_nv', 'Nhiệm Vụ', () => $('bQuest') && $('bQuest').click()],
    ['cnBxh', 'm_bxh', 'Xếp Hạng', () => clickSp('m_bxh')],
    ['cnKyTran', 'm_binh', 'Kỳ Trân', () => { if (HK.TB && HK.TB.open) HK.TB.open(); else { const b = document.querySelector('#menu [data-sp="m_vang"]'); if (b) b.click(); } }],
    ['cnBang', 'm_lan', 'Bang Hội', () => clickSp('m_lan')]
  ];
  // lưới 3 cột × 2 hàng, mọi ô cùng cỡ, tính theo tâm vòng chiêu (đơn vị thiết kế × k): hàng trên Hành Trang · Kỹ Năng · Nhiệm Vụ, hàng dưới Xếp Hạng · Kỳ Trân · Bang Hội
  const GX = [-285, -160, -35], GY = [-190, -55], CELL = 88;   // bản 263: nhỏ hơn một chút (104 → 88)
  const clickSp = sp => { const b = document.querySelector('#menu [data-sp="' + sp + '"]:not(.cnTop)') || document.querySelector('#menu [data-sp="' + sp + '"]'); if (b) b.click(); };

  let built = false;
  function build() {
    if (built || !$('menu') || !$('wheel') || !HK.hud || !HK.hud.sp) return false; built = true;
    const st = document.createElement('style'); st.id = 'cnCss'; st.textContent = CSS; document.head.appendChild(st);
    const menu = $('menu'); menu.classList.add('cn'); menu.classList.remove('open');
    // --- thanh trên ---
    const arrowL = 549, step = 92;
    TOP.slice().reverse().forEach(([sp, lab, hide], i) => {
      const b = menu.querySelector('[data-sp="' + sp + '"]'); if (!b) return;
      if (b.parentNode !== menu) menu.appendChild(b);   // nút nằm trong hàng phụ cũ (.more) thì đưa ra thanh chính
      b.classList.add('cnTop'); if (hide) b.classList.add('cnHide');
      b.dataset.cnSlot = i; b.title = lab; if (!b.getAttribute('aria-label') || sp === 'm_binh') b.setAttribute('aria-label', lab);
      if (!b.querySelector('.cnL')) { const l = document.createElement('span'); l.className = 'cnL'; l.textContent = lab; b.appendChild(l); }
    });
    // Cửa Hàng dùng ảnh rương báu (ảnh cũ của Kỳ Trân); Kỳ Trân sang bộ dưới dùng ảnh bình gốm
    const shop = menu.querySelector('[data-sp="m_binh"]');
    if (shop) { shop.dataset.sp = 'm_shop'; HK.hud.sp(shop, 'm_vang'); }
    placeTop();
    // mũi tên: chỉ ẩn / hiện 3 nút (chặn hành vi mở hàng phụ cũ)
    menu.addEventListener('click', e => {
      if (!e.target.closest('#bMenu')) return; e.stopPropagation(); e.preventDefault();
      const min = menu.classList.toggle('cnMin'); ls('hk_cnMin', min ? '1' : '0'); $('bMenu').setAttribute('aria-expanded', String(!min)); placeTop();
    }, true);
    if (ls('hk_cnMin') === '1') menu.classList.add('cnMin');
    $('bMenu').setAttribute('aria-expanded', String(!menu.classList.contains('cnMin'))); $('bMenu').title = 'Ẩn / hiện Quà Tặng · Chợ Phiên · Sự Kiện';
    // --- vòng chiêu: nút chuyển (ảnh nút xoay) ---
    const wh = $('wheel');
    const sw = document.createElement('button'); sw.id = 'bCN'; sw.type = 'button'; HK.hud.sp(sw, 'b_swap');
    sw.onclick = e => { e.stopPropagation(); setMode(!$('hud').classList.contains('cnMenu')); }; wh.appendChild(sw);
    for (const [id, sp, lab, fn] of FN) {
      const b = document.createElement('button'); b.id = id; b.className = 'cnF'; b.type = 'button'; b.title = lab; b.setAttribute('aria-label', lab);
      const r = HK.hud.SPR && HK.hud.SPR[sp], ar = r ? r[2] / r[3] : 1, ic = document.createElement('i'); ic.className = 'cnI';   // ảnh giữ đúng tỉ lệ
      Object.assign(ic.style, { height: '100%', width: (100 * ar) + '%' }); HK.hud.sp(ic, sp); b.appendChild(ic);   // cùng chiều cao → vòng tròn của mọi icon bằng nhau (túi Hành Trang có cánh cung thò ra ngoài)
      const l = document.createElement('span'); l.className = 'cnL'; l.textContent = lab; b.appendChild(l);
      b.onclick = e => { e.stopPropagation(); fn(); }; wh.appendChild(b);
    }
    setMode(ls('hk_cnMode') === '1');
    // đặt lại sau mỗi lần co giãn
    const H = HK.hud, f0 = H.fit; H.fit = function () { const r = f0.apply(this, arguments); try { placeTop(); placeWheel(); } catch (e) { console.warn('thanh_cn', e); } return r; };
    placeWheel();
    return true;
  }
  function setMode(menuMode) {
    const hud = $('hud'); hud.classList.toggle('cnMenu', !!menuMode); ls('hk_cnMode', menuMode ? '1' : '0');
    const sw = $('bCN'); if (sw) { sw.title = menuMode ? 'Về các chiêu đánh' : 'Mở Hành Trang · Kỹ Năng · Nhiệm Vụ…'; sw.setAttribute('aria-label', sw.title); sw.setAttribute('aria-pressed', String(!!menuMode)); }
  }
  function placeTop() {
    const menu = $('menu'), min = menu.classList.contains('cnMin'), arrowL = 549, step = 92;
    // từ mũi tên ra ngoài: Cửa Hàng, Sự Kiện, Chợ Phiên, Quà Tặng, Thẻ GM; thu gọn thì Thẻ GM đứng ngay sau Cửa Hàng
    let n = 0; const order = ['m_shop', 'm_trongdan', 'm_cho', 'm_qua', 'm_trong'];
    for (const sp of order) {
      const b = menu.querySelector('.cnTop[data-sp="' + sp + '"]'); if (!b) continue;
      const hide = b.classList.contains('cnHide') && min;
      b.style.setProperty('left', (arrowL - 6 - (hide ? n : n + 1) * step) + 'px', 'important');
      if (!hide) n++;
    }
  }
  function placeWheel() {
    const w = innerWidth, h = innerHeight, vv = window.visualViewport, W = vv ? vv.width : w, Hh = vv ? vv.height : h;
    const k = HK.hud.k || 0.5, m = Math.round(Math.max(6, 10 * k)), cx = W - 126 * k - m * 0.4, cy = Hh - 122 * k - m * 0.4;
    const pol = (a, r) => [cx + Math.cos(a * Math.PI / 180) * r * k, cy - Math.sin(a * Math.PI / 180) * r * k];
    const put = (el, x, y, s) => { if (el) Object.assign(el.style, { left: Math.round(x - s / 2) + 'px', top: Math.round(y - s / 2) + 'px', width: Math.round(s) + 'px', height: Math.round(s) + 'px' }); };
    // nút chuyển: phía trên, giữa Tự đánh và Khinh công (chỗ nút cưỡi ngựa cũ); nút cưỡi ngựa dời sang trái
    const a = $('bAuto'), j = $('bJump');
    if (a && j && a.style.left) {
      const pa = parseFloat(a.style.left) + parseFloat(a.style.width) / 2, qa = parseFloat(a.style.top) + parseFloat(a.style.height) / 2;
      const pj = parseFloat(j.style.left) + parseFloat(j.style.width) / 2, qj = parseFloat(j.style.top) + parseFloat(j.style.height) / 2;
      const s = parseFloat(a.style.width) || 60; put($('bCN'), (pa + pj) / 2, Math.min(qa, qj) - s * 1.08, s);
      const [rx, ry] = pol(118, 400); put($('bRide'), rx, ry, s);
    }
    FN.forEach(([id], i) => put($(id), cx + GX[i % 3] * k, cy + GY[(i / 3) | 0] * k, CELL * k));
  }
  function init() { if (!build()) setTimeout(init, 300); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
