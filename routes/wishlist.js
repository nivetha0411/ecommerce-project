const express = require('express');
const router = express.Router();
const Product = require('../models/productModel');

function isUser(req, res, next) {
    if (req.session.user) next();
    else res.redirect('/user/login');
}

// ADD
router.post('/add/:id', isUser, async (req, res) => {
    const product = await Product.findById(req.params.id);

    if (!req.session.wishlist) req.session.wishlist = [];

    const exists = req.session.wishlist.find(p => p._id == product._id);
    if (!exists) req.session.wishlist.push(product);

    res.redirect('/wishlist');
});

// VIEW
router.get('/', isUser, (req, res) => {
    res.render('wishlist', { wishlist: req.session.wishlist || [] });
});

// REMOVE
router.post('/remove/:id', isUser, (req, res) => {
    req.session.wishlist = req.session.wishlist.filter(
        item => item._id != req.params.id
    );
    res.redirect('/wishlist');
});

module.exports = router;