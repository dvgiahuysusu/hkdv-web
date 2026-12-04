/* =====================================================================
   engine/hop_thuong.js — THẺ NHIỆM VỤ và HỘP NHẬN THƯỞNG (chủ dự án gửi mẫu, 08/11/2026)
   • HK.hud.questCard(q, 'nhan' | 'tra', onOk, opt): thẻ bên trái màn hình lúc nhận / trả nhiệm vụ —
     "[Cốt Truyện] tên", tranh vùng đất, Chi Tiết Nhiệm Vụ, Phần Thưởng Nhiệm Vụ (ô vật phẩm), nút Nhận Nhiệm Vụ / Hoàn Thành.
   • HK.hud.reward({ title, items:[{ k:'exp'|'silver'|'item'|'gear'|'pet'|'book', n, name, q, desc }], mount:[{ model, sc, name, q, note }], note }):
     dải vàng ngang màn hình, chữ thư pháp "Chúc mừng nhận được" / "Mở Thú Cưỡi Mới", ô vật phẩm có số lượng,
     thú cưỡi dựng 3D xoay trên bệ tròn; "Nhấn vào khoảng trống để thoát". Có hàng đợi: chờ hết hộp thoại / thẻ rồi mới hiện.
   • Thu nhỏ biểu ngữ #banner (chữ cũ quá to): tối đa 2 dòng, cỡ vừa.
   ===================================================================== */
