const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./library.db');

// Make sure the books table exists
db.run(`CREATE TABLE IF NOT EXISTS books (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    author TEXT,
    image TEXT,
    available INTEGER DEFAULT 1
)`);

const books = [
    { title: "ELF REALM: THE LOW ROAD", author: "Daniel Kirk" },
    { title: "MIDNIGHT WHISPERS", author: "Virginia Andrews" },
    { title: "WAIT FOR THE DAWN", author: "Jess Foley" },
    { title: "ON THE TIP OF MY TONGUE", author: "David Gentle" },
    { title: "PROMISES IN DEATH", author: "Nora Roberts" },
    { title: "THE 3-2-1 DIET", author: "Rosemary Conley" },
    { title: "OFFICIAL SCRABBLE WORDS : CHAMBERS", author: "Francis Darryl" },
    { title: "Francis Darryl", author: "N/A" },
    { title: "THE SEVENTIES IN PICTURES", author: "Endeavour" },
    { title: "GARDEN PLANTS AND FLOWERS", author: "Ian Spence" },
    { title: "AIRS & GRACES", author: "Erica James" },
    { title: "BIRD SONG", author: "Sebastian Faulks" },
    { title: "LIVE THE DREAM", author: "Josephine Cox" },
    { title: "PATRIOT GAMES", author: "Tom Clancy" },
    { title: "BRUTE FORCE", author: "Andy McNab" },
    { title: "EVERY ONE A WINNER", author: "Jonathan Carswell, Emma Newrick" },
    { title: "THE ISLAND", author: "Victoria Hislop" },
    { title: "RUMPOLE AND THE PENGE BUNGALOW MURDERS", author: "John Mortimer" },
    { title: "WHO BRINGS FORTH THE WIND", author: "Lori Wick" },
    { title: "I CAN MAKE YOU THIN", author: "Paul McKenna" },
    { title: "THE HOUSE ON THE BEACH", author: "Linda Barrett" },
    { title: "MONSTERSBANE! AND THE WEIRD MIST", author: "Daniel SkyChild" },
    { title: "BEFORE I FORGET", author: "Melissa Hill" },
    { title: "TERROR KID", author: "Benjamin Zephaniah" },
    { title: "FIGHTING THEM ON THE BEACH : THE D-DAY LANDINGS", author: "Nigel Cawthorne" },
    { title: "IMPERIAL BOUNTY", author: "Willian C. Dietz" },
    { title: "THE BOOK OF DAVE A REVELATION OF THE RECENT PAST AND THE DISTANT FUTURE", author: "Will Self" },
    { title: "REFLECTIONS", author: "Gloria Coole" },
    { title: "ONE FOR MY BABY", author: "Tony Parsons" },
    { title: "ATONEMENT", author: "IAN McEwan" }
];

books.forEach(b => {
    db.run(`INSERT INTO books(title, author, image, available) VALUES (?, ?, ?, ?)`,
        [b.title, b.author, null, 1]);
});

db.close(() => {
    console.log('30 books have been added successfully!');
});
