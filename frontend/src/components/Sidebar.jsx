import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { LogOut, Target, CheckCircle, BarChart2, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Sidebar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="w-64 bg-white border-r border-gray-200 flex flex-col justify-between h-screen">
      <div className="px-6 py-8">
        <div className="flex items-center space-x-2 text-primary-600 mb-8">
          <Target className="w-8 h-8" />
          <span className="text-2xl font-bold">GoalSync</span>
        </div>
        <nav className="space-y-2">
          <a href="#" className="flex items-center space-x-3 px-3 py-2 bg-primary-50 text-primary-700 rounded-lg font-medium">
            <BarChart2 className="w-5 h-5" />
            <span>Dashboard</span>
          </a>
          {user?.role !== 'Admin' && (
            <a href="#" className="flex items-center space-x-3 px-3 py-2 text-gray-600 hover:bg-gray-50 hover:text-gray-900 rounded-lg font-medium transition-colors">
              <Target className="w-5 h-5" />
              <span>My Goals</span>
            </a>
          )}
          {(user?.role === 'Manager' || user?.role === 'Admin') && (
            <a href="#" className="flex items-center space-x-3 px-3 py-2 text-gray-600 hover:bg-gray-50 hover:text-gray-900 rounded-lg font-medium transition-colors">
              <Users className="w-5 h-5" />
              <span>Team Analytics</span>
            </a>
          )}
          {user?.role === 'Admin' && (
            <a href="#" className="flex items-center space-x-3 px-3 py-2 text-gray-600 hover:bg-gray-50 hover:text-gray-900 rounded-lg font-medium transition-colors">
              <CheckCircle className="w-5 h-5" />
              <span>Goal Cycles</span>
            </a>
          )}
        </nav>
      </div>
      <div className="p-4 border-t border-gray-200">
        <div className="flex items-center space-x-3 mb-4 px-2">
          <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold">
            {user?.name?.charAt(0)}
          </div>
          <div>
            <p className="text-sm font-medium text-gray-900">{user?.name}</p>
            <p className="text-xs text-gray-500">{user?.role}</p>
          </div>
        </div>
        <button 
          onClick={handleLogout}
          className="flex items-center space-x-2 text-gray-500 hover:text-gray-700 w-full px-2 py-2 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <LogOut className="w-5 h-5" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
