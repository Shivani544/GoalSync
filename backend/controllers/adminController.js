const User = require('../models/User');
const Goal = require('../models/Goal');
const AuditLog = require('../models/AuditLog');
const Escalation = require('../models/Escalation');
const { logAction } = require('../utils/auditLogger');

// @desc    Get all users (Admin only)
// @route   GET /api/admin/users
// @access  Private (Admin only)
const getUsers = async (req, res) => {
  try {
    const users = await User.find({}).populate('managerId', 'name email');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update user details (Admin only)
// @route   PUT /api/admin/users/:id
// @access  Private (Admin only)
const updateUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (user) {
      user.name = req.body.name || user.name;
      user.email = req.body.email || user.email;
      user.role = req.body.role || user.role;
      user.managerId = req.body.managerId !== undefined ? req.body.managerId : user.managerId;
      user.department = req.body.department || user.department;

      const updatedUser = await user.save();
      res.json(updatedUser);
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Unlock a locked goal (Admin only)
// @route   PUT /api/admin/goals/:id/unlock
// @access  Private (Admin only)
const unlockGoal = async (req, res) => {
  try {
    const goal = await Goal.findById(req.params.id);
    if (goal) {
      goal.isLocked = false;
      await goal.save();
      
      await logAction(req.user._id, 'GOAL_UNLOCKED', goal._id, { isLocked: true }, { isLocked: false });
      res.json({ message: 'Goal successfully unlocked', goal });
    } else {
      res.status(404).json({ message: 'Goal not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all audit logs (Admin only)
// @route   GET /api/admin/audit-logs
// @access  Private (Admin only)
const getAuditLogs = async (req, res) => {
  try {
    const logs = await AuditLog.find({})
      .populate('userId', 'name email role')
      .populate('goalId', 'title')
      .sort({ timestamp: -1 });
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all escalations (Admin only)
// @route   GET /api/admin/escalations
// @access  Private (Admin only)
const getEscalations = async (req, res) => {
  try {
    const escalations = await Escalation.find({})
      .populate('employeeId', 'name email department')
      .populate('managerId', 'name email')
      .sort({ escalationDate: -1 });
    res.json(escalations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getUsers,
  updateUser,
  unlockGoal,
  getAuditLogs,
  getEscalations
};
