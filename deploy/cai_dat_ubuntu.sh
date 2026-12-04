#!/usr/bin/env bash
# =====================================================================
# Cài máy chủ Hào Kiệt Đại Việt trên VPS Ubuntu 22.04 / 24.04 (một lệnh).
# Chạy trong thư mục đã giải nén gói:
#   sudo bash deploy/cai_dat_ubuntu.sh <tên miền> <email> <tài khoản chủ game>
# Ví dụ:
#   sudo bash deploy/cai_dat_ubuntu.sh haokiet.vn ban@gmail.com huy
# Chưa có tên miền: bỏ trống cả ba, game chạy ở http://<IP máy chủ>:8080
# =====================================================================
set -euo pipefail
DOMAIN="${1:-}"; EMAIL="${2:-}"; ADMIN="${3:-}"
SRC="$(cd "$(dirname "$0")/.." && pwd)"; DEST=/opt/hkdv
[ "$(id -u)" = 0 ] || { echo "Hãy chạy bằng sudo: sudo bash deploy/cai_dat_ubuntu.sh ..."; exit 1; }
[ -f "$SRC/server.js" ] || { echo "Không thấy server.js — hãy chạy lệnh trong thư mục gói đã giải nén."; exit 1; }

echo "== 1/6 Cài gói cần thiết"
apt-get update -y
apt-get install -y curl ca-certificates nginx
if ! command -v node >/dev/null || ! node -e 'const [a,b]=process.versions.node.split(".").map(Number);process.exit(a>22||(a===22&&b>=13)?0:1)'; then
  echo "== Cài Node.js 24 LTS"
  curl -fsSL https://deb.nodesource.com/setup_24.x | bash -
  apt-get install -y nodejs
fi
node -v

echo "== 2/6 Chép game vào $DEST"
id hkdv >/dev/null 2>&1 || useradd -r -s /usr/sbin/nologin -d "$DEST" hkdv
mkdir -p "$DEST"
if [ "$SRC" != "$DEST" ]; then cp -a "$SRC/." "$DEST/"; fi
mkdir -p "$DEST/data"
[ -f "$DEST/config.json" ] || cp "$DEST/config.example.json" "$DEST/config.json"
if [ -n "$ADMIN" ]; then sed -i "s/\"ten_tai_khoan_cua_ban\"/\"$ADMIN\"/" "$DEST/config.json"; fi
if [ -z "$DOMAIN" ]; then sed -i 's/"host": "127.0.0.1"/"host": "0.0.0.0"/; s/"trustProxy": true/"trustProxy": false/' "$DEST/config.json"; fi
chown -R hkdv:hkdv "$DEST"

echo "== 3/6 Tạo dịch vụ hkdv (tự chạy lại khi lỗi, tự bật khi khởi động máy)"
cp "$DEST/deploy/hkdv.service" /etc/systemd/system/hkdv.service
systemctl daemon-reload
systemctl enable hkdv >/dev/null
systemctl restart hkdv
sleep 2
systemctl --no-pager --lines=6 status hkdv || true

if [ -n "$DOMAIN" ]; then
  echo "== 4/6 Cấu hình nginx cho $DOMAIN"
  sed "s/tengame\.vn/$DOMAIN/g" "$DEST/deploy/nginx-hkdv.conf" > /etc/nginx/sites-available/hkdv
  ln -sf /etc/nginx/sites-available/hkdv /etc/nginx/sites-enabled/hkdv
  nginx -t && systemctl reload nginx
  if [ -n "$EMAIL" ]; then
    echo "== 5/6 Lấy chứng chỉ HTTPS miễn phí (Let's Encrypt)"
    apt-get install -y certbot python3-certbot-nginx
    certbot --nginx -d "$DOMAIN" --non-interactive --agree-tos -m "$EMAIL" --redirect \
      || echo "!! Chưa lấy được HTTPS: kiểm tra tên miền đã trỏ (bản ghi A) về IP máy chủ chưa, rồi chạy: sudo certbot --nginx -d $DOMAIN"
  fi
else
  echo "== 4-5/6 Bỏ qua nginx/HTTPS (chưa có tên miền) — game ở cổng 8080"
fi

echo "== 6/6 Sao lưu tự động mỗi ngày 4 giờ sáng (giữ 14 bản trong $DEST/data)"
cat > /etc/cron.d/hkdv-backup <<CRON
0 4 * * * hkdv cd $DEST && /usr/bin/node server.js backup >/dev/null 2>&1; ls -1t $DEST/data/backup-*.sqlite 2>/dev/null | tail -n +15 | xargs -r rm -f
CRON

IP="$(curl -s -4 --max-time 5 https://api.ipify.org || hostname -I | awk '{print $1}')"
echo
echo "XONG. Mở game:"
if [ -n "$DOMAIN" ]; then echo "  https://$DOMAIN   (hoặc http:// nếu chưa có HTTPS)"; else echo "  http://$IP:8080"; fi
echo "Xem nhật ký:   journalctl -u hkdv -f"
echo "Quản trị:      cd $DEST && sudo -u hkdv node server.js help"
echo "Lưu ý tường lửa: mở cổng 80, 443 (có tên miền) hoặc 8080 (chưa có) trong trang quản lý VPS / ufw."
