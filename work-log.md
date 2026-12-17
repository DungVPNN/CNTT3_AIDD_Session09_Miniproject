# Nhật ký Mini project 1

Đề đã chọn (`library`, `expenses` hoặc `room-booking`): library
Bản Antigravity: 1.107.0
Mô hình agent đã dùng: Gemini 4 Hydrogen Medium
Preset quyền (Settings > General > Global Permissions > Permission preset): Request Review
Hết hạn mức (nếu có, ghi từ lượt nào, phần nào tự làm): không

## 1. Nhật ký làm việc với agent (AI-2)

| Lượt | Bước | Mình gửi gì (tóm tắt) | Agent đáp: hỏi gì, đề xuất gì, làm gì | Quyết định chốt |
|---|---|---|---|---|
| 1 | Brainstorm | Gửi nguyên văn lời giao mở hỏi đáp của đề library | Đọc docs/contract.md, AGENTS.md, data/ và hỏi: lệnh mới nên tên gì, tìm theo trường nào — chỉ tên sách hay cả tên sách lẫn tác giả? Đề xuất `search <từ khóa>` tìm cả tên lẫn tác giả vì có câu hỏi "sách của thầy Hùng" | Chốt lệnh mới `search <từ khóa>`, tìm theo cả tên sách và tác giả |
| 2 | Brainstorm | Chọn `search` tìm theo tên sách hoặc tác giả. Không cần tìm theo mã sách. Gõ không dấu, chữ thường vẫn ra. | Hỏi tiếp: xử lý gõ không dấu, chữ thường và từ khóa nhiều chữ thế nào? Đề xuất bỏ dấu tiếng Việt, đ/Đ thành d, viết thường, gộp khoảng trắng, khớp chuỗi con trong tên hoặc tác giả | Chốt chuẩn hóa bỏ dấu, đ/Đ thành d, không phân biệt hoa thường, khớp chuỗi con |
| 3 | Brainstorm | Đúng, bỏ dấu tiếng Việt, đ/Đ thành d, không phân biệt hoa thường, khớp một phần tên hoặc tác giả. Từ khóa nhiều chữ như 'co so du lieu' vẫn tìm được. | Hỏi: mỗi sách khớp in ra sao để chị trả lời còn hay hết? Nêu hai phương án: in giống books `còn n/tổng`, hoặc in `hết` khi 0 bản; khuyên in `còn n/tổng` nếu còn và `hết` nếu 0 | Chốt mỗi sách một dòng `mã, tên, tác giả, còn n/tổng` hoặc `hết`, giữ thứ tự books.json |
| 4 | Brainstorm | Mỗi sách một dòng theo thứ tự books.json: mã, tên, tác giả; nếu còn bản thì 'còn n/tổng', nếu 0 bản thì 'hết'. Không cần sắp xếp hay phân trang. | Hỏi: khi không khớp sách nào hoặc thiếu từ khóa thì in gì, mã thoát nào? Đề xuất không khớp in thông báo và mã thoát 0; thiếu từ khóa in Cách dùng và mã thoát 1 | Chốt không khớp in `Không tìm thấy sách nào khớp "<từ khóa>"` mã thoát 0; thiếu từ khóa in `Cách dùng: node src/app.js search <từ khóa>` mã thoát 1 |
| 5 | Brainstorm | Không có kết quả thì in 'Không tìm thấy sách nào khớp "<từ khóa>"', mã thoát 0. Thiếu từ khóa thì in 'Cách dùng: node src/app.js search <từ khóa>' bằng lỗi, mã thoát 1. | Trình bày lại thiết kế lệnh `search` (bỏ dấu, khớp tên hoặc tác giả, in còn/hết, không khớp và thiếu từ khóa) và hỏi: "Điều gì sai hoặc còn thiếu?" | Chốt thiết kế, chưa cho ghi spec, chờ xác nhận |
| 6 | Brainstorm | Đúng rồi, không thiếu gì. Ghi spec. | Ghi docs/specs/library.md với dòng "Người duyệt: (chờ) · Trạng thái: chờ duyệt", User story, 31 tiêu chí, Ngoài phạm vi; báo đã ghi xong và dừng | Đồng ý nội dung spec agent ghi, chuyển sang tự duyệt |
| 7 | Plan | Gửi nguyên văn lời giao lập plan của đề library | Đọc docs/specs/library.md, docs/contract.md, AGENTS.md; ghi docs/plans/library.md với 5 task (books; borrow; return; overdue; search và tài liệu), mỗi task có Files, Interfaces, Run, Expected; báo xong, không sửa tệp khác | Giữ plan để tự duyệt trước khi commit |
| 8 | Task 1 | Gửi nguyên văn lời giao làm Task 1 | Sửa src/app.js: thêm require store, normalizeCode, remainingCopies, findBook, findReader, booksCommand và nhánh books; chạy node scripts/try.js books thấy 8 dòng, mã thoát 0 | Giữ, chờ tự kiểm và commit |
| 9 | Task 2 | Gửi nguyên văn lời giao làm Task 2 | Sửa src/app.js: thêm borrowCommand kiểm lỗi theo thứ tự 1-6, sinh mã PM010, ghi loans; chạy node scripts/try.js borrow S03 BD05 thấy "Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027", mã thoát 0 | Giữ, chờ tự kiểm và commit |
| 10 | Task 3 | Gửi nguyên văn lời giao làm Task 3 | Sửa src/app.js: thêm returnCommand, ghi return_date, tính ngày trễ; chạy node scripts/try.js return PM003 thấy "(trễ 8 ngày)", mã thoát 0 | Yêu cầu tự sửa điều kiện tính trễ rồi giữ |
| 11 | Task 4 | Gửi nguyên văn lời giao làm Task 4 | Sửa src/app.js: thêm overdueCommand lọc phiếu chưa trả có due_date trước hôm nay, sắp xếp hạn rồi mã; chạy node scripts/try.js overdue thấy PM003 và PM009, mã thoát 0 | Giữ, chờ tự kiểm và commit |
| 12 | Task 5 | Gửi nguyên văn lời giao làm Task 5 | Sửa src/app.js thêm normalizeSearch, searchCommand, dòng search vào USAGE; thêm dòng lệnh search vào AGENTS.md, đánh dấu plan; chạy node scripts/try.js search mang thấy S03 còn 2/3, npm test 18/18 | Giữ, chờ tự kiểm và commit |

