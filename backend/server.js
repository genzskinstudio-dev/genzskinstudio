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
import User from './models/User.js';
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
app.use(
  cors({
    origin: [
      "https://genzskinstudio-dmcd.vercel.app", // frontend
    ],
    credentials: true,
  })
);
app.use(express.json());

app.get("/", (req, res) => {
  res.send("API is running ✅");
});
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
// Create admin user if not exists
const seedAdmin = async () => {
  try {
    if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
      console.log('Admin credentials not set in environment variables, skipping seeding');
      return;
    }
    const adminExists = await User.findOne({ email: process.env.ADMIN_EMAIL });
    if (!adminExists) {
      await User.create({
        name: 'Admin',
        email: process.env.ADMIN_EMAIL,
        password: process.env.ADMIN_PASSWORD,
        role: 'admin',
      });
      console.log('Admin user created');
    }
  } catch (error) {
    console.error('Admin seed error:', error);
  }
};
//seedAdmin();


const PORT = process.env.PORT || 5000;

if (process.env.NODE_ENV !== "production") {
  app.listen(PORT, () => {
    console.log(`Server running on ${PORT}`);
  });
}

export default app;