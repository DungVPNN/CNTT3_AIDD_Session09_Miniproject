# Plan: Thư viện sách

**Spec:** `docs/specs/library.md`

Plan chia làm 5 task nhỏ, làm đúng thứ tự 1 → 5. Mỗi task chỉ sửa các tệp ghi ở mục **Files**; không task nào sửa `data/`, `test/contract.test.js`, `docs/contract.md`, `scripts/try.js`, `package.json`. Sau mỗi task, dừng lại để người làm tự chạy các lệnh `Run:` ở đúng commit của task, đọc `git diff`, rồi tự quyết định giữ, sửa hay bỏ trước khi commit.

## Task 1: Lệnh books và các hàm dùng chung

**Files:**
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `run(params)` và `USAGE` có sẵn trong `src/app.js`; `readData(name)` trong `src/store.js`.
- Produces: `normalizeCode(s)`, `remainingCopies(book, loans)`, `findBook(books, code)`, `findReader(readers, code)`, `booksCommand()`; nhánh `books` trong `run(params)`.

**Các bước:**
1. Trong `src/app.js`, thêm `const { readData } = require('./store');` ở đầu tệp (trên `USAGE`).
2. Viết hàm `normalizeCode(s)`: trả về `String(s || '').trim().toUpperCase()` để so mã sách, mã bạn đọc, mã phiếu không phân biệt hoa thường và bỏ khoảng trắng hai đầu.
3. Viết hàm `remainingCopies(book, loans)`: đếm các phiếu trong `loans` có `loan.book === book.code` và `loan.return_date === null`, trả về `book.copies - số phiếu đó`.
4. Viết `findBook(books, code)` và `findReader(readers, code)`: tìm theo `b.code === normalizeCode(code)` (dùng `Array.prototype.find`), trả về phần tử hoặc `undefined`.
5. Viết `booksCommand()`: đọc `readData('books')` và `readData('loans')`; với mỗi sách theo đúng thứ tự trong `books.json` tạo dòng `${book.code} | ${book.name} | ${book.author} | còn ${remainingCopies(book, loans)}/${book.copies}`; trả về `{ code: 0, lines }`.
6. Trong `run(params)`: nếu `params[0] === 'books'` thì trả về `booksCommand()`; các lệnh còn lại giữ nguyên như khung ban đầu (trả `USAGE`, mã thoát 1).
7. Chạy các lệnh `Run:` bên dưới, đối chiếu `Expected:`, rồi dừng để người làm đọc diff.

