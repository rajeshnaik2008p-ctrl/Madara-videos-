'use client';

import React, { useState, useEffect } from 'react';
import { auth, login, logout, checkIsAdmin } from '@/lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { Clapperboard, LogIn, LogOut, ShieldCheck, Play, Info, Plus, Home, Film, Library } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';

export function Navbar({ onOwnerMode, isOwnerMode, isAdmin, onSubjectsToggle, onDownloadsToggle }: { 
  onOwnerMode: () => void, 
  isOwnerMode: boolean, 
  isAdmin: boolean,
  onSubjectsToggle: () => void,
  onDownloadsToggle: () => void
}) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    return onAuthStateChanged(auth, (u) => setUser(u));
  }, []);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 bg-gradient-to-b from-[#0a0502]/80 to-transparent backdrop-blur-sm">
      <div className="flex items-center gap-8">
        <div className="flex items-center gap-2 text-2xl font-bold tracking-tighter text-[#ff4e00] font-sans">
          <Clapperboard className="w-8 h-8" />
          <span>MADARA VIDEOS</span>
        </div>
        
        <div className="hidden md:flex items-center gap-6 text-sm font-medium uppercase tracking-widest text-zinc-400">
          <button className="hover:text-white transition-colors flex items-center gap-2"><Home size={16}/> Home</button>
          <button className="hover:text-white transition-colors flex items-center gap-2"><Film size={16}/> Movies</button>
          <button onClick={onSubjectsToggle} className="hover:text-white transition-colors flex items-center gap-2 text-[#ff4e00]">Subjects</button>
          <button onClick={onDownloadsToggle} className="hover:text-white transition-colors flex items-center gap-2">
            <Library size={16}/> 
            <span>Downloaded Videos</span>
          </button>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {user ? (
          <div className="flex items-center gap-4">
            {isAdmin && (
              <button 
                onClick={onOwnerMode}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold tracking-widest uppercase transition-all duration-300",
                  isOwnerMode 
                    ? "bg-[#ff4e00] text-white shadow-[0_0_15px_rgba(255,78,0,0.4)]" 
                    : "bg-white/10 hover:bg-white/20 text-white"
                )}
              >
                <ShieldCheck size={14} />
                {isOwnerMode ? "Owner Portal" : "Admin Mode"}
              </button>
            )}
            <button 
              onClick={logout}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all"
              title="Logout"
            >
              <LogOut size={18} />
            </button>
            <img src={user.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.email || 'User')}`} className="w-8 h-8 rounded-full border border-white/20" alt="Avatar" />
          </div>
        ) : (
          <button 
            onClick={login}
            className="flex items-center gap-2 px-6 py-2 bg-[#ff4e00] hover:bg-[#ff4e00]/90 text-white rounded-full text-sm font-bold tracking-widest uppercase transition-all shadow-[0_4px_15px_rgba(0,0,0,0.3)]"
          >
            <LogIn size={18} />
            Login
          </button>
        )}
      </div>
    </nav>
  );
}
