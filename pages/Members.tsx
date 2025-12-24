
import React, { useState, useRef } from 'react';
import { Member } from '../types';
import { Music, Mic2, Search, UserPlus, Trash2, Edit3, X, Image as ImageIcon, Save, Camera, Upload, RefreshCw } from 'lucide-react';

interface MembersProps {
  members: Member[];
  onAdd: (m: Member) => void;
  onUpdate: (m: Member) => void;
  onDelete: (id: string) => void;
}

const Members: React.FC<MembersProps> = ({ members, onAdd, onUpdate, onDelete }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<Partial<Member> | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredMembers = members.filter(m => 
    m.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Função para comprimir e redimensionar a imagem antes de salvar no LocalStorage
  const optimizeImage = (base64Str: string): Promise<string> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.src = base64Str;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 400;
        const MAX_HEIGHT = 400;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          // Fundo branco para JPEGs
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);
        }
        resolve(canvas.toDataURL('image/jpeg', 0.7)); // 70% de qualidade para economizar espaço
      };
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsOptimizing(true);
      const reader = new FileReader();
      reader.onloadend = async () => {
        const optimized = await optimizeImage(reader.result as string);
        setPreviewImage(optimized);
        setIsOptimizing(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const removePreviewImage = () => {
    setPreviewImage(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSave = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const form = document.getElementById('member-form') as HTMLFormElement;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    const formData = new FormData(form);
    
    const memberData: Member = {
      id: editingMember?.id || `m-${Date.now()}`,
      name: formData.get('name') as string,
      status: formData.get('status') as any,
      roles: (formData.get('roles') as string).split(',').map(r => r.trim()).filter(Boolean),
      instruments: (formData.get('instruments') as string).split(',').map(i => i.trim()).filter(Boolean),
      voiceType: formData.get('voiceType') as string,
      photoUrl: previewImage || undefined
    };
    
    if (editingMember?.id) {
      onUpdate(memberData);
    } else {
      onAdd(memberData);
    }
    closeModal();
  };

  const openEdit = (member: Member) => {
    setEditingMember(member);
    setPreviewImage(member.photoUrl || null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingMember(null);
    setPreviewImage(null);
    setIsOptimizing(false);
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500 pb-10 transition-colors">
      <div className="flex flex-col md:flex-row gap-6 items-center justify-between">
        <div>
          <h2 className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter">Corpo Ministerial</h2>
          <p className="text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest text-xs mt-1">Gestão de levitas e prontidão espiritual.</p>
        </div>
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <input 
              type="text" 
              placeholder="Pesquisar por nome..."
              className="w-full pl-12 pr-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/10 shadow-sm dark:text-white transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button 
            onClick={() => { setEditingMember(null); setPreviewImage(null); setIsModalOpen(true); }}
            className="px-6 py-3.5 bg-indigo-600 dark:bg-indigo-500 text-white rounded-2xl hover:bg-indigo-700 shadow-xl shadow-indigo-200 dark:shadow-none flex items-center gap-2 font-black uppercase tracking-widest text-xs transition-all hover:-translate-y-1"
          >
            <UserPlus size={20} /> <span className="hidden sm:inline">Adicionar</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {filteredMembers.map((member) => (
          <div key={member.id} className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-2xl transition-all group overflow-hidden flex flex-col transition-colors duration-300">
            <div className="p-8 flex-1">
              <div className="flex justify-between items-start mb-6">
                <div className="relative group/photo">
                  <img 
                    src={member.photoUrl || `https://ui-avatars.com/api/?name=${member.name}&background=6366f1&color=fff&size=128`} 
                    alt={member.name} 
                    className="w-24 h-24 rounded-3xl object-cover ring-4 ring-slate-50 dark:ring-slate-800 bg-slate-100 dark:bg-slate-800 shadow-lg group-hover:scale-105 transition-transform"
                  />
                  <div className={`absolute -bottom-2 -right-2 w-7 h-7 rounded-full border-4 border-white dark:border-slate-900 shadow-sm ${
                    member.status === 'Disponível' ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-700'
                  }`}></div>
                </div>
                <div className="flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => openEdit(member)} className="p-2.5 bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 rounded-xl hover:bg-indigo-600 hover:text-white transition-all shadow-sm">
                    <Edit3 size={16} />
                  </button>
                  <button onClick={() => { if(window.confirm(`Excluir ${member.name}?`)) onDelete(member.id); }} className="p-2.5 bg-rose-50 dark:bg-rose-900/40 text-rose-600 dark:text-rose-400 rounded-xl hover:bg-rose-600 hover:text-white transition-all shadow-sm">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <h3 className="text-2xl font-black text-slate-800 dark:text-white mb-1 tracking-tight">{member.name}</h3>
              <p className="text-[10px] font-black uppercase text-indigo-500 dark:text-indigo-400 tracking-[0.2em] mb-4">{member.voiceType || 'Voz não definida'}</p>
              
              <div className="flex flex-wrap gap-2 mb-8">
                {member.roles.map((role, i) => (
                  <span key={i} className="flex items-center gap-1.5 text-[9px] font-black uppercase bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-3 py-1.5 rounded-xl border border-slate-200/50 dark:border-slate-700 transition-colors">
                    {role === 'Voz' ? <Mic2 size={12} /> : <Music size={12} />} {role}
                  </span>
                ))}
              </div>

              <div className="space-y-2 pt-6 border-t border-slate-100 dark:border-slate-800 transition-colors">
                <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-tight">
                  <Music size={16} className="text-indigo-400 dark:text-indigo-600" />
                  <span className="truncate">{member.instruments.join(', ')}</span>
                </div>
              </div>
            </div>
            
            <div className={`px-8 py-4 text-center text-[10px] font-black uppercase tracking-[0.3em] transition-colors ${
              member.status === 'Disponível' ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400' : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-600'
            }`}>
              {member.status}
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 dark:bg-black/80 backdrop-blur-md">
          <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-[3rem] shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-300 border border-slate-100 dark:border-slate-800 transition-colors flex flex-row h-[600px] max-h-[90vh]">
            
            {/* Formulário Principal */}
            <div className="flex-1 flex flex-col">
              <div className="p-8 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900/50 transition-colors">
                <h3 className="text-2xl font-black text-slate-800 dark:text-white tracking-tighter">{editingMember ? 'Editar Levita' : 'Novo Membro'}</h3>
              </div>
              <div className="flex-1 overflow-y-auto custom-scrollbar p-8">
                <form id="member-form" onSubmit={handleSave} className="space-y-6">
                  {/* Foto de Perfil Upload */}
                  <div className="flex flex-col items-center space-y-4 mb-8">
                    <div className="relative group">
                      <div className="w-32 h-32 rounded-[2.5rem] overflow-hidden bg-slate-100 dark:bg-slate-800 border-4 border-white dark:border-slate-700 shadow-xl transition-all group-hover:ring-4 group-hover:ring-indigo-500/30 relative">
                        {previewImage ? (
                          <img src={previewImage} className="w-full h-full object-cover" alt="Preview" />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 dark:text-slate-500">
                            <Camera size={40} className="mb-2" />
                            <span className="text-[10px] font-black uppercase tracking-widest">Sem Foto</span>
                          </div>
                        )}
                        {isOptimizing && (
                          <div className="absolute inset-0 bg-indigo-600/80 backdrop-blur-sm flex flex-col items-center justify-center text-white p-4 text-center">
                            <RefreshCw size={24} className="animate-spin mb-2" />
                            <span className="text-[9px] font-black uppercase tracking-widest">Otimizando Foto...</span>
                          </div>
                        )}
                      </div>
                      <div className="absolute -bottom-2 -right-2 flex gap-2">
                        <button 
                          type="button"
                          disabled={isOptimizing}
                          onClick={() => fileInputRef.current?.click()}
                          className="w-10 h-10 bg-indigo-600 text-white rounded-xl shadow-lg flex items-center justify-center hover:bg-indigo-700 transition-all hover:scale-110 disabled:opacity-50"
                        >
                          <Upload size={18} />
                        </button>
                        {previewImage && (
                          <button 
                            type="button"
                            onClick={removePreviewImage}
                            className="w-10 h-10 bg-rose-500 text-white rounded-xl shadow-lg flex items-center justify-center hover:bg-rose-600 transition-all hover:scale-110"
                          >
                            <Trash2 size={18} />
                          </button>
                        )}
                      </div>
                      <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handleFileChange} 
                        className="hidden" 
                        accept="image/*"
                      />
                    </div>
                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">
                      {isOptimizing ? 'Redimensionando para cache local...' : 'Toque no ícone para carregar foto'}
                    </p>
                  </div>

                  <Input name="name" label="Nome Completo" defaultValue={editingMember?.name} required />
                  <div className="grid grid-cols-2 gap-5">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 ml-1 tracking-widest">Status</label>
                      <select name="status" defaultValue={editingMember?.status || 'Disponível'} className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 outline-none text-sm font-black dark:text-white transition-all shadow-sm">
                        <option value="Disponível">Disponível</option>
                        <option value="Indisponível">Indisponível</option>
                        <option value="Viagem">Em Viagem</option>
                      </select>
                    </div>
                    <Input name="voiceType" label="Tipo de Voz" defaultValue={editingMember?.voiceType} placeholder="Ex: Soprano, Baixo" />
                  </div>
                  <Input name="roles" label="Funções (Voz, Instrumento...)" defaultValue={editingMember?.roles?.join(', ')} placeholder="Voz, Instrumento, Apoio" required />
                  <Input name="instruments" label="Instrumentos" defaultValue={editingMember?.instruments?.join(', ')} placeholder="Violão, Teclado" />
                </form>
              </div>
            </div>

            {/* Barra Lateral Centralizada de Ações */}
            <div className="w-24 bg-slate-50 dark:bg-slate-800/50 flex flex-col items-center justify-center gap-8 border-l border-slate-100 dark:border-slate-800 transition-colors">
              <button 
                type="button"
                disabled={isOptimizing}
                onClick={() => handleSave()}
                className="w-16 h-16 bg-indigo-600 dark:bg-indigo-500 text-white rounded-2xl flex items-center justify-center shadow-xl shadow-indigo-200 dark:shadow-none hover:bg-indigo-700 dark:hover:bg-indigo-400 transition-all hover:-translate-y-1 disabled:opacity-50"
                title="Salvar Membro"
              >
                <Save size={28} />
              </button>

              <button 
                type="button"
                onClick={closeModal}
                className="w-16 h-16 bg-white dark:bg-slate-700 text-slate-400 dark:text-slate-400 border border-slate-200 dark:border-slate-600 rounded-2xl flex items-center justify-center hover:bg-rose-50 dark:hover:bg-rose-900/20 hover:text-rose-600 transition-all"
                title="Fechar Janela"
              >
                <X size={28} />
              </button>
              
              <div className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase vertical-text tracking-[0.4em] pointer-events-none">
                AÇÕES
              </div>
            </div>

          </div>
        </div>
      )}

      <style>{`
        .vertical-text {
          writing-mode: vertical-rl;
          transform: rotate(180deg);
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(0, 0, 0, 0.1);
          border-radius: 10px;
        }
        .dark .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.1);
        }
      `}</style>
    </div>
  );
};

const Input = ({ label, ...props }: any) => (
  <div className="space-y-1">
    <label className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 ml-1 tracking-widest">{label}</label>
    <input className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 outline-none text-sm font-bold dark:text-white transition-all shadow-sm" {...props} />
  </div>
);

export default Members;
