import React, { useRef, useState } from 'react';
import { Plus, Upload, Download, Pencil, Trash2, Search, KeyRound } from 'lucide-react';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import { getAvatarMeta } from '../../constants/habits';
import { downloadStudentImportTemplate, parseStudentImportFile } from '../../services/exportUtils';

export default function AdminSiswaView({
  kelas = [],
  users = [],
  onSaveUser,
  onDeleteUser,
  onImportStudents,
  onToast,
}) {
  const fileRef = useRef(null);
  const [search, setSearch] = useState('');
  const [filterKelas, setFilterKelas] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ user_id: '', username: '', nama_lengkap: '', kelas_id: '', pin: '1234', avatar: 'star' });
  const [confirmState, setConfirmState] = useState(null);

  const students = users
    .filter((u) => u.role === 'siswa')
    .filter((u) => {
      if (filterKelas && u.kelas_id !== filterKelas) return false;
      const q = search.toLowerCase();
      return (
        !q ||
        u.nama_lengkap.toLowerCase().includes(q) ||
        u.username.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => a.nama_lengkap.localeCompare(b.nama_lengkap));

  const openAdd = () => {
    setForm({ user_id: '', username: '', nama_lengkap: '', kelas_id: kelas[0]?.kelas_id || '', pin: '1234', avatar: 'star' });
    setModalOpen(true);
  };
  const openEdit = (s) => {
    setForm({ user_id: s.user_id, username: s.username, nama_lengkap: s.nama_lengkap, kelas_id: s.kelas_id || '', pin: '', avatar: s.avatar || 'star' });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await onSaveUser({ ...form, role: 'siswa' });
      onToast?.('Data siswa berhasil disimpan.', 'success');
      setModalOpen(false);
    } catch (err) {
      onToast?.(err.message || 'Gagal menyimpan siswa.', 'error');
    }
  };

  const handleImportFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const rows = await parseStudentImportFile(file);
      const res = await onImportStudents(rows);
      onToast?.(`Import selesai: ${res.added} siswa ditambahkan, ${res.skipped} dilewati.`, 'success');
    } catch (err) {
      onToast?.(err.message || 'Gagal mengimpor file siswa.', 'error');
    } finally {
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div className="space-y-5 animate-pop-in">
      <div className="bg-white/95 rounded-[2rem] p-5 sm:p-6 border border-[#D6E4C9] shadow-card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-[#1E2E18] font-display">
              Kelola Data Siswa ({students.length})
            </h1>
            <p className="text-xs text-[#5D7054] mt-0.5">
              Tambah satuan, import massal dari Excel/CSV, atau reset PIN siswa.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={downloadStudentImportTemplate}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-[#EEF4E8] hover:bg-[#E1ECDA] text-[#354C2A] text-xs font-extrabold cursor-pointer"
            >
              <Download className="w-4 h-4" /> Template
            </button>
            <input
              ref={fileRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleImportFile}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#3A8455] hover:bg-[#2F6D45] text-white text-xs font-extrabold cursor-pointer"
            >
              <Upload className="w-4 h-4" /> Import Excel/CSV
            </button>
            <button
              type="button"
              onClick={openAdd}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#4E8F25] hover:bg-[#3F781C] text-white text-xs font-extrabold shadow-md shadow-[#4E8F25]/25 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Tambah Siswa
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="w-4 h-4 text-[#75886B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama atau NISN..."
              className="w-full pl-9 pr-4 py-2 rounded-full bg-[#F8FAF5] border border-[#D4E3C7] text-xs font-semibold"
            />
          </div>
          <select
            value={filterKelas}
            onChange={(e) => setFilterKelas(e.target.value)}
            className="px-4 py-2 rounded-full border border-[#D4E3C7] text-xs font-bold bg-[#F8FAF5]"
          >
            <option value="">Semua Kelas</option>
            {kelas.map((k) => (
              <option key={k.kelas_id} value={k.kelas_id}>Kelas {k.nama_kelas}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="bg-white/95 rounded-[2rem] p-4 sm:p-5 border border-[#D6E4C9] shadow-card overflow-x-auto">
        <table className="w-full text-xs text-left border-collapse min-w-[600px]">
          <thead>
            <tr className="bg-[#EEF4E8] text-[#2F4426]">
              <th className="px-3.5 py-2.5 rounded-l-2xl font-extrabold">Siswa</th>
              <th className="px-3.5 py-2.5 font-extrabold">NISN / Login</th>
              <th className="px-3.5 py-2.5 font-extrabold">Kelas</th>
              <th className="px-3.5 py-2.5 rounded-r-2xl font-extrabold text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EBF2E4]">
            {students.map((s) => {
              const av = getAvatarMeta(s.avatar);
              return (
                <tr key={s.user_id} className="hover:bg-[#F7FAF4]">
                  <td className="px-3.5 py-3">
                    <div className="flex items-center gap-2.5">
                      <span className={`w-9 h-9 rounded-full border-2 border-white shadow-xs flex items-center justify-center text-base ${av.bg}`}>
                        {av.emoji}
                      </span>
                      <span className="font-extrabold text-[#1E2E18]">{s.nama_lengkap}</span>
                    </div>
                  </td>
                  <td className="px-3.5 py-3 font-mono text-[#5B6F52]">{s.username}</td>
                  <td className="px-3.5 py-3">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#E8F2DF] text-[#356818] font-bold">
                      {s.nama_kelas ? `Kelas ${s.nama_kelas}` : '-'}
                    </span>
                  </td>
                  <td className="px-3.5 py-3 text-right space-x-1.5">
                    <button
                      onClick={() =>
                        setConfirmState({
                          title: 'Reset PIN Siswa?',
                          message: `Reset PIN ${s.nama_lengkap} kembali ke "1234"?`,
                          danger: false,
                          onConfirm: async () => {
                            try {
                              await onSaveUser({ ...s, pin: '1234', role: 'siswa' });
                              onToast?.(`PIN ${s.nama_lengkap} direset ke 1234.`, 'success');
                            } catch (err) {
                              onToast?.(err.message, 'error');
                            }
                          },
                        })
                      }
                      className="p-2 rounded-full bg-[#FFF3D1] hover:bg-[#FCE8B2] text-[#855A00] cursor-pointer"
                      title="Reset PIN ke 1234"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => openEdit(s)}
                      className="p-2 rounded-full bg-[#EEF4E8] hover:bg-[#E1ECDA] text-[#3B5231] cursor-pointer"
                      title="Edit"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() =>
                        setConfirmState({
                          title: 'Hapus Siswa?',
                          message: `Hapus akun siswa ${s.nama_lengkap}?`,
                          onConfirm: async () => {
                            try {
                              await onDeleteUser(s.user_id);
                              onToast?.('Siswa dihapus.', 'success');
                            } catch (err) {
                              onToast?.(err.message, 'error');
                            }
                          },
                        })
                      }
                      className="p-2 rounded-full bg-[#FCECE9] hover:bg-[#F8DFDA] text-[#B83E30] cursor-pointer"
                      title="Hapus"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={form.user_id ? 'Edit Siswa' : 'Tambah Siswa'} size="sm">
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-extrabold text-[#2F4426] mb-1">Nama Lengkap</label>
            <input
              type="text"
              required
              value={form.nama_lengkap}
              onChange={(e) => setForm({ ...form, nama_lengkap: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-2xl border border-[#D4E3C7] bg-white text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-extrabold text-[#2F4426] mb-1">NISN / Username</label>
            <input
              type="text"
              required
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-2xl border border-[#D4E3C7] bg-white text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-extrabold text-[#2F4426] mb-1">Kelas</label>
            <select
              value={form.kelas_id}
              onChange={(e) => setForm({ ...form, kelas_id: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-2xl border border-[#D4E3C7] bg-white text-sm"
            >
              <option value="">-- Pilih Kelas --</option>
              {kelas.map((k) => (
                <option key={k.kelas_id} value={k.kelas_id}>Kelas {k.nama_kelas}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-extrabold text-[#2F4426] mb-1">
              {form.user_id ? 'PIN Baru (kosongkan jika tidak diubah)' : 'PIN Masuk Siswa'}
            </label>
            <input
              type="text"
              required={!form.user_id}
              value={form.pin}
              onChange={(e) => setForm({ ...form, pin: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-2xl border border-[#D4E3C7] bg-white text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-full bg-[#EEF4E8] text-xs font-bold cursor-pointer">Batal</button>
            <button type="submit" className="px-5 py-2 rounded-full bg-[#4E8F25] text-white text-xs font-extrabold cursor-pointer">Simpan</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(confirmState)}
        title={confirmState?.title}
        message={confirmState?.message}
        danger={confirmState?.danger ?? true}
        onConfirm={confirmState?.onConfirm}
        onClose={() => setConfirmState(null)}
      />
    </div>
  );
}
