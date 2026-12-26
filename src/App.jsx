import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import {
  Home,
  BookOpenCheck,
  Trophy,
  FileText,
  UserCircle2,
  LayoutDashboard,
  ClipboardCheck,
  BarChart3,
  Printer,
  Settings,
  School,
  Users,
} from 'lucide-react';
import {
  apiRequest,
  clearCachedBootstrap,
  clearSession,
  getCachedBootstrap,
  getSavedSession,
  resetPreviewDB,
  saveSession,
  setCachedBootstrap,
} from './services/api';
import { getLocalTodayISO } from './constants/habits';
import LoginView from './components/LoginView';
import AppShell from './components/AppShell';
import Toast from './components/Toast';
import PosterLoadingScreen from './components/PosterLoadingScreen';

const SiswaDashboard = lazy(() => import('./views/siswa/SiswaDashboard'));
const JurnalFormView = lazy(() => import('./views/siswa/JurnalFormView'));
const RiwayatBadgeView = lazy(() => import('./views/siswa/RiwayatBadgeView'));
const SiswaRaporView = lazy(() => import('./views/siswa/SiswaRaporView'));
const SiswaProfilView = lazy(() => import('./views/siswa/SiswaProfilView'));

const GuruDashboard = lazy(() => import('./views/guru/GuruDashboard'));
const GuruPantauView = lazy(() => import('./views/guru/GuruPantauView'));
const GuruRekapView = lazy(() => import('./views/guru/GuruRekapView'));
const GuruExportView = lazy(() => import('./views/guru/GuruExportView'));

const AdminDashboard = lazy(() => import('./views/admin/AdminDashboard'));
const AdminPengaturanView = lazy(() => import('./views/admin/AdminPengaturanView'));
const AdminKelasGuruView = lazy(() => import('./views/admin/AdminKelasGuruView'));
const AdminSiswaView = lazy(() => import('./views/admin/AdminSiswaView'));
const AdminRekapView = lazy(() => import('./views/admin/AdminRekapView'));

const NAV_BY_ROLE = {
  siswa: [
    { id: 'beranda', label: 'Beranda', shortLabel: 'Beranda', icon: Home },
    { id: 'jurnal', label: 'Isi Jurnal', shortLabel: 'Jurnal', icon: BookOpenCheck },
    { id: 'riwayat', label: 'Riwayat & Lencana', shortLabel: 'Lencana', icon: Trophy },
    { id: 'rapor', label: 'Rapor Saya', shortLabel: 'Rapor', icon: FileText },
    { id: 'profil', label: 'Profil', shortLabel: 'Profil', icon: UserCircle2 },
  ],
  guru: [
    { id: 'dashboard', label: 'Dashboard Kelas', shortLabel: 'Beranda', icon: LayoutDashboard },
    { id: 'pantau', label: 'Pantau & Apresiasi', shortLabel: 'Pantau', icon: ClipboardCheck },
    { id: 'rekap', label: 'Rekap Bulanan', shortLabel: 'Rekap', icon: BarChart3 },
    { id: 'export', label: 'Export & Rapor PDF', shortLabel: 'Export', icon: Printer },
  ],
  admin: [
    { id: 'dashboard', label: 'Dashboard Sekolah', shortLabel: 'Beranda', icon: LayoutDashboard },
    { id: 'kelas_guru', label: 'Kelas & Guru', shortLabel: 'Kelas', icon: School },
    { id: 'siswa', label: 'Data Siswa', shortLabel: 'Siswa', icon: Users },
    { id: 'rekap', label: 'Rekap Sekolah', shortLabel: 'Rekap', icon: BarChart3 },
    { id: 'pengaturan', label: 'Pengaturan', shortLabel: 'Atur', icon: Settings },
  ],
};

