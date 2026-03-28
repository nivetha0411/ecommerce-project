const express = require('express');
const router = express.Router();
const Order = require('../models/orderModel'); 
const Cart = require('../models/Cart');
const Product = require('../models/productModel');

// 🛒 PLACE ORDER (User)
router.post('/place', async (req, res) => {
    try {
        if (!req.session.user) return res.redirect('/user/login');

        const { address } = req.body;
        const cartItems = await Cart.find({ userId: req.session.user._id }).populate('productId');
        const validCartItems = cartItems.filter(item => item.productId !== null);

        if (validCartItems.length === 0) return res.send("Cart is empty.");

        let totalAmount = 0;
        const orderItems = validCartItems.map(item => {
            totalAmount += item.productId.price * item.quantity;
            return {
                productId: item.productId._id, 
                name: item.productId.name,      
                price: item.productId.price,
                quantity: item.quantity
            };
        });

        const newOrder = new Order({
            user: req.session.user.username, 
            items: orderItems,
            totalAmount: totalAmount,
            address: address
        });

        await newOrder.save();
        
        await Cart.deleteMany({ userId: req.session.user._id });

        res.render('orderSuccess', { 
            user: req.session.user, 
            orderId: newOrder._id 
        });

    } catch (err) {
        console.error(err);
        res.status(500).send("Order failed: " + err.message);
    }
});

// 📋 ADMIN VIEW
router.get(['/admin', '/admin/manage'], async (req, res) => {
    try {
        if (!req.session.admin) return res.redirect('/admin/login');

        const orders = await Order.find().sort({ createdAt: -1 });
        res.render('adminOrders', { orders, admin: true });
    } catch (err) {
        res.status(500).send("Error loading orders");
    }
});

// ⚡ STATUS UPDATE
router.post('/admin/status/:id', async (req, res) => {
    try {
        const { status } = req.body;
        await Order.findByIdAndUpdate(req.params.id, { status });
        res.redirect('/order/admin');
    } catch (err) {
        res.status(500).send("Update failed");
    }
});

module.exports = router;