import React from 'react';

const AboutView: React.FC = () => {
  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
      {/* Hero Section */}
      <div className="bg-white rounded-[4rem] p-12 md:p-20 shadow-sm border border-slate-50 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-2 eco-gradient"></div>
        <div className="relative z-10 max-w-2xl">
          <h2 className="text-4xl md:text-6xl font-black text-slate-900 tracking-tighter mb-8 leading-none">
            Bizim <br/><span className="text-emerald-500">Missiyamız</span>
          </h2>
          <p className="text-slate-600 text-lg md:text-xl leading-relaxed font-medium mb-12">
            EcoRenq, təbiəti qorumaq və ətraf mühiti təmiz saxlamaq üçün yaradılmış innovativ bir platformadır. Biz inanırıq ki, hər bir kiçik addım böyük dəyişikliklərə səbəb ola bilər.
          </p>
          
          <div className="flex flex-col gap-6">
            <div className="flex items-center gap-6 p-8 bg-emerald-50 rounded-[2.5rem] border border-emerald-100">
              <div className="w-16 h-16 eco-gradient rounded-3xl flex items-center justify-center text-white shadow-lg">
                <i className="fas fa-user-tie text-2xl"></i>
              </div>
              <div>
                <p className="text-[10px] text-emerald-600 font-black uppercase tracking-widest mb-1">Layihə Rəhbəri</p>
                <p className="text-2xl font-black text-slate-900 tracking-tight">Şahniyar Mustafayev</p>
              </div>
            </div>
          </div>
        </div>
        <i className="fas fa-leaf absolute -right-20 -bottom-20 text-[400px] text-emerald-500/5 rotate-12 pointer-events-none"></i>
      </div>

      {/* Social Links */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <SocialCard 
          icon="fab fa-instagram" 
          label="Instagram" 
          link="https://www.instagram.com/ecorenq.az?igsh=Y2RnMGVjNXZiMTFl"
          color="text-pink-500 bg-pink-50"
        />
        <SocialCard 
          icon="fab fa-facebook" 
          label="Facebook" 
          link="https://www.facebook.com/share/1dKRKt8GWb/"
          color="text-blue-600 bg-blue-50"
        />
        <SocialCard 
          icon="fab fa-tiktok" 
          label="TikTok" 
          link="https://www.tiktok.com/@ecorenq.az"
          color="text-slate-900 bg-slate-100"
        />
      </div>

      {/* Developer Credit */}
      <div className="bg-slate-900 rounded-[3rem] p-12 text-white relative overflow-hidden">
        <div className="relative z-10">
          <h3 className="text-2xl font-black mb-4 tracking-tight">Texniki Dəstək</h3>
          <p className="text-slate-400 font-medium mb-8 leading-relaxed">
            Bu platforma Aqil Abdullayev tərəfindən ən müasir texnologiyalar istifadə edilərək hazırlanmışdır.
          </p>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center">
              <i className="fas fa-code text-emerald-400"></i>
            </div>
            <span className="font-bold text-slate-200">Aqil Abdullayev</span>
          </div>
        </div>
        <i className="fas fa-laptop-code absolute -right-10 -bottom-10 text-[200px] text-white/5 rotate-12"></i>
      </div>
    </div>
  );
};

const SocialCard = ({ icon, label, link, color }: any) => (
  <a 
    href={link} 
    target="_blank" 
    rel="noopener noreferrer"
    className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-50 flex flex-col items-center gap-4 hover:-translate-y-2 transition-all duration-300 group"
  >
    <div className={`w-20 h-20 ${color} rounded-[2rem] flex items-center justify-center text-3xl shadow-sm group-hover:scale-110 transition-transform`}>
      <i className={icon}></i>
    </div>
    <span className="font-black text-slate-800 uppercase tracking-widest text-xs">{label}</span>
  </a>
);

export default AboutView;
