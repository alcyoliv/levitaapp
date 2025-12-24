
import React from 'react';
import { ScheduleEvent, Member, Page } from '../types';
import { Calendar, Users, Music, Activity, ArrowRight, Clock } from 'lucide-react';

interface DashboardProps {
  schedule: ScheduleEvent[];
  members: Member[];
  setActivePage: (page: Page) => void;
  onEventClick: (id: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ schedule, members, setActivePage, onEventClick }) => {
  const nextEvents = schedule
    .filter(e => e.date >= new Date())
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .slice(0, 3);

  const stats = [
    { label: 'Membros', value: members.length, icon: <Users size={20} />, color: 'bg-blue-500' },
    { label: 'Escalas Ativas', value: schedule.length, icon: <Calendar size={20} />, color: 'bg-purple-500' },
    { label: 'Músicas', value: '42', icon: <Music size={20} />, color: 'bg-indigo-500' },
    { label: 'Disponibilidade', value: '92%', icon: <Activity size={20} />, color: 'bg-emerald-500' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-8">
      {/* Welcome Section */}
      <section className="bg-gradient-to-br from-indigo-600 to-indigo-800 dark:from-indigo-800 dark:to-indigo-950 rounded-[2.5rem] p-8 md:p-12 text-white relative overflow-hidden shadow-2xl shadow-indigo-200 dark:shadow-indigo-900/20">
        <div className="relative z-10 max-w-2xl">
          <h3 className="text-3xl md:text-5xl font-black mb-4 tracking-tighter">Paz do Senhor, Ministro!</h3>
          <p className="text-indigo-100 mb-8 text-lg md:text-xl font-medium leading-relaxed">Tudo pronto para os próximos cultos? Aqui está um resumo da sua semana ministerial.</p>
          <div className="flex flex-wrap gap-4">
            <button 
              onClick={() => setActivePage('schedule')}
              className="px-8 py-4 bg-white text-indigo-700 rounded-2xl font-black hover:bg-indigo-50 transition-all shadow-xl hover:-translate-y-1"
            >
              Ver Escala Completa
            </button>
            <button 
              onClick={() => setActivePage('tools')}
              className="px-8 py-4 bg-indigo-500/20 text-white border-2 border-indigo-400/30 rounded-2xl font-black hover:bg-indigo-500/40 transition-all backdrop-blur-md"
            >
              Abrir Ferramentas
            </button>
          </div>
        </div>
        <div className="absolute top-0 right-0 p-8 hidden lg:block opacity-10 pointer-events-none">
          <Music size={320} className="transform rotate-12" />
        </div>
      </section>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl transition-all group">
            <div className={`w-14 h-14 ${stat.color} text-white rounded-2xl flex items-center justify-center mb-5 shadow-lg shadow-${stat.color.split('-')[1]}-200 dark:shadow-none transition-transform group-hover:scale-110`}>
              {stat.icon}
            </div>
            <p className="text-slate-500 dark:text-slate-400 text-sm font-black uppercase tracking-widest">{stat.label}</p>
            <p className="text-3xl font-black text-slate-900 dark:text-white mt-1 tracking-tight">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Next Events */}
        <section className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h4 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">Próximos Cultos</h4>
            <button 
              onClick={() => setActivePage('schedule')}
              className="text-indigo-600 dark:text-indigo-400 font-black text-xs uppercase tracking-widest flex items-center gap-2 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 px-4 py-2 rounded-xl transition-all"
            >
              Ver todos <ArrowRight size={18} />
            </button>
          </div>
          
          <div className="grid gap-4">
            {nextEvents.map((event) => (
              <div 
                key={event.id} 
                onClick={() => onEventClick(event.id)}
                className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-6 hover:border-indigo-400 dark:hover:border-indigo-600 hover:shadow-xl transition-all cursor-pointer group"
              >
                <div className="bg-slate-50 dark:bg-slate-800 px-5 py-3 rounded-2xl text-center border border-slate-100 dark:border-slate-700 group-hover:bg-indigo-50 dark:group-hover:bg-indigo-900/40 transition-colors shadow-inner">
                  <p className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-widest">
                    {event.date.toLocaleDateString('pt-BR', { month: 'short' })}
                  </p>
                  <p className="text-3xl font-black text-slate-800 dark:text-white">{event.date.getDate()}</p>
                </div>
                <div className="flex-1 min-w-0">
                  <h5 className="text-lg font-black text-slate-800 dark:text-white truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{event.type}</h5>
                  <div className="flex items-center gap-4 mt-2">
                    <span className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-black uppercase tracking-tight">
                      <Clock size={14} className="text-indigo-500" /> {event.time}
                    </span>
                    <span className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-black uppercase tracking-tight">
                      <Users size={14} className="text-indigo-500" /> {event.team.length} Levitas
                    </span>
                  </div>
                </div>
                <div className="flex -space-x-3 pr-2">
                  {event.team.slice(0, 3).map((t, idx) => {
                    const member = members.find(m => m.id === t.memberId);
                    const photoUrl = member?.photoUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(member?.name || 'L')}&background=6366f1&color=fff&size=64`;
                    return (
                      <img 
                        key={idx}
                        src={photoUrl} 
                        className="w-10 h-10 rounded-xl border-2 border-white dark:border-slate-800 ring-1 ring-slate-100 dark:ring-slate-700 object-cover shadow-md"
                        alt={member?.name || "Levita"}
                      />
                    );
                  })}
                  {event.team.length > 3 && (
                    <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 border-2 border-white dark:border-slate-800 flex items-center justify-center text-xs font-black text-slate-500 dark:text-slate-400 shadow-md">
                      +{event.team.length - 3}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Quick Tools Sidebar */}
        <section className="space-y-6">
          <h4 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">Atalhos</h4>
          <div className="grid gap-4">
            <button 
              onClick={() => setActivePage('tools')}
              className="p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[2.5rem] hover:border-indigo-400 dark:hover:border-indigo-600 hover:shadow-2xl transition-all text-left group shadow-sm"
            >
              <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-2xl flex items-center justify-center mb-5 group-hover:bg-indigo-600 group-hover:text-white transition-all shadow-inner">
                <Activity size={24} />
              </div>
              <h6 className="text-lg font-black text-slate-800 dark:text-white">Afinador Digital</h6>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 font-medium leading-relaxed">Prepare seu instrumento para o louvor agora mesmo com precisão.</p>
            </button>
            <button 
              onClick={() => setActivePage('tools')}
              className="p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[2.5rem] hover:border-indigo-400 dark:hover:border-indigo-600 hover:shadow-2xl transition-all text-left group shadow-sm"
            >
              <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-2xl flex items-center justify-center mb-5 group-hover:bg-indigo-600 group-hover:text-white transition-all shadow-inner">
                <Clock size={24} />
              </div>
              <h6 className="text-lg font-black text-slate-800 dark:text-white">Metrônomo</h6>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 font-medium leading-relaxed">Sincronize o tempo da banda para o próximo ensaio ministerial.</p>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
