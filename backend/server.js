
const express = require("express");
const cors = require("cors");
const db = require("./db");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.send("Week 4 Student Management API is running!");
});

app.get("/test", (req, res) => {
    res.send("TEST ROUTE WORKS!");
});

app.get("/students", (req, res) => {
    console.log("GET /students request received");

    db.query("SELECT * FROM students", (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: err.message });
        }

        console.log("Students fetched:", results.length);
        res.json(results);
    });
});

app.get("/students/:id", (req, res) => {
    db.query(
        "SELECT * FROM students WHERE id = ?",
        [req.params.id],
        (err, results) => {
            if (err) return res.status(500).json({ error: err.message });
            if (results.length === 0) {
                return res.status(404).json({ message: "Student not found" });
            }
            res.json(results[0]);
        }
    );
});

app.post("/students", (req, res) => {
    const { name, email, age, course } = req.body;

    if (!name || !email) {
        return res.status(400).json({
            message: "Name and email are required"
        });
    }

    const sql = "INSERT INTO students (name, email, age, course) VALUES (?, ?, ?, ?)";

    db.query(sql, [name, email, age || null, course || null], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });

        res.status(201).json({
            message: "Student added successfully!",
            id: result.insertId
        });
    });
});

app.put("/students/:id", (req, res) => {
    const { name, email, age, course } = req.body;

    const sql = "UPDATE students SET name=?, email=?, age=?, course=? WHERE id=?";

    db.query(sql, [name, email, age || null, course || null, req.params.id],
        (err, result) => {
            if (err) return res.status(500).json({ error: err.message });
            if (result.affectedRows === 0) {
                return res.status(404).json({ message: "Student not found" });
            }
            res.json({ message: "Student updated successfully!" });
        }
    );
});

app.delete("/students/:id", (req, res) => {
    db.query("DELETE FROM students WHERE id=?", [req.params.id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Student not found" });
        }
        res.json({ message: "Student deleted successfully!" });
    });
});

app.listen(PORT, () => {
    console.log(`Week 4 server running on http://localhost:${PORT}`);
});