export default function App() {
  const [session, setSession] = useState(() => getSavedSession());
  const initialCache = getCachedBootstrap(session?.user?.user_id);
  const [publicSchoolName, setPublicSchoolName] = useState(initialCache?.settings?.nama_sekolah || '');
  const [bootLoading, setBootLoading] = useState(Boolean(session && !initialCache));
  const [refreshing, setRefreshing] = useState(false);
  const [loginError, setLoginError] = useState('');
  const isLoggingInRef = useRef(false);
  const [loadingState, setLoadingState] = useState({
    active: false,
    progress: 20,
    message: 'Menyiapkan aplikasi...',
    user: null,
  });

  const [data, setData] = useState(
    initialCache || {
      user: null,
      settings: null,
      kelas: [],
      users: [],
      students: [],
      journals: [],
      apresiasi: [],
      waliKelas: '',
    }
  );

  const [activeTab, setActiveTab] = useState('beranda');
  const [jurnalInitialDate, setJurnalInitialDate] = useState(getLocalTodayISO());
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'info') => {
    setToast({ message, type, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  const loadBootstrap = useCallback(async (isRefresh = false, skipGlobalLoading = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else if (!skipGlobalLoading) {
      setBootLoading(true);
      setLoadingState((prev) => ({
        ...prev,
        active: true,
        progress: 30,
        message: 'Menghubungkan ke database sekolah...',
      }));
    }
    try {
      if (!isRefresh && !skipGlobalLoading) {
        setLoadingState((prev) => ({
          ...prev,
          progress: 65,
          message: 'Sinkronisasi data jurnal, kelas & bintang...',
        }));
      }
      const res = await apiRequest('getBootstrap');
      const nextData = {
        user: res.user,
        settings: res.settings,
        kelas: res.kelas || [],
        users: res.users || [],
        students: res.students || [],
        journals: res.journals || [],
        apresiasi: res.apresiasi || [],
        waliKelas: res.waliKelas || '',
      };
      setData(nextData);
      if (res.user?.user_id) {
        setCachedBootstrap(res.user.user_id, nextData);
      }
      if (res.settings?.nama_sekolah) setPublicSchoolName(res.settings.nama_sekolah);
      setActiveTab((prev) => {
        const nav = NAV_BY_ROLE[res.user.role] || [];
        return nav.some((n) => n.id === prev) ? prev : nav[0]?.id || '';
      });
      if (!isRefresh && !skipGlobalLoading) {
        setLoadingState({
          active: true,
          progress: 100,
          message: 'Siap! Membuka Beranda...',
          user: res.user,
        });
        await new Promise((r) => setTimeout(r, 260));
      }
    } catch (err) {
      showToast(err.message || 'Sesi berakhir. Silakan login ulang.', 'error');
      clearSession();
      clearCachedBootstrap();
      setSession(null);
    } finally {
      setBootLoading(false);
      setRefreshing(false);
      setLoadingState((prev) => ({ ...prev, active: false }));
    }
  }, [showToast]);

  // Ambil nama sekolah saat halaman login terbuka; jika sudah login gunakan cache dulu + sinkron di latar belakang
  useEffect(() => {
    if (!session) {
      apiRequest('getPublicSettings')
        .then((res) => {
          if (res?.settings?.nama_sekolah) setPublicSchoolName(res.settings.nama_sekolah);
        })
        .catch(() => {});
      return;
    }
    // Jika sedang menjalankan alur login terpadu, biarkan handleLogin yang mengontrol stage
    if (isLoggingInRef.current) return;

    const cached = getCachedBootstrap(session?.user?.user_id);
    if (cached) {
      setData(cached);
      setBootLoading(false);
      loadBootstrap(true, true);
    } else {
      loadBootstrap(false, false);
    }
  }, [session?.token, session?.user?.user_id, loadBootstrap]);

  const handleLogin = async (username, password) => {
    isLoggingInRef.current = true;
    setLoginError('');
    setLoadingState({
      active: true,
      progress: 18,
      message: 'Memverifikasi akun & PIN...',
      user: { username },
    });
    try {
      const res = await apiRequest('login', { username, password });
      const nextSession = { token: res.token, user: res.user };
      saveSession(nextSession);
      if (res.settings?.nama_sekolah) setPublicSchoolName(res.settings.nama_sekolah);

      setLoadingState({
        active: true,
        progress: 52,
        message: 'Login berhasil, menyiapkan profil...',
        user: res.user,
      });

      setSession(nextSession);
      setLoadingState({
        active: true,
        progress: 78,
        message: 'Sinkronisasi database jurnal & bintang...',
        user: res.user,
      });

      const bootRes = await apiRequest('getBootstrap');
      const nextData = {
        user: bootRes.user,
        settings: bootRes.settings,
        kelas: bootRes.kelas || [],
        users: bootRes.users || [],
        students: bootRes.students || [],
        journals: bootRes.journals || [],
        apresiasi: bootRes.apresiasi || [],
        waliKelas: bootRes.waliKelas || '',
      };
      setData(nextData);
      if (bootRes.user?.user_id) setCachedBootstrap(bootRes.user.user_id, nextData);
      if (bootRes.settings?.nama_sekolah) setPublicSchoolName(bootRes.settings.nama_sekolah);

      const defaultNav = NAV_BY_ROLE[bootRes.user.role]?.[0]?.id || 'beranda';
      setActiveTab(defaultNav);

      setLoadingState({
        active: true,
        progress: 100,
        message: 'Beranda siap dibuka!',
        user: bootRes.user,
      });
      await new Promise((r) => setTimeout(r, 320));
      setLoadingState((prev) => ({ ...prev, active: false }));
      isLoggingInRef.current = false;
      showToast(`Selamat datang, ${bootRes.user.nama_lengkap}!`, 'success');
    } catch (err) {
      isLoggingInRef.current = false;
      clearSession();
      setSession(null);
      setLoadingState((prev) => ({ ...prev, active: false }));
      const msg = err.message || 'Gagal masuk. Periksa kembali akun Anda.';
      setLoginError(msg);
      throw err;
    }
  };

  const handleLogout = async () => {
    try {
      await apiRequest('logout');
    } catch {
      // abaikan error logout jaringan
    }
    clearSession();
    clearCachedBootstrap();
    setSession(null);
    setData({ user: null, settings: null, kelas: [], users: [], students: [], journals: [], apresiasi: [], waliKelas: '' });
  };

  // Actions dengan update cache lokal agar terasa instan
  const handleSaveJournal = async (payload) => {
    const res = await apiRequest('saveJournal', payload);
    if (res?.journal) {
      setData((prev) => {
        const filtered = (prev.journals || []).filter((j) => j.tanggal !== res.journal.tanggal);
        const next = {
          ...prev,
          journals: [res.journal, ...filtered].sort((a, b) => b.tanggal.localeCompare(a.tanggal)),
        };
        if (prev.user?.user_id) setCachedBootstrap(prev.user.user_id, next);
        return next;
      });
    } else {
      await loadBootstrap(true);
    }
  };

  const handleUpdateProfile = async (payload) => {
    const res = await apiRequest('updateProfile', payload);
    if (res?.user) {
      setData((prev) => {
        const next = { ...prev, user: res.user };
        if (res.user?.user_id) setCachedBootstrap(res.user.user_id, next);
        return next;
      });
      const cur = getSavedSession();
      if (cur) saveSession({ ...cur, user: res.user });
    }
  };

  const handleSaveApresiasi = async (payload) => {
    const res = await apiRequest('saveApresiasi', payload);
    if (res?.apresiasi) {
      setData((prev) => {
        const next = { ...prev, apresiasi: [res.apresiasi, ...(prev.apresiasi || [])] };
        if (prev.user?.user_id) setCachedBootstrap(prev.user.user_id, next);
        return next;
      });
    } else {
      await loadBootstrap(true);
    }
  };

  const handleSaveSettings = async (payload) => {
    await apiRequest('saveSettings', payload);
    await loadBootstrap(true);
  };

  const handleSaveKelas = async (payload) => {
    await apiRequest('saveKelas', payload);
    await loadBootstrap(true);
  };

  const handleDeleteKelas = async (kelas_id) => {
    await apiRequest('deleteKelas', { kelas_id });
    await loadBootstrap(true);
  };

  const handleSaveUser = async (payload) => {
    await apiRequest('saveUser', payload);
    await loadBootstrap(true);
  };

  const handleDeleteUser = async (user_id) => {
    await apiRequest('deleteUser', { user_id });
    await loadBootstrap(true);
  };

  const handleImportStudents = async (rows) => {
    const res = await apiRequest('importStudents', { rows });
    await loadBootstrap(true);
    return res;
  };

  const handleResetDemo = async () => {
    resetPreviewDB();
    await loadBootstrap(true);
    showToast('Data preview direset ke kondisi awal.', 'info');
  };

  if (loadingState.active) {
    return (
      <PosterLoadingScreen
        progress={loadingState.progress}
        message={loadingState.message}
        user={loadingState.user || session?.user}
        schoolName={data.settings?.nama_sekolah || publicSchoolName || 'SD Negeri Harapan Nusantara'}
        tahunAjaran={data.settings?.tahun_ajaran}
      />
    );
  }

  if (!session) {
    return (
      <>
        <LoginView schoolName={publicSchoolName} onLogin={handleLogin} externalError={loginError} />
        <Toast toast={toast} onClose={() => setToast(null)} />
      </>
    );
  }

  if (bootLoading || !data.user) {
    return (
      <div className="min-h-[100dvh] botanical-canvas flex flex-col items-center justify-center gap-3 p-6">
        <div className="w-14 h-14 rounded-3xl bg-gradient-to-br from-[#6EB83D] to-[#44851D] flex items-center justify-center shadow-lg">
          <span className="w-6 h-6 rounded-full border-3 border-white border-t-transparent animate-spin" />
        </div>
        <p className="text-sm font-extrabold text-[#1E2E18] font-display">
          Menyegarkan data jurnal...
        </p>
      </div>
    );
  }

  const navItems = NAV_BY_ROLE[data.user.role] || [];
  const fabTabId =
    data.user.role === 'siswa'
      ? 'jurnal'
      : data.user.role === 'guru'
        ? 'pantau'
        : 'siswa';

  const renderContent = () => {
    if (data.user.role === 'siswa') {
      switch (activeTab) {
        case 'jurnal':
          return (
            <JurnalFormView
              settings={data.settings}
              journals={data.journals}
              initialDate={jurnalInitialDate}
              onSaveJournal={handleSaveJournal}
              onToast={showToast}
            />
          );
        case 'riwayat':
          return <RiwayatBadgeView journals={data.journals} apresiasi={data.apresiasi} />;
        case 'rapor':
          return (
            <SiswaRaporView
              user={data.user}
              waliKelas={data.waliKelas}
              settings={data.settings}
              journals={data.journals}
              apresiasi={data.apresiasi}
            />
          );
        case 'profil':
          return (
            <SiswaProfilView
              user={data.user}
              onUpdateProfile={handleUpdateProfile}
              onToast={showToast}
            />
          );
        default:
          return (
            <SiswaDashboard
              user={data.user}
              settings={data.settings}
              journals={data.journals}
              apresiasi={data.apresiasi}
              onGoToJurnal={(dateISO) => {
                setJurnalInitialDate(dateISO || getLocalTodayISO());
                setActiveTab('jurnal');
              }}
              onGoToBadges={() => setActiveTab('riwayat')}
              onGoToRapor={() => setActiveTab('rapor')}
            />
          );
      }
    }

    if (data.user.role === 'guru') {
      switch (activeTab) {
        case 'pantau':
          return (
            <GuruPantauView
              students={data.students}
              journals={data.journals}
              apresiasi={data.apresiasi}
              onSaveApresiasi={handleSaveApresiasi}
              onToast={showToast}
            />
          );
        case 'rekap':
          return (
            <GuruRekapView
              user={data.user}
              students={data.students}
              journals={data.journals}
              apresiasi={data.apresiasi}
            />
          );
        case 'export':
          return (
            <GuruExportView
              user={data.user}
              settings={data.settings}
              students={data.students}
              journals={data.journals}
              apresiasi={data.apresiasi}
            />
          );
        default:
          return (
            <GuruDashboard
              user={data.user}
              students={data.students}
              journals={data.journals}
              apresiasi={data.apresiasi}
              onGoPantau={() => setActiveTab('pantau')}
            />
          );
      }
    }

    // Admin / Kepala Sekolah
    switch (activeTab) {
      case 'kelas_guru':
        return (
          <AdminKelasGuruView
            kelas={data.kelas}
            users={data.users}
            onSaveKelas={handleSaveKelas}
            onDeleteKelas={handleDeleteKelas}
            onSaveUser={handleSaveUser}
            onDeleteUser={handleDeleteUser}
            onToast={showToast}
          />
        );
      case 'siswa':
        return (
          <AdminSiswaView
            kelas={data.kelas}
            users={data.users}
            onSaveUser={handleSaveUser}
            onDeleteUser={handleDeleteUser}
            onImportStudents={handleImportStudents}
            onToast={showToast}
          />
        );
      case 'rekap':
        return (
          <AdminRekapView
            settings={data.settings}
            kelas={data.kelas}
            users={data.users}
            journals={data.journals}
            apresiasi={data.apresiasi}
          />
        );
      case 'pengaturan':
        return (
          <AdminPengaturanView
            settings={data.settings}
            onSaveSettings={handleSaveSettings}
            onResetDemo={handleResetDemo}
            onToast={showToast}
          />
        );
      default:
        return (
          <AdminDashboard
            settings={data.settings}
            kelas={data.kelas}
            users={data.users}
            journals={data.journals}
          />
        );
    }
  };

  const fabLabel =
    data.user.role === 'siswa'
      ? 'Jurnal'
      : data.user.role === 'guru'
        ? 'Pantau'
        : 'Siswa';

  return (
    <>
      <AppShell
        user={data.user}
        schoolName={data.settings?.nama_sekolah}
        navItems={navItems}
        activeTab={activeTab}
        fabTabId={fabTabId}
        fabLabel={fabLabel}
        onSelectTab={setActiveTab}
        onLogout={handleLogout}
        onRefresh={() => loadBootstrap(true)}
        refreshing={refreshing}
      >
        <Suspense
          fallback={
            <div className="min-h-[55dvh] flex flex-col items-center justify-center gap-3 p-6">
              <div className="w-11 h-11 rounded-2xl bg-[#E8F2DF] border border-[#CFE1BE] flex items-center justify-center">
                <span className="w-5 h-5 rounded-full border-2 border-[#4E8F25] border-t-transparent animate-spin" />
              </div>
              <p className="text-xs font-extrabold text-[#4E6444]">Membuka halaman...</p>
            </div>
          }
        >
          {renderContent()}
        </Suspense>
      </AppShell>
      <Toast toast={toast} onClose={() => setToast(null)} />
    </>
  );
}
