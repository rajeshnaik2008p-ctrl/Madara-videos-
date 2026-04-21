'use client';

import React, { useState } from 'react';
import { db, handleFirestoreError, deleteVideo } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { User } from 'firebase/auth';
import { Upload, X, CheckCircle2, Film, Type, AlignLeft, Image as ImageIcon, Link as LinkIcon, Layers, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';

export function OwnerPortal({ user, videos, isAdmin }: { user: User, videos: any[], isAdmin: boolean }) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    videoUrl: '',
    thumbnailUrl: '',
    subtitleUrl: '',
    category: 'Action',
    subjects: '',
    duration: ''
  });

  const categories = ['Action', 'Comedy', 'Drama', 'Sci-Fi', 'Horror', 'Documentary', 'Animation'];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);

    try {
      const subjectsArray = formData.subjects.split(',').map(s => s.trim()).filter(s => s !== '');
      
      await addDoc(collection(db, 'videos'), {
        ...formData,
        subjects: subjectsArray,
        ownerId: user.uid,
        createdAt: serverTimestamp(),
      });
      setSuccess(true);
      setFormData({
        title: '',
        description: '',
        videoUrl: '',
        thumbnailUrl: '',
        subtitleUrl: '',
        category: 'Action',
        subjects: '',
        duration: ''
      });
      setTimeout(() => setSuccess(false), 3000);
    } catch (error: any) {
      handleFirestoreError(error, 'create', '/videos');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (videoId: string) => {
    setConfirmDeleteId(videoId);
  };

  const confirmDelete = async () => {
    if (!confirmDeleteId) return;
    const videoId = confirmDeleteId;
    setDeletingId(videoId);
    setConfirmDeleteId(null);
    try {
      await deleteVideo(videoId);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (error: any) {
      console.error("Delete failed", error);
      setErrorMessage('Failed to delete video. Please check your permissions.');
      setTimeout(() => setErrorMessage(null), 5000);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-24 px-6">
      <div className="flex flex-col gap-2 mb-12">
        <h2 className="text-4xl font-bold tracking-tighter text-white">Owner Portal</h2>
        <p className="text-zinc-400 font-serif">Upload and manage your cinematic content library.</p>
      </div>

      <motion.form 
        onSubmit={handleSubmit}
        className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-white/5 border border-white/10 p-8 rounded-2xl backdrop-blur-xl"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-[#ff4e00] flex items-center gap-2">
              <Type size={14}/> Video Title
            </label>
            <input 
              required
              className="w-full bg-black/40 border border-white/20 rounded-lg p-3 text-white focus:border-[#ff4e00] outline-none transition-all"
              placeholder="e.g. Inception: The Rebirth"
              value={formData.title}
              onChange={e => setFormData({...formData, title: e.target.value})}
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-[#ff4e00] flex items-center gap-2">
              <AlignLeft size={14}/> Description
            </label>
            <textarea 
              className="w-full bg-black/40 border border-white/20 rounded-lg p-3 text-white h-32 focus:border-[#ff4e00] outline-none transition-all resize-none"
              placeholder="Provide a cinematic description..."
              value={formData.description}
              onChange={e => setFormData({...formData, description: e.target.value})}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-[#ff4e00] flex items-center gap-2">
                <Layers size={14}/> Category
              </label>
              <select 
                className="w-full bg-black/40 border border-white/20 rounded-lg p-3 text-white focus:border-[#ff4e00] outline-none transition-all"
                value={formData.category}
                onChange={e => setFormData({...formData, category: e.target.value})}
              >
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-[#ff4e00] flex items-center gap-2">
                <Film size={14}/> Duration
              </label>
              <input 
                className="w-full bg-black/40 border border-white/20 rounded-lg p-3 text-white focus:border-[#ff4e00] outline-none transition-all"
                placeholder="2h 15m"
                value={formData.duration}
                onChange={e => setFormData({...formData, duration: e.target.value})}
              />
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-[#ff4e00] flex items-center gap-2">
              <LinkIcon size={14}/> Video Source URL
            </label>
            <input 
              required
              className="w-full bg-black/40 border border-white/20 rounded-lg p-3 text-white focus:border-[#ff4e00] outline-none transition-all"
              placeholder="https://..."
              value={formData.videoUrl}
              onChange={e => setFormData({...formData, videoUrl: e.target.value})}
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-[#ff4e00] flex items-center gap-2">
              <LinkIcon size={14}/> Subtitle URL (VTT)
            </label>
            <input 
              className="w-full bg-black/40 border border-white/20 rounded-lg p-3 text-white focus:border-[#ff4e00] outline-none transition-all"
              placeholder="https://.../subtitles.vtt"
              value={formData.subtitleUrl}
              onChange={e => setFormData({...formData, subtitleUrl: e.target.value})}
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-[#ff4e00] flex items-center gap-2">
              <Type size={14}/> Subjects (comma separated)
            </label>
            <input 
              className="w-full bg-black/40 border border-white/20 rounded-lg p-3 text-white focus:border-[#ff4e00] outline-none transition-all"
              placeholder="AI, Space, Future"
              value={formData.subjects}
              onChange={e => setFormData({...formData, subjects: e.target.value})}
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-[#ff4e00] flex items-center gap-2">
              <ImageIcon size={14}/> Thumbnail URL
            </label>
            <input 
              className="w-full bg-black/40 border border-white/20 rounded-lg p-3 text-white focus:border-[#ff4e00] outline-none transition-all"
              placeholder="https://..."
              value={formData.thumbnailUrl}
              onChange={e => setFormData({...formData, thumbnailUrl: e.target.value})}
            />
          </div>

          <div className="pt-6">
            <button 
              type="submit"
              disabled={loading}
              className={cn(
                "w-full py-4 rounded-xl font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2",
                success ? "bg-green-600 text-white" : "bg-[#ff4e00] hover:bg-[#ff4e00]/90 text-white shadow-[0_10px_30px_rgba(255,78,0,0.3)]"
              )}
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Uploading...
                </div>
              ) : success ? (
                <>
                  <CheckCircle2 size={24} />
                  Video Published!
                </>
              ) : (
                <>
                  <Upload size={24} />
                  Publish Video
                </>
              )}
            </button>
          </div>
        </div>
      </motion.form>

      {/* Video Management Section */}
      <AnimatePresence>
        {confirmDeleteId && (
          <motion.div 
            className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div 
              className="bg-zinc-900 border border-white/10 p-8 rounded-2xl max-w-md w-full shadow-2xl"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
            >
              <h4 className="text-xl font-bold text-white mb-2">Delete Video?</h4>
              <p className="text-zinc-400 font-serif mb-8">This action cannot be undone. Are you sure you want to permanently remove this cinematic piece?</p>
              <div className="flex gap-4">
                <button 
                  onClick={() => setConfirmDeleteId(null)}
                  className="flex-1 py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl font-bold transition-all"
                >
                  Cancel
                </button>
                <button 
                  onClick={confirmDelete}
                  className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold transition-all shadow-[0_0_20px_rgba(220,38,38,0.3)]"
                >
                  Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {errorMessage && (
          <motion.div 
            className="fixed bottom-8 right-8 z-[100] bg-red-600 text-white p-4 rounded-xl shadow-xl flex items-center gap-3"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
          >
            <X size={20} className="shrink-0" />
            <span className="font-bold text-sm tracking-tight">{errorMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-24 space-y-8">
        <div className="flex flex-col gap-2">
          <h3 className="text-2xl font-bold tracking-tighter text-white">Manage Content</h3>
          <p className="text-zinc-400 font-serif text-sm">Delete or modify existing items in your library.</p>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {videos.filter(v => isAdmin || v.ownerId === user.uid).map((video) => (
            <motion.div 
              key={video.id}
              layout
              className="flex items-center justify-between p-4 bg-white/5 border border-white/10 rounded-xl group"
            >
              <div className="flex items-center gap-4">
                <div className="w-24 aspect-video rounded bg-zinc-800 overflow-hidden">
                  <img 
                    src={video.thumbnailUrl || `https://picsum.photos/seed/${video.id}/160/90`} 
                    className="w-full h-full object-cover"
                    alt={video.title}
                  />
                </div>
                <div>
                  <h4 className="font-bold text-white text-sm">{video.title}</h4>
                  <p className="text-xs text-zinc-500 uppercase tracking-widest">{video.category} • {video.duration || 'N/A'}</p>
                </div>
              </div>

              <button 
                onClick={() => handleDelete(video.id)}
                disabled={deletingId === video.id}
                className="p-2 text-zinc-500 hover:text-red-500 hover:bg-red-500/10 rounded-full transition-all flex items-center justify-center"
                title="Delete Video"
              >
                {deletingId === video.id ? (
                  <div className="w-5 h-5 border-2 border-red-500/30 border-t-red-500 rounded-full animate-spin" />
                ) : (
                  <Trash2 size={20} />
                )}
              </button>
            </motion.div>
          ))}
          {videos.filter(v => v.ownerId === user.uid).length === 0 && (
            <div className="text-center py-12 border border-dashed border-white/10 rounded-xl text-zinc-500 font-serif">
              No videos found in your library.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
