
import React, { useState, useEffect } from 'react';
import { generateImagePro, editImageFlash, generateVideoVeo, analyzeMultimedia, fastAiChat } from '../services/geminiService';
import { AspectRatio, ImageSize, VideoQuality } from '../types';

export const AIStudio: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [tab, setTab] = useState<'image' | 'video' | 'chat' | 'analysis'>('image');
  const [loading, setLoading] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [result, setResult] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  
  // Image Config
  const [aspect, setAspect] = useState<AspectRatio>('1:1');
  const [size, setSize] = useState<ImageSize>('1K');
  const [editMode, setEditMode] = useState(false);

  // Video Config
  const [videoQuality, setVideoQuality] = useState<VideoQuality>('standard');

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const fileToBase64 = (f: File): Promise<string> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve((reader.result as string).split(',')[1]);
      reader.readAsDataURL(f);
    });
  };

  const handleGenerate = async () => {
    setLoading(true);
    setResult(null);
    try {
      if (tab === 'image') {
        if (editMode && file) {
          const b64 = await fileToBase64(file);
          const res = await editImageFlash(b64, file.type, prompt);
          setResult(res);
        } else {
          if (!(window as any).aistudio?.hasSelectedApiKey()) {
             await (window as any).aistudio?.openSelectKey();
          }
          const res = await generateImagePro(prompt, aspect, size);
          setResult(res);
        }
      } else if (tab === 'video') {
        if (!(window as any).aistudio?.hasSelectedApiKey()) {
          await (window as any).aistudio?.openSelectKey();
        }
        let b64;
        if (file) b64 = await fileToBase64(file);
        const res = await generateVideoVeo(prompt, videoQuality, b64, file?.type);
        setResult(res);
      } else if (tab === 'chat') {
        const res = await fastAiChat(prompt);
        setResult(res);
      } else if (tab === 'analysis' && file) {
        const b64 = await fileToBase64(file);
        const res = await analyzeMultimedia(b64, file.type, prompt);
        setResult(res);
      }
    } catch (err: any) {
      console.error(err);
      if (err.message?.includes("Requested entity was not found")) {
        await (window as any).aistudio?.openSelectKey();
      }
      setResult("Error occurred. Please check API settings or try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = () => {
    if (!result) return;
    const link = document.createElement('a');
    link.href = result;
    link.download = `media-786-creation-${Date.now()}.${tab === 'video' ? 'mp4' : 'png'}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const aspectRatios: { value: AspectRatio; label: string; icon: React.ReactNode }[] = [
    { value: '1:1', label: 'Square', icon: <div className="w-4 h-4 border-2 border-current rounded-sm" /> },
    { value: '4:3', label: 'Classic', icon: <div className="w-5 h-4 border-2 border-current rounded-sm" /> },
    { value: '3:4', label: 'Portrait', icon: <div className="w-4 h-5 border-2 border-current rounded-sm" /> },
    { value: '16:9', label: 'Wide', icon: <div className="w-6 h-3 border-2 border-current rounded-sm" /> },
    { value: '9:16', label: 'Social', icon: <div className="w-3 h-6 border-2 border-current rounded-sm" /> },
    { value: '21:9', label: 'Cinema', icon: <div className="w-7 h-3 border-2 border-current rounded-sm" /> },
  ];

  return (
    <div className="fixed inset-0 z-[100] bg-slate-900/90 backdrop-blur-xl flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-5xl rounded-3xl shadow-2xl overflow-hidden flex flex-col h-[90vh]">
        <div className="bg-slate-900 p-6 flex justify-between items-center text-white">
          <div className="flex items-center gap-4">
            <div className="bg-red-700 px-3 py-1 font-black italic -skew-x-12">786</div>
            <h2 className="text-xl font-bold serif uppercase tracking-tight">AI Content Studio</h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
             <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
          </button>
        </div>

        <div className="flex-grow flex flex-col md:flex-row overflow-hidden">
          <div className="w-full md:w-64 bg-slate-50 border-r p-4 flex flex-col gap-2 shrink-0">
            {[
              { id: 'image', label: 'Image Studio', icon: '🎨' },
              { id: 'video', label: 'Video (Veo)', icon: '🎥' },
              { id: 'chat', label: 'AI Chat', icon: '💬' },
              { id: 'analysis', label: 'Lab Analysis', icon: '🔬' }
            ].map(t => (
              <button
                key={t.id}
                onClick={() => { setTab(t.id as any); setResult(null); setFile(null); }}
                className={`flex items-center gap-3 p-4 rounded-xl font-bold text-sm transition-all ${tab === t.id ? 'bg-red-700 text-white shadow-lg translate-x-1' : 'hover:bg-gray-200 text-slate-600'}`}
              >
                <span className="text-lg">{t.icon}</span> {t.label}
              </button>
            ))}
            
            <div className="mt-auto p-4 bg-slate-200 rounded-xl text-[10px] text-slate-500 font-bold uppercase tracking-widest leading-relaxed">
              Powered by Gemini 3.0 & Veo
              <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" className="block text-blue-600 mt-1 hover:underline">Billing & Usage</a>
            </div>
          </div>

          <div className="flex-grow p-6 md:p-10 overflow-y-auto bg-white">
            <div className="max-w-2xl mx-auto space-y-8">
              
              {tab === 'image' && (
                <div className="space-y-6 animate-in fade-in duration-300">
                  <div className="flex p-1 bg-slate-100 rounded-xl gap-1">
                    <button 
                      onClick={() => setEditMode(false)} 
                      className={`flex-grow py-2.5 rounded-lg font-bold text-sm transition-all ${!editMode ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                      تخلیق (Generate)
                    </button>
                    <button 
                      onClick={() => setEditMode(true)} 
                      className={`flex-grow py-2.5 rounded-lg font-bold text-sm transition-all ${editMode ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                      ترمیم (Edit)
                    </button>
                  </div>

                  {!editMode ? (
                    <div className="space-y-6">
                      <div className="space-y-3">
                        <label className="text-xs font-black uppercase tracking-widest text-slate-400">Aspect Ratio (تناسب)</label>
                        <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
                          {aspectRatios.map((item) => (
                            <button
                              key={item.value}
                              onClick={() => setAspect(item.value)}
                              className={`flex flex-col items-center justify-center gap-2 p-3 rounded-xl border-2 transition-all ${aspect === item.value ? 'border-red-700 bg-red-50 text-red-700 shadow-md scale-105' : 'border-slate-100 hover:border-slate-300 text-slate-500'}`}
                            >
                              {item.icon}
                              <span className="text-[10px] font-bold">{item.value}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-3">
                        <label className="text-xs font-black uppercase tracking-widest text-slate-400">Resolution (ریزولوشن)</label>
                        <div className="flex gap-3">
                          {['1K', '2K', '4K'].map((s) => (
                            <button
                              key={s}
                              onClick={() => setSize(s as ImageSize)}
                              className={`flex-1 py-3 rounded-xl border-2 font-bold transition-all ${size === s ? 'border-red-700 bg-red-50 text-red-700 shadow-md' : 'border-slate-100 hover:border-slate-300 text-slate-500'}`}
                            >
                              {s}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <label className="text-xs font-black uppercase tracking-widest text-slate-400">Upload Base Image (تصویر اپ لوڈ کریں)</label>
                      <div className="group border-2 border-dashed border-slate-200 rounded-3xl p-6 text-center hover:border-red-500 hover:bg-slate-50 transition-all cursor-pointer relative overflow-hidden">
                        <input type="file" className="absolute inset-0 opacity-0 cursor-pointer z-10" onChange={e => setFile(e.target.files?.[0] || null)} />
                        {previewUrl ? (
                          <img src={previewUrl} className="mx-auto h-32 w-auto rounded-lg shadow-sm" alt="Preview" />
                        ) : (
                          <div className="space-y-2">
                            <svg className="w-8 h-8 text-slate-300 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"></path></svg>
                            <p className="urdu text-sm text-slate-500">ترمیم کے لیے تصویر منتخب کریں</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {tab === 'video' && (
                <div className="space-y-6 animate-in fade-in duration-300">
                  <div className="bg-red-50 border-r-4 border-red-700 p-4 rounded-lg">
                    <p className="urdu text-sm text-red-800 font-bold">وڈیو تخلیق (Video Generation)</p>
                    <p className="text-[10px] text-red-600 font-bold uppercase tracking-widest mt-1">Image-to-Video Supported</p>
                  </div>

                  <div className="space-y-3">
                    <label className="text-xs font-black uppercase tracking-widest text-slate-400">Video Quality (معیار)</label>
                    <div className="flex gap-3">
                      {(['fast', 'standard', 'high'] as VideoQuality[]).map((q) => (
                        <button
                          key={q}
                          onClick={() => setVideoQuality(q)}
                          className={`flex-1 py-3 rounded-xl border-2 font-bold transition-all capitalize ${videoQuality === q ? 'border-red-700 bg-red-50 text-red-700 shadow-md' : 'border-slate-100 hover:border-slate-300 text-slate-500'}`}
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <label className="text-xs font-black uppercase tracking-widest text-slate-400">Starting Frame (Optional)</label>
                    <div className="group border-2 border-dashed border-slate-200 rounded-3xl p-6 text-center hover:border-red-500 hover:bg-slate-50 transition-all cursor-pointer relative overflow-hidden">
                      <input type="file" className="absolute inset-0 opacity-0 cursor-pointer z-10" onChange={e => setFile(e.target.files?.[0] || null)} />
                      {previewUrl ? (
                        <div className="relative inline-block">
                          <img src={previewUrl} className="mx-auto h-32 w-auto rounded-lg shadow-sm" alt="Preview" />
                          <button onClick={(e) => { e.stopPropagation(); setFile(null); }} className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full p-1 shadow-lg">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <svg className="w-8 h-8 text-slate-300 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                          <p className="urdu text-sm text-slate-500">وڈیو کی شروعات کے لیے تصویر (اختیاری)</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {(tab === 'analysis') && (
                <div className="space-y-3 animate-in fade-in duration-300">
                  <label className="text-xs font-black uppercase tracking-widest text-slate-400">Multimedia Analysis (تجزیہ)</label>
                  <div className="group border-2 border-dashed border-slate-200 rounded-3xl p-10 text-center hover:border-red-500 hover:bg-slate-50 transition-all cursor-pointer relative overflow-hidden">
                    <input type="file" className="absolute inset-0 opacity-0 cursor-pointer z-10" onChange={e => setFile(e.target.files?.[0] || null)} />
                    {previewUrl ? (
                      <img src={previewUrl} className="mx-auto h-40 w-auto rounded-xl shadow-md" alt="Preview" />
                    ) : (
                      <div className="space-y-3">
                        <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto group-hover:bg-red-100 group-hover:text-red-700 transition-colors">
                          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"></path></svg>
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 urdu">فائل منتخب کریں</p>
                          <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Image or Audio Analysis</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="space-y-3">
                <label className="text-xs font-black uppercase tracking-widest text-slate-400">
                  {tab === 'chat' ? 'Ask MediaPlus Assistant' : 'Generation Prompt (ہدایت)'}
                </label>
                <textarea
                  value={prompt}
                  onChange={e => setPrompt(e.target.value)}
                  placeholder={tab === 'chat' ? 'سوال پوچھیں...' : (tab === 'video' ? 'وڈیو کے بارے میں لکھیں...' : 'اپنی تخیلاتی تصویر کا حال لکھیں...')}
                  className="w-full h-36 p-5 rounded-2xl border-2 border-slate-100 focus:border-red-700 focus:ring-4 focus:ring-red-50 outline-none urdu text-xl resize-none transition-all placeholder:text-slate-300"
                />
              </div>

              <button
                onClick={handleGenerate}
                disabled={loading || (!prompt && !file)}
                className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black urdu text-xl shadow-2xl hover:bg-red-700 disabled:opacity-30 disabled:hover:bg-slate-900 transition-all flex items-center justify-center gap-4 group"
              >
                {loading ? (
                  <div className="w-6 h-6 border-4 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    تیار کریں (Submit)
                    <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                  </>
                )}
              </button>

              {result && (
                <div className="mt-12 space-y-6 animate-in fade-in slide-in-from-top-6 duration-500">
                  <div className="flex justify-between items-center px-2">
                    <h3 className="text-xs font-black uppercase tracking-widest text-slate-400">AI Generated Result</h3>
                    <div className="flex gap-4">
                      {(tab === 'image' || tab === 'video') && (
                        <button 
                          onClick={handleSave}
                          className="text-red-700 font-black text-xs urdu hover:text-red-900 flex items-center gap-1 transition-colors"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0L8 8m4-4v12"></path></svg>
                          محفوظ کریں (Save Creation)
                        </button>
                      )}
                      <button 
                        onClick={() => { setResult(null); setFile(null); setPrompt(''); }} 
                        className="text-slate-400 font-bold text-xs urdu hover:text-slate-600 transition-colors"
                      >
                        صاف کریں (Clear)
                      </button>
                    </div>
                  </div>
                  <div className="p-2 bg-slate-50 rounded-[2rem] border border-slate-100 shadow-inner overflow-hidden">
                    {tab === 'chat' || tab === 'analysis' ? (
                      <div className="urdu text-lg leading-[1.8] text-slate-800 p-6 whitespace-pre-wrap">{result}</div>
                    ) : tab === 'video' ? (
                      <video src={result} controls className="w-full rounded-[1.75rem] shadow-2xl bg-black" />
                    ) : (
                      <div className="relative group">
                        <img src={result} className="w-full rounded-[1.75rem] shadow-2xl" alt="AI result" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                           <button 
                             onClick={handleSave}
                             className="bg-white text-slate-900 px-6 py-3 rounded-full font-black urdu shadow-2xl hover:bg-red-700 hover:text-white transition-all transform hover:scale-105"
                           >
                             گیلری میں محفوظ کریں
                           </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
