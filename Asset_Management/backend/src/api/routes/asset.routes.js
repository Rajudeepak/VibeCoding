import express from 'express';
import * as assetController from '../controllers/asset.controller.js';

const router = express.Router();

// GET /api/assets/stats - Retrieve asset statistics
router.get('/stats', assetController.getAssetStats);

// GET /api/assets - Retrieve all assets
router.get('/', assetController.getAllAssets);

// GET /api/assets/:id - Retrieve a single asset by ID
router.get('/:id', assetController.getAssetById);

export default router;