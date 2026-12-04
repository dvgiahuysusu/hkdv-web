#!/usr/bin/env python3
"""Gắn các móc (hook) quái chung (data/quai_chung.js) vào game.js — chạy lại được nhiều lần (bỏ qua chỗ đã gắn).
Dùng: python3 -I patch_quai_chung.py <game.js vào> <game.js ra>
Các móc:
  1. spawnMob tách thành spawnMob + makeMob; chủ khu mới được sinh quái chung (HK.mobNet.canSpawn)
  2. killMob(m, o): quái chung của máy khác thì báo chủ khu; o.reward=false: chết nhưng không thưởng
  3. vòng AI: quái chung (m.net) chỉ hiện theo tin chủ khu; quái ở gần người chơi khác vẫn chạy AI (m.awake)
  4. quái đuổi / đánh người chơi khác (m.foe.netP) -> HK.mobNet.hurt
  5. hurtHero(m, raw): đòn quái do chủ khu tính trúng nhân vật máy này
  6. G.mobApi = { make, spawn, kill, hurtHero }
"""
import sys

src, dst = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf-8').read()
MARK = 'HK.mobNet'


def rep(old, new, name):
    global s
    if new in s:
        print('  đã có:', name); return
    n = s.count(old)
    if n != 1:
        sys.exit('KHÔNG GẮN ĐƯỢC "%s": tìm thấy %d chỗ khớp (game.js đã đổi?)' % (name, n))
    s = s.replace(old, new); print('  gắn:', name)


# 1. spawnMob -> spawnMob + makeMob
rep("""    if (r.active && !r.active()) return;   // vùng quái của nhiệm vụ phụ đã xong
    const p = spawnPoint(r); if (!p) { HK.later(() => spawnMob(r), 3000); return; }""",
    """    if (r.active && !r.active()) return;   // vùng quái của nhiệm vụ phụ đã xong
    if (HK.mobNet && !HK.mobNet.canSpawn(r)) return;   // quái chung (data/quai_chung.js): chỉ chủ khu sinh quái của vùng chung
    const p = spawnPoint(r); if (!p) { HK.later(() => spawnMob(r), 3000); return; }""", 'spawnMob hỏi chủ khu')
rep("""    const D = HK.MOBDEF[id], lvl = Math.round(HK.rnd(r.lv[0], r.lv[1]) + (D.elite ? 1 : 0));
    const model = D.outfit ? await humanMob(D) : new VL.Actor(await VL.loadModel(D.model), { scale: VL.S * D.sc / 60 });
    const m = { id, D, region: r, model, x: p.x, z: p.z, hx: p.x, hz: p.z, theta: HK.rnd(0, 6.28), lvl, rad: D.rad, T: { h: model.height }, alive: true, cd: 0, wait: HK.rnd(500, 3000), aggro: false, busy: 0, stun: 0, tx: p.x, tz: p.z };""",
    """    const D = HK.MOBDEF[id], lvl = Math.round(HK.rnd(r.lv[0], r.lv[1]) + (D.elite ? 1 : 0));
    return makeMob(r, id, lvl, p);
  }
  // dựng một con quái — dùng cho quái tự sinh và quái chung nhận từ chủ khu (net = { net: true, nid })
  async function makeMob(r, id, lvl, p, net) {
    const D = HK.MOBDEF[id]; if (!D) return null;
    const model = D.outfit ? await humanMob(D) : new VL.Actor(await VL.loadModel(D.model), { scale: VL.S * D.sc / 60 });
    const m = { id, D, region: r, model, x: p.x, z: p.z, hx: p.x, hz: p.z, theta: p.t != null ? p.t : HK.rnd(0, 6.28), lvl, rad: D.rad, T: { h: model.height }, alive: true, cd: 0, wait: HK.rnd(500, 3000), aggro: false, busy: 0, stun: 0, tx: p.x, tz: p.z };
    if (net) Object.assign(m, net);""", 'makeMob')
rep("""    m.lb = HUD.label(rank, (D.elite ? '★ ' : '') + D.name + ' · ' + lvl, true);
    G.mobs.push(m);
  }""", """    m.lb = HUD.label(rank, (D.elite ? '★ ' : '') + D.name + ' · ' + lvl, true);
    G.mobs.push(m); if (HK.mobNet) HK.mobNet.born(m);
    return m;
  }""", 'makeMob trả về quái')

