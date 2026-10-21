
const mysql = require("mysql2");
const fs = require("fs");
const path = require("path");

const caPath = path.resolve(__dirname, "../certs/ca.pem");

const db = mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 23773),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    ssl: {
        ca: fs.readFileSync(caPath),
        rejectUnauthorized: true
    }
});

db.connect((err) => {
    if (err) {
        console.error("Database connection failed:", err.message);
    } else {
        console.log("Aiven Cloud MySQL connected successfully");
    }
});

module.exports = db;
