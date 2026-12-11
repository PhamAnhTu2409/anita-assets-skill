---
name: anita-assets-skill
description: Dựng và xuất bộ asset nhân vật Anita 100% vector SVG bằng mã tọa độ/Bézier (Style A tối giản cho video vũ trụ, Comic Volumetric siêu anh hùng cho video phân tích Marvel/DC, và Avatar kênh v1/v2). Cấm tuyệt đối Gen AI tạo ảnh, auto-trace bitmap và nhân vật stock.
---

# Anita Assets Skill — Quy trình dựng Asset Vector SVG chuẩn

Skill này đóng gói toàn bộ quy tắc thiết kế, kịch bản vẽ vector tất định (deterministic) và tài nguyên font OFL để dựng nhân vật dẫn chuyện **Anita** và avatar kênh **Ngắm sao cùng Anita / Giải Mã Cùng Anita**.

## 1. Quy tắc tối thượng (Zero-Violation)

1. **100% Scripted Vector Geometry — Cấm Gen AI**: Tuyệt đối không dùng mô hình tạo ảnh AI, không auto-trace bitmap, không nhúng `<image>` hoặc chuỗi `base64`, không tải nhân vật/đạo cụ stock.
2. **Tất định 100% (Deterministic)**: Không dùng `Math.random()`, không truy cập mạng lúc render; mọi hình học được viết bằng tọa độ và đường cong Bézier trong Node.js và rasterize qua `@resvg/resvg-js`.
3. **Giữ nguyên nhận diện Anita**: Nữ, tóc vàng mật ong dài phủ vai, mái ngang mềm hơi lượn, kính tròn lớn gọng tối. Không tự ý đổi kiểu tóc, bỏ kính, đổi mắt anime hay thêm tai thú.

## 2. Phân luồng phong cách (Style Routing)

Trước khi sửa hoặc thêm pose/biểu cảm/trang phục, đọc đúng tài liệu quy tắc tương ứng:

| Dòng sản phẩm | Script nguồn | Tài liệu quy tắc | Bảng mẫu tham chiếu |
|---|---|---|---|
| **Style A — 2D tối giản** (video minh họa vũ trụ, tay chân nét đơn) | `scripts/draw-anita.mjs` | [docs/QUY-TAC-VE-ANITA.md](docs/QUY-TAC-VE-ANITA.md) | `previews/anita-model-sheet.png` |
| **Comic Volumetric** (video phân tích Marvel/DC trên nền trang truyện thật) | `scripts/draw-anita-comic.mjs` | [docs/QUY-TAC-VE-ANITA-COMIC.md](docs/QUY-TAC-VE-ANITA-COMIC.md) | `previews/anita-comic-superhero-sheet.png` |
| **Avatar kênh v1** (Mali Bold / Itim / Patrick Hand) | `scripts/draw-channel-avatar.mjs` | [docs/QUY-TAC-VE-ANITA.md](docs/QUY-TAC-VE-ANITA.md) (Mục 14) | `previews/avatar-v1-handwriting-options.png` |
| **Avatar kênh v2** (Pangolin chữ viết tay nghịch) | `scripts/draw-channel-avatar-v2.mjs` | [docs/QUY-TAC-VE-ANITA.md](docs/QUY-TAC-VE-ANITA.md) (Mục 15) | `previews/avatar-v2-compare-v1-v2.png` |

> **Lưu ý chọn style**: Không đặt Style A nét đơn tối màu đè trực tiếp lên footage truyện tranh Marvel/DC thật. Dòng video truyện tranh bắt buộc dùng **Comic Volumetric** có khối giải phẫu, giáp/trang phục phù hợp chủ đề (`doom-monarch`, `cosmic-hero`, `arcane-supreme`), viền die-cut sticker `#FFFDF7` + drop shadow hoặc khung huy hiệu `badges/` chống chìm.

## 3. Quy tắc kỹ thuật cứng cho bản Comic Volumetric

- **Khóa tỷ lệ tay 1:1 bằng toán học**: Bắp tay (`L_upper`) và cẳng tay (`L_fore`) đều nằm trong `[44, 52]` đơn vị, tỷ lệ `L_upper / L_fore ∈ [0.88, 1.14]`. Script tự chạy startup assertion và `throw new Error` nếu bất kỳ pose nào vi phạm.
- **Phối cảnh 3D & Động học bàn tay**:
  - `reading-comic`: mặt trang sách quay về phía Anita, khán giả thấy gáy sách + bìa ngoài + nêm trang giấy; 4 ngón mỗi bên vòng bấu mép bìa; mắt nhìn xuống.
  - `holding-tome`: sách dựng dọc áp sườn, cánh tay đè bên ngoài, bàn tay vòng đỡ dưới đáy sách chịu trọng lực.
  - `citing-comic`: sách mở xoay 3/4 hướng khán giả, lòng bàn tay trái ngửa đỡ đáy, ngón trỏ phải chạm đúng trang.
  - `thinking-chin` / `adjusting-glasses` / `wall-peek-*`: tính IK chuẩn để đầu ngón tay chạm đúng mốc giải phẫu (đáy cằm, vành kính, mép tường `x = 0`).

## 4. Cách cài đặt và chạy lệnh

Cài dependency một lần (khóa `@resvg/resvg-js@2.6.2`):

```bash
npm ci
```

Các lệnh xuất chuẩn (mặc định ghi vào `output/`, có thể đổi đích bằng biến môi trường `YT_OUTPUT_DIR`):

```bash
# Style A (11 SVG + 11 PNG: 3 poses, 6 expressions, 1 avatar, 1 model sheet)
npm run draw
npm run draw:svg

# Comic Volumetric (3 suits: doom-monarch, cosmic-hero, arcane-supreme)
npm run draw:comic
npm run draw:comic:svg
node scripts/draw-anita-comic.mjs --only=doom-monarch

# Avatar kênh v1 & v2 (dùng font SIL OFL 1.1 trong resources/, không cần mạng)
npm run draw:avatar
npm run draw:avatar:v2
```

Xuất ra thư mục tùy chỉnh (PowerShell):

```powershell
$env:YT_OUTPUT_DIR = "E:\thu-nghiem-anita"
npm run draw:comic
```

## 5. Checklist kiểm định sau mỗi lần sửa mã vẽ

1. Chạy script dựng thật (`npm run draw*`) đạt exit code `0` (vượt qua kiểm toán tỷ lệ tay `1:1` nếu là bản Comic).
2. Mở xem trực tiếp PNG bảng tổng hợp và các pose mới thêm — không chỉ kiểm tra bằng mắt trên mã SVG.
3. Xác nhận nền trong suốt (RGBA) cho mọi asset rời, không cắt mép viền sticker/bóng đổ vào biên canvas, không hở khe cổ, và giữ đúng độ tương phản giữa đạo cụ với trang phục.
4. Nếu chỉnh sửa nguồn, luôn xuất lại cả SVG lẫn PNG; không sửa riêng PNG mà bỏ qua script nguồn.
