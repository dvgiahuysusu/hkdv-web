/* =====================================================================
   phim_tao_nv.js — bản 284: thước phim 3D ở màn tạo / chọn nhân vật
   (1) Chọn môn phái: màn tối dần, sân khấu sương khói theo màu phái, nhân vật bước ra từ sương,
       tung tuyệt kỹ của phái (hiệu ứng thật), camera lia nửa vòng, tên phái thư pháp + câu châm ngôn.
       Đổi Nam / Nữ: làn sương bùng lên, nhân vật mới hiện ra (không chiếm màn hình).
   (2) Chọn nhân vật: mọi nhân vật của tài khoản cùng đứng trên bệ trống đồng (mô hình 3D thật);
       người đang chọn đứng trước, vòng sáng dưới chân, ra chiêu; bấm người khác thì hai người đổi chỗ bước đi.
       "Bắt Đầu Trò Chơi": nhân vật nhảy lên giữa mặt trống, trống bừng sáng, chớp trắng rồi vào làng.
   (3) Nhân vật mới (bấm "Tạo và vào làng"): phim mở đầu ~15 giây trong lúc tải bản đồ — mảnh trống đồng rực sáng,
       hồn người bay ngược các đời (Thăng Long, Văn Miếu, thành quách, đình làng, Lạc Long Quân · Âu Cơ),
       đáp xuống Văn Lang; vào làng thì người giao nhiệm vụ đầu (Lạc Nhi) đánh thức, nối thẳng vào nhiệm vụ đầu.
   Tắt: localStorage 'hk.phim' = '0'. Không sửa tao_nv_moi.js; cần 2 móc nhỏ trong game.js (HK.preHook, HK.preAPI).
   ===================================================================== */
