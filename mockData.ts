
import { Member, Song, ScheduleEvent, ServiceType } from './types';
import { INITIAL_MEMBERS_NAMES, SERVICE_CONFIG } from './constants';

export const generateMembers = (): Member[] => {
  return INITIAL_MEMBERS_NAMES.map((name, index) => ({
    id: `m-${index}`,
    name,
    roles: index % 3 === 0 ? ['Voz'] : index % 3 === 1 ? ['Instrumento'] : ['Apoio'],
    instruments: index % 4 === 0 ? ['Violão'] : index % 4 === 1 ? ['Teclado'] : index % 4 === 2 ? ['Bateria'] : ['Baixo'],
    voiceType: index % 3 === 0 ? 'Soprano' : index % 3 === 1 ? 'Contralto' : 'Barítono',
    status: 'Disponível'
  }));
};

export const generateSongs = (): Song[] => [
  {
    id: 's-1',
    title: 'A Casa É Sua',
    artist: 'Casa Worship',
    lyrics: 'Essa casa é sua casa / Nós deixamos ela pra Você, Jesus / Vem pra cá, entra na minha casa / Toma o Teu lugar...',
    chords: 'G C D Em',
    key: 'G',
    youtubeUrl: 'https://www.youtube.com/watch?v=R_f68X_1TfU',
    tutorialUrl: 'https://www.youtube.com/watch?v=R_f68X_1TfU',
    vocalPartsUrl: '',
    notes: 'Começar apenas com teclado suave. Aumentar intensidade no refrão.'
  },
  {
    id: 's-2',
    title: 'Bondade de Deus',
    artist: 'Isaías Saad',
    lyrics: 'Te amo Deus / Tua graça nunca falha / Todos os meus dias / Em Tuas mãos eu estive...',
    chords: 'A D E F#m',
    key: 'A',
    youtubeUrl: 'https://www.youtube.com/watch?v=yYvK2O73NIs',
    tutorialUrl: 'https://www.youtube.com/watch?v=yYvK2O73NIs',
    vocalPartsUrl: '',
    notes: 'Dar destaque para as vozes femininas na ponte.'
  },
  {
    id: 's-3',
    title: 'Lindo És',
    artist: 'Kingdom Culture',
    lyrics: 'Lindo, lindo, lindo és / Glória, glória eu Te dou / Jesus, Jesus...',
    chords: 'C G Am F',
    key: 'C',
    youtubeUrl: 'https://www.youtube.com/watch?v=Xh0l88v_U8M',
    tutorialUrl: '',
    vocalPartsUrl: '',
    notes: 'Crescendo suave até o coro.'
  },
  {
    id: 's-4',
    title: 'Só Tu És Santo',
    artist: 'Morada',
    lyrics: 'Só Tu és santo / Só Tu és santo / Não há outro como Tu / Não há outro como Tu...',
    chords: 'E B C#m A',
    key: 'E',
    youtubeUrl: 'https://www.youtube.com/watch?v=N4f8P4-fX_k',
    tutorialUrl: '',
    vocalPartsUrl: '',
    notes: 'Foco na harmonia vocal no refrão.'
  }
];

export const generateSchedule = (members: Member[], songs: Song[]): ScheduleEvent[] => {
  const events: ScheduleEvent[] = [];
  const now = new Date();
  
  // Geração de Agenda Anual
  for (let i = -10; i < 365; i++) {
    const d = new Date(now);
    d.setDate(now.getDate() + i);
    const dayOfWeek = d.getDay();

    Object.entries(SERVICE_CONFIG).forEach(([type, config]) => {
      if (config.day === dayOfWeek) {
        // Seleção rotativa simples de membros
        const startIndex = (i + events.length) % members.length;
        const selectedMembers = members.slice(startIndex, startIndex + 5);
        
        const team = selectedMembers.map((m, idx) => ({
          memberId: m.id,
          role: idx === 0 ? 'Ministro' : idx < 3 ? 'Backing' : 'Instrumento',
          confirmed: true
        }));

        events.push({
          id: `e-${d.getTime()}-${type.replace(/\s+/g, '')}`,
          date: new Date(d),
          type: type as ServiceType,
          time: config.time,
          team,
          repertoire: songs.map(s => s.id)
        });
      }
    });
  }
  return events;
};
