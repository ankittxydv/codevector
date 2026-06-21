require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');

const categories = ['Electronics', 'Clothing', 'Food', 'Books', 'Sports'];

const namesByCategory = {
  Electronics: [
    'Samsung Galaxy S25', 'Apple MacBook Pro 16', 'Sony WH-1000XM6',
    'LG OLED TV 65', 'Dell XPS 15', 'HP Spectre x360',
    'Lenovo ThinkPad X1', 'Asus ROG Zephyrus', 'Google Pixel 9',
    'Microsoft Surface Pro 10', 'Bose QuietComfort Ultra', 'JBL Flip 7',
    'Canon EOS R6', 'Nikon Z8', 'DJI Air 4', 'Anker PowerBank 20000',
    'Logitech MX Master 4', 'Razer DeathAdder V4', 'Samsung T7 Shield 2TB',
    'Apple Watch Ultra 3'
  ],
  Clothing: [
    'Nike Air Max 2025', 'Adidas Ultraboost 26', "Levi's 501 Original Jeans",
    "H&M Cotton Relaxed T-Shirt", 'Zara Wool Blend Blazer', 'Uniqlo Heattech Top',
    'North Face Down Parka', 'Patagonia Better Sweater', 'Columbia Newton Ridge Boots',
    'Under Armour HeatGear Leggings', 'Puma Essentials Hoodie', 'Tommy Hilfiger Crew Neck',
    'Ralph Lauren Chino Pants', 'Gap Logo Sweatshirt', 'Banana Republic Suit Jacket',
    'New Balance 990v7', 'Timberland 6-Inch Boot', 'Carhartt Acrylic Watch Hat',
    'Supreme Motion Logo Tee', 'Dickies Original Work Pants'
  ],
  Food: [
    'Organic Quinoa 1kg', 'Dark Chocolate 85% Cocoa', 'Extra Virgin Olive Oil 750ml',
    'Crunchy Almond Butter 500g', 'Matcha Green Tea Powder', 'Aged Cheddar 200g',
    'Smoked Atlantic Salmon 150g', 'Truffle Honey 250g', 'Artisan Sourdough Loaf',
    'Ginger Kombucha 500ml', 'Wagyu Striploin 300g', 'Fresh Atlantic Salmon Fillet',
    'Organic Hass Avocado', 'Free Range Eggs Dozen', 'Plain Greek Yogurt 500g',
    'Pure Maple Syrup Grade A', 'Basmati Rice 5kg', 'Artisan Fusilli Pasta 500g',
    'Cold Brew Coffee Concentrate', 'Young Coconut Water 1L'
  ],
  Books: [
    'Atomic Habits', 'The Midnight Library', "Harry Potter and the Sorcerer's Stone",
    "The Hitchhiker's Guide to the Galaxy", 'Deep Work', 'The Pragmatic Programmer',
    'Designing Data-Intensive Applications', 'Clean Code', 'The Great Gatsby',
    'To Kill a Mockingbird', '1984', 'Brave New World', 'Dune', 'The Alchemist',
    'Sapiens', 'Thinking Fast and Slow', 'The Lean Startup', 'Hooked',
    'Zero to One', 'The Psychology of Money'
  ],
  Sports: [
    'Wilson Evolution Official Basketball', 'Nike Strike Premier Football',
    'Yonex Nanoray Badminton Racket', 'Head Radical Pro Tennis Racket',
    'Callaway Big Bertha Golf Set', 'Spalding The Beast Portable Hoop',
    'Adidas Training Mat 6ft', 'Peloton Bike Plus', 'Bowflex SelectTech 552 Dumbbells',
    'Garmin Forerunner 265', 'Fitbit Charge 6', 'NordicTrack Commercial 2450 Treadmill',
    'Rogue Ohio Barbell', 'TRX Pro Suspension Trainer', 'Hydro Flask 32oz',
    'Speedo Vanquisher 2.0 Goggles', 'Wilson A950 Baseball Glove',
    'Bauer Vapor Hockey Skates', 'Shimano RC7 Cycling Shoes', 'Theragun Pro 5th Gen'
  ]
};

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomDate() {
  const now = Date.now();
  const yearAgo = now - 365 * 24 * 60 * 60 * 1000;
  return new Date(yearAgo + Math.random() * (now - yearAgo));
}

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');

  await Product.deleteMany({});
  console.log('Cleared existing products');

  const batchSize = 1000;
  const total = 200000;

  for (let i = 0; i < total; i += batchSize) {
    const batch = [];
    for (let j = 0; j < batchSize; j++) {
      const category = pick(categories);
      const name = pick(namesByCategory[category]);
      const createdAt = randomDate();
      batch.push({ name, category, createdAt, updatedAt: createdAt });
    }
    await Product.insertMany(batch);
    console.log(`Inserted ${Math.min(i + batchSize, total)} / ${total}`);
  }

  console.log('Seeding complete');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
