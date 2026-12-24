# Dựng lại giao diện: đợt 1 (token, khung app, trang ga)

> Phần màu, chữ và hình vẽ đã được thay bằng `2026-12-24-daylight-redesign.md`.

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

# Đợt 2: cảnh tàu, bản đồ, toa tàu

Cảnh tàu chạy, bản đồ khám phá và trang Toa trước đây dùng ba cách vẽ khác nhau (đồng cỏ phấn màu, tờ giấy sáng, toa ban ngày), không theo tông "Đường ray đêm". Đợt này vẽ lại cả ba theo một ngôn ngữ chung. Hình học, chuyển động, sương và kích thước tàu giữ nguyên.

## Ý chính

Vùng quê đang ngủ, đoàn tàu là nguồn sáng ấm duy nhất đang chạy qua. Cả ba bề mặt là cảnh đêm ở cả chế độ sáng lẫn tối, giống phần chrome của tàu.

- Đất xanh đêm ngả lục `#1d3b4c`, ruộng lúa nước `#183449` có vệt trăng, sông `#10263d`.
- Ánh trăng `#c9d6e6` từ góc trên bên trái viền ngọn cây, mặt nước và mép đường ray.
- Nhà dân là mái tối với một quầng đèn kem nhạt hắt ra sân, không dùng hổ phách.
- Hổ phách `#f2b544` chỉ dành cho đoàn tàu: đèn pha và luồng sáng phía trước, cửa sổ sáng đèn, viền toa đang chọn, và vạch tuyến đã đi trên bản đồ.
- Bốn màu toa giữ nguyên vì máy chủ kiểm tra đúng bốn giá trị đó; mỗi toa có viền kem để tách khỏi nền.

## Cảnh tàu

- Khung cảnh có lớp `night-surface`, nên thanh công cụ và chú thích cũng là chrome đêm.
- Đường ray: đá ba-lát tối, tà vẹt tối, ray thép sáng nhạt.
- Đầu tàu xanh đêm có đèn pha và một vệt sáng chiếu lên đường ray phía trước. Toa có hàng cửa sổ sáng hai bên và một dải sáng mờ hắt xuống ba-lát.
- Ga, trạm nghỉ, ga cuối: sân ga đá nhạt, mái tối, hai đèn kem. Biển tên ga dùng `--font-sign` trên bảng xanh đêm.
- Không có `filter` nào trong lớp cảnh đang trôi.

## Bản đồ

- Nền là hải đồ đêm `#13233a` có lưới kinh vĩ rất mờ. Hồ, biển, sông dùng cùng bảng màu với cảnh tàu.
- Tuyến đã đi là vạch hổ phách có quầng sáng nhẹ. Ga đã mở là vòng hổ phách, tên ga dùng `--font-sign`.
- Sương là màn sương đêm sáng hơn mặt đất một bậc, để vùng chưa tới vẫn đọc được là bị che.
- Khối tiến độ khám phá và chú giải đọc token, nên đúng màu ở cả hai chế độ.

## Trang Toa

- Toa nhìn ngang dưới trăng, sau lưng là núi đá vôi, trước mặt là ruộng nước phản chiếu trăng.
- Cửa sổ sáng đèn hổ phách, ánh đèn hắt xuống ruộng. Đồ trang trí ở cửa sổ đầu (chậu cây, chồng sách, dây sao giấy) vẽ bằng SVG thành bóng đen trên nền đèn, không còn dùng ký tự Unicode.
- Gradient trong cảnh có `id` riêng theo `useId`, nên nhiều cảnh trên một trang không đè nhau.

# Trang đăng nhập

Khung đăng nhập trong trang tài khoản (`AuthForm`) trước đây là một biểu mẫu hai cột chung chung: nhãn nhỏ phía trên, tấm vé xoay nghiêng, nút chọn dạng viên thuốc, hai tiêu đề lặp nhau và dấu `✓` vẽ bằng CSS. Đợt này dựng lại thành một tấm vé. Hành vi, trường nhập, kiểm tra dữ liệu, ý nghĩa lỗi, `id` và liên kết `aria` giữ nguyên.

