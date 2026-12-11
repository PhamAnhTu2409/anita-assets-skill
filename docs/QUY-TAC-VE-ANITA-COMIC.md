# Anita (Comic Volumetric) — Quy tắc thiết kế Asset tự sự cho video Marvel / DC Comics

Tài liệu này quy định chuẩn kỹ thuật và thị giác bắt buộc khi dựng asset nhân vật nữ dẫn chuyện **Anita** cho dòng video phân tích truyện tranh siêu anh hùng (**Giải Mã Cùng Anita**, ví dụ Doctor Doom, Marvel/DC lore) có sử dụng trực tiếp các trang/panel truyện tranh thật trên khung hình.

> **Phân tách rõ với Mẫu A (`QUY-TAC-VE-ANITA.md`)**:
> - **Mẫu A (`draw-anita.mjs` → `output/anita-a/`)**: Tay chân nét đơn tối giản, chỉ dùng cho dòng video minh hoạ vẽ lại 100% (hàng không vũ trụ). **Không** dùng Mẫu A nét đơn tối màu đặt đè trực tiếp lên footage truyện tranh thật vì sẽ bị lệch ngôn ngữ tạo hình và chìm vào nền tối.
> - **Mẫu Comic Volumetric (`draw-anita-comic.mjs` → `output/anita-comic-superhero/`)**: Chuẩn bắt buộc cho dòng video siêu anh hùng Marvel/DC. Giữ nguyên nhận diện khuôn mặt Anita nhưng dựng thân hình có khối giải phẫu comic, mặc giáp/trang phục siêu anh hùng và bọc viền nổi chống chìm.

---

## 1. Nguyên tắc tối thượng: 100% Dựng bằng Script Vector — Cấm Gen AI

1. **Tuyệt đối không dùng mô hình tạo ảnh AI (Gen AI)** dưới mọi hình thức (không sinh nhân vật, trang phục, sách, nền hay texture bằng AI).
2. **Không auto-trace ảnh chụp/bitmap**, không nhúng `<image>` hoặc chuỗi `base64`, không tải nhân vật/đạo cụ stock từ ngoài.
3. **100% hình học phải được viết bằng mã toạ độ và đường cong Bézier** trong script Node.js (`tools/anita-assets/draw-anita-comic.mjs`) và rasterize sang PNG qua `@resvg/resvg-js` sẵn có.
4. Chương trình vẽ phải **tất định 100% (deterministic)**, không dùng `Math.random()`, không gọi mạng khi chạy; cùng một nguồn mã phải xuất ra kết quả giống hệt từng pixel.

---

## 2. Nhận diện cốt lõi & Tạo hình Comic Siêu Anh Hùng

Dù đổi sang bất kỳ bộ giáp siêu anh hùng nào của Marvel/DC, nhân vật dẫn chuyện bắt buộc giữ nguyên nhận diện **Anita**:

- **Tóc**: Vàng mật ong dài (`#DDB46D`), mảng mái lượn mềm sáng hơn (`#F3D79B`), lớp bóng tóc phía trong (`#B68942`) đóng kín sau gáy để không tạo khe hở thủng dưới cằm.
- **Kính tròn**: Hai tròng tròn lớn tâm `(-26, 4)` và `(26, 4)` bán kính `22.5` theo hệ toạ độ đầu, gọng tối `#1C1E24` dày `3.4`, có vệt sáng chéo kiểu comic (`#FFFFFF`) trên mặt kính.
- **Mặt**: Da sáng `#F6DDD0` kèm mảng bóng đổ hàm dưới bên phải `#E2BEA9`; mắt bầu dục có chấm bắt sáng trắng (catchlight); biểu cảm điều khiển qua lông mày, vị trí con ngươi và khuôn miệng.
- **Thân & Giáp (Volumetric Comic)**:
  - Canvas chuẩn toàn thân: `viewBox="0 0 420 560"` (xuất `1260 × 1680` PNG RGBA).
  - Canvas chuẩn bán thân / huy hiệu góc: `viewBox="20 10 380 380"` (xuất `1140 × 1140` PNG RGBA).
  - Nét mực đen kiểu truyện tranh Mỹ (`#14161B`, độ dày `3.4–4.2`), phân tách mảng sáng (cel-highlight) và mảng tối (cel-shadow) rõ ràng trên ngực giáp, cầu vai, áo choàng, ống tay gauntlet và bốt.

