# ti's web

Trang quản lý cá nhân của ti: lịch trong ngày, góc IELTS (bài tập, thư mục file, focus kiểu pomodoro), sổ tiền kiểu chụp ảnh, giấc ngủ, nhật ký và lộ trình du học.

Cả trang nằm trong một file `index.html`, không cần cài đặt hay build.

## Các file

| File | Việc của nó |
| --- | --- |
| `index.html` | Toàn bộ giao diện, hiệu ứng và tính năng |
| `manifest.webmanifest`, `icon-*.png` | Để cài trang thành ứng dụng trong Chrome |
| `sw.js` | Lưu sẵn trang để mở được khi mất mạng |
| `.nojekyll` | Báo GitHub Pages phục vụ file nguyên trạng |

## Đưa lên mạng bằng GitHub Pages

1. Vào **Settings → Pages** của repo.
2. Ở mục **Build and deployment**, chọn **Deploy from a branch**, nhánh `main`, thư mục `/ (root)`, rồi bấm **Save**.
3. Đợi khoảng một phút. Trang sẽ ở địa chỉ `https://<tên-tài-khoản>.github.io/<tên-repo>/`.

Mở địa chỉ đó bằng Chrome, bấm biểu tượng cài đặt ở cuối thanh địa chỉ (hoặc ⋮ → *Truyền, lưu và chia sẻ* → *Cài đặt trang dưới dạng ứng dụng*) để có biểu tượng riêng.

## Giao diện 2027

- **Nền cảnh**: núi, đồng cỏ, nhà gỗ vẽ bằng SVG, có Bông, thỏ, Cá và mấy nhân vật chibi (hình vẽ, không phải ảnh thật). Cảnh tự đổi theo giờ (sáng, trưa, chiều, đêm); ở trang Hôm nay có thanh chọn cảnh, bấm **Tự động** để quay lại đổi theo giờ.
- **Bảng màu chủ đạo**: kem `#E8E1D1`, đào `#D8B69F`, hồng đất `#C38380`, nâu hồng `#9C7164`, nâu đậm `#4B342C`. Bảng màu này dùng cho tông sáng (ban ngày).
- Ở tông sáng, hồng đất, đào và kem là màu chính của nền, cảnh và nút; nâu đậm chỉ dùng cho chữ.
- **Hai tông**: ban ngày là kính trắng hồng chữ nâu đậm, ban đêm giữ nguyên tông đêm tím xanh, chữ trắng. Tông sáng do `dev/skin-2027/tone.py` sinh từ lớp màu đêm rồi đổi sang bảng màu trên, nên luật màu mới cứ viết cho tông đêm rồi chạy lại `build.py` là có bản sáng.
- **Ô thói quen**: thói quen buổi sáng hiện thành ô màu ở trang Hôm nay, chạm vào ô để tick; mỗi ô có chuỗi ngày và 7 chấm của tuần. Mỗi việc xong, hai nhân vật trên đường mòn leo cao thêm một đoạn.
- **Lọ tiết kiệm** (tab Tiền): chạm vào lọ hoặc bấm +10k, +50k, +100k để bỏ tiền; mỗi lần bỏ là một khoản "Tiết kiệm" trong sổ, lọ đầy dần theo mục tiêu. Lỡ tay thì bấm **Hoàn tác** ngay dưới lọ để lấy lại lần bỏ gần nhất.
- **Tab Sức khoẻ**: chạm vào ly mỗi lần uống nước, xem nước 7 ngày, ghi buổi tập trong tuần.
- Tiêu đề vẫn dùng font tròn Grandstander và Cherry Bomb One.
- Mã nguồn của lớp giao diện nằm trong `dev/skin-2027/` (ghép vào `index.html` bằng `build.py`).

## Dữ liệu được lưu ở đâu

- **Bản web riêng (repo này):** mọi dữ liệu nằm trong trình duyệt đang dùng (localStorage, ảnh và file trong IndexedDB). Không có gì được gửi lên máy chủ. Đổi máy hoặc xoá dữ liệu trình duyệt là mất, nên thỉnh thoảng bấm **⇅ Sao lưu** ở góc trên để tải file dự phòng.
- **Bản trong Claude:** dữ liệu đồng bộ theo tài khoản Claude. Chỉ bản này mới nhận được bài từ cô IELTS và trợ lý lịch.

