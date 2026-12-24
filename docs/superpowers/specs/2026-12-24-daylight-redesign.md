# Chuyến ban ngày: diện mạo mới của Viễn Du

Ngày: 2026-12-24. Liên quan: #123.

Tài liệu này **thay** phần màu, chữ và hình vẽ của `2026-12-16-ui-rebuild.md` ("Đường ray đêm"). Hành vi phiên học, vé, nghỉ theo lịch, tính xao nhãng, lưu trữ và hợp đồng API giữ nguyên. Các mục về chuyển cảnh, hiện dần khi cuộn và nhịp chuyển động trong tài liệu cũ vẫn đúng.

## Ý chính

Học là một chuyến tàu ban ngày qua đồng quê Việt Nam. Nền giấy sáng, chữ và nút xanh cổ vịt, và một màu đỏ son chỉ dành cho con tàu. Chế độ tối là cùng tuyến đường đó sau khi mặt trời lặn: trăng lên, cửa sổ sáng đèn.

## Màu

| Vai trò | Sáng | Tối |
|---|---|---|
| Nền trang `--bg` | `#f7f9f8` | `#0b1f24` |
| Chữ `--text` | `#0c3138` | `#ecf4f2` |
| Hành động `--accent` | `#06525c` | `#8ed6cc` |
| Con tàu `--signal` | `#d9472b` | `#ff7d5c` |

- `--accent` dành cho nút chính, mục đang mở và liên kết dẫn đi tiếp.
- `--signal` chỉ đánh dấu con tàu và vị trí của nó trên tuyến. Không dùng cho nút hay cảnh báo.
- Lỗi và cảnh báo dùng `--danger`.
- Vé là thẻ trắng có cuống xanh cổ vịt, giống nhau ở cả hai chế độ (`--ticket-*`).
- Các mặt gắn liền với cảnh tàu mang lớp `journey-surface`. Cuống vé chứa thành phần thường (khung đăng nhập) mang lớp `ticket-stub-surface`.

## Chữ

- Bricolage Grotesque cho mọi chữ, do người dùng chọn từ bảng tám font có đủ dấu tiếng Việt. Đóng gói qua `@fontsource-variable/bricolage-grotesque` (trục độ đậm và cỡ quang học), chạy offline trong Electron.
- Tên ga ở trang chính và tiêu đề trang giới thiệu là chữ in hoạ tiết: phần chân mỗi dòng là những hàng ruộng bậc thang (`lettering.css`). Chỉ hai chỗ đó dùng, vì ở cỡ nhỏ hoạ tiết làm chữ khó đọc.
- Tiêu đề trang đứng trên một đoạn ray ngắn. Đỏ son `--signal` cũng dùng cho đoạn ray này và các con số ở Kệ kỷ niệm.

## Hình vẽ

- Mọi hình dùng chung token `--art-*`: cảnh tàu, bản đồ, toa tàu. Đổi chế độ sáng/tối là đổi token, hình không đổi.
- Cảnh tàu (`TrainScene`) nhìn ngang. Trời, mặt trời và núi đá vôi đứng yên (`JourneyBackdrop`); đồng lúa, nhà, cây, cột điện và đường ray trôi qua (`JourneyScenery`). Sự chênh lệch đó tạo chiều sâu mà không cần thêm lớp chuyển động.
- Ngã rẽ ven biển thay ruộng bằng biển, thuyền buồm và bãi cát.
- Tàu đứng trên mặt ray (`SCENE_RAIL_Y`). Khi đoàn có nhiều toa, tàu thu nhỏ về phía mặt ray nên bánh không rời ray.
- Cờ đuôi nheo đánh dấu toa đang chọn.
- Quãng đường, tốc độ, vị trí ga và cách nội suy chuyển động giữ nguyên trong `sceneMotion.ts`.

## Trang chính

