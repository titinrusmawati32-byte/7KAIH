import React, { useState } from 'react';
import { Leaf, ShieldCheck, ArrowRight, Eye, EyeOff, Loader2, Star } from 'lucide-react';
import { getAppConfig } from '../services/config';

const DEMO_ACCOUNTS = [
  { role: 'Siswa (4A)', username: '1001', pin: '1234', color: 'bg-[#ECF5E4] border-[#CDE2BE] text-[#2F5E18] hover:bg-[#DFEFD2]' },
  { role: 'Siswa (1A)', username: '2001', pin: '1234', color: 'bg-[#FFF6DC] border-[#F0DCA0] text-[#7A5600] hover:bg-[#FCEEC5]' },
  { role: 'Guru (4A)', username: 'guru4a', pin: 'guru123', color: 'bg-[#E6F4FA] border-[#BFE0EE] text-[#1D5E78] hover:bg-[#D4ECF6]' },
  { role: 'Admin / Kepsek', username: 'admin', pin: 'admin2026', color: 'bg-[#F2ECFA] border-[#D8C9EE] text-[#553A84] hover:bg-[#E7DDF6]' },
];

export default function LoginView({ schoolName, onLogin, externalError = '' }) {
  const cfg = getAppConfig();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const visibleError = error || externalError;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!username.trim() || !password.trim()) {
      setError('Silakan masukkan Username/NISN dan PIN/Password.');
      return;
    }
    setLoading(true);
    try {
      await onLogin(username.trim(), password.trim());
    } catch (err) {
      setError(err.message || 'Gagal masuk. Periksa kembali akun Anda.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (acc) => {
    setUsername(acc.username);
    setPassword(acc.pin);
    setError('');
  };

  return (
    <div className="min-h-screen botanical-canvas flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-5xl grid lg:grid-cols-12 rounded-[2.25rem] overflow-hidden shadow-2xl bg-white/90 border border-[#D7E5C9]">
        {/* Left Botanical Hero Panel (matching Phone #1 of the approved mockup) */}
        <div className="lg:col-span-6 bg-gradient-to-br from-[#F2F7EB] via-[#E5F0D8] to-[#F7F2E7] text-[#1E2E18] p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -top-14 -right-12 w-56 h-56 rounded-full bg-[#CFE5B7]/60 blur-2xl pointer-events-none" />
          <div className="absolute -bottom-16 -left-12 w-56 h-56 rounded-full bg-[#F5DFC0]/60 blur-2xl pointer-events-none" />

          <div className="relative z-10">
            <div className="flex items-center justify-between gap-2 mb-7">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#70BC3E] to-[#44851D] text-white flex items-center justify-center shadow-lg shadow-[#4E8F25]/25">
                <Leaf className="w-6 h-6" />
              </div>
              <span className="px-3.5 py-1.5 rounded-full bg-white/85 border border-[#D2E2C3] text-xs font-extrabold text-[#3E771C] shadow-sm truncate max-w-[210px]">
                {schoolName || cfg.DEFAULT_SCHOOL_NAME}
              </span>
            </div>

            <h1 className="text-4xl sm:text-[42px] font-black font-display leading-[1.06] tracking-tight text-[#1E2E18]">
              Tumbuh Baik<br />Jadi Hebat
            </h1>
            <p className="text-sm sm:text-base text-[#55694D] leading-relaxed mt-3 max-w-md font-medium">
              Catat 7 Kebiasaan Anak Indonesia Hebat setiap hari bersama Ayah, Bunda, dan Bapak/Ibu Guru. Kumpulkan bintang &amp; raih lencana!
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/85 border border-[#D7E5C9] text-xs font-bold text-[#2F4A23]">
                <Star className="w-3.5 h-3.5 text-[#D9A218] fill-[#F4C542]" /> +2 Bintang / Kebiasaan
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/85 border border-[#D7E5C9] text-xs font-bold text-[#2F4A23]">
                📷 Foto Gemar Belajar
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/85 border border-[#D7E5C9] text-xs font-bold text-[#2F4A23]">
                💖 Cek Orang Tua
              </span>
            </div>
          </div>

          {/* Medallion Illustration matching the circular bowl centerpiece in reference */}
          <div className="relative z-10 mt-8 flex items-center justify-between gap-4">
            <div className="w-40 h-40 sm:w-44 sm:h-44 rounded-full bg-white border-[6px] border-white shadow-xl flex flex-col items-center justify-center text-center p-4 relative overflow-hidden animate-float-slow shrink-0">
              <div className="absolute inset-0 bg-gradient-to-br from-[#EFF6E6] via-[#FFFBF0] to-[#EAF3E0]" />
              <div className="relative z-10">
                <div className="text-4xl mb-1">🌟</div>
                <p className="text-sm font-black font-display text-[#1E2E18] leading-tight">7 Kebiasaan</p>
                <p className="text-[11px] font-extrabold text-[#4E8F25] mt-0.5">Anak Indonesia</p>
                <div className="flex justify-center gap-1 mt-2 text-sm">
                  <span>☀️</span><span>🤲</span><span>🏃</span><span>📚</span>
                </div>
              </div>
            </div>

            <div className="flex-1 flex flex-col items-end justify-end text-right">
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/80 border border-[#D4E3C7] text-[11px] font-bold text-[#445C39]">
                <ShieldCheck className="w-4 h-4 text-[#4E8F25]" />
                <span>{cfg.IS_CONNECTED ? 'Terhubung Google Sheets' : 'Mode Preview'}</span>
              </div>
              <p className="text-[11px] text-[#66785E] mt-2 max-w-[180px] leading-snug">
                Batas isi susulan maksimal <strong>{cfg.MAX_BACKDATE_DAYS} hari</strong> yang lalu.
              </p>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-6 p-7 sm:p-10 bg-white flex flex-col justify-center">
          <div className="max-w-sm w-full mx-auto">
            <h2 className="text-2xl sm:text-3xl font-black text-[#1E2E18] font-display">
              Selamat Datang! 👋
            </h2>
            <p className="text-sm text-[#5F7255] mt-1 mb-6">
              Masuk dengan NISN / Username dan PIN / Password Anda.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-extrabold text-[#304626] mb-1.5">
                  NISN / Username
                </label>
                <input
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Contoh: 1001, guru4a, atau admin"
                  className="w-full px-4 py-3.5 rounded-2xl bg-[#F8FAF5] border border-[#D4E3C7] text-sm font-semibold text-[#1E2E18] placeholder:text-[#8A9A82] focus:outline-none focus:bg-white focus:border-[#559C2A] focus:ring-4 focus:ring-[#559C2A]/15 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold text-[#304626] mb-1.5">
                  PIN / Password
                </label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan PIN atau Password"
                    className="w-full pl-4 pr-11 py-3.5 rounded-2xl bg-[#F8FAF5] border border-[#D4E3C7] text-sm font-semibold text-[#1E2E18] placeholder:text-[#8A9A82] focus:outline-none focus:bg-white focus:border-[#559C2A] focus:ring-4 focus:ring-[#559C2A]/15 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-[#73856A] hover:text-[#2D4522] cursor-pointer"
                    aria-label="Lihat password"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {visibleError && (
                <div className="p-3 rounded-2xl bg-[#FDF0EE] border border-[#F0C7C0] text-xs font-bold text-[#A03B2E]">
                  {visibleError}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-6 rounded-full bg-[#4E8F25] hover:bg-[#3F781C] text-white font-extrabold text-sm shadow-lg shadow-[#4E8F25]/25 flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-60 cursor-pointer"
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

            {!cfg.IS_CONNECTED && (
              <div className="mt-6 pt-5 border-t border-[#E6EEE0]">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#7A8B71] mb-2.5">
                  Akun Uji Coba Cepat (Mode Preview)
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {DEMO_ACCOUNTS.map((acc) => (
                    <button
                      key={acc.username}
                      type="button"
                      onClick={() => fillDemo(acc)}
                      className={`px-3 py-2 rounded-2xl border text-left transition-colors cursor-pointer ${acc.color}`}
                    >
                      <p className="text-[11px] font-extrabold leading-tight">{acc.role}</p>
                      <p className="text-[10px] opacity-80 font-mono mt-0.5">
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
  );
}
