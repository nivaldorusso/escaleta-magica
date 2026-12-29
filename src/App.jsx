import React, { useState, useEffect, useRef, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from './lib/supabase';
import {
  Mic,
  MicOff,
  Play,
  Square,
  RotateCcw,
  Volume2,
  VolumeX,
  Star,
  Trophy,
  Music,
  Settings,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ChevronLeft,
  Award,
  Flame,
  Info,
  X,
  Sliders,
  Activity,
  Gauge,
} from 'lucide-react';

// ==========================================
// 1. CONSTANTES, CORES BOOMWHACKERS & MÚSICAS
// ==========================================

const NOTE_NAMES_EN = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const NOTE_NAMES_PT = ['Dó', 'Dó#', 'Ré', 'Ré#', 'Mi', 'Fá', 'Fá#', 'Sol', 'Sol#', 'Lá', 'Lá#', 'Si'];

// Padrão de cores Boomwhackers (didática infantil)
const NOTE_COLORS = {
  C: { bg: 'bg-red-500', active: 'bg-red-600', text: 'text-red-600', light: 'bg-red-100', border: 'border-red-500', hex: '#ef4444' },
  'C#': { bg: 'bg-red-700', active: 'bg-red-800', text: 'text-red-700', light: 'bg-red-200', border: 'border-red-700', hex: '#b91c1c' },
  D: { bg: 'bg-orange-500', active: 'bg-orange-600', text: 'text-orange-600', light: 'bg-orange-100', border: 'border-orange-500', hex: '#f97316' },
  'D#': { bg: 'bg-orange-700', active: 'bg-orange-800', text: 'text-orange-700', light: 'bg-orange-200', border: 'border-orange-700', hex: '#c2410c' },
  E: { bg: 'bg-yellow-400', active: 'bg-yellow-500', text: 'text-yellow-700', light: 'bg-yellow-100', border: 'border-yellow-500', hex: '#facc15' },
  F: { bg: 'bg-emerald-500', active: 'bg-emerald-600', text: 'text-emerald-600', light: 'bg-emerald-100', border: 'border-emerald-500', hex: '#10b981' },
  'F#': { bg: 'bg-emerald-700', active: 'bg-emerald-800', text: 'text-emerald-700', light: 'bg-emerald-200', border: 'border-emerald-700', hex: '#047857' },
  G: { bg: 'bg-sky-500', active: 'bg-sky-600', text: 'text-sky-600', light: 'bg-sky-100', border: 'border-sky-500', hex: '#0ea5e9' },
  'G#': { bg: 'bg-sky-700', active: 'bg-sky-800', text: 'text-sky-700', light: 'bg-sky-200', border: 'border-sky-700', hex: '#0369a1' },
  A: { bg: 'bg-indigo-500', active: 'bg-indigo-600', text: 'text-indigo-600', light: 'bg-indigo-100', border: 'border-indigo-500', hex: '#6366f1' },
  'A#': { bg: 'bg-indigo-700', active: 'bg-indigo-800', text: 'text-indigo-700', light: 'bg-indigo-200', border: 'border-indigo-700', hex: '#4338ca' },
  B: { bg: 'bg-purple-500', active: 'bg-purple-600', text: 'text-purple-600', light: 'bg-purple-100', border: 'border-purple-500', hex: '#a855f7' },
};

// Teclado virtual de 2 oitavas: C4 até C6
const KEYBOARD_KEYS = [
  { id: 'C4', note: 'C', pt: 'Dó', octave: 4, isBlack: false, freq: 261.63 },
  { id: 'C#4', note: 'C#', pt: 'Dó#', octave: 4, isBlack: true, freq: 277.18 },
  { id: 'D4', note: 'D', pt: 'Ré', octave: 4, isBlack: false, freq: 293.66 },
  { id: 'D#4', note: 'D#', pt: 'Ré#', octave: 4, isBlack: true, freq: 311.13 },
  { id: 'E4', note: 'E', pt: 'Mi', octave: 4, isBlack: false, freq: 329.63 },
  { id: 'F4', note: 'F', pt: 'Fá', octave: 4, isBlack: false, freq: 349.23 },
  { id: 'F#4', note: 'F#', pt: 'Fá#', octave: 4, isBlack: true, freq: 369.99 },
  { id: 'G4', note: 'G', pt: 'Sol', octave: 4, isBlack: false, freq: 392.0 },
  { id: 'G#4', note: 'G#', pt: 'Sol#', octave: 4, isBlack: true, freq: 415.3 },
  { id: 'A4', note: 'A', pt: 'Lá', octave: 4, isBlack: false, freq: 440.0 },
  { id: 'A#4', note: 'A#', pt: 'Lá#', octave: 4, isBlack: true, freq: 466.16 },
  { id: 'B4', note: 'B', pt: 'Si', octave: 4, isBlack: false, freq: 493.88 },
  { id: 'C5', note: 'C', pt: 'Dó', octave: 5, isBlack: false, freq: 523.25 },
  { id: 'C#5', note: 'C#', pt: 'Dó#', octave: 5, isBlack: true, freq: 554.37 },
  { id: 'D5', note: 'D', pt: 'Ré', octave: 5, isBlack: false, freq: 587.33 },
  { id: 'D#5', note: 'D#', pt: 'Ré#', octave: 5, isBlack: true, freq: 622.25 },
  { id: 'E5', note: 'E', pt: 'Mi', octave: 5, isBlack: false, freq: 659.25 },
  { id: 'F5', note: 'F', pt: 'Fá', octave: 5, isBlack: false, freq: 698.46 },
  { id: 'F#5', note: 'F#', pt: 'Fá#', octave: 5, isBlack: true, freq: 739.99 },
  { id: 'G5', note: 'G', pt: 'Sol', octave: 5, isBlack: false, freq: 783.99 },
  { id: 'G#5', note: 'G#', pt: 'Sol#', octave: 5, isBlack: true, freq: 830.61 },
  { id: 'A5', note: 'A', pt: 'Lá', octave: 5, isBlack: false, freq: 880.0 },
  { id: 'A#5', note: 'A#', pt: 'Lá#', octave: 5, isBlack: true, freq: 932.33 },
  { id: 'B5', note: 'B', pt: 'Si', octave: 5, isBlack: false, freq: 987.77 },
  { id: 'C6', note: 'C', pt: 'Dó', octave: 6, isBlack: false, freq: 1046.5 },
];

const KEY_FREQ_MAP = KEYBOARD_KEYS.reduce((acc, k) => {
  acc[k.id] = k.freq;
  return acc;
}, {});

function formatNoteName(noteId, notation = 'PT') {
  if (!noteId) return '';
  const match = noteId.match(/^([A-G]#?)(\d+)$/);
  if (!match) return noteId;
  const [, en, oct] = match;
  if (notation === 'EN') return `${en}${oct}`;
  const idx = NOTE_NAMES_EN.indexOf(en);
  return idx >= 0 ? `${NOTE_NAMES_PT[idx]}${oct}` : noteId;
}

function formatNoteShort(noteId, notation = 'PT') {
  if (!noteId) return '';
  const match = noteId.match(/^([A-G]#?)(\d+)$/);
  if (!match) return noteId;
  const [, en] = match;
  if (notation === 'EN') return en;
  const idx = NOTE_NAMES_EN.indexOf(en);
  return idx >= 0 ? NOTE_NAMES_PT[idx] : en;
}

function freqToNoteInfo(freq, detuneOffsetCents = 0) {
  if (!freq || freq < 130 || freq > 2200) return null;
  const adjustedFreq = freq * Math.pow(2, -detuneOffsetCents / 1200);
  const midiFloat = 12 * (Math.log(adjustedFreq / 440) / Math.log(2)) + 69;
  const midi = Math.round(midiFloat);
  const noteIndex = ((midi % 12) + 12) % 12;
  const octave = Math.floor(midi / 12) - 1;
  const en = NOTE_NAMES_EN[noteIndex];
  const pt = NOTE_NAMES_PT[noteIndex];
  const idealFreq = 440 * Math.pow(2, (midi - 69) / 12);
  const cents = Math.round(1200 * Math.log2(adjustedFreq / idealFreq));
  return {
    midi,
    id: `${en}${octave}`,
    en,
    pt,
    octave,
    freq: Math.round(freq),
    cents,
  };
}

// 10 Músicas Infantis Brasileiras Clássicas (notas, duração e dedilhado sugerido f: 1=polegar .. 5=mínimo)
const SONGS = [
  {
    id: 'brilha-brilha',
    title: 'Brilha, Brilha, Estrelinha',
    emoji: '⭐',
    level: 'Fácil',
    bpm: 100,
    tip: 'Comece com o polegar (1) no Dó4 e estique com calma até o Sol4 e Lá4.',
    notes: [
      { n: 'C4', d: 1, f: 1 }, { n: 'C4', d: 1, f: 1 }, { n: 'G4', d: 1, f: 4 }, { n: 'G4', d: 1, f: 4 },
      { n: 'A4', d: 1, f: 5 }, { n: 'A4', d: 1, f: 5 }, { n: 'G4', d: 2, f: 4 },
      { n: 'F4', d: 1, f: 3 }, { n: 'F4', d: 1, f: 3 }, { n: 'E4', d: 1, f: 2 }, { n: 'E4', d: 1, f: 2 },
      { n: 'D4', d: 1, f: 2 }, { n: 'D4', d: 1, f: 2 }, { n: 'C4', d: 2, f: 1 },
      { n: 'G4', d: 1, f: 4 }, { n: 'G4', d: 1, f: 4 }, { n: 'F4', d: 1, f: 3 }, { n: 'F4', d: 1, f: 3 },
      { n: 'E4', d: 1, f: 2 }, { n: 'E4', d: 1, f: 2 }, { n: 'D4', d: 2, f: 1 },
      { n: 'G4', d: 1, f: 4 }, { n: 'G4', d: 1, f: 4 }, { n: 'F4', d: 1, f: 3 }, { n: 'F4', d: 1, f: 3 },
      { n: 'E4', d: 1, f: 2 }, { n: 'E4', d: 1, f: 2 }, { n: 'D4', d: 2, f: 1 },
      { n: 'C4', d: 1, f: 1 }, { n: 'C4', d: 1, f: 1 }, { n: 'G4', d: 1, f: 4 }, { n: 'G4', d: 1, f: 4 },
      { n: 'A4', d: 1, f: 5 }, { n: 'A4', d: 1, f: 5 }, { n: 'G4', d: 2, f: 4 },
      { n: 'F4', d: 1, f: 3 }, { n: 'F4', d: 1, f: 3 }, { n: 'E4', d: 1, f: 2 }, { n: 'E4', d: 1, f: 2 },
      { n: 'D4', d: 1, f: 2 }, { n: 'D4', d: 1, f: 2 }, { n: 'C4', d: 2, f: 1 },
    ],
  },
  {
    id: 'bluey-tema',
    title: 'Abertura de Bluey',
    emoji: '🐾',
    level: 'Médio',
    bpm: 132,
    tip: 'Toque com alegria e energia! Fique atento aos saltos entre Dó5, Mi5 e Sol5.',
    notes: [
      { n: 'C5', d: 0.5, f: 1 }, { n: 'D5', d: 0.5, f: 2 }, { n: 'E5', d: 0.5, f: 3 }, { n: 'G5', d: 1, f: 5 },
      { n: 'E5', d: 0.5, f: 3 }, { n: 'D5', d: 0.5, f: 2 }, { n: 'C5', d: 1.5, f: 1 },
      { n: 'G4', d: 0.5, f: 1 }, { n: 'A4', d: 0.5, f: 2 }, { n: 'C5', d: 0.5, f: 3 }, { n: 'E5', d: 1, f: 5 },
      { n: 'D5', d: 0.5, f: 4 }, { n: 'C5', d: 0.5, f: 3 }, { n: 'A4', d: 1.5, f: 2 },
      { n: 'C5', d: 0.5, f: 1 }, { n: 'D5', d: 0.5, f: 2 }, { n: 'E5', d: 0.5, f: 3 }, { n: 'G5', d: 1, f: 5 },
      { n: 'E5', d: 0.5, f: 3 }, { n: 'D5', d: 0.5, f: 2 }, { n: 'C5', d: 1.5, f: 1 },
      { n: 'G4', d: 0.5, f: 1 }, { n: 'A4', d: 0.5, f: 2 }, { n: 'C5', d: 0.5, f: 3 }, { n: 'D5', d: 0.5, f: 4 },
      { n: 'E5', d: 0.5, f: 3 }, { n: 'G5', d: 0.5, f: 4 }, { n: 'A5', d: 1, f: 5 },
      { n: 'G5', d: 0.5, f: 4 }, { n: 'E5', d: 0.5, f: 3 }, { n: 'D5', d: 0.5, f: 2 }, { n: 'C5', d: 2, f: 1 },
    ],
  },
  {
    id: 'parabens',
    title: 'Parabéns pra Você',
    emoji: '🎂',
    level: 'Fácil',
    bpm: 105,
    tip: 'O salto de Dó4 para Fá4 e depois Dó5 fica mais fácil olhando para as cores!',
    notes: [
      { n: 'C4', d: 0.75, f: 1 }, { n: 'C4', d: 0.25, f: 1 }, { n: 'D4', d: 1, f: 2 }, { n: 'C4', d: 1, f: 1 },
      { n: 'F4', d: 1, f: 4 }, { n: 'E4', d: 2, f: 3 },
      { n: 'C4', d: 0.75, f: 1 }, { n: 'C4', d: 0.25, f: 1 }, { n: 'D4', d: 1, f: 2 }, { n: 'C4', d: 1, f: 1 },
      { n: 'G4', d: 1, f: 5 }, { n: 'F4', d: 2, f: 4 },
      { n: 'C4', d: 0.75, f: 1 }, { n: 'C4', d: 0.25, f: 1 }, { n: 'C5', d: 1, f: 5 }, { n: 'A4', d: 1, f: 4 },
      { n: 'F4', d: 1, f: 2 }, { n: 'E4', d: 1, f: 1 }, { n: 'D4', d: 2, f: 1 },
      { n: 'A#4', d: 0.75, f: 4 }, { n: 'A#4', d: 0.25, f: 4 }, { n: 'A4', d: 1, f: 3 }, { n: 'F4', d: 1, f: 1 },
      { n: 'G4', d: 1, f: 2 }, { n: 'F4', d: 2, f: 1 },
    ],
  },
  {
    id: 'ciranda',
    title: 'Ciranda, Cirandinha',
    emoji: '👧',
    level: 'Fácil',
    bpm: 105,
    tip: 'Mantenha o sopro suave e constante para a melodia soar bem redondinha.',
    notes: [
      { n: 'C4', d: 1, f: 1 }, { n: 'C4', d: 1, f: 1 }, { n: 'F4', d: 1, f: 3 }, { n: 'F4', d: 1, f: 3 },
      { n: 'A4', d: 1, f: 5 }, { n: 'G4', d: 1, f: 4 }, { n: 'F4', d: 1, f: 3 }, { n: 'E4', d: 1, f: 2 },
      { n: 'D4', d: 1, f: 2 }, { n: 'E4', d: 1, f: 3 }, { n: 'F4', d: 1, f: 4 }, { n: 'G4', d: 1, f: 5 },
      { n: 'A4', d: 1, f: 5 }, { n: 'G4', d: 1, f: 4 }, { n: 'F4', d: 2, f: 3 },
      { n: 'A4', d: 1, f: 5 }, { n: 'A4', d: 1, f: 5 }, { n: 'G4', d: 1, f: 4 }, { n: 'G4', d: 1, f: 4 },
      { n: 'F4', d: 1, f: 3 }, { n: 'E4', d: 1, f: 2 }, { n: 'D4', d: 2, f: 1 },
      { n: 'G4', d: 1, f: 4 }, { n: 'G4', d: 1, f: 4 }, { n: 'F4', d: 1, f: 3 }, { n: 'E4', d: 1, f: 2 },
      { n: 'D4', d: 1, f: 2 }, { n: 'E4', d: 1, f: 3 }, { n: 'F4', d: 2, f: 4 },
    ],
  },
  {
    id: 'atirei-pau-gato',
    title: 'Atirei o Pau no Gato',
    emoji: '🐱',
    level: 'Médio',
    bpm: 110,
    tip: 'Repare na descida bem alegre no começo: Sol, Fá, Mi, Ré, Mi, Fá, Sol!',
    notes: [
      { n: 'G4', d: 1, f: 5 }, { n: 'F4', d: 1, f: 4 }, { n: 'E4', d: 1, f: 3 }, { n: 'D4', d: 1, f: 2 },
      { n: 'E4', d: 1, f: 3 }, { n: 'F4', d: 1, f: 4 }, { n: 'G4', d: 1, f: 5 }, { n: 'G4', d: 1, f: 5 }, { n: 'G4', d: 1.5, f: 5 },
      { n: 'A4', d: 1, f: 5 }, { n: 'G4', d: 1, f: 4 }, { n: 'F4', d: 1, f: 3 }, { n: 'E4', d: 1, f: 2 },
      { n: 'F4', d: 1, f: 3 }, { n: 'G4', d: 1, f: 4 }, { n: 'A4', d: 1, f: 5 }, { n: 'A4', d: 1, f: 5 }, { n: 'A4', d: 1.5, f: 5 },
      { n: 'G4', d: 1, f: 4 }, { n: 'C5', d: 1, f: 5 }, { n: 'B4', d: 1, f: 4 }, { n: 'A4', d: 1, f: 3 },
      { n: 'G4', d: 1, f: 2 }, { n: 'F4', d: 1, f: 2 }, { n: 'E4', d: 1, f: 1 }, { n: 'D4', d: 1, f: 2 },
      { n: 'E4', d: 1, f: 3 }, { n: 'F4', d: 1, f: 4 }, { n: 'G4', d: 1, f: 5 }, { n: 'E4', d: 1, f: 3 }, { n: 'C4', d: 2, f: 1 },
    ],
  },
  {
    id: 'marcha-soldado',
    title: 'Marcha Soldado',
    emoji: '🥁',
    level: 'Fácil',
    bpm: 110,
    tip: 'Toque com ritmo firme, como se estivesse marchando!',
    notes: [
      { n: 'G4', d: 1, f: 5 }, { n: 'G4', d: 0.5, f: 5 }, { n: 'E4', d: 0.5, f: 3 }, { n: 'C4', d: 1, f: 1 }, { n: 'C4', d: 1, f: 1 },
      { n: 'E4', d: 1, f: 3 }, { n: 'G4', d: 1, f: 5 }, { n: 'G4', d: 1, f: 5 }, { n: 'G4', d: 1, f: 5 },
      { n: 'F4', d: 1, f: 4 }, { n: 'D4', d: 1, f: 2 }, { n: 'D4', d: 1, f: 2 }, { n: 'D4', d: 1, f: 2 },
      { n: 'E4', d: 1, f: 3 }, { n: 'C4', d: 1, f: 1 }, { n: 'C4', d: 2, f: 1 },
      { n: 'G4', d: 1, f: 5 }, { n: 'G4', d: 0.5, f: 5 }, { n: 'E4', d: 0.5, f: 3 }, { n: 'C4', d: 1, f: 1 }, { n: 'C4', d: 1, f: 1 },
      { n: 'E4', d: 1, f: 3 }, { n: 'G4', d: 1, f: 5 }, { n: 'G4', d: 1, f: 5 }, { n: 'G4', d: 1, f: 5 },
      { n: 'F4', d: 1, f: 4 }, { n: 'E4', d: 1, f: 3 }, { n: 'D4', d: 1, f: 2 }, { n: 'C4', d: 2, f: 1 },
    ],
  },
  {
    id: 'cai-cai-balao',
    title: 'Cai, Cai, Balão',
    emoji: '🎈',
    level: 'Médio',
    bpm: 112,
    tip: 'As notas descem e sobem em degraus. Excelente treino de coordenação!',
    notes: [
      { n: 'G4', d: 1, f: 5 }, { n: 'G4', d: 1, f: 5 }, { n: 'F4', d: 1, f: 4 }, { n: 'E4', d: 1, f: 3 },
      { n: 'G4', d: 1, f: 5 }, { n: 'G4', d: 1, f: 5 }, { n: 'F4', d: 1, f: 4 }, { n: 'E4', d: 1, f: 3 },
      { n: 'G4', d: 1, f: 5 }, { n: 'A4', d: 1, f: 5 }, { n: 'G4', d: 1, f: 4 }, { n: 'F4', d: 1, f: 3 },
      { n: 'E4', d: 1, f: 2 }, { n: 'D4', d: 1, f: 2 }, { n: 'C4', d: 2, f: 1 },
      { n: 'C4', d: 1, f: 1 }, { n: 'D4', d: 1, f: 2 }, { n: 'E4', d: 1, f: 3 }, { n: 'C4', d: 1, f: 1 },
      { n: 'D4', d: 1, f: 2 }, { n: 'E4', d: 1, f: 3 }, { n: 'F4', d: 1, f: 4 }, { n: 'D4', d: 1, f: 2 },
      { n: 'E4', d: 1, f: 3 }, { n: 'F4', d: 1, f: 4 }, { n: 'G4', d: 1, f: 5 }, { n: 'E4', d: 1, f: 3 },
      { n: 'D4', d: 1, f: 2 }, { n: 'C4', d: 2, f: 1 },
    ],
  },
  {
    id: 'pirulito',
    title: 'Pirulito que Bate-Bate',
    emoji: '🍭',
    level: 'Fácil',
    bpm: 108,
    tip: 'Ótima para praticar notas repetidas soltando rapidinho o sopro entre elas.',
    notes: [
      { n: 'C4', d: 0.75, f: 1 }, { n: 'C4', d: 0.75, f: 1 }, { n: 'E4', d: 1, f: 3 }, { n: 'G4', d: 1, f: 5 },
      { n: 'G4', d: 1, f: 5 }, { n: 'F4', d: 1, f: 4 }, { n: 'E4', d: 1, f: 3 }, { n: 'D4', d: 1.5, f: 2 },
      { n: 'D4', d: 0.75, f: 2 }, { n: 'D4', d: 0.75, f: 2 }, { n: 'F4', d: 1, f: 4 }, { n: 'A4', d: 1, f: 5 },
      { n: 'G4', d: 1, f: 4 }, { n: 'F4', d: 1, f: 3 }, { n: 'E4', d: 1, f: 2 }, { n: 'C4', d: 1.5, f: 1 },
      { n: 'E4', d: 1, f: 3 }, { n: 'E4', d: 1, f: 3 }, { n: 'F4', d: 1, f: 4 }, { n: 'G4', d: 1, f: 5 },
      { n: 'A4', d: 1, f: 5 }, { n: 'G4', d: 1, f: 4 }, { n: 'F4', d: 1, f: 3 }, { n: 'E4', d: 1, f: 2 },
      { n: 'D4', d: 1, f: 2 }, { n: 'E4', d: 1, f: 3 }, { n: 'F4', d: 1, f: 4 }, { n: 'D4', d: 1, f: 2 },
      { n: 'C4', d: 2, f: 1 },
    ],
  },
  {
    id: 'sapo-nao-lava',
    title: 'O Sapo Não Lava o Pé',
    emoji: '🐸',
    level: 'Fácil',
    bpm: 110,
    tip: 'Use os cinco dedos da mão direita: Dó(1), Ré(2), Mi(3), Fá(4), Sol(5).',
    notes: [
      { n: 'C4', d: 1, f: 1 }, { n: 'E4', d: 1, f: 3 }, { n: 'G4', d: 1, f: 5 }, { n: 'G4', d: 1, f: 5 },
      { n: 'F4', d: 1, f: 4 }, { n: 'E4', d: 1, f: 3 }, { n: 'D4', d: 1, f: 2 }, { n: 'C4', d: 1, f: 1 },
      { n: 'E4', d: 1, f: 3 }, { n: 'G4', d: 1, f: 5 }, { n: 'G4', d: 1, f: 5 }, { n: 'F4', d: 1, f: 4 },
      { n: 'E4', d: 1, f: 3 }, { n: 'D4', d: 1, f: 2 }, { n: 'C4', d: 2, f: 1 },
      { n: 'A4', d: 1, f: 5 }, { n: 'A4', d: 1, f: 5 }, { n: 'G4', d: 1, f: 4 }, { n: 'F4', d: 1, f: 3 },
      { n: 'E4', d: 1, f: 2 }, { n: 'F4', d: 1, f: 3 }, { n: 'G4', d: 2, f: 4 },
      { n: 'F4', d: 1, f: 4 }, { n: 'E4', d: 1, f: 3 }, { n: 'D4', d: 1, f: 2 }, { n: 'C4', d: 2, f: 1 },
    ],
  },
  {
    id: 'peixe-vivo',
    title: 'Peixe Vivo',
    emoji: '🐟',
    level: 'Médio',
    bpm: 100,
    tip: 'Toque com suavidade, como um peixinho nadando na água fria.',
    notes: [
      { n: 'E4', d: 1, f: 1 }, { n: 'G4', d: 1, f: 3 }, { n: 'C5', d: 1.5, f: 5 }, { n: 'B4', d: 0.5, f: 4 },
      { n: 'A4', d: 1, f: 3 }, { n: 'G4', d: 1, f: 2 }, { n: 'F4', d: 1, f: 1 }, { n: 'E4', d: 1, f: 1 },
      { n: 'D4', d: 1, f: 2 }, { n: 'E4', d: 1, f: 3 }, { n: 'F4', d: 1, f: 4 }, { n: 'G4', d: 1, f: 5 },
      { n: 'E4', d: 1, f: 3 }, { n: 'D4', d: 1, f: 2 }, { n: 'C4', d: 2, f: 1 },
      { n: 'G4', d: 1, f: 3 }, { n: 'A4', d: 1, f: 4 }, { n: 'G4', d: 1, f: 3 }, { n: 'F4', d: 1, f: 2 },
      { n: 'E4', d: 1, f: 1 }, { n: 'F4', d: 1, f: 2 }, { n: 'G4', d: 2, f: 3 },
      { n: 'A4', d: 1, f: 4 }, { n: 'G4', d: 1, f: 3 }, { n: 'F4', d: 1, f: 2 }, { n: 'E4', d: 1, f: 1 },
      { n: 'D4', d: 1, f: 2 }, { n: 'C4', d: 2, f: 1 },
    ],
  },
  {
    id: 'meu-limao',
    title: 'Meu Limão, Meu Limoeiro',
    emoji: '🍋',
    level: 'Médio',
    bpm: 114,
    tip: 'Música bem animada! Respire fundo antes de começar cada frase.',
    notes: [
      { n: 'G4', d: 1, f: 4 }, { n: 'A4', d: 1, f: 5 }, { n: 'G4', d: 1, f: 4 }, { n: 'F4', d: 1, f: 3 },
      { n: 'E4', d: 1, f: 2 }, { n: 'F4', d: 1, f: 3 }, { n: 'G4', d: 2, f: 4 },
      { n: 'C4', d: 1, f: 1 }, { n: 'D4', d: 1, f: 2 }, { n: 'E4', d: 1, f: 3 }, { n: 'F4', d: 1, f: 4 },
      { n: 'G4', d: 1, f: 5 }, { n: 'F4', d: 1, f: 4 }, { n: 'E4', d: 1, f: 3 }, { n: 'D4', d: 1, f: 2 }, { n: 'C4', d: 2, f: 1 },
      { n: 'G4', d: 1, f: 4 }, { n: 'A4', d: 1, f: 5 }, { n: 'G4', d: 1, f: 4 }, { n: 'F4', d: 1, f: 3 },
      { n: 'E4', d: 1, f: 2 }, { n: 'F4', d: 1, f: 3 }, { n: 'G4', d: 2, f: 4 },
      { n: 'E4', d: 1, f: 3 }, { n: 'F4', d: 1, f: 4 }, { n: 'G4', d: 1, f: 5 }, { n: 'E4', d: 1, f: 3 },
      { n: 'D4', d: 1, f: 2 }, { n: 'C4', d: 2, f: 1 },
    ],
  },
];

// ==========================================
// 2. MOTOR DE ÁUDIO (FILTROS, NOISE GATE & YIN SIMPLIFICADO)
// ==========================================

class AudioEngine {
  constructor() {
    this.ctx = null;
    this.activeOscillators = new Map();
    this.micStream = null;
    this.analyser = null;
    this.micSource = null;
    this.highpassFilter = null;
    this.lowpassFilter = null;
    this.dataArray = null;
    this.isMuted = false;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playNote(noteId, duration = 0.45) {
    if (this.isMuted) return;
    const freq = KEY_FREQ_MAP[noteId];
    if (!freq) return;
    this.init();

    const now = this.ctx.currentTime;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    // Timbre sintetizado que lembra a palheta livre da escaleta
    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(freq, now);
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 1.003, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1600, now);
    filter.Q.setValueAtTime(1.5, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.18, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.11, now + duration * 0.7);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration + 0.02);
    osc2.stop(now + duration + 0.02);
  }

  async startMic() {
    this.init();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error('Seu navegador não suporta acesso ao microfone.');
    }
    this.micStream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: false,
        noiseSuppression: false,
        autoGainControl: false,
      },
    });
    this.micSource = this.ctx.createMediaStreamSource(this.micStream);

    // Cadeia de pré-processamento para escaleta:
    // Highpass (200 Hz) remove ruídos graves, sopro direto e roncos
    this.highpassFilter = this.ctx.createBiquadFilter();
    this.highpassFilter.type = 'highpass';
    this.highpassFilter.frequency.setValueAtTime(200, this.ctx.currentTime);
    this.highpassFilter.Q.setValueAtTime(0.7, this.ctx.currentTime);

    // Lowpass (2200 Hz) atenua chiados agudos e harmônicos excessivos
    this.lowpassFilter = this.ctx.createBiquadFilter();
    this.lowpassFilter.type = 'lowpass';
    this.lowpassFilter.frequency.setValueAtTime(2200, this.ctx.currentTime);
    this.lowpassFilter.Q.setValueAtTime(0.7, this.ctx.currentTime);

    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 2048;

    this.micSource.connect(this.highpassFilter);
    this.highpassFilter.connect(this.lowpassFilter);
    this.lowpassFilter.connect(this.analyser);

    this.dataArray = new Float32Array(this.analyser.fftSize);
  }

  stopMic() {
    if (this.micStream) {
      this.micStream.getTracks().forEach((t) => t.stop());
      this.micStream = null;
    }
    if (this.micSource) {
      this.micSource.disconnect();
      this.micSource = null;
    }
    if (this.highpassFilter) {
      this.highpassFilter.disconnect();
      this.highpassFilter = null;
    }
    if (this.lowpassFilter) {
      this.lowpassFilter.disconnect();
      this.lowpassFilter = null;
    }
    this.analyser = null;
  }

  analyzeFrame(minRms = 0.025) {
    if (!this.analyser || !this.dataArray) return { freq: null, rms: 0 };
    this.analyser.getFloatTimeDomainData(this.dataArray);
    const buffer = this.dataArray;
    const sampleRate = this.ctx.sampleRate;

    // 1. Calcula o volume RMS (energia do sopro)
    let sumSq = 0;
    for (let i = 0; i < buffer.length; i++) {
      sumSq += buffer[i] * buffer[i];
    }
    const rms = Math.sqrt(sumSq / buffer.length);
    if (rms < minRms) {
      return { freq: null, rms };
    }

    // 2. Autocorrelação normalizada / YIN simplificado na faixa útil da escaleta (220Hz - 2000Hz)
    const minLag = Math.floor(sampleRate / 2000);
    const maxLag = Math.min(Math.floor(sampleRate / 220), Math.floor(buffer.length / 2));
    const diff = new Float32Array(maxLag + 1);
    const cmndf = new Float32Array(maxLag + 1);
    cmndf[0] = 1;

    let runningSum = 0;
    for (let tau = 1; tau <= maxLag; tau++) {
      let d = 0;
      for (let i = 0; i < buffer.length - maxLag; i++) {
        const delta = buffer[i] - buffer[i + tau];
        d += delta * delta;
      }
      diff[tau] = d;
      runningSum += d;
      cmndf[tau] = runningSum > 0 ? (diff[tau] * tau) / runningSum : 1;
    }

    // 3. Limiar de aperiódicidade para evitar erros de oitava (sub-harmônicos)
    const threshold = 0.16;
    let bestTau = -1;
    for (let tau = minLag; tau <= maxLag; tau++) {
      if (cmndf[tau] < threshold) {
        while (tau + 1 <= maxLag && cmndf[tau + 1] < cmndf[tau]) {
          tau++;
        }
        bestTau = tau;
        break;
      }
    }

    if (bestTau === -1) {
      let minVal = Infinity;
      for (let tau = minLag; tau <= maxLag; tau++) {
        if (cmndf[tau] < minVal) {
          minVal = cmndf[tau];
          bestTau = tau;
        }
      }
      if (minVal > 0.45) return { freq: null, rms };
    }

    // 4. Interpolação parabólica para maior precisão em cents
    const x1 = cmndf[bestTau - 1] ?? cmndf[bestTau];
    const x2 = cmndf[bestTau];
    const x3 = cmndf[bestTau + 1] ?? cmndf[bestTau];
    const a = (x1 + x3 - 2 * x2) / 2;
    const b = (x3 - x1) / 2;
    const refinedTau = a ? bestTau - b / (2 * a) : bestTau;

    const freq = sampleRate / refinedTau;
    if (freq < 210 || freq > 2050) return { freq: null, rms };

    return { freq, rms };
  }
}

