import React, { useState } from 'react';
import {
  Camera,
  HeartHandshake,
  CheckCircle2,
  MessageCircleHeart,
  Star,
  Send,
  Loader2,
  Search,
} from 'lucide-react';
import {
  HABITS,
  STICKERS,
  formatTanggalID,
  getAvatarMeta,
  getLocalTodayISO,
} from '../../constants/habits';
import Modal from '../../components/Modal';

export default function GuruPantauView({
  students = [],
  journals = [],
  apresiasi = [],
  onSaveApresiasi,
  onToast,
}) {
  const [selectedDate, setSelectedDate] = useState(getLocalTodayISO());
  const [filterStatus, setFilterStatus] = useState('all');
  const [search, setSearch] = useState('');

  const [detailTarget, setDetailTarget] = useState(null);
  const [apreTarget, setApreTarget] = useState(null);
  const [stiker, setStiker] = useState('hebat');
  const [catatan, setCatatan] = useState('');
  const [bonusPoin, setBonusPoin] = useState(2);
  const [savingApre, setSavingApre] = useState(false);

  const journalMap = new Map(
    journals.filter((j) => j.tanggal === selectedDate).map((j) => [j.user_id, j])
  );

  const rows = students
    .map((student) => ({
      student,
      journal: journalMap.get(student.user_id) || null,
      totalStars:
        journals
          .filter((j) => j.user_id === student.user_id)
          .reduce((sum, j) => sum + Number(j.poin_harian || 0), 0) +
        apresiasi
          .filter((a) => a.siswa_id === student.user_id)
          .reduce((sum, a) => sum + Number(a.bonus_poin || 0), 0),
    }))
    .filter((r) => {
      const q = search.toLowerCase();
      const matchName =
        !q ||
        r.student.nama_lengkap.toLowerCase().includes(q) ||
        r.student.username.toLowerCase().includes(q);
      if (!matchName) return false;
      if (filterStatus === 'filled') return Boolean(r.journal);
      if (filterStatus === 'missing') return !r.journal;
      if (filterStatus === 'parent_checked') return Boolean(r.journal?.checked_by_parent);
      return true;
    });

  const openApresiasi = (student) => {
    setApreTarget(student);
    setStiker('hebat');
    setCatatan('');
    setBonusPoin(2);
  };

  const handleSubmitApresiasi = async (e) => {
    e.preventDefault();
    if (!catatan.trim()) {
      onToast?.('Tulis catatan apresiasi untuk siswa.', 'error');
      return;
    }
    setSavingApre(true);
    try {
      await onSaveApresiasi({
        tanggal: selectedDate,
        siswa_id: apreTarget.user_id,
        stiker,
        catatan: catatan.trim(),
        bonus_poin: Number(bonusPoin || 0),
      });
      onToast?.(`Apresiasi terkirim untuk ${apreTarget.nama_lengkap}!`, 'success');
      setApreTarget(null);
    } catch (err) {
      onToast?.(err.message || 'Gagal mengirim apresiasi.', 'error');
    } finally {
      setSavingApre(false);
    }
  };

  return (
    <div className="space-y-5 animate-pop-in">
      <div className="bg-white/95 rounded-[2rem] p-5 sm:p-6 border border-[#D6E4C9] shadow-card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-[#1E2E18] font-display">
              Pantau Harian &amp; Apresiasi Siswa
            </h1>
            <p className="text-xs sm:text-sm text-[#5D7054] mt-0.5">
              Cek keterisian jurnal, foto Gemar Belajar, status cek Orang Tua, lalu kirim stiker/catatan.
            </p>
          </div>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-4 py-2.5 rounded-full border border-[#D4E3C7] bg-[#F8FAF5] text-xs font-bold text-[#2F4326]"
          />
        </div>

        <div className="flex flex-wrap gap-2.5 items-center justify-between">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="w-4 h-4 text-[#75886B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama atau NISN siswa..."
              className="w-full pl-9 pr-4 py-2 rounded-full bg-[#F8FAF5] border border-[#D4E3C7] text-xs font-semibold focus:outline-none focus:border-[#559C2A]"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'all', label: 'Semua' },
              { id: 'filled', label: 'Sudah Isi' },
              { id: 'missing', label: 'Belum Isi' },
              { id: 'parent_checked', label: 'Dicek Ortu' },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setFilterStatus(f.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold transition-all cursor-pointer ${
                  filterStatus === f.id
                    ? 'tab-pill-active'
                    : 'bg-[#F0F5EB] border border-[#DCE8D1] text-[#4E6145] hover:bg-[#E4EFE0]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Daftar Siswa */}
      <div className="grid md:grid-cols-2 gap-4">
        {rows.map(({ student, journal, totalStars }) => {
          const av = getAvatarMeta(student.avatar);
          return (
            <div
              key={student.user_id}
              className="bg-white/95 rounded-[2rem] p-5 border border-[#D6E4C9] shadow-card flex flex-col gap-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-12 h-12 rounded-full border-2 border-white shadow-sm flex items-center justify-center text-2xl shrink-0 ${av.bg}`}>
                    {av.emoji}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base font-black text-[#1E2E18] font-display truncate">
                      {student.nama_lengkap}
                    </h3>
                    <p className="text-[11px] font-bold text-[#617458]">
                      NISN: {student.username} • Total {totalStars} ⭐
                    </p>
                  </div>
                </div>
                {journal ? (
                  <span
                    className={`shrink-0 px-3 py-1 rounded-full text-xs font-black ${
                      journal.jml_selesai === 7
                        ? 'bg-[#E2F2DA] text-[#2F6A1A]'
                        : 'bg-[#DDF0F9] text-[#1A627C]'
                    }`}
                  >
                    {journal.jml_selesai}/7
                  </span>
                ) : (
                  <span className="shrink-0 px-3 py-1 rounded-full text-xs font-black bg-[#FCEAE6] text-[#A23E31]">
                    Belum Isi
                  </span>
                )}
              </div>

              <div className="grid grid-cols-7 gap-1.5">
                {HABITS.map((h) => {
                  const done = Boolean(journal?.detail?.[h.key]?.done);
                  return (
                    <div
                      key={h.key}
                      title={`${h.label}: ${done ? 'Selesai' : 'Belum'}`}
                      className={`py-1.5 rounded-xl text-center text-[10px] font-extrabold ${
                        done ? 'bg-[#559C2A] text-white' : 'bg-[#EFF3EB] text-[#8D9C85]'
                      }`}
                    >
                      {h.number}
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                {journal?.checked_by_parent ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EDF7E7] text-[#356818] border border-[#C6E2B7]">
                    <HeartHandshake className="w-3.5 h-3.5" /> Sudah Dicek Orang Tua
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F1F4EE] text-[#75856E]">
                    Belum Dicek Orang Tua
                  </span>
                )}
                {journal?.foto_belajar_url && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E6F4FA] text-[#1A627C] border border-[#C3E2EE]">
                    <Camera className="w-3.5 h-3.5" /> Ada Foto Belajar
                  </span>
                )}
              </div>

              <div className="flex gap-2 pt-2 border-t border-[#EBF2E4]">
                <button
                  type="button"
                  disabled={!journal}
                  onClick={() => journal && setDetailTarget({ student, journal })}
                  className="flex-1 py-2.5 rounded-full bg-[#EEF4E8] hover:bg-[#E1ECDA] text-[#364D2C] text-xs font-extrabold disabled:opacity-45 cursor-pointer"
                >
                  Lihat Detail &amp; Foto
                </button>
                <button
                  type="button"
                  onClick={() => openApresiasi(student)}
                  className="flex-1 py-2.5 rounded-full bg-[#F4C542] hover:bg-[#E8B830] text-[#3E2A00] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <MessageCircleHeart className="w-3.5 h-3.5" /> Beri Apresiasi
                </button>
              </div>
            </div>
          );
        })}
        {rows.length === 0 && (
          <div className="md:col-span-2 bg-white/95 rounded-[2rem] p-8 text-center text-sm text-[#7A8B71] border border-[#D6E4C9]">
            Tidak ada siswa yang sesuai dengan filter.
          </div>
        )}
      </div>

      {/* Modal Detail Jurnal */}
      <Modal
        open={Boolean(detailTarget)}
        onClose={() => setDetailTarget(null)}
        title={detailTarget?.student?.nama_lengkap || ''}
        subtitle={detailTarget ? `${formatTanggalID(detailTarget.journal.tanggal, true)} • ${detailTarget.journal.poin_harian} ⭐` : ''}
      >
        {detailTarget && (
          <div className="space-y-3">
            {HABITS.map((h) => {
              const item = detailTarget.journal.detail?.[h.key];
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
                  <div>
                    <p className="text-sm font-extrabold text-[#1E2E18]">{h.label}</p>
                    <p className="text-xs text-[#54664B]">{done ? detailText || 'Selesai' : 'Belum dilakukan'}</p>
                  </div>
                </div>
              );
            })}

            {detailTarget.journal.foto_belajar_url && (
              <div className="p-3 rounded-2xl bg-[#EEF8FC] border border-[#B9E0F0]">
                <p className="text-xs font-extrabold text-[#1A627C] mb-2 flex items-center gap-1.5">
                  <Camera className="w-4 h-4" /> Bukti Foto Gemar Belajar
                </p>
                <img
                  src={detailTarget.journal.foto_belajar_url}
                  alt="Bukti belajar siswa"
                  className="w-full max-h-72 object-contain rounded-xl bg-white"
                />
              </div>
            )}

            <div className={`p-3 rounded-2xl border ${detailTarget.journal.checked_by_parent ? 'bg-[#EDF7E7] border-[#9DCB80]' : 'bg-[#F6F8F3] border-[#E1E8DB]'}`}>
              <p className="text-xs font-extrabold text-[#1E2E18]">
                Status Orang Tua: {detailTarget.journal.checked_by_parent ? 'Sudah Dicek ✓' : 'Belum Dicek'}
              </p>
              {detailTarget.journal.parent_note && (
                <p className="text-xs text-[#4C6242] mt-1">Catatan: "{detailTarget.journal.parent_note}"</p>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Modal Beri Apresiasi */}
      <Modal
        open={Boolean(apreTarget)}
        onClose={() => setApreTarget(null)}
        title={`Beri Apresiasi untuk ${apreTarget?.nama_lengkap || ''}`}
        subtitle={`Tanggal ${formatTanggalID(selectedDate)}`}
      >
        <form onSubmit={handleSubmitApresiasi} className="space-y-4">
          <div>
            <label className="block text-xs font-extrabold text-[#2F4426] mb-2">Pilih Stiker</label>
            <div className="flex flex-wrap gap-2">
              {STICKERS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setStiker(s.id)}
                  className={`px-3 py-2 rounded-full border-2 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition-all ${
                    stiker === s.id ? `${s.color} scale-105 shadow-sm` : 'bg-white border-[#DCE8D1] text-[#53684B]'
                  }`}
                >
                  <span>{s.emoji}</span> {s.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-extrabold text-[#2F4426] mb-1.5">Bonus Bintang</label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={0}
                max={20}
                value={bonusPoin}
                onChange={(e) => setBonusPoin(e.target.value)}
                className="w-24 px-3.5 py-2 rounded-2xl border border-[#D4E3C7] bg-white text-sm font-bold"
              />
              <span className="text-xs font-bold text-[#9E6E05] flex items-center gap-1">
                <Star className="w-4 h-4 fill-[#F4C542]" /> Bintang tambahan (0–20)
              </span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-extrabold text-[#2F4426] mb-1.5">Catatan Apresiasi</label>
            <textarea
              rows={3}
              required
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              placeholder="Contoh: Hebat! Tetap semangat bangun pagi dan rajin belajar ya."
              className="w-full px-3.5 py-2.5 rounded-2xl border border-[#D4E3C7] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#559C2A]/30"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setApreTarget(null)}
              className="px-4 py-2.5 rounded-full bg-[#EEF4E8] text-[#425938] text-xs font-extrabold cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={savingApre}
              className="px-5 py-2.5 rounded-full bg-[#4E8F25] hover:bg-[#3F781C] text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              {savingApre ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              Kirim Apresiasi
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
