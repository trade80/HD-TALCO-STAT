
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { User } from './types';
import { getCurrentSession, setCurrentSession, getStoredUsers, saveUsers } from './utils/storage';
import Login from './pages/Login';
import Home from './pages/Home';
import Tasks from './pages/Tasks';
import Withdraw from './pages/Withdraw';
import Deposit from './pages/Deposit';
import Support from './pages/Support';
import VIP from './pages/VIP';
import Admin from './pages/Admin';
import History from './pages/History';
import Referrals from './pages/Referrals';

const AppContent: React.FC = () => {
  const [user, setUser] = useState<User | null>(getCurrentSession());
  const navigate = useNavigate();
  const location = useLocation();

  const MASTER_ADMIN_PHONE = '926558691';

  // Inicializar Administrador Mestre se não existir
  useEffect(() => {
    const users = getStoredUsers();
    const existingAdmin = users.find(u => u.phone === MASTER_ADMIN_PHONE);
    
    if (!existingAdmin) {
      const admin: User = {
        id: 'master-admin-hd',
        phone: MASTER_ADMIN_PHONE,
        name: 'ADMINISTRADOR HD',
        password: 'admin',
        withdrawPassword: 'admin',
        balance: 20000,
        todayEarnings: 0,
        vipLevel: 8,
        isBanned: false,
        isAdmin: true,
        tasksCompleted: 0
      };
      saveUsers([...users, admin]);
    } else if (!existingAdmin.isAdmin || existingAdmin.balance < 20000) {
      // Garante que se já existir com o número, tenha os privilégios e saldo corretos
      const updated = users.map(u => u.phone === MASTER_ADMIN_PHONE ? { ...u, isAdmin: true, balance: Math.max(u.balance, 20000) } : u);
      saveUsers(updated);
    }
  }, []);

  const handleLogin = (loggedInUser: User) => {
    setUser(loggedInUser);
    setCurrentSession(loggedInUser);
    navigate('/');
  };

  const handleLogout = () => {
    setUser(null);
    setCurrentSession(null);
    navigate('/login');
  };

  const isAuthPage = location.pathname === '/login';

  if (!user && !isAuthPage) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen custom-gradient flex flex-col max-w-md mx-auto shadow-2xl relative overflow-hidden">
      {user && !isAuthPage && (
        <nav className="fixed bottom-0 w-full max-w-md bg-slate-900 border-t border-white/10 flex justify-around p-3 z-50">
          <button onClick={() => navigate('/')} className={`flex flex-col items-center ${location.pathname === '/' ? 'text-emerald-400' : 'text-slate-400'}`}>
            <i className="fas fa-home text-xl"></i>
            <span className="text-xs mt-1 font-bold">Início</span>
          </button>
          <button onClick={() => navigate('/tasks')} className={`flex flex-col items-center ${location.pathname === '/tasks' ? 'text-emerald-400' : 'text-slate-400'}`}>
            <i className="fas fa-tasks text-xl"></i>
            <span className="text-xs mt-1 font-bold">Tarefas</span>
          </button>
          <button onClick={() => navigate('/referrals')} className={`flex flex-col items-center ${location.pathname === '/referrals' ? 'text-emerald-400' : 'text-slate-400'}`}>
            <i className="fas fa-users text-xl"></i>
            <span className="text-xs mt-1 font-bold">Equipa</span>
          </button>
          
          {user.isAdmin ? (
            <button onClick={() => navigate('/admin')} className={`flex flex-col items-center ${location.pathname === '/admin' ? 'text-emerald-400' : 'text-slate-400'}`}>
              <i className="fas fa-user-shield text-xl"></i>
              <span className="text-xs mt-1 font-bold">Admin</span>
            </button>
          ) : (
            <>
              <button onClick={() => navigate('/vip')} className={`flex flex-col items-center ${location.pathname === '/vip' ? 'text-emerald-400' : 'text-slate-400'}`}>
                <i className="fas fa-gem text-xl"></i>
                <span className="text-xs mt-1 font-bold">Planos</span>
              </button>
              <button onClick={() => navigate('/support')} className={`flex flex-col items-center ${location.pathname === '/support' ? 'text-emerald-400' : 'text-slate-400'}`}>
                <i className="fas fa-headset text-xl"></i>
                <span className="text-xs mt-1 font-bold">Ajuda</span>
              </button>
            </>
          )}
        </nav>
      )}

      <div className={`flex-1 ${user ? 'pb-24' : ''}`}>
        <Routes>
          <Route path="/login" element={<Login onLogin={handleLogin} />} />
          <Route path="/" element={<Home user={user!} onLogout={handleLogout} />} />
          <Route path="/tasks" element={<Tasks user={user!} onUpdateUser={setUser} />} />
          <Route path="/withdraw" element={<Withdraw user={user!} onUpdateUser={setUser} />} />
          <Route path="/deposit" element={<Deposit user={user!} />} />
          <Route path="/support" element={<Support />} />
          <Route path="/vip" element={<VIP user={user!} onUpdateUser={setUser} />} />
          <Route path="/history" element={<History user={user!} />} />
          <Route path="/referrals" element={<Referrals user={user!} onUpdateUser={setUser} />} />
          <Route path="/admin" element={user?.isAdmin ? <Admin /> : <Navigate to="/" />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <HashRouter>
      <AppContent />
    </HashRouter>
  );
};

export default App;
