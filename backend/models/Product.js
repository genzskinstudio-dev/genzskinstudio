import mongoose from 'mongoose';
const reviewSchema = new mongoose.Schema({
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },   // logged-in user
  name: { type: String, default: 'Guest' },                     // guest name
  email: { type: String },                                       // guest email (optional)
  createdAt: { type: Date, default: Date.now },
});
const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  price: {
    type: Number,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  image: {
    type: String,
    default: '',
  },
  images: {
    type: [String],
    default: [],
    validate: {
      validator: function(v) {
        return !v || v.length === 0 || v.length >= 6;
      },
      message: 'Minimum 6 images required'
    }
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: true,
  },
  featured: {
    type: Boolean,
    default: false,
  },
  newArrival: {
    type: Boolean,
    default: false,
  },
  stock: {
    type: Number,
    default: 10,
  },
  // ----- NEW FIELDS -----
  whyYoullLoveIt: {
    type: String,
    default: '',
  },
  perfectFor: {
    type: String,
    default: '',
  },
  ingredients: {
    type: String,
    default: '',
  },
  howToUse: {
    type: String,
    default: '',
  },
  // ----------------------
  createdAt: {
    type: Date,
    default: Date.now,
  },

   // ----- REVIEW FIELDS -----
  reviews: [reviewSchema],
  avgRating: { type: Number, default: 0 },
  reviewsCount: { type: Number, default: 0 },
  
  createdAt: { type: Date, default: Date.now },
});


const Product = mongoose.model('Product', productSchema);
export default Product;