(function (HK) {
  'use strict';
  const HUD = HK.hud; if (!HUD || HUD.reward) return;
  const fixT = t => (HK.TEN && HK.TEN.fix ? HK.TEN.fix(t) : t);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fmtN = n => { n = +n || 0; if (n >= 1e6) return (Math.round(n / 1e5) / 10).toString().replace('.', ',') + 'Tr'; if (n >= 1e4) return Math.round(n / 1e3) + 'K'; return n.toLocaleString('vi-VN'); };

  // ---------------- kiểu ----------------
  const css = `
#banner b{font-size:clamp(20px,2.8vw,34px)!important;max-width:min(78vw,900px);margin:0 auto;line-height:1.2;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
#banner span{display:block;max-width:min(70vw,760px);margin:4px auto 0;font-size:14px!important}
#qCard{position:fixed;inset:0;z-index:28;background:rgba(6,10,14,.28);display:flex;align-items:center;padding-left:max(2vw,10px)}
#qCard[hidden]{display:none}
.qcBox{position:relative;width:min(420px,46vw,92vh);max-height:94vh;display:flex;flex-direction:column;border-radius:14px 14px 10px 10px;
  background:linear-gradient(180deg,#fbf3df,#f1e3c2);box-shadow:0 0 0 3px #4f7aa0,0 0 0 5px #c9e0ee,0 14px 40px rgba(0,0,0,.6);overflow:hidden;font-family:var(--f-body);animation:qcIn .28s ease-out}
@keyframes qcIn{from{transform:translateX(-30px);opacity:0}to{transform:none;opacity:1}}
.qcTop{height:clamp(14px,3vh,24px);background:linear-gradient(180deg,#3d6c94,#5b8db5 60%,#a9cde3);border-bottom:2px solid #d9ecf6}
.qcX{position:absolute;right:8px;top:4px;width:clamp(30px,6vh,40px);height:clamp(30px,6vh,40px);border:0;border-radius:50%;cursor:pointer;
  background:radial-gradient(circle,#eaf6fb,#9cc7de);color:#2e5c80;font:700 clamp(16px,3.4vh,22px)/1 var(--f-body);box-shadow:0 1px 4px rgba(0,0,0,.4)}
.qcHd{display:flex;align-items:center;gap:8px;margin:clamp(6px,1.4vh,12px) 12px 6px;padding:clamp(5px,1.1vh,8px) 14px;border-radius:8px;
  background:linear-gradient(90deg,#f4e7c6,#ead6a4 70%,transparent);font:700 clamp(16px,3.2vh,22px)/1.15 var(--f-disp);color:#5a3010}
.qcHd i{font-style:normal;color:#8a5a20}
.qcBody{overflow:auto;padding:0 14px clamp(8px,2vh,14px)}
.qcImg{height:clamp(70px,22vh,170px);border-radius:8px;background:#ccc center/cover no-repeat;box-shadow:inset 0 0 0 2px rgba(255,255,255,.6),0 2px 6px rgba(0,0,0,.25)}
.qcSec{margin:clamp(6px,1.6vh,12px) 0 4px;padding:4px 10px;border-radius:6px;background:linear-gradient(90deg,#e9d8b2,transparent);font:700 clamp(14px,2.7vh,18px) var(--f-disp);color:#6a3a14}
.qcTxt{font-size:clamp(13px,2.4vh,15.5px);line-height:1.5;color:#4a3420;margin:2px 10px}
.qcTxt b{color:#7a2a10}
.rwRow{display:flex;flex-wrap:wrap;gap:clamp(6px,1.2vh,10px);justify-content:center;margin:clamp(4px,1vh,8px) 0}
.rwC{position:relative;width:clamp(50px,10.5vh,72px);height:clamp(50px,10.5vh,72px);border-radius:6px;background:linear-gradient(160deg,#5d6b82,#2c3546);
  box-shadow:inset 0 0 0 2px rgba(190,210,235,.55),0 2px 5px rgba(0,0,0,.4);display:grid;place-items:center}
.rwC.q1{background:linear-gradient(160deg,#4f7a5a,#203628)}.rwC.q2{background:linear-gradient(160deg,#4f6e9a,#1e2c48)}.rwC.q3{background:linear-gradient(160deg,#7a5aa0,#2e1e48)}.rwC.q4{background:linear-gradient(160deg,#b0782a,#4a2c0c)}
.rwC svg{width:72%;height:72%;filter:drop-shadow(0 2px 2px rgba(0,0,0,.5))}
.rwC .u-ico{position:absolute;inset:8%;background-repeat:no-repeat;filter:drop-shadow(0 2px 2px rgba(0,0,0,.6))}
.rwC em{position:absolute;right:4px;bottom:2px;font:700 clamp(11px,2.2vh,14px) var(--f-body);font-style:normal;color:#fff;text-shadow:0 1px 2px #000,0 0 3px #000}
.rwW{display:flex;flex-direction:column;align-items:center;gap:3px;max-width:clamp(64px,13vh,92px)}
.rwW small{font-size:clamp(10px,1.9vh,12px);color:#5a4630;text-align:center;line-height:1.2}
.qcBtn{display:block;margin:clamp(6px,1.6vh,12px) auto 2px;min-width:58%;padding:clamp(7px,1.6vh,11px) 22px;border:0;border-radius:6px;cursor:pointer;
  background:linear-gradient(180deg,#ffe8a0,#f0c460 55%,#d8a038);box-shadow:0 2px 0 #9a6a1a,0 4px 10px rgba(0,0,0,.35);font:700 clamp(15px,3vh,19px) var(--f-disp);color:#5a3010}
.qcBtn:active{transform:translateY(1px)}
#rwPop{position:fixed;inset:0;z-index:29;background:rgba(8,12,18,.55);display:grid;place-items:center;cursor:pointer;animation:rwFade .25s}
#rwPop[hidden]{display:none}
@keyframes rwFade{from{opacity:0}to{opacity:1}}
.rwBand{position:relative;width:100%;min-height:min(34vh,300px);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:clamp(48px,9vh,80px) 0 clamp(26px,5vh,44px);
  background:linear-gradient(90deg,rgba(150,112,52,0),rgba(176,136,70,.82) 18%,rgba(196,156,88,.9) 50%,rgba(176,136,70,.82) 82%,rgba(150,112,52,0));animation:rwBand .4s ease-out}
.rwBand::before,.rwBand::after{content:"";position:absolute;left:0;right:0;height:2px;background:linear-gradient(90deg,transparent,#ffe6a8 20%,#fff2cc 50%,#ffe6a8 80%,transparent)}
.rwBand::before{top:0}.rwBand::after{bottom:0}
@keyframes rwBand{from{transform:scaleY(.2);opacity:0}to{transform:none;opacity:1}}
.rwT{position:absolute;top:calc(-1 * clamp(26px,5.5vh,46px));left:50%;transform:translateX(-50%);white-space:nowrap;font:700 clamp(34px,7.5vh,64px)/1 "Dancing Script",var(--f-disp);
  color:#fff6dc;text-shadow:0 2px 0 #8a5a1a,0 0 18px rgba(255,200,90,.7),0 4px 12px rgba(0,0,0,.6);pointer-events:none}
.rwT::before,.rwT::after{content:"";display:inline-block;width:clamp(30px,6vh,60px);height:2px;margin:0 14px;vertical-align:middle;background:linear-gradient(90deg,transparent,#ffe2a0)}
.rwT::after{background:linear-gradient(90deg,#ffe2a0,transparent)}
.rwBand .rwRow{gap:clamp(12px,3vh,26px)}
.rwBand .rwC{width:clamp(58px,12vh,92px);height:clamp(58px,12vh,92px);border-radius:4px;animation:rwPop .35s ease-out both}
.rwBand .rwW{max-width:clamp(86px,17vh,130px)}
.rwBand .rwW small{color:#fff4d8;text-shadow:0 1px 2px #000;font-size:clamp(11px,2.1vh,14px)}
@keyframes rwPop{from{transform:scale(.4);opacity:0}to{transform:none;opacity:1}}
.rwDesc{max-width:min(70vw,620px);margin-top:6px;text-align:center;color:#fff4d8;font-size:clamp(12px,2.2vh,14px);text-shadow:0 1px 2px #000}
.rwHint{position:absolute;bottom:clamp(4px,1vh,8px);left:0;right:0;text-align:center;font-size:clamp(11px,2vh,13px);color:#fff0cc;text-shadow:0 1px 2px #000;opacity:.9}
.rwMt{position:relative;width:min(56vh,440px);height:min(40vh,320px);display:grid;place-items:center}
.rwMt::before{content:"";position:absolute;width:86%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle,rgba(255,236,170,.95),rgba(232,186,90,.75) 45%,rgba(200,150,60,.25) 66%,transparent 70%);
  box-shadow:0 0 40px rgba(255,210,120,.6)}
.rwMt::after{content:"";position:absolute;bottom:3%;width:74%;height:14%;border-radius:50%;background:radial-gradient(ellipse,#e8c070,#b48a3a 60%,#6a4a18);box-shadow:0 4px 10px rgba(0,0,0,.4)}
.rwMt canvas{position:relative;z-index:1;width:100%;height:100%}
.rwMtN{margin-top:6px;padding:6px 34px;background:linear-gradient(90deg,transparent,rgba(120,80,30,.85) 20%,rgba(120,80,30,.85) 80%,transparent);font:700 clamp(15px,3vh,20px) var(--f-disp);color:#fff2cc;text-shadow:0 1px 2px #000}
.rwChips{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;max-width:min(80vw,760px);margin-top:8px}
.rwChips button{border:1px solid rgba(255,230,170,.6);background:rgba(60,36,12,.55);color:#ffeec4;border-radius:14px;padding:3px 10px;font:600 clamp(11px,2vh,13px) var(--f-body);cursor:pointer}
.rwChips button.on{background:linear-gradient(180deg,#f0c460,#c8902c);color:#3a2008;border-color:#fff0c0}
@media (max-height:460px){.qcImg{height:15vh}.qcSec{margin:4px 0 2px;padding:2px 8px}.qcTxt{line-height:1.35}.qcBtn{margin-top:4px}.qcHd{margin:4px 10px 4px;padding:4px 10px}.rwW small{display:none}.qcBox .rwC{width:9.5vh;height:9.5vh;min-width:40px;min-height:40px}}
`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  // ---------------- biểu tượng (SVG vẽ tay) ----------------
  const SV = (b, v) => '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" stroke-linejoin="round" stroke-linecap="round">' + b + '</svg>';
  const ICON = {
    exp: SV('<path d="M12 10h30l10 8v38H12z" fill="#3e9a6a" stroke="#1d4a32" stroke-width="2.5"/><path d="M16 14h24l8 6v32H16z" fill="#d7f0c8"/><path d="M42 10v8h10" fill="#2c7a50" stroke="#1d4a32" stroke-width="2"/><text x="32" y="42" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="15" fill="#c8901c" stroke="#5a3a08" stroke-width=".8">EXP</text><path d="M12 56c4-4 8-4 12 0" stroke="#f0c460" stroke-width="3" fill="none"/>'),
    silver: SV('<ellipse cx="32" cy="44" rx="25" ry="9" fill="#9aa6b2"/><path d="M8 40c0-10 8-16 14-18 2 6 18 6 20 0 6 2 14 8 14 18-8 6-40 6-48 0z" fill="#e6edf3" stroke="#5f6b78" stroke-width="2"/><ellipse cx="32" cy="24" rx="10" ry="6" fill="#f7fbff" stroke="#5f6b78" stroke-width="2"/><path d="M14 38c4 3 10 4 18 4s14-1 18-4" stroke="#a9b6c2" stroke-width="2" fill="none"/>'),
    item: SV('<path d="M20 22c-6 6-10 14-10 22 0 8 10 12 22 12s22-4 22-12c0-8-4-16-10-22z" fill="#b0743a" stroke="#4a2a10" stroke-width="2.5"/><path d="M22 14l20 0-4 8H26z" fill="#d9a058" stroke="#4a2a10" stroke-width="2.5"/><path d="M20 22h24" stroke="#f0c460" stroke-width="4"/><circle cx="32" cy="40" r="6" fill="#f0c460" stroke="#6a4010" stroke-width="2"/>'),
    gear: SV('<path d="M46 8l10 2 2 10-28 28-8-4-4-8z" fill="#dfe8f0" stroke="#4a5868" stroke-width="2.5"/><path d="M50 14L24 40" stroke="#9aa8b8" stroke-width="2"/><path d="M14 40l10 10M10 46l8 8-4 4-8-8z" fill="#c8901c" stroke="#5a3a08" stroke-width="2.5"/><circle cx="12" cy="52" r="3" fill="#f0c460"/>'),
    pet: SV('<circle cx="22" cy="20" r="6" fill="#f0c460" stroke="#6a4010" stroke-width="2"/><circle cx="42" cy="20" r="6" fill="#f0c460" stroke="#6a4010" stroke-width="2"/><circle cx="14" cy="34" r="5" fill="#f0c460" stroke="#6a4010" stroke-width="2"/><circle cx="50" cy="34" r="5" fill="#f0c460" stroke="#6a4010" stroke-width="2"/><path d="M20 48c0-10 6-14 12-14s12 4 12 14c0 6-24 6-24 0z" fill="#f0c460" stroke="#6a4010" stroke-width="2"/>'),
    book: SV('<path d="M10 12h20c2 0 2 2 2 4v38c0-2-2-4-4-4H10z" fill="#c0392b" stroke="#4a1208" stroke-width="2.5"/><path d="M54 12H34c-2 0-2 2-2 4v38c0-2 2-4 4-4h18z" fill="#a82e22" stroke="#4a1208" stroke-width="2.5"/><path d="M16 22h10M16 30h10M38 22h10M38 30h10" stroke="#f0c460" stroke-width="2.5"/>'),
    mount: SV('<path d="M18 56l2-16c-4-6-4-14 2-20l6-6 2-6 4 6c8 2 14 8 16 16l4 10-6 4-6-8-4 2 2 18z" fill="#c8904a" stroke="#4a2a10" stroke-width="2.5"/><circle cx="34" cy="20" r="2" fill="#2a1408"/><path d="M28 14c-4 4-6 10-6 18" stroke="#4a2a10" stroke-width="3" fill="none"/>')
  };
  const cell = (it, big) => { const k = ICON[it.k] ? it.k : 'item', q = it.q ? ' q' + Math.min(4, it.q) : '';
    const ic = it.html || (k === 'item' && it.name && HK.vqi ? HK.vqi(it.name) : ICON[k]);   // bản 252: icon thật — trang bị như trong Hành Trang, vật phẩm nhiệm vụ icon Võ Lâm 2
    return '<div class="rwW"><div class="rwC' + q + '" title="' + esc(fixT(it.name || '')) + '">' + ic + (it.n != null && it.n !== '' ? '<em>' + esc(typeof it.n === 'number' ? fmtN(it.n) : it.n) + '</em>' : '') + '</div>' + (it.name ? '<small>' + esc(fixT(it.name)) + '</small>' : '') + '</div>'; };
  const rewardItems = r => { r = r || {}; const L = [];
    if (r.exp) L.push({ k: 'exp', n: r.exp, name: 'Kinh nghiệm' }); if (r.silver) L.push({ k: 'silver', n: r.silver, name: 'Bạc' });
    for (const it of [].concat(r.item || [])) L.push({ k: 'item', n: 1, name: it, q: 2 });
    if (r.gear) L.push({ k: 'gear', n: 1, name: r.gear.n || 'Trang bị', q: r.gear.q || 1, html: r.gear.it && HK.icoOf ? HK.icoOf(r.gear.it) : null });
    return L; };
  HUD.rewardItems = rewardItems;

  // ---------------- tranh vùng đất cho thẻ nhiệm vụ ----------------
  const IMG = { vanlang: 'san_trong', coloa: 'cong_lang', melinh: 'trai_linh', datrach: 'ben_song', bachdang: 'ben_song', hoalu: 'den_san', thanglong: 'thuy_dinh', vankiep: 'trai_linh',
    lamson: 'trai_linh', hoian: 'hosen_den', doban: 'den_trong', linhnam: 'dong_que', datvl: 'san_trong', vuotai: 'goc_da', truongthi: 'cong_lang', dongdoai: 'trai_linh' };
  const imgOf = (q, opt) => 'assets/ui/dlg/' + ((opt && opt.img) || q.img || IMG[q.map || 'vanlang'] || 'dong_que') + '.webp';

  // ---------------- THẺ NHIỆM VỤ ----------------
  let card = null, cardCb = null;
  function ensureCard() {
    if (card) return card;
    card = document.createElement('div'); card.id = 'qCard'; card.hidden = true; document.body.appendChild(card);
    card.addEventListener('pointerdown', e => e.stopPropagation()); card.addEventListener('click', e => { const b = e.target.closest('[data-qc]'); if (b) closeCard(true); });
    document.addEventListener('keydown', e => { if (!card || card.hidden) return; if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeCard(true); } }, true);
    return card;
  }
  function closeCard(ok) {
    if (!card || card.hidden) return; card.hidden = true; HUD.cardOpen = false; const cb = cardCb; cardCb = null;
    try { HK.audio && HK.audio.play && HK.audio.play('click'); } catch (e) {}
    if (ok && cb) setTimeout(() => { try { cb(); } catch (e) { console.warn('questCard', e); } }, 30);
    setTimeout(pump, 400);
  }
  // q: nhiệm vụ chính { name, goal, reward, map } hoặc nhiệm vụ phụ (opt.kind = 'Nhiệm Vụ Phụ', opt.desc)
  // bản 1794125405 có thẻ nhận / trả nhiệm vụ; chủ dự án bỏ (08/11/2026) → không gán HUD.questCard, game.js / sidequest.js tự quay về lối cũ
  const questCard = function (q, mode, onOk, opt) {
    opt = opt || {}; const el = ensureCard();
    const kind = opt.kind || 'Cốt Truyện', desc = opt.desc || q.goal || q.hint || '', items = opt.items || rewardItems(q.reward);
    el.innerHTML = '<div class="qcBox" role="dialog" aria-label="' + esc(fixT(q.name)) + '"><div class="qcTop"></div><button class="qcX" type="button" data-qc="x" aria-label="Đóng">✕</button>' +
      '<div class="qcHd"><span>[<i>' + esc(kind) + '</i>] ' + esc(fixT(q.name)) + '</span></div>' +
      '<div class="qcBody"><div class="qcImg" style="background-image:url(' + imgOf(q, opt) + ')"></div>' +
      '<div class="qcSec">Chi Tiết Nhiệm Vụ</div><div class="qcTxt">' + (mode === 'tra' ? '<b>Đã xong:</b> ' : '') + esc(fixT(desc)) + '</div>' +
      (items.length ? '<div class="qcSec">Phần Thưởng Nhiệm Vụ</div><div class="rwRow">' + items.map(it => cell(it)).join('') + '</div>' : '') +
      '<button class="qcBtn" type="button" data-qc="ok">' + (mode === 'tra' ? 'Hoàn Thành' : 'Nhận Nhiệm Vụ') + '</button></div></div>';
    cardCb = onOk || null; el.hidden = false; HUD.cardOpen = true;
    try { HK.audio && HK.audio.play && HK.audio.play(mode === 'tra' ? 'coin' : 'click'); } catch (e) {}
    setTimeout(() => { const b = el.querySelector('.qcBtn'); if (b) b.focus(); }, 40);
  };

  // ---------------- HỘP NHẬN THƯỞNG (hàng đợi) ----------------
  const Qr = []; let pop = null, popOn = false, view = null;
  const busy = () => HUD.dlgOpen || HUD.askOpen || HUD.cardOpen || (HK.CINE && HK.CINE.on);
  function pump() { if (popOn || !Qr.length) return; if (busy()) { setTimeout(pump, 500); return; } showPop(Qr.shift()); }
  HUD.reward = function (o) { if (!o) return; Qr.push(o); setTimeout(pump, 60); };
  function ensurePop() {
    if (pop) return pop;
    pop = document.createElement('div'); pop.id = 'rwPop'; pop.hidden = true; document.body.appendChild(pop);
    pop.addEventListener('pointerdown', e => e.stopPropagation());
    pop.addEventListener('click', e => { const c = e.target.closest('[data-mt]'); if (c) { e.stopPropagation(); setMount(+c.dataset.mt); return; } closePop(); });
    document.addEventListener('keydown', e => { if (pop && !pop.hidden && (e.key === 'Escape' || e.key === 'Enter')) { e.preventDefault(); e.stopPropagation(); closePop(); } }, true);
    return pop;
  }
  function closePop() { if (!pop || pop.hidden) return; if (Date.now() - (pop._t || 0) < 500) return; pop.hidden = true; popOn = false; stopView(); const cb = pop._cb; pop._cb = null; if (cb) try { cb(); } catch (e) {} setTimeout(pump, 250); }
  function showPop(o) {
    const el = ensurePop(), mt = o.mount && o.mount.length ? o.mount : null;
    const title = o.title || (mt ? 'Mở Thú Cưỡi Mới' : 'Chúc mừng nhận được');
    let mid = '';
    if (mt) mid = '<div class="rwMt"><canvas></canvas></div><div class="rwMtN"></div>' + (mt.length > 1 ? '<div class="rwChips">' + mt.map((m, i) => '<button type="button" data-mt="' + i + '">' + esc(fixT(m.name)) + '</button>').join('') + '</div>' : '') + '<div class="rwDesc rwMtD"></div>';
    else mid = '<div class="rwRow">' + (o.items || []).map(it => cell(it, true)).join('') + '</div>' + (o.desc ? '<div class="rwDesc">' + esc(fixT(o.desc)) + '</div>' : '');
    el.innerHTML = '<div class="rwBand"><div class="rwT">' + esc(title) + '</div>' + mid + (o.note ? '<div class="rwDesc">' + esc(fixT(o.note)) + '</div>' : '') + '<div class="rwHint">Nhấn vào khoảng trống để thoát</div></div>';
    el.hidden = false; popOn = true; el._t = Date.now(); el._cb = o.onClose || null; el._mt = mt;
    try { HK.audio && HK.audio.play && HK.audio.play(mt ? 'lvup' : 'quest'); } catch (e) {}
    if (mt) { startView(el.querySelector('canvas')); setMount(0); }
  }
  // ---- thú cưỡi 3D: một trình vẽ WebGL nhỏ riêng, chỉ sống khi hộp đang mở ----
  function startView(cv) {
    stopView(); if (!window.THREE || !cv) return;
    try {
      const r = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, powerPreference: 'low-power' });
      r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); r.outputEncoding = THREE.sRGBEncoding;
      const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 1, 20000);
      sc.add(new THREE.HemisphereLight(0xfff4e0, 0x6a5030, 1.05)); const dl = new THREE.DirectionalLight(0xffffff, 0.9); dl.position.set(300, 600, 500); sc.add(dl);
      view = { r, sc, cam, cv, a: null, t: 0, last: performance.now(), raf: 0, tok: 0 };
      const loop = () => { if (!view) return; view.raf = requestAnimationFrame(loop); const now = performance.now(), dt = Math.min(60, now - view.last); view.last = now;
        const w = cv.clientWidth | 0, h = cv.clientHeight | 0; if (w && h && (cv.width !== Math.round(w * r.getPixelRatio()) || cv.height !== Math.round(h * r.getPixelRatio()))) { r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
        if (view.a) { view.t += dt; try { view.a.update(dt, false); } catch (e) {} view.a.root.rotation.y = Math.PI - 0.6 + Math.sin(view.t * 0.0006)  * 0.5; /* bản 252: quay mặt ra người xem, trước là lưng */ }
        r.render(sc, cam); };
      loop();
    } catch (e) { console.warn('hop_thuong: không dựng được khung 3D', e); view = null; }
  }
  function stopView() { if (!view) return; cancelAnimationFrame(view.raf); try { if (view.a) view.sc.remove(view.a.root); view.r.dispose(); view.r.forceContextLoss && view.r.forceContextLoss(); } catch (e) {} view = null; }
  function setMount(i) {
    const el = pop, mt = el && el._mt; if (!mt || !mt[i]) return; const M = mt[i];
    el.querySelectorAll('[data-mt]').forEach(b => b.classList.toggle('on', +b.dataset.mt === i));
    const nm = el.querySelector('.rwMtN'), ds = el.querySelector('.rwMtD'); if (nm) nm.textContent = fixT(M.name); if (ds) ds.textContent = fixT(M.note || '');
    if (!view || !HK.VL || !HK.VL.loadModel) return; const tok = ++view.tok, V = view;
    if (V.a) { V.sc.remove(V.a.root); V.a = null; }
    HK.VL.loadModel(M.model).then(d => {
      if (!view || view !== V || V.tok !== tok) return;
      const a = new HK.VL.Actor(d, { scale: (HK.VL.S || 1) * (M.sc || 1), names: { idle: ['st'], run: ['run', 'wlk'], move: ['run', 'wlk'], walk: ['wlk', 'run'] } });
      try { a.play('idle', true); a.update(16, false); } catch (e) {}
      a.root.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(a.root), sz = bb.getSize(new THREE.Vector3()), c = bb.getCenter(new THREE.Vector3());
      const H = Math.max(sz.y, a.height || 0, 60), L = Math.max(sz.x, sz.z, H);
      a.root.position.set(-c.x, -bb.min.y, -c.z); V.sc.add(a.root); V.a = a;
      const dist = L * 2.2; V.cam.position.set(0, H * 0.72, dist); V.cam.lookAt(0, H * 0.46, 0); V.cam.near = dist / 50; V.cam.far = dist * 6; V.cam.updateProjectionMatrix();
    }).catch(e => console.warn('hop_thuong: tải thú cưỡi', e));
  }
})(window.HK);
