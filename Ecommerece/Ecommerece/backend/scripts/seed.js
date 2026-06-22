const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Product = require('../models/Product');
const Cart = require('../models/Cart');
const Order = require('../models/Order');
const connectDB = require('../config/db');

// Load environment variables
dotenv.config();

const mockProducts = [
  {
    title: 'MacBook Pro M3 (14-inch)',
    description: 'Next-level performance with Apple M3 chip, 8-core CPU, 10-core GPU, 8GB unified memory, and 512GB SSD storage. Liquid Retina XDR display.',
    price: 169900,
    image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&q=80&w=600',
    category: 'Electronics',
    stock: 15,
    rating: 5,
    featured: true,
  },
  {
    title: 'Sony WH-1000XM5 Wireless Headphones',
    description: 'Industry-leading noise canceling wireless headphones with Auto NC Optimizer, crystal clear hands-free calling, and 30-hour battery life.',
    price: 29999,
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=600',
    category: 'Electronics',
    stock: 25,
    rating: 5,
    featured: true,
  },
  {
    title: 'iPhone 15 Pro Max (256GB)',
    description: 'Titanium design with 6.7-inch Super Retina XDR display, A17 Pro chip, Action button, and advanced 48MP main camera system with 5x Telephoto.',
    price: 134900,
    image: 'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?auto=format&fit=crop&q=80&w=600',
    category: 'Electronics',
    stock: 8,
    rating: 5,
    featured: true,
  },
  {
    title: 'Custom mechanical Keyboard (RGB)',
    description: 'Hot-swappable tactile switches, double-shot PBT keycaps, sleek solid aluminum frame, and customization software for key mapping and RGB macros.',
    price: 8499,
    image: 'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&q=80&w=600',
    category: 'Electronics',
    stock: 30,
    rating: 4,
    featured: false,
  },
  {
    title: 'Premium Leather Biker Jacket',
    description: 'Handcrafted from full-grain genuine lambskin leather. Features heavy-duty metal zippers, quilted lining, and an adjustable waist belt for a timeless fit.',
    price: 4999,
    image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&q=80&w=600',
    category: 'Fashion',
    stock: 12,
    rating: 4,
    featured: true,
  },
  {
    title: 'Minimalist Chronograph Watch',
    description: 'Elegant stainless steel design with a matte black dial, scratch-resistant sapphire crystal glass, and a premium Italian genuine leather strap.',
    price: 12999,
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=600',
    category: 'Fashion',
    stock: 20,
    rating: 5,
    featured: true,
  },
  {
    title: 'Ergonomic Office Task Chair',
    description: 'High-back mesh design with adjustable lumbar support, 3D armrests, tilt tension adjustment, and robust silent rolling caster wheels.',
    price: 18999,
    image: 'https://images.unsplash.com/photo-1580481072645-022f9a6dbf27?auto=format&fit=crop&q=80&w=600',
    category: 'Home & Kitchen',
    stock: 10,
    rating: 4,
    featured: false,
  },
  {
    title: 'Automatic Espresso Machine',
    description: 'Integrated conical burr grinder with 15 grind settings. Touch screen interface to customize your espresso, latte, and cappuccino brew.',
    price: 45999,
    image: 'https://images.unsplash.com/photo-1517256064527-09c53b2d0bc6?auto=format&fit=crop&q=80&w=600',
    category: 'Home & Kitchen',
    stock: 5,
    rating: 5,
    featured: true,
  },
  {
    title: 'Waterproof Smart Fitness Band',
    description: 'Continuous heart rate tracker, oxygen level monitor, sleep scoring, and 24 sport modes with up to 14 days of battery life on a single charge.',
    price: 3499,
    image: 'https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?auto=format&fit=crop&q=80&w=600',
    category: 'Fitness & Sports',
    stock: 50,
    rating: 4,
    featured: false,
  },
  {
    title: 'Adjustable Dumbbell Set (40kg)',
    description: 'All-in-one steel dumbbell pair that replaces 15 separate weight plates. Easy dial turning mechanism selects weights from 2.5kg to 20kg per dumbbell.',
    price: 14999,
    image: 'https://images.unsplash.com/photo-1638536532686-d610adfc8e5c?auto=format&fit=crop&q=80&w=600',
    category: 'Fitness & Sports',
    stock: 15,
    rating: 5,
    featured: false,
  },
  {
    title: 'UltraWide Curved Gaming Monitor',
    description: '34-inch WQHD 1500R curved screen with 165Hz refresh rate, 1ms response time, HDR400, and AMD FreeSync Premium. Out of stock test item.',
    price: 34999,
    image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&q=80&w=600',
    category: 'Electronics',
    stock: 0,
    rating: 4,
    featured: false,
  }
];

const seedData = async () => {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/shopsphere');
    console.log('Connected to MongoDB for seeding...');

    // Clear old data
    await User.deleteMany();
    await Product.deleteMany();
    await Cart.deleteMany();
    await Order.deleteMany();
    console.log('Cleared existing collections...');

    // Seed mock products
    const seededProducts = await Product.insertMany(mockProducts);
    console.log(`Successfully seeded ${seededProducts.length} products!`);

    // Seed users
    const salt = await bcrypt.genSalt(10);
    const hashedAdminPassword = await bcrypt.hash('admin123', salt);
    const hashedUserPassword = await bcrypt.hash('user123', salt);

    const adminUser = await User.create({
      name: 'Admin User',
      email: 'admin@shopsphere.com',
      password: 'admin123', // Model hook will hash it on save, but pre-hashing is fine. Since User model has pre-save hook, we pass plain text!
      role: 'admin',
    });

    const standardUser = await User.create({
      name: 'John Doe',
      email: 'user@shopsphere.com',
      password: 'user123',
      role: 'user',
    });

    console.log('Successfully seeded Users:');
    console.log(`- Admin User: email: admin@shopsphere.com, password: admin123`);
    console.log(`- Normal User: email: user@shopsphere.com, password: user123`);

    console.log('Seeding complete! Closing DB connection...');
    mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error(`Seeding error: ${error.message}`);
    process.exit(1);
  }
};

seedData();