## 2. Duyệt spec và plan (AI-0)

| STT | Tài liệu | Chỗ | Quyết định | Lý do |
|---|---|---|---|---|
| 1 | Spec | Tiêu chí 1-4: books, borrow S03 BD05, borrow s03 bd05, borrow + books | Giữ | Đối chiếu docs/contract.md mục 3.1-3.2 và chạy node scripts/try.js books, node scripts/try.js borrow S03 BD05: câu in đúng từng chữ, mã thoát 0; mã viết thường cho cùng kết quả. |
| 2 | Spec | Tiêu chí 5-14: nhóm lỗi borrow, thứ tự kiểm, in lại chữ người dùng gõ | Giữ | Hợp đồng mục 3.2 ghi rõ thứ tự 1-6 và quy tắc "Không có ..." in lại đúng chữ đã gõ; đã chạy node scripts/try.js borrow S02 BD04 và borrow s99 bd09 để kiểm thứ tự và chữ in lại. |
| 3 | Spec | Tiêu chí 24-30: lệnh mới search | Sửa | Bổ sung tiêu chí 26-28 cho từ khóa có dấu, nhiều chữ, sách hết bản và sau khi mượn, vì tin nhắn thêm nói gõ không dấu, cần biết còn hay hết; như vậy lệnh mới có hơn 2 tiêu chí. |
| 4 | Spec | Mục Ngoài phạm vi: dòng tìm kiếm và dòng phân trang | Sửa | Thêm rõ không tìm theo mã sách, không sắp xếp/phân trang để chặn agent làm thêm, dẫn tin nhắn thêm "Thư viện chỉ có mấy chục cuốn thôi, không cần phân trang hay sắp xếp gì cầu kỳ". |
| 5 | Spec | Đề xuất thêm lệnh thêm/xóa sách của agent | Loại bỏ | Tin nhắn thêm nói "Thêm sách mới, sửa tên sách thì chị tự sửa tệp, chưa cần lệnh"; đã ghi vào Ngoài phạm vi. |
| 6 | Plan | Dòng **Spec:** và 5 task | Giữ | Đường dẫn docs/specs/library.md đúng tệp đã commit; 5 task nhỏ, không task nào ôm cả app, thứ tự books → borrow → return → overdue → search đúng phụ thuộc. |
| 7 | Plan | Run/Expected của Task 1 và Task 4 | Sửa | Thêm Expected nêu dòng đầu, dòng cuối và mã thoát cho Task 1; thêm Expected "Không có phiếu quá hạn" cho chuỗi return PM003 + return PM009 + overdue ở Task 4 vì hợp đồng mục 3.4 có nhánh không có phiếu nào. |
| 8 | Plan | Các bước Task 2 | Giữ | Nêu đủ thứ tự 6 lỗi borrow và điều kiện due_date < now (hạn trả đúng hôm nay chưa quá hạn) theo hợp đồng mục 2; kiểm bằng node scripts/try.js borrow S02 BD04 và borrow S03 BD03. |
| 9 | Plan | Bước kiểm tra Task 5 | Sửa | Thêm lệnh node scripts/try.js borrow S03 BD05 + search mang để kiểm số bản còn cập nhật theo phiếu mượn, và thêm bước cập nhật AGENTS.md, đánh dấu plan. |