## Ý chính

- Cả khung là một tấm vé có mép trên hổ phách như vé lên tàu. Bên trái là cuống vé đêm (`night-surface`, giống nhau ở cả hai chế độ), bên phải là nửa giấy chứa biểu mẫu.
- Giữa hai nửa là đường xé: hàng lỗ đục và hai khấc bán nguyệt sơn bằng `--bg`, như nhìn xuyên qua tấm vé xuống nền trang. Đây là điểm nhấn duy nhất; phần còn lại giữ yên.
- Cuống vé: dải "Viễn Du" không còn xoay, tiêu đề lớn, rồi ba điều tài khoản giữ lại, vẽ thành các ga hổ phách trên một đường ray dọc thay cho ký tự `✓`.
- Hai chế độ "Đăng nhập" / "Tạo tài khoản" là cặp tab gạch chân trên giấy. Nút hiện mật khẩu dùng biểu tượng mắt của lucide, nhãn đọc màn hình giữ nguyên.
- Hổ phách chỉ dành cho nút gửi và các ga trên cuống vé.
- Chuyển động duy nhất: tiêu đề cuống vé trượt lên 6px khi đổi chế độ; tắt khi người dùng chọn giảm chuyển động.
- Dưới 700px, cuống vé nằm trên, đường xé chạy ngang, danh sách ga ẩn đi để biểu mẫu ở gần đầu trang.
- Ghi chú quyền riêng tư trỏ tới mục "Dữ liệu và quyền riêng tư" ở cuối trang, vì giữa hai phần còn khối công cụ nội bộ.

# Đợt 3: vé lên tàu và màn tập trung

Đợt này vẽ lại hộp thoại vé và màn tập trung. Luồng vé (mục "Vé lên tàu" của `2026-12-11-train-journey-return.md`), đồng hồ phiên, nghỉ theo lịch, tính xao nhãng, toàn màn hình và lưu phiên giữ nguyên.

## Vé lên tàu

- Vé cùng họ với vé đăng nhập: mép trên hổ phách, nửa giấy bên trái, cuống đêm bên phải, giữa là đường xé có hàng lỗ đục và hai khấc. Lỗ và khấc sơn bằng màu nền hộp thoại, như nhìn xuyên qua tấm vé.
- Nửa giấy màu kem `#f4efe2`, chữ mực `#13233a`, giống nhau ở cả hai chế độ, nên tấm vé nổi lên trên hộp thoại đêm.
- Trên nửa giấy: dải "Viễn Du" và kiểu chuyến (Một mình, Cùng đoàn, Cùng chuyến); ga đi viết bằng `--font-sign`, nối với tuyến (Qua núi, Ven biển) bằng một đoạn ray; rồi mục tiêu, chủ đề và toa.
- Cuống đêm (`--rail-bg`, tối hơn hộp thoại một bậc): mã chuyến, thời gian tập trung, giải lao và tổng thời lượng. Tổng thời lượng là con số lớn nhất của cuống, màu hổ phách.
- Bỏ tranh phong cảnh mờ và hình trang trí trên dải đầu vé. Đoạn ray giữa ga đi và tuyến đã nói điều đó.
- Nút "Lên tàu" có biểu tượng đầu tàu. "Sửa lại", Esc và trả focus giữ như cũ.
- Dưới 560px: cuống nằm dưới nửa giấy, đường xé chạy ngang.

## Màn tập trung

