/* =====================================================================
   khung_nv.js — bản 264: khung nhân vật theo tranh chủ dự án gửi (nón lá, ruy băng, hoa sen, chùa, cờ sen)
   • assets/ui/khung_nv.webp  khung 1014×340, lòng tròn chân dung để trống (trong suốt), 3 rãnh ống tối
   • assets/ui/khung_ong.webp 3 dải nước (đỏ / xanh / tím) 569×29, xếp dọc — cắt theo phần trăm
   Giữ nguyên các id cũ (#hpI #mpI #xpI #hpT #mpT #xpT #hLv #hName #power #silver #hRoute #hEmb) nên game.js không phải sửa.
   Ống thứ 3 (tím) là kinh nghiệm. Lực chiến + bạc trên tấm biển gỗ phía trên, môn phái dưới các ống.
   ===================================================================== */
(function () {
  'use strict';
  const HK = window.HK; if (!HK) return;
  const $ = id => document.getElementById(id);
  const SC = 0.56;   // khung vẽ 1014 px ↔ 507 đơn vị thiết kế (bằng bề ngang khung cũ)
  const CSS = `
  #heroCard.kn{width:1014px!important;height:340px!important;transform:scale(calc(var(--k) * ${SC}))!important;transform-origin:0 0}
  #heroCard.kn>.sp[data-sp="hero"],#heroCard.kn #hFac,#heroCard.kn #avaT{display:none!important}
  #heroCard.kn .knF{position:absolute;left:0;top:0;width:1014px;height:340px;z-index:1;pointer-events:none;user-select:none}
  #heroCard.kn #hEmb{left:93px!important;top:59px!important;width:194px!important;height:194px!important;border-radius:50%;z-index:0;background-color:#2a1a12;box-shadow:none}
  #heroCard.kn #hLv{left:71px!important;top:220px!important;width:84px!important;height:80px!important;z-index:2;display:grid;place-items:center;font:800 40px var(--f-disp)!important;color:#ffe9b0!important;text-shadow:0 2px 0 #4a0a04,0 0 8px rgba(0,0,0,.8)!important}
  #heroCard.kn .fill{left:var(--x)!important;top:var(--y)!important;width:569px!important;height:29px!important;border-radius:15px;overflow:hidden;z-index:2;clip-path:none!important;background:none!important;box-shadow:none!important}
  #heroCard.kn #hpBox{--x:313px;--y:129px}#heroCard.kn #mpBox{--x:313px;--y:178px}#heroCard.kn #xpBox{--x:313px;--y:226px}
  #heroCard.kn .fill i{height:100%;border-radius:0;box-shadow:none!important;background:url(assets/ui/khung_ong.webp) no-repeat!important;background-size:569px 87px!important;transition:width .3s ease}
  #heroCard.kn #hpI{background-position:0 0!important}#heroCard.kn #mpI{background-position:0 -29px!important}#heroCard.kn #xpI{background-position:0 -58px!important}
  #heroCard.kn .fill b{display:none!important}
  #heroCard.kn .t{left:313px!important;width:569px!important;height:29px;line-height:29px!important;text-align:center!important;z-index:3;font:800 19px var(--f-body)!important;color:#fff!important;text-shadow:0 0 3px #000,0 1px 2px #000,0 0 6px rgba(0,0,0,.6)!important;letter-spacing:.02em}
  #heroCard.kn .t.hp{top:129px!important}#heroCard.kn .t.mp{top:178px!important}#heroCard.kn .t.xp{top:226px!important;font-size:17px!important}
  #heroCard.kn .nm{left:300px!important;top:70px!important;width:170px!important;height:42px!important;z-index:3;display:flex!important;align-items:center;justify-content:flex-start;padding-left:6px;font:700 30px "Dancing Script",var(--f-disp)!important;color:#ffe8b0!important;text-shadow:0 2px 2px #000!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  /* bản 271: lực chiến — chữ "Lực chiến" thư pháp + số lớn (gấp 3 cỡ chữ thư pháp cũ), bỏ bạc (đã có trong Hành Trang) */
  #heroCard.kn .pill.d{left:300px!important;top:6px!important;width:560px!important;height:110px!important;padding:0!important;z-index:3;background:none!important;box-shadow:none!important;display:flex!important;align-items:flex-end;justify-content:flex-start;gap:14px;white-space:nowrap;overflow:visible!important}
  #heroCard.kn .pill.d .knL{font:700 36px "Dancing Script",var(--f-disp);color:#ffe8b0;text-shadow:0 2px 2px #000,0 0 8px rgba(0,0,0,.7);padding-bottom:12px}
  #heroCard.kn .pill.d b#power{font:400 84px/1 "Lilita One",var(--f-body);margin:0;color:#ffd772;-webkit-text-stroke:0;text-shadow:0 3px 0 #6a2a06,0 -1px 0 #fff4c0,2px 2px 0 #3a1206,-2px 2px 0 #3a1206,0 0 10px rgba(0,0,0,.7);letter-spacing:.01em}
  #heroCard.kn .pill.d .knS{display:none}
  /* bản 271: nút nhỏ bên trái (Thiền, Cưỡi) */
  .knBtn{position:absolute;z-index:6;border:0;padding:0;border-radius:50%;cursor:pointer;background:radial-gradient(circle at 40% 35%,#6a2414,#1e0a04);box-shadow:0 0 0 2px #3a1206,0 0 0 4px #d8a84a,0 3px 8px rgba(0,0,0,.6);display:grid;place-items:center;pointer-events:auto}
  .knBtn svg{width:60%;height:60%;fill:none;stroke:#ffe7a8;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
  .knBtn span{position:absolute;left:50%;top:100%;transform:translateX(-50%);margin-top:3px;white-space:nowrap;font:700 calc(11px + 2px * var(--u,1)) var(--f-body);color:#ffe9b0;text-shadow:0 0 3px #000,0 1px 2px #000;pointer-events:none}
  .knBtn.on{box-shadow:0 0 0 2px #3a1206,0 0 0 4px #ffe08a,0 0 14px #ffd26a}
  .knBtn.off{filter:grayscale(.8) brightness(.7)}
  #hud.cnMenu .knBtn{display:none}
  #hud #bRide{display:none!important}
  /* bản 272: chữ "Đang Tự Động Tìm Đường" dưới chân nhân vật khi đi theo đường tự tìm */
  #knPath{position:fixed;left:50%;top:62%;transform:translateX(-50%);z-index:4;pointer-events:none;white-space:nowrap;font:700 italic calc(17px + 5px * var(--u,1)) "Dancing Script",var(--f-disp);letter-spacing:.03em;color:#eaf6ff;
    text-shadow:0 0 6px #3aa0ff,0 0 12px rgba(60,150,255,.85),0 1px 2px #001a3a;opacity:0;transition:opacity .25s}
  #knPath.on{opacity:1;animation:knPath 1.6s ease-in-out infinite}
  @keyframes knPath{50%{text-shadow:0 0 10px #6cc0ff,0 0 20px rgba(90,180,255,.95),0 1px 2px #001a3a}}
  body.talk #knPath{display:none}   /* nút cưỡi chuyển sang cột trái (Cưỡi) */
  #heroCard.kn .pill.g{left:330px!important;top:290px!important;width:auto!important;height:30px!important;padding:0 14px!important;z-index:3;border-radius:15px;background:rgba(20,8,4,.78)!important;box-shadow:0 0 0 1.5px rgba(232,192,112,.7)!important;font:700 17px var(--f-body)!important;color:#9fe8b0!important;display:flex!important;align-items:center}
  #heroCard.kn #hName,#heroCard.kn .pill.g{display:none!important}   /* bản 269: bỏ tên và môn phái */
  `;
  function build() {
    const c = $('heroCard'); if (!c || !HK.hud) return false;
    if (c.classList.contains('kn')) return true;
    const st = document.createElement('style'); st.id = 'knCss'; st.textContent = CSS; document.head.appendChild(st);
    const img = document.createElement('img'); img.className = 'knF'; img.src = 'assets/ui/khung_nv.webp'; img.alt = ''; img.draggable = false;
    c.insertBefore(img, $('hEmb') ? $('hEmb').nextSibling : c.firstChild);   // sau #hEmb: khung đè lên chân dung (nón lá che một góc ảnh)
    c.classList.add('kn');
    { const d = c.querySelector('.pill.d'), pw = $('power'), sv = $('silver');
      if (d && pw && sv) { d.textContent = ''; const l = document.createElement('span'); l.className = 'knL'; l.textContent = 'Lực chiến'; const h = document.createElement('span'); h.className = 'knS'; h.appendChild(sv); d.append(l, pw, h); d.title = 'Lực chiến'; } }
    buttons(); pathLabel();
    // khung cao hơn khung cũ (170 so với 162 đơn vị): đẩy hàng buff và khung nhiệm vụ xuống
    const H = HK.hud, f0 = H.fit;
    H.fit = function () {
      const r = f0.apply(this, arguments);
      try {
        const k = H.k || 0.5, m = Math.round(Math.max(6, 10 * k)), px = v => Math.round(v) + 'px', dy = 40 * k;
        const s = (id, p) => { const e = $(id); if (e) Object.assign(e.style, p); };
        s('buffs', { top: px(m + 166 * k + dy) });
        const jb = $('joy'), jT = jb ? jb.getBoundingClientRect().top : innerHeight - 260 * k, sz = Math.round(Math.max(40, 74 * k));
        ['knThien', 'knCuoi'].forEach((id, i) => s(id, { left: px(m + 8), top: px(jT - (2 - i) * (sz + 34) - 6), width: px(sz), height: px(sz) }));
        s('quest', { top: px(m + 166 * k + 40 * k + 12 + dy) }); s('qTab', { top: px(m + 166 * k + 40 * k + 12 + dy) });
      } catch (e) { console.warn('khung_nv', e); }
      return r;
    };
    H.fit();
    return true;
  }
  // ---------- Thiền (ngồi hồi sức) · Cưỡi (lên / xuống thú) ----------
  const ICO = {
    thien: '<svg viewBox="0 0 24 24"><circle cx="12" cy="5" r="2.2"/><path d="M12 7.5v5M8 10.5l4 2 4-2M5 18.5c2-2.6 4.5-3.4 7-3.4s5 .8 7 3.4M6.5 18.5h11"/><path d="M3.5 14c1.2-.4 2.4-.4 3.5.2M20.5 14c-1.2-.4-2.4-.4-3.5.2" opacity=".6"/></svg>',
    cuoi: '<svg viewBox="0 0 24 24"><path d="M5 20l2-6 2-1 4 1 3-3 1-4 2 1-1 3 1 1-2 1-2 4-1 3"/><path d="M9 13c-1-2-3-3-5-2M15 7c-1-1-1-3 0-4l2 2"/><path d="M8 20l1-4M13 20l1-4"/></svg>'
  };
  let sit = null;   // { hp0 } khi đang ngồi thiền
  // bản 288: động tác 'sit' của mô hình là động tác NGỒI XUỐNG; chơi lặp thì cứ ngồi xuống rồi giật đứng lên.
  // Chơi một lần rồi giữ nguyên khung cuối (đang ngồi).
  HK.sitPose = m => { if (!m) return; m.cur = null; m.play('sit', false); if (m.cur) m.cur.hold = true; };
  const G = () => HK.game, St = () => G() && G().dbg && G().dbg.save && G().dbg.save();
  function rideOn() { const b = $('bRide'); return !!(b && b.classList.contains('on')); }
  function thienStart() {
    const g = G(), h = g && g.hero, S = St(); if (!h || !S || h.dead || !g.started) return;
    if (rideOn()) $('bRide').click();
    g.moveTo = null; g.path = []; g.target = null; g.talkTo = null; g.pending = null;
    if (HK.CFG.auto) { const b = $('bAuto'); if (b) b.click(); }
    h.busyUntil = HK.now + 1e9; HK.sitPose(h.model);
    sit = { hp: S.hp, t: performance.now() }; $('knThien').classList.add('on'); HK.hud.toast('Ngồi thiền · hồi sinh lực và nội lực', 1600);
  }
  function thienStop(msg) {
    const g = G(), h = g && g.hero; sit = null; const b = $('knThien'); if (b) b.classList.remove('on');
    if (h) { h.busyUntil = 0; if (h.model) { h.model.cur = null; h.model.play('idle', true); } }
    if (msg) HK.hud.toast(msg, 1400);
  }
  // ngồi: mỗi giây hồi 3% sinh lực + 6% nội lực; bị đánh, đi, ra chiêu thì đứng dậy
  setInterval(() => {
    if (!sit) return; const g = G(), h = g && g.hero, S = St(); if (!h || !S || h.dead) return thienStop();
    const moved = (HK.input && HK.input.dir && HK.input.dir()) || g.moveTo || g.target;
    if (moved) return thienStop();
    if (S.hp < sit.hp - 0.5) return thienStop('Bị tấn công — đứng dậy');
    if (h.busyUntil < HK.now + 1e8) { sit = null; $('knThien').classList.remove('on'); return; }   // ra chiêu / việc khác cắt ngang
    const mx = id => { const t = ($(id) && $(id).textContent || '').split('/')[1]; return t ? +t.replace(/\D/g, '') : 0; }, mH = mx('hpT') || S.hp, mM = mx('mpT') || (S.mp || 0);
    if (performance.now() - sit.t > 700) { S.hp = Math.min(mH, S.hp + mH * 0.003); S.mp = Math.min(mM, (S.mp || 0) + mM * 0.006); }
    sit.hp = S.hp;
  }, 100);
  // chữ "Đang Tự Động Tìm Đường": hiện khi đang đi theo đường tự tìm (bấm bản đồ, nhiệm vụ, NPC) — không hiện khi đi bằng phím / cần điều khiển
  function pathLabel() {
    const el = document.createElement('div'); el.id = 'knPath'; el.textContent = 'Đang Tự Động Tìm Đường'; document.body.appendChild(el);
    let since = 0;
    setInterval(() => {
      const g = G(), h = g && g.hero; let on = false;
      if (g && g.started && h && !h.dead && g.moveTo && !(HK.input && HK.input.dir && HK.input.dir())) {
        const last = (g.path && g.path.length) ? g.path[g.path.length - 1] : g.moveTo;
        on = Math.hypot(last.x - h.x, last.z - h.z) > 260;
      }
      if (on) { if (!since) since = performance.now(); } else since = 0;
      el.classList.toggle('on', on && performance.now() - since > 250);
    }, 150);
  }
  function buttons() {
    const hud = $('hud'); if (!hud || $('knThien')) return;
    const mk = (id, ico, lab, fn) => { const b = document.createElement('button'); b.id = id; b.type = 'button'; b.className = 'knBtn'; b.title = lab; b.setAttribute('aria-label', lab); b.innerHTML = ICO[ico] + '<span>' + lab + '</span>'; b.onclick = e => { e.stopPropagation(); fn(); }; hud.appendChild(b); return b; };
    mk('knThien', 'thien', 'Thiền', () => sit ? thienStop() : thienStart());
    mk('knCuoi', 'cuoi', 'Cưỡi', () => { const r = $('bRide'); if (sit) thienStop(); if (!r || r.hidden) { HK.hud.toast('Chưa có thú cưỡi — nhận khi qua chương hoặc đổi ở Kỳ Trân'); return; } r.click(); });
    setInterval(() => { const r = $('bRide'), c = $('knCuoi'); if (!c) return; c.classList.toggle('off', !r || r.hidden); c.classList.toggle('on', rideOn()); c.querySelector('span').textContent = rideOn() ? 'Xuống' : 'Cưỡi'; }, 500);
  }
  function init() { if (!build()) setTimeout(init, 300); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
