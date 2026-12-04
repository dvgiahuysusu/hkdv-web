/* =====================================================================
   so_su_viet.js — SỔ SỬ VIỆT: cuốn sổ chép lại những chuyện người chơi đã nghe
   - Mỗi trang mở khi xong một nhiệm vụ chính (p.q) hoặc nhiệm vụ phụ (p.sq); trang của nhiệm vụ chưa có trong game thì ẩn.
   - Mỗi trang: tranh, chuyện kể (truyền thuyết / cổ tích / sử), một dòng "Sử Việt" ghi điều có thật, nơi ghi dấu.
   - Nhiệm vụ nào có lời "Sử Việt" mà chưa có trang soạn sẵn thì sổ tự chép thành trang (chương sau thêm lời là có trang).
   - Mở: nút sách cạnh bản đồ nhỏ, hoặc phím J. Có "Nghe kể" (giọng đọc của máy).
   - Lưu trong bản lưu nhân vật: S.sv = { seen: [mã trang đã báo], read: [mã trang đã đọc] }.
   - Chương khác muốn thêm trang: HK.SUVIET.add([{ id, ch, q | sq, img, title, era, story: [...], fact, place }]).
   Kẻ xâm lược chỉ gọi chung là giặc ngoại xâm / quân đô hộ; phản diện của game vẫn là Hắc Vân Hội (không vào sổ).
   ===================================================================== */
