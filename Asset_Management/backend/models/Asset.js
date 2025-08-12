import mongoose from 'mongoose';

const assetSchema = new mongoose.Schema({
  assetTag: { type: String, required: true },
  type: { type: String, required: true },
  model: { type: String, required: true },
  status: { type: String, required: true, enum: ['In Stock', 'Assigned', 'Needs Repair', 'Decommissioned'] },
  assignedTo: { type: String, default: null },
  purchaseDate: { type: Date },
  organization: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
}, { timestamps: true });

const Asset = mongoose.model('Asset', assetSchema);

export default Asset;

