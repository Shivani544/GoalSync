import { useState, useEffect } from 'react';
import axios from 'axios';
import { Lock, Unlock, Eye, Users, AlertTriangle, ShieldCheck, Download } from 'lucide-react';

const AdminView = ({ user }) => {
  const [users, setUsers] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [escalations, setEscalations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const fetchAdminData = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      
      const [resUsers, resLogs, resEsc] = await Promise.all([
        axios.get('http://localhost:5000/api/admin/users', config),
        axios.get('http://localhost:5000/api/admin/audit-logs', config),
        axios.get('http://localhost:5000/api/admin/escalations', config)
      ]);

      setUsers(resUsers.data);
      setAuditLogs(resLogs.data);
      setEscalations(resEsc.data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleUnlockGoal = async (goalId) => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      await axios.put(`http://localhost:5000/api/admin/goals/${goalId}/unlock`, {}, config);
      setSuccess('Goal sheet unlocked successfully for the employee!');
      fetchAdminData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to unlock goal');
    }
  };

  // CSV Report Generator
  const downloadCSV = () => {
    const headers = ['Employee Name', 'Action Type', 'Previous Value', 'New Value', 'Timestamp'];
    const rows = auditLogs.map(log => [
      log.userId?.name || 'N/A',
      log.action,
      JSON.stringify(log.previousValue) || 'N/A',
      JSON.stringify(log.newValue) || 'N/A',
      new Date(log.timestamp).toLocaleString()
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `goalsync_audit_report_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) return <div className="text-center py-10 text-gray-500">Loading corporate configurations...</div>;

  return (
    <div className="space-y-6">
      {success && <div className="p-4 bg-green-50 text-green-700 border border-green-200 rounded-lg">{success}</div>}
      {error && <div className="p-4 bg-red-50 text-red-700 border border-red-200 rounded-lg">{error}</div>}

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-primary-100 text-primary-600 rounded-lg">
            <Users className="w-6 h-6"/>
          </div>
          <div>
            <h3 className="text-gray-500 text-sm font-medium">Total Registered Users</h3>
            <p className="text-2xl font-bold text-gray-900 mt-1">{users.length}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-yellow-100 text-yellow-600 rounded-lg">
            <AlertTriangle className="w-6 h-6"/>
          </div>
          <div>
            <h3 className="text-gray-500 text-sm font-medium">Escalations Flagged</h3>
            <p className="text-2xl font-bold text-gray-900 mt-1">{escalations.length}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-green-100 text-green-600 rounded-lg">
            <ShieldCheck className="w-6 h-6"/>
          </div>
          <div>
            <h3 className="text-gray-500 text-sm font-medium">System Audit Logs</h3>
            <p className="text-2xl font-bold text-gray-900 mt-1">{auditLogs.length}</p>
          </div>
        </div>
      </div>

      {/* User Management & Cycle Unlock Tools */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Organizational Hierarchy</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">User</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">L1 Manager</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {users.map(u => (
                  <tr key={u._id} className="hover:bg-gray-50 text-sm">
                    <td className="px-4 py-2 font-medium text-gray-900">{u.name}<br/><span className="text-xs text-gray-500">{u.email}</span></td>
                    <td className="px-4 py-2">{u.role}</td>
                    <td className="px-4 py-2 text-gray-600">{u.managerId?.name || 'None Assigned'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Audit Log / Reporting Panel */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-4">
          <div className="flex justify-between items-center border-b pb-2">
            <h3 className="text-lg font-bold text-gray-900">Compliance & Audit Trail</h3>
            <button 
              onClick={downloadCSV}
              className="text-xs bg-primary-600 hover:bg-primary-700 text-white px-3 py-1.5 rounded-lg flex items-center space-x-1 font-semibold"
            >
              <Download className="w-3.5 h-3.5"/>
              <span>Export CSV</span>
            </button>
          </div>
          <div className="space-y-3 max-h-72 overflow-y-auto">
            {auditLogs.map((log) => (
              <div key={log._id} className="p-3 border rounded-lg bg-gray-50 text-xs flex justify-between items-center">
                <div>
                  <span className="font-bold text-gray-800 capitalize">{log.action.replace('_', ' ')}</span>
                  <p className="text-gray-500 mt-0.5">By: {log.userId?.name} ({log.userId?.role})</p>
                </div>
                <span className="text-gray-400">{new Date(log.timestamp).toLocaleTimeString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminView;
