
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FAQS } from '../constants.tsx';

const Support: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="p-4 space-y-6 pb-24">
      <div className="w-full flex justify-between items-center">
        <button onClick={() => navigate(-1)} className="p-3 bg-slate-800 rounded-full">
          <i className="fas fa-arrow-left"></i>
        </button>
        <h2 className="text-xl font-bold">Centro de Ajuda</h2>
        <div className="w-10"></div>
      </div>

      <div className="bg-slate-800/40 p-6 rounded-3xl border border-white/5 space-y-4">
        <p className="text-xs text-slate-400 font-bold uppercase tracking-widest text-center">Precisa de falar connosco?</p>
        <div className="grid grid-cols-2 gap-4">
          <a 
            href="https://wa.me/244926558691" 
            target="_blank" 
            rel="noreferrer"
            className="bg-emerald-600/90 p-5 rounded-2xl flex flex-col items-center gap-2 shadow-lg shadow-emerald-900/30 transition-transform active:scale-95"
          >
            <i className="fab fa-whatsapp text-3xl"></i>
            <span className="font-bold text-xs">WhatsApp</span>
          </a>
          <a 
            href="mailto:hdtalcostat@gmail.com" 
            className="bg-blue-600/90 p-5 rounded-2xl flex flex-col items-center gap-2 shadow-lg shadow-blue-900/30 transition-transform active:scale-95"
          >
            <i className="fas fa-envelope text-3xl"></i>
            <span className="font-bold text-xs">E-mail</span>
          </a>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center gap-3 px-2">
          <div className="h-10 w-1 bg-emerald-500 rounded-full"></div>
          <h3 className="font-black text-lg uppercase tracking-tight">Perguntas Frequentes (FAQ)</h3>
        </div>
        
        <div className="space-y-3">
          {FAQS.map((faq, idx) => (
            <details key={idx} className="group bg-slate-800/30 rounded-2xl overflow-hidden border border-white/5 transition-all">
              <summary className="p-5 cursor-pointer font-bold text-sm flex justify-between items-center list-none hover:bg-slate-700/30">
                <span className="pr-4">{faq.q}</span>
                <i className="fas fa-plus text-xs text-emerald-400 transition-transform group-open:rotate-45"></i>
              </summary>
              <div className="px-5 pb-5 text-slate-400 text-xs leading-relaxed font-medium">
                <div className="pt-3 border-t border-white/5 italic">
                  {faq.a}
                </div>
              </div>
            </details>
          ))}
        </div>
      </div>

      <div className="pt-6">
        <button onClick={() => navigate('/')} className="w-full py-4 rounded-xl bg-slate-800 font-black text-xs uppercase tracking-widest border border-white/5 hover:bg-slate-700 transition-all">
          VOLTAR AO INÍCIO
        </button>
      </div>
    </div>
  );
};

export default Support;