### Ba bộ trang phục chuẩn hiện có trong `SUITS`
1. `doom-monarch`: Áo choàng xanh lục bảo có mũ choàng vai, cặp khuy vàng nối xích ngang ngực, giáp thép titan xám bạc (hợp chủ đề Doctor Doom / phản diện Marvel).
2. `cosmic-hero`: Suit xanh hoàng gia, áo choàng đỏ, cầu vai & thắt lưng vàng, vương miện nhỏ và biểu tượng khiên chữ **A** giữa ngực (dùng chung cho Marvel/DC).
3. `arcane-supreme`: Tunic xanh đêm, áo choàng đỏ cổ dựng cao viền vàng, ấn chú con mắt ma thuật trước ngực (hợp chủ đề phép thuật, *Doctor Strange*, *Blood Hunt*).

---

## 3. Quy tắc Giải phẫu & Khoá tỷ lệ tay 1:1 bằng Toán học

Để triệt tiêu hoàn toàn lỗi vẽ tay quá dài, quá ngắn hoặc lệch vế:

1. **Dựng khối theo pháp tuyến (`taperedSegmentPaths`)**: Cánh tay không vẽ bằng một nét đơn mà dựng từ hai khối hình thang vát theo vector pháp tuyến vuông góc với trục xương:
   - **Bắp tay (Vai → Khuỷu)**: Bán kính thuôn từ `11.5` xuống `9.5`, kèm khớp tròn khuỷu tay `r = 9.5`.
   - **Cẳng tay / Gauntlet (Khuỷu → Cổ tay)**: Bán kính thuôn từ `10.5` xuống `8.2`, kèm vòng cổ giáp loe (`12.2 → 11.0`) và bàn tay có ngón định hướng theo góc `atan2(dy, dx)`.
2. **Kiểm toán tỷ lệ tự động khi chạy script (Mandatory Startup Assertion)**:
   - Tại mốc vai chuẩn `(162, 224)` và `(258, 224)`, mọi tư thế trong `POSES` bắt buộc thoả mãn đồng thời:
     - Chiều dài bắp tay $L_{\text{upper}} = \text{hypot}(x_e - x_s, y_e - y_s) \in [44, 52]$ đơn vị.
     - Chiều dài cẳng tay $L_{\text{fore}} = \text{hypot}(x_w - x_e, y_w - y_e) \in [44, 52]$ đơn vị.
     - Tỷ lệ $L_{\text{upper}} / L_{\text{fore}} \in [0.88, 1.14]$ (chuẩn `1 : 1`).
   - Nếu bất kỳ tư thế mới nào vượt ngoài khoảng này, script bắt buộc `throw new Error(...)` và từ chối xuất file.

---

## 4. Quy tắc Góc nhìn Vật lý, Phối cảnh 3D & Động học Bàn tay

Mọi đạo cụ (đặc biệt là sách/truyện tranh) và động tác tay chạm cơ thể phải đúng thực tế vật lý (hướng nhìn, trọng lực, điểm tựa và thứ tự che khuất `Z-order`):

### 4.1. Khi nhân vật đang CẦM SÁCH ĐỌC (`reading-comic`)
- **Hướng vật lý của sách**: Muốn người nói đọc được chữ thì mặt trang giấy mở phải **quay vào mặt Anita**, tuyệt đối **không** vẽ mặt trang giấy trắng lật ngược ra phía khán giả.
- **Phối cảnh từ góc máy trước**: Sách mở chữ V (~115°) hơi ngửa lên (~35°). Khán giả nhìn thấy:
  1. **Gáy sách thẳng đứng** ở chính giữa.
  2. **Hai tấm bìa cứng ngoài/sau** vát chéo sang hai bên.
  3. **Nêm độ dày xấp trang giấy trắng** lộ ra dọc theo khe chữ V phía trên đỉnh bìa.
