const express = require('express');
const router = express.Router();
const { getGoals, getTeamGoals, createGoal, submitGoalSheet, updateGoal, deleteGoal } = require('../controllers/goalController');
const { protect, manager } = require('../middleware/authMiddleware');

router.route('/')
  .get(protect, getGoals)
  .post(protect, createGoal);

router.route('/team')
  .get(protect, manager, getTeamGoals);

router.route('/submit')
  .post(protect, submitGoalSheet);

router.route('/:id')
  .put(protect, updateGoal)
  .delete(protect, deleteGoal);

module.exports = router;
