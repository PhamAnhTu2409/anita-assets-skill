# Anita — quy tắc vẽ và bàn giao bản đã chốt

## 1. Bản chuẩn và thứ tự đối chiếu

**Nhân vật duy nhất được chốt là Anita: nữ, tóc vàng mật ong dài, mái mềm, kính tròn gọng tối, áo cổ cao tối màu, chân váy xám tím và bốt tối.** Phong cách là mẫu A đã chọn: minh hoạ 2D tối giản, đầu lớn, thân gọn, tay chân bằng nét đơn, màu phẳng.

Bản chốt không thay đổi tạo hình so với bảng Anita đã được duyệt. Các thử nghiệm nam A–F và mèo không còn thuộc bộ này.

Nguồn chuẩn khi dựng tiếp:

1. [Bảng tạo hình](output/anita-a/anita-model-sheet.png): chuẩn thị giác của nhân vật.
2. [draw-anita.mjs](../../../tools/anita-assets/draw-anita.mjs): chuẩn chính xác của mọi toạ độ, đường cong, màu, thứ tự lớp và tư thế.
3. Tài liệu này: quy tắc để triển khai nhất quán, sử dụng file và dựng lại.

Không lấy mẫu người hay mèo trước đây làm nguồn. Chữ `A` trong `anita-a` chỉ ngôn ngữ nét vẽ đã chốt, không phải lựa chọn giữa nhiều nhân vật.

## 2. Quy trình bắt buộc: không Gen AI tạo ảnh

- Tự dựng các hình và đường cong SVG bằng toạ độ, đoạn thẳng và Bézier.
- Không gọi mô hình tạo ảnh; không dùng ảnh gen làm kết quả, nền, texture hoặc bộ phận nhân vật.
- Không auto-trace ảnh chụp, không nhúng ảnh vào SVG để giả thành vector, không dùng nhân vật stock tải sẵn.
- Ảnh người dùng cung cấp chỉ là tham chiếu thị giác cho tóc, mái, kính và áo. Không suy đoán danh tính hoặc quốc tịch của người trong ảnh; không đóng gói ảnh chụp vào assets.
- Hướng thẩm mỹ Nga là yêu cầu của người dùng, không phải căn cứ để tự thêm cờ, mũ lông, trang phục dân tộc hay ký hiệu quốc gia. Giữ ngoại hình hiện đại từ ảnh tham chiếu.
- JavaScript/Node.js là công cụ dựng đường nét. `@resvg/resvg-js` chỉ rasterize SVG sang PNG; không sáng tác hình.
- Chạy dựng không có truy cập mạng. `npm ci` cần mạng hoặc npm cache để cài thư viện trước khi xuất PNG.

## 3. Nhận diện không tự ý thay đổi

- Nhân vật nữ tên **Anita**, dùng cho kênh kể chuyện cùng tên.
- Tóc dài phủ hai bên mặt đến vùng vai/ngực trên; vàng mật ong, mái ngang mềm hơi lượn. Không đổi sang tóc ngắn, tóc đen, mái nhọn răng cưa hoặc búi tóc.
- Kính tròn lớn, gọng tối mảnh hơn viền đầu, tròng không tô màu để đọc được mắt. Không thay bằng kính vuông, kính râm kín hoặc bỏ kính.
- Mặt sáng, hơi thu nhỏ về cằm; mắt chấm, má hồng nhẹ, miệng nhỏ màu hồng trầm. Không chuyển sang mắt anime, giải phẫu bán thực, môi bóng hoặc khuôn mặt nhiều chi tiết.
- Áo cổ cao xám đen, chân váy xám tím và bốt tối. Chân váy/bốt là lựa chọn thiết kế của bản toàn thân, không phải chi tiết được xác nhận từ ảnh chụp.
- Tay chân là các nét đơn; bàn tay ba nhánh. Không thay thành tay chân có khối giải phẫu, ngón tay chi tiết hoặc thân 3D.
- Không có tai thú, mõm, ria hay đuôi. Nhân vật chính đã chốt là cô gái, không phải mèo nhân hoá.
- Thay ngoại hình, bảng màu hoặc tỷ lệ nhận diện chỉ khi người dùng yêu cầu rõ ràng. Tư thế/biểu cảm mới phải giữ được cùng một Anita.

