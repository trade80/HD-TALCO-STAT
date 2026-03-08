
import React, { useState, useEffect, useCallback } from 'react';
import { User, DepositRequest, WithdrawRequest, Ad } from '../types';
import { 
  getStoredUsers, saveUsers, 
  getStoredDeposits, saveDeposits, 
  getStoredWithdraws, saveWithdraws,
  getStoredAds, saveAds
} from '../utils/storage';

const Admin: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [deposits, setDeposits] = useState<DepositRequest[]>([]);
  const [withdraws, setWithdraws] = useState<WithdrawRequest[]>([]);
  const [ads, setAds] = useState<Ad[]>([]);

  const [activeTab, setActiveTab] = useState<'users' | 'deposits' | 'withdraws' | 'ads'>('users');
  const [searchTerm, setSearchTerm] = useState('');
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [newAdContent, setNewAdContent] = useState('');
  const [showCreateUser, setShowCreateUser] = useState(false);
  const [newUserForm, setNewUserForm] = useState({ phone: '', name: '', password: '' });

  const MASTER_ADMIN_PHONE = '926558691';

  const loadAllData = useCallback(() => {
    setUsers(getStoredUsers());
    setDeposits(getStoredDeposits());
    setWithdraws(getStoredWithdraws());
    setAds(getStoredAds());
  }, []);

  useEffect(() => {
    loadAllData();
  }, [loadAllData, activeTab]);

  // FUNÇÃO ELIMINAR UTILIZADOR (REFORMULADA - 100% FUNCIONAL)
  const handleDeleteUser = (id: string) => {
    if (window.confirm('AVISO CRÍTICO: Eliminar este utilizador permanentemente?')) {
      // 1. Obter dados frescos
      const currentUsers = getStoredUsers();
      
      // 2. Verificar se não é o Master Admin
      const target = currentUsers.find(u => u.id === id);
      if (target?.phone === MASTER_ADMIN_PHONE) {
        alert('ERRO: O Administrador Mestre não pode ser eliminado!');
        return false;
      }

      // 3. Filtrar e Salvar
      const updated = currentUsers.filter(u => u.id !== id);
      saveUsers(updated);

      // 4. Sincronizar UI
      setUsers(updated);
      setEditingUser(null);
      
      alert('Utilizador removido com sucesso de todos os registos.');
      return true;
    }
    return false;
  };

  const handleSaveUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingUser) {
      const allUsers = getStoredUsers();
      const updated = allUsers.map(u => u.id === editingUser.id ? editingUser : u);
      saveUsers(updated);
      setUsers(updated);
      setEditingUser(null);
      alert('Dados salvos com sucesso!');
    }
  };

  const handleToggleBan = (id: string) => {
    const allUsers = getStoredUsers();
    const target = allUsers.find(u => u.id === id);
    if (target?.phone === MASTER_ADMIN_PHONE) {
      alert('ERRO: Não pode banir o Administrador Mestre!');
      return;
    }
    const updated = allUsers.map(u => u.id === id ? { ...u, isBanned: !u.isBanned } : u);
    saveUsers(updated);
    setUsers(updated);
  };

  const handleApproveDeposit = (dep: DepositRequest) => {
    const allUsers = getStoredUsers();
    const updatedUsers = allUsers.map(u => u.id === dep.userId ? { ...u, balance: u.balance + dep.amount } : u);
    saveUsers(updatedUsers);
    
    const allDeps = getStoredDeposits();
    const updatedDeps = allDeps.map(d => d.id === dep.id ? { ...d, status: 'approved' as const } : d);
    saveDeposits(updatedDeps);
    loadAllData();
  };

  const handleRejectDeposit = (id: string) => {
    const allDeps = getStoredDeposits();
    const updatedDeps = allDeps.map(d => d.id === id ? { ...d, status: 'rejected' as const } : d);
    saveDeposits(updatedDeps);
    loadAllData();
  };

  const handleApproveWithdraw = (wid: WithdrawRequest) => {
    const allWids = getStoredWithdraws();
    const updatedWids = allWids.map(w => w.id === wid.id ? { ...w, status: 'approved' as const } : w);
    saveWithdraws(updatedWids);
    loadAllData();
  };

  const handleRejectWithdraw = (wid: WithdrawRequest) => {
    const allUsers = getStoredUsers();
    const updatedUsers = allUsers.map(u => u.id === wid.userId ? { ...u, balance: u.balance + wid.amount } : u);
    saveUsers(updatedUsers);

    const allWids = getStoredWithdraws();
    const updatedWids = allWids.map(w => w.id === wid.id ? { ...w, status: 'rejected' as const } : w);
    saveWithdraws(updatedWids);
    loadAllData();
  };

  const handleAddAd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdContent) return;
    const allAds = getStoredAds();
    const newAd: Ad = { id: Date.now().toString(), content: newAdContent, active: true };
    saveAds([...allAds, newAd]);
    setNewAdContent('');
    loadAllData();
  };

  const handleToggleAd = (id: string) => {
    const allAds = getStoredAds();
    const updated = allAds.map(a => a.id === id ? { ...a, active: !a.active } : a);
    saveAds(updated);
    setAds(updated);
  };

  const handleDeleteAd = (id: string) => {
    const allAds = getStoredAds();
    const updated = allAds.filter(a => a.id !== id);
    saveAds(updated);
    setAds(updated);
  };

  const filteredUsers = users.filter(u => 
    u.phone.includes(searchTerm) || 
    u.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-4 pb-20 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-black text-emerald-400 uppercase tracking-tighter">HD TALCO ADM</h2>
          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Painel de Gestão IA</p>
        </div>
        <button onClick={loadAllData} className="p-3 bg-emerald-600/20 text-emerald-400 rounded-full active:scale-90 transition-transform">
          <i className="fas fa-sync-alt"></i>
        </button>
      </div>

      <div className="flex bg-slate-800/80 p-1 rounded-xl overflow-x-auto gap-1 border border-white/5">
        {(['users', 'deposits', 'withdraws', 'ads'] as const).map(tab => (
          <button 
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 px-4 py-3 rounded-lg text-[10px] font-black transition-all ${activeTab === tab ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-500 hover:text-white'}`}
          >
            {tab === 'users' ? 'UTILIZADORES' : tab === 'deposits' ? 'DEPÓSITOS' : tab === 'withdraws' ? 'SAQUES' : 'MONITOR'}
          </button>
        ))}
      </div>

      {activeTab === 'users' && (
        <div className="space-y-4">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-xs"></i>
              <input 
                type="text" 
                placeholder="Pesquisar..."
                className="w-full bg-slate-900 border border-white/5 rounded-xl py-3 pl-10 pr-4 text-xs focus:ring-1 focus:ring-emerald-500 outline-none"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
            </div>
            <button onClick={() => setShowCreateUser(true)} className="px-5 bg-emerald-600 rounded-xl hover:bg-emerald-500 transition-colors">
              <i className="fas fa-user-plus text-xs"></i>
            </button>
          </div>

          <div className="space-y-3">
            {filteredUsers.map(u => (
              <div key={u.id} className="bg-slate-800/40 p-4 rounded-2xl border border-white/5 hover:border-emerald-500/30 transition-colors">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-bold text-sm flex items-center gap-2">
                      {u.name} 
                      {u.phone === MASTER_ADMIN_PHONE && <i className="fas fa-shield-halved text-emerald-400 text-[10px]"></i>}
                      {u.isAdmin && u.phone !== MASTER_ADMIN_PHONE && <i className="fas fa-crown text-yellow-500 text-[10px]"></i>}
                    </p>
                    <p className="text-[11px] text-slate-400 font-mono">{u.phone}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-black text-emerald-400">{u.balance.toLocaleString()} KZ</p>
                    <p className="text-[9px] font-black text-blue-400 uppercase tracking-tighter">VIP {u.vipLevel}</p>
                  </div>
                </div>
                <div className="flex gap-2 mt-4">
                  <button onClick={() => setEditingUser(u)} className="flex-1 bg-blue-600/20 text-blue-400 py-2.5 rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-blue-600 hover:text-white transition-all">EDITAR PERFIL</button>
                  {u.phone !== MASTER_ADMIN_PHONE && (
                    <button onClick={() => handleToggleBan(u.id)} className={`flex-1 py-2.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${u.isBanned ? 'bg-emerald-600 text-white' : 'bg-red-600/20 text-red-400 hover:bg-red-600 hover:text-white'}`}>
                      {u.isBanned ? 'REATIVAR' : 'BLOQUEAR'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tabs de Depósitos, Saques e Monitor (Ads) funcionam da mesma forma */}
      {activeTab === 'ads' && (
        <div className="space-y-4">
          <form onSubmit={handleAddAd} className="bg-slate-800/40 p-5 rounded-2xl border border-white/5 space-y-4 shadow-xl">
             <div className="flex items-center gap-2 text-blue-400">
               <i className="fas fa-bullhorn text-xs"></i>
               <p className="text-[10px] font-black uppercase tracking-widest">Publicar no Monitor</p>
             </div>
             <textarea 
               value={newAdContent}
               onChange={e => setNewAdContent(e.target.value)}
               className="w-full bg-slate-900 border border-white/5 p-4 rounded-xl text-xs min-h-[100px] outline-none focus:ring-1 focus:ring-blue-500"
               placeholder="Escreva a mensagem que todos os utilizadores verão no topo da página..."
             />
             <button type="submit" className="w-full bg-blue-600 hover:bg-blue-500 py-4 rounded-xl font-black text-xs uppercase tracking-widest shadow-lg shadow-blue-900/30 transition-all">ACTUALIZAR MONITOR</button>
          </form>

          <div className="space-y-3">
             {ads.map(ad => (
               <div key={ad.id} className="bg-slate-800/40 p-4 rounded-2xl border border-white/5 flex justify-between items-center gap-4 group">
                 <p className="text-[11px] font-medium text-slate-200 italic">"{ad.content}"</p>
                 <div className="flex gap-2 shrink-0">
                   <button onClick={() => handleToggleAd(ad.id)} className={`p-2 rounded-lg transition-all ${ad.active ? 'text-emerald-400 bg-emerald-400/10' : 'text-slate-500 bg-slate-500/10'}`}>
                     <i className={`fas fa-${ad.active ? 'eye' : 'eye-slash'}`}></i>
                   </button>
                   <button onClick={() => handleDeleteAd(ad.id)} className="p-2 rounded-lg text-red-400 bg-red-400/10 hover:bg-red-600 hover:text-white">
                     <i className="fas fa-trash"></i>
                   </button>
                 </div>
               </div>
             ))}
          </div>
        </div>
      )}

      {/* MODAL EDITAR PERFIL (100% FUNCIONAL E COMPLETO) */}
      {editingUser && (
        <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-xl p-6 flex items-center justify-center overflow-y-auto">
          <form onSubmit={handleSaveUser} className="glass-effect p-8 rounded-[2.5rem] w-full max-w-sm space-y-5 my-auto border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5)] animate-in fade-in zoom-in duration-300">
            <div className="text-center space-y-1 mb-4">
              <h3 className="text-xl font-black text-emerald-400 uppercase tracking-widest">Painel do Utilizador</h3>
              <p className="text-[9px] text-slate-500 font-bold uppercase">Gestão de dados e segurança</p>
            </div>
            
            <div className="space-y-1">
              <label className="text-[9px] text-slate-500 uppercase font-black ml-1">Identificação / Nome</label>
              <input value={editingUser.name} onChange={e => setEditingUser({...editingUser, name: e.target.value})} className="w-full bg-slate-900 border border-white/5 p-4 rounded-xl text-sm focus:ring-1 focus:ring-emerald-500 outline-none" />
            </div>

            <div className="grid grid-cols-2 gap-3">
               <div className="space-y-1">
                <label className="text-[9px] text-slate-500 uppercase font-black ml-1">Saldo (KZ)</label>
                <input type="number" value={editingUser.balance} onChange={e => setEditingUser({...editingUser, balance: Number(e.target.value)})} className="w-full bg-slate-900 border border-white/5 p-4 rounded-xl text-sm outline-none text-emerald-400 font-bold" />
              </div>
               <div className="space-y-1">
                <label className="text-[9px] text-slate-500 uppercase font-black ml-1">Nível Ativo (VIP)</label>
                <input type="number" min="0" max="8" value={editingUser.vipLevel} onChange={e => setEditingUser({...editingUser, vipLevel: Number(e.target.value)})} className="w-full bg-slate-900 border border-white/5 p-4 rounded-xl text-sm outline-none text-blue-400 font-bold" />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[9px] text-slate-500 uppercase font-black ml-1">IBAN de Pagamento</label>
              <input value={editingUser.iban || ''} onChange={e => setEditingUser({...editingUser, iban: e.target.value})} className="w-full bg-slate-900 border border-white/5 p-4 rounded-xl text-xs font-mono outline-none" placeholder="Sem IBAN vinculado" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[9px] text-slate-500 uppercase font-black ml-1">Senha de Entrada</label>
                <input value={editingUser.password} onChange={e => setEditingUser({...editingUser, password: e.target.value})} className="w-full bg-slate-900 border border-white/5 p-4 rounded-xl text-xs outline-none" />
              </div>
              <div className="space-y-1">
                <label className="text-[9px] text-slate-500 uppercase font-black ml-1">Senha de Saque</label>
                <input value={editingUser.withdrawPassword || ''} onChange={e => setEditingUser({...editingUser, withdrawPassword: e.target.value})} className="w-full bg-slate-900 border border-white/5 p-4 rounded-xl text-xs outline-none" placeholder="Não definida" />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-3 pt-4">
              <button type="submit" className="bg-emerald-600 hover:bg-emerald-500 py-4 rounded-xl font-black text-xs uppercase tracking-widest shadow-lg shadow-emerald-900/40 transition-all">SALVAR TUDO</button>
              <button type="button" onClick={() => setEditingUser(null)} className="bg-slate-800 hover:bg-slate-700 py-4 rounded-xl font-black text-xs uppercase tracking-widest transition-all">CANCELAR</button>
              
              {editingUser.phone !== MASTER_ADMIN_PHONE && (
                <button 
                  type="button" 
                  onClick={() => handleDeleteUser(editingUser.id)}
                  className="col-span-2 bg-red-600/10 text-red-500 border border-red-500/20 py-4 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all mt-2 hover:bg-red-600 hover:text-white"
                >
                  <i className="fas fa-trash-alt mr-2"></i> ELIMINAR UTILIZADOR PERMANENTEMENTE
                </button>
              )}
            </div>
          </form>
        </div>
      )}

      {/* Renderização condicional para outras tabs... */}
      {activeTab === 'deposits' && (
        <div className="space-y-4">
          {deposits.slice().reverse().map(d => (
            <div key={d.id} className="bg-slate-800/40 p-4 rounded-2xl border border-white/5">
              <div className="flex justify-between items-center mb-3">
                <span className="text-[10px] font-mono font-bold text-slate-300">{d.userPhone}</span>
                <span className={`text-[9px] font-black px-2 py-1 rounded ${d.status === 'approved' ? 'bg-emerald-500 text-white' : d.status === 'rejected' ? 'bg-red-500 text-white' : 'bg-yellow-500 text-slate-900'}`}>{d.status.toUpperCase()}</span>
              </div>
              <p className="text-xl font-black text-emerald-400">{d.amount.toLocaleString()} KZ</p>
              {d.status === 'pending' && (
                <div className="flex gap-2 mt-4">
                  <button onClick={() => handleApproveDeposit(d)} className="flex-1 bg-emerald-600 py-3 rounded-xl text-[10px] font-black uppercase">AUTORIZAR</button>
                  <button onClick={() => handleRejectDeposit(d.id)} className="flex-1 bg-red-600 py-3 rounded-xl text-[10px] font-black uppercase">REJEITAR</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {activeTab === 'withdraws' && (
        <div className="space-y-4">
          {withdraws.slice().reverse().map(w => (
            <div key={w.id} className="bg-slate-800/40 p-4 rounded-2xl border border-white/5">
              <div className="flex justify-between items-center mb-3">
                <span className="text-[10px] font-mono font-bold text-slate-300">{w.userPhone}</span>
                <span className={`text-[9px] font-black px-2 py-1 rounded ${w.status === 'approved' ? 'bg-emerald-500 text-white' : w.status === 'rejected' ? 'bg-red-500 text-white' : 'bg-yellow-500 text-slate-900'}`}>{w.status.toUpperCase()}</span>
              </div>
              <p className="text-xl font-black text-blue-400">{w.amount.toLocaleString()} KZ</p>
              <p className="text-[9px] font-mono text-slate-500 mt-2 break-all bg-black/20 p-2 rounded">{w.iban}</p>
              {w.status === 'pending' && (
                <div className="flex gap-2 mt-4">
                  <button onClick={() => handleApproveWithdraw(w)} className="flex-1 bg-blue-600 py-3 rounded-xl text-[10px] font-black uppercase">PAGAR</button>
                  <button onClick={() => handleRejectWithdraw(w)} className="flex-1 bg-red-600 py-3 rounded-xl text-[10px] font-black uppercase">REJEITAR</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Admin;
