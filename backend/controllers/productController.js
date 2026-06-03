import Product from '../models/Product.js';
import { sendProductReleaseCampaign } from './newsletterController.js';
import { uploadToCloudinary } from '../utils/cloudinary.js';

export const getProducts = async (req, res) => {
  try {
    const { category, featured, newArrival, search } = req.query;
    let query = {};
    
    if (category) query.category = category;
    if (featured === 'true') query.featured = true;
    if (newArrival === 'true') query.newArrival = true;
    if (search && search.trim()) {
      const term = search.trim();
      query.$or = [
        { name: { $regex: term, $options: 'i' } },
        { description: { $regex: term, $options: 'i' } },
      ];
    }
    
    const products = await Product.find(query).populate('category');
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate('category');
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createProduct = async (req, res) => {
  try {
    const {
      name, price, description, category, featured, newArrival, stock,
      whyYoullLoveIt, perfectFor, ingredients, howToUse      // new
    } = req.body;
    const uploadedFiles = req.files?.length ? req.files : (req.file ? [req.file] : []);
    if (uploadedFiles.length < 6) {
      return res.status(400).json({ message: 'Please upload 6 product images' });
    }
    
    const images = await Promise.all(
      uploadedFiles.map(file => uploadToCloudinary(file))
    );
    
    const product = await Product.create({
      name,
      price,
      description,
      image: images[0],
      images,
      category,
      featured: featured === 'true',
      newArrival: newArrival === 'true',
      stock: stock !== undefined ? Number(stock) : 10,
      whyYoullLoveIt: whyYoullLoveIt || '',
      perfectFor: perfectFor || '',
      ingredients: ingredients || '',
      howToUse: howToUse || '',
    });

    if (product.newArrival) {
      // Trigger automated newsletter email campaign
      await sendProductReleaseCampaign(product);
    }
    
    res.status(201).json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    
    const {
      name, price, description, category, featured, newArrival, stock,
      whyYoullLoveIt, perfectFor, ingredients, howToUse
    } = req.body;
    
    const wasNewArrival = product.newArrival;

    product.name = name || product.name;
    product.price = price || product.price;
    product.description = description || product.description;
    product.category = category || product.category;
    product.featured = featured !== undefined ? featured === 'true' : product.featured;
    product.newArrival = newArrival !== undefined ? newArrival === 'true' : product.newArrival;
    product.stock = stock !== undefined ? Number(stock) : product.stock;
    
    // Update new fields if provided
    if (whyYoullLoveIt !== undefined) product.whyYoullLoveIt = whyYoullLoveIt;
    if (perfectFor !== undefined) product.perfectFor = perfectFor;
    if (ingredients !== undefined) product.ingredients = ingredients;
    if (howToUse !== undefined) product.howToUse = howToUse;
    
    const uploadedFiles = req.files?.length ? req.files : (req.file ? [req.file] : []);
    if (uploadedFiles.length) {
      if (uploadedFiles.length < 6) {
        return res.status(400).json({ message: 'Please upload 6 product images' });
      }
      const images = await Promise.all(
        uploadedFiles.map(file => uploadToCloudinary(file))
      );
      product.images = images;
      product.image = images[0];
    }
    
    const updatedProduct = await product.save();

    if (updatedProduct.newArrival && !wasNewArrival) {
      // Trigger automated newsletter email campaign
      await sendProductReleaseCampaign(updatedProduct);
    }

    res.json(updatedProduct);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    await product.deleteOne();
    res.json({ message: 'Product removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
