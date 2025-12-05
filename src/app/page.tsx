'use client';

import CreateCardForm from '@/components/CreateCardForm';
import Image from 'next/image';
import { useState, useRef } from 'react';

export default function Home() {

  return (
    <div className="flex min-h-screen flex-col items-center justify-start pt-20 p-6 bg-zinc-50 dark:bg-black relative overflow-hidden">
      
      {/* Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
        <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-[100px]" />
        <div className="absolute bottom-[-10%] left-[-5%] w-[500px] h-[500px] bg-purple-600/20 rounded-full blur-[100px]" />
      </div>

      <div className="z-10 w-full max-w-6xl flex flex-col md:flex-row items-center justify-between gap-12">
        
        {/* Left: Text & Input */}
        <div className="flex-1 text-center md:text-left space-y-8">
          <div>
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-4">
              <span className="bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent">
                YOUR LEGEND,
              </span>
              <br />
              <span className="text-zinc-900 dark:text-white">
                IMMORTALIZED.
              </span>
            </h1>
            <p className="text-lg text-zinc-600 dark:text-zinc-400 max-w-lg mx-auto md:mx-0 leading-relaxed">
              Create a stunning 3D card of your League of Legends tier and achievements. Share your story with the world.
            </p>
          </div>

          <div className="bg-white dark:bg-zinc-900/50 backdrop-blur-xl p-1 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-2xl max-w-md mx-auto md:mx-0">
             <CreateCardForm />
          </div>
          
          <div className="flex items-center justify-center md:justify-start gap-4 text-sm text-zinc-500">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              Op.gg Crawling Active
            </span>
            <span>•</span>
            <span>Instant Generation</span>
          </div>
        </div>

        {/* Right: Hero 3D Card Showcase */}
        <div className="flex-1 flex items-center justify-center relative perspective-[1000px] min-h-[400px]">
            <HeroCard />
        </div>

      </div>
    </div>
  );
}

// Mock Data to simulate crawled data structure
const HERO_DATA = {
    name: "Hide on bush",
    tagLine: "KR1",
    tier: "CHALLENGER",
    rank: "I",
    lp: 1245,
    winRate: 56.4,
    champions: [
        { name: 'Ahri', wins: 42, img: 'Ahri.png' },
        { name: 'Azir', wins: 38, img: 'Azir.png' },
        { name: 'Orianna', wins: 35, img: 'Orianna.png' }
    ]
};

