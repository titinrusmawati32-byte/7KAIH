import React, { useState } from 'react';
import { Printer, FileSpreadsheet } from 'lucide-react';
import RaporPrintView from '../../components/RaporPrintView';
import { getCurrentMonthISO } from '../../constants/habits';
import { exportMonthlyClassReport } from '../../services/exportUtils';

export default function SiswaRaporView({ user, waliKelas, settings, journals = [], apresiasi = [] }) {
  const [monthISO, setMonthISO] = useState(getCurrentMonthISO());

  const handlePrint = () => window.print();
  const handleExportExcel = () => {
    exportMonthlyClassReport({
      kelasName: user?.nama_kelas || 'Siswa',
      monthISO,
      students: [user],
      journals,
      apresiasi,
      format: 'xlsx',
      schoolName: settings?.nama_sekolah,
    });
  };

  return (
    <div className="space-y-5 animate-pop-in">
      <div className="no-print bg-white/95 rounded-[2rem] p-5 border border-[#D6E4C9] shadow-card flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#1E2E18] font-display">
            Rapor &amp; Buku Jurnal Bulanan
          </h1>
          <p className="text-xs sm:text-sm text-[#5D7054] mt-0.5">
            Pilih bulan lalu cetak sebagai PDF (format A4) atau unduh Excel.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="month"
            value={monthISO}
            onChange={(e) => setMonthISO(e.target.value)}
            className="px-4 py-2.5 rounded-full border border-[#D4E3C7] bg-[#F8FAF5] text-xs font-bold text-[#2F4326]"
          />
          <button
            type="button"
            onClick={handleExportExcel}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#3A8455] hover:bg-[#2F6D45] text-white text-xs font-extrabold cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4" /> Excel
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#4E8F25] hover:bg-[#3F781C] text-white text-xs font-extrabold shadow-md shadow-[#4E8F25]/25 cursor-pointer"
          >
            <Printer className="w-4 h-4" /> Cetak / PDF
          </button>
        </div>
      </div>

      <RaporPrintView
        student={user}
        kelasName={user?.nama_kelas}
        waliKelasName={waliKelas}
        settings={settings}
        monthISO={monthISO}
        journals={journals}
        apresiasi={apresiasi}
      />
    </div>
  );
}