- Cảnh tàu và bảng phiên là một khung đêm liền. Từ 1200px, bảng đặt đè góc dưới trái của cảnh như trước. Dưới 1200px, bảng nối ngay dưới cảnh trong cùng khung, ngăn bằng một đường kẻ, không còn là hai khối rời.
- Khi phiên có nghỉ theo lịch, dưới nhãn "Lượt học 2/3" có một dải ray: mỗi lượt học là một đoạn, mỗi lần nghỉ là một ga nhỏ giữa hai đoạn. Đoạn đã đi và ga đã qua sáng hổ phách, đoạn đang đi sáng một nửa. Dải chỉ để nhìn; nhãn chữ vẫn là thông tin cho trình đọc màn hình.
- Đồng hồ lật là bảng giờ tàu: mỗi ô nền `--rail-bg`, đường bản lề tối ngang giữa, số màu kem.
- Hàng điều khiển: "Toàn màn hình" (biểu tượng phóng to/thu nhỏ) và nút sáng/tối là nút phụ bên trái; "Kết thúc và lưu phiên" có biểu tượng cờ, viền rõ, nằm bên phải. Trạng thái toàn màn hình là một dòng chữ nhỏ dưới hàng nút.
- "Tài liệu" và "Chi tiết phiên" bên dưới khung có mũi tên xoay khi mở, cùng chiều rộng với khung.
- Không thêm chuyển động mới. Mũi tên xoay tắt khi bật giảm chuyển động.

# Đợt 4: màn kết thúc phiên và quiz

- Kết quả phiên nằm ngay dưới cảnh tàu về ga, trong cùng một khung đêm, giống cách màn tập trung ghép cảnh với bảng phiên. Bốn thẻ chỉ số rời và thẻ bạn đồng hành riêng được gộp thành một bảng: lời nhận xét của bạn đồng hành ở trên, bốn chỉ số ở dưới, ngăn nhau bằng đường kẻ thay vì thẻ.
- Bốn chỉ số là một danh sách định nghĩa (`dl`). Câu "XP không đo mức độ thành thạo" vẫn giữ nguyên.
- Bỏ dòng phụ đề "Mỗi phút đều có ý nghĩa" ở đầu trang; tiêu đề và mục tiêu của phiên đã đủ.
- Câu hỏi học tập là một phần của "Ôn tập phiên học", nên tiêu đề quiz là `h3`, điểm là `h4`, phần kiến thức cần ôn là `h5`. Bỏ dòng phụ đề lặp lại "Ôn tập phiên học" trong khung quiz.
- "Về lộ trình" là nút chính và đứng đầu hàng nút cuối trang; trên điện thoại các nút chiếm cả hàng.
- Logic phiên, quiz và đồng bộ không đổi.

# Đợt 5: không gian học

- Giữ khung hai cột của trang ga (nội dung ôn tập bên trái, thiết lập buổi học bên phải, cột phải nền nổi hơn một bậc). Đợt 6 thay bố cục này.
- Bên trong khung, mỗi khối là một phần ngăn bằng đường kẻ, không còn là thẻ trong thẻ: "Giải bài tập bằng AI", khung "Nhờ AI soạn", ô nhập đề, giải lao giữa giờ, câu hỏi ôn tập cùng Quiz AI, và quy tắc chuyến đi. Ô "Tổng thời lượng" vẫn có viền vì đó là phần tóm tắt.
- Việc làm phẳng chỉ áp dụng trong khung này. Bộ chọn thời lượng ở phần hướng dẫn và form chuyến nhanh vẫn giữ khung giải lao như cũ.
- Ô tích "Chuẩn bị câu hỏi trong lúc học" nằm cạnh nhãn của nó (trước đây bị đẩy lên dòng riêng).
- Nút chọn tệp được tạo kiểu như nút phụ.
- Bỏ hai dòng phụ đề "Hành trang học tập" và "Lộ trình của bạn"; tiêu đề hai cột đã đủ.
- Không đổi logic soạn lộ trình, nội dung ôn tập, bài tập, quiz hay thời lượng.

# Đợt 6: vé chuyến tiếp theo ở trang ga

Liên quan: #154. Trước đợt này, nút "Bắt đầu buổi học" nằm ở khoảng 4298px trên trang cao 4656px khi xem trên điện thoại 390px, sau phần nhập nội dung, bài tập AI, giải lao, câu hỏi và quy tắc.

