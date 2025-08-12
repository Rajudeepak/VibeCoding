import express from 'express';
import {
  getAssets,
  createAsset,
  updateAsset,
  deleteAsset,
  getAssetStats
} from '../controllers/assetController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// This must be before the /:id route
router.get('/stats', protect, getAssetStats);

router.route('/').get(protect, getAssets).post(protect, createAsset);
router.route('/:id').put(protect, updateAsset).delete(protect, deleteAsset);

export default router;
