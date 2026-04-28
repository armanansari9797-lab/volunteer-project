import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Loader2, Mail, Lock, User as UserIcon, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

import { RegisterForm } from './RegisterForm';

export function AuthScreen() {
  const { signInWithGoogle, signInWithEmail, sendPasswordReset } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [isResetting, setIsResetting] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await signInWithEmail(email, password);
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await sendPasswordReset(email);
      alert('Recovery protocol initiated. Check your inbox.');
      setIsResetting(false);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#0a0a0a] text-white p-4 font-sans">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full"
      >
        <div className="text-center mb-12">
          <h1 className="text-6xl font-bold tracking-tighter mb-4 italic serif">UNITYGRID</h1>
          <p className="text-gray-400 text-lg uppercase tracking-widest text-xs font-mono">
            {isLogin ? 'Mission Authentication' : 'New Operative Registration'}
          </p>
        </div>

        <div className="bg-white text-black p-8 shadow-2xl space-y-6">
          <AnimatePresence mode="wait">
            {isResetting ? (
              <motion.div
                key="reset"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="space-y-6"
              >
                <header>
                  <h2 className="text-lg font-bold uppercase tracking-widest">Account Recovery</h2>
                  <p className="text-[10px] font-mono text-gray-400">Enter email to receive reset token.</p>
                </header>
                <form onSubmit={handleReset} className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-mono font-bold uppercase text-gray-400 mb-1">Email Identifier</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full p-3 bg-[#F9FAFB] border border-[#E5E7EB] outline-none focus:border-black text-black"
                      placeholder="name@org.com"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-4 bg-black text-white font-bold uppercase tracking-widest"
                  >
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'SEND RECOVERY LINK'}
                  </button>
                  <button 
                    type="button"
                    onClick={() => setIsResetting(false)}
                    className="w-full text-xs font-mono font-bold text-gray-400 hover:text-black transition-colors"
                  >
                    CANCEL
                  </button>
                </form>
              </motion.div>
            ) : isLogin ? (
              <motion.div
                key="login"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className="space-y-6"
              >
                <form onSubmit={handleLogin} className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-mono font-bold uppercase text-gray-400 mb-1">Email Identifier</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-[#F9FAFB] border border-[#E5E7EB] outline-none focus:border-black text-black"
                        placeholder="name@org.com"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono font-bold uppercase text-gray-400 mb-1">Access Token</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                      <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-[#F9FAFB] border border-[#E5E7EB] outline-none focus:border-black text-black"
                        placeholder="••••••••"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button 
                      type="button"
                      onClick={() => setIsResetting(true)}
                      className="text-[9px] font-mono font-bold text-gray-400 hover:text-black uppercase"
                    >
                      Forgot Access Token?
                    </button>
                  </div>

                  {error && (
                    <p className="text-red-500 text-[10px] font-mono uppercase font-bold">{error}</p>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-4 bg-black text-white font-bold uppercase tracking-widest hover:bg-gray-800 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>
                      INITIATE LOGIN
                      <ArrowRight className="w-4 h-4" />
                    </>}
                  </button>
                </form>

                <div className="relative py-4">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-200"></div>
                  </div>
                  <div className="relative flex justify-center text-xs uppercase font-mono bg-white px-2">
                    <span className="text-gray-400 bg-white">Or continue with</span>
                  </div>
                </div>

                <button
                  onClick={() => signInWithGoogle()}
                  className="w-full py-4 px-6 border-2 border-black text-black font-bold hover:bg-gray-50 transition-all uppercase tracking-widest flex items-center justify-center gap-2"
                >
                  Google Identity
                </button>

                <p className="text-center text-xs font-mono text-gray-500 uppercase">
                  New operative?{' '}
                  <button 
                    onClick={() => setIsLogin(false)}
                    className="text-black font-bold hover:underline"
                  >
                    Request Access
                  </button>
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="register"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
              >
                <RegisterForm onToggle={() => setIsLogin(true)} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        
        <p className="mt-12 text-center text-[10px] font-mono text-gray-600 uppercase tracking-[0.2em]">
          UnityGrid System Protocol v.2.4.0 // Secured Infrastructure
        </p>
      </motion.div>
    </div>
  );
}
