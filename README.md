# anita-assets-skill

Skill và bộ mã nguồn dựng asset nhân vật **Anita** 100% vector SVG bằng tọa độ/Bézier (Node.js + `@resvg/resvg-js`), không dùng Gen AI tạo ảnh, không auto-trace bitmap và không dùng ảnh stock.

## Thành phần trong gói

- **`SKILL.md`**: Định nghĩa skill chuẩn cho AI Agent (Antigravity, Codex, Claude Code).
- **`scripts/`**:
  - `draw-anita.mjs`: Bộ **Style A** tối giản (11 SVG + 11 PNG: 3 dáng toàn thân, 6 biểu cảm, 1 chân dung, 1 bảng mẫu).
  - `draw-anita-comic.mjs`: Bộ **Comic Volumetric** siêu anh hùng cho video Marvel/DC (3 bộ giáp `doom-monarch`, `cosmic-hero`, `arcane-supreme`, khóa tỷ lệ tay 1:1 tự động, phối cảnh đạo cụ 3D, viền die-cut sticker và huy hiệu chống chìm).
  - `draw-channel-avatar.mjs`: Avatar kênh **Ngắm sao cùng Anita** v1 (3 phương án font viết tay: Mali Bold, Itim, Patrick Hand).
  - `draw-channel-avatar-v2.mjs`: Avatar kênh v2 (font Pangolin chữ viết tay nghịch + bảng đối chiếu v1/v2).
- **`docs/`**:
  - `QUY-TAC-VE-ANITA.md`: Quy tắc chi tiết Style A và Avatar v1/v2.
  - `QUY-TAC-VE-ANITA-COMIC.md`: Quy tắc chi tiết Comic Volumetric, khóa tỷ lệ tay 1:1, phối cảnh 3D và chống chìm.
- **`resources/`**: Font Google Fonts bản gốc chưa chỉnh sửa kèm đầy đủ giấy phép **SIL OFL 1.1** và file nguồn gốc (`FONT-SOURCES.json`, `v2-provenance.json`, `composition.svg`, `v1-reference.svg`).
- **`previews/`**: Ảnh bảng mẫu tham chiếu cho cả 4 bộ asset.

## Bảng mẫu (Previews)

| Style A | Comic Volumetric |
|---|---|
| ![Anita Model Sheet](previews/anita-model-sheet.png) | ![Anita Comic Superhero Sheet](previews/anita-comic-superhero-sheet.png) |

| Avatar v1 (3 font viết tay) | Avatar v1 vs v2 |
|---|---|
| ![Avatar v1 Font Options](previews/avatar-v1-handwriting-options.png) | ![Avatar v1 vs v2](previews/avatar-v2-compare-v1-v2.png) |

## Cài đặt & Sử dụng nhanh

Yêu cầu Node.js (khuyến nghị Node 20+ / 24+).

```bash
git clone https://github.com/PhamAnhTu2409/anita-assets-skill.git
cd anita-assets-skill
npm ci
```

Chạy xuất từng bộ asset (mặc định xuất vào `output/`):

```bash
npm run draw           # Style A (SVG + PNG)
npm run draw:comic     # Comic Volumetric (SVG + PNG)
npm run draw:avatar    # Avatar kênh v1 (Mali Bold / Itim / Patrick Hand)
npm run draw:avatar:v2 # Avatar kênh v2 (Pangolin)
```

Hoặc chỉ xuất SVG (không cần `@resvg/resvg-js`):

```bash
npm run draw:svg
npm run draw:comic:svg
```

Đổi thư mục xuất bằng biến môi trường `YT_OUTPUT_DIR`:

```powershell
$env:YT_OUTPUT_DIR = "E:\output-anita"
npm run draw:comic
```

## Giấy phép tài nguyên đi kèm

- Công cụ rasterize `@resvg/resvg-js` theo giấy phép **MPL-2.0**.
- Các font viết tay (`Mali`, `Itim`, `Patrick Hand`, `Pangolin`) đi kèm nguyên bản cùng giấy phép **SIL OFL 1.1** trong thư mục `resources/`.
