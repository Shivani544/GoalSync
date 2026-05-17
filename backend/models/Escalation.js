const mongoose = require('mongoose');

const escalationSchema = new mongoose.Schema({
  employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  managerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['SUBMISSION_DELAY', 'APPROVAL_DELAY', 'CHECKIN_DELAY'], required: true },
  status: { type: String, enum: ['Pending', 'Resolved'], default: 'Pending' },
  escalationDate: { type: Date, default: Date.now },
  resolvedDate: { type: Date }
}, { timestamps: true });

module.exports = mongoose.model('Escalation', escalationSchema);
