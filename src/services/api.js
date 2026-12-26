import { getAppConfig } from './config';
import { createSeedDatabase } from './dummyData';
import {
  computeJournalSummary,
  getLocalTodayISO,
  isDateAllowedForStudent,
} from '../constants/habits';

const PREVIEW_DB_KEY = 'jurnal_7kaih_preview_db_v1';
const SESSION_KEY = 'jurnal_7kaih_session_v1';
const BOOT_CACHE_KEY = 'jurnal_7kaih_boot_cache_v1';

/* ------------------------------------------------------------------ */
/*  Session & Stale-While-Revalidate Cache helpers                     */
/* ------------------------------------------------------------------ */
export function getCachedBootstrap(userId) {
  if (!userId) return null;
  try {
    const raw = localStorage.getItem(BOOT_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.userId !== userId || !parsed?.data) return null;
    return parsed.data;
  } catch {
    return null;
  }
}

export function setCachedBootstrap(userId, data) {
  if (!userId || !data) return;
  try {
    localStorage.setItem(
      BOOT_CACHE_KEY,
      JSON.stringify({ userId, savedAt: Date.now(), data })
    );
  } catch {
    // ignore storage quota errors
  }
}

export function clearCachedBootstrap() {
  try {
    localStorage.removeItem(BOOT_CACHE_KEY);
  } catch {
    // ignore
  }
}
export function getSavedSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveSession(session) {
  try {
    if (!session) localStorage.removeItem(SESSION_KEY);
    else localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // ignore storage quota errors
  }
}

export function clearSession() {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore
  }
}

