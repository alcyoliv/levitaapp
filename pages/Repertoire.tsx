
import React, { useState } from 'react';
import { Song } from '../types';
import { Search, Plus, Youtube, FileText, Music, Info, ExternalLink, Users, Trash2, Edit3, X, Save, AlertTriangle } from 'lucide-react';

interface RepertoireProps {
  songs: Song[];
  onAdd: (s: Song) => void;
  onUpdate: (s: Song) => void;
  onDelete: (id: string) => void;
}

const Repertoire: React.FC<RepertoireProps> = ({ songs, onAdd, onUpdate, onDelete }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSong, setEditingSong] = useState<Partial<Song> | null>(null);

  const filteredSongs = songs.filter(s => 
    s.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.artist.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const songData = Object.fromEntries(formData.entries()) as any;
    
    if (editingSong?.id) {
      onUpdate({ ...editingSong, ...songData } as Song);
    } else {
      onAdd({ ...songData, id: `s-${Date.now()}` } as Song);
    }
    setIsModalOpen(false);
    setEditingSong(null);
  };

  const openEdit = (song: Song) => {
    setEditingSong(song);
    setIsModalOpen(true);
  };

  const confirmDelete = (id: string, title: string) => {
    if (window.confirm(`Tem certeza que deseja remover "${title}" do repertório ministerial?`)) {
      onDelete(id);
      if (selectedSong?.id === id) setSelectedSong(null);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in zoom-in-95 duration-500 pb-10 transition-colors duration-300">
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input 
            type="text" 
            placeholder="Buscar por música ou artista..."
            className="w-full pl-12 pr-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all dark:text-white"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <button 
            onClick={() => { setEditingSong(null); setIsModalOpen(true); }}
            className="flex-1 md:flex-none px-6 py-3 bg-indigo-600 dark:bg-indigo-500 text-white font-black rounded-2xl shadow-lg shadow-indigo-200 dark:shadow-none hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 uppercase tracking-widest text-xs"
          >
            <Plus size={20} /> Nova Música
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Lista Lateral com Ações Rápidas */}
        <div className="lg:col-span-1 space-y-4 max-h-[70vh] overflow-y-auto pr-2 custom-scrollbar transition-colors">
          {filteredSongs.length > 0 ? filteredSongs.map(song => (
            <div key={song.id} className="relative group">
              <button
                onClick={() => setSelectedSong(song)}
                className={`
                  w-full p-6 text-left rounded-[2rem] border transition-all relative
                  ${selectedSong?.id === song.id 
                    ? 'bg-indigo-600 border-indigo-600 shadow-xl text-white' 
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-600 text-slate-800 dark:text-slate-100 shadow-sm'}
                `}
              >
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-black truncate pr-12 tracking-tight">{song.title}</h4>
                  <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-lg ${selectedSong?.id === song.id ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border dark:border-slate-700'}`}>
                    {song.key}
                  </span>
                </div>
                <p className={`text-xs font-black uppercase tracking-widest ${selectedSong?.id === song.id ? 'text-indigo-100' : 'text-slate-500 dark:text-slate-400'}`}>{song.artist}</p>
              </button>
              
              {/* Botões Flutuantes na Lista (Hover) */}
              <div className="absolute right-4 top-1/2 -translate-y-1/2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={(e) => { e.stopPropagation(); openEdit(song); }}
                  className={`p-2 rounded-xl border transition-all shadow-lg ${selectedSong?.id === song.id ? 'bg-white text-indigo-600 border-white' : 'bg-indigo-600 text-white border-indigo-500'}`}
                  title="Editar"
                >
                  <Edit3 size={14} />
                </button>
                <button 
                  onClick={(e) => { e.stopPropagation(); confirmDelete(song.id, song.title); }}
                  className={`p-2 rounded-xl border transition-all shadow-lg ${selectedSong?.id === song.id ? 'bg-white text-rose-600 border-white' : 'bg-rose-600 text-white border-rose-500'}`}
                  title="Excluir"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          )) : (
            <div className="p-12 text-center bg-slate-50 dark:bg-slate-900 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800 text-slate-400 transition-colors">
              Nenhuma música encontrada.
            </div>
          )}
        </div>

        {/* Painel de Detalhes Principal */}
        <div className="lg:col-span-2">
          {selectedSong ? (
            <div className="bg-white dark:bg-slate-900 rounded-[3rem] border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden transition-colors">
              <div className="p-8 border-b border-slate-100 dark:border-slate-800 flex items-start justify-between bg-gradient-to-r from-slate-50 to-white dark:from-slate-900 dark:to-slate-800 transition-colors">
                <div>
                  <h2 className="text-3xl font-black text-slate-900 dark:text-white mb-1 tracking-tighter">{selectedSong.title}</h2>
                  <p className="text-lg text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest text-sm">{selectedSong.artist}</p>
                </div>
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => openEdit(selectedSong)} 
                    className="p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:border-indigo-600 dark:hover:border-indigo-500 transition-all shadow-sm flex items-center gap-2 font-black text-[10px] uppercase px-4"
                  >
                    <Edit3 size={18} /> EDITAR
                  </button>
                  <button 
                    onClick={() => confirmDelete(selectedSong.id, selectedSong.title)} 
                    className="p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-400 hover:text-rose-600 hover:border-rose-600 transition-all shadow-sm flex items-center gap-2 font-black text-[10px] uppercase px-4"
                  >
                    <Trash2 size={18} /> EXCLUIR
                  </button>
                  <span className="flex flex-col items-center p-3.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 rounded-2xl border border-indigo-100 dark:border-indigo-900 shadow-inner min-w-[75px]">
                    <span className="text-[10px] uppercase font-black opacity-60 tracking-widest">Tom</span>
                    <span className="text-2xl font-black tracking-tighter">{selectedSong.key}</span>
                  </span>
                </div>
              </div>

              <div className="grid md:grid-cols-2 divide-x divide-slate-100 dark:divide-slate-800">
                <div className="p-8 space-y-8">
                  <section>
                    <h5 className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-black text-xs uppercase tracking-[0.2em] mb-4">
                      <FileText size={18} /> Letra & Cifra
                    </h5>
                    <div className="bg-slate-900 dark:bg-black text-slate-200 p-8 rounded-[2.5rem] font-mono text-sm leading-relaxed whitespace-pre-wrap overflow-x-auto max-h-[450px] shadow-2xl border border-slate-800 dark:border-slate-900 transition-colors custom-scrollbar select-all">
                      {selectedSong.chords && <div className="text-indigo-400 font-black mb-6 border-b border-indigo-900/50 pb-3 uppercase tracking-widest text-lg">{selectedSong.chords}</div>}
                      {selectedSong.lyrics}
                    </div>
                  </section>
                </div>

                <div className="p-8 bg-slate-50/30 dark:bg-slate-950/30 space-y-8 transition-colors">
                  <section className="space-y-4">
                    <h5 className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-black text-xs uppercase tracking-[0.2em]">
                      <Youtube size={18} /> Mídia & Links
                    </h5>
                    <div className="grid gap-3">
                      <MediaLink icon={<Youtube className="text-rose-500" />} label="Original" url={selectedSong.youtubeUrl} />
                      <MediaLink icon={<Music className="text-indigo-500" />} label="Vídeo Aula" url={selectedSong.tutorialUrl} />
                      <MediaLink icon={<Users className="text-emerald-500" />} label="Divisão de Vozes" url={selectedSong.vocalPartsUrl} />
                    </div>
                  </section>
                  <section className="space-y-4">
                    <h5 className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-black text-xs uppercase tracking-[0.2em]">
                      <Info size={18} /> Guia de Dinâmica
                    </h5>
                    <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-medium italic relative shadow-sm overflow-hidden transition-colors">
                      <div className="absolute left-0 top-0 w-1.5 h-full bg-indigo-500/50"></div>
                      {selectedSong.notes || 'Nenhuma observação técnica cadastrada.'}
                    </div>
                  </section>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center bg-white dark:bg-slate-900 rounded-[3rem] border-4 border-slate-100 dark:border-slate-800 border-dashed text-slate-400 p-24 text-center transition-colors">
              <Music size={80} className="mb-6 opacity-5 dark:opacity-2" />
              <p className="text-xl font-black text-slate-800 dark:text-slate-200 tracking-tight">Acervo de Músicas</p>
              <p className="text-sm mt-2 font-medium">Selecione uma canção ou use os ícones de ação rápida para gerenciar o repertório.</p>
            </div>
          )}
        </div>
      </div>

      {/* Modal de Cadastro / Edição */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 dark:bg-black/80 backdrop-blur-md transition-colors flex flex-row">
          <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 border border-slate-100 dark:border-slate-800 transition-colors flex flex-row">
            <div className="flex-1">
              <div className="p-8 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900/50 transition-colors">
                <h3 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">{editingSong ? 'Editar Canção' : 'Cadastrar Canção'}</h3>
              </div>
              <form id="song-form" onSubmit={handleSave} className="p-8 space-y-6 max-h-[80vh] overflow-y-auto custom-scrollbar">
                <div className="grid md:grid-cols-2 gap-5">
                  <Input name="title" label="Nome da Música" defaultValue={editingSong?.title} required />
                  <Input name="artist" label="Artista / Ministério" defaultValue={editingSong?.artist} required />
                  <Input name="key" label="Tom Original" defaultValue={editingSong?.key} placeholder="Ex: G, Am, F#m" required />
                  <Input name="youtubeUrl" label="Link YouTube Original" defaultValue={editingSong?.youtubeUrl} />
                  <Input name="tutorialUrl" label="Link YouTube Aula" defaultValue={editingSong?.tutorialUrl} />
                  <Input name="vocalPartsUrl" label="Link YouTube Vozes" defaultValue={editingSong?.vocalPartsUrl} />
                </div>
                <TextArea name="chords" label="Cifra (Resumo ou Link)" defaultValue={editingSong?.chords} rows={2} />
                <TextArea name="lyrics" label="Letra Completa" defaultValue={editingSong?.lyrics} rows={6} />
                <TextArea name="notes" label="Observações de Dinâmica" defaultValue={editingSong?.notes} rows={2} />
              </form>
            </div>

            <div className="w-24 bg-slate-50 dark:bg-slate-800/50 flex flex-col items-center justify-center gap-8 border-l border-slate-100 dark:border-slate-800 transition-colors">
              <button 
                type="submit"
                form="song-form"
                className="w-16 h-16 bg-indigo-600 dark:bg-indigo-500 text-white rounded-2xl flex items-center justify-center shadow-xl shadow-indigo-200 dark:shadow-none hover:bg-indigo-700 dark:hover:bg-indigo-400 transition-all hover:-translate-y-1"
                title="Salvar Música"
              >
                <Save size={28} />
              </button>

              <button 
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="w-16 h-16 bg-white dark:bg-slate-700 text-slate-400 dark:text-slate-400 border border-slate-200 dark:border-slate-600 rounded-2xl flex items-center justify-center hover:bg-rose-50 dark:hover:bg-rose-900/20 hover:text-rose-600 transition-all"
                title="Fechar Janela"
              >
                <X size={28} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const MediaLink = ({ icon, label, url }: { icon: any, label: string, url: string }) => (
  <a 
    href={url || '#'} 
    target={url ? "_blank" : "_self"} 
    rel="noreferrer" 
    className={`
      flex items-center justify-between p-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl transition-all shadow-sm
      ${url ? 'hover:border-indigo-400 dark:hover:border-indigo-500 hover:shadow-lg hover:-translate-y-0.5 group' : 'opacity-30 grayscale cursor-not-allowed'}
    `}
  >
    <div className="flex items-center gap-4 text-left">
      <div className="p-2 bg-slate-50 dark:bg-slate-700 rounded-xl shadow-inner group-hover:scale-110 transition-transform">
        {icon}
      </div>
      <span className="text-[10px] font-black text-slate-800 dark:text-white uppercase tracking-widest">{label}</span>
    </div>
    <ExternalLink size={16} className="text-slate-300 dark:text-slate-600 group-hover:text-indigo-500" />
  </a>
);

const Input = ({ label, ...props }: any) => (
  <div className="space-y-1">
    <label className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 ml-1 tracking-widest">{label}</label>
    <input className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 outline-none text-sm font-bold dark:text-white transition-all shadow-sm" {...props} />
  </div>
);

const TextArea = ({ label, ...props }: any) => (
  <div className="space-y-1">
    <label className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 ml-1 tracking-widest">{label}</label>
    <textarea className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 outline-none text-sm font-bold dark:text-white transition-all resize-none shadow-sm" {...props} />
  </div>
);

export default Repertoire;
