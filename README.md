# Money

App Android quản lý chi tiêu từ sao kê ngân hàng (ZIP có mật khẩu hoặc Excel). Giao diện theo phong cách iOS.

- Sao kê được đọc ngay trên máy và lưu mã hóa AES-256, khóa nằm trong Android Keystore. App chỉ dùng mạng để tải bản cập nhật từ repo này.
- Không đưa sao kê, mật khẩu hay khóa ký vào repo: `.gitignore` đã chặn `.zip`, `.xlsx`, `.p12`.

## Build và phát hành

Mỗi lần đẩy lên `main`, GitHub Actions chạy kiểm tra và build:

- **Bản thử** (`Money-thu.apk`): luôn có trong Releases, mục *Bản thử*. Cài song song với bản chính, không tự cập nhật.
- **Bản chính** (`Money.apk` + `update.json`): chỉ phát hành khi repo có secret `MONEY_SIGNING` và phiên bản đó chưa có trong Releases. App dùng bản này để tự cập nhật (OTA).

`MONEY_SIGNING` có dạng `mật-khẩu:nội-dung-p12-dạng-base64`, alias `money`.

Ra bản mới: tăng `versionCode` và `versionName` trong `app/build.gradle`, sửa `RELEASE_NOTES.md`, đẩy lên `main`.

Kiểm tra trên máy: `bash tests/run.sh`
