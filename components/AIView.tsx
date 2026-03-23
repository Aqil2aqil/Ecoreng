
import React, { useState } from 'react';
import { 
  getEcoAdvisorResponse, 
  generateEcoImage, 
  editEcoImage, 
  searchEcoLocations 
} from '../services/geminiService';
import { AspectRatio } from '../types';

// Fix: Moved AIStudio interface into declare global and made it optional to resolve declaration conflict and modifier mismatch
declare global {
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }

  interface Window {
    aistudio?: AIStudio;
  }
}

const AIView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'chat' | 'generate' | 'edit' | 'maps'>('chat');
  
  // Chat State
  const [chatMsg, setChatMsg] = useState('');
  const [chatHistory, setChatHistory] = useState<{ role: 'user' | 'ai', text: string }[]>([]);
  const [loading, setLoading] = useState(false);

  // Gen Image State
  const [prompt, setPrompt] = useState('');
  const [ratio, setRatio] = useState<AspectRatio>('1:1');
  const [genImg, setGenImg] = useState<string | null>(null);

  // Edit Image State
  const [editFile, setEditFile] = useState<string | null>(null);
  const [editPrompt, setEditPrompt] = useState('');
  const [editedImg, setEditedImg] = useState<string | null>(null);

  // Maps state
  const [mapQuery, setMapQuery] = useState('');
  const [mapResult, setMapResult] = useState<{text: string, sources: any[]} | null>(null);

  const handleChat = async () => {
    if (!chatMsg.trim() || loading) return;
    setLoading(true);
    const newHistory = [...chatHistory, { role: 'user' as const, text: chatMsg }];
    setChatHistory(newHistory);
    setChatMsg('');

    try {
      const response = await getEcoAdvisorResponse(chatMsg);
      setChatHistory([...newHistory, { role: 'ai' as const, text: response }]);
    } catch (e) {
      console.error("Chat Error:", e);
      setChatHistory([...newHistory, { role: 'ai' as const, text: "Bağışlayın, hazırda cavab verə bilmirəm." }]);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim() || loading) return;

    if (window.aistudio) {
      try {
        const hasKey = await window.aistudio.hasSelectedApiKey();
        if (!hasKey) {
          await window.aistudio.openSelectKey();
        }
      } catch (e) {
        console.warn("API Key selection failed, proceeding with default.");
      }
    }

    setLoading(true);
    try {
      const img = await generateEcoImage(prompt, ratio);
      setGenImg(img);
    } catch (e: any) {
      console.error("Generation Error:", e);
      if (e.message?.includes("Requested entity was not found")) {
        if (window.aistudio) await window.aistudio.openSelectKey();
      } else {
        alert("Şəkil yaradılarkən xəta baş verdi.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = async () => {
    if (!editFile || !editPrompt.trim() || loading) return;
    setLoading(true);
    try {
      const img = await editEcoImage(editFile, editPrompt);
      setEditedImg(img);
    } catch (e) {
      console.error("Edit Error:", e);
      alert("Redaktə xətası.");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!mapQuery.trim() || loading) return;
    setLoading(true);
    try {
      const res = await searchEcoLocations(mapQuery);
      setMapResult(res);
    } catch (e) {
      console.error("Map Error:", e);
      alert("Axtarış xətası.");
    } finally {
      setLoading(false);
    }
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setEditFile(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="p-4 flex flex-col h-full bg-white rounded-t-3xl mt-2 min-h-[80vh]">
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2 scrollbar-hide">
        <TabButton active={activeTab === 'chat'} onClick={() => setActiveTab('chat')} icon="fa-comment-dots" label="Məsləhət" />
        <TabButton active={activeTab === 'generate'} onClick={() => setActiveTab('generate')} icon="fa-image" label="Yarat" />
        <TabButton active={activeTab === 'edit'} onClick={() => setActiveTab('edit')} icon="fa-wand-magic-sparkles" label="Redaktə" />
        <TabButton active={activeTab === 'maps'} onClick={() => setActiveTab('maps')} icon="fa-map-location-dot" label="Məkanlar" />
      </div>

      {activeTab === 'chat' && (
        <div className="flex flex-col h-full min-h-[500px]">
          <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-1">
            {chatHistory.length === 0 && (
              <div className="text-center p-8 bg-slate-50 rounded-3xl border border-dashed border-slate-200">
                <i className="fas fa-robot text-4xl text-emerald-500 mb-2"></i>
                <p className="text-sm text-slate-500 font-medium">Mən sizin ekoloji köməkçinizəm. İstədiyiniz sualı verə bilərsiniz.</p>
              </div>
            )}
            {chatHistory.map((item, i) => (
              <div key={i} className={`flex ${item.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] p-4 rounded-2xl text-xs font-semibold shadow-sm ${item.role === 'user' ? 'bg-emerald-500 text-white rounded-tr-none' : 'bg-slate-100 text-slate-700 rounded-tl-none'}`}>
                  {item.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-slate-100 p-4 rounded-2xl rounded-tl-none flex gap-2">
                  <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce"></div>
                  <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce delay-100"></div>
                  <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce delay-200"></div>
                </div>
              </div>
            )}
          </div>
          <div className="flex gap-2 sticky bottom-0 bg-white py-2">
            <input 
              value={chatMsg}
              onChange={(e) => setChatMsg(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleChat()}
              placeholder="Sualını soruş..." 
              className="flex-1 bg-slate-100 border-none rounded-2xl px-5 py-4 text-sm font-bold focus:ring-2 focus:ring-emerald-500 outline-none shadow-inner"
            />
            <button onClick={handleChat} disabled={loading} className="eco-gradient text-white w-14 h-14 rounded-2xl shadow-lg flex items-center justify-center transition-transform active:scale-90">
              <i className="fas fa-paper-plane"></i>
            </button>
          </div>
        </div>
      )}

      {activeTab === 'generate' && (
        <div className="space-y-6 animate-in slide-in-from-bottom-2">
          <div className="bg-emerald-50 p-6 rounded-[2rem] border border-emerald-100">
             <h3 className="font-black text-emerald-800 text-sm mb-2 uppercase tracking-tight">Eco-Art Yarat</h3>
             <p className="text-xs text-emerald-600 mb-4 font-medium">Gemini 3 Pro texnologiyası ilə ekoloji rəsmlər yaradın.</p>
             <div className="bg-white/60 p-4 rounded-2xl mb-6 border border-emerald-200">
               <p className="text-[10px] text-emerald-700 font-black mb-2 flex items-center gap-2">
                 <i className="fas fa-info-circle text-emerald-500"></i> 
                 YÜKSƏK KEYFİYYƏT ÜÇÜN ÖDƏNİŞLİ API AÇARI TƏLƏB OLUNUR
               </p>
               <a 
                 href="https://ai.google.dev/gemini-api/docs/billing" 
                 target="_blank" 
                 rel="noreferrer" 
                 className="text-[10px] text-emerald-500 underline hover:text-emerald-600 font-black uppercase tracking-widest"
               >
                 Billing Documentation
               </a>
             </div>
             <textarea 
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Məs: Yaşıl şəhər gələcəyi, robotlar ağac əkir..."
              className="w-full bg-white border-none rounded-2xl p-4 text-xs font-bold h-32 mb-4 outline-none focus:ring-2 focus:ring-emerald-300 shadow-inner"
             />
             <div className="flex flex-wrap gap-2 mb-6">
               {['1:1', '3:4', '4:3', '9:16', '16:9'].map(r => (
                 <button 
                  key={r} 
                  onClick={() => setRatio(r as AspectRatio)}
                  className={`px-4 py-2.5 rounded-xl text-[10px] font-black border transition-all ${ratio === r ? 'bg-emerald-500 text-white border-emerald-500 shadow-md' : 'bg-white text-emerald-600 border-emerald-100 hover:bg-emerald-100'}`}
                 >
                   {r}
                 </button>
               ))}
             </div>
             <button 
              onClick={handleGenerate} 
              disabled={loading || !prompt}
              className="w-full eco-gradient py-4 rounded-2xl text-white font-black text-xs uppercase tracking-widest shadow-xl active:scale-95 transition-transform"
             >
               {loading ? 'Yaradılır...' : 'Rəsmi Yarat'}
             </button>
          </div>
          {genImg && (
            <div className="rounded-[2.5rem] overflow-hidden shadow-2xl border-8 border-white animate-in zoom-in-95">
              <img src={genImg} className="w-full h-auto" alt="Generated" />
            </div>
          )}
        </div>
      )}

      {activeTab === 'edit' && (
        <div className="space-y-6 animate-in slide-in-from-bottom-2">
          <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-200">
             <h3 className="font-black text-slate-800 text-sm mb-2 uppercase tracking-tight">Şəkli Redaktə Et</h3>
             <p className="text-xs text-slate-500 mb-6 font-medium">Süni intellektlə şəkillərinizə filterlər və ya dəyişikliklər əlavə edin.</p>
             
             {!editFile ? (
               <label className="block w-full aspect-video border-4 border-dashed border-slate-200 rounded-[2rem] flex flex-col items-center justify-center gap-3 cursor-pointer hover:bg-white hover:border-emerald-300 transition-all group">
                  <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 group-hover:bg-emerald-50 group-hover:text-emerald-500 transition-colors">
                    <i className="fas fa-upload text-xl"></i>
                  </div>
                  <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Şəkil yüklə</span>
                  <input type="file" onChange={onFileChange} className="hidden" />
               </label>
             ) : (
               <div className="space-y-4">
                  <div className="aspect-video rounded-2xl overflow-hidden relative shadow-lg">
                    <img src={editFile} className="w-full h-full object-cover" alt="To Edit" />
                    <button onClick={() => setEditFile(null)} className="absolute top-3 right-3 bg-white/90 w-10 h-10 rounded-xl text-rose-500 flex items-center justify-center shadow-lg">
                      <i className="fas fa-times"></i>
                    </button>
                  </div>
                  <input 
                    value={editPrompt}
                    onChange={(e) => setEditPrompt(e.target.value)}
                    placeholder="Məs: Retro filter əlavə et, arxa fonu yaşıl et..."
                    className="w-full bg-white border-none rounded-2xl p-4 text-xs font-bold outline-none focus:ring-2 focus:ring-emerald-300 shadow-inner"
                  />
                  <button 
                    onClick={handleEdit} 
                    disabled={loading || !editPrompt}
                    className="w-full eco-gradient py-4 rounded-2xl text-white font-black text-xs uppercase tracking-widest shadow-xl active:scale-95 transition-transform"
                  >
                    {loading ? 'Redaktə edilir...' : 'Dəyişikliyi Tətbiq Et'}
                  </button>
               </div>
             )}
          </div>
          {editedImg && (
            <div className="rounded-[2.5rem] overflow-hidden shadow-2xl border-8 border-white animate-in zoom-in-95">
              <h4 className="p-3 text-[10px] font-black text-emerald-600 bg-emerald-50 text-center uppercase tracking-widest">Nəticə</h4>
              <img src={editedImg} className="w-full h-auto" alt="Edited" />
            </div>
          )}
        </div>
      )}

      {activeTab === 'maps' && (
        <div className="space-y-6 animate-in slide-in-from-bottom-2">
          <div className="bg-emerald-50 p-6 rounded-[2rem] border border-emerald-100">
             <h3 className="font-black text-emerald-800 text-sm mb-2 uppercase tracking-tight">Eko-Məkan Axtar</h3>
             <p className="text-xs text-emerald-600 mb-6 font-medium">Yaxınlıqdakı parklar, geri dönüşüm mərkəzləri və s. tapın.</p>
             <div className="flex gap-2">
               <input 
                value={mapQuery}
                onChange={(e) => setMapQuery(e.target.value)}
                placeholder="Məs: Bakıda ən yaxşı parklar..."
                className="flex-1 bg-white border-none rounded-2xl px-5 text-xs font-bold outline-none h-14 shadow-inner"
               />
               <button onClick={handleSearch} className="eco-gradient text-white w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg active:scale-90 transition-transform">
                 <i className="fas fa-search"></i>
               </button>
             </div>
          </div>
          {mapResult && (
            <div className="bg-white border border-slate-100 p-6 rounded-[2rem] shadow-xl animate-in fade-in">
              <p className="text-xs text-slate-700 font-medium leading-relaxed mb-6">{mapResult.text}</p>
              {mapResult.sources.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Mənbələr:</h4>
                  <div className="grid gap-2">
                    {mapResult.sources.map((s: any, idx: number) => (
                      <a key={idx} href={s.maps?.uri} target="_blank" rel="noreferrer" className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl text-[11px] text-emerald-600 font-black hover:bg-emerald-50 transition-colors">
                        <i className="fas fa-map-marker-alt"></i>
                        <span className="truncate">{s.maps?.title || 'Xəritədə bax'}</span>
                        <i className="fas fa-external-link-alt ml-auto text-[9px] opacity-40"></i>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const TabButton = ({ active, onClick, icon, label }: any) => (
  <button 
    onClick={onClick}
    className={`flex items-center gap-3 px-5 py-3.5 rounded-2xl transition-all whitespace-nowrap text-xs font-black uppercase tracking-tighter ${active ? 'eco-gradient text-white shadow-xl shadow-emerald-100 scale-105' : 'bg-slate-50 text-slate-500 hover:bg-slate-100'}`}
  >
    <i className={`fas ${icon}`}></i>
    {label}
  </button>
);

export default AIView;
