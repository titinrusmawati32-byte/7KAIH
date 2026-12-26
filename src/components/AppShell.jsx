import React from 'react';
import { LogOut, Leaf, RefreshCw, Plus } from 'lucide-react';
import { getAvatarMeta } from '../constants/habits';
import { getAppConfig } from '../services/config';

export default function AppShell({
  user,
  schoolName,
  navItems = [],
  activeTab,
  fabTabId,
  fabLabel = 'Aksi',
  onSelectTab,
  onLogout,
  onRefresh,
  refreshing = false,
  children,
}) {
  const avatar = getAvatarMeta(user?.avatar);
  const cfg = getAppConfig();
  const roleBadge = {
    siswa: { label: `Siswa • Kelas ${user?.nama_kelas || '-'}`, cls: 'bg-[#E8F2DF] text-[#356818]' },
    guru: { label: `Wali Kelas ${user?.nama_kelas || '-'}`, cls: 'bg-[#FFF3D1] text-[#855A00]' },
    admin: { label: 'Admin / Kepala Sekolah', cls: 'bg-[#ECE3FA] text-[#533880]' },
  }[user?.role] || { label: user?.role, cls: 'bg-[#EEF2EB] text-[#4C5F44]' };

  // Susun item mobile bottom nav secara simetris (2 kiri + '+' tengah + 2 kanan)
  const nonFabItems = navItems.filter((item) => item.id !== fabTabId);
  const leftMobile = nonFabItems.slice(0, 2);
  const rightMobile = nonFabItems.slice(2, 4);

  return (
    <div className="min-h-[100dvh] flex flex-col md:flex-row botanical-canvas overflow-x-hidden">
      {/* Desktop Botanical Sidebar */}
      <aside className="no-print hidden md:flex md:flex-col md:w-64 lg:w-72 bg-white/95 border-r border-[#DCE8D1] shrink-0 sticky top-0 h-screen">
        <div className="p-5 border-b border-[#E7EFE0]">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#6EB83D] to-[#44851D] text-white flex items-center justify-center shadow-md shadow-[#4E8F25]/25 shrink-0">
              <Leaf className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <h1 className="text-base font-black text-[#1E2E18] font-display leading-tight truncate">
                Jurnal 7 Kebiasaan
              </h1>
              <p className="text-[11px] font-bold text-[#4E8F25] truncate">
                {schoolName || cfg.DEFAULT_SCHOOL_NAME}
              </p>
            </div>
          </div>
          {!cfg.IS_CONNECTED && (
            <div className="mt-3 px-2.5 py-1 rounded-full bg-[#FFF6DC] border border-[#F0DCA0] text-[10px] font-extrabold text-[#7D5800] text-center">
              MODE PREVIEW • DATA CONTOH
            </div>
          )}
        </div>

        <nav className="flex-1 p-3.5 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#559C2A] text-white shadow-md shadow-[#559C2A]/30'
                    : 'text-[#506447] hover:bg-[#F0F6EA] hover:text-[#1E2E18]'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#E7EFE0] space-y-3">
          <div className="flex items-center gap-3 p-2.5 rounded-2xl bg-[#F3F8EE] border border-[#DCE8D1]">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-xl shrink-0 border-2 border-white shadow-sm ${avatar.bg}`}>
              {avatar.emoji}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-extrabold text-[#1E2E18] truncate">{user?.nama_lengkap}</p>
              <span className={`inline-block mt-0.5 px-2 py-0.5 rounded-full text-[10px] font-extrabold ${roleBadge.cls}`}>
                {roleBadge.label}
              </span>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={onRefresh}
              disabled={refreshing}
              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-full text-xs font-bold text-[#3F5535] bg-[#EEF4E8] hover:bg-[#E1ECDA] transition-colors cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              Segarkan
            </button>
            <button
              onClick={onLogout}
              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-full text-xs font-bold text-[#A63D30] bg-[#FCECE9] hover:bg-[#F8DFDA] transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Keluar
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Top Bar */}
        <header className="no-print md:hidden sticky top-0 z-30 bg-[#F8FAF4]/92 backdrop-blur-md border-b border-[#DDE8D3] px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-xl shrink-0 border-2 border-white shadow-sm ${avatar.bg}`}>
              {avatar.emoji}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-black text-[#1E2E18] font-display truncate leading-tight">
                {user?.nama_lengkap}
              </p>
              <p className="text-[11px] font-bold text-[#4E8F25] truncate">
                {roleBadge.label} {!cfg.IS_CONNECTED && '• Preview'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={onRefresh}
              disabled={refreshing}
              className="p-2 rounded-full bg-white border border-[#D7E4CB] text-[#415836] active:scale-95 shadow-xs cursor-pointer"
              aria-label="Segarkan data"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={onLogout}
              className="p-2 rounded-full bg-[#FCECE9] border border-[#F2D1CB] text-[#A63D30] active:scale-95 cursor-pointer"
              aria-label="Keluar"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-28 md:pb-8 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Floating Bottom Navigation Bar (Grid 5 Kolom Simetris) */}
      <nav className="no-print md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#DCE8D1] px-1 pt-1.5 pb-[max(0.55rem,env(safe-area-inset-bottom))] grid grid-cols-5 items-end text-center shadow-[0_-8px_24px_rgba(34,54,24,0.08)]">
        {leftMobile.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 py-1 rounded-2xl transition-all cursor-pointer ${
                active ? 'text-[#4E8F25]' : 'text-[#7D8C75]'
              }`}
            >
              <Icon className={`w-5 h-5 ${active ? 'stroke-[2.5]' : ''}`} />
              <span className="text-[10px] font-extrabold leading-tight truncate max-w-[60px]">
                {item.shortLabel || item.label}
              </span>
            </button>
          );
        })}

        {/* Central Elevated '+' Button */}
        {fabTabId ? (
          <button
            onClick={() => onSelectTab(fabTabId)}
            aria-label={fabLabel}
            className="flex flex-col items-center justify-center cursor-pointer group"
          >
            <span
              className={`-mt-6 w-13 h-13 rounded-full fab-green border-4 border-white text-white flex items-center justify-center transition-transform active:scale-95 ${
                activeTab === fabTabId ? 'ring-4 ring-[#559C2A]/25' : ''
              }`}
            >
              <Plus className="w-6 h-6 stroke-[2.8]" />
            </span>
            <span className={`text-[10px] font-extrabold leading-tight mt-0.5 ${activeTab === fabTabId ? 'text-[#4E8F25]' : 'text-[#5A7050]'}`}>
              {fabLabel}
            </span>
          </button>
        ) : (
          <div />
        )}

        {rightMobile.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 py-1 rounded-2xl transition-all cursor-pointer ${
                active ? 'text-[#4E8F25]' : 'text-[#7D8C75]'
              }`}
            >
              <Icon className={`w-5 h-5 ${active ? 'stroke-[2.5]' : ''}`} />
              <span className="text-[10px] font-extrabold leading-tight truncate max-w-[60px]">
                {item.shortLabel || item.label}
              </span>
            </button>
          );
        })}

        {/* Slot ke-5 untuk peran dengan 4 menu (Guru) agar tombol '+' tetap tepat di tengah */}
        {rightMobile.length < 2 && (
          <button
            onClick={onRefresh}
            disabled={refreshing}
            className="flex flex-col items-center justify-center gap-0.5 py-1 rounded-2xl text-[#7D8C75] cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`} />
            <span className="text-[10px] font-extrabold leading-tight">Segar</span>
          </button>
        )}
      </nav>
    </div>
  );
}
