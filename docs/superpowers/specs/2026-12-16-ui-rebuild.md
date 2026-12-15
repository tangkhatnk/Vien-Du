# Dựng lại giao diện: đợt 1 (token, khung app, trang ga)

Ngày: 2026-12-16. Liên quan: #123.

Đợt đầu của việc dựng lại giao diện web. Hành vi phiên học, vé, dải ga và cập ga trong `2026-12-11-train-journey-return.md` giữ nguyên; tài liệu này **thay mục "Khung app"** của spec đó.

## Token

- Tông "Đường ray đêm": nền sương `#e9edf2`, xanh đêm `#1e3a5f`, chữ `#13233a`, đèn hổ phách `#f2b544`.
- Chrome đêm (`--rail-bg`) là `#1e3a5f` ở cả hai chế độ. Nền trang ở chế độ tối là `#13233a`, nên thanh trên và cảnh tàu vẫn tách khỏi nội dung.
- Thêm `--space-1` … `--space-8` (lưới 4px) và `--text-4xl` 88px, chỉ dùng cho biển ga.
- Bo góc theo cấp: điều khiển 6px, khối 10px, khối lớn 16px.

## Chữ

- Be Vietnam Pro cho mọi chữ nội dung và điều khiển.
- Big Shoulders Display (800, có bộ tiếng Việt) là chữ biển ga, qua `--font-sign`. Chỉ tên ga dùng nó: tên ga trên trang chính và nút ga trên thanh trên. Thấy kiểu chữ này là biết đang nói về vị trí con tàu.
- Font đóng gói qua `@fontsource`, chạy offline trong Electron.

## Icon

- Icon giao diện dùng Lucide, nhập từng icon. `icons.tsx` giữ nguyên tên export, chỉ đổi phần vẽ, nên các màn hình gọi icon không phải sửa.
- Nét 1,75 cho mọi icon. Logo, cảnh tàu, bản đồ vẫn là SVG riêng.

## Khung app

- Bỏ sidebar trái. Một thanh đêm duy nhất ở trên: logo, năm mục (Hành trình, Tài liệu, Nhật ký, Lịch sử, Báo cáo), rồi nút ga, chế độ sáng/tối, trạng thái đồng bộ và tài khoản.
- Mục hiện tại có vạch hổ phách nằm trên mép dưới của thanh.
- Tên mục hiển thị dạng ngắn; tên đầy đủ nằm ở `title`.
- Dưới 1180px: mục chỉ còn icon, tên vẫn còn cho trình đọc màn hình. Dưới 740px: ẩn chữ "Viễn Du".
- Dưới 600px: năm mục xuống thành thanh tab ở đáy màn hình, thanh trên hiện tên trang.
- Nút ga, trạng thái đồng bộ và quy tắc ẩn khi hướng dẫn lần đầu hoặc khi đang chạy phiên giữ như trước.

## Trang ga

- Cảnh tàu đang đỗ tràn hết chiều ngang cửa sổ, nối liền ngay dưới thanh trên.
- Biển ga treo bên dưới cảnh: "Ga 1 trên 5", tên ga cỡ 56–88px, câu chuyện ga; bên phải là đường ray năm ga, thanh tiến độ và số phút tới ga kế tiếp. Dưới 900px hai phần xếp chồng.
- Tên ga vẫn là chữ lớn nhất trên trang; tên dài như "Thành phố Bình minh" xuống dòng gọn ở 375px, không tràn ngang.

## Chuyển cảnh

Dùng View Transitions của React 19.3 (`<ViewTransition>`). Trình duyệt không hỗ trợ hoặc đang ẩn tab thì bỏ qua chuyển cảnh, trang vẫn đổi bình thường.

- Đổi mục trên thanh trên: trang cũ mờ đi trong 140ms, trang mới hiện lên và nhích lên 14px trong 360ms. Các mục ngang hàng nhau nên không trượt sang hai bên.
- Vạch hổ phách là một phần tử có tên chung, trượt từ mục cũ sang mục mới. Thanh trên đứng yên.
- Nhật ký: "Trang sau" đưa trang mới vào từ bên phải, "Trang trước" từ bên trái.
- Vào hoặc rời màn tập trung không có chuyển cảnh, vì tính giờ xao nhãng và yêu cầu toàn màn hình cần view đổi ngay. Nút Back/Forward của trình duyệt cũng đổi trang ngay.
- Khi người dùng bật giảm chuyển động, mọi chuyển cảnh có thời lượng 0.

