import React, { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';

/**
 * Layar loading beranimasi menggunakan poster resmi "7 Kebiasaan Anak Indonesia Hebat".
 * Responsif di HP maupun Desktop dengan animasi napas lembut, kilau cahaya, dan progress bar hidup.
 */
export default function PosterLoadingScreen({ message = 'Menyiapkan Jurnal 7 Kebiasaan...', compact = false }) {
  const [progress, setProgress] = useState(14);

  useEffect(() => {
    const id = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 94) return 94;
        const step = prev < 55 ? 8 : prev < 80 ? 4 : 1.5;
        return Math.min(94, prev + step);
      });
    }, 180);
    return () => clearInterval(id);
  }, []);

  const pct = Math.round(progress);

  return (
    <div
      className={`${
        compact ? 'min-h-[70vh] rounded-[2rem]' : 'min-h-screen'
      } relative overflow-hidden bg-gradient-to-b from-[#178DE2] via-[#53B8F6] to-[#CBEAFF] flex flex-col items-center justify-center p-4 sm:p-6 select-none`}
    >
      {/* Latar awan & kilau lembut */}
      <div className="absolute -top-16 -left-16 w-64 h-64 rounded-full bg-white/25 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-20 -right-16 w-72 h-72 rounded-full bg-[#FFE985]/35 blur-3xl pointer-events-none" />
      <span className="sparkle-1 absolute top-10 left-[12%] text-2xl text-white/80 pointer-events-none">✨</span>
      <span className="sparkle-2 absolute top-16 right-[14%] text-xl text-[#FFE566] pointer-events-none">⭐</span>

      <div className="relative z-10 w-full max-w-3xl flex flex-col items-center gap-4 sm:gap-5 animate-pop-in">
        {/* Kartu Poster Beranimasi */}
        <div className="relative w-full rounded-3xl sm:rounded-[2rem] overflow-hidden border-4 border-white/90 shadow-[0_24px_60px_-14px_rgba(12,68,120,0.45)] bg-[#1B8FE2]">
          <img
            src="/images/loading-poster.jpg"
            alt="7 Kebiasaan Anak Indonesia Hebat"
            className="w-full h-auto block object-cover animate-poster-breathe"
          />
          {/* Efek sapuan kilau lembut di atas poster */}
          <div className="poster-sheen absolute inset-0 pointer-events-none" />
        </div>

        {/* Bar Progres Hidup di Bawah Poster */}
        <div className="w-full max-w-md bg-white/92 backdrop-blur-md border-2 border-white rounded-3xl px-5 py-3.5 shadow-xl space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs font-extrabold text-[#0F4C81]">
            <span className="inline-flex items-center gap-1.5 truncate">
              <Sparkles className="w-4 h-4 text-[#F59E0B] shrink-0 animate-pulse" />
              <span className="truncate">{message}</span>
            </span>
            <span className="font-mono text-[#0284C7] shrink-0">{pct}%</span>
          </div>
          <div className="h-3 w-full rounded-full bg-[#DCEFFB] overflow-hidden p-0.5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#0EA5E9] via-[#38BDF8] to-[#FBBF24] progress-striped transition-all duration-200"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
