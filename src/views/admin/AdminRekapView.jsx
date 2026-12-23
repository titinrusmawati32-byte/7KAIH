import React, { useState } from 'react';
import { FileSpreadsheet, FileText, Printer } from 'lucide-react';
import { formatBulanID, formatTanggalID, getCurrentMonthISO, getDaysInMonth, getLocalTodayISO } from '../../constants/habits';
import { exportSchoolSummaryReport } from '../../services/exportUtils';

export default function AdminRekapView({ settings, kelas = [], users = [], journals = [], apresiasi = [] }) {
  const [monthISO, setMonthISO] = useState(getCurrentMonthISO());
  const days = getDaysInMonth(monthISO);
  const students = users.filter((u) => u.role === 'siswa' && u.status_aktif !== false);
  const monthJournals = journals.filter((j) => j.tanggal?.startsWith(monthISO));

  const classSummaries = kelas.map((k) => {
    const kStudents = students.filter((s) => s.kelas_id === k.kelas_id);
    const kStudentIds = new Set(kStudents.map((s) => s.user_id));
    const kJournals = monthJournals.filter((j) => kStudentIds.has(j.user_id));
    const totalDone = kJournals.reduce((a, b) => a + Number(b.jml_selesai || 0), 0);
    const totalStars =
      kJournals.reduce((a, b) => a + Number(b.poin_harian || 0), 0) +
      apresiasi
        .filter((a) => kStudentIds.has(a.siswa_id) && a.tanggal?.startsWith(monthISO))
        .reduce((a, b) => a + Number(b.bonus_poin || 0), 0);
    const max = Math.max(1, kStudents.length * days * 7);
    return {
      ...k,
      jumlah_siswa: kStudents.length,
      total_entries: kJournals.length,
      total_parent_checked: kJournals.filter((j) => Boolean(j.checked_by_parent)).length,
      total_stars: totalStars,
      avg_percent: kStudents.length > 0 ? Math.round((totalDone / max) * 100) : 0,
    };
  });

  const handleExport = (format) => {
    exportSchoolSummaryReport({
      monthISO,
      schoolName: settings?.nama_sekolah,
      classSummaries,
      format,
    });
  };

  return (
    <div className="space-y-5 animate-pop-in">
      <div className="no-print bg-white/95 rounded-[2rem] p-5 sm:p-6 border border-[#D6E4C9] shadow-card flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#1E2E18] font-display">
            Rekap &amp; Export Sekolah
          </h1>
          <p className="text-xs text-[#5D7054] mt-0.5">
            Gabungan capaian seluruh kelas periode {formatBulanID(monthISO)}.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          <input
            type="month"
            value={monthISO}
            onChange={(e) => setMonthISO(e.target.value)}
            className="px-4 py-2.5 rounded-full border border-[#D4E3C7] bg-[#F8FAF5] text-xs font-bold"
          />
          <button
            type="button"
            onClick={() => handleExport('xlsx')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#3A8455] hover:bg-[#2F6D45] text-white text-xs font-extrabold cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4" /> Excel
          </button>
          <button
            type="button"
            onClick={() => handleExport('csv')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#44573B] hover:bg-[#35462E] text-white text-xs font-extrabold cursor-pointer"
          >
            <FileText className="w-4 h-4" /> CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#4E8F25] hover:bg-[#3F781C] text-white text-xs font-extrabold shadow-md shadow-[#4E8F25]/25 cursor-pointer"
          >
            <Printer className="w-4 h-4" /> Cetak / PDF
          </button>
        </div>
      </div>

      {/* Print Container — crisp white A4 */}
      <div className="print-container bg-white rounded-[2rem] p-6 sm:p-8 border border-[#D6E4C9] shadow-card">
        <div className="border-b-2 border-slate-800 pb-3 mb-5 flex flex-wrap justify-between gap-2">
          <div>
            <p className="text-[11px] font-bold uppercase text-slate-500">Laporan Rekapitulasi Sekolah</p>
            <h2 className="text-xl font-black uppercase font-display text-slate-900">
              {settings?.nama_sekolah || 'SD Negeri Harapan Nusantara'}
            </h2>
            <p className="text-xs text-slate-600">
              {settings?.alamat_sekolah} {settings?.npsn ? `• NPSN: ${settings.npsn}` : ''}
            </p>
          </div>
          <div className="text-right text-xs">
            <p className="font-extrabold text-[#3D771D]">7 Kebiasaan Anak Indonesia Hebat</p>
            <p>Bulan: <strong>{formatBulanID(monthISO)}</strong></p>
            <p>TA {settings?.tahun_ajaran} ({settings?.semester})</p>
          </div>
        </div>

        <div className="overflow-x-auto mb-6">
          <table className="w-full text-xs border border-slate-300 border-collapse">
            <thead>
              <tr className="bg-slate-100 text-slate-700">
                <th className="border border-slate-300 px-3 py-2 text-center w-10">No</th>
                <th className="border border-slate-300 px-3 py-2 text-left">Kelas</th>
                <th className="border border-slate-300 px-3 py-2 text-left">Wali Kelas</th>
                <th className="border border-slate-300 px-3 py-2 text-center">Siswa</th>
                <th className="border border-slate-300 px-3 py-2 text-center">Entri Jurnal</th>
                <th className="border border-slate-300 px-3 py-2 text-center">Dicek Ortu</th>
                <th className="border border-slate-300 px-3 py-2 text-center">Total ⭐</th>
                <th className="border border-slate-300 px-3 py-2 text-center">Capaian</th>
              </tr>
            </thead>
            <tbody>
              {classSummaries.map((c, idx) => (
                <tr key={c.kelas_id}>
                  <td className="border border-slate-300 px-3 py-2 text-center">{idx + 1}</td>
                  <td className="border border-slate-300 px-3 py-2 font-extrabold">Kelas {c.nama_kelas}</td>
                  <td className="border border-slate-300 px-3 py-2">{c.wali_nama || '-'}</td>
                  <td className="border border-slate-300 px-3 py-2 text-center">{c.jumlah_siswa}</td>
                  <td className="border border-slate-300 px-3 py-2 text-center">{c.total_entries}</td>
                  <td className="border border-slate-300 px-3 py-2 text-center">{c.total_parent_checked}</td>
                  <td className="border border-slate-300 px-3 py-2 text-center font-bold text-amber-700">{c.total_stars}</td>
                  <td className="border border-slate-300 px-3 py-2 text-center font-extrabold text-[#3D771D]">{c.avg_percent}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex justify-end text-xs text-center print-avoid-break">
          <div className="w-56">
            <p>{formatTanggalID(getLocalTodayISO())}</p>
            <p className="font-bold">Kepala Sekolah</p>
            <div className="h-14" />
            <p className="font-bold border-b border-slate-400 pb-0.5">{settings?.nama_kepsek || '.........................'}</p>
            {settings?.nip_kepsek && <p className="text-[10px] text-slate-500 mt-0.5">NIP. {settings.nip_kepsek}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
