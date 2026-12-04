/* =====================================================================
   coloa_content.js — NỘI DUNG CHƯƠNG 2: LOA THÀNH (dữ liệu)
   Thời Âu Lạc: An Dương Vương dựng thành Cổ Loa ba vòng xoắn như vỏ ốc,
   tướng Cao Lỗ chế nỏ liên châu; truyền thuyết Thần Kim Quy giúp xây thành
   và trao móng làm lẫy Nỏ Thần. Phản diện: Hắc Vân Hội (hư cấu) lấy cắp lẫy nỏ.
   Nhân vật lịch sử xuất hiện với vai trò tôn kính (giao việc), không làm quái.
   ===================================================================== */
(function (HK) {
  'use strict';
  // quái hình người: outfit = trang phục môn phái mặc ngoài (dùng gói động tác của phái đó), tint = nhuộm tối
  HK.MOBDEF = Object.assign(HK.MOBDEF || {}, {
    thichkhach: { name: 'Thích Khách Hắc Vân', outfit: 'thanco', sex: 'M', tint: 0x544a5c, sc: 60, hp: 1.0, atk: 1.1, reach: 120, speed: 0.13, rad: 34, aggro: 360, trail: 0x9a8aff },
    daothu: { name: 'Hắc Vân Đao Thủ', outfit: 'xichquy', sex: 'M', tint: 0x5c4c56, sc: 64, hp: 1.6, atk: 1.3, reach: 130, speed: 0.11, rad: 38, aggro: 360, trail: 0xff6a4a },
    tasu: { name: 'Hắc Vân Tả Sứ', outfit: 'tranlinh', sex: 'F', tint: 0x8a78a6, sc: 70, hp: 9, atk: 1.9, reach: 150, speed: 0.1, rad: 44, elite: true, aggro: 440, respawn: 30000, trail: 0xc080ff,
      skill: { name: 'Hắc Vân Phù', r: 280, warn: 1300, cd: 6500, k: 2.4, kind: 'arcane', color: 0xb070ff, color2: 0x220a40 } },
    soihoang: { name: 'Sói Hoang', model: 'q004', sc: 76, hp: 1.3, atk: 1.2, reach: 115, speed: 0.12, rad: 44, aggro: 340 },
    gaungua: { name: 'Gấu Ngựa', model: 'q009', sc: 66, hp: 2.2, atk: 1.4, reach: 125, speed: 0.075, rad: 58, aggro: 300 },
    hoxam: { name: 'Hổ Xám', model: 'q008', sc: 70, hp: 3.4, atk: 1.7, reach: 140, speed: 0.11, rad: 64, elite: true, aggro: 340 }
  });

  // ---- chuỗi nhiệm vụ chương 2 (nối tiếp chương 1) ----
  HK.QUESTS.push(
    { id: 'q7', map: 'vanlang', name: 'Sang sông lên Cổ Loa', from: 'onglai', to: 'onglai', type: 'travel', dest: 'coloa', entry: 'ben',
      hint: 'Ông Lái Đò ở bến sông phía đông làng đang chờ chở bạn sang Cổ Loa (bấm vào bảng nhiệm vụ để tự đi tới).',
      ask: 'Sang sông lên Thành Cổ Loa?', askSub: 'Ông Lái Đò chèo thuyền đưa bạn qua sông Cái, tới bến Hoàng Giang dưới chân thành Cổ Loa.',
      intro: [['Ông Lái Đò', 'Già làng dặn rồi: người mang mảnh trống phải lên thành Cổ Loa. Ở đấy vua Thục dựng thành xoắn như vỏ ốc, đi vòng trong vòng ngoài, lạc vào là chóng mặt.'],
        ['Ông Lái Đò', 'Nghe đâu dạo này trong thành có biến, lính canh đêm nào cũng thấy bóng áo đen. Cháu lên đò đi, ta chèo cho.']],
      reward: { exp: 300, silver: 50 } },
    { id: 'q8', map: 'coloa', name: 'Cổng thành Cổ Loa', from: 'linhgac', to: 'caolo', type: 'talk',
      hint: 'Lính Gác Cổng đứng ở cổng đông Thành Ngoại, ngay trên đường từ bến đò lên.',
      goal: 'Vào Thành Trung, gặp Tướng Cao Lỗ ở Lầu Nỏ phía đông bắc',
      intro: [['Lính Gác Cổng', 'Đứng lại! … Mảnh trống đồng? Già làng Văn Lang có báo tin, mời người vào.'],
        ['Lính Gác Cổng', 'Thành có ba vòng, cổng lệch nhau như vỏ ốc. Đi lạc là chuyện thường.'],
        ['Lính Gác Cổng', 'Tướng Cao Lỗ ở Lầu Nỏ, góc đông bắc Thành Trung. Người qua cổng đông nam mà vào.']],
      done: [['Tướng Cao Lỗ', 'Ta là Cao Lỗ, coi việc chế nỏ giữ thành. Người mang mảnh trống Văn Lang tới à?'],
        ['Tướng Cao Lỗ', 'Mấy đêm nay rừng Phong Khê phía bắc có bọn thích khách rình rập.']],
      reward: { exp: 600, silver: 80 } },
    { id: 'q9', map: 'coloa', name: 'Bóng đen rừng Phong Khê', from: 'caolo', to: 'caolo', type: 'kill', mob: 'thichkhach', n: 8, region: 'rung',
      goal: 'Hạ Thích Khách Hắc Vân trong rừng Phong Khê, ngoài cổng bắc',
      intro: [['Tướng Cao Lỗ', 'Ra cổng bắc vào rừng Phong Khê, hạ giúp ta tám tên áo đen.']],
      done: [['Tướng Cao Lỗ', 'Thẻ gỗ khắc mây đen — đúng là Hắc Vân Hội.'],
        ['Tướng Cao Lỗ', 'Chúng không tới đánh thành, mà tới lấy đồ. Người xem giá Nỏ Thần sau lưng ta.']],
      reward: { exp: 1500, silver: 160 } },
    { id: 'q10', map: 'coloa', name: 'Lẫy nỏ biến mất', from: 'caolo', to: 'noothan', type: 'touch',
      goal: 'Xem giá Nỏ Thần trước Lầu Nỏ',
      intro: [['Tướng Cao Lỗ', 'Lẫy Nỏ Thần làm từ móng Thần Kim Quy. Người lại xem giá nỏ đi.']],
      done: [['', 'Chỗ gắn lẫy trống trơn, trên khung gỗ in vết mực hình mây đen.'],
        ['Tướng Cao Lỗ', 'Chúng lấy mất lẫy nỏ rồi! Không có lẫy, nỏ chỉ là khúc gỗ.'],
        ['Tướng Cao Lỗ', 'Người vào Đền Thượng trong Thành Nội, tâu với đức vua.']],
      reward: { exp: 600, silver: 60 } },
    { id: 'q11', map: 'coloa', name: 'Yết kiến An Dương Vương', from: 'anduong', to: 'anduong', type: 'talk',
      intro: [['An Dương Vương', 'Thành này đắp tới đâu lở tới đó, nhờ Thần Kim Quy mới xây xong.'],
        ['An Dương Vương', 'Thần để lại một chiếc móng làm lẫy nỏ, giữ cho giặc không dám tới gần.'],
        ['An Dương Vương', 'Trống đồng đã chọn người. Hãy thay ta tìm lại lẫy nỏ.']],
      reward: { exp: 900, silver: 120 } },
    { id: 'q12', map: 'coloa', name: 'Trại Hắc Vân bên bãi lau', from: 'anduong', to: 'caolo', type: 'kill', mob: 'daothu', n: 6, region: 'trai',
      goal: 'Phá trại Hắc Vân ngoài cổng tây: hạ Đao Thủ canh trại',
      intro: [['An Dương Vương', 'Bên bãi lau ngoài cổng tây có trại lạ, đêm nào cũng đốt lửa.'],
        ['An Dương Vương', 'Người phá trại, hạ sáu tên Đao Thủ rồi về báo Cao Lỗ.']],
      done: [['Tướng Cao Lỗ', 'Phá được trại rồi ư? Giỏi lắm!'],
        ['Tướng Cao Lỗ', 'Tên đao thủ khai: lẫy nỏ nằm trong tay Hắc Vân Tả Sứ, ả ngồi giữa trại.']],
      reward: { exp: 2400, silver: 220 } },
    { id: 'q13', map: 'coloa', name: 'Hắc Vân Tả Sứ', from: 'caolo', to: 'caolo', type: 'kill', mob: 'tasu', n: 1, region: 'sao',
      goal: 'Hạ Hắc Vân Tả Sứ bên đống lửa giữa trại phía tây',
      intro: [['Tướng Cao Lỗ', 'Tả Sứ dùng bùa. Thấy vòng đỏ dưới chân thì tránh ra ngay.'],
        ['Tướng Cao Lỗ', 'Hạ ả, mang lẫy nỏ về đây.']],
      done: [['', 'Trong tay áo Tả Sứ là chiếc lẫy bằng móng rùa vàng.'],
        ['Tướng Cao Lỗ', 'Lẫy Nỏ Thần! Người mang về được rồi.']],
      reward: { exp: 3600, silver: 400, item: 'Lẫy Nỏ Thần' } },
    { id: 'q14', map: 'coloa', name: 'Nỏ thần trở lại', from: 'caolo', to: 'noothan', type: 'touch', glow: 'noothan', take: 'Lẫy Nỏ Thần',
      goal: 'Gắn lẫy vào giá Nỏ Thần trước Lầu Nỏ',
      intro: [['Tướng Cao Lỗ', 'Người tự tay gắn lẫy vào Nỏ Thần đi.']],
      done: [['', 'Lẫy vừa khớp, dây nỏ tự căng, ánh vàng chạy dọc thân nỏ.'],
        ['', 'Một mảnh đồng hình chim Lạc bay ra, ghép vào mảnh trống trong tay người.'],
        ['Tướng Cao Lỗ', 'Mảnh trống thứ hai! Thần Kim Quy giữ nó chờ đúng người.'],
        ['Tướng Cao Lỗ', 'Mảnh trống sẽ đưa người tới đời sau. Đi đi, Loa Thành nhớ ơn người.']],
      banner: ['Chương 2 hoàn thành', 'Đã nhận Mảnh Trống Đồng II · Chương 3: Lĩnh Nam sắp mở'],
      after: ['Chương 2 đã xong', 'Mảnh Trống Đồng II đã về tay. Chương 3: Lĩnh Nam sắp mở.'],
      reward: { exp: 3000, silver: 500, item: 'Mảnh Trống Đồng II' } }
  );

  // ---- lời thoại khi không có nhiệm vụ ----
  Object.assign(HK.NPC_TALK, {
    caolo: [['Tướng Cao Lỗ', 'Nỏ tốt, người gan dạ, thì thành nào cũng giữ được.']],
    anduong: [['An Dương Vương', 'Thành đắp bằng đất, nhưng giữ được là nhờ lòng người.']],
    linhgac: [['Lính Gác Cổng', 'Vào Thành Nội phải vòng qua cổng đông nam, đừng mong đi tắt.']],
    lainuoc: [['Ông Lái Đò Hoàng Giang', 'Muốn về Văn Lang thì lên đò, ta chèo cho.']],
    thoren: [['Thợ Rèn Nỏ', 'Mỗi ngày xưởng rèn được mấy trăm mũi tên đồng.']],
    bahang: [['Bà Bán Chè', 'Bát chè xanh mát ruột đây, uống rồi hẵng đi.']],
    thuybinh: [['Thủy Binh Đầm Cả', 'Thuyền chiến từ Đầm Cả ra sông, ra tận biển.']],
    laonong: [['Lão Nông', 'Có thành che chở, ruộng ngoài này mới yên mùa.']],
    noothan: [['', 'Giá Nỏ Thần sơn son, chỗ gắn lẫy khắc hoa văn mai rùa.']],
    tuongkq: [['', 'Tượng Thần Kim Quy bằng đồng vàng, mắt nhìn ra Đầm Cả.']],
    giengngoc: [['', 'Giếng Ngọc trong vắt, quanh năm không cạn.']]
  });
})(window.HK);
