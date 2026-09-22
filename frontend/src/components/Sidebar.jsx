import React from 'react';
import {
  LayoutDashboard,
  LogOut,
  ChevronRight,
  Bot,
} from 'lucide-react';
import { t } from '../services/i18n';
import {
  BrandEmblemIcon,
  PackageInspectionIcon,
  RegistryLedgerIcon,
  OfficialDossierIcon,
  StatutoryCodexIcon,
  ControllerStarIcon,
} from './icons/BrandIcons';

export default function Sidebar({
  activeTab,
  onNavigate,
  officer,
  onLogout,
  systemConfig,
  isMobileOpen,
  setIsMobileOpen,
  onOpenCopilot,
}) {
  const navItems = [
    {
      id: 'dashboard',
      label: t('nav.dashboard'),
      icon: LayoutDashboard,
    },
    {
      id: 'new-inspection',
      label: t('nav.newInspection'),
      icon: PackageInspectionIcon,
    },
    {
      id: 'history',
      label: t('nav.history'),
      icon: RegistryLedgerIcon,
    },
    {
      id: 'reports',
      label: t('nav.reports'),
      icon: OfficialDossierIcon,
    },
  ];

  const isAdmin = officer?.role === 'admin';
  if (isAdmin) {
    navItems.push({
      id: 'admin',
      label: t('nav.admin'),
      icon: ControllerStarIcon,
    });
  }

  const bottomItems = [
    {
      id: 'settings',
      label: t('nav.settings'),
      icon: StatutoryCodexIcon,
    },
  ];

  const handleNav = (tabId) => {
    onNavigate(tabId);
    if (setIsMobileOpen) setIsMobileOpen(false);
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/80 backdrop-blur-sm lg:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 w-64 bg-slate-900/95 text-slate-100 flex flex-col justify-between border-r border-slate-800 backdrop-blur-md transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          {/* App Name */}
          <div className="p-5 border-b border-slate-800 bg-slate-950/60">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 text-slate-950 shadow-lg shrink-0 font-black">
                <BrandEmblemIcon size={22} className="stroke-[2.2]" />
              </div>
              <div className="min-w-0">
                <div className="text-[10px] font-bold tracking-widest text-amber-400/90 uppercase leading-none">
                  Legal Metrology
                </div>
                <h1 className="text-sm font-black text-white tracking-tight mt-1 truncate">
                  Smart Enforcement
                </h1>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="p-3 space-y-1 mt-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNav(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-150 group cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-lg shadow-indigo-950/50 border border-indigo-500/30'
                      : 'text-slate-400 hover:bg-slate-800/70 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon
                      size={18}
                      className={isActive ? 'text-white' : 'text-slate-400 group-hover:text-indigo-400'}
                    />
                    <span>{item.label}</span>
                  </div>
                  {isActive && <ChevronRight size={14} className="text-indigo-200" />}
                </button>
              );
            })}

            {/* Legal Metrology Assistant button */}
            <button
              onClick={onOpenCopilot}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:bg-slate-800/70 hover:text-white transition-all group cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <Bot size={18} className="text-indigo-400 group-hover:text-indigo-300" />
                <span>Legal Assistant</span>
              </div>
            </button>
          </nav>
        </div>

        {/* Bottom Section */}
        <div className="p-3 border-t border-slate-800 bg-slate-950/40 space-y-2">
          {bottomItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-slate-800 text-white border border-slate-700'
                    : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon size={18} />
                  <span>{item.label}</span>
                </div>
                {isActive && <ChevronRight size={14} className="text-slate-400" />}
              </button>
            );
          })}

          {/* Officer Info & Sign Out */}
          <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between px-2">
            <div className="min-w-0">
              <div className="text-xs font-bold text-white truncate">
                {officer?.name || 'Field Officer'}
              </div>
              <div className="text-[10px] text-slate-400 font-mono truncate">
                {officer?.officer_id || 'ID'}
              </div>
            </div>

            <button
              onClick={onLogout}
              className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
              title="Sign Out"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
