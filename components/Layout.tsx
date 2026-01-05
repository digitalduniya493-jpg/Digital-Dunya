
import React, { useState } from 'react';
import { VoiceSearch } from './VoiceSearch';

interface LayoutProps {
  children: React.ReactNode;
  onSearch: (text: string) => void;
  onOpenStudio: () => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, onSearch, onOpenStudio }) => {
  const today = new Date().toLocaleDateString('ur-PK', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white border-b sticky top-0 z-50 shadow-sm">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center py-2 text-[10px] md:text-xs text-gray-500 uppercase tracking-widest border-b border-gray-100 urdu">
            <span dir="rtl">{today}</span>
            <div className="flex gap-4 items-center">
              <button onClick={onOpenStudio} className="bg-slate-900 text-white px-3 py-1 rounded-full text-[10px] font-black italic hover:bg-red-700 transition-colors">786 AI STUDIO</button>
              <span className="cursor-pointer hover:text-red-600 font-bold">LIVE • براہ راست</span>
            </div>
          </div>
          <div className="flex flex-col md:flex-row justify-between items-center py-6 gap-4">
            <div className="flex items-center gap-4">
               <div className="bg-red-700 text-white px-4 py-1 text-3xl font-black italic transform -skew-x-12 cursor-pointer" onClick={() => window.location.reload()}>786</div>
               <div className="flex flex-col">
                 <h1 className="text-3xl md:text-5xl font-black tracking-tighter serif text-slate-900 leading-none">
                  MEDIAPLUS <span className="text-red-700">NEWS</span>
                </h1>
                <p className="urdu text-sm font-bold text-gray-600 mt-1" dir="rtl">
                  پاکستان اور دنیا کی تازہ ترین خبریں — سب سے پہلے
                </p>
               </div>
            </div>
            
            <div className="flex items-center gap-2 w-full md:w-auto">
               <div className="relative flex-grow md:w-64">
                 <input 
                   type="text" 
                   placeholder="تلاش کریں..." 
                   className="w-full pl-4 pr-10 py-2 bg-gray-100 rounded-full text-sm urdu border-none focus:ring-2 focus:ring-red-700 transition-all outline-none"
                   onKeyDown={e => e.key === 'Enter' && onSearch((e.target as HTMLInputElement).value)}
                 />
                 <div className="absolute right-3 top-2 text-gray-400">
                   <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                 </div>
               </div>
               <VoiceSearch onTranscript={onSearch} />
            </div>
          </div>
        </div>
      </header>
      
      <main className="flex-grow">
        {children}
      </main>

      <footer className="bg-slate-900 text-white py-16 mt-12 border-t-8 border-red-700">
        <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-3 mb-6">
               <div className="bg-red-700 text-white px-2 py-0.5 text-xl font-black italic transform -skew-x-12">786</div>
               <h2 className="text-2xl font-bold serif italic">MEDIAPLUS NEWS</h2>
            </div>
            <p className="urdu text-gray-400 max-w-md text-sm mb-6" dir="rtl">
              میڈیا پلس 786 نیوز نیٹ ورک پاکستان کا جدید ترین خبری پلیٹ فارم ہے جو مصنوعی ذہانت کے ذریعے آپ تک باوثوق اور تازہ ترین خبریں پہنچاتا ہے۔
            </p>
          </div>
          <div>
            <h3 className="font-bold mb-4 text-gray-300 urdu">سیکشنز</h3>
            <ul className="space-y-2 text-gray-400 text-sm urdu" dir="rtl">
              <li>پاکستان</li>
              <li>عالمی خبریں</li>
              <li>کھیل</li>
              <li>تجارت</li>
            </ul>
          </div>
          <div>
            <h3 className="font-bold mb-4 text-gray-300 urdu">رابطہ</h3>
            <ul className="space-y-2 text-gray-400 text-sm">
              <li>Twitter</li>
              <li>YouTube</li>
              <li>Facebook</li>
              <li>Contact Us</li>
            </ul>
          </div>
        </div>
        <div className="container mx-auto px-4 mt-12 pt-8 border-t border-slate-800 text-center text-gray-500 text-xs">
          &copy; {new Date().getFullYear()} MediaPlus 786 News Network. All rights reserved. | ڈیزائن کردہ بذریعہ AI Studio
        </div>
      </footer>
    </div>
  );
};
