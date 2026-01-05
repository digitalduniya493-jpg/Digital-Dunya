
import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { ArticleCard } from './components/ArticleCard';
import { ArticleDetail } from './components/ArticleDetail';
import { AIStudio } from './components/AIStudio';
import { fetchLatestNews } from './services/geminiService';
import { NewsArticle, NewsCategory } from './types';

const App: React.FC = () => {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [activeCategory, setActiveCategory] = useState<NewsCategory>(NewsCategory.ALL);
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [showStudio, setShowStudio] = useState(false);

  const loadNews = async (category: NewsCategory, query: string = "") => {
    setIsLoading(true);
    try {
      const data = await fetchLatestNews(category, query);
      setArticles(data.articles);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadNews(activeCategory, searchQuery);
  }, [activeCategory, searchQuery]);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setActiveCategory(NewsCategory.ALL);
  };

  const featuredArticle = articles[0];
  const regularArticles = articles.slice(1);

  return (
    <Layout onSearch={handleSearch} onOpenStudio={() => setShowStudio(true)}>
      {/* Navigation Bar */}
      <nav className="bg-slate-900 text-white sticky top-[138px] z-40 hidden md:block border-t border-slate-700 shadow-xl">
        <div className="container mx-auto px-4">
          <div className="flex justify-center gap-1 md:gap-4 py-2">
            {Object.values(NewsCategory).map((cat) => (
              <button
                key={cat}
                onClick={() => { setActiveCategory(cat); setSearchQuery(""); }}
                className={`px-4 py-3 text-sm font-bold urdu transition-all border-b-4 ${activeCategory === cat && !searchQuery ? 'text-red-500 border-red-500 bg-white/5' : 'text-gray-400 border-transparent hover:text-white hover:bg-white/5'}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Breaking News Ticker */}
      <div className="bg-red-700 text-white py-3 overflow-hidden whitespace-nowrap border-y border-red-800 shadow-inner">
        <div className="inline-block animate-marquee px-4 urdu" dir="rtl">
          <span className="font-black uppercase ml-8 italic bg-white text-red-700 px-3 py-1 rounded-sm">بریکنگ نیوز:</span>
          <span className="mr-12 font-bold text-lg text-yellow-300">اپنا کاروبار آن لائن بڑھائیں - خصوصی رعایت (003422429350) •</span>
          {articles.length > 0 ? articles.map((a, i) => (
            <span key={i} className="mr-12 font-bold text-lg">
              {a.title} • 
            </span>
          )) : <span className="mr-12 font-bold text-lg">تازہ ترین خبریں موصول ہو رہی ہیں...</span>}
        </div>
        <style>{`
          @keyframes marquee {
            0% { transform: translateX(-100%); }
            100% { transform: translateX(100%); }
          }
          .animate-marquee {
            animation: marquee 40s linear infinite;
            display: inline-block;
          }
        `}</style>
      </div>

      <div className="container mx-auto px-4 py-12">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-32 space-y-6">
            <div className="relative">
              <div className="w-24 h-24 border-8 border-red-100 rounded-full"></div>
              <div className="w-24 h-24 border-8 border-red-700 border-t-transparent rounded-full animate-spin absolute top-0"></div>
              <div className="absolute inset-0 flex items-center justify-center font-black text-red-700 italic">786</div>
            </div>
            <p className="text-slate-600 font-black animate-pulse text-2xl urdu">میڈیا پلس اے آئی خبریں تلاش کر رہا ہے...</p>
          </div>
        ) : (
          <div className="space-y-16">
            {searchQuery && (
              <div className="bg-slate-100 p-6 rounded-2xl border-l-8 border-red-700">
                <p className="urdu text-xl text-slate-700">تلاش کے نتائج: <span className="font-black">"{searchQuery}"</span></p>
              </div>
            )}
            
            {/* Business Promotion Banner (Based on User's Image) */}
            {!searchQuery && activeCategory === NewsCategory.ALL && (
              <section className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-red-800 via-red-700 to-red-900 text-white shadow-2xl border-4 border-white/10 group">
                <div className="absolute top-0 right-0 p-4">
                  <span className="bg-white/20 backdrop-blur text-[10px] font-black tracking-widest px-3 py-1 rounded-full uppercase">Sponsored Partner</span>
                </div>
                <div className="flex flex-col md:flex-row items-center">
                  <div className="w-full md:w-1/2 p-12 space-y-6">
                    <h2 className="text-5xl font-black italic tracking-tighter serif leading-none uppercase">
                      Grow Your <br /><span className="text-yellow-400">Business</span> Online
                    </h2>
                    <p className="urdu text-lg opacity-90 leading-relaxed" dir="rtl">
                      آپ ہم سے فیس بک، یوٹیوب اور انسٹاگرام پر انتہائی مناسب قیمت پر فالورز اور ویورز حاصل کر سکتے ہیں۔ آپ کے کاروبار کی ترقی ہماری ذمہ داری ہے۔
                    </p>
                    <div className="flex gap-4 pt-4">
                      <div className="flex items-center gap-2 bg-white/10 p-2 pr-4 rounded-xl backdrop-blur">
                        <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">f</div>
                        <span className="text-xs font-bold uppercase">Facebook Ad</span>
                      </div>
                      <div className="flex items-center gap-2 bg-white/10 p-2 pr-4 rounded-xl backdrop-blur">
                        <div className="w-8 h-8 bg-pink-600 rounded-full flex items-center justify-center">
                          <div className="w-4 h-4 border-2 border-white rounded-sm" />
                        </div>
                        <span className="text-xs font-bold uppercase">Instagram Ad</span>
                      </div>
                    </div>
                    <button className="bg-white text-red-700 px-8 py-4 rounded-full font-black uppercase text-sm shadow-xl hover:bg-yellow-400 hover:text-red-900 transition-all transform group-hover:scale-105 active:scale-95">
                      Click Here for a Free Consultation
                    </button>
                    <p className="text-xs font-bold text-white/60 tracking-widest uppercase">
                      WhatsApp: 003422429350
                    </p>
                  </div>
                  <div className="w-full md:w-1/2 h-[400px] md:h-full relative overflow-hidden">
                    <img 
                      src="https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&q=80&w=1200" 
                      alt="Business Growth" 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000 opacity-80"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-red-800 via-transparent to-transparent hidden md:block" />
                  </div>
                </div>
              </section>
            )}

            {/* Featured Section */}
            {featuredArticle && (
              <section>
                 <ArticleCard 
                  article={featuredArticle} 
                  onClick={setSelectedArticle} 
                  featured 
                />
              </section>
            )}

            {/* Main News Grid */}
            <section>
              <div className="flex items-center gap-4 mb-8">
                 <h2 className="urdu text-3xl font-black text-slate-900 border-r-8 border-red-700 pr-4">تازہ ترین اپڈیٹس</h2>
                 <div className="h-0.5 bg-gray-100 flex-grow"></div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                {regularArticles.map((article) => (
                  <ArticleCard 
                    key={article.id} 
                    article={article} 
                    onClick={setSelectedArticle} 
                  />
                ))}
              </div>
            </section>

            {articles.length === 0 && (
              <div className="text-center py-32 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
                <p className="text-slate-400 urdu text-2xl">معذرت، اس تلاش کے لیے کوئی خبر نہیں ملی۔</p>
                <button 
                  onClick={() => { setActiveCategory(NewsCategory.ALL); setSearchQuery(""); }}
                  className="mt-6 px-10 py-3 bg-red-700 text-white rounded-full font-black urdu shadow-xl hover:bg-red-800 transition-all transform hover:scale-105"
                >
                  مرکزی صفحہ پر جائیں
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {selectedArticle && (
        <ArticleDetail 
          article={selectedArticle} 
          onClose={() => setSelectedArticle(null)} 
        />
      )}

      {showStudio && (
        <AIStudio onClose={() => setShowStudio(false)} />
      )}
    </Layout>
  );
};

export default App;
