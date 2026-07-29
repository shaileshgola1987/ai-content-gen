const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');

const signToken = (user) =>
    jwt.sign({ sub: user.id, email: user.email }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    });

exports.signup = async (req, res) => {
    const email = (req.body.email || '').trim().toLowerCase();
    const password = req.body.password || '';

    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required.' });
    }
    if (password.length < 8) {
        return res.status(400).json({ error: 'Password must be at least 8 characters.' });
    }

    try {
        const [existing] = await db.execute('SELECT id FROM users WHERE email = ?', [email]);
        if (existing.length > 0) {
            return res.status(409).json({ error: 'An account with this email already exists.' });
        }

        const passwordHash = await bcrypt.hash(password, 10);
        const [result] = await db.execute(
            'INSERT INTO users (email, password_hash) VALUES (?, ?)',
            [email, passwordHash]
        );

        const user = { id: result.insertId, email };
        res.status(201).json({ token: signToken(user), user });
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ error: 'An account with this email already exists.' });
        }
        res.status(500).json({ error: `Could not create account. ${err.stack}` });
    }
};

exports.login = async (req, res) => {
    const email = (req.body.email || '').trim().toLowerCase();
    const password = req.body.password || '';

    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required.' });
    }

    try {
        const [rows] = await db.execute(
            'SELECT id, email, password_hash FROM users WHERE email = ?',
            [email]
        );
        const row = rows[0];

        if (!row || !(await bcrypt.compare(password, row.password_hash))) {
            return res.status(401).json({ error: 'Invalid email or password.' });
        }

        const user = { id: row.id, email: row.email };
        res.json({ token: signToken(user), user });
    } catch (err) {
        res.status(500).json({ error: 'Could not log in.' });
    }
};
