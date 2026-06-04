import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import connectDB from './config/db.js';

import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import userRoutes from './routes/userRoutes.js';
import wishlistRoutes from './routes/wishlistRoutes.js';
import contactRoutes from './routes/contactRoutes.js';
import heroRoutes from './routes/heroRoutes.js';
import newsletterRoutes from './routes/newsletterRoutes.js';
import retentionRoutes from './routes/retentionRoutes.js';
import faqRoutes from './routes/faqRoutes.js';
import returnPolicyRoutes from './routes/returnPolicyRoutes.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

connectDB();

const app = express();


// ✅ CORS FIX (FINAL)
const allowedOrigins = [
  "https://genzskinstudio-dmcd.vercel.app",
  "http://localhost:5173",
];

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  })
);

// ✅ VERY IMPORTANT (preflight fix)
app.options("*", cors());

app.use(express.json());


// ✅ ROOT CHECK
app.get("/", (req, res) => {
  res.send("API is running ✅");
});


// Static
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));


// Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/users', userRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/hero', heroRoutes);
app.use('/api/newsletter', newsletterRoutes);
app.use('/api/retention', retentionRoutes);
app.use('/api/faqs', faqRoutes);
app.use('/api/return-policies', returnPolicyRoutes);


// ❌ seedAdmin REMOVE (already correct)
 // seedAdmin();


// Local only
const PORT = process.env.PORT || 5000;

if (process.env.NODE_ENV !== "production") {
  app.listen(PORT, () => {
    console.log(`Server running on ${PORT}`);
  });
}

export default app;