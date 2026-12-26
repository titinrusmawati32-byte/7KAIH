import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Leaf,
  ShieldCheck,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Star,
  User,
  Lock,
  Sparkles,
  Camera,
  Heart,
  CalendarCheck2,
} from 'lucide-react';
import { getAppConfig } from '../services/config';

const DEMO_ACCOUNTS = [
  { role: 'Siswa (4A)', username: '1001', pin: '1234', color: 'bg-[#ECF5E4] border-[#CDE2BE] text-[#2F5E18] hover:bg-[#DFEFD2]' },
  { role: 'Siswa (1A)', username: '2001', pin: '1234', color: 'bg-[#FFF6DC] border-[#F0DCA0] text-[#7A5600] hover:bg-[#FCEEC5]' },
  { role: 'Guru (4A)', username: 'guru4a', pin: 'guru123', color: 'bg-[#E6F4FA] border-[#BFE0EE] text-[#1D5E78] hover:bg-[#D4ECF6]' },
  { role: 'Admin / Kepsek', username: 'admin', pin: 'admin2026', color: 'bg-[#F2ECFA] border-[#D8C9EE] text-[#553A84] hover:bg-[#E7DDF6]' },
];

export default function LoginView({ schoolName, onLogin, externalError = '' }) {
  const cfg = getAppConfig();
  const displaySchool = schoolName || cfg.DEFAULT_SCHOOL_NAME;

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const bannerRef = useRef(null);
  const tiltRef = useRef({
    targetRx: 0,
    targetRy: 0,
    targetScale: 1,
    currentRx: 0,
    currentRy: 0,
    currentScale: 1,
    gx: 50,
    gy: 50,
    go: 0,
    rafId: null,
  });

  useEffect(() => {
    const state = tiltRef.current;
    return () => {
      if (state.rafId) {
        cancelAnimationFrame(state.rafId);
        state.rafId = null;
      }
    };
  }, []);

  const startTiltLoop = useCallback(() => {
    const st = tiltRef.current;
    if (st.rafId) return;

    const step = () => {
      const el = bannerRef.current;
      if (!el) {
        st.rafId = null;
        return;
      }

      st.currentRx += (st.targetRx - st.currentRx) * 0.12;
      st.currentRy += (st.targetRy - st.currentRy) * 0.12;
      st.currentScale += (st.targetScale - st.currentScale) * 0.12;

      el.style.setProperty('--rx', `${st.currentRx.toFixed(3)}deg`);
      el.style.setProperty('--ry', `${st.currentRy.toFixed(3)}deg`);
      el.style.setProperty('--bs', `${st.currentScale.toFixed(4)}`);
      el.style.setProperty('--gx', `${st.gx}%`);
      el.style.setProperty('--gy', `${st.gy}%`);
      el.style.setProperty('--go', `${st.go}`);

      const remaining =
        Math.abs(st.targetRx - st.currentRx) +
        Math.abs(st.targetRy - st.currentRy) +
        Math.abs(st.targetScale - st.currentScale) * 100;

      if (remaining > 0.015) {
        st.rafId = requestAnimationFrame(step);
      } else {
        st.currentRx = st.targetRx;
        st.currentRy = st.targetRy;
        st.currentScale = st.targetScale;
        el.style.setProperty('--rx', `${st.targetRx.toFixed(3)}deg`);
        el.style.setProperty('--ry', `${st.targetRy.toFixed(3)}deg`);
        el.style.setProperty('--bs', `${st.targetScale.toFixed(4)}`);
        st.rafId = null;
      }
    };

    st.rafId = requestAnimationFrame(step);
  }, []);

  const handleBannerPointerMove = (e) => {
    if (e.pointerType === 'touch') return;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const px = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const py = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    const st = tiltRef.current;
    st.targetRx = (0.5 - py) * 4.4;
    st.targetRy = (px - 0.5) * 5.2;
    st.targetScale = 1.008;
    st.gx = Math.round(px * 100);
    st.gy = Math.round(py * 100);
    st.go = 1;
    startTiltLoop();
  };

  const resetBannerTilt = () => {
    const st = tiltRef.current;
    st.targetRx = 0;
    st.targetRy = 0;
    st.targetScale = 1;
    st.go = 0;
    if (bannerRef.current) {
      bannerRef.current.style.setProperty('--go', '0');
    }
    startTiltLoop();
  };

  const visibleError = error || externalError;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!username.trim() || !password.trim()) {
      setError('Mohon isi NISN / Username dan PIN / Password terlebih dahulu.');
      return;
    }
    setLoading(true);
    try {
      await onLogin(username.trim(), password.trim());
    } catch (err) {
      setError(err?.message || 'Gagal masuk. Periksa kembali NISN/Username dan PIN Anda.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (acc) => {
    setError('');
    setUsername(acc.username);
    setPassword(acc.pin);
  };

  return (
    <div
      className="min-h-[100dvh] w-full flex flex-col md:items-center md:justify-center md:px-6 md:py-6 relative overflow-x-hidden select-none"
      style={{
        background: 'linear-gradient(180deg, #0D78D1 0%, #249AE6 45%, #4C9C21 75%, #164C1F 100%)',
      }}
    >
      {/* Desktop / Tablet Static Sky Canvas + Lightweight GPU-Composited Halos */}
      <div className="hidden md:block fixed inset-0 login-sky-canvas pointer-events-none" />
      <div className="hidden md:block fixed -top-32 -left-28 w-[34rem] h-[34rem] rounded-full login-halo-a pointer-events-none" />
      <div className="hidden md:block fixed -bottom-36 -right-24 w-[36rem] h-[36rem] rounded-full login-halo-b pointer-events-none" />

      {/* Main Responsive Container */}
      <div className="w-full flex-1 flex flex-col md:flex-none md:max-w-6xl relative z-10">
        {/* Mobile Safe-Area Sky Status Strip (uncropped top clearance) */}
        <div className="md:hidden bg-[#0B77D0] px-4 pt-[max(0.6rem,env(safe-area-inset-top))] pb-1.5 flex items-center justify-between gap-2 shrink-0">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 border border-white/25 text-white text-[10px] font-extrabold truncate max-w-[62%]">
            <Leaf className="w-3 h-3 text-emerald-300 shrink-0" />
            <span className="truncate">{displaySchool}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/92 text-[#0B5A9E] text-[10px] font-extrabold shadow-xs shrink-0">
            <span className={`w-1.5 h-1.5 rounded-full ${cfg.IS_CONNECTED ? 'bg-emerald-500' : 'bg-amber-500'}`} />
            {cfg.IS_CONNECTED ? 'Online' : 'Preview'}
          </span>
        </div>

        {/* Desktop / Tablet Top Pill Header */}
        <div className="hidden md:flex items-center justify-between gap-4 mb-5 login-enter-pill">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/22 border border-white/40 text-white text-xs font-extrabold tracking-wide shadow-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-300" />
            <span>JURNAL 7 KEBIASAAN ANAK INDONESIA HEBAT</span>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/24 border border-white/40 text-white text-xs font-extrabold shadow-sm max-w-[280px]">
              <Leaf className="w-3.5 h-3.5 text-emerald-200 shrink-0" />
              <span className="truncate">{displaySchool}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/92 text-[#0F2942] text-xs font-extrabold shadow-sm">
              <ShieldCheck className={`w-3.5 h-3.5 ${cfg.IS_CONNECTED ? 'text-emerald-600' : 'text-amber-600'}`} />
              <span>{cfg.IS_CONNECTED ? 'Terhubung Google Sheets' : 'Mode Preview'}</span>
            </span>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="flex-1 flex flex-col md:grid md:grid-cols-12 md:gap-7 lg:gap-9 md:items-center">
          {/* LEFT / TOP: BANNER SHOWCASE */}
          <div className="md:col-span-7 relative">
            {/* Mobile Portrait Banner (2:3 locked aspect ratio, zero layout jump & zero crop) */}
            <div className="md:hidden relative shrink-0 bg-[#0D78D1] login-enter-banner">
              <div className="aspect-[2/3] w-full overflow-hidden">
                <img
                  src="/images/login-banner-portrait.jpg"
                  alt="Poster 7 Kebiasaan Anak Indonesia Hebat"
                  className="w-full h-full object-contain block"
                  loading="eager"
                  decoding="sync"
                  fetchPriority="high"
                />
              </div>
              <div className="h-10 -mt-10 relative z-10 bg-gradient-to-t from-[#246D24] via-[#246D24]/65 to-transparent pointer-events-none" />
            </div>

            {/* Desktop / Tablet Landscape Banner (16:9 locked ratio + rAF-damped smooth parallax) */}
            <div className="hidden md:block space-y-4">
              <div className="login-enter-banner">
                <div
                  ref={bannerRef}
                  onPointerMove={handleBannerPointerMove}
                  onPointerLeave={resetBannerTilt}
                  className="login-banner-tilt aspect-[16/9] w-full rounded-[2rem] overflow-hidden border-[3px] border-white/85 shadow-[0_24px_54px_-15px_rgba(8,47,73,0.42)] relative bg-[#0D78D1]"
                >
                  <img
                    src="/images/login-banner-landscape.jpg"
                    alt="Ilustrasi 7 Kebiasaan Anak Indonesia Hebat"
                    className="w-full h-full object-contain block"
                    loading="eager"
                    decoding="sync"
                    fetchPriority="high"
                  />
                  <div className="login-banner-glare absolute inset-0 pointer-events-none" />
                </div>
              </div>

              {/* Clean Staggered Feature Pills below Desktop Landscape Banner */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5">
                <span
                  style={{ animationDelay: '140ms' }}
                  className="login-enter-pill inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/92 border border-white text-xs font-extrabold text-[#0F2942] shadow-md transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                  +2 Bintang / Kebiasaan
                </span>
                <span
                  style={{ animationDelay: '210ms' }}
                  className="login-enter-pill inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/92 border border-white text-xs font-extrabold text-[#0F2942] shadow-md transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <Camera className="w-3.5 h-3.5 text-sky-600" />
                  Foto Gemar Belajar
                </span>
                <span
                  style={{ animationDelay: '280ms' }}
                  className="login-enter-pill inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/92 border border-white text-xs font-extrabold text-[#0F2942] shadow-md transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
                  Paraf Orang Tua
                </span>
              </div>
            </div>
          </div>

          {/* RIGHT / BOTTOM: SINGLE FLOATING FROSTED GLASS LOGIN CARD */}
          <div className="md:col-span-5 -mt-5 md:mt-0 relative z-20 px-3.5 pb-[max(1.25rem,env(safe-area-inset-bottom))] md:px-0 md:pb-0 flex-1 md:flex-none flex flex-col justify-end md:block login-enter-card">
            <div className="rounded-[1.85rem] md:rounded-[2rem] bg-white/94 md:backdrop-blur-md border-[1.5px] border-white/95 p-4 sm:p-5 md:p-6 shadow-[0_24px_50px_-12px_rgba(7,36,16,0.48)] md:shadow-[0_24px_54px_-15px_rgba(8,47,73,0.34)] select-text">
              {/* Card Header */}
              <div className="flex items-center justify-between gap-3 mb-4">
                <div className="min-w-0">
                  <p className="text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider text-[#2E7D32] md:text-[#0284C7] truncate">
                    {displaySchool}
                  </p>
                  <h1 className="text-lg sm:text-xl md:text-2xl font-black font-display text-[#0F2942] leading-tight">
                    Masuk ke Jurnal 👋
                  </h1>
                </div>
                <div className="w-10 h-10 md:w-11 md:h-11 rounded-2xl bg-gradient-to-br from-[#5BB22C] via-[#2E8540] to-[#0EA5E9] text-white flex items-center justify-center shadow-lg shadow-[#2E8540]/30 shrink-0">
                  <Sparkles className="w-5 h-5" />
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3">
                <div>
                  <label
                    htmlFor="login-username"
                    className="block text-[11px] sm:text-xs font-extrabold text-[#1E3A2B] md:text-[#1E3A5F] mb-1"
                  >
                    NISN / Username
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#5A7A68] md:text-[#4B769B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="login-username"
                      type="text"
                      autoComplete="username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Contoh: 1001, guru4a, atau admin"
                      className="w-full pl-10 pr-4 py-2.5 sm:py-3 rounded-2xl bg-[#F2F8F4] md:bg-[#F0F8FF] border border-[#CDE0D0] md:border-[#C3E0F5] text-sm font-bold text-[#0F2942] placeholder:text-[#7E9686] md:placeholder:text-[#7B9AB5] placeholder:font-medium focus:outline-none focus:bg-white focus:border-[#2E8540] md:focus:border-[#0284C7] focus:ring-4 focus:ring-[#2E8540]/15 md:focus:ring-[#0284C7]/15 transition-all duration-200"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="login-password"
                    className="block text-[11px] sm:text-xs font-extrabold text-[#1E3A2B] md:text-[#1E3A5F] mb-1"
                  >
                    PIN / Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#5A7A68] md:text-[#4B769B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="login-password"
                      type={showPass ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Masukkan PIN atau Password"
                      className="w-full pl-10 pr-11 py-2.5 sm:py-3 rounded-2xl bg-[#F2F8F4] md:bg-[#F0F8FF] border border-[#CDE0D0] md:border-[#C3E0F5] text-sm font-bold text-[#0F2942] placeholder:text-[#7E9686] md:placeholder:text-[#7B9AB5] placeholder:font-medium focus:outline-none focus:bg-white focus:border-[#2E8540] md:focus:border-[#0284C7] focus:ring-4 focus:ring-[#2E8540]/15 md:focus:ring-[#0284C7]/15 transition-all duration-200"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((v) => !v)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-xl text-[#5A7A68] md:text-[#0284C7] hover:bg-black/5 cursor-pointer transition-colors duration-150"
                      aria-label={showPass ? 'Sembunyikan password' : 'Lihat password'}
                    >
                      {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {visibleError && (
                  <div
                    role="alert"
                    className="login-error-reveal p-3 rounded-2xl bg-[#FEF2F2] border border-[#FECACA] text-xs font-bold text-[#B91C1C]"
                  >
                    {visibleError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="login-cta-shiny w-full py-3 sm:py-3.5 px-6 rounded-2xl bg-gradient-to-r from-[#5BB22C] via-[#2E8540] to-[#0EA5E9] hover:brightness-105 text-white font-black text-sm tracking-wide shadow-[0_12px_26px_-8px_rgba(46,133,64,0.5)] flex items-center justify-center gap-2 transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.985] disabled:opacity-60 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Memeriksa Akun...
                    </>
                  ) : (
                    <>
                      Masuk ke Jurnal <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>

              <div className="mt-3 flex items-center justify-center gap-1.5 text-[11px] font-semibold text-[#516A5A] md:text-[#4F6D8A]">
                <CalendarCheck2 className="w-3.5 h-3.5 text-[#2E8540] md:text-[#0284C7] shrink-0" />
                <span>
                  Batas isi susulan maksimal <strong>{cfg.MAX_BACKDATE_DAYS} hari</strong> yang lalu.
                </span>
              </div>

              {!cfg.IS_CONNECTED && (
                <div className="mt-4 pt-3.5 border-t border-[#DCEAE0] md:border-[#DCEBF7]">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#5A7A68] md:text-[#4F6D8A] mb-2">
                    Akun Uji Coba Cepat (Mode Preview)
                  </p>
                  <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
                    {DEMO_ACCOUNTS.map((acc) => (
                      <button
                        key={acc.username}
                        type="button"
                        onClick={() => fillDemo(acc)}
                        className={`px-2.5 py-2 rounded-2xl border text-left transition-colors duration-150 cursor-pointer ${acc.color}`}
                      >
                        <p className="text-[11px] font-extrabold leading-tight truncate">{acc.role}</p>
                        <p className="text-[10px] opacity-80 font-mono mt-0.5 truncate">
                          {acc.username} / {acc.pin}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
