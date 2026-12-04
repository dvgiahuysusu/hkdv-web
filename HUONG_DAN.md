# Hào Kiệt Đại Việt — đưa game lên máy chủ riêng

Gói này chạy game trên máy chủ của bạn (VPS hoặc máy tính ở nhà), **không còn giới hạn 512 tệp / 256 MB** như khi đăng trên Claude. Giới hạn bây giờ chỉ là ổ cứng và băng thông của máy chủ.

Mã game **không phải sửa gì**. Máy chủ tự chèn tệp `client/claude_shim.js` vào `index.html`; tệp này làm thay phần việc Claude đã làm:

| Bản trên Claude | Bản máy chủ riêng |
|---|---|
| Đăng nhập bằng tài khoản Claude | Ô **"Vào cổng làng"** của game chính là đăng nhập máy chủ. Lần đầu nhập tên mới → tự tạo tài khoản (mật khẩu ≥ 6 ký tự) |
| Lưu nhân vật theo tài khoản Claude | Lưu trong `data/hkdv.sqlite` trên máy chủ. Vào từ máy khác vẫn còn nhân vật |
| Thấy người chơi khác (room) | Như cũ, qua WebSocket `/ws` |
| Bảng vàng, khoa thi, chiến trường Đông Đoài | Như cũ (cùng quy tắc quyền) |
| "Chủ artifact" thấy công cụ GM, mở kỳ thi thử chung | Tài khoản có tên trong `admins` của `config.json` |

Lưu ý: nhân vật đã chơi trên bản Claude **không tự chuyển sang** (khác trang web nên khác bộ nhớ trình duyệt).

---

## Gói gồm những gì

```
server.js                  máy chủ (một tệp, không cần cài thư viện)
client/claude_shim.js      cầu nối game ↔ máy chủ (tự chèn vào trang)
client/vendor/three.min.js three.js r128 chạy tại chỗ (không cần cdnjs)
public/                    toàn bộ tệp game (index.html, game.js, engine/, data/, maps/, assets/)
config.example.json        mẫu cấu hình → chép thành config.json
chay_thu_windows.bat       chạy thử trên Windows
deploy/cai_dat_ubuntu.sh   cài lên VPS Ubuntu bằng một lệnh
deploy/hkdv.service        dịch vụ systemd   ·  deploy/nginx-hkdv.conf  cấu hình nginx
data/                      (tự tạo) cơ sở dữ liệu — ĐỪNG XOÁ
```

Yêu cầu duy nhất: **Node.js 22.13 trở lên** (khuyên dùng **Node 24 LTS**).

---

## 1. Chạy thử trên máy Windows của bạn

1. Cài Node.js 24 LTS: vào https://nodejs.org, tải bản "LTS" (.msi), cài mặc định.
2. Giải nén gói, bấm đúp **`chay_thu_windows.bat`**. Trình duyệt tự mở `http://localhost:8080`.
3. Ở ô "Vào cổng làng", nhập tên tài khoản mới + mật khẩu (≥ 6 ký tự) → tạo tài khoản, tạo nhân vật, vào làng.
4. Muốn mình là chủ game: tạo tệp `config.json` (chép từ `config.example.json`), sửa `"admins": ["ten_cua_ban"]`, và đổi `"host"` thành `"0.0.0.0"` nếu muốn máy khác trong nhà vào được. Tắt cửa sổ đen rồi chạy lại.
5. Bạn bè cùng mạng Wi-Fi: mở `http://<IP máy bạn>:8080` (xem IP bằng lệnh `ipconfig`; Windows sẽ hỏi cho phép tường lửa → chọn Cho phép).

Tắt máy chủ: đóng cửa sổ đen (hoặc Ctrl+C).

---

## 2. Đưa lên VPS (cho mọi người chơi qua Internet)

### Chọn VPS
- Ubuntu 24.04 (hoặc 22.04), **2 vCPU, 2 GB RAM, 20 GB SSD** là đủ để bắt đầu.
- Đặt ở Việt Nam hoặc Singapore cho người chơi trong nước đỡ trễ.
- Băng thông quan trọng hơn CPU: mỗi người chơi **lần đầu tải khoảng 70 MB** (vào làng Văn Lang), những lần sau khoảng 10 MB. Nên chọn gói không giới hạn dung lượng truyền, tốc độ ≥ 100 Mbps.

### Cài bằng một lệnh
1. Mua tên miền (ví dụ `haokiet.vn`), tạo **bản ghi A** trỏ về IP của VPS. (Chưa có tên miền vẫn chạy được, xem dưới.)
2. Đưa tệp gói lên VPS (dùng WinSCP / FileZilla, hoặc `scp hkdv_may_chu_day_du.zip root@IP:/root/`).
3. Đăng nhập VPS (PuTTY hoặc `ssh root@IP`) rồi chạy:

```bash
apt-get update && apt-get install -y unzip
unzip hkdv_may_chu_day_du.zip && cd hkdv
sudo bash deploy/cai_dat_ubuntu.sh haokiet.vn email_cua_ban@gmail.com ten_tai_khoan_chu_game
```