- Run: `node scripts/try.js books`
- Expected: dòng đầu `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, có `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`, `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3`, dòng cuối `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2`; `mã thoát 0`.
- Run: `node scripts/try.js khong-co`
- Expected: in khối cách dùng bắt đầu bằng `Cách dùng:`; `mã thoát 1`.

## Task 2: Lệnh borrow: kiểm tra theo thứ tự và ghi phiếu mới

**Files:**
- Modify: `src/app.js`

**Interfaces:**
- Consumes: Task 1 (`normalizeCode`, `remainingCopies`, `findBook`, `findReader`); `readData(name)`, `writeData(name, data)` trong `src/store.js`; `today()`, `addDays(s, n)`, `formatDate(s)` trong `src/dates.js`.
- Produces: `borrowCommand(params)`; nhánh `borrow` trong `run(params)`.

**Các bước:**
1. Trong `src/app.js`, thêm `const { readData, writeData } = require('./store');` và `const { today, addDays, formatDate } = require('./dates');` ở đầu tệp (gộp với dòng `require('./store')` đã có ở Task 1).
2. Viết `borrowCommand(params)` với `params` là mảng tham số sau chữ `borrow` (ví dụ `['S03', 'BD05']`):
   - Nếu thiếu `params[0]` hoặc `params[1]` (rỗng hoặc undefined): trả `{ code: 1, errors: ['Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>'] }`.
   - Đọc `books`, `readers`, `loans`; tìm sách bằng `findBook(books, params[0])`. Không có: trả lỗi `Không có sách ${String(params[0]).trim()}` (in lại đúng chữ người dùng gõ, đã bỏ khoảng trắng hai đầu).
   - Tìm bạn đọc bằng `findReader(readers, params[1])`. Không có: trả lỗi `Không có bạn đọc ${String(params[1]).trim()}`.
   - Lấy `const now = today()`. Bạn đọc có phiếu quá hạn chưa trả (`loan.reader === reader.code`, `loan.return_date === null`, `loan.due_date < now`) thì trả lỗi `${reader.code} có sách quá hạn, cần trả trước khi mượn`. Phiếu có hạn trả đúng `now` chưa tính quá hạn.
   - Đếm số phiếu bạn đọc đang giữ (`return_date === null`); nếu `>= 3` thì trả lỗi `${reader.code} đang mượn ${số phiếu} cuốn, không mượn thêm được`.
   - Nếu `remainingCopies(book, loans) <= 0` thì trả lỗi `Sách ${book.code} đã hết bản`.
   - Sinh mã phiếu mới: lấy số lớn nhất trong `PM(\d+)` của mọi `loan.code` (không có thì 0), cộng 1, ghép `'PM' + String(so).padStart(3, '0')` (PM009 → PM010).
   - Tạo phiếu `{ code: mã mới, book: book.code, reader: reader.code, borrow_date: now, due_date: addDays(now, 14), return_date: null }`, thêm vào `loans`, gọi `writeData('loans', loans)`. Trả về `{ code: 0, lines: ['Đã tạo phiếu ' + mã mới + ': ' + book.code + ' cho ' + reader.code + ', hạn trả ' + formatDate(due)] }`.
   - Mọi nhánh lỗi trả về trước khi gọi `writeData`, nên dữ liệu không đổi.
3. Trong `run(params)`: thêm `if (params[0] === 'borrow') return borrowCommand(params.slice(1));` sau nhánh `books`.
4. Chạy các lệnh `Run:` bên dưới, đối chiếu `Expected:`, rồi dừng để người làm đọc diff.

- Run: `node scripts/try.js borrow S03 BD05`
- Expected: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027`; `mã thoát 0`.
- Run: `node scripts/try.js borrow s03 bd05`
- Expected: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027`; `mã thoát 0`.
- Run: `node scripts/try.js borrow S03 BD05 + books`
- Expected: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` và `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3`; `mã thoát 0`.
- Run: `node scripts/try.js borrow S01`
- Expected: `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>`; `mã thoát 1`.
- Run: `node scripts/try.js borrow S99 BD01`
- Expected: `Không có sách S99`; `mã thoát 1`.
- Run: `node scripts/try.js borrow S01 BD09`
- Expected: `Không có bạn đọc BD09`; `mã thoát 1`.
- Run: `node scripts/try.js borrow S05 BD04`
- Expected: `BD04 có sách quá hạn, cần trả trước khi mượn`; `mã thoát 1`.
- Run: `node scripts/try.js borrow S03 BD03`
- Expected: `BD03 đang mượn 3 cuốn, không mượn thêm được`; `mã thoát 1`.
- Run: `node scripts/try.js borrow S02 BD05`
- Expected: `Sách S02 đã hết bản`; `mã thoát 1`.
- Run: `node scripts/try.js borrow S02 BD05 + books`
- Expected: `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1` và `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2`; `mã thoát 0`.
- Run: `node scripts/try.js borrow S02 BD04`
- Expected: `BD04 có sách quá hạn, cần trả trước khi mượn`; `mã thoát 1`.
- Run: `node scripts/try.js borrow S99 BD09`
- Expected: `Không có sách S99`; `mã thoát 1`.
- Run: `node scripts/try.js borrow s99 bd09`
- Expected: `Không có sách s99`; `mã thoát 1`.

## Task 3: Lệnh return: ghi ngày trả và số ngày trễ

**Files:**
- Modify: `src/app.js`

