
import React, { useState } from 'react';
import { User, DepositRequest } from '../types';
import { useNavigate } from 'react-router-dom';
import { BANK_ACCOUNTS } from '../constants.tsx';
import { saveDeposits, getStoredDeposits } from '../utils/storage';

interface DepositProps {
  user: User;
}

const Deposit: React.FC<DepositProps> = ({ user }) => {
  const navigate = useNavigate();
  const [selectedBank, setSelectedBank] = useState<typeof BANK_ACCOUNTS[0] | null>(null);
  const [amount, setAmount] = useState('');
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [copyStatus, setCopyStatus] = useState<string | null>(null);

  const handleCopyIBAN = (iban: string) => {
    navigator.clipboard.writeText(iban);
    setCopyStatus(iban);
    setTimeout(() => setCopyStatus(null), 2000);
  };

  const handleDeposit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBank) {
      setError('Selecione um banco para depósito.');
      return;
    }
    const val = Number(amount);
    if (val <= 0) {
      setError('Introduza um valor válido.');
      return;
    }

    const newRequest: DepositRequest = {
      id: Date.now().toString(),
      userId: user.id,
      userPhone: user.phone,
      amount: val,
      bank: selectedBank.bank,
      status: 'pending',
      timestamp: Date.now()
    };

    const deposits = getStoredDeposits();
    saveDeposits([...deposits, newRequest]);
    
    setSuccess('Comprovativo enviado com sucesso! Aguarde a verificação IA.');
    setAmount('');
    setError('');
  };

  return (
    <div className="p-4 space-y-6">
      <div className="w-full flex justify-between items-center">
        <button onClick={() => navigate(-1)} className="p-3 bg-slate-800 rounded-full">
          <i className="fas fa-arrow-left"></i>
        </button>
        <h2 className="text-xl font-bold">Menu Depósito</h2>
        <div className="w-10"></div>
      </div>

      <div className="bg-emerald-600/20 p-6 rounded-3xl border border-emerald-500/30">
        <h3 className="font-bold flex items-center gap-2 mb-4">
          <i className="fas fa-university"></i>
          Contas (Clique para Copiar)
        </h3>
        <div className="grid gap-3">
          {BANK_ACCOUNTS.map(acc => (
            <div 
              key={acc.id}
              className={`p-4 rounded-xl text-left transition-all border flex flex-col gap-2 ${
                selectedBank?.id === acc.id ? 'bg-emerald-600/40 border-emerald-400' : 'bg-slate-900/80 border-white/5'
              }`}
            >
              <div className="flex justify-between items-center">
                <span className="font-black text-sm uppercase">{acc.bank}</span>
                <button 
                  onClick={() => {
                    setSelectedBank(acc);
                    handleCopyIBAN(acc.iban);
                  }}
                  className={`px-3 py-1 rounded-lg text-[10px] font-black transition-all ${
                    copyStatus === acc.iban ? 'bg-white text-emerald-600' : 'bg-emerald-600 text-white'
                  }`}
                >
                  {copyStatus === acc.iban ? 'COPIADO!' : 'COPIAR IBAN'}
                </button>
              </div>
              
              <div className="bg-black/20 p-2 rounded font-mono text-xs overflow-hidden h-8 flex items-center text-slate-400">
                {copyStatus === acc.iban ? acc.iban : '•••• •••• •••• •••• •••• •'}
              </div>
            </div>
          ))}
        </div>
      </div>

      <form onSubmit={handleDeposit} className="glass-effect p-6 rounded-3xl space-y-6">
        {error && <div className="bg-red-500/20 text-red-200 p-3 rounded-lg text-xs border border-red-500">{error}</div>}
        {success && <div className="bg-emerald-500/20 text-emerald-200 p-3 rounded-lg text-xs border border-emerald-500">{success}</div>}

        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-300 uppercase">Valor do Depósito</label>
          <div className="relative">
            <input 
              type="number"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-xl p-4 pl-12 focus:ring-2 focus:ring-emerald-500 outline-none font-bold"
              placeholder="0"
              required
            />
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 font-black text-xs">KZ</span>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-300 uppercase">Enviar Comprovativo</label>
          <div className="border-2 border-dashed border-white/10 rounded-xl p-8 flex flex-col items-center justify-center bg-slate-900/50 hover:bg-slate-900 transition-colors cursor-pointer relative">
            <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" />
            <i className="fas fa-cloud-upload-alt text-4xl text-emerald-500 mb-2"></i>
            <p className="text-[10px] text-slate-400 font-bold">CLIQUE PARA CARREGAR IMAGEM</p>
          </div>
        </div>

        <button 
          type="submit"
          disabled={!selectedBank}
          className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed font-black py-4 rounded-xl transition-all shadow-lg shadow-emerald-900/40 uppercase text-xs tracking-widest"
        >
          NOTIFICAR DEPÓSITO
        </button>
      </form>

      <div className="pt-4 flex gap-4">
        <button onClick={() => navigate(-1)} className="flex-1 py-4 rounded-xl bg-slate-800 font-bold text-xs">VOLTAR</button>
        <button onClick={() => navigate('/')} className="flex-1 py-4 rounded-xl bg-blue-600 font-bold text-xs">AVANÇAR</button>
      </div>
    </div>
  );
};

export default Deposit;
