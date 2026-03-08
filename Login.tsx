
import React, { useState } from 'react';
import { User } from '../types';
import { getStoredUsers, saveUsers } from '../utils/storage';

interface LoginProps {
  onLogin: (user: User) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [isRegister, setIsRegister] = useState(false);
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const users = getStoredUsers();

    if (isRegister) {
      if (users.find(u => u.phone === phone)) {
        setError('Este número já está registado.');
        return;
      }
      const newUser: User = {
        id: Date.now().toString(),
        phone,
        name,
        password,
        balance: 2000, // Sign-up bonus
        todayEarnings: 0,
        vipLevel: 0,
        isBanned: false,
        isAdmin: false,
        tasksCompleted: 0
      };
      saveUsers([...users, newUser]);
      onLogin(newUser);
    } else {
      const user = users.find(u => u.phone === phone && u.password === password);
      if (!user) {
        setError('Telefone ou senha incorretos.');
        return;
      }
      if (user.isBanned) {
        setError('Sua conta foi banida. Contacte o suporte.');
        return;
      }
      onLogin(user);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6">
      <div className="w-full text-center mb-10">
        <div className="inline-block p-4 rounded-full bg-emerald-500/20 mb-4">
          <i className="fas fa-microchip text-5xl text-emerald-400"></i>
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight text-white">HD <span className="text-emerald-400">TALCO-STAT</span></h1>
        <p className="text-slate-400 mt-2">Investimento Inteligente Automático</p>
      </div>

      <form onSubmit={handleSubmit} className="w-full glass-effect rounded-3xl p-8 space-y-6">
        <h2 className="text-2xl font-bold text-center mb-4">{isRegister ? 'Criar Conta' : 'Login Rigoroso'}</h2>
        
        {error && <div className="bg-red-500/20 border border-red-500 text-red-200 p-3 rounded-lg text-sm text-center font-semibold">{error}</div>}

        {isRegister && (
          <div className="space-y-1">
            <label className="text-sm font-medium text-slate-300 ml-1">Nome Completo</label>
            <div className="relative">
              <i className="fas fa-user absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"></i>
              <input 
                type="text" 
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full bg-slate-800/50 border border-white/10 rounded-xl py-3 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                placeholder="Introduza seu nome"
                required
              />
            </div>
          </div>
        )}

        <div className="space-y-1">
          <label className="text-sm font-medium text-slate-300 ml-1">Telefone</label>
          <div className="relative">
            <i className="fas fa-phone absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"></i>
            <input 
              type="tel" 
              value={phone}
              onChange={e => setPhone(e.target.value)}
              className="w-full bg-slate-800/50 border border-white/10 rounded-xl py-3 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
              placeholder="Número de telefone"
              required
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium text-slate-300 ml-1">Senha</label>
          <div className="relative">
            <i className="fas fa-lock absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"></i>
            <input 
              type="password" 
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full bg-slate-800/50 border border-white/10 rounded-xl py-3 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
              placeholder="Sua senha"
              required
            />
          </div>
        </div>

        <button 
          type="submit" 
          className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-4 rounded-xl shadow-lg shadow-emerald-900/40 transition-all transform active:scale-95"
        >
          {isRegister ? 'Cadastrar Agora' : 'Entrar no Sistema'}
        </button>

        <button 
          type="button" 
          onClick={() => setIsRegister(!isRegister)}
          className="w-full text-slate-400 hover:text-white transition-colors text-sm font-semibold"
        >
          {isRegister ? 'Já tem conta? Faça Login' : 'Ainda não tem conta? Cadastre-se'}
        </button>
      </form>

      <div className="mt-8 flex gap-4">
        <a href="https://wa.me/244926558691" target="_blank" className="bg-slate-800/80 p-3 rounded-full hover:bg-emerald-600 transition-all">
          <i className="fab fa-whatsapp text-white"></i>
        </a>
        <a href="mailto:hdtalcostat@gmail.com" className="bg-slate-800/80 p-3 rounded-full hover:bg-emerald-600 transition-all">
          <i className="fas fa-envelope text-white"></i>
        </a>
      </div>
    </div>
  );
};

export default Login;
