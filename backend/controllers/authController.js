const db = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// REGISTER
const register = async (req, res) => {
    const { name, email, password } = req.body;

    try {
        const hashedPassword = await bcrypt.hash(password, 10);

        const sql = `
            INSERT INTO users (name, email, password)
            VALUES (?, ?, ?)
        `;

        db.query(
            sql,
            [name, email, hashedPassword],
            (err, result) => {
                if (err) {
                    console.log(err);
                    return res.status(500).json({
                        message: "Registration failed"
                    });
                }

                res.status(201).json({
                    message: "User registered successfully"
                });
            }
        );
    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: "Server error"
        });
    }
};


// LOGIN

const login = (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            message: "Email and password are required"
        });
    }

    const sql = "SELECT * FROM users WHERE email = ?";

    db.query(sql, [email], async (err, results) => {

        // Database error
        if (err) {
            console.error("LOGIN DATABASE ERROR:", err.code, err.message);

            return res.status(500).json({
                message: "Database error"
            });
        }

        try {
            // User not found
            if (!results || results.length === 0) {
                return res.status(401).json({
                    message: "Invalid email or password"
                });
            }

            const user = results[0];

            // Compare password
            const isMatch = await bcrypt.compare(
                password,
                user.password
            );

            if (!isMatch) {
                return res.status(401).json({
                    message: "Invalid email or password"
                });
            }

            // Check JWT secret
            if (!process.env.JWT_SECRET) {
                console.error("JWT_SECRET is missing");

                return res.status(500).json({
                    message: "Server configuration error"
                });
            }

            // Generate JWT
            const token = jwt.sign(
                {
                    id: user.id,
                    email: user.email
                },
                process.env.JWT_SECRET,
                {
                    expiresIn: "1d"
                }
            );

            return res.status(200).json({
                message: "Login successful",
                token,
                user: {
                    id: user.id,
                    email: user.email
                }
            });

        } catch (error) {
            console.error("LOGIN ERROR:", error.message);

            return res.status(500).json({
                message: "Login failed"
            });
        }
    });
};


// GET PROFILE
const getProfile = (req, res) => {

    res.status(200).json({
        message: "Protected profile accessed",
        user: req.user
    });

};

module.exports = {
    register,
    login,
    getProfile
};