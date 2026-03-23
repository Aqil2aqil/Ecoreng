import React from 'react';
import { ViewType } from '../types';

interface NavigationProps {
  activeView: ViewType;
  onViewChange: (view: ViewType) => void;
  layout: 'sidebar' | 'bottombar';
}

const Navigation: React.FC<NavigationProps> = ({ activeView, onViewChange, layout }) => {
  const menuItems = [
    { type: ViewType.ICMAL, label: 'Feed', icon: 'fa-solid fa-house-chimney' },
    { type: ViewType.SUNI_INTELLEKT, label: 'Eco-AI', icon: 'fa-solid fa-sparkles' },
    { type: ViewType.PROFIL, label: 'Profil', icon: 'fa-solid fa-user' },
    { type: ViewType.HAQQIMIZDA, label: 'Haqqımızda', icon: 'fa-solid fa-circle-info' }
  ];

  if (layout === 'sidebar') {
    return (
      <nav className="flex flex-col gap-4">
        {menuItems.map(item => (
          <button 
            key={item.type}
            onClick={() => onViewChange(item.type)}
            className={`flex items-center gap-5 px-8 py-5 rounded-[2rem] transition-all font-extrabold text-[13px] border-2 group ${
              activeView === item.type 
                ? 'bg-emerald-500 text-white shadow-[0_20px_40px_rgba(16,185,129,0.2)] border-emerald-400' 
                : 'text-slate-400 border-transparent hover:bg-emerald-50/50 hover:text-emerald-600'
            }`}
          >
            <i className={`${item.icon} text-lg transition-transform group-hover:scale-110`}></i>
            <span className="tracking-tight">{item.label}</span>
          </button>
        ))}
      </nav>
    );
  }

  return (
    <nav className="fixed bottom-0 left-0 right-0 glass border-t border-slate-100/50 flex justify-around py-4 z-50 px-6 rounded-t-[3rem] shadow-[0_-20px_50px_rgba(0,0,0,0.05)] pb-safe">
      {menuItems.map(item => (
        <button 
          key={item.type}
          onClick={() => onViewChange(item.type)}
          className={`flex flex-col items-center gap-1.5 transition-all duration-500 relative ${activeView === item.type ? 'text-emerald-600' : 'text-slate-400'}`}
        >
          <div className={`p-3 rounded-2xl transition-all duration-500 ${activeView === item.type ? 'bg-emerald-50 scale-110' : ''}`}>
            <i className={`${item.icon} text-xl`}></i>
          </div>
          <span className={`text-[10px] font-black uppercase tracking-[0.1em] ${activeView === item.type ? 'opacity-100' : 'opacity-40'}`}>
            {item.label}
          </span>
          {activeView === item.type && (
            <div className="absolute -top-1 w-1 h-1 bg-emerald-500 rounded-full"></div>
          )}
        </button>
      ))}
    </nav>
  );
};

export default Navigation;