- **Tay & Ánh nhìn**: Cánh tay nằm phía sau/ngoài bìa, nhưng **4 ngón tay mỗi bên phải vòng qua mép ngoài bấu lên mặt bìa trước** (ngón cái khuất phía trong giữ trang). Con ngươi mắt hạ thấp (`cy = 10`) nhìn xuống trang sách.

### 4.2. Khi nhân vật KẸP SÁCH Ở SƯỜN (`holding-tome`)
- **Hướng vật lý của sách**: Sách đóng kín và **dựng dọc (`hướng dọc`)** áp sát mạng sườn (nghiêng tự nhiên `~5°`), hai mặt bìa phẳng ép song song với mặt phẳng sườn (sagittal plane), **không** xoay ngang hay phơi phẳng mặt bìa ra trước ngực.
- **Phối cảnh 3 mặt khối hộp**: Từ phía trước chỉ thấy **gáy sách hẹp thẳng đứng** (`~13px × 78px`), **mặt bìa ngoài thu hẹp mạnh theo phối cảnh xa–gần** (`~18px`), và **mặt cắt giấy trắng nhỏ trên đỉnh sách**.
- **Thứ tự lớp (`Z-order`) & Trọng lực**:
  `Thân giáp` → `Sách dựng dọc sát sườn` → **`Cánh tay trái đè bên ngoài kẹp sách vào sườn`** → **`Bàn tay trái vòng xuống đỡ ngay dưới đáy sách`** (chịu trọng lực để sách không rơi).

### 4.3. Khi ĐƯA SÁCH CHỈ TRANG CHO KHÁN GIẢ (`citing-comic`)
- **Hướng vật lý của sách**: Sách mở xoay nghiêng **phối cảnh 3/4** hướng ra người xem (trang xa hẹp hơn trang gần, lộ độ dày xấp giấy ở cạnh đáy và các khung panel trên trang).
- **Điểm tựa chịu lực**: Cánh tay trái đi phía dưới, **lòng bàn tay trái ngửa lên đỡ ngay dưới gáy/đáy sách**; cánh tay phải vươn sang với **đầu ngón trỏ chạm đúng vào mặt trang sách**, ánh mắt nhìn thẳng ra khán giả thuyết minh.

### 4.4. Khi TAY TƯƠNG TÁC VỚI CẰM / KÍNH (`thinking-chin`, `adjusting-glasses`)
- Phải tính động học ngược (IK) trên đúng tỷ lệ tay `1 : 1` để điểm cuối của ngón tay chạm thật vào mốc giải phẫu:
  - **Chống cằm (`thinking-chin`)**: Cẳng tay trái vắt ngang bụng đỡ ngay dưới khuỷu tay phải; cẳng tay phải dựng lên để bàn tay ôm sát đúng đáy cằm `(210, 191)` (không để tay lơ lửng ngang cổ/vai).
  - **Đẩy kính (`adjusting-glasses`)**: Đầu ngón trỏ phải chạm đúng toạ độ vành ngoài gọng kính phải `(258.5, 134)`.

### 4.5. Độ tương phản màu giữa Đạo cụ và Trang phục
- Không dùng cùng một mã màu của áo giáp/áo choàng cho bìa sách khiến đạo cụ chìm vào thân người:
  - Giáp xanh lục bảo (`doom-monarch`) → Sách bìa đỏ đô (`#B82934` / `#8C1B24`).
  - Áo choàng đỏ (`cosmic-hero`) → Sách bìa da nâu gỗ (`#9C4D2B` / `#75361B`).
  - Áo choàng đỏ–tím (`arcane-supreme`) → Sách cổ xanh lục bảo (`#287A4B` / `#1B5735`).