(function (HK) {
  'use strict';
  if (!HK || HK._phim) return; HK._phim = true;
  const $ = id => document.getElementById(id), TAU = Math.PI * 2;
  const SK = () => HK.skills, API = () => HK.preAPI, started = () => !!(HK.game && HK.game.started);
  const off = () => { try { return localStorage.getItem('hk.phim') === '0'; } catch (_) { return false; } };
  // bản 330: màn chọn / tạo nhân vật — đứng thế chiến đấu (cầm vũ khí trên tay) thay cho thế đứng thường (đao Thánh Phủ, trượng Trúc Lâm bị đeo sau lưng)
  (function idleSt() { const A = HK.VL && HK.VL.Actor; if (!A) return setTimeout(idleSt, 200); if (A.prototype._idleSt) return; A.prototype._idleSt = true;
    const r0 = A.prototype.real; A.prototype.real = function (n) { if (n === 'idle' && !started()) { const k = r0.call(this, 'st'); if (k) return k; } return r0.call(this, n); }; })();
  // bản 333: màn chọn / tạo nhân vật — kéo ngang để xoay nhân vật (kiểm tra mô hình), nhấp đúp để về hướng cũ
  const DR = HK.dragYaw = { yaw: 0, on: false, x: 0, moved: false, id: null };
  (function dragRot() { const A = HK.VL && HK.VL.Actor; if (!A) return setTimeout(dragRot, 200); if (A.prototype._dragRot) return; A.prototype._dragRot = true;
    const u0 = A.prototype.update; A.prototype.update = function () { const r = u0.apply(this, arguments); if (DR.yaw && !started() && this.mesh) this.mesh.rotation.y = this.yaw + DR.yaw; return r; }; })();
  const UIQ = 'button,input,textarea,select,a,label,[role=button],[onclick],.fac,.slot,.sk,.btn';
  addEventListener('pointerdown', e => { if (started() || e.button > 0) return; const t = e.target; if (t && t.closest && t.closest(UIQ)) return;
    DR.on = true; DR.x = e.clientX; DR.moved = false; DR.id = e.pointerId; }, true);
  addEventListener('pointermove', e => { if (!DR.on || e.pointerId !== DR.id) return; const dx = e.clientX - DR.x;
    if (!DR.moved && Math.abs(dx) < 5) return; DR.moved = true; DR.x = e.clientX; DR.yaw += dx * 0.01; hint(false); }, true);
  const end = e => { if (DR.on && e.pointerId === DR.id) DR.on = false; };
  addEventListener('pointerup', end, true); addEventListener('pointercancel', end, true);
  addEventListener('click', e => { if (DR.moved) { DR.moved = false; e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  addEventListener('dblclick', e => { if (started()) return; const t = e.target; if (t && t.closest && t.closest(UIQ)) return; DR.yaw = 0; }, true);
  let hintEl = null, hintGone = false;
  function hint(on) { if (!on) { hintGone = true; if (hintEl) hintEl.style.opacity = 0; return; } if (hintGone) return;
    if (!hintEl) { hintEl = document.createElement('div'); hintEl.textContent = '⟲  Kéo ngang để xoay nhân vật';
      hintEl.style.cssText = 'position:fixed;left:50%;bottom:4%;transform:translateX(-50%);z-index:60;pointer-events:none;padding:4px 14px;border-radius:14px;background:rgba(20,10,6,.55);color:#f6e4bd;font:600 13px/1.4 system-ui,sans-serif;letter-spacing:.02em;transition:opacity .6s;opacity:0';
      document.body.appendChild(hintEl); }
    hintEl.style.opacity = .85; }
  setInterval(() => { if (started()) { DR.yaw = 0; DR.on = false; if (hintEl) hintEl.style.opacity = 0; } else if (!hintGone) { const v = ['crScr', 'selScr'].some(id => { const el = $(id); return el && !el.hidden && el.offsetParent !== null; }); if (v) hint(true); else if (hintEl) hintEl.style.opacity = 0; } }, 600);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
  const io = k => (k = clamp(k, 0, 1), k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2), out = k => 1 - Math.pow(1 - clamp(k, 0, 1), 3);
  const PCam = () => THREE.PerspectiveCamera.prototype;
  const nowMs = () => performance.now();

  const CSS = `
html.phimF #crn,html.phimF #crScr>*:not(#crn){opacity:0!important;pointer-events:none!important;transition:opacity .35s}
#crn{transition:opacity .45s}
#phimF,#phimMo{position:fixed;inset:0;z-index:60;pointer-events:none;font-family:var(--f-disp)}
#phimF .bar,#phimMo .bar{position:absolute;left:0;right:0;height:0;background:#000;transition:height .5s ease}
#phimF .bar.t,#phimMo .bar.t{top:0}#phimF .bar.b,#phimMo .bar.b{bottom:0}
#phimF.on .bar,#phimMo.on .bar{height:9vh}
#phimF .blk{position:absolute;inset:0;background:#000;opacity:0;transition:opacity .35s}
#phimF .blk.on{opacity:1}
#phimF .ttl{position:absolute;left:7vw;top:50%;transform:translateY(-50%);max-width:46vw;opacity:0;transition:opacity .7s,transform .9s;transform:translate(-18px,-50%)}
#phimF .ttl.on{opacity:1;transform:translate(0,-50%)}
#phimF .ttl .nm{font:700 clamp(54px,9vw,128px)/1 "Dancing Script",var(--f-disp);color:#fff3d2;letter-spacing:.01em;
  text-shadow:0 0 18px var(--fc,#ffd27a),0 0 42px var(--fc,#ffd27a),0 3px 0 rgba(0,0,0,.55)}
#phimF .ttl .rl{margin:.35em 0 0 .2em;font:700 clamp(14px,1.6vw,20px) var(--f-body);letter-spacing:.32em;text-transform:uppercase;color:#f5e3b5;opacity:.9;text-shadow:0 1px 3px #000}
#phimF .ttl .ln{width:min(340px,38vw);height:2px;margin:.9em 0 .8em .2em;background:linear-gradient(90deg,var(--fc,#ffd27a),transparent)}
#phimF .ttl .qt{margin-left:.2em;font:italic 600 clamp(17px,2vw,26px)/1.35 var(--f-disp);color:#fff;text-shadow:0 1px 4px #000,0 0 12px rgba(0,0,0,.6)}
#phimF .sk,#phimMo .sk{position:absolute;right:22px;bottom:calc(9vh + 14px);pointer-events:auto;cursor:pointer;border:1px solid rgba(255,235,190,.55);background:rgba(10,6,2,.55);color:#ffeec8;
  font:700 14px var(--f-body);padding:7px 16px;border-radius:999px;opacity:0;transition:opacity .4s}
#phimF.on .sk,#phimMo.on .sk{opacity:.85}
#phimF .sk:hover,#phimMo .sk:hover{opacity:1}
@media (max-aspect-ratio:1/1){#phimF .ttl{left:6vw;right:6vw;top:auto;bottom:calc(9vh + 70px);max-width:none;transform:translate(0,18px)}#phimF .ttl.on{transform:none}}
#phimW{position:fixed;inset:0;z-index:61;background:#fff;opacity:0;pointer-events:none;transition:opacity .6s}
#phimW.on{opacity:1}
html.phimMo body>*:not(#view):not(#phimMo):not(#phimW):not(script):not(style):not(link){visibility:hidden!important}
#phimMo .cap{position:absolute;left:50%;bottom:calc(9vh + 26px);transform:translate(-50%,8px);width:min(860px,88vw);text-align:center;opacity:0;transition:opacity .8s,transform .8s}
#phimMo .cap.on{opacity:1;transform:translate(-50%,0)}
#phimMo .cap b{display:block;font:700 clamp(26px,3.4vw,44px)/1.1 "Dancing Script",var(--f-disp);color:#ffe7a6;text-shadow:0 0 16px rgba(255,190,80,.8),0 2px 3px #000;margin-bottom:6px}
#phimMo .cap span{font:italic 600 clamp(16px,1.9vw,24px)/1.4 var(--f-disp);color:#fff;text-shadow:0 1px 4px #000,0 0 10px rgba(0,0,0,.7)}
#phimMo .ld{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font:700 18px var(--f-body);color:#7a5520;letter-spacing:.08em;opacity:0;transition:opacity .5s;z-index:2}
#phimMo .ld.on{opacity:1}
#phimMo .ld i{display:inline-block;width:10px;height:10px;border-radius:50%;background:#c9952e;margin-left:8px;animation:phimDot 1s infinite alternate}
@keyframes phimDot{to{opacity:.2;transform:scale(.6)}}
`;
  { const st = document.createElement('style'); st.id = 'phimCss'; st.textContent = CSS; document.head.appendChild(st); }

  // ---------- kết cấu dùng chung ----------
  const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t; };
  let GLOW = null, MIST = null;
  // quầng tròn trắng tô bằng mảng điểm ảnh (DataTexture), KHÔNG dùng gradient canvas:
  // Safari iOS rắc nhiễu màu vào gradient canvas, phần viền gần trong suốt thành đốm tím / xanh "hột hột" khi phóng to (chủ dự án báo 10/11)
  const radTex = (N, fa) => { const d = new Uint8Array(N * N * 4);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const r = Math.hypot(x + 0.5 - N / 2, y + 0.5 - N / 2) / (N / 2), o = (y * N + x) * 4; d[o] = d[o + 1] = d[o + 2] = 255; d[o + 3] = Math.round(255 * Math.max(0, Math.min(1, r >= 1 ? 0 : fa(r)))); }
    const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true; return t; };
  const seg = (r, st) => { for (let i = 0; i < st.length - 1; i++) { const A = st[i], B = st[i + 1]; if (r <= B[0]) return A[1] + (B[1] - A[1]) * (r - A[0]) / Math.max(1e-6, B[0] - A[0]); } return st[st.length - 1][1]; };
  const glowT = () => GLOW || (GLOW = radTex(128, r => seg(r, [[0, 1], [0.25, 0.55], [1, 0]])));
  const mistT = () => MIST || (MIST = tex(256, 256, (g) => {
    let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 26; i++) { const x = 60 + R() * 136, y = 70 + R() * 116, r = 30 + R() * 60, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.22)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }
  }));
  const hex = c => new THREE.Color(c || '#8fd3ff');
  const rgba = (c, a) => { const k = hex(c); return 'rgba(' + Math.round(k.r * 255) + ',' + Math.round(k.g * 255) + ',' + Math.round(k.b * 255) + ',' + a + ')'; };
  const say = (t, sex) => { try { const A = HK.audio; if (A && A.say && HK.CFG.voice !== false) A.say(t, { sex: sex || 'M' }); } catch (e) { } };
  const sfx = n => { try { HK.audio && HK.audio.play && HK.audio.play(n); } catch (e) { } };
  const unlock = () => { try { HK.audio && HK.audio.unlock && HK.audio.unlock(); } catch (e) { } };

  // ======================================================================
  // (1) THƯỚC PHIM CHỌN MÔN PHÁI
  // ======================================================================
  const QUOTE = {
    xichquy: 'Năm độc trong tay, vạn tà phải lùi.',
    phudong: 'Vươn vai một cái, giặc tan như tro.',
    thanco: 'Một phát nỏ thần, trăm tên cùng bay.',
    lackiem: 'Kiếm khí theo sông, chim Lạc theo gió.',
    thanthi: 'Nét bút thành sấm, câu thơ thành núi.',
    tranlinh: 'Ngũ hành một trận, quỷ thần khó qua.',
    thanhphu: 'Lửa thiêng Nghĩa Lĩnh, cháy mãi không tàn.',
    truclam: 'Tâm lặng như hồ, trượng vững như non.',
    bachthao: 'Trăm cỏ cứu người, một quạt định trận.'
  };
  const FF = { on: false, lastFac: null, lastSex: null, swap: null };
  let ffEl = null;
  function ffUI() {
    if (ffEl) return ffEl;
    ffEl = document.createElement('div'); ffEl.id = 'phimF';
    ffEl.innerHTML = '<div class="blk"></div><div class="bar t"></div><div class="bar b"></div><div class="ttl"><div class="nm"></div><div class="rl"></div><div class="ln"></div><div class="qt"></div></div><button type="button" class="sk">Bỏ qua ›</button>';
    document.body.appendChild(ffEl);
    ffEl.querySelector('.sk').addEventListener('click', e => { e.stopPropagation(); ffSkip(); });
    return ffEl;
  }
  const facOf = () => { const b = document.querySelector('#crFac .fac[aria-pressed="true"]'), s = document.querySelector('#crSex button[aria-pressed="true"]'); return b ? { fac: b.dataset.id, sex: s ? s.dataset.v : 'M' } : null; };
  const crOn = () => { const s = $('crScr'); return !!(s && !s.hidden && !started()); };
  const sigSkill = (F, route) => {
    const r = route || F.routes.m || Object.values(F.routes)[0]; if (!r) return null;
    const L = r.skills.map(id => SK().get(id)).filter(s => s && s.kind !== 'buff' && s.kind !== 'passive');
    L.sort((a, b) => (b.learn || 0) - (a.learn || 0)); return L.length ? L[0].id : r.skills[r.skills.length - 1];
  };
  let ffT = 0;
  function crCheck() {
    clearTimeout(ffT); ffT = setTimeout(() => {
      if (!crOn() || off()) { if (FF.on) ffEnd(true); if (!crOn()) { FF.lastFac = FF.lastSex = null; } return; }
      if (document.querySelector('#crn.s2')) return;   // bước đặt tên: không chiếu
      const c = facOf(); if (!c) return;
      if (c.fac !== FF.lastFac) { FF.lastFac = c.fac; FF.lastSex = c.sex; ffStart(c.fac, c.sex); }
      else if (c.sex !== FF.lastSex) { FF.lastSex = c.sex; if (FF.on) { FF.want = c.fac + c.sex; } else FF.swap = { want: c.fac + c.sex, t0: nowMs(), old: API() && API().PRE.u.model }; }
    }, 60);
  }
  const keyMatch = (k, want) => !!k && k.slice(0, want.length - 1) === want.slice(0, -1) && k.slice(-1) === want.slice(-1);

  function ffStart(fac, sex) {
    if (!API() || !HK.FACTIONS[fac]) return;
    if (FF.on) ffRestore();
    const F = HK.FACTIONS[fac];
    Object.assign(FF, { on: true, fac, sex, want: fac + sex, t: 0, stage: null, ready: false, t0: 0, cast: false, titled: false, out: false, puff: false, turned: false, F });
    unlock(); const el = ffUI(); el.style.setProperty('--fc', F.color || '#ffd27a');
    el.querySelector('.nm').textContent = F.name;
    const O = (HK.FAC_ORDER || []).find(o => o.id === fac) || {};
    el.querySelector('.rl').textContent = [O.weapon, O.role].filter(Boolean).join(' · ');
    el.querySelector('.qt').textContent = '“' + (QUOTE[fac] || (F.lore || '').split('.')[0] + '.') + '”';
    el.querySelector('.ttl').classList.remove('on');
    el.querySelector('.blk').classList.add('on'); el.classList.add('on'); document.documentElement.classList.add('phimF');
  }
  function ffSkip() { if (!FF.on) return; if (!FF.ready) { ffEnd(true); return; } const f = FF.t - FF.t0; if (f < 5600) FF.t = FF.t0 + 5600; }
  function ffEnd(now) {
    if (!FF.on) return; FF.on = false;
    const el = ffUI(); el.querySelector('.ttl').classList.remove('on');
    ffRestore();
    el.querySelector('.blk').classList.add('on');
    setTimeout(() => { if (!FF.on) { el.querySelector('.blk').classList.remove('on'); el.classList.remove('on'); document.documentElement.classList.remove('phimF'); } }, now ? 60 : 120);
  }
  // sân khấu: nền tối pha màu phái, mặt trống phát sáng dưới chân, sương bò, đốm lửa bay
  function ffStage() {
    const R = HK.R, sc = R.scene, P = API().PRE, F = FF.F, col = hex(F.color);
    const S = FF.stage = { sv: { bg: sc.background, fog: sc.fog ? { c: sc.fog.color.clone(), n: sc.fog.near, f: sc.fog.far } : null, pg: P.g.visible } };
    const c2 = col.clone().multiplyScalar(0.28);
    sc.background = tex(512, 512, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#040306'); gr.addColorStop(0.55, rgba('#' + c2.getHexString(), 1)); gr.addColorStop(1, '#050304'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      const rg = g.createRadialGradient(w * 0.62, h * 0.42, 10, w * 0.62, h * 0.42, w * 0.55); rg.addColorStop(0, rgba(F.color, 0.45)); rg.addColorStop(1, rgba(F.color, 0)); g.fillStyle = rg; g.fillRect(0, 0, w, h);
      // dãy núi mực xa
      let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
      for (const [y0, a, amp] of [[0.6, 0.22, 60], [0.68, 0.35, 44], [0.76, 0.6, 30]]) {
        g.fillStyle = 'rgba(4,3,6,' + a + ')'; g.beginPath(); g.moveTo(0, h);
        for (let x = 0; x <= w; x += 16) g.lineTo(x, h * y0 - Math.abs(Math.sin(x * 0.011 + y0 * 9)) * amp - r() * amp * 0.3);
        g.lineTo(w, h); g.fill();
      }
    });
    if (sc.fog) { sc.fog.color.copy(c2); sc.fog.near = 2200; sc.fog.far = 6400; }
    P.g.visible = false;
    const G = S.g = new THREE.Group(); G.name = 'phimStage';
    // mặt trống đồng phát sáng
    const dt = tex(1024, 1024, (g, w) => { HK.drawDrum(g, w, rgba(F.color, 0.95), null); g.globalCompositeOperation = 'destination-in'; const m = g.createRadialGradient(w / 2, w / 2, w * 0.18, w / 2, w / 2, w / 2); m.addColorStop(0, 'rgba(0,0,0,1)'); m.addColorStop(0.75, 'rgba(0,0,0,.7)'); m.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = m; g.fillRect(0, 0, w, w); });
    const disc = new THREE.Mesh(new THREE.CircleGeometry(620, 72), new THREE.MeshBasicMaterial({ map: dt, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, opacity: 0 }));
    disc.rotation.x = -Math.PI / 2; disc.position.y = 1; G.add(disc); S.disc = disc;
    const base = new THREE.Mesh(new THREE.CircleGeometry(1400, 48), new THREE.MeshBasicMaterial({ color: c2.clone().multiplyScalar(0.45), fog: true }));
    base.rotation.x = -Math.PI / 2; base.position.y = -1; G.add(base);
    const sh = new THREE.Mesh(new THREE.CircleGeometry(700, 48), new THREE.ShadowMaterial({ opacity: 0.45 })); sh.rotation.x = -Math.PI / 2; sh.position.y = 2; sh.receiveShadow = true; G.add(sh);
    // sương
    S.mist = [];
    for (let i = 0; i < 18; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: mistT(), transparent: true, depthWrite: false, opacity: 0, color: col.clone().lerp(new THREE.Color(1, 1, 1), 0.45).multiplyScalar(0.75), fog: false }));
      const a = Math.random() * TAU, r = 160 + Math.random() * 560, s = 260 + Math.random() * 300;
      sp.position.set(Math.cos(a) * r, 10 + Math.random() * 70, Math.sin(a) * r - 160); sp.scale.set(s * 1.9, s * 0.8, 1);
      sp.userData = { a, r, v: (Math.random() - 0.5) * 0.00012, o: 0.07 + Math.random() * 0.08, y: sp.position.y }; G.add(sp); S.mist.push(sp);
    }
    // đốm sáng bay lên
    const N = 160, pos = new Float32Array(N * 3), seed = [];
    for (let i = 0; i < N; i++) { seed.push([Math.random() * TAU, 60 + Math.random() * 700, Math.random() * 600, 0.03 + Math.random() * 0.07]); }
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    S.emb = new THREE.Points(pg, new THREE.PointsMaterial({ map: glowT(), size: 16, color: col.clone().lerp(new THREE.Color(1, 0.9, 0.6), 0.5), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.9, fog: false }));
    S.emb.userData.seed = seed; G.add(S.emb);
    // ánh sáng: viền màu phái phía sau, đèn ấm phía trước
    const rim = new THREE.PointLight(col, 1.6, 1500); rim.position.set(80, 300, -320); G.add(rim);
    const key = new THREE.PointLight(0xffe2b0, 0.9, 1800); key.position.set(-380, 420, 520); G.add(key);
    sc.add(G);
  }
  function ffRestore() {
    const S = FF.stage; FF.stage = null; const P = API() && API().PRE;
    if (S) {
      const sc = HK.R.scene; if (S.g.parent) S.g.parent.remove(S.g);
      if (sc.background && sc.background.isTexture && sc.background !== S.sv.bg) sc.background.dispose();
      sc.background = S.sv.bg; if (sc.fog && S.sv.fog) { sc.fog.color.copy(S.sv.fog.c); sc.fog.near = S.sv.fog.n; sc.fog.far = S.sv.fog.f; }
      if (P) P.g.visible = S.sv.pg;
      S.g.traverse(o => { if (o.material) { if (o.material.map && o.material.map !== GLOW && o.material.map !== MIST) o.material.map.dispose(); o.material.dispose(); } if (o.geometry) o.geometry.dispose(); });
    }
    if (P && P.u.model) { const u = P.u; u.x = u.z = 0; u.theta = 0.35; u.model.face(0.35); u.model.root.position.set(0, 0, 0); u.model.root.visible = true; u.model.play('idle', true); P.t = 1600; }
    try { HK.R.camera.clearViewOffset(); } catch (e) { }
  }
  function ffTick(dt, P) {
    FF.t += dt; const t = FF.t, u = P.u, R = HK.R, cam = R.camera;
    if (!crOn()) { ffEnd(true); return; }
    if (!FF.stage && t >= 360) { ffStage(); HK.fxOk = true; }
    if (!FF.stage) return;
    const narrow = innerWidth / innerHeight < 1;
    const camAt = (yaw, dist, h, ly, lx, lz) => { if (R.setK) R.setK(1); dist *= narrow ? 1.55 : 1; lx = lx || 0; lz = lz || 0; cam.position.set(lx + Math.sin(yaw) * dist, h, lz + Math.cos(yaw) * dist); cam.lookAt(lx, ly, lz); PCam().clearViewOffset.call(cam); };
    R.sun.position.set(-300, 900, 500); R.sun.target.position.set(0, 0, 0);
    const S = FF.stage;
    // chờ mô hình phái mới (tối đa 4,5 giây)
    if (!FF.ready) {
      if ((u.model && keyMatch(u.model.__k, FF.want)) || t > 4800) { FF.ready = true; FF.t0 = t; ffUI().querySelector('.blk').classList.remove('on'); sfx('open'); }
      else { if (u.model) u.model.root.visible = false; camAt(-1.0, 1500, 110, 140); return; }
    }
    const f = t - FF.t0, m = u.model;
    // nhân vật bước ra từ sương
    if (m) {
      if (m.__k !== FF.lastK) { FF.lastK = m.__k; if (f > 400) { HK.fx.burst && HK.fx.burst(u.x, 80, u.z, { tex: 'glow', color: 0xffffff, color2: hex(FF.F.color).getHex(), n: 26, size: 90, sp0: 0.05, sp1: 0.2, up0: 0.02, up1: 0.12, life: 900, r0: 80, force: true }); } }
      m.root.visible = f > 260;
      if (f < 1500) {
        const k = out(f / 1500); u.x = 0; u.z = lerp(-340, 0, k); u.theta = 0; m.face(0); if (!m.cur || m.cur.name !== 'walk') m.play('walk', true);
        if (f > 300 && !FF.puff) { FF.puff = true; HK.fx.burst && HK.fx.burst(0, 60, -340, { tex: 'glow', color: 0xffffff, color2: hex(FF.F.color).getHex(), n: 30, size: 110, sp0: 0.04, sp1: 0.16, up0: 0.01, up1: 0.08, life: 1200, r0: 120, force: true }); }
      } else if (!FF.cast && f > 1650) {
        FF.cast = true; const id = sigSkill(FF.F, P.route);
        const th = FF.th = Math.PI - 0.3; u.x = 0; u.z = 0; u.theta = th; m.face(th);   // tung chiêu vào chiều sâu (camera sau lưng), chữ tên phái bên trái không bị che
        try { if (id) { const s = SK().get(id); SK().cast({ u, dmg: false, aspd: 1 }, id, s && s.kind === 'buff' ? null : { x: Math.sin(th) * 380, z: Math.cos(th) * 380, alive: false }); } } catch (e) { console.warn('phim cast', e); }
        if (HK.fx.ring) HK.fx.ring(0, 0, { r: 520, dur: 1400, color: 0xffffff, color2: hex(FF.F.color).getHex(), grow: 0.5 });
      } else if (f >= 1500 && f < 1650) { if (m.cur && m.cur.name === 'walk') m.play('idle', true); u.z = 0; }
      if (FF.cast && !SK().lunging(u) && f > 4200) { u.x *= 0.9; u.z *= 0.9; if (!FF.turned && (!m.cur || m.cur.name === 'idle')) { FF.turned = true; u.theta = 0.6; m.face(0.6); } }
      m.update(dt); m.root.position.set(u.x, 0, u.z);
    }
    // sân khấu
    S.disc.material.opacity = clamp((f - 200) / 1400, 0, 1) * (0.75 + 0.25 * Math.sin(t * 0.004)); S.disc.rotation.z += dt * 0.00006;
    for (const sp of S.mist) { const d = sp.userData; d.a += d.v * dt; sp.position.x = Math.cos(d.a) * d.r; sp.position.z = Math.sin(d.a) * d.r - 160; const thick = f < 1200 ? 2.6 - f / 700 : 0.9; sp.material.opacity = d.o * clamp(f / 500, 0, 1) * thick; }
    { const a = S.emb.geometry.attributes.position, sd = S.emb.userData.seed; for (let i = 0; i < sd.length; i++) { const q = sd[i]; q[2] += q[3] * dt; if (q[2] > 700) q[2] = 0; q[0] += dt * 0.0002; a.setXYZ(i, Math.cos(q[0]) * q[1], q[2], Math.sin(q[0]) * q[1] - 100); } a.needsUpdate = true; }
    // camera: lùi xa thấp → tiến lại → lia nửa vòng quanh nhân vật
    if (f < 1500) { const k = io(f / 1500); camAt(lerp(-1.05, -0.45, k), lerp(1500, 1000, k), lerp(110, 190, k), 150); }
    else if (f < 3900) { const k = io((f - 1500) / 2400), sx = narrow ? 0 : -1; camAt(lerp(-0.45, 0.12, k), lerp(1000, 1500, k), lerp(190, 340, k), 160, sx * lerp(0, 300, k), lerp(0, -260, k)); }
    else { const k = io((f - 3900) / 2100), sx = narrow ? 0 : -1; camAt(lerp(0.12, 0.7, k), lerp(1500, 980, k), lerp(340, 230, k), 150, sx * lerp(300, 190, k), lerp(-260, 0, k)); }
    // chữ tên phái
    const el = ffUI();
    if (!FF.titled && f > 2300) { FF.titled = true; el.querySelector('.ttl').classList.add('on'); sfx('chime'); }
    if (!FF.out && f > 5600) { FF.out = true; el.querySelector('.ttl').classList.remove('on'); el.querySelector('.blk').classList.add('on'); }
    if (f > 6000) ffEnd(false);
  }
  function swapTick(P) {   // đổi giới tính: sương bùng lên quanh nhân vật mới
    const w = FF.swap, m = P.u.model; if (!w) return;
    if (nowMs() - w.t0 > 5000) { FF.swap = null; return; }
    if (m && m !== w.old && keyMatch(m.__k, w.want)) {
      FF.swap = null; const F = HK.FACTIONS[w.want.slice(0, -1)] || {}, c = hex(F.color).getHex(), u = P.u;
      HK.fxOk = true; FF.fxTo = nowMs() + 1300;
      if (HK.fx.burst) { HK.fx.burst(u.x, 90, u.z, { tex: 'glow', color: 0xffffff, color2: c, n: 34, size: 120, sp0: 0.05, sp1: 0.2, up0: 0.02, up1: 0.1, life: 1100, r0: 90, force: true }); HK.fx.burst(u.x, 30, u.z, { tex: 'glow', color: c, color2: 0xffffff, n: 20, size: 60, sp0: 0.08, sp1: 0.25, up0: 0.05, up1: 0.2, life: 900, r0: 40, force: true }); }
      if (HK.fx.ring) HK.fx.ring(u.x, u.z, { r: 360, dur: 900, color: 0xffffff, color2: c, grow: 0.6 });
      if (HK.fx.flash) HK.fx.flash(u.x, 120, u.z, { size: 320, dur: 420, color: c });
      sfx('open');
    }
  }

  // ======================================================================
  // (2) MÀN CHỌN NHÂN VẬT: mọi nhân vật của tài khoản trên bệ trống đồng
  // ======================================================================
  const SEL = { on: false, g: null, A: {}, go: null, pass: false, ring: null };
  const selOn = () => { const s = $('selScr'); return !!(s && !s.hidden && !started() && !off()); };
  const keyOf = c => c.name + '|' + c.fac + '|' + c.lp + '|' + c.sex;
  const FRONT = { x: 0, z: 40, y: 0, s: 1.3 };
  // bản 288: người chờ đứng trên một tảng đá nhỏ giữa hồ (phía sau, lệch phải bệ trống) — không còn đứng sau lưng người đang chọn
  const ROCK = { x: 250, z: -740, top: 19, s: 0.8 };   // bè tre giữa hồ (tên ROCK giữ lại cho gọn)   // s: cỡ người đứng trên đá (thu nhỏ cho khớp phối cảnh tranh hồ)
  const ROCK_SLOT = [[0, 0], [-82, 16], [82, 16], [-41, -40], [41, -40], [0, 48]];
  function spots(n) {   // chỗ đứng trên đá cho n − 1 người chờ
    const L = [];
    for (let j = 0; j < n - 1; j++) { const o = ROCK_SLOT[j % ROCK_SLOT.length]; L.push({ x: ROCK.x + o[0], z: ROCK.z + o[1], y: ROCK.top, s: ROCK.s, rock: true }); }
    return L;
  }
  // bè tre (chủ dự án 10/11: thay tảng đá): 11 cây tre dài nằm song song, hai thanh ngang buộc dây mây; dập dềnh nhẹ
  let BAMBOO_T = null;
  function bambooTex() {
    if (BAMBOO_T) return BAMBOO_T;
    BAMBOO_T = tex(512, 64, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2b3324'); g.addColorStop(0.35, '#8a9568'); g.addColorStop(0.5, '#a9b07c'); g.addColorStop(0.7, '#6d7650'); g.addColorStop(1, '#232a1d');
      c.fillStyle = g; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 70; i++) { c.fillStyle = 'rgba(40,46,30,' + (0.05 + Math.random() * 0.1) + ')'; c.fillRect(Math.random() * w, Math.random() * h, 20 + Math.random() * 60, 1); }   // thớ tre
      for (let x = 30; x < w; x += 92 + Math.random() * 20) { c.fillStyle = 'rgba(30,34,22,.75)'; c.fillRect(x, 0, 3, h); c.fillStyle = 'rgba(200,205,160,.35)'; c.fillRect(x + 3, 0, 2, h); }   // mắt tre
    });
    return BAMBOO_T;
  }
  function raftMesh() {
    const G = new THREE.Group(), L = 300, n = 11, r = 9.5, t = bambooTex();
    const mat = new THREE.MeshBasicMaterial({ map: t, color: 0x9aa6bf, fog: false });   // nhuộm ánh trăng xanh
    const rope = new THREE.MeshBasicMaterial({ color: 0x3a3022, fog: false });
    for (let i = 0; i < n; i++) {
      const len = L * (0.93 + ((i * 37) % 11) / 110), cyl = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 10, 1), mat);
      cyl.rotation.z = Math.PI / 2; cyl.position.set(((i * 53) % 7 - 3) * 2.2, r * 0.95, (i - (n - 1) / 2) * r * 1.95); G.add(cyl);
    }
    for (const sx of [-0.36, 0.36]) {   // thanh ngang + dây buộc
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, n * r * 2.05, 8), mat); bar.rotation.x = Math.PI / 2; bar.position.set(sx * L, r * 1.95 + 5, 0); G.add(bar);
      for (let i = 0; i < n; i += 2) { const k = new THREE.Mesh(new THREE.TorusGeometry(8.5, 1.6, 4, 10), rope); k.position.set(sx * L, r * 1.5, (i - (n - 1) / 2) * r * 1.95); k.rotation.y = Math.PI / 2; G.add(k); }
    }
    G.position.set(ROCK.x, 0, ROCK.z); G.rotation.y = 0.12; return G;
  }
  function selBuild() {
    kcPrefetch();
    if (SEL.g) return; const g = SEL.g = new THREE.Group(); g.name = 'phimSel'; HK.R.scene.add(g);
    const rt = radTex(256, r => { const q = (r * 128 - 60) / 68; return q < 0 ? 0 : seg(q, [[0, 0], [0.72, 0.9], [0.82, 0.35], [1, 0]]); });   // vòng sáng (không gradient canvas)
    SEL.ring = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), new THREE.MeshBasicMaterial({ map: rt, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffd890, fog: false }));
    SEL.ring.rotation.x = -Math.PI / 2; SEL.ring.position.y = 2; g.add(SEL.ring);
    const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffd890, opacity: 0.35, fog: false }));
    gl.scale.set(300, 420, 1); gl.position.y = 150; g.add(gl); SEL.glow = gl;
    // tảng đá giữa hồ + gợn nước quanh chân đá
    SEL.raft = raftMesh(); g.add(SEL.raft);
    const wr = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: rt, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0x8fb8e8, opacity: 0.32, fog: false }));
    wr.rotation.x = -Math.PI / 2; wr.position.set(ROCK.x, 1, ROCK.z); g.add(wr); SEL.ripple = wr;
  }
  // khinh công (bản 289): nhún lấy đà → lướt trên mặt hồ, người đổ về trước, đạp nước một lần giữa chừng → đáp, thủ thế
  // (gói động tác không có 'jump': dùng 'st' lúc nhún / đáp và 'run' tăng tốc lúc lướt, kiểu "thủy thượng phiêu")
  const SPL = [];
  function splash(x, z, big) {
    if (!SEL.g || !SEL.ring) return;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: SEL.ring.material.map, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xbfe0ff, opacity: 0.7, fog: false }));
    m.rotation.x = -Math.PI / 2; m.position.set(x, 1.5, z); SEL.g.add(m); SPL.push({ m, t: 0, big: big ? 1.5 : 1 });
    if (HK.fx.burst) HK.fx.burst(x, 6, z, { tex: 'glow', color: 0xeaf6ff, color2: 0x8fc4ff, n: big ? 16 : 10, size: 34, sp0: 0.04, sp1: 0.12, up0: 0.06, up1: 0.16, life: 560, r0: 18, force: true });
  }
  function splashTick(dt) {
    for (let i = SPL.length - 1; i >= 0; i--) { const S = SPL[i]; S.t += dt; const k = S.t / 650;
      if (k >= 1) { SEL.g && SEL.g.remove(S.m); S.m.geometry.dispose(); S.m.material.dispose(); SPL.splice(i, 1); continue; }
      const q = (40 + 170 * out(k)) * S.big; S.m.scale.set(q * 1.3, q, 1); S.m.material.opacity = 0.7 * (1 - k); }
  }
  // động tác khinh công mượn từ gói Lạc Kiếm (r32 · k1894: nhún, lộn nhào, phi thân — chủ dự án chọn lại kiểu này 10/11 sau khi thử k1897; bỏ vệt trắng, thêm bóng mờ) — cùng bộ xương nên thân nào cũng dùng được
  const KC = {};
  function kcBody(m) { const k = m && m.d && m.d.key; return k === 'body2' ? 2 : k === 'body3' ? 3 : 0; }   // bản 358: theo khoá thân
  function kcPrefetch() {
    if (KC.p || !HK.VL || !HK.VL.loadPack) return; KC.p = 1;
    for (const b of [0, 2, 3]) HK.VL.loadPack(32, b).then(P => { const A = P && (P.anims || P)['k1894']; if (A && A.frames) KC[b] = A; }).catch(() => 0);
  }
  function kcAttach(m) {
    const A = KC[kcBody(m)]; if (!A) return false;
    if (!m.extra || !m.extra.__kc) { const e = Object.create(m.extra || null); e.kc_phithan = A; e.__kc = 1; m.extra = e; }
    return true;
  }
  // sau khi động tác cập nhật tư thế: chụp bóng mờ nếu đến lượt
  function kcPost(a) {
    const L = a.leap; if (!L || !L.kc) return;
    if (L.ghost) { L.ghost = 0; ghost(a); }
  }
  // bóng mờ (tàn ảnh) của nhân vật khi phi thân: chụp tư thế hiện tại thành bóng xanh nhạt rồi mờ dần
  const GH = [];
  function ghost(a) {
    const m = a.m; if (!SEL.g || GH.length > 14) return;
    m.root.updateMatrixWorld(true);
    const bones = m.bones.map(b => { const n = new THREE.Bone(); n.matrixAutoUpdate = false; n.matrix.copy(b.matrix); return n; });
    const holder = new THREE.Group(); holder.matrixAutoUpdate = false; holder.matrix.copy(m.mesh.matrixWorld);
    const mat = new THREE.MeshBasicMaterial({ color: 0x9cc9ff, transparent: true, opacity: 0.42, depthWrite: false, fog: false }); mat.skinning = true;
    const add = src => {
      const ms = Array.isArray(src.material) ? src.material.map(x => x && x.visible === false ? x : mat) : mat;
      const g = new THREE.SkinnedMesh(src.geometry, ms); g.frustumCulled = false; g.matrixAutoUpdate = false;
      holder.add(g); return g;
    };
    const parts = [m.mesh]; m.mesh.children.forEach(c => { if (c.isSkinnedMesh && c.visible) parts.push(c); });
    const gs = parts.map(add); const host = gs[0]; bones.forEach(b => host.add(b));
    const sk = new THREE.Skeleton(bones, m.mesh.skeleton.boneInverses);
    gs.forEach(g => g.bind(sk, new THREE.Matrix4()));
    SEL.g.add(holder); holder.updateMatrixWorld(true); GH.push({ holder, mat, t: 0 });
  }
  function ghostTick(dt) {
    for (let i = GH.length - 1; i >= 0; i--) { const G = GH[i]; G.t += dt; const k = G.t / 420;
      if (k >= 1 || !SEL.g) { if (G.holder.parent) G.holder.parent.remove(G.holder); G.mat.dispose(); GH.splice(i, 1); continue; }
      G.mat.opacity = 0.42 * (1 - k) * (1 - k); }
  }
  function leapStart(a) {
    const u = a.u, h = a.home, d = Math.hypot(h.x - u.x, h.z - u.z);
    a.leap = { x0: u.x, z0: u.z, y0: a.y || 0, x1: h.x, z1: h.z, y1: h.y || 0, s0: a.sc || 1.3, s1: h.s || 1.3, t: 0, dur: Math.min(1500, 820 + d * 0.5), hops: d > 480 ? 2 : 1, H: Math.min(150, 70 + d * 0.09), tr: 0, ph: 0, hop: 0 };
    a.casting = false; u.theta = Math.atan2(h.x - u.x, h.z - u.z); a.m.face(u.theta);
    if (kcAttach(a.m)) {   // phi thân thật: thời gian động tác kéo giãn theo quãng bay
      const L = a.leap; L.kc = 1; L.dur = Math.min(1700, 900 + d * 0.7); L.H = Math.min(230, 90 + d * 0.15); L.gh = 0;
      a.m.play('kc_phithan', false); a.m.rate = 0; a.m.t = 0; sfx('jump'); splash(u.x, u.z, false); return;
    }
    a.m.play('st', true);
  }
  const PRE_K = 0.13, POST_K = 0.12, LAX = new THREE.Vector3();
  function leapTick(a, dt) {
    const L = a.leap, u = a.u, m = a.m; L.t += dt;
    // đổi đích giữa chừng (bấm người khác lúc đang lướt)
    if (L.kc && (a.home.x !== L.x1 || a.home.z !== L.z1)) { const k0 = Math.min(1, L.t / L.dur), e0 = k0 * k0 * (3 - 2 * k0); L.x0 = (u.x - e0 * a.home.x) / Math.max(0.05, 1 - e0); L.z0 = (u.z - e0 * a.home.z) / Math.max(0.05, 1 - e0); L.x1 = a.home.x; L.z1 = a.home.z; L.y1 = a.home.y || 0; L.s1 = a.home.s || 1.3; m.face(Math.atan2(L.x1 - u.x, L.z1 - u.z)); }
    else if (a.home.x !== L.x1 || a.home.z !== L.z1) { const k0 = Math.min(1, L.t / L.dur); L.x0 = u.x; L.z0 = u.z; L.y0 = a.y; L.s0 = a.sc; L.x1 = a.home.x; L.z1 = a.home.z; L.y1 = a.home.y || 0; L.s1 = a.home.s || 1.3; L.t = PRE_K * 800; L.dur = 800; L.hops = 1; L.H = 80; L.hop = 0; if (k0 < PRE_K) L.ph = 0; u.theta = Math.atan2(L.x1 - u.x, L.z1 - u.z); m.face(u.theta); }
    const k = Math.min(1, L.t / L.dur);
    if (L.kc) {
      const A = m.cur && m.cur.a, D = A ? A.frames * A.interval : 500;
      // nhún + lộn nhào nhanh (0–30% thời gian ↔ 0–36% chiêu), phi thân giãn dài (30–88% ↔ 36–86%), rồi đáp
      const w = k < 0.3 ? k / 0.3 * 0.36 : k < 0.88 ? 0.36 + (k - 0.3) / 0.58 * 0.5 : 0.86 + (k - 0.88) / 0.12 * 0.14;
      m.t = Math.min(0.985, w) * D; m.rate = 0;
      const e = k * k * (3 - 2 * k);
      u.x = lerp(L.x0, L.x1, e); u.z = lerp(L.z0, L.z1, e); a.sc = lerp(L.s0, L.s1, e); m.root.scale.setScalar(a.sc);
      a.y = lerp(L.y0, L.y1, e) + Math.sin(Math.PI * k) * L.H;
      L.gh -= dt; if (k > 0.04 && k < 0.95 && L.gh <= 0) { L.gh = 70; L.ghost = 1; }   // bóng mờ: chụp sau khi động tác cập nhật (kcPost)
      if (k >= 1) {
        a.leap = null; a.y = L.y1; a.sc = L.s1; m.root.scale.setScalar(a.sc); u.x = L.x1; u.z = L.z1; a.arr = 0; m.rate = 1; m.mesh.position.set(0, 0, 0);
        splash(u.x, u.z, true); if (a.sel) sfx('drum');
        if (HK.fx.burst) HK.fx.burst(u.x, 8 + L.y1, u.z, { tex: 'glow', color: 0xffffff, color2: 0xa8d4ff, n: 18, size: 60, sp0: 0.05, sp1: 0.15, up0: 0.01, up1: 0.05, life: 650, r0: 40, force: true });
        u.theta = camTheta(u.x, u.z); m.face(u.theta); m.play('idle', true); if (a.sel) a.cd = 1400;
      }
      return;
    }
    let lean = 0;
    if (k < PRE_K) {   // nhún lấy đà
      const q = k / PRE_K; a.y = L.y0 - 9 * Math.sin(Math.PI * q);
    } else if (k < 1 - POST_K) {   // lướt
      if (L.ph === 0) { L.ph = 1; m.play('run', true, null, 1.75); sfx('jump'); splash(u.x, u.z, false); }
      const f = (k - PRE_K) / (1 - PRE_K - POST_K), e = f * f * (3 - 2 * f);
      u.x = lerp(L.x0, L.x1, e); u.z = lerp(L.z0, L.z1, e); a.sc = lerp(L.s0, L.s1, e); m.root.scale.setScalar(a.sc);
      const seg = Math.min(L.hops - 1e-6, e * L.hops), j = Math.floor(seg), loc = seg - j;
      if (j > L.hop) { L.hop = j; splash(u.x, u.z, false); sfx('step'); }   // đạp nước
      const base = lerp(L.y0, L.y1, e), hh = L.H * (j === 0 ? 1 : 0.75);
      a.y = base + Math.sin(Math.PI * loc) * hh * (L.hops > 1 && j === 0 ? 1 : 1);
      lean = 0.42 * Math.pow(Math.sin(Math.PI * Math.min(1, f * 1.15)), 0.6);
      L.tr -= dt; if (L.tr <= 0 && HK.fx.burst) { L.tr = 55; HK.fx.burst(u.x, a.y + 70 * a.sc, u.z, { tex: 'glow', color: 0xf2f8ff, color2: 0x9cc8ff, n: 2, size: 30, sp0: 0.002, sp1: 0.01, up0: 0, up1: 0.006, life: 380, r0: 14, force: true }); }
    } else {   // đáp, thủ thế
      if (L.ph === 1) { L.ph = 2; u.x = L.x1; u.z = L.z1; a.sc = L.s1; m.root.scale.setScalar(a.sc); m.play('st', true); splash(u.x, u.z, true); if (a.sel) sfx('drum');
        if (HK.fx.burst) HK.fx.burst(u.x, 8 + L.y1, u.z, { tex: 'glow', color: 0xffffff, color2: 0xa8d4ff, n: 18, size: 60, sp0: 0.05, sp1: 0.15, up0: 0.01, up1: 0.05, life: 650, r0: 40, force: true }); }
      const q = (k - (1 - POST_K)) / POST_K; a.y = L.y1 - 10 * Math.sin(Math.PI * Math.min(1, q * 1.4));
    }
    { const dx = L.x1 - L.x0, dz = L.z1 - L.z0, n = Math.hypot(dx, dz) || 1; LAX.set(dz / n, 0, -dx / n); m.root.quaternion.setFromAxisAngle(LAX, lean); }   // đổ người về hướng lướt
    if (k >= 1) {
      a.leap = null; a.y = L.y1; a.sc = L.s1; m.root.scale.setScalar(a.sc); m.root.quaternion.identity(); u.x = L.x1; u.z = L.z1; a.arr = 0;
      u.theta = camTheta(u.x, u.z); m.face(u.theta); m.play('idle', true); if (a.sel) a.cd = 1400;
    }
  }
  function selClear() {
    if (!SEL.on) return; SEL.on = false;
    if (SEL.g && SEL.g.parent) SEL.g.parent.remove(SEL.g);
    SEL.g = null; SEL.A = {}; SEL.go = null;
    const P = API() && API().PRE; if (P && P.u.model) { P.u.model.root.visible = true; P.t = 1200; }
  }
  function camTheta(x, z) { const c = HK.R.camera.position; return Math.atan2(c.x - x, c.z - z); }
  function selTick(dt, P) {
    const api = API(); if (!api) return;
    SEL.on = true; selBuild();
    if (P.u.model) P.u.model.root.visible = false; P.t = 1e9;   // ẩn nhân vật xem trước đơn lẻ của game
    const chars = api.chars() || [], idx = Math.min(api.sel(), chars.length - 1), keys = chars.map(keyOf);
    // nạp mô hình từng nhân vật
    for (let i = 0; i < chars.length; i++) {
      const c = chars[i], k = keys[i]; if (SEL.A[k] || !HK.FACTIONS[c.fac]) continue;
      const a = SEL.A[k] = { c, m: null, u: { x: 0, z: -150, theta: 0, model: null }, cd: 1800, si: 0 };
      api.makeHero(c.fac, c.lp, c.sex).then(m => { if (SEL.A[k] !== a || !SEL.g) return; a.m = a.u.model = m; SEL.g.add(m.root); const sp = a.home || FRONT; a.sc = sp.s || 1.3; m.root.scale.setScalar(a.sc); a.u.x = sp.x; a.u.z = sp.z; a.y = sp.y || 0; a.u.theta = camTheta(sp.x, sp.z); m.face(a.u.theta); m.yaw = m.wantYaw; m.root.position.set(a.u.x, a.y || 0, a.u.z);
        HK.fx.burst && HK.fx.burst(a.u.x, 90 + (a.y || 0), a.u.z, { tex: 'glow', color: 0xffffff, color2: 0x9fd4ff, n: 18, size: 90, sp0: 0.04, sp1: 0.14, up0: 0.02, up1: 0.1, life: 900, r0: 70, force: true }); }).catch(e => console.warn('phim sel', e));
    }
    for (const k in SEL.A) if (!keys.includes(k)) { const a = SEL.A[k]; if (a.m && a.m.root.parent) a.m.root.parent.remove(a.m.root); delete SEL.A[k]; }
    // chỗ đứng
    const back = spots(chars.length); let j = 0;
    keys.forEach((k, i) => { const a = SEL.A[k]; if (!a) return; a.sel = i === idx; a.home = a.sel ? FRONT : back[j++]; });
    const selA = SEL.A[keys[idx]];
    for (const k in SEL.A) {
      const a = SEL.A[k], m = a.m, u = a.u; if (!m) continue;
      if (SEL.go && a === SEL.go.a) continue;
      const lung = SK().lunging(u), dx = a.home.x - u.x, dz = a.home.z - u.z, d = Math.hypot(dx, dz);
      if (a.leap) { leapTick(a, dt); m.update(dt); kcPost(a); m.root.position.set(u.x, a.y || 0, u.z); continue; }
      if (!lung && d > 260) { leapStart(a); m.update(dt); m.root.position.set(u.x, a.y || 0, u.z); continue; }   // khinh công giữa đá và bệ trống
      if (!lung && d > 14 && !(a.sel && a.casting)) {
        const sp = (d > 220 ? 0.42 : 0.26) * dt; u.x += dx / d * Math.min(sp, d); u.z += dz / d * Math.min(sp, d);
        u.theta = Math.atan2(dx, dz); m.face(u.theta); const an = d > 220 ? 'run' : 'walk'; if (!m.cur || m.cur.name !== an) m.play(an, true); a.arr = 0;
      } else if (!lung) {
        if (m.cur && (m.cur.name === 'walk' || m.cur.name === 'run')) { m.play('idle', true); }
        a.arr = (a.arr || 0) + dt; if (!a.casting) { u.theta = camTheta(u.x, u.z) + (a.sel ? 0 : (u.x > 0 ? -0.25 : 0.25)); m.face(u.theta); }
        // người đang chọn: thỉnh thoảng ra chiêu
        if (a.sel && !SEL.go) { a.cd -= dt; if (a.cd <= 0 && a.arr > 500) {
          const F = HK.FACTIONS[a.c.fac], r = F && (F.routes[a.c.lp] || F.routes.m), ids = r ? r.skills : [];
          if (ids.length) { const id = a.si === 0 ? sigSkill(F, r) : ids[(a.si * 3) % ids.length]; a.si++; const s = SK().get(id);
            a.casting = true; u.theta = 0.3; m.face(0.3);
            // chỉ múa động tác đánh, KHÔNG gọi SK.cast (chủ dự án 10/11: màn chọn không có hiệu ứng chiêu — hạt hiệu ứng còn sót thành đốm "hột hột" quanh nhân vật)
            let d0 = 900; try { const an = (s && s.anim) || 'atk'; d0 = (m.dur && m.dur(an)) || 900; m.play(an, false); } catch (e) { console.warn(e); }
            setTimeout(() => { a.casting = false; }, d0 + 200); a.cd = d0 + 5200; }
        } }
      }
      if (!a.sel) a.casting = false;
      a.y = (a.home.y || 0) + (a.home.rock ? (SEL.bob || 0) : 0);
      m.update(dt); m.root.position.set(u.x, a.y || 0, u.z);
    }
    // vòng sáng dưới chân người đang chọn
    if (selA && selA.m && SEL.ring) {
      const u = selA.u, F = HK.FACTIONS[selA.c.fac], col = hex(F && F.color).lerp(new THREE.Color(1, 0.9, 0.6), 0.45);
      SEL.ring.position.x = u.x; SEL.ring.position.z = u.z; SEL.ring.material.color.copy(col); const p = 1 + 0.06 * Math.sin(nowMs() * 0.004); SEL.ring.scale.set(p, p, 1);
      SEL.glow.position.set(u.x, 150 + (selA.y || 0), u.z - 20); SEL.glow.material.color.copy(col);
    }
    splashTick(dt); ghostTick(dt);
    if (SEL.raft) { const t = nowMs() * 0.001; SEL.bob = Math.sin(t * 1.3) * 1.6; SEL.raft.position.y = SEL.bob - 2; SEL.raft.rotation.z = Math.sin(t * 0.9) * 0.012; SEL.raft.rotation.x = Math.sin(t * 1.1 + 1) * 0.01; }
    if (SEL.ripple) { const q = 230 + 18 * Math.sin(nowMs() * 0.0016); SEL.ripple.scale.set(q * 1.3, q, 1); }
    if (SEL.go) goTick(dt);
  }
  // "Bắt Đầu Trò Chơi": nhảy lên giữa mặt trống → trống bừng sáng → chớp trắng → vào làng
  let wEl = null;
  const white = () => wEl || (wEl = Object.assign(document.createElement('div'), { id: 'phimW' }), document.body.appendChild(wEl), wEl);
  function goStart() {
    const api = API(), chars = api.chars(), c = chars[api.sel()], a = c && SEL.A[keyOf(c)];
    if (!a || !a.m || a.leap) return false;
    unlock(); SEL.go = { a, t: 0, x0: a.u.x, z0: a.u.z, landed: false, flash: false, done: false }; a.casting = false; HK.fxOk = true;
    return true;
  }
  function goTick(dt) {
    const G = SEL.go, a = G.a, u = a.u, m = a.m; G.t += dt; const t = G.t, F = HK.FACTIONS[a.c.fac], col = hex(F && F.color).getHex();
    const LX = 0, LZ = 70;   // điểm đáp: giữa mặt trống, phía trước
    if (t < 240) { u.theta = camTheta(u.x, u.z); m.face(u.theta); if (!m.cur || m.cur.name !== 'idle') m.play('idle', true); }
    else if (t < 900) {
      const k = (t - 240) / 660; if (!G.jump) { G.jump = true; m.play('jump', true); sfx('jump'); }
      u.x = lerp(G.x0, LX, io(k)); u.z = lerp(G.z0, LZ, io(k)); a.y = Math.sin(Math.PI * k) * 190; u.theta = camTheta(u.x, u.z); m.face(u.theta);
    } else if (!G.landed) {
      G.landed = true; a.y = 0; u.x = LX; u.z = LZ; u.theta = camTheta(LX, LZ); m.face(u.theta); m.yaw = m.wantYaw; m.play('crit', false);
      sfx('drum'); setTimeout(() => sfx('gong'), 120);
      const fx = HK.fx;
      if (fx.ring) { fx.ring(LX, LZ, { r: 700, dur: 1600, color: 0xfff0c0, color2: 0xd08a20, grow: 0.7 }); setTimeout(() => fx.ring(LX, LZ, { r: 420, dur: 1300, color: 0xffffff, color2: col, grow: 0.9 }), 160); }
      if (fx.flash) fx.flash(LX, 60, LZ, { size: 700, dur: 700, color: 0xffe6a0 });
      if (fx.burst) { fx.burst(LX, 40, LZ, { tex: 'glow', color: 0xffe8a0, color2: col, n: 60, size: 70, sp0: 0.01, sp1: 0.05, up0: 0.25, up1: 0.6, life: 1500, r0: 90, force: true }); fx.burst(LX, 20, LZ, { tex: 'glow', color: 0xffffff, color2: 0xffc060, n: 40, size: 50, sp0: 0.2, sp1: 0.45, up0: 0.02, up1: 0.08, life: 900, r0: 30, force: true }); }
      if (fx.light) fx.light(LX, 200, LZ, 0xffd890, 2.2, 1600, 1600);
    }
    if (!G.flash && t > 1150) { G.flash = true; white().classList.add('on'); }
    m.update(dt); m.root.position.set(u.x, a.y || 0, u.z);
    if (!G.done && t > 1800) {
      G.done = true; SEL.pass = true; try { $('selGo').click(); } finally { SEL.pass = false; }
      const w = white(); let n = 0; const iv = setInterval(() => { n++; const L = $('loadScr'); if ((L && !L.hidden) || n > 40 || started()) { clearInterval(iv); setTimeout(() => w.classList.remove('on'), 250); } }, 50);
      SEL.go = null;
    }
  }
  document.addEventListener('click', e => {
    const b = e.target && e.target.closest && e.target.closest('#selGo'); if (!b || SEL.pass || !selOn() || !SEL.on) return;
    if (SEL.go) { e.stopImmediatePropagation(); e.preventDefault(); return; }
    if (goStart()) { e.stopImmediatePropagation(); e.preventDefault(); }
  }, true);

  // ======================================================================
  // (3) PHIM MỞ ĐẦU CHO NHÂN VẬT MỚI
  // ======================================================================
  const MO = { on: false };
  let moEl = null;
  function moUI() {
    if (moEl) return moEl;
    moEl = document.createElement('div'); moEl.id = 'phimMo';
    moEl.innerHTML = '<div class="bar t"></div><div class="bar b"></div><div class="cap"><b></b><span></span></div><div class="ld">Đang về làng Văn Lang<i></i></div><button type="button" class="sk">Bỏ qua ›</button>';
    document.body.appendChild(moEl);
    moEl.querySelector('.sk').addEventListener('click', e => { e.stopPropagation(); moSkip(); });
    return moEl;
  }
  const CAPS = [
    { at: 700, d: 3400, t: 'Mảnh trống đồng', s: 'Giữa bóng tối nghìn năm, một mảnh trống đồng bỗng rực sáng.' },
    { at: 4700, d: 2700, s: 'Tiếng trống gọi hồn người lạ, kéo ngược dòng thời gian…' },
    { at: 7700, d: 2900, s: 'Qua Thăng Long nghìn năm văn hiến, qua bao thành quách, bao mái đình…' },
    { at: 10900, d: 2700, t: 'Văn Lang', s: '…về tận thuở các vua Hùng dựng nước.' }
  ];
  const ERAS = [['cot_co', 'Thăng Long – Hà Nội'], ['khue_van_cac', 'Văn Miếu · 1070'], ['cong_tam_quan', 'Thành quách các triều'], ['dinh_lang', 'Đình làng muôn thuở'], ['tuong_llq', 'Lạc Long Quân · Âu Cơ']];
  const T_END = 14600;
  function moBuild() {
    const sc = new THREE.Scene(); sc.background = new THREE.Color(0x020309); sc.fog = new THREE.Fog(0x020309, 2400, 5200);
    const cam = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 1, 30000);
    const O = { sc, cam };
    sc.add(new THREE.AmbientLight(0x6a6070, 0.6));
    const pl = new THREE.PointLight(0xffd080, 1.6, 2400); pl.position.set(160, 260, 420); sc.add(pl); O.pl = pl;
    // sao
    { const N = 1800, p = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const a = Math.random() * TAU, r = 1600 + Math.random() * 2600; p.set([Math.cos(a) * r, (Math.random() - 0.5) * 3200, 1500 - Math.random() * 14000], i * 3); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
      O.stars = new THREE.Points(g, new THREE.PointsMaterial({ map: glowT(), size: 22, color: 0xcfe0ff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); sc.add(O.stars); }
    // mảnh trống đồng: hình quạt vỡ, mặt trên là hoa văn trống, hoa văn phát sáng
    { const r0 = 40, r1 = 230, a0 = -0.62, a1 = 0.62, pts = []; let s = 5; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i <= 16; i++) { const a = a0 + (a1 - a0) * i / 16, rr = r1 * (0.93 + R() * 0.07); pts.push(new THREE.Vector2(Math.cos(a) * rr, Math.sin(a) * rr)); }
      for (let i = 0; i <= 6; i++) { const k = i / 6, rr = lerp(r1, r0, k), a = a1 + (R() - 0.5) * 0.12 + Math.sin(k * 9) * 0.05; pts.push(new THREE.Vector2(Math.cos(a) * rr, Math.sin(a) * rr)); }
      for (let i = 0; i <= 5; i++) { const a = a1 - (a1 - a0) * i / 5, rr = r0 * (0.9 + R() * 0.2); pts.push(new THREE.Vector2(Math.cos(a) * rr, Math.sin(a) * rr)); }
      for (let i = 0; i <= 6; i++) { const k = i / 6, rr = lerp(r0, r1, k), a = a0 + (R() - 0.5) * 0.12 + Math.sin(k * 7) * 0.05; pts.push(new THREE.Vector2(Math.cos(a) * rr, Math.sin(a) * rr)); }
      const geo = new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: 16, bevelEnabled: true, bevelThickness: 3, bevelSize: 3, bevelSegments: 2, curveSegments: 4 });
      const uv = geo.attributes.uv, ps = geo.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, ps.getX(i) / 500 + 0.5, ps.getY(i) / 500 + 0.5);
      geo.translate(-140, 0, -8);
      const dm = tex(1024, 1024, (g, w) => HK.drawDrum(g, w, 'rgba(255,226,160,.95)', ['#a0702e', '#4a2c12']));
      const em = tex(1024, 1024, (g, w) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, w); HK.drawDrum(g, w, '#ffffff', null); });
      const top = new THREE.MeshPhongMaterial({ map: dm, emissive: 0xffc860, emissiveMap: em, emissiveIntensity: 0, shininess: 60, specular: 0x886633 });
      const side = new THREE.MeshPhongMaterial({ color: 0x6a4420, emissive: 0x3a1c06, shininess: 40 });
      const shard = new THREE.Mesh(geo, [top, side]); O.shard = shard; O.top = top; shard.rotation.set(-0.3, 0, 0.2); sc.add(shard);
      O.halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT(), color: 0xffc860, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, fog: false })); O.halo.position.set(0, 0, -40); sc.add(O.halo); }
    // đốm vàng xoáy quanh mảnh trống
    { const N = 220, p = new Float32Array(N * 3), sd = []; for (let i = 0; i < N; i++) sd.push([Math.random() * TAU, 120 + Math.random() * 380, (Math.random() - 0.5) * 400, 0.0004 + Math.random() * 0.0012]);
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
      O.sw = new THREE.Points(g, new THREE.PointsMaterial({ map: glowT(), size: 14, color: 0xffd27a, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); O.sw.userData.sd = sd; sc.add(O.sw); }
    // hồn người: quả cầu sáng + đuôi
    O.orb = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT(), color: 0xfff4d8, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, fog: false })); O.orb.scale.set(120, 120, 1); sc.add(O.orb);
    O.trail = []; for (let i = 0; i < 26; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT(), color: 0xffd890, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, fog: false })); sc.add(s); O.trail.push(s); }
    O.hist = [];
    // vệt sáng đường hầm thời gian
    { const N = 260, p = new Float32Array(N * 6), sd = []; for (let i = 0; i < N; i++) { const a = Math.random() * TAU, r = 500 + Math.random() * 1300; sd.push([Math.cos(a) * r, Math.sin(a) * r * 0.75, -Math.random() * 12000, 120 + Math.random() * 420]); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
      O.st = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xffe0a0, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); O.st.userData.sd = sd; O.st.frustumCulled = false; sc.add(O.st); }
    // các đời: tranh công trình của game, ánh vàng, kèm tên
    O.eras = []; const L = new THREE.TextureLoader();
    ERAS.forEach(([k, lab], i) => {
      const z = -2600 - i * 1650, side = i % 2 ? 1 : -1, x = side * (380 + (i === 4 ? -380 : 0)), y = i === 4 ? 40 : (i % 2 ? 60 : -40);
      const mat = new THREE.SpriteMaterial({ color: 0xffe2a8, transparent: true, opacity: 0, depthWrite: false, fog: false });
      const sp = new THREE.Sprite(mat); sp.position.set(x * (i === 4 ? 0 : 1), y, z); sp.scale.set(1, 1, 1); sc.add(sp);
      L.load('assets/spr/' + k + '.webp', t => { t.encoding = THREE.sRGBEncoding; mat.map = t; mat.needsUpdate = true; const h = i === 4 ? 760 : 620; sp.scale.set(h * t.image.width / t.image.height, h, 1); });
      const lt = tex(1024, 160, (g, w, h) => { g.font = '700 84px "Dancing Script", Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = 'rgba(255,170,60,.9)'; g.shadowBlur = 22; g.fillStyle = '#fff1c8'; g.fillText(lab, w / 2, h / 2); });
      const lb = new THREE.Sprite(new THREE.SpriteMaterial({ map: lt, transparent: true, opacity: 0, depthWrite: false, fog: false })); lb.scale.set(560, 88, 1); lb.position.set(sp.position.x, y + (i === 4 ? 450 : 370), z + 10); sc.add(lb);
      const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT(), color: 0xffb860, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); gl.scale.set(1100, 900, 1); gl.position.set(sp.position.x, y, z - 60); sc.add(gl);
      O.eras.push({ sp, lb, gl, z });
    });
    // ánh sáng cuối đường hầm
    O.end = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT(), color: 0xfff6e0, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); O.end.position.set(0, 0, -11600); O.end.scale.set(600, 600, 1); sc.add(O.end);
    return O;
  }
  function moStart() {
    if (MO.on || off() || !HK.R) return; unlock();
    const O = moBuild(); Object.assign(MO, { on: true, t: 0, O, ci: -1, white: false, woke: false, last: nowMs(), sk: false });
    HK.R.alt = { scene: O.sc, camera: O.cam };
    document.documentElement.classList.add('phimMo'); const el = moUI(); requestAnimationFrame(() => el.classList.add('on'));
    try { const A = HK.audio; if (A && A.setTheme) { A.lock = 'sutich'; A.setTheme('sutich'); } } catch (e) { }
    requestAnimationFrame(moLoop);
  }
  function moSkip() { if (!MO.on) return; MO.sk = true; if (MO.t < T_END - 900) MO.t = T_END - 900; try { HK.audio && HK.audio.hush && HK.audio.hush(); } catch (e) { } }
  function capShow(c) {
    const el = moUI(), cp = el.querySelector('.cap'); cp.classList.remove('on');
    setTimeout(() => { if (!MO.on) return; cp.querySelector('b').textContent = c.t || ''; cp.querySelector('b').style.display = c.t ? '' : 'none'; cp.querySelector('span').textContent = c.s; cp.classList.add('on'); }, 260);
    if (!MO.sk) say(c.s, 'M');
  }
  function moLoop() {
    if (!MO.on) return; requestAnimationFrame(moLoop);
    const n = nowMs(), dt = Math.min(60, n - MO.last); MO.last = n; MO.t += dt; const t = MO.t, O = MO.O, cam = O.cam;
    if (HK.R.alt && HK.R.alt.scene !== O.sc && !MO.woke) HK.R.alt = { scene: O.sc, camera: O.cam };
    cam.aspect = innerWidth / innerHeight; cam.fov = cam.aspect < 1 ? 66 : 50; cam.updateProjectionMatrix();
    if (started()) { HK.input.enabled = false; const h = HK.game.hero; if (h) h.busyUntil = HK.now + 1e9; }
    // chữ
    for (let i = MO.ci + 1; i < CAPS.length; i++) if (t >= CAPS[i].at && !MO.sk) { MO.ci = i; capShow(CAPS[i]); }
    if (MO.ci >= 0 && t > CAPS[MO.ci].at + CAPS[MO.ci].d) moUI().querySelector('.cap').classList.remove('on');
    // mảnh trống
    const sh = O.shard; sh.rotation.y = Math.sin(t * 0.0005) * 0.45; sh.rotation.x = -0.3 + Math.sin(t * 0.0004) * 0.12; sh.rotation.z = 0.2 + Math.sin(t * 0.0006) * 0.08;
    { const k = clamp((t - 4400) / 450, 0, 1); sh.scale.setScalar(Math.max(0.001, 1 - out(k))); }
    const glow = clamp((t - 1200) / 2600, 0, 1); O.top.emissiveIntensity = glow * (0.85 + 0.15 * Math.sin(t * 0.008));
    O.halo.material.opacity = glow * 0.75 * (t < 4600 ? 1 : clamp(1 - (t - 4600) / 900, 0, 1)); const hs = 300 + glow * 520; O.halo.scale.set(hs, hs, 1);
    O.sw.material.opacity = clamp((t - 1600) / 1600, 0, 1) * (t < 6000 ? 1 : clamp(1 - (t - 6000) / 1500, 0, 1));
    { const a = O.sw.geometry.attributes.position, sd = O.sw.userData.sd; for (let i = 0; i < sd.length; i++) { const q = sd[i]; q[0] += q[3] * dt * (1 + glow * 2); const r = q[1] * (1 - glow * 0.3); a.setXYZ(i, Math.cos(q[0]) * r, q[2] * 0.6 + Math.sin(q[0] * 2) * 30, Math.sin(q[0]) * r * 0.5); } a.needsUpdate = true; }
    if (t > 4500 && !MO.boom) { MO.boom = true; sfx('gong'); }
    // hồn người
    let ox = 0, oy = 0, oz = 0;
    if (t >= 4500) {
      const k = clamp((t - 4500) / 2500, 0, 1);
      if (t < 7000) { oz = lerp(0, -1200, io(k)); oy = lerp(0, 90, out(k)) + Math.sin(t * 0.004) * 12; ox = Math.sin(k * 5) * 60 * (1 - k); }
      else { const k2 = (t - 7000) / (T_END - 7000); oz = -1200 - (t - 7000) * 1.42; oy = 90 + Math.sin(t * 0.003) * 40; ox = Math.sin(t * 0.0021) * 90; void k2; }
      O.orb.position.set(ox, oy, oz); O.orb.material.opacity = Math.min(1, (t - 4500) / 300); const s = 110 + Math.sin(t * 0.02) * 10; O.orb.scale.set(s, s, 1);
      O.hist.unshift([ox, oy, oz]); if (O.hist.length > 80) O.hist.pop();
      O.trail.forEach((s, i) => { const p = O.hist[Math.min(O.hist.length - 1, i * 3)]; if (p) { s.position.set(p[0], p[1], p[2]); s.material.opacity = 0.55 * (1 - i / O.trail.length); const z = 70 * (1 - i / O.trail.length) + 12; s.scale.set(z, z, 1); } });
    }
    // camera
    if (t < 4500) { const k = io(t / 4500); cam.position.set(lerp(-60, 30, k), lerp(70, 30, k), lerp(820, 470, k)); cam.lookAt(0, 0, 0); }
    else if (t < 7000) { const k = io((t - 4500) / 2500); cam.position.set(lerp(30, ox * 0.4, k), lerp(30, oy + 40, k), lerp(470, oz + 520, k)); cam.lookAt(ox, oy, oz); }
    else { cam.position.set(ox * 0.4, oy + 40 + Math.sin(t * 0.001) * 20, oz + 520); cam.lookAt(ox * 0.6, oy, oz - 400); }
    sh.visible = t < 4900;
    // đường hầm
    const tun = clamp((t - 6600) / 900, 0, 1) * (t < T_END - 600 ? 1 : 0.4);
    O.st.material.opacity = tun * 0.85;
    { const a = O.st.geometry.attributes.position, sd = O.st.userData.sd, cz = cam.position.z; for (let i = 0; i < sd.length; i++) { const q = sd[i]; if (q[2] > cz + 300) q[2] -= 12000; if (q[2] < cz - 9000) q[2] += 9000; const len = q[3] * (0.6 + tun * 1.4); a.setXYZ(i * 2, q[0], q[1], q[2]); a.setXYZ(i * 2 + 1, q[0], q[1], q[2] + len); } a.needsUpdate = true; }
    for (const e of O.eras) { const d = e.z - cam.position.z, near = clamp((d + 4800) / 1600, 0, 1) * clamp((-d - 120) / 500, 0, 1) * clamp((t - 6800) / 700, 0, 1); e.sp.material.opacity = near; e.lb.material.opacity = near; e.gl.material.opacity = near * 0.35; }
    O.end.material.opacity = clamp((t - 12000) / 1500, 0, 1); { const s = 600 + clamp((t - 12400) / 2000, 0, 1) * 5200; O.end.scale.set(s, s, 1); }
    O.stars.material.opacity = 1;
    // trắng xoá → vào làng
    if (!MO.white && t > T_END - 700) { MO.white = true; white().classList.add('on'); moUI().querySelector('.cap').classList.remove('on'); }
    if (t > T_END && !MO.woke) {
      moUI().querySelector('.ld').classList.toggle('on', !started());
      if (started() && HK.game.npcs && HK.game.npcs.some(n => n.id === wakerId() && n.model)) moWake();
      else if (started() && t > T_END + 4000) moWake();
    }
  }
  function moDispose() {
    const O = MO.O; if (!O) return; if (HK.R.alt && HK.R.alt.scene === O.sc) HK.R.alt = null;
    O.sc.traverse(o => { if (o.material) { for (const m of [].concat(o.material)) { if (m.map && m.map !== GLOW && m.map !== MIST) m.map.dispose(); if (m.emissiveMap) m.emissiveMap.dispose(); m.dispose(); } } if (o.geometry) o.geometry.dispose(); });
    MO.O = null;
  }
  function moFin() {
    MO.on = false; moDispose(); document.documentElement.classList.remove('phimMo');
    const el = moUI(); el.classList.remove('on'); el.querySelector('.cap').classList.remove('on'); el.querySelector('.ld').classList.remove('on');
    try { const A = HK.audio; if (A && A.lock === 'sutich') { A.lock = null; if (A._after) A.setTheme(A._after); } } catch (e) { }
  }
  // người giao nhiệm vụ đầu (Lạc Nhi; bản cũ: Già Làng) đánh thức người lạ, nối thẳng vào nhiệm vụ đầu
  const wakerId = () => { const g = HK.game, S = g && g.dbg && g.dbg.save(), q = S && S.q && HK.QUESTS && HK.QUESTS[S.q.i]; return (q && q.from) || 'gialang'; };
  function moWake() {
    MO.woke = true; const g = HK.game, h = g.hero, S = g.dbg && g.dbg.save(), wid = wakerId(), n = g.npcs.find(x => x.id === wid);
    moFin(); setTimeout(() => white().classList.remove('on'), 380);
    HK.input.enabled = true; if (h) h.busyUntil = 0;
    const first = S && S.q && S.q.i === 0 && S.q.st === 'new';
    if (!n || !h || !HK.CINE || !HK.CINE.play) { if (first && n) setTimeout(() => g.dbg.interact(wid), 600); return; }
    // đặt nhân vật nằm cạnh người đánh thức
    let p = null; try { p = HK.world.standNear ? HK.world.standNear(n.x, n.z, h.x, h.z) : null; } catch (e) { }
    if (!p) { const a = (n.face || 0); p = { x: n.x + Math.sin(a) * 170, z: n.z + Math.cos(a) * 170 }; }
    h.x = p.x; h.z = p.z; h.theta = Math.atan2(n.x - h.x, n.z - h.z);
    if (h.model) { h.model.face(h.theta); h.model.yaw = h.model.wantYaw; h.model.cur = null; h.model.play('sit', true); }
    if (n.model) n.model.face(Math.atan2(h.x - n.x, h.z - n.z));
    const mx = (h.x + n.x) / 2, mz = (h.z + n.z) / 2, yaw = Math.atan2(h.x - n.x, h.z - n.z) + Math.PI / 2;
    const sc = {
      music: 'sutich', keepPose: true,
      shots: [
        { d: 5200, from: { x: h.x, z: h.z + 600, dist: 5600, pitch: 1.12, yaw: -0.35 }, to: { x: h.x, z: h.z, dist: 1250, pitch: 0.62, yaw: 0.05 }, ease: 'out' },
        { d: 5600, from: { x: mx, z: mz, dist: 820, pitch: 0.36, yaw: yaw * 0 + 0.12 }, to: { x: mx, z: mz, dist: 660, pitch: 0.3, yaw: -0.08 } }
      ],
      caps: [
        { at: 500, d: 4400, t: 'Làng Văn Lang · đất Phong Châu', s: 'Thuở các vua Hùng, bên dòng sông Cái đỏ nặng phù sa.' },
        wid === 'lacnhi' ? { at: 5400, d: 5000, t: n.name || 'Lạc Nhi', s: 'Này… người ơi! Tỉnh lại đi nào, sao lại nằm giữa đường làng thế này?', say: 'F' }
          : { at: 5400, d: 5000, t: n.name || 'Già Làng', s: 'Người lạ ơi… tỉnh lại đi. Sao lại nằm giữa đường làng thế này?' }
      ],
      ev: [
        { at: 5800, fn: () => { const fx = HK.fx, y = HK.world.height(h.x, h.z); fx.glitter && fx.glitter(h.x, y + 60, h.z, { n: 14, color: 0xffe2a0, r0: 50, up0: 0.05, up1: 0.2, life: 1400, size: 26, force: true }); } },
        { at: 7600, must: true, fn: () => { if (h.model) { h.model.cur = null; h.model.play('idle', true); } } }
      ],
      end() { if (h.model && h.model.cur && h.model.cur.name === 'sit') { h.model.cur = null; h.model.play('idle', true); } }
    };
    HK.CINE.play(sc, () => { if (first) setTimeout(() => { const s2 = g.dbg.save(); if (s2 && s2.q && s2.q.i === 0 && s2.q.st === 'new') g.dbg.interact(wid); }, 450); });
  }
  // bấm "Tạo và vào làng" thành công (game đã chuyển sang màn tải) → chiếu phim mở đầu
  document.addEventListener('click', e => {
    const b = e.target && e.target.closest && e.target.closest('#crOk'); if (!b || off()) return;
    const n0 = (API() && API().chars().length) || 0;
    setTimeout(() => { const L = $('loadScr'); if (L && !L.hidden && API() && API().chars().length > n0) moStart(); }, 0);
  }, true);
  addEventListener('keydown', e => { if (e.code !== 'Escape' || e.repeat) return; if (MO.on) { e.preventDefault(); moSkip(); } else if (FF.on) { e.preventDefault(); ffSkip(); } }, true);

  // ======================================================================
  // móc vào vòng xem trước của game
  // ======================================================================
  HK.preHook = function (dt, P) {
    const m = P.u.model; if (m && m.__k === undefined) m.__k = P.key;
    // màn tạo / chọn bình thường không hiện hiệu ứng chiêu (tao_nv_moi.js); chỉ bật trong lúc chiếu phim
    HK.fxOk = (FF.on && !!FF.stage) || !!SEL.go || (FF.fxTo || 0) > nowMs();
    if (selOn()) { if (FF.on) ffEnd(true); selTick(dt, P); return; }
    if (SEL.on) selClear();
    if (FF.on) { ffTick(dt, P); if (FF.on && FF.stage) return 'skip'; return; }
    if (FF.swap) swapTick(P);
  };
  HK.PHIM = { moStart, ffStart, state: () => ({ ff: FF.on && { t: Math.round(FF.t - FF.t0), ready: FF.ready }, sel: SEL.on, mo: MO.on && { t: Math.round(MO.t) } }), seek: ms => { if (MO.on) MO.t = ms; else if (FF.on && FF.ready) FF.t = FF.t0 + ms; } };
  function hook() {
    const ids = ['crFac', 'crSex', 'crScr']; if (!ids.every(id => $(id))) return setTimeout(hook, 300);
    const mo = new MutationObserver(crCheck);
    mo.observe($('crFac'), { attributes: true, subtree: true, attributeFilter: ['aria-pressed'], childList: true });
    mo.observe($('crSex'), { attributes: true, subtree: true, attributeFilter: ['aria-pressed'] });
    mo.observe($('crScr'), { attributes: true, attributeFilter: ['hidden'] });
    const r = document.getElementById('crn'); if (r) mo.observe(r, { attributes: true, attributeFilter: ['class'] });
    crCheck();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hook); else hook();

  // ======================================================================
  // (2b) cảnh động trên tranh hồ đêm của màn chọn nhân vật (chủ dự án 10/11):
  // mặt nước lấp lánh, đèn lồng / đèn sen lập lòe, trăng toả sáng, lá tre đung đưa, lá tre lất phất bay
  // vẽ trên một canvas 2D phủ trên cảnh 3D, dưới bảng chọn; toạ độ theo ảnh gốc 1624×723 (cùng phép trải phủ như tao_nv_moi.js)
  // ======================================================================
  const BGW = 1624, BGH = 723;
  const MOON = { x: 1095, y: 72, r: 46 };
  const LAMPS = [[273, 112, 46, 1], [85, 368, 28, 1], [252, 364, 28, 1], [330, 440, 34, 1], [1462, 455, 36, 1], [563, 461, 40, 0.8], [1096, 463, 40, 0.8], [1310, 480, 26, 0.6],
    [150, 97, 18, 0.6], [1479, 151, 30, 0.7], [1197, 202, 16, 0.6], [506, 286, 16, 0.5], [570, 350, 22, 0.6], [507, 357, 16, 0.5], [1223, 387, 14, 0.5], [200, 399, 20, 0.6]];
  const OV = { cv: null, g: null, img: null, leaves: [], spark: [], t0: 0, on: false, raf: 0 };
  function ovLoad() {
    if (OV.img) return; OV.img = new Image(); OV.img.src = 'assets/canh/chon_nv.webp';
  }
  function ovEnsure() {
    const scr = $('selScr'); if (!scr) return false;
    if (!OV.cv) {
      OV.cv = document.createElement('canvas'); OV.cv.id = 'selFx';
      OV.cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:0';
      OV.g = OV.cv.getContext('2d');
    }
    if (OV.cv.parentNode !== scr) scr.insertBefore(OV.cv, scr.firstChild);
    return true;
  }
  function ovWanted() {
    if (!selOn()) return false; const sc = HK.R && HK.R.scene; const b = sc && sc.background;
    return !!(b && b.isTexture && (b === WT.tex || (b.image && /chon_nv/.test(b.image.src || b.image.currentSrc || ''))));
  }
  function ovStart() { if (OV.on) return; OV.on = true; ovLoad(); OV.t0 = performance.now(); OV.raf = requestAnimationFrame(ovFrame); }
  function ovStop() { OV.on = false; cancelAnimationFrame(OV.raf); wRestore(); if (OV.cv && OV.cv.parentNode) OV.cv.parentNode.removeChild(OV.cv); }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  // ảnh quầng sáng tròn tô từng điểm ảnh (không dùng createRadialGradient → không bị nhiễu hột trên Safari)
  // stops: [vị trí, (bỏ qua), r, g, b, a] tăng dần theo bán kính 0..1
  function glowSprite(st) {
    const N = 128, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), im = g.createImageData(N, N), d = im.data;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const r = Math.hypot(x + 0.5 - N / 2, y + 0.5 - N / 2) / (N / 2); let j = 0; while (j < st.length - 2 && r > st[j + 1][0]) j++;
      const A = st[j], B = st[j + 1], u = Math.max(0, Math.min(1, (r - A[0]) / Math.max(1e-6, B[0] - A[0]))), o = (y * N + x) * 4;
      d[o] = A[2] + (B[2] - A[2]) * u; d[o + 1] = A[3] + (B[3] - A[3]) * u; d[o + 2] = A[4] + (B[4] - A[4]) * u; d[o + 3] = 255 * Math.max(0, r > 1 ? 0 : A[5] + (B[5] - A[5]) * u);
    }
    g.putImageData(im, 0, 0); return c;
  }
  function ovFrame(now) {
    if (!OV.on) return; OV.raf = requestAnimationFrame(ovFrame);
    if (!ovWanted()) { if (OV.cv && OV.cv.parentNode) OV.cv.parentNode.removeChild(OV.cv); return; }
    if (!ovEnsure()) return;
    waterFrame(now);
    const dpr = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight;
    if (OV.cv.width !== Math.round(W * dpr) || OV.cv.height !== Math.round(H * dpr)) { OV.cv.width = Math.round(W * dpr); OV.cv.height = Math.round(H * dpr); }
    const g = OV.g, k = Math.max(W / BGW, H / BGH), ox = (W - BGW * k) / 2, oy = (H - BGH * k) / 2, t = (now - OV.t0) / 1000;
    const X = x => ox + x * k, Y = y => oy + y * k;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    // --- lá tre đung đưa: vẽ lại dải lá phía trên bên trái từ chính ảnh, mỗi hàng lệch theo sóng gió (càng xa cành càng lệch) ---
    const im = OV.img;
    if (im && im.complete && im.naturalWidth) {
      const sx = im.naturalWidth / BGW, x0 = 0, x1 = 660, y0 = 0, y1 = 170, step = 3;   // chừa phần giữa: không vẽ đè lên nhân vật 3D
      for (let y = y0; y < y1; y += step) {
        const f = y / y1, gust = 0.6 + 0.4 * Math.sin(t * 0.37);
        const dx = (Math.sin(t * 1.25 + y * 0.045) * 2.2 + Math.sin(t * 2.7 + y * 0.11) * 0.8) * f * gust;
        g.drawImage(im, x0 * sx, y * sx, (x1 - x0) * sx, step * sx, X(x0 + dx), Y(y), (x1 - x0) * k, step * k + 0.6);
      }
      // cây tre bên trái (thân + lá): lắc rất nhẹ quanh gốc
      const L0 = 0, L1 = 160, T0 = 140, T1 = 560;
      for (let y = T0; y < T1; y += step) {
        const f = 1 - (y - T0) / (T1 - T0), dx = Math.sin(t * 0.9 + 1.3) * 2.0 * f * f;
        g.drawImage(im, L0 * sx, y * sx, (L1 - L0) * sx, step * sx, X(L0 + dx), Y(y), (L1 - L0) * k, step * k + 0.6);
      }
    }
    g.globalCompositeOperation = 'lighter';
    // (trăng toả sáng, đèn lập lòe: vẽ thẳng vào ảnh nền ở waterFrame — Safari rắc nhiễu hột khi cộng sáng mờ trên canvas trong suốt)
    g.globalCompositeOperation = 'source-over';
    // --- lá tre lất phất bay ---
    if (OV.leaves.length < 14 && Math.random() < 0.05) OV.leaves.push({ x: rnd(20, 760), y: rnd(10, 130), vx: rnd(14, 34), vy: rnd(10, 22), r: rnd(0, 6.28), vr: rnd(-2.2, 2.2), ph: rnd(0, 6.28), s: rnd(0.9, 1.6), c: Math.random() < 0.5 ? [182, 196, 92] : [140, 168, 70] });
    for (let i = OV.leaves.length - 1; i >= 0; i--) {
      const Lf = OV.leaves[i], dt = 1 / 60; Lf.ph += dt * 2.4; Lf.x += (Lf.vx + Math.sin(Lf.ph) * 18) * dt; Lf.y += (Lf.vy + Math.cos(Lf.ph * 1.3) * 6) * dt; Lf.r += Lf.vr * dt;
      if (Lf.y > BGH + 20 || Lf.x > BGW + 20) { OV.leaves.splice(i, 1); continue; }
      const fade = Math.min(1, (BGH + 20 - Lf.y) / 120), flip = Math.abs(Math.cos(Lf.ph));   // lá lật mặt khi xoay
      g.save(); g.translate(X(Lf.x), Y(Lf.y)); g.rotate(Lf.r); g.scale(Lf.s * k, Lf.s * k * (0.35 + 0.65 * flip));
      g.fillStyle = 'rgba(' + Lf.c.join(',') + ',' + (0.9 * fade).toFixed(3) + ')';
      g.beginPath(); g.moveTo(-14, 0); g.quadraticCurveTo(0, -4.2, 15, 0); g.quadraticCurveTo(0, 4.2, -14, 0); g.fill();
      g.strokeStyle = 'rgba(70,90,40,' + (0.6 * fade).toFixed(3) + ')'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(-12, 0); g.lineTo(13, 0); g.stroke();
      g.restore();
    }
  }

  // ---------------------------------------------------------------------------------------------------
  // (2c) mặt hồ gợn sóng (chủ dự án 10/11: "mặt hồ gợn sóng nhẹ lấp lánh", không phải hạt mưa rơi)
  // vẽ thẳng vào ảnh nền (CanvasTexture thay cho texture tranh) nên nhân vật 3D, bè tre luôn nằm trên:
  //  · các hàng điểm ảnh mặt nước lệch ngang theo sóng (xa bờ lệch ít, gần lệch nhiều) → bóng đèn, bóng trăng uốn lượn
  //  · ánh lấp lánh: vệt sáng dẹt nằm ngang, hiện lên rồi tắt chậm (2–4,5 s), dồn ở cột bóng trăng và bóng đèn
  //  · mặt nạ mềm loại trừ mặt trống, cầu tàu, đèn sen, thuyền, bờ đá bên phải — vật cứng không bị uốn
  // ---------------------------------------------------------------------------------------------------
  const WT = { tex: null, orig: null, bc: null, bg: null, wc: null, wg: null, mk: null, s: 1, gl: [], last: 0 };
  const WY0 = 318;
  const W_OUT = [   // vùng không phải mặt nước (toạ độ tranh 1624×723): [loại, cx|x0, cy|y0, rx|x1, ry|y1]
    ['r', 0, 300, 372, 723], ['e', 802, 610, 404, 110], ['e', 560, 468, 84, 28], ['e', 1095, 476, 94, 30], ['e', 1224, 388, 48, 13],
    ['r', 984, 296, 1082, 338], ['r', 1262, 392, 1624, 723], ['e', 1258, 550, 50, 15], ['r', 1500, 300, 1560, 400], ['r', 618, 300, 690, 326]];
  const W_ZONE = [   // nơi ánh lấp lánh hay xuất hiện: [x0, x1, y0, y1, trọng số, ấm?]
    [1050, 1140, 338, 440, 5, 0], [1065, 1125, 515, 560, 1, 0], [380, 720, 322, 425, 4, 1], [1240, 1400, 322, 372, 2, 1],
    [520, 610, 490, 508, 1, 1], [1060, 1130, 500, 520, 1, 1], [372, 1260, 330, 500, 4, 0], [372, 420, 500, 723, 0.6, 0], [1200, 1262, 560, 723, 0.6, 0]];
  function wInit(im) {
    const w = im.naturalWidth, h = im.naturalHeight, s = WT.s = w / BGW, y0 = Math.floor(WY0 * s), wh = h - y0;
    const mk = (W, H) => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
    WT.bc = mk(w, h); WT.bg = WT.bc.getContext('2d'); WT.bg.drawImage(im, 0, 0);
    WT.wc = mk(w, wh); WT.wg = WT.wc.getContext('2d');
    // mặt nạ: trắng = mặt nước; mép mềm; gần chân trời mờ dần để rặng cây xa không bị uốn
    const m0 = mk(w, wh), g0 = m0.getContext('2d');
    g0.fillStyle = '#fff'; g0.fillRect(0, 0, w, wh);
    { const F = Math.ceil(22 * s); g0.clearRect(0, 0, w, F); for (let y = 0; y < F; y++) { g0.fillStyle = 'rgba(255,255,255,' + ((y + 0.5) / F).toFixed(3) + ')'; g0.fillRect(0, y, w, 1); } }   // dải mờ dần, không gradient canvas
    g0.globalCompositeOperation = 'destination-out'; g0.fillStyle = '#000';
    for (const o of W_OUT) { g0.beginPath();
      if (o[0] === 'e') g0.ellipse(o[1] * s, (o[2] - WY0) * s, o[3] * s, o[4] * s, 0, 0, 7); else g0.rect(o[1] * s, (o[2] - WY0) * s, (o[3] - o[1]) * s, (o[4] - o[2]) * s);
      g0.fill(); }
    // làm mềm mép bằng thu nhỏ rồi phóng lại (Safari iOS không có ctx.filter)
    const sm = mk(Math.ceil(w / 6), Math.ceil(wh / 6)), gs = sm.getContext('2d'); gs.imageSmoothingEnabled = true; gs.drawImage(m0, 0, 0, sm.width, sm.height);
    WT.mk = mk(w, wh); const g1 = WT.mk.getContext('2d'); g1.imageSmoothingEnabled = true; g1.imageSmoothingQuality = 'high'; g1.drawImage(sm, 0, 0, w, wh);
    WT.spW = glowSprite([[0, 0, 255, 214, 150, 1], [0.4, 0.4, 255, 214, 150, 0.35], [1, 1, 255, 214, 150, 0]]); WT.spC = glowSprite([[0, 0, 214, 230, 255, 1], [0.4, 0.4, 214, 230, 255, 0.35], [1, 1, 214, 230, 255, 0]]);
    WT.tex = new THREE.CanvasTexture(WT.bc); WT.tex.encoding = THREE.sRGBEncoding; WT.tex.generateMipmaps = false; WT.tex.minFilter = THREE.LinearFilter; WT.tex.matrixAutoUpdate = true;
  }
  function wRestore() { const sc = HK.R && HK.R.scene; if (sc && WT.tex && sc.background === WT.tex && WT.orig) sc.background = WT.orig; }
  function wSpawn() {
    let tot = 0; for (const z of W_ZONE) tot += z[4]; let r = Math.random() * tot, Z = W_ZONE[0];
    for (const z of W_ZONE) { r -= z[4]; if (r <= 0) { Z = z; break; } }
    const x = rnd(Z[0], Z[1]), y = rnd(Z[2], Z[3]), f = (y - WY0) / (BGH - WY0);
    WT.gl.push({ x, y, t: 0, d: rnd(2, 4.5), w: rnd(8, 22) * (0.6 + f), h: rnd(1.6, 2.6) * (0.7 + f), vx: rnd(-3, 3), ph: rnd(0, 6.28), warm: Z[5], a: rnd(0.35, 0.75) });
  }
  function waterFrame(now) {
    const sc = HK.R && HK.R.scene, im = OV.img; if (!sc || !im || !im.complete || !im.naturalWidth) return;
    const b = sc.background;
    if (b && b !== WT.tex && b.isTexture && b.image && /chon_nv/.test(b.image.src || b.image.currentSrc || '')) { if (!WT.tex) wInit(im); WT.orig = b; sc.background = WT.tex; }
    if (!WT.tex || sc.background !== WT.tex) return;
    const O = WT.orig; if (O) { WT.tex.repeat.copy(O.repeat); WT.tex.offset.copy(O.offset); WT.tex.center.copy(O.center); WT.tex.rotation = O.rotation; }
    if (now - WT.last < 33) return; const dt = Math.min(0.1, WT.last ? (now - WT.last) / 1000 : 0.033); WT.last = now;
    const t = now / 1000, s = WT.s, w = WT.wc.width, wh = WT.wc.height, g = WT.wg, step = 2;
    g.imageSmoothingEnabled = true;
    g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, wh);
    for (let y = WY0; y < BGH; y += step) {
      const f = (y - WY0) / (BGH - WY0), A = 1.6 + 4.2 * Math.sqrt(f);   // sóng thấy rõ cả ở mặt hồ xa (màn dọc điện thoại chỉ thấy phần xa)
      const dx = A * (0.62 * Math.sin(t * 1.05 + y * 0.13) + 0.38 * Math.sin(t * 1.85 - y * 0.29));
      const sy = Math.round(Math.min(BGH - step, Math.max(WY0, y + (0.6 + 1.4 * f) * Math.sin(t * 1.3 + y * 0.21))));
      g.drawImage(im, 0, sy * s, w, step * s, dx * s, (y - WY0) * s, w, step * s + 0.6);
    }
    // ánh lấp lánh
    while (WT.gl.length < 95) wSpawn();
    g.globalCompositeOperation = 'lighter';
    for (let i = WT.gl.length - 1; i >= 0; i--) {
      const L = WT.gl[i]; L.t += dt; const q = L.t / L.d; if (q >= 1) { WT.gl.splice(i, 1); continue; }
      const env = Math.pow(Math.sin(Math.PI * q), 2), al = L.a * env * (0.8 + 0.2 * Math.sin(t * 2.6 + L.ph)), sw = 1 + 0.25 * Math.sin(t * 1.7 + L.ph);
      const X = (L.x + L.vx * L.t) * s, Y = (L.y - WY0) * s, rw = L.w * sw * s, rh = L.h * s * 1.6;
      g.globalAlpha = Math.min(1, al); g.drawImage(L.warm ? WT.spW : WT.spC, X - rw, Y - rh, rw * 2, rh * 2);
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'destination-in'; g.drawImage(WT.mk, 0, 0); g.globalCompositeOperation = 'source-over';
    const y0 = Math.floor(WY0 * s);
    const B = WT.bg; B.globalCompositeOperation = 'source-over'; B.globalAlpha = 1;
    B.drawImage(im, 0, 0); B.drawImage(WT.wc, 0, y0);
    // trăng toả sáng + đèn lồng / đèn sen lập lòe: cộng sáng trên nền đặc (không có điểm ảnh trong suốt → không nhiễu)
    if (!WT.spM) { WT.spM = glowSprite([[0, 0, 220, 235, 255, 0.32], [0.2, 0.2, 220, 235, 255, 0.32], [0.45, 0.45, 160, 195, 255, 0.12], [1, 1, 120, 160, 255, 0]]); WT.spL = glowSprite([[0, 0, 255, 214, 140, 1], [0.4, 0.4, 255, 170, 80, 0.44], [1, 1, 255, 140, 60, 0]]); }
    B.globalCompositeOperation = 'lighter';
    { const p = 0.55 + 0.12 * Math.sin(t * 0.8), r = MOON.r * 3.4 * s; B.globalAlpha = p; B.drawImage(WT.spM, MOON.x * s - r, MOON.y * s - r, r * 2, r * 2); }
    for (let i = 0; i < LAMPS.length; i++) {
      const [x, y, r, q] = LAMPS[i], fl = 0.62 + 0.22 * Math.sin(t * 7.3 + i * 1.7) * Math.sin(t * 3.1 + i) + 0.12 * Math.sin(t * 17 + i * 3), rr = r * s * (1 + 0.06 * Math.sin(t * 5 + i)) * 1.8;
      B.globalAlpha = Math.max(0, Math.min(1, 0.36 * fl * q)); B.drawImage(WT.spL, x * s - rr, y * s - rr, rr * 2, rr * 2);
    }
    B.globalAlpha = 1; B.globalCompositeOperation = 'source-over';
    WT.tex.needsUpdate = true;
  }
  // (2d) không có mưa / sương của hệ thời tiết (HK.WX, chạy chung mọi cảnh) ở các màn trước khi vào game:
  // vệt mưa nhìn từ máy quay màn chọn chỉ còn là những đốm nhỏ lấm tấm sau lưng nhân vật (chủ dự án báo "hột hột", 10/11)
  function preGameScr() { return !(HK.game && HK.game.started) && ['loginScr', 'selScr', 'crScr'].some(id => $(id) && !$(id).hidden); }
  let wxHeld = false;
  setInterval(() => {
    const W = HK.WX; if (!W || !W.hold) return;
    if (preGameScr()) { W.hold('quang', 1500, !wxHeld); wxHeld = true; } else wxHeld = false;   // lần đầu: tạnh ngay, không chuyển dần
  }, 400);
  if (HK.R && HK.R.render) {
    const r0 = HK.R.render;
    HK.R.render = function () {
      if (!preGameScr()) return r0.apply(this, arguments);
      const sc = HK.R.scene, w = sc && sc.getObjectByName && sc.getObjectByName('weather'), v = w && w.visible;
      if (w) w.visible = false;
      try { return r0.apply(this, arguments); } finally { if (w) w.visible = v; }
    };
  }
  // (2f) màn đăng nhập / chọn / tạo nhân vật: ra chiêu chỉ múa động tác, không sinh hiệu ứng (kể cả previewTick của game.js)
  if (HK.skills && HK.skills.cast && !HK.skills.__preCast) {
    const SKo = HK.skills, c0 = SKo.cast; SKo.__preCast = true;
    SKo.cast = function (src, id, t) {
      if (!preGameScr()) return c0.apply(this, arguments);
      const s = SKo.defs && SKo.defs[id], u = src && src.u, model = u && u.model; if (!s || !model) return false;
      if (t) { u.theta = Math.atan2(t.x - u.x, t.z - u.z); model.face(u.theta); }
      const an = s.anim || 'atk', spd = (src.aspd || 1) * (s.rate || 1), dur = (model.dur ? model.dur(an) : 500) / spd;
      model.play(an, false, null, spd); return dur;
    };
  }
  // (2e) màn tải lúc mở game (lần đầu): dùng màn tải trống đồng cũ, không dùng tranh vùng đất (#mtai, bản 296) — chủ dự án 10/11
  // bản 338 (chủ dự án 12/11 "màn hình loading chuyển cảnh vẫn còn bị nền đen"): hai lỗi của khối này làm màn tải lúc sang bản đồ khác chỉ còn nền đen —
  //   (1) sang bản đồ khác là tải lại trang (hk.auto) rồi vào thẳng game, không qua màn đăng nhập / chọn nhân vật nên lớp hkBoot không bao giờ được gỡ → tranh vùng đất bị ẩn mãi;
  //   (2) luật "hiện lại màn tải trống đồng" yếu hơn luật ẩn của man_tai (#loadScr.mtOn>*:not(#mtai)) nên trống đồng cũng bị ẩn → trơ nền.
  // Nay: tải lại để sang bản đồ khác thì KHÔNG bật hkBoot (dùng tranh vùng đất); luật hiện lại viết đủ mạnh; vào game rồi thì gỡ hkBoot.
  (function () {
    let auto = false; try { auto = !!sessionStorage.getItem('hk.auto'); } catch (e) { }
    if (auto) return;
    const D = document.documentElement, st = document.createElement('style');
    st.textContent = 'html.hkBoot #mtai{display:none!important} html.hkBoot #loadScr.mtOn>*:not(#mtai){visibility:visible!important}';
    document.head.appendChild(st); D.classList.add('hkBoot');
    const t = setInterval(() => { const L = $('loadScr');
      if ((HK.game && HK.game.started) || (L && L.hidden && ['loginScr', 'selScr', 'crScr'].some(id => $(id) && !$(id).hidden))) { D.classList.remove('hkBoot'); clearInterval(t); } }, 300);
  })();
  // bật / tắt theo màn chọn
  setInterval(() => { if (ovWanted()) ovStart(); else if (OV.on) ovStop(); }, 400);
})(window.HK);

