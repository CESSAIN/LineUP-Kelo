import React, { useState } from 'react';
import { Concert, DetailedRating } from '../types';
import MicrophoneRating from './MicrophoneRating';
import { getVenueLocation } from '../services/geminiService';
import { Calendar, MapPin, Music, Users, Save, CheckCircle2, Globe, Flag, Sparkles, Loader2, ListMusic, Mic2, Speaker, Zap, Layout, Ticket, Armchair, UserPlus, DollarSign } from 'lucide-react';

interface Props {
  onSave: (concert: Omit<Concert, 'id' | 'photos'>) => void;
  onCancel: () => void;
}

const AddConcertForm: React.FC<Props> = ({ onSave, onCancel }) => {
  const [artist, setArtist] = useState('');
  const [tourName, setTourName] = useState('');
  const [venue, setVenue] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [companionsStr, setCompanionsStr] = useState('');
  const [openingActsStr, setOpeningActsStr] = useState('');
  const [ticketPrice, setTicketPrice] = useState('');
  const [seatLocation, setSeatLocation] = useState('');
  const [setlistStr, setSetlistStr] = useState('');
  const [rating, setRating] = useState(0);
  const [isLocating, setIsLocating] = useState(false);
  const [detailedRating, setDetailedRating] = useState<DetailedRating>({
    artist: 0,
    sound: 0,
    scenography: 0,
    performance: 0,
    venue: 0
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      artist,
      tourName,
      venue,
      city,
      country,
      date,
      companions: companionsStr.split(',').map(s => s.trim()).filter(Boolean),
      openingActs: openingActsStr.split(',').map(s => s.trim()).filter(Boolean),
      ticketPrice,
      seatLocation,
      setlist: setlistStr.split('\n').map(s => s.trim()).filter(Boolean),
      rating,
      detailedRating,
    });
  };

  const handleAutoLocation = async () => {
    if (!venue) return;
    setIsLocating(true);
    // Clear fields to indicate search is starting
    setCity('');
    setCountry('');

    try {
        const location = await getVenueLocation(venue);
        if (location) {
            setCity(location.city);
            setCountry(location.country);
        } else {
            console.log("Could not find location details for this venue.");
        }
    } catch (error) {
        console.error(error);
    } finally {
        setIsLocating(false);
    }
  };

  const updateDetail = (key: keyof DetailedRating, val: number) => {
    setDetailedRating(prev => ({ ...prev, [key]: val }));
  };

  return (
    <div className="px-4 pt-6 pb-24 animate-fade-in">
      <div className="bg-slate-800/50 backdrop-blur-md rounded-3xl p-6 border border-white/10 shadow-2xl">
        <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
            <CheckCircle2 className="text-green-400" />
            Log a Show
        </h2>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Info */}
          <div className="space-y-4">
            <div className="relative">
              <label className="block text-xs font-bold text-indigo-300 uppercase mb-1">Artist</label>
              <div className="relative">
                  <Music className="absolute left-3 top-3 text-slate-500" size={18} />
                  <input 
                    required
                    type="text" 
                    value={artist} 
                    onChange={e => setArtist(e.target.value)}
                    className="w-full bg-slate-900/50 border border-slate-700 rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
                    placeholder="Who did you see?"
                  />
              </div>
            </div>

            <div>
                <label className="block text-xs font-bold text-indigo-300 uppercase mb-1">Tour</label>
                <div className="relative">
                    <Globe className="absolute left-3 top-3 text-slate-500" size={18} />
                    <input 
                        type="text" 
                        value={tourName} 
                        onChange={e => setTourName(e.target.value)}
                        className="w-full bg-slate-900/50 border border-slate-700 rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:border-indigo-500"
                        placeholder="Tour Name (e.g. The Eras Tour)"
                    />
                </div>
            </div>

            <div>
                <label className="block text-xs font-bold text-indigo-300 uppercase mb-1">Venue</label>
                <div className="relative">
                    <MapPin className="absolute left-3 top-3 text-slate-500" size={18} />
                    <input 
                        required
                        type="text" 
                        value={venue} 
                        onChange={e => setVenue(e.target.value)}
                        className="w-full bg-slate-900/50 border border-slate-700 rounded-xl py-3 pl-10 pr-12 text-white focus:outline-none focus:border-indigo-500"
                        placeholder="Stadium/Club Name"
                    />
                    <button
                        type="button"
                        onClick={handleAutoLocation}
                        disabled={!venue || isLocating}
                        className="absolute right-2 top-2 p-1.5 bg-indigo-600 rounded-lg text-white hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-lg"
                        title="Auto-detect City & Country with AI"
                    >
                        {isLocating ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
                    </button>
                </div>
                <p className="text-[10px] text-slate-500 mt-1 ml-1">Tap the ✨ to auto-fill location using AI</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label className="block text-xs font-bold text-indigo-300 uppercase mb-1">City</label>
                    <div className="relative">
                        <input 
                            type="text" 
                            value={city} 
                            onChange={e => setCity(e.target.value)}
                            disabled={isLocating}
                            className={`w-full bg-slate-900/50 border border-slate-700 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-indigo-500 transition-opacity ${isLocating ? 'opacity-50' : ''}`}
                            placeholder={isLocating ? "Locating..." : "City"}
                        />
                        {isLocating && (
                            <div className="absolute right-3 top-3">
                                <Loader2 size={18} className="animate-spin text-indigo-400" />
                            </div>
                        )}
                    </div>
                </div>
                <div>
                    <label className="block text-xs font-bold text-indigo-300 uppercase mb-1">Country</label>
                    <div className="relative">
                        <Flag className="absolute left-3 top-3 text-slate-500" size={18} />
                        <input 
                            type="text" 
                            value={country} 
                            onChange={e => setCountry(e.target.value)}
                            disabled={isLocating}
                            className={`w-full bg-slate-900/50 border border-slate-700 rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:border-indigo-500 transition-opacity ${isLocating ? 'opacity-50' : ''}`}
                            placeholder={isLocating ? "Locating..." : "Country"}
                        />
                        {isLocating && (
                            <div className="absolute right-3 top-3">
                                <Loader2 size={18} className="animate-spin text-indigo-400" />
                            </div>
                        )}
                    </div>
                </div>
            </div>
            
            <div>
                <label className="block text-xs font-bold text-indigo-300 uppercase mb-1">Date</label>
                <div className="relative">
                    <Calendar className="absolute left-3 top-3 text-slate-500" size={18} />
                    <input 
                        required
                        type="date" 
                        value={date} 
                        onChange={e => setDate(e.target.value)}
                        className="w-full bg-slate-900/50 border border-slate-700 rounded-xl py-3 pl-10 pr-2 text-white focus:outline-none focus:border-indigo-500"
                    />
                </div>
            </div>

            {/* Extras */}
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs font-bold text-indigo-300 uppercase mb-1">Ticket Price</label>
                    <div className="relative">
                        <DollarSign className="absolute left-3 top-3 text-slate-500" size={18} />
                        <input 
                            type="text" 
                            value={ticketPrice} 
                            onChange={e => setTicketPrice(e.target.value)}
                            className="w-full bg-slate-900/50 border border-slate-700 rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:border-indigo-500"
                            placeholder="$120"
                        />
                    </div>
                </div>
                <div>
                    <label className="block text-xs font-bold text-indigo-300 uppercase mb-1">Seat / Location</label>
                    <div className="relative">
                        <Armchair className="absolute left-3 top-3 text-slate-500" size={18} />
                        <input 
                            type="text" 
                            value={seatLocation} 
                            onChange={e => setSeatLocation(e.target.value)}
                            className="w-full bg-slate-900/50 border border-slate-700 rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:border-indigo-500"
                            placeholder="GA / Sec 102"
                        />
                    </div>
                </div>
            </div>

            <div>
                <label className="block text-xs font-bold text-indigo-300 uppercase mb-1">Companions</label>
                <div className="relative">
                    <Users className="absolute left-3 top-3 text-slate-500" size={18} />
                    <input 
                        type="text" 
                        value={companionsStr} 
                        onChange={e => setCompanionsStr(e.target.value)}
                        className="w-full bg-slate-900/50 border border-slate-700 rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:border-indigo-500"
                        placeholder="Friends (comma separated)"
                    />
                </div>
            </div>

            <div>
                <label className="block text-xs font-bold text-indigo-300 uppercase mb-1">Supporting Acts</label>
                <div className="relative">
                    <UserPlus className="absolute left-3 top-3 text-slate-500" size={18} />
                    <input 
                        type="text" 
                        value={openingActsStr} 
                        onChange={e => setOpeningActsStr(e.target.value)}
                        className="w-full bg-slate-900/50 border border-slate-700 rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:border-indigo-500"
                        placeholder="Opening bands (comma separated)"
                    />
                </div>
            </div>

            {/* Setlist */}
            <div>
                <label className="block text-xs font-bold text-indigo-300 uppercase mb-1">Setlist</label>
                <div className="relative">
                    <ListMusic className="absolute left-3 top-3 text-slate-500" size={18} />
                    <textarea
                        value={setlistStr}
                        onChange={e => setSetlistStr(e.target.value)}
                        className="w-full bg-slate-900/50 border border-slate-700 rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:border-indigo-500 min-h-[120px] font-mono text-xs"
                        placeholder="Song 1&#10;Song 2&#10;Encore..."
                    />
                </div>
                <p className="text-[10px] text-slate-500 mt-1 ml-1">Enter songs, one per line</p>
            </div>

          </div>

          {/* Ratings */}
          <div className="border-t border-slate-700 pt-6">
            <h3 className="text-lg font-semibold text-white mb-4">The Verdict</h3>
            
            <div className="flex items-center justify-between mb-6">
                <span className="text-sm font-bold text-yellow-400 uppercase">Overall Vibe</span>
                <MicrophoneRating value={rating} onChange={setRating} size={28} />
            </div>

            <div className="space-y-3 bg-slate-900/30 p-4 rounded-xl">
                {[
                    { key: 'artist', label: 'Artist Quality', icon: <Mic2 size={14}/> },
                    { key: 'performance', label: 'Performance', icon: <Zap size={14}/> },
                    { key: 'sound', label: 'Sound Quality', icon: <Speaker size={14}/> },
                    { key: 'scenography', label: 'Visuals', icon: <Layout size={14}/> },
                    { key: 'venue', label: 'Venue', icon: <MapPin size={14}/> }
                ].map((item) => (
                    <div key={item.key} className="flex items-center justify-between group">
                        <div className="flex items-center gap-2 text-xs text-slate-400 uppercase font-medium group-hover:text-indigo-300 transition-colors">
                            {item.icon}
                            <span>{item.label}</span>
                        </div>
                        <MicrophoneRating 
                            value={detailedRating[item.key as keyof DetailedRating]} 
                            onChange={(v) => updateDetail(item.key as keyof DetailedRating, v)} 
                            size={16} 
                        />
                    </div>
                ))}
            </div>
          </div>

          <div className="flex gap-4 pt-4">
            <button 
                type="button" 
                onClick={onCancel}
                className="flex-1 py-4 rounded-xl bg-slate-800 text-slate-300 font-bold hover:bg-slate-700 transition-colors"
            >
                Cancel
            </button>
            <button 
                type="submit" 
                className="flex-1 py-4 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold shadow-lg hover:shadow-indigo-500/30 transition-all flex justify-center items-center gap-2"
            >
                <Save size={20} />
                Save Log
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddConcertForm;