import axios from 'axios';

// --- MOCK DATABASE SETUP ---
const initialUsers = [
  {
    _id: 'user_admin',
    name: 'Admin User',
    email: 'admin@goalsync.com',
    role: 'Admin',
    department: 'HR'
  },
  {
    _id: 'user_manager',
    name: 'Manager User',
    email: 'manager@goalsync.com',
    role: 'Manager',
    department: 'Engineering'
  },
  {
    _id: 'user_employee',
    name: 'Employee User',
    email: 'employee@goalsync.com',
    role: 'Employee',
    department: 'Engineering',
    managerId: 'user_manager'
  }
];

const initialGoals = [
  {
    _id: 'goal_1',
    title: 'Deliver Core UI Dashboard Redesign',
    description: 'Migrate legacy dashboard views to modern Glassmorphism aesthetics with 100% test coverage.',
    thrustArea: 'Operational',
    uom: 'Percentage',
    target: 100,
    achievement: 85,
    weightage: 35,
    quarter: 'Q1',
    deadline: '2026-06-30',
    status: 'Approved',
    employeeId: 'user_employee'
  },
  {
    _id: 'goal_2',
    title: 'Optimize App Loading Speed',
    description: 'Reduce Initial Page Load Time to under 1.5s via dynamic importing and asset compression.',
    thrustArea: 'Operational',
    uom: 'Numeric Max',
    target: 1.5,
    achievement: 1.2,
    weightage: 25,
    quarter: 'Q1',
    deadline: '2026-06-30',
    status: 'Approved',
    employeeId: 'user_employee'
  },
  {
    _id: 'goal_3',
    title: 'Reduce Client Integration Errors',
    description: 'Ensure Zero-based integration faults by introducing automated API regression checks.',
    thrustArea: 'Customer Focus',
    uom: 'Zero-based',
    target: 0,
    achievement: 0,
    weightage: 20,
    quarter: 'Q1',
    deadline: '2026-06-30',
    status: 'Submitted',
    employeeId: 'user_employee'
  },
  {
    _id: 'goal_4',
    title: 'Corporate Security Compliance',
    description: 'Achieve 100% score on the annual internal security audit checks.',
    thrustArea: 'Learning & Growth',
    uom: 'Percentage',
    target: 100,
    achievement: 100,
    weightage: 20,
    quarter: 'Q1',
    deadline: '2026-06-30',
    status: 'Draft',
    employeeId: 'user_employee'
  }
];

const initialAuditLogs = [
  {
    _id: 'log_1',
    action: 'user_registration',
    userId: { _id: 'user_admin', name: 'Admin User', role: 'Admin' },
    previousValue: null,
    newValue: { email: 'admin@goalsync.com', role: 'Admin' },
    timestamp: new Date(Date.now() - 3600000 * 24 * 3).toISOString()
  },
  {
    _id: 'log_2',
    action: 'goal_creation',
    userId: { _id: 'user_employee', name: 'Employee User', role: 'Employee' },
    previousValue: null,
    newValue: { title: 'Deliver Core UI Dashboard Redesign', weightage: 35 },
    timestamp: new Date(Date.now() - 3600000 * 24).toISOString()
  },
  {
    _id: 'log_3',
    action: 'goal_creation',
    userId: { _id: 'user_employee', name: 'Employee User', role: 'Employee' },
    previousValue: null,
    newValue: { title: 'Optimize App Loading Speed', weightage: 25 },
    timestamp: new Date(Date.now() - 3600000 * 20).toISOString()
  },
  {
    _id: 'log_4',
    action: 'goal_sheet_submission',
    userId: { _id: 'user_employee', name: 'Employee User', role: 'Employee' },
    previousValue: 'Draft',
    newValue: 'Submitted',
    timestamp: new Date(Date.now() - 3600000 * 4).toISOString()
  }
];

const initialEscalations = [
  {
    _id: 'esc_1',
    title: 'Q1 Weightage Sum Discrepancy',
    description: 'Employee User weightage sum is below 100% for the upcoming cycle.',
    status: 'Open',
    severity: 'Medium',
    timestamp: new Date(Date.now() - 3600000 * 12).toISOString()
  },
  {
    _id: 'esc_2',
    title: 'L1 Manager Review Overdue',
    description: 'Performance review for Employee User has been in Submitted state for more than 5 days.',
    status: 'Open',
    severity: 'High',
    timestamp: new Date(Date.now() - 3600000 * 48).toISOString()
  }
];