## 4. Bảng màu chính xác

Dùng giá trị trong `COLOR` của nguồn; không chọn màu lại bằng mắt hoặc hút màu từ PNG đã nén.

| Khoá nguồn | HEX | Vai trò |
|---|---|---|
| `ink` | `#292A2C` | Viền, tay chân, mắt và lòng miệng mở |
| `hair` | `#DDB46D` | Tóc phía sau và tóc hai bên |
| `hairLight` | `#E9C783` | Mảng mái phía trước |
| `hairLine` | `#AF8247` | Hai đường gợi sợi tóc phía sau |
| `skin` | `#F4DACE` | Da mặt và cổ |
| `blush` | `#E9B7AF` | Hai mảng má hồng |
| `lip` | `#A86B73` | Miệng, viền miệng mở |
| `top` | `#34343B` | Áo cổ cao |
| `skirt` | `#777080` | Chân váy |
| `boot` | `#45434A` | Bốt |
| `paper` | `#FFFFFF` | Nền bảng tạo hình, không phải nền assets rời |
| `muted` | `#747277` | Chữ phụ trên bảng và đường cổ áo nhỏ |
| `divider` | `#E4E0DB` | Đường chia bảng, viền chấm bảng màu |

Màu tô phẳng, các mảng tách rõ. Hai màu tóc là hai mảng vector cố định; không thêm gradient, đổ bóng, ánh sáng thể tích, nhiễu, texture, hatching hay hiệu ứng cọ.

## 5. Quy tắc nét

Độ dày dưới đây tính theo **đơn vị viewBox**, không phải pixel của PNG xuất lớn.

| Thành phần | Độ dày |
|---|---:|
| Viền chính, tay, chân | 3.8 |
| Gọng kính và cầu kính | 2.4 |
| Hai nét gợi tóc phía sau | 1.6 |
| Lông mày khi có | 2.1 |
| Mắt cười | 2.6 |
| Bàn tay ba nhánh | 2.8 |
| Miệng trung tính | 3.1 |
| Miệng buồn/giận | 3.0 |
| Viền miệng vui | 1.6 |
| Viền miệng ngạc nhiên/đang nói | 1.5 |
| Đường cổ áo toàn thân | 1.5 |
| Đường cổ áo avatar | 1.3 |

- `stroke-linecap="round"`, `stroke-linejoin="round"`.
- Viền mặc định dùng `ink`, phần không tô đặt `fill="none"`.
- Tô màu từng mảng kín; tránh để đường cong hở nhận fill ngoài ý muốn. Nét tóc phụ có `fill="none"`.
- Phóng to/thu nhỏ cả nhóm để nét và hình đi cùng nhau. Không thêm `vector-effect="non-scaling-stroke"` khi dựng theo bản chuẩn.
- Mắt chấm, má hồng và phần trong miệng dùng mảng tô, không viền thừa.

## 6. Hệ toạ độ, tỷ lệ và mốc dựng

### Toàn thân

Canvas dựng là `viewBox="0 0 320 440"`. Trục x sang phải, trục y xuống dưới. Nhân vật đứng thẳng, hai chân và hai bàn tay tách nhau.

| Mốc chuẩn | Toạ độ / quy tắc |
|---|---|
| Gốc hệ đầu | `translate(145 105)` |
| Mặt | Đường Bézier trong `face()`; mốc ngang x = −53…53, cằm y = 59 theo hệ đầu |
| Tóc sau | Đường kín trong `hairBack()`; giữ cả khối tóc trên và hai vạt tóc dài |
| Cổ | Hình kín từ `(137,159)` đến `(153,180)` |
| Áo | Cổ bắt đầu y = 173; vai y = 187…191; gấu y = 263 |
| Chân váy | Trên `(116,260)`…`(174,260)`, dưới `(107,299)`…`(183,299)` |
| Chân trái chuẩn | Từ `(130,291)` đến `(124,390)` |
| Chân phải chuẩn | Từ `(160,291)` đến `(166,390)` |
| Bốt | Gốc tại `(124,388)` và `(166,388)`; bốt trái lật x; đáy thiết kế y = 411 |

