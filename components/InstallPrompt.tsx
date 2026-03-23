import React, { useEffect, useState } from 'react';

const InstallPrompt: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const handler = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShow(true);
    };

    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setShow(false);
    }
    setDeferredPrompt(null);
  };

  if (!show) return null;

  return (
    <button 
      onClick={handleInstall}
      className="fixed bottom-28 md:bottom-8 right-6 md:right-8 bg-white shadow-[0_10px_30px_rgba(0,0,0,0.1)] border border-emerald-100 rounded-2xl px-5 py-3 flex items-center gap-3 z-40 animate-in slide-in-from-right-10 duration-700 hover:scale-105 active:scale-95 transition-transform"
    >
      <div className="w-8 h-8 eco-gradient rounded-xl flex items-center justify-center text-white">
        <i className="fas fa-download"></i>
      </div>
      <span className="text-[10px] font-black uppercase tracking-widest text-emerald-700">Tətbiqi Quraşdır</span>
    </button>
  );
};

export default InstallPrompt;