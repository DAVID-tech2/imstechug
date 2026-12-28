import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Lock, Mail, User } from 'lucide-react';
import ImstechLogo from '../components/ImstechLogo.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';

export default function Auth() {
  const { signIn, signUp, signInWithGoogle, resetPassword, isFirebaseConfigured } = useAuth();
  const { showToast } = useCart();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const nextPath = searchParams.get('next') || '/account';

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === 'login') {
        await signIn({ email, password });
        showToast('Welcome back to IMSTECH!');
      } else {
        await signUp({ name, phone, email, password });
        showToast('Account created!');
      }
      navigate(nextPath, { replace: true });
    } catch (err) {
      showToast(err.message || 'Authentication failed.', 'error');
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    setLoading(true);
    try {
      await signInWithGoogle();
      showToast('Signed in with Google!');
      navigate(nextPath, { replace: true });
    } catch (err) {
      showToast(err.message || 'Google Sign-In unavailable.', 'error');
    } finally {
      setLoading(false);
    }
  }

  async function handleReset() {
    if (!email.trim()) {
      showToast('Enter your email first.', 'error');
      return;
    }
    try {
      await resetPassword(email);
      showToast('Password reset email sent!');
    } catch (err) {
      showToast(err.message || 'Could not send reset email.', 'error');
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
        <div className="hero-mesh p-6 text-center text-white space-y-2">
          <div className="flex justify-center">
            <ImstechLogo light />
          </div>
          <p className="text-xs text-white/75">
            {mode === 'login' ? 'Sign in to manage orders, wishlist & admin' : 'Create your IMSTECH Uganda account'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {!isFirebaseConfigured && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">
              <strong>Demo Mode Active:</strong> Add Firebase keys to <code className="font-mono">.env</code> to connect live Auth &amp; Firestore. Use <code className="font-mono">admin@imstechug.com</code> to preview the Admin Panel.
            </div>
          )}

          <div className="flex rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`flex-1 py-2 rounded-lg text-sm font-bold cursor-pointer ${
                mode === 'login' ? 'bg-white text-[#040E33] shadow-sm' : 'text-slate-500'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setMode('signup')}
              className={`flex-1 py-2 rounded-lg text-sm font-bold cursor-pointer ${
                mode === 'signup' ? 'bg-white text-[#040E33] shadow-sm' : 'text-slate-500'
              }`}
            >
              Create Account
            </button>
          </div>

          {mode === 'signup' && (
            <>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0057FF]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Phone Number</label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+256 7XX XXX XXX"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0057FF]"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@imstechug.com"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0057FF]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0057FF]"
              />
            </div>
          </div>

          {mode === 'login' && isFirebaseConfigured && (
            <button type="button" onClick={handleReset} className="text-xs font-semibold text-[#0057FF] hover:underline cursor-pointer">
              Forgot password?
            </button>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-[#0057FF] hover:bg-[#0044CC] text-white font-bold text-sm transition cursor-pointer"
          >
            {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>

          {isFirebaseConfigured && (
            <button
              type="button"
              onClick={handleGoogle}
              className="w-full py-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-sm font-bold text-[#040E33] transition cursor-pointer"
            >
              Continue with Google
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
