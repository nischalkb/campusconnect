import React, { useState } from 'react';
import { GraduationCap, ArrowRight, AlertCircle, Loader2 } from 'lucide-react';
import { auth } from '../services/firebase';
import PrismaticBurst from './PrismaticBurst';

interface AuthProps {
}

export const Auth: React.FC<AuthProps> = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      if (isLogin) {
        await auth.signInWithEmailAndPassword(email, password);
      } else {
        const userCredential = await auth.createUserWithEmailAndPassword(email, password);
        if (name && userCredential.user) {
          await userCredential.user.updateProfile({
            displayName: name
          });
        }
      }
    } catch (err: any) {
      console.error("Auth Error:", err);
      handleAuthError(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAuthError = (err: any) => {
    const errorCode = err.code || '';
    const errorMessage = err.message || '';

    let msg = "An unexpected error occurred.";
    if (errorCode === 'auth/invalid-email') msg = "Invalid email address.";
    if (errorCode === 'auth/user-disabled') msg = "This account has been disabled.";
    if (errorCode === 'auth/user-not-found') msg = "Account not found. Please register.";
    if (errorCode === 'auth/wrong-password') msg = "Incorrect password.";
    if (errorCode === 'auth/invalid-credential') msg = "Invalid email or password. If you don't have an account, please register first.";
    if (errorCode === 'auth/email-already-in-use') msg = "Email is already in use.";
    if (errorCode === 'auth/weak-password') msg = "Password should be at least 6 characters.";
    
    setError(msg);
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center p-6 overflow-hidden font-sans">
      <div className="absolute top-0 left-0 w-full h-full -z-10 bg-slate-900">
        <PrismaticBurst
          animationType="rotate3d"
          intensity={2.2}
          speed={0.5}
          distort={1.0}
          paused={false}
          offset={{ x: 0, y: 0 }}
          hoverDampness={0.25}
          rayCount={20}
          mixBlendMode="screen"
          colors={['#3b82f6', '#8b5cf6', '#ec4899']}
        />
      </div>

      <div className="bg-white/90 dark:bg-slate-900/80 backdrop-blur-xl w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden animate-scale-in border border-white/50 dark:border-slate-700/50">
        <div className="p-10 md:p-12">
          <div className="flex justify-center mb-8">
            <div className="bg-gradient-to-tr from-indigo-500 to-purple-600 p-5 rounded-2xl shadow-lg shadow-indigo-300 animate-float">
              <GraduationCap className="text-white w-10 h-10" />
            </div>
          </div>
          
          <h2 className="text-3xl font-bold font-heading text-slate-900 dark:text-white mb-2 text-center">CampusConnect</h2>
          <p className="text-center text-slate-500 dark:text-slate-400 mb-8 text-lg font-medium">
            {isLogin ? 'Welcome back, student!' : 'Join the campus community.'}
          </p>

          {error && (
            <div className="bg-red-50 text-red-600 p-4 rounded-2xl mb-6 flex items-start text-sm border border-red-100 animate-fade-in">
              <AlertCircle size={20} className="mr-3 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <span className="font-bold block mb-1">Authentication Error</span>
                <span className="break-words opacity-90">{error}</span>
              </div>
            </div>
          )}

          <form className="space-y-5" onSubmit={handleSubmit}>
            {!isLogin && (
              <div className="animate-fade-in-up">
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2 ml-1">Full Name</label>
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-5 py-3.5 rounded-xl border-2 border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-900 focus:border-indigo-500 focus:ring-0 outline-none transition-all font-medium text-slate-900 dark:text-white"
                  placeholder="Jane Doe"
                  required
                />
              </div>
            )}
            <div className="animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2 ml-1">Student Email</label>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-5 py-3.5 rounded-xl border-2 border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-900 focus:border-indigo-500 focus:ring-0 outline-none transition-all font-medium text-slate-900 dark:text-white"
                placeholder="you@university.edu"
                required
              />
            </div>
            <div className="animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2 ml-1">Password</label>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-5 py-3.5 rounded-xl border-2 border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-900 focus:border-indigo-500 focus:ring-0 outline-none transition-all font-medium text-slate-900 dark:text-white"
                placeholder="••••••••"
                required
              />
            </div>

            <button 
              type="submit"
              disabled={isLoading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-2xl transition-all flex items-center justify-center group mt-6 shadow-xl shadow-indigo-200 dark:shadow-indigo-900/30 active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed animate-fade-in-up"
              style={{ animationDelay: '0.3s' }}
            >
              {isLoading ? (
                <Loader2 size={24} className="animate-spin" />
              ) : (
                <>
                  {isLogin ? 'Sign In' : 'Create Account'}
                  <ArrowRight size={20} className="ml-2 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 text-center text-sm font-medium text-slate-500 dark:text-slate-400 animate-fade-in" style={{ animationDelay: '0.4s' }}>
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <button 
              onClick={() => {
                setIsLogin(!isLogin);
                setError(null);
              }}
              className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline focus:outline-none ml-1"
            >
              {isLogin ? 'Register here' : 'Sign in'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};