Lệnh này: cài Node 24 + nginx, chép game vào `/opt/hkdv`, tạo dịch vụ `hkdv` (tự chạy lại khi lỗi, tự bật khi khởi động máy), cấu hình nginx, lấy chứng chỉ **HTTPS miễn phí** (Let's Encrypt), đặt **sao lưu tự động 4 giờ sáng mỗi ngày**.

Xong thì mở `https://haokiet.vn`. Đăng nhập bằng đúng tên `ten_tai_khoan_chu_game` để có quyền chủ game.

**Chưa có tên miền:** chạy `sudo bash deploy/cai_dat_ubuntu.sh` (không kèm gì) → game ở `http://<IP VPS>:8080`. Nhớ mở cổng 8080 trong trang quản lý VPS.

**Tường lửa:** mở cổng 80 và 443 trong trang quản lý của nhà cung cấp VPS. Nếu dùng `ufw`, nhớ cho phép SSH trước khi bật: `ufw allow OpenSSH && ufw allow 'Nginx Full' && ufw enable`.

### Dùng Cloudflare (tuỳ chọn, giúp chống tấn công, tăng tốc tải ảnh)
- Bật đám mây cam cho tên miền, SSL/TLS chọn **Full (strict)**. WebSocket Cloudflare bật sẵn.
- Trong `config.json` giữ `"trustProxy": true` để máy chủ thấy IP thật của người chơi.

---

## 3. Cấu hình (`config.json`)

| Mục | Mặc định | Ý nghĩa |
|---|---|---|
| `port` | 8080 | Cổng chạy |
| `host` | `127.0.0.1` trong mẫu | `127.0.0.1` khi có nginx phía trước; `0.0.0.0` để mở thẳng ra ngoài |
| `admins` | `[]` | Tên tài khoản chủ game |
| `allowRegister` | true | `false` = không cho người lạ tự tạo tài khoản (chủ game cấp bằng lệnh `passwd`) |
| `minPassword` | 6 | Độ dài mật khẩu tối thiểu khi tạo tài khoản |
| `registerPerHour` | 10 | Số tài khoản mới tối đa mỗi giờ từ một IP (chống tạo ồ ạt) |
| `sessionDays` | 30 | Giữ đăng nhập bao nhiêu ngày |
| `trustProxy` | true trong mẫu | Bật khi chạy sau nginx / Cloudflare |
| `cacheSeconds` | 0 | Trình duyệt luôn hỏi lại tệp mới (an toàn khi cập nhật). Đặt 86400 để đỡ băng thông, nhưng sau khi cập nhật game người chơi có thể cần Ctrl+F5 |
| `origins` | `[]` | Ví dụ `["https://haokiet.vn"]` để chỉ trang của bạn được kết nối |
| `lobbyByMap` | true | Chỉ gửi vị trí của người cùng bản đồ (đỡ băng thông khi đông) |
| `rules` | bảng vàng / khoa thi | Quyền đọc–ghi dữ liệu, giống khai báo bản Claude. Dữ liệu `data/users/<người>/…` luôn riêng từng người |

Sửa xong: `sudo systemctl restart hkdv` (Windows: tắt rồi chạy lại).

---

## 4. Quản trị

Chạy trong thư mục máy chủ (trên VPS: `cd /opt/hkdv` và thêm `sudo -u hkdv` phía trước):

```bash
node server.js users                      # danh sách tài khoản
node server.js passwd <tên> <mật khẩu>    # đặt lại mật khẩu (chưa có thì tạo mới)
node server.js admin <tên> on|off         # cho / bỏ quyền chủ game
node server.js ban <tên> on|off           # khoá / mở khoá tài khoản
node server.js backup                     # sao lưu ngay (chạy được khi máy chủ đang chạy)
node server.js reports                    # xem tố cáo của người chơi (mới nhất trước, kèm tin nhắn làm bằng chứng)
```

Tố cáo (bản 395): người chơi bấm vào người khác → "Tố cáo". Tài khoản có quyền chủ game (`admin <tên> on`) còn thấy thẻ **Tố cáo** trong bảng Xã hội (nút Bằng hữu cạnh khung chat) để xem và đánh dấu đã xử lý; khoá người vi phạm bằng `ban`.

Người chơi quên mật khẩu → chủ game đặt lại bằng `passwd`. Lần đăng nhập sau bằng mật khẩu mới, máy của người đó tự cập nhật, không mất nhân vật.

Xem nhật ký: `journalctl -u hkdv -f` · Khởi động lại: `sudo systemctl restart hkdv` · Tình trạng: mở `https://tengame/api/health`.

---

## 5. Cập nhật game

Khi có bản game mới: **chép đè các tệp game vào `public/`** (giữ nguyên `server.js`, `client/`, `data/`, `config.json`). Không cần khởi động lại máy chủ; người chơi tải lại trang là có bản mới. `index.html` mới cũng không cần sửa: máy chủ tự chèn cầu nối.

Trên VPS: `scp -r public/* root@IP:/opt/hkdv/public/` rồi `chown -R hkdv:hkdv /opt/hkdv/public`.

### Cập nhật bằng GitHub (khuyên dùng)
Kho riêng tư `github.com/dvgiahuysusu/hkdv-web` là bản gốc của game 2.5D (từ bản 396, 05/12/2026; bản 3D Unity ở kho `hkdv` riêng). Cài một lần trên VPS:

```bash
ssh-keygen -t ed25519 -N "" -f /root/.ssh/hkdv_deploy      # tạo khoá chỉ-đọc cho VPS
cat /root/.ssh/hkdv_deploy.pub                              # chép dòng này vào GitHub: kho hkdv-web → Settings → Deploy keys → Add deploy key
printf 'Host github.com\n  IdentityFile /root/.ssh/hkdv_deploy\n  StrictHostKeyChecking accept-new\n' >> /root/.ssh/config
git clone --depth 1 git@github.com:dvgiahuysusu/hkdv-web.git /opt/hkdv-src
```

Từ đó mỗi lần có bản mới: `sudo bash /opt/hkdv-src/deploy/cap_nhat.sh` (lấy bản mới, chép game + máy chủ, giữ nguyên dữ liệu người chơi, khởi động lại).

**Chuyển VPS từ kho cũ `hkdv` sang kho `hkdv-web` (làm một lần, 05/12/2026).** Trên GitHub: kho `hkdv` → Settings → Deploy keys → xoá khoá của VPS;
kho `hkdv-web` → Settings → Deploy keys → Add deploy key, dán đúng dòng `cat /root/.ssh/hkdv_deploy.pub` (một khoá chỉ gắn được vào một kho). Rồi trên VPS:

```bash
sudo mv /opt/hkdv-src /opt/hkdv-src-cu
sudo git clone --depth 1 git@github.com:dvgiahuysusu/hkdv-web.git /opt/hkdv-src
sudo bash /opt/hkdv-src/deploy/cap_nhat.sh
# chạy ổn rồi thì xoá bản cũ (có cả 2 GB bản Unity):  sudo rm -rf /opt/hkdv-src-cu
```

---

## 6. Sao lưu và chuyển máy chủ

- Toàn bộ tài khoản, nhân vật, bảng vàng nằm trong **`data/hkdv.sqlite`**.
- Bản sao lưu tự động: `data/backup-YYYYMMDDHHMM.sqlite` (giữ 14 bản). **Nên tải bản sao lưu về máy mình định kỳ** — VPS hỏng là mất cả bản sao lưu trên đó.
- Khôi phục / chuyển máy: tắt dịch vụ, chép bản sao lưu đè thành `data/hkdv.sqlite` (xoá `hkdv.sqlite-wal`, `hkdv.sqlite-shm` nếu có), bật lại.

---

## 7. Sức chịu tải (đo thử)

- 200 người chơi giả, chia 4 bản đồ, **cùng chạy liên tục** (gửi vị trí 10 lần/giây): máy chủ dùng khoảng **7% một nhân CPU**, gửi ra khoảng **20 Mbit/s** (gói tin đã nén). Người chơi thật đứng yên phần lớn thời gian nên thấp hơn nhiều.
- Điểm nghẽn thật là **tải tài nguyên lần đầu (~70 MB/người)**: 100 người mới cùng vào một lúc trên đường truyền 100 Mbps sẽ chờ vài phút. Dùng Cloudflare hoặc đặt `cacheSeconds` để giảm.

---

## 8. Gặp lỗi

| Hiện tượng | Cách xử lý |
|---|---|
| Cửa sổ báo "cần Node.js 22.13 trở lên" | Cài Node 24 LTS |
| "Cổng 8080 đang bị chương trình khác dùng" | Đổi `port` trong `config.json` |
| Vào được game nhưng không lưu / không thấy người khác | nginx thiếu dòng WebSocket (`Upgrade`, `Connection`) — dùng đúng `deploy/nginx-hkdv.conf`. Bấm F12 → Console gõ `HKDV_SERVER.status()`: `connected` phải là `true` |
| Hộp "Phiên đăng nhập máy chủ đã hết hạn" | Nhập lại mật khẩu; hoặc bấm "Chơi tiếp, không lưu lên máy chủ" (lưu tạm trên trình duyệt, lần sau đăng nhập sẽ tự đẩy lên) |
| "Sai mật khẩu nhiều lần, tài khoản tạm khoá 10 phút" | Đợi 10 phút, hoặc chủ game đặt lại mật khẩu |
| Trang trắng ở `http://IP` | Kiểm tra `systemctl status hkdv`, cổng tường lửa |

Trong Console trình duyệt có vài dòng 404 ảnh (`gocchum.webp`, `bang_khoan.webp`, `nt_sango.webp`…): game gọi tới nhưng các ảnh này chưa có trong bộ tệp, bản trên Claude cũng vậy, không ảnh hưởng chơi.
