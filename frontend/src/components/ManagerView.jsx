import { useState, useEffect } from 'react';
import axios from 'axios';
import { Check, X, AlertTriangle, Users, Target, CheckSquare, Edit } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const ManagerView = ({ user }) => {
  const [teamGoals, setTeamGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState('');
  const [selectedGoal, setSelectedGoal] = useState(null);
  const [editWeights, setEditWeights] = useState({});
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const fetchTeamGoals = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const { data } = await axios.get('http://localhost:5000/api/goals/team', config);
      setTeamGoals(data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeamGoals();
  }, []);

  const handleStatusChange = async (goalId, newStatus) => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const updatedData = { status: newStatus };
      if (newStatus === 'Rejected') {
        updatedData.managerFeedback = comment;
      }
      if (editWeights[goalId]) {
        updatedData.weightage = Number(editWeights[goalId]);
      }

      await axios.put(`http://localhost:5000/api/goals/${goalId}`, updatedData, config);
      setSuccess(`Goal ${newStatus.toLowerCase()} successfully!`);
      setComment('');
      setSelectedGoal(null);
      fetchTeamGoals();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update goal');
    }
  };

  // Compile team performance data for charts
  const getChartData = () => {
    const dataMap = {};
    teamGoals.forEach(g => {
      if (g.employeeId) {
        const empName = g.employeeId.name;
        if (!dataMap[empName]) {
          dataMap[empName] = { name: empName, actual: 0, target: 0 };
        }
        dataMap[empName].target += g.weightage;
        if (g.status === 'Approved') {
          const progressPct = g.target > 0 ? (g.achievement / g.target) : 0;
          dataMap[empName].actual += Math.round(g.weightage * Math.min(progressPct, 1));
        }
      }
    });
    return Object.values(dataMap);
  };

  if (loading) return <div className="text-center py-10 text-gray-500">Loading Team performance overview...</div>;

  return (
    <div className="space-y-6">
      {success && <div className="p-4 bg-green-50 text-green-700 border border-green-200 rounded-lg">{success}</div>}
      {error && <div className="p-4 bg-red-50 text-red-700 border border-red-200 rounded-lg">{error}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Team Analytics */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Team Execution Overview (Weightage Realized)</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={getChartData()}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="actual" fill="#10b981" name="Completed Weightage" radius={[4, 4, 0, 0]} />
                <Bar dataKey="target" fill="#e5e7eb" name="Assigned Target" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Action Items Panel */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-4">
          <h3 className="text-lg font-bold text-gray-900 border-b pb-2 flex items-center space-x-2">
            <CheckSquare className="w-5 h-5 text-primary-600"/>
            <span>Goals Awaiting L1 Review</span>
          </h3>
          <div className="space-y-3 overflow-y-auto max-h-64">
            {teamGoals.filter(g => g.status === 'Submitted').length === 0 ? (
              <p className="text-sm text-gray-500">No pending approvals.</p>
            ) : (
              teamGoals.filter(g => g.status === 'Submitted').map(goal => (
                <div key={goal._id} className="p-4 border rounded-lg bg-gray-50 flex justify-between items-center">
                  <div>
                    <h4 className="font-semibold text-sm text-gray-800">{goal.title}</h4>
                    <p className="text-xs text-gray-500 mt-1">Submitted by: {goal.employeeId?.name}</p>
                    <div className="mt-2 flex items-center space-x-2">
                      <span className="text-xs bg-primary-100 text-primary-800 px-2 py-0.5 rounded font-medium">Target: {goal.target}</span>
                      <span className="text-xs bg-gray-200 text-gray-800 px-2 py-0.5 rounded font-medium">Weight: {goal.weightage}%</span>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <button 
                      onClick={() => handleStatusChange(goal._id, 'Approved')}
                      className="bg-green-600 hover:bg-green-700 text-white p-2 rounded-lg transition"
                      title="Approve"
                    >
                      <Check className="w-4 h-4"/>
                    </button>
                    <button 
                      onClick={() => {
                        setSelectedGoal(goal);
                        setComment('');
                      }}
                      className="bg-red-600 hover:bg-red-700 text-white p-2 rounded-lg transition"
                      title="Reject"
                    >
                      <X className="w-4 h-4"/>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {selectedGoal && (
        <div className="bg-red-50 p-4 border border-red-200 rounded-lg space-y-3">
          <h4 className="font-bold text-red-900">Provide Rejection Reason for "{selectedGoal.title}"</h4>
          <textarea 
            required 
            placeholder="Type comment..." 
            value={comment} 
            onChange={(e) => setComment(e.target.value)}
            className="w-full p-2 border rounded-md text-sm bg-white"
          />
          <div className="flex space-x-3">
            <button 
              onClick={() => handleStatusChange(selectedGoal._id, 'Rejected')}
              className="bg-red-600 text-white px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-red-700"
            >
              Submit Rejection
            </button>
            <button 
              onClick={() => setSelectedGoal(null)}
              className="bg-gray-200 text-gray-800 px-3 py-1.5 rounded-lg text-xs hover:bg-gray-300"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Team Dashboard Status Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex items-center justify-between">
          <h3 className="font-bold text-gray-900">Total Team Goals Status & Tracking</h3>
        </div>
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employee Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Goal Title</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Target</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actual Achievement</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Weightage</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Workflow Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {teamGoals.map(g => (
              <tr key={g._id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 text-sm font-medium text-gray-900">{g.employeeId?.name || 'N/A'}</td>
                <td className="px-6 py-4 text-sm text-gray-900">
                  <div className="font-medium">{g.title}</div>
                  <div className="text-xs text-gray-500">{g.thrustArea}</div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-800">{g.target}</td>
                <td className="px-6 py-4 text-sm text-gray-800 font-semibold">{g.achievement}</td>
                <td className="px-6 py-4 text-sm font-semibold text-gray-800">
                  {g.status === 'Submitted' ? (
                    <div className="flex items-center space-x-2">
                      <input 
                        type="number"
                        className="w-16 px-1.5 py-0.5 border rounded text-xs"
                        defaultValue={g.weightage}
                        onChange={(e) => setEditWeights({ ...editWeights, [g._id]: e.target.value })}
                      />
                      <span className="text-xs text-gray-500">%</span>
                    </div>
                  ) : (
                    <span>{g.weightage}%</span>
                  )}
                </td>
                <td className="px-6 py-4">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                    g.status === 'Approved' ? 'bg-green-100 text-green-800' :
                    g.status === 'Submitted' ? 'bg-blue-100 text-blue-800' :
                    g.status === 'Rejected' ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'
                  }`}>
                    {g.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ManagerView;
