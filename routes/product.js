const express = require('express');
const router = express.Router();
const Product = require('../models/productModel');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

/* ================= 📁 IMAGE UPLOAD SETUP ================= */
const uploadDir = 'public/uploads';
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

/* ================= 🛡️ ADMIN AUTH MIDDLEWARE ================= */
function isAdmin(req, res, next) {
    if (req.session && req.session.admin) return next();
    return res.redirect('/admin/login');
}

/* ================= 📦 VIEW ALL PRODUCTS ================= */
router.get('/', async (req, res) => {
    try {
        const products = await Product.find();
        res.render('products', { 
            products,
            admin: req.session.admin || null,
            user: req.session.user || null,
            searchQuery: null 
        });
    } catch (err) {
        res.status(500).send("Database load error");
    }
});

/* ================= 👁️ VIEW SINGLE PRODUCT (AI & Detail Logic) ================= */
router.get('/view/:id', async (req, res) => {
    try {
        const productId = req.params.id.trim();
        const product = await Product.findById(productId);
        
        if (!product) return res.status(404).send("Product not found");

        const formattedPrice = Number(product.price) || 0;

        // 🤖 AI Recommendation Logic
        const relatedProducts = await Product.find({ 
            category: product.category, 
            _id: { $ne: product._id } 
        }).limit(4);

        res.render('productDetail', { 
            product,
            formattedPrice, 
            relatedProducts, 
            user: req.session.user || null,
            admin: req.session.admin || null 
        });
    } catch (err) {
        res.status(500).send("Internal Server Error: Check Terminal");
    }
});

/* ================= 🛒 ADD TO CART  ================= */
router.post('/cart/add', async (req, res) => {
    try {
        const { productId } = req.body;
        console.log("Product Added to Bag. ID:", productId);
        
        res.redirect('/products'); 
    } catch (err) {
        res.status(500).send("Cart Error");
    }
});

/* ================= 📊 ADMIN DASHBOARD ================= */
router.get('/dashboard', isAdmin, async (req, res) => {
    try {
        const products = await Product.find();
        res.render('dashboard', { products, admin: req.session.admin });
    } catch (err) {
        res.status(500).send("Dashboard data error");
    }
});

/* ================= 🔍 SEARCH ================= */
router.get('/search', async (req, res) => {
    try {
        const query = req.query.q;
        const products = await Product.find({
            $or: [
                { category: { $regex: new RegExp("^" + query + "$", "i") } },
                { name: { $regex: query, $options: 'i' } }
            ]
        });
        res.render('products', { products, admin: req.session.admin || null, user: req.session.user || null, searchQuery: query });
    } catch (err) {
        res.status(500).send("Search error");
    }
});

/* ================= ➕ ADD / ✏️ EDIT / 🗑️ DELETE ================= */
router.get('/add', isAdmin, (req, res) => res.render('addProduct'));

router.post('/add', isAdmin, upload.single('image'), async (req, res) => {
    try {
        const { name, price, description, category, stock } = req.body;
        const imagePath = req.file ? "/uploads/" + req.file.filename : "/images/default.jpg";
        const product = new Product({ name, price: Number(price), description, image: imagePath, category, stock: Number(stock) });
        await product.save();
        res.redirect('/products/dashboard'); 
    } catch (err) { res.status(500).send("Add failed"); }
});

router.get('/edit/:id', isAdmin, async (req, res) => {
    const product = await Product.findById(req.params.id);
    res.render('editProduct', { product });
});

router.post('/edit/:id', isAdmin, upload.single('image'), async (req, res) => {
    try {
        const updateData = { ...req.body, price: Number(req.body.price), stock: Number(req.body.stock) };
        if (req.file) updateData.image = "/uploads/" + req.file.filename;
        await Product.findByIdAndUpdate(req.params.id, updateData);
        res.redirect('/products/dashboard');
    } catch (err) { res.status(500).send("Update failed"); }
});

router.post('/delete/:id', isAdmin, async (req, res) => {
    await Product.findByIdAndDelete(req.params.id);
    res.redirect('/products/dashboard');
});

module.exports = router;