import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, RotateCcw, X, ArrowRight } from 'lucide-react';

const STORY_DATA = {
  bangun_pagi: {
    narration: 'Bangun pagi membuat tubuh segar, sehat, dan siap bersemangat belajar hari ini!',
    phases: [
      { badge: 'Fase 1 • Pagi Hari', text: '😴 Bangun lebih awal yuk...', anim: 'scale-95 brightness-90 -rotate-2' },
      { badge: 'Fase 2 • Peregangan!', text: '🥱 Hoaaam... regangkan tangan!', anim: 'scale-105 brightness-105 rotate-2 -translate-y-1' },
      { badge: 'Fase 3 • Segar!', text: '☀️ Badan segar & penuh semangat!', anim: 'scale-100 brightness-100 animate-float-slow' },
    ],
  },
  beribadah: {
    narration: 'Beribadah membuat hati kita tenang dan selalu penuh rasa syukur.',
    phases: [
      { badge: 'Fase 1 • Tenang', text: '🌿 Menenangkan hati...', anim: 'scale-95 brightness-95' },
      { badge: 'Fase 2 • Berdoa', text: '🤲 Mengangkat tangan & berdoa', anim: 'scale-105 brightness-105' },
      { badge: 'Fase 3 • Syukur', text: '✨ Hati tenang & penuh syukur!', anim: 'scale-100 animate-float-slow' },
    ],
  },
  berolahraga: {
    narration: 'Berolahraga membuat otot kuat, tubuh bugar, dan selalu sehat!',
    phases: [
      { badge: 'Fase 1 • Pemanasan', text: '👟 Siap-siap olahraga!', anim: 'scale-95' },
      { badge: 'Fase 2 • Bergerak!', text: '🏃 Senam & lompat ceria!', anim: 'scale-105 -translate-y-2 rotate-1' },
      { badge: 'Fase 3 • Bugar!', text: '💪 Otot kuat & badan sehat!', anim: 'scale-100 animate-float-slow' },
    ],
  },
  makan_sehat: {
    narration: 'Makan sayur, buah, dan gizi seimbang memberi tenaga hebat untuk tubuhmu!',
    phases: [
      { badge: 'Fase 1 • Persiapan', text: '🍽️ Cuci tangan & doa makan', anim: 'scale-95' },
      { badge: 'Fase 2 • Menikmati', text: '🥗 Makan sayur, buah & lauk sehat', anim: 'scale-105 rotate-1' },
      { badge: 'Fase 3 • Kuat!', text: '⚡ Energi penuh untuk hari ini!', anim: 'scale-100 animate-float-slow' },
    ],
  },
  gemar_belajar: {
    narration: 'Gemar belajar membuat kita makin pintar dan tahu banyak hal baru!',
    phases: [
      { badge: 'Fase 1 • Fokus', text: '📖 Membuka buku cerita...', anim: 'scale-95' },
      { badge: 'Fase 2 • Ide Muncul!', text: '💡 Wah, makin paham!', anim: 'scale-105 -translate-y-1' },
      { badge: 'Fase 3 • Pintar!', text: '📷 Boleh upload foto belajarmu!', anim: 'scale-100 animate-float-slow' },
    ],
  },
  bermasyarakat: {
    narration: 'Saling membantu dan berbuat baik membuat keluarga dan teman semua senang!',
    phases: [
      { badge: 'Fase 1 • Peduli', text: '🌱 Melihat sekitar kita...', anim: 'scale-95' },
      { badge: 'Fase 2 • Gotong Royong', text: '🤝 Membantu & berbagi!', anim: 'scale-105 rotate-1' },
      { badge: 'Fase 3 • Rukun!', text: '💚 Semua teman ikut senang!', anim: 'scale-100 animate-float-slow' },
    ],
  },
  tidur_cepat: {
    narration: 'Tidur cepat membantu tubuh beristirahat agar besok bangun pagi dengan segar!',
    phases: [
      { badge: 'Fase 1 • Malam', text: '🌙 Waktunya istirahat...', anim: 'scale-95 brightness-90' },
      { badge: 'Fase 2 • Doa Tidur', text: '✨ Pejamkan mata dengan tenang', anim: 'scale-100 brightness-95' },
      { badge: 'Fase 3 • Nyenyak', text: '😴 Mimpi indah, besok segar!', anim: 'scale-100 animate-float-slow' },
    ],
  },
};

