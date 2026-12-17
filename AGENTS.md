# AGENTS.md — Thư viện câu lạc bộ đọc sách

## Lệnh
- `npm test`: chạy bộ test hợp đồng trong `test/contract.test.js` (18 ca, không sửa tệp test).
- `node scripts/try.js books`: chạy app trên bản sao dữ liệu với hôm nay là 18/12/2026, in kết quả rồi in dòng `mã thoát N`.
- `node scripts/try.js borrow S03 BD05`: thử tạo phiếu mượn trên bản sao dữ liệu.
- `node scripts/try.js return PM004`: thử trả sách trên bản sao dữ liệu.
- `node scripts/try.js overdue`: thử xem phiếu quá hạn trên bản sao dữ liệu.
- `node scripts/try.js search mang`: thử tra cứu sách theo tên hoặc tác giả trên bản sao dữ liệu.
- `node src/app.js books`: chạy app trực tiếp trên thư mục dữ liệu thật (chỉ dùng cho lệnh chỉ đọc).
- Lệnh mới `search` đã được thêm vào `USAGE` của `src/app.js`: `node src/app.js search <từ khóa>` tìm theo tên sách hoặc tác giả, không dấu, không phân biệt hoa thường.
- Nhiều lệnh nối nhau trên cùng một bản sao: `node scripts/try.js borrow S03 BD05 + books`.
- Đổi ngày hôm nay khi thử: đặt biến môi trường `TODAY`, ví dụ `TODAY=2026-12-23 node scripts/try.js overdue`.

## Cấu trúc thư mục
- `src/app.js`: điểm vào của app, hàm `run(params)` nhận mảng tham số sau `app.js`, trả `{ code, lines, errors }`.
- `src/store.js`: chỉ có `readData(name)` và `writeData(name, data)` để đọc/ghi tệp JSON trong thư mục dữ liệu.
- `src/dates.js`: `today()`, `isDate`, `addDays`, `daysBetween`, `formatDate`, `weekday` — mọi phép tính ngày làm theo UTC.
- `data/books.json`, `data/readers.json`, `data/loans.json`: dữ liệu thật của thư viện, không sửa tay.
- `docs/contract.md`: hợp đồng 4 lệnh của đề (kết quả in ra, câu lỗi, mã thoát), không đổi.
- `test/contract.test.js`: bộ test hợp đồng cố định; `scripts/try.js`: chạy thử trên bản sao dữ liệu.
- `docs/specs/library.md`: spec đã duyệt; `docs/plans/library.md`: plan chia task.

## Quy ước code
- Node thuần CommonJS, không cài gói npm, không thêm phụ thuộc ngoài thư viện có sẵn của Node.
- Đọc và ghi dữ liệu chỉ qua `readData`, `writeData` của `src/store.js`; không tự mở tệp trong `data/` bằng `fs`.
- Hôm nay chỉ lấy bằng `today()`; cộng ngày, tính số ngày trễ, in ngày lần lượt dùng `addDays`, `daysBetween`, `formatDate` của `src/dates.js`.
- Thành công: trả `{ code: 0, lines: [...] }`, in ra bằng `console.log`. Lỗi do người dùng gõ: trả `{ code: 1, errors: ['...'] }`, in bằng `console.error`, không kèm `lines`, dữ liệu giữ nguyên.
- Câu in ra và câu lỗi phải đúng từng chữ trong `docs/contract.md`; kiểm tra lỗi của `borrow` đúng thứ tự 1 đến 6 trong hợp đồng.
- Mã sách, mã bạn đọc, mã phiếu: bỏ khoảng trắng hai đầu và viết hoa khi tra cứu; câu in ra dùng mã viết hoa như trong dữ liệu, riêng câu "Không có ..." in lại đúng chữ người dùng gõ (đã bỏ khoảng trắng hai đầu).
- Hàm trong `src/app.js` đặt tên tiếng Anh dạng động từ + danh từ, mỗi hàm một việc, giữ `run` và `USAGE`; thêm lệnh mới thì thêm một dòng vào `USAGE`.
- Tìm kiếm không phân biệt hoa thường và không phân biệt dấu tiếng Việt (bỏ dấu, đ/Đ thành d), khớp chuỗi con trong tên sách hoặc tác giả.

## Không được làm
- Không sửa, thêm, xóa tệp trong `data/` bằng tay hay bằng lệnh chạy trực tiếp; luôn thử lệnh ghi bằng `node scripts/try.js ...` (chạy trên bản sao).
- Không sửa `test/contract.test.js`, `docs/contract.md`, `scripts/try.js`, `package.json`, `.gitignore`.
- Không cài gói npm, không chạy `npm install`, không thêm tệp khóa gói.
- Không tự chạy `git add`, `git commit` hay sửa lịch sử git; người làm tự kiểm rồi commit.
- Không sửa spec đã duyệt `docs/specs/library.md`; không đổi chữ ký `run(params)` và `module.exports = { run, USAGE }`.
- Không làm việc ngoài phạm vi task được giao, không thêm lệnh hoặc tính năng ngoài spec.
