const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise'); // promise-based
const bodyParser = require('body-parser');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// MySQL connection config (adjust if needed)
const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: 'MSI', // default XAMPP root password is empty
    database: 'crud_demo'
};

let pool;

(async function initializePool() {
    try {
        pool = await mysql.createPool({
            host: dbConfig.host,
            user: dbConfig.user,
            password: dbConfig.password,
            database: dbConfig.database,
            waitForConnections: true,
            connectionLimit: 10,
            queueLimit: 0
        });
        console.log('MySQL pool created');
    } catch (err) {
        console.error('Error creating MySQL pool', err);
    }
})();

// Helper: run a query
async function query(sql, params) {
    const [rows] = await pool.execute(sql, params);
    return rows;
}

// --- ROUTES ---

// GET all books
app.get('/books', async (req, res) => {
    try {
        const rows = await query('SELECT * FROM books ORDER BY id DESC');
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
});

// GET a single book
app.get('/books/:id', async (req, res) => {
    try {
        const id = req.params.id;
        const rows = await query('SELECT * FROM books WHERE id = ?', [id]);
        
        if (rows.length === 0) return res.status(404).json({ error: 'Not found' });
        res.json(rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
});

// CREATE a book
app.post('/books', async (req, res) => {
    try {
        const { title, author, price, published_year } = req.body;
        
        // Fixed broken line below
        const result = await query(
            'INSERT INTO books (title, author, price, published_year) VALUES (?, ?, ?, ?)',
            [title, author, price, published_year]
        );
        
        const inserted = await query('SELECT * FROM books WHERE id = ?', [result.insertId]);
        res.status(201).json(inserted[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
});

// UPDATE a book
app.put('/books/:id', async (req, res) => {
    try {
        const id = req.params.id;
        const { title, author, price, published_year } = req.body;
        
        // Fixed broken line below
        await query(
            'UPDATE books SET title = ?, author = ?, price = ?, published_year = ? WHERE id = ?',
            [title, author, price, published_year, id]
        );
        
        const rows = await query('SELECT * FROM books WHERE id = ?', [id]);
        
        // Fixed broken line below
        if (rows.length === 0) return res.status(404).json({ error: 'Not found' });
        res.json(rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
});

// DELETE a book
app.delete('/books/:id', async (req, res) => {
    try {
        const id = req.params.id;
        await query('DELETE FROM books WHERE id = ?', [id]);
        res.json({ message: 'Deleted' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});