function playSoftChime(audioCtxRef, muted) {
  if (muted) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
    const ctx = audioCtxRef.current;
    const now = ctx.currentTime;
    [440, 554.37, 659.25].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.09);
      gain.gain.setValueAtTime(0.001, now + i * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.11, now + i * 0.09 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.09 + 0.32);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.09);
      osc.stop(now + i * 0.09 + 0.34);
    });
  } catch {
    // ignore audio errors
  }
}

export default function HabitStoryModal({ habit, starsPerHabit = 2, onClose, onProceed }) {
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [muted, setMuted] = useState(() => {
    try {
      return localStorage.getItem('jurnal_7kaih_mute') === 'true';
    } catch {
      return false;
    }
  });
  const [playTick, setPlayTick] = useState(0);
  const audioCtxRef = useRef(null);

  const story = habit ? STORY_DATA[habit.key] || STORY_DATA.bangun_pagi : null;

  useEffect(() => {
    if (!habit || !story) return undefined;
    setPhaseIdx(0);
    playSoftChime(audioCtxRef, muted);

    const speak = () => {
      if (muted || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(story.narration);
        u.lang = 'id-ID';
        u.rate = 0.96;
        u.pitch = 1.08;
        window.speechSynthesis.speak(u);
      } catch {
        // ignore speech errors
      }
    };

    const t1 = setTimeout(() => {
      setPhaseIdx(1);
      speak();
    }, 1100);
    const t2 = setTimeout(() => setPhaseIdx(2), 2600);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [habit, playTick]);

  const toggleMute = () => {
    setMuted((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('jurnal_7kaih_mute', String(next));
      } catch {
        // ignore
      }
      if (next && typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      return next;
    });
  };

  if (!habit || !story) return null;
  const phase = story.phases[phaseIdx] || story.phases[0];

  return (
    <div className="no-print fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#1E2E18]/50 backdrop-blur-xs">
      <div className="fixed inset-0" onClick={onClose} />
      <div className="relative z-10 w-full sm:max-w-md bg-[#FBFCF9] rounded-t-[2.25rem] sm:rounded-[2.25rem] border border-[#D4E3C7] shadow-2xl overflow-hidden animate-pop-in">
        {/* Handle & Top Controls */}
        <div className="pt-3 px-5 flex items-center justify-between gap-2">
          <span className="px-3 py-1 rounded-full bg-[#E8F2DF] text-[#356818] text-[11px] font-extrabold">
            {phase.badge}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleMute}
              className="w-8 h-8 rounded-full bg-white border border-[#D4E3C7] text-[#3D5533] flex items-center justify-center cursor-pointer"
              aria-label={muted ? 'Nyalakan suara' : 'Matikan suara'}
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white border border-[#D4E3C7] text-[#3D5533] flex items-center justify-center cursor-pointer"
              aria-label="Tutup"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Animated Pixar 3D Stage */}
        <div className="px-5 pt-4">
          <div
            className={`relative h-60 rounded-[2rem] ${habit.tintBg} overflow-hidden flex items-center justify-center border border-black/5`}
          >
            {habit.image && (
              <img
                src={habit.image}
                alt={habit.label}
                className={`w-full h-full object-cover object-top transition-all duration-700 ${phase.anim}`}
              />
            )}
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3.5 py-1.5 rounded-full bg-white/95 border border-[#D4E3C7] text-xs font-extrabold text-[#1E2E18] shadow-sm whitespace-nowrap">
              {phase.text}
            </div>
          </div>
        </div>

        {/* Narrative & Actions */}
        <div className="p-5 space-y-4">
          <div>
            <h3 className="text-xl font-black text-[#1E2E18] font-display">{habit.label}</h3>
            <p className="text-sm text-[#4C6043] mt-1 leading-relaxed">
              "{story.narration}"
            </p>
          </div>

          <div className="flex items-center gap-2">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className={`h-2 flex-1 rounded-full transition-all duration-300 ${
                  i <= phaseIdx ? 'bg-[#559C2A]' : 'bg-[#DCE8D1]'
                }`}
              />
            ))}
          </div>

          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={() => setPlayTick((k) => k + 1)}
              className="px-4 py-3 rounded-full bg-[#EEF4E8] hover:bg-[#DFECDA] text-[#354C2A] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Ulangi
            </button>
            <button
              type="button"
              onClick={onProceed}
              className="flex-1 py-3 rounded-full bg-[#4E8F25] hover:bg-[#3F781C] text-white text-xs font-black shadow-lg shadow-[#4E8F25]/25 inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              Isi Jurnal (+{starsPerHabit} ⭐) <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
