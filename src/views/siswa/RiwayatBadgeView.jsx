import React, { useState } from 'react';
import {
  Trophy,
  Lock,
  CheckCircle2,
  Camera,
  HeartHandshake,
  Star,
  MessageCircleHeart,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import {
  HABITS,
  STICKERS,
  computeEarnedBadges,
  computeStreak,
  formatBulanID,
  formatTanggalID,
  getCurrentMonthISO,
  getDaysInMonth,
} from '../../constants/habits';
import Modal from '../../components/Modal';

function shiftMonthISO(monthISO, delta) {
  const [y, m] = monthISO.split('-').map(Number);
  const dt = new Date(y, m - 1 + delta, 1);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
}

export default function RiwayatBadgeView({ journals = [], apresiasi = [] }) {
  const [monthISO, setMonthISO] = useState(getCurrentMonthISO());
  const [selectedJournal, setSelectedJournal] = useState(null);

  const journalStars = journals.reduce((sum, j) => sum + Number(j.poin_harian || 0), 0);
  const bonusStars = apresiasi.reduce((sum, a) => sum + Number(a.bonus_poin || 0), 0);
  const totalStars = journalStars + bonusStars;
  const streak = computeStreak(journals);
  const badges = computeEarnedBadges({ journals, totalStars, streak });

  const days = getDaysInMonth(monthISO);
  const journalMap = new Map(journals.map((j) => [j.tanggal, j]));
  const monthJournals = journals
    .filter((j) => j.tanggal?.startsWith(monthISO))
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal));

  const monthStars =
    monthJournals.reduce((s, j) => s + Number(j.poin_harian || 0), 0) +
    apresiasi
      .filter((a) => a.tanggal?.startsWith(monthISO))
      .reduce((s, a) => s + Number(a.bonus_poin || 0), 0);

  const parentCheckedMonth = monthJournals.filter((j) => Boolean(j.checked_by_parent)).length;
  const parentPct = monthJournals.length > 0 ? Math.round((parentCheckedMonth / monthJournals.length) * 100) : 0;

  // Data Donut Chart per kebiasaan pada bulan dipilih (Phone #4)
  const rawHabitCounts = HABITS.map((h) => ({
    name: h.shortLabel,
    value: monthJournals.filter((j) => j.detail?.[h.key]?.done).length,
    color: h.chartColor,
  }));
  const totalActions = rawHabitCounts.reduce((a, b) => a + b.value, 0);
  const donutData =
    totalActions > 0
      ? rawHabitCounts.filter((d) => d.value > 0)
      : [{ name: 'Belum Ada', value: 1, color: '#E5EDE0' }];

  return (
    <div className="space-y-6 animate-pop-in">
      {/* Header + Month Stepper (Phone #4) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-[#1E2E18] font-display">
            Capaian, Riwayat &amp; Lencana
          </h1>
          <p className="text-xs sm:text-sm text-[#5D7054] mt-0.5">
            Pantau rasio 7 kebiasaan, status cek Orang Tua, dan koleksi lencanamu.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 bg-white/95 border border-[#D4E3C7] rounded-full px-2 py-1.5 shadow-xs">
          <button
            type="button"
            onClick={() => setMonthISO(shiftMonthISO(monthISO, -1))}
            className="w-8 h-8 rounded-full hover:bg-[#EDF4E7] flex items-center justify-center text-[#3D5533] cursor-pointer"
            aria-label="Bulan sebelumnya"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-xs font-extrabold text-[#1E2E18] min-w-[116px] text-center">
            {formatBulanID(monthISO)}
          </span>
          <button
            type="button"
            onClick={() => setMonthISO(shiftMonthISO(monthISO, 1))}
            className="w-8 h-8 rounded-full hover:bg-[#EDF4E7] flex items-center justify-center text-[#3D5533] cursor-pointer"
            aria-label="Bulan berikutnya"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Donut Chart & Dicek Orang Tua Card (Phone #4 layout) */}
      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white/95 rounded-[2rem] p-5 sm:p-6 border border-[#D6E4C9] shadow-card">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="relative w-48 h-48 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={donutData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={56}
                    outerRadius={80}
                    paddingAngle={totalActions > 0 ? 3 : 0}
                    strokeWidth={0}
                  >
                    {donutData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  {totalActions > 0 && (
                    <Tooltip
                      formatter={(val, name) => [`${val} hari`, name]}
                      contentStyle={{ borderRadius: '14px', border: '1px solid #D4E3C7', fontSize: '12px', fontWeight: 700 }}
                    />
                  )}
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-3xl font-black text-[#1E2E18] font-display leading-none">
                  {monthStars}
                </span>
                <span className="text-xs font-bold text-[#617458] mt-1">Bintang ⭐</span>
              </div>
            </div>

            <div className="flex-1 w-full space-y-2 text-xs">
              <p className="font-black text-sm text-[#1E2E18] font-display mb-2">
                Rasio 7 Kebiasaan ({formatBulanID(monthISO)})
              </p>
              {rawHabitCounts.map((item) => {
                const pct = totalActions > 0 ? Math.round((item.value / totalActions) * 100) : 0;
                return (
                  <div key={item.name} className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 font-bold text-[#2F4326]">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                      {item.name}
                    </span>
                    <span className="font-bold text-[#5C6F53]">
                      {item.value} hr / {pct}%
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Dicek Orang Tua card (like Water Intake in Phone #4) */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="bg-gradient-to-br from-[#EFF8FB] to-[#FFFFFF] rounded-[2rem] p-5 border border-[#C6E4F0] shadow-card flex-1 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[#D6EEF7] text-[#1E6C89] flex items-center justify-center shrink-0">
                  <HeartHandshake className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-black text-[#1E2E18] font-display">Dicek Orang Tua</p>
                  <p className="text-xs font-bold text-[#4D6D7A]">
                    {parentCheckedMonth} / {monthJournals.length} hari terparaf
                  </p>
                </div>
              </div>
              <span className="text-lg font-black text-[#4E8F25] font-display">{parentPct}%</span>
            </div>
            <div className="mt-4 h-3 w-full rounded-full bg-[#DCEBF0] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#559C2A] transition-all duration-500"
                style={{ width: `${parentPct}%` }}
              />
            </div>
            <p className="text-[11px] text-[#5C7680] mt-2">
              Ajak Ayah/Bunda mencentang menu <strong>Sudah Dicek Orang Tua</strong> saat mengisi jurnal harian.
            </p>
          </div>

          <div className="bg-white/95 rounded-[2rem] p-5 border border-[#D6E4C9] shadow-card flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-[#5E7154]">Total Bintang Sepanjang Waktu</p>
              <p className="text-2xl font-black text-[#1E2E18] font-display">{totalStars} ⭐</p>
            </div>
            <div className="px-3.5 py-2 rounded-2xl bg-[#FFF6DC] border border-[#F0DC9E] text-xs font-black text-[#7E5700]">
              Streak {streak} Hari 🔥
            </div>
          </div>
        </div>
      </div>

      {/* Koleksi Lencana */}
      <div className="bg-white/95 rounded-[2rem] p-5 sm:p-6 border border-[#D6E4C9] shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="text-lg font-black text-[#1E2E18] font-display flex items-center gap-2">
            <Trophy className="w-5 h-5 text-[#D9A218]" /> Koleksi Lencana Hebat
          </h2>
          <span className="px-3 py-1 rounded-full bg-[#E8F2DF] text-[#356818] text-xs font-extrabold">
            {badges.filter((b) => b.unlocked).length} / {badges.length} Terbuka
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {badges.map((b) => (
            <div
              key={b.kode}
              className={`rounded-3xl p-4 border transition-all ${
                b.unlocked
                  ? 'bg-gradient-to-br from-[#FBFDF7] to-[#FFFDF5] border-[#CFE1BF] shadow-xs'
                  : 'bg-[#F5F7F3] border-[#E3EAD9] opacity-65'
              }`}
            >
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl mb-2.5 shadow-sm ${
                  b.unlocked ? `bg-gradient-to-br ${b.color} text-white` : 'bg-[#E3E8DE] text-[#8E9B87] grayscale'
                }`}
              >
                {b.unlocked ? b.emoji : <Lock className="w-5 h-5" />}
              </div>
              <h3 className="text-sm font-black text-[#1E2E18] font-display leading-tight">{b.nama}</h3>
              <p className="text-[11px] text-[#5F7255] mt-1 leading-snug">{b.deskripsi}</p>
              {b.unlocked && (
                <span className="inline-flex items-center gap-1 mt-2 text-[10px] font-extrabold text-[#4E8F25]">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Diraih!
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Kalender Keterisian Bulanan */}
      <div className="bg-white/95 rounded-[2rem] p-5 sm:p-6 border border-[#D6E4C9] shadow-card">
        <div className="mb-4">
          <h2 className="text-lg font-black text-[#1E2E18] font-display">
            Kalender Jurnal {formatBulanID(monthISO)}
          </h2>
          <p className="text-xs text-[#5E7254]">Ketuk tanggal yang berwarna untuk melihat detail jurnal &amp; foto belajar.</p>
        </div>

        <div className="grid grid-cols-7 gap-2">
          {Array.from({ length: days }, (_, idx) => {
            const d = idx + 1;
            const dateISO = `${monthISO}-${String(d).padStart(2, '0')}`;
            const j = journalMap.get(dateISO);
            const count = Number(j?.jml_selesai || 0);
            const cls =
              count === 7
                ? 'bg-[#4E8F25] text-white border-[#3F781C]'
                : count >= 4
                  ? 'bg-[#A6D388] text-[#1E3B10] border-[#8CC16B]'
                  : count >= 1
                    ? 'bg-[#F8DF8B] text-[#5E4400] border-[#EAD074]'
                    : 'bg-[#F5F8F2] text-[#98A690] border-[#E3ECDA]';
            return (
              <button
                key={dateISO}
                type="button"
                disabled={!j}
                onClick={() => j && setSelectedJournal(j)}
                className={`aspect-square rounded-2xl border flex flex-col items-center justify-center p-1 transition-all ${cls} ${
                  j ? 'cursor-pointer hover:scale-105 shadow-xs' : 'cursor-default'
                }`}
              >
                <span className="text-xs sm:text-sm font-black leading-none">{d}</span>
                {j && <span className="text-[9px] font-extrabold mt-0.5">{count}/7</span>}
                {j?.checked_by_parent && (
                  <HeartHandshake className="w-3 h-3 mt-0.5 opacity-85 hidden sm:block" />
                )}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-3 mt-4 text-[11px] font-bold text-[#52654A]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded bg-[#4E8F25] inline-block" /> Lengkap (7/7)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded bg-[#A6D388] inline-block" /> Bagus (4–6/7)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded bg-[#F8DF8B] inline-block" /> Mulai (1–3/7)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <HeartHandshake className="w-3.5 h-3.5 text-[#4E8F25]" /> Dicek Orang Tua
          </span>
        </div>
      </div>

      {/* Catatan Guru */}
      <div className="bg-white/95 rounded-[2rem] p-5 sm:p-6 border border-[#D6E4C9] shadow-card">
        <h2 className="text-lg font-black text-[#1E2E18] font-display flex items-center gap-2 mb-3">
          <MessageCircleHeart className="w-5 h-5 text-[#D86B61]" /> Pesan &amp; Apresiasi Guru
        </h2>
        {apresiasi.length === 0 ? (
          <p className="text-sm text-[#7D8C75] py-4 text-center">Belum ada catatan apresiasi dari guru.</p>
        ) : (
          <div className="space-y-3">
            {apresiasi.map((a) => {
              const st = STICKERS.find((s) => s.id === a.stiker) || STICKERS[0];
              return (
                <div key={a.apresiasi_id} className="p-4 rounded-2xl bg-[#FFF9E6] border border-[#F0DC9E] flex items-start gap-3">
                  <span className="text-2xl shrink-0">{st.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-extrabold text-[#1E2E18]">{a.guru_nama || 'Wali Kelas'}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${st.color}`}>{st.label}</span>
                      {Number(a.bonus_poin) > 0 && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F4C542] text-[#3F2A00]">
                          +{a.bonus_poin} ⭐
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-[#35402E] mt-1">"{a.catatan}"</p>
                    <p className="text-[11px] text-[#6F6B50] mt-1">{formatTanggalID(a.tanggal)}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Daftar Riwayat Bulan Ini */}
      <div className="bg-white/95 rounded-[2rem] p-5 sm:p-6 border border-[#D6E4C9] shadow-card">
        <h2 className="text-lg font-black text-[#1E2E18] font-display mb-3">
          Riwayat Harian ({monthJournals.length} hari)
        </h2>
        {monthJournals.length === 0 ? (
          <p className="text-sm text-[#7D8C75] text-center py-4">Belum ada jurnal pada bulan ini.</p>
        ) : (
          <div className="space-y-2.5">
            {monthJournals.map((j) => (
              <button
                key={j.jurnal_id}
                type="button"
                onClick={() => setSelectedJournal(j)}
                className="w-full text-left p-3.5 rounded-2xl bg-[#F7FAF4] hover:bg-[#ECF5E4] border border-[#DCE8D1] flex items-center justify-between gap-3 transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-sm font-extrabold text-[#1E2E18]">{formatTanggalID(j.tanggal, true)}</p>
                  <div className="flex flex-wrap items-center gap-2 mt-1">
                    <span className="text-[11px] font-bold text-[#5A6D51]">{j.jml_selesai}/7 Kebiasaan</span>
                    {j.foto_belajar_url && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#1A627C] bg-[#DDF0F9] px-2 py-0.5 rounded-full">
                        <Camera className="w-3 h-3" /> Foto Belajar
                      </span>
                    )}
                    {j.checked_by_parent ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#356818] bg-[#E3F2DA] px-2 py-0.5 rounded-full">
                        <HeartHandshake className="w-3 h-3" /> Dicek Ortu
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold text-[#8B9884]">Belum dicek Ortu</span>
                    )}
                  </div>
                </div>
                <span className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#FFF3D1] text-[#7D5700] text-xs font-black">
                  <Star className="w-3.5 h-3.5 fill-[#F4C542] text-[#C8960F]" /> {j.poin_harian}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Modal Detail Jurnal */}
      <Modal
        open={Boolean(selectedJournal)}
        onClose={() => setSelectedJournal(null)}
        title={selectedJournal ? formatTanggalID(selectedJournal.tanggal, true) : ''}
        subtitle={selectedJournal ? `${selectedJournal.jml_selesai}/7 kebiasaan • ${selectedJournal.poin_harian} bintang` : ''}
      >
        {selectedJournal && (
          <div className="space-y-3">
            {HABITS.map((h) => {
              const item = selectedJournal.detail?.[h.key];
              const done = Boolean(item?.done);
              const detailText = [item?.jam, item?.kegiatan, item?.jenis, item?.durasi ? `${item.durasi} mnt` : '', item?.menu, item?.materi]
                .filter(Boolean)
                .join(' • ');
              return (
                <div
                  key={h.key}
                  className={`p-3 rounded-2xl border flex items-start gap-3 ${
                    done ? `${h.bgClass} ${h.borderClass}` : 'bg-[#F6F8F3] border-[#E1E8DB] opacity-60'
                  }`}
                >
                  <CheckCircle2 className={`w-5 h-5 shrink-0 mt-0.5 ${done ? 'text-[#4E8F25]' : 'text-[#BAC5B4]'}`} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-extrabold text-[#1E2E18]">{h.label}</p>
                    <p className="text-xs text-[#54664B] mt-0.5">{done ? detailText || 'Selesai dilaksanakan' : 'Belum diisi'}</p>
                  </div>
                </div>
              );
            })}

            {selectedJournal.foto_belajar_url && (
              <div className="p-3 rounded-2xl bg-[#EEF8FC] border border-[#B9E0F0]">
                <p className="text-xs font-extrabold text-[#1A627C] mb-2 flex items-center gap-1.5">
                  <Camera className="w-4 h-4" /> Bukti Foto Gemar Belajar
                </p>
                <img
                  src={selectedJournal.foto_belajar_url}
                  alt="Bukti belajar"
                  className="w-full max-h-72 object-contain rounded-xl bg-white border border-[#C6E4F0]"
                />
              </div>
            )}

            <div className={`p-3 rounded-2xl border ${selectedJournal.checked_by_parent ? 'bg-[#EDF7E7] border-[#9DCB80]' : 'bg-[#F6F8F3] border-[#E1E8DB]'}`}>
              <p className="text-xs font-extrabold text-[#1E2E18] flex items-center gap-1.5">
                <HeartHandshake className="w-4 h-4 text-[#4E8F25]" />
                {selectedJournal.checked_by_parent ? 'Sudah Dicek Orang Tua ✓' : 'Belum Dicek Orang Tua'}
              </p>
              {selectedJournal.parent_note && (
                <p className="text-xs text-[#4C6242] mt-1">"{selectedJournal.parent_note}"</p>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
