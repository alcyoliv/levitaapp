
import React, { useState, useEffect } from 'react';
import { Page, Member, Song, ScheduleEvent } from './types';
import { NAVIGATION_ITEMS } from './constants';
import Dashboard from './pages/Dashboard';
import Schedule from './pages/Schedule';
import Repertoire from './pages/Repertoire';
import Members from './pages/Members';
import Tools from './pages/Tools';
import { Menu, Sun, Moon, RefreshCw, HardDrive, ShieldCheck } from 'lucide-react';
import * as dbService from './services/db';
import { generateMembers, generateSongs, generateSchedule } from './mockData';

const App: React.FC = () => {
  const [activePage, setActivePage] = useState<Page>('dashboard');
  const [members, setMembers] = useState<Member[]>([]);
  const [songs, setSongs] = useState<Song[]>([]);
  const [schedule, setSchedule] = useState<ScheduleEvent[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedScheduleId, setSelectedScheduleId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('theme');
      return saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches);
    }
    return false;
  });

  // Inicialização de Dados com Fallback (Seed)
  useEffect(() => {
    const initData = () => {
      let savedMembers = dbService.getMembers();
      let savedSongs = dbService.getSongs();
      let savedSchedule = dbService.getSchedule();

      // Fallback: Se não houver membros, inicializamos o estado padrão
      if (savedMembers.length === 0) {
        console.log("Iniciando Altar Digital: Gerando dados padrão...");
        const initialMembers = generateMembers();
        const initialSongs = generateSongs();
        const initialSchedule = generateSchedule(initialMembers, initialSongs);

        // Persiste o estado padrão imediatamente
        initialMembers.forEach(m => dbService.saveMember(m));
        initialSongs.forEach(s => dbService.saveSong(s));
        initialSchedule.forEach(e => dbService.saveScheduleEvent(e));

        savedMembers = initialMembers;
        savedSongs = initialSongs;
        savedSchedule = initialSchedule;
      }

      setMembers(savedMembers);
      setSongs(savedSongs);
      setSchedule(savedSchedule);
      setLoading(false);
    };

    // Pequeno delay para simular carregamento e garantir que o DOM esteja pronto
    const timer = setTimeout(initData, 500);
    return () => clearTimeout(timer);
  }, []);

  // Persistência do Tema
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  // Handlers de Ação com Sincronização Imediata
  const handleSaveMember = (member: Member) => {
    dbService.saveMember(member);
    setMembers(dbService.getMembers());
  };

  const handleDeleteMember = (id: string) => {
    dbService.deleteMember(id);
    setMembers(dbService.getMembers());
  };

  const handleSaveSong = (song: Song) => {
    dbService.saveSong(song);
    setSongs(dbService.getSongs());
  };

  const handleDeleteSong = (id: string) => {
    dbService.deleteSong(id);
    setSongs(dbService.getSongs());
  };

  const handleUpdateSchedule = (event: ScheduleEvent) => {
    dbService.saveScheduleEvent(event);
    setSchedule(dbService.getSchedule());
  };

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300">
      {sidebarOpen && <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden" onClick={() => setSidebarOpen(false)} />}

      <aside className={`fixed inset-y-0 left-0 z-50 w-72 bg-indigo-950 dark:bg-[#020617] text-white transform transition-all duration-300 ease-in-out ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0 border-r border-white/5 dark:border-slate-800/50 flex flex-col shadow-2xl md:shadow-none`}>
        <div className="p-8">
          <h1 className="text-2xl font-black tracking-tighter text-white flex items-center gap-3 cursor-pointer" onClick={() => setActivePage('dashboard')}>
            <span className="bg-indigo-600 p-2 rounded-xl shadow-lg text-white">L26</span>
            <span className="bg-gradient-to-r from-white to-indigo-300 bg-clip-text text-transparent italic">LevitaApp</span>
          </h1>
        </div>

        <nav className="mt-4 px-6 space-y-3 flex-1 overflow-y-auto custom-scrollbar text-left">
          {NAVIGATION_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => { setActivePage(item.id); setSidebarOpen(false); if (item.id !== 'schedule') setSelectedScheduleId(null); }}
              className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-200 group ${activePage === item.id ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/20' : 'text-indigo-200/60 hover:bg-white/5 hover:text-white'}`}
            >
              {item.icon}
              <span className="font-bold text-sm tracking-tight">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-8 space-y-4">
          <div className="p-5 bg-white/5 rounded-[2rem] border border-white/5 backdrop-blur-md">
            <div className="flex items-center justify-between mb-3">
               <p className="text-[10px] text-indigo-400 font-black uppercase tracking-[0.2em]">Sincronização</p>
               <ShieldCheck size={12} className="text-emerald-400" />
            </div>
            <div className="flex items-center gap-3">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)]"></div>
              <span className="text-[11px] font-black text-indigo-50">Cache Local Ativo</span>
            </div>
          </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        <header className="sticky top-0 z-30 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-slate-200/60 dark:border-slate-800 px-8 py-5 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <button onClick={() => setSidebarOpen(true)} className="p-3 -ml-3 rounded-2xl hover:bg-slate-100 dark:hover:bg-slate-800 md:hidden text-slate-600 dark:text-slate-400 transition-colors"><Menu size={24} /></button>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tighter capitalize">{NAVIGATION_ITEMS.find(n => n.id === activePage)?.label}</h2>
          </div>

          <div className="flex items-center gap-4">
            <button onClick={() => setIsDarkMode(!isDarkMode)} className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-indigo-600 hover:text-white transition-all">
              {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <div className="w-px h-8 bg-slate-200 dark:bg-slate-800 mx-2 hidden sm:block"></div>
            <div className="hidden sm:flex items-center gap-3">
              <div className="text-right">
                <p className="text-xs font-black text-slate-900 dark:text-white">Persistência</p>
                <p className="text-[9px] text-slate-500 uppercase font-bold">100% Offline</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-lg border-2 border-white dark:border-slate-800">
                <HardDrive size={20} />
              </div>
            </div>
          </div>
        </header>

        <div className="p-8 flex-1 overflow-y-auto custom-scrollbar bg-slate-50/50 dark:bg-slate-950 transition-colors duration-300">
          {loading ? (
            <div className="h-full flex flex-col items-center justify-center space-y-4">
              <RefreshCw className="animate-spin text-indigo-600" size={48} />
              <p className="font-black text-indigo-900 dark:text-indigo-100 uppercase tracking-widest text-xs">Acessando Cache Local...</p>
            </div>
          ) : (
            <div className="max-w-[1600px] mx-auto h-full">
              {activePage === 'dashboard' && <Dashboard schedule={schedule} members={members} setActivePage={setActivePage} onEventClick={(id) => { setSelectedScheduleId(id); setActivePage('schedule'); }} />}
              {activePage === 'schedule' && <Schedule schedule={schedule} members={members} songs={songs} initialSelectedId={selectedScheduleId} onSelectEvent={setSelectedScheduleId} onUpdateEvent={handleUpdateSchedule} />}
              {activePage === 'repertoire' && <Repertoire songs={songs} onAdd={handleSaveSong} onUpdate={handleSaveSong} onDelete={handleDeleteSong} />}
              {activePage === 'members' && <Members members={members} onAdd={handleSaveMember} onUpdate={handleSaveMember} onDelete={handleDeleteMember} />}
              {activePage === 'tools' && <Tools />}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