const audioEngine = new AudioEngine();

// ==========================================
// 3. COMPONENTES VISUAIS
// ==========================================

function ConfettiBurst({ active }) {
  if (!active) return null;
  const pieces = Array.from({ length: 24 }, (_, i) => {
    const left = `${(i * 4.2) % 100}%`;
    const color = ['#ef4444', '#f97316', '#facc15', '#10b981', '#0ea5e9', '#a855f7'][i % 6];
    const delay = `${(i % 6) * 0.08}s`;
    return (
      <div
        key={i}
        className="absolute top-0 w-3 h-3 rounded-sm animate-bounce pointer-events-none"
        style={{
          left,
          backgroundColor: color,
          animationDelay: delay,
          animationDuration: '1.1s',
          opacity: 0.9,
        }}
      />
    );
  });
  return <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">{pieces}</div>;
}

function VirtualKeyboard({ targetNote, activeNote, notation, onKeyPress }) {
  const whiteKeys = KEYBOARD_KEYS.filter((k) => !k.isBlack);
  const blackKeys = KEYBOARD_KEYS.filter((k) => k.isBlack);

  // Calcula posição percentual de cada tecla preta relativa às brancas
  const getBlackKeyLeftPercent = (blackKey) => {
    const whiteBefore = KEYBOARD_KEYS.slice(0, KEYBOARD_KEYS.indexOf(blackKey)).filter(
      (k) => !k.isBlack
    ).length;
    return (whiteBefore / whiteKeys.length) * 100;
  };

  return (
    <div className="w-full select-none">
      <div className="relative flex w-full h-44 sm:h-52 md:h-56 bg-slate-800 p-2 rounded-2xl shadow-xl border-4 border-slate-700 overflow-x-auto">
        <div className="relative flex w-full min-w-[640px] h-full">
          {/* Teclas Brancas */}
          {whiteKeys.map((key) => {
            const colorInfo = NOTE_COLORS[key.note];
            const isTarget = targetNote === key.id;
            const isActive = activeNote === key.id;
            return (
              <button
                key={key.id}
                type="button"
                onClick={() => onKeyPress(key.id)}
                className={`relative flex-1 h-full border border-slate-300 rounded-b-xl flex flex-col justify-end items-center pb-3 transition-all duration-75 active:translate-y-1 ${
                  isTarget
                    ? `${colorInfo.bg} text-white ring-4 ring-yellow-300 z-10 shadow-lg`
                    : isActive
                    ? `${colorInfo.light} ${colorInfo.text}`
                    : 'bg-white hover:bg-slate-50 text-slate-700'
                }`}
              >
                {isTarget && (
                  <span className="absolute top-3 w-3 h-3 rounded-full bg-yellow-200 animate-ping" />
                )}
                <span
                  className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center text-[10px] sm:text-xs font-black mb-1 ${
                    isTarget ? 'bg-white text-slate-900' : `${colorInfo.bg} text-white`
                  }`}
                >
                  {formatNoteShort(key.id, notation)}
                </span>
                <span className={`text-[9px] font-bold ${isTarget ? 'text-white' : 'text-slate-400'}`}>
                  {key.octave}
                </span>
              </button>
            );
          })}

          {/* Teclas Pretas */}
          {blackKeys.map((key) => {
            const leftPct = getBlackKeyLeftPercent(key);
            const isTarget = targetNote === key.id;
            const isActive = activeNote === key.id;
            return (
              <button
                key={key.id}
                type="button"
                onClick={() => onKeyPress(key.id)}
                style={{ left: `calc(${leftPct}% - 1.8%)`, width: '3.6%' }}
                className={`absolute top-0 h-[58%] rounded-b-lg z-20 flex flex-col justify-end items-center pb-2 border border-slate-900 shadow-md transition-all active:translate-y-0.5 ${
                  isTarget
                    ? 'bg-amber-400 text-slate-900 ring-2 ring-white'
                    : isActive
                    ? 'bg-slate-600 text-white'
                    : 'bg-slate-900 hover:bg-slate-800 text-slate-200'
                }`}
              >
                <span className="text-[8px] font-bold leading-none">
                  {formatNoteShort(key.id, notation)}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function MicStatusBar({
  micActive,
  micError,
  detectedNote,
  targetNote,
  notation,
  onToggleMic,
  sensitivity,
  onChangeSensitivity,
  rmsLevel,
  stabilityProgress,
  calibration,
  onOpenCalibration,
  octaveOffset,
  onChangeOctaveOffset,
  waitingRelease,
}) {
  const isMatch =
    detectedNote &&
    targetNote &&
    detectedNote.en === targetNote.replace(/\d/, '') &&
    Math.abs(detectedNote.cents) <= 45;

  const rmsPercent = Math.min(100, Math.round((rmsLevel / 0.2) * 100));
  const gatePercent = Math.min(100, Math.round((sensitivity / 0.2) * 100));
  const centsOffsetPercent = detectedNote
    ? Math.max(0, Math.min(100, 50 + (detectedNote.cents / 50) * 50))
    : 50;

  return (
    <div className="bg-white/95 backdrop-blur rounded-2xl shadow-md border-2 border-sky-100 p-3 sm:p-4 space-y-3">
      <div className="flex flex-col lg:flex-row items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
          <button
            onClick={onToggleMic}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm transition-all shadow-sm active:scale-95 ${
              micActive
                ? 'bg-emerald-500 hover:bg-emerald-600 text-white ring-4 ring-emerald-200'
                : 'bg-sky-500 hover:bg-sky-600 text-white'
            }`}
          >
            {micActive ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
            <span>{micActive ? 'Microfone Ligado' : 'Ativar Microfone'}</span>
          </button>

          <button
            onClick={onOpenCalibration}
            className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 font-bold text-xs sm:text-sm transition-colors"
            title="Calibrar a oitava e afinação da sua escaleta física"
          >
            <Sliders className="w-4 h-4" />
            <span>Calibrar</span>
          </button>

          <span
            className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border ${
              calibration
                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                : 'bg-slate-50 border-slate-200 text-slate-500'
            }`}
          >
            {calibration
              ? `Calibrado: C${4 + calibration.octaveOffset} | ${
                  calibration.detuneCents >= 0 ? '+' : ''
                }${calibration.detuneCents} cents`
              : 'Modo Padrão'}
          </span>

          {micError && (
            <div className="flex items-center gap-1.5 text-xs text-rose-600 bg-rose-50 px-3 py-1.5 rounded-lg border border-rose-200">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{micError}</span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto justify-end">
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-2 py-1 rounded-xl text-xs">
            <span className="font-semibold text-slate-600">Oitava:</span>
            {[-1, 0, 1].map((off) => (
              <button
                key={off}
                onClick={() => onChangeOctaveOffset(off)}
                className={`px-2 py-0.5 rounded-lg font-bold transition-colors ${
                  octaveOffset === off
                    ? 'bg-sky-500 text-white'
                    : 'bg-white text-slate-600 hover:bg-slate-200 border border-slate-200'
                }`}
              >
                {off > 0 ? `+${off}` : off}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-600">
            <Settings className="w-4 h-4 text-slate-400" />
            <span className="font-medium whitespace-nowrap">Limiar do Sopro:</span>
            <input
              type="range"
              min="0.01"
              max="0.15"
              step="0.005"
              value={sensitivity}
              onChange={(e) => onChangeSensitivity(parseFloat(e.target.value))}
              className="w-24 accent-sky-500 cursor-pointer"
              title="Noise Gate: aumente se o ambiente estiver barulhento"
            />
          </div>
        </div>
      </div>

      {micActive && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
          <div
            className={`rounded-xl p-2.5 border-2 flex flex-col justify-between transition-colors ${
              waitingRelease
                ? 'bg-purple-50 border-purple-300 text-purple-800'
                : isMatch
                ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                : detectedNote
                ? 'bg-amber-50 border-amber-300 text-amber-800'
                : 'bg-slate-50 border-slate-200 text-slate-500'
            }`}
          >
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="flex items-center gap-1">
                <Gauge className="w-3.5 h-3.5" />
                {waitingRelease ? 'Solte o sopro para repetir' : 'Nota Ouvida'}
              </span>
              {detectedNote && (
                <span className="font-mono">
                  {detectedNote.freq} Hz ({detectedNote.cents >= 0 ? '+' : ''}
                  {detectedNote.cents}c)
                </span>
              )}
            </div>
            <div className="flex items-center justify-between my-1">
              <span className="text-lg font-black">
                {detectedNote ? formatNoteName(detectedNote.id, notation) : 'Aguardando sopro...'}
              </span>
            </div>
            <div className="relative w-full h-2 bg-slate-200 rounded-full overflow-hidden">
              <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-slate-700 z-10" />
              {detectedNote && (
                <div
                  className={`absolute top-0 bottom-0 w-3 -ml-1.5 rounded-full transition-all duration-75 ${
                    Math.abs(detectedNote.cents) <= 25
                      ? 'bg-emerald-500'
                      : Math.abs(detectedNote.cents) <= 45
                      ? 'bg-amber-500'
                      : 'bg-rose-500'
                  }`}
                  style={{ left: `${centsOffsetPercent}%` }}
                />
              )}
            </div>
          </div>

          <div className="bg-slate-50 rounded-xl p-2.5 border-2 border-slate-200 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs font-bold text-slate-600">
              <span className="flex items-center gap-1">
                <Activity className="w-3.5 h-3.5 text-sky-500" />
                Volume do Sopro (RMS)
              </span>
              <span className={rmsLevel >= sensitivity ? 'text-emerald-600' : 'text-slate-400'}>
                {rmsLevel >= sensitivity ? 'Ativo' : 'Silêncio'}
              </span>
            </div>
            <div className="relative w-full h-5 bg-slate-200 rounded-lg overflow-hidden my-1">
              <div
                className={`h-full transition-all duration-75 ${
                  rmsLevel >= sensitivity
                    ? 'bg-gradient-to-r from-sky-400 to-emerald-500'
                    : 'bg-slate-400'
                }`}
                style={{ width: `${rmsPercent}%` }}
              />
              <div
                className="absolute top-0 bottom-0 w-1 bg-rose-500 shadow z-10"
                style={{ left: `${gatePercent}%` }}
                title="Linha do Noise Gate"
              />
            </div>
            <div className="flex justify-between text-[10px] font-semibold text-slate-400">
              <span>Ruído</span>
              <span>Linha vermelha = limiar ({sensitivity.toFixed(3)})</span>
            </div>
          </div>

          <div className="bg-slate-50 rounded-xl p-2.5 border-2 border-slate-200 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs font-bold text-slate-600">
              <span>Estabilidade da Nota</span>
              <span className="text-indigo-600">{Math.round(stabilityProgress * 100)}%</span>
            </div>
            <div className="w-full h-5 bg-slate-200 rounded-lg overflow-hidden my-1">
              <div
                className="h-full bg-gradient-to-r from-indigo-400 via-purple-500 to-emerald-400 transition-all duration-75"
                style={{ width: `${Math.round(stabilityProgress * 100)}%` }}
              />
            </div>
            <div className="text-[10px] font-semibold text-slate-400">
              Segure a nota firme por ~100 ms para confirmar
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// 4. MODAIS (PROGRESSO & CALIBRAÇÃO)
// ==========================================

function ProgressModal({ isOpen, onClose, progress, songs }) {
  if (!isOpen) return null;

  const totalStars = songs.reduce((sum, s) => sum + (progress[s.id]?.stars || 0), 0);
  const completedCount = songs.filter((s) => (progress[s.id]?.stars || 0) > 0).length;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border-4 border-amber-200 max-h-[85vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Trophy className="w-6 h-6 text-amber-500" />
            <h2 className="text-xl font-black text-slate-800">Meu Progresso</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-5">
          <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-3 text-center">
            <div className="text-2xl font-black text-amber-600">
              {totalStars} / {songs.length * 3}
            </div>
            <div className="text-xs font-bold text-amber-700">Estrelas Totais</div>
          </div>
          <div className="bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-3 text-center">
            <div className="text-2xl font-black text-emerald-600">
              {completedCount} / {songs.length}
            </div>
            <div className="text-xs font-bold text-emerald-700">Músicas Concluídas</div>
          </div>
        </div>

        <div className="space-y-2">
          {songs.map((song) => {
            const p = progress[song.id] || { stars: 0, bestScore: 0 };
            return (
              <div
                key={song.id}
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200"
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-xl">{song.emoji}</span>
                  <div>
                    <div className="font-bold text-sm text-slate-800">{song.title}</div>
                    <div className="text-[11px] font-semibold text-slate-500">
                      Recorde: {p.bestScore} pts
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3].map((i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i <= p.stars ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                      }`}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function CalibrationModal({
  isOpen,
  onClose,
  micActive,
  onToggleMic,
  sensitivity,
  onSaveCalibration,
  onResetCalibration,
  currentCalibration,
}) {
  const [calibProgress, setCalibProgress] = useState(0);
  const [sampleInfo, setSampleInfo] = useState(null);
  const [statusMsg, setStatusMsg] = useState('Sopre a nota Dó (C) do seu instrumento por 2 segundos.');
  const samplesRef = useRef([]);
  const rafRef = useRef(null);

  useEffect(() => {
    if (!isOpen) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      samplesRef.current = [];
      setCalibProgress(0);
      setSampleInfo(null);
      return;
    }

    if (!micActive) {
      setStatusMsg('Primeiro ative o microfone para calibrar sua escaleta.');
      return;
    }

    setStatusMsg('Sopre a nota Dó (C) firme por 2 segundos...');
    const REQUIRED_SAMPLES = 45;

    const tick = () => {
      const { freq } = audioEngine.analyzeFrame(sensitivity);
      if (freq) {
        const rawInfo = freqToNoteInfo(freq, 0);
        if (rawInfo) {
          setSampleInfo(rawInfo);
          if (rawInfo.en === 'C' && Math.abs(rawInfo.cents) <= 45) {
            samplesRef.current.push(rawInfo);
            const prog = Math.min(1, samplesRef.current.length / REQUIRED_SAMPLES);
            setCalibProgress(prog);

            if (samplesRef.current.length >= REQUIRED_SAMPLES) {
              const avgCents = Math.round(
                samplesRef.current.reduce((acc, s) => acc + s.cents, 0) / samplesRef.current.length
              );
              const clampedDetune = Math.max(-45, Math.min(45, avgCents));
              const octCounts = {};
              samplesRef.current.forEach((s) => {
                octCounts[s.octave] = (octCounts[s.octave] || 0) + 1;
              });
              const detectedOctave = parseInt(
                Object.entries(octCounts).sort((a, b) => b[1] - a[1])[0][0],
                10
              );
              const octaveOffset = Math.max(-1, Math.min(2, detectedOctave - 4));

              onSaveCalibration({
                octaveOffset,
                detuneCents: clampedDetune,
                detectedOctave,
                calibratedAt: Date.now(),
              });
              setStatusMsg(
                `Escaleta calibrada! Dó${detectedOctave} detectado (ajuste: ${
                  clampedDetune >= 0 ? '+' : ''
                }${clampedDetune} cents).`
              );
              return;
            }
          }
        }
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isOpen, micActive, sensitivity, onSaveCalibration]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border-4 border-sky-200">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Sliders className="w-6 h-6 text-sky-500" />
            <h2 className="text-xl font-black text-slate-800">Calibrar Escaleta</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm text-slate-600 mb-4">{statusMsg}</p>

        {!micActive ? (
          <button
            onClick={onToggleMic}
            className="w-full py-3 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white font-black flex items-center justify-center gap-2 shadow-md mb-4"
          >
            <Mic className="w-5 h-5" />
            Ativar Microfone para Calibrar
          </button>
        ) : (
          <div className="space-y-3 mb-5">
            <div className="bg-sky-50 border-2 border-sky-200 rounded-2xl p-4 text-center">
              <div className="text-xs font-bold uppercase text-sky-600 mb-1">Nota Detectada</div>
              <div className="text-3xl font-black text-slate-800">
                {sampleInfo ? `${sampleInfo.pt}${sampleInfo.octave}` : '—'}
              </div>
              {sampleInfo && (
                <div className="text-xs font-mono text-slate-500 mt-1">
                  {sampleInfo.freq} Hz • {sampleInfo.cents >= 0 ? '+' : ''}
                  {sampleInfo.cents} cents
                </div>
              )}
            </div>

            <div>
              <div className="flex justify-between text-xs font-bold text-slate-600 mb-1">
                <span>Progresso da Calibração</span>
                <span>{Math.round(calibProgress * 100)}%</span>
              </div>
              <div className="w-full h-4 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                <div
                  className="h-full bg-gradient-to-r from-sky-400 to-emerald-500 transition-all duration-100"
                  style={{ width: `${Math.round(calibProgress * 100)}%` }}
                />
              </div>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
          {currentCalibration ? (
            <button
              onClick={onResetCalibration}
              className="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs"
            >
              Resetar para Padrão
            </button>
          ) : (
            <span />
          )}
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 5. COMPONENTE PRINCIPAL (APP)
// ==========================================

const STORAGE_KEY = 'escaleta_magica_progress_v1';
const CALIBRATION_STORAGE_KEY = 'escaleta_magica_calibration_v1';

export default function App() {
  const [songs, setSongs] = useState(() => {
    try {
      const cached = localStorage.getItem('escaleta_remote_songs_cache');
      if (cached) {
        const remoteSongs = JSON.parse(cached);
        const builtInIds = new Set(SONGS.map((s) => s.id));
        const extra = remoteSongs.filter((s) => s && s.id && !builtInIds.has(s.id));
        return [...SONGS, ...extra];
      }
    } catch {
      // ignora erro de cache
    }
    return SONGS;
  });

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    let cancelled = false;

    async function fetchRemoteSongs() {
      const { data, error } = await supabase
        .from('songs')
        .select('id, title, emoji, level, bpm, tip, notes')
        .order('created_at', { ascending: true });

      if (error || !Array.isArray(data) || cancelled) return;

      try {
        localStorage.setItem('escaleta_remote_songs_cache', JSON.stringify(data));
      } catch {
        // ignora erro de storage
      }

      const builtInIds = new Set(SONGS.map((s) => s.id));
      const extra = data.filter((s) => s && s.id && !builtInIds.has(s.id));
      setSongs([...SONGS, ...extra]);
    }

    fetchRemoteSongs();
    return () => {
      cancelled = true;
    };
  }, []);

  const [selectedSong, setSelectedSong] = useState(null);
  const [notation, setNotation] = useState('PT'); // 'PT' (Dó, Ré, Mi) ou 'EN' (C, D, E)
  const [isMuted, setIsMuted] = useState(false);
  const [showProgress, setShowProgress] = useState(false);
  const [showCalibration, setShowCalibration] = useState(false);

  // Estado da prática guiada
  const [currentIndex, setCurrentIndex] = useState(0);
  const [activeKey, setActiveKey] = useState(null);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [songCompleted, setSongCompleted] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [feedbackState, setFeedbackState] = useState(null);

  // Demo playback
  const [isPlayingDemo, setIsPlayingDemo] = useState(false);
  const demoTimerRef = useRef(null);

  // Microfone & Diagnóstico
  const [micActive, setMicActive] = useState(false);
  const [micError, setMicError] = useState(null);
  const [detectedNote, setDetectedNote] = useState(null);
  const [sensitivity, setSensitivity] = useState(0.025);
  const [rmsLevel, setRmsLevel] = useState(0);
  const [stabilityProgress, setStabilityProgress] = useState(0);
  const [waitingRelease, setWaitingRelease] = useState(false);
  const [octaveOffset, setOctaveOffset] = useState(0);
  const rafRef = useRef(null);
  const holdStartRef = useRef(null);
  const holdNoteRef = useRef(null);
  const silenceStartRef = useRef(null);
  const lastValidatedNoteRef = useRef(null);
  const waitingReleaseRef = useRef(false);

  // Progresso salvo no LocalStorage
  const [progress, setProgress] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      // ignora erro
    }
    return {};
  });

  // Calibração salva no LocalStorage
  const [calibration, setCalibration] = useState(() => {
    try {
      const saved = localStorage.getItem(CALIBRATION_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      // ignora erro
    }
    return null;
  });

  useEffect(() => {
    audioEngine.isMuted = isMuted;
  }, [isMuted]);

  useEffect(() => {
    if (calibration && typeof calibration.octaveOffset === 'number') {
      setOctaveOffset(calibration.octaveOffset);
    }
  }, [calibration]);

  const handleSaveCalibration = useCallback((calib) => {
    setCalibration(calib);
    setOctaveOffset(calib.octaveOffset);
    try {
      localStorage.setItem(CALIBRATION_STORAGE_KEY, JSON.stringify(calib));
    } catch (e) {
      // ignora erro
    }
  }, []);

  const handleResetCalibration = useCallback(() => {
    setCalibration(null);
    setOctaveOffset(0);
    try {
      localStorage.removeItem(CALIBRATION_STORAGE_KEY);
    } catch (e) {
      // ignora erro
    }
  }, []);

  const saveSongResult = useCallback((songId, finalScore, totalNotes, totalMistakes) => {
    const accuracy = Math.max(0, (totalNotes - totalMistakes) / totalNotes);
    const stars = accuracy >= 0.85 ? 3 : accuracy >= 0.6 ? 2 : 1;

    setProgress((prev) => {
      const current = prev[songId] || { stars: 0, bestScore: 0 };
      const updated = {
        ...prev,
        [songId]: {
          stars: Math.max(current.stars, stars),
          bestScore: Math.max(current.bestScore, finalScore),
        },
      };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch (e) {
        // ignora erro
      }
      return updated;
    });
  }, []);

  const stopDemo = useCallback(() => {
    if (demoTimerRef.current) {
      clearTimeout(demoTimerRef.current);
      demoTimerRef.current = null;
    }
    setIsPlayingDemo(false);
    setActiveKey(null);
  }, []);

  const resetSong = useCallback(() => {
    stopDemo();
    setCurrentIndex(0);
    setScore(0);
    setCombo(0);
    setMistakes(0);
    setSongCompleted(false);
    setShowConfetti(false);
    setFeedbackState(null);
    waitingReleaseRef.current = false;
    setWaitingRelease(false);
    holdStartRef.current = null;
    holdNoteRef.current = null;
    setStabilityProgress(0);
  }, [stopDemo]);

  const handleSelectSong = (song) => {
    setSelectedSong(song);
    resetSong();
  };

  const handleCorrectHit = useCallback(
    (noteId) => {
      if (!selectedSong) return;
      const newScore = score + 100 + combo * 10;
      setScore(newScore);
      setCombo((c) => c + 1);
      setActiveKey(noteId);
      setTimeout(() => setActiveKey(null), 220);

      setFeedbackState({
        type: 'success',
        message: `Muito bem! Você acertou ${formatNoteShort(noteId, notation)}!`,
      });

      const nextIndex = currentIndex + 1;
      if (nextIndex >= selectedSong.notes.length) {
        setSongCompleted(true);
        setShowConfetti(true);
        saveSongResult(selectedSong.id, newScore, selectedSong.notes.length, mistakes);
        setTimeout(() => setShowConfetti(false), 3500);
      } else {
        setCurrentIndex(nextIndex);
      }
    },
    [selectedSong, score, combo, currentIndex, mistakes, notation, saveSongResult]
  );

  const evaluateNote = useCallback(
    (noteId, isFromMic = false) => {
      if (!selectedSong || songCompleted || isPlayingDemo) return;
      const target = selectedSong.notes[currentIndex]?.n;
      if (!target) return;

      const exactMatch = noteId === target;
      const classMatch = isFromMic && noteId.replace(/\d/, '') === target.replace(/\d/, '');

      if (exactMatch || classMatch) {
        handleCorrectHit(target);
      } else if (!isFromMic) {
        setMistakes((m) => m + 1);
        setCombo(0);
        setFeedbackState({
          type: 'hint',
          message: `Quase! Você tocou ${formatNoteShort(noteId, notation)}. Procure a tecla ${formatNoteShort(target, notation)}!`,
        });
      }
    },
    [selectedSong, songCompleted, isPlayingDemo, currentIndex, notation, handleCorrectHit]
  );

  const handleVirtualKeyPress = (noteId) => {
    audioEngine.playNote(noteId, 0.4);
    setActiveKey(noteId);
    setTimeout(() => setActiveKey(null), 180);
    if (selectedSong && !songCompleted && !isPlayingDemo) {
      evaluateNote(noteId, false);
    }
  };

  const startDemo = () => {
    if (!selectedSong) return;
    resetSong();
    setIsPlayingDemo(true);
    let idx = 0;

    const playNext = () => {
      if (idx >= selectedSong.notes.length) {
        setIsPlayingDemo(false);
        setActiveKey(null);
        return;
      }
      const item = selectedSong.notes[idx];
      const beatMs = (60 / selectedSong.bpm) * 1000;
      const durMs = item.d * beatMs;

      setCurrentIndex(idx);
      setActiveKey(item.n);
      audioEngine.playNote(item.n, Math.max(0.2, (durMs / 1000) * 0.9));

      idx += 1;
      demoTimerRef.current = setTimeout(playNext, durMs);
    };

    playNext();
  };

  const stopMic = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    audioEngine.stopMic();
    setMicActive(false);
    setDetectedNote(null);
    setRmsLevel(0);
    setStabilityProgress(0);
    waitingReleaseRef.current = false;
    setWaitingRelease(false);
  }, []);

  const toggleMic = async () => {
    setMicError(null);
    if (micActive) {
      stopMic();
      return;
    }
    try {
      await audioEngine.startMic();
      setMicActive(true);
      if (!calibration) {
        setShowCalibration(true);
      }
    } catch (err) {
      setMicError(err.message || 'Permissão de microfone negada.');
      setMicActive(false);
    }
  };

  // Loop de detecção do Microfone com Estabilidade Temporal (~100ms) e Detecção de Soltura
  useEffect(() => {
    if (!micActive) return;
    const detuneOffset = calibration?.detuneCents || 0;
    const HOLD_DURATION_MS = 100;
    const RELEASE_SILENCE_MS = 85;

    const tick = () => {
      const { freq, rms } = audioEngine.analyzeFrame(sensitivity);
      setRmsLevel(rms);
      const now = performance.now();

      if (!freq) {
        setDetectedNote(null);
        holdStartRef.current = null;
        holdNoteRef.current = null;
        setStabilityProgress(0);

        if (waitingReleaseRef.current) {
          if (!silenceStartRef.current) silenceStartRef.current = now;
          if (now - silenceStartRef.current >= RELEASE_SILENCE_MS) {
            waitingReleaseRef.current = false;
            setWaitingRelease(false);
            lastValidatedNoteRef.current = null;
          }
        }
        rafRef.current = requestAnimationFrame(tick);
        return;
      }

      silenceStartRef.current = null;
      const info = freqToNoteInfo(freq, detuneOffset);
      setDetectedNote(info);

      if (info && selectedSong && !songCompleted && !isPlayingDemo && !showCalibration) {
        const target = selectedSong.notes[currentIndex]?.n;
        if (target) {
          const targetEn = target.replace(/\d/, '');
          const targetOct = parseInt(target.match(/\d/)?.[0] || '4', 10) + octaveOffset;
          const isSameNoteClass = info.en === targetEn;
          const isExpectedOctave = Math.abs(info.octave - targetOct) <= 1;
          const inTune = Math.abs(info.cents) <= 45;

          if (waitingReleaseRef.current && info.id !== lastValidatedNoteRef.current) {
            waitingReleaseRef.current = false;
            setWaitingRelease(false);
            lastValidatedNoteRef.current = null;
          }

          if (!waitingReleaseRef.current && isSameNoteClass && isExpectedOctave && inTune) {
            if (holdNoteRef.current !== info.en) {
              holdNoteRef.current = info.en;
              holdStartRef.current = now;
            }
            const elapsed = now - (holdStartRef.current || now);
            const prog = Math.min(1, elapsed / HOLD_DURATION_MS);
            setStabilityProgress(prog);

            if (elapsed >= HOLD_DURATION_MS) {
              handleCorrectHit(target);
              const nextTarget = selectedSong.notes[currentIndex + 1]?.n;
              if (nextTarget && nextTarget.replace(/\d/, '') === targetEn) {
                waitingReleaseRef.current = true;
                setWaitingRelease(true);
                lastValidatedNoteRef.current = info.id;
              }
              holdStartRef.current = null;
              holdNoteRef.current = null;
              setStabilityProgress(0);
            }
          } else {
            holdStartRef.current = null;
            holdNoteRef.current = null;
            setStabilityProgress(0);
          }
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [
    micActive,
    sensitivity,
    calibration,
    selectedSong,
    songCompleted,
    isPlayingDemo,
    showCalibration,
    currentIndex,
    octaveOffset,
    handleCorrectHit,
  ]);

  useEffect(() => {
    return () => {
      stopDemo();
      stopMic();
    };
  }, [stopDemo, stopMic]);

  const targetNoteItem = selectedSong?.notes[currentIndex];
  const targetNoteId = targetNoteItem?.n;

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-100 via-indigo-50 to-amber-50 text-slate-800 font-sans pb-10">
      <ConfettiBurst active={showConfetti} />

      {/* Cabeçalho */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b-2 border-sky-200 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            {selectedSong && (
              <button
                onClick={() => {
                  stopDemo();
                  setSelectedSong(null);
                }}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                title="Voltar para a lista de músicas"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-sky-500 to-indigo-500 flex items-center justify-center text-white shadow-md">
              <Music className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-black tracking-tight text-slate-800 leading-none">
                Escaleta Mágica
              </h1>
              <p className="text-[11px] font-bold text-sky-600">
                Aprenda músicas infantis tocando de verdade!
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowCalibration(true)}
              className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border font-bold text-xs sm:text-sm transition-colors ${
                calibration
                  ? 'bg-emerald-50 hover:bg-emerald-100 border-emerald-200 text-emerald-700'
                  : 'bg-sky-50 hover:bg-sky-100 border-sky-200 text-sky-700'
              }`}
              title="Calibrar a oitava e afinação da sua escaleta física"
            >
              <Sliders className="w-4 h-4" />
              <span>{calibration ? `Calibrado (C${4 + calibration.octaveOffset})` : 'Calibrar'}</span>
            </button>

            <button
              onClick={() => setNotation((n) => (n === 'PT' ? 'EN' : 'PT'))}
              className="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 font-bold text-xs sm:text-sm transition-colors"
              title="Alternar entre Dó/Ré/Mi e C/D/E"
            >
              {notation === 'PT' ? 'Dó / Ré / Mi' : 'C / D / E'}
            </button>

            <button
              onClick={() => setIsMuted((m) => !m)}
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
              title={isMuted ? 'Ativar som virtual' : 'Silenciar som virtual'}
            >
              {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </button>

            <button
              onClick={() => setShowProgress(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-800 font-bold text-xs sm:text-sm transition-colors"
            >
              <Trophy className="w-4 h-4" />
              <span className="hidden sm:inline">Progresso</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 pt-6 space-y-6">
        {!selectedSong ? (
          /* TELA INICIAL: SELEÇÃO DE MÚSICAS */
          <div className="space-y-6">
            <div className="bg-white/90 rounded-3xl p-6 shadow-md border-2 border-sky-100 flex flex-col md:flex-row items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-black text-slate-800 mb-1">
                  Escolha uma música para começar 🎶
                </h2>
                <p className="text-sm text-slate-600">
                  Toque nas teclas coloridas da tela ou ative o microfone para usar sua{' '}
                  <strong>escaleta real</strong> com calibração e filtro de ruído!
                </p>
              </div>
              <button
                onClick={toggleMic}
                className={`shrink-0 flex items-center gap-2 px-5 py-3 rounded-2xl font-black text-sm shadow-md transition-all active:scale-95 ${
                  micActive
                    ? 'bg-emerald-500 text-white ring-4 ring-emerald-200'
                    : 'bg-sky-500 hover:bg-sky-600 text-white'
                }`}
              >
                {micActive ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
                {micActive ? 'Microfone Ativo' : 'Testar com Escaleta Real'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {songs.map((song) => {
                const p = progress[song.id] || { stars: 0, bestScore: 0 };
                return (
                  <button
                    key={song.id}
                    onClick={() => handleSelectSong(song)}
                    className="group text-left bg-white hover:bg-sky-50/70 rounded-3xl p-5 shadow-md hover:shadow-lg border-2 border-slate-100 hover:border-sky-300 transition-all active:scale-[0.98] flex flex-col justify-between gap-4"
                  >
                    <div className="flex items-start justify-between">
                      <span className="text-4xl group-hover:scale-110 transition-transform">
                        {song.emoji}
                      </span>
                      <span
                        className={`text-[11px] font-black px-2.5 py-1 rounded-full ${
                          song.level === 'Fácil'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        {song.level}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-lg font-black text-slate-800 leading-tight mb-1">
                        {song.title}
                      </h3>
                      <p className="text-xs text-slate-500 font-medium">
                        {song.notes.length} notas • {song.bpm} BPM
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3].map((i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i <= p.stars ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-xs font-black text-sky-600 group-hover:translate-x-1 transition-transform">
                        Tocar →
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          /* TELA DE PRÁTICA */
          <div className="space-y-4">
            {/* Barra de Microfone e Diagnóstico */}
            <MicStatusBar
              micActive={micActive}
              micError={micError}
              detectedNote={detectedNote}
              targetNote={targetNoteId}
              notation={notation}
              onToggleMic={toggleMic}
              sensitivity={sensitivity}
              onChangeSensitivity={setSensitivity}
              rmsLevel={rmsLevel}
              stabilityProgress={stabilityProgress}
              calibration={calibration}
              onOpenCalibration={() => setShowCalibration(true)}
              octaveOffset={octaveOffset}
              onChangeOctaveOffset={setOctaveOffset}
              waitingRelease={waitingRelease}
            />

            {/* Painel da Música */}
            <div className="bg-white/95 rounded-3xl p-4 sm:p-5 shadow-md border-2 border-indigo-100 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="text-4xl">{selectedSong.emoji}</span>
                  <div>
                    <h2 className="text-xl sm:text-2xl font-black text-slate-800">
                      {selectedSong.title}
                    </h2>
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                      <span className="flex items-center gap-1 text-indigo-600">
                        <Info className="w-3.5 h-3.5" />
                        {selectedSong.tip}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-xl text-center">
                    <div className="text-[10px] font-bold text-amber-600 uppercase">Pontos</div>
                    <div className="text-base font-black text-amber-700 leading-none">{score}</div>
                  </div>
                  <div className="bg-orange-50 border border-orange-200 px-3 py-1.5 rounded-xl text-center">
                    <div className="text-[10px] font-bold text-orange-600 uppercase flex items-center gap-0.5 justify-center">
                      <Flame className="w-3 h-3" /> Combo
                    </div>
                    <div className="text-base font-black text-orange-700 leading-none">{combo}x</div>
                  </div>
                  {!isPlayingDemo ? (
                    <button
                      onClick={startDemo}
                      className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-sm shadow-sm"
                    >
                      <Play className="w-4 h-4 fill-current" />
                      Ouvir
                    </button>
                  ) : (
                    <button
                      onClick={stopDemo}
                      className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-bold text-sm shadow-sm"
                    >
                      <Square className="w-4 h-4 fill-current" />
                      Parar
                    </button>
                  )}
                  <button
                    onClick={resetSong}
                    className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700"
                    title="Recomeçar música"
                  >
                    <RotateCcw className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Sequência de Notas Coloridas */}
              <div className="flex items-center gap-2 overflow-x-auto pb-2 pt-1">
                {selectedSong.notes.map((item, idx) => {
                  const noteClass = item.n.replace(/\d/, '');
                  const c = NOTE_COLORS[noteClass] || NOTE_COLORS.C;
                  const isCurrent = idx === currentIndex && !songCompleted;
                  const isDone = idx < currentIndex || songCompleted;
                  return (
                    <div
                      key={idx}
                      className={`shrink-0 flex flex-col items-center justify-center rounded-2xl border-2 transition-all ${
                        isCurrent
                          ? `w-16 h-20 ${c.bg} text-white border-yellow-300 ring-4 ring-yellow-200 scale-105 shadow-lg`
                          : isDone
                          ? 'w-12 h-16 bg-emerald-50 border-emerald-200 text-emerald-600 opacity-60'
                          : `w-12 h-16 bg-slate-50 ${c.border} text-slate-700`
                      }`}
                    >
                      <span className="text-sm font-black leading-none">
                        {formatNoteShort(item.n, notation)}
                      </span>
                      <span
                        className={`text-[10px] font-bold mt-1 px-1.5 py-0.5 rounded-full ${
                          isCurrent ? 'bg-white/25 text-white' : 'bg-slate-200/70 text-slate-600'
                        }`}
                      >
                        Dedo {item.f}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Feedback Didático */}
              {songCompleted ? (
                <div className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-md">
                  <div className="flex items-center gap-3">
                    <Sparkles className="w-10 h-10 text-yellow-300 shrink-0" />
                    <div>
                      <h3 className="text-xl font-black">Parabéns! Música concluída!</h3>
                      <p className="text-sm text-emerald-50">
                        Você fez <strong>{score} pontos</strong> com apenas{' '}
                        <strong>{mistakes}</strong> erro(s).
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={resetSong}
                      className="px-4 py-2.5 rounded-xl bg-white text-emerald-700 font-black text-sm hover:bg-emerald-50"
                    >
                      Tocar de Novo
                    </button>
                    <button
                      onClick={() => {
                        stopDemo();
                        setSelectedSong(null);
                      }}
                      className="px-4 py-2.5 rounded-xl bg-emerald-700 text-white font-black text-sm hover:bg-emerald-800"
                    >
                      Outra Música
                    </button>
                  </div>
                </div>
              ) : (
                feedbackState && (
                  <div
                    className={`rounded-xl px-4 py-2.5 text-sm font-bold flex items-center gap-2 ${
                      feedbackState.type === 'success'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-amber-50 text-amber-800 border border-amber-200'
                    }`}
                  >
                    {feedbackState.type === 'success' ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                    ) : (
                      <Award className="w-5 h-5 text-amber-500 shrink-0" />
                    )}
                    <span>{feedbackState.message}</span>
                  </div>
                )
              )}
            </div>

            {/* Teclado Virtual */}
            <VirtualKeyboard
              targetNote={songCompleted ? null : targetNoteId}
              activeNote={activeKey}
              notation={notation}
              onKeyPress={handleVirtualKeyPress}
            />
          </div>
        )}
      </main>

      {/* Modais */}
      <ProgressModal
        isOpen={showProgress}
        onClose={() => setShowProgress(false)}
        progress={progress}
        songs={songs}
      />

      <CalibrationModal
        isOpen={showCalibration}
        onClose={() => setShowCalibration(false)}
        micActive={micActive}
        onToggleMic={toggleMic}
        sensitivity={sensitivity}
        onSaveCalibration={handleSaveCalibration}
        onResetCalibration={handleResetCalibration}
        currentCalibration={calibration}
      />
    </div>
  );
}