Đây là các mốc dựng, không phải hộp bao pixel đã rasterize. Toàn bộ điều khiển Bézier nằm trong nguồn. Khi cần dựng chính xác, tái sử dụng path gốc thay vì đo ngược từ ảnh PNG.

Giữ tỷ lệ đầu lớn và tay chân nét đơn của mẫu A; không kéo giãn riêng đầu hoặc làm chân/thân theo tỷ lệ người thật. Tóc không được che toàn bộ cổ áo, đè lên mắt hoặc nối thành một khối đen với gọng kính.

### Chi tiết mặt theo hệ đầu

- Tròng trái: tâm `(-26,4)`, bán kính `22`. Tròng phải: tâm `(26,4)`, bán kính `22`.
- Cầu kính: `M -4 1 Q 0 -3 4 1`. Gọng bên trái: `M -48 -5 L -57 -10`; bên phải đối xứng.
- Mắt bình thường: tâm `(-26,5)` và `(26,5)`, bán kính ngang `2.8`, dọc `4.1`.
- Má: tâm `(-35,27)` và `(35,27)`, bán kính ngang `6.3`, dọc `2.8`.
- Miệng trung tính: `M -10 36 Q 0 45 11 35`, màu `lip`.
- Mái trước dùng cùng cung ngoài trên cùng của tóc sau để không xuất hiện vòng đôi như băng đô.
- Không thêm mũi, lông mi hoặc chi tiết phụ vào bản chuẩn. Biểu cảm được đọc qua mắt, lông mày và miệng.

### Bàn tay

Tại gốc bàn tay, dùng ba nhánh `M 0 0 L -7 8 M 0 0 V 11 M 0 0 L 7 8`; áp dụng phép quay/tịnh tiến theo pose. Không vẽ bàn tay người thật hoặc đổi thành bàn chân thú.

## 7. Các lớp và nhóm SVG

Thứ tự vẽ toàn thân từ sau ra trước, đúng `character()`:

1. `hair-back` tại hệ đầu.
2. `left-leg`, `right-leg`.
3. `left-boot`, `right-boot`.
4. `left-arm`, `right-arm`.
5. `left-hand`, `right-hand`.
6. `skirt`.
7. `neck`.
8. `turtleneck` và đường cổ áo.
9. Nhóm `face-front` tại hệ đầu.

Trong `face-front`: `skin` → `cheeks` → `eyes` → `brows` → `mouth` → `hair-fringe` → `hair-sides` → `glasses`.

- Giữ ID nhóm duy nhất trong mỗi file. Các tiền tố `asset-...`, `sheet-...`, `avatar-...` tránh đụng ID khi một bảng chứa nhiều hình.
- Không gộp thành một bitmap; không dùng `<image>`, ảnh base64, script, font mạng hoặc liên kết hình bên ngoài trong SVG.
- Những nhóm này hỗ trợ chỉnh sửa. Chúng **không phải** rig có xương, pivot chuẩn hoá hoặc animation tự động.
- Avatar là bố cục chân dung riêng trong `avatar()`, không dùng bản crop PNG mờ của hình toàn thân.

## 8. Biểu cảm đã có

Giữ nguyên mặt, tóc và kính; chỉ thay mắt, mày, miệng theo `face()`.

