'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Play, Pause, Volume2, VolumeX, Maximize, Settings, Subtitles, Download } from 'lucide-react';

interface VideoPlayerProps {
  video: {
    id: string;
    title: string;
    videoUrl: string;
    subtitleUrl?: string;
  };
  onClose: () => void;
  onDownload?: (v: any) => void;
}

export function VideoPlayer({ video, onClose, onDownload }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [showSubtitles, setShowSubtitles] = useState(true);

  const cleanUrl = video.videoUrl.trim();
  const isYouTube = cleanUrl.includes('youtube.com') || cleanUrl.includes('youtu.be');
  const isVimeo = cleanUrl.includes('vimeo.com');
  const isEmbed = isYouTube || isVimeo;

  const getEmbedUrl = (url: string) => {
    const targetUrl = url.trim();
    try {
      if (isYouTube) {
        // Handle youtu.be, youtube.com/watch?v=, youtube.com/embed/, youtube.com/v/, etc.
        const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=|shorts\/|live\/)([^#\&\?]*).*/;
        const match = targetUrl.match(regExp);
        const videoId = (match && match[2].length >= 11) ? match[2].substring(0, 11) : '';
        if (videoId) {
          return `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1&showinfo=0&iv_load_policy=3&controls=1&autohide=1`;
        }
      }
      if (isVimeo) {
        const regExp = /vimeo\.com\/(?:channels\/(?:\w+\/)?|groups\/(?:[^\/]*)\/videos\/|album\/(?:\d+)\/video\/|video\/|)(\d+)(?:$|\/|\?)/;
        const match = url.match(regExp);
        if (match && match[1]) {
          return `https://player.vimeo.com/video/${match[1]}?autoplay=1`;
        }
      }
    } catch (e) {
      console.error("Error parsing video URL", e);
    }
    return url;
  };

  const togglePlay = () => {
    if (isEmbed) return;
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const toggleMute = () => {
    if (isEmbed) return;
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const toggleSubtitles = () => {
    if (isEmbed) return;
    if (videoRef.current) {
      const tracks = videoRef.current.textTracks;
      if (tracks.length > 0) {
        tracks[0].mode = showSubtitles ? 'hidden' : 'showing';
        setShowSubtitles(!showSubtitles);
      }
    }
  };

  const handleFullScreen = () => {
    if (videoRef.current) {
      videoRef.current.requestFullscreen();
    }
  };

  // Close on ESC
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  return (
    <motion.div 
      className="fixed inset-0 z-[100] bg-black/95 flex flex-col items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 p-6 flex justify-between items-center z-[110] bg-gradient-to-b from-black/80 to-transparent">
        <div className="flex flex-col">
          <span className="text-[10px] font-bold tracking-[0.3em] text-[#ff4e00] uppercase mb-1">Madara Videos</span>
          <h2 className="text-xl font-bold tracking-tight text-white">{video.title}</h2>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => onDownload?.(video)}
            className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white text-black rounded-lg text-xs font-bold uppercase transition-all"
            title="Download Video"
          >
            <Download size={18} className="text-[#ff4e00]" />
            Download
          </button>
          <button 
            onClick={onClose}
            className="p-2 bg-white/10 hover:bg-white/20 text-white rounded-full transition-all"
          >
            <X size={24} />
          </button>
        </div>
      </div>

      {/* Video Area */}
      <div className="relative w-full h-full flex items-center justify-center group" onClick={togglePlay}>
        {isEmbed ? (
          <iframe 
            src={getEmbedUrl(cleanUrl)}
            className="w-full h-full max-w-6xl aspect-video border-0 rounded-lg shadow-2xl"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
          />
        ) : (
          <video 
            ref={videoRef}
            src={cleanUrl}
            className="max-w-full max-h-full aspect-video outline-none shadow-2xl cursor-pointer"
            autoPlay
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
          >
            {video.subtitleUrl && (
              <track 
                src={video.subtitleUrl} 
                kind="subtitles" 
                srcLang="en" 
                label="English" 
                default 
              />
            )}
            Your browser does not support the video tag.
          </video>
        )}

        {/* Custom Controls Overlay (Only for native video) */}
        {!isEmbed && (
          <div className="absolute bottom-0 left-0 right-0 p-8 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-6">
                <button 
                  onClick={(e) => { e.stopPropagation(); togglePlay(); }} 
                  className="text-white hover:text-[#ff4e00] transition-colors"
                >
                  {isPlaying ? <Pause size={28} /> : <Play size={28} />}
                </button>
                <button 
                  onClick={(e) => { e.stopPropagation(); toggleMute(); }} 
                  className="text-white hover:text-[#ff4e00] transition-colors"
                >
                  {isMuted ? <VolumeX size={24} /> : <Volume2 size={24} />}
                </button>
              </div>

              <div className="flex items-center gap-6">
                <button 
                  onClick={(e) => { e.stopPropagation(); toggleSubtitles(); }}
                  className={`transition-colors ${showSubtitles ? 'text-[#ff4e00]' : 'text-zinc-400 hover:text-white'}`}
                  title={showSubtitles ? "Disable Subtitles" : "Enable Subtitles"}
                >
                  <Subtitles size={24} />
                </button>
                <button 
                  onClick={(e) => { e.stopPropagation(); handleFullScreen(); }} 
                  className="text-zinc-400 hover:text-white transition-colors"
                >
                  <Maximize size={24} />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Center Play/Pause Indicator (Overlay - Only for native video) */}
      <AnimatePresence>
        {!isEmbed && !isPlaying && (
          <motion.div 
            className="absolute inset-0 flex items-center justify-center pointer-events-none"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.5 }}
          >
            <div className="p-10 bg-black/40 rounded-full backdrop-blur-sm border border-white/10">
              <Play size={64} fill="white" className="ml-2 text-white" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
