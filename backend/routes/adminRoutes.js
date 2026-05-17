const express = require('express');
const router = express.Router();
const { getUsers, updateUser, unlockGoal, getAuditLogs, getEscalations } = require('../controllers/adminController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/users')
  .get(protect, admin, getUsers);

router.route('/users/:id')
  .put(protect, admin, updateUser);

router.route('/goals/:id/unlock')
  .put(protect, admin, unlockGoal);

router.route('/audit-logs')
  .get(protect, admin, getAuditLogs);

router.route('/escalations')
  .get(protect, admin, getEscalations);

module.exports = router;
