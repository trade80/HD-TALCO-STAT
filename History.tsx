
import React, { useState, useEffect } from 'react';
import { User, DepositRequest, WithdrawRequest } from '../types';
import { useNavigate } from 'react-router-dom';
import { getStoredDeposits, getStoredWithdraws } from '../utils/storage';

interface HistoryProps {
  user: User;
}

const History: React.FC<HistoryProps> = ({ user }) => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'deposits' | 'withdraws'>('deposits');
  const [deposits, setDeposits] = useState<DepositRequest[]>([]);
  const [withdraws, setWithdraws] = useState<WithdrawRequest[]>([]);

  useEffect(() => {
    const allDeposits = getStoredDeposits();
    const allWithdraws = getStoredWithdraws();
    
    // Filtrar apenas os registros do usuário atual
    setDeposits(allDeposits.filter(d => d.userId === user.id));
    setWithdraws(allWithdraws.filter(w => w.userId === user.id));
  }, [user.id]);

  return (
    <div className="p-4 pb-20 space-y-6 min-h-screen">
      <div className="flex justify-between items-center">
        <button onClick={() => navigate(-1)} className="p-3 bg-slate-800 rounded-full">
          <i className="fas fa-arrow-left"></i>
        </button>
        <h2 className="text-xl font-bold">Meu Histórico</h2>
        <div className="w-10"></div>
      </div>

      <div className="flex bg-slate-800/80 p-1 rounded-xl gap-1">
        <button 
          onClick={() => setActiveTab('deposits')}
          className={`flex-1 py-3 rounded-lg text-xs font-black transition-all ${
            activeTab === 'deposits' ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-500 hover:text-white'
          }`}
        >
          DEPÓSITOS
        </button>
        <button 
          onClick={() => setActiveTab('withdraws')}
          className={`flex-1 py-3 rounded-lg text-xs font-black transition-all ${
            activeTab === 'withdraws' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:text-white'
          }`}
        >
          SAQUES
        </button>
      </div>

      <div className="space-y-4">
        {activeTab === 'deposits' ? (
          deposits.length === 0 ? (
            <div className="text-center py-20 text-slate-500">
              <i className="fas fa-wallet text-5xl mb-4 opacity-10"></i>
              <p>Nenhum histórico de depósito.</p>
            </div>
          ) : (
            deposits.slice().reverse().map(d => (
              <div key={d.id} className="bg-slate-800/40 p-5 rounded-2xl border border-white/5 space-y-2">
                <div className="flex justify-between items-center">
                  <span className={`text-[10px] font-black px-2 py-1 rounded ${
                    d.status === 'approved' ? 'bg-emerald-500 text-white' : 
                    d.status === 'rejected' ? 'bg-red-500 text-white' : 
                    'bg-yellow-500 text-slate-900'
                  }`}>
                    {d.status === 'pending' ? 'PENDENTE' : d.status === 'approved' ? 'APROVADO' : 'REJEITADO'}
                  </span>
                  <span className="text-[10px] text-slate-500">{new Date(d.timestamp).toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-end">
                  <div>
                    <p className="text-xs text-slate-400">{d.bank}</p>
                    <p className="text-xl font-black text-emerald-400">{d.amount.toLocaleString()} KZ</p>
                  </div>
                  {d.status === 'pending' && <i className="fas fa-clock text-yellow-500/50"></i>}
                </div>
              </div>
            ))
          )
        ) : (
          withdraws.length === 0 ? (
            <div className="text-center py-20 text-slate-500">
              <i className="fas fa-receipt text-5xl mb-4 opacity-10"></i>
              <p>Nenhum histórico de saque.</p>
            </div>
          ) : (
            withdraws.slice().reverse().map(w => (
              <div key={w.id} className="bg-slate-800/40 p-5 rounded-2xl border border-white/5 space-y-2">
                <div className="flex justify-between items-center">
                  <span className={`text-[10px] font-black px-2 py-1 rounded ${
                    w.status === 'approved' ? 'bg-emerald-500 text-white' : 
                    w.status === 'rejected' ? 'bg-red-500 text-white' : 
                    'bg-yellow-500 text-slate-900'
                  }`}>
                    {w.status === 'pending' ? 'PENDENTE' : w.status === 'approved' ? 'CONCLUÍDO' : 'REJEITADO'}
                  </span>
                  <span className="text-[10px] text-slate-500">{new Date(w.timestamp).toLocaleString()}</span>
                </div>
                <div>
                  <p className="text-xl font-black text-blue-400">{w.amount.toLocaleString()} KZ</p>
                  <p className="text-[10px] text-slate-500 font-mono mt-1 break-all">IBAN: {w.iban}</p>
                </div>
              </div>
            ))
          )
        )}
      </div>

      <div className="pt-8">
        <button onClick={() => navigate('/')} className="w-full py-4 rounded-xl border border-white/10 bg-white/5 font-bold hover:bg-white/10 transition-colors uppercase text-sm tracking-widest">
          VOLTAR AO INÍCIO
        </button>
      </div>
    </div>
  );
};

export default History;
