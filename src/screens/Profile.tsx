import React from 'react';
import { motion } from 'framer-motion';
import { User, Settings, Trash2, Heart, Download } from 'lucide-react';
import { GlassCard } from '../components/GlassCard';
import { useAppStore } from '../store/useAppStore';

export function Profile() {
  const { stats, clearData } = useAppStore();

  const handleClearData = () => {
    if (window.confirm("Are you sure you want to delete all local scan history and reset your progress? This cannot be undone.")) {
      clearData();
    }
  };

  const handleDownloadZip = () => {
    // Direct link to download the zip bundle
    const link = document.createElement('a');
    link.href = '/api/download-zip';
    link.setAttribute('download', 'ecolens-project.zip');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8 pb-12"
    >
      <div className="text-center pt-8 pb-4">
        <div className="w-24 h-24 mx-auto rounded-full bg-emerald-light/20 border-2 border-emerald-light flex items-center justify-center mb-4">
          <User className="w-10 h-10 text-emerald-light" />
        </div>
        <h1 className="text-2xl font-serif text-white">EcoLens User</h1>
        <p className="text-sand/60 text-sm">Level {stats.level} Eco Explorer</p>
      </div>

      <section className="space-y-4">
        <h2 className="text-lg font-serif px-2 text-white">Export & Deployment</h2>
        
        <GlassCard className="divide-y divide-white/5 border border-emerald-500/30 bg-emerald-950/30">
          <button 
            onClick={handleDownloadZip}
            className="w-full p-4 flex items-center gap-4 text-left hover:bg-emerald-500/10 transition-colors group"
          >
            <div className="w-9 h-9 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-400 group-hover:scale-105 transition-transform">
              <Download className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <span className="block text-emerald-300 text-sm font-semibold">Download Project ZIP</span>
              <span className="block text-xs text-sand/60">Includes Netlify deployment files & full source code</span>
            </div>
          </button>
        </GlassCard>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-serif px-2 text-white">App Settings</h2>
        
        <GlassCard className="divide-y divide-white/5">
          <button className="w-full p-4 flex items-center gap-4 text-left hover:bg-white/5 transition-colors">
            <Settings className="w-5 h-5 text-sage" />
            <div className="flex-1">
              <span className="block text-white text-sm font-medium">Preferences</span>
              <span className="block text-xs text-sand/50">Manage notifications and dark mode</span>
            </div>
          </button>
          
          <button className="w-full p-4 flex items-center gap-4 text-left hover:bg-white/5 transition-colors">
            <Heart className="w-5 h-5 text-sage" />
            <div className="flex-1">
              <span className="block text-white text-sm font-medium">Support EcoLens</span>
              <span className="block text-xs text-sand/50">Rate the app or leave feedback</span>
            </div>
          </button>
          
          <button 
            onClick={handleClearData}
            className="w-full p-4 flex items-center gap-4 text-left hover:bg-red-500/10 transition-colors group"
          >
            <Trash2 className="w-5 h-5 text-red-400 group-hover:text-red-500 transition-colors" />
            <div className="flex-1">
              <span className="block text-red-400 font-medium text-sm">Reset All Data</span>
              <span className="block text-xs text-red-400/60">Delete scan history and XP</span>
            </div>
          </button>
        </GlassCard>
      </section>

      <div className="text-center pt-8">
        <p className="text-xs text-sand/40">EcoLens v1.0.0 • Hackathon Edition</p>
      </div>
    </motion.div>
  );
}
