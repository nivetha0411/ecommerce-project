const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const User = require('../models/User');

/* ================= 📝 REGISTER PAGE ================= */
router.get('/register', (req, res) => {
    res.render('register', { error: null });
});

/* ================= 🚀 HANDLE REGISTER ================= */
router.post('/register', async (req, res) => {
    try {
        const { username, email, password } = req.body;

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.render('register', { error: "User already exists with this email!" });
        }

        // 2. Hash Password
        const hashedPassword = await bcrypt.hash(password, 10);

        // 3. Create & Save User
        const newUser = new User({
            username,
            email,
            password: hashedPassword
        });

        await newUser.save();

        // 4. Redirect to Login with Success Message
        return res.render('login', { 
            success: "Registration successful! Please sign in to continue.", 
            error: null 
        });

    } catch (err) {
        console.error("Register Error:", err);
        res.render('register', { error: "An error occurred during registration. Please try again." });
    }
});

/* ================= 🔑 LOGIN PAGE ================= */
router.get('/login', (req, res) => {
    res.render('login', { error: null, success: null });
});

/* ================= 🔓 LOGIN LOGIC ================= */
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // 1. Find User
        const user = await User.findOne({ email });
        if (!user) {
            return res.render('login', { error: "User not found. Please check your email.", success: null });
        }

        // 2. Compare Password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.render('login', { error: "Incorrect password. Please try again.", success: null });
        }

        // 3. Store User in Session
        req.session.user = user;

        /* --- 🛒 Redirect to Pending Product (if any) --- */
        if (req.session.pendingProduct) {
            const productId = req.session.pendingProduct;
            delete req.session.pendingProduct;
            return res.redirect('/products/view/' + productId);
        }

        // 4. Default Redirect to Products Page
        const redirectUrl = req.session.redirectTo || '/products';
        delete req.session.redirectTo;
        return res.redirect(redirectUrl);

    } catch (err) {
        console.error("Login Error:", err);
        res.render('login', { error: "Internal Server Error. Please try again later.", success: null });
    }
});

/* ================= 🚪 LOGOUT ================= */
router.get('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.redirect('/products');
        }
        res.clearCookie('connect.sid'); // Clears session cookie
        res.redirect('/user/login');
    });
});

module.exports = router;