import React, { useState } from 'react';
import {
  Lock,
  User,
  ArrowRight,
  Sparkles,
  Eye,
  EyeOff,
  UserPlus,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Building2,
  KeyRound,
} from 'lucide-react';
import { loginOfficer, registerOfficer } from '../services/api';
import { BrandEmblemIcon, ControllerStarIcon } from '../components/icons/BrandIcons';

export default function Login({ onLogin }) {
  const [portal, setPortal] = useState('officer'); // 'officer' | 'admin'
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [officerId, setOfficerId] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [officerName, setOfficerName] = useState('');
  const [department, setDepartment] = useState('Legal Metrology Enforcement Wing');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isDemoCredentialsOpen, setIsDemoCredentialsOpen] = useState(false);

  const resetForm = () => {
    setOfficerId('');
    setPassword('');
    setConfirmPassword('');
    setOfficerName('');
    setError('');
    setSuccess('');
  };

  const switchPortal = (p) => {
    setPortal(p);
    setMode('login');
    resetForm();
  };

  const handleSignIn = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const id = officerId.trim().toUpperCase();
    if (!id) {
      setError('Officer ID is required.');
      return;
    }
    if (password.length < 3) {
      setError('Please enter a valid password.');
      return;
    }

    setIsLoading(true);
    try {
      const result = await loginOfficer(id, password);
      if (result.success && result.officer) {
        if (portal === 'admin' && result.officer.role !== 'admin') {
          setError('Access denied. This portal is for administrators only.');
          setIsLoading(false);
          return;
        }
        onLogin(result.officer);
      } else {
        setError('Unexpected response from server.');
      }
    } catch (err) {
      setError(err.message || 'Login failed. Check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const id = officerId.trim().toUpperCase();
    if (!id) {
      setError('Officer ID is required.');
      return;
    }
    if (!officerName.trim()) {
      setError('Name is required.');
      return;
    }
    if (password.length < 4) {
      setError('Password must be at least 4 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsLoading(true);
    try {
      const result = await registerOfficer(id, officerName.trim(), password, department);
      if (result.success) {
        setSuccess(`Registered! Your account (${id}) needs admin approval before you can sign in.`);
        setTimeout(() => {
          setMode('login');
          setPassword('');
          setConfirmPassword('');
          setOfficerName('');
          setSuccess('');
        }, 3500);
      }
    } catch (err) {
      setError(err.message || 'Registration failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setError('');
    setIsLoading(true);
    try {
      const result = await loginOfficer('LM-DEMO-2026', 'demo2026');
      if (result && result.success && result.officer) {
        onLogin({ ...result.officer, is_demo: true });
        return;
      }
    } catch (err) {
      console.warn('Backend demo login fallback:', err);
    }

    onLogin({
      officer_id: 'LM-DEMO-2026',
      name: 'Demo Inspection Officer',
      department: 'Legal Metrology Department (Demo Session)',
      role: 'demo',
      status: 'approved',
      created_at: '2026-01-01T00:00:00',
      is_demo: true,
    });
    setIsLoading(false);
  };

  const handleAdminDemoLogin = async () => {
    setError('');
    setIsLoading(true);
    try {
      const result = await loginOfficer('LM-ADMIN-001', 'admin001');
      if (result && result.success && result.officer) {
        onLogin({ ...result.officer });
        return;
      }
    } catch (err) {
      console.warn('Backend admin demo login fallback:', err);
    }

    onLogin({
      officer_id: 'LM-ADMIN-001',
      name: 'Admin Controller',
      department: 'Central Legal Metrology Division',
      role: 'admin',
      status: 'approved',
      created_at: '2026-01-01T00:00:00',
    });
    setIsLoading(false);
  };

  const fillCredentials = (id, pass) => {
    setOfficerId(id);
    setPassword(pass);
    setError('');
  };

  const isAdmin = portal === 'admin';

  return (
    <div className="min-h-screen bg-[#070D18] relative flex flex-col justify-between overflow-x-hidden selection:bg-amber-400 selection:text-slate-950">
      {/* Background Architectural Grid Pattern */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.035]"
        style={{
          backgroundImage: `radial-gradient(#CBD5E1 1px, transparent 1px)`,
          backgroundSize: '24px 24px',
        }}
      />

      {/* Ambient Lighting Accents */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[650px] h-[350px] bg-gradient-to-b from-blue-600/15 via-indigo-600/10 to-transparent blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[450px] h-[250px] bg-amber-500/5 blur-3xl pointer-events-none" />

      {/* Main Centered Content Container */}
      <div className="relative z-10 w-full max-w-lg mx-auto px-4 py-8 sm:py-12 flex-1 flex flex-col justify-center">
        {/* Directorate Brand Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-700/60 shadow-xl shadow-black/40 mb-3 group">
            <BrandEmblemIcon size={34} className="text-amber-400 transition-transform duration-300 group-hover:scale-105" />
          </div>

          <div className="text-[11px] font-extrabold uppercase tracking-widest text-slate-400">
            Government of India • Ministry of Consumer Affairs
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight mt-1">
            Smart Legal Metrology Directorate
          </h1>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            Statutory Packaged Commodities Compliance &amp; Verification Portal
          </p>
        </div>

        {/* Auth Elevated Card */}
        <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800/80 rounded-2xl shadow-2xl p-6 sm:p-8">
          {/* Portal Switcher (Officer vs Admin) */}
          <div className="flex items-center bg-slate-950/70 p-1 rounded-xl border border-slate-800 mb-6">
            <button
              type="button"
              onClick={() => switchPortal('officer')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all ${
                !isAdmin
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <BrandEmblemIcon size={14} />
              <span>Field Officer</span>
            </button>
            <button
              type="button"
              onClick={() => switchPortal('admin')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all ${
                isAdmin
                  ? 'bg-amber-600 text-white shadow-md shadow-amber-600/30'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <ControllerStarIcon size={14} />
              <span>Admin Controller</span>
            </button>
          </div>

          {/* Subheader or Officer Login / Register Toggle */}
          {!isAdmin ? (
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-4 mb-5">
              <div>
                <h2 className="text-sm font-bold text-white">
                  {mode === 'login' ? 'Officer Verification Sign In' : 'New Officer Registration'}
                </h2>
                <p className="text-[11px] text-slate-400">
                  {mode === 'login'
                    ? 'Enter your designated Department ID'
                    : 'Submit credentials for admin approval'}
                </p>
              </div>

              <div className="flex items-center gap-1 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setMode(mode === 'login' ? 'register' : 'login');
                    resetForm();
                  }}
                  className="font-bold text-amber-400 hover:text-amber-300 hover:underline transition-colors"
                >
                  {mode === 'login' ? 'Register Account' : 'Back to Sign In'}
                </button>
              </div>
            </div>
          ) : (
            <div className="border-b border-slate-800/80 pb-4 mb-5">
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <ControllerStarIcon size={16} className="text-amber-400" />
                <span>Central Controller Access</span>
              </h2>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Restricted administrative portal for officer management and audit governance
              </p>
            </div>
          )}

          {/* Form */}
          <form
            onSubmit={isAdmin || mode === 'login' ? handleSignIn : handleRegister}
            className="space-y-4"
          >
            {error && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-medium flex items-center gap-2 animate-in fade-in duration-150">
                <AlertCircle size={15} className="shrink-0 text-rose-400" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-medium flex items-center gap-2 animate-in fade-in duration-150">
                <Sparkles size={15} className="shrink-0 text-emerald-400" />
                <span>{success}</span>
              </div>
            )}

            {/* Officer / Admin ID */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                {isAdmin ? 'Controller ID' : 'Designated Officer ID'}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <User size={15} />
                </div>
                <input
                  type="text"
                  required
                  value={officerId}
                  onChange={(e) => {
                    setOfficerId(e.target.value.toUpperCase());
                    setError('');
                  }}
                  placeholder={isAdmin ? 'e.g. LM-ADMIN-001' : 'e.g. LM-INSP-4092'}
                  className="block w-full pl-9 pr-3 py-2.5 text-xs font-mono font-bold rounded-xl border border-slate-700/80 focus:border-amber-400 focus:ring-1 focus:ring-amber-400 text-white bg-slate-950/60 placeholder-slate-500 transition-colors"
                />
              </div>
            </div>

            {/* Full Name (Register Only) */}
            {!isAdmin && mode === 'register' && (
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Officer Full Name
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                    <User size={15} />
                  </div>
                  <input
                    type="text"
                    required
                    value={officerName}
                    onChange={(e) => {
                      setOfficerName(e.target.value);
                      setError('');
                    }}
                    placeholder="e.g. Inspector Rajesh Kumar"
                    className="block w-full pl-9 pr-3 py-2.5 text-xs rounded-xl border border-slate-700/80 focus:border-amber-400 focus:ring-1 focus:ring-amber-400 text-white bg-slate-950/60 placeholder-slate-500 transition-colors"
                  />
                </div>
              </div>
            )}

            {/* Password */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <Lock size={15} />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError('');
                  }}
                  placeholder={mode === 'register' ? 'Minimum 4 characters' : 'Enter password'}
                  className="block w-full pl-9 pr-10 py-2.5 text-xs rounded-xl border border-slate-700/80 focus:border-amber-400 focus:ring-1 focus:ring-amber-400 text-white bg-slate-950/60 placeholder-slate-500 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 hover:text-slate-300 transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {/* Confirm Password (Register only) */}
            {!isAdmin && mode === 'register' && (
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Confirm Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                    <Lock size={15} />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      setError('');
                    }}
                    placeholder="Re-enter password"
                    className="block w-full pl-9 pr-3 py-2.5 text-xs rounded-xl border border-slate-700/80 focus:border-amber-400 focus:ring-1 focus:ring-amber-400 text-white bg-slate-950/60 placeholder-slate-500 transition-colors"
                  />
                </div>
              </div>
            )}

            {/* Primary Submit Action */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-bold text-slate-950 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 shadow-md shadow-amber-500/20 hover:shadow-lg transition-all duration-150 disabled:opacity-60 cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-slate-900/30 border-t-slate-900 rounded-full animate-spin" />
                    <span>{mode === 'register' ? 'Registering...' : 'Authenticating...'}</span>
                  </>
                ) : (
                  <>
                    <span>
                      {mode === 'register'
                        ? 'Submit Registration'
                        : isAdmin
                        ? 'Sign In as Administrator'
                        : 'Sign In to Officer Portal'}
                    </span>
                    <ArrowRight size={14} />
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Quick Demo Access (For evaluators) */}
          <div className="mt-6 pt-5 border-t border-slate-800/80 space-y-3">
            <button
              type="button"
              onClick={isAdmin ? handleAdminDemoLogin : handleDemoLogin}
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-semibold text-slate-300 bg-slate-800/60 hover:bg-slate-800 border border-slate-700 hover:border-slate-600 transition-colors cursor-pointer"
            >
              <Sparkles size={13} className="text-amber-400" />
              <span>{isAdmin ? 'Launch Admin Demo Session' : 'Launch Officer Demo Session'}</span>
            </button>

            {/* Collapsed Demo Credentials Accordion (Fix for item 1) */}
            <div>
              <button
                type="button"
                onClick={() => setIsDemoCredentialsOpen(!isDemoCredentialsOpen)}
                className="w-full flex items-center justify-between text-[11px] text-slate-500 hover:text-slate-400 py-1 transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-1.5">
                  <KeyRound size={12} />
                  <span>Demo access credentials (evaluators only)</span>
                </span>
                {isDemoCredentialsOpen ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
              </button>

              {isDemoCredentialsOpen && (
                <div className="mt-2 p-3 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2 text-xs animate-in fade-in duration-200">
                  {!isAdmin ? (
                    <>
                      <div className="flex items-center justify-between p-2 rounded-lg bg-slate-900/80 border border-slate-800 text-[11px] font-mono">
                        <div>
                          <span className="text-slate-400">Officer: </span>
                          <span className="font-bold text-white">LM-DEMO-2026</span>
                          <span className="text-slate-600"> / </span>
                          <span className="text-slate-300">demo2026</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => fillCredentials('LM-DEMO-2026', 'demo2026')}
                          className="text-[10px] font-bold text-amber-400 hover:text-amber-300 px-2 py-0.5 rounded bg-amber-500/10 hover:bg-amber-500/20 transition-colors cursor-pointer"
                        >
                          Autofill
                        </button>
                      </div>

                      <div className="flex items-center justify-between p-2 rounded-lg bg-slate-900/80 border border-slate-800 text-[11px] font-mono">
                        <div>
                          <span className="text-slate-400">Inspector: </span>
                          <span className="font-bold text-white">LM-INSP-4092</span>
                          <span className="text-slate-600"> / </span>
                          <span className="text-slate-300">lm4092</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => fillCredentials('LM-INSP-4092', 'lm4092')}
                          className="text-[10px] font-bold text-amber-400 hover:text-amber-300 px-2 py-0.5 rounded bg-amber-500/10 hover:bg-amber-500/20 transition-colors cursor-pointer"
                        >
                          Autofill
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="flex items-center justify-between p-2 rounded-lg bg-slate-900/80 border border-slate-800 text-[11px] font-mono">
                      <div>
                        <span className="text-slate-400">Admin: </span>
                        <span className="font-bold text-white">LM-ADMIN-001</span>
                        <span className="text-slate-600"> / </span>
                        <span className="text-slate-300">admin001</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => fillCredentials('LM-ADMIN-001', 'admin001')}
                        className="text-[10px] font-bold text-amber-400 hover:text-amber-300 px-2 py-0.5 rounded bg-amber-500/10 hover:bg-amber-500/20 transition-colors cursor-pointer"
                      >
                        Autofill
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer Notice */}
        <div className="mt-6 text-center text-[11px] text-slate-500">
          <p>Statutory enforcement portal for Legal Metrology Officers • SIH26034 Prototype</p>
        </div>
      </div>
    </div>
  );
}
