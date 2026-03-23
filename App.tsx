import React, { useState, useEffect } from 'react';
import { ViewType, UserProfile } from './types';
import { auth, db, ref, onValue, onAuthStateChanged } from './services/firebase';
import Navigation from './components/Navigation';
import Feed from './components/Feed';
import AIView from './components/AIView';
import ProfileView from './components/ProfileView';
import AboutView from './components/AboutView';
import UploadModal from './components/UploadModal';
import InstallPrompt from './components/InstallPrompt';
import AuthScreen from './components/AuthScreen';

const App: React.FC = () => {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState<ViewType>(ViewType.ICMAL);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [animatePoints, setAnimatePoints] = useState(false);
  const [showInstaMenu, setShowInstaMenu] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (authUser) => {
      setUser(authUser);
      if (authUser) {
        const profileRef = ref(db, `users/${authUser.uid}`);
        onValue(profileRef, (snap) => {
          if (snap.exists()) {
            const data = snap.val();
            setProfile((prev) => {
              if (prev && data.points !== prev.points) {
                setAnimatePoints(true);
                setTimeout(() => setAnimatePoints(false), 500);
              }
              return data;
            });
          }
        });
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-8">
          <div className="relative w-24 h-24">
            <div className="absolute inset-0 border-4 border-emerald-50 rounded-[2.5rem] rotate-45"></div>
            <div className="absolute inset-0 border-4 border-emerald-500 border-t-transparent rounded-[2.5rem] rotate-45 animate-spin"></div>
            <i className="fas fa-leaf text-emerald-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-3xl"></i>
          </div>
          <div className="text-center">
            <p className="text-slate-900 font-extrabold text-lg tracking-tight mb-1">EcoRenq</p>
            <p className="text-emerald-500 font-bold text-[10px] uppercase tracking-[0.4em] animate-pulse">Yaşıl Dünya Yüklənir</p>
          </div>
        </div>
      </div>
    );
  }

  if (!user) return <AuthScreen />;

  return (
    <div className="min-h-screen bg-[#fcfdfd] max-w-[1600px] mx-auto flex flex-col md:flex-row relative selection:bg-emerald-100 selection:text-emerald-700">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-96 bg-white/60 backdrop-blur-3xl border-r border-slate-100 p-10 fixed h-full z-50">
        <div className="flex items-center gap-5 mb-20 group cursor-pointer" onClick={() => setActiveView(ViewType.ICMAL)}>
          <div className="eco-gradient p-4 rounded-[1.5rem] shadow-xl group-hover:scale-110 transition-transform rotate-3">
            <i className="fas fa-leaf text-white text-2xl"></i>
          </div>
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tighter">EcoRenq</h1>
            <p className="text-[10px] text-emerald-500 font-black uppercase tracking-[0.3em]">Yaşıl Gələcək</p>
          </div>
        </div>

        <Navigation activeView={activeView} onViewChange={setActiveView} layout="sidebar" />

        {profile && (
          <div className={`mt-auto bg-slate-50/50 p-8 rounded-[3rem] border border-white shadow-inner relative overflow-hidden group transition-all ${animatePoints ? 'pop-animate' : ''}`}>
            <div className="relative z-10">
              <div className="flex justify-between items-center mb-6">
                <span className="text-[11px] text-slate-400 font-extrabold uppercase tracking-widest">Sənin Səviyyən</span>
                <div className="bg-emerald-500 text-white text-[10px] font-black px-3 py-1 rounded-full shadow-lg shadow-emerald-200">PRO</div>
              </div>
              <div className="flex items-baseline gap-2 mb-4">
                <span className="text-5xl font-extrabold text-slate-900 tracking-tighter">{profile.points || 0}</span>
                <span className="text-sm font-bold text-emerald-600 uppercase tracking-widest">XP</span>
              </div>
              <div className="h-2.5 bg-white rounded-full overflow-hidden shadow-sm">
                 <div 
                    className="h-full eco-gradient transition-all duration-1000" 
                    style={{width: `${Math.min((profile.points || 0) / 10, 100)}%`}}
                 ></div>
              </div>
              <p className="text-[10px] text-slate-400 mt-4 font-bold uppercase tracking-tighter">Növbəti səviyyəyə {1000 - ((profile.points || 0) % 1000)} XP qaldı</p>
            </div>
            <i className="fas fa-seedling absolute -right-4 -bottom-4 text-8xl text-emerald-500/5 rotate-12 group-hover:scale-110 transition-transform"></i>
          </div>
        )}
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 md:ml-96 pb-32 md:pb-12 min-h-screen">
        {/* Mobile Header */}
        <header className="md:hidden sticky top-0 z-50 glass border-b border-slate-100/50 px-8 py-5 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 eco-gradient rounded-2xl flex items-center justify-center text-white shadow-lg rotate-3">
              <i className="fas fa-leaf text-xl"></i>
            </div>
            <span className="font-extrabold text-slate-900 text-2xl tracking-tighter">EcoRenq</span>
          </div>
          <button 
            onClick={() => setIsUploadOpen(true)}
            className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center shadow-sm active:scale-90 transition-all border border-emerald-100"
          >
            <i className="fa-solid fa-camera-retro text-xl"></i>
          </button>
        </header>

        <div className="p-6 md:p-16">
          <div className="max-w-6xl mx-auto">
            {activeView === ViewType.ICMAL && (
              <div className="space-y-12 animate-in fade-in duration-1000 slide-in-from-bottom-6">
                {/* Hero Card */}
                <div className="eco-gradient p-12 md:p-20 rounded-[4rem] text-white shadow-[0_40px_100px_-20px_rgba(16,185,129,0.3)] relative overflow-hidden">
                  <div className="relative z-10 max-w-xl">
                    <h2 className="font-extrabold text-4xl md:text-6xl mb-6 tracking-tighter leading-none">
                      Hər Addım <br/><span className="text-emerald-200">Təbiət Üçündür!</span>
                    </h2>
                    <p className="text-sm md:text-lg opacity-80 mb-10 leading-relaxed font-medium">
                      Bu gün etdiyin hər paylaşım, sabahın yaşıl gələcəyi üçün bir toxumdur. Gəl, dünyanı birlikdə xilas edək.
                    </p>
                    <button 
                      onClick={() => setIsUploadOpen(true)} 
                      className="bg-white text-emerald-600 px-10 py-5 rounded-2xl font-extrabold text-[11px] uppercase tracking-[0.2em] shadow-2xl hover:scale-105 active:scale-95 transition-all flex items-center gap-4 group pulse-glow"
                    >
                      <i className="fa-solid fa-plus-circle text-lg transition-transform group-hover:rotate-90"></i> Şəkil Çək
                    </button>
                  </div>
                  <i className="fa-solid fa-earth-americas absolute -right-20 -bottom-20 text-[300px] md:text-[500px] opacity-10 rotate-12 pointer-events-none animate-[spin_60s_linear_infinite]"></i>
                </div>

                <div className="flex items-center justify-between px-4">
                  <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight">Canlı Akış</h3>
                  <div className="flex items-center gap-3 bg-emerald-50 px-4 py-2 rounded-full">
                    <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_10px_#10b981]"></div>
                    <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Active Feed</span>
                  </div>
                </div>

                <Feed />
              </div>
            )}
            
            {activeView === ViewType.SUNI_INTELLEKT && (
              <div className="animate-in fade-in slide-in-from-bottom-8 duration-700">
                <AIView />
              </div>
            )}
            
            {activeView === ViewType.PROFIL && (
              <div className="animate-in fade-in slide-in-from-bottom-8 duration-700">
                <ProfileView />
              </div>
            )}

            {activeView === ViewType.HAQQIMIZDA && (
              <div className="animate-in fade-in slide-in-from-bottom-8 duration-700">
                <AboutView />
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-auto border-t border-slate-100 bg-white/40 backdrop-blur-xl py-12 px-8">
          <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="text-center md:text-left">
              <p className="text-slate-400 text-[11px] font-black uppercase tracking-[0.2em] mb-2">Müəllif Hüquqları Qorunur © 2026</p>
              <a 
                href="https://www.tiktok.com/@ecorenq.az" 
                target="_blank" 
                rel="noopener noreferrer"
                className="group"
              >
                <p className="text-slate-900 font-extrabold text-sm tracking-tight group-hover:text-emerald-600 transition-colors">
                  Sayt <span className="text-emerald-600">Aqil Abdullayev</span> tərəfindən qurulub
                </p>
              </a>
            </div>

            <div className="flex items-center gap-6 relative">
              <div className="relative">
                <button 
                  onClick={() => setShowInstaMenu(!showInstaMenu)}
                  className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-slate-400 shadow-sm border border-slate-50 transition-all duration-300 social-icon-hover"
                >
                  <i className="fab fa-instagram text-xl"></i>
                </button>
                
                {showInstaMenu && (
                  <div className="absolute bottom-full mb-4 right-0 w-64 glass border border-white/50 rounded-3xl p-4 shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-300 z-[100]">
                    <div className="flex flex-col gap-2">
                      <a 
                        href="https://www.instagram.com/aqil_.abdullayev/" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        onClick={() => setShowInstaMenu(false)}
                        className="flex items-center gap-3 p-4 hover:bg-emerald-50 rounded-2xl transition-colors group"
                      >
                        <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                          <i className="fas fa-user"></i>
                        </div>
                        <span className="font-black text-[11px] text-slate-700 uppercase tracking-widest">Aqil Abdullayev</span>
                      </a>
                      <div className="h-px bg-slate-100 mx-2"></div>
                      <a 
                        href="https://www.instagram.com/ecorenq.az?igsh=Y2RnMGVjNXZiMTFl" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        onClick={() => setShowInstaMenu(false)}
                        className="flex items-center gap-3 p-4 hover:bg-emerald-50 rounded-2xl transition-colors group"
                      >
                        <div className="w-10 h-10 bg-emerald-500 text-white rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                          <i className="fas fa-leaf"></i>
                        </div>
                        <span className="font-black text-[11px] text-slate-700 uppercase tracking-widest">EcoRenq Rəsmi</span>
                      </a>
                    </div>
                  </div>
                )}
              </div>

              <a href="https://github.com/Aqil2aqil" target="_blank" rel="noopener noreferrer" className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-slate-400 shadow-sm border border-slate-50 transition-all duration-300 social-icon-hover">
                <i className="fab fa-github text-xl"></i>
              </a>
              <a href="https://www.tiktok.com/@ecorenq.az" target="_blank" rel="noopener noreferrer" className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-slate-400 shadow-sm border border-slate-50 transition-all duration-300 social-icon-hover tiktok-credit-hover">
                <i className="fab fa-tiktok text-xl"></i>
              </a>
              <a href="https://facebook.com/share/1dKRKt8GWb/" target="_blank" rel="noopener noreferrer" className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-slate-400 shadow-sm border border-slate-50 transition-all duration-300 social-icon-hover">
                <i className="fab fa-facebook-f text-xl"></i>
              </a>
            </div>
          </div>
        </footer>
      </main>

      {/* Floating Action Button for Mobile */}
      <button 
        onClick={() => setIsUploadOpen(true)}
        className="md:hidden fixed bottom-32 right-8 eco-gradient w-18 h-18 rounded-full flex items-center justify-center text-white shadow-[0_20px_50px_rgba(16,185,129,0.4)] z-[60] active:scale-90 transition-all pulse-glow border-4 border-white"
        style={{ width: '70px', height: '70px' }}
      >
        <i className="fa-solid fa-plus text-3xl"></i>
      </button>

      {/* Mobile Nav */}
      <div className="md:hidden">
        <Navigation activeView={activeView} onViewChange={setActiveView} layout="bottombar" />
      </div>

      <InstallPrompt />
      {isUploadOpen && <UploadModal onClose={() => setIsUploadOpen(false)} />}
    </div>
  );
};

export default App;