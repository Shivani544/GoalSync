const AuditLog = require('../models/AuditLog');

const logAction = async (userId, action, goalId, previousValue, newValue) => {
  try {
    await AuditLog.create({
      userId,
      action,
      goalId,
      previousValue,
      newValue
    });
  } catch (error) {
    console.error('Audit log failed:', error.message);
  }
};

module.exports = { logAction };
