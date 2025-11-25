import React, { useEffect, useState, useRef } from 'react';
import { Surah, SurahDetails, Bookmark } from '../types';
import { fetchSurahDetails } from '../services/quranService';
import { getTafseerForAyah, getSurahOverview } from '../services/geminiService';
import { ArrowLeft, BookOpen, Sparkles, X, Loader2, Info, Share2, Copy, Bookmark as BookmarkIcon, Check } from 'lucide-react';

interface ReaderProps {
  surah: Surah;
  initialAyah?: number;
  onBack: () => void;
}

// Helper to convert English numbers to Arabic numerals
const toArabicNumerals = (num: number) => {
  return num.toString().replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[parseInt(d)]);
};

export const Reader: React.FC<ReaderProps> = ({ surah, initialAyah, onBack }) => {
  const [details, setDetails] = useState<SurahDetails | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Interaction State
  const [selectedAyah, setSelectedAyah] = useState<{number: number, text: string} | null>(null);
  const [tafseerContent, setTafseerContent] = useState<string>('');
  const [loadingTafseer, setLoadingTafseer] = useState(false);
  
  // Bookmark State
  const [isBookmarked, setIsBookmarked] = useState(false);
  
  // Surah Overview State
  const [overview, setOverview] = useState<string>('');
  const [showOverview, setShowOverview] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      const data = await fetchSurahDetails(surah.number);
      setDetails(data);
      setLoading(false);
      
      // Load overview in background
      const ov = await getSurahOverview(surah.name);
      setOverview(ov);
    };
    loadData();
  }, [surah.number, surah.name]);

  // Scroll to specific Ayah if provided
  useEffect(() => {
    if (!loading && details && initialAyah) {
        setTimeout(() => {
            const element = document.getElementById(`ayah-${initialAyah}`);
            if (element) {
                element.scrollIntoView({ behavior: 'smooth', block: 'center' });
                // Highlight momentarily
                element.classList.add('bg-emerald-200');
                setTimeout(() => element.classList.remove('bg-emerald-200'), 2000);
            }
        }, 500);
    }
  }, [loading, details, initialAyah]);

  useEffect(() => {
    if (selectedAyah) {
        loadTafseer(selectedAyah.number, selectedAyah.text);
        checkIfBookmarked(selectedAyah.number);
    }
  }, [selectedAyah]);

  const checkIfBookmarked = (ayahNum: number) => {
      const saved = localStorage.getItem('quran_bookmark');
      if (saved) {
          const b = JSON.parse(saved) as Bookmark;
          setIsBookmarked(b.surahNumber === surah.number && b.ayahNumber === ayahNum);
      } else {
          setIsBookmarked(false);
      }
  };

  const loadTafseer = async (number: number, text: string) => {
    setLoadingTafseer(true);
    setTafseerContent('');
    const result = await getTafseerForAyah(surah.name, number, text);
    setTafseerContent(result);
    setLoadingTafseer(false);
  };

  const handleAyahClick = (ayahNumber: number, ayahText: string) => {
    setSelectedAyah({ number: ayahNumber, text: ayahText });
  };

  const handleSaveBookmark = () => {
      if (!selectedAyah) return;
      
      const bookmark: Bookmark = {
          surahNumber: surah.number,
          surahName: surah.name,
          ayahNumber: selectedAyah.number,
          timestamp: Date.now()
      };
      
      localStorage.setItem('quran_bookmark', JSON.stringify(bookmark));
      setIsBookmarked(true);
  };

  const closeBottomSheet = () => {
    setSelectedAyah(null);
    setTafseerContent('');
    setIsBookmarked(false);
  };

  const formatTafseerText = (text: string) => {
    const parts = text.split(/\*\*(.*?)\*\*/g);
    return parts.map((part, index) => {
      if (index % 2 === 1) { 
        return <span key={index} className="block font-bold text-emerald-800 mt-4 mb-2 text-lg">{part}</span>;
      }
      return <span key={index}>{part}</span>;
    });
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[80vh] text-emerald-600 bg-[#fffbf2]">
        <Loader2 className="h-12 w-12 animate-spin mb-4" />
        <p className="text-lg font-quran">جاري فتح المصحف...</p>
      </div>
    );
  }

  if (!details) return null;

  return (
    <div className="min-h-screen bg-[#fffbf2] relative font-sans">
      {/* Header */}
      <div className="sticky top-0 z-30 bg-[#fffbf2]/95 backdrop-blur shadow-sm border-b border-[#e8dfc8] h-16 flex items-center justify-between px-4">
        <button 
          onClick={onBack}
          className="p-2 rounded-full hover:bg-black/5 text-gray-700 transition-colors"
        >
          <ArrowLeft className="h-6 w-6" />
        </button>
        
        <div className="flex flex-col items-center">
          <span className="font-quran text-xl font-bold text-gray-900">{details.name}</span>
          <span className="text-[10px] text-gray-500 font-sans tracking-wide">
             {details.revelationType === 'Meccan' ? 'مكية' : 'مدنية'} • {details.numberOfAyahs} آية
          </span>
        </div>

        <button 
            onClick={() => setShowOverview(true)}
            className="p-2 rounded-full hover:bg-black/5 text-emerald-700 transition-colors"
        >
            <Info className="h-6 w-6" />
        </button>
      </div>

      {/* Overview Modal */}
      {showOverview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn" onClick={() => setShowOverview(false)}>
            <div className="bg-white rounded-2xl p-6 max-w-lg w-full shadow-2xl relative" onClick={e => e.stopPropagation()}>
                <button onClick={() => setShowOverview(false)} className="absolute top-4 left-4 p-1 hover:bg-gray-100 rounded-full">
                    <X className="h-5 w-5 text-gray-500" />
                </button>
                <h3 className="text-xl font-bold text-emerald-800 mb-4 font-quran border-b pb-2">عن {details.name}</h3>
                <div className="text-gray-700 leading-relaxed max-h-[60vh] overflow-y-auto">
                    {overview || <div className="flex items-center gap-2 text-gray-400"><Loader2 className="animate-spin h-4 w-4"/> جاري التحميل...</div>}
                </div>
            </div>
        </div>
      )}

      {/* Main Quran Text Area */}
      <div className="max-w-3xl mx-auto px-4 py-8 sm:px-8 md:py-12 cursor-text">
        {/* Bismillah */}
        {surah.number !== 1 && surah.number !== 9 && (
          <div className="text-center mb-10 select-none">
            <span className="font-quran text-2xl sm:text-3xl text-gray-800">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</span>
          </div>
        )}

        {/* The Text Block */}
        <div 
            className="text-justify font-quran text-2xl sm:text-[28px] leading-[2.2] sm:leading-[2.4] text-gray-900" 
            dir="rtl"
        >
            {details.ayahs.map((ayah) => {
                const isSelected = selectedAyah?.number === ayah.numberInSurah;
                const isTarget = initialAyah === ayah.numberInSurah;
                return (
                    <span 
                        key={ayah.number}
                        id={`ayah-${ayah.numberInSurah}`}
                        onClick={() => handleAyahClick(ayah.numberInSurah, ayah.text)}
                        className={`
                            relative inline hover:bg-emerald-100/50 rounded transition-colors cursor-pointer duration-200 py-1
                            ${isSelected ? 'bg-emerald-200/70 box-decoration-clone text-emerald-950' : ''}
                            ${isTarget && !isSelected ? 'bg-yellow-100/70' : ''}
                        `}
                    >
                        {ayah.text}
                        <span className="inline-flex items-center justify-center h-8 mx-1 text-emerald-700 font-quran select-none text-xl sm:text-2xl" style={{fontFamily: 'Amiri'}}>
                             ﴿{toArabicNumerals(ayah.numberInSurah)}﴾ 
                        </span>
                    </span>
                );
            })}
        </div>
      </div>

      {/* Bottom Sheet for Tafseer */}
      {selectedAyah && (
        <div className="fixed inset-0 z-40 flex items-end justify-center pointer-events-none">
            {/* Backdrop */}
            <div 
                className="absolute inset-0 bg-black/20 backdrop-blur-[1px] pointer-events-auto transition-opacity"
                onClick={closeBottomSheet}
            ></div>
            
            {/* Sheet Content */}
            <div className="bg-white w-full max-w-3xl rounded-t-3xl shadow-[0_-5px_30px_rgba(0,0,0,0.1)] transform transition-transform duration-300 pointer-events-auto max-h-[85vh] flex flex-col">
                {/* Drag Handle */}
                <div className="w-full flex justify-center pt-3 pb-1" onClick={closeBottomSheet}>
                    <div className="w-12 h-1.5 bg-gray-200 rounded-full"></div>
                </div>

                {/* Sheet Header */}
                <div className="px-6 py-3 border-b border-gray-100 flex justify-between items-center bg-white sticky top-0 rounded-t-3xl z-10">
                    <div>
                        <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md">آية {toArabicNumerals(selectedAyah.number)}</span>
                    </div>
                    <div className="flex gap-2">
                        {/* Bookmark Button */}
                        <button 
                            onClick={handleSaveBookmark}
                            className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                                isBookmarked 
                                ? 'bg-emerald-600 text-white' 
                                : 'bg-gray-100 text-gray-600 hover:bg-emerald-50 hover:text-emerald-600'
                            }`}
                        >
                            {isBookmarked ? (
                                <>
                                   <Check className="h-4 w-4" />
                                   <span>محفوظة</span>
                                </>
                            ) : (
                                <>
                                    <BookmarkIcon className="h-4 w-4" />
                                    <span>حفظ العلامة</span>
                                </>
                            )}
                        </button>

                        <button onClick={closeBottomSheet} className="p-2 hover:bg-gray-100 rounded-full text-gray-500">
                            <X className="h-5 w-5" />
                        </button>
                    </div>
                </div>

                {/* Sheet Body (Scrollable) */}
                <div className="overflow-y-auto p-6 pb-10">
                    <p className="font-quran text-xl text-gray-800 leading-loose mb-6 text-center border-b border-gray-50 pb-6 bg-gray-50/50 p-4 rounded-xl">
                        {selectedAyah.text}
                    </p>

                    <div className="space-y-4">
                        <div className="flex items-center gap-2 text-emerald-700 font-bold mb-2">
                            <Sparkles className="h-5 w-5" />
                            <span>التفسير والتدبر</span>
                        </div>
                        
                        {loadingTafseer ? (
                            <div className="space-y-3 animate-pulse">
                                <div className="h-4 bg-gray-100 rounded w-3/4"></div>
                                <div className="h-4 bg-gray-100 rounded w-full"></div>
                                <div className="h-4 bg-gray-100 rounded w-5/6"></div>
                            </div>
                        ) : (
                            <div className="text-gray-700 leading-relaxed text-base">
                                {formatTafseerText(tafseerContent)}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};