## 3. Kiểm từng task (AI-0)

| Task | Commit | Ai làm | Lệnh kiểm đã chạy | Kết quả | Quyết định | Ghi chú |
|---|---|---|---|---|---|---|
| 1 | e650436 | Agent | `node scripts/try.js books`, `node scripts/try.js khong-co`, `npm test` | books in 8 dòng đúng thứ tự, dòng đầu S01 còn 1/2, dòng cuối S08 còn 1/2, mã thoát 0; lệnh lạ in Cách dùng: mã thoát 1 | Giữ | Đọc git diff chỉ thấy src/app.js thêm normalizeCode, remainingCopies, findBook, findReader, booksCommand và nhánh books; data/ không đổi; các lệnh khác chưa làm đúng phạm vi Task 1. |
| 2 | 0876c4f | Agent | `node scripts/try.js borrow S03 BD05`, `node scripts/try.js borrow S02 BD05 + books`, `node scripts/try.js borrow S02 BD04`, `npm test` | Tạo phiếu PM010 hạn trả 01/01/2027, mã thoát 0; borrow s03 bd05 ra cùng kết quả; ca lỗi in đúng câu, mã thoát 1; sau lỗi books vẫn còn 0/1 và 1/2 | Giữ | Đọc diff chỉ thêm borrowCommand, require store/dates trong src/app.js; đã chạy đủ 13 lệnh Run của task; các nhánh lỗi trả về trước writeData nên dữ liệu giữ nguyên. |
| 3 | ab36302 | Agent | `node scripts/try.js return PM008`, `node scripts/try.js return PM003`, `node scripts/try.js return PM001`, `npm test` | Lần đầu return PM008 in "Đã trả phiếu PM008: S01 của BD05 (trễ 0 ngày)"; sau khi sửa in "Đã trả phiếu PM008: S01 của BD05", mã thoát 0; PM003 in trễ 8 ngày; PM001 báo đã trả ngày 02/12/2026, mã thoát 1 | Sửa | Agent viết điều kiện now >= loan.due_date nên phiếu hạn đúng hôm nay bị tính trễ 0 ngày, trái hợp đồng mục 2 quy định 4 (hạn trả đúng hôm nay chưa quá hạn); tự sửa thành now > loan.due_date trong src/app.js, chạy lại đủ 7 lệnh Run, giữ phần còn lại. |
| 4 | 65e6f72 | Agent | `node scripts/try.js overdue`, `node scripts/try.js return PM003 + return PM009 + overdue`, `npm test` | overdue in PM003 hạn 10/12/2026 trễ 8 ngày rồi PM009 hạn 15/12/2026 trễ 3 ngày, mã thoát 0; sau khi trả hai phiếu in "Không có phiếu quá hạn", mã thoát 0 | Giữ | Đọc diff chỉ thêm overdueCommand và nhánh overdue; lọc return_date null và due_date < now, sắp xếp due_date rồi code; data/ không đổi. |
| 5 | 05d3f74 | Agent | `node scripts/try.js search mang`, `node scripts/try.js search "cau truc"`, `node scripts/try.js search python`, `node scripts/try.js borrow S03 BD05 + search mang`, `npm test` | search mang ra S03 còn 2/3; search "cau truc" ra S02 hết; search python in Không tìm thấy sách nào khớp "python", mã thoát 0; sau khi mượn S03 còn 1/3; npm test 18/18 pass | Giữ | Đọc diff: src/app.js thêm normalizeSearch, searchCommand, dòng search trong USAGE; AGENTS.md thêm dòng lệnh search; docs/plans/library.md chỉ thêm dòng trạng thái; data/ không đổi. |