Chuyển dữ liệu giữa hai bản: bấm **⇅ Sao lưu → Tải bản sao lưu** ở bản này, rồi **Nhập file sao lưu hoặc file sổ tiền** ở bản kia. Khi nhập có thể chọn **Chỉ lấy sổ tiền**: chỉ thu chi và cài đặt sổ tiền được cập nhật, còn lịch, IELTS, điểm và folder Nuôi Cá giữ nguyên. Nếu bản đang mở có khoản mà file không có thì web hỏi gộp hay thay. Ảnh và file trong thư mục không đi theo bản sao lưu.

## Tab Điểm: điểm trên trường và GPA

Nhập điểm học phần (thang 10) cho từng môn, web tự xếp chữ (A, B+, B…), đổi sang hệ 4 và tính GPA theo học kỳ, theo năm, và cho mọi kỳ đã nhập.

- Đặt **mục tiêu GPA cho một năm** (ví dụ 3,6 đến 3,7): web tính các môn còn lại cần trung bình bao nhiêu và gợi ý mỗi môn cần từ mấy điểm. Bấm vòng chữ bên trái môn để tự chọn mức muốn đạt.
- Cột **Điểm chữ** ghi điểm vừa nhập đạt A, B hay C; số cần đạt cũng kèm chữ trong ngoặc, ví dụ `≥ 8,5 (A)`.
- Mỗi môn chưa có điểm hiện hai số **cần đạt**: một để năm đó đạt mục tiêu (mặc định 3,6 là xuất sắc), một để tốt nghiệp xuất sắc. Web giữ mức A cho môn nhiều tín chỉ trước.
- Kỳ nào không muốn nhập từng môn thì điền **GPA cả kỳ** trong "Sửa học kỳ này".
- **Thang điểm chữ** chọn được: có B+, C+ hoặc chỉ A, B, C, D, F.
- **Nhập từ file** nhận file bảng điểm (`diem-*.json`) hoặc file sao lưu của web. Đã có bảng điểm thì chỉ thêm môn và điểm còn thiếu, không ghi đè điểm đã nhập. Bảng điểm nằm chung trong file sao lưu.

## Folder Cá: kế hoạch trả nợ

Trong tab **Tiền** có một folder hình bé chó. Bên trong là kế hoạch trả nợ theo từng tháng: thu, các khoản nợ, chi tiêu, khoản vay xoay vòng. Số nào cũng sửa được; web tự tính dư tháng, tiền còn, còn phải trả bao nhiêu và khi nào hết nợ.

- **Tạo kế hoạch mới** lấy sẵn khoản vay và giá dạy đang có trong sổ tiền.
- **Nhập từ file** nhận file kế hoạch (`ke-hoach-*.json`) hoặc file sao lưu của web.
- Kế hoạch nằm chung trong file sao lưu, nên **⇅ Sao lưu** là giữ được.

## Nhập lịch từ Google Calendar

Web không tự đồng bộ với Google Calendar. Muốn đưa lịch vào:

1. Trên máy tính, mở calendar.google.com → ⚙ **Cài đặt → Nhập và xuất → Xuất** để tải file `.zip`.
2. Trong web, vào **Lịch tuần → Nhập lịch từ Google Calendar** (hoặc **⇅ Sao lưu**), chọn file `.zip` hay `.ics` đó.
3. Chọn tháng muốn nhập rồi bấm **Nhập**.

Web chỉ thêm buổi mới, bỏ qua buổi trùng với buổi đã có, và giữ nguyên các ô đã tick. Nhập lại file mới hơn thì buổi đổi giờ được cập nhật, buổi đã xoá trên Calendar (từ hôm nay trở đi) được bỏ.

## Riêng tư

Code trong repo không chứa dữ liệu cá nhân. Đừng đưa file sao lưu (`tis-web-sao-luu-*.json`) file kế hoạch (`ke-hoach-*.json`), file bảng điểm (`diem-*.json`), file sổ tiền (`so-tien-*.json`) hay file lịch (`.ics`, `.zip`) vào repo: file `.gitignore` đã chặn sẵn.
