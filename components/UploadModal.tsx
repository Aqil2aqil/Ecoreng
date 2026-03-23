import React, { useState, useRef } from 'react';
import { db, ref, push, set, increment, update, get, auth } from '../services/firebase';

interface UploadModalProps {
  onClose: () => void;
}

const UploadModal: React.FC<UploadModalProps> = ({ onClose }) => {
  const [base64Image, setBase64Image] = useState<string | null>(null);
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState<{ lat: number; lng: number; address: string } | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const compressImage = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_SIZE = 800; 
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_SIZE) {
              height *= MAX_SIZE / width;
              width = MAX_SIZE;
            }
          } else {
            if (height > MAX_SIZE) {
              width *= MAX_SIZE / height;
              height = MAX_SIZE;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            ctx.drawImage(img, 0, 0, width, height);
            const compressed = canvas.toDataURL('image/jpeg', 0.7);
            resolve(compressed);
          } else {
            reject(new Error("Canvas context failed"));
          }
        };
        img.onerror = () => reject(new Error("Image load failed"));
      };
      reader.onerror = () => reject(new Error("File read failed"));
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        setUploading(true);
        const compressed = await compressImage(file);
        setBase64Image(compressed);
        detectLocation();
      } catch (err: any) {
        setError("Şəkil emal edilə bilmədi: " + err.message);
      } finally {
        setUploading(false);
      }
    }
  };

  const detectLocation = () => {
    if (!navigator.geolocation) {
      setLocation({ lat: 0, lng: 0, address: 'Naməlum məkan' });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        let displayAddress = 'Məkan təyin edilir...';
        
        try {
          const response = await fetch(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=az`
          );
          if (response.ok) {
            const data = await response.json();
            displayAddress = data.city || data.locality || data.principalSubdivision || 'Məlum məkan';
          } else {
            displayAddress = `${latitude.toFixed(2)}, ${longitude.toFixed(2)}`;
          }
        } catch (e) {
          displayAddress = `${latitude.toFixed(2)}, ${longitude.toFixed(2)}`;
        }

        setLocation({ lat: latitude, lng: longitude, address: displayAddress });
      },
      () => {
        setLocation({ lat: 0, lng: 0, address: 'Naməlum məkan' });
      },
      { timeout: 10000 }
    );
  };

  const handleUpload = async () => {
    const user = auth.currentUser;
    if (!base64Image || !description.trim() || !user) {
      setError("Zəhmət olmasa şəkil və təsvir əlavə edin.");
      return;
    }
    
    setUploading(true);
    setError(null);

    try {
      const userRef = ref(db, `users/${user.uid}`);
      const userSnap = await get(userRef);
      const userData = userSnap.val();
      
      const postsRef = ref(db, 'posts');
      const newPostRef = push(postsRef);
      
      const postData = {
        uid: user.uid,
        username: userData?.displayName || user.displayName || 'Eco-İstifadəçi',
        avatar: userData?.photoURL || user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`,
        imageUrl: base64Image,
        description: description.trim(),
        location: location || { lat: 0, lng: 0, address: 'Naməlum məkan' },
        likes: 0,
        timestamp: Date.now()
      };

      await set(newPostRef, postData);
      
      // Award 5 points for sharing
      await update(userRef, {
        points: increment(5)
      });

      onClose();
    } catch (err: any) {
      console.error("Upload Error:", err);
      setError("Paylaşım xətası: Verilənlər bazasına qoşulmaq mümkün olmadı.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-xl rounded-[3rem] p-6 md:p-10 animate-in zoom-in-95 duration-300 shadow-2xl overflow-y-auto max-h-[90vh] custom-scrollbar">
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600">
              <i className="fas fa-camera text-lg"></i>
            </div>
            <h2 className="text-xl font-black text-slate-800 tracking-tight">Yeni Eco-Paylaşım</h2>
          </div>
          <button onClick={onClose} className="w-10 h-10 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 hover:text-rose-500 transition-colors">
            <i className="fas fa-times text-lg"></i>
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-rose-50 text-rose-500 rounded-2xl text-[10px] font-black border border-rose-100 uppercase tracking-widest flex items-center gap-3">
            <i className="fas fa-triangle-exclamation"></i>
            {error}
          </div>
        )}

        {!base64Image ? (
          <div className="space-y-4">
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="w-full aspect-square md:aspect-video bg-emerald-50/20 border-4 border-dashed border-emerald-100 rounded-[2.5rem] flex flex-col items-center justify-center gap-4 cursor-pointer hover:bg-emerald-50/40 transition-colors group"
            >
              <div className="w-16 h-16 bg-white rounded-3xl shadow-lg flex items-center justify-center text-emerald-500 group-hover:scale-110 transition-transform">
                <i className="fas fa-cloud-arrow-up text-2xl"></i>
              </div>
              <p className="text-emerald-700 font-black text-xs uppercase tracking-widest">Kamera ilə Çək və ya Yüklə</p>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                accept="image/*" 
                capture="environment" 
                className="hidden" 
              />
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="relative aspect-square md:aspect-video rounded-[2rem] overflow-hidden shadow-xl border-4 border-white group">
              <img src={base64Image} className="w-full h-full object-cover" alt="Preview" />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <button onClick={() => setBase64Image(null)} className="bg-white p-4 rounded-2xl text-rose-500 shadow-xl flex items-center gap-2 font-black text-[10px] uppercase">
                  <i className="fas fa-trash"></i> Sil
                </button>
              </div>
            </div>
            
            <div className="space-y-4">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-4">Təsvir</label>
              <textarea 
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Eko-fəaliyyətin barədə bir neçə söz yaz..."
                className="w-full bg-slate-50 border-none rounded-[2rem] p-6 text-sm font-bold h-32 outline-none shadow-inner focus:ring-2 focus:ring-emerald-500 transition-all"
              />
            </div>
            
            <div className="flex items-center justify-between bg-slate-50 p-4 rounded-2xl">
              <div className="flex items-center gap-3">
                <i className="fas fa-map-location-dot text-emerald-500"></i>
                <span className="text-[10px] font-black uppercase text-slate-500 tracking-widest">
                  {location?.address || 'Məkan təyin edilir...'}
                </span>
              </div>
              <button onClick={detectLocation} className="text-emerald-600 text-[10px] font-black uppercase">Yenilə</button>
            </div>

            <button 
              onClick={handleUpload}
              disabled={uploading}
              className="w-full eco-gradient py-5 rounded-[2rem] text-white font-black text-xs uppercase tracking-widest shadow-2xl flex items-center justify-center gap-3 disabled:opacity-50 active:scale-95 transition-transform"
            >
              {uploading ? (
                <>
                  <div className="w-5 h-5 border-3 border-white/50 border-t-white rounded-full animate-spin"></div>
                  PAYLAŞILIR...
                </>
              ) : (
                <>
                  <i className="fas fa-paper-plane"></i> PAYLAŞ VƏ 5 XP QAZAN
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default UploadModal;