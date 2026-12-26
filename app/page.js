'use client';

import { useState, useEffect } from 'react';
import { Sparkles, Terminal, Cpu, AlertCircle, RefreshCcw, ExternalLink, ChevronRight } from 'lucide-react';

export default function NewsAssistant() {
  const [newsInput, setNewsInput] = useState({ title: '', summary: '' });
  const [newsFeed, setNewsFeed] = useState([]);
  const [generatedPost, setGeneratedPost] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isFeedLoading, setIsFeedLoading] = useState(true);
  const [provider, setProvider] = useState(null);
  const [error, setError] = useState(null);

  // Fetch Automated News Feed on Load
  useEffect(() => {
    const fetchNews = async () => {
      try {
        const res = await fetch('/api/news');
        const data = await res.json();
        setNewsFeed(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Feed Error:", err);
      } finally {
        setIsFeedLoading(false);
      }
    };
    fetchNews();
  }, []);

  const handleGenerate = async () => {
    if (!newsInput.title || !newsInput.summary) return;
    
    setIsLoading(true);
    setError(null);
    setGeneratedPost('');
    
    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newsInput),
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.error || 'Failed to generate post');

      setGeneratedPost(data.post);
      setProvider(data.provider);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const selectArticle = (item) => {
    setNewsInput({ title: item.title, summary: item.summary });
    // Smooth scroll down to the editor
    window.scrollTo({ top: 350, behavior: 'smooth' });
  };

  return (
    <main className="min-h-screen bg-slate-50 p-6 md:p-12 font-sans text-slate-900">
      <div className="max-w-6xl mx-auto">
        
        {/* Header */}
        <header className="mb-10 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-black tracking-tight flex items-center gap-2">
              <Terminal className="text-blue-600" /> AI NEWS ASSISTANT
            </h1>
            <p className="text-slate-500 font-medium">Senior Engineer Edition • Bengaluru HQ</p>
          </div>
          {provider && (
            <div className="hidden md:flex items-center gap-2 bg-white px-4 py-2 rounded-full border border-slate-200 shadow-sm">
              <Cpu size={14} className="text-green-500" />
              <span className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">{provider}</span>
            </div>
          )}
        </header>

        {/* Technical Pipeline (RSS Feed) */}
        <section className="mb-12">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
              </span>
              Technical Pipeline
            </h2>
          </div>

          <div className="flex gap-4 overflow-x-auto pb-6 scrollbar-hide snap-x">
            {isFeedLoading ? (
              [1, 2, 3, 4].map((i) => (
                <div key={i} className="min-w-[300px] h-32 bg-slate-200 animate-pulse rounded-3xl" />
              ))
            ) : (
              newsFeed.map((item, i) => (
                <button
                  key={i}
                  onClick={() => selectArticle(item)}
                  className="min-w-[300px] snap-start bg-white p-6 rounded-3xl border border-slate-200 shadow-sm text-left hover:border-blue-600 hover:shadow-xl transition-all group relative"
                >
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-[9px] font-black bg-slate-900 text-white px-2 py-0.5 rounded uppercase tracking-tighter">
                      {item.source}
                    </span>
                    <ExternalLink size={12} className="text-slate-300 group-hover:text-blue-500" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-800 line-clamp-2 leading-snug group-hover:text-blue-600">
                    {item.title}
                  </h3>
                  <div className="mt-4 flex items-center text-[10px] font-bold text-slate-400 group-hover:text-blue-600 transition-colors">
                    DRAFT THIS <ChevronRight size={12} />
                  </div>
                </button>
              ))
            )}
          </div>
        </section>

        {/* Workspace: Input & Output */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          
          {/* Left: Input Form */}
          <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-200">
            <div className="space-y-6">
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Headline</label>
                <input
                  className="w-full bg-slate-50 border-none rounded-2xl p-4 text-sm font-bold focus:ring-2 focus:ring-blue-500 transition-all"
                  value={newsInput.title}
                  onChange={(e) => setNewsInput({ ...newsInput, title: e.target.value })}
                  placeholder="Select from feed or type title..."
                />
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Context / Summary</label>
                <textarea
                  className="w-full bg-slate-50 border-none rounded-2xl p-4 h-64 text-sm leading-relaxed resize-none focus:ring-2 focus:ring-blue-500 transition-all"
                  value={newsInput.summary}
                  onChange={(e) => setNewsInput({ ...newsInput, summary: e.target.value })}
                  placeholder="The model will use this summary to generate your technical take..."
                />
              </div>

              <button
                onClick={handleGenerate}
                disabled={isLoading}
                className="w-full bg-slate-900 text-white font-black py-5 rounded-2xl flex items-center justify-center gap-3 hover:bg-blue-600 transition-all active:scale-[0.98] disabled:opacity-50 shadow-lg shadow-blue-900/10"
              >
                {isLoading ? <RefreshCcw className="animate-spin" size={20} /> : <Sparkles size={20} />}
                {isLoading ? 'LOCAL LLAMA PROCESSING...' : 'GENERATE LINKEDIN POST'}
              </button>
            </div>
          </div>

          {/* Right: Output */}
          <div className={`bg-white p-8 rounded-[2rem] shadow-sm border border-slate-200 min-h-[500px] flex flex-col ${!generatedPost && 'justify-center items-center opacity-40'}`}>
            {!generatedPost ? (
              <div className="text-center">
                <Cpu size={40} className="mx-auto mb-4 text-slate-200" />
                <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Awaiting GPU Input</p>
              </div>
            ) : (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 h-full flex flex-col">
                <div className="flex items-center justify-between mb-6">
                  <label className="text-[10px] font-black uppercase tracking-widest text-blue-600">LinkedIn Draft (Caveman Optimized)</label>
                  <button 
                    onClick={() => navigator.clipboard.writeText(generatedPost)}
                    className="text-[10px] font-black bg-blue-50 text-blue-700 px-3 py-1 rounded-full hover:bg-blue-600 hover:text-white transition-all"
                  >
                    COPY TEXT
                  </button>
                </div>
                <div className="flex-grow font-medium leading-relaxed text-slate-800 bg-slate-50 p-6 rounded-3xl border border-slate-100 italic">
                  {generatedPost}
                </div>
                <div className="mt-6 p-4 rounded-2xl bg-green-50 border border-green-100">
                  <p className="text-[10px] font-bold text-green-700 uppercase">Pro Tip</p>
                  <p className="text-xs text-green-600 mt-1">This draft was generated locally. Review and add your personal touch before posting.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
