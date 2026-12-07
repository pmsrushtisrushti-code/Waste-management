const mongoose = require('mongoose');

const PICKUP_STATUSES = [
  'Pending',
  'Accepted',
  'Collector Assigned',
  'In Progress',
  'Completed',
  'Cancelled',
];

const RECYCLING_STATUSES = [
  'Not Ready',
  'Available',
  'Accepted',
  'Processing',
  'Completed',
];

const statusHistorySchema = new mongoose.Schema(
  {
    status: { type: String, required: true },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    role: { type: String },
    note: { type: String, default: '' },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false }
);

const pickupSchema = new mongoose.Schema({
  householdId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Household reference is required'],
  },
  collectorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
  recyclerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
  wasteCategory: {
    type: String,
    required: [true, 'Waste category is required'],
    trim: true,
  },
  description: {
    type: String,
    required: [true, 'Waste description is required'],
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters'],
  },
  quantity: {
    type: Number,
    required: [true, 'Estimated quantity (kg) is required'],
    min: [0.5, 'Minimum quantity is 0.5 kg'],
    max: [10000, 'Maximum quantity per pickup is 10,000 kg'],
  },
  address: {
    type: String,
    required: [true, 'Pickup address is required'],
    trim: true,
  },
  pickupDate: {
    type: Date,
    required: [true, 'Preferred pickup date is required'],
  },
  timeSlot: {
    type: String,
    required: [true, 'Preferred time slot is required'],
    trim: true,
  },
  phone: {
    type: String,
    required: [true, 'Contact number is required'],
    trim: true,
  },
  instructions: {
    type: String,
    default: '',
    trim: true,
    maxlength: [500, 'Instructions cannot exceed 500 characters'],
  },
  status: {
    type: String,
    enum: PICKUP_STATUSES,
    default: 'Pending',
  },
  recyclingStatus: {
    type: String,
    enum: RECYCLING_STATUSES,
    default: 'Not Ready',
  },
  statusHistory: {
    type: [statusHistorySchema],
    default: [],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

pickupSchema.index({ status: 1, collectorId: 1 });
pickupSchema.index({ householdId: 1, createdAt: -1 });
pickupSchema.index({ recyclingStatus: 1, recyclerId: 1 });

module.exports = mongoose.model('Pickup', pickupSchema);
module.exports.PICKUP_STATUSES = PICKUP_STATUSES;
module.exports.RECYCLING_STATUSES = RECYCLING_STATUSES;
