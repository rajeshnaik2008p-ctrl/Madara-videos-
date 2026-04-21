'use client';

import React, { useState, useEffect } from 'react';
import { Navbar } from '@/components/Navbar';
import { Hero } from '@/components/Hero';
import { OwnerPortal } from '@/components/OwnerPortal';
import { VideoPlayer } from '@/components/VideoPlayer';
import { db, auth, checkIsAdmin, deleteVideo } from '@/lib/firebase';
import { collection, query, orderBy, onSnapshot, limit } from 'firebase/firestore';
import { onAuthStateChanged, User } from 'firebase/auth';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Search, Tag, X, Trash2, AlertCircle, Download, CheckCircle, Smartphone, Library } from 'lucide-react';
import { cn } from '@/lib/utils';

function VideoCard({ 
  video, 
  onPlay, 
  isAdmin, 
  onDelete, 
  isDownloaded, 
  onDownload,
  onGoToDownloads,
  isDownloading
}: { 
  video: any, 
  onPlay: (v: any) => void, 
  isAdmin?: boolean, 
  onDelete?: (v: any) => void,
  isDownloaded?: boolean,
  onDownload?: (v: any) => void,
  onGoToDownloads?: () => void,
  isDownloading?: boolean
}) {
  return (
    <motion.div 
      className="group relative flex-none w-64 md:w-80 aspect-video bg-zinc-900 rounded-lg overflow-hidden cursor-pointer shadow-xl border border-white/5"
      whileHover={{ scale: 1.05, zIndex: 10 }}
      onClick={() => onPlay(video)}
    >
      <img 
        src={video.thumbnailUrl || (video.title ? `https://picsum.photos/seed/${encodeURIComponent(video.title)}/800/450` : 'https://picsum.photos/seed/madara/800/450')} 
        className="w-full h-full object-cover transition-transform group-hover:scale-110"
        alt={video.title || 'Video Thumbnail'}
      />
      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-4">
        <div className="flex justify-between items-start mb-auto">
          <div className="flex gap-2">
            {isAdmin && (
              <button 
                onClick={(e) => { e.stopPropagation(); onDelete?.(video); }}
                className="p-2 bg-red-600/20 hover:bg-red-600 text-white rounded-full transition-all"
                title="Delete Video"
              >
                <Trash2 size={16} />
              </button>
            )}
            <button 
              onClick={(e) => { 
                e.stopPropagation(); 
                if (isDownloaded) {
                  onGoToDownloads?.();
                } else if (!isDownloading) {
                  onDownload?.(video);
                }
              }}
              className={cn(
                "p-2 rounded-full transition-all",
                isDownloaded 
                  ? "bg-green-600 hover:bg-green-700 text-white" 
                  : isDownloading
                    ? "bg-white/10 text-white cursor-wait"
                    : "bg-white/10 hover:bg-white text-black"
              )}
              title={isDownloaded ? "View in Downloads" : isDownloading ? "Downloading..." : "Download Video"}
            >
              {isDownloaded ? <Library size={16} /> : isDownloading ? <div className="w-4 h-4 border-2 border-[#ff4e00]/30 border-t-[#ff4e00] rounded-full animate-spin" /> : <Download size={16} />}
            </button>
          </div>
        </div>
        <h4 className="text-white font-bold leading-tight line-clamp-1">{video.title}</h4>
        <div className="flex items-center gap-3 mt-2">
           <div className="p-2 bg-white rounded-full">
            <Play size={12} fill="black" className="ml-0.5" />
           </div>
           <div className="text-[10px] uppercase tracking-widest text-[#ff4e00] font-bold">Watch Now</div>
        </div>
      </div>
    </motion.div>
  );
}

