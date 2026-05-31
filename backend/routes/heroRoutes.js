import express from 'express';
import { getHero, updateHero } from '../controllers/heroController.js';
import { protect, admin } from '../middleware/auth.js';
import upload from '../middleware/upload.js';

const router = express.Router();

router.get('/', getHero);
router.put('/', protect, admin, upload.single('image'), updateHero);

export default router;
