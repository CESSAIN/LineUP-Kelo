import React, { useState } from 'react';
import { Concert, ConcertPhoto } from '../types';
import { findConcertImages } from '../services/geminiService';
import { Wand2, Image as ImageIcon, Loader2, Search, Upload, X, Trash2, Type } from 'lucide-react';

interface Props {
  concerts: Concert[];
  onUpdateConcert: (id: string, photos: ConcertPhoto[]) => void;
}

const PhotoManager: React.FC<Props> = ({ concerts, onUpdateConcert }) => {
  const [selectedConcertId, setSelectedConcertId] = useState<string>(concerts[0]?.id || '');
  const [isLoading, setIsLoading] = useState(false);
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);

  const selectedConcert = concerts.find(c => c.id === selectedConcertId);

  const handleAiSearch = async () => {
    if (!selectedConcert) return;
    
    setIsLoading(true);
    try {
      const images = await findConcertImages(
        selectedConcert.artist, 
        selectedConcert.tourName || '', 
        selectedConcert.city,
        new Date(selectedConcert.date).getFullYear().toString()
      );
      
      // Create new photo objects
      const existingUrls = new Set(selectedConcert.photos.map(p => p.url));
      const newPhotos: ConcertPhoto[] = images
        .filter(url => !existingUrls.has(url))
        .map(url => ({ url, source: 'ai' }));
      
      if (newPhotos.length === 0) {
          alert("No new images found by AI.");
      } else {
          const updatedPhotos = [...selectedConcert.photos, ...newPhotos];
          onUpdateConcert(selectedConcert.id, updatedPhotos);
      }
    } catch (error) {
      console.error(error);
      alert("Could not find images. Please check API key or try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && selectedConcert) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        const newPhoto: ConcertPhoto = { url: base64, source: 'upload' };
        const updatedPhotos = [...selectedConcert.photos, newPhoto];
        onUpdateConcert(selectedConcert.id, updatedPhotos);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpdateCaption = (index: number, caption: string) => {
    if (!selectedConcert) return;
    const updatedPhotos = [...selectedConcert.photos];
    updatedPhotos[index] = { ...updatedPhotos[index], caption };
    onUpdateConcert(selectedConcert.id, updatedPhotos);
  };

  const handleDeletePhoto = (index: number) => {
    if (!selectedConcert) return;
    if (!confirm("Delete this photo?")) return;
    const updatedPhotos = selectedConcert.photos.filter((_, i) => i !== index);
    onUpdateConcert(selectedConcert.id, updatedPhotos);
    setViewerIndex(null);
  };

  if (!selectedConcert) return <div className="p-10 text-center text-zinc-500">No concerts to manage photos for.</div>;

  return (
    <div className="pb-24 pt-6 px-4 animate-fade-in h-full flex flex-col">
      <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
        <ImageIcon className="text-fuchsia-500" />
        Show Gallery
      </h2>
      
      {/* Concert Selector */}
      <div className="mb-6 overflow-x-auto pb-2 scrollbar-hide">
         <div className="flex gap-3">
             {concerts.map(c => (
                 <button 
                    key={c.id}
                    onClick={() => setSelectedConcertId(c.id)}
                    className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-all flex flex-col items-center ${
                        selectedConcertId === c.id 
                        ? 'bg-zinc-100 text-zinc-900 shadow-lg scale-105' 
                        : 'bg-zinc-800 text-zinc-400 border border-zinc-700'
                    }`}
                 >
                    <span className="font-bold uppercase">{c.artist}</span>
                    <span className="text-[10px] opacity-70">{new Date(c.date).getFullYear()}</span>
                 </button>
             ))}
         </div>
      </div>

      {/* Selected Concert Header */}
      <div className="flex flex-col gap-1 mb-6">
        <h3 className="text-3xl font-rock font-bold text-white uppercase">{selectedConcert.artist}</h3>
        <p className="text-zinc-500 font-tech text-xs uppercase tracking-wider">
            {selectedConcert.venue} • {selectedConcert.city}
        </p>
      </div>

      {/* Actions Toolbar */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        {/* Upload Button */}
        <label className="cursor-pointer bg-zinc-900 border border-zinc-800 hover:border-zinc-600 rounded-xl p-4 flex flex-col items-center justify-center gap-2 group transition-all">
            <div className="p-3 rounded-full bg-zinc-800 group-hover:bg-zinc-700 text-zinc-300">
                <Upload size={24} />
            </div>
            <span className="text-xs font-bold uppercase text-zinc-400 group-hover:text-white">Upload Photo</span>
            <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
        </label>

        {/* AI Search Button */}
        <button 
            onClick={handleAiSearch}
            disabled={isLoading}
            className="bg-zinc-900 border border-zinc-800 hover:border-fuchsia-500/50 rounded-xl p-4 flex flex-col items-center justify-center gap-2 group transition-all relative overflow-hidden"
        >
            <div className="absolute inset-0 bg-gradient-to-br from-fuchsia-900/20 to-purple-900/20 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="p-3 rounded-full bg-zinc-800 group-hover:bg-fuchsia-600 text-fuchsia-400 group-hover:text-white transition-colors relative z-10">
                {isLoading ? <Loader2 size={24} className="animate-spin" /> : <Wand2 size={24} />}
            </div>
            <span className="text-xs font-bold uppercase text-zinc-400 group-hover:text-white relative z-10">
                {isLoading ? 'Searching...' : 'AI Discovery'}
            </span>
        </button>
      </div>

      {/* Gallery Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {selectedConcert.photos.length === 0 ? (
            <div className="col-span-full text-center py-16 text-zinc-600 bg-zinc-900/30 rounded-xl border-2 border-dashed border-zinc-800">
                <Search size={48} className="mx-auto mb-4 opacity-20" />
                <p className="font-tech uppercase text-xs tracking-widest">No Visuals Archived</p>
            </div>
        ) : (
            selectedConcert.photos.map((p, idx) => (
                <div 
                    key={idx} 
                    onClick={() => setViewerIndex(idx)}
                    className="aspect-square relative group overflow-hidden rounded-lg cursor-pointer bg-zinc-900 border border-zinc-800"
                >
                    <img src={p.url} alt="Concert" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-80 group-hover:opacity-100" />
                    {p.caption && (
                        <div className="absolute bottom-0 left-0 w-full p-2 bg-black/70 backdrop-blur-sm">
                            <p className="text-[10px] text-white font-tech truncate">{p.caption}</p>
                        </div>
                    )}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
                </div>
            ))
        )}
      </div>

      {/* Lightbox */}
      {viewerIndex !== null && selectedConcert && (
        <div 
            className="fixed inset-0 z-[60] bg-black/95 flex items-center justify-center p-4 backdrop-blur-sm"
            onClick={() => setViewerIndex(null)}
        >
            <div 
                className="relative w-full max-w-2xl flex flex-col gap-4"
                onClick={e => e.stopPropagation()}
            >
                <div className="relative aspect-auto max-h-[70vh] flex justify-center bg-zinc-900 rounded-lg overflow-hidden border border-zinc-800">
                    <img 
                        src={selectedConcert.photos[viewerIndex].url} 
                        alt="Full size" 
                        className="object-contain max-h-[70vh] w-auto" 
                    />
                </div>
                
                {/* Caption Editor */}
                <div className="flex gap-2 w-full">
                    <div className="flex-1 relative">
                        <input 
                            type="text" 
                            value={selectedConcert.photos[viewerIndex].caption || ''}
                            onChange={(e) => handleUpdateCaption(viewerIndex, e.target.value)}
                            placeholder="Write a caption..."
                            className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-3 pl-10 text-white text-sm focus:outline-none focus:border-fuchsia-500 focus:ring-1 focus:ring-fuchsia-500 transition-all font-tech"
                            autoFocus
                        />
                        <Type size={16} className="absolute left-3 top-3.5 text-zinc-500" />
                    </div>
                    <button 
                        onClick={() => handleDeletePhoto(viewerIndex)}
                        className="p-3 bg-zinc-900 border border-zinc-700 rounded-lg text-zinc-400 hover:text-red-500 hover:border-red-500/50 hover:bg-red-950/20 transition-colors"
                        title="Delete Photo"
                    >
                        <Trash2 size={20} />
                    </button>
                </div>
                
                <button 
                    className="absolute -top-10 right-0 p-2 text-zinc-400 hover:text-white bg-black/50 rounded-full hover:bg-zinc-800 transition-colors"
                    onClick={() => setViewerIndex(null)}
                >
                    <X size={24} />
                </button>
            </div>
        </div>
      )}
    </div>
  );
};

export default PhotoManager;