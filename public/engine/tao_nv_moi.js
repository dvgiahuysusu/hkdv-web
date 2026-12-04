/* =====================================================================
   tao_nv_moi.js — MÀN TẠO NHÂN VẬT KIỂU MỚI (bản demo theo ảnh mẫu chủ dự án)
   Bố cục: cột môn phái dọc bên trái (biểu tượng tròn, phái đang chọn phóng to + tên lớn),
   nhân vật 3D đứng giữa trên trận đồ đá, thẻ bên phải: "Tầm · Công · Vai trò", lời giới thiệu,
   thuộc tính, mạng năm cạnh (Công · Bạo · Hỗ trợ · Sinh tồn · Khống chế), các chiêu; nút "Tiếp"
   sang bước đặt tên. Giữ nguyên toàn bộ logic của game.js (dùng lại #crFac, #crRoute, #crSex,
   #crName, #crOk, #crBack, #crDesc, #crE) — tệp này chỉ sắp lại giao diện và đổi phông cảnh xem trước.
   Về giao diện cũ: localStorage 'hk.crCu' = '1' (hoặc bấm "Giao diện cũ").
   ===================================================================== */
(function (HK) {
  'use strict';
  if (!HK || HK.CRNEW) return;
  let off = false; try { off = localStorage.getItem('hk.crCu') === '1'; } catch (_) {}
  const C = HK.CRNEW = { off };
  if (off) { const g = () => (HK.R && HK.R.applyGfx ? gfxMax() : setTimeout(g, 200)); if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', g); else g(); return; }
  // hồ sơ từng phái: tầm đánh · loại công · vai trò, thuộc tính ngũ hành, 5 chỉ số (0–100)
  const P = {
    xichquy:  { tag: 'Tầm trung · Độc công · Tấn công',   el: 'Độc',  r: [85, 72, 20, 45, 55] },
    phudong:  { tag: 'Cận chiến · Ngoại công · Chống chịu', el: 'Thổ',  r: [70, 50, 25, 95, 72] },
    thanco:   { tag: 'Tầm xa · Ngoại công · Tấn công',    el: 'Kim',  r: [80, 88, 20, 35, 50] },
    lackiem:  { tag: 'Tầm trung · Nội công · Tấn công',   el: 'Thủy', r: [90, 80, 20, 40, 35] },
    thanthi:  { tag: 'Tầm trung · Nội công · Khống chế',  el: 'Mộc',  r: [60, 55, 40, 45, 92] },
    tranlinh: { tag: 'Tầm xa · Nội công · Khống chế',     el: 'Âm',   r: [65, 50, 45, 40, 86] },
    thanhphu: { tag: 'Cận chiến · Ngoại công · Tấn công', el: 'Hỏa',  r: [86, 92, 15, 60, 40] },
    truclam:  { tag: 'Cận chiến · Nội công · Hồi phục',   el: 'Quang', r: [45, 30, 85, 92, 40] },
    bachthao: { tag: 'Tầm xa · Nội công · Hỗ trợ',        el: 'Mộc',  r: [40, 35, 96, 62, 50] }
  };
  const EL = { 'Độc': '#8fdc6a', 'Thổ': '#e0b46a', 'Kim': '#f2d77a', 'Thủy': '#7fd6ff', 'Mộc': '#7ee0a0', 'Âm': '#b9a4ff', 'Hỏa': '#ff8a5c', 'Quang': '#ffe9a8' };
  const AX = ['Công', 'Bạo', 'Hỗ trợ', 'Sinh tồn', 'Khống chế'];

  const css = `
#crScr.crn{justify-content:stretch;align-items:stretch;padding:0;pointer-events:none}
#crScr.crn>.panel{display:none!important}
#crn{position:absolute;inset:0;pointer-events:none;font-family:var(--f-body);color:#eaf4ff}
#crn *{box-sizing:border-box}
#crn .mist{position:absolute;left:0;right:0;bottom:0;height:34%;background:linear-gradient(0deg,rgba(214,228,242,.42),rgba(214,228,242,0));pointer-events:none}
#crn .rail{position:absolute;left:0;top:0;bottom:0;width:clamp(92px,13vw,150px);pointer-events:auto;
  background:linear-gradient(90deg,rgba(14,26,58,.92),rgba(22,40,86,.78) 70%,rgba(22,40,86,0));border-right:1px solid rgba(160,200,255,.18);
  display:flex;flex-direction:column;align-items:center;padding:max(30px,env(safe-area-inset-top,0px)) 0 90px;overflow-y:auto;overflow-x:hidden;scrollbar-width:none}
#crn .rail::-webkit-scrollbar{display:none}
#crn #crFac{display:flex;flex-direction:column;align-items:center;gap:clamp(6px,1.4vh,14px);width:100%}
#crn #crFac .fac{all:unset;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:2px;width:100%;position:relative;
  font-family:var(--f-disp);font-size:clamp(11px,1.5vh,13px);font-weight:700;color:#d6e8ff;text-shadow:0 1px 3px #000,0 0 6px rgba(80,160,255,.6)}
#crn #crFac .fac small{display:none}
#crn #crFac .fac .fi{width:clamp(44px,7vh,60px);height:clamp(44px,7vh,60px);margin:0;border-radius:50%;
  box-shadow:0 0 0 2px rgba(190,225,255,.75),0 0 0 4px rgba(20,40,80,.8),0 0 12px rgba(120,190,255,.45);filter:saturate(.75) brightness(.9);transition:transform .2s,filter .2s}
#crn #crFac .fac:hover .fi{filter:none}
#crn #crFac .fac[aria-pressed=true] .fi{transform:scale(1.32) rotate(0deg);filter:none;
  box-shadow:0 0 0 2px #fff,0 0 0 5px rgba(90,170,255,.9),0 0 22px rgba(130,210,255,.95)}
#crn #crFac .fac[aria-pressed=true]{color:transparent;text-shadow:none;margin:10px 0 6px}
#crn #crFac .fac[aria-pressed=true]::before{content:'';position:absolute;top:50%;left:50%;width:clamp(74px,11vh,96px);height:clamp(74px,11vh,96px);
  transform:translate(-50%,-62%) rotate(45deg);border:1.5px solid rgba(220,240,255,.85);box-shadow:0 0 14px rgba(120,200,255,.6);pointer-events:none}
body:has(#crScr.crn:not([hidden])) #introTitle{display:none!important}
#crn .cbig{position:absolute;left:clamp(104px,14.5vw,166px);top:50%;transform:translateY(-50%);pointer-events:none;transition:top .25s;
  font-family:var(--f-disp);font-weight:800;font-size:clamp(26px,3.6vw,44px);letter-spacing:.02em;line-height:1;
  color:#f4fbff;text-shadow:0 0 18px rgba(110,200,255,.95),0 2px 0 #1b4a8c,0 4px 14px rgba(0,0,0,.6);white-space:nowrap}
#crn .cbig small{display:block;font-size:.34em;font-weight:600;letter-spacing:.12em;margin-top:8px;color:#bfe3ff;text-shadow:0 1px 4px #000}
#crn .card{position:absolute;right:max(14px,env(safe-area-inset-right,0px));top:max(14px,env(safe-area-inset-top,0px));width:min(440px,36vw);pointer-events:auto;
  background:linear-gradient(180deg,rgba(12,30,70,.82),rgba(12,30,70,.55));border:1px solid rgba(170,215,255,.35);border-radius:4px 22px 4px 22px;
  padding:16px 20px 14px;box-shadow:0 10px 30px rgba(0,10,40,.45);backdrop-filter:blur(3px)}
#crn .tag{display:flex;align-items:center;gap:10px;font-family:var(--f-disp);font-style:italic;font-weight:700;font-size:clamp(15px,1.7vw,21px);
  color:#e9f7ff;text-shadow:0 0 10px rgba(90,190,255,.9)}
#crn .tag i{flex:none;width:34px;height:34px;border-radius:50%;box-shadow:0 0 0 2px #cfeaff,0 0 12px rgba(120,200,255,.8)}
#crn #crDesc{margin:10px 0 0;font-size:13.5px;line-height:1.55;color:#e6eef8;background:none;border:0;padding:0;max-height:7.8em;overflow:auto}
#crn .elx{margin-top:10px;font-family:var(--f-disp);font-size:16px;font-weight:700}
#crn .elx b{font-weight:800}
#crn .radar{display:block;margin:6px auto 0;width:min(300px,100%);overflow:visible}
#crn .radar text{font-family:var(--f-disp);font-weight:800;font-size:15px;fill:#eaf6ff;paint-order:stroke;stroke:#0b2350;stroke-width:3px}
#crn .skr{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-top:6px}
#crn #crRoute{display:block}
#crn #crRoute .route{all:unset;display:block;width:100%}
#crn #crRoute .route>b,#crn #crRoute .route>span{display:none}
#crn #crRoute .ics{background:none!important;box-shadow:none!important;border:0!important;padding:0!important;display:flex;flex-wrap:wrap;gap:6px;justify-content:center}
#crn #crRoute .ic{width:34px;height:34px;border-radius:50%;box-shadow:0 0 0 1.5px rgba(200,230,255,.8),0 0 8px rgba(100,180,255,.5)}
#crn .sexb{position:absolute;left:50%;bottom:max(18px,env(safe-area-inset-bottom,0px));transform:translateX(-50%);pointer-events:auto;display:flex;gap:10px}
#crn #crSex{display:flex;gap:10px;background:none;border:0;padding:0}
#crn #crSex button{all:unset;cursor:pointer;min-width:84px;text-align:center;padding:9px 18px;border-radius:999px;font-family:var(--f-disp);font-weight:700;font-size:15px;
  color:#d6e8ff;background:rgba(14,32,72,.7);border:1px solid rgba(170,215,255,.45)}
#crn #crSex button[aria-pressed=true]{color:#082040;background:linear-gradient(180deg,#f2fbff,#b9e2ff);box-shadow:0 0 14px rgba(140,210,255,.8)}
#crn #crSex button:disabled{opacity:.35;cursor:not-allowed}
#crn .go{position:absolute;right:max(18px,env(safe-area-inset-right,0px));bottom:max(18px,env(safe-area-inset-bottom,0px));pointer-events:auto;
  cursor:pointer;min-width:min(260px,30vw);padding:14px 30px;border:2px solid #dff3ff;border-radius:10px;
  background:linear-gradient(180deg,#f4fbff,#c4e6ff);color:#5a2a10;font-family:var(--f-disp);font-weight:800;font-size:clamp(18px,2.2vw,26px);
  box-shadow:0 0 0 4px rgba(120,190,255,.35),0 0 22px rgba(140,210,255,.7)}
#crn .back{position:absolute;left:clamp(14px,3vw,34px);bottom:max(14px,env(safe-area-inset-bottom,0px));pointer-events:auto;cursor:pointer;
  all:unset;position:absolute;left:clamp(14px,3vw,34px);bottom:max(14px,env(safe-area-inset-bottom,0px));pointer-events:auto;cursor:pointer;
  display:flex;flex-direction:column;align-items:center;font-family:var(--f-disp);font-weight:800;font-size:14px;color:#eaf6ff;text-shadow:0 1px 3px #000}
#crn .back span{font-size:30px;line-height:1;color:#dff3ff;text-shadow:0 0 10px rgba(120,200,255,.9)}
#crn .old{position:absolute;right:max(18px,env(safe-area-inset-right,0px));bottom:calc(max(18px,env(safe-area-inset-bottom,0px)) + 74px);pointer-events:auto;
  all:unset;position:absolute;right:max(18px,env(safe-area-inset-right,0px));bottom:calc(max(18px,env(safe-area-inset-bottom,0px)) + 78px);pointer-events:auto;cursor:pointer;
  font-size:12px;color:#cfe6ff;text-decoration:underline;opacity:.8}
#crn .name{position:absolute;inset:0;display:none;align-items:center;justify-content:flex-end;padding:20px;pointer-events:none}
#crn.s2 .name{display:flex}
#crn.s2 .card,#crn.s2 .go,#crn.s2 .old,#crn.s2 .cbig,#crn.s2 .sexb{display:none}
#crn .nbox{pointer-events:auto;width:min(400px,92vw);margin-right:clamp(0px,4vw,60px);padding:22px 22px 18px;border-radius:4px 22px 4px 22px;
  background:linear-gradient(180deg,rgba(12,30,70,.9),rgba(12,30,70,.7));border:1px solid rgba(170,215,255,.4);box-shadow:0 10px 30px rgba(0,10,40,.5);display:flex;flex-direction:column;gap:12px}
#crn .nbox h3{margin:0;font-family:var(--f-disp);font-size:22px;color:#f4fbff;text-shadow:0 0 12px rgba(110,200,255,.9)}
#crn .nbox .csub{font-size:13px;color:#bcd6f2}
#crn #crName{width:100%;padding:12px 14px;border-radius:8px;border:1px solid rgba(170,215,255,.6);background:rgba(4,14,36,.75);color:#fff;font-size:17px;font-family:var(--f-disp)}
#crn #crE{color:#ffb3a3;font-size:13px;min-height:1em}
#crn .nrow{display:flex;gap:10px}
#crn #crOk{flex:1;cursor:pointer;padding:12px;border-radius:10px;border:2px solid #dff3ff;background:linear-gradient(180deg,#f4fbff,#c4e6ff);color:#5a2a10;font-family:var(--f-disp);font-weight:800;font-size:17px;box-shadow:0 0 16px rgba(140,210,255,.6)}
#crn .nb2{cursor:pointer;padding:12px 16px;border-radius:10px;border:1px solid rgba(170,215,255,.5);background:rgba(14,32,72,.7);color:#dff3ff;font-family:var(--f-disp);font-weight:700}
@media (max-width:760px){
  #crn .rail{width:78px;padding-bottom:70px}
  #crn .cbig{left:84px;font-size:26px}
  #crn .card{left:86px;right:8px;width:auto;top:8px;padding:10px 12px}
  #crn #crDesc{max-height:3.2em;font-size:12px}
  #crn .card .skr{display:none}
  #crn .radar{width:150px;margin-top:0}
  #crn .elx{margin-top:4px;font-size:13px}
  #crn .tag{font-size:13.5px} #crn .tag i{width:26px;height:26px}
  #crn #crFac .fac[aria-pressed=true]::before{width:62px;height:62px}
  #crn #crFac .fac[aria-pressed=true] .fi{transform:scale(1.12)}
  #crn .go{min-width:0;padding:11px 22px;font-size:18px}
  #crn .sexb{left:auto;right:150px;transform:none}
  #crn .old{bottom:70px}
}
@media (max-height:520px){ #crn .radar{width:190px} #crn #crDesc{max-height:3.2em} }
/* đăng nhập + chọn nhân vật cùng phong cách xanh bạc */
html.crnOn #introTitle h1{color:#f4fbff;text-shadow:0 0 18px rgba(110,200,255,.95),0 2px 0 #1b4a8c,0 6px 20px rgba(0,0,0,.5)}
html.crnOn #introTitle p{color:#dcecff;text-shadow:0 1px 3px rgba(0,0,0,.7)}
html.crnOn #loginScr .lac,html.crnOn #selScr .lac{background:linear-gradient(180deg,rgba(12,30,70,.88),rgba(12,30,70,.66));border:1px solid rgba(170,215,255,.45);border-radius:4px 22px 4px 22px;box-shadow:0 10px 30px rgba(0,10,40,.45);backdrop-filter:blur(3px)}
html.crnOn #loginScr .lac.band::before,html.crnOn #loginScr .lac.band::after,html.crnOn #selScr .lac.band::before,html.crnOn #selScr .lac.band::after{filter:grayscale(1) brightness(1.6);opacity:.45}
html.crnOn #loginScr .eyebrow,html.crnOn #selScr .eyebrow{color:#9fd4ff}
html.crnOn #loginScr h2,html.crnOn #selScr h2{color:#f4fbff;text-shadow:0 0 12px rgba(110,200,255,.9)}
html.crnOn #loginScr label{color:#cfe3fb}
html.crnOn #loginScr .fld input{background:rgba(4,14,36,.75);border-color:rgba(170,215,255,.55);color:#fff}
html.crnOn #loginScr .note{color:#bcd6f2}
html.crnOn #loginScr .btn.pri,html.crnOn #selScr .btn.pri{background:linear-gradient(180deg,#f4fbff,#c4e6ff);color:#5a2a10;border:2px solid #dff3ff;font-family:var(--f-disp);font-weight:800;box-shadow:0 0 16px rgba(140,210,255,.6)}
html.crnOn #selScr .btn:not(.pri){background:rgba(14,32,72,.7);border-color:rgba(170,215,255,.5);color:#dff3ff}
html.crnOn #selScr .slot{display:flex!important;flex-direction:row!important;align-items:center;gap:12px;padding:10px 14px;border-radius:10px;border:1px solid rgba(170,215,255,.35);text-align:left;background:rgba(4,14,36,.5);color:#e6eef8}
html.crnOn #selScr .slot[aria-pressed=true]{border-color:#dff3ff;background:linear-gradient(180deg,rgba(60,120,200,.55),rgba(20,50,110,.6));box-shadow:0 0 14px rgba(120,200,255,.5)}
html.crnOn #selScr .slot .lv{color:#f4fbff;text-shadow:0 0 8px rgba(110,200,255,.9)}
html.crnOn #selScr .slot span{color:#bcd6f2}
html.crnOn #selScr .slot.empty{justify-content:center;color:#cfe6ff;border:1px dashed rgba(170,215,255,.6);outline:none;font-weight:700}
html.crnOn #selScr .slot .lv{flex:none;width:40px;text-align:center}
`;
  function radarSvg(v, col) {
    const cx = 150, cy = 128, R = 92, n = 5, pt = (i, r) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; };
    const poly = r => Array.from({ length: n }, (_, i) => pt(i, r).map(x => x.toFixed(1)).join(',')).join(' ');
    let s = '<svg class="radar" viewBox="0 0 300 262" aria-label="Chỉ số môn phái">';
    s += '<defs><radialGradient id="crnG" cx="50%" cy="50%" r="60%"><stop offset="0" stop-color="' + col + '" stop-opacity=".2"/><stop offset="1" stop-color="' + col + '" stop-opacity=".75"/></radialGradient></defs>';
    for (const k of [1, 0.66, 0.33]) s += '<polygon points="' + poly(R * k) + '" fill="' + (k === 1 ? 'rgba(20,60,110,.45)' : 'none') + '" stroke="rgba(180,225,255,.55)" stroke-width="' + (k === 1 ? 2 : 1) + '"/>';
    for (let i = 0; i < n; i++) { const [x, y] = pt(i, R); s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + x.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="rgba(180,225,255,.3)"/>'; }
    s += '<polygon points="' + Array.from({ length: n }, (_, i) => pt(i, R * v[i] / 100).map(x => x.toFixed(1)).join(',')).join(' ') + '" fill="url(#crnG)" stroke="' + col + '" stroke-width="2.5" style="filter:drop-shadow(0 0 6px ' + col + ')"/>';
    for (let i = 0; i < n; i++) { const [x, y] = pt(i, R + 24), t = AX[i]; s += '<text x="' + x.toFixed(1) + '" y="' + (y + 5).toFixed(1) + '" text-anchor="middle">' + t + '</text>'; }
    return s + '</svg>';
  }
  const $ = id => document.getElementById(id);
  let root = null, built = false, mo = null;
  function build() {
    const scr = $('crScr'); if (!scr || built) return !!built; if (!$('crFac') || !$('crOk')) return false;
    built = true;
    document.documentElement.classList.add('crnOn');
    const st = document.createElement('style'); st.id = 'crnCss'; st.textContent = css; document.head.appendChild(st);
    root = document.createElement('div'); root.id = 'crn';
    root.innerHTML = '<div class="mist"></div><div class="rail"></div><div class="cbig"></div>' +
      '<div class="card"><div class="tag"><i class="fi0"></i><span></span></div><div class="dsc"></div><div class="elx"></div><div class="rd"></div><div class="skr"></div></div>' +
      '<div class="sexb"></div><button type="button" class="old">Giao diện cũ</button><button type="button" class="go">Tiếp</button><button type="button" class="back"><span>↶</span>Trở về</button>' +
      '<div class="name"><div class="nbox"><h3>Đặt tên hào kiệt</h3><div class="csub"></div><div class="cnm"></div><div class="er"></div><div class="nrow"><button type="button" class="nb2">Chọn lại phái</button></div></div></div>';
    scr.appendChild(root);
    root.querySelector('.rail').appendChild($('crFac'));
    root.querySelector('.dsc').appendChild($('crDesc'));
    root.querySelector('.skr').appendChild($('crRoute'));
    root.querySelector('.sexb').appendChild($('crSex'));
    root.querySelector('.cnm').appendChild($('crName'));
    root.querySelector('.er').appendChild($('crE'));
    root.querySelector('.nrow').prepend($('crOk'));
    const back = $('crBack'), bk = root.querySelector('.back');
    bk.onclick = () => back.click();
    new MutationObserver(() => bk.style.display = back.hidden ? 'none' : '').observe(back, { attributes: true, attributeFilter: ['hidden'] }); bk.style.display = back.hidden ? 'none' : '';
    $('crOk').textContent = 'Tạo và vào làng';
    root.querySelector('.go').onclick = () => { root.classList.add('s2'); paint(); setTimeout(() => $('crName').focus(), 30); };
    root.querySelector('.nb2').onclick = () => root.classList.remove('s2');
    root.querySelector('.old').onclick = () => { try { localStorage.setItem('hk.crCu', '1'); } catch (_) {} location.reload(); };
    $('crName').addEventListener('keydown', e => { if (e.key === 'Enter') $('crOk').click(); });
    mo = new MutationObserver(paint);
    for (const id of ['crFac', 'crSex']) mo.observe($(id), { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-pressed'] });
    for (const id of ['loginScr', 'selScr', 'crScr']) if ($(id)) new MutationObserver(() => { scene(); lastKey = ''; paint(); }).observe($(id), { attributes: true, attributeFilter: ['hidden'] });
    root.querySelector('.rail').addEventListener('scroll', () => { lastKey = lastKey; paint(); });
    addEventListener('resize', () => { lastKey = ''; paint(); scene(); });
    scr.classList.add('crn'); paint(); scene();
    return true;
  }
  function cur() {
    const b = document.querySelector('#crFac .fac[aria-pressed=true]'), s = document.querySelector('#crSex button[aria-pressed=true]');
    return { id: b && b.dataset.id, sex: s ? s.dataset.v : 'M' };
  }
  let lastKey = '';
  function paint() {
    if (!root) return; const c = cur(); if (!c.id) return;
    const F = HK.FACTIONS && HK.FACTIONS[c.id], O = (HK.FAC_ORDER || []).find(f => f.id === c.id) || {}, p = P[c.id] || { tag: O.role || '', el: '', r: [60, 60, 60, 60, 60] };
    const name = (F && F.name) || O.name || c.id, col = EL[p.el] || '#8fd3ff';
    root.querySelector('.cbig').innerHTML = name + '<small>' + (O.weapon || '') + '</small>';
    const sel = document.querySelector('#crFac .fac[aria-pressed=true] .fi');
    if (sel) { const r = sel.getBoundingClientRect(), y = Math.max(40, Math.min(innerHeight - 140, r.top + r.height / 2)); root.querySelector('.cbig').style.top = y + 'px'; }
    root.querySelector('.nbox .csub').textContent = name + ' · ' + (HK.BODY_NAMES ? HK.BODY_NAMES[c.sex] || '' : (c.sex === 'F' ? 'Nữ' : 'Nam')) + ' · ' + p.tag;
    const k = c.id + (picOn() ? 'p' : ''); if (k === lastKey) { picLayout(); return; } lastKey = k;
    root.querySelector('.tag span').textContent = p.tag;
    const fi = root.querySelector('.fi0'); fi.removeAttribute('style'); fi.className = 'fi0'; if (HK.art && HK.art.facPaint) HK.art.facPaint(fi, c.id);
    root.querySelector('.elx').innerHTML = p.el ? '<span style="color:' + col + '">✦ Thuộc tính: <b>' + p.el + '</b></span>' : '';
    root.querySelector('.rd').innerHTML = picOn() ? radar3(p.r, col) : radarSvg(p.r, col);
    { let lo = root.querySelector('.dsc .lore'); if (!lo) { lo = document.createElement('p'); lo.className = 'lore'; root.querySelector('.dsc').appendChild(lo); } lo.textContent = (F && F.lore) || ''; } root.querySelector('.rd').dataset.pic = picOn() ? 1 : 0;
    picLayout();
  }
  // ---- phông cảnh xem trước: trời sương hồ sen + trận đồ đá sáng (thay nền nâu sẫm, trống đồng tối) ----
  let saved = null, skyTex = null, stoneTex = null;
  function mkSky() {
    const c = document.createElement('canvas'); c.width = 4; c.height = 512; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0, '#5f86c6'); gr.addColorStop(0.42, '#a9c3e4'); gr.addColorStop(0.62, '#dbe6f1'); gr.addColorStop(0.78, '#cbd8e6'); gr.addColorStop(1, '#7f95ab');
    g.fillStyle = gr; g.fillRect(0, 0, 4, 512); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t;
  }
  function mkStone() {
    const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
    if (HK.drawDrum) HK.drawDrum(g, 512, 'rgba(70,82,104,.85)', ['#eef2f7', '#b9c3d1']);
    else { g.fillStyle = '#dfe5ee'; g.fillRect(0, 0, 512, 512); }
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t;
  }
  function findDisc(sc) { let d = null; sc.traverse(o => { if (!d && o.isMesh && o.geometry && o.geometry.type === 'CircleGeometry' && o.geometry.parameters && o.geometry.parameters.radius === 230) d = o; }); return d; }
  // ======================= TẠO NHÂN VẬT: CẢNH SÂN ĐÌNH BÌNH MINH + KHUNG GỖ VÀNG (ảnh chủ dự án cung cấp) =======================
  const TB = { W: 1495, H: 1052, fx: 590, fy: 778, ch: 470 };   // ảnh nền assets/canh/tao_nv.webp; chân nhân vật đứng giữa trống đồng lát sân
  const TU = { url: 'assets/canh/tao_nv_ui.webp', W: 1213, H: 1133, rail: [0, 0, 189, 1012], card: [193, 0, 687, 822], title: [193, 826, 494, 209], next: [693, 826, 518, 128], light: [193, 1037, 266, 94], dark: [463, 1037, 253, 79] };
  const RAIL_Y = [115, 233, 330, 428, 527, 625, 722, 819, 916], RAIL_X = 94;
  const SKILL_XY = [[143, 659], [214, 659], [286, 659], [357, 659], [428, 659], [499, 659], [155, 732], [225, 732], [296, 732], [366, 732]];
  let tbTex = null, tbState = 0;
  function picOn() { return tbState === 2 && innerWidth / innerHeight >= 1.15; }
  function loadTb() {
    if (tbState) return; tbState = 1;
    new THREE.TextureLoader().load('assets/canh/tao_nv.webp', t => { t.encoding = THREE.sRGBEncoding; tbTex = t; tbState = 2; picLayout(); scene(); }, undefined, () => { tbState = 3; });
    const im = new Image(); im.onload = () => { try { railArt(im); } catch (e) { console.warn('khung môn phái', e); } picLayout(); }; im.src = TU.url;
  }
  // bản 291: thanh môn phái giữ nguyên thứ tự; khung kim cương vàng (vốn vẽ liền ở ô trên cùng) tách ra thành lớp riêng, chạy tới ô phái đang chọn.
  // Từ mảnh 'rail': dựng (1) thanh trơn — ô trên cùng thành vòng tròn thường; (2) khung kim cương — phần khác nhau giữa tranh gốc và thanh trơn, giới hạn trong hình thoi.
  let RAIL_ART = null;
  function railArt(im) {
    const [x0, y0, w, h] = TU.rail, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
    g.drawImage(im, x0, y0, w, h, 0, 0, w, h); const A = g.getImageData(0, 0, w, h), a = A.data, P = new Uint8ClampedArray(a);
    const cp = (sy, dy) => { for (let x = 0; x < w; x++) { const s0 = (sy * w + x) * 4, d0 = (dy * w + x) * 4; for (let k = 0; k < 4; k++) P[d0 + k] = a[s0 + k]; } };
    const cpX = (sy, dy, xa, xb) => { for (let x = xa; x < xb; x++) { const s0 = (sy * w + x) * 4, d0 = (dy * w + x) * 4; for (let k = 0; k < 4; k++) P[d0 + k] = a[s0 + k]; } };
    for (let y = 68; y < 165; y++) cp(y + 118, y);                                     // vòng ô 2 (tâm 233) đặt lên ô 1 (tâm 115)
    for (let y = 165; y < 188; y++) cp(280 + Math.floor((y - 165) / 23 * 5), y);       // khe giữa hai vòng
    for (let y = 44; y < 68; y++) cpX(280 + Math.floor((y - 44) / 24 * 5), y, 55, 135); // đỉnh hình thoi dưới hoa văn
    const pc = document.createElement('canvas'); pc.width = w; pc.height = h; const pg = pc.getContext('2d'); pg.putImageData(new ImageData(P, w, h), 0, 0);
    const Y0 = 30, DH = 170, dc = document.createElement('canvas'); dc.width = w; dc.height = DH; const dg = dc.getContext('2d'), D = dg.createImageData(w, DH);
    for (let y = 0; y < DH; y++) for (let x = 0; x < w; x++) { const i = ((y + Y0) * w + x) * 4, o = (y * w + x) * 4;
      const d = Math.max(Math.abs(a[i] - P[i]), Math.abs(a[i + 1] - P[i + 1]), Math.abs(a[i + 2] - P[i + 2]));
      const q = Math.abs(x - 94) / 92 + Math.abs(y + Y0 - 116) / 68, m = Math.max(0, Math.min(1, (1.12 - q) / 0.1));
      D.data[o] = a[i]; D.data[o + 1] = a[i + 1]; D.data[o + 2] = a[i + 2]; D.data[o + 3] = Math.min(a[i + 3], Math.max(0, Math.min(255, (d - 14) * 5))) * m; }
    dg.putImageData(D, 0, 0);
    RAIL_ART = { plain: pc.toDataURL('image/png'), dia: dc.toDataURL('image/png'), Y0, DH, cy: 115 };
  }
  function tbCover() {
    const W = innerWidth, H = innerHeight, k = Math.max(W / TB.W, H / TB.H);
    if (tbTex) { const rx = W / (TB.W * k), ry = H / (TB.H * k); tbTex.repeat.set(rx, ry); tbTex.offset.set((1 - rx) / 2, (1 - ry) / 2); }
    return { k, ox: (W - TB.W * k) / 2, oy: (H - TB.H * k) / 2 };
  }
  function sprT(el, key, w, h) {   // đặt mảnh ảnh khung vào phần tử, kéo theo kích thước w×h
    const [x, y, pw, ph] = TU[key], sx = w / pw, sy = h / ph;
    el.style.backgroundImage = 'url(' + TU.url + ')'; el.style.backgroundRepeat = 'no-repeat';
    el.style.backgroundSize = (TU.W * sx) + 'px ' + (TU.H * sy) + 'px'; el.style.backgroundPosition = (-x * sx) + 'px ' + (-y * sy) + 'px';
  }
  const cssPic = `
#crn.pic .mist{display:none}
#crn .hlr{display:none}
#crn.pic .hlr{position:absolute;pointer-events:none;background-repeat:no-repeat;transition:top .22s ease-out;filter:drop-shadow(0 0 6px rgba(255,180,60,.45))}
#crn.pic .rail{all:unset;position:absolute;pointer-events:auto;display:block;overflow:visible}
#crn.pic #crFac{display:block;position:absolute;inset:0;width:auto;gap:0}
#crn.pic #crFac .fac{position:absolute;margin:0!important;width:auto;transform:translate(-50%,-50%);color:#f6e6c4!important;text-shadow:0 1px 2px #000,0 0 4px #000!important;font-size:var(--lf)!important;gap:0}
#crn.pic #crFac .fac .fi{width:var(--ic)!important;height:var(--ic)!important;box-shadow:none!important;transform:translateY(var(--icy))!important;filter:brightness(.92)}
#crn.pic #crFac .fac[aria-pressed=true] .fi{width:var(--ic1)!important;height:var(--ic1)!important;transform:none!important;filter:none;box-shadow:0 0 16px rgba(255,190,90,.8)!important}
#crn.pic #crFac .fac[aria-pressed=true]::before{display:none}
#crn.pic #crFac .fac span.lb{position:absolute;left:50%;top:calc(50% + var(--lby));transform:translate(-50%,-50%);white-space:nowrap;pointer-events:none;font-family:var(--f-disp);font-weight:700;font-size:var(--lf2);line-height:1.2;letter-spacing:.02em;color:#fbe9c2;padding:1px .6em 2px;border-radius:999px;background:linear-gradient(180deg,rgba(74,26,12,.96),rgba(34,10,4,.96));border:1px solid rgba(214,160,74,.9);box-shadow:0 1px 4px rgba(0,0,0,.65),inset 0 1px 0 rgba(255,220,150,.25);text-shadow:0 1px 1px #000!important}
#crn.pic #crFac .fac:hover span.lb{border-color:#ffd98a;color:#fff}
#crn.pic #crFac .fac[aria-pressed=true] span.lb{opacity:0}
#crn.pic .ttl{position:absolute;left:0;top:0;pointer-events:none;display:flex;align-items:center;font-family:var(--f-disp);font-style:italic;font-weight:800;color:#ffe6b0;text-shadow:0 2px 3px #3a0d06,0 0 10px rgba(255,190,90,.35)}
#crn.pic .cbig{transition:top .22s ease-out;white-space:nowrap;left:var(--bx)!important;top:var(--by)!important;transform:none!important;font-style:italic;color:#fff1d8;font-size:var(--bf)!important;text-shadow:0 2px 0 #6b1a10,0 4px 10px rgba(0,0,0,.55),0 0 2px #3a0d06!important;letter-spacing:.01em}
#crn.pic .cbig small{display:block;width:fit-content;margin:4px 0 0 6%;padding:4px 34px;font-style:normal;font-size:.36em;letter-spacing:.04em;color:#fff3e0;text-shadow:0 1px 2px #000;
  background:linear-gradient(90deg,rgba(110,18,12,0),#7e1d13 12%,#9a2a18 50%,#7e1d13 88%,rgba(110,18,12,0));clip-path:polygon(3% 20%,12% 4%,40% 12%,70% 0,97% 14%,100% 70%,88% 96%,55% 88%,22% 100%,0 76%)}
#crn.pic .card{all:unset;position:absolute;pointer-events:auto;display:block}
#crn.pic .card>*{position:absolute;margin:0}
#crn.pic .tag{gap:0;font-size:var(--tf);color:#fff0d0;text-shadow:0 1px 3px #000;display:flex;align-items:center;white-space:nowrap}
#crn.pic .tag i{position:absolute;width:var(--hi);height:var(--hi);border-radius:50%;box-shadow:none}
#crn.pic .dsc #crDesc{max-height:none;height:100%;font-family:'Times New Roman',var(--f-body),serif;font-size:var(--df);line-height:1.32;color:#f4e6cf;overflow:auto;padding:0}
#crn.pic .elx{font-size:var(--ef);margin:0}
#crn.pic .rd .radar{width:100%;height:100%;margin:0}
#crn.pic .rd text{fill:#fff3dc;stroke:#2a0e06;font-size:17px}
#crn.pic .skr{inset:0;pointer-events:none}
#crn.pic #crRoute,#crn.pic #crRoute .route,#crn.pic #crRoute .ics{position:static!important;display:block!important}
#crn.pic #crRoute .ic{position:absolute;width:var(--si)!important;height:var(--si)!important;transform:translate(-50%,-50%);margin:0!important;box-shadow:none!important;pointer-events:auto}
#crn.pic .old{all:unset;position:absolute;cursor:pointer;pointer-events:auto;display:grid;place-items:center;font-family:var(--f-body);font-size:var(--of);color:#f2dfbd;text-decoration:none}
#crn.pic .sexb{left:0;bottom:auto;transform:none;gap:0}
#crn.pic #crSex button{all:unset;position:absolute;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:.35em;font-family:var(--f-disp);font-weight:800;font-size:var(--xf);color:#4a2310;text-shadow:none}
#crn.pic #crSex button .sy{font-size:1.1em;font-weight:700}
#crn.pic #crSex button[aria-pressed=false]{color:#e9cf9a}
#crn.pic #crSex button[aria-pressed=true]{filter:drop-shadow(0 0 10px rgba(255,210,120,.65))}
#crn.pic #crSex button:disabled{opacity:.4}
#crn.pic .go{all:unset;position:absolute;cursor:pointer;pointer-events:auto;display:grid;place-items:center;font-family:var(--f-disp);font-weight:800;font-size:var(--nf);color:#fff3dc;text-shadow:0 2px 2px #4a0a05,0 0 10px rgba(255,170,90,.5);padding-bottom:.08em}
#crn.pic .go:active{transform:scale(.97)}
#crn.pic .back{bottom:auto}
#crn.pic.s2 .ttl{display:flex}
`;
  // ======================= bản 344: GIAO DIỆN TẠO NHÂN VẬT THEO MẪU CHỦ DỰ ÁN (khung nâu viền vàng) =======================
  // Ảnh khung ở assets/ui/tnv3/ (chủ dự án vẽ). Mọi kích thước tính theo đơn vị --u của ảnh mẫu 1819×865.
  const U3 = 'assets/ui/tnv3/';
  const css3 = `
#crn.v3{--gold:#d9b25f;--cream:#f4e6c6;font-family:var(--f-disp);color:var(--cream)}
#crn.v3 .mist,#crn.v3 .old,#crn.v3 .hlr{display:none!important}
#crn.v3 .ttl{position:absolute;left:0;top:calc(18*var(--u));width:calc(476*var(--u));height:calc(55*var(--u));background:url(${U3}tieu_de.png) 0 0/100% 100% no-repeat;pointer-events:none;
  display:flex;align-items:center;padding-left:calc(116*var(--u));box-sizing:border-box;white-space:nowrap;font-style:italic;font-weight:800;font-size:calc(33*var(--u));color:#f6e7c4;text-shadow:0 calc(2*var(--u)) calc(3*var(--u)) rgba(0,0,0,.7)}
#crn.v3 .ttl::before{content:'';position:absolute;left:calc(56*var(--u));top:50%;width:calc(17*var(--u));height:calc(17*var(--u));border-left:calc(4*var(--u)) solid #f6e7c4;border-bottom:calc(4*var(--u)) solid #f6e7c4;transform:translateY(-50%) rotate(45deg)}
#crn.v3 .rail{all:unset;position:absolute;pointer-events:auto;display:block;box-sizing:border-box;left:calc(37*var(--u));top:calc(96*var(--u));width:calc(216*var(--u));height:calc(681*var(--u));
  background:url(${U3}danh_sach.png) 0 0/100% 100% no-repeat;padding:calc(20*var(--u)) calc(2*var(--u)) calc(64*var(--u))}
#crn.v3 #crFac{display:flex;flex-direction:column;justify-content:space-between;align-items:stretch;gap:0;width:100%;height:100%}
#crn.v3 #crFac .fac{all:unset;cursor:pointer;position:relative;display:flex;flex-direction:row;align-items:center;gap:calc(13*var(--u));box-sizing:border-box;width:100%;height:calc(63*var(--u));padding-left:calc(22*var(--u));margin:0;
  background:url(${U3}dong.png) center/calc(212*var(--u)) 100% no-repeat;font-family:var(--f-disp);font-weight:600;font-size:calc(22*var(--u));color:#efe0c0;text-shadow:0 calc(1*var(--u)) calc(2*var(--u)) #000;white-space:nowrap}
#crn.v3 #crFac .fac::before{display:none!important}
#crn.v3 #crFac .fac small{display:none}
#crn.v3 #crFac .fac .fi{flex:none;width:calc(48*var(--u));height:calc(48*var(--u));margin:0;border-radius:50%;transform:none;filter:none;box-shadow:0 0 0 calc(2*var(--u)) #b98f45,0 0 0 calc(3.5*var(--u)) #2a1c10,0 calc(2*var(--u)) calc(5*var(--u)) rgba(0,0,0,.6)}
#crn.v3 #crFac .fac:hover{filter:brightness(1.15)}
#crn.v3 #crFac .fac[aria-pressed=true]{background-image:url(${U3}dong_chon.png);color:#f7f0c4;font-style:italic;font-weight:800;margin:0;text-shadow:0 calc(1*var(--u)) calc(2*var(--u)) #000,0 0 calc(8*var(--u)) rgba(200,230,140,.45)}
#crn.v3 #crFac .fac[aria-pressed=true] .fi{transform:none;box-shadow:0 0 0 calc(2*var(--u)) #f0d68a,0 0 0 calc(3.5*var(--u)) #2a1c10,0 0 calc(12*var(--u)) rgba(255,225,140,.7)}
#crn.v3 .card{all:unset;position:absolute;pointer-events:auto;display:block;box-sizing:border-box;right:calc(29*var(--u));top:calc(28*var(--u));width:calc(520*var(--u));height:calc(665*var(--u));background:url(${U3}thong_tin.png) 0 0/100% 100% no-repeat}
#crn.v3 .card>*{position:absolute;margin:0}
#crn.v3 .tag{inset:0;display:block;pointer-events:none;text-shadow:none}
#crn.v3 .tag i{position:absolute;left:calc(40*var(--u));top:calc(16*var(--u));width:calc(100*var(--u));height:calc(100*var(--u));border-radius:50%;box-shadow:0 0 0 calc(3*var(--u)) #caa152,0 0 0 calc(5*var(--u)) #2a1c10,0 0 calc(14*var(--u)) rgba(255,215,130,.45)}
#crn.v3 .tag span{position:absolute;left:0;right:0;top:calc(123*var(--u));text-align:center;font-style:italic;font-weight:600;font-size:calc(23*var(--u));color:#f1e3c2;letter-spacing:.02em;white-space:nowrap}
#crn.v3 .cbig{position:absolute;z-index:3;opacity:1;pointer-events:none;transform:none;transition:none;left:auto!important;right:calc(29*var(--u));top:calc(44*var(--u))!important;width:calc(360*var(--u));text-align:left;white-space:nowrap;
  font-family:var(--f-disp);font-style:normal;font-weight:800;font-size:calc(52*var(--u));line-height:1;letter-spacing:.01em;color:#f8ecd0;text-shadow:0 calc(2*var(--u)) calc(4*var(--u)) rgba(0,0,0,.75)}
#crn.v3 .cbig small{display:flex;align-items:center;gap:calc(14*var(--u));margin:calc(8*var(--u)) 0 0 calc(8*var(--u));font-size:calc(24*var(--u));font-style:italic;font-weight:600;letter-spacing:.02em;color:#ecdcb8;text-shadow:0 1px 2px #000}
#crn.v3 .cbig small::after{content:'';flex:none;width:calc(120*var(--u));height:1px;background:linear-gradient(90deg,var(--gold),rgba(217,178,95,0))}
#crn.v3 .elx{left:0;right:0;top:calc(157*var(--u));text-align:center;font-style:italic;font-weight:800;font-size:calc(21*var(--u));white-space:nowrap}
#crn.v3 .dsc{left:calc(40*var(--u));right:calc(40*var(--u));top:calc(203*var(--u));height:calc(84*var(--u));overflow:hidden}
#crn.v3 .dsc #crDesc{display:none}
#crn.v3 .dsc .lore{margin:0;font-family:var(--f-disp);font-style:normal;font-size:calc(18*var(--u));line-height:calc(24*var(--u));color:#eadcc0;letter-spacing:.02em;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
#crn .dsc .lore{display:none}
#crn.v3 .rd{left:calc(60*var(--u));top:calc(292*var(--u));width:calc(400*var(--u));height:calc(178*var(--u))}
#crn.v3 .rd .radar{display:block;width:100%;height:100%;margin:0;overflow:visible}
#crn.v3 .rd text{font-family:var(--f-disp);font-weight:600;font-size:21px;fill:#f1e3c2;stroke:none;paint-order:normal}
#crn.v3 .skr{left:calc(44*var(--u));right:calc(44*var(--u));top:calc(486*var(--u));height:calc(164*var(--u));display:block;pointer-events:auto}
#crn.v3 #crRoute,#crn.v3 #crRoute .route{display:block;width:100%;height:100%}
#crn.v3 #crRoute .ics{display:grid!important;grid-template-columns:repeat(5,1fr);align-content:space-between;justify-items:center;width:100%;height:100%;gap:0!important}
#crn.v3 #crRoute .ic{width:calc(64*var(--u))!important;height:calc(64*var(--u))!important;border-radius:50%;margin:0!important;box-shadow:0 0 0 calc(2.5*var(--u)) #c9a252,0 0 0 calc(4.5*var(--u)) #2a1c10,0 calc(3*var(--u)) calc(8*var(--u)) rgba(0,0,0,.55)!important}
#crn.v3 .sexb{position:absolute;left:auto;transform:none;right:calc(756*var(--u));bottom:calc(63*var(--u));gap:0;pointer-events:auto}
#crn.v3 #crSex{display:flex;gap:0;box-sizing:border-box;width:calc(343*var(--u));height:calc(58*var(--u));padding:calc(5*var(--u)) calc(6*var(--u));background:url(${U3}gt_thuong.png) 0 0/100% 100% no-repeat;border:0}
#crn.v3 #crSex button{all:unset;cursor:pointer;flex:1;display:flex;align-items:center;justify-content:center;gap:.5em;min-width:0;font-family:var(--f-disp);font-weight:800;font-size:calc(25*var(--u));color:#efe0c0;text-shadow:0 1px 2px #000}
#crn.v3 #crSex button .sy{font-size:1.15em;font-weight:500;line-height:1}
#crn.v3 #crSex button[aria-pressed=true]{background:url(${U3}gt_chon.png) 0 0/100% 100% no-repeat;color:#4a2b0c;text-shadow:0 1px 0 rgba(255,240,200,.6);box-shadow:none}
#crn.v3 #crSex button:disabled{opacity:.4;cursor:not-allowed}
#crn.v3 .back{all:unset;position:absolute;pointer-events:auto;cursor:pointer;box-sizing:border-box;right:calc(481*var(--u));bottom:calc(61*var(--u));width:calc(234*var(--u));height:calc(67*var(--u));left:auto;
  background:url(${U3}tro_lai.png) 0 0/100% 100% no-repeat;display:flex;flex-direction:row;align-items:center;justify-content:center;gap:calc(14*var(--u));font-family:var(--f-disp);font-weight:800;font-size:calc(31*var(--u));color:#f6e9cc;text-shadow:0 calc(2*var(--u)) calc(3*var(--u)) #000}
#crn.v3 .back span{display:block;width:calc(34*var(--u));height:calc(21*var(--u));font-size:0;background:url(${U3}mt_trai.png) center/contain no-repeat;text-shadow:none}
#crn.v3 .go{all:unset;position:absolute;pointer-events:auto;cursor:pointer;box-sizing:border-box;right:calc(62*var(--u));bottom:calc(59*var(--u));width:calc(404*var(--u));height:calc(75*var(--u));
  background:url(${U3}tiep.png) 0 0/100% 100% no-repeat;display:flex;align-items:center;justify-content:center;gap:calc(28*var(--u));padding-bottom:calc(3*var(--u));font-family:var(--f-disp);font-weight:800;font-size:calc(46*var(--u));color:#fff1d6;text-shadow:0 calc(2*var(--u)) calc(3*var(--u)) #4a0a05}
#crn.v3 .go::after{content:'';width:calc(46*var(--u));height:calc(28*var(--u));background:url(${U3}mt_phai.png) center/contain no-repeat}
#crn.v3 .go:active,#crn.v3 .back:active{transform:scale(.97)}
#crn.v3 .go:hover,#crn.v3 .back:hover{filter:brightness(1.1)}
#crn.v3.s2 .card,#crn.v3.s2 .go,#crn.v3.s2 .cbig,#crn.v3.s2 .sexb,#crn.v3.s2 .back{display:none!important}
#crn.v3 .name{padding:0;justify-content:flex-end}
#crn.v3 .nbox{margin-right:calc(60*var(--u));width:min(calc(520*var(--u)),92vw);min-width:300px;padding:26px 28px 24px;border-radius:0;border:0;box-shadow:none;background:url(${U3}khung.png) 0 0/100% 100% no-repeat;gap:14px}
#crn.v3 .nbox h3{font-style:italic;font-size:26px;color:#f8ecd0;text-shadow:0 2px 4px rgba(0,0,0,.7)}
#crn.v3 .nbox .csub{color:#e3d2ae;font-family:var(--f-disp);font-style:italic}
#crn.v3 #crName{border:1px solid #b98f45;border-radius:3px;background:rgba(20,13,8,.75);color:#fff6e0}
#crn.v3 #crE{color:#ffb9a0}
#crn.v3 #crOk{border:1px solid #e0b25c;border-radius:3px;background:linear-gradient(180deg,#a8321f,#7c1f14);color:#fff1d6;box-shadow:none;text-shadow:0 1px 2px #4a0a05}
#crn.v3 .nb2{border:1px solid #b98f45;border-radius:3px;background:linear-gradient(180deg,#4a3a28,#2e241a);color:#f1e3c2}
`;
  function radar3(v, col) {   // lưới ngũ giác vàng + vùng chỉ số, nhãn quanh như ảnh mẫu
    const cx = 220, cy = 108, R = 88, n = 5, pt = (i, r) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; };
    const poly = r => Array.from({ length: n }, (_, i) => pt(i, r).map(x => x.toFixed(1)).join(',')).join(' ');
    let s = '<svg class="radar" viewBox="0 0 440 200" aria-label="Chỉ số môn phái">';
    for (const k of [1, 0.5]) s += '<polygon points="' + poly(R * k) + '" fill="none" stroke="rgba(217,178,95,' + (k === 1 ? .9 : .4) + ')" stroke-width="' + (k === 1 ? 1.6 : 1) + '"/>';
    for (let i = 0; i < n; i++) { const [x, y] = pt(i, R); s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + x.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="rgba(217,178,95,.4)"/><circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="3.2" fill="#f0d79a"/>'; }
    s += '<polygon points="' + Array.from({ length: n }, (_, i) => pt(i, R * Math.max(0.1, v[i] / 100)).map(x => x.toFixed(1)).join(',')).join(' ') + '" fill="' + col + '" fill-opacity=".62" stroke="' + col + '" stroke-width="2"/>';
    const lp = [[220, 12, 'middle'], [322, 78, 'start'], [292, 196, 'start'], [148, 196, 'end'], [118, 78, 'end']];
    for (let i = 0; i < n; i++) s += '<text x="' + lp[i][0] + '" y="' + lp[i][1] + '" text-anchor="' + lp[i][2] + '">' + AX[i] + '</text>';
    return s + '</svg>';
  }
  function picLayout() {
    if (!root) return; const on = picOn() && !$('crScr').hidden; root.classList.toggle('v3', on);
    if (!document.getElementById('crn3Css')) { const st = document.createElement('style'); st.id = 'crn3Css'; st.textContent = css3; document.head.appendChild(st); }
    let ttl = root.querySelector('.ttl'); if (!ttl) { ttl = document.createElement('div'); ttl.className = 'ttl'; ttl.textContent = 'Hào Kiệt Đại Việt'; root.insertBefore(ttl, root.firstChild.nextSibling); }
    ttl.style.display = on ? '' : 'none';
    const bk = root.querySelector('.back');
    if (bk && !bk.dataset.t0) bk.dataset.t0 = bk.innerHTML;
    if (bk) { const want = on ? '<span>←</span>Trở lại' : bk.dataset.t0; if (bk.innerHTML !== want) bk.innerHTML = want; }
    for (const b of document.querySelectorAll('#crSex button')) { const y = b.querySelector('.sy'); if (on && !y) { const e = document.createElement('span'); e.className = 'sy'; e.textContent = b.dataset.v === 'F' ? '♀' : '♂'; b.prepend(e); } else if (!on && y) y.remove(); }
    const u = Math.min(innerHeight / 865, innerWidth / 1400);
    for (const e of document.body.children) if (e.tagName === 'DIV' && !e.id && /^⟲\s+Kéo ngang/.test(e.textContent)) e.style.bottom = on ? Math.round(132 * u) + 'px' : '4%';   // dòng nhắc xoay nhân vật: đẩy lên trên nút Nam / Nữ
    if (!on) return;
    // đơn vị: ảnh mẫu 1819×865; màn hẹp (dưới ~1,62 : 1) thì thu theo bề ngang để ba cụm trái / giữa / phải không đè nhau
    root.style.setProperty('--u', u + 'px');
    clearTimeout(picLayout.t); picLayout.t = setTimeout(picLayout, 1200);   // dòng nhắc xoay được tạo muộn → soát lại
  }
  function picLayoutOld() {
    if (!root) return; const on = picOn() && !$('crScr').hidden; root.classList.toggle('pic', on);
    if (!document.getElementById('crnPicCss')) { const st = document.createElement('style'); st.id = 'crnPicCss'; st.textContent = cssPic; document.head.appendChild(st); }
    let ttl = root.querySelector('.ttl'); if (!ttl) { ttl = document.createElement('div'); ttl.className = 'ttl'; ttl.textContent = 'Hào Kiệt Đại Việt'; root.insertBefore(ttl, root.firstChild.nextSibling); }
    ttl.style.display = on ? '' : 'none';
    const els = [root.querySelector('.rail'), root.querySelector('.card'), root.querySelector('.go'), root.querySelector('.old'), root.querySelector('.cbig'), ...document.querySelectorAll('#crSex button'), ...document.querySelectorAll('#crFac .fac'), ...document.querySelectorAll('#crRoute .ic'), ...root.querySelectorAll('.card>*'), ttl];
    if (!on) { for (const e of els) if (e) { e.style.cssText = e.dataset.cs0 || ''; } for (const b of document.querySelectorAll('#crSex .sy')) b.remove(); root.style.cssText = ''; return; }
    for (const e of els) if (e && e.dataset.cs0 == null) e.dataset.cs0 = e.style.cssText;
    let W0; const W = innerWidth, H = innerHeight, u0 = Math.min(W / TB.W, H / TB.H), u = Math.max(u0, Math.min(W / TB.W, H / TB.H * 1.35)), px = v => v + 'px'; let s = 0.81 * u; 
    root.style.setProperty('--lf', Math.max(10, 17 * u) + 'px'); root.style.setProperty('--bf', Math.max(28, 62 * u) + 'px');
    root.style.setProperty('--bx', px(Math.max(150, 300 * u))); root.style.setProperty('--by', px(115 * u));
    // thanh môn phái
    const rl = root.querySelector('.rail'), rw = 189 * s, rt = 52 * u, rh = H - rt - 4 * u, sy = rh / 1012;
    Object.assign(rl.style, { left: px(26 * u), top: px(rt), width: px(rw), height: px(rh), padding: '0' });
    if (RAIL_ART) { rl.style.backgroundImage = 'url(' + RAIL_ART.plain + ')'; rl.style.backgroundRepeat = 'no-repeat'; rl.style.backgroundSize = px(rw) + ' ' + px(rh); rl.style.backgroundPosition = '0 0'; }
    else sprT(rl, 'rail', rw, rh);
    let hl = rl.querySelector('.hlr'); if (!hl) { hl = document.createElement('i'); hl.className = 'hlr'; rl.insertBefore(hl, rl.firstChild); }
    root.style.setProperty('--ic', px(Math.min(64 * s, 64 * sy))); root.style.setProperty('--ic1', px(84 * s));
    // bản 294: icon thu nhỏ, nhích lên trong vòng; tên phái nằm trên một bảng sơn mài nhỏ đè lên mép dưới vòng của chính nó (không lấn ô dưới)
    root.style.setProperty('--icy', px(-6 * sy)); root.style.setProperty('--lby', px(37 * sy)); root.style.setProperty('--lf2', px(Math.max(10, Math.min(14.5 * u, 13 * sy * 1.25))));
    const facs = [...document.querySelectorAll('#crFac .fac')]; let selI = -1;
    facs.forEach((b, i) => { if (b.getAttribute('aria-pressed') === 'true') selI = i; });
    if (!RAIL_ART) { const j = selI; if (j > 0) { facs.unshift(facs.splice(j, 1)[0]); } selI = 0; }   // chưa tách được khung: kiểu cũ (phái đang chọn lên ô kim cương)
    if (RAIL_ART && selI >= 0) { const A = RAIL_ART; Object.assign(hl.style, { display: 'block', left: '0', width: px(rw), height: px(A.DH * sy), top: px((RAIL_Y[Math.min(selI, 8)] - A.cy + A.Y0) * sy),
      backgroundImage: 'url(' + A.dia + ')', backgroundSize: px(rw) + ' ' + px(A.DH * sy) }); } else hl.style.display = 'none';
    for (let i = 0; i < facs.length; i++) { const b = facs[i]; b.style.left = px(RAIL_X * s); b.style.top = px(RAIL_Y[Math.min(i, 8)] * sy); b.style.zIndex = String(20 - i);
      if (!b.querySelector('span.lb')) { const nm = [...b.childNodes].find(n => n.nodeType === 3 && n.textContent.trim()); if (nm) { const sp = document.createElement('span'); sp.className = 'lb'; sp.textContent = nm.textContent.trim(); nm.replaceWith(sp); } } }
    // bản 292: tên phái lớn + vũ khí đứng ngay cạnh nút của phái đang chọn (chạy theo khi đổi phái)
    { let bf = Math.max(28, 62 * u); const cy = rt + RAIL_Y[Math.max(0, Math.min(selI, 8))] * sy, bx = 26 * u + rw + 8 * u, nb0 = root.querySelector('.cbig');
      // phái ở cuối thanh: chữ lớn gặp nút Nam / Nữ thì thu nhỏ chữ cho vừa khoảng trống bên trái nút, vẫn đứng ngang hàng nút phái
      const sb = document.querySelector('#crSex button'), sr = sb && sb.getBoundingClientRect(); nb0.style.removeProperty('--bf');
      if (sr && sr.width && cy + bf * 1.1 > sr.top) { nb0.style.setProperty('--bf', px(bf)); const w = nb0.scrollWidth, room = sr.left - bx - 12 * u; if (w > room && room > 60) { bf = Math.max(20, bf * room / w); nb0.style.setProperty('--bf', px(bf)); } }
      const top = Math.max(rt - 6 * u, Math.min(H - bf * 1.7 - 6 * u, cy - bf * 0.6));
      root.style.setProperty('--bx', px(bx)); root.style.setProperty('--by', px(top)); }
    // tiêu đề
    const tw = 494 * s * 0.8, th = 209 * s * 0.8; Object.assign(ttl.style, { width: px(tw), height: px(th), left: px(-6 * u), top: px(-6 * u), paddingLeft: px(tw * 0.13), paddingBottom: px(th * 0.33), boxSizing: 'border-box', whiteSpace: 'nowrap', fontSize: px(Math.max(12, 30 * s)) }); sprT(ttl, 'title', tw, th);
    // thẻ thông tin
    const gh0 = 128 * s * 0.92, s0 = s; { const sc = Math.min(s, (H - gh0 - 26 * u) / 822, W * 0.42 / 687); s = sc; }
    const cd = root.querySelector('.card'), cw = 687 * s, ch = 822 * s, cl = W - cw - 18 * u, ct = Math.max(6 * u, Math.min(60 * u, H - gh0 - 20 * u - ch));
    Object.assign(cd.style, { left: px(cl), top: px(ct), width: px(cw), height: px(ch), right: 'auto', padding: '0', border: '0', background: 'none', boxShadow: 'none', backdropFilter: 'none' }); sprT(cd, 'card', cw, ch);
    const R = (x, y, w, h) => ({ left: px(x * s), top: px(y * s), width: px(w * s), height: px(h * s) });
    Object.assign(cd.querySelector('.tag').style, R(90, 50, 530, 110)); const hi = cd.querySelector('.tag i'); Object.assign(hi.style, { left: px(9 * s), top: px(3 * s) });
    root.style.setProperty('--hi', px(92 * s)); cd.querySelector('.tag span').style.marginLeft = px(122 * s);
    root.style.setProperty('--tf', px(Math.max(10, 24 * s))); root.style.setProperty('--df', px(Math.max(9.5, 21 * s))); root.style.setProperty('--ef', px(Math.max(11, 26 * s)));
    Object.assign(cd.querySelector('.dsc').style, R(84, 186, 524, 112), { overflow: 'hidden' }); Object.assign(cd.querySelector('.elx').style, R(84, 302, 500, 40));
    Object.assign(cd.querySelector('.rd').style, R(148, 317, 400, 340)); Object.assign(cd.querySelector('.skr').style, { left: '0', top: '0', width: '100%', height: '100%' });
    root.style.setProperty('--si', px(56 * s));
    [...document.querySelectorAll('#crRoute .ic')].forEach((ic, i) => { const p = SKILL_XY[i]; if (!p) { ic.style.display = 'none'; return; } ic.style.display = ''; ic.style.left = px(p[0] * s); ic.style.top = px(p[1] * s); });
    const od = root.querySelector('.old'); Object.assign(od.style, { left: px(cl + 446 * s), top: px(ct + 722 * s), width: px(162 * s), height: px(38 * s), right: 'auto', bottom: 'auto' }); root.style.setProperty('--of', px(Math.max(10, 20 * s)));
    // nút giới tính + Tiếp
    s = s0; const by = H - 14 * u - 18 * u0, xb = [...document.querySelectorAll('#crSex button')];
    xb.forEach((b, i) => { const on1 = b.getAttribute('aria-pressed') === 'true', w = 266 * s * 0.92, h = 94 * s * 0.92;
      Object.assign(b.style, { left: px(W * 0.355 + i * (w + 18 * u) - w / 2 + 0), top: px(by - h), width: px(w), height: px(h) }); sprT(b, on1 ? 'light' : 'dark', w, h);
      if (!b.querySelector('.sy')) { const y = document.createElement('span'); y.className = 'sy'; y.textContent = b.dataset.v === 'F' ? '♀' : '♂'; b.prepend(y); } });
    root.style.setProperty('--xf', px(Math.max(13, 34 * s)));
    const go = root.querySelector('.go'), gw = 518 * s * 0.92, gh = 128 * s * 0.92;
    Object.assign(go.style, { left: px(cl + cw / 2 - gw / 2), top: px(H - gh - 10 * u), width: px(gw), height: px(gh), right: 'auto', bottom: 'auto', minWidth: '0', padding: '0', border: '0', background: 'none', boxShadow: 'none' }); sprT(go, 'next', gw, gh);
    root.style.setProperty('--nf', px(Math.max(18, 52 * s)));
    // tên phái lớn
    const nb = root.querySelector('.cbig'); nb.style.top = '';
  }
  function radarPic(v, col) {   // chỉ vẽ phần chỉ số + nhãn, lưới ngũ giác đã có trong khung
    const cx = 200, cy = 170, R = 121, n = 5, pt = (i, r) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; };
    let s = '<svg class="radar" viewBox="0 0 400 340" aria-label="Chỉ số môn phái">';
    s += '<polygon points="' + Array.from({ length: n }, (_, i) => pt(i, R * Math.max(0.08, v[i] / 100)).map(x => x.toFixed(1)).join(',')).join(' ') + '" fill="' + col + '" fill-opacity=".72" stroke="' + col + '" stroke-width="3" style="filter:drop-shadow(0 0 6px ' + col + ')"/>';
    const lp = [[200, 40], [358, 128], [330, 302], [70, 302], [42, 128]];
    for (let i = 0; i < n; i++) s += '<text x="' + lp[i][0] + '" y="' + lp[i][1] + '" text-anchor="middle" font-weight="800" style="font-family:\'Times New Roman\',serif;font-size:24px">' + AX[i] + '</text>';
    return s + '</svg>';
  }
  // ======================= MÀN CHỌN NHÂN VẬT: ĐÊM SAO TRÊN MẶT HỒ (theo ảnh mẫu) =======================
  const cssSel = `
#selScr.crs{justify-content:stretch;align-items:stretch;padding:0}
#selScr.crs>.panel{display:none!important}
body:has(#selScr.crs:not([hidden])) #introTitle{display:none!important}
#crs{position:absolute;inset:0;pointer-events:none;font-family:var(--f-disp);color:#eef6ff}
#crs *{box-sizing:border-box}
#crs .list{position:absolute;left:clamp(16px,7vw,150px);top:clamp(70px,17vh,190px);display:flex;flex-direction:column;gap:clamp(14px,3vh,30px);pointer-events:auto;max-height:62vh;overflow:auto;scrollbar-width:none;padding:10px 40px 10px 14px}
#crs .list::-webkit-scrollbar{display:none}
#crs .it{all:unset;cursor:pointer;display:flex;align-items:center;gap:16px;position:relative;opacity:.62;transition:opacity .2s,transform .2s}
#crs .it:hover{opacity:.85}
#crs .it.on{opacity:1}
#crs .it .ring{flex:none;width:clamp(58px,7.4vw,96px);height:clamp(58px,7.4vw,96px);border-radius:50%;display:grid;place-items:center;
  background:radial-gradient(circle,rgba(220,235,255,.18),rgba(40,70,120,.25) 70%);box-shadow:0 0 0 2px rgba(220,235,255,.55),0 0 0 6px rgba(160,200,255,.12)}
#crs .it.on .ring{width:clamp(70px,9vw,118px);height:clamp(70px,9vw,118px);box-shadow:0 0 0 2px #fff,0 0 0 6px rgba(190,225,255,.35),0 0 26px rgba(170,215,255,.85)}
#crs .it .ring i{display:block;width:78%;height:78%;border-radius:50%;filter:grayscale(.55) brightness(1.15);opacity:.92}
#crs .it.on .ring i{filter:none;opacity:1}
#crs .it .tx{display:flex;flex-direction:column;gap:6px;position:relative;padding-bottom:2px}
#crs .it .tx::after{content:'';position:absolute;left:-18px;top:50%;width:clamp(120px,13vw,190px);height:1px;background:linear-gradient(90deg,rgba(255,226,150,.9),rgba(255,226,150,0))}
#crs .it .tx::before{content:'';position:absolute;left:-24px;top:calc(50% - 5px);width:9px;height:9px;transform:rotate(45deg);border:1.5px solid rgba(255,226,150,.9)}
#crs .it b{font-size:clamp(16px,1.7vw,24px);font-weight:700;color:#fff;text-shadow:0 1px 4px rgba(0,0,0,.6)}
#crs .it small{font-size:clamp(14px,1.45vw,21px);font-weight:600;color:#f2f6ff;text-shadow:0 1px 4px rgba(0,0,0,.6);padding-top:8px}
#crs .it small em{font-style:normal;font-size:.8em;opacity:.8;margin-left:6px}
#crs .it.on b,#crs .it.on small{text-shadow:0 0 10px rgba(170,215,255,.9),0 1px 4px #000}
#crs .it.on .ring::after{content:'✦';position:absolute;left:clamp(-10px,-.6vw,-4px);top:50%;transform:translateY(-50%);color:#fff;font-size:22px;text-shadow:0 0 10px #fff,0 0 20px #9fd4ff}
#crs .add{all:unset;cursor:pointer;pointer-events:auto;position:absolute;left:clamp(26px,8vw,170px);bottom:max(26px,9vh);font-size:clamp(54px,6vw,84px);line-height:1;font-weight:300;color:#fff;text-shadow:0 0 14px rgba(170,215,255,.9)}
#crs .del{all:unset;cursor:pointer;pointer-events:auto;position:absolute;left:calc(clamp(26px,8vw,170px) + clamp(70px,8vw,110px));bottom:calc(max(26px,9vh) + 14px);font-family:var(--f-body);font-size:13px;color:#cfe3ff;opacity:.75;text-decoration:underline}
#crs .start{all:unset;cursor:pointer;pointer-events:auto;position:absolute;right:max(24px,8vw);bottom:max(22px,8vh);padding:clamp(12px,1.6vw,20px) clamp(28px,3.4vw,52px);border-radius:999px;
  font-size:clamp(18px,2.3vw,32px);font-weight:700;color:#fffaf0;letter-spacing:.01em;text-shadow:0 1px 2px rgba(120,70,0,.8);
  background:linear-gradient(180deg,#f7e3a0,#d9a940 55%,#b98420);box-shadow:inset 0 0 0 2px #fff3c8,0 0 0 3px rgba(185,132,32,.7),0 0 26px rgba(255,214,120,.7)}
#crs .start::after{content:'✦';position:absolute;right:16%;bottom:6px;color:#fff;font-size:16px;text-shadow:0 0 8px #fff}
#crs .out{all:unset;cursor:pointer;pointer-events:auto;position:absolute;right:max(22px,6vw);top:max(22px,5vh);width:54px;height:54px;display:grid;place-items:center}
#crs .out svg{width:46px;height:46px;filter:drop-shadow(0 0 8px rgba(170,215,255,.9))}
#crs .cf{position:absolute;inset:0;display:none;align-items:center;justify-content:center;pointer-events:auto;background:rgba(0,8,24,.45)}
#crs .cf.show{display:flex}
#crs .cf>div{width:min(420px,90vw);padding:20px 22px;border-radius:4px 22px 4px 22px;background:linear-gradient(180deg,rgba(12,30,70,.95),rgba(12,30,70,.82));border:1px solid rgba(170,215,255,.45);font-family:var(--f-body)}
#crs .cf .confirm{display:flex;flex-direction:column;gap:14px;color:#eef6ff;font-size:15px}
#crs .cf .row{display:flex;gap:10px}
#crs .cf .btn{flex:1;cursor:pointer;padding:11px;border-radius:10px;font-family:var(--f-disp);font-weight:700}
#crs .cf .btn.pri{background:linear-gradient(180deg,#ff8a6a,#c43a26);color:#fff;border:1px solid #ffd2c4}
#crs .cf .btn.ghost{background:rgba(14,32,72,.8);color:#dff3ff;border:1px solid rgba(170,215,255,.5)}
#crs .er{position:absolute;left:50%;transform:translateX(-50%);bottom:12px;color:#ffb3a3;font-family:var(--f-body);font-size:13px}
@media (max-width:760px){ #crs .list{left:8px;top:64px;gap:12px} #crs .it .tx::after,#crs .it .tx::before{display:none} #crs .start{right:14px;bottom:18px} #crs .add{left:18px;bottom:16px} #crs .del{left:84px;bottom:30px} }
/* bộ khung vàng (assets/canh/chon_nv_ui.webp) */
#crs .it{opacity:1;gap:0;align-items:center}
#crs .it .ring{background:none!important;box-shadow:none!important;position:relative;z-index:2;width:var(--rs)!important;height:var(--rs)!important}
#crs .it .ring .fr{position:absolute;inset:0;background-repeat:no-repeat;pointer-events:none}
#crs .it .ring i{width:66%!important;height:66%!important;filter:none!important;opacity:1!important;box-shadow:0 0 10px rgba(0,0,0,.6) inset;position:relative;z-index:1}   /* bản 288: icon phái nằm trên khung vòng (trước đây bị mặt tối của khung che) */
#crs .it .ring::after{display:none}
#crs .it .tx{margin-left:calc(var(--rs) * -0.22);padding:0 0 0 calc(var(--rs) * 0.3);height:calc(var(--bw) * 0.455);width:var(--bw);justify-content:center;gap:calc(var(--bw) * 0.05);background-repeat:no-repeat;z-index:1}
#crs .it .tx::before,#crs .it .tx::after{display:none}
#crs .it b{font-size:calc(var(--bw) * 0.085);color:#fff4dc;text-shadow:0 1px 3px #000,0 0 8px rgba(255,200,120,.35)}
#crs .it small{padding:0;font-size:calc(var(--bw) * 0.062);color:#f6e7c6;text-shadow:0 1px 3px #000}
#crs .it small em{font-size:1em;opacity:1;margin-left:12px}
#crs .it{--rs:clamp(64px,7.2vw,110px);--bw:clamp(170px,17vw,262px);filter:brightness(.72) saturate(.8);transform:scale(.86);transform-origin:left center}
#crs .it.on{filter:drop-shadow(0 0 14px rgba(255,200,110,.45));transform:none}
#crs .list{top:clamp(40px,12vh,130px);left:clamp(8px,2.5vw,46px);gap:clamp(8px,2vh,18px)}
#crs .start{all:unset;cursor:pointer;pointer-events:auto;position:absolute;right:max(16px,5vw);bottom:max(14px,4.5vh);width:clamp(220px,27vw,410px);aspect-ratio:457/136;background-repeat:no-repeat;
  display:grid;place-items:center;padding-bottom:calc(clamp(220px,27vw,410px) * 0.04);box-sizing:border-box;
  font-family:var(--f-disp);font-weight:700;font-size:clamp(18px,2.2vw,34px);color:#fffaf0;text-shadow:0 2px 3px rgba(110,50,0,.9),0 0 10px rgba(255,230,170,.6)}
#crs .start::after{display:none}
#crs .start:active{transform:scale(.97)}
#crs .add{all:unset;cursor:pointer;pointer-events:auto;position:absolute;left:clamp(10px,2.5vw,46px);bottom:max(14px,4.5vh);width:clamp(190px,17vw,260px);aspect-ratio:219/64;background-repeat:no-repeat;
  display:flex;align-items:center;padding-left:calc(clamp(190px,17vw,260px) * 0.27);box-sizing:border-box;font-family:var(--f-disp);font-weight:700;font-size:clamp(14px,1.3vw,19px);color:#fff4dc;text-shadow:0 1px 3px #000}
#crs .del{left:clamp(14px,2.7vw,50px);bottom:calc(max(14px,4.5vh) + clamp(60px,5.6vw,80px))}
@media (max-width:760px){ #crs .it{--rs:58px;--bw:160px} #crs .start{right:10px;bottom:12px;width:200px;padding-bottom:8px;font-size:17px} #crs .add{left:8px;bottom:12px;width:170px;padding-left:46px;font-size:13px} #crs .del{left:10px;bottom:68px} }
`;
  let sroot = null;
  const UI = { url: 'assets/canh/chon_nv_ui.webp', W: 460, H: 748, ring: [0, 0, 188, 178], banner: [0, 180, 347, 158], btn: [0, 340, 457, 136], plusbar: [0, 478, 219, 64], flower: [0, 544, 77, 73] };
  function spr(el, key) {   // khớp mảnh ảnh vào khung phần tử (theo kích thước thật sau khi dựng)
    const [x, y, w, h] = UI[key], r = el.getBoundingClientRect(); if (!r.width) return requestAnimationFrame(() => spr(el, key));
    const sx = r.width / w, sy = r.height / h;
    el.style.backgroundImage = 'url(' + UI.url + ')'; el.style.backgroundSize = (UI.W * sx) + 'px ' + (UI.H * sy) + 'px'; el.style.backgroundPosition = (-x * sx) + 'px ' + (-y * sy) + 'px';
  }
  function facIdByName(nm) { const o = (HK.FAC_ORDER || []).find(f => f.name === nm); if (o) return o.id; for (const id in (HK.FACTIONS || {})) if (HK.FACTIONS[id].name === nm) return id; return null; }
  function buildSel() {
    const scr = $('selScr'); if (!scr || sroot || !$('slots') || !$('selGo')) return !!sroot;
    const st = document.createElement('style'); st.textContent = cssSel; document.head.appendChild(st);
    sroot = document.createElement('div'); sroot.id = 'crs';
    sroot.innerHTML = '<div class="list"></div><button type="button" class="add" title="Tạo nhân vật mới">Tạo nhân vật mới</button>' +
      '<button type="button" class="del">Xóa nhân vật</button><button type="button" class="start">Bắt Đầu Trò Chơi</button>' +
      '<button type="button" class="out" title="Đăng xuất" aria-label="Đăng xuất"><svg viewBox="0 0 48 48"><path d="M40 6 L8 22 L22 26 L26 40 Z M22 26 L40 6" fill="none" stroke="#fff" stroke-width="2.6" stroke-linejoin="round"/></svg></button>' +
      '<div class="cf"><div></div></div><div class="er"></div>';
    scr.appendChild(sroot);
    sroot.querySelector('.start').onclick = () => $('selGo').click();
    sroot.querySelector('.out').onclick = () => $('selOut').click();
    sroot.querySelector('.del').onclick = () => $('selDel').click();
    sroot.querySelector('.add').onclick = () => { const e = document.querySelector('#slots .slot.empty'); if (e) e.click(); };
    const cf = sroot.querySelector('.cf'); cf.firstChild.appendChild($('selConfirm')); sroot.querySelector('.er').appendChild($('selE'));
    new MutationObserver(() => cf.classList.toggle('show', !!$('selConfirm').firstChild)).observe($('selConfirm'), { childList: true });
    cf.onclick = e => { if (e.target === cf) $('selConfirm').innerHTML = ''; };
    new MutationObserver(paintSel).observe($('slots'), { childList: true, subtree: true, attributes: true });
    addEventListener('resize', paintSel);
    scr.classList.add('crs'); paintSel(); return true;
  }
  function paintSel() {
    if (!sroot) return; const L = sroot.querySelector('.list'); L.innerHTML = '';
    const slots = [...document.querySelectorAll('#slots .slot')]; let any = false;
    for (const s of slots) {
      if (s.classList.contains('empty')) continue; any = true;
      const nm = (s.querySelector('b') || {}).textContent || '', inf = ((s.querySelector('span') || {}).textContent || '').split(' · '), lv = (s.querySelector('.lv') || {}).textContent || '1';
      const it = document.createElement('button'); it.type = 'button'; it.className = 'it' + (s.getAttribute('aria-pressed') === 'true' ? ' on' : '');
      const id = facIdByName(inf[0]); const ic = document.createElement('i'); if (id && HK.art && HK.art.facPaint) HK.art.facPaint(ic, id);
      const ring = document.createElement('span'); ring.className = 'ring'; ring.appendChild(ic);
      const tx = document.createElement('span'); tx.className = 'tx'; tx.innerHTML = '<b></b><small></small>';
      tx.firstChild.textContent = nm; tx.lastChild.textContent = 'Cấp Độ: ' + lv; const em = document.createElement('em'); em.textContent = inf[0] || ''; tx.lastChild.appendChild(em);
      const fr = document.createElement('span'); fr.className = 'fr'; ring.appendChild(fr);
      if (!id) { ic.style.background = 'none'; ic.className = 'fl'; }
      it.append(ring, tx); requestAnimationFrame(() => { spr(fr, 'ring'); spr(tx, 'banner'); if (!id) spr(ic, 'flower'); }); it.onclick = () => s.click(); it.ondblclick = () => $('selGo').click(); L.appendChild(it);
    }
    const add = sroot.querySelector('.add'); add.style.display = document.querySelector('#slots .slot.empty') ? '' : 'none';
    if (add.style.display === '') requestAnimationFrame(() => spr(add, 'plusbar')); spr(sroot.querySelector('.start'), 'btn');
    sroot.querySelector('.del').style.display = any ? '' : 'none';
  }
  // ---- cảnh đêm (bản 2): trời sao + ngân hà, núi xa trong sương, mặt hồ phản chiếu, bậc đá vỡ, đèn sen + bóng nước, đom đóm ----
  let night = null, nightSky = null, stoneNight = null;
  const RND = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  function mkNightSky() {
    const W = 2048, H = 1024, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), r = RND(11);
    const gr = g.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, '#06122b'); gr.addColorStop(0.3, '#0e2a52'); gr.addColorStop(0.55, '#1f4f80'); gr.addColorStop(0.72, '#3c74a6'); gr.addColorStop(1, '#5d8fbd');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    // ngân hà: dải chéo nhiều lớp mây sao lam ngọc + tím
    g.save(); g.translate(W * 0.58, H * 0.3); g.rotate(-0.38); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 700; i++) { const x = (r() - 0.5) * W * 1.1, sp = 1 - Math.min(1, Math.abs(x) / (W * 0.55)), y = (r() - 0.5) * 220 * (0.35 + sp), rad = 25 + r() * 90 * (0.5 + sp);
      const cl = r() < 0.55 ? [110, 225, 215] : r() < 0.6 ? [150, 170, 255] : [210, 190, 255];
      const rg = g.createRadialGradient(x, y, 0, x, y, rad); rg.addColorStop(0, 'rgba(' + cl + ',' + (0.035 + sp * 0.05) + ')'); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad); }
    for (let i = 0; i < 2600; i++) { const x = (r() - 0.5) * W * 1.1, sp = 1 - Math.min(1, Math.abs(x) / (W * 0.55)), y = (r() - 0.5) * 170 * (0.3 + sp), a = 0.25 + r() * 0.6; g.fillStyle = 'rgba(235,245,255,' + a + ')'; g.fillRect(x, y, 1.1, 1.1); }
    // vệt bụi tối giữa dải
    g.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 90; i++) { const x = (r() - 0.5) * W * 0.8, y = (r() - 0.5) * 40, rad = 20 + r() * 45; const rg = g.createRadialGradient(x, y, 0, x, y, rad); rg.addColorStop(0, 'rgba(6,18,43,.22)'); rg.addColorStop(1, 'rgba(6,18,43,0)'); g.fillStyle = rg; g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad); }
    g.restore();
    // sao: nhiều cỡ, sao lớn có quầng chữ thập
    for (let i = 0; i < 2200; i++) { const x = r() * W, y = r() * H * 0.75, a = r(); g.fillStyle = 'rgba(255,255,255,' + (0.2 + a * 0.7) * (1 - y / H * 0.8) + ')'; const s = a > 0.985 ? 2.2 : a > 0.9 ? 1.4 : 0.8; g.fillRect(x, y, s, s); }
    for (let i = 0; i < 26; i++) { const x = r() * W, y = r() * H * 0.6, L = 6 + r() * 10; const rg = g.createRadialGradient(x, y, 0, x, y, L); rg.addColorStop(0, 'rgba(220,240,255,.9)'); rg.addColorStop(1, 'rgba(220,240,255,0)'); g.fillStyle = rg; g.fillRect(x - L, y - L, 2 * L, 2 * L);
      g.strokeStyle = 'rgba(220,240,255,.55)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(x - L * 1.6, y); g.lineTo(x + L * 1.6, y); g.moveTo(x, y - L * 1.6); g.lineTo(x, y + L * 1.6); g.stroke(); }
    // sao băng
    const sg = g.createLinearGradient(640, 420, 860, 360); sg.addColorStop(0, 'rgba(180,220,255,0)'); sg.addColorStop(1, 'rgba(235,248,255,.95)'); g.strokeStyle = sg; g.lineWidth = 2.2; g.beginPath(); g.moveTo(640, 420); g.lineTo(860, 360); g.stroke();
    // trăng tròn + quầng
    { const mx = W * 0.64, my = H * 0.14, mr = 34; const q = g.createRadialGradient(mx, my, mr * 0.8, mx, my, mr * 6); q.addColorStop(0, 'rgba(200,225,255,.35)'); q.addColorStop(1, 'rgba(200,225,255,0)'); g.fillStyle = q; g.fillRect(mx - mr * 6, my - mr * 6, mr * 12, mr * 12);
      const m = g.createRadialGradient(mx - 8, my - 8, 2, mx, my, mr); m.addColorStop(0, '#fffdf2'); m.addColorStop(0.85, '#e9eef8'); m.addColorStop(1, '#c9d6ea'); g.fillStyle = m; g.beginPath(); g.arc(mx, my, mr, 0, 7); g.fill();
      g.fillStyle = 'rgba(150,165,190,.25)'; for (const [dx, dy, rr] of [[-10, -6, 8], [8, 6, 10], [12, -12, 5], [-6, 14, 6]]) { g.beginPath(); g.arc(mx + dx, my + dy, rr, 0, 7); g.fill(); } }
    // quầng sáng chân trời
    const hz = g.createLinearGradient(0, H * 0.62, 0, H); hz.addColorStop(0, 'rgba(150,200,240,0)'); hz.addColorStop(1, 'rgba(150,200,240,.35)'); g.fillStyle = hz; g.fillRect(0, H * 0.62, W, H * 0.38);
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t;
  }
  function mkCloudStone() {
    const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
    if (HK.drawDrum) HK.drawDrum(g, 512, 'rgba(150,170,200,.5)', ['#3a4860', '#1c2638']); else { g.fillStyle = '#2a3446'; g.fillRect(0, 0, 512, 512); }
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t;
  }
  function stoneTexN() {   // mặt đá ướt: vân tối, rêu, vệt sáng
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), r = RND(5);
    g.fillStyle = '#1a2230'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 380; i++) { const x = r() * 256, y = r() * 256, s = 3 + r() * 22; g.fillStyle = r() < 0.5 ? 'rgba(60,74,96,' + (0.08 + r() * 0.14) + ')' : 'rgba(6,10,18,' + (0.1 + r() * 0.2) + ')'; g.beginPath(); g.ellipse(x, y, s, s * (0.4 + r() * 0.6), r() * 3, 0, 7); g.fill(); }
    for (let i = 0; i < 40; i++) { const x = r() * 256, y = r() * 256; g.fillStyle = 'rgba(70,110,90,' + (0.06 + r() * 0.1) + ')'; g.beginPath(); g.arc(x, y, 4 + r() * 14, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(8,12,20,.6)'; g.lineWidth = 1.2; for (let i = 0; i < 14; i++) { g.beginPath(); let x = r() * 256, y = r() * 256; g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 50; y += (r() - 0.5) * 50; g.lineTo(x, y); } g.stroke(); }
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
  }
  // núi đá vôi Hạ Long – Tràng An: các trụ đá dựng đứng nhiều lớp, đảo có chùa nhỏ, mờ dần trong sương
  function karstTex(seed, cols, mist, pagoda) {
    const W = 2048, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), r = RND(seed);
    const tower = (x, w, h, col) => {   // trụ đá: chân phình, vai tròn, đỉnh lô nhô
      const b = H, t = H - h; g.fillStyle = col; g.beginPath(); g.moveTo(x - w * 0.62, b);
      g.bezierCurveTo(x - w * 0.6, b - h * 0.35, x - w * 0.52, t + h * 0.25, x - w * 0.38, t + h * 0.08);
      const n = 4 + Math.floor(r() * 4); for (let k = 0; k <= n; k++) { const xx = x - w * 0.38 + (w * 0.76) * k / n; g.lineTo(xx, t + (r() * 0.12 + (k % 2 ? 0.0 : 0.05)) * h); }
      g.bezierCurveTo(x + w * 0.52, t + h * 0.25, x + w * 0.62, b - h * 0.35, x + w * 0.64, b); g.closePath(); g.fill(); };
    cols.forEach((col, li) => { const n = 10 + li * 4; for (let k = 0; k < n; k++) { const x = r() * W, w = 60 + r() * 150 * (1 - li * 0.2), h = (120 + r() * 260) * (1 - li * 0.28); tower(x, w, h, col); tower(x - W, w, h, col); tower(x + W, w, h, col); } });
    if (pagoda) {   // chùa nhỏ mái cong trên đảo đá
      const x = pagoda, b = H - 150; g.fillStyle = cols[cols.length - 1];
      g.beginPath(); g.ellipse(x, H - 40, 170, 140, 0, Math.PI, 0); g.fill();
      const roof = (y, w) => { g.beginPath(); g.moveTo(x - w, y + 6); g.quadraticCurveTo(x - w * 0.6, y, x - w * 0.5, y - 14); g.lineTo(x + w * 0.5, y - 14); g.quadraticCurveTo(x + w * 0.6, y, x + w, y + 6); g.lineTo(x + w * 0.42, y - 4); g.lineTo(x - w * 0.42, y - 4); g.closePath(); g.fill(); };
      g.fillRect(x - 30, b - 30, 60, 40); roof(b - 30, 70); g.fillRect(x - 20, b - 66, 40, 30); roof(b - 66, 52); g.fillRect(x - 12, b - 96, 24, 26); roof(b - 96, 36); g.fillRect(x - 2, b - 128, 4, 20);
      const lg = g.createRadialGradient(x, b - 10, 0, x, b - 10, 26); lg.addColorStop(0, 'rgba(255,200,110,.95)'); lg.addColorStop(1, 'rgba(255,200,110,0)'); g.fillStyle = lg; g.fillRect(x - 30, b - 40, 60, 60);
    }
    const ms = g.createLinearGradient(0, H * 0.35, 0, H); ms.addColorStop(0, 'rgba(120,165,210,0)'); ms.addColorStop(1, 'rgba(120,165,210,' + mist + ')'); g.fillStyle = ms; g.fillRect(0, 0, W, H);
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.wrapS = THREE.RepeatWrapping; return t;
  }
  function boatTex() {   // thuyền buồm cánh dơi (buồm nâu ba cột kiểu Hạ Long)
    const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d');
    g.fillStyle = '#0d1626'; g.beginPath(); g.moveTo(20, 196); g.quadraticCurveTo(128, 232, 236, 190); g.lineTo(214, 206); g.quadraticCurveTo(128, 238, 40, 210); g.closePath(); g.fill();
    const sail = (x, top, w, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(x, 196); g.lineTo(x, top); g.quadraticCurveTo(x + w * 0.9, top + 10, x + w, top + 40); g.lineTo(x + w * 0.95, 190); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(10,16,30,.6)'; g.lineWidth = 1.5; for (let k = 1; k < 6; k++) { const y = top + (196 - top) * k / 6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w * 0.97, y + 6); g.stroke(); } };
    sail(70, 70, 70, '#5a3a2a'); sail(132, 40, 82, '#6b4632'); sail(198, 110, 40, '#5a3a2a');
    const lg = g.createRadialGradient(118, 196, 0, 118, 196, 16); lg.addColorStop(0, 'rgba(255,200,110,1)'); lg.addColorStop(1, 'rgba(255,200,110,0)'); g.fillStyle = lg; g.fillRect(96, 176, 44, 40);
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t;
  }
  function lotusTex() {
    const c = document.createElement('canvas'); c.width = c.height = 160; const g = c.getContext('2d'), cx = 80, cy = 104;
    const pet = (a, l, w, col) => { g.save(); g.translate(cx, cy); g.rotate(a); const gr = g.createLinearGradient(0, 0, 0, -l); gr.addColorStop(0, col[0]); gr.addColorStop(0.6, col[1]); gr.addColorStop(1, col[2]); g.fillStyle = gr;
      g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(w, -l * 0.55, 0, -l); g.quadraticCurveTo(-w, -l * 0.55, 0, 0); g.fill(); g.strokeStyle = 'rgba(120,60,0,.35)'; g.lineWidth = 1; g.stroke(); g.restore(); };
    g.fillStyle = 'rgba(20,50,40,.9)'; g.beginPath(); g.ellipse(cx, cy + 4, 62, 14, 0, 0, 7); g.fill();
    for (const a of [-1.35, 1.35, -1.0, 1.0]) pet(a, 46, 17, ['#8a4e0e', '#d6952e', '#ffd36e']);
    for (const a of [-0.62, 0.62, -0.3, 0.3]) pet(a, 58, 18, ['#b06a14', '#f0b545', '#fff0b4']);
    pet(0, 50, 15, ['#c98520', '#ffd970', '#fffbe0']);
    const gl = g.createRadialGradient(cx, cy - 22, 0, cx, cy - 22, 38); gl.addColorStop(0, 'rgba(255,252,220,.95)'); gl.addColorStop(0.5, 'rgba(255,220,130,.35)'); gl.addColorStop(1, 'rgba(255,200,100,0)'); g.fillStyle = gl; g.fillRect(0, 0, 160, 160);
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t;
  }
  function glowTex(col) {
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(' + col + ',1)'); gr.addColorStop(0.35, 'rgba(' + col + ',.35)'); gr.addColorStop(1, 'rgba(' + col + ',0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
  }
  // phiến đá phẳng hình đa giác méo (không còn khối hộp)
  function slabGeo(r, w, d, h) {
    const n = 5 + Math.floor(r() * 3), pts = [];
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + (r() - 0.5) * 0.5; pts.push(new THREE.Vector2(Math.cos(a) * w * (0.75 + r() * 0.3), Math.sin(a) * d * (0.75 + r() * 0.3))); }
    const geo = new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: h, bevelEnabled: true, bevelThickness: 2.5, bevelSize: 3, bevelSegments: 1 });
    geo.rotateX(-Math.PI / 2); return geo;
  }
  const LOTUS = [[-820, -300, 1], [-640, 160, 1.15], [-380, -480, 0.95], [920, 90, 1.25], [1320, -560, 0.95], [-1380, -760, 0.85], [560, -900, 0.8]];
  function buildNight() {
    const G = new THREE.Group(); G.name = 'crsNight';
    const LP = LOTUS.map(([x, z]) => new THREE.Vector3(x, 0, z));
    // ---- mặt hồ ----
    const wm = new THREE.ShaderMaterial({ fog: false, uniforms: { uT: { value: 0 }, uC: { value: new THREE.Vector3() }, uL: { value: LP } },
      vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: [
        'uniform float uT; uniform vec3 uC; uniform vec3 uL[7]; varying vec3 vW;',
        'float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }',
        'float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }',
        'float fbm(vec2 p){ float s=0.0, a=0.5; for(int i=0;i<4;i++){ s+=a*n(p); p*=2.03; a*=0.5; } return s; }',
        'void main(){',
        '  vec2 p = vW.xz; float d = length(p - uC.xz); float t = uT * 0.001;',
        // sóng: kéo dãn theo phương ngang (nhìn xa thì sóng dẹt), hai lớp trôi ngược nhau
        '  vec2 q = vec2(p.x * 0.6, p.y);',
        '  float w1 = fbm(q * 0.006 + vec2(t * 0.05, t * 0.03)), w2 = fbm(q * 0.018 - vec2(t * 0.08, -t * 0.04));',
        '  float wv = w1 * 0.6 + w2 * 0.4;',
        '  float far = smoothstep(900.0, 11000.0, d);',
        // màu: gần tối sâu, xa phản chiếu trời sáng dần (fresnel)
        '  vec3 deep = vec3(0.020,0.055,0.125), mid = vec3(0.060,0.150,0.290), sky = vec3(0.250,0.440,0.640);',
        '  vec3 col = mix(deep, mid, smoothstep(0.25, 0.75, wv));',
        '  col = mix(col, sky, pow(far, 1.4) * 0.92);',
        // vệt ánh trăng: cột sáng ở giữa, rộng dần ra xa, lấp lánh theo sóng
        '  float colw = 220.0 + d * 0.09; float pq = (p.x + 900.0 + d * 0.05) / colw; float path = exp(-pq * pq) * smoothstep(-200.0, -2500.0, p.y);',
        '  float spk = smoothstep(0.62, 0.95, n(vec2(p.x * 0.05, p.y * 0.14) + vec2(t * 0.6, t * 0.9))) * smoothstep(0.45, 0.8, w2);',
        '  col += vec3(0.75,0.86,1.0) * (path * (0.12 + spk * 1.3));',
        // lấp lánh rải rác khắp mặt hồ
        '  col += vec3(0.5,0.65,0.85) * smoothstep(0.93, 1.0, n(p * 0.08 + vec2(t * 1.3, -t))) * 0.35 * (1.0 - far);',
        // bóng đèn sen: vệt vàng kéo dài về phía máy quay, gợn theo sóng
        '  for (int i = 0; i < 7; i++) { vec2 r = p - uL[i].xz; float wob = (wv - 0.5) * 40.0;',
        '    float sq = (r.x + wob) / 34.0; float s = exp(-sq * sq) * exp(-max(r.y, 0.0) / 230.0) * step(-40.0, r.y) * smoothstep(0.35, 0.65, n(vec2(p.x * 0.04, p.y * 0.09 + t * 2.0)) + 0.3);',
        '    float halo = exp(-dot(r, r) / 9000.0);',
        '    col += vec3(1.0, 0.70, 0.28) * (s * 0.55 + halo * 0.22); }',
        // gợn tròn quanh bệ đá
        '  float rd = length(p); float rip = sin(rd * 0.055 - t * 1.6) * 0.5 + 0.5; col += vec3(0.35,0.55,0.8) * rip * smoothstep(250.0, 320.0, rd) * (1.0 - smoothstep(320.0, 700.0, rd)) * 0.10;',
        '  gl_FragColor = vec4(col, 1.0);',
        '}'].join('\n') });
    const water = new THREE.Mesh(new THREE.PlaneGeometry(60000, 60000), wm); water.rotation.x = -Math.PI / 2; water.position.y = -22; water.renderOrder = -2; G.add(water); G.userData.wm = wm;
    // ---- núi đá vôi (3 lớp xa → gần) + bóng phản chiếu dưới nước ----
    const KL = [[-17000, 1500, 60000, karstTex(31, ['rgba(70,110,155,.75)'], 0.7, 0), 3],
                [-12500, 1450, 46000, karstTex(41, ['rgba(38,72,112,.9)'], 0.55, 0), 2.4],
                [-8800, 1150, 34000, karstTex(53, ['rgba(16,34,60,.97)'], 0.35, 1024), 1.8]];
    const KX = [-600, 300, -8733];
    KL.forEach(([z, h, w, tx, rep], li) => {
      tx.repeat.set(rep, 1);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, fog: false }));
      m.position.set(KX[li], -22 + h / 2, z); m.renderOrder = -1 + li * 0.01; G.add(m);
      const rt = tx.clone(); rt.needsUpdate = true; rt.repeat.set(rep, -1); rt.offset.set(0, 1);
      const rm = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: rt, transparent: true, opacity: 0.32, depthWrite: false, depthTest: false, fog: false, color: 0x9fb8d8 }));
      rm.position.set(KX[li], -22 - h / 2, z + 1); rm.renderOrder = -1.5 + li * 0.01; G.add(rm);
    });
    // ---- thuyền buồm xa ----
    const bt = boatTex(), boats = [];
    for (const [x, z, s] of [[1700, -5200, 1.0], [4300, -6800, 0.8], [-700, -7600, 0.6]]) {
      const b = new THREE.Sprite(new THREE.SpriteMaterial({ map: bt, transparent: true, depthWrite: false, fog: false, color: 0xaab8cc })); b.center.set(0.5, 0.18); b.scale.set(520 * s, 520 * s, 1); b.position.set(x, -22, z); G.add(b);
      const rb = new THREE.Sprite(new THREE.SpriteMaterial({ map: bt, transparent: true, depthWrite: false, depthTest: false, fog: false, opacity: 0.22, color: 0x7f9cc4 })); rb.center.set(0.5, 0.82); rb.scale.set(520 * s, -520 * s, 1); rb.position.set(x, -22, z); rb.renderOrder = -1.4; G.add(rb);
      boats.push({ b, rb, x0: x, sp: 0.02 + s * 0.02 });
    }
    G.userData.boats = boats;
    // ---- phiến đá: lối đá vỡ nửa chìm, dày ở hai bên và phía trước, thưa dần ra xa ----
    const st = stoneTexN(), r = RND(7);
    const mTop = new THREE.MeshBasicMaterial({ map: st, color: 0xd2dcec }), mSide = new THREE.MeshBasicMaterial({ color: 0x06090f });
    for (let i = 0; i < 95; i++) {
      const a = r() * Math.PI * 2, rr = 300 + Math.pow(r(), 1.3) * 1250, x = Math.cos(a) * rr * 1.7, z = Math.sin(a) * rr * 0.95;
      if (z < -650 && r() < 0.85) continue;
      const w = 55 + r() * 110 * (1 - rr / 2400), d = 40 + r() * 75, hh = 8 + r() * 14;
      const m = new THREE.Mesh(slabGeo(r, w, d, hh), [mTop, mSide]);
      m.position.set(x, -24 - r() * 9, z); m.rotation.y = r() * Math.PI; m.rotation.z = (r() - 0.5) * 0.07; m.rotation.x = (r() - 0.5) * 0.07; G.add(m);
    }
    // ---- đèn sen ----
    const lt = lotusTex(), gt = glowTex('255,205,120'), lotus = [];
    LOTUS.forEach(([x, z, s], i) => {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: lt, transparent: true, depthWrite: false, color: 0xd8c09a, fog: false })); sp.scale.set(130 * s, 130 * s, 1); sp.center.set(0.5, 0.3); sp.position.set(x, -14, z); G.add(sp);
      const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: gt, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.45, fog: false })); gl.scale.set(240 * s, 170 * s, 1); gl.position.set(x, 18 * s, z); G.add(gl);
      lotus.push({ sp, gl, y0: -14, ph: i * 1.7 });
    });
    G.userData.lotus = lotus;
    // ---- đom đóm / bụi sáng bay lơ lửng ----
    const N = 70, pos = new Float32Array(N * 3), base = [];
    for (let i = 0; i < N; i++) { const x = (r() - 0.5) * 3600, y = 20 + r() * 380, z = -1400 + r() * 2000; base.push([x, y, z, r() * 6.28]); pos.set([x, y, z], i * 3); }
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(pg, new THREE.PointsMaterial({ map: glowTex('255,225,150'), size: 22, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.85, fog: false }));
    G.add(pts); G.userData.motes = { pg, base };
    return G;
  }
  // ảnh / video cảnh Việt Nam do AI khác tạo (tùy chọn): đặt tệp assets/canh/chon_nv.mp4 hoặc assets/canh/chon_nv.webp thì dùng làm nền trời + núi
  let custom = null;
  function loadCustom(sc) {
    if (custom !== null) { if (custom && custom.tex) sc.background = custom.tex; return; } custom = false; if (bgState !== 3) return;
    const tryV = () => new Promise(res => { const v = document.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.crossOrigin = 'anonymous'; v.preload = 'auto';
      v.onloadeddata = () => { v.play().catch(() => 0); const t = new THREE.VideoTexture(v); t.encoding = THREE.sRGBEncoding; res(t); }; v.onerror = () => res(null); v.src = 'assets/canh/chon_nv.mp4'; });
    const tryI = () => new Promise(res => new THREE.TextureLoader().load('assets/canh/chon_nv.webp', t => { t.encoding = THREE.sRGBEncoding; res(t); }, undefined, () => res(null)));
    fetch('assets/canh/chon_nv.mp4', { method: 'HEAD' }).then(r => r.ok ? tryV() : tryI()).catch(tryI).then(t => {
      if (!t) return; custom = { tex: t };
      if (night) night.traverse(o => { if (o.isMesh && o.material && o.material.map && o.renderOrder < -0.5) o.visible = false; });   // ẩn núi vẽ tay khi đã có cảnh thật
      const S = $('selScr'); if (S && !S.hidden && HK.R) HK.R.scene.background = t; });
  }
  function nightTick() {
    if (!night || !night.parent) return; const t = HK.now || performance.now();
    const u = night.userData; u.wm.uniforms.uT.value = t; if (HK.R && HK.R.camera) u.wm.uniforms.uC.value.copy(HK.R.camera.position);
    for (const L of u.lotus) { const k = Math.sin(t * 0.0011 + L.ph); L.sp.position.y = L.y0 + k * 3; L.gl.material.opacity = 0.4 + k * 0.08; }
    for (const B of u.boats) { const x = B.x0 + ((t * B.sp) % 4000) - 2000 * 0; B.b.position.x = B.rb.position.x = B.x0 + Math.sin(t * 0.00005 * B.sp * 50) * 600; B.b.position.y = -22 + Math.sin(t * 0.0012 + B.x0) * 3; void x; }
    const M = u.motes, A = M.pg.attributes.position.array;
    for (let i = 0; i < M.base.length; i++) { const b = M.base[i]; A[i * 3] = b[0] + Math.sin(t * 0.0003 + b[3]) * 60; A[i * 3 + 1] = b[1] + Math.sin(t * 0.0007 + b[3] * 2) * 25; A[i * 3 + 2] = b[2] + Math.cos(t * 0.00025 + b[3]) * 50; }
    M.pg.attributes.position.needsUpdate = true;
    requestAnimationFrame(nightTick);
  }
  // ===== ảnh cảnh hồ Việt Nam do chủ dự án cung cấp (assets/canh/chon_nv.webp, 1624×723) =====
  const BG = { W: 1624, H: 723, fx: 801, fy: 600, ch: 340 };   // chân nhân vật đứng giữa bệ đá trong ảnh; chiều cao người trong ảnh (px)
  let bgTex = null, bgState = 0, shMat = null;
  function loadBg() {
    if (bgState) return; bgState = 1;
    new THREE.TextureLoader().load('assets/canh/chon_nv.webp', t => { t.encoding = THREE.sRGBEncoding; t.matrixAutoUpdate = true; bgTex = t; bgState = 2; scene(); }, undefined, () => { bgState = 3; scene(); });
  }
  function bgCover() {   // trải ảnh phủ kín màn hình, giữ tỉ lệ (cắt hai bên hoặc trên dưới)
    const W = innerWidth, H = innerHeight, k = Math.max(W / BG.W, H / BG.H);
    if (bgTex) { const rx = W / (BG.W * k), ry = H / (BG.H * k); bgTex.repeat.set(rx, ry); bgTex.offset.set((1 - rx) / 2, (1 - ry) / 2); }
    return { k, ox: (W - BG.W * k) / 2, oy: (H - BG.H * k) / 2 };
  }
  function discMode(sc, on) {   // bệ vẽ sẵn trong ảnh: ẩn đĩa + vành của game, giữ bóng đổ của nhân vật
    const d = findDisc(sc); if (!d) return;
    if (on) { if (!d.userData.m0) d.userData.m0 = d.material; d.material = shMat || (shMat = new THREE.ShadowMaterial({ opacity: 0.38 })); }
    else if (d.userData.m0) d.material = d.userData.m0;
    if (!rim) sc.traverse(o => { if (!rim && o.isMesh && o.geometry && o.geometry.type === 'CylinderGeometry' && o.geometry.parameters && o.geometry.parameters.radiusTop === 232) rim = o; });
    if (rim) rim.visible = !on;
  }
  let rim = null, rimMat = null;
  function rimSet(sc, on) {   // vành bệ (trụ vàng của game): đêm thì đổi sang đá xanh xám
    if (!rim) sc.traverse(o => { if (!rim && o.isMesh && o.geometry && o.geometry.type === 'CylinderGeometry' && o.geometry.parameters && o.geometry.parameters.radiusTop === 232) rim = o; });
    if (!rim) return; if (on) { if (!rim.userData.m0) rim.userData.m0 = rim.material; rim.material = rimMat || (rimMat = new THREE.MeshBasicMaterial({ color: 0x04070d })); }
    else if (rim.userData.m0) rim.material = rim.userData.m0;
  }
  function scene() {
    if (root && $('crScr') && $('crScr').hidden) root.classList.remove('s2');
    const R = HK.R, scr = $('crScr'); if (!R || !R.scene || !scr) return;
    const vis = ['loginScr', 'selScr', 'crScr'].some(id => $(id) && !$(id).hidden);
    const sc = R.scene, on = vis && !(HK.game && HK.game.started), nt = on && $('selScr') && !$('selScr').hidden;
    if (on) {
      if (!saved) { const d = findDisc(sc); saved = { bg: sc.background, fc: sc.fog ? sc.fog.color.clone() : null, fn: sc.fog && sc.fog.near, ff: sc.fog && sc.fog.far, d, map: d && d.material.map }; }
      if (!saved.d) { const d = findDisc(sc); if (d) { saved.d = d; saved.map = d.material.map; } }
      if (nt && bgState !== 3) {   // chọn nhân vật: ảnh cảnh hồ đêm trăng
        loadBg();
        if (bgTex) { bgCover(); sc.background = bgTex; } else sc.background = new THREE.Color(0x0b1a33);
        if (sc.fog) { sc.fog.near = 6000; sc.fog.far = 20000; }
        if (night && night.parent) night.parent.remove(night);
        discMode(sc, true);
      } else if (nt) {   // dự phòng khi không tải được ảnh: đêm sao vẽ bằng mã
        discMode(sc, false);
        sc.background = nightSky || (nightSky = mkNightSky());
        if (sc.fog) { sc.fog.color.set(0x35628f); sc.fog.near = 3000; sc.fog.far = 14000; }
        if (saved.d) { saved.d.material.map = stoneNight || (stoneNight = mkCloudStone()); saved.d.material.needsUpdate = true; }
        if (!night) night = buildNight(); if (!night.parent) { sc.add(night); requestAnimationFrame(nightTick); }
        loadCustom(sc);
        rimSet(sc, true);
      } else if ($('crScr') && !$('crScr').hidden && (loadTb(), picOn())) {   // tạo nhân vật: sân đình bình minh
        tbCover(); sc.background = tbTex; if (sc.fog) { sc.fog.near = 6000; sc.fog.far = 20000; }
        if (night && night.parent) night.parent.remove(night);
        rimSet(sc, false); discMode(sc, true);
      } else {    // đăng nhập / tạo nhân vật: trời sương ban ngày
        discMode(sc, false);
        sc.background = skyTex || (skyTex = mkSky());
        if (sc.fog) { sc.fog.color.set(0xc7d5e4); sc.fog.near = 1500; sc.fog.far = 4200; }
        if (saved.d) { saved.d.material.map = stoneTex || (stoneTex = mkStone()); saved.d.material.needsUpdate = true; }
        if (night && night.parent) night.parent.remove(night);
        rimSet(sc, false); discMode(sc, false);
      }
    } else if (saved) {
      rimSet(sc, false); discMode(sc, false);
      // vào game: buildWorld tự đặt lại nền; ở các màn khác thì trả phông cũ
      if (!(HK.game && HK.game.started)) { sc.background = saved.bg; if (sc.fog && saved.fc) { sc.fog.color.copy(saved.fc); sc.fog.near = saved.fn; sc.fog.far = saved.ff; } }
      if (saved.d) { saved.d.material.map = saved.map; saved.d.material.needsUpdate = true; }
      if (night && night.parent) night.parent.remove(night);
      saved = null;
    }
  }
  function patchCam() {
    const cam = HK.R && HK.R.camera; if (!cam || cam._crn) return; cam._crn = true;
    const sv = cam.setViewOffset.bind(cam), cv = cam.clearViewOffset.bind(cam);
    const selOn = () => { const s = $('selScr'); return sroot && s && !s.hidden && !(HK.game && HK.game.started); };
    const want = () => { const scr = $('crScr'); return (root && scr && !scr.hidden && !(HK.game && HK.game.started)) || selOn(); };
    cam.setViewOffset = function (fw, fh, x, y, w, h) {
      if (!want()) return sv(fw, fh, x, y, w, h);
      if (selOn()) {
        if (bgState === 3) { const W = innerWidth; return sv(fw, fh, -Math.round(W * (W < 760 ? 0.12 : 0.07)), y, w, h); }
        const W = innerWidth, H = innerHeight, C = bgCover();
        cv(); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
        const f = new THREE.Vector3(0, 0, 0).project(cam), hd = new THREE.Vector3(0, 235, 0).project(cam);
        const fx = (f.x + 1) / 2 * W, fy = (1 - f.y) / 2 * H, hy = (1 - hd.y) / 2 * H, cur = Math.max(1, fy - hy);
        const z = Math.max(0.3, Math.min(4, BG.ch * C.k / cur)), tx = C.ox + BG.fx * C.k, ty = C.oy + BG.fy * C.k;
        return sv(W * z, H * z, fx * z - tx, fy * z - ty, W, H);
      }
      if (picOn()) {
        const W = innerWidth, H = innerHeight, C = tbCover();
        cv(); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
        const f = new THREE.Vector3(0, 0, 0).project(cam), hd = new THREE.Vector3(0, 235, 0).project(cam);
        const fx = (f.x + 1) / 2 * W, fy = (1 - f.y) / 2 * H, hy = (1 - hd.y) / 2 * H, cur = Math.max(1, fy - hy);
        const z = Math.max(0.3, Math.min(4, Math.min(TB.ch * C.k, H * 0.6) / cur));
        return sv(W * z, H * z, fx * z - (C.ox + TB.fx * C.k), fy * z - (C.oy + TB.fy * C.k), W, H);
      }
      const W = innerWidth, rail = W < 760 ? 78 : Math.min(150, Math.max(92, W * 0.13)), card = W < 760 ? 0 : Math.min(440, W * 0.36) + 14;
      const mid = (rail + (W - card)) / 2; return sv(fw, fh, Math.round(W / 2 - mid), y, w, h);
    };
    cam.clearViewOffset = function () { if (want()) return cam.setViewOffset(innerWidth, innerHeight, 0, 0, innerWidth, innerHeight); return cv(); };
  }

  // ---- nạp sẵn mọi phái (mô hình, gói động tác, trang phục, hiệu ứng) để đổi phái / giới tính hiện ngay ----
  let pre = false;
  async function preload() {
    if (pre) return; pre = true;
    const VL = HK.VL, FS = HK.FACTIONS || {}, ord = (HK.FAC_ORDER || []).map(f => f.id).filter(id => FS[id]);
    if (!VL || !ord.length) { pre = false; return; }
    const c = cur(), first = c.id ? [c.id, ...ord.filter(x => x !== c.id)] : ord, sx0 = c.sex === 'F' ? 'F' : 'M';
    const jobs = [];
    for (const sx of [sx0, sx0 === 'M' ? 'F' : 'M']) for (const id of first) {
      const F = FS[id]; if (F.sexes && !F.sexes.includes(sx)) continue;
      const body = (F.body && F.body[sx]) || 'body0', bn = +String(body).replace(/\D/g, '') || 0;
      for (const r of Object.values(F.routes || {})) jobs.push(() => Promise.all([
        VL.loadModel(body), r.vl != null && VL.loadPack ? VL.loadPack(r.vl, bn) : null, VL.loadOutfit ? VL.loadOutfit(id) : null,
        ...Object.entries(F.fx || {}).map(([t, f]) => VL.fxReady(t, f)),
        ...(HK.NAFX && HK.NAFX[id] && HK.CFG.naFx !== false ? [VL.fxReady(HK.NAFX[id].tag, HK.NAFX[id].tag + '.json')] : [])
      ]).catch(() => 0));
    }
    // 2 luồng song song, không chặn khung hình
    let i = 0; const run = async () => { while (i < jobs.length) { const j = jobs[i++]; await j(); await new Promise(r => setTimeout(r, 30)); } };
    await Promise.all([run(), run()]);
  }
  // ---- đồ họa: mặc định mức cao nhất (một lần cho mỗi máy; về sau người chơi tự chọn trong Cài đặt vẫn giữ) ----
  function gfxMax() {
    const R = HK.R; if (!R || !R.applyGfx || R._crnGfx) return; R._crnGfx = true;
    const a0 = R.applyGfx;
    R.applyGfx = function (lv) { const r = a0.apply(this, arguments); if (lv === 'cao' && R.renderer) { R.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); if (R.resize) R.resize(); } return r; };
    let done = false; try { done = localStorage.getItem('hk.gfxCaoMd') === '1'; } catch (_) {}
    if (!done && HK.CFG) { HK.CFG.gfx = 'cao'; try { if (HK.cfgSave) HK.cfgSave(); else localStorage.setItem('hk.cfg', JSON.stringify(HK.CFG)); localStorage.setItem('hk.gfxCaoMd', '1'); } catch (_) {} }
    if (HK.CFG && HK.CFG.gfx === 'cao' && R.startGfx) R.startGfx();
  }
  // màn tạo / chọn nhân vật: nhân vật chỉ múa động tác chiêu, KHÔNG hiện hiệu ứng (chủ dự án yêu cầu)
  // bản 291: màn đăng nhập / chọn / tạo nhân vật KHÔNG hiện hiệu ứng chiêu, kể cả khi thước phim (phim_tao_nv.js) bật HK.fxOk.
  // Chỉ cho hiện lúc bấm "Bắt Đầu Trò Chơi" (nhảy lên mặt trống, không phải hiệu ứng chiêu).
  let GO_T = 0;
  addEventListener('click', e => { if (e.target && e.target.closest && e.target.closest('#selGo')) GO_T = performance.now(); }, true);
  const preGame = () => performance.now() - GO_T > 6000 && !(HK.game && HK.game.started) && ['loginScr', 'selScr', 'crScr'].some(id => $(id) && !$(id).hidden);
  function calmSel() {
    const FX = HK.fx, VL = HK.VL;
    if (FX && !FX._crnNoFx) { FX._crnNoFx = true;
      const a0 = FX.add; FX.add = function (o) { const r = a0.apply(this, arguments); if (preGame() && o && o.obj) o.obj.visible = false; return r; };
      const fu0 = FX.update; FX.update = function () { const r = fu0.apply(this, arguments); if (preGame()) for (const o of FX.list) if (o && o.obj) o.obj.visible = false; return r; };
      if (FX.light) { const l0 = FX.light; FX.light = function () { if (preGame()) return null; return l0.apply(this, arguments); }; }
      if (FX.screen) { const s0 = FX.screen; FX.screen = function () { if (preGame()) return; return s0.apply(this, arguments); }; }
    }
    if (VL && VL.play && !VL._crnNoFx) { VL._crnNoFx = true;
      const hid = []; const p0 = VL.play; VL.play = function () { const f = p0.apply(this, arguments); if (preGame() && f && f.g) { f.g.visible = false; hid.push(f); } return f; };
      const vu0 = VL.update; VL.update = function () { const r = vu0.apply(this, arguments); for (let i = hid.length - 1; i >= 0; i--) { const f = hid[i]; if (!f.g.parent) hid.splice(i, 1); else f.g.visible = false; } return r; };
    }
  }
  // màn điện ảnh tuyệt kỹ (viền đen, tên chiêu lớn) và cao trào (vòng ấn, sóng) của game.js: tắt ở màn trước khi vào game
  function calmUlt() {
    const SK = HK.skills; if (!SK || SK._crnNoUlt) return; SK._crnNoUlt = true;
    for (const k of ['onUlt', 'onClimax']) { const f0 = SK[k]; if (typeof f0 === 'function') SK[k] = function () { if (preGame()) return; return f0.apply(this, arguments); }; }
  }
  // bỏ đoạn phim giới thiệu môn phái (phim_tao_nv.js, phần 1): vừa bắt đầu là cho kết thúc ngay, không tối màn
  function noFacFilm() {
    const st = document.createElement('style'); st.id = 'crnNoFF';
    st.textContent = '#phimF{display:none!important}html.phimF #crScr #crn,html.phimF #crScr>*:not(#crn){opacity:1!important;pointer-events:auto!important}';
    document.head.appendChild(st);
    const kill = () => { if (!document.documentElement.classList.contains('phimF')) return; const s = $('crScr'); if (!s || s.hidden) return; const b = document.querySelector('#phimF .sk'); if (b) b.click(); };
    new MutationObserver(kill).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  }
  // Thần Cơ (gói động tác r6 tay không): cầm nỏ — dựng bằng hình khối, gắn vào xương tay cầm vũ khí (36).
  // bản 293: cầm kiểu nỏ tay: báng nằm trong nắm tay, thân nỏ chạy dọc theo cẳng tay chĩa ra trước, cánh cung nằm ngang.
  // Trục của nỏ: +x = lên (mặt trên nỏ), +y = dọc cẳng tay ra trước, z = ngang.
  const X_TIP = [15, 74], DOWN_FWD = new THREE.Vector3(0, -0.45, -1).normalize();   // mô hình VLTK2 nhìn về −z
  let NO_PARTS = null;
  function noParts() {
    if (NO_PARTS) return NO_PARTS;
    const wood = new THREE.MeshLambertMaterial({ color: 0x1e0d05 }), bronze = new THREE.MeshLambertMaterial({ color: 0x3e2810, emissive: 0x0a0602 }), dark = new THREE.MeshLambertMaterial({ color: 0x0e0905 });
    const box = (w, h, d, x, y, z, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; return o; };
    const R = 50, ARC = 1.7, FRONT = 74, cy = FRONT - R, ey = cy + R * Math.cos(ARC / 2), ez = R * Math.sin(ARC / 2), X = 15;
    NO_PARTS = () => {
      const G = new THREE.Group();
      G.add(box(26, 9, 8, -2, 0, 0, dark));                  // báng cầm trong nắm tay
      G.add(box(8, 104, 7, X, 20, 0, wood));                 // thân nỏ dọc cẳng tay, mũi ra trước
      G.add(box(6, 9, 4, 6, 12, 0, bronze));                 // lẫy nỏ đồng
      const bow = new THREE.Mesh(new THREE.TorusGeometry(R, 2.6, 6, 22, ARC), bronze);
      bow.rotation.set(0, Math.PI / 2, Math.PI / 2 - ARC / 2); bow.position.set(X + 1, cy, 0); bow.castShadow = true; G.add(bow);   // cánh cung nằm ngang
      const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute([X + 1, ey, -ez, X + 2, 30, 0, X + 2, 30, 0, X + 1, ey, ez], 3));
      G.add(new THREE.LineSegments(sg, new THREE.LineBasicMaterial({ color: 0x8a8070 })));   // dây nỏ
      G.add(box(2.2, 46, 2.2, X + 5, 52, 0, bronze));        // mũi tên lắp sẵn
      return G;
    };
    return NO_PARTS;
  }
  // động tác: gói r6 vốn là phóng ám khí; chiêu nào vung tay lên / xuống / sang ngang thì đổi sang động tác duỗi tay ngang ra trước (ngắm, bắn)
  // (đo từ gói: crit, k65, k70, k2300, k74, at0 là các động tác duỗi tay thẳng ra trước, ngang ngực)
  const NO_ANIM = { k60: 'k65', k59: 'crit', k61: 'k70', k63: 'k70', k64: 'k70', k67: 'k70', k69: 'k70', k72: 'k70', k66: 'k2300', k71: 'k74', k73: 'k74', k2301: 'k2300', at1: 'crit' };
  function armThanCo(m) {
    if (!m || !m.mesh || !m.bones || m.bones.length <= 36 || m._no) return;
    // bản 339: động tác ngắm bắn (NO_ANIM) luôn áp cho Thần Cơ; nỏ dựng bằng hộp chỉ dùng khi KHÔNG có mẫu nỏ thật (vu_khi.js).
    // Trước đây tuỳ thứ tự tải mà nhân vật có lúc cầm cả nỏ hộp màu nâu lẫn nỏ mẫu, có lúc không đổi động tác.
    if (!m._noAnim && typeof m.real === 'function') { m._noAnim = 1; const r0 = m.real.bind(m); m.real = n => { const k = r0(n), k2 = k && NO_ANIM[k]; return k2 && m.find(k2) ? k2 : k; }; }
    let vkOn = false; try { vkOn = !!(HK.VKH && HK.VKH.FAC && HK.VKH.FAC.thanco) && localStorage.getItem('hk.vkMau') !== '0'; } catch (_) { vkOn = !!(HK.VKH && HK.VKH.FAC && HK.VKH.FAC.thanco); }
    if (vkOn || (m.W && m.W.length)) return;
    const ob = noParts()(); ob.matrixAutoUpdate = false; ob.frustumCulled = false; ob.traverse(o => { o.frustumCulled = false; }); m.mesh.add(ob); m._no = ob;
    // hướng nỏ theo CẲNG TAY (khuỷu 15 → cổ tay 16), không theo xương bàn tay (động tác phóng ám khí hay gập cổ tay):
    // thân nỏ dọc cẳng tay chĩa ra trước, mặt trên nỏ hướng lên trời → cánh cung luôn nằm ngang; đặt tại xương cầm vũ khí 36
    const vE = new THREE.Vector3(), vW = new THREE.Vector3(), vH = new THREE.Vector3(), f = new THREE.Vector3(), up = new THREE.Vector3(), lat = new THREE.Vector3(), c0 = new THREE.Vector3();
    const u0 = m.update.bind(m);
    m.update = function (dt, cheap) {
      const r = u0(dt, cheap); if (cheap) return r;
      const B = m.bones; vE.setFromMatrixPosition(B[15].matrix); vW.setFromMatrixPosition(B[16].matrix); vH.setFromMatrixPosition(B[36].matrix);
      f.subVectors(vW, vE); if (f.lengthSq() < 1e-6) f.set(0, 0, -1); f.normalize();
      { const t = Math.max(0, Math.min(1, (-0.25 - f.y) / 0.5)); if (t > 0) { f.lerp(DOWN_FWD, t * 0.85).normalize(); } }   // tay buông: nỏ chúc xuống trước ~25°, không cắm thẳng xuống đất
      up.set(0, 1, 0).addScaledVector(f, -f.y); if (up.lengthSq() < 0.04) up.set(0, 0, -1).addScaledVector(f, f.z); up.normalize();
      lat.crossVectors(up, f).normalize();
      const sc = c0.setFromMatrixColumn(B[36].matrix, 0).length() * 0.3937 * 0.72;   // 0,72: nỏ tay gọn, ngắn hơn cẳng chân
      ob.matrix.makeBasis(up.multiplyScalar(sc), f.multiplyScalar(sc), lat.multiplyScalar(sc)); ob.matrix.setPosition(vH);
      return r;
    };
    m.W.push({ g: ob, tip: new THREE.Vector3(X_TIP[0], X_TIP[1], 0), base: new THREE.Vector3(X_TIP[0], 20, 0) });
  }
  (function wrapActor() {
    const VL = HK.VL; if (!VL || !VL.actor || VL._crnNo) return; VL._crnNo = true;
    const a0 = VL.actor; VL.actor = async function (body, route) { const m = await a0.apply(this, arguments); try { if (+route === 6) armThanCo(m); } catch (e) { console.warn('nỏ Thần Cơ', e); } return m; };
  })();
  // ======================= bản 295: bỏ phim mở đầu (nhân vật mới); vào làng là cảnh Lạc Nhi ngay, nhân vật ĐỨNG =======================
  // phim_tao_nv.js (phần 3) chiếu ~15 giây trước khi vào làng: bấm "Tạo và vào làng" xong là cho bỏ qua ngay (như bấm Esc) và tua tới cuối,
  // chỉ còn màn trắng "Đang về làng Văn Lang…" trong lúc tải bản đồ, rồi tới thước phim Lạc Nhi.
  const MO_END = 14650;
  addEventListener('click', e => { if (e.target && e.target.closest && e.target.closest('#crOk')) setTimeout(() => setTimeout(() => skipMo(0), 0), 0); }, true);
  function skipMo(n) {
    const P = HK.PHIM, st = P && P.state && P.state();
    if (st && st.mo) { if (st.mo.t < MO_END - 900) { dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape', key: 'Escape' })); P.seek(MO_END); } loadInsteadOfWhite(); return; }
    if (n < 40) setTimeout(() => skipMo(n + 1), 50);
  }
  // bản 298: canh thường trực — phim mở đầu bắt đầu bằng đường nào (bấm, Enter, gọi HK.PHIM.moStart…) cũng bỏ ngay
  setInterval(() => { const P = HK.PHIM, st = P && P.state && P.state(); if (st && st.mo && st.mo.t < MO_END - 900) skipMo(99); }, 80);
  // bản 297: trong lúc tải bản đồ không để màn trắng của phim (#phimW) che — hiện màn tải theo vùng đất (#loadScr);
  // tải xong (game bắt đầu, #loadScr ẩn) thì trả màn trắng lại cho tới khi cảnh Lạc Nhi chạy (thường chỉ chốc lát).
  function loadInsteadOfWhite() {
    if (!document.getElementById('mtSkipCss')) { const st = document.createElement('style'); st.id = 'mtSkipCss';
      st.textContent = 'html.mtSkipMo #phimW,html.mtSkipMo #phimMo{display:none!important}html.phimMo.mtSkipMo body>*:not(#phimMo):not(#phimW):not(#mtX1):not(#mtX2):not(#mtX3){visibility:visible!important}';   // thêm :not(#id) cho đủ độ ưu tiên thắng luật ẩn của phim
      document.head.appendChild(st); }
    const L = $('loadScr'), H = document.documentElement; if (!L || L.hidden) return;
    H.classList.add('mtSkipMo');
    const mo = new MutationObserver(() => { if (L.hidden) { H.classList.remove('mtSkipMo'); mo.disconnect(); } });
    mo.observe(L, { attributes: true, attributeFilter: ['hidden'] });
    setTimeout(() => { H.classList.remove('mtSkipMo'); mo.disconnect(); }, 120000);
  }
  // thước phim đánh thức (moWake): nhân vật đứng sẵn, không ngồi / nằm; lời dẫn đổi cho hợp
  const WAKE_RE = /nằm giữa đường làng/;
  (function wrapCine(n) {
    const C = HK.CINE; if (!C || !C.play) { if (n < 120) setTimeout(() => wrapCine(n + 1), 500); return; }
    if (C._crnStand) return; C._crnStand = true;
    const p0 = C.play; C.play = function (sc) {
      try { if (sc && sc.keepPose && (sc.caps || []).some(c => WAKE_RE.test(c.s || ''))) {
        const h = HK.game && HK.game.hero; if (h && h.model) { h.model.cur = null; h.model.play('idle', true); }
        for (const c of sc.caps) if (WAKE_RE.test(c.s || '')) c.s = /Lạc Nhi/.test(c.t || '') ? 'Này… người ơi! Người lạ từ phương nào tới làng Văn Lang thế?' : 'Người lạ ơi… người từ phương nào tới làng ta thế?';
        sc.ev = (sc.ev || []).filter(e => !(e.at === 5800 && !e.must));   // bỏ đốm sáng "tỉnh dậy"
      } } catch (e) { console.warn('cảnh Lạc Nhi', e); }
      return p0.apply(this, arguments);
    };
  })(0);
  // lời đầu tiên của Lạc Nhi: "A, người tỉnh rồi!" → "A, người tới rồi!" (nhân vật không còn nằm)
  (function fixFirstLine(n) {
    const Q = HK.QUESTS; if (!Q || !Q.length) { if (n < 120) setTimeout(() => fixFirstLine(n + 1), 500); return; }
    const A = 'A, người tỉnh rồi!', B = 'A, người tới rồi!';
    const walk = (o, d) => { if (!o || typeof o !== 'object' || d > 6) return; for (const k in o) { const v = o[k]; if (typeof v === 'string') { if (v.indexOf(A) === 0) o[k] = B + v.slice(A.length); } else walk(v, d + 1); } };
    walk(Q.slice(0, 3), 0); if (HK.NPC_TALK) walk(HK.NPC_TALK, 0);
    if (n < 6) setTimeout(() => fixFirstLine(n + 1), 2000);   // dữ liệu chương có thể được chèn muộn
  })(0);
  HK.TNV = Object.assign(HK.TNV || {}, { loadBg, loadTb, bgSt: () => bgState, tbSt: () => tbState });   // cổng tải sau đăng nhập (cuối tệp) đọc trạng thái ảnh nền
  function boot() { if (!build()) return setTimeout(boot, 200); calmSel(); calmUlt(); noFacFilm(); buildSel(); scene(); patchCam(); gfxMax(); setTimeout(preload, 600); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})(window.HK);

/* ===== bản 296: màn tải theo vùng đất (gộp vào tệp này để khỏi sửa index.html; bản tách riêng ở engine/man_tai.js trong máy làm việc) ===== */
/* =====================================================================
   man_tai.js — bản 296: MÀN TẢI theo vùng đất
   Mỗi bản đồ một bức tranh phong cảnh vẽ ngay trong trình duyệt (canvas 1600×900, phủ kín màn):
   trời, mặt trời, mây; núi xa nhiều lớp mờ dần; núi đá vôi / đồi / khối núi; sông hồ có bóng phản chiếu;
   công trình biểu tượng của vùng (ảnh cảnh vật sẵn có của game: đền, cổng thành, tháp, thuyền, cọc…);
   cây khung hai bên tiền cảnh; sương trôi và chim bay (lớp động nhẹ).
   Giao diện như ảnh mẫu của chủ dự án: tên game thư pháp + dòng chương / vùng đất; khung giấy "Mẹo";
   thanh tiến độ vàng, trống đồng xoay, chữ "Đang …" và phần trăm.
   Không sửa game.js: đọc #loadT (chữ) và #loadI (độ rộng %) mà game vẫn ghi; #loadScr ẩn là màn này ẩn theo.
   Tắt: localStorage 'hk.manTai' = '0'.
   ===================================================================== */
(function (HK) {
  'use strict';
  if (!HK || HK._manTai) return; HK._manTai = true;
  try { if (localStorage.getItem('hk.manTai') === '0') return; } catch (e) { }
  const $ = id => document.getElementById(id), W = 1600, H = 900;
  const BASE = () => (HK.VL && HK.VL.base) || 'assets/';

  // ---------------- ảnh cảnh vật: ảnh rời spr/<khóa>.webp hoặc ô trong tấm gộp ----------------
  const AT = {"hl_nui0":["hl_atlas0",3408,0,600,808],"hl_nui1":["hl_atlas0",0,0,400,925],"hl_nui2":["hl_atlas0",0,927,281,790],"hl_nui3":["hl_atlas0",902,1719,292,473],"hl_nui4":["hl_atlas0",2312,1719,293,442],"hl_nui5":["hl_atlas0",1196,1719,218,471],"hl_nui6":["hl_atlas0",2829,927,368,531],"hl_nui7":["hl_atlas0",1416,1719,259,470],"hl_den":["hl_atlas0",1404,0,900,844],"hl_cong":["hl_atlas0",402,0,1000,900],"hl_den2":["hl_atlas0",1285,927,780,732],"hl_dien":["hl_atlas0",283,927,1000,764],"tl_ngomon":["tl_atlas1",0,0,1636,1139],"tn_motcot":["tl_atlas0",459,2719,502,545],"tn_thapbt":["tl_atlas0",3668,624,271,658],"tl_hoguom":["tl_atlas1",0,1141,1472,782],"ml_nsan2":["ml_atlas0",669,0,424,411],"ml_nsan1":["ml_atlas0",1427,491,380,322],"ml_banglang":["ml_atlas0",1042,491,383,334],"ha_tb0":["ha_atlas0",0,0,717,1014],"ha_tb1":["ha_atlas0",719,0,941,960],"ha_tb2":["ha_atlas0",1662,0,951,938],"ha_chua":["ha_atlas0",1217,1016,596,560],"ha_nha0":["ha_atlas0",2346,1016,569,550],"ha_lau":["ha_atlas0",2615,0,619,608],"bd_coc2":["bd_atlas0",0,1852,197,166],"bd_coc3":["bd_atlas0",199,1852,187,166],"bd_co1":["bd_atlas0",1875,0,137,322],"bd_trongtran":["bd_atlas0",1311,1130,178,263],"dt_lauv0":["dt_atlas0",1112,0,170,351],"dt_lauv1":["dt_atlas0",1833,407,130,254],"dt_nan1":["dt_atlas0",1559,0,417,310],"dt_sen1":["dt_atlas0",1553,709,177,159],"db_thap_tl":["db_atlas0",1162,0,407,600],"db_thapsen_tl":["db_atlas0",2515,0,314,562],"db_cong_bl":["db_atlas0",0,622,607,538],"db_dien_tl":["db_atlas0",573,0,587,611],"cl_cong_thang":["cl_atlas",1039,0,923,833],"cl_no_than":["cl_atlas",0,1992,756,805]};
  const IMG = {};
  const loadImg = src => IMG[src] || (IMG[src] = new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; }));
  function sprite(k) {   // → Promise<{im, r:[x,y,w,h]} | null>
    const a = AT[k];
    if (a) return loadImg(BASE() + 'spr/' + a[0] + '.webp').then(im => im && { im, r: a.slice(1) });
    return loadImg(BASE() + 'spr/' + k + '.webp').then(im => im && { im, r: [0, 0, im.naturalWidth, im.naturalHeight] });
  }

  // ---------------- tiện ích vẽ ----------------
  const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const hex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const mix = (a, b, t) => { const A = hex(a), B = hex(b); return 'rgb(' + A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',') + ')'; };
  const rgba = (h, a) => 'rgba(' + hex(h).join(',') + ',' + a + ')';
  function noise1(seed) {   // nhiễu 1 chiều mượt, nhiều tầng
    const R = rnd(seed), T = Array.from({ length: 256 }, R);
    const v = x => { const i = Math.floor(x), f = x - i, s = f * f * (3 - 2 * f); return T[i & 255] * (1 - s) + T[(i + 1) & 255] * s; };
    return x => v(x) * 0.55 + v(x * 2.1 + 17) * 0.28 + v(x * 4.3 + 41) * 0.17;
  }
  // tô một ảnh cảnh vật vào khung (cx: tâm ngang, yb: đáy, h: cao), pha màu sương (hz 0–1) hoặc tối (dk 0–1)
  function blit(g, S, cx, yb, h, o) {
    if (!S) return; o = o || {}; const [sx, sy, sw, sh] = S.r, w = h * sw / sh;
    const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); const q = c.getContext('2d');
    if (o.flip) { q.translate(c.width, 0); q.scale(-1, 1); }
    q.drawImage(S.im, sx, sy, sw, sh, 0, 0, c.width, c.height); q.setTransform(1, 0, 0, 1, 0, 0);
    if (o.hz) { q.globalCompositeOperation = 'source-atop'; q.globalAlpha = o.hz; q.fillStyle = o.hzc || '#c8d4dc'; q.fillRect(0, 0, c.width, c.height); }
    if (o.dk) { q.globalCompositeOperation = 'source-atop'; q.globalAlpha = o.dk; q.fillStyle = o.dkc || '#0c0f0a'; q.fillRect(0, 0, c.width, c.height); }
    if (o.warm) { q.globalCompositeOperation = 'source-atop'; q.globalAlpha = o.warm; q.fillStyle = '#ffb060'; q.fillRect(0, 0, c.width, c.height); }
    g.globalAlpha = o.a == null ? 1 : o.a; g.drawImage(c, cx - w * (o.ax == null ? 0.5 : o.ax), yb - h); g.globalAlpha = 1;
  }
  // dãy núi: 'peak' nhọn, 'round' đồi tròn, 'karst' trụ đá vôi bo đầu, 'massif' khối lớn có sống núi
  function ridge(g, L, seed) {
    const n = noise1(seed), R = rnd(seed + 7), y0 = L.y, amp = L.amp, pts = [];
    let bumps = null;
    if (L.style === 'karst' || L.style === 'round') {
      bumps = []; const cnt = L.n || (L.style === 'karst' ? 16 : 9);
      for (let i = 0; i < cnt; i++) bumps.push({ x: (i + R() * 0.8) / cnt * (W + 200) - 100, w: (L.style === 'karst' ? 28 + R() * 55 : 110 + R() * 160) * (L.wk || 1), h: amp * (0.45 + R() * 0.55) });
    }
    for (let x = -20; x <= W + 20; x += 6) {
      let y;
      if (bumps) { let hh = 0; for (const b of bumps) { const d = Math.abs(x - b.x) / b.w; if (d < 1) { const s = L.style === 'karst' ? Math.pow(1 - Math.pow(d, 2.6), 0.55) : Math.sqrt(1 - d * d); hh = Math.max(hh, b.h * s); } } y = y0 - hh - n(x / 90) * amp * 0.06; }
      else if (L.style === 'massif') { const m = L.peaks || [[0.5, 1]]; let hh = 0; for (const [px, ph, pw] of m) { const d = Math.abs(x / W - px) / (pw || 0.22); hh = Math.max(hh, amp * ph * Math.max(0, 1 - d) ** 1.4); } const r = hh / amp + 0.15; y = y0 - hh - (n(x / 55) - 0.5) * amp * 0.3 * r - (n(x / 17 + 9) - 0.5) * amp * 0.08 * r; }
      else y = y0 - n(x / (L.sc || 160)) * amp - (L.style === 'peak' ? Math.abs(Math.sin(x / (L.sc || 160) * 2.3 + seed)) * amp * 0.35 : 0);
      pts.push([x, y]);
    }
    g.beginPath(); g.moveTo(-20, H); for (const [x, y] of pts) g.lineTo(x, y); g.lineTo(W + 20, H); g.closePath();
    const top = Math.min(...pts.map(p => p[1])), gr = g.createLinearGradient(0, top, 0, L.base || y0 + 40);
    gr.addColorStop(0, L.col); gr.addColorStop(1, L.haze || L.col); g.fillStyle = gr; g.fill();
    // kiểu tranh sơn thủy: các lớp sống núi lặp xuống dưới, mỗi lớp nhạt dần về màu sương; sáng phía mặt trời; vân đá nhiễu nhẹ
    g.save(); g.clip();
    const dep = L.dep || Math.max(50, amp * 0.8), n2 = noise1(seed + 3);
    for (let k = 1; k <= 4; k++) { const off = dep * k / 4.5;
      g.beginPath(); g.moveTo(-20, H); pts.forEach(([x, y], i) => g.lineTo(x, y + off + (n2(x / 60 + k * 3) - 0.5) * dep * 0.35)); g.lineTo(W + 20, H); g.closePath();
      g.fillStyle = rgba(L.haze || L.col, 0.06 + k * 0.025); g.fill(); }
    const sx = (L.sunX == null ? W / 2 : L.sunX), lg = g.createRadialGradient(sx, top, 0, sx, top, W * 0.55); lg.addColorStop(0, 'rgba(255,236,200,.28)'); lg.addColorStop(1, 'rgba(255,236,200,0)');
    g.globalCompositeOperation = 'soft-light'; g.fillStyle = lg; g.fillRect(0, top - 50, W, H - top + 50);
    if (L.tex !== false) { g.globalCompositeOperation = 'soft-light'; g.globalAlpha = L.texA || 0.45; g.fillStyle = g.createPattern(rockTex(), 'repeat'); g.fillRect(0, top, W, H - top); }
    g.restore();
    return pts;
  }
  let RT = null;
  function rockTex() {   // vân đá: nhiễu 2 chiều nhiều tầng, kéo dọc (gân đá dựng đứng)
    if (RT) return RT; const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), D = g.createImageData(N, N), R = rnd(4242), T = Array.from({ length: 64 * 64 }, R);
    const v = (x, y) => { const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, a = T[(i & 63) + (j & 63) * 64], b = T[((i + 1) & 63) + (j & 63) * 64], cc = T[(i & 63) + ((j + 1) & 63) * 64], d = T[((i + 1) & 63) + ((j + 1) & 63) * 64], sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy); return a + (b - a) * sx + (cc - a) * sy + (a - b - cc + d) * sx * sy; };
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let s = 0, f = 1, w = 0.5; for (let o = 0; o < 5; o++) { s += v(x / 32 * f, y / 32 * f) * w; f *= 2; w *= 0.5; } const q = (y * N + x) * 4, val = Math.max(0, Math.min(255, (s - 0.45) * 330 + 128)); D.data[q] = D.data[q + 1] = D.data[q + 2] = val; D.data[q + 3] = 255; }
    g.putImageData(D, 0, 0); return RT = c;
  }
  function mist(g, y, h, a, col) {
    const gr = g.createLinearGradient(0, y - h, 0, y + h); gr.addColorStop(0, rgba(col, 0)); gr.addColorStop(0.5, rgba(col, a)); gr.addColorStop(1, rgba(col, 0));
    g.fillStyle = gr; g.fillRect(0, y - h, W, h * 2);
    const R = rnd(Math.round(y * 13 + h));
    for (let i = 0; i < 14; i++) { const x = R() * W, yy = y + (R() - 0.5) * h, r = 60 + R() * 160, q = g.createRadialGradient(x, yy, 0, x, yy, r);
      q.addColorStop(0, rgba(col, a * 0.8)); q.addColorStop(1, rgba(col, 0)); g.fillStyle = q; g.beginPath(); g.ellipse(x, yy, r * 1.9, r * 0.45, 0, 0, 7); g.fill(); }
  }
  function clouds(g, C, seed) {
    const R = rnd(seed);
    for (let i = 0; i < (C.n || 7); i++) {
      const cx = R() * W, cy = C.y0 + R() * (C.y1 - C.y0), s = 0.6 + R() * 0.9;
      for (let k = 0; k < 22; k++) { const x = cx + (R() - 0.5) * 340 * s, y = cy - Math.pow(R(), 1.5) * 50 * s + Math.abs(x - cx) * 0.12, r = (26 + R() * 46) * s * (1 - Math.abs(x - cx) / (300 * s) * 0.5), q = g.createRadialGradient(x - r * 0.2, y - r * 0.45, r * 0.1, x, y, r);
        q.addColorStop(0, rgba(C.lit || '#fff6e6', 0.6)); q.addColorStop(0.5, rgba(C.col || '#e8dccf', 0.4)); q.addColorStop(0.85, rgba(C.col || '#e8dccf', 0.12)); q.addColorStop(1, rgba(C.col || '#e8dccf', 0)); g.fillStyle = q; g.beginPath(); g.ellipse(x, y, r * 1.5, r, 0, 0, 7); g.fill(); }
    }
  }
  function waterfall(g, x, y0, y1, w) {
    const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, 'rgba(255,255,255,.0)'); gr.addColorStop(0.12, 'rgba(240,248,255,.85)'); gr.addColorStop(1, 'rgba(230,242,250,.75)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(x - w / 2, y0); g.lineTo(x + w / 2, y0); g.lineTo(x + w * 0.8, y1); g.lineTo(x - w * 0.8, y1); g.fill();
    g.globalAlpha = 0.5; g.strokeStyle = '#ffffff'; for (let i = 0; i < 6; i++) { const xx = x + (i / 5 - 0.5) * w; g.lineWidth = 1.2; g.beginPath(); g.moveTo(xx, y0 + 8); g.lineTo(xx + (i / 5 - 0.5) * w * 0.6, y1); g.stroke(); } g.globalAlpha = 1;
    mist(g, y1, 26, 0.55, '#ffffff');
  }
  function fields(g, y0, y1, col, col2) {   // ruộng: dải ngang so le phối cảnh
    const R = rnd(Math.round(y0)); let y = y0;
    while (y < y1) { const h = 6 + (y - y0) / (y1 - y0) * 26; g.fillStyle = R() < 0.5 ? col : col2; g.globalAlpha = 0.85; g.fillRect(-10, y, W + 20, h); g.globalAlpha = 0.35; g.fillStyle = '#2a3018'; g.fillRect(-10, y + h - 1.5, W + 20, 1.5); y += h; }
    g.globalAlpha = 1;
  }
  function teaHill(g, cx, yb, rw, rh, seed) {   // đồi bát úp phủ chè, luống chè chạy vòng
    g.save(); g.beginPath(); g.ellipse(cx, yb, rw, rh, 0, Math.PI, 0); g.closePath();
    const gr = g.createLinearGradient(0, yb - rh, 0, yb); gr.addColorStop(0, '#6f9a4a'); gr.addColorStop(1, '#3d6a33'); g.fillStyle = gr; g.fill(); g.clip();
    g.strokeStyle = 'rgba(30,60,22,.55)'; g.lineWidth = 2.2;
    for (let k = 1; k < 12; k++) { const t = k / 12; g.beginPath(); g.ellipse(cx, yb, rw * (1 - t * 0.92), rh * (1 - t * 0.92), 0, Math.PI, 0); g.stroke(); }
    const hl = g.createRadialGradient(cx - rw * 0.3, yb - rh * 0.8, 0, cx - rw * 0.3, yb - rh * 0.8, rw); hl.addColorStop(0, 'rgba(255,240,180,.25)'); hl.addColorStop(1, 'rgba(255,240,180,0)'); g.fillStyle = hl; g.fillRect(cx - rw, yb - rh, rw * 2, rh);
    g.restore();
  }
  function wall(g, x0, x1, y, h, col) {   // tường thành đất / gạch, có lỗ châu mai
    g.fillStyle = col; g.fillRect(x0, y - h, x1 - x0, h);
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x0, y - h * 0.35, x1 - x0, h * 0.35);
    for (let x = x0; x < x1; x += 26) { g.fillStyle = col; g.fillRect(x, y - h - 10, 14, 10); }
  }
  function lanterns(g, L) { for (const [x, y, r] of L) { const q = g.createRadialGradient(x, y, 0, x, y, r * 5); q.addColorStop(0, 'rgba(255,200,110,.9)'); q.addColorStop(0.25, 'rgba(255,140,60,.45)'); q.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = q; g.beginPath(); g.arc(x, y, r * 5, 0, 7); g.fill(); g.fillStyle = '#ffdf9a'; g.beginPath(); g.ellipse(x, y, r, r * 1.3, 0, 0, 7); g.fill(); } }
  function boatSil(g, x, y, s, col) {   // thuyền nan nhỏ (bóng)
    g.fillStyle = col || '#2a2418'; g.beginPath(); g.moveTo(x - 46 * s, y); g.quadraticCurveTo(x, y + 14 * s, x + 46 * s, y); g.lineTo(x + 36 * s, y + 6 * s); g.quadraticCurveTo(x, y + 16 * s, x - 36 * s, y + 6 * s); g.fill();
    g.fillRect(x - 10 * s, y - 9 * s, 22 * s, 9 * s); g.strokeStyle = g.fillStyle; g.lineWidth = 1.5 * s; g.beginPath(); g.moveTo(x + 30 * s, y - 2 * s); g.lineTo(x + 62 * s, y - 38 * s); g.stroke();
  }

  // ---------------- 22 vùng đất ----------------
  // sky:[đỉnh, giữa, chân trời], sun:[x,y,r,màu], hz: màu sương, rid: các lớp núi, kst: núi đá vôi (ảnh), wat: mặt nước y,
  // it: [khóa ảnh, x tâm, y đáy, cao, {hz,dk,flip,warm}], fg: cây khung tiền cảnh, fx: hàm vẽ thêm (trước nước / sau nước)
  const DAWN = ['#3e5f8a', '#e9b98a', '#f7dcae'], MORN = ['#5f8fbf', '#bcd6e4', '#eef0e2'], DUSK = ['#2d2a52', '#b65f62', '#f2b277'], MIST = ['#7c95a8', '#c9d6dc', '#e9eee8'];
  const S = {
    vanlang: { sky: DAWN, sun: [1060, 360, 90, '#fff1c4'], hz: '#e6d2b0', cl: { y0: 120, y1: 300, n: 6 },
      rid: [{ y: 520, amp: 120, style: 'round', col: '#8c9db0', haze: '#d9cdb8', n: 7 }, { y: 575, amp: 90, style: 'round', col: '#6f8a72', haze: '#c8c09f', n: 9 }, { y: 640, amp: 70, style: 'round', col: '#4f7046', haze: '#8f9c6a', n: 10 }],
      wat: 690, it: [['hl_den', 800, 555, 210, { hz: 0.18 }], ['nha_san', 1170, 680, 160, {}], ['nha_san', 430, 690, 140, { flip: true }], ['trong_dong', 800, 640, 70, { hz: 0.1 }], ['xanh1', 610, 680, 130, {}], ['tre5', 1010, 690, 150, {}]],
      post: [['thuyen_chai', 560, 780, 70, {}]], fg: [['sw_cayto', 70, 930, 520, { dk: 0.72 }], ['tre5', 1560, 930, 480, { dk: 0.72, flip: true }]], birds: 6 },
    coloa: { sky: MORN, sun: [380, 230, 70, '#fffbe8'], hz: '#d8dccf', cl: { y0: 90, y1: 260, n: 7 },
      rid: [{ y: 540, amp: 90, style: 'round', col: '#91a3b2', haze: '#d6dad0', n: 8 }, { y: 610, amp: 60, style: 'round', col: '#728d73', haze: '#b9c2a4' }],
      fx: g => { for (const [y, h, x0, x1] of [[640, 36, 120, 1480], [700, 44, 40, 1560]]) wall(g, x0, x1, y, h, '#8a6a46'); },
      it: [['cl_cong_thang', 800, 712, 300, {}], ['xanh2', 300, 700, 130, { hz: 0.15 }], ['xanh3', 1300, 705, 140, { hz: 0.1 }], ['cot_co', 610, 700, 160, {}], ['cot_co', 990, 700, 160, { flip: true }]],
      fg: [['cl_no_than', 1420, 940, 330, { dk: 0.35 }], ['sw_cayto', 90, 930, 500, { dk: 0.72 }]], birds: 5 },
    melinh: { sky: DAWN, sun: [500, 330, 80, '#fff0c0'], hz: '#e4d3b8', cl: { y0: 120, y1: 280 },
      rid: [{ y: 520, amp: 200, style: 'massif', peaks: [[0.75, 1, 0.2], [0.62, 0.75, 0.16], [0.88, 0.7, 0.14]], col: '#7d8fa6', haze: '#d6ccb9' }, { y: 600, amp: 70, style: 'round', col: '#6b8a63', haze: '#b9b896' }],
      fx: g => fields(g, 640, 720, '#b9b562', '#93a64e'),
      it: [['hl_den2', 820, 640, 220, { hz: 0.12 }], ['ml_nsan2', 1160, 715, 150, {}], ['ml_nsan1', 470, 720, 130, { flip: true }], ['ml_banglang', 640, 720, 120, {}], ['bd_co1', 990, 650, 120, {}]],
      fg: [['gao', 90, 930, 470, { dk: 0.7 }], ['tre5', 1550, 930, 470, { dk: 0.72, flip: true }]], birds: 5 },
    datrach: { sky: MIST, sun: [1100, 300, 70, '#fffbea'], hz: '#d3dcd6', cl: { y0: 120, y1: 260, n: 5 },
      rid: [{ y: 560, amp: 70, style: 'round', col: '#9aaab0', haze: '#d3dcd6', n: 6 }],
      wat: 600, it: [['dt_nan1', 800, 640, 150, { hz: 0.15 }], ['dt_lauv0', 560, 660, 150, {}], ['dt_lauv1', 1040, 650, 130, {}]],
      post: [['dt_sen1', 380, 790, 90, {}], ['dt_sen1', 1220, 800, 100, { flip: true }], ['thuyen_chai', 920, 740, 70, {}], ['dt_lauv0', 220, 860, 260, {}], ['dt_lauv1', 1380, 860, 240, {}]],
      fg: [['dt_lauv0', 60, 940, 420, { dk: 0.65 }], ['dt_lauv1', 1550, 940, 380, { dk: 0.65 }]], birds: 7, mistY: [620, 700] },
    bachdang: { sky: ['#2b2d4f', '#c0624a', '#f4b072'], sun: [820, 520, 110, '#ffd090'], hz: '#e7a982', cl: { y0: 140, y1: 360, n: 8, col: '#c98a7a', lit: '#ffd6a8' },
      kst: { y: 585, n: 9, h: [90, 210], hz: 0.62, hzc: '#c98a74', seed: 3 },
      wat: 590, post: [['ha_tb0', 1080, 690, 200, { hz: 0.35, hzc: '#c98a74' }], ['ha_tb1', 520, 670, 150, { hz: 0.45, hzc: '#c98a74', flip: true }], ['bd_coc2', 300, 830, 150, { warm: 0.1 }], ['bd_coc3', 560, 860, 170, {}], ['bd_coc2', 1250, 850, 160, { flip: true }], ['bd_coc3', 900, 880, 150, {}]],
      fg: [['bd_co1', 1500, 930, 360, { dk: 0.5 }]], birds: 4 },
    hoalu: { sky: MORN, sun: [1150, 220, 70, '#fffbe8'], hz: '#d7e0dc', cl: { y0: 100, y1: 260 },
      rid: [{ y: 520, amp: 160, style: 'karst', col: '#8fa4ae', haze: '#d7e0dc', n: 22, tex: false }],
      kst: { y: 600, n: 10, h: [170, 360], hz: 0.35, seed: 11 },
      wat: 640, it: [['hl_cong', 790, 655, 230, { hz: 0.12 }]],
      post: [['thuyen_chai', 560, 730, 80, {}], ['thuyen_chai', 1100, 760, 90, { flip: true }]],
      fg: [['hl_nui1', 90, 960, 640, { dk: 0.55 }], ['hl_nui2', 1530, 960, 600, { dk: 0.55 }]], birds: 6, mistY: [560, 640] },
    thanglong: { sky: ['#4b6fa0', '#e8c08a', '#f8e2b8'], sun: [1180, 300, 90, '#fff2c8'], hz: '#ead8b8', cl: { y0: 100, y1: 280 },
      rid: [{ y: 560, amp: 70, style: 'round', col: '#9aa6b0', haze: '#e0d4bc', n: 6 }],
      it: [['tl_ngomon', 820, 700, 330, {}], ['tn_thapbt', 360, 690, 300, { hz: 0.15 }], ['xanh1', 1250, 700, 150, {}], ['xanh2', 560, 700, 130, {}]],
      post: [['tn_motcot', 1240, 860, 220, {}]], fg: [['sw_cayto', 80, 930, 500, { dk: 0.7 }], ['tre5', 1560, 930, 420, { dk: 0.72, flip: true }]], birds: 6 },
    vankiep: { sky: DUSK, sun: [420, 470, 100, '#ffd28a'], hz: '#d79a86', cl: { y0: 140, y1: 360, n: 8, col: '#b77a78', lit: '#ffd0a0' },
      rid: [{ y: 560, amp: 150, style: 'peak', col: '#5d5a74', haze: '#c88c80', sc: 140 }, { y: 600, amp: 70, style: 'round', col: '#4c5a50', haze: '#a07a68' }],
      wat: 610, it: [['doanh_trai', 1220, 640, 140, { hz: 0.25, hzc: '#c88c80' }], ['bd_co1', 1080, 640, 110, {}]],
      post: [['ha_tb0', 720, 760, 230, { hz: 0.15, hzc: '#c88c80' }], ['ha_tb2', 340, 700, 150, { hz: 0.35, hzc: '#c88c80', flip: true }], ['bd_coc3', 1180, 880, 170, {}]],
      fg: [['sw_cayto', 1530, 930, 460, { dk: 0.75, flip: true }]], birds: 5 },
    lamson: { sky: MIST, sun: [800, 260, 70, '#fffbe8'], hz: '#d0d9d2', cl: { y0: 100, y1: 260 },
      rid: [{ y: 560, amp: 200, style: 'karst', col: '#8c9ea3', haze: '#d0d9d2', n: 18, wk: 1.3 }],
      kst: { y: 640, n: 6, h: [260, 420], hz: 0.25, seed: 5, sides: true },
      it: [['doanh_trai', 800, 690, 160, { hz: 0.15 }], ['bd_co1', 700, 690, 140, {}], ['bd_co1', 920, 690, 140, { flip: true }]],
      fx: g => { g.fillStyle = '#7d8a5a'; g.beginPath(); g.moveTo(700, 900); g.quadraticCurveTo(780, 760, 800, 690); g.quadraticCurveTo(820, 760, 960, 900); g.fill(); },
      fg: [['hl_nui1', 80, 960, 700, { dk: 0.6 }], ['hl_nui6', 1530, 960, 560, { dk: 0.6 }]], birds: 4, mistY: [600, 680] },
    hoian: { sky: ['#232448', '#8d4f6e', '#f0a46c'], sun: [1080, 470, 80, '#ffcc88'], hz: '#c88f88', cl: { y0: 120, y1: 300, n: 6, col: '#a2708a', lit: '#ffc8a0' },
      rid: [{ y: 560, amp: 60, style: 'round', col: '#5a4d6a', haze: '#b98488' }],
      it: [['ha_nha0', 380, 640, 170, {}], ['ha_chua', 800, 640, 200, {}], ['ha_lau', 1220, 640, 190, {}], ['ha_nha0', 1480, 640, 150, { flip: true }]],
      wat: 640, post: [['ha_tb0', 1060, 780, 230, { warm: 0.08 }], ['thuyen_chai', 520, 740, 80, {}]],
      fxPost: g => lanterns(g, [[330, 560, 6], [460, 565, 6], [700, 552, 7], [900, 552, 7], [1150, 560, 6], [1300, 565, 6], [600, 720, 5], [760, 760, 5], [430, 800, 5]]),
      fg: [['tre5', 60, 930, 420, { dk: 0.75 }]], birds: 0 },
    doban: { sky: ['#5a83b3', '#e7c193', '#f6dfb4'], sun: [380, 260, 90, '#fff4cc'], hz: '#e6cfac', cl: { y0: 100, y1: 270 },
      rid: [{ y: 560, amp: 110, style: 'round', col: '#9a8f86', haze: '#e0c9a6', n: 6 }, { y: 640, amp: 70, style: 'round', col: '#8a6a44', haze: '#c8a476', n: 7 }],
      it: [['db_thap_tl', 760, 640, 330, {}], ['db_thapsen_tl', 980, 650, 270, {}], ['db_cong_bl', 500, 700, 170, {}], ['dua1', 1240, 710, 200, {}], ['dua2', 360, 720, 180, { flip: true }]],
      fg: [['dua1', 80, 930, 520, { dk: 0.7 }], ['dua2', 1540, 930, 500, { dk: 0.7, flip: true }]], birds: 5 },
    linhnam: { sky: ['#2f2c5e', '#a7709e', '#f3c88f'], sun: [800, 360, 120, '#fff0c8'], hz: '#d8b6b4', cl: { y0: 220, y1: 460, n: 10, col: '#e6c6d0', lit: '#fff0e0' },
      rid: [{ y: 600, amp: 360, style: 'massif', peaks: [[0.2, 1, 0.16], [0.82, 0.9, 0.17], [0.5, 0.55, 0.2]], col: '#5a5878', haze: '#d8b6b4' }],
      fx: g => { waterfall(g, 300, 330, 600, 22); waterfall(g, 1300, 360, 600, 18); },
      it: [['tuong_llq', 800, 640, 300, {}]], wat: 640, post: [['hac_dong', 600, 760, 120, {}], ['hac_dong', 1000, 770, 120, { flip: true }]],
      fg: [['sw_cayto', 80, 930, 520, { dk: 0.75 }], ['sw_cayto', 1540, 930, 500, { dk: 0.75, flip: true }]], birds: 8, mistY: [560, 620] },
    datvl: { sky: ['#2c3448', '#6f7c8c', '#c4c8bc'], sun: [1200, 260, 60, '#f0f0e0'], hz: '#b9c0bc', cl: { y0: 80, y1: 300, n: 10, col: '#7f8890', lit: '#d8dcdc' },
      rid: [{ y: 600, amp: 330, style: 'massif', peaks: [[0.78, 1, 0.24]], col: '#4f5f58', haze: '#a8b0a6' }],
      it: [['hl_den2', 1180, 400, 190, { hz: 0.1 }]], wat: 620,
      post: [['thuyen_chai', 500, 720, 90, {}], ['thuyen_chai', 760, 790, 80, { flip: true }]],
      fg: [['tre5', 70, 930, 460, { dk: 0.75 }]], birds: 3, mistY: [600] },
    vuotai: { sky: MIST, sun: [800, 240, 60, '#fffbe8'], hz: '#d0d8d4', rid: [{ y: 560, amp: 180, style: 'karst', col: '#8c9ea3', haze: '#d0d8d4', n: 20 }],
      kst: { y: 660, n: 5, h: [280, 440], hz: 0.25, seed: 9, sides: true },
      it: [['hl_cong', 800, 700, 230, {}], ['trong_dong', 800, 760, 60, {}]], fg: [['hl_nui1', 70, 960, 700, { dk: 0.6 }], ['hl_nui6', 1530, 960, 560, { dk: 0.6 }]], birds: 4, mistY: [640] },
    truongthi: { sky: MORN, sun: [1200, 240, 70, '#fffbe8'], hz: '#dde2d6', cl: { y0: 90, y1: 260 },
      rid: [{ y: 580, amp: 70, style: 'round', col: '#9aa8b0', haze: '#dde2d6' }],
      it: [['khue_van_cac', 800, 700, 280, {}], ['dinh_lang', 360, 690, 200, { hz: 0.12 }], ['dinh_lang', 1240, 690, 200, { hz: 0.12, flip: true }], ['xanh1', 560, 700, 130, {}], ['xanh2', 1040, 700, 130, {}]],
      fg: [['sw_cayto', 80, 930, 500, { dk: 0.7 }], ['hoe', 1550, 930, 460, { dk: 0.7 }]], birds: 5 },
    dongdoai: { sky: ['#4f86c4', '#cfe0e6', '#f2ecd8'], sun: [1200, 200, 70, '#fffbe8'], hz: '#e2e0d0',
      rid: [{ y: 580, amp: 90, style: 'round', col: '#8fa2ac', haze: '#e2e0d0' }], fx: g => fields(g, 650, 760, '#a9b46a', '#c2bf74'),
      it: [['doanh_trai', 520, 680, 170, {}], ['doanh_trai', 1080, 680, 170, { flip: true }], ['nt_thapcanh', 800, 690, 260, {}], ['bd_trongtran', 900, 720, 90, {}], ['cot_co', 680, 700, 180, {}]],
      fg: [['bd_co1', 90, 930, 380, { dk: 0.4 }], ['bd_co1', 1520, 930, 380, { dk: 0.4 }]], birds: 4 },
    // ---- vùng luyện cấp ----
    phongchau: { sky: DAWN, sun: [460, 330, 90, '#fff1c4'], hz: '#e4d3b2', cl: { y0: 120, y1: 280 },
      rid: [{ y: 540, amp: 90, style: 'round', col: '#8c9db0', haze: '#d9cdb8', n: 10 }],
      fx: g => { const T = [[260, 640, 170, 90], [560, 610, 150, 80], [1060, 620, 170, 88], [1330, 650, 190, 96], [820, 660, 240, 170], [180, 720, 200, 90], [1450, 730, 210, 100], [700, 730, 160, 70], [1000, 740, 190, 80]]; for (const [x, y, w, h] of T) teaHill(g, x, y, w, h); },
      it: [['hl_den', 820, 512, 140, { hz: 0.08 }], ['dua1', 420, 640, 120, {}], ['dua2', 1180, 640, 110, {}]],
      fg: [['dua1', 70, 930, 500, { dk: 0.72 }], ['sw_cau', 1550, 930, 460, { dk: 0.72 }]], birds: 6 },
    tanvien: { sky: ['#5b7fb0', '#e6c7a0', '#f6e2bc'], sun: [1000, 330, 90, '#fff2c8'], hz: '#e2d8c6', cl: { y0: 120, y1: 300, n: 8 },
      rid: [{ y: 600, amp: 420, style: 'massif', peaks: [[0.3, 0.85, 0.2], [0.5, 1, 0.22], [0.7, 0.8, 0.2]], col: '#5e7088', haze: '#b9bdb6' }, { y: 690, amp: 260, style: 'massif', peaks: [[0.12, 0.9, 0.2], [0.9, 1, 0.2]], col: '#3f5c45', haze: '#8c9e84' }],
      fx: g => { waterfall(g, 600, 420, 690, 26); }, wat: 700,
      it: [['hl_den2', 860, 695, 200, {}], ['xanh3', 700, 690, 120, {}], ['xanh1', 1030, 695, 120, {}]],
      post: [['thuyen_chai', 1060, 780, 70, {}]], fg: [['sw_cayto', 80, 930, 540, { dk: 0.72 }], ['xanh3', 1540, 930, 500, { dk: 0.72 }]], birds: 7, mistY: [470, 600] },
    tamdao: { sky: ['#4c6fa2', '#c9d7e2', '#eef1ee'], sun: [1250, 230, 80, '#ffffff'], hz: '#eef1f2', cl: { y0: 520, y1: 720, n: 14, col: '#e6ecf0', lit: '#ffffff' },
      rid: [{ y: 640, amp: 330, style: 'massif', peaks: [[0.22, 0.8, 0.2], [0.5, 1, 0.22], [0.78, 0.8, 0.2]], col: '#5d6f7f', haze: '#e4eaee' }],
      it: [['dien_lon', 800, 352, 80, { hz: 0.15 }]], fx: g => waterfall(g, 360, 380, 560, 16),
      fg: [['xanh3', 70, 930, 520, { dk: 0.72 }], ['xanh1', 1540, 930, 480, { dk: 0.72 }]], birds: 5, mistY: [560, 640, 720] },
    tiendu: { sky: MORN, sun: [380, 250, 80, '#fffbe8'], hz: '#e6e2cc', cl: { y0: 100, y1: 260 },
      rid: [{ y: 600, amp: 170, style: 'massif', peaks: [[0.52, 1, 0.3]], col: '#5f7d5a', haze: '#b9c39e' }], fx: g => fields(g, 600, 690, '#cdbb5e', '#b2b052'),
      it: [['hl_dien', 832, 470, 130, { hz: 0.1 }], ['dinh_lang', 1240, 680, 180, {}], ['gao', 1430, 690, 220, {}], ['khue_van_cac', 420, 690, 150, {}]],
      wat: 700, post: [['dt_sen1', 600, 790, 100, {}], ['dt_sen1', 980, 800, 110, { flip: true }], ['thuyen_chai', 790, 760, 80, {}]],
      fg: [['dao', 80, 930, 460, { dk: 0.6 }], ['hoe', 1550, 930, 460, { dk: 0.7 }]], birds: 6 },
    nhunguyet: { sky: ['#3b4d72', '#c48a6a', '#f0c48c'], sun: [1200, 420, 90, '#ffe0a0'], hz: '#d9b494', cl: { y0: 120, y1: 330, n: 7, col: '#c09a8a', lit: '#ffdcb0' },
      rid: [{ y: 560, amp: 70, style: 'round', col: '#6c6a74', haze: '#c8a68c' }],
      it: [['doanh_trai', 420, 580, 110, { hz: 0.35, hzc: '#c8a68c' }], ['doanh_trai', 1150, 580, 110, { hz: 0.35, hzc: '#c8a68c', flip: true }]],
      wat: 590, post: [['rao_coc', 300, 790, 120, {}], ['rao_coc', 620, 800, 120, {}], ['rao_coc', 980, 800, 120, {}], ['rao_coc', 1300, 790, 120, {}], ['nt_thapcanh', 820, 830, 280, {}], ['bd_co1', 1080, 830, 170, {}]],
      fg: [['tre5', 70, 930, 440, { dk: 0.75 }]], birds: 4 },
    langchau: { sky: MIST, sun: [820, 230, 60, '#fffbe8'], hz: '#d6dad2', rid: [{ y: 560, amp: 220, style: 'karst', col: '#8b9b9c', haze: '#d6dad2', n: 18, wk: 1.2 }],
      kst: { y: 650, n: 6, h: [260, 420], hz: 0.25, seed: 21, sides: true },
      fx: g => { for (let k = 0; k < 7; k++) { g.fillStyle = k % 2 ? '#a7a85a' : '#8e9a4e'; g.beginPath(); g.ellipse(1180, 740 - k * 16, 300 - k * 34, 40, 0, Math.PI, 0); g.fill(); } },
      it: [['hl_cong', 800, 690, 220, {}], ['nt_thapcanh', 620, 690, 170, { hz: 0.1 }], ['nt_thapcanh', 990, 690, 170, { hz: 0.1, flip: true }]],
      fg: [['hl_nui1', 70, 960, 700, { dk: 0.6 }], ['hl_nui2', 1530, 960, 620, { dk: 0.6 }]], birds: 4, mistY: [610, 690] },
  };
  const DEF = S.vanlang;

  // ---------------- vẽ một bức ----------------
  const CACHE = {};
  // bản 301: tranh màn tải do chủ dự án gửi (11/11) — assets/canh/tai/<mã>.webp (1280×720), phủ kín màn; bản đồ chưa có ảnh vẫn vẽ bằng code như cũ
  // bản 302: sửa "nền đen, % không chạy" —
  //  · ảnh thật phải xếp hàng tải cùng tài nguyên bản đồ nên về muộn → hiện NGAY bản mờ 16×9 nhúng sẵn (THUMB), ảnh thật về thì thay vào
  //  · ảnh của bản đồ lần trước / Văn Lang được tải sẵn từ lúc mở game; ảnh tải với mức ưu tiên cao
  //  · không giữ canvas 1600×900 cho từng ảnh (đỡ tốn bộ nhớ điện thoại): giữ tối đa 3 ảnh gần nhất
  const PHOTO = { vanlang: 1, coloa: 1, melinh: 1, datrach: 1, bachdang: 1, hoalu: 1, thanglong: 1, lamson: 1, hoian: 1, doban: 1, linhnam: 1, datvl: 1, dongdoai: 1, phongchau: 1, tanvien: 1, tamdao: 1, tiendu: 1, nhunguyet: 1, langchau: 1 };
  const THUMB = {"doban":"JSEVKh8RV0EkRTQQXEgtX0oeoIRpqY1zhnNwlWxYxqWdqI6MgnmAfnN5qIZ7n4B2NTAeNiURV0g8cVoth3dkiXtumIWGj3BgRC8ihU0kn3VgsZOJnoR/0KCG3KyKxpyFMCAPcVQ7fGVapoh9tpaGs4h5wZeDPy8iPCocdkkjj1Ytn3NV1qWEzpRs67WE4a+ARjAUPy8VYEQqcUYnoXBTvYNrsot/W0ExTjAcckQjrmYquIVfrYFgqWsz78GJ56+BSjoOOy8TWD0kfFAqbkAdnmxZlXNebEQiVjIbfkcfhFIk0ZRmfVg+fEwntnNGxpqFKiUPUUAjTDUbelIpeEYjfFk8W0wubkghTDQekFordEQeqnI+g1AzfUkmj1kwwpdtLCQSIxkLWTkUdEQcbEwsb1AlSDYeek0mbEggpWEmqmgwxYJEc1Avdk0mnmMymHFHVUMcX0ohZEgca0UYTjAOVDIVXDkbekUgYUIleVQshlsxj2AydlMuakYmXUUgUz0eIh8GNy8IOTATVT4dUDMUZT0XUS0TSDMZOyoRRTEdWDwjaEYoZ0UpQTEiKiAUKR4S","vanlang":"LiUaRDQab1lAgmlMgmlRl4RuY1cviol8dnljqK2ytbi+bXp9gJCeh5SjcW1qYWdkNycTgGdLnHRXnoBh17yg59TCycG2o6mvqbK9hpqrZnR2bnF0f3p6emZWSDcqdU5IYUk7jmVTjUUuwamW4cqxx7qzlZmVg4yLh5OVkpWYj5COk3lhp4JekHFSXEk8gkw4alhLmGdQonNSr6WYm5CHqKSdjpOIenxsdnNkeG9di3dae1Q0ZEUnc0ctSjglUUc8UEIpk39tg29ij4B1opaLhWxVi39ujX5igGpSjHJadmRGnndPcFlEcl5QcmVITEQuTUIvYVc9j3plh3NgpZiHj4Nyi3hkiHVbdFxBjWtHdFo7iWxFkXJMfmVFdl5BV0UqMiQYUDwucFVApYFejHZZeGhDgmg/qYlfvJlmiXA6XVMxZFA4WEk4TUA0U09DbmJQLSYPLyQYPCYVVzwegm1K0LGGzaZ3so9IbFc0cWBPhnVrc25nbFxJXlJAYlZLalpVIyMKLi8aQDMnVj4rOzIgUEYhl3hcmHhThWk+ZlIoRkwrd3RKenZpaWJOc2JJRUAh","bachdang":"ZzIgTiIQZDEZf0ozjVJBo1lDrGdVvoJ0tXNkxYqArnx7rnt3wIl7o3t9oYKFj3Z0PCkZgltEn2FNr2xd2J+HwYFpxHtb0n5W7qp+6aNx2Yph4ZRoz4lvvoNxhUYxmWJHQzYoUUpAg2tYyI5xy5Z72Z55865605xt7p9q9aRh+6xc9KBg6plm3pdolksjtoJjYE06U05Bc2VShHRigG9loot8oYp5b2JWvYtk7aNi/NCC+LNg+K5y15VtgD0aiHFliH94lYJ4nYN0rZeJjWNKimxYmIR1oox+rI15wph/4KBvrXdXto57mnZenoV2gmJUeGpcemZXi3BbkW5Yc0w2aU48q4NqooFqsIRpwodf6LBqsHdOn3FRnXZZjW1TekovTTkpXUUyblM+g2taimhUc1ZAeFU6eFc7soNew4ZY5a1qrHdNtIResoRYTjUeTzkkgmhPW0UvZE05YVBEb1dKZU07bVI9d1tFhmdQm25Mx5RfrnlKnG49QTAdVkQvUTkZa08qZUskblY7bVhFZU9AU0c/XExCWU1EaFNIiGRNh2NERTQlUz0pRzMjXkUeRDIH","linhnam":"RT8wLSkZHBgIHBUHVEYuaVcziHxhlI56kY+BjI+Hn6SgeYKAh5SbZG5tZnB0UlpZPTstIh0PKiAPfGVBp4tk58ehppaBiouJw7+9oaSfa3FtVF5fYmxvYmVmeX+FUFNSHx0NIhoMaFpJs52FvKiUyLahzbqom5uakZidd3x4dnp7e4CDRT84Ih8cPzgrLCshLiwdLiQTiYN3raSZq6SbkI+LopyWraagjJCSjY6PW1hVKyYiKiUiPjAnSDkqPTktHyIMLy0ZOjUoZ2Vdent4kZOVi4+RcXRuhoWAcW1mQzozLi0sam5wXUM8XEM4SkEwHB8RKCYVOjIfQTolbmlYeGhcfH9/cnV1bWtlSUI9VkA5TExLc2picllJY1RIU0otICIOLysXPzEZSDYZMisZV1BDcXJtaWdjg3ZrdmtjfW1nbGloaWNcS0Q5UUozNjYuIykeMDAeQDkgOC0QKCAOLiwcMC4fSkg/X1pQZ2JaeXFqYFtVV1NKSEdAQ0M+SktIEhYGJisWKCkLOzcXJyQPNC0TKSYSJiUZMS4gKSgiKyojNTMtNjUuSEZEWVlZVVZY","coloa":"RTsiSzkYblozf2pIg29QbFkreGMtpIlUxa6m2rus2r+z376t1bauz7GtxKuswayqTj0llINyk4Rstqeeo5eNwq2j0bSi1bSh5r6r8MCg+dGW/eqk+cya4Liiya2knpGNf3RUi1c5mIV2gn97lod4iH1nnYt0iGpSnXZZr5Jxu5ttzaR4tZZ/pZqRk4V8r6ioenFJo2QrkHNJjnVPiXZSd1k6eGpFmnhBnn5dlmhBlXNGonxPiWhGkHtXfGpQloViZ140Z14+bmMpZlw7XlRGeGNJb2BJcVw9imxNpnxRrIVblHRJh2pPnXpSj3U4kXpAbVctfFAtiGo4jGs/dmY6aF4mWFAye1InqHxHm2hEtIlXlXA7kW86dGdNk4FdinU4Wkgtl3VJl35Fing7dmQ9h3RLl4FFh3YzaV5Dal9RuJ5yoYdikXpQiHdMinpVmYZRNygTkWczeWk+i3hYeHFWgnRTenRbgW1KkH9qc2Q7eWYygGdJzKJlrItonH1TlHU3QT0Yd142gWM7a1wlbWJDfW0ziXtTiHtUkYd0b2JPYFJASUAnZ1UihW0tm29UemRJ","dongdoai":"VEIjWkQjc0Y0e0UigEknemldcl9Fc2FLgHdwZWBmdGVoemlqhnRyc2Rma1tfd2NlfVs1kWBKgEElk1Emi2dDfWpVZ2BkY1lXVVFVWlBUeV5akG1eoXVgp3tdkGdajG1ob0otjFlLi0xHnWJclXNsd2Vfj3l2lHFkjHhxgWtmhWddl2hU36Ng6a9ptn5Xvo1qcl5Ea1VEfnBlfW9mZVFJTzAjiVpCpmhJhHZzbGBYi25bsYZrxY1jq3xahmxen4iAY1E8RzEbaU0+bjUpbTkoQysebVVFh3drhHRnhnlskX1rnYNosJJ5j3hel4Nzf21TV0MrVD4oY0c0UzAiQzAjbkwvY0csd1ZAnHNWon1WpodYk3ZGk3ZJlXpLemJCgWRFTjIkYkEoVzwrOy8mMyUZZT8jUzwlYkgvV0MygGJBmHY/ooMroYIlrIoqooQip4kgUjoqSy0jRiseNyobUDklUTYgVD0ofl5Fkm5Hhmg3aVMkfmU1nXlAjnAnknQakXIUPSgfRCYfVT8yZEUtUzkic1M4gFxBjWZKak8sTj4bWkQXb1UsclMzel8+Yk0uWEQd","datrach":"UEotTUEfY1w2Z1codGQuhHVLoZV5kXs2uKNzwrarw7Ssy8HGw77GycHCw73FtbnINi4hVEUgfWxFiHhKl4VEw7atz7200rWZ0K9/9dKv+tu48MuvrZqGanNxfomRlJqiZFc/hX1WiHxVlpmEiIdng4qBkJOPl5OLuqyf2r6b1LaVpZuPlJeWf4eCZnh7f5SjV0UsalQ8ZUornaGTnqSaf4J0lo12nI5zraOCu66XrKeYnJ+VkpaOkJqUnqmre4mIWE0udmtAnoplloppm5yAm5hzmpBpqZpyqJllsp1imo9Po5dOoZdSmZNdmpRio5tzTTwcc1grj3VLh4Jge3tcfn9Yf31SlIxirJ13uKF4rJRpgXhVbmpJbGpPa2tDXWA1WT0eblAokmw6pYZcj3dVfGdLiXdceGZKsqSV17ie17aetaiimZiSpJuQlpOKnZOBemI0lHNDfGAwY04sZ1s8XFVEgXdpkYh5nZd6ioRhgXpMin1acHdOlY1yjYZ3f3heQUQUVlYffmpGcGU1dHM3bGw9dnZVfntwiIB3dHRwX2JUU1ZFe3RfYFw8WVUuSUoh","datvl":"XEsoRDccMiMKVz4WYkggfWM/fWNGm4Z7hHVpmoqLmYySj4eNn5SWaGttfoGIkpOcPTYYJRsHY0cYr4BL2ad8zqKOr4tlq4xvup+cuZ2bjYF+iYqNbXBuY2RkYGlpQ05JIRoGmHpMzq1089SZ+9id4bqM3bOVs5uRoZeYjYN2TFJObnFxZ2xtbXJpWl9PS009eWRGnIJcvKF82bSR2rSNvqqYtKiepZ6ZenlsaGlgaW1qiIuJj42HcHZwc2ZCQDwqcGI7pZR1no92kINrn4lcjoFltKeav7Cir6WchoR/i4yJh4h/fHBZeHhok3pWWVA7UkoXl4VXuqKC38Kk1LaVtaCGopeElpF/ta2kwLexqKCNnpFih3pRa2A8ZFczQUIjKScRTkUpZVcwt5pv3LWCv6eKuqyZu7GjyLurkYNqhnpdh3dZXFpQVlhCYV1IVVdKMSYUVz0lPTckalM1wJpZeWo2l4BUnI5xkYhziH50fXtwgXZXaF9AW1lBX1U8PEExIiUHODYOQzkZTz8qMioRhWpBkHRLXVQrcGhQYFpEREc+YV9bXFRERktEV0wyNjQi","hoalu":"ZHudUHWkaYevY4ezYom4U4O5VYW8WYi/Yo3CZo7BbJDBcJHDb5DFgZfElJ6/gpKzgpa1kaTClJ2rvL7JxMTOvsXTq73WkbLYm7narsDXxcfO0MrK2czN08bTsbXQmqS7h5SemKe3fomNm6Ogr8LVpbzSm7PHeYqSv8HB6t3Q+ua7/O/HmJaG1MvLqa20YW5mSE1FZWhTa3VwmJmNiJmgip2kipyjjpaWiZGNtbWys66iyMO6fYF7h5CQjJCNSEk1MjcxeHRlqameqayplJiNn52VeXNahGZJsZqDpaKStK+nuri0rq6tj5OSeXpxREQ1Q0c8bWdCgX9nn6GRhIh/mI5wjYh3p5eAlodzpZRykIdunZt/vLu2x8bGf3xiOzw0WFxRLzEjeXhmj5qWeoaBl5WLcXRplYJor5uDraaSu66ZzcKtnqOklJygZmdiUlNOPT82Skk5RkY4a3VmdoJ3eYyLbIKJa3R0doWHh5qhra6qxLqoc3tudIF6Sk4+SlBHPkNCQ0hGUVhQUGFiS2JrSGVzRmZ4P1tpSmd3T22BVW99XXF8TWNsUWt7PktNQ0xL","hoian":"RC8cNyQSSTEcWkJBX0dOSjguSzw2WkhOalVtdV+VdluIbFWFb1aGcFaHc1eFcleGLh8UX0EycFNFdFtnfmJ7immQgl9xmG6SiGWDi2aQk2iOlWOBoWZ/qGp/rG2BqW2FTTQuYklTeVlea1VfZFFPm3GInG+GsHeNuXiHwXmBw3d50Xpw3oJo3oJqz3pxxHV3ZkUxXD0rVDYkcUkzVEE0a0gyb0ozdEw7f2NrgV5VsXZkxoRz6qJq4ZBn44lwvHNoSSoRbj8Ye0QRZjkRZEMpUTQZh0wmgU8nbkcrbEo0glk7eVM/e1pSeV5ndV1obk5CVjUbXz0jYDwkeU0ucEwwXkEqbkgtZ0QoYD8mckopVD4waUo3cVBAgl1YdlVVUTs3OSYZRy4aRyoTZz0iYz4iWD4rSjYlUDgjUDcjVjorf1M/eU4/zYhQx3ZUoWhkbUxIOCcYJBoTMCEXNicdRTAgUzkjaj4kXj0odE44YEZMfFRfo2JSsWtSmF1WcExFYEQ9ZjwdNiceXTgZOyofNSsoTTk4SzY1RThFRztKRTlJSDlIXD9AZURGYUEzRDEgMSYQ","lamson":"YV05RDskYVg4gn5ofHZcbGc/lI5oqamazM7hy83ezMzc0M3Y1NHbxsbQkJWYtr3URkIraGNLWWBRVGRjg46PsrrGnaasw8jXwMLPlpaU3dC96dvJmZqUg4Z5aXN8Y3R0WEstdnlfipCSb3l8a3ZzdYWHkp+phpahhI2SmpiOx7aYlI53e394ho2MnZ2QXF82ZV07XVwuc3VLdHx4kZCKfYSAbXRmhX9voJWKvKSTqpV+f353oqCdkYJnc3FXZFw9YFsldm4xg4Bcf3ZofG1bloJolX9qgXFVinFVdGFRcF1KindgmIVplHxggnRYZFQ1XlkqZ2ZFbmJMbF0wdWI7hWhBg08ptptioGQ0lXtSgm1DgXFCeGJAblxAeWdAaWI0em08d3JNWlVHWVUqfnI8dmU8oIFOvZ1ciHM4cWcxV1UqSEska2ZEb2lYcmtbVk88OzMlZ1omj4I+g3M6l4RAxaFisJBVkHw2YVosX10scmlSVlRBXl5Zfnp3S0hBT0tGLisUOzMYTkYWWU48bFtAX1IZcmEjlXk7qYRRnn5Kg2tBeWtAenNbcW5pW2JeVFta","langchau":"X1EXaFUfUDARbU8mmIJonIhzxKx1nYRIppBKyb2J9unX6s683crCyby41NLbqrPBSDsgSyoWPR8JQywQa0gquaSZ4ci6zLiJ0buI+OnL/Oq4v6RpqZl0hYZ5nKKmoaepUEYhmXJIgVUnp5KC0MLAu7aypaGevLSvuayg5smh27ZqlH1Xi4R4rZ+RhoNQc2c3YlM1mHNIpoRcl5OJoKGatK6ej4x5nJV+rJ5zvKFio4dTtYxtiGBBe1tCeWdDgmA/Vkglq4JMtppYsaFivKdnsp9ZspNimoNMinVJinREnH5XnX9Zq4ZplnBhiXdadG9SXFEdtYpPmn06hXsviHVMi3pNamAuZ109f29Fw6R1ZFIyaF5FZmA9bmdCcGxLbWtGTUgcooE+s5VBqYhjsIR4toeDdGpSZmFEmYZb9tmmrItepI1ylH5miHtjhIJll4pzVU4cSj0VZ1Q5fGY4inoZenU3hXRPs4drs5hmxK1y38OA2K+Lnnxgf2hYgXNdemtRQUELQjwWUkMdSz0VRzoUdlswgG05hHY1c202jX1I0LB8vJ5yspeAjXxpc2tVc2xN","melinh":"PSwWbEscgWQ8Y0sdaVIqbFMgeV8aqYNQuZF9sYJixKue0LvOwJitwo2cs3WDq2Vwg1o7u5B6wqyfv62lrJ2Qo5J1pY1nrpBb4LqT6sOx0be006+txJWWvKOosJibqpycmWZNr2FOlWpRw6ijnol9nY6Fv6WN2Led+dqq5MONh3NdcXBrlIp5pY53s4B+nHBzi15HkVMrf1Y7jGVLp3BPw6uZunlQwZh4y6Z/sZR1ppyTopVsbGM0e2pKgWJIUzwuqHpmoWI7a1A7iGA8fV5Ej25PyZ6IpoxxppBxnYZwmolykYBZm3VXjFQtij8YoWdac1Q7mHhbsolYsopqsHhxu414pINdlXJJnoBWrJBospNpoINbk3lNoYJjg2lKeWM/Y0sze14+b1o9nn9bm31PtY5krI9mn4JYlXpLfGlBhXBGqo9kt5pyoIpjsZl+0JufZ2M1kmhTnWJWXk07b1s7ZF4qpIpXpY1LwZpsxqdunoFfqpJ/qYt6s5mLwYCFlV1bOzINeFIqelQpT0cmbGFEV1dCa1s7m4JgqYFdyKVoroBjr4J2lH1ffXFba1lDVkUm","nhunguyet":"ZFYwKBwNKRkIWDsSd2A/blg0ZVAnb1Upn39RhmYzd1wimHpOsJF4saCZxbS4wrK9Y1NAPCkZfFpFakEyfVY8qIpkt5Vxon1G3qyJ8LuR0aFjv5FYtItP2K2P5L6w1rexSSkfXzYemHZmlEQiuIBruJR0yaGIyKGR5bCE/NCN9r+A46qLyKOUtaGdvKShrJucOCwQbU4taFxIg2FLm5SSpZaVj4uOd3l8kIB0w5ZysYtyl4Z1hntqb2heZWFcZ2ZhOzAVXUYedlg1iWdFjXJTgm9ZtpiLsqGYpZODlYBshXRde3FfhnpuoIl8intvjXJiY046fl48W0EidVU3lmAyonI7knFWjXNfl3hg4Klu2KJenH1giHhmlX1mcmBNZlhKTDoieFg7fl02iWQlgF0ze1cueVcye11Ck3BW1p5g77FpyZV2qYdtln9oloJrf25iPjYba1M6fl9EcVgef10og2IshmU9iGU1elgypnlKvYtRuYxpq4lnrY5vro95oYx/OjUQOy8TSTsYSj8Wa1AaXkYkUDoUX0QmdlMlelYvbE41Zk0pZ1MWalYkdmQ7fW5N","phongchau":"bWY2t6Ntzb2Nz8GU3NfPxcS+jZyjqbnJvsrhusfgw7XJuKW4tKGyroGNh15qpnqPlItmxLWL6dew6de+zMCwp6WWkJ2mi5SQeIqMkqa3mau8m6m0oaSwpIuTeHR3Z15akoxunY59xJuAzsa4uranpKWZipaRk5yVipihjJ6liZeOi5eNeIVvgIt0l5h9Y18yeHBDiXZaqKWOrq2QvL2xvLyxt7ebqal+tbN4pJ9ZjoxWmpRzhHxakINee2dIcGk8c21Ce3RRZWE/gX5hoaWQjJBhjI5cqaNmtqxUo5dKlYJNqJZHqppFlYc1iHo1pYBgUFU4em9YdXJpWFVDj417mJuRiItzjIdprqJtsqFOqpk9uag2saIroZcxmolKpXljSk81TEs9g4yYW2JiXVxSentzubeyl5B2n5Jbk4hDmYpEjn9AqpZihHBHlnhKi2BKYV5MaWhafIeEdH98iYh6ybymjIdoa2JKb2tTk4lDoYdQvZ91pYxWal48bGRSUlEwW2I/hXZjeoJlg4yCtrKysKmaamFWVlBJSkUvSkUpW1MsiG1Xon9qhWtPYVY9RkQp","tamdao":"SisWUEIkRTwdQjUQg3dHZl4bpJxWjotTb2wzjog/hH80npxdvbBwzr2Rk5Friot1YikOQy8Oa1Qlb1Qsomc5tpJTraGOw8bCpqR0sqx6o6J1kY5Npp6EhYJrk5aMfoFlRDALblcej4Yki1EjrVgqimRBclM2jHZiqqmRoJ9znZ19o6WSc3dobG9oi5SjdHhVRTUcdFcpnG9CoHZJg2U7gXRCf2RJoH5NiI9JlJBagGpLhHlkfIN4hI2TgYqReX1LRTwUZFArbVQnkWROl4BccmMzfHBAhXZRd3BCk4VSlYpzj4d5fnZmjomJg3xmXmc/U0o0b108blguhWU9qotTm4dRm4tkjXpNjoJVbm09amg9bWteaGhimJyeYVxKRkcvUUYua1hBhmpEZlItnHxSrZBti3VNV04ib2w5dmxbcWpYYF9VnJyihY+cWlpRY2NAWFohe2xGYk4qY1AsZU4qjGpKm4BkhnFWc2c0cGA4kINsraGkh4uKc3l7kaKseod7UkEeVlEfa2QfZVY0YlA3dV86lnRPtpN0lXhndWBQdWY3bWkuh4RLb2JHgHRflJJm","tanvien":"cFs0d1c5a0cta1QthW08o4lmm4VVsKSJgnpPlJqQztDjmqGktL/Wp6+9pbLMvcXgVEAsW0MiimM7pW1RzpuG88625c+m7NjJvLm30M/ZoqWbh5GNcn+Ca4CHdYiSeI+lQzQakXNLtXpJ28Si38Kk9d+16dGqsKaZrrCwj5mYh5CGg4xygoqAXHNxbn96eIRYWlJIkHpXgmRYl5KQo5qUuKSIvbCiop2MfYN7j52giZODn6iflZ+VlaGieYRUcHo9XVFAb1c6akQxZkgvo4Zjkng/lZRquLSYtriwoaqkm6Whj52LhpF+bHxre4R3fIFRVko2aFU5bVU7knFYjXFJmINejoNebntchIxcjo1dmJp5cXpIjZF1o5uBiHBIcmY9T0YiVUUyWEsnjWM+fGBHYFIzgXBPnZVsgXlTcmtNk4hrdXFPjpCChYJtY19GdXBJTE0RZVspRkAdVkouSkAqi3FIln9Xl39LcWI0fm1QlItpi4l+pqOfqJ+PeXRte3JZPkcYQkcaQEEOLCwQPTIgS0IgaFsfiWtKfmhQhG1KdmQ5gGk7YVM2jYR0hHxyfoN8","tiendu":"PS0TUzsaU0QsTTMRUT4QaFYSVkcPa1sSo4xDhXYsenAa2Mua2c3AysK+yMDBpZ1qUDsVYEQjXjoRVDEOcVAwk3pSmoRQp4VM27FT8demy7eQ1Me0rqSIdHVka3ZrfIJxVjsRaD8ddzwKSiUFUysISysOl21F1aBsvZ5sxaNx0rumuayekZCAoZ6SkIt2fHFhXkUiZjUZblclYDQMeUkaf1Q0kmMzpo1BfGg7gGw8oYhPrZRnmohvnIttd103hnY2ZE4lclUsf2dGdk0qjmUjnHA9sHdSnYBPpZFZgm5He21KX1Y0hIBvmItnY0gpXE4xS0EZfmM0hmlJh2xTl3ZTe2E6b1MlVT4djHhHnItKgW9NhHdWh35qY1xOfnhvdWNIV0ofcFkcpXpeuHJvs31wfGVLbVY2YEsxfGM7V0MrZVM6hXVGtaZmqZdnp5qHjXxiXU08UkIiZ1IwcVIhkGQ6wp56yKiMwaN/YVA4WUg1VEYtX1UnkoY7dXdDhYJKfXoXQC4TUTscVUAndVsdZlAkeFY5oHpfoYJlyamPpohwro9wlHxggm5MWkskWVcpYWI0","thanglong":"dklDVzgemFpMwoZ9w4V+05+mt5J5q6GLusHLvcvntcXkucPWwMfZj6O5Y4OYeZSwZkgnx5SC36uZ997F+N/B2bu0ybu9wrvAsbO6pKamlJyenJSHrI1tl4drmp6gop6clYBRzLWYz6+O27yU2bWTwauLs56JsJ6TnmtCml4wjmtNupd1o4d3qI5fiH9Np4x6yrGGxquGl3JPnYVetZd6sI52qoJVoXNIoGczlmE0jF04kndgw4JerpVwh2lMdVhGootznXpalHpgjHlenIBhm3xcq4JXqYFYpHZPwopWo31Zl3hZXFNGfmdOlnVWblxKt5h5r3ExsKB6jYVAn4pjqIJfuIlgl3RSlW9Mu4hbiWA/r4toWVNGal1IiHJfkXFQnHpSp3VYnZBsk31RlX9hmHlfpV4ysZB2sZB0tZNqc2ZXgG5VhnZfeW9binpoqm8dno1dspJnqIZmiG9XhWVTv52AmnZYuZZ8rpV9bGFVQUE5Yl1LdW5Ue3JAfG5cq3g0RzsobE80im9bza+ZvZN9tpF/yqVym3pRgWpYUklAZ2pVfXlhhI59i4Iyh3YymnRU"};   // 16×9 điểm ảnh RGB (base64)
  const PH = {}, PHQ = [];
  function photo(id) {   // → Promise<Image | null>
    if (PH[id]) return PH[id];
    PHQ.push(id); while (PHQ.length > 3) { const o = PHQ.shift(); if (o !== id) delete PH[o]; }
    return PH[id] = new Promise(res => { const im = new Image(); try { im.fetchPriority = 'high'; im.decoding = 'async'; } catch (e) { }
      im.onload = () => res(im); im.onerror = () => { delete PH[id]; res(null); }; im.src = BASE() + 'canh/tai/' + id + '.webp'; });
  }
  function thumb(id) {   // bản mờ có ngay, không cần tải
    const b = THUMB[id]; if (!b) return null;
    try { const s = atob(b), c = document.createElement('canvas'); c.width = 16; c.height = 9; const g = c.getContext('2d'), d = g.createImageData(16, 9);
      for (let i = 0; i < 144; i++) { d.data[i * 4] = s.charCodeAt(i * 3); d.data[i * 4 + 1] = s.charCodeAt(i * 3 + 1); d.data[i * 4 + 2] = s.charCodeAt(i * 3 + 2); d.data[i * 4 + 3] = 255; }
      g.putImageData(d, 0, 0);
      const m = document.createElement('canvas'); m.width = 96; m.height = 54; const q = m.getContext('2d'); q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; q.drawImage(c, 0, 0, 96, 54); return m;
    } catch (e) { return null; }
  }
  async function paint(id) {   // → canvas 1600×900 (tranh vẽ bằng code) hoặc Image (ảnh có sẵn)
    if (CACHE[id]) return CACHE[id];
    if (PHOTO[id]) { const im = await photo(id); if (im) return im; }
    const P = S[id] || DEF, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    const keys = [...(P.it || []), ...(P.post || []), ...(P.fg || [])].map(i => i[0]).concat(P.kst ? ['hl_nui0', 'hl_nui1', 'hl_nui2', 'hl_nui3', 'hl_nui4', 'hl_nui5', 'hl_nui6', 'hl_nui7'] : []);
    const SP = {}; await Promise.race([Promise.all([...new Set(keys)].map(k => sprite(k).then(s => { SP[k] = s; }))), new Promise(r => setTimeout(r, 4000))]);
    // trời
    const [s0, s1, s2] = P.sky, hzY = P.wat || 640, gr = g.createLinearGradient(0, 0, 0, hzY);
    gr.addColorStop(0, s0); gr.addColorStop(0.55, s1); gr.addColorStop(1, s2); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    if (P.sun) { const [x, y, r, col] = P.sun; const q = g.createRadialGradient(x, y, 0, x, y, r * 7); q.addColorStop(0, rgba(col, 1)); q.addColorStop(0.08, rgba(col, 0.95)); q.addColorStop(0.25, rgba(col, 0.35)); q.addColorStop(1, rgba(col, 0)); g.fillStyle = q; g.fillRect(0, 0, W, H);
      g.save(); g.globalCompositeOperation = 'lighter'; const R = rnd(5); for (let i = 0; i < 10; i++) { const a = Math.PI * (0.1 + 0.8 * R()), l = 1500, wd = 0.02 + R() * 0.05, q2 = g.createLinearGradient(x, y, x + Math.cos(a) * l, y + Math.sin(a) * l); q2.addColorStop(0, rgba(col, 0.035)); q2.addColorStop(1, rgba(col, 0)); g.fillStyle = q2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a - wd) * l, y + Math.sin(a - wd) * l); g.lineTo(x + Math.cos(a + wd) * l, y + Math.sin(a + wd) * l); g.fill(); } g.restore(); }
    if (P.cl) clouds(g, P.cl, 31);
    // núi
    (P.rid || []).forEach((L, i) => { if (P.sun && L.sunX == null) L.sunX = P.sun[0]; ridge(g, L, 101 + i * 17); if (i < (P.rid.length - 1)) mist(g, L.y - 10, 40, 0.22, P.hz); });
    if (P.kst) {   // núi đá vôi (ảnh), xa → gần
      const K = P.kst, R = rnd(K.seed || 1), NUI = ['hl_nui0', 'hl_nui1', 'hl_nui2', 'hl_nui3', 'hl_nui4', 'hl_nui5', 'hl_nui6', 'hl_nui7'];
      for (let i = 0; i < K.n; i++) { let x = (i + 0.5) / K.n * W + (R() - 0.5) * 120; if (K.sides && x > 560 && x < 1040) x = x < 800 ? 420 - R() * 180 : 1180 + R() * 180;
        blit(g, SP[NUI[(R() * 8) | 0]], x, K.y + R() * 30, K.h[0] + R() * (K.h[1] - K.h[0]), { hz: K.hz + R() * 0.15, hzc: K.hzc || P.hz, flip: R() < 0.5 }); }
      mist(g, K.y - 30, 50, 0.25, P.hz);
    }
    if (P.fx) P.fx(g);
    const items = (P.it || []).slice().sort((a, b) => a[2] - b[2]);
    for (const [k, x, y, h, o] of items) blit(g, SP[k], x, y, h, Object.assign({ hzc: P.hz }, o));
    for (const y of (P.mistY || [])) mist(g, y, 30, 0.2, P.hz);
    // mặt nước: bóng phản chiếu + màu nước + gợn sáng
    if (P.wat) {
      const wy = P.wat, hh = H - wy, src = g.getImageData(0, Math.max(0, wy - hh), W, Math.min(hh, wy)), tmp = document.createElement('canvas'); tmp.width = W; tmp.height = src.height; tmp.getContext('2d').putImageData(src, 0, 0);
      g.save(); g.translate(0, wy * 2); g.scale(1, -1); g.globalAlpha = 0.55; g.drawImage(tmp, 0, wy - src.height); g.restore(); g.globalAlpha = 1;
      const wg = g.createLinearGradient(0, wy, 0, H); wg.addColorStop(0, rgba(P.sky[2], 0.28)); wg.addColorStop(0.35, rgba(mixHex(P.sky[1], '#2a4650', 0.45), 0.42)); wg.addColorStop(1, rgba('#16262c', 0.7)); g.fillStyle = wg; g.fillRect(0, wy, W, hh);
      const R = rnd(77); g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 420; i++) { const y = wy + Math.pow(R(), 1.6) * hh, x = R() * W, l = 6 + (y - wy) / hh * 60 * R(), near = P.sun && Math.abs(x - P.sun[0]) < 120 + (y - wy) * 0.5;
        g.fillStyle = near ? rgba(P.sun[3], 0.5) : 'rgba(255,255,255,.12)'; g.fillRect(x, y, l, 1 + (y - wy) / hh * 1.5); }
      g.globalCompositeOperation = 'source-over';
      const sh = g.createLinearGradient(0, wy - 4, 0, wy + 10); sh.addColorStop(0, rgba(P.hz, 0)); sh.addColorStop(0.5, rgba(P.hz, 0.6)); sh.addColorStop(1, rgba(P.hz, 0)); g.fillStyle = sh; g.fillRect(0, wy - 4, W, 14);
    }
    for (const [k, x, y, h, o] of (P.post || []).slice().sort((a, b) => a[2] - b[2])) blit(g, SP[k], x, y, h, Object.assign({ hzc: P.hz }, o));
    if (P.fxPost) P.fxPost(g);
    for (const [k, x, y, h, o] of (P.fg || [])) blit(g, SP[k], x, y, h, o);
    // chỉnh màu: tối viền, ấm nhẹ
    const vg = g.createRadialGradient(W / 2, H * 0.45, H * 0.35, W / 2, H * 0.5, H * 1.05); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(8,6,4,.55)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
    const bt = g.createLinearGradient(0, H * 0.72, 0, H); bt.addColorStop(0, 'rgba(10,8,6,0)'); bt.addColorStop(1, 'rgba(10,8,6,.55)'); g.fillStyle = bt; g.fillRect(0, H * 0.72, W, H * 0.28);
    return CACHE[id] = c;
  }
  function mixHex(a, b, t) { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); }

  // ---------------- mẹo ----------------
  const TIPS = [
    'Phu Trạm Đường Bộ đứng cạnh chỗ xuất hiện ở mỗi bản đồ, đưa người tới vùng luyện cấp hợp với cấp của mình.',
    'Quái chỉ ở ngoài làng, ngoài thành. Trong nội ô yên bình, cứ thong thả trò chuyện, mua bán.',
    'Đứng gần vật nhiệm vụ, bấm nút biểu tượng bên cạnh nhân vật hoặc phím G để làm việc nhiệm vụ.',
    'Phím R để cưỡi thú, đường xa đi nhanh hơn nhiều.',
    'Thước phim cốt truyện bỏ qua được bằng nút "Bỏ qua ›" hoặc phím Esc.',
    'Mỗi vùng luyện cấp có hai con tinh anh mang chiêu riêng, hạ xong một lúc chúng lại xuất hiện.',
    'Phần thưởng nhiều món được gộp lại thành một lần nhận.',
    'Thần Cơ dùng nỏ và ám khí, đánh từ xa; giữ khoảng cách thì ít bị đánh trả.',
    'Trúc Lâm và Bách Thảo hồi máu, hỗ trợ đồng đội; đi cùng nhau thì vượt ải dễ hơn.',
  ];
  const LORE = {
    vanlang: 'Thời các vua Hùng, nước Văn Lang đóng đô ở Phong Châu. Trống đồng là báu vật của người Lạc Việt.',
    coloa: 'Thành Cổ Loa có ba vòng thành đất xoáy như vỏ ốc. Truyền thuyết kể thần Kim Quy giúp An Dương Vương xây thành.',
    melinh: 'Mùa xuân năm 40, Hai Bà Trưng phất cờ ở Mê Linh, sáu mươi lăm thành hưởng ứng.',
    datrach: 'Đầm Dạ Trạch lau sậy mênh mông. Dạ Trạch Vương dựa vào đầm lầy, ngày ẩn đêm ra đánh giặc.',
    bachdang: 'Năm 938, Ngô Vương cho cắm cọc gỗ đầu bịt sắt dưới lòng sông Bạch Đằng, đợi nước triều rút mà phá thuyền giặc.',
    hoalu: 'Kinh đô Hoa Lư dựa vào núi đá vôi hiểm trở. Đinh Tiên Hoàng dẹp loạn mười hai sứ quân, dựng nước Đại Cồ Việt.',
    thanglong: 'Năm 1010, Lý Thái Tổ dời đô từ Hoa Lư ra thành Đại La, đặt tên là Thăng Long.',
    vankiep: 'Vạn Kiếp là nơi sáu dòng sông gặp nhau, đại bản doanh của Hưng Đạo Vương trong kháng chiến chống giặc ngoại xâm.',
    lamson: 'Nghĩa quân Lam Sơn mười năm nếm mật nằm gai; ải Chi Lăng hẹp, núi đá kẹp hai bên, giặc vào như vào túi.',
    hoian: 'Thế kỷ 17, thuyền buôn nhiều nước cập bến Hội An. Chùa Cầu bắc qua con lạch nhỏ giữa phố.',
    doban: 'Quanh thành Đồ Bàn còn những tháp Chăm gạch đỏ, dựng không cần vữa mà trăm năm không đổ.',
    linhnam: 'Lĩnh Nam chích quái chép chuyện Lạc Long Quân và Âu Cơ: trăm trứng nở trăm con, năm mươi xuống biển, năm mươi lên non.',
    datvl: 'Sơn Tinh dâng núi cao bao nhiêu thì Thủy Tinh dâng nước cao bấy nhiêu; năm nào nước cũng thua núi.',
    vuotai: 'Ải Trống Đồng chỉ mở cho người đủ gan dạ. Đi theo nhóm, giữ thuốc trong túi.',
    truongthi: 'Trường thi Hương ba năm mở một lần; sĩ tử lều chõng đi thi, đỗ thì được ghi tên trên bảng vàng.',
    dongdoai: 'Bãi Hội Đông Đoài là nơi các phe so tài; cờ phe nào cắm được giữa bãi thì phe ấy thắng.',
  };
  function tipFor(id) {
    const V = HK.VUNGLUYEN && HK.VUNGLUYEN.V && HK.VUNGLUYEN.V[id];
    const L = (V && V.desc) || LORE[id];
    if (L && Math.random() < 0.6) return L;
    return TIPS[(Math.random() * TIPS.length) | 0];
  }

  // ---------------- giao diện ----------------
  const CSS = `
#mtai{position:fixed;inset:0;z-index:0;overflow:hidden;background:#0b0907;pointer-events:none;font-family:var(--f-body)}
#loadScr.mtOn>*:not(#mtai){visibility:hidden!important}
#mtai canvas{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
#mtai .pic{opacity:0;transition:opacity .8s;transform-origin:52% 48%;animation:mtKB 26s ease-out forwards}
#mtai .pic.on{opacity:1}
@keyframes mtKB{from{transform:scale(1.0)}to{transform:scale(1.07)}}
#mtai .ttl{position:absolute;left:50%;top:max(4vh,22px);transform:translateX(-50%);text-align:center;width:min(94vw,1100px)}
#mtai .ttl b{display:block;font:italic 800 clamp(40px,7.4vw,104px)/1 var(--f-disp);color:#fffaf0;letter-spacing:.01em;
  text-shadow:0 2px 0 #3a2a1c,0 0 2px #1a120c,0 6px 18px rgba(0,0,0,.55),0 0 34px rgba(255,236,200,.35)}
#mtai .ttl span{display:inline-block;margin-top:clamp(6px,1.4vh,14px);font:700 clamp(14px,1.7vw,22px)/1.3 var(--f-disp);color:#fff3dc;letter-spacing:.03em;
  text-shadow:0 1px 0 #2a1a10,0 0 6px #000,0 0 14px rgba(0,0,0,.6)}
#mtai .ttl span i{font-style:normal;color:#ffd99a}
#mtai .tip{position:absolute;left:50%;bottom:calc(max(3.5vh,18px) + 58px);transform:translateX(-50%);width:min(88vw,980px);box-sizing:border-box;
  padding:clamp(10px,1.6vh,18px) clamp(18px,3vw,46px);text-align:center;color:#3b2a1a;font-size:clamp(13px,1.35vw,18px);line-height:1.45;
  background:linear-gradient(180deg,rgba(244,236,218,.96),rgba(229,217,192,.96));border:2px solid #b49a6c;border-radius:3px;
  box-shadow:0 0 0 4px rgba(244,236,218,.35),inset 0 0 0 5px rgba(244,236,218,.9),inset 0 0 0 6px #b49a6c,0 10px 30px rgba(0,0,0,.45)}
#mtai .tip::before,#mtai .tip::after{content:'';position:absolute;width:14px;height:14px;border:2px solid #9a7e52;top:6px}
#mtai .tip::before{left:6px;border-right:0;border-bottom:0}#mtai .tip::after{right:6px;border-left:0;border-bottom:0}
#mtai .tip em{font-style:normal;color:#b0302a;font-weight:700;margin-right:.6em;font-family:var(--f-disp)}
#mtai .bar{position:absolute;left:50%;bottom:max(3.5vh,18px);transform:translateX(-50%);width:min(88vw,980px)}
#mtai .row{display:flex;align-items:center;gap:10px;color:#f4ead8;font-size:clamp(13px,1.3vw,17px);text-shadow:0 1px 3px #000;margin-bottom:8px}
#mtai .row canvas{position:static;width:28px;height:28px;animation:mtSpin 6s linear infinite;border-radius:50%;box-shadow:0 0 10px rgba(255,190,90,.45)}
@keyframes mtSpin{to{transform:rotate(360deg)}}
#mtai .row .pc{margin-left:auto;color:#ffcf7a;font-weight:700}
#mtai .trk{position:relative;height:10px;border-radius:2px;background:rgba(20,14,8,.75);border:1px solid #b08a4a;box-shadow:inset 0 1px 3px rgba(0,0,0,.6)}
#mtai .fil{position:absolute;left:0;top:0;bottom:0;width:0;background:linear-gradient(180deg,#ffe1a0,#e2a54a 55%,#b9772c);box-shadow:0 0 10px rgba(255,190,90,.6);transition:width .35s ease-out}
#mtai .fil::after{content:'';position:absolute;right:-12px;top:50%;width:26px;height:26px;margin-top:-13px;border-radius:50%;background:radial-gradient(circle,rgba(255,240,200,.95),rgba(255,200,110,.35) 45%,rgba(255,200,110,0) 70%)}
@media (max-aspect-ratio:1/1){#mtai .ttl{top:6vh}#mtai .tip{bottom:calc(max(4vh,18px) + 62px)}}
`;
  let root = null, picEl = null, fxEl = null, curId = null, pct = 0, shownPct = 0, anim = 0;
  function ui() {
    if (root) return root; const scr = $('loadScr'); if (!scr) return null;
    const st = document.createElement('style'); st.id = 'mtaiCss'; st.textContent = CSS; document.head.appendChild(st);
    root = document.createElement('div'); root.id = 'mtai';
    root.innerHTML = '<canvas class="pic" width="1600" height="900"></canvas><canvas class="fx" width="800" height="450"></canvas>' +
      '<div class="tip"><em>Mẹo</em><span></span></div>' +   // bản 302: bỏ tên game + dòng chương / tên bản đồ (chủ dự án 11/11)
      '<div class="bar"><div class="row"><canvas width="64" height="64"></canvas><span class="tx"></span><span class="pc">0%</span></div><div class="trk"><div class="fil"></div></div></div>';
    scr.insertBefore(root, scr.firstChild); scr.classList.add('mtOn');
    picEl = root.querySelector('.pic'); fxEl = root.querySelector('.fx');
    const dc = root.querySelector('.row canvas'), dg = dc.getContext('2d');
    if (HK.drawDrum) HK.drawDrum(dg, 64, 'rgba(255,214,140,.95)', ['#8a4a1a', '#3a1a0a']); else { dg.fillStyle = '#c98a3a'; dg.beginPath(); dg.arc(32, 32, 30, 0, 7); dg.fill(); }
    return root;
  }
  const mapByText = t => { if (!t || !HK.MAPS) return null; let best = null; for (const id in HK.MAPS) { const n = HK.MAPS[id].name; if (n && t.indexOf(n) >= 0 && (!best || n.length > HK.MAPS[best].name.length)) best = id; } return best; };
  function setMap(id) {
    if (!id || id === curId || !ui()) return; curId = id; try { localStorage.setItem('hk.mtLast', id); } catch (e) { }
    root.querySelector('.tip span').textContent = tipFor(id);
    const put = c => { const g = picEl.getContext('2d'), cw = c.naturalWidth || c.width, ch = c.naturalHeight || c.height, k = Math.max(W / cw, H / ch);
      g.imageSmoothingEnabled = true; try { g.imageSmoothingQuality = 'high'; } catch (e) { } g.drawImage(c, (W - cw * k) / 2, (H - ch * k) / 2, cw * k, ch * k); picEl.classList.add('on'); };
    const kb = () => { picEl.style.animation = 'none'; void picEl.offsetWidth; picEl.style.animation = ''; };
    picEl.classList.remove('on');
    const th = PHOTO[id] ? thumb(id) : null; if (th) { try { put(th); kb(); } catch (e) { } }
    paint(id).then(c => { if (curId !== id) return; put(c); if (!th) kb(); }).catch(e => console.warn('màn tải', e));
  }
  // lớp động: sương trôi + chim bay (vẽ ở nửa độ phân giải)
  const BIRD = [];
  function fxTick(t) {
    if (!root || !$('loadScr') || $('loadScr').hidden) { anim = 0; return; }
    anim = requestAnimationFrame(fxTick);
    const g = fxEl.getContext('2d'), w = 800, h = 450, P = S[curId] || DEF; g.clearRect(0, 0, w, h);
    // phần trăm chạy mượt (bản 302: đặt lên trước — bản 301 thoát sớm ở dòng dưới nên thanh % đứng im ở 0)
    shownPct += (pct - shownPct) * 0.08; root.querySelector('.fil').style.width = shownPct.toFixed(1) + '%'; root.querySelector('.pc').textContent = Math.round(shownPct) + '%';
    if (PHOTO[curId]) return;   // tranh vẽ tay đã có sương, chim: không phủ thêm lớp động
    const k = t * 0.00002;
    for (let i = 0; i < 6; i++) { const x = ((i * 190 + k * 900 * (1 + i * 0.2)) % (w + 400)) - 200, y = (P.wat || 640) / 2 - 30 + Math.sin(i * 1.7) * 26, r = 120 + i * 18, q = g.createRadialGradient(x, y, 0, x, y, r);
      q.addColorStop(0, rgba(P.hz || '#e0e0e0', 0.09)); q.addColorStop(1, rgba(P.hz || '#e0e0e0', 0)); g.fillStyle = q; g.beginPath(); g.ellipse(x, y, r * 2, r * 0.42, 0, 0, 7); g.fill(); }
    const nb = P.birds || 0; while (BIRD.length < nb) BIRD.push({ x: Math.random() * w, y: 60 + Math.random() * 140, v: 0.012 + Math.random() * 0.018, p: Math.random() * 6, s: 0.6 + Math.random() * 0.7 });
    g.strokeStyle = 'rgba(40,30,30,.7)'; g.lineWidth = 1.3;
    for (let i = 0; i < nb; i++) { const b = BIRD[i]; b.x += b.v * 16; if (b.x > w + 20) { b.x = -20; b.y = 60 + Math.random() * 140; } const f = Math.sin(t * 0.008 + b.p) * 4 * b.s, s = 7 * b.s;
      g.beginPath(); g.moveTo(b.x - s, b.y - f); g.quadraticCurveTo(b.x - s * 0.4, b.y - s * 0.3, b.x, b.y); g.quadraticCurveTo(b.x + s * 0.4, b.y - s * 0.3, b.x + s, b.y - f); g.stroke(); }
  }
  function sync() {
    const T = $('loadT'), I = $('loadI'), scr = $('loadScr'); if (!T || !I || !scr || !ui()) return;
    const tx = T.textContent || ''; root.querySelector('.tx').textContent = tx.replace(/…$/, '') + '…' + (/tải tài nguyên/.test(tx) ? ' (mô hình, cảnh vật)' : /dựng/i.test(tx) ? ' (địa hình)' : '');
    const w = parseFloat(I.style.width) || 0; if (w < pct - 30) shownPct = w; pct = w;
    let id = mapByText(tx); if (!id) { try { id = localStorage.getItem('hk.mtLast'); } catch (e) { } }
    setMap(id && (S[id] || (HK.MAPS && HK.MAPS[id])) ? id : 'vanlang');
    if (!scr.hidden && !anim) anim = requestAnimationFrame(fxTick);
  }
  function hook(n) {
    const T = $('loadT'), I = $('loadI'), scr = $('loadScr'); if (!T || !I || !scr) { if (n < 100) setTimeout(() => hook(n + 1), 100); return; }
    const mo = new MutationObserver(sync);
    mo.observe(T, { childList: true, characterData: true, subtree: true }); mo.observe(I, { attributes: true, attributeFilter: ['style'] }); mo.observe(scr, { attributes: true, attributeFilter: ['hidden'] });
    sync();
    // tải sẵn tranh sẽ dùng (bản đồ lần trước, không có thì Văn Lang) — chờ trang nạp xong để không làm chậm lúc mở game
    const pre = () => setTimeout(() => { try { const l = localStorage.getItem('hk.mtLast'); photo(PHOTO[l] ? l : 'vanlang'); } catch (e) { } }, 1500);
    if (document.readyState === 'complete') pre(); else addEventListener('load', pre);
  }
  HK.MANTAI = { paint, S, show: id => { curId = null; setMap(id); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => hook(0)); else hook(0);
})(window.HK);
/* =====================================================================
   Cổng tải sau đăng nhập (11/11): đăng nhập xong (hoặc tự vào lại bằng phiên cũ) thì che màn chọn / tạo nhân vật
   bằng màn tải "Đang tải thông tin nhân vật…" cho tới khi ảnh nền + khung giao diện của màn đó, mô hình nhân vật
   (áo, ảnh màu) và vũ khí mẫu riêng (vu_khi.js) đã tải xong — không còn chớp nền cũ / vũ khí cũ.
   Chờ tối đa 15 giây; món nào kẹt quá 7 giây thì bỏ qua. Không sửa game.js / phim_tao_nv.js.
   Tắt: localStorage 'hk.congTai' = '0'. Xem trạng thái: HK.CONGTAI.state().
   ===================================================================== */
