import React, { useState, useEffect } from 'react';
import { Concert, UserProfile, AppView, ConcertPhoto } from './types';
import { MOCK_CONCERTS, INITIAL_USER } from './lib/mockData';
import StatsPassport from './components/StatsPassport';
import ConcertList from './components/ConcertList';
import AddConcertForm from './components/AddConcertForm';
import PhotoManager from './components/PhotoManager';
import SettingsView from './components/SettingsView';
import ConcertDetailView from './components/ConcertDetailView';
import { LayoutDashboard, ListMusic, Plus, Image as ImageIcon, UserCircle } from 'lucide-react';

const STORAGE_KEY = 'concert_lineup_data_v1';

const App: React.FC = () => {
  const [user, setUser] = useState<UserProfile>(() => {
    try {
      const savedData = localStorage.getItem(STORAGE_KEY);
      if (savedData) {
        return JSON.parse(savedData);
      }
    } catch (error) {
      console.error("Failed to load data from storage", error);
    }
    return INITIAL_USER;
  });

  const [currentView, setCurrentView] = useState<AppView>(AppView.PASSPORT);
  const [selectedConcertId, setSelectedConcertId] = useState<string | null>(null);
  const [apiKeyMissing, setApiKeyMissing] = useState(false);

  useEffect(() => {
    if (!process.env.API_KEY) {
        console.warn("Google Gemini API Key is missing.");
        setApiKeyMissing(true);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    } catch (error) {
      console.error("Failed to save data to storage", error);
    }
  }, [user]);

  const handleAddConcert = (newConcertData: Omit<Concert, 'id' | 'photos'>) => {
    const newConcert: Concert = {
      ...newConcertData,
      id: Date.now().toString(),
      photos: []
    };
    
    setUser(prev => ({
      ...prev,
      concerts: [newConcert, ...prev.concerts]
    }));
    setCurrentView(AppView.LOG);
  };

  const handleUpdateConcertPhotos = (id: string, photos: ConcertPhoto[]) => {
     setUser(prev => ({
        ...prev,
        concerts: prev.concerts.map(c => {
            if (c.id === id) {
                return { ...c, photos };
            }
            return c;
        })
     }));
  };

  const handleUpdateConcertDetails = (id: string, updates: Partial<Concert>) => {
    setUser(prev => ({
        ...prev,
        concerts: prev.concerts.map(c => {
            if (c.id === id) {
                return { ...c, ...updates };
            }
            return c;
        })
    }));
  };

  const handleDeleteConcert = (id: string) => {
    setUser(prev => ({
        ...prev,
        concerts: prev.concerts.filter(c => c.id !== id)
    }));
    if (currentView === AppView.DETAIL) {
        setCurrentView(AppView.LOG);
    }
  };

  const handleImportConcerts = (importedConcerts: Concert[]) => {
    setUser(prev => ({
        ...prev,
        concerts: [...prev.concerts, ...importedConcerts]
    }));
  };

  const handleClearData = () => {
    setUser(prev => ({
        ...prev,
        concerts: []
    }));
  };
  
  const handleUpdateProfile = (updates: Partial<UserProfile>) => {
      setUser(prev => ({
          ...prev,
          ...updates
      }));
  };

  const handleConcertSelect = (id: string) => {
      setSelectedConcertId(id);
      setCurrentView(AppView.DETAIL);
  };

  const renderView = () => {
    switch (currentView) {
      case AppView.PASSPORT:
        return <StatsPassport concerts={user.concerts} />;
      case AppView.LOG:
        return <ConcertList concerts={user.concerts} onDelete={handleDeleteConcert} onSelect={handleConcertSelect} />;
      case AppView.ADD:
        return <AddConcertForm onSave={handleAddConcert} onCancel={() => setCurrentView(AppView.LOG)} />;
      case AppView.PHOTOS:
        return <PhotoManager concerts={user.concerts} onUpdateConcert={handleUpdateConcertPhotos} />;
      case AppView.SETTINGS:
        return (
            <SettingsView 
                user={user}
                onUpdateProfile={handleUpdateProfile}
                onImport={handleImportConcerts} 
                onClear={handleClearData} 
            />
        );
      case AppView.DETAIL:
        const selectedConcert = user.concerts.find(c => c.id === selectedConcertId);
        if (!selectedConcert) return <ConcertList concerts={user.concerts} onDelete={handleDeleteConcert} onSelect={handleConcertSelect} />;
        return (
            <ConcertDetailView 
                concert={selectedConcert} 
                onBack={() => setCurrentView(AppView.LOG)} 
                onUpdate={handleUpdateConcertDetails}
            />
        );
      default:
        return <StatsPassport concerts={user.concerts} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#000000] text-zinc-300 font-tech selection:bg-fuchsia-500 selection:text-white overflow-x-hidden">
      
      {/* Navbar */}
      <div className="fixed top-0 w-full z-40 bg-black/80 backdrop-blur-md border-b border-zinc-800">
         <div className="flex justify-between items-center px-4 py-3 max-w-md mx-auto md:max-w-full">
             <div className="font-rock font-bold text-xl tracking-wide text-white uppercase">
                 <span className="text-fuchsia-500">Line</span>Up
             </div>
             <div 
                onClick={() => setCurrentView(AppView.SETTINGS)}
                className="flex items-center gap-2 bg-zinc-900 rounded-sm px-2 py-1 border border-zinc-800 cursor-pointer hover:border-zinc-600 transition-colors"
             >
                 <img src={user.avatar} alt="User" className="w-6 h-6 rounded-sm grayscale" />
                 <span className="text-[10px] font-bold uppercase tracking-wider">{user.name}</span>
             </div>
         </div>
      </div>

      {/* Main */}
      <main className="max-w-md mx-auto md:max-w-2xl min-h-screen pt-16 pb-safe">
        {renderView()}
      </main>

      {/* Bottom Nav */}
      {currentView !== AppView.DETAIL && (
        <div className="fixed bottom-0 left-0 w-full bg-black/90 backdrop-blur-xl border-t border-zinc-800 pb-safe z-50">
            <div className="flex justify-around items-center max-w-md mx-auto md:max-w-2xl py-4 px-2">
                <NavButton 
                    active={currentView === AppView.PASSPORT} 
                    onClick={() => setCurrentView(AppView.PASSPORT)} 
                    icon={<LayoutDashboard size={20} />} 
                    label="Stats" 
                />
                <NavButton 
                    active={currentView === AppView.LOG} 
                    onClick={() => setCurrentView(AppView.LOG)} 
                    icon={<ListMusic size={20} />} 
                    label="Gigs" 
                />
                
                {/* Add Button (Glowing Core) */}
                <div className="relative -top-8">
                    <button 
                        onClick={() => setCurrentView(AppView.ADD)}
                        className="group relative w-16 h-16 rounded-full bg-black border-4 border-black flex items-center justify-center"
                    >
                        <div className="absolute inset-0 bg-gradient-to-tr from-fuchsia-600 to-purple-600 rounded-full blur opacity-75 group-hover:opacity-100 transition-opacity duration-500"></div>
                        <div className="relative z-10 bg-zinc-900 w-12 h-12 rounded-full flex items-center justify-center border border-white/10 group-hover:scale-110 transition-transform">
                            <Plus size={24} className="text-white" />
                        </div>
                    </button>
                </div>

                <NavButton 
                    active={currentView === AppView.PHOTOS} 
                    onClick={() => setCurrentView(AppView.PHOTOS)} 
                    icon={<ImageIcon size={20} />} 
                    label="Pics" 
                />
                <NavButton 
                    active={currentView === AppView.SETTINGS} 
                    onClick={() => setCurrentView(AppView.SETTINGS)} 
                    icon={<UserCircle size={20} />} 
                    label="Profile" 
                />
            </div>
        </div>
      )}

      {apiKeyMissing && (
        <div className="fixed top-16 left-4 right-4 bg-red-500/10 text-red-500 p-2 rounded border border-red-500 text-[10px] font-mono text-center z-50 uppercase tracking-widest">
            API Key Missing - AI Disabled
        </div>
      )}
    </div>
  );
};

const NavButton: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; label: string }> = ({ active, onClick, icon, label }) => (
    <button 
        onClick={onClick}
        className={`flex flex-col items-center gap-1 transition-all ${active ? 'text-white scale-105' : 'text-zinc-600 hover:text-zinc-400'}`}
    >
        {icon}
        <span className="text-[10px] font-bold uppercase tracking-widest">{label}</span>
    </button>
);

export default App;