
import React, { useState } from 'react';
import { User, WithdrawRequest } from '../types';
import { useNavigate } from 'react-router-dom';
import { getStoredWithdraws, saveWithdraws, setCurrentSession } from '../utils/storage';

interface WithdrawProps {
  user: User;
  onUpdateUser: (user: User) => void;
}

const Withdraw: React.FC<WithdrawProps> = ({ user, onUpdateUser }) => {
  const navigate = useNavigate();
  const [showIbanForm, setShowIbanForm] = useState(false);
  const [showWithdrawForm, setShowWithdrawForm] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);

  // Form states
  const [iban, setIban] = useState(user.iban || '');
  const [ibanName, setIbanName] = useState(user.ibanName || '');
  const [amount, setAmount] = useState('');
  const [withdrawPass, setWithdrawPass] = useState('');
  const [newWithdrawPass, setNewWithdrawPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleLinkIban = (e: React.FormEvent) => {
    e.preventDefault();
    if (!withdrawPass) {
      setError('Insira a senha de retirada para vincular.');
      return;
    }
    if (user.withdrawPassword && user.withdrawPassword !== withdrawPass) {
       setError('Senha de retirada incorreta.');
       return;
    }
    const updatedUser = { ...user, iban, ibanName, withdrawPassword: user.withdrawPassword || withdrawPass };
    onUpdateUser(updatedUser);
    setCurrentSession(updatedUser);
    setSuccess('IBAN vinculado com sucesso!');
    setShowIbanForm(false);
    setError('');
  };

  const handleRequestWithdraw = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(amount);
    if (!user.iban) {
      setError('Vincule um IBAN primeiro.');
      return;
    }
    if (val < 1000) {
      setError('Valor mínimo de saque é 1.000 KZ.');
      return;
    }
    if (val > user.balance) {
      setError('Saldo insuficiente.');
      return;
    }
    if (user.withdrawPassword !== withdrawPass) {
      setError('Senha de retirada incorreta.');
      return;
    }

    const newRequest: WithdrawRequest = {
      id: Date.now().toString(),
      userId: user.id,
      userPhone: user.phone,
      amount: val,
      iban: user.iban,
      status: 'pending',
      timestamp: Date.now()
    };

    const withdraws = getStoredWithdraws();
    saveWithdraws([...withdraws, newRequest]);

    const updatedUser = { ...user, balance: user.balance - val };
    onUpdateUser(updatedUser);
    setCurrentSession(updatedUser);

    setSuccess('Pedido de saque enviado! Aguarde aprovação.');
    setShowWithdrawForm(false);
    setAmount('');
    setWithdrawPass('');
    setError('');
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (newWithdrawPass !== confirmPass) {
      setError('As senhas não coincidem.');
      return;
    }
    const updatedUser = { ...user, withdrawPassword: newWithdrawPass };
    onUpdateUser(updatedUser);
    setCurrentSession(updatedUser);
    setSuccess('Senha de saque alterada!');
    setShowPasswordForm(false);
    setError('');
  };

  return (
    <div className="p-4 space-y-6">
      <div className="w-full flex justify-between items-center">
        <button onClick={() => navigate(-1)} className="p-3 bg-slate-800 rounded-full">
          <i className="fas fa-arrow-left"></i>
        </button>
        <h2 className="text-xl font-bold">Menu Saque</h2>
        <div className="w-10"></div>
      </div>

      <div className="glass-effect p-6 rounded-3xl">
        <p className="text-slate-400 text-sm">Disponível para Saque</p>
        <h3 className="text-3xl font-black text-emerald-400">{user.balance.toLocaleString()} KZ</h3>
      </div>

      {error && <div className="bg-red-500/20 text-red-200 p-4 rounded-xl text-sm border border-red-500">{error}</div>}
      {success && <div className="bg-emerald-500/20 text-emerald-200 p-4 rounded-xl text-sm border border-emerald-500">{success}</div>}

      <div className="grid gap-4">
        {/* Vincular IBAN */}
        {!showIbanForm ? (
          <button 
            onClick={() => { setShowIbanForm(true); setShowWithdrawForm(false); setShowPasswordForm(false); setError(''); }}
            className="w-full bg-slate-800/60 p-5 rounded-2xl flex items-center justify-between group hover:bg-slate-700/80 transition-all"
          >
            <div className="flex items-center gap-4">
              <div className="bg-blue-500/20 p-3 rounded-xl text-blue-400"><i className="fas fa-university text-xl"></i></div>
              <div className="text-left">
                <p className="font-bold">Vincular IBAN</p>
                <p className="text-xs text-slate-400">{user.iban ? 'IBAN Vinculado' : 'Configurar destino de pagamento'}</p>
              </div>
            </div>
            <i className="fas fa-plus text-slate-500 group-hover:text-blue-400"></i>
          </button>
        ) : (
          <form onSubmit={handleLinkIban} className="bg-slate-800/80 p-6 rounded-3xl space-y-4 animate-in fade-in zoom-in duration-300">
            <h4 className="font-bold">Dados Bancários</h4>
            <input 
              className="w-full bg-slate-900 border border-white/10 rounded-xl p-3 focus:outline-none focus:ring-1 focus:ring-blue-500"
              placeholder="Nome Completo do IBAN"
              value={ibanName}
              onChange={e => setIbanName(e.target.value)}
              required
            />
            <input 
              className="w-full bg-slate-900 border border-white/10 rounded-xl p-3 focus:outline-none focus:ring-1 focus:ring-blue-500"
              placeholder="Número do IBAN (21 dígitos)"
              value={iban}
              onChange={e => setIban(e.target.value)}
              required
            />
            <input 
              type="password"
              className="w-full bg-slate-900 border border-white/10 rounded-xl p-3 focus:outline-none focus:ring-1 focus:ring-blue-500"
              placeholder="Senha de Retirada"
              value={withdrawPass}
              onChange={e => setWithdrawPass(e.target.value)}
              required
            />
            <div className="flex gap-2">
              <button type="submit" className="flex-1 bg-blue-600 font-bold py-3 rounded-xl">Salvar</button>
              <button type="button" onClick={() => setShowIbanForm(false)} className="px-4 bg-slate-700 rounded-xl">Cancelar</button>
            </div>
          </form>
        )}

        {/* Solicitar Saque */}
        {!showWithdrawForm ? (
          <button 
            onClick={() => { setShowWithdrawForm(true); setShowIbanForm(false); setShowPasswordForm(false); setError(''); }}
            className="w-full bg-slate-800/60 p-5 rounded-2xl flex items-center justify-between group hover:bg-slate-700/80 transition-all"
          >
            <div className="flex items-center gap-4">
              <div className="bg-emerald-500/20 p-3 rounded-xl text-emerald-400"><i className="fas fa-money-bill-transfer text-xl"></i></div>
              <div className="text-left">
                <p className="font-bold">Realizar Saque</p>
                <p className="text-xs text-slate-400">Retirar saldo para sua conta</p>
              </div>
            </div>
            <i className="fas fa-chevron-right text-slate-500 group-hover:text-emerald-400"></i>
          </button>
        ) : (
          <form onSubmit={handleRequestWithdraw} className="bg-slate-800/80 p-6 rounded-3xl space-y-4 animate-in fade-in zoom-in duration-300">
            <h4 className="font-bold">Detalhes do Saque</h4>
            <div className="relative">
              <input 
                type="number"
                className="w-full bg-slate-900 border border-white/10 rounded-xl p-3 pl-12 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                placeholder="Valor do Saque"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                required
              />
              <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-slate-500 text-sm">KZ</span>
            </div>
            <input 
              type="password"
              className="w-full bg-slate-900 border border-white/10 rounded-xl p-3 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              placeholder="Senha de Retirada"
              value={withdrawPass}
              onChange={e => setWithdrawPass(e.target.value)}
              required
            />
            <div className="flex gap-2">
              <button type="submit" className="flex-1 bg-emerald-600 font-bold py-3 rounded-xl">Solicitar</button>
              <button type="button" onClick={() => setShowWithdrawForm(false)} className="px-4 bg-slate-700 rounded-xl">Cancelar</button>
            </div>
          </form>
        )}

        {/* Alterar Senha */}
        {!showPasswordForm ? (
          <button 
            onClick={() => { setShowPasswordForm(true); setShowIbanForm(false); setShowWithdrawForm(false); setError(''); }}
            className="w-full bg-slate-800/60 p-5 rounded-2xl flex items-center justify-between group hover:bg-slate-700/80 transition-all"
          >
            <div className="flex items-center gap-4">
              <div className="bg-red-500/20 p-3 rounded-xl text-red-400"><i className="fas fa-key text-xl"></i></div>
              <div className="text-left">
                <p className="font-bold">Alterar Senha de Saque</p>
                <p className="text-xs text-slate-400">Segurança da sua carteira</p>
              </div>
            </div>
            <i className="fas fa-cog text-slate-500 group-hover:text-red-400"></i>
          </button>
        ) : (
          <form onSubmit={handleChangePassword} className="bg-slate-800/80 p-6 rounded-3xl space-y-4 animate-in fade-in zoom-in duration-300">
            <h4 className="font-bold">Redefinir Senha</h4>
            <input 
              type="password"
              className="w-full bg-slate-900 border border-white/10 rounded-xl p-3 focus:outline-none focus:ring-1 focus:ring-red-500"
              placeholder="Nova Senha de Saque"
              value={newWithdrawPass}
              onChange={e => setNewWithdrawPass(e.target.value)}
              required
            />
            <input 
              type="password"
              className="w-full bg-slate-900 border border-white/10 rounded-xl p-3 focus:outline-none focus:ring-1 focus:ring-red-500"
              placeholder="Confirmar Nova Senha"
              value={confirmPass}
              onChange={e => setConfirmPass(e.target.value)}
              required
            />
            <div className="flex gap-2">
              <button type="submit" className="flex-1 bg-red-600 font-bold py-3 rounded-xl">Atualizar</button>
              <button type="button" onClick={() => setShowPasswordForm(false)} className="px-4 bg-slate-700 rounded-xl">Cancelar</button>
            </div>
          </form>
        )}
      </div>

      <div className="pt-8">
        <button onClick={() => navigate('/')} className="w-full py-4 rounded-xl border border-white/10 bg-white/5 font-bold hover:bg-white/10">
          VOLTAR AO PAINEL
        </button>
      </div>
    </div>
  );
};

export default Withdraw;
