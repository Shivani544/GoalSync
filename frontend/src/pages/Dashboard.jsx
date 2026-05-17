import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import EmployeeView from '../components/EmployeeView';
import ManagerView from '../components/ManagerView';
import AdminView from '../components/AdminView';
import { Target, Users, ShieldAlert } from 'lucide-react';

const Dashboard = () => {
  const { user } = useContext(AuthContext);

  if (!user) return <div className="text-center py-10">Access Denied</div>;

  return (
    <div className="space-y-6">
      {/* Dynamic Header Banner */}
      <div className="bg-gradient-to-r from-primary-900 to-primary-700 p-8 rounded-2xl text-white shadow-md relative overflow-hidden">
        <div className="relative z-10">
          <span className="bg-primary-500 text-xs px-3 py-1 rounded-full font-bold uppercase tracking-wider">
            {user.role} Portal
          </span>
          <h1 className="text-3xl font-extrabold mt-3">Welcome back, {user.name}</h1>
          <p className="text-primary-100 text-sm mt-1.5 max-w-xl">
            Streamlining strategic corporate objectives, tracking key thrust areas, and optimizing cross-department performance tracking.
          </p>
        </div>
        <div className="absolute right-0 top-0 bottom-0 opacity-10 flex items-center pr-10">
          {user.role === 'Admin' && <ShieldAlert className="w-48 h-48" />}
          {user.role === 'Manager' && <Users className="w-48 h-48" />}
          {user.role === 'Employee' && <Target className="w-48 h-48" />}
        </div>
      </div>

      {/* Render Specific View based on User Role */}
      {user.role === 'Employee' && <EmployeeView user={user} />}
      {user.role === 'Manager' && <ManagerView user={user} />}
      {user.role === 'Admin' && <AdminView user={user} />}
    </div>
  );
};

export default Dashboard;
