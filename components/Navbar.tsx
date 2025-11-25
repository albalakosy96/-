import React from 'react';
import { BookOpen, Sparkles, Home } from 'lucide-react';

interface NavbarProps {
  currentView: 'home' | 'details' | 'assistant';
  onNavigate: (view: 'home' | 'assistant') => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentView, onNavigate }) => {
  return (
    <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-emerald-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div 
            className="flex items-center cursor-pointer gap-2" 
            onClick={() => onNavigate('home')}
          >
            <div className="bg-emerald-600 p-2 rounded-lg">
              <BookOpen className="h-6 w-6 text-white" />
            </div>
            <span className="text-xl font-bold text-emerald-900 hidden sm:block font-quran">نور القرآن</span>
          </div>

          <div className="flex space-x-4 space-x-reverse">
            <button
              onClick={() => onNavigate('home')}
              className={`flex items-center gap-2 px-4 py-2 rounded-full transition-colors ${
                currentView === 'home' || currentView === 'details'
                  ? 'bg-emerald-50 text-emerald-700 font-medium'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Home className="h-5 w-5" />
              <span className="hidden sm:inline">المصحف</span>
            </button>
            
            <button
              onClick={() => onNavigate('assistant')}
              className={`flex items-center gap-2 px-4 py-2 rounded-full transition-colors ${
                currentView === 'assistant'
                  ? 'bg-emerald-50 text-emerald-700 font-medium'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Sparkles className="h-5 w-5" />
              <span className="hidden sm:inline">مساعد الذكاء الاصطناعي</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};