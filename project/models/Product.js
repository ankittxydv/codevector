const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: String,
    category: String
  },
  { timestamps: true }
);

productSchema.index({ createdAt: -1, _id: -1 });
productSchema.index({ category: 1, createdAt: -1, _id: -1 });

module.exports = mongoose.model('Product', productSchema);