/* ------------------------------------------------------------------ */
/*  Local Preview Store (`IS_PREVIEW: true`)                           */
/* ------------------------------------------------------------------ */
function loadPreviewDB() {
  try {
    const raw = localStorage.getItem(PREVIEW_DB_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // fallback to seed
  }
  const seed = createSeedDatabase();
  savePreviewDB(seed);
  return seed;
}

function savePreviewDB(db) {
  try {
    localStorage.setItem(PREVIEW_DB_KEY, JSON.stringify(db));
  } catch (err) {
    console.warn('Gagal menyimpan DB preview:', err);
  }
}

export function resetPreviewDB() {
  const seed = createSeedDatabase();
  savePreviewDB(seed);
  return seed;
}

function sanitizeUser(user, kelasList = []) {
  const { pin, password_hash, ...safe } = user;
  const kls = kelasList.find((k) => k.kelas_id === safe.kelas_id);
  return {
    ...safe,
    nama_kelas: kls ? kls.nama_kelas : '',
    tingkat: kls ? kls.tingkat : null,
  };
}

function genId(prefix) {
  return `${prefix}-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

/* ------------------------------------------------------------------ */
/*  Transport GAS (Anti-CORS: text/plain JSON POST)                    */
/* ------------------------------------------------------------------ */
async function callGAS(action, payload = {}) {
  const cfg = getAppConfig();
  if (!cfg.IS_CONNECTED) {
    throw new Error('URL Google Apps Script belum diatur pada public/config.js.');
  }
  const session = getSavedSession();
  const body = JSON.stringify({
    action,
    token: session?.token || '',
    payload,
  });

  const res = await fetch(cfg.GAS_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body,
    redirect: 'follow',
  });

  if (!res.ok) {
    throw new Error(`Koneksi ke server gagal (HTTP ${res.status}).`);
  }

  let data;
  try {
    data = await res.json();
  } catch {
    throw new Error('Respons server Google Apps Script bukan JSON valid.');
  }

  if (!data || data.ok === false) {
    throw new Error(data?.message || 'Terjadi kesalahan di server.');
  }

  return data.data;
}

/* ------------------------------------------------------------------ */
/*  Universal Dispatcher                                               */
/* ------------------------------------------------------------------ */
export async function apiRequest(action, payload = {}) {
  const cfg = getAppConfig();
  if (cfg.IS_CONNECTED) {
    return callGAS(action, payload);
  }
  // Simulasi latency kecil supaya transisi loading terlihat natural
  await new Promise((r) => setTimeout(r, 120));
  return handlePreviewAction(action, payload);
}

function handlePreviewAction(action, payload = {}) {
  const db = loadPreviewDB();
  const session = getSavedSession();
  const settings = db.settings;

  switch (action) {
    case 'getPublicSettings': {
      return { settings };
    }

    case 'login': {
      const username = String(payload.username || '').trim().toLowerCase();
      const pin = String(payload.password || '').trim();
      const found = db.users.find(
        (u) => u.username.toLowerCase() === username && u.status_aktif !== false
      );
      if (!found || String(found.pin) !== pin) {
        throw new Error('Username/NISN atau PIN/Password salah.');
      }
      const token = `PREVIEW-${genId('TOK')}`;
      const safeUser = sanitizeUser(found, db.kelas);
      return {
        token,
        user: safeUser,
        settings,
      };
    }

    case 'logout': {
      return { loggedOut: true };
    }

    case 'getBootstrap': {
      const userId = session?.user?.user_id;
      const activeUser = db.users.find((u) => u.user_id === userId);
      if (!activeUser) throw new Error('Sesi berakhir, silakan login kembali.');
      const safeUser = sanitizeUser(activeUser, db.kelas);

      const result = {
        user: safeUser,
        settings,
        kelas: db.kelas.map((k) => ({
          ...k,
          wali_nama: db.users.find((u) => u.user_id === k.wali_kelas_id)?.nama_lengkap || '-',
          jumlah_siswa: db.users.filter((u) => u.role === 'siswa' && u.kelas_id === k.kelas_id && u.status_aktif !== false).length,
        })),
      };

      if (safeUser.role === 'siswa') {
        result.journals = db.jurnal
          .filter((j) => j.user_id === safeUser.user_id)
          .sort((a, b) => b.tanggal.localeCompare(a.tanggal));
        result.apresiasi = db.apresiasi
          .filter((a) => a.siswa_id === safeUser.user_id)
          .sort((a, b) => b.created_at.localeCompare(a.created_at));
        result.waliKelas =
          db.users.find(
            (u) => u.user_id === db.kelas.find((k) => k.kelas_id === safeUser.kelas_id)?.wali_kelas_id
          )?.nama_lengkap || 'Wali Kelas';
      } else if (safeUser.role === 'guru') {
        const kelasIds = db.kelas
          .filter((k) => k.wali_kelas_id === safeUser.user_id || k.kelas_id === safeUser.kelas_id)
          .map((k) => k.kelas_id);
        const students = db.users
          .filter((u) => u.role === 'siswa' && kelasIds.includes(u.kelas_id) && u.status_aktif !== false)
          .map((u) => sanitizeUser(u, db.kelas))
          .sort((a, b) => a.nama_lengkap.localeCompare(b.nama_lengkap));
        const studentIds = new Set(students.map((s) => s.user_id));
        result.students = students;
        result.journals = db.jurnal
          .filter((j) => studentIds.has(j.user_id))
          .sort((a, b) => b.tanggal.localeCompare(a.tanggal));
        result.apresiasi = db.apresiasi
          .filter((a) => studentIds.has(a.siswa_id))
          .sort((a, b) => b.created_at.localeCompare(a.created_at));
      } else if (safeUser.role === 'admin') {
        result.users = db.users.map((u) => sanitizeUser(u, db.kelas));
        result.students = result.users.filter((u) => u.role === 'siswa');
        result.journals = [...db.jurnal].sort((a, b) => b.tanggal.localeCompare(a.tanggal));
        result.apresiasi = [...db.apresiasi].sort((a, b) => b.created_at.localeCompare(a.created_at));
      }

      return result;
    }

    case 'saveJournal': {
      const userId = session?.user?.user_id;
      const activeUser = db.users.find((u) => u.user_id === userId);
      if (!activeUser || activeUser.role !== 'siswa') {
        throw new Error('Hanya siswa yang dapat menyimpan jurnal harian.');
      }

      const maxBack = Number(settings.max_backdate_days ?? 2);
      const starsPerHabit = Number(settings.stars_per_habit ?? 2);
      const tanggal = String(payload.tanggal || getLocalTodayISO());

      if (!isDateAllowedForStudent(tanggal, maxBack)) {
        throw new Error(`Tanggal pengisian hanya diperbolehkan hari ini hingga ${maxBack} hari yang lalu.`);
      }

      const detail = payload.detail || {};
      const summary = computeJournalSummary(detail, starsPerHabit);
      const existingIdx = db.jurnal.findIndex(
        (j) => j.user_id === activeUser.user_id && j.tanggal === tanggal
      );

      let fotoUrl = existingIdx >= 0 ? db.jurnal[existingIdx].foto_belajar_url || '' : '';
      // HANYA terima foto jika Gemar Belajar dicentang
      if (payload.removePhoto) {
        fotoUrl = '';
      } else if (payload.fotoBelajar?.dataUrl && detail.gemar_belajar?.done) {
        fotoUrl = payload.fotoBelajar.dataUrl;
      } else if (!detail.gemar_belajar?.done) {
        fotoUrl = '';
      }

      const checkedByParent = Boolean(payload.checked_by_parent);
      const nowISO = new Date().toISOString();
      const record = {
        jurnal_id: existingIdx >= 0 ? db.jurnal[existingIdx].jurnal_id : `JRN-${activeUser.user_id}-${tanggal}`,
        tanggal,
        user_id: activeUser.user_id,
        kelas_id: activeUser.kelas_id,
        tahun_ajaran: settings.tahun_ajaran,
        detail,
        jml_selesai: summary.jml_selesai,
        poin_harian: summary.poin_harian,
        foto_belajar_url: fotoUrl,
        checked_by_parent: checkedByParent,
        parent_note: checkedByParent ? String(payload.parent_note || '').trim() : '',
        checked_by_parent_at: checkedByParent
          ? existingIdx >= 0 && db.jurnal[existingIdx].checked_by_parent_at
            ? db.jurnal[existingIdx].checked_by_parent_at
            : nowISO
          : '',
        updated_at: nowISO,
      };

      if (existingIdx >= 0) db.jurnal[existingIdx] = record;
      else db.jurnal.push(record);

      savePreviewDB(db);
      return { journal: record };
    }

    case 'updateProfile': {
      const userId = session?.user?.user_id;
      const idx = db.users.findIndex((u) => u.user_id === userId);
      if (idx < 0) throw new Error('Pengguna tidak ditemukan.');
      if (payload.avatar) db.users[idx].avatar = payload.avatar;
      if (payload.newPin) {
        if (String(payload.oldPin || '') !== String(db.users[idx].pin)) {
          throw new Error('PIN/Password lama tidak sesuai.');
        }
        if (String(payload.newPin).length < 4) {
          throw new Error('PIN/Password baru minimal 4 karakter.');
        }
        db.users[idx].pin = String(payload.newPin);
      }
      savePreviewDB(db);
      return { user: sanitizeUser(db.users[idx], db.kelas) };
    }

    case 'saveApresiasi': {
      const userId = session?.user?.user_id;
      const guru = db.users.find((u) => u.user_id === userId);
      if (!guru || (guru.role !== 'guru' && guru.role !== 'admin')) {
        throw new Error('Akses ditolak.');
      }
      const record = {
        apresiasi_id: genId('APR'),
        tanggal: String(payload.tanggal || getLocalTodayISO()),
        siswa_id: String(payload.siswa_id),
        guru_id: guru.user_id,
        guru_nama: guru.nama_lengkap,
        stiker: String(payload.stiker || 'hebat'),
        catatan: String(payload.catatan || '').trim(),
        bonus_poin: Math.max(0, Math.min(20, Number(payload.bonus_poin || 0))),
        created_at: new Date().toISOString(),
      };
      if (!record.catatan) throw new Error('Catatan apresiasi tidak boleh kosong.');
      db.apresiasi.unshift(record);
      savePreviewDB(db);
      return { apresiasi: record };
    }

    case 'saveSettings': {
      db.settings = {
        ...db.settings,
        ...payload,
        max_backdate_days: Math.max(0, Math.min(14, Number(payload.max_backdate_days ?? db.settings.max_backdate_days))),
        stars_per_habit: Math.max(1, Math.min(10, Number(payload.stars_per_habit ?? db.settings.stars_per_habit))),
      };
      savePreviewDB(db);
      return { settings: db.settings };
    }

    case 'saveKelas': {
      if (payload.kelas_id) {
        const idx = db.kelas.findIndex((k) => k.kelas_id === payload.kelas_id);
        if (idx >= 0) {
          db.kelas[idx] = { ...db.kelas[idx], ...payload };
        }
      } else {
        const newKls = {
          kelas_id: genId('KLS'),
          nama_kelas: String(payload.nama_kelas || '').trim(),
          tingkat: Number(payload.tingkat || 1),
          wali_kelas_id: String(payload.wali_kelas_id || ''),
          tahun_ajaran: db.settings.tahun_ajaran,
        };
        if (!newKls.nama_kelas) throw new Error('Nama kelas wajib diisi.');
        db.kelas.push(newKls);
      }
      savePreviewDB(db);
      return { kelas: db.kelas };
    }

    case 'deleteKelas': {
      const targetId = payload.kelas_id;
      const hasStudents = db.users.some((u) => u.role === 'siswa' && u.kelas_id === targetId);
      if (hasStudents) {
        throw new Error('Kelas tidak bisa dihapus karena masih memiliki siswa.');
      }
      db.kelas = db.kelas.filter((k) => k.kelas_id !== targetId);
      savePreviewDB(db);
      return { deleted: targetId };
    }

    case 'saveUser': {
      const username = String(payload.username || '').trim();
      const nama = String(payload.nama_lengkap || '').trim();
      if (!username || !nama) throw new Error('Username/NISN dan nama lengkap wajib diisi.');

      if (payload.user_id) {
        const idx = db.users.findIndex((u) => u.user_id === payload.user_id);
        if (idx < 0) throw new Error('User tidak ditemukan.');
        const dup = db.users.find(
          (u) => u.user_id !== payload.user_id && u.username.toLowerCase() === username.toLowerCase()
        );
        if (dup) throw new Error('Username/NISN sudah dipakai akun lain.');
        db.users[idx] = {
          ...db.users[idx],
          username,
          nama_lengkap: nama,
          nip: payload.nip ?? db.users[idx].nip,
          role: payload.role || db.users[idx].role,
          kelas_id: payload.kelas_id ?? db.users[idx].kelas_id,
          avatar: payload.avatar || db.users[idx].avatar,
          status_aktif: payload.status_aktif !== undefined ? Boolean(payload.status_aktif) : db.users[idx].status_aktif,
        };
        if (payload.pin) db.users[idx].pin = String(payload.pin);
        savePreviewDB(db);
        return { user: sanitizeUser(db.users[idx], db.kelas) };
      }

      const dup = db.users.find((u) => u.username.toLowerCase() === username.toLowerCase());
      if (dup) throw new Error('Username/NISN sudah terdaftar.');

      const newUser = {
        user_id: genId(payload.role === 'guru' ? 'USR-G' : payload.role === 'admin' ? 'USR-A' : 'USR-S'),
        username,
        pin: String(payload.pin || '1234'),
        nama_lengkap: nama,
        nip: payload.nip || '',
        role: payload.role || 'siswa',
        kelas_id: payload.kelas_id || '',
        avatar: payload.avatar || 'star',
        status_aktif: true,
      };
      db.users.push(newUser);
      savePreviewDB(db);
      return { user: sanitizeUser(newUser, db.kelas) };
    }

    case 'deleteUser': {
      if (payload.user_id === session?.user?.user_id) {
        throw new Error('Tidak dapat menghapus akun sendiri.');
      }
      db.users = db.users.filter((u) => u.user_id !== payload.user_id);
      savePreviewDB(db);
      return { deleted: payload.user_id };
    }

    case 'importStudents': {
      const rows = Array.isArray(payload.rows) ? payload.rows : [];
      if (rows.length === 0) throw new Error('Tidak ada baris data siswa untuk diimpor.');
      let added = 0;
      let skipped = 0;
      for (const r of rows) {
        const username = String(r.username || r.NISN || r.nisn || '').trim();
        const nama = String(r.nama_lengkap || r.Nama || r.nama || '').trim();
        const kelasName = String(r.kelas || r.Kelas || '').trim();
        const pin = String(r.pin || r.PIN || '1234').trim();
        const avatar = String(r.avatar || 'star').trim();
        if (!username || !nama) {
          skipped += 1;
          continue;
        }
        if (db.users.some((u) => u.username.toLowerCase() === username.toLowerCase())) {
          skipped += 1;
          continue;
        }
        const kls = db.kelas.find((k) => k.nama_kelas.toLowerCase() === kelasName.toLowerCase());
        db.users.push({
          user_id: genId('USR-S'),
          username,
          pin: pin || '1234',
          nama_lengkap: nama,
          role: 'siswa',
          kelas_id: kls ? kls.kelas_id : '',
          avatar,
          status_aktif: true,
        });
        added += 1;
      }
      savePreviewDB(db);
      return { added, skipped };
    }

    default:
      throw new Error(`Aksi API tidak dikenal: ${action}`);
  }
}
