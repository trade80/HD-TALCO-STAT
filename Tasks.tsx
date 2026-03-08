
import React, { useState, useEffect } from 'react';
import { User, Ad } from '../types';
import { VIP_PLANS } from '../constants.tsx';
import { setCurrentSession, getStoredAds } from '../utils/storage';
import { useNavigate } from 'react-router-dom';

interface TasksProps {
  user: User;
  onUpdateUser: (user: User) => void;
}

const Tasks: React.FC<TasksProps> = ({ user, onUpdateUser }) => {
  const navigate = useNavigate();
  const [spinning, setSpinning] = useState(false);
  const [spinCount, setSpinCount] = useState(0);
  const [message, setMessage] = useState('');
  const [showGold, setShowGold] = useState(false);
  const [rewardClaimable, setRewardClaimable] = useState(false);
  const [ads, setAds] = useState<Ad[]>([]);

  useEffect(() => {
    setAds(getStoredAds().filter(a => a.active));
  }, []);

  const today = new Date().toISOString().split('T')[0];
  const isCompleted = user.lastTaskDate === today;
  const currentPlan = VIP_PLANS.find(p => p.level === user.vipLevel) || { level: 0, cost: 0, dailyProfit: 100, taskCount: 4 };

  const handleSpin = () => {
    if (spinning || isCompleted || spinCount >= 4) return;

    setSpinning(true);
    setMessage('Sincronizando IA...');
    setShowGold(false);

    setTimeout(() => {
      setSpinning(false);
      setSpinCount(prev => prev + 1);
      setShowGold(true);
      setMessage(`Você encontrou uma pedra de ouro! (${spinCount + 1}/4)`);
      
      if (spinCount + 1 >= 4) {
        setRewardClaimable(true);
        setMessage('Tarefa concluída! Clique para resgatar seu ouro.');
      }
    }, 5000);
  };

  const handleClaimReward = () => {
    const profit = currentPlan.dailyProfit;
    const updatedUser: User = {
      ...user,
      balance: user.balance + profit,
      todayEarnings: profit,
      lastTaskDate: today,
      tasksCompleted: (user.tasksCompleted || 0) + 1
    };
    onUpdateUser(updatedUser);
    setCurrentSession(updatedUser);
    setRewardClaimable(false);
    setMessage('Ganhos resgatados com sucesso!');
  };

  return (
    <div className="p-4 flex flex-col items-center min-h-[80vh]">
      <div className="w-full flex justify-between items-center mb-4">
        <button onClick={() => navigate(-1)} className="p-3 bg-slate-800 rounded-full">
          <i className="fas fa-arrow-left"></i>
        </button>
        <h2 className="text-xl font-bold text-center">Tarefas do Dia</h2>
        <div className="w-10"></div>
      </div>

      {/* Task Monitor */}
      <div className="w-full bg-emerald-600/10 border border-emerald-500/20 py-2 rounded-xl mb-6 overflow-hidden relative">
        <div className="whitespace-nowrap flex animate-[marquee_20s_linear_infinite]">
          {ads.map(ad => (
            <span key={ad.id} className="mx-10 text-[10px] font-black text-emerald-400 uppercase tracking-widest flex items-center gap-2">
              <i className="fas fa-star text-[8px]"></i> {ad.content}
            </span>
          ))}
        </div>
      </div>

      <div className="glass-effect rounded-3xl p-8 w-full text-center mb-8 shadow-2xl">
        <div className="relative w-64 h-64 mx-auto mb-6 flex items-center justify-center">
          <div className={`absolute inset-0 rounded-full border-8 border-emerald-500/30 bg-slate-800 ${spinning ? 'spinning' : ''}`}>
             <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-full h-1 bg-white/10 rotate-45"></div>
                <div className="w-full h-1 bg-white/10 rotate-90"></div>
                <div className="w-full h-1 bg-white/10 -rotate-45"></div>
             </div>
          </div>
          <button 
            onClick={handleSpin}
            disabled={spinning || isCompleted || spinCount >= 4}
            className={`z-10 w-24 h-24 rounded-full flex flex-col items-center justify-center font-black text-white transition-all transform active:scale-90 shadow-2xl ${
              isCompleted ? 'bg-slate-600 opacity-50' : 'bg-emerald-600 hover:bg-emerald-500'
            }`}
          >
            <i className={`fas fa-sync-alt mb-1 text-xl ${spinning ? 'animate-spin' : ''}`}></i>
            <span className="text-[10px]">GIRAR</span>
          </button>
        </div>

        {showGold && (
          <div className="flex justify-center gap-2 mb-4 animate-bounce">
            <i className="fas fa-gem text-yellow-500 text-3xl"></i>
            <i className="fas fa-gem text-yellow-500 text-3xl"></i>
            <i className="fas fa-gem text-yellow-500 text-3xl"></i>
          </div>
        )}

        <p className="text-sm font-bold min-h-[3rem] italic text-slate-200">
          {message || (isCompleted ? 'Tarefa Finalizada! Volte às 00h.' : 'Clique na roda para girar 4x')}
        </p>
        
        {!isCompleted && !rewardClaimable && (
          <div className="mt-4 flex justify-center gap-2">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className={`w-3 h-3 rounded-full transition-all duration-500 ${i <= spinCount ? 'bg-emerald-500 scale-125' : 'bg-slate-700'}`}></div>
            ))}
          </div>
        )}

        {rewardClaimable && (
          <button 
            onClick={handleClaimReward}
            className="mt-6 w-full bg-yellow-500 hover:bg-yellow-400 text-slate-900 font-black py-4 rounded-xl animate-pulse transition-all shadow-lg shadow-yellow-900/40"
          >
            RESGATAR SEU OURO
          </button>
        )}
      </div>

      <div className="w-full bg-slate-800/40 p-6 rounded-3xl space-y-4 border border-white/5">
        <h3 className="font-bold flex items-center gap-2 text-emerald-400">
          <i className="fas fa-info-circle"></i>
          Regras IA HD TALCO
        </h3>
        <ul className="text-[11px] text-slate-400 space-y-2 font-medium">
          <li>• Clica na roda para girar 4x para concluir o ciclo.</li>
          <li>• Cada clique requer 5 segundos para processar.</li>
          <li>• O ouro aparece após a conclusão de cada giro.</li>
          <li>• Tarefas resetam pontualmente às 00:00h da manhã.</li>
        </ul>
      </div>

      <div className="mt-auto pt-8 w-full">
        <button onClick={() => navigate('/')} className="w-full bg-blue-600/20 border border-blue-500/30 py-4 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-blue-600 transition-all">
          AVANÇAR PARA INÍCIO
        </button>
      </div>

      <style>{`
        @keyframes marquee {
          0% { transform: translateX(100%); }
          100% { transform: translateX(-100%); }
        }
      `}</style>
    </div>
  );
};

export default Tasks;
