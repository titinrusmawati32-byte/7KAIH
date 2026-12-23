import React, { useEffect, useState } from 'react';
import { Save, Settings, Loader2, RotateCcw } from 'lucide-react';
import { getAppConfig } from '../../services/config';

export default function AdminPengaturanView({ settings, onSaveSettings, onResetDemo, onToast }) {
  const cfg = getAppConfig();
  const [form, setForm] = useState({
    nama_sekolah: '',
    npsn: '',
    alamat_sekolah: '',
    nama_kepsek: '',
    nip_kepsek: '',
    tahun_ajaran: '2026/2027',
    semester: 'Ganjil',
    max_backdate_days: 2,
    stars_per_habit: 2,
    logo_url: '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (settings) setForm((prev) => ({ ...prev, ...settings }));
  }, [settings]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveSettings(form);
      onToast?.('Pengaturan sekolah & tahun ajaran berhasil disimpan!', 'success');
    } catch (err) {
      onToast?.(err.message || 'Gagal menyimpan pengaturan.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 animate-pop-in max-w-3xl">
      <div className="bg-white/95 rounded-[2rem] p-6 border border-[#D6E4C9] shadow-card space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#E8F2DF] text-[#4E8F25] flex items-center justify-center">
            <Settings className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-black text-[#1E2E18] font-display">
              Pengaturan Sekolah &amp; Tahun Ajaran
            </h1>
            <p className="text-xs text-[#5D7054]">Data ini otomatis tampil di kop Rapor PDF &amp; aturan jurnal harian.</p>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-extrabold text-[#2F4426] mb-1">Nama Sekolah</label>
            <input
              type="text"
              required
              value={form.nama_sekolah}
              onChange={(e) => setForm({ ...form, nama_sekolah: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F8FAF5] border border-[#D4E3C7] text-sm focus:outline-none focus:border-[#559C2A]"
            />
          </div>
          <div>
            <label className="block text-xs font-extrabold text-[#2F4426] mb-1">NPSN</label>
            <input
              type="text"
              value={form.npsn}
              onChange={(e) => setForm({ ...form, npsn: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F8FAF5] border border-[#D4E3C7] text-sm focus:outline-none focus:border-[#559C2A]"
            />
          </div>
          <div>
            <label className="block text-xs font-extrabold text-[#2F4426] mb-1">URL Logo Sekolah (Opsional)</label>
            <input
              type="url"
              placeholder="https://..."
              value={form.logo_url}
              onChange={(e) => setForm({ ...form, logo_url: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F8FAF5] border border-[#D4E3C7] text-sm focus:outline-none focus:border-[#559C2A]"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-extrabold text-[#2F4426] mb-1">Alamat Sekolah</label>
            <input
              type="text"
              value={form.alamat_sekolah}
              onChange={(e) => setForm({ ...form, alamat_sekolah: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F8FAF5] border border-[#D4E3C7] text-sm focus:outline-none focus:border-[#559C2A]"
            />
          </div>
          <div>
            <label className="block text-xs font-extrabold text-[#2F4426] mb-1">Nama Kepala Sekolah</label>
            <input
              type="text"
              value={form.nama_kepsek}
              onChange={(e) => setForm({ ...form, nama_kepsek: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F8FAF5] border border-[#D4E3C7] text-sm focus:outline-none focus:border-[#559C2A]"
            />
          </div>
          <div>
            <label className="block text-xs font-extrabold text-[#2F4426] mb-1">NIP Kepala Sekolah</label>
            <input
              type="text"
              value={form.nip_kepsek}
              onChange={(e) => setForm({ ...form, nip_kepsek: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F8FAF5] border border-[#D4E3C7] text-sm focus:outline-none focus:border-[#559C2A]"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-[#E6EEE0] grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-extrabold text-[#2F4426] mb-1">Tahun Ajaran</label>
            <input
              type="text"
              value={form.tahun_ajaran}
              onChange={(e) => setForm({ ...form, tahun_ajaran: e.target.value })}
              placeholder="2026/2027"
              className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F8FAF5] border border-[#D4E3C7] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-extrabold text-[#2F4426] mb-1">Semester</label>
            <select
              value={form.semester}
              onChange={(e) => setForm({ ...form, semester: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F8FAF5] border border-[#D4E3C7] text-sm"
            >
              <option value="Ganjil">Ganjil</option>
              <option value="Genap">Genap</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-extrabold text-[#2F4426] mb-1">Batas Tanggal Mundur</label>
            <input
              type="number"
              min={0}
              max={14}
              value={form.max_backdate_days}
              onChange={(e) => setForm({ ...form, max_backdate_days: Number(e.target.value) })}
              className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F8FAF5] border border-[#D4E3C7] text-sm"
            />
            <p className="text-[10px] text-[#7A8B71] mt-0.5">Default: 2 hari lalu</p>
          </div>
          <div>
            <label className="block text-xs font-extrabold text-[#2F4426] mb-1">Bintang per Kebiasaan</label>
            <input
              type="number"
              min={1}
              max={10}
              value={form.stars_per_habit}
              onChange={(e) => setForm({ ...form, stars_per_habit: Number(e.target.value) })}
              className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F8FAF5] border border-[#D4E3C7] text-sm"
            />
            <p className="text-[10px] text-[#7A8B71] mt-0.5">Default: 2 bintang</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3">
          {!cfg.IS_CONNECTED && (
            <button
              type="button"
              onClick={onResetDemo}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#EEF4E8] hover:bg-[#E1ECDA] text-[#3F5535] text-xs font-extrabold cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" /> Reset Data Preview
            </button>
          )}
          <button
            type="submit"
            disabled={saving}
            className="ml-auto inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#4E8F25] hover:bg-[#3F781C] text-white text-xs font-extrabold shadow-lg shadow-[#4E8F25]/25 cursor-pointer disabled:opacity-60"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Simpan Pengaturan
          </button>
        </div>
      </div>
    </form>
  );
}