## Tương tác nhỏ

- Thông báo và lỗi của trang nằm trong một dải cố định ngay dưới thanh trên. Chúng luôn ở trong tầm mắt dù trang đang cuộn tới đâu, và không đẩy nội dung xuống. Ở màn tập trung, chúng vẫn nằm trong luồng trang.
- Thông báo thường có nút đóng và tự tắt sau 5–15 giây tuỳ độ dài; rê chuột hoặc focus vào thì tạm dừng. Lỗi ở lại tới khi người dùng đóng.
- Năm nút gọi AI lâu (tạo câu hỏi, chia mục tiêu, tạo bài tập, soạn bản ôn tập, tóm tắt tài liệu) có `aria-busy` trong lúc chờ. Khi đó nút giữ đủ màu, con trỏ là `progress`, và có một vòng xoay nhỏ trước nhãn "Đang…". Khi bật giảm chuyển động, vòng đứng yên. Các lần lưu ngắn không có vòng, để khỏi nhấp nháy.
- Kiểu hover của nút, nút chính, mục trên thanh trên và thẻ tính năng chỉ áp cho chuột (`hover: hover` và `pointer: fine`), nên chạm trên điện thoại không để lại trạng thái hover. Thẻ và ô màu toa không còn nảy quá đà.

## Hiện dần khi cuộn

- Các khối nội dung nằm dưới mép màn hình lúc mở trang (`section`, `article`, `.panel`, `dl`, chỉ khối trong cùng) hiện dần và nhích lên 24px trong 480ms khi cuộn tới, mỗi khối chỉ một lần. Các khối hiện cùng lúc lệch nhau 60ms, tối đa 240ms.
- Khối đã nằm trong màn hình lúc mở trang hiện ngay, vì chuyển cảnh trang đã giới thiệu chúng. Khối được thêm sau, ví dụ khi dữ liệu tải xong, cũng được áp dụng.
- Khối đang chờ hiện sẽ hiện ngay, không chuyển động, khi focus bàn phím nhảy vào bên trong nó.
- Không áp dụng ở màn tập trung, khi bật giảm chuyển động, cho cảnh tàu đầu trang ga, cho nhật ký (đã có hiệu ứng lật trang), dải thông báo và hộp thoại.

## Nhịp chuyển động

Mọi chuyển động của giao diện dùng chung token trong `theme.css`, theo hình ảnh con tàu vào ga: đến nhanh, dừng êm không nảy, rời đi nhanh hơn lúc đến.

| Token | Giá trị | Dùng cho |
|---|---|---|
| `--ease-out` | `cubic-bezier(0.2, 0.8, 0.2, 1)` | Xuất hiện, phản hồi, hover |
| `--ease-in` | `cubic-bezier(0.4, 0, 1, 1)` | Biến mất, nửa trên của số lật |
| `--ease-in-out` | `cubic-bezier(0.4, 0, 0.2, 1)` | Thanh tiến độ đổi độ dài tại chỗ |
| `--motion-quick` | 150ms | Hover, đổi màu, nút |
| `--motion-standard` | 240ms | Thẻ, thông báo, nền mờ của hộp thoại |
| `--motion-slow` | 400ms | Hộp thoại, thanh tiến độ |

- Hộp thoại trượt lên và dừng hẳn, không nảy, trong khi nền phía sau mờ dần.
- Vài chỗ giữ thời lượng riêng vì có lý do: số lật đồng hồ (180ms), mây tan trên bản đồ (650ms), hiện dần khi cuộn (480ms, khớp với `scrollReveal.ts`). Cảnh tàu chạy nền giữ nhịp tuyến tính của nó.

## Các đợt sau

Màn tập trung và vé; không gian học, bài tập, quiz, kết thúc; thư viện, nhật ký, lịch sử, báo cáo, tài khoản, quản trị.