**Interfaces:**
- Consumes: Task 1 (`normalizeCode`); `readData(name)`, `writeData(name, data)` trong `src/store.js`; `today()`, `daysBetween(fromDate, toDate)`, `formatDate(s)` trong `src/dates.js`.
- Produces: `returnCommand(params)`; nhánh `return` trong `run(params)`.

**Các bước:**
1. Trong `src/app.js`, thêm `daysBetween` vào dòng `require('./dates')` (cùng với `today`, `addDays`, `formatDate`).
2. Viết `returnCommand(params)` với `params[0]` là mã phiếu:
   - Thiếu `params[0]`: trả `{ code: 1, errors: ['Cách dùng: node src/app.js return <mã phiếu>'] }`.
   - Đọc `loans`; tìm phiếu có `loan.code === normalizeCode(params[0])`. Không có: trả lỗi `Không có phiếu ${String(params[0]).trim()}`.
   - Nếu `loan.return_date !== null`: trả lỗi `Phiếu ${loan.code} đã trả ngày ${formatDate(loan.return_date)}`.
   - Lấy `const now = today()`; gán `loan.return_date = now`; gọi `writeData('loans', loans)`.
   - Câu in ra: `Đã trả phiếu ${loan.code}: ${loan.book} của ${loan.reader}`. Chỉ khi `now > loan.due_date` (trả sau hạn; hạn trả đúng hôm nay chưa tính trễ) thì nối thêm ` (trễ ${daysBetween(loan.due_date, now)} ngày)`.
   - Trả `{ code: 0, lines: [câu in ra] }`.
3. Trong `run(params)`: thêm `if (params[0] === 'return') return returnCommand(params.slice(1));` sau nhánh `borrow`.
4. Chạy các lệnh `Run:` bên dưới, đối chiếu `Expected:`, rồi dừng để người làm đọc diff.

- Run: `node scripts/try.js return PM004`
- Expected: `Đã trả phiếu PM004: S03 của BD03`; `mã thoát 0`.
- Run: `node scripts/try.js return PM003`
- Expected: `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)`; `mã thoát 0`.
- Run: `node scripts/try.js return pm003`
- Expected: `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)`; `mã thoát 0`.
- Run: `node scripts/try.js return PM008`
- Expected: `Đã trả phiếu PM008: S01 của BD05`; `mã thoát 0`.
- Run: `node scripts/try.js return PM001`
- Expected: `Phiếu PM001 đã trả ngày 02/12/2026`; `mã thoát 1`.
- Run: `node scripts/try.js return PM999`
- Expected: `Không có phiếu PM999`; `mã thoát 1`.
- Run: `node scripts/try.js return`
- Expected: `Cách dùng: node src/app.js return <mã phiếu>`; `mã thoát 1`.

## Task 4: Lệnh overdue: lọc, sắp xếp và in phiếu quá hạn

**Files:**
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `readData(name)` trong `src/store.js`; `today()`, `daysBetween(fromDate, toDate)`, `formatDate(s)` trong `src/dates.js`; `USAGE` và `run(params)` đã có trong `src/app.js`.
- Produces: `overdueCommand()`; nhánh `overdue` trong `run(params)`.

**Các bước:**
1. Viết `overdueCommand()`:
   - Đọc `loans`; lấy `const now = today()`.
   - Lọc các phiếu `loan.return_date === null && loan.due_date < now` (phiếu có hạn trả đúng `now` chưa quá hạn).
   - Sắp xếp theo `due_date` tăng dần (so chuỗi `YYYY-MM-DD` bằng `localeCompare`), cùng hạn thì theo `code` tăng dần.
   - Không có phiếu nào: trả `{ code: 0, lines: ['Không có phiếu quá hạn'] }`.
   - Có phiếu: mỗi phiếu một dòng `${loan.code} | ${loan.book} | ${loan.reader} | hạn ${formatDate(loan.due_date)} | trễ ${daysBetween(loan.due_date, now)} ngày`; trả `{ code: 0, lines }`.
2. Trong `run(params)`: thêm `if (params[0] === 'overdue') return overdueCommand();` sau nhánh `return`.
3. Chạy các lệnh `Run:` bên dưới, đối chiếu `Expected:`, rồi dừng để người làm đọc diff.

