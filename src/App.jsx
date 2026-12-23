import React, { useCallback, useEffect, useState } from 'react';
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
  Loader2,
} from 'lucide-react';
import {
  apiRequest,
  clearSession,
  getSavedSession,
  resetPreviewDB,
  saveSession,
} from './services/api';
import { getLocalTodayISO } from './constants/habits';
import LoginView from './components/LoginView';
import AppShell from './components/AppShell';
import Toast from './components/Toast';

import SiswaDashboard from './views/siswa/SiswaDashboard';
import JurnalFormView from './views/siswa/JurnalFormView';
import RiwayatBadgeView from './views/siswa/RiwayatBadgeView';
import SiswaRaporView from './views/siswa/SiswaRaporView';
import SiswaProfilView from './views/siswa/SiswaProfilView';

import GuruDashboard from './views/guru/GuruDashboard';
import GuruPantauView from './views/guru/GuruPantauView';
import GuruRekapView from './views/guru/GuruRekapView';
import GuruExportView from './views/guru/GuruExportView';

import AdminDashboard from './views/admin/AdminDashboard';
import AdminPengaturanView from './views/admin/AdminPengaturanView';
import AdminKelasGuruView from './views/admin/AdminKelasGuruView';
import AdminSiswaView from './views/admin/AdminSiswaView';
import AdminRekapView from './views/admin/AdminRekapView';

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
  const [publicSchoolName, setPublicSchoolName] = useState('');
  const [bootLoading, setBootLoading] = useState(Boolean(getSavedSession()));
  const [refreshing, setRefreshing] = useState(false);

  const [data, setData] = useState({
    user: null,
    settings: null,
    kelas: [],
    users: [],
    students: [],
    journals: [],
    apresiasi: [],
    waliKelas: '',
  });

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

  const loadBootstrap = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setBootLoading(true);
    try {
      const res = await apiRequest('getBootstrap');
      setData((prev) => ({
        ...prev,
        user: res.user,
        settings: res.settings,
        kelas: res.kelas || [],
        users: res.users || [],
        students: res.students || [],
        journals: res.journals || [],
        apresiasi: res.apresiasi || [],
        waliKelas: res.waliKelas || '',
      }));
      if (res.settings?.nama_sekolah) setPublicSchoolName(res.settings.nama_sekolah);
      setActiveTab((prev) => {
        const nav = NAV_BY_ROLE[res.user.role] || [];
        return nav.some((n) => n.id === prev) ? prev : nav[0]?.id || '';
      });
    } catch (err) {
      showToast(err.message || 'Sesi berakhir. Silakan login ulang.', 'error');
      clearSession();
      setSession(null);
    } finally {
      setBootLoading(false);
      setRefreshing(false);
    }
  }, [showToast]);

  // Ambil nama sekolah saat halaman login terbuka
  useEffect(() => {
    if (!session) {
      apiRequest('getPublicSettings')
        .then((res) => {
          if (res?.settings?.nama_sekolah) setPublicSchoolName(res.settings.nama_sekolah);
        })
        .catch(() => {});
      return;
    }
    loadBootstrap(false);
  }, [session?.token, loadBootstrap]);

  const handleLogin = async (username, password) => {
    const res = await apiRequest('login', { username, password });
    const nextSession = { token: res.token, user: res.user };
    saveSession(nextSession);
    setSession(nextSession);
    if (res.settings?.nama_sekolah) setPublicSchoolName(res.settings.nama_sekolah);
    const defaultNav = NAV_BY_ROLE[res.user.role]?.[0]?.id || 'beranda';
    setActiveTab(defaultNav);
    showToast(`Selamat datang, ${res.user.nama_lengkap}!`, 'success');
  };

  const handleLogout = async () => {
    try {
      await apiRequest('logout');
    } catch {
      // abaikan error logout jaringan
    }
    clearSession();
    setSession(null);
    setData({ user: null, settings: null, kelas: [], users: [], students: [], journals: [], apresiasi: [], waliKelas: '' });
  };

  // Actions
  const handleSaveJournal = async (payload) => {
    await apiRequest('saveJournal', payload);
    await loadBootstrap(true);
  };

  const handleUpdateProfile = async (payload) => {
    const res = await apiRequest('updateProfile', payload);
    if (res?.user) {
      setData((prev) => ({ ...prev, user: res.user }));
      const cur = getSavedSession();
      if (cur) saveSession({ ...cur, user: res.user });
    }
  };

  const handleSaveApresiasi = async (payload) => {
    await apiRequest('saveApresiasi', payload);
    await loadBootstrap(true);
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

  if (!session) {
    return (
      <>
        <LoginView schoolName={publicSchoolName} onLogin={handleLogin} />
        <Toast toast={toast} onClose={() => setToast(null)} />
      </>
    );
  }

  if (bootLoading || !data.user) {
    return (
      <div className="min-h-screen botanical-canvas flex flex-col items-center justify-center gap-3 p-6">
        <div className="w-14 h-14 rounded-3xl bg-gradient-to-br from-[#6EB83D] to-[#44851D] text-white flex items-center justify-center shadow-lg">
          <Loader2 className="w-7 h-7 animate-spin" />
        </div>
        <p className="text-sm font-extrabold text-[#1E2E18] font-display">Memuat Jurnal 7 Kebiasaan...</p>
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

  return (
    <>
      <AppShell
        user={data.user}
        schoolName={data.settings?.nama_sekolah}
        navItems={navItems}
        activeTab={activeTab}
        fabTabId={fabTabId}
        onSelectTab={setActiveTab}
        onLogout={handleLogout}
        onRefresh={() => loadBootstrap(true)}
        refreshing={refreshing}
      >
        {renderContent()}
      </AppShell>
      <Toast toast={toast} onClose={() => setToast(null)} />
    </>
  );
}
