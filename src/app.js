// Thư viện câu lạc bộ đọc sách. Chạy: node src/app.js <lệnh> [tham số]
// Hợp đồng các lệnh (kết quả in ra, câu lỗi, mã thoát): docs/contract.md.
const { readData } = require('./store');

const USAGE = [
  'Cách dùng:',
  '  node src/app.js books                           danh sách sách và số bản còn',
  '  node src/app.js borrow <mã sách> <mã bạn đọc>   tạo phiếu mượn, hạn trả sau 14 ngày',
  '  node src/app.js return <mã phiếu>               trả sách',
  '  node src/app.js overdue                         phiếu quá hạn chưa trả',
];

// Mã sách, mã bạn đọc, mã phiếu: bỏ khoảng trắng hai đầu, không phân biệt hoa thường.
function normalizeCode(s) {
  return String(s || '').trim().toUpperCase();
}

// Số bản còn của một sách = copies trừ số phiếu chưa trả của sách đó.
function remainingCopies(book, loans) {
  const open = loans.filter(l => l.book === book.code && l.return_date === null).length;
  return book.copies - open;
}

function findBook(books, code) {
  const key = normalizeCode(code);
  return books.find(b => b.code === key);
}

function findReader(readers, code) {
  const key = normalizeCode(code);
  return readers.find(r => r.code === key);
}

function booksCommand() {
  const books = readData('books');
  const loans = readData('loans');
  const lines = books.map(book =>
    `${book.code} | ${book.name} | ${book.author} | còn ${remainingCopies(book, loans)}/${book.copies}`);
  return { code: 0, lines };
}

// Chạy một lệnh. params: mảng chữ sau "node src/app.js", ví dụ ['borrow', 'S03', 'BD05'].
// Trả { code: mã thoát, lines: các dòng in ra màn hình (console.log), errors: các dòng báo lỗi (console.error) }.
function run(params) {
  if (params[0] === 'books') return booksCommand();
  return { code: 1, errors: USAGE };
}

if (require.main === module) {
  const result = run(process.argv.slice(2));
  if (result.lines) console.log(result.lines.join('\n'));
  if (result.errors) console.error(result.errors.join('\n'));
  process.exitCode = result.code;
}

module.exports = { run, USAGE };