(function (HK) {
  'use strict';
  if (!HK || HK._congTai) return; HK._congTai = true;
  try { if (localStorage.getItem('hk.congTai') === '0') return; } catch (e) { }
  const $ = id => document.getElementById(id), now = () => performance.now();
  const vis = id => { const e = $(id); return !!e && !e.hidden; };
  const started = () => !!(HK.game && HK.game.started);
  const MAX = 15000, STUCK = 7000, MIN = 700, CALM = 350;
  const GT = { on: false, t0: 0, okT: 0, pend: 0, acts: new Set(), seen: new WeakMap(), m0: null, k0: null, prev: 'load', z: '', pe: '', last: null };

  // ---- đếm mô hình đang dựng (VL.actor) và đồ đang mặc (NH.dress) ----
  function wrap(get, set, tag, n) {
    const f = get(); if (!f) { if (n < 200) setTimeout(() => wrap(get, set, tag, n + 1), 50); return; }
    if (f._ct) return;
    const g = function () {
      const p = f.apply(this, arguments); if (started()) return p;
      GT.pend++;
      Promise.resolve(p).then(a => { if (tag === 'actor' && a && a.root && !started()) GT.acts.add(a); }, () => 0).then(() => { GT.pend = Math.max(0, GT.pend - 1); });
      return p;
    };
    g._ct = true; set(g);
  }
  wrap(() => HK.VL && HK.VL.actor, v => { HK.VL.actor = v; }, 'actor', 0);
  wrap(() => HK.NH && HK.NH.dress, v => { HK.NH.dress = v; }, 'dress', 0);

  // ---- kiểm từng phần ----
  const IMG = {};
  function img(u) {
    let i = IMG[u]; if (!i) { i = IMG[u] = new Image(); i.onerror = () => { i._bad = true; }; i.src = u; }
    return !!i._bad || (i.complete && i.naturalWidth > 0);
  }
  function bgOk() {
    const T = HK.TNV || {};
    try { if (T.loadBg) T.loadBg(); if (T.loadTb) T.loadTb(); } catch (e) { }   // nạp sẵn cả hai nền (chọn + tạo) để chuyển qua lại không chớp
    const a = img('assets/canh/chon_nv_ui.webp'), b = img('assets/canh/tao_nv_ui.webp');
    if (vis('selScr')) return a && (!T.bgSt || T.bgSt() >= 2) && (!HK.BETRE || HK.BETRE.ok());
    if (vis('crScr')) return b && (!T.tbSt || T.tbSt() >= 2);
    return true;
  }
  function preOk() {   // mô hình xem trước của game (previewChar) đã là nhân vật mới, không còn mô hình màn đăng nhập
    const P = HK.preAPI && HK.preAPI.PRE; if (!P) return true;
    const m = P.u && P.u.model; if (!m) return false;
    return !(m === GT.m0 && P.key !== GT.k0);
  }
  function inScene(o) {
    const sc = HK.R && HK.R.scene;
    for (let p = o; p; p = p.parent) { if (p.visible === false) return false; if (p === sc) return true; }
    return false;
  }
  function texOk(root) {
    let ok = true;
    root.traverse(o => {
      if (!ok || !o.isMesh || !o.material) return;
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
        const t = m && m.map; if (!t || t.isVideoTexture || t.isCanvasTexture || t.isDataTexture) continue;
        const im = t.image; if (!im || im.complete === false || !(im.width || im.naturalWidth)) ok = false;
      }
    });
    return ok;
  }
  function wpnOk(a) {
    const V = HK.VKH, W = a._vk; if (!V || !W) return true;
    try { if (localStorage.getItem('hk.vkMau') === '0') return true; } catch (e) { }
    if (V.packs && V.packs[W.fac] === null) return true;   // gói mẫu tải hỏng: thôi chờ
    if (a._vkOn !== W) return false;                        // vũ khí mẫu riêng chưa thay vào tay
    const C = (V.FAC && V.FAC[W.fac]) || {};
    return !(C.pose && !a._vkA);                            // phái mượn dáng cầm (Phù Đổng) chưa nạp xong dáng
  }
  function actOk() {
    let ok = true;
    for (const a of GT.acts) {
      if (!a.root || !inScene(a.root)) continue;
      if (!GT.seen.has(a)) GT.seen.set(a, now());
      if (now() - GT.seen.get(a) > STUCK) continue;
      if (!wpnOk(a) || !texOk(a.root)) ok = false;
    }
    return ok;
  }

  // ---- màn tải ----
  function show() {
    const L = $('loadScr'), T = $('loadT'), I = $('loadI'); if (!L || !T || !I) return;
    GT.on = true; GT.t0 = now(); GT.okT = 0; GT.z = L.style.zIndex; GT.pe = L.style.pointerEvents;
    L.style.zIndex = '9000'; L.style.pointerEvents = 'auto'; L.hidden = false;
    T.textContent = 'Đang tải thông tin nhân vật…'; I.style.width = '8%';
    try { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch (e) { }
    setTimeout(tick, 100);
  }
  function finish() {
    GT.on = false; const L = $('loadScr'); if (!L) return;
    L.style.zIndex = GT.z || ''; L.style.pointerEvents = GT.pe || '';
    if (!started() && (vis('selScr') || vis('crScr'))) L.hidden = true;
    GT.prev = vis('selScr') ? 'sel' : vis('crScr') ? 'cr' : GT.prev;
  }
  function tick() {
    if (!GT.on) return;
    if (started() || !(vis('selScr') || vis('crScr'))) { finish(); return; }
    const c = { nen: bgOk(), xemTruoc: preOk(), dangDung: GT.pend === 0, voKhiAo: actOk() };
    GT.last = c;
    const n = Object.values(c).filter(Boolean).length, all = n === 4, t = now() - GT.t0;
    $('loadI').style.width = Math.min(95, 8 + 80 * n / 4 + Math.min(7, t / 800)).toFixed(1) + '%';
    if (all) { if (!GT.okT) GT.okT = now(); } else GT.okT = 0;
    if ((all && now() - GT.okT >= CALM && t >= MIN) || t > MAX) {
      if (t > MAX) console.warn('cổng tải: quá 15 giây, mở màn', c);
      $('loadI').style.width = '100%'; setTimeout(finish, 280); return;
    }
    setTimeout(tick, 100);
  }

  // ---- bắt lúc rời màn đăng nhập / màn tải đầu game sang màn chọn / tạo nhân vật ----
  document.addEventListener('submit', e => {   // chạy trước game.js: ghi lại mô hình đang đứng ở màn đăng nhập
    if (!e.target || e.target.id !== 'loginF') return;
    const P = HK.preAPI && HK.preAPI.PRE; GT.m0 = P && P.u ? P.u.model : null; GT.k0 = P ? P.key : null;
  }, true);
  function onMut() {
    if (GT.on) return;
    const cur = vis('loginScr') ? 'login' : vis('selScr') ? 'sel' : vis('crScr') ? 'cr' : vis('loadScr') ? 'load' : null;
    if (cur === GT.prev) return;
    if ((cur === 'sel' || cur === 'cr') && (GT.prev === 'login' || GT.prev === 'load') && !started()) {
      if (GT.prev === 'load') { GT.m0 = null; GT.k0 = null; }
      GT.prev = cur; show(); return;
    }
    if (cur) GT.prev = cur;
    if (started()) GT.acts.clear();
  }
  function hook(n) {
    const ids = ['loadScr', 'loginScr', 'selScr', 'crScr']; if (!ids.every($)) { if (n < 200) setTimeout(() => hook(n + 1), 50); return; }
    const mo = new MutationObserver(onMut); for (const id of ids) mo.observe($(id), { attributes: true, attributeFilter: ['hidden'] });
    onMut();
  }
  HK.CONGTAI = { state: () => ({ on: GT.on, t: Math.round(now() - GT.t0), pend: GT.pend, acts: GT.acts.size, ...(GT.last || {}) }) };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => hook(0)); else hook(0);
})(window.HK);
/* =====================================================================
   Bè tre mới ở màn chọn nhân vật (11/11): mô hình 3D chủ dự án gửi (Tripo), đã đặt nằm, gộp đỉnh còn ~20 nghìn tam giác.
   assets/canh/be_tre.wasm (gói 'BETR': vị trí u16, UV u16, chỉ số u16) + assets/canh/be_tre.webp (ảnh màu 1024).
   Không sửa phim_tao_nv.js: tìm nhóm bè cũ (11 ống trụ) trong nhóm 'phimSel', ẩn các ống cũ rồi gắn bè mới làm con
   của chính nhóm đó — nên vẫn dập dềnh, vẫn đúng chỗ, người chờ vẫn đứng trên mặt tre (y = 18,5).
   Tắt: localStorage 'hk.beTre' = '0'. Xem: HK.BETRE.state().
   ===================================================================== */