(function (HK) {
  'use strict';
  const IMG = n => 'assets/ui/dlg/' + n + '.webp';
  const CH = { 0: 'Mở đầu', 1: 'Chương 1 · Đất Tổ Văn Lang', 2: 'Chương 2 · Loa Thành Âu Lạc', 3: 'Chương 3 · Lĩnh Nam dấy binh', 4: 'Chương 4 · Vạn Xuân, đầm Dạ Trạch', 5: 'Chương 5 · Sông Bạch Đằng', 6: 'Các đời sau', 7: 'Chương 7 · Kinh thành Thăng Long', 8: 'Chương 8 · Vạn Kiếp – Lục Đầu Giang', 10: 'Chương 9 · Lam Sơn – Ải Chi Lăng', 11: 'Chương 10 · Thương cảng Hội An', 9: 'Cổ tích, phong tục' , 12: 'Chương 11 · Thành Đồ Bàn', 13: 'Chương 12 · Cõi Lĩnh Nam', 14: 'Chương 13 · Trở về Văn Lang' };
  const CH_ORDER = [0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14, 9];
  const PAGES = [
    // ---------------- mở đầu ----------------
    { id: 'loidau', ch: 0, img: 'goc_da', title: 'Lời đầu sổ', era: 'Sổ Sử Việt',
      story: ['Cuốn sổ này chép lại những chuyện người nghe được trên đường đi qua các đời: chuyện các cụ kể bên bếp lửa, chuyện vua chúa, tướng lĩnh, và cả những chuyện cổ tích bà kể cháu nghe.',
        'Có chuyện là truyền thuyết, huyền sử: ông cha ta mượn những điều kỳ lạ để nói về cội nguồn, về sức mạnh của cả cộng đồng. Có chuyện là sử thật, còn dấu tích ở đình đền và trong hiện vật đào được dưới lòng đất.',
        'Mỗi trang có một dòng "Sử Việt" ghi điều có thật, để người đọc phân biệt đâu là chuyện kể, đâu là sử, và biết có thể tìm tới đâu để xem tận mắt.',
        'Xong nhiệm vụ, sổ sẽ tự chép thêm trang. Trang nào chưa mở có lời gợi ý cách mở.'] },

    // ---------------- chương 1 ----------------
    { id: 'vanlang', ch: 1, q: 'q1', img: 'san_trong', title: 'Nước Văn Lang', era: 'Thời Hùng Vương',
      story: ['Theo truyền thuyết và sử cũ, nước đầu tiên của người Việt là Văn Lang, do các vua Hùng đứng đầu, đóng đô ở Phong Châu, vùng ngã ba sông Bạch Hạc (Việt Trì, Phú Thọ ngày nay).',
        'Nước chia làm mười lăm bộ. Giúp vua có các Lạc hầu, Lạc tướng; con trai vua gọi là Quan lang, con gái vua gọi là Mỵ nương. Ở các làng, người già được dân kính trọng, cùng lo việc chung.',
        'Người Văn Lang trồng lúa nước, ở nhà sàn, đi thuyền trên sông. Họ có tục ăn trầu, nhuộm răng, xăm mình, và đánh trống đồng trong ngày hội.'],
      fact: 'Thời Hùng Vương gắn với văn hóa Đông Sơn, cách ngày nay hơn hai nghìn năm. Ở lưu vực sông Hồng, sông Mã, sông Cả, các nhà khảo cổ đã tìm thấy rất nhiều trống đồng, rìu đồng, lưỡi cày đồng của thời này.',
      place: 'Khu di tích Đền Hùng và Bảo tàng Hùng Vương (Việt Trì, Phú Thọ).' },
    { id: 'rongtien', ch: 1, q: 'v1', img: 'den_trong', title: 'Con Rồng cháu Tiên', era: 'Truyền thuyết',
      story: ['Ngày xưa ở miền đất Lạc Việt có vị thần dòng dõi Rồng tên là Lạc Long Quân, quen sống dưới nước, thường lên cạn giúp dân diệt yêu quái, dạy dân trồng trọt, chăn nuôi.',
        'Ở vùng núi cao có nàng Âu Cơ thuộc dòng Tiên, xinh đẹp tuyệt trần. Hai người gặp nhau, đem lòng thương yêu rồi nên vợ chồng.',
        'Âu Cơ sinh ra một cái bọc trăm trứng. Trăm trứng nở ra trăm người con trai, đứa nào cũng hồng hào, khỏe mạnh.',
        'Lạc Long Quân quen ở nước, Âu Cơ quen ở non, khó sống cùng nhau lâu. Năm mươi con theo cha xuống biển, năm mươi con theo mẹ lên núi. Lúc chia tay, cha mẹ dặn: có việc gì thì báo cho nhau, đừng bỏ nhau.',
        'Người con trưởng theo mẹ về Phong Châu, được tôn làm vua, lấy hiệu Hùng Vương, đặt tên nước là Văn Lang. Ngôi vua cha truyền con nối, đời nào cũng gọi là Hùng Vương.'],
      fact: 'Người Việt gọi nhau là "đồng bào", nghĩa là cùng một bọc. Chuyện được chép trong Lĩnh Nam chích quái (thế kỷ XV) với tên "Truyện họ Hồng Bàng".',
      place: 'Đền Hùng trên núi Nghĩa Lĩnh; đền Mẫu Âu Cơ ở Hiền Lương, Hạ Hòa (Phú Thọ).' },
    { id: 'sontinh', ch: 1, q: 'v2', img: 'dong_que', title: 'Sơn Tinh, Thủy Tinh', era: 'Truyền thuyết',
      story: ['Vua Hùng thứ mười tám có người con gái tên Mỵ Nương, đẹp người đẹp nết. Vua muốn kén cho con một người chồng thật xứng đáng.',
        'Có hai chàng trai cùng đến cầu hôn. Sơn Tinh, chúa vùng non cao, vẫy tay về phía đông thì nổi cồn bãi, vẫy tay về phía tây thì mọc núi đồi. Thủy Tinh, chúa vùng nước thẳm, gọi gió gió đến, hô mưa mưa về.',
        'Vua hẹn: ai đem đủ sính lễ đến trước thì được rước Mỵ Nương. Sính lễ gồm một trăm ván cơm nếp, một trăm nệp bánh chưng, voi chín ngà, gà chín cựa, ngựa chín hồng mao. Sơn Tinh đến trước, rước Mỵ Nương về núi.',
        'Thủy Tinh đến sau, nổi giận dâng nước đánh Sơn Tinh. Nước dâng cao bao nhiêu, đồi núi dâng cao bấy nhiêu. Thủy Tinh thua phải rút, nhưng năm nào cũng dâng nước báo thù.'],
      fact: 'Truyền thuyết phản ánh cuộc sống bên sông Hồng: mùa mưa lũ, người Việt cổ cùng nhau đắp đê giữ ruộng. Sơn Tinh được thờ là Đức Thánh Tản Viên ở núi Ba Vì, một trong "Tứ bất tử" của tín ngưỡng Việt.',
      place: 'Vùng núi Ba Vì (Hà Nội) có nhiều đền thờ Tản Viên Sơn Thánh.' },
    { id: 'banhchung', ch: 1, q: 'v3', img: 'cho_que', title: 'Bánh chưng, bánh giầy', era: 'Truyền thuyết',
      story: ['Vua Hùng thứ sáu về già, muốn truyền ngôi, bèn gọi các con lại: nhân lễ Tiên vương, ai dâng lễ vật vừa ý vua thì sẽ được nối ngôi. Các lang đua nhau tìm của ngon vật lạ trên rừng dưới biển.',
        'Lang Liêu là con thứ mười tám, mẹ mất sớm, chỉ quen việc đồng áng. Một đêm chàng mơ thấy thần bảo: trong trời đất không gì quý bằng hạt gạo.',
        'Tỉnh dậy, chàng chọn gạo nếp thật ngon, gói bánh vuông với đỗ xanh, thịt lợn, lá dong để tượng Đất; đồ xôi giã nhuyễn, nặn bánh tròn để tượng Trời.',
        'Ngày lễ, vua nếm bánh, nghe Lang Liêu kể ý nghĩa thì rất vui, truyền ngôi cho chàng. Từ đó dân ta có tục làm bánh chưng, bánh giầy dâng tổ tiên ngày Tết.'],
      fact: 'Chuyện chép trong Lĩnh Nam chích quái với tên "Truyện bánh chưng". Bánh vuông, bánh tròn gắn với quan niệm xưa "trời tròn, đất vuông", nhắc con cháu quý hạt gạo, nhớ công cha mẹ.',
      place: 'Dịp Giỗ Tổ ở Đền Hùng thường có hội thi gói bánh chưng, giã bánh giầy.' },
    { id: 'giosto', ch: 1, q: 'v4', img: 'den_san', title: 'Giỗ Tổ Hùng Vương', era: 'Lễ hội',
      story: ['Ngày mười tháng ba âm lịch là ngày giỗ các vua Hùng. Từ bao đời, con cháu khắp nơi tìm về núi Nghĩa Lĩnh dâng hương, nhớ ơn người dựng nước.',
        'Ca dao còn truyền: "Dù ai đi ngược về xuôi, nhớ ngày giỗ Tổ mùng mười tháng ba."',
        'Trên núi có Đền Hạ, Đền Trung, Đền Thượng và Lăng Hùng Vương. Tương truyền Đền Hạ là nơi Mẹ Âu Cơ sinh bọc trăm trứng, Đền Thượng là nơi vua Hùng làm lễ tế trời đất.'],
      fact: 'Giỗ Tổ Hùng Vương là quốc lễ của Việt Nam, cả nước được nghỉ làm. Năm 2012, UNESCO ghi danh "Tín ngưỡng thờ cúng Hùng Vương ở Phú Thọ" là Di sản văn hóa phi vật thể đại diện của nhân loại.',
      place: 'Khu di tích lịch sử Đền Hùng (Việt Trì, Phú Thọ).' },
    { id: 'thanhgiong', ch: 1, q: 'v5', img: 'cong_lang', title: 'Thánh Gióng', era: 'Truyền thuyết',
      story: ['Đời vua Hùng thứ sáu, ở làng Phù Đổng có một cậu bé lên ba tuổi mà chưa biết nói, biết cười, cũng chẳng biết đi, đặt đâu nằm đấy.',
        'Giặc ngoại xâm kéo đến, vua sai sứ giả đi khắp nơi tìm người tài. Nghe tiếng sứ giả, cậu bé bỗng cất tiếng nói: "Về tâu vua rèn cho ta một con ngựa sắt, một cây roi sắt, một tấm áo giáp sắt, ta sẽ phá tan lũ giặc."',
        'Từ hôm ấy Gióng lớn nhanh như thổi. Cơm ăn mấy cũng không no, áo vừa mặc xong đã chật. Bà con cả làng vui lòng góp gạo nuôi cậu.',
        'Giặc đến chân núi Trâu thì ngựa sắt vừa mang tới. Gióng vươn vai thành tráng sĩ, nhảy lên ngựa xông ra trận. Roi sắt gãy, Gióng nhổ những bụi tre bên đường quật vào giặc. Giặc tan, Gióng phi ngựa lên núi Sóc, cởi áo giáp để lại rồi cả người lẫn ngựa bay về trời.',
        'Vua nhớ công ơn, phong là Phù Đổng Thiên Vương, lập đền thờ ở quê nhà.'],
      fact: 'Hội Gióng ở đền Phù Đổng (Gia Lâm) và đền Sóc (Sóc Sơn), Hà Nội được UNESCO ghi danh là Di sản văn hóa phi vật thể đại diện của nhân loại năm 2010. Gióng lớn lên nhờ cơm gạo của cả làng: sức mạnh giữ nước là sức của muôn người.',
      place: 'Đền Phù Đổng (Gia Lâm) và đền Sóc (Sóc Sơn), Hà Nội.' },
    { id: 'trenga', ch: 1, q: 'v6', img: 'goc_da', title: 'Tre đằng ngà', era: 'Truyền thuyết',
      story: ['Khi roi sắt gãy, Gióng nhổ tre bên đường đánh giặc. Ngựa sắt phun lửa, những bụi tre bị lửa táp vàng óng, từ đó thành giống tre đằng ngà.',
        'Dân gian kể những vết chân ngựa Gióng in xuống đất thành chuỗi ao hồ nối nhau, còn lửa ngựa phun làm cháy một làng, về sau gọi là làng Cháy.',
        'Tre gắn bó với làng quê Việt: tre dựng nhà, chẻ lạt, làm gậy, làm chông giữ làng. Lũy tre xanh bao quanh làng như bức tường che chở.'],
      fact: 'Trong Hội Gióng, dân làng diễn lại trận đánh giặc của Thánh Gióng bằng cờ, trống, chiêng. Các ao hồ, làng xóm gắn với chuyện Gióng vẫn được kể lại ở vùng Gia Lâm, Sóc Sơn (Hà Nội).',
      place: 'Làng Phù Đổng (Gia Lâm, Hà Nội).' },
    { id: 'trongdong', ch: 1, q: 'q6', img: 'san_trong', title: 'Trống đồng Đông Sơn', era: 'Khảo cổ',
      story: ['Trống đồng là báu vật của người Việt cổ. Trống đúc bằng đồng thau, giữa mặt trống là ngôi sao nhiều cánh, quanh là những vòng hoa văn.',
        'Trên trống khắc hình người giã gạo, nhà sàn mái cong, thuyền đua trên sông, chim Lạc bay quanh mặt trời, người đội mũ lông chim nhảy múa. Nhìn mặt trống như đọc một trang sử về đời sống làng Văn Lang.',
        'Trống được đánh trong lễ hội, khi cầu mưa cầu mùa, và để hiệu triệu dân làng mỗi khi có việc lớn.'],
      fact: 'Văn hóa Đông Sơn được đặt tên theo làng Đông Sơn (Thanh Hóa), nơi phát hiện di chỉ năm 1924. Trống đồng Ngọc Lũ tìm thấy ở Hà Nam là bảo vật quốc gia, mặt trống có ngôi sao mười bốn cánh.',
      place: 'Trống Ngọc Lũ đang lưu giữ tại Bảo tàng Lịch sử Quốc gia (Hà Nội).' },
    { id: 'chudongtu', ch: 1, q: 'q7', img: 'ben_song', title: 'Chử Đồng Tử và Tiên Dung', era: 'Truyền thuyết',
      story: ['Ngày xưa ở làng Chử Xá bên sông Hồng có hai cha con họ Chử nghèo đến nỗi chỉ có chung một cái khố. Cha mất, Chử Đồng Tử nhường khố liệm cha, còn mình ngày ngày ngâm nước câu cá.',
        'Một hôm công chúa Tiên Dung, con gái vua Hùng thứ ba, đi thuyền dạo chơi, sai vây màn tắm ngay trên bãi cát chàng đang vùi mình trốn. Nước dội trôi cát, lộ ra chàng trai. Công chúa cho là duyên trời định, kết làm vợ chồng.',
        'Vua cha giận không cho về cung. Hai vợ chồng ở lại lập chợ, buôn bán, dạy dân làm ăn. Chử Đồng Tử theo học đạo, được cây gậy và chiếc nón thần; về sau cả hai cùng bay về trời.'],
      fact: 'Chử Đồng Tử là một trong "Tứ bất tử" của tín ngưỡng Việt, cùng Tản Viên Sơn Thánh, Phù Đổng Thiên Vương và Mẫu Liễu Hạnh. Chuyện nói lên khát vọng mở mang làm ăn, buôn bán của người Việt xưa.',
      place: 'Đền Đa Hòa và đền Dạ Trạch (Khoái Châu, Hưng Yên).' },

    // ---------------- chương 2 ----------------
    { id: 'tendong', ch: 2, q: 'c1', img: 'trai_linh', title: 'Mũi tên đồng Cổ Loa', era: 'Khảo cổ',
      story: ['Quân Âu Lạc giỏi dùng nỏ. Mũi tên đúc bằng đồng, có ba cạnh sắc, đuôi có chuôi để tra vào thân tên bằng tre hoặc gỗ.',
        'Mỗi mũi tên được đúc trong khuôn nên làm được rất nhiều. Những kho tên lớn trong thành giúp quân giữ thành đánh được lâu dài.',
        'Ngoài tên, người Âu Lạc còn đúc giáo, rìu, dao găm, và cả lưỡi cày, lưỡi cuốc bằng đồng cho nhà nông.'],
      fact: 'Năm 1959, ở khu Cầu Vực (Cổ Loa), dân làng đào được một kho mũi tên đồng ba cạnh, khoảng một vạn chiếc. Các nhà khảo cổ còn tìm thấy khuôn đúc mũi tên ở Cổ Loa, cho thấy tên được đúc ngay tại chỗ.',
      place: 'Khu di tích Cổ Loa (Đông Anh, Hà Nội).' },
    { id: 'aulac', ch: 2, q: 'c2', img: 'cong_lang', title: 'Thục Phán dựng nước Âu Lạc', era: 'Lịch sử',
      story: ['Cuối thời Hùng Vương, nước Văn Lang suy yếu. Ở miền núi phía bắc có người Âu Việt do Thục Phán đứng đầu; ở miền xuôi là người Lạc Việt. Hai bên vốn sống gần gũi, cùng phải lo chống giặc ngoài.',
        'Thục Phán hợp nhất hai vùng, lập nên nước Âu Lạc, xưng là An Dương Vương, dời đô từ Phong Châu về đất Phong Khê (Đông Anh, Hà Nội ngày nay).',
        'Tục truyền, khi nhận ngôi, An Dương Vương dựng cột đá thề trên núi Nghĩa Lĩnh, hứa giữ gìn đền thờ các vua Hùng. Rồi vua cho đắp thành Cổ Loa xoáy tròn như vỏ ốc, nên còn gọi là Loa Thành.'],
      fact: 'Theo sử cũ, nước Âu Lạc ra đời khoảng thế kỷ III trước Công nguyên. Thành Cổ Loa có ba vòng thành đất dài tổng cộng khoảng 16 km, ngoài có hào nước nối với sông Hoàng Giang, là tòa thành cổ nhất còn dấu tích ở nước ta.',
      place: 'Đền Thượng trong khu di tích Cổ Loa; cột đá thề ở Đền Thượng, khu di tích Đền Hùng.' },
    { id: 'ruavang', ch: 2, q: 'c3', img: 'thuy_dinh', title: 'Rùa Vàng giúp xây thành', era: 'Truyền thuyết',
      story: ['An Dương Vương đắp thành ở Phong Khê, nhưng đắp tới đâu lở tới đó. Vua lập đàn cầu đảo, ăn chay giữ mình.',
        'Một hôm có cụ già từ phương đông tới, báo sẽ có sứ Thanh Giang đến giúp. Sáng hôm sau, một con rùa vàng lớn nổi lên, nói được tiếng người, tự xưng là sứ Thanh Giang.',
        'Rùa Vàng giúp vua trừ lũ yêu quái đêm đêm phá thành. Nửa tháng sau thành xây xong. Rùa ở lại ba năm, lúc từ biệt tháo một chiếc móng trao cho vua, dặn làm lẫy nỏ thì giặc không thể đến gần.'],
      fact: 'Chuyện chép trong Lĩnh Nam chích quái với tên "Truyện Rùa Vàng". Lễ hội Cổ Loa mở vào mùng 6 tháng Giêng âm lịch hằng năm, tưởng nhớ An Dương Vương.',
      place: 'Đền Thượng, Đầm Cả và Giếng Ngọc trong khu di tích Cổ Loa.' },
    { id: 'nothan', ch: 2, q: 'q14', img: 'den_trong', title: 'Nỏ thần và tướng Cao Lỗ', era: 'Huyền sử',
      story: ['Tướng Cao Lỗ là người giúp An Dương Vương chế ra loại nỏ bắn một lần được nhiều mũi tên, gọi là nỏ liên châu.',
        'Theo truyền thuyết, vua lấy móng Rùa Vàng làm lẫy nỏ nên gọi là nỏ thần, bắn một phát hạ hàng trăm giặc. Nhờ thành cao hào sâu và nỏ thần, Âu Lạc nhiều lần đánh lui giặc ngoại xâm.',
        'Chuyện xưa còn để lại một bài học: nỏ thần chỉ mạnh khi người giữ nước luôn cảnh giác. Khi vua mất cảnh giác, lẫy nỏ bị đánh tráo, thành Cổ Loa thất thủ.'],
      fact: 'Cao Lỗ được nhiều làng quanh Cổ Loa và ở Bắc Ninh thờ làm thành hoàng. Hàng vạn mũi tên đồng tìm thấy ở Cổ Loa cho thấy quân Âu Lạc dùng cung nỏ rất giỏi.',
      place: 'Khu di tích Cổ Loa (Đông Anh, Hà Nội).' },
    { id: 'mychau', ch: 2, sq: 'sq_longngong', img: 'hosen_den', title: 'Mỵ Châu và Giếng Ngọc', era: 'Truyền thuyết',
      story: ['An Dương Vương có người con gái là Mỵ Châu. Kẻ thù không đánh được Âu Lạc bằng sức, bèn dùng mưu: cho con trai sang cầu hôn, ở rể ngay trong thành.',
        'Người chồng ấy dỗ Mỵ Châu cho xem nỏ thần, rồi lén đánh tráo lẫy. Khi giặc kéo đến, nỏ không còn thiêng, thành bị phá. Mỵ Châu ngồi sau lưng vua cha chạy về phương nam, vừa đi vừa rắc lông ngỗng làm dấu.',
        'Đến bờ biển, Rùa Vàng hiện lên nói: "Giặc ngồi sau lưng nhà vua đó." Vua rút kiếm chém Mỵ Châu rồi theo rùa đi xuống biển. Trước khi chết, Mỵ Châu khấn: nếu lòng nàng không phản cha thì máu sẽ hóa thành ngọc.',
        'Máu Mỵ Châu chảy xuống biển, trai ăn phải hóa thành ngọc trai. Người chồng thương tiếc, nhảy xuống giếng trong thành. Người ta bảo lấy ngọc ấy rửa nước giếng thì càng sáng trong.'],
      fact: 'Chuyện chép trong Lĩnh Nam chích quái, nhắc bài học giữ nước: không được mất cảnh giác trước kẻ thù. Ở Cổ Loa nay còn Am Mỵ Châu với pho tượng đá không đầu, và Giếng Ngọc trước Đền Thượng.',
      place: 'Am Mỵ Châu, Giếng Ngọc (Cổ Loa); đền Cuông (Diễn Châu, Nghệ An) thờ An Dương Vương.' },
    { id: 'gatrang', ch: 2, sq: 'sq_thatdieu', img: 'goc_da', title: 'Gà trắng núi Thất Diệu', era: 'Truyền thuyết',
      story: ['Lĩnh Nam chích quái kể rằng thành Cổ Loa đắp mãi không xong vì có yêu quái phá. Đầu sỏ là một con gà trắng sống nghìn năm hóa tinh, ẩn trên núi Thất Diệu.',
        'Đêm đêm gà tinh cùng lũ âm hồn kéo về làm lở thành. Rùa Vàng giúp vua đánh đuổi gà tinh. Gà tinh chết, yêu quái tan hết, thành mới đứng vững.',
        'Chuyện gà tinh cho thấy người xưa coi việc đắp một tòa thành lớn là rất khó, cần cả sức người lẫn sự phù trợ của thần linh.'],
      fact: 'Thành Cổ Loa được đắp hoàn toàn bằng đất, chân thành rất rộng, mặt thành đủ cho quân đi lại tuần tra. Ba vòng thành đất ấy là công sức của hàng vạn người Âu Lạc.',
      place: 'Khu di tích Cổ Loa (Đông Anh, Hà Nội).' },
    { id: 'luoicay', ch: 2, sq: 'sq_luoicay', img: 'cho_que', title: 'Lưỡi cày đồng Âu Lạc', era: 'Khảo cổ',
      story: ['Người Âu Lạc là cư dân trồng lúa nước. Họ đúc lưỡi cày bằng đồng, buộc vào cán gỗ để cày ruộng, nhờ vậy làm được nhiều ruộng hơn.',
        'Nhiều nhà nghiên cứu cho rằng việc chôn trống đồng cùng lưỡi cày, lưỡi rìu có thể gắn với nghi lễ cầu mùa của người xưa.',
        'Trâu kéo cày, lưỡi cày đồng, cánh đồng ven sông: nghề nông ấy đã nuôi sống người Việt qua mấy nghìn năm.'],
      fact: 'Năm 1982, ở khu Mả Tre trong thành Cổ Loa, người ta tìm thấy trống đồng Cổ Loa. Trong lòng trống chứa hơn hai trăm hiện vật bằng đồng, có nhiều lưỡi cày.',
      place: 'Khu di tích Cổ Loa (Đông Anh, Hà Nội).' },

    // ---------------- chương 3 (theo nhiệm vụ của chương Mê Linh) ----------------
    { id: 'melinh', ch: 3, q: 'q16', img: 'ben_song', title: 'Đất Mê Linh thời đô hộ', era: 'Lịch sử',
      story: ['Sau khi Âu Lạc mất, nước ta bị quân đô hộ cai trị suốt nhiều trăm năm.',
        'Quan thái thú bắt dân nộp sản vật quý: ngà voi, sừng tê, ngọc trai, đồi mồi. Người dân phải lên rừng săn voi, xuống biển mò ngọc, ai trái lệnh thì bị bắt, bị giết.',
        'Ở đất Mê Linh có hai chị em Trưng Trắc, Trưng Nhị, con gái Lạc tướng huyện Mê Linh. Chồng bà Trưng Trắc là Thi Sách, con Lạc tướng huyện Chu Diên, cũng là người yêu nước, bị quan đô hộ giết hại.'],
      fact: 'Đền Hai Bà Trưng ở Hạ Lôi (Mê Linh, Hà Nội) tương truyền được dựng trên nền nhà cũ của Hai Bà.',
      place: 'Đền Hai Bà Trưng (Hạ Lôi, Mê Linh, Hà Nội).' },
    { id: 'lechan', ch: 3, q: 'q17', img: 'trai_linh', title: 'Nữ tướng Lê Chân', era: 'Lịch sử',
      story: ['Lê Chân là người làng An Biên, theo Hai Bà Trưng khởi nghĩa, là một trong những nữ tướng tài giỏi của nghĩa quân.',
        'Trước ngày khởi nghĩa, bà đưa dân tới vùng ngã ba sông Tam Bạc và sông Cấm, khai hoang lập ấp, luyện quân, tích trữ lương thực chờ ngày đánh giặc. Ấp ấy ban đầu gọi là ấp Vẻn, sau đổi thành trang An Biên.',
        'Khi Hai Bà dấy binh, Lê Chân đem quân từ vùng biển về hội, góp sức đánh đuổi quân đô hộ.'],
      fact: 'Trang An Biên là tiền thân của thành phố Hải Phòng ngày nay. Đền Nghè ở Hải Phòng thờ nữ tướng Lê Chân; lễ hội diễn ra từ mùng 7 đến mùng 9 tháng Hai âm lịch, tưởng nhớ ngày sinh của bà (mùng 8 tháng Hai).',
      place: 'Đền Nghè (phường An Biên, Hải Phòng).' },
    { id: 'voichien', ch: 3, q: 'q19', img: 'dong_que', title: 'Voi chiến của Hai Bà', era: 'Lịch sử',
      story: ['Người Việt xưa thuần dưỡng voi để kéo gỗ, chở hàng và ra trận. Voi chiến to khỏe, xông vào trận thì quân giặc khiếp sợ.',
        'Tương truyền Hai Bà Trưng cưỡi voi chỉ huy nghĩa quân. Hình ảnh hai nữ tướng mặc giáp ngồi trên lưng voi đã đi vào tranh dân gian và lời ca của bao thế hệ.',
        'Về sau, nhiều anh hùng như Bà Triệu cũng cưỡi voi ra trận đánh giặc.'],
      fact: 'Tranh dân gian Đông Hồ (Bắc Ninh) có bức Hai Bà Trưng cưỡi voi ra trận rất quen thuộc với người Việt.',
      place: '' },
    { id: 'loithe', ch: 3, q: 'q20', img: 'den_san', title: 'Lời thề sông Hát', era: 'Lịch sử',
      story: ['Mùa xuân năm 40, Hai Bà Trưng lập đàn thề ở cửa sông Hát (Hát Môn), tế cáo trời đất, tổ tiên rồi dựng cờ khởi nghĩa.',
        'Lời thề được truyền lại trong Thiên Nam ngữ lục (thế kỷ XVII): "Một xin rửa sạch nước thù, Hai xin đem lại nghiệp xưa họ Hùng, Ba kẻo oan ức lòng chồng, Bốn xin vẻn vẹn sở công lênh này."',
        'Nghĩa quân khắp nơi kéo về hưởng ứng. Trong hàng tướng lĩnh có rất nhiều phụ nữ, như Lê Chân, Thánh Thiên, Bát Nàn.'],
      fact: 'Đền Hát Môn (Phúc Thọ, Hà Nội) là Di tích quốc gia đặc biệt, nơi tương truyền Hai Bà lập đàn thề. Lễ hội đền Hát Môn diễn ra ngày mùng 6 tháng Ba âm lịch và đã được ghi vào Danh mục Di sản văn hóa phi vật thể quốc gia.',
      place: 'Đền Hát Môn (Phúc Thọ, Hà Nội).' },
    { id: 'trungvuong', ch: 3, q: 'q23', img: 'san_trong', title: 'Hồi trống Mê Linh', era: 'Lịch sử',
      story: ['Nghĩa quân từ Hát Môn tiến đánh thành Luy Lâu, nơi đóng trị sở của quân đô hộ. Viên thái thú hoảng sợ bỏ thành chạy trốn.',
        'Chẳng bao lâu, nghĩa quân lấy được 65 thành trì. Trưng Trắc được tôn làm vua, đóng đô ở Mê Linh, sử gọi là Trưng Vương.',
        'Ba năm sau, quân đô hộ kéo sang đánh lớn. Hai Bà chỉ huy nghĩa quân chiến đấu anh dũng ở Lãng Bạc, Cấm Khê. Năm 43, thế giặc quá mạnh, Hai Bà hi sinh bên dòng sông Hát.'],
      fact: 'Cuộc khởi nghĩa Hai Bà Trưng (năm 40–43) là cuộc khởi nghĩa lớn đầu tiên của người Việt thời bị đô hộ. Nhiều nơi lập đền thờ Hai Bà: đền Hát Môn (Phúc Thọ), đền Hạ Lôi (Mê Linh), đền Đồng Nhân (quận Hai Bà Trưng, Hà Nội).',
      place: 'Đền Hát Môn, đền Hạ Lôi, đền Đồng Nhân (Hà Nội).' },

    // ---------------- cổ tích, phong tục (theo nhiệm vụ phụ) ----------------
    { id: 'tamcam', ch: 9, sq: 'sq_bong', img: 'hosen_den', title: 'Tấm Cám', era: 'Cổ tích',
      story: ['Tấm mồ côi mẹ, ở với dì ghẻ và em cùng cha khác mẹ là Cám. Tấm hiền lành, chăm chỉ, còn Cám lười biếng, hay tranh phần.',
        'Hôm hai chị em đi bắt tôm tép, Cám lừa Tấm đi gội đầu để trút hết giỏ của chị. Bụt hiện lên, bảo Tấm nuôi con cá bống còn sót lại. Ngày ngày Tấm để dành cơm, ra giếng gọi: "Bống bống bang bang, lên ăn cơm vàng cơm bạc nhà ta, chớ ăn cơm hẩm cháo hoa nhà người."',
        'Mẹ con Cám lén giết bống. Bụt bảo Tấm nhặt xương bống bỏ vào bốn chiếc hũ chôn ở chân giường. Đến ngày hội, xương bống hóa thành quần áo đẹp, đôi giày thêu, giúp Tấm đi hội và gặp nhà vua.',
        'Dù bị hãm hại nhiều lần, Tấm hóa thành chim vàng anh, cây xoan đào, khung cửi, rồi quả thị, cuối cùng trở lại làm người. Ở hiền thì gặp lành.'],
      fact: 'Tấm Cám là truyện cổ tích thần kỳ tiêu biểu của Việt Nam, gửi gắm niềm tin "ở hiền gặp lành". Câu "Thị ơi thị rụng bị bà, bà để bà ngửi chứ bà không ăn" trong truyện được nhiều thế hệ thuộc lòng.' },
    { id: 'cuoi', ch: 9, sq: 'sq_cuoi', img: 'dong_que', title: 'Chú Cuội cung trăng', era: 'Cổ tích',
      story: ['Cuội là anh tiều phu nổi tiếng hay nói dối. Một hôm vào rừng, Cuội thấy hổ mẹ lấy lá một cây đa nhai rồi mớm cho hổ con đã chết, hổ con sống lại. Cuội bèn đào cây đa thần về trồng ở nhà, dùng lá cứu được nhiều người.',
        'Cây đa thần có một điều kiêng: phải tưới bằng nước sạch, kẻo cây bay lên trời. Một hôm vợ Cuội quên lời dặn, tưới nhầm nước bẩn. Cây đa từ từ bật gốc bay lên.',
        'Cuội vừa về tới, vội lấy rìu móc vào rễ cây níu lại, nhưng cây cứ bay, đưa cả Cuội lên cung trăng. Từ đó, đêm rằm nhìn lên trăng, người ta thấy bóng Cuội ngồi dưới gốc đa.'],
      fact: 'Hình ảnh chú Cuội ngồi gốc cây đa gắn với Tết Trung thu rằm tháng Tám. Câu "nói dối như Cuội" cũng từ chuyện này mà ra.' },
    { id: 'traucau', ch: 9, sq: 'sq_trau_cau', img: 'cho_que', title: 'Sự tích trầu cau', era: 'Cổ tích',
      story: ['Ngày xưa có hai anh em họ Cao là Tân và Lang, giống nhau như đúc, thương nhau hết mực. Người anh lấy vợ, người em vẫn ở cùng nhà.',
        'Một lần buồn lòng, người em bỏ nhà ra đi, tới bờ suối thì ngồi khóc mãi rồi hóa thành cây cau. Người anh đi tìm em, kiệt sức ngã bên gốc cau, hóa thành tảng đá vôi. Người vợ đi tìm chồng, ôm tảng đá mà chết, hóa thành dây trầu quấn quanh.',
        'Vua Hùng đi qua, nghe chuyện, sai lấy lá trầu, quả cau nhai cùng một chút vôi thì thấy thơm cay, bã nhổ ra đỏ thắm. Vua cảm động trước tình anh em, nghĩa vợ chồng, truyền cho dân lấy trầu cau làm lễ trong cưới hỏi.'],
      fact: '"Miếng trầu là đầu câu chuyện": trầu cau có mặt trong lễ hỏi, lễ cưới, lễ hội. Dân ca Quan họ Bắc Ninh, với tục mời trầu của liền anh liền chị, được UNESCO ghi danh là Di sản văn hóa phi vật thể đại diện của nhân loại năm 2009.' },
    { id: 'thachsanh', ch: 9, sq: 'sq_gau', img: 'goc_da', title: 'Thạch Sanh', era: 'Cổ tích',
      story: ['Thạch Sanh mồ côi cha mẹ, sống một mình dưới gốc đa, ngày ngày đốn củi kiếm ăn, được thiên thần dạy cho võ nghệ và phép thần thông.',
        'Lý Thông, một kẻ bán rượu gian xảo, kết nghĩa anh em với Thạch Sanh rồi lừa chàng đi nộp mạng cho chằn tinh. Thạch Sanh giết được chằn tinh, Lý Thông lại cướp công. Chàng bắn đại bàng cứu công chúa, rồi bị Lý Thông lấp cửa hang.',
        'Bị hãm hại vào ngục, Thạch Sanh gảy cây đàn thần. Tiếng đàn kể lại nỗi oan, công chúa nghe thì khỏi bệnh câm. Nhà vua hiểu chuyện, gả công chúa cho Thạch Sanh.',
        'Khi quân mười tám nước chư hầu kéo sang, Thạch Sanh gảy đàn cho quân giặc bủn rủn, rồi đem niêu cơm thần đãi cả vạn quân. Niêu cơm bé xíu ăn mãi không hết, quân giặc cảm phục rút về.'],
      fact: 'Thạch Sanh là truyện cổ tích về người dũng sĩ thật thà, tốt bụng. Tiếng đàn và niêu cơm thần nói lên ước mơ của nhân dân: chính nghĩa thắng gian tà, và lòng yêu chuộng hòa bình.' },
    { id: 'caudoi', ch: 9, sq: 'sq_caudoi', img: 'cong_lang', title: 'Uống nước nhớ nguồn', era: 'Phong tục',
      story: ['Ngày Tết, ông đồ ngồi bên đường, bày mực tàu, giấy đỏ, viết câu đối cho người xin chữ. Nhà nào cũng mong có đôi câu đối đỏ treo bên bàn thờ tổ tiên.',
        'Câu đối là hai vế cân xứng, đối nhau từng chữ, gửi gắm điều tốt lành hoặc lời răn dạy con cháu.',
        'Lời dạy được nhắc nhiều nhất là "uống nước nhớ nguồn", "ăn quả nhớ kẻ trồng cây": sống hôm nay phải nhớ công ông cha đi trước.'],
      fact: 'Tục xin chữ đầu năm vẫn được giữ ở Văn Miếu – Quốc Tử Giám (Hà Nội) và nhiều nơi khác mỗi dịp Tết.',
      place: 'Văn Miếu – Quốc Tử Giám (Hà Nội).' }
  ];

  // ======================= DỮ LIỆU & MỞ KHÓA =======================
  const L = () => HK.QUESTS || [], qIdx = id => L().findIndex(q => q.id === id);
  const getS = () => (HK.game && HK.game.dbg && HK.game.dbg.save && HK.game.dbg.save()) || null;
  const sqDef = id => HK.SQ && HK.SQ.by && HK.SQ.by[id];
  const NAMES = { cotam: 'Cô Tấm', cuoi: 'Chú Cuội', quanho: 'Liền Chị Quan Họ', thachsanh: 'Thạch Sanh', thaydo: 'Thầy Đồ', mychau: 'Công Chúa Mỵ Châu', cutu: 'Cụ Từ Đền Thượng', laonong: 'Lão Nông' };
  const npcName = id => { const G = HK.game, n = G && G.npcs && G.npcs.find(n => n.id === id); return (n && n.name) || (HK.SQ && HK.SQ.names && HK.SQ.names[id]) || NAMES[id] || ''; };
  const mapName = m => (HK.MAPS && HK.MAPS[m || 'vanlang'] && HK.MAPS[m || 'vanlang'].name) || '';
  const SVW = 'Sử Việt';
  const chOfMap = m => ({ vanlang: 1, coloa: 2, melinh: 3, datrach: 4, bachdang: 5 })[m || 'vanlang'] || 6;
  // trang tự chép từ lời "Sử Việt" của nhiệm vụ chưa có trang soạn sẵn
  function autoPages() {
    const have = new Set(PAGES.filter(p => p.q).map(p => p.q)), out = [];
    for (const q of L()) {
      if (have.has(q.id)) continue;
      const sv = [...(q.intro || []), ...(q.done || [])].filter(l => l && l[0] === SVW).map(l => l[1]);
      if (sv.length) out.push({ id: 'auto_' + q.id, ch: chOfMap(q.map), q: q.id, img: '', title: q.name, era: 'Sử Việt', story: [], fact: sv.join(' '), auto: true });
    }
    return out;
  }
  function pages() {
    const list = [...PAGES, ...autoPages()].filter(p => (!p.q || qIdx(p.q) >= 0) && (!p.sq || sqDef(p.sq)));
    const ord = new Map(L().map((q, i) => [q.id, i]));
    list.sort((a, b) => (CH_ORDER.indexOf(a.ch) - CH_ORDER.indexOf(b.ch)) || ((a.q ? ord.get(a.q) : 1e4) - (b.q ? ord.get(b.q) : 1e4)) || (PAGES.indexOf(a) - PAGES.indexOf(b)));
    return list;
  }
  function isOpen(p, S) {
    if (p.fn) { try { return !!p.fn(S); } catch (e) { return false; } }
    if (!p.q && !p.sq) return true;
    if (!S) return false;
    if (p.q) return S.q && qIdx(p.q) < S.q.i;
    return !!(S.sq && S.sq.d && S.sq.d[p.sq]);
  }
  function hint(p) {
    if (p.hint) return p.hint;
    if (p.q) { const q = L()[qIdx(p.q)]; return q ? 'Hoàn thành nhiệm vụ chính «' + q.name + '»' + (mapName(q.map) ? ' ở ' + mapName(q.map) : '') + ' để chép trang này.' : ''; }
    if (p.sq) { const q = sqDef(p.sq), who = q && npcName(q.giver); return q ? 'Làm nhiệm vụ phụ «' + q.name + '»' + (who ? ' của ' + who : '') + (mapName(q.map) ? ' ở ' + mapName(q.map) : '') + ' để chép trang này.' : ''; }
    return '';
  }
  const svState = S => { if (!S.sv || typeof S.sv !== 'object') S.sv = { seen: [], read: [] }; S.sv.seen = S.sv.seen || []; S.sv.read = S.sv.read || []; return S.sv; };

  // ======================= GIAO DIỆN =======================
  const CSS = `
#bSuViet{position:relative}
#bSuViet .svDot{position:absolute;right:4px;top:4px;width:14px;height:14px;border-radius:50%;background:#e8402a;box-shadow:0 0 0 2px #2a0f0b,0 0 8px #ff7a4a;display:none}
#bSuViet.new .svDot{display:block}
#bSuViet.new{animation:svPulse 1.6s ease-in-out infinite}
@keyframes svPulse{50%{box-shadow:0 0 0 3px rgba(255,210,106,.55),0 0 18px rgba(255,190,80,.6)}}
#menu .mbtns.sv3{left:617px;width:234px}
#svBook{position:fixed;inset:0;z-index:28;display:flex;align-items:center;justify-content:center;box-sizing:border-box;background:rgba(12,5,3,.6);padding:max(8px,env(safe-area-inset-top,0px)) max(8px,env(safe-area-inset-right,0px)) max(8px,env(safe-area-inset-bottom,0px)) max(8px,env(safe-area-inset-left,0px));--paper:#f3e8cc;--paper2:#e9dab4;--ink:#2e1a0e;--ink2:#6a4a2c;--red:#9e2616;--gold:#c8923a}
#svBook[hidden]{display:none}
#svBook .svWrap{position:relative;box-sizing:border-box;width:min(1080px,100%);height:min(700px,calc(100vh - 16px));height:min(700px,calc(100dvh - 16px));display:flex;flex-direction:column;border-radius:6px;background:linear-gradient(180deg,#4a1e10,#2a0f0b);box-shadow:inset 0 0 0 2px #c8923a,inset 0 0 0 5px #2a0f0b,inset 0 0 0 6px rgba(240,200,120,.5),0 20px 60px rgba(0,0,0,.6);padding:10px;animation:svIn .28s ease}
@keyframes svIn{from{transform:translateY(16px) scale(.98);opacity:0}to{transform:none;opacity:1}}
#svBook .svHead{flex:none;display:flex;align-items:center;gap:12px;padding:4px 52px 8px 8px;color:#ffe2a0}
#svBook .svSeal{flex:none;width:40px;height:40px;border-radius:50%;background:var(--drum) center/cover,radial-gradient(circle,#e0a848,#7a4a14);box-shadow:0 0 0 2px #e8c070,0 0 12px rgba(255,190,80,.4)}
#svBook .svHead h2{margin:0;font:800 clamp(20px,2.6vw,28px)/1.1 var(--f-disp);color:#ffe2a0;text-shadow:0 2px 0 #3a0c06;letter-spacing:.02em}
#svBook .svHead span{display:block;font-size:12.5px;color:#e8c890;margin-top:2px}
#svBook .svX{position:absolute;right:14px;top:12px;width:38px;height:38px;border-radius:4px;transform:rotate(45deg);border:2px solid #e8c070;background:linear-gradient(135deg,#c0301c,#6a0e06);display:grid;place-items:center;padding:0}
#svBook .svX svg{transform:rotate(-45deg);width:20px;height:20px;stroke:#ffe2a0;stroke-width:2.6;stroke-linecap:round;fill:none}
#svBook .svBody{flex:1;min-height:0;display:flex;gap:0;border-radius:3px;overflow:hidden;background:var(--paper);box-shadow:inset 0 0 0 1px rgba(120,70,20,.35)}
#svBook .svToc{flex:none;width:min(300px,34%);overflow:auto;padding:12px 10px 16px;background:linear-gradient(90deg,var(--paper2),#efe1c0 88%,#d9c69a);border-right:1px solid rgba(120,70,20,.3);overscroll-behavior:contain}
#svBook .svCh{margin:12px 4px 6px;font:800 12px var(--f-body);letter-spacing:.08em;text-transform:uppercase;color:var(--red);display:flex;align-items:center;gap:8px}
#svBook .svCh:first-child{margin-top:2px}
#svBook .svCh::after{content:"";flex:1;height:1px;background:linear-gradient(90deg,rgba(158,38,22,.45),transparent)}
#svBook .svIt{display:flex;align-items:center;gap:8px;width:100%;text-align:left;border:0;background:none;padding:7px 8px;border-radius:4px;color:var(--ink);font:600 14px/1.3 var(--f-body);cursor:pointer;position:relative}
#svBook .svIt:hover{background:rgba(158,38,22,.08)}
#svBook .svIt[aria-current=true]{background:linear-gradient(90deg,rgba(158,38,22,.16),rgba(158,38,22,.04));box-shadow:inset 3px 0 0 var(--red)}
#svBook .svIt i{flex:none;width:22px;height:22px;border-radius:50%;display:grid;place-items:center;font:700 11px var(--f-body);font-style:normal;color:#fff4dc;background:#8a5a2a}
#svBook .svIt.lock{color:rgba(46,26,14,.45)}
#svBook .svIt.lock i{background:rgba(110,80,50,.35)}
#svBook .svIt.lock i svg{width:12px;height:12px;stroke:#f3e8cc;fill:none;stroke-width:2.4}
#svBook .svIt.new::after{content:"";position:absolute;right:8px;top:50%;width:8px;height:8px;margin-top:-4px;border-radius:50%;background:#e8402a}
#svBook .svPage{flex:1;min-width:0;display:flex;flex-direction:column;position:relative;background:radial-gradient(ellipse at 80% 100%,rgba(190,150,90,.18),transparent 60%),var(--paper)}
#svBook .svScroll{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain}
#svBook .svImg{position:relative;height:clamp(110px,28vh,230px);background:#6a4a2c center 40%/cover no-repeat}
#svBook .svImg::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(20,8,4,0) 35%,rgba(20,8,4,.72))}
#svBook .svImg.lock{filter:grayscale(1) blur(2px) brightness(.8)}
#svBook .svImg.none{background:linear-gradient(135deg,#7a2a18,#3a120a)}
#svBook .svImgT{position:absolute;left:clamp(14px,3vw,30px);right:16px;bottom:12px;z-index:1;color:#fff4dc}
#svBook .svImgT small{display:inline-block;padding:2px 10px;margin-bottom:5px;border-radius:2px;background:rgba(158,38,22,.88);font:700 11.5px var(--f-body);letter-spacing:.08em;text-transform:uppercase}
#svBook .svImgT h3{margin:0;font:800 clamp(22px,3.2vw,34px)/1.15 var(--f-disp);text-shadow:0 2px 6px rgba(0,0,0,.7);text-wrap:balance}
#svBook .svText{padding:16px clamp(16px,3.4vw,40px) 18px;max-width:760px;color:var(--ink)}
#svBook .svText p{margin:0 0 .85em;font:400 clamp(14.5px,1.5vw,16.5px)/1.72 var(--f-body)}
#svBook .svText p:first-child::first-letter{font:800 2.5em/1 var(--f-disp);float:left;margin:.06em .12em 0 0;color:var(--red)}
#svBook .svFact{position:relative;margin:16px 0 10px;padding:14px 16px 12px 58px;border-radius:4px;background:linear-gradient(180deg,#fff7e2,#f6e8c6);box-shadow:inset 0 0 0 1px rgba(158,38,22,.35),0 2px 0 rgba(120,70,20,.15)}
#svBook .svFact::before{content:"";position:absolute;left:12px;top:14px;width:34px;height:34px;border-radius:50%;background:var(--drum) center/cover,#c08a30;box-shadow:0 0 0 2px var(--red)}
#svBook .svFact b{display:block;font:800 13px var(--f-body);letter-spacing:.1em;text-transform:uppercase;color:var(--red);margin-bottom:3px}
#svBook .svFact p{margin:0;font:500 clamp(14px,1.4vw,15.5px)/1.6 var(--f-body);color:#3a2212}
#svBook .svFact p::first-letter{all:unset}
#svBook .svPlace{display:flex;gap:6px;font:500 13.5px/1.5 var(--f-body)!important;color:var(--ink2)}
#svBook .svPlace svg{flex:none;width:16px;height:16px;margin-top:2px;stroke:var(--red);fill:none;stroke-width:2}
#svBook .svPlace::first-letter{all:unset}
#svBook .svLock{padding:26px clamp(16px,3.4vw,40px);color:var(--ink2);font:500 15px/1.6 var(--f-body)}
#svBook .svLock b{display:block;font:800 18px var(--f-disp);color:var(--ink);margin-bottom:4px}
#svBook .svNav{flex:none;display:flex;align-items:center;gap:8px;padding:8px 12px;border-top:1px solid rgba(120,70,20,.25);background:linear-gradient(180deg,#efe1c0,#e6d4aa)}
#svBook .svNav button{border:1px solid rgba(120,70,20,.45);background:linear-gradient(180deg,#fff4d8,#ead6a6);color:var(--ink);border-radius:999px;padding:7px 14px;font:700 13.5px var(--f-body);white-space:nowrap}
#svBook .svNav button:disabled{opacity:.4;cursor:default}
#svBook .svNav .svListen{margin:0 auto;background:linear-gradient(180deg,#c0301c,#7a1408);color:#fff0c8;border-color:#e8c070;display:flex;align-items:center;gap:6px}
#svBook .svNav .svListen svg{width:16px;height:16px;fill:currentColor}
#svBook .svBack{display:none}
#svBook .svNav .svShow{display:flex;align-items:center;gap:6px}
#svBook .svNav .svShow svg{width:16px;height:16px;stroke:currentColor;fill:none;stroke-width:2}
#svBook .svBv{margin-left:auto;margin-right:40px;border:1px solid #e8c070;background:linear-gradient(180deg,#f8d878,#c8922a);color:#4a1408;border-radius:999px;padding:6px 14px;font:800 13px var(--f-body);white-space:nowrap;cursor:pointer}
#svBook .svHead{padding-right:12px}
#svBook .svEmpty{padding:30px;color:var(--ink2)}
@media (max-width:720px){
  #svBook{padding:0}
  #svBook .svWrap{width:100%;height:100vh;height:100dvh;border-radius:0;padding:6px}
  #svBook .svToc{width:100%;border-right:0}
  #svBook .svPage{display:none}
  #svBook.reading .svToc{display:none}
  #svBook.reading .svPage{display:flex}
  #svBook .svBack{display:inline-flex}
  #svBook .svNav button{padding:7px 11px;font-size:13px}
}
@media (max-height:460px){
  #svBook .svHead{padding-bottom:4px}#svBook .svSeal{width:30px;height:30px}#svBook .svHead span{display:inline;margin-left:8px}#svBook .svHead h2{display:inline}
  #svBook .svImg{height:96px}#svBook .svText{padding-top:10px}
}
@media (prefers-reduced-motion:reduce){#bSuViet.new{animation:none}#svBook .svWrap{animation:none}}
`;
  const ICO = {
    book: '<svg viewBox="0 0 24 24"><path d="M3 5.6c2.6-1.5 5.6-1.5 9 .6 3.4-2.1 6.4-2.1 9-.6v13.2c-2.6-1.4-5.6-1.4-9 .6-3.4-2-6.4-2-9-.6z"/><path d="M12 6.2v13.2"/></svg>',
    lock: '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    pin: '<svg viewBox="0 0 24 24"><path d="M12 21s-6-5.6-6-11a6 6 0 0 1 12 0c0 5.4-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M7 5v14l12-7z"/></svg>',
    stop: '<svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="1.5"/></svg>',
    show: '<svg viewBox="0 0 24 24"><circle cx="12" cy="7" r="3.2"/><path d="M7 21v-5a5 5 0 0 1 10 0v5M3 19c2 1.4 4 1.4 6 0s4-1.4 6 0 4 1.4 6 0"/></svg>'
  };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  let root = null, cur = null, list = [], inputWas = null, speaking = false;

  function injectCSS() { if (document.getElementById('svCss')) return; const st = document.createElement('style'); st.id = 'svCss'; st.textContent = CSS; document.head.appendChild(st); }
  function ensureUI() {
    if (root) return;
    injectCSS();
    root = document.createElement('div'); root.id = 'svBook'; root.hidden = true;
    root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Sổ Sử Việt');
    root.innerHTML = '<div class="svWrap"><header class="svHead"><div class="svSeal" aria-hidden="true"></div><div><h2>Sổ Sử Việt</h2><span id="svCount"></span></div>' +
      '<button class="svBv" type="button" title="Bảng vàng khoa thi Sử Việt">Bảng vàng</button><button class="svX" type="button" aria-label="Đóng sổ">' + ICO.x + '</button></header>' +
      '<div class="svBody"><nav class="svToc" id="svToc" aria-label="Mục lục"></nav><article class="svPage" id="svPage" aria-live="polite"></article></div></div>';
    document.body.appendChild(root);
    root.querySelector('.svX').onclick = close;
    root.querySelector('.svBv').onclick = () => { if (!HK.THI) return; close(); HK.THI.board(); };
    root.addEventListener('click', e => { if (e.target === root) close(); });
    root.addEventListener('pointerdown', e => e.stopPropagation());
    root.addEventListener('wheel', e => e.stopPropagation(), { passive: true });
    document.addEventListener('keydown', e => {
      if (root.hidden) return;
      if (e.key === 'Escape' || e.code === 'KeyJ') { e.preventDefault(); e.stopPropagation(); close(); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); e.stopPropagation(); step(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); e.stopPropagation(); step(-1); }
    }, true);
  }
  function addButton() {
    const box = document.querySelector('#menu .mbtns'); if (!box || document.getElementById('bSuViet')) return;
    injectCSS();
    const b = document.createElement('button'); b.className = 'ib'; b.id = 'bSuViet'; b.type = 'button'; b.title = 'Sổ Sử Việt (J)'; b.setAttribute('aria-label', 'Sổ Sử Việt');
    b.innerHTML = ICO.book + '<i class="svDot"></i>'; b.onclick = e => { e.stopPropagation(); toggle(); };
    box.prepend(b); box.classList.add('sv3');
  }

  function renderToc() {
    const S = getS(), sv = S ? svState(S) : { read: [] }, toc = root.querySelector('#svToc');
    list = pages(); let html = '', lastCh = null, n = 0, open = 0;
    for (const p of list) {
      if (p.ch !== lastCh) { html += '<div class="svCh">' + esc(CH[p.ch] || '') + '</div>'; lastCh = p.ch; }
      const ok = isOpen(p, S); if (p.ch) { n++; if (ok) open++; }
      const nw = ok && p.ch && !sv.read.includes(p.id);
      html += '<button type="button" class="svIt' + (ok ? '' : ' lock') + (nw ? ' new' : '') + '" data-id="' + esc(p.id) + '"' + (cur === p.id ? ' aria-current="true"' : '') + '>' +
        '<i>' + (ok ? (p.ch ? n : '✦') : ICO.lock) + '</i><span>' + (ok ? esc(p.title) : 'Trang chưa mở') + '</span></button>';
    }
    toc.innerHTML = html;
    toc.querySelectorAll('.svIt').forEach(b => b.onclick = () => show(b.dataset.id, true));
    root.querySelector('#svCount').textContent = 'Đã chép ' + open + '/' + n + ' trang' + (HK.THI ? ' · Học vị: ' + HK.THI.deg() : '');
  }
  function show(id, fromToc) {
    const p = list.find(p => p.id === id) || list[0]; if (!p) return;
    stopVoice(); cur = p.id;
    const S = getS(), ok = isOpen(p, S), pg = root.querySelector('#svPage'), i = list.indexOf(p);
    let body;
    if (ok) {
      body = '<div class="svImg' + (p.img ? '' : ' none') + '"' + (p.img ? ' style="background-image:url(' + IMG(p.img) + ')"' : '') + '><div class="svImgT"><small>' + esc(p.era || '') + '</small><h3>' + esc(p.title) + '</h3></div></div>' +
        '<div class="svText">' + (p.story || []).map(t => '<p>' + esc(t) + '</p>').join('') +
        (p.fact ? '<aside class="svFact"><b>Sử Việt</b><p>' + esc(p.fact) + '</p></aside>' : '') +
        (p.place ? '<p class="svPlace">' + ICO.pin + '<span><b>Nơi ghi dấu:</b> ' + esc(p.place) + '</span></p>' : '') + '</div>';
      if (S && p.ch) { const sv = svState(S); if (!sv.read.includes(p.id)) sv.read.push(p.id); }
    } else {
      body = '<div class="svImg lock' + (p.img ? '' : ' none') + '"' + (p.img ? ' style="background-image:url(' + IMG(p.img) + ')"' : '') + '><div class="svImgT"><small>' + esc(CH[p.ch] || '') + '</small><h3>Trang chưa mở</h3></div></div>' +
        '<div class="svLock"><b>Trang này còn trống.</b>' + esc(hint(p)) + '</div>';
    }
    pg.innerHTML = '<div class="svScroll">' + body + '</div><footer class="svNav"><button type="button" class="svBack">‹ Mục lục</button><button type="button" class="svPrev"' + (i <= 0 ? ' disabled' : '') + '>‹ Trước</button>' +
      '<button type="button" class="svListen"' + (ok ? '' : ' disabled') + '>' + ICO.play + '<span>Nghe kể</span></button>' +
      (ok && p.show && HK.MUAROI ? '<button type="button" class="svShow" title="Xem múa rối nước">' + ICO.show + '<span>Múa rối</span></button>' : '') + '<button type="button" class="svNext"' + (i >= list.length - 1 ? ' disabled' : '') + '>Sau ›</button></footer>';
    pg.querySelector('.svBack').onclick = () => { root.classList.remove('reading'); stopVoice(); };
    pg.querySelector('.svPrev').onclick = () => step(-1);
    pg.querySelector('.svNext').onclick = () => step(1);
    pg.querySelector('.svListen').onclick = () => (speaking ? stopVoice() : speak(p));
    const sh = pg.querySelector('.svShow'); if (sh) sh.onclick = () => { close(); HK.MUAROI.play(p.show); };
    root.classList.add('reading');
    if (HK.audio && HK.audio.play) HK.audio.play('click');
    renderToc(); badge();
    const it = root.querySelector('.svIt[aria-current=true]'); if (it && it.scrollIntoView) it.scrollIntoView({ block: 'nearest' });
  }
  function step(d) { const i = list.findIndex(p => p.id === cur); const p = list[i + d]; if (p) show(p.id); }
  function speak(p) {
    const A = HK.audio; if (!A || !A.say) return;
    if (HK.CFG && HK.CFG.voice === false) { if (HK.hud) HK.hud.toast('Giọng đọc đang tắt — bật lại trong Cài đặt.', 2200); return; }
    const txt = [p.title + '.', ...(p.story || []), p.fact ? 'Sử Việt. ' + p.fact : ''].join(' ');
    if (!A.say(txt, { id: 'gialang', sex: 'M' })) { if (HK.hud) HK.hud.toast('Máy này chưa có giọng đọc tiếng Việt.', 2200); return; }
    speaking = true; setListen(true);
    clearInterval(speak._t); speak._t = setInterval(() => { if (!A.speaking && !(window.speechSynthesis && window.speechSynthesis.speaking)) { speaking = false; setListen(false); clearInterval(speak._t); } }, 600);
  }
  function stopVoice() { if (speaking && HK.audio && HK.audio.hush) HK.audio.hush(); speaking = false; clearInterval(speak._t); setListen(false); }
  function setListen(on) { const b = root && root.querySelector('.svListen'); if (!b) return; b.innerHTML = (on ? ICO.stop : ICO.play) + '<span>' + (on ? 'Dừng' : 'Nghe kể') + '</span>'; }

  function open(id) {
    ensureUI(); if (!root.hidden) { if (id) show(id); return; }
    const S = getS(); list = pages();
    // mở vào trang mới nhất chưa đọc, không có thì trang vừa đọc / lời đầu sổ
    let pick = id;
    if (!pick && S) { const sv = svState(S), fresh = list.filter(p => p.ch && isOpen(p, S) && !sv.read.includes(p.id)); pick = fresh.length ? fresh[0].id : (cur || list[0] && list[0].id); }
    root.hidden = false; root.classList.remove('reading');
    if (HK.input) { inputWas = HK.input.enabled; HK.input.enabled = false; HK.input.keys && HK.input.keys.clear && HK.input.keys.clear(); }
    const narrow = !id && window.matchMedia && window.matchMedia('(max-width:720px)').matches;
    if (narrow) { cur = null; renderToc(); const it = pick && root.querySelector('.svIt[data-id="' + pick + '"]'); if (it && it.scrollIntoView) it.scrollIntoView({ block: 'nearest' }); }   // điện thoại dọc: mở vào mục lục
    else show(pick || (list[0] && list[0].id), false);
    if (HK.audio && HK.audio.play) HK.audio.play('open');
    const x = root.querySelector('.svX'); setTimeout(() => x && x.focus(), 30);
  }
  function close() {
    if (!root || root.hidden) return; stopVoice(); root.hidden = true;
    if (HK.input && inputWas !== null) HK.input.enabled = inputWas; inputWas = null;
    badge(); const b = document.getElementById('bSuViet'); if (b) b.focus();
  }
  function toggle() { if (root && !root.hidden) close(); else open(); }
  function badge() {
    const b = document.getElementById('bSuViet'), S = getS(); if (!b || !S) return;
    const sv = svState(S), any = pages().some(p => p.ch && isOpen(p, S) && !sv.read.includes(p.id));
    b.classList.toggle('new', any);
  }

  // ======================= BÁO TRANG MỚI =======================
  function tick() {
    const G = HK.game; if (!G || !G.started) return;
    addButton();
    const S = getS(); if (!S || !S.q) return;
    const first = !S.sv, sv = svState(S), HUD = HK.hud;
    const now = pages().filter(p => p.ch && isOpen(p, S)), fresh = now.filter(p => !sv.seen.includes(p.id));
    if (first) {
      sv.seen = now.map(p => p.id);
      if (HUD) HUD.log(now.length ? 'Bạn có cuốn Sổ Sử Việt, đã chép sẵn ' + now.length + ' trang từ những chuyện bạn từng nghe. Bấm nút sách cạnh bản đồ nhỏ (phím J) để đọc.' : 'Bạn có cuốn Sổ Sử Việt. Mỗi chuyện xưa nghe được sẽ được chép vào sổ — bấm nút sách cạnh bản đồ nhỏ (phím J).', 'loot');
      badge(); return;
    }
    if (!fresh.length || (HUD && (HUD.dlgOpen || HUD.askOpen))) return;   // đang hội thoại thì chờ xong mới báo
    for (const p of fresh) { sv.seen.push(p.id); if (HUD) HUD.log('Sổ Sử Việt chép thêm trang: «' + p.title + '». Bấm J để đọc.', 'loot'); }
    if (HUD && HUD.toast) HUD.toast('Sổ Sử Việt có trang mới: «' + fresh[fresh.length - 1].title + '»', 2600);
    badge();
  }
  setInterval(tick, 1500);
  if (HK.on) HK.on('key', k => { if (k === 'KeyJ' && HK.game && HK.game.started && !(HK.hud && (HK.hud.dlgOpen || HK.hud.askOpen))) toggle(); });

  HK.SUVIET = { pages, open, close, add(arr) { for (const p of arr || []) if (p && p.id && !PAGES.some(o => o.id === p.id)) PAGES.push(p); }, isOpen: p => isOpen(p, getS()) };
})(window.HK);
