
require("dotenv").config();

const { Pool } = require("pg");

const db = new Pool({
    connectionString: process.env.DATABASE_URL
});

db.query("SELECT NOW()")
    .then(() => {
        console.log("Neon PostgreSQL Connected Successfully!");
    })
    .catch((err) => {
        console.error("Neon connection failed:", err.message);
    });

module.exports = db;
