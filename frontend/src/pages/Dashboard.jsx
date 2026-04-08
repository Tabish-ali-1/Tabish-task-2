import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { logout, reset } from '../features/auth/authSlice';
import AdminDashboard from '../components/AdminDashboard';
import StudentDashboard from '../components/StudentDashboard';

function Dashboard() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  const onLogout = () => {
    dispatch(logout());
    dispatch(reset());
    navigate('/');
  };

  if (!user) {
    return null; // or a loading spinner
  }

  return (
    <div className="w-full min-h-screen bg-background text-text flex flex-col">
      <header className="w-full py-4 px-8 bg-surface border-b border-gray-800 flex justify-between items-center shadow-md z-10">
        <div className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <span className="text-primary pr-2 border-r border-gray-600">LMS</span>
            <span className="text-sm font-normal text-text-muted">Welcome, {user.user?.name} ({user.user?.role})</span>
        </div>
        <button 
          onClick={onLogout} 
          className="px-4 py-2 bg-gray-800 text-gray-200 hover:bg-gray-700 hover:text-white transition-colors rounded-md text-sm font-medium border border-gray-700">
          Sign out
        </button>
      </header>
      <main className="flex-1 w-full max-w-7xl mx-auto p-8 overflow-y-auto">
        {user.user?.role === 'admin' ? <AdminDashboard /> : <StudentDashboard />}
      </main>
    </div>
  );
}

export default Dashboard;
