
import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, AlertCircle } from 'lucide-react';

const Tuner: React.FC = () => {
  const [isListening, setIsListening] = useState(false);
  const [pitch, setPitch] = useState<number | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [cents, setCents] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);
  
  const audioContext = useRef<AudioContext | null>(null);
  const analyser = useRef<AnalyserNode | null>(null);
  const animationFrame = useRef<number | null>(null);

  const notes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

  const getNote = (frequency: number) => {
    const noteNum = 12 * (Math.log(frequency / 440) / Math.log(2));
    const roundedNote = Math.round(noteNum) + 69;
    const diff = noteNum - Math.round(noteNum);
    return {
      note: notes[roundedNote % 12],
      cents: Math.floor(diff * 100)
    };
  };

  const autoCorrelate = (buf: Float32Array, sampleRate: number) => {
    let SIZE = buf.length;
    let rms = 0;

    for (let i = 0; i < SIZE; i++) {
      rms += buf[i] * buf[i];
    }
    rms = Math.sqrt(rms / SIZE);
    if (rms < 0.01) return -1;

    let r1 = 0, r2 = SIZE - 1, thres = 0.2;
    for (let i = 0; i < SIZE / 2; i++) {
      if (Math.abs(buf[i]) < thres) { r1 = i; break; }
    }
    for (let i = 1; i < SIZE / 2; i++) {
      if (Math.abs(buf[SIZE - i]) < thres) { r2 = SIZE - i; break; }
    }

    buf = buf.slice(r1, r2);
    SIZE = buf.length;

    let c = new Array(SIZE).fill(0);
    for (let i = 0; i < SIZE; i++) {
      for (let j = 0; j < SIZE - i; j++) {
        c[i] = c[i] + buf[j] * buf[j + i];
      }
    }

    let d = 0;
    while (c[d] > c[d + 1]) d++;
    let maxval = -1, maxpos = -1;
    for (let i = d; i < SIZE; i++) {
      if (c[i] > maxval) {
        maxval = c[i];
        maxpos = i;
      }
    }
    let T0 = maxpos;
    return sampleRate / T0;
  };

  const updatePitch = () => {
    if (!analyser.current) return;
    const buffer = new Float32Array(2048);
    analyser.current.getFloatTimeDomainData(buffer);
    const frequency = autoCorrelate(buffer, audioContext.current!.sampleRate);

    if (frequency !== -1 && frequency > 50 && frequency < 1000) {
      setPitch(Math.round(frequency));
      const { note, cents } = getNote(frequency);
      setNote(note);
      setCents(cents);
    }
    animationFrame.current = requestAnimationFrame(updatePitch);
  };

  const startTuner = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioContext.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      analyser.current = audioContext.current.createAnalyser();
      analyser.current.fftSize = 2048;
      
      const source = audioContext.current.createMediaStreamSource(stream);
      source.connect(analyser.current);
      
      setIsListening(true);
      setError(null);
      updatePitch();
    } catch (err) {
      setError('Acesso ao microfone negado.');
      console.error(err);
    }
  };

  const stopTuner = () => {
    setIsListening(false);
    if (animationFrame.current) cancelAnimationFrame(animationFrame.current);
    if (audioContext.current) audioContext.current.close();
    setPitch(null);
    setNote(null);
    setCents(0);
  };

  return (
    <div className="w-full space-y-10 transition-colors">
      <div className="flex flex-col items-center">
        <div className="relative mb-6">
           <span className="text-9xl font-black text-slate-900 dark:text-white tracking-tighter drop-shadow-sm">
            {note || '--'}
          </span>
          {pitch && (
            <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-sm font-black text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-5 py-1.5 rounded-full border border-emerald-100 dark:border-emerald-900 shadow-xl shadow-emerald-200/20 uppercase tracking-widest">
              {pitch}Hz
            </span>
          )}
        </div>
        
        {/* Tuning Meter */}
        <div className="w-full h-6 bg-slate-100 dark:bg-slate-800 rounded-full relative overflow-hidden mt-10 border-2 border-slate-200 dark:border-slate-700 shadow-inner">
          <div 
            className={`absolute top-0 bottom-0 w-1.5 transition-all duration-100 shadow-lg ${Math.abs(cents) < 10 ? 'bg-emerald-500 w-3' : 'bg-rose-500'}`}
            style={{ left: `${50 + (cents / 2)}%` }}
          />
          <div className="absolute left-1/2 top-0 bottom-0 w-px bg-slate-300 dark:bg-slate-600" />
        </div>
        <div className="flex justify-between w-full mt-4 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] px-2">
          <span>BEMOL</span>
          <span className={Math.abs(cents) < 10 ? 'text-emerald-500 font-black' : ''}>PERFEITO</span>
          <span>SUSTENIDO</span>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-3 p-4 bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 rounded-2xl border border-rose-100 dark:border-rose-900/50 text-xs font-black uppercase tracking-tight">
          <AlertCircle size={20} /> {error}
        </div>
      )}

      <button
        onClick={isListening ? stopTuner : startTuner}
        className={`
          w-full py-7 rounded-[2rem] font-black text-2xl flex items-center justify-center gap-4 transition-all uppercase tracking-widest shadow-2xl active:scale-[0.98]
          ${isListening 
            ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border-2 border-emerald-200 dark:border-emerald-900 shadow-emerald-200/20' 
            : 'bg-emerald-500 dark:bg-emerald-600 text-white shadow-emerald-200 dark:shadow-none hover:bg-emerald-600 dark:hover:bg-emerald-500'}
        `}
      >
        {isListening ? (
          <><MicOff size={28} /> DESLIGAR</>
        ) : (
          <><Mic size={28} /> ATIVAR MICROFONE</>
        )}
      </button>
    </div>
  );
};

export default Tuner;
