#!/usr/bin/env bash
# Cập nhật game trên VPS từ kho GitHub (chạy bằng root):  sudo bash /opt/hkdv-src/deploy/cap_nhat.sh
# - Lấy bản mới nhất về /opt/hkdv-src
# - Chép game (public/) và máy chủ (server.js, client/) sang /opt/hkdv — GIỮ NGUYÊN data/ và config.json
# - Khởi động lại dịch vụ hkdv
set -euo pipefail
SRC=/opt/hkdv-src; DST=/opt/hkdv
[ -d "$SRC/.git" ] || { echo "Chưa có $SRC — xem HUONG_DAN.md mục 'Cập nhật bằng GitHub'"; exit 1; }
command -v rsync >/dev/null || apt-get install -y rsync >/dev/null
cd "$SRC"
# tải bản mới: mạng VPS → GitHub đôi khi đứng hình giữa chừng ("Unpacking objects: 35%…") → tự cắt sau 1 phút không nhận được gì / 10 phút tổng, thử lại tối đa 4 lần
export GIT_SSH_COMMAND="ssh -o ServerAliveInterval=15 -o ServerAliveCountMax=4 -o ConnectTimeout=20"
export GIT_HTTP_LOW_SPEED_LIMIT=1000 GIT_HTTP_LOW_SPEED_TIME=60
ok=0
for i in 1 2 3 4; do
  if timeout 600 git fetch --depth 1 origin main; then ok=1; break; fi
  echo "Tải chưa xong (lần $i) — thử lại sau 5 giây…"; sleep 5
done
[ "$ok" = 1 ] || { echo "Không tải được bản mới từ GitHub (mạng VPS). Game vẫn chạy bản cũ — chạy lại lệnh này sau ít phút."; exit 1; }
git reset --hard origin/main
echo "Bản: $(git log -1 --format='%h %s (%ci)')"
rsync -a --delete public/ "$DST/public/"
rsync -a --delete client/ "$DST/client/"
cp server.js package.json "$DST/"
cp -r deploy "$DST/" 2>/dev/null || true
chown -R hkdv:hkdv "$DST/public" "$DST/client" "$DST/server.js" "$DST/package.json"
systemctl restart hkdv
sleep 1; systemctl is-active hkdv >/dev/null && echo "XONG — game đã cập nhật" || { echo "Dịch vụ không chạy, xem: journalctl -u hkdv -n 50"; exit 1; }
