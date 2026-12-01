
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const db = require("./db");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Home route
app.get("/", (req, res) => {
    res.send("Week 4 Student Management API is running!");
});

// Test route
app.get("/test", (req, res) => {
    res.send("TEST ROUTE WORKS!");
});

// Get all students
app.get("/students", async (req, res) => {
    try {
        const result = await db.query(
            "SELECT * FROM students ORDER BY id"
        );
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

// Get one student
app.get("/students/:id", async (req, res) => {
    try {
        const result = await db.query(
            "SELECT * FROM students WHERE id = $1",
            [req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Add a student
app.post("/students", async (req, res) => {
    const { name, email, age, course } = req.body;

    if (!name || !email) {
        return res.status(400).json({
            message: "Name and email are required"
        });
    }

    try {
        const result = await db.query(
            `INSERT INTO students (name, email, age, course)
             VALUES ($1, $2, $3, $4)
             RETURNING *`,
            [name, email, age || null, course || null]
        );

        res.status(201).json({
            message: "Student added successfully!",
            student: result.rows[0]
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Update a student
app.put("/students/:id", async (req, res) => {
    const { name, email, age, course } = req.body;

    if (!name || !email) {
        return res.status(400).json({
            message: "Name and email are required"
        });
    }

    try {
        const result = await db.query(
            `UPDATE students
             SET name = $1, email = $2, age = $3, course = $4
             WHERE id = $5
             RETURNING *`,
            [
                name,
                email,
                age || null,
                course || null,
                req.params.id
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.json({
            message: "Student updated successfully!",
            student: result.rows[0]
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Delete a student
app.delete("/students/:id", async (req, res) => {
    try {
        const result = await db.query(
            "DELETE FROM students WHERE id = $1 RETURNING *",
            [req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.json({
            message: "Student deleted successfully!"
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Create database table and start server
async function startServer() {
    try {
        await db.query(`
            CREATE TABLE IF NOT EXISTS students (
                id SERIAL PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                email VARCHAR(100) UNIQUE NOT NULL,
                age INTEGER,
                course VARCHAR(100)
            )
        `);

        console.log("Students table created successfully!");

        app.listen(PORT, () => {
            console.log(
                `Week 4 server running on port ${PORT}`
            );
        });
    } catch (err) {
        console.error("Database setup failed:", err.message);
        process.exit(1);
    }
}

startServer();
