
const express = require("express");
const path = require("path");
const Database = require("better-sqlite3");

const app = express();
const PORT = 3000;

// Database connection
const db = new Database("socialmedia.db");

// Create Users Table
db.prepare(`
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE,
        password TEXT
    )
`).run();

// Create Posts Table
db.prepare(`
    CREATE TABLE IF NOT EXISTS posts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT,
        content TEXT,
        likes INTEGER DEFAULT 0
    )
`).run();

app.use(express.json());
app.use(express.static(__dirname));

// Test API
app.get("/api", (req, res) => {
    res.json({
        message: "Social Media Backend is Working!"
    });
});

// Signup API
app.post("/api/signup", (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({
            message: "Enter username and password"
        });
    }

    try {
        db.prepare(
            "INSERT INTO users (username, password) VALUES (?, ?)"
        ).run(username, password);

        res.json({ message: "Signup Successful!" });
    } catch (error) {
        res.status(400).json({
            message: "Username already exists!"
        });
    }
});

// Login API
app.post("/api/login", (req, res) => {
    const { username, password } = req.body;

    const user = db.prepare(
        "SELECT * FROM users WHERE username = ? AND password = ?"
    ).get(username, password);

    if (user) {
        res.json({ message: "Login Successful!" });
    } else {
        res.status(401).json({
            message: "Invalid Username or Password!"
        });
    }
});

// Create Post API
app.post("/api/posts", (req, res) => {
    const { username, content } = req.body;

    if (!username || !content) {
        return res.status(400).json({
            message: "Username and post are required"
        });
    }

    const result = db.prepare(
        "INSERT INTO posts (username, content) VALUES (?, ?)"
    ).run(username, content);

    res.json({
        message: "Post created successfully!",
        id: result.lastInsertRowid
    });
});

// Get All Posts API
app.get("/api/posts", (req, res) => {
    const posts = db.prepare(
        "SELECT * FROM posts ORDER BY id DESC"
    ).all();

    res.json(posts);
});

// Like Post API
app.post("/api/posts/:id/like", (req, res) => {
    const result = db.prepare(
        "UPDATE posts SET likes = likes + 1 WHERE id = ?"
    ).run(req.params.id);

    if (result.changes === 0) {
        return res.status(404).json({
            message: "Post not found"
        });
    }

    res.json({ message: "Post liked successfully!" });
});

// Delete Post API
app.delete("/api/posts/:id", (req, res) => {
    const result = db.prepare(
        "DELETE FROM posts WHERE id = ?"
    ).run(req.params.id);

    if (result.changes === 0) {
        return res.status(404).json({
            message: "Post not found"
        });
    }

    res.json({ message: "Post deleted successfully!" });
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
