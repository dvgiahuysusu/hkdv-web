/* =====================================================================
   su_viet.js — CHUỖI NHIỆM VỤ CHÍNH MỞ RỘNG: LỊCH SỬ, HUYỀN SỬ, CỔ TÍCH
   Chèn thêm nhiệm vụ vào giữa chuỗi chính (theo mã nhiệm vụ, không sửa tệp nội dung gốc):
     Chương 1 (Văn Lang): Con Rồng cháu Tiên · Sơn Tinh – Thủy Tinh · Bánh chưng bánh giầy · Giỗ Tổ ·
                          Thánh Gióng · Tre đằng ngà · roi tre giữ làng; thêm chuyện Chử Đồng Tử lúc qua sông
     Chương 2 (Cổ Loa)  : Kho tên đồng Cầu Vực · Thục Phán dựng nước Âu Lạc · Rùa Vàng giúp xây thành
   Mỗi đoạn truyện có một dòng "Sử Việt": điều có thật (di tích, lễ hội, di sản, khảo cổ) để người chơi nhớ.
   Phản diện vẫn là Hắc Vân Hội (hư cấu); không gọi tên kẻ xâm lược.
   Lưu tiến độ theo MÃ nhiệm vụ (S.q.id / S.q.last, S.qv = 2): bản lưu cũ (chỉ số theo chuỗi q1…q23) tự đổi sang chuỗi mới,
   chèn thêm nhiệm vụ về sau không làm lệch bản lưu. need.main của nhiệm vụ phụ (tính theo chuỗi cũ) tự đổi theo;
   nhiệm vụ phụ mới nên ghi need.mainId: 'qX' (mở khi đã xong qX).
   ===================================================================== */
