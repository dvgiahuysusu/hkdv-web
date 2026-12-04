/* =====================================================================
   na_fx.js — HIỆU ỨNG CHIÊU THỨC NGUYỆT ẢNH (bản 9.12: theo chủ đề từng phái · 9.14: phân bậc + cao trào)
   Hiệu ứng .3e lấy từ máy khách Nguyệt Ảnh Truyền Thuyết, mỗi phái một gói
   assets/fx/na_<phái>.json (+ trang ảnh). Bật trong Cài đặt → "Hiệu ứng Nguyệt Ảnh":
   chạy CHUNG với 3e VLTK2 và hiệu ứng tự vẽ (bản 9.13). Cỡ / độ đậm / thời gian sống
   theo bậc chiêu: SK.TIER trong engine/skills.js (bản 9.14).
   Ô của mỗi chiêu:
     cast  – trên người ra chiêu      aura – vòng sáng bám người suốt thời gian chiêu trạng thái
     hit   – trên mục tiêu trúng đòn  fly  – theo đạn bay      boom – nơi đạn nổ / tắt
     land  – giữa vòng (chiêu 'self') ring – mỗi đợt của chiêu 'self'
     first / drop / last – mở trận / từng đợt / đợt cuối (chiêu 'rain')
     climax – cao trào cuối chiêu lớn (đợt cuối 'rain' / nhịp cuối 'self'), kèm vòng ấn + sóng chấn màu phái (bản 9.14)
     trail – vệt dọc đường lao (chiêu 'lunge')   end – điểm dừng      proc – nội công bị động
   Giá trị: 'thư mục\\tên.3e' | ['…', tỉ lệ, độ cao, trễ ms, độ đậm] | X(lớp1, lớp2, …)
   Khóa '#xxxxxxxx' = hiệu ứng không có tên trong bảng của Nguyệt Ảnh (theo mã băm).
   ===================================================================== */
