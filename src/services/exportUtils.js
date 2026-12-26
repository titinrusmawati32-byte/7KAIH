import { HABITS, getDaysInMonth, formatBulanID } from '../constants/habits';

async function getXLSX() {
  return import('xlsx');
}

/**
 * Export rekap bulanan siswa (per kelas) ke file Excel (.xlsx) atau CSV (.csv) di sisi browser.
 */
export async function exportMonthlyClassReport({
  kelasName,
  monthISO,
  students = [],
  journals = [],
  apresiasi = [],
  format = 'xlsx',
  schoolName = '',
}) {
  const XLSX = await getXLSX();
  const days = getDaysInMonth(monthISO);
  const journalMap = new Map();
  for (const j of journals) {
    journalMap.set(`${j.user_id}|${j.tanggal}`, j);
  }
  const bonusMap = new Map();
  for (const a of apresiasi) {
    if (a.tanggal?.startsWith(monthISO)) {
      bonusMap.set(a.siswa_id, (bonusMap.get(a.siswa_id) || 0) + Number(a.bonus_poin || 0));
    }
  }

  // Sheet 1: Ringkasan Bulanan
  const summaryRows = students.map((s, idx) => {
    const sJournals = journals.filter((j) => j.user_id === s.user_id && j.tanggal?.startsWith(monthISO));
    const totalStarsJournal = sJournals.reduce((acc, j) => acc + Number(j.poin_harian || 0), 0);
    const totalBonus = bonusMap.get(s.user_id) || 0;
    const daysFilled = sJournals.filter((j) => Number(j.jml_selesai) > 0).length;
    const daysFull = sJournals.filter((j) => Number(j.jml_selesai) === 7).length;
    const parentChecked = sJournals.filter((j) => Boolean(j.checked_by_parent)).length;

    const row = {
      No: idx + 1,
      NISN: s.username,
      'Nama Siswa': s.nama_lengkap,
      Kelas: kelasName,
      'Hari Mengisi': daysFilled,
      'Hari Lengkap (7/7)': daysFull,
      'Dicek Orang Tua': parentChecked,
    };

    for (const h of HABITS) {
      row[h.label] = sJournals.filter((j) => j.detail?.[h.key]?.done).length;
    }

    row['Bintang Jurnal'] = totalStarsJournal;
    row['Bonus Guru'] = totalBonus;
    row['Total Bintang'] = totalStarsJournal + totalBonus;
    row['Persentase (%)'] = days > 0 ? Math.round((sJournals.reduce((a, b) => a + Number(b.jml_selesai || 0), 0) / (days * 7)) * 100) : 0;
    return row;
  });

  // Sheet 2: Matriks Harian 1 - 31
  const matrixRows = students.map((s, idx) => {
    const row = {
      No: idx + 1,
      NISN: s.username,
      'Nama Siswa': s.nama_lengkap,
    };
    for (let d = 1; d <= days; d += 1) {
      const dateISO = `${monthISO}-${String(d).padStart(2, '0')}`;
      const j = journalMap.get(`${s.user_id}|${dateISO}`);
      row[String(d)] = j ? `${j.jml_selesai}${j.checked_by_parent ? '✓' : ''}` : '-';
    }
    return row;
  });

  const safeKelas = String(kelasName || 'Kelas').replace(/[^a-zA-Z0-9_-]/g, '_');
  const fileBase = `Rekap_7KAIH_${safeKelas}_${monthISO}`;

  if (format === 'csv') {
    const ws = XLSX.utils.json_to_sheet(summaryRows);
    const csv = XLSX.utils.sheet_to_csv(ws);
    downloadBlob('\uFEFF' + csv, `${fileBase}.csv`, 'text/csv;charset=utf-8;');
    return;
  }

  const wb = XLSX.utils.book_new();
  const wsSummary = XLSX.utils.json_to_sheet(summaryRows);
  XLSX.utils.book_append_sheet(wb, wsSummary, 'Ringkasan');

  const wsMatrix = XLSX.utils.json_to_sheet(matrixRows);
  XLSX.utils.book_append_sheet(wb, wsMatrix, 'Matriks Harian');

  const metaRows = [
    { Keterangan: 'Sekolah', Nilai: schoolName || '-' },
    { Keterangan: 'Kelas', Nilai: kelasName || '-' },
    { Keterangan: 'Bulan', Nilai: formatBulanID(monthISO) },
    { Keterangan: 'Keterangan Matriks', Nilai: 'Angka = jumlah kebiasaan (0-7), tanda ✓ = sudah dicek Orang Tua' },
  ];
  const wsMeta = XLSX.utils.json_to_sheet(metaRows);
  XLSX.utils.book_append_sheet(wb, wsMeta, 'Info');

  XLSX.writeFile(wb, `${fileBase}.xlsx`);
}

export async function exportSchoolSummaryReport({ monthISO, schoolName, classSummaries = [], format = 'xlsx' }) {
  const XLSX = await getXLSX();
  const rows = classSummaries.map((c, idx) => ({
    No: idx + 1,
    Kelas: c.nama_kelas,
    'Wali Kelas': c.wali_nama || '-',
    'Jumlah Siswa': c.jumlah_siswa,
    'Rata-rata Keterisian (%)': c.avg_percent,
    'Total Entri Jurnal': c.total_entries,
    'Sudah Dicek Ortu': c.total_parent_checked,
    'Total Bintang': c.total_stars,
  }));

  const fileBase = `Rekap_Sekolah_7KAIH_${monthISO}`;
  if (format === 'csv') {
    const ws = XLSX.utils.json_to_sheet(rows);
    const csv = XLSX.utils.sheet_to_csv(ws);
    downloadBlob('\uFEFF' + csv, `${fileBase}.csv`, 'text/csv;charset=utf-8;');
    return;
  }

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(rows);
  XLSX.utils.book_append_sheet(wb, ws, 'Rekap Sekolah');
  const wsInfo = XLSX.utils.json_to_sheet([
    { Keterangan: 'Sekolah', Nilai: schoolName || '-' },
    { Keterangan: 'Bulan', Nilai: formatBulanID(monthISO) },
  ]);
  XLSX.utils.book_append_sheet(wb, wsInfo, 'Info');
  XLSX.writeFile(wb, `${fileBase}.xlsx`);
}

export async function downloadStudentImportTemplate() {
  const XLSX = await getXLSX();
  const rows = [
    { username: '1010', nama_lengkap: 'Ahmad Fajar', kelas: '4A', pin: '1234', avatar: 'rocket' },
    { username: '1011', nama_lengkap: 'Nadia Putri', kelas: '4A', pin: '1234', avatar: 'star' },
  ];
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Template Siswa');
  XLSX.writeFile(wb, 'Template_Import_Siswa_7KAIH.xlsx');
}

export async function parseStudentImportFile(file) {
  const XLSX = await getXLSX();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file.'));
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const wb = XLSX.read(data, { type: 'array' });
        const sheetName = wb.SheetNames[0];
        const rows = XLSX.utils.sheet_to_json(wb.Sheets[sheetName], { defval: '' });
        resolve(rows);
      } catch (err) {
        reject(new Error('Format file tidak valid. Gunakan .xlsx atau .csv'));
      }
    };
    reader.readAsArrayBuffer(file);
  });
}

function downloadBlob(content, fileName, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
