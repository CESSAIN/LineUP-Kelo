import React, { useMemo } from 'react';
import { Concert } from '../types';
import StatCard from './StatCard';
import { MapPin, Users, Trophy, Mic, Zap, Crown, Star, Music2 } from 'lucide-react';
import { BarChart, Bar, Cell, ResponsiveContainer, XAxis, Tooltip, PieChart, Pie } from 'recharts';

interface Props {
  concerts: Concert[];
}

const StatsPassport: React.FC<Props> = ({ concerts }) => {
  
  // --- Calculations ---
  const totalConcerts = concerts.length;
  
  const uniqueArtists = new Set(concerts.map(c => c.artist)).size;
  const uniqueVenues = new Set(concerts.map(c => c.venue)).size;
  const uniqueCities = new Set(concerts.map(c => c.city)).size;

  const artistCounts = concerts.reduce((acc, curr) => {
    acc[curr.artist] = (acc[curr.artist] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const topArtistName = Object.keys(artistCounts).reduce((a, b) => artistCounts[a] > artistCounts[b] ? a : b, '');
  const topArtistCount = artistCounts[topArtistName] || 0;

  const venueCounts = concerts.reduce((acc, curr) => {
    acc[curr.venue] = (acc[curr.venue] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  const topVenueName = Object.keys(venueCounts).reduce((a, b) => venueCounts[a] > venueCounts[b] ? a : b, '');

  // Companions
  const allCompanions: string[] = [];
  concerts.forEach(c => allCompanions.push(...c.companions));
  const companionCounts = allCompanions.reduce((acc, curr) => {
    acc[curr] = (acc[curr] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  const topCompanion = Object.keys(companionCounts).reduce((a, b) => companionCounts[a] > companionCounts[b] ? a : b, 'Solo');
  const topCompanionCount = companionCounts[topCompanion] || 0;

  // Years for Chart
  const years = concerts.map(c => new Date(c.date).getFullYear()).sort();
  const yearCounts = years.reduce((acc, curr) => {
    acc[curr] = (acc[curr] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  const chartData = Object.keys(yearCounts).map(year => ({
    name: year,
    count: yearCounts[year]
  }));

  // Ratings
  const ratedConcerts = concerts.filter(c => c.rating > 0);
  const avgRating = ratedConcerts.length > 0 
    ? (ratedConcerts.reduce((acc, c) => acc + c.rating, 0) / ratedConcerts.length).toFixed(1) 
    : 'N/A';

  // Ranking Logic (Hall of Fame)
  const rankedConcerts = useMemo(() => {
    return [...concerts].map(c => {
      let score = 0;
      if (c.detailedRating) {
        // Sum of 5 categories (max 25)
        score = c.detailedRating.artist + 
                c.detailedRating.sound + 
                c.detailedRating.scenography + 
                c.detailedRating.performance + 
                c.detailedRating.venue;
      } else {
        // Fallback: General rating * 5 to normalize to 25 scale
        score = c.rating * 5;
      }
      return { ...c, score };
    })
    .sort((a, b) => b.score - a.score) // Descending order
    .slice(0, 5); // Top 5
  }, [concerts]);

  // Artist Distribution for Pie Chart
  const artistPieData = Object.keys(artistCounts)
    .map(artist => ({ name: artist, value: artistCounts[artist] }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  // Neon Palette
  const COLORS = ['#d946ef', '#8b5cf6', '#6366f1', '#84cc16', '#f43f5e'];

  return (
    <div className="pb-20 px-4 pt-6 animate-fade-in">
      
      {/* Header Card - Tour Laminate Style */}
      <div className="bg-zinc-100 text-black rounded-sm p-6 mb-8 shadow-2xl relative overflow-hidden border-t-8 border-fuchsia-600">
        {/* Hole for lanyard */}
        <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 w-16 h-6 bg-black rounded-b-xl"></div>

        <div className="relative z-10 flex flex-col items-center text-center mt-2">
          <div className="text-3xl font-rock font-black uppercase tracking-tighter leading-none mb-1">All Access</div>
          <div className="text-xs font-tech font-bold tracking-[0.4em] uppercase text-zinc-600 border-b-2 border-black pb-1 w-full mb-4">Tour Passport</div>
          
          <div className="flex items-baseline justify-center gap-2 my-4">
            <span className="text-7xl font-rock font-bold">{totalConcerts}</span>
            <div className="flex flex-col items-start">
                <span className="text-sm font-black uppercase bg-black text-white px-1">Total</span>
                <span className="text-sm font-black uppercase">Shows</span>
            </div>
          </div>
          
          <div className="grid grid-cols-3 gap-2 w-full mt-4 pt-4 border-t-2 border-black border-dashed">
            <div className="flex flex-col items-center">
              <div className="text-[10px] font-tech font-bold uppercase">Artists</div>
              <div className="text-xl font-rock font-bold">{uniqueArtists}</div>
            </div>
            <div className="flex flex-col items-center border-x border-zinc-300">
              <div className="text-[10px] font-tech font-bold uppercase">Venues</div>
              <div className="text-xl font-rock font-bold">{uniqueVenues}</div>
            </div>
            <div className="flex flex-col items-center">
              <div className="text-[10px] font-tech font-bold uppercase">Cities</div>
              <div className="text-xl font-rock font-bold">{uniqueCities}</div>
            </div>
          </div>

          {/* Barcode fake */}
          <div className="mt-6 h-8 w-3/4 bg-[repeating-linear-gradient(90deg,black,black_2px,transparent_2px,transparent_4px)] opacity-80"></div>
        </div>
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-2 gap-4">

        {/* Hall of Fame (Ranking) */}
        <div className="col-span-2 bg-gradient-to-b from-zinc-900 to-black border border-zinc-800 border-t-4 border-t-yellow-500 p-5 shadow-2xl relative overflow-hidden rounded-sm">
             <div className="absolute top-0 right-0 p-2 opacity-10">
                 <Crown size={100} className="text-yellow-500" />
             </div>
             
             <div className="flex items-center gap-2 mb-4 relative z-10">
                 <Trophy className="text-yellow-400 drop-shadow-[0_0_10px_rgba(250,204,21,0.5)]" size={20} />
                 <h3 className="text-lg font-rock font-bold text-white uppercase tracking-widest">Hall of Fame</h3>
             </div>

             <div className="space-y-3 relative z-10">
                 {rankedConcerts.map((concert, index) => (
                     <div key={concert.id} className="flex items-center gap-3 p-3 bg-zinc-900/80 border border-zinc-800/50 hover:border-yellow-500/30 transition-all group">
                         {/* Rank Number */}
                         <div className={`flex items-center justify-center w-8 h-8 font-rock font-bold text-lg rounded-sm ${
                             index === 0 ? 'bg-yellow-400 text-black' : 
                             index === 1 ? 'bg-zinc-400 text-black' : 
                             index === 2 ? 'bg-orange-700 text-white' : 
                             'bg-zinc-800 text-zinc-500'
                         }`}>
                             {index + 1}
                         </div>
                         
                         {/* Info */}
                         <div className="flex-1 min-w-0">
                             <div className="flex items-baseline justify-between">
                                 <h4 className="font-bold text-zinc-100 text-sm truncate">{concert.artist}</h4>
                                 <span className="font-tech text-[10px] text-zinc-500 ml-2 whitespace-nowrap">{new Date(concert.date).getFullYear()}</span>
                             </div>
                             <div className="flex items-center gap-1 text-[10px] text-zinc-500 font-tech uppercase">
                                 <MapPin size={10} />
                                 <span className="truncate">{concert.venue}</span>
                             </div>
                         </div>

                         {/* Score */}
                         <div className="flex flex-col items-end">
                             <div className="flex items-center gap-1">
                                 <span className="font-rock font-bold text-lg text-white">{concert.score}</span>
                                 <span className="text-[10px] text-zinc-600 font-tech">/25</span>
                             </div>
                             {/* Mini Bar */}
                             <div className="w-12 h-1 bg-zinc-800 rounded-full overflow-hidden">
                                 <div className="h-full bg-yellow-500" style={{ width: `${(concert.score / 25) * 100}%` }}></div>
                             </div>
                         </div>
                     </div>
                 ))}
                 {rankedConcerts.length === 0 && (
                     <div className="text-center py-4 text-zinc-600 text-xs font-tech uppercase">
                         No Data available
                     </div>
                 )}
             </div>
        </div>
        
        {/* Top Artist */}
        <StatCard 
          title="Headliner" 
          value={topArtistName || "N/A"} 
          subtitle={`${topArtistCount} shows`}
          accentColor="border-fuchsia-500"
          fullWidth
        >
            <div className="mt-2 flex items-center gap-2 text-xs text-fuchsia-400 font-tech uppercase">
                <Trophy size={14} />
                <span>Most Seen</span>
            </div>
        </StatCard>

        {/* Top Venue */}
        <StatCard title="Home Base" value={topVenueName || "N/A"} accentColor="border-lime-500">
            <MapPin size={20} className="text-lime-600 absolute bottom-4 right-4 opacity-50" />
        </StatCard>

        {/* Top Companion */}
        <StatCard title="Partner in Crime" value={topCompanion} accentColor="border-orange-500">
             <div className="flex items-center gap-1 text-[10px] mt-1 text-zinc-500 font-tech uppercase">
                <span>{topCompanionCount} gigs together</span>
            </div>
        </StatCard>

        {/* Average Rating */}
        <StatCard title="Avg. Decibels" accentColor="border-yellow-500">
           <div className="flex items-center gap-2">
               <span className="text-3xl font-rock font-bold">{avgRating}</span>
               <Zap size={20} className="text-yellow-500 fill-yellow-500" />
           </div>
        </StatCard>

        {/* Chart: Shows per Year */}
        <StatCard title="Tour History" fullWidth accentColor="border-indigo-500" className="h-64">
           <div className="w-full h-40 mt-4">
             <ResponsiveContainer width="100%" height="100%">
               <BarChart data={chartData}>
                 <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{fill: '#71717a', fontSize: 10, fontFamily: 'Roboto Mono'}} 
                 />
                 <Tooltip 
                    cursor={{fill: 'rgba(255,255,255,0.05)'}}
                    contentStyle={{ backgroundColor: '#000', borderColor: '#333', color: '#fff', fontFamily: 'Roboto Mono', fontSize: '12px' }}
                 />
                 <Bar dataKey="count" shape={<CustomBarShape />} />
               </BarChart>
             </ResponsiveContainer>
           </div>
        </StatCard>

        {/* Chart: Top Artists Pie */}
        <StatCard title="Lineup Rotation" fullWidth accentColor="border-purple-500" className="h-72">
            <div className="flex items-center justify-between h-full">
                <div className="w-1/2 h-48">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={artistPieData}
                                innerRadius={40}
                                outerRadius={60}
                                paddingAngle={5}
                                dataKey="value"
                                stroke="none"
                            >
                                {artistPieData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                        </PieChart>
                    </ResponsiveContainer>
                </div>
                <div className="w-1/2 flex flex-col justify-center space-y-2 pr-4">
                    {artistPieData.map((entry, index) => (
                        <div key={index} className="flex items-center justify-between text-[10px] font-tech uppercase">
                            <div className="flex items-center gap-2">
                                <div className="w-2 h-2" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                                <span className="text-zinc-400 truncate max-w-[80px]">{entry.name}</span>
                            </div>
                            <span className="font-bold text-white">{entry.value}</span>
                        </div>
                    ))}
                </div>
            </div>
        </StatCard>

      </div>
    </div>
  );
};

const CustomBarShape = (props: any) => {
    const { fill, x, y, width, height } = props;
    return <rect x={x} y={y} width={width} height={height} fill="#3f3f46" className="hover:fill-fuchsia-600 transition-colors duration-300" />;
};

export default StatsPassport;