const mongoose = require('mongoose');

const goalSchema = new mongoose.Schema({
  employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  description: { type: String },
  thrustArea: { type: String, required: true },
  uom: { type: String, enum: ['Numeric Min', 'Numeric Max', 'Percentage', 'Timeline', 'Zero-based'], required: true },
  target: { type: Number, required: true },
  weightage: { type: Number, required: true },
  deadline: { type: Date, required: true },
  quarter: { type: String, enum: ['Q1', 'Q2', 'Q3', 'Q4'], required: true },
  status: { type: String, enum: ['Draft', 'Submitted', 'Approved', 'Rejected'], default: 'Draft' },
  achievement: { type: Number, default: 0 },
  progressStatus: { type: String, enum: ['Not Started', 'On Track', 'Completed'], default: 'Not Started' },
  managerFeedback: { type: String },
  isLocked: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Goal', goalSchema);