| ID | Tên | Dấu hiệu |
|---|---|---|
| `neutral` | Bình thường | Mắt chấm, không mày bổ sung, miệng cười nhỏ màu hồng |
| `happy` | Vui | Hai cung mắt cười, miệng mở rộng nhỏ |
| `surprised` | Ngạc nhiên | Mày cong nâng lên, miệng bầu dục |
| `sad` | Buồn | Mày dốc lên phía giữa, miệng cong xuống |
| `angry` | Giận | Mày hạ về phía giữa, miệng ngắn hơi nghiêng |
| `speaking` | Đang kể chuyện | Mắt chấm, miệng mở nhỏ khác hình miệng ngạc nhiên |

Biểu cảm không đổi kích cỡ kính, màu tóc hoặc vị trí nền của mắt. Nếu thêm biểu cảm, phải nhìn ra trạng thái ở kích thước dùng trong clip, không chỉ khác tên file.

## 9. Tư thế đã có

Các điểm chân/bốt không đổi giữa ba tư thế. Toạ độ bàn tay lấy từ `POSES`:

| ID | Mặt | Tay trái | Tay phải |
|---|---|---|---|
| `neutral` | `neutral` | `(99,286)`, quay 0° | `(191,286)`, quay 0° |
| `explaining` | `speaking` | `(99,286)`, quay 0° | `(235,208)`, quay −120° |
| `waving` | `happy` | `(99,286)`, quay 0° | `(226,155)`, quay 180° |

Giữ chỗ nối tay ở vai, bàn tay ở cuối cánh tay. Tư thế mới tái sử dụng đầu, trang phục và chân chuẩn, chỉ thay các bộ phận thật sự chuyển động. Không vẽ lại cả nhân vật theo một tỷ lệ khác cho từng cảnh.

## 10. File bàn giao và xuất ảnh

Bộ nhân vật chuẩn có **11 SVG + 11 PNG**: ba dáng toàn thân, sáu biểu cảm, một chân dung và một bảng tổng hợp. Avatar nhận diện kênh “Ngắm sao cùng Anita” nằm riêng ở mục 14, không thay tạo hình nhân vật.

| Nhóm | Đường dẫn trong `output/anita-a/` | Kích thước xuất | viewBox | Nền |
|---|---|---|---|---|
| Toàn thân | `poses/anita-{neutral,explaining,waving}.{svg,png}` | 960 × 1320 | `0 0 320 440` | Trong suốt |
| Biểu cảm | `expressions/anita-{neutral,happy,surprised,sad,angry,speaking}.{svg,png}` | 660 × 780 | `-110 -95 220 260` | Trong suốt |
| Chân dung nhân vật | `avatar/anita-avatar.{svg,png}` | 1024 × 1024 | `0 0 256 256` | Trong suốt |
| Bảng chuẩn | `anita-model-sheet.{svg,png}` | 1536 × 1200 | `0 0 1536 1200` | Trắng |

- Không crop tóc, tay, ngón tay hoặc bốt vào mép canvas. Giữ khoảng trong suốt quanh hình.
- Không đưa chữ/khung bảng vào asset nhân vật rời. Chữ chỉ xuất hiện trên bảng tổng hợp.
- Bảng dùng Arial hoặc `sans-serif` dự phòng của hệ điều hành. Gói không kèm font; chữ trên bảng có thể đổi khi thiếu Arial. Các nhân vật rời không phụ thuộc font.
- SVG mở/chỉnh sửa được trong Inkscape, Illustrator hoặc Figma. PNG dùng trực tiếp trong công cụ dựng video.
- Nếu chỉnh nguồn, dựng lại các bản xuất có liên quan. Không sửa riêng PNG rồi coi đó là nguồn chính.

## 11. Cách dựng lại

Chạy lệnh tại thư mục chứa `../../../tools/anita-assets/package.json`. Phiên bản đã thực chạy khi chốt: Node.js `v24.19.0`; thư viện PNG được khoá ở `@resvg/resvg-js` `2.6.2` trong lockfile.

```bat
REM Chay tu tools/anita-assets; dependency da cai duoc giu lai.
npm run draw
```

