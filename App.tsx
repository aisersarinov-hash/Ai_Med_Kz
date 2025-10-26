
import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { Disclaimer } from './components/Disclaimer';
import { SearchIcon } from './components/SearchIcon';
import { LoadingSpinner } from './components/LoadingSpinner';
import { getMedicalInfo } from './services/geminiService';

const App: React.FC = () => {
  const [query, setQuery] = useState<string>('');
  const [result, setResult] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const handleSearch = useCallback(async () => {
    if (!query.trim()) {
      setError('Пожалуйста, введите запрос.');
      return;
    }
    setIsLoading(true);
    setError('');
    setResult('');
    try {
      const response = await getMedicalInfo(query);
      setResult(response);
    } catch (err) {
      setError('Не удалось получить ответ. Пожалуйста, попробуйте еще раз.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [query]);

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const formatResult = (text: string) => {
    // Basic formatting to respect newlines and make it more readable
    return text.split('***').map((part, index) => {
      if (index === 1) {
        // Disclaimer part
        const [title, ...content] = part.trim().split('\n');
        return (
          <div key={index} className="mt-6 pt-4 border-t border-blue-300/30">
            <p className="font-bold text-amber-400">{title}</p>
            <p className="text-sm text-slate-300">{content.join('\n')}</p>
          </div>
        );
      }
      return <p key={index}>{part.trim().replace(/\n/g, '\n\n')}</p>;
    });
  };


  return (
    <div className="flex flex-col min-h-screen bg-slate-900 text-slate-100 font-sans">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8 flex flex-col items-center">
        <div className="w-full max-w-3xl">
          <div className="relative mb-6">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Введите медицинский термин или симптом..."
              className="w-full pl-4 pr-28 py-4 text-lg bg-slate-800 border-2 border-slate-700 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 text-white placeholder-slate-400"
              disabled={isLoading}
            />
            <button
              onClick={handleSearch}
              disabled={isLoading}
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-600 text-white font-bold py-3 px-6 rounded-full flex items-center transition-colors duration-300"
            >
              <SearchIcon />
              <span className="hidden sm:inline ml-2">Найти</span>
            </button>
          </div>

          <Disclaimer />

          {error && <div className="mt-6 p-4 bg-red-900/50 border border-red-700 text-red-300 rounded-lg text-center">{error}</div>}
          
          <div className="mt-8">
            {isLoading && <LoadingSpinner />}
            {result && !isLoading && (
              <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6 shadow-lg animate-fade-in whitespace-pre-line">
                <div className="prose prose-invert max-w-none prose-p:text-slate-200 prose-headings:text-blue-400">
                  {formatResult(result)}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default App;
