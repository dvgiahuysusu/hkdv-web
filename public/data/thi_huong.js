/* =====================================================================
   thi_huong.js — KHOA THI SỬ VIỆT: Thi Hương · Thi Hội · Thi Đình · Bảng vàng
   - Đề lấy từ những trang Sổ Sử Việt người chơi đã mở (mỗi câu gắn một trang, có mức khó k = 1..3).
   - Trường thi: Thầy Đồ (Làng Văn Lang), Cụ Từ Đền Thượng (Thành Cổ Loa) — bấm vào NPC khi không có việc phụ.
   - Mỗi câu "một nén hương" (đồng hồ là nén hương cháy dần). Sai thì chỉ lại câu đúng và trang sổ để ôn.
   - Học vị: Tú tài → Cử nhân (thi Hương) → Trúng cách (thi Hội) → Tiến sĩ / Hoàng giáp / Đệ nhất giáp (thi Đình).
     Bảng vàng thi Đình mỗi tuần: ba người cao điểm nhất (đủ 13 câu đúng) là Trạng nguyên, Bảng nhãn, Thám hoa.
   - Lưu: S.thi = { deg, best:{huong,hoi,dinh}, day:{loại: 'YYYY-MM-DD'}, week:{id, score} }.
   - Bảng vàng chung: db 'bangvang/<id người xem>' (luật: mọi người đọc, mỗi người ghi bản của mình).
     Người xem không có quyền ghi (khách ngoài tổ chức) vẫn thi và giữ học vị trong bản lưu, chỉ không lên bảng chung.
   ===================================================================== */
