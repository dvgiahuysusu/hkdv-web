/* =====================================================================
   vanlang_content.js — NỘI DUNG CHƯƠNG 1 (dữ liệu): quái, nhiệm vụ, lời thoại.
   Nhân vật trong làng là hư cấu; phản diện xuyên suốt: Hắc Vân Hội (hư cấu).
   ===================================================================== */
(function (HK) {
  'use strict';
  // hp/atk: hệ số so với chuẩn theo cấp; reach: tầm cắn; speed: tốc độ đuổi (đv/ms); rad: bán kính thân
  // quái VLTK2: model = mô hình, sc = tỉ lệ cấu hình server (/60); hp/atk: hệ số; reach: tầm cắn; speed: tốc độ đuổi; rad: bán kính thân
  HK.MOBDEF = Object.assign(HK.MOBDEF || {}, {
    cao: { name: 'Chó Hoang', model: 'mob/chohoang', sc: 52, hp: 0.7, atk: 0.8, reach: 90, speed: 0.08, rad: 32, aggro: 260 },
    soi: { name: 'Ngạ Lang', model: 'q004', sc: 70, hp: 1.0, atk: 1.1, reach: 110, speed: 0.12, rad: 42, aggro: 340 },
    soidau: { name: 'Sói Đầu Đàn', model: 'q004', sc: 92, hp: 3.2, atk: 1.6, reach: 135, speed: 0.13, rad: 58, elite: true, aggro: 380 },
    ho: { name: 'Mãnh Hổ', model: 'q008', sc: 66, hp: 3.0, atk: 1.6, reach: 140, speed: 0.11, rad: 62, elite: true, aggro: 340 },
    gau: { name: 'Hôi Hùng', model: 'q009', sc: 60, hp: 1.9, atk: 1.3, reach: 120, speed: 0.07, rad: 55, aggro: 300 }
  });

  // ---- nhiệm vụ: chuỗi tuần tự ----
  // type: talk (nói chuyện), kill (diệt quái), touch (chạm vật)
  HK.QUESTS = [
    { id: 'q1', name: 'Người lạ ở đầu làng', from: 'gialang', to: 'gialang', type: 'talk',
      intro: [['Già Làng', 'Người lạ từ đâu tới? Áo quần trông lạ lắm. Mà cũng phải, kẻ trôi dạt qua các đời thì làm sao giống ai.'],
        ['Già Làng', 'Đây là làng Văn Lang, đất Phong Châu. Đời đời trồng lúa nước, giữ lửa trống đồng giữa sân làng.'],
        ['Già Làng', 'Mấy hôm nay chó hoang phá ruộng, sói xuống tận bờ tre, hổ rình bên đầm sen. Người có võ thì giúp làng một tay.']],
      reward: { exp: 60, silver: 20 } },
    { id: 'q2', name: 'Chó hoang phá ruộng lúa', from: 'gialang', to: 'gialang', type: 'kill', mob: 'cao', n: 8, region: 'ruong',
      goal: 'Đuổi Chó Hoang ở ruộng lúa phía bắc', intro: [['Già Làng', 'Lũ chó hoang kéo về ruộng phía bắc, đào bờ, giẫm lúa, tha cả gà nhà. Người hạ giúp tám con, ruộng mới yên.']],
      done: [['Già Làng', 'Lúa không bị giẫm nát nữa. Ruộng của làng cảm ơn người.'], ['Già Làng', 'Võ sư trong làng muốn gặp người. Ông ấy dạy võ ở sân tập phía tây nam sân trống đồng, cạnh lò rèn.']],
      reward: { exp: 160, silver: 40 } },
    { id: 'q3', name: 'Thế võ đất Bình Định', from: 'vosu', to: 'vosu', type: 'talk',
      intro: [['Võ Sư Họ Nguyễn', 'Con theo thế võ Tây Sơn? Roi mây, song đao miền Bình Định… lạ thật, lại về tới đất Tổ.'],
        ['Võ Sư Họ Nguyễn', 'Nhớ ba điều. Một: chiêu trạng thái bật trước khi vào trận. Hai: chiêu đánh vòng dùng khi quái vây. Ba: chiêu cuối để dành cho con mạnh nhất.'],
        ['Võ Sư Họ Nguyễn', 'Lên cấp thì mở chiêu mới. Bật "Tự đánh" thì thân thể tự ra chiêu theo đúng thứ tự ấy.']],
      reward: { exp: 120, silver: 30 } },
    { id: 'q4', name: 'Sói về đồi', from: 'vosu', to: 'vosu', type: 'kill', mob: 'soi', n: 6, region: 'doi',
      goal: 'Đánh đuổi Sói Xám trên đồi tây bắc', intro: [['Võ Sư Họ Nguyễn', 'Đàn sói trên đồi tây bắc đêm nào cũng xuống bắt gà. Hạ sáu con, coi như bài thi đầu tiên của con.']],
      done: [['Võ Sư Họ Nguyễn', 'Ra đòn đã có lực. Già Làng có chuyện hệ trọng hơn muốn nhờ con đấy.']],
      reward: { exp: 420, silver: 80 } },
    { id: 'q5', name: 'Hổ dữ bên đầm sen', from: 'gialang', to: 'gialang', type: 'kill', mob: 'ho', n: 1, region: 'dam',
      goal: 'Hạ Mãnh Hổ quanh đầm sen phía tây nam',
      intro: [['Già Làng', 'Con Mãnh Hổ bên đầm sen không phải hổ thường. Có kẻ áo đen tới bờ đầm lúc nửa đêm, cho nó ăn rồi bỏ đi.'],
        ['Già Làng', 'Người ta đồn đó là người của Hắc Vân Hội. Chúng đang tìm thứ gì đó trong làng này.']],
      done: [['Già Làng', 'Trên cổ con hổ có vòng sắt khắc dấu mây đen khắc bằng sắt nung. Đúng là Hắc Vân Hội rồi.'], ['Già Làng', 'Chúng muốn chiếc trống. Ra sân làng với già.']],
      reward: { exp: 900, silver: 150 } },
    { id: 'q6', name: 'Mảnh trống đầu tiên', from: 'gialang', to: 'drum', type: 'touch',
      goal: 'Chạm vào trống đồng giữa sân làng',
      intro: [['Già Làng', 'Trống đồng này giữ hồn làng từ thuở các vua Hùng. Người đặt tay lên mặt trống đi.']],
      done: [['', 'Mặt trống bỗng rung lên. Giữa vành chim Lạc, một mảnh đồng sáng rực tách ra, bay vào tay người.'],
        ['Già Làng', 'Trống đã chọn người. Mảnh trống này sẽ đưa hồn người qua các đời, giữ cho Hắc Vân Hội không chạm được tới nó.'],
        ['Già Làng', 'Đi đi. Thành Cổ Loa đang chờ.']],
      reward: { exp: 500, silver: 200, item: 'Mảnh Trống Đồng I' } }
  ];

  // ---- lời thoại khi không có nhiệm vụ ----
  HK.NPC_TALK = {
    gialang: [['Già Làng', 'Cây đa này còn già hơn cả ông nội của già. Dưới gốc nó, làng họp bàn mọi việc lớn.']],
    banuoc: [['Bà Hàng Nước', 'Bát nước vối nóng đây con. Uống đi rồi hẵng ra đồng.'], ['Bà Hàng Nước', 'Chó hoang hay về ruộng phía bắc, sói thì trên đồi tây bắc. Đầm sen tây nam có hổ với lợn rừng, non tay thì đừng đi một mình.']],
    vosu: [['Võ Sư Họ Nguyễn', 'Đứng tấn cho vững rồi hẵng ra roi. Roi nhanh mà chân lỏng thì cũng như gió thổi qua.']],
    lactuong: [['Lạc Tướng', 'Trại này giữ cửa nam đất Phong Châu. Lính ta tập nỏ mỗi sớm, ngày mai còn ra sông tập bơi thuyền.'], ['Lạc Tướng', 'Lầu nỏ kia bắn xa trăm bước. Kẻ nào dám động đến trống đồng của làng, trước hết phải qua được mũi tên của Lạc tướng.']],
    onglai: [['Ông Lái Đò', 'Sông Cái mùa này nước đỏ phù sa, thuyền thúng chỉ chở được hai người thôi.'], ['Ông Lái Đò', 'Bên kia sông là đường lên Cổ Loa. Đợi khi nào già làng cho phép, ta chở cháu qua.']],
    drum: [['', 'Mặt trống đồng in hình ngôi sao mười bốn cánh, quanh là đàn chim Lạc đang bay.']],
    // ---- nhân vật quen thuộc trong văn hoá Việt ----
    cotam: [['Cô Tấm', 'Ngày nào em cũng ra giếng này, để dành cho bống một bát cơm. Gọi khẽ thôi là bống ngoi lên ngay.'], ['Cô Tấm', '"Bống bống bang bang, lên ăn cơm vàng cơm bạc nhà ta…" Người đừng kể với ai nhé, dì ghẻ mà biết thì bống của em khổ mất.'], ['Cô Tấm', 'Mẹ em dặn: ở hiền thì gặp lành. Em vẫn tin như thế.']],
    thaydo: [['Thầy Đồ', 'Mài mực cho đặc, giấy điều cho phẳng, nét chữ phải ngay như nết người.'], ['Thầy Đồ', 'Người muốn xin chữ gì? Chữ "Nhẫn" để giữ mình, chữ "Tâm" để soi lòng, hay chữ "Phúc" treo cho cả nhà?'], ['Thầy Đồ', 'Học trò trong làng dạo này chỉ mê múa roi. Văn võ phải song toàn mới thành hào kiệt.']],
    mucdong: [['Chú Mục Đồng', 'Trâu ơi ta bảo trâu này… Ấy, em thổi sáo cho trâu nghe đấy, trâu nghe sáo là ăn cỏ ngon lắm.'], ['Chú Mục Đồng', 'Ruộng bắc dạo này nhiều chó hoang lắm, anh đi qua thì cẩn thận kẻo chúng cắn gót.'], ['Chú Mục Đồng', 'Chiều nào em cũng thả diều ở bờ đê. Gió nồm lên là diều bay cao tít, sáo diều kêu vi vu.']],
    vuahung: [['Vua Hùng', 'Từ thuở cha Lạc Long Quân, mẹ Âu Cơ, trăm trứng nở trăm con, nước Văn Lang mới có ngày nay.'], ['Vua Hùng', 'Ta chia đất làm mười lăm bộ, dạy dân trồng lúa nước, đúc trống đồng. Giữ được hồn trống là giữ được nước.'], ['Vua Hùng', 'Người là khách từ đời sau tới? Vậy hãy nhớ: dù đi đâu, ngày giỗ Tổ mùng mười tháng ba cũng phải hướng về đây.']],
    mynuong: [['Công Chúa Mỵ Nương', 'Phụ vương ra lệnh: ai mang sính lễ tới trước sẽ được kết duyên với ta. Voi chín ngà, gà chín cựa, ngựa chín hồng mao…'], ['Công Chúa Mỵ Nương', 'Sơn Tinh dời non, Thủy Tinh dâng nước. Năm nào mùa mưa tới, dân làng lại đắp đê cao thêm một tầng.'], ['Công Chúa Mỵ Nương', 'Người thấy cây nêu trước đền không? Đó là dấu báo cho thần núi biết làng ta vẫn bình yên.']],
    lytruong: [['Lý Trưởng', 'Ta coi sổ đinh, sổ điền của cả làng. Ai vào làng cũng phải trình diện, kể cả khách từ đời sau như người!'], ['Lý Trưởng', 'Nhà cộng đồng này là nơi làng họp việc lớn, xử kiện, mở hội. Đêm rằm còn có hát đối ở sân trống.'], ['Lý Trưởng', 'Kho thóc ở sân phơi phía đông bắc là của chung. Năm nay được mùa, mong cáo với chuột đừng phá.']],
    haisen: [['Cô Hái Sen', 'Trong đầm gì đẹp bằng sen… Người nghe câu ấy chưa? Sen đầm này thơm tới tận bến đò.'], ['Cô Hái Sen', 'Em chèo thuyền thúng ra giữa đầm, hái hạt sen phơi khô, lá sen để gói cốm.'], ['Cô Hái Sen', 'Tối qua em thấy bóng hổ bên kia đầm. Người có đi thì đi đông người nhé.']],
    lacnu: [['Cô Gái Lạc Việt', 'Hội làng sắp mở! Chúng em tập múa quanh trống đồng, tay cầm lông chim, chân bước theo nhịp chày.'], ['Cô Gái Lạc Việt', 'Người nhìn hoa văn trên trống mà xem: người giã gạo, thuyền đua, chim Lạc bay. Đó là chuyện của làng em đấy.']],
    banhoa: [['Bà Bán Hoa', 'Hoa sen buổi sớm, hoa cúc buổi chiều, mua cho mẹ một bó đặt lên bàn thờ con ơi.'], ['Bà Bán Hoa', 'Ngày hội, trai làng mua hoa tặng người thương, gái làng ném còn ở sân trống. Vui lắm!']],
    tuongvoi: [['Nữ Tướng Cưỡi Voi', 'Voi trận phải luyện từ lúc còn nhỏ: nghe trống thì tiến, nghe chiêng thì lui.'], ['Nữ Tướng Cưỡi Voi', 'Đàn bà con gái đất này cũng cầm giáo giữ làng như ai. Người đừng xem thường.']],
    tuongngua: [['Lạc Tướng Cưỡi Ngựa', 'Ta đi tuần từ trại tới bến sông mỗi sớm. Đường này giặc cướp hay rình, người qua lại nên đi ban ngày.'], ['Lạc Tướng Cưỡi Ngựa', 'Ngựa tốt phải ăn cỏ non ven sông, tắm nước phù sa. Con này theo ta đã ba mùa lũ.']],
    quanho: [['Liền Chị Quan Họ', 'Người ơi người ở… À, ta tập câu hát giã bạn cho hội làng đấy. Người có muốn đối một câu không?'], ['Liền Chị Quan Họ', 'Hát quan họ phải có liền anh liền chị, có miếng trầu mời nhau. Trầu têm cánh phượng đây, người ăn lấy thảo.']],
    cuoi: [['Chú Cuội', 'Người có biết cây đa này biết bay không? Ta mà quên tưới nước giải là nó bay tuốt lên cung trăng!'], ['Chú Cuội', 'Hì hì, ta nói dối đấy. Cả làng gọi ta là Cuội nói dối… nhưng chuyện hổ bên đầm sen thì là thật đó nghe.']],
    thachsanh: [['Thạch Sanh', 'Ta sống ở gốc đa bìa rừng, ngày ngày kiếm củi đổi gạo. Lưỡi búa này là cha để lại.'], ['Thạch Sanh', 'Rừng tre phía nam có chằn tinh… à không, có lợn rừng với hổ. Người muốn vào thì nhớ mang thêm thuốc.'], ['Thạch Sanh', 'Ai làm điều ác rồi cũng gặp quả báo. Mẹ con Lý Thông đâu có thoát được.']]
  };
})(window.HK);