(function (HK) {
  'use strict';
  const L = HK.QUESTS; if (!L) return;
  // chuỗi cũ (bản 66 trở về trước): chỉ số trong bản lưu cũ là vị trí trong danh sách này
  const V1 = ['q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'q7', 'q8', 'q9', 'q10', 'q11', 'q12', 'q13', 'q14', 'q15', 'q16', 'q17', 'q18', 'q19', 'q20', 'q21', 'q22', 'q23'];
  const idx = id => L.findIndex(q => q.id === id), Q = id => L[idx(id)];
  const SV = t => ['Sử Việt', t];
  // chèn sau nhiệm vụ có mã `after`; không thấy mốc thì bỏ qua (tệp gốc đổi mã)
  const ins = (after, list) => { const i = idx(after); if (i < 0 || list.some(q => idx(q.id) >= 0)) return; L.splice(i + 1, 0, ...list); };
  // sửa lời của nhiệm vụ gốc cho mạch truyện liền (chỉ sửa khi lời gốc còn như cũ)
  const reword = (id, key, n, match, line) => { const q = Q(id); if (q && q[key] && q[key][n] && q[key][n][1].indexOf(match) >= 0) q[key][n] = line; };
  const insLine = (id, key, at, lines) => { const q = Q(id); if (q && q[key] && !q[key].some(l => l[1] === lines[0][1])) q[key].splice(at < 0 ? q[key].length + at + 1 : at, 0, ...lines); };

  // ======================= CHƯƠNG 1: ĐẤT TỔ VĂN LANG =======================
  ins('q4', [
    { id: 'v1', name: 'Con Rồng cháu Tiên', from: 'gialang', to: 'vuahung', type: 'talk',
      goal: 'Lên Gò Đền phía tây, yết kiến Vua Hùng',
      intro: [['Già Làng', 'Người hạ được đàn sói thì già tin người rồi. Nhưng muốn giữ làng, trước hết phải biết làng mình từ đâu mà có.'],
        ['Già Làng', 'Bọn áo đen nhắm vào trống đồng, mà trống đồng là hồn của đất Tổ. Người lên Gò Đền phía tây, thắp một nén hương cho các vua Hùng. Vua đang ở đền, người cứ vào yết kiến.']],
      done: [['Vua Hùng', 'Khách từ đời sau tới thắp hương cho Tổ ư? Ngồi xuống đây, ta kể người nghe chuyện ngày xưa.'],
        ['Vua Hùng', 'Thuở ấy, Lạc Long Quân giống Rồng, sống dưới nước sâu, gặp nàng Âu Cơ giống Tiên ở chốn non cao. Hai người nên duyên vợ chồng. Âu Cơ sinh ra một bọc trăm trứng, nở thành trăm người con trai.'],
        ['Vua Hùng', 'Rồng quen ở nước, Tiên quen ở non, khó ở cùng nhau lâu. Cha đưa năm mươi con xuống biển, mẹ đưa năm mươi con lên núi, chia nhau trông coi các phương. Có việc thì báo cho nhau, không được bỏ nhau.'],
        ['Vua Hùng', 'Người con trưởng theo mẹ về đất Phong Châu, được tôn làm vua, lấy hiệu Hùng Vương, đặt tên nước là Văn Lang. Ngôi vua cha truyền con nối từ đó.'],
        SV('Người Việt tự nhận là "con Rồng cháu Tiên". Hai tiếng "đồng bào" nghĩa là cùng một bọc. Đất Phong Châu nay thuộc tỉnh Phú Thọ, nơi có Đền Hùng trên núi Nghĩa Lĩnh.'),
        ['Vua Hùng', 'Con gái ta là Mỵ Nương đang lo việc đê điều. Người qua bên ấy giúp nó một tay.']],
      reward: { exp: 220, silver: 30 } },
    { id: 'v2', name: 'Sơn Tinh, Thủy Tinh', from: 'mynuong', to: 'mynuong', type: 'kill', mob: 'hvdo', n: 6, region: 'mq_bode',
      spawn: { id: 'mq_bode', name: 'Bờ Đê Sông Cái', count: 6, lv: [5, 7] },
      goal: 'Đuổi bọn áo đen đào đê ở bờ sông Cái, phía đông bắc làng',
      intro: [['Công Chúa Mỵ Nương', 'Người có biết vì sao năm nào dân làng cũng đắp đê không? Ngày phụ vương kén rể cho ta, có hai chàng trai cùng tới cầu hôn.'],
        ['Công Chúa Mỵ Nương', 'Một là Sơn Tinh, chúa vùng non cao, vẫy tay về phía đông thì nổi cồn bãi, vẫy tay về phía tây thì mọc núi đồi. Một là Thủy Tinh, chúa vùng nước thẳm, gọi gió gió đến, hô mưa mưa về.'],
        ['Công Chúa Mỵ Nương', 'Phụ vương ra sính lễ: một trăm ván cơm nếp, một trăm nệp bánh chưng, voi chín ngà, gà chín cựa, ngựa chín hồng mao. Sơn Tinh mang lễ tới trước, rước ta về núi. Thủy Tinh tới sau, nổi giận dâng nước đánh theo.'],
        ['Công Chúa Mỵ Nương', 'Nước dâng cao bao nhiêu, núi dâng cao bấy nhiêu. Thủy Tinh thua phải rút, nhưng năm nào cũng dâng nước báo thù. Vì thế dân ta năm nào cũng đắp đê giữ ruộng.'],
        ['Công Chúa Mỵ Nương', 'Lính tuần vừa báo: có kẻ áo đen đào bờ đê sông Cái phía đông bắc, định chờ nước lên cho tràn vào ruộng làng. Người tới đó đuổi chúng đi.']],
      done: [['Công Chúa Mỵ Nương', 'Bờ đê giữ được rồi. Bọn chúng phá đê là muốn làng rối loạn, để dễ ra tay với trống đồng.'],
        SV('Truyền thuyết Sơn Tinh – Thủy Tinh kể lại cuộc sống của người Việt cổ bên sông Hồng: mùa mưa lũ, cả làng cùng nhau đắp đê giữ ruộng. Hệ thống đê sông Hồng được bồi đắp qua nghìn năm, tới nay vẫn che chở đồng bằng Bắc Bộ.'),
        ['Công Chúa Mỵ Nương', 'Sơn Tinh nay được thờ là Đức Thánh Tản Viên ở núi Ba Vì. Người nhìn về phía tây, mây trắng phủ đỉnh núi, đó là nơi ngài ở.']],
      reward: { exp: 700, silver: 90 } },
    { id: 'v3', name: 'Bánh chưng, bánh giầy', from: 'mynuong', to: 'banuoc', type: 'talk',
      goal: 'Xuống chợ làng phía đông, gặp Bà Hàng Nước',
      intro: [['Công Chúa Mỵ Nương', 'Sắp tới ngày giỗ Tổ. Lễ vật dâng Tổ phải có bánh chưng, bánh giầy, người có biết vì sao không?'],
        ['Công Chúa Mỵ Nương', 'Đời vua Hùng thứ sáu, vua muốn truyền ngôi, bảo các con: ai tìm được lễ vật hợp ý ta để dâng Tổ thì sẽ được nối ngôi. Các lang đua nhau tìm của ngon vật lạ trên rừng dưới biển.'],
        ['Công Chúa Mỵ Nương', 'Người con thứ mười tám là Lang Liêu, mẹ mất sớm, nhà nghèo, chỉ có lúa gạo. Thần báo mộng rằng: trong trời đất không gì quý bằng hạt gạo. Chàng lấy gạo nếp gói bánh vuông tượng Đất, đồ xôi giã nhuyễn nặn bánh tròn tượng Trời.'],
        ['Công Chúa Mỵ Nương', 'Vua cha nếm bánh, hiểu lòng con, truyền ngôi cho Lang Liêu. Bà Hàng Nước ở chợ làng gói bánh khéo nhất, người tới xin bà một cặp bánh dâng Tổ.']],
      done: [['Bà Hàng Nước', 'Bánh dâng Tổ hả con? Gạo nếp ngâm qua đêm, đỗ xanh đãi sạch vỏ, thịt ba chỉ ướp muối tiêu, lá dong rửa sạch lau khô.'],
        ['Bà Hàng Nước', 'Gói cho vuông, buộc lạt giang, rồi luộc suốt đêm, cả nhà ngồi canh nồi bánh. Bánh giầy thì đồ xôi, giã trong cối đá cho dẻo, nặn tròn như mặt trăng.'],
        SV('Tục gói bánh chưng, bánh giầy dâng tổ tiên ngày Tết bắt nguồn từ chuyện Lang Liêu, chép trong Lĩnh Nam chích quái. Bánh vuông là Đất, bánh tròn là Trời, nhắc con cháu quý hạt gạo, nhớ công cha mẹ.'),
        ['Bà Hàng Nước', 'Đây, cặp bánh còn nóng. Con mang lên đền cho kịp giờ lễ.']],
      reward: { exp: 260, silver: 30, item: 'Bánh Chưng Bánh Giầy' } },
    { id: 'v4', name: 'Dâng lễ đền Tổ', from: 'banuoc', to: 'vuahung', type: 'talk', take: 'Bánh Chưng Bánh Giầy',
      goal: 'Mang bánh chưng, bánh giầy lên Gò Đền dâng Vua Hùng',
      intro: [['Bà Hàng Nước', 'Mang bánh lên Gò Đền đi con, Vua đang chờ. Đi đường cẩn thận, đừng để bánh nguội.']],
      done: [['Vua Hùng', 'Bánh vuông, bánh tròn, đủ cả Đất lẫn Trời. Ta thay mặt Tổ nhận lễ của người.'],
        ['Vua Hùng', 'Ngày mười tháng ba, con cháu khắp nơi tìm về đây giỗ Tổ. "Dù ai đi ngược về xuôi, nhớ ngày giỗ Tổ mùng mười tháng ba."'],
        SV('Giỗ Tổ Hùng Vương ngày 10 tháng 3 âm lịch là quốc lễ của Việt Nam. Năm 2012, Tín ngưỡng thờ cúng Hùng Vương ở Phú Thọ được UNESCO ghi danh là Di sản văn hóa phi vật thể đại diện của nhân loại.'),
        ['Vua Hùng', 'Già Làng nhắn rằng con hổ bên đầm sen ngày một dữ. Người về gốc đa gặp già đi.']],
      reward: { exp: 300, silver: 50 } }
  ]);
  // sau khi hạ hổ: Già Làng gửi tới Võ Sư nghe chuyện Thánh Gióng, rồi mới chạm trống
  reword('q5', 'done', 1, 'Ra sân làng với già', ['Già Làng', 'Chúng muốn chiếc trống. Một mình người chưa đủ sức giữ, phải có cái gan của Thánh Gióng. Người tới sân tập gặp Võ Sư, ông ấy sẽ kể cho người nghe.']);
  ins('q5', [
    { id: 'v5', name: 'Cậu bé làng Phù Đổng', from: 'vosu', to: 'vosu', type: 'talk',
      intro: [['Võ Sư Họ Nguyễn', 'Già Làng bảo con tới nghe chuyện Gióng hả? Ngồi xuống đây.'],
        ['Võ Sư Họ Nguyễn', 'Đời vua Hùng thứ sáu, ở làng Phù Đổng có một cậu bé lên ba mà chưa biết nói, biết cười, đặt đâu nằm đấy.'],
        ['Võ Sư Họ Nguyễn', 'Giặc ngoại xâm tràn tới, vua sai sứ giả đi khắp nơi tìm người tài. Nghe tiếng sứ giả, cậu bé bỗng cất tiếng: "Về tâu vua rèn cho ta một con ngựa sắt, một cây roi sắt, một tấm áo giáp sắt, ta sẽ phá tan lũ giặc."'],
        ['Võ Sư Họ Nguyễn', 'Từ hôm ấy Gióng lớn nhanh như thổi, cơm ăn mấy cũng không no, áo vừa mặc xong đã chật. Bà con cả làng góp gạo nuôi Gióng.']],
      done: [['Võ Sư Họ Nguyễn', 'Ngựa sắt rèn xong, Gióng vươn vai thành tráng sĩ, nhảy lên lưng ngựa. Ngựa hí vang, phun lửa, lao thẳng vào giặc. Roi sắt gãy, Gióng nhổ những bụi tre bên đường quật vào giặc, giặc tan như lá rụng.'],
        ['Võ Sư Họ Nguyễn', 'Thắng giặc, Gióng phi ngựa lên núi Sóc, cởi áo giáp để lại, rồi cả người lẫn ngựa bay về trời. Vua nhớ công, phong là Phù Đổng Thiên Vương.'],
        ['Võ Sư Họ Nguyễn', 'Con nhớ lấy: Gióng mạnh vì cả làng góp gạo nuôi. Sức một người là sức của muôn người.'],
        SV('Hội Gióng ở đền Phù Đổng và đền Sóc (Hà Nội) được UNESCO ghi danh là Di sản văn hóa phi vật thể đại diện của nhân loại năm 2010. Thánh Gióng là một trong "Tứ bất tử" của tín ngưỡng Việt.')],
      reward: { exp: 260, silver: 40 } },
    { id: 'v6', name: 'Tre đằng ngà', from: 'vosu', to: 'trenga', type: 'touch', glow: 'trenga',
      goal: 'Vào rừng tre phía nam, tìm khóm tre đằng ngà',
      intro: [['Võ Sư Họ Nguyễn', 'Người ta kể: những bụi tre bị lửa ngựa Gióng phun vào cháy sém, từ đó thành giống tre vàng óng, gọi là tre đằng ngà.'],
        ['Võ Sư Họ Nguyễn', 'Trong rừng tre phía nam làng có một khóm tre ngà. Con vào đó chặt cho ta một gióng thẳng nhất, ta vót cho con cây roi. Cẩn thận lợn rừng với hổ quanh rừng.']],
      done: [['', 'Khóm tre vàng óng như ngà voi, gốc tre còn vệt sém như bị lửa táp. Bạn chặt lấy một gióng tre thẳng nhất.'],
        SV('Dân gian kể những ao hồ nối nhau quanh vùng Sóc Sơn, Gia Lâm là dấu chân ngựa Gióng, còn làng bị lửa ngựa thiêu cháy về sau gọi là làng Cháy.')],
      reward: { exp: 320, silver: 30, item: 'Gióng Tre Đằng Ngà' } },
    { id: 'v7', name: 'Roi tre giữ làng', from: 'vosu', to: 'vosu', type: 'kill', mob: 'hvdo', n: 8, region: 'mq_chandoi', take: 'Gióng Tre Đằng Ngà',
      spawn: { id: 'mq_chandoi', name: 'Chân Đồi Sói', count: 7, lv: [8, 10] },
      goal: 'Đánh tan bọn áo đen tụ ở chân Đồi Sói, phía tây bắc làng',
      intro: [['Võ Sư Họ Nguyễn', 'Gióng tre đẹp lắm. Ta vót lại thành cây roi cho con. Gióng nhổ tre đánh giặc, con cầm roi tre giữ làng.'],
        ['Võ Sư Họ Nguyễn', 'Lính tuần báo: bọn áo đen tụ ở chân Đồi Sói phía tây bắc, chờ đêm xuống để mò vào sân trống. Con đánh tan chúng trước.']],
      done: [['Võ Sư Họ Nguyễn', 'Giỏi! Tre làng đánh giặc, đúng như chuyện xưa. Từ nay con là người của làng này.'],
        ['Võ Sư Họ Nguyễn', 'Già Làng đang chờ con ở gốc đa. Đã tới lúc con chạm vào trống đồng rồi.']],
      reward: { exp: 1100, silver: 140, item: 'Roi Tre Đằng Ngà' } }
  ]);
  insLine('q6', 'done', -2, [SV('Trống đồng Đông Sơn là đỉnh cao nghề đúc đồng của người Việt cổ thời Hùng Vương. Trên mặt trống Ngọc Lũ có ngôi sao mười bốn cánh, quanh là chim Lạc bay, người giã gạo, nhà sàn, thuyền đua — chính là đời sống của làng Văn Lang.')]);
  // qua sông: Ông Lái Đò kể chuyện Chử Đồng Tử
  insLine('q7', 'intro', 1, [
    ['Ông Lái Đò', 'Cháu biết chuyện Chử Đồng Tử chưa? Nhà nghèo, hai cha con chỉ có chung một cái khố. Cha mất, chàng nhường khố liệm cha, còn mình ngâm nước câu cá ven sông.'],
    ['Ông Lái Đò', 'Một hôm công chúa Tiên Dung, con gái vua Hùng, đi thuyền dạo chơi, vây màn tắm đúng chỗ bãi cát chàng vùi mình trốn. Nước dội trôi cát, lộ ra chàng trai. Công chúa cho là duyên trời định, kết làm vợ chồng.'],
    SV('Chử Đồng Tử cùng Tản Viên Sơn Thánh, Phù Đổng Thiên Vương và Mẫu Liễu Hạnh là "Tứ bất tử" trong tín ngưỡng Việt. Đền Đa Hòa và đền Dạ Trạch (Hưng Yên) thờ Chử Đồng Tử và Tiên Dung.')]);

  // ======================= CHƯƠNG 2: LOA THÀNH =======================
  reword('q8', 'done', 1, 'rừng Phong Khê phía bắc có bọn thích khách', ['Tướng Cao Lỗ', 'Nỏ của ta bắn một phát nhiều mũi. Nhưng rừng Phong Khê có thích khách, người qua Kho Tên Đồng nhận tên đã.']);
  ins('q8', [
    { id: 'c1', map: 'coloa', name: 'Kho tên đồng', from: 'caolo', to: 'coikho', type: 'talk',
      goal: 'Tới Kho Tên Đồng ở phía nam Thành Ngoại, gặp Lính Coi Kho',
      intro: [['Tướng Cao Lỗ', 'Tên nỏ liên châu đúc đồng ba cạnh, xuyên được giáp da. Kho tên ở phía nam Thành Ngoại.'],
        ['Tướng Cao Lỗ', 'Người tới gặp Lính Coi Kho, nhận một bó tên.']],
      done: [['Lính Coi Kho', 'Tướng quân sai người tới à? Kho này chất hàng vạn mũi tên đồng.'],
        ['Lính Coi Kho', 'Mũi ba cạnh, đuôi cắm vào thân tre. Nỏ bật một lần là bao mũi bay ra.'],
        SV('Năm 1959, dân làng ở xóm Cầu Vực (Cổ Loa) đào được một kho mũi tên đồng ba cạnh, khoảng một vạn chiếc. Năm 1982, ở Mả Tre trong thành lại tìm thấy trống đồng Cổ Loa, trong lòng chứa hơn hai trăm hiện vật đồng, có cả lưỡi cày. Nhiều hiện vật ấy nay được trưng bày trong các bảo tàng.'),
        ['Lính Coi Kho', 'Bó tên đây. Người báo tướng quân rồi hẵng ra rừng Phong Khê.']],
      reward: { exp: 600, silver: 70, item: 'Bó Tên Đồng' } }
  ]);
  { const q9 = Q('q9'); if (q9 && !q9.take) q9.take = 'Bó Tên Đồng'; }   // bắn hết bó tên ở rừng Phong Khê
  ins('q11', [
    { id: 'c2', map: 'coloa', name: 'Thục Phán dựng nước', from: 'anduong', to: 'cutu', type: 'talk',
      goal: 'Gặp Cụ Từ giữ Đền Thượng trong Thành Nội',
      intro: [['An Dương Vương', 'Khoan đã. Cụ Từ giữ Đền Thượng muốn gặp người trước khi lên đường.']],
      done: [['Cụ Từ Đền Thượng', 'Người từ đất Tổ Văn Lang tới ư? Để lão kể khúc sau của câu chuyện.'],
        ['Cụ Từ Đền Thượng', 'Cuối đời Hùng Vương, Thục Phán hợp người Âu Việt và Lạc Việt, lập nước Âu Lạc.'],
        ['Cụ Từ Đền Thượng', 'Vua dựng cột đá thề giữ đền thờ các vua Hùng, rồi dời đô về Phong Khê, đắp thành Cổ Loa.'],
        SV('Theo sử cũ, nước Âu Lạc ra đời vào khoảng thế kỷ III trước Công nguyên. Thành Cổ Loa (Đông Anh, Hà Nội) là kinh đô của Âu Lạc, có ba vòng thành đất dài tổng cộng khoảng 16 ki-lô-mét, là tòa thành cổ nhất còn dấu tích ở nước ta.')],
      reward: { exp: 700, silver: 80 } },
    { id: 'c3', map: 'coloa', name: 'Rùa Vàng giúp xây thành', from: 'cutu', to: 'tuongkq', type: 'touch', glow: 'tuongkq',
      goal: 'Xuống Đầm Cả, thắp hương bên tượng Thần Kim Quy',
      intro: [['Cụ Từ Đền Thượng', 'Thành đắp mãi không xong, vua lập đàn cầu đảo. Một sớm có cụ già báo sứ Thanh Giang sắp tới.'],
        ['Cụ Từ Đền Thượng', 'Người xuống Đầm Cả, thắp hương bên tượng Thần Kim Quy.']],
      done: [['', 'Khói hương bay trên Đầm Cả. Bạn như thấy rùa vàng nổi lên, xưng là sứ Thanh Giang.'],
        ['', 'Rùa giúp vua trừ yêu, nửa tháng thành xong. Lúc từ biệt, rùa trao một chiếc móng làm lẫy nỏ.'],
        SV('Chuyện Rùa Vàng chép trong Lĩnh Nam chích quái (thế kỷ XV). Đền Thượng trong khu di tích Cổ Loa thờ An Dương Vương; lễ hội Cổ Loa mở vào mùng 6 tháng Giêng hằng năm.'),
        ['', 'Mặt đầm lặng lại. Đã tới lúc về Đền Thượng gặp đức vua.']],
      reward: { exp: 800, silver: 90 } }
  ]);

  // ======================= MÃ NHIỆM VỤ & BẢN LƯU =======================
  const QFIX = HK.QFIX = {
    V1,
    // bản lưu đọc lên: đặt lại chỉ số theo mã nhiệm vụ
    load(S) {
      if (!S || typeof S !== 'object') return S;
      const q = S.q; if (!q || typeof q.i !== 'number') return S;
      let i = -1;
      if (S.qv === 2) {
        if (q.st !== 'new' && q.id) i = idx(q.id);                         // đang làm dở: giữ đúng việc
        if (i < 0 && q.last) { const k = idx(q.last); if (k >= 0) i = k + 1; }   // việc kế sau việc vừa xong
        if (i < 0 && q.id) i = idx(q.id);
        if (i < 0) i = q.i;
      } else {
        // bản lưu cũ: chỉ số theo chuỗi V1
        if (q.st !== 'new' && V1[q.i]) i = idx(V1[q.i]);
        if (i < 0) { const n = Math.min(q.i, V1.length); i = n > 0 ? idx(V1[n - 1]) + 1 : 0; if (n > 0 && idx(V1[n - 1]) < 0) i = q.i; }
        S.qv = 2;
      }
      if (i !== q.i) { q.i = Math.max(0, Math.min(i, L.length)); }
      if (q.st !== 'new' && L[q.i] && q.id && L[q.i].id !== q.id) { q.st = 'new'; q.c = 0; }
      return QFIX.stamp(S);
    },
    // ghi mã việc hiện tại và việc vừa xong vào bản lưu
    stamp(S) {
      if (!S || S.qv !== 2 || !S.q || typeof S.q.i !== 'number') return S;
      const q = S.q; q.id = L[q.i] ? L[q.i].id : null; q.last = q.i > 0 && L[q.i - 1] ? L[q.i - 1].id : null; return S;
    },
    // need.main của nhiệm vụ phụ ghi theo chuỗi cũ → chỉ số chuỗi mới
    need(n) {
      if (!n || n._qfix) return; n._qfix = true;
      if (n.mainId) { const k = idx(n.mainId); if (k >= 0) n.main = k + 1; return; }
      if (n.main != null && n.main > 0) { const id = V1[Math.min(n.main, V1.length) - 1], k = idx(id); if (k >= 0) n.main = k + 1; }
    }
  };
  // nhân vật mới (chưa có bản lưu) ghi theo chuỗi mới ngay từ đầu; bản lưu cũ đồng bộ từ đám mây thì giữ nguyên để lần đọc sau tự đổi
  const ls = HK.ls, j0 = ls.json, s0 = ls.set, fresh = new Set(), isChar = k => typeof k === 'string' && k.indexOf('hk.c.') === 0;
  ls.json = function (k, d) {
    const v = j0.call(ls, k, d); if (!isChar(k)) return v;
    if (v && v !== d && typeof v === 'object' && !Array.isArray(v)) QFIX.load(v); else if (v === d) fresh.add(k);
    return v;
  };
  ls.set = function (k, v) {
    if (isChar(k) && typeof v === 'string' && v.indexOf('"q":') >= 0) {
      const nw = v.indexOf('"qv":2') >= 0;
      if (nw || fresh.has(k)) { try { const o = JSON.parse(v); if (!nw) o.qv = 2; v = JSON.stringify(QFIX.stamp(o)); } catch (e) {} }
    }
    return s0.call(ls, k, v);
  };
  if (HK.SQ) { for (const q of HK.SQ.list) QFIX.need(q.need); const d0 = HK.SQ.def; HK.SQ.def = arr => { for (const q of arr) QFIX.need(q.need); return d0(arr); }; }

  // ======================= VẬT, VÙNG QUÁI CHO NHIỆM VỤ MỚI =======================
  HK.NPC_TALK = Object.assign(HK.NPC_TALK || {}, {
    trenga: [['', 'Khóm tre đằng ngà vàng óng, gốc tre còn vệt sém như bị lửa táp. Dân làng bảo đó là dấu lửa ngựa Gióng.']]
  });
  const hyp = (a, b) => Math.sqrt(a * a + b * b);
  // ô trống gần nhất quanh (x, z) (xoắn ốc), có khoảng hở quanh
  function freeNear(WD, x, z, clr, maxR) {
    const ok = (px, pz) => !WD.blocked(px, pz) && [0, 1, 2, 3, 4, 5].every(k => !WD.blocked(px + Math.cos(k * 1.047) * clr, pz + Math.sin(k * 1.047) * clr));
    for (let r = 0; r <= (maxR || 900); r += 30) { const n = r ? Math.round(r / 18) : 1; for (let k = 0; k < n; k++) { const a = k / n * 6.2832, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r; if (ok(px, pz)) return [px, pz]; } }
    return null;
  }
  const getS = () => (HK.SQ && HK.SQ.api && HK.SQ.api.S && HK.SQ.api.S()) || (HK.game && HK.game.dbg && HK.game.dbg.save && HK.game.dbg.save()) || null;
  const curQ = () => { const S = getS(); return S && S.q ? L[S.q.i] : null; };
  const MQ = [];   // vùng quái của nhiệm vụ chính (chỉ có quái khi đang làm việc ấy)
  function mqRegion(WD, q, x, z, r) {
    const sp = q.spawn, reg = { id: sp.id, name: sp.name, circle: [x, z, r], count: sp.count || 6, mobs: sp.mobs || [[q.mob, 1]], lv: sp.lv || [5, 7], mq: q.id,
      test: (px, pz) => hyp(px - x, pz - z) < r && !WD.blocked(px, pz),
      active: () => { const S = getS(), c = S && S.q ? L[S.q.i] : null; return !!(c && c.id === q.id && S.q.st === 'go'); } };
    WD.regions.push(reg); MQ.push(reg); return reg;
  }
  function wrap(id, after) {
    const M = HK.MAPS && HK.MAPS[id]; if (!M || M._suViet) return; M._suViet = true; const b0 = M.build;
    M.build = async function (WD) { const r = await b0.apply(this, arguments); try { MQ.length = 0; after(WD); } catch (e) { console.warn('su_viet', id, e); } return r; };
  }
  wrap('vanlang', WD => {
    const D = WD.dbg || {}, Z = n => (WD.zones || []).find(z => z.name === n);
    // khóm tre đằng ngà: cạnh một bụi tre trong rừng tre phía nam, chỗ đứng được ngay trước bụi
    const B = Z('Rừng Tre') || { x: 7000, z: 11900 }, SP = HK.SP, VC = Z('Làng Văn Lang') || { x: 7000, z: 7100 }, VCX = VC.x, VCZ = VC.z;
    // chọn bụi ở bìa rừng: chỗ đứng trước bụi (phía máy quay) không bị cây khác che, gần phía làng
    const tall = (SP.items || []).filter(it => it.e && it.e.k !== 'flat' && it.e.k !== 'grass' && hyp(it.x - B.x, it.z - B.z) < 2200);
    const hide = (px, pz) => tall.reduce((n, it) => n + (Math.abs(it.x - px) < 260 && it.z > pz + 20 && it.z < pz + 650 ? 1 : 0), 0);
    const tre = (SP.items || []).filter(it => /^(tre\d|v2_tre)/.test(it.key) && hyp(it.x - B.x, it.z - B.z) < 1300)
      .map(it => ({ it, f: freeNear(WD, it.x, it.z + 170, 40, 110) })).filter(o => o.f)
      .map(o => Object.assign(o, { sc: hide(o.f[0], o.f[1]) * 400 + hyp(o.it.x - VCX, o.it.z - VCZ) * 0.25 })).sort((a, b) => a.sc - b.sc);
    let tp = tre.length ? [tre[0].it.x, tre[0].it.z + 60, tre[0].f] : null;
    if (!tp) { const f = freeNear(WD, B.x, B.z - 300, 40, 900); if (f) tp = [f[0], f[1], f]; }
    const drum = WD.drumPos ? { id: 'drum', name: 'Trống Đồng', x: WD.drumPos.x, z: WD.drumPos.z + 150, h: 220 } : null;
    if (tp) WD.objs = [...(WD.objs || (drum ? [drum] : [])), { id: 'trenga', name: 'Khóm Tre Đằng Ngà', x: tp[0], z: tp[1], h: 230 }];
    // bờ đê sông Cái phía đông bắc; chân Đồi Sói phía tây bắc
    const rx = z => { const P = D.river || []; for (let i = 1; i < P.length; i++) if (P[i][1] >= z) { const t = (z - P[i - 1][1]) / (P[i][1] - P[i - 1][1] || 1); return P[i - 1][0] + (P[i][0] - P[i - 1][0]) * t; } return 11500; };
    const be = freeNear(WD, rx(4700) - (D.riverW || 250) - 260, 4700, 50, 700), hill = Z('Đồi Sói') || { x: 3100, z: 4100 }, cd = freeNear(WD, hill.x + 800, hill.z + 1300, 50, 700);
    const v2 = Q('v2'), v7 = Q('v7');
    if (be && v2) mqRegion(WD, v2, be[0], be[1], 520);
    if (cd && v7) mqRegion(WD, v7, cd[0], cd[1], 560);
  });
  // quái nhiệm vụ chính: nhận việc xong mới sinh (bản đồ dựng xong mà đang làm dở thì game tự sinh lúc vào)
  setInterval(() => {
    const api = HK.SQ && HK.SQ.api; if (!api || !api.G || !api.G.started || !api.spawnMob || !MQ.length) return;
    for (const r of MQ) {
      if (!r.active()) { r.done = false; continue; }
      const alive = api.G.mobs.some(m => m.alive && m.region === r);
      if (alive) r.done = true;   // đã có quái (game tự sinh lúc vào bản đồ, tự hồi khi bị hạ)
      else if (!r.done) { r.done = true; for (let i = 0; i < r.count; i++) api.spawnMob(r); }
    }
  }, 1200);
})(window.HK);
