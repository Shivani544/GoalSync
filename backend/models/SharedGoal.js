const mongoose = require('mongoose');

const sharedGoalSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  thrustArea: { type: String, required: true },
  uom: { type: String, enum: ['Numeric Min', 'Numeric Max', 'Percentage', 'Timeline', 'Zero-based'], required: true },
  target: { type: Number, required: true },
  assignedTo: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], // Linked employees
  weightages: [{
    employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    weightage: { type: Number }
  }],
  achievements: [{
    employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    achievement: { type: Number, default: 0 },
    progressStatus: { type: String, enum: ['Not Started', 'On Track', 'Completed'], default: 'Not Started' }
  }],
  creatorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

module.exports = mongoose.model('SharedGoal', sharedGoalSchema);
