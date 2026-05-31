import Order from '../models/Order.js';
import Product from '../models/Product.js';
import NewsletterSubscription from '../models/NewsletterSubscription.js';
import User from '../models/User.js';
import RetentionSettings from '../models/RetentionSettings.js';
import { sendOrderInvoiceEmail } from '../utils/invoiceEmail.js';

// Predefined influencer coupons
const INFLUENCER_COUPONS = {
  'INFLUENCER10': 10,
  'INFLUENCER20': 20,
  'ZARA15': 15,
  'GLOW20': 20,
  'BEAUTY30': 30,
};

// @desc    Validate one or multiple coupon codes entered by client
// @route   POST /api/orders/validate-coupons
export const validateCoupons = async (req, res) => {
  try {
    const { codes } = req.body;
    if (!codes || !Array.isArray(codes)) {
      return res.status(400).json({ message: 'Invalid or missing coupon codes' });
    }

    const settings = await RetentionSettings.findOne() || { couponCode: 'GLOWBACK10', discountPercent: 10 };

    const validated = [];
    let totalDiscountPercent = 0;

    for (let code of codes) {
      code = code.trim().toUpperCase();
      if (!code) continue;

      let discount = 0;
      let type = '';

      if (code === settings.couponCode.toUpperCase()) {
        discount = settings.discountPercent;
        type = 'retention';
      } else if (INFLUENCER_COUPONS[code] !== undefined) {
        discount = INFLUENCER_COUPONS[code];
        type = 'influencer';
      }

      if (discount > 0) {
        // Prevent duplicate codes
        if (!validated.some(v => v.code === code)) {
          validated.push({ code, discountPercent: discount, type });
          totalDiscountPercent += discount;
        }
      }
    }

    // Cap total discount at 50%
    if (totalDiscountPercent > 50) {
      totalDiscountPercent = 50;
    }

    res.json({
      valid: validated.length > 0,
      appliedCoupons: validated,
      totalDiscountPercent,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createOrder = async (req, res) => {
  try {
    const {
      orderItems,
      contact,
      shippingDetails,
      billingAddress,
      paymentMethod,
      totalPrice,
      saveInfo,
      couponCode,
      discountAmount,
    } = req.body;

    // Verify stock
    for (const item of orderItems) {
      const product = await Product.findById(item.product);
      if (!product || product.stock < item.quantity) {
        return res.status(400).json({ message: `Insufficient stock for ${item.name}` });
      }
    }

    // Update stock
    for (const item of orderItems) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity },
      });
    }

    const userId = req.user?._id || null;

    const order = await Order.create({
      user: userId,
      orderItems,
      contact,
      shippingDetails,
      billingAddress: billingAddress || null,
      paymentMethod: paymentMethod || 'cash_on_delivery',
      totalPrice,
      saveInfo,
      couponCode: couponCode || '',
      discountAmount: discountAmount || 0,
    });

    // Send invoice email to the customer in the background
    sendOrderInvoiceEmail(order).catch(err => {
      console.error(`Failed to send order invoice email for order ${order._id}:`, err);
    });

    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getMyOrders = async (req, res) => {
  try {
    if (!req.user) return res.json([]);
    const orders = await Order.find({ user: req.user._id }).populate('orderItems.product');
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('user', 'name email')
      .populate('orderItems.product');
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('user', 'name email')
      .populate('orderItems.product');
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    order.status = req.body.status;
    const updated = await order.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    await order.deleteOne();
    res.json({ message: 'Order removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get dashboard metrics & analytics for Admin overview
// @route   GET /api/orders/stats
export const getDashboardStats = async (req, res) => {
  try {
    const totalOrders = await Order.countDocuments();
    const productsCount = await Product.countDocuments();
    const subscribersCount = await NewsletterSubscription.countDocuments({ active: true });
    const usersCount = await User.countDocuments({ role: 'user' });

    // Aggregate total revenue (delivered orders or all orders depending on preference.
    // In e-commerce, total revenue includes completed/delivered or even dispatched orders. We aggregate all orders for total business overview).
    const revenueData = await Order.aggregate([
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$totalPrice" },
        }
      }
    ]);
    const totalRevenue = revenueData.length > 0 ? revenueData[0].totalRevenue : 0;
    const aov = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    // Status counts
    const statusData = await Order.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 }
        }
      }
    ]);
    const statusCounts = { pending: 0, dispatched: 0, delivered: 0 };
    statusData.forEach(item => {
      if (statusCounts[item._id] !== undefined) {
        statusCounts[item._id] = item.count;
      }
    });

    // Recent 5 orders populated with user and items
    const recentOrders = await Order.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      totalOrders,
      productsCount,
      subscribersCount,
      usersCount,
      totalRevenue,
      aov,
      statusCounts,
      recentOrders,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Bulk delete orders (Admin)
// @route   POST /api/orders/bulk-delete
export const bulkDeleteOrders = async (req, res) => {
  try {
    const { ids } = req.body;
    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ message: 'No order IDs provided for bulk deletion' });
    }

    const result = await Order.deleteMany({ _id: { $in: ids } });
    res.json({ message: `Successfully deleted ${result.deletedCount} orders.` });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};