// Thư viện câu lạc bộ đọc sách. Chạy: node src/app.js <lệnh> [tham số]
// Hợp đồng các lệnh (kết quả in ra, câu lỗi, mã thoát): docs/contract.md.
const { readData, writeData } = require('./store');
const { today, addDays, daysBetween, formatDate } = require('./dates');

const USAGE = [
  'Cách dùng:',
  '  node src/app.js books                           danh sách sách và số bản còn',
  '  node src/app.js borrow <mã sách> <mã bạn đọc>   tạo phiếu mượn, hạn trả sau 14 ngày',
  '  node src/app.js return <mã phiếu>               trả sách',
  '  node src/app.js overdue                         phiếu quá hạn chưa trả',
  '  node src/app.js search <từ khóa>                tìm sách theo tên hoặc tác giả (không dấu, không phân biệt hoa thường)',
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

function borrowCommand(params) {
  const bookArg = params[0];
  const readerArg = params[1];
  if (!bookArg || !readerArg) {
    return { code: 1, errors: ['Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>'] };
  }
  const books = readData('books');
  const readers = readData('readers');
  const loans = readData('loans');
  const book = findBook(books, bookArg);
  if (!book) return { code: 1, errors: [`Không có sách ${String(bookArg).trim()}`] };
  const reader = findReader(readers, readerArg);
  if (!reader) return { code: 1, errors: [`Không có bạn đọc ${String(readerArg).trim()}`] };

  const now = today();
  const hasOverdue = loans.some(l => l.reader === reader.code && l.return_date === null && l.due_date < now);
  if (hasOverdue) return { code: 1, errors: [`${reader.code} có sách quá hạn, cần trả trước khi mượn`] };

  const holding = loans.filter(l => l.reader === reader.code && l.return_date === null).length;
  if (holding >= 3) return { code: 1, errors: [`${reader.code} đang mượn ${holding} cuốn, không mượn thêm được`] };

  if (remainingCopies(book, loans) <= 0) return { code: 1, errors: [`Sách ${book.code} đã hết bản`] };

  const maxNumber = loans.reduce((max, l) => {
    const m = /^PM(\d+)$/.exec(l.code);
    return m ? Math.max(max, Number(m[1])) : max;
  }, 0);
  const newCode = 'PM' + String(maxNumber + 1).padStart(3, '0');
  const dueDate = addDays(now, 14);
  loans.push({ code: newCode, book: book.code, reader: reader.code, borrow_date: now, due_date: dueDate, return_date: null });
  writeData('loans', loans);
  return { code: 0, lines: [`Đã tạo phiếu ${newCode}: ${book.code} cho ${reader.code}, hạn trả ${formatDate(dueDate)}`] };
}

function returnCommand(params) {
  const loanArg = params[0];
  if (!loanArg) return { code: 1, errors: ['Cách dùng: node src/app.js return <mã phiếu>'] };
  const loans = readData('loans');
  const loan = loans.find(l => l.code === normalizeCode(loanArg));
  if (!loan) return { code: 1, errors: [`Không có phiếu ${String(loanArg).trim()}`] };
  if (loan.return_date !== null) {
    return { code: 1, errors: [`Phiếu ${loan.code} đã trả ngày ${formatDate(loan.return_date)}`] };
  }
  const now = today();
  loan.return_date = now;
  writeData('loans', loans);
  let message = `Đã trả phiếu ${loan.code}: ${loan.book} của ${loan.reader}`;
  if (now > loan.due_date) {
    message += ` (trễ ${daysBetween(loan.due_date, now)} ngày)`;
  }
  return { code: 0, lines: [message] };
}

function overdueCommand() {
  const loans = readData('loans');
  const now = today();
  const overdue = loans
    .filter(l => l.return_date === null && l.due_date < now)
    .sort((a, b) => a.due_date.localeCompare(b.due_date) || a.code.localeCompare(b.code));
  if (!overdue.length) return { code: 0, lines: ['Không có phiếu quá hạn'] };
  const lines = overdue.map(l =>
    `${l.code} | ${l.book} | ${l.reader} | hạn ${formatDate(l.due_date)} | trễ ${daysBetween(l.due_date, now)} ngày`);
  return { code: 0, lines };
}

// Bỏ dấu tiếng Việt, đ/Đ thành d, không phân biệt hoa thường, gộp khoảng trắng.
function normalizeSearch(s) {
  return String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function searchCommand(params) {
  const keyword = params.join(' ').trim();
  if (!keyword) return { code: 1, errors: ['Cách dùng: node src/app.js search <từ khóa>'] };
  const books = readData('books');
  const loans = readData('loans');
  const needle = normalizeSearch(keyword);
  const matches = books.filter(b =>
    normalizeSearch(b.name).includes(needle) || normalizeSearch(b.author).includes(needle));
  if (!matches.length) return { code: 0, lines: [`Không tìm thấy sách nào khớp "${keyword}"`] };
  const lines = matches.map(book => {
    const left = remainingCopies(book, loans);
    return `${book.code} | ${book.name} | ${book.author} | ${left > 0 ? `còn ${left}/${book.copies}` : 'hết'}`;
  });
  return { code: 0, lines };
}

// Chạy một lệnh. params: mảng chữ sau "node src/app.js", ví dụ ['borrow', 'S03', 'BD05'].
// Trả { code: mã thoát, lines: các dòng in ra màn hình (console.log), errors: các dòng báo lỗi (console.error) }.
function run(params) {
  if (params[0] === 'books') return booksCommand();
  if (params[0] === 'borrow') return borrowCommand(params.slice(1));
  if (params[0] === 'return') return returnCommand(params.slice(1));
  if (params[0] === 'overdue') return overdueCommand();
  if (params[0] === 'search') return searchCommand(params.slice(1));
  return { code: 1, errors: USAGE };
}

if (require.main === module) {
  const result = run(process.argv.slice(2));
  if (result.lines) console.log(result.lines.join('\n'));
  if (result.errors) console.error(result.errors.join('\n'));
  process.exitCode = result.code;
}

module.exports = { run, USAGE };