- Khung trang ga còn một cột. Khối đầu tiên là "Chuyến tiếp theo": mục tiêu, chủ đề, thời lượng (kèm giải lao) và nút bắt đầu, có mép trên hổ phách như vé lên tàu.
- Từ 1100px trở lên, mục tiêu và chủ đề nằm bên trái, bộ chọn thời lượng bên phải, nút bắt đầu ở dưới.
- Nội dung ôn tập (kể cả bài tập AI), câu hỏi sau buổi học và quy tắc chuyến đi nằm trong một mục mở rộng "Tùy chỉnh chuyến đi" ngay dưới vé. Dòng tóm tắt cho biết đã có nội dung hay chưa và số câu hỏi, hoặc báo "Số câu hỏi chưa hợp lệ".
- Bên trong mục đó, nội dung ôn tập và câu hỏi giữ hai cột như trước; dưới 1100px xếp thành một cột.
- Mục này đóng khi mở trang. Nó tự mở khi có điều đang chặn nút bắt đầu (bản ôn tập AI chờ xác nhận, đang đọc tệp, số câu hỏi sai) và khi một trang khác chuyển focus vào bên trong (nút "Thêm ghi chú", "Tải tài liệu", "Nhờ AI soạn" ở thư viện, hay mở lại nguồn đã ôn).
- Các điều khiển bị ẩn vẫn được giữ trong trang, nên giá trị mặc định và phần chuẩn bị đang chạy không mất. Không đổi cách bắt đầu phiên, giải lao, tính xao nhãng hay hộp thoại vé.

# Trang giới thiệu dùng chung khung với app

Trang giới thiệu (`src/landing/`) trước đây có thanh trên trong suốt, ảnh tàu ban ngày, tiêu đề in hoa bằng chữ biển ga và nút viên thuốc, nên bấm "Lên tàu ngay" giống như chuyển sang một sản phẩm khác.

- Trang mang lớp `adventure`, nên chữ, nút, viền focus và nút sáng/tối là của app. Thanh trên là `topbar`, đầu trang là `journey-hero` với đúng cảnh tàu đang đỗ của trang ga. `landing.css` chỉ còn bố cục riêng của trang.
- Cảnh tàu ở đây chỉ để nhìn (`inert`), vì nút chọn toa và phóng to thuộc về app.
- Tiêu đề dùng Be Vietnam Pro. Chữ biển ga chỉ còn ở tên ga, như trong app.
- Trên điện thoại, thanh trên giữ logo, nút sáng/tối và "Vào hành trình"; các liên kết mục được ẩn vì trang không có thanh tab ở đáy.
- Các hướng đã cân nhắc: chỉ đổi khung và giữ ảnh sa mạc (đầu trang vẫn lệch với cảnh đêm), hoặc sửa app theo trang giới thiệu (phải làm lại gần hết các màn). Đã chọn đổi cả khung lẫn hình đầu trang; ba ảnh ở các phần dưới giữ nguyên.

# Khảo sát lần đầu dùng chung khung với app

Liên quan: #165. Khảo sát lần đầu nằm giữa trang giới thiệu và trang ga nhưng trước đây là một thẻ trắng trên nền nhạt, nên người mới thấy giao diện đổi kiểu hai lần.

- Đầu trang là `journey-hero` với đúng cảnh tàu đang đỗ của trang ga, chỉ để nhìn (`inert`). Cảnh thấp hơn trang ga (112–240px) để câu hỏi đầu tiên vẫn nằm trong màn hình ở 390×844.
- Số câu, tiêu đề, câu giới thiệu và đường ray bốn ga nằm trên nền đêm. Đường ray theo cách tô của trang ga: bước đã qua màu kem, bước hiện tại hổ phách. Ga cuối là "Vé của bạn". Màn chào chưa có đường ray.
- Form nằm thẳng trên nền trang, cùng lề trái với trang giới thiệu và trang ga. Từ 900px, các phần của mỗi bước xếp cạnh nhau; dưới mức đó là một cột.
- Màn chào, ba câu hỏi và màn vé dùng chung đầu trang này. Tiêu đề dùng Be Vietnam Pro vì đây không phải tên ga.
- Các bước và câu chữ theo mục "Khảo sát và hướng dẫn lần đầu" trong `2026-11-05-goal-first-learning-design.md`.
- Hướng đã cân nhắc: giữ form một cột hẹp ở giữa và chỉ thêm cảnh tàu (sửa ít hơn, nhưng form lệch lề với tiêu đề và trang dài hơn).
