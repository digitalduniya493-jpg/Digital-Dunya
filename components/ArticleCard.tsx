
import React from 'react';
import { NewsArticle } from '../types';

interface ArticleCardProps {
  article: NewsArticle;
  onClick: (article: NewsArticle) => void;
  featured?: boolean;
}

export const ArticleCard: React.FC<ArticleCardProps> = ({ article, onClick, featured }) => {
  const isUrdu = article.language === 'ur';

  if (featured) {
    return (
      <div 
        className="group relative cursor-pointer overflow-hidden rounded-xl bg-slate-900 text-white h-[500px] shadow-2xl"
        onClick={() => onClick(article)}
      >
        <img 
          src={article.imageUrl} 
          alt={article.title}
          className="absolute inset-0 w-full h-full object-cover opacity-70 group-hover:scale-105 transition-transform duration-1000"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
        <div className={`absolute bottom-0 p-8 space-y-4 w-full ${isUrdu ? 'text-right' : 'text-left'}`} dir={isUrdu ? 'rtl' : 'ltr'}>
          <span className="bg-red-700 px-4 py-1 text-xs font-bold uppercase tracking-widest urdu">{article.category}</span>
          <h2 className={`text-4xl md:text-5xl font-bold leading-tight ${isUrdu ? 'urdu' : 'serif'}`}>{article.title}</h2>
          <p className="text-gray-200 line-clamp-2 max-w-3xl text-lg urdu">{article.summary}</p>
          <div className="flex items-center gap-4 text-xs text-gray-400 uppercase tracking-widest font-bold">
            <span>By {article.author || '786 Desk'}</span>
            <span>•</span>
            <span>{article.date}</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="group cursor-pointer bg-white rounded-xl border border-gray-100 hover:shadow-2xl transition-all duration-500 overflow-hidden"
      onClick={() => onClick(article)}
    >
      <div className="overflow-hidden h-56 relative">
        <img 
          src={article.imageUrl} 
          alt={article.title}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
        />
        <div className="absolute top-4 right-4">
           <span className="bg-red-700 text-white text-[10px] font-black px-2 py-0.5 urdu">{article.category}</span>
        </div>
      </div>
      <div className={`p-6 space-y-3 ${isUrdu ? 'text-right' : 'text-left'}`} dir={isUrdu ? 'rtl' : 'ltr'}>
        <h3 className={`text-xl font-bold leading-snug group-hover:text-red-700 transition-colors line-clamp-2 ${isUrdu ? 'urdu' : 'serif'}`}>
          {article.title}
        </h3>
        <p className="text-gray-600 text-sm line-clamp-3 urdu">
          {article.summary}
        </p>
        <div className="pt-4 flex justify-between items-center text-[10px] text-gray-400 uppercase tracking-widest border-t border-gray-50 font-bold">
          <span>{article.date}</span>
          <span className="flex items-center gap-1 urdu">
             خبر ملاحظہ کریں 
             <svg className="w-3 h-3 rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
          </span>
        </div>
      </div>
    </div>
  );
};
