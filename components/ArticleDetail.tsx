
import React, { useState, useEffect, useRef } from 'react';
import { NewsArticle } from '../types';
import { generateDeepSummary, streamVoiceNews, decodeBase64, decodeAudioData } from '../services/geminiService';

interface ArticleDetailProps {
  article: NewsArticle;
  onClose: () => void;
}

export const ArticleDetail: React.FC<ArticleDetailProps> = ({ article, onClose }) => {
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [isLoadingSummary, setIsLoadingSummary] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);

  const isUrdu = article.language === 'ur';

  useEffect(() => {
    return () => {
      if (sourceNodeRef.current) sourceNodeRef.current.stop();
      if (audioContextRef.current) audioContextRef.current.close();
    };
  }, []);

  const handleGetSummary = async () => {
    setIsLoadingSummary(true);
    try {
      const summary = await generateDeepSummary(article.content);
      setAiSummary(summary);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoadingSummary(false);
    }
  };

  const handleToggleAudio = async () => {
    if (isPlaying) {
      sourceNodeRef.current?.stop();
      setIsPlaying(false);
      return;
    }

    setIsPlaying(true);
    try {
      await streamVoiceNews(article.content, async (base64) => {
        if (!audioContextRef.current) {
          audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        }
        
        const bytes = decodeBase64(base64);
        const buffer = await decodeAudioData(bytes, audioContextRef.current);
        
        const source = audioContextRef.current.createBufferSource();
        source.buffer = buffer;
        source.connect(audioContextRef.current.destination);
        source.onended = () => setIsPlaying(false);
        source.start();
        sourceNodeRef.current = source;
      });
    } catch (e) {
      console.error("Audio error", e);
      setIsPlaying(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] overflow-y-auto bg-slate-900/80 backdrop-blur-md flex justify-center p-0 md:p-6">
      <div className="bg-white w-full max-w-5xl md:rounded-3xl shadow-2xl relative animate-in fade-in slide-in-from-bottom-10 duration-500 overflow-hidden">
        <button 
          onClick={onClose}
          className="absolute right-6 top-6 p-3 rounded-full bg-white/20 hover:bg-white/40 text-white backdrop-blur-md transition-all z-20 shadow-lg border border-white/30"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
        </button>

        <div className="h-[40vh] md:h-[50vh] w-full relative">
          <img src={article.imageUrl} alt={article.title} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-white via-white/20 to-transparent" />
        </div>

        <div className="px-6 md:px-12 pb-20 -mt-32 relative z-10">
          <div className="bg-red-700 text-white inline-block px-4 py-1 text-xs font-black uppercase mb-6 urdu shadow-lg transform -skew-x-6">
            {article.category}
          </div>
          
          <h1 className={`text-3xl md:text-6xl font-extrabold text-slate-900 leading-[1.2] mb-8 ${isUrdu ? 'urdu text-right' : 'serif text-left'}`} dir={isUrdu ? 'rtl' : 'ltr'}>
            {article.title}
          </h1>

          <div className={`flex flex-wrap items-center gap-6 mb-10 text-sm text-gray-500 border-y py-6 border-gray-100 ${isUrdu ? 'flex-row-reverse' : ''}`}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center text-red-700 font-bold">786</div>
              <span className="font-bold text-slate-800 urdu">{article.author || 'نمائندہ خصوصی'}</span>
            </div>
            <span>{article.date}</span>
            <div className={`flex gap-3 mr-auto ${isUrdu ? 'ml-0' : 'mr-0'}`}>
              <button 
                onClick={handleToggleAudio}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-full transition-all font-bold urdu shadow-md ${isPlaying ? 'bg-red-600 text-white ring-4 ring-red-100' : 'bg-red-50 text-red-700 hover:bg-red-100'}`}
              >
                {isPlaying ? (
                  <><div className="flex gap-1"><span className="w-1 h-4 bg-white animate-bounce"></span><span className="w-1 h-4 bg-white animate-bounce [animation-delay:-0.2s]"></span><span className="w-1 h-4 bg-white animate-bounce [animation-delay:-0.4s]"></span></div> بند کریں</>
                ) : (
                  <><svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z"></path></svg> خبر سنیں</>
                )}
              </button>
              <button 
                onClick={handleGetSummary}
                disabled={isLoadingSummary}
                className="flex items-center gap-2 px-6 py-2.5 bg-slate-900 text-white rounded-full hover:bg-slate-800 transition-all disabled:opacity-50 font-bold urdu shadow-md"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                {isLoadingSummary ? 'تجزیہ...' : 'AI خلاصہ'}
              </button>
            </div>
          </div>

          <div className={`grid grid-cols-1 lg:grid-cols-3 gap-12 ${isUrdu ? 'text-right' : 'text-left'}`} dir={isUrdu ? 'rtl' : 'ltr'}>
            <div className="lg:col-span-2 space-y-8 text-xl leading-[2] text-slate-800 urdu">
              {article.content.split('\n').map((para, idx) => (
                para.trim() && <p key={idx} className="bg-white">{para}</p>
              ))}
            </div>

            <div className="lg:col-span-1 space-y-8">
              {aiSummary && (
                <div className="bg-red-50 border-r-8 border-red-700 p-8 rounded-l-2xl shadow-inner">
                  <h3 className="font-black text-red-800 uppercase tracking-widest text-sm mb-6 flex items-center gap-3 urdu">
                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M9 21c0 .55.45 1 1 1h4c.55 0 1-.45 1-1v-1H9v1zm3-19C8.14 2 5 5.14 5 9c0 2.38 1.19 4.47 3 5.74V17c0 .55.45 1 1 1h6c.55 0 1-.45 1-1v-2.26c1.81-1.27 3-3.36 3-5.74 0-3.86-3.14-7-7-7z"></path></svg>
                    اہم نکات (AI Summary)
                  </h3>
                  <div className="text-lg text-slate-700 urdu prose prose-red">
                    {aiSummary.split('\n').map((line, i) => (
                       line.trim() && <p key={i} className="mb-4">{line}</p>
                    ))}
                  </div>
                </div>
              )}

              <div className="bg-slate-900 text-white p-8 rounded-2xl border-b-8 border-red-700">
                <h4 className="font-bold mb-4 text-red-500 uppercase text-xs tracking-widest urdu">اداریہ نوٹ</h4>
                <p className="text-base urdu text-slate-300 leading-relaxed">
                  میڈیا پلس 786 نیوز نیٹ ورک کی تحقیقاتی ٹیم نے اس خبر کی تصدیق کی ہے۔ مزید تفصیلات کے لیے ہمارے لائیو بلیٹن سے وابستہ رہیں۔
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
