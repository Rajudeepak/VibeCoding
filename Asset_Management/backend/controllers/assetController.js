import Asset from '../models/Asset.js';
import mongoose from 'mongoose';

console.log('--- Loading assetController.js ---');

// @desc    Get assets for the user's organization
// @route   GET /api/assets
// @access  Private
const getAssets = async (req, res) => {
  try {
    // Base query to always filter by the user's organization
    const query = { organization: req.user.organization };

    // If a search term is provided, add search conditions across multiple fields
    if (req.query.search) {
      const searchTerm = req.query.search;
      query.$or = [
        { assetTag: { $regex: searchTerm, $options: 'i' } }, // 'i' for case-insensitive
        { type: { $regex: searchTerm, $options: 'i' } },
        { model: { $regex: searchTerm, $options: 'i' } },
        { status: { $regex: searchTerm, $options: 'i' } },
        { assignedTo: { $regex: searchTerm, $options: 'i' } },
      ];
    }
    const assets = await Asset.find(query);
    res.json(assets);
  } catch (error) {
    console.error('Error fetching assets:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Create a new asset
// @route   POST /api/assets
// @access  Private
const createAsset = async (req, res) => {
  try {
    const { assetTag, type, model, status, assignedTo, purchaseDate } = req.body;

    const asset = new Asset({
      assetTag,
      type,
      model,
      status,
      assignedTo,
      purchaseDate,
      organization: req.user.organization,
    });

    const createdAsset = await asset.save();
    res.status(201).json(createdAsset);
  } catch (error) {
    console.error('Error creating asset:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Update an asset
// @route   PUT /api/assets/:id
// @access  Private
const updateAsset = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid asset ID' });
    }

    const asset = await Asset.findById(id);

    if (asset && asset.organization.toString() === req.user.organization.toString()) {
      const { assetTag, type, model, status, assignedTo, purchaseDate } = req.body;
      asset.assetTag = assetTag || asset.assetTag;
      asset.type = type || asset.type;
      asset.model = model || asset.model;
      asset.status = status || asset.status;
      asset.assignedTo = assignedTo; // Allow clearing this field
      asset.purchaseDate = purchaseDate || asset.purchaseDate;

      const updatedAsset = await asset.save();
      res.json(updatedAsset);
    } else {
      res.status(404).json({ message: 'Asset not found or not authorized' });
    }
  } catch (error) {
    console.error('Error updating asset:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Delete an asset
// @route   DELETE /api/assets/:id
// @access  Private
const deleteAsset = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid asset ID' });
    }

    const asset = await Asset.findOneAndDelete({
      _id: id,
      organization: req.user.organization,
    });

    // If no asset was found and deleted, it means it either didn't exist
    // or the user was not authorized to delete it.
    if (!asset) {
      return res.status(404).json({ message: 'Asset not found or not authorized' });
    }
    res.json({ message: 'Asset removed' });
  } catch (error) {
    console.error('Error deleting asset:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get asset statistics for the user's organization
// @route   GET /api/assets/stats
// @access  Private
const getAssetStats = async (req, res) => {
  try {
    const organizationId = req.user.organization;

    const statsPromises = [
      Asset.countDocuments({ organization: organizationId }),
      Asset.countDocuments({ organization: organizationId, status: 'Assigned' }),
      Asset.countDocuments({ organization: organizationId, status: 'In Stock' }),
      Asset.countDocuments({ organization: organizationId, status: 'Needs Repair' }),
    ];

    const [total, assigned, inStock, needsRepair] = await Promise.all(statsPromises);

    res.json({ total, assigned, inStock, needsRepair });
  } catch (error) {
    console.error('Error fetching asset stats:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

export {
  getAssets,
  createAsset,
  updateAsset,
  deleteAsset,
  getAssetStats,
};
