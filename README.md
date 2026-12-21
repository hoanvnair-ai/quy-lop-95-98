# Sổ quỹ lớp Chuyên Toán Sư phạm 95-98

Trang web công khai để các thành viên theo dõi thu chi quỹ lớp: số dư, tổng thu, tổng chi, từng khoản kèm ảnh chứng từ. **Ai có đường link cũng xem được, không cần đăng nhập.** Chỉ người giữ mật khẩu quản trị mới thêm, sửa, xoá được.

- **Giao diện**: chạy miễn phí trên GitHub Pages (`index.html`, `config.js`).
- **Dữ liệu**: lưu trong một Google Sheet của người giữ quỹ.
- **Ảnh chứng từ**: lưu trong Google Drive của người giữ quỹ.
- **Máy chủ**: Google Apps Script (`apps-script/Code.gs`), chạy miễn phí.

Tổng thời gian cài đặt: khoảng 15 phút, làm một lần.

---

## Phần A. Tạo máy chủ dữ liệu trên Google (khoảng 7 phút)

1. Vào <https://sheets.new> (đăng nhập Gmail cá nhân của người giữ quỹ) để tạo một Google Sheet mới. Đặt tên, ví dụ **Sổ quỹ lớp 95-98**.
2. Trên thanh menu, chọn **Tiện ích mở rộng → Apps Script** (Extensions → Apps Script).
3. Xoá hết đoạn mã có sẵn, dán **toàn bộ** nội dung tệp `apps-script/Code.gs` vào.
4. Ở dòng `const MAT_KHAU_ADMIN = 'DOI-MAT-KHAU-NAY';` đổi `DOI-MAT-KHAU-NAY` thành mật khẩu quản trị của anh/chị (ít nhất 10 ký tự, **không** dùng lại mật khẩu email hay ngân hàng). Bấm biểu tượng 💾 **Lưu**.
5. Ở ô chọn hàm phía trên, chọn **khoiTao**, bấm **Chạy** (Run).
   - Google hỏi cấp quyền: chọn tài khoản → nếu hiện "Google chưa xác minh ứng dụng này", bấm **Nâng cao → Đi tới … (không an toàn)** → **Cho phép**. Đây là mã của chính anh/chị nên an toàn.
   - Sau khi chạy xong, Sheet sẽ có 2 trang tính **GiaoDich**, **CaiDat**, và Drive có thư mục **Quỹ lớp - Ảnh chứng từ**.
6. Bấm **Triển khai (Deploy) → Tùy chọn triển khai mới (New deployment)**:
   - Bấm biểu tượng bánh răng ⚙ → chọn **Ứng dụng web (Web app)**.
   - **Thực thi với tư cách (Execute as)**: *Tôi (Me)*.
   - **Người có quyền truy cập (Who has access)**: *Bất kỳ ai (Anyone)*.
   - Bấm **Triển khai**, rồi **sao chép địa chỉ Ứng dụng web** (dạng `https://script.google.com/macros/s/AKfy…/exec`).

## Phần B. Đưa trang web lên GitHub Pages (khoảng 5 phút)

1. Tạo tài khoản miễn phí tại <https://github.com> nếu chưa có.
2. Bấm **+ → New repository**. Đặt tên, ví dụ `quy-lop-95-98`, chọn **Public**, bấm **Create repository**.
3. Trên trang repository vừa tạo, bấm **uploading an existing file**, kéo thả 3 mục: `index.html`, `config.js`, `README.md` (thư mục `apps-script` có thể tải lên hoặc không). Bấm **Commit changes**.
4. Mở tệp `config.js` trên GitHub → bấm biểu tượng ✏️ → dán địa chỉ Ứng dụng web ở Phần A vào giữa hai dấu nháy:
   ```js
   API_URL: 'https://script.google.com/macros/s/AKfy…/exec'
   ```
   Bấm **Commit changes**.
5. Vào **Settings → Pages**. Ở mục **Branch**, chọn `main` và thư mục `/ (root)`, bấm **Save**.
6. Đợi 1–2 phút, tải lại trang Settings → Pages để thấy địa chỉ web, dạng:
   **`https://<tên-tài-khoản>.github.io/quy-lop-95-98/`**

Gửi địa chỉ này vào nhóm lớp là xong.

## Phần C. Sử dụng hằng ngày

- **Thành viên**: mở link là xem được, không cần đăng nhập. Bấm **Làm mới** để lấy số liệu mới nhất (trang cũng tự làm mới mỗi 2 phút).
- **Người giữ quỹ**: bấm **Đăng nhập quản trị**, nhập mật khẩu → hiện nút **+ Thêm khoản**, **Sửa**, **Xoá**, **Cài đặt quỹ** (tên quỹ, mô tả, số dư đầu kỳ).
- Ảnh chứng từ được tự thu nhỏ trước khi tải lên. Mỗi khoản đính kèm tối đa 20 ảnh.
- Mọi dữ liệu nằm trong Google Sheet nên anh/chị có thể mở Sheet để xem, lọc, in hoặc tải về Excel bất cứ lúc nào.

## Lưu ý bảo mật

- **Mật khẩu chỉ nằm trong Apps Script**, không nằm trên GitHub. Không ghi mật khẩu vào `config.js`.
- Nhập sai mật khẩu 8 lần thì máy chủ khoá đăng nhập 15 phút.
- Ảnh chứng từ được đặt chế độ "ai có link đều xem được". **Hãy che số tài khoản, số điện thoại… trên ảnh trước khi tải lên** nếu không muốn công khai.
- Muốn đổi mật khẩu: sửa dòng `MAT_KHAU_ADMIN` trong Apps Script → Lưu → **Triển khai → Quản lý triển khai → ✏️ → Phiên bản: Phiên bản mới → Triển khai** (địa chỉ web giữ nguyên).
- Dùng Gmail cá nhân. Một số tài khoản Google công ty chặn chia sẻ "Bất kỳ ai" nên ảnh/ dữ liệu có thể không hiển thị.

## Khi sửa mã Apps Script

Mỗi lần sửa `Code.gs`, phải **Triển khai → Quản lý triển khai → ✏️ → Phiên bản mới → Triển khai** thì thay đổi mới có hiệu lực.
