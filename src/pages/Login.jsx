const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

import LiquidBackground from '@/components/LiquidBackground';

export default function Login() {
  const [step, setStep] = useState('login'); // login | register | otp | forgot
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [forgotSent, setForgotSent] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    await db.auth.loginViaEmailPassword(email, password);
    window.location.href = '/';
    setLoading(false);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    if (password !== confirmPassword) { setError('Passwords do not match'); return; }
    setLoading(true);
    await db.auth.register({ email, password });
    setStep('otp');
    setLoading(false);
  };

  const handleOtp = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    const res = await db.auth.verifyOtp({ email, otpCode: otp });
    db.auth.setToken(res.access_token);
    window.location.href = '/';
    setLoading(false);
  };

  const handleForgot = async (e) => {
    e.preventDefault();
    setLoading(true);
    await db.auth.resetPasswordRequest(email).catch(() => {});
    setForgotSent(true);
    setLoading(false);
  };

  const socialLogin = (provider) => db.auth.loginWithProvider(provider, '/');

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative" style={{ background: 'var(--sand-white)' }}>
      <LiquidBackground />
      <motion.div
        className="glass-card p-10 w-full max-w-md z-10 relative"
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="text-center mb-8">
          <p className="font-display text-3xl font-light" style={{ color: 'var(--deep-driftwood)' }}>Knotty Dolls</p>
          <p className="text-xs tracking-widest font-body mt-0.5 mb-4" style={{ color: 'var(--warm-coral)' }}>HAVEN</p>
          <p className="font-body text-base" style={{ color: 'var(--deep-driftwood)', opacity: 0.7 }}>
            {step === 'login' ? 'Welcome back' : step === 'register' ? 'Create your account' : step === 'otp' ? 'Verify your email' : 'Reset your password'}
          </p>
        </div>

        {error && <p className="text-sm font-body mb-4 p-3 rounded-xl" style={{ background: 'rgba(232,128,106,0.15)', color: 'var(--warm-coral)' }}>{error}</p>}

        {step === 'login' && (
          <form onSubmit={handleLogin} className="space-y-4">
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" required
              className="w-full px-4 py-3 rounded-2xl text-base font-body border focus:outline-none"
              style={{ background: 'rgba(255,255,255,0.7)', borderColor: 'var(--ocean-mist)', color: 'var(--deep-driftwood)', fontSize: '16px' }} />
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" required
              className="w-full px-4 py-3 rounded-2xl text-base font-body border focus:outline-none"
              style={{ background: 'rgba(255,255,255,0.7)', borderColor: 'var(--ocean-mist)', color: 'var(--deep-driftwood)', fontSize: '16px' }} />
            <button type="submit" disabled={loading} className="btn-coral w-full py-3 text-base disabled:opacity-60">
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
            <div className="text-right">
              <button type="button" onClick={() => setStep('forgot')} className="text-sm font-body" style={{ color: 'var(--warm-coral)' }}>
                Forgot password?
              </button>
            </div>
          </form>
        )}

        {step === 'register' && (
          <form onSubmit={handleRegister} className="space-y-4">
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" required
              className="w-full px-4 py-3 rounded-2xl text-base font-body border focus:outline-none"
              style={{ background: 'rgba(255,255,255,0.7)', borderColor: 'var(--ocean-mist)', color: 'var(--deep-driftwood)', fontSize: '16px' }} />
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" required
              className="w-full px-4 py-3 rounded-2xl text-base font-body border focus:outline-none"
              style={{ background: 'rgba(255,255,255,0.7)', borderColor: 'var(--ocean-mist)', color: 'var(--deep-driftwood)', fontSize: '16px' }} />
            <input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="Confirm Password" required
              className="w-full px-4 py-3 rounded-2xl text-base font-body border focus:outline-none"
              style={{ background: 'rgba(255,255,255,0.7)', borderColor: 'var(--ocean-mist)', color: 'var(--deep-driftwood)', fontSize: '16px' }} />
            <button type="submit" disabled={loading} className="btn-coral w-full py-3 text-base disabled:opacity-60">
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>
        )}

        {step === 'otp' && (
          <form onSubmit={handleOtp} className="space-y-4">
            <p className="text-sm font-body text-center" style={{ color: 'var(--muted-foreground)' }}>Enter the 6-digit code sent to {email}</p>
            <input type="text" value={otp} onChange={e => setOtp(e.target.value)} placeholder="000000" maxLength={6}
              className="w-full px-4 py-3 rounded-2xl text-base font-body border focus:outline-none text-center tracking-widest"
              style={{ background: 'rgba(255,255,255,0.7)', borderColor: 'var(--ocean-mist)', color: 'var(--deep-driftwood)', fontSize: '16px' }} />
            <button type="submit" disabled={loading} className="btn-coral w-full py-3 text-base disabled:opacity-60">
              {loading ? 'Verifying...' : 'Verify Email'}
            </button>
            <button type="button" onClick={() => db.auth.resendOtp(email)} className="w-full text-sm font-body" style={{ color: 'var(--warm-coral)' }}>
              Resend code
            </button>
          </form>
        )}

        {step === 'forgot' && (
          <form onSubmit={handleForgot} className="space-y-4">
            {forgotSent ? (
              <p className="text-sm font-body text-center py-4" style={{ color: 'var(--deep-driftwood)' }}>
                If that email is registered, you'll receive a reset link shortly.
              </p>
            ) : (
              <>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Your email" required
                  className="w-full px-4 py-3 rounded-2xl text-base font-body border focus:outline-none"
                  style={{ background: 'rgba(255,255,255,0.7)', borderColor: 'var(--ocean-mist)', color: 'var(--deep-driftwood)', fontSize: '16px' }} />
                <button type="submit" disabled={loading} className="btn-coral w-full py-3 text-base disabled:opacity-60">
                  {loading ? 'Sending...' : 'Send Reset Link'}
                </button>
              </>
            )}
          </form>
        )}

        {/* Social login */}
        {(step === 'login' || step === 'register') && (
          <div className="mt-6 space-y-3">
            <div className="flex items-center gap-3 my-4">
              <div className="flex-1 h-px" style={{ background: 'var(--ocean-mist)' }} />
              <span className="text-xs font-body" style={{ color: 'var(--muted-foreground)' }}>or continue with</span>
              <div className="flex-1 h-px" style={{ background: 'var(--ocean-mist)' }} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              {['google', 'apple', 'facebook', 'microsoft'].map(p => (
                <button key={p} onClick={() => socialLogin(p)} className="btn-glass py-2.5 text-sm capitalize flex items-center justify-center gap-2">
                  {p === 'google' && '🔴'}{p === 'apple' && '🍎'}{p === 'facebook' && '🔵'}{p === 'microsoft' && '🟦'}
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Toggle sign in / register */}
        <div className="mt-6 text-center">
          {step === 'login' && (
            <p className="text-sm font-body" style={{ color: 'var(--muted-foreground)' }}>
              No account?{' '}
              <button onClick={() => setStep('register')} className="font-medium" style={{ color: 'var(--warm-coral)' }}>Register</button>
            </p>
          )}
          {(step === 'register' || step === 'forgot') && (
            <p className="text-sm font-body" style={{ color: 'var(--muted-foreground)' }}>
              Have an account?{' '}
              <button onClick={() => setStep('login')} className="font-medium" style={{ color: 'var(--warm-coral)' }}>Sign In</button>
            </p>
          )}
        </div>
      </motion.div>
    </div>
  );
}