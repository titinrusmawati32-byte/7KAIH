import React from 'react';
import { HABITS, formatBulanID, getDaysInMonth, formatTanggalID, getLocalTodayISO } from '../constants/habits';

/**
 * Komponen Rapor / Buku Jurnal Bulanan siap cetak PDF A4 (`window.print()`).
 * Digunakan bersama oleh role Siswa dan Guru.
 */
export default function RaporPrintView({
  student,
  kelasName,
  waliKelasName,
  settings,
  monthISO,
  journals = [],
  apresiasi = [],
}) {
  const days = getDaysInMonth(monthISO);
  const monthJournals = journals
    .filter((j) => j.user_id === student?.user_id && j.tanggal?.startsWith(monthISO))
    .sort((a, b) => a.tanggal.localeCompare(b.tanggal));

  const journalByDate = new Map(monthJournals.map((j) => [j.tanggal, j]));
  const monthApresiasi = apresiasi.filter(
    (a) => a.siswa_id === student?.user_id && a.tanggal?.startsWith(monthISO)
  );

  const totalHabitsDone = monthJournals.reduce((s, j) => s + Number(j.jml_selesai || 0), 0);
  const totalStarsJournal = monthJournals.reduce((s, j) => s + Number(j.poin_harian || 0), 0);
  const totalBonus = monthApresiasi.reduce((s, a) => s + Number(a.bonus_poin || 0), 0);
  const parentCheckedCount = monthJournals.filter((j) => Boolean(j.checked_by_parent)).length;
  const maxPossible = days * 7;
  const percent = maxPossible > 0 ? Math.round((totalHabitsDone / maxPossible) * 100) : 0;

  return (
    <div className="print-container bg-white rounded-3xl border border-slate-200 shadow-card p-6 sm:p-8 text-slate-900">
      {/* Kop Sekolah */}
      <div className="border-b-2 border-slate-800 pb-3 mb-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          {settings?.logo_url ? (
            <img src={settings.logo_url} alt="Logo" className="w-14 h-14 object-contain" />
          ) : (
            <div className="w-12 h-12 rounded-2xl bg-[#4E8F25] text-white flex items-center justify-center font-black text-xl shrink-0">
              7K
            </div>
          )}
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Buku Jurnal Karakter Bulanan
            </p>
            <h2 className="text-lg sm:text-xl font-black uppercase font-display text-slate-900 leading-tight">
              {settings?.nama_sekolah || 'SD Negeri Harapan Nusantara'}
            </h2>
            <p className="text-xs text-slate-600">
              {settings?.alamat_sekolah || ''} {settings?.npsn ? `• NPSN: ${settings.npsn}` : ''}
            </p>
          </div>
        </div>
        <div className="text-right shrink-0">
          <p className="text-xs font-extrabold uppercase text-[#3D771D]">7 Kebiasaan Anak Indonesia Hebat</p>
          <p className="text-xs text-slate-600 mt-0.5">Bulan: <strong>{formatBulanID(monthISO)}</strong></p>
          <p className="text-[11px] text-slate-500">TA {settings?.tahun_ajaran || '-'} ({settings?.semester || '-'})</p>
        </div>
      </div>

      {/* Identitas Siswa */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5 bg-slate-50 border border-slate-200 rounded-2xl p-3.5 text-xs">
        <div>
          <p className="text-slate-500 font-semibold">Nama Siswa</p>
          <p className="font-extrabold text-slate-900 mt-0.5">{student?.nama_lengkap || '-'}</p>
        </div>
        <div>
          <p className="text-slate-500 font-semibold">NISN / Username</p>
          <p className="font-extrabold text-slate-900 mt-0.5">{student?.username || '-'}</p>
        </div>
        <div>
          <p className="text-slate-500 font-semibold">Kelas</p>
          <p className="font-extrabold text-slate-900 mt-0.5">{kelasName || student?.nama_kelas || '-'}</p>
        </div>
        <div>
          <p className="text-slate-500 font-semibold">Capaian Bulan Ini</p>
          <p className="font-extrabold text-sky-700 mt-0.5">
            {totalStarsJournal + totalBonus} ⭐ ({percent}%)
          </p>
        </div>
      </div>

      {/* Ringkasan per Kebiasaan */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 mb-5 print-avoid-break">
        {HABITS.map((h) => {
          const count = monthJournals.filter((j) => j.detail?.[h.key]?.done).length;
          return (
            <div key={h.key} className="rounded-xl border border-slate-200 p-2 text-center bg-white">
              <p className="text-[10px] font-bold text-slate-500 truncate">{h.shortLabel}</p>
              <p className="text-base font-black text-slate-900">{count}</p>
              <p className="text-[9px] text-slate-400">dari {days} hari</p>
            </div>
          );
        })}
      </div>

      {/* Tabel Matriks Tanggal 1 - Akhir Bulan */}
      <div className="overflow-x-auto mb-5">
        <table className="w-full border border-slate-300 text-[10px] sm:text-[11px]">
          <thead>
            <tr className="bg-slate-100 text-slate-700">
              <th className="border border-slate-300 px-1.5 py-1.5 w-8 text-center">Tgl</th>
              {HABITS.map((h) => (
                <th key={h.key} className="border border-slate-300 px-1.5 py-1.5 text-center">
                  {h.shortLabel}
                </th>
              ))}
              <th className="border border-slate-300 px-1.5 py-1.5 w-14 text-center">Cek Ortu</th>
              <th className="border border-slate-300 px-1.5 py-1.5 w-12 text-center">⭐</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: days }, (_, idx) => {
              const d = idx + 1;
              const dateISO = `${monthISO}-${String(d).padStart(2, '0')}`;
              const j = journalByDate.get(dateISO);
              return (
                <tr key={dateISO} className={idx % 2 === 1 ? 'bg-slate-50/50' : ''}>
                  <td className="border border-slate-300 px-1.5 py-1 text-center font-bold">{d}</td>
                  {HABITS.map((h) => {
                    const done = Boolean(j?.detail?.[h.key]?.done);
                    let extra = '';
                    if (done && h.key === 'bangun_pagi' && j.detail.bangun_pagi.jam) {
                      extra = j.detail.bangun_pagi.jam;
                    } else if (done && h.key === 'tidur_cepat' && j.detail.tidur_cepat.jam) {
                      extra = j.detail.tidur_cepat.jam;
                    }
                    return (
                      <td
                        key={h.key}
                        className={`border border-slate-300 px-1 py-1 text-center ${
                          done ? 'text-emerald-700 font-bold bg-emerald-50/60' : 'text-slate-300'
                        }`}
                      >
                        {done ? (extra ? `✓ ${extra}` : '✓') : '-'}
                      </td>
                    );
                  })}
                  <td className="border border-slate-300 px-1 py-1 text-center font-bold">
                    {j?.checked_by_parent ? (
                      <span className="text-sky-700">✓</span>
                    ) : (
                      <span className="text-slate-300">-</span>
                    )}
                  </td>
                  <td className="border border-slate-300 px-1 py-1 text-center font-bold text-amber-700">
                    {j ? j.poin_harian : '-'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Ringkasan Statistik & Catatan Apresiasi Guru */}
      <div className="grid sm:grid-cols-2 gap-4 mb-6 print-avoid-break">
        <div className="rounded-2xl border border-slate-200 p-3.5 text-xs space-y-1.5">
          <h4 className="font-extrabold text-slate-900 mb-1">Rekapitulasi Bulanan</h4>
          <div className="flex justify-between">
            <span className="text-slate-600">Jumlah Hari Mengisi</span>
            <strong>{monthJournals.length} hari</strong>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-600">Hari Lengkap (7/7 Kebiasaan)</span>
            <strong>{monthJournals.filter((j) => Number(j.jml_selesai) === 7).length} hari</strong>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-600">Sudah Dicek Orang Tua</span>
            <strong>{parentCheckedCount} kali</strong>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-600">Bintang dari Jurnal</span>
            <strong>{totalStarsJournal} ⭐</strong>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-600">Bonus Bintang dari Guru</span>
            <strong>{totalBonus} ⭐</strong>
          </div>
          <div className="flex justify-between pt-1.5 border-t border-slate-200 text-sky-800">
            <span className="font-extrabold">Total Bintang Bulan Ini</span>
            <strong className="text-sm">{totalStarsJournal + totalBonus} ⭐</strong>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 p-3.5 text-xs">
          <h4 className="font-extrabold text-slate-900 mb-1.5">Catatan & Apresiasi Wali Kelas</h4>
          {monthApresiasi.length === 0 ? (
            <p className="text-slate-400 italic">Belum ada catatan apresiasi pada bulan ini.</p>
          ) : (
            <ul className="space-y-2">
              {monthApresiasi.slice(0, 4).map((a) => (
                <li key={a.apresiasi_id} className="bg-amber-50/70 border border-amber-200 rounded-xl p-2">
                  <p className="text-slate-800 font-medium">"{a.catatan}"</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">
                    {formatTanggalID(a.tanggal)} • Bonus +{a.bonus_poin} ⭐
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Blok Tanda Tangan */}
      <div className="grid grid-cols-3 gap-4 text-center text-xs pt-2 print-avoid-break">
        <div>
          <p className="text-slate-600">Mengetahui,</p>
          <p className="font-bold text-slate-800">Orang Tua / Wali</p>
          <div className="h-14" />
          <p className="font-bold border-b border-slate-400 inline-block min-w-[120px] pb-0.5">&nbsp;</p>
        </div>
        <div>
          <p className="text-slate-600">&nbsp;</p>
          <p className="font-bold text-slate-800">Wali Kelas {kelasName || student?.nama_kelas || ''}</p>
          <div className="h-14" />
          <p className="font-bold border-b border-slate-400 inline-block min-w-[140px] pb-0.5">
            {waliKelasName || '.........................'}
          </p>
        </div>
        <div>
          <p className="text-slate-600">{formatTanggalID(getLocalTodayISO())}</p>
          <p className="font-bold text-slate-800">Kepala Sekolah</p>
          <div className="h-14" />
          <p className="font-bold border-b border-slate-400 inline-block min-w-[140px] pb-0.5">
            {settings?.nama_kepsek || '.........................'}
          </p>
        </div>
      </div>
    </div>
  );
}
