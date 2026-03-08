
import React, { useState } from 'react';
import { User } from '../types';
import { VIP_PLANS } from '../constants.tsx';
import { useNavigate } from 'react-router-dom';
import { setCurrentSession } from '../utils/storage';

interface VIPProps {
  user: User;
  onUpdateUser: (user: User) => void;
}

const VIP: React.FC<VIPProps> = ({ user, onUpdateUser }) => {
  const navigate = useNavigate();
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const handleUpgrade = (plan: typeof VIP_PLANS[0]) => {
    if (user.vipLevel >= plan.level) {
      setError(`Você já é VIP ${user.vipLevel} ou superior.`);
      return;
    }
    if (user.balance < plan.cost) {
      setError('Saldo insuficiente para adquirir este plano.');
      return;
    }

    const updatedUser: User = {
      ...user,
      balance: user.balance - plan.cost,
      vipLevel: plan.level
    };

    onUpdateUser(updatedUser);
    setCurrentSession(updatedUser);
    setSuccess(`Parabéns! Agora você é VIP ${plan.level}.`);
    setError('');
  };

  return (
    <div className="p-4 space-y-6">
      <div className="w-full flex justify-between items-center">
        <button onClick={() => navigate(-1)} className="p-3 bg-slate-800 rounded-full">
          <i className="fas fa-arrow-left"></i>
        </button>
        <h2 className="text-xl font-bold">Planos de Investimento</h2>
        <div className="w-10"></div>
      </div>

      {success && <div className="bg-emerald-500/20 text-emerald-200 p-4 rounded-xl text-sm border border-emerald-500">{success}</div>}
      {error && <div className="bg-red-500/20 text-red-200 p-4 rounded-xl text-sm border border-red-500">{error}</div>}

      <div className="grid gap-6">
        {VIP_PLANS.map(plan => (
          <div key={plan.level} className={`glass-effect rounded-3xl p-6 border-l-8 ${user.vipLevel >= plan.level ? 'border-emerald-500 opacity-80' : 'border-blue-500'}`}>
            <div className="flex justify-between items-start mb-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-slate-400">Plano de Ativos</span>
                <h3 className="text-3xl font-black italic">VIP {plan.level}</h3>
              </div>
              <div className="bg-white/10 p-2 rounded-xl">
                <i className="fas fa-gem text-blue-400 text-2xl"></i>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="space-y-1">
                <p className="text-xs text-slate-500">Investimento</p>
                <p className="font-bold text-lg">{plan.cost.toLocaleString()} KZ</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-slate-500">Lucro Diário</p>
                <p className="font-bold text-lg text-emerald-400">+{plan.dailyProfit.toLocaleString()} KZ</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-slate-500">Tarefas</p>
                <p className="font-bold text-lg">{plan.taskCount} Ouros</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-slate-500">Duração</p>
                <p className="font-bold text-lg">Vitalício</p>
              </div>
            </div>

            <button 
              onClick={() => handleUpgrade(plan)}
              disabled={user.vipLevel >= plan.level}
              className={`w-full py-4 rounded-xl font-black text-sm uppercase transition-all shadow-xl ${
                user.vipLevel >= plan.level ? 'bg-slate-700 text-slate-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-500 shadow-blue-900/40 transform active:scale-95'
              }`}
            >
              {user.vipLevel >= plan.level ? 'Plano Ativo' : `Ativar por ${plan.cost.toLocaleString()} KZ`}
            </button>
          </div>
        ))}
      </div>

      <div className="py-8 space-y-4">
         <button onClick={() => navigate('/tasks')} className="w-full py-4 bg-emerald-600 rounded-xl font-bold">AVANÇAR PARA TAREFAS</button>
         <button onClick={() => navigate('/')} className="w-full py-4 border border-white/10 rounded-xl font-bold">VOLTAR AO INÍCIO</button>
      </div>
    </div>
  );
};

export default VIP;
