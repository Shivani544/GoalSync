const Goal = require('../models/Goal');
const User = require('../models/User');
const { logAction } = require('../utils/auditLogger');
const { sendNotification } = require('../utils/notifier');

// Helper to calculate progress percentage based on UoM Type
const calculateProgress = (uom, target, achievement, deadline, completionDate) => {
  if (target === 0) return 0;
  let progress = 0;

  switch (uom) {
    case 'Numeric Min': // Higher is better
      progress = (achievement / target) * 100;
      break;
    case 'Numeric Max': // Lower is better
      progress = achievement > 0 ? (target / achievement) * 100 : 0;
      break;
    case 'Percentage':
      progress = (achievement / target) * 100;
      break;
    case 'Timeline':
      if (!completionDate) return 0;
      progress = new Date(completionDate) <= new Date(deadline) ? 100 : 50;
      break;
    case 'Zero-based':
      progress = achievement === 0 ? 100 : 0;
      break;
    default:
      progress = 0;
  }
  return Math.min(Math.max(Math.round(progress), 0), 100); // capped between 0 and 100
};

// @desc    Get all goals for logged in user or team goals if Manager
// @route   GET /api/goals
// @access  Private
const getGoals = async (req, res) => {
  try {
    const goals = await Goal.find({ employeeId: req.user._id });
    res.json(goals);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get manager team goals
// @route   GET /api/goals/team
// @access  Private (Manager only)
const getTeamGoals = async (req, res) => {
  try {
    const teamMembers = await User.find({ managerId: req.user._id }).select('_id name');
    const teamIds = teamMembers.map(member => member._id);
    const goals = await Goal.find({ employeeId: { $in: teamIds } }).populate('employeeId', 'name email department');
    res.json(goals);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new goal
// @route   POST /api/goals
// @access  Private
const createGoal = async (req, res) => {
  try {
    const { title, description, thrustArea, uom, target, weightage, deadline, quarter } = req.body;

    // Validation 1: Max 8 goals
    const count = await Goal.countDocuments({ employeeId: req.user._id });
    if (count >= 8) {
      return res.status(400).json({ message: 'Maximum limit of 8 goals reached' });
    }

    // Validation 2: Duplicate goal title
    const duplicate = await Goal.findOne({ employeeId: req.user._id, title: { $regex: new RegExp(`^${title}$`, 'i') } });
    if (duplicate) {
      return res.status(400).json({ message: 'A goal with this title already exists' });
    }

    // Validation 3: Min weightage = 10%
    if (weightage < 10) {
      return res.status(400).json({ message: 'Minimum weightage per goal must be 10%' });
    }

    const goal = new Goal({
      employeeId: req.user._id,
      title,
      description,
      thrustArea,
      uom,
      target,
      weightage,
      deadline,
      quarter,
      status: 'Draft'
    });

    const createdGoal = await goal.save();
    await logAction(req.user._id, 'GOAL_CREATED', createdGoal._id, null, createdGoal);
    res.status(201).json(createdGoal);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Submit Goal Sheet (Validates total weightage = 100%)
// @route   POST /api/goals/submit
// @access  Private
const submitGoalSheet = async (req, res) => {
  try {
    const goals = await Goal.find({ employeeId: req.user._id });
    if (goals.length === 0) {
      return res.status(400).json({ message: 'No goals found to submit' });
    }

    // Validation: Weightage sum must be exactly 100%
    const totalWeightage = goals.reduce((sum, goal) => sum + goal.weightage, 0);
    if (totalWeightage !== 100) {
      return res.status(400).json({ message: `Total weightage across all goals must equal exactly 100%. Currently at ${totalWeightage}%` });
    }

    // Bulk update status to Submitted
    await Goal.updateMany({ employeeId: req.user._id, status: 'Draft' }, { status: 'Submitted' });

    // Find L1 Manager and notify
    if (req.user.managerId) {
      const manager = await User.findById(req.user.managerId);
      if (manager) {
        await sendNotification(
          manager._id,
          req.user._id,
          'Goal Sheet Submitted',
          `${req.user.name} has submitted their goals for your review and approval.`,
          'SUBMISSION',
          manager.email
        );
      }
    }

    await logAction(req.user._id, 'GOAL_SHEET_SUBMITTED', null, null, { totalGoals: goals.length, totalWeightage });
    res.json({ message: 'Goal sheet submitted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a goal
// @route   PUT /api/goals/:id
// @access  Private
const updateGoal = async (req, res) => {
  try {
    const goal = await Goal.findById(req.params.id);

    if (!goal) {
      return res.status(404).json({ message: 'Goal not found' });
    }

    // Authorization
    if (goal.employeeId.toString() !== req.user._id.toString() && req.user.role !== 'Manager' && req.user.role !== 'Admin') {
      return res.status(401).json({ message: 'Not authorized to update this goal' });
    }

    // Lock verification
    if (goal.isLocked && req.user.role !== 'Admin') {
      return res.status(400).json({ message: 'Goal is locked and cannot be updated without Admin unlock' });
    }

    const previousValue = JSON.parse(JSON.stringify(goal));

    // Apply updates
    goal.title = req.body.title || goal.title;
    goal.description = req.body.description || goal.description;
    goal.thrustArea = req.body.thrustArea || goal.thrustArea;
    goal.uom = req.body.uom || goal.uom;
    goal.target = req.body.target !== undefined ? req.body.target : goal.target;
    goal.weightage = req.body.weightage !== undefined ? req.body.weightage : goal.weightage;
    
    // Status changes (Workflow handling)
    if (req.body.status) {
      goal.status = req.body.status;
      if (req.body.status === 'Approved') {
        goal.isLocked = true; // Lock after L1 approval
      }
    }

    // Achievement and calculation engine
    if (req.body.achievement !== undefined) {
      goal.achievement = req.body.achievement;
      goal.progressStatus = req.body.progressStatus || goal.progressStatus;
    }

    const updatedGoal = await goal.save();

    // Log the change
    await logAction(req.user._id, 'GOAL_UPDATED', updatedGoal._id, previousValue, updatedGoal);

    // Notify if status changed
    if (req.body.status && goal.employeeId.toString() !== req.user._id.toString()) {
      await sendNotification(
        goal.employeeId,
        req.user._id,
        `Goal Status Updated: ${req.body.status}`,
        `Your goal "${goal.title}" has been ${req.body.status.toLowerCase()} by your manager.`,
        req.body.status === 'Approved' ? 'APPROVAL' : 'REJECTION'
      );
    }

    res.json(updatedGoal);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a goal
// @route   DELETE /api/goals/:id
// @access  Private
const deleteGoal = async (req, res) => {
  try {
    const goal = await Goal.findById(req.params.id);

    if (!goal) {
      return res.status(404).json({ message: 'Goal not found' });
    }

    if (goal.employeeId.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized to delete this goal' });
    }

    if (goal.isLocked) {
      return res.status(400).json({ message: 'Locked goals cannot be deleted' });
    }

    await goal.deleteOne();
    await logAction(req.user._id, 'GOAL_DELETED', goal._id, goal, null);
    res.json({ message: 'Goal removed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getGoals,
  getTeamGoals,
  createGoal,
  submitGoalSheet,
  updateGoal,
  deleteGoal,
  calculateProgress
};