Lệnh trên ghi lại 11 SVG và 11 PNG trong `projects/ngam-sao-cung-anita/channel/output/anita-a/` tính từ gốc workspace; không tạo bộ người/mèo cũ. Để chạy thử mà không ghi đè bản chuẩn, từ gốc dùng `YT.cmd run draw --output <thu-muc-moi>`.

Chỉ cần SVG, không cần cài resvg:

```sh
node draw-anita.mjs --svg-only
```

Hoặc sau khi đã có môi trường npm:

```sh
npm run draw:svg
```

`--svg-only` chỉ ghi SVG và giữ nguyên PNG sẵn có, nên PNG có thể cũ nếu vừa sửa hình. Sau khi sửa nguồn, dùng bản dựng đầy đủ trước khi đóng gói. Cờ khác ngoài `--svg-only` bị từ chối; thiếu thư viện PNG thì cài bằng `npm ci`, không thay bằng ảnh giả hoặc ảnh gen.

Nguồn công cụ rasterize: [resvg-js](https://github.com/thx/resvg-js), giấy phép MPL-2.0. Gói bàn giao không chứa `node_modules`; assets xuất sẵn vẫn mở được mà không cài Node.

## 12. Kiểm tra trước mỗi lần bàn giao

- Đối chiếu hình với `anita-model-sheet.png` đã duyệt; không tự đổi tạo hình trong một lần dọn file hoặc đóng gói.
- Chạy chương trình thật bằng `npm run draw`, mở ảnh bảng và chân dung nhân vật để xem kết quả.
- Kiểm tra đủ ba dáng, sáu biểu cảm, một chân dung và một bảng; SVG/PNG cùng tên tương ứng.
- Mười assets rời có alpha trong suốt, không chạm/cắt biên. Bảng tổng hợp giữ nền trắng.
- SVG chỉ có hình/đường nét và các nhóm có ID duy nhất; không nhúng ảnh, script hoặc URL hình bên ngoài.
- Kiểm tra PNG đúng kích thước và tư thế/biểu cảm thật sự khác nhau.
- Trong cùng môi trường và bộ font, dựng lặp lại cho cùng nội dung file; không có ngẫu nhiên hay truy cập mạng trong chương trình vẽ.
- Gói mới `Anita-with-avatar-v2.zip` gồm ba nguồn `../../../tools/anita-assets/draw-anita.mjs` / `../../../tools/anita-assets/draw-channel-avatar.mjs` / `../../../tools/anita-assets/draw-channel-avatar-v2.mjs`, quy tắc này, các tài liệu YouTube/workflow/nguồn, `AGENTS.md`, package/lockfile, `output/anita-a/`, cả hai thư mục avatar v1/v2 và hồ sơ `../episodes/`. Giữ `Anita-final.zip` của v1 nguyên vẹn, không đóng gói đè. Chỉ kèm font OFL với notice; không kèm thử nghiệm nam/mèo, backlog cũ, font hệ thống, ảnh chụp, media chưa xử lý quyền hoặc `node_modules`.

## 13. Quy tắc phát triển tiếp và phạm vi bản chốt

Các clip có thể sử dụng dáng/biểu cảm mới, nhưng phải giữ nhận diện và hệ nét ở trên. Dùng nguồn gốc làm nền; không diễn giải lại nhân vật bằng prompt tạo ảnh. Ghi thay đổi nhận diện vào tài liệu này và cập nhật bảng chuẩn chỉ sau khi người dùng duyệt thay đổi đó.

Bản chốt hiện tại giữ nguyên artwork Anita, chuẩn hoá lệnh `draw`/`draw:svg`, bổ sung quy tắc bàn giao và bỏ các thử nghiệm đã thay thế. Bộ này là nguồn vector chỉnh sửa được và ảnh rời để dựng clip; không bao gồm rig xương, chuỗi khẩu hình đồng bộ lời nói hoặc animation đã làm sẵn.

Chủ đề kênh đã chốt là hàng không vũ trụ. Quy tắc đăng nội dung nằm ở [YOUTUBE-RULES-ANITA.md](YOUTUBE-RULES-ANITA.md); cách xử lý kịch bản và lên kế hoạch assets ở [QUY-TRINH-VIDEO-VU-TRU.md](QUY-TRINH-VIDEO-VU-TRU.md); nguồn khoa học/quyền NASA–ESA ở [NGUON-TU-LIEU-VU-TRU.md](NGUON-TU-LIEU-VU-TRU.md). Các tài liệu này không thay đổi tạo hình Anita đã duyệt.

## 14. Avatar kênh “Ngắm sao cùng Anita”

Tên kênh là **Ngắm sao cùng Anita**; nhân vật dẫn vẫn là **Anita**. Theo yêu cầu sửa, avatar dùng Anita **đứng ở dưới trái, ngước nhìn bầu trời sao**; tên ở phía trên/phải. Minh hoạ được tự dựng bằng SVG, chữ dùng font viết tay có giấy phép; không Gen AI tạo ảnh.

### Bố cục và nét vẽ

- Giữ tóc vàng dài, mái mềm, kính tròn, áo cổ cao tối, chân váy và bốt của Anita. Pose trong avatar nghiêng đầu và đưa điểm nhìn lên/phải, không chỉ chèn một chân dung nhìn thẳng.
- Pose ngắm sao được dựng riêng trong `../../../tools/anita-assets/draw-channel-avatar.mjs`; không sửa `../../../tools/anita-assets/draw-anita.mjs`, các ảnh nhân vật hoặc hồ sơ năm video. Viền phụ nhạt giúp tay/chân tối đọc được trên nền đêm, không thay palette nguồn của bộ nhân vật.
- Bầu trời và đường nối sao là minh hoạ trang trí, không phải quan sát, chòm sao chuẩn hoặc bản đồ định vị. Không logo cơ quan, ảnh stock, bitmap nhúng hay auto-trace.
- Chữ **Ngắm sao / cùng** là trắng `#FFFFFF`, nét đậm và gần monoline; **Anita** vàng `#F4CC67`. Không dùng serif, thư pháp nét thanh–đậm hoặc font đánh máy cho avatar.
- Nền trời `#152A43`, lớp trời `#203E59`, mặt đất `#42647A`, đường chân trời `#7D9AAC`, sao nhỏ `#9FB8CB`. Màu tóc/trang phục nhân vật chuẩn giữ nguyên.
- Hệ dựng `0 0 1024 1024`, crop tròn bán kính 512. Chữ được kiểm trong vùng an toàn bán kính 465; điểm vẽ thực của Anita nằm trong bán kính 500. Lần render hiện tại đo Anita tới khoảng 455.78, không cắt chân/tóc trong avatar tròn. Chi tiết nền có thể chạy ra ngoài crop.

### Ba font đã thử trên cùng bố cục

| Mẫu | Font | Cách dựng nét và nguồn | Bản PNG tròn |
|---|---|---|---|
| **01 — đề xuất chính** | **Mali Bold** | Weight700 thật; nét tròn đậm. [Metadata chính thức](https://github.com/google/fonts/blob/main/ofl/mali/METADATA.pb) | [Mali](branding/youtube-avatar/avatar-circle-800.png) |
| 02 | Itim | Weight400; tăng độ đậm đều lúc render bằng viền cùng màu1.6 đơn vị, không sửa font binary. [Metadata](https://github.com/google/fonts/blob/main/ofl/itim/METADATA.pb) | [Itim](branding/youtube-avatar/font-options/02-itim/avatar-circle-800.png) |
| 03 | Patrick Hand | Weight400; viền cùng màu2 đơn vị khi render, không gọi đó là bản Bold chính thức. [Metadata](https://github.com/google/fonts/blob/main/ofl/patrickhand/METADATA.pb) | [Patrick Hand](branding/youtube-avatar/font-options/03-patrick-hand/avatar-circle-800.png) |

Cả ba metadata ghi handwriting/vietnamese; file cmap thực đã được kiểm với các ký tự trong tên kênh. Font được tải từ kho Google Fonts, không phải bộ glyph tự sáng tác của project. Tất cả binary giữ nguyên SHA-256 trong [FONT-SOURCES.json](branding/youtube-avatar/fonts/FONT-SOURCES.json).

License **SIL OFL1.1** được giữ kèm copyright tương ứng: [Mali](branding/youtube-avatar/fonts/OFL-mali.txt), [Itim](branding/youtube-avatar/fonts/OFL-itim.txt), [Patrick Hand](branding/youtube-avatar/fonts/OFL-patrick-hand.txt). Không phân phối font hệ thống; chỉ ba font OFL đang dùng cùng license/notice. Không bán font riêng hay gán quyền tác giả font cho kênh.

Mali Bold là lựa chọn đề xuất của lần thiết kế này, chưa phải quyết định chốt font thay chủ kênh. Hai font còn lại là phương án thực tế đã xuất ảnh, không phải mockup trống.

### File sử dụng

Các file chính trong `branding/youtube-avatar/` hiện là **mẫu01 Mali Bold**:

| File | Vai trò |
|---|---|
| [avatar-youtube-800.png](branding/youtube-avatar/avatar-youtube-800.png) | PNG vuông800×800 để upload |
| [avatar-youtube-1024.png](branding/youtube-avatar/avatar-youtube-1024.png) | PNG vuông1024×1024 |
| [avatar-circle-800.png](branding/youtube-avatar/avatar-circle-800.png) | PNG tròn, góc ngoài trong suốt |
| [avatar-youtube.svg](branding/youtube-avatar/avatar-youtube.svg) | Vector chữ đã outline, mở không cần font |
| [avatar-circle.svg](branding/youtube-avatar/avatar-circle.svg) | Vector cắt tròn, chữ outline |
| [avatar-editable-text.svg](branding/youtube-avatar/avatar-editable-text.svg) | SVG giữ text để đổi chữ; ứng dụng sửa cần có font tương ứng |
| `preview-circle-98.png`, `preview-circle-48.png` | Kiểm nhìn nhỏ, không phải bản upload chính |
| [handwriting-font-options.png](branding/youtube-avatar/handwriting-font-options.png) | Bảng so sánh03font và preview98px |
| [handwriting-font-options.svg](branding/youtube-avatar/handwriting-font-options.svg) | Bảng so sánh dạng vector, chữ outline |

Các thư mục `font-options/02-itim/` và `font-options/03-patrick-hand/` có cùng tám định dạng xuất với bản chính. Source/font/license nằm trong gói; [mã dựng](../../../tools/anita-assets/draw-channel-avatar.mjs) đọc font local, không dùng mạng hoặc font máy khi chạy. Lệnh: `npm run draw:avatar`.

Đã mở xem bảng so sánh, bản800 và preview98px. Khi xuống rất nhỏ, ưu tiên nhận diện “Anita” và silhouette; không hứa toàn bộ chữ phụ vẫn đọc rõ như bản lớn. [YouTube Help](https://support.google.com/youtube/answer/10456525?co=GENIE.Platform%3DDesktop&hl=en) nêu hỗ trợ PNG, giới hạn15MB và hiển thị profile98×98;800×800 là lựa chọn xuất của project, không phải kích thước bắt buộc.

Lần sửa này thay bản chữ Georgia/serif trước đó ở các đường dẫn avatar chính, giữ nguyên bộ nhân vật và năm hồ sơ video. Chưa upload hoặc đổi ảnh/tên trên tài khoản YouTube thật.


## 15. Avatar v2 — chữ viết tay nghịch như trẻ con

V2 là **phương án bổ sung**, không thay hoặc bỏ v1. Toàn bộ `branding/youtube-avatar/`, mã dựng v1 và `../../../archive/Anita-final.zip` được giữ nguyên. Các bản nhân vật/hồ sơ video cũng không đổi.

### Chữ và bố cục

- Chọn **Pangolin Regular400**, font handwriting có subset tiếng Việt trong [metadata Google Fonts](https://github.com/google/fonts/blob/main/ofl/pangolin/METADATA.pb). File cmap đã được kiểm với tên kênh thực tế.
- Giữ chữ trắng và “Anita” vàng, bố cục/Anita/bầu trời của v1. Không GenAI, bitmap, auto-trace hoặc đổi nhân vật.
- Dùng viền cùng màu2.4 đơn vị để đạt cảm giác bút dạ đậm, không gọi đó là một weight Bold chính thức. Font binary giữ nguyên.
- Từng chữ lệch nhẹ độ cao và nghiêng vài độ bằng `dy`/`rotate` của SVG. Các giá trị cố định, không ngẫu nhiên; vẫn giữ dấu và thứ tự đọc. Đây là xử lý layout, không chỉnh sửa font software.
- Chữ được kiểm trong vùng tròn an toàn bán kính465 của khung1024. Đã mở xem bản800, preview98/48 và bảng đối chiếu. Không hứa mọi chữ phụ đều rõ ở48px.

### Nguồn và dựng lại

V2 có source riêng [draw-channel-avatar-v2.mjs](../../../tools/anita-assets/draw-channel-avatar-v2.mjs), đọc local `composition.svg`, `v1-reference.svg` và font Pangolin; không chạy mã dựng v1, không dùng mạng khi render.

- [composition.svg](branding/youtube-avatar-v2/composition.svg) là snapshot các đường nét minh hoạ tự dựng của v1, chỉ bỏ nhóm chữ; không phải ảnh trace.
- [v1-reference.svg](branding/youtube-avatar-v2/v1-reference.svg) là bản vector outline v1 được đóng băng để so sánh ổn định.
- [v2-provenance.json](branding/youtube-avatar-v2/v2-provenance.json) ghi nguồn font, SHA-256 và dấu vết snapshot.
- Font và [SIL OFL1.1/copyright](branding/youtube-avatar-v2/fonts/OFL-pangolin.txt) kèm trong thư mục `fonts/`, không phân phối font hệ thống.

| Phiên bản | Đường dẫn và lệnh |
|---|---|
| V1 — giữ nguyên, mặc định cũ | `branding/youtube-avatar/`; `npm run draw:avatar` |
| V2 — lựa chọn bổ sung | `branding/youtube-avatar-v2/`; `npm run draw:avatar:v2` |

### File v2

| File trong `branding/youtube-avatar-v2/` | Vai trò |
|---|---|
| [avatar-youtube-800.png](branding/youtube-avatar-v2/avatar-youtube-800.png) | PNG vuông800×800 để upload nếu chủ kênh chọn v2 |
| [avatar-youtube-1024.png](branding/youtube-avatar-v2/avatar-youtube-1024.png) | PNG vuông1024×1024 |
| [avatar-circle-800.png](branding/youtube-avatar-v2/avatar-circle-800.png) | PNG tròn, góc ngoài trong suốt |
| [avatar-youtube.svg](branding/youtube-avatar-v2/avatar-youtube.svg) | Vector outline, không cần font |
| [avatar-circle.svg](branding/youtube-avatar-v2/avatar-circle.svg) | Vector outline cắt tròn |
| [avatar-editable-text.svg](branding/youtube-avatar-v2/avatar-editable-text.svg) | SVG giữ text, cần font Pangolin khi sửa trong ứng dụng |
| `preview-circle-98.png`, `preview-circle-48.png` | Bản xem nhỏ |
| [compare-v1-v2.png](branding/youtube-avatar-v2/compare-v1-v2.png) | Đối chiếu v1/v2 trên cùng bố cục |
| [compare-v1-v2.svg](branding/youtube-avatar-v2/compare-v1-v2.svg) | Bảng đối chiếu vector, chữ outline |

Gói mới có cả hai phiên bản là **`../../../archive/Anita-with-avatar-v2.zip`**; gói v1 `Anita-final.zip` không bị đổi. Không tự upload, chọn v2 trên tài khoản thật hoặc xoá v1 khi chưa có yêu cầu mới.