### 4.6. Anita bám mép video, nhìn vào nội dung (`wall-peek-*`)

- Thân nghiêng từ ngoài mép trái vào; phần lớn thân nằm ngoài video. Đầu nhìn vào khung truyện phía phải, không nhìn thẳng ra khán giả. Giữ tóc vàng, kính tròn, giáp và viền sticker của bộ chuẩn.
- Hai bàn tay phải bấu vào đúng mép `x = 0` của video như bám cạnh tường: lòng bàn tay ở phía ngoài, bốn ngón cong ôm sang mặt trước và ngón cái đối lực. Hai cổ tay được khóa vào cùng mặt phẳng mép; tay trên và tay dưới có cao độ khác nhau.
- Giải IK từ vai đến cổ tay bằng hai đoạn cùng dài 48 đơn vị và chạy kiểm toán tay 1:1 trước khi xuất. Thứ tự lớp: thân/ống tay phía sau → đầu ló vào → ngón tay ôm mép phía trước.
- Ba trạng thái `inviting`, `considering`, `wry` giữ nguyên đầu, thân và hai điểm bám; chỉ đổi nét mắt, lông mày và miệng theo lời dẫn. Khi đổi trạng thái, giữ nguyên scale và tọa độ mép.
- PNG `1380×1380`, SVG `viewBox="-220 0 460 460"`: mép video là tọa độ SVG `x=0`, tương ứng pixel `x=660` trong PNG. Ví dụ đặt rộng 690 px thì vị trí layer phải là `x=-330` để hai tay vẫn bám đúng mép trái. Có overscan ở ngoài mép; không đặt toàn bộ canvas PNG nằm lọt trong video.

---

## 5. Quy tắc Chống Chìm Trên Nền Video (`Anti-Sinking`)

Khi đặt nhân vật đè lên trang truyện Marvel/DC nhiều chi tiết hoặc tối màu:

1. **Viền Die-Cut Sticker toàn khối (`toSolidSilhouette`)**:
   - Mọi asset rời trong `poses/` và `busts/` bắt buộc sinh lớp bóng đổ hợp nhất toàn khối phía sau nhân vật gồm:
     - Lớp bóng đổ đen `#14161B` (`stroke-width="22"`, lệch `(6, 8)`, `opacity="0.34"`).
     - Lớp viền sticker trắng kem `#FFFDF7` (`stroke-width="16"`) liền mạch quanh toàn bộ chu vi ngoài, không để lộ nét thừa bên trong hoặc lỗ thủng vùng cổ.
2. **Khung Huy Hiệu Góc Video (`badges/`)**:
   - Xuất kèm bản bán thân đặt trong khung panel vát chéo kiểu truyện tranh Mỹ (nền màu đậm tương phản, viền kép trắng–vàng, hoạ tiết tia/chấm halftone ở góc) để editor thả trực tiếp vào góc 16:9 khi cảnh nền quá rối.

---

## 6. Lệnh dựng chuẩn & Kiểm tra trước bàn giao

Từ gốc workspace:

```powershell
.\YT.cmd run draw-comic --output "E:\thu-nghiem-anita-comic"
```

Hoặc cập nhật bộ chuẩn tại `tools/anita-assets`:

```powershell
npm run draw:comic
```

**Checklist bắt buộc sau mỗi lần sửa nguồn**:
1. Script chạy thành công với mã thoát `0` (vượt qua bộ kiểm toán tỷ lệ tay `1 : 1`).
2. Mở xem trực tiếp `anita-comic-superhero-sheet.png` và các PNG đại diện của từng nhóm đạo cụ (`reading-comic`, `citing-comic`, `holding-tome`, `thinking-chin`, `adjusting-glasses`).
3. Kiểm tra nền trong suốt (RGBA), không cắt mép viền sticker/bóng đổ vào khung canvas, không hở khe cổ, bàn tay chạm đúng vị trí vật lý của sách/cằm/gọng kính.
