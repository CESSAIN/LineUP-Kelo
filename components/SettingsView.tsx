import React, { useState, useEffect } from 'react';
import { Concert, UserProfile } from '../types';
import { Trash2, Upload, FileText, AlertTriangle, Check, User, MapPin, Type, RefreshCcw, Save } from 'lucide-react';

interface Props {
  user: UserProfile;
  onUpdateProfile: (data: Partial<UserProfile>) => void;
  onImport: (data: Concert[]) => void;
  onClear: () => void;
}

const SettingsView: React.FC<Props> = ({ user, onUpdateProfile, onImport, onClear }) => {
  // Profile State
  const [name, setName] = useState(user.name);
  const [homeCity, setHomeCity] = useState(user.homeCity || '');
  const [bio, setBio] = useState(user.bio || '');
  const [avatar, setAvatar] = useState(user.avatar);
  const [isProfileDirty, setIsProfileDirty] = useState(false);

  // Import State
  const [importText, setImportText] = useState('');
  const [mode, setMode] = useState<'csv' | 'json'>('csv');
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
      // Check if values differ from props
      if (name !== user.name || homeCity !== (user.homeCity||'') || bio !== (user.bio||'') || avatar !== user.avatar) {
          setIsProfileDirty(true);
      } else {
          setIsProfileDirty(false);
      }
  }, [name, homeCity, bio, avatar, user]);

  const handleSaveProfile = () => {
      onUpdateProfile({
          name,
          homeCity,
          bio,
          avatar
      });
      setIsProfileDirty(false);
  };

  const handleRandomAvatar = () => {
      const seed = Math.random().toString(36).substring(7);
      setAvatar(`https://api.dicebear.com/7.x/avataaars/svg?seed=${seed}`);
  };

  const handleImport = () => {
    setError(null);
    setSuccessMsg(null);

    if (!importText.trim()) {
      setError("Please paste some data first.");
      return;
    }

    try {
      let newConcerts: Concert[] = [];

      if (mode === 'json') {
        const parsed = JSON.parse(importText);
        if (!Array.isArray(parsed)) throw new Error("JSON must be an array of concerts");
        newConcerts = parsed.map((c: any) => ({
          ...c,
          id: c.id || Date.now().toString() + Math.random(),
          photos: c.photos || [],
          companions: c.companions || [],
          openingActs: c.openingActs || [],
          ticketPrice: c.ticketPrice || '',
          seatLocation: c.seatLocation || '',
          detailedRating: c.detailedRating || undefined
        }));
      } else {
        // CSV / TSV Parsing
        // 1. Split by new line
        const rows = importText.split('\n').filter(r => r.trim());
        
        newConcerts = rows.map((row, idx) => {
          // 2. Auto-detect separator: Tab (Sheets copy/paste) or Comma (CSV)
          const separator = row.includes('\t') ? '\t' : ',';
          // We strictly map to the user's 11 columns, filling missing ones with empty strings
          const cols = row.split(separator).map(s => s.trim());
          
          // Skip header row if it looks like a header
          if (idx === 0 && (cols[0].toLowerCase() === 'artist' || cols[0].toLowerCase() === 'artista')) {
              return null;
          }

          // Basic check: needs at least Artist
          if (cols.length < 1 || !cols[0]) return null;
          
          // Column Mapping based on user request:
          // 0: Artist
          // 1: Tour
          // 2: Venue
          // 3: City
          // 4: Country
          // 5: Date
          // 6: Rating
          // 7: Companions (Acompañante)
          // 8: Supporting Acts
          // 9: Ticket Price
          // 10: Location/Seat

          // Robust Date Parsing
          let rawDate = cols[5];
          let dateStr = new Date().toISOString().split('T')[0]; // Default to today if parsing fails

          if (rawDate && rawDate.trim()) {
             // Clean up range arrows (e.g., "March 16 -> March 17") - take start date
             if (rawDate.includes('→')) {
                rawDate = rawDate.split('→')[0].trim();
             }
             
             // Handle DD/MM/YYYY
             if (rawDate.match(/^\d{1,2}\/\d{1,2}\/\d{4}$/)) {
                 const parts = rawDate.split('/');
                 // DD/MM/YYYY -> YYYY-MM-DD
                 dateStr = `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
             } 
             // Handle verbose dates (June 26, 2016) or ISO
             else {
                 const parsed = Date.parse(rawDate);
                 if (!isNaN(parsed)) {
                     dateStr = new Date(parsed).toISOString().split('T')[0];
                 }
             }
          }

          // Helper for splitting comma lists
          const splitList = (str: string | undefined) => str ? str.split(',').map(s => s.trim()).filter(Boolean) : [];

          // Parsing Rating (handling European decimals like 0,03 -> treated as 0 or empty, assuming user inputs 1-5 integers usually)
          let ratingVal = 0;
          if (cols[6]) {
             const parsedRating = parseFloat(cols[6].replace(',', '.'));
             // If it's huge or tiny, it might be garbage data, strictly clamp 0-5
             if (!isNaN(parsedRating) && parsedRating <= 5 && parsedRating >= 0) {
                 ratingVal = Math.round(parsedRating);
             }
          }

          return {
            id: `imp-${Date.now()}-${idx}`,
            artist: cols[0] || 'Unknown Artist',
            tourName: cols[1] || '',
            venue: cols[2] || 'Unknown Venue',
            city: cols[3] || '',
            country: cols[4] || '',
            date: dateStr,
            rating: ratingVal,
            companions: splitList(cols[7]),
            openingActs: splitList(cols[8]),
            ticketPrice: cols[9] || '',
            seatLocation: cols[10] || '',
            photos: []
          } as Concert;
        }).filter(Boolean) as Concert[];
      }

      if (newConcerts.length === 0) {
        setError("No valid concerts found. Check format.");
        return;
      }

      onImport(newConcerts);
      setSuccessMsg(`Successfully imported ${newConcerts.length} concerts!`);
      setImportText('');
    } catch (err) {
      console.error(err);
      setError("Failed to parse data. Check format.");
    }
  };

  return (
    <div className="pb-24 pt-6 px-4 animate-fade-in">
      <h2 className="text-2xl font-bold text-white mb-6">Profile & Settings</h2>

      {/* Profile Card */}
      <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-3xl p-6 border border-white/10 mb-8 shadow-xl relative overflow-hidden">
         <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-purple-500"></div>
         
         <div className="flex flex-col items-center mb-6">
            <div className="relative group cursor-pointer" onClick={handleRandomAvatar} title="Click to randomize">
                <div className="w-24 h-24 rounded-full bg-slate-700 p-1 border-2 border-indigo-500 shadow-lg overflow-hidden">
                    <img src={avatar} alt="Profile" className="w-full h-full bg-slate-800" />
                </div>
                <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <RefreshCcw size={24} className="text-white" />
                </div>
            </div>
            <p className="text-[10px] text-slate-500 mt-2">Tap avatar to randomize</p>
         </div>

         <div className="space-y-4">
            <div>
                <label className="flex items-center gap-2 text-xs font-bold text-indigo-300 uppercase mb-1">
                    <User size={12} /> Name
                </label>
                <input 
                    type="text" 
                    value={name}
                    onChange={e => setName(e.target.value)}
                    className="w-full bg-slate-900/50 border border-slate-700 rounded-xl py-2 px-4 text-white focus:outline-none focus:border-indigo-500 text-sm font-bold"
                />
            </div>

            <div>
                <label className="flex items-center gap-2 text-xs font-bold text-indigo-300 uppercase mb-1">
                    <MapPin size={12} /> Home City
                </label>
                <input 
                    type="text" 
                    value={homeCity}
                    onChange={e => setHomeCity(e.target.value)}
                    placeholder="e.g. London"
                    className="w-full bg-slate-900/50 border border-slate-700 rounded-xl py-2 px-4 text-white focus:outline-none focus:border-indigo-500 text-sm"
                />
            </div>

            <div>
                <label className="flex items-center gap-2 text-xs font-bold text-indigo-300 uppercase mb-1">
                    <Type size={12} /> Short Bio
                </label>
                <input 
                    type="text" 
                    value={bio}
                    onChange={e => setBio(e.target.value)}
                    placeholder="Concert lover..."
                    className="w-full bg-slate-900/50 border border-slate-700 rounded-xl py-2 px-4 text-white focus:outline-none focus:border-indigo-500 text-sm"
                />
            </div>
         </div>

         {isProfileDirty && (
             <div className="mt-6 animate-bounce-in">
                 <button 
                    onClick={handleSaveProfile}
                    className="w-full py-3 bg-indigo-600 text-white font-bold rounded-xl shadow-lg hover:bg-indigo-500 transition-colors flex items-center justify-center gap-2"
                >
                    <Save size={18} /> Save Profile
                 </button>
             </div>
         )}
      </div>

      {/* Data Management Title */}
      <h3 className="text-lg font-bold text-slate-400 mb-4 uppercase tracking-wider text-xs">Data Management</h3>

      {/* Clear Data */}
      <div className="bg-slate-800/50 rounded-2xl p-6 border border-white/5 mb-6 flex items-center justify-between">
        <div>
            <h3 className="text-slate-300 text-sm font-bold">Log Count</h3>
            <p className="text-2xl font-bold text-white">{user.concerts.length} <span className="text-sm font-normal text-slate-500">shows</span></p>
        </div>
        <button 
            onClick={() => {
                if(confirm("Are you sure you want to delete all CONCERT logs? Your profile name will remain.")) onClear();
            }}
            className="flex items-center gap-2 px-4 py-2 bg-red-900/20 text-red-400 rounded-xl border border-red-900/30 hover:bg-red-900/40 transition-colors"
        >
            <Trash2 size={16} />
            <span className="text-xs font-bold uppercase">Reset Logs</span>
        </button>
      </div>

      {/* Import Section */}
      <div className="bg-slate-800/50 rounded-2xl p-6 border border-white/5">
         <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
            <Upload size={16} className="text-indigo-400"/>
            Import Shows
         </h3>

         <div className="flex gap-4 mb-4">
            <button 
                onClick={() => setMode('csv')}
                className={`flex-1 py-2 rounded-lg text-xs font-bold transition-colors ${mode === 'csv' ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-slate-400'}`}
            >
                Text / Sheets
            </button>
            <button 
                onClick={() => setMode('json')}
                className={`flex-1 py-2 rounded-lg text-xs font-bold transition-colors ${mode === 'json' ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-slate-400'}`}
            >
                JSON
            </button>
         </div>

         {mode === 'csv' && (
             <div className="mb-4 p-3 bg-indigo-900/20 rounded-lg border border-indigo-500/20 text-[10px] text-indigo-200 font-mono">
                <p className="mb-2 font-bold text-indigo-100">Paste columns in this exact order:</p>
                <div className="grid grid-cols-1 gap-1 opacity-90 pl-2 border-l-2 border-indigo-500/50">
                    <div>1. Artist | 2. Tour | 3. Venue | 4. City</div>
                    <div>5. Country | 6. Date | 7. Rating (1-5)</div>
                    <div>8. Companions | 9. Supporting Acts</div>
                    <div>10. Ticket Price | 11. Seat/Location</div>
                </div>
             </div>
         )}

         <textarea
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            className="w-full h-32 bg-slate-900 rounded-xl border border-slate-700 p-4 text-[10px] font-mono text-slate-300 focus:outline-none focus:border-indigo-500 whitespace-pre"
            placeholder={mode === 'csv' ? "Paste directly from Google Sheets (Columns 1-11)..." : "Paste JSON array..."}
         />

         <div className="mt-4 flex items-center justify-between">
            <div className="flex-1 mr-2">
                {error && <p className="text-red-400 text-[10px] flex items-center gap-1"><AlertTriangle size={10}/> {error}</p>}
                {successMsg && <p className="text-green-400 text-[10px] flex items-center gap-1"><Check size={10}/> {successMsg}</p>}
            </div>
            <button 
                onClick={handleImport}
                className="px-4 py-2 bg-white text-slate-900 font-bold rounded-xl hover:bg-indigo-50 transition-colors flex items-center gap-2 text-xs"
            >
                <FileText size={14} />
                Process
            </button>
         </div>
      </div>
    </div>
  );
};

export default SettingsView;