import React, { Suspense, lazy, useMemo, useState } from 'react';

const ThreePosterCanvas = lazy(() => import('./ThreePosterCanvas'));

function detectWebGL() {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

function getGreetingByRole(role) {
  if (role === 'guru') return 'Selamat Datang, Bapak/Ibu Guru';
  if (role === 'admin') return 'Selamat Datang, Kepala Sekolah';
  return 'Selamat Datang, Anak Hebat';
}

/**
 * Layar loading cinematic dark-navy dengan Poster 3D Three.js interaktif,
 * mempertahankan identitas aplikasi, info siswa/sekolah, dan progress sinkronisasi nyata.
 */
export default function PosterLoadingScreen({
  progress = 20,
  message = 'Sinkronisasi database jurnal & bintang...',
  user = null,
  schoolName = 'SD Negeri Harapan Nusantara',
  tahunAjaran = '',
  compact = false,
}) {
  const [webglFailed, setWebglFailed] = useState(false);
  const canWebGL = useMemo(() => detectWebGL() && !webglFailed, [webglFailed]);

  const pct = Math.max(0, Math.min(100, Math.round(progress)));
  const radius = 28;
  const circ = 2 * Math.PI * radius;
  const offset = circ * (1 - pct / 100);

  const displayName = user?.nama_lengkap || (user?.username ? `Akun: ${user.username}` : '');
  const classLabel =
    user?.role === 'siswa'
      ? `Kelas ${user?.nama_kelas || '-'}`
      : user?.role === 'guru'
        ? `Wali Kelas ${user?.nama_kelas || '-'}`
        : user?.role === 'admin'
          ? 'Admin Sekolah'
          : '';

  return (
    <div
      className={`${
        compact ? 'min-h-[75dvh] rounded-[2rem]' : 'min-h-[100dvh]'
      } relative overflow-hidden flex flex-col justify-between px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] sm:p-8 select-none text-slate-100`}
      style={{
        background:
          'radial-gradient(circle at 20% 18%, rgba(37, 99, 235, 0.28), transparent 44%), radial-gradient(circle at 80% 80%, rgba(6, 182, 212, 0.22), transparent 46%), radial-gradient(circle at 50% 48%, rgba(16, 185, 129, 0.12), transparent 55%), linear-gradient(160deg, #091024 0%, #071226 52%, #050D1A 100%)',
      }}
    >
      {/* Lapisan Three.js Canvas penuh di latar belakang */}
      <div className="absolute inset-0 z-0">
        {canWebGL ? (
          <Suspense fallback={null}>
            <ThreePosterCanvas
              posterUrl="/images/loading-poster.jpg"
              onWebGLUnavailable={() => setWebglFailed(true)}
            />
          </Suspense>
        ) : (
          /* Fallback non-WebGL bersih dengan gambar poster biasa */
          <div className="w-full h-full flex items-center justify-center p-6 pb-48">
            <img
              src="/images/loading-poster.jpg"
              alt="7 Kebiasaan Anak Indonesia Hebat"
              className="w-full max-w-md rounded-3xl border-2 border-sky-400/70 shadow-[0_0_32px_rgba(37,99,235,0.45)] object-cover animate-poster-breathe"
            />
          </div>
        )}
      </div>

      {/* Top Bar (JURNAL 7 KEBIASAAN + Nama Sekolah) */}
      <div className="relative z-10 max-w-5xl w-full mx-auto flex items-center justify-between gap-3 pointer-events-none">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-[11px] font-extrabold tracking-wider text-slate-100 uppercase shadow-sm">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          JURNAL 7 KEBIASAAN
        </div>
        <span className="text-xs font-semibold text-slate-300/90 truncate max-w-[200px] sm:max-w-xs">
          {schoolName}
        </span>
      </div>

      {/* Spacer agar poster 3D di tengah tetap menjadi pusat perhatian */}
      <div className="relative z-10 flex-1 min-h-[210px] sm:min-h-[270px] pointer-events-none" />

      {/* Info Siswa + Ring Progress Nyata + Status Pill */}
      <div className="relative z-10 max-w-xl w-full mx-auto flex flex-col items-center text-center gap-3 pb-2 pointer-events-none">
        <div className="space-y-0.5 bg-[#071124]/65 backdrop-blur-md border border-white/10 rounded-3xl px-5 py-3 shadow-xl">
          <h1 className="text-lg sm:text-2xl font-black text-white font-display tracking-tight">
            {getGreetingByRole(user?.role)}
          </h1>
          {displayName && (
            <p className="text-sm sm:text-base font-bold text-slate-100">{displayName}</p>
          )}
          <p className="text-xs font-semibold text-emerald-300 flex items-center justify-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
            <span>
              {classLabel ? `${classLabel} • ` : ''}
              {schoolName}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          {/* Cincin Progres Nyata */}
          <div className="relative w-16 h-16 flex items-center justify-center bg-[#071124]/60 rounded-full backdrop-blur-sm">
            <svg className="w-16 h-16 -rotate-90" viewBox="0 0 72 72">
              <defs>
                <linearGradient id="threeRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#38BDF8" />
                  <stop offset="50%" stopColor="#34D399" />
                  <stop offset="100%" stopColor="#818CF8" />
                </linearGradient>
              </defs>
              <circle cx="36" cy="36" r={radius} fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="5" />
              <circle
                cx="36"
                cy="36"
                r={radius}
                fill="none"
                stroke="url(#threeRingGrad)"
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray={circ}
                strokeDashoffset={offset}
                style={{ transition: 'stroke-dashoffset 0.35s ease-out' }}
              />
            </svg>
            <span className="absolute text-xs font-black text-white font-mono">{pct}%</span>
          </div>

          {/* Kapsul Status Sinkronisasi Database */}
          <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs font-semibold text-slate-200 shadow-lg max-w-xs sm:max-w-sm">
            <span className="w-3.5 h-3.5 rounded-full border-2 border-sky-400 border-t-transparent animate-spin shrink-0" />
            <span className="truncate">{message}</span>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-1 space-y-0.5">
          <p className="text-[11px] font-medium text-slate-300/75">
            Sinkronisasi Database Jurnal 7 Kebiasaan Anak Indonesia Hebat
          </p>
          {tahunAjaran && (
            <p className="text-[10px] font-mono text-slate-400/70">
              {schoolName} • Tahun Ajaran {tahunAjaran}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
