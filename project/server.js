require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const Product = require('./models/Product');

const app = express();
const PORT = process.env.PORT || 3000;

mongoose.connect(process.env.MONGODB_URI);
mongoose.connection.on('error', (err) => console.error('MongoDB error:', err));
mongoose.connection.once('open', () => console.log('Connected to MongoDB'));

app.get('/products', async (req, res) => {
  try {
    const { category, cursor, limit: rawLimit } = req.query;
    const limit = Math.min(parseInt(rawLimit) || 20, 100);

    const filter = {};
    if (category) {
      filter.category = category;
    }

    if (cursor) {
      try {
        const decoded = JSON.parse(
          Buffer.from(cursor, 'base64').toString('utf-8')
        );
        filter.$or = [
          { createdAt: { $lt: new Date(decoded.createdAt) } },
          {
            createdAt: new Date(decoded.createdAt),
            _id: { $lt: decoded._id }
          }
        ];
      } catch (_) {
        // ignore invalid cursor, return page 1
      }
    }

    const sort = { createdAt: -1, _id: -1 };

    const products = await Product.find(filter)
      .sort(sort)
      .limit(limit + 1)
      .lean();

    const hasMore = products.length > limit;
    if (hasMore) {
      products.pop();
    }

    let nextCursor = '';
    if (hasMore) {
      const last = products[products.length - 1];
      nextCursor = Buffer.from(
        JSON.stringify({
          createdAt: last.createdAt,
          _id: last._id
        })
      ).toString('base64');
    }

    res.json({ products, nextCursor });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
