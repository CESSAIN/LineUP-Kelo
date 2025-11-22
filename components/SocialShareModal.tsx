import React from 'react';
import { Concert } from '../types';
import { X, Copy, Share2, CheckCheck } from 'lucide-react';

interface Props {
  concert: Concert;
  onClose: () => void;
}

const SocialShareModal: React.FC<Props> = ({ concert, onClose }) => {
  const [copied, setCopied] = React.useState(false);

  const photoUrl = concert.photos.length > 0 
    ? concert.photos[0].url 
    : 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?q=80&w=2070&auto=format&fit=crop';

  const intensity = concert.analysis?.intensity || 100;
  const headline = concert.analysis?.headline || "UNFORGETTABLE NIGHT";
  
  // Generate the text caption
  const shareText = `I was there. ${concert.artist} at ${concert.venue}. 
${headline.toUpperCase()} 🤘
Intensity: ${intensity}%
Rating: ${concert.rating}/5

${concert.analysis?.tags.map(t => t).join(' ') || '#LiveMusic #Rock'} #ConcertLineUp
`;

  const handleCopy = () => {
    navigator.clipboard.writeText(shareText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${concert.artist} Live Experience`,
          text: shareText,
        });
      } catch (err) {
        console.log('Error sharing', err);
      }
    } else {
      handleCopy();
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-fade-in">
      
      <div className="w-full max-w-sm flex flex-col items-center">
        {/* Header Actions */}
        <div className="w-full flex justify-end mb-4">
          <button 
            onClick={onClose}
            className="p-2 bg-zinc-800 rounded-full text-white hover:bg-zinc-700 transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* THE PASS (Visual Component) */}
        <div className="relative w-full aspect-[3/4] bg-zinc-900 rounded-xl overflow-hidden shadow-[0_0_40px_rgba(236,72,153,0.3)] border border-zinc-800 group select-none transform transition-transform hover:scale-[1.01]">
          
          {/* Lanyard Hole */}
          <div className="absolute top-4 left-1/2 -translate-x-1/2 w-16 h-3 bg-black rounded-full z-50 border border-zinc-800"></div>
          
          {/* Background Image with Filters */}
          <div className="absolute inset-0">
            <img src={photoUrl} alt="Concert" className="w-full h-full object-cover grayscale contrast-125 brightness-75" />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/60"></div>
            {/* Noise Texture Overlay */}
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay"></div>
          </div>

          {/* Pass Content */}
          <div className="absolute inset-0 p-6 flex flex-col justify-between z-10">
            {/* Top Info */}
            <div className="mt-6 text-center">
               <h3 className="text-fuchsia-500 text-xs font-tech font-bold uppercase tracking-[0.4em] border-b border-fuchsia-500/50 pb-2 inline-block mb-2">
                  Verified Attendee
               </h3>
               <div className="text-white/80 text-[10px] font-mono uppercase tracking-widest">
                 {new Date(concert.date).getFullYear()} WORLD TOUR
               </div>
            </div>

            {/* Center - Band Name */}
            <div className="transform -rotate-2">
               <h1 className="text-5xl font-rock font-black text-white uppercase leading-none drop-shadow-2xl break-words text-center mix-blend-overlay opacity-90">
                 {concert.artist}
               </h1>
               <h2 className="text-center text-yellow-400 font-rock font-bold uppercase text-xl mt-1 bg-black inline-block px-2 transform skew-x-12">
                  {headline}
               </h2>
            </div>

            {/* Bottom Info */}
            <div className="bg-zinc-950/90 backdrop-blur border-t-4 border-fuchsia-600 p-4 -mx-6 -mb-6">
               <div className="flex justify-between items-end">
                  <div>
                     <div className="text-xs text-zinc-500 font-tech uppercase">Venue</div>
                     <div className="text-white font-bold uppercase text-sm truncate w-40">{concert.venue}</div>
                     <div className="text-xs text-zinc-400 font-tech">{concert.city}</div>
                  </div>
                  <div className="text-right">
                     <div className="flex gap-1 justify-end mb-1">
                        {Array.from({length: concert.rating}).map((_, i) => (
                          <div key={i} className="w-2 h-6 bg-fuchsia-500 rounded-[1px]"></div>
                        ))}
                     </div>
                     <div className="text-2xl font-rock font-bold text-white">{intensity}% <span className="text-xs text-zinc-500 font-tech">INTENSITY</span></div>
                  </div>
               </div>
               
               {/* Barcode */}
               <div className="mt-3 h-6 w-full bg-[repeating-linear-gradient(90deg,white,white_1px,transparent_1px,transparent_3px)] opacity-50"></div>
            </div>
          </div>
        </div>

        <p className="text-zinc-500 text-[10px] mt-4 mb-2 font-mono uppercase tracking-wider">Screenshot to share to Stories</p>

        {/* Actions */}
        <div className="flex gap-3 w-full">
           <button 
             onClick={handleCopy}
             className="flex-1 flex items-center justify-center gap-2 bg-zinc-800 hover:bg-zinc-700 text-white py-3 rounded-lg font-bold uppercase text-xs transition-colors border border-zinc-700"
           >
             {copied ? <CheckCheck size={16} className="text-green-400"/> : <Copy size={16} />}
             {copied ? 'Copied!' : 'Copy Caption'}
           </button>
           
           <button 
             onClick={handleNativeShare}
             className="flex-1 flex items-center justify-center gap-2 bg-fuchsia-600 hover:bg-fuchsia-700 text-white py-3 rounded-lg font-bold uppercase text-xs transition-colors shadow-[0_0_15px_rgba(192,38,211,0.4)]"
           >
             <Share2 size={16} />
             Share
           </button>
        </div>

      </div>
    </div>
  );
};

export default SocialShareModal;
