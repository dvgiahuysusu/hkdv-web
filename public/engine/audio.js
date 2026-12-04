/* =====================================================================
   audio.js — âm thanh tự tạo bằng Web Audio (không cần tệp nhạc):
   • nhạc nền ngũ cung theo từng map / từng vùng: đàn tranh (gảy dây Karplus-Strong),
     sáo trúc, đàn bầu (luyến), trống, mõ, chuông — nhạc sinh ngẫu nhiên nên không lặp
   • tiếng chiêu theo hệ của môn phái, tiếng trúng đòn, thăng cấp, nhặt đồ…
   • giọng NPC: đọc câu thoại tiếng Việt bằng giọng đọc có sẵn của máy (speechSynthesis)
   ===================================================================== */
(function (HK) {
  'use strict';
  const A = HK.audio = { ctx: null, on: false, theme: null, voices: [], speaking: false };
  const CFG = () => HK.CFG;
  const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[(Math.random() * a.length) | 0];

  // ---- khởi động sau lần chạm đầu tiên (trình duyệt bắt buộc) ----
  A.unlock = function () {
    if (A.ctx) { if (A.ctx.state === 'suspended') A.ctx.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    const ctx = A.ctx = new C();
    A.master = ctx.createGain(); A.master.gain.value = 0.9; A.master.connect(ctx.destination);
    // vang phòng nhẹ (xung tự tạo)
    const len = ctx.sampleRate * 2.6, ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
    A.verb = ctx.createConvolver(); A.verb.buffer = ir; const vg = ctx.createGain(); vg.gain.value = 0.32; A.verb.connect(vg); vg.connect(A.master);
    A.music = ctx.createGain(); A.music.connect(A.master); A.music.connect(A.verb);
    A.musicF = ctx.createGain(); A.musicF.connect(A.master);   // bản 347: nhạc thu sẵn (tệp mp3) — đi thẳng, không qua vang
    A.sfx = ctx.createGain(); A.sfx.connect(A.master); const sv = ctx.createGain(); sv.gain.value = 0.35; A.sfx.connect(sv); sv.connect(A.verb);
    A.noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const nd = A.noise.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    A.applyVol(); A.on = true;
    fileInit();
    if (A._want) A.setTheme(A._want, true);
    setInterval(sched, 90);
  };
  ['pointerdown', 'keydown', 'touchend'].forEach(ev => addEventListener(ev, () => A.unlock(), { passive: true }));
  A.applyVol = function () {
    if (!A.ctx) return; const t = A.ctx.currentTime, c = CFG();
    const mv = c.music === false ? 0 : (c.musicVol != null ? c.musicVol : 0.42) * (A.speaking ? (A.duck || 0.35) : 1);
    A.music.gain.setTargetAtTime(mv, t, 0.25); if (A.musicF) A.musicF.gain.setTargetAtTime(mv * 1.15, t, 0.25);
    A.sfx.gain.setTargetAtTime(c.sfx === false ? 0 : (c.sfxVol != null ? c.sfxVol : 0.7), t, 0.05);
  };

  // ======================= NHẠC CỤ =======================
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  const ksCache = {};
  // đàn tranh: dây gảy Karplus-Strong, tính sẵn một lần cho mỗi nốt
  function ksBuf(m, bright) {
    const k = m + ':' + bright; if (ksCache[k]) return ksCache[k];
    const ctx = A.ctx, sr = ctx.sampleRate, f = mtof(m), N = Math.max(2, Math.round(sr / f)), len = Math.round(sr * 2.4), b = ctx.createBuffer(1, len, sr), d = b.getChannelData(0);
    const line = new Float32Array(N); for (let i = 0; i < N; i++) line[i] = (Math.random() * 2 - 1) * (i < N * 0.5 ? 1 : 0.6);
    const damp = 0.996 - (bright ? 0 : 0.002) - Math.max(0, (m - 72)) * 0.0004; let p = 0, prev = 0;
    for (let i = 0; i < len; i++) { const cur = line[p], nx = line[(p + 1) % N]; const v = damp * 0.5 * (cur + nx); line[p] = v; d[i] = cur * 0.6 + prev * 0.4; prev = cur; p = (p + 1) % N; }
    return ksCache[k] = b;
  }
  function pluck(t, m, vel, dest, bend) {
    const ctx = A.ctx, s = ctx.createBufferSource(); s.buffer = ksBuf(m, vel > 0.6);
    if (bend) { s.playbackRate.setValueAtTime(1, t); s.playbackRate.linearRampToValueAtTime(1, t + 0.18); s.playbackRate.linearRampToValueAtTime(Math.pow(2, bend / 12), t + 0.42); s.playbackRate.linearRampToValueAtTime(1, t + 0.9); }   // nhấn nhá kiểu đàn tranh
    const g = ctx.createGain(); g.gain.value = vel * 0.55; const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400 + vel * 3000;
    s.connect(lp); lp.connect(g); g.connect(dest); s.start(t); s.stop(t + 2.4);
  }
  // sáo trúc: sin + bồi âm nhẹ + hơi thở + rung
  function flute(t, m, dur, vel, dest) {
    const ctx = A.ctx, f = mtof(m), o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
    o.type = 'sine'; o.frequency.value = f; o2.type = 'triangle'; o2.frequency.value = f * 2; const g2 = ctx.createGain(); g2.gain.value = 0.12;
    lfo.frequency.value = 5.2; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * 0.012, t + dur * 0.6); lfo.connect(lg); lg.connect(o.frequency); lg.connect(o2.frequency);
    o.frequency.setValueAtTime(f * 0.97, t); o.frequency.linearRampToValueAtTime(f, t + 0.08);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel * 0.2, t + 0.09); g.gain.setValueAtTime(vel * 0.2, t + dur * 0.75); g.gain.linearRampToValueAtTime(0, t + dur);
    const n = ctx.createBufferSource(); n.buffer = A.noise; n.loop = true; const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f * 2; bp.Q.value = 2; const ng = ctx.createGain(); ng.gain.value = vel * 0.05;
    o.connect(g); o2.connect(g2); g2.connect(g); n.connect(bp); bp.connect(ng); ng.connect(g); g.connect(dest);
    [o, o2, lfo, n].forEach(x => { x.start(t); x.stop(t + dur + 0.05); });
  }
  // đàn bầu: một dây, luyến lên xuống mềm
  function dan_bau(t, m, m2, dur, vel, dest) {
    const ctx = A.ctx, o = ctx.createOscillator(), g = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain(), f = mtof(m);
    o.type = 'sine'; o.frequency.setValueAtTime(f, t); if (m2 != null) o.frequency.exponentialRampToValueAtTime(mtof(m2), t + dur * 0.55);
    lfo.frequency.value = 4.6; lg.gain.value = f * 0.018; lfo.connect(lg); lg.connect(o.frequency);
    const o3 = ctx.createOscillator(); o3.type = 'sine'; o3.frequency.setValueAtTime(f * 2, t); if (m2 != null) o3.frequency.exponentialRampToValueAtTime(mtof(m2) * 2, t + dur * 0.55); const g3 = ctx.createGain(); g3.gain.value = 0.18;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel * 0.24, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    o.connect(g); o3.connect(g3); g3.connect(g); g.connect(dest); [o, o3, lfo].forEach(x => { x.start(t); x.stop(t + dur + 0.05); });
  }
  function drum(t, vel, dest, low) {
    const ctx = A.ctx, o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine';
    o.frequency.setValueAtTime(low ? 95 : 150, t); o.frequency.exponentialRampToValueAtTime(low ? 42 : 70, t + 0.35);
    g.gain.setValueAtTime(vel * 0.7, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.5); o.connect(g); g.connect(dest); o.start(t); o.stop(t + 0.55);
    noiseHit(t, vel * 0.25, 900, 0.06, dest);
  }
  function mo(t, vel, dest) { const ctx = A.ctx, o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(820, t); o.frequency.exponentialRampToValueAtTime(700, t + 0.08); g.gain.setValueAtTime(vel * 0.3, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.12); o.connect(g); g.connect(dest); o.start(t); o.stop(t + 0.14); }
  function bell(t, f, vel, dest, dur) {
    const ctx = A.ctx; dur = dur || 3;
    [[1, 1], [2.76, 0.45], [5.4, 0.25], [8.9, 0.12]].forEach(([r, a]) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = f * r; g.gain.setValueAtTime(vel * a * 0.25, t); g.gain.exponentialRampToValueAtTime(0.0005, t + dur / r * 1.6); o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur); });
  }
  function noiseHit(t, vel, freq, dur, dest, type, q, sweep) {
    const ctx = A.ctx, n = ctx.createBufferSource(); n.buffer = A.noise; n.playbackRate.value = rnd(0.8, 1.2);
    const f = ctx.createBiquadFilter(); f.type = type || 'bandpass'; f.frequency.setValueAtTime(freq, t); if (sweep) f.frequency.exponentialRampToValueAtTime(sweep, t + dur); f.Q.value = q || 1;
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vel, t + Math.min(0.02, dur * 0.2)); g.gain.exponentialRampToValueAtTime(0.0005, t + dur);
    n.connect(f); f.connect(g); g.connect(dest); n.start(t, rnd(0, 0.5)); n.stop(t + dur + 0.05);
  }

  // ======================= NHẠC NỀN SINH NGẪU NHIÊN =======================
  // ngũ cung: 'bac' (điệu Bắc, vui), 'oan' (điệu Oán, buồn), 'nam' (điệu Nam, trầm)
  const SCALE = { bac: [0, 2, 5, 7, 9], oan: [0, 3, 5, 7, 10], nam: [0, 2, 5, 7, 10] };
  const THEMES = {
    lang: { bpm: 72, root: 57, scale: 'bac', lead: 'tranh', flute: 0.5, bau: 0.25, drum: 0, mo: 0, bell: 0, dens: 0.75 },     // làng: đàn tranh vui, sáo
    dem: { bpm: 58, root: 55, scale: 'oan', lead: 'tranh', flute: 0.35, bau: 0.4, drum: 0, mo: 0, bell: 0.05, dens: 0.5 },     // đêm: điệu oán, thưa
    den: { bpm: 54, root: 52, scale: 'nam', lead: 'bau', flute: 0.6, bau: 0.7, drum: 0, mo: 0.6, bell: 0.25, dens: 0.45 },     // đền đình: chuông mõ, đàn bầu
    trai: { bpm: 92, root: 50, scale: 'nam', lead: 'tranh', flute: 0.2, bau: 0.15, drum: 1, mo: 0, bell: 0, dens: 0.8 },       // trại lính: trống trận
    dong: { bpm: 66, root: 60, scale: 'bac', lead: 'flute', flute: 0.9, bau: 0.2, drum: 0, mo: 0, bell: 0, dens: 0.6 },        // đồng ruộng: sáo diều
    song: { bpm: 60, root: 55, scale: 'oan', lead: 'bau', flute: 0.4, bau: 0.8, drum: 0, mo: 0, bell: 0, dens: 0.5 },          // bến sông: đàn bầu
    rung: { bpm: 64, root: 52, scale: 'oan', lead: 'tranh', flute: 0.3, bau: 0.3, drum: 0.25, mo: 0.2, bell: 0, dens: 0.55 },   // rừng đồi: u tịch
    trongcom: { song: 'trongcom', bpm: 104, transpose: 0 },  // hoà tấu dân ca quan họ Trống Cơm (Làng Văn Lang)
    hoadang: { song: 'hoadang', bpm: 63, transpose: 0 },     // bản 190: đêm hội hoa đăng — sáo trúc, đàn tranh rải, đàn bầu, chuông (thước phim Hội An)
    dangnhap: { file: 'assets/nhac/dang_nhap.mp3' },   // bản 347: nhạc thu sẵn — cổng làng, tải dữ liệu, tạo / chọn nhân vật
    nhacmap: { file: 'assets/nhac/trong_com.mp3' },     // bản 347: nhạc nền chung cho mọi bản đồ (Trống Cơm hoà tấu)
    sutich: { song: 'sutich', bpm: 72, transpose: 0 }   // bản 201: thước phim sử tích — "Hồn sông núi" tự soạn: chiêng, trống đồng, sáo trúc, đàn tranh, đàn bầu
  };
  A.THEMES = THEMES;
  const M = { next: 0, beat: 0, deg: 0, bar: 0, phrase: [], th: null, bus: null };
  // ---- bản 347: nhạc thu sẵn (tệp mp3) — mỗi tệp một thẻ <audio> phát lặp, nối vào Web Audio để chung âm lượng / hạ nhạc khi NPC nói ----
  const FILE = {};   // đường dẫn → { el, g, src }
  function fileEl(url) {
    if (FILE[url]) return FILE[url];
    const el = new Audio(); el.src = url; el.loop = true; el.preload = 'auto'; el.crossOrigin = 'anonymous';
    const o = FILE[url] = { el, g: null };
    if (A.ctx) { try { o.g = A.ctx.createGain(); o.g.gain.value = 0; A.ctx.createMediaElementSource(el).connect(o.g); o.g.connect(A.musicF); } catch (e) { console.warn('nhạc tệp', e); } }
    return o;
  }
  function fileInit() {   // gọi trong lần chạm đầu: mở khoá sẵn mọi thẻ nhạc (Safari / iOS)
    for (const k in THEMES) { const f = THEMES[k].file; if (!f) continue; const o = fileEl(f);
      if (A._want && THEMES[A._want] && THEMES[A._want].file === f) continue;
      try { const p = o.el.play(); if (p && p.then) p.then(() => { if (A.fileCur !== o) o.el.pause(); }).catch(() => {}); } catch (e) { } }
  }
  function fileFade(o, to, sec) {
    if (!o) return; clearTimeout(o.tm);
    if (o.g) { const t = A.ctx.currentTime; o.g.gain.cancelScheduledValues(t); o.g.gain.setValueAtTime(o.g.gain.value, t); o.g.gain.linearRampToValueAtTime(to, t + sec); }
    else o.el.volume = to;
    if (to === 0) o.tm = setTimeout(() => { if (A.fileCur !== o) o.el.pause(); }, sec * 1000 + 80);
    else { const p = o.el.play(); if (p && p.catch) p.catch(() => { A._retry = true; }); }
  }
  addEventListener('pointerdown', () => { if (A._retry && A.fileCur) { A._retry = false; A.fileCur.el.play().catch(() => {}); } }, { passive: true });
  A.setTheme = function (name, now) {
    if (A.lock && name !== A.lock) { A._after = name; return; }   // thước phim đang giữ nhạc riêng
    A._want = name; if (!A.ctx || (A.theme === name && (M.bus || A.fileCur))) return;
    const ctx = A.ctx, t = ctx.currentTime;
    if (M.bus) { const old = M.bus; old.gain.setTargetAtTime(0, t, 0.8); setTimeout(() => old.disconnect(), 4000); }   // chuyển nhạc mượt
    const th = THEMES[name] || THEMES.lang;
    if (th.file) {   // nhạc tệp: nhạc sinh im, tệp mới mờ vào, tệp cũ mờ ra
      const o = fileEl(th.file); if (A.fileCur && A.fileCur !== o) fileFade(A.fileCur, 0, 2.2);
      A.fileCur = o; fileFade(o, 1, now ? 0.6 : 2.5);
      M.bus = null; M.th = null; A.theme = name; return;
    }
    if (A.fileCur) { fileFade(A.fileCur, 0, 2.2); A.fileCur = null; }
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.setTargetAtTime(1, t + (now ? 0 : 1.2), 0.9); g.connect(A.music);
    M.bus = g; M.th = THEMES[name] || THEMES.lang; A.theme = name; M.next = t + 0.15; M.beat = 0; M.bar = 0; M.deg = 0; M.phrase = []; M.ev = null; M.pass = 0;
  };
  const note = (th, deg) => { const sc = SCALE[th.scale], o = Math.floor(deg / 5), i = ((deg % 5) + 5) % 5; return th.root + o * 12 + sc[i]; };
  function newPhrase(th) {
    const rh = pick([[1, 0.5, 0.5, 1, 1], [1.5, 0.5, 1, 1], [0.5, 0.5, 1, 0.5, 0.5, 1], [2, 1, 1], [1, 1, 2], [0.75, 0.25, 1, 2]]);
    const out = []; let d = M.deg;
    rh.forEach((dur, i) => { d += pick([-2, -1, -1, 1, 1, 2, 0]); d = Math.max(3, Math.min(12, d)); if (i === rh.length - 1 && Math.random() < 0.6) d = pick([5, 7, 10]); out.push({ d, dur, rest: Math.random() > th.dens && i > 0 }); });
    M.deg = d; return out;
  }

  // ======================= HOÀ TẤU "TRỐNG CƠM" (dân ca quan họ Bắc Ninh) =======================
  // giai điệu theo cảm âm dân gian; mỗi chữ một móc đơn, chữ cuối câu ngân dài; nốt nối bằng "-" là luyến trong một chữ
  const TC_LINES = [
    'sol sol do2 do2 do2 sol', 'sol sol do2 do2', 'do2 do2 sol fa sol sol', 'do2 do2 sol fa sol sol',
    'do2 do2 re2 do2 re2 mi2', 'do2 do2 re2 do2 re2 mi2', 'mi2 mi2 sol la-sol la-sol la do2', 'do2 do2 sol-fa-sol-la fa la do2 la sol',
    'sol sol do2 do2 sol-la-sol-la do2', 'sol sol do2 do2 sol-la-sol-la do2', 'do2 do2 re2 do2 re2 sol', 'fa2 sol2 fa2 sol2 sol2 mi2-re2-mi2',
    'mi2 mi2 sol2 sol2 mi2 do2 la do2 la sol', 'la-sol fa sol fa-sol-re do', 'la2-sol2 fa2 sol2 fa2-sol2-re2 do2'
  ];
  const PC = { do: 0, re: 2, mi: 4, fa: 5, sol: 7, la: 9, si: 11 };
  const tcNote = tok => { const m = /^([a-z]+)(\d?)$/.exec(tok); return 60 + PC[m[1]] + (m[2] === '2' ? 12 : 0); };
  // trống cơm: mặt trống bịt cơm, tiếng "tung" ấm và "tang" cao
  function tcDrum(t, hi, vel, dest) {
    const ctx = A.ctx, o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine';
    const f0 = hi ? 300 : 175; o.frequency.setValueAtTime(f0 * 1.35, t); o.frequency.exponentialRampToValueAtTime(f0, t + 0.04); o.frequency.exponentialRampToValueAtTime(f0 * 0.9, t + 0.3);
    g.gain.setValueAtTime(vel * 0.55, t); g.gain.exponentialRampToValueAtTime(0.001, t + (hi ? 0.22 : 0.42)); o.connect(g); g.connect(dest); o.start(t); o.stop(t + 0.45);
    noiseHit(t, vel * 0.12, hi ? 2200 : 1200, 0.03, dest);
  }
  // dựng một lượt hoà tấu: dạo trống, giai điệu (đổi nhạc cụ dẫn mỗi lượt), đệm đàn tranh, bè trầm
  function buildSong(pass) {
    const ev = [], lead = ['flute', 'tranh', 'bau'][pass % 3];
    let b = 0;
    const drumBar = (b0, fill) => { [[0, 0], [0.5, 1], [1, 0], [1.5, 1]].forEach(([o, hi]) => ev.push([b0 + o, t => tcDrum(t, hi, hi ? 0.5 : 0.8, M.bus)])); if (fill) ev.push([b0 + 1.75, t => tcDrum(t, 1, 0.4, M.bus)]); };
    const comp = (b0, root) => { [0, 0.5, 1, 1.5].forEach((o, i) => ev.push([b0 + o, t => pluck(t, root + [0, 7, 12, 7][i] - 12, 0.32, M.bus)])); };
    // dạo đầu 2 nhịp
    for (let i = 0; i < 2; i++) { drumBar(b, i === 1); comp(b, 48); b += 2; }
    const spans = [];
    TC_LINES.forEach((line, li) => {
      const toks = line.split(' '), start = b;
      toks.forEach((tok, i) => {
        const notes = tok.split('-'), dur = i === toks.length - 1 ? 1.5 : 0.5, step = dur / notes.length;
        notes.forEach((n, k) => {
          const m = tcNote(n), tt = b + k * step, d = (i === toks.length - 1 && k === notes.length - 1) ? 1.4 : step, sp = 60 / M.th.bpm;
          if (lead === 'flute') ev.push([tt, t => flute(t, m + 12, d * sp * 0.95, 0.85, M.bus)]);
          else if (lead === 'tranh') ev.push([tt, t => pluck(t, m + 12, 0.85, M.bus, d >= 1 ? 1 : 0)]);
          else ev.push([tt, t => dan_bau(t, m + 12, d >= 1 && Math.random() < 0.6 ? m + 14 : null, Math.max(0.4, d * sp * 1.05), 0.8, M.bus)]);
          if (lead !== 'tranh' && d >= 1) ev.push([tt + 0.25, t => pluck(t, m, 0.4, M.bus)]);   // đàn tranh đỡ nốt ngân
        });
        b += dur;
      });
      b += 0.5;   // lấy hơi cuối câu
      const end = tcNote(toks[toks.length - 1].split('-').pop()), root = (end % 12) === 7 ? 43 : 48;
      spans.push([start, b, root]); void li;
      ev.push([start, t => dan_bau(t, root, null, (b - start) * 60 / M.th.bpm * 0.9, 0.35, M.bus)]);
    });
    // đệm liên tục theo phách: trống cơm "tung – tang", đàn tranh rải hợp âm theo nốt kết của câu đang hát
    b = Math.ceil(b / 2) * 2;
    for (let x = 4; x < b - 0.01; x += 0.5) {
      const sp = spans.find(q => x >= q[0] && x < q[1]) || spans[spans.length - 1], k = Math.round(x * 2) % 4;
      ev.push([x, t => pluck(t, sp[2] + [0, 7, 12, 7][k] - 12, k === 0 ? 0.36 : 0.26, M.bus)]);
      const beat = Math.round(x * 2) % 8;
      if (beat === 0 || beat === 4) ev.push([x, t => tcDrum(t, 0, 0.8, M.bus)]); else if (beat === 2 || beat === 6 || beat === 7) ev.push([x, t => tcDrum(t, 1, 0.45, M.bus)]);
    }
    // chuyển lượt: 2 nhịp trống dồn + chuông
    drumBar(b, true); ev.push([b, t => bell(t, mtof(84), 0.5, M.bus, 3)]); b += 2; drumBar(b, true); b += 2;
    ev.sort((x, y) => x[0] - y[0]);
    return { ev, len: b };
  }
  // ======================= "ĐÊM HOA ĐĂNG" (bản 190, nhạc thước phim Hội An) =======================
  // giai điệu ngũ cung điệu Bắc (do re fa sol la) tự soạn, chậm, thả; mỗi chữ 1 phách, chữ cuối câu ngân 3 phách.
  // Lượt 1: sáo trúc dẫn, đàn tranh rải hợp âm; lượt 2: đàn tranh dẫn có nhấn, sáo bè cao; đàn bầu luyến nốt cuối câu; chuông chùa đầu mỗi đoạn.
  const HD_LINES = [
    'sol la do2 la sol fa-sol', 'la sol fa re fa sol', 'do2 re2 do2 la sol la-do2', 'la sol fa sol re do',
    'fa sol la do2 re2 do2-la', 'sol la sol fa re-fa sol', 'do2 la sol fa sol la', 'sol fa re do re-do'
  ];
  function buildHoaDang(pass) {
    const ev = [], sp = () => 60 / M.th.bpm, lead = pass % 2 ? 'tranh' : 'flute';
    let b = 0;
    const arp = (b0, root, n, vel) => { const P = [0, 7, 12, 14, 19, 14, 12, 7]; for (let i = 0; i < n; i++) ev.push([b0 + i * 0.5, t => pluck(t, root + P[i % 8], vel * (i % 4 === 0 ? 1 : 0.72), M.bus)]); };
    // dạo đầu: chuông, đàn tranh rải hai nhịp
    ev.push([0, t => bell(t, mtof(79), 0.42, M.bus, 5)]); arp(0, 48, 8, 0.3); arp(4, 53, 8, 0.28); b = 8;
    HD_LINES.forEach((line, li) => {
      const toks = line.split(' '), start = b;
      if (li % 4 === 0) ev.push([b, t => bell(t, mtof(li ? 84 : 79), 0.32, M.bus, 4.5)]);
      toks.forEach((tok, i) => {
        const notes = tok.split('-'), last = i === toks.length - 1, dur = last ? 3 : 1, step = last ? Math.min(1, dur / notes.length) : dur / notes.length;
        notes.forEach((n, k) => {
          const m = tcNote(n), tt = b + k * step, d = (last && k === notes.length - 1) ? dur - k * step : step;
          if (lead === 'flute') ev.push([tt, t => flute(t, m + 12, d * sp() * 0.96, 0.78, M.bus)]);
          else { ev.push([tt, t => pluck(t, m + 12, 0.78, M.bus, d >= 2 ? 2 : 0)]); if (d >= 1) ev.push([tt, t => flute(t, m + 24, d * sp() * 0.9, 0.32, M.bus)]); }
        });
        b += dur;
      });
      const end = tcNote(toks[toks.length - 1].split('-').pop()), root = [48, 53, 55, 50][li % 4];
      ev.push([b - 3, t => dan_bau(t, end, li % 2 ? end + 2 : null, 3 * sp() * 1.05, 0.38 + (pass ? 0.12 : 0), M.bus)]);
      arp(start, root, Math.round((b - start) * 2), 0.24);
      ev.push([start, t => pluck(t, root - 12, 0.4, M.bus)]);
      b += 1;   // nghỉ lấy hơi
    });
    ev.push([b, t => bell(t, mtof(72), 0.38, M.bus, 6)]); arp(b, 48, 8, 0.22); b += 6;
    ev.sort((x, y) => x[0] - y[0]);
    return { ev, len: b };
  }
  // ======================= "HỒN SÔNG NÚI" (bản 201, nhạc thước phim sử tích) =======================
  // tự soạn, ngũ cung la (la do re mi sol), 72 nhịp/phút, trầm hùng: mở đầu chiêng + trống đồng dồn; đoạn A sáo trúc dẫn, đàn tranh rải;
  // đoạn B trống mỗi phách, đàn tranh dẫn có sáo bè cao, đàn bầu luyến cuối câu; kết bằng chiêng.
  const ST_A = ['la do2 re2 mi2 re2 do2-re2', 'mi2 sol2 mi2 re2 do2 la', 'do2 re2 mi2 sol2 la2 sol2-mi2', 're2 do2 la sol la-do2 la'];
  const ST_B = ['mi2 mi2 sol2 la2 sol2 mi2-re2', 'do2 re2 mi2 re2 do2 la-sol', 'la do2 re2 mi2 sol2-la2 mi2', 're2 mi2 re2 do2 la-sol la'];
  function buildSuTich(pass) {
    const ev = [], sp = () => 60 / M.th.bpm;
    const gong = (b, k) => ev.push([b, t => [[1, 0.7], [1.48, 0.35], [2.02, 0.22], [2.74, 0.12]].forEach(([r, a]) => bell(t, 104 * r, a * (k || 1.1), M.bus, 5.5))]);
    const arp = (b0, root, n, vel) => { const P = [0, 7, 12, 14, 19, 14, 12, 7]; for (let i = 0; i < n; i++) ev.push([b0 + i * 0.5, t => pluck(t, root + P[i % 8], vel * (i % 4 === 0 ? 1 : 0.7), M.bus)]); };
    let b = 0;
    // mở đầu: chiêng, trống đồng dồn dần, nốt trầm
    gong(0, 1.3); ev.push([0, t => pluck(t, 33, 0.7, M.bus)]);
    [[3, 0.3], [4, 0.38], [5, 0.46], [5.5, 0.4], [6, 0.56], [6.5, 0.5], [7, 0.66], [7.25, 0.55], [7.5, 0.72], [7.75, 0.62]].forEach(([o, v]) => ev.push([o, t => drum(t, v, M.bus, true)]));
    ev.push([4, t => dan_bau(t, 57, 62, 4 * sp(), 0.4, M.bus)]);
    b = 8;
    const section = (lines, roots, strong) => {
      lines.forEach((line, li) => {
        const toks = line.split(' '), start = b, lead = strong ? 'tranh' : (pass % 2 ? 'tranh' : 'flute');
        if (li === 0) gong(b, strong ? 1.2 : 0.9);
        toks.forEach((tok, i) => {
          const notes = tok.split('-'), last = i === toks.length - 1, dur = last ? 3 : 1, step = last ? Math.min(1, dur / notes.length) : dur / notes.length;
          notes.forEach((n, k) => {
            const m = tcNote(n), tt = b + k * step, d = (last && k === notes.length - 1) ? dur - k * step : step;
            if (lead === 'flute') ev.push([tt, t => flute(t, m, d * sp() * 0.96, 0.82, M.bus)]);
            else { ev.push([tt, t => pluck(t, m, 0.8, M.bus, d >= 2 ? 2 : 0)]); if (d >= 1) ev.push([tt, t => flute(t, m + 12, d * sp() * 0.9, strong ? 0.36 : 0.28, M.bus)]); }
          });
          b += dur;
        });
        const end = tcNote(toks[toks.length - 1].split('-').pop()), root = roots[li % roots.length];
        ev.push([b - 3, t => dan_bau(t, end - 12, li % 2 ? end - 10 : null, 3 * sp() * 1.05, 0.42, M.bus)]);
        arp(start, root, Math.round((b - start) * 2), 0.22);
        ev.push([start, t => pluck(t, root - 12, 0.5, M.bus)]);
        for (let k = start; k < b; k += 1) {
          const acc = (k - start) % 2 === 0;
          if (acc) ev.push([k, t => drum(t, strong ? 0.62 : 0.5, M.bus, true)]);
          else if (strong) ev.push([k, t => drum(t, 0.3, M.bus, false)]);
          if (strong && (k - start) % 4 === 3) ev.push([k + 0.5, t => drum(t, 0.36, M.bus, true)]);
        }
        b += 1;   // nghỉ lấy hơi
      });
    };
    section(ST_A, [45, 48, 43, 45], false);
    section(ST_B, [48, 43, 45, 45], true);
    gong(b, 1.2); ev.push([b, t => flute(t, 69, 4 * sp(), 0.6, M.bus)]); arp(b, 45, 8, 0.2); ev.push([b, t => pluck(t, 33, 0.6, M.bus)]); b += 7;
    ev.sort((x, y) => x[0] - y[0]);
    return { ev, len: b };
  }
  function schedSong() {
    const ctx = A.ctx, sp = 60 / M.th.bpm, ahead = ctx.currentTime + 0.4;
    if (!M.ev) { M.song = M.th.song === 'hoadang' ? buildHoaDang(M.pass) : M.th.song === 'sutich' ? buildSuTich(M.pass) : buildSong(M.pass); M.ev = M.song.ev; M.ei = 0; M.t0 = Math.max(M.next, ctx.currentTime + 0.05); }
    while (M.ei < M.ev.length && M.t0 + M.ev[M.ei][0] * sp < ahead) { const [bt, fn] = M.ev[M.ei++]; const t = M.t0 + bt * sp; if (t > ctx.currentTime - 0.05) fn(Math.max(t, ctx.currentTime)); }
    if (M.ei >= M.ev.length) { M.next = M.t0 + M.song.len * sp; M.pass++; M.ev = null; }
  }
  function sched() {
    if (!A.ctx || !M.th || !M.bus) return;
    if (M.th.song) { schedSong(); return; }
    const ctx = A.ctx, th = M.th, spb = 60 / th.bpm, ahead = ctx.currentTime + 0.35;
    if (M.next < ctx.currentTime - 1) M.next = ctx.currentTime + 0.05;
    while (M.next < ahead) {
      if (!M.phrase.length) {
        M.phrase = newPhrase(th); M.bar++;
        const t = M.next;
        // nền: nốt gốc trầm mỗi 2 câu, đàn bầu luyến, chuông
        if (M.bar % 2 === 1) pluck(t, th.root - 12, 0.5, M.bus);
        if (Math.random() < th.bau && th.lead !== 'bau') { const a = note(th, pick([5, 7])); dan_bau(t + spb, a, Math.random() < 0.5 ? a + pick([2, -2, 3]) : null, spb * 3, 0.45, M.bus); }
        if (Math.random() < th.bell) bell(t, mtof(th.root + 24), 0.5, M.bus, 4);
      }
      const n = M.phrase.shift(), t = M.next, dur = n.dur * spb;
      if (!n.rest) {
        const m = note(th, n.d), v = rnd(0.45, 0.8);
        if (th.lead === 'tranh') pluck(t, m, v, M.bus, n.dur >= 1.5 && Math.random() < 0.5 ? pick([1, 2]) : 0);
        else if (th.lead === 'bau') dan_bau(t, m, n.dur >= 1.5 && Math.random() < 0.5 ? m + pick([2, -2]) : null, dur * 1.1, v, M.bus);
        else flute(t, m + 12, dur * 0.95, v, M.bus);
        if (th.lead !== 'flute' && n.dur >= 1 && Math.random() < th.flute * 0.5) flute(t, m + 12, dur * 0.9, v * 0.7, M.bus);
      }
      // nhịp: trống, mõ
      const beats = Math.round(n.dur * 2);
      for (let b = 0; b < beats; b++) { const tb = t + b * spb / 2; M.beat++;
        if (th.drum && M.beat % 4 === 1) drum(tb, 0.55 * th.drum, M.bus, true); else if (th.drum && M.beat % 8 === 6) drum(tb, 0.35 * th.drum, M.bus, false);
        if (th.mo && M.beat % 2 === 1 && Math.random() < th.mo) mo(tb, 0.35, M.bus); }
      M.next += dur;
    }
  }

  // ======================= TIẾNG ĐỘNG / CHIÊU THỨC =======================
  let lastHit = 0;
  const S = {};
  S.whoosh = (t, v, hi) => noiseHit(t, v * 0.5, hi ? 900 : 500, 0.32, A.sfx, 'bandpass', 1.4, hi ? 3800 : 2200);
  S.thump = (t, v) => { drum(t, v * 0.9, A.sfx, true); };
  S.metal = (t, v) => { [523, 1312, 2141, 3302].forEach((f, i) => { const o = A.ctx.createOscillator(), g = A.ctx.createGain(); o.type = 'sine'; o.frequency.value = f * rnd(0.98, 1.02); g.gain.setValueAtTime(v * 0.12 / (i + 1), t); g.gain.exponentialRampToValueAtTime(0.0005, t + 0.6 / (1 + i * 0.4)); o.connect(g); g.connect(A.sfx); o.start(t); o.stop(t + 0.7); }); noiseHit(t, v * 0.3, 3000, 0.05, A.sfx); };
  S.fire = (t, v) => { noiseHit(t, v * 0.55, 700, 0.7, A.sfx, 'lowpass', 0.7, 2600); for (let i = 0; i < 6; i++) noiseHit(t + rnd(0, 0.5), v * 0.25, rnd(1500, 4000), 0.03, A.sfx, 'highpass'); };
  S.water = (t, v) => { noiseHit(t, v * 0.45, 400, 0.8, A.sfx, 'bandpass', 3, 1400); noiseHit(t + 0.1, v * 0.3, 1800, 0.5, A.sfx, 'bandpass', 4, 600); };
  S.thunder = (t, v) => { noiseHit(t, v * 0.9, 3000, 0.12, A.sfx, 'highpass'); noiseHit(t + 0.02, v * 0.7, 160, 1.2, A.sfx, 'lowpass', 0.5, 60); };
  S.magic = (t, v, root) => { const r = root || 76; [0, 4, 7, 12].forEach((s, i) => bell(t + i * 0.06, mtof(r + [0, 2, 7, 9, 12][i]), v * 0.6, A.sfx, 1.5)); };
  S.bellbig = (t, v) => bell(t, 196, v * 1.4, A.sfx, 5);
  S.poison = (t, v) => { for (let i = 0; i < 7; i++) { const tt = t + i * 0.07 + rnd(0, 0.04), o = A.ctx.createOscillator(), g = A.ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(rnd(300, 600), tt); o.frequency.exponentialRampToValueAtTime(rnd(700, 1100), tt + 0.06); g.gain.setValueAtTime(v * 0.18, tt); g.gain.exponentialRampToValueAtTime(0.0005, tt + 0.08); o.connect(g); g.connect(A.sfx); o.start(tt); o.stop(tt + 0.1); } noiseHit(t, v * 0.25, 500, 0.5, A.sfx, 'lowpass'); };
  S.ink = (t, v) => { noiseHit(t, v * 0.5, 300, 0.45, A.sfx, 'lowpass', 1, 900); S.whoosh(t, v * 0.6); };
  S.petal = (t, v) => { S.whoosh(t, v * 0.5, true); S.magic(t + 0.05, v * 0.5, 84); };
  S.hit = (t, v, crit) => { noiseHit(t, v * (crit ? 0.8 : 0.5), crit ? 1400 : 1000, crit ? 0.18 : 0.1, A.sfx, 'bandpass', 0.8); drum(t, v * (crit ? 0.7 : 0.4), A.sfx, true); };
  // hệ âm thanh của từng phái
  const FAC_SND = { xichquy: 'poison', phudong: 'thump', thanco: 'metal', lackiem: 'water', thanthi: 'ink', tranlinh: 'thunder', thanhphu: 'fire', truclam: 'bellbig', bachthao: 'petal' };
  A.skill = function (s, u, isHero) {
    if (!A.on || CFG().sfx === false || !s) return;
    const hero = HK.game && HK.game.hero, d = hero && u ? Math.hypot(u.x - hero.x, u.z - hero.z) : 0; if (d > 1600) return;
    const v = (isHero ? 1 : 0.45) * Math.max(0.15, 1 - d / 1600), t = A.ctx.currentTime + 0.02, el = FAC_SND[s.fac] || 'whoosh';
    if (s.kind === 'buff') { S.magic(t, v * 0.9); if (el === 'bellbig') S.bellbig(t + 0.3, v * 0.7); else S[el](t + 0.25, v * 0.6); return; }
    if (s.form === 'melee' || s.basic) { S.whoosh(t + 0.08, v * 0.8, el === 'metal' || el === 'water'); if (Math.random() < 0.5) S[el](t + 0.2, v * 0.35); return; }
    S.whoosh(t, v * 0.7, true); S[el](t + 0.15, v);
  };
  A.hit = function (crit, isHero) {
    if (!A.on || CFG().sfx === false) return; const now = A.ctx.currentTime; if (now - lastHit < 0.06) return; lastHit = now;
    S.hit(now + 0.01, isHero ? 0.8 : 0.35, crit);
  };
  A.play = function (name) {
    if (!A.on || CFG().sfx === false) return; const t = A.ctx.currentTime + 0.01;
    if (name === 'hurt') { drum(t, 0.45, A.sfx, true); noiseHit(t, 0.3, 500, 0.12, A.sfx); }
    else if (name === 'lvup') { [0, 2, 4, 5, 7, 9].forEach((k, i) => pluck(t + i * 0.09, 64 + [0, 2, 5, 7, 9, 12][i], 0.8, A.sfx)); bell(t + 0.55, mtof(88), 0.8, A.sfx, 3); }
    else if (name === 'quest') { [0, 3, 6].forEach((k, i) => pluck(t + i * 0.12, 67 + [0, 5, 12][i], 0.85, A.sfx)); drum(t, 0.4, A.sfx, true); bell(t + 0.36, mtof(91), 0.6, A.sfx, 2.5); }
    else if (name === 'coin') bell(t, mtof(95), 0.35, A.sfx, 0.8);
    else if (name === 'click') mo(t, 0.5, A.sfx);
    else if (name === 'open') { noiseHit(t, 0.2, 600, 0.25, A.sfx, 'bandpass', 1, 1800); bell(t + 0.05, mtof(84), 0.3, A.sfx, 1); }
    else if (name === 'jump') S.whoosh(t, 0.5);
    else if (name === 'kill') noiseHit(t, 0.3, 300, 0.4, A.sfx, 'lowpass');
    // bản 190: tiếng cho nhiệm vụ hành động
    else if (name === 'drum') { drum(t, 1.0, A.sfx, true); drum(t + 0.01, 0.5, A.sfx, false); noiseHit(t, 0.35, 260, 0.35, A.sfx, 'lowpass', 0.8); }
    else if (name === 'gong') { [[1, 0.7], [1.48, 0.35], [2.02, 0.22], [2.74, 0.12]].forEach(([r, a]) => bell(t, 138 * r, a * 1.6, A.sfx, 4.5)); noiseHit(t, 0.2, 900, 0.18, A.sfx); }
    else if (name === 'flag') { noiseHit(t, 0.32, 700, 0.5, A.sfx, 'bandpass', 0.7, 1800); noiseHit(t + 0.32, 0.22, 900, 0.4, A.sfx, 'bandpass', 0.7, 2200); }
    else if (name === 'chop') { noiseHit(t, 0.5, 1800, 0.08, A.sfx, 'bandpass', 2); drum(t, 0.35, A.sfx, false); }
    else if (name === 'fire') S.fire(t, 0.7);
    else if (name === 'splash') S.water(t, 0.7);
    else if (name === 'stone') { noiseHit(t, 0.4, 420, 0.18, A.sfx, 'lowpass', 1); drum(t, 0.3, A.sfx, true); }
    else if (name === 'leaf') { for (let i = 0; i < 5; i++) noiseHit(t + i * 0.06, 0.18, rnd(2000, 4200), 0.08, A.sfx, 'highpass'); }
    else if (name === 'chime') [0, 4, 7].forEach((k, i) => bell(t + i * 0.12, mtof(84 + [0, 2, 7][i]), 0.4, A.sfx, 2.4));
  };

  // ======================= GIỌNG NPC (đọc tiếng Việt) =======================
  // Ưu tiên giọng tự nhiên của máy (Microsoft HoaiMy/NamMinh "Natural" trên Edge, Google Tiếng Việt trên Chrome/Android,
  // Linh "nâng cao" trên iPhone). Đọc từng câu một, ngắt nghỉ theo dấu câu, không bóp méo cao độ để giọng không bị "máy".
  // Nếu sau này có giọng thu sẵn (assets/voice/*.json + .mp3, mỗi câu một đoạn) thì phát giọng thu trước.
  const SY = window.speechSynthesis;
  const FEM = /hoai\s*my|hoàimy|hoài my|linh|female|\bnữ\b|\bmy\b|\bthu\b|\blan\b|\bmai\b|\bnga\b|\bhoa\b|gft|vie-f|#female/i;
  const MAL = /nam\s*minh|namminh|\bmale\b|\bnam\b|minh|quang|\bduc\b|đức|hùng|\bhung\b|tuấn|tuan|vie-m|#male/i;
  const vScore = v => (/natural|neural|online|premium|enhanced|network|wavenet|studio/i.test(v.name) ? 60 : 0) + (/microsoft|google/i.test(v.name) ? 20 : 0) + (v.localService === false ? 10 : 0) + (/^vi[-_]VN$/i.test(v.lang) ? 5 : 0);
  function loadVoices() { if (!SY) return; A.voices = SY.getVoices().filter(v => /^vi/i.test(v.lang)).sort((a, b) => vScore(b) - vScore(a)); if (A.onVoices) A.onVoices(A.voices); }
  if (SY) { loadVoices(); SY.onvoiceschanged = loadVoices; setTimeout(loadVoices, 800); }
  // tính cách giọng: g = nam/nữ, p = cao độ (chỉ chỉnh nhẹ), r = tốc độ
  const VOICE = {
    gialang: { g: 'M', p: 0.9, r: 0.88 }, vosu: { g: 'M', p: 0.95, r: 0.98 }, banuoc: { g: 'F', p: 0.96, r: 0.92 }, lactuong: { g: 'M', p: 0.92, r: 0.96 },
    onglai: { g: 'M', p: 0.9, r: 0.9 }, cotam: { g: 'F', p: 1.08, r: 1 }, thaydo: { g: 'M', p: 0.95, r: 0.9 }, mucdong: { g: 'M', p: 1.15, r: 1.04 },
    vuahung: { g: 'M', p: 0.88, r: 0.86 }, mynuong: { g: 'F', p: 1.08, r: 0.95 }, lytruong: { g: 'M', p: 0.95, r: 0.96 }, haisen: { g: 'F', p: 1.06, r: 1 },
    lacnu: { g: 'F', p: 1.06, r: 1 }, banhoa: { g: 'F', p: 0.97, r: 0.93 }, tuongvoi: { g: 'F', p: 1.0, r: 1 }, tuongngua: { g: 'M', p: 0.92, r: 0.98 },
    quanho: { g: 'F', p: 1.08, r: 0.95 }, cuoi: { g: 'M', p: 1.05, r: 1.02 }, thachsanh: { g: 'M', p: 1.0, r: 1 },
    caolo: { g: 'M', p: 0.9, r: 0.95 }, anduong: { g: 'M', p: 0.86, r: 0.86 }, linhgac: { g: 'M', p: 0.98, r: 1.02 }, lainuoc: { g: 'M', p: 0.9, r: 0.9 },
    thoren: { g: 'M', p: 0.93, r: 0.98 }, bahang: { g: 'F', p: 0.95, r: 0.92 }, thuybinh: { g: 'M', p: 1.0, r: 1 }, laonong: { g: 'M', p: 0.88, r: 0.88 }
  };
  A.hasVoice = () => !!(SY && A.voices.length);
  A.pickVoice = function (g) {
    const vs = A.voices; if (!vs.length) return null; const c = CFG(), want = g === 'F' ? c.voiceF : c.voiceM;
    if (want) { const v = vs.find(v => v.name === want); if (v) return v; }
    const same = vs.filter(v => g === 'F' ? FEM.test(v.name) && !/\bmale\b/i.test(v.name) : MAL.test(v.name) && !/female/i.test(v.name));
    return same[0] || vs[0];
  };
  // chuẩn hoá câu: bỏ ngoặc kép, đổi dấu chấm lửng/gạch ngang thành chỗ ngắt, tách câu
  function chunks(text) {
    const t = String(text).replace(/[«»"“”]/g, '').replace(/…|\.\.\./g, ', ').replace(/\s—\s|\s–\s/g, ', ').replace(/\s+/g, ' ').trim();
    const out = []; for (const sen of t.split(/(?<=[.!?;:])\s+/)) { if (sen.length <= 140) { if (sen) out.push(sen); continue; } let cur = ''; for (const part of sen.split(/(?<=,)\s+/)) { if ((cur + ' ' + part).length > 120 && cur) { out.push(cur); cur = part; } else cur = cur ? cur + ' ' + part : part; } if (cur) out.push(cur); }
    return out;
  }
  // giọng thu sẵn (nếu có): { clips: { 'mã câu': [bắt đầu, độ dài] }, src: 'voice.mp3' }
  const hashText = t => { let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
  A.voicePack = null; let vpBuf = null, vpSrc = null;
  A.loadVoicePack = function (url) { fetch(url).then(r => r.ok ? r.json() : null).then(j => { if (!j || !j.clips) return; A.voicePack = j; return fetch(url.replace(/[^/]+$/, '') + j.src).then(r => r.arrayBuffer()).then(ab => { A._vpAB = ab; }); }).catch(() => {}); };
  function playClip(text) {
    if (!A.voicePack || !A.ctx) return false; const c = A.voicePack.clips[hashText(text)]; if (!c) return false;
    const go = () => { if (vpSrc) try { vpSrc.stop(); } catch (e) {} const s = A.ctx.createBufferSource(); s.buffer = vpBuf; const g = A.ctx.createGain(); g.gain.value = CFG().voiceVol != null ? CFG().voiceVol : 1; s.connect(g); g.connect(A.master); s.start(0, c[0], c[1]); vpSrc = s; A.speaking = true; A.applyVol(); s.onended = () => { if (vpSrc === s) { A.speaking = false; A.applyVol(); } }; };
    if (vpBuf) { go(); return true; }
    if (A._vpAB) { A.ctx.decodeAudioData(A._vpAB.slice(0)).then(b => { vpBuf = b; go(); }); return true; }
    return false;
  }
  A.say = function (text, who) {
    if (CFG().voice === false || !text) return false;
    A.hush(true);
    if (playClip(text)) return true;
    if (!SY) return false; if (!A.voices.length) loadVoices();
    const cfg = (who && VOICE[who.id]) || (who && who.sex ? { g: who.sex, p: 1, r: 1 } : { g: 'M', p: 1, r: 1 });
    const v = A.pickVoice(cfg.g), natural = v && vScore(v) >= 60;
    // giọng tự nhiên thì để nguyên cao độ; giọng thường (chỉ có 1 giọng) thì chỉnh nhẹ để phân biệt nam/nữ
    const sexOk = v && (cfg.g === 'F' ? FEM.test(v.name) : MAL.test(v.name));
    let pitch = natural ? 1 + (cfg.p - 1) * 0.5 : cfg.p * (sexOk ? 1 : cfg.g === 'F' ? 1.06 : 0.94);
    pitch = Math.max(0.85, Math.min(1.15, pitch));
    const list = chunks(text); let left = list.length; A._sayId = (A._sayId || 0) + 1; const id = A._sayId;
    list.forEach((piece, i) => {
      const u = new SpeechSynthesisUtterance(piece); u.lang = v ? v.lang : 'vi-VN'; if (v) u.voice = v;
      u.pitch = pitch; u.rate = cfg.r * (natural ? 1 : 0.95); u.volume = CFG().voiceVol != null ? CFG().voiceVol : 1;
      if (i === 0) u.onstart = () => { A.speaking = true; A.applyVol(); };
      u.onend = u.onerror = () => { if (--left <= 0 && id === A._sayId) { A.speaking = false; A.applyVol(); } };
      try { SY.speak(u); } catch (e) {}
    });
    return true;
  };
  A.hush = function (keepDuck) { if (SY) try { SY.cancel(); } catch (e) {} if (vpSrc) try { vpSrc.stop(); } catch (e) {} vpSrc = null; if (!keepDuck) { A.speaking = false; A.applyVol(); } };
  A.voiceInfo = () => A.voices.map(v => ({ name: v.name, natural: vScore(v) >= 60, g: FEM.test(v.name) ? 'F' : MAL.test(v.name) ? 'M' : '' }));
  if (HK.VOICE_PACK) A.loadVoicePack(HK.VOICE_PACK);   // đặt HK.VOICE_PACK = 'assets/voice/voice.json' khi đã có giọng thu
})(window.HK);
