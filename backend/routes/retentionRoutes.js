import express from 'express';
import {
  getInactiveCustomers,
  sendRetentionReminder,
  sendAllRetentionReminders,
  getRetentionSettings,
  updateRetentionSettings,
  getReminderLogs
} from '../controllers/retentionController.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();

// Admin-only customer retention routes
router.get('/inactive', protect, admin, getInactiveCustomers);
router.post('/remind', protect, admin, sendRetentionReminder);
router.post('/remind-all', protect, admin, sendAllRetentionReminders);
router.get('/settings', protect, admin, getRetentionSettings);
router.put('/settings', protect, admin, updateRetentionSettings);
router.get('/logs', protect, admin, getReminderLogs);

export default router;
