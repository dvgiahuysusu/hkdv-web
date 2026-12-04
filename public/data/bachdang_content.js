/* =====================================================================
   bachdang_content.js — NỘI DUNG CHƯƠNG 5: SÔNG BẠCH ĐẰNG (năm 938) — khép lại Phần Một (Trống Đồng), mở Phần Hai (Thiên Thư)
   Năm 937 Dương Đình Nghệ bị một nha tướng phản bội giết hại; kẻ ấy cầu cứu giặc ngoại xâm. Ngô Quyền kéo quân từ Ái Châu ra,
   cho đóng cọc gỗ bịt sắt ở cửa Bạch Đằng, nhử thuyền giặc vào lúc nước lớn; nước rút, thuyền giặc mắc cọc, tan vỡ.
   Mùa xuân 939 Ngô Quyền xưng vương, đóng đô Cổ Loa: chấm dứt hơn nghìn năm Bắc thuộc.
   Phản diện: Hắc Vân Hội (hư cấu) dẫn đường cho thuyền giặc; cuối chương lộ mặt Hắc Vân Hội Chủ, kẻ lùng các trang Thiên Thư.
   Nhân vật lịch sử chỉ ở vai trò tôn kính (giao việc). Không gọi tên kẻ xâm lược — chỉ "giặc ngoại xâm".
   Nối sau q37 (chương 4). Nhiệm vụ phụ dùng need.mainId.
   ===================================================================== */
