import React, { useState, useEffect } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import AuthProductShowcase from '../components/Auth/AuthProductShowcase';
import { ThemeToggle } from '../components/ui/ThemeToggle';
import Button from '../components/ui/Button';
import Spinner from '../components/ui/Spinner';
import { MeridianLogoMark } from '../components/shared/MeridianLogo';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../components/ui/Toast';
import { changePassword } from '../api/auth';
import {
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  LogOut,
  ShieldCheck
} from 'lucide-react';

export default function ChangePasswordPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const { user, loading, logoutUser, refreshUser, setUser } = useAuth();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    document.title = 'Change Password | Meridian';
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen w-screen bg-app flex flex-col items-center justify-center space-y-4">
        <Spinner size="xl" />
        <p className="text-sm font-semibold text-text-secondary">Loading...</p>
      </div>
    );
  }

  if (!user && !isSuccess) {
    return <Navigate to="/login" replace />;
  }

  const mustChange = Boolean(user?.must_change_password);
  const passwordsMismatch = Boolean(confirmPassword && newPassword !== confirmPassword);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!mustChange && !currentPassword) {
      setErrorMsg('Please enter your current password.');
      return;
    }

    if (!newPassword || newPassword.length < 8) {
      setErrorMsg('New password must be at least 8 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMsg('New password and confirm password do not match.');
      return;
    }

    setIsLoading(true);
    try {
      await changePassword(mustChange ? undefined : currentPassword, newPassword);
      setIsSuccess(true);
      if (mustChange) {
        setUser((prev) => (prev ? { ...prev, must_change_password: false } : prev));
        await refreshUser();
        toast.show('Password updated! Welcome to Meridian.', 'success');
        navigate('/', { replace: true });
      } else {
        toast.show('Password updated! Please sign in with your new password.', 'success');
        try {
          await logoutUser();
        } catch {
          // Session already revoked server-side by handlePasswordChange
        }
        navigate('/login', { replace: true });
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Failed to update password. Please check password requirements.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await logoutUser();
    } catch {
      // Ignore logout errors
    }
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen lg:h-screen w-screen bg-surface flex flex-col lg:flex-row select-none overflow-x-hidden lg:overflow-hidden">
      {/* Left 50%: Brand Product Showcase */}
      <div className="hidden lg:block lg:w-1/2 h-full border-r border-border shrink-0 overflow-hidden">
        <AuthProductShowcase
          badge="Required Security Step"
          title="Set a new password to activate your account."
          description="For your security, please choose a strong personal password before accessing your workspace."
        />
      </div>

      {/* Right 50%: Change Password Form */}
      <div className="w-full lg:w-1/2 flex-1 lg:flex-initial lg:h-full flex flex-col justify-between p-4 sm:p-8 lg:p-10 bg-surface relative overflow-y-auto no-scrollbar">
        {/* Top Right Controls */}
        <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 mb-3">
          {user?.email && (
            <span className="text-xs text-text-muted truncate max-w-[200px] sm:max-w-xs">
              Signed in as <strong className="text-text-primary">{user.email}</strong>
            </span>
          )}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-text-secondary hover:text-danger hover:bg-danger-tint border border-border/70 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign out</span>
            </button>
            <ThemeToggle />
          </div>
        </div>

        {/* Center Form Body */}
        <div className="w-full max-w-[460px] sm:max-w-[480px] mx-auto my-auto py-2 min-w-0">
          <div className="text-center sm:text-left mb-6">
            <div className="inline-flex items-center justify-center w-11 h-11 mb-3 rounded-xl bg-surface border border-border/80 text-text-primary shadow-xs">
              {isSuccess ? <CheckCircle2 className="w-6 h-6 text-success" /> : <MeridianLogoMark size={24} variant="brand" />}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-text-primary tracking-tight">
              {mustChange ? 'Password change required' : 'Change password'}
            </h1>
            <p className="mt-1.5 text-xs sm:text-sm text-text-secondary">
              {mustChange
                ? 'Your administrator reset your password. Create a new personal password to continue.'
                : 'Choose a strong password for your Meridian account.'}
            </p>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3.5 mb-5 text-xs text-danger-text bg-danger-tint border border-danger/30 rounded-xl"
            >
              <AlertCircle className="w-4 h-4 text-danger shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {!mustChange && (
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-text-secondary">Current Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showCurrent ? 'text' : 'password'}
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                    className="w-full pl-10 pr-10 py-2.5 bg-surface border border-border focus:border-primary rounded-xl text-sm font-medium text-text-primary outline-hidden"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrent((v) => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary p-1 cursor-pointer"
                    aria-label={showCurrent ? 'Hide current password' : 'Show current password'}
                  >
                    {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-text-secondary">New Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type={showNew ? 'text' : 'password'}
                  required
                  autoFocus
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password (min 8 chars)"
                  className="w-full pl-10 pr-10 py-2.5 bg-surface border border-border focus:border-primary rounded-xl text-sm font-medium text-text-primary outline-hidden"
                />
                <button
                  type="button"
                  onClick={() => setShowNew((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary p-1 cursor-pointer"
                  aria-label={showNew ? 'Hide new password' : 'Show new password'}
                >
                  {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-text-secondary">Confirm New Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type={showConfirm ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className={`w-full pl-10 pr-10 py-2.5 bg-surface border rounded-xl text-sm font-medium text-text-primary outline-hidden ${
                    passwordsMismatch
                      ? 'border-danger focus:border-danger'
                      : 'border-border focus:border-primary'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary p-1 cursor-pointer"
                  aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                >
                  {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {passwordsMismatch && (
                <p className="text-[11px] text-danger font-medium">Passwords do not match</p>
              )}
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isLoading}
              disabled={passwordsMismatch}
              rightIcon={<ArrowRight className="w-4 h-4" />}
              className="w-full cursor-pointer shadow-xs"
            >
              Update Password &amp; Continue
            </Button>
          </form>
        </div>

        {/* Bottom Security Strip */}
        <div className="mt-4 pt-3 border-t border-border/60 flex items-center justify-center sm:justify-start gap-2 text-[11px] text-text-muted">
          <ShieldCheck className="w-3.5 h-3.5 text-primary shrink-0" />
          <span>Use at least 8 characters with uppercase, lowercase, number, and symbol.</span>
        </div>
      </div>
    </div>
  );
}
