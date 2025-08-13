import express from 'express';
import {
  getAssets,
  createAsset,
  updateAsset,
  deleteAsset,
  exportAssets,
  getAssetStats
} from '../controllers/assetController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// This must be before the /:id route
router.get('/stats', protect, getAssetStats);

// This must also be before the /:id route to avoid conflicts
router.get('/export', protect, exportAssets);

router.route('/').get(protect, getAssets).post(protect, createAsset);
router.route('/:id').put(protect, updateAsset).delete(protect, deleteAsset);

export default router;