- Run: `node scripts/try.js overdue`
- Expected: dòng đầu `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày`, dòng sau `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày`; `mã thoát 0`.
- Run: `node scripts/try.js return PM003 + return PM009 + overdue`
- Expected: `Không có phiếu quá hạn`; `mã thoát 0`.

## Task 5: Lệnh search: tra cứu không dấu và cập nhật tài liệu

**Files:**
- Modify: `src/app.js`
- Modify: `AGENTS.md`
- Modify: `docs/plans/library.md`

**Interfaces:**
- Consumes: Task 1 (`remainingCopies`); `readData(name)` trong `src/store.js`; `USAGE` và `run(params)` đã có trong `src/app.js`.
- Produces: `normalizeSearch(s)`, `searchCommand(params)`; nhánh `search` trong `run(params)`; dòng lệnh `search` trong `USAGE` và trong mục Lệnh của `AGENTS.md`.

**Các bước:**
1. Viết `normalizeSearch(s)`: `String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().replace(/\s+/g, ' ').trim()` để bỏ dấu tiếng Việt, đổi đ/Đ thành d, không phân biệt hoa thường, gộp khoảng trắng.
2. Viết `searchCommand(params)`:
   - Ghép từ khóa `const keyword = params.join(' ').trim()`. Rỗng: trả `{ code: 1, errors: ['Cách dùng: node src/app.js search <từ khóa>'] }`.
   - Đọc `books` và `loans`; `const needle = normalizeSearch(keyword)`.
   - Lọc các sách có `normalizeSearch(book.name).includes(needle)` hoặc `normalizeSearch(book.author).includes(needle)`, giữ thứ tự trong `books.json`, không sắp xếp lại.
   - Không có sách khớp: trả `{ code: 0, lines: ['Không tìm thấy sách nào khớp "' + keyword + '"'] }`.
   - Có sách khớp: mỗi sách một dòng `${book.code} | ${book.name} | ${book.author} | ${left > 0 ? 'còn ' + left + '/' + book.copies : 'hết'}` với `left = remainingCopies(book, loans)`; trả `{ code: 0, lines }`.
3. Trong `run(params)`: thêm `if (params[0] === 'search') return searchCommand(params.slice(1));` sau nhánh `overdue`.
4. Trong `USAGE`, thêm một dòng sau dòng `overdue`: `'  node src/app.js search <từ khóa>                tìm sách theo tên hoặc tác giả (không dấu, không phân biệt hoa thường)',`.
5. Trong `AGENTS.md`, thêm vào mục `## Lệnh` một dòng: `- \`node scripts/try.js search mang\`: thử tra cứu sách theo tên hoặc tác giả trên bản sao dữ liệu.` và ghi chú đã thêm lệnh `search` vào `USAGE`.
6. Trong `docs/plans/library.md`, đánh dấu Task 5 đã làm xong ở cuối mục Task 5 (thêm dòng `- Trạng thái: đã làm xong.`), không sửa nội dung khác của plan.
7. Chạy các lệnh `Run:` bên dưới, đối chiếu `Expected:`, rồi dừng để người làm đọc diff.

- Run: `node scripts/try.js search mang`
- Expected: `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3`; `mã thoát 0`.
- Run: `node scripts/try.js search hung`
- Expected: `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`; `mã thoát 0`.
- Run: `node scripts/try.js search "Cơ sở dữ liệu"`
- Expected: `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2`; `mã thoát 0`.
- Run: `node scripts/try.js search "cau truc"`
- Expected: `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | hết`; `mã thoát 0`.
- Run: `node scripts/try.js borrow S03 BD05 + search mang`
- Expected: `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3`; `mã thoát 0`.
- Run: `node scripts/try.js search python`
- Expected: `Không tìm thấy sách nào khớp "python"`; `mã thoát 0`.
- Run: `node scripts/try.js search`
- Expected: `Cách dùng: node src/app.js search <từ khóa>`; `mã thoát 1`.
- Trạng thái: đã làm xong.
