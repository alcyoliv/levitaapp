
import { Member, Song, ScheduleEvent } from '../types';

/**
 * Constantes de chaves para o LocalStorage
 */
const DB_KEYS = {
  MEMBERS: 'levitaapp_v1_members',
  SONGS: 'levitaapp_v1_songs',
  SCHEDULE: 'levitaapp_v1_schedule'
};

/**
 * Utilitário genérico para salvar no LocalStorage
 */
const save = (key: string, data: any) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error(`Erro ao salvar dados localmente (${key}):`, error);
  }
};

/**
 * Utilitário genérico para carregar do LocalStorage com reidratação de datas
 */
const load = (key: string) => {
  try {
    const data = localStorage.getItem(key);
    if (!data) return null;
    
    const parsed = JSON.parse(data);
    
    // Se for a agenda, precisamos converter strings de data de volta para objetos Date
    if (key === DB_KEYS.SCHEDULE) {
      return parsed.map((event: any) => ({
        ...event,
        date: new Date(event.date)
      }));
    }
    
    return parsed;
  } catch (error) {
    console.error(`Erro ao carregar dados locais (${key}):`, error);
    return null;
  }
};

// --- SERVIÇOS DE MEMBROS ---

export const getMembers = (): Member[] => {
  return load(DB_KEYS.MEMBERS) || [];
};

export const saveMember = (member: Member) => {
  const members = getMembers();
  const index = members.findIndex(m => m.id === member.id);
  if (index !== -1) {
    members[index] = member;
  } else {
    members.push(member);
  }
  save(DB_KEYS.MEMBERS, members);
};

export const deleteMember = (id: string) => {
  const members = getMembers().filter(m => m.id !== id);
  save(DB_KEYS.MEMBERS, members);
};

// --- SERVIÇOS de REPERTÓRIO ---

export const getSongs = (): Song[] => {
  return load(DB_KEYS.SONGS) || [];
};

export const saveSong = (song: Song) => {
  const songs = getSongs();
  const index = songs.findIndex(s => s.id === song.id);
  if (index !== -1) {
    songs[index] = song;
  } else {
    songs.push(song);
  }
  save(DB_KEYS.SONGS, songs);
};

export const deleteSong = (id: string) => {
  const songs = getSongs().filter(s => s.id !== id);
  save(DB_KEYS.SONGS, songs);
};

// --- SERVIÇOS DE AGENDA ---

export const getSchedule = (): ScheduleEvent[] => {
  return load(DB_KEYS.SCHEDULE) || [];
};

export const saveScheduleEvent = (event: ScheduleEvent) => {
  const schedule = getSchedule();
  const index = schedule.findIndex(e => e.id === event.id);
  if (index !== -1) {
    schedule[index] = event;
  } else {
    schedule.push(event);
  }
  save(DB_KEYS.SCHEDULE, schedule);
};

export const deleteScheduleEvent = (id: string) => {
  const schedule = getSchedule().filter(e => e.id !== id);
  save(DB_KEYS.SCHEDULE, schedule);
};

/**
 * Função para limpar todos os dados (útil para debug ou reset)
 */
export const clearAllData = () => {
  Object.values(DB_KEYS).forEach(key => localStorage.removeItem(key));
};