function HeroCard() {
  const [isRotating, setIsRotating] = useState(true);
  const cardRef = useRef<HTMLDivElement>(null);
  
  // Fetch actual data (Simulated here, but you would fetch from API in useEffect)
  const profile = HERO_DATA;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (cardRef.current) {
      const card = cardRef.current;
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      
      const rotateX = (centerY - y) / 15;
      const rotateY = (x - centerX) / 15;

      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    }
  };

  const handleMouseEnter = () => {
    setIsRotating(false);
  };

  const handleMouseLeave = () => {
    setIsRotating(true);
  };

  return (
    <div className="relative flex flex-col items-center gap-4">
        <div 
            className="relative w-[280px] md:w-[550px] aspect-[1.91/1] group cursor-pointer"
            onMouseMove={handleMouseMove}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
        >
        <div className={`absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl blur-2xl opacity-30 group-hover:opacity-50 transition duration-1000 ${isRotating ? 'animate-pulse' : ''}`} />
        
        <div 
            ref={cardRef}
            className={`relative w-full h-full transition-transform duration-100 ${isRotating ? 'animate-3d-rotate duration-1000' : ''}`}
            style={{
                transformStyle: 'preserve-3d',
            }}
        >
            {/* Main Card Container - Matching Image Generator Style */}
            <div className="w-full h-full bg-zinc-900 rounded-xl overflow-hidden shadow-2xl flex flex-col relative border border-zinc-800">
                
                {/* Background: Gradient + Noise */}
                <div className="absolute inset-0 bg-gradient-to-br from-[#facc15] to-[#1e3a8a] opacity-90" /> 
                
                {/* Noise Pattern */}
                <div className="absolute inset-0 opacity-[0.05] bg-[url('https://grainy-gradients.vercel.org/noise.svg')]" />
                
                {/* Hexagon Pattern Overlay (Matching Generator) */}
                <div className="absolute inset-0 opacity-10" style={{ 
                    backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
                    backgroundSize: '20px 20px' 
                }} />

                {/* Content Layer */}
                <div className="relative z-10 p-8 flex flex-row h-full justify-between text-white">
                    
                    {/* Left: Info */}
                    <div className="flex flex-col justify-between flex-1 text-left items-start max-w-[55%]">
                        <div className="flex items-center gap-3 w-full">
                             {/* Tier Icon */}
                             <div className="w-16 h-16 relative shrink-0 drop-shadow-lg">
                                <img 
                                    src="https://opgg-static.akamaized.net/images/medals_new/challenger.png"
                                    alt="Challenger"
                                    className="w-full h-full object-contain"
                                />
                            </div>
                            <div className="min-w-0 flex-1">
                                {/* Name Shadow */}
                                <div className="text-3xl font-bold drop-shadow-md truncate w-full" style={{ textShadow: '0 4px 10px rgba(0,0,0,0.5)' }}>
                                    {profile.name}
                                </div>
                                <div className="text-xl text-blue-100 opacity-80 mt-1">#{profile.tagLine}</div>
                            </div>
                        </div>
                        
                        <div className="mt-4 text-left w-full">
                            <div className="text-3xl md:text-4xl font-black tracking-tighter drop-shadow-lg leading-none break-words">{profile.tier}</div>
                            <div className="text-2xl font-bold mt-2">{profile.rank}</div>
                            <div className="text-2xl font-bold text-blue-100 mt-2">{profile.lp} LP</div>
                            <div className="text-xl text-green-300 font-bold mt-1">{profile.winRate}% Win Rate</div>
                        </div>
                    </div>

                    {/* Right: Champions (Vertical Stack) */}
                    <div className="flex flex-col gap-3 items-end justify-center pl-2 w-[45%] pb-20">
                        <div className="text-sm font-bold text-white/50 mb-1">MOST PLAYED</div>
                        
                        {profile.champions.slice(0, 2).map((champ) => (
                            <div key={champ.name} className="flex items-center gap-3 w-full justify-end">
                                <div className="text-right flex-1 min-w-0">
                                    <div className="text-sm font-bold truncate">{champ.name}</div>
                                    <div className="text-xs text-gray-300 truncate">{champ.wins} Wins</div>
                                </div>
                                <div className="w-10 h-10 md:w-12 md:h-12 rounded-full overflow-hidden border-2 border-white shrink-0 relative shadow-lg bg-gray-800">
                                    <img 
                                        src={`https://ddragon.leagueoflegends.com/cdn/14.23.1/img/champion/${champ.img}`} 
                                        alt={champ.name} 
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* QR Code Mock */}
                    <div className="absolute bottom-6 right-6 bg-white p-1.5 rounded-lg shadow-lg hidden md:block">
                        <img 
                            src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=https://lol-card.com"
                            alt="QR Code"
                            className="w-14 h-14"
                        />
                    </div>
                </div>
            </div>
        </div>
        
        {/* Floating Elements */}
        <div className={`absolute -top-8 -right-8 bg-white dark:bg-zinc-800 p-4 rounded-xl shadow-xl z-20 transform transition-all duration-500 ${isRotating ? 'animate-bounce-slow' : 'translate-y-0 opacity-0'}`}>
            <div className="text-xs font-bold text-zinc-500 uppercase">Rank 1</div>
            <div className="text-xl font-bold">Global</div>
        </div>
        </div>
        
        <p className="text-xs text-zinc-500 animate-pulse mt-4">
            {isRotating ? 'Hover to control • Auto-rotating' : 'Interactive Mode'}
        </p>
    </div>
  );
}