## 4. Yêu cầu đã gửi

### Lượt 1

Mình muốn hỏi đáp trước khi làm, chưa viết code. Repo đã có hợp đồng 4 lệnh trong docs/contract.md (giữ nguyên, không đổi) và file quy ước AGENTS.md. Yêu cầu của chị Ngọc: "Thư viện câu lạc bộ đang ghi mượn trả bằng sổ tay, cuối tuần chị dò sổ mới biết ai giữ sách quá hạn. Em làm giúp chị chương trình mượn, trả sách theo quy định của câu lạc bộ. À, các bạn hay nhắn hỏi thư viện có sách về chủ đề này chủ đề kia không, chị toàn phải mở sổ dò từng dòng."
Hãy đọc dự án rồi hỏi mình từng câu một về phần chưa rõ, mỗi câu kèm vài phương án và phương án bạn khuyên. Dừng lại chờ mình trả lời; mình trả lời ngắn.
Khi đã đủ, nêu các cách làm kèm đề xuất để mình chọn, rồi trình bày lại thiết kế; cuối phần trình bày hỏi "Điều gì sai hoặc còn thiếu?".
Chỉ khi mình xác nhận mới ghi spec vào docs/specs/library.md. Dưới tiêu đề ghi một dòng "Người duyệt: (chờ) · Trạng thái: chờ duyệt". Ba mục: User story ("Là ..., mình muốn ..., để ..."); Tiêu chí chấp nhận (đánh số; mỗi tiêu chí ghi lệnh node scripts/try.js trong dấu backtick → kết quả in ra đúng từng chữ trong dấu backtick → mã thoát; có cả trường hợp lỗi); Ngoài phạm vi.
Không sửa tệp nào khác, không commit. Ghi spec xong thì dừng, chưa lập plan.

### Lượt 2

Chọn `search` tìm theo tên sách hoặc tác giả. Không cần tìm theo mã sách. Gõ không dấu, chữ thường vẫn ra.

### Lượt 3

Đúng, bỏ dấu tiếng Việt, đ/Đ thành d, không phân biệt hoa thường, khớp một phần tên hoặc tác giả. Từ khóa nhiều chữ như 'co so du lieu' vẫn tìm được.

### Lượt 4

Mỗi sách một dòng theo thứ tự books.json: mã, tên, tác giả; nếu còn bản thì 'còn n/tổng', nếu 0 bản thì 'hết'. Không cần sắp xếp hay phân trang.

### Lượt 5

Không có kết quả thì in 'Không tìm thấy sách nào khớp "<từ khóa>"', mã thoát 0. Thiếu từ khóa thì in 'Cách dùng: node src/app.js search <từ khóa>' bằng lỗi, mã thoát 1.

### Lượt 6

Đúng rồi, không thiếu gì. Ghi spec.

### Lượt 7

Lập plan cho spec đã duyệt docs/specs/library.md (mình đã sửa trực tiếp trong tệp và đã commit). Đọc lại spec, docs/contract.md và AGENTS.md rồi lưu plan vào docs/plans/library.md.
Đầu plan ghi một dòng **Spec:** `docs/specs/library.md`. Chia thành các task nhỏ, mỗi task có tiêu đề "### Task N: tên", mục **Files:** (Create hoặc Modify từng tệp), mục **Interfaces:** (Consumes chỉ nhắc task đứng trước; Produces), rồi các bước. Task nào cũng có dòng Run: với lệnh trong dấu backtick và dòng Expected: với kết quả cụ thể; không viết "chạy ổn", "đảm bảo...". Mỗi tiêu chí của spec phải có lệnh kiểm ở một task nào đó. Bước cuối của mỗi task là dừng để mình đọc diff, không có bước commit.
Không viết mã, không sửa tệp nào khác, không commit. Viết plan xong thì dừng, chưa làm theo plan.

### Lượt 8

Làm Task 1 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.

### Lượt 9

Làm Task 2 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.

### Lượt 10

Làm Task 3 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.

### Lượt 11

Làm Task 4 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.

### Lượt 12

Làm Task 5 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.
