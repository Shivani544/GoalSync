import { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Trash2, Lock, Edit3, CheckCircle, AlertTriangle, HelpCircle } from 'lucide-react';

const EmployeeView = ({ user }) => {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSheetSubmitted, setIsSheetSubmitted] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [thrustArea, setThrustArea] = useState('Operational');
  const [uom, setUom] = useState('Numeric Min');
  const [target, setTarget] = useState('');
  const [weightage, setWeightage] = useState('');
  const [quarter, setQuarter] = useState('Q1');
  const [deadline, setDeadline] = useState('');

  // Active Quarter Simulation
  const getActiveQuarter = () => {
    const month = new Date().getMonth() + 1; // 1-12
    if (month === 7) return 'Q1';
    if (month === 10) return 'Q2';
    if (month === 1) return 'Q3';
    if (month === 3 || month === 4) return 'Q4';
    return 'Any (Window Inactive)';
  };

  const fetchGoals = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const { data } = await axios.get('http://localhost:5000/api/goals', config);
      setGoals(data);
      const isSub = data.some(g => g.status === 'Submitted' || g.status === 'Approved');
      setIsSheetSubmitted(isSub);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, []);

  // Validation Rules
  const handleAddGoal = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Rule 1: Max 8 goals
    if (goals.length >= 8) {
      setError('Validation Error: Maximum of 8 goals per employee allowed.');
      return;
    }

    // Rule 2: Duplicate Title
    const duplicate = goals.some(g => g.title.toLowerCase() === title.toLowerCase());
    if (duplicate) {
      setError('Validation Error: A goal with this title already exists.');
      return;
    }

    // Rule 3: Min Weightage = 10%
    if (Number(weightage) < 10) {
      setError('Validation Error: Minimum weightage per goal must be 10%.');
      return;
    }

    // Rule 4: Total weightage check
    const currentTotal = goals.reduce((sum, g) => sum + g.weightage, 0);
    if (currentTotal + Number(weightage) > 100) {
      setError(`Validation Error: Total weightage cannot exceed 100%. Currently at ${currentTotal}%.`);
      return;
    }

    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const { data } = await axios.post('http://localhost:5000/api/goals', {
        title, description, thrustArea, uom, target: Number(target), weightage: Number(weightage), deadline, quarter
      }, config);
      
      setGoals([...goals, data]);
      setSuccess('Goal successfully created as Draft.');
      setShowAddForm(false);
      // Reset Form
      setTitle(''); setDescription(''); setTarget(''); setWeightage(''); setDeadline('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create goal');
    }
  };

  // Submit Goal Sheet Workflow
  const handleSubmitGoalSheet = async () => {
    setError('');
    setSuccess('');

    const totalWeightage = goals.reduce((sum, g) => sum + g.weightage, 0);
    if (totalWeightage !== 100) {
      setError(`Submission Error: Total weightage across all goals must equal exactly 100%. Current sum: ${totalWeightage}%`);
      return;
    }

    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      await axios.post('http://localhost:5000/api/goals/submit', {}, config);
      setSuccess('Goal Sheet submitted successfully to your Manager!');
      setIsSheetSubmitted(true);
      fetchGoals();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit sheet');
    }
  };

  // Delete Goal
  const handleDelete = async (id) => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      await axios.delete(`http://localhost:5000/api/goals/${id}`, config);
      setGoals(goals.filter(g => g._id !== id));
      setSuccess('Goal deleted.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete goal');
    }
  };

  // Edit achievement (Quarterly check-in)
  const handleUpdateProgress = async (id, actual, status) => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      await axios.put(`http://localhost:5000/api/goals/${id}`, {
        achievement: Number(actual),
        progressStatus: status
      }, config);
      fetchGoals();
      setSuccess('Progress updated successfully!');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update progress');
    }
  };

  // Render UoM visual progress percentage
  const getProgressPercent = (goal) => {
    const { uom, target, achievement } = goal;
    if (!target) return 0;
    let pct = 0;
    if (uom === 'Numeric Min' || uom === 'Percentage') {
      pct = (achievement / target) * 100;
    } else if (uom === 'Numeric Max') {
      pct = achievement > 0 ? (target / achievement) * 100 : 0;
    } else if (uom === 'Zero-based') {
      pct = achievement === 0 ? 100 : 0;
    } else {
      pct = achievement >= target ? 100 : 50;
    }
    return Math.min(Math.max(Math.round(pct), 0), 100);
  };

  if (loading) return <div className="text-center py-10 text-gray-500">Loading Goal Sheets...</div>;

  return (
    <div className="space-y-6">
      {/* Alert Notices */}
      {error && <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg flex items-center space-x-2"><AlertTriangle className="w-5 h-5"/><span>{error}</span></div>}
      {success && <div className="p-4 bg-green-50 border border-green-200 text-green-700 rounded-lg flex items-center space-x-2"><CheckCircle className="w-5 h-5"/><span>{success}</span></div>}

      <div className="flex justify-between items-center bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Goal Sheet Cycle (Current: {getActiveQuarter()})</h2>
          <p className="text-sm text-gray-500 mt-1">Total Goals Created: {goals.length} | Weightage Sum: {goals.reduce((sum, g) => sum + g.weightage, 0)}%</p>
        </div>
        <div className="flex space-x-4">
          {!isSheetSubmitted && (
            <>
              <button 
                onClick={() => setShowAddForm(!showAddForm)}
                className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg font-medium shadow-sm transition flex items-center space-x-2"
              >
                <Plus className="w-4 h-4"/>
                <span>Add Goal</span>
              </button>
              <button 
                onClick={handleSubmitGoalSheet}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium shadow-sm transition"
              >
                Submit Goal Sheet
              </button>
            </>
          )}
          {isSheetSubmitted && (
            <span className="bg-blue-100 text-blue-800 text-xs px-3 py-1.5 rounded-full font-bold uppercase tracking-wider flex items-center space-x-1.5">
              <Lock className="w-3.5 h-3.5"/>
              <span>Goal Sheet Locked</span>
            </span>
          )}
        </div>
      </div>

      {showAddForm && (
        <form onSubmit={handleAddGoal} className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-4">
          <h3 className="font-bold text-gray-800 border-b pb-2">New Goal Configuration</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Goal Title</label>
              <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm"/>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Description</label>
              <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} className="mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm"/>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Thrust Area</label>
              <select value={thrustArea} onChange={(e) => setThrustArea(e.target.value)} className="mt-1 block w-full px-3 py-2 border rounded-md shadow-sm sm:text-sm">
                <option value="Operational">Operational</option>
                <option value="Financial">Financial</option>
                <option value="Customer Focus">Customer Focus</option>
                <option value="Learning & Growth">Learning & Growth</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Unit of Measurement (UoM)</label>
              <select value={uom} onChange={(e) => setUom(e.target.value)} className="mt-1 block w-full px-3 py-2 border rounded-md shadow-sm sm:text-sm">
                <option value="Numeric Min">Numeric Min (Higher is better)</option>
                <option value="Numeric Max">Numeric Max (Lower is better)</option>
                <option value="Percentage">Percentage</option>
                <option value="Timeline">Timeline</option>
                <option value="Zero-based">Zero-based</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Target Value</label>
              <input type="number" required value={target} onChange={(e) => setTarget(e.target.value)} className="mt-1 block w-full px-3 py-2 border rounded-md shadow-sm sm:text-sm"/>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Weightage (%)</label>
              <input type="number" required value={weightage} onChange={(e) => setWeightage(e.target.value)} className="mt-1 block w-full px-3 py-2 border rounded-md shadow-sm sm:text-sm"/>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Quarter</label>
              <select value={quarter} onChange={(e) => setQuarter(e.target.value)} className="mt-1 block w-full px-3 py-2 border rounded-md shadow-sm sm:text-sm">
                <option value="Q1">Q1 (July)</option>
                <option value="Q2">Q2 (October)</option>
                <option value="Q3">Q3 (January)</option>
                <option value="Q4">Q4 (March/April)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Deadline</label>
              <input type="date" required value={deadline} onChange={(e) => setDeadline(e.target.value)} className="mt-1 block w-full px-3 py-2 border rounded-md shadow-sm sm:text-sm"/>
            </div>
          </div>
          <button type="submit" className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg font-medium shadow-sm transition">
            Save Draft Goal
          </button>
        </form>
      )}

      {/* Goals Display List */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Goal & Thrust Area</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quarter</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Weightage</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Target vs Actual</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Progress</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {goals.map((goal) => {
              const progressPct = getProgressPercent(goal);
              return (
                <tr key={goal._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-gray-900">{goal.title}</div>
                    <div className="text-xs text-gray-500">{goal.thrustArea} • {goal.uom}</div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">{goal.quarter}</td>
                  <td className="px-6 py-4 text-sm font-semibold text-gray-800">{goal.weightage}%</td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    <div className="font-medium">Target: {goal.target}</div>
                    <div className="text-xs text-gray-500">Actual: {goal.achievement}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-primary-600 h-2 rounded-full" style={{ width: `${progressPct}%` }}></div>
                    </div>
                    <span className="text-xs text-gray-600 font-medium">{progressPct}%</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      goal.status === 'Approved' ? 'bg-green-100 text-green-800' :
                      goal.status === 'Submitted' ? 'bg-blue-100 text-blue-800' :
                      goal.status === 'Rejected' ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {goal.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right text-sm font-medium">
                    {goal.status === 'Approved' && (
                      <div className="flex items-center justify-end space-x-2">
                        <input 
                          type="number"
                          placeholder="Actual"
                          className="w-16 px-1.5 py-0.5 border rounded text-xs"
                          onBlur={(e) => {
                            if (e.target.value) handleUpdateProgress(goal._id, e.target.value, progressPct >= 100 ? 'Completed' : 'On Track');
                          }}
                        />
                        <span className="text-xs text-gray-400">Update Actual</span>
                      </div>
                    )}
                    {goal.status === 'Draft' && (
                      <button onClick={() => handleDelete(goal._id)} className="text-red-600 hover:text-red-900">
                        <Trash2 className="w-4 h-4"/>
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default EmployeeView;
