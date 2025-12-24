
import React, { useState, useEffect } from 'react';
import { ScheduleEvent, Member, Song } from '../types';
import { 
  ChevronLeft, 
  ChevronRight, 
  CheckCircle2, 
  Circle, 
  ExternalLink, 
  Calendar as CalendarIcon, 
  MapPin, 
  Music, 
  Users, 
  X, 
  FileText, 
  Youtube, 
  Info,
  Search,
  Edit3,
  Trash2,
  PlusCircle,
  Save,
  Clock,
  Eye,
  RefreshCw
} from 'lucide-react';

interface ScheduleProps {
  schedule: ScheduleEvent[];
  members: Member[];
  songs: Song[];
  initialSelectedId?: string | null;
  onSelectEvent?: (id: string) => void;
  onUpdateEvent?: (event: ScheduleEvent) => void;
}

const Schedule: React.FC<ScheduleProps> = ({ schedule, members, songs, initialSelectedId, onSelectEvent, onUpdateEvent }) => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedEventId, setSelectedEventId] = useState<string | null>(initialSelectedId || schedule[0]?.id || null);
  const [viewingSong, setViewingSong] = useState<Song | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editEvent, setEditEvent] = useState<ScheduleEvent | null>(null);

  // Replacement state
  const [replacingMemberId, setReplacingMemberId] = useState<string | null>(null);
  const [replacingSongId, setReplacingSongId] = useState<string | null>(null);

  // Modals state
  const [showMemberSelector, setShowMemberSelector] = useState(false);
  const [showSongSelector, setShowSongSelector] = useState(false);
  const [newMemberRole, setNewMemberRole] = useState('Voz');

  useEffect(() => {
    if (initialSelectedId) {
      setSelectedEventId(initialSelectedId);
      const event = schedule.find(e => e.id === initialSelectedId);
      if (event) setCurrentMonth(new Date(event.date));
    }
  }, [initialSelectedId, schedule]);

  const handleSelect = (id: string) => {
    setSelectedEventId(id);
    setIsEditing(false);
    if (onSelectEvent) onSelectEvent(id);
  };

  const handleQuickEdit = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    handleSelect(id);
    const event = schedule.find(evt => evt.id === id);
    if (event) {
      // Proper deep clone that preserves Date objects
      setEditEvent({
        ...event,
        team: event.team.map(t => ({ ...t })),
        repertoire: [...event.repertoire]
      });
      setIsEditing(true);
    }
  };

  const startEditing = () => {
    const event = schedule.find(e => e.id === selectedEventId);
    if (event) {
      // Proper deep clone that preserves Date objects
      setEditEvent({
        ...event,
        team: event.team.map(t => ({ ...t })),
        repertoire: [...event.repertoire]
      });
      setIsEditing(true);
    }
  };

  const cancelEditing = () => {
    setIsEditing(false);
    setEditEvent(null);
    setReplacingMemberId(null);
    setReplacingSongId(null);
  };

  const saveEditing = () => {
    if (editEvent && onUpdateEvent) {
      onUpdateEvent(editEvent);
      setIsEditing(false);
      setEditEvent(null);
    }
  };

  const handleReplaceMember = (memberId: string) => {
    setReplacingMemberId(memberId);
    const currentEntry = editEvent?.team.find(t => t.memberId === memberId);
    if (currentEntry) setNewMemberRole(currentEntry.role);
    setShowMemberSelector(true);
  };

  const handleReplaceSong = (songId: string) => {
    setReplacingSongId(songId);
    setShowSongSelector(true);
  };

  const addMemberToScale = (memberId: string) => {
    if (editEvent) {
      if (replacingMemberId) {
        // Substitute existing member
        setEditEvent({
          ...editEvent,
          team: editEvent.team.map(t => 
            t.memberId === replacingMemberId ? { ...t, memberId, role: newMemberRole } : t
          )
        });
        setReplacingMemberId(null);
      } else {
        // Add new member
        const alreadyIn = editEvent.team.find(t => t.memberId === memberId);
        if (!alreadyIn) {
          setEditEvent({
            ...editEvent,
            team: [...editEvent.team, { memberId, role: newMemberRole, confirmed: false }]
          });
        }
      }
      setShowMemberSelector(false);
    }
  };

  const removeMemberFromScale = (memberId: string) => {
    if (editEvent) {
      setEditEvent({
        ...editEvent,
        team: editEvent.team.filter(t => t.memberId !== memberId)
      });
    }
  };

  const addSongToRepertoire = (songId: string) => {
    if (editEvent) {
      if (replacingSongId) {
        // Substitute existing song
        setEditEvent({
          ...editEvent,
          repertoire: editEvent.repertoire.map(id => id === replacingSongId ? songId : id)
        });
        setReplacingSongId(null);
      } else {
        // Add new song
        const alreadyIn = editEvent.repertoire.includes(songId);
        if (!alreadyIn) {
          setEditEvent({
            ...editEvent,
            repertoire: [...editEvent.repertoire, songId]
          });
        }
      }
      setShowSongSelector(false);
    }
  };

  const removeSongFromRepertoire = (songId: string) => {
    if (editEvent) {
      setEditEvent({
        ...editEvent,
        repertoire: editEvent.repertoire.filter(id => id !== songId)
      });
    }
  };

  const selectedEvent = schedule.find(e => e.id === selectedEventId);
  const activeEvent = isEditing ? editEvent : selectedEvent;

  const filteredSchedule = schedule.filter(e => {
    const eDate = new Date(e.date);
    const isSameMonth = eDate.getMonth() === currentMonth.getMonth() && 
                      eDate.getFullYear() === currentMonth.getFullYear();
    const matchesSearch = e.type.toLowerCase().includes(searchTerm.toLowerCase());
    return isSameMonth && matchesSearch;
  }).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const changeMonth = (offset: number) => {
    const next = new Date(currentMonth);
    next.setMonth(next.getMonth() + offset);
    setCurrentMonth(next);
  };

  return (
    <div className="grid lg:grid-cols-12 gap-8 h-full min-h-[600px] animate-in slide-in-from-bottom-4 duration-500 pb-10 transition-colors duration-300">
      {/* Sidebar - Lista de Eventos */}
      <div className="lg:col-span-4 bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col overflow-hidden h-[78vh] transition-colors duration-300">
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 space-y-4 bg-slate-50/50 dark:bg-slate-900/50">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-black text-slate-800 dark:text-white text-lg tracking-tight">Agenda Ministerial</h3>
              <p className="text-[10px] text-indigo-600 dark:text-indigo-400 font-black uppercase tracking-widest capitalize">
                {currentMonth.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
              </p>
            </div>
            <div className="flex gap-1">
              <button onClick={() => changeMonth(-1)} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-lg text-slate-500 dark:text-slate-400 transition-colors"><ChevronLeft size={18} /></button>
              <button onClick={() => changeMonth(1)} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-lg text-slate-500 dark:text-slate-400 transition-colors"><ChevronRight size={18} /></button>
            </div>
          </div>
          
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input 
              type="text" 
              placeholder="Filtrar por culto..."
              className="w-full pl-9 pr-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all dark:text-white"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 custom-scrollbar bg-slate-50/20 dark:bg-slate-950/20">
          {filteredSchedule.length > 0 ? filteredSchedule.map((event) => {
            const eventDate = new Date(event.date);
            return (
              <div
                key={event.id}
                onClick={() => handleSelect(event.id)}
                className={`
                  w-full p-5 text-left transition-all flex flex-col gap-3 border-l-4 cursor-pointer relative group
                  ${selectedEventId === event.id ? 'bg-indigo-50/40 dark:bg-indigo-900/20 border-indigo-600' : 'bg-transparent border-transparent hover:bg-slate-100/50 dark:hover:bg-slate-800/50'}
                `}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <div className="bg-white dark:bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-center shadow-sm min-w-[52px] group-hover:border-indigo-300 transition-colors">
                      <span className="block text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase">
                        {eventDate.toLocaleDateString('pt-BR', { weekday: 'short' })}
                      </span>
                      <span className="text-lg font-black text-slate-800 dark:text-white">{eventDate.getDate()}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className={`font-black text-sm leading-tight truncate ${selectedEventId === event.id ? 'text-indigo-700 dark:text-indigo-400' : 'text-slate-800 dark:text-slate-200'}`}>
                        {event.type}
                      </h4>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 font-black uppercase tracking-widest">{event.time}</span>
                    </div>
                  </div>
                  
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={(e) => handleQuickEdit(e, event.id)}
                      className="p-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-indigo-600 dark:text-indigo-400 rounded-lg hover:bg-indigo-600 hover:text-white transition-all shadow-sm"
                      title="Editar Escala"
                    >
                      <Edit3 size={14} />
                    </button>
                  </div>
                </div>
                
                <div className="space-y-1.5 pl-2 border-l-2 border-slate-100 dark:border-slate-800 ml-6">
                  <div className="flex items-center gap-2 text-[10px] text-slate-500 dark:text-slate-400 font-bold overflow-hidden">
                    <Users size={12} className="text-indigo-400 flex-shrink-0" />
                    <span className="truncate">
                      {event.team.map(t => members.find(m => m.id === t.memberId)?.name).filter(Boolean).join(', ') || 'Nenhum escalado'}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {event.repertoire.map(id => {
                      const s = songs.find(song => song.id === id);
                      if (!s) return null;
                      return (
                        <button 
                          key={id} 
                          onClick={(e) => { e.stopPropagation(); setViewingSong(s); }}
                          className="flex items-center gap-1 text-[9px] bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-indigo-600 dark:text-indigo-400 px-1.5 py-0.5 rounded shadow-sm hover:border-indigo-400 hover:shadow-md transition-all font-black max-w-full"
                        >
                          <Music size={10} /> <span className="truncate uppercase tracking-tighter">{s.title}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          }) : (
            <div className="p-12 text-center text-slate-400 italic text-sm space-y-2">
              <CalendarIcon size={32} className="mx-auto opacity-20 mb-2" />
              <p>Nenhum culto encontrado.</p>
            </div>
          )}
        </div>
      </div>

      {/* Painel de Detalhes - Visualização e Edição */}
      <div className="lg:col-span-8 space-y-6">
        {activeEvent ? (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
            {/* Header */}
            <div className={`p-8 rounded-[40px] border shadow-sm relative overflow-hidden transition-all ${isEditing ? 'bg-indigo-50 dark:bg-indigo-900/20 border-indigo-300 dark:border-indigo-600 ring-8 ring-indigo-500/5' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'}`}>
              <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full -mr-32 -mt-32 pointer-events-none"></div>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <span className={`text-[10px] font-black uppercase px-3 py-1.5 rounded-xl shadow-sm ${
                      activeEvent.type.includes('Celebração') ? 'bg-indigo-600 text-white' : 'bg-slate-800 dark:bg-slate-700 text-white'
                    }`}>
                      {activeEvent.type}
                    </span>
                    {isEditing && (
                      <span className="flex items-center gap-1.5 text-[10px] font-black uppercase px-3 py-1.5 rounded-xl bg-orange-500 text-white shadow-lg animate-pulse">
                        <Edit3 size={12} /> Editando Escala
                      </span>
                    )}
                  </div>
                  <h2 className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter">Detalhamento do Culto</h2>
                  <div className="flex flex-wrap items-center gap-6 mt-4 text-slate-500 dark:text-slate-400 font-black uppercase tracking-widest">
                    <span className="flex items-center gap-2 text-xs">
                      <CalendarIcon size={18} className="text-indigo-600 dark:text-indigo-400" /> {new Date(activeEvent.date).toLocaleDateString('pt-BR', { dateStyle: 'full' })}
                    </span>
                    <span className="flex items-center gap-2 text-xs">
                      <Clock size={18} className="text-indigo-600 dark:text-indigo-400" /> {activeEvent.time}
                    </span>
                  </div>
                </div>
                
                <div className="flex gap-3">
                  {!isEditing ? (
                    <button 
                      onClick={startEditing}
                      className="px-8 py-4 bg-white dark:bg-slate-800 border-2 border-indigo-600 dark:border-indigo-500 text-indigo-600 dark:text-indigo-400 font-black rounded-[20px] hover:bg-indigo-600 dark:hover:bg-indigo-500 hover:text-white transition-all flex items-center gap-2 shadow-lg shadow-indigo-100 dark:shadow-none group"
                    >
                      <Edit3 size={20} className="group-hover:rotate-12 transition-transform" /> ALTERAR ESCALA
                    </button>
                  ) : (
                    <>
                      <button 
                        onClick={cancelEditing}
                        className="px-6 py-4 bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-black rounded-[20px] hover:bg-slate-100 dark:hover:bg-slate-700 transition-all border border-slate-200 dark:border-slate-700"
                      >
                        DESCATAR
                      </button>
                      <button 
                        onClick={saveEditing}
                        className="px-10 py-4 bg-emerald-600 text-white font-black rounded-[20px] shadow-2xl shadow-emerald-200 dark:shadow-emerald-900/40 hover:bg-emerald-700 hover:-translate-y-1 transition-all flex items-center gap-2"
                      >
                        <Save size={22} /> SALVAR AGORA
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              {/* Integrantes */}
              <div className="bg-white dark:bg-slate-900 p-8 rounded-[40px] border border-slate-200 dark:border-slate-800 shadow-sm space-y-6 transition-colors duration-300">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                  <h3 className="font-black text-slate-800 dark:text-white flex items-center gap-3 uppercase tracking-tighter text-sm">
                    <Users size={22} className="text-indigo-600 dark:text-indigo-400" /> Equipe Escalada
                  </h3>
                  {isEditing && (
                    <button 
                      onClick={() => { setReplacingMemberId(null); setShowMemberSelector(true); }}
                      className="px-4 py-2 bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-600 hover:text-white rounded-xl transition-all flex items-center gap-2 text-[10px] font-black uppercase shadow-sm"
                    >
                      <PlusCircle size={16} /> ADICIONAR
                    </button>
                  )}
                </div>
                <div className="space-y-4">
                  {activeEvent.team.map((t) => {
                    const member = members.find(m => m.id === t.memberId);
                    const photoUrl = member?.photoUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(member?.name || 'L')}&background=6366f1&color=fff&size=128`;
                    return (
                      <div key={t.memberId} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700 group hover:border-indigo-400 dark:hover:border-indigo-600 hover:bg-white dark:hover:bg-slate-700 transition-all shadow-sm">
                        <div className="flex items-center gap-4">
                          <img 
                            src={photoUrl} 
                            className="w-14 h-14 rounded-2xl border-2 border-white dark:border-slate-900 object-cover shadow-md bg-slate-200 dark:bg-slate-800" 
                            alt={member?.name} 
                          />
                          <div>
                            <p className="text-base font-black text-slate-800 dark:text-white">{member?.name || 'Membro'}</p>
                            <p className="text-[10px] text-indigo-500 dark:text-indigo-400 uppercase font-black tracking-widest">{t.role}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {isEditing ? (
                            <>
                              <button 
                                onClick={() => handleReplaceMember(t.memberId)}
                                className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center border border-indigo-100 dark:border-indigo-900 hover:bg-indigo-600 hover:text-white transition-all shadow-sm"
                                title="Substituir Membro"
                              >
                                <RefreshCw size={18} />
                              </button>
                              <button 
                                onClick={() => removeMemberFromScale(t.memberId)}
                                className="w-10 h-10 rounded-2xl bg-rose-50 dark:bg-rose-900/30 text-rose-500 dark:text-rose-400 flex items-center justify-center border border-rose-100 dark:border-rose-900 hover:bg-rose-500 hover:text-white transition-all shadow-sm"
                                title="Remover da Escala"
                              >
                                <Trash2 size={18} />
                              </button>
                            </>
                          ) : (
                            t.confirmed ? (
                              <div className="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center border border-emerald-100 dark:border-emerald-900 shadow-sm">
                                <CheckCircle2 size={20} />
                              </div>
                            ) : (
                              <div className="w-10 h-10 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-300 dark:text-slate-600 flex items-center justify-center border border-slate-200 dark:border-slate-700">
                                <Circle size={20} />
                              </div>
                            )
                          )}
                        </div>
                      </div>
                    );
                  })}
                  {activeEvent.team.length === 0 && (
                    <div className="py-12 text-center text-slate-400 dark:text-slate-600 text-sm italic">Nenhum levita escalado ainda.</div>
                  )}
                </div>
              </div>

              {/* Repertório */}
              <div className="bg-white dark:bg-slate-900 p-8 rounded-[40px] border border-slate-200 dark:border-slate-800 shadow-sm space-y-6 transition-colors duration-300">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                  <h3 className="font-black text-slate-800 dark:text-white flex items-center gap-3 uppercase tracking-tighter text-sm">
                    <Music size={22} className="text-indigo-600 dark:text-indigo-400" /> Repertório do Culto
                  </h3>
                  {isEditing && (
                    <button 
                      onClick={() => { setReplacingSongId(null); setShowSongSelector(true); }}
                      className="px-4 py-2 bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-600 hover:text-white rounded-xl transition-all flex items-center gap-2 text-[10px] font-black uppercase shadow-sm"
                    >
                      <PlusCircle size={16} /> ADICIONAR
                    </button>
                  )}
                </div>
                <div className="space-y-4">
                  {activeEvent.repertoire.map((songId) => {
                    const song = songs.find(s => s.id === songId);
                    if (!song) return null;
                    return (
                      <div 
                        key={songId} 
                        className="w-full p-5 bg-slate-50 dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700 flex items-center justify-between group hover:border-indigo-400 dark:hover:border-indigo-600 hover:bg-white dark:hover:bg-slate-700 transition-all shadow-sm"
                      >
                        <div className="flex-1 min-w-0 pr-4">
                          <div className="flex items-center justify-between mb-1.5">
                            <h4 className="font-black text-slate-800 dark:text-white truncate text-base">{song.title}</h4>
                            <span className="text-[11px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 px-3 py-1 rounded-xl font-black shadow-sm group-hover:bg-indigo-600 group-hover:text-white dark:group-hover:bg-indigo-500 transition-colors">{song.key}</span>
                          </div>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 font-black uppercase tracking-widest">{song.artist}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button 
                            onClick={() => setViewingSong(song)}
                            className="w-10 h-10 bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 rounded-2xl border border-indigo-100 dark:border-indigo-900 hover:bg-indigo-600 hover:text-white dark:hover:bg-indigo-500 transition-all shadow-sm flex items-center justify-center"
                            title="Ver Letra e Cifra"
                          >
                            <Eye size={20} />
                          </button>
                          {isEditing && (
                            <>
                              <button 
                                onClick={() => handleReplaceSong(songId)}
                                className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center border border-indigo-100 dark:border-indigo-900 hover:bg-indigo-600 hover:text-white transition-all shadow-sm"
                                title="Substituir Música"
                              >
                                <RefreshCw size={18} />
                              </button>
                              <button 
                                onClick={() => removeSongFromRepertoire(songId)}
                                className="w-10 h-10 rounded-2xl bg-rose-50 dark:bg-rose-900/30 text-rose-500 dark:text-rose-400 flex items-center justify-center border border-rose-100 dark:border-rose-900 hover:bg-rose-500 hover:text-white transition-all shadow-sm"
                                title="Remover do Repertório"
                              >
                                <Trash2 size={18} />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                  {activeEvent.repertoire.length === 0 && (
                    <div className="py-12 text-center text-slate-400 dark:text-slate-600 text-sm italic">O repertório está vazio.</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center bg-white dark:bg-slate-900 rounded-[50px] border-4 border-slate-100 dark:border-slate-800 border-dashed text-slate-400 dark:text-slate-600 p-24 text-center transition-colors duration-300">
            <div className="w-32 h-32 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center mb-8 shadow-inner ring-8 ring-slate-50/50 dark:ring-slate-800/50">
              <CalendarIcon size={64} className="opacity-10 dark:opacity-5" />
            </div>
            <p className="text-2xl font-black text-slate-800 dark:text-slate-200 tracking-tight">Selecione um Culto na Lista</p>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 font-medium">Clique no ícone de edição de qualquer dia para alterar a escala ministerial.</p>
          </div>
        )}
      </div>

      {/* Modais de Seleção */}
      {showMemberSelector && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/80 dark:bg-black/90 backdrop-blur-md">
          <div className="bg-white dark:bg-slate-900 w-full max-w-xl rounded-[40px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 flex flex-col max-h-[85vh] border border-slate-200 dark:border-slate-800">
            <div className="p-8 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900/50">
              <div>
                <h3 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">
                  {replacingMemberId ? 'Substituir Levita' : 'Escalar Levita'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-black uppercase tracking-[0.2em] mt-1">Busque na base do ministério</p>
              </div>
              <button onClick={() => { setShowMemberSelector(false); setReplacingMemberId(null); }} className="p-4 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-full transition-colors dark:text-slate-400"><X size={24}/></button>
            </div>
            <div className="p-8 border-b border-slate-100 dark:border-slate-800 space-y-4">
              <label className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 ml-1 block">Atribuição Ministerial</label>
              <select 
                className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 outline-none text-sm font-black shadow-sm dark:text-white"
                value={newMemberRole}
                onChange={(e) => setNewMemberRole(e.target.value)}
              >
                <option>Ministro de Louvor</option>
                <option>Backing Vocal</option>
                <option>Violão</option>
                <option>Guitarra</option>
                <option>Teclado</option>
                <option>Bateria</option>
                <option>Baixo</option>
                <option>Operador de Som</option>
                <option>Projeção / Apoio</option>
              </select>
            </div>
            <div className="flex-1 overflow-y-auto p-8 space-y-4 custom-scrollbar">
              {members.map(member => {
                const photoUrl = member.photoUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(member.name)}&background=6366f1&color=fff&size=64`;
                return (
                  <button
                    key={member.id}
                    onClick={() => addMemberToScale(member.id)}
                    className="w-full flex items-center justify-between p-5 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-3xl hover:border-indigo-500 hover:shadow-xl hover:-translate-y-0.5 transition-all group shadow-sm"
                  >
                    <div className="flex items-center gap-4 text-left">
                      <img 
                        src={photoUrl} 
                        className="w-14 h-14 rounded-2xl object-cover bg-slate-100 dark:bg-slate-700 border-2 border-white dark:border-slate-900 shadow-md" 
                        alt={member.name} 
                      />
                      <div>
                        <p className="font-black text-slate-800 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors text-lg tracking-tight">{member.name}</p>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 font-black uppercase tracking-widest">{member.roles.join(', ')}</p>
                      </div>
                    </div>
                    <PlusCircle size={24} className="text-indigo-200 dark:text-slate-700 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {showSongSelector && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/80 dark:bg-black/90 backdrop-blur-md">
          <div className="bg-white dark:bg-slate-900 w-full max-w-xl rounded-[40px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 flex flex-col max-h-[85vh] border border-slate-200 dark:border-slate-800">
            <div className="p-8 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900/50">
              <div>
                <h3 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">
                  {replacingSongId ? 'Substituir Música' : 'Escolher Música'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-black uppercase tracking-[0.2em] mt-1">Repertório Levitaapp</p>
              </div>
              <button onClick={() => { setShowSongSelector(false); setReplacingSongId(null); }} className="p-4 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-full transition-colors dark:text-slate-400"><X size={24}/></button>
            </div>
            <div className="flex-1 overflow-y-auto p-8 space-y-4 custom-scrollbar">
              {songs.map(song => (
                <button
                  key={song.id}
                  onClick={() => addSongToRepertoire(song.id)}
                  className="w-full flex items-center justify-between p-6 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-3xl hover:border-indigo-500 hover:shadow-xl hover:-translate-y-0.5 transition-all group shadow-sm"
                >
                  <div className="text-left">
                    <h4 className="font-black text-slate-800 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors text-lg tracking-tight">{song.title}</h4>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 font-black uppercase tracking-widest mt-1">{song.artist}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-[11px] bg-slate-100 dark:bg-slate-950 px-3 py-1.5 rounded-xl font-black border border-slate-200 dark:border-slate-700 dark:text-slate-300">{song.key}</span>
                    <PlusCircle size={24} className="text-indigo-200 dark:text-slate-700 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Modal de Detalhes da Música */}
      {viewingSong && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 dark:bg-black/95 backdrop-blur-xl animate-in fade-in duration-300">
          <div className="bg-white dark:bg-slate-900 w-full max-w-4xl rounded-[50px] shadow-2xl overflow-hidden flex flex-col max-h-[95vh] border border-white/10">
            <div className="p-8 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/80 dark:bg-slate-900/80 sticky top-0 z-10 backdrop-blur-md transition-colors duration-300">
              <div className="flex items-center gap-6">
                <div className="w-16 h-16 bg-indigo-600 text-white rounded-[24px] flex items-center justify-center font-black text-3xl shadow-2xl shadow-indigo-200 dark:shadow-none border-4 border-white dark:border-slate-800 transition-colors">
                  {viewingSong.key}
                </div>
                <div>
                  <h3 className="text-3xl font-black text-slate-900 dark:text-white leading-tight tracking-tight">{viewingSong.title}</h3>
                  <p className="text-base font-black text-indigo-500 dark:text-indigo-400 uppercase tracking-widest mt-0.5">{viewingSong.artist}</p>
                </div>
              </div>
              <button 
                onClick={() => setViewingSong(null)} 
                className="p-4 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-full transition-all text-slate-400 hover:text-slate-800 dark:hover:text-white hover:rotate-90"
              >
                <X size={32}/>
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-10 space-y-10 custom-scrollbar dark:bg-slate-950 transition-colors duration-300">
              <div className="grid md:grid-cols-2 gap-10">
                <section className="space-y-6">
                  <h5 className="flex items-center gap-3 text-indigo-600 dark:text-indigo-400 font-black text-xs uppercase tracking-[0.2em] border-b-2 border-indigo-50 dark:border-indigo-900/30 pb-3">
                    <FileText size={20} /> Letra e Cifra
                  </h5>
                  <div className="bg-slate-900 dark:bg-black text-slate-200 p-8 rounded-[40px] font-mono text-sm leading-relaxed whitespace-pre-wrap shadow-2xl border border-slate-800 dark:border-slate-900 select-all overflow-x-auto">
                    {viewingSong.chords && <div className="text-indigo-400 font-black mb-8 pb-4 border-b border-indigo-900/50 text-xl tracking-tighter uppercase">{viewingSong.chords}</div>}
                    {viewingSong.lyrics}
                  </div>
                </section>

                <div className="space-y-10">
                  <section className="space-y-6">
                    <h5 className="flex items-center gap-3 text-indigo-600 dark:text-indigo-400 font-black text-xs uppercase tracking-[0.2em] border-b-2 border-indigo-50 dark:border-indigo-900/30 pb-3">
                      <Youtube size={20} /> Mídia do YouTube
                    </h5>
                    <div className="grid gap-4">
                      {viewingSong.youtubeUrl && (
                        <StudyLink label="Vídeo Original" url={viewingSong.youtubeUrl} color="rose" />
                      )}
                      {viewingSong.tutorialUrl && (
                        <StudyLink label="Tutorial / Aula" url={viewingSong.tutorialUrl} color="indigo" />
                      )}
                      {viewingSong.vocalPartsUrl && (
                        <StudyLink label="Divisão de Vozes" url={viewingSong.vocalPartsUrl} color="emerald" />
                      )}
                    </div>
                  </section>
                  
                  <section className="space-y-6">
                    <h5 className="flex items-center gap-3 text-indigo-600 dark:text-indigo-400 font-black text-xs uppercase tracking-[0.2em] border-b-2 border-indigo-50 dark:border-indigo-900/30 pb-3">
                      <Info size={20} /> Observações Técnicas
                    </h5>
                    <div className="p-8 bg-indigo-50/50 dark:bg-indigo-900/20 border-2 border-indigo-100 dark:border-indigo-900/50 rounded-[35px] text-sm text-indigo-900 dark:text-indigo-100 font-medium leading-relaxed italic relative overflow-hidden transition-colors">
                       <div className="absolute top-0 left-0 w-2 h-full bg-indigo-500"></div>
                      {viewingSong.notes || 'Sem observações específicas para esta canção.'}
                    </div>
                  </section>
                </div>
              </div>
            </div>
            
            <div className="p-8 bg-slate-50 dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-4 transition-colors duration-300">
              <button 
                onClick={() => setViewingSong(null)} 
                className="px-12 py-5 bg-slate-900 dark:bg-black text-white font-black rounded-3xl hover:bg-black dark:hover:bg-slate-800 hover:scale-[1.02] active:scale-95 transition-all shadow-2xl shadow-slate-200 dark:shadow-none"
              >
                FECHAR VISUALIZAÇÃO
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const StudyLink = ({ label, url, color }: { label: string, url: string, color: string }) => (
  <a href={url} target="_blank" rel="noreferrer" className={`flex items-center justify-between p-5 bg-white dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-700 rounded-3xl hover:border-${color}-500 dark:hover:border-${color}-400 hover:shadow-xl transition-all group shadow-sm`}>
    <div className="flex items-center gap-5 text-left">
      <div className={`w-12 h-12 rounded-2xl bg-${color}-50 dark:bg-${color}-900/30 text-${color}-600 dark:text-${color}-400 flex items-center justify-center group-hover:scale-110 transition-transform shadow-inner`}><Youtube size={24} /></div>
      <span className="text-xs font-black text-slate-800 dark:text-white uppercase tracking-widest">{label}</span>
    </div>
    <ExternalLink size={20} className="text-slate-300 dark:text-slate-600 group-hover:text-indigo-500 transition-colors" />
  </a>
);

export default Schedule;
