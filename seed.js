const mongoose = require('mongoose');
const Product = require('./models/productModel'); 

mongoose.connect('mongodb://127.0.0.1:27017/ecommerce-boutique')
    .then(() => console.log("Connected to DB! Preparing 'The Modern Style' collection... ✨"))
    .catch(err => console.error("DB Connection Error: ", err));

const seedProducts = [
    {
        name: "Minimalist Silk Dress",
        price: 4999,
        image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=1000&auto=format&fit=crop",
        category: "Dresses",
        description: "Pure silk minimalist dress for elegant evenings. Breathable and luxurious.",
        stock: 15
    },
    {
        name: "Classic Beige Trench",
        price: 7500,
        image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=1000&auto=format&fit=crop",
        category: "Outerwear",
        description: "Timeless trench coat designed for the modern woman. Perfect for layering.",
        stock: 8
    },
    {
        name: "Pearl Accent Blouse",
        price: 2200,
        image: "https://images.unsplash.com/photo-1551163943-3f6a855d1153?q=80&w=1000&auto=format&fit=crop",
        category: "Tops",
        description: "Soft cotton blouse with delicate pearl button detailing. Office-ready chic.",
        stock: 20
    },
    {
        name: "High-Waist Tailored Trousers",
        price: 3200,
        image: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?q=80&w=1000&auto=format&fit=crop",
        category: "Bottoms",
        description: "Sharp tailored fit with high-quality fabric for a professional look.",
        stock: 12
    },
    {
        name: "Midnight Velvet Gown",
        price: 8900,
        image: "https://images.unsplash.com/photo-1566174053879-31528523f8ae?q=80&w=1000&auto=format&fit=crop",
        category: "Premium",
        description: "Luxurious velvet gown perfect for red-carpet moments and gala nights.",
        stock: 5
    },
    {
        name: "Designer Leather Tote",
        price: 5600,
        image: "https://images.unsplash.com/photo-1584917033904-491a84e2feed?q=80&w=1000&auto=format&fit=crop",
        category: "Bags",
        description: "Spacious Italian leather tote. Stylish enough for work, large enough for travel.",
        stock: 10
    },
    {
        name: "Gold Link Necklace",
        price: 1500,
        image: "https://images.unsplash.com/photo-1573408302355-4e0b7cb93587?q=80&w=1000&auto=format&fit=crop",
        category: "Accessories",
        description: "18k gold plated link chain. Minimalist aesthetic for everyday wear.",
        stock: 25
    },
    {
        name: "Pastel Knit Sweater",
        price: 2800,
        image: "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?q=80&w=1000&auto=format&fit=crop",
        category: "Winter",
        description: "Soft hand-knitted sweater in a calming pastel lavender hue.",
        stock: 18
    }
];

const seedDB = async () => {
    try {
        await Product.deleteMany({});
        await Product.insertMany(seedProducts);
        console.log("Database Seeded Successfully! 🎀 Everything matches your 'Modern Style' theme.");
    } catch (e) {
        console.error("Seeding Error: ", e);
    } finally {
        mongoose.connection.close();
    }
};

seedDB();