/* =====================================================================
   bản 303 (11/11): ĐIỆN THOẠI — CHỈ CHƠI MÀN HÌNH NGANG (chủ dự án yêu cầu)
   · Cầm dọc điện thoại: phủ bảng "không hỗ trợ màn hình dọc, hãy xoay ngang" lên toàn màn (#xoayNgang), chặn bấm.
     Chỉ áp dụng cho điện thoại (cạnh ngắn màn hình ≤ 600); máy tính bảng và máy tính không bị chặn. Chặn cả khi xem qua trang artifact (bản 304).
   · Sửa "vỡ khung" khi xoay dọc rồi xoay ngang lại:
       – trang không có thẻ viewport (máy chủ riêng) hoặc cho phép tự phóng → iOS phóng to trang sau khi xoay;
         đặt viewport width=device-width, initial-scale=1, maximum-scale=1 và đặt lại sau mỗi lần xoay, cuộn trang về (0,0)
       – lúc xoay trình duyệt báo kích thước cũ rồi không báo lại → dò kích thước nhiều nhịp sau khi xoay (và 0,7 s một lần),
         đổi thì phát lại 'resize' cho game + gọi HK.hud.fit()
   · Tắt bảng xoay ngang: localStorage 'hk.ngang' = '0'. Trạng thái: HK.NGANG.state().
   ===================================================================== */
