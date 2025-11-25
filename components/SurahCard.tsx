import React from 'react';
import { Surah } from '../types';
import { Star } from 'lucide-react';

interface SurahCardProps {
  surah: Surah;
  onClick: (surah: Surah) => void;
}

export const SurahCard: React.FC<SurahCardProps> = ({ surah, onClick }) => {
  return (
    <div 
      onClick={() => onClick(surah)}
      className="bg-white rounded-xl p-5 border border-emerald-50 shadow-sm hover:shadow-md hover:border-emerald-200 transition-all cursor-pointer group"
    >
      <div className="flex justify-between items-start mb-2">
        <div className="flex items-center justify-center w-10 h-10 bg-emerald-50 text-emerald-600 rounded-full font-bold font-quran text-lg group-hover:bg-emerald-600 group-hover:text-white transition-colors">
          {surah.number}
        </div>
        <div className="text-xs font-medium px-2 py-1 bg-gray-50 text-gray-500 rounded-md group-hover:bg-emerald-50 group-hover:text-emerald-600 transition-colors">
          {surah.revelationType === 'Meccan' ? 'مكية' : 'مدنية'}
        </div>
      </div>
      
      <div className="flex justify-between items-end mt-4">
        <div>
          <h3 className="text-xl font-bold text-gray-800 font-quran mb-1 group-hover:text-emerald-700">{surah.name}</h3>
          <p className="text-sm text-gray-500">{surah.englishName}</p>
        </div>
        <div className="text-right">
          <span className="text-xs text-gray-400 block">آياتها</span>
          <span className="text-sm font-semibold text-gray-700">{surah.numberOfAyahs}</span>
        </div>
      </div>
    </div>
  );
};