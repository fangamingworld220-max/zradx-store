import React, { useState, useEffect } from 'react';
import { 
  CheckCircle2, 
  RotateCw, 
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  Eye,
  EyeOff
} from 'lucide-react';
import { store } from '../lib/firebase';
import { UserProfile } from '../types';

interface LoginInterfaceProps {
  onSuccess: (user: UserProfile) => void;
  onClose?: () => void;
}

export const LoginInterface: React.FC<LoginInterfaceProps> = ({ 
  onSuccess, 
  onClose
}) => {
  // UI States
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [showAdminPassword, setShowAdminPassword] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [isAdminPasswordVisible, setIsAdminPasswordVisible] = useState(false);

  // Google OAuth triggers
  const handleGoogleSignIn = async () => {
    setLoading(true);
    setAuthError('');
    setAuthSuccess('');
    try {
      const user = await store.loginWithGoogle();
      setAuthSuccess(`Authenticated securely! Welcome @${user.displayName || 'Gamer'}`);
      setTimeout(() => {
        onSuccess(user);
      }, 1000);
    } catch (err: any) {
      console.error(err);
      setAuthError(err.message || 'Google Auth Popup closed or failed.');
    } finally {
      setLoading(false);
    }
  };

  // Facebook OAuth simulated triggers
  const handleFacebookSignIn = async () => {
    setLoading(true);
    setAuthError('');
    setAuthSuccess('');
    try {
      await new Promise(resolve => setTimeout(resolve, 600));
      setAuthError('Facebook Sign-In is currently unavailable in this environment. Please authenticate via Google or standard credentials.');
    } catch (err: any) {
      console.error(err);
      setAuthError('Facebook Auth integration failed.');
    } finally {
      setLoading(false);
    }
  };

  // Twitter OAuth simulated triggers
  const handleTwitterSignIn = async () => {
    setLoading(true);
    setAuthError('');
    setAuthSuccess('');
    try {
      await new Promise(resolve => setTimeout(resolve, 600));
      setAuthError('Twitter Sign-In is currently unavailable in this environment. Please authenticate via Google or standard credentials.');
    } catch (err: any) {
      console.error(err);
      setAuthError('Twitter Auth integration failed.');
    } finally {
      setLoading(false);
    }
  };

  // Administrator Access trigger
  const handleAdminSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminPassword) {
      setAuthError('Please enter the administrator password.');
      return;
    }
    setLoading(true);
    setAuthError('');
    setAuthSuccess('');
    try {
      await new Promise(resolve => setTimeout(resolve, 600));
      const user = await store.loginWithPassword('shbubaneshori@gmail.com', adminPassword);
      setAuthSuccess(`Authenticated as ZRADX Administrator! Welcome Back.`);
      setTimeout(() => {
        onSuccess(user);
      }, 1000);
    } catch (err: any) {
      console.error(err);
      setAuthError(err.message || 'Administrative Login failed. Invalid Password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full flex flex-col gap-5 text-left font-sans select-none relative z-10" id="login-form-container">
      
      {/* Header instructions */}
      <div className="space-y-1 mt-1 text-center flex flex-col items-center select-none" id="login-header-group">
        <h3 
          className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-cyan-400 to-purple-400 uppercase tracking-wide transition-all active:opacity-80"
          id="login-header-title"
        >
          Access ZRADX Account
        </h3>
        <p className="text-[10px] font-mono text-cyan-400 uppercase font-semibold tracking-wider">
          Sign In instantly with social providers
        </p>
      </div>

      {/* error/success alerts */}
      {authError && (
        <div className="p-3 bg-red-950/60 border border-red-800 text-red-200 rounded-xl text-xs flex items-start gap-2.5 animate-pulse" id="auth-alert-error">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-400 mt-0.5" />
          <span>{authError}</span>
        </div>
      )}

      {authSuccess && (
        <div className="p-3 bg-emerald-950/60 border border-emerald-800 text-emerald-200 rounded-xl text-xs flex items-start gap-2.5" id="auth-alert-success">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400 mt-0.5" />
          <span>{authSuccess}</span>
        </div>
      )}

      {/* Primary Google/Facebook/Twitter Get Started Buttons */}
      <div className="space-y-3" id="social-auth-block">
        
        {/* Google Sign-In */}
        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={loading}
          className="w-full flex items-center justify-between py-3 px-5 bg-slate-900 border border-slate-800/80 hover:border-cyan-500/40 text-white font-mono text-xs font-black rounded-xl transition-all cursor-pointer active:scale-98 shadow-md relative overflow-hidden group/btn"
          id="btn-google-oauth-signin"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 via-violet-500/5 to-purple-500/5 opacity-0 group-hover/btn:opacity-100 transition-opacity"></div>
          
          <div className="flex items-center gap-3 relative z-10">
            {/* Logo element representation */}
            <svg className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover/btn:scale-110" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335" />
            </svg>
            <span className="uppercase tracking-wider">Get Started with Google</span>
          </div>

          <div className="flex items-center gap-1 relative z-10">
            {loading ? (
              <RotateCw className="w-4 h-4 animate-spin text-cyan-400" />
            ) : (
              <ArrowRight className="w-4 h-4 text-cyan-400 group-hover/btn:translate-x-1.5 transition-transform duration-200" />
            )}
          </div>
          
          <span className="absolute top-0 right-4 bg-cyan-400/10 border-b border-x border-cyan-500/30 text-[6px] text-cyan-400 font-extrabold px-1.5 py-0.5 rounded-b uppercase tracking-widest group-hover/btn:bg-cyan-400/20 transition-colors">GOOGLE</span>
        </button>

        {/* Facebook Sign-In */}
        <button
          type="button"
          onClick={handleFacebookSignIn}
          disabled={loading}
          className="w-full flex items-center justify-between py-3 px-5 bg-slate-900 border border-slate-800/80 hover:border-blue-500/40 text-white font-mono text-xs font-black rounded-xl transition-all cursor-pointer active:scale-98 shadow-md relative overflow-hidden group/btn"
          id="btn-facebook-oauth-signin"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-indigo-500/5 opacity-0 group-hover/btn:opacity-100 transition-opacity"></div>
          
          <div className="flex items-center gap-3 relative z-10">
            <svg className="w-4 h-4 shrink-0 text-blue-500 fill-current transition-transform duration-200 group-hover/btn:scale-110" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
            </svg>
            <span className="uppercase tracking-wider">Get Started with Facebook</span>
          </div>

          <div className="flex items-center gap-1 relative z-10">
            {loading ? (
              <RotateCw className="w-4 h-4 animate-spin text-blue-400" />
            ) : (
              <ArrowRight className="w-4 h-4 text-blue-400 group-hover/btn:translate-x-1.5 transition-transform duration-200" />
            )}
          </div>
          
          <span className="absolute top-0 right-4 bg-blue-400/10 border-b border-x border-blue-500/30 text-[6px] text-blue-400 font-extrabold px-1.5 py-0.5 rounded-b uppercase tracking-widest group-hover/btn:bg-blue-400/20 transition-colors">FACEBOOK</span>
        </button>

        {/* Twitter Sign-In */}
        <button
          type="button"
          onClick={handleTwitterSignIn}
          disabled={loading}
          className="w-full flex items-center justify-between py-3 px-5 bg-slate-900 border border-slate-800/80 hover:border-sky-500/40 text-white font-mono text-xs font-black rounded-xl transition-all cursor-pointer active:scale-98 shadow-md relative overflow-hidden group/btn"
          id="btn-twitter-oauth-signin"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-sky-500/5 to-cyan-500/5 opacity-0 group-hover/btn:opacity-100 transition-opacity"></div>
          
          <div className="flex items-center gap-3 relative z-10">
            <svg className="w-4 h-4 shrink-0 text-sky-400 fill-current transition-transform duration-200 group-hover/btn:scale-110" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
            </svg>
            <span className="uppercase tracking-wider">Get Started with Twitter</span>
          </div>

          <div className="flex items-center gap-1 relative z-10">
            {loading ? (
              <RotateCw className="w-4 h-4 animate-spin text-sky-400" />
            ) : (
              <ArrowRight className="w-4 h-4 text-sky-400 group-hover/btn:translate-x-1.5 transition-transform duration-200" />
            )}
          </div>
          
          <span className="absolute top-0 right-4 bg-sky-400/10 border-b border-x border-sky-500/30 text-[6px] text-sky-400 font-extrabold px-1.5 py-0.5 rounded-b uppercase tracking-widest group-hover/btn:bg-sky-400/20 transition-colors">TWITTER</span>
        </button>

        {/* Small Admin Login Button */}
        <div className="pt-2.5 flex flex-col items-center gap-2" id="admin-entrance-zone">
          {!showAdminPassword ? (
            <button
              type="button"
              onClick={() => {
                setShowAdminPassword(true);
                setAuthError('');
                setAuthSuccess('');
              }}
              disabled={loading}
              className="flex items-center gap-1.5 px-3 py-1 bg-slate-950/40 border border-slate-800/80 hover:border-red-500/40 hover:bg-red-500/5 text-slate-400 hover:text-red-300 font-mono text-[9px] font-bold rounded-lg transition-all cursor-pointer active:scale-98 shadow-sm group/admin"
              id="btn-admin-login-shortcut"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-slate-500 group-hover/admin:text-red-400 transition-colors" />
              <span className="uppercase tracking-widest">Access Admin Control Console</span>
            </button>
          ) : (
            <form onSubmit={handleAdminSignIn} className="w-full flex flex-col gap-2 p-3 bg-red-950/10 border border-red-950/30 rounded-xl animate-fade-in" id="admin-password-form">
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-mono text-red-400 font-bold uppercase tracking-wider flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-red-500" /> Administrative Shield
                </span>
                <button 
                  type="button" 
                  onClick={() => {
                    setShowAdminPassword(false);
                    setAdminPassword('');
                    setIsAdminPasswordVisible(false);
                  }}
                  className="text-[9px] text-slate-400 hover:text-slate-200 uppercase font-mono tracking-widest cursor-pointer"
                >
                  Cancel
                </button>
              </div>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <input
                    type={isAdminPasswordVisible ? "text" : "password"}
                    placeholder="Enter admin password"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    className="w-full pl-3 pr-8 py-1.5 bg-slate-950 border border-slate-800 focus:border-red-500/50 text-white rounded-lg text-xs font-mono outline-none"
                    disabled={loading}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setIsAdminPasswordVisible(!isAdminPasswordVisible)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors p-1 rounded-md"
                    title={isAdminPasswordVisible ? "Hide Password" : "Show Password"}
                  >
                    {isAdminPasswordVisible ? (
                      <EyeOff className="w-3.5 h-3.5" />
                    ) : (
                      <Eye className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-3 py-1.5 bg-red-950/80 text-red-200 hover:text-white hover:bg-red-900 border border-red-800/80 rounded-lg text-[10px] font-extrabold font-mono transition-colors cursor-pointer uppercase tracking-wider h-full shrink-0"
                >
                  {loading ? <RotateCw className="w-3 h-3 animate-spin" /> : 'Confirm'}
                </button>
              </div>
            </form>
          )}
        </div>

      </div>



    </div>
  );
};
