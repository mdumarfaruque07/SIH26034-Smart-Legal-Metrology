import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import NewInspection from './pages/NewInspection';
import AnalysisProgress from './pages/AnalysisProgress';
import Results from './pages/Results';
import History from './pages/History';
import Report from './pages/Report';
import Settings from './pages/Settings';
import AdminPanel from './pages/AdminPanel';
import LMCopilotModal from './components/LMCopilotModal';

import {
  analyzePackage,
  demoAnalyzePackage,
  getInspectionHistory,
  getSystemConfig,
} from './services/api';
import {
  getStoredInspections,
  saveInspectionToLocal,
  getCurrentInspection,
  setCurrentInspection,
  getOfficerSession,
  setOfficerSession,
  clearOfficerSession,
} from './services/storage';

export default function App() {
  const [officer, setOfficer] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [inspections, setInspections] = useState([]);
  const [currentInspection, setCurrentInspectionState] = useState(null);
  const [systemConfig, setSystemConfig] = useState(null);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isCopilotOpen, setIsCopilotOpen] = useState(false);

  // Analysis Progress Transient State
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzingImagePreview, setAnalyzingImagePreview] = useState(null);
  const [analyzingCategory, setAnalyzingCategory] = useState(null);
  const [analysisError, setAnalysisError] = useState(null);

  // Load Session & System Diagnostics on mount
  useEffect(() => {
    const savedOfficer = getOfficerSession();
    if (savedOfficer) {
      setOfficer(savedOfficer);
      loadInspections(savedOfficer.officer_id, savedOfficer.role);
    }

    const savedCurrent = getCurrentInspection();
    if (savedCurrent) {
      setCurrentInspectionState(savedCurrent);
    }

    // Check system status
    getSystemConfig()
      .then((cfg) => setSystemConfig(cfg))
      .catch((_) => { });
  }, []);

  const loadInspections = async (officerIdOverride = null, roleOverride = null) => {
    const activeOid = officerIdOverride !== null ? officerIdOverride : (officer?.officer_id || null);
    const activeRole = roleOverride !== null ? roleOverride : (officer?.role || null);

    // If not logged in, empty out
    if (!activeOid) {
      setInspections([]);
      return;
    }

    try {
      // If admin, load all inspections (pass null to history endpoint), otherwise pass officerId
      const targetOid = activeRole === 'admin' ? null : activeOid;
      const backendHistory = await getInspectionHistory(targetOid);
      if (backendHistory) {
        setInspections(backendHistory);
        return;
      }
    } catch (e) {
      console.warn('Backend history fetch failed, using local storage:', e);
    }

    // Fallback to local storage for this officer
    const local = getStoredInspections();
    setInspections(local);
  };

  const handleLogin = (sessionData) => {
    setOfficer(sessionData);
    setOfficerSession(sessionData);
    // Admin goes to admin panel, officer goes to dashboard
    setActiveTab(sessionData.role === 'admin' ? 'admin' : 'dashboard');
    // Reload inspections strictly for this specific officer
    loadInspections(sessionData.officer_id, sessionData.role);
  };

  const handleLogout = () => {
    setOfficer(null);
    setInspections([]);
    setCurrentInspectionState(null);
    clearOfficerSession();
  };

  const handleStartAnalysis = async ({ file, category, demoSampleId, previewUrl }) => {
    setIsAnalyzing(true);
    setActiveTab('analysis');
    setAnalyzingImagePreview(previewUrl);
    setAnalyzingCategory(category);
    setAnalysisError(null);

    const startTime = Date.now();

    try {
      let result;
      if (demoSampleId) {
        // Run demo analysis through the deterministic compliance engine
        result = await demoAnalyzePackage(demoSampleId, officer?.officer_id, officer?.name);
      } else {
        // Run live package analysis (image -> Gemini AI extraction -> Rule engine)
        result = await analyzePackage(file, category, null, officer?.officer_id, officer?.name);
      }

      // Attach local preview URL if not present
      if (!result.product.image_url && previewUrl) {
        result.product.image_url = previewUrl;
      }

      // Responsive staged transition (min 1200ms to smoothly display verification pipeline)
      const elapsed = Date.now() - startTime;
      const remainingWait = Math.max(0, 1200 - elapsed);

      setTimeout(() => {
        setCurrentInspectionState(result);
        saveInspectionToLocal(result);
        setInspections((prev) => {
          const filtered = prev.filter((i) => i.inspection_id !== result.inspection_id);
          return [result, ...filtered];
        });
        setIsAnalyzing(false);
        setActiveTab('results');
      }, remainingWait);
    } catch (err) {
      console.error('Inspection analysis failed:', err);
      setAnalysisError(err.message || 'Inspection analysis failed. Please try again.');
      setIsAnalyzing(false);
    }
  };

  const handleStartDemoInspection = (demoId) => {
    setActiveTab('new-inspection');
    // Pre-populate and run
    handleStartAnalysis({
      file: null,
      category: 'Food',
      demoSampleId: demoId,
      previewUrl:
        demoId === 'sample_compliant'
          ? 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><rect width="600" height="400" fill="%230F2942" rx="12"/><rect x="20" y="20" width="560" height="360" fill="%23FFFFFF" rx="8" stroke="%23D97706" stroke-width="4"/><rect x="30" y="30" width="540" height="60" fill="%231E3A8A" rx="4"/><text x="50" y="70" font-family="Arial, sans-serif" font-size="28" font-weight="bold" fill="%23FFFFFF">ROYAL TREATS</text><text x="360" y="68" font-family="Arial, sans-serif" font-size="16" fill="%23FCD34D">★ PREMIUM QUALITY ★</text><text x="50" y="125" font-family="Arial, sans-serif" font-size="22" font-weight="bold" fill="%230F172A">Butter Delight Biscuits</text><text x="50" y="150" font-family="Arial, sans-serif" font-size="14" fill="%23475569">Generic Name: Biscuits | 100% Vegetarian</text><line x1="50" y1="165" x2="550" y2="165" stroke="%23E2E8F0" stroke-width="2"/><text x="50" y="195" font-family="Arial, sans-serif" font-size="12" font-weight="bold" fill="%231E293B">Net Quantity: <tspan font-weight="normal">200 g (7.05 oz)</tspan></text><text x="50" y="220" font-family="Arial, sans-serif" font-size="12" font-weight="bold" fill="%231E293B">MRP: <tspan font-weight="normal">Rs. 80.00 (Inclusive of all taxes)</tspan></text><text x="50" y="245" font-family="Arial, sans-serif" font-size="12" font-weight="bold" fill="%231E293B">Mfg Date: <tspan font-weight="normal">07/2026</tspan> | Best Before: <tspan font-weight="normal">6 months from pkd</tspan></text><text x="50" y="270" font-family="Arial, sans-serif" font-size="12" font-weight="bold" fill="%231E293B">Country of Origin: <tspan font-weight="normal">India</tspan></text><text x="50" y="305" font-family="Arial, sans-serif" font-size="11" font-weight="bold" fill="%230F172A">Manufactured by:</text><text x="50" y="325" font-family="Arial, sans-serif" font-size="11" fill="%23475569">ABC Foods &amp; Confectioneries Pvt Ltd, Plot 45, Industrial Park, Nacharam, Hyderabad, TS - 500076</text><text x="50" y="355" font-family="Arial, sans-serif" font-size="11" font-weight="bold" fill="%230F172A">Consumer Care: <tspan font-weight="normal">Toll-Free 1800-123-4567 | care@abcfoods.example.in</tspan></text></svg>'
          : 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><rect width="600" height="400" fill="%237F1D1D" rx="12"/><rect x="20" y="20" width="560" height="360" fill="%23FFF1F2" rx="8" stroke="%23EF4444" stroke-width="4"/><rect x="30" y="30" width="540" height="60" fill="%23991B1B" rx="4"/><text x="50" y="70" font-family="Arial, sans-serif" font-size="26" font-weight="bold" fill="%23FFFFFF">CRUNCHY BITES</text><text x="370" y="68" font-family="Arial, sans-serif" font-size="14" fill="%23FECACA">TASTY SNACK</text><text x="50" y="130" font-family="Arial, sans-serif" font-size="20" font-weight="bold" fill="%23991B1B">Masala Flavoured Bites</text><text x="50" y="155" font-family="Arial, sans-serif" font-size="13" fill="%239CA3AF">[MISSING GENERIC COMMODITY NAME]</text><line x1="50" y1="170" x2="550" y2="170" stroke="%23FECACA" stroke-width="2"/><text x="50" y="205" font-family="Arial, sans-serif" font-size="13" font-weight="bold" fill="%231F2937">Net Qty: <tspan font-weight="normal">500g</tspan></text><text x="50" y="235" font-family="Arial, sans-serif" font-size="13" font-weight="bold" fill="%231F2937">Price: <tspan font-weight="normal">Rs. 120 (Taxes not specified)</tspan></text><rect x="50" y="260" width="500" height="90" fill="%23FEE2E2" rx="6" stroke="%23F87171" stroke-dasharray="4"/><text x="65" y="285" font-family="Arial, sans-serif" font-size="12" font-weight="bold" fill="%23B91C1C">DEFECTS PRESENT (FOR COMPLIANCE DEMONSTRATION):</text><text x="65" y="305" font-family="Arial, sans-serif" font-size="11" fill="%23991B1B">• Missing complete Manufacturer Address (Only "XYZ Snack Hub")</text><text x="65" y="325" font-family="Arial, sans-serif" font-size="11" fill="%23991B1B">• Missing Date of Manufacture / Packing Date and Best Before Period</text><text x="65" y="342" font-family="Arial, sans-serif" font-size="11" fill="%23991B1B">• Missing Mandatory Consumer Care Helpline / Grievance Redressal</text></svg>',
    });
  };

  const handleSelectInspection = (insp) => {
    setCurrentInspectionState(insp);
    setCurrentInspection(insp);
    setActiveTab('results');
  };

  const handlePrint = () => {
    window.print();
  };

  // If not logged in, render Login portal
  if (!officer) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-[#0B132B] flex font-sans">
      {/* Sidebar Navigation (hidden in print) */}
      <div className="no-print">
        <Sidebar
          activeTab={activeTab}
          onNavigate={(tab) => {
            if (!isAnalyzing) setActiveTab(tab);
          }}
          officer={officer}
          onLogout={handleLogout}
          systemConfig={systemConfig}
          isMobileOpen={isMobileOpen}
          setIsMobileOpen={setIsMobileOpen}
          onOpenCopilot={() => setIsCopilotOpen(true)}
        />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col lg:pl-64 min-w-0">
        {/* Top Header (hidden in print) */}
        <div className="no-print">
          <Header
            activeTab={activeTab}
            onNavigate={(tab) => {
              if (!isAnalyzing) setActiveTab(tab);
            }}
            systemConfig={systemConfig}
            setIsMobileOpen={setIsMobileOpen}
            onPrint={handlePrint}
            hasActiveInspection={Boolean(currentInspection)}
            onOpenCopilot={() => setIsCopilotOpen(true)}
          />
        </div>

        {/* Dynamic Page Views */}
        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          {activeTab === 'dashboard' && (
            <Dashboard
              inspections={inspections}
              officer={officer}
              onNavigate={setActiveTab}
              onSelectInspection={handleSelectInspection}
              onStartDemoInspection={handleStartDemoInspection}
              systemConfig={systemConfig}
              onOpenCopilot={() => setIsCopilotOpen(true)}
            />
          )}

          {activeTab === 'new-inspection' && (
            <NewInspection
              onStartAnalysis={handleStartAnalysis}
              systemConfig={systemConfig}
            />
          )}

          {activeTab === 'analysis' && (
            <AnalysisProgress
              imagePreview={analyzingImagePreview}
              category={analyzingCategory}
              error={analysisError}
              onRetry={() => {
                setAnalysisError(null);
                setIsAnalyzing(false);
                setActiveTab('new-inspection');
              }}
              onGoBack={() => {
                setAnalysisError(null);
                setIsAnalyzing(false);
                setActiveTab('new-inspection');
              }}
            />
          )}

          {activeTab === 'results' && (
            <Results
              inspection={currentInspection}
              onNewInspection={() => setActiveTab('new-inspection')}
              onViewReport={() => setActiveTab('reports')}
              onPrint={handlePrint}
            />
          )}

          {activeTab === 'history' && (
            <History
              inspections={inspections}
              officer={officer}
              onSelectInspection={handleSelectInspection}
              onNewInspection={() => setActiveTab('new-inspection')}
            />
          )}

          {activeTab === 'reports' && (
            <Report
              inspection={currentInspection || inspections[0]}
              officer={officer}
              onBack={() => setActiveTab('results')}
              onPrint={handlePrint}
            />
          )}

          {activeTab === 'settings' && (
            <Settings systemConfig={systemConfig} officer={officer} />
          )}

          {activeTab === 'admin' && officer?.role === 'admin' && (
            <AdminPanel officer={officer} />
          )}
        </main>
      </div>

      {/* LM-Copilot AI Assistant Modal (hidden in print) */}
      <div className="no-print">
        <LMCopilotModal
          isOpen={isCopilotOpen}
          onClose={() => setIsCopilotOpen(false)}
          currentInspectionId={currentInspection?.inspection_id}
        />
      </div>
    </div>
  );
}
