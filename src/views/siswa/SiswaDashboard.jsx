import React, { useState } from 'react';
import {
  Star,
  Flame,
  Trophy,
  Check,
  Plus,
  HeartHandshake,
  MessageCircleHeart,
  Search,
  BookOpenCheck,
  CalendarDays,
  FileText,
  Sparkles,
} from 'lucide-react';
import {
  HABITS,
  STICKERS,
  computeEarnedBadges,
  computeStreak,
  formatTanggalID,
  getAvatarMeta,
  getLocalTodayISO,
} from '../../constants/habits';
import { HabitIcon } from '../../components/HabitCard';

export default function SiswaDashboard({
  user,
  settings,
  journals = [],
  apresiasi = [],
  onGoToJurnal,
  onGoToBadges,
  onGoToRapor,
}) {
  const [filterChip, setFilterChip] = useState('all'); // all | done | pending | photo
  const [query, setQuery] = useState('');

  const today = getLocalTodayISO();
  const todayJournal = journals.find((j) => j.tanggal === today);
  const doneToday = Number(todayJournal?.jml_selesai || 0);
  const percentToday = Math.round((doneToday / 7) * 100);
  const starsPerHabit = Number(settings?.stars_per_habit ?? 2);
  const maxDailyStars = 7 * starsPerHabit;
  const starsToday = doneToday * starsPerHabit;

  const journalStars = journals.reduce((sum, j) => sum + Number(j.poin_harian || 0), 0);
  const bonusStars = apresiasi.reduce((sum, a) => sum + Number(a.bonus_poin || 0), 0);
  const totalStars = journalStars + bonusStars;
  const streak = computeStreak(journals);
  const badges = computeEarnedBadges({ journals, totalStars, streak });
  const unlockedCount = badges.filter((b) => b.unlocked).length;
  const parentCheckedCount = journals.filter((j) => j.checked_by_parent).length;

  const avatar = getAvatarMeta(user?.avatar);
  const firstName = (user?.nama_lengkap || 'Sahabat').split(' ')[0];
  const latestNote = apresiasi[0];
  const stickerMeta = STICKERS.find((s) => s.id === latestNote?.stiker) || STICKERS[0];

  const ringRadius = 34;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - percentToday / 100);

  const visibleHabits = HABITS.filter((h) => {
    const done = Boolean(todayJournal?.detail?.[h.key]?.done);
    if (filterChip === 'done' && !done) return false;
    if (filterChip === 'pending' && done) return false;
    if (filterChip === 'photo' && !h.allowsPhoto) return false;
    if (query.trim() && !h.label.toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="space-y-5 sm:space-y-6 animate-pop-in">
      {/* Greeting Header matching Phone #2 */}
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-bold text-[#5F7255]">{formatTanggalID(today, true)}</p>
          <h1 className="text-2xl sm:text-3xl font-black text-[#1E2E18] font-display leading-tight mt-0.5 truncate">
            Halo, {firstName}! 👋
          </h1>
          <p className="text-xs sm:text-sm text-[#5A6E50] mt-0.5">
            Ruang Kebiasaan • Kelas {user?.nama_kelas || '-'}
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => onGoToJurnal(today)}
            className="hidden sm:inline-flex items-center gap-1.5 px-5 py-3 rounded-full bg-[#4E8F25] hover:bg-[#3F781C] text-white text-xs font-extrabold shadow-lg shadow-[#4E8F25]/25 transition-all active:scale-95 cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.8]" />
            {doneToday > 0 ? 'Lanjutkan Jurnal' : 'Isi Jurnal Hari Ini'}
          </button>
          <div className={`w-13 h-13 sm:w-14 sm:h-14 rounded-full border-4 border-white shadow-md flex items-center justify-center text-2xl sm:text-3xl ${avatar.bg}`}>
            {avatar.emoji}
          </div>
        </div>
      </div>

      {/* Pill Search Bar */}
      <div className="bg-white/95 border border-[#D8E5CD] rounded-full px-4 py-2.5 flex items-center gap-2.5 shadow-xs">
        <Search className="w-4 h-4 text-[#74876B] shrink-0" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari salah satu dari 7 kebiasaan hari ini..."
          className="flex-1 bg-transparent text-xs sm:text-sm font-medium text-[#1E2E18] placeholder:text-[#86977D] focus:outline-none min-w-0"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            className="text-xs font-extrabold text-[#4E8F25] cursor-pointer"
          >
            Reset
          </button>
        )}
      </div>

      {/* Target Hari Ini Card with Horizontal Bar + Circular Progress Ring */}
      <div className="bg-white/95 rounded-[2rem] p-5 sm:p-6 border border-[#D6E4C9] shadow-card flex items-center justify-between gap-4 sm:gap-6">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-extrabold text-[#586D4E] flex items-center gap-1.5">
            <Flame className="w-4 h-4 text-[#E37A48] fill-[#F4A261]" />
            Target Hari Ini
          </p>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-3xl sm:text-4xl font-black text-[#1E2E18] font-display leading-none">
              {starsToday}
            </span>
            <span className="text-sm font-bold text-[#62755A]">/ {maxDailyStars} bintang</span>
          </div>
          <div className="mt-3.5 h-3 w-full max-w-md rounded-full bg-[#E6EFE0] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#6DB93D] to-[#46871E] transition-all duration-500"
              style={{ width: `${percentToday}%` }}
            />
          </div>
          <p className="text-xs font-bold text-[#4E8F25] mt-2">
            {doneToday === 7
              ? 'Luar biasa! 7/7 kebiasaan hari ini selesai 🎉'
              : `${doneToday} dari 7 kebiasaan selesai • +${starsPerHabit} ⭐ tiap kebiasaan`}
          </p>
        </div>

        {/* Circular SVG Ring */}
        <div className="relative w-22 h-22 sm:w-26 sm:h-26 shrink-0 flex items-center justify-center">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 88 88">
            <circle cx="44" cy="44" r={ringRadius} fill="none" stroke="#E5EEE0" strokeWidth="9" />
            <circle
              cx="44"
              cy="44"
              r={ringRadius}
              fill="none"
              stroke="#539A2A"
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray={ringCircumference}
              strokeDashoffset={ringOffset}
              style={{ transition: 'stroke-dashoffset 0.6s ease' }}
            />
          </svg>
          <span className="absolute text-base sm:text-lg font-black text-[#22351B] font-display">
            {percentToday}%
          </span>
        </div>
      </div>

      {/* 4 Compact Pastel Metric Cards (matching Nutrition Today) */}
      <div>
        <div className="flex items-center justify-between mb-2.5">
          <h2 className="text-sm sm:text-base font-black text-[#1E2E18] font-display">
            Ringkasan Hebat
          </h2>
          <button
            type="button"
            onClick={onGoToBadges}
            className="text-xs font-extrabold text-[#4E8F25] hover:underline cursor-pointer"
          >
            Lihat Semua
          </button>
        </div>
        <div className="grid grid-cols-4 gap-2.5 sm:gap-3.5">
          <div className="rounded-3xl bg-[#ECF5E4] border border-[#D4E6C5] p-3 sm:p-4 text-center shadow-xs">
            <div className="w-9 h-9 mx-auto rounded-2xl bg-white/80 flex items-center justify-center mb-1.5">
              <Star className="w-4 h-4 text-[#D49C16] fill-[#F4C542]" />
            </div>
            <p className="text-base sm:text-xl font-black text-[#1E2E18] font-display leading-tight">
              {totalStars}
            </p>
            <p className="text-[11px] font-bold text-[#4D6642] mt-0.5">Bintang</p>
          </div>

          <div className="rounded-3xl bg-[#FFF6DC] border border-[#F2E0A6] p-3 sm:p-4 text-center shadow-xs">
            <div className="w-9 h-9 mx-auto rounded-2xl bg-white/80 flex items-center justify-center mb-1.5">
              <Flame className="w-4 h-4 text-[#DC6A35] fill-[#F4A261]" />
            </div>
            <p className="text-base sm:text-xl font-black text-[#1E2E18] font-display leading-tight">
              {streak} hr
            </p>
            <p className="text-[11px] font-bold text-[#75602B] mt-0.5">Streak</p>
          </div>

          <button
            type="button"
            onClick={onGoToBadges}
            className="rounded-3xl bg-[#E6F4FA] border border-[#C6E4F0] p-3 sm:p-4 text-center shadow-xs hover:scale-[1.02] transition-transform cursor-pointer"
          >
            <div className="w-9 h-9 mx-auto rounded-2xl bg-white/80 flex items-center justify-center mb-1.5">
              <Trophy className="w-4 h-4 text-[#237B9A]" />
            </div>
            <p className="text-base sm:text-xl font-black text-[#1E2E18] font-display leading-tight">
              {unlockedCount}/{badges.length}
            </p>
            <p className="text-[11px] font-bold text-[#356375] mt-0.5">Lencana</p>
          </button>

          <div className="rounded-3xl bg-[#FCECE8] border border-[#F2D1C8] p-3 sm:p-4 text-center shadow-xs">
            <div className="w-9 h-9 mx-auto rounded-2xl bg-white/80 flex items-center justify-center mb-1.5">
              <HeartHandshake className="w-4 h-4 text-[#B55446]" />
            </div>
            <p className="text-base sm:text-xl font-black text-[#1E2E18] font-display leading-tight">
              {parentCheckedCount}x
            </p>
            <p className="text-[11px] font-bold text-[#7A4B42] mt-0.5">Cek Ortu</p>
          </div>
        </div>
      </div>

      {/* Akses Cepat */}
      <div>
        <h2 className="text-sm sm:text-base font-black text-[#1E2E18] font-display mb-2.5">
          Akses Cepat
        </h2>
        <div className="grid grid-cols-4 gap-2.5 sm:gap-3.5">
          <button
            type="button"
            onClick={() => onGoToJurnal(today)}
            className="bg-white/95 border border-[#D8E5CD] rounded-3xl p-3 sm:p-4 flex flex-col items-center gap-1.5 shadow-card hover:border-[#8BBF68] transition-all cursor-pointer"
          >
            <div className="w-10 h-10 rounded-2xl bg-[#E8F2DF] text-[#3F7B1D] flex items-center justify-center">
              <BookOpenCheck className="w-5 h-5" />
            </div>
            <span className="text-[11px] sm:text-xs font-extrabold text-[#263C1D]">Isi Jurnal</span>
          </button>

          <button
            type="button"
            onClick={onGoToBadges}
            className="bg-white/95 border border-[#D8E5CD] rounded-3xl p-3 sm:p-4 flex flex-col items-center gap-1.5 shadow-card hover:border-[#E8B93A] transition-all cursor-pointer"
          >
            <div className="w-10 h-10 rounded-2xl bg-[#FFF3D1] text-[#9A6B00] flex items-center justify-center">
              <CalendarDays className="w-5 h-5" />
            </div>
            <span className="text-[11px] sm:text-xs font-extrabold text-[#263C1D]">Kalender</span>
          </button>

          <button
            type="button"
            onClick={onGoToRapor}
            className="bg-white/95 border border-[#D8E5CD] rounded-3xl p-3 sm:p-4 flex flex-col items-center gap-1.5 shadow-card hover:border-[#56B4D3] transition-all cursor-pointer"
          >
            <div className="w-10 h-10 rounded-2xl bg-[#DDF0F9] text-[#1E6C89] flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
            <span className="text-[11px] sm:text-xs font-extrabold text-[#263C1D]">Rapor PDF</span>
          </button>

          <button
            type="button"
            onClick={onGoToBadges}
            className="bg-white/95 border border-[#D8E5CD] rounded-3xl p-3 sm:p-4 flex flex-col items-center gap-1.5 shadow-card hover:border-[#EA7A6E] transition-all cursor-pointer"
          >
            <div className="w-10 h-10 rounded-2xl bg-[#FCE1DA] text-[#A04133] flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <span className="text-[11px] sm:text-xs font-extrabold text-[#263C1D]">Lencana</span>
          </button>
        </div>
      </div>

      {/* Katalog 7 Kebiasaan Hari Ini (matching Phone #3 grid cards) */}
      <div className="bg-white/90 rounded-[2rem] p-5 border border-[#D6E4C9] shadow-card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base sm:text-lg font-black text-[#1E2E18] font-display">
            7 Kebiasaan Hari Ini
          </h2>
          <div className="flex gap-1.5 overflow-x-auto pb-0.5">
            {[
              { id: 'all', label: 'Semua' },
              { id: 'done', label: 'Selesai' },
              { id: 'pending', label: 'Belum' },
              { id: 'photo', label: 'Boleh Foto' },
            ].map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => setFilterChip(chip.id)}
                className={`px-3 py-1 rounded-full text-[11px] font-extrabold whitespace-nowrap transition-all cursor-pointer ${
                  filterChip === chip.id
                    ? 'tab-pill-active'
                    : 'bg-[#F1F5EC] border border-[#DCE8D1] text-[#4E6145] hover:bg-[#E5EFE0]'
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {visibleHabits.map((h) => {
            const done = Boolean(todayJournal?.detail?.[h.key]?.done);
            return (
              <button
                key={h.key}
                type="button"
                onClick={() => onGoToJurnal(today)}
                className={`text-left rounded-3xl p-3.5 border transition-all flex flex-col justify-between gap-3 cursor-pointer ${
                  done
                    ? `${h.bgClass} ${h.activeBorderClass} shadow-sm`
                    : 'bg-[#FBFCF9] border-[#E0EAD6] hover:border-[#BFD4AE]'
                }`}
              >
                <div className={`h-16 rounded-2xl ${h.tintBg} flex flex-col items-center justify-center relative`}>
                  <div className={`${h.tintText}`}>
                    <HabitIcon name={h.icon} className="w-7 h-7" />
                  </div>
                  {h.allowsPhoto && (
                    <span className="absolute bottom-1.5 text-[10px] font-extrabold text-[#1A627C] bg-white/85 px-2 py-0.5 rounded-full">
                      📷 Foto
                    </span>
                  )}
                </div>
                <div className="flex items-end justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-black text-[#1E2E18] font-display leading-tight truncate">
                      {h.shortLabel}
                    </p>
                    <p className="text-[11px] font-bold text-[#62755A] mt-0.5">
                      {done ? `+${starsPerHabit} ⭐` : 'Belum diisi'}
                    </p>
                  </div>
                  <span
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                      done
                        ? 'bg-[#559C2A] text-white'
                        : 'bg-[#EDF3E8] border border-[#CBDAC0] text-[#355227]'
                    }`}
                  >
                    {done ? <Check className="w-4 h-4 stroke-[3]" /> : <Plus className="w-4 h-4 stroke-[2.5]" />}
                  </span>
                </div>
              </button>
            );
          })}
          {visibleHabits.length === 0 && (
            <p className="col-span-full text-center text-xs text-[#6B7E62] py-6">
              Tidak ada kebiasaan yang cocok dengan filter ini.
            </p>
          )}
        </div>
      </div>

      {/* Pesan Apresiasi Guru Terbaru */}
      {latestNote && (
        <div className="bg-gradient-to-r from-[#FFF9E6] via-[#FFF6DC] to-[#F8F3E4] border border-[#F0DC9E] rounded-[2rem] p-5 shadow-card flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-white border border-[#F0DC9E] flex items-center justify-center text-2xl shrink-0 shadow-xs">
            {stickerMeta.emoji}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#7B5600]">
                <MessageCircleHeart className="w-4 h-4" /> Apresiasi {latestNote.guru_nama || 'Wali Kelas'}
              </span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${stickerMeta.color}`}>
                {stickerMeta.label}
              </span>
              {Number(latestNote.bonus_poin) > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#F4C542] text-[#3F2A00]">
                  +{latestNote.bonus_poin} ⭐ Bonus
                </span>
              )}
            </div>
            <p className="text-sm font-semibold text-[#2E3826] mt-1.5 leading-relaxed">
              "{latestNote.catatan}"
            </p>
            <p className="text-[11px] text-[#6D694D] mt-1">{formatTanggalID(latestNote.tanggal)}</p>
          </div>
        </div>
      )}
    </div>
  );
}
