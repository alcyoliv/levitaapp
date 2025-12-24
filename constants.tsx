
import React from 'react';
import { LayoutDashboard, Calendar, Music, Users, Wrench } from 'lucide-react';
import { Page, ServiceType } from './types';

export const NAVIGATION_ITEMS = [
  { id: 'dashboard' as Page, label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
  { id: 'schedule' as Page, label: 'Agenda', icon: <Calendar size={20} /> },
  { id: 'repertoire' as Page, label: 'Repertório', icon: <Music size={20} /> },
  { id: 'members' as Page, label: 'Membros', icon: <Users size={20} /> },
  { id: 'tools' as Page, label: 'Ferramentas', icon: <Wrench size={20} /> },
];

// Lista exata de 22 membros conforme a solicitação mais recente
export const INITIAL_MEMBERS_NAMES = [
  'ALCY', 'MOACIR', 'NEIDE', 'ZILÁ', 'IRACEMA', 'MAYZA', 'ISABELE',
  'LUCIANO', 'GABRIEL', 'OUTAIR', 'LUIZ CARLOS', 'ELTON', 'MAURÍCIO',
  'ISRAEL', 'CHARLES', 'JESSÉ', 'GUILHERME', 'ELIACIR', 'JUAN',
  'LUCAS', 'BEATRIZ', 'SOPHIA'
];

export const SERVICE_CONFIG = {
  [ServiceType.ORACAO]: { day: 3, time: '19:00h' }, // Quarta-feira
  [ServiceType.JOVENS]: { day: 6, time: '19:00h' }, // Sábado
  [ServiceType.EBD]: { day: 0, time: '09:00h' },    // Domingo Manhã
  [ServiceType.CELEBRACAO]: { day: 0, time: '19:00h' }, // Domingo Noite
};
