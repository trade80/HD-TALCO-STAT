
import React, { useEffect, useState } from 'react';
import { User, Ad } from '../types';
import { useNavigate } from 'react-router-dom';
import { getStoredAds } from '../utils/storage';

interface HomeProps {
  user: User;
  onLogout: () => void;
}

const Home: React.FC<HomeProps> = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [ads, setAds] = useState<Ad[]>([]);

  useEffect(() => {
    setAds(getStoredAds().filter(a => a.active));
  }, []);

  const today = new Date().toISOString().split('T')[0];
  const hasPendingTasks = user.lastTaskDate !== today;

  return (
    <div className="p-4 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center bg-slate-800/50 p-4 rounded-2xl border border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-emerald-500 flex items-center justify-center font-bold text-xl">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h3 className="font-bold text-lg">{user.name}</h3>
            <p className="text-slate-400 text-xs">{user.phone}</p>
          </div>
        </div>
        <button onClick={onLogout} className="text-slate-400 hover:text-red-400 transition-colors">
          <i className="fas fa-sign-out-alt text-xl"></i>
        </button>
      </div>

      {/* Daily Notification */}
      {hasPendingTasks && (
        <div className="bg-emerald-500 text-white p-4 rounded-2xl flex items-center gap-4 animate-pulse">
          <i className="fas fa-exclamation-circle text-2xl"></i>
          <div>
            <p className="font-bold text-sm">Tarefas Disponíveis!</p>
            <p className="text-[10px] opacity-90">Você ainda não realizou suas tarefas diárias.</p>
          </div>
          <button 
            onClick={() => navigate('/tasks')}
            className="ml-auto bg-white text-emerald-600 px-4 py-1 rounded-full text-xs font-bold whitespace-nowrap"
          >
            Fazer Agora
          </button>
        </div>
      )}

      {/* Ad Board - Monitor de Anúncios */}
      <div className="bg-blue-600/20 border border-blue-400/30 p-4 rounded-2xl overflow-hidden relative min-h-[60px] flex items-center">
        <div className="absolute left-0 top-0 bottom-0 px-3 bg-blue-600/40 backdrop-blur-md flex items-center z-10 border-r border-blue-400/30">
          <i className="fas fa-bullhorn text-blue-300"></i>
        </div>
        <div className="whitespace-nowrap overflow-hidden w-full pl-8">
           <div className="inline-block animate-[marquee_25s_linear_infinite]">
             {ads.length > 0 ? ads.map(ad => (
               <span key={ad.id} className="mx-12 text-sm font-bold text-blue-100 uppercase tracking-tight">
                 • {ad.content}
               </span>
             )) : (
               <span className="mx-12 text-sm font-bold text-blue-400">
                 HD TALCO-STAT • INVESTIMENTO INTELIGENTE IA • BEM-VINDO
               </span>
             )}
           </div>
        </div>
      </div>

      {/* Main Balance Card */}
      <div className="glass-effect rounded-3xl p-6 relative overflow-hidden group shadow-2xl border-white/5">
        <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform">
          <i className="fas fa-wallet text-9xl"></i>
        </div>
        <p className="text-slate-300 text-sm font-medium">Saldo Principal</p>
        <h2 className="text-4xl font-black mt-1 mb-4 flex items-baseline gap-2">
          {user.balance.toLocaleString()} 
          <span className="text-xl text-emerald-400 font-bold tracking-tighter">KZ</span>
        </h2>
        
        <div className="grid grid-cols-2 gap-4 mt-6">
          <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
            <p className="text-slate-400 text-[10px] uppercase font-black mb-1">Renda Hoje</p>
            <p className="text-xl font-bold text-emerald-400">+{user.todayEarnings.toLocaleString()} KZ</p>
          </div>
          <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
            <p className="text-slate-400 text-[10px] uppercase font-black mb-1">Nível VIP</p>
            <p className="text-xl font-bold text-blue-400">VIP {user.vipLevel}</p>
          </div>
        </div>
      </div>

      {/* Invite Friends Section */}
      <button 
        onClick={() => navigate('/referrals')}
        className="w-full bg-slate-800/40 p-5 rounded-2xl border border-white/5 flex items-center justify-between hover:bg-slate-800 transition-colors"
      >
        <div className="flex items-center gap-4">
          <div className="bg-blue-600/20 p-3 rounded-xl">
             <i className="fas fa-users-viewfinder text-blue-400 text-xl"></i>
          </div>
          <div className="text-left">
            <p className="text-[10px] text-slate-500 uppercase font-black">Menu Convidado</p>
            <p className="font-black text-blue-400">Gere Lucros em Equipa</p>
          </div>
        </div>
        <i className="fas fa-chevron-right text-slate-600"></i>
      </button>

      {/* Action Grid */}
      <div className="grid grid-cols-2 gap-4">
        <button 
          onClick={() => navigate('/deposit')}
          className="bg-emerald-600 p-6 rounded-2xl flex flex-col items-center gap-3 transition-transform hover:scale-[1.02] active:scale-95 shadow-lg shadow-emerald-900/30"
        >
          <div className="bg-white/20 p-3 rounded-xl"><i className="fas fa-plus-circle text-2xl"></i></div>
          <span className="font-bold">Depósito</span>
        </button>
        <button 
          onClick={() => navigate('/withdraw')}
          className="bg-blue-600 p-6 rounded-2xl flex flex-col items-center gap-3 transition-transform hover:scale-[1.02] active:scale-95 shadow-lg shadow-blue-900/30"
        >
          <div className="bg-white/20 p-3 rounded-xl"><i className="fas fa-arrow-up text-2xl"></i></div>
          <span className="font-bold">Saque</span>
        </button>
      </div>

      {/* Extra Menus */}
      <div className="space-y-3 pb-8">
        <button onClick={() => navigate('/vip')} className="w-full bg-slate-800/40 p-4 rounded-xl flex items-center justify-between border border-white/5"><div className="flex items-center gap-3"><i className="fas fa-award text-yellow-500"></i><span className="font-bold">Planos de Ativos</span></div><i className="fas fa-chevron-right text-slate-500"></i></button>
        <button onClick={() => navigate('/tasks')} className="w-full bg-slate-800/40 p-4 rounded-xl flex items-center justify-between border border-white/5"><div className="flex items-center gap-3"><i className="fas fa-spinner text-emerald-400"></i><span className="font-bold">Tarefas Diárias</span></div><i className="fas fa-chevron-right text-slate-500"></i></button>
        {!user.isAdmin && <button onClick={() => navigate('/history')} className="w-full bg-slate-800/40 p-4 rounded-xl flex items-center justify-between border border-white/5"><div className="flex items-center gap-3"><i className="fas fa-history text-blue-400"></i><span className="font-bold">Histórico Financeiro</span></div><i className="fas fa-chevron-right text-slate-500"></i></button>}
      </div>

      <style>{`
        @keyframes marquee {
          0% { transform: translateX(100%); }
          100% { transform: translateX(-150%); }
        }
      `}</style>
    </div>
  );
};

export default Home;
