const express = require('express');
const session = require('express-session');
const sqlite3 = require('sqlite3').verbose();
const multer = require('multer');
const path = require('path');
const app = express();

app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));
app.set('view engine', 'ejs');

app.use(session({
    secret: 'librarysecret',
    resave: false,
    saveUninitialized: true
}));

// --- Database ---
const db = new sqlite3.Database('./library.db');

db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE,
        password TEXT,
        role TEXT
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS books (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT,
        author TEXT,
        image TEXT,
        available INTEGER DEFAULT 1
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS borrow_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        book_id INTEGER,
        borrowed_at TEXT,
        FOREIGN KEY(user_id) REFERENCES users(id),
        FOREIGN KEY(book_id) REFERENCES books(id)
    )`);
});

// --- Multer for images ---
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, './public/images/'),
    filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

// --- Routes ---

// Home (redirect to login)
app.get('/', (req, res) => res.redirect('/login'));

// Register
app.get('/register', (req, res) => res.render('register'));
app.post('/register', (req, res) => {
    const { username, password, role } = req.body;
    db.run(`INSERT INTO users(username, password, role) VALUES(?,?,?)`,
        [username, password, role],
        function (err) {
            if (err) return res.send("Username already exists");
            res.redirect('/login');
        });
});

// Login
app.get('/login', (req, res) => res.render('login'));
app.post('/login', (req, res) => {
    const { username, password } = req.body;
    db.get(`SELECT * FROM users WHERE username=? AND password=?`, [username, password], (err, user) => {
        if (!user) return res.send('Invalid credentials');
        req.session.user = user;
        res.redirect('/dashboard');
    });
});

// Logout
app.get('/logout', (req, res) => {
    req.session.destroy();
    res.redirect('/login');
});

// Dashboard
app.get('/dashboard', (req, res) => {
    if (!req.session.user) return res.redirect('/login');
    db.all(`SELECT * FROM books`, [], (err, books) => {
        res.render('dashboard', { user: req.session.user, books });
    });
});

// Add book (librarian only)
app.post('/add-book', upload.single('image'), (req, res) => {
    if (req.session.user.role !== 'librarian') return res.send('Unauthorized');
    const { title, author } = req.body;
    const image = req.file ? req.file.filename : null;
    db.run(`INSERT INTO books(title, author, image) VALUES(?,?,?)`, [title, author, image], function (err) {
        res.redirect('/dashboard');
    });
});

// Users page
app.get('/users', (req, res) => {
    if (!req.session.user || req.session.user.role !== 'librarian') return res.send('Unauthorized');
    db.all(`SELECT * FROM users`, [], (err, users) => {
        res.render('users', { user: req.session.user, users });
    });
});

// Borrow logs page
app.get('/logs', (req, res) => {
    if (!req.session.user || req.session.user.role !== 'librarian') return res.send('Unauthorized');
    db.all(`SELECT borrow_logs.id, users.username, books.title, borrow_logs.borrowed_at
            FROM borrow_logs
            JOIN users ON borrow_logs.user_id = users.id
            JOIN books ON borrow_logs.book_id = books.id`, [], (err, logs) => {
        res.render('logs', { user: req.session.user, logs });
    });
});

// Borrow book (students & teachers)
app.post('/borrow-book', (req, res) => {
    if (!req.session.user) return res.send('Unauthorized');
    const book_id = req.body.book_id;
    db.get(`SELECT available FROM books WHERE id=?`, [book_id], (err, book) => {
        if (book && book.available) {
            db.run(`UPDATE books SET available=0 WHERE id=?`, [book_id]);
            db.run(`INSERT INTO borrow_logs(user_id, book_id, borrowed_at) VALUES(?,?,?)`,
                [req.session.user.id, book_id, new Date().toISOString()]);
        }
        res.redirect('/dashboard');
    });
});

app.listen(3000, () => console.log('Server running on port 3000'));