- Tên ga viết trên nền trời của cảnh tàu; tiến độ tới ga kế tiếp nằm trong một thẻ ở góc phải (dưới 900px: ngay dưới cảnh).
- Dưới cảnh là một tấm vé để điền. Thân vé có mục tiêu, chủ đề, thời lượng và giải lao; cuống vé có ga khởi hành, tổng thời lượng và nút bắt đầu. Mỗi thông tin chỉ hiện một lần.
- Thời lượng là một giá trị trên một hàng: ô nhập số nằm cạnh nhãn, bốn mốc nhanh và thanh trượt ở dưới.
- Từ 700px trở lên, thân vé có hai hàng: mục tiêu cạnh chủ đề, rồi thời lượng cạnh giải lao. Ô mục tiêu cao theo nội dung; lời nhắc riêng tư nằm ngay dưới ô.
- "Tùy chỉnh chuyến đi" vẫn là một mục mở rộng dưới vé, với quy tắc tự mở như trước. Lộ trình cá nhân nằm sau tấm vé vì đó là phần tùy chọn.
- Lộ trình cá nhân là một tuyến ga nằm ngang, chi tiết của bước đang chọn ở ngay dưới. Nét liền là đoạn đã học, nét đứt là đoạn chưa tới. Từ 860px trở xuống, tuyến dựng dọc và chi tiết nằm phía trên.

## Màn tập trung

- Cảnh tàu phủ gần hết cửa sổ. Mục tiêu, lượt học và đồng hồ nằm trên nền trời; tàu chạy bên dưới; nút điều khiển nằm trên cánh đồng gần.
- Biển tên ga đứng trước đường ray, nên không bị tàu hay đồng hồ che.
- Cảnh báo có nền đặc để luôn đọc được. Mục tiêu dài quá ba dòng thì cuộn trong khung của nó.
- Màn hình dọc phóng to cảnh quanh đường ray để tàu không bị quá nhỏ.
- Cách tính giờ, nghỉ, xao nhãng và toàn màn hình không đổi.

## Tài liệu, nhật ký, lịch sử, báo cáo, tài khoản

- Mọi trang mở đầu giống nhau (`page-top`): tiêu đề, một câu giúp hiểu trang, nút thao tác bên phải. Bỏ dòng phụ đề nhỏ phía trên tiêu đề vì nó chỉ lặp lại.
- Nội dung rộng bằng khung trang, cùng lề trái và phải với thanh trên.
- Tài liệu: ba cách thêm nội dung là ba ô có biểu tượng và một dòng nói rõ nhận gì.
- Nhật ký: sổ bìa xanh cổ vịt, nút xuất dữ liệu nằm cạnh tiêu đề.
- Lịch sử và báo cáo: số liệu lên trước, ghi chú về quyền riêng tư nằm dưới bảng (`page-fineprint`), giữ nguyên câu chữ.
- Tài khoản: khu vực quản trị xuống cuối trang vì đa số người học không dùng tới.

## Trang giới thiệu

- Trang cho xem chính app: tấm vé, màn tập trung và bản đồ là thành phần thật, đặt `inert` nên chỉ để nhìn. Phần câu hỏi ôn tập là một ví dụ tĩnh, vì câu hỏi thật cần nguồn và AI.
- Màn đầu là cảnh tàu phủ kín cửa sổ. Tiêu đề nói thẳng sản phẩm là gì và cho ai. Khi mở trang, tàu chạy vào một lần rồi đứng yên; bật giảm chuyển động thì tàu đứng sẵn.
- Từ 900px trở lên, mỗi phần cao ít nhất một màn hình.
- Chỉ có một hành động, "Bắt đầu học", cùng một câu chữ ở thanh trên, màn đầu và cuối trang.
- Bỏ ba ảnh Wikimedia và dòng ghi nguồn: ảnh chụp tàu nước ngoài không nói gì về app và lệch với tranh.
- Trang chỉ nêu tên ga đầu tiên, như trong app.

