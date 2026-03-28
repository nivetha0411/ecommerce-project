const express = require('express');
const router = express.Router();
const Cart = require('../models/Cart'); 
const Product = require('../models/productModel');
const Order = require('../models/orderModel');

/* ================= 🛒 ADD TO CART ================= */
router.post('/add', async (req, res) => {
    try {
        if (!req.session.user) {
            req.session.pendingProduct = req.body.productId; 
            return res.redirect('/user/login');
        }
        
        const userId = req.session.user._id;
        const productId = req.body.productId;

        const product = await Product.findById(productId);
        if (!product || product.stock <= 0) return res.redirect('/products');

        let existing = await Cart.findOne({ userId, productId });
        
        if (existing) {
            existing.quantity += 1;
            await existing.save();
        } else {
            const cartItem = new Cart({ userId, productId, quantity: 1 });
            await cartItem.save();
        }
        res.redirect('/cart');
    } catch (err) { 
        console.error("Add Error:", err);
        res.redirect('/cart?error=AddFailed'); 
    }
});

/* ================= 👁️ VIEW CART ================= */
router.get('/', async (req, res) => {
    try {
        if (!req.session.user) return res.redirect('/user/login');
        
        const userId = req.session.user._id;
        
        // Populate productId to get name, price, etc.
        const cartItems = await Cart.find({ userId }).populate('productId');
        
        // Filter out any items where the product might have been deleted
        const validCartItems = cartItems.filter(item => item.productId !== null);
        
        res.render('cart', { 
            cartItems: validCartItems, 
            error: req.query.error || null 
        });
    } catch (err) { 
        console.error("Cart View Error:", err);
        res.status(500).send("Could not load cart: " + err.message); 
    }
});

/* ================= 💳 PROCEED TO CHECKOUT ================= */
router.post('/checkout', async (req, res) => {
    try {
        if (!req.session.user) return res.redirect('/user/login');
        
        const userSession = req.session.user;
        const userId = userSession._id;

        const cartItems = await Cart.find({ userId }).populate('productId');
        if (cartItems.length === 0) return res.redirect('/cart?error=EmptyBag');

        let total = 0;
        const orderItems = cartItems.map(item => {
            total += item.productId.price * item.quantity;
            return {
                productId: item.productId._id.toString(),
                name: item.productId.name,
                price: item.productId.price,
                quantity: item.quantity
            };
        });

        const newOrder = new Order({
            user: userSession.username, 
            items: orderItems,
            totalAmount: total,
            status: "Placed" 
        });

        await newOrder.save();
        await Cart.deleteMany({ userId });

        res.render('orderSuccess', { 
            orderId: newOrder._id, 
            user: userSession 
        });

    } catch (err) {
        console.error("Checkout Error Detail:", err);
        res.status(500).send("Checkout Failed: " + err.message);
    }
});

/* ================= 🗑️ REMOVE ITEM ================= */
router.post('/remove/:id', async (req, res) => {
    try {
        await Cart.findByIdAndDelete(req.params.id);
        res.redirect('/cart');
    } catch (err) { 
        res.redirect('/cart?error=RemoveFailed'); 
    }
});

module.exports = router;