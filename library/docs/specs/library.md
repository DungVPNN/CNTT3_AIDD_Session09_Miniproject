# Spec: Thư viện sách

Người duyệt: Sinh viên AIDD · Trạng thái: đã duyệt

## User story

Là chị Ngọc, người phụ trách thư viện câu lạc bộ Đọc sách, mình muốn một chương trình dòng lệnh giúp ghi phiếu mượn, trả sách, xem sách còn bản, liệt kê phiếu quá hạn và tra cứu sách theo tên hoặc tác giả (gõ không dấu, chữ thường vẫn ra), để chị không phải dò sổ tay mỗi khi các bạn hỏi sách về chủ đề hay của tác giả nào đó và không bỏ sót phiếu quá hạn.

## Các cách làm đã cân nhắc

- Lệnh mới `search <từ khóa>` tìm theo cả tên sách lẫn tác giả, không phân biệt dấu và hoa thường, in kèm tình trạng còn/hết bản: chọn cách này vì tin nhắn thêm hỏi cả "sách nào về mạng" (tên) lẫn "sách của thầy Hùng" (tác giả).
- Chỉ tìm theo tên sách: loại vì không trả lời được câu hỏi theo tác giả.
- Bắt gõ đúng dấu và đúng hoa thường: loại vì tin nhắn thêm nói nhiều bạn gõ không dấu, gõ chữ thường.
- Phân trang, sắp xếp kết quả: loại vì tin nhắn thêm nói thư viện chỉ có mấy chục cuốn, không cần cầu kỳ.

## Tiêu chí chấp nhận

1. `node scripts/try.js books` in đủ 8 sách theo thứ tự trong books.json, dòng đầu là `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, có dòng `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`, `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3` và dòng cuối `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2`; mã thoát 0.

2. `node scripts/try.js borrow S03 BD05` in ra `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027`; mã thoát 0.

3. `node scripts/try.js borrow s03 bd05` (mã viết thường) vẫn in ra `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027`; mã thoát 0.

4. `node scripts/try.js borrow S03 BD05 + books` cho thấy phiếu mới được ghi và sách bớt một bản: in ra `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` và `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3`; mã thoát 0.

5. `node scripts/try.js borrow S01` (thiếu mã bạn đọc) in ra `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>`; mã thoát 1.

6. `node scripts/try.js borrow S99 BD01` (không có sách) in ra `Không có sách S99`; mã thoát 1.

7. `node scripts/try.js borrow S01 BD09` (không có bạn đọc) in ra `Không có bạn đọc BD09`; mã thoát 1.

8. `node scripts/try.js borrow S05 BD04` (bạn đọc có phiếu quá hạn) in ra `BD04 có sách quá hạn, cần trả trước khi mượn`; mã thoát 1.

9. `node scripts/try.js borrow S03 BD03` (bạn đọc đang giữ 3 cuốn) in ra `BD03 đang mượn 3 cuốn, không mượn thêm được`; mã thoát 1.

10. `node scripts/try.js borrow S02 BD05` (sách đã hết bản) in ra `Sách S02 đã hết bản`; mã thoát 1.

11. `node scripts/try.js borrow S02 BD05 + books` (báo lỗi thì dữ liệu giữ nguyên) vẫn in ra `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1` và `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2`; mã thoát 0.

12. `node scripts/try.js borrow S02 BD04` kiểm thứ tự lỗi: bạn đọc quá hạn được báo trước khi xét sách hết bản, in ra `BD04 có sách quá hạn, cần trả trước khi mượn`; mã thoát 1.

13. `node scripts/try.js borrow S99 BD09` kiểm thứ tự lỗi: không có sách được báo trước không có bạn đọc, in ra `Không có sách S99`; mã thoát 1.

14. `node scripts/try.js borrow s99 bd09` in lại đúng chữ người dùng gõ ở câu báo không có sách: in ra `Không có sách s99`; mã thoát 1.

15. `node scripts/try.js return PM004` (trả đúng hạn) in ra `Đã trả phiếu PM004: S03 của BD03`, không có chữ trễ; mã thoát 0.

16. `node scripts/try.js return PM003` (trả trễ hạn) in ra `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)`; mã thoát 0.

17. `node scripts/try.js return pm003` (mã phiếu viết thường) vẫn in ra `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)`; mã thoát 0.

18. `node scripts/try.js return PM008` (phiếu có hạn trả đúng hôm nay 18/12/2026) được coi là trả đúng hạn, in ra `Đã trả phiếu PM008: S01 của BD05`; mã thoát 0.

19. `node scripts/try.js return PM001` (phiếu đã trả) in ra `Phiếu PM001 đã trả ngày 02/12/2026`; mã thoát 1.

20. `node scripts/try.js return PM999` (không có phiếu) in ra `Không có phiếu PM999`; mã thoát 1.

21. `node scripts/try.js return` (thiếu mã phiếu) in ra `Cách dùng: node src/app.js return <mã phiếu>`; mã thoát 1.

22. `node scripts/try.js overdue` in các phiếu quá hạn, hạn sớm trước: `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày` rồi `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày`; mã thoát 0.

23. `node scripts/try.js return PM003 + return PM009 + overdue` in ra `Không có phiếu quá hạn`; mã thoát 0.

24. `node scripts/try.js search mang` (tìm theo tên, không dấu, chữ thường) in ra `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3`; mã thoát 0.

25. `node scripts/try.js search hung` (tìm theo tác giả, không dấu, chữ thường) in ra `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`; mã thoát 0.

26. `node scripts/try.js search "Cơ sở dữ liệu"` (từ khóa có dấu, có khoảng trắng, viết hoa) in ra `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2`; mã thoát 0.

27. `node scripts/try.js search "cau truc"` in ra sách đã hết bản với chữ hết: `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | hết`; mã thoát 0.

28. `node scripts/try.js borrow S03 BD05 + search mang` cho thấy kết quả tìm kiếm dùng số bản còn hiện tại: in ra `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3`; mã thoát 0.

29. `node scripts/try.js search python` (không khớp sách nào) in ra `Không tìm thấy sách nào khớp "python"`; mã thoát 0.

30. `node scripts/try.js search` (thiếu từ khóa) in ra `Cách dùng: node src/app.js search <từ khóa>`; mã thoát 1.

31. `node scripts/try.js khong-co` (lệnh không có trong danh sách) in khối cách dùng bắt đầu bằng `Cách dùng:`; mã thoát 1.

## Ngoài phạm vi

- Không thêm, sửa, xóa sách hay bạn đọc bằng lệnh; chị Ngọc tự sửa tệp dữ liệu khi cần.
- Không tìm kiếm gần đúng, không tìm theo mã sách, không tìm theo nội dung sách hay nhà xuất bản.
- Không phân trang, không sắp xếp kết quả tìm kiếm; kết quả giữ đúng thứ tự trong `books.json`.
- Không thay đổi bốn lệnh hợp đồng (`books`, `borrow`, `return`, `overdue`), câu in ra, câu lỗi, mã thoát hay cấu trúc tệp dữ liệu.
- Không tính tiền phạt hay gửi thông báo nhắc hạn; không đăng nhập, không phân quyền.