### Chuyến tàu theo thanh cuộn

- Từ 1000px chiều rộng và 620px chiều cao, trang giới thiệu là một chuyến tàu do người xem lái bằng thanh cuộn (`src/landing/useRide.ts`, GSAP và ScrollTrigger). Sân khấu đứng yên, đồng quê trôi qua, và tàu dừng ở bốn trạm: Tấm vé, Tập trung, Ôn tập, Bản đồ.
- Mỗi chuyển động nói một điều về app: ở trạm Tập trung, sương kéo tới trong khi đồng hồ vẫn chạy rồi tan khi "bạn quay lại"; ở trạm Ôn tập, đoạn ghi chú được tô rồi câu hỏi mới hiện ra; ở trạm Bản đồ, tuyến đã đi được vẽ dần.
- Chặng cuối đổi thời điểm trong ngày: chế độ sáng đi tới tối, chế độ tối đi tới bình minh. Hai bảng màu là `.art-day` và `.art-night` trong `theme.css`; cảnh thứ hai mờ dần lên trên cảnh thứ nhất nên không phải tô lại hình ở mỗi khung.
- Chỉ dùng một timeline có `scrub`. Không bắt dính (snap) và không chặn cuộn.
- Màn nhỏ, người bật giảm chuyển động và lúc chưa có script đều thấy trang thường: cùng nội dung, không phần nào bị ẩn. Màn nhỏ vẫn có cú tàu vào ga lúc mở trang.
- Liên kết mục cuộn tới lúc trạm đó đã hiện đủ và chuyển focus vào tiêu đề của nó.
- GSAP nằm trong gói tải riêng của trang giới thiệu, nên app không nặng thêm. Giấy phép "Standard no charge" của GSAP cho phép dùng miễn phí, kể cả thương mại.

## Bản đồ hành trình

- Bản đồ là một bức tranh nhìn chếch từ trên xuống (`JourneyPoster`, hình trong `MapArt`). Đường ray có ba tầng: làng quê và đồng gió, rừng thông, rồi đèo và thành phố lúc mặt trời mọc. Tàu lên tầng trên qua hầm trong núi, nên luôn đứng thẳng và chữ trên thân luôn đọc được. Ngã rẽ ven biển thay núi bằng biển và hải đăng.
- Phần chưa tới là nét chì trên giấy: cùng một hình, bỏ màu và làm nhạt. Màu lan theo tàu trong từng tầng, mép như vệt cọ.
- Tên ga chỉ hiện khi đã tới. Ở ga cuối, cả tấm được tô.
- Dưới bản đồ là năm bưu thiếp cắt từ chính hình đó; bưu thiếp của ga chưa tới còn là nét chì.

## Đoàn tàu và phong cảnh

- Đầu tàu và toa vẽ một lần trong `TrainArt`, dùng cho cả cảnh tàu lẫn bản đồ. Màu sơn là token hoặc màu toa của người học; sáng tối phủ lên trên nên màu nào cũng có khối.
- Phong cảnh có ba lớp núi đá vôi mờ dần vào sương, nhà ngói, tre, cau, trâu, cò và ruộng lúa. Hình dựng bằng các hàm trong `artShapes`, luôn ra cùng một kết quả, và nối liền khi trôi.

## Toa tàu

- Trang Toa cho xem bên trong toa (`CarriageInterior`): màu toa là màu giấy dán tường, đồ trang trí nằm ở bệ cửa sổ, cửa sổ nhìn ra cùng phong cảnh với cảnh tàu. Ban ngày nắng rọi qua cửa sổ; chế độ tối thì đèn bàn sáng.
- Mỗi ga đã tới là một bưu thiếp treo trên vách. Có thêm một kiện hành lý sau chuyến đầu tiên.
- Đổi màu, đồ trang trí và tên nằm ngay dưới hình. Trên điện thoại, toa cuộn ngang thay vì bị cắt.
