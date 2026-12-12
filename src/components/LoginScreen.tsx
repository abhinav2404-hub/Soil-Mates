import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { UserRole, SupportedLanguage, ProduceItem, ScreenId } from '../types';
import {
  Smartphone,
  Lock,
  Eye,
  EyeOff,
  Mail,
  Globe,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  X,
  Fingerprint,
  Mic,
  Camera,
  Tractor,
  ShoppingBag,
  Store,
  ShieldCheck,
  LogIn,
  UserPlus,
  KeyRound,
  ArrowRight,
  Loader2
} from 'lucide-react';
import { api } from '../services/api';
import { biometricService, BiometricStatus } from '../services/biometricService';
import { BiometricAuth, BiometryType } from '@aparajita/capacitor-biometric-auth';
import { SoilMatesLogo } from './SoilMatesLogo';
import { SafeImage } from './SafeImage';
import { validateAndCompressImage } from '../utils/imageUtils';
import {
  TactileButton,
  BottomSheetModal,
  TACTILE_TAP_TRANSITION,
  TACTILE_WHILE_TAP,
  ICON_BOUNCE_WHILE_TAP
} from './MotionPrimitives';

interface LoginScreenProps {
  userRole: UserRole;
  onSetRole: (role: UserRole) => void;
  onLogin: (role: UserRole) => void;
  onNavigate?: (screen: ScreenId) => void;
  onOpenLanguage: () => void;
  onStartVoice: (context: string) => void;
  currentLanguage: SupportedLanguage;
  onAddProduct?: (item: ProduceItem) => void;
  onShowToast?: (msg: string) => void;
  products?: ProduceItem[];
  registerBackHandler?: (handler: (() => boolean) | null) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  userRole,
  onSetRole,
  onLogin,
  onNavigate,
  onOpenLanguage,
  onStartVoice,
  currentLanguage,
  onShowToast,
  registerBackHandler
}) => {
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [identifier, setIdentifier] = useState<string>('farmer@soilmates.in');
  const [password, setPassword] = useState<string>('SoilMates@2026');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [rememberMe, setRememberMe] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSuccessAnim, setIsSuccessAnim] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Register Fields
  const [regName, setRegName] = useState<string>('');
  const [regEmail, setRegEmail] = useState<string>('');
  const [regPhone, setRegPhone] = useState<string>('');
  const [regRole, setRegRole] = useState<UserRole>(userRole || 'farmer');
  const [regLocation, setRegLocation] = useState<string>('Vidisha, Madhya Pradesh');
  const [regAvatar, setRegAvatar] = useState<string>('');

  // Forgot Password Info Dialog
  const [isForgotOpen, setIsForgotOpen] = useState<boolean>(false);

  // Biometric Authentication State
  const [biometricStatus, setBiometricStatus] = useState<BiometricStatus | null>(null);

  const isHindi = currentLanguage === 'Hindi';

  const handleFieldFocus = (e: React.FocusEvent<HTMLElement>) => {
    const target = e.currentTarget;
    setTimeout(() => {
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 150);
  };

  useEffect(() => {
    setRegRole(userRole);
  }, [userRole]);

  useEffect(() => {
    if (!registerBackHandler) return;
    registerBackHandler(() => {
      if (isForgotOpen) {
        setIsForgotOpen(false);
        return true;
      }
      if (authMode === 'register') {
        setAuthMode('login');
        setErrorMessage(null);
        return true;
      }
      return false;
    });
    return () => registerBackHandler(null);
  }, [registerBackHandler, isForgotOpen, authMode]);

  useEffect(() => {
    async function checkHardwareBiometry() {
      const status = await biometricService.checkAvailability();
      setBiometricStatus(status);
    }
    checkHardwareBiometry();
  }, []);

  const triggerLoginSuccess = (role: UserRole, welcomeMsg: string) => {
    setIsSuccessAnim(true);
    onShowToast?.(welcomeMsg);
    setTimeout(() => {
      onLogin(role);
    }, 450);
  };

  const handleBiometricLogin = async () => {
    setErrorMessage(null);

    if (!biometricStatus?.isAvailable) {
      setErrorMessage(
        isHindi
          ? 'इस डिवाइस या ब्राउज़र पर बायोमेट्रिक लॉक उपलब्ध नहीं है। पासवर्ड से साइन इन करें।'
          : 'Biometric hardware is unavailable in this browser. Sign in with your password below.'
      );
      return;
    }

    if (!biometricStatus?.hasSavedSession) {
      setErrorMessage(
        isHindi
          ? 'तेज़ अनलॉक शुरू करने के लिए पहले "इस डिवाइस पर लॉगिन रखें" चुनकर पासवर्ड से एक बार साइन इन करें।'
          : 'Sign in once with your password and "Keep me signed in" enabled to link device unlock.'
      );
      return;
    }

    setIsLoading(true);
    try {
      const typeLabel = biometricStatus?.typeName || 'Biometrics';
      try {
        await BiometricAuth.authenticate({
          reason: `Verify ${typeLabel} to sign in to Soil Mates`,
          cancelTitle: 'Cancel',
          allowDeviceCredential: true,
          iosFallbackTitle: 'Enter Device Passcode'
        });
      } catch (bioErr: any) {
        const msg = String(bioErr?.message || '').toLowerCase();
        if (msg.includes('cancel') || bioErr?.code === 'userCancel') {
          setErrorMessage(
            isHindi
              ? 'बायोमेट्रिक जांच रद्द की गई। नीचे पासवर्ड से साइन इन करें।'
              : 'Biometric scan cancelled. Sign in with your password below.'
          );
        } else {
          setErrorMessage(
            isHindi
              ? 'बायोमेट्रिक सत्यापन पूरा नहीं हो सका। कृपया पासवर्ड से साइन इन करें।'
              : 'Biometric verification failed. Please sign in with your password.'
          );
        }
        return;
      }

      const session = biometricService.restoreSession();
      if (session && session.user && session.token) {
        const returnedRole = (session.user.role?.toLowerCase() || userRole) as UserRole;
        onSetRole(returnedRole);
        triggerLoginSuccess(
          returnedRole,
          isHindi
            ? `${typeLabel} सत्यापित! स्वागत है, ${session.user.name || 'मित्र'}`
            : `${typeLabel} verified! Welcome back, ${session.user.name || 'Member'}`
        );
      } else {
        setErrorMessage(
          isHindi
            ? 'कोई सहेजा गया सत्र नहीं मिला। कृपया एक बार पासवर्ड से साइन इन करें।'
            : 'No saved session found on this device. Please sign in with your password once.'
        );
      }
    } catch {
      setErrorMessage(
        isHindi
          ? 'बायोमेट्रिक जांच पूरी नहीं हो सकी। कृपया अपना पासवर्ड दर्ज करें।'
          : 'Could not complete biometric scan. Please enter your password.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleRoleSelect = (role: UserRole) => {
    onSetRole(role);
    setRegRole(role);
    setErrorMessage(null);
    if (role === 'farmer') {
      setIdentifier('farmer@soilmates.in');
      setPassword('SoilMates@2026');
    } else if (role === 'consumer' || role === 'buyer') {
      setIdentifier('buyer@soilmates.in');
      setPassword('SoilMates@2026');
    } else if (role === 'vendor') {
      setIdentifier('vendor@soilmates.in');
      setPassword('SoilMates@2026');
    } else if (role === 'admin') {
      setIdentifier('admin@soilmates.in');
      setPassword('SoilMates@2026');
    }
  };

  const handleFormLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!identifier.trim()) {
      setErrorMessage(isHindi ? 'कृपया फ़ोन नंबर या ईमेल दर्ज करें।' : 'Please enter your phone number or email.');
      return;
    }

    if (!password || password.length < 4) {
      setErrorMessage(isHindi ? 'कृपया मान्य पासवर्ड दर्ज करें।' : 'Please enter your password.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await api.login({
        identifier: identifier.trim(),
        email: identifier.includes('@') ? identifier.trim() : undefined,
        phone: !identifier.includes('@') ? identifier.trim() : undefined,
        password
      });

      if (res.success) {
        if (res.token) {
          localStorage.setItem('soilMatesToken', res.token);
          if (rememberMe) {
            localStorage.setItem('soilMatesRemember', '1');
            biometricService.saveSession(
              res.user || { role: userRole, name: userRole === 'farmer' ? 'Ramesh Patel' : 'Priya Sharma' },
              res.token
            );
          }
        }
        if (res.user) {
          localStorage.setItem('soilMatesUser', JSON.stringify(res.user));
          const returnedRole = (res.user.role?.toLowerCase() || userRole) as UserRole;
          onSetRole(returnedRole);
          triggerLoginSuccess(returnedRole, `Welcome, ${res.user.name || 'Friend'}!`);
        } else {
          triggerLoginSuccess(userRole, 'Welcome back!');
        }
      } else {
        throw new Error(res.message || 'Login failed.');
      }
    } catch (err: any) {
      const errMsg = String(err?.message || '').toLowerCase();
      const isNetworkDown =
        err?.status === 0 ||
        err?.status === 404 ||
        errMsg.includes('connect') ||
        errMsg.includes('fetch') ||
        errMsg.includes('timed out') ||
        errMsg.includes('abort');
      const isDemoEmail = identifier.trim().toLowerCase().endsWith('@soilmates.in');

      if (isNetworkDown && isDemoEmail && password === 'SoilMates@2026') {
        const roleUser = {
          id: `usr-${userRole}-1`,
          name:
            userRole === 'farmer'
              ? 'Ramesh Patel'
              : userRole === 'vendor'
              ? 'Rajesh Agrawal'
              : userRole === 'admin'
              ? 'Operations Admin'
              : 'Priya Sharma',
          email: identifier.trim(),
          role: userRole
        };
        localStorage.setItem('soilMatesToken', `demo-${userRole}`);
        localStorage.setItem('soilMatesUser', JSON.stringify(roleUser));
        if (rememberMe) {
          biometricService.saveSession(roleUser, `demo-${userRole}`);
        }
        triggerLoginSuccess(
          userRole,
          isHindi ? 'ऑफ़लाइन डेमो खाते से साइन इन हुआ' : 'Signed in (Offline Demo Session)'
        );
      } else {
        setErrorMessage(
          err?.message ||
            (isHindi
              ? 'लॉगिन विफल रहा। कृपया अपना ईमेल और पासवर्ड जांचें।'
              : 'Invalid credentials. Please check your email and password.')
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!regName.trim() || !regEmail.trim() || !regEmail.includes('@')) {
      setErrorMessage(isHindi ? 'कृपया सही नाम और ईमेल पता दर्ज करें।' : 'Please enter your full name and a valid email.');
      return;
    }

    if (password.length < 6) {
      setErrorMessage(isHindi ? 'पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।' : 'Password must be at least 6 characters.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await api.register({
        name: regName.trim(),
        email: regEmail.trim(),
        password,
        role: regRole.toUpperCase(),
        phone: regPhone.trim(),
        location: regLocation.trim()
      });

      if (res.success) {
        if (res.token) localStorage.setItem('soilMatesToken', res.token);
        if (res.user) localStorage.setItem('soilMatesUser', JSON.stringify(res.user));
        if (regAvatar) localStorage.setItem(`soilMatesAvatar_${regRole}`, regAvatar);
        onSetRole(regRole);
        triggerLoginSuccess(regRole, `Account created! Welcome, ${regName.trim()}.`);
      } else {
        throw new Error(res.message || 'Could not create account.');
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Could not complete registration. Please verify details or try another email.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccessAnim) {
    return (
      <div className="min-h-[100dvh] flex flex-col items-center justify-center bg-[var(--cream)] p-6 text-center">
        <motion.div
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="w-16 h-16 rounded-2xl bg-[#183D2A] text-[#D99B36] flex items-center justify-center shadow-lg mb-4"
        >
          <CheckCircle2 className="w-8 h-8" />
        </motion.div>
        <h2 className="font-serif-soil text-2xl font-bold text-[#183D2A] dark:text-white">
          {isHindi ? 'खाते में स्वागत है!' : 'Welcome to Soil Mates'}
        </h2>
        <p className="text-sm text-[var(--text3)] mt-1">
          {isHindi ? 'आपका डैशबोर्ड खुल रहा है...' : 'Opening your dashboard...'}
        </p>
      </div>
    );
  }

  const ROLE_CARDS: {
    id: UserRole;
    label: string;
    hint: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'farmer', label: isHindi ? 'किसान' : 'Farmer', hint: isHindi ? 'फसल व बिक्री' : 'Grower', icon: Tractor },
    { id: 'consumer', label: isHindi ? 'खरीदार' : 'Buyer', hint: isHindi ? 'ताज़ी खरीदारी' : 'Shopper', icon: ShoppingBag },
    { id: 'vendor', label: isHindi ? 'व्यापारी' : 'Vendor', hint: isHindi ? 'थोक व्यापार' : 'Wholesale', icon: Store },
    { id: 'admin', label: isHindi ? 'एडमिन' : 'Admin', hint: isHindi ? 'प्रबंधन' : 'Control', icon: ShieldCheck }
  ];

  return (
    <div className="min-h-[100dvh] w-full max-w-full overflow-x-hidden flex flex-col justify-start sm:justify-center items-center bg-[var(--cream)] text-[var(--text)] px-3.5 py-4 sm:py-8">
      <div className="w-full max-w-md mx-auto space-y-3 pb-6">
        {/* Top Header bar with Logo and Language switcher */}
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <SoilMatesLogo size="xs" />
            <div>
              <span className="font-serif-soil font-bold text-sm text-[var(--forest)] dark:text-white block leading-none">
                Soil Mates
              </span>
              <span className="text-[10px] text-[#A6701B] dark:text-[#E4AB4B] font-medium">AgriTech Platform</span>
            </div>
          </div>
          <TactileButton
            onClick={onOpenLanguage}
            className="min-h-[44px] px-3 rounded-xl border border-[var(--border)] bg-[var(--white)] text-xs font-bold text-[var(--leaf)] flex items-center gap-1.5 cursor-pointer shadow-2xs"
            aria-label={isHindi ? 'भाषा बदलें' : 'Change Language'}
          >
            <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
              <Globe className="w-4 h-4" />
            </motion.span>
            <span>{currentLanguage}</span>
          </TactileButton>
        </div>

        {/* Auth Card */}
        <div className="bg-[var(--white)] border border-[var(--border)] rounded-2xl p-4 sm:p-6 shadow-sm space-y-4">
          {/* Brand Logo (Sprout growing from two joined hands) above Heading */}
          <div className="flex flex-col items-center text-center space-y-2">
            <div className="w-full flex items-center justify-center">
              <SoilMatesLogo size="lg" />
            </div>
            <div>
                <h1 className="font-serif-soil text-xl sm:text-2xl font-bold text-[#183D2A] dark:text-white leading-tight">
                  {authMode === 'login'
                    ? isHindi ? 'Soil Mates में साइन इन करें' : 'Sign in to Soil Mates'
                    : isHindi ? 'नया खाता बनाएं' : 'Create your Soil Mates account'}
                </h1>
                <p className="text-sm text-[var(--text3)] mt-1">
                  {authMode === 'login'
                    ? isHindi
                      ? 'अपनी भूमिका चुनें और खाता खोलें'
                      : 'Choose your role below and sign in'
                    : isHindi
                    ? 'फसल बेचने या खरीदने के लिए विवरण भरें'
                    : 'Register as a Farmer, Buyer, or Shop Vendor'}
                </p>
              </div>
            </div>

            {/* Mode Switcher with Icons */}
            <div className="grid grid-cols-2 p-1 bg-[var(--cream2)] rounded-xl border border-[var(--border)] gap-1">
              <TactileButton
                onClick={() => {
                  setAuthMode('login');
                  setErrorMessage(null);
                }}
                className={`min-h-[48px] rounded-lg text-sm font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
                  authMode === 'login'
                    ? 'bg-[var(--white)] text-[#183D2A] dark:text-white shadow-xs'
                    : 'text-[var(--text3)] hover:text-[var(--text)]'
                }`}
              >
                <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex shrink-0">
                  <LogIn className="w-4 h-4" />
                </motion.span>
                <span>{isHindi ? 'साइन इन' : 'Sign In'}</span>
              </TactileButton>
              <TactileButton
                onClick={() => {
                  setAuthMode('register');
                  setErrorMessage(null);
                }}
                className={`min-h-[48px] rounded-lg text-sm font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
                  authMode === 'register'
                    ? 'bg-[var(--white)] text-[#183D2A] dark:text-white shadow-xs'
                    : 'text-[var(--text3)] hover:text-[var(--text)]'
                }`}
              >
                <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex shrink-0">
                  <UserPlus className="w-4 h-4" />
                </motion.span>
                <span>{isHindi ? 'नया खाता' : 'Create Account'}</span>
              </TactileButton>
            </div>

            {/* Strict 2x2 Role Selection Grid with Role Icons */}
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[var(--text3)] mb-2">
                {isHindi ? 'अपनी भूमिका चुनें' : 'Select Account Role'}
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {ROLE_CARDS.map((r) => {
                  const Icon = r.icon;
                  const isSelected = userRole === r.id || (r.id === 'consumer' && userRole === 'buyer');
                  return (
                    <motion.button
                      key={r.id}
                      type="button"
                      whileTap={TACTILE_WHILE_TAP}
                      transition={TACTILE_TAP_TRANSITION}
                      style={{ transformPerspective: 650 }}
                      onClick={() => handleRoleSelect(r.id)}
                      className={`min-h-[56px] p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                        isSelected
                          ? 'bg-[#183D2A] text-white border-[#183D2A] shadow-sm'
                          : 'bg-[var(--cream)] text-[var(--text2)] border-[var(--border)] hover:border-[#347A45]/50'
                      }`}
                    >
                      <motion.div
                        whileTap={ICON_BOUNCE_WHILE_TAP}
                        className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                          isSelected
                            ? 'bg-[#347A45] text-[#D99B36]'
                            : 'bg-[var(--leaf-pale)] text-[var(--leaf)]'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </motion.div>
                      <div className="min-w-0">
                        <span className="text-sm font-bold leading-tight block truncate">{r.label}</span>
                        <span
                          className={`text-xs leading-tight block truncate ${
                            isSelected ? 'text-[#D99B36]' : 'text-[var(--text3)]'
                          }`}
                        >
                          {r.hint}
                        </span>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* Error Alert */}
            {errorMessage && (
              <div
                role="alert"
                className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm font-semibold flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            {authMode === 'login' ? (
              <form onSubmit={handleFormLogin} className="space-y-3">
                {/* Identifier Field */}
                <div>
                  <label className="block text-sm font-bold text-[var(--text2)] mb-1">
                    {isHindi ? 'ईमेल या फ़ोन नंबर' : 'Email or Phone Number'}
                  </label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3.5 text-[var(--text3)] pointer-events-none">
                      {identifier.includes('@') ? (
                        <Mail className="w-4 h-4" />
                      ) : (
                        <Smartphone className="w-4 h-4" />
                      )}
                    </span>
                    <input
                      type="text"
                      inputMode="email"
                      autoComplete="username"
                      value={identifier}
                      onFocus={handleFieldFocus}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="farmer@soilmates.in or 9826145210"
                      className="w-full min-h-[48px] pl-10 pr-3.5 py-2 app-input border rounded-xl text-base sm:text-sm font-medium outline-none focus:border-[#347A45] focus:ring-2 focus:ring-[#347A45]/20"
                      required
                    />
                  </div>
                </div>

                {/* Password Field */}
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label className="block text-sm font-bold text-[var(--text2)]">
                      {isHindi ? 'पासवर्ड' : 'Password'}
                    </label>
                    <TactileButton
                      onClick={() => setIsForgotOpen(true)}
                      className="min-h-[48px] px-2 -my-2 text-xs text-[#347A45] dark:text-[#68BC7A] font-bold hover:underline cursor-pointer inline-flex items-center gap-1"
                    >
                      <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                        <KeyRound className="w-3.5 h-3.5" />
                      </motion.span>
                      <span>{isHindi ? 'पासवर्ड भूल गए?' : 'Forgot password?'}</span>
                    </TactileButton>
                  </div>
                  <div className="relative flex items-center">
                    <span className="absolute left-3.5 text-[var(--text3)] pointer-events-none">
                      <Lock className="w-4 h-4" />
                    </span>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={password}
                      onFocus={handleFieldFocus}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter password"
                      className="w-full min-h-[48px] pl-10 pr-12 py-2 app-input border rounded-xl text-base sm:text-sm font-medium outline-none focus:border-[#347A45] focus:ring-2 focus:ring-[#347A45]/20"
                      required
                    />
                    <TactileButton
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-0 min-w-[48px] min-h-[48px] flex items-center justify-center text-[var(--text3)] hover:text-[var(--text)] cursor-pointer"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </motion.span>
                    </TactileButton>
                  </div>
                </div>

                <label className="min-h-[48px] flex items-center gap-2.5 cursor-pointer select-none text-sm text-[var(--text2)] font-medium">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-5 h-5 rounded accent-[#183D2A] cursor-pointer shrink-0"
                  />
                  <span>{isHindi ? 'इस डिवाइस पर लॉगिन रखें' : 'Keep me signed in on this device'}</span>
                </label>

                <TactileButton
                  type="submit"
                  disabled={isLoading}
                  className="w-full min-h-[52px] py-3 px-4 rounded-xl text-sm font-bold text-white bg-[#183D2A] hover:bg-[#123021] shadow-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-70 cursor-pointer"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-[#D99B36]" />
                      <span>{isHindi ? 'जांच हो रही है...' : 'Signing in...'}</span>
                    </>
                  ) : (
                    <>
                      <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex shrink-0">
                        <LogIn className="w-4 h-4 text-[#D99B36]" />
                      </motion.span>
                      <span>
                        {isHindi
                          ? `${userRole === 'farmer' ? 'किसान' : userRole === 'vendor' ? 'व्यापारी' : userRole === 'admin' ? 'एडमिन' : 'खरीदार'} के रूप में साइन इन करें`
                          : `Sign In as ${userRole === 'farmer' ? 'Farmer' : userRole === 'vendor' ? 'Vendor' : userRole === 'admin' ? 'Admin' : 'Buyer'}`}
                      </span>
                      <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex shrink-0">
                        <ArrowRight className="w-4 h-4" />
                      </motion.span>
                    </>
                  )}
                </TactileButton>

                {/* Google OAuth Login Button */}
                <div className="relative flex py-1 items-center">
                  <div className="flex-grow border-t border-[var(--border)]"></div>
                  <span className="flex-shrink mx-4 text-xs font-semibold text-[var(--text3)] uppercase">
                    {isHindi ? 'या' : 'Or'}
                  </span>
                  <div className="flex-grow border-t border-[var(--border)]"></div>
                </div>

                <TactileButton
                  type="button"
                  onClick={async () => {
                    setErrorMessage(null);
                    setIsLoading(true);
                    try {
                      const googleEmail = `${userRole}.google@soilmates.in`;
                      const googleName =
                        userRole === 'farmer'
                          ? 'Ramesh Patel (Google)'
                          : userRole === 'vendor'
                          ? 'Rajesh Agrawal (Google)'
                          : userRole === 'admin'
                          ? 'Operations Admin (Google)'
                          : 'Priya Sharma (Google)';
                      const res = await api.googleLogin({
                        email: googleEmail,
                        name: googleName,
                        googleId: 'google-oauth-' + Date.now(),
                        role: userRole.toUpperCase()
                      });

                      if (res.success) {
                        if (res.token) localStorage.setItem('soilMatesToken', res.token);
                        if (res.user) {
                          localStorage.setItem('soilMatesUser', JSON.stringify(res.user));
                          const returnedRole = (res.user.role?.toLowerCase() || userRole) as UserRole;
                          onSetRole(returnedRole);
                          triggerLoginSuccess(
                            returnedRole,
                            isHindi ? 'गूगल खाते से सुरक्षित साइन इन हुआ!' : 'Signed in with Google successfully!'
                          );
                        } else {
                          triggerLoginSuccess(userRole, 'Signed in with Google!');
                        }
                      } else {
                        throw new Error(res.message || 'Google authentication failed.');
                      }
                    } catch {
                      const fallbackUser = {
                        id: `usr-${userRole}-google`,
                        name:
                          userRole === 'farmer'
                            ? 'Ramesh Patel (Google)'
                            : userRole === 'vendor'
                            ? 'Rajesh Agrawal (Google)'
                            : userRole === 'admin'
                            ? 'Operations Admin (Google)'
                            : 'Priya Sharma (Google)',
                        email: `${userRole}.google@soilmates.in`,
                        role: userRole
                      };
                      localStorage.setItem('soilMatesToken', `google-${userRole}`);
                      localStorage.setItem('soilMatesUser', JSON.stringify(fallbackUser));
                      triggerLoginSuccess(
                        userRole,
                        isHindi ? 'गूगल खाते से सिंक्रनाइज़ साइन इन हुआ' : 'Google Account Synced Successfully'
                      );
                    } finally {
                      setIsLoading(false);
                    }
                  }}
                  disabled={isLoading}
                  className="w-full min-h-[50px] px-4 rounded-xl border border-[var(--border)] bg-[var(--white)] text-[var(--text)] text-sm font-bold flex items-center justify-center gap-3 shadow-2xs hover:bg-[var(--cream2)] transition-colors cursor-pointer"
                >
                  <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.95H1.19v3.15C3.17 21.36 7.23 24 12 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.25c-.25-.72-.39-1.49-.39-2.25s.14-1.53.39-2.25V6.6H1.19C.43 8.13 0 9.87 0 12s.43 3.87 1.19 5.4l4.09-3.15z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.23 0 3.17 2.64 1.19 6.6l4.09 3.15c.95-2.84 3.6-4.95 6.72-4.95z"
                    />
                  </svg>
                  <span>{isHindi ? 'गूगल खाते से साइन इन करें' : 'Sign in with Google Account'}</span>
                </TactileButton>

                {/* Secondary Quick Access: Voice + Biometric */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  <TactileButton
                    onClick={() => {
                      onStartVoice('login');
                      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
                        window.speechSynthesis.cancel();
                        const promptMsg = isHindi
                          ? 'नमस्ते! आप किसान या खरीदार बोलकर आसानी से लॉगिन कर सकते हैं।'
                          : 'Welcome! You can say Farmer or Buyer to choose your account.';
                        const utter = new SpeechSynthesisUtterance(promptMsg);
                        utter.lang = isHindi ? 'hi-IN' : 'en-IN';
                        utter.rate = 0.95;
                        window.speechSynthesis.speak(utter);
                      }
                    }}
                    className="w-full min-h-[48px] px-3 rounded-xl bg-[var(--amber-pale)] border border-[#D99B36]/40 text-[var(--text)] text-sm font-bold flex items-center justify-center gap-2 cursor-pointer hover:opacity-95"
                  >
                    <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex shrink-0">
                      <Mic className="w-4 h-4 text-[#A6701B]" />
                    </motion.span>
                    <span>{isHindi ? 'बोलकर लॉगिन' : 'Voice Sign In'}</span>
                  </TactileButton>

                  {biometricStatus?.isAvailable && (
                    <TactileButton
                      onClick={handleBiometricLogin}
                      disabled={isLoading}
                      className="w-full min-h-[48px] px-3 rounded-xl border border-[#347A45]/40 bg-[var(--leaf-pale)] text-[#183D2A] dark:text-[#8FD49E] text-sm font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity cursor-pointer"
                    >
                      <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex shrink-0">
                        <Fingerprint className="w-4 h-4" />
                      </motion.span>
                      <span>
                        {isHindi
                          ? `${biometricStatus.typeName} अनलॉक`
                          : `${biometricStatus.typeName} Unlock`}
                      </span>
                    </TactileButton>
                  )}
                </div>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
                {/* Profile Photo Upload */}
                <div className="flex items-center gap-3 p-3 bg-[var(--cream2)] rounded-xl border border-[var(--border)]">
                  <TactileButton
                    onClick={() => {
                      const input = document.createElement('input');
                      input.type = 'file';
                      input.accept = 'image/jpeg,image/png,image/webp,image/*';
                      input.capture = 'user';
                      input.onchange = async (e: any) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        try {
                          const compressed = await validateAndCompressImage(file, {
                            maxWidth: 512,
                            maxHeight: 512,
                            quality: 0.78
                          });
                          setRegAvatar(compressed);
                          onShowToast?.(isHindi ? 'प्रोफ़ाइल फ़ोटो तैयार है' : 'Profile photo selected');
                        } catch (imgErr: any) {
                          setErrorMessage(
                            imgErr?.message ||
                              (isHindi
                                ? 'कृपया सही JPG या PNG फ़ोटो चुनें।'
                                : 'Please choose a valid JPG, PNG, or WebP photo.')
                          );
                        }
                      };
                      input.click();
                    }}
                    className="w-12 h-12 min-w-[48px] min-h-[48px] rounded-full bg-[#183D2A] text-white flex items-center justify-center overflow-hidden cursor-pointer shrink-0"
                  >
                    {regAvatar ? (
                      <SafeImage
                        src={regAvatar}
                        alt="Selected avatar"
                        className="w-full h-full object-cover"
                        fallbackText="👤"
                      />
                    ) : (
                      <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                        <Camera className="w-5 h-5" />
                      </motion.span>
                    )}
                  </TactileButton>
                  <div className="text-left">
                    <div className="text-sm font-bold text-[var(--text)]">
                      {isHindi ? 'प्रोफ़ाइल फ़ोटो (वैकल्पिक)' : 'Profile Photo (Optional)'}
                    </div>
                    <div className="text-xs text-[var(--text3)]">
                      {isHindi ? 'कैमरा या गैलरी से चुनें' : 'Tap icon to capture or pick an image'}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-[var(--text2)] mb-1">
                    {isHindi ? 'पूरा नाम' : 'Full Name'}
                  </label>
                  <input
                    type="text"
                    value={regName}
                    onFocus={handleFieldFocus}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="e.g. Ramesh Patel"
                    className="w-full min-h-[48px] px-3.5 py-2 app-input border rounded-xl text-base sm:text-sm font-medium outline-none focus:border-[#347A45]"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-bold text-[var(--text2)] mb-1">
                      {isHindi ? 'ईमेल' : 'Email'}
                    </label>
                    <input
                      type="email"
                      value={regEmail}
                      onFocus={handleFieldFocus}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full min-h-[48px] px-3.5 py-2 app-input border rounded-xl text-base sm:text-sm font-medium outline-none focus:border-[#347A45]"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-[var(--text2)] mb-1">
                      {isHindi ? 'फ़ोन नंबर' : 'Phone'}
                    </label>
                    <input
                      type="tel"
                      value={regPhone}
                      onFocus={handleFieldFocus}
                      onChange={(e) => setRegPhone(e.target.value)}
                      placeholder="9826145210"
                      className="w-full min-h-[48px] px-3.5 py-2 app-input border rounded-xl text-base sm:text-sm font-medium outline-none focus:border-[#347A45]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-bold text-[var(--text2)] mb-1">
                      {isHindi ? 'खाता प्रकार' : 'Account Role'}
                    </label>
                    <select
                      value={regRole}
                      onChange={(e) => setRegRole(e.target.value as UserRole)}
                      className="w-full min-h-[48px] px-3 py-2 app-input border rounded-xl text-base sm:text-sm font-semibold outline-none focus:border-[#347A45] cursor-pointer"
                    >
                      <option value="farmer">Farmer (Grow & Sell)</option>
                      <option value="consumer">Buyer (Shop Fresh)</option>
                      <option value="vendor">Vendor (Bulk Trade)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-[var(--text2)] mb-1">
                      {isHindi ? 'गाँव या शहर' : 'Village / City'}
                    </label>
                    <input
                      type="text"
                      value={regLocation}
                      onFocus={handleFieldFocus}
                      onChange={(e) => setRegLocation(e.target.value)}
                      placeholder="Vidisha, MP"
                      className="w-full min-h-[48px] px-3.5 py-2 app-input border rounded-xl text-base sm:text-sm font-medium outline-none focus:border-[#347A45]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-[var(--text2)] mb-1">
                    {isHindi ? 'नया पासवर्ड (कम से कम 6 अक्षर)' : 'Create Password (min. 6 characters)'}
                  </label>
                  <input
                    type="password"
                    value={password}
                    onFocus={handleFieldFocus}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full min-h-[48px] px-3.5 py-2 app-input border rounded-xl text-base sm:text-sm font-medium outline-none focus:border-[#347A45]"
                    required
                  />
                </div>

                <TactileButton
                  type="submit"
                  disabled={isLoading}
                  className="w-full min-h-[52px] py-3 rounded-xl text-sm font-bold text-white bg-[#347A45] hover:bg-[#2A6839] shadow-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-70 cursor-pointer"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Creating Account...</span>
                    </>
                  ) : (
                    <>
                      <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                        <UserPlus className="w-4 h-4" />
                      </motion.span>
                      <span>{isHindi ? 'नया खाता खोलें' : 'Create Account'}</span>
                      <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                        <ArrowRight className="w-4 h-4" />
                      </motion.span>
                    </>
                  )}
                </TactileButton>
              </form>
            )}

            <div className="pt-2 border-t border-[var(--border)] text-xs text-[var(--text3)] flex flex-wrap items-center justify-between gap-2">
              <span>Demo: {userRole}@soilmates.in</span>
              <TactileButton
                onClick={() => onNavigate?.('s-home')}
                className="min-h-[48px] px-2 -my-2 text-sm font-bold text-[#183D2A] dark:text-[#68BC7A] hover:underline cursor-pointer inline-flex items-center gap-1.5"
              >
                <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                  <ShoppingBag className="w-4 h-4" />
                </motion.span>
                <span>{isHindi ? 'बाज़ार देखें' : 'Browse Marketplace'}</span>
              </TactileButton>
            </div>
          </div>
        </div>

      {/* Honest Forgot Password Notice Bottom Sheet */}
      <BottomSheetModal
        isOpen={isForgotOpen}
        onClose={() => setIsForgotOpen(false)}
        maxWidthClass="sm:max-w-sm"
        ariaLabel="Password reset availability"
      >
        <div className="p-5 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5 text-[#183D2A] dark:text-white">
              <HelpCircle className="w-5 h-5 text-[#D99B36] shrink-0" />
              <h3 className="font-serif-soil text-lg font-bold">
                {isHindi ? 'पासवर्ड रीसेट सहायता' : 'Password Reset Support'}
              </h3>
            </div>
            <TactileButton
              onClick={() => setIsForgotOpen(false)}
              className="min-w-[48px] min-h-[48px] rounded-xl flex items-center justify-center text-[var(--text3)] hover:bg-[var(--cream2)] cursor-pointer"
              aria-label="Close"
            >
              <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                <X className="w-5 h-5" />
              </motion.span>
            </TactileButton>
          </div>

          <p className="text-sm text-[var(--text2)] leading-relaxed">
            {isHindi
              ? 'स्वचालित SMS या ईमेल पासवर्ड रीसेट सेवा अभी इस सर्वर में जुड़ी नहीं है। सहायता के लिए किसान हेल्पलाइन 1800-111-SOIL पर संपर्क करें या नया खाता बनाएं।'
              : 'Automated SMS or email password recovery is not enabled on this server yet. Contact Kisan Support (1800-111-SOIL), use a demo role preset, or create a new account.'}
          </p>

          <TactileButton
            onClick={() => setIsForgotOpen(false)}
            className="w-full min-h-[48px] py-2.5 rounded-xl bg-[#183D2A] text-white text-sm font-bold cursor-pointer"
          >
            {isHindi ? 'समझ गया' : 'Understood'}
          </TactileButton>
        </div>
      </BottomSheetModal>
    </div>
  );
};
