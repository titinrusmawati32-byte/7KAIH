import React, { useState } from 'react';
import { Save, KeyRound, Loader2 } from 'lucide-react';
import { AVATAR_OPTIONS, getAvatarMeta } from '../../constants/habits';

export default function SiswaProfilView({ user, onUpdateProfile, onToast }) {
  const [avatar, setAvatar] = useState(user?.avatar || 'star');
  const [savingAvatar, setSavingAvatar] = useState(false);

  const [oldPin, setOldPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [savingPin, setSavingPin] = useState(false);

  const currentAvatar = getAvatarMeta(avatar);

  const handleSaveAvatar = async () => {
    setSavingAvatar(true);
    try {
      await onUpdateProfile({ avatar });
      onToast?.('Avatar berhasil diperbarui!', 'success');
    } catch (err) {
      onToast?.(err.message || 'Gagal memperbarui avatar.', 'error');
    } finally {
      setSavingAvatar(false);
    }
  };

  const handleSavePin = async (e) => {
    e.preventDefault();
    if (newPin.length < 4) {
      onToast?.('PIN baru minimal 4 karakter.', 'error');
      return;
    }
    setSavingPin(true);
    try {
      await onUpdateProfile({ oldPin, newPin });
      setOldPin('');
      setNewPin('');
      onToast?.('PIN berhasil diganti!', 'success');
    } catch (err) {
      onToast?.(err.message || 'Gagal mengganti PIN.', 'error');
    } finally {
      setSavingPin(false);
    }
  };

  return (
    <div className="space-y-6 animate-pop-in max-w-2xl">
      <div className="bg-white/95 rounded-[2rem] p-6 border border-[#D6E4C9] shadow-card">
        <div className="flex items-center gap-4 mb-6">
          <div className={`w-18 h-18 rounded-full border-4 border-white shadow-md flex items-center justify-center text-4xl ${currentAvatar.bg}`}>
            {currentAvatar.emoji}
          </div>
          <div>
            <h1 className="text-xl font-black text-[#1E2E18] font-display">{user?.nama_lengkap}</h1>
            <p className="text-xs font-bold text-[#5C7053] mt-0.5">
              NISN: {user?.username} • Kelas {user?.nama_kelas || '-'}
            </p>
          </div>
        </div>

        <h2 className="text-sm font-extrabold text-[#2A3F21] mb-3">Pilih Avatar Favoritmu</h2>
        <div className="grid grid-cols-4 gap-2.5 mb-5">
          {AVATAR_OPTIONS.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => setAvatar(a.id)}
              className={`p-3 rounded-2xl border-2 flex flex-col items-center gap-1 transition-all cursor-pointer ${
                avatar === a.id
                  ? 'border-[#559C2A] bg-[#ECF5E4] scale-[1.03]'
                  : 'border-[#DCE8D1] bg-[#FBFCF9] hover:border-[#A8C891]'
              }`}
            >
              <span className="text-2xl">{a.emoji}</span>
              <span className="text-[11px] font-bold text-[#2F4426]">{a.label}</span>
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={handleSaveAvatar}
          disabled={savingAvatar}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#4E8F25] hover:bg-[#3F781C] text-white text-xs font-extrabold shadow-md shadow-[#4E8F25]/25 cursor-pointer disabled:opacity-60"
        >
          {savingAvatar ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Simpan Avatar
        </button>
      </div>

      <form onSubmit={handleSavePin} className="bg-white/95 rounded-[2rem] p-6 border border-[#D6E4C9] shadow-card space-y-4">
        <h2 className="text-base font-black text-[#1E2E18] font-display flex items-center gap-2">
          <KeyRound className="w-5 h-5 text-[#D9A218]" /> Ganti PIN Masuk
        </h2>
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-[#4F6346] mb-1">PIN Lama</label>
            <input
              type="password"
              value={oldPin}
              onChange={(e) => setOldPin(e.target.value)}
              placeholder="PIN saat ini"
              className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F8FAF5] border border-[#D4E3C7] text-sm focus:outline-none focus:border-[#559C2A]"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#4F6346] mb-1">PIN Baru</label>
            <input
              type="password"
              value={newPin}
              onChange={(e) => setNewPin(e.target.value)}
              placeholder="Min. 4 karakter"
              className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F8FAF5] border border-[#D4E3C7] text-sm focus:outline-none focus:border-[#559C2A]"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={savingPin}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#C99114] hover:bg-[#AF7E10] text-white text-xs font-extrabold cursor-pointer disabled:opacity-60"
        >
          {savingPin ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}
          Perbarui PIN
        </button>
      </form>
    </div>
  );
}
