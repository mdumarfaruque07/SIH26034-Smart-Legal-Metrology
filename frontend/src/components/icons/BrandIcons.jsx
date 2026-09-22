import React from 'react';

/**
 * Custom Brand Icon Suite for Smart Legal Metrology
 * Replaces stock generic Lucide icons (Crown, Shield, FileText) with
 * bespoke domain-specific vector marks reflecting weights, measures & statutory enforcement.
 */

// 1. Official Legal Metrology Directorate Crest / Emblem
export function BrandEmblemIcon({ size = 24, className = '', ...props }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      {/* Outer calibration ring */}
      <circle cx="12" cy="12" r="10" strokeDasharray="1.5 2.5" strokeOpacity="0.4" />
      {/* Shield silhouette */}
      <path d="M12 2.5L19 6V11.5C19 16 15.8 19.8 12 21.5C8.2 19.8 5 16 5 11.5V6L12 2.5Z" />
      {/* Central balance beam */}
      <path d="M12 7V16" strokeWidth="2" />
      <path d="M8 9.5H16" strokeWidth="2" />
      {/* Left Pan */}
      <path d="M8 9.5L6.5 13H9.5L8 9.5Z" fill="currentColor" fillOpacity="0.2" />
      {/* Right Pan */}
      <path d="M16 9.5L14.5 13H17.5L16 9.5Z" fill="currentColor" fillOpacity="0.2" />
      {/* Base fulcrum */}
      <path d="M10 17H14" strokeWidth="2" />
    </svg>
  );
}

// 2. Package Inspection & Optical Scan Action
export function PackageInspectionIcon({ size = 24, className = '', ...props }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      {/* Corner Optical Measurement Brackets */}
      <path d="M3 7V4C3 3.44772 3.44772 3 4 3H7" />
      <path d="M17 3H20C20.5523 3 21 3.44772 21 4V7" />
      <path d="M21 17V20C21 20.5523 20.5523 21 20 21H17" />
      <path d="M7 21H4C3.44772 21 3 20.5523 3 20V17" />

      {/* Packaged Commodity Isometric Box */}
      <path d="M12 7L18 10.2V15.8L12 19L6 15.8V10.2L12 7Z" fill="currentColor" fillOpacity="0.08" />
      <path d="M12 7V19" />
      <path d="M12 12.8L18 9.8" />
      <path d="M12 12.8L6 9.8" />

      {/* Optical verification reticle pip */}
      <circle cx="12" cy="12.8" r="1.5" fill="currentColor" />
    </svg>
  );
}

// 3. Statutory Compliance Codex & Rules Balance
export function StatutoryCodexIcon({ size = 24, className = '', ...props }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      {/* Bound Law Codex */}
      <path d="M4 19.5V4.5C4 3.67 4.67 3 5.5 3H19C19.55 3 20 3.45 20 4V19C20 19.55 19.55 20 19 20H5.5C4.67 20 4 19.5 4 19.5Z" fill="currentColor" fillOpacity="0.08" />
      <path d="M4 17.5H20" strokeOpacity="0.6" />
      <path d="M7 3V17.5" strokeOpacity="0.5" />

      {/* Mini precision balance scales inside codex */}
      <path d="M13.5 6.5V13" />
      <path d="M10.5 8.5H16.5" />
      <path d="M10.5 8.5L9.5 11H11.5L10.5 8.5Z" fill="currentColor" fillOpacity="0.25" />
      <path d="M16.5 8.5L15.5 11H17.5L16.5 8.5Z" fill="currentColor" fillOpacity="0.25" />
      <path d="M12 13.5H15" />
    </svg>
  );
}

// 4. Official Statutory Audit Dossier & Notice
export function OfficialDossierIcon({ size = 24, className = '', ...props }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      {/* Folded document sheet */}
      <path d="M14 2H6C4.89543 2 4 2.89543 4 4V20C4 21.1046 4.89543 22 6 22H18C19.1046 22 20 21.1046 20 20V8L14 2Z" fill="currentColor" fillOpacity="0.06" />
      <path d="M14 2V8H20" />
      {/* Rule lines */}
      <path d="M8 12H13" strokeWidth="1.5" />
      <path d="M8 15H11" strokeWidth="1.5" />
      {/* Enforcement Ribbon & Seal */}
      <circle cx="16" cy="16" r="3" fill="currentColor" fillOpacity="0.15" />
      <path d="M15 18.5L14 21L16 20.2L18 21L17 18.5" fill="currentColor" fillOpacity="0.3" />
    </svg>
  );
}

// 5. Official State Controller Rosette (replaces generic Crown)
export function ControllerStarIcon({ size = 24, className = '', ...props }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      {/* 8-pointed star of authority */}
      <path
        d="M12 2.5L14.4 6.8L19.3 6.9L16.8 11.1L19.3 15.3L14.4 15.4L12 19.7L9.6 15.4L4.7 15.3L7.2 11.1L4.7 6.9L9.6 6.8L12 2.5Z"
        fill="currentColor"
        fillOpacity="0.15"
      />
      {/* Inner seal ring */}
      <circle cx="12" cy="11.1" r="4.2" strokeWidth="1.6" />
      {/* Controller monogram pip */}
      <path d="M10.8 11.1H13.2" strokeWidth="2" />
      <circle cx="12" cy="9.2" r="0.9" fill="currentColor" />
    </svg>
  );
}

// 6. Inspection Registry Ledger (replaces generic Clock)
export function RegistryLedgerIcon({ size = 24, className = '', ...props }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      {/* Ledger binder spine */}
      <rect x="3" y="3" width="18" height="18" rx="2" fill="currentColor" fillOpacity="0.06" />
      <path d="M7 3V21" strokeWidth="2" />
      <circle cx="5" cy="7" r="0.8" fill="currentColor" />
      <circle cx="5" cy="12" r="0.8" fill="currentColor" />
      <circle cx="5" cy="17" r="0.8" fill="currentColor" />
      {/* Record lines */}
      <path d="M10 8H17" strokeWidth="1.5" />
      <path d="M10 12H15" strokeWidth="1.5" />
      <path d="M10 16H16" strokeWidth="1.5" />
    </svg>
  );
}

export default {
  BrandEmblemIcon,
  PackageInspectionIcon,
  StatutoryCodexIcon,
  OfficialDossierIcon,
  ControllerStarIcon,
  RegistryLedgerIcon,
};
