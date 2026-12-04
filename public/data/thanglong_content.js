/* =====================================================================
   thanglong_content.js — NỘI DUNG CHƯƠNG 7: KINH THÀNH THĂNG LONG (nhà Lý, 1075–1077)
   Năm 1010 vua Lý dời đô từ Hoa Lư ra thành Đại La, đổi tên là Thăng Long. Năm 1075, được tin phương bắc sắp đánh sang,
   Lý Tướng Quân đem quân đánh trước để chặn thế giặc; năm 1077 lập phòng tuyến sông Như Nguyệt. Đêm đêm trong đền bên sông
   vang lên bài thơ "Nam quốc sơn hà" — được xem là bản tuyên ngôn độc lập đầu tiên. Giặc thua, phải rút về.
   Phản diện: Hắc Vân Hội (hư cấu) cài gián điệp trong kinh thành, lùng trang Thiên Thư chép bài thơ để đốt trước khi nó vang lên.
   Danh xưng (data/ten_nv.js): Lý Tướng Quân, vua Lý. Không gọi tên kẻ xâm lược — chỉ "giặc phương bắc", "giặc".
   Nối sau q65 (chương 6). q66: lên đường từ Hoa Lư.
   ===================================================================== */
(function (HK) {
  'use strict';
  const SV = t => ['Sử Việt', t];
  HK.MOBDEF = Object.assign(HK.MOBDEF || {}, {
    hvgiandiep: { name: 'Hắc Vân Gián Điệp', model: 'mob/ng_thichkhach@6a6878', sc: 60, hp: 2.2, atk: 1.85, reach: 140, speed: 0.12, rad: 38, aggro: 420 },
    hvdaotac: { name: 'Hắc Vân Đạo Tặc', model: 'mob/ng_daothu@7a6a5a', sc: 64, hp: 2.4, atk: 1.9, reach: 142, speed: 0.115, rad: 40, aggro: 400 },
    soiven: { name: 'Sói Rừng Ven Thành', model: 'mob/chohoang@8a8478', sc: 80, hp: 2.0, atk: 1.8, reach: 120, speed: 0.13, rad: 42, aggro: 380 },
    hvthichkhach2: { name: 'Hắc Vân Thích Khách', model: 'mob/ng_thichkhach@3a3a4a', sc: 60, hp: 2.2, atk: 2.0, reach: 145, speed: 0.13, rad: 38, aggro: 440 },
    ranhotay: { name: 'Rắn Nước Hồ Tây', model: 'mob/hmang@4a6a52', sc: 62, hp: 2.1, atk: 1.9, reach: 138, speed: 0.1, rad: 44, aggro: 340 },
    hvtienphong: { name: 'Hắc Vân Tiên Phong', model: 'mob/ng_tusi@6a5a68', sc: 66, hp: 2.6, atk: 2.0, reach: 145, speed: 0.115, rad: 42, aggro: 460 },
    hvthuanbinh: { name: 'Hắc Vân Thuẫn Binh', model: 'mob/ng_thuybinh@5a5a6a', sc: 66, hp: 3.0, atk: 1.85, reach: 140, speed: 0.1, rad: 44, aggro: 420 },
    hvdaoso: { name: 'Hắc Vân Đạo Sĩ', model: 'mob/tatien@706880', sc: 63, hp: 20, atk: 2.6, reach: 165, speed: 0.1, rad: 48, elite: true, aggro: 560, respawn: 45000,
      skill: { name: 'Hắc Hỏa Phần Thư', r: 360, warn: 1200, cd: 5400, k: 3.0, kind: 'demonfire', color: 0xb060ff, color2: 0x180830 } },
    hvdaituong: { name: 'Hắc Vân Đại Tướng', model: 'mob/ng_dodoc@2a2030', sc: 74, hp: 26, atk: 2.8, reach: 170, speed: 0.1, rad: 52, elite: true, aggro: 620, respawn: 50000,
      skill: { name: 'Vượt Sông Phá Trận', r: 380, warn: 1200, cd: 5200, k: 3.1, kind: 'water', color: 0x50a0ff, color2: 0x061830 } }
  });

  const q65 = HK.QUESTS.find(q => q.id === 'q65');
  if (q65) q65.after = ['Chương 6 đã xong', 'Chương 7: Kinh Thành Thăng Long đã mở — gặp Đinh Vương ở Sân Rồng.'];

  const Q7 = [
    { id: 'q66', map: 'hoalu', name: 'Rồng bay lên', from: 'dinhvuong2', to: 'dinhvuong2', type: 'travel', dest: 'thanglong', entry: 'cong',
      hint: 'Đinh Vương đứng ở Sân Rồng trong thành Hoa Lư.',
      ask: 'Theo mặt trống về phương bắc?', askSub: 'Thuyền ra sông Hoàng Long, ngược Sông Cái. Sương mù dày đặc, mặt trống rung lên; khi sương tan, trước mặt là một kinh thành tường vàng mái đỏ.',
      intro: [['Đinh Vương', 'Đêm qua mặt trống in hình một con rồng bay lên từ bến sông phía bắc.'],
        ['Đinh Vương', 'Đời sau sẽ dựng kinh đô lớn ở đó. Trang Thiên Thư thứ hai chắc đang chờ người.']],
      reward: { exp: 10000, silver: 800 } },
    { id: 'q67', map: 'thanglong', name: 'Trước Cửa Nam', from: 'linhcongtl', to: 'lytuong', type: 'talk',
      hint: 'Lính Canh Cửa Nam đứng ngay trước cầu qua hào.',
      goal: 'Qua Cửa Nam, theo đại lộ đèn lồng tới Ngọ Môn, gặp Lý Tướng Quân',
      intro: [['Lính Canh Cửa Nam', 'Khách lạ từ trong sương ra… lại mang trống đồng. Tướng quân dặn ai như thế thì đưa vào ngay.'],
        ['Lính Canh Cửa Nam', 'Đây là kinh thành Thăng Long. Đi thẳng đại lộ là tới Ngọ Môn.']],
      done: [['Lý Tướng Quân', 'Người mang trống đồng tới đúng lúc. Kinh thành đang có biến.'],
        SV('Năm 1010 vua Lý ban Chiếu dời đô, rời Hoa Lư chật hẹp ra thành Đại La, nơi "ở giữa trời đất, được thế rồng cuộn hổ ngồi". Tương truyền khi thuyền vua tới, có rồng vàng bay lên, nên đổi tên là Thăng Long.'),
        ['Lý Tướng Quân', 'Giặc phương bắc đang dồn quân, muốn đánh xuống nước ta.']],
      reward: { exp: 36000, silver: 1600 } },
    { id: 'q68', map: 'thanglong', name: 'Đánh trước để chặn giặc', from: 'lytuong', to: 'lytuong', type: 'talk',
      intro: [['Lý Tướng Quân', 'Ngồi yên đợi giặc đến không bằng đem quân ra trước chặn thế mạnh của chúng.']],
      done: [['Lý Tướng Quân', 'Năm ngoái ta đã đánh sang tận nơi giặc tích trữ lương thảo, phá tan rồi rút về.'],
        SV('Cuối năm 1075, Lý Tướng Quân đem quân thủy bộ đánh vào các nơi giặc tập trung quân lương ở Khâm Châu, Liêm Châu, Ung Châu, phá tan kho tàng rồi chủ động rút về, chuẩn bị phòng tuyến chống giặc.'),
        ['Lý Tướng Quân', 'Nhưng thám tử báo trong kinh có kẻ lạ hỏi dò về một trang sách cổ. Chúng lẩn trong chợ.']],
      reward: { exp: 30000, silver: 1300 } },
    { id: 'q69', map: 'thanglong', name: 'Gián điệp trong chợ', from: 'lytuong', to: 'lytuong', type: 'kill', mob: 'hvgiandiep', n: 1, region: 'chotl',
      goal: 'Tới Chợ Kinh Thành ở góc nam, bắt Hắc Vân Gián Điệp',
      intro: [['Lý Tướng Quân', 'Kẻ ấy giả làm người bán hàng ở chợ phía nam. Người bắt hắn cho ta.']],
      done: [['Lý Tướng Quân', 'Trên người hắn có mảnh giấy vẽ Chùa Một Cột, đánh dấu dưới chân cột đá.'],
        ['Lý Tướng Quân', 'Người qua Văn Miếu hỏi thầy đồ trước, thầy thông chữ cổ.']],
      reward: { exp: 42000, silver: 1800, item: 'Mảnh Giấy Mật' } },
    { id: 'q70', map: 'thanglong', name: 'Thầy đồ Quốc Tử Giám', from: 'lytuong', to: 'suquantl', type: 'talk', take: 'Mảnh Giấy Mật',
      goal: 'Tới Văn Miếu – Quốc Tử Giám ở góc bắc kinh thành, gặp Thầy Đồ',
      intro: [['Lý Tướng Quân', 'Văn Miếu ở góc bắc, sau Hoàng Thành.']],
      done: [['Thầy Đồ Quốc Tử Giám', 'Chữ này là mật hiệu. Chúng nghĩ trang Thiên Thư được giấu dưới chùa Một Cột.'],
        SV('Năm 1070 nhà Lý dựng Văn Miếu để thờ Khổng Tử và các bậc tiên hiền. Năm 1076 lập Quốc Tử Giám, trường đại học đầu tiên của nước ta, dạy con em quý tộc và người học giỏi.'),
        ['Thầy Đồ Quốc Tử Giám', 'Người tới chùa trước chúng thì hơn.']],
      reward: { exp: 32000, silver: 1400 } },
    { id: 'q71', map: 'thanglong', name: 'Đóa sen giữa hồ', from: 'suquantl', to: 'motcot', type: 'touch', glow: 'motcot',
      goal: 'Tới Chùa Một Cột ở góc tây kinh thành, xem dưới chân cột đá',
      intro: [['Thầy Đồ Quốc Tử Giám', 'Chùa Một Cột ở góc tây, giữa hồ sen.']],
      done: [['', 'Dưới chân cột đá chỉ còn một hộp gỗ rỗng, mùi khói còn vương.'],
        ['', 'Trong hộp có dòng chữ khắc: "Sách đã về tay sư Báo Thiên giữ."'],
        SV('Năm 1049 vua Lý cho dựng chùa Diên Hựu, tức chùa Một Cột: điện Phật đặt trên một cột đá giữa hồ, như đóa sen nở trên mặt nước.')],
      reward: { exp: 26000, silver: 1100 } },
    { id: 'q72', map: 'thanglong', name: 'Thích khách Hồ Tây', from: 'motcot', to: 'onglaihotay', type: 'kill', mob: 'hvthichkhach2', n: 8, region: 'hotay',
      goal: 'Ra Cửa Tây tới bờ Hồ Tây, hạ Hắc Vân Thích Khách, rồi gặp Ông Lái Đò',
      intro: [['', 'Có dấu chân lấm bùn từ chùa ra Cửa Tây, về phía Hồ Tây.']],
      done: [['Ông Lái Đò Hồ Tây', 'Đỡ quá! Bọn áo đen chiếm bờ hồ mấy hôm nay, chặn thuyền chở sách ra tháp.'],
        ['Ông Lái Đò Hồ Tây', 'Sư Báo Thiên vẫn giữ sách trong tháp. Khách về ngay kẻo muộn.']],
      reward: { exp: 46000, silver: 2000 } },
    { id: 'q73', map: 'thanglong', name: 'Tháp Báo Thiên', from: 'onglaihotay', to: 'sutrutri', type: 'talk',
      goal: 'Về kinh thành, tới Tháp Báo Thiên bên Hồ Lục Thủy, gặp Sư Trụ Trì',
      intro: [['Ông Lái Đò Hồ Tây', 'Tháp Báo Thiên ở góc đông kinh thành, cạnh Hồ Lục Thủy.']],
      done: [['Sư Trụ Trì Báo Thiên', 'Trang sách này chép một bài thơ chưa ai đọc. Thơ còn thì lòng người còn.'],
        SV('Tháp Báo Thiên dựng năm 1057, cao mười hai tầng, là một trong "An Nam tứ đại khí", bốn công trình lớn bằng đồng, đá nổi tiếng thời ấy, cùng chuông Quy Điền, tượng Phật chùa Quỳnh Lâm và vạc Phổ Minh.'),
        ['Sư Trụ Trì Báo Thiên', 'Đêm qua có kẻ trèo lên tháp. Hắn còn quanh đây.']],
      reward: { exp: 32000, silver: 1400 } },
    { id: 'q74', map: 'thanglong', name: 'Lửa đen dưới chân tháp', from: 'sutrutri', to: 'sutrutri', type: 'kill', mob: 'hvdaoso', n: 1, region: 'baothien',
      goal: 'Hạ Hắc Vân Đạo Sĩ dưới chân Tháp Báo Thiên',
      intro: [['Sư Trụ Trì Báo Thiên', 'Hắn tới rồi! Lửa đen của hắn đốt được cả giấy dó ngâm nước.'],
        ['Sư Trụ Trì Báo Thiên', 'Thấy vòng tím dưới chân thì tránh ngay.']],
      done: [['', 'Đạo Sĩ gục xuống. Trang sách trong tay sư vẫn nguyên, chữ sáng như lửa.'],
        ['Sư Trụ Trì Báo Thiên', 'Bài thơ này phải vang lên nơi trận tiền. Người mang tới Như Nguyệt cho tướng quân.']],
      banner: ['Trang Thiên Thư thứ hai', 'Đã giữ được trang sách đời Lý'],
      reward: { exp: 56000, silver: 2600, item: 'Trang Thiên Thư II' } },
    { id: 'q75', map: 'thanglong', name: 'Sang sông Như Nguyệt', from: 'sutrutri', to: 'lytuongnn', type: 'talk',
      goal: 'Ra Cửa Đông Bộ Đầu, đi Đò Ngang sang bờ bắc Sông Cái, gặp Lý Tướng Quân ở Phòng Tuyến Như Nguyệt',
      intro: [['Sư Trụ Trì Báo Thiên', 'Tướng quân đã ra phòng tuyến. Qua Cửa Đông Bộ Đầu là tới bến đò.']],
      done: [['Lý Tướng Quân', 'Người tới rồi! Giặc đóng bên kia sông Như Nguyệt, đêm nào cũng định vượt sông.'],
        SV('Đầu năm 1077, Lý Tướng Quân cho đắp lũy dọc bờ nam sông Như Nguyệt (sông Cầu), cắm rào tre nhiều tầng, lập phòng tuyến chặn đường giặc tiến về Thăng Long.')],
      reward: { exp: 34000, silver: 1500 } },
    { id: 'q76', map: 'thanglong', name: 'Giữ bãi sông', from: 'lytuongnn', to: 'lytuongnn', type: 'kill', mob: 'hvtienphong', n: 10, region: 'bainn',
      goal: 'Ra Bãi Như Nguyệt phía bắc phòng tuyến, hạ Hắc Vân Tiên Phong',
      intro: [['Lý Tướng Quân', 'Bọn Hắc Vân dẫn đường cho giặc, mở lối qua bãi sông.'],
        ['Lý Tướng Quân', 'Người hạ mười tên tiên phong của chúng.']],
      done: [['Lý Tướng Quân', 'Giặc rối rồi. Đêm nay ta cho đọc bài thơ trong đền bên sông.']],
      reward: { exp: 62000, silver: 2800 } },
    { id: 'q77', map: 'thanglong', name: 'Nam quốc sơn hà', from: 'lytuongnn', to: 'lytuongnn', type: 'kill', mob: 'hvdaituong', n: 1, region: 'bainn2',
      goal: 'Ra bến giặc vượt sông ở phía đông phòng tuyến, hạ Hắc Vân Đại Tướng',
      intro: [['', 'Nửa đêm, trong đền bên sông bỗng vang lên tiếng đọc thơ, rõ từng chữ:'],
        ['', 'Nam quốc sơn hà Nam đế cư / Tiệt nhiên định phận tại thiên thư.'],
        ['', 'Như hà nghịch lỗ lai xâm phạm / Nhữ đẳng hành khan thủ bại hư.'],
        ['Lý Tướng Quân', 'Sông núi nước Nam là của người Nam, sách trời đã định. Kẻ nào xâm phạm sẽ chuốc lấy thất bại!'],
        ['Lý Tướng Quân', 'Hắc Vân Đại Tướng đang dẫn giặc vượt sông ở bến phía đông. Người chặn hắn!']],
      done: [['', 'Đại Tướng ngã xuống bãi sông. Bên kia bờ, quân giặc nghe thơ, hoảng loạn rút lui.'],
        SV('Bài thơ "Nam quốc sơn hà" tương truyền vang lên trong đền thờ thần bên sông Như Nguyệt. Bài thơ khẳng định chủ quyền và ý chí bảo vệ độc lập, được nhiều nhà nghiên cứu coi là bản tuyên ngôn độc lập đầu tiên của nước ta.')],
      reward: { exp: 80000, silver: 3800 } },
    { id: 'q78', map: 'thanglong', name: 'Sông núi nước Nam', from: 'lytuongnn', to: 'dentruong', type: 'touch', glow: 'dentruong',
      goal: 'Vào Đền Hai Vị Thần bên sông, đặt trang Thiên Thư lên án thờ',
      intro: [['Lý Tướng Quân', 'Giặc đã xin giảng hòa, rút quân về. Người đặt trang sách vào đền, để bài thơ ở lại với non sông.']],
      done: [['', 'Trang Thiên Thư sáng lên trên án thờ, rồi nhập vào mặt trống đồng.'],
        ['', 'Trên mặt trống, hai trang sách đã sáng. Những trang còn lại vẫn trôi dạt ở các đời sau.'],
        SV('Cuối năm 1077, giặc thua to ở sông Như Nguyệt, phải chấp nhận giảng hòa và rút quân. Cuộc kháng chiến bảo vệ vững chắc nền độc lập của Đại Việt.'),
        ['Lý Tướng Quân', 'Người là khách của nhiều đời. Kinh thành này luôn mở cửa đón người.']],
      banner: ['Chương 7 hoàn thành', 'Sông núi nước Nam · Trang Thiên Thư II đã về mặt trống'],
      after: ['Chương 7 đã xong', 'Kinh Thành Thăng Long đã khai mở. Các chương sau sẽ mở tiếp — trong lúc chờ, hãy thử Hội Võ Đông Đoài, Vượt Ải và Khoa thi.'],
      reward: { exp: 60000, silver: 5000, item: 'Trống Đồng Thiên Thư' } }
  ];
  { const i = HK.QUESTS.findIndex(q => q.id === 'q65'); if (i >= 0 && !HK.QUESTS.some(q => q.id === 'q66')) HK.QUESTS.splice(i + 1, 0, ...Q7); }

  Object.assign(HK.NPC_TALK, {
    linhcongtl: [['Lính Canh Cửa Nam', 'Qua cầu thì đi chậm, ngựa xe phải xuống.']],
    lytuong: [['Lý Tướng Quân', 'Giữ nước thì phải lo trước khi giặc tới.']],
    lytuongnn: [['Lý Tướng Quân', 'Rào tre ba lớp, bờ sông là thành.']],
    suquantl: [['Thầy Đồ Quốc Tử Giám', 'Học trò ở đây thi đỗ thì làm quan giúp nước.']],
    sutrutri: [['Sư Trụ Trì Báo Thiên', 'Đỉnh tháp có chuông nhỏ, gió thổi là vang khắp phường.']],
    dotlve: [['Đò Về Kinh Thành', 'Muốn về bờ nam thì bảo tôi một tiếng.']],
    thuyenvehl: [['Thuyền Về Hoa Lư', 'Đất cũ Hoa Lư vẫn còn đó.']],
    nghenhanroi: [['Nghệ Nhân Múa Rối', 'Rối nước diễn trên ao làng, trẻ già đều xem.']],
    thoducdong: [['Thợ Đúc Đồng', 'Đúc chuông lớn phải đổ đồng một lần, không được ngừng.']],
    cobanhoa: [['Cô Bán Hoa', 'Hoa làng em sáng nào cũng gánh vào kinh.']],
    onglaihotay: [['Ông Lái Đò Hồ Tây', 'Hồ Tây rộng lắm, chiều nào cũng có sương.']],
    linhtuan: [['Lính Tuần Đồn Lý', 'Đồn này canh đường vào kinh từ phía đông.']],
    bahangtl: [['Bà Hàng Bún', 'Bún nóng đây, ăn cho ấm bụng rồi hẵng đi.']],
    hoctrotl: [['Học Trò Quốc Tử Giám', 'Thầy bảo học chữ là để hiểu người, hiểu nước.']],
    quanvantl: [['Quan Văn Trực Điện', 'Sân Rồng chỉ quan triều mới được đứng chầu.']],
    dotl: [['Đò Ngang Sông Cái', 'Sang bờ bắc phải có lệnh của tướng quân.']],
    motcot: [['', 'Điện Phật nhỏ đặt trên một cột đá giữa hồ sen.']],
    dentruong: [['', 'Đền thờ hai vị thần bên sông, khói hương nghi ngút.']],
    khuevan: [['', 'Gác Khuê Văn, nơi các sĩ tử bình văn.']],
    chuongbt: [['', 'Chuông đồng lớn, đánh lên vang qua mặt hồ.']],
    thuyentl: [['Thuyền Lên Thăng Long', 'Muốn lên kinh thành thì sương sẽ dẫn đường.']]
  });

  // ---- nhiệm vụ phụ chương 7 ----
  const P = (HK.TL && HK.TL.S) || {};
  if (HK.SQ && HK.TL) HK.SQ.def([
    { id: 'sq_tl_roi', map: 'thanglong', name: 'Con rối thất lạc', giver: 'nghenhanroi', need: { mainId: 'q67' },
      offer: [['Nghệ Nhân Múa Rối', 'Gió đêm qua thổi tung đồ nghề, năm con rối gỗ rơi khắp phố.'], ['Nghệ Nhân Múa Rối', 'Người nhặt giúp tôi, tối nay còn diễn.']],
      remind: [['Nghệ Nhân Múa Rối', 'Rối rơi quanh phố phường và chợ phía nam.']],
      steps: [{ type: 'gather', item: 'Con rối gỗ', label: 'Con rối', n: 5, spots: P.roi || [], spr: 'bu_nhin', color: 0xffd080, goal: 'Nhặt rối gỗ quanh phố phường' }],
      done: [['Nghệ Nhân Múa Rối', 'Đủ cả Chú Tễu rồi! Cái quạt giấy này người cầm chơi.']],
      reward: { exp: 34000, silver: 1500, gear: { slot: 'phu', q: 3, n: 'Quạt Giấy Kinh Kỳ' } } },
    { id: 'sq_tl_sach', map: 'thanglong', name: 'Sách vở Quốc Tử Giám', giver: 'hoctrotl', need: { mainId: 'q70' },
      offer: [['Học Trò Quốc Tử Giám', 'Bọn trộm lục giảng đường, sách vở vứt khắp sân Văn Miếu.'], ['Học Trò Quốc Tử Giám', 'Người nhặt giúp em sáu quyển nhé.']],
      remind: [['Học Trò Quốc Tử Giám', 'Sách rơi quanh sân Văn Miếu và Khuê Văn Các.']],
      steps: [{ type: 'gather', item: 'Quyển sách cũ', label: 'Sách cũ', n: 6, spots: P.sach || [], spr: 'ban_do', color: 0xfff0c0, goal: 'Nhặt sách quanh Văn Miếu' }],
      done: [['Học Trò Quốc Tử Giám', 'Đủ cả rồi! Cây bút lông này em tặng người.']],
      reward: { exp: 36000, silver: 1600, gear: { slot: 'an', q: 3, n: 'Bút Lông Quốc Tử Giám' } } },
    { id: 'sq_tl_hoa', map: 'thanglong', name: 'Hoa vào kinh', giver: 'cobanhoa', need: { mainId: 'q67' },
      offer: [['Cô Bán Hoa', 'Hoa làng em sắp tàn mà chưa cắt xong. Người cắt giúp em năm bó nhé.']],
      remind: [['Cô Bán Hoa', 'Vườn hoa quanh làng ngoài Cửa Nam.']],
      steps: [{ type: 'gather', item: 'Bó hoa', label: 'Vườn hoa', n: 5, spots: P.hoa || [], spr: 'hoahong', color: 0xff9ab0, fx: 'leaves', goal: 'Cắt hoa ở làng ngoài Cửa Nam' }],
      done: [['Cô Bán Hoa', 'Hoa tươi quá! Chiếc khăn thêu này người giữ lấy.']],
      reward: { exp: 30000, silver: 1300, gear: { slot: 'choang', q: 2, n: 'Khăn Thêu Làng Hoa' } } },
    { id: 'sq_tl_dao', map: 'thanglong', name: 'Đạo tặc ven thành', giver: 'linhtuan', need: { mainId: 'q68', lv: 57 },
      early: [['Lính Tuần Đồn Lý', 'Bọn đạo tặc đông lắm. Lên cấp 57 rồi giúp tôi.']],
      offer: [['Lính Tuần Đồn Lý', 'Đạo tặc Hắc Vân chặn đường cướp hàng vào kinh.'], ['Lính Tuần Đồn Lý', 'Người vào Rừng Ven Thành phía tây bắc hạ tám tên.']],
      remind: [['Lính Tuần Đồn Lý', 'Rừng Ven Thành ở ngoài Cửa Tây, phía bắc.']],
      steps: [{ type: 'kill', mob: 'hvdaotac', n: 8, region: 'rungven', goal: 'Hạ Hắc Vân Đạo Tặc ở Rừng Ven Thành' }],
      done: [['Lính Tuần Đồn Lý', 'Đường vào kinh yên rồi. Đôi giày lính này người đi cho chắc chân.']],
      reward: { exp: 44000, silver: 1900, gear: { slot: 'giay', q: 3, n: 'Giày Lính Đồn Lý' } } },
    { id: 'sq_tl_ran', map: 'thanglong', name: 'Rắn nước Hồ Tây', giver: 'onglaihotay', need: { mainId: 'q72', lv: 59 },
      early: [['Ông Lái Đò Hồ Tây', 'Rắn hồ độc lắm. Lên cấp 59 rồi lão nhờ.']],
      offer: [['Ông Lái Đò Hồ Tây', 'Rắn nước bò lên bờ cắn người đi chợ sớm.'], ['Ông Lái Đò Hồ Tây', 'Người đuổi giúp lão sáu con.']],
      remind: [['Ông Lái Đò Hồ Tây', 'Rắn nằm phục ở bờ nam Hồ Tây.']],
      steps: [{ type: 'kill', mob: 'ranhotay', n: 6, region: 'hotay', goal: 'Đuổi Rắn Nước Hồ Tây' }],
      done: [['Ông Lái Đò Hồ Tây', 'Đi chợ sớm yên rồi. Chiếc nhẫn bạc này lão nhặt dưới hồ, người đeo đi.']],
      reward: { exp: 48000, silver: 2100, gear: { slot: 'nhan', q: 3, n: 'Nhẫn Bạc Hồ Tây' } } }
  ]);

  // ---- đò ngang Sông Cái (cùng cách với đò Bạch Đằng) ----
  const passed = id => { const G = HK.game, S = G && G.dbg ? G.dbg.save() : null; if (!S || !S.q) return false; const i = HK.QUESTS.findIndex(q => q.id === id); return i >= 0 && i < S.q.i; };
  const atQ = id => { const G = HK.game, S = G && G.dbg ? G.dbg.save() : null; if (!S || !S.q) return false; return HK.QUESTS[S.q.i] && HK.QUESTS[S.q.i].id === id; };
  function ferry(to, line) {
    const api = HK.SQ.api, G = HK.game, h = (G && G.hero) || (api && api.hero); if (!h) return;
    const f = document.getElementById('fade'); if (f) f.style.opacity = 1;
    setTimeout(() => { h.x = to.x; h.z = to.z; if (HK.world && HK.world.unstick) HK.world.unstick(h); if (G) { G.moveTo = null; G.path = []; G.target = null; } if (HK.cam) { HK.cam.tx = h.x; HK.cam.tz = h.z; } if (f) f.style.opacity = 0; api.HUD.log(line, 'dim'); }, 650);
  }
  if (HK.SQ) {
    const i0 = HK.SQ.interact, m0 = HK.SQ.mark;
    HK.SQ.interact = n => {
      const api = HK.SQ.api, WD = HK.world;
      if (n && HK.TL && (n.id === 'dotl' || n.id === 'dotlve') && WD && WD.entries) {
        if (n.id === 'dotlve') { api.HUD.dialog([['Đò Về Kinh Thành', 'Về bờ nam à? Ngồi vững nhé.']], () => api.HUD.ask('Về bến Đông Bộ Đầu?', 'Đò ngang chở bạn qua Sông Cái về bờ nam.', 'Lên đò', 'Ở lại', ok => { if (ok) ferry(WD.entries.ben, 'Đò cập bến Đông Bộ Đầu.'); })); return true; }
        if (!passed('q74') && !atQ('q75')) { api.HUD.dialog(HK.NPC_TALK.dotl); return true; }
        api.HUD.dialog([['Đò Ngang Sông Cái', 'Có lệnh tướng quân rồi. Lên đò, sang bờ bắc!']], () => api.HUD.ask('Sang bờ bắc, tới Phòng Tuyến Như Nguyệt?', 'Đò ngang vượt Sông Cái đỏ nặng phù sa, cập bến dưới phòng tuyến.', 'Lên đò', 'Để sau', ok => { if (ok) ferry(WD.entries.nhunguyet, 'Đò cập bờ bắc, dưới Phòng Tuyến Như Nguyệt.'); }));
        return true;
      }
      return i0(n);
    };
    HK.SQ.mark = n => (n && n.id === 'dotlve') ? '' : (n && n.id === 'dotl' && atQ('q75')) ? '!' : m0(n);
  }

  // ---- Sổ Sử Việt: trang chương 7 ----
  if (HK.SUVIET && HK.SUVIET.add) HK.SUVIET.add([
    { id: 'tl_doido', ch: 7, q: 'q67', img: 'cong_lang', title: 'Chiếu dời đô', era: 'Lịch sử',
      story: ['Năm 1010, vua Lý thấy Hoa Lư chật hẹp, khó mở mang, bèn ban Chiếu dời đô ra thành Đại La.',
        'Chiếu viết: Đại La ở giữa trời đất, được thế rồng cuộn hổ ngồi, đúng ngôi nam bắc đông tây, tiện hướng nhìn sông dựa núi.',
        'Mùa thu năm ấy, thuyền vua tới dưới thành, tương truyền có rồng vàng hiện lên, nên đổi tên thành là Thăng Long, nghĩa là rồng bay lên.'],
      fact: 'Năm 2010, Thủ đô Hà Nội kỷ niệm 1000 năm Thăng Long – Hà Nội.', place: 'Hoàng thành Thăng Long (Ba Đình, Hà Nội), di sản thế giới UNESCO (2010).' },
    { id: 'tl_vanmieu', ch: 7, q: 'q70', img: 'nha_bia', title: 'Văn Miếu – Quốc Tử Giám', era: 'Văn hóa',
      story: ['Năm 1070, nhà Lý dựng Văn Miếu ở phía nam kinh thành để thờ Khổng Tử và các bậc hiền triết.',
        'Năm 1076, nhà Lý lập Quốc Tử Giám bên cạnh Văn Miếu, là trường đại học đầu tiên của nước ta.',
        'Năm 1075, khoa thi đầu tiên được mở để chọn người tài ra giúp nước.'],
      fact: 'Ở Văn Miếu còn 82 tấm bia đá khắc tên tiến sĩ các khoa thi thời Lê – Mạc, được UNESCO ghi danh là Di sản tư liệu thế giới.', place: 'Văn Miếu – Quốc Tử Giám (Đống Đa, Hà Nội).' },
    { id: 'tl_motcot', ch: 7, q: 'q71', img: 'thuy_dinh', title: 'Chùa Một Cột', era: 'Văn hóa',
      story: ['Năm 1049, vua Lý cho dựng chùa Diên Hựu. Tương truyền vua nằm mộng thấy Phật Bà ngồi trên tòa sen, dắt vua lên đài.',
        'Ngôi chùa có điện Phật đặt trên một cột đá giữa hồ vuông, trông như một đóa sen mọc lên khỏi mặt nước.',
        'Chùa nhiều lần được tu bổ qua các đời và trở thành một biểu tượng của Hà Nội.'],
      fact: 'Chùa Một Cột ngày nay được dựng lại năm 1955 theo kiến trúc cũ.', place: 'Chùa Một Cột (Ba Đình, Hà Nội).' },
    { id: 'tl_baothien', ch: 7, q: 'q73', img: 'den_trong', title: 'Tháp Báo Thiên', era: 'Văn hóa',
      story: ['Năm 1057, vua Lý cho dựng tháp Báo Thiên cao mười hai tầng ở phía đông kinh thành.',
        'Tháp là một trong An Nam tứ đại khí, bốn công trình lớn nổi tiếng của nước ta thời Lý – Trần.',
        'Tháp đổ nát qua nhiều thế kỷ; đến thời Pháp thuộc, nền chùa Báo Thiên bị phá để dựng nhà thờ lớn.'],
      fact: 'An Nam tứ đại khí gồm: tháp Báo Thiên, chuông Quy Điền, tượng Phật chùa Quỳnh Lâm và vạc Phổ Minh.', place: 'Khu vực phố Nhà Chung (Hoàn Kiếm, Hà Nội).' },
    { id: 'tl_nhunguyet', ch: 7, q: 'q77', img: 'san_trong', title: 'Phòng tuyến sông Như Nguyệt', era: 'Lịch sử',
      story: ['Cuối năm 1075, để chặn trước thế giặc, Lý Tướng Quân đem quân đánh vào các căn cứ tập trung quân lương của giặc ở bên kia biên giới, rồi rút về.',
        'Năm 1077, giặc kéo sang. Quân ta đắp lũy, cắm rào dọc bờ nam sông Như Nguyệt, chặn giặc suốt nhiều tháng.',
        'Bài thơ "Nam quốc sơn hà" vang lên làm quân ta thêm hăng hái. Giặc thua to, phải giảng hòa và rút quân.'],
      fact: 'Sông Như Nguyệt nay là đoạn sông Cầu chảy qua Bắc Ninh. Đền thờ Trương Hống, Trương Hát bên sông gắn với truyền thuyết bài thơ.',
      place: 'Di tích phòng tuyến sông Như Nguyệt (Yên Phong, Bắc Ninh).' }
  ]);

  const BANK_ADD = [
    ['tl_doido', 1, 'Năm 1010, vua Lý dời đô từ đâu ra Đại La?', 'Hoa Lư', 'Cổ Loa', 'Mê Linh', 'Phong Châu'],
    ['tl_doido', 2, 'Tên Thăng Long có nghĩa là gì?', 'Rồng bay lên', 'Thành vững chắc', 'Sông lớn', 'Núi cao'],
    ['tl_doido', 3, 'Hoàng thành Thăng Long được UNESCO công nhận năm nào?', '2010', '1999', '2014', '1993'],
    ['tl_vanmieu', 1, 'Văn Miếu được dựng năm nào?', '1070', '1010', '1049', '1076'],
    ['tl_vanmieu', 2, 'Quốc Tử Giám lập năm 1076 là gì?', 'Trường đại học đầu tiên', 'Kho lương', 'Chùa lớn', 'Doanh trại'],
    ['tl_vanmieu', 3, 'Ở Văn Miếu còn bao nhiêu bia tiến sĩ?', '82', '12', '100', '50'],
    ['tl_motcot', 1, 'Chùa Một Cột được dựng năm nào?', '1049', '1070', '1010', '1057'],
    ['tl_motcot', 2, 'Tên chữ của chùa Một Cột là gì?', 'Diên Hựu', 'Báo Thiên', 'Trấn Quốc', 'Quán Sứ'],
    ['tl_motcot', 3, 'Chùa Một Cột được ví như gì?', 'Đóa sen mọc trên mặt nước', 'Con rồng bay', 'Chiếc thuyền', 'Ngọn núi'],
    ['tl_baothien', 1, 'Tháp Báo Thiên cao bao nhiêu tầng?', 'Mười hai tầng', 'Năm tầng', 'Bảy tầng', 'Ba tầng'],
    ['tl_baothien', 2, 'Tháp Báo Thiên thuộc nhóm công trình nào?', 'An Nam tứ đại khí', 'Tứ bất tử', 'Thập bát La Hán', 'Ngũ hành sơn'],
    ['tl_baothien', 3, 'Công trình nào KHÔNG thuộc An Nam tứ đại khí?', 'Chùa Một Cột', 'Chuông Quy Điền', 'Vạc Phổ Minh', 'Tháp Báo Thiên'],
    ['tl_nhunguyet', 1, 'Phòng tuyến chống giặc năm 1077 lập trên sông nào?', 'Như Nguyệt', 'Bạch Đằng', 'Hoàng Long', 'Tô Lịch'],
    ['tl_nhunguyet', 2, 'Bài thơ nào được coi là bản tuyên ngôn độc lập đầu tiên?', 'Nam quốc sơn hà', 'Hịch tướng sĩ', 'Bình Ngô đại cáo', 'Chiếu dời đô'],
    ['tl_nhunguyet', 3, 'Sông Như Nguyệt nay là đoạn của sông nào?', 'Sông Cầu', 'Sông Đà', 'Sông Mã', 'Sông Lô']
  ];
  const addBank = () => { try { if (HK.THI && Array.isArray(HK.THI.bank) && !HK.THI.bank.some(r => r[0] === 'tl_doido')) HK.THI.bank.push(...BANK_ADD); } catch (e) { console.warn('thanglong: ngân hàng đề', e); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addBank); else setTimeout(addBank, 0);

  // ---- Hoa Lư: thêm thuyền lên Thăng Long (mở sau q66), đứng ở Bến Hoàng Long ----
  const HLM = HK.MAPS && HK.MAPS.hoalu;
  if (HLM && !HLM._tlBoat) {
    HLM._tlBoat = true; const b0 = HLM.build;
    HLM.build = async function (WD) {
      const r = await b0.apply(this, arguments);
      try {
        const L = (WD.npcs || []).find(n => n.id === 'thuyenvebd');
        if (L) {
          let x = L.x + 320, z = L.z + 120;
          for (let t = 0; t < 30 && WD.blocked(x, z); t++) { const a = t * 2.4, d = 60 + t * 25; x = L.x + 320 + Math.cos(a) * d; z = L.z + 120 + Math.sin(a) * d; }
          WD.npcs.push({ id: 'thuyentl', name: 'Thuyền Lên Thăng Long', x, z, face: -0.6, body: 'glb/onglai~h120',
            travel: { map: 'thanglong', entry: 'cong', need: 'q66', ask: 'Ngược Sông Cái lên Kinh Thành Thăng Long?', sub: 'Thuyền ra sông Hoàng Long rồi ngược Sông Cái. Sương mù dày đặc; khi sương tan, đã tới trước Cửa Nam kinh thành.', yes: 'Lên thuyền',
              lines: [['Thuyền Lên Thăng Long', 'Muốn lên kinh thành thì sương sẽ dẫn đường.']] } });
        }
      } catch (e) { console.warn('thanglong: thuyền Hoa Lư', e); }
      return r;
    };
  }
})(window.HK);
