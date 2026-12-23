import React, { useEffect, useState } from 'react';
import { CalendarDays, Save, Star, HeartHandshake, Loader2, CheckCircle2, Target } from 'lucide-react';
import {
  HABITS,
  addDaysISO,
  computeJournalSummary,
  createEmptyDetail,
  formatTanggalID,
  getLocalTodayISO,
} from '../../constants/habits';
import HabitCard from '../../components/HabitCard';

export default function JurnalFormView({
  settings,
  journals = [],
  initialDate,
  onSaveJournal,
  onToast,
}) {
  const today = getLocalTodayISO();
  const maxBackdate = Number(settings?.max_backdate_days ?? 2);
  const starsPerHabit = Number(settings?.stars_per_habit ?? 2);
  const maxDailyStars = 7 * starsPerHabit;

  const allowedDates = Array.from({ length: maxBackdate + 1 }, (_, i) => {
    const dateISO = addDaysISO(today, -i);
    const label = i === 0 ? 'Hari Ini' : i === 1 ? 'Kemarin' : `${i} Hari Lalu`;
    return { dateISO, label };
  });

  const validInitial =
    initialDate && allowedDates.some((d) => d.dateISO === initialDate) ? initialDate : today;

  const [selectedDate, setSelectedDate] = useState(validInitial);
  const [detail, setDetail] = useState(createEmptyDetail());
  const [existingPhotoUrl, setExistingPhotoUrl] = useState('');
  const [newPhoto, setNewPhoto] = useState(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const [checkedByParent, setCheckedByParent] = useState(false);
  const [parentNote, setParentNote] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const found = journals.find((j) => j.tanggal === selectedDate);
    if (found) {
      const merged = createEmptyDetail();
      for (const h of HABITS) {
        merged[h.key] = { ...merged[h.key], ...(found.detail?.[h.key] || {}) };
      }
      setDetail(merged);
      setExistingPhotoUrl(found.foto_belajar_url || '');
      setCheckedByParent(Boolean(found.checked_by_parent));
      setParentNote(found.parent_note || '');
    } else {
      setDetail(createEmptyDetail());
      setExistingPhotoUrl('');
      setCheckedByParent(false);
      setParentNote('');
    }
    setNewPhoto(null);
    setRemovePhoto(false);
  }, [selectedDate, journals]);

  const summary = computeJournalSummary(detail, starsPerHabit);
  const percent = Math.round((summary.jml_selesai / 7) * 100);
  const activePhotoPreview = removePhoto
    ? ''
    : newPhoto?.dataUrl || existingPhotoUrl || '';

  const handleToggle = (habit) => {
    setDetail((prev) => {
      const current = prev[habit.key] || {};
      const nextDone = !current.done;
      const next = { ...current, done: nextDone };
      if (nextDone) {
        for (const f of habit.fields) {
          if (f.defaultValue && !next[f.name]) {
            next[f.name] = f.defaultValue;
          }
        }
      }
      return { ...prev, [habit.key]: next };
    });
  };

  const handleFieldChange = (habitKey, fieldName, val) => {
    setDetail((prev) => ({
      ...prev,
      [habitKey]: { ...prev[habitKey], [fieldName]: val },
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveJournal({
        tanggal: selectedDate,
        detail,
        fotoBelajar: detail.gemar_belajar?.done && newPhoto ? newPhoto : null,
        removePhoto: removePhoto || !detail.gemar_belajar?.done,
        checked_by_parent: checkedByParent,
        parent_note: parentNote,
      });
      onToast?.(
        `Jurnal ${formatTanggalID(selectedDate)} tersimpan! (+${summary.poin_harian} bintang ⭐)`,
        'success'
      );
    } catch (err) {
      onToast?.(err.message || 'Gagal menyimpan jurnal.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 animate-pop-in">
      {/* Header & Pill Date Picker (Phone #6 style) */}
      <div className="cream-wash rounded-[2rem] p-5 sm:p-6 border border-[#E2DEC9] shadow-card space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-black text-[#1E2E18] font-display">Isi Jurnal Harian</h1>
            <p className="text-xs sm:text-sm text-[#5A6B52] mt-0.5">
              Ketuk tombol <strong>+</strong> pada kebiasaan yang sudah dilakukan (<strong>+{starsPerHabit} ⭐</strong> tiap kebiasaan). Foto bukti khusus <strong>Gemar Belajar</strong>.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#FFF6DC] border border-[#F0DCA0] text-[#5D4300]">
            <Star className="w-4 h-4 fill-[#F4C542] text-[#D49C16]" />
            <span className="text-sm font-black">
              {summary.poin_harian} / {maxDailyStars} ⭐
            </span>
          </div>
        </div>

        <div>
          <p className="text-xs font-extrabold text-[#55694D] flex items-center gap-1.5 mb-2.5">
            <CalendarDays className="w-4 h-4 text-[#4E8F25]" />
            Pilih Tanggal (maksimal {maxBackdate} hari yang lalu):
          </p>
          <div className="flex flex-wrap gap-2">
            {allowedDates.map((d) => {
              const active = selectedDate === d.dateISO;
              const saved = journals.find((j) => j.tanggal === d.dateISO);
              return (
                <button
                  key={d.dateISO}
                  type="button"
                  onClick={() => setSelectedDate(d.dateISO)}
                  className={`px-4 py-2.5 rounded-full border text-left transition-all cursor-pointer flex items-center gap-2 ${
                    active
                      ? 'tab-pill-active border-[#559C2A]'
                      : 'bg-white border-[#D9E5CE] text-[#354C2A] hover:border-[#8BBF68]'
                  }`}
                >
                  <span className="text-xs font-black">{d.label}</span>
                  <span className={`text-[11px] font-semibold ${active ? 'text-[#EAF6DF]' : 'text-[#6D7E64]'}`}>
                    {formatTanggalID(d.dateISO).slice(0, -5)}
                  </span>
                  {saved && (
                    <span
                      className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                        active ? 'bg-white/25 text-white' : 'bg-[#E5F2DC] text-[#326819]'
                      }`}
                    >
                      {saved.jml_selesai}/7
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Daftar 7 Kartu Kebiasaan */}
      <div className="space-y-3">
        {HABITS.map((habit) => (
          <HabitCard
            key={habit.key}
            habit={habit}
            value={detail[habit.key]}
            starsPerHabit={starsPerHabit}
            photoPreviewUrl={habit.allowsPhoto ? activePhotoPreview : ''}
            onToggle={() => handleToggle(habit)}
            onFieldChange={(fieldName, val) => handleFieldChange(habit.key, fieldName, val)}
            onPhotoSelect={(compressed) => {
              setNewPhoto(compressed);
              setRemovePhoto(false);
              onToast?.(`Foto belajar siap disimpan (${compressed.sizeKB} KB).`, 'info');
            }}
            onPhotoRemove={() => {
              setNewPhoto(null);
              setRemovePhoto(true);
            }}
            onError={(msg) => onToast?.(msg, 'error')}
          />
        ))}
      </div>

      {/* Menu Konfirmasi Orang Tua */}
      <div
        className={`rounded-3xl border-2 p-5 transition-all ${
          checkedByParent
            ? 'bg-[#EDF7E7] border-[#6EB346] shadow-card-hover'
            : 'bg-white/95 border-dashed border-[#A6CA8F] shadow-card'
        }`}
      >
        <label className="flex items-start gap-3.5 cursor-pointer select-none">
          <div
            className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 transition-colors ${
              checkedByParent ? 'bg-[#559C2A] text-white' : 'bg-[#E8F2DF] text-[#4E8F25]'
            }`}
          >
            <HeartHandshake className="w-6 h-6" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-black text-[#1E3314] font-display">
                Sudah Dicek Orang Tua
              </h3>
              <input
                type="checkbox"
                checked={checkedByParent}
                onChange={(e) => setCheckedByParent(e.target.checked)}
                className="w-6 h-6 accent-[#4E8F25] rounded-lg cursor-pointer shrink-0"
              />
            </div>
            <p className="text-xs sm:text-sm text-[#4F6842] mt-0.5">
              Centang bagian ini sebagai tanda jurnal hari ini sudah diketahui dan didampingi oleh Ayah/Bunda/Wali.
            </p>
          </div>
        </label>

        {checkedByParent && (
          <div className="mt-3.5 pt-3 border-t border-[#CDE3BF] animate-pop-in">
            <label className="block text-xs font-extrabold text-[#305A1B] mb-1.5">
              Catatan Singkat Orang Tua (Opsional)
            </label>
            <input
              type="text"
              value={parentNote}
              onChange={(e) => setParentNote(e.target.value)}
              placeholder="Contoh: Alhamdulillah sudah dikerjakan dengan mandiri."
              className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#C6DEBA] text-sm text-[#1E2E18] focus:outline-none focus:ring-2 focus:ring-[#559C2A]/30"
            />
            <p className="text-[11px] font-bold text-[#3D7222] mt-1.5 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Status paraf Orang Tua otomatis tampil di dashboard Guru &amp; Rapor PDF.
            </p>
          </div>
        )}
      </div>

      {/* Bottom Daily Progress Card (matching Phone #6 bottom bar) */}
      <div className="bg-white/95 rounded-3xl p-4 sm:p-5 border border-[#D4E3C7] shadow-card space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-[#E8F2DF] text-[#4E8F25] flex items-center justify-center">
              <Target className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-extrabold text-[#1E2E18]">Progres Tanggal {formatTanggalID(selectedDate)}</p>
              <p className="text-[11px] text-[#5F7255]">
                {summary.jml_selesai}/7 kebiasaan • {summary.poin_harian}/{maxDailyStars} bintang
              </p>
            </div>
          </div>
          <span className="text-lg font-black text-[#4E8F25] font-display">{percent}%</span>
        </div>

        <div className="h-3 w-full rounded-full bg-[#E6EFE0] overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#6CB83C] to-[#46871E] transition-all duration-300"
            style={{ width: `${percent}%` }}
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-[#4E8F25] hover:bg-[#3F781C] text-white font-black text-sm shadow-lg shadow-[#4E8F25]/25 flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-60 cursor-pointer"
          >
            {saving ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" /> Menyimpan Jurnal...
              </>
            ) : (
              <>
                <Save className="w-5 h-5" /> Simpan Jurnal ({summary.poin_harian} ⭐)
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
}