(function (HK) {
  'use strict';
  if (!HK || HK._ngang) return; HK._ngang = true;
  const $ = id => document.getElementById(id), D = document.documentElement;
  const mobile = () => !!HK.MOBILE || /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
  const phone = () => mobile() && Math.min(screen.width || 9999, screen.height || 9999) <= 600;
  // bản 304: game nhúng trong trang khác (trang artifact của claude.ai) CŨNG chặn màn dọc — chủ dự án thử trên điện thoại thấy vẫn chơi dọc được và muốn chặn
  let framed = false; try { framed = window.top !== window; } catch (e) { framed = true; }
  const typing = () => { const a = document.activeElement; return !!a && /^(INPUT|TEXTAREA)$/.test(a.tagName); };   // đang gõ: bàn phím làm đổi kích thước, không dựng lại khung
  let off = false; try { off = localStorage.getItem('hk.ngang') === '0'; } catch (e) { }

  function portrait() {
    try { const t = screen.orientation && screen.orientation.type; if (t) return /^portrait/.test(t); } catch (e) { }
    if (typeof window.orientation === 'number') return window.orientation === 0 || window.orientation === 180;
    try { return matchMedia('(orientation: portrait)').matches; } catch (e) { }
    return innerHeight > innerWidth;
  }

  // ---- thẻ viewport: không cho trình duyệt tự phóng trang ----
  function vp() {
    if (!mobile()) return;
    let m = document.querySelector('meta[name="viewport"]'), c = m ? (m.getAttribute('content') || '') : '';
    if (!m) { m = document.createElement('meta'); m.setAttribute('name', 'viewport'); (document.head || D).appendChild(m); c = 'width=device-width,initial-scale=1'; }
    if (!/width\s*=/.test(c)) c = 'width=device-width,' + c;
    if (!/initial-scale/.test(c)) c += ',initial-scale=1';
    c = c.replace(/,?\s*(maximum-scale|minimum-scale|user-scalable|shrink-to-fit)\s*=\s*[^,]*/g, '') + ',minimum-scale=1,maximum-scale=1,user-scalable=no';
    c = c.replace(/^,+/, '');
    if (m.getAttribute('content') !== c) m.setAttribute('content', c);
    return m;
  }
  function vpKick() {   // đặt lại thẻ để iOS bỏ mức phóng còn sót sau khi xoay
    const m = vp(); if (!m) return; const c = m.getAttribute('content');
    m.setAttribute('content', c + ',shrink-to-fit=no'); setTimeout(vp, 40);
    try { if (window.scrollX || window.scrollY || D.scrollTop || document.body.scrollTop) { window.scrollTo(0, 0); D.scrollTop = 0; document.body.scrollTop = 0; } } catch (e) { }
  }

  // ---- bảng "hãy xoay ngang" ----
  function ui() {
    if ($('xoayNgang') || !document.body) return;
    const st = document.createElement('style'); st.textContent =
      'html{-webkit-text-size-adjust:100%;text-size-adjust:100%}' +
      '#xoayNgang{position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483000;display:none;flex-direction:column;align-items:center;justify-content:center;gap:22px;padding:28px;box-sizing:border-box;text-align:center;' +
      'background:radial-gradient(ellipse at 50% 38%,#4a1a12 0%,#22100b 55%,#0e0705 100%);color:#f1e2bf;font-family:var(--f-body,system-ui,sans-serif);touch-action:none;-webkit-user-select:none;user-select:none}' +
      'html.xoayDoc #xoayNgang{display:flex}' +
      '#xoayNgang .ph{width:70px;height:124px;border:4px solid #e6bd6a;border-radius:15px;position:relative;box-shadow:0 0 26px rgba(230,189,106,.35),inset 0 0 0 3px rgba(20,10,6,.6);animation:xnQuay 2.6s ease-in-out infinite}' +
      '#xoayNgang .ph::after{content:"";position:absolute;left:50%;bottom:8px;width:20px;height:4px;margin-left:-10px;border-radius:2px;background:#e6bd6a}' +
      '@keyframes xnQuay{0%,20%{transform:rotate(0deg)}55%,85%{transform:rotate(-90deg)}100%{transform:rotate(0deg)}}' +
      '#xoayNgang b{display:block;font:800 22px/1.35 var(--f-disp,Georgia,serif);color:#ffd98a;text-shadow:0 2px 0 #2a120a}' +
      '#xoayNgang span{display:block;font-size:15px;line-height:1.55;max-width:300px;color:#ead9b4}' +
      '#xoayNgang i{display:block;font-style:normal;font-size:12.5px;line-height:1.5;max-width:300px;color:rgba(234,217,180,.62)}';
    (document.head || D).appendChild(st);
    const d = document.createElement('div'); d.id = 'xoayNgang'; d.setAttribute('role', 'alertdialog'); d.setAttribute('aria-label', 'Hãy xoay ngang điện thoại');
    d.innerHTML = '<div class="ph"></div><b>Trò chơi không hỗ trợ màn hình dọc</b><span>Hãy xoay ngang điện thoại để tiếp tục chơi.</span><i>Nếu màn hình không tự xoay, hãy tắt khoá xoay màn hình của máy.</i>';
    for (const ev of ['touchstart', 'touchmove', 'touchend', 'pointerdown', 'mousedown', 'click', 'wheel']) d.addEventListener(ev, e => { e.stopPropagation(); if (e.cancelable && ev !== 'click') e.preventDefault(); }, { passive: false });
    document.body.appendChild(d);
  }

  // ---- dò kích thước, dựng lại khung khi đổi ----
  let last = '', wasPort = false;
  const key = () => { const v = window.visualViewport; return [innerWidth, innerHeight, v ? Math.round(v.width) : 0, v ? Math.round(v.height) : 0, v ? (v.scale || 1).toFixed(2) : '1'].join('x'); };
  function refit() {
    try { window.dispatchEvent(new Event('resize')); } catch (e) { try { HK.R && HK.R.resize && HK.R.resize(); } catch (_) { } }
    try { const h = $('hud'); if (HK.hud && HK.hud.fit && h && !h.hidden) HK.hud.fit(); } catch (e) { }
  }
  function check(force) {
    ui();
    const pt = !off && phone() && portrait();
    if (pt !== wasPort) { wasPort = pt; D.classList.toggle('xoayDoc', pt); if (!pt) { vpKick(); force = true; } }
    if (typing() && !force) return;
    const k = key(); if (k !== last || force) { last = k; if (!pt) refit(); }
  }
  let tm = [];
  function burst() { for (const t of tm) clearTimeout(t); tm = [60, 200, 450, 800, 1300, 2000].map(ms => setTimeout(() => check((ms === 450 || ms === 1300) && !typing()), ms)); }
  function onRot() { if (mobile()) vpKick(); burst(); }

  function boot() {
    vp(); ui(); last = key(); check(false);
    addEventListener('orientationchange', onRot);
    try { if (screen.orientation && screen.orientation.addEventListener) screen.orientation.addEventListener('change', onRot); } catch (e) { }
    addEventListener('pageshow', burst);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) burst(); });
    if (mobile()) setInterval(() => check(false), 700);
  }
  HK.NGANG = { state: () => ({ mobile: mobile(), phone: phone(), framed, portrait: portrait(), blocked: wasPort, key: key(), vp: (document.querySelector('meta[name="viewport"]') || { getAttribute: () => null }).getAttribute('content') }) };
  vp();
  if (document.body) boot(); else document.addEventListener('DOMContentLoaded', boot);
})(window.HK);