(function (HK) {
  'use strict';
  const f = d => s => d + '\\' + s + '.3e';
  const W = f('五毒'), G = f('丐帮'), T = f('唐门'), D = f('武当'), K = f('昆仑'), V = f('天王'), M = f('明教'), L = f('少林'), E = f('峨嵋'), C = f('翠烟'),
    Q = f('关卡'), N = f('npc技能'), P = f('npc特效'), O = f('其他'), H = f('活动特效'), U = h => '#' + h;
  const X = (...m) => ({ m });
  HK.NAFX = {
    // XÍCH QUỶ — ma thuật, độc dược: độc lục / tím, quỷ thủ địa ngục, màn máu, lưới nhện, khói đen
    xichquy: { a: 0.9, tag: 'na_xq', S: {
      xq_np: { proc: X(W('百里鬼啸_c'), [Q('绿色毒烟'), 0.55]) },
      xq_1: { hit: W('血败骨消_c') },
      xq_2: { cast: X(Q('地狱鬼手'), W('引魂血咒_c')), aura: [Q('吸血罩'), 0.5, 0, 0, 0.55] },
      xq_3: { cast: [N('npc技能毒烟_c'), 0.8, 0, 250], hit: W('猛毒迷香_c') },
      xq_4: { fly: W('百里鬼啸_b'), hit: W('百里鬼啸_c'), boom: [Q('绿色毒烟'), 0.55] },
      xq_5: { first: [Q('地狱鬼手'), 1.1], last: W('禁地毒炎_b'), hit: W('血败骨消_c') },
      xq_6: { cast: W('阴风踱步_a'), trail: [Q('撒毒药'), 0.6], hit: W('阴风踱步_c'), end: Q('蛊毒释放') },
      xq_7: { climax: [W('禁地毒炎_b'), 1.1], first: X(Q('巨大的网子'), Q('蛊毒释放')), hit: W('血败骨消_c') },
      xq_8: { climax: [Q('蛊毒释放'), 0.9], cast: X(W('引魂血咒_c'), Q('心魔入侵')), land: Q('吸血罩'), hit: X(W('流毒萦绕_a_p_s'), [Q('移动掉血'), 0.7]) },
      xq_9: { climax: X([Q('地狱鬼手'), 1.3], [W('引魂血咒_c'), 1.4], [Q('蛊毒释放'), 1.0]), cast: X(P('npc能力削弱特效'), Q('地狱鬼手')), first: X(Q('蛊毒释放'), Q('巨大的网子')), drop: W('蚀心乱魂_c'),
        last: X(W('禁地毒炎bb'), Q('变身的黑雾')), hit: W('蚀心乱魂_c') } } },
    // PHÙ ĐỔNG — Thánh Gióng: đất nứt, rồng vàng, lốc tre, ngựa sắt phun lửa
    phudong: { a: 0.85, tag: 'na_pd', S: {
      pd_np: { proc: G('崩山_c') },
      pd_1: { hit: G('纵横四海_c') },
      pd_2: { cast: X(G('寻龙式_a_p'), P('喷发特效')), aura: [Q('熊熊圣火'), 0.45, 0, 0, 0.5] },
      pd_3: { cast: Q('旋风斩'), land: G('碎宇_a'), hit: G('纵横四海_c') },
      pd_4: { cast: X(G('崩山_a'), [Q('裂地剑子弹'), 1, 0, 300]), hit: G('崩山_c') },
      pd_5: { cast: Q('旋风枪'), hit: G('撼天_c') },
      pd_6: { cast: X(G('殒龙式_a'), Q('熊熊圣火')), trail: [Q('红色连线'), 0.55], hit: G('殒龙式_c'), end: X(G('碎宇_a'), [P('大炮爆炸'), 0.7]) },
      pd_7: { climax: [G('碎宇_a'), 1.1], first: P('喷发特效'), drop: G('醉杯靠_c'), last: X(G('醉杯靠_a'), P('大炮爆炸')), hit: G('纵横四海_c') },
      pd_8: { climax: [P('喷发特效'), 0.9], cast: X(G('霸王拳_a'), G('屠龙式_b')), land: X(L('破宙碎宇_b'), G('碎宇_a')), hit: G('撼天_c') },
      pd_9: { climax: X([L('破宙碎宇_b'), 1.3], [P('大炮爆炸'), 1.0], [G('寻龙式_a_p'), 1.2]), cast: X(G('屠龙式_b'), U('2b8a95b9')), land: M('炙风回转_a_s'), ring: [U('b3577093'), 0.9], hit: M('圣炎爆发_c') } } },
    // THẦN CƠ — nỏ thần, nỏ liên châu, ám khí, cơ quan: tên vàng, kim lục, bẫy đất
    thanco: { tag: 'na_tc', S: {
      tc_np: { proc: T('裂心_c2') },
      tc_1: { fly: T('穿云_b'), hit: T('穿云_c2') },
      tc_2: { cast: T('明察_a'), aura: [Q('自杀毒光环'), 0.5, 0, 0, 0.5] },
      tc_3: { cast: N('npc暴雨梨花针_b'), fly: T('流光_b'), hit: T('流光_c2') },
      tc_4: { cast: [N('npc慢速攻击_a'), 0.8], fly: T('破击_b'), hit: T('破击_c2'), boom: T('破击_c') },
      tc_5: { first: X(Q('掉进陷阱'), Q('针刺陷阱触发')), drop: T('地刺_c'), last: T('炮轰_c'), hit: T('破击_c2') },
      tc_6: { cast: X(T('淬毒_a'), N('npc技能毒烟_c')), hit: T('裂心_c') },
      tc_7: { climax: [N('npc吸星阵_b'), 1.0], first: [Q('关卡漫天花雨'), 1.2], drop: T('陷地_c'), last: N('任务持续爆炸_a'), hit: T('闪灵_c2') },
      tc_8: { climax: [T('炮轰_c'), 1.0], first: X(N('npc吸星阵_b'), Q('旋风斩')), hit: T('裂心_c2') },
      tc_9: { climax: X([N('任务持续爆炸_a'), 1.3], [Q('旋风斩'), 1.0], [T('裂心_c2'), 1.4]), cast: T('穿云_a_p_s'), first: [Q('内院总管的剑阵'), 1.1], drop: X(T('破击_c2'), [Q('黄剑气'), 0.8]), last: T('炮轰_c'), hit: T('风微_c2') } } },
    // LẠC KIẾM — sóng nước, cọc Bạch Đằng (tường kiếm), gươm thần Hoàn Kiếm từ mây, mai rùa vàng
    lackiem: { tag: 'na_lk', S: {
      lk_np: { proc: X(D('云龙乍现_c'), [Q('蓝剑气'), 0.8]) },
      lk_1: { hit: D('奔雷剑法02_c') },
      lk_2: { cast: X(E('渡元诀_a'), [Q('剑台激活'), 0.8, 0, 0, 0.6]), aura: [Q('剑阵保护'), 0.45, 0, 0, 0.5] },
      lk_3: { fly: D('正两仪剑法_b'), hit: D('回风揽月_c'), boom: [E('冰飞雪舞_c'), 0.8] },
      lk_4: { cast: Q('内院总管的剑阵'), land: X(E('清音梵唱_b'), Q('剑台激活')), hit: D('云龙乍现_c') },
      lk_5: { cast: D('太清剑气_a3_p'), trail: [E('冰飞雪舞_c'), 0.7], hit: D('云龙乍现_c'), end: X(E('越女追魂_c1'), D('剑鸣四方_a')) },
      lk_6: { first: [Q('关卡九龙子弹2'), 2.2], drop: [Q('蓝剑气'), 1.4], last: X(Q('剑台激活'), D('天罡剑法_a3')), hit: D('奔雷剑法02_c') },
      lk_7: { climax: [Q('剑台激活'), 0.9], first: [E('越女追魂_c1'), 0.8, 0, 0, 0.7], drop: [Q('剑气墙npc'), 0.7], last: [E('越女追魂_c1'), 0.8, 0, 0, 0.7], hit: K('符法·凝水_c_s') },
      lk_8: { climax: [D('天罡剑法_a2'), 1.0], cast: X([Q('防护罩'), 0.6, 0, 0, 0.5], U('6e447220')), land: X([Q('光环保护技能'), 0.55, 0, 0, 0.5], K('八门金锁_c')), hit: D('云龙乍现_c') },
      lk_9: { climax: X([Q('剑台激活'), 0.8, 0, 0, 0.7], [D('剑鸣四方_a'), 1.2], [Q('关卡九龙子弹2'), 1.7]), cast: [K('冯虚御风_a_p'), 0.8, 0, 0, 0.7], first: X([Q('关卡九龙子弹2'), 1.6], [Q('内院总管的剑阵'), 0.9]), drop: [Q('蓝剑气'), 1.1],
        last: X([E('越女追魂_c1'), 0.8, 0, 0, 0.7], D('天罡剑法_a2')), hit: D('奔雷剑法02_c') } } },
    // THẦN THI — thư pháp, thơ văn, mực tàu: mực vấy, vết mực, cột thơ, Thái Cực, sấm bút
    thanthi: { tag: 'na_tt', S: {
      tt_np: { proc: [Q('泼墨子弹'), 0.6] },
      tt_1: { hit: [Q('泼墨标记'), 0.6] },
      tt_2: { cast: X(D('无我心法_a_p'), [Q('泼墨标记'), 0.6]), aura: [D('剑飞惊天_a_p'), 0.6, 0, 0, 0.6] },
      tt_3: { hit: [Q('泼墨子弹'), 0.6] },
      tt_4: { drop: [Q('泼墨子弹'), 0.7], last: X([Q('泼墨标记'), 0.9], D('剑飞惊天_a')), hit: [Q('泼墨子弹'), 0.5] },
      tt_5: { cast: X(D('剑飞惊天_a'), [Q('泼墨子弹'), 0.5]), ring: [Q('泼墨标记'), 0.6], hit: [Q('泼墨子弹'), 0.5] },
      tt_6: { cast: X(D('剑飞惊天_a'), D('真武七截剑_a')), land: D('剑飞惊天_a_p'), hit: [Q('泼墨标记'), 0.5] },
      tt_7: { climax: X([V('无绝_c'), 1.2], [Q('泼墨标记'), 1.1]), drop: V('攻战a_p'), hit: V('无绝_c') },
      tt_8: { cast: X(D('真武七截剑_a'), [Q('泼墨标记'), 0.5]), hit: [Q('泼墨子弹'), 0.5] },
      tt_9: { climax: X([D('剑飞惊天_a_p'), 1.4], [V('攻战a_p'), 1.2], [Q('泼墨标记'), 1.6]), cast: X(D('无我心法_a_p'), D('真武七截剑_a')), first: X([Q('泼墨标记'), 0.9], D('剑飞惊天_a_p')), drop: X([Q('泼墨子弹'), 0.6], [D('剑飞惊天_a'), 0.7]),
        last: X(D('真武七截剑_a'), [Q('泼墨标记'), 1.1]), hit: [Q('泼墨标记'), 0.5] } } },
    // TRẤN LINH — bùa chú khống chế: trận bát môn, ấn phong, bùa băng / hỏa / phong; dấu khống chế trên đầu quái
    tranlinh: { tag: 'na_tl', S: {
      tl_np: { proc: X([K('碎星辰_c'), 0.6], [Q('npc迟缓减速'), 0.5]) },
      tl_1: { cast: K('符法·玄风_a'), fly: [U('ad9b3a7c'), 0.45], hit: K('符法·玄风_c'), cc: { slow: Q('npc迟缓减速') } },
      tl_2: { cast: X(K('八门金锁_a1_p'), K('河洛璇玑_a')), aura: [K('八门金锁_a1_p'), 0.5, 0, 0, 0.5] },
      tl_3: { first: X(K('八门金锁_c'), [Q('npc迟缓减速'), 0.8]), last: [K('碎星辰_c'), 0.8], hit: K('碎星辰_c'), cc: { root: [K('八门金锁_c'), 0.6] } },
      tl_4: { first: [Q('特技群体比例恢复真气'), 1.1], drop: K('符法·凝水_c_s'), last: K('符法·寒水_a_p_s'), hit: K('符法·寒水_c_s'), cc: { slow: Q('npc迟缓减速') } },
      tl_5: { first: Q('蛊毒释放'), drop: T('陷地_c'), last: H('阳属性'), hit: T('地刺_c'), cc: { root: [K('八门金锁_c'), 0.6] } },
      tl_6: { first: Q('外院总管的剑阵'), drop: K('符法·烈火_c'), last: K('符法·真火_a_s'), hit: K('符法·真火_c'), cc: { confuse: [U('ad9b3a7c'), 0.3, 110] } },
      tl_7: { climax: [Q('田地陷阱'), 0.9], first: [Q('田地陷阱'), 1.1], drop: L('了无尘埃_c'), last: T('炮轰_c'), hit: L('千斤坠_c') },
      tl_8: { cast: [K('河洛璇玑_a'), 0.8], hit: K('冯虚御风_c'), cc: { confuse: [U('ad9b3a7c'), 0.3, 110] } },
      tl_9: { climax: X([Q('外院总管的剑阵'), 1.0, 0, 0, 0.8], [K('符法·真火_a_s'), 1.2], [K('冯虚御风_a_p'), 1.0]), cast: X(K('冯虚御风_a_p'), [U('95bf4369'), 0.6]), first: X(K('八门金锁_c'), [U('ad9b3a7c'), 0.6]), drop: X(K('符法·真火_c'), [K('符法·寒水_a_p_s'), 0.8]),
        last: K('符法·真火_a_s'), hit: K('碎星辰_c'), cc: { slow: Q('npc迟缓减速'), confuse: [U('ad9b3a7c'), 0.3, 110] } } } },
    // THÁNH PHỦ — lửa thiêng: vòng lửa, trăng lửa, giáo lửa, sao băng lửa
    thanhphu: { a: 0.7, tag: 'na_tp', S: {
      tp_np: { proc: X(M('流火飞溅_a'), [Q('熊熊圣火'), 0.6]) },
      tp_1: { hit: X(M('圣炎爆发_c'), [M('明火环绕_c'), 0.6]) },
      tp_2: { cast: X(M('烈焰风暴_a'), M('夏日炎阳_a')), aura: [Q('熊熊圣火'), 0.5, 0, 0, 0.6] },
      tp_3: { cast: M('圣炎爆发_a'), fly: [U('bdfc10c2'), 0.45], hit: M('日似金乌_c') },
      tp_4: { cast: M('日似金乌_c'), land: M('炙风回转_a_s_p'), ring: [U('b3577093'), 0.8], hit: M('圣炎爆发_c') },
      tp_5: { cast: M('烈火撩天_a_p_s'), trail: [Q('红色连线'), 0.6], hit: M('烈火撩天_c'), end: M('光似凝露_c') },
      tp_6: { cast: Q('熊熊圣火'), fly: [M('烈火撩天_c'), 0.7], hit: M('爆炎灼杀_c') },
      tp_7: { climax: [M('炙风回转_a_s'), 1.0], first: [Q('外院总管的剑阵'), 1.1], drop: M('烈火撩天_c'), last: X(M('光似凝露_c'), U('2b8a95b9')), hit: M('圣炎爆发_c') },
      tp_8: { climax: [U('b3577093'), 0.9], drop: X(M('圣炎爆发_c'), [M('烈火撩天_c'), 0.8]), last: M('炙风回转_a_s'), hit: M('明火环绕_c') },
      tp_9: { climax: X([U('2b8a95b9'), 1.3], [U('b3577093'), 1.1], [M('烈焰风暴_a'), 0.9, 0, 0, 0.6]), cast: [M('烈焰风暴_a'), 0.6, 0, 0, 0.6], first: U('2b8a95b9'), drop: M('烈火撩天_c'), last: M('炙风回转_a_s'), hit: M('圣炎爆发_c') } } },
    // TRÚC LÂM — thiền tông Yên Tử: kim chung, kinh văn vàng, niêm hoa chỉ, sen, Phật quang
    truclam: { a: 0.6, tag: 'na_trl', S: {
      trl_np: { proc: X(L('降龙伏虎_c'), [L('铁布衫_b'), 0.4]) },
      trl_1: { cast: L('封魔棍法_a'), hit: L('降魔棍法_c') },
      trl_2: { cast: X(L('铁布衫_b'), [L('不动明王_b'), 0.8]), aura: [Q('防护罩'), 0.45, 0, 0, 0.3] },
      trl_3: { cast: L('如来千叶_a'), hit: L('拈花指_c') },
      trl_4: { cast: X(L('狮子吼_a_p'), [L('不动明王_b'), 0.9]), hit: L('狮子吼_c') },
      trl_5: { first: U('c08c83be'), drop: L('千斤坠_c'), hit: L('大力金刚指_c') },
      trl_6: { cast: X(L('金刚不坏_a_p'), [L('铁布衫_b'), 0.7]), land: E('慈航普渡b_p_s'), hit: L('降魔棍法_c') },
      trl_7: { climax: [L('不动明王_b'), 1.0], drop: L('无常棍法_c'), hit: L('降龙伏虎_c') },
      trl_8: { cast: X(L('狮子吼_b'), P('喷发特效')), hit: L('狮子吼_c') },
      trl_9: { climax: X([U('c08c83be'), 1.3], [L('狮子吼_b'), 1.3], [E('冰心明净_a_p_s'), 1.2]), cast: X([U('c08c83be'), 0.8], E('冰心明净_a_p_s')), first: [U('6e447220'), 1.3], drop: L('千斤坠_a'),
        last: E('慈航普渡b_p_s'), hit: L('拈花指_c') } } },
    // BÁCH THẢO — hỗ trợ đồng đội: hồi máu (lục), tốc chạy (gió hồng), tốc đánh (sen), sát thương (cột đỏ); hoa đào, độc thảo
    bachthao: { a: 0.9, tag: 'na_bt', S: {
      bt_np: { proc: C('乱红飞过_c') },
      bt_1: { hit: C('乱红飞过_b') },
      bt_2: { cast: X(E('佛心慈佑_a_p'), Q('特技群体比例恢复真气')), ally: X([U('c7c4287c'), 0.5, 0, 0, 0.7], [Q('特技群体比例恢复真气'), 0.4]),
        aura: X([H('阳属性'), 0.36, 0, 0, 0.4], [U('c7c4287c'), 0.4, 0, 0, 0.45]) },   // hồi xuân: vòng lục + lốc lá xanh
      bt_3: { cast: Q('关卡漫天花雨'), fly: [U('827190a8'), 0.4], hit: C('国色天香_a_p') },
      bt_4: { cast: X(N('npc加速移动_a'), [E('渡元诀_a'), 0.8]), ally: X([N('npc加速移动_a'), 0.8], [E('渡元诀_a'), 0.5, 0, 0, 0.6]),
        aura: X([H('阴属性'), 0.32, 0, 0, 0.35], [E('渡元诀_a'), 0.5, 0, 0, 0.45]) },   // lưu thủy: vòng nước lam + sóng chảy
      bt_5: { first: [Q('撒毒药'), 1.1], drop: C('繁花映日_c_s'), last: W('禁地毒炎_b'), hit: C('花落留香_c_s') },
      bt_6: { cast: X(C('碧水新莲_a_p_s'), [U('827190a8'), 0.8]), ally: X([U('827190a8'), 0.5, 0, 0, 0.7], [C('百花缭乱_b'), 0.7]),
        aura: X([U('827190a8'), 0.4, 0, 0, 0.45], [C('百花缭乱_b'), 0.6, 0, 0, 0.6]) },   // liên hoa: lốc hồng + sen nở dưới chân
      bt_7: { cast: C('轻解罗裳_a'), trail: [C('百花缭乱_b'), 0.8], hit: C('乱红飞过_c'), end: C('金风玉露_a_s_p') },
      bt_8: { cast: X([P('npc能力提升特效'), 0.7, 0, 0, 0.55], [U('bdfc10c2'), 0.5]), ally: X([U('bdfc10c2'), 0.45, 0, 0, 0.6], [L('不动明王_b'), 0.6, 0, 0, 0.6]),
        aura: X([U('bdfc10c2'), 0.36, 0, 0, 0.4], [L('不动明王_b'), 0.55, 0, 0, 0.45]) },   // thần nông: lửa đỏ cuộn + vòng vàng
      bt_9: { climax: X([C('碧水新莲_a_p_s'), 1.3], [Q('关卡漫天花雨'), 1.8]), cast: E('莲华心经_b_p'), first: X(C('碧水新莲_a_p_s'), [Q('关卡漫天花雨'), 1.5]), drop: E('慈航普渡b_p_s'), last: C('碧水新莲_a_p_s'), hit: C('乱红飞过_c') } } }
  };
  // danh sách khóa .3e của một phái (dùng khi xuất gói)
  HK.NAFX.keys = fac => { const S = HK.NAFX[fac].S, out = new Set(), add = v => { if (!v) return; if (v.m) v.m.forEach(add); else if (Array.isArray(v)) out.add(v[0]); else if (typeof v === 'object') Object.values(v).forEach(add); else out.add(v); };
    for (const id in S) for (const k in S[id]) add(S[id][k]); return [...out]; };
})(window.HK);