(function (HK) {
  'use strict';
  if (!HK || HK._beTre || !window.THREE) return; HK._beTre = true;
  try { if (localStorage.getItem('hk.beTre') === '0') return; } catch (e) { }
  const B = { st: 0, geo: null, mat: null, n: 0 };   // st: 0 chưa tải · 1 đang tải · 2 sẵn sàng · −1 hỏng
  const TINT = 0x7d8aa8;                              // ánh trăng xanh như bè cũ
  async function load() {
    if (B.st) return; B.st = 1;
    try {
      const r = await fetch('assets/canh/be_tre.wasm'); if (!r.ok) throw new Error('be_tre ' + r.status);
      const buf = await r.arrayBuffer(), dv = new DataView(buf);
      if (dv.getUint32(0, true) !== 0x52544542) throw new Error('be_tre: sai định dạng');   // 'BETR'
      const nV = dv.getUint32(4, true), nI = dv.getUint32(8, true), lo = [], sz = [];
      for (let i = 0; i < 3; i++) { lo.push(dv.getFloat32(12 + i * 4, true)); sz.push(dv.getFloat32(24 + i * 4, true)); }
      const pq = new Uint16Array(buf, 36, nV * 3), uq = new Uint16Array(buf, 36 + nV * 6, nV * 2), ix = new Uint16Array(buf, 36 + nV * 10, nI);
      const pos = new Float32Array(nV * 3), uv = new Float32Array(nV * 2);
      for (let i = 0; i < nV; i++) {
        for (let k = 0; k < 3; k++) pos[i * 3 + k] = lo[k] + pq[i * 3 + k] / 65535 * sz[k];
        uv[i * 2] = uq[i * 2] / 65535; uv[i * 2 + 1] = uq[i * 2 + 1] / 65535;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(new THREE.BufferAttribute(ix.slice(), 1));
      const t = await new Promise((ok, no) => new THREE.TextureLoader().load('assets/canh/be_tre.webp', ok, undefined, no));
      t.flipY = false; t.needsUpdate = true;          // UV theo chuẩn glTF
      t.encoding = THREE.sRGBEncoding;
      B.geo = g; B.mat = new THREE.MeshBasicMaterial({ map: t, color: TINT, fog: false, side: THREE.DoubleSide }); B.st = 2;
    } catch (e) { console.warn('bè tre mới: không tải được, giữ bè cũ', e); B.st = -1; }
  }
  function oldRaft() {   // nhóm bè cũ của phim_tao_nv: Group con của 'phimSel' có nhiều ống trụ
    const sc = HK.R && HK.R.scene, g = sc && sc.getObjectByName('phimSel'); if (!g) return null;
    for (const c of g.children) {
      if (c.type !== 'Group' || c.children.length < 12) continue;
      const m = c.children.find(o => o.isMesh && !o.userData.beMoi);
      if (m && m.geometry && /Cylinder/.test(m.geometry.type)) return c;
    }
    return null;
  }
  function swap() {
    const G = oldRaft(); if (!G) return false;
    if (G.userData.beMoi) return true;
    if (B.st !== 2) return false;
    for (const c of G.children) c.visible = false;
    const m = new THREE.Mesh(B.geo, B.mat); m.userData.beMoi = true; m.name = 'beTreMoi'; m.scale.set(1.14, 1, 1.06);   // nới dài để hai thanh ngang không vướng chân người đứng chờ
    G.add(m); G.userData.beMoi = true; B.n++;
    return true;
  }
  const selVis = () => { const s = document.getElementById('selScr'); return !!s && !s.hidden; };
  setInterval(() => {
    if (HK.game && HK.game.started) return;
    const lg = document.getElementById('loginScr');
    if (!B.st && (selVis() || (lg && !lg.hidden))) load();   // tải sẵn từ màn đăng nhập
    if (selVis()) swap();
  }, 150);
  HK.BETRE = {
    ok: () => B.st === -1 || !oldRaft() || swap(),   // cổng tải: mở khi bè mới đã thay (hoặc tải hỏng / màn chọn không có bè)
    state: () => ({ st: B.st, swaps: B.n, raft: !!oldRaft() })
  };
})(window.HK);
