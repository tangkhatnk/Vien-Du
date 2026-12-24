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

Nunito cho mọi chữ, đóng gói qua `@fontsource-variable/nunito` (có bộ tiếng Việt), chạy offline trong Electron. Tên ga là chữ lớn nhất trong app, độ đậm 750. Nunito được chọn vì dấu tiếng Việt thoáng, nét bo tròn hợp với tranh, chữ số dễ đọc ở đồng hồ.

## Hình vẽ

- Mọi hình dùng chung token `--art-*`: cảnh tàu, bản đồ, toa tàu. Đổi chế độ sáng/tối là đổi token, hình không đổi.
- Cảnh tàu (`TrainScene`) nhìn ngang. Trời, mặt trời và núi đá vôi đứng yên (`JourneyBackdrop`); đồng lúa, nhà, cây, cột điện và đường ray trôi qua (`JourneyScenery`). Sự chênh lệch đó tạo chiều sâu mà không cần thêm lớp chuyển động.
- Ngã rẽ ven biển thay ruộng bằng biển, thuyền buồm và bãi cát.
- Tàu đứng trên mặt ray (`SCENE_RAIL_Y`). Khi đoàn có nhiều toa, tàu thu nhỏ về phía mặt ray nên bánh không rời ray.
- Cờ đuôi nheo đánh dấu toa đang chọn.
- Bản đồ vẫn nhìn từ trên xuống vì đó là bản đồ.
- Quãng đường, tốc độ, vị trí ga và cách nội suy chuyển động giữ nguyên trong `sceneMotion.ts`.