// Database helper functions
const getDB = (key, fallback) => {
  const data = localStorage.getItem(key);
  if (!data) {
    localStorage.setItem(key, JSON.stringify(fallback));
    return fallback;
  }
  return JSON.parse(data);
};

const setDB = (key, val) => {
  localStorage.setItem(key, JSON.stringify(val));
};

// Initialize collections if they don't exist
getDB('goalsync_users', initialUsers);
getDB('goalsync_goals', initialGoals);
getDB('goalsync_audit_logs', initialAuditLogs);
getDB('goalsync_escalations', initialEscalations);

// Logger helper
const addAuditLog = (action, user, previousValue, newValue) => {
  const logs = getDB('goalsync_audit_logs', initialAuditLogs);
  const newLog = {
    _id: 'log_' + Math.random().toString(36).substr(2, 9),
    action,
    userId: user ? { _id: user._id, name: user.name, role: user.role } : null,
    previousValue,
    newValue,
    timestamp: new Date().toISOString()
  };
  logs.unshift(newLog); // Put new logs at the beginning
  setDB('goalsync_audit_logs', logs);
};

// Helper to delay response for realistic server feel
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Capture the original adapter
const originalAdapter = axios.defaults.adapter;

// Set up the custom adapter
axios.defaults.adapter = async (config) => {
  const { url, method, data } = config;

  // We only intercept requests pointing to our backend API
  if (!url.includes('/api/')) {
    if (originalAdapter) {
      return originalAdapter(config);
    }
    throw new Error(`No default adapter available to fetch ${url}`);
  }

  // Simulate network latency (150ms)
  await delay(150);

  // Parse request body if present
  let body = {};
  if (data) {
    try {
      body = typeof data === 'string' ? JSON.parse(data) : data;
    } catch (e) {
      body = {};
    }
  }

  // Helper to extract JWT token or get current logged-in user
  const getCurrentUser = () => {
    const userJson = localStorage.getItem('userInfo');
    return userJson ? JSON.parse(userJson) : null;
  };

  const users = getDB('goalsync_users', initialUsers);
  const goals = getDB('goalsync_goals', initialGoals);
  const auditLogs = getDB('goalsync_audit_logs', initialAuditLogs);
  const escalations = getDB('goalsync_escalations', initialEscalations);

  try {
    // --- 1. POST /api/auth/login ---
    if (url.endsWith('/api/auth/login') && method.toLowerCase() === 'post') {
      const { email, password } = body;
      const user = users.find(u => u.email.toLowerCase() === email.trim().toLowerCase());

      // Validate mock credentials or password = 123456
      if (user && password === '123456') {
        const loggedInUser = {
          ...user,
          token: `mock-jwt-token-${user.role.toLowerCase()}-${user._id}`
        };
        return {
          data: loggedInUser,
          status: 200,
          statusText: 'OK',
          headers: {},
          config
        };
      } else {
        throw new Error('Invalid email or password. Please use correct password 123456.');
      }
    }

    // --- 2. POST /api/auth/register ---
    if (url.endsWith('/api/auth/register') && method.toLowerCase() === 'post') {
      const { name, email, password, role, department, managerId } = body;
      
      if (users.some(u => u.email.toLowerCase() === email.trim().toLowerCase())) {
        const err = new Error('A user with this email address already exists.');
        err.status = 400;
        throw err;
      }

      const newUser = {
        _id: 'user_' + Math.random().toString(36).substr(2, 9),
        name,
        email,
        role,
        department,
        managerId: role === 'Employee' ? managerId : undefined
      };

      users.push(newUser);
      setDB('goalsync_users', users);

      // Add to audit trail
      addAuditLog('user_registration', newUser, null, { email, role });

      return {
        data: newUser,
        status: 201,
        statusText: 'Created',
        headers: {},
        config
      };
    }

    // --- 3. GET /api/admin/users ---
    if (url.endsWith('/api/admin/users') && method.toLowerCase() === 'get') {
      // Map and populate manager name/details for employees
      const populatedUsers = users.map(u => {
        if (u.role === 'Employee' && u.managerId) {
          const manager = users.find(m => m._id === u.managerId);
          return {
            ...u,
            managerId: manager ? { _id: manager._id, name: manager.name, role: manager.role, department: manager.department } : null
          };
        }
        return u;
      });

      return {
        data: populatedUsers,
        status: 200,
        statusText: 'OK',
        headers: {},
        config
      };
    }

    // --- 4. GET /api/admin/audit-logs ---
    if (url.endsWith('/api/admin/audit-logs') && method.toLowerCase() === 'get') {
      return {
        data: auditLogs,
        status: 200,
        statusText: 'OK',
        headers: {},
        config
      };
    }

    // --- 5. GET /api/admin/escalations ---
    if (url.endsWith('/api/admin/escalations') && method.toLowerCase() === 'get') {
      return {
        data: escalations,
        status: 200,
        statusText: 'OK',
        headers: {},
        config
      };
    }

    // --- 6. PUT /api/admin/goals/:id/unlock ---
    if (url.includes('/api/admin/goals/') && url.endsWith('/unlock') && method.toLowerCase() === 'put') {
      const currentUser = getCurrentUser();
      const parts = url.split('/');
      // URL pattern: http://localhost:5000/api/admin/goals/:goalId/unlock
      const goalId = parts[parts.indexOf('goals') + 1];

      const goalIndex = goals.findIndex(g => g._id === goalId);
      if (goalIndex === -1) {
        const err = new Error('Goal not found.');
        err.status = 404;
        throw err;
      }

      const previousStatus = goals[goalIndex].status;
      goals[goalIndex].status = 'Draft';
      setDB('goalsync_goals', goals);

      // Audit Trail
      addAuditLog('goal_unlocked', currentUser, previousStatus, 'Draft');

      return {
        data: { message: 'Goal sheet unlocked successfully' },
        status: 200,
        statusText: 'OK',
        headers: {},
        config
      };
    }

    // --- 7. GET /api/goals (Employee view own goals) ---
    if (url.endsWith('/api/goals') && method.toLowerCase() === 'get') {
      const currentUser = getCurrentUser();
      if (!currentUser) {
        const err = new Error('Not authorized.');
        err.status = 401;
        throw err;
      }

      const userGoals = goals.filter(g => g.employeeId === currentUser._id);
      return {
        data: userGoals,
        status: 200,
        statusText: 'OK',
        headers: {},
        config
      };
    }

    // --- 8. POST /api/goals (Create goal) ---
    if (url.endsWith('/api/goals') && method.toLowerCase() === 'post') {
      const currentUser = getCurrentUser();
      if (!currentUser) {
        const err = new Error('Not authorized.');
        err.status = 401;
        throw err;
      }

      const { title, description, thrustArea, uom, target, weightage, deadline, quarter } = body;
      const newGoal = {
        _id: 'goal_' + Math.random().toString(36).substr(2, 9),
        title,
        description,
        thrustArea,
        uom,
        target: Number(target),
        weightage: Number(weightage),
        deadline,
        quarter,
        status: 'Draft',
        achievement: 0,
        employeeId: currentUser._id
      };

      goals.push(newGoal);
      setDB('goalsync_goals', goals);

      addAuditLog('goal_created', currentUser, null, { title, weightage });

      return {
        data: newGoal,
        status: 201,
        statusText: 'Created',
        headers: {},
        config
      };
    }

    // --- 9. POST /api/goals/submit (Submit whole sheet) ---
    if (url.endsWith('/api/goals/submit') && method.toLowerCase() === 'post') {
      const currentUser = getCurrentUser();
      if (!currentUser) {
        const err = new Error('Not authorized.');
        err.status = 401;
        throw err;
      }

      // Update all draft and rejected goals of this employee to 'Submitted'
      let updated = false;
      const updatedGoals = goals.map(g => {
        if (g.employeeId === currentUser._id && (g.status === 'Draft' || g.status === 'Rejected')) {
          updated = true;
          return { ...g, status: 'Submitted' };
        }
        return g;
      });

      setDB('goalsync_goals', updatedGoals);
      addAuditLog('goal_sheet_submission', currentUser, 'Draft', 'Submitted');

      return {
        data: { message: 'Goal Sheet submitted successfully' },
        status: 200,
        statusText: 'OK',
        headers: {},
        config
      };
    }

    // --- 10. GET /api/goals/team (Manager view team goals) ---
    if (url.endsWith('/api/goals/team') && method.toLowerCase() === 'get') {
      const currentUser = getCurrentUser();
      if (!currentUser) {
        const err = new Error('Not authorized.');
        err.status = 401;
        throw err;
      }

      // Find employees reporting to this manager
      const reportingEmployees = users.filter(u => u.managerId === currentUser._id);
      const empIds = reportingEmployees.map(e => e._id);

      // Find and populate goals
      const teamGoals = goals
        .filter(g => empIds.includes(g.employeeId))
        .map(g => {
          const emp = reportingEmployees.find(e => e._id === g.employeeId);
          return {
            ...g,
            employeeId: emp ? { _id: emp._id, name: emp.name, role: emp.role, department: emp.department } : null
          };
        });

      return {
        data: teamGoals,
        status: 200,
        statusText: 'OK',
        headers: {},
        config
      };
    }

    // --- 11. PUT /api/goals/:id (Update single goal - employee or manager) ---
    if (url.includes('/api/goals/') && method.toLowerCase() === 'put') {
      const currentUser = getCurrentUser();
      if (!currentUser) {
        const err = new Error('Not authorized.');
        err.status = 401;
        throw err;
      }

      const parts = url.split('/');
      const goalId = parts[parts.length - 1];

      const goalIndex = goals.findIndex(g => g._id === goalId);
      if (goalIndex === -1) {
        const err = new Error('Goal not found.');
        err.status = 404;
        throw err;
      }

      const targetGoal = goals[goalIndex];
      const previousValue = { ...targetGoal };

      // Update fields depending on role
      if (currentUser.role === 'Employee') {
        if (body.achievement !== undefined) targetGoal.achievement = Number(body.achievement);
        if (body.progressStatus !== undefined) targetGoal.progressStatus = body.progressStatus;
        
        addAuditLog('goal_progress_updated', currentUser, previousValue.achievement, targetGoal.achievement);
      } else {
        // Manager or Admin approval/rejection or weightage update
        if (body.status !== undefined) targetGoal.status = body.status;
        if (body.managerFeedback !== undefined) targetGoal.managerFeedback = body.managerFeedback;
        if (body.weightage !== undefined) targetGoal.weightage = Number(body.weightage);

        addAuditLog('goal_status_updated', currentUser, previousValue.status, targetGoal.status);
      }

      goals[goalIndex] = targetGoal;
      setDB('goalsync_goals', goals);

      return {
        data: targetGoal,
        status: 200,
        statusText: 'OK',
        headers: {},
        config
      };
    }

    // --- 12. DELETE /api/goals/:id (Delete single goal) ---
    if (url.includes('/api/goals/') && method.toLowerCase() === 'delete') {
      const currentUser = getCurrentUser();
      if (!currentUser) {
        const err = new Error('Not authorized.');
        err.status = 401;
        throw err;
      }

      const parts = url.split('/');
      const goalId = parts[parts.length - 1];

      const goalIndex = goals.findIndex(g => g._id === goalId);
      if (goalIndex === -1) {
        const err = new Error('Goal not found.');
        err.status = 404;
        throw err;
      }

      const deletedGoal = goals[goalIndex];
      const filteredGoals = goals.filter(g => g._id !== goalId);
      setDB('goalsync_goals', filteredGoals);

      addAuditLog('goal_deleted', currentUser, deletedGoal, null);

      return {
        data: { message: 'Goal deleted successfully' },
        status: 200,
        statusText: 'OK',
        headers: {},
        config
      };
    }

    // Default error for unhandled endpoints
    throw new Error(`Unhandled mock API route: ${method} ${url}`);
  } catch (error) {
    console.error('Mock API Error:', error);
    const status = error.status || 400;
    const axiosError = new Error(error.message || 'Request failed');
    axiosError.response = {
      data: { message: error.message || 'Request failed' },
      status: status,
      statusText: status === 401 ? 'Unauthorized' : (status === 404 ? 'Not Found' : 'Bad Request'),
      headers: {},
      config
    };
    throw axiosError;
  }
};

console.log('✨ GoalSync frontend-only Demo Mock API active. Backend requests are simulated locally in localStorage!');
