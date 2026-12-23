import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { HABITS, formatBulanID, getCurrentMonthISO, getDaysInMonth } from '../../constants/habits';

export default function GuruRekapView({ user, students = [], journals = [], apresiasi = [] }) {
  const [monthISO, setMonthISO] = useState(getCurrentMonthISO());
  const days = getDaysInMonth(monthISO);
  const monthJournals = journals.filter((j) => j.tanggal?.startsWith(monthISO));

  const habitStats = HABITS.map((h) => {
    const total = monthJournals.filter((j) => j.detail?.[h.key]?.done).length;
    const max = Math.max(1, students.length * days);
    return {
      name: h.shortLabel,
      total,
      persen: Math.round((total / max) * 100),
      color: h.chartColor,
    };
  });
  const peakTotal = Math.max(0, ...habitStats.map((h) => h.total));
  const journalMap = new Map(monthJournals.map((j) => [`${j.user_id}|${j.tanggal}`, j]));

  return (
    <div className="space-y-6 animate-pop-in">
      <div className="bg-white/95 rounded-[2rem] p-5 sm:p-6 border border-[#D6E4C9] shadow-card flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#1E2E18] font-display">
            Rekap Bulanan Kelas {user?.nama_kelas || ''}
          </h1>
          <p className="text-xs sm:text-sm text-[#5D7054] mt-0.5">
            Matriks keterisian harian (0–7 kebiasaan) periode {formatBulanID(monthISO)}.
          </p>
        </div>
        <input
          type="month"
          value={monthISO}
          onChange={(e) => setMonthISO(e.target.value)}
          className="px-4 py-2.5 rounded-full border border-[#D4E3C7] bg-[#F8FAF5] text-xs font-bold text-[#2F4326]"
        />
      </div>

      {/* Grafik Batang Botanical Pill */}
      <div className="bg-white/95 rounded-[2rem] p-5 sm:p-6 border border-[#D6E4C9] shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h2 className="text-base font-black text-[#1E2E18] font-display">
            Total Pelaksanaan per Kebiasaan ({formatBulanID(monthISO)})
          </h2>
          <span className="px-3 py-1 rounded-full bg-[#4E9A2A] text-white text-xs font-extrabold">
            Tertinggi: {peakTotal}x
          </span>
        </div>
        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={habitStats} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
              <XAxis dataKey="name" tick={{ fontSize: 11, fontWeight: 700, fill: '#54684B' }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#7A8B71' }} axisLine={false} tickLine={false} />
              <Tooltip
                cursor={{ fill: '#F0F6EA' }}
                contentStyle={{ borderRadius: '14px', border: '1px solid #D4E3C7', fontSize: '12px', fontWeight: 700 }}
              />
              <Bar dataKey="total" name="Jumlah Terlaksana" radius={[12, 12, 6, 6]} barSize={32}>
                {habitStats.map((h) => (
                  <Cell key={h.name} fill={peakTotal > 0 && h.total === peakTotal ? '#4E9A2A' : '#A9D18E'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Matriks Harian */}
      <div className="bg-white/95 rounded-[2rem] p-5 sm:p-6 border border-[#D6E4C9] shadow-card">
        <h2 className="text-base font-black text-[#1E2E18] font-display mb-1">
          Matriks Keterisian Tanggal 1–{days}
        </h2>
        <p className="text-[11px] text-[#5D7054] mb-3">
          Angka = jumlah kebiasaan (0–7). Tanda <strong className="text-[#4E8F25]">✓</strong> = sudah dicek Orang Tua.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-[11px] border-collapse min-w-[760px]">
            <thead>
              <tr className="bg-[#EEF4E8] text-[#2F4426]">
                <th className="sticky left-0 z-10 bg-[#EEF4E8] border border-[#D6E4C9] px-3 py-2 text-left min-w-[160px]">
                  Nama Siswa
                </th>
                {Array.from({ length: days }, (_, i) => (
                  <th key={i + 1} className="border border-[#D6E4C9] px-1 py-2 text-center w-8">
                    {i + 1}
                  </th>
                ))}
                <th className="border border-[#D6E4C9] px-2 py-2 text-center">⭐</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s) => {
                const sStars =
                  monthJournals
                    .filter((j) => j.user_id === s.user_id)
                    .reduce((a, b) => a + Number(b.poin_harian || 0), 0) +
                  apresiasi
                    .filter((a) => a.siswa_id === s.user_id && a.tanggal?.startsWith(monthISO))
                    .reduce((a, b) => a + Number(b.bonus_poin || 0), 0);
                return (
                  <tr key={s.user_id} className="hover:bg-[#F7FAF4]">
                    <td className="sticky left-0 z-10 bg-white border border-[#DCE8D1] px-3 py-2 font-bold text-[#1E2E18] whitespace-nowrap">
                      {s.nama_lengkap}
                    </td>
                    {Array.from({ length: days }, (_, i) => {
                      const dateISO = `${monthISO}-${String(i + 1).padStart(2, '0')}`;
                      const j = journalMap.get(`${s.user_id}|${dateISO}`);
                      const val = j ? j.jml_selesai : 0;
                      const cls =
                        val === 7
                          ? 'bg-[#DDF0D4] text-[#285E14] font-black'
                          : val >= 4
                            ? 'bg-[#EAF4E2] text-[#3F6E25] font-bold'
                            : val >= 1
                              ? 'bg-[#FFF3D1] text-[#855A00] font-bold'
                              : 'text-[#B5C0AE]';
                      return (
                        <td key={dateISO} className={`border border-[#E3ECDA] px-0.5 py-1.5 text-center ${cls}`}>
                          {j ? `${val}${j.checked_by_parent ? '✓' : ''}` : '-'}
                        </td>
                      );
                    })}
                    <td className="border border-[#DCE8D1] px-2 py-1.5 text-center font-black text-[#8A6100] bg-[#FFF9E6]">
                      {sStars}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