function VideoRow({ 
  title, 
  videos, 
  onPlay, 
  isAdmin, 
  onDelete,
  downloadedIds,
  onDownload,
  onGoToDownloads,
  downloadingId
}: { 
  title: string, 
  videos: any[], 
  onPlay: (v: any) => void, 
  isAdmin?: boolean, 
  onDelete?: (v: any) => void,
  downloadedIds?: string[],
  onDownload?: (v: any) => void,
  onGoToDownloads?: () => void,
  downloadingId?: string | null
}) {
  if (videos.length === 0) return null;

  return (
    <div className="px-12 py-8 overflow-hidden">
      <h3 className="text-xl font-bold tracking-tight text-white mb-4 ml-1 uppercase">{title}</h3>
      <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide snap-x no-scrollbar">
        {videos.map((vid) => (
          <VideoCard 
            key={vid.id} 
            video={vid} 
            onPlay={onPlay} 
            isAdmin={isAdmin} 
            onDelete={onDelete} 
            isDownloaded={downloadedIds?.includes(vid.id)}
            onDownload={onDownload}
            onGoToDownloads={onGoToDownloads}
            isDownloading={downloadingId === vid.id}
          />
        ))}
      </div>
    </div>
  );
}

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isOwnerMode, setIsOwnerMode] = useState(false);
  const [showSubjects, setShowSubjects] = useState(false);
  const [showDownloads, setShowDownloads] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [videos, setVideos] = useState<any[]>([]);
  const [downloadedIds, setDownloadedIds] = useState<string[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('madara_downloads');
      try {
        return saved ? JSON.parse(saved) : [];
      } catch (e) {
        return [];
      }
    }
    return [];
  });
  const [isDownloading, setIsDownloading] = useState<string | null>(null);
  const [showQualitySelector, setShowQualitySelector] = useState<any | null>(null);
  const [activeVideo, setActiveVideo] = useState<any | null>(null);
  const [confirmDeleteVideo, setConfirmDeleteVideo] = useState<any | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [downloadNotification, setDownloadNotification] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // User logic
  useEffect(() => {
    return onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        const isOfficialAdmin = await checkIsAdmin(u.uid) || u.email === 'rajeshnaik2008p@gmail.com';
        setIsAdmin(isOfficialAdmin);
      } else {
        setIsAdmin(false);
        setIsOwnerMode(false);
      }
    });
  }, []);

  // Data fetching
  useEffect(() => {
    const q = query(collection(db, 'videos'), orderBy('createdAt', 'desc'), limit(50));
    return onSnapshot(q, (snapshot) => {
      const vids = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setVideos(vids);
      setLoading(false);
    });
  }, []);

  // Extract all unique subjects
  const allSubjects = Array.from(new Set(videos.flatMap(v => v.subjects || []))).sort();

  const filteredVideos = selectedSubject 
    ? videos.filter(v => v.subjects?.includes(selectedSubject))
    : videos;

  const handleDownload = (video: any) => {
    setShowQualitySelector(video);
  };

  const startDownload = async (video: any, quality: string) => {
    setShowQualitySelector(null);
    setIsDownloading(video.id);
    
    const isYouTube = video.videoUrl.includes('youtube.com') || video.videoUrl.includes('youtu.be');
    const isVimeo = video.videoUrl.includes('vimeo.com');

    setDownloadNotification(`Preparing ${quality} download for "${video.title}"...`);

    try {
      if (!isYouTube && !isVimeo) {
        // Attempt actual file download for direct links
        const response = await fetch(video.videoUrl);
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${video.title.replace(/\s+/g, '_')}_${quality}.mp4`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } else {
        // For YouTube/Vimeo, we can't download client-side easily
        // We'll just simulate it for the app library
        await new Promise(resolve => setTimeout(resolve, 1500));
      }

      setDownloadedIds(prev => {
        if (prev.includes(video.id)) return prev;
        const next = [...prev, video.id];
        localStorage.setItem('madara_downloads', JSON.stringify(next));
        return next;
      });
      
      setDownloadNotification(`"${video.title}" added to your Madara library!`);
      setTimeout(() => setDownloadNotification(null), 4000);

      setIsDownloading(null);
      // Auto-navigate to downloaded videos
      goToDownloads();
    } catch (error) {
      console.error("Download failed", error);
      setDownloadNotification("Download error. Some cross-origin videos can't be fetched directly.");
      setTimeout(() => setDownloadNotification(null), 4000);
      setIsDownloading(null);
    }
  };

  const goToDownloads = () => {
    setShowDownloads(true);
    setShowSubjects(false);
    setSelectedSubject(null);
    setIsOwnerMode(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const categorizedVideos = (cat: string) => filteredVideos.filter(v => v.category === cat);
  const featuredVideo = videos[0];

  const handleConfirmDelete = async () => {
    if (!confirmDeleteVideo) return;
    try {
      await deleteVideo(confirmDeleteVideo.id);
      setConfirmDeleteVideo(null);
    } catch (error: any) {
      console.error("Delete failed", error);
      setDeleteError("Failed to delete video. Check permissions.");
      setTimeout(() => setDeleteError(null), 5000);
    }
  };

  return (
    <main className="relative min-h-screen">
      <Navbar 
        onOwnerMode={() => { setIsOwnerMode(!isOwnerMode); setShowSubjects(false); setShowDownloads(false); }} 
        isOwnerMode={isOwnerMode} 
        isAdmin={isAdmin}
        onSubjectsToggle={() => { setShowSubjects(!showSubjects); setIsOwnerMode(false); setShowDownloads(false); }}
        onDownloadsToggle={() => { setShowDownloads(!showDownloads); setIsOwnerMode(false); setShowSubjects(false); }}
      />

      <AnimatePresence>
        {activeVideo && (
          <VideoPlayer key="active_player" video={activeVideo} onClose={() => setActiveVideo(null)} onDownload={handleDownload} />
        )}

        {showQualitySelector && (
          <motion.div 
            key="quality_selector_overlay"
            className="fixed inset-0 z-[130] flex items-center justify-center p-6 bg-black/80 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <motion.div 
              className="bg-zinc-900 border border-white/10 p-8 rounded-2xl max-w-sm w-full"
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
            >
              <div className="flex justify-between items-center mb-6">
                 <h4 className="text-xl font-bold text-white">Select Quality</h4>
                 <Download size={20} className="text-[#ff4e00]" />
              </div>
              <div className="space-y-3">
                {['1080p (FHD)', '720p (HD)', '480p (SD)'].map(quality => (
                  <button 
                    key={quality}
                    onClick={() => startDownload(showQualitySelector, quality)}
                    className="w-full py-4 bg-white/5 hover:bg-[#ff4e00] text-white rounded-xl font-bold transition-all text-left px-6 flex justify-between items-center group"
                  >
                    <span>{quality}</span>
                    <Download size={16} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>
                ))}
                <button 
                  onClick={() => setShowQualitySelector(null)}
                  className="w-full py-3 text-zinc-500 hover:text-white text-xs font-bold uppercase tracking-widest mt-4"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
        
        {confirmDeleteVideo && (
          <motion.div 
            key="delete_confirm_overlay"
            className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-black/80 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div 
              className="bg-zinc-900 border border-white/10 p-8 rounded-2xl max-w-md w-full shadow-2xl"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
            >
              <h4 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
                <AlertCircle className="text-red-500" />
                Remove Content?
              </h4>
              <p className="text-zinc-400 font-serif mb-8 text-sm">
                You are about to delete <span className="text-white font-bold italic">&quot;{confirmDeleteVideo.title}&quot;</span>. This action is irreversible.
              </p>
              <div className="flex gap-4">
                <button 
                  onClick={() => setConfirmDeleteVideo(null)}
                  className="flex-1 py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl font-bold transition-all"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleConfirmDelete}
                  className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold transition-all shadow-[0_0_20px_rgba(220,38,38,0.4)]"
                >
                  Delete Now
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {deleteError && (
          <motion.div 
            key="delete_error_toast"
            className="fixed bottom-8 right-8 z-[120] bg-red-600 text-white p-4 rounded-xl shadow-xl flex items-center gap-3"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
          >
            <X size={20} className="shrink-0" />
            <span className="font-bold text-sm tracking-tight">{deleteError}</span>
          </motion.div>
        )}

        {downloadNotification && (
          <motion.div 
            key="download_notification_toast"
            className="fixed bottom-8 left-8 z-[120] bg-[#ff4e00] text-white p-4 rounded-xl shadow-xl flex items-center gap-3 border border-white/20"
            initial={{ opacity: 0, scale: 0.8, x: -50 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.8, x: -50 }}
          >
            <Download size={20} className="shrink-0 animate-bounce" />
            <span className="font-bold text-sm tracking-tight">{downloadNotification}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {isOwnerMode && user ? (
          <motion.div 
            key="owner"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <OwnerPortal user={user} videos={videos} isAdmin={isAdmin} />
          </motion.div>
        ) : (
          <motion.div 
            key="audience"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pb-24 pt-16"
          >
            {/* Subjects Overlay/Drawer */}
            <AnimatePresence>
              {showSubjects && (
                <motion.div 
                  key="subjects_overlay"
                  className="fixed inset-0 z-40 bg-black/90 backdrop-blur-md pt-24 px-12"
                  initial={{ opacity: 0, x: -100 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -100 }}
                >
                  <div className="flex justify-between items-center mb-12">
                    <h2 className="text-4xl font-bold tracking-tighter text-white">Browse Subjects</h2>
                    <button onClick={() => setShowSubjects(false)} className="p-2 hover:bg-white/10 rounded-full transition-all">
                      <X size={32} />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                    <button 
                      key="all_subjects"
                      onClick={() => { setSelectedSubject(null); setShowSubjects(false); }}
                      className={`p-6 rounded-xl border text-center transition-all ${!selectedSubject && !showDownloads ? 'bg-[#ff4e00] border-[#ff4e00] shadow-[0_0_20px_rgba(255,78,0,0.3)]' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}
                    >
                      <span className="font-bold uppercase tracking-widest text-sm">All Content</span>
                    </button>
                    <button 
                      key="downloaded_videos_btn"
                      onClick={() => { setShowDownloads(true); setShowSubjects(false); setSelectedSubject(null); }}
                      className={`p-6 rounded-xl border text-center transition-all group ${showDownloads ? 'bg-[#ff4e00] border-[#ff4e00] shadow-[0_0_20px_rgba(255,78,0,0.3)]' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}
                    >
                      <Library className={cn("mx-auto mb-2 transition-colors", showDownloads ? "text-white" : "text-zinc-400 group-hover:text-[#ff4e00]")} size={16} />
                      <span className="font-bold uppercase tracking-widest text-sm">Downloaded Videos</span>
                    </button>
                    {allSubjects.map(sub => (
                      <button 
                        key={`subject_${sub}`}
                        onClick={() => { setSelectedSubject(sub); setShowSubjects(false); }}
                        className={`p-6 rounded-xl border text-center transition-all ${selectedSubject === sub ? 'bg-[#ff4e00] border-[#ff4e00] shadow-[0_0_20px_rgba(255,78,0,0.3)]' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}
                      >
                        <Tag className="mx-auto mb-2 text-zinc-400" size={16} />
                        <span className="font-bold uppercase tracking-widest text-sm">{sub}</span>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {(selectedSubject || showDownloads) && (
              <div className="px-12 pt-8 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-zinc-500 uppercase tracking-widest text-xs font-bold">Viewing:</span>
                  {selectedSubject && (
                    <div className="px-4 py-1.5 bg-[#ff4e00]/20 border border-[#ff4e00]/40 rounded-full flex items-center gap-2">
                      <Tag size={12} className="text-[#ff4e00]" />
                      <span className="text-white font-bold text-sm tracking-wide uppercase">{selectedSubject}</span>
                      <button onClick={() => setSelectedSubject(null)} className="ml-2 hover:text-[#ff4e00]"><X size={14}/></button>
                    </div>
                  )}
                  {showDownloads && (
                    <div className="px-4 py-1.5 bg-[#ff4e00]/20 border border-[#ff4e00]/40 rounded-full flex items-center gap-2">
                      <Library size={12} className="text-[#ff4e00]" />
                      <span className="text-white font-bold text-sm tracking-wide uppercase">Your Downloads</span>
                      <button onClick={() => setShowDownloads(false)} className="ml-2 hover:text-[#ff4e00]"><X size={14}/></button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {!selectedSubject && featuredVideo && (
              <Hero video={featuredVideo} onPlay={setActiveVideo} />
            )}
            
            <div className={selectedSubject ? "mt-8 relative z-20 space-y-4" : "-mt-32 relative z-20 space-y-4"}>
              {showDownloads ? (
                <div className="px-12 pt-16">
                  <div className="flex items-center gap-4 mb-8">
                     <Library className="text-[#ff4e00]" size={32} />
                     <h2 className="text-4xl font-bold tracking-tighter text-white">Downloaded Videos</h2>
                  </div>
                  {downloadedIds.length === 0 ? (
                    <div className="py-24 text-center border border-dashed border-white/10 rounded-2xl">
                      <Smartphone size={48} className="mx-auto mb-4 text-zinc-700" />
                      <p className="text-zinc-500 font-serif">No videos downloaded yet.</p>
                      <button onClick={() => setShowDownloads(false)} className="mt-4 text-[#ff4e00] font-bold uppercase tracking-widest text-xs hover:underline">Browse Content</button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                      {videos.filter(v => downloadedIds.includes(v.id)).map(vid => (
                        <VideoCard key={vid.id} video={vid} onPlay={setActiveVideo} isDownloaded={true} />
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <VideoRow 
                    key="row_recent"
                    title={selectedSubject ? `Newest in ${selectedSubject}` : "Recently Added"} 
                    videos={selectedSubject ? filteredVideos : videos} 
                    onPlay={setActiveVideo} 
                    isAdmin={isAdmin} 
                    onDelete={setConfirmDeleteVideo} 
                    downloadedIds={downloadedIds}
                    onDownload={handleDownload}
                    onGoToDownloads={goToDownloads}
                    downloadingId={isDownloading}
                  />
                  <VideoRow 
                    key="row_action"
                    title="Action Blockbusters" 
                    videos={categorizedVideos('Action')} 
                    onPlay={setActiveVideo} 
                    isAdmin={isAdmin} 
                    onDelete={setConfirmDeleteVideo} 
                    downloadedIds={downloadedIds}
                    onDownload={handleDownload}
                    onGoToDownloads={goToDownloads}
                    downloadingId={isDownloading}
                  />
                  <VideoRow 
                    key="row_scifi"
                    title="Mind-Bending Sci-Fi" 
                    videos={categorizedVideos('Sci-Fi')} 
                    onPlay={setActiveVideo} 
                    isAdmin={isAdmin} 
                    onDelete={setConfirmDeleteVideo} 
                    downloadedIds={downloadedIds}
                    onDownload={handleDownload}
                    onGoToDownloads={goToDownloads}
                    downloadingId={isDownloading}
                  />
                  <VideoRow 
                    key="row_drama"
                    title="Powerful Dramas" 
                    videos={categorizedVideos('Drama')} 
                    onPlay={setActiveVideo} 
                    isAdmin={isAdmin} 
                    onDelete={setConfirmDeleteVideo} 
                    downloadedIds={downloadedIds}
                    onDownload={handleDownload}
                    onGoToDownloads={goToDownloads}
                    downloadingId={isDownloading}
                  />
                </>
              )}
            </div>
            
            {/* Background design accents */}
            <div className="fixed top-1/2 left-0 w-full h-[600px] bg-gradient-to-b from-transparent via-[#ff4e00]/5 to-transparent -z-10 blur-[100px] pointer-events-none" />
          </motion.div>
        )}
      </AnimatePresence>

      <footer className="py-12 border-t border-white/5 bg-black/40 backdrop-blur-xl mt-12">
        <div className="px-12 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex flex-col gap-2">
            <div className="text-lg font-bold tracking-tighter text-[#ff4e00]">MADARA VIDEOS</div>
            <div className="text-xs text-zinc-500 font-mono">© 2026 MADARA EXPERIENCE</div>
          </div>
          <div className="flex gap-8 text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400">
             <a href="#" className="hover:text-white transition-colors">Privacy</a>
             <a href="#" className="hover:text-white transition-colors">Terms</a>
             <a href="#" className="hover:text-white transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </main>
  );
}
