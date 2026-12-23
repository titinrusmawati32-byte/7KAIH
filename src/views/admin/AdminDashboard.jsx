import React from 'react';
import { School, Users, GraduationCap, HeartHandshake, Star, CheckCircle2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { HABITS, formatTanggalID, getCurrentMonthISO, getDaysInMonth, getLocalTodayISO } from '../../constants/habits';

export default function AdminDashboard({ settings, kelas = [], users = [], journals = [] }) {
  const today = getLocalTodayISO();
  const monthISO = getCurrentMonthISO();
  const daysElapsed = Math.max(1, Math.min(Number(today.slice(8, 10)), getDaysInMonth(monthISO)));

  const students = users.filter((u) => u.role === 'siswa' && u.status_aktif !== false);
  const teachers = users.filter((u) => u.role === 'guru' && u.status_aktif !== false);
  const monthJournals = journals.filter((j) => j.tanggal?.startsWith(monthISO));
  const todayJournals = journals.filter((j) => j.tanggal === today);
  const parentCheckedMonth = monthJournals.filter((j) => Boolean(j.checked_by_parent)).length;

  const classChartData = kelas.map((k) => {
    const kStudents = students.filter((s) => s.kelas_id === k.kelas_id);
    const kJournals = monthJournals.filter((j) => j.kelas_id === k.kelas_id);
    const totalDone = kJournals.reduce((a, b) => a + Number(b.jml_selesai || 0), 0);
    const max = Math.max(1, kStudents.length * daysElapsed * 7);
    return {
      name: `Kelas ${k.nama_kelas}`,
      persen: kStudents.length > 0 ? Math.min(100, Math.round((totalDone / max) * 100)) : 0,
    };
  });
  const peakClassPct = Math.max(0, ...classChartData.map((c) => c.persen));

  const habitChartData = HABITS.map((h) => ({
    name: h.shortLabel,
    jumlah: monthJournals.filter((j) => j.detail?.[h.key]?.done).length,
    color: h.chartColor,
  }));

  return (
    <div className="space-y-6 animate-pop-in">
      <div className="rounded-[2rem] bg-gradient-to-br from-[#E7F1DC] via-[#F3F8ED] to-[#FBF2E4] border border-[#D4E3C7] p-6 sm:p-8 shadow-card">
        <p className="text-xs font-extrabold text-[#4E8F25]">
          {formatTanggalID(today, true)} • TA {settings?.tahun_ajaran || '-'} ({settings?.semester || '-'})
        </p>
        <h1 className="text-2xl sm:text-3xl font-black text-[#1E2E18] font-display mt-1">
          Dashboard {settings?.nama_sekolah || 'Sekolah'}
        </h1>
        <p className="text-sm text-[#586B50] mt-1">
          Ringkasan pelaksanaan 7 Kebiasaan Anak Indonesia Hebat seluruh kelas.
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white/95 rounded-3xl p-5 border border-[#D6E4C9] shadow-card">
          <div className="w-10 h-10 rounded-2xl bg-[#ECE3FA] text-[#533880] flex items-center justify-center mb-3">
            <School className="w-5 h-5" />
          </div>
          <p className="text-xs font-bold text-[#5F7255]">Jumlah Kelas</p>
          <p className="text-2xl sm:text-3xl font-black text-[#1E2E18] font-display">{kelas.length}</p>
        </div>

        <div className="bg-white/95 rounded-3xl p-5 border border-[#D6E4C9] shadow-card">
          <div className="w-10 h-10 rounded-2xl bg-[#E6F4FA] text-[#1E6C89] flex items-center justify-center mb-3">
            <Users className="w-5 h-5" />
          </div>
          <p className="text-xs font-bold text-[#5F7255]">Siswa Aktif</p>
          <p className="text-2xl sm:text-3xl font-black text-[#1E2E18] font-display">{students.length}</p>
          <p className="text-[11px] text-[#6B7E62] mt-0.5">{teachers.length} Guru / Wali Kelas</p>
        </div>

        <div className="bg-white/95 rounded-3xl p-5 border border-[#D6E4C9] shadow-card">
          <div className="w-10 h-10 rounded-2xl bg-[#E8F2DF] text-[#4E8F25] flex items-center justify-center mb-3">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <p className="text-xs font-bold text-[#5F7255]">Jurnal Hari Ini</p>
          <p className="text-2xl sm:text-3xl font-black text-[#1E2E18] font-display">
            {todayJournals.length}/{students.length}
          </p>
        </div>

        <div className="bg-white/95 rounded-3xl p-5 border border-[#D6E4C9] shadow-card">
          <div className="w-10 h-10 rounded-2xl bg-[#FCECE8] text-[#B55446] flex items-center justify-center mb-3">
            <HeartHandshake className="w-5 h-5" />
          </div>
          <p className="text-xs font-bold text-[#5F7255]">Dicek Ortu (Bulan Ini)</p>
          <p className="text-2xl sm:text-3xl font-black text-[#1E2E18] font-display">{parentCheckedMonth}</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        <div className="bg-white/95 rounded-[2rem] p-5 sm:p-6 border border-[#D6E4C9] shadow-card">
          <h2 className="text-base font-black text-[#1E2E18] font-display mb-1 flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-[#4E8F25]" /> Keterisian per Kelas (%)
          </h2>
          <p className="text-xs text-[#5F7255] mb-4">Estimasi ketercapaian bulan berjalan.</p>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={classChartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <XAxis dataKey="name" tick={{ fontSize: 11, fontWeight: 700, fill: '#54684B' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#7A8B71' }} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(v) => [`${v}%`, 'Keterisian']}
                  cursor={{ fill: '#F0F6EA' }}
                  contentStyle={{ borderRadius: '14px', border: '1px solid #D4E3C7', fontSize: '12px', fontWeight: 700 }}
                />
                <Bar dataKey="persen" radius={[12, 12, 6, 6]} barSize={36}>
                  {classChartData.map((c) => (
                    <Cell key={c.name} fill={peakClassPct > 0 && c.persen === peakClassPct ? '#4E9A2A' : '#A9D18E'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white/95 rounded-[2rem] p-5 sm:p-6 border border-[#D6E4C9] shadow-card">
          <h2 className="text-base font-black text-[#1E2E18] font-display mb-1 flex items-center gap-2">
            <Star className="w-5 h-5 text-[#D9A218] fill-[#F4C542]" /> Perbandingan 7 Kebiasaan
          </h2>
          <p className="text-xs text-[#5F7255] mb-4">Akumulasi seluruh sekolah pada bulan ini.</p>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={habitChartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <XAxis dataKey="name" tick={{ fontSize: 11, fontWeight: 700, fill: '#54684B' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#7A8B71' }} axisLine={false} tickLine={false} />
                <Tooltip
                  cursor={{ fill: '#F0F6EA' }}
                  contentStyle={{ borderRadius: '14px', border: '1px solid #D4E3C7', fontSize: '12px', fontWeight: 700 }}
                />
                <Bar dataKey="jumlah" name="Total Terlaksana" radius={[12, 12, 6, 6]} barSize={28}>
                  {habitChartData.map((h) => (
                    <Cell key={h.name} fill={h.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
