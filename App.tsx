import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { SurahCard } from './components/SurahCard';
import { Reader } from './components/Reader';
import { AIAssistant } from './components/AIAssistant';
import { fetchSurahList, JUZ_STARTS, getAyahLocationFromPage } from './services/quranService';
import { Surah, Bookmark } from './types';
import { Search, Loader2, Bookmark as BookmarkIcon, ArrowLeft, Book, Layers, List } from 'lucide-react';

type Tab = 'surahs' | 'juz' | 'pages';

const App: React.FC = () => {
  const [view, setView] = useState<'home' | 'details' | 'assistant'>('home');
  const [activeTab, setActiveTab] = useState<Tab>('surahs');
  
  const [surahs, setSurahs] = useState<Surah[]>([]);
  const [filteredSurahs, setFilteredSurahs] = useState<Surah[]>([]);
  const [selectedSurah, setSelectedSurah] = useState<Surah | null>(null);
  const [initialAyah, setInitialAyah] = useState<number | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [bookmark, setBookmark] = useState<Bookmark | null>(null);
  
  // Page Navigation State
  const [pageInput, setPageInput] = useState<string>('');
  const [pageLoading, setPageLoading] = useState(false);

  useEffect(() => {
    const loadSurahs = async () => {
      const list = await fetchSurahList();
      setSurahs(list);
      setFilteredSurahs(list);
      setIsLoading(false);
    };
    loadSurahs();
    loadBookmark();
  }, []);

  const loadBookmark = () => {
    const saved = localStorage.getItem('quran_bookmark');
    if (saved) {
      try {
        setBookmark(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse bookmark");
      }
    }
  };

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredSurahs(surahs);
    } else {
      const lowerQuery = searchQuery.toLowerCase();
      const filtered = surahs.filter(
        (surah) =>
          surah.name.includes(searchQuery) ||
          surah.englishName.toLowerCase().includes(lowerQuery) ||
          surah.number.toString().includes(lowerQuery)
      );
      setFilteredSurahs(filtered);
    }
  }, [searchQuery, surahs]);

  // Reload bookmark when returning to home in case it changed
  useEffect(() => {
    if (view === 'home') {
      loadBookmark();
    }
  }, [view]);

  const handleSurahClick = (surah: Surah) => {
    setSelectedSurah(surah);
    setInitialAyah(undefined); // Reset specific ayah target
    setView('details');
    window.scrollTo(0, 0);
  };

  const handleJuzClick = (juzNumber: number) => {
    const startLoc = JUZ_STARTS[juzNumber];
    if (startLoc) {
      const targetSurah = surahs.find(s => s.number === startLoc.surah);
      if (targetSurah) {
        setSelectedSurah(targetSurah);
        setInitialAyah(startLoc.ayah);
        setView('details');
      }
    }
  };

  const handlePageSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const pageNum = parseInt(pageInput);
    if (isNaN(pageNum) || pageNum < 1 || pageNum > 604) return;

    setPageLoading(true);
    const location = await getAyahLocationFromPage(pageNum);
    setPageLoading(false);

    if (location) {
      const targetSurah = surahs.find(s => s.number === location.surah);
      if (targetSurah) {
        setSelectedSurah(targetSurah);
        setInitialAyah(location.ayah);
        setView('details');
      }
    }
  };

  const handleContinueReading = () => {
    if (!bookmark) return;
    
    const targetSurah = surahs.find(s => s.number === bookmark.surahNumber);
    if (targetSurah) {
      setSelectedSurah(targetSurah);
      setInitialAyah(bookmark.ayahNumber);
      setView('details');
    }
  };

  const handleNavigate = (newView: 'home' | 'assistant') => {
    setView(newView);
    if (newView === 'home') setSelectedSurah(null);
    window.scrollTo(0, 0);
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-10">
      <Navbar currentView={view} onNavigate={handleNavigate} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {/* Home View: Tabs & Content */}
        {view === 'home' && (
          <div className="animate-fadeIn">
            {/* Hero Section */}
            <div className="relative mb-8 text-center">
              <div className="absolute inset-0 flex items-center justify-center opacity-5 pointer-events-none">
                 <span className="text-[200px] font-quran text-emerald-900 leading-none">۞</span>
              </div>
              
              <h1 className="text-4xl font-bold text-emerald-900 font-quran mb-4 relative">القرآن الكريم</h1>
              <p className="text-gray-600 mb-6 max-w-lg mx-auto relative">اقرأ، تدبر، واسأل المساعد الذكي عن معاني الآيات.</p>
              
              {/* Bookmark Button */}
              {bookmark && (
                <div className="flex justify-center mb-6 relative z-10">
                  <button 
                    onClick={handleContinueReading}
                    className="bg-white border border-emerald-100 shadow-sm hover:shadow-md hover:border-emerald-300 text-emerald-800 px-6 py-3 rounded-full flex items-center gap-3 transition-all group"
                  >
                    <div className="bg-emerald-100 p-2 rounded-full group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                       <BookmarkIcon className="h-5 w-5 fill-current" />
                    </div>
                    <div className="text-right">
                        <div className="text-xs text-gray-500 font-medium">تابع القراءة</div>
                        <div className="font-bold font-quran text-lg">{bookmark.surahName} <span className="text-sm font-sans mx-1">آية {bookmark.ayahNumber}</span></div>
                    </div>
                    <ArrowLeft className="h-4 w-4 mr-2 text-emerald-400 group-hover:-translate-x-1 transition-transform" />
                  </button>
                </div>
              )}
            </div>

            {/* Navigation Tabs */}
            <div className="flex justify-center mb-8">
                <div className="bg-white p-1 rounded-2xl shadow-sm border border-emerald-100 inline-flex">
                    <button 
                        onClick={() => setActiveTab('surahs')}
                        className={`flex items-center gap-2 px-6 py-2.5 rounded-xl transition-all ${
                            activeTab === 'surahs' 
                            ? 'bg-emerald-600 text-white shadow-md' 
                            : 'text-gray-600 hover:bg-gray-50'
                        }`}
                    >
                        <List className="h-4 w-4" />
                        <span className="font-bold">الفهرس</span>
                    </button>
                    <button 
                        onClick={() => setActiveTab('juz')}
                        className={`flex items-center gap-2 px-6 py-2.5 rounded-xl transition-all ${
                            activeTab === 'juz' 
                            ? 'bg-emerald-600 text-white shadow-md' 
                            : 'text-gray-600 hover:bg-gray-50'
                        }`}
                    >
                        <Layers className="h-4 w-4" />
                        <span className="font-bold">الأجزاء</span>
                    </button>
                    <button 
                        onClick={() => setActiveTab('pages')}
                        className={`flex items-center gap-2 px-6 py-2.5 rounded-xl transition-all ${
                            activeTab === 'pages' 
                            ? 'bg-emerald-600 text-white shadow-md' 
                            : 'text-gray-600 hover:bg-gray-50'
                        }`}
                    >
                        <Book className="h-4 w-4" />
                        <span className="font-bold">الصفحات</span>
                    </button>
                </div>
            </div>

            {/* Loading State */}
            {isLoading ? (
              <div className="flex justify-center py-20">
                <Loader2 className="h-10 w-10 animate-spin text-emerald-600" />
              </div>
            ) : (
              <>
                {/* Surah List Tab */}
                {activeTab === 'surahs' && (
                    <div className="animate-fadeIn">
                        <div className="max-w-xl mx-auto relative mb-8">
                            <input
                                type="text"
                                placeholder="ابحث عن سورة..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-4 pr-12 py-3 rounded-full border border-gray-200 shadow-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 transition-all outline-none"
                            />
                            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
                                <Search className="h-5 w-5" />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {filteredSurahs.map((surah) => (
                            <SurahCard key={surah.number} surah={surah} onClick={handleSurahClick} />
                            ))}
                            {filteredSurahs.length === 0 && (
                            <div className="col-span-full text-center py-10 text-gray-500">
                                لا توجد نتائج مطابقة لبحثك.
                            </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Juz Tab */}
                {activeTab === 'juz' && (
                    <div className="animate-fadeIn grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                        {Array.from({ length: 30 }, (_, i) => i + 1).map((num) => (
                            <div 
                                key={num}
                                onClick={() => handleJuzClick(num)}
                                className="bg-white p-6 rounded-xl border border-emerald-50 shadow-sm hover:shadow-md hover:border-emerald-200 cursor-pointer text-center group transition-all"
                            >
                                <div className="w-12 h-12 mx-auto bg-emerald-50 text-emerald-700 rounded-full flex items-center justify-center font-bold font-quran text-xl mb-2 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                                    {num}
                                </div>
                                <h3 className="font-bold text-gray-800">الجزء {num}</h3>
                            </div>
                        ))}
                    </div>
                )}

                {/* Pages Tab */}
                {activeTab === 'pages' && (
                    <div className="animate-fadeIn flex flex-col items-center justify-center py-10">
                        <div className="bg-white p-8 rounded-2xl shadow-sm border border-emerald-100 max-w-md w-full text-center">
                            <Book className="h-12 w-12 mx-auto text-emerald-600 mb-4" />
                            <h3 className="text-xl font-bold text-gray-800 mb-2">الانتقال إلى صفحة</h3>
                            <p className="text-gray-500 mb-6">أدخل رقم الصفحة من 1 إلى 604</p>
                            
                            <form onSubmit={handlePageSubmit} className="flex gap-2">
                                <input 
                                    type="number" 
                                    min="1" 
                                    max="604"
                                    value={pageInput}
                                    onChange={(e) => setPageInput(e.target.value)}
                                    placeholder="رقم الصفحة"
                                    className="flex-1 px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all text-center text-lg font-bold"
                                />
                                <button 
                                    type="submit"
                                    disabled={pageLoading || !pageInput}
                                    className="bg-emerald-600 text-white px-6 py-3 rounded-xl hover:bg-emerald-700 transition-colors disabled:opacity-50 font-bold flex items-center gap-2"
                                >
                                    {pageLoading ? <Loader2 className="animate-spin h-5 w-5" /> : 'انتقال'}
                                </button>
                            </form>
                        </div>
                    </div>
                )}
              </>
            )}
          </div>
        )}

        {/* Details View: Reader */}
        {view === 'details' && selectedSurah && (
          <Reader 
            surah={selectedSurah} 
            initialAyah={initialAyah}
            onBack={() => setView('home')} 
          />
        )}

        {/* AI Assistant View */}
        {view === 'assistant' && (
          <div className="animate-fadeIn">
             <AIAssistant />
          </div>
        )}
      </main>
    </div>
  );
};

export default App;