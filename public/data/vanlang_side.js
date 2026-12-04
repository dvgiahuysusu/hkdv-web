/* =====================================================================
   vanlang_side.js — NHIỆM VỤ PHỤ CHƯƠNG 1 (Làng Văn Lang)
   Mỗi nhân vật quen thuộc trong làng có một việc nhỏ, mở dần theo cốt truyện chính:
     need.main = số nhiệm vụ chính đã xong (HK.QUESTS), need.lv = cấp tối thiểu.
   Hắc Vân Hội (hư cấu): toán áo đen ở bìa rừng tre phía nam, mở sau khi hạ Mãnh Hổ.
   ===================================================================== */
(function (HK) {
  'use strict';
  // quái riêng của nhiệm vụ phụ (lazy: không tải sẵn lúc vào làng, chỉ tải khi nhiệm vụ cần)
  HK.MOBDEF = Object.assign(HK.MOBDEF || {}, {
    hvdo: { name: 'Hắc Vân Đồ', model: 'npc/hv_do', sc: 60, hp: 1.4, atk: 1.25, reach: 120, speed: 0.11, rad: 40, aggro: 380, lazy: true },
    hvhophap: { name: 'Hắc Vân Hộ Pháp', model: 'npc/hv_hophap', sc: 74, hp: 9, atk: 2.0, reach: 150, speed: 0.1, rad: 56, elite: true, aggro: 460, lazy: true }
  });

  // bờ đầm sen: điểm trên mép nước (cùng công thức với maps/vanlang.js)
  const POND = { x: 3500, z: 9800 }, pondR = a => 860 + 150 * Math.sin(3 * a + 1) + 70 * Math.sin(5 * a + 0.4);
  const rim = (a, pad) => [Math.round(POND.x + Math.cos(a) * (pondR(a) + pad)), Math.round(POND.z + Math.sin(a) * (pondR(a) + pad))];
  // bìa rừng tre phía nam: trại của Hắc Vân Hội
  const HV = [8150, 12450];

  HK.SQ.def([
    // ---------------- CÔ TẤM ----------------
    { id: 'sq_bong', name: 'Bát cơm cho Bống', giver: 'cotam', need: { main: 1 },
      offer: [['Cô Tấm', 'Người ơi, lũ chó hoang tha hết bông lúa em phơi ngoài ruộng bắc rồi. Không có gạo thì lấy gì nấu cơm cho bống…'],
        ['Cô Tấm', 'Người đuổi giúp lũ chó hoang, nhặt lại năm bông lúa vàng chúng tha đi được không?']],
      remind: [['Cô Tấm', 'Lũ chó hoang hay lẩn ở ruộng phía bắc làng. Người nhặt giúp em năm bông lúa nhé.']],
      steps: [{ type: 'collect', mob: 'cao', item: 'Bông lúa vàng', n: 5, chance: 0.6, region: 'ruong', goal: 'Hạ Chó Hoang ở ruộng bắc, nhặt bông lúa' }],
      done: [['Cô Tấm', 'Năm bông lúa vàng ươm! Em giã gạo nấu ngay một bát cơm cho bống.'],
        ['Cô Tấm', 'Bống bống bang bang… Người xem, bống ngoi lên rồi kìa!'],
        ['Cô Tấm', 'Ngọc bội hình cá này mẹ em để lại. Người giữ lấy, coi như bống cảm ơn.']],
      reward: { exp: 150, silver: 30, gear: { slot: 'boi', q: 1, n: 'Ngọc Bội Cá Bống' } } },

    // ---------------- CHÚ CUỘI ----------------
    { id: 'sq_cuoi', name: 'Cây đa biết bay', giver: 'cuoi', need: { main: 1 },
      offer: [['Chú Cuội', 'Nguy to rồi! Sáng nay ta quên tưới cây đa, nó đang rung rinh muốn bay lên cung trăng!'],
        ['Chú Cuội', 'Người chạy ra giếng làng múc giúp ta một gàu nước, nhanh lên kẻo không kịp!']],
      remind: [['Chú Cuội', 'Giếng làng ở phía đông nam sân trống, chỗ Cô Tấm hay ngồi đấy. Nhanh lên, cây đa sắp cất cánh rồi!']],
      steps: [{ type: 'gather', item: 'Gàu nước giếng', label: 'Gàu nước', n: 1, spots: [[7600, 7860]], spr: 'xo_nuoc', color: 0x9fd8ff, goal: 'Múc một gàu nước ở giếng làng',
        pickSay: [['', 'Người thả gàu xuống giếng, kéo lên một gàu nước mát lạnh.']] }],
      done: [['Chú Cuội', 'Đây rồi, mau tưới… à mà khoan đã.'],
        ['Chú Cuội', 'Ha ha! Cây đa này có bay đi đâu được. Ta nói dối đấy, mà người chạy nhanh thật!'],
        ['@', 'Chú Cuội này…'],
        ['Chú Cuội', 'Thôi thì gàu nước này ta uống. Còn chiếc lá đa này tặng người, biết đâu có ngày lên được cung trăng.']],
      reward: { exp: 90, silver: 15, item: 'Lá Đa Cung Trăng' } },

    // ---------------- THẦY ĐỒ ----------------
    { id: 'sq_caudoi', name: 'Đôi câu đối đỏ', giver: 'thaydo', need: { main: 1 },
      offer: [['Thầy Đồ', 'Sắp vào hội, Lý Trưởng nhờ ta viết đôi câu đối treo nhà cộng đồng. Mực đã khô, giấy điều đã cuộn.'],
        ['Thầy Đồ', 'Người mang giúp ta sang chỗ Lý Trưởng, ở nhà cộng đồng phía bắc sân trống. Cầm cho cẩn thận, nhàu một góc là hỏng cả nét.']],
      remind: [['Thầy Đồ', 'Lý Trưởng đứng trước nhà cộng đồng, phía bắc sân trống đồng.']],
      steps: [{ type: 'talk', npc: 'lytruong', goal: 'Mang câu đối đỏ tới Lý Trưởng',
        say: [['Lý Trưởng', 'Câu đối của Thầy Đồ à? Để ta xem…'],
          ['Lý Trưởng', '"Uống nước nhớ nguồn, đời đời giữ lửa trống đồng." Hay! Treo ngay ở cột chính nhà cộng đồng.'],
          ['Lý Trưởng', 'Người về thưa với thầy là ta ưng lắm. Hội năm nay có câu đối đẹp nhất vùng.']] }],
      done: [['Thầy Đồ', 'Lý Trưởng ưng ý là tốt rồi. Người cầm câu đối qua cả làng mà không nhàu một góc, đủ thấy cái nết cẩn thận.'],
        ['Thầy Đồ', 'Ta tặng người cuốn chép tay này. Trong đó chỉ có một chữ Nhẫn, viết đủ trăm kiểu. Đọc chậm thì ra võ.']],
      reward: { exp: 130, silver: 25, gear: { slot: 'an', q: 1, n: 'Bí Kíp Chữ Nhẫn' } } },

    // ---------------- CHÚ MỤC ĐỒNG ----------------
    { id: 'sq_trau', name: 'Trâu lạc bờ đê', giver: 'mucdong', need: { main: 2, lv: 4 },
      early: [['Chú Mục Đồng', 'Trâu nhà em lại đứt thừng rồi… mà nó chạy về phía đồi sói. Anh còn yếu lắm, lên cấp 4 rồi giúp em nhé.']],
      offer: [['Chú Mục Đồng', 'Anh ơi, con trâu Mộng nhà em đứt thừng chạy mất rồi! Em chỉ mải thả diều một tí thôi…'],
        ['Chú Mục Đồng', 'Dấu chân nó in trên bờ đê, chạy về phía đồi tây bắc. Đồi đó có sói, em không dám đi.']],
      remind: [['Chú Mục Đồng', 'Dấu chân trâu in trên đường từ ruộng sang đồi tây bắc. Anh lần theo giúp em.']],
      steps: [
        { type: 'gather', item: 'Dấu chân trâu', label: 'Dấu chân trâu', n: 3, spots: [[5300, 4420], [4650, 4550], [3950, 4750]], color: 0xe8c890, fx: 'leaves', goal: 'Lần theo dấu chân trâu về phía đồi' },
        { type: 'kill', mob: 'soi', n: 4, region: 'doi', goal: 'Đuổi đàn sói đang vây con trâu trên đồi' }],
      done: [['Chú Mục Đồng', 'Trâu Mộng về rồi! Nó còn cọ đầu vào em này.'],
        ['Chú Mục Đồng', 'Đôi giày cỏ này em tự bện, đi bờ ruộng không trơn. Anh nhận cho em vui.']],
      reward: { exp: 420, silver: 60, gear: { slot: 'giay', q: 1, n: 'Giày Cỏ Bờ Đê' } } },

    // ---------------- LIỀN CHỊ QUAN HỌ ----------------
    { id: 'sq_trau_cau', name: 'Miếng trầu là đầu câu chuyện', giver: 'quanho', need: { main: 2 },
      offer: [['Liền Chị Quan Họ', 'Hội làng sắp mở, liền anh làng bên sang hát đối. Không có miếng trầu mời thì mất mặt cả bọn em.'],
        ['Liền Chị Quan Họ', 'Người xin giúp em lá trầu ở chỗ Bà Bán Hoa ngoài chợ, với buồng cau ở hàng nước của bà cụ.']],
      remind: [['Liền Chị Quan Họ', 'Lá trầu ở chỗ Bà Bán Hoa, cau ở hàng nước. Cả hai đều ngoài chợ phía đông.']],
      steps: [
        { type: 'talk', npc: 'banhoa', give: 'Lá trầu không', goal: 'Xin lá trầu ở chỗ Bà Bán Hoa',
          say: [['Bà Bán Hoa', 'Lá trầu không bà vừa hái sau vườn, xanh mướt đây. Cầm lấy, bảo con bé têm cho khéo.'], ['Bà Bán Hoa', 'Ngày xưa ông bà ta cũng nhờ miếng trầu mà nên duyên đấy.']] },
        { type: 'talk', npc: 'banuoc', give: 'Buồng cau tươi', goal: 'Xin buồng cau ở hàng nước',
          say: [['Bà Hàng Nước', 'Cau non bà để dành cho hội đây. Quả nào cũng mỏng vỏ, dày cùi.'], ['Bà Hàng Nước', 'Chuyện trầu cau thì con biết rồi chứ? Hai anh em với một người vợ, thương nhau đến hóa đá, hóa cây.']] }],
      done: [['Liền Chị Quan Họ', 'Đủ cả trầu lẫn cau! Em têm ngay miếng trầu cánh phượng.'],
        ['Liền Chị Quan Họ', 'Miếng trầu là đầu câu chuyện. Người ăn một miếng lấy thảo, rồi nhận chuỗi hạt này em xâu.']],
      reward: { exp: 220, silver: 45, gear: { slot: 'day', q: 1, n: 'Chuỗi Hạt Quan Họ' } } },

    // ---------------- VUA HÙNG ----------------
    { id: 'sq_huong', name: 'Nén hương đền Tổ', giver: 'vuahung', need: { main: 3 },
      offer: [['Vua Hùng', 'Sắp tới ngày tế Trời Đất. Lang Liêu năm xưa dâng bánh chưng, bánh giầy mà được nối ngôi, vì lễ vật ấy có cả lòng thành.'],
        ['Vua Hùng', 'Người tới chỗ Bà Bán Hoa lấy bó hương trầm, rồi thắp lên lư hương trước đền giúp ta.']],
      remind: [['Vua Hùng', 'Hương trầm ở chỗ Bà Bán Hoa ngoài chợ. Lư hương đặt ngay trước sân đền.']],
      steps: [
        { type: 'talk', npc: 'banhoa', give: 'Bó hương trầm', goal: 'Lấy bó hương trầm ở chỗ Bà Bán Hoa',
          say: [['Bà Bán Hoa', 'Hương trầm dâng đền Tổ bà để riêng, gói trong lá chuối khô đây.'], ['Bà Bán Hoa', 'Thắp ba nén thôi con. Một cho trời, một cho đất, một cho tổ tiên.']] },
        { type: 'gather', item: 'Thắp hương', label: 'Lư hương đền Tổ', n: 1, spots: [[2330, 5980]], color: 0xffc070, goal: 'Thắp hương ở lư hương trước đền',
          pickSay: [['', 'Người thắp ba nén hương trầm. Khói hương bay thẳng lên, quyện quanh mái đền.']] }],
      done: [['Vua Hùng', 'Khói hương thẳng là trời đất chứng lòng. Người không phải con dân thời này mà vẫn giữ lễ, ta quý lắm.'],
        ['Vua Hùng', 'Cầm lấy chiếc bánh chưng vuông như đất này. Và tấm bùa của đền, giữ mình khi qua các đời.']],
      reward: { exp: 320, silver: 50, item: 'Bánh Chưng', gear: { slot: 'phu', q: 1, n: 'Bùa Hộ Mệnh Đền Tổ' } } },

    // ---------------- CÔ HÁI SEN ----------------
    { id: 'sq_sen', name: 'Đài sen cuối mùa', giver: 'haisen', need: { main: 3, lv: 6 },
      early: [['Cô Hái Sen', 'Bờ đầm bên kia có hổ, người còn non tay lắm. Lên cấp 6 rồi hãy giúp em hái sen.']],
      offer: [['Cô Hái Sen', 'Sen cuối mùa đã già hạt, mà em không dám chèo ra bờ bên kia. Tối nào cũng nghe tiếng hổ gầm.'],
        ['Cô Hái Sen', 'Người đi quanh bờ đầm hái giúp em sáu đài sen nhé. Đài nào chín sẽ ánh lên trong nắng.']],
      remind: [['Cô Hái Sen', 'Đài sen chín mọc sát mép đầm, đi một vòng quanh bờ là thấy. Cẩn thận hổ với lợn rừng nhé.']],
      steps: [{ type: 'gather', item: 'Đài sen', label: 'Đài sen', n: 6, spr: 'sen', sprScale: 1.3, color: 0xffb8d8, fx: 'petals', goal: 'Hái đài sen quanh bờ đầm',
        spots: [rim(-2.2, 70), rim(-1.0, 70), rim(0.2, 70), rim(1.2, 70), rim(2.1, 70), rim(2.9, 70)] }],
      done: [['Cô Hái Sen', 'Sáu đài sen chắc hạt! Phơi khô, mùa đông nấu chè cho cả làng.'],
        ['Cô Hái Sen', 'Chiếc nhẫn ngọc này em mò được dưới gốc sen năm ngoái. Người mang lấy, nhìn là nhớ đầm sen làng em.']],
      reward: { exp: 560, silver: 80, gear: { slot: 'nhan', q: 2, n: 'Nhẫn Ngọc Sen' } } },

    // ---------------- LẠC TƯỚNG ----------------
    { id: 'sq_soidau', name: 'Da sói đầu đàn', giver: 'lactuong', need: { main: 3, lv: 5 },
      early: [['Lạc Tướng', 'Trên đồi có con sói đầu đàn hung lắm. Người lên cấp 5 rồi hãy tới, ta có việc nhờ.']],
      offer: [['Lạc Tướng', 'Đàn sói trên đồi tây bắc có một con đầu đàn, to như con bê, mắt đỏ như than.'],
        ['Lạc Tướng', 'Lính ta đặt bẫy ba lần đều hỏng. Người hạ được nó, ta trao lệnh bài, ra vào trại tự do.']],
      remind: [['Lạc Tướng', 'Sói Đầu Đàn hay đi giữa bầy trên đồi tây bắc. Nhìn con nào có sao vàng trên đầu là nó.']],
      steps: [{ type: 'kill', mob: 'soidau', n: 1, region: 'doi', goal: 'Hạ Sói Đầu Đàn trên đồi tây bắc' }],
      done: [['Lạc Tướng', 'Bộ da này đủ may áo cho cả đội nỏ! Người đúng là tay hảo hán.'],
        ['Lạc Tướng', 'Lệnh bài của Lạc tướng đây. Trại này từ nay coi người như anh em.']],
      reward: { exp: 600, silver: 100, gear: { slot: 'lenh', q: 2, n: 'Lệnh Bài Lạc Tướng' } } },

    // ---------------- THẠCH SANH ----------------
    { id: 'sq_gau', name: 'Lợn rừng phá rừng tre', giver: 'thachsanh', need: { main: 4, lv: 7 },
      early: [['Thạch Sanh', 'Lợn rừng quanh đầm sen dữ lắm. Người lên tới cấp 7 rồi hãy tính chuyện vào rừng.']],
      offer: [['Thạch Sanh', 'Lũ lợn rừng từ rừng sâu kéo ra, ủi đổ cả bụi tre ngà của làng để moi măng. Ta đốn củi cũng không yên.'],
        ['Thạch Sanh', 'Một mình ta dọn không xuể. Người có võ, hạ giúp ta năm con Lợn Rừng quanh đầm sen phía tây nam.']],
      remind: [['Thạch Sanh', 'Lợn Rừng hay ủi quanh bụi tre với bờ đầm sen phía tây nam.']],
      steps: [{ type: 'kill', mob: 'gau', n: 5, region: 'dam', goal: 'Hạ Lợn Rừng quanh đầm sen' }],
      done: [['Thạch Sanh', 'Rừng tre yên rồi. Người ra tay gọn gàng, chẳng khác gì lúc ta chém chằn tinh.'],
        ['Thạch Sanh', 'Ta rèn lại cho người một món binh khí bằng sắt tốt. Cầm lấy, lưỡi còn ấm lửa lò.']],
      reward: { exp: 950, silver: 120, gear: { slot: 'vk', q: 2 } } },

    // ---------------- LẠC TƯỚNG CƯỠI NGỰA: HẮC VÂN HỘI ----------------
    { id: 'sq_hacvan', name: 'Bóng mây đen bên rừng tre', giver: 'tuongngua', need: { main: 5, lv: 8 },
      early: [['Lạc Tướng Cưỡi Ngựa', 'Bìa rừng tre phía nam có kẻ lạ lảng vảng. Người luyện thêm tới cấp 8 rồi hãy tới gặp ta.']],
      offer: [['Lạc Tướng Cưỡi Ngựa', 'Đêm qua đi tuần, ta thấy ánh lửa lạ ở bìa rừng tre phía nam. Bọn áo đen dựng lều, mang theo cả bản đồ làng.'],
        ['Lạc Tướng Cưỡi Ngựa', 'Đó là người của Hắc Vân Hội. Chúng nhắm vào trống đồng. Người theo dấu chúng, ta giữ đường cái.']],
      remind: [['Lạc Tướng Cưỡi Ngựa', 'Trại của chúng ở bìa rừng tre phía nam, qua khỏi bụi tre ngà.']],
      steps: [
        { type: 'kill', mob: 'hvdo', n: 6, goal: 'Hạ bọn Hắc Vân Đồ ở bìa rừng tre phía nam',
          spawn: { at: HV, r: 650, count: 5, mobs: [['hvdo', 1]], lv: [9, 11], name: 'Trại Hắc Vân' } },
        { type: 'kill', mob: 'hvhophap', n: 1, goal: 'Hạ Hắc Vân Hộ Pháp',
          spawn: { at: HV, r: 260, count: 1, mobs: [['hvhophap', 1]], lv: [11, 11], name: 'Trại Hắc Vân' } }],
      done: [['Lạc Tướng Cưỡi Ngựa', 'Hộ Pháp của chúng mà cũng gục dưới tay người! Trên người hắn có tấm lệnh bài khắc mây đen.'],
        ['Lạc Tướng Cưỡi Ngựa', 'Mặt sau lệnh bài khắc hai chữ: Loa Thành. Chúng còn sào huyệt ở Cổ Loa. Ngày người qua sông, ta sẽ cùng đi.']],
      reward: { exp: 2400, silver: 400, item: 'Lệnh Bài Mây Đen', gear: { slot: 'vk', q: 3 } } }
  ]);
})(window.HK);
