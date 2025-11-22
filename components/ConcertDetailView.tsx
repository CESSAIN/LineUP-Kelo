import React, { useState, useRef } from 'react';
import { Concert, DetailedRating } from '../types';
import MicrophoneRating from './MicrophoneRating';
import SocialShareModal from './SocialShareModal';
import { transcribeAudio, analyzeConcertVibe } from '../services/geminiService';
import { ArrowLeft, Calendar, MapPin, Users, Speaker, Layout, Music, Mic2, Mic, Square, Loader2, Save, Activity, Zap, Terminal, Radio, Share2, Ticket, ListMusic, UserPlus, DollarSign, Armchair } from 'lucide-react';

interface Props {
  concert: Concert;
  onBack: () => void;
  onUpdate: (id: string, updates: Partial<Concert>) => void;
}

const ConcertDetailView: React.FC<Props> = ({ concert, onBack, onUpdate }) => {
  const [notes, setNotes] = useState(concert.notes || '');
  const [setlistText, setSetlistText] = useState(concert.setlist ? concert.setlist.join('\n') : '');
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const handleDetailUpdate = (key: string, newScore: number) => {
     const defaults: DetailedRating = {
         artist: concert.rating,
         sound: 0,
         scenography: 0,
         performance: concert.rating,
         venue: 0
     };
     
     const current = concert.detailedRating || defaults;
     const updated = { ...current, [key]: newScore };
     
     onUpdate(concert.id, { detailedRating: updated });
  };

  const handleStartRecording = async () => {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mediaRecorder = new MediaRecorder(stream);
        mediaRecorderRef.current = mediaRecorder;
        audioChunksRef.current = [];

        mediaRecorder.ondataavailable = (event) => {
            if (event.data.size > 0) {
                audioChunksRef.current.push(event.data);
            }
        };

        mediaRecorder.start();
        setIsRecording(true);
    } catch (err) {
        console.error("Error accessing microphone:", err);
        alert("Could not access microphone.");
    }
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current) {
        mediaRecorderRef.current.stop();
        mediaRecorderRef.current.onstop = async () => {
            const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
            setIsRecording(false);
            setIsProcessing(true);
            
            const reader = new FileReader();
            reader.readAsDataURL(audioBlob);
            reader.onloadend = async () => {
                const base64String = (reader.result as string).split(',')[1];
                try {
                    const transcription = await transcribeAudio(base64String, 'audio/webm');
                    const newNotes = notes ? `${notes}\n\n${transcription}` : transcription;
                    setNotes(newNotes);
                    onUpdate(concert.id, { notes: newNotes });
                } catch (error) {
                    console.error("Transcription failed", error);
                    alert("Failed to transcribe audio.");
                } finally {
                    setIsProcessing(false);
                    mediaRecorderRef.current?.stream.getTracks().forEach(track => track.stop());
                }
            };
        };
    }
  };

  const handleNotesBlur = () => {
      if (notes !== concert.notes) {
          onUpdate(concert.id, { notes });
      }
  };

  const handleSetlistBlur = () => {
    const newSetlist = setlistText.split('\n').map(s => s.trim()).filter(Boolean);
    const currentSetlist = concert.setlist || [];
    if (JSON.stringify(newSetlist) !== JSON.stringify(currentSetlist)) {
        onUpdate(concert.id, { setlist: newSetlist });
    }
  };

  const handleAnalyze = async () => {
      setIsAnalyzing(true);
      try {
          const analysis = await analyzeConcertVibe(concert.artist, concert.venue, notes);
          onUpdate(concert.id, { analysis });
      } catch (error) {
          console.error("Analysis failed", error);
      } finally {
          setIsAnalyzing(false);
      }
  };

  return (
    <div className="pb-10 min-h-screen bg-black relative z-50">
      
      {/* Hero / Poster Header */}
      <div className="relative w-full h-80 overflow-hidden border-b-4 border-fuchsia-600">
        {/* Back Button */}
        <button 
            onClick={onBack}
            className="absolute top-4 left-4 p-3 bg-black/60 backdrop-blur-md border border-white/10 hover:border-fuchsia-500 text-white transition-colors z-30"
        >
            <ArrowLeft size={24} />
        </button>

        {/* Share Button */}
        <button 
            onClick={() => setShowShareModal(true)}
            className="absolute top-4 right-4 p-3 bg-fuchsia-600/80 backdrop-blur-md border border-white/10 hover:bg-fuchsia-500 text-white transition-colors z-30 shadow-[0_0_15px_rgba(192,38,211,0.5)]"
        >
            <Share2 size={24} />
        </button>

        {/* Image Layer */}
        <div className="absolute inset-0 z-0">
            {concert.photos && concert.photos.length > 0 ? (
                 <img src={concert.photos[0].url} alt="Background" className="w-full h-full object-cover grayscale contrast-125 brightness-50" />
            ) : (
                 <div className="w-full h-full bg-zinc-900 opacity-20 bg-[radial-gradient(circle,_var(--tw-gradient-stops))] from-zinc-800 to-black"></div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent"></div>
            {/* Scanlines */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] z-10 bg-[length:100%_4px,6px_100%] pointer-events-none"></div>
        </div>

        {/* Text Content */}
        <div className="absolute bottom-0 left-0 w-full p-6 z-20">
            <h2 className="text-fuchsia-500 font-tech text-xs uppercase tracking-[0.3em] mb-2 border-l-2 border-fuchsia-500 pl-2">
                {concert.tourName || 'Live Concert'}
            </h2>
            <h1 className="text-5xl md:text-6xl font-rock font-bold text-white uppercase leading-[0.85] mb-4 mix-blend-screen">
                {concert.artist}
            </h1>
        </div>
      </div>

      <div className="px-4 pt-8 relative z-20 space-y-8">

        {/* Summary Data Card */}
        <div className="bg-zinc-900 border-l-4 border-fuchsia-600 p-5 shadow-2xl relative overflow-hidden">
            {/* Decorative screws */}
            <div className="absolute top-2 right-2 text-zinc-800"><div className="w-2 h-2 rounded-full bg-zinc-800"></div></div>
            <div className="absolute bottom-2 right-2 text-zinc-800"><div className="w-2 h-2 rounded-full bg-zinc-800"></div></div>

            <div className="flex justify-between items-start mb-4 border-b border-zinc-800 pb-4 border-dashed">
                <div>
                    <div className="flex items-center gap-2 mb-1">
                        <Ticket size={14} className="text-fuchsia-500" />
                        <span className="text-[10px] font-tech uppercase text-zinc-500 tracking-widest">Event Info</span>
                    </div>
                    <h3 className="text-2xl font-rock font-bold text-white uppercase tracking-wide">{concert.artist}</h3>
                </div>
                <div className="text-right bg-black border border-zinc-800 px-3 py-2">
                    <div className="text-lg font-rock font-bold text-white uppercase leading-none">
                        {new Date(concert.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                    </div>
                    <div className="text-[10px] font-tech text-zinc-500 uppercase mt-1">
                        {new Date(concert.date).getFullYear()}
                    </div>
                </div>
            </div>
            
            <div className="flex justify-between items-center text-sm">
                <div className="flex flex-col">
                    <span className="text-[10px] font-tech uppercase text-zinc-500 tracking-widest mb-1">Location</span>
                    <div className="flex items-center gap-2 text-zinc-200 font-bold uppercase">
                        <MapPin size={14} className="text-fuchsia-500"/> 
                        <span>{concert.venue}</span>
                    </div>
                    <span className="text-xs text-zinc-500 font-tech ml-6">{concert.city}</span>
                </div>
            </div>
        </div>

        {/* Extras Row (Ticket & Companions) */}
        <div className="grid grid-cols-2 gap-4">
            {/* Ticket Stub Info */}
            <div className="col-span-2 bg-zinc-900 border border-zinc-800 p-4 relative">
                 <div className="absolute -left-1 top-1/2 -translate-y-1/2 w-2 h-4 bg-black rounded-r-full border-r border-zinc-800"></div>
                 <div className="absolute -right-1 top-1/2 -translate-y-1/2 w-2 h-4 bg-black rounded-l-full border-l border-zinc-800"></div>
                 
                 <div className="flex justify-between items-center">
                     <div>
                        <span className="text-[10px] font-tech uppercase text-zinc-600 tracking-widest block mb-1">Ticket Stub</span>
                        <div className="flex items-center gap-4">
                            {concert.seatLocation && (
                                <div className="flex items-center gap-1 text-zinc-300">
                                    <Armchair size={14} className="text-zinc-500" />
                                    <span className="font-bold uppercase text-xs">{concert.seatLocation}</span>
                                </div>
                            )}
                             {concert.ticketPrice && (
                                <div className="flex items-center gap-1 text-zinc-300">
                                    <DollarSign size={14} className="text-zinc-500" />
                                    