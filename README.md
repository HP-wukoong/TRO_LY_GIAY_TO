# Trợ lý Giấy tờ VP

Công cụ nhập, quản lý và in giấy tờ văn phòng cho **CSHN — Công ty CP Đào tạo và Dịch vụ GTVT Bình Định**.
Chạy hoàn toàn **offline trong một file HTML duy nhất**. Không cần cài đặt, không cần mạng (trừ lúc kiểm tra bản mới).

**Chủ sở hữu:** Nguyễn Hồ Hoài Phúc ([HP-wukoong](https://github.com/HP-wukoong))

---

## Tải và dùng

1. Tải file **[TroLyGiayTo.html](https://raw.githubusercontent.com/HP-wukoong/TRO_LY_GIAY_TO/main/TroLyGiayTo.html)** (bấm chuột phải → *Lưu liên kết thành…*).
2. Cất vào một thư mục cố định, ví dụ `D:\TOOLS\TroLyGiayTo.html`.
3. Mở bằng **Chrome** hoặc **Edge**.

> Dữ liệu lưu trong trình duyệt của máy đang dùng. Hãy giữ nguyên tên file, mở bằng cùng một trình duyệt, và thỉnh thoảng bấm **Sao lưu ra file** (thanh bên trái).

## Các loại giấy

| Giấy | Khổ | Ghi chú |
|---|---|---|
| Đơn xin nghỉ phép | A4 ngang | Tự tính số ngày làm việc |
| Giấy xin / đề nghị sử dụng xe và cấp nhiên liệu | A4 dọc | 2 loại: theo Km, đi sát hạch |
| Giấy xin phép ra ngoài giờ làm việc | A4 dọc | Tự tính tổng thời gian |
| Biên bản bàn giao GPLX | A4 dọc | Mẫu 1 (bảng số lượng, dòng tổng) và mẫu 2 (GPLX và hồ sơ gốc) |
| Biên bản kiểm tra hồ sơ sát hạch | A4 dọc + danh sách A4 ngang | Tự trừ hồ sơ không hợp lệ theo khóa |

**In:** nút *In đúng mẫu (Word)* tạo file Word điền vào chính mẫu gốc. Nút *In nhanh* in ngay trên trình duyệt, có chỉnh khổ giấy, hướng giấy và tỉ lệ.

## Bàn giao GPLX từ file Excel kết quả đạt

1. Mở **Tạo giấy mới → Bàn giao GPLX**.
2. **Kéo thả** file Excel kết quả đạt (`.xlsx`) vào ô *Danh sách GPLX*. Mỗi sheet là một đợt sát hạch; tool tự đọc ngày sát hạch, mã kỳ và đối chiếu với số *Tổng* ghi trong file.
3. Bấm **Mở danh sách để tích chọn**, rồi tích những người:
   - **Đã nhận GPLX**: tô xanh;
   - **Chưa in GPLX**: tô vàng.

   Dòng vừa tích được đẩy lên đầu danh sách. Có các cách tích nhanh:
   - gõ số định danh hoặc SBD rồi nhấn **Enter**;
   - **Tích hàng loạt** bằng cách dán một cột số định danh từ Excel;
   - **Hoàn tác** bằng `Ctrl+Z`.
4. Ai không được tích là người **bàn giao**. Số lượng tự điền vào biên bản: mẫu 1 điền vào bảng theo từng đợt, mẫu 2 điền vào ô số lượng.
5. Bấm **Xuất danh sách bàn giao** để có file Excel theo mẫu *DANH SÁCH BÀN GIAO GPLX + HỒ SƠ*:
   - mỗi đợt một sheet, gồm Ngày SH, Mã kỳ SH và **TỔNG SỐ = số chốt giao**;
   - chỉ có người được bàn giao, đã loại người đã nhận và người chưa in GPLX;
   - STT đánh lại từ 1.

## Cập nhật phiên bản

- Mỗi lần mở, tool tự hỏi GitHub (tối đa 1 lần / 6 giờ). Có bản mới thì hiện thanh báo phía trên.
- Bấm **Cập nhật ngay**. Tool làm lần lượt:
  1. tải một bản sao lưu dữ liệu;
  2. tải bản mới;
  3. ghi đè file tool. Trên Chrome/Edge, lần đầu hộp *Lưu* hiện ra: chọn đúng file tool đang dùng, bấm *Lưu → Thay thế*. Từ lần sau tool tự ghi.
- Xem và tắt tự kiểm tra ở **Cài đặt và sao lưu → Cập nhật phần mềm**.

---

## Dành cho người sửa mã

```
TroLyGiayTo.html      ← file chạy (do build.py tạo ra, KHÔNG sửa tay)
version.json          ← tool đọc file này để biết có bản mới (build.py tạo)
CHANGELOG.md          ← nhật ký thay đổi (build.py tạo)
build.py              ← ghép src/ thành TroLyGiayTo.html
src/
  index.html          ← khung trang
  style.css           ← giao diện (font trong src/fonts/ được nhúng khi build)
  app.js              ← lõi: dữ liệu, loại giấy (TYPES), quy tắc nhắc (rules), trình dựng Word, giao diện
  modules/
    10-xlsx.js        ← đọc / ghi Excel .xlsx (tự viết, dùng JSZip)
    20-gplx.js        ← danh sách GPLX: nạp Excel, tích chọn, đồng bộ số lượng, xuất danh sách
    30-update.js      ← tự kiểm tra & tự cập nhật từ GitHub
  start.js            ← khởi động (chạy sau cùng)
  templates/*.docx    ← mẫu Word gốc, chỗ cần điền ghi dạng {{khóa|chấm chấm}}
  vendor/jszip.min.js ← thư viện JSZip 3.10.1
```

### Phát hành bản mới

1. Sửa mã trong `src/`.
2. Trong `src/app.js`, tăng `APP_VER` và `APP_DATE`, rồi thêm một dòng đầu vào `CHANGELOG`:
   - sửa nhỏ: `2.2 → 2.3`;
   - thay đổi lớn: `3.0`.
3. Chạy `python build.py`. Lệnh này tạo `TroLyGiayTo.html`, `version.json` và `CHANGELOG.md`.
4. Commit và push lên nhánh `main`. Máy nào đang dùng tool sẽ thấy thông báo bản mới.

### Sửa mẫu Word

Mở `src/templates/<mẫu>.docx` bằng Word, sửa chữ nhưng **giữ nguyên các chỗ `{{...}}`**, lưu lại rồi build. Còn nội dung chung thì người dùng tự sửa được ngay trong tool, ở mục **Sửa mẫu giấy**: sửa chữ, chỉnh ô điền, thêm hoặc xóa dòng (số thứ tự tự đánh lại), in đậm, in nghiêng, gạch chân, IN HOA.

Một số chỗ hay cần chỉnh:

| Muốn đổi | Sửa ở |
|---|---|
| Trạng thái tích trong danh sách GPLX | `GX_ST` trong `modules/20-gplx.js` |
| Tiêu đề / các cột của danh sách xuất Excel | `GX_XL_TITLE`, `GX_XL_COLS` trong `modules/20-gplx.js` |
| Kho GitHub dùng để kiểm tra cập nhật | `UPD_REPO` trong `modules/30-update.js` |
