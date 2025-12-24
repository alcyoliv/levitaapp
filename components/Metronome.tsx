
import React, { useState, useEffect, useRef } from 'react';
import { Play, Square, Minus, Plus } from 'lucide-react';

const Metronome: React.FC = () => {
  const [bpm, setBpm] = useState(120);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioContext = useRef<AudioContext | null>(null);
  const timerID = useRef<number | null>(null);
  const nextNoteTime = useRef(0);
  const scheduleAheadTime = 0.1; // seconds

  const nextNote = () => {
    const secondsPerBeat = 60.0 / bpm;
    nextNoteTime.current += secondsPerBeat;
  };

  const scheduleNote = (time: number) => {
    if (!audioContext.current) return;
    const osc = audioContext.current.createOscillator();
    const envelope = audioContext.current.createGain();

    osc.frequency.value = 880;
    osc.connect(envelope);
    envelope.connect(audioContext.current.destination);

    envelope.gain.value = 1;
    envelope.gain.exponentialRampToValueAtTime(0.001, time + 0.1);

    osc.start(time);
    osc.stop(time + 0.1);
  };

  const scheduler = () => {
    if (!audioContext.current) return;
    while (nextNoteTime.current < audioContext.current.currentTime + scheduleAheadTime) {
      scheduleNote(nextNoteTime.current);
      nextNote();
    }
    timerID.current = window.setTimeout(scheduler, 25);
  };

  useEffect(() => {
    if (isPlaying) {
      if (!audioContext.current) {
        audioContext.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      nextNoteTime.current = audioContext.current.currentTime;
      scheduler();
    } else {
      if (timerID.current) clearTimeout(timerID.current);
    }
    return () => {
      if (timerID.current) clearTimeout(timerID.current);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, bpm]);

  return (
    <div className="w-full space-y-10 transition-colors">
      <div className="flex flex-col items-center">
        <span className="text-8xl font-black text-slate-900 dark:text-white tracking-tighter tabular-nums drop-shadow-sm">{bpm}</span>
        <span className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.4em] mt-1">BPM</span>
      </div>

      <div className="flex items-center justify-center gap-8">
        <button 
          onClick={() => setBpm(p => Math.max(40, p - 1))}
          className="w-14 h-14 flex items-center justify-center bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-2xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-all shadow-sm active:scale-90"
        >
          <Minus size={28} />
        </button>
        <input 
          type="range" 
          min="40" 
          max="240" 
          value={bpm} 
          onChange={(e) => setBpm(parseInt(e.target.value))}
          className="w-full max-w-sm h-3 bg-indigo-100 dark:bg-slate-800 rounded-full appearance-none cursor-pointer accent-indigo-600 dark:accent-indigo-500 transition-all shadow-inner"
        />
        <button 
          onClick={() => setBpm(p => Math.min(240, p + 1))}
          className="w-14 h-14 flex items-center justify-center bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-2xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-all shadow-sm active:scale-90"
        >
          <Plus size={28} />
        </button>
      </div>

      <button
        onClick={() => setIsPlaying(!isPlaying)}
        className={`
          w-full py-7 rounded-[2rem] font-black text-2xl flex items-center justify-center gap-4 transition-all uppercase tracking-widest shadow-2xl active:scale-[0.98]
          ${isPlaying 
            ? 'bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 border-2 border-rose-200 dark:border-rose-900/50 shadow-rose-200/20' 
            : 'bg-indigo-600 dark:bg-indigo-500 text-white shadow-indigo-200 dark:shadow-none hover:bg-indigo-700 dark:hover:bg-indigo-600'}
        `}
      >
        {isPlaying ? (
          <><Square size={28} fill="currentColor" /> PARAR</>
        ) : (
          <><Play size={28} fill="currentColor" /> INICIAR</>
        )}
      </button>
    </div>
  );
};

export default Metronome;