/* =====================================================================
   bản 305 (11/11): CỔNG VÀO GAME — tải đủ dữ liệu → chọn máy chủ → đăng nhập → chọn / tạo nhân vật (chủ dự án yêu cầu)
   · Chỉ chạy khi MỞ GAME MỚI. Tải lại trang để sang bản đồ khác (sessionStorage hk.auto) hoặc để đổi nhân vật (hk.sess)
     thì bỏ qua, vào thẳng như cũ.
   · Bước 1 — TẢI (#hkCong .ld): tranh nền + thanh tiến độ (% và MB). Tải bằng chính bộ nạp của game nên dữ liệu nằm sẵn
     trong bộ nhớ, màn sau mở ra là có ngay:
       – ảnh nền / khung của màn chọn + tạo nhân vật, bè tre
       – 9 phái × Nam / Nữ: mô hình, trang phục, gói động tác, hiệu ứng chiêu của phái, mẫu vũ khí riêng
       – dữ liệu thế giới: toàn bộ ảnh cảnh vật (spr/*) mà bản đồ nào cũng cần
     Lần đầu tải lâu (trình duyệt lưu lại), lần sau chỉ kiểm tra nên nhanh. Sau 12 giây hiện nút "Vào ngay" để bỏ chờ.
   · Bước 2 — CHỌN MÁY CHỦ (#hkCong .sv): thanh máy chủ + danh sách, nút Trở lại / Tiếp tục. Danh sách ở SERVERS bên dưới.
   · Bước 3 — ĐĂNG NHẬP: vẫn là #loginScr / #loginF của game (máy chủ riêng bắt sự kiện submit của form này),
     chỉ thêm tranh nền phủ kín, ẩn tên game và thêm nút "Trở lại" (về chọn máy chủ).
   · Bước 4 — chọn / tạo nhân vật của game: thêm nút "Trở lại" ở màn chọn (về đăng nhập); màn tạo khi chưa có nhân vật
     nào cũng có "Trở về" (về đăng nhập); ở bước đặt tên thì "Trở về" lùi về bước chọn phái.
   · Tắt: localStorage 'hk.cong' = '0'. Trạng thái: HK.CONG.state(). Mở lại màn chọn máy chủ: HK.CONG.show('sv').
   ===================================================================== */
(function (HK) {
  'use strict';
  if (!HK || HK._cong) return; HK._cong = true;
  const $ = id => document.getElementById(id), D = document.documentElement;
  const ls = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } } };
  const ss = k => { try { return sessionStorage.getItem(k); } catch (e) { return null; } };
  if (ls.get('hk.cong') === '0') return;

  // ---- danh sách máy chủ (sửa ở đây; id dùng để nhớ lựa chọn) ----
  const SERVERS = [{ id: 's1', name: 'Văn Lang 1', tag: 'Mới', st: 'Thông suốt' }];
  const BG = { ld: 'canh/tai/melinh.webp', sv: 'canh/tai/thanglong.webp', lg: 'canh/tai/hoalu.webp' };   // tranh nền từng bước
  const base = () => (HK.VL && HK.VL.base) || 'assets/';
  const started = () => !!(HK.game && HK.game.started);
  const vis = id => { const e = $(id); return !!e && !e.hidden; };
  const chars = () => { try { return (HK.preAPI && HK.preAPI.chars()) || []; } catch (e) { return []; } };

  const fresh = !ss('hk.auto') && !ss('hk.sess');   // mở game mới (không phải tải lại trang giữa chừng)
  const C = { step: fresh ? 'ld' : null, done: false, skip: false, pct: 0, mb: 0, t0: performance.now(), what: '', first: ls.get('hk.congOk') !== '1', srv: ls.get('hk.srv') || SERVERS[0].id };
  if (!SERVERS.some(s => s.id === C.srv)) C.srv = SERVERS[0].id;
  const curSrv = () => SERVERS.find(s => s.id === C.srv) || SERVERS[0];

  // ---------------- giao diện ----------------
  const CSS = `
#hkCong{position:fixed;left:0;top:0;right:0;bottom:0;z-index:9600;display:none;overflow:hidden;background:#0e0705;color:#f4ead8;font-family:var(--f-body,system-ui,sans-serif);touch-action:manipulation;-webkit-user-select:none;user-select:none}
html.congOn #hkCong{display:block}
#hkCong .bg{position:absolute;left:0;top:0;width:100%;height:100%;background:center/cover no-repeat;opacity:0;transition:opacity .7s}
#hkCong .bg.on{opacity:1}
#hkCong .sh{position:absolute;left:0;right:0;bottom:0;height:46%;background:linear-gradient(180deg,rgba(10,5,3,0),rgba(10,5,3,.78));pointer-events:none}
#hkCong .pn{position:absolute;left:50%;transform:translateX(-50%);bottom:max(4.5vh,16px);width:min(90vw,900px);display:none;flex-direction:column;align-items:center;gap:clamp(8px,1.8vh,16px)}
#hkCong[data-step="ld"] .ld,#hkCong[data-step="sv"] .sv{display:flex}
#hkCong .row{display:flex;align-items:baseline;gap:12px;width:100%;font-size:clamp(13px,1.45vw,17px);text-shadow:0 1px 3px #000,0 0 8px rgba(0,0,0,.7)}
#hkCong .row .pc{margin-left:auto;color:#ffd98a;font-weight:700;white-space:nowrap}
#hkCong .trk{position:relative;width:100%;height:clamp(12px,2.2vh,18px);border-radius:3px;background:rgba(20,12,6,.8);border:1px solid #b08a4a;box-shadow:inset 0 1px 4px rgba(0,0,0,.7),0 0 0 3px rgba(20,12,6,.35)}
#hkCong .fil{position:absolute;left:0;top:0;bottom:0;width:0;border-radius:2px;background:linear-gradient(180deg,#fff0c0,#f0c060 45%,#c8862e);box-shadow:0 0 14px rgba(255,200,100,.7);transition:width .35s ease-out}
#hkCong .fil::after{content:"";position:absolute;right:-14px;top:50%;width:30px;height:30px;margin-top:-15px;border-radius:50%;background:radial-gradient(circle,rgba(255,246,214,.95),rgba(255,206,120,.4) 45%,rgba(255,206,120,0) 70%)}
#hkCong .tip{font-size:clamp(12px,1.25vw,15px);color:#eadcbc;text-align:center;text-shadow:0 1px 3px #000;min-height:1.3em}
#hkCong .bts{display:flex;gap:clamp(12px,2vw,22px);justify-content:center;align-items:center;min-height:clamp(40px,7vh,54px)}
#hkCong button{font-family:var(--f-disp,Georgia,serif);cursor:pointer;-webkit-tap-highlight-color:transparent}
#hkCong .b1,#hkCong .b2{min-width:clamp(120px,15vw,200px);padding:clamp(8px,1.4vh,13px) clamp(18px,2.4vw,34px);font-size:clamp(15px,1.7vw,21px);font-weight:800;border-radius:4px;letter-spacing:.02em}
#hkCong .b1{color:#3a1c08;background:linear-gradient(180deg,#ffe9ae,#e9b659 55%,#c48a34);border:2px solid #fff1c8;box-shadow:0 0 0 1px #7a4f1c,0 4px 14px rgba(0,0,0,.5),0 0 18px rgba(255,200,110,.35)}
#hkCong .b2{color:#f1dfb6;background:linear-gradient(180deg,rgba(60,32,20,.92),rgba(30,15,9,.92));border:2px solid #b08a4a;box-shadow:0 4px 14px rgba(0,0,0,.5)}
#hkCong .b1:active,#hkCong .b2:active{transform:translateY(1px);filter:brightness(1.08)}
#hkCong [hidden]{display:none!important}
#hkCong .svb{display:flex;align-items:center;gap:clamp(10px,1.6vw,18px);width:min(74vw,620px);padding:clamp(9px,1.6vh,14px) clamp(16px,2.4vw,28px);box-sizing:border-box;color:#fff6e0;font-size:clamp(16px,1.9vw,24px);font-weight:700;
  background:linear-gradient(180deg,rgba(34,22,14,.86),rgba(18,10,6,.9));border:1px solid #b08a4a;border-radius:3px;box-shadow:0 0 0 3px rgba(18,10,6,.4),0 6px 18px rgba(0,0,0,.5)}
#hkCong .svb small{font:600 clamp(11px,1.1vw,14px) var(--f-body,system-ui,sans-serif);color:#cdbb92}
#hkCong .svb b{flex:1;text-align:center;font-weight:800}
#hkCong .svb i,#hkCong .li i{font-style:normal;font:600 clamp(11px,1.1vw,14px) var(--f-body,system-ui,sans-serif);color:#8fe08a;white-space:nowrap}
#hkCong .svb i::before,#hkCong .li i::before{content:"";display:inline-block;width:8px;height:8px;border-radius:50%;background:#59d255;box-shadow:0 0 8px #59d255;margin-right:6px;vertical-align:middle}
#hkCong .svb u{text-decoration:none;color:#e6bd6a;font-size:.8em}
#hkCong .ls{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(86vw,520px);max-height:76vh;overflow:auto;display:none;flex-direction:column;gap:10px;padding:clamp(14px,2.4vh,22px);box-sizing:border-box;
  background:linear-gradient(180deg,rgba(40,24,15,.97),rgba(20,11,7,.97));border:2px solid #b08a4a;border-radius:6px;box-shadow:0 0 0 4px rgba(18,10,6,.5),0 20px 60px rgba(0,0,0,.7)}
#hkCong.lsOn .ls{display:flex}
#hkCong.lsOn .dim{position:absolute;left:0;top:0;right:0;bottom:0;background:rgba(0,0,0,.5)}
#hkCong .ls h3{margin:0 0 4px;font:800 clamp(17px,2vw,22px) var(--f-disp,Georgia,serif);color:#ffd98a;text-align:center}
#hkCong .li{display:flex;align-items:center;gap:12px;width:100%;padding:11px 16px;box-sizing:border-box;font-size:clamp(15px,1.7vw,19px);font-weight:700;color:#fff6e0;background:rgba(255,236,190,.06);border:1px solid rgba(176,138,74,.6);border-radius:4px;text-align:left}
#hkCong .li.on{border-color:#ffe2a0;background:rgba(255,214,130,.16);box-shadow:0 0 12px rgba(255,200,110,.3)}
#hkCong .li b{flex:1}
#hkCong .li em{font-style:normal;font:700 11px var(--f-body,system-ui,sans-serif);color:#3a1c08;background:#f0c060;border-radius:999px;padding:2px 8px}
/* đăng nhập: tranh nền + khung tài khoản / mật khẩu */
html.hkCong #loginScr{background:#0e0705 var(--congLg,none) center/cover no-repeat!important;align-items:center!important;justify-content:center!important}
html.hkCong body:has(#loginScr:not([hidden])) #introTitle{display:none!important}
html.hkCong #loginScr .lgRow{display:flex;gap:10px;align-items:stretch}
html.hkCong #loginScr .lgRow>.btn{flex:1}
/* nút Trở lại ở màn chọn nhân vật */
#congSelBack{position:fixed;left:clamp(14px,3vw,34px);bottom:max(14px,env(safe-area-inset-bottom,0px));z-index:60;display:none;align-items:center;gap:8px;padding:8px 16px 8px 10px;cursor:pointer;
  font:800 clamp(15px,1.6vw,19px) var(--f-disp,Georgia,serif);color:#f4fbff;background:linear-gradient(180deg,rgba(12,30,70,.82),rgba(12,30,70,.6));border:1px solid rgba(170,215,255,.5);border-radius:999px;box-shadow:0 6px 18px rgba(0,10,40,.45);text-shadow:0 0 10px rgba(120,200,255,.8)}
#congSelBack span{font-size:1.5em;line-height:1}
html.congSel #congSelBack{display:inline-flex}
`;
  let root = null;
  const q = s => root.querySelector(s);
  function build() {
    if (root || !document.body) return;
    const st = document.createElement('style'); st.id = 'hkCongCss'; st.textContent = CSS; (document.head || D).appendChild(st);
    D.classList.add('hkCong'); D.style.setProperty('--congLg', 'url("' + base() + BG.lg + '")');
    root = document.createElement('div'); root.id = 'hkCong';
    root.innerHTML = '<div class="bg" data-k="ld"></div><div class="bg" data-k="sv"></div><div class="sh"></div>' +
      '<div class="pn ld"><div class="row"><span class="tx">Đang chuẩn bị…</span><span class="pc">0%</span></div><div class="trk"><div class="fil"></div></div><div class="tip"></div>' +
      '<div class="bts"><button type="button" class="b1 go" hidden>Tiếp tục</button></div></div>' +
      '<div class="pn sv"><button type="button" class="svb"><small>Máy chủ</small><b></b><i></i><u>▾</u></button>' +
      '<div class="bts"><button type="button" class="b2 bk">Trở lại</button><button type="button" class="b1 go">Tiếp tục</button></div></div>' +
      '<div class="dim"></div><div class="ls" role="dialog" aria-label="Chọn máy chủ"><h3>Chọn máy chủ</h3></div>';
    document.body.appendChild(root);
    for (const k of ['ld', 'sv']) { const el = q('.bg[data-k="' + k + '"]'), im = new Image(); im.onload = () => { el.style.backgroundImage = 'url("' + im.src + '")'; el.dataset.ok = '1'; paintBg(); }; im.src = base() + BG[k]; }
    q('.ld .go').onclick = () => { if (!C.done) C.skip = true; show('sv'); };
    q('.sv .bk').onclick = () => show('ld');
    q('.sv .go').onclick = () => show(null);
    q('.svb').onclick = () => root.classList.add('lsOn');
    q('.dim').onclick = () => root.classList.remove('lsOn');
    const L = q('.ls');
    for (const s of SERVERS) { const b = document.createElement('button'); b.type = 'button'; b.className = 'li'; b.dataset.id = s.id;
      b.innerHTML = '<b></b>' + (s.tag ? '<em></em>' : '') + '<i></i>'; b.querySelector('b').textContent = s.name; if (s.tag) b.querySelector('em').textContent = s.tag; b.querySelector('i').textContent = s.st || 'Thông suốt';
      b.onclick = () => { C.srv = s.id; ls.set('hk.srv', s.id); root.classList.remove('lsOn'); paintSrv(); }; L.appendChild(b); }
    root.addEventListener('keydown', e => e.stopPropagation());
    document.addEventListener('keydown', e => { if (e.key !== 'Enter' || !C.step) return; if (root.classList.contains('lsOn')) root.classList.remove('lsOn'); else if (C.step === 'sv') show(null); else if (C.done) show('sv'); }, true);
    paintSrv(); paintLoad();
    // nút Trở lại của màn đăng nhập (về chọn máy chủ) + nút Trở lại của màn chọn nhân vật (về đăng nhập)
    const ok = $('lgOk');
    if (ok && !$('lgBack')) { const row = document.createElement('div'); row.className = 'lgRow'; ok.parentNode.insertBefore(row, ok);
      const bk = document.createElement('button'); bk.type = 'button'; bk.id = 'lgBack'; bk.className = 'btn'; bk.textContent = 'Trở lại'; bk.onclick = () => show('sv');
      row.append(bk, ok); ok.textContent = 'Tiếp tục'; }
    if (!$('congSelBack')) { const b = document.createElement('button'); b.type = 'button'; b.id = 'congSelBack'; b.innerHTML = '<span>↶</span>Trở lại'; b.onclick = () => { const o = $('selOut'); if (o) o.click(); }; document.body.appendChild(b); }
  }
  function paintBg() { if (!root) return; const k = C.step === 'sv' ? 'sv' : 'ld'; for (const el of root.querySelectorAll('.bg')) el.classList.toggle('on', el.dataset.k === k && el.dataset.ok === '1'); }
  function paintSrv() { if (!root) return; const s = curSrv(); q('.svb b').textContent = s.name; q('.svb i').textContent = s.st || 'Thông suốt'; for (const b of root.querySelectorAll('.li')) b.classList.toggle('on', b.dataset.id === C.srv); }
  function paintLoad() {
    if (!root) return;
    const p = C.done ? 100 : Math.min(99, Math.round(C.pct * 100));
    q('.fil').style.width = p + '%'; q('.pc').textContent = p + '%' + (C.mb >= 0.1 ? ' · ' + C.mb.toFixed(1) + ' MB' : '');
    q('.tx').textContent = C.done ? 'Đã tải xong dữ liệu' : (C.what || 'Đang chuẩn bị…');
    q('.tip').textContent = C.done ? 'Sẵn sàng vào game.' : C.first ? 'Lần đầu vào game cần tải đủ dữ liệu nên hơi lâu. Những lần sau sẽ nhanh hơn.' : 'Đang kiểm tra dữ liệu đã lưu trên máy…';
    const go = q('.ld .go'), late = performance.now() - C.t0 > 12000;
    go.hidden = !(C.done || late); go.textContent = C.done ? 'Tiếp tục' : 'Vào ngay'; go.className = (C.done ? 'b1' : 'b2') + ' go';
  }
  function show(step) {
    build(); C.step = step; if (!root) return;
    root.classList.remove('lsOn'); if (step) root.dataset.step = step;
    D.classList.toggle('congOn', !!step); paintBg(); paintLoad();
    try { const a = document.activeElement; if (step && a && a.blur && !root.contains(a)) a.blur(); } catch (e) { }
    if (!step && vis('loginScr') && !HK.MOBILE) setTimeout(() => { const u = $('lgU'), p = $('lgP'); try { ((u && u.value && p) || u).focus(); } catch (e) { } }, 60);
  }

  // ---------------- tải dữ liệu ----------------
  function meter() {   // cộng dung lượng đã tải (MB) từ nhật ký tải của trình duyệt
    try { const po = new PerformanceObserver(l => { for (const e of l.getEntries()) { if (C.done) return; C.mb += (e.encodedBodySize || e.transferSize || 0) / 1048576; } });
      po.observe({ type: 'resource', buffered: false }); return po; } catch (e) { return null; }
  }
  const lim = (p, ms) => Promise.race([Promise.resolve(p).catch(e => { console.warn('cổng vào game', e); }), new Promise(r => setTimeout(r, ms))]);
  const imgP = u => new Promise(r => { const i = new Image(); i.onload = i.onerror = () => r(); i.src = u; });
  async function preload() {
    const po = meter(), VL = HK.VL, API = HK.preAPI, F = HK.FACTIONS || {};
    const MOB = !!HK.MOBILE || /iPad|iPhone|iPod|Android/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);   // bản 337: iPadOS báo là Mac
    const facs = Object.keys(F).filter(k => F[k] && F[k].routes), heroes = []; for (const f of facs) for (const sx of ['M', 'F']) heroes.push([f, sx]);
    let sprKeys = [];
    const W = { img: 6, hero: heroes.length * 3, spr: 30 }; let u = 0; const tot = () => W.img + W.hero + W.spr;
    const bump = (d, what) => { u += d; C.pct = Math.min(1, u / tot()); if (what) C.what = what; paintLoad(); };
    const tick = setInterval(paintLoad, 500);
    try {
      // 1) ảnh nền + khung của màn chọn / tạo nhân vật
      C.what = 'Đang tải màn chọn và tạo nhân vật…'; paintLoad();
      try { const T = HK.TNV || {}; if (T.loadBg) T.loadBg(); if (T.loadTb) T.loadTb(); } catch (e) { }
      const b = base(), imgs = [b + BG.lg, b + 'canh/chon_nv.webp', b + 'canh/tao_nv.webp', b + 'canh/chon_nv_ui.webp', b + 'canh/tao_nv_ui.webp', b + 'canh/be_tre.webp'];
      await lim(Promise.all(imgs.map(x => imgP(x).then(() => bump(1)))), 30000); u = W.img; bump(0);
      // 2) chín phái × nam / nữ: mô hình, trang phục, động tác, hiệu ứng chiêu, vũ khí mẫu
      // bản 337: máy tính bảng / điện thoại (iPad, iPhone, Android) — chỉ tải tệp vào bộ nhớ đệm của trình duyệt, KHÔNG giải mã ảnh / dựng mô hình.
      // Dựng sẵn 18 mô hình + mọi ảnh cảnh vật làm Safari trên iPad hết bộ nhớ: ảnh giao diện, cảnh nền, nhân vật đều không hiện (chủ dự án báo 11/11).
      if (MOB && VL) {
        const B = VL.base, warm = x => lim(fetch(B + x).then(r => r.ok ? r.arrayBuffer() : null).catch(() => null), 60000);
        const jobs = [];
        for (const f of facs) { const Fx = F[f];
          jobs.push(['Đang tải môn phái ' + (Fx.name || f) + '…', async () => {
            const r = await lim(fetch(B + 'outfit/' + f + '.json?v=18').then(r => r.ok ? r.json() : null).catch(() => null), 30000); const J = r || {};
            const L = new Set(); if (J.tex) L.add(J.tex); for (const M of Object.values(J.models || {})) { if (M.bin) L.add(M.bin); if (M.tex) L.add(M.tex); }
            for (const ro of Object.values(Fx.routes || {})) if (ro && ro.vl != null) L.add('ani/r' + ro.vl + '.wasm');
            const C2 = HK.VKH && HK.VKH.FAC && HK.VKH.FAC[f]; if (C2) { L.add(C2.file + '.wasm?v=5'); L.add(C2.file + '.webp?v=3'); }
            for (const x of L) await warm(x);
          }]); }
        let i = 0, n = 0; const step = (W.hero) / Math.max(1, jobs.length);
        const one = async () => { while (i < jobs.length) { const [w, fn] = jobs[i++]; C.what = w; paintLoad(); await lim(fn(), 60000); n++; bump(step, 'Đang tải môn phái… (' + n + '/' + jobs.length + ')'); } };
        await Promise.all([one(), one()]);
        u = W.img + W.hero; bump(0);
        if (HK.SP && HK.SP.load) {
          C.what = 'Đang tải dữ liệu thế giới…'; paintLoad();
          const man = await lim(HK.SP.load(), 30000); const ks = man ? Object.keys(man) : []; let d = 0, j = 0; const each = W.spr / Math.max(1, ks.length);
          const one2 = async () => { while (j < ks.length) { const k = ks[j++]; await warm('spr/' + k + '.webp'); d++; bump(each, 'Đang tải dữ liệu thế giới… (' + d + '/' + ks.length + ')'); } };
          await lim(Promise.all([one2(), one2(), one2()]), 240000);
        }
      } else if (API && API.makeHero) {
        let i = 0, n = 0;
        const one = async () => { while (i < heroes.length) { const [f, sx] = heroes[i++], lp = Object.keys(F[f].routes)[0];
          await lim((async () => { await API.makeHero(f, lp, sx); if (API.fxFac) await API.fxFac(f); const P = HK.VKH && HK.VKH.packs && HK.VKH.packs[f]; if (P && P.then) await P; })(), 40000);
          n++; bump(3, 'Đang tải môn phái ' + (F[f].name || f) + '… (' + n + '/' + heroes.length + ')'); } };
        await Promise.all([one(), one()]);
      }
      u = W.img + W.hero; bump(0);
      // 3) dữ liệu thế giới: ảnh cảnh vật dùng chung cho mọi bản đồ
      if (!MOB && HK.SP && HK.SP.load && VL && VL.texReady) {
        C.what = 'Đang tải dữ liệu thế giới…'; paintLoad();
        const man = await lim(HK.SP.load(), 30000); sprKeys = man ? Object.keys(man) : [];
        let d = 0; const each = W.spr / Math.max(1, sprKeys.length);
        await lim(Promise.all(sprKeys.map(k => Promise.resolve().then(() => VL.texReady('spr/' + k + '.webp')).catch(() => 0).then(() => { d++; bump(each, 'Đang tải dữ liệu thế giới… (' + d + '/' + sprKeys.length + ')'); }))), 180000);
      }
    } catch (e) { console.warn('cổng vào game', e); }
    clearInterval(tick); C.pct = 1; C.done = true; ls.set('hk.congOk', '1'); try { po && po.disconnect(); } catch (e) { }
    paintLoad();
    if (C.step === 'ld' && !C.skip) setTimeout(() => { if (C.step === 'ld') show('sv'); }, 450);
  }

  // ---------------- nút Trở lại của màn chọn / tạo nhân vật ----------------
  document.addEventListener('click', e => {
    const t = e.target && e.target.closest ? e.target.closest('#crBack') : null; if (!t || started()) return;
    const crn = $('crn');
    if (crn && crn.classList.contains('s2')) { e.stopPropagation(); e.preventDefault(); crn.classList.remove('s2'); try { window.dispatchEvent(new Event('resize')); } catch (_) { } return; }   // đang đặt tên → lùi về chọn phái
    if (!chars().length) { e.stopPropagation(); e.preventDefault(); const o = $('selOut'); if (o) o.click(); }   // chưa có nhân vật → về đăng nhập
  }, true);
  setInterval(() => {
    if (started()) { D.classList.remove('congSel'); return; }
    const cb = $('crBack'); if (cb && cb.hidden && vis('crScr')) cb.hidden = false;
    D.classList.toggle('congSel', !C.step && vis('selScr') && !vis('loadScr'));
  }, 250);

  function boot() {
    build();
    if (!fresh) return;
    show('ld');
    const go = () => preload().catch(e => { console.warn(e); C.done = true; paintLoad(); show('sv'); });
    let n = 0; const wait = () => { if ((HK.preAPI && HK.VL && HK.FACTIONS) || ++n > 60) go(); else setTimeout(wait, 100); }; wait();
  }
  HK.CONG = { show, servers: SERVERS, server: curSrv, state: () => ({ fresh, step: C.step, done: C.done, pct: +C.pct.toFixed(3), mb: +C.mb.toFixed(1), what: C.what, srv: C.srv }) };
  if (document.body) boot(); else document.addEventListener('DOMContentLoaded', boot);
})(window.HK);
