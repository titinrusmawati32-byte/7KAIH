import React, { useRef, useState } from 'react';
import {
  Sun,
  Sparkles,
  Activity,
  Apple,
  BookOpen,
  Users,
  Moon,
  Check,
  Plus,
  Star,
  Camera,
  Trash2,
  Loader2,
} from 'lucide-react';
import { compressImageToBase64 } from '../services/imageUtils';

const ICON_MAP = { Sun, Sparkles, Activity, Apple, BookOpen, Users, Moon };

export function HabitIcon({ name, className = 'w-5 h-5' }) {
  const Icon = ICON_MAP[name] || Sparkles;
  return <Icon className={className} />;
}

export default function HabitCard({
  habit,
  value,
  starsPerHabit = 2,
  photoPreviewUrl,
  onToggle,
  onFieldChange,
  onPhotoSelect,
  onPhotoRemove,
  onError,
}) {
  const fileRef = useRef(null);
  const [compressing, setCompressing] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const isDone = Boolean(value?.done);

  const handleToggleClick = () => {
    if (!isDone) {
      setBurstKey((k) => k + 1);
    }
    onToggle?.();
  };

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCompressing(true);
    try {
      const compressed = await compressImageToBase64(file, {
        maxWidth: 800,
        maxHeight: 800,
        quality: 0.72,
      });
      onPhotoSelect?.(compressed);
    } catch (err) {
      onError?.(err.message || 'Gagal memproses foto.');
    } finally {
      setCompressing(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div
      className={`relative rounded-3xl border-2 transition-all duration-200 overflow-hidden ${
        isDone
          ? `${habit.bgClass} ${habit.activeBorderClass} shadow-card-hover`
          : 'bg-white/95 border-[#DCE8D1] shadow-card hover:border-[#BFD4AE]'
      }`}
    >
      {/* Partikel bintang "+2 ⭐" saat baru dicentang */}
      {burstKey > 0 && isDone && (
        <span key={burstKey} className="star-burst">
          +{starsPerHabit} ⭐
        </span>
      )}

      {/* Header / List Item row dengan thumbnail karakter 3D beranimasi */}
      <button
        type="button"
        onClick={handleToggleClick}
        className="w-full p-3.5 sm:p-4 flex items-center gap-3.5 text-left cursor-pointer"
      >
        <div
          className={`relative w-18 h-18 sm:w-20 sm:h-20 rounded-2xl ${habit.tintBg} flex items-center justify-center shrink-0 overflow-hidden border border-black/5`}
        >
          {habit.image ? (
            <img
              src={habit.image}
              alt={habit.label}
              loading="lazy"
              className={`w-full h-full object-cover object-top ${isDone ? habit.animClass : 'img-pending'}`}
            />
          ) : (
            <div className={habit.tintText}>
              <HabitIcon name={habit.icon} className="w-7 h-7" />
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#7A8C72]">
              No. {habit.number}
            </span>
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-extrabold ${
                isDone ? 'bg-[#FFF3C4] text-[#7D5700]' : 'bg-[#F0F4EB] text-[#607357]'
              }`}
            >
              <Star className={`w-3 h-3 ${isDone ? 'fill-[#E6B325] text-[#C8960F]' : ''}`} />
              +{starsPerHabit} ⭐
            </span>
            {habit.allowsPhoto && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#DDF0F9] text-[#1A627C]">
                <Camera className="w-3 h-3" /> Boleh Foto
              </span>
            )}
          </div>
          <h3 className="text-base sm:text-lg font-black font-display mt-0.5 text-[#1E2E18] leading-snug">
            {habit.label}
          </h3>
          <p className="text-xs sm:text-sm text-[#5F7255] mt-0.5 leading-snug line-clamp-2">
            {habit.description}
          </p>
        </div>

        <div
          className={`w-10 h-10 rounded-full border flex items-center justify-center shrink-0 transition-all ${
            isDone
              ? 'bg-[#559C2A] border-[#559C2A] text-white shadow-md shadow-[#559C2A]/35 scale-105'
              : 'bg-[#EEF3EA] border-[#CBDAC0] text-[#355227]'
          }`}
        >
          {isDone ? <Check className="w-5 h-5 stroke-[3]" /> : <Plus className="w-5 h-5 stroke-[2.5]" />}
        </div>
      </button>

      {/* Form detail singkat saat dicentang */}
      {isDone && (
        <div className="px-4 sm:px-5 pb-5 pt-3 border-t border-black/5 space-y-3.5 animate-pop-in">
          <div className={`grid gap-3 ${habit.fields.length > 1 ? 'sm:grid-cols-3' : 'grid-cols-1'}`}>
            {habit.fields.map((field) => (
              <div
                key={field.name}
                className={habit.fields.length > 1 && field.name === 'jenis' ? 'sm:col-span-2' : ''}
              >
                <label className="block text-xs font-extrabold text-[#2E4225] mb-1.5">
                  {field.label}
                </label>
                {field.type === 'textarea' ? (
                  <textarea
                    rows={2}
                    value={value?.[field.name] || ''}
                    onChange={(e) => onFieldChange(field.name, e.target.value)}
                    placeholder={field.placeholder}
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#D4E3C7] text-sm text-[#1E2E18] placeholder:text-[#8E9F86] focus:outline-none focus:ring-2 focus:ring-[#559C2A]/30 focus:border-[#559C2A] resize-none"
                  />
                ) : (
                  <input
                    type={field.type}
                    value={value?.[field.name] || ''}
                    onChange={(e) => onFieldChange(field.name, e.target.value)}
                    placeholder={field.placeholder}
                    min={field.type === 'number' ? 1 : undefined}
                    max={field.type === 'number' ? 300 : undefined}
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#D4E3C7] text-sm text-[#1E2E18] placeholder:text-[#8E9F86] focus:outline-none focus:ring-2 focus:ring-[#559C2A]/30 focus:border-[#559C2A]"
                  />
                )}
              </div>
            ))}
          </div>

          {/* Bukti foto — HANYA untuk Gemar Belajar */}
          {habit.allowsPhoto && (
            <div className="bg-white/95 border border-[#B9E0F0] rounded-2xl p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <div>
                  <p className="text-xs font-extrabold text-[#1A627C] flex items-center gap-1.5">
                    <Camera className="w-4 h-4" /> Bukti Foto Gemar Belajar (Opsional)
                  </p>
                  <p className="text-[11px] text-[#5B727D] mt-0.5">
                    Otomatis dikompres agar hemat kuota &amp; penyimpanan Drive sekolah.
                  </p>
                </div>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFile}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={compressing}
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#3A9EC2] hover:bg-[#2F89AA] text-white text-xs font-extrabold transition-colors cursor-pointer disabled:opacity-60"
                >
                  {compressing ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" /> Memproses...
                    </>
                  ) : (
                    <>
                      <Camera className="w-3.5 h-3.5" /> {photoPreviewUrl ? 'Ganti Foto' : 'Upload Foto'}
                    </>
                  )}
                </button>
              </div>

              {photoPreviewUrl && (
                <div className="relative mt-2.5 inline-block">
                  <img
                    src={photoPreviewUrl}
                    alt="Bukti foto belajar"
                    className="max-h-52 rounded-2xl border border-[#C6E4F0] object-cover shadow-sm"
                  />
                  <button
                    type="button"
                    onClick={onPhotoRemove}
                    className="absolute top-2 right-2 p-2 rounded-full bg-[#C9483B] hover:bg-[#AF382C] text-white shadow-md transition-colors cursor-pointer"
                    title="Hapus foto"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
