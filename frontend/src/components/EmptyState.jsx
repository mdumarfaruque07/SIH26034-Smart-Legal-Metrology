import React from 'react';
import { ArrowRight, PlusCircle, Search, RefreshCw, Layers } from 'lucide-react';
import {
  PackageInspectionIcon,
  RegistryLedgerIcon,
  OfficialDossierIcon,
  ControllerStarIcon,
} from './icons/BrandIcons';

/**
 * Reusable contextual empty state component with brand-styled illustrations.
 * Replaces generic grey circle icon + caption pattern across the entire dashboard.
 */
export default function EmptyState({
  type = 'default',
  title,
  description,
  actionLabel,
  onAction,
  secondaryActionLabel,
  onSecondaryAction,
  className = '',
}) {
  // Custom SVG Vector Illustrations tailored per context
  const renderIllustration = () => {
    switch (type) {
      case 'history':
        return (
          <div className="relative w-28 h-28 mx-auto mb-4 flex items-center justify-center">
            {/* Ambient soft glow */}
            <div className="absolute inset-0 bg-blue-500/10 rounded-full blur-xl" />
            <svg width="100" height="100" viewBox="0 0 100 100" fill="none" className="relative z-10">
              {/* Back ledger sheet */}
              <rect x="25" y="16" width="54" height="68" rx="6" fill="#1E293B" stroke="#334155" strokeWidth="2" />
              {/* Foreground ledger card */}
              <rect x="18" y="24" width="54" height="68" rx="6" fill="#0F172A" stroke="#3B82F6" strokeWidth="2" strokeDasharray="4 2" />
              {/* Ruling lines */}
              <line x1="28" y1="40" x2="60" y2="40" stroke="#475569" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="28" y1="52" x2="52" y2="52" stroke="#475569" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="28" y1="64" x2="56" y2="64" stroke="#475569" strokeWidth="2.5" strokeLinecap="round" />
              {/* Magnifying Inspection Reticle */}
              <circle cx="62" cy="62" r="16" fill="#1E293B" stroke="#F59E0B" strokeWidth="3" />
              <line x1="74" y1="74" x2="86" y2="86" stroke="#F59E0B" strokeWidth="3.5" strokeLinecap="round" />
              <circle cx="62" cy="62" r="6" fill="#F59E0B" fillOpacity="0.3" />
            </svg>
          </div>
        );

      case 'results':
        return (
          <div className="relative w-28 h-28 mx-auto mb-4 flex items-center justify-center">
            <div className="absolute inset-0 bg-amber-500/10 rounded-full blur-xl" />
            <svg width="100" height="100" viewBox="0 0 100 100" fill="none" className="relative z-10">
              {/* Scanner Grid Lines */}
              <line x1="20" y1="35" x2="80" y2="35" stroke="#334155" strokeDasharray="3 3" />
              <line x1="20" y1="65" x2="80" y2="65" stroke="#334155" strokeDasharray="3 3" />
              {/* Target Package */}
              <rect x="28" y="28" width="44" height="44" rx="8" fill="#1E293B" stroke="#64748B" strokeWidth="2" />
              <path d="M50 28V72" stroke="#475569" strokeWidth="1.5" />
              <path d="M28 50H72" stroke="#475569" strokeWidth="1.5" />
              {/* Scan Laser Beam */}
              <line x1="20" y1="50" x2="80" y2="50" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
              {/* Corner Optical Brackets */}
              <path d="M22 34V22H34" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M78 34V22H66" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M22 66V78H34" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M78 66V78H66" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </div>
        );

      case 'reports':
        return (
          <div className="relative w-28 h-28 mx-auto mb-4 flex items-center justify-center">
            <div className="absolute inset-0 bg-emerald-500/10 rounded-full blur-xl" />
            <svg width="100" height="100" viewBox="0 0 100 100" fill="none" className="relative z-10">
              {/* Certificate Base Sheet */}
              <rect x="24" y="16" width="52" height="70" rx="4" fill="#0F172A" stroke="#334155" strokeWidth="2" />
              {/* Gold Border Line */}
              <rect x="30" y="22" width="40" height="58" rx="2" stroke="#D97706" strokeWidth="1.5" strokeDasharray="2 2" />
              {/* Text lines */}
              <line x1="38" y1="34" x2="62" y2="34" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="38" y1="44" x2="56" y2="44" stroke="#64748B" strokeWidth="2" strokeLinecap="round" />
              <line x1="38" y1="52" x2="58" y2="52" stroke="#64748B" strokeWidth="2" strokeLinecap="round" />
              {/* Official Seal & Ribbon */}
              <circle cx="50" cy="67" r="9" fill="#10B981" fillOpacity="0.2" stroke="#10B981" strokeWidth="2" />
              <path d="M46 67L49 70L55 64" stroke="#10B981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        );

      case 'admin':
        return (
          <div className="relative w-28 h-28 mx-auto mb-4 flex items-center justify-center">
            <div className="absolute inset-0 bg-purple-500/10 rounded-full blur-xl" />
            <svg width="100" height="100" viewBox="0 0 100 100" fill="none" className="relative z-10">
              {/* Roster Ledger */}
              <rect x="20" y="20" width="60" height="62" rx="6" fill="#0F172A" stroke="#475569" strokeWidth="2" />
              <line x1="32" y1="20" x2="32" y2="82" stroke="#334155" strokeWidth="2" />
              {/* Officer Cards */}
              <rect x="38" y="30" width="34" height="12" rx="3" fill="#1E293B" stroke="#6366F1" strokeWidth="1.5" />
              <rect x="38" y="48" width="34" height="12" rx="3" fill="#1E293B" stroke="#64748B" strokeWidth="1" strokeDasharray="2 2" />
              <circle cx="26" cy="36" r="3" fill="#6366F1" />
              <circle cx="26" cy="54" r="3" fill="#475569" />
            </svg>
          </div>
        );

      case 'dashboard':
      default:
        return (
          <div className="relative w-28 h-28 mx-auto mb-4 flex items-center justify-center">
            <div className="absolute inset-0 bg-indigo-500/10 rounded-full blur-xl" />
            <svg width="100" height="100" viewBox="0 0 100 100" fill="none" className="relative z-10">
              {/* Desk Surface */}
              <ellipse cx="50" cy="74" rx="38" ry="14" fill="#1E293B" fillOpacity="0.6" />
              {/* Commodity Pack */}
              <rect x="30" y="32" width="40" height="40" rx="6" fill="#0F172A" stroke="#38BDF8" strokeWidth="2" />
              <path d="M50 32V72" stroke="#0284C7" strokeWidth="1.5" strokeDasharray="3 3" />
              {/* Verification Star Tag */}
              <circle cx="62" cy="40" r="6" fill="#F59E0B" />
              <path d="M60 40L61.5 41.5L64.5 38.5" stroke="#0F172A" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </div>
        );
    }
  };

  return (
    <div className={`p-8 sm:p-12 text-center rounded-2xl ${className}`}>
      {renderIllustration()}

      <h3 className="text-base font-bold text-slate-800 dark:text-white tracking-tight">
        {title || 'No records available'}
      </h3>

      {description && (
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 max-w-sm mx-auto leading-relaxed">
          {description}
        </p>
      )}

      {(onAction || onSecondaryAction) && (
        <div className="mt-5 flex items-center justify-center gap-3 flex-wrap">
          {onAction && (
            <button
              type="button"
              onClick={onAction}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-xl shadow-md transition-all cursor-pointer"
            >
              <PlusCircle size={14} />
              <span>{actionLabel || 'Get Started'}</span>
            </button>
          )}

          {onSecondaryAction && (
            <button
              type="button"
              onClick={onSecondaryAction}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors cursor-pointer"
            >
              <span>{secondaryActionLabel || 'Reset'}</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