(function (HK) {
  'use strict';
  // ======================= NGÂN HÀNG ĐỀ =======================
  // [trang, mức, câu hỏi, đáp án đúng, sai 1, sai 2, sai 3]
  const BANK = [
    ['vanlang', 1, 'Theo truyền thuyết, nước đầu tiên của người Việt tên là gì?', 'Văn Lang', 'Âu Lạc', 'Đại Việt', 'Vạn Xuân'],
    ['vanlang', 2, 'Kinh đô nước Văn Lang đặt ở đâu?', 'Phong Châu', 'Cổ Loa', 'Mê Linh', 'Thăng Long'],
    ['vanlang', 2, 'Nước Văn Lang chia làm bao nhiêu bộ?', 'Mười lăm bộ', 'Mười hai bộ', 'Mười tám bộ', 'Chín bộ'],
    ['vanlang', 3, 'Thời Văn Lang, con trai vua Hùng được gọi là gì?', 'Quan lang', 'Mỵ nương', 'Lạc tướng', 'Bồ chính'],
    ['vanlang', 3, 'Thời Hùng Vương gắn với nền văn hóa khảo cổ nào?', 'Văn hóa Đông Sơn', 'Văn hóa Sa Huỳnh', 'Văn hóa Óc Eo', 'Văn hóa Hòa Bình'],

    ['rongtien', 1, 'Lạc Long Quân thuộc dòng dõi nào?', 'Rồng', 'Tiên', 'Rùa', 'Phượng'],
    ['rongtien', 1, 'Mẹ Âu Cơ sinh ra một bọc bao nhiêu trứng?', 'Một trăm', 'Năm mươi', 'Mười tám', 'Một nghìn'],
    ['rongtien', 2, 'Lúc chia tay, bao nhiêu người con theo mẹ Âu Cơ lên núi?', 'Năm mươi', 'Một trăm', 'Ba mươi', 'Mười tám'],
    ['rongtien', 2, 'Hai tiếng "đồng bào" có nghĩa là gì?', 'Cùng một bọc', 'Cùng một làng', 'Cùng một họ', 'Cùng một nghề'],
    ['rongtien', 3, 'Sách Lĩnh Nam chích quái được biên soạn vào khoảng thế kỷ nào?', 'Thế kỷ XV', 'Thế kỷ X', 'Thế kỷ XIX', 'Thế kỷ III trước Công nguyên'],

    ['sontinh', 1, 'Sơn Tinh là chúa của vùng nào?', 'Vùng non cao', 'Vùng nước thẳm', 'Vùng biển Đông', 'Vùng đồng bằng'],
    ['sontinh', 1, 'Ai mang đủ sính lễ đến trước và rước được Mỵ Nương?', 'Sơn Tinh', 'Thủy Tinh', 'Cả hai cùng lúc', 'Không ai'],
    ['sontinh', 2, 'Lễ vật nào KHÔNG có trong sính lễ vua Hùng đòi?', 'Trâu chín sừng', 'Voi chín ngà', 'Gà chín cựa', 'Ngựa chín hồng mao'],
    ['sontinh', 2, 'Truyện Sơn Tinh, Thủy Tinh phản ánh việc gì của người Việt cổ?', 'Đắp đê chống lũ', 'Đúc trống đồng', 'Đi buôn đường biển', 'Xây thành đắp lũy'],
    ['sontinh', 3, 'Sơn Tinh được thờ là Đức Thánh Tản Viên ở núi nào?', 'Núi Ba Vì', 'Núi Nghĩa Lĩnh', 'Núi Sóc', 'Núi Tam Đảo'],

    ['banhchung', 1, 'Ai là người làm ra bánh chưng, bánh giầy?', 'Lang Liêu', 'Thánh Gióng', 'Chử Đồng Tử', 'Thạch Sanh'],
    ['banhchung', 1, 'Thần báo mộng cho Lang Liêu rằng thứ gì quý nhất trong trời đất?', 'Hạt gạo', 'Vàng bạc', 'Ngọc trai', 'Ngà voi'],
    ['banhchung', 2, 'Bánh chưng hình vuông tượng trưng cho gì?', 'Đất', 'Trời', 'Núi', 'Biển'],
    ['banhchung', 2, 'Bánh giầy hình tròn tượng trưng cho gì?', 'Trời', 'Đất', 'Giếng nước', 'Mặt trống'],
    ['banhchung', 3, 'Lang Liêu là con thứ mấy của vua Hùng?', 'Thứ mười tám', 'Thứ sáu', 'Con trưởng', 'Thứ ba'],

    ['giosto', 1, 'Giỗ Tổ Hùng Vương vào ngày nào âm lịch?', 'Mùng 10 tháng 3', 'Rằm tháng 8', 'Mùng 1 tháng Giêng', 'Mùng 5 tháng 5'],
    ['giosto', 2, 'Đền Hùng nằm trên núi nào?', 'Núi Nghĩa Lĩnh', 'Núi Ba Vì', 'Núi Sóc', 'Núi Thất Diệu'],
    ['giosto', 2, 'Đền Hùng thuộc tỉnh nào ngày nay?', 'Phú Thọ', 'Hà Nam', 'Thanh Hóa', 'Bắc Ninh'],
    ['giosto', 3, 'UNESCO ghi danh "Tín ngưỡng thờ cúng Hùng Vương ở Phú Thọ" vào năm nào?', 'Năm 2012', 'Năm 2010', 'Năm 2003', 'Năm 2016'],

    ['thanhgiong', 1, 'Thánh Gióng quê ở làng nào?', 'Làng Phù Đổng', 'Làng Chử Xá', 'Làng Hát Môn', 'Làng An Biên'],
    ['thanhgiong', 1, 'Khi roi sắt gãy, Gióng nhổ gì để đánh giặc?', 'Những bụi tre', 'Cây đa cổ thụ', 'Tảng đá núi', 'Cột cờ'],
    ['thanhgiong', 2, 'Ai đã góp gạo nuôi Gióng lớn lên?', 'Bà con cả làng', 'Nhà vua', 'Sứ giả', 'Thần núi'],
    ['thanhgiong', 2, 'Thắng giặc, Gióng phi ngựa lên núi nào rồi bay về trời?', 'Núi Sóc', 'Núi Ba Vì', 'Núi Nghĩa Lĩnh', 'Núi Thất Diệu'],
    ['thanhgiong', 2, 'Vua phong Gióng là gì?', 'Phù Đổng Thiên Vương', 'An Dương Vương', 'Tản Viên Sơn Thánh', 'Trưng Vương'],
    ['thanhgiong', 3, 'Hội Gióng ở đền Phù Đổng và đền Sóc được UNESCO ghi danh năm nào?', 'Năm 2010', 'Năm 2012', 'Năm 2009', 'Năm 2003'],

    ['trenga', 1, 'Tre đằng ngà có màu gì?', 'Vàng óng', 'Đỏ thẫm', 'Tím biếc', 'Đen tuyền'],
    ['trenga', 2, 'Theo truyền thuyết, vì sao tre đằng ngà có màu vàng?', 'Bị lửa ngựa sắt của Gióng táp vào', 'Được sơn son thếp vàng', 'Vì nắng hạn nhiều năm', 'Vì mọc trên đất vàng'],
    ['trenga', 3, 'Làng bị lửa ngựa Gióng thiêu cháy về sau được gọi là gì?', 'Làng Cháy', 'Làng Gióng', 'Làng Tre', 'Làng Lửa'],

    ['trongdong', 1, 'Chính giữa mặt trống đồng Đông Sơn là hình gì?', 'Ngôi sao nhiều cánh', 'Con rồng', 'Bông sen', 'Mặt người'],
    ['trongdong', 2, 'Loài chim nào bay quanh mặt trống đồng?', 'Chim Lạc', 'Chim phượng', 'Chim én', 'Chim đại bàng'],
    ['trongdong', 2, 'Trống đồng Ngọc Lũ đang được lưu giữ ở đâu?', 'Bảo tàng Lịch sử Quốc gia', 'Đền Hùng', 'Đền Thượng Cổ Loa', 'Văn Miếu'],
    ['trongdong', 3, 'Văn hóa Đông Sơn được đặt tên theo làng Đông Sơn ở tỉnh nào?', 'Thanh Hóa', 'Hà Nam', 'Phú Thọ', 'Nghệ An'],
    ['trongdong', 3, 'Mặt trống Ngọc Lũ có ngôi sao bao nhiêu cánh?', 'Mười bốn cánh', 'Mười hai cánh', 'Tám cánh', 'Mười sáu cánh'],

    ['chudongtu', 1, 'Chử Đồng Tử kết duyên với công chúa nào?', 'Tiên Dung', 'Mỵ Nương', 'Mỵ Châu', 'Âu Cơ'],
    ['chudongtu', 2, 'Hai cha con họ Chử nghèo đến mức nào?', 'Chỉ có chung một cái khố', 'Không có nhà để ở', 'Phải bán cả thuyền', 'Chỉ còn một bát gạo'],
    ['chudongtu', 2, '"Tứ bất tử" gồm Tản Viên, Thánh Gióng, Chử Đồng Tử và ai?', 'Mẫu Liễu Hạnh', 'Lạc Long Quân', 'An Dương Vương', 'Lang Liêu'],
    ['chudongtu', 3, 'Đền Đa Hòa và đền Dạ Trạch thờ Chử Đồng Tử ở tỉnh nào?', 'Hưng Yên', 'Phú Thọ', 'Thái Bình', 'Bắc Ninh'],

    ['tendong', 1, 'Mũi tên đồng Cổ Loa có mấy cạnh?', 'Ba cạnh', 'Hai cạnh', 'Bốn cạnh', 'Sáu cạnh'],
    ['tendong', 2, 'Quân Âu Lạc nổi tiếng giỏi dùng loại vũ khí nào?', 'Nỏ', 'Giáo dài', 'Song đao', 'Thuẫn đồng'],
    ['tendong', 2, 'Kho mũi tên đồng ở khu Cầu Vực (Cổ Loa) được tìm thấy năm nào?', 'Năm 1959', 'Năm 1982', 'Năm 1924', 'Năm 1975'],

    ['aulac', 1, 'Ai là người lập nên nước Âu Lạc?', 'Thục Phán', 'Lạc Long Quân', 'Lang Liêu', 'Cao Lỗ'],
    ['aulac', 2, 'Thục Phán xưng hiệu là gì?', 'An Dương Vương', 'Trưng Vương', 'Hùng Vương', 'Thiên Vương'],
    ['aulac', 2, 'Thành Cổ Loa còn được gọi là gì vì xoáy tròn như vỏ ốc?', 'Loa Thành', 'Thăng Long', 'Hoa Lư', 'Luy Lâu'],
    ['aulac', 2, 'Nước Âu Lạc là sự hợp nhất giữa người Âu Việt và người nào?', 'Lạc Việt', 'Phù Nam', 'Lâm Ấp', 'Chân Lạp'],
    ['aulac', 3, 'Ba vòng thành Cổ Loa dài tổng cộng khoảng bao nhiêu?', 'Khoảng 16 km', 'Khoảng 3 km', 'Khoảng 50 km', 'Khoảng 100 km'],
    ['aulac', 3, 'Theo sử cũ, nước Âu Lạc ra đời vào khoảng thời gian nào?', 'Thế kỷ III trước Công nguyên', 'Thế kỷ I sau Công nguyên', 'Thế kỷ X', 'Thế kỷ XV'],

    ['ruavang', 1, 'Ai giúp An Dương Vương xây xong thành Cổ Loa?', 'Rùa Vàng', 'Rồng Vàng', 'Thánh Gióng', 'Sơn Tinh'],
    ['ruavang', 2, 'Rùa Vàng tự xưng là sứ giả nào?', 'Sứ Thanh Giang', 'Sứ Long Vương', 'Sứ Thủy Tề', 'Sứ Bạch Hạc'],
    ['ruavang', 2, 'Lúc từ biệt, Rùa Vàng trao cho vua vật gì để làm lẫy nỏ?', 'Một chiếc móng', 'Một mảnh mai rùa', 'Một viên ngọc', 'Một thanh gươm'],
    ['ruavang', 3, 'Lễ hội Cổ Loa mở vào ngày nào âm lịch?', 'Mùng 6 tháng Giêng', 'Mùng 10 tháng 3', 'Rằm tháng 8', 'Mùng 6 tháng 3'],

    ['nothan', 1, 'Ai giúp An Dương Vương chế ra nỏ liên châu?', 'Tướng Cao Lỗ', 'Nữ tướng Lê Chân', 'Lang Liêu', 'Thạch Sanh'],
    ['nothan', 2, 'Nỏ liên châu đặc biệt ở điểm nào?', 'Một lần bắn ra nhiều mũi tên', 'Bắn xa nghìn dặm', 'Tự bắn không cần người', 'Làm bằng vàng'],
    ['nothan', 2, 'Chuyện nỏ thần để lại bài học gì?', 'Phải luôn cảnh giác khi giữ nước', 'Phải xây thành thật cao', 'Phải có thật nhiều vàng', 'Phải dời đô thường xuyên'],

    ['mychau', 1, 'Mỵ Châu là con gái của ai?', 'An Dương Vương', 'Vua Hùng thứ mười tám', 'Tướng Cao Lỗ', 'Lạc Long Quân'],
    ['mychau', 2, 'Trên đường chạy, Mỵ Châu rắc gì để làm dấu?', 'Lông ngỗng', 'Hạt thóc', 'Cánh hoa sen', 'Lá trầu'],
    ['mychau', 2, 'Theo truyền thuyết, máu Mỵ Châu chảy xuống biển hóa thành gì?', 'Ngọc trai', 'San hô', 'Hoa đào', 'Ngọc bích'],
    ['mychau', 3, 'Đền Cuông thờ An Dương Vương ở tỉnh nào?', 'Nghệ An', 'Hà Nội', 'Phú Thọ', 'Thanh Hóa'],

    ['gatrang', 2, 'Yêu tinh đầu sỏ phá thành Cổ Loa là con vật gì hóa tinh?', 'Gà trắng', 'Cáo chín đuôi', 'Rắn hổ mang', 'Hổ trắng'],
    ['gatrang', 2, 'Thành Cổ Loa được đắp chủ yếu bằng gì?', 'Đất', 'Đá ong', 'Gạch nung', 'Gỗ lim'],
    ['gatrang', 3, 'Gà tinh ẩn trên núi nào?', 'Núi Thất Diệu', 'Núi Nghĩa Lĩnh', 'Núi Sóc', 'Núi Ba Vì'],

    ['luoicay', 1, 'Người Âu Lạc đúc lưỡi cày bằng gì?', 'Đồng', 'Vàng', 'Đá', 'Gỗ'],
    ['luoicay', 2, 'Trống đồng Cổ Loa được tìm thấy năm nào?', 'Năm 1982', 'Năm 1959', 'Năm 1924', 'Năm 2005'],
    ['luoicay', 3, 'Trong lòng trống đồng Cổ Loa chứa khoảng bao nhiêu hiện vật đồng?', 'Hơn hai trăm', 'Năm chiếc', 'Hai mươi', 'Hơn năm nghìn'],

    ['melinh', 1, 'Hai Bà Trưng quê ở đất nào?', 'Mê Linh', 'Cổ Loa', 'Phong Châu', 'An Biên'],
    ['melinh', 2, 'Chồng bà Trưng Trắc là ai?', 'Thi Sách', 'Lý Thông', 'Cao Lỗ', 'Chử Đồng Tử'],
    ['melinh', 2, 'Quan đô hộ bắt dân nộp những sản vật quý nào?', 'Ngà voi, sừng tê, ngọc trai', 'Lụa là, gấm vóc', 'Sắt thép, đồng đỏ', 'Trâu bò, ngựa'],

    ['lechan', 1, 'Lê Chân là ai?', 'Nữ tướng của Hai Bà Trưng', 'Vợ của An Dương Vương', 'Mẹ của Thánh Gióng', 'Con gái vua Hùng'],
    ['lechan', 2, 'Trang An Biên do Lê Chân lập là tiền thân của thành phố nào?', 'Hải Phòng', 'Hà Nội', 'Nam Định', 'Hạ Long'],
    ['lechan', 3, 'Đền Nghè ở Hải Phòng thờ ai?', 'Nữ tướng Lê Chân', 'Bà Trưng Trắc', 'Bà Triệu', 'Thánh Gióng'],

    ['voichien', 1, 'Hai Bà Trưng cưỡi con vật gì ra trận?', 'Voi', 'Ngựa', 'Trâu', 'Hổ'],
    ['voichien', 3, 'Về sau, nữ anh hùng nào cũng cưỡi voi ra trận đánh giặc?', 'Bà Triệu', 'Mỵ Châu', 'Tiên Dung', 'Âu Cơ'],

    ['loithe', 1, 'Hai Bà Trưng phất cờ khởi nghĩa vào năm nào?', 'Năm 40', 'Năm 938', 'Năm 1010', 'Năm 248'],
    ['loithe', 2, 'Hai Bà lập đàn thề ở đâu?', 'Hát Môn', 'Cổ Loa', 'Bạch Đằng', 'Chi Lăng'],
    ['loithe', 2, 'Điều thề thứ nhất của Hai Bà là gì?', 'Rửa sạch nước thù', 'Xây lại thành Cổ Loa', 'Tìm lại nỏ thần', 'Dời đô về Phong Châu'],
    ['loithe', 3, 'Lời thề của Hai Bà được chép trong sách nào?', 'Thiên Nam ngữ lục', 'Lĩnh Nam chích quái', 'Bình Ngô đại cáo', 'Truyện Kiều'],
    ['loithe', 3, 'Lễ hội đền Hát Môn diễn ra vào ngày nào âm lịch?', 'Mùng 6 tháng Ba', 'Mùng 10 tháng Ba', 'Mùng 6 tháng Giêng', 'Rằm tháng Bảy'],

    ['trungvuong', 2, 'Nghĩa quân Hai Bà Trưng lấy được bao nhiêu thành trì?', 'Sáu mươi lăm', 'Mười lăm', 'Một trăm', 'Ba mươi sáu'],
    ['trungvuong', 2, 'Trưng Trắc lên ngôi vua, đóng đô ở đâu?', 'Mê Linh', 'Cổ Loa', 'Hoa Lư', 'Thăng Long'],
    ['trungvuong', 3, 'Thành Luy Lâu thời Hai Bà Trưng là gì?', 'Nơi đóng trị sở của quân đô hộ', 'Kinh đô Văn Lang', 'Quê của Lê Chân', 'Đền thờ Hai Bà'],
    ['trungvuong', 3, 'Năm 43, Hai Bà hi sinh bên dòng sông nào?', 'Sông Hát', 'Sông Bạch Đằng', 'Sông Hương', 'Sông Cầu'],

    ['tamcam', 1, 'Bụt bảo Tấm nuôi con vật gì?', 'Cá bống', 'Cá chép', 'Chim sẻ', 'Con mèo'],
    ['tamcam', 2, 'Tấm hóa thân thành những gì trước khi trở lại làm người?', 'Chim vàng anh, cây xoan đào, khung cửi, quả thị', 'Hoa sen, hoa súng, hoa đào, hoa mai', 'Chim én, chim sẻ, chim cò, chim công', 'Cây đa, cây tre, cây cau, cây chuối'],
    ['tamcam', 2, 'Truyện Tấm Cám gửi gắm niềm tin gì?', 'Ở hiền gặp lành', 'Có chí thì nên', 'Tốt gỗ hơn tốt nước sơn', 'Một cây làm chẳng nên non'],

    ['cuoi', 1, 'Chú Cuội bay lên cung trăng cùng với cây gì?', 'Cây đa', 'Cây đào', 'Cây tre', 'Cây cau'],
    ['cuoi', 1, 'Hình ảnh chú Cuội gắn với Tết nào?', 'Tết Trung thu', 'Tết Nguyên đán', 'Tết Đoan ngọ', 'Tết Hàn thực'],
    ['cuoi', 2, 'Vì sao cây đa thần bay lên trời?', 'Bị tưới nhầm nước bẩn', 'Bị chặt mất rễ', 'Bị gió bão cuốn', 'Thần núi đòi lại'],

    ['traucau', 1, 'Sự tích trầu cau ca ngợi tình cảm nào?', 'Tình anh em, nghĩa vợ chồng', 'Tình cha con', 'Nghĩa thầy trò', 'Nghĩa vua tôi'],
    ['traucau', 2, 'Trong truyện, người anh hóa thành gì?', 'Tảng đá vôi', 'Cây cau', 'Dây trầu', 'Con chim'],
    ['traucau', 3, 'Dân ca Quan họ Bắc Ninh được UNESCO ghi danh năm nào?', 'Năm 2009', 'Năm 2012', 'Năm 2003', 'Năm 2017'],

    ['thachsanh', 1, 'Thạch Sanh sống ở đâu?', 'Dưới gốc đa', 'Trong cung vua', 'Trên chiếc thuyền', 'Trong hang đá'],
    ['thachsanh', 2, 'Ai nhiều lần cướp công Thạch Sanh?', 'Lý Thông', 'Chú Cuội', 'Mụ dì ghẻ', 'Thủy Tinh'],
    ['thachsanh', 2, 'Niêu cơm thần của Thạch Sanh có gì kỳ lạ?', 'Ăn mãi không hết', 'Tự nấu chín', 'Biết nói tiếng người', 'Bay được lên trời'],

    ['caudoi', 1, 'Điền vào câu: "Uống nước ... nguồn"', 'nhớ', 'tìm', 'về', 'ngược'],
    ['caudoi', 2, 'Câu đối Tết thường được viết trên giấy màu gì?', 'Màu đỏ', 'Màu xanh', 'Màu trắng', 'Màu đen'],

    ['khoacu', 2, 'Văn Miếu ở Thăng Long được dựng vào năm nào?', 'Năm 1070', 'Năm 1010', 'Năm 938', 'Năm 1428'],
    ['khoacu', 2, 'Ba người đỗ cao nhất kỳ thi Đình gọi là gì?', 'Trạng nguyên, Bảng nhãn, Thám hoa', 'Tú tài, Cử nhân, Tiến sĩ', 'Lạc hầu, Lạc tướng, Bồ chính', 'Hương cống, Sinh đồ, Cống sĩ'],
    ['khoacu', 3, 'Văn Miếu – Quốc Tử Giám hiện còn bao nhiêu bia tiến sĩ?', '82 bia', '100 bia', '36 bia', '54 bia'],
    ['khoacu', 3, 'Khoa thi đầu tiên ở nước ta được mở vào năm nào?', 'Năm 1075', 'Năm 1070', 'Năm 1010', 'Năm 1442'],

    ['muaroi', 1, 'Nhân vật mở màn các buổi múa rối nước là ai?', 'Chú Tễu', 'Chú Cuội', 'Thạch Sanh', 'Lý Thông'],
    ['muaroi', 2, 'Sân khấu múa rối nước được gọi là gì?', 'Thủy đình', 'Đình làng', 'Lầu nỏ', 'Thủy cung'],
    ['muaroi', 3, 'Con rối nước thường được tạc bằng gỗ gì cho nhẹ?', 'Gỗ sung', 'Gỗ lim', 'Gỗ trầm hương', 'Gỗ nghiến'],
    ['muaroi', 3, 'Dấu tích sớm nhất về múa rối nước được khắc trên bia nào?', 'Bia Sùng Thiện Diên Linh', 'Bia tiến sĩ Văn Miếu', 'Cột đá thề Đền Hùng', 'Bia Vĩnh Lăng']
  ].map((r, i) => ({ id: 'c' + i, p: r[0], k: r[1], q: r[2], a: r[3], w: r.slice(4) }));

  // trang sổ mới cho khoa cử
  if (HK.SUVIET) HK.SUVIET.add([
    { id: 'khoacu', ch: 9, img: 'den_trong', title: 'Khoa cử và Văn Miếu', era: 'Lịch sử', show: 'vinhquy',
      fn: S => !!(S && S.thi && S.thi.deg >= 1), hint: 'Đỗ Tú tài trong Khoa thi Hương (19 giờ thứ Ba, thứ Tư, thứ Năm, báo danh với Thầy Đồ ở Làng Văn Lang) để chép trang này.',
      story: ['Năm 1070, vua Lý Thánh Tông cho dựng Văn Miếu ở kinh thành Thăng Long. Năm 1075, triều Lý mở khoa thi đầu tiên để chọn người tài, Lê Văn Thịnh đỗ đầu. Năm sau, Quốc Tử Giám được lập, được xem là trường đại học đầu tiên của nước ta.',
        'Thi cử xưa có ba bậc. Thi Hương mở ở các vùng, người đỗ gọi là Tú tài, Cử nhân. Thi Hội mở ở kinh đô; ai đỗ thi Hội được vào thi Đình trong cung, do vua ra đề. Ba người đỗ cao nhất thi Đình là Trạng nguyên, Bảng nhãn, Thám hoa.',
        'Người đỗ đạt được vua ban áo mũ, rồi về làng trong lễ vinh quy bái tổ: cả làng ra đón, tân khoa vào đình lạy tạ tổ tiên và thầy dạy.',
        'Trường thi Sử Việt trong game mượn lối thi ấy để người chơi ôn lại chuyện xưa: thi đỗ là nhớ được cội nguồn.'],
      fact: 'Văn Miếu – Quốc Tử Giám còn 82 bia tiến sĩ ghi tên người đỗ các khoa thi từ năm 1442 đến năm 1779. Năm 2010, 82 bia được UNESCO ghi danh là Di sản tư liệu trong Chương trình Ký ức Thế giới. Khoa thi Nho học cuối cùng ở nước ta diễn ra năm 1919.',
      place: 'Văn Miếu – Quốc Tử Giám (Hà Nội).' }
  ]);

  // ======================= LUẬT THI =======================
  const DEG = ['Chưa đỗ', 'Tú tài', 'Cử nhân', 'Trúng cách', 'Tiến sĩ', 'Hoàng giáp', 'Đệ nhất giáp'];
  const DEG_NOTE = ['', 'đỗ thi Hương', 'đỗ cao thi Hương', 'đỗ thi Hội', 'đỗ thi Đình', 'đỗ thi Đình hạng nhì', 'đỗ thi Đình hạng nhất'];
  const TAMKHOI = ['Trạng nguyên', 'Bảng nhãn', 'Thám hoa'];
  const EXAMS = {
    luyen: { name: 'Luyện thi', n: 10, sec: 20, ks: [1, 1, 1, 2, 2, 2, 2, 2, 3, 3], pages: 6, needDeg: 0,
      rule: '10 câu · mỗi câu một nén hương 20 giây', pass: [], passTxt: 'Đề lấy từ những trang Sổ Sử Việt bạn đã chép. Ôn bài, không tính học vị.' }
  };
  const REWARD = { 1: [300, 100], 2: [600, 200], 3: [1200, 400], 4: [2500, 800], 5: [4000, 1200], 6: [6000, 2000] };
  const HALL = {
    thaydo: { title: 'Lớp học Văn Lang', who: 'Thầy Đồ', greet: 'Học thì phải thi, thi thì phải nhớ. Khoa thi Hương mở lúc 19 giờ thứ Ba, thứ Tư, thứ Năm ở Trường Thi Hương, tới giờ ta đưa sĩ tử vào; ngày thường người cứ ngồi đây luyện đề cho quen tay.' },
    quantruong: { title: 'Trường Thi Hương', who: 'Quan Chủ Khảo', greet: 'Trường thi giữ phép nghiêm: báo danh đúng giờ, mặc áo dài, ngồi đúng số báo danh, không mang sách vở. Trống điểm là phát đề, mọi sĩ tử cùng một đề.' },
    cutu: { title: 'Lớp ôn Loa Thành', who: 'Cụ Từ Đền Thượng', greet: 'Lão giữ đền ba mươi năm, chuyện xưa thuộc lòng cả. Người muốn ôn thì ngồi xuống, lão đọc đề cho mà làm. Muốn dự khoa thi Hương thì về Làng Văn Lang gặp Thầy Đồ.' }
  };

  const getS = () => (HK.game && HK.game.dbg && HK.game.dbg.save && HK.game.dbg.save()) || null;
  const api = () => HK.SQ && HK.SQ.api;
  const thiState = S => { if (!S.thi || typeof S.thi !== 'object') S.thi = {}; const t = S.thi; t.deg = t.deg || 0; t.best = t.best || {}; t.day = t.day || {}; t.week = t.week || {}; return t; };
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  function weekId(d) {
    d = d || new Date(); const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const day = t.getUTCDay() || 7;
    t.setUTCDate(t.getUTCDate() + 4 - day); const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
    return t.getUTCFullYear() + '-T' + String(Math.ceil(((t - y0) / 864e5 + 1) / 7)).padStart(2, '0');
  }
  const openPages = S => (HK.SUVIET ? HK.SUVIET.pages().filter(p => p.ch !== 0 && HK.SUVIET.isOpen(p)) : []);
  const pageById = id => (HK.SUVIET ? HK.SUVIET.pages().find(p => p.id === id) : null);
  const pool = S => { const ids = new Set(openPages(S).map(p => p.id)); return BANK.filter(c => ids.has(c.p)); };
  function eligible(type, S) {
    const E = EXAMS[type], t = thiState(S), np = new Set(pool(S).map(c => c.p)).size;
    if (t.deg < E.needDeg) return { ok: false, why: 'Cần đỗ ' + DEG[E.needDeg] + ' trước.' };
    if (np < E.pages) return { ok: false, why: 'Cần chép ít nhất ' + E.pages + ' trang Sổ Sử Việt (đã có ' + np + ').' };
    if (pool(S).length < E.n) return { ok: false, why: 'Sổ chưa đủ chuyện để ra đề.' };
    return { ok: true };
  }
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function makePaper(type, S) {
    const E = EXAMS[type], all = shuffle(pool(S).slice()), t = thiState(S), recent = new Set(t.recent || []), used = new Set(), out = [];
    // ưu tiên câu chưa gặp gần đây, đúng mức khó; mỗi trang tối đa 2 câu
    const perPage = {};
    for (const k of E.ks) {
      const pick = c => !used.has(c.id) && (perPage[c.p] || 0) < 2;
      let c = all.find(c => pick(c) && c.k === k && !recent.has(c.id)) || all.find(c => pick(c) && c.k === k) ||
        all.find(c => pick(c) && Math.abs(c.k - k) === 1) || all.find(c => !used.has(c.id));
      if (!c) break; used.add(c.id); perPage[c.p] = (perPage[c.p] || 0) + 1; out.push(c);
    }
    t.recent = [...out.map(c => c.id), ...(t.recent || [])].slice(0, 40);
    return shuffle(out).map(c => ({ c, opts: shuffle([c.a, ...c.w]) }));
  }

  // ======================= BẢNG VÀNG (db) =======================
  const BV = { db: null, uid: null, can: null, ready: null };
  BV.init = function () {
    if (BV.ready) return BV.ready;
    BV.ready = (async () => {
      try {
        if (!window.claude || !claude.use) return;
        const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
        if (!db || !user) return;
        BV.db = db; BV.uid = await user.id(); BV.can = await user.can('data.write');
      } catch (e) { console.warn('bangvang', e); }
    })();
    return BV.ready;
  };
  BV.canWrite = () => !!(BV.db && BV.uid && BV.can !== false);
  BV.write = async function (patch) {
    await BV.init(); if (!BV.canWrite()) return false;
    try {
      const ref = BV.db.doc('bangvang/' + BV.uid), snap = await ref.get(), old = snap.exists ? (snap.data() || {}) : {};
      const doc = Object.assign({}, old, patch);
      if (old.deg > (patch.deg || 0)) { doc.deg = old.deg; doc.degName = old.degName; doc.degChar = old.degChar; }
      if (old.week === patch.week && (old.score || 0) > (patch.score || 0)) { doc.score = old.score; doc.correct = old.correct; doc.name = old.name; doc.fac = old.fac; doc.st = old.st; }
      doc.t = Date.now(); await ref.set(doc); return true;
    } catch (e) { if (e && (e.code === 'invalid_argument' || e.code === 'not_granted')) BV.can = false; console.warn('bangvang write', e); return false; }
  };
  BV.top = async function (mode) {
    await BV.init(); if (!BV.db) return null;
    try {
      const col = BV.db.collection('bangvang');
      if (mode === 'kt') {
        const last = await col.orderBy('ktSid', 'desc').limit(1).get(), d = last.docs[0] && last.docs[0].data(); if (!d || !d.ktSid) return [];
        const snap = await col.where('ktSid', '==', d.ktSid).orderBy('ktSc', 'desc').limit(60).get();
        const rows = snap.docs.map(x => Object.assign({ _id: x.id }, x.data() || {})); rows.sid = d.ktSid; return rows;
      }
      const snap = await col.orderBy('deg', 'desc').limit(40).get(); return snap.docs.map(d => Object.assign({ _id: d.id }, d.data() || {}));
    } catch (e) { console.warn('bangvang read', e); return null; }
  };

  // ======================= GIAO DIỆN =======================
  const CSS = `
#thiBox{position:fixed;inset:0;z-index:29;display:flex;align-items:center;justify-content:center;box-sizing:border-box;background:rgba(12,5,3,.62);padding:max(8px,env(safe-area-inset-top,0px)) max(8px,env(safe-area-inset-right,0px)) max(8px,env(safe-area-inset-bottom,0px)) max(8px,env(safe-area-inset-left,0px));--paper:#f3e8cc;--ink:#2e1a0e;--ink2:#6a4a2c;--red:#9e2616;--gold:#c8923a;--ok:#2f7a3a;--bad:#b0301c}
#thiBox[hidden]{display:none}
#thiBox .thWrap{position:relative;box-sizing:border-box;width:min(880px,100%);max-height:calc(100vh - 16px);max-height:calc(100dvh - 16px);display:flex;flex-direction:column;border-radius:6px;background:linear-gradient(180deg,#4a1e10,#2a0f0b);box-shadow:inset 0 0 0 2px #c8923a,inset 0 0 0 5px #2a0f0b,inset 0 0 0 6px rgba(240,200,120,.5),0 20px 60px rgba(0,0,0,.6);padding:10px;animation:thIn .25s ease}
@keyframes thIn{from{transform:translateY(14px);opacity:0}to{transform:none;opacity:1}}
#thiBox .thHead{flex:none;display:flex;align-items:center;gap:12px;padding:4px 52px 8px 8px;color:#ffe2a0}
#thiBox .thSeal{flex:none;width:40px;height:40px;border-radius:50%;background:var(--drum) center/cover,radial-gradient(circle,#e0a848,#7a4a14);box-shadow:0 0 0 2px #e8c070}
#thiBox .thHead h2{margin:0;font:800 clamp(19px,2.5vw,26px)/1.1 var(--f-disp);color:#ffe2a0;text-shadow:0 2px 0 #3a0c06}
#thiBox .thHead span{display:block;font-size:12.5px;color:#e8c890;margin-top:2px}
#thiBox .thX{position:absolute;right:14px;top:12px;width:38px;height:38px;border-radius:4px;transform:rotate(45deg);border:2px solid #e8c070;background:linear-gradient(135deg,#c0301c,#6a0e06);display:grid;place-items:center;padding:0}
#thiBox .thX svg{transform:rotate(-45deg);width:20px;height:20px;stroke:#ffe2a0;stroke-width:2.6;stroke-linecap:round;fill:none}
#thiBox .thBody{flex:1;min-height:0;overflow:auto;border-radius:3px;background:radial-gradient(ellipse at 85% 100%,rgba(190,150,90,.2),transparent 60%),var(--paper);color:var(--ink);padding:clamp(14px,2.6vw,26px);overscroll-behavior:contain}
#thiBox p{margin:0 0 .8em;font:400 15px/1.6 var(--f-body)}
#thiBox .thGreet{display:flex;gap:12px;align-items:flex-start;margin-bottom:14px}
#thiBox .thGreet b{display:block;font:800 13px var(--f-body);letter-spacing:.08em;text-transform:uppercase;color:var(--red);margin-bottom:2px}
#thiBox .thDeg{display:inline-flex;align-items:center;gap:8px;margin:0 0 14px;padding:6px 14px;border-radius:999px;background:linear-gradient(180deg,#fff4d8,#ecd6a0);box-shadow:inset 0 0 0 1px rgba(158,38,22,.35);font:700 14px var(--f-body);color:var(--ink)}
#thiBox .thDeg em{font-style:normal;color:var(--red)}
#thiBox .thCards{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
#thiBox .thCard{display:flex;flex-direction:column;gap:6px;padding:14px;border-radius:4px;background:linear-gradient(180deg,#fff8e6,#f3e4bf);box-shadow:inset 0 0 0 1px rgba(120,70,20,.3),0 2px 0 rgba(120,70,20,.12)}
#thiBox .thCard h3{margin:0;font:800 19px var(--f-disp);color:var(--red)}
#thiBox .thCard small{font:500 12.5px/1.45 var(--f-body);color:var(--ink2)}
#thiBox .thCard .st{font:700 12.5px var(--f-body);color:var(--ok)}
#thiBox .thCard .st.no{color:var(--ink2);font-weight:500}
#thiBox .thBtn{border:1px solid rgba(120,70,20,.45);background:linear-gradient(180deg,#fff4d8,#ead6a6);color:var(--ink);border-radius:999px;padding:8px 16px;font:700 14px var(--f-body);white-space:nowrap;cursor:pointer}
#thiBox .thBtn.pri{background:linear-gradient(180deg,#c0301c,#7a1408);color:#fff0c8;border-color:#e8c070}
#thiBox .thBtn:disabled{opacity:.42;cursor:default}
#thiBox .thCard .thBtn{margin-top:auto;align-self:flex-start}
#thiBox .thRow{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}
#thiBox .thTop{display:flex;align-items:center;gap:12px;margin-bottom:12px}
#thiBox .thTop b{font:800 14px var(--f-body);color:var(--red);white-space:nowrap}
#thiBox .thDots{flex:1;display:flex;flex-wrap:wrap;gap:4px}
#thiBox .thDots i{width:12px;height:12px;border-radius:50%;background:rgba(110,80,50,.22)}
#thiBox .thDots i.ok{background:var(--ok)}#thiBox .thDots i.bad{background:var(--bad)}#thiBox .thDots i.cur{box-shadow:0 0 0 2px var(--red)}
#thiBox .thInc{flex:none;display:flex;align-items:center;gap:8px;font:700 13px var(--f-body);color:var(--ink2);font-variant-numeric:tabular-nums}
#thiBox .thInc svg{width:110px;height:34px;overflow:visible}
#thiBox .thQ{font:700 clamp(17px,2.2vw,21px)/1.45 var(--f-body);margin:4px 0 14px;color:var(--ink);text-wrap:pretty}
#thiBox .thAns{display:grid;grid-template-columns:1fr 1fr;gap:8px}
#thiBox .thA{display:flex;align-items:center;gap:10px;text-align:left;padding:11px 12px;border-radius:4px;border:1px solid rgba(120,70,20,.35);background:linear-gradient(180deg,#fffaf0,#f4e6c4);color:var(--ink);font:600 15px/1.35 var(--f-body);cursor:pointer;min-height:52px}
#thiBox .thA:hover:not(:disabled){border-color:var(--red);background:#fff6e0}
#thiBox .thA i{flex:none;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font:800 13px var(--f-body);font-style:normal;color:#fff4dc;background:#8a5a2a}
#thiBox .thA.ok{border-color:var(--ok);background:#e6f2d8}#thiBox .thA.ok i{background:var(--ok)}
#thiBox .thA.bad{border-color:var(--bad);background:#f8dcd0}#thiBox .thA.bad i{background:var(--bad)}
#thiBox .thA:disabled{cursor:default}
#thiBox .thFb{margin-top:12px;padding:12px 14px;border-radius:4px;background:#fff7e2;box-shadow:inset 0 0 0 1px rgba(158,38,22,.3);font:500 14px/1.55 var(--f-body)}
#thiBox .thFb b{color:var(--ok)}#thiBox .thFb b.bad{color:var(--bad)}
#thiBox .thFb a{color:var(--red);font-weight:700;cursor:pointer;text-decoration:underline}
#thiBox .thRes{display:flex;gap:clamp(14px,3vw,30px);align-items:center;flex-wrap:wrap}
#thiBox .thStamp{flex:none;width:118px;height:118px;display:grid;place-items:center;transform:rotate(-8deg);border:4px double var(--red);border-radius:8px;color:var(--red);font:800 34px/1 var(--f-disp);text-align:center;background:rgba(158,38,22,.06);animation:thStamp .45s cubic-bezier(.2,1.6,.4,1)}
#thiBox .thStamp small{display:block;font:700 12px var(--f-body);margin-top:4px;letter-spacing:.06em}
#thiBox .thStamp.no{border-color:#8a7a68;color:#8a7a68;font-size:24px}
@keyframes thStamp{from{transform:rotate(-8deg) scale(2.2);opacity:0}to{transform:rotate(-8deg) scale(1);opacity:1}}
#thiBox .thResT h3{margin:0 0 4px;font:800 clamp(22px,3vw,30px) var(--f-disp);color:var(--ink)}
#thiBox .thWrong{margin-top:14px}
#thiBox .thWrong h4{margin:0 0 6px;font:800 13px var(--f-body);letter-spacing:.06em;text-transform:uppercase;color:var(--red)}
#thiBox .thWrong li{margin:0 0 6px;font:500 14px/1.5 var(--f-body)}
#thiBox .thWrong a{color:var(--red);font-weight:700;cursor:pointer;text-decoration:underline}
#thiBox .bvScroll{position:relative;margin:0 auto;max-width:640px;padding:18px clamp(12px,3vw,28px) 22px;border-radius:4px;background:linear-gradient(180deg,#fff3c4,#f2d98a 60%,#e8c66a);box-shadow:inset 0 0 0 2px #b8862a,inset 0 0 0 6px #fff3c4,inset 0 0 0 7px #c8302a,0 6px 18px rgba(80,40,10,.25)}
#thiBox .bvScroll h3{margin:0 0 2px;text-align:center;font:800 clamp(24px,3.4vw,34px) var(--f-disp);color:#9e2616;letter-spacing:.12em}
#thiBox .bvScroll .sub{text-align:center;font:600 13px var(--f-body);color:#6a3a10;margin-bottom:10px}
#thiBox .bvTabs{display:flex;justify-content:center;gap:6px;margin-bottom:10px}
#thiBox .bvTabs button{border:1px solid #b8862a;background:#fff8dc;border-radius:999px;padding:6px 14px;font:700 13px var(--f-body);color:#6a3a10;cursor:pointer}
#thiBox .bvTabs button[aria-pressed=true]{background:#9e2616;color:#fff0c8;border-color:#9e2616}
#thiBox .bvRow{display:grid;grid-template-columns:44px 1fr auto;gap:10px;align-items:center;padding:7px 8px;border-bottom:1px dashed rgba(120,70,20,.35);font:600 14.5px var(--f-body);color:#3a2212}
#thiBox .bvRow:last-child{border-bottom:0}
#thiBox .bvRow .rk{width:32px;height:32px;border-radius:50%;display:grid;place-items:center;background:#b8862a;color:#fff8dc;font:800 14px var(--f-body)}
#thiBox .bvRow.tk .rk{background:#9e2616}
#thiBox .bvRow .nm small{display:block;font:500 12px var(--f-body);color:#7a5a2a}
#thiBox .bvRow .tt{font:800 14px var(--f-disp);color:#9e2616;text-align:right;white-space:nowrap}
#thiBox .bvRow .tt small{display:block;font:600 12px var(--f-body);color:#6a3a10}
#thiBox .bvRow.me{background:rgba(158,38,22,.08);border-radius:4px}
#thiBox .bvEmpty{text-align:center;padding:16px 8px;font:500 14px/1.5 var(--f-body);color:#6a3a10}
#thiBox .bvNote{margin-top:10px;text-align:center;font:500 12.5px/1.5 var(--f-body);color:#7a5a2a}
@media (max-width:700px){#thiBox{padding:0}#thiBox .thWrap{width:100%;max-height:100vh;max-height:100dvh;height:100%;border-radius:0;padding:6px}#thiBox .thCards{grid-template-columns:1fr}#thiBox .thAns{grid-template-columns:1fr}#thiBox .thInc svg{width:70px}}
@media (max-height:460px){#thiBox .thHead{padding-bottom:4px}#thiBox .thSeal{width:30px;height:30px}#thiBox .thHead span{display:none}#thiBox .thA{min-height:40px;padding:7px 10px}#thiBox .thQ{margin-bottom:8px}}
@media (prefers-reduced-motion:reduce){#thiBox .thWrap,#thiBox .thStamp{animation:none}}
`;
  const X_SVG = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  let box = null, inputWas = null, run = null, hall = 'thaydo', timer = 0, atHall = false;

  function ensure() {
    if (box) return;
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    box = document.createElement('div'); box.id = 'thiBox'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Trường thi');
    box.innerHTML = '<div class="thWrap"><header class="thHead"><div class="thSeal" aria-hidden="true"></div><div><h2 id="thT"></h2><span id="thS"></span></div><button class="thX" type="button" aria-label="Đóng">' + X_SVG + '</button></header><div class="thBody" id="thB"></div></div>';
    document.body.appendChild(box);
    box.querySelector('.thX').onclick = () => tryClose();
    box.addEventListener('pointerdown', e => e.stopPropagation());
    box.addEventListener('wheel', e => e.stopPropagation(), { passive: true });
    document.addEventListener('keydown', e => {
      if (!box || box.hidden) return;
      const k = e.key; let used = true;
      if (k === 'Escape') tryClose();
      else if (run && !run.answered && /^[1-4a-dA-D]$/.test(k)) { const i = /[1-4]/.test(k) ? +k - 1 : 'abcd'.indexOf(k.toLowerCase()); answer(i); }
      else if (run && run.answered && (k === 'Enter' || k === ' ')) next();
      else used = false;
      if (used) { e.preventDefault(); e.stopPropagation(); }
    }, true);
  }
  function head(t, s) { box.querySelector('#thT').textContent = t; box.querySelector('#thS').textContent = s || ''; }
  const body = () => box.querySelector('#thB');
  function openBox() {
    ensure(); if (box.hidden) { box.hidden = false; if (HK.input) { inputWas = HK.input.enabled; HK.input.enabled = false; HK.input.keys && HK.input.keys.clear(); } if (HK.audio && HK.audio.play) HK.audio.play('open'); }
  }
  function close() {
    if (!box || box.hidden) return; stopTimer(); run = null; box.hidden = true; atHall = false;
    if (HK.input && inputWas !== null) HK.input.enabled = inputWas; inputWas = null;
  }
  function tryClose() {
    if (run && !run.over) {
      const b = body(); if (b.querySelector('.thQuit')) return;
      const d = document.createElement('div'); d.className = 'thFb thQuit';
      d.innerHTML = '<b class="bad">Bỏ thi giữa chừng?</b> Bài đang làm sẽ không được chấm. <div class="thRow"><button class="thBtn" type="button" data-a="stay">Làm tiếp</button><button class="thBtn pri" type="button" data-a="quit">Bỏ thi</button></div>';
      b.prepend(d); d.querySelector('[data-a=stay]').onclick = () => d.remove(); d.querySelector('[data-a=quit]').onclick = () => { run = null; stopTimer(); showHall(); };
      return;
    }
    close();
  }

  // ---------- sảnh trường thi ----------
  function showHall(npc) {
    if (npc) { hall = npc; atHall = true; } const H = HALL[hall] || HALL.thaydo, S = getS(); if (!S) return;
    openBox(); stopTimer(); run = null; const t = thiState(S);
    head(H.title, 'Chủ khảo: ' + H.who + ' · Khoa thi Sử Việt');
    const ktc = HK.KT && HK.KT.card ? HK.KT.card(hall) : null;
    let cards = ktc ? ktc.html : '';
    { const E = EXAMS.luyen, el = eligible('luyen', S), best = t.best.luyen;
      cards += '<div class="thCard"><h3>' + E.name + '</h3><small>' + esc(E.rule) + '.<br>' + esc(E.passTxt) + '</small>' +
        (best ? '<span class="st">Lần tốt nhất: đúng ' + best + '/' + E.n + '</span>' : '') + (el.ok ? '' : '<span class="st no">' + esc(el.why) + '</span>') +
        '<button class="thBtn pri" type="button" data-x="luyen"' + (el.ok ? '' : ' disabled') + '>Vào luyện</button></div>'; }
    cards += '<div class="thCard"><h3>Thi Hội · Thi Đình</h3><small>Người đỗ Cử nhân khoa thi Hương được lên kinh thành Thăng Long dự thi Hội, rồi vào thi Đình trong cung. Ba người đỗ cao nhất thi Đình là Trạng nguyên, Bảng nhãn, Thám hoa.</small><span class="st no">Kinh thành Thăng Long sẽ mở ở chương sau.</span></div>';
    body().innerHTML = '<div class="thGreet"><div><b>' + esc(H.who) + '</b><p>' + esc(H.greet) + '</p></div></div>' +
      '<div class="thDeg">Học vị của bạn: <em>' + esc(DEG[t.deg]) + '</em></div>' +
      '<div class="thCards">' + cards + '</div>' +
      '<div class="thRow"><button class="thBtn" type="button" data-a="bv">Xem Bảng vàng</button><button class="thBtn" type="button" data-a="book">Ôn bài trong Sổ Sử Việt</button>' +
      (HK.MUAROI ? '<button class="thBtn" type="button" data-a="vq">Xem múa rối «Vinh quy bái tổ»</button>' : '') + '</div>';
    body().querySelectorAll('[data-x]').forEach(b => b.onclick = () => start(b.dataset.x));
    if (ktc) ktc.bind(body());
    body().querySelector('[data-a=bv]').onclick = () => showBoard();
    body().querySelector('[data-a=book]').onclick = () => { close(); if (HK.SUVIET) HK.SUVIET.open(); };
    const vq = body().querySelector('[data-a=vq]'); if (vq) { vq.disabled = t.deg < 2; vq.title = t.deg < 2 ? 'Đỗ Cử nhân để xem' : ''; vq.onclick = () => { close(); HK.MUAROI.play('vinhquy'); }; }
  }

  // ---------- làm bài ----------
  function start(type) {
    const S = getS(); if (!S || !eligible(type, S).ok) return;
    run = { type, E: EXAMS[type], paper: makePaper(type, S), i: 0, right: 0, score: 0, res: [], answered: false, over: false };
    const H = HALL[hall] || HALL.thaydo; head(run.E.name + ' · ' + H.title, run.E.rule);
    showQ();
  }
  function stopTimer() { cancelAnimationFrame(timer); timer = 0; }
  function incense(frac) {
    const L = 96 * Math.max(0, frac), x0 = 6, x1 = x0 + L;
    return '<svg viewBox="0 0 110 34" aria-hidden="true"><rect x="2" y="20" width="106" height="4" rx="2" fill="#c9b48a"/>' +
      '<rect x="' + x0 + '" y="15.5" width="' + L.toFixed(1) + '" height="3" rx="1.5" fill="#8a3a1a"/>' +
      (frac > 0 ? '<circle cx="' + x1.toFixed(1) + '" cy="17" r="2.6" fill="#ff7a2a"><animate attributeName="r" values="2.2;3;2.2" dur="1s" repeatCount="indefinite"/></circle>' +
        '<path d="M' + x1.toFixed(1) + ' 14 q-3 -5 1 -9 q4 -4 0 -8" stroke="rgba(120,100,90,.5)" stroke-width="1.4" fill="none"><animate attributeName="opacity" values=".2;.7;.2" dur="2s" repeatCount="indefinite"/></path>' : '') +
      '<rect x="0" y="12" width="7" height="10" rx="2" fill="#6a4a2c"/></svg>';
  }
  function showQ() {
    const R = run, P = R.paper[R.i]; if (!P) return finish();
    R.answered = false; R.t0 = performance.now(); R.left = R.E.sec;
    const dots = R.paper.map((_, j) => '<i class="' + (j < R.res.length ? (R.res[j].ok ? 'ok' : 'bad') : '') + (j === R.i ? ' cur' : '') + '"></i>').join('');
    body().innerHTML = '<div class="thTop"><b>Câu ' + (R.i + 1) + '/' + R.paper.length + '</b><div class="thDots">' + dots + '</div><div class="thInc"><span id="thSec">' + R.E.sec + 's</span><span id="thInc">' + incense(1) + '</span></div></div>' +
      '<div class="thQ">' + esc(P.c.q) + '</div><div class="thAns">' + P.opts.map((o, j) => '<button class="thA" type="button" data-i="' + j + '"><i>' + 'ABCD'[j] + '</i><span>' + esc(o) + '</span></button>').join('') + '</div><div id="thFbBox"></div>';
    body().querySelectorAll('.thA').forEach(b => b.onclick = () => answer(+b.dataset.i));
    stopTimer();
    const tick = () => {
      if (!run || run !== R || R.answered) return;
      const el = (performance.now() - R.t0) / 1000, left = Math.max(0, R.E.sec - el); R.left = left;
      const s = box.querySelector('#thSec'), inc = box.querySelector('#thInc'); if (s) s.textContent = Math.ceil(left) + 's'; if (inc) inc.innerHTML = incense(left / R.E.sec);
      if (left <= 0) { answer(-1); return; }
      timer = requestAnimationFrame(tick);
    };
    timer = requestAnimationFrame(tick);
  }
  function answer(j) {
    const R = run; if (!R || R.answered) return; R.answered = true; stopTimer();
    const P = R.paper[R.i], pick = j >= 0 ? P.opts[j] : null, ok = pick === P.c.a;
    const bonus = ok ? Math.round(R.left * 4) : 0; R.score += ok ? 100 + bonus : 0; if (ok) R.right++;
    R.res.push({ c: P.c, ok, pick });
    body().querySelectorAll('.thA').forEach((b, k) => { b.disabled = true; if (P.opts[k] === P.c.a) b.classList.add('ok'); else if (k === j) b.classList.add('bad'); });
    const pg = pageById(P.c.p);
    const fb = '<div class="thFb"><b class="' + (ok ? '' : 'bad') + '">' + (ok ? 'Đúng rồi!' + (bonus ? ' +' + (100 + bonus) + ' điểm' : '') : (j < 0 ? 'Hết nén hương!' : 'Chưa đúng.') + ' Đáp án: ' + esc(P.c.a) + '.') + '</b>' +
      (pg ? ' Chuyện này ở trang <a data-p="' + esc(pg.id) + '">«' + esc(pg.title) + '»</a> trong Sổ Sử Việt.' : '') +
      '<div class="thRow"><button class="thBtn pri" type="button" id="thNext">' + (R.i + 1 < R.paper.length ? 'Câu tiếp ›' : 'Nộp bài') + '</button></div></div>';
    box.querySelector('#thFbBox').innerHTML = fb;
    const a = box.querySelector('#thFbBox a[data-p]'); if (a) a.title = 'Mở sau khi thi xong';
    box.querySelector('#thNext').onclick = next; setTimeout(() => { const n = box.querySelector('#thNext'); if (n) n.focus(); }, 30);
    if (HK.audio && HK.audio.play) HK.audio.play(ok ? 'coin' : 'click');
  }
  function next() { const R = run; if (!R || !R.answered) return; R.i++; if (R.i < R.paper.length) showQ(); else finish(); }

  function finish() {
    const R = run, S = getS(); if (!R || !S) return; R.over = true; stopTimer();
    const t = thiState(S), E = R.E;
    let got = 0; for (const [n, d] of E.pass) if (R.right >= n) { got = d; break; }
    t.best[R.type] = Math.max(t.best[R.type] || 0, R.right);
    const newDeg = got > t.deg; if (newDeg) t.deg = got;
    // thưởng: học vị mới thưởng lớn; mỗi ngày mỗi kỳ thi thưởng thêm theo số câu đúng
    let exp = 0, silver = 0; const lines = [];
    if (newDeg && REWARD[got]) { exp += REWARD[got][0]; silver += REWARD[got][1]; lines.push('Học vị mới: ' + DEG[got]); }
    if (t.day[R.type] !== today()) { t.day[R.type] = today(); exp += R.right * 10 * Math.max(1, Math.round((S.lv || 1) / 4)); silver += R.right * 3; lines.push('Phần thưởng luyện thi hôm nay'); }
    const A = api(); if (exp && A && A.gainExp) A.gainExp(exp); S.silver = (S.silver || 0) + silver; if (A && A.save) A.save();
    // thi Đình: ghi điểm tuần
    let weekBest = false;
    if (R.type === 'dinh') { const W = weekId(); if (t.week.id !== W || R.score > (t.week.score || 0)) { t.week = { id: W, score: R.score, right: R.right }; weekBest = true; } }
    const ms = HK.net && HK.net.myState && HK.net.myState(), name = (A && A.heroName && A.heroName()) || (ms && ms.n) || 'Hào kiệt', fac = (ms && ms.f) || '';
    if (newDeg || weekBest) {
      const patch = { name, fac, lv: S.lv || 1 };
      if (t.deg) { patch.deg = t.deg; patch.degName = DEG[t.deg]; patch.degChar = name; }
      if (R.type === 'dinh') { patch.week = t.week.id; patch.score = t.week.score; patch.correct = t.week.right; }
      BV.write(patch).then(ok => { const n = box && box.querySelector('#thBvNote'); if (n) n.textContent = ok ? 'Đã ghi lên Bảng vàng chung.' : (BV.db ? 'Bạn chưa có quyền ghi Bảng vàng chung — học vị vẫn được giữ trong nhân vật.' : ''); });
    }
    if (HK.hud) { HK.hud.log(E.name + ': đúng ' + R.right + '/' + R.paper.length + ' câu' + (got ? ' — đỗ ' + DEG[got] : '') + '.', got ? 'loot' : 'q'); if (newDeg) HK.hud.banner('Đỗ ' + DEG[got], E.name + ' · ' + DEG_NOTE[got], 3600); }
    if (HK.audio && HK.audio.play) HK.audio.play(got ? 'lvup' : 'click');
    // màn kết quả
    const wrong = R.res.filter(r => !r.ok);
    const good = R.right >= Math.ceil(R.paper.length * 0.8);
    const stamp = got ? '<div class="thStamp">ĐỖ<small>' + esc(DEG[got]).toUpperCase() + '</small></div>' : '<div class="thStamp' + (good ? '' : ' no') + '">' + R.right + '/' + R.paper.length + '<small>' + (good ? 'VỮNG BÀI' : 'ÔN THÊM') + '</small></div>';
    body().innerHTML = '<div class="thRes">' + stamp + '<div class="thResT"><h3>' + (got ? 'Chúc mừng tân khoa ' + esc(DEG[got]) + '!' : good ? 'Bài làm vững, sẵn sàng dự khoa thi!' : 'Ôn thêm rồi thử lại nhé!') + '</h3>' +
      '<p>Đúng <b>' + R.right + '/' + R.paper.length + '</b> câu' + (R.type === 'dinh' ? ' · Điểm <b>' + R.score + '</b>' + (weekBest ? ' (cao nhất tuần của bạn)' : '') : '') + '.</p>' +
      (exp || silver ? '<p>' + esc(lines.join(' · ')) + ': +' + exp + ' kinh nghiệm, +' + silver + ' bạc.</p>' : '<p>Hôm nay đã nhận thưởng kỳ thi này rồi. Thi lại để luyện thêm nhé.</p>') +
      '<p id="thBvNote" style="color:var(--ink2);font-size:13px">Học vị chỉ trao ở Khoa thi Hương (19 giờ thứ Ba, thứ Tư, thứ Năm, giờ Việt Nam).</p></div></div>' +
      (wrong.length ? '<div class="thWrong"><h4>Ôn lại các câu chưa đúng</h4><ul>' + wrong.map(r => { const pg = pageById(r.c.p); return '<li>' + esc(r.c.q) + ' — <b>' + esc(r.c.a) + '</b>' + (pg ? ' · <a data-p="' + esc(pg.id) + '">đọc trang «' + esc(pg.title) + '»</a>' : '') + '</li>'; }).join('') + '</ul></div>' : '') +
      '<div class="thRow"><button class="thBtn" type="button" data-a="hall">Về trường thi</button><button class="thBtn" type="button" data-a="bv">Xem Bảng vàng</button>' +
      (got >= 2 && HK.MUAROI ? '<button class="thBtn pri" type="button" data-a="vq">Xem «Vinh quy bái tổ»</button>' : '') + '</div>';
    body().querySelectorAll('a[data-p]').forEach(a => a.onclick = () => { const id = a.dataset.p; close(); if (HK.SUVIET) HK.SUVIET.open(id); });
    body().querySelector('[data-a=hall]').onclick = () => showHall();
    body().querySelector('[data-a=bv]').onclick = () => showBoard();
    const vq = body().querySelector('[data-a=vq]'); if (vq) vq.onclick = () => { close(); HK.MUAROI.play('vinhquy', { name, deg: DEG[got] }); };
    run = null;
  }

  // ---------- Bảng vàng ----------
  async function showBoard(mode) {
    mode = mode === 'all' ? 'all' : 'kt'; openBox(); stopTimer(); run = null;
    head('Bảng vàng', 'Khoa thi Hương · Làng Văn Lang');
    const S = getS(), t = S ? thiState(S) : { deg: 0, kt: {} };
    const day = sid => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(sid || ''); return m ? m[3] + '/' + m[2] + '/' + m[1] : (sid || ''); };
    const render = (rows, note, sid) => {
      let list = '';
      if (rows && rows.length) {
        list = rows.map((r, i) => {
          const me = r._local || (BV.uid && r._id === BV.uid), kt = mode === 'kt';
          const title = kt ? (r.ktRank === 1 ? 'Giải nguyên' : (r.degName || DEG[r.deg || 0])) : (r.degName || DEG[r.deg || 0]);
          return '<div class="bvRow' + (me ? ' me' : '') + (kt && r.ktRank === 1 ? ' tk' : '') + '"><span class="rk">' + (kt ? (r.ktRank || i + 1) : i + 1) + '</span><span class="nm">' + esc((kt ? r.name : (r.degChar || r.name)) || 'Hào kiệt') + (me ? (r._local ? ' (bạn · chỉ trên máy này)' : ' (bạn)') : '') + '<small>' + esc(r.fac || '') + (r.lv ? ' · cấp ' + r.lv : '') + '</small></span>' +
            '<span class="tt">' + esc(title) + '<small>' + (kt ? (r.ktR || 0) + ' câu · ' + (r.ktSc || 0) + ' điểm' : '') + '</small></span></div>';
        }).join('');
      } else list = '<div class="bvEmpty">' + (mode === 'kt' ? 'Chưa có khoa thi Hương nào yết bảng. Kỳ tới: 19 giờ thứ Ba, thứ Tư, thứ Năm.' : 'Chưa có ai ghi danh trên Bảng vàng.') + '</div>';
      const back = atHall ? '<button class="thBtn" type="button" data-a="hall">Về trường thi</button>' : '<button class="thBtn" type="button" data-a="close">Đóng</button>';
      body().innerHTML = '<div class="bvScroll"><h3>BẢNG VÀNG</h3><div class="sub">' + (mode === 'kt' ? 'Khoa thi Hương' + (sid ? ' ngày ' + day(sid) : ' gần nhất') + ' — người đầu bảng là Giải nguyên' : 'Các tân khoa đã đỗ đạt') + '</div>' +
        '<div class="bvTabs"><button type="button" data-m="kt" aria-pressed="' + (mode === 'kt') + '">Khoa thi gần nhất</button><button type="button" data-m="all" aria-pressed="' + (mode === 'all') + '">Đỗ đạt</button></div>' +
        list + '<div class="bvNote">' + esc(note || '') + (atHall ? '' : ' Khoa thi Hương mở lúc 19 giờ thứ Ba, thứ Tư, thứ Năm (giờ Việt Nam) — báo danh với Thầy Đồ ở Làng Văn Lang.') + '</div></div><div class="thRow" style="justify-content:center">' + back + '</div>';
      body().querySelectorAll('[data-m]').forEach(b => b.onclick = () => showBoard(b.dataset.m));
      const bh = body().querySelector('[data-a=hall]'); if (bh) bh.onclick = () => showHall();
      const bc = body().querySelector('[data-a=close]'); if (bc) bc.onclick = () => close();
    };
    body().innerHTML = '<div class="bvScroll"><h3>BẢNG VÀNG</h3><div class="bvEmpty">Đang mở bảng…</div></div>';
    let rows = await BV.top(mode);
    if (!box || box.hidden) return;
    const sid = rows && rows.sid;
    // dòng của chính mình (khi chưa lên được bảng chung, hoặc chưa lọt vào danh sách)
    const A = api(), ms = HK.net && HK.net.myState && HK.net.myState(), myName = (A && A.heroName && A.heroName()) || (ms && ms.n) || 'Bạn';
    let mine0 = null;
    if (mode === 'kt') { const K = t.kt || {}, ks = Object.keys(K).filter(k => !K[k].test && K[k].deg > 0).sort(), k = sid && K[sid] ? sid : (!sid ? ks[ks.length - 1] : null); if (k && K[k] && K[k].deg > 0) mine0 = { _id: BV.uid || '_me', name: myName, fac: ms && ms.f, lv: S && S.lv, ktR: K[k].r, ktSc: K[k].sc, ktRank: K[k].rank, deg: K[k].deg, degName: DEG[K[k].deg] }; }
    else if (t.deg) mine0 = { _id: BV.uid || '_me', name: myName, degChar: myName, fac: ms && ms.f, lv: S && S.lv, deg: t.deg, degName: DEG[t.deg] };
    if (mine0 && !(rows || []).some(r => BV.uid && r._id === BV.uid)) { rows = (rows || []).slice(); mine0._local = true; rows.push(mine0); if (mode === 'kt') rows.sort((a, b) => (b.ktSc || 0) - (a.ktSc || 0)); else rows.sort((a, b) => (b.deg || 0) - (a.deg || 0)); }
    const mine = 'Học vị của bạn: ' + DEG[t.deg] + (t.giainguyen ? ' · ' + t.giainguyen + ' lần Giải nguyên' : '') + '.';
    if (!BV.db) render(rows, 'Bảng vàng chung chỉ mở khi chơi trên trang game đã đăng nhập Claude. ' + mine, sid);
    else render(rows, (BV.canWrite() ? '' : 'Bạn đang xem với quyền chỉ đọc nên tên chưa lên bảng chung. ') + mine, sid);
  }

  // ======================= NPC TRƯỜNG THI =======================
  function hook() {
    const SQ = HK.SQ; if (!SQ || SQ._thi) return; SQ._thi = true; const i0 = SQ.interact;
    SQ.interact = function (n) {
      const r = i0.apply(this, arguments); if (r) return r;
      if (n && HALL[n.id] && HK.game && HK.game.started) { const G = HK.game; G.dlgFocus = null; G.dlgWho = null; showHall(n.id); return true; }
      return false;
    };
  }
  hook(); setInterval(hook, 2000);
  BV.init();

  HK.THI = { open: showHall, board: showBoard, close, bank: BANK, DEG, BV, state: thiState, deg: () => { const S = getS(); return S ? DEG[thiState(S).deg] : DEG[0]; }, weekId };
})(window.HK);
