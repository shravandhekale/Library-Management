// Browser version of book.java, books.java, student.java and students.java
let data = { books: [], students: [] };
try { data = JSON.parse(localStorage.getItem('gfg-library')) || data; } catch (e) {}
let filter = () => true;

const $ = id => document.getElementById(id);
const same = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();
const findBook = sno => data.books.find(b => b.sno === Number(sno));
const findStudent = reg => data.students.find(s => same(s.reg, reg));

function say(text, bad) { $('msg').textContent = text; $('msg').className = bad ? 'bad' : ''; }

function row(body, cells) {
  const tr = body.insertRow();
  cells.forEach(c => tr.insertCell().textContent = c);
}
function emptyRow(body, text, span) {
  row(body, [text]);
  body.rows[0].cells[0].colSpan = span;
}

function render() {
  const books = $('books'), students = $('students'), shelf = $('shelf');
  books.textContent = students.textContent = shelf.textContent = '';
  const list = data.books.filter(filter);
  list.forEach(b => row(books, [b.sno, b.name, b.author, b.available, b.total]));
  if (!list.length) emptyRow(books, data.books.length ? 'No matching books.' : 'No books yet. Add your first book below.', 5);
  data.books.forEach(b => {
    const s = document.createElement('div');
    s.className = 'spine' + (b.available ? '' : ' out');
    s.textContent = b.name;
    s.title = `${b.name}: ${b.available} of ${b.total} available`;
    shelf.append(s);
  });
  data.students.forEach(s => row(students, [s.name, s.reg,
    s.borrowed.map(n => `${findBook(n).name} (#${n})`).join(', ') || 'None']));
  if (!data.students.length) emptyRow(students, 'No students registered yet.', 3);
}

// Each action returns [message, isError]
const actions = {
  add(f) {
    if (data.books.some(b => same(b.name, f.name))) return ['A book with this name already exists.', true];
    if (findBook(f.sno)) return ['A book with this serial number already exists.', true];
    if (data.books.length >= 50) return ['No space to add more books.', true];
    data.books.push({ sno: +f.sno, name: f.name.trim(), author: f.author.trim(), total: +f.qty, available: +f.qty });
    return [`Added ${f.name}.`];
  },
  upgrade(f) {
    const b = findBook(f.sno);
    if (!b) return ['No book has that serial number.', true];
    b.total += +f.qty; b.available += +f.qty;
    return [`Added ${f.qty} copies of ${b.name}.`];
  },
  register(f) {
    if (findStudent(f.reg)) return ['This registration number is already registered.', true];
    if (data.students.length >= 50) return ['No space to register more students.', true];
    data.students.push({ name: f.name.trim(), reg: f.reg.trim(), borrowed: [] });
    return [`Registered ${f.name}.`];
  },
  checkout(f) {
    const s = findStudent(f.reg), b = findBook(f.sno);
    if (!s) return ['Student is not registered. Register first.', true];
    if (!b) return ['No book has that serial number.', true];
    if (!b.available) return ['No copies of this book are available.', true];
    if (s.borrowed.length >= 3) return ['A student cannot borrow more than 3 books.', true];
    b.available--; s.borrowed.push(b.sno);
    return [`Checked out ${b.name} to ${s.name}.`];
  },
  checkin(f) {
    const s = findStudent(f.reg);
    if (!s) return ['Student is not registered.', true];
    const i = s.borrowed.indexOf(+f.sno);
    if (i < 0) return ['This student has not borrowed that book.', true];
    s.borrowed.splice(i, 1);
    const b = findBook(f.sno); b.available++;
    return [`Checked in ${b.name}.`];
  }
};

Object.keys(actions).forEach(id => $(id).addEventListener('submit', e => {
  e.preventDefault();
  const [text, bad] = actions[id](Object.fromEntries(new FormData(e.target)));
  if (!bad) {
    e.target.reset(); filter = () => true;
    try { localStorage.setItem('gfg-library', JSON.stringify(data)); } catch (err) {}
  }
  say(text, bad); render();
}));

$('search').addEventListener('submit', e => {
  e.preventDefault();
  const { by, q } = Object.fromEntries(new FormData(e.target));
  filter = !q.trim() ? () => true : by === 'sno' ? b => b.sno === Number(q) : b => same(b.author, q);
  say(''); render();
});
$('search').addEventListener('reset', () => { filter = () => true; render(); });
render();
