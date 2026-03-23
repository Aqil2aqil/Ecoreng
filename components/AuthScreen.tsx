import React, { useState } from 'react';
import { 
  auth, 
  googleProvider, 
  signInWithPopup, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  db, 
  ref, 
  set,
  updateProfile
} from '../services/firebase';

const AuthScreen: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [ad, setAd] = useState('');
  const [soyad, setSoyad] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      
      await set(ref(db, `users/${user.uid}`), {
        uid: user.uid,
        displayName: user.displayName || 'İstifadəçi',
        email: user.email,
        photoURL: user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`,
        createdAt: Date.now(),
        points: 0
      });
    } catch (err: any) {
      setError("Xəta: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        const result = await createUserWithEmailAndPassword(auth, email, password);
        const user = result.user;
        const fullName = `${ad} ${soyad}`;
        
        await updateProfile(user, { displayName: fullName });
        
        await set(ref(db, `users/${user.uid}`), {
          uid: user.uid,
          ad,
          soyad,
          displayName: fullName,
          email: user.email,
          photoURL: `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`,
          createdAt: Date.now(),
          points: 0
        });
      }
    } catch (err: any) {
      setError("Xəta: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-slate-50">
      {/* Dynamic Background Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-100 rounded-full blur-[120px] opacity-60 animate-pulse"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-100 rounded-full blur-[120px] opacity-60"></div>

      <div className="w-full max-w-md relative z-10 fade-in-up">
        <div className="bg-white/80 backdrop-blur-3xl rounded-[3.5rem] p-10 md:p-12 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.08)] border border-white/40">
          <div className="flex flex-col items-center mb-10">
            <div className="w-20 h-20 eco-gradient rounded-3xl flex items-center justify-center text-white mb-6 shadow-[0_20px_40px_rgba(16,185,129,0.3)] rotate-3">
              <i className="fas fa-leaf text-4xl"></i>
            </div>
            <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight mb-2">EcoRenq</h1>
            <p className="text-[10px] text-emerald-600 font-bold uppercase tracking-[0.4em]">Təbiət Səni Gözləyir</p>
          </div>

          {error && (
            <div className="mb-8 p-4 bg-rose-50 border border-rose-100 rounded-2xl text-rose-600 text-[11px] font-bold flex items-center gap-3 animate-in fade-in slide-in-from-top-4">
              <i className="fas fa-circle-exclamation text-base"></i>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {!isLogin && (
              <div className="grid grid-cols-2 gap-4">
                <div className="relative">
                  <input 
                    type="text" required value={ad} onChange={e => setAd(e.target.value)} placeholder=" "
                    className="w-full bg-slate-50/50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-semibold outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                  />
                  <label className="absolute left-5 top-4 text-slate-400 text-xs font-bold pointer-events-none transition-all uppercase tracking-widest">Ad</label>
                </div>
                <div className="relative">
                  <input 
                    type="text" required value={soyad} onChange={e => setSoyad(e.target.value)} placeholder=" "
                    className="w-full bg-slate-50/50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-semibold outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                  />
                  <label className="absolute left-5 top-4 text-slate-400 text-xs font-bold pointer-events-none transition-all uppercase tracking-widest">Soyad</label>
                </div>
              </div>
            )}

            <div className="relative">
              <input 
                type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder=" "
                className="w-full bg-slate-50/50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-semibold outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
              />
              <label className="absolute left-5 top-4 text-slate-400 text-xs font-bold pointer-events-none transition-all uppercase tracking-widest">Email</label>
            </div>

            <div className="relative">
              <input 
                type="password" required value={password} onChange={e => setPassword(e.target.value)} placeholder=" "
                className="w-full bg-slate-50/50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-semibold outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
              />
              <label className="absolute left-5 top-4 text-slate-400 text-xs font-bold pointer-events-none transition-all uppercase tracking-widest">Şifrə</label>
            </div>

            <button 
              type="submit" disabled={loading}
              className="w-full eco-gradient py-5 rounded-2xl text-white font-extrabold text-[11px] uppercase tracking-[0.2em] shadow-[0_20px_40px_rgba(16,185,129,0.25)] active:scale-95 transition-all disabled:opacity-50 mt-4"
            >
              {loading ? 'GÖZLƏYİN...' : (isLogin ? 'DAXİL OL' : 'QEYDİYYATDAN KEÇ')}
            </button>
          </form>

          <div className="relative my-10">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-100"></div></div>
            <div className="relative flex justify-center"><span className="bg-white/0 px-4 text-[10px] font-black text-slate-300 uppercase tracking-widest">Və ya</span></div>
          </div>

          <button 
            onClick={handleGoogleLogin} disabled={loading}
            className="w-full bg-white hover:bg-slate-50 border border-slate-100 py-4 rounded-2xl flex items-center justify-center gap-4 transition-all active:scale-95 shadow-sm"
          >
            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-5 h-5" alt="Google" />
            <span className="text-[11px] font-black text-slate-600 uppercase tracking-widest">Google İlə</span>
          </button>

          <div className="mt-10 text-center">
            <button 
              onClick={() => setIsLogin(!isLogin)}
              className="text-emerald-600 text-[10px] font-black uppercase tracking-widest hover:underline decoration-2 underline-offset-4"
            >
              {isLogin ? 'Yeni hesab yarat' : 'Mövcud hesaba keç'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthScreen;