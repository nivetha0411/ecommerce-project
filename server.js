const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const MongoStore = require('connect-mongo');

const Order = require('./models/orderModel'); 

const app = express();

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

/* ================= DATABASE ================= */
mongoose.connect('mongodb://127.0.0.1:27017/ecommerce')
.then(() => console.log('MongoDB Connected'))
.catch(err => console.log('DB Error:', err));

/* ================= SESSION ================= */
app.use(session({
    secret: 'ecommerce_secret_key',
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
        mongoUrl: 'mongodb://127.0.0.1:27017/ecommerce',
        collectionName: 'sessions'
    }),
    cookie: {
        maxAge: 1000 * 60 * 60,
        httpOnly: true
    }
}));

/* ================= MAKE LOGIN DATA AVAILABLE IN ALL EJS ================= */
app.use((req, res, next) => {
    res.locals.user = req.session.user || null;
    res.locals.admin = req.session.admin || null;
    next();
});

/* ================= STATIC + VIEW ================= */
app.use(express.static('public'));
app.set('view engine', 'ejs');

/* ================= HOME (FIXED) ================= */
app.get('/', (req, res) => {
    res.render('index'); 
});

/* ================= ROUTES ================= */
app.use('/user', require('./routes/user'));
app.use('/products', require('./routes/product'));
app.use('/cart', require('./routes/cart'));
app.use('/wishlist', require('./routes/wishlist'));
app.use('/order', require('./routes/order'));

/* ================= ADMIN LOGIN ================= */
app.get('/admin/login', (req, res) => {
    res.render('adminLogin');
});

app.post('/admin/login', (req, res) => {
    const { username, password } = req.body;
    if (username === 'admin' && password === 'admin123') {
        req.session.admin = true;
        return res.redirect('/order/admin'); 
    }
    return res.send('Invalid Admin Credentials');
});

app.get('/admin/logout', (req, res) => {
    req.session.destroy(() => {
        res.redirect('/admin/login');
    });
});

/* ================= ERROR HANDLER ================= */
app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).send("Internal Server Error");
});

/* ================= SERVER ================= */
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});