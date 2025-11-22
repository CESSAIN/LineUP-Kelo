import React from 'react';
import { Concert } from '../types';
import MicrophoneRating from './MicrophoneRating';
import { MapPin, Calendar, Trash2, Ticket } from 'lucide-react';

interface Props {
  concerts: Concert[];
  onDelete: (id: string) => void;
  onSelect: (id: string) => void;
}

const ConcertList: React.FC<Props> = ({ concerts, onDelete, onSelect }) => {
  const sortedConcerts = [...concerts].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="pb-24 pt-6 px-4 animate-fade-in">
      <div className="flex items-center gap-3 mb-8 pl-1">
        <Ticket className="text-fuchsia-500" />
        <h2 className="text-3xl font-rock font-bold text-white uppercase tracking-wide">Gig Log</h2>
      </div>
      
      {sortedConcerts.length === 0 ? (
        <div className="text-center py-20 opacity-30 border-2 border-dashed border-zinc-800 rounded-lg">
            <p className="font-rock text-xl uppercase">No Gigs Logged</p>
            <p className="font-tech text-xs mt-2">Record your first show now</p>
        </div>
      ) : (
        <div className="space-y-6">
            {sortedConcerts.map((concert) => (
            <div 
                key={concert.id} 
                onClick={() => onSelect(concert.id)}
                className="group relative w-full flex cursor-pointer transition-transform hover:-translate-y-1"
            >
                {/* Main Ticket Body */}
                <div className="flex-1 bg-zinc-900 border border-zinc-800 p-5 relative overflow-hidden">
                    {/* Top Accent Line */}
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-fuchsia-600 to-purple-600"></div>
                    
                    <div className="relative z-10">
                        <h3 className="text-2xl font-rock font-bold text-white uppercase leading-none mb-1">{concert.artist}</h3>
                        {concert.tourName && <p className="text-xs font-tech text-fuchsia-400 uppercase tracking-tight">{concert.tourName}</p>}
                        
                        <div className="mt-6 flex flex-col gap-1">
                            <div className="flex items-center gap-2 text-zinc-400 text-xs font-tech uppercase">
                                <MapPin size={12} />
                                <span className="truncate max-w-[150px]">{concert.venue}</span>
                            </div>
                            <div className="flex items-center gap-2 text-zinc-500 text-[10px] font-tech uppercase">
                                <span>{concert.city}, {concert.country}</span>
                            </div>
                        </div>
                    </div>

                    {/* Stub Rip Holes (Visual trickery) */}
                    <div className="absolute -right-3 top-0 bottom-0 w-6 z-20 flex flex-col justify-between py-2 pointer-events-none">
                         {/* We use a border dashed on the right side container instead for cleaner code */}
                    </div>
                </div>

                {/* Ticket Stub (Right Side) */}
                <div className="w-24 bg-zinc-950 border-y border-r border-zinc-800 relative flex flex-col items-center justify-center p-2 border-l-2 border-dashed border-l-zinc-800">
                    {/* Cutout Circles */}
                    <div className="absolute -top-2 -left-2 w-4 h-4 rounded-full bg-[#000000]"></div>
                    <div className="absolute -bottom-2 -left-2 w-4 h-4 rounded-full bg-[#000000]"></div>

                    <div className="text-center mb-2">
                         <span className="block text-xs font-rock font-bold text-zinc-500 uppercase">Date</span>
                         <span className="block text-sm font-bold text-white font-tech">
                            {new Date(concert.date).toLocaleDateString(undefined, { day: '2-digit', month: 'short' }).toUpperCase()}
                         </span>
                         <span className="block text-[10px] text-zinc-600 font-tech">
                            {new Date(concert.date).getFullYear()}
                         </span>
                    </div>

                    <div className="mt-2 pt-2 border-t border-zinc-800 w-full flex justify-center">
                        <MicrophoneRating value={concert.rating} readonly size={12} />
                    </div>
                </div>

                {/* Delete Action */}
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        onDelete(concert.id);
                    }}
                    className="absolute -top-2 -right-2 bg-zinc-800 text-zinc-400 hover:text-red-500 hover:bg-zinc-700 p-2 shadow-xl border border-zinc-700 opacity-0 group-hover:opacity-100 transition-all z-30"
                >
                    <Trash2 size={14} />
                </button>
            </div>
            ))}
        </div>
      )}
    </div>
  );
};

export default ConcertList;