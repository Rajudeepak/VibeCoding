import mongoose from 'mongoose';

const organizationSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  domain: { type: String, required: true, unique: true }, // e.g., 'abc.com'
}, { timestamps: true });

const Organization = mongoose.model('Organization', organizationSchema);

export default Organization;
