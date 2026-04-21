'use client';

import React from 'react';
import { motion } from 'motion/react';
import { Play, Info } from 'lucide-react';

export function Hero({ video, onPlay }: { video?: any, onPlay?: (v: any) => void }) {
  // Default hero data if none provided
  const displayVideo = video || {
    title: "Interstellar Journey",
    description: "The fate of mankind lead us to the stars. Explore the unknown in this award-winning cinematic masterpiece that pushes the limits of human endurance and science.",
    thumbnailUrl: "https://picsum.photos/seed/cyberpunk/1920/1080?blur=2",
    category: "Science Fiction"
  };

  return (
    <div className="relative h-[80vh] w-full overflow-hidden">
      {/* Background with cinematic gradient */}
      <div className="absolute inset-0 bg-[#0a0502]">
        {(displayVideo.thumbnailUrl || displayVideo.title) ? (
          <img 
            src={displayVideo.thumbnailUrl || `https://picsum.photos/seed/${displayVideo.title || 'madara'}/1920/1080?blur=2`} 
            className="w-full h-full object-cover opacity-60"
            alt="Hero background"
          />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0a0502] via-[#0a0502]/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0502] via-transparent to-transparent" />
      </div>

      <div className="relative h-full flex flex-col justify-center px-12 max-w-4xl z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <span className="text-[#ff4e00] font-bold tracking-[0.2em] uppercase text-xs mb-4 block">
            Featured in {displayVideo.category || "Madara Videos"}
          </span>
          <h1 className="text-6xl md:text-8xl font-bold tracking-tighter mb-6 leading-[0.9] text-white">
            {displayVideo.title}
          </h1>
          <p className="text-lg md:text-xl text-zinc-300 font-serif leading-relaxed mb-8 max-w-2xl">
            {displayVideo.description}
          </p>

          <div className="flex items-center gap-4">
            <button 
              onClick={() => onPlay?.(displayVideo)}
              className="flex items-center gap-3 px-8 py-4 bg-white text-black rounded-lg font-bold hover:bg-white/90 transition-all transform hover:scale-105"
            >
              <Play size={24} fill="black" />
              Watch Now
            </button>
            <button className="flex items-center gap-3 px-8 py-4 bg-white/20 text-white rounded-lg font-bold backdrop-blur-md hover:bg-white/30 transition-all">
              <Info size={24} />
              More Info
            </button>
          </div>
        </motion.div>
      </div>

      {/* Atmospheric particles/glow - Recipe 7 */}
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-[#ff4e00]/10 rounded-full blur-[120px] -mr-64 -mb-64 pointer-events-none" />
    </div>
  );
}