# 2. killMob(m, o)
rep("""  function killMob(m) {
    m.alive = false; HUD.drop(m.lb); if (G.target === m) G.target = null;
    const exp = Math.round((14 + m.lvl * 5) * m.D.hp * (m.D.elite ? 2.5 : 1)), silver = Math.round((HK.rnd(2, 5) + m.lvl) * (m.D.elite ? 6 : 1));
    S.kills++; S.silver += silver;
    HUD.float(m.x, WD.height(m.x, m.z) + 80, m.z, '+' + exp + ' kinh nghiệm', '#9fe8b8');
    if (m.D.elite) HUD.log('Đã hạ ' + m.D.name + '. +' + exp + ' kinh nghiệm, +' + silver + ' bạc.', 'loot');
    gainExp(exp); questKill(m); if (HK.SQ) HK.SQ.kill(m); dropGear(m);
    m.model.play('die', false); m.deadT = 0;
    HK.later(() => spawnMob(m.region), m.D.respawn || 4500);""",
    """  function killMob(m, o) {
    if (!m.alive) return;
    if (m.net && !o) { if (HK.mobNet) HK.mobNet.localKill(m); return; }   // quái chung: báo chủ khu, đợi chủ khu xác nhận ai kết liễu
    m.alive = false; HUD.drop(m.lb); if (G.target === m) G.target = null;
    if (!o || o.reward !== false) {   // người kết liễu nhận thưởng
      const exp = Math.round((14 + m.lvl * 5) * m.D.hp * (m.D.elite ? 2.5 : 1)), silver = Math.round((HK.rnd(2, 5) + m.lvl) * (m.D.elite ? 6 : 1));
      S.kills++; S.silver += silver;
      HUD.float(m.x, WD.height(m.x, m.z) + 80, m.z, '+' + exp + ' kinh nghiệm', '#9fe8b8');
      if (m.D.elite) HUD.log('Đã hạ ' + m.D.name + '. +' + exp + ' kinh nghiệm, +' + silver + ' bạc.', 'loot');
      gainExp(exp); questKill(m); if (HK.SQ) HK.SQ.kill(m); dropGear(m);
    }
    m.model.play('die', false); m.deadT = 0;
    if (HK.mobNet) HK.mobNet.died(m, o);
    if (!m.net) HK.later(() => spawnMob(m.region), m.D.respawn || 4500);""", 'killMob(m, o)')

# 5 + 6. hurtHero + G.mobApi (đặt ngay sau killMob)
rep("""  // ======================= ĐÁNH =======================
  const heroSrc =""", """  // quái chung: đòn của quái do chủ khu tính (raw = công trước khi trừ phòng), trúng nhân vật trên máy này
  function hurtHero(m, raw) {
    if (!G.started || hero.dead || S.hp <= 0) return 0;
    const dmg = Math.max(1, Math.round(raw - stats().def * 0.45)); S.hp = Math.max(0, S.hp - dmg); lastHurt = HK.now; HK.audio.play('hurt');
    HUD.float(hero.x, WD.height(hero.x, hero.z) + 190, hero.z, '-' + dmg, '.hurt'); VL.on('g', 'hurt', hero, { yaw: Math.atan2(m.x - hero.x, m.z - hero.z) });
    if (m.D.elite) HK.R.shake(140);
    if (!G.target || !G.target.alive) G.target = m;
    return dmg;
  }
  G.mobApi = { make: makeMob, spawn: spawnMob, kill: killMob, hurtHero };

  // ======================= ĐÁNH =======================
  const heroSrc =""", 'hurtHero + G.mobApi')

# 3. vòng AI
rep("""      if (!m.alive) { m.deadT += dt; m.model.update(dt); if (m.deadT > 1800) m.model.root.position.y -= dt * 0.04; if (m.deadT > 3200) { m.model.remove(); G.mobs.splice(i, 1); } continue; }
      if (dh > 3200) continue;""", """      if (!m.alive) { m.deadT += dt; m.model.update(dt); if (m.deadT > 1800) m.model.root.position.y -= dt * 0.04; if (m.deadT > 3200) { m.model.remove(); G.mobs.splice(i, 1); } continue; }
      if (m.net) { ccTick(m); if (HK.mobNet) HK.mobNet.step(m, dt); continue; }   // quái chung của chủ khu: chỉ hiện theo tin nhận được
      if (dh > 3200 && !m.awake) continue;   // m.awake: có người chơi khác ở gần (chủ khu vẫn điều khiển)""", 'vòng AI quái chung')

# 4. đuổi / đánh người chơi khác
rep("""const bf = m.foe && !m.foe.dead && G.bots.includes(m.foe) &&""", """const bf = m.foe && !m.foe.dead && (G.bots.includes(m.foe) || m.foe.netP) &&""", 'quái đuổi người chơi khác')
rep("""              if (T !== hero) { botHurt(T, Math.max(1, Math.round(m.atk * HK.rnd(0.85, 1.15) - stats().def * 0.45)), m); return; }""",
    """              if (T !== hero && T.netP) { if (HK.mobNet) HK.mobNet.hurt(T, Math.round(m.atk * HK.rnd(0.85, 1.15)), m); return; }   // người chơi khác: báo sang máy họ
              if (T !== hero) { botHurt(T, Math.max(1, Math.round(m.atk * HK.rnd(0.85, 1.15) - stats().def * 0.45)), m); return; }""", 'quái đánh người chơi khác')

open(dst, 'w', encoding='utf-8').write(s)
print('xong ->', dst)
