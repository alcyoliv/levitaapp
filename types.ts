
export enum ServiceType {
  ORACAO = 'Culto de Oração',
  JOVENS = 'Culto de Jovens',
  EBD = 'Escola Bíblica Dominical',
  CELEBRACAO = 'Culto de Celebração'
}

export interface Member {
  id: string;
  name: string;
  roles: string[];
  instruments: string[];
  voiceType?: string;
  photoUrl?: string;
  status: 'Disponível' | 'Indisponível' | 'Viagem';
}

export interface Song {
  id: string;
  title: string;
  artist: string;
  lyrics: string;
  chords: string;
  key: string;
  youtubeUrl: string;
  tutorialUrl: string;
  vocalPartsUrl: string;
  notes: string;
}

export interface ScheduleEvent {
  id: string;
  date: Date;
  type: ServiceType;
  time: string;
  team: {
    memberId: string;
    role: string;
    confirmed: boolean;
  }[];
  repertoire: string[]; // Song IDs
}

export type Page = 'dashboard' | 'schedule' | 'repertoire' | 'members' | 'tools';
