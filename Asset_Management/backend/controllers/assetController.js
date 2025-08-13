import Asset from '../models/Asset.js';
import { Parser } from 'json2csv';

/**
 * @desc    Get all assets for an organization with pagination and search
 * @route   GET /api/assets
 * @access  Private
 */
export const getAssets = async (req, res) => {
  try {
    const organizationId = req.user.organization;
    const { search, page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc' } = req.query; // limit=0 means fetch all

    const query = { organization: organizationId };

    if (search) {
      const searchRegex = new RegExp(search, 'i');
      query.$or = [
        { assetTag: searchRegex },
        { type: searchRegex },
        { model: searchRegex },
        { status: searchRegex },
        { assignedTo: searchRegex },
      ];
    }

    const count = await Asset.countDocuments(query);

    // Create a sort object for the Mongoose query
    const sort = {};
    if (sortBy) {
      sort[sortBy] = sortOrder === 'desc' ? -1 : 1;
    }

    let assetsQuery = Asset.find(query).sort(sort);

    const parsedLimit = parseInt(limit, 10);
    const parsedPage = parseInt(page, 10);

    // Only apply pagination if limit is a positive number
    if (parsedLimit > 0) {
      assetsQuery = assetsQuery.skip((parsedPage - 1) * parsedLimit).limit(parsedLimit);
    }

    const assets = await assetsQuery.exec();

    res.json({
      assets,
      totalPages: parsedLimit > 0 ? Math.ceil(count / parsedLimit) : 1,
      currentPage: parsedPage,
      totalAssets: count,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

/**
 * @desc    Export assets to CSV
 * @route   GET /api/assets/export
 * @access  Private
 */
export const exportAssets = async (req, res) => {
  try {
    const organizationId = req.user.organization;
    const { search } = req.query;

    const query = { organization: organizationId };

    if (search) {
      const searchRegex = new RegExp(search, 'i');
      query.$or = [
        { assetTag: searchRegex },
        { type: searchRegex },
        { model: searchRegex },
        { status: searchRegex },
        { assignedTo: searchRegex },
      ];
    }

    // Fetch all matching assets, no pagination, and convert to plain JS objects
    const assets = await Asset.find(query).sort({ createdAt: -1 }).lean();

    if (assets.length === 0) {
      return res.status(404).json({ message: 'No assets found to export.' });
    }

    const fields = ['assetTag', 'type', 'model', 'status', 'assignedTo', 'purchaseDate', 'createdAt', 'updatedAt'];
    const opts = { fields };
    
    const parser = new Parser(opts);
    const csv = parser.parse(assets);

    res.header('Content-Type', 'text/csv');
    res.attachment('assets-export.csv');
    res.send(csv);
  } catch (error) {
    console.error('Error exporting assets:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

/**
 * @desc    Create a new asset
 * @route   POST /api/assets
 * @access  Private
 */
export const createAsset = async (req, res) => {
  try {
    const { assetTag, type, model, status, assignedTo, purchaseDate } = req.body;
    const organizationId = req.user.organization;

    const asset = new Asset({
      assetTag,
      type,
      model,
      status,
      assignedTo,
      purchaseDate,
      organization: organizationId,
    });

    const createdAsset = await asset.save();
    res.status(201).json(createdAsset);
  } catch (error) {
    console.error('Error creating asset:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

/**
 * @desc    Update an asset
 * @route   PUT /api/assets/:id
 * @access  Private
 */
export const updateAsset = async (req, res) => {
  try {
    const { assetTag, type, model, status, assignedTo, purchaseDate } = req.body;

    const asset = await Asset.findById(req.params.id);

    if (asset) {
      // Check if the asset belongs to the user's organization
      if (asset.organization.toString() !== req.user.organization.toString()) {
        return res.status(401).json({ message: 'Not authorized' });
      }

      asset.assetTag = assetTag || asset.assetTag;
      asset.type = type || asset.type;
      asset.model = model || asset.model;
      asset.status = status || asset.status;
      asset.assignedTo = assignedTo; // Allow clearing assignedTo
      asset.purchaseDate = purchaseDate || asset.purchaseDate;

      const updatedAsset = await asset.save();
      res.json(updatedAsset);
    } else {
      res.status(404).json({ message: 'Asset not found' });
    }
  } catch (error) {
    console.error('Error updating asset:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

/**
 * @desc    Delete an asset
 * @route   DELETE /api/assets/:id
 * @access  Private
 */
export const deleteAsset = async (req, res) => {
  try {
    const asset = await Asset.findById(req.params.id);

    if (asset) {
      // Check if the asset belongs to the user's organization
      if (asset.organization.toString() !== req.user.organization.toString()) {
        return res.status(401).json({ message: 'Not authorized' });
      }

      await asset.deleteOne();
      res.json({ message: 'Asset removed' });
    } else {
      res.status(404).json({ message: 'Asset not found' });
    }
  } catch (error) {
    console.error('Error deleting asset:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

/**
 * @desc    Get asset statistics for an organization
 * @route   GET /api/assets/stats
 * @access  Private
 */
export const getAssetStats = async (req, res) => {
  try {
    const organizationId = req.user.organization;
    const { search } = req.query;

    const query = { organization: organizationId };

    // If there's a search term, apply it to the query for all stats
    if (search) {
      const searchRegex = new RegExp(search, 'i');
      query.$or = [
        { assetTag: searchRegex },
        { type: searchRegex },
        { model: searchRegex },
        { status: searchRegex },
        { assignedTo: searchRegex },
      ];
    }

    const total = await Asset.countDocuments(query);
    const assigned = await Asset.countDocuments({ ...query, status: 'Assigned' });
    const inStock = await Asset.countDocuments({ ...query, status: 'In Stock' });
    const needsRepair = await Asset.countDocuments({ ...query, status: 'Needs Repair' });

    res.json({ total, assigned, inStock, needsRepair });
  } catch (error) {
    console.error('Error getting stats:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};