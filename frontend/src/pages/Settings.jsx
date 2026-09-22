import React, { useState, useEffect } from 'react';
import {
  Scale,
  Database,
  Cpu,
  ShieldCheck,
  ExternalLink,
  BookOpen,
  Info,
  Server,
  HardDrive,
  Cloud,
  CheckCircle2,
  RefreshCw,
  Terminal,
  FileCode,
} from 'lucide-react';
import { getDbStats } from '../services/api';
import { StatutoryCodexIcon } from '../components/icons/BrandIcons';

export default function Settings({ systemConfig, officer }) {
  const [activeTab, setActiveTab] = useState('rules'); // 'rules' | 'tech-stack'
  const [dbStats, setDbStats] = useState(null);
  const [loadingStats, setLoadingStats] = useState(false);
  const [filterRuleCategory, setFilterRuleCategory] = useState('ALL');

  useEffect(() => {
    if (activeTab === 'tech-stack') {
      fetchDbTelemetry();
    }
  }, [activeTab]);

  const fetchDbTelemetry = async () => {
    setLoadingStats(true);
    try {
      const stats = await getDbStats();
      setDbStats(stats);
    } catch (e) {
      console.warn('Could not fetch DB telemetry:', e);
    } finally {
      setLoadingStats(false);
    }
  };

  const rules = [
    {
      id: 'LM-001',
      title: 'Manufacturer & Packer Name / Address',
      section: 'Rule 6(1)(a) — Packaged Commodities Rules 2011',
      category: 'DECLARATION',
      desc: 'Every pre-packaged commodity must declare the full name and complete address of the manufacturer, packer, or importer.',
      applicability: 'All pre-packaged commodities without exemption',
      penal: 'Section 36(1) of Legal Metrology Act, 2009 — Fine up to ₹25,000 for first offence.',
    },
    {
      id: 'LM-002',
      title: 'Generic or Common Name of Commodity',
      section: 'Rule 6(1)(b) — Packaged Commodities Rules 2011',
      category: 'DECLARATION',
      desc: 'The common or generic name of the commodity contained in the package must be prominently displayed.',
      applicability: 'All pre-packaged commodities',
      penal: 'Notice under Section 36 for non-standard declaration.',
    },
    {
      id: 'LM-003',
      title: 'Net Quantity Declaration in Standard Units',
      section: 'Rule 6(1)(c) & Sixth Schedule — Packaged Commodities Rules 2011',
      category: 'QUANTITY',
      desc: 'Net quantity must be declared in metric units (g, kg, ml, l, m, or N). Non-standard units (such as lbs, oz, or fluid ounces alone) are strictly prohibited.',
      applicability: 'All pre-packaged commodities with physical quantity',
      penal: 'Compounding fine up to ₹50,000 for repeat non-compliance.',
    },
    {
      id: 'LM-004',
      title: 'Month & Year of Manufacture / Pre-Packing',
      section: 'Rule 6(1)(d) — Packaged Commodities Rules 2011',
      category: 'DECLARATION',
      desc: 'The month and year in which the commodity is manufactured, packed, or imported must be clearly indicated.',
      applicability: 'All pre-packaged commodities (certain small packs exempted)',
      penal: 'Section 36(1) — Mandatory labelling infringement.',
    },
    {
      id: 'LM-005',
      title: 'Maximum Retail Price (MRP) Declaration',
      section: 'Rule 6(1)(e) — Packaged Commodities Rules 2011',
      category: 'PRICING',
      desc: 'MRP must be stated explicitly inclusive of all taxes in the statutory format: "MRP ₹ xx.xx (incl. of all taxes)". Dual MRP or smudging is an offence.',
      applicability: 'All retail pre-packaged commodities',
      penal: 'Section 36(2) — Penalty for charging or printing misleading MRP.',
    },
    {
      id: 'LM-006',
      title: 'Consumer Care Contact Details',
      section: 'Rule 6(1)(n) — Packaged Commodities Rules 2011',
      category: 'CONSUMER',
      desc: 'Name, address, telephone number, and e-mail of the person or office to contact in case of consumer complaints must be declared.',
      applicability: 'All consumer pre-packaged commodities',
      penal: 'Defective packaging notice under Rule 6.',
    },
    {
      id: 'LM-007',
      title: 'Country of Origin (Imported Commodities)',
      section: 'Rule 6(10) — Packaged Commodities Rules 2011',
      category: 'DECLARATION',
      desc: 'Country of origin must be declared conspicuously on the package or label of imported goods.',
      applicability: 'All imported pre-packaged commodities',
      penal: 'Customs & Metrology joint seizure provisions.',
    },
    {
      id: 'LM-008',
      title: 'Expiry Date / Best Before Marking',
      section: 'Rule 6(1)(d) Proviso — Packaged Commodities Rules 2011',
      category: 'EXPIRY',
      desc: 'Perishable packages and food commodities must specify the "Best Before" date or "Use By / Expiry" date alongside storage instructions.',
      applicability: 'Food, cosmetic, and chemical formulations',
      penal: 'Immediate confiscation and compounding under Rule 32.',
    },
    {
      id: 'LM-009',
      title: 'Standard Size / Packaging Norms (Second Schedule)',
      section: 'Rule 5 & Second Schedule — Packaged Commodities Rules 2011',
      category: 'QUANTITY',
      desc: 'Specified commodities must only be packed and retailed in standard quantities prescribed in Schedule II (e.g., biscuits, baby food, tea, edible oil).',
      applicability: 'Schedule II scheduled commodities',
      penal: 'Prohibition of sale under Section 18.',
    },
    {
      id: 'LM-010',
      title: 'Category-Specific Statutory Registration',
      section: 'FSSAI Act 2006 / BIS Act 2016 — Sectoral Norms',
      category: 'REGISTRATION',
      desc: '14-digit FSSAI License Number mandatory for food items. BIS Standard ISI mark mandatory for certified electronics and safety goods.',
      applicability: 'Food (FSSAI), Electronics (BIS), Drugs & Cosmetics',
      penal: 'Cross-statute prosecution under parent Acts.',
    },
    {
      id: 'LM-011',
      title: 'Deceptive Packaging & Font Size Compliance',
      section: 'Rule 7 & Schedule I — Packaged Commodities Rules 2011',
      category: 'STANDARDS',
      desc: 'Mandatory declarations must not be obscured or illegibly small. Font height must meet minimum millimetre standards based on Principal Display Panel area.',
      applicability: 'All packaged commodities',
      penal: 'Seizure for deceptive package dimensions.',
    },
    {
      id: 'LM-012',
      title: 'Mandatory Unit Sale Price (USP) Declaration',
      section: 'Rule 6(1)(e) Amendment 2021 — Unit Sale Price Mandate',
      category: 'PRICING',
      desc: 'Unit Sale Price (₹ per g, ₹ per ml, or ₹ per unit) must be declared on all pre-packaged commodities containing more than 1g/1ml/1N.',
      applicability: 'All pre-packaged commodities (> 1g/1ml/1N)',
      penal: 'Statutory infraction under 2021 Amendment Rules.',
    },
  ];

  const filteredRules = rules.filter((r) => {
    if (filterRuleCategory === 'ALL') return true;
    return r.category === filterRuleCategory;
  });

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-16">
      {/* Top Header & Tab Switcher */}
      <div className="bg-slate-900/90 backdrop-blur-md rounded-2xl border border-slate-800 shadow-xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
                <StatutoryCodexIcon size={20} />
              </div>
              <div>
                <h1 className="text-lg sm:text-xl font-black text-white tracking-tight">
                  Statutory Rules &amp; Standards
                </h1>
                <p className="text-xs text-slate-400 mt-0.5">
                  Legal Metrology (Packaged Commodities) Rules, 2011 Enforcement Reference
                </p>
              </div>
            </div>
          </div>

          {/* Clean Tab Selector: Officer View vs Tech Stack (Judges) */}
          <div className="inline-flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              type="button"
              onClick={() => setActiveTab('rules')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'rules'
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <BookOpen size={13} />
              <span>Statutory Rulebook</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('tech-stack')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'tech-stack'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Terminal size={13} />
              <span>System Architecture / Tech Stack</span>
            </button>
          </div>
        </div>
      </div>

      {/* TAB 1: Officer Statutory Rulebook (Default View) */}
      {activeTab === 'rules' && (
        <div className="space-y-4">
          {/* Rule Filter Pills */}
          <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1">
            <div className="flex items-center gap-1.5">
              {[
                { id: 'ALL', label: 'All Rules (12)' },
                { id: 'DECLARATION', label: 'Mandatory Declarations' },
                { id: 'QUANTITY', label: 'Net Quantity' },
                { id: 'PRICING', label: 'Pricing & USP' },
                { id: 'CONSUMER', label: 'Consumer Redressal' },
                { id: 'STANDARDS', label: 'PDP & Font Standards' },
              ].map((pill) => (
                <button
                  key={pill.id}
                  onClick={() => setFilterRuleCategory(pill.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                    filterRuleCategory === pill.id
                      ? 'bg-amber-400 text-slate-950 shadow-xs'
                      : 'bg-slate-900/80 text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>

            <span className="text-xs text-slate-400 hidden md:block shrink-0">
              Showing {filteredRules.length} of 12 rules
            </span>
          </div>

          {/* Rules List */}
          <div className="space-y-3">
            {filteredRules.map((r) => (
              <div
                key={r.id}
                className="bg-slate-900/90 backdrop-blur-md rounded-2xl border border-slate-800/80 p-5 shadow-sm hover:border-slate-700 transition-all"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-xs font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-lg">
                      {r.id}
                    </span>
                    <h2 className="text-sm font-bold text-white">{r.title}</h2>
                  </div>

                  <span className="text-[11px] font-mono text-slate-400 bg-slate-950 px-2.5 py-1 rounded-md border border-slate-800 shrink-0">
                    {r.applicability}
                  </span>
                </div>

                <div className="text-xs font-semibold text-indigo-400 mt-2">
                  {r.section}
                </div>

                <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                  {r.desc}
                </p>

                {r.penal && (
                  <div className="mt-3 pt-3 border-t border-slate-800/60 flex items-start gap-2 text-[11px] text-rose-300/90">
                    <span className="font-bold text-rose-400 uppercase tracking-wider shrink-0">
                      Penal Reference:
                    </span>
                    <span>{r.penal}</span>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Government Source Citation Footer */}
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 text-xs text-slate-400 flex items-center justify-between">
            <span>
              Codified under the Legal Metrology Act, 2009 (Act No. 1 of 2010) &amp; The Legal Metrology (Packaged Commodities) Rules, 2011.
            </span>
            <span className="font-semibold text-slate-300">Department of Consumer Affairs, GoI</span>
          </div>
        </div>
      )}

      {/* TAB 2: System Architecture & Tech Stack (For Evaluators & Judges) */}
      {activeTab === 'tech-stack' && (
        <div className="space-y-6">
          {/* Architecture Principle Box */}
          <div className="bg-slate-900/90 rounded-2xl border border-slate-800 shadow-xl p-6">
            <div className="flex items-center gap-2 mb-3">
              <div className="p-1.5 bg-blue-500/10 text-blue-400 rounded-lg border border-blue-500/20">
                <Cpu size={18} />
              </div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-white">
                Core Architecture Design Principle
              </h2>
            </div>
            <div className="p-4 bg-slate-950 text-slate-200 rounded-xl font-mono text-xs leading-relaxed border border-slate-800">
              <span className="text-amber-400 font-bold">PRINCIPLE:</span> AI EXTRACTS AND INTERPRETS. DETERMINISTIC RULES MAKE COMPLIANCE DECISIONS.
              <br /><br />
              <div className="text-slate-400">
                Pipeline: Package Image &rarr; Gemini Vision Model Extraction &rarr; Pydantic Structured Data Model &rarr; Deterministic Rule Engine (LM-001..LM-012) &rarr; Immutable Audit Decision
              </div>
            </div>
          </div>

          {/* Database Persistence Telemetry */}
          <div className="bg-slate-900/90 rounded-2xl border border-slate-800 shadow-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-indigo-500/10 text-indigo-400 rounded-lg border border-indigo-500/20">
                  <Database size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">
                    Database Engine &amp; Persistence Specs
                  </h3>
                  <p className="text-xs text-slate-400">
                    ACID relational persistence with per-officer data isolation.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={fetchDbTelemetry}
                disabled={loadingStats}
                className="inline-flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 font-bold px-3 py-1.5 rounded-lg border border-indigo-500/30 hover:bg-indigo-500/10 cursor-pointer transition-colors"
              >
                <RefreshCw size={13} className={loadingStats ? 'animate-spin' : ''} />
                <span>Refresh Status</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800">
                <div className="flex items-center gap-2 text-slate-400 mb-1">
                  <HardDrive size={14} className="text-indigo-400" />
                  <span>Engine</span>
                </div>
                <strong className="text-white block text-sm font-bold">
                  {dbStats?.engine || 'MySQL Relational Database'}
                </strong>
                <span className="text-[11px] font-mono text-slate-500 block mt-1">
                  Host: {dbStats?.host ? dbStats.host : 'Connected via pooling'}
                </span>
              </div>

              <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800">
                <div className="flex items-center gap-2 text-slate-400 mb-1">
                  <Server size={14} className="text-emerald-400" />
                  <span>Audit Records</span>
                </div>
                <strong className="text-white block text-sm font-bold">
                  {dbStats?.total_inspections || 0} Inspections / {dbStats?.total_officers || 0} Officers
                </strong>
                <span className="text-[11px] text-emerald-400 font-semibold block mt-1">
                  Per-officer data isolation active
                </span>
              </div>

              <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800">
                <div className="flex items-center gap-2 text-slate-400 mb-1">
                  <Cloud size={14} className="text-sky-400" />
                  <span>Persistence Model</span>
                </div>
                <strong className="text-sky-400 block text-sm font-bold">
                  ACID Relational Storage
                </strong>
                <span className="text-[11px] text-slate-400 block mt-1">
                  Immutable audit trail
                </span>
              </div>
            </div>
          </div>

          {/* System Specs Overview */}
          <div className="bg-slate-900/90 rounded-2xl border border-slate-800 shadow-xl p-6">
            <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
              <FileCode size={16} className="text-amber-400" />
              <span>Technology Stack &amp; Implementation Details</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
                <span className="text-slate-500 block">Backend Framework</span>
                <strong className="text-white">Python 3.11 + FastAPI</strong>
              </div>
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
                <span className="text-slate-500 block">Extraction Service</span>
                <strong className="text-white">Gemini 2.5 Flash Vision API</strong>
              </div>
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
                <span className="text-slate-500 block">Frontend Stack</span>
                <strong className="text-white">React 18 + Vite + Tailwind CSS</strong>
              </div>
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
                <span className="text-slate-500 block">Statutory PDF Generator</span>
                <strong className="text-white">ReportLab Enterprise Engine</strong>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
