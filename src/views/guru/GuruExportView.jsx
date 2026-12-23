import React, { useState } from 'react';
import { Printer, FileSpreadsheet, FileText } from 'lucide-react';
import RaporPrintView from '../../components/RaporPrintView';
import { getCurrentMonthISO } from '../../constants/habits';
import { exportMonthlyClassReport } from '../../services/exportUtils';

export default function GuruExportView({ user, settings, students = [], journals = [], apresiasi = [] }) {
  const [monthISO, setMonthISO] = useState(getCurrentMonthISO());
  const [selectedStudentId, setSelectedStudentId] = useState(students[0]?.user_id || '');

  const selectedStudent = students.find((s) => s.user_id === selectedStudentId) || students[0];

  const handleExport = (format) => {
    exportMonthlyClassReport({
      kelasName: user?.nama_kelas || 'Kelas',
      monthISO,
      students,
      journals,
      apresiasi,
      format,
      schoolName: settings?.nama_sekolah,
    });
  };

  return (
    <div className="space-y-5 animate-pop-in">
      <div className="no-print bg-white/95 rounded-[2rem] p-5 sm:p-6 border border-[#D6E4C9] shadow-card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-[#1E2E18] font-display">
              Export Laporan &amp; Rapor PDF
            </h1>
            <p className="text-xs sm:text-sm text-[#5D7054] mt-0.5">
              Unduh rekap seluruh kelas (Excel/CSV) atau cetak rapor buku jurnal bulanan siswa (PDF A4).
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleExport('xlsx')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#3A8455] hover:bg-[#2F6D45] text-white text-xs font-extrabold cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4" /> Export Excel (.xlsx)
            </button>
            <button
              type="button"
              onClick={() => handleExport('csv')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#44573B] hover:bg-[#35462E] text-white text-xs font-extrabold cursor-pointer"
            >
              <FileText className="w-4 h-4" /> Export CSV
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-3 pt-3 border-t border-[#E6EEE0]">
          <div>
            <label className="block text-xs font-bold text-[#52654A] mb-1">Bulan Laporan</label>
            <input
              type="month"
              value={monthISO}
              onChange={(e) => setMonthISO(e.target.value)}
              className="px-4 py-2.5 rounded-full border border-[#D4E3C7] bg-[#F8FAF5] text-xs font-bold text-[#2F4326]"
            />
          </div>
          <div className="flex-1 min-w-[200px] max-w-xs">
            <label className="block text-xs font-bold text-[#52654A] mb-1">Pilih Siswa (Pratinjau Rapor)</label>
            <select
              value={selectedStudent?.user_id || ''}
              onChange={(e) => setSelectedStudentId(e.target.value)}
              className="w-full px-4 py-2.5 rounded-full border border-[#D4E3C7] text-xs font-bold text-[#2F4326] bg-[#F8FAF5]"
            >
              {students.map((s) => (
                <option key={s.user_id} value={s.user_id}>
                  {s.nama_lengkap} ({s.username})
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#4E8F25] hover:bg-[#3F781C] text-white text-xs font-extrabold shadow-md shadow-[#4E8F25]/25 cursor-pointer"
          >
            <Printer className="w-4 h-4" /> Cetak / Simpan PDF
          </button>
        </div>
      </div>

      {selectedStudent ? (
        <RaporPrintView
          student={selectedStudent}
          kelasName={user?.nama_kelas}
          waliKelasName={user?.nama_lengkap}
          settings={settings}
          monthISO={monthISO}
          journals={journals}
          apresiasi={apresiasi}
        />
      ) : (
        <div className="bg-white/95 rounded-[2rem] p-8 text-center text-sm text-[#7A8B71] border border-[#D6E4C9]">
          Belum ada data siswa di kelas ini.
        </div>
      )}
    </div>
  );
}
