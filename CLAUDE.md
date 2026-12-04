# Hào Kiệt Đại Việt — BẢN 2.5D (web)

Game web 2.5D kiếm hiệp lịch sử Việt (Three.js r128, không build, không thư viện), người chơi vào qua trình duyệt trên VPS.
Kho này **chỉ có bản 2.5D**. Tách khỏi kho `dvgiahuysusu/hkdv` ngày 05/12/2026 (chép từ hkdv @ 09ab77b = bản 395 + đổi tên chiêu Trúc Lâm bản 445–446).

## Tách bạch 2.5D ↔ 3D (chủ dự án dặn 05/12/2026: "tách bạch chỉnh sửa của bản 2.5D và 3D để không còn bị chỉnh nhầm của nhau")
- Bản 3D Unity ở kho `dvgiahuysusu/hkdv`. Phiên làm 2.5D **không sửa** kho đó; phiên làm 3D không sửa kho này.
- Muốn đưa một thứ đã làm ở bản 3D sang 2.5D (bộ chiêu 9 phái, nhiệm vụ mở…) thì đó là một việc riêng chủ dự án giao trong phiên 2.5D; được ĐỌC kho hkdv để tham khảo.
- Lời dặn chủ dự án nói cho bản 3D (đồ hoạ Unity, gói mua trên Asset Store, F2, bản đồ 3D…) KHÔNG tự áp sang bản 2.5D — chưa rõ thì hỏi.
- Lịch sử sửa trước ngày tách: kho hkdv, `git log -- public server.js client deploy`.
- Số bản 2.5D đánh riêng, **tiếp từ bản 396**. Mỗi bản: đổi `BAN` trong `public/engine/vu_khi.js` + `?v=` của `engine/vu_khi.js` trong `index.html` thành số bản mới (góc màn hình game hiện số này).

## Quy tắc làm việc
- Luôn trả lời chủ dự án bằng **tiếng Việt**.
- Nhân vật lịch sử chỉ xuất hiện ở vai tôn kính (giao việc, chỉ dẫn), không làm quái / phản diện. Phản diện là hội nhóm hư cấu (Hắc Vân Hội…).
- Không sửa / xoá tệp trên máy tính của chủ dự án.
- Không bao giờ nhập mật khẩu, khoá, mã đăng nhập thay chủ dự án.
- Không báo "đã xong" khi chưa xong; làm không được thì nói thẳng. Nói rõ cái gì mới thử trên máy làm việc, cái gì chưa thử.
- Sửa xong: chạy thử (mục dưới), commit lên `main` với lời nhắn tiếng Việt "bản N: …", push. Tệp nhị phân lớn (> 50 MB) không đưa vào kho.

## Cấu trúc
```
public/            TOÀN BỘ GAME (index.html, game.js, engine/, data/, maps/, assets/)
server.js          máy chủ Node ≥ 22.13, một tệp, không phụ thuộc (đăng nhập, lưu nhân vật SQLite, WebSocket room / db / xh)
client/            claude_shim.js (giả lập window.claude.use('room'|'db'|'user'|'xh') của artifact) + vendor/three.min.js
deploy/            cài VPS (cai_dat_ubuntu.sh), cập nhật VPS (cap_nhat.sh), systemd, nginx
tools/             patch_quai_chung.py (gắn móc quái chung vào game.js)
HUONG_DAN.md       hướng dẫn cho chủ dự án (tiếng Việt)
chay_thu_windows.bat  chạy thử trên máy Windows
```
Game vẫn gọi `window.claude.use(...)` như khi chạy trong artifact; máy chủ tự chèn `client/claude_shim.js` vào `index.html`.
Thêm khả năng mới (ngoài room / db / user / xh) thì phải bổ sung vào shim + server.js.

## Chạy thử
```bash
PORT=8099 node server.js        # mở http://localhost:8099 , đăng nhập bằng tên + mật khẩu bất kỳ (≥ 6 ký tự) → tự tạo tài khoản
```
Dữ liệu thử nằm ở `data/` (bỏ qua trong .gitignore). Chromium + Playwright có sẵn để chụp màn hình / bắt lỗi console.
Máy chủ chỉ cho tạo 10 tài khoản mới / giờ / IP (`registerPerHour`) — thử nhiều lượt thì khởi động lại máy chủ.
Nhân vật mới vào game gặp hộp thoại Lạc Nhi (`#dialog`, nút `#dlgNext`; phần tử `position: fixed` nên `offsetParent` luôn null — kiểm tra bằng `hidden` / `getComputedStyle`).

## Quái chung (nhiều người cùng bản đồ thấy cùng quái)
Mô-đun nằm cuối `public/data/quai_moi.js` (`HK.mobNet`), game.js có các móc (`makeMob`, `killMob(m, o)`, `m.net`, `hurtHero`, `G.mobApi`).
Nếu viết lại game.js mà mất móc: `python3 tools/patch_quai_chung.py public/game.js public/game.js` (chạy lại được nhiều lần).

## Tương tác người chơi (bản 395)
`server.js` mục "XÃ HỘI" (bảng SQLite `xh_*`, tin `{t:'xh', op}`), shim `claude.use('xh')`, giao diện `public/engine/xa_hoi.js`;
móc trong game.js (`HK.xh.pick` khi bấm chạm, `HK.xh.kill` khi hạ quái, `G.xhApi`) và net.js (`HK.xh.peer`). Tố cáo: `node server.js reports`.
Lưu nhân vật lên máy chủ: `data/users/<uid>/nv-<mã>` (net.js). Tài liệu: dự án Claude, tệp `claude/tuong_tac_nguoi_choi_395.md` (dự án "Game Thuần Việt").

## Đưa lên máy chủ thật
VPS Vietnix Ubuntu 24.04, IP 103.200.23.43, game ở `/opt/hkdv` (dịch vụ systemd `hkdv`, cổng 8080), mã nguồn kéo từ kho này về `/opt/hkdv-src`.
Sau khi push, chủ dự án chạy trên VPS: `sudo bash /opt/hkdv-src/deploy/cap_nhat.sh` (giữ nguyên data/ và config.json).
Đang mở (05/12/2026): mở `http://103.200.23.43` (cổng 80) chỉ thấy trang mặc định của nginx — `deploy/nginx-hkdv.conf` để `server_name tengame.vn`, chưa có tên miền.
