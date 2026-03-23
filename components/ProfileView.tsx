import React, { useState, useRef, useEffect } from 'react';
import { auth, db, ref, update, onValue, signOut } from '../services/firebase';
import { UserProfile } from '../types';

const ProfileView: React.FC = () => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [uploading, setUploading] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);
  const [newName, setNewName] = useState('');
  const [animatePoints, setAnimatePoints] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const user = auth.currentUser;
    if (user) {
      const profileRef = ref(db, `users/${user.uid}`);
      const unsubscribe = onValue(profileRef, (snapshot) => {
        const data = snapshot.val();
        if (profile && data && data.points !== profile.points) {
          setAnimatePoints(true);
          setTimeout(() => setAnimatePoints(false), 500);
        }
        setProfile(data);
        setNewName(data?.displayName || '');
      });
      return () => unsubscribe();
    }
  }, [profile?.points]);

  const handleLogout = () => {
    signOut(auth);
  };

  const handleUpdateName = async () => {
    const user = auth.currentUser;
    if (user && newName.trim()) {
      await update(ref(db, `users/${user.uid}`), {
        displayName: newName.trim()
      });
      setIsEditingName(false);
    }
  };

  const processAndUploadAvatar = (file: File) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = async () => {
        const canvas = document.createElement('canvas');
        const SIZE = 240; 
        canvas.width = SIZE;
        canvas.height = SIZE;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, SIZE, SIZE);
        }
        
        const base64Avatar = canvas.toDataURL('image/jpeg', 0.7);
        setUploading(true);
        try {
          const user = auth.currentUser;
          if (user) {
            await update(ref(db, `users/${user.uid}`), {
              photoURL: base64Avatar
            });
          }
        } catch (error) {
          console.error("Avatar Update Error:", error);
          alert("Profil şəkli yenilənərkən xəta baş verdi.");
        } finally {
          setUploading(false);
        }
      };
    };
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processAndUploadAvatar(file);
    }
  };

  if (!profile) return null;

  return (
    <div className="p-4 space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col items-center pt-12 pb-6 bg-white rounded-[3rem] shadow-sm border border-slate-50 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-24 eco-gradient opacity-10"></div>
        <div className="relative">
          <img 
            src={profile.photoURL} 
            className="w-32 h-32 rounded-[2.5rem] border-4 border-white shadow-2xl object-cover bg-slate-100" 
            alt="Profile" 
          />
          <button 
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="absolute -bottom-2 -right-2 bg-emerald-500 text-white w-10 h-10 rounded-2xl flex items-center justify-center border-4 border-white shadow-lg active:scale-90 transition-transform"
          >
            {uploading ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <i className="fas fa-camera text-sm"></i>
            )}
          </button>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleImageChange} 
            accept="image/*" 
            className="hidden" 
          />
        </div>

        {isEditingName ? (
          <div className="mt-6 flex flex-col items-center gap-2">
            <input 
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="text-center bg-slate-50 border-none rounded-xl p-2 font-black text-xl outline-none ring-2 ring-emerald-500"
              autoFocus
            />
            <div className="flex gap-2">
              <button onClick={handleUpdateName} className="text-[10px] font-black uppercase text-emerald-600 px-3 py-1 bg-emerald-50 rounded-lg">Yadda saxla</button>
              <button onClick={() => setIsEditingName(false)} className="text-[10px] font-black uppercase text-slate-400 px-3 py-1 bg-slate-50 rounded-lg">Ləğv et</button>
            </div>
          </div>
        ) : (
          <div className="mt-6 flex items-center gap-3">
            <h2 className="text-2xl font-black text-slate-800 tracking-tighter">{profile.displayName}</h2>
            <button onClick={() => setIsEditingName(true)} className="text-slate-300 hover:text-emerald-500 transition-colors">
              <i className="fas fa-pen text-xs"></i>
            </button>
          </div>
        )}
        
        <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">{profile.email}</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <StatCard value={profile.points || 0} label="EcoXallar" icon="fa-star" animate={animatePoints} />
        <StatCard value="EcoQəhrəman" label="Status" icon="fa-shield-halved" />
      </div>

      <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-50">
        <h3 className="font-black text-slate-800 text-sm mb-6 uppercase tracking-widest">Nailiyyətlər</h3>
        <div className="flex gap-6 overflow-x-auto pb-4 scrollbar-hide">
          <Badge icon="fa-tree" label="Ağac Əkən" color="bg-emerald-100 text-emerald-600" active={true} />
          <Badge icon="fa-recycle" label="Emalçı" color="bg-blue-100 text-blue-600" active={false} />
          <Badge icon="fa-droplet" label="Su Qoruyan" color="bg-cyan-100 text-cyan-600" active={false} />
        </div>
      </div>

      <button 
        onClick={handleLogout}
        className="w-full bg-rose-50 text-rose-500 py-5 rounded-3xl font-black text-xs uppercase tracking-widest border border-rose-100 hover:bg-rose-100 transition-colors flex items-center justify-center gap-3"
      >
        <i className="fas fa-sign-out-alt"></i> ÇIXIŞ ET
      </button>
    </div>
  );
};

const StatCard = ({ value, label, icon, animate }: any) => (
  <div className={`bg-white p-6 rounded-[2rem] shadow-sm border border-slate-50 flex items-center gap-4 ${animate ? 'pop-animate' : ''}`}>
    <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-500 text-xl">
      <i className={`fas ${icon}`}></i>
    </div>
    <div>
      <div className="text-xl font-black text-slate-800 truncate max-w-[100px]">{value}</div>
      <div className="text-[9px] text-slate-400 font-black uppercase tracking-widest">{label}</div>
    </div>
  </div>
);

const Badge = ({ icon, label, color, active }: any) => (
  <div className={`flex flex-col items-center gap-3 shrink-0 transition-opacity ${active ? 'opacity-100' : 'opacity-30 grayscale'}`}>
    <div className={`w-16 h-16 rounded-3xl flex items-center justify-center text-2xl shadow-sm ${color}`}>
      <i className={`fas ${icon}`}></i>
    </div>
    <span className="text-[10px] font-black text-slate-600 uppercase tracking-tighter">{label}</span>
  </div>
);

export default ProfileView;