(function (HK) {
  'use strict';
  const SV = t => ['Sử Việt', t];
  // ---- quái chương 5 ----
  HK.MOBDEF = Object.assign(HK.MOBDEF || {}, {
    lamtac: { name: 'Hắc Vân Lâm Tặc', outfit: 'xichquy', sex: 'M', tint: 0x4a4436, sc: 64, hp: 1.7, atk: 1.45, reach: 135, speed: 0.11, rad: 40, aggro: 380, trail: 0xc8a060 },
    horunglim: { name: 'Hổ Rừng Lim', model: 'q008', sc: 70, hp: 2.2, atk: 1.55, reach: 138, speed: 0.105, rad: 62, aggro: 340 },
    thuyquy: { name: 'Hắc Vân Thủy Quỷ', outfit: 'truclam', sex: 'M', tint: 0x2e4a50, sc: 64, hp: 1.8, atk: 1.55, reach: 145, speed: 0.11, rad: 40, aggro: 390, trail: 0x50c0c8 },
    docthuy: { name: 'Hắc Vân Độc Thủy', outfit: 'bachthao', sex: 'F', tint: 0x3a4a3e, sc: 62, hp: 1.4, atk: 1.65, reach: 150, speed: 0.12, rad: 36, aggro: 410, trail: 0x80e070 },
    haitac: { name: 'Hắc Vân Hải Tặc', outfit: 'xichquy', sex: 'M', tint: 0x2e3a4e, sc: 66, hp: 2.0, atk: 1.6, reach: 140, speed: 0.1, rad: 40, aggro: 390, trail: 0x4a90ff },
    hoatieu: { name: 'Hắc Vân Hoa Tiêu', outfit: 'thanco', sex: 'F', tint: 0x3c3a50, sc: 62, hp: 1.4, atk: 1.7, reach: 150, speed: 0.12, rad: 36, aggro: 420, trail: 0xa0a0ff },
    haichu: { name: 'Hắc Vân Hải Chủ', outfit: 'thanhphu', sex: 'M', tint: 0x23384e, sc: 74, hp: 15, atk: 2.2, reach: 158, speed: 0.1, rad: 46, elite: true, aggro: 480, respawn: 30000, trail: 0x3a9aff,
      skill: { name: 'Hải Long Quyển', r: 330, warn: 1250, cd: 5800, k: 2.7, kind: 'water', color: 0x3aa0ff, color2: 0x041830 } },
    tusi: { name: 'Hắc Vân Tử Sĩ', outfit: 'lackiem', sex: 'M', tint: 0x30303a, sc: 66, hp: 2.0, atk: 1.65, reach: 140, speed: 0.115, rad: 40, aggro: 520, trail: 0xff8050 },
    dodoc: { name: 'Hắc Vân Đô Đốc', outfit: 'xichquy', sex: 'M', tint: 0x2a2030, emis: 0x200610, sc: 78, hp: 18, atk: 2.4, reach: 162, speed: 0.1, rad: 50, elite: true, aggro: 600, respawn: 45000, trail: 0xff5030,
      skill: { name: 'Hỏa Thuyền Liên Hoàn', r: 360, warn: 1200, cd: 5400, k: 2.8, kind: 'demonfire', color: 0xff6a20, color2: 0x300800 } },
    hoatieutr: { name: 'Hắc Vân Hoa Tiêu Trưởng', outfit: 'thanco', sex: 'F', tint: 0x2c2a44, sc: 72, hp: 10, atk: 2.0, reach: 155, speed: 0.11, rad: 44, elite: true, aggro: 460, lazy: true, trail: 0xa0a0ff,
      skill: { name: 'Mũi Tên Mây Đen', r: 260, warn: 1200, cd: 6200, k: 2.3, kind: 'arcane', color: 0xa0a0ff, color2: 0x101030 } }
  });

  // ---- chương 4 khép lại: báo mở chương 5 ----
  const q37 = HK.QUESTS.find(q => q.id === 'q37');
  if (q37) {
    q37.banner = ['Chương 4 hoàn thành', 'Đã nhận Mảnh Trống Đồng IV · Chương 5: Sông Bạch Đằng đã mở — gặp Triệu Quang Phục'];
    q37.after = ['Chương 4 đã xong', 'Chương 5: Sông Bạch Đằng đã mở — gặp Triệu Quang Phục ở Bãi Màn Trò.'];
  }

  // ---- chuỗi nhiệm vụ chương 5 (nối sau q37) ----
  const Q5 = [
    { id: 'q38', map: 'datrach', name: 'Tiếng sóng trong mặt trống', from: 'trieuqp', to: 'trieuqp', type: 'travel', dest: 'bachdang', entry: 'ben',
      hint: 'Triệu Quang Phục ở Bãi Màn Trò giữa đầm.',
      ask: 'Theo tiếng trống ra cửa biển?', askSub: 'Cô Lái Thuyền chèo xuôi sông Cái về phía biển. Sương mù dày đặc, mảnh trống rung từng hồi; khi sương tan, đã sang một đời khác.',
      intro: [['Triệu Quang Phục', 'Đêm nào mảnh trống thứ tư cũng ngân lên, như tiếng sóng biển.'],
        ['Triệu Quang Phục', 'Trống đồng gọi người tới nơi nước cần. Lần này nó gọi về phía biển.'],
        ['Triệu Quang Phục', 'Cô Lái Thuyền sẽ đưa người xuôi về cửa biển. Dạ Trạch đã có ta giữ.']],
      reward: { exp: 6000, silver: 400 } },
    { id: 'q39', map: 'bachdang', name: 'Cửa sông Bạch Đằng', from: 'ongchai', to: 'photuongbd', type: 'talk',
      hint: 'Ông Lão Chài đứng ngay chỗ thuyền cập bến.',
      goal: 'Đi về phía đông, qua cầu phao, tới Trại Ngô Quyền gặp Phó Tướng Giữ Trại',
      intro: [['Ông Lão Chài', 'Khách lạ từ trong sương ra… Mảnh đồng trong tay khách sáng như có lửa.'],
        ['Ông Lão Chài', 'Đây là cửa sông Bạch Đằng. Cả vùng đang rối như canh hẹ.'],
        ['Ông Lão Chài', 'Quan Dương Đình Nghệ bị kẻ phản bội giết. Tên ấy sợ tội, rước giặc ngoại xâm sang.'],
        ['Ông Lão Chài', 'Ngô tướng quân đã trừ kẻ phản bội, nhưng thuyền giặc sắp tới. Khách vào trại phía đông mà hỏi.']],
      done: [['Phó Tướng Giữ Trại', 'Người mang mảnh trống tới à? Ông lão chài đã báo trước.'],
        ['Phó Tướng Giữ Trại', 'Tướng quân ngày đêm đứng trên Đài Chỉ Huy nhìn ra lòng sông.'],
        SV('Năm 931, Dương Đình Nghệ đem quân đánh đuổi quân đô hộ, tự xưng Tiết độ sứ, giữ quyền tự chủ cho đất nước. Năm 937, ông bị một nha tướng phản bội giết hại để cướp quyền; kẻ ấy sau đó cầu cứu giặc ngoại xâm.')],
      reward: { exp: 7000, silver: 450 } },
    { id: 'q40', map: 'bachdang', name: 'Người trên Đài Chỉ Huy', from: 'photuongbd', to: 'ngoquyen', type: 'talk',
      goal: 'Theo đường phía bắc trại lên Đài Chỉ Huy, gặp Ngô Quyền',
      intro: [['Phó Tướng Giữ Trại', 'Tướng quân dặn đưa người lên đài ngay. Theo đường phía bắc trại, tới chỗ có trống trận.']],
      done: [['Ngô Quyền', 'Ta là Ngô Quyền. Người tới đúng lúc lắm.'],
        ['Ngô Quyền', 'Thuyền giặc to cao, đánh ngoài biển ta thua. Nhưng muốn vào đất ta, chúng phải qua cửa sông này.'],
        ['Ngô Quyền', 'Ta sẽ đóng cọc bịt sắt khắp lòng sông. Nước lên cọc chìm, nước xuống cọc nhô.'],
        SV('Ngô Quyền (897–944) người làng Đường Lâm, là con rể và là tướng giỏi của Dương Đình Nghệ. Sử thần Lê Văn Hưu khen ông là người "mưu giỏi mà đánh cũng giỏi".'),
        ['Ngô Quyền', 'Phu gỗ đẵn lim ở rừng bờ bắc đang bị phục kích. Người giúp ta một tay.']],
      reward: { exp: 8000, silver: 500 } },
    { id: 'q41', map: 'bachdang', name: 'Rừng lim đầu nguồn', from: 'ngoquyen', to: 'truongphu', type: 'kill', mob: 'lamtac', n: 8, region: 'runglim',
      goal: 'Qua cầu phao lên Rừng Lim bờ bắc, hạ Hắc Vân Lâm Tặc, rồi gặp Trưởng Phu Đẵn Gỗ',
      intro: [['Ngô Quyền', 'Bọn Hắc Vân phục trong Rừng Lim, chặt dây kéo gỗ, đánh phu gỗ.'],
        ['Ngô Quyền', 'Người qua cầu phao, hạ tám tên, rồi tới Bãi Đẵn Gỗ gặp Trưởng Phu.']],
      done: [['Trưởng Phu Đẵn Gỗ', 'Người của tướng quân à? Đỡ quá! Anh em không dám vào sâu mấy hôm nay.'],
        ['Trưởng Phu Đẵn Gỗ', 'Lim này chắc như sắt, ngâm nước không mục. Người mang thân thẳng nhất tới xưởng cọc.']],
      reward: { exp: 12000, silver: 650, item: 'Thân Gỗ Lim' } },
    { id: 'q42', map: 'bachdang', name: 'Bịt sắt đầu cọc', from: 'truongphu', to: 'thorenbd', type: 'talk', take: 'Thân Gỗ Lim',
      goal: 'Mang thân gỗ lim tới Xưởng Cọc ở phía đông, gặp Thợ Rèn',
      intro: [['Trưởng Phu Đẵn Gỗ', 'Xưởng cọc ở phía đông gần bến, cứ theo tiếng búa mà đi.']],
      done: [['Thợ Rèn Xưởng Cọc', 'Lim tốt! Vạt nhọn, chụp mũi sắt, thuyền nào đâm vào cũng thủng đáy.'],
        ['', 'Thợ rèn nung đỏ sắt, chụp lên đầu cọc. Tiếng búa hòa với tiếng sóng.'],
        SV('Theo sử cũ, Ngô Quyền cho người vào rừng đẵn gỗ, vạt nhọn, bịt sắt, rồi đóng xuống lòng sông ở cửa Bạch Đằng. Quân sĩ cùng dân chúng hai bên bờ góp sức dựng bãi cọc.'),
        ['Thợ Rèn Xưởng Cọc', 'Đóng cọc chỗ nào thì phải hỏi ông lão đoán con nước.']],
      reward: { exp: 9000, silver: 520 } },
    { id: 'q43', map: 'bachdang', name: 'Đọc con nước', from: 'thorenbd', to: 'onglaonuoc', type: 'talk',
      goal: 'Qua cầu phao về bờ nam, tìm Ông Lão Đoán Con Nước bên bờ sông, phía tây Đài Chỉ Huy',
      intro: [['Thợ Rèn Xưởng Cọc', 'Ông lão ngồi bên bờ nam, phía tây đài chỉ huy. Qua cầu phao mà sang.']],
      done: [['Ông Lão Đoán Con Nước', 'Hỏi con nước à? Nhìn kìa, bãi bùn lúc nãy còn ngập giờ đã lộ ra.'],
        ['Ông Lão Đoán Con Nước', 'Mỗi ngày một con nước lên, một con nước xuống. Nước ròng thì cọc nhô như răng cá sấu.'],
        SV('Vùng biển Quảng Ninh – Hải Phòng có chế độ nhật triều: hầu hết các ngày trong tháng, mỗi ngày nước lên một lần, xuống một lần, độ lớn triều khoảng 2,6 đến 3,6 mét. Người dân hai bên sông đã chỉ cho Ngô Quyền quy luật con nước này.'),
        ['Ông Lão Đoán Con Nước', 'Xem bảng con nước dưới bản đồ nhỏ. Nước ròng thì lội bộ sang Hòn Mây được.']],
      reward: { exp: 9000, silver: 520 } },
    { id: 'q44', map: 'bachdang', name: 'Thủy quỷ nhổ cọc', from: 'onglaonuoc', to: 'onglaonuoc', type: 'kill', mob: 'thuyquy', n: 8, region: 'suvet',
      goal: 'Vào Rừng Sú Vẹt bờ nam, phía đông Đài Chỉ Huy, hạ Hắc Vân Thủy Quỷ',
      intro: [['Ông Lão Đoán Con Nước', 'Đêm qua có kẻ lặn ra nhổ cọc ở mép bãi.'],
        ['Ông Lão Đoán Con Nước', 'Chúng ẩn trong rừng sú vẹt phía đông. Người hạ tám tên Thủy Quỷ giúp lão.']],
      done: [['Ông Lão Đoán Con Nước', 'Một tên mang phao tiêu buộc vải đen khắc hình mây.'],
        ['Ông Lão Đoán Con Nước', 'Chúng cắm phao đánh dấu chỗ không có cọc. Còn một cây ở mép bãi bồi gần cửa biển, người nhổ lên.']],
      reward: { exp: 15000, silver: 800 } },
    { id: 'q45', map: 'bachdang', name: 'Phao tiêu mây đen', from: 'onglaonuoc', to: 'phaotieu', type: 'touch',
      goal: 'Nhổ phao tiêu mây đen ở mép bãi bồi gần cửa biển',
      intro: [['Ông Lão Đoán Con Nước', 'Phao cắm ở mép bãi bồi phía đông, gần cửa biển.']],
      done: [['', 'Thân sào khắc chi chít vạch nhỏ, đánh dấu chỗ nông, chỗ sâu, chỗ có cọc.'],
        ['', 'Dưới cùng khắc vội: "Hòn Mây. Đợi nước lớn thì dẫn thuyền vào."'],
        ['', 'Phải mang ngay về cho Ngô Quyền.']],
      reward: { exp: 6000, silver: 400, item: 'Phao Tiêu Mây Đen' } },
    { id: 'q46', map: 'bachdang', name: 'Ổ dẫn đường', from: 'ngoquyen', to: 'ngoquyen', type: 'talk', take: 'Phao Tiêu Mây Đen',
      intro: [['Ngô Quyền', 'Bọn Hắc Vân đã dò gần hết lòng sông, đánh dấu cả chỗ có cọc.'],
        ['Ngô Quyền', 'Chúng đóng ổ trên Hòn Mây ngoài cửa biển, chờ dẫn thuyền giặc vào.']],
      done: [['Ngô Quyền', 'Phải phá ổ ấy trước. Không người dẫn đường, giặc vào sông như người mù.'],
        ['Ngô Quyền', 'Lính do thám đợi ở đầu doi cát phía đông ruộng muối, sẽ đưa người sang.']],
      reward: { exp: 6000, silver: 450 } },
    { id: 'q47', map: 'bachdang', name: 'Hòn Mây lúc nước ròng', from: 'ngoquyen', to: 'linhdotham', type: 'kill', mob: 'haitac', n: 8, region: 'honmay',
      goal: 'Sang Hòn Mây (lội doi cát lúc nước ròng, hoặc nhờ Lính Do Thám chèo thuyền), hạ Hắc Vân Hải Tặc',
      intro: [['Ngô Quyền', 'Hạ tám tên Hải Tặc trên Hòn Mây, xong thì báo lính do thám.']],
      done: [['Lính Do Thám', 'Người về rồi! Bọn chúng chạy vào hang đá phía bắc đảo.'],
        ['Lính Do Thám', 'Tên cầm đầu là Hắc Vân Hải Chủ.']],
      reward: { exp: 18000, silver: 900 } },
    { id: 'q48', map: 'bachdang', name: 'Hang Mây', from: 'linhdotham', to: 'linhdotham', type: 'kill', mob: 'haichu', n: 1, region: 'hangmay',
      goal: 'Vào Hang Mây dưới vách đá phía bắc Hòn Mây, hạ Hắc Vân Hải Chủ',
      intro: [['Lính Do Thám', 'Hải Chủ cuốn nước như vòi rồng. Thấy vòng đỏ thì chạy ngay.']],
      done: [['', 'Hải Chủ gục xuống, rơi ra chiếc ấn đồng đen khắc mây cuộn.'],
        ['Lính Do Thám', 'Ấn của bọn chúng! Người mang về cho tướng quân.']],
      reward: { exp: 22000, silver: 1200, item: 'Ấn Mây Đen' } },
    { id: 'q49', map: 'bachdang', name: 'Ấn mây đen', from: 'linhdotham', to: 'ngoquyen', type: 'talk', take: 'Ấn Mây Đen',
      goal: 'Mang Ấn Mây Đen về Đài Chỉ Huy cho Ngô Quyền',
      intro: [['Lính Do Thám', 'Người về đài trước, tôi ở lại canh doi cát.']],
      done: [['Ngô Quyền', 'Mặt sau ấn khắc: "Trống đủ năm mảnh thì mở được Thiên Thư." Chúng đang lùng mảnh trống của người.'],
        ['Ngô Quyền', 'Ổ dẫn đường đã tan. Thuyền giặc chỉ còn đợi nước lớn.'],
        ['Ngô Quyền', 'Thuyền nhẹ nhử giặc vào lúc nước lớn, quân phục hai bờ. Nghe trống là cả sông cùng đánh.']],
      reward: { exp: 10000, silver: 700 } },
    { id: 'q50', map: 'bachdang', name: 'Hồi trống trận', from: 'ngoquyen', to: 'trongtran', type: 'touch', glow: 'trongtran',
      goal: 'Đánh trống trận bên Đài Chỉ Huy',
      intro: [['Ngô Quyền', 'Nước lên rồi. Người đánh trống đi, đó là hiệu lệnh cho toàn quân.']],
      done: [['', 'Ba hồi trống vang lên, hai bờ trống, chiêng, tù và cùng đáp lại.'],
        ['Ngô Quyền', 'Thuyền giặc vào rồi. Người đứng đây mà xem.']],
      banner: ['Trống trận vang lên', 'Toàn quân vào trận'],
      reward: { exp: 8000, silver: 500 } },
    { id: 'q51', map: 'bachdang', name: 'Chặn bờ sông', from: 'ngoquyen', to: 'ngoquyen', type: 'kill', mob: 'tusi', n: 10, region: 'bodo',
      goal: 'Chặn Hắc Vân Tử Sĩ nhảy lên bờ sông, phía đông Đài Chỉ Huy',
      intro: [['Ngô Quyền', 'Thuyền giặc mắc cọc cả rồi! Nhưng bọn Tử Sĩ Hắc Vân đang nhảy lên bờ.'],
        ['Ngô Quyền', 'Người ra bờ sông phía đông, chặn mười tên cho ta.']],
      done: [['Ngô Quyền', 'Giặc tan quá nửa. Còn kẻ chỉ huy trên chiếc thuyền lớn nhất.']],
      reward: { exp: 24000, silver: 1300 } },
    { id: 'q52', map: 'bachdang', name: 'Hắc Vân Đô Đốc', from: 'ngoquyen', to: 'ngoquyen', type: 'kill', mob: 'dodoc', n: 1, region: 'dodocr',
      goal: 'Hạ Hắc Vân Đô Đốc ở bờ sông phía đông Đài Chỉ Huy',
      intro: [['Ngô Quyền', 'Hắc Vân Đô Đốc vừa nhảy lên bờ. Hắn mà thoát thì còn dẫn giặc sang nữa.'],
        ['Ngô Quyền', 'Hắn gọi lửa từ thuyền cháy. Coi chừng vòng đỏ dưới chân.']],
      done: [['', 'Đô Đốc ngã xuống bùn, rơi ra một mảnh đồng hoa văn chim Lạc.'],
        ['Ngô Quyền', 'Mảnh trống! Người mang về trại, đặt lên trống đồng của ta.']],
      reward: { exp: 30000, silver: 1800, item: 'Mảnh Đồng Hoa Văn' } },
    { id: 'q53', map: 'bachdang', name: 'Trống đồng trọn vẹn', from: 'ngoquyen', to: 'trongdong5', type: 'touch', glow: 'trongdong5', take: 'Mảnh Đồng Hoa Văn',
      goal: 'Đặt mảnh đồng lên Trống Đồng giữa Trại Ngô Quyền',
      intro: [['Ngô Quyền', 'Giặc tan rồi. Người đặt mảnh đồng lên mặt trống cho cả quân nghe tiếng mừng.']],
      done: [['', 'Năm mảnh trống sáng rực, bay lên, ghép thành một mặt trống trọn vẹn.'],
        ['', 'Ngôi sao giữa mặt trống xoay chậm, tiếng trống át cả tiếng sóng.'],
        ['Ngô Quyền', 'Trống Đồng Lạc Hồng từ thời vua Hùng… Hóa ra là thật.'],
        ['', 'Mặt trống bỗng tối lại. Trong mây đen hiện ra một người đeo mặt nạ.'],
        ['Hắc Vân Hội Chủ', 'Hay lắm. Chính tay ngươi ghép đủ năm mảnh giúp ta. Trống đồng chỉ là chìa khóa.'],
        ['Hắc Vân Hội Chủ', 'Ta sẽ tìm từng trang Thiên Thư ở những đời sau, đốt cho bằng hết. Hẹn gặp lại.'],
        ['', 'Bóng mây tan. Mặt trống in mờ hình cuốn sách sáng, từng trang bay đi xa.'],
        SV('Mùa xuân năm 939, Ngô Quyền xưng vương, bỏ chức Tiết độ sứ, đóng đô ở Cổ Loa. Chiến thắng Bạch Đằng năm 938 chấm dứt hơn một nghìn năm Bắc thuộc, mở ra thời kỳ độc lập lâu dài của dân tộc. Lăng Ngô Quyền ở làng cổ Đường Lâm (Sơn Tây, Hà Nội).'),
        ['Ngô Quyền', 'Người đã giữ được hồn trống. Đời nào cũng sẽ có người chặn bọn mây đen.'],
        ['Ngô Quyền', 'Người cầm lấy trống. Những đời sau đang đợi người.']],
      banner: ['Phần Một · Trống Đồng — hoàn thành', 'Đã ghép trọn Trống Đồng Lạc Hồng · Phần Hai: Thiên Thư sắp mở'],
      after: ['Phần Một đã xong', 'Trống Đồng Lạc Hồng đã trọn vẹn. Phần Hai · Thiên Thư sắp mở — trong lúc chờ, hãy thử sức ở Vượt Ải.'],
      reward: { exp: 20000, silver: 3000, item: 'Trống Đồng Lạc Hồng' } }
  ];
  { const i = HK.QUESTS.findIndex(q => q.id === 'q37'); if (i >= 0 && !HK.QUESTS.some(q => q.id === 'q38')) HK.QUESTS.splice(i + 1, 0, ...Q5); }

  // ---- lời thoại khi không có nhiệm vụ ----
  Object.assign(HK.NPC_TALK, {
    ongchai: [['Ông Lão Chài', 'Ngoài khơi có buồm lạ, thuyền chài không dám ra xa.']],
    thuyenve: [['Thuyền Ngược Dòng', 'Thuyền này chỉ đi khi có sương.']],
    photuongbd: [['Phó Tướng Giữ Trại', 'Trai tráng hai bên sông đều xin theo tướng quân.']],
    ngoquyen: [['Ngô Quyền', 'Giặc cậy thuyền to, ta dựa vào sông nước quê mình.']],
    truongphu: [['Trưởng Phu Đẵn Gỗ', 'Cọc phải đóng ngập bùn quá nửa mới chắc.']],
    thorenbd: [['Thợ Rèn Xưởng Cọc', 'Lò rèn đỏ lửa cả đêm, mũi cọc nào cũng phải tôi kỹ.']],
    onglaonuoc: [['Ông Lão Đoán Con Nước', 'Mấy chục năm rồi lão chưa đoán sai con nước lần nào.']],
    linhdotham: [['Lính Do Thám', 'Thuyền lạ nào vào cửa biển là tôi đốt lửa báo về đài.']],
    thuyendt: [['Thuyền Do Thám', 'Muốn về bờ thì bảo tôi một tiếng.']],
    bahangnuoc: [['Bà Hàng Nước', 'Bát nước chè xanh đây, bà không lấy tiền của lính đâu.']],
    comongao: [['Cô Gái Mò Ngao', 'Nước ròng là cả xóm ra bãi mò ngao.']],
    thothuyenbd: [['Thợ Thuyền Cửa Sông', 'Thuyền giặc to thật, nhưng vào chỗ nông thì ì ạch như trâu sa lầy.']],
    phugo: [['Phu Gỗ', 'Gỗ lim nặng như đá, tám người mới kéo nổi một cây.']],
    linhcanh: [['Lính Canh Đồi', 'Có buồm lạ là đốt lửa, khói báo về trại ngay.']],
    thaycungbd: [['Thầy Cúng Miếu Thủy Thần', 'Dân chài ra khơi đều ghé miếu thắp hương.']],
    phaotieu: [['', 'Cây sào cắm trong bùn, buộc dải vải đen thêu mây.']],
    trongtran: [['', 'Trống trận lớn căng da trâu, dùi to bằng cổ tay.']],
    trongdong5: [['', 'Trống đồng của quân Ngô Quyền, in ngôi sao giữa vành chim Lạc.']],
    thuyenra: [['Thuyền Ra Cửa Biển', 'Người có mảnh trống thì sương sẽ dẫn đường ra biển.']]
  });

  // ---- nhiệm vụ phụ chương 5 ----
  const P = (HK.BD && HK.BD.S) || {};
  if (HK.SQ && HK.BD) HK.SQ.def([
    { id: 'sq_bd_che', map: 'bachdang', name: 'Nước chè cho phu gỗ', giver: 'bahangnuoc', need: { mainId: 'q40' },
      offer: [['Bà Hàng Nước', 'Phu gỗ trên rừng chẳng có nước uống, mà bà hết búp chè rồi.'],
        ['Bà Hàng Nước', 'Người hái giúp bà sáu nắm chè quanh Bãi Đẵn Gỗ, đem lên cho Trưởng Phu luôn.']],
      remind: [['Bà Hàng Nước', 'Chè mọc trên đồi quanh Bãi Đẵn Gỗ, qua cầu phao là tới.']],
      steps: [{ type: 'gather', item: 'Nắm búp chè', label: 'Búp chè', n: 6, spots: P.che || [], spr: 'cai', color: 0x9fe88a, fx: 'leaves', goal: 'Hái búp chè trên đồi quanh Bãi Đẵn Gỗ' },
        { type: 'talk', npc: 'truongphu', goal: 'Mang búp chè cho Trưởng Phu Đẵn Gỗ', say: [['Trưởng Phu Đẵn Gỗ', 'Chè của bà hàng nước à! Anh em ơi, nghỉ tay uống nước!']] }],
      done: [['Bà Hàng Nước', 'Phu gỗ có nước uống rồi, bà yên tâm.'], ['Bà Hàng Nước', 'Đôi dép mo cau này bà tự làm, người cầm lấy.']],
      reward: { exp: 9000, silver: 520, gear: { slot: 'giay', q: 2, n: 'Dép Mo Cau Bạch Đằng' } } },
    { id: 'sq_bd_ngao', map: 'bachdang', name: 'Con nước ròng', giver: 'comongao', need: { mainId: 'q43' },
      offer: [['Cô Gái Mò Ngao', 'Mẹ em ốm, cả nhà trông vào mẻ ngao, mà ngoài bãi có người lạ.'],
        ['Cô Gái Mò Ngao', 'Người mò giúp em sáu con ngao ở bãi bồi phía đông, nhớ đi lúc nước ròng.']],
      remind: [['Cô Gái Mò Ngao', 'Ngao ở mép bãi bồi bờ nam. Chỉ mò được lúc nước ròng.']],
      steps: [{ type: 'gather', item: 'Con ngao', label: 'Ngao bãi', n: 6, spots: P.ngao || [], spr: 'da_suoi', color: 0xd8e8ff, goal: 'Mò ngao ở bãi bồi lúc nước ròng',
        pickSay: [['', 'Bạn lôi lên một con ngao to bằng nắm tay.']] }],
      done: [['Cô Gái Mò Ngao', 'Ngao to quá! Em nấu cháo cho mẹ. Cảm ơn người!'], ['Cô Gái Mò Ngao', 'Chiếc vòng vỏ ốc này người đeo lấy cho may.']],
      reward: { exp: 10000, silver: 560, gear: { slot: 'boi', q: 2, n: 'Vòng Vỏ Ốc Cửa Sông' } } },
    { id: 'sq_bd_dau', map: 'bachdang', name: 'Dầu rái cho thuyền nhẹ', giver: 'thothuyenbd', need: { mainId: 'q41', lv: 38 },
      early: [['Thợ Thuyền Cửa Sông', 'Rừng Lim nhiều hổ. Lên cấp 38 rồi giúp ta.']],
      offer: [['Thợ Thuyền Cửa Sông', 'Thuyền nhẹ đan xong rồi, chỉ thiếu dầu rái trét cho kín.'],
        ['Thợ Thuyền Cửa Sông', 'Người lấy giúp ta năm bầu nhựa dầu trong Rừng Lim.']],
      remind: [['Thợ Thuyền Cửa Sông', 'Cây dầu mọc rải rác trong Rừng Lim, bờ bắc.']],
      steps: [{ type: 'gather', item: 'Bầu dầu rái', label: 'Cây dầu', n: 5, spots: P.dau || [], spr: 'goc_cay', color: 0xe8c890, fx: 'leaves', goal: 'Lấy nhựa cây dầu trong Rừng Lim' }],
      done: [['Thợ Thuyền Cửa Sông', 'Dầu tốt! Trét hai lớp là thuyền không thấm giọt nào.'], ['Thợ Thuyền Cửa Sông', 'Cái đai thừng chài này người thắt vào cho chắc.']],
      reward: { exp: 11000, silver: 600, gear: { slot: 'dai', q: 2, n: 'Đai Thừng Chài' } } },
    { id: 'sq_bd_ho', map: 'bachdang', name: 'Hổ rình phu gỗ', giver: 'phugo', need: { mainId: 'q41' },
      offer: [['Phu Gỗ', 'Hổ vồ mất trâu kéo gỗ của tôi. Rừng Lim có cả một bầy.'],
        ['Phu Gỗ', 'Người đuổi giúp sáu con, anh em mới dám vào đẵn lim.']],
      remind: [['Phu Gỗ', 'Hổ rình trong Rừng Lim, phía tây bắc bãi gỗ.']],
      steps: [{ type: 'kill', mob: 'horunglim', n: 6, region: 'runglim', goal: 'Đuổi Hổ Rừng Lim' }],
      done: [['Phu Gỗ', 'Đêm nay anh em ngủ yên rồi. Tấm da hổ này người giữ lấy.']],
      reward: { exp: 12000, silver: 650, gear: { slot: 'ao', q: 2, n: 'Giáp Da Hổ Rừng Lim' } } },
    { id: 'sq_bd_lua', map: 'bachdang', name: 'Lửa hiệu trên đồi', giver: 'linhcanh', need: { mainId: 'q43', lv: 39 },
      early: [['Lính Canh Đồi', 'Phải đi khắp các đồi, có thú dữ. Lên cấp 39 rồi hãy tới.']],
      offer: [['Lính Canh Đồi', 'Thấy buồm giặc là phải đốt lửa hiệu khắp các đồi.'],
        ['Lính Canh Đồi', 'Củi hiệu bị gió biển làm ẩm. Người nhóm thử cả ba đống xem.']],
      remind: [['Lính Canh Đồi', 'Một đống cạnh chòi canh, một ở đồi tây, một ở đồi đông nam.']],
      steps: [{ type: 'gather', item: 'Lửa hiệu đã nhóm', label: 'Củi hiệu', n: 3, spots: P.lua || [], spr: 'ml_cui', color: 0xffb070, goal: 'Nhóm thử ba đống lửa hiệu trên Đồi Vọng Hải',
        pickSay: [['', 'Lửa bén, khói bốc cao. Đồi bên kia có ánh lửa đáp lại.']] }],
      done: [['Lính Canh Đồi', 'Cả ba đống đều cháy tốt. Đêm có giặc là cả vùng biết.'], ['Lính Canh Đồi', 'Túi đá lửa này người giữ lấy mà dùng.']],
      reward: { exp: 12000, silver: 650, gear: { slot: 'phu', q: 2, n: 'Túi Đá Lửa Vọng Hải' } } },
    { id: 'sq_bd_tuva', map: 'bachdang', name: 'Tù và vỏ ốc', giver: 'thaycungbd', need: { mainId: 'q39' },
      offer: [['Thầy Cúng Miếu Thủy Thần', 'Tướng quân cần tù và vỏ ốc làm hiệu lệnh, thổi vang cả dặm.'],
        ['Thầy Cúng Miếu Thủy Thần', 'Người tìm giúp ta ba vỏ ốc to dạt vào bờ quanh xóm chài và miếu.']],
      remind: [['Thầy Cúng Miếu Thủy Thần', 'Vỏ ốc dạt quanh miếu, xóm chài và bến thuyền.']],
      steps: [{ type: 'gather', item: 'Vỏ ốc biển', label: 'Vỏ ốc', n: 3, spots: P.dentrang || [], spr: 'da_nuoc', color: 0xffe2c0, goal: 'Nhặt vỏ ốc biển quanh xóm chài và miếu' }],
      done: [['Thầy Cúng Miếu Thủy Thần', 'Vỏ ốc tốt, thổi vang như sấm. Cái tù và nhỏ này người giữ làm bùa.']],
      reward: { exp: 8000, silver: 460, gear: { slot: 'an', q: 2, n: 'Tù Và Hộ Thân' } } },
    { id: 'sq_bd_hoatieu', map: 'bachdang', name: 'Hoa tiêu bỏ trốn', giver: 'onglaonuoc', need: { mainId: 'q47', lv: 42 },
      early: [['Ông Lão Đoán Con Nước', 'Kẻ này nguy hiểm lắm. Lên cấp 42 rồi lão mới nhờ.']],
      offer: [['Ông Lão Đoán Con Nước', 'Mụ Hoa Tiêu Trưởng của Hắc Vân trốn về, nấp ở bãi bồi phía nam ruộng muối.'],
        ['Ông Lão Đoán Con Nước', 'Mụ thuộc con nước vùng này. Để mụ thoát là giặc vào được. Người hạ mụ đi.']],
      remind: [['Ông Lão Đoán Con Nước', 'Mụ nấp ở bãi bồi giữa ruộng muối và doi cát.']],
      steps: [{ type: 'kill', mob: 'hoatieutr', n: 1, goal: 'Hạ Hắc Vân Hoa Tiêu Trưởng ở bãi bồi',
        spawn: { at: P.hoatieu || [0, 0], r: 340, count: 1, mobs: [['hoatieutr', 1]], lv: [44, 44], name: 'Bãi Bồi Phía Đông' } }],
      done: [['Ông Lão Đoán Con Nước', 'Cây cung này lão nhặt của bọn chúng, đã sửa lại, người dùng đi.']],
      reward: { exp: 20000, silver: 1100, gear: { slot: 'vk', q: 3 } } }
  ]);

  // ---- Lính Do Thám chèo thuyền sang Hòn Mây lúc nước lớn; Thuyền Do Thám đưa về; mò ngao chỉ lúc nước ròng ----
  const qPassed = id => { const G = HK.game, S = G && G.dbg ? G.dbg.save() : null; if (!S || !S.q) return false; const i = HK.QUESTS.findIndex(q => q.id === id); return i >= 0 && i < S.q.i; };
  function ferry(to, line) {
    const api = HK.SQ.api, G = HK.game, h = (G && G.hero) || (api && api.hero); if (!h) return;
    const f = document.getElementById('fade'); if (f) f.style.opacity = 1;
    setTimeout(() => { h.x = to.x; h.z = to.z; if (HK.world && HK.world.unstick) HK.world.unstick(h); if (G) { G.moveTo = null; G.path = []; G.target = null; } if (HK.cam) { HK.cam.tx = h.x; HK.cam.tz = h.z; } if (f) f.style.opacity = 0; api.HUD.log(line, 'dim'); }, 650);
  }
  if (HK.SQ) {
    const i0 = HK.SQ.interact, m0 = HK.SQ.mark;
    HK.SQ.interact = n => {
      const api = HK.SQ.api;
      if (n && HK.BD && (n.id === 'linhdotham' || n.id === 'thuyendt')) {
        const P2 = HK.world && HK.world.dbg && HK.world.dbg.P; if (!P2) return i0(n);
        const T = HK.BD.tide();
        if (n.id === 'thuyendt') { api.HUD.dialog([['Thuyền Do Thám', 'Về bờ à? Ngồi vững nhé.']], () => api.HUD.ask('Về đầu doi cát bờ nam?', 'Thuyền nhỏ chèo qua lạch, đưa bạn về chỗ Lính Do Thám.', 'Lên thuyền', 'Ở lại', ok => { if (ok) ferry({ x: P2.DOTHAM.x + 120, z: P2.DOTHAM.z + 80 }, 'Thuyền cập đầu doi cát bờ nam.'); })); return true; }
        if (!qPassed('q46')) { api.HUD.dialog(HK.NPC_TALK.linhdotham.concat([['Lính Do Thám', 'Thuyền này chỉ chở người của tướng quân.']])); return true; }
        if (T.low > 0.5) { api.HUD.dialog([['Lính Do Thám', 'Nước ròng rồi, người cứ theo doi cát mà lội sang.']]); return true; }
        api.HUD.dialog([['Lính Do Thám', 'Nước lớn rồi, để tôi chèo thuyền đưa người sang.']], () => api.HUD.ask('Chèo thuyền sang Hòn Mây?', 'Thuyền nhỏ len qua lạch, cập bờ tây Hòn Mây.', 'Lên thuyền', 'Để sau', ok => { if (ok) ferry({ x: P2.BAR1.x + 260, z: P2.BAR1.z + 40 }, 'Thuyền cập bờ tây Hòn Mây.'); }));
        return true;
      }
      if (n && n.sqNode && n.qid === 'sq_bd_ngao' && HK.BD && HK.BD.tide().low < 0.5) { api.HUD.dialog([['', 'Nước đang lên, bãi ngao ngập rồi. Đợi nước ròng nhé.']]); return true; }
      return i0(n);
    };
    HK.SQ.mark = n => (n && n.id === 'thuyendt') ? '' : m0(n);
  }

  // ---- Sổ Sử Việt: trang riêng cho chương 5 ----
  if (HK.SUVIET && HK.SUVIET.add) HK.SUVIET.add([
    { id: 'bd_duongdinhnghe', ch: 5, q: 'q39', img: 'trai_linh', title: 'Dương Đình Nghệ giữ quyền tự chủ', era: 'Lịch sử',
      story: ['Đầu thế kỷ X, họ Khúc nổi lên giành quyền tự chủ. Năm 930, giặc ngoại xâm kéo sang đánh, bắt được Khúc Thừa Mỹ.',
        'Năm 931, Dương Đình Nghệ, một hào trưởng đất Ái Châu, nuôi ba nghìn con nuôi làm nòng cốt, đem quân đánh đuổi quân đô hộ, tự xưng Tiết độ sứ.',
        'Năm 937, ông bị một nha tướng phản bội giết hại để cướp quyền. Kẻ ấy sợ bị trị tội, sai người sang cầu cứu giặc ngoại xâm, mở đường cho giặc vào nước ta lần nữa.'],
      fact: 'Họ Khúc, Dương Đình Nghệ rồi Ngô Quyền nối nhau giữ quyền tự chủ, mở đầu cho nền độc lập của nước ta.', place: '' },
    { id: 'bd_ngoquyen', ch: 5, q: 'q40', img: 'cong_lang', title: 'Ngô Quyền, người Đường Lâm', era: 'Lịch sử',
      story: ['Ngô Quyền sinh năm 897 ở làng Đường Lâm, con một hào trưởng trong vùng.',
        'Ông theo Dương Đình Nghệ, được gả con gái và giao giữ đất Ái Châu (Thanh Hóa).',
        'Hay tin Dương Đình Nghệ bị giết, năm 938 Ngô Quyền kéo quân ra Bắc, trừ kẻ phản bội, rồi gấp rút chuẩn bị đánh giặc ngoại xâm sắp kéo sang.'],
      fact: 'Sử thần Lê Văn Hưu (thế kỷ XIII) khen Ngô Quyền là người "mưu giỏi mà đánh cũng giỏi".',
      place: 'Đền và lăng Ngô Quyền ở làng cổ Đường Lâm (Sơn Tây, Hà Nội).' },
    { id: 'bd_coc', ch: 5, q: 'q42', img: 'ben_song', title: 'Cọc gỗ bịt sắt', era: 'Lịch sử',
      story: ['Ngô Quyền biết thuyền giặc to cao, đánh ngoài biển thì khó thắng, nên chọn cửa sông Bạch Đằng, nơi giặc buộc phải đi qua, làm trận địa.',
        'Ông cho quân sĩ và dân chúng vào rừng đẵn gỗ, vạt nhọn, bịt sắt, đóng xuống lòng sông thành bãi cọc lớn.',
        'Nước lên, cọc chìm dưới mặt nước, giặc không nhìn thấy. Nước xuống, cọc nhô lên, thuyền lớn nào vướng vào cũng thủng, vỡ.'],
      fact: 'Các bãi cọc khảo cổ tìm thấy ở vùng Quảng Yên (Quảng Ninh) và Thủy Nguyên (Hải Phòng) được các nhà nghiên cứu cho là của trận Bạch Đằng năm 1288, khi Trần Hưng Đạo dùng lại cách đánh của Ngô Quyền.',
      place: 'Khu di tích quốc gia đặc biệt Bạch Đằng (Quảng Yên, Quảng Ninh).' },
    { id: 'bd_contrieu', ch: 5, q: 'q43', img: 'thuy_dinh', title: 'Con nước Bạch Đằng', era: 'Địa lý',
      story: ['Vùng cửa sông Bạch Đằng chịu ảnh hưởng mạnh của thủy triều. Mỗi ngày nước biển lên một lần, xuống một lần.',
        'Người dân hai bên sông sống với con nước từ đời này qua đời khác, biết lúc nào nước lớn, lúc nào nước ròng.',
        'Ngô Quyền lắng nghe người dân, tính toán con nước để đặt bãi cọc và chọn giờ nhử giặc, một cách đánh dựa vào thiên nhiên hiếm có.'],
      fact: 'Vùng ven biển Quảng Ninh – Hải Phòng có chế độ nhật triều gần như quanh tháng, độ lớn triều khoảng 2,6 đến 3,6 mét.', place: '' },
    { id: 'bd_trandanh', ch: 5, q: 'q50', img: 'san_trong', title: 'Trận Bạch Đằng năm 938', era: 'Lịch sử',
      story: ['Cuối năm 938, đoàn thuyền chiến của giặc ngoại xâm vượt biển tới cửa Bạch Đằng.',
        'Lúc nước triều lên, Ngô Quyền cho thuyền nhẹ ra khiêu chiến rồi giả thua chạy, nhử giặc vượt qua bãi cọc. Tương truyền có người dân giỏi bơi lặn tên Nguyễn Tất Tố góp công nhử giặc.',
        'Khi nước triều rút, quân ta phục hai bên bờ đổ ra đánh. Thuyền giặc quay đầu chạy ra biển, đâm phải cọc, vỡ tan. Quân giặc chết đuối, bị giết quá nửa; tướng chỉ huy của giặc tử trận.'],
      fact: 'Chiến thắng Bạch Đằng năm 938 là một trong những trận thủy chiến lừng lẫy nhất trong lịch sử dân tộc.',
      place: 'Lễ hội truyền thống Bạch Đằng mở vào tháng Ba âm lịch ở Quảng Yên (Quảng Ninh), tưởng nhớ ba chiến thắng trên sông Bạch Đằng năm 938, 981 và 1288.' },
    { id: 'bd_ngovuong', ch: 5, q: 'q53', img: 'den_trong', title: 'Ngô Vương mở nền độc lập', era: 'Lịch sử',
      story: ['Mùa xuân năm 939, Ngô Quyền xưng vương, bỏ chức Tiết độ sứ của chính quyền đô hộ, đặt quan chức, định triều nghi.',
        'Ông chọn Cổ Loa, kinh đô cũ của An Dương Vương, làm kinh đô, khẳng định nước ta nối tiếp truyền thống từ thời dựng nước.',
        'Chiến thắng Bạch Đằng và việc Ngô Quyền xưng vương chấm dứt hơn một nghìn năm Bắc thuộc, mở ra thời kỳ độc lập lâu dài của dân tộc.'],
      fact: 'Lăng Ngô Quyền có bia đá khắc "Tiền Ngô Vương Lăng"; quanh đền và lăng có 18 cây duối cổ được công nhận là Cây di sản.',
      place: 'Đền và lăng Ngô Quyền (thôn Cam Lâm, làng cổ Đường Lâm, Sơn Tây, Hà Nội).' }
  ]);

  // ---- Khoa thi Sử Việt (data/thi_huong.js, phiên khác): thêm câu hỏi cho trang chương 4, 5 ----
  const BANK_ADD = [
    ['dt_nhatda', 1, 'Chử Đồng Tử kết duyên với công chúa nào?', 'Tiên Dung', 'Mỵ Nương', 'Mỵ Châu', 'Ngọc Hoa'],
    ['dt_nhatda', 2, 'Vì sao đầm lớn ở Khoái Châu được gọi là đầm Nhất Dạ?', 'Lâu đài bay về trời trong một đêm', 'Đầm được đào trong một đêm', 'Đầm chỉ có nước ban đêm', 'Đầm có một ngôi đền'],
    ['dt_nhatda', 3, 'Chử Đồng Tử nằm trong nhóm thánh nào của tín ngưỡng Việt?', 'Tứ bất tử', 'Tam tòa Thánh Mẫu', 'Ngũ hổ', 'Thập bát La Hán'],
    ['dt_vanxuan', 1, 'Lý Bí đặt quốc hiệu nước ta là gì?', 'Vạn Xuân', 'Đại Việt', 'Văn Lang', 'Âu Lạc'],
    ['dt_vanxuan', 2, 'Lý Bí lên ngôi vào năm nào?', '544', '40', '938', '1010'],
    ['dt_vanxuan', 3, 'Chùa Khai Quốc thời Lý Nam Đế nay là chùa nào?', 'Chùa Trấn Quốc', 'Chùa Một Cột', 'Chùa Dâu', 'Chùa Hương'],
    ['dt_datrachvuong', 1, 'Dân gian gọi Triệu Quang Phục là gì?', 'Dạ Trạch Vương', 'Bố Cái Đại Vương', 'Phù Đổng Thiên Vương', 'Tản Viên Sơn Thánh'],
    ['dt_datrachvuong', 2, 'Nghĩa quân Triệu Quang Phục đánh giặc theo cách nào?', 'Ngày ẩn, đêm đánh', 'Đánh nhanh giữa ban ngày', 'Giữ thành kiên cố', 'Đánh trên biển'],
    ['dt_datrachvuong', 3, 'Căn cứ đầm Dạ Trạch thuộc tỉnh nào ngày nay?', 'Hưng Yên', 'Thanh Hóa', 'Phú Thọ', 'Quảng Ninh'],
    ['dt_mongrong', 1, 'Thần nhân trao cho Triệu Quang Phục vật gì?', 'Móng rồng', 'Móng rùa', 'Thanh gươm', 'Lá cờ'],
    ['dt_mongrong', 2, 'Móng rồng được dặn cài lên đâu?', 'Mũ đâu mâu', 'Cán cờ', 'Mũi thuyền', 'Chuôi gươm'],
    ['dt_mongrong', 3, 'Chuyện móng rồng được chép trong bộ sử nào?', 'Đại Việt sử ký toàn thư', 'Lĩnh Nam chích quái', 'Việt điện u linh', 'Truyền kỳ mạn lục'],
    ['dt_longbien', 1, 'Triệu Quang Phục từ đầm Dạ Trạch tiến ra thu lại thành nào?', 'Long Biên', 'Cổ Loa', 'Luy Lâu', 'Mê Linh'],
    ['dt_longbien', 2, 'Sau khi Lý Nam Đế mất, Triệu Quang Phục xưng là gì?', 'Triệu Việt Vương', 'Nam Việt Đế', 'Bố Cái Đại Vương', 'Tiết độ sứ'],
    ['bd_duongdinhnghe', 1, 'Năm 931, ai đánh đuổi quân đô hộ, tự xưng Tiết độ sứ?', 'Dương Đình Nghệ', 'Ngô Quyền', 'Khúc Thừa Dụ', 'Lý Bí'],
    ['bd_duongdinhnghe', 2, 'Dương Đình Nghệ vốn là hào trưởng đất nào?', 'Ái Châu', 'Đường Lâm', 'Mê Linh', 'Phong Châu'],
    ['bd_duongdinhnghe', 3, 'Dương Đình Nghệ bị kẻ phản bội giết hại vào năm nào?', '937', '931', '938', '939'],
    ['bd_ngoquyen', 1, 'Ngô Quyền quê ở làng nào?', 'Đường Lâm', 'Phù Đổng', 'Mê Linh', 'Cổ Loa'],
    ['bd_ngoquyen', 2, 'Ngô Quyền là con rể của ai?', 'Dương Đình Nghệ', 'Khúc Thừa Dụ', 'Lý Nam Đế', 'Triệu Quang Phục'],
    ['bd_ngoquyen', 3, 'Sử thần nào khen Ngô Quyền "mưu giỏi mà đánh cũng giỏi"?', 'Lê Văn Hưu', 'Ngô Sĩ Liên', 'Phan Huy Chú', 'Lê Quý Đôn'],
    ['bd_coc', 1, 'Ngô Quyền cho đóng gì xuống lòng sông Bạch Đằng?', 'Cọc gỗ bịt sắt', 'Xích sắt', 'Đá tảng', 'Thuyền đắm'],
    ['bd_coc', 2, 'Lúc nước triều lên, bãi cọc thế nào?', 'Chìm dưới mặt nước', 'Nhô cao lên', 'Trôi ra biển', 'Bốc cháy'],
    ['bd_coc', 3, 'Năm 1288, ai dùng lại cách đánh cọc của Ngô Quyền trên sông Bạch Đằng?', 'Trần Hưng Đạo', 'Lê Lợi', 'Lý Thường Kiệt', 'Quang Trung'],
    ['bd_contrieu', 1, 'Vùng biển Quảng Ninh – Hải Phòng mỗi ngày thường có mấy lần nước lên?', 'Một lần', 'Hai lần', 'Bốn lần', 'Không có'],
    ['bd_contrieu', 2, 'Chế độ thủy triều mỗi ngày lên một lần, xuống một lần gọi là gì?', 'Nhật triều', 'Bán nhật triều', 'Triều cường', 'Triều kém'],
    ['bd_contrieu', 3, 'Độ lớn triều vùng ven biển Quảng Ninh – Hải Phòng khoảng bao nhiêu?', 'Khoảng 2,6 đến 3,6 mét', 'Dưới nửa mét', 'Khoảng 10 mét', 'Khoảng 20 mét'],
    ['bd_trandanh', 1, 'Trận Bạch Đằng của Ngô Quyền diễn ra năm nào?', '938', '981', '1288', '1077'],
    ['bd_trandanh', 2, 'Ngô Quyền nhử thuyền giặc vào bãi cọc lúc nào?', 'Lúc nước triều lên', 'Lúc nước triều rút', 'Giữa trưa nắng', 'Lúc có bão'],
    ['bd_trandanh', 3, 'Lễ hội truyền thống Bạch Đằng ở Quảng Yên tưởng nhớ những chiến thắng năm nào?', '938, 981 và 1288', '938, 1077 và 1427', '40, 544 và 938', '981, 1077 và 1288'],
    ['bd_ngovuong', 1, 'Năm 939, Ngô Quyền xưng vương và đóng đô ở đâu?', 'Cổ Loa', 'Hoa Lư', 'Thăng Long', 'Mê Linh'],
    ['bd_ngovuong', 2, 'Chiến thắng Bạch Đằng năm 938 chấm dứt thời kỳ nào?', 'Hơn một nghìn năm Bắc thuộc', 'Thời Hùng Vương', 'Thời Âu Lạc', 'Thời nhà Lý'],
    ['bd_ngovuong', 3, 'Lăng Ngô Quyền ở làng cổ nào?', 'Đường Lâm', 'Phù Lưu', 'Bát Tràng', 'Cự Đà']
  ];
  const addBank = () => { try { if (HK.THI && Array.isArray(HK.THI.bank) && !HK.THI.bank.some(r => r[0] === 'bd_coc')) HK.THI.bank.push(...BANK_ADD); } catch (e) { console.warn('bachdang: ngân hàng đề', e); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addBank); else setTimeout(addBank, 0);

  // ---- Dạ Trạch: thêm thuyền ra cửa biển (mở sau q38), đứng ở Bến Đa Hòa ----
  const DTM = HK.MAPS && HK.MAPS.datrach;
  if (DTM && !DTM._bdBoat) {
    DTM._bdBoat = true; const b0 = DTM.build;
    DTM.build = async function (WD) {
      const r = await b0.apply(this, arguments);
      try {
        const L = (WD.npcs || []).find(n => n.id === 'laochai');
        if (L) {
          let x = L.x + 300, z = L.z + 260;
          for (let t = 0; t < 30 && WD.blocked(x, z); t++) { const a = t * 2.4, d = 60 + t * 25; x = L.x + 300 + Math.cos(a) * d; z = L.z + 260 + Math.sin(a) * d; }
          WD.npcs.push({ id: 'thuyenra', name: 'Thuyền Ra Cửa Biển', x, z, face: -Math.PI * 0.5, body: 'glb/gaisen~h200',
            travel: { map: 'bachdang', entry: 'ben', need: 'q38', ask: 'Xuôi sông Cái ra cửa Bạch Đằng?', sub: 'Thuyền xuôi về phía biển. Sương mù dày đặc, mảnh trống rung lên; khi sương tan, đã tới bến xóm chài cửa sông Bạch Đằng.', yes: 'Lên thuyền',
              lines: [['Thuyền Ra Cửa Biển', 'Lại ra cửa biển à? Ngồi vững nhé.']] } });
        }
      } catch (e) { console.warn('bachdang: thuyền Dạ Trạch', e); }
      return r;
    };
  }
})(window.HK);
