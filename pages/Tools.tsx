
import React from 'react';
import Metronome from '../components/Metronome';
import Tuner from '../components/Tuner';
import { Music, Activity } from 'lucide-react';

const Tools: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-700 pb-16 transition-colors">
      <div className="text-center space-y-3">
        <h2 className="text-5xl font-black text-slate-900 dark:text-white tracking-tighter">Ferramentas Musicais</h2>
        <p className="text-slate-500 dark:text-slate-400 text-lg font-bold uppercase tracking-widest text-sm">Recursos essenciais para sua preparação ministerial.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-10">
        <section className="bg-white dark:bg-slate-900 rounded-[3.5rem] p-10 md:p-14 border border-slate-200 dark:border-slate-800 shadow-2xl shadow-slate-200/50 dark:shadow-none flex flex-col items-center text-center space-y-10 relative overflow-hidden transition-all duration-300">
          <div className="absolute top-0 right-0 p-12 opacity-[0.03] dark:opacity-[0.02] pointer-events-none transition-opacity">
            <Music size={280} />
          </div>
          <div className="w-20 h-20 bg-indigo-600 dark:bg-indigo-500 text-white rounded-[2rem] flex items-center justify-center shadow-2xl shadow-indigo-200 dark:shadow-none transition-transform hover:rotate-6">
            <Music size={40} />
          </div>
          <div>
            <h3 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Metrônomo Digital</h3>
            <p className="text-slate-500 dark:text-slate-400 mt-2 font-black uppercase tracking-widest text-xs">Mantenha a precisão no louvor.</p>
          </div>
          <div className="w-full">
            <Metronome />
          </div>
        </section>

        <section className="bg-white dark:bg-slate-900 rounded-[3.5rem] p-10 md:p-14 border border-slate-200 dark:border-slate-800 shadow-2xl shadow-slate-200/50 dark:shadow-none flex flex-col items-center text-center space-y-10 relative overflow-hidden transition-all duration-300">
          <div className="absolute top-0 right-0 p-12 opacity-[0.03] dark:opacity-[0.02] pointer-events-none transition-opacity">
            <Activity size={280} />
          </div>
          <div className="w-20 h-20 bg-emerald-500 dark:bg-emerald-600 text-white rounded-[2rem] flex items-center justify-center shadow-2xl shadow-emerald-200 dark:shadow-none transition-transform hover:-rotate-6">
            <Activity size={40} />
          </div>
          <div>
            <h3 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Afinador Digital</h3>
            <p className="text-slate-500 dark:text-slate-400 mt-2 font-black uppercase tracking-widest text-xs">Sintonize seu espírito e instrumento.</p>
          </div>
          <div className="w-full">
            <Tuner />
          </div>
        </section>
      </div>
      
      <div className="bg-indigo-900 dark:bg-indigo-950 rounded-[4rem] p-12 md:p-16 text-white overflow-hidden relative shadow-2xl shadow-indigo-200 dark:shadow-none transition-colors">
        <div className="relative z-10 grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h4 className="text-4xl font-black mb-6 tracking-tighter">Excelência para o Altíssimo.</h4>
            <p className="text-indigo-200 text-xl leading-relaxed font-medium">
              "Buscamos a perfeição técnica não para glória humana, mas para que nenhum erro distraia a igreja da presença do Pai."
            </p>
          </div>
          <div className="grid grid-cols-2 gap-6">
            <div className="bg-white/10 dark:bg-indigo-900/40 p-8 rounded-[2.5rem] border border-white/10 backdrop-blur-md shadow-xl">
              <p className="text-5xl font-black text-white mb-2 tracking-tighter">4/4</p>
              <p className="text-indigo-300 dark:text-indigo-400 text-[10px] font-black uppercase tracking-[0.2em]">Compasso Padrão</p>
            </div>
            <div className="bg-white/10 dark:bg-indigo-900/40 p-8 rounded-[2.5rem] border border-white/10 backdrop-blur-md shadow-xl">
              <p className="text-5xl font-black text-white mb-2 tracking-tighter">440Hz</p>
              <p className="text-indigo-300 dark:text-indigo-400 text-[10px] font-black uppercase tracking-[0.2em]">Frequência Base</p>
            </div>
          </div>
        </div>
        <div className="absolute top-0 right-0 p-16 opacity-5 pointer-events-none">
          <Music size={300} className="rotate-45" />
        </div>
      </div>
    </div>
  );
};

export default Tools;
