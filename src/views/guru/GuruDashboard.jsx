import React from 'react';
import { Users, CheckCircle2, HeartHandshake, AlertCircle, Star, ArrowRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { HABITS, formatTanggalID, getAvatarMeta, getLocalTodayISO } from '../../constants/habits';

export default function GuruDashboard({ user, students = [], journals = [], apresiasi = [], onGoPantau }) {
  const today = getLocalTodayISO();
  const todayJournals = journals.filter((j) => j.tanggal === today);
  const filledSet = new Set(todayJournals.filter((j) => Number(j.jml_selesai) > 0).map((j) => j.user_id));
  const fullCount = todayJournals.filter((j) => Number(j.jml_selesai) === 7).length;
  const parentCheckedToday = todayJournals.filter((j) => Boolean(j.checked_by_parent)).length;
  const missingStudents = students.filter((s) => !filledSet.has(s.user_id));

  const habitChartData = HABITS.map((h) => ({
    name: h.shortLabel,
    jumlah: todayJournals.filter((j) => j.detail?.[h.key]?.done).length,
  }));
  const peakValue = Math.max(0, ...habitChartData.map((d) => d.jumlah));

  const fillPct = students.length > 0 ? Math.round((filledSet.size / students.length) * 100) : 0;
  const ortuPct = todayJournals.length > 0 ? Math.round((parentCheckedToday / todayJournals.length) * 100) : 0;
  const ratioData = [
    { name: 'Sudah Mengisi', value: Math.max(filledSet.size, 0), color: '#53A336' },
    { name: 'Belum Mengisi', value: Math.max(missingStudents.length, 0), color: '#F2C14E' },
  ];

  return (
    <div className="space-y-6 animate-pop-in">
      {/* Soft Botanical Header */}
      <div className="rounded-[2rem] bg-gradient-to-br from-[#EAF3E0] via-[#F4F8EE] to-[#FBF2E4] border border-[#D4E3C7] p-6 sm:p-8 shadow-card flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold text-[#4E8F25]">{formatTanggalID(today, true)}</p>
          <h1 className="text-2xl sm:text-3xl font-black text-[#1E2E18] font-display mt-1">
            Dashboard Wali Kelas {user?.nama_kelas || ''}
          </h1>
          <p className="text-sm text-[#586B50] mt-1">
            Selamat bertugas, <strong>{user?.nama_lengkap}</strong>! Pantau progres harian &amp; kirim apresiasi.
          </p>
        </div>
        <button
          onClick={onGoPantau}
          className="px-5 py-3 rounded-full bg-[#4E8F25] hover:bg-[#3F781C] text-white text-xs font-extrabold shadow-lg shadow-[#4E8F25]/25 inline-flex items-center gap-2 cursor-pointer"
        >
          Pantau &amp; Apresiasi <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white/95 rounded-3xl p-4 sm:p-5 border border-[#D6E4C9] shadow-card">
          <div className="w-10 h-10 rounded-2xl bg-[#E6F4FA] text-[#1E6C89] flex items-center justify-center mb-3">
            <Users className="w-5 h-5" />
          </div>
          <p className="text-xs font-bold text-[#5F7255]">Total Siswa</p>
          <p className="text-2xl sm:text-3xl font-black text-[#1E2E18] font-display">{students.length}</p>
        </div>

        <div className="bg-white/95 rounded-3xl p-4 sm:p-5 border border-[#D6E4C9] shadow-card">
          <div className="w-10 h-10 rounded-2xl bg-[#E8F2DF] text-[#4E8F25] flex items-center justify-center mb-3">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <p className="text-xs font-bold text-[#5F7255]">Mengisi Hari Ini</p>
          <p className="text-2xl sm:text-3xl font-black text-[#1E2E18] font-display">
            {filledSet.size}/{students.length}
          </p>
          <p className="text-[11px] text-[#4E8F25] font-bold mt-0.5">{fullCount} lengkap 7/7</p>
        </div>

        <div className="bg-white/95 rounded-3xl p-4 sm:p-5 border border-[#D6E4C9] shadow-card">
          <div className="w-10 h-10 rounded-2xl bg-[#FCECE8] text-[#B55446] flex items-center justify-center mb-3">
            <HeartHandshake className="w-5 h-5" />
          </div>
          <p className="text-xs font-bold text-[#5F7255]">Dicek Ortu Hari Ini</p>
          <p className="text-2xl sm:text-3xl font-black text-[#1E2E18] font-display">{parentCheckedToday}</p>
        </div>

        <div className="bg-white/95 rounded-3xl p-4 sm:p-5 border border-[#D6E4C9] shadow-card">
          <div className="w-10 h-10 rounded-2xl bg-[#FFF6DC] text-[#A8780A] flex items-center justify-center mb-3">
            <Star className="w-5 h-5 fill-[#F4C542]" />
          </div>
          <p className="text-xs font-bold text-[#5F7255]">Apresiasi Diberikan</p>
          <p className="text-2xl sm:text-3xl font-black text-[#1E2E18] font-display">{apresiasi.length}</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-5">
        {/* Vertical Botanical Pill Bar Chart (Phone #5 style) */}
        <div className="lg:col-span-7 space-y-5">
          <div className="bg-white/95 rounded-[2rem] p-5 sm:p-6 border border-[#D6E4C9] shadow-card">
            <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
              <div>
                <p className="text-xs font-bold text-[#5F7255]">Statistik 7 Kebiasaan Hari Ini</p>
                <p className="text-2xl font-black text-[#1E2E18] font-display mt-0.5">
                  {todayJournals.reduce((s, j) => s + Number(j.jml_selesai || 0), 0)}{' '}
                  <span className="text-xs font-bold text-[#66785E]">kebiasaan tercatat</span>
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#4E9A2A] text-white text-xs font-extrabold">
                Puncak: {peakValue} siswa
              </span>
            </div>

            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={habitChartData} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
                  <XAxis dataKey="name" tick={{ fontSize: 11, fontWeight: 700, fill: '#54684B' }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} domain={[0, Math.max(students.length, 4)]} tick={{ fontSize: 11, fill: '#7A8B71' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    cursor={{ fill: '#F0F6EA' }}
                    contentStyle={{ borderRadius: '14px', border: '1px solid #D4E3C7', fontSize: '12px', fontWeight: 700 }}
                  />
                  <Bar dataKey="jumlah" name="Siswa Selesai" radius={[12, 12, 6, 6]} barSize={28}>
                    {habitChartData.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={peakValue > 0 && entry.jumlah === peakValue ? '#4E9A2A' : '#A9D18E'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Ratio Mini Donut Card (Phone #5 bottom card) */}
          <div className="bg-white/95 rounded-[2rem] p-5 border border-[#D6E4C9] shadow-card flex items-center gap-5">
            <div className="w-24 h-24 shrink-0 relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={ratioData} dataKey="value" innerRadius={28} outerRadius={42} strokeWidth={0}>
                    {ratioData.map((d) => (
                      <Cell key={d.name} fill={d.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <span className="absolute inset-0 flex items-center justify-center text-xs font-black text-[#1E2E18]">
                {fillPct}%
              </span>
            </div>
            <div className="flex-1 text-xs space-y-1.5">
              <p className="text-sm font-black text-[#1E2E18] font-display">Rasio Keterisian Kelas</p>
              <div className="flex justify-between">
                <span className="text-[#5C6F53] flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#53A336]" />Siswa Mengisi</span>
                <strong className="text-[#1E2E18]">{fillPct}%</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5C6F53] flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#F2C14E]" />Belum Mengisi</span>
                <strong className="text-[#1E2E18]">{100 - fillPct}%</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5C6F53] flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#56B4D3]" />Dicek Ortu (dr pengisi)</span>
                <strong className="text-[#1E2E18]">{ortuPct}%</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Siswa Belum Mengisi Hari Ini */}
        <div className="lg:col-span-5 bg-white/95 rounded-[2rem] p-5 sm:p-6 border border-[#D6E4C9] shadow-card flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="text-lg font-black text-[#1E2E18] font-display flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-[#D86B61]" /> Belum Mengisi
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-[#FCEAE6] text-[#A23E31]">
              {missingStudents.length}
            </span>
          </div>

          {missingStudents.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-8 bg-[#EDF7E7] rounded-3xl border border-[#C8E2B9]">
              <p className="text-3xl mb-2">🌿</p>
              <p className="text-sm font-black text-[#2B5F18]">Semua Siswa Sudah Mengisi!</p>
              <p className="text-xs text-[#4F773D] mt-0.5">Keren sekali kelas {user?.nama_kelas}!</p>
            </div>
          ) : (
            <div className="space-y-2.5 flex-1">
              {missingStudents.map((s) => {
                const av = getAvatarMeta(s.avatar);
                return (
                  <div key={s.user_id} className="p-3 rounded-2xl bg-[#F8FAF5] border border-[#DFE9D6] flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full border-2 border-white shadow-xs flex items-center justify-center text-lg shrink-0 ${av.bg}`}>
                      {av.emoji}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-extrabold text-[#1E2E18] truncate">{s.nama_lengkap}</p>
                      <p className="text-[11px] text-[#617458]">NISN: {s.username}</p>
                    </div>
                    <span className="text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-[#FCEAE6] text-[#A23E31]">
                      Belum
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          <button
            onClick={onGoPantau}
            className="mt-4 w-full py-3 rounded-full bg-[#4E8F25] hover:bg-[#3F781C] text-white text-xs font-extrabold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            Lihat Semua Siswa <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
