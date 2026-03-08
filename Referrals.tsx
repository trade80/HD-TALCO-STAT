
import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { useNavigate } from 'react-router-dom';
import { getStoredUsers, saveUsers, setCurrentSession } from '../utils/storage';

interface ReferralsProps {
  user: User;
  onUpdateUser: (user: User) => void;
}

const Referrals: React.FC<ReferralsProps> = ({ user, onUpdateUser }) => {
  const navigate = useNavigate();
  const [inviteCodeInput, setInviteCodeInput] = useState('');
  const [team, setTeam] = useState<User[]>([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [copySuccess, setCopySuccess] = useState(false);

  // O código do utilizador é derivado e imutável
  const myInviteCode = user.phone.slice(-6).toUpperCase() + user.id.slice(0, 4);

  useEffect(() => {
    const allUsers = getStoredUsers();
    // Filtra membros da equipa (pessoas convidadas por este utilizador)
    const myTeam = allUsers.filter(u => u.referredBy === user.id);
    setTeam(myTeam);
  }, [user.id]);

  const handleCopyMyCode = () => {
    navigator.clipboard.writeText(myInviteCode);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  const handleApplyInviteCode = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (user.referredBy) {
      setError('Você já utilizou um código de convite.');
      return;
    }

    if (inviteCodeInput === myInviteCode) {
      setError('Não pode utilizar o seu próprio código.');
      return;
    }

    const allUsers = getStoredUsers();
    // Tenta encontrar o "Padrinho" pelo código
    const sponsor = allUsers.find(u => {
      const code = u.phone.slice(-6).toUpperCase() + u.id.slice(0, 4);
      return code === inviteCodeInput.trim().toUpperCase();
    });

    if (!sponsor) {
      setError('Código de convite inválido ou inexistente.');
      return;
    }

    // Vincula o utilizador ao padrinho de forma permanente
    const updatedUser: User = { ...user, referredBy: sponsor.id };
    
    // Atualiza no storage
    const users = allUsers.map(u => u.id === user.id ? updatedUser : u);
    saveUsers(users);
    
    // Atualiza estado local e sessão
    onUpdateUser(updatedUser);
    setCurrentSession(updatedUser);
    setSuccess(`Código de ${sponsor.name} aplicado com sucesso!`);
    setInviteCodeInput('');
  };

  return (
    <div className="p-4 space-y-6 pb-24">
      <div className="w-full flex justify-between items-center">
        <button onClick={() => navigate(-1)} className="p-3 bg-slate-800 rounded-full">
          <i className="fas fa-arrow-left"></i>
        </button>
        <h2 className="text-xl font-bold">Menu Convidado</h2>
        <div className="w-10"></div>
      </div>

      {/* Secção: Meu Código */}
      <div className="bg-blue-600/20 border border-blue-400/30 p-6 rounded-3xl text-center space-y-3">
        <p className="text-xs font-black text-blue-400 uppercase tracking-widest">O Teu Código de Convite</p>
        <div className="text-3xl font-black font-mono text-white select-all">{myInviteCode}</div>
        <button 
          onClick={handleCopyMyCode}
          className={`w-full py-3 rounded-xl font-black text-xs transition-all ${copySuccess ? 'bg-emerald-600' : 'bg-blue-600 shadow-lg shadow-blue-900/40'}`}
        >
          {copySuccess ? 'COPIADO COM SUCESSO!' : 'COPIAR MEU CÓDIGO'}
        </button>
      </div>

      {/* Secção: Colar Código (Apenas se ainda não tiver padrinho) */}
      <div className="glass-effect p-6 rounded-3xl space-y-4 border border-white/5">
        <h3 className="font-bold flex items-center gap-2 text-emerald-400">
          <i className="fas fa-gift"></i>
          Ganhar Bónus de Equipa
        </h3>
        
        {user.referredBy ? (
          <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-xl flex items-center gap-3">
            <i className="fas fa-check-circle text-emerald-500"></i>
            <p className="text-xs text-slate-300 font-bold">Código de convite já vinculado. Você faz parte de uma equipa oficial.</p>
          </div>
        ) : (
          <form onSubmit={handleApplyInviteCode} className="space-y-3">
            <p className="text-[10px] text-slate-400 font-bold uppercase">Tens um código? Cola aqui abaixo:</p>
            <input 
              type="text"
              value={inviteCodeInput}
              onChange={e => setInviteCodeInput(e.target.value)}
              placeholder="Ex: 558691ADMI"
              className="w-full bg-slate-900 border border-white/10 p-4 rounded-xl text-center font-mono font-bold focus:ring-2 focus:ring-emerald-500 outline-none uppercase"
            />
            {error && <p className="text-red-400 text-[10px] font-bold text-center">{error}</p>}
            {success && <p className="text-emerald-400 text-[10px] font-bold text-center">{success}</p>}
            <button type="submit" className="w-full bg-slate-800 hover:bg-slate-700 py-3 rounded-xl font-black text-xs transition-all">
              VINCULAR AGORA
            </button>
          </form>
        )}
      </div>

      {/* Secção: Membros da Equipa */}
      <div className="space-y-4">
        <h3 className="font-bold flex items-center gap-2">
          <i className="fas fa-users text-blue-400"></i>
          Minha Equipa ({team.length})
        </h3>

        {team.length > 0 ? (
          <div className="grid gap-3">
            {team.map(member => (
              <div key={member.id} className="bg-slate-800/40 p-4 rounded-2xl border border-white/5 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center font-bold text-emerald-400">
                    {member.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-bold text-sm">{member.name}</p>
                    <p className="text-[10px] text-slate-500">{member.phone}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs font-black text-emerald-400">VIP {member.vipLevel}</p>
                  <p className="text-[9px] text-slate-500 uppercase">Ativo</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="bg-slate-800/20 border border-white/5 p-8 rounded-3xl text-center text-slate-500 opacity-50">
              <i className="fas fa-user-friends text-4xl mb-2"></i>
              <p className="text-xs font-bold">Sem membros reais ainda.</p>
            </div>

            {/* Exemplo de Membros (Visual) */}
            <div className="space-y-2">
              <p className="text-[10px] text-slate-500 font-black uppercase ml-1">Exemplo de Membros Ativos:</p>
              <div className="bg-slate-800/10 p-4 rounded-2xl border border-white/5 flex justify-between items-center blur-[1px]">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-slate-700"></div>
                  <div className="h-4 w-24 bg-slate-700 rounded"></div>
                </div>
                <div className="h-4 w-12 bg-emerald-900 rounded"></div>
              </div>
              <div className="bg-slate-800/10 p-4 rounded-2xl border border-white/5 flex justify-between items-center blur-[1px]">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-slate-700"></div>
                  <div className="h-4 w-24 bg-slate-700 rounded"></div>
                </div>
                <div className="h-4 w-12 bg-emerald-900 rounded"></div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="pt-8">
        <button onClick={() => navigate('/')} className="w-full py-4 border border-white/10 bg-white/5 font-black text-xs tracking-widest uppercase rounded-xl hover:bg-white/10 transition-all">
          VOLTAR AO INÍCIO
        </button>
      </div>
    </div>
  );
};

export